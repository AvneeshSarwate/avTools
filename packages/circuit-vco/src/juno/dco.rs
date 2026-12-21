//! Master clock and one voice's ramp generator.

use super::calib;
use crate::kernel;
use crate::render::{Channel, LATENCY};
use crate::source::Events;

/// Integrator capacitor C7 and charging resistor R36.
pub const C7: f64 = 1e-9;
pub const R36: f64 = 200e3;
/// Key voltage per hertz for the 12 V ramp the service notes specify at TP3.
pub const KEY_VOLTS_PER_HZ: f64 = 12.0 * C7 * R36;

/// The analog master oscillator every voice's counter divides. The service
/// notes do not give its frequency; Thea Flowers' article puts its range at
/// 1 to 3.5 MHz, moved by the bender and the LFO. The default rest
/// frequency here is the middle of that range and is an assumption.
#[derive(Clone, Debug)]
pub struct MasterClock {
    /// Present frequency in Hz. Change it to bend every voice together.
    pub hz: f64,
}

impl Default for MasterClock {
    fn default() -> Self {
        MasterClock { hz: 1.87e6 }
    }
}

impl MasterClock {
    /// Counter setting that comes closest to `note_hz` at this clock rate.
    pub fn divisor_for(&self, note_hz: f64) -> u32 {
        ((self.hz / note_hz).round() as u32).clamp(2, 65535)
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Phase {
    Ramp,
    /// Resetting since `t0`, from ramp voltage `from` at charging rate
    /// `rate` (volts per microsecond).
    Reset { t0: f64, from: f64, rate: f64, next: usize },
}

pub struct Voice {
    sample_rate: f64,
    /// Samples per microsecond.
    us: f64,
    /// Counter setting in use and the one loaded at the next reset.
    divisor: u32,
    pending_divisor: u32,
    /// Key voltage: sets the charging current through R36.
    pub key_volts: f64,

    n: u64,
    t: f64,
    /// Integrator output, volts (the ramp runs downward from near zero).
    v: f64,
    phase: Phase,
    /// Master clock counts until the next falling edge (reset) and the next
    /// rising edge.
    to_fall: f64,
    to_rise: f64,
    /// Rising-edge step in progress: start time and next knot.
    step: Option<(f64, usize)>,
    step_applied: f64,
    sub_high: bool,
    cycles: u64,
    last_reset: f64,
    first_reset: f64,
    starts: Events,
    pending_sync: Events,

    saw: Channel,
    sub: Channel,
}

impl Voice {
    pub fn new(sample_rate: f64, clock: &MasterClock, note_hz: f64) -> Self {
        let divisor = clock.divisor_for(note_hz);
        Voice {
            sample_rate,
            us: sample_rate * 1e-6,
            divisor,
            pending_divisor: divisor,
            key_volts: KEY_VOLTS_PER_HZ * note_hz,
            n: 0,
            t: 0.0,
            v: -1.0,
            phase: Phase::Ramp,
            to_fall: divisor as f64,
            to_rise: (divisor / 2) as f64,
            step: None,
            step_applied: 0.0,
            sub_high: false,
            cycles: 0,
            last_reset: 0.0,
            first_reset: 0.0,
            starts: Events::default(),
            pending_sync: Events::default(),
            saw: Channel::new(-1.0),
            sub: Channel::new(0.0),
        }
    }

    /// Plays a note: counter setting for the pitch, key voltage for the level.
    /// The counter takes its new setting at the next reset, as an 8253 does.
    pub fn sample_rate(&self) -> f64 {
        self.sample_rate
    }

    pub fn set_note(&mut self, clock: &MasterClock, note_hz: f64) {
        self.pending_divisor = clock.divisor_for(note_hz);
        self.key_volts = KEY_VOLTS_PER_HZ * note_hz;
    }

    pub fn set_divisor(&mut self, divisor: u32) {
        self.pending_divisor = divisor.clamp(2, 65535);
    }

    /// Frequency actually produced for a master clock rate.
    pub fn frequency(&self, clock: &MasterClock) -> f64 {
        clock.hz / self.divisor as f64
    }

    /// Completed resets, and the times in samples of the first and latest.
    pub fn cycle_times(&self) -> (u64, f64, f64) {
        (self.cycles, self.first_reset, self.last_reset)
    }

    pub fn latency(&self) -> usize {
        LATENCY
    }

    /// Charging rate in volts per second.
    fn rate(&self) -> f64 {
        self.key_volts / (R36 * C7)
    }

    /// Draws the free-running ramp up to time `t1`. The op-amp cannot go
    /// below its output floor; a ramp that reaches it stays there.
    fn ramp_to(&mut self, t1: f64) {
        let k = kernel::shared();
        let slope = self.rate() / self.sample_rate;
        let mut t0 = self.t;
        // Knots of the rising-edge step fall inside this stretch.
        while let Some((start, next)) = self.step {
            let tk = start + calib::STEP_T[next] * self.us;
            if tk > t1 {
                break;
            }
            let tk = tk.max(t0);
            self.v = (self.v - slope * (tk - t0)).max(calib::OUTPUT_FLOOR);
            // The step rides on the ramp.
            let add = calib::STEP_V[next] - self.step_applied;
            self.v += add;
            self.step_applied = calib::STEP_V[next];
            self.saw.line_to(k, tk, self.v);
            t0 = tk;
            self.step = if next + 1 < calib::STEP_T.len() { Some((start, next + 1)) } else { None };
        }
        if t1 > t0 {
            let (mut v1, mut tb) = (self.v - slope * (t1 - t0), t1);
            if v1 < calib::OUTPUT_FLOOR && self.v > calib::OUTPUT_FLOOR {
                // Reaches the floor on the way: a corner there.
                tb = t0 + (self.v - calib::OUTPUT_FLOOR) / slope;
                self.saw.line_to(k, tb, calib::OUTPUT_FLOOR);
            }
            if let Some((start, next)) = self.step {
                // Part of the way to the step's next knot.
                let tk = start + calib::STEP_T[next] * self.us;
                let part = (calib::STEP_V[next] - self.step_applied) * (t1 - t0) / (tk - t0);
                v1 += part;
                self.step_applied += part;
            }
            let _ = tb;
            self.v = v1.max(calib::OUTPUT_FLOOR);
            self.saw.line_to(k, t1, self.v);
        }
        self.t = t1;
    }

    /// Draws the reset up to time `t1` and reports whether it has finished.
    fn reset_to(&mut self, t1: f64) -> bool {
        let k = kernel::shared();
        let Phase::Reset { t0, from, rate, mut next } = self.phase else { return true };
        // The two measured ramp heights either side of this one.
        let levels = &calib::RESET_LEVELS;
        let hi = levels.partition_point(|&l| l > from).clamp(1, levels.len() - 1);
        let u = (from - levels[hi - 1]) / (levels[hi] - levels[hi - 1]);
        let value = |i: usize| {
            let (a, b) = (calib::RESET_V[hi - 1][i], calib::RESET_V[hi][i]);
            a + (b - a) * u - rate * calib::RESET_Q[i]
        };
        while next < calib::RESET_T.len() {
            let tk = t0 + calib::RESET_T[next] * self.us;
            if tk > t1 {
                break;
            }
            self.saw.line_to(k, tk.max(self.saw.time()), value(next));
            next += 1;
        }
        self.t = t1;
        if next == calib::RESET_T.len() {
            self.v = self.saw.value();
            self.phase = Phase::Ramp;
            return true;
        }
        if t1 > self.saw.time() {
            let tk = t0 + calib::RESET_T[next] * self.us;
            let (ta, ya) = (self.saw.time(), self.saw.value());
            self.saw.line_to(k, t1, ya + (value(next) - ya) * (t1 - ta) / (tk - ta));
        }
        self.phase = Phase::Reset { t0, from, rate, next };
        false
    }

    fn advance(&mut self, t1: f64) {
        while self.t < t1 {
            match self.phase {
                Phase::Ramp => self.ramp_to(t1),
                Phase::Reset { t0, .. } => {
                    let done = t0 + calib::RESET_END_US * self.us;
                    self.reset_to(done.min(t1));
                }
            }
        }
    }

    fn sub_to(&mut self, t: f64) {
        let level = self.sub.value();
        if t > self.sub.time() {
            self.sub.line_to(kernel::shared(), t, level);
        }
    }

    /// The clock's falling edge at time `te`: reset the ramp, load the
    /// counter, clock the sub-oscillator's flip-flop.
    fn falling_edge(&mut self, te: f64, sample_start: f64) {
        let k = kernel::shared();
        self.starts.push(te - sample_start);
        self.cycles += 1;
        if self.cycles == 1 {
            self.first_reset = te;
        }
        self.last_reset = te;
        self.phase = Phase::Reset { t0: te, from: self.saw.value(), rate: self.rate() * 1e-6, next: 0 };
        self.step = None;
        self.step_applied = 0.0;
        self.divisor = self.pending_divisor;
        self.to_fall = self.divisor as f64;
        // An 8253 in square-wave mode is low for the shorter half.
        self.to_rise = (self.divisor / 2) as f64;
        self.sub_to(te);
        self.sub_high = !self.sub_high;
        // A CMOS flip-flop edge: 100 ns.
        self.sub.line_to(k, te + 0.1 * self.us, if self.sub_high { 1.0 } else { 0.0 });
    }

    /// When the clock reset the ramp during the last sample, as fractions
    /// of it.
    pub fn cycle_starts(&self) -> &[f64] {
        self.starts.as_slice()
    }

    /// Asks for a sync pulse at fraction `at` of the next sample: the
    /// counter is restarted there, with a reset of the ramp. The instrument
    /// has no such input.
    pub fn sync(&mut self, at: f64) {
        self.pending_sync.push(at);
    }

    /// Advances one sample and returns the ramp at TP3 in volts and the
    /// sub-oscillator's square as 0 or 1 (both `latency()` samples late).
    pub fn tick(&mut self, clock: &MasterClock) -> [f64; 2] {
        let t_start = self.n as f64;
        self.n += 1;
        let t_end = self.n as f64;
        // Master clock counts in this sample.
        let counts = clock.hz / self.sample_rate;
        let mut used = 0.0;
        self.starts.clear();
        let sync = self.pending_sync.take();
        let mut sync_next = 0;
        loop {
            let next = self.to_fall.min(self.to_rise);
            // A sync pulse that comes before the clock's next edge restarts
            // the count there.
            if let Some(&at) = sync.as_slice().get(sync_next) {
                let at_counts = at * counts;
                if at_counts <= used + next {
                    sync_next += 1;
                    let wait = (at_counts - used).max(0.0);
                    used += wait;
                    let te = (t_start + used / counts).min(t_end);
                    self.advance(te);
                    self.falling_edge(te, t_start);
                    continue;
                }
            }
            if used + next > counts {
                break;
            }
            used += next;
            let te = (t_start + used / counts).min(t_end);
            self.advance(te);
            if self.to_fall <= self.to_rise {
                self.to_rise -= self.to_fall;
                self.falling_edge(te, t_start);
            } else {
                // Rising edge: a small step couples into the ramp.
                self.to_fall -= self.to_rise;
                self.to_rise = f64::INFINITY;
                if self.phase == Phase::Ramp {
                    self.step = Some((te, 0));
                    self.step_applied = 0.0;
                }
            }
        }
        let left = counts - used;
        self.to_fall -= left;
        self.to_rise -= left;
        self.advance(t_end);
        self.sub_to(t_end);
        if self.n as usize > LATENCY {
            [self.saw.pop(), self.sub.pop()]
        } else {
            [self.saw.value_at_start(), 0.0]
        }
    }
}
