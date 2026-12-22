//! Core, sawtooth follower and square shaper, advanced event by event.

use super::calib;
use super::shaper::{Shaper, VCC};
use super::sync_calib;
use crate::curve::Curve;
use crate::kernel;
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::{Events, MIDDLE_C_HZ};

/// Timing capacitor C33.
pub const C33: f64 = 0.01e-6;
/// Follower load R105.
const R105: f64 = 10e3;
/// Longest step of the square shaper's circuit solve, in samples.
const SHAPER_STEP: f64 = 1.0;
/// A span is split when the square departs from a straight line by more
/// than this: volts times samples, as what is left of a departure in the
/// output goes by how long it lasts.
const SHAPER_BEND: f64 = 3e-4;
const CONTROL_INTERVAL: u32 = 64;

#[derive(Clone, Debug)]
pub struct Settings {
    /// Temperature of the board, Celsius.
    pub celsius: f64,
    /// Follower JFET Q28 (2SK30A, O rank): square-law gain in A/V^2 and
    /// pinch-off voltage. The rank spans IDSS 0.6 to 1.4 mA; the default is
    /// its middle.
    pub jfet_beta: f64,
    pub jfet_pinch_off: f64,
    /// Slow random pitch wander, cents RMS per decade of rate. 0 for none.
    pub pitch_wander_cents: f64,
    /// Noise on the latch's firing level, volts RMS, afresh every cycle.
    pub threshold_noise: f64,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { celsius: 30.0, jfet_beta: 1e-3, jfet_pinch_off: -1.0, pitch_wander_cents: 0.25, threshold_noise: 30e-6 }
    }
}

impl Settings {
    /// No noise, 25 C: for measurements.
    pub fn ideal() -> Self {
        Settings { celsius: 25.0, pitch_wander_cents: 0.0, threshold_noise: 0.0, ..Settings::default() }
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Phase {
    Ramp,
    Reset { t0: f64, ramp_from: f64, saw_from: f64, saw_to: f64, next: usize },
}

fn lookup(xs: &[f64], ys: &[f64], x: f64) -> f64 {
    if x <= xs[0] {
        return ys[0];
    }
    let n = xs.len();
    if x >= xs[n - 1] {
        return ys[n - 1];
    }
    let i = xs.partition_point(|&v| v <= x);
    ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1])
}

/// Follower output for a gate voltage and a current pushed into its output
/// by whatever it drives: the JFET's equations as in the ngspice card
/// (square law, with the triode region the follower enters near the top of
/// the ramp, where it runs out of headroom) into R105.
fn follower(gate: f64, load: f64, beta: f64, pinch_off: f64) -> f64 {
    const LAMBDA: f64 = 0.01;
    let drain_current = |vs: f64| -> (f64, f64) {
        // Current and its derivative with respect to the source voltage.
        let over = gate - vs - pinch_off;
        if over <= 0.0 {
            return (0.0, 0.0);
        }
        let vds = VCC - vs;
        let k = 1.0 + LAMBDA * vds;
        if vds >= over {
            (beta * over * over * k, -2.0 * beta * over * k - beta * over * over * LAMBDA)
        } else {
            let core = vds * (2.0 * over - vds);
            // d(core)/d(vs) = -(2 over - vds) + vds * (-2 + 1) = -2 over
            (beta * core * k, beta * (-2.0 * over) * k - beta * core * LAMBDA)
        }
    };
    let mut vs = (gate - 0.3).clamp(0.0, VCC);
    for _ in 0..40 {
        let (id, did) = drain_current(vs);
        let f = id + load - vs / R105;
        let step = f / (did - 1.0 / R105);
        vs = (vs - step).clamp(0.0, VCC);
        if step.abs() < 1e-12 {
            break;
        }
    }
    vs
}

pub struct Oscillator {
    pub settings: Settings,
    sample_rate: f64,
    us: f64,
    rng: Rng,
    wander: Flicker,
    wander_octaves: f64,
    control_countdown: u32,
    /// Charging current at middle C, set by `tune`.
    pub current_at_middle_c: f64,
    current_override: Option<f64>,
    follower: Curve,
    follower_index: usize,
    resistance: Curve,
    /// The ramp along the piece being drawn: time, voltage, slope per sample.
    ramp_at: (f64, f64, f64),

    n: u64,
    t: f64,
    /// Voltage on C33.
    v: f64,
    phase: Phase,
    current: f64,
    fire_jitter: f64,
    cycles: u64,
    first_fire: f64,
    last_fire: f64,
    starts: Events,
    pending_sync: Events,

    /// The one output wanted (0 or 1), or both.
    wanted: Option<usize>,
    /// The pitch `current` was worked out for, and the slope for a current.
    current_for: f64,
    slope_for: (f64, f64),
    /// The highest level the latch can fire at, bar its noise.
    fire_ceiling: f64,

    saw: Channel,
    sq: Channel,
    shaper: Shaper,
    /// Where the shaper has been advanced to.
    shaper_t: f64,
    shaper_saw: f64,
    /// A reset in progress: its start time and the square's level then.
    sq_fall: Option<(f64, f64)>,
}

impl Oscillator {
    pub fn new(sample_rate: f64, settings: Settings, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let mut wander = Flicker::new(sample_rate / CONTROL_INTERVAL as f64);
        wander.randomize(&mut rng);
        let (beta, pinch) = (settings.jfet_beta, settings.jfet_pinch_off);
        let follower_curve = Curve::from_fn(12.0, 4.0, 401, 1e-3, |g| follower(g, 0.0, beta, pinch));
        // Output resistance of the follower along the ramp: how far a
        // microampere from the square shaper moves the sawtooth.
        let resistance_curve = Curve::from_fn(12.0, 4.0, 81, 2.0, |g| {
            (follower(g, 1e-6, beta, pinch) - follower(g, -1e-6, beta, pinch)) / 2e-6
        });
        let v0 = calib::END_VOLTS[0];
        let saw0 = follower_curve.eval(v0);
        let shaper = Shaper::new(settings.celsius, saw0);
        let mut sq = Channel::new(shaper.output());
        // Bends smaller than this are carried over to the next knot: the
        // slow droop of the square's top and the shaper's small pull on the
        // sawtooth do not need a correction at every step.
        sq.slope_epsilon = 1e-3;
        let mut saw_channel = Channel::new(saw0);
        saw_channel.slope_epsilon = 1e-3;
        let mut osc = Oscillator {
            sample_rate,
            us: sample_rate * 1e-6,
            rng,
            wander,
            wander_octaves: 0.0,
            control_countdown: 0,
            current_at_middle_c: 15e-6,
            current_override: None,
            follower_index: follower_curve.below(v0),
            follower: follower_curve,
            resistance: resistance_curve,
            ramp_at: (0.0, v0, 0.0),
            n: 0,
            t: 0.0,
            v: v0,
            phase: Phase::Ramp,
            current: 15e-6,
            fire_jitter: 0.0,
            cycles: 0,
            first_fire: 0.0,
            last_fire: 0.0,
            starts: Events::default(),
            pending_sync: Events::default(),
            wanted: None,
            current_for: f64::NAN,
            slope_for: (f64::NAN, 0.0),
            fire_ceiling: calib::FIRE_VOLTS.iter().cloned().fold(0.0, f64::max) + calib::FIRE_TEMPCO * (settings.celsius - 25.0),
            saw: saw_channel,
            sq,
            shaper,
            shaper_t: 0.0,
            shaper_saw: saw0,
            sq_fall: None,
            settings,
        };
        osc.tune(MIDDLE_C_HZ);
        osc
    }

    fn fire_level(&self, slope: f64) -> f64 {
        // The level varies smoothly with the logarithm of the slope.
        let xs = &calib::FIRE_SLOPE;
        let n = xs.len();
        let i = xs.partition_point(|&v| v <= slope).clamp(1, n - 1);
        let u = ((slope / xs[i - 1]).ln() / (xs[i] / xs[i - 1]).ln()).clamp(0.0, 1.0);
        calib::FIRE_VOLTS[i - 1]
            + (calib::FIRE_VOLTS[i] - calib::FIRE_VOLTS[i - 1]) * u
            + calib::FIRE_TEMPCO * (self.settings.celsius - 25.0)
    }

    fn end_level(&self, current: f64) -> f64 {
        lookup(&calib::END_CURRENT, &calib::END_VOLTS, current) + calib::END_TEMPCO * (self.settings.celsius - 25.0)
    }

    /// Ramp slope in volts per second, downward.
    fn slope(&self, current: f64) -> f64 {
        // The extra capacitance is so small next to C33 that how it is
        // interpolated between octaves makes a few thousandths of a cent.
        current / (C33 + lookup(&calib::END_CURRENT, &calib::C_EXTRA, current))
    }

    /// Frequency the core settles to for a constant charging current.
    pub fn frequency_for_current(&self, current: f64) -> f64 {
        let slope = self.slope(current);
        1.0 / ((self.end_level(current) - self.fire_level(slope)) / slope + calib::RESET_END_US * 1e-6)
    }

    /// Sets the charging current at middle C so that it sounds `hz`. The
    /// exponential converter itself is not modelled: the current doubles
    /// per octave exactly, and the core's own errors are left as they are.
    pub fn tune(&mut self, hz: f64) {
        for _ in 0..8 {
            self.current_at_middle_c *= hz / self.frequency_for_current(self.current_at_middle_c);
        }
    }

    /// Drives the core with a fixed charging current (for measurements).
    pub fn set_current(&mut self, amperes: Option<f64>) {
        self.current_override = amperes;
    }

    /// Voltage on the square shaper's emitter capacitor, which sets the
    /// square's width and takes about 0.1 s to settle after a pitch change.
    pub fn shaper_level(&self) -> f64 {
        self.shaper.emitter_voltage()
    }

    /// Shaper voltages now: Q8's base, emitter and collector.
    pub fn shaper_nodes(&self) -> [f64; 3] {
        [self.shaper.base_voltage(), self.shaper.emitter_voltage(), self.shaper.output()]
    }

    pub fn set_shaper_level(&mut self, volts: f64) {
        self.shaper.set_emitter_voltage(volts);
    }

    /// Completed cycles, and the times in samples of the first and latest firing.
    pub fn cycle_times(&self) -> (u64, f64, f64) {
        (self.cycles, self.first_fire, self.last_fire)
    }

    fn wants(&self, output: usize) -> bool {
        self.wanted.is_none_or(|w| w == output)
    }

    /// Asks for only one of the outputs (0 or 1) from now on, or both with
    /// `None`; see `minimoog::Oscillator::listen`. The square's circuit runs
    /// regardless, as it loads the sawtooth.
    pub fn listen(&mut self, wanted: Option<usize>) {
        if wanted == self.wanted {
            return;
        }
        let had = [self.wants(0), self.wants(1)];
        self.wanted = wanted;
        if self.wants(0) && !had[0] {
            self.saw.restart(self.n, self.shaper_saw);
        }
        if self.wants(1) && !had[1] {
            self.sq.restart(self.n, self.shaper.output());
            self.sq_fall = None;
        }
    }

    /// Extends the unloaded sawtooth with a straight piece to `s1` at `t1`
    /// and runs the square shaper along it. The shaper pushes a few
    /// microamperes back into the follower, which moves the sawtooth by some
    /// millivolts; that is added here, from the shaper's last solution.
    fn saw_to(&mut self, t1: f64, s1: f64, theta: f64) {
        if t1 <= self.shaper_t {
            return;
        }
        let (t0, s0) = (self.shaper_t, self.shaper_saw);
        let steps = ((t1 - t0) / SHAPER_STEP).ceil().max(1.0);
        let h = (t1 - t0) / steps;
        for i in 1..=steps as usize {
            let ta = t0 + h * (i - 1) as f64;
            let tb = if i == steps as usize { t1 } else { t0 + h * i as f64 };
            let saw_at = |t: f64| s0 + (s1 - s0) * (t - t0) / (t1 - t0);
            self.shaper_span(ta, tb, &saw_at, theta, 0, None);
        }
        self.shaper_t = t1;
        self.shaper_saw = s1;
    }

    /// Runs the shaper from `ta` to `tb`. Where the square bends sharply (Q8
    /// turning on, or reaching saturation) the span is halved and retried,
    /// so that the corner is drawn where it really is.
    /// `ready`: the shaper already taken to `tb`, if it has been.
    fn shaper_span(&mut self, ta: f64, tb: f64, saw_at: &impl Fn(f64) -> f64, theta: f64, depth: u32, ready: Option<Shaper>) {
        let k = kernel::shared();
        let h = tb - ta;
        let before = self.shaper.clone();
        let y0 = before.output();
        // The follower's output resistance where the ramp is now.
        let ramp = self.ramp_at.1 - self.ramp_at.2 * (tb - self.ramp_at.0);
        let r_out = self.resistance.eval(ramp);
        // (The load carries on as it was going, except across a reset.)
        let ahead = |t: f64| if theta < 1.0 { (t - ta) / self.sample_rate } else { 0.0 };
        let loaded = |shaper: &Shaper, t: f64| saw_at(t) + r_out * shaper.load_after(ahead(t));
        let s_end = loaded(&before, tb);
        let y1 = match ready {
            Some(shaper) => {
                self.shaper = shaper;
                self.shaper.output()
            }
            None => self.shaper.step(h / self.sample_rate, s_end, theta),
        };
        // Worth checking for a bend only where the square is moving, and not
        // inside a reset, whose knots are already close together.
        // Nor where it went on much as it was going: a bend between `ta`
        // and `tb` leaves the half-way point off the straight line by at
        // most half of what it adds at the end. (The other half is margin.)
        let expected = y0 + before.output_trend() * h / self.sample_rate;
        if depth < 7 && theta < 1.0 && (y1 - y0).abs() > 2e-4 && (y1 - expected).abs() * h > SHAPER_BEND {
            // Compare with the half-way point: how far the square departs
            // from a straight line over this span.
            let mut half = before.clone();
            let ym = half.step(0.5 * h / self.sample_rate, loaded(&before, ta + 0.5 * h), theta);
            if (ym - 0.5 * (y0 + y1)).abs() * h > SHAPER_BEND {
                self.shaper = before;
                let tm = ta + 0.5 * h;
                self.shaper_span(ta, tm, saw_at, theta, depth + 1, Some(half));
                self.shaper_span(tm, tb, saw_at, theta, depth + 1, None);
                return;
            }
        }
        if self.wants(0) {
            self.saw.line_to(k, tb, s_end);
        }
        if !self.wants(1) {
            return;
        }
        // During a reset the square's fall is the one measured in ngspice:
        // the transistor takes a few tenths of a microsecond to let go,
        // which this solve, having no charge storage, does not know.
        let y = match self.sq_fall {
            Some((t0, from)) => {
                let tau = (tb - t0) / self.us;
                let a = lookup(&calib::RESET_T, &calib::RESET_SQ, tau);
                y1 + a * (from - y1).max(0.0)
            }
            None => y1,
        };
        self.sq.line_to(k, tb, y);
    }

    /// Free-running ramp to voltage `v1` at time `t1`.
    fn ramp_to(&mut self, t1: f64, v1: f64) {
        let (t0, v0) = (self.t, self.v);
        self.ramp_at = (t0, v0, if t1 > t0 { (v0 - v1) / (t1 - t0) } else { 0.0 });
        if v1 < v0 {
            while self.follower_index < self.follower.x.len() && self.follower.x[self.follower_index] >= v1 {
                let xb = self.follower.x[self.follower_index];
                let tb = t0 + (v0 - xb) / (v0 - v1) * (t1 - t0);
                let yb = self.follower.y[self.follower_index];
                self.saw_to(tb, yb, 0.5);
                self.follower_index += 1;
            }
        }
        let s1 = self.follower.eval_at(v1, self.follower_index);
        self.saw_to(t1, s1, 0.5);
        self.t = t1;
        self.v = v1;
    }

    fn reset_to(&mut self, t1: f64) -> bool {
        let Phase::Reset { t0, ramp_from, saw_from, saw_to, mut next } = self.phase else { return true };
        // For the follower's output resistance: the ramp is up at its top
        // for nearly all of the reset.
        self.ramp_at = (t0, self.v, 0.0);
        while next < calib::RESET_T.len() {
            let tk = t0 + calib::RESET_T[next] * self.us;
            if tk > t1 {
                break;
            }
            let s = saw_from + calib::RESET_SAW[next] * (saw_to - saw_from);
            // Backward Euler across the jump.
            self.saw_to(tk.max(self.shaper_t), s, 1.0);
            next += 1;
        }
        self.t = t1;
        if next == calib::RESET_T.len() {
            self.phase = Phase::Ramp;
            return true;
        }
        if t1 > self.shaper_t {
            let tk = t0 + calib::RESET_T[next] * self.us;
            let target = saw_from + calib::RESET_SAW[next] * (saw_to - saw_from);
            let (ta, sa) = (self.shaper_t, self.shaper_saw);
            self.saw_to(t1, sa + (target - sa) * (t1 - ta) / (tk - ta), 1.0);
        }
        self.phase = Phase::Reset { t0, ramp_from, saw_from, saw_to, next };
        false
    }

    /// The latch fires now: the capacitor is recharged from wherever the
    /// ramp has got to. `forced`: by a sync pulse, not of its own accord.
    fn fire(&mut self, forced: bool) {
        let t_fire = self.t;
        self.starts.push(t_fire - (self.n as f64 - 1.0));
        self.cycles += 1;
        if self.cycles == 1 {
            self.first_fire = t_fire;
        }
        self.last_fire = t_fire;
        let mut v_end = self.end_level(self.current);
        if forced {
            // A forced recharge stops short of the usual top, the more so
            // the higher it starts: the latch has less to feed on and lets
            // go sooner. Near the top it does next to nothing.
            // The shortfall grows roughly exponentially with the starting
            // voltage: interpolate its logarithm.
            let (xs, ys) = (&sync_calib::FORCED_FROM, &sync_calib::FORCED_SHORT);
            let i = xs.partition_point(|&x| x <= self.v).clamp(1, xs.len() - 1);
            let u = ((self.v - xs[i - 1]) / (xs[i] - xs[i - 1])).clamp(0.0, 1.0);
            let short = ys[i - 1] * (ys[i] / ys[i - 1]).powf(u);
            v_end = (v_end - short).max(self.v);
        }
        self.phase = Phase::Reset {
            t0: t_fire,
            ramp_from: self.v,
            saw_from: self.follower.eval(self.v),
            saw_to: self.follower.eval(v_end),
            next: 0,
        };
        self.v = v_end;
        self.sq_fall = Some((t_fire, self.sq.value()));
        let noise = self.settings.threshold_noise;
        self.fire_jitter = if noise > 0.0 { noise * self.rng.normal() } else { 0.0 };
    }

    /// When the latch fired during the last sample, as fractions of it.
    pub fn cycle_starts(&self) -> &[f64] {
        self.starts.as_slice()
    }

    /// Asks for a sync pulse at fraction `at` of the next sample: the latch
    /// is fired there, wherever the ramp has got to. The instrument has no
    /// sync; this is what pulling the base of the latch's PNP low for a
    /// microsecond does (`spice/tb303/sync_resets.py`). The recharge stops
    /// short of the usual top, by 20 mV from low on the ramp to 0.4 V from
    /// near its top, as it does in ngspice.
    pub fn sync(&mut self, at: f64) {
        self.pending_sync.push(at);
    }

    fn advance(&mut self, t_end: f64) {
        loop {
            match self.phase {
                Phase::Ramp => {
                    if self.slope_for.0 != self.current {
                        self.slope_for = (self.current, self.slope(self.current));
                    }
                    let per_second = self.slope_for.1;
                    let slope = per_second / self.sample_rate;
                    let v1 = self.v - slope * (t_end - self.t);
                    if v1 > self.fire_ceiling + self.fire_jitter {
                        self.ramp_to(t_end, v1);
                        return;
                    }
                    let v_fire = self.fire_level(per_second) + self.fire_jitter;
                    let t_fire = self.t + ((self.v - v_fire) / slope).max(0.0);
                    if t_fire > t_end {
                        let v1 = self.v - slope * (t_end - self.t);
                        self.ramp_to(t_end, v1);
                        return;
                    }
                    let v1 = self.v.min(v_fire);
                    if t_fire > self.t {
                        self.ramp_to(t_fire, v1);
                    }
                    self.fire(false);
                }
                Phase::Reset { t0, .. } => {
                    let done = t0 + calib::RESET_END_US * self.us;
                    if done > t_end {
                        self.reset_to(t_end);
                        return;
                    }
                    self.reset_to(done);
                    self.sq_fall = None;
                    self.follower_index = self.follower.below(self.v);
                }
            }
        }
    }

    /// Advances one sample. `pitch` is in octaves from middle C. Returns the
    /// sawtooth (Q28's source) and the square (Q8's collector), in volts.
    pub fn tick(&mut self, pitch: f64) -> [f64; 2] {
        if self.control_countdown == 0 {
            self.control_countdown = CONTROL_INTERVAL;
            let cents = self.settings.pitch_wander_cents;
            self.wander_octaves = if cents > 0.0 { cents / 1200.0 * self.wander.step(&mut self.rng) } else { 0.0 };
        }
        self.control_countdown -= 1;
        self.current = match self.current_override {
            Some(i) => {
                self.current_for = f64::NAN;
                i
            }
            None => {
                let pitch = crate::source::playable(pitch, self.sample_rate) + self.wander_octaves;
                if pitch == self.current_for {
                    self.current
                } else {
                    self.current_for = pitch;
                    self.current_at_middle_c * pitch.exp2()
                }
            }
        };
        self.n += 1;
        self.starts.clear();
        let start = self.n as f64 - 1.0;
        for &at in self.pending_sync.take().as_slice() {
            self.advance(start + at);
            if self.phase == Phase::Ramp {
                self.fire(true);
            }
        }
        self.advance(self.n as f64);
        if self.n as usize > LATENCY {
            let saw = if self.wants(0) { self.saw.pop() } else { 0.0 };
            [saw, if self.wants(1) { self.sq.pop() } else { 0.0 }]
        } else {
            [self.saw.value_at_start(), self.sq.value_at_start()]
        }
    }
}

impl crate::source::Source for Oscillator {
    fn outputs(&self) -> &'static [crate::source::Output] {
        &[
            crate::source::Output { name: "sawtooth", low: 5.6, high: 11.2 },
            crate::source::Output { name: "square", low: 5.33, high: 8.9 },
        ]
    }

    fn tick(&mut self, pitch: f64, out: &mut [f64]) {
        out[..2].copy_from_slice(&Oscillator::tick(self, pitch));
    }

    fn cycle_starts(&self) -> &[f64] {
        Oscillator::cycle_starts(self)
    }

    fn sync(&mut self, at: f64) {
        Oscillator::sync(self, at);
    }
}
