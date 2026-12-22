//! The Juno-6 / Juno-106 filter (IR3109 OTA cascade with a BA662 resonance
//! amplifier), as modelled in the Ultramaster KR-106.
//!
//! This file is a port of `Source/DSP/KR106VCF.h` from the Ultramaster
//! KR-106 (https://github.com/kayrockscreenprinting/ultramaster_kr106),
//! which is licensed under the GNU General Public License, version 3. As a
//! work derived from it, THIS FILE IS UNDER THE GPL VERSION 3, unlike most
//! of this crate (a copy of the licence is in `spice/msk013/COPYING`). It
//! is compiled only with the crate's `gpl` feature, so it can be left out:
//! `--no-default-features`.
//!
//! The model is the KR-106 authors': four trapezoidal one-pole stages, each
//! an OTA with a tanh solved by one Newton step, round a feedback amplifier
//! with its own weaker tanh, with the resonance law, cutoff correction,
//! input and output gains and self-oscillation level fitted by them to
//! measurements of a Juno-6 and a Juno-106. Their comments on those fits
//! are in the original and are not repeated here. The half-band resamplers
//! are the ones in that file too (the algorithm and coefficients of Laurent
//! de Soras's HIIR, WTFPL).
//!
//! Changed from the original: ported to Rust, keeping its single-precision
//! arithmetic so that it can be checked sample for sample against the
//! original (`parity/kr106_port_check.py`); wrapped in this crate's
//! `Filter` interface, with the cutoff in hertz and with signals halved on
//! the way in and doubled on the way out, because the KR-106 feeds its
//! filter a sawtooth of +/-0.5 where this crate takes +/-1 as nominal; and
//! the noise it adds to start its oscillation can be switched off
//! (`thermal_noise`, on by default as in the original); and everything that
//! follows from the settings alone is worked out when they change, not at
//! every sample. It is also written over a `Lane`, so that it can run
//! several voices at once.

use super::{Bank, Build, Filter};
use crate::lane::Lane;

const RESAMPLER_COEFS: [f64; 12] = [
    0.036681502163648017,
    0.13654762463195794,
    0.27463175937945444,
    0.42313861743656711,
    0.56109869787919531,
    0.67754004997416184,
    0.76974183386322703,
    0.83988962484963892,
    0.89226081800387902,
    0.9315419599631839,
    0.96209454837808417,
    0.98781637073289585,
];

/// Half-band polyphase all-pass network, used both up and down.
#[derive(Clone)]
struct Halfband<T> {
    coef: [T; 12],
    x: [T; 12],
    y: [T; 12],
}

impl<T: Lane> Halfband<T> {
    fn new() -> Self {
        Halfband { coef: RESAMPLER_COEFS.map(T::same), x: [T::default(); 12], y: [T::default(); 12] }
    }

    fn clear(&mut self, voice: usize) {
        for v in self.x.iter_mut().chain(&mut self.y) {
            v.put(voice, 0.0);
        }
    }

    #[inline(always)]
    fn pair(&mut self, mut a: T, mut b: T) -> (T, T) {
        let mut i = 0;
        while i < 12 {
            let t0 = (a - self.y[i]) * self.coef[i] + self.x[i];
            let t1 = (b - self.y[i + 1]) * self.coef[i + 1] + self.x[i + 1];
            self.x[i] = a;
            self.x[i + 1] = b;
            self.y[i] = t0;
            self.y[i + 1] = t1;
            a = t0;
            b = t1;
            i += 2;
        }
        (a, b)
    }

    fn up(&mut self, input: T) -> [T; 2] {
        let (even, odd) = self.pair(input, input);
        [even, odd]
    }

    fn down(&mut self, input: [T; 2]) -> T {
        let (a, b) = self.pair(input[1], input[0]);
        T::same(0.5) * (a + b)
    }
}

/// OTA differential pair: a Padé approximant of tanh.
fn ota_sat<T: Lane>(x: T) -> T {
    // It reaches 1 at 3 and is held there.
    let x = x.min(T::same(3.0)).max(T::same(-3.0));
    let x2 = x * x;
    x * (T::same(27.0) + x2) / (T::same(27.0) + T::same(9.0) * x2)
}

/// Resonance slider to feedback gain, Juno-6.
fn res_k_j6(res: f32) -> f32 {
    0.811 * ((2.128 * res).exp() - 1.0)
}

/// The same for the Juno-106.
fn res_k_j106(res: f32) -> f32 {
    let r = res;
    let r2 = r * r;
    let r3 = r2 * r;
    let r4 = r2 * r2;
    1.24 * (4.7116 * r - 6.5743 * r2 + 13.4633 * r3 - 8.2197 * r4)
}

/// Multiplier on the integrator coefficient that puts the corner where the
/// hardware's was measured, fading out as the resonance rises.
fn freq_compensation_clamped(k: f32, frq: f32) -> f32 {
    let mut low_q = (0.42 * frq.max(1e-6).powf(-0.12)).max(1.0);
    let logdist = (frq.max(1e-6) / 0.012).ln();
    low_q += 0.20 * (-logdist * logdist / 1.0).exp();
    let blend = (k * k * 0.0625).min(1.0);
    low_q + blend * (1.0 - low_q)
}

fn soft_clip_k(mut k: f32) -> f32 {
    if k > 3.0 {
        let excess = k - 3.0;
        k = 3.0 + excess / (1.0 + excess * 0.2);
    }
    k.min(6.6)
}

/// Input gain against resonance and cutoff.
fn input_comp(k: f32, frq: f32) -> f32 {
    let q_comp = 0.379 + 0.087 * k;
    let freq_gain = (frq.max(1e-6) * (1.0f32 / 0.00445)).powf(-0.10);
    q_comp * freq_gain.clamp(0.65, 1.2)
}

const OTA_SCALE_BASE: f32 = 0.35;

fn ota_scale_for_freq(frq: f32) -> f32 {
    let mut scale = OTA_SCALE_BASE;
    if frq < 0.005 {
        scale *= (frq / 0.005).max(0.15);
    }
    scale
}

/// What `process_sample` needs that follows from the settings alone.
#[derive(Clone, Copy, Default)]
struct Coefs<T> {
    k: T,
    comp: T,
    fb_scale: T,
    fb_unscale: T,
    g1: T,
    big_g_inv: T,
    hf_fade: T,
    ota: T,
    ota_inv: T,
    output: T,
}

/// One OTA-C stage: solves y = s + g tanh(x - y) with one Newton step from
/// the linear estimate.
///
/// Written out with the Pade approximant of tanh and its derivative put
/// over one denominator, so that the whole step takes a single division.
#[inline(always)]
fn nl_stage<T: Lane>(s: &mut T, x: T, g: T, g1: T, ota_scale: T, ota_inv: T) -> T {
    let c = T::same;
    let across = x - *s;
    let step = g1 * across;
    // x - y, scaled; worked out so as not to wait for y.
    let sd = across * ((c(1.0) - g1) * ota_scale);
    // Beyond 3 the approximant stands still at 1: the result is y less
    // (step - g / ota_scale).
    let held = sd.min(c(3.0)).max(c(-3.0));
    let x2 = held * held;
    let d = c(27.0) + c(9.0) * x2;
    let f = step * d - g * ota_inv * held * (c(27.0) + x2);
    let slope = sd.abs().above(c(3.0), T::default(), c(27.0) * g * (c(27.0) - c(3.0) * x2));
    let y = *s + step - f * d / (d * d + slope);
    *s = c(2.0) * y - *s;
    y
}

pub struct JunoVcf<T: Lane = f32> {
    /// Per-stage OTA saturation.
    pub ota_saturation: bool,
    /// The Juno-106's resonance law in place of the Juno-6's.
    pub j106_resonance: bool,
    /// The noise that starts the filter oscillating. It fades as the
    /// signal rises; with no input it comes out about 70 dB below nominal
    /// level.
    pub thermal_noise: bool,
    s: [T; 4],
    oversample: usize,
    seeds: T::Seeds,
    input_env: T,
    env_decay: f32,
    coefs: Coefs<T>,
    /// The resonance law `coefs` was worked out with.
    coefs_j106: bool,
    sample_rate: f32,
    up1: Halfband<T>,
    up2: Halfband<T>,
    down1: Halfband<T>,
    down2: Halfband<T>,
    /// Settings: cutoff as a fraction of half the sample rate, resonance,
    /// drive.
    frq: T,
    res: T,
    drive: T,
}

impl JunoVcf {
    /// For one voice. `oversample`: 1, 2 or 4 (the original's default).
    pub fn new(sample_rate: f64, oversample: usize) -> Self {
        Self::with_lanes(sample_rate, oversample)
    }
}

impl<T: Lane> JunoVcf<T> {
    /// For `T::N` voices.
    pub fn with_lanes(sample_rate: f64, oversample: usize) -> Self {
        let oversample = if oversample <= 1 { 1 } else if oversample == 2 { 2 } else { 4 };
        let fs = sample_rate as f32;
        let mut f = JunoVcf {
            ota_saturation: true,
            j106_resonance: false,
            thermal_noise: true,
            s: [T::default(); 4],
            oversample,
            seeds: T::seeds(123456789),
            input_env: T::default(),
            env_decay: (-1.0 / (0.022 * fs * oversample as f32)).exp(),
            coefs: Coefs::default(),
            coefs_j106: false,
            sample_rate: fs,
            up1: Halfband::new(),
            up2: Halfband::new(),
            down1: Halfband::new(),
            down2: Halfband::new(),
            frq: T::default(),
            res: T::default(),
            drive: T::default(),
        };
        for voice in 0..T::N {
            f.tune(voice, 1000.0, 0.0, 1.0);
        }
        f
    }

    fn feedback_gain(&self, frq: f32, res: f32) -> f32 {
        let mut k = if self.j106_resonance { res_k_j106(res) } else { res_k_j6(res) };
        if !self.j106_resonance {
            k = soft_clip_k(k);
        }
        if frq > 0.5 {
            k *= (1.0 - (frq - 0.5) * 1.0).max(0.5);
        }
        k
    }

    /// `frq`: cutoff, 1 being half the sample rate; `over`: how many times
    /// that rate the filter runs at.
    fn work_out(&self, frq: f32, res: f32, over: f32) -> Coefs<f32> {
        let frq = frq.min(0.95);
        // The cutoff correction is worked out as at four times the rate
        // whatever the oversampling.
        let freq_comp = freq_compensation_clamped(self.feedback_gain(frq, res), frq * 0.25);
        let frq_unclamped = frq / over;
        let k = self.feedback_gain(frq_unclamped, res);
        let frq = frq_unclamped.min(0.85);
        let mut g = (frq * std::f32::consts::PI * 0.5).tan();
        g *= freq_comp;
        let g1 = g / (1.0 + g);
        let big_g = g1 * g1 * g1 * g1;
        let fb_scale = 4.20 * ((k - 2.5) * 1.0).clamp(0.3, 1.0);
        let ota = ota_scale_for_freq(frq);
        let frq_factor = ((frq_unclamped - 0.02) * 20.0).clamp(0.0, 1.0);
        let res_factor = ((k - 2.0) * 0.5).clamp(0.0, 1.0);
        Coefs {
            k,
            comp: input_comp(k, frq),
            fb_scale,
            fb_unscale: 1.0 / fb_scale,
            g1,
            big_g_inv: 1.0 / (1.0 + k * big_g),
            hf_fade: ((0.12 - frq) * 25.0).clamp(0.0, 1.0),
            ota,
            ota_inv: 1.0 / ota,
            output: 3.22 * (1.0 - frq_factor * res_factor * 0.5),
        }
    }

    /// Works out one voice's `coefs` from its settings.
    fn update(&mut self, voice: usize) {
        let c = self.work_out(self.frq.get(voice) as f32, self.res.get(voice) as f32, self.oversample as f32);
        let to = &mut self.coefs;
        for (field, value) in [
            (&mut to.k, c.k),
            (&mut to.comp, c.comp),
            (&mut to.fb_scale, c.fb_scale),
            (&mut to.fb_unscale, c.fb_unscale),
            (&mut to.g1, c.g1),
            (&mut to.big_g_inv, c.big_g_inv),
            (&mut to.hf_fade, c.hf_fade),
            (&mut to.ota, c.ota),
            (&mut to.ota_inv, c.ota_inv),
            (&mut to.output, c.output),
        ] {
            field.put(voice, value as f64);
        }
    }

    /// The original's `Process`.
    fn process(&mut self, input: T) -> T {
        if self.coefs_j106 != self.j106_resonance {
            self.coefs_j106 = self.j106_resonance;
            for voice in 0..T::N {
                self.update(voice);
            }
        }
        match self.oversample {
            4 => {
                let up2x = self.up1.up(input);
                let mut down2x = [T::default(); 2];
                for i in 0..2 {
                    let up4x = self.up2.up(up2x[i]);
                    let down4x = [self.process_sample(up4x[0]), self.process_sample(up4x[1])];
                    down2x[i] = self.down2.down(down4x);
                }
                self.down1.down(down2x)
            }
            2 => {
                let up = self.up1.up(input);
                let down = [self.process_sample(up[0]), self.process_sample(up[1])];
                self.down1.down(down)
            }
            _ => self.process_sample(input),
        }
    }

    /// One sample at the oversampled rate.
    #[inline(always)]
    fn process_sample(&mut self, mut input: T) -> T {
        let c = T::same;
        let one = c(1.0);
        let Coefs { k, comp, fb_scale, fb_unscale, g1, big_g_inv, hf_fade, ota, ota_inv, output } = self.coefs;
        // Noise, loud while the filter is quiet so that it can start to
        // oscillate, fading once there is signal.
        let white = T::white(&mut self.seeds);
        self.input_env = input.abs().max(self.input_env * c(self.env_decay as f64));
        let state_energy = self.s[0].abs() + self.s[1].abs() + self.s[2].abs() + self.s[3].abs();
        let energy = self.input_env.max(state_energy);
        if self.thermal_noise {
            input += white * c(1e-2 / self.oversample as f64) / (one + energy * c(1000.0));
        }

        let big_s = self.s[0] * g1 * g1 * g1 + self.s[1] * g1 * g1 + self.s[2] * g1 + self.s[3];

        let fb_sig = ota_sat(big_s * fb_scale) * fb_unscale;

        let u = (input * comp - k * fb_sig) * big_g_inv;

        let lp4;
        if self.ota_saturation {
            // Makes up for the pitch the saturating stages would lose.
            let state_amp = self.s[3];
            let mut df_gain = one / (one + c(0.6) * state_amp * state_amp).sqrt();
            df_gain = df_gain.max(c(0.65));
            df_gain = one - hf_fade * (one - df_gain);
            // g1_nl = g1 / df_gain, kept below 0.98, and
            // g_nl = g1_nl / (1 - g1_nl), side by side.
            let df_gain = df_gain.max(g1 * c(1.0 / 0.98));
            let g1_nl = g1 / df_gain;
            let g_nl = g1 / (df_gain - g1);

            let lp1 = nl_stage(&mut self.s[0], u, g_nl, g1_nl, ota, ota_inv);
            let lp2 = nl_stage(&mut self.s[1], lp1, g_nl, g1_nl, ota, ota_inv);
            let lp3 = nl_stage(&mut self.s[2], lp2, g_nl, g1_nl, ota, ota_inv);
            lp4 = nl_stage(&mut self.s[3], lp3, g_nl, g1_nl, ota, ota_inv);
        } else {
            let g1l = g1 * (one + k * c(0.0003));
            let mut x = u;
            for i in 0..4 {
                let s = self.s[i];
                let v = g1l * (x - s);
                self.s[i] = s + c(2.0) * v;
                x = s + v;
            }
            lp4 = x;
        }

        for st in &mut self.s {
            *st = st.abs().above(c(1e-15), *st, T::default());
        }

        lp4 * output
    }
}

impl<T: Lane> Build for JunoVcf<T> {
    // It oversamples by itself, four times.
    const OVERSAMPLING: usize = 1;

    fn at_rate(rate: f64) -> Self {
        Self::with_lanes(rate, 4)
    }
}

impl<T: Lane> Bank<T> for JunoVcf<T> {
    fn responses(&self) -> &'static [&'static str] {
        &["lp24"]
    }

    fn choose(&mut self, _mode: usize) {}

    /// `resonance` is the Juno's slider, 0 to 1: its law is exponential,
    /// and the filter oscillates from about 0.9 up.
    fn tune(&mut self, voice: usize, cutoff_hz: f64, resonance: f64, drive: f64) {
        self.frq.put(voice, cutoff_hz.max(1.0) / (0.5 * self.sample_rate as f64));
        self.res.put(voice, resonance.clamp(0.0, 1.0));
        self.drive.put(voice, drive.max(0.0));
        self.update(voice);
    }

    fn step(&mut self, x: T) -> T {
        T::same(2.0) * self.process(T::same(0.5) * self.drive * x)
    }

    fn clear(&mut self, voice: usize) {
        for s in &mut self.s {
            s.put(voice, 0.0);
        }
        for h in [&mut self.up1, &mut self.up2, &mut self.down1, &mut self.down2] {
            h.clear(voice);
        }
    }
}

/// One voice. The arithmetic is single-precision, as in the original.
impl Filter for JunoVcf<f32> {
    fn modes(&self) -> &'static [&'static str] {
        self.responses()
    }

    fn set_mode(&mut self, mode: usize) {
        self.choose(mode);
    }

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        self.tune(0, cutoff_hz, resonance, drive);
    }

    fn tick(&mut self, x: f64) -> f64 {
        self.step(x as f32) as f64
    }

    fn reset(&mut self) {
        self.clear(0);
    }
}
