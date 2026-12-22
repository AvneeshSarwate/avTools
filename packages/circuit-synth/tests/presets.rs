//! Presets: text out and back, and the factory set.

use circuit_synth::params::PARAMS;
use circuit_synth::presets::{Preset, FACTORY};
use circuit_synth::Engine;

#[test]
fn a_preset_survives_being_written_and_read() {
    for f in FACTORY {
        let preset = f.preset();
        let text = preset.to_text();
        let back = Preset::from_text(&text).unwrap();
        assert_eq!(back.name, preset.name);
        for p in PARAMS.iter() {
            assert_eq!(back.values[p.id as usize], preset.values[p.id as usize], "{}: {}", f.name, p.name);
        }
        // And written again it is the same text.
        assert_eq!(back.to_text(), text);
    }
}

#[test]
fn files_are_read_forgivingly() {
    // Unknown lines and missing parameters are fine; choices go by name.
    let text = "circuit-synth preset 1\npreset = Mine\nOsc A Model = TB-303\nSome Future Knob = 3\nFilter 1 Cutoff = 0.25\nLFO 2 > Amp 1 Pan = -0.5\n";
    let preset = Preset::from_text(text).unwrap();
    assert_eq!(preset.name, "Mine");
    assert_eq!(preset.values[circuit_synth::params::A_MODEL as usize], 2.0);
    assert_eq!(preset.values[circuit_synth::params::F1_CUTOFF as usize], 0.25);
    assert_eq!(preset.values[circuit_synth::params::VOLUME as usize], 0.5);
    use circuit_synth::params::{cell, source, target};
    assert_eq!(preset.values[cell(source::LFO2, target::AMP1_PAN) as usize], -0.5);
    // A cell the file does not mention keeps its default wiring.
    assert_eq!(preset.values[cell(source::ENV2, target::F1_CUTOFF) as usize], 0.4);
    // Out of range is held to the range; nonsense is refused.
    let wild = Preset::from_text("circuit-synth preset 1\nVolume = 7\n").unwrap();
    assert_eq!(wild.values[circuit_synth::params::VOLUME as usize], 1.0);
    assert!(Preset::from_text("circuit-synth preset 1\nVolume = loud\n").is_err());
    assert!(Preset::from_text("something else\n").is_err());
    assert!(Preset::from_text("").is_err());
}

#[test]
fn every_factory_preset_plays() {
    let mut e = Engine::new(48000.0, 8);
    let (mut l, mut r) = ([0.0f32; 128], [0.0f32; 128]);
    for f in FACTORY {
        e.reset();
        e.load(&f.preset());
        assert_eq!(e.preset(f.name), f.preset());
        for key in [48, 55, 60, 64] {
            e.note_on(key, 0.8);
        }
        let mut peak = 0.0f32;
        for _ in 0..300 {
            e.process(&mut l, &mut r);
            peak = l.iter().chain(r.iter()).fold(peak, |m, v| m.max(v.abs()));
        }
        println!("{:17} ({}): peak {peak:.2}", f.name, f.kind);
        assert!(peak > 0.05 && peak < 1.0, "{}: peak {peak}", f.name);
    }
}
