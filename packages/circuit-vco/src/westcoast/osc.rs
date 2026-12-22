//! The oscillator: an ideal sine or triangle through the folder.

use super::folder::Folder;
use super::stage::{FolderStage, CORRECTION_DELAY};
use crate::kernel;
use crate::noise::{Flicker, Rng};
use crate::render::{Channel, LATENCY};
use crate::source::{Events, MIDDLE_C_HZ};

/// The input wave is drawn as straight pieces between fixed points of its
/// cycle: a power of two of them, as many as keeps the rate near this many
/// pieces per output sample, within these bounds. (With `N` pieces the
/// drawing's own harmonics start at the `N`th and are `N^2` times smaller
/// than the wave.) Tying the points to the
/// cycle, not to the sample grid, keeps the small error of that drawing
/// harmonic, where it is harmless.
const PIECES_PER_SAMPLE: f64 = 2.0;
const MIN_PIECES: f64 = 64.0;
const MAX_PIECES: f64 = 512.0;
const CONTROL_INTERVAL: u32 = 64;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Shape {
    /// As in the module, whose folder is fed by its sine.
    Sine,
    /// A triangle folds into straight pieces only, for a harder sound.
    Triangle,
}

#[derive(Clone, Debug)]
pub struct Settings {
    pub shape: Shape,
    /// Peak level of the wave going into the folder, volts: the "timbre"
    /// control. Nothing folds below 0.6 V; the paper sweeps it to 10 V.
    pub level: f64,
    /// Slow random pitch wander, cents RMS per decade of rate. 0 for none.
    /// (The oscillator itself is ideal; this is a stand-in for drift.)
    pub pitch_wander_cents: f64,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { shape: Shape::Sine, level: 5.0, pitch_wander_cents: 0.25 }
    }
}

/// Unit wave at a phase in cycles.
fn wave(shape: Shape, phase: f64) -> f64 {
    match shape {
        Shape::Sine => (2.0 * std::f64::consts::PI * phase).sin(),
        Shape::Triangle => {
            let p = phase - phase.floor();
            if p < 0.25 {
                4.0 * p
            } else if p < 0.75 {
                2.0 - 4.0 * p
            } else {
                4.0 * p - 4.0
            }
        }
    }
}

pub struct Oscillator {
    pub settings: Settings,
    /// The folding circuit. Change `stage.folder` and call
    /// `stage.update_circuit()` to alter its components.
    pub stage: FolderStage,
    sample_rate: f64,
    rng: Rng,
    wander: Flicker,
    wander_octaves: f64,
    control_countdown: u32,
    n: u64,
    /// Phase in cycles at the start of the present sample.
    phase: f64,
    level_now: f64,
    /// Whether the unfolded wave is drawn.
    plain_wanted: bool,
    plain: Channel,
    plain_delay: [f64; CORRECTION_DELAY + 1],
    starts: Events,
    pending_sync: Events,
}

impl Oscillator {
    pub fn new(sample_rate: f64, settings: Settings, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let mut wander = Flicker::new(sample_rate / CONTROL_INTERVAL as f64);
        wander.randomize(&mut rng);
        Oscillator {
            level_now: settings.level,
            settings,
            stage: FolderStage::new(sample_rate, Folder::default(), 0.0),
            sample_rate,
            rng,
            wander,
            wander_octaves: 0.0,
            control_countdown: 0,
            n: 0,
            phase: 0.0,
            plain_wanted: true,
            plain: Channel::new(0.0),
            plain_delay: [0.0; CORRECTION_DELAY + 1],
            starts: Events::default(),
            pending_sync: Events::default(),
        }
    }

    /// Whether to draw the unfolded wave too; it reads as nothing otherwise.
    pub fn listen_plain(&mut self, wanted: bool) {
        if wanted && !self.plain_wanted {
            let x = self.level_now * wave(self.settings.shape, self.phase);
            self.plain.restart(self.n, x);
            self.plain_delay = [x; CORRECTION_DELAY + 1];
        }
        self.plain_wanted = wanted;
    }

    /// Samples by which the outputs trail the circuit's own time.
    pub fn latency(&self) -> usize {
        LATENCY + CORRECTION_DELAY
    }

    /// When the wave began a new cycle during the last sample, as fractions
    /// of it.
    pub fn cycle_starts(&self) -> &[f64] {
        self.starts.as_slice()
    }

    /// Asks for a sync pulse at fraction `at` of the next sample: the wave
    /// starts again from the beginning of its cycle.
    pub fn sync(&mut self, at: f64) {
        self.pending_sync.push(at);
    }

    /// Advances one sample. `pitch` is in octaves from middle C. Returns the
    /// folder's output (after its capacitor) and the unfolded wave, in volts.
    pub fn tick(&mut self, pitch: f64) -> [f64; 2] {
        let k = kernel::shared();
        if self.control_countdown == 0 {
            self.control_countdown = CONTROL_INTERVAL;
            let cents = self.settings.pitch_wander_cents;
            self.wander_octaves = if cents > 0.0 { cents / 1200.0 * self.wander.step(&mut self.rng) } else { 0.0 };
        }
        self.control_countdown -= 1;
        let hz = MIDDLE_C_HZ * 2f64.powf(crate::source::playable(pitch, self.sample_rate) + self.wander_octaves);
        let step = hz / self.sample_rate; // cycles per sample
        let (level0, level1) = (self.level_now, self.settings.level);
        let t0 = self.n as f64;
        self.n += 1;
        let shape = self.settings.shape;
        let pieces = (PIECES_PER_SAMPLE / step).log2().floor().exp2().clamp(MIN_PIECES, MAX_PIECES);
        // Straight pieces between points of a sine all lie inside it, which
        // makes its fundamental smaller by sinc^2(1 / pieces); the points
        // are moved out to make up for that.
        let outward = match shape {
            Shape::Sine => 1.0 + (std::f64::consts::PI / pieces).powi(2) / 3.0,
            Shape::Triangle => 1.0,
        };
        self.starts.clear();
        let sync = self.pending_sync.take();
        // The sample is taken in spans: up to each sync pulse, then on to its end.
        let mut span_start = 0.0;
        let mut ends = [1.0f64; Events::CAPACITY + 1];
        let count = sync.as_slice().len();
        ends[..count].copy_from_slice(sync.as_slice());
        for (i, &span_end) in ends[..=count].iter().enumerate() {
            let phase0 = self.phase;
            // Input voltage at point `u` of this sample (or some way beyond
            // its end): phase and level both move in a straight line.
            let input = |u: f64| (level0 + (level1 - level0) * u) * outward * wave(shape, phase0 + step * (u - span_start));
            // The fixed points of the cycle that fall inside this span.
            let mut j = (phase0 * pieces).floor() + 1.0;
            loop {
                let u = span_start + (j / pieces - phase0) / step;
                let x = input(u);
                if u > span_end {
                    // The next point lies beyond this span: draw towards it
                    // as far as the span's end.
                    let (ta, xa) = self.stage.drawn();
                    let t_end = t0 + span_end;
                    if t_end > ta {
                        let x_end = xa + (x - xa) * (t_end - ta) / (t0 + u - ta);
                        self.stage.line_to(t_end, x_end);
                        if self.plain_wanted {
                            self.plain.line_to(k, t_end, x_end);
                        }
                    }
                    break;
                }
                if j / pieces >= 1.0 && (j - 1.0) / pieces < 1.0 {
                    self.starts.push(u);
                }
                self.stage.line_to(t0 + u, x);
                if self.plain_wanted {
                    self.plain.line_to(k, t0 + u, x);
                }
                j += 1.0;
            }
            self.phase = phase0 + step * (span_end - span_start);
            self.phase -= self.phase.floor();
            span_start = span_end;
            if i < count {
                // The sync pulse: the wave starts again from the beginning
                // of its cycle, with a jump.
                self.phase = 0.0;
                self.starts.push(span_end);
                self.stage.jump_to(0.0);
                if self.plain_wanted {
                    let t = self.plain.time();
                    self.plain.line_to(k, t, 0.0);
                }
            }
        }
        self.level_now = level1;

        if self.n as usize > LATENCY {
            let folded = self.stage.pop();
            // Keep the plain wave in step with the folder's extra delay.
            self.plain_delay.rotate_right(1);
            self.plain_delay[0] = if self.plain_wanted { self.plain.pop() } else { 0.0 };
            [folded, self.plain_delay[CORRECTION_DELAY]]
        } else {
            [0.0, 0.0]
        }
    }
}

impl crate::source::Source for Oscillator {
    fn outputs(&self) -> &'static [crate::source::Output] {
        &[
            crate::source::Output { name: "folded", low: -3.0, high: 3.0 },
            crate::source::Output { name: "plain", low: -10.0, high: 10.0 },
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

    fn latency(&self) -> usize {
        Oscillator::latency(self)
    }
}
