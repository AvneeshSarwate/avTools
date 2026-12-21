//! The engine's three outputs, sample for sample, against ngspice waveforms
//! of the transistor-level circuit rendered through the same band-limiting
//! kernel. Only the first case is a calibration point.

mod common;
use circuit_vco::kernel;
use circuit_vco::minimoog::{Oscillator, Settings, Unit};
use circuit_vco::render::{Channel, LATENCY};

const FS: f64 = 48000.0;

/// Renders straight-line knots (seconds, volts) to samples, with knot time 0
/// placed at sample time `origin`. Returns samples `0..count`.
fn render(times: &[f64], volts: &[f64], origin: f64, count: usize) -> Vec<f64> {
    let k = kernel::shared();
    let mut ch = Channel::new(volts[0]);
    let mut out = Vec::new();
    let drain = |ch: &mut Channel, out: &mut Vec<f64>| {
        while out.len() < count && ch.time() >= (out.len() + LATENCY) as f64 {
            out.push(ch.pop());
        }
    };
    for (t, v) in times.iter().zip(volts) {
        let target = origin + t * FS;
        if target <= ch.time() {
            continue;
        }
        // One sample at a time, so the ring buffer is never overrun.
        let (t0, v0) = (ch.time(), ch.value());
        loop {
            let next = (ch.time().floor() + 1.0).min(target);
            let value = if next >= target { *v } else { v0 + (v - v0) * (next - t0) / (target - t0) };
            ch.line_to(k, next, value);
            drain(&mut ch, &mut out);
            if next >= target {
                break;
            }
        }
    }
    out
}

fn rms(x: &[f64]) -> f64 {
    (x.iter().map(|v| v * v).sum::<f64>() / x.len() as f64).sqrt()
}

fn compare(name: &str, pitch_limit_cents: f64, limits_db: [f64; 3]) {
    let path = format!("{}/tests/data/wave_{name}.json", env!("CARGO_MANIFEST_DIR"));
    let data = common::parse(&std::fs::read_to_string(path).expect("run spice/reference_waves.py first"));
    let current = data.get("iexpo").num();
    let mut settings = Settings::ideal();
    settings.ambient = data.get("temp").num();
    settings.width_bias = data.get("width").num();
    let mut unit = Unit::nominal();
    unit.c1_tempco = 0.0; // ngspice's capacitor has none
    let mut osc = Oscillator::new(FS, unit, settings, 1);
    // Pitch first: the model against ngspice at this operating point.
    let spice_hz = data.get("freq").num();
    let pitch_error = common::cents(osc.frequency_for_current(current) / spice_hz);
    println!("{name:14} pitch: {:+.3} cents from ngspice ({spice_hz:.2} Hz)", pitch_error);
    assert!(pitch_error.abs() < pitch_limit_cents);
    // Then the shapes, with that small pitch difference taken out so it does
    // not build up into a phase error over the comparison.
    let mut current = current;
    for _ in 0..3 {
        current *= spice_hz / osc.frequency_for_current(current);
    }
    osc.set_current(Some(current));

    let span = data.get("span").num();
    let lead = data.get("lead").num();
    let period = 1.0 / osc.frequency_for_current(current);
    // Let the engine run a little, then line ngspice's reset up with one of its own.
    let total = ((span + lead + 2.0 * period) * FS) as usize + 6 * LATENCY;
    let mut engine: [Vec<f64>; 3] = [Vec::new(), Vec::new(), Vec::new()];
    let mut fires = Vec::new();
    let mut seen = 0;
    for _ in 0..total {
        let y = osc.tick(0.0);
        for c in 0..3 {
            engine[c].push(y[c]);
        }
        let (cycles, _, last) = osc.cycle_times();
        if cycles > seen {
            seen = cycles;
            fires.push(last);
        }
    }
    // The first engine reset late enough to have ngspice's lead-in before it.
    let anchor = *fires.iter().find(|&&f| f > lead * FS + 3.0 * LATENCY as f64).expect("no reset to align on");
    let from = (anchor - lead * FS).ceil() as usize + 2 * LATENCY;
    let to = ((anchor + span * FS).floor() as usize - 2 * LATENCY).min(total - 2 * LATENCY);
    assert!(to > from + 100, "comparison window too short");

    for (c, key) in ["saw", "tri", "rect"].iter().enumerate() {
        let times = common::numbers(&data, &[key, "t"]);
        let volts = common::numbers(&data, &[key, "v"]);
        let spice = render(&times, &volts, anchor, to + 1);
        // The engine's samples come LATENCY late.
        let ours: Vec<f64> = (from..to).map(|n| engine[c][n + LATENCY]).collect();
        let theirs = &spice[from..to];
        let mean = theirs.iter().sum::<f64>() / theirs.len() as f64;
        let ac: Vec<f64> = theirs.iter().map(|v| v - mean).collect();
        let err: Vec<f64> = ours.iter().zip(theirs).map(|(a, b)| a - b).collect();
        let worst = err.iter().fold(0.0f64, |m, e| m.max(e.abs()));
        if std::env::var("WAVE_DEBUG").is_ok() {
            // Largest errors and where in the cycle they fall.
            let mut order: Vec<usize> = (0..err.len()).collect();
            order.sort_by(|a, b| err[*b].abs().partial_cmp(&err[*a].abs()).unwrap());
            for &i in order.iter().take(4) {
                let phase = ((i + from) as f64 - anchor) / (period * FS);
                println!("   {key}: error {:+.1} mV at cycle {:.4} (ours {:.4}, ngspice {:.4})", err[i] * 1e3, phase, ours[i], theirs[i]);
            }
        }
        let db = 20.0 * (rms(&err) / rms(&ac)).log10();
        println!("{name:14} {key:4}: error {db:6.1} dB of the signal, worst {:6.2} mV over {} samples", worst * 1e3, to - from);
        assert!(db < limits_db[c], "{name} {key}: {db:.1} dB");
    }
}

#[test]
fn a220_calibration_point() {
    compare("a220", 0.05, [-55.0, -50.0, -45.0]);
}

#[test]
fn mid_warm_wide() {
    compare("mid_warm_wide", 0.5, [-50.0, -45.0, -40.0]);
}

#[test]
fn high_narrow() {
    compare("high_narrow", 0.5, [-50.0, -45.0, -40.0]);
}

#[test]
fn top() {
    compare("top", 0.5, [-50.0, -45.0, -40.0]);
}
