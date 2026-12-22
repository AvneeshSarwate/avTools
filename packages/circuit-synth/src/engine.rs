//! The engine: parameters, voice allocation, the LFO, and the mix.

use crate::envelope::Rates;
use crate::params::{self, PARAMS};
use crate::params::{source, target};
use crate::voice::{Controls, FilterPatch, LfoPatch, OscPatch, Patch, Voice, CHUNK};
use circuit_vco::noise::Rng;

pub struct Engine {
    sample_rate: f64,
    values: [f64; params::COUNT],
    patch: Patch,
    /// Set when a parameter has changed since `patch` was worked out.
    stale: bool,
    voices: Vec<Voice>,
    /// Counts note starts.
    clock: u64,
    /// Pitch of the last note started, for glide.
    last_pitch: Option<f64>,
    /// Bend wheel (-1 to 1), mod wheel and pressure (0 to 1), sustain pedal.
    bend: f64,
    wheel: f64,
    pressure: f64,
    pedal: bool,
    /// The LFOs' phases and held random values, for voices whose LFOs are
    /// not started with each note.
    lfo_phase: [f64; 2],
    lfo_hold: [f64; 2],
    /// The bend wheel's pitch offset at the end of the last chunk, octaves.
    last_bend: f64,
    rng: Rng,
}

impl Engine {
    /// Builds everything: `max_voices` voices, each with every oscillator
    /// model and filter type. This takes a moment and allocates; nothing
    /// afterwards does.
    pub fn new(sample_rate: f64, max_voices: usize) -> Self {
        let mut values = [0.0; params::COUNT];
        for p in PARAMS.iter() {
            values[p.id as usize] = p.default;
        }
        let max_voices = max_voices.clamp(1, 64);
        let mut engine = Engine {
            sample_rate,
            values,
            patch: decode(&values, sample_rate),
            stale: false,
            voices: (0..max_voices).map(|i| Voice::new(sample_rate, 0x5EED + 977 * i as u64)).collect(),
            clock: 0,
            last_pitch: None,
            bend: 0.0,
            wheel: 0.0,
            pressure: 0.0,
            pedal: false,
            lfo_phase: [0.0; 2],
            lfo_hold: [0.0; 2],
            last_bend: 0.0,
            rng: Rng::new(99),
        };
        engine.set_pans();
        engine
    }

    pub fn sample_rate(&self) -> f64 {
        self.sample_rate
    }

    /// Sets a parameter by its id; the value is held to its range. Unknown
    /// ids are ignored.
    pub fn set_param(&mut self, id: u32, value: f64) {
        let Some(p) = PARAMS.get(id as usize) else { return };
        let mut v = value.clamp(p.min, p.max);
        if p.stepped() {
            v = v.round();
        }
        if self.values[id as usize] != v {
            self.values[id as usize] = v;
            self.stale = true;
        }
    }

    pub fn param(&self, id: u32) -> f64 {
        self.values.get(id as usize).copied().unwrap_or(0.0)
    }

    /// How many voices may sound at once: the Voices parameter, or as many
    /// as were built if that is fewer.
    fn polyphony(&self) -> usize {
        (self.values[params::VOICES as usize] as usize).clamp(1, self.voices.len())
    }

    fn set_pans(&mut self) {
        let spread = self.values[params::SPREAD as usize];
        let n = self.polyphony();
        for (i, v) in self.voices.iter_mut().enumerate() {
            // Alternating sides, further out for later voices.
            let side = if i % 2 == 0 { -1.0 } else { 1.0 };
            let reach = if n > 1 { 0.4 + 0.6 * (i / 2) as f64 / ((n - 1) / 2).max(1) as f64 } else { 0.0 };
            v.pan = (spread * side * reach).clamp(-1.0, 1.0);
        }
    }

    /// `key`: MIDI note number. `velocity`: 0 to 1.
    pub fn note_on(&mut self, key: u8, velocity: f64) {
        let n = self.polyphony();
        self.clock += 1;
        // The voice already on this key, else a resting one, else the
        // quietest of those let go, else the oldest.
        let voices = &self.voices[..n];
        let pick = voices
            .iter()
            .position(|v| v.active() && v.key == key)
            .or_else(|| voices.iter().position(|v| !v.active()))
            .or_else(|| {
                (0..n).filter(|&i| !voices[i].gate).min_by(|&a, &b| voices[a].amp_env.level.total_cmp(&voices[b].amp_env.level))
            })
            .unwrap_or_else(|| (0..n).min_by_key(|&i| voices[i].age).unwrap());
        let glide_on = self.values[params::GLIDE as usize] > 0.0;
        let from = if glide_on { self.last_pitch } else { None };
        self.voices[pick].start(key, velocity.clamp(0.0, 1.0), self.clock, from);
        self.last_pitch = Some((key as f64 - 60.0) / 12.0);
    }

    pub fn note_off(&mut self, key: u8) {
        for v in &mut self.voices {
            if v.gate && v.key == key && !v.sustained {
                if self.pedal {
                    v.sustained = true;
                } else {
                    v.release();
                }
            }
        }
    }

    /// Bend wheel, -1 to 1.
    pub fn pitch_bend(&mut self, value: f64) {
        self.bend = value.clamp(-1.0, 1.0);
    }

    /// Mod wheel, 0 to 1.
    pub fn mod_wheel(&mut self, value: f64) {
        self.wheel = value.clamp(0.0, 1.0);
    }

    /// Channel pressure (aftertouch), 0 to 1.
    pub fn pressure(&mut self, value: f64) {
        self.pressure = value.clamp(0.0, 1.0);
    }

    pub fn sustain_pedal(&mut self, down: bool) {
        self.pedal = down;
        if !down {
            for v in &mut self.voices {
                if v.sustained {
                    v.release();
                }
            }
        }
    }

    /// Lets every note go.
    pub fn all_notes_off(&mut self) {
        for v in &mut self.voices {
            v.release();
        }
    }

    /// Silences everything at once.
    pub fn reset(&mut self) {
        for v in &mut self.voices {
            v.kill();
        }
        self.last_pitch = None;
        self.bend = 0.0;
        self.wheel = 0.0;
        self.pressure = 0.0;
        self.pedal = false;
    }

    /// Voices sounding now.
    pub fn active_voices(&self) -> usize {
        self.voices.iter().filter(|v| v.active()).count()
    }

    /// Samples by which the output trails a note's start, near enough: the
    /// oscillators' band-limiting and one oversampled filter.
    pub fn latency(&self) -> usize {
        circuit_vco::render::LATENCY + 23
    }

    /// Fills both buffers (the same length) with the next samples.
    pub fn process(&mut self, left: &mut [f32], right: &mut [f32]) {
        if self.stale {
            self.stale = false;
            self.patch = decode(&self.values, self.sample_rate);
            self.set_pans();
            // Voices beyond a lowered voice count are let go.
            let n = self.polyphony();
            for v in &mut self.voices[n..] {
                if v.gate {
                    v.release();
                }
            }
        }
        let v = &self.values;
        let volume = v[params::VOLUME as usize].powi(2);
        let glide_seconds = if v[params::GLIDE as usize] > 0.0 { params::seconds(v[params::GLIDE as usize]) } else { 0.0 };
        let glide = if glide_seconds > 0.0 { 1.0 - (-4.6 / (glide_seconds * self.sample_rate)).exp() } else { 1.0 };
        let bend_range = v[params::BEND_RANGE as usize] / 12.0;

        let frames = left.len().min(right.len());
        let mut done = 0;
        while done < frames {
            let n = CHUNK.min(frames - done);
            for l in 0..2 {
                self.lfo_phase[l] += self.patch.lfo[l].rate_hz * n as f64 / self.sample_rate;
                if self.lfo_phase[l] >= 1.0 {
                    self.lfo_phase[l] -= self.lfo_phase[l].floor();
                    self.lfo_hold[l] = 2.0 * self.rng.uniform() - 1.0;
                }
            }
            let bend = self.bend * bend_range;
            let controls = Controls {
                bend_pitch: (self.last_bend, bend),
                bend: self.bend,
                wheel: self.wheel,
                pressure: self.pressure,
                lfo_phase: self.lfo_phase,
                lfo_hold: self.lfo_hold,
                glide,
                sample_rate: self.sample_rate,
            };
            self.last_bend = bend;

            let (mut l, mut r) = ([0.0f64; CHUNK], [0.0f64; CHUNK]);
            for voice in &mut self.voices {
                if voice.active() {
                    voice.render(&self.patch, &controls, &mut l[..n], &mut r[..n]);
                }
            }
            // Held to 12 dB over full scale, whatever the patch does; and
            // anything too small to hear is made exactly nothing, so that no
            // denormal numbers are handed on (they are slow to compute with).
            let finish = |x: f64| if x.abs() < 1e-12 { 0.0 } else { x.clamp(-4.0, 4.0) as f32 };
            for i in 0..n {
                left[done + i] = finish(volume * l[i]);
                right[done + i] = finish(volume * r[i]);
            }
            done += n;
        }
    }
}

/// Works the patch out from the parameter values.
fn decode(v: &[f64; params::COUNT], sample_rate: f64) -> Patch {
    let get = |id: u32| v[id as usize];
    let osc = |base: u32| {
        let model = get(base) as usize;
        OscPatch {
            model,
            wave: (get(base + 1) as usize).min(params::OSC_WAVES[model].len() - 1),
            transpose: get(base + 2) + get(base + 3) / 12.0 + get(base + 4) / 1200.0,
            level: get(base + 5),
            shape: get(base + 6),
            route: get(base + 7),
        }
    };
    let filter = |base: u32| FilterPatch {
        kind: get(base) as usize,
        mode: get(base + 1) as usize,
        cutoff: params::cutoff_hz(get(base + 2)).log2(),
        resonance: get(base + 3),
        drive_db: get(base + 4),
    };
    let env = |base: u32| {
        Rates::new(sample_rate, params::seconds(get(base)), params::seconds(get(base + 1)), get(base + 2), params::seconds(get(base + 3)))
    };
    let lfo = |base: u32| LfoPatch {
        shape: get(base) as usize,
        rate_hz: params::rate_hz(get(base + 1)),
        amount: get(base + 2),
        fade: 1.0 / (params::seconds(get(base + 3)) * sample_rate),
        retrigger: get(base + 4) >= 0.5,
    };
    let mut cells = [(0u8, 0u8, 0.0); source::COUNT * target::COUNT];
    let mut cell_count = 0;
    for s in 0..source::COUNT {
        for t in 0..target::COUNT {
            let amount = get(params::cell(s, t));
            if amount != 0.0 {
                cells[cell_count] = (s as u8, t as u8, amount);
                cell_count += 1;
            }
        }
    }
    Patch {
        osc: [osc(params::A_MODEL), osc(params::B_MODEL)],
        sync: get(params::B_SYNC) >= 0.5,
        sub_level: get(params::SUB_LEVEL),
        sub_octave: (get(params::SUB_OCTAVE) as usize).clamp(1, 2) - 1,
        noise: get(params::NOISE_LEVEL),
        noise_color: get(params::NOISE_COLOR),
        noise_route: get(params::NOISE_ROUTE),
        to_f2: get(params::F1_TO_F2),
        follow: get(params::F2_FOLLOW) >= 0.5,
        amp: [(get(params::AMP1_LEVEL), get(params::AMP1_PAN)), (get(params::AMP2_LEVEL), get(params::AMP2_PAN))],
        filter: [filter(params::F1_TYPE), filter(params::F2_TYPE)],
        amp_env: env(params::AENV_ATTACK),
        env2: env(params::ENV2_ATTACK),
        env3: env(params::ENV3_ATTACK),
        lfo: [lfo(params::LFO1_SHAPE), lfo(params::LFO2_SHAPE)],
        cells,
        cell_count,
    }
}
