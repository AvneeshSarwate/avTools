//! The filters: where their corners and slopes fall, how well they tune,
//! that nothing makes them run away, and how much they alias.

mod common;
use circuit_vco::filter::{self, Filter, Oversampled};
use circuit_vco::noise::Rng;

const FS: f64 = 48000.0;

/// Gain in dB at `hz` for a quiet sine, once the filter has settled.
fn gain_db(f: &mut dyn Filter, hz: f64) -> f64 {
    f.reset();
    let level = 0.01;
    let n = 1 << 13;
    let out: Vec<f64> = (0..n + 6000)
        .map(|i| f.tick(level * (2.0 * std::f64::consts::PI * hz * i as f64 / FS).sin()))
        .skip(6000)
        .collect();
    common::level_db(&out, hz, FS) - 20.0 * level.log10()
}

#[test]
fn corners_and_slopes() {
    for (name, mut f) in filter::all(FS) {
        for (m, mode) in f.modes().iter().enumerate() {
            f.set_mode(m);
            f.set(1000.0, 0.0, 1.0);
            let g: Vec<f64> = [125.0, 250.0, 1000.0, 4000.0, 8000.0].iter().map(|&hz| gain_db(f.as_mut(), hz)).collect();
            println!("{name:14} {mode:8}: {:6.1} dB at 125 Hz, {:6.1} at 250, {:6.1} at 1 kHz, {:6.1} at 4 kHz, {:6.1} at 8 kHz", g[0], g[1], g[2], g[3], g[4]);
            let (above, below) = (g[4] - g[3], g[0] - g[1]);
            let order: f64 = mode.trim_start_matches(|c: char| c.is_alphabetic()).parse().unwrap_or(0.0);
            if mode.starts_with("lp") && order > 0.0 {
                // Far above the corner a low-pass falls at its stated rate.
                assert!((above + order).abs() < 0.2 * order, "{name} {mode}: {above:.1} dB per octave");
                assert!(g[0].abs() < 1.0, "{name} {mode}: pass band {:.1} dB", g[0]);
            }
            if mode.starts_with("hp") {
                assert!((below + order).abs() < 0.2 * order, "{name} {mode}: {below:.1} dB per octave");
                assert!(g[4].abs() < 1.0, "{name} {mode}: pass band {:.1} dB", g[4]);
            }
            if mode.starts_with("bp") {
                assert!(g[2] > g[0] + 6.0 && g[2] > g[4] + 6.0, "{name} {mode}");
            }
            if mode.starts_with("notch") {
                assert!(g[2] < -20.0 && g[0].abs() < 1.5 && g[4].abs() < 1.5, "{name} {mode}");
            }
        }
    }
}

/// Frequency the filter rings at after an impulse of size `kick`, from its
/// zero crossings between `from` and `to` seconds, and its peak there.
fn ring_hz(f: &mut dyn Filter, kick: f64, from: f64, to: f64) -> Option<(f64, f64)> {
    let (a, b) = ((from * FS) as usize, (to * FS) as usize);
    let out: Vec<f64> = (0..b).map(|i| f.tick(if i == 0 { kick } else { 0.0 })).skip(a).collect();
    let peak = out.iter().fold(0.0f64, |m, v| m.max(v.abs()));
    // The ringing may ride on a slow tail that never crosses zero: count
    // the crossings of its sample-to-sample change.
    let out: Vec<f64> = out.windows(2).map(|w| w[1] - w[0]).collect();
    let mut crossings = Vec::new();
    for i in 1..out.len() {
        if out[i - 1] < 0.0 && out[i] >= 0.0 {
            crossings.push(i as f64 - out[i] / (out[i] - out[i - 1]));
        }
    }
    if crossings.len() < 3 || peak < 1e-12 {
        return None;
    }
    Some(((crossings.len() - 1) as f64 * FS / (crossings[crossings.len() - 1] - crossings[0]), peak))
}

#[test]
fn resonance_is_in_tune() {
    // Just short of oscillating and barely excited, so the filter is in
    // its linear range: where it rings against where it was asked to.
    for (name, mut f) in filter::all(FS) {
        if name == "juno" {
            // Its resonance follows the Juno's slider: at 0.99 it is
            // already oscillating. Its tuning shows in `self_oscillation`.
            continue;
        }
        let mut line = format!("{name:14}");
        let mut worst: f64 = 0.0;
        for hz in [110.0, 440.0, 1760.0, 7040.0] {
            f.reset();
            f.set(hz, 0.99, 1.0);
            match ring_hz(f.as_mut(), 1e-4, 0.02, 0.22) {
                Some((rate, _)) => {
                    let cents = common::cents(rate / hz);
                    worst = worst.max(cents.abs());
                    line += &format!("  {hz:5.0} Hz: {cents:+7.1} cents");
                }
                None => line += &format!("  {hz:5.0} Hz: does not ring"),
            }
        }
        println!("{line}");
        // The diode ladder's fit is its own; the rest are built to track.
        let limit = if name == "diode ladder" { 150.0 } else { 10.0 };
        assert!(worst < limit, "{name}: {worst:.1} cents");
    }
}

#[test]
fn self_oscillation() {
    // Past full resonance each filter should settle to a steady tone of a
    // sensible size. Saturation pulls the pitch a little.
    for (name, mut f) in filter::all(FS) {
        let mut line = format!("{name:14}");
        for hz in [110.0, 440.0, 1760.0, 7040.0] {
            f.reset();
            f.set(hz, 1.05, 1.0);
            match ring_hz(f.as_mut(), 0.5, 1.0, 1.5) {
                Some((rate, peak)) if peak > 1e-3 => {
                    let cents = common::cents(rate / hz);
                    line += &format!("  {hz:5.0} Hz: {cents:+6.1} cents, peak {peak:.2}");
                    assert!(peak < 4.0, "{name} at {hz} Hz: peak {peak}");
                    assert!(cents.abs() < 40.0, "{name} at {hz} Hz: {cents} cents");
                }
                _ => line += &format!("  {hz:5.0} Hz: does not oscillate"),
            }
        }
        println!("{line}");
    }
}

#[test]
fn nothing_makes_them_run_away() {
    for (name, mut f) in filter::all(FS) {
        for m in 0..f.modes().len() {
            f.set_mode(m);
            f.reset();
            let mut rng = Rng::new(7 + m as u64);
            let mut peak: f64 = 0.0;
            for i in 0..2 * FS as usize {
                if i % 32 == 0 {
                    // Jumps anywhere in the audio band, up to past full
                    // resonance and hard drive.
                    let cutoff = 20.0 * 1000f64.powf(rng.uniform());
                    f.set(cutoff, 1.2 * rng.uniform(), 0.25 * 32f64.powf(rng.uniform()));
                }
                let y = f.tick(4.0 * (2.0 * rng.uniform() - 1.0));
                assert!(y.is_finite(), "{name} mode {m}: not a number at sample {i}");
                peak = peak.max(y.abs());
            }
            println!("{name:14} {:8}: peak {peak:6.1} under noise at four times nominal level", f.modes()[m]);
            assert!(peak < 200.0, "{name} mode {m}");
        }
    }
}

#[test]
fn aliasing_when_driven() {
    let f0 = 1244.5;
    for (name, mut f) in filter::all(FS) {
        for f0 in [f0, 4186.0] {
            f.reset();
            f.set(12000.0, 0.5, 4.0);
            let out: Vec<f64> = (0..(1 << 15) + 8000)
                .map(|i| f.tick((2.0 * std::f64::consts::PI * f0 * i as f64 / FS).sin()))
                .skip(8000)
                .collect();
            let third = common::level_db(&out, 3.0 * f0, FS) - common::level_db(&out, f0, FS);
            let margin = common::alias_margin_db(&out, f0, FS);
            println!("{name:14} {f0:6.1} Hz at four times nominal drive: third harmonic {third:6.1} dB, worst alias {margin:5.1} dB below the fundamental");
            assert!(margin > 60.0, "{name}");
        }
    }
}

#[test]
fn latency_is_as_stated() {
    for factor in [1, 2, 4] {
        let mut f = Oversampled::<filter::StateVariable>::with_factor(FS, factor);
        f.set(20000.0, 0.0, 1.0);
        let out: Vec<f64> = (0..200).map(|i| f.tick(if i == 0 { 1e-3 } else { 0.0 })).collect();
        let (at, _) = out.iter().enumerate().fold((0, 0.0f64), |b, (i, v)| if v.abs() > b.1 { (i, v.abs()) } else { b });
        println!("x{factor}: stated {:.1} samples, impulse peaks at {at}", f.latency());
        assert!((at as f64 - f.latency()).abs() < 1.5);
    }
}
