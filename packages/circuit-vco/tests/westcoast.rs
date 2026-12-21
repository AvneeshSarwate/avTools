//! The wavefolder oscillator against ngspice runs of the folder circuit fed
//! with the same sine.

mod common;
use circuit_vco::render::LATENCY;
use circuit_vco::westcoast::{Oscillator, Settings, Shape};

const FS: f64 = 48000.0;

fn compare(name: &str, limit_db: f64) {
    compare_at(name, limit_db, FS);
}

fn compare_at(name: &str, limit_db: f64, fs: f64) {
    let path = format!("{}/tests/data/folder_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).expect("run spice/buchla259/reference.py first"));
    let (amp, freq, span) = (data.get("amp").num(), data.get("freq").num(), data.get("span").num());
    let settings = Settings { shape: Shape::Sine, level: amp, pitch_wander_cents: 0.0 };
    let mut osc = Oscillator::new(fs, settings, 1);
    let pitch = (freq / 261.6256f64).log2();
    let total = (span * fs) as usize;
    let delay = osc.latency();
    let ours: Vec<f64> = (0..total + delay).map(|_| osc.tick(pitch)[0]).collect();
    // ngspice's output already includes the capacitor's roll-off; sample it
    // through the same kernel. Both start their sine at time zero.
    let times = common::numbers(&data, &["out", "t"]);
    let volts = common::numbers(&data, &["out", "v"]);
    let spice = common::render_knots(&times, &volts, 0.0, total - 2 * LATENCY, fs);
    let from = 6 * LATENCY;
    let to = spice.len();
    let mine: Vec<f64> = (from..to).map(|n| ours[n + delay]).collect();
    let theirs = &spice[from..to];
    let err: Vec<f64> = mine.iter().zip(theirs).map(|(a, b)| a - b).collect();
    let worst = err.iter().fold(0.0f64, |m, e| m.max(e.abs()));
    let db = 20.0 * (common::rms(&err) / common::rms(theirs)).log10();
    println!("{name:7} {amp:4.1} V at {freq:6.1} Hz, {fs} Hz rate: error {db:6.1} dB of the signal, worst {:6.2} mV", worst * 1e3);
    assert!(db < limit_db);
}

#[test]
fn against_spice() {
    // At 48 kHz what limits the match, once the wave is folded hard, is how
    // closely a digital filter can follow the circuit's output low-pass near
    // the top of the band; at 192 kHz the folding circuit itself shows through.
    compare("gentle", -60.0);
    compare("mid", -45.0);
    compare("full", -45.0);
    compare("high", -35.0);
    for name in ["gentle", "mid", "full", "high"] {
        compare_at(name, -50.0, 192000.0);
    }
}

#[test]
fn aliasing() {
    // Before the capacitor's roll-off would hide it: a triangle folded hard.
    for shape in [Shape::Sine, Shape::Triangle] {
        let mut osc = Oscillator::new(FS, Settings { shape, level: 9.0, pitch_wander_cents: 0.0 }, 1);
        osc.stage.folder.c = 1e-12; // corner at 133 kHz: effectively no roll-off
        osc.stage.update_circuit();
        let freq = 1244.5;
        let pitch = (freq / 261.6256f64).log2();
        let mut out = Vec::new();
        for i in 0..(1 << 15) + 2000 {
            let y = osc.tick(pitch);
            if i >= 2000 {
                out.push(y[0]);
            }
        }
        let margin = common::alias_margin_db(&out, freq, FS);
        println!("{shape:?}: worst alias {margin:.1} dB below the fundamental");
        assert!(margin > 80.0);
    }
}
