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
    println!("Sync and sub: a slave oscillator synced from a master 0.6 of its pitch, plus a sub-oscillator, {fs} Hz");
    use circuit_vco::source::{pitch_of, JunoSource, Source, SubOscillator};
    for hz in [220.0, 880.0, 2000.0] {
        let models: Vec<(&str, Box<dyn Source>)> = vec![
            ("Minimoog", Box::new(Oscillator::new(fs, Unit::nominal(), Settings::default(), 1))),
            ("Juno", Box::new(JunoSource::new(fs))),
            ("TB-303", Box::new(circuit_vco::tb303::Oscillator::new(fs, Default::default(), 1))),
            ("MSK 013", Box::new(circuit_vco::msk013::Oscillator::new(fs, Default::default(), 1))),
            ("Wavefolder", Box::new(circuit_vco::westcoast::Oscillator::new(fs, Default::default(), 1))),
        ];
        for (name, mut slave) in models {
            let mut sub = SubOscillator::new(fs, 1, slave.latency());
            let (mut phase, step) = (0.0f64, 0.6 * hz / fs);
            let pitch = pitch_of(hz);
            let mut out = [0.0; 8];
            let seconds = 5.0;
            let n = (fs * seconds) as usize;
            let mut sum = 0.0;
            let start = Instant::now();
            for _ in 0..n {
                let before = phase;
                phase += step;
                if phase >= 1.0 {
                    phase -= 1.0;
                    slave.sync((1.0 - before) / step);
                }
                slave.tick(pitch, &mut out);
                sum += out[0] + sub.tick(slave.cycle_starts());
            }
            let took = start.elapsed().as_secs_f64();
            println!("{hz:7.0} Hz {name:10}: {:5.2} % of one core  [{sum:.1}]", 100.0 * took / seconds);
        }
    }
    println!("Filters, oversampling included, {fs} Hz, noise in, cutoff 1 kHz, resonance 0.7");
    for (name, mut filter) in circuit_vco::filter::all(fs) {
        let mut rng = circuit_vco::noise::Rng::new(3);
        let seconds = 5.0;
        let n = (fs * seconds) as usize;
        let mut sum = 0.0;
        let start = Instant::now();
        for i in 0..n {
            if i % 64 == 0 {
                filter.set(1000.0 + (i % 6400) as f64, 0.7, 1.0);
            }
            sum += filter.tick(2.0 * rng.uniform() - 1.0);
        }
        let took = start.elapsed().as_secs_f64();
        println!("{name:>16}: {:5.2} % of one core ({:.0} ns per sample)  [{sum:.1}]", 100.0 * took / seconds, 1e9 * took / n as f64);
    }
}
