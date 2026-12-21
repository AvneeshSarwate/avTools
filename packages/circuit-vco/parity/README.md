# Parity checks against the KR-106's Juno filter

Two checks, both against the Ultramaster KR-106's `KR106VCF.h` built from
source:

- `kr106_port_check.py`: `filter::JunoVcf`, the Rust port of that file,
  gives the same output as the original, sample for sample. Last run: no
  difference at all in 24 cases (sawtooth, noise, a loud sawtooth and
  silence, at six settings including swept cutoffs and self-oscillation).
- `kr106_parity.py`: how `filter::OtaCascade`, which follows no one
  instrument, differs from it. The rest of this page.

## `filter::OtaCascade` against the KR-106's Juno filter

`OtaCascade` was written from the circuit's equations, without following
any instrument's measurements. The Ultramaster KR-106 (GPL-3.0) has a Juno
filter fitted to a Juno-6 and Juno-106. This folder sets the two side by
side. The KR-106's C++ is not in this folder: `kr106_harness.cpp` is ours
and only calls it. Fetch the header yourself. (Its Rust port is in the
package, as `src/filter/juno.rs`, under the GPL.)

```bash
curl -LO https://raw.githubusercontent.com/kayrockscreenprinting/ultramaster_kr106/main/Source/DSP/KR106VCF.h
```

```bash
g++ -O2 -std=c++17 -o kr106_harness kr106_harness.cpp
```

```bash
cargo build --release --example filter_probe
```

```bash
python3 kr106_parity.py ./kr106_harness ../target/release/examples/filter_probe
```

```bash
python3 kr106_port_check.py ./kr106_harness ../target/release/examples/filter_probe
```

`KR106VCF.h` is the KR-106's readable reference filter; the plugin itself
runs an optimized version of the same model (`KR106VCF_OPTIMIZED.h`), which
was not built. Levels: the KR-106 feeds its filter a sawtooth of +/-0.5 and
this package takes +/-1 as nominal, so signals are halved on the way into
the KR-106 and doubled on the way out.

## What came out (48 kHz, KR-106 in its Juno-6 mode at four times oversampling)

| | KR-106 | `OtaCascade` |
|---|---|---|
| Corner (-3 dB) with no resonance, cutoff set to 250 / 1000 / 4000 Hz | 111 / 521 / 1821 Hz | 109 / 438 / 1757 Hz |
| Resonance control | exponential: +5 dB peak at 0.5, +18 dB at 0.75, +41 dB at 0.9, oscillating by 1.0 | linear: +8 dB at 0.5, +15 dB at 0.75, +21 dB at 0.9, oscillating just past 1.0 |
| Bass lost at a resonance giving a +18 dB peak | 7.7 dB | 4.1 dB |
| Self-oscillation pitch, 110 Hz to 7 kHz | 4 to 14 cents sharp | 6 cents flat |
| Self-oscillation size, against a nominal sawtooth's peak of 1 | 1.6 (0.9 at 7 kHz) | 0.75 |
| Self-oscillation third harmonic | -46 to -48 dB | -62 to -67 dB |
| Third harmonic of a 250 Hz sine in the pass band, at nominal level and at three times it | -68 dB, -49 dB | -124 dB, -107 dB |
| A 1 kHz sine on the resonant peak, from a tenth of nominal level to three times it: gain falls by | 8.5 dB | 14.4 dB |

In words: the same filter in outline (same corner to within a fifth, same
slope, the same squashing of the resonant peak as level rises), with four
differences that should be audible.

1. **The resonance control's law.** The Juno's is exponential, so most of
   its action is in the top third of the slider. Ours is linear.
2. **Bass loss.** The Juno loses about 3.5 dB more bass at high resonance
   than ours, which makes up half of the loss by choice.
3. **Self-oscillation.** The Juno's is about twice as loud against the
   oscillators and has an audible third harmonic; ours is quieter and
   nearly a pure sine.
4. **Pass-band colour.** Pushed to three times nominal level the Juno adds
   a third harmonic at -49 dB; ours stays clean until much harder.

The KR-106's corner also has a bump around 500 Hz to 1 kHz (a fit to its
hardware measurements) that ours does not.
