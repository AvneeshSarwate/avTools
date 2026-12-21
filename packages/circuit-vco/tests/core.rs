//! The real-time core against ngspice runs of the transistor-level circuit.

mod common;
use circuit_vco::minimoog::{Oscillator, Settings, Unit};
use common::cents;

fn oscillator(temp: f64) -> Oscillator {
    let mut settings = Settings::ideal();
    settings.ambient = temp;
    // ngspice's capacitor has no temperature coefficient.
    let mut unit = Unit::nominal();
    unit.c1_tempco = 0.0;
    Oscillator::new(48000.0, unit, settings, 1)
}

/// Runs the oscillator at a fixed charging current and returns its measured
/// frequency, from the times of its own reset events.
fn measured_frequency(osc: &mut Oscillator, current: f64, seconds: f64) -> f64 {
    osc.set_current(Some(current));
    for _ in 0..(48000.0 * seconds) as usize {
        osc.tick(0.0);
    }
    let (cycles, first, last) = osc.cycle_times();
    assert!(cycles >= 3, "only {cycles} cycles");
    (cycles - 1) as f64 / (last - first) * 48000.0
}

#[test]
fn pitch_against_spice_across_the_range() {
    let reference = common::spice_ref();
    let sweep = reference.get("sweep");
    for i in 0..sweep.len() {
        let row = sweep.at(i);
        let current = row.get("iexpo").num();
        let spice = row.get("freq").num();
        let mut osc = oscillator(25.0);
        let formula = osc.frequency_for_current(current);
        let seconds = (6.0 / spice).max(0.25);
        let engine = measured_frequency(&mut osc, current, seconds);
        println!(
            "{:9.3e} A: spice {:10.3} Hz, formula {:+.3} cents, engine {:+.3} cents",
            current,
            spice,
            cents(formula / spice),
            cents(engine / spice)
        );
        assert!(cents(formula / spice).abs() < 0.3);
        assert!(cents(engine / formula).abs() < 0.01);
    }
}

#[test]
fn pitch_against_spice_with_temperature() {
    let reference = common::spice_ref();
    let temps = reference.get("temps");
    for i in 0..temps.len() {
        let row = temps.at(i);
        let temp = row.get("temp").num();
        let spice = row.get("freq").num();
        let osc = oscillator(temp);
        let formula = osc.frequency_for_current(row.get("iexpo").num());
        println!("{temp} C: spice {spice:.3} Hz, model {:+.3} cents", cents(formula / spice));
        assert!(cents(formula / spice).abs() < 1.0);
    }
}
