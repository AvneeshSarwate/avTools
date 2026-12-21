//! One voice: two banks of oscillators, a sub-oscillator, noise, two banks
//! of filters, two envelopes.

use crate::envelope::{Envelope, Rates, Stage};
use circuit_vco::filter::{self, Filter};
use circuit_vco::noise::Rng;
use circuit_vco::source::{JunoSource, Source, SubOscillator};
use circuit_vco::{minimoog, msk013, tb303, westcoast};

/// Samples between updates of the filters' settings.
pub(crate) const CHUNK: usize = 16;

#[derive(Clone, Copy)]
pub(crate) struct OscPatch {
    pub model: usize,
    pub wave: usize,
    /// Octaves above the played note.
    pub transpose: f64,
    pub level: f64,
    pub shape: f64,
}

#[derive(Clone, Copy)]
pub(crate) struct FilterPatch {
    /// 0 for off, else one more than the filter's place in `filter::all`.
    pub kind: usize,
    pub mode: usize,
    /// Base two logarithm of the cutoff in hertz.
    pub cutoff: f64,
    pub resonance: f64,
    pub drive: f64,
    /// Gain after the filter: takes back half (in decibels) of what the
    /// drive added, so that driving a filter colours more than it deafens.
    pub make_up: f64,
    /// Octaves the envelope, at full, and the LFO, at its peak, move it.
    pub envelope: f64,
    pub lfo: f64,
    pub key_track: f64,
}

/// The patch, decoded from the parameters once per block.
#[derive(Clone, Copy)]
pub(crate) struct Patch {
    pub osc: [OscPatch; 2],
    pub sync: bool,
    pub sub_level: f64,
    pub sub_octave: usize,
    pub noise: f64,
    pub filter: [FilterPatch; 2],
    pub parallel: bool,
    pub filter_env: Rates,
    pub amp_env: Rates,
    pub velocity: f64,
}

/// Middle of each output's swing and one over half of it, to bring every
/// model's volts to about +/-1. From the models' own `outputs()`.
const LEVELS: [[(f64, f64); 4]; 5] = [
    [(-0.065, 1.0 / 2.125), (-0.1, 1.0 / 1.87), (-2.15, 1.0 / 2.15), (0.0, 1.0)],
    [(-7.0, 1.0 / 6.0), (0.5, 2.0), (0.0, 1.0), (0.0, 1.0)],
    [(8.4, 1.0 / 2.8), (7.115, 1.0 / 1.785), (0.0, 1.0), (0.0, 1.0)],
    [(0.0, 1.0 / 3.0), (0.0, 1.0 / 10.0), (0.0, 1.0), (0.0, 1.0)],
    [(0.0, 1.0 / 5.6), (0.0, 1.0 / 5.4), (0.0, 1.0 / 3.7), (0.0, 1.0 / 3.0)],
];

/// Every oscillator model, built once; one is ticked at a time.
struct OscBank {
    minimoog: minimoog::Oscillator,
    juno: JunoSource,
    tb303: tb303::Oscillator,
    westcoast: westcoast::Oscillator,
    msk013: msk013::Oscillator,
    /// Coupling capacitor after the oscillator: a 10 Hz high-pass.
    dc_x: f64,
    dc_y: f64,
    dc_r: f64,
    /// The model last ticked, to settle the coupling when it changes.
    last: (usize, usize),
}

impl OscBank {
    fn new(sample_rate: f64, rng: &mut Rng) -> Self {
        let seed = rng.next_u64();
        // Each voice gets a board of its own, its parts a little off their
        // marked values, as no two voices of a real instrument match.
        let unit = minimoog::Unit::drawn(rng, 0.3);
        OscBank {
            minimoog: minimoog::Oscillator::new(sample_rate, unit, minimoog::Settings::default(), seed),
            juno: JunoSource::new(sample_rate),
            tb303: tb303::Oscillator::new(sample_rate, tb303::Settings::default(), seed ^ 1),
            westcoast: westcoast::Oscillator::new(sample_rate, westcoast::Settings::default(), seed ^ 2),
            msk013: msk013::Oscillator::new(sample_rate, msk013::Settings { fold_gain: Some(0.08), ..Default::default() }, seed ^ 3),
            dc_x: 0.0,
            dc_y: 0.0,
            dc_r: 1.0 - 2.0 * std::f64::consts::PI * 10.0 / sample_rate,
            last: (usize::MAX, 0),
        }
    }

    /// What the one "shape" control does depends on the model.
    fn set_shape(&mut self, p: &OscPatch) {
        match p.model {
            // Rectangle width: square down to the narrow pulse.
            0 => self.minimoog.settings.width_bias = -2.5 * p.shape,
            // How hard the wavefolder is driven.
            3 => self.westcoast.settings.level = 0.6 + 9.4 * p.shape,
            4 => {
                // On the sine, the shaper's level (it folds the sine over
                // itself); on the folded output, the wavefolder's drive.
                let folded = p.wave == 3;
                self.msk013.settings.level = if folded { 0.2 } else { 0.2 + 2.3 * p.shape };
                self.msk013.settings.fold_gain = Some(if folded { 0.08 + 2.6 * p.shape } else { 0.08 });
            }
            _ => {}
        }
    }

    /// One sample of output `p.wave` of model `p.model`, at `pitch` octaves
    /// from middle C, brought to about +/-1.
    fn tick(&mut self, p: &OscPatch, pitch: f64) -> f64 {
        let mut out = [0.0; 4];
        match p.model {
            0 => out[..3].copy_from_slice(&self.minimoog.tick(pitch)),
            1 => self.juno.tick(pitch, &mut out),
            2 => out[..2].copy_from_slice(&self.tb303.tick(pitch)),
            3 => out[..2].copy_from_slice(&self.westcoast.tick(pitch)),
            _ => out = self.msk013.tick(pitch),
        }
        let wave = p.wave.min(crate::params::OSC_WAVES[p.model].len() - 1);
        let (middle, scale) = LEVELS[p.model][wave];
        let x = (out[wave] - middle) * scale;
        if self.last != (p.model, wave) {
            // A different output: start the capacitor charged to it.
            self.last = (p.model, wave);
            self.dc_x = x;
            self.dc_y = 0.0;
        }
        self.dc_y = x - self.dc_x + self.dc_r * self.dc_y;
        self.dc_x = x;
        self.dc_y
    }

    fn cycle_starts(&self, model: usize) -> &[f64] {
        match model {
            0 => self.minimoog.cycle_starts(),
            1 => self.juno.cycle_starts(),
            2 => self.tb303.cycle_starts(),
            3 => self.westcoast.cycle_starts(),
            _ => self.msk013.cycle_starts(),
        }
    }

    fn sync(&mut self, model: usize, at: f64) {
        match model {
            0 => self.minimoog.sync(at),
            1 => self.juno.sync(at),
            2 => self.tb303.sync(at),
            3 => self.westcoast.sync(at),
            _ => self.msk013.sync(at),
        }
    }
}

/// Every filter type, built once; one is run at a time.
struct FilterBank {
    filters: Vec<Box<dyn Filter>>,
    /// The type last run, to clear a filter that is switched in.
    last: usize,
}

impl FilterBank {
    fn new(sample_rate: f64) -> Self {
        FilterBank { filters: filter::all(sample_rate).into_iter().map(|(_, f)| f).collect(), last: 0 }
    }

    fn reset(&mut self) {
        for f in &mut self.filters {
            f.reset();
        }
    }
}

pub(crate) struct Voice {
    osc: [OscBank; 2],
    sub: [SubOscillator; 2],
    filter: [FilterBank; 2],
    rng: Rng,
    pub amp_env: Envelope,
    pub filter_env: Envelope,
    pub key: u8,
    pub velocity: f64,
    /// Held by a key (or by the sustain pedal after its key came up).
    pub gate: bool,
    pub sustained: bool,
    /// When it was last started, for choosing which voice to take.
    pub age: u64,
    /// Pitch now and where it is gliding to, octaves from middle C.
    pub pitch: f64,
    pub target: f64,
    pub pan: f64,
}

impl Voice {
    pub fn new(sample_rate: f64, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        Voice {
            osc: [OscBank::new(sample_rate, &mut rng), OscBank::new(sample_rate, &mut rng)],
            sub: [SubOscillator::new(sample_rate, 1, 32), SubOscillator::new(sample_rate, 2, 32)],
            filter: [FilterBank::new(sample_rate), FilterBank::new(sample_rate)],
            rng,
            amp_env: Envelope::new(),
            filter_env: Envelope::new(),
            key: 0,
            velocity: 0.0,
            gate: false,
            sustained: false,
            age: 0,
            pitch: 0.0,
            target: 0.0,
            pan: 0.0,
        }
    }

    pub fn active(&self) -> bool {
        self.amp_env.stage != Stage::Idle
    }

    /// Starts a note. `from`: the pitch to glide from, or `None` to start
    /// on the note.
    pub fn start(&mut self, key: u8, velocity: f64, age: u64, from: Option<f64>) {
        if !self.active() {
            // Taken from rest: whatever its filters were ringing with is stale.
            self.filter[0].reset();
            self.filter[1].reset();
            self.filter_env.level = 0.0;
        }
        self.key = key;
        self.velocity = velocity;
        self.gate = true;
        self.sustained = false;
        self.age = age;
        self.target = (key as f64 - 60.0) / 12.0;
        self.pitch = from.unwrap_or(self.target);
        self.amp_env.gate_on();
        self.filter_env.gate_on();
    }

    pub fn release(&mut self) {
        self.gate = false;
        self.sustained = false;
        self.amp_env.gate_off();
        self.filter_env.gate_off();
    }

    /// Stops at once.
    pub fn kill(&mut self) {
        self.gate = false;
        self.sustained = false;
        self.amp_env = Envelope::new();
        self.filter_env = Envelope::new();
    }

    /// Adds `left.len()` samples (at most `CHUNK`) of this voice.
    /// `bend`: pitch offset in octaves at the start and end of the chunk
    /// (bend wheel and vibrato). `lfo`: the LFO's value, -1 to 1.
    /// `glide`: share of the remaining distance to the target pitch covered
    /// each sample.
    pub fn render(&mut self, p: &Patch, bend: (f64, f64), lfo: f64, glide: f64, left: &mut [f64], right: &mut [f64]) {
        let n = left.len();
        let [osc_a, osc_b] = &mut self.osc;
        let (pa, pb) = (&p.osc[0], &p.osc[1]);
        osc_a.set_shape(pa);
        osc_b.set_shape(pb);
        // Oscillator A also runs when only its sub-oscillator or B's sync needs it.
        let run_a = pa.level > 0.0 || p.sub_level > 0.0 || (p.sync && pb.level > 0.0);
        let run_b = pb.level > 0.0;

        // Filter settings for this chunk, from the envelope as it stands.
        let key = (self.key as f64 - 60.0) / 12.0;
        for (bank, fp) in self.filter.iter_mut().zip(&p.filter) {
            if fp.kind == 0 {
                bank.last = 0;
                continue;
            }
            let f = &mut bank.filters[fp.kind - 1];
            if bank.last != fp.kind {
                f.reset();
                bank.last = fp.kind;
            }
            let octaves = fp.cutoff + fp.envelope * self.filter_env.level + fp.lfo * lfo + fp.key_track * key;
            f.set_mode(fp.mode);
            f.set(2f64.powf(octaves).clamp(20.0, 20000.0), fp.resonance, fp.drive);
        }

        let velocity_gain = 1.0 - p.velocity * (1.0 - self.velocity);
        let (gain_l, gain_r) = (0.5 * (1.0 - self.pan), 0.5 * (1.0 + self.pan));
        for i in 0..n {
            self.pitch += (self.target - self.pitch) * glide;
            let pitch = self.pitch + bend.0 + (bend.1 - bend.0) * i as f64 / n as f64;

            let mut x = 0.0;
            if run_a {
                let a = osc_a.tick(pa, pitch + pa.transpose);
                x += pa.level * a;
                if p.sub_level > 0.0 {
                    let s = self.sub[p.sub_octave].tick(osc_a.cycle_starts(pa.model));
                    x += p.sub_level * (2.0 * s - 1.0);
                }
            }
            if run_b {
                if p.sync {
                    for k in 0..osc_a.cycle_starts(pa.model).len() {
                        let at = osc_a.cycle_starts(pa.model)[k];
                        osc_b.sync(pb.model, at);
                    }
                }
                x += pb.level * osc_b.tick(pb, pitch + pb.transpose);
            }
            if p.noise > 0.0 {
                x += p.noise * (2.0 * self.rng.uniform() - 1.0);
            }

            let [bank1, bank2] = &mut self.filter;
            let (k1, k2) = (p.filter[0].kind, p.filter[1].kind);
            let (m1, m2) = (p.filter[0].make_up, p.filter[1].make_up);
            let y = match (k1 != 0, k2 != 0) {
                (false, false) => x,
                (true, false) => m1 * bank1.filters[k1 - 1].tick(x),
                (false, true) => m2 * bank2.filters[k2 - 1].tick(x),
                (true, true) if p.parallel => 0.5 * (m1 * bank1.filters[k1 - 1].tick(x) + m2 * bank2.filters[k2 - 1].tick(x)),
                (true, true) => {
                    let between = m1 * bank1.filters[k1 - 1].tick(x);
                    m2 * bank2.filters[k2 - 1].tick(between)
                }
            };

            self.filter_env.tick(&p.filter_env);
            let amp = self.amp_env.tick(&p.amp_env) * velocity_gain;
            // A filter that has gone wrong is silenced, not passed on.
            let y = if y.is_finite() { y * amp } else { 0.0 };
            left[i] += gain_l * y;
            right[i] += gain_r * y;
        }
        if !left[..n].iter().all(|v| v.is_finite()) {
            left[..n].iter_mut().for_each(|v| *v = 0.0);
            right[..n].iter_mut().for_each(|v| *v = 0.0);
            self.filter[0].reset();
            self.filter[1].reset();
        }
    }
}
