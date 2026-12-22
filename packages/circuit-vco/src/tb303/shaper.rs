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
    /// How fast the unknowns moved over the last step, volts per second.
    trend: [f64; 3],
    /// A forward voltage and the collector-base capacitance there.
    c_cb: (f64, f64),
}

/// exp, held to a range no circuit leaves, and nothing at all for a junction
/// so far off that the 1 taken from it swallows it.
#[inline]
fn junction(x: f64) -> f64 {
    if x < -40.0 {
        0.0
    } else {
        crate::math::exp(x.min(60.0))
    }
}

impl Shaper {
    pub fn new(celsius: f64, saw: f64) -> Self {
        let mut s = Shaper { vt: 0.0, is: 0.0, bf: 0.0, br: 0.0, vx: 0.0, ve: 8.5, veb: -3.0, vcb: -6.0, dvx: 0.0, dve: 0.0, load: 0.0, i_cap: 0.0, vcrit: 0.6, trend: [0.0; 3], c_cb: (0.0, CJC) };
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

    /// How fast the output moved over the last step, volts per second.
    pub fn output_trend(&self) -> f64 {
        self.trend[2] - self.trend[0] + self.trend[1]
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
        if (forward - self.c_cb.0).abs() > 1e-3 {
            self.c_cb = (forward, CJC / (1.0 - forward / VJC).powf(MJC));
        }
        let g_cap = self.c_cb.1 / (theta * h);
        let (vcb_old, i_cap_old) = (self.vcb, self.i_cap);
        let cap_current = move |vcb: f64| g_cap * (vcb - vcb_old) - (1.0 - theta) / theta * i_cap_old;
        // Unknowns: emitter-base and collector-base voltages, emitter voltage.
        // They start where the last step's movement would take them, unless
        // that would turn a junction on harder.
        let ahead = |v: f64, trend: f64| if v < vcrit { (v + h * trend).min(vcrit) } else { v };
        let before = [self.veb, self.vcb, self.ve];
        let (mut veb, mut vcb, mut ve) = (ahead(self.veb, self.trend[0]), ahead(self.vcb, self.trend[1]), self.ve + h * self.trend[2]);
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
        let mut ie_now = 0.0;
        for _ in 0..60 {
            let (ef, er) = (junction(veb / vt), junction(vcb / vt));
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
            // Partial derivatives with respect to (veb, vcb, ve). The third
            // equation gives ve from the other two; what is left is two by two.
            let g_b = -1.0 / R35 - (1.0 - a / (1.0 + a)) / R34; // d f1 / d vb through the resistors
            let (dic0, dic1) = (gf, -gr * (1.0 + 1.0 / self.br));
            let (dib0, dib1) = (gf / self.bf, gr / self.br);
            let pivot = 1.0 / (1.0 + k / R45);
            let (e0, e1, e2) = (k * (dic0 + dib0) * pivot, k * (dic1 + dib1) * pivot, -f3 * pivot);
            let j00 = -g_b + dib0 - g_b * e0;
            let j01 = dib1 + g_cap - g_b * e1;
            let r0 = -f1 - g_b * e2;
            let j10 = -1.0 / R36 - dic0 - e0 / R36;
            let j11 = 1.0 / R36 - dic1 + g_cap - e1 / R36;
            let r1 = -f2 - e2 / R36;
            let det = 1.0 / (j00 * j11 - j01 * j10);
            let d0 = (r0 * j11 - r1 * j01) * det;
            let d1 = (j00 * r1 - j10 * r0) * det;
            let d = [d0, d1, e2 - e0 * d0 - e1 * d1];
            let new_veb = limit(veb + d[0], veb);
            let new_vcb = limit(vcb + d[1], vcb);
            let moved = (new_veb - veb).abs().max((new_vcb - vcb).abs()).max(d[2].abs());
            // The emitter's current after this move, by its slope: the moves
            // that end the loop are far too small for more to matter.
            ie_now = ie + (dic0 + dib0) * (new_veb - veb) + (dic1 + dib1) * (new_vcb - vcb);
            veb = new_veb;
            vcb = new_vcb;
            ve += d[2];
            // Each round squares the error (over twice the thermal voltage):
            // after a move this small what is left is some 1e-11 V.
            // With both junctions off the equations are linear, and one
            // round solves them outright.
            let linear = ef == 0.0 && er == 0.0 && veb < -40.0 * vt && vcb < -40.0 * vt;
            if moved < 1e-6 || linear {
                break;
            }
        }
        // Accept the step.
        let vb = ve - veb;
        let vx = (vx_fixed + a * (saw - vb)) / (1.0 + a);
        self.dvx = (saw - vx - vb) / (R34 * C10);
        self.load = (vb - saw) / R35 - (saw - vx - vb) / R34;
        self.dve = ((VCC - ve) / R45 - ie_now) / C11;
        self.i_cap = cap_current(vcb);
        self.vx = vx;
        self.ve = ve;
        self.veb = veb;
        self.vcb = vcb;
        let per_h = 1.0 / h;
        self.trend = [(veb - before[0]) * per_h, (vcb - before[1]) * per_h, (ve - before[2]) * per_h];
        self.output()
    }
}
