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

use super::{Bank, Build};
use crate::lane::Lane;

/// How much of a nominal-level signal reaches the first integrator's
/// input, in units of its tanh.
const LEVEL: f64 = 0.2;
/// The same for the limiter in the resonance path. It sets how loud the
/// filter oscillates.
const RESONANCE_LEVEL: f64 = 0.6;

#[derive(Clone, Copy)]
struct Section<T> {
    s1: T,
    s2: T,
    /// tanh(x)/x of the integrator's input and of the resonance limiter,
    /// as last found.
    t: T,
    tq: T,
}

impl<T: Lane> Section<T> {
    fn blank() -> Self {
        Section { s1: T::default(), s2: T::default(), t: T::same(1.0), tq: T::same(1.0) }
    }

    /// Returns the low-pass, band-pass and high-pass outputs. `q` is the
    /// resonance fed back against a damping of 2; `a` and `aq` scale the
    /// two limiters.
    fn tick(&mut self, x: T, g: T, q: T, a: T, aq: T) -> [T; 3] {
        let (one, two) = (T::same(1.0), T::same(2.0));
        let mut solve = || {
            let k = two - q * self.tq;
            let g1 = g * self.t;
            let high = (x - (k + g) * self.s1 - self.s2) / (one + k * g1 + g1 * g);
            let band = self.s1 + g1 * high;
            let low = self.s2 + g * band;
            self.t = (a * high).tanh_ratio();
            self.tq = (aq * band).tanh_ratio();
            [low, band, high]
        };
        solve();
        let out = solve();
        self.s1 = two * out[1] - self.s1;
        self.s2 = two * out[0] - self.s2;
        out
    }
}

pub struct StateVariable<T: Lane = f64> {
    rate: f64,
    sections: [Section<T>; 2],
    g: T,
    /// Resonance fed back against the loop's damping of 2.
    q: T,
    drive: T,
    mode: usize,
}

impl<T: Lane> Build for StateVariable<T> {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let mut f = StateVariable { rate, sections: [Section::blank(); 2], g: T::default(), q: T::default(), drive: T::default(), mode: 0 };
        for voice in 0..T::N {
            f.tune(voice, 1000.0, 0.0, 1.0);
        }
        f
    }
}

impl<T: Lane> Bank<T> for StateVariable<T> {
    fn responses(&self) -> &'static [&'static str] {
        &["lp12", "bp12", "hp12", "notch12", "lp24", "bp24", "hp24", "notch24"]
    }

    fn choose(&mut self, mode: usize) {
        self.mode = mode.min(7);
    }

    fn tune(&mut self, voice: usize, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g.put(voice, (std::f64::consts::PI * cutoff / self.rate).tan());
        // Cancels the damping at 1 and overcomes it a little beyond.
        self.q.put(voice, 2.0 * resonance.clamp(0.0, 1.1));
        self.drive.put(voice, drive.max(1e-3));
    }

    fn step(&mut self, x: T) -> T {
        let a = T::same(LEVEL) * self.drive;
        let aq = T::same(RESONANCE_LEVEL) * self.drive;
        // Band-pass at unity at its peak, until the damping is small.
        let pick = |o: [T; 3], damping: T, kind: usize| match kind {
            0 => o[0],
            1 => damping.max(T::same(0.3)) * o[1],
            2 => o[2],
            _ => o[0] + o[2],
        };
        let kind = self.mode % 4;
        let first = self.sections[0].tick(x, self.g, self.q, a, aq);
        let y = pick(first, T::same(2.0) - self.q, kind);
        if self.mode < 4 {
            return y;
        }
        // An unresonant second section: damping of sqrt(2).
        let q2 = T::same(2.0 - std::f64::consts::SQRT_2);
        let second = self.sections[1].tick(y, self.g, q2, a, aq);
        pick(second, T::same(std::f64::consts::SQRT_2), kind)
    }

    fn clear(&mut self, voice: usize) {
        for s in &mut self.sections {
            s.s1.put(voice, 0.0);
            s.s2.put(voice, 0.0);
            s.t.put(voice, 1.0);
            s.tq.put(voice, 1.0);
        }
    }
}
