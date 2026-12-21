//! Behaviour of the whole oscillator: tuning, tracking, drift, aliasing.

mod common;
use circuit_vco::minimoog::{Oscillator, Settings, Unit};
use circuit_vco::noise::Rng;
use common::cents;

const FS: f64 = 48000.0;

fn measured_hz(osc: &mut Oscillator, cv: f64, seconds: f64) -> f64 {
    let (start, _, _) = osc.cycle_times();
    let mut first = 0.0;
    for _ in 0..(FS * seconds) as usize {
        osc.tick(cv);
        let (cycles, _, last) = osc.cycle_times();
        if cycles == start + 1 {
            first = last;
        }
    }
    let (cycles, _, last) = osc.cycle_times();
    (cycles - start - 1) as f64 / (last - first) * FS
}

#[test]
fn tuned_and_tracking() {
    // A nominal unit, trimmed as `tune` does, against equal temperament.
    let mut osc = Oscillator::new(FS, Unit::nominal(), Settings::ideal(), 1);
    println!("scale trim {:.4}, range offset {:.4} V", osc.scale_trim, osc.cv_offset);
    assert!(osc.scale_trim > 0.85 && osc.scale_trim < 1.0, "SCALE trimmer out of its travel");
    for octave in -4..=5 {
        let cv = octave as f64;
        let want = 261.6256 * 2f64.powf(cv);
        let got = measured_hz(&mut osc, cv, (20.0 / want).max(0.2));
        let predicted = osc.frequency_for_cv(cv);
        println!("{cv:+.0} V: {got:9.3} Hz, {:+6.2} cents", cents(got / want));
        assert!(cents(got / predicted).abs() < 0.02, "engine and its own formula disagree");
        // In tune through the middle; the top octaves are allowed to go off,
        // as on the instrument.
        if (-3..=2).contains(&octave) {
            assert!(cents(got / want).abs() < 3.0);
        }
    }
}

#[test]
fn units_differ_but_tune_up() {
    let mut rng = Rng::new(7);
    for n in 0..6 {
        let unit = Unit::drawn(&mut rng, 1.0);
        let osc = Oscillator::new(FS, unit, Settings::ideal(), n);
        let mid = cents(osc.frequency_for_cv(0.0) / 261.6256);
        let low = cents(osc.frequency_for_cv(-3.0) / (261.6256 / 8.0));
        let high = cents(osc.frequency_for_cv(4.0) / (261.6256 * 16.0));
        println!("unit {n}: scale {:.4}, C4 {mid:+.2}, C1 {low:+.2}, C8 {high:+.2} cents", osc.scale_trim);
        assert!(mid.abs() < 0.01);
        assert!(low.abs() < 5.0);
    }
}

#[test]
fn warm_up_drift() {
    // Switched on cold: pitch against time as the board warms by 12 K.
    let mut settings = Settings::ideal();
    settings.ambient = 22.0;
    settings.warm_rise = 12.0;
    let mut warm = Oscillator::new(FS, Unit::nominal(), settings.clone(), 1);
    let reference = warm.frequency_for_cv(0.0);
    settings.powered_for = 0.0;
    let mut cold = Oscillator::new(FS, Unit::nominal(), settings, 1);
    // Trimmed warm, as on the bench.
    cold.scale_trim = warm.scale_trim;
    cold.cv_offset = warm.cv_offset;
    let at_switch_on = cents(cold.frequency_for_cv(0.0) / reference);
    println!("at switch-on: {at_switch_on:+.1} cents from its warm pitch ({:.1} C)", cold.board_temperature());
    assert!(at_switch_on.abs() > 1.0 && at_switch_on.abs() < 60.0);
    let _ = measured_hz(&mut warm, 0.0, 0.05);
}

/// Level in dB of the component at `hz`, relative to a full-scale sine of
/// amplitude 1, using a Blackman-Harris window.
fn level_db(x: &[f64], hz: f64) -> f64 {
    let n = x.len() as f64;
    let (mut re, mut im, mut wsum) = (0.0, 0.0, 0.0);
    for (i, v) in x.iter().enumerate() {
        let p = 2.0 * std::f64::consts::PI * i as f64 / (n - 1.0);
        let w = 0.35875 - 0.48829 * p.cos() + 0.14128 * (2.0 * p).cos() - 0.01168 * (3.0 * p).cos();
        let ph = 2.0 * std::f64::consts::PI * hz / FS * i as f64;
        re += w * v * ph.cos();
        im += w * v * ph.sin();
        wsum += w;
    }
    20.0 * (2.0 * (re * re + im * im).sqrt() / wsum).log10()
}

#[test]
fn aliasing() {
    // A high note whose harmonics fold back between the true ones.
    let mut osc = Oscillator::new(FS, Unit::nominal(), Settings::ideal(), 1);
    let current = 120e-6;
    osc.set_current(Some(current));
    let f0 = osc.frequency_for_current(current);
    let count = 1 << 15;
    let mut out: [Vec<f64>; 3] = [Vec::new(), Vec::new(), Vec::new()];
    for i in 0..count + 1000 {
        let y = osc.tick(0.0);
        if i >= 1000 {
            for c in 0..3 {
                out[c].push(y[c]);
            }
        }
    }
    for (c, name) in ["saw", "tri", "rect"].iter().enumerate() {
        let fundamental = level_db(&out[c], f0);
        // Harmonics above Nyquist land at |k f0 - m fs|. Look at those that
        // land below 18 kHz, well away from any true harmonic.
        let mut worst = f64::NEG_INFINITY;
        for k in ((FS / 2.0 / f0) as usize + 1)..400 {
            let f = k as f64 * f0;
            let folded = (f - (f / FS).round() * FS).abs();
            if folded > 18000.0 || folded < 20.0 {
                continue;
            }
            let nearest = (folded / f0).round() * f0;
            if (folded - nearest).abs() < 40.0 {
                continue;
            }
            worst = worst.max(level_db(&out[c], folded));
        }
        println!("{name}: fundamental {fundamental:.1} dB, worst alias {:.1} dB below it", fundamental - worst);
        assert!(fundamental - worst > 85.0);
    }
}
