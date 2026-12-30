//! Writes what the browser needs to know of the synth, from the synth's own
//! tables: `tables data` the editor's module, `tables vectors` a list of
//! values as text for checking the editor's reading and writing of them.

use circuit_synth::params::{self, Unit, DEFAULT_CELLS, OSC_WAVES, PARAMS, SOURCES, TARGETS};
use circuit_synth::presets::{Preset, FACTORY, HEADER};

/// A JSON string.
fn quoted(s: &str) -> String {
    format!("\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\""))
}

fn list(items: impl IntoIterator<Item = String>) -> String {
    format!("[{}]", items.into_iter().collect::<Vec<_>>().join(","))
}

fn names(of: &[&str]) -> String {
    list(of.iter().map(|n| quoted(n)))
}

fn data() {
    println!("// Written by build.sh from circuit_synth's own tables; do not edit.");
    println!("export const HEADER = {};", quoted(HEADER));
    println!("/** Where the matrix's cells begin: cell(source, target) = MATRIX + source * TARGETS.length + target. */");
    println!("export const MATRIX = {};", params::MATRIX);
    println!("/** Where the macros begin, after the last cell. */");
    println!("export const MACROS = {};", params::MACROS);
    println!("export const SOURCES = {};", names(SOURCES));
    println!("export const TARGETS = {};", names(&TARGETS.iter().map(|t| t.0).collect::<Vec<_>>()));
    println!("/** The cells that are not zero by default: source, target, amount. */");
    println!("export const DEFAULT_CELLS = {};", list(DEFAULT_CELLS.iter().map(|c| format!("[{},{},{}]", c.0, c.1, c.2))));
    println!("export const OSC_WAVES = {};", list(OSC_WAVES.iter().map(|w| names(w))));
    println!("export const FILTER_MODES = {};", list((0..params::FILTER_TYPES.len()).map(|k| names(params::filter_modes(k)))));
    println!("/** The parameters that are not matrix cells; `target` is the matrix row each belongs to. */");
    println!("export const PARAMS = [");
    for p in PARAMS.iter().filter(|p| params::cell_of(p.id).is_none()) {
        let (unit, choices) = match p.unit {
            Unit::Choice(of) => ("Choice".to_string(), format!(",choices:{}", names(of))),
            other => (format!("{other:?}"), String::new()),
        };
        let row = params::target_of(p.id).map_or(String::new(), |t| format!(",target:{t}"));
        println!("  {{id:{},name:{},min:{},max:{},def:{},unit:{}{choices}{row}}},", p.id, quoted(p.name), p.min, p.max, p.default, quoted(&unit));
    }
    println!("];");
    println!("/** The factory presets: the values that differ from the defaults, by parameter id. */");
    println!("export const FACTORY = [");
    let init = Preset::init("");
    for f in FACTORY {
        let preset = f.preset();
        let values = (0..params::COUNT).filter(|&i| preset.values[i] != init.values[i]).map(|i| format!("{i}:{}", preset.values[i]));
        println!("  {{name:{},values:{{{}}}}},", quoted(f.name), values.collect::<Vec<_>>().join(","));
    }
    println!("];");
}

/// Lines of JSON: `[id, value, text]`, `["typed", id, text, was, value or null]`
/// and `["preset", text]`.
fn vectors() {
    // Every kind of parameter, and one cell.
    for p in PARAMS.iter().filter(|p| params::cell_of(p.id).is_none() || p.id == params::MATRIX) {
        for i in 0..=40 {
            let x = p.min + (p.max - p.min) * i as f64 / 40.0;
            let x = if p.stepped() { x.round() } else { x };
            println!("[{},{x},{}]", p.id, quoted(&p.text(x)));
        }
        for typed in ["5", "0.5", "-3", "250", "1,2 K", "3 S", "20ms", "30l", "-30", "f2", "70/30", "on", "square", "", "what", "+7", "2.5 kHz", "C", "-", "1e3"] {
            for was in [p.min, p.default, p.max] {
                let value = p.parse_typed(typed, was).map_or("null".to_string(), |v| v.to_string());
                println!("[\"typed\",{},{},{was},{value}]", p.id, quoted(typed));
            }
        }
    }
    for f in FACTORY {
        println!("[\"preset\",{}]", quoted(&f.preset().to_text()).replace('\n', "\\n"));
    }
}

fn main() {
    match std::env::args().nth(1).as_deref() {
        Some("data") => data(),
        Some("vectors") => vectors(),
        _ => eprintln!("usage: tables data | vectors"),
    }
}
