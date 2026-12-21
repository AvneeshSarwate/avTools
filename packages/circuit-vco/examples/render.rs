//! Renders demonstration WAV files: `cargo run --release --example render -- <directory>`.

use circuit_vco::juno::{MasterClock, Voice};
use circuit_vco::minimoog::{Board, Oscillator, Settings, Supply, Unit};
use circuit_vco::noise::Rng;
use std::io::Write;

const FS: f64 = 48000.0;

fn write_wav(path: &str, samples: &[f32]) {
    let mut f = std::io::BufWriter::new(std::fs::File::create(path).expect("create wav"));
    let bytes = (samples.len() * 2) as u32;
    f.write_all(b"RIFF").unwrap();
    f.write_all(&(36 + bytes).to_le_bytes()).unwrap();
    f.write_all(b"WAVEfmt ").unwrap();
    f.write_all(&16u32.to_le_bytes()).unwrap();
    f.write_all(&1u16.to_le_bytes()).unwrap(); // PCM
    f.write_all(&1u16.to_le_bytes()).unwrap(); // mono
    f.write_all(&(FS as u32).to_le_bytes()).unwrap();
    f.write_all(&(FS as u32 * 2).to_le_bytes()).unwrap();
    f.write_all(&2u16.to_le_bytes()).unwrap();
    f.write_all(&16u16.to_le_bytes()).unwrap();
    f.write_all(b"data").unwrap();
    f.write_all(&bytes.to_le_bytes()).unwrap();
    for s in samples {
        f.write_all(&((s.clamp(-1.0, 1.0) * 32767.0) as i16).to_le_bytes()).unwrap();
    }
    println!("wrote {path}");
}

/// One-pole high-pass at 5 Hz, standing in for the coupling capacitors
/// further down the instrument (the rectangle output sits below zero).
struct DcBlock {
    x: f64,
    y: f64,
}
impl DcBlock {
    fn run(&mut self, x: f64) -> f64 {
        let r = 1.0 - 2.0 * std::f64::consts::PI * 5.0 / FS;
        self.y = x - self.x + r * self.y;
        self.x = x;
        self.y
    }
}

fn note(hz: f64) -> f64 {
    (hz / 261.6256).log2()
}

fn main() {
    let dir = std::env::args().nth(1).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&dir).unwrap();

    // 1. Each waveform in turn, on a low A then two octaves up.
    let mut out = Vec::new();
    for channel in 0..3 {
        for hz in [110.0, 440.0] {
            let mut osc = Oscillator::new(FS, Unit::nominal(), Settings::default(), 1);
            let mut dc = DcBlock { x: 0.0, y: 0.0 };
            for i in 0..(FS * 1.5) as usize {
                let y = dc.run(osc.tick(note(hz))[channel]);
                let fade = (i as f64 / 200.0).min(1.0) * ((FS * 1.5 - i as f64) / 2000.0).min(1.0);
                out.push((y * fade * 0.2) as f32);
            }
        }
    }
    write_wav(&format!("{dir}/waveforms.wav"), &out);

    // 2. Three different units on the same note, sawtooth: their small
    //    disagreements and slow wander give the beating.
    let mut rng = Rng::new(42);
    let oscs: Vec<Oscillator> =
        (0..3).map(|i| Oscillator::new(FS, Unit::drawn(&mut rng, 1.0), Settings::default(), 10 + i)).collect();
    let mut board = Board::new(FS, oscs, Supply::default());
    let detune = [0.0, 0.004, -0.003]; // a few cents on the panel, as a player sets it
    let mut out = Vec::new();
    let mut dc = DcBlock { x: 0.0, y: 0.0 };
    let mut y = [[0.0; 3]; 3];
    for (n, hz) in [55.0, 82.41, 110.0, 164.81].iter().enumerate() {
        let len = (FS * 3.0) as usize;
        for i in 0..len {
            let cv = [note(*hz) + detune[0], note(*hz) + detune[1], note(*hz) + detune[2]];
            board.tick(&cv, &mut y);
            let sum = y[0][0] + y[1][0] + y[2][0];
            let fade = if n == 3 { ((len - i) as f64 / 4000.0).min(1.0) } else { 1.0 };
            out.push((dc.run(sum) * fade * 0.11) as f32);
        }
    }
    write_wav(&format!("{dir}/three_oscillators.wav"), &out);

    // 3. Switched on cold: one oscillator against a steady reference tone
    //    while the board warms up, sixty times faster than life.
    let mut settings = Settings::default();
    settings.powered_for = 0.0;
    settings.warm_time = 10.0;
    let mut warm = Oscillator::new(FS, Unit::nominal(), Settings::default(), 3);
    let mut cold = Oscillator::new(FS, Unit::nominal(), settings, 4);
    cold.scale_trim = warm.scale_trim;
    cold.cv_offset = warm.cv_offset;
    let mut out = Vec::new();
    let mut dc = DcBlock { x: 0.0, y: 0.0 };
    for _ in 0..(FS * 30.0) as usize {
        let y = warm.tick(note(220.0))[0] + cold.tick(note(220.0))[0];
        out.push((dc.run(y) * 0.16) as f32);
    }
    write_wav(&format!("{dir}/warm_up.wav"), &out);

    // 4. Juno voices: a chord of four, sub-oscillator on the lowest, then the
    //    same chord with the master clock bent up and down a semitone. The
    //    key voltage does not follow the bend, so the level moves with it.
    let mut clock = MasterClock::default();
    let rest = clock.hz;
    let notes = [65.41, 155.56, 196.0, 233.08]; // C2, E flat 3, G3, B flat 3
    let mut voices: Vec<Voice> = notes.iter().map(|hz| Voice::new(FS, &clock, *hz)).collect();
    let mut out = Vec::new();
    let mut dc = DcBlock { x: 0.0, y: 0.0 };
    let len = (FS * 8.0) as usize;
    for i in 0..len {
        let seconds = i as f64 / FS;
        if seconds > 4.0 {
            let bend = (2.0 * std::f64::consts::PI * 0.5 * (seconds - 4.0)).sin();
            clock.hz = rest * 2f64.powf(bend / 12.0);
        }
        let mut sum = 0.0;
        for (n, v) in voices.iter_mut().enumerate() {
            let y = v.tick(&clock);
            sum += y[0] / 12.0 + if n == 0 { 0.6 * y[1] } else { 0.0 };
        }
        let fade = (i as f64 / 400.0).min(1.0) * ((len - i) as f64 / 4000.0).min(1.0);
        out.push((dc.run(sum) * fade * 0.28) as f32);
    }
    write_wav(&format!("{dir}/juno_voices.wav"), &out);

    // 5. TB-303: a bass line on the sawtooth, then on the square, whose
    //    width follows the pitch and takes a moment to settle on each note.
    let line = [36.71, 36.71, 73.42, 36.71, 55.0, 43.65, 36.71, 65.41, 36.71, 36.71, 110.0, 73.42, 49.0, 36.71, 87.31, 43.65];
    let mut out = Vec::new();
    for channel in 0..2 {
        let mut osc = circuit_vco::tb303::Oscillator::new(FS, circuit_vco::tb303::Settings::default(), 5);
        // The outputs sit several volts above ground: start the coupling
        // capacitor charged.
        let first = osc.tick(note(line[0]))[channel];
        let mut dc = DcBlock { x: first, y: 0.0 };
        for _ in 0..2 {
            for hz in line {
                let len = (FS * 0.125) as usize;
                for i in 0..len {
                    let y = dc.run(osc.tick(note(hz))[channel]);
                    let gate = ((len - i) as f64 / 300.0).min(1.0) * (i as f64 / 100.0).min(1.0);
                    out.push((y * gate * if channel == 0 { 0.13 } else { 0.2 }) as f32);
                }
            }
        }
    }
    write_wav(&format!("{dir}/tb303_line.wav"), &out);

    // 6. Wavefolder: a held note while the level into the folder sweeps
    //    from nothing folded to folded five times over and back, first on a
    //    sine and then on a triangle.
    let mut out = Vec::new();
    for shape in [circuit_vco::westcoast::Shape::Sine, circuit_vco::westcoast::Shape::Triangle] {
        let settings = circuit_vco::westcoast::Settings { shape, level: 0.3, ..Default::default() };
        let mut osc = circuit_vco::westcoast::Oscillator::new(FS, settings, 6);
        let len = (FS * 8.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            osc.settings.level = 0.3 + 9.7 * (std::f64::consts::PI * u).sin().powi(2);
            let y = osc.tick(note(110.0))[0];
            let fade = (i as f64 / 400.0).min(1.0) * ((len - i) as f64 / 4000.0).min(1.0);
            out.push((y * fade * 0.2) as f32);
        }
    }
    write_wav(&format!("{dir}/wavefolder_sweep.wav"), &out);

    // 7. The MSK 013 sine. First on its own: the cleanest level, then the
    //    level raised until the shaper folds the sine over itself and back.
    //    Then the same sine sent on into the Buchla wavefolder while its
    //    gain sweeps: compare with the ideal-sine sweep of file 6.
    let mut out = Vec::new();
    {
        let mut osc = circuit_vco::msk013::Oscillator::new(FS, circuit_vco::msk013::Settings::default(), 7);
        let len = (FS * 8.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            osc.settings.level = if u < 0.25 { 0.2 } else { 0.2 + 2.3 * (std::f64::consts::PI * (u - 0.25) / 0.75).sin().powi(2) };
            let y = osc.tick(note(110.0))[2];
            let fade = (i as f64 / 400.0).min(1.0) * ((len - i) as f64 / 4000.0).min(1.0);
            out.push((y * fade * 0.1) as f32);
        }
    }
    {
        // A little offset, as unmatched transistors give, for even harmonics.
        let settings = circuit_vco::msk013::Settings { fold_gain: Some(0.1), offset: 0.004, ..Default::default() };
        let mut osc = circuit_vco::msk013::Oscillator::new(FS, settings, 8);
        let len = (FS * 8.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            // The sine peaks near 3.7 V; the folder takes up to 10 V.
            osc.settings.fold_gain = Some(0.08 + 2.6 * (std::f64::consts::PI * u).sin().powi(2));
            let y = osc.tick(note(110.0))[3];
            let fade = (i as f64 / 400.0).min(1.0) * ((len - i) as f64 / 4000.0).min(1.0);
            out.push((y * fade * 0.2) as f32);
        }
    }
    write_wav(&format!("{dir}/msk013_sine.wav"), &out);

    // 8. Sync and sub-oscillator, through the shared interface.
    use circuit_vco::source::{JunoSource, Source, SubOscillator};
    let mut out = Vec::new();
    let fade_of = |i: usize, len: usize| (i as f64 / 400.0).min(1.0) * ((len - i) as f64 / 4000.0).min(1.0);
    {
        // Two Minimoog oscillators on one board, the second hard-synced to
        // the first (110 Hz) and swept up three octaves and back.
        let make = |seed| Oscillator::new(FS, Unit::nominal(), Settings::default(), seed);
        let mut board = Board::new(FS, vec![make(21), make(22)], Supply::default());
        board.sync_to[1] = Some(0);
        let mut dc = DcBlock { x: 0.0, y: 0.0 };
        let mut y = [[0.0; 3]; 2];
        let len = (FS * 8.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            let sweep = 3.0 * (std::f64::consts::PI * u).sin().powi(2);
            board.tick(&[note(110.0), note(110.0) + 0.05 + sweep], &mut y);
            out.push((dc.run(y[1][0]) * fade_of(i, len) * 0.2) as f32);
        }
    }
    {
        // Across models: a TB-303 sawtooth synced to a Juno ramp at 82.4 Hz.
        let mut master: Box<dyn Source> = Box::new(JunoSource::new(FS));
        let mut slave: Box<dyn Source> = Box::new(circuit_vco::tb303::Oscillator::new(FS, Default::default(), 23));
        let (mut a, mut b) = ([0.0; 8], [0.0; 8]);
        // The sawtooth sits several volts above ground: start the coupling
        // capacitor charged.
        slave.tick(note(82.41), &mut b);
        let mut dc = DcBlock { x: b[0], y: 0.0 };
        let len = (FS * 8.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            let sweep = 2.5 * (std::f64::consts::PI * u).sin().powi(2);
            master.tick(note(82.41), &mut a);
            for &at in master.cycle_starts() {
                slave.sync(at);
            }
            slave.tick(note(82.41) + 0.1 + sweep, &mut b);
            out.push((dc.run(b[0]) * fade_of(i, len) * 0.12) as f32);
        }
    }
    {
        // The MSK 013's soft sync: one oscillator's square into the other's
        // sync, the second swept slowly from a fifth below the first to a
        // fifth above. It pulls into step over part of the sweep and
        // wanders through longer patterns elsewhere. The second's sine.
        let mut master = circuit_vco::msk013::Oscillator::new(FS, Default::default(), 24);
        let mut slave = circuit_vco::msk013::Oscillator::new(FS, Default::default(), 25);
        let len = (FS * 12.0) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            master.tick(note(880.0));
            for &at in master.cycle_starts() {
                slave.sync(at);
            }
            let y = slave.tick(note(880.0) - 0.585 + 1.17 * u)[2];
            out.push((y * fade_of(i, len) * 0.1) as f32);
        }
    }
    {
        // A Minimoog sawtooth with a sub-oscillator one octave down, then two.
        for octaves in [1, 2] {
            let mut osc: Box<dyn Source> = Box::new(Oscillator::new(FS, Unit::nominal(), Settings::default(), 26));
            let mut sub = SubOscillator::new(FS, octaves, osc.latency());
            let mut dc = DcBlock { x: 0.0, y: 0.0 };
            let mut y = [0.0; 8];
            let len = (FS * 3.0) as usize;
            for i in 0..len {
                osc.tick(note(220.0), &mut y);
                let low = sub.tick(osc.cycle_starts()) - 0.5;
                out.push(((dc.run(y[0]) * 0.15 + low * 0.25) * fade_of(i, len)) as f32);
            }
        }
    }
    write_wav(&format!("{dir}/sync_and_sub.wav"), &out);

    // 9. The filters, each on the Minimoog sawtooth (110 Hz) with the
    //    cutoff swept from 80 Hz to 8 kHz and back at a resonance of 0.7;
    //    then the OTA cascade's and state-variable filter's other
    //    responses the same way; then each filter that oscillates, played
    //    as a sine by its cutoff with no input.
    use circuit_vco::filter::{self, Filter};
    let mut out = Vec::new();
    let sweep = |f: &mut dyn Filter, seconds: f64, out: &mut Vec<f32>| {
        let mut osc = Oscillator::new(FS, Unit::nominal(), Settings::default(), 31);
        let mut dc = DcBlock { x: 0.0, y: 0.0 };
        let len = (FS * seconds) as usize;
        for i in 0..len {
            let u = i as f64 / len as f64;
            if i % 16 == 0 {
                f.set(80.0 * 100f64.powf((std::f64::consts::PI * u).sin().powi(2)), 0.7, 1.5);
            }
            let y = f.tick(dc.run(osc.tick(note(110.0))[0]) / 2.2);
            out.push((y * fade_of(i, len) * 0.3) as f32);
        }
    };
    for (_, mut f) in filter::all(FS) {
        sweep(f.as_mut(), 6.0, &mut out);
    }
    for (which, modes) in [(3usize, ["bp12", "hp12", "notch"]), (4usize, ["bp12", "hp12", "notch12"])] {
        let (_, mut f) = filter::all(FS).swap_remove(which);
        for mode in modes {
            f.set_mode(f.modes().iter().position(|m| *m == mode).unwrap());
            f.reset();
            sweep(f.as_mut(), 4.0, &mut out);
        }
    }
    for (_, mut f) in filter::all(FS) {
        let len = (FS * 3.0) as usize;
        for i in 0..len {
            let step = [0.0, 4.0, 7.0, 12.0, 16.0, 19.0][(6 * i / len).min(5)];
            if i % 16 == 0 {
                f.set(220.0 * 2f64.powf(step / 12.0), 1.05, 1.0);
            }
            let y = f.tick(if i == 0 { 0.5 } else { 0.0 });
            out.push((y * fade_of(i, len) * 0.4) as f32);
        }
    }
    write_wav(&format!("{dir}/filters.wav"), &out);
}
