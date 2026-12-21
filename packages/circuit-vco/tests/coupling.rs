//! Two oscillators on a shared supply, against the same pair in ngspice.

mod common;
use circuit_vco::minimoog::{Board, Oscillator, Settings, Supply, Unit};

const FS: f64 = 48000.0;

fn oscillator(seed: u64) -> Oscillator {
    let mut unit = Unit::nominal();
    unit.c1_tempco = 0.0;
    Oscillator::new(FS, unit, Settings::ideal(), seed)
}

/// Runs a pair at fixed charging currents and returns, for every cycle of
/// the first, (seconds since the second last fired, the cycle's length).
fn run_pair(ia: f64, ib: f64, supply: Supply, seconds: f64) -> Vec<(f64, f64)> {
    let mut a = oscillator(1);
    let mut b = oscillator(2);
    a.set_current(Some(ia));
    b.set_current(Some(ib));
    let mut board = Board::new(FS, vec![a, b], supply);
    let mut out = [[0.0; 3]; 2];
    let mut rows = Vec::new();
    let (mut seen_a, mut last_a, mut last_b) = (0u64, 0.0f64, f64::NAN);
    for _ in 0..(FS * seconds) as usize {
        board.tick(&[0.0, 0.0], &mut out);
        let (cb, _, fb) = board.oscillators[1].cycle_times();
        let (ca, _, fa) = board.oscillators[0].cycle_times();
        // B's firing counts as "before" only if it came earlier than A's.
        let b_before = if cb > 0 && fb <= fa { fb } else { last_b };
        if ca > seen_a {
            if seen_a > 0 && !b_before.is_nan() {
                rows.push(((fa - b_before) / FS, (fa - last_a) / FS));
            }
            seen_a = ca;
            last_a = fa;
        }
        if cb > 0 {
            last_b = fb;
        }
    }
    rows
}

fn median(mut v: Vec<f64>) -> f64 {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    v[v.len() / 2]
}

#[test]
fn pair_against_spice() {
    let reference = common::parse(
        &std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/data/coupling_ref.json"))
            .expect("run spice/coupling.py first"),
    );
    let two = reference.get("two");
    let (ia, ib) = (two.get("ia").num(), two.get("ib").num());
    let spice: Vec<(f64, f64)> =
        (0..two.get("a_periods").len()).map(|i| (two.get("a_periods").at(i).at(0).num(), two.get("a_periods").at(i).at(1).num())).collect();
    let ours = run_pair(ia, ib, Supply::default(), 0.4);
    assert!(ours.len() > 300);

    // Cycle length of A against where B's reset fell in it, both as the
    // deviation from the median cycle, in nanoseconds.
    let spice_mid = median(spice.iter().map(|r| r.1).collect());
    let ours_mid = median(ours.iter().map(|r| r.1).collect());
    println!("median cycle: ngspice {:.4} us, model {:.4} us", spice_mid * 1e6, ours_mid * 1e6);
    assert!(((ours_mid / spice_mid) - 1.0).abs() < 60e-6, "the pair's pitch on the shared supply");

    let deviation_at = |rows: &[(f64, f64)], mid: f64, lead: f64| -> f64 {
        // nearest measured cycle in lead
        let best = rows.iter().min_by(|a, b| (a.0 - lead).abs().partial_cmp(&(b.0 - lead).abs()).unwrap()).unwrap();
        (best.1 - mid) * 1e9
    };
    let mut worst: f64 = 0.0;
    println!("  B fired this long before A | A's cycle: ngspice, model (ns from median)");
    for &(lead, period) in &spice {
        let theirs = (period - spice_mid) * 1e9;
        let mine = deviation_at(&ours, ours_mid, lead);
        if (spice.iter().position(|r| r.0 == lead).unwrap()) % 10 == 0 || lead < 10e-6 {
            println!("  {:9.2} us | {:+7.1} {:+7.1}", lead * 1e6, theirs, mine);
        }
        // Outside the few microseconds after B's reset the two should agree closely.
        if lead > 20e-6 {
            worst = worst.max((theirs - mine).abs());
        }
    }
    println!("worst disagreement away from the reset: {worst:.1} ns");
    assert!(worst < 6.0);
}

#[test]
fn near_unison_locks_and_isolated_does_not() {
    // A is 0.2 cents sharp of B at about 2.2 kHz: with the supply as
    // modelled the pair settles to one frequency; isolated, it beats.
    let ib = 88e-6;
    let ia = ib * 2f64.powf(0.2 / 1200.0);
    let spread = |supply: Supply| -> (f64, f64) {
        let rows = run_pair(ia, ib, supply, 12.0);
        let tail = &rows[rows.len() * 7 / 8..];
        let leads: Vec<f64> = tail.iter().map(|r| r.0).collect();
        let min = leads.iter().cloned().fold(f64::INFINITY, f64::min);
        let max = leads.iter().cloned().fold(0.0, f64::max);
        (min * 1e6, max * 1e6)
    };
    let (lo, hi) = spread(Supply::default());
    println!("coupled: A trails B by {lo:.2} to {hi:.2} us over the last 1.5 s of 12");
    assert!(hi - lo < 1.0, "locked: the spacing holds still");
    let (lo, hi) = spread(Supply { amount: 0.0, ..Supply::default() });
    println!("isolated: spacing ranges over {lo:.1} to {hi:.1} us");
    assert!(hi - lo > 100.0, "free: the spacing sweeps through the cycle");
}
