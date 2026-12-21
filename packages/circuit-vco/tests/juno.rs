//! The Juno-6/60 ramp generator against ngspice runs of its circuit.

mod common;
use circuit_vco::juno::dco::{KEY_VOLTS_PER_HZ, R36};
use circuit_vco::juno::{MasterClock, Voice};
use circuit_vco::render::LATENCY;

const FS: f64 = 48000.0;

/// A voice clocked at exactly `freq` with charging current `iexpo`.
fn voice(freq: f64, iexpo: f64) -> (Voice, MasterClock) {
    let clock = MasterClock { hz: freq * 1000.0 };
    let mut v = Voice::new(FS, &clock, freq);
    v.set_divisor(1000);
    v.key_volts = iexpo * R36;
    (v, clock)
}

fn compare(name: &str, limit_db: f64) {
    let path = format!("{}/tests/data/juno_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).expect("run spice/juno/calibrate.py first"));
    let (freq, iexpo) = (data.get("freq").num(), data.get("iexpo").num());
    let (lead, span) = (data.get("lead").num(), data.get("span").num());
    let (mut v, clock) = voice(freq, iexpo);
    let total = ((span + lead + 6.0 / freq) * FS) as usize + 8 * LATENCY;
    let mut ours = Vec::new();
    let mut resets = Vec::new();
    let mut seen = 0;
    for _ in 0..total {
        ours.push(v.tick(&clock)[0]);
        let (cycles, _, last) = v.cycle_times();
        if cycles > seen {
            seen = cycles;
            resets.push(last);
        }
    }
    // Line ngspice's clock edge up with one of the model's, once it has settled.
    let anchor = *resets.iter().find(|&&r| r > lead * FS + 3.0 * LATENCY as f64 && r > 4.0 / freq * FS).unwrap();
    let from = (anchor - lead * FS).ceil() as usize + 2 * LATENCY;
    let to = ((anchor + span * FS).floor() as usize - 2 * LATENCY).min(total - 2 * LATENCY);
    assert!(to > from + 100);
    let times = common::numbers(&data, &["saw", "t"]);
    let volts = common::numbers(&data, &["saw", "v"]);
    // ngspice's time zero is the middle of the clock edge; the model's reset
    // starts at the beginning of that edge.
    let origin = anchor + circuit_vco::juno::calib::EDGE_LEAD_US * 1e-6 * FS;
    let spice = common::render_knots(&times, &volts, origin, to + 1, FS);
    let mine: Vec<f64> = (from..to).map(|n| ours[n + LATENCY]).collect();
    let theirs = &spice[from..to];
    let mean = theirs.iter().sum::<f64>() / theirs.len() as f64;
    let ac: Vec<f64> = theirs.iter().map(|x| x - mean).collect();
    let err: Vec<f64> = mine.iter().zip(theirs).map(|(a, b)| a - b).collect();
    let worst = err.iter().fold(0.0f64, |m, e| m.max(e.abs()));
    if std::env::var("WAVE_DEBUG").is_ok() {
        let mut order: Vec<usize> = (0..err.len()).collect();
        order.sort_by(|a, b| err[*b].abs().partial_cmp(&err[*a].abs()).unwrap());
        for ph in [0.02, 0.1, 0.3, 0.45, 0.49, 0.51, 0.55, 0.7, 0.9, 0.98] {
            let i = ((anchor + (1.0 + ph) * FS / freq) as usize).saturating_sub(from);
            if i < err.len() {
                println!("   phase {ph:.2}: error {:+.2} mV", err[i] * 1e3);
            }
        }
        for &i in order.iter().take(2) {
            let phase = ((i + from) as f64 - anchor) * freq / FS;
            println!("   error {:+.1} mV at cycle {:.4} (ours {:.4}, ngspice {:.4})", err[i] * 1e3, phase, mine[i], theirs[i]);
        }
    }
    let db = 20.0 * (common::rms(&err) / common::rms(&ac)).log10();
    let (lo, hi) = theirs.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(l, h), x| (l.min(*x), h.max(*x)));
    println!("{name:14} {freq:7.1} Hz: error {db:6.1} dB of the signal, worst {:6.2} mV (ngspice swings {lo:.2} to {hi:.2} V)", worst * 1e3);
    assert!(db < limit_db);
}

#[test]
fn calibration_points() {
    compare("a55", -55.0);
    compare("c8", -60.0);
}

#[test]
fn other_pitches_and_levels() {
    compare("a440", -60.0);
    compare("mid_low_level", -50.0);
}

#[test]
fn driven_into_the_op_amp_limit() {
    // A key voltage 8 % too high: the ramp runs into the op-amp's output
    // limit before the clock resets it. The model holds the ramp at the
    // limit; what the saturated integrator really does is only roughly
    // followed, and depends on the op-amp stand-in in the ngspice deck too.
    compare("high", -38.0);
}

#[test]
fn level_and_what_the_reset_leaves() {
    // Slow enough that samples resolve the ramp's ends.
    let (mut v, clock) = voice(110.0, 110.0 * KEY_VOLTS_PER_HZ / R36);
    let mut out = Vec::new();
    for _ in 0..48000 {
        out.push(v.tick(&clock)[0]);
    }
    // Sample extremes overshoot at a band-limited edge, so fit a straight
    // line to the middle of one cycle and extend it to the cycle's ends.
    let (_, _, last) = v.cycle_times();
    let period = FS / 110.0;
    let start = last - 3.0 * period + LATENCY as f64; // output samples come late
    let (mut sx, mut sy, mut sxx, mut sxy, mut m) = (0.0, 0.0, 0.0, 0.0, 0.0);
    for i in (start + 0.2 * period) as usize..(start + 0.8 * period) as usize {
        let (x, y) = (i as f64 - start, out[i]);
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        m += 1.0;
    }
    let slope = (m * sxy - sx * sy) / (m * sxx - sx * sx);
    let hi = (sy - slope * sx) / m;
    let lo = hi + slope * period;
    println!("110 Hz: ramp from {hi:.2} V to {lo:.2} V, {:.2} V peak to peak", hi - lo);
    // The service notes ask for 12 V peak to peak at TP3.
    assert!((hi - lo - 12.0).abs() < 0.25);
    assert!(lo > -13.4, "inside the op-amp's swing");
    assert!(hi < -0.5 && hi > -1.6, "the reset stops short of zero");
}

#[test]
fn pitch_is_a_whole_division_of_the_clock() {
    let clock = MasterClock::default();
    let mut worst: f64 = 0.0;
    for semitone in 0..=60 {
        let want = 261.6256 * 2f64.powf((semitone as f64 - 12.0) / 12.0); // C3 to C8
        let v = Voice::new(FS, &clock, want);
        let cents = common::cents(v.frequency(&clock) / want);
        worst = worst.max(cents.abs());
        if semitone % 12 == 0 {
            println!("{want:8.2} Hz wanted, {:8.2} Hz produced: {cents:+.2} cents", v.frequency(&clock));
        }
    }
    println!("worst over C3 to C8: {worst:.2} cents");
    assert!(worst < 2.5);
}

#[test]
fn aliasing() {
    let freq = 3135.96; // G7
    let (mut v, clock) = voice(freq, freq * KEY_VOLTS_PER_HZ / R36);
    let mut out = Vec::new();
    for i in 0..(1 << 15) + 2000 {
        let y = v.tick(&clock);
        if i >= 2000 {
            out.push(y);
        }
    }
    for (c, name) in ["ramp", "sub-oscillator"].iter().enumerate() {
        let x: Vec<f64> = out.iter().map(|y| y[c]).collect();
        let f0 = if c == 0 { freq } else { freq / 2.0 };
        let margin = common::alias_margin_db(&x, f0, FS);
        println!("{name}: worst alias {margin:.1} dB below the fundamental");
        assert!(margin > 85.0);
    }
}
