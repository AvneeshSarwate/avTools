//! The oscillator: an ideal sine or triangle through the folder.

use super::folder::{Fold, Folder};
use crate::kernel;
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::MIDDLE_C_HZ;

/// The input wave is drawn as straight pieces between fixed points of its
/// cycle: a power of two of them, as many as keeps the rate near this many
/// pieces per output sample, within these bounds. Tying the points to the
/// cycle, not to the sample grid, keeps the small error of that drawing
/// harmonic, where it is harmless.
const PIECES_PER_SAMPLE: f64 = 4.0;
const MIN_PIECES: f64 = 64.0;
const MAX_PIECES: f64 = 4096.0;
const CONTROL_INTERVAL: u32 = 64;
/// Samples of delay the low-pass correction adds.
const CORRECTION_DELAY: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Shape {
    /// As in the module, whose folder is fed by its sine.
    Sine,
    /// A triangle folds into straight pieces only, for a harder sound.
    Triangle,
}

#[derive(Clone, Debug)]
pub struct Settings {
    pub shape: Shape,
    /// Peak level of the wave going into the folder, volts: the "timbre"
    /// control. Nothing folds below 0.6 V; the paper sweeps it to 10 V.
    pub level: f64,
    /// Slow random pitch wander, cents RMS per decade of rate. 0 for none.
    /// (The oscillator itself is ideal; this is a stand-in for drift.)
    pub pitch_wander_cents: f64,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { shape: Shape::Sine, level: 5.0, pitch_wander_cents: 0.25 }
    }
}

/// Folder output for an input voltage.
fn fold(folds: &[Fold; 5], direct: f64, x: f64) -> f64 {
    let mut y = direct * x;
    let a = x.abs();
    for f in folds {
        if a > f.threshold {
            y += f.slope * (x - x.signum() * f.threshold);
        }
    }
    y
}

/// Unit wave at a phase in cycles.
fn wave(shape: Shape, phase: f64) -> f64 {
    match shape {
        Shape::Sine => (2.0 * std::f64::consts::PI * phase).sin(),
        Shape::Triangle => {
            let p = phase - phase.floor();
            if p < 0.25 {
                4.0 * p
            } else if p < 0.75 {
                2.0 - 4.0 * p
            } else {
                4.0 * p - 4.0
            }
        }
    }
}

pub struct Oscillator {
    pub settings: Settings,
    pub folder: Folder,
    sample_rate: f64,
    rng: Rng,
    wander: Flicker,
    wander_octaves: f64,
    control_countdown: u32,
    folds: [Fold; 5],
    direct: f64,
    /// Thresholds in rising order, for finding which a piece crosses.
    thresholds: [f64; 5],
    n: u64,
    /// Phase in cycles at the start of the present sample.
    phase: f64,
    level_now: f64,
    /// Where the input has been drawn to: time in samples and voltage.
    drawn_t: f64,
    drawn_x: f64,
    folded: Channel,
    plain: Channel,
    /// One-pole low-pass standing for the capacitor across RF2.
    lp_state: f64,
    lp_input: f64,
    lp_b0: f64,
    lp_b1: f64,
    lp_feedback: f64,
    /// Symmetric nine-tap correction (centre tap first) and its history.
    fir: [f64; 5],
    fir_history: [f64; 9],
    plain_delay: [f64; CORRECTION_DELAY + 1],
}

impl Oscillator {
    pub fn new(sample_rate: f64, settings: Settings, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let mut wander = Flicker::new(sample_rate / CONTROL_INTERVAL as f64);
        wander.randomize(&mut rng);
        let folder = Folder::default();
        let mut osc = Oscillator {
            level_now: settings.level,
            settings,
            folder,
            sample_rate,
            rng,
            wander,
            wander_octaves: 0.0,
            control_countdown: 0,
            folds: [Fold { threshold: 0.0, slope: 0.0 }; 5],
            direct: 0.0,
            thresholds: [0.0; 5],
            n: 0,
            phase: 0.0,
            drawn_t: 0.0,
            drawn_x: 0.0,
            folded: Channel::new(0.0),
            plain: Channel::new(0.0),
            lp_state: 0.0,
            lp_input: 0.0,
            lp_b0: 0.0,
            lp_b1: 0.0,
            lp_feedback: 0.0,
            fir: [1.0, 0.0, 0.0, 0.0, 0.0],
            fir_history: [0.0; 9],
            plain_delay: [0.0; CORRECTION_DELAY + 1],
        };
        osc.folded.slope_epsilon = 1e-7;
        osc.update_circuit();
        osc
    }

    /// Samples by which the outputs trail the circuit's own time.
    pub fn latency(&self) -> usize {
        LATENCY + CORRECTION_DELAY
    }

    /// Call after changing `folder`'s component values.
    pub fn update_circuit(&mut self) {
        let (folds, direct) = self.folder.folds();
        self.folds = folds;
        self.direct = direct;
        let mut th: Vec<f64> = folds.iter().map(|f| f.threshold).collect();
        th.sort_by(|a, b| a.partial_cmp(b).unwrap());
        self.thresholds.copy_from_slice(&th);
        // Trapezoid rule, as the paper uses. It keeps the filter's delay
        // right but squeezes the top of the band: by itself about 1 dB low
        // at 10 kHz and 3.6 dB at 15 kHz, at a 48 kHz rate. The folded wave
        // has plenty up there, so a short symmetric filter puts it back: its
        // nine taps are fitted here to the ratio between the analog filter
        // and the trapezoid one, up to 0.40 of the sample rate.
        let w = 2.0 * std::f64::consts::PI * self.folder.corner_hz() / self.sample_rate;
        self.lp_b0 = w / (2.0 + w);
        self.lp_b1 = self.lp_b0;
        self.lp_feedback = (2.0 - w) / (2.0 + w);
        // Unknowns are the four outer tap pairs; the centre tap follows from
        // requiring a gain of exactly one at DC. Low frequencies, where the
        // signal is, weigh more.
        let mut ata = [[0.0f64; 4]; 4];
        let mut atb = [0.0f64; 4];
        let points = 400;
        for i in 0..points {
            let omega = 2.0 * std::f64::consts::PI * 0.40 * (i as f64 + 0.5) / points as f64; // radians per sample
            let warped = 2.0 * (0.5 * omega).tan();
            let target = ((warped * warped + w * w) / (omega * omega + w * w)).sqrt();
            let weight = 1.0 / (1.0 + omega / (4.0 * w));
            let mut basis = [0.0f64; 4];
            for (k, b) in basis.iter_mut().enumerate() {
                *b = 2.0 * (((k + 1) as f64 * omega).cos() - 1.0) * weight;
            }
            for r in 0..4 {
                atb[r] += basis[r] * (target - 1.0) * weight;
                for c in 0..4 {
                    ata[r][c] += basis[r] * basis[c];
                }
            }
        }
        for col in 0..4 {
            for row in col + 1..4 {
                let m = ata[row][col] / ata[col][col];
                for c in col..4 {
                    ata[row][c] -= m * ata[col][c];
                }
                atb[row] -= m * atb[col];
            }
        }
        let mut outer = [0.0f64; 4];
        for row in (0..4).rev() {
            let mut v = atb[row];
            for c in row + 1..4 {
                v -= ata[row][c] * outer[c];
            }
            outer[row] = v / ata[row][row];
        }
        self.fir = [1.0 - 2.0 * outer.iter().sum::<f64>(), outer[0], outer[1], outer[2], outer[3]];
    }

    /// Advances one sample. `pitch` is in octaves from middle C. Returns the
    /// folder's output (after its capacitor) and the unfolded wave, in volts.
    pub fn tick(&mut self, pitch: f64) -> [f64; 2] {
        let k = kernel::shared();
        if self.control_countdown == 0 {
            self.control_countdown = CONTROL_INTERVAL;
            let cents = self.settings.pitch_wander_cents;
            self.wander_octaves = if cents > 0.0 { cents / 1200.0 * self.wander.step(&mut self.rng) } else { 0.0 };
        }
        self.control_countdown -= 1;
        let hz = MIDDLE_C_HZ * 2f64.powf(pitch + self.wander_octaves);
        let step = hz / self.sample_rate; // cycles per sample
        let (level0, level1) = (self.level_now, self.settings.level);
        let t0 = self.n as f64;
        self.n += 1;
        let phase0 = self.phase;
        let shape = self.settings.shape;
        let (folds, direct, thresholds) = (self.folds, self.direct, self.thresholds);
        // Input voltage at a point `u` of this sample (0 to 1, or a little
        // beyond): phase and level both move in a straight line across it.
        let input = |u: f64| (level0 + (level1 - level0) * u.min(1.0)) * wave(shape, phase0 + step * u);
        let pieces = (PIECES_PER_SAMPLE / step).log2().floor().exp2().clamp(MIN_PIECES, MAX_PIECES);

        // Straight run of the input from where it has been drawn to, to
        // voltage `xb` at time `tb`, with a corner in the output wherever
        // the run passes one of the folder's thresholds.
        let run = |folded: &mut Channel, plain: &mut Channel, ta: f64, xa: f64, tb: f64, xb: f64| {
            let mut corners = [(0.0f64, 0.0f64); 10];
            let mut found = 0;
            for &th in &thresholds {
                for level in [th, -th] {
                    if (xa - level) * (xb - level) < 0.0 {
                        corners[found] = (ta + (level - xa) / (xb - xa) * (tb - ta), level);
                        found += 1;
                    }
                }
            }
            corners[..found].sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
            for &(t, level) in &corners[..found] {
                folded.line_to(k, t, fold(&folds, direct, level));
                plain.line_to(k, t, level);
            }
            folded.line_to(k, tb, fold(&folds, direct, xb));
            plain.line_to(k, tb, xb);
        };

        // The fixed points of the cycle that fall inside this sample.
        let (mut ta, mut xa) = (self.drawn_t, self.drawn_x);
        let mut j = (phase0 * pieces).floor() + 1.0;
        loop {
            let u = (j / pieces - phase0) / step;
            let x = input(u);
            if u > 1.0 {
                // The next point lies beyond this sample: draw towards it
                // as far as the sample's end.
                let t_end = t0 + 1.0;
                let x_end = xa + (x - xa) * (t_end - ta) / (t0 + u - ta);
                run(&mut self.folded, &mut self.plain, ta, xa, t_end, x_end);
                (ta, xa) = (t_end, x_end);
                break;
            }
            run(&mut self.folded, &mut self.plain, ta, xa, t0 + u, x);
            (ta, xa) = (t0 + u, x);
            j += 1.0;
        }
        self.drawn_t = ta;
        self.drawn_x = xa;
        self.phase = phase0 + step;
        self.phase -= self.phase.floor();
        self.level_now = level1;

        if self.n as usize > LATENCY {
            // The capacitor across RF2: a one-pole low-pass, then the short
            // correction for what the trapezoid rule does to the top of the band.
            let raw = self.folded.pop();
            let y = self.lp_b0 * raw + self.lp_b1 * self.lp_input + self.lp_feedback * self.lp_state;
            self.lp_input = raw;
            self.lp_state = y;
            self.fir_history.rotate_right(1);
            self.fir_history[0] = y;
            let h = &self.fir_history;
            let c = &self.fir;
            let corrected = c[0] * h[4] + c[1] * (h[3] + h[5]) + c[2] * (h[2] + h[6]) + c[3] * (h[1] + h[7]) + c[4] * (h[0] + h[8]);
            // Keep the plain wave in step with it.
            self.plain_delay.rotate_right(1);
            self.plain_delay[0] = self.plain.pop();
            [corrected, self.plain_delay[CORRECTION_DELAY]]
        } else {
            [0.0, 0.0]
        }
    }
}

impl crate::source::Source for Oscillator {
    fn outputs(&self) -> &'static [crate::source::Output] {
        &[
            crate::source::Output { name: "folded", low: -3.0, high: 3.0 },
            crate::source::Output { name: "plain", low: -10.0, high: 10.0 },
        ]
    }

    fn tick(&mut self, pitch: f64, out: &mut [f64]) {
        out[..2].copy_from_slice(&Oscillator::tick(self, pitch));
    }

    fn latency(&self) -> usize {
        Oscillator::latency(self)
    }
}
