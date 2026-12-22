//! A state-variable filter, two integrators in a loop, as in the Oberheim
//! SEM: 12 dB low-pass, band-pass, high-pass and notch from one circuit,
//! gentle and wide.
//!
//! The linear filter is Andrew Simper's trapezoidal state-variable filter
//! (Cytomic technical paper "Linear trapezoidal integrated SVF", 2013,
//! published for free use). The two nonlinearities are ours. One is at the
//! input of the first integrator, an OTA, and rounds the filter off as it
//! is driven; in the pass band of the low-pass that input is small, so the
//! filter stays clean there and colours mostly around its resonance. The
//! other is in the resonance: the loop is always fully damped, and
//! resonance is fed back against that damping through a limiter, so the
//! damping returns as the level rises and the filter can be taken to
//! oscillation and past it without running away. As in `ota.rs`, each tanh
//! is replaced by a straight line through the point it was last at and the
//! loop solved exactly, twice.
//!
//! The 24 dB responses put a second, unresonant two-pole section of the
//! same kind after the first.

use super::{Build, Filter};
use crate::math::tanh_ratio;

/// How much of a nominal-level signal reaches the first integrator's
/// input, in units of its tanh.
const LEVEL: f64 = 0.2;
/// The same for the limiter in the resonance path. It sets how loud the
/// filter oscillates.
const RESONANCE_LEVEL: f64 = 0.6;

#[derive(Clone, Copy)]
struct Section {
    s1: f64,
    s2: f64,
    /// tanh(x)/x of the integrator's input and of the resonance limiter,
    /// as last found.
    t: f64,
    tq: f64,
}

impl Section {
    /// Returns the low-pass, band-pass and high-pass outputs. `q` is the
    /// resonance fed back against a damping of 2; `a` and `aq` scale the
    /// two limiters.
    fn tick(&mut self, x: f64, g: f64, q: f64, a: f64, aq: f64) -> [f64; 3] {
        let mut out = [0.0; 3];
        for _ in 0..2 {
            let k = 2.0 - q * self.tq;
            let g1 = g * self.t;
            let high = (x - (k + g) * self.s1 - self.s2) / (1.0 + k * g1 + g1 * g);
            let band = self.s1 + g1 * high;
            let low = self.s2 + g * band;
            self.t = tanh_ratio(a * high);
            self.tq = tanh_ratio(aq * band);
            out = [low, band, high];
        }
        self.s1 = 2.0 * out[1] - self.s1;
        self.s2 = 2.0 * out[0] - self.s2;
        out
    }
}

pub struct StateVariable {
    rate: f64,
    sections: [Section; 2],
    g: f64,
    /// Resonance fed back against the loop's damping of 2.
    q: f64,
    drive: f64,
    mode: usize,
}

impl Build for StateVariable {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let blank = Section { s1: 0.0, s2: 0.0, t: 1.0, tq: 1.0 };
        let mut f = StateVariable { rate, sections: [blank; 2], g: 0.0, q: 0.0, drive: 1.0, mode: 0 };
        f.set(1000.0, 0.0, 1.0);
        f
    }
}

impl Filter for StateVariable {
    fn modes(&self) -> &'static [&'static str] {
        &["lp12", "bp12", "hp12", "notch12", "lp24", "bp24", "hp24", "notch24"]
    }

    fn set_mode(&mut self, mode: usize) {
        self.mode = mode.min(7);
    }

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g = (std::f64::consts::PI * cutoff / self.rate).tan();
        // Cancels the damping at 1 and overcomes it a little beyond.
        self.q = 2.0 * resonance.clamp(0.0, 1.1);
        self.drive = drive.max(1e-3);
    }

    fn tick(&mut self, x: f64) -> f64 {
        let a = LEVEL * self.drive;
        let aq = RESONANCE_LEVEL * self.drive;
        // Band-pass at unity at its peak, until the damping is small.
        let pick = |o: [f64; 3], damping: f64, kind: usize| match kind {
            0 => o[0],
            1 => damping.max(0.3) * o[1],
            2 => o[2],
            _ => o[0] + o[2],
        };
        let kind = self.mode % 4;
        let first = self.sections[0].tick(x, self.g, self.q, a, aq);
        let y = pick(first, 2.0 - self.q, kind);
        if self.mode < 4 {
            return y;
        }
        // An unresonant second section: damping of sqrt(2).
        let q2 = 2.0 - std::f64::consts::SQRT_2;
        let second = self.sections[1].tick(y, self.g, q2, a, aq);
        pick(second, std::f64::consts::SQRT_2, kind)
    }

    fn reset(&mut self) {
        self.sections = [Section { s1: 0.0, s2: 0.0, t: 1.0, tq: 1.0 }; 2];
    }
}
