# circuit-vco

A real-time model of an analog oscillator built from its circuit: the
sawtooth oscillator of the Minimoog Model D's early oscillator board (serial
numbers below 10175, Fig. 9-3 of the service manual). Rust, no dependencies,
native only for now.

```bash
cargo test
```

```bash
cargo run --release --example bench
```

```bash
cargo run --release --example render -- some/directory
```

## How it works

**Reference circuit.** `spice/` holds a transistor-level ngspice netlist of
the oscillator: timing capacitor, reset transistor, Schmitt trigger, the
sawtooth amplifier, and the triangle and rectangle shapers. ngspice is the
ground truth everything else is tested against.

**Event-driven core** (`src/minimoog/osc.rs`). Between resets the timing
capacitor's voltage is a straight line, so the core jumps exactly from event
to event at sub-sample times: a triangle breakpoint, the rectangle
comparator's threshold, the Schmitt trigger firing. A reset replays what the
circuit does over the following 1.3 µs.

**Band-limited rendering** (`src/kernel.rs`, `src/render.rs`). Each output is
drawn as straight segments with corners at their true times. Every corner
gets a correction from the second integral of a windowed-sinc kernel, which
is the exact convolution of a piecewise-linear signal with that kernel.
Output is 32 samples late.

## What is solved from the circuit, and what is replayed

| Part | Treatment |
|---|---|
| Sawtooth amplifier gain and offset | Closed form from its resistors |
| Schmitt trigger threshold | Closed form from its resistors and Q5's base-emitter voltage, with its temperature drift |
| Triangle shaper (Q2, Q1) | Solved in the engine with ngspice's transistor equations, for the unit's resistors and temperature |
| Rectangle comparator thresholds | Closed form from its resistors and Q11's base-emitter voltage |
| Exponential converter | Matched-pair equation with emitter resistance, the tempco resistor, and the high-frequency compensation loop |
| Reset: discharge, amplifier ringing, transistor storage delays | Replayed from ngspice (`spice/calibrate.py` writes `src/minimoog/calib.rs`) |
| How far the ramp overshoots the threshold, against its slope | Table from ngspice |
| Rectangle edge shapes and delays | Replayed from ngspice |

Everything in the lower three rows happens in under 5 µs, far below what can
be heard as shape; what it contributes is timing (the top octaves going flat)
and levels.

## Agreement with ngspice

- Pitch: within 0.04 cents from 3 Hz to 19 kHz at the calibration points,
  0.4 cents at operating points the calibration never saw, 0.11 cents from
  10 to 45 °C.
- Waveforms, sample for sample through the same kernel: sawtooth −55 dB or
  better, triangle −45 dB or better, rectangle −43 dB or better, at four
  pitches, three temperatures and three pulse widths.
- Triangle transfer curve: within 1 mV.
- Aliasing: more than 120 dB below the fundamental.
- Cost: 2 to 8 % of one core per oscillator at 48 kHz, three outputs.

## What is assumed, not known

- **Device cards.** The transistor cards are generic parts of the period with
  the right type and gain. The reset's dead time (about 1.1 µs) depends on
  their storage-time figures, so a real unit may differ by a factor of two.
- **E402 JFET card.** Ours, from typical data-sheet figures.
- **Emitter resistance of the converter pair** (4.7 Ω). Chosen so the fixed
  compensation leaves a nominal unit in tune at the top.
- **Thermal behaviour.** Warm-up rise, time constants and the size of the
  slow wander are settings with plausible defaults, not measurements.
- **Timing capacitor tempco.** −120 ppm/K, typical for polystyrene.

Not modelled yet: coupling between oscillators through the supply rails,
audio-rate changes of the charging current within a sample, hard sync (the
instrument has none).

## Regenerating the reference data

Needs ngspice and Python with numpy.

```bash
cd spice && python3 calibrate.py && python3 reference_waves.py
```

## Sources

- Circuit: Minimoog service manual, Fig. 9-3 and section 2.16 (reference
  only; copyright Moog).
- Schmitt trigger, reset and shaper netlists, and the bipolar device cards:
  [mini-moop](https://github.com/tfraudet/mini-moop) (MIT, see
  `spice/mini-moop-LICENSE`). The sawtooth amplifier netlist is transcribed
  here from the figure.
- Rendering: Brandt 2001 (minBLEP); Esqueda, Välimäki, Bilbao 2016 (BLAMP).
- Event-located simulation of a relaxation oscillator: Olsen, Werner,
  Germain, DAFx-17.
- Converter closed form: D'Angelo, Gabrielli, Turchet, DAFx-19.
