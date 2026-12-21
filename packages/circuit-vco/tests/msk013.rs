//! The MSK 013 sine oscillator against ngspice runs of its circuit.

mod common;
use circuit_vco::msk013::Shaper;

fn reference() -> common::Json {
    common::parse(
        &std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/data/msk013_ref.json"))
            .expect("run spice/msk013/calibrate.py first"),
    )
}

#[test]
fn shaper_curve_against_spice() {
    let data = reference();
    for (key, celsius) in [("25.0", 25.0), ("45.0", 45.0)] {
        let mix = common::numbers(&data, &["static", key, "mix"]);
        let both = common::numbers(&data, &["static", key, "both"]);
        let shaper = Shaper { celsius, ..Shaper::default() };
        let (mut worst, mut at) = (0.0f64, 0.0);
        for (m, b) in mix.iter().zip(&both) {
            // Beyond about 2.7 V the protection zeners across the chain begin
            // to conduct, which the model leaves out.
            if m.abs() > 2.6 {
                continue;
            }
            let e = (shaper.sine(*m) - b).abs();
            if e > worst {
                worst = e;
                at = *m;
            }
        }
        println!("{celsius} C: worst difference {:.1} mV, at {at:+.3} V on the mixer", worst * 1e3);
        // Away from 25 C the match is looser: something in the card's
        // temperature behaviour is not carried over (about 0.4 % in level).
        assert!(worst < if celsius == 25.0 { 0.008 } else { 0.02 });
    }
}

use circuit_vco::msk013::{Oscillator, Settings};
use circuit_vco::render::LATENCY;
use common::cents;

const FS: f64 = 48000.0;

#[test]
fn pitch_against_spice() {
    let data = reference();
    for key in ["sweep", "temps"] {
        let rows = data.get(key);
        for i in 0..rows.len() {
            let row = rows.at(i);
            let (current, spice, temp) = (row.get("iexpo").num(), row.get("freq").num(), row.get("temp").num());
            let mut osc = Oscillator::new(FS, Settings { celsius: temp, ..Settings::ideal() }, 1);
            osc.set_current(Some(current));
            for _ in 0..(FS * (8.0 / spice).max(0.2)) as usize {
                osc.tick(0.0);
            }
            let (cycles, first, last) = osc.cycle_times();
            let engine = (cycles - 1) as f64 / (last - first) * FS;
            println!("{current:9.3e} A {temp:4.0} C: ngspice {spice:9.3} Hz, model {:+.3} cents", cents(engine / spice));
            assert!(cents(engine / spice).abs() < 0.5);
        }
    }
}

/// The level setting that corresponds to the shaper's level pot at
/// rotation `x`: the mixer's gain is 0.68 x / (1 + x - x^2).
fn level_for_pot(x: f64) -> f64 {
    0.68 * x / (1.0 + x - x * x) * 5.589
}

fn compare(name: &str, limits_db: [f64; 3]) {
    let path = format!("{}/tests/data/msk013_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).unwrap());
    let (mut current, spice_hz) = (data.get("iexpo").num(), data.get("freq").num());
    let (lead, span) = (data.get("lead").num(), data.get("span").num());
    let settings = Settings { celsius: data.get("temp").num(), level: level_for_pot(data.get("xb").num()), ..Settings::ideal() };
    let mut osc = Oscillator::new(FS, settings, 1);
    println!("{name}: pitch {:+.3} cents from ngspice ({spice_hz:.2} Hz)", cents(osc.frequency_for_current(current) / spice_hz));
    assert!(cents(osc.frequency_for_current(current) / spice_hz).abs() < 1.0);
    for _ in 0..3 {
        current *= spice_hz / osc.frequency_for_current(current);
    }
    osc.set_current(Some(current));
    let delay = osc.latency();
    let total = ((span + lead + 6.0 / spice_hz) * FS) as usize + 8 * LATENCY;
    let mut ours: [Vec<f64>; 3] = [Vec::new(), Vec::new(), Vec::new()];
    let mut tops = Vec::new();
    let mut seen = 0;
    for _ in 0..total {
        let y = osc.tick(0.0);
        for c in 0..3 {
            ours[c].push(y[c]);
        }
        let (cycles, _, last) = osc.cycle_times();
        if cycles > seen {
            seen = cycles;
            tops.push(last);
        }
    }
    // ngspice's time zero is a top of its triangle; line it up with one of ours.
    let anchor = *tops.iter().find(|&&t| t > lead * FS + 3.0 * LATENCY as f64).unwrap();
    let from = (anchor - lead * FS).ceil() as usize + 2 * LATENCY;
    let to = ((anchor + span * FS).floor() as usize - 2 * LATENCY).min(total - 2 * LATENCY);
    assert!(to > from + 100);
    for (c, key) in ["tri", "square", "sine"].iter().enumerate() {
        let times = common::numbers(&data, &[key, "t"]);
        let volts = common::numbers(&data, &[key, "v"]);
        let spice = common::render_knots(&times, &volts, anchor, to + 1, FS);
        let mine: Vec<f64> = (from..to).map(|n| ours[c][n + delay]).collect();
        let theirs = &spice[from..to];
        let mean = theirs.iter().sum::<f64>() / theirs.len() as f64;
        let ac: Vec<f64> = theirs.iter().map(|x| x - mean).collect();
        let err: Vec<f64> = mine.iter().zip(theirs).map(|(a, b)| a - b).collect();
        let worst = err.iter().fold(0.0f64, |m, e| m.max(e.abs()));
        let db = 20.0 * (common::rms(&err) / common::rms(&ac)).log10();
        println!("   {key:6}: error {db:6.1} dB of the signal, worst {:7.2} mV", worst * 1e3);
        assert!(db < limits_db[c]);
    }
}

#[test]
fn waveforms_against_spice() {
    // Limits in order: triangle, square, sine.
    compare("clean_250", [-80.0, -40.0, -55.0]);
    compare("clean_2k", [-60.0, -35.0, -45.0]);
    compare("folded", [-70.0, -38.0, -40.0]);
    compare("warm_low_level", [-55.0, -35.0, -45.0]);
}

/// Harmonic `k`'s level against the fundamental, dB.
fn harmonic_db(x: &[f64], f0: f64, k: usize) -> f64 {
    common::level_db(x, k as f64 * f0, FS) - common::level_db(x, f0, FS)
}

#[test]
fn sine_purity_and_what_spoils_it() {
    let run = |settings: Settings| -> Vec<f64> {
        let mut osc = Oscillator::new(FS, settings, 1);
        let pitch = (220.0f64 / 261.6256).log2();
        (0..(1 << 15) + 4000).map(|_| osc.tick(pitch)[2]).skip(4000).collect()
    };
    let show = |name: &str, x: &[f64]| -> [f64; 2] {
        let h: Vec<f64> = (2..=5).map(|k| harmonic_db(x, 220.0, k)).collect();
        println!("{name:28}: harmonics 2 to 5 at {:6.1} {:6.1} {:6.1} {:6.1} dB", h[0], h[1], h[2], h[3]);
        [h[0], h[1]]
    };
    let best = show("level 0.1985 V", &run(Settings { level: 0.1985, ..Settings::ideal() }));
    let high = show("level 5 % high", &run(Settings { level: 0.1985 * 1.05, ..Settings::ideal() }));
    let offset = show("10 mV offset at the mixer", &run(Settings { level: 0.1985, offset: 0.010, ..Settings::ideal() }));
    // ngspice: third harmonic near -48 dB at the best level and near -40 dB
    // five per cent above it; a 10 mV offset brings the second to -30 dB.
    assert!(best[1] < -42.0);
    assert!(high[1] > best[1] + 4.0);
    assert!(offset[0] > -34.0 && offset[0] < -26.0);
}

#[test]
fn aliasing() {
    // A sine folded across several of the shaper's transistors, and the
    // same sent on through the wavefolder.
    let mut osc = Oscillator::new(FS, Settings { level: 1.5, fold_gain: Some(2.0), ..Settings::ideal() }, 1);
    let current = 45e-6;
    osc.set_current(Some(current));
    let f0 = osc.frequency_for_current(current);
    let out: Vec<[f64; 4]> = (0..(1 << 15) + 4000).map(|_| osc.tick(0.0)).skip(4000).collect();
    for (c, name) in [(0, "triangle"), (1, "square"), (2, "sine, folded in the shaper")] {
        let x: Vec<f64> = out.iter().map(|y| y[c]).collect();
        let margin = common::alias_margin_db(&x, f0, FS);
        println!("{name}: worst alias {margin:.1} dB below the fundamental");
        assert!(margin > 80.0);
    }
}

/// Soft sync as the module does it, against ngspice with the module's sync
/// parts in place: both settle into a repeating pattern, which is compared.
fn compare_synced(name: &str, limits_db: [f64; 2]) {
    let path = format!("{}/tests/data/msk013_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).unwrap());
    let (master, current) = (data.get("master").num(), data.get("iexpo").num());
    let (lead, span) = (data.get("lead").num(), data.get("span").num());
    let mut osc = Oscillator::new(FS, Settings::ideal(), 1);
    osc.set_current(Some(current));
    let delay = osc.latency();
    let settle = (0.25 * FS) as usize;
    let total = settle + ((lead + span) * FS) as usize + 8 * LATENCY;
    let (mut phase, step) = (0.37f64, master / FS);
    let mut ours: [Vec<f64>; 2] = [Vec::new(), Vec::new()];
    let mut pulses = Vec::new();
    for n in 0..total {
        let before = phase;
        phase += step;
        if phase >= 1.0 {
            phase -= 1.0;
            let at = (1.0 - before) / step;
            osc.sync(at);
            pulses.push(n as f64 + at);
        }
        let y = osc.tick(0.0);
        ours[0].push(y[0]);
        ours[1].push(y[1]);
    }
    let first = pulses.iter().position(|&p| p > settle as f64 + lead * FS + 3.0 * LATENCY as f64).unwrap();
    for (c, key) in ["tri", "square"].iter().enumerate() {
        let times = common::numbers(&data, &[key, "t"]);
        let volts = common::numbers(&data, &[key, "v"]);
        // Some patterns take two of the master's cycles to repeat, and
        // either pulse may be the one the reference starts from.
        let mut best = (f64::INFINITY, 0.0, 0.0);
        for anchor in [pulses[first], pulses[first + 1]] {
            let from = (anchor - lead * FS).ceil() as usize + 2 * LATENCY;
            let to = ((anchor + span * FS).floor() as usize - 2 * LATENCY).min(total - 2 * LATENCY);
            let spice = common::render_knots(&times, &volts, anchor, to + 1, FS);
            let mine: Vec<f64> = (from..to).map(|n| ours[c][n + delay]).collect();
            let theirs = &spice[from..to];
            let mean = theirs.iter().sum::<f64>() / theirs.len() as f64;
            let ac: Vec<f64> = theirs.iter().map(|x| x - mean).collect();
            let err: Vec<f64> = mine.iter().zip(theirs).map(|(a, b)| a - b).collect();
            let db = 20.0 * (common::rms(&err) / common::rms(&ac)).log10();
            let peak = |x: &[f64]| x.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
            if db < best.0 {
                best = (db, peak(theirs), peak(&mine));
            }
        }
        println!("{name} {key:6}: error {:6.1} dB of the signal; highest point ngspice {:.2} V, model {:.2} V", best.0, best.1, best.2);
        assert!(best.0 < limits_db[c]);
    }
}

#[test]
fn soft_sync_against_spice() {
    // Slave near 2 kHz. Masters at 1.7 and 1.9 kHz pull it into step; at
    // 700 Hz it runs three cycles to the master's one; at 1.3 kHz the
    // pattern takes two of the master's cycles to repeat.
    compare_synced("sync_1700", [-38.0, -30.0]);
    compare_synced("sync_1900", [-36.0, -30.0]);
    compare_synced("sync_700", [-30.0, -24.0]);
    compare_synced("sync_1300", [-25.0, -19.0]);
}

#[test]
#[ignore]
fn sync_probe() {
    // Prints the trigger's output and the triangle around one sync pulse,
    // at 1 MHz, to set beside `spice/msk013/sync.py look`.
    let fs = 1e6;
    let master: f64 = std::env::var("MASTER").ok().and_then(|s| s.parse().ok()).unwrap_or(1700.0);
    let mut osc = Oscillator::new(fs, Settings::ideal(), 1);
    osc.set_current(Some(54.795e-6));
    let (mut phase, step) = (0.37f64, master / fs);
    let mut log: Vec<(f64, f64)> = Vec::new();
    let mut pulses = Vec::new();
    let total = (0.03 * fs) as usize;
    for n in 0..total {
        let before = phase;
        phase += step;
        if phase >= 1.0 {
            phase -= 1.0;
            osc.sync((1.0 - before) / step);
            pulses.push(n as f64 + (1.0 - before) / step);
        }
        let y = osc.tick(0.0);
        log.push((osc.trigger_output().unwrap_or(0.0), y[0]));
    }
    let a = pulses[pulses.len() - 3];
    let delay = osc.latency() as f64;
    println!("    us    schm     tri");
    let mut us = -4.0;
    while us < 1500.0 {
        // `trigger_output` is read at the end of sample n, time n + 1.
        let at = a + us;
        let s = log[(at - 1.0).round() as usize].0;
        let tri = log[(at + delay).round() as usize].1;
        println!("{us:6.0} {s:8.3} {tri:8.3}");
        us += if us < 4.0 { 1.0 } else if us < 130.0 { 2.0 } else { 25.0 };
    }
}
