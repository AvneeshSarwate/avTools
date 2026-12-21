//! How much of one core the oscillator needs: `cargo run --release --example bench`.

use circuit_vco::juno::{MasterClock, Voice};
use circuit_vco::minimoog::{Oscillator, Settings, Unit};
use std::time::Instant;

fn main() {
    let fs = 48000.0;
    println!("Minimoog oscillator: three outputs rendered, {fs} Hz, default drift and noise");
    for hz in [55.0, 220.0, 880.0, 3520.0, 8000.0] {
        let mut osc = Oscillator::new(fs, Unit::nominal(), Settings::default(), 1);
        let cv = (hz / 261.6256f64).log2();
        let seconds = 10.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for _ in 0..n {
            let y = osc.tick(cv);
            sum += y[0] + y[1] + y[2];
        }
        let took = start.elapsed().as_secs_f64();
        println!(
            "{hz:7.0} Hz: {:5.2} % of one core ({:.0} ns per sample, {:.0}x real time)  [{sum:.1}]",
            100.0 * took / seconds,
            1e9 * took / n as f64,
            seconds / took
        );
    }
    println!("Juno voice: ramp and sub-oscillator rendered, {fs} Hz");
    let clock = MasterClock::default();
    for hz in [55.0, 220.0, 880.0, 3520.0] {
        let mut voice = Voice::new(fs, &clock, hz);
        let seconds = 10.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for _ in 0..n {
            let y = voice.tick(&clock);
            sum += y[0] + y[1];
        }
        let took = start.elapsed().as_secs_f64();
        println!(
            "{hz:7.0} Hz: {:5.2} % of one core ({:.0} ns per sample, {:.0}x real time)  [{sum:.1}]",
            100.0 * took / seconds,
            1e9 * took / n as f64,
            seconds / took
        );
    }
    println!("TB-303 oscillator: sawtooth and square rendered, {fs} Hz");
    for hz in [55.0, 220.0, 880.0] {
        let mut osc = circuit_vco::tb303::Oscillator::new(fs, circuit_vco::tb303::Settings::default(), 1);
        let pitch = (hz / 261.6256f64).log2();
        let seconds = 10.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for _ in 0..n {
            let y = osc.tick(pitch);
            sum += y[0] + y[1];
        }
        let took = start.elapsed().as_secs_f64();
        println!(
            "{hz:7.0} Hz: {:5.2} % of one core ({:.0} ns per sample, {:.0}x real time)  [{sum:.1}]",
            100.0 * took / seconds,
            1e9 * took / n as f64,
            seconds / took
        );
    }
    println!("Wavefolder oscillator: folded output rendered, {fs} Hz, level 7 V");
    for hz in [55.0, 220.0, 880.0, 3520.0] {
        let settings = circuit_vco::westcoast::Settings { level: 7.0, ..Default::default() };
        let mut osc = circuit_vco::westcoast::Oscillator::new(fs, settings, 1);
        let pitch = (hz / 261.6256f64).log2();
        let seconds = 10.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for _ in 0..n {
            let y = osc.tick(pitch);
            sum += y[0] + y[1];
        }
        let took = start.elapsed().as_secs_f64();
        println!(
            "{hz:7.0} Hz: {:5.2} % of one core ({:.0} ns per sample, {:.0}x real time)  [{sum:.1}]",
            100.0 * took / seconds,
            1e9 * took / n as f64,
            seconds / took
        );
    }
    println!("MSK 013 sine oscillator: triangle, square, sine and folder rendered, {fs} Hz");
    for hz in [55.0, 220.0, 880.0, 3520.0] {
        let settings = circuit_vco::msk013::Settings { fold_gain: Some(1.9), ..Default::default() };
        let mut osc = circuit_vco::msk013::Oscillator::new(fs, settings, 1);
        let pitch = (hz / 261.6256f64).log2();
        let seconds = 10.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for _ in 0..n {
            let y = osc.tick(pitch);
            sum += y[2] + y[3];
        }
        let took = start.elapsed().as_secs_f64();
        println!(
            "{hz:7.0} Hz: {:5.2} % of one core ({:.0} ns per sample, {:.0}x real time)  [{sum:.1}]",
            100.0 * took / seconds,
            1e9 * took / n as f64,
            seconds / took
        );
    }
}
