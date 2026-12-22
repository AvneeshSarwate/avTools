//! Triangle core, square, and the sine through the shaper; optionally on
//! into the Buchla 259 wavefolder.

use super::calib;
use super::shaper::Shaper;
use super::sync::{self, SyncNet};
use crate::kernel;
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::{Events, MIDDLE_C_HZ};
use crate::westcoast::stage::{FolderStage, CORRECTION_DELAY};
use crate::westcoast::Folder;

const CONTROL_INTERVAL: u32 = 64;
/// The square slews at about 5 V/us: its edge starts this long before the
/// triangle's corner and ends this long after it (microseconds).
const SQUARE_LEAD_US: f64 = 0.31;
const SQUARE_TAIL_US: f64 = 1.84;
/// Triangle peak the shaper's level setting is referred to, volts.
const NOMINAL_PEAK: f64 = 5.589;
/// The triangle turns when 1/4.04 of it (R52 with R53) comes within a
/// little of the Schmitt trigger's output, and the square is that output
/// times 3.52.
const SCHMITT_RATIO: f64 = (8.2 + 2.7) / 2.7;
const SQUARE_GAIN: f64 = 3.52;
/// Where the square amplifier's output stops.
const SQUARE_CEILING: f64 = 10.43;
/// After the trigger has changed over it is not asked again for this long
/// (microseconds): with the sync diode holding its output the two states
/// overlap for a moment, where the real trigger is part-way between them.
const TRIGGER_REST_US: f64 = 3.0;
/// Longest step while the sync network is moving, microseconds.
const SYNC_STEP_US: f64 = 1.5;

#[derive(Clone, Debug)]
pub struct Settings {
    /// Temperature of the board, Celsius. The shaper's output level and
    /// cleanest setting both move with it.
    pub celsius: f64,
    /// Peak voltage the triangle reaches at the shaper's input mixer (set
    /// on the module by the shaper's level knob). About 0.2 V gives the
    /// cleanest sine; more runs the wave across more of the shaper's
    /// transistors and folds the sine over itself, up to about 4 V.
    pub level: f64,
    /// Offset added at the shaper's input mixer, volts. A few millivolts
    /// unbalance the sine (second harmonic), as unmatched transistors do.
    pub offset: f64,
    /// Feed the sine on into the Buchla 259 wavefolder, amplified by this
    /// much. `None` leaves the folder out.
    pub fold_gain: Option<f64>,
    /// Slow random pitch wander, cents RMS per decade of rate. 0 for none.
    pub pitch_wander_cents: f64,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { celsius: 30.0, level: 0.2, offset: 0.0, fold_gain: None, pitch_wander_cents: 0.25 }
    }
}

impl Settings {
    /// No wander, 25 C: for measurements.
    pub fn ideal() -> Self {
        Settings { celsius: 25.0, pitch_wander_cents: 0.0, ..Settings::default() }
    }
}

/// How close the triangle (divided down) comes to the Schmitt trigger's
/// output before the trigger lets go, for a resistance `r` at that output:
/// the trigger is an amplifier of current `drive` and input scale `two_vt`
/// feeding back on itself, and snaps where its loop gain passes one. Below
/// that it does not snap at all and simply follows.
fn snap(r: f64, two_vt: f64, drive: f64) -> f64 {
    let gain = drive * r / two_vt;
    if gain <= 1.0 {
        return drive * r;
    }
    let x = gain.sqrt().acosh();
    two_vt * x + drive * r * (1.0 - x.tanh())
}

/// Interpolates a calibration table against the logarithm of the current.
fn table(ys: &[f64], current: f64) -> f64 {
    let xs = &calib::CURRENT;
    let n = xs.len();
    let i = xs.partition_point(|&v| v <= current).clamp(1, n - 1);
    let u = (current / xs[i - 1]).ln() / (xs[i] / xs[i - 1]).ln();
    ys[i - 1] + (ys[i] - ys[i - 1]) * u
}

/// Curves already worked out, by the shaper settings they belong to: voices
/// with the same shaper share one, and solving it takes a noticeable moment.
fn curve_for(shaper: &Shaper) -> std::sync::Arc<SineCurve> {
    use std::sync::{Arc, Mutex};
    static CACHE: Mutex<Vec<(Vec<u64>, Arc<SineCurve>)>> = Mutex::new(Vec::new());
    let mut key: Vec<u64> = [
        shaper.r_chain,
        shaper.r_pull,
        shaper.r_load,
        shaper.tail,
        shaper.follower_headroom,
        shaper.follower_knee,
        shaper.follower_resistance,
        shaper.out_gain,
        shaper.beta,
        shaper.early,
        shaper.emitter_resistance,
        shaper.celsius,
        if shaper.protection { 1.0 } else { 0.0 },
    ]
    .iter()
    .map(|v| v.to_bits())
    .collect();
    key.extend(shaper.vbe_offset.iter().map(|v| v.to_bits()));
    let mut cache = CACHE.lock().unwrap();
    if let Some((_, curve)) = cache.iter().find(|(k, _)| *k == key) {
        return curve.clone();
    }
    let curve = Arc::new(SineCurve::new(shaper, 1e-3));
    if cache.len() >= 16 {
        cache.remove(0);
    }
    cache.push((key, curve.clone()));
    curve
}

/// The shaper's sine output against its mixer voltage, as straight pieces.
struct SineCurve {
    /// Mixer voltages, rising, and the output at each.
    x: Vec<f64>,
    y: Vec<f64>,
}

impl SineCurve {
    fn new(shaper: &Shaper, tolerance: f64) -> Self {
        // Fine even grid, then keep only the points needed.
        let (lo, hi, count) = (-4.2, 4.2, 2101);
        let xs: Vec<f64> = (0..count).map(|i| lo + (hi - lo) * i as f64 / (count - 1) as f64).collect();
        let ys: Vec<f64> = xs.iter().map(|&x| shaper.sine(x)).collect();
        let mut keep = vec![false; count];
        keep[0] = true;
        keep[count - 1] = true;
        let mut stack = vec![(0usize, count - 1)];
        while let Some((a, b)) = stack.pop() {
            if b <= a + 1 {
                continue;
            }
            let (mut worst, mut at) = (0.0, a);
            for i in a + 1..b {
                let line = ys[a] + (ys[b] - ys[a]) * (i - a) as f64 / (b - a) as f64;
                let d = (ys[i] - line).abs();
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
        let mut curve = SineCurve { x: Vec::new(), y: Vec::new() };
        for i in 0..count {
            if keep[i] {
                curve.x.push(xs[i]);
                curve.y.push(ys[i]);
            }
        }
        curve
    }

    /// Number of breakpoints at or below `x`.
    fn below(&self, x: f64) -> usize {
        self.x.partition_point(|&v| v <= x)
    }

    /// Output at `x`, given `i = self.below(x)`.
    fn eval_at(&self, x: f64, i: usize) -> f64 {
        let n = self.x.len();
        let (a, b) = if i == 0 {
            (0, 1)
        } else if i >= n {
            (n - 2, n - 1)
        } else {
            (i - 1, i)
        };
        self.y[a] + (self.y[b] - self.y[a]) * (x - self.x[a]) / (self.x[b] - self.x[a])
    }
}

pub struct Oscillator {
    pub settings: Settings,
    /// The sine shaper's components. Call `rebuild_shaper` after changing them.
    pub shaper: Shaper,
    sample_rate: f64,
    us: f64,
    rng: Rng,
    wander: Flicker,
    wander_octaves: f64,
    control_countdown: u32,
    /// Converter current at middle C, set by `tune`.
    pub current_at_middle_c: f64,
    current_override: Option<f64>,
    curve: std::sync::Arc<SineCurve>,
    curve_index: usize,
    curve_celsius: f64,

    n: u64,
    t: f64,
    /// Triangle voltage and whether it is rising.
    v: f64,
    rising: bool,
    current: f64,
    cycles: u64,
    first_top: f64,
    last_top: f64,
    starts: Events,
    pending_sync: Events,
    late_sync: Events,
    /// The sync parts, once a sync pulse has been asked for, and which way
    /// the triangle is going (with them it can differ from the trigger's
    /// state for a while).
    net: Option<SyncNet>,
    up: bool,
    /// When the trigger last changed over (synced running only).
    flipped: f64,

    /// The one output wanted (0 to 3), or all of them.
    wanted: Option<usize>,
    /// `limits`, and the current and temperature it was worked out for.
    limits: (f64, f64, f64, f64),
    limits_for: (f64, f64),

    triangle: Channel,
    square: Channel,
    sine: Channel,
    folder: Option<FolderStage>,
    delay: [[f64; 3]; CORRECTION_DELAY + 1],
    /// Last three sine samples, for the output mixers' gentle roll-off.
    sine_history: [f64; 3],
    /// Outer taps of the filter for that roll-off.
    sine_loss: f64,
}

impl Oscillator {
    pub fn new(sample_rate: f64, settings: Settings, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let mut wander = Flicker::new(sample_rate / CONTROL_INTERVAL as f64);
        wander.randomize(&mut rng);
        let shaper = Shaper { celsius: settings.celsius, ..Shaper::default() };
        let curve = curve_for(&shaper);
        let mix0 = settings.offset;
        let index = curve.below(mix0);
        let sine0 = curve.eval_at(mix0, index);
        let folder = settings.fold_gain.map(|g| FolderStage::new(sample_rate, Folder::default(), g * sine0));
        let mut osc = Oscillator {
            curve_celsius: settings.celsius,
            settings,
            shaper,
            sample_rate,
            us: sample_rate * 1e-6,
            rng,
            wander,
            wander_octaves: 0.0,
            control_countdown: 0,
            current_at_middle_c: 7e-6,
            current_override: None,
            curve_index: index,
            curve,
            n: 0,
            t: 0.0,
            v: 0.0,
            rising: true,
            current: 7e-6,
            cycles: 0,
            first_top: 0.0,
            last_top: 0.0,
            starts: Events::default(),
            pending_sync: Events::default(),
            late_sync: Events::default(),
            net: None,
            up: true,
            flipped: f64::NEG_INFINITY,
            wanted: None,
            limits: (0.0, 0.0, 0.0, 0.0),
            limits_for: (f64::NAN, 0.0),
            triangle: Channel::new(0.0),
            square: Channel::new(calib::SQUARE_HIGH),
            sine: Channel::new(sine0),
            folder,
            delay: [[0.0; 3]; CORRECTION_DELAY + 1],
            sine_history: [sine0; 3],
            sine_loss: {
                let nyquist_ratio = 20e3 / (0.5 * sample_rate);
                let loss_at_20k = 1.0 - 1.0 / (1.0f64 + (20e3f64 / 40.8e3).powi(2)).sqrt();
                loss_at_20k / (4.0 * (0.5 * std::f64::consts::PI * nyquist_ratio.min(1.0)).sin().powi(2))
            },
        };
        osc.tune(MIDDLE_C_HZ);
        osc
    }

    /// Rebuilds the shaper's curve after `shaper`'s components or the
    /// temperature have been changed.
    pub fn rebuild_shaper(&mut self) {
        self.shaper.celsius = self.settings.celsius;
        self.curve = curve_for(&self.shaper);
        self.curve_celsius = self.settings.celsius;
        self.curve_index = self.curve.below(self.mix_of(self.v));
    }

    /// Frequency the core settles to for a constant converter current.
    pub fn frequency_for_current(&self, current: f64) -> f64 {
        current * table(&calib::HZ_PER_AMP, current) * (1.0 + calib::FREQ_TEMPCO * (self.settings.celsius - 25.0))
    }

    /// Sets the converter's current at middle C so that it sounds `hz`. The
    /// exponential converter itself is not modelled: the current doubles
    /// per octave exactly, and the core's own flatness at the top is left in.
    pub fn tune(&mut self, hz: f64) {
        for _ in 0..8 {
            self.current_at_middle_c *= hz / self.frequency_for_current(self.current_at_middle_c);
        }
    }

    /// Drives the core with a fixed converter current (for measurements).
    pub fn set_current(&mut self, amperes: Option<f64>) {
        self.current_override = amperes;
    }

    /// Completed cycles, and the times in samples of the first and latest
    /// top of the triangle.
    pub fn cycle_times(&self) -> (u64, f64, f64) {
        (self.cycles, self.first_top, self.last_top)
    }

    pub fn latency(&self) -> usize {
        LATENCY + CORRECTION_DELAY
    }

    fn wants(&self, output: usize) -> bool {
        self.wanted.is_none_or(|w| w == output)
    }

    /// Asks for only one of the outputs (0 to 3) from now on, or all of them
    /// with `None`; see `minimoog::Oscillator::listen`.
    pub fn listen(&mut self, wanted: Option<usize>) {
        if wanted == self.wanted {
            return;
        }
        let had = [self.wants(0), self.wants(1), self.wants(2), self.wants(3)];
        self.wanted = wanted;
        let x = self.mix_of(self.v);
        if !had[2] && !had[3] {
            self.curve_index = self.curve.below(x);
        }
        let sine = self.curve.eval_at(x, self.curve_index);
        if self.wants(0) && !had[0] {
            self.triangle.restart(self.n, self.v);
        }
        if self.wants(1) && !had[1] {
            self.square.restart(self.n, if self.rising { calib::SQUARE_HIGH } else { calib::SQUARE_LOW });
        }
        if self.wants(2) && !had[2] {
            self.sine.restart(self.n, sine);
            self.sine_history = [sine; 3];
        }
        if self.wants(3) && !had[3] {
            if let (Some(stage), Some(gain)) = (self.folder.as_mut(), self.settings.fold_gain) {
                stage.restart(self.n, gain * sine);
            }
        }
    }

    /// Voltage at the shaper's input mixer for a triangle voltage. The mixer
    /// inverts.
    fn mix_of(&self, v: f64) -> f64 {
        -self.settings.level / NOMINAL_PEAK * v + self.settings.offset
    }

    /// Draws all outputs along a straight piece of the triangle, to voltage
    /// `v1` at time `t1`.
    fn draw_to(&mut self, t1: f64, v1: f64) {
        let k = kernel::shared();
        let (t0, v0) = (self.t, self.v);
        if t1 <= t0 {
            self.v = v1;
            return;
        }
        if self.wants(0) {
            self.triangle.line_to(k, t1, v1);
        }
        if self.wants(1) && self.net.is_none() && t1 > self.square.time() {
            let level = self.square.value();
            self.square.line_to(k, t1, level);
        }
        self.t = t1;
        self.v = v1;
        if !self.wants(2) && !self.wants(3) {
            return;
        }
        // The sine comes out of the shaper's mixers a few microseconds late.
        let lag = calib::SINE_LAG * self.sample_rate;
        let (x0, x1) = (self.mix_of(v0), self.mix_of(v1));
        let at = |x: f64| t0 + (x - x0) / (x1 - x0) * (t1 - t0) + lag;
        if x1 > x0 {
            while self.curve_index < self.curve.x.len() && self.curve.x[self.curve_index] <= x1 {
                let (xb, yb) = (self.curve.x[self.curve_index], self.curve.y[self.curve_index]);
                self.sine_to(at(xb), yb);
                self.curve_index += 1;
            }
        } else if x1 < x0 {
            while self.curve_index > 0 && self.curve.x[self.curve_index - 1] >= x1 {
                let (xb, yb) = (self.curve.x[self.curve_index - 1], self.curve.y[self.curve_index - 1]);
                self.sine_to(at(xb), yb);
                self.curve_index -= 1;
            }
        }
        let y1 = self.curve.eval_at(x1, self.curve_index);
        self.sine_to(t1 + lag, y1);
    }

    fn sine_to(&mut self, t: f64, y: f64) {
        if self.wants(2) && t > self.sine.time() {
            self.sine.line_to(kernel::shared(), t, y);
        }
        if !self.wants(3) {
            return;
        }
        if let (Some(stage), Some(gain)) = (self.folder.as_mut(), self.settings.fold_gain) {
            stage.line_to(t, gain * y);
        }
    }

    /// The triangle turns round at time `t`: the square changes over.
    fn reverse(&mut self, t: f64) {
        let k = kernel::shared();
        self.rising = !self.rising;
        self.up = self.rising;
        let to = if self.rising { calib::SQUARE_HIGH } else { calib::SQUARE_LOW };
        if self.wants(1) {
            let start = (t - SQUARE_LEAD_US * self.us).max(self.square.time());
            let level = self.square.value();
            self.square.line_to(k, start, level);
            self.square.line_to(k, t + SQUARE_TAIL_US * self.us, to);
        }
        self.count_turn(t);
    }

    fn count_turn(&mut self, t: f64) {
        if self.up {
            // A cycle is counted from where the triangle starts to rise,
            // which is the square's rising edge.
            self.starts.push(t - (self.n as f64 - 1.0));
        } else {
            self.cycles += 1;
            if self.cycles == 1 {
                self.first_top = t;
            }
            self.last_top = t;
        }
    }

    /// When the triangle began to rise during the last sample, as fractions
    /// of it.
    pub fn cycle_starts(&self) -> &[f64] {
        self.starts.as_slice()
    }

    /// Connects the module's "soft" sync and delivers a rising edge of the
    /// other oscillator's square at fraction `at` of the next sample. The
    /// edge lifts the Schmitt trigger's output for some tens of
    /// microseconds: a falling triangle turns and rises from where it is, a
    /// rising one carries on and cannot turn at its top until the pulse has
    /// gone, so it may run past its usual peak. The integrator is not reset
    /// and the wave stays continuous; whether the oscillator locks depends
    /// on the two pitches. The pulse shows in the square output, as on the
    /// module.
    ///
    /// From the first call on, the sync parts also load the oscillator
    /// between pulses, as they do on the module with sync switched on: it
    /// runs about 7 % sharp, with its lower turning point raised. The other
    /// square is taken to fall half a period after it rises.
    pub fn sync(&mut self, at: f64) {
        if self.net.is_none() {
            self.net = Some(SyncNet::new());
            self.up = self.rising;
        }
        self.pending_sync.push(at);
    }

    /// The Schmitt trigger's output voltage now, once sync is connected.
    #[doc(hidden)]
    pub fn trigger_output(&self) -> Option<f64> {
        self.net.as_ref().map(|net| net.solve(self.trigger_level()).s)
    }

    /// Turning points and slopes (volts per sample) at the present current.
    fn limits(&mut self) -> (f64, f64, f64, f64) {
        let key = (self.current, self.settings.celsius);
        if self.limits_for != key {
            self.limits_for = key;
            self.limits = self.work_out_limits();
        }
        self.limits
    }

    fn work_out_limits(&self) -> (f64, f64, f64, f64) {
        let dt = self.settings.celsius - 25.0;
        let top = table(&calib::TOP, self.current) + calib::PEAK_TEMPCO * dt;
        let bottom = table(&calib::BOTTOM, self.current) - calib::PEAK_TEMPCO * dt;
        let period = self.sample_rate / self.frequency_for_current(self.current); // samples
        let fall = table(&calib::FALL_SHARE, self.current);
        (top, bottom, (top - bottom) / ((1.0 - fall) * period), (top - bottom) / (fall * period))
    }

    fn advance(&mut self, t_end: f64) {
        if self.net.is_some() {
            return self.advance_synced(t_end);
        }
        let (top, bottom, rise_slope, fall_slope) = self.limits();
        while self.t < t_end {
            let (target, slope) = if self.rising { (top, rise_slope) } else { (bottom, -fall_slope) };
            let t_turn = self.t + ((target - self.v) / slope).max(0.0);
            if t_turn > t_end {
                let v1 = self.v + slope * (t_end - self.t);
                self.draw_to(t_end, v1);
                break;
            }
            self.draw_to(t_turn, target);
            self.t = t_turn;
            self.v = target;
            self.reverse(t_turn);
        }
    }

    /// The trigger's own output level, sync diode aside.
    fn trigger_level(&self) -> f64 {
        (if self.rising { calib::SQUARE_HIGH } else { calib::SQUARE_LOW }) / SQUARE_GAIN
    }

    /// Draws the square to the trigger output `s` at time `t`.
    fn square_knot(&mut self, t: f64, s: f64) {
        if self.wants(1) && t > self.square.time() {
            self.square.line_to(kernel::shared(), t, (SQUARE_GAIN * s).min(SQUARE_CEILING));
        }
    }

    /// Draws a quick change of the square, from `lead` microseconds before
    /// `t` to `tail` after, ending at trigger output `s`.
    fn square_edge(&mut self, t: f64, lead: f64, tail: f64, s: f64) {
        if !self.wants(1) {
            return;
        }
        let k = kernel::shared();
        let start = (t - lead * self.us).max(self.square.time());
        let level = self.square.value();
        self.square.line_to(k, start, level);
        self.square.line_to(k, (t + tail * self.us).max(start + 0.1 * self.us), (SQUARE_GAIN * s).min(SQUARE_CEILING));
    }

    /// As `advance`, with the sync parts connected: the trigger's output is
    /// no longer one of two levels, the triangle's direction follows its
    /// sign, and the trigger gives way where the triangle meets it.
    fn advance_synced(&mut self, t_end: f64) {
        let (top, bottom, rise_slope, fall_slope) = self.limits();
        let us = self.us;
        // Where the loop has got to; `self.t`, `self.v` are where the
        // outputs have been drawn to.
        let (mut t, mut v) = (self.t, self.v);
        let mut steps = 0u32;
        let mut turns_left = 100_000u32;
        let two_vt = 2.0 * crate::expo::thermal_voltage(self.settings.celsius + 273.15);
        let drive = calib::SQUARE_HIGH / SQUARE_GAIN / sync::R55;
        let snap_free = snap(sync::R55, two_vt, drive);
        loop {
            let level = self.trigger_level();
            let p = self.net.as_ref().unwrap().solve(level);
            if (p.s > 0.0) != self.up {
                self.draw_to(t, v);
                self.up = p.s > 0.0;
                self.count_turn(t);
            }
            let rising = self.rising;
            // The trigger gives way when the triangle, divided down, comes
            // within a margin of its output. Running free that margin is
            // what puts the turning points where the calibration has them.
            // With the diode conducting, the output node is stiffer and the
            // margin smaller, in the proportion the trigger's loop gain
            // gives.
            let free = if rising { level - top / SCHMITT_RATIO } else { bottom / SCHMITT_RATIO - level };
            let margin = free * snap(p.node_resistance(), two_vt, drive) / snap_free;
            // How far the triangle is past that point, for trigger output `s`.
            let past = |v: f64, s: f64| {
                if rising {
                    v - SCHMITT_RATIO * (s - margin)
                } else {
                    SCHMITT_RATIO * (s + margin) - v
                }
            };
            let rest = (self.flipped - t) / us + TRIGGER_REST_US;
            let can_flip = rest < 1e-6;
            if past(v, p.s) >= 0.0 && can_flip {
                // The trigger changes over.
                self.flipped = t;
                self.rising = !self.rising;
                let after = self.net.as_ref().unwrap().solve(self.trigger_level());
                self.square_edge(t, SQUARE_LEAD_US, SQUARE_TAIL_US, after.s_after(SQUARE_TAIL_US));
                continue;
            }
            // The count is a backstop: nothing here should come near it.
            turns_left -= 1;
            if t >= t_end || turns_left == 0 {
                debug_assert!(turns_left > 0, "sync network made no progress");
                break;
            }
            let slope = if self.up { rise_slope } else { -fall_slope };
            let settled = p.on && (p.u_eq - p.u_after(0.0)).abs() < 2e-5;
            let still = !p.on || settled;
            // How long this description of the network holds, microseconds.
            let hold = if settled {
                f64::INFINITY
            } else if p.on {
                SYNC_STEP_US
            } else {
                // Diode off: the junction drifts to ground and may switch
                // the diode on on the way.
                p.time_to(level + sync::D_OFF).map_or(f64::INFINITY, |x| x.max(1e-3))
            };
            let mut span = hold.min((t_end - t) / us);
            if rest >= 1e-6 {
                span = span.min(rest);
            }
            let mut event = false;
            if still {
                // The trigger's output is steady: the triangle meets it on
                // a straight line.
                let gap = -past(v, p.s);
                let approaching = if rising { slope > 0.0 } else { slope < 0.0 };
                if approaching && can_flip {
                    let wait = (gap / slope.abs() / us).max(0.0);
                    if wait <= span {
                        span = wait;
                        event = true;
                    }
                }
            } else {
                let at = |x: f64| (v + slope * x * us, p.s_after(x));
                let crossed = |x: f64| {
                    let (v1, s1) = at(x);
                    (can_flip && past(v1, s1) >= 0.0) || (s1 > 0.0) != (p.s > 0.0)
                };
                if crossed(span) {
                    let (mut lo, mut hi) = (0.0, span);
                    for _ in 0..40 {
                        let mid = 0.5 * (lo + hi);
                        if crossed(mid) {
                            hi = mid;
                        } else {
                            lo = mid;
                        }
                    }
                    span = hi;
                    event = true;
                }
            }
            let s0 = p.s;
            let s1 = p.s_after(span);
            let t1 = t + span * us;
            if !settled {
                self.net.as_mut().unwrap().u = p.u_after(span);
            }
            if p.on && !settled {
                // The square follows the trigger's output down from where
                // its amplifier stops.
                let ceiling = SQUARE_CEILING / SQUARE_GAIN;
                if s0 > ceiling && s1 < ceiling {
                    self.square_knot(t + span * us * (s0 - ceiling) / (s0 - s1), ceiling);
                }
                steps += 1;
                if event || steps % 2 == 0 {
                    self.square_knot(t1, s1);
                }
            } else {
                self.square_knot(t1, s1);
            }
            v += slope * span * us;
            t = t1;
            if event && still {
                // Make sure of the trigger: rounding must not leave the
                // triangle a hair short.
                v += if rising { 1e-12 } else { -1e-12 };
            }
        }
        self.draw_to(t_end, v);
        let level = self.trigger_level();
        let s = self.net.as_ref().unwrap().solve(level).s;
        self.square_knot(t_end, s);
    }

    /// Advances one sample. `pitch` is in octaves from middle C. Returns the
    /// triangle, the square, the sine, and the folder's output (zero when
    /// the folder is left out), in volts.
    pub fn tick(&mut self, pitch: f64) -> [f64; 4] {
        if self.control_countdown == 0 {
            self.control_countdown = CONTROL_INTERVAL;
            let cents = self.settings.pitch_wander_cents;
            self.wander_octaves = if cents > 0.0 { cents / 1200.0 * self.wander.step(&mut self.rng) } else { 0.0 };
            if (self.settings.celsius - self.curve_celsius).abs() > 0.2 {
                self.rebuild_shaper();
            }
        }
        self.control_countdown -= 1;
        self.current = match self.current_override {
            Some(i) => i,
            None => self.current_at_middle_c * 2f64.powf(crate::source::playable(pitch, self.sample_rate) + self.wander_octaves),
        };
        self.n += 1;
        self.starts.clear();
        let end = self.n as f64;
        // The other square's rising edges. The pulse reaches the trigger a
        // little after the middle of the edge, which can carry it into the
        // next sample.
        let lag = sync::PULSE_LAG_US * self.us;
        let mut due = self.late_sync.take();
        for &at in self.pending_sync.take().as_slice() {
            if at + lag <= 1.0 {
                due.push(at + lag);
            } else {
                self.late_sync.push(at + lag - 1.0);
            }
        }
        let start = end - 1.0;
        let mut rises = due.as_slice().iter().map(|at| start + at).peekable();
        while let Some(net) = self.net.as_ref() {
            // Its edges within this sample, rising and falling, in order.
            let fall = net.next_fall;
            let rise = rises.peek().copied().unwrap_or(f64::INFINITY);
            if fall.min(rise) > end {
                break;
            }
            let (te, rising_edge) = if rise <= fall { (rise.max(self.t), true) } else { (fall.max(self.t), false) };
            self.advance(te);
            let level = self.trigger_level();
            let before = self.net.as_ref().unwrap().solve(level).s;
            let net = self.net.as_mut().unwrap();
            self.flipped = f64::NEG_INFINITY;
            if rising_edge {
                rises.next();
                net.rise(te);
            } else {
                net.fall();
            }
            let after = self.net.as_ref().unwrap().solve(level).s;
            if (after - before).abs() > 1e-3 {
                self.square_edge(te, 1.0, 0.5, after);
            }
        }
        self.advance(end);
        if self.n as usize <= LATENCY {
            return [0.0, 0.0, 0.0, 0.0];
        }
        // The folder's output filter delays it a few samples more than the
        // rest; hold the others back to match.
        // The output mixers roll the sine off above 40.8 kHz (39k with
        // 100 pF): 0.25 dB down at 10 kHz, 0.9 dB at 20 kHz. Their delay is
        // already in how late the sine is drawn; this three-tap filter adds
        // the loss, and costs the sine one sample, made up below.
        self.sine_history.rotate_right(1);
        self.sine_history[0] = if self.wants(2) { self.sine.pop() } else { 0.0 };
        let a = self.sine_loss;
        let h = &self.sine_history;
        let sine = a * (h[0] + h[2]) + (1.0 - 2.0 * a) * h[1];
        let triangle = if self.wants(0) { self.triangle.pop() } else { 0.0 };
        let square = if self.wants(1) { self.square.pop() } else { 0.0 };
        let now = [triangle, square, sine];
        self.delay.rotate_right(1);
        self.delay[0] = now;
        let held = self.delay[CORRECTION_DELAY];
        let folded = match &mut self.folder {
            Some(stage) if self.wanted.is_none_or(|w| w == 3) => stage.pop(),
            _ => 0.0,
        };
        [held[0], held[1], self.delay[CORRECTION_DELAY - 1][2], folded]
    }
}

impl crate::source::Source for Oscillator {
    fn outputs(&self) -> &'static [crate::source::Output] {
        &[
            crate::source::Output { name: "triangle", low: -5.6, high: 5.6 },
            crate::source::Output { name: "square", low: -5.4, high: 5.4 },
            crate::source::Output { name: "sine", low: -3.7, high: 3.7 },
            crate::source::Output { name: "folded", low: -3.0, high: 3.0 },
        ]
    }

    fn tick(&mut self, pitch: f64, out: &mut [f64]) {
        out[..4].copy_from_slice(&Oscillator::tick(self, pitch));
    }

    fn cycle_starts(&self) -> &[f64] {
        Oscillator::cycle_starts(self)
    }

    fn sync(&mut self, at: f64) {
        Oscillator::sync(self, at);
    }

    fn latency(&self) -> usize {
        Oscillator::latency(self)
    }
}
