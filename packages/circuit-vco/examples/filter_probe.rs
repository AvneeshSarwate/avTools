//! Runs one of the filters over samples from standard input (raw 64-bit
//! floats, native byte order) and writes the result the same way, so a
//! script can measure it or set it beside another implementation.
//!
//! cargo run --release --example filter_probe -- NAME MODE CUTOFF_HZ RESONANCE DRIVE [SAMPLE_RATE [SWEEP_TO_HZ SWEEP_SECONDS]]
//!
//! With a sweep, the cutoff goes from CUTOFF_HZ up to SWEEP_TO_HZ and back
//! over SWEEP_SECONDS.
//!
//! NAME is one of the names `filter::all` gives ("ota cascade", ...); MODE
//! one of that filter's modes ("lp24", ...).

use circuit_vco::filter;
use std::io::{Read, Write};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.len() < 6 {
        eprintln!("usage: filter_probe NAME MODE CUTOFF_HZ RESONANCE DRIVE [SAMPLE_RATE]");
        std::process::exit(2);
    }
    let number = |i: usize| args[i].parse::<f64>().expect("a number");
    let rate = if args.len() > 6 { number(6) } else { 48000.0 };
    let (_, mut f) = filter::all(rate).into_iter().find(|(name, _)| *name == args[1]).expect("no filter of that name");
    let mode = f.modes().iter().position(|m| *m == args[2]).expect("no such mode");
    f.set_mode(mode);
    f.set(number(3), number(4), number(5));
    let mut bytes = Vec::new();
    std::io::stdin().read_to_end(&mut bytes).unwrap();
    let mut out = Vec::with_capacity(bytes.len());
    let sweep = if args.len() > 8 { Some((number(7), number(8))) } else { None };
    for (i, chunk) in bytes.chunks_exact(8).enumerate() {
        if let Some((to, seconds)) = sweep {
            let u = (std::f64::consts::PI * i as f64 / (seconds * rate)).sin();
            f.set(number(3) * (to / number(3)).powf(u * u), number(4), number(5));
        }
        let x = f64::from_ne_bytes(chunk.try_into().unwrap());
        out.extend_from_slice(&f.tick(x).to_ne_bytes());
    }
    std::io::stdout().write_all(&out).unwrap();
}
