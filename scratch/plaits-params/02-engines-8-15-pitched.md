# Plaits engines 8–15 (original green bank, `dsp/engine/`): parameters and hidden constants

All paths are relative to `plaits/dsp/` unless prefixed with `plaits/resources/` (Python table generators) or `plaits/` (firmware top level).

**Conventions used below**
- `NoteToFrequency(n)` (engine/engine.h:39-43) = `a0 * 0.25 * 2^((n-9)/12)` with `a0 = 55 Hz / 47872.34` (dsp.h:47-48). In practice: standard MIDI note to frequency, normalized to the sample rate, with `n` clamped to -128..127 after the -9 offset.
- `ONE_POLE(y, x, c)` means `y += c*(x - y)`. `ParameterInterpolator` is a linear ramp across one render block (kBlockSize = 12 samples, dsp.h:51). Smoothing that runs "per block" therefore updates 4000 times per second.
- **Voice-level output gains** come from `RegisterInstance(engine, already_enveloped, out_gain, aux_gain)` (voice.cc:49-56). A negative gain means a limiter is used at that magnitude. These are the final OUT/AUX mix levels, and each engine table lists them.
- **Trigger in general.** Engines 8 to 14 never read `parameters.trigger` or `parameters.accent`. For these engines a patched TRIG only drives the voice's LPG/decay envelope, and the internal decay envelope then modulates note, TIMBRE and MORPH through the attenuverters (voice.cc:193-225). Speech (15) is the only engine in this bank that uses trigger and accent directly.
- Attenuverters (`*_modulation_amount`) range from -1 to +1 (plaits/ui.cc:81-85).

---

### 8. Virtual analog (VA) — `engine/virtual_analog_engine.cc`, `engine/virtual_analog_engine.h`, `oscillator/variable_shape_oscillator.h`, `oscillator/variable_saw_oscillator.h`

Two pairs of PolyBLEP oscillators. The build uses `VA_VARIANT 2` (virtual_analog_engine.h:36). **OUT** sums a variable-width square, which can hard-sync, with a variable saw/triangle "notch saw" detuned by HARMONICS. **AUX** is the "monster sync": two hard-synced variable-shape oscillators, the second one detuned by HARMONICS, output as their difference, `(osc2 - osc1) * 0.5` (line 192).
**Trigger behavior:** ignored by the engine. Unpatched, the drone is continuous. Patched, only the voice LPG/decay applies.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | `primary_f = NoteToFrequency(note)` drives the square (OUT) and sync oscillator 1 (AUX). `auxiliary_f = NoteToFrequency(note + detune)` drives the saw (OUT) and sync oscillator 2 (AUX). | Semitones, 1 V/oct |
| HARMONICS | Detune of the second oscillator, `ComputeDetuning(h)` (l.65-76): `d = clamp(2.05h - 1.025, -1, 1)`. `|d|*3.9999` indexes `intervals = {0, 7.01, 12.01, 19.01, 24.01}` and interpolates with a double smoothstep `S(S(frac))`, `S(x)=x²(3-2x)`. Sign follows `d`. The result is a bipolar sweep from -24 to +24 semitones that sticks on unison, 5ths, octaves, octave+5th and 2 octaves, each 1 cent sharp to produce beating. Applies to both OUT (saw against square) and AUX (sync pair 2 against pair 1). | 0..1, center 0.5 = unison. Fully saturated below about 0.012 and above about 0.988 |
| TIMBRE (OUT) | Square pulse width `square_pw = clamp(1.3t - 0.15, 0.005, 0.5)` (l.196-197): a narrow pulse becomes a square by t ≈ 0.5. Square level `square_gain = min(8t, 1)` (l.203) fades the square in over t = 0..0.125. Above t = 0.5 the square hard-syncs: slave = `note + (t-0.5)²·4·48` semitones (l.199-201, 217-218), up to +48 at t = 1. | 0..1. PW is linear. Sync is quadratic above 0.5 |
| TIMBRE (AUX) | Sync amount `sync = t²` (l.173). Both slaves run at `master + 48·t²` semitones (l.177-180). | 0..1, quadratic, 0 to +48 semitones |
| MORPH (OUT) | Saw shape (l.205-215). `saw_pw = (m<0.5 ? m+0.5 : 1-2(m-0.5)) * 1.1`, clamped 0.005..1. `saw_shape = clamp(10 - 21m, 0, 1)`, where 1 = variable-slope triangle and 0 = notched saw. Result: m 0..0.43 is a triangle whose slope skews toward a ramp, m 0.43..0.48 crossfades to the notch-saw, and m 0.5..1 slides the notch/PW point from 1 to 0. Saw level `saw_gain = clamp(8(1-m), 0.02, 1)` fades the saw out over m = 0.875..1. | 0..1, piecewise |
| MORPH (AUX) | Waveshape `shape = clamp(1.5m, 0, 1)` passed to VariableShapeOscillator (`square_amt = max(2(ws-0.5),0)`, `tri_amt = max(1-2ws,0)`, variable_shape_oscillator.h:137-138): triangle (m=0), saw (m=0.33), square (m≥0.67). PW `= clamp(0.5 + (m-0.66)·1.46, 0.5, 0.995)` (l.185-186), so from m = 0.66 the square narrows into a thin pulse. | 0..1 |
| accent / trigger | Unused by the engine. | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Algorithm variant | virtual_analog_engine.h:36. Alternative code paths at virtual_analog_engine.cc:85-118 (variant 0) and 120-164 (variant 1) | `VA_VARIANT 2` | Variant 0: two varishape oscillators (TIMBRE and MORPH set their shapes) plus a sync AUX. Variant 1: crossfade between a detuned pair, a single oscillator and a sync sound on TIMBRE, with AUX = oscillator 2. Variant 2: square + saw on OUT, monster sync on AUX. All three are fully written DSP. | Menu {0, 1, 2} |
| Detune interval table | virtual_analog_engine.cc:57-59 | `{0, 7.01, 12.01, 19.01, 24.01}` semitones | Which intervals HARMONICS sticks to, and the +1 cent beating offset | Any intervals in ±36 st. Beating offset 0..20 cents |
| Detune "stickiness" | virtual_analog_engine.cc:61-63, 75 | Smoothstep applied twice (`Squash(Squash(f))`) | How strongly HARMONICS snaps to the table intervals. 0 passes = linear glide | Integer 0..3 passes, or a continuous blend |
| HARMONICS scaling | virtual_analog_engine.cc:66 | `2.05h - 1.025` | Dead zones at the ends of the knob | Gain 2.0..2.2 |
| Sync range | virtual_analog_engine.cc:178, 180 (AUX), 201 (OUT) | 48 semitones | Maximum slave/master ratio in hard sync | 12..72 st |
| AUX sync curve | virtual_analog_engine.cc:173 | `t²` | Response of the sync sweep | Exponent 1..3 |
| OUT sync onset / curve | virtual_analog_engine.cc:199-201 | Starts at t = 0.5, `(t-0.5)²·4` | Where on TIMBRE sync begins, and its curve | Onset 0.3..0.8 |
| OUT square PW map | virtual_analog_engine.cc:196-197 | `1.3t - 0.15`, clamped 0.005..0.5 | Pulse-width sweep range | Min PW 0.005..0.5 |
| Square fade-in | virtual_analog_engine.cc:203 | `min(8t, 1)` | Square level at low TIMBRE (silent at 0) | Slope 1..∞ |
| Saw PW map | virtual_analog_engine.cc:205-209 | V-shaped map ×1.1 | Triangle-to-ramp skew and notch position | Scale 0.8..1.5 |
| Saw tri→notch crossfade | virtual_analog_engine.cc:211 | `10 - 21m` | Where on MORPH the triangle turns into the notch saw | Crossover 0.3..0.7 |
| Saw notch depth | oscillator/variable_saw_oscillator.h:42 | `kVariableSawNotchDepth = 0.2` | Depth of the step ("notch") in the notch-saw | 0..1 |
| Saw fade-out | virtual_analog_engine.cc:214-215 | `8(1-m)`, floor 0.02 | Saw level near MORPH = 1 | Floor 0..1 |
| OUT mix | virtual_analog_engine.cc:224-238 | square ×0.3, saw ×0.5, both normalized by `1/max(gains)` | Square vs saw balance | Each 0..1 |
| AUX varishape PW map | virtual_analog_engine.cc:182-186 | shape `1.5m`, PW `0.5 + (m-0.66)·1.46` clamped to 0.995 | Waveform morph speed and pulse-narrowing onset | Onset 0.5..0.9 |
| AUX combination | virtual_analog_engine.cc:192 | `(osc2 - osc1)·0.5` (difference) | Phase cancellation between the two sync voices. A sum would sound different | Sign ±1, gain 0..1 |
| Oscillator 2 start phase | virtual_analog_engine.cc:43 | `set_master_phase(0.25)` | Initial phase offset of the AUX pair, so the difference does not cancel at unison | 0..1 |
| Output gains | voice.cc:49 | OUT 0.8, AUX 0.8 | Level | 0..1 |

Skipped as implementation-only: PolyBLEP/integrated-BLEP residuals, `kMaxFrequency = 0.25` clamps and the PW-versus-frequency clamp (`pw ∈ [2f, 1-2f]`, variable_shape_oscillator.h:107-111), the `/(1+notch_depth)` output normalization, and the phase-wrap smoothing trick (variable_shape_oscillator.h:228-233, used only in phase-output mode).

#### Depth summary
**4 exposed controls (note, HARMONICS, TIMBRE, MORPH), ~17 worthwhile hidden params.** Needs a menu for `VA_VARIANT` (3 complete algorithms) and could offer an editable interval table. Everything else is a continuous slider.

---

### 9. Waveshaping — `engine/waveshaping_engine.cc` (+ `oscillator/oscillator.h` SLOPE shape, `plaits/resources/lookup_tables.py`)

A band-limited slope (triangle-to-ramp) oscillator feeds a waveshaper chosen from 5 interpolated i16 tables, then a wavefolder. **OUT** is the digital "sine-burst" fold (`lut_fold`). **AUX** crossfades from a pure sine, made by sine-shaping a separate triangle, to a second fold curve (`lut_fold_2`, a circuit model of an analog wavefolder) applied to the same shaped signal.
**Trigger behavior:** ignored by the engine (voice LPG only).

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | `f0 = NoteToFrequency(note)` for both oscillators | Semitones |
| MORPH | Slope oscillator PW `pw = 0.45m + 0.5` (l.73): m = 0 is a symmetric triangle, m = 1 an asymmetric slope (95% rise, close to a ramp). AUX's sine source always uses a 0.5 triangle (l.77). MORPH also widens the spectral estimate `slope = 3 + 5|m-0.5|` used for anti-alias taming. | 0..1, linear |
| HARMONICS | Waveshaper selection. `shape = 0.5 + (h-0.5)·atten` (l.93), times 3.9999, crossfades between tables 0..4 (l.106-124): 0 inverse-tan, 1 inverse-sin, 2 linear (h = 0.5 means no shaping), 3 bump, 4 double-bump. `atten = Tame(f0, slope, 16)` (l.83) pulls the selection back toward linear on high notes. | 0..1, center = bypass |
| TIMBRE | Fold depth: `index = shaped·g + 0.5` with `g = 0.03 + 0.46·t·atten2` (l.97, 125), reading the 512-point Hermite-interpolated `lut_fold` (OUT) and `-lut_fold_2` (AUX). AUX blend: `ov = t(2-t)` then `ov(2-ov)` (l.99-103) crossfades sine → fold_2. | 0..1. Fold gain linear 0.03..0.49. AUX crossfade strongly convex |
| accent / trigger | Unused | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Slope PW range | waveshaping_engine.cc:73 | `0.5 + 0.45m` (0.5..0.95) | Source waveform asymmetry, which adds even harmonics before shaping | 0.05..0.95 (allow reversal) |
| Waveshaper table set and order | waveshaping_engine.cc:106-110. Tables: plaits/resources/lookup_tables.py:86-108 (128-point half curves mirrored to 257) | [inv-tan `arccos(tan(s(1-2x))/8)/π`, inv-sin `arccos(1-2x)/π`, linear, bump `(1-cos(1.5πx))(1-cos(π·min(1,4-4x)))/4.5`, double-bump `sin(1.5πx)`] | Transfer-curve character. Bump and double-bump add strong even/odd overtones, inverse curves soften | Menu or editable curve list. The `8` in inv-tan (steepness) 2..16, the `1.5` in bump curves 1..3 |
| Fold curve (OUT) | lookup_tables.py:110-118 | `sin(8πx)·w + atan(3x)·(1-w)`, `w = exp(-4x²)²`, x ∈ [-1, 1] | Number of folds (sine frequency 8π gives about 8 lobes), center-window width, soft-clip edges | Fold freq 2π..16π, window 1..8, atan gain 1..10 |
| Fold curve (AUX) | lookup_tables.py:121-141 | 5 op-amp dead-band stages (resistors 10k/100k, 49.9k/44.2k, 91k/18k, 30k/71.4k, 68k/33k, r_fb 150k, v_sat 10.47 V), mixed and passed through diode `0.7x/(0.3+|x|)`, input ×12 V | Analog Buchla-style folder character | Input drive 6..24 V, diode knee 0.1..1 |
| Fold depth range | waveshaping_engine.cc:97 | offset 0.03, span 0.46 | Minimum and maximum fold gain (0.49 reaches the table edges) | Offset 0..0.2, span 0.2..0.49 |
| AUX sine↔fold crossfade curve | waveshaping_engine.cc:99-103 | Double `x(2-x)` | How fast fold_2 replaces the sine on TIMBRE | Exponent 0.25..1 |
| AUX clean source | waveshaping_engine.cc:77, 131 | Triangle at PW 0.5 through `Sine(x/4 + 0.5)` (a triangle-to-sine shaper) | The "dry" end of AUX is a pure sine | Could take PW from MORPH |
| Output gains | voice.cc:50 | OUT 0.7, AUX 0.6 | Level | 0..1 |

Skipped as implementation-only: the anti-alias taming function `Tame()` and its order constants 16/12 and spectral-richness estimates `3 + 5|m-0.5|`, `3 + 5·shape` (l.56-62, 81-88), the `127·x + 128` index scaling, the i16→float `/32768`, and Hermite interpolation details.

#### Depth summary
**4 exposed controls, ~8 worthwhile hidden params** (several of them are whole curves). The waveshaper table list and the two fold curves are best shown as curve or menu editors rather than single sliders.

---

### 10. 2-op FM — `engine/fm_engine.cc` (+ `oscillator/sine_oscillator.h` SinePM, `downsampler/4x_downsampler.h`, ratio table in `plaits/resources/lookup_tables.py`)

Classic 2-operator phase modulation (modulator → carrier, sine operators) at 4× oversampling, with bipolar feedback that is either phase feedback or frequency feedback. **OUT** is the carrier. **AUX** is a sub-octave sine (½ carrier frequency) phase-modulated by the carrier.
**Trigger behavior:** ignored by the engine.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Carrier at `NoteToFrequency(note-24)` at the 4× rate (so the real pitch is the note) (l.64, 81). Sub at half the carrier increment (l.107). | Semitones |
| HARMONICS | Modulator/carrier ratio in semitones = `Interpolate(lut_fm_frequency_quantizer, h, 128)` (l.66-69). The modulator runs at `note + ratio`, clamped to ≤ 0.5 normalized. The table holds 23 ratios, each repeated 3 times (plateaus): 0.5, 0.5+16¢, √2/2, π/4, 1, 1+16¢, √2, π/2, 7/4, 2, 2+16¢, 9/4, 11/4, 2√2, 3, π, 2√3, 4, 3√2, 3π/2, 5, 4√2, 8. In semitones: -12, -11.84, -6, -4.18, 0, 0.16, 6, 7.82, 9.69, 12, 12.16, 14.04, 17.51, 18, 19.02, 19.82, 21.51, 24, 25.02, 26.84, 27.86, 30, 36. Midpoints are inserted into the largest gaps until the table has 128 entries, so the knob sits on plateaus with glides between them. | 0..1, quasi-quantized |
| TIMBRE | FM index: `amount = 2·t²·hf_taming` (l.86). `SinePM` phase offset is in cycles, so the peak deviation is 2 cycles (4π rad). | 0..1, quadratic |
| MORPH | Feedback `fb = 2m - 1` (l.89). **m > 0.5:** the modulator is phase-modulated by a lowpassed copy of the *carrier output*, depth `0.25·fb²` cycles (l.108-110), giving a classic gritty "operator feedback". **m < 0.5:** the modulator *frequency* is scaled by `(1 + y·0.5·fb²)` (l.98, 104-105), where y is the same lowpassed carrier, giving chaotic, rough frequency modulation. 0.5 = no feedback. | 0..1, bipolar, quadratic each side |
| accent / trigger | Unused | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| FM ratio table | plaits/resources/lookup_tables.py:56-78. Read at fm_engine.cc:66-69 | 23 ratios (listed above), triple plateaus, gap-filled to 128 entries | Available harmonic and inharmonic ratios, and how "sticky" they are | Menu of ratio sets (harmonic-only, DX-style integer, free) plus a plateau-width slider 1..5 |
| Ratio detune ("+16 cents" entries) | lookup_tables.py:56-58 | +16 cents on 0.5, 1, 2 | Slow beating "chorus" ratios | 0..50 cents |
| Max FM index | fm_engine.cc:86 | 2.0 cycles (= 4π rad peak) | Brightness ceiling | 0.5..8 |
| Index curve | fm_engine.cc:86 | `t²` | Response of TIMBRE | Exponent 1..3 |
| Positive feedback depth | fm_engine.cc:108 | `0.25·fb²` cycles | Strength of the modulator PM self-feedback (noise/saw-like edge) | 0..1 |
| Negative feedback depth | fm_engine.cc:98 | `0.5·fb²` (frequency multiplier) | Strength of the frequency-feedback chaos | 0..2 |
| Feedback path lowpass | fm_engine.cc:113 | `ONE_POLE(prev, carrier, 0.05)` at the 4× rate (about 1.5 kHz corner) | Smoothness of the feedback signal. Higher values make it harsher and more chaotic | 0.01..1 |
| Sub-oscillator ratio | fm_engine.cc:107 | Carrier increment `>> 1` (½ frequency) | AUX pitch relative to the carrier | Menu {1/4, 1/2, 1, 2} |
| Sub PM depth | fm_engine.cc:112 | `amount·carrier·0.25` | How strongly the carrier modulates the sub on AUX | 0..1 |
| Output gains | voice.cc:51 | OUT 0.6, AUX 0.6 | Level | 0..1 |

Skipped as implementation-only: 4× oversampling with its `-24` semitone compensation and FIR downsampler (`4x_downsampler.h`, `lut_4x_downsampler_fir`), the high-frequency index taming `clamp(1-(modnote-72)·0.025,0,1)²` (l.76-78; reduces the index for modulator notes above about 96 real MIDI), the modulator clamp at 0.5, and SinePM's ±32 index offset trick.

#### Depth summary
**4 exposed controls, ~10 worthwhile hidden params.** The ratio table is the key discrete element: offer a ratio-set menu plus a "quantize strength / plateau width" slider. The sub ratio is a small menu.

---

### 11. Grain / formant — `engine/grain_engine.cc` (+ `oscillator/grainlet_oscillator.h`, `oscillator/z_oscillator.h`; `oscillator/vosim_oscillator.h` is present but commented out)

**OUT** is two "grainlet" oscillators: a windowed sine burst, hard-reset every pitch period. The burst sine is a *fixed-frequency formant* set by TIMBRE, and the second formant sits at a HARMONICS-controlled ratio of the first. They are summed and DC-blocked. **AUX** is a "Z" oscillator: a CZ-style resonant sine, synced to twice the pitch, multiplied by ramp and contour windows. Its formant *tracks the pitch* (TIMBRE sets semitones above the note).
**Trigger behavior:** ignored by the engine.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Carrier/window rate `f0` for both outputs (l.58). The grainlet carrier is clamped to ≤ 0.125 normalized (grainlet_oscillator.h:65-67). | Semitones |
| TIMBRE (OUT) | Formant 1 = `NoteToFrequency(24 + 84t)` (l.60): MIDI 24..108, about 32.7 Hz to 4.19 kHz, **independent of note**. | 0..1, exponential in Hz |
| TIMBRE (AUX) | Z formant = `NoteToFrequency(note + 96t)` (l.76): 0 to +96 semitones above the note (clamped to 0.25 normalized). | 0..1, exponential |
| HARMONICS (OUT) | Formant 2 = formant 1 × `2^((-24+48h)/12)` (l.61), so ±2 octaves with unison at 0.5. Carrier bleed: below 0.5, `b = 1-2h`, then `b(2-b)` (l.62-65), mixes the unmodulated window into each grain, `carrier·(formant+b)/(1+b)` (grainlet_oscillator.h:176). The result gets fatter and more pulse-like toward h = 0. | 0..1 |
| HARMONICS (AUX) | Z "mode" (z_oscillator.h:163-172), 3 regions. **<0.333:** offset 1, phase shift `0.25 + 1.5·mode`. **0.333–0.666:** phase shift `0.7495 - 0.75(mode-0.33)`, offset `-sin(phase shift)`. **>0.666:** same phase shift, offset 0.001. Changes the resonant waveform's phase and DC pedestal, i.e. its timbre family. | 0..1, 3 zones |
| MORPH (OUT) | Grain window shape `s = 0.33 + (m-0.33)·max(1 - 24·f0, 0)` (l.66-67). Above about f0 = 2 kHz it is forced toward 0.33. Carrier() (grainlet_oscillator.h:142-167) works on `3s` in 3 zones. **Zone 0:** a raised-cosine window compressed by `1 + 15(1-f)³`, short grains at m = 0 widening to a full window. **Zone 1:** asymmetric attack/decay breakpoint `0.001 + 0.499(1-f)³`, from symmetric to percussive. **Zone 2:** half-cosine decay compressed by `0.5 + 14.5f³`, from long to short decaying grain. | 0..1 |
| MORPH (AUX) | Z contour (z_oscillator.h:176-184). **<0.5:** `contour = 1 + (sin(c+0.25)-1)·2m`, and the second half-cycle ramp is scaled by 2m, fading from flat to a cosine window. **≥0.5:** `contour = sin(c + m/2)`, a phase-rotated window. | 0..1 |
| accent / trigger | Unused | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| OUT formant range | grain_engine.cc:60 | MIDI 24 + 84t (fixed, not key-tracked) | Low/high formant limits, and key-tracking amount (currently 0) | Base 0..60, span 48..108, key-track 0..1 |
| Formant 2 ratio span | grain_engine.cc:61 | ±24 st | Spread between the two grainlet formants | ±0..±36 st |
| Carrier bleed zone and curve | grain_engine.cc:62-65; grainlet_oscillator.h:176 | Active below h = 0.5, `b(2-b)` | How much of the bare window leaks into the output | Threshold 0..1, max bleed 0..2 |
| Grain-window shape constants | grainlet_oscillator.h:148, 154, 163 | Compression 15, breakpoint 0.001..0.5, decay compression 14.5 | Shortest grain length and attack/decay asymmetry extremes | 4..63 / 0.0001..0.5 / 4..63 |
| Window-shape pitch taming | grain_engine.cc:66-67 | Center 0.33, `1 - 24·f0` | At high notes MORPH loses effect (fixed 0.33). Musically audible as a pitch-dependent timbre | 0..48 |
| Second formant / mix | grain_engine.cc:69-73 | Two grainlets, equal 1:1 sum | Balance of formant 1 vs 2 | 0..1 crossfade |
| Z formant span | grain_engine.cc:76 | +96 st | Resonance sweep range on AUX | 24..120 |
| Z sync multiplier | z_oscillator.h:102, 108 | Discontinuity phase at `2·f0` (formant resets twice per period) | Resonant "double-pulse" character | Menu {1, 2, 4} |
| Z mode zone thresholds and phase constants | z_oscillator.h:163-172 | 0.333 / 0.666, `0.25 + 1.5·mode`, `0.7495 - 0.75(mode-0.33)`, offset 1 / -sin / 0.001 | Waveform families selected by HARMONICS on AUX | Thresholds 0..1. Could become a 3-way menu plus a continuous phase |
| VOSIM alternative | grain_engine.h:57, grain_engine.cc:41 (commented out); oscillator/vosim_oscillator.h | Unused | Two sync'd sine formants × carrier, a classic VOSIM. Could replace the Z oscillator on AUX | Menu {Z, VOSIM} |
| Output gains | voice.cc:52 | OUT 0.7, AUX 0.6 | Level | 0..1 |

Skipped as implementation-only: the DC blockers at `0.3·f0` (l.71, 85), PolyBLEP reset handling, frequency clamps (`kMaxFrequency·0.5` for the carrier, `kMaxFrequency` for the formant), and the `(sin+1)·0.25` window normalization.

#### Depth summary
**4 exposed controls (each with a different meaning on OUT and AUX, so effectively 7 mappings), ~10 worthwhile hidden params.** Discrete candidates: Z sync multiplier, Z/VOSIM model switch, and Z mode zones, which are already a hidden 3-way switch on HARMONICS.

---

### 12. Additive — `engine/additive_engine.cc` (+ `engine/additive_engine.h`, `oscillator/harmonic_oscillator.h`)

Chebyshev-recurrence additive synthesis. A procedural spectral envelope (peak position, width, comb-like "bumps") sets the partial amplitudes, which are smoothed and normalized. **OUT** uses harmonics 1–24 (two 12-partial oscillators; the file comment says 32, but the code renders 24). **AUX** uses the same envelope sampled only on "organ" harmonics 1, 2, 3, 4, 6, 8, 10, 12 (Hammond drawbar pitches without the 1' bar), rendered on a third 12-partial oscillator.
**Trigger behavior:** ignored by the engine.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Fundamental `f0`. Each partial k is attenuated by `(1 - 2·k·f0)` and dropped at Nyquist (harmonic_oscillator.h:69-73). | Semitones |
| TIMBRE | Spectral centroid. `center = t·(n + margin) - 0.5·margin`, with `n = N-1` (23 for OUT, 7 for AUX) and `margin = (1/slope - 1)/(1+bumps)` (l.62-64). The peak sweeps from below the 1st partial to beyond the last, so wide spectra can slide fully in and out. | 0..1, linear in partial index |
| MORPH | Spectral width. `raw = (1 - 0.6h)·m`, `slope = 0.01 + 1.99·raw³` (l.127-128). Per partial: `o = |i-center|·slope`, `g = (2·max(1-o,0))²` (l.69-72). m = 0 gives a very wide, flat spectrum (half-width ≈ 100 partials). m = 1 gives a single partial. HARMONICS reduces MORPH's reach by up to 40%. | 0..1, cubic |
| HARMONICS | "Bumps": `bumps = 16h²` (l.129). Each gain is multiplied by `1 + sin(2π(0.25 + o·bumps))` (l.74-77), then raised to the 4th power overall (`g*=g; g*=g`, l.78-79). This gives a ripple/comb pattern of formant-like peaks around the centroid, with more peaks as h rises. | 0..1, quadratic |
| accent / trigger | Unused | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Number of OUT partials | additive_engine.cc:108-111, 136; additive_engine.h:37-39 | 24 (index table 0..23). Engine allocates 36 slots, batch 12 | Spectral extent and brightness ceiling | Menu 8/12/24/36 (CPU-bound) |
| AUX harmonic set | additive_engine.cc:113-115, 146 | `{0,1,2,3,5,7,9,11}` = harmonics 1,2,3,4,6,8,10,12 | Organ-drawbar flavor of AUX | Menu: organ / odd-only / integer / custom list |
| Width curve | additive_engine.cc:128 | `0.01 + 1.99·x³` | Response and min/max width of MORPH | min 0.001..0.1, max 1..4, exponent 1..4 |
| Bump-to-width coupling | additive_engine.cc:127 | `1 - 0.6h` | HARMONICS narrowing MORPH's range | 0..1 |
| Bump density | additive_engine.cc:129 | `16h²` | Number of ripples across the spectrum | Max 4..32 |
| Bump phase | additive_engine.cc:74 | 0.25 (peak at centroid) | Whether the centroid sits on a ripple peak (0.25) or trough (0.75) | 0..1 (wraps) |
| Gain shaping exponents | additive_engine.cc:70-79 | Squared before the bump, then ^4 | Peak sharpness / contrast of the spectral envelope | Exponent 1..8 |
| Spectral smoothing | additive_engine.cc:91 | `ONE_POLE(amp, gain, 0.001)` per block (about 0.25 s time constant) | Spectral glide / "morph lag" when knobs move. Very audible | 0.0005..1 (≈ 0.5 s .. instant) |
| Output gains | voice.cc:53 | OUT 0.8, AUX 0.8 | Level | 0..1 |

Skipped as implementation-only: amplitude normalization (`sum = 0.001 + Σ`, l.66, 95-98), the per-partial anti-alias rolloff `(1-2f)` (harmonic_oscillator.h:73), recurrence re-seeding for the second batch, and the unused `Bump()` helper (l.102-106).

#### Depth summary
**4 exposed controls, ~8 worthwhile hidden params.** Discrete: partial count and AUX harmonic set (menus, or a per-partial mask editor). Spectral smoothing is a high-value continuous slider.

---

### 13. Wavetable — `engine/wavetable_engine.cc` (+ `oscillator/wavetable_oscillator.h` Differentiator/Hermite, waves from `plaits/resources/wavetables.py`)

Four banks of 8×8 single-cycle waves (128 samples, stored pre-integrated and differentiated at playback for anti-aliasing), read with trilinear interpolation (X, Y, bank). **OUT** is the interpolated wave. **AUX** is the same signal requantized to 32 levels (5-bit lo-fi).
**Trigger behavior:** ignored by the engine.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Phase increment `f0` | Semitones |
| TIMBRE | X = `t·6.9999` (column within a row: the member of a family). Pre-smoothed `ONE_POLE(…, 0.2)` per block (l.121). | 0..1, 8 columns |
| MORPH | Y = `m·6.9999` (row: the wave family). Same 0.2 smoothing (l.122). | 0..1, 8 rows |
| HARMONICS | Z = `h·6.9999`, smoothed with 0.05 (l.123). Bank positions 0..7 map to banks **A B C D D C B A** (`z ≥ 4 → 7-z`, l.184-189). The first half (h < 0.43) interpolates smoothly. From h 0.43 to 0.57, `quantization = clamp(Z-3, 0, 1)` ramps in (l.129), and from then on X/Y/Z fractional parts are pushed through `Clamp(frac, 16)` (steep 1/16-wide crossfades, l.137-139). The second half therefore replays the same banks in reverse **with stepped, non-interpolated wave selection**. | 0..1, 4 banks mirrored, smooth vs stepped halves |
| accent / trigger | Unused | — |

Banks (wavetables.py:227-274; index = `x + 8y + 64z`, so MORPH rows are the families below and TIMBRE picks the member):
- **A, "mild/additive":** sine harmonics 1–8; sine harmonics 2–24; "quadra"; Fibonacci combs; "pair"; triangle stacks; two drawbar-organ rows.
- **B, "formantish":** tri+saw; saw+tri; bursts; band-pass formants; formant F; digital formant F; pulse widths 1/2..1/32; sine-power.
- **C, Braids/Shruthi/Ambika:** male, choir, digi, drone, metal, fant, plus two rows of raw Braids waves 172–187.
- **D, user bank** (`LoadUserData`, l.73-91): user wave map, or by default a scrambled selection `w·101 mod 192` (l.80) of the 192 ROM waves. Up to 15+1 custom waves from user data.

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Bank map / Z layout | wavetable_engine.cc:184-189; 40-43 | Mirrored A B C D D C B A | Which banks HARMONICS visits and in what order | Menu: bank picker per Z slot, or a "mirror on/off" toggle |
| User bank default scramble | wavetable_engine.cc:80 | `w·101 mod 192` | Contents of bank D when no user data is loaded | Menu of preset maps / seed |
| Wave contents | plaits/resources/wavetables.py:227-274 | 192 ROM waves (see list above) | The raw material | Wave import / bank editor (a file-loading UI, not a slider) |
| Quantized-zone position | wavetable_engine.cc:129 | Ramp at Z 3..4 (h 0.43..0.57) | Where stepped mode begins. Could be a separate "interpolate ⇄ step" control | Independent 0..1 "quantize" slider |
| Step sharpness | wavetable_engine.cc:137-139 | `Clamp(frac, 16)` | How hard the stepped mode snaps (16 = 1/16-wide crossfade) | 1..64 |
| Position glide (per-sample LP) | wavetable_engine.cc:130-131, 156-158 | `clamp(2·f0·(4-3q), 0.01, 0.1)` | Pitch-dependent slew of wave scanning. Slower in stepped mode | 0.001..1 |
| Control pre-smoothing | wavetable_engine.cc:121-123 | X, Y: 0.2. Z: 0.05 (per block) | Knob/CV lag in wave selection | 0.01..1 |
| AUX bit depth | wavetable_engine.cc:214 | ×32 truncation (5-bit, truncating toward zero) | Lo-fi crunch on AUX | 1..8 bits (menu or stepped) |
| Output gains | voice.cc:54 | OUT 0.6, AUX 0.6 | Level | 0..1 |

Skipped as implementation-only: the integrated-wavetable differentiator and its `min(128·f0, 1)` lowpass, the gain normalization `(1/(f0·131072))·(0.95 - f0)` (l.153), Hermite interpolation, table size 128 + 4 guard samples, and the `6.9999` index scalings.

#### Depth summary
**4 exposed controls, ~8 worthwhile hidden params.** Heavily discrete: the bank layout/order, the user-bank map and wave contents need menus or a bank editor, and the AUX bit depth is a stepped selector. Quantize amount and glide are good continuous candidates.

---

### 14. Chords — `engine/chord_engine.cc` (+ `chords/chord_bank.cc/.h`, `oscillator/string_synth_oscillator.h`, `oscillator/wavetable_oscillator.h`)

A 4-note chord rendered on 5 voices (the 5th voice enables smooth inversions). Each voice is a divide-down organ/string-machine oscillator (7 footages built from 4 PolyBLEP saws), a 15-wave wavetable oscillator, or a staggered crossfade of the two. **OUT** is the full chord. **AUX** is the root note only (the voices carrying chord note 0) at ×3 gain.
**Trigger behavior:** ignored by the engine. Note that `ChordBank::Reset()` (which recomputes ratios) runs on engine change, not on trigger.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Base `f0 = NoteToFrequency(note)·0.998` (l.131). Voice frequencies are `f0·ratio[voice]`. The wavetable layer adds ×1.004 (l.148). | Semitones |
| HARMONICS | Chord type: `HysteresisQuantizer2(11 steps, hysteresis 0.075, non-symmetric)` on `h·1.02` (chord_bank.h:74, chord_bank.cc:89). Chords (semitones, chord_bank.cc:68-80): OCT {0, .01, 11.99, 12}, 5 {0, 7, 7.01, 12}, sus4 {0, 5, 7, 12}, m {0, 3, 7, 12}, m7 {0, 3, 7, 10}, m9 {0, 3, 10, 14}, m11 {0, 3, 10, 17}, 69 {0, 2, 9, 16}, M9 {0, 4, 11, 14}, M7 {0, 4, 7, 11}, M {0, 4, 7, 12}. | 11 discrete steps |
| TIMBRE | Inversion/voicing, smoothed `ONE_POLE(…, 0.1)` per block (l.111). `inv = t·20` (4 notes × 5 voices, chord_bank.cc:112). The integer part rotates notes up one at a time: `transposition = 0.25·2^((3 + inv_int - i) div 4)` (l.124-125), so at t = 0 the chord sits 2 octaves down and it climbs to about +3 octaves at t = 1. The fractional part crossfades the moving note between its old and new octave on two voices (l.129-133), base gain 0.25. | 0..1, 20 inversion steps with crossfades |
| MORPH | Smoothed with 0.1 (l.110). **0..0.465:** divide-down registration `r = max(1 - 2.15m, 0)`, read through the 8-entry registration table in *reverse* (m = 0 is the last entry, "saw+square+high harmonics"; m ≈ 0.465 is "square") (l.117, 71-82). **0.47..0.55:** staggered per-voice crossfade to the wavetable, each voice over a 0.02 window at fade points {0.55, 0.47, 0.49, 0.51, 0.53} (l.55-57, 135). **0.535..1:** wavetable scan `w = (m-0.535)·2.15` across 15 waves (l.132). | 0..1, 3 zones |
| accent / trigger | Unused | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Chord table | chords/chord_bank.cc:68-80 (default). Alternative 17-chord "JON_CHORDS" table at :41-63, enabled by `#define JON_CHORDS` (chord_bank.h:43, 45-49) | 11 chords (listed above), 4 notes each, ±0.01 st detunes on doubled notes | Harmony palette | Menu: table A (11) / table B (17) / user-editable 4-note tables |
| Chord quantizer hysteresis and scale | chord_bank.cc:89; chord_bank.h:74 | 0.075, ×1.02 | Chord-switching stability | Hysteresis 0..0.25 |
| Unison detune in OCT / 5 chords | chord_bank.cc:69-70 | 0.01 st (1 cent) | Beating on doubled notes | 0..20 cents |
| Inversion span | chord_bank.cc:112, 119, 124-125 | 20 steps, start transposition 0.25 (-2 oct), +1 oct per 4 steps, base voice gain 0.25 | Voicing range and register | Start -3..0 oct, steps 4..32 |
| Registration table | chord_engine.cc:59-69 | 8 entries × [saw 8', sq 8', saw 4', sq 4', saw 2', sq 2'] (square, saw, saw+saw, full saw, saw/square hybrid, saw+high sq, sq+high sq, saw+sq+high harmonics) | Organ/string-machine footages | Editable 6-drawbar mixer (6 sliders) or preset menu |
| Registration sweep scale | chord_engine.cc:117 | `1 - 2.15m` | How much of MORPH the organ zone uses | 1.5..3 |
| Organ→wavetable fade points | chord_engine.cc:55-57, 135 | {0.55, 0.47, 0.49, 0.51, 0.53}, slope 50 | Where and how staggered the per-voice crossover happens | Center 0.3..0.7, spread 0..0.1, slope 10..200 |
| Wavetable wave list | chord_engine.cc:84-102 | 15 waves from the wavetable ROM: Braids row (bank C, row 6) cols 1, 6, 4; drawbars (bank A, row 6) cols 0, 1, 2, 7; "Metal" row (bank C, row 4) cols 7..0 | Timbres for the upper MORPH zone | Menu / wave picker |
| Wavetable scan map | chord_engine.cc:132 | `(m - 0.535)·2.15` | Range of the wavetable sweep | Offset 0.4..0.7 |
| Layer detune | chord_engine.cc:131, 148 | Base ×0.998 (-3.5 ¢), wavetable ×1.004 (+6.9 ¢ vs organ) | Chorus/beating between layers during the crossfade | 0..±20 cents |
| AUX root gain | chord_engine.cc:166-169 | Root voices to AUX ×3, also summed into OUT ×1 | Bass/root level on AUX | 0..4 |
| Control smoothing | chord_engine.cc:110-111 | 0.1 per block on MORPH and TIMBRE | Glide of inversions and registrations | 0.01..1 |
| Output gains | voice.cc:55 | OUT 0.8, AUX 0.8 | Level | 0..1 |

Skipped as implementation-only: the divide-down high-frequency fade `clamp(4 - 32·note_f0, 0, 1)` (l.142-144), the string-synth octave shifting for very high notes (string_synth_oscillator.h:77-92), the wavetable oscillator's differentiator/scale `1/(f·131072)` and `(1-2f)` rolloff, the registration index scale `7 - 0.001`, and `note_count_` (computed but unused by this engine).

#### Depth summary
**4 exposed controls, ~12 worthwhile hidden params.** This is the most menu-heavy engine in this bank: the chord table (two built-in sets or user), the registration table (6-footage mixer per slot), and the 15-wave list are all discrete or table editors. HARMONICS is itself an 11-way switch.

---

### 15. Speech — `engine/speech_engine.cc` (+ `speech/naive_speech_synth.cc`, `speech/sam_speech_synth.cc`, `speech/lpc_speech_synth*.cc/.h`, `voice.cc:173-181`)

Three speech synthesizers selected and crossfaded by HARMONICS (`group = 6h`, l.67):
- **h 0–1/6:** naive formant ⇄ SAM crossfade (`blend = group`).
- **h 1/6–1/3:** SAM ⇄ LPC vowels (`blend = 2 - group`).
- **h > 1/3:** LPC with phoneme and word banks.

The blend uses a double smoothstep (l.110-111). **OUT** is the filtered voice. **AUX** is the raw excitation: glottal pulse train and/or noise.

**The three sub-synths:**
1. **Naive formant** (naive_speech_synth.cc). A band-limited impulse train is coloured by an 800 Hz band-pass (Q 0.5) and ×4, then fed to 5 parallel SVF band-pass formants (Q 20). Formant frequencies and amplitudes come from a 5-vowel × 5-register table (a, e, i, o, u, by phoneme row; the register columns raise formants), stored as MIDI note numbers: `f = 55 Hz·2^((n-33)/12)`, capped at note 160 (l.46-82, 148-151). MORPH = vowel, TIMBRE = register, bilinearly interpolated.
2. **SAM** (sam_speech_synth.cc). 3 sine formants hard-reset each pitch period and multiplied by a decaying ramp `(1-phase)`. Excitation is a lowpassed BLEP saw. Table of 9 vowels + 8 consonants (+ guard) (l.59-78), formant Hz = `table·8·(1 + 2.5·TIMBRE)` (l.98, 103), with a 16-step exponential amplitude LUT (l.81-86). MORPH interpolates the vowels.
3. **LPC-10** (lpc_speech_synth*.cc, TI Speak & Spell style). A 10-pole lattice filter, excited by a minimum-phase glottal pulse (`lut_lpc_excitation_pulse`) or ±noise (unvoiced), running at 8 kHz × rate ratio and decoded from bit-packed frames at 40 frames/s. Two kinds of material: a built-in phoneme table of 5 vowels + 10 consonants (lpc_speech_synth_phonemes.cc:35-124), and 5 word banks of TI-ROM words (lpc_speech_synth_words.cc). The banks are: 0 colours (red..violet, 7 words), 1 numbers (zero..ten, 11), 2 letters a..z (26), 3 NATO alphabet alpha..zulu (26), 4 synth words (analog, circuit, clock, control, digital, electronic, filter, frequency, generator, instrument, knob, machine, modular, modulator, operator, oscillator, patch, sequencer, synthesizer, vca, voltage, waveform; 22).

**Trigger behavior:**
- *Unpatched* (`TRIGGER_UNPATCHED`): LPC runs in "scan" mode. MORPH scrubs continuously (interpolated) through the 5 vowels, or through **every frame of the selected word bank**. Prosody and speed are forced to 0 by voice.cc (pitch flat at the note; no speed control).
- *Patched*:
  - In LPC vowel mode, a rising edge plays one pseudo-random consonant frame (index from `(morph + 3·timbre + 7·f0)·8 mod 10`, controller l.266-268), then returns to vowel scanning.
  - In word-bank mode, a rising edge plays the word selected by MORPH (`word = floor(morph·num_words)`), frame by frame at 40 fps × time-stretch, then holds the last frame. The engine reports `already_enveloped = true` so the LPG is bypassed, and **accent (LEVEL) becomes the output gain** (l.121-135).
  - The naive and SAM synths have a rising-edge "click/consonant" feature (50 ms of halved pitch and F1 for naive, l.105-112, 152-154; a random SAM consonant for 50 ms, l.124-128). The engine passes it `parameters.trigger == TRIGGER_RISING_EDGE` (speech_engine.cc:76, 102). voice.cc always sets `TRIGGER_HIGH` together with a rising edge (value 5, voice.cc:149-150), so **as written this equality is never true and these consonant/click features never fire**. A port may want to use `& TRIGGER_RISING_EDGE` and expose it.
- Voice-level coupling (voice.cc:173-181). The internal decay envelope's amount on pitch and MORPH is scaled by `clamp(2 - 6h, 0, 1)`: full in the naive/SAM zone, fading out by h = 1/3, absent for LPC. TIMBRE's envelope is not scaled. When TRIG is patched: `prosody_amount = FM attenuverter` (only if FM CV is unpatched) and `speed = MORPH attenuverter` (only if MORPH CV is unpatched). Otherwise both are 0.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| note | Glottal pitch for all three. LPC: `pitch_shift = f0 / (rate_ratio·100 Hz/fs)` (controller l.240-241), so the pitch follows the note independently of the formant shift. The recorded contour is re-centered around the note by prosody. SAM caps f0 at 0.0625 normalized (≈ 3 kHz). | Semitones |
| HARMONICS | Model/bank selector. 0–0.167 naive→SAM. 0.167–0.333 SAM→LPC vowels. Above 0.333, `HysteresisQuantizer2(6 steps, 0.1)` on `(6h-2)·0.275` (l.46, 118-119) gives -1 (LPC vowels+consonants, h ≈ 0.333–0.434), bank 0 colours (0.434–0.535), 1 numbers (0.535–0.636), 2 letters (0.636–0.737), 3 NATO (0.737–0.838), 4 synth words (0.838–1). Boundaries are approximate and ignore hysteresis. | 2 crossfade zones + 6 discrete banks |
| TIMBRE | *Naive:* vocal register, 5 interpolated columns. *SAM:* formant shift ×(1 + 2.5t), so 1..3.5×. *LPC:* formant shift by changing the LPC clock, `rate_ratio = 2^((t-0.5)·3)` = ±18 semitones (controller l.236-237), with pitch compensated. Outside 0.4..0.6 it also time-stretches words: `+(t-0.4)·(-45)` st below 0.4 and `(t-0.6)·(-45)` st above 0.6 (l.242-244), so low TIMBRE gives slower, deeper words (up to 2.83× longer) and high TIMBRE gives faster, chipmunk words. | 0..1 |
| MORPH | *Naive/SAM/LPC-vowels:* vowel position (naive 5, SAM 9, LPC 5 vowels; interpolated). *LPC words, untriggered:* continuous scrub position through all frames of the bank (`address·(num_frames - 1.0001)`, l.282). *LPC words, triggered:* word select (`floor(m·num_words)`). | 0..1 |
| accent | Word-bank mode with TRIG patched only: per-utterance gain (smoothed, l.298). Otherwise ignored (gain = 1). | 0..1 (0.8 if LEVEL unpatched) |
| trigger | See Trigger behavior above. | Bitmask |
| prosody (voice: FM attenuverter) | LPC pitch contour depth, `f = (100 Hz + (frame_f0 - 100 Hz)·prosody)·pitch_shift` (lpc_speech_synth.cc:62-64). 0 = monotone at the note, 1 = original intonation, **negative = inverted intonation**. | -1..1 |
| speed (voice: MORPH attenuverter) | LPC frame duration `×2^(-24·speed/12)` (l.242), so +1 is 4× faster and -1 is 4× slower. | -1..1 |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Model zone layout | speech_engine.cc:67-115 | `group = 6h`. Naive/SAM/LPC crossfades over 0..2, double-smoothstep blend | How much of HARMONICS goes to model morphing vs bank selection | Menu {naive, SAM, LPC} + separate morph slider |
| Word-bank quantizer | speech_engine.cc:46, 118-119 | 6 steps, hysteresis 0.1, scale 0.275 | Bank switching | Menu for the bank directly |
| LPC word banks | speech/lpc_speech_synth_words.h:36-44; .cc:1565-1571 | 5 banks, 92 words total | Vocabulary | Menu, or user LPC-10 import |
| LPC vowel/consonant table | speech/lpc_speech_synth_phonemes.cc:35-124; controller.h:89-90 | 5 vowels (a, e, i, o, u, energy 192, period 80) + 10 consonants | Untriggered "vowel scanner" sound and click consonants | Editable table / menu |
| Consonant chooser | lpc_speech_synth_controller.cc:266-268; sam_speech_synth.cc:126-127 | Pseudo-random `(m + 3t + 7f)·8 mod N` | Which consonant plays on trigger | Menu "consonant = random / fixed index" |
| LPC frame rate | lpc_speech_synth_controller.h:93; controller.cc:287-288 | 40 fps | Base speech rate | 10..160 fps |
| LPC base sample rate / formant shift span | controller.cc:236-237 | 48 kHz/6 = 8 kHz, ±18 st (`(t-0.5)·36`) | Formant-shift range | ±6..±36 st |
| Time-stretch dead zone and slope | controller.cc:242-244 | Dead zone 0.4–0.6, slope -45 st per unit, speed span ±24 st | Coupling between formant shift and speech rate | Dead zone 0..0.5, slope 0..60 |
| Reference F0 | lpc_speech_synth.h:40; lpc_speech_synth.cc:62 | 100 Hz | Center of the prosody contour (data normalized to it) | Keep fixed (data-dependent). Expose prosody only |
| Excitation gain / clip | lpc_speech_synth.cc:100, 113 | ×1.5, lattice output clamped ±2 | Drive / grit of the LPC filter | Drive 0.5..4 |
| Excitation pulse shape | plaits/resources/lookup_tables.py:188-217 (`lpc_excitation_pulse`) | TI-style 40-sample chirp, minimum-phase, 32× upsampled | Buzz character of voiced sounds | Menu {TI chirp, impulse, saw} |
| Naive formant table | naive_speech_synth.cc:46-82 | 5 vowels × 5 registers × 5 formants (MIDI note, amp/256) | Vowel identities and register spread | Editable / menu |
| Naive formant Q and colouration | naive_speech_synth.cc:93, 120, 155 | SVF Q 20. Pulse band-pass 800 Hz, Q 0.5, ×4 | Resonance sharpness, glottal tone | Q 5..50. Colour 200..3000 Hz |
| Naive click | naive_speech_synth.cc:106, 111, 152-153 | 50 ms, pitch ×0.5, F1 ×0.5 (currently never fires, see above) | Plosive-like onset | 0..200 ms |
| SAM phoneme table | sam_speech_synth.cc:59-78 | 9 vowels + 8 consonants, 3 formants (Hz/8, amp index) | SAM vowel set | Editable / menu |
| SAM formant shift span | sam_speech_synth.cc:98, 103 | `1 + 2.5t` (1..3.5×) | Formant scaling range | 0.5..6× |
| SAM consonant length | sam_speech_synth.cc:125 | 50 ms (currently never fires, see above) | Consonant duration | 0..200 ms |
| SAM excitation HP | sam_speech_synth.cc:172 | `min(16·f, 1)` | Brightness of the AUX buzz | 4..64 |
| Envelope scaling vs HARMONICS | voice.cc:174-175 | `clamp(2 - 6h, 0, 1)` | Whether the internal decay envelope bends pitch and vowel | Fixed curve, or expose "env amount" |
| Output gains | voice.cc:56 | OUT -0.7 (limiter), AUX 0.8 | Level / limiting | 0..1 |

Skipped as implementation-only: the LPC-10 decode tables (energy, period and k0–k9 quantization LUTs, controller.cc:44-111), the bitstream parser, BLEP resampling between the LPC clock and 48 kHz, the SAM amplitude LUT (a fixed exponential), the SAM f0 cap of 0.0625, the naive formant cap of note 160, frame-buffer limits (1024 frames, 32 words), and the `1.0001`/`1.001` index guards.

#### Depth summary
**6 engine-level exposed controls (note, HARMONICS, TIMBRE, MORPH, trigger, accent) + 2 voice-level (prosody, speed) = 8; ~18 worthwhile hidden params.** This is the deepest engine in this bank and the most discrete. Model choice (naive/SAM/LPC), word bank (6 options), phoneme/vowel tables, consonant selection and excitation shape all need menus or table editors. HARMONICS mixes two continuous crossfades with a 6-way switch, so a flat UI should split it into "model" and "bank" controls. Note the dead consonant/click code path.
