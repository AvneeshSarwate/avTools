//! Sync and the sub-oscillator, for every model, through the shared interface.

mod common;
use circuit_vco::source::{pitch_of, JunoSource, Source, SubOscillator};
use circuit_vco::{minimoog, msk013, tb303, westcoast};

const FS: f64 = 48000.0;

fn models() -> Vec<(&'static str, Box<dyn Source>)> {
    vec![
        ("minimoog", Box::new(minimoog::Oscillator::new(FS, minimoog::Unit::nominal(), minimoog::Settings::ideal(), 1))),
        ("juno", Box::new(JunoSource::new(FS))),
        ("tb303", Box::new(tb303::Oscillator::new(FS, tb303::Settings::ideal(), 1))),
        ("msk013", Box::new(msk013::Oscillator::new(FS, msk013::Settings::ideal(), 1))),
        (
            "westcoast",
            Box::new(westcoast::Oscillator::new(FS, westcoast::Settings { pitch_wander_cents: 0.0, ..Default::default() }, 1)),
        ),
    ]
}

/// A steady source of sync pulses at exactly `hz`.
struct Pulses {
    phase: f64,
    step: f64,
}

impl Pulses {
    fn new(hz: f64) -> Self {
        Pulses { phase: 0.3, step: hz / FS }
    }
    /// The pulse in the coming sample, if there is one, as a fraction of it.
    fn next(&mut self) -> Option<f64> {
        let before = self.phase;
        self.phase += self.step;
        if self.phase >= 1.0 {
            self.phase -= 1.0;
            Some((1.0 - before) / self.step)
        } else {
            None
        }
    }
}

#[test]
fn synced_slaves_follow_the_master_without_aliasing() {
    // Every model as the slave, tuned a fifth and a bit above the master.
    for (name, mut slave) in models() {
        // The MSK 013's sync is the module's own "soft" one: it nudges the
        // triangle's turning points instead of resetting anything, and
        // locks only when the two pitches are close and high enough for
        // its 50 microsecond pulse to count. `tests/msk013.rs` compares it
        // with ngspice; here it gets a pair of pitches it locks at.
        let (master_hz, ratio) = if name == "msk013" { (1700.0, 2000.0 / 1700.0) } else { (310.7, 1.73) };
        let mut pulses = Pulses::new(master_hz);
        let outputs = slave.outputs().len();
        let pitch = pitch_of(master_hz * ratio);
        let mut out = vec![0.0; outputs];
        let mut kept: Vec<Vec<f64>> = vec![Vec::new(); outputs];
        for i in 0..(1 << 15) + 24000 {
            if let Some(at) = pulses.next() {
                slave.sync(at);
            }
            slave.tick(pitch, &mut out);
            if i >= 24000 {
                for (k, y) in kept.iter_mut().zip(&out) {
                    k.push(*y);
                }
            }
        }
        // Locked to the master, every output repeats at the master's rate:
        // its spectrum is the master's harmonics, and anything between them
        // is aliasing (or a slave still running free).
        for (k, output) in kept.iter().zip(slave.outputs()) {
            if common::rms(k) < 1e-6 {
                continue; // an output that is switched off
            }
            let margin = common::alias_margin_db(k, master_hz, FS);
            println!("{name:10} {:10}: worst alias {margin:6.1} dB below the master's fundamental", output.name);
            assert!(margin > 70.0, "{name} {}", output.name);
        }
    }
}

#[test]
fn sub_oscillator_runs_an_octave_or_two_down() {
    for (name, mut osc) in models() {
        let hz = 440.0;
        let pitch = pitch_of(hz);
        let latency = osc.latency();
        let mut one = SubOscillator::new(FS, 1, latency);
        let mut two = SubOscillator::new(FS, 2, latency);
        let mut out = vec![0.0; osc.outputs().len()];
        let (mut a, mut b, mut starts) = (Vec::new(), Vec::new(), 0usize);
        let total = (1 << 15) + 4000;
        for i in 0..total {
            osc.tick(pitch, &mut out);
            let events = osc.cycle_starts();
            if i >= 4000 {
                starts += events.len();
            }
            let (x, y) = (one.tick(events), two.tick(events));
            if i >= 4000 {
                a.push(x);
                b.push(y);
            }
        }
        let rate = starts as f64 / ((1 << 15) as f64 / FS);
        // The sub's fundamental sits at half and a quarter of the rate the
        // oscillator reports its cycles at.
        let octave = common::level_db(&a, rate / 2.0, FS);
        let stray = common::level_db(&a, rate, FS);
        let two_down = common::level_db(&b, rate / 4.0, FS);
        let margin = common::alias_margin_db(&a, rate / 2.0, FS);
        println!("{name:10} {rate:8.2} cycles/s: sub at {octave:+.1} dB, nothing at the oscillator's own rate ({stray:+.1} dB), two down {two_down:+.1} dB, alias {margin:.1} dB");
        assert!((rate / hz - 1.0).abs() < 0.01, "{name} reports its cycles");
        assert!(octave > -6.0 && two_down > -6.0 && stray < -60.0);
        assert!(margin > 80.0);
    }
}

#[test]
fn minimoog_board_sync() {
    use circuit_vco::minimoog::{Board, Oscillator, Settings, Supply, Unit};
    let make = |seed| Oscillator::new(FS, Unit::nominal(), Settings::ideal(), seed);
    let mut board = Board::new(FS, vec![make(1), make(2)], Supply::default());
    board.sync_to[1] = Some(0);
    let (master, slave) = (pitch_of(196.0), pitch_of(196.0 * 2.37));
    let mut out = [[0.0; 3]; 2];
    let mut saw = Vec::new();
    for i in 0..(1 << 15) + 8000 {
        board.tick(&[master, slave], &mut out);
        if i >= 8000 {
            saw.push(out[1][0]);
        }
    }
    let margin = common::alias_margin_db(&saw, 196.0, FS);
    println!("slave sawtooth: worst alias {margin:.1} dB below the master's fundamental");
    assert!(margin > 70.0);
}

#[test]
fn msk013_slave_below_its_master_is_turned_by_every_pulse() {
    // Tuned below the master, the slave's triangle is still falling when
    // each pulse comes, and the pulse turns it: it runs at the master's
    // rate whatever its own pitch.
    for master_hz in [220.0, 1700.0] {
        for ratio in [0.55, 0.8, 0.95] {
            let mut slave = msk013::Oscillator::new(FS, msk013::Settings::ideal(), 1);
            let mut pulses = Pulses::new(master_hz);
            let pitch = pitch_of(master_hz * ratio);
            let (mut starts, total) = (0usize, 4 * FS as usize);
            for i in 0..total + 24000 {
                if let Some(at) = pulses.next() {
                    slave.sync(at);
                }
                slave.tick(pitch);
                if i >= 24000 {
                    starts += slave.cycle_starts().len();
                }
            }
            let rate = starts as f64 / 4.0;
            println!("master {master_hz:6.1} Hz, slave tuned to {:6.1} Hz: {rate:7.2} cycles a second", master_hz * ratio);
            assert!((rate / master_hz - 1.0).abs() < 0.002);
        }
    }
}
