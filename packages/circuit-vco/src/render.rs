//! Renders a continuous piecewise-linear signal, described by knots at
//! arbitrary sub-sample times, to audio-rate samples without aliasing.

use crate::kernel::{Kernel, HALF_WIDTH, PHASES, ROW};

const RING: usize = 128;
const MASK: usize = RING - 1;
const _: () = assert!(RING >= 2 * HALF_WIDTH + 4);

/// Output delay of [`Channel`] in samples.
pub const LATENCY: usize = HALF_WIDTH;

/// One rendered signal. Time is measured in output samples from the start of
/// the stream; the caller draws the signal with [`Channel::line_to`] and
/// collects one finished sample per unit of time with [`Channel::pop`].
pub struct Channel {
    ring: [f64; RING],
    initial: f64,
    /// End of the last segment.
    t: f64,
    v: f64,
    slope: f64,
    /// Next integer sample time whose naive value has not been written yet.
    next_sample: u64,
    /// Next sample index to hand out from `pop`.
    read: u64,
    /// Slope changes smaller than this (volts per sample) are carried over to
    /// the next knot instead of being rendered on their own.
    pub slope_epsilon: f64,
}

impl Channel {
    pub fn new(initial: f64) -> Self {
        Channel {
            ring: [0.0; RING],
            initial,
            t: 0.0,
            v: initial,
            slope: 0.0,
            next_sample: 0,
            read: 0,
            slope_epsilon: 1e-9,
        }
    }

    /// Level to output before the first finished sample is available.
    pub fn value_at_start(&self) -> f64 {
        self.initial
    }

    pub fn time(&self) -> f64 {
        self.t
    }

    pub fn value(&self) -> f64 {
        self.v
    }

    /// Extends the signal with a straight line to value `v1` at time `t1`.
    /// `t1` must not be earlier than the current end. A zero-length segment
    /// is a value jump. Do not draw more than a few samples beyond what has
    /// been collected with `pop`: the ring buffer holds `RING` samples.
    pub fn line_to(&mut self, kernel: &Kernel, t1: f64, v1: f64) {
        debug_assert!(t1 < (self.read as usize + RING - HALF_WIDTH - 1) as f64);
        let dt = t1 - self.t;
        if dt <= 1e-12 {
            let dv = v1 - self.v;
            if dv != 0.0 {
                self.add_step(kernel, self.t, dv);
                self.v = v1;
            }
            return;
        }
        let slope = (v1 - self.v) / dt;
        let ds = slope - self.slope;
        if ds.abs() > self.slope_epsilon {
            self.add_ramp(kernel, self.t, ds);
            self.slope = slope;
        }
        // Naive samples on (t, t1], taken from the true line.
        while (self.next_sample as f64) <= t1 {
            let n = self.next_sample;
            let value = self.v + slope * (n as f64 - self.t);
            self.ring[(n as usize) & MASK] += value;
            self.next_sample += 1;
        }
        self.t = t1;
        self.v = v1;
    }

    /// Returns the next finished output sample. Valid once the signal has
    /// been drawn at least `LATENCY` samples past it.
    pub fn pop(&mut self) -> f64 {
        debug_assert!(self.t >= (self.read as usize + HALF_WIDTH) as f64);
        let i = (self.read as usize) & MASK;
        let out = self.ring[i];
        self.ring[i] = 0.0;
        self.read += 1;
        out
    }

    #[inline]
    fn add_ramp(&mut self, kernel: &Kernel, t: f64, ds: f64) {
        self.add_residual(kernel, t, ds, false);
    }

    #[inline]
    fn add_step(&mut self, kernel: &Kernel, t: f64, dv: f64) {
        self.add_residual(kernel, t, dv, true);
    }

    /// Adds `amount * B(n - t)` to every sample `n` within the kernel width,
    /// where `B` is the step residual `B1` or the ramp residual `B2`.
    fn add_residual(&mut self, kernel: &Kernel, t: f64, amount: f64, step: bool) {
        let k = t.floor();
        let frac = t - k;
        let k = k as i64;
        // Function table, and the table of its derivative.
        let (f, df) = if step {
            (&kernel.b1, &kernel.h)
        } else {
            (&kernel.b2, &kernel.b1)
        };
        // Right of the knot: samples k+1+j at distance j + (1 - frac).
        // Left of the knot (and on it): samples k-j at distance j + frac.
        // B2 is even and its derivative odd; B1 is odd and its derivative even.
        let sides = [
            (1.0 - frac, k + 1, 1i64, 1.0f64),
            (frac, k, -1i64, if step { -1.0 } else { 1.0 }),
        ];
        for (dist, start, dir, sign) in sides {
            let pos = dist * PHASES as f64;
            let mut p = pos as usize;
            let mut u = pos - p as f64;
            if p >= PHASES {
                p = PHASES - 1;
                u = 1.0;
            }
            // Cubic Hermite weights on [p, p+1] with step 1/PHASES.
            let u2 = u * u;
            let u3 = u2 * u;
            let w0 = 2.0 * u3 - 3.0 * u2 + 1.0;
            let w1 = -2.0 * u3 + 3.0 * u2;
            let step_len = 1.0 / PHASES as f64;
            let d0 = (u3 - 2.0 * u2 + u) * step_len;
            let d1 = (u3 - u2) * step_len;
            let a = amount * sign;
            let f0 = &f[p * ROW..p * ROW + ROW];
            let f1 = &f[(p + 1) * ROW..(p + 1) * ROW + ROW];
            let g0 = &df[p * ROW..p * ROW + ROW];
            let g1 = &df[(p + 1) * ROW..(p + 1) * ROW + ROW];
            for j in 0..ROW {
                let n = start + dir * j as i64;
                if n < self.read as i64 {
                    continue;
                }
                let value = w0 * f0[j] + w1 * f1[j] + d0 * g0[j] + d1 * g1[j];
                self.ring[(n as usize) & MASK] += a * value;
            }
        }
    }
}
