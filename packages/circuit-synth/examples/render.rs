//! Plays a short phrase through a few patches and writes it as a WAV file,
//! with nothing but the engine: `cargo run --release --example render -- out.wav`.

use circuit_synth::params::{self, PARAMS};
use circuit_synth::Engine;
use std::io::Write;

const FS: f64 = 48000.0;

fn main() {
    let path = std::env::args().nth(1).unwrap_or_else(|| "circuit_synth.wav".into());
    let mut e = Engine::new(FS, 8);
    let mut out: Vec<f32> = Vec::new();
    let run = |e: &mut Engine, seconds: f64, out: &mut Vec<f32>| {
        let (mut l, mut r) = ([0.0f32; 64], [0.0f32; 64]);
        for _ in 0..(seconds * FS / 64.0) as usize {
            e.process(&mut l, &mut r);
            for i in 0..64 {
                out.push(l[i]);
                out.push(r[i]);
            }
        }
    };
    let chords: [&[u8]; 4] = [&[45, 57, 60, 64], &[41, 53, 57, 60], &[48, 55, 60, 64], &[43, 55, 59, 62]];
    let patches: [(&str, &[(u32, f64)]); 4] = [
        ("two Minimoog saws through the ladder", &[]),
        (
            "Juno ramp and sub through the Juno filter",
            &[
                (params::A_MODEL, 1.0),
                (params::B_LEVEL, 0.0),
                (params::SUB_LEVEL, 0.4),
                (params::F1_TYPE, (params::FILTER_TYPES.len() - 1) as f64),
                (params::F1_RESONANCE, 0.45),
                (params::F1_CUTOFF, 0.5),
            ],
        ),
        (
            "MSK 013 sine folding, through the state-variable band-pass",
            &[
                (params::A_MODEL, 4.0),
                (params::A_WAVE, 3.0),
                (params::A_SHAPE, 0.6),
                (params::B_LEVEL, 0.0),
                (params::F1_TYPE, 5.0),
                (params::F1_MODE, 1.0),
                (params::F1_RESONANCE, 0.5),
                (params::cell(params::source::ENV2, params::target::F1_CUTOFF), 0.6),
            ],
        ),
        (
            "TB-303 square, synced Minimoog on top, Korg 35 then diode ladder",
            &[
                (params::A_MODEL, 2.0),
                (params::A_WAVE, 1.0),
                (params::B_SYNC, 1.0),
                (params::B_SEMI, 7.0),
                (params::F1_TYPE, 3.0),
                (params::F1_RESONANCE, 0.6),
                (params::F2_TYPE, 2.0),
                (params::F2_CUTOFF, 0.75),
                (params::F2_RESONANCE, 0.7),
            ],
        ),
    ];
    for (name, settings) in patches {
        for p in PARAMS.iter() {
            e.set_param(p.id, p.default);
        }
        for &(id, value) in settings {
            e.set_param(id, value);
        }
        println!("{:5.1} s: {name}", out.len() as f64 / 2.0 / FS);
        for chord in chords {
            for &key in chord {
                e.note_on(key, 0.8);
                run(&mut e, 0.12, &mut out);
            }
            run(&mut e, 0.8, &mut out);
            for &key in chord {
                e.note_off(key);
            }
            run(&mut e, 0.25, &mut out);
        }
        run(&mut e, 1.0, &mut out);
    }
    let peak = out.iter().fold(0.0f32, |m, v| m.max(v.abs()));
    println!("peak {peak:.2}");
    let mut f = std::io::BufWriter::new(std::fs::File::create(&path).expect("create the file"));
    let bytes = (out.len() * 2) as u32;
    f.write_all(b"RIFF").unwrap();
    f.write_all(&(36 + bytes).to_le_bytes()).unwrap();
    f.write_all(b"WAVEfmt ").unwrap();
    f.write_all(&16u32.to_le_bytes()).unwrap();
    f.write_all(&1u16.to_le_bytes()).unwrap();
    f.write_all(&2u16.to_le_bytes()).unwrap();
    f.write_all(&(FS as u32).to_le_bytes()).unwrap();
    f.write_all(&(FS as u32 * 4).to_le_bytes()).unwrap();
    f.write_all(&4u16.to_le_bytes()).unwrap();
    f.write_all(&16u16.to_le_bytes()).unwrap();
    f.write_all(b"data").unwrap();
    f.write_all(&bytes.to_le_bytes()).unwrap();
    for s in &out {
        f.write_all(&((s.clamp(-1.0, 1.0) * 32767.0) as i16).to_le_bytes()).unwrap();
    }
    println!("wrote {path}");
}
