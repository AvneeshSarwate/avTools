//! Four OTA integrator stages in a row with feedback round all four: the
//! filter of the Juno and many others built on the IR3109 or CEM3320. With
//! the Oberheim Xpander's trick of mixing the stages' outputs it also gives
//! band-pass, high-pass and notch from the same four poles.
//!
//! Written for this crate from the circuit's equations, not ported. Each
//! stage is an integrator whose current is the tanh of the difference
//! across it, as an OTA's is:
//!
//!   dv[i]/dt = wc * tanh(a * (v[i-1] - v[i])) / a
//!
//! and the resonance amplifier, another OTA, feeds the last stage back to
//! the first through its own tanh. The equations are discretized with the
//! trapezoidal rule. The feedback loop is solved within the sample: each
//! tanh is replaced by a straight line through the origin and the point it
//! was last at, the resulting linear loop is solved exactly, and that is
//! done twice (the approach in V. Zavalishin, "The Art of VA Filter
//! Design", for nonlinear loops).
//!
//! Choices that are ours, not taken from any one instrument: how hard the
//! stages are driven at nominal level, and making up half of the bass that
//! resonance takes away.

use super::{Build, Filter};
use crate::math::tanh_ratio;

/// How much of a nominal-level signal reaches each OTA's input, in units
/// of its tanh: small, so the filter stays clean until it is pushed and
/// its oscillation stays in tune.
const STAGE_LEVEL: f64 = 0.08;
/// The same for the resonance amplifier, which is what limits the
/// oscillation and sets how loud it is.
const FEEDBACK_LEVEL: f64 = 0.6;
/// Share of the bass lost to resonance that is made up, in the low-pass
/// responses (the others do not lose it).
const BASS_MAKE_UP: f64 = 0.5;

/// Weights on the input node and the four stages for each response. With
/// L the response of one stage: high-pass is powers of (1 - L), and so on.
const MIXES: [[f64; 5]; 8] = [
    [0.0, 0.0, 0.0, 0.0, 1.0],   // lp24
    [0.0, 0.0, 0.0, 1.0, 0.0],   // lp18
    [0.0, 0.0, 1.0, 0.0, 0.0],   // lp12
    [0.0, 2.0, -2.0, 0.0, 0.0],  // bp12
    [0.0, 0.0, 4.0, -8.0, 4.0],  // bp24
    [1.0, -2.0, 1.0, 0.0, 0.0],  // hp12
    [1.0, -4.0, 6.0, -4.0, 1.0], // hp24
    [1.0, -2.0, 2.0, 0.0, 0.0],  // notch
];

pub struct OtaCascade {
    rate: f64,
    s: [f64; 4],
    /// tanh(x)/x of each stage and of the feedback, as last found.
    t: [f64; 4],
    tf: f64,
    g: f64,
    k: f64,
    drive: f64,
    mode: usize,
}

impl Build for OtaCascade {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let mut f = OtaCascade { rate, s: [0.0; 4], t: [1.0; 4], tf: 1.0, g: 0.0, k: 0.0, drive: 1.0, mode: 0 };
        f.set(1000.0, 0.0, 1.0);
        f
    }
}

impl Filter for OtaCascade {
    fn modes(&self) -> &'static [&'static str] {
        &["lp24", "lp18", "lp12", "bp12", "bp24", "hp12", "hp24", "notch"]
    }

    fn set_mode(&mut self, mode: usize) {
        self.mode = mode.min(MIXES.len() - 1);
    }

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g = (std::f64::consts::PI * cutoff / self.rate).tan();
        // Four equal stages oscillate at a feedback of 4.
        self.k = 4.0 * resonance.clamp(0.0, 1.15);
        self.drive = drive.max(1e-3);
    }

    fn tick(&mut self, x: f64) -> f64 {
        let (g, k) = (self.g, self.k);
        let a = STAGE_LEVEL * self.drive;
        let af = FEEDBACK_LEVEL * self.drive;
        // Made up at the input, so the filter's own oscillation is not made louder.
        let input = if self.mode <= 2 { x * (1.0 + BASS_MAKE_UP * k) } else { x };
        let mut v = [0.0; 5];
        for _ in 0..2 {
            // With each tanh a straight line, stage i gives
            // v[i] = gain[i] * v[i-1] + held[i].
            let mut gain = [0.0; 4];
            let mut held = [0.0; 4];
            for i in 0..4 {
                let gt = g * self.t[i];
                let share = 1.0 / (1.0 + gt);
                gain[i] = gt * share;
                held[i] = self.s[i] * share;
            }
            // The last stage in terms of the input node: v4 = through * v0 + rest.
            let (mut through, mut rest) = (1.0, 0.0);
            for i in 0..4 {
                through *= gain[i];
                rest = rest * gain[i] + held[i];
            }
            // v0 = input - k * tf * v4 closes the loop.
            v[4] = (through * input + rest) / (1.0 + k * self.tf * through);
            v[0] = input - k * self.tf * v[4];
            for i in 0..4 {
                v[i + 1] = gain[i] * v[i] + held[i];
            }
            for i in 0..4 {
                self.t[i] = tanh_ratio(a * (v[i] - v[i + 1]));
            }
            self.tf = tanh_ratio(af * v[4]);
        }
        for i in 0..4 {
            self.s[i] = 2.0 * v[i + 1] - self.s[i];
        }
        let mix = &MIXES[self.mode];
        (0..5).map(|i| mix[i] * v[i]).sum()
    }

    fn reset(&mut self) {
        self.s = [0.0; 4];
        self.t = [1.0; 4];
        self.tf = 1.0;
    }
}
