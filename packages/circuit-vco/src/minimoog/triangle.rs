//! Triangle shaper: Q2 folds the sawtooth, Q1 buffers it.
//!
//! While the sawtooth is positive Q2 is saturated and its collector follows
//! the sawtooth; once it goes negative Q2 becomes an inverter. The fold
//! between the two is rounded, the two slopes differ slightly, and the fold
//! does not sit exactly at the middle of the sawtooth, which leaves a small
//! step in the triangle at every reset. All of that comes from solving the
//! drawn circuit with the transistor equations ngspice uses (Gummel-Poon,
//! DC part), so it follows the resistor values and the temperature.

use super::unit::{Unit, V_NEG, V_POS};
use crate::expo::K_OVER_Q;

// 2N3392 card (spice/models.lib).
const IS: f64 = 1e-14;
const BF: f64 = 210.0;
const BR: f64 = 4.0;
const VAF: f64 = 100.0;
const IKF: f64 = 80e-3;
const RB: f64 = 100.0;
const EG: f64 = 1.11;
const XTI: f64 = 3.0;
const XTB: f64 = 1.5;
const TNOM: f64 = 298.15;

struct Device {
    vt: f64,
    is: f64,
    bf: f64,
    br: f64,
}

impl Device {
    fn at(celsius: f64) -> Self {
        let t = celsius + 273.15;
        let vt = K_OVER_Q * t;
        let ratio = t / TNOM;
        let is = IS * ratio.powf(XTI) * ((ratio - 1.0) * EG / vt).exp();
        let beta = ratio.powf(XTB);
        Device { vt, is, bf: BF * beta, br: BR * beta }
    }

    /// Collector and base currents for junction voltages `vbe`, `vbc`.
    fn currents(&self, vbe: f64, vbc: f64) -> (f64, f64) {
        let ef = (vbe / self.vt).min(80.0).exp();
        let er = (vbc / self.vt).min(80.0).exp();
        let i_f = self.is * (ef - 1.0);
        let i_r = self.is * (er - 1.0);
        let q1 = 1.0 / (1.0 - vbc / VAF);
        let q2 = i_f / IKF;
        let qb = 0.5 * q1 * (1.0 + (1.0 + 4.0 * q2).sqrt());
        let ic = (i_f - i_r) / qb - i_r / self.br;
        let ib = i_f / self.bf + i_r / self.br;
        (ic, ib)
    }
}

/// Solves the shaper for one sawtooth voltage. `x` holds the unknowns
/// (Q2's internal base, emitter, collector; Q1's emitter) and is used as the
/// starting point, so sweeping the sawtooth in small steps converges fast.
fn solve(unit: &Unit, dev: &Device, saw: f64, x: &mut [f64; 4]) -> f64 {
    let residual = |x: &[f64; 4]| -> [f64; 4] {
        let (vb, ve, vn, ve1) = (x[0], x[1], x[2], x[3]);
        let (ic2, ib2) = dev.currents(vb - ve, vb - vn);
        let (ic1, ib1) = dev.currents(vn - ve1, vn - V_POS);
        [
            (saw - vb) / RB - ib2,
            ic2 + ib2 - (ve - V_NEG) / unit.r29,
            (V_POS - vn) / unit.r3 - (vn - V_NEG) / unit.r14 - ic2 - ib1,
            ic1 + ib1 - (ve1 - V_NEG) / (unit.r28 + unit.r23),
        ]
    };
    for _ in 0..60 {
        let f = residual(x);
        // Numerical Jacobian, then a 4x4 solve.
        let mut j = [[0.0f64; 4]; 4];
        for c in 0..4 {
            let mut xp = *x;
            let h = 1e-6;
            xp[c] += h;
            let fp = residual(&xp);
            for r in 0..4 {
                j[r][c] = (fp[r] - f[r]) / h;
            }
        }
        let mut rhs = [-f[0], -f[1], -f[2], -f[3]];
        // Gaussian elimination with partial pivoting.
        for col in 0..4 {
            let mut pivot = col;
            for r in col + 1..4 {
                if j[r][col].abs() > j[pivot][col].abs() {
                    pivot = r;
                }
            }
            j.swap(col, pivot);
            rhs.swap(col, pivot);
            for r in col + 1..4 {
                let m = j[r][col] / j[col][col];
                for c in col..4 {
                    j[r][c] -= m * j[col][c];
                }
                rhs[r] -= m * rhs[col];
            }
        }
        let mut dx = [0.0f64; 4];
        for r in (0..4).rev() {
            let mut s = rhs[r];
            for c in r + 1..4 {
                s -= j[r][c] * dx[c];
            }
            dx[r] = s / j[r][r];
        }
        // Junction voltages move exponentially: limit the step.
        let largest = dx.iter().fold(0.0f64, |m, v| m.max(v.abs()));
        let scale = if largest > 0.05 { 0.05 / largest } else { 1.0 };
        for i in 0..4 {
            x[i] += scale * dx[i];
        }
        if largest < 1e-10 {
            break;
        }
    }
    // Output divider R28 / R23 from Q1's emitter to -10 V.
    V_NEG + (x[3] - V_NEG) * unit.r23 / (unit.r28 + unit.r23)
}

pub const SAW_MIN: f64 = -4.8;
pub const SAW_MAX: f64 = 4.8;
const GRID: usize = 481;

/// Triangle output on an even grid of sawtooth voltages from `SAW_MAX` down
/// to `SAW_MIN`.
pub fn transfer_grid(unit: &Unit, celsius: f64) -> Vec<f64> {
    let dev = Device::at(celsius);
    let mut x = [SAW_MAX - 0.7, SAW_MAX - 0.65, SAW_MAX - 0.6, SAW_MAX - 1.25];
    (0..GRID)
        .map(|i| {
            let saw = SAW_MAX - (SAW_MAX - SAW_MIN) * i as f64 / (GRID - 1) as f64;
            solve(unit, &dev, saw, &mut x)
        })
        .collect()
}

pub fn grid_saw(i: usize) -> f64 {
    SAW_MAX - (SAW_MAX - SAW_MIN) * i as f64 / (GRID - 1) as f64
}

/// The transfer curve as straight pieces: breakpoints `(saw, triangle)` in
/// order of falling sawtooth, chosen so the pieces stay within `tolerance`
/// volts of the curve.
#[derive(Clone, Default)]
pub struct Curve {
    pub saw: Vec<f64>,
    pub tri: Vec<f64>,
}

/// Working space for rebuilding a curve without allocating: the oscillator
/// does it on the audio thread whenever its board's temperature moves.
pub struct Scratch {
    grid: Vec<f64>,
    keep: Vec<bool>,
    stack: Vec<(usize, usize)>,
}

impl Default for Scratch {
    fn default() -> Self {
        Scratch { grid: Vec::with_capacity(GRID), keep: Vec::with_capacity(GRID), stack: Vec::with_capacity(2 * GRID) }
    }
}

impl Curve {
    pub fn from_grid(grid: &[f64], tolerance: f64) -> Self {
        let mut curve = Curve::default();
        let mut scratch = Scratch::default();
        curve.fill_from_grid(grid, tolerance, &mut scratch.keep, &mut scratch.stack);
        curve
    }

    /// As `from_grid`, into this curve, reusing its storage and the
    /// caller's working space.
    fn fill_from_grid(&mut self, grid: &[f64], tolerance: f64, keep: &mut Vec<bool>, stack: &mut Vec<(usize, usize)>) {
        let n = grid.len();
        keep.clear();
        keep.resize(n, false);
        keep[0] = true;
        keep[n - 1] = true;
        stack.clear();
        stack.push((0usize, n - 1));
        while let Some((a, b)) = stack.pop() {
            if b <= a + 1 {
                continue;
            }
            let mut worst = 0.0;
            let mut at = a;
            for i in a + 1..b {
                let line = grid[a] + (grid[b] - grid[a]) * (i - a) as f64 / (b - a) as f64;
                let d = (grid[i] - line).abs();
                if d > worst {
                    worst = d;
                    at = i;
                }
            }
            if worst > tolerance {
                keep[at] = true;
                stack.push((a, at));
                stack.push((at, b));
            }
        }
        self.saw.clear();
        self.tri.clear();
        self.saw.reserve(n);
        self.tri.reserve(n);
        for i in 0..n {
            if keep[i] {
                self.saw.push(grid_saw(i));
                self.tri.push(grid[i]);
            }
        }
    }

    /// Index of the first breakpoint strictly below `saw`.
    pub fn below(&self, saw: f64) -> usize {
        self.saw.partition_point(|&s| s >= saw)
    }

    /// Triangle voltage at `saw`, given `i = self.below(saw)`.
    #[inline]
    pub fn eval_at(&self, saw: f64, i: usize) -> f64 {
        let n = self.saw.len();
        let (a, b) = if i == 0 {
            (0, 1)
        } else if i >= n {
            (n - 2, n - 1)
        } else {
            (i - 1, i)
        };
        self.tri[a] + (self.tri[b] - self.tri[a]) * (saw - self.saw[a]) / (self.saw[b] - self.saw[a])
    }

    pub fn eval(&self, saw: f64) -> f64 {
        self.eval_at(saw, self.below(saw))
    }
}

/// Transfer curves on a ladder of temperatures, so the curve for any
/// temperature in between costs an interpolation, not a circuit solve.
pub struct Shaper {
    first: f64,
    step: f64,
    grids: Vec<Vec<f64>>,
}

impl Shaper {
    pub fn new(unit: &Unit) -> Self {
        let first = -5.0;
        let step = 5.0;
        let grids = (0..15).map(|i| transfer_grid(unit, first + step * i as f64)).collect();
        Shaper { first, step, grids }
    }

    pub fn curve(&self, celsius: f64, tolerance: f64) -> Curve {
        let mut curve = Curve::default();
        self.curve_into(celsius, tolerance, &mut curve, &mut Scratch::default());
        curve
    }

    /// As `curve`, into an existing curve, without allocating once the
    /// curve and working space have been used once.
    pub fn curve_into(&self, celsius: f64, tolerance: f64, curve: &mut Curve, scratch: &mut Scratch) {
        let pos = ((celsius - self.first) / self.step).clamp(0.0, (self.grids.len() - 1) as f64 - 1e-9);
        let i = pos as usize;
        let u = pos - i as f64;
        scratch.grid.clear();
        scratch.grid.extend(self.grids[i].iter().zip(&self.grids[i + 1]).map(|(a, b)| a + (b - a) * u));
        curve.fill_from_grid(&scratch.grid, tolerance, &mut scratch.keep, &mut scratch.stack);
    }
}
