//! The oscillator: exponential converter, sawtooth core and waveshapers,
//! simulated as events in continuous time and rendered band-limited.
//!
//! Between resets the timing capacitor's voltage is a straight line, so the
//! core is advanced exactly from event to event: a triangle breakpoint, the
//! rectangle comparator's threshold, the Schmitt trigger firing. A reset
//! replays what the transistor-level circuit does over the next 1.3 us
//! (calibrated from ngspice), then the ramp runs free again. Nothing here is
//! tied to the sample grid; the three outputs are drawn as straight segments
//! at their true times and `render::Channel` turns them into samples.

use super::calib;
use super::triangle::{Curve, Scratch, Shaper};
use super::unit::Unit;
use crate::expo::{pair_current, thermal_voltage};
use crate::kernel::{self, Kernel};
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::Events;

/// Samples between updates of temperature, drift and derived constants.
const CONTROL_INTERVAL: u32 = 64;

/// Settings that are not part of the circuit itself.
#[derive(Clone, Debug)]
pub struct Settings {
    /// Rectangle width bias in volts: 0 is the panel's square (48.6 % high),
    /// -1.5 the wide rectangle, -2.5 the narrow one.
    pub width_bias: f64,
    /// Temperature of the room, Celsius.
    pub ambient: f64,
    /// How far above the room the board settles once warm, kelvin.
    pub warm_rise: f64,
    /// Time constant of the warm-up, seconds.
    pub warm_time: f64,
    /// Seconds since power-on at the start. Large means already warm.
    pub powered_for: f64,
    /// Slow random wander of the board temperature, kelvin RMS per decade
    /// of rate. 0 turns it off.
    pub temperature_wander: f64,
    /// Slow noise at the control-voltage summer, in cents RMS per decade of
    /// rate (0.001 to 100 Hz). 0 turns it off.
    pub pitch_wander_cents: f64,
    /// Noise on the Schmitt trigger's threshold, volts RMS, drawn afresh
    /// every cycle. 0 turns it off.
    pub threshold_noise: f64,
}

impl Default for Settings {
    fn default() -> Self {
        Settings {
            width_bias: 0.0,
            ambient: 22.0,
            warm_rise: 12.0,
            warm_time: 600.0,
            powered_for: 1e9,
            temperature_wander: 0.05,
            pitch_wander_cents: 0.25,
            threshold_noise: 20e-6,
        }
    }
}

impl Settings {
    /// No drift, no noise, board held at 25 C: for measurements.
    pub fn ideal() -> Self {
        Settings {
            width_bias: 0.0,
            ambient: 25.0,
            warm_rise: 0.0,
            warm_time: 600.0,
            powered_for: 1e9,
            temperature_wander: 0.0,
            pitch_wander_cents: 0.0,
            threshold_noise: 0.0,
        }
    }
}

/// Replays a calibrated transient on one channel.
#[derive(Default)]
struct Player {
    active: bool,
    t0: f64,
    next: usize,
}

impl Player {
    fn start(&mut self, t0: f64) {
        self.active = true;
        self.t0 = t0;
        self.next = 0;
    }

    /// Draws the transient up to time `t`. `time(i)` is knot `i`'s time in
    /// microseconds from the start, `scale` is samples per microsecond,
    /// `value(i)` the level at knot `i`, `count` the number of knots.
    fn play_to(
        &mut self,
        ch: &mut Channel,
        kernel: &Kernel,
        t: f64,
        scale: f64,
        count: usize,
        time: impl Fn(usize) -> f64,
        value: impl Fn(usize) -> f64,
    ) {
        while self.next < count {
            let tk = self.t0 + time(self.next) * scale;
            if tk > t {
                break;
            }
            ch.line_to(kernel, tk.max(ch.time()), value(self.next));
            self.next += 1;
        }
        if self.next == count {
            self.active = false;
        } else if t > ch.time() {
            // Part of the way to the next knot.
            let tk = self.t0 + time(self.next) * scale;
            let (ta, ya) = (ch.time(), ch.value());
            let y = ya + (value(self.next) - ya) * (t - ta) / (tk - ta);
            ch.line_to(kernel, t, y);
        }
    }
}

/// A sync pulse holds the reset transistor on a little longer than the
/// trigger's own pulse does, so the ramp sets off this much later
/// (microseconds). Measured in ngspice with the pulse wired as in
/// `spice/sync_resets.py`: the board's own 0.45 us Schmitt pulse through
/// 2.2k and a diode into the trigger's input. It is the same from anywhere
/// on the ramp, and grows with a longer or stronger pulse (1.8 us for a
/// 1.2 us pulse).
const FORCED_HOLD_US: f64 = 0.91;

#[derive(Clone, Copy, PartialEq)]
enum Phase {
    Ramp,
    /// Resetting since `t0`.
    Reset { t0: f64 },
}

/// How the rectangle falls at one steepness of the ramp: kept from sample to
/// sample, as it takes a few logarithms to work out.
#[derive(Clone, Copy, Default)]
struct RectEdge {
    ramp_slope: f64,
    pre: f64,
    post: f64,
    lag: f64,
}

/// Values the circuit settles to at the present temperature.
struct Derived {
    gain: f64,
    offset: f64,
    capacitance: f64,
    fire: f64,
    rect_fall: f64,
    saw_ratio: f64,
    /// Control voltage to base voltage, volts per volt.
    summer_gain: f64,
    vt: f64,
}

pub struct Oscillator {
    pub unit: Unit,
    pub settings: Settings,
    sample_rate: f64,
    /// Samples per microsecond.
    us: f64,
    rng: Rng,

    // Tuning trims, set by `tune`.
    /// Added to the control voltage (the RANGE trimmer and octave switch).
    pub cv_offset: f64,
    /// SCALE trimmer: fraction of the summer's output that reaches the pair.
    pub scale_trim: f64,

    // Thermal and noise state.
    board_temp: f64,
    r20_temp: f64,
    seconds: f64,
    temp_wander: Flicker,
    pitch_wander: Flicker,
    wander_cv: f64,
    control_countdown: u32,
    curve_temp: f64,
    d: Derived,
    shaper: Shaper,
    curve: Curve,
    scratch: Scratch,

    // Core state. Time is in samples since the start.
    n: u64,
    t: f64,
    v: f64,
    phase: Phase,
    /// Whether the reset in progress was forced by a sync pulse.
    forced: bool,
    current: f64,
    current_override: Option<f64>,
    fire_jitter: f64,
    /// Shift of the firing threshold from the supply rail, volts (set by `Board`).
    threshold_offset: f64,
    /// Scale on the charging current from the reference line (set by `Board`).
    current_scale: f64,
    /// When another oscillator on the board last reset, and how strongly its
    /// supply glitch holds this one off (1 = as measured).
    kick_time: f64,
    kick_scale: f64,
    /// Reset bookkeeping.
    saw_pre: f64,
    saw_end: f64,
    tri_pre: f64,
    tri_end: f64,
    v_end: f64,
    cycles: u64,
    last_fire: f64,
    first_fire: f64,
    /// Cycle starts in the sample just done, and sync pulses for the next.
    starts: Events,
    pending_sync: Events,

    /// The one output wanted (0 to 2), or all of them.
    wanted: Option<usize>,
    /// The control voltage `current` was worked out for, and whether it has
    /// settled there.
    current_for: f64,
    settled: bool,
    rect_edge: RectEdge,

    saw: Channel,
    tri: Channel,
    rect: Channel,
    saw_player: Player,
    tri_player: Player,
    tri_index: usize,
    rect_player: Player,
    rect_rising: bool,
    rect_high: bool,
    rect_from: f64,
    rect_fall_pre: f64,
    rect_fall_post: f64,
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

/// Power-law interpolation of a lag table against the ramp's slope.
fn lag(table: &[f64], slope: f64) -> f64 {
    let xs = &calib::LAG_SLOPE;
    let n = xs.len();
    if slope <= 0.0 {
        return 0.0;
    }
    let i = xs.partition_point(|&v| v <= slope).clamp(1, n - 1);
    let (x0, x1) = (xs[i - 1].ln(), xs[i].ln());
    let (y0, y1) = (table[i - 1].ln(), table[i].ln());
    (y0 + (y1 - y0) * (slope.ln() - x0) / (x1 - x0)).exp()
}

/// How much later (seconds) the trigger fires when another oscillator on
/// the board reset `lead` seconds before it would have, for a ramp slope in
/// V/s. Measured in ngspice at two slopes; in between, interpolated on the
/// slope's logarithm, and held beyond them.
fn hold_off(lead: f64, slope: f64) -> f64 {
    use super::coupling_calib as c;
    if lead <= 0.0 || lead >= c::DELAY_LEAD[c::DELAY_LEAD.len() - 1] {
        return 0.0;
    }
    let slow = lookup_from_zero(&c::DELAY_LEAD, &c::DELAY_SLOW, lead);
    let fast = lookup_from_zero(&c::DELAY_LEAD, &c::DELAY_FAST, lead);
    let u = ((slope / c::DELAY_SLOPE[0]).ln() / (c::DELAY_SLOPE[1] / c::DELAY_SLOPE[0]).ln()).clamp(0.0, 1.0);
    // The table's last entry is the settled shift of the rail, which the
    // board applies itself once the hold-off window has passed.
    slow + (fast - slow) * u
}

/// Like `lookup`, but running linearly up from zero before the first entry.
fn lookup_from_zero(xs: &[f64], ys: &[f64], x: f64) -> f64 {
    if x < xs[0] {
        return ys[0] * x / xs[0];
    }
    lookup(xs, ys, x)
}

impl Oscillator {
    pub fn new(sample_rate: f64, unit: Unit, settings: Settings, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let control_rate = sample_rate / CONTROL_INTERVAL as f64;
        let mut temp_wander = Flicker::new(control_rate);
        let mut pitch_wander = Flicker::new(control_rate);
        temp_wander.randomize(&mut rng);
        pitch_wander.randomize(&mut rng);
        let shaper = Shaper::new(&unit);
        let mut osc = Oscillator {
            unit,
            settings,
            sample_rate,
            us: sample_rate * 1e-6,
            rng,
            cv_offset: 0.0,
            scale_trim: 0.93,
            board_temp: 25.0,
            r20_temp: 25.0,
            seconds: 0.0,
            temp_wander,
            pitch_wander,
            wander_cv: 0.0,
            control_countdown: 0,
            curve_temp: f64::NAN,
            d: Derived {
                gain: 2.0,
                offset: 0.0,
                capacitance: 1e-8,
                fire: -4.0,
                rect_fall: 0.0,
                saw_ratio: 0.5,
                summer_gain: 0.018,
                vt: 0.0257,
            },
            shaper,
            curve: Curve::default(),
            scratch: Scratch::default(),
            n: 0,
            t: 0.0,
            v: 0.0,
            phase: Phase::Ramp,
            forced: false,
            current: 1e-6,
            current_override: None,
            fire_jitter: 0.0,
            threshold_offset: 0.0,
            current_scale: 1.0,
            kick_time: f64::NEG_INFINITY,
            kick_scale: 0.0,
            saw_pre: 0.0,
            saw_end: 0.0,
            tri_pre: 0.0,
            tri_end: 0.0,
            v_end: 0.0,
            cycles: 0,
            last_fire: 0.0,
            first_fire: 0.0,
            starts: Events::default(),
            pending_sync: Events::default(),
            wanted: None,
            current_for: f64::NAN,
            settled: false,
            rect_edge: RectEdge::default(),
            saw: Channel::new(0.0),
            tri: Channel::new(0.0),
            rect: Channel::new(calib::RECT_HI),
            saw_player: Player::default(),
            tri_player: Player::default(),
            tri_index: 0,
            rect_player: Player::default(),
            rect_rising: false,
            rect_high: true,
            rect_from: calib::RECT_HI,
            rect_fall_pre: 1.0,
            rect_fall_post: 1.0,
        };
        osc.seconds = osc.settings.powered_for;
        osc.board_temp = osc.target_temperature();
        osc.r20_temp = osc.board_temp;
        osc.update_derived();
        osc.v = calib::END_VOLTS[0];
        let saw0 = osc.d.gain * osc.v + osc.d.offset;
        osc.saw = Channel::new(osc.d.saw_ratio * saw0);
        osc.tri = Channel::new(osc.curve.eval(saw0));
        osc.tri_index = osc.curve.below(saw0);
        osc.tune(261.6256);
        osc
    }

    fn target_temperature(&self) -> f64 {
        let s = &self.settings;
        s.ambient + s.warm_rise * (1.0 - (-self.seconds / s.warm_time).exp())
    }

    fn update_derived(&mut self) {
        self.settled = false;
        let u = &self.unit;
        let (gain, offset) = u.amp();
        let r20 = u.r20 * (1.0 + u.r20_tempco * (self.r20_temp - 25.0));
        self.d = Derived {
            gain,
            offset,
            capacitance: u.capacitance(self.board_temp),
            fire: u.fire_voltage(self.board_temp),
            rect_fall: u.rect_fall_level(self.board_temp, self.settings.width_bias),
            saw_ratio: u.saw_out_ratio(),
            summer_gain: r20 / u.r27 * self.scale_trim,
            vt: thermal_voltage(self.board_temp + 273.15),
        };
        if !(self.board_temp - self.curve_temp).abs().lt(&0.1) {
            self.shaper.curve_into(self.board_temp, 1.5e-3, &mut self.curve, &mut self.scratch);
            self.curve_temp = self.board_temp;
            let saw = self.d.gain * self.v + self.d.offset;
            self.tri_index = self.curve.below(saw);
        }
    }

    fn control_tick(&mut self) {
        let dt = CONTROL_INTERVAL as f64 / self.sample_rate;
        self.seconds += dt;
        let s = &self.settings;
        let wander = if s.temperature_wander > 0.0 { s.temperature_wander * self.temp_wander.step(&mut self.rng) } else { 0.0 };
        self.board_temp = self.target_temperature() + wander;
        // The tempco resistor follows the board with a lag of its own.
        self.r20_temp += (self.board_temp - self.r20_temp) * (1.0 - (-dt / 45.0).exp());
        self.wander_cv = if s.pitch_wander_cents > 0.0 {
            s.pitch_wander_cents / 1200.0 * self.pitch_wander.step(&mut self.rng)
        } else {
            0.0
        };
        self.update_derived();
    }

    /// Charging current for a control voltage (1 V per octave; 0 V is the
    /// tuned reference pitch), solving the high-frequency compensation loop
    /// from the starting guess `i`.
    fn converter(&self, cv: f64, mut i: f64) -> f64 {
        let u = &self.unit;
        // R42 feeds the tail current (reference plus output) back as control
        // voltage: R79 * R27 / R42 volts per ampere.
        let hf = u.r79 * u.r27 / u.r42;
        for _ in 0..3 {
            let cv_eff = cv + self.cv_offset + hf * (u.i_ref + i);
            i = pair_current(self.d.summer_gain * cv_eff, u.i_ref, self.d.vt, u.r_e);
        }
        i
    }

    /// As `converter`, from a guess `i` that is usually close (the current
    /// one sample ago): each round corrects for the little that the loop
    /// gives back, so one is enough unless the pitch has jumped.
    fn follow(&self, cv: f64, mut i: f64) -> f64 {
        let u = &self.unit;
        let hf = u.r79 * u.r27 / u.r42;
        let per_vt = 1.0 / self.d.vt;
        // What an ampere of output does to the junction's voltage.
        let back = self.d.summer_gain * hf - u.r_e;
        let fixed = self.d.summer_gain * (cv + self.cv_offset + 2.0 * hf * u.i_ref);
        for _ in 0..6 {
            let next = u.i_ref * ((fixed + back * (i - u.i_ref)) * per_vt).exp();
            let k = (next * back * per_vt).clamp(-0.5, 0.5);
            let moved = next - i;
            i = next + moved * k / (1.0 - k);
            if moved.abs() <= 1e-3 * next {
                break;
            }
        }
        i
    }

    /// Frequency the core settles to for a constant charging current.
    pub fn frequency_for_current(&self, i: f64) -> f64 {
        let slope = (i - calib::I_LEAK) / self.d.capacitance;
        let v_lo = self.d.fire - lag(&calib::LAG_VOLTS, slope);
        let v_end = lookup(&calib::END_CURRENT, &calib::END_VOLTS, i);
        1.0 / ((v_end - v_lo) / slope + calib::RESET_END_US * 1e-6)
    }

    /// Frequency the oscillator settles to for a constant control voltage.
    pub fn frequency_for_cv(&self, cv: f64) -> f64 {
        let mut i = self.unit.i_ref * 0.1;
        for _ in 0..20 {
            i = self.converter(cv, i);
        }
        self.frequency_for_current(i)
    }

    /// Sets the trimmers the way a technician does: RANGE so that 0 V gives
    /// `reference_hz`, SCALE so that the octaves either side of it are two
    /// octaves apart.
    pub fn tune(&mut self, reference_hz: f64) {
        for _ in 0..6 {
            let octaves = (self.frequency_for_cv(1.0) / self.frequency_for_cv(-1.0)).log2();
            self.scale_trim *= 2.0 / octaves;
            self.update_derived();
            self.cv_offset -= (self.frequency_for_cv(0.0) / reference_hz).log2();
        }
    }

    /// Drives the core with a fixed charging current instead of the
    /// converter (for measurements against the circuit simulation).
    pub fn set_current(&mut self, amperes: Option<f64>) {
        self.current_override = amperes;
    }

    pub fn board_temperature(&self) -> f64 {
        self.board_temp
    }

    /// Completed cycles, and the time in samples of the first and the latest
    /// firing of the Schmitt trigger.
    pub fn cycle_times(&self) -> (u64, f64, f64) {
        (self.cycles, self.first_fire, self.last_fire)
    }

    pub fn latency(&self) -> usize {
        LATENCY
    }

    fn saw_of(&self, v: f64) -> f64 {
        self.d.gain * v + self.d.offset
    }

    fn wants(&self, output: usize) -> bool {
        self.wanted.is_none_or(|w| w == output)
    }

    /// Asks for only one of the outputs (0 to 2) from now on, which saves
    /// the work of drawing the others, or for all of them with `None`.
    /// Outputs not asked for read as anything. One that is asked for again
    /// stands still for `latency()` samples before it moves.
    pub fn listen(&mut self, wanted: Option<usize>) {
        if wanted == self.wanted {
            return;
        }
        let had = [self.wants(0), self.wants(1), self.wants(2)];
        self.wanted = wanted;
        let saw = self.saw_of(self.v);
        if self.wants(0) && !had[0] {
            self.saw.restart(self.n, self.d.saw_ratio * saw);
        }
        if self.wants(1) && !had[1] {
            self.tri_index = self.curve.below(saw);
            self.tri.restart(self.n, self.curve.eval(saw));
        }
        if self.wants(2) && !had[2] {
            self.rect_player.active = false;
            self.rect_high = true;
            self.rect.restart(self.n, calib::RECT_HI);
        }
    }

    /// Draws the three outputs along a free-running piece of the ramp, from
    /// the present state to voltage `v1` at time `t1`.
    fn draw_ramp(&mut self, t1: f64, v1: f64) {
        let k = kernel::shared();
        let (t0, s0) = (self.t, self.saw_of(self.v));
        let s1 = self.saw_of(v1);
        if self.wants(0) {
            self.saw.line_to(k, t1, self.d.saw_ratio * s1);
        }
        if self.wants(1) {
            self.draw_triangle(t0, s0, t1, s1);
        }
        if self.wants(2) {
            self.draw_rect(t0, s0, t1, s1);
        }
    }

    /// Triangle: a knot at every breakpoint of its transfer curve.
    fn draw_triangle(&mut self, t0: f64, s0: f64, t1: f64, s1: f64) {
        let k = kernel::shared();
        if s1 < s0 {
            while self.tri_index < self.curve.saw.len() && self.curve.saw[self.tri_index] >= s1 {
                let sb = self.curve.saw[self.tri_index];
                let tb = t0 + (s0 - sb) / (s0 - s1) * (t1 - t0);
                self.tri.line_to(k, tb.max(self.tri.time()), self.curve.tri[self.tri_index]);
                self.tri_index += 1;
            }
        } else if s1 > s0 {
            self.tri_index = self.curve.below(s1);
        }
        let tri1 = self.curve.eval_at(s1, self.tri_index);
        self.tri.line_to(k, t1, tri1);
    }

    /// Rectangle: its comparator switches on the sawtooth, and each edge is
    /// a short transient of its own.
    fn draw_rect(&mut self, t0: f64, s0: f64, t1: f64, s1: f64) {
        if self.rect_high && !(self.rect_player.active && !self.rect_rising) && t1 > t0 {
            // The falling edge is replayed from a little before its midpoint,
            // so it is started that much earlier on the sawtooth.
            let slope = (s0 - s1) / (t1 - t0); // volts per sample, falling
            let ramp_slope = slope * self.sample_rate / self.d.gain;
            // It cannot start above this (the lag only lowers it, and the
            // rest of `level` below grows with the slope): most samples
            // need look no further.
            let reference = calib::RECT_FALL_REF_SLOPE * self.d.gain / self.sample_rate;
            if s1 > self.d.rect_fall + slope.max(reference) * calib::RECT_FALL_LEAD_US * self.us {
                self.advance_rect(t1);
                return;
            }
            // How long the edge takes depends on how steep the sawtooth is.
            if self.rect_edge.ramp_slope != ramp_slope {
                let steepness = (ramp_slope / calib::RECT_FALL_REF_SLOPE).max(1e-6);
                self.rect_edge = RectEdge {
                    ramp_slope,
                    pre: steepness.powf(calib::RECT_FALL_PRE_EXP),
                    post: steepness.powf(calib::RECT_FALL_POST_EXP),
                    lag: lag(&calib::RECT_LAG_VOLTS, ramp_slope),
                };
            }
            let RectEdge { pre, post, lag, .. } = self.rect_edge;
            let level = self.d.rect_fall - lag
                + slope * calib::RECT_FALL_LEAD_US * pre * self.us;
            if s1 <= level && slope > 0.0 {
                let tx = if s0 > level { t0 + (s0 - level) / slope } else { t0 };
                self.advance_rect(tx);
                self.rect_from = self.rect.value();
                self.rect_player.start(tx);
                self.rect_fall_pre = pre;
                self.rect_fall_post = post;
                self.rect_rising = false;
                self.rect_high = false;
            }
        }
        self.advance_rect(t1);
    }

    fn advance_rect(&mut self, t: f64) {
        let k = kernel::shared();
        if t <= self.rect.time() {
            return;
        }
        if self.rect_player.active {
            let from = self.rect_from;
            if self.rect_rising {
                // The first knot is the reset itself; the rest come later
                // for a narrower rectangle.
                let shift = -calib::RECT_RISE_SHIFT_US * self.settings.width_bias;
                self.rect_player.play_to(
                    &mut self.rect,
                    k,
                    t,
                    self.us,
                    calib::RECT_RISE_T.len(),
                    |i| if i == 0 { 0.0 } else { calib::RECT_RISE_T[i] + shift },
                    |i| from + (calib::RECT_HI - from) * calib::RECT_RISE_V[i],
                );
            } else {
                let (pre, post) = (self.rect_fall_pre, self.rect_fall_post);
                let lead = calib::RECT_FALL_LEAD_US;
                self.rect_player.play_to(
                    &mut self.rect,
                    k,
                    t,
                    self.us,
                    calib::RECT_FALL_T.len(),
                    |i| {
                        let d = calib::RECT_FALL_T[i] - lead;
                        lead * pre + d * if d < 0.0 { pre } else { post }
                    },
                    |i| calib::RECT_LO + (from - calib::RECT_LO) * calib::RECT_FALL_V[i],
                );
            }
        }
        if t > self.rect.time() {
            let level = self.rect.value();
            self.rect.line_to(k, t, level);
        }
    }

    /// Draws the reset transients up to time `t`.
    fn draw_reset(&mut self, t: f64) {
        let k = kernel::shared();
        let (pre, end, ratio) = (self.saw_pre, self.saw_end, self.d.saw_ratio);
        if self.wants(0) {
            self.saw_player.play_to(&mut self.saw, k, t, self.us, calib::SAW_T.len(), |i| calib::SAW_T[i], |i| {
                ratio * (pre + calib::SAW_A[i] * (end - pre))
            });
        }
        let (pre, end) = (self.tri_pre, self.tri_end);
        if self.wants(1) {
            self.tri_player.play_to(&mut self.tri, k, t, self.us, calib::TRI_T.len(), |i| calib::TRI_T[i], |i| {
                pre + calib::TRI_A[i] * (end - pre) + calib::TRI_G[i]
            });
        }
        if self.wants(2) {
            self.advance_rect(t);
        }
    }

    fn begin_reset(&mut self) {
        let t = self.t;
        self.starts.push(t - (self.n as f64 - 1.0));
        self.cycles += 1;
        if self.cycles == 1 {
            self.first_fire = t;
        }
        self.last_fire = t;
        self.v_end = lookup(&calib::END_CURRENT, &calib::END_VOLTS, self.current);
        self.saw_pre = self.saw_of(self.v);
        self.saw_end = self.saw_of(self.v_end);
        self.tri_pre = self.tri.value();
        self.tri_end = self.curve.eval(self.saw_end);
        self.saw_player.start(t);
        self.tri_player.start(t);
        // The rectangle goes back high once the sawtooth is back up.
        if self.wants(2) && (!self.rect_high || self.rect_player.active) {
            self.advance_rect(t);
            self.rect_from = self.rect.value();
            self.rect_player.start(t);
            self.rect_rising = true;
            self.rect_high = true;
        }
        self.phase = Phase::Reset { t0: t };
        let s = &self.settings;
        self.fire_jitter = if s.threshold_noise > 0.0 { s.threshold_noise * self.rng.normal() } else { 0.0 };
    }

    /// Ramp slope in volts per second, downward.
    fn ramp_slope(&self) -> f64 {
        (self.current - calib::I_LEAK) / self.d.capacitance
    }

    /// When the Schmitt trigger will next fire if nothing changes, and the
    /// ramp voltage it fires at. `None` during a reset or without current.
    fn next_fire(&self) -> Option<(f64, f64)> {
        if self.phase != Phase::Ramp {
            return None;
        }
        let per_second = self.ramp_slope();
        if per_second <= 0.0 {
            return None;
        }
        let slope = per_second / self.sample_rate;
        let v_fire = self.d.fire - lag(&calib::LAG_VOLTS, per_second) + self.fire_jitter + self.threshold_offset;
        let mut t_fire = self.t + ((self.v - v_fire) / slope).max(0.0);
        // Another oscillator's reset shortly before holds this one off.
        if self.kick_scale > 0.0 && t_fire > self.kick_time {
            let lead = (t_fire - self.kick_time) / self.sample_rate;
            t_fire += self.kick_scale * hold_off(lead, per_second) * self.sample_rate;
        }
        Some((t_fire, v_fire))
    }

    /// Time of the next firing, or infinity.
    pub(super) fn next_fire_time(&self) -> f64 {
        self.next_fire().map_or(f64::INFINITY, |f| f.0)
    }

    /// Advances the circuit to time `t_end` (in samples).
    pub(super) fn advance(&mut self, t_end: f64) {
        loop {
            match self.phase {
                Phase::Ramp => {
                    // Well above the firing level (the lag and the hold-off
                    // only put firing later), there is nothing to work out.
                    let slope = self.ramp_slope() / self.sample_rate;
                    let v1 = self.v - slope * (t_end - self.t);
                    if slope > 0.0 && v1 > self.d.fire + self.fire_jitter + self.threshold_offset {
                        self.draw_ramp(t_end, v1);
                        self.t = t_end;
                        self.v = v1;
                        return;
                    }
                    let Some((t_fire, v_fire)) = self.next_fire() else {
                        // No charging current: the ramp holds.
                        let v = self.v;
                        self.draw_ramp(t_end, v);
                        self.t = t_end;
                        return;
                    };
                    if t_fire > t_end {
                        let v1 = self.v - slope * (t_end - self.t);
                        self.draw_ramp(t_end, v1);
                        self.t = t_end;
                        self.v = v1;
                        return;
                    }
                    // A held-off trigger lets the ramp run past its usual level.
                    let _ = v_fire;
                    let v1 = self.v - slope * (t_fire - self.t);
                    if t_fire > self.t {
                        self.draw_ramp(t_fire, v1);
                    }
                    self.t = t_fire;
                    self.v = v1;
                    self.begin_reset();
                }
                Phase::Reset { t0 } => {
                    // After a forced reset the ramp waits a little longer at its top.
                    let hold = if self.forced { FORCED_HOLD_US } else { 0.0 };
                    let t_done = t0 + (calib::RESET_END_US + hold) * self.us;
                    if t_done > t_end {
                        self.draw_reset(t_end);
                        self.t = t_end;
                        return;
                    }
                    self.draw_reset(t_done);
                    self.t = t_done;
                    self.v = self.v_end;
                    if self.forced {
                        // The outputs wait at their levels until the ramp sets off.
                        let k = kernel::shared();
                        if self.wants(0) && t_done > self.saw.time() {
                            self.saw.line_to(k, t_done, self.d.saw_ratio * self.saw_end);
                        }
                        if self.wants(1) && t_done > self.tri.time() {
                            self.tri.line_to(k, t_done, self.tri_end);
                        }
                        self.forced = false;
                    }
                    self.phase = Phase::Ramp;
                    self.tri_index = self.curve.below(self.saw_of(self.v));
                }
            }
        }
    }

    /// First half of a sample: slow updates and the charging current.
    pub(super) fn begin_sample(&mut self, cv: f64) {
        if self.control_countdown == 0 {
            self.control_countdown = CONTROL_INTERVAL;
            self.control_tick();
        }
        self.control_countdown -= 1;
        if self.current_override.is_some() {
            self.settled = false;
        }
        self.current = match self.current_override {
            // A forced current stands for an ideal source: the supply does not reach it.
            Some(i) => i,
            None => {
                let cv = crate::source::playable(cv, self.sample_rate) + self.wander_cv;
                let same = cv == self.current_for;
                if same && self.settled {
                    self.current
                } else {
                    // Once more after the voltage last moved, then it stays.
                    self.settled = same;
                    self.current_for = cv;
                    self.follow(cv, self.current / self.current_scale) * self.current_scale
                }
            }
        };
        self.n += 1;
        self.starts.clear();
    }

    /// When the Schmitt trigger fired during the last sample, as fractions
    /// of that sample.
    pub fn cycle_starts(&self) -> &[f64] {
        self.starts.as_slice()
    }

    /// Asks for a sync pulse at fraction `at` of the next sample: the reset
    /// transistor is fired there, wherever the ramp has got to. The
    /// instrument has no sync; this is what a pulse like the board's own
    /// Schmitt pulse does when fed into the Schmitt trigger's input through
    /// 2.2k and a diode (`spice/sync_resets.py`). In ngspice the reset then
    /// completes from anywhere on the ramp, and the ramp sets off a little
    /// later than after the oscillator's own reset.
    pub fn sync(&mut self, at: f64) {
        self.pending_sync.push(at);
    }

    /// Fires the reset now, if the ramp is running.
    pub(super) fn force_reset(&mut self) {
        if self.phase == Phase::Ramp {
            self.begin_reset();
            self.forced = true;
        }
    }

    /// Second half: the outputs, once the circuit has been advanced to the
    /// end of the sample.
    pub(super) fn end_sample(&mut self) -> [f64; 3] {
        if self.n as usize > LATENCY {
            let mut out = [0.0; 3];
            for (i, channel) in [&mut self.saw, &mut self.tri, &mut self.rect].into_iter().enumerate() {
                if self.wanted.is_none_or(|w| w == i) {
                    out[i] = channel.pop();
                }
            }
            out
        } else {
            [self.saw.value_at_start(), self.tri.value_at_start(), self.rect.value_at_start()]
        }
    }

    pub(super) fn sample_end_time(&self) -> f64 {
        self.n as f64
    }

    /// Advances one sample with control voltage `cv` and returns the
    /// sawtooth, triangle and rectangle outputs in volts, as they appear at
    /// the board's outputs unloaded. They come `latency()` samples late.
    pub fn tick(&mut self, cv: f64) -> [f64; 3] {
        self.begin_sample(cv);
        let start = self.n as f64 - 1.0;
        for &at in self.pending_sync.take().as_slice() {
            self.advance(start + at);
            self.force_reset();
        }
        self.advance(self.n as f64);
        self.end_sample()
    }

    // What the board needs to know to couple oscillators through the supply.

    /// Current returned to the -10 V rail at time `t` (now or shortly
    /// ahead), amperes. For a short while after a reset the pre-reset value
    /// is reported: the fast part of that change is what `hold_off` accounts
    /// for.
    pub(super) fn rail_current(&self, t: f64) -> f64 {
        use super::coupling_calib as c;
        let window = c::DELAY_LEAD[c::DELAY_LEAD.len() - 1] * self.sample_rate;
        let just_reset = self.cycles > 0 && t - self.last_fire < window;
        let saw = if just_reset {
            self.saw_pre
        } else if self.phase == Phase::Ramp {
            self.saw_of(self.v - self.ramp_slope().max(0.0) / self.sample_rate * (t - self.t))
        } else {
            self.saw_end
        };
        let rect_low = if just_reset { true } else { !self.rect_high };
        c::RAIL_I0 + c::RAIL_PER_VOLT * saw + if rect_low { c::RAIL_RECT_LOW } else { 0.0 }
    }

    /// Volts of firing threshold per volt on the -10 V rail: the sawtooth
    /// amplifier's offset network against the Schmitt trigger's output level.
    pub(super) fn rail_sensitivity(&self) -> f64 {
        let u = &self.unit;
        (u.r24 / u.r25 - (u.r30 / u.r17) * (56.0 / 1056.0)) / self.d.gain
    }

    pub(super) fn set_supply(&mut self, threshold_offset: f64, current_scale: f64, kick_scale: f64) {
        self.threshold_offset = threshold_offset;
        self.settled &= self.current_scale == current_scale;
        self.current_scale = current_scale;
        self.kick_scale = kick_scale;
    }

    pub(super) fn kick(&mut self, t: f64) {
        self.kick_time = t;
    }

    pub(super) fn fired_at(&self, t: f64) -> bool {
        self.cycles > 0 && self.last_fire == t
    }
}
