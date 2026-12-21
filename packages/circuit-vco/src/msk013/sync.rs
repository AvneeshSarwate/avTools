//! The module's "soft" sync parts, solved as a circuit.
//!
//! The other oscillator's square reaches this one's Schmitt trigger output
//! through C16 (6800 pF) and the diode D3, with R51 (10k) from their
//! junction to ground. The trigger's output is a current into R55 (2.7k),
//! so the diode can lift it but never pull it down. Three things follow,
//! all of them in ngspice runs of the module's netlist:
//!
//! * a rising edge of the other square lifts the trigger's output to about
//!   9 V, from where it falls back over some tens of microseconds. A falling
//!   triangle turns upward at once; a rising one cannot turn at its usual
//!   peak until the pulse has gone, and then only slowly, because the
//!   capacitor holds the output up;
//! * whenever the trigger's output is low the diode conducts steadily
//!   through R51, which raises that level from -1.54 V to -1.31 V and with
//!   it the triangle's lower turning point from -5.63 V to -4.86 V: with
//!   sync connected the oscillator runs about 7 % faster and lopsided;
//! * a falling edge of the other square takes the diode out of circuit for
//!   about 160 microseconds, restoring the full lower turning point.
//!
//! One unknown, the voltage where C16, R51 and D3 meet, is carried through
//! time; the diode's current is solved from it whenever it is needed.

/// R51, R55 (ohms) and C16 (farads).
const R51: f64 = 10e3;
pub(super) const R55: f64 = 2.7e3;
const C16: f64 = 6.8e-9;
/// D3, a 1N4148: saturation current, emission coefficient times the thermal
/// voltage at 25 C, series resistance. The same figures as the card in
/// `spice/msk013/sync.cir`.
const D_IS: f64 = 3e-9;
const D_NVT: f64 = 1.8 * 0.025693;
const D_RS: f64 = 0.7;
/// Below this voltage across diode and R55 the diode passes nothing that
/// matters (under 0.1 uA).
pub(super) const D_OFF: f64 = 0.15;
/// How far an edge of the other oscillator's square (10.8 V in 2.1 us)
/// moves the junction. A rising edge is taken as a jump at its middle; the
/// part of it the diode drains away while it rises is left out here.
const STEP_RISE: f64 = 10.63;
const STEP_FALL: f64 = 10.8;
/// Taking the rising edge as a jump, the jump that fits what follows comes
/// this long after the edge's middle (microseconds). Fitted to ngspice.
pub(super) const PULSE_LAG_US: f64 = 0.55;
/// The trigger lets go according to how stiffly its output is held. The
/// diode holds it against the capacitor, which gives a little in the time
/// the trigger takes: this resistance in series with the diode stands for
/// that. Fitted to the lower turning point with the diode conducting.
const GIVE: f64 = 390.0;

pub(super) struct SyncNet {
    /// Voltage where C16, R51 and D3 meet.
    pub u: f64,
    /// Whether the other oscillator's square is high.
    pub master_high: bool,
    /// Its last rising edge, the time between its last two, and when it is
    /// expected to fall (samples).
    pub last_rise: f64,
    pub interval: f64,
    pub next_fall: f64,
}

/// The network at one moment, and how it moves from there.
#[derive(Clone, Copy)]
pub(super) struct Point {
    /// The trigger's output voltage.
    pub s: f64,
    /// How much of a change at the junction reaches the trigger's output:
    /// 0 with the diode off, towards 1 as it conducts.
    pub w: f64,
    /// Where the junction is heading and how fast (per microsecond), with
    /// the diode's slope frozen at this moment's.
    pub u_eq: f64,
    pub rate: f64,
    /// Whether the diode conducts.
    pub on: bool,
    u: f64,
    /// The diode's own resistance at this current (infinite when off).
    r_diode: f64,
}

impl Point {
    /// Junction voltage `us` microseconds on.
    pub fn u_after(&self, us: f64) -> f64 {
        self.u_eq + (self.u - self.u_eq) * (-self.rate * us).exp()
    }

    /// The trigger's output `us` microseconds on.
    pub fn s_after(&self, us: f64) -> f64 {
        self.s + self.w * (self.u_after(us) - self.u)
    }

    /// Resistance holding the trigger's output, as the trigger sees it when
    /// it lets go.
    pub fn node_resistance(&self) -> f64 {
        if self.on {
            R55 * (self.r_diode + GIVE) / (R55 + self.r_diode + GIVE)
        } else {
            R55
        }
    }

    /// Microseconds until the junction reaches `u1`, if it is on its way there.
    pub fn time_to(&self, u1: f64) -> Option<f64> {
        let ratio = (u1 - self.u_eq) / (self.u - self.u_eq);
        if ratio > 0.0 && ratio < 1.0 {
            Some(-ratio.ln() / self.rate)
        } else {
            None
        }
    }
}

impl SyncNet {
    pub fn new() -> Self {
        SyncNet { u: 0.0, master_high: false, last_rise: f64::NEG_INFINITY, interval: f64::INFINITY, next_fall: f64::INFINITY }
    }

    /// Solves the diode with the trigger's own output level at `level`
    /// volts (what it would be with the diode out of circuit).
    pub fn solve(&self, level: f64) -> Point {
        let drive = self.u - level;
        if drive < D_OFF {
            return Point { s: level, w: 0.0, u_eq: 0.0, rate: 1e-6 / (R51 * C16), on: false, u: self.u, r_diode: f64::INFINITY };
        }
        // Diode voltage x: x + (Rs + R55) i(x) = drive. Convex and rising;
        // Newton from above the root comes down on it steadily.
        let r = D_RS + R55;
        let mut x = drive.min(D_NVT * (drive / (r * D_IS) + 1.0).ln());
        let mut i = 0.0;
        for _ in 0..20 {
            let e = (x / D_NVT).exp();
            i = D_IS * (e - 1.0);
            let h = x + r * i - drive;
            let step = h / (1.0 + r * D_IS * e / D_NVT);
            x -= step;
            if step.abs() < 1e-10 {
                break;
            }
        }
        let g = 1.0 / (D_NVT / (i + D_IS) + r); // di/du
        let pull = 1.0 / R51 + g;
        Point {
            s: level + i * R55,
            w: g * R55,
            u_eq: self.u - (self.u / R51 + i) / pull,
            rate: 1e-6 * pull / C16,
            on: true,
            u: self.u,
            r_diode: D_NVT / (i + D_IS) + D_RS,
        }
    }

    /// The other square rises at time `t` (samples).
    pub fn rise(&mut self, t: f64) {
        self.interval = t - self.last_rise;
        self.last_rise = t;
        // Taken to be a square wave: down again half a period on.
        self.next_fall = if self.interval.is_finite() { t + 0.5 * self.interval } else { f64::INFINITY };
        if !self.master_high {
            self.u += STEP_RISE;
        } else {
            // Never seen falling (the first cycle): as if it had long ago.
            self.u = STEP_RISE;
        }
        self.master_high = true;
    }

    /// The other square falls.
    pub fn fall(&mut self) {
        self.u -= STEP_FALL;
        self.master_high = false;
        self.next_fall = f64::INFINITY;
    }
}
