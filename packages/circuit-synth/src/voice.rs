//! One voice: two banks of oscillators, a sub-oscillator, noise, two banks
//! of filters, two envelopes.

use crate::envelope::{Envelope, Rates, Stage};
use crate::params::{self, source, target, PER_NOTE};

/// A per-note parameter's place in a voice's own modulations.
const fn slot(id: u32) -> usize {
    match params::per_note_slot(id) {
        Some(slot) => slot,
        None => panic!("not a per-note parameter"),
    }
}

/// Octaves in the whole of a cutoff parameter's range, 20 Hz to 20 kHz.
const CUTOFF_OCTAVES: f64 = 9.965784284662087;
use circuit_vco::filter::{self, Bank};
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
    /// How far its pitch wanders, 0 to 1.
    pub drift: f64,
    pub level: f64,
    pub shape: f64,
    /// Share of its output sent to Filter 2; the rest goes to Filter 1.
    pub route: f64,
}

#[derive(Clone, Copy)]
pub(crate) struct FilterPatch {
    /// 0 for off, else one more than the filter's place in `filter::all`.
    pub kind: usize,
    pub mode: usize,
    /// Base two logarithm of the cutoff in hertz.
    pub cutoff: f64,
    pub resonance: f64,
    pub drive_db: f64,
}

#[derive(Clone, Copy)]
pub(crate) struct LfoPatch {
    pub shape: usize,
    pub rate_hz: f64,
    pub amount: f64,
    /// How much of the fade-in is covered each sample.
    pub fade: f64,
    /// Each voice starts its own at the note; otherwise all share one.
    pub retrigger: bool,
}

/// The patch, decoded from the parameters once per block.
#[derive(Clone, Copy)]
pub(crate) struct Patch {
    pub osc: [OscPatch; 2],
    pub sync: bool,
    pub sub_level: f64,
    pub sub_octave: usize,
    pub noise: f64,
    /// 0 for dark to 1 for white, and the share sent to Filter 2.
    pub noise_color: f64,
    pub noise_route: f64,
    pub filter: [FilterPatch; 2],
    /// Share of Filter 1's output passed on to Filter 2 and not to Amp 1.
    pub to_f2: f64,
    /// Filter 2's cutoff moves with Filter 1's.
    pub follow: bool,
    /// Level and pan of the amplifier after each filter.
    pub amp: [(f64, f64); 2],
    pub amp_env: Rates,
    pub env2: Rates,
    pub env3: Rates,
    pub lfo: [LfoPatch; 2],
    /// What a host's modulation of all notes together adds to each of the
    /// `PER_NOTE` parameters (already counted in the values above), for a
    /// voice with a modulation of its own to take back out.
    pub mono: [f64; PER_NOTE.len()],
    pub macros: [f64; params::MACRO_COUNT],
    /// The matrix cells that are not zero: source, target, amount.
    pub cells: [(u8, u8, f64); source::COUNT * target::COUNT],
    pub cell_count: usize,
}

/// A source's value when it is doing nothing to the voice's level: sources
/// that run from 0 to 1 pull the level down from their top, so that, say,
/// velocity at 50 % halves the difference a soft note makes; sources that
/// swing both ways push it either side of where it was.
const REST: [f64; source::COUNT] = [1.0, 1.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];

/// Time constant of the macros' glide, seconds.
const MACRO_GLIDE: f64 = 0.01;

impl Patch {
    /// What the matrix adds to each target, for these source values.
    fn modulate(&self, src: &[f64; source::COUNT]) -> [f64; target::COUNT] {
        let mut out = [0.0; target::COUNT];
        for &(s, t, amount) in &self.cells[..self.cell_count] {
            let (s, t) = (s as usize, t as usize);
            let value = if t == target::VOICE_LEVEL { src[s] - REST[s] } else { src[s] };
            out[t] += amount * value;
        }
        out
    }
}

/// What reaches every voice from the keyboard's controls, for one chunk.
#[derive(Clone, Copy)]
pub(crate) struct Controls {
    /// Pitch offset from the bend wheel at the start and end of the chunk, octaves.
    pub bend_pitch: (f64, f64),
    /// Bend wheel (-1 to 1), mod wheel and pressure (0 to 1).
    pub bend: f64,
    pub wheel: f64,
    pub pressure: f64,
    /// The LFOs that are not started with each note: phase, and the value
    /// the random shape is holding.
    pub lfo_phase: [f64; 2],
    pub lfo_hold: [f64; 2],
    /// Share of the remaining distance to a note's pitch covered each sample.
    pub glide: f64,
    pub sample_rate: f64,
}

/// What a host can say about one note while it sounds, with the values
/// CLAP gives them.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Expression {
    /// Semitones from the key's own pitch.
    Tuning,
    /// A gain, 0 to 4; 1 leaves the note as it is.
    Volume,
    /// A second gain, 0 to 1.
    Expression,
    /// 0 for left to 1 for right.
    Pan,
    /// 0 to 1: the Pressure source, for this note.
    Pressure,
    /// 0 to 1 with 0.5 at rest: the Slide source.
    Brightness,
}

/// One cycle of an LFO shape, -1 to 1.
pub(crate) fn lfo_wave(shape: usize, phase: f64, hold: f64) -> f64 {
    match shape {
        0 => (2.0 * std::f64::consts::PI * phase).sin(),
        1 => 1.0 - 4.0 * (phase - 0.5).abs(),
        2 => 2.0 * phase - 1.0,
        3 => 1.0 - 2.0 * phase,
        4 => {
            if phase < 0.5 {
                1.0
            } else {
                -1.0
            }
        }
        _ => hold,
    }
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

/// The slow wander of an oscillator's pitch: random movement at a few rates,
/// from most of a minute down to a second, smoothed so that it only ever
/// bends the pitch and adds no roughness to the tone.
struct Drift {
    rng: Rng,
    parts: [f64; Drift::HZ.len()],
    smooth: f64,
}

impl Drift {
    const HZ: [f64; 3] = [0.02, 0.15, 1.0];
    /// Cents RMS at full. The control is squared, for fine steps low down.
    const CENTS: f64 = 12.0;

    fn new(seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        // As if it had long been running.
        let parts = [rng.normal(), rng.normal(), rng.normal()];
        Drift { rng, parts, smooth: parts.iter().sum() }
    }

    /// Moves on by `n` samples; gives the pitch offset in octaves.
    fn step(&mut self, n: usize, sample_rate: f64, amount: f64) -> f64 {
        let turn = 2.0 * std::f64::consts::PI * n as f64 / sample_rate;
        for (part, hz) in self.parts.iter_mut().zip(Self::HZ) {
            // exp(-x) to second order: x is never above 0.02.
            let x = turn * hz;
            let keep = 1.0 - x + 0.5 * x * x;
            *part = keep * *part + (1.0 - keep * keep).sqrt() * self.rng.normal();
        }
        self.smooth += (self.parts.iter().sum::<f64>() - self.smooth) * (turn * 4.0).min(1.0);
        let amount = amount.clamp(0.0, 1.0);
        amount * amount * Self::CENTS / 1200.0 / (Self::HZ.len() as f64).sqrt() * self.smooth
    }
}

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
        // The models' own wander is off: `Drift` does it for all of them alike.
        OscBank {
            minimoog: minimoog::Oscillator::new(sample_rate, unit, minimoog::Settings { pitch_wander_cents: 0.0, temperature_wander: 0.0, ..Default::default() }, seed),
            juno: JunoSource::new(sample_rate),
            tb303: tb303::Oscillator::new(sample_rate, tb303::Settings { pitch_wander_cents: 0.0, ..Default::default() }, seed ^ 1),
            westcoast: westcoast::Oscillator::new(sample_rate, westcoast::Settings { pitch_wander_cents: 0.0, ..Default::default() }, seed ^ 2),
            msk013: msk013::Oscillator::new(sample_rate, msk013::Settings { fold_gain: Some(0.08), pitch_wander_cents: 0.0, ..Default::default() }, seed ^ 3),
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
        let wave = p.wave.min(crate::params::OSC_WAVES[p.model].len() - 1);
        if self.last != (p.model, wave) {
            // Only the output that is heard is drawn.
            match p.model {
                0 => self.minimoog.listen(Some(wave)),
                2 => self.tb303.listen(Some(wave)),
                3 => self.westcoast.listen_plain(wave == 1),
                4 => self.msk013.listen(Some(wave)),
                _ => {}
            }
        }
        let mut out = [0.0; 4];
        match p.model {
            0 => out[..3].copy_from_slice(&self.minimoog.tick(pitch)),
            1 => self.juno.tick(pitch, &mut out),
            2 => out[..2].copy_from_slice(&self.tb303.tick(pitch)),
            3 => out[..2].copy_from_slice(&self.westcoast.tick(pitch)),
            _ => out = self.msk013.tick(pitch),
        }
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

/// How the filters' arithmetic is done: four voices at a time.
type Lanes = wide::f32x4;
/// Voices to a `FilterGroup`.
pub(crate) const GROUP: usize = 4;

/// Every filter type, built once, for four voices; one is run at a time.
struct FilterBank {
    filters: Vec<Box<dyn Bank<Lanes>>>,
    /// The type last run, to clear a filter that is switched in.
    last: usize,
    /// What each voice's filter is set to: cutoff in hertz, resonance, drive.
    settings: [[f64; 3]; GROUP],
}

impl FilterBank {
    fn new(sample_rate: f64) -> Self {
        FilterBank { filters: filter::banks(sample_rate), last: 0, settings: [[f64::NAN; 3]; GROUP] }
    }

    /// Runs filter `which` of every voice that feeds it, over the `n`
    /// samples in `signal[which]`, in place.
    fn run(&mut self, which: usize, fp: &FilterPatch, voices: &mut [Voice], n: usize) {
        if fp.kind == 0 {
            self.last = 0;
            return;
        }
        let f = &mut self.filters[fp.kind - 1];
        if self.last != fp.kind {
            self.last = fp.kind;
            self.settings = [[f64::NAN; 3]; GROUP];
            for lane in 0..GROUP {
                f.clear(lane);
            }
        }
        for (lane, v) in voices.iter_mut().enumerate() {
            if v.stale_filter[which] {
                v.stale_filter[which] = false;
                f.clear(lane);
            }
        }
        if !voices.iter().any(|v| v.part.fed[which]) {
            return;
        }
        f.choose(fp.mode);
        let mut x = [Lanes::default(); CHUNK];
        for (lane, v) in voices.iter().enumerate() {
            if !v.part.fed[which] {
                continue;
            }
            let settings = v.part.settings[which];
            if self.settings[lane] != settings {
                self.settings[lane] = settings;
                f.tune(lane, settings[0], settings[1], settings[2]);
            }
        }
        for (i, x) in x[..n].iter_mut().enumerate() {
            let mut row = [0.0f32; GROUP];
            for (r, v) in row.iter_mut().zip(voices.iter()) {
                *r = v.part.signal[which][i] as f32;
            }
            *x = row.into();
        }
        f.run(&mut x[..n]);
        for (i, x) in x[..n].iter().enumerate() {
            let row = x.to_array();
            for (r, v) in row.iter().zip(voices.iter_mut()) {
                if v.part.fed[which] {
                    v.part.signal[which][i] = v.part.make_up[which] * *r as f64;
                }
            }
        }
    }
}

/// The two filters of four voices.
pub(crate) struct FilterGroup {
    banks: [FilterBank; 2],
}

impl FilterGroup {
    pub fn new(sample_rate: f64) -> Self {
        FilterGroup { banks: [FilterBank::new(sample_rate), FilterBank::new(sample_rate)] }
    }

    /// Takes what these voices have `prepare`d through their filters and
    /// amplifiers, and adds it to `left` and `right`.
    pub fn render(&mut self, p: &Patch, voices: &mut [Voice], left: &mut [f64], right: &mut [f64]) {
        let n = left.len();
        self.banks[0].run(0, &p.filter[0], voices, n);
        for v in voices.iter_mut().filter(|v| v.part.playing) {
            let part = &mut v.part;
            let [one, two] = &mut part.signal;
            for (y1, x2) in one[..n].iter_mut().zip(&mut two[..n]) {
                *x2 += part.to_f2 * *y1;
                *y1 *= 1.0 - part.to_f2;
            }
        }
        self.banks[1].run(1, &p.filter[1], voices, n);
        for v in voices.iter_mut().filter(|v| v.part.playing) {
            let part = &v.part;
            let [one, two] = &part.signal;
            if one[..n].iter().chain(&two[..n]).any(|y| !y.is_finite()) {
                // A filter that has gone wrong is silenced, not passed on.
                v.stale_filter = [true; 2];
                continue;
            }
            let [(l1, r1), (l2, r2)] = part.gains;
            for i in 0..n {
                let (y1, y2) = (one[i] * part.env[i], two[i] * part.env[i]);
                left[i] += l1 * y1 + l2 * y2;
                right[i] += r1 * y1 + r2 * y2;
            }
        }
    }
}

/// What a voice hands on to its filters for one chunk.
struct Part {
    /// Whether there is anything here: a resting voice has nothing.
    playing: bool,
    /// The signal going into each filter, and then what came out.
    signal: [[f64; CHUNK]; 2],
    /// Whether anything goes into each filter; one with nothing coming in
    /// is left alone.
    fed: [bool; 2],
    /// Cutoff in hertz, resonance and drive of each.
    settings: [[f64; 3]; 2],
    /// Gain after each filter.
    make_up: [f64; 2],
    /// Share of the first filter's output that goes into the second.
    to_f2: f64,
    /// The amplifier's envelope, and each filter's gains to left and right.
    env: [f64; CHUNK],
    gains: [(f64, f64); 2],
}

impl Default for Part {
    fn default() -> Self {
        Part {
            playing: false,
            signal: [[0.0; CHUNK]; 2],
            fed: [false; 2],
            settings: [[0.0; 3]; 2],
            make_up: [1.0; 2],
            to_f2: 0.0,
            env: [0.0; CHUNK],
            gains: [(0.0, 0.0); 2],
        }
    }
}

pub(crate) struct Voice {
    osc: [OscBank; 2],
    sub: [SubOscillator; 2],
    part: Part,
    /// Whether what its filters hold is from another note.
    stale_filter: [bool; 2],
    rng: Rng,
    pub amp_env: Envelope,
    pub env2: Envelope,
    pub env3: Envelope,
    /// Its own LFOs: phase, held random value, how far faded in, output.
    lfo_phase: [f64; 2],
    lfo_hold: [f64; 2],
    lfo_fade: [f64; 2],
    lfo_out: [f64; 2],
    /// Drawn afresh for each note, 0 to 1.
    random: f64,
    /// Where the macros have got to on the way to their knobs (and the
    /// host's modulation of them); none yet for a note just started.
    macros: Option<[f64; params::MACRO_COUNT]>,
    /// The noise's colouring filter.
    noise_low: f64,
    /// The host's name for the note, or -1, and its channel.
    pub note_id: i32,
    pub channel: i16,
    /// What the host's modulation of this note alone adds to each of the
    /// `PER_NOTE` parameters, and which of them it has set: for those, it
    /// stands in place of the modulation of all notes together.
    host: [f64; PER_NOTE.len()],
    host_set: u64,
    /// The note's own expressions: tuning in semitones, two gains, pan
    /// (-1 to 1), pressure (below 0 until one arrives) and slide (-1 to 1).
    tuning: f64,
    volume: f64,
    expression: f64,
    own_pan: f64,
    own_pressure: f64,
    slide: f64,
    /// Each oscillator's slow wander in pitch.
    drift: [Drift; 2],
    /// What the matrix, tuning and drift added to each oscillator's pitch at the end of the
    /// last chunk, octaves: the next chunk glides on from there.
    pitch_mod: [f64; 2],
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
            part: Part::default(),
            stale_filter: [true; 2],
            rng,
            amp_env: Envelope::new(),
            env2: Envelope::new(),
            env3: Envelope::new(),
            lfo_phase: [0.0; 2],
            lfo_hold: [0.0; 2],
            lfo_fade: [0.0; 2],
            lfo_out: [0.0; 2],
            random: 0.0,
            macros: None,
            noise_low: 0.0,
            note_id: -1,
            channel: 0,
            host: [0.0; PER_NOTE.len()],
            host_set: 0,
            tuning: 0.0,
            volume: 1.0,
            expression: 1.0,
            own_pan: 0.0,
            own_pressure: -1.0,
            slide: 0.0,
            drift: [Drift::new(seed ^ 0xD21F7A), Drift::new(seed ^ 0xD21F7B)],
            pitch_mod: [0.0; 2],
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
    pub fn start(&mut self, key: u8, velocity: f64, age: u64, from: Option<f64>, note_id: i32, channel: i16) {
        self.note_id = note_id;
        self.channel = channel;
        // A new note: the last one's modulations and expressions are not its.
        self.host_set = 0;
        self.tuning = 0.0;
        self.volume = 1.0;
        self.expression = 1.0;
        self.own_pan = 0.0;
        self.own_pressure = -1.0;
        self.slide = 0.0;
        self.macros = None;
        if !self.active() {
            // Taken from rest: whatever its filters were ringing with is stale.
            self.stale_filter = [true; 2];
            self.env2.level = 0.0;
            self.env3.level = 0.0;
            self.pitch_mod = [0.0; 2];
        }
        self.key = key;
        self.velocity = velocity;
        self.gate = true;
        self.sustained = false;
        self.age = age;
        self.target = (key as f64 - 60.0) / 12.0;
        self.pitch = from.unwrap_or(self.target);
        self.random = self.rng.uniform();
        self.lfo_phase = [0.0; 2];
        self.lfo_fade = [0.0; 2];
        self.lfo_hold = [2.0 * self.rng.uniform() - 1.0, 2.0 * self.rng.uniform() - 1.0];
        self.amp_env.gate_on();
        self.env2.gate_on();
        self.env3.gate_on();
    }

    pub fn release(&mut self) {
        self.gate = false;
        self.sustained = false;
        self.amp_env.gate_off();
        self.env2.gate_off();
        self.env3.gate_off();
    }

    /// The host's modulation of this note alone, in the parameter's own units.
    pub fn modulate(&mut self, slot: usize, amount: f64) {
        self.host[slot] = amount;
        self.host_set |= 1 << slot;
    }

    pub fn express(&mut self, what: Expression, value: f64) {
        match what {
            Expression::Tuning => self.tuning = value.clamp(-120.0, 120.0),
            Expression::Volume => self.volume = value.clamp(0.0, 4.0),
            Expression::Expression => self.expression = value.clamp(0.0, 1.0),
            Expression::Pan => self.own_pan = (2.0 * value - 1.0).clamp(-1.0, 1.0),
            Expression::Pressure => self.own_pressure = value.clamp(0.0, 1.0),
            Expression::Brightness => self.slide = (2.0 * value - 1.0).clamp(-1.0, 1.0),
        }
    }

    /// Whether its note ran out during the last chunk it was `prepare`d for;
    /// says so once.
    pub fn take_finished(&mut self) -> bool {
        let finished = self.part.playing && !self.active();
        self.part.playing &= !finished;
        finished
    }

    /// Stops at once.
    pub fn kill(&mut self) {
        self.gate = false;
        self.sustained = false;
        self.amp_env = Envelope::new();
        self.env2 = Envelope::new();
        self.env3 = Envelope::new();
        self.part.playing = false;
    }

    /// Works out the next `n` samples (at most `CHUNK`) of this voice as far
    /// as its filters, for `FilterGroup::render` to take on. The matrix is
    /// worked out once for the chunk; pitch is carried smoothly across it.
    pub fn prepare(&mut self, p: &Patch, c: &Controls, n: usize) {
        // So that a resting voice's place among four holds nothing.
        self.part.fed = [false; 2];
        self.part.playing = self.active();
        if !self.part.playing {
            self.part.signal = [[0.0; CHUNK]; 2];
            return;
        }

        // What the host's modulation of this note alone changes, over what
        // the patch already holds for all notes.
        let (host, set, mono) = (&self.host, self.host_set, &p.mono);
        let h = |slot: usize| if set >> slot & 1 == 1 { host[slot] - mono[slot] } else { 0.0 };
        const A: usize = slot(params::A_SEMI);
        const B: usize = slot(params::B_SEMI);
        const SUB: usize = slot(params::SUB_LEVEL);
        const F1: usize = slot(params::F1_CUTOFF);
        const F2: usize = slot(params::F2_CUTOFF);
        const AMP: usize = slot(params::AMP1_LEVEL);
        const LFO: usize = slot(params::LFO1_RATE);
        const MACRO: usize = slot(params::MACROS);

        // Where every source stands.
        let mut src = [0.0; source::COUNT];
        src[source::AMP_ENV] = self.amp_env.level;
        src[source::ENV2] = self.env2.level;
        src[source::ENV3] = self.env3.level;
        src[source::LFO1] = self.lfo_out[0];
        src[source::LFO2] = self.lfo_out[1];
        src[source::VELOCITY] = self.velocity;
        // One at five octaves above middle C, so that a cell at 100 % on a
        // cutoff (which moves 5 octaves) tracks the keyboard exactly.
        src[source::KEY] = (self.key as f64 - 60.0) / 60.0;
        src[source::BEND] = c.bend;
        src[source::PRESSURE] = c.pressure.max(self.own_pressure);
        src[source::SLIDE] = self.slide;
        src[source::WHEEL] = c.wheel;
        src[source::RANDOM] = self.random;
        // Macros are moved by hand or by a host's stream of steps, so they
        // glide (10 ms to most of the way): a level or cutoff that follows
        // one does not click. A new note starts where they are.
        let wanted: [f64; params::MACRO_COUNT] = std::array::from_fn(|i| (p.macros[i] + h(MACRO + i)).clamp(-1.0, 1.0));
        let macros = self.macros.get_or_insert(wanted);
        if *macros != wanted {
            let share = 1.0 - (-(n as f64) / (MACRO_GLIDE * c.sample_rate)).exp();
            for (now, to) in macros.iter_mut().zip(wanted) {
                *now = if (to - *now).abs() < 1e-5 { to } else { *now + (to - *now) * share };
            }
        }
        src[source::MACRO1..source::MACRO1 + params::MACRO_COUNT].copy_from_slice(macros);

        // The LFOs move on, their rate and amount as the matrix has them
        // (seeing the LFOs as they were a chunk ago).
        let mods = p.modulate(&src);
        for l in 0..2 {
            let lp = &p.lfo[l];
            let amount = (lp.amount + h(LFO + 1 + 2 * l) + mods[target::LFO1_AMOUNT + 2 * l]).clamp(0.0, 1.0);
            let (phase, hold) = if lp.retrigger {
                let rate = lp.rate_hz * 600f64.powf(h(LFO + 2 * l)) * 2f64.powf(4.0 * mods[target::LFO1_RATE + 2 * l]);
                self.lfo_phase[l] += rate * n as f64 / c.sample_rate;
                if self.lfo_phase[l] >= 1.0 {
                    self.lfo_phase[l] -= self.lfo_phase[l].floor();
                    self.lfo_hold[l] = 2.0 * self.rng.uniform() - 1.0;
                }
                (self.lfo_phase[l], self.lfo_hold[l])
            } else {
                (c.lfo_phase[l], c.lfo_hold[l])
            };
            self.lfo_fade[l] = (self.lfo_fade[l] + lp.fade * n as f64).min(1.0);
            self.lfo_out[l] = lfo_wave(lp.shape, phase, hold) * amount * self.lfo_fade[l];
        }
        src[source::LFO1] = self.lfo_out[0];
        src[source::LFO2] = self.lfo_out[1];
        let mods = p.modulate(&src);

        // The patch as the matrix leaves it, for this chunk.
        let level = |base: f64, t: usize| (base + mods[t]).clamp(0.0, 1.0);
        let mut pa = p.osc[0];
        let mut pb = p.osc[1];
        pa.shape = level(pa.shape + h(A + 3), target::A_SHAPE);
        pa.level = level(pa.level + h(A + 4), target::A_LEVEL);
        pa.route = level(pa.route + h(A + 5), target::A_ROUTE);
        pb.shape = level(pb.shape + h(B + 3), target::B_SHAPE);
        pb.level = level(pb.level + h(B + 4), target::B_LEVEL);
        pb.route = level(pb.route + h(B + 5), target::B_ROUTE);
        let sub_level = level(p.sub_level + h(SUB), target::SUB);
        let noise = level(p.noise + h(SUB + 1), target::NOISE);
        let noise_route = level(p.noise_route + h(SUB + 3), target::NOISE_ROUTE);
        // The noise's colour: a low-pass from 100 Hz (dark) to 20 kHz.
        let noise_hz = 100.0 * 200f64.powf(level(p.noise_color + h(SUB + 2), target::NOISE_COLOR));
        let noise_pole = 1.0 - (-2.0 * std::f64::consts::PI * noise_hz / c.sample_rate).exp();
        let to_f2 = level(p.to_f2 + h(F1 + 3), target::F1_TO_F2);
        // Pitch: four octaves at full, but squared, so that the small
        // amounts a vibrato needs are easy to set.
        let pitch = |m: f64| 4.0 * m * m.abs();
        let both = pitch(mods[target::PITCH]);
        // The note's own tuning, and the host's modulation of semitones and cents.
        let own = |o: usize| self.tuning / 12.0 + h(o) / 12.0 + h(o + 1) / 1200.0;
        let wander = [
            self.drift[0].step(n, c.sample_rate, p.osc[0].drift + h(A + 2)),
            self.drift[1].step(n, c.sample_rate, p.osc[1].drift + h(B + 2)),
        ];
        let pitch_now = [both + pitch(mods[target::A_PITCH]) + own(A) + wander[0], both + pitch(mods[target::B_PITCH]) + own(B) + wander[1]];
        let pitch_was = self.pitch_mod;
        self.pitch_mod = pitch_now;

        let [osc_a, osc_b] = &mut self.osc;
        osc_a.set_shape(&pa);
        osc_b.set_shape(&pb);
        // Oscillator A also runs when only its sub-oscillator or B's sync needs it.
        let run_a = pa.level > 0.0 || sub_level > 0.0 || (p.sync && pb.level > 0.0);
        let run_b = pb.level > 0.0;

        // The filters. Filter 2's cutoff, when it follows, is Filter 1's
        // (as modulated) moved by Filter 2's own knob, whose middle is no
        // move at all.
        let centre = crate::params::cutoff_hz(0.5).log2();
        let mut first_cutoff = 0.0;
        for (i, fp) in p.filter.iter().enumerate() {
            self.part.make_up[i] = 1.0;
            let t = if i == 0 { target::F1_CUTOFF } else { target::F2_CUTOFF };
            let own = if i == 0 { F1 } else { F2 };
            let mut octaves = fp.cutoff + CUTOFF_OCTAVES * h(own) + 5.0 * mods[t];
            if i == 0 {
                first_cutoff = octaves;
            } else if p.follow {
                octaves = first_cutoff + (octaves - centre);
            }
            if fp.kind == 0 {
                continue;
            }
            let resonance = (fp.resonance + h(own + 1) + mods[t + 1]).clamp(0.0, 1.0);
            let drive_db = (fp.drive_db + h(own + 2) + 24.0 * mods[t + 2]).clamp(-24.0, 36.0);
            // Half of what the drive adds is taken back after the filter,
            // so that driving it colours more than it deafens.
            self.part.make_up[i] = 10f64.powf(-0.5 * drive_db / 20.0);
            self.part.settings[i] = [2f64.powf(octaves).clamp(20.0, 20000.0), resonance, 10f64.powf(drive_db / 20.0)];
        }

        // What each source sends to each filter.
        let (a1, a2) = (pa.level * (1.0 - pa.route), pa.level * pa.route);
        let (s1, s2) = (sub_level * (1.0 - pa.route), sub_level * pa.route);
        let (b1, b2) = (pb.level * (1.0 - pb.route), pb.level * pb.route);
        let (n1, n2) = (noise * (1.0 - noise_route), noise * noise_route);
        let feed_1 = a1 + s1 + b1 + n1 > 0.0;
        self.part.fed = [feed_1, a2 + s2 + b2 + n2 > 0.0 || (feed_1 && to_f2 > 0.0)];
        self.part.to_f2 = to_f2;

        // The amplifiers, one after each filter, and the voice's own level and place.
        let gain = (1.0 + mods[target::VOICE_LEVEL]).clamp(0.0, 2.0) * self.volume * self.expression;
        let amp = |i: usize, pan: f64| {
            let level = (p.amp[i].0 + h(AMP + 2 * i) + mods[target::AMP1_LEVEL + 2 * i]).clamp(0.0, 1.0) * gain;
            let pan = (pan + self.own_pan + p.amp[i].1 + h(AMP + 1 + 2 * i) + mods[target::AMP1_PAN + 2 * i]).clamp(-1.0, 1.0);
            (level * 0.5 * (1.0 - pan), level * 0.5 * (1.0 + pan))
        };
        self.part.gains = [amp(0, self.pan), amp(1, self.pan)];
        for i in 0..n {
            let along = (i + 1) as f64 / n as f64;
            self.pitch += (self.target - self.pitch) * c.glide;
            let pitch = self.pitch + c.bend_pitch.0 + (c.bend_pitch.1 - c.bend_pitch.0) * along;
            let pitch_a = pitch + pa.transpose + pitch_was[0] + (pitch_now[0] - pitch_was[0]) * along;
            let pitch_b = pitch + pb.transpose + pitch_was[1] + (pitch_now[1] - pitch_was[1]) * along;

            let (mut x1, mut x2) = (0.0, 0.0);
            if run_a {
                let a = osc_a.tick(&pa, pitch_a);
                x1 += a1 * a;
                x2 += a2 * a;
                if sub_level > 0.0 {
                    let s = 2.0 * self.sub[p.sub_octave].tick(osc_a.cycle_starts(pa.model)) - 1.0;
                    x1 += s1 * s;
                    x2 += s2 * s;
                }
            }
            if run_b {
                if p.sync {
                    for k in 0..osc_a.cycle_starts(pa.model).len() {
                        let at = osc_a.cycle_starts(pa.model)[k];
                        osc_b.sync(pb.model, at);
                    }
                }
                let b = osc_b.tick(&pb, pitch_b);
                x1 += b1 * b;
                x2 += b2 * b;
            }
            if noise > 0.0 {
                self.noise_low += noise_pole * (2.0 * self.rng.uniform() - 1.0 - self.noise_low);
                x1 += n1 * self.noise_low;
                x2 += n2 * self.noise_low;
            }

            self.part.signal[0][i] = x1;
            self.part.signal[1][i] = x2;
            self.env2.tick(&p.env2);
            self.env3.tick(&p.env3);
            self.part.env[i] = self.amp_env.tick(&p.amp_env);
        }
    }
}
