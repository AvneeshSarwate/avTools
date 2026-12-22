//! Renders a continuous piecewise-linear signal, described by knots at
//! arbitrary sub-sample times, to audio-rate samples without aliasing.

use crate::kernel::{Kernel, HALF_WIDTH, PHASES, ROW};

/// How far ahead of the read position the buffer reaches, in samples.
const RING: usize = 128;
const _: () = assert!(RING >= 2 * HALF_WIDTH + 4);

/// Output delay of [`Channel`] in samples.
pub const LATENCY: usize = HALF_WIDTH;

/// One rendered signal. Time is measured in output samples from the start of
/// the stream; the caller draws the signal with [`Channel::line_to`] and
/// collects one finished sample per unit of time with [`Channel::pop`].
pub struct Channel {
    /// Samples from number `base` on. Kept as one straight run, moved down
    /// now and then, so that a knot's correction can be added with vector
    /// instructions.
    ring: [f64; 2 * RING],
    base: u64,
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
        // The tables take some milliseconds to work out: now, not when the
        // first sample is wanted.
        crate::kernel::shared();
        Channel {
            ring: [0.0; 2 * RING],
            base: 0,
            initial,
            t: 0.0,
            v: initial,
            slope: 0.0,
            next_sample: 0,
            read: 0,
            slope_epsilon: 1e-5,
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
            self.ring[(n - self.base) as usize] += value;
            self.next_sample += 1;
        }
        self.t = t1;
        self.v = v1;
    }

    /// Returns the next finished output sample. Valid once the signal has
    /// been drawn at least `LATENCY` samples past it.
    pub fn pop(&mut self) -> f64 {
        debug_assert!(self.t >= (self.read as usize + HALF_WIDTH) as f64);
        let out = self.ring[(self.read - self.base) as usize];
        self.read += 1;
        if self.read - self.base == RING as u64 {
            self.ring.copy_within(RING.., 0);
            self.ring[RING..].fill(0.0);
            self.base = self.read;
        }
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
        let mut row = [0.0; ROW];
        interpolate(&mut row, f, df, 1.0 - frac, amount);
        let start = k + 1 - self.base as i64;
        // Samples already handed out are past changing.
        let skip = (self.read as i64 - (k + 1)).clamp(0, ROW as i64) as usize;
        let at = (start + skip as i64) as usize;
        for (r, v) in self.ring[at..at + ROW - skip].iter_mut().zip(&row[skip..]) {
            *r += v;
        }
        interpolate(&mut row, f, df, frac, if step { -amount } else { amount });
        let count = (k + 1 - self.read as i64).clamp(0, ROW as i64) as usize;
        let end = (k + 1 - self.base as i64).max(0) as usize;
        for (r, v) in self.ring[end - count..end].iter_mut().zip(row[..count].iter().rev()) {
            *r += v;
        }
    }

    /// Starts the signal afresh after a stretch in which it was not drawn:
    /// `ticks` samples have been asked for so far, and it stands at `v` from
    /// the oldest one not yet handed out up to now, time `ticks`.
    pub fn restart(&mut self, ticks: u64, v: f64) {
        self.read = ticks.saturating_sub(LATENCY as u64);
        self.base = self.read;
        self.next_sample = ticks + 1;
        self.ring = [0.0; 2 * RING];
        self.ring[..(self.next_sample - self.read) as usize].fill(v);
        self.initial = v;
        self.t = ticks as f64;
        self.v = v;
        self.slope = 0.0;
    }
}

/// `amount` times a residual at distances `dist + j`, from its table `f`
/// and its derivative's `df`.
#[inline(always)]
fn interpolate(out: &mut [f64; ROW], f: &[f64], df: &[f64], dist: f64, amount: f64) {
    let pos = dist * PHASES as f64;
    let p = (pos as usize).min(PHASES - 1);
    // Cubic Hermite weights on [p, p+1] with step 1/PHASES.
    let u = pos - p as f64;
    let u2 = u * u;
    let u3 = u2 * u;
    let step_len = 1.0 / PHASES as f64;
    let w0 = amount * (2.0 * u3 - 3.0 * u2 + 1.0);
    let w1 = amount * (-2.0 * u3 + 3.0 * u2);
    let d0 = amount * (u3 - 2.0 * u2 + u) * step_len;
    let d1 = amount * (u3 - u2) * step_len;
    fn row(t: &[f64], p: usize) -> &[f64; ROW] {
        t[p * ROW..(p + 1) * ROW].try_into().unwrap()
    }
    let (f0, f1) = (row(f, p), row(f, p + 1));
    let (g0, g1) = (row(df, p), row(df, p + 1));
    for j in 0..ROW {
        out[j] = w0 * f0[j] + w1 * f1[j] + d0 * g0[j] + d1 * g1[j];
    }
}
