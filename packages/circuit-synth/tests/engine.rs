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

/// Where each cycle starts, in samples: upward zero crossings, after the
/// signal has been smoothed enough that harmonics add none.
fn cycles(x: &[f32], near: f64) -> Vec<f64> {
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
    crossings
}

fn pitch_hz(x: &[f32], near: f64) -> f64 {
    let crossings = cycles(x, near);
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
fn typed_values_are_read_sensibly() {
    let typed = |id: u32, was: &str, text: &str| {
        let p = &PARAMS[id as usize];
        p.parse_typed(text, p.parse(was).unwrap()).map(|v| p.text(v))
    };
    for (id, was, text, want) in [
        (params::F1_CUTOFF, "800 Hz", "2.5", "2.50 kHz"),
        (params::F1_CUTOFF, "2 kHz", "440", "440 Hz"),
        (params::F1_CUTOFF, "2 kHz", "1,2 K", "1.20 kHz"),
        (params::F1_CUTOFF, "2 kHz", "-5", "20 Hz"),
        (params::AENV_ATTACK, "50 ms", "5", "5.0 ms"),
        (params::AENV_ATTACK, "2 s", "5", "5.00 s"),
        (params::AENV_ATTACK, "2 s", "250", "250.0 ms"),
        (params::AENV_ATTACK, "50 ms", "0.5", "500.0 ms"),
        (params::AENV_ATTACK, "50 ms", "3 S", "3.00 s"),
        (params::VOICES, "4", "5.6", "6"),
        (params::AMP1_PAN, "C", "30l", "30L"),
        (params::AMP1_PAN, "C", "-30", "30L"),
        (params::A_ROUTE, "F1", "f2", "F2"),
    ] {
        assert_eq!(typed(id, was, text).as_deref(), Some(want), "{text} over {was}");
    }
    assert_eq!(typed(params::F1_CUTOFF, "2 kHz", ""), None);
    assert_eq!(typed(params::F1_CUTOFF, "2 kHz", "what"), None);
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
    // No vibrato, whatever the wheel does.
    e.set_param(params::cell(params::source::LFO1, params::target::PITCH), 0.0);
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
        for p in PARAMS.iter() {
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
        for p in PARAMS.iter() {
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

// ------------------------------------------------------ modulation matrix

use circuit_synth::params::{cell, source, target};

fn rms(x: &[f32]) -> f64 {
    (x.iter().map(|v| (*v as f64).powi(2)).sum::<f64>() / x.len() as f64).sqrt()
}

/// A plain patch for measuring: one Juno ramp, no filter, no vibrato.
fn plain() -> Engine {
    let mut e = Engine::new(FS, 2);
    e.set_param(params::A_MODEL, 1.0);
    e.set_param(params::B_LEVEL, 0.0);
    e.set_param(params::F1_TYPE, 0.0);
    e.set_param(params::AENV_SUSTAIN, 1.0);
    for id in params::MATRIX..params::COUNT as u32 {
        e.set_param(id, 0.0);
    }
    e
}

fn held(e: &mut Engine, velocity: f64) -> Vec<f32> {
    held_with(e, velocity, 0.0, 0.0)
}

/// A held note with the mod wheel and pressure where given.
fn held_with(e: &mut Engine, velocity: f64, wheel: f64, pressure: f64) -> Vec<f32> {
    e.reset();
    e.mod_wheel(wheel);
    e.pressure(pressure);
    e.note_on(57, velocity);
    run(e, 0.3);
    run(e, 0.5)
}

#[test]
fn velocity_reaches_the_level_only_through_its_cell() {
    let mut e = plain();
    let (soft, hard) = (rms(&held(&mut e, 0.2)), rms(&held(&mut e, 1.0)));
    println!("no cell: soft {soft:.3}, hard {hard:.3}");
    assert!((soft / hard - 1.0).abs() < 0.03);
    // At 50 %, a note at velocity 0.2 loses half of the 0.8 it is short by.
    e.set_param(cell(source::VELOCITY, target::VOICE_LEVEL), 0.5);
    let (soft, hard) = (rms(&held(&mut e, 0.2)), rms(&held(&mut e, 1.0)));
    println!("cell at 50 %: soft {soft:.3}, hard {hard:.3}, ratio {:.3}", soft / hard);
    assert!((soft / hard - 0.6).abs() < 0.03);
}

/// Highest and lowest pitch over a stretch, from the ramp's periods.
fn pitch_range(x: &[f32]) -> (f64, f64) {
    let mut crossings = Vec::new();
    for i in 1..x.len() {
        // The ramp's reset: a big jump.
        if (x[i] - x[i - 1]).abs() > 0.5 * x.iter().fold(0.0f32, |m, v| m.max(v.abs())) {
            if crossings.last().map_or(true, |&l| i - l > 8) {
                crossings.push(i);
            }
        }
    }
    let periods: Vec<f64> = crossings.windows(2).map(|w| (w[1] - w[0]) as f64).collect();
    let (lo, hi) = periods.iter().fold((f64::MAX, 0.0f64), |(lo, hi), &p| (lo.min(p), hi.max(p)));
    (FS / hi, FS / lo)
}

#[test]
fn the_wheel_brings_vibrato_through_the_matrix() {
    let mut e = plain();
    // LFO 1 to pitch at 25 %: a quarter squared times four octaves, a
    // quarter of an octave each way at full amount. The wheel raises the amount.
    e.set_param(cell(source::LFO1, target::PITCH), 0.25);
    e.set_param(cell(source::WHEEL, target::LFO1_AMOUNT), 1.0);
    e.set_param(params::LFO1_RATE, 0.75);
    let still = pitch_range(&held(&mut e, 1.0));
    let moving = pitch_range(&held_with(&mut e, 1.0, 1.0, 0.0));
    println!("wheel down: {:.1} to {:.1} Hz; wheel up: {:.1} to {:.1} Hz", still.0, still.1, moving.0, moving.1);
    assert!(still.1 / still.0 < 1.01);
    let octaves = (moving.1 / moving.0).log2();
    assert!((octaves - 0.5).abs() < 0.06, "{octaves} octaves");
}

#[test]
fn an_envelope_can_move_the_pan_and_pressure_the_filter() {
    let mut e = plain();
    e.set_param(params::SPREAD, 0.0);
    e.set_param(params::ENV3_SUSTAIN, 1.0);
    e.set_param(cell(source::ENV3, target::AMP1_PAN), 1.0);
    e.reset();
    e.note_on(57, 1.0);
    let (mut l, mut r) = (vec![0.0f32; 24000], vec![0.0f32; 24000]);
    e.process(&mut l, &mut r);
    e.process(&mut l, &mut r);
    println!("envelope to pan: left {:.4}, right {:.4}", rms(&l), rms(&r));
    assert!(rms(&r) > 20.0 * rms(&l));

    // Pressure to cutoff: the same note gets brighter as it is pressed.
    let mut e = plain();
    e.set_param(params::F1_TYPE, 5.0);
    e.set_param(params::F1_CUTOFF, 0.35);
    e.set_param(cell(source::PRESSURE, target::F1_CUTOFF), 0.6);
    let bright = |x: &[f32]| rms(&x.windows(2).map(|w| w[1] - w[0]).collect::<Vec<f32>>()) / rms(x);
    let dull = bright(&held(&mut e, 1.0));
    let pressed = bright(&held_with(&mut e, 1.0, 0.0, 1.0));
    println!("pressure to cutoff: brightness {dull:.3} unpressed, {pressed:.3} pressed");
    assert!(pressed > 2.0 * dull);
}

// ------------------------------------------------------------- routing

/// Left and right levels of a held note.
fn sides(e: &mut Engine) -> (f64, f64) {
    e.reset();
    e.note_on(57, 1.0);
    let (mut l, mut r) = (vec![0.0f32; 24000], vec![0.0f32; 24000]);
    e.process(&mut l, &mut r);
    e.process(&mut l, &mut r);
    (rms(&l), rms(&r))
}

#[test]
fn sources_are_shared_between_the_filters_and_each_has_its_amp() {
    // Amp 1 hard left, Amp 2 hard right: the sides tell the two paths apart.
    let mut e = plain();
    e.set_param(params::SPREAD, 0.0);
    e.set_param(params::AMP1_PAN, -1.0);
    e.set_param(params::AMP2_PAN, 1.0);
    let (l, r) = sides(&mut e);
    println!("all to filter 1: left {l:.4}, right {r:.4}");
    assert!(l > 0.05 && r < 1e-6);
    e.set_param(params::A_ROUTE, 1.0);
    let (l, r) = sides(&mut e);
    println!("all to filter 2: left {l:.4}, right {r:.4}");
    assert!(r > 0.05 && l < 1e-6);
    e.set_param(params::A_ROUTE, 0.25);
    let (l, r) = sides(&mut e);
    println!("a quarter to filter 2: left {l:.4}, right {r:.4}, ratio {:.3}", r / l);
    assert!((r / l - 1.0 / 3.0).abs() < 0.01);

    // To F2: Filter 1's output moves from Amp 1 to Filter 2 (and so Amp 2).
    e.set_param(params::A_ROUTE, 0.0);
    e.set_param(params::F1_TO_F2, 1.0);
    let (l, r) = sides(&mut e);
    println!("filter 1 wholly to filter 2: left {l:.4}, right {r:.4}");
    assert!(r > 0.05 && l < 1e-6);
    e.set_param(params::F1_TO_F2, 0.5);
    let (l, r) = sides(&mut e);
    println!("half of it: left {l:.4}, right {r:.4}");
    assert!((r / l - 1.0).abs() < 0.01);

    // Amp 2's level.
    e.set_param(params::AMP2_LEVEL, 0.5);
    let (l, r) = sides(&mut e);
    assert!((r / l - 0.5).abs() < 0.01);
}

#[test]
fn filter_2_follows_filter_1() {
    // A ramp through Filter 2 only; Filter 1 gets nothing but still sets
    // the cutoff that Filter 2 follows.
    let mut e = plain();
    e.set_param(params::A_ROUTE, 1.0);
    e.set_param(params::F2_TYPE, 5.0);
    e.set_param(params::F2_CUTOFF, 0.5);
    e.set_param(params::F1_CUTOFF, 0.3);
    let bright = |x: &[f32]| rms(&x.windows(2).map(|w| w[1] - w[0]).collect::<Vec<f32>>()) / rms(x);
    let alone = bright(&held(&mut e, 1.0));
    e.set_param(params::F2_FOLLOW, 1.0);
    let low = bright(&held(&mut e, 1.0));
    e.set_param(params::F1_CUTOFF, 0.8);
    let high = bright(&held(&mut e, 1.0));
    println!("brightness: on its own {alone:.3}; following filter 1 low {low:.3}, high {high:.3}");
    assert!(low < 0.8 * alone && high > 1.5 * alone);
}

// ------------------------------------------- what a host does to one note

use circuit_synth::{Expression, Note};

fn render(e: &mut Engine, seconds: f64) -> (Vec<f32>, Vec<f32>) {
    let n = (seconds * FS) as usize;
    let (mut l, mut r) = (vec![0.0f32; n], vec![0.0f32; n]);
    e.process(&mut l, &mut r);
    (l, r)
}

#[test]
fn a_host_can_modulate_one_note_and_leave_the_others() {
    // One note alone, and the same note with a second beside it that the
    // host has modulated down to nothing: the same sound, to the sample.
    let mut alone = plain();
    alone.set_param(params::SPREAD, 0.0);
    alone.note_on_as(57, 1.0, 1, 0);
    let (want, _) = render(&mut alone, 0.3);

    let mut both = plain();
    both.set_param(params::SPREAD, 0.0);
    both.note_on_as(57, 1.0, 1, 0);
    both.note_on_as(64, 1.0, 2, 0);
    both.modulate(params::AMP1_LEVEL, -1.0, Note::with_id(2));
    let (got, _) = render(&mut both, 0.3);
    let worst = want.iter().zip(&got).map(|(a, b)| (a - b).abs()).fold(0.0f32, f32::max);
    println!("one note silenced by its own modulation: worst difference {worst:e}");
    assert!(worst == 0.0 && rms(&want) > 0.05);
    // The value itself was never changed.
    assert_eq!(both.param(params::AMP1_LEVEL), 1.0);

    // A modulation of all notes halves the level; one note's own stands in
    // its place for that note.
    let mut e = plain();
    e.set_param(params::SPREAD, 0.0);
    e.note_on_as(57, 1.0, 1, 0);
    let (full, _) = render(&mut e, 0.3);
    e.reset();
    e.modulate(params::AMP1_LEVEL, -0.5, Note::ANY);
    e.note_on_as(57, 1.0, 1, 0);
    let (half, _) = render(&mut e, 0.3);
    e.reset();
    e.note_on_as(57, 1.0, 1, 0);
    e.modulate(params::AMP1_LEVEL, -0.25, Note::with_id(1));
    let (own, _) = render(&mut e, 0.3);
    println!("level: {:.4} plain, {:.4} with all notes at -50 %, {:.4} with this note at -25 %", rms(&full), rms(&half), rms(&own));
    // (Each note starts wherever the oscillator happens to be, so the
    // three are not quite the same stretch of sound.)
    assert!((rms(&half) / rms(&full) - 0.5).abs() < 0.04);
    assert!((rms(&own) / rms(&full) - 0.75).abs() < 0.04);
}

#[test]
fn a_host_can_modulate_cutoff_and_pitch_of_a_note() {
    let mut e = plain();
    e.set_param(params::F1_TYPE, 5.0);
    e.set_param(params::F1_CUTOFF, 0.35);
    let bright = |x: &[f32]| rms(&x.windows(2).map(|w| w[1] - w[0]).collect::<Vec<f32>>()) / rms(x);
    e.note_on_as(57, 1.0, 5, 0);
    render(&mut e, 0.3);
    let dull = bright(&render(&mut e, 0.4).0);
    e.modulate(params::F1_CUTOFF, 0.4, Note::with_id(5));
    render(&mut e, 0.1);
    let open = bright(&render(&mut e, 0.4).0);
    println!("cutoff modulated for the note: brightness {dull:.3} to {open:.3}");
    assert!(open > 2.0 * dull);

    // Semitones, cents, and the tuning expression all move the pitch.
    let mut e = plain();
    let hz = |e: &mut Engine| {
        render(e, 0.2);
        let (lo, hi) = pitch_range(&render(e, 0.4).0);
        (lo * hi).sqrt()
    };
    e.note_on_as(57, 1.0, 9, 0);
    let base = hz(&mut e);
    e.modulate(params::A_SEMI, 7.0, Note::with_id(9));
    let fifth = hz(&mut e);
    e.modulate(params::A_SEMI, 0.0, Note::with_id(9));
    e.express(Expression::Tuning, 12.0, Note::with_id(9));
    let octave = hz(&mut e);
    println!("pitch: {base:.1} Hz, {fifth:.1} Hz with +7 semitones, {octave:.1} Hz tuned up 12");
    assert!((1200.0 * (fifth / base).log2() - 700.0).abs() < 8.0);
    assert!((1200.0 * (octave / base).log2() - 1200.0).abs() < 8.0);
}

#[test]
fn ended_notes_are_reported_once() {
    let mut e = plain();
    e.set_param(params::VOICES, 2.0);
    let mut ended = Vec::new();
    e.note_on_as(57, 1.0, 11, 3);
    e.note_on_as(60, 1.0, 12, 3);
    render(&mut e, 0.1);
    e.take_ended(|n| ended.push(n));
    assert!(ended.is_empty());
    // A third note takes a voice: the note that had it is over.
    e.note_on_as(64, 1.0, 13, 3);
    e.take_ended(|n| ended.push(n));
    assert_eq!(ended.len(), 1);
    let taken = ended[0].id;
    assert!(taken == 11 || taken == 12);
    // The rest are let go by name and run out.
    ended.clear();
    e.note_off_for(Note::with_id(13));
    e.note_off_for(Note { id: -1, channel: 3, key: if taken == 11 { 60 } else { 57 } });
    render(&mut e, 3.0);
    e.take_ended(|n| ended.push(n));
    let mut ids: Vec<i32> = ended.iter().map(|n| n.id).collect();
    ids.sort();
    println!("ended: {ended:?}");
    assert_eq!(ids, vec![if taken == 11 { 12 } else { 11 }, 13]);
    assert!(ended.iter().all(|n| n.channel == 3));
    e.take_ended(|_| panic!("reported twice"));
    assert_eq!(e.active_voices(), 0);
}

#[test]
fn slide_and_pressure_are_a_note_s_own() {
    // Two notes; the matrix sends Slide to Amp 1 Pan; only one is slid.
    let mut e = plain();
    e.set_param(params::SPREAD, 0.0);
    e.set_param(cell(source::SLIDE, target::AMP1_PAN), 1.0);
    e.note_on_as(57, 1.0, 1, 0);
    e.express(Expression::Brightness, 1.0, Note::with_id(1));
    let (l, r) = render(&mut e, 0.3);
    println!("slid fully: left {:.4}, right {:.4}", rms(&l), rms(&r));
    assert!(rms(&r) > 0.05 && rms(&l) < 1e-6);
    e.reset();
    e.note_on_as(57, 1.0, 2, 0);
    let (l, r) = render(&mut e, 0.3);
    assert!((rms(&l) / rms(&r) - 1.0).abs() < 0.01);
}

/// Pitch of a steady note over every 64 cycles, in cents about its average.
fn wander(e: &mut Engine) -> Vec<f64> {
    e.note_on(60, 0.8);
    let starts = cycles(&run(e, 10.0), 261.63);
    // Past the attack, and the smoothing's own settling.
    let hz: Vec<f64> = starts[128..].windows(65).step_by(64).map(|w| 64.0 * FS / (w[64] - w[0])).collect();
    e.note_off(60);
    run(e, 2.0);
    let mean = hz.iter().sum::<f64>() / hz.len() as f64;
    hz.iter().map(|f| 1200.0 * (f / mean).log2()).collect()
}

#[test]
fn each_oscillator_drifts_as_far_as_it_is_told() {
    let widest = |x: &[f64]| x.iter().fold(0.0f64, |m, c| m.max(c.abs()));
    for model in 0..params::OSC_MODELS.len() {
        for (drift, other, level, silent) in [(params::A_DRIFT, params::B_DRIFT, params::A_LEVEL, params::B_LEVEL), (params::B_DRIFT, params::A_DRIFT, params::B_LEVEL, params::A_LEVEL)] {
            let mut e = plain();
            e.set_param(params::A_MODEL, model as f64);
            e.set_param(params::B_MODEL, model as f64);
            e.set_param(level, 0.8);
            e.set_param(silent, 0.0);
            // The other's drift is not its.
            e.set_param(other, 1.0);
            e.set_param(drift, 0.0);
            let still = widest(&wander(&mut e));
            e.set_param(drift, 1.0);
            let loose = widest(&wander(&mut e));
            assert!(still < 0.3, "model {model}: {still} cents with no drift");
            assert!(loose > 5.0 && loose < 60.0, "model {model}: {loose} cents at full drift");
        }
    }
}

#[test]
fn macros_modulate_through_the_matrix() {
    let mut e = plain();
    let last = params::MACROS + params::MACRO_COUNT as u32 - 1;
    assert_eq!((PARAMS[params::MACROS as usize].name, PARAMS[last as usize].name), ("Macro 1", "Macro 6"));
    // A macro does nothing without a cell.
    let still = pitch_range(&held(&mut e, 1.0));
    e.set_param(last, 1.0);
    let uncelled = pitch_range(&held(&mut e, 1.0));
    assert!((uncelled.0 / still.0).log2().abs() < 0.01);
    // Half squared times four octaves is one octave, up or down with the knob.
    e.set_param(cell(source::MACRO1 + 5, target::PITCH), 0.5);
    let up = pitch_range(&held(&mut e, 1.0));
    e.set_param(last, -1.0);
    let down = pitch_range(&held(&mut e, 1.0));
    println!("macro 6 to pitch: {:.1} Hz still, {:.1} up, {:.1} down", still.0, up.0, down.0);
    assert!(((up.0 / still.0).log2() - 1.0).abs() < 0.02);
    assert!(((down.0 / still.0).log2() + 1.0).abs() < 0.02);
}

#[test]
fn a_host_can_move_a_macro_for_one_note() {
    let mut e = plain();
    e.set_param(params::SPREAD, 0.0);
    e.set_param(cell(source::MACRO1, target::AMP1_PAN), 1.0);
    let sides = |x: &(Vec<f32>, Vec<f32>)| (rms(&x.0), rms(&x.1));
    for (id, amount) in [(1, 1.0), (2, -1.0)] {
        e.note_on_as(57, 1.0, id, 0);
        e.modulate(params::MACROS, amount, Note::with_id(id));
        render(&mut e, 0.3);
        let (l, r) = sides(&render(&mut e, 0.3));
        println!("note {id}, macro 1 moved {amount:+}: left {l:.4}, right {r:.4}");
        assert!(if amount > 0.0 { r > 20.0 * l } else { l > 20.0 * r });
        e.reset();
    }
    // The knob itself has not moved.
    assert_eq!(e.param(params::MACROS), 0.0);
}

#[test]
fn ids_from_before_the_macros_still_mean_the_same() {
    assert_eq!((params::MATRIX, cell(source::SLIDE, target::LFO2_AMOUNT)), (70, 417));
    assert_eq!((params::MACROS, params::OVERLAP, params::COUNT), (592, 598, 599));
}

#[test]
fn a_key_can_sound_twice_when_notes_overlap() {
    for (overlap, voices) in [(0.0, 1), (1.0, 2)] {
        let mut e = plain();
        e.set_param(params::OVERLAP, overlap);
        e.note_on_as(57, 1.0, 1, 0);
        render(&mut e, 0.1);
        e.note_on_as(57, 1.0, 2, 0);
        render(&mut e, 0.1);
        assert_eq!(e.active_voices(), voices);
        // Letting the first go leaves the second.
        e.note_off_for(Note::with_id(1));
        render(&mut e, 4.0);
        assert_eq!(e.active_voices(), 1);
    }
}

#[test]
fn a_macro_glides_and_a_new_note_starts_where_it_is() {
    let mut e = plain();
    e.set_param(cell(source::MACRO1 + 3, target::VOICE_LEVEL), 1.0);
    e.set_param(params::MACROS + 3, -1.0);
    e.note_on_as(57, 1.0, 1, 0);
    // Down to nothing from the very start.
    assert!(peak(&render(&mut e, 0.2).0) < 1e-6);
    e.modulate(params::MACROS + 3, 1.0, Note::with_id(1));
    let first = peak(&render(&mut e, 0.002).0);
    render(&mut e, 0.1);
    let full = peak(&render(&mut e, 0.1).0);
    println!("2 ms after a step up: {first:.3} of {full:.3}");
    assert!(first < 0.3 * full && full > 0.05);
}
