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

use super::{Bank, Build};
use crate::lane::Lane;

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

pub struct OtaCascade<T: Lane = f64> {
    rate: f64,
    s: [T; 4],
    /// tanh(x)/x of each stage and of the feedback, as last found.
    t: [T; 4],
    tf: T,
    g: T,
    k: T,
    drive: T,
    mode: usize,
}

impl<T: Lane> Build for OtaCascade<T> {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let mut f = OtaCascade { rate, s: [T::default(); 4], t: [T::same(1.0); 4], tf: T::same(1.0), g: T::default(), k: T::default(), drive: T::default(), mode: 0 };
        for voice in 0..T::N {
            f.tune(voice, 1000.0, 0.0, 1.0);
        }
        f
    }
}

impl<T: Lane> Bank<T> for OtaCascade<T> {
    fn responses(&self) -> &'static [&'static str] {
        &["lp24", "lp18", "lp12", "bp12", "bp24", "hp12", "hp24", "notch"]
    }

    fn choose(&mut self, mode: usize) {
        self.mode = mode.min(MIXES.len() - 1);
    }

    fn tune(&mut self, voice: usize, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g.put(voice, (std::f64::consts::PI * cutoff / self.rate).tan());
        // Four equal stages oscillate at a feedback of 4.
        self.k.put(voice, 4.0 * resonance.clamp(0.0, 1.15));
        self.drive.put(voice, drive.max(1e-3));
    }

    fn step(&mut self, x: T) -> T {
        let (g, k, one) = (self.g, self.k, T::same(1.0));
        let a = T::same(STAGE_LEVEL) * self.drive;
        let af = T::same(FEEDBACK_LEVEL) * self.drive;
        // Made up at the input, so the filter's own oscillation is not made louder.
        let input = if self.mode <= 2 { x * (one + T::same(BASS_MAKE_UP) * k) } else { x };
        // (Arrays filled in ahead of use would become library calls on some
        // systems, dearer than the arithmetic; hence `solve` and `from_fn`.)
        let solve = |s: &[T; 4], t: &[T; 4], tf: T| -> [T; 5] {
            // With each tanh a straight line, stage i gives
            // v[i] = gain[i] * v[i-1] + held[i].
            let share: [T; 4] = std::array::from_fn(|i| one / (one + g * t[i]));
            let gain: [T; 4] = std::array::from_fn(|i| g * t[i] * share[i]);
            let held: [T; 4] = std::array::from_fn(|i| s[i] * share[i]);
            // The last stage in terms of the input node: v4 = through * v0 + rest.
            let through = gain[0] * gain[1] * gain[2] * gain[3];
            let rest = ((held[0] * gain[1] + held[1]) * gain[2] + held[2]) * gain[3] + held[3];
            // v0 = input - k * tf * v4 closes the loop.
            let last = (through * input + rest) / (one + k * tf * through);
            let v0 = input - k * tf * last;
            let v1 = gain[0] * v0 + held[0];
            let v2 = gain[1] * v1 + held[1];
            let v3 = gain[2] * v2 + held[2];
            [v0, v1, v2, v3, gain[3] * v3 + held[3]]
        };
        let bend = |v: &[T; 5]| -> ([T; 4], T) { (std::array::from_fn(|i| (a * (v[i] - v[i + 1])).tanh_ratio()), (af * v[4]).tanh_ratio()) };
        let v = solve(&self.s, &self.t, self.tf);
        let (t, tf) = bend(&v);
        let v = solve(&self.s, &t, tf);
        (self.t, self.tf) = bend(&v);
        for i in 0..4 {
            self.s[i] = T::same(2.0) * v[i + 1] - self.s[i];
        }
        let mix = &MIXES[self.mode];
        let mut y = T::same(mix[0]) * v[0];
        for i in 1..5 {
            y += T::same(mix[i]) * v[i];
        }
        y
    }

    fn clear(&mut self, voice: usize) {
        for i in 0..4 {
            self.s[i].put(voice, 0.0);
            self.t[i].put(voice, 1.0);
        }
        self.tf.put(voice, 1.0);
    }
}
