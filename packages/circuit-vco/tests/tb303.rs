//! The TB-303 oscillator against ngspice runs of its circuit.

mod common;
use circuit_vco::render::LATENCY;
use circuit_vco::tb303::{Oscillator, Settings};
use common::cents;

const FS: f64 = 48000.0;

fn reference() -> common::Json {
    common::parse(
        &std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/data/tb303_ref.json"))
            .expect("run spice/tb303/calibrate.py first"),
    )
}

#[test]
fn pitch_against_spice() {
    let data = reference();
    for key in ["sweep", "temps"] {
        let rows = data.get(key);
        for i in 0..rows.len() {
            let row = rows.at(i);
            let (current, spice, temp) = (row.get("iexpo").num(), row.get("freq").num(), row.get("temp").num());
            let mut settings = Settings::ideal();
            settings.celsius = temp;
            let mut osc = Oscillator::new(FS, settings, 1);
            let formula = osc.frequency_for_current(current);
            osc.set_current(Some(current));
            for _ in 0..(FS * (8.0 / spice).max(0.2)) as usize {
                osc.tick(0.0);
            }
            let (cycles, first, last) = osc.cycle_times();
            let engine = (cycles - 1) as f64 / (last - first) * FS;
            println!("{current:9.3e} A {temp:4.0} C: ngspice {spice:9.3} Hz, model {:+.3} cents", cents(engine / spice));
            assert!(cents(engine / formula).abs() < 0.01);
            // The lowest point is far below the instrument's range.
            let limit = if spice < 20.0 { 3.0 } else { 0.3 };
            assert!(cents(formula / spice).abs() < limit);
        }
    }
}

fn compare(name: &str, limits_db: [f64; 2]) {
    let path = format!("{}/tests/data/tb303_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).unwrap());
    let (mut current, spice_hz) = (data.get("iexpo").num(), data.get("freq").num());
    let (lead, span) = (data.get("lead").num(), data.get("span").num());
    let mut osc = Oscillator::new(FS, Settings::ideal(), 1);
    println!("{name:5} pitch: {:+.3} cents from ngspice ({spice_hz:.2} Hz)", cents(osc.frequency_for_current(current) / spice_hz));
    assert!(cents(osc.frequency_for_current(current) / spice_hz).abs() < 0.5);
    for _ in 0..3 {
        current *= spice_hz / osc.frequency_for_current(current);
    }
    osc.set_current(Some(current));
    // Let the square shaper's emitter capacitor settle, as ngspice's has.
    let settle = (0.5 * FS) as usize;
    let total = settle + ((span + lead + 4.0 / spice_hz) * FS) as usize + 8 * LATENCY;
    let mut ours: [Vec<f64>; 2] = [Vec::new(), Vec::new()];
    let mut fires = Vec::new();
    let mut seen = 0;
    for _ in 0..total {
        let y = osc.tick(0.0);
        ours[0].push(y[0]);
        ours[1].push(y[1]);
        let (cycles, _, last) = osc.cycle_times();
        if cycles > seen {
            seen = cycles;
            fires.push(last);
        }
    }
    let anchor = *fires.iter().find(|&&f| f > settle as f64 + lead * FS + 3.0 * LATENCY as f64).unwrap();
    let from = (anchor - lead * FS).ceil() as usize + 2 * LATENCY;
    let to = ((anchor + span * FS).floor() as usize - 2 * LATENCY).min(total - 2 * LATENCY);
    assert!(to > from + 100);
    for (c, key) in ["saw", "sq"].iter().enumerate() {
        let times = common::numbers(&data, &[key, "t"]);
        let volts = common::numbers(&data, &[key, "v"]);
        let spice = common::render_knots(&times, &volts, anchor, to + 1, FS);
        let mine: Vec<f64> = (from..to).map(|n| ours[c][n + LATENCY]).collect();
        let theirs = &spice[from..to];
        let mean = theirs.iter().sum::<f64>() / theirs.len() as f64;
        let ac: Vec<f64> = theirs.iter().map(|x| x - mean).collect();
        let err: Vec<f64> = mine.iter().zip(theirs).map(|(a, b)| a - b).collect();
        let worst = err.iter().fold(0.0f64, |m, e| m.max(e.abs()));
        let db = 20.0 * (common::rms(&err) / common::rms(&ac)).log10();
        println!("      {key:3}: error {db:6.1} dB of the signal, worst {:7.2} mV", worst * 1e3);
        if std::env::var("WAVE_DEBUG").is_ok() {
            let mut order: Vec<usize> = (0..err.len()).collect();
            order.sort_by(|a, b| err[*b].abs().partial_cmp(&err[*a].abs()).unwrap());
            for &i in order.iter().take(4) {
                let phase = ((i + from) as f64 - anchor) * spice_hz / FS;
                println!("         {:+.1} mV at cycle {:.4} (ours {:.4}, ngspice {:.4})", err[i] * 1e3, phase, mine[i], theirs[i]);
            }
        }
        assert!(db < limits_db[c]);
    }
}

#[test]
fn waveforms_against_spice() {
    compare("low", [-50.0, -40.0]);
    compare("mid", [-50.0, -45.0]);
    compare("high", [-50.0, -45.0]);
}

#[test]
fn square_narrows_as_pitch_rises() {
    // The fraction of each cycle the square spends high, once settled.
    let mut widths = Vec::new();
    for hz in [55.0, 220.0, 880.0] {
        let mut osc = Oscillator::new(FS, Settings::ideal(), 1);
        let pitch = (hz / 261.6256f64).log2();
        let mut high = 0usize;
        let n = FS as usize;
        for i in 0..2 * n {
            let y = osc.tick(pitch);
            if i >= n && y[1] > 7.0 {
                high += 1;
            }
        }
        let width = high as f64 / n as f64;
        println!("{hz:6.0} Hz: high for {:.1} % of the cycle", 100.0 * width);
        widths.push(width);
    }
    assert!(widths[0] > widths[1] && widths[1] > widths[2]);
    assert!(widths[0] > 0.45 && widths[2] < 0.40);
}

#[test]
fn aliasing() {
    let mut osc = Oscillator::new(FS, Settings::ideal(), 1);
    let current = 120e-6;
    osc.set_current(Some(current));
    let f0 = osc.frequency_for_current(current);
    let mut out = Vec::new();
    for i in 0..(1 << 15) + 24000 {
        let y = osc.tick(0.0);
        if i >= 24000 {
            out.push(y);
        }
    }
    for (c, name) in ["sawtooth", "square"].iter().enumerate() {
        let x: Vec<f64> = out.iter().map(|y| y[c]).collect();
        let margin = common::alias_margin_db(&x, f0, FS);
        println!("{name}: worst alias {margin:.1} dB below the fundamental");
        assert!(margin > 80.0);
    }
}
