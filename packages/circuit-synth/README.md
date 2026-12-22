# circuit-synth

A polyphonic synthesizer engine built from [circuit-vco](../circuit-vco)'s
oscillators and filters, laid out like Ableton's Analog. Rust; its only
dependency is circuit-vco.

```
Osc A (+ sub) ─┐ F1/F2          ┌→ Filter 1 ─┬────────────→ Amp 1 (level, pan) ─┐
Noise ─────────┼ F1/F2 ─ share ─┤            │ To F2                            ├─ out
Osc B ─────────┘ F1/F2          └→ Filter 2 ←┘ ───────────→ Amp 2 (level, pan) ─┘
  (B can sync to A)               (can follow Filter 1)

3 envelopes, 2 LFOs, velocity, key, bend, pressure, wheel, random
        └──────── modulation matrix ────────→ 29 targets along the path above
```

- **Oscillators A and B**: each any of the five models (Minimoog, Juno,
  TB-303, wavefolder, MSK 013), any of that model's outputs, with octave,
  semitone and fine tuning, and one Shape control that does what the model
  offers: rectangle width on the Minimoog, fold amount on the wavefolder,
  the shaper's level or the folder's drive on the MSK 013.
- **Sub-oscillator** one or two octaves under A, and **noise** with a
  Color control (a low-pass on it).
- **Filters 1 and 2**: each off (the signal passes straight through) or
  any of the six filters and their responses, with cutoff, resonance and
  drive.
- **Routing as in Ableton's Analog**:
  - each oscillator and the noise has an **F1/F2** balance that shares it
    between the two filters (the sub-oscillator goes where oscillator A
    goes);
  - Filter 1 has **To F2**: the share of its output passed on to Filter 2
    and no longer to Amp 1, from 0 % (the filters side by side) to 100 %
    (one after the other);
  - Filter 2 has **Follow**: its cutoff moves with Filter 1's, modulation
    included, and its own cutoff knob becomes the distance between them
    (none at the knob's middle);
  - an **amplifier after each filter**, each with Level and Pan.

  Unlike Analog, the two amplifiers share one amp envelope: for a contour
  of its own, send Env 2 or Env 3 to an amp's level in the matrix.
- **Three envelopes** (the amp envelope and two free ones) and **two
  LFOs** (six shapes, fade-in, one per voice or one shared by all).
- Glide, pitch bend, sustain pedal, up to 16 voices spread across the
  stereo field.

## The modulation matrix

Modelled on Ableton Wavetable's: every source against every target, an
amount from -100 % to +100 % in each cell. Nothing is wired behind the
matrix's back: the filter envelope, key tracking, velocity and the mod
wheel's vibrato of an ordinary synth are cells here, set that way in the
default patch and yours to change.

| Sources (11) | |
|---|---|
| Amp Env, Env 2, Env 3 | 0 to 1 |
| LFO 1, LFO 2 | -1 to 1, times the LFO's Amount |
| Velocity, Pressure, Mod Wheel | 0 to 1 |
| Key | 0 at middle C, 1 five octaves up |
| Bend | -1 to 1 |
| Random | 0 to 1, drawn afresh for each note |

| Targets (29) | A cell at 100 % moves it |
|---|---|
| Pitch (both oscillators), Osc A Pitch, Osc B Pitch | 4 octaves; the amount is squared, so 25 % is a quarter octave and 8 % a vibrato |
| Osc A and B Shape and Level, Sub Level, Noise Level, Noise Color | its whole range |
| Osc A, Osc B and Noise F1/F2 | from one filter to the other |
| Filter 1 and 2 Cutoff | 5 octaves (so Key at 100 % tracks the keyboard exactly) |
| Filter 1 and 2 Resonance, Filter 1 To F2 | its whole range |
| Filter 1 and 2 Drive | 24 dB |
| Amp 1 and 2 Level | its whole range |
| Amp 1 and 2 Pan | hard left to hard right |
| Voice Level | down to silence: a source that runs 0 to 1 cuts from its top, so Velocity at 50 % halves what a soft note loses |
| LFO 1 and 2 Rate | 4 octaves (only for an LFO that starts with each note) |
| LFO 1 and 2 Amount | its whole range |

Since an LFO's amount is a target, "mod wheel brings in vibrato" is two
cells: LFO 1 to pitch, and Mod Wheel to LFO 1 Amount. The matrix is worked
out once every 16 samples for each voice, with pitch carried smoothly in
between.

Each cell is an ordinary parameter (`params::cell(source, target)`), so a
host can automate it; 384 parameters in all, 319 of them cells.

## Headless by design

The engine knows nothing of audio devices, plugin formats, MIDI bytes,
files, threads or a user interface. A host gives it notes and parameter
values and asks for samples:

```rust
use circuit_synth::{params, Engine};
let mut synth = Engine::new(48000.0, 8);
synth.set_param(params::F1_CUTOFF, 0.5);
synth.note_on(60, 0.8);
let (mut left, mut right) = ([0.0f32; 256], [0.0f32; 256]);
synth.process(&mut left, &mut right);
```

- `Engine::new` builds everything, including every oscillator model and
  filter type for every voice (about half a second for 16 voices), so
  changing a patch never builds anything.
- After that the engine does not allocate, lock or make system calls.
  `tests/no_alloc.rs` checks the first with a counting allocator.
- Parameters are a flat table, `params::PARAMS`: an id (its place in the
  table), a name, a group, a range, a default and a unit that knows how to
  show and read its values. That is all a host needs.
- It uses the standard library and 64-bit floating point, so it is not
  `no_std` and would need work for a microcontroller. It builds anywhere
  Rust's `std` does.

```bash
cargo test
```

```bash
cargo run --release --example render -- out.wav
```

```bash
cargo run --release --example bench
```

## Presets

A preset is a small text file (`.cspreset`) of `Parameter Name = value`
lines, readable and editable by hand; see `src/presets.rs` for the format.
Matrix cells are lines such as `LFO 2 > Pan = 0.4`, and only those that
differ from the default wiring are written.
`Engine::preset` and `Engine::load` take a patch out and put one in, and
`presets::FACTORY` is a factory set of nine.

```bash
cargo run --example presets -- some/folder
```

writes the factory presets out as files to start your own from.

The factory presets were written from what each setting does. **Nobody has
listened to them**: treat them as starting points.

## What it costs

Measured in a small cloud container, which is slower than a laptop; the
proportions matter more than the figures. Share of one core at 48 kHz:

| Per voice | |
|---|---|
| Default patch (two Minimoog saws, ladder filter) | 7.7 % |
| One oscillator: Juno 0.2 %, MSK 013 0.6 %, Minimoog 2.1 %, wavefolder 3.2 %, TB-303 4.3 % | |
| One filter: Korg 35 0.8 %, diode ladder 1.0 %, state-variable 1.1 %, OTA 1.5 %, Juno 2.2 %, ladder 3.3 % | |

The Voices parameter is the first thing to turn down if audio breaks up.
The TB-303 oscillator and the ladder filter are the dearest parts.

## Known limits

- Pressure is one value for the whole keyboard (channel pressure), not
  one per note.
- Modulation moves in steps of 16 samples (a third of a millisecond),
  except pitch, which is smoothed. No audio-rate modulation.
- LFOs run free in hertz: no tempo sync. Envelopes have fixed curves and
  no looping.
- Oscillator models differ by a few samples in how late their output is,
  so A and B are not sample-aligned across different models.
- Sync on the MSK 013 is the module's own soft sync, which loads the
  oscillator from the moment it is first used; switching sync off again
  does not undo that until the engine is rebuilt.
- No formant response, no unison.

## Licence

MIT, but by default it builds with circuit-vco's `gpl` feature, which
brings in the Juno filter (a port of GPL-3 code) and so makes anything
built from it GPL-3. `--no-default-features` leaves that filter out. See
circuit-vco's README, "Licence", for the other GPL-derived part (the
MSK 013).
