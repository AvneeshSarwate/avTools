//! The triangle shaper's solved transfer curve against ngspice's DC sweep of
//! the same circuit.

mod common;
use circuit_vco::minimoog::triangle::{transfer_grid, Curve, Shaper};
use circuit_vco::minimoog::unit::Unit;

fn check(celsius: f64, key: &str) {
    let reference = common::spice_ref();
    let saw = common::numbers(&reference, &["tri", key, "saw"]);
    let tri = common::numbers(&reference, &["tri", key, "tri"]);
    let unit = Unit::nominal();
    let curve = Curve::from_grid(&transfer_grid(&unit, celsius), 1e-4);
    let mut worst: f64 = 0.0;
    for (s, t) in saw.iter().zip(&tri) {
        worst = worst.max((curve.eval(*s) - t).abs());
    }
    println!("{celsius} C: worst error {:.2} mV over {} points", worst * 1e3, saw.len());
    assert!(worst < 3e-3);
}

#[test]
fn matches_spice_at_25() {
    check(25.0, "25.0");
}

#[test]
fn matches_spice_at_45() {
    check(45.0, "45.0");
}

#[test]
fn temperature_ladder_and_piecewise_curve() {
    let unit = Unit::nominal();
    let exact = Curve::from_grid(&transfer_grid(&unit, 32.0), 1e-5);
    let coarse = Shaper::new(&unit).curve(32.0, 1.5e-3);
    let mut worst: f64 = 0.0;
    let mut s = -4.3;
    while s < 4.1 {
        worst = worst.max((exact.eval(s) - coarse.eval(s)).abs());
        s += 0.003;
    }
    println!("{} breakpoints, worst error {:.2} mV", coarse.saw.len(), worst * 1e3);
    assert!(worst < 4e-3);
    assert!(coarse.saw.len() < 80);
}
