//! The engine as a host would use it.

use circuit_synth::params::{self, PARAMS};
use circuit_synth::Engine;

const FS: f64 = 48000.0;

fn run(e: &mut Engine, seconds: f64) -> Vec<f32> {
    let mut out = Vec::new();
    let (mut l, mut r) = ([0.0f32; 128], [0.0f32; 128]);
    for _ in 0..(seconds * FS / 128.0).ceil() as usize {
        e.process(&mut l, &mut r);
        out.extend(l.iter().zip(&r).map(|(a, b)| a + b));
    }
    out
}

fn peak(x: &[f32]) -> f32 {
    x.iter().fold(0.0, |m, v| m.max(v.abs()))
}

/// Fundamental from zero crossings, after the signal has been smoothed
/// enough that harmonics add none.
fn pitch_hz(x: &[f32], near: f64) -> f64 {
    let a = (-2.0 * std::f64::consts::PI * near / FS).exp();
    let (mut y1, mut y2) = (0.0f64, 0.0f64);
    let mut last = 0.0f64;
    let mut crossings = Vec::new();
    for (i, &v) in x.iter().enumerate() {
        y1 += (1.0 - a) * (v as f64 - y1);
        y2 += (1.0 - a) * (y1 - y2);
        if last < 0.0 && y2 >= 0.0 {
            crossings.push(i as f64 - y2 / (y2 - last));
        }
        last = y2;
    }
    (crossings.len() - 1) as f64 * FS / (crossings[crossings.len() - 1] - crossings[0])
}

#[test]
fn the_table_is_in_order() {
    assert_eq!(PARAMS.len(), params::COUNT);
    for (i, p) in PARAMS.iter().enumerate() {
        assert_eq!(p.id as usize, i, "{}", p.name);
        assert!(p.default >= p.min && p.default <= p.max, "{}", p.name);
        // What a parameter shows can be typed back in.
        for value in [p.min, p.default, p.max] {
            let back = p.parse(&p.text(value)).unwrap_or(f64::NAN);
            let span = (p.max - p.min).max(1e-9);
            assert!((back - value).abs() < 0.02 * span, "{}: {} -> {:?} -> {}", p.name, value, p.text(value), back);
        }
    }
}

#[test]
fn a_note_sounds_and_then_stops() {
    let mut e = Engine::new(FS, 4);
    assert_eq!(peak(&run(&mut e, 0.1)), 0.0);
    e.note_on(60, 0.8);
    let held = run(&mut e, 0.5);
    assert!(peak(&held) > 0.05, "peak {}", peak(&held));
    assert_eq!(e.active_voices(), 1);
    e.note_off(60);
    run(&mut e, 3.0);
    assert_eq!(e.active_voices(), 0);
    assert_eq!(peak(&run(&mut e, 0.1)), 0.0);
}

#[test]
fn every_oscillator_model_plays_in_tune() {
    let mut e = Engine::new(FS, 2);
    e.set_param(params::F1_TYPE, 0.0);
    e.set_param(params::B_LEVEL, 0.0);
    for (model, name) in params::OSC_MODELS.iter().enumerate() {
        e.set_param(params::A_MODEL, model as f64);
        let mut line = format!("{name:11}");
        for key in [33u8, 45, 57, 69, 81, 93] {
            let hz = 440.0 * 2f64.powf((key as f64 - 69.0) / 12.0);
            e.reset();
            e.note_on(key, 1.0);
            let x = run(&mut e, 1.0);
            let cents = 1200.0 * (pitch_hz(&x[12000..], hz) / hz).log2();
            line += &format!("  {hz:6.0} Hz {cents:+6.1} ct");
            // Analog oscillators do not track perfectly; a quarter of a
            // semitone would be a fault here.
            assert!(cents.abs() < 25.0, "{name} at {hz} Hz: {cents} cents");
        }
        println!("{line}");
    }
}

#[test]
fn more_notes_than_voices() {
    let mut e = Engine::new(FS, 8);
    e.set_param(params::VOICES, 4.0);
    for key in 48..60 {
        e.note_on(key, 0.7);
        run(&mut e, 0.02);
        assert!(e.active_voices() <= 4);
    }
    assert_eq!(e.active_voices(), 4);
    e.all_notes_off();
    run(&mut e, 3.0);
    assert_eq!(e.active_voices(), 0);
}

#[test]
fn the_pedal_holds_notes() {
    let mut e = Engine::new(FS, 4);
    e.sustain_pedal(true);
    e.note_on(60, 0.8);
    run(&mut e, 0.1);
    e.note_off(60);
    run(&mut e, 2.0);
    assert_eq!(e.active_voices(), 1);
    e.sustain_pedal(false);
    run(&mut e, 3.0);
    assert_eq!(e.active_voices(), 0);
}

#[test]
fn no_setting_breaks_it() {
    // Every parameter thrown about at random while notes come and go.
    let mut e = Engine::new(FS, 6);
    let mut seed = 12345u64;
    let mut random = move || {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        (seed >> 11) as f64 / (1u64 << 53) as f64
    };
    let mut worst = 0.0f32;
    for round in 0..150 {
        for p in PARAMS {
            if random() < 0.3 {
                e.set_param(p.id, p.min + (p.max - p.min) * random());
            }
        }
        e.set_param(params::VOLUME, 0.5);
        let key = 24 + (random() * 72.0) as u8;
        e.note_on(key, random());
        if random() < 0.5 {
            e.note_off(key);
        }
        e.pitch_bend(2.0 * random() - 1.0);
        e.mod_wheel(random());
        let x = run(&mut e, 0.05);
        assert!(x.iter().all(|v| v.is_finite()), "round {round}");
        worst = worst.max(peak(&x));
    }
    println!("loudest sample over 150 random patches: {worst:.2}");
    assert!(worst <= 8.0);
}

#[test]
fn nor_do_the_extremes() {
    // Every parameter at one end of its range or the other, keys from the
    // bottom of the keyboard to the top, the bend wheel hard over: pitches
    // far outside anything an oscillator can play. (The CLAP validator
    // found a crash this way.)
    let mut e = Engine::new(FS, 6);
    let mut seed = 777u64;
    let mut random = move || {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        (seed >> 11) as f64 / (1u64 << 53) as f64
    };
    for round in 0..60 {
        for p in PARAMS {
            e.set_param(p.id, if random() < 0.5 { p.min } else { p.max });
        }
        e.set_param(params::VOLUME, 0.5);
        for _ in 0..6 {
            let key = (random() * 128.0) as u8;
            if random() < 0.7 {
                e.note_on(key, random());
            } else {
                e.note_off(key);
            }
        }
        e.pitch_bend(if random() < 0.5 { -1.0 } else { 1.0 });
        let x = run(&mut e, 0.04);
        assert!(x.iter().all(|v| v.is_finite()), "round {round}");
    }
}
