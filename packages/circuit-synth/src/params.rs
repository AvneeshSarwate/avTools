//! The parameter table. A parameter's `id` is its place in `PARAMS`: first
//! the synth's own controls, then one for each cell of the modulation
//! matrix (every source against every target).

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
        let end = t.find(|c: char| !(c.is_ascii_digit() || c == '.' || c == '-' || c == '+')).unwrap_or(t.len());
        let number: f64 = t[..end].parse().ok()?;
        let rest = t[end..].trim();
        let value = match self.unit {
            Unit::Percent | Unit::Amount => number / 100.0,
            Unit::Cutoff => ((if rest.starts_with('k') { number * 1000.0 } else { number }) / 20.0).ln() / 1000f64.ln(),
            Unit::Time => ((if rest.starts_with("ms") { number / 1000.0 } else { number }) / 0.001).ln() / 10000f64.ln(),
            Unit::Rate => (number / 0.05).ln() / 600f64.ln(),
            _ => number,
        };
        Some(value.clamp(self.min, self.max))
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

pub const LFO_SHAPES: &[&str] = &["sine", "triangle", "saw up", "saw down", "square", "random"];
pub const ROUTINGS: &[&str] = &["serial", "parallel"];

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
    A_LEVEL = ("Osc A Level", "Osc A", 0.0, 1.0, 0.8, Unit::Percent);
    A_SHAPE = ("Osc A Shape", "Osc A", 0.0, 1.0, 0.0, Unit::Percent);

    B_MODEL = ("Osc B Model", "Osc B", 0.0, 4.0, 0.0, Unit::Choice(OSC_MODELS));
    B_WAVE = ("Osc B Wave", "Osc B", 0.0, 3.0, 0.0, Unit::Count);
    B_OCTAVE = ("Osc B Octave", "Osc B", -3.0, 3.0, 0.0, Unit::Octaves);
    B_SEMI = ("Osc B Semitone", "Osc B", -12.0, 12.0, 0.0, Unit::Semitones);
    B_FINE = ("Osc B Fine", "Osc B", -100.0, 100.0, 7.0, Unit::Cents);
    B_LEVEL = ("Osc B Level", "Osc B", 0.0, 1.0, 0.6, Unit::Percent);
    B_SHAPE = ("Osc B Shape", "Osc B", 0.0, 1.0, 0.0, Unit::Percent);
    B_SYNC = ("Osc B Sync to A", "Osc B", 0.0, 1.0, 0.0, Unit::Switch);

    SUB_LEVEL = ("Sub Level", "Mixer", 0.0, 1.0, 0.0, Unit::Percent);
    SUB_OCTAVE = ("Sub Octaves Down", "Mixer", 1.0, 2.0, 1.0, Unit::Count);
    NOISE_LEVEL = ("Noise Level", "Mixer", 0.0, 1.0, 0.0, Unit::Percent);

    F1_TYPE = ("Filter 1 Type", "Filter 1", 0.0, (FILTER_TYPES.len() - 1) as f64, 1.0, Unit::Choice(FILTER_TYPES));
    F1_MODE = ("Filter 1 Mode", "Filter 1", 0.0, 7.0, 0.0, Unit::Count);
    F1_CUTOFF = ("Filter 1 Cutoff", "Filter 1", 0.0, 1.0, 0.6, Unit::Cutoff);
    F1_RESONANCE = ("Filter 1 Resonance", "Filter 1", 0.0, 1.0, 0.2, Unit::Percent);
    F1_DRIVE = ("Filter 1 Drive", "Filter 1", -12.0, 24.0, 0.0, Unit::Decibels);

    F2_TYPE = ("Filter 2 Type", "Filter 2", 0.0, (FILTER_TYPES.len() - 1) as f64, 0.0, Unit::Choice(FILTER_TYPES));
    F2_MODE = ("Filter 2 Mode", "Filter 2", 0.0, 7.0, 0.0, Unit::Count);
    F2_CUTOFF = ("Filter 2 Cutoff", "Filter 2", 0.0, 1.0, 0.6, Unit::Cutoff);
    F2_RESONANCE = ("Filter 2 Resonance", "Filter 2", 0.0, 1.0, 0.2, Unit::Percent);
    F2_DRIVE = ("Filter 2 Drive", "Filter 2", -12.0, 24.0, 0.0, Unit::Decibels);

    ROUTING = ("Filter Routing", "Filter 2", 0.0, 1.0, 0.0, Unit::Choice(ROUTINGS));

    AENV_ATTACK = ("Amp Env Attack", "Amp Env", 0.0, 1.0, 0.1, Unit::Time);
    AENV_DECAY = ("Amp Env Decay", "Amp Env", 0.0, 1.0, 0.6, Unit::Time);
    AENV_SUSTAIN = ("Amp Env Sustain", "Amp Env", 0.0, 1.0, 0.8, Unit::Percent);
    AENV_RELEASE = ("Amp Env Release", "Amp Env", 0.0, 1.0, 0.55, Unit::Time);

    ENV2_ATTACK = ("Env 2 Attack", "Env 2", 0.0, 1.0, 0.05, Unit::Time);
    ENV2_DECAY = ("Env 2 Decay", "Env 2", 0.0, 1.0, 0.6, Unit::Time);
    ENV2_SUSTAIN = ("Env 2 Sustain", "Env 2", 0.0, 1.0, 0.3, Unit::Percent);
    ENV2_RELEASE = ("Env 2 Release", "Env 2", 0.0, 1.0, 0.6, Unit::Time);

    ENV3_ATTACK = ("Env 3 Attack", "Env 3", 0.0, 1.0, 0.05, Unit::Time);
    ENV3_DECAY = ("Env 3 Decay", "Env 3", 0.0, 1.0, 0.6, Unit::Time);
    ENV3_SUSTAIN = ("Env 3 Sustain", "Env 3", 0.0, 1.0, 0.0, Unit::Percent);
    ENV3_RELEASE = ("Env 3 Release", "Env 3", 0.0, 1.0, 0.6, Unit::Time);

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
pub const SOURCES: &[&str] = &["Amp Env", "Env 2", "Env 3", "LFO 1", "LFO 2", "Velocity", "Key", "Bend", "Pressure", "Mod Wheel", "Random"];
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
    pub const COUNT: usize = 11;
}

/// What can be modulated, in the order the matrix's rows run, and what a
/// full amount (a cell at 100 % with its source at 1) does to each.
pub const TARGETS: &[(&str, &str)] = &[
    ("Osc A Pitch", "+/- 4 octaves, finer near zero"),
    ("Osc A Shape", "the whole range"),
    ("Osc A Level", "the whole range"),
    ("Osc B Pitch", "+/- 4 octaves, finer near zero"),
    ("Osc B Shape", "the whole range"),
    ("Osc B Level", "the whole range"),
    ("Sub Level", "the whole range"),
    ("Noise Level", "the whole range"),
    ("Filter 1 Cutoff", "5 octaves"),
    ("Filter 1 Resonance", "the whole range"),
    ("Filter 1 Drive", "24 dB"),
    ("Filter 2 Cutoff", "5 octaves"),
    ("Filter 2 Resonance", "the whole range"),
    ("Filter 2 Drive", "24 dB"),
    ("Amp Level", "down to silence"),
    ("Pan", "hard left to hard right"),
    ("LFO 1 Rate", "4 octaves"),
    ("LFO 1 Amount", "the whole range"),
    ("LFO 2 Rate", "4 octaves"),
    ("LFO 2 Amount", "the whole range"),
];
pub mod target {
    pub const A_PITCH: usize = 0;
    pub const A_SHAPE: usize = 1;
    pub const A_LEVEL: usize = 2;
    pub const B_PITCH: usize = 3;
    pub const B_SHAPE: usize = 4;
    pub const B_LEVEL: usize = 5;
    pub const SUB: usize = 6;
    pub const NOISE: usize = 7;
    pub const F1_CUTOFF: usize = 8;
    pub const F1_RESONANCE: usize = 9;
    pub const F1_DRIVE: usize = 10;
    pub const F2_CUTOFF: usize = 11;
    pub const F2_RESONANCE: usize = 12;
    pub const F2_DRIVE: usize = 13;
    pub const AMP: usize = 14;
    pub const PAN: usize = 15;
    pub const LFO1_RATE: usize = 16;
    pub const LFO1_AMOUNT: usize = 17;
    pub const LFO2_RATE: usize = 18;
    pub const LFO2_AMOUNT: usize = 19;
    pub const COUNT: usize = 20;
}

/// Parameters in all: the base table and one per cell of the matrix.
pub const COUNT: usize = MATRIX as usize + source::COUNT * target::COUNT;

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
    (source::VELOCITY, target::AMP, 0.5),
    // Vibrato from the wheel: LFO 1 to both pitches, its amount at zero
    // until the wheel raises it.
    (source::LFO1, target::A_PITCH, 0.08),
    (source::LFO1, target::B_PITCH, 0.08),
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
    debug_assert_eq!(all.len(), COUNT);
    all
});
