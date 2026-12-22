//! Drawing only the output that is heard must not change it, and switching
//! to another one mid-note must land on what was there all along.

use circuit_vco::{minimoog, msk013, tb303, westcoast};

const FS: f64 = 48000.0;

/// `all` draws every output, `one` whichever it is told to: the difference
/// between them for each switch, leaving out the first samples after it.
fn check<const N: usize>(name: &str, mut all: impl FnMut(f64) -> [f64; N], mut one: impl FnMut(f64, usize) -> [f64; N]) {
    let mut n = 0u32;
    for round in 0..3 {
        for wave in 0..N {
            let mut worst = 0.0f64;
            for i in 0..2500 {
                let pitch = -0.7 + 0.9 * round as f64 + 0.1 * (n as f64 * 1e-3).sin();
                n += 1;
                let (a, b) = (all(pitch)[wave], one(pitch, wave)[wave]);
                assert!(b.abs() < 20.0, "{name} {wave}: {b}");
                if i >= 1500 {
                    worst = worst.max((a - b).abs());
                }
            }
            println!("{name} output {wave}: {worst:.1e} V");
            assert!(worst < 1e-5, "{name} output {wave}, round {round}: off by {worst} V");
        }
    }
}

#[test]
fn minimoog() {
    let new = || minimoog::Oscillator::new(FS, minimoog::Unit::nominal(), minimoog::Settings::default(), 5);
    let (mut a, mut b) = (new(), new());
    check("minimoog", |p| a.tick(p), |p, w| {
        b.listen(Some(w));
        b.tick(p)
    });
}

#[test]
fn tb303() {
    let new = || tb303::Oscillator::new(FS, tb303::Settings::default(), 5);
    let (mut a, mut b) = (new(), new());
    check("tb303", |p| a.tick(p), |p, w| {
        b.listen(Some(w));
        b.tick(p)
    });
}

#[test]
fn msk013() {
    let settings = || msk013::Settings { fold_gain: Some(1.5), ..Default::default() };
    for synced in [false, true] {
        let new = || msk013::Oscillator::new(FS, settings(), 5);
        let (mut a, mut b) = (new(), new());
        let (mut i, mut j) = (0, 0);
        check("msk013", |p| {
            i += 1;
            if synced && i % 97 == 0 {
                a.sync(0.3);
            }
            a.tick(p)
        }, |p, w| {
            j += 1;
            if synced && j % 97 == 0 {
                b.sync(0.3);
            }
            b.listen(Some(w));
            b.tick(p)
        });
    }
}

#[test]
fn wavefolder() {
    let new = || westcoast::Oscillator::new(FS, westcoast::Settings::default(), 5);
    let (mut a, mut b) = (new(), new());
    check("wavefolder", |p| a.tick(p), |p, w| {
        b.listen_plain(w == 1);
        b.tick(p)
    });
}
