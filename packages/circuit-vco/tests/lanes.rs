//! Four voices at once must each sound as they would alone.

use circuit_vco::filter::{all, banks};
use circuit_vco::lane::Lane;

const FS: f64 = 48000.0;

#[test]
fn four_voices_match_one_at_a_time() {
    // Cutoff, resonance and drive of each voice: from very low to wide
    // open, from clean to driven.
    let settings = [(40.0, 0.2, 1.0), (700.0, 0.7, 1.0), (4000.0, 0.4, 6.0), (18000.0, 0.1, 2.0)];
    let hz = [55.0, 220.0, 331.0, 1210.0];
    let mut quad = banks::<wide::f32x4>(FS);
    for (kind, bank) in quad.iter_mut().enumerate() {
        for mode in 0..bank.responses().len() {
            let mut alone: Vec<_> = (0..4).map(|_| all(FS).swap_remove(kind)).collect();
            bank.choose(mode);
            for voice in 0..4 {
                let (cutoff, resonance, drive) = settings[voice];
                bank.clear(voice);
                bank.tune(voice, cutoff, resonance, drive);
                alone[voice].1.set_mode(mode);
                alone[voice].1.set(cutoff, resonance, drive);
            }
            let (mut size, mut off) = ([0.0f64; 4], [0.0f64; 4]);
            for n in 0..12000 {
                let mut x = wide::f32x4::default();
                let input = hz.map(|hz| 2.0 * (hz * n as f64 / FS).fract() - 1.0);
                for voice in 0..4 {
                    x.put(voice, input[voice]);
                }
                let y = bank.step(x);
                for voice in 0..4 {
                    let want = alone[voice].1.tick(input[voice]);
                    size[voice] += want * want;
                    off[voice] += (y.get(voice) - want).powi(2);
                }
            }
            let name = alone[0].0;
            let db: Vec<f64> = (0..4).map(|v| 10.0 * (off[v] / size[v]).log10()).collect();
            println!("{name} mode {mode}: {db:6.1?} dB");
            assert!(db.iter().all(|&d| d < -80.0), "{name} mode {mode}: {db:?}");
        }
    }
}
