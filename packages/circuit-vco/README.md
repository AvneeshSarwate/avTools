# circuit-vco

Real-time models of analog synthesizer oscillators built from their circuits
and tested against ngspice, and a set of analog-style filters to put after
them. Rust, no dependencies, native only for now.

- `minimoog`: the sawtooth oscillator of the Minimoog Model D's early
  oscillator board (serial numbers below 10175, Fig. 9-3 of the service
  manual), and a `Board` that couples several of them through their supply.
- `juno`: the clocked ramp generator (DCO) of the Roland Juno-6 / Juno-60.
- `tb303`: the Roland TB-303's oscillator, sawtooth and square.
- `westcoast`: a sine or triangle through the Buchla 259's wavefolder.
- `msk013`: an analog sine, from the triangle core and sine shaper of the
  North Coast Synthesis MSK 013; it can feed the wavefolder in place of the
  ideal sine.

- `filter`: six filters (transistor ladder, TB-303 diode ladder, Korg 35,
  OTA cascade, state-variable, and the Juno's). These are ported or written
  from published algorithms, not circuits checked against ngspice; see
  "Filters" below.

Most of this is MIT; two parts are GPL-3. See "Licence" at the end.

Every model implements `source::Source` (pitch in octaves from middle C in,
named outputs in volts out), so any of them can sit in the same voice. The
same interface carries sync (`cycle_starts` out of one, `sync` into another)
and feeds `source::SubOscillator`; see "Sync and sub-oscillator" below.
Where each circuit and value came from is in [CITATIONS.md](CITATIONS.md).
Which of the finer corrections probably cannot be heard is in
[ACCURACY-NOTES.md](ACCURACY-NOTES.md).

```bash
cargo test
```

```bash
cargo run --release --example bench
```

```bash
cargo run --release --example render -- some/directory
```

## How it works (Minimoog)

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

Not modelled yet: audio-rate changes of the charging current within a
sample, hard sync (the instrument has none).

## Coupling through the supply (`minimoog::Board`)

Measured in ngspice (`spice/coupling.py`), then modelled:

- The +10 V rail has no effect on pitch: the Schmitt trigger and the
  sawtooth amplifier take the same fraction of it.
- The -10 V rail moves the firing threshold by 0.32 V per volt, which is
  0.14 cents per millivolt. Each oscillator returns a sawtooth-shaped current
  of about 7 mA peak to peak to that rail.
- With the supply assumed below, oscillators modulate each other by about
  +/-0.04 cents, and a reset holds off a neighbour that was about to fire
  within a few microseconds (by up to 0.7 us at 220 Hz, 0.12 us at 2.2 kHz).
  That hold-off locks two oscillators tuned within about 0.3 to 0.5 cents.
- Against a two-oscillator ngspice run: cycle lengths within 4.5 ns.

The sensitivities are the circuit's. The size of the effect depends on the
supply, which is assumed: 0.07 ohm regulator output resistance (mini-moop's
ngspice figure for the drawn regulator), 1 uH of harness, 1.5 ohm series
resistance in the board's 5.6 uF tantalum capacitors. `Supply::amount`
scales the whole effect.

## Juno-6 / Juno-60 ramp generator (`juno`)

A counter divides a master clock; each clock edge resets an integrator
through a transistor across its capacitor. Circuit values are from the JU-6
service notes (`spice/juno/wavegen.lib`).

- Reset: about 6.5 us long, and it leaves about 8 % of the ramp on the
  capacitor. It is not proportional to the ramp's height, so it is measured
  at seven heights and interpolated (`spice/juno/calibrate.py`).
- Level is the charging rate times the period: it follows the key voltage,
  and it moves when the master clock is bent without the key voltage.
- Pitch is a whole-number division of the master clock: up to 1.5 cents off
  between C3 and C8 with the assumed clock.
- The clock's other edge leaves a brief 60 mV spike in the middle of the ramp.

Against ngspice, sample for sample: -55 dB or better at four pitches and two
ramp heights, one of them never calibrated. Aliasing more than 110 dB down.
Cost: 0.1 to 2 % of one core per voice.

Assumed, not known:

- **How long the reset transistor stays on.** It depends on the transistor's
  charge storage, which no data sheet gives. The device card's storage figure
  is a fit that makes the reset leave 8 to 9 % of the ramp, in line with
  Thea Flowers' calculation; other plausible cards give 4 to 34 %.
- **The clock's high level** (4.0 V) and the supply rails (+/-15 V).
- **The master clock's rest frequency** (1.87 MHz, the middle of the 1 to
  3.5 MHz range the article gives).
- **Device models.** Both are ours, from data-sheet figures, so no vendor
  model files are in this folder.

Not modelled: the pulse comparator, the key-voltage hold capacitor's droop,
what a saturated integrator really does (the model holds the ramp at the
op-amp's limit).

## TB-303 oscillator (`tb303`)

A capacitor discharged by the exponential converter and recharged through a
two-transistor latch, a JFET follower, and a one-transistor square shaper.

- Core: calibrated from ngspice like the Minimoog's (firing level, reset
  shape, temperature shifts).
- Follower: the JFET's equations in closed form, including the triode region
  it enters at the top of the ramp, where it runs out of headroom. The
  shaper's current back into the follower moves the sawtooth by up to 20 mV;
  that is included.
- Square shaper: solved live as a circuit (two capacitor voltages, the
  transistor with both junctions, its collector-base capacitance). The
  square's width follows pitch, from 53 % high at 55 Hz to 33 % at 880 Hz,
  and takes about 0.1 s to settle after the pitch changes.

Against ngspice: pitch within 0.3 cents from 7 Hz to 7 kHz and from 10 to
45 C; sawtooth -53 dB, square -44 dB or better; aliasing more than 95 dB
down. Cost: 6 to 20 % of one core, the heaviest model here; the shaper's
solve has room to be made cheaper.

Assumed: the device cards (ours, from data-sheet figures). Not modelled: the
exponential converter (the current doubles per octave exactly).

## Wavefolder oscillator (`westcoast`)

The Buchla 259's folding circuit as published by Esqueda et al. (DAFx-17):
five op-amp cells and a direct path. Each cell does nothing below a
threshold and follows the input at a fixed slope above it, so the transfer
is straight pieces, and every fold corner is drawn at its exact time.
`Settings::level` (the wave's peak voltage, 0 to 10 V) is the timbre control.

Against ngspice: -67 dB unfolded, -38 to -51 dB folded hard at 48 kHz, and
-55 dB or better at 192 kHz. The difference between the two rates is how
closely a digital filter follows the circuit's 1.3 kHz output low-pass near
the top of the band. Aliasing more than 110 dB down. Cost: 3 to 8 % of one
core.

Not from a circuit: the oscillator feeding the folder, which is an ideal
sine or triangle. The module's "symmetry" and "order" controls are not
modelled (the paper leaves them out).

## MSK 013 sine oscillator (`msk013`)

One triangle-core oscillator of the North Coast Synthesis MSK 013 "Middle
Path VCO" and its sine shaper, from the module's published design files.

- Core: an integrator whose current a Schmitt trigger switches in
  direction. Its triangle, turning points and pitch are calibrated from
  ngspice: the turn comes about a microsecond late, so the triangle grows
  from 5.59 V at 30 Hz to 5.75 V at 8 kHz and the pitch runs 53 cents flat
  there.
- Sine shaper: solved from its components in closed form. A resistor chain
  sets twelve transistors' base voltages along a parabola that the input
  shifts; they share one current, each taking a share that goes as the
  exponential of its base voltage; alternate collectors are summed. The
  followers behind the collectors cannot reach the rail, which is what
  limits the sine's purity.
- `Settings::level` is the triangle's peak at the shaper: 0.2 V gives the
  cleanest sine, more folds the sine over itself (up to about 4 V).
  `Settings::offset` unbalances it. `Settings::fold_gain` sends the sine on
  into the Buchla wavefolder.

Against ngspice: shaper curve within 5 mV at 25 C over its whole range;
triangle -60 dB or better, sine -47 to -58 dB, square -39 dB or better; the
sine's harmonics within about a decibel (third -49 dB, fifth -36 dB at the
best level; a 10 mV offset brings the second to -30 dB). Aliasing more than
110 dB down. Cost: 0.6 to 8 % of one core.

Assumed, not known:

- **How the followers limit.** The TL074's data sheet gives only its swing
  (1.5 V inside the rail). The soft knee and output resistance are those of
  our ngspice stand-in, and they set the fifth harmonic. The manual's own
  figures suggest a unit that stops nearer 1.2 V.
- **How fast the Schmitt trigger is.** No data sheet gives the LM13700's
  delay as a comparator; the stand-in's speed follows from its 2 MHz
  bandwidth. Halving or doubling it moves the pitch at 8 kHz by about half
  a percent.
- **Transistor matching.** Perfect by default; `Shaper::vbe_offset` and
  `Settings::offset` are there to spoil it.

Not modelled: the exponential converter (the current doubles per octave
exactly), the module's second oscillator and its other outputs. Away from
25 C the shaper's level is about 0.4 % off ngspice's. The module's sync is
modelled: see the next section.

**Licence.** The MSK 013 design is released under the GNU GPL version 3.
The netlists in `spice/msk013/` are transcriptions of its design files and
are under that licence (see the note there). The Rust model in
`src/msk013/` was written from the circuit's values and behaviour; whether
that makes it a derived work is a question to settle before distributing
it under other terms.

## Sync and sub-oscillator

Every model reports when it began a cycle (`Source::cycle_starts`, as
fractions of the last sample) and takes sync pulses the same way
(`Source::sync`). Wire one's starts into another's `sync` for oscillator
sync; `minimoog::Board::sync_to` does it between oscillators on a board,
keeping their supply coupling.

```rust
master.tick(pitch_a, &mut a);
for &at in master.cycle_starts() {
    slave.sync(at);
}
slave.tick(pitch_b, &mut b);
let sub = sub_oscillator.tick(slave.cycle_starts());
```

What a pulse does depends on the circuit:

| Model | A sync pulse | Is it in the instrument? |
|---|---|---|
| `minimoog` | fires the reset transistor wherever the ramp has got to | No; it is what a pulse into the Schmitt trigger does |
| `tb303` | fires the latch, recharging the capacitor from wherever the ramp is, not quite to the top | No; it is what a pulse on the latch does |
| `juno` | restarts the counter and resets the ramp | No |
| `westcoast` | restarts the ideal sine or triangle at the start of its cycle | The source is ideal anyway |
| `msk013` | the module's own "soft" sync, solved from its parts | Yes |

The first four are hard sync: the slave's waveform restarts with each pulse
and its pitch is the master's. None of those instruments has a sync input,
so the pulse's wiring is ours, and what the reset does part-way down the
ramp was measured in ngspice with that wiring:

- **Minimoog** (`spice/sync_resets.py`): a pulse shaped like the board's
  own Schmitt pulse (0.45 us, to -5 V) into the slave's Schmitt trigger
  input through 2.2k and a diode. It fires from anywhere on the ramp and
  the reset completes every time; the only difference from the
  oscillator's own reset is that the ramp sets off 0.9 us later, which the
  model adds. Against ngspice in four cases: sawtooth -51 to -60 dB,
  triangle -42 to -53 dB, rectangle -47 to -50 dB. Through 10k in place of
  2.2k the pulse only fires the slave once its ramp is more than half-way
  down, a softer kind of sync that the model does not offer.
- **TB-303** (`spice/tb303/sync_resets.py`): the base of the latch's PNP
  pulled to ground through 4.7k for a microsecond. The recharge stops
  short of the usual top, by 19 mV from low on the ramp to 0.4 V from near
  its top, where a pulse does next to nothing; the model takes the
  shortfall from a table of those runs. Against ngspice in four cases:
  sawtooth -39 to -53 dB, square -37 to -47 dB. The switch in that deck is
  ideal on purpose: the latch turns on from nanoamps, and a real diode's
  3 nA of leakage on that node lowered the oscillator's own firing level
  from 5.33 V to about 3.7 V.
- **Juno**: the reset was measured at seven ramp heights when the model
  was built.

A longer or stronger pulse changes both results a little (the Minimoog's
ramp sets off later still; the TB-303's top moves by up to 60 mV).

**MSK 013 soft sync** is different, and it is a circuit: the other
oscillator's square reaches this one's Schmitt trigger through a 6800 pF
capacitor and a diode (C16, D3, R51). `src/msk013/sync.rs` carries the
voltage at their junction through time and solves the diode from it.

- A rising edge lifts the trigger's output to about 9 V for some tens of
  microseconds. A falling triangle turns upward at once. A rising one
  cannot turn at its top until the pulse has gone, so it overshoots (to
  7.6 V in place of 5.6 V in one ngspice case). Nothing is reset; the
  triangle stays continuous.
- Tuned below the master, the triangle is still falling when each pulse
  comes and is turned by it: the oscillator runs at the master's rate
  whatever its own pitch, often alternating between two cycle shapes.
- Tuned above the master, a pulse finds it rising and can only hold its
  top for those tens of microseconds. That is enough to pull it into step
  when the pitches are close and high (near 2 kHz, a master a little
  below it); elsewhere it settles into patterns two or three cycles long,
  or runs free.
- From the first `sync` call the sync parts load the oscillator all the
  time, as on the module with sync switched on: it runs about 7 % sharp
  and its lower turning point rises from -5.63 V to -4.86 V.
- The pulse shows in the square output (up to 10.4 V).

Against ngspice with the module's sync parts in place, slave near 2 kHz and
masters at 700, 1300, 1700 and 1900 Hz: the same pattern in every case,
triangle error -30 to -43 dB, square -23 to -34 dB. Assumed: the other
square falls half a period after it rises (the model is only told about
rising edges), and two constants are fitted to those runs (0.55 us of
delay on the pulse, and how stiffly the capacitor holds the trigger's
output). A fifth case (master above the slave, 3.1 kHz) alternates between
two cycle lengths whose split nothing in the circuit pins down firmly; the
model alternates too, with a different split, and is not compared there.

Under sync every output stays free of aliasing: more than 95 dB below the
master's fundamental for the hard-synced models, 86 dB for the MSK 013.

**Sub-oscillator.** `source::SubOscillator` is a flip-flop clocked by any
model's cycle starts: a square one or two octaves down, between 0 and 1,
with a logic gate's fast edges, delayed to line up with the oscillator it
follows. Only the Juno has one in its circuit (and `juno` already renders
it); for the others it is an addition. Aliasing more than 115 dB down.

## Filters (`filter`)

Five filters chosen to differ in what resonance and drive do to them. All
implement `filter::Filter` (`set(cutoff_hz, resonance, drive)`, `set_mode`,
`tick`), with resonance from 0 to 1 at the edge of oscillation. Signals are
plain numbers with about +/-1 as the nominal level: divide an oscillator's
volts by its peak on the way in.

```rust
let mut f = Oversampled::<OtaCascade>::new(48000.0);
f.set_mode(3); // "bp12"; f.modes() lists them
f.set(800.0, 0.7, 1.0);
let y = f.tick(saw_volts / 4.0);
```

| Filter | Responses | Character | Where it comes from |
|---|---|---|---|
| `Ladder` | 24 dB low-pass | Every stage saturates; bass thins as resonance rises; oscillates as a sine | Port of D'Angelo and Välimäki's model (MoogLadders "Improved", ISC), retuned |
| `DiodeLadder` | TB-303 low-pass | Resonance squelches; it weakens at low cutoffs and never quite oscillates, as on a 303 | Port of Open303's filter (MIT) |
| `Korg35` | 12 dB low-pass, 6 dB high-pass | Clipping inside the loop: resonance screams, then distorts | Pirkle's model after Eric Tarr's Faust version (MIT-style); saturation ours |
| `OtaCascade` | 24, 18, 12 dB low-pass; 12, 24 dB band-pass and high-pass; notch | Clean until pushed; oscillates in tune | Written here from the circuit's equations |
| `StateVariable` | 12 and 24 dB low-pass, band-pass, high-pass, notch | Gentle; colours mostly around its resonance | Cytomic's trapezoidal SVF; nonlinearities ours |
| `JunoVcf` | 24 dB low-pass | The Juno-6's filter, fitted to the hardware: exponential resonance slider, bass that drops with resonance, a loud self-oscillation with a little third harmonic | Port of the Ultramaster KR-106's filter (**GPL-3**), behind the `gpl` feature |

They are nonlinear, so `Oversampled` runs them at twice the sample rate
(four times for the two ladders) between half-band filters. That costs 23
samples of delay at two times and 26.5 at four (`latency()`).

What the tests check (`tests/filters.rs`), at 48 kHz:

- **Slopes and corners.** Every low-pass and high-pass falls at its stated
  rate, the band-passes peak at the cutoff at unity gain, the notches go
  below -100 dB. The diode ladder is the exception by nature: its
  "cutoff" is where it resonates, and with no resonance it is already
  4 dB down two octaves below that.
- **Tuning.** Rung just short of oscillation, the Korg 35 and
  state-variable filters sit within 0.1 cent of the cutoff from 110 Hz to
  7 kHz, and the two four-stage loops 4 cents flat (which is where four
  poles ring at 99 % feedback). The diode ladder's fit is its own: within
  a few cents above 1.7 kHz.
- **Oscillation.** Past full resonance four of them settle to a steady
  tone 0.2 to 0.75 of nominal level in size: the Korg 35 a cent flat, the
  OTA cascade and state-variable 6 cents, the ladder 20 to 26 cents (its
  stages saturate as it swings). The diode ladder does not oscillate.
- **Stability.** Noise at four times nominal level, with cutoff, resonance
  (to 1.2) and drive jumping every 32 samples: every mode stays bounded.
- **Aliasing.** A full-level sine at four times nominal drive: aliases
  more than 89 dB below the fundamental.

Things to know:

- The ladder's tuning is not the original's. As published, the model's
  resonance falls flat as the cutoff rises (eight semitones at 7 kHz when
  run at 96 kHz); `Ladder::set` corrects for that from the update's own
  small-signal response.
- The diode ladder's clipper in the feedback is in Open303's source but
  switched off there; it is switched on here so the filter stays bounded
  when pushed. Its resonance is weak at low cutoffs (Q of about 4 at
  440 Hz, 17 at 1.7 kHz) because of the high-pass Open303 puts in the
  feedback.
- In the state-variable low-pass, `drive` does little below the cutoff:
  the saturating input is small there, as in the circuit it is drawn from.
- `OtaCascade` follows no one instrument; `JunoVcf` is the one fitted to
  a real Juno. How the two compare is in [parity/README.md](parity/README.md).
- `JunoVcf` gives the same output as the KR-106's C++ to the last bit in
  24 test cases (`parity/kr106_port_check.py`). It oversamples by itself
  (four times, with short recursive half-band filters, so it adds almost
  no delay), its `resonance` is the Juno's slider (oscillating from about
  0.9), and it adds a little noise when quiet so that it can start to
  oscillate, about 70 dB below nominal level (`thermal_noise` turns it
  off).
- A formant response is two or three `StateVariable` band-passes in
  parallel; it is left to whatever uses these.

Cost at 48 kHz, oversampling included: 0.8 to 2.2 % of one core each, 3.4 %
for the ladder (`cargo run --release --example bench`). Licence notices for the three ports are in
[THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).

## Regenerating the reference data

Needs ngspice and Python with numpy.

```bash
cd spice && python3 calibrate.py && python3 reference_waves.py && python3 coupling.py && python3 sync_resets.py
```

```bash
cd spice/juno && python3 calibrate.py
```

```bash
cd spice/tb303 && python3 calibrate.py && python3 sync_resets.py
```

```bash
cd spice/buchla259 && python3 reference.py
```

```bash
cd spice/msk013 && python3 calibrate.py && python3 sync.py
```

## Licence

MIT, except two parts that derive from GPL-3 work. Before releasing this,
either the whole package goes under GPL-3 or these come out.

| Part | Why | Taking it out |
|---|---|---|
| `src/filter/juno.rs` | A port of the KR-106's filter, GPL-3 | Build with `--no-default-features` (it is behind the `gpl` feature), or delete the file and its lines in `src/filter/mod.rs` |
| `spice/msk013/` netlists, and arguably `src/msk013/` | Transcriptions of the MSK 013's GPL-3 design files; the Rust model was written from the circuit and calibrated by simulating those netlists (see the MSK 013 section) | Delete both folders, the `msk013` line in `src/lib.rs`, and the tests and example sections that use them; nothing else depends on them |

Notices for the permissively licensed ports are in
[THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).

## Sources

See [CITATIONS.md](CITATIONS.md).
