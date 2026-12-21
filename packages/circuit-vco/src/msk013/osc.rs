//! Triangle core, square, and the sine through the shaper; optionally on
//! into the Buchla 259 wavefolder.

use super::calib;
use super::shaper::Shaper;
use crate::kernel;
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::MIDDLE_C_HZ;
use crate::westcoast::stage::{FolderStage, CORRECTION_DELAY};
use crate::westcoast::Folder;

const CONTROL_INTERVAL: u32 = 64;
/// The square slews at about 5 V/us: its edge starts this long before the
/// triangle's corner and ends this long after it (microseconds).
const SQUARE_LEAD_US: f64 = 0.31;
const SQUARE_TAIL_US: f64 = 1.84;
/// Triangle peak the shaper's level setting is referred to, volts.
const NOMINAL_PEAK: f64 = 5.589;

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

    triangle: Channel,
    square: Channel,
    sine: Channel,
    folder: Option<FolderStage>,
    delay: [[f64; 3]; CORRECTION_DELAY + 1],
    /// Last three sine samples, for the output mixers' gentle roll-off.
    sine_history: [f64; 3],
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
            triangle: Channel::new(0.0),
            square: Channel::new(calib::SQUARE_HIGH),
            sine: Channel::new(sine0),
            folder,
            delay: [[0.0; 3]; CORRECTION_DELAY + 1],
            sine_history: [sine0; 3],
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
        self.triangle.line_to(k, t1, v1);
        if t1 > self.square.time() {
            let level = self.square.value();
            self.square.line_to(k, t1, level);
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
        self.t = t1;
        self.v = v1;
    }

    fn sine_to(&mut self, t: f64, y: f64) {
        if t <= self.sine.time() {
            return;
        }
        self.sine.line_to(kernel::shared(), t, y);
        if let (Some(stage), Some(gain)) = (self.folder.as_mut(), self.settings.fold_gain) {
            stage.line_to(t, gain * y);
        }
    }

    /// The triangle turns round at time `t`: the square changes over.
    fn reverse(&mut self, t: f64) {
        let k = kernel::shared();
        self.rising = !self.rising;
        let to = if self.rising { calib::SQUARE_HIGH } else { calib::SQUARE_LOW };
        let start = (t - SQUARE_LEAD_US * self.us).max(self.square.time());
        let level = self.square.value();
        self.square.line_to(k, start, level);
        self.square.line_to(k, t + SQUARE_TAIL_US * self.us, to);
        if !self.rising {
            self.cycles += 1;
            if self.cycles == 1 {
                self.first_top = t;
            }
            self.last_top = t;
        }
    }

    fn advance(&mut self, t_end: f64) {
        let dt = self.settings.celsius - 25.0;
        let top = table(&calib::TOP, self.current) + calib::PEAK_TEMPCO * dt;
        let bottom = table(&calib::BOTTOM, self.current) - calib::PEAK_TEMPCO * dt;
        let period = self.sample_rate / self.frequency_for_current(self.current); // samples
        let fall = table(&calib::FALL_SHARE, self.current);
        let rise_slope = (top - bottom) / ((1.0 - fall) * period);
        let fall_slope = (top - bottom) / (fall * period);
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
            None => self.current_at_middle_c * 2f64.powf(pitch + self.wander_octaves),
        };
        self.n += 1;
        self.advance(self.n as f64);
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
        self.sine_history[0] = self.sine.pop();
        let nyquist_ratio = 20e3 / (0.5 * self.sample_rate);
        let loss_at_20k = 1.0 - 1.0 / (1.0f64 + (20e3f64 / 40.8e3).powi(2)).sqrt();
        let a = loss_at_20k / (4.0 * (0.5 * std::f64::consts::PI * nyquist_ratio.min(1.0)).sin().powi(2));
        let h = &self.sine_history;
        let sine = a * (h[0] + h[2]) + (1.0 - 2.0 * a) * h[1];
        let now = [self.triangle.pop(), self.square.pop(), sine];
        self.delay.rotate_right(1);
        self.delay[0] = now;
        let held = self.delay[CORRECTION_DELAY];
        let folded = self.folder.as_mut().map_or(0.0, |stage| stage.pop());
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

    fn latency(&self) -> usize {
        Oscillator::latency(self)
    }
}
