//! The parameter table. A parameter's `id` is its place in `PARAMS`: first
//! the synth's own controls, then one for each cell of the modulation
//! matrix (every source against every target), then the macros and later additions. Saved
//! patches and hosts' automation go by id, so new ones belong at the end.

use circuit_vco::filter;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Unit {
    /// A plain number, 0 to 1 or as its range says.
    Plain,
    Percent,
    /// 0 to 1, standing for 20 Hz to 20 kHz.
    Cutoff,
    /// 0 to 1, standing for 1 ms to 10 s.
    Time,
    /// 0 to 1, standing for 0.05 Hz to 30 Hz.
    Rate,
    Decibels,
    Cents,
    /// Whole numbers.
    Semitones,
    Octaves,
    Count,
    /// A modulation amount, -1 to 1, shown as a percentage.
    Amount,
    /// -1 to 1, shown as a percentage with its sign: a macro.
    Bipolar,
    /// 0 to 1: all to Filter 1, to all to Filter 2.
    Balance,
    /// -1 to 1: left to right.
    Pan,
    /// One of a list, numbered from 0.
    Choice(&'static [&'static str]),
    Switch,
}

pub struct Param {
    pub id: u32,
    pub name: &'static str,
    /// For hosts that show parameters in folders.
    pub group: &'static str,
    pub min: f64,
    pub max: f64,
    pub default: f64,
    pub unit: Unit,
}

impl Param {
    /// Whether it takes whole numbers only.
    pub fn stepped(&self) -> bool {
        matches!(self.unit, Unit::Semitones | Unit::Octaves | Unit::Count | Unit::Choice(_) | Unit::Switch)
    }

    /// The value as a person would read it.
    pub fn text(&self, value: f64) -> String {
        match self.unit {
            Unit::Plain => format!("{value:.2}"),
            Unit::Percent => format!("{:.0} %", 100.0 * value),
            Unit::Cutoff => {
                let hz = cutoff_hz(value);
                if hz < 1000.0 {
                    format!("{hz:.0} Hz")
                } else {
                    format!("{:.2} kHz", hz / 1000.0)
                }
            }
            Unit::Time => {
                let s = seconds(value);
                if s < 1.0 {
                    format!("{:.1} ms", 1000.0 * s)
                } else {
                    format!("{s:.2} s")
                }
            }
            Unit::Rate => format!("{:.2} Hz", rate_hz(value)),
            Unit::Decibels => format!("{value:+.1} dB"),
            Unit::Cents => format!("{value:+.0} ct"),
            Unit::Semitones => format!("{:+} st", value.round() as i64),
            Unit::Octaves => format!("{:+} oct", value.round() as i64),
            Unit::Count => format!("{}", value.round() as i64),
            Unit::Amount => {
                if value == 0.0 {
                    "-".to_string()
                } else {
                    format!("{:+.1} %", 100.0 * value)
                }
            }
            Unit::Bipolar => match (100.0 * value).round() as i64 {
                0 => "0 %".to_string(),
                percent => format!("{percent:+} %"),
            },
            Unit::Balance => {
                let to_2 = (100.0 * value).round() as i64;
                match to_2 {
                    0 => "F1".to_string(),
                    100 => "F2".to_string(),
                    _ => format!("{}/{}", 100 - to_2, to_2),
                }
            }
            Unit::Pan => {
                let pan = (100.0 * value).round() as i64;
                match pan {
                    0 => "C".to_string(),
                    p if p < 0 => format!("{}L", -p),
                    p => format!("{p}R"),
                }
            }
            Unit::Choice(names) => names[(value.round().max(0.0) as usize).min(names.len() - 1)].to_string(),
            Unit::Switch => if value >= 0.5 { "on" } else { "off" }.to_string(),
        }
    }

    /// The value a piece of text stands for, if it can be read: a name from
    /// a list, or a number in the unit `text` shows.
    pub fn parse(&self, text: &str) -> Option<f64> {
        let t = text.trim();
        if let Unit::Choice(names) = self.unit {
            if let Some(i) = names.iter().position(|n| n.eq_ignore_ascii_case(t)) {
                return Some(i as f64);
            }
        }
        if let Unit::Switch = self.unit {
            match t {
                "on" => return Some(1.0),
                "off" => return Some(0.0),
                _ => {}
            }
        }
        if matches!(self.unit, Unit::Amount) && t == "-" {
            return Some(0.0);
        }
        if let Unit::Balance = self.unit {
            // "F1", "F2", or the two shares as "70/30".
            match t.to_ascii_uppercase().as_str() {
                "F1" => return Some(0.0),
                "F2" => return Some(1.0),
                _ => {}
            }
            if let Some((_, to_2)) = t.split_once('/') {
                return Some((to_2.trim().parse::<f64>().ok()? / 100.0).clamp(0.0, 1.0));
            }
        }
        if let Unit::Pan = self.unit {
            // "C", "30L", "30R".
            let upper = t.to_ascii_uppercase();
            if upper == "C" {
                return Some(0.0);
            }
            if let Some(n) = upper.strip_suffix('L') {
                return Some((-n.trim().parse::<f64>().ok()? / 100.0).clamp(-1.0, 1.0));
            }
            if let Some(n) = upper.strip_suffix('R') {
                return Some((n.trim().parse::<f64>().ok()? / 100.0).clamp(-1.0, 1.0));
            }
        }
        let end = t.find(|c: char| !(c.is_ascii_digit() || c == '.' || c == '-' || c == '+')).unwrap_or(t.len());
        let number: f64 = t[..end].parse().ok()?;
        let rest = t[end..].trim();
        let value = match self.unit {
            Unit::Percent | Unit::Amount | Unit::Bipolar | Unit::Balance | Unit::Pan => number / 100.0,
            Unit::Cutoff => ((if rest.starts_with('k') { number * 1000.0 } else { number }) / 20.0).ln() / 1000f64.ln(),
            Unit::Time => ((if rest.starts_with("ms") { number / 1000.0 } else { number }) / 0.001).ln() / 10000f64.ln(),
            Unit::Rate => (number / 0.05).ln() / 600f64.ln(),
            _ => number,
        };
        // Zero or less has no logarithm: as low as it goes.
        let value = if value.is_nan() { self.min } else { value.clamp(self.min, self.max) };
        Some(if self.stepped() { value.round() } else { value })
    }

    /// As `parse`, for what a person types over a value of `was`: a bare
    /// number is in the unit that makes sense of it, or else the one that
    /// was on show.
    pub fn parse_typed(&self, text: &str, was: f64) -> Option<f64> {
        let t = text.trim().to_lowercase().replace(',', ".");
        let bare = t.parse::<f64>().ok().filter(|n| n.is_finite());
        match (self.unit, bare) {
            // 20 Hz to 20 kHz: below 20 it can only be kilohertz.
            (Unit::Cutoff, Some(n)) if n > 0.0 && n < 20.0 => self.parse(&format!("{t}k")),
            // 1 ms to 10 s: below 1 it can only be seconds, above 10 only milliseconds.
            (Unit::Time, Some(n)) if n > 10.0 || (n >= 1.0 && seconds(was) < 1.0) => self.parse(&format!("{t}ms")),
            _ => self.parse(&t),
        }
    }
}

pub fn cutoff_hz(value: f64) -> f64 {
    20.0 * 1000f64.powf(value)
}

pub fn seconds(value: f64) -> f64 {
    0.001 * 10000f64.powf(value)
}

pub fn rate_hz(value: f64) -> f64 {
    0.05 * 600f64.powf(value)
}

pub const OSC_MODELS: &[&str] = &["Minimoog", "Juno", "TB-303", "Wavefolder", "MSK 013"];
/// The outputs of each oscillator model, in the order `Wave` counts them.
pub const OSC_WAVES: [&[&str]; 5] = [
    &["sawtooth", "triangle", "rectangle"],
    &["ramp", "sub"],
    &["sawtooth", "square"],
    &["folded", "plain"],
    &["triangle", "square", "sine", "folded"],
];
#[cfg(feature = "gpl")]
pub const FILTER_TYPES: &[&str] = &["off", "ladder", "diode ladder", "korg 35", "ota cascade", "state variable", "juno"];
#[cfg(not(feature = "gpl"))]
pub const FILTER_TYPES: &[&str] = &["off", "ladder", "diode ladder", "korg 35", "ota cascade", "state variable"];

/// Name of output `wave` of oscillator model `model`.
pub fn wave_name(model: usize, wave: usize) -> &'static str {
    let waves = OSC_WAVES[model.min(OSC_WAVES.len() - 1)];
    waves[wave.min(waves.len() - 1)]
}

/// The responses of filter type `kind` (as `FILTER_TYPES` counts them, 0
/// being off), in the order `Mode` counts them.
pub fn filter_modes(kind: usize) -> &'static [&'static str] {
    if kind == 0 {
        return &["-"];
    }
    // The modes are a property of each filter; ask a small one of each.
    use std::sync::OnceLock;
    static MODES: OnceLock<Vec<&'static [&'static str]>> = OnceLock::new();
    let modes = MODES.get_or_init(|| filter::all(48000.0).iter().map(|(_, f)| f.modes()).collect());
    modes[(kind - 1).min(modes.len() - 1)]
}

/// Name of response `mode` of filter type `kind`.
pub fn filter_mode_name(kind: usize, mode: usize) -> &'static str {
    let m = filter_modes(kind);
    m[mode.min(m.len() - 1)]
}

macro_rules! params {
    ($( $name:ident = ($label:expr, $group:expr, $min:expr, $max:expr, $default:expr, $unit:expr); )*) => {
        params!(@count 0u32; $($name,)*);
        /// The parameters that are not cells of the modulation matrix.
        fn base() -> Vec<Param> {
            vec![
                $( Param { id: $name, name: $label, group: $group, min: $min, max: $max, default: $default, unit: $unit }, )*
            ]
        }
    };
    (@count $n:expr; $name:ident, $($rest:ident,)*) => {
        pub const $name: u32 = $n;
        params!(@count $n + 1; $($rest,)*);
    };
    (@count $n:expr;) => {
        /// Where the modulation matrix's cells begin.
        pub const MATRIX: u32 = $n;
    };
}

/// How an envelope's segments run.
pub const SLOPES: &[&str] = &["exponential", "linear"];
pub const LFO_SHAPES: &[&str] = &["sine", "triangle", "saw up", "saw down", "square", "random"];

params! {
    VOLUME = ("Volume", "Global", 0.0, 1.0, 0.5, Unit::Percent);
    VOICES = ("Voices", "Global", 1.0, 16.0, 6.0, Unit::Count);
    GLIDE = ("Glide", "Global", 0.0, 1.0, 0.0, Unit::Time);
    BEND_RANGE = ("Bend Range", "Global", 0.0, 24.0, 2.0, Unit::Semitones);
    SPREAD = ("Stereo Spread", "Global", 0.0, 1.0, 0.3, Unit::Percent);

    A_MODEL = ("Osc A Model", "Osc A", 0.0, 4.0, 0.0, Unit::Choice(OSC_MODELS));
    A_WAVE = ("Osc A Wave", "Osc A", 0.0, 3.0, 0.0, Unit::Count);
    A_OCTAVE = ("Osc A Octave", "Osc A", -3.0, 3.0, 0.0, Unit::Octaves);
    A_SEMI = ("Osc A Semitone", "Osc A", -12.0, 12.0, 0.0, Unit::Semitones);
    A_FINE = ("Osc A Fine", "Osc A", -100.0, 100.0, 0.0, Unit::Cents);
    A_DRIFT = ("Osc A Drift", "Osc A", 0.0, 1.0, 0.2, Unit::Percent);
    A_LEVEL = ("Osc A Level", "Osc A", 0.0, 1.0, 0.8, Unit::Percent);
    A_SHAPE = ("Osc A Shape", "Osc A", 0.0, 1.0, 0.0, Unit::Percent);
    A_ROUTE = ("Osc A F1/F2", "Osc A", 0.0, 1.0, 0.0, Unit::Balance);

    B_MODEL = ("Osc B Model", "Osc B", 0.0, 4.0, 0.0, Unit::Choice(OSC_MODELS));
    B_WAVE = ("Osc B Wave", "Osc B", 0.0, 3.0, 0.0, Unit::Count);
    B_OCTAVE = ("Osc B Octave", "Osc B", -3.0, 3.0, 0.0, Unit::Octaves);
    B_SEMI = ("Osc B Semitone", "Osc B", -12.0, 12.0, 0.0, Unit::Semitones);
    B_FINE = ("Osc B Fine", "Osc B", -100.0, 100.0, 7.0, Unit::Cents);
    B_DRIFT = ("Osc B Drift", "Osc B", 0.0, 1.0, 0.2, Unit::Percent);
    B_LEVEL = ("Osc B Level", "Osc B", 0.0, 1.0, 0.6, Unit::Percent);
    B_SHAPE = ("Osc B Shape", "Osc B", 0.0, 1.0, 0.0, Unit::Percent);
    B_ROUTE = ("Osc B F1/F2", "Osc B", 0.0, 1.0, 0.0, Unit::Balance);
    B_SYNC = ("Osc B Sync to A", "Osc B", 0.0, 1.0, 0.0, Unit::Switch);

    SUB_LEVEL = ("Sub Level", "Mixer", 0.0, 1.0, 0.0, Unit::Percent);
    SUB_OCTAVE = ("Sub Octaves Down", "Mixer", 1.0, 2.0, 1.0, Unit::Count);
    NOISE_LEVEL = ("Noise Level", "Mixer", 0.0, 1.0, 0.0, Unit::Percent);
    NOISE_COLOR = ("Noise Color", "Mixer", 0.0, 1.0, 1.0, Unit::Percent);
    NOISE_ROUTE = ("Noise F1/F2", "Mixer", 0.0, 1.0, 0.0, Unit::Balance);

    F1_TYPE = ("Filter 1 Type", "Filter 1", 0.0, (FILTER_TYPES.len() - 1) as f64, 1.0, Unit::Choice(FILTER_TYPES));
    F1_MODE = ("Filter 1 Mode", "Filter 1", 0.0, 7.0, 0.0, Unit::Count);
    F1_CUTOFF = ("Filter 1 Cutoff", "Filter 1", 0.0, 1.0, 0.6, Unit::Cutoff);
    F1_RESONANCE = ("Filter 1 Resonance", "Filter 1", 0.0, 1.0, 0.2, Unit::Percent);
    F1_DRIVE = ("Filter 1 Drive", "Filter 1", -12.0, 24.0, 0.0, Unit::Decibels);
    F1_TO_F2 = ("Filter 1 To F2", "Filter 1", 0.0, 1.0, 0.0, Unit::Percent);

    F2_TYPE = ("Filter 2 Type", "Filter 2", 0.0, (FILTER_TYPES.len() - 1) as f64, 0.0, Unit::Choice(FILTER_TYPES));
    F2_MODE = ("Filter 2 Mode", "Filter 2", 0.0, 7.0, 0.0, Unit::Count);
    F2_CUTOFF = ("Filter 2 Cutoff", "Filter 2", 0.0, 1.0, 0.6, Unit::Cutoff);
    F2_RESONANCE = ("Filter 2 Resonance", "Filter 2", 0.0, 1.0, 0.2, Unit::Percent);
    F2_DRIVE = ("Filter 2 Drive", "Filter 2", -12.0, 24.0, 0.0, Unit::Decibels);
    F2_FOLLOW = ("Filter 2 Follow", "Filter 2", 0.0, 1.0, 0.0, Unit::Switch);

    AMP1_LEVEL = ("Amp 1 Level", "Amp 1", 0.0, 1.0, 1.0, Unit::Percent);
    AMP1_PAN = ("Amp 1 Pan", "Amp 1", -1.0, 1.0, 0.0, Unit::Pan);
    AMP2_LEVEL = ("Amp 2 Level", "Amp 2", 0.0, 1.0, 1.0, Unit::Percent);
    AMP2_PAN = ("Amp 2 Pan", "Amp 2", -1.0, 1.0, 0.0, Unit::Pan);

    AENV_ATTACK = ("Amp Env Attack", "Amp Env", 0.0, 1.0, 0.1, Unit::Time);
    AENV_DECAY = ("Amp Env Decay", "Amp Env", 0.0, 1.0, 0.6, Unit::Time);
    AENV_SUSTAIN = ("Amp Env Sustain", "Amp Env", 0.0, 1.0, 0.8, Unit::Percent);
    AENV_RELEASE = ("Amp Env Release", "Amp Env", 0.0, 1.0, 0.55, Unit::Time);
    AENV_SLOPE = ("Amp Env Slope", "Amp Env", 0.0, 1.0, 0.0, Unit::Choice(SLOPES));

    ENV2_ATTACK = ("Env 2 Attack", "Env 2", 0.0, 1.0, 0.05, Unit::Time);
    ENV2_DECAY = ("Env 2 Decay", "Env 2", 0.0, 1.0, 0.6, Unit::Time);
    ENV2_SUSTAIN = ("Env 2 Sustain", "Env 2", 0.0, 1.0, 0.3, Unit::Percent);
    ENV2_RELEASE = ("Env 2 Release", "Env 2", 0.0, 1.0, 0.6, Unit::Time);
    ENV2_SLOPE = ("Env 2 Slope", "Env 2", 0.0, 1.0, 0.0, Unit::Choice(SLOPES));

    ENV3_ATTACK = ("Env 3 Attack", "Env 3", 0.0, 1.0, 0.05, Unit::Time);
    ENV3_DECAY = ("Env 3 Decay", "Env 3", 0.0, 1.0, 0.6, Unit::Time);
    ENV3_SUSTAIN = ("Env 3 Sustain", "Env 3", 0.0, 1.0, 0.0, Unit::Percent);
    ENV3_RELEASE = ("Env 3 Release", "Env 3", 0.0, 1.0, 0.6, Unit::Time);
    ENV3_SLOPE = ("Env 3 Slope", "Env 3", 0.0, 1.0, 0.0, Unit::Choice(SLOPES));

    LFO1_SHAPE = ("LFO 1 Shape", "LFO 1", 0.0, 5.0, 0.0, Unit::Choice(LFO_SHAPES));
    LFO1_RATE = ("LFO 1 Rate", "LFO 1", 0.0, 1.0, 0.75, Unit::Rate);
    LFO1_AMOUNT = ("LFO 1 Amount", "LFO 1", 0.0, 1.0, 0.0, Unit::Percent);
    LFO1_ATTACK = ("LFO 1 Attack", "LFO 1", 0.0, 1.0, 0.0, Unit::Time);
    LFO1_RETRIGGER = ("LFO 1 Retrigger", "LFO 1", 0.0, 1.0, 0.0, Unit::Switch);

    LFO2_SHAPE = ("LFO 2 Shape", "LFO 2", 0.0, 5.0, 1.0, Unit::Choice(LFO_SHAPES));
    LFO2_RATE = ("LFO 2 Rate", "LFO 2", 0.0, 1.0, 0.5, Unit::Rate);
    LFO2_AMOUNT = ("LFO 2 Amount", "LFO 2", 0.0, 1.0, 1.0, Unit::Percent);
    LFO2_ATTACK = ("LFO 2 Attack", "LFO 2", 0.0, 1.0, 0.0, Unit::Time);
    LFO2_RETRIGGER = ("LFO 2 Retrigger", "LFO 2", 0.0, 1.0, 1.0, Unit::Switch);
}

// ------------------------------------------------------ modulation matrix

/// What can modulate, in the order the matrix's columns run.
pub const SOURCES: &[&str] = &["Amp Env", "Env 2", "Env 3", "LFO 1", "LFO 2", "Velocity", "Key", "Bend", "Pressure", "Mod Wheel", "Random", "Slide", "Macro 1", "Macro 2", "Macro 3", "Macro 4", "Macro 5", "Macro 6"];
pub mod source {
    pub const AMP_ENV: usize = 0;
    pub const ENV2: usize = 1;
    pub const ENV3: usize = 2;
    pub const LFO1: usize = 3;
    pub const LFO2: usize = 4;
    pub const VELOCITY: usize = 5;
    pub const KEY: usize = 6;
    pub const BEND: usize = 7;
    pub const PRESSURE: usize = 8;
    pub const WHEEL: usize = 9;
    pub const RANDOM: usize = 10;
    /// A note's own timbre control (MPE slide, CLAP's brightness
    /// expression): -1 to 1, nothing at rest.
    pub const SLIDE: usize = 11;
    /// The first of the macros: knobs that do nothing but modulate, -1 to 1.
    pub const MACRO1: usize = 12;
    pub const COUNT: usize = MACRO1 + super::MACRO_COUNT;
}

/// What can be modulated, in the order the matrix's rows run, and what a
/// full amount (a cell at 100 % with its source at 1) does to each.
pub const TARGETS: &[(&str, &str)] = &[
    ("Pitch", "both oscillators, +/- 4 octaves, finer near zero"),
    ("Osc A Pitch", "+/- 4 octaves, finer near zero"),
    ("Osc A Shape", "the whole range"),
    ("Osc A Level", "the whole range"),
    ("Osc A F1/F2", "from one filter to the other"),
    ("Osc B Pitch", "+/- 4 octaves, finer near zero"),
    ("Osc B Shape", "the whole range"),
    ("Osc B Level", "the whole range"),
    ("Osc B F1/F2", "from one filter to the other"),
    ("Sub Level", "the whole range"),
    ("Noise Level", "the whole range"),
    ("Noise Color", "the whole range"),
    ("Noise F1/F2", "from one filter to the other"),
    ("Filter 1 Cutoff", "5 octaves"),
    ("Filter 1 Resonance", "the whole range"),
    ("Filter 1 Drive", "24 dB"),
    ("Filter 1 To F2", "the whole range"),
    ("Filter 2 Cutoff", "5 octaves"),
    ("Filter 2 Resonance", "the whole range"),
    ("Filter 2 Drive", "24 dB"),
    ("Amp 1 Level", "the whole range"),
    ("Amp 1 Pan", "hard left to hard right"),
    ("Amp 2 Level", "the whole range"),
    ("Amp 2 Pan", "hard left to hard right"),
    ("Voice Level", "down to silence"),
    ("LFO 1 Rate", "4 octaves"),
    ("LFO 1 Amount", "the whole range"),
    ("LFO 2 Rate", "4 octaves"),
    ("LFO 2 Amount", "the whole range"),
];
pub mod target {
    pub const PITCH: usize = 0;
    pub const A_PITCH: usize = 1;
    pub const A_SHAPE: usize = 2;
    pub const A_LEVEL: usize = 3;
    pub const A_ROUTE: usize = 4;
    pub const B_PITCH: usize = 5;
    pub const B_SHAPE: usize = 6;
    pub const B_LEVEL: usize = 7;
    pub const B_ROUTE: usize = 8;
    pub const SUB: usize = 9;
    pub const NOISE: usize = 10;
    pub const NOISE_COLOR: usize = 11;
    pub const NOISE_ROUTE: usize = 12;
    pub const F1_CUTOFF: usize = 13;
    pub const F1_RESONANCE: usize = 14;
    pub const F1_DRIVE: usize = 15;
    pub const F1_TO_F2: usize = 16;
    pub const F2_CUTOFF: usize = 17;
    pub const F2_RESONANCE: usize = 18;
    pub const F2_DRIVE: usize = 19;
    pub const AMP1_LEVEL: usize = 20;
    pub const AMP1_PAN: usize = 21;
    pub const AMP2_LEVEL: usize = 22;
    pub const AMP2_PAN: usize = 23;
    pub const VOICE_LEVEL: usize = 24;
    pub const LFO1_RATE: usize = 25;
    pub const LFO1_AMOUNT: usize = 26;
    pub const LFO2_RATE: usize = 27;
    pub const LFO2_AMOUNT: usize = 28;
    pub const COUNT: usize = 29;
}

/// The parameters a host can modulate one note at a time: those that each
/// voice works out for itself. (Any parameter that is not stepped can be
/// modulated for all notes together.)
pub const PER_NOTE: [u32; 37] = [
    A_SEMI, A_FINE, A_DRIFT, A_SHAPE, A_LEVEL, A_ROUTE,
    B_SEMI, B_FINE, B_DRIFT, B_SHAPE, B_LEVEL, B_ROUTE,
    SUB_LEVEL, NOISE_LEVEL, NOISE_COLOR, NOISE_ROUTE,
    F1_CUTOFF, F1_RESONANCE, F1_DRIVE, F1_TO_F2,
    F2_CUTOFF, F2_RESONANCE, F2_DRIVE,
    AMP1_LEVEL, AMP1_PAN, AMP2_LEVEL, AMP2_PAN,
    LFO1_RATE, LFO1_AMOUNT, LFO2_RATE, LFO2_AMOUNT,
    MACROS, MACROS + 1, MACROS + 2, MACROS + 3, MACROS + 4, MACROS + 5,
];

/// A parameter's place in `PER_NOTE`, if it is there.
pub const fn per_note_slot(id: u32) -> Option<usize> {
    let mut i = 0;
    while i < PER_NOTE.len() {
        if PER_NOTE[i] == id {
            return Some(i);
        }
        i += 1;
    }
    None
}

/// Whether a host may modulate this parameter at all.
pub fn modulatable(id: u32) -> bool {
    PARAMS.get(id as usize).is_some_and(|p| !p.stepped()) || per_note_slot(id).is_some()
}

/// The matrix target that a parameter is the resting value of, if any:
/// the row to show when that parameter is touched.
pub fn target_of(id: u32) -> Option<usize> {
    use target::*;
    Some(match id {
        A_OCTAVE | A_SEMI | A_FINE => A_PITCH,
        self::A_SHAPE => A_SHAPE,
        self::A_LEVEL => A_LEVEL,
        self::A_ROUTE => A_ROUTE,
        B_OCTAVE | B_SEMI | B_FINE => B_PITCH,
        self::B_SHAPE => B_SHAPE,
        self::B_LEVEL => B_LEVEL,
        self::B_ROUTE => B_ROUTE,
        SUB_LEVEL => SUB,
        NOISE_LEVEL => NOISE,
        self::NOISE_COLOR => NOISE_COLOR,
        self::NOISE_ROUTE => NOISE_ROUTE,
        self::F1_CUTOFF => F1_CUTOFF,
        self::F1_RESONANCE => F1_RESONANCE,
        self::F1_DRIVE => F1_DRIVE,
        self::F1_TO_F2 => F1_TO_F2,
        self::F2_CUTOFF => F2_CUTOFF,
        self::F2_RESONANCE => F2_RESONANCE,
        self::F2_DRIVE => F2_DRIVE,
        self::AMP1_LEVEL => AMP1_LEVEL,
        self::AMP1_PAN => AMP1_PAN,
        self::AMP2_LEVEL => AMP2_LEVEL,
        self::AMP2_PAN => AMP2_PAN,
        VOLUME => VOICE_LEVEL,
        BEND_RANGE | GLIDE => PITCH,
        self::LFO1_RATE => LFO1_RATE,
        self::LFO1_AMOUNT => LFO1_AMOUNT,
        self::LFO2_RATE => LFO2_RATE,
        self::LFO2_AMOUNT => LFO2_AMOUNT,
        _ => return None,
    })
}

/// How many macros there are, and the id of the first: they follow the
/// matrix's cells.
pub const MACRO_COUNT: usize = 6;
pub const MACROS: u32 = MATRIX + (source::COUNT * target::COUNT) as u32;

/// Whether a key played again while it sounds gets a voice of its own; if
/// not, the new note takes over the old one's.
pub const OVERLAP: u32 = MACROS + MACRO_COUNT as u32;

/// Parameters in all: the base table, one per cell of the matrix, the
/// macros, and what has been added since.
pub const COUNT: usize = OVERLAP as usize + 1;

/// Whether a control (not a cell) is one that modulates rather than one
/// the sound passes through: envelopes, LFOs and macros.
pub fn modulates(id: u32) -> bool {
    (AENV_ATTACK..MATRIX).contains(&id) || (MACROS..OVERLAP).contains(&id)
}

/// The id of the matrix cell that sends `source` to `target`.
pub const fn cell(source: usize, target: usize) -> u32 {
    MATRIX + (source * target::COUNT + target) as u32
}

/// The source and target of a matrix cell's id, if it is one.
pub fn cell_of(id: u32) -> Option<(usize, usize)> {
    let at = (id as usize).checked_sub(MATRIX as usize)?;
    (at < source::COUNT * target::COUNT).then(|| (at / target::COUNT, at % target::COUNT))
}

/// The cells that are not zero in a patch nobody has touched: the usual
/// wiring of a synth, here as ordinary matrix cells.
pub const DEFAULT_CELLS: &[(usize, usize, f64)] = &[
    (source::ENV2, target::F1_CUTOFF, 0.4),
    (source::KEY, target::F1_CUTOFF, 0.5),
    (source::KEY, target::F2_CUTOFF, 0.5),
    (source::VELOCITY, target::VOICE_LEVEL, 0.5),
    // Vibrato from the wheel: LFO 1 to pitch, its amount at zero until
    // the wheel raises it.
    (source::LFO1, target::PITCH, 0.08),
    (source::WHEEL, target::LFO1_AMOUNT, 1.0),
];

/// Every parameter. A parameter's `id` is its place here.
pub static PARAMS: std::sync::LazyLock<Vec<Param>> = std::sync::LazyLock::new(|| {
    let mut all = base();
    for (s, source) in SOURCES.iter().enumerate() {
        for (t, (target, _)) in TARGETS.iter().enumerate() {
            let default = DEFAULT_CELLS.iter().find(|c| c.0 == s && c.1 == t).map_or(0.0, |c| c.2);
            // Built once and kept for the life of the program.
            let name: &'static str = Box::leak(format!("{source} > {target}").into_boxed_str());
            let group: &'static str = Box::leak(format!("Matrix/{source}").into_boxed_str());
            all.push(Param { id: cell(s, t), name, group, min: -1.0, max: 1.0, default, unit: Unit::Amount });
        }
    }
    for i in 0..MACRO_COUNT {
        all.push(Param { id: MACROS + i as u32, name: SOURCES[source::MACRO1 + i], group: "Macros", min: -1.0, max: 1.0, default: 0.0, unit: Unit::Bipolar });
    }
    all.push(Param { id: OVERLAP, name: "Overlap", group: "Global", min: 0.0, max: 1.0, default: 0.0, unit: Unit::Switch });
    debug_assert_eq!(all.len(), COUNT);
    all
});
