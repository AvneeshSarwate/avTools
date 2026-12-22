//! What the engine costs: `cargo run --release --example bench`.
//!
//! For each patch it holds a chord and reports the share of one core used
//! at 48 kHz, and the slowest single block of 64 samples against the
//! 1.33 ms that block lasts: audio breaks up when a block takes longer than
//! it lasts, whatever the average.

use circuit_synth::params::{self, PARAMS};
use circuit_synth::Engine;
use std::time::Instant;

const FS: f64 = 48000.0;

fn measure(e: &mut Engine, voices: usize) -> (f64, f64) {
    e.reset();
    e.set_param(params::VOICES, voices as f64);
    for i in 0..voices {
        e.note_on(36 + ((i * 7) % 48) as u8, 0.8);
    }
    let (mut l, mut r) = ([0.0f32; 64], [0.0f32; 64]);
    for _ in 0..200 {
        e.process(&mut l, &mut r);
    }
    let blocks = (4.0 * FS / 64.0) as usize;
    let (mut total, mut worst) = (0.0f64, 0.0f64);
    for _ in 0..blocks {
        let start = Instant::now();
        e.process(&mut l, &mut r);
        let took = start.elapsed().as_secs_f64();
        total += took;
        worst = worst.max(took);
    }
    let block = 64.0 / FS;
    (100.0 * total / (blocks as f64 * block), 100.0 * worst / block)
}

fn main() {
    let start = Instant::now();
    let mut e = Engine::new(FS, 16);
    println!("Building the engine with 16 voices took {:.2} s.", start.elapsed().as_secs_f64());
    println!("Share of one core at {FS} Hz, and the slowest 64-sample block as a share of the time it lasts:");

    let row = |e: &mut Engine, name: &str| {
        let mut line = format!("{name:44}");
        for voices in [1, 4, 8, 16] {
            let (mean, worst) = measure(e, voices);
            line += &format!(" | {voices:2} voices {mean:5.1} % (worst {worst:5.1} %)");
        }
        println!("{line}");
    };
    let defaults = |e: &mut Engine| {
        for p in PARAMS.iter() {
            e.set_param(p.id, p.default);
        }
    };

    defaults(&mut e);
    row(&mut e, "default (two Minimoog saws, ladder)");
    for (model, name) in params::OSC_MODELS.iter().enumerate() {
        defaults(&mut e);
        e.set_param(params::A_MODEL, model as f64);
        e.set_param(params::B_LEVEL, 0.0);
        e.set_param(params::F1_TYPE, 0.0);
        row(&mut e, &format!("one {name} oscillator, no filter"));
    }
    for (kind, name) in params::FILTER_TYPES.iter().enumerate().skip(1) {
        defaults(&mut e);
        e.set_param(params::A_MODEL, 1.0);
        e.set_param(params::B_LEVEL, 0.0);
        e.set_param(params::F1_TYPE, kind as f64);
        row(&mut e, &format!("one Juno oscillator, {name} filter"));
    }
    defaults(&mut e);
    e.set_param(params::A_MODEL, 2.0);
    e.set_param(params::B_MODEL, 2.0);
    e.set_param(params::SUB_LEVEL, 0.5);
    e.set_param(params::F1_TYPE, 1.0);
    e.set_param(params::F2_TYPE, 1.0);
    row(&mut e, "dearest: two TB-303s, sub, two ladders");
}
