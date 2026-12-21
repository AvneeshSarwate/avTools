//! Band-limiting kernel and its integrals.
//!
//! The output of the circuit simulation is a continuous piecewise-linear
//! voltage with knots at arbitrary (sub-sample) times. Sampling it at the
//! audio rate without aliasing means convolving it with a low-pass kernel
//! `h` first. For a piecewise-linear signal that convolution has a closed
//! form: every slope change `ds` at time `tk` contributes
//! `ds * H2(t - tk)`, where `H2` is the second integral of `h`, and every
//! value jump `dv` contributes `dv * H1(t - tk)`.
//!
//! Far from the knot `H2` equals a plain ramp and `H1` a plain step, so only
//! the differences ("residuals") need to be stored:
//!
//! ```text
//! B1(d) = H1(d) - step(d)     odd,  zero for |d| >= W
//! B2(d) = H2(d) - ramp(d)     even, zero for |d| >= W
//! ```
//!
//! Tables hold `d >= 0` only; the other side follows from the symmetry.
//! They are read with cubic Hermite interpolation, using the fact that
//! `B2' = B1` and `B1' = h` away from zero. That matters: a capacitor reset
//! is two huge opposite slope changes a fraction of a microsecond apart, and
//! their residuals must cancel to many digits.

/// Kernel half-width in output samples. Also the latency of the renderer.
pub const HALF_WIDTH: usize = 32;
/// Table phases per sample.
pub const PHASES: usize = 64;
/// Kaiser window shape. 10 gives roughly 100 dB of stop-band rejection.
const KAISER_BETA: f64 = 10.0;
/// -6 dB point in cycles per sample. At 0.5 the response is flat to about
/// 0.45 fs and aliasing is confined above 0.45 fs.
const CUTOFF: f64 = 0.5;
/// Integration sub-steps per table phase when building the tables.
const FINE: usize = 32;

fn bessel_i0(x: f64) -> f64 {
    let q = x * x / 4.0;
    let mut term = 1.0;
    let mut sum = 1.0;
    let mut k = 1.0;
    loop {
        term *= q / (k * k);
        sum += term;
        if term < sum * 1e-17 {
            return sum;
        }
        k += 1.0;
    }
}

/// Un-normalised kernel value at `t` samples from the centre.
fn raw_kernel(t: f64) -> f64 {
    let w = HALF_WIDTH as f64;
    let r = t / w;
    if r.abs() >= 1.0 {
        return 0.0;
    }
    let x = core::f64::consts::PI * 2.0 * CUTOFF * t;
    let sinc = if x.abs() < 1e-9 { 1.0 } else { x.sin() / x };
    let win = bessel_i0(KAISER_BETA * (1.0 - r * r).sqrt()) / bessel_i0(KAISER_BETA);
    2.0 * CUTOFF * sinc * win
}

/// Residual tables, laid out `[phase][tap]`: entry `(p, j)` is the value at
/// distance `j + p / PHASES` samples from the knot.
pub struct Kernel {
    pub b2: Vec<f64>,
    pub b1: Vec<f64>,
    pub h: Vec<f64>,
    /// Kernel area before normalisation; kept so tests can rebuild `h`.
    pub scale: f64,
}

pub const ROW: usize = HALF_WIDTH;

impl Kernel {
    pub fn new() -> Self {
        let w = HALF_WIDTH;
        let per_sample = PHASES * FINE;
        let n = w * per_sample; // intervals on [-W, 0]
        let dt = 1.0 / per_sample as f64;

        // Integrate from -W up to 0 with the trapezoid rule.
        let mut hv = vec![0.0f64; n + 1];
        for (i, v) in hv.iter_mut().enumerate() {
            *v = raw_kernel(-(w as f64) + i as f64 * dt);
        }
        let mut h1 = vec![0.0f64; n + 1];
        for i in 1..=n {
            h1[i] = h1[i - 1] + 0.5 * dt * (hv[i - 1] + hv[i]);
        }
        // Symmetric kernel: half of the area lies left of zero.
        let scale = 0.5 / h1[n];
        for i in 0..=n {
            hv[i] *= scale;
            h1[i] *= scale;
        }
        let mut h2 = vec![0.0f64; n + 1];
        for i in 1..=n {
            h2[i] = h2[i - 1] + 0.5 * dt * (h1[i - 1] + h1[i]);
        }

        // Fold onto d >= 0:  B2(d) = H2(-d),  B1(d) = -H1(-d),  h(d) = h(-d).
        let rows = PHASES + 1;
        let mut b2 = vec![0.0f64; rows * ROW];
        let mut b1 = vec![0.0f64; rows * ROW];
        let mut h = vec![0.0f64; rows * ROW];
        for p in 0..rows {
            for j in 0..ROW {
                let fine_index = (j * PHASES + p) * FINE; // distance in fine steps
                if fine_index <= n {
                    let src = n - fine_index;
                    b2[p * ROW + j] = h2[src];
                    b1[p * ROW + j] = -h1[src];
                    h[p * ROW + j] = hv[src];
                }
            }
        }
        Kernel { b2, b1, h, scale }
    }

    /// Kernel value at `t` samples, for tests and analysis.
    pub fn value(&self, t: f64) -> f64 {
        raw_kernel(t) * self.scale
    }
}

/// The one set of tables every channel shares, built on first use.
pub fn shared() -> &'static Kernel {
    static KERNEL: std::sync::OnceLock<Kernel> = std::sync::OnceLock::new();
    KERNEL.get_or_init(Kernel::new)
}

impl Default for Kernel {
    fn default() -> Self {
        Self::new()
    }
}
