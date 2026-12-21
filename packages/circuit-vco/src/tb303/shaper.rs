//! Square shaper: Q8 with R35, C10 / R34 into its base, R45 and C11 on its
//! emitter, R36 from its collector to the 5.333 V reference.
//!
//! The sawtooth reaches Q8's base directly through R35 and, through C10,
//! as a decaying copy of each reset's jump. Q8 is off while its base is
//! above its emitter; when the base has come down far enough it turns on and
//! saturates, which is the square's high part. The emitter capacitor C11
//! (1 uF) holds the level that decides when that happens and follows the
//! duty cycle with a time constant of some 20 ms.
//!
//! Two capacitor voltages are states; the transistor is solved at every step
//! (Ebers-Moll, both junctions, so saturation is included).

use crate::expo::thermal_voltage;

pub const VCC: f64 = 12.0;
pub const VREF: f64 = 5.333;
const R35: f64 = 100e3;
const R34: f64 = 10e3;
const C10: f64 = 0.01e-6;
const R36: f64 = 10e3;
const R45: f64 = 22e3;
const C11: f64 = 1e-6;
// 2SA733 card (spice/tb303/models.lib).
const IS: f64 = 5e-14;
const BF: f64 = 250.0;
const BR: f64 = 4.0;
const EG: f64 = 1.11;
const XTI: f64 = 3.0;
const XTB: f64 = 1.5;
const TNOM: f64 = 298.15;
/// Collector-base junction capacitance at zero bias, and its grading, as on
/// the card. Multiplied by the stage's gain it slows the square's rise by a
/// few microseconds.
const CJC: f64 = 7e-12;
const VJC: f64 = 0.75;
const MJC: f64 = 0.33;

#[derive(Clone)]
pub struct Shaper {
    vt: f64,
    is: f64,
    bf: f64,
    br: f64,
    /// Voltage across C10 (sawtooth side positive) and on C11.
    vx: f64,
    ve: f64,
    /// Junction voltages at the last solution: emitter-base, collector-base.
    veb: f64,
    vcb: f64,
    /// Derivatives of the two states at the last solution, for the
    /// trapezoid rule.
    dvx: f64,
    dve: f64,
    /// Current the shaper pushes back into the sawtooth node, amperes.
    load: f64,
    /// Current through the collector-base capacitance at the last solution.
    i_cap: f64,
    /// Junction voltage above which Newton steps are limited.
    vcrit: f64,
}

impl Shaper {
    pub fn new(celsius: f64, saw: f64) -> Self {
        let mut s = Shaper { vt: 0.0, is: 0.0, bf: 0.0, br: 0.0, vx: 0.0, ve: 8.5, veb: -3.0, vcb: -6.0, dvx: 0.0, dve: 0.0, load: 0.0, i_cap: 0.0, vcrit: 0.6 };
        s.set_temperature(celsius);
        // Start with the base resting on the sawtooth and the transistor off.
        s.vx = 0.0;
        let _ = saw;
        s
    }

    pub fn set_temperature(&mut self, celsius: f64) {
        let t = celsius + 273.15;
        let ratio = t / TNOM;
        self.vt = thermal_voltage(t);
        self.is = IS * ratio.powf(XTI) * ((ratio - 1.0) * EG / self.vt).exp();
        self.bf = BF * ratio.powf(XTB);
        self.br = BR * ratio.powf(XTB);
        self.vcrit = self.vt * (self.vt / (std::f64::consts::SQRT_2 * self.is)).ln();
    }

    pub fn emitter_voltage(&self) -> f64 {
        self.ve
    }

    /// Sets the emitter capacitor's voltage (to start settled).
    pub fn set_emitter_voltage(&mut self, v: f64) {
        self.ve = v;
    }

    /// Current pushed back into the sawtooth node at the last solution.
    pub fn load_current(&self) -> f64 {
        self.load
    }

    /// Base voltage at the last solution.
    pub fn base_voltage(&self) -> f64 {
        self.ve - self.veb
    }

    /// Square output at the last solution.
    pub fn output(&self) -> f64 {
        // collector = base + vcb, base = emitter - veb
        self.ve - self.veb + self.vcb
    }

    /// Advances by `h` seconds to a moment when the sawtooth is `saw`.
    /// `theta` is 0.5 for the trapezoid rule, 1 for backward Euler (used
    /// across the reset's jump, where the trapezoid rule would ring).
    pub fn step(&mut self, h: f64, saw: f64, theta: f64) -> f64 {
        let (vt, is, vcrit) = (self.vt, self.is, self.vcrit);
        let a = theta * h / (R34 * C10);
        let vx_fixed = self.vx + (1.0 - theta) * h * self.dvx;
        let ve_fixed = self.ve + (1.0 - theta) * h * self.dve;
        let k = theta * h / C11;
        // Collector-base capacitance at the junction voltage of the last
        // solution (forward voltage positive), held over the step.
        let forward = self.vcb.min(0.5 * VJC);
        let c_cb = CJC / (1.0 - forward / VJC).powf(MJC);
        let g_cap = c_cb / (theta * h);
        let (vcb_old, i_cap_old) = (self.vcb, self.i_cap);
        let cap_current = move |vcb: f64| g_cap * (vcb - vcb_old) - (1.0 - theta) / theta * i_cap_old;
        // Unknowns: emitter-base and collector-base voltages, emitter voltage.
        let (mut veb, mut vcb, mut ve) = (self.veb, self.vcb, self.ve);
        let limit = |new: f64, old: f64| -> f64 {
            // Junction-voltage limiting as circuit simulators do it.
            if new > vcrit && (new - old).abs() > 2.0 * vt {
                if old > 0.0 {
                    let arg = 1.0 + (new - old) / vt;
                    if arg > 0.0 { old + vt * arg.ln() } else { vcrit }
                } else {
                    vt * (new / vt).max(1e-9).ln().max(1.0)
                }
            } else {
                new
            }
        };
        for _ in 0..60 {
            let ef = (veb / vt).min(60.0).exp();
            let er = (vcb / vt).min(60.0).exp();
            let (i_f, i_r) = (is * (ef - 1.0), is * (er - 1.0));
            let (gf, gr) = (is * ef / vt, is * er / vt);
            let ic = i_f - i_r * (1.0 + 1.0 / self.br);
            let ib = i_f / self.bf + i_r / self.br;
            let ie = ic + ib;
            let vb = ve - veb;
            let sq = vb + vcb;
            let vx = (vx_fixed + a * (saw - vb)) / (1.0 + a);
            // Residuals: base node, collector node, emitter capacitor.
            let i_cap = cap_current(vcb);
            let f1 = (saw - vb) / R35 + (saw - vx - vb) / R34 + ib + i_cap;
            let f2 = (sq - VREF) / R36 - ic + i_cap;
            let f3 = ve - ve_fixed - k * ((VCC - ve) / R45 - ie);
            // Partial derivatives with respect to (veb, vcb, ve).
            let dvb = [-1.0, 0.0, 1.0];
            let dvx_dvb = -a / (1.0 + a);
            let g_b = -1.0 / R35 - (1.0 + dvx_dvb) / R34; // d f1 / d vb through the resistors
            let dib = [gf / self.bf, gr / self.br, 0.0];
            let dic = [gf, -gr * (1.0 + 1.0 / self.br), 0.0];
            let mut j = [[0.0f64; 3]; 3];
            for c in 0..3 {
                let dsq = dvb[c] + if c == 1 { 1.0 } else { 0.0 };
                let dcap = if c == 1 { g_cap } else { 0.0 };
                j[0][c] = g_b * dvb[c] + dib[c] + dcap;
                j[1][c] = dsq / R36 - dic[c] + dcap;
                j[2][c] = (if c == 2 { 1.0 + k / R45 } else { 0.0 }) + k * (dic[c] + dib[c]);
            }
            // Solve the 3x3 system by elimination.
            let mut r = [-f1, -f2, -f3];
            for col in 0..3 {
                let mut p = col;
                for row in col + 1..3 {
                    if j[row][col].abs() > j[p][col].abs() {
                        p = row;
                    }
                }
                j.swap(col, p);
                r.swap(col, p);
                for row in col + 1..3 {
                    let m = j[row][col] / j[col][col];
                    for c in col..3 {
                        j[row][c] -= m * j[col][c];
                    }
                    r[row] -= m * r[col];
                }
            }
            let mut d = [0.0f64; 3];
            for row in (0..3).rev() {
                let mut s = r[row];
                for c in row + 1..3 {
                    s -= j[row][c] * d[c];
                }
                d[row] = s / j[row][row];
            }
            let new_veb = limit(veb + d[0], veb);
            let new_vcb = limit(vcb + d[1], vcb);
            let moved = (new_veb - veb).abs().max((new_vcb - vcb).abs()).max(d[2].abs());
            veb = new_veb;
            vcb = new_vcb;
            ve += d[2];
            if moved < 1e-9 {
                break;
            }
        }
        // Accept the step.
        let ef = (veb / vt).min(60.0).exp();
        let er = (vcb / vt).min(60.0).exp();
        let (i_f, i_r) = (is * (ef - 1.0), is * (er - 1.0));
        let ie = i_f * (1.0 + 1.0 / self.bf) - i_r;
        let vb = ve - veb;
        let vx = (vx_fixed + a * (saw - vb)) / (1.0 + a);
        self.dvx = (saw - vx - vb) / (R34 * C10);
        self.load = (vb - saw) / R35 - (saw - vx - vb) / R34;
        self.dve = ((VCC - ve) / R45 - ie) / C11;
        self.i_cap = cap_current(vcb);
        self.vx = vx;
        self.ve = ve;
        self.veb = veb;
        self.vcb = vcb;
        self.output()
    }
}
