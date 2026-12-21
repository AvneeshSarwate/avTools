//! The engine: parameters, voice allocation, the LFO, and the mix.

use crate::envelope::Rates;
use crate::params::{self, PARAMS};
use crate::voice::{FilterPatch, OscPatch, Patch, Voice, CHUNK};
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
    /// Bend wheel (-1 to 1), mod wheel (0 to 1), sustain pedal.
    bend: f64,
    wheel: f64,
    pedal: bool,
    lfo_phase: f64,
    lfo_random: f64,
    /// Pitch offset at the end of the last chunk, octaves.
    last_offset: f64,
    rng: Rng,
}

impl Engine {
    /// Builds everything: `max_voices` voices, each with every oscillator
    /// model and filter type. This takes a moment and allocates; nothing
    /// afterwards does.
    pub fn new(sample_rate: f64, max_voices: usize) -> Self {
        let mut values = [0.0; params::COUNT];
        for p in PARAMS {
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
            pedal: false,
            lfo_phase: 0.0,
            lfo_random: 0.0,
            last_offset: 0.0,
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
        let lfo_rate = params::rate_hz(v[params::LFO_RATE as usize]);
        let lfo_shape = v[params::LFO_SHAPE as usize] as usize;
        // Vibrato depth: up to an octave from the knob, up to a semitone
        // more from the wheel.
        let vibrato = v[params::LFO_PITCH as usize].powi(2) + self.wheel * v[params::WHEEL_PITCH as usize] / 12.0;

        let frames = left.len().min(right.len());
        let mut done = 0;
        while done < frames {
            let n = CHUNK.min(frames - done);
            self.lfo_phase += lfo_rate * n as f64 / self.sample_rate;
            if self.lfo_phase >= 1.0 {
                self.lfo_phase -= self.lfo_phase.floor();
                self.lfo_random = 2.0 * self.rng.uniform() - 1.0;
            }
            let ph = self.lfo_phase;
            let lfo = match lfo_shape {
                0 => (2.0 * std::f64::consts::PI * ph).sin(),
                1 => 1.0 - 4.0 * (ph - 0.5).abs(),
                2 => {
                    if ph < 0.5 {
                        1.0
                    } else {
                        -1.0
                    }
                }
                _ => self.lfo_random,
            };
            let offset = self.bend * bend_range + lfo * vibrato;
            let bend = (self.last_offset, offset);
            self.last_offset = offset;

            let (mut l, mut r) = ([0.0f64; CHUNK], [0.0f64; CHUNK]);
            for voice in &mut self.voices {
                if voice.active() {
                    voice.render(&self.patch, bend, lfo, glide, &mut l[..n], &mut r[..n]);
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
        }
    };
    let filter = |base: u32| FilterPatch {
        kind: get(base) as usize,
        mode: get(base + 1) as usize,
        cutoff: params::cutoff_hz(get(base + 2)).log2(),
        resonance: get(base + 3),
        drive: 10f64.powf(get(base + 4) / 20.0),
        make_up: 10f64.powf(-0.5 * get(base + 4) / 20.0),
        envelope: 5.0 * get(base + 5),
        key_track: get(base + 6),
        lfo: 3.0 * get(base + 7),
    };
    let env = |base: u32| {
        Rates::new(sample_rate, params::seconds(get(base)), params::seconds(get(base + 1)), get(base + 2), params::seconds(get(base + 3)))
    };
    Patch {
        osc: [osc(params::A_MODEL), osc(params::B_MODEL)],
        sync: get(params::B_SYNC) >= 0.5,
        sub_level: get(params::SUB_LEVEL),
        sub_octave: (get(params::SUB_OCTAVE) as usize).clamp(1, 2) - 1,
        noise: get(params::NOISE_LEVEL),
        filter: [filter(params::F1_TYPE), filter(params::F2_TYPE)],
        parallel: get(params::ROUTING) >= 0.5,
        filter_env: env(params::FENV_ATTACK),
        amp_env: env(params::AENV_ATTACK),
        velocity: get(params::VELOCITY),
    }
}
