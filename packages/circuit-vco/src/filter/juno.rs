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
//! every sample.

use super::{Build, Filter};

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
struct Halfband {
    coef: [f32; 12],
    x: [f32; 12],
    y: [f32; 12],
}

impl Halfband {
    fn new() -> Self {
        let mut coef = [0.0f32; 12];
        for i in 0..12 {
            coef[i] = RESAMPLER_COEFS[i] as f32;
        }
        Halfband { coef, x: [0.0; 12], y: [0.0; 12] }
    }

    fn clear(&mut self) {
        self.x = [0.0; 12];
        self.y = [0.0; 12];
    }

    fn pair(&mut self, mut a: f32, mut b: f32) -> (f32, f32) {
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

    fn up(&mut self, input: f32) -> [f32; 2] {
        let (even, odd) = self.pair(input, input);
        [even, odd]
    }

    fn down(&mut self, input: [f32; 2]) -> f32 {
        let (a, b) = self.pair(input[1], input[0]);
        0.5 * (a + b)
    }
}

/// OTA differential pair: a Padé approximant of tanh.
fn ota_sat(x: f32) -> f32 {
    if x > 3.0 {
        return 1.0;
    }
    if x < -3.0 {
        return -1.0;
    }
    let x2 = x * x;
    x * (27.0 + x2) / (27.0 + 9.0 * x2)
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
struct Coefs {
    /// The settings it was worked out for.
    key: Option<(f32, f32, bool)>,
    k: f32,
    comp: f32,
    fb_scale: f32,
    fb_unscale: f32,
    g1: f32,
    big_g_inv: f32,
    hf_fade: f32,
    ota: f32,
    ota_inv: f32,
    output: f32,
}

/// One OTA-C stage: solves y = s + g tanh(x - y) with one Newton step from
/// the linear estimate.
///
/// Written out with the Pade approximant of tanh and its derivative put
/// over one denominator, so that the whole step takes a single division.
#[inline(always)]
fn nl_stage(s: &mut f32, x: f32, g: f32, g1: f32, ota_scale: f32, ota_inv: f32) -> f32 {
    let across = x - *s;
    let step = g1 * across;
    let mut y = *s + step;
    // x - y, scaled; worked out so as not to wait for y.
    let sd = across * ((1.0 - g1) * ota_scale);
    if sd > 3.0 || sd < -3.0 {
        y -= step - (g * ota_inv).copysign(sd);
    } else {
        let x2 = sd * sd;
        let d = 27.0 + 9.0 * x2;
        let f = step * d - g * ota_inv * sd * (27.0 + x2);
        y -= f * d / (d * d + 27.0 * g * (27.0 - 3.0 * x2));
    }
    *s = 2.0 * y - *s;
    y
}

pub struct JunoVcf {
    /// Per-stage OTA saturation.
    pub ota_saturation: bool,
    /// The Juno-106's resonance law in place of the Juno-6's.
    pub j106_resonance: bool,
    /// The noise that starts the filter oscillating. It fades as the
    /// signal rises; with no input it comes out about 70 dB below nominal
    /// level.
    pub thermal_noise: bool,
    s: [f32; 4],
    oversample: usize,
    noise_seed: u32,
    input_env: f32,
    env_decay: f32,
    coefs: Coefs,
    sample_rate: f32,
    up1: Halfband,
    up2: Halfband,
    down1: Halfband,
    down2: Halfband,
    /// Settings: cutoff as a fraction of half the sample rate, resonance,
    /// drive.
    frq: f32,
    res: f32,
    drive: f64,
}

impl JunoVcf {
    /// `oversample`: 1, 2 or 4 (the original's default).
    pub fn new(sample_rate: f64, oversample: usize) -> Self {
        let oversample = if oversample <= 1 { 1 } else if oversample == 2 { 2 } else { 4 };
        let fs = sample_rate as f32;
        let mut f = JunoVcf {
            ota_saturation: true,
            j106_resonance: false,
            thermal_noise: true,
            s: [0.0; 4],
            oversample,
            noise_seed: 123456789,
            input_env: 0.0,
            env_decay: (-1.0 / (0.022 * fs * oversample as f32)).exp(),
            coefs: Coefs::default(),
            sample_rate: fs,
            up1: Halfband::new(),
            up2: Halfband::new(),
            down1: Halfband::new(),
            down2: Halfband::new(),
            frq: 0.0,
            res: 0.0,
            drive: 1.0,
        };
        f.set(1000.0, 0.0, 1.0);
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
    fn work_out(&self, frq: f32, res: f32, over: f32) -> Coefs {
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
            key: None,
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

    /// The original's `Process`. `frq`: cutoff, 1 being half the sample
    /// rate. `res`: 0 to 1.
    fn process(&mut self, input: f32, frq: f32, res: f32) -> f32 {
        let frq = frq.min(0.95);
        let key = Some((frq, res, self.j106_resonance));
        if self.coefs.key != key {
            self.coefs = Coefs { key, ..self.work_out(frq, res, self.oversample as f32) };
        }
        match self.oversample {
            4 => {
                let up2x = self.up1.up(input);
                let mut down2x = [0.0f32; 2];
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
    fn process_sample(&mut self, mut input: f32) -> f32 {
        let Coefs { k, comp, fb_scale, fb_unscale, g1, big_g_inv, hf_fade, ota, ota_inv, output, .. } = self.coefs;
        // Noise, loud while the filter is quiet so that it can start to
        // oscillate, fading once there is signal.
        self.noise_seed = self.noise_seed.wrapping_mul(196314165).wrapping_add(907633515);
        let white = self.noise_seed as f32 / 0xFFFF_FFFFu32 as f32 * 2.0 - 1.0;
        self.input_env = input.abs().max(self.input_env * self.env_decay);
        let state_energy = self.s[0].abs() + self.s[1].abs() + self.s[2].abs() + self.s[3].abs();
        let energy = self.input_env.max(state_energy);
        let noise_level = 1e-2 / (self.oversample as f32 * (1.0 + energy * 1000.0));
        if self.thermal_noise {
            input += white * noise_level;
        }

        let big_s = self.s[0] * g1 * g1 * g1 + self.s[1] * g1 * g1 + self.s[2] * g1 + self.s[3];

        let fb_sig = ota_sat(big_s * fb_scale) * fb_unscale;

        let u = (input * comp - k * fb_sig) * big_g_inv;

        let lp4;
        if self.ota_saturation {
            // Makes up for the pitch the saturating stages would lose.
            let state_amp = self.s[3].abs();
            let mut df_gain = 1.0 / (1.0 + 0.6 * state_amp * state_amp).sqrt();
            df_gain = df_gain.max(0.65);
            df_gain = 1.0 - hf_fade * (1.0 - df_gain);
            // g1_nl = g1 / df_gain, kept below 0.98, and
            // g_nl = g1_nl / (1 - g1_nl), side by side.
            let df_gain = df_gain.max(g1 * (1.0 / 0.98));
            let g1_nl = g1 / df_gain;
            let g_nl = g1 / (df_gain - g1);

            let lp1 = nl_stage(&mut self.s[0], u, g_nl, g1_nl, ota, ota_inv);
            let lp2 = nl_stage(&mut self.s[1], lp1, g_nl, g1_nl, ota, ota_inv);
            let lp3 = nl_stage(&mut self.s[2], lp2, g_nl, g1_nl, ota, ota_inv);
            lp4 = nl_stage(&mut self.s[3], lp3, g_nl, g1_nl, ota, ota_inv);
        } else {
            let g1l = g1 * (1.0 + k * 0.0003);
            let mut x = u;
            for i in 0..4 {
                let s = self.s[i];
                let v = g1l * (x - s);
                self.s[i] = s + 2.0 * v;
                x = s + v;
            }
            lp4 = x;
        }

        for st in &mut self.s {
            if st.abs() < 1e-15 {
                *st = 0.0;
            }
        }

        lp4 * output
    }
}

impl Build for JunoVcf {
    // It oversamples by itself, four times.
    const OVERSAMPLING: usize = 1;

    fn at_rate(rate: f64) -> Self {
        JunoVcf::new(rate, 4)
    }
}

impl Filter for JunoVcf {
    fn modes(&self) -> &'static [&'static str] {
        &["lp24"]
    }

    fn set_mode(&mut self, _mode: usize) {}

    /// `resonance` is the Juno's slider, 0 to 1: its law is exponential,
    /// and the filter oscillates from about 0.9 up.
    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        self.frq = (cutoff_hz.max(1.0) / (0.5 * self.sample_rate as f64)) as f32;
        self.res = resonance.clamp(0.0, 1.0) as f32;
        self.drive = drive.max(0.0);
    }

    fn tick(&mut self, x: f64) -> f64 {
        let (frq, res) = (self.frq, self.res);
        2.0 * self.process((0.5 * self.drive * x) as f32, frq, res) as f64
    }

    fn reset(&mut self) {
        self.s = [0.0; 4];
        self.up1.clear();
        self.up2.clear();
        self.down1.clear();
        self.down2.clear();
    }
}
