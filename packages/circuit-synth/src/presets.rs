//! Presets: a patch as text, and a small factory set.
//!
//! A preset is a text file of `Parameter Name = value` lines, so that it
//! can be read, edited and compared by hand and survives the parameter
//! table being reordered:
//!
//! ```text
//! circuit-synth preset 1
//! preset = Mini Bass
//! Osc A Model = Minimoog
//! Filter 1 Cutoff = 0.38
//! ```
//!
//! Values are the parameters' own numbers (a cutoff is 0 to 1, not hertz),
//! except that a choice is written by name and a switch as on or off.
//! Parameters a file leaves out take their defaults; lines it does not
//! know are passed over, so files from a later version still load.

use crate::params::{self, Unit, PARAMS};
use crate::Engine;

pub const HEADER: &str = "circuit-synth preset 1";
/// The extension preset files carry.
pub const EXTENSION: &str = "cspreset";

#[derive(Clone, Debug, PartialEq)]
pub struct Preset {
    pub name: String,
    pub values: [f64; params::COUNT],
}

impl Preset {
    /// Every parameter at its default.
    pub fn init(name: &str) -> Self {
        let mut values = [0.0; params::COUNT];
        for p in PARAMS {
            values[p.id as usize] = p.default;
        }
        Preset { name: name.to_string(), values }
    }

    pub fn to_text(&self) -> String {
        let mut text = format!("{HEADER}\npreset = {}\n", self.name);
        for p in PARAMS {
            let v = self.values[p.id as usize];
            let shown = match p.unit {
                Unit::Choice(_) | Unit::Switch => p.text(v),
                _ if p.stepped() => format!("{}", v.round() as i64),
                _ => format!("{v}"),
            };
            text += &format!("{} = {}\n", p.name, shown);
        }
        text
    }

    pub fn from_text(text: &str) -> Result<Self, String> {
        let mut lines = text.lines();
        if lines.next().map(str::trim) != Some(HEADER) {
            return Err("not a circuit-synth preset".to_string());
        }
        let mut preset = Preset::init("unnamed");
        for line in lines {
            let Some((key, value)) = line.split_once('=') else { continue };
            let (key, value) = (key.trim(), value.trim());
            if key == "preset" {
                preset.name = value.to_string();
                continue;
            }
            let Some(p) = PARAMS.iter().find(|p| p.name == key) else { continue };
            let number = match p.unit {
                Unit::Choice(names) => names.iter().position(|n| n.eq_ignore_ascii_case(value)).map(|i| i as f64).or_else(|| value.parse().ok()),
                Unit::Switch => match value {
                    "on" => Some(1.0),
                    "off" => Some(0.0),
                    other => other.parse().ok(),
                },
                _ => value.parse().ok(),
            };
            let Some(number) = number else { return Err(format!("cannot read \"{value}\" for {key}")) };
            if !number.is_finite() {
                return Err(format!("{key} is not a number"));
            }
            preset.values[p.id as usize] = number.clamp(p.min, p.max);
        }
        Ok(preset)
    }
}

impl Engine {
    /// The patch as it stands, as a preset.
    pub fn preset(&self, name: &str) -> Preset {
        let mut preset = Preset::init(name);
        for p in PARAMS {
            preset.values[p.id as usize] = self.param(p.id);
        }
        preset
    }

    /// Sets every parameter from a preset. Notes that are sounding carry on
    /// into the new patch.
    pub fn load(&mut self, preset: &Preset) {
        for p in PARAMS {
            self.set_param(p.id, preset.values[p.id as usize]);
        }
    }
}

/// A factory preset: its name, what kind of sound it is, and the
/// parameters that differ from their defaults.
pub struct Factory {
    pub name: &'static str,
    pub kind: &'static str,
    pub settings: &'static [(u32, f64)],
}

impl Factory {
    pub fn preset(&self) -> Preset {
        let mut preset = Preset::init(self.name);
        for &(id, value) in self.settings {
            let p = &PARAMS[id as usize];
            preset.values[id as usize] = value.clamp(p.min, p.max);
        }
        preset
    }
}

/// The Juno filter where it is built in, the OTA cascade where it is not.
const JUNO_FILTER: f64 = if cfg!(feature = "gpl") { 6.0 } else { 4.0 };

use params::*;

/// The factory presets. They were written from what each setting does, not
/// tuned by ear: starting points, to be adjusted.
pub static FACTORY: &[Factory] = &[
    Factory { name: "Init", kind: "lead", settings: &[] },
    Factory {
        name: "Mini Bass",
        kind: "bass",
        settings: &[
            (VOLUME, 0.67),
            (B_WAVE, 2.0), (B_OCTAVE, -1.0), (B_FINE, 3.0), (B_LEVEL, 0.7),
            (F1_TYPE, 1.0), (F1_CUTOFF, 0.36), (F1_RESONANCE, 0.3), (F1_DRIVE, 6.0), (F1_ENV, 0.5), (F1_KEYTRACK, 0.3),
            (FENV_ATTACK, 0.0), (FENV_DECAY, 0.5), (FENV_SUSTAIN, 0.15), (FENV_RELEASE, 0.4),
            (AENV_ATTACK, 0.02), (AENV_DECAY, 0.55), (AENV_SUSTAIN, 0.7), (AENV_RELEASE, 0.35),
            (SPREAD, 0.0),
        ],
    },
    Factory {
        name: "Juno Strings",
        kind: "pad",
        settings: &[
            (VOLUME, 0.58),
            (A_MODEL, 1.0), (A_LEVEL, 0.7), (B_MODEL, 1.0), (B_FINE, 9.0), (B_LEVEL, 0.6), (SUB_LEVEL, 0.25),
            (F1_TYPE, JUNO_FILTER), (F1_CUTOFF, 0.6), (F1_RESONANCE, 0.15), (F1_ENV, 0.15), (F1_LFO, 0.05),
            (FENV_ATTACK, 0.5), (FENV_DECAY, 0.7), (FENV_SUSTAIN, 0.7), (FENV_RELEASE, 0.7),
            (AENV_ATTACK, 0.55), (AENV_DECAY, 0.7), (AENV_SUSTAIN, 0.9), (AENV_RELEASE, 0.72),
            (LFO_RATE, 0.55), (LFO_PITCH, 0.04), (SPREAD, 0.8), (VOICES, 8.0),
        ],
    },
    Factory {
        name: "Acid Line",
        kind: "bass",
        settings: &[
            (VOLUME, 0.85),
            (A_MODEL, 2.0), (A_OCTAVE, -1.0), (B_LEVEL, 0.0),
            (F1_TYPE, 2.0), (F1_CUTOFF, 0.5), (F1_RESONANCE, 0.9), (F1_DRIVE, 6.0), (F1_ENV, 0.55), (F1_KEYTRACK, 0.0),
            (FENV_ATTACK, 0.0), (FENV_DECAY, 0.52), (FENV_SUSTAIN, 0.0), (FENV_RELEASE, 0.4),
            (AENV_ATTACK, 0.0), (AENV_DECAY, 0.6), (AENV_SUSTAIN, 1.0), (AENV_RELEASE, 0.3),
            (VOICES, 1.0), (GLIDE, 0.45), (SPREAD, 0.0),
        ],
    },
    Factory {
        name: "Sync Lead",
        kind: "lead",
        settings: &[
            (VOLUME, 0.7),
            (A_LEVEL, 0.25), (B_SYNC, 1.0), (B_OCTAVE, 1.0), (B_SEMI, 5.0), (B_FINE, 0.0), (B_LEVEL, 0.85),
            (F1_TYPE, 3.0), (F1_CUTOFF, 0.72), (F1_RESONANCE, 0.3), (F1_ENV, 0.25),
            (AENV_ATTACK, 0.05), (AENV_SUSTAIN, 0.9), (AENV_RELEASE, 0.45),
            (VOICES, 2.0), (GLIDE, 0.42), (WHEEL_PITCH, 0.5), (SPREAD, 0.0),
        ],
    },
    Factory {
        name: "West Coast Pluck",
        kind: "pluck",
        settings: &[
            (VOLUME, 0.85),
            (A_MODEL, 3.0), (A_SHAPE, 0.45), (A_LEVEL, 0.9), (B_LEVEL, 0.0),
            (F1_TYPE, 5.0), (F1_CUTOFF, 0.55), (F1_RESONANCE, 0.2), (F1_ENV, 0.6), (F1_KEYTRACK, 0.7),
            (FENV_ATTACK, 0.0), (FENV_DECAY, 0.58), (FENV_SUSTAIN, 0.0), (FENV_RELEASE, 0.55),
            (AENV_ATTACK, 0.0), (AENV_DECAY, 0.68), (AENV_SUSTAIN, 0.0), (AENV_RELEASE, 0.6),
            (SPREAD, 0.6), (VOICES, 8.0),
        ],
    },
    Factory {
        name: "Folded Pad",
        kind: "pad",
        settings: &[
            (VOLUME, 0.68),
            (A_MODEL, 4.0), (A_WAVE, 3.0), (A_SHAPE, 0.4), (A_LEVEL, 0.7),
            (B_MODEL, 4.0), (B_WAVE, 2.0), (B_SHAPE, 0.1), (B_OCTAVE, 1.0), (B_FINE, -6.0), (B_LEVEL, 0.3),
            (F1_TYPE, 5.0), (F1_MODE, 4.0), (F1_CUTOFF, 0.66), (F1_RESONANCE, 0.25), (F1_ENV, 0.2), (F1_LFO, 0.1),
            (FENV_ATTACK, 0.6), (FENV_DECAY, 0.75), (FENV_SUSTAIN, 0.6), (FENV_RELEASE, 0.72),
            (AENV_ATTACK, 0.6), (AENV_DECAY, 0.7), (AENV_SUSTAIN, 0.9), (AENV_RELEASE, 0.75),
            (LFO_RATE, 0.35), (SPREAD, 0.7), (VOICES, 8.0),
        ],
    },
    Factory {
        name: "MS Scream",
        kind: "lead",
        settings: &[
            (VOLUME, 0.85),
            (B_WAVE, 2.0), (B_OCTAVE, -1.0), (B_FINE, 0.0), (B_LEVEL, 0.6),
            (F1_TYPE, 3.0), (F1_MODE, 0.0), (F1_CUTOFF, 0.45), (F1_RESONANCE, 0.85), (F1_DRIVE, 12.0), (F1_ENV, 0.6),
            (F2_TYPE, 3.0), (F2_MODE, 1.0), (F2_CUTOFF, 0.2), (F2_RESONANCE, 0.5), (ROUTING, 0.0),
            (FENV_ATTACK, 0.05), (FENV_DECAY, 0.65), (FENV_SUSTAIN, 0.25), (FENV_RELEASE, 0.5),
            (VOICES, 4.0), (SPREAD, 0.2),
        ],
    },
    Factory {
        name: "Sub Organ",
        kind: "keys",
        settings: &[
            (VOLUME, 0.48),
            (A_MODEL, 1.0), (A_LEVEL, 0.5), (SUB_LEVEL, 0.7),
            (B_MODEL, 2.0), (B_WAVE, 1.0), (B_OCTAVE, 1.0), (B_FINE, 0.0), (B_LEVEL, 0.3),
            (F1_TYPE, 4.0), (F1_MODE, 2.0), (F1_CUTOFF, 0.7), (F1_RESONANCE, 0.1), (F1_ENV, 0.0),
            (AENV_ATTACK, 0.05), (AENV_DECAY, 0.5), (AENV_SUSTAIN, 1.0), (AENV_RELEASE, 0.3),
            (LFO_RATE, 0.78), (LFO_PITCH, 0.02), (SPREAD, 0.4), (VOICES, 8.0),
        ],
    },
];
