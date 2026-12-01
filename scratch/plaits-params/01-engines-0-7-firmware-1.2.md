# Plaits firmware 1.2 bank (engine2/): engines 0-7

Paths below are relative to `eurorack/plaits/dsp/` unless they start with `plaits/` (for example `plaits/resources.cc`). Line numbers refer to the checked-out source.

Conventions used in the formulas:
- `f0 = NoteToFrequency(note)` (engine/engine.h:39-43) = `a0*0.25*2^((note-9)/12)`, where `a0 = 55/47872.34` (dsp.h:47-48). The result is a normalized frequency (cycles per sample), so note 69 is about 440 Hz.
- `Sine(p)` = sin(2π·p), read from a wrapping lookup table (oscillator/sine_oscillator.h:48). `Sine(p+0.25)` is a cosine.
- `stmlib` is an empty submodule in this checkout. `Svf`, `NaiveSvf`, `SoftClip`, `ParameterInterpolator` and `HysteresisQuantizer2` therefore follow upstream stmlib: `Svf::set_f_q(f, Q)` is a TPT SVF with damping 1/Q; `SoftClip(x)` = x(27+x²)/(27+9x²), clamped to ±1 beyond |x|>3.
- Voice-level behavior is the same for every engine below and is not repeated per engine. When TRIG is patched, the internal decay envelope modulates TIMBRE, MORPH and FM through the attenuverters (voice.cc:193-225). The LPG runs unless the engine reports `already_enveloped`. The output post-gains are OUT/AUX = 1.0/1.0, 0.7/0.7, 1.0/1.0 (×3), 0.7/0.7, 0.8/0.8 and 0.5/0.5 for engines 0-7 (voice.cc:40-47).

---

### 0. VA-VCF — `engine2/virtual_analog_vcf_engine.cc`, `oscillator/variable_shape_oscillator.h`
A polyBLEP saw/square/pulse oscillator, plus a square sub-oscillator, feeds a soft-clipped 2-stage SVF. Stage 1 is a resonant 12 dB LP/HP; an optional second LP stage makes it 24 dB/oct. **OUT** = low-pass output (2- or 4-pole, saturated). **AUX** = the stage-1 high-pass output (2-pole, saturated).
**Trigger behavior:** the engine ignores `trigger` (and has no envelope of its own). When unpatched, it drones. When patched, Plaits' LPG and the internal decay envelope (voice level) shape it.

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | `f0`. The sub-oscillator plays at `0.501·f0`. Filter cutoff tracks the note 100%. | semitones, exponential |
| harmonics | **Resonance + filter slope + drive.** `res = 2.667·max(|h−0.5|−0.125, 0)` (0 for h∈[0.375,0.625], 1 at both ends). `q = res⁴·48`. Stage-1 Q = 0.5+q (0.5…48.5), stage-2 Q = 0.5+0.025q (0.5…1.7). `stage2_gain = clamp(1−(h−0.4)·4, 0, 1)`: 4-pole for h≤0.4, crossfading to 2-pole by h≥0.65. `gain = clamp(h+0.15, 0.7−0.3·res², 1)` sets the drive into each SoftClip. | 0…1. Left half = resonant 24 dB, center = clean, right half = resonant 12 dB and hotter drive. Quartic resonance curve. |
| timbre | **Cutoff.** `fc = f0·2^((t−0.2)·10)`, i.e. −24 st…+96 st relative to the note, capped at 0.25 (≈12 kHz). | 0…1, exponential (10 octaves) |
| morph | **Waveform + sub level.** `shape = clamp((m−0.25)·2+0.5, 0.5, 1)`: saw for m≤0.25, morphing to square at m=0.5. `pw = clamp((m−0.5)·2+0.5, 0.5, 0.98)` for m≤0.75, else `2.5−2m`: square → narrow pulse (0.98) at m≈0.75 → back to square at m=1. `sub = max(|m−0.5|−0.3, 0)·5`: sub fades in below m=0.2 and above m=0.8, reaching gain 1 at the extremes. | 0…1, piecewise linear: saw+sub → saw → square → pulse → square+sub |
| accent | unused | — |
| trigger | unused by the engine (see above) | — |
| OUT vs AUX | Same cutoff, Q and drive. OUT = `SoftClip(LP·gain)`, plus stage 2 when it is engaged. AUX = `SoftClip(HP·gain)` from stage 1 only, so AUX is always 2-pole. | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Waveform map breakpoints (saw→square span, PW sweep span, PW return) | engine2/virtual_analog_vcf_engine.cc:69-76 | shape ramps over m 0.25…0.5; PW ramps 0.5→0.98 over 0.5…0.75, then returns over 0.75…1 | Order and speed of the MORPH waveform sweep | Expose as separate "shape" (saw↔square) and "PW" (0.5…0.98) params |
| Max pulse width | :76 | 0.98 (the oscillator also clamps PW to [2f, 1−2f]) | Thinness of the narrowest pulse | 0.5…0.99 |
| Sub-oscillator ratio / detune | :81 | 0.501 × f0 (one octave down, ≈+3.5 cents sharp) | Sub pitch and beating against the main oscillator | ratio 0.25/0.5/1 (menu), detune ±20 cents |
| Sub waveform | :81 | pw 0.5, shape 1.0 (square) | Sub timbre | shape 0.5…1 (saw↔square), PW 0.5…0.98 |
| Sub level curve | :78 | `max(|m−0.5|−0.3,0)·5` (0 to 1 over the outer 20% of MORPH) | When and how loud the sub enters | Independent sub level 0…1 (or a threshold of 0…0.5) |
| Cutoff mapping (offset, span, key tracking) | :83-84 | offset 0.2, span 120 st, 100% key tracking | Cutoff range relative to the note | offset 0…0.5, span 60…144 st, key tracking 0…100% |
| Max cutoff | :107 | 0.25 normalized (≈12 kHz) | Top of the filter sweep | 0.1…0.45 |
| Resonance dead-zone / slope / curve | :89-92 | dead zone ±0.125, slope 2.667, `q = res⁴·48` | How fast resonance comes in; maximum Q | dead zone 0…0.25, max q 4…100 |
| Stage-2 Q factor | :112 | 0.5 + 0.025·q | Resonance of the second (24 dB) pole pair | 0…0.5 × q |
| 2-pole/4-pole crossfade | :86 | `1−(h−0.4)·4` (fully 4-pole ≤0.4, fully 2-pole ≥0.65) | Filter slope selection | Separate continuous "slope" 0…1 |
| Drive / input gain | :93-94 | `clamp(h+0.15, 0.7−0.3·res², 1)` | Saturation amount into and after the filter, and resonance gain compensation | Separate drive 0.3…4 |
| Saturation stages | :115-127 | SoftClip at input, after stage-1 LP, after stage-2 LP, and on HP | Where the filter distorts | Per-stage on/off (menu) or a drive multiplier |
| Filter mode routing | :119-127 | OUT = LP, AUX = HP | Output responses | Menu: LP/BP/HP/notch for each output (the SVF produces them all) |

Skipped as implementation-only: per-block ParameterInterpolators (`previous_*`), FREQUENCY_FAST tan approximation, polyBLEP residuals, the oscillator's PW clamp [2f, 1−2f] and kMaxFrequency 0.25.

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph; accent and trigger unused inside the engine), ~13 worthwhile hidden params. Switch-like: sub octave ratio, filter output modes and saturation-stage enables need menus/toggles; everything else is a slider.

---

### 1. Phase distortion — `engine2/phase_distortion_engine.cc`, `oscillator/variable_shape_oscillator.h`
A cosine carrier is phase-modulated by an asymmetric (variable-PW) triangle, rendered at 2× and decimated. **OUT** = phase distortion: the triangle modulator is hard-synced to the carrier period, so the spectrum stays harmonic whatever the ratio (CZ-style resonant sweep), and the carrier phasor itself is also warped by the asymmetry. **AUX** = classic phase modulation with a free-running triangle modulator (inharmonic at non-integer ratios, no phasor warp).
**Trigger behavior:** the engine ignores `trigger`. Unpatched it drones; patched, the voice-level LPG and decay envelope apply.

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | Carrier pitch. The code uses `0.5·f0` per oversampled sample, which equals `f0` at the output rate. | semitones |
| harmonics | **Modulator ratio.** `modulator_f = min(0.25, f0·2^(LUT(h)/12))`, where `LUT` = `lut_fm_frequency_quantizer` (plaits/resources.cc:3286, 129 points over h). The LUT spans −12…+36 st (ratio 0.5…8) with flat plateaus at 0.5, 0.505, 0.707, 0.785, 1, 1.009, 1.414, 1.571, 1.75, 2, 2.019, 2.25, 2.75, 2.83, 3, 3.14, 3.46, 4, 4.24, 4.71, 5, 5.66 and 8, with linear ramps between plateaus. | 0…1, quantized-with-glide |
| timbre | **Modulation index.** `amount = 8·t²·(1 − 3.8·modulator_f)` (`modulator_f` is per oversampled sample), so the index drops at high modulator frequencies. | 0…8, quadratic |
| morph | **Asymmetry.** `pw = 0.5 + 0.49·m` sets the modulator triangle's rise/fall split (symmetric triangle → ramp). On OUT the carrier phasor is also warped: `φ += (φ⁴ − φ)·|pw−0.5|·2` (variable_shape_oscillator.h:232-233). | 0…1, linear (pw 0.5…0.99, further clamped to [2f, 1−2f]) |
| accent | unused | — |
| trigger | unused | — |
| OUT vs AUX | OUT = `cos(2π·(φ_warped + amount·tri_synced·w(2−w)))`, with `w = 4φ(1−φ)` as a fade near the carrier wrap. AUX = `cos(2π·(φ + amount·tri_free))`. | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Ratio quantizer table | engine2/phase_distortion_engine.cc:61-64, plaits/resources.cc:3286 | −12…+36 st with 23 plateaus (listed above) | Which ratios HARMONICS snaps to | Menu: quantized / free (continuous −24…+48 st) / integer-only |
| Max modulation index | :66 | 8.0 | Brightness ceiling | 1…16 |
| Index curve | :66 | t² | TIMBRE feel | exponent 1…3 |
| HF index compensation | :67 | 3.8 | How much the index drops at high modulator pitch (anti-harshness) | 0…4 |
| Asymmetry range | :65 | 0.5 + 0.49·m | Triangle → ramp skew | pw 0.01…0.99 (allow the <0.5 side too) |
| Modulator waveshape | :73, :75 | 0.0 (pure triangle; the oscillator supports 0 = tri, 0.5 = saw, 1 = square) | Modulator waveform: harder, buzzier PD/PM | 0…1 |
| Carrier phasor warp | oscillator/variable_shape_oscillator.h:232-233 | `(φ⁴−φ)·|pw−0.5|·2`, OUT only, tied to MORPH | Extra CZ-style "resonance" skew of the carrier | 0…1 independent amount |
| Sync wrap window | oscillator/variable_shape_oscillator.h:228-229 | `w·(2−w)`, w = 4φ(1−φ) | Tapers the modulation toward the carrier wrap (softens the sync edge) | 0…1 blend (off = harsher sync) |
| Carrier waveform | engine2/phase_distortion_engine.cc:79-83 | cosine (Sine(φ+0.25)) | Carrier shape | Menu: sine/cosine/triangle |

Skipped as implementation-only: 2× oversampling with naive averaging decimation (:76-84), `0.5·f0` rate compensation (:60), the modulator frequency clamp of 0.25 (:61), the temp buffer, and polyBLEP.

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph), ~9 worthwhile hidden params. Switch-like: ratio quantization mode and carrier waveform need menus. Note that HARMONICS is itself semi-discrete (plateaus), so a UI could show the snapped ratio.

---

### 2-4. Six-op FM (3 patch banks) — `engine2/six_op_engine.cc/.h`, `fm/voice.h`, `fm/operator.h`, `fm/algorithms.h/.cc`, `fm/envelope.h`, `fm/lfo.h`, `fm/dx_units.h/.cc`, `fm/patch.h`
A DX7-compatible 6-operator FM voice (32 algorithms, DX-style EGs, LFO and pitch EG) runs from 32-patch DX7 SysEx banks, with 2-voice polyphony. Engines 2, 3 and 4 are the same instance loaded with `fm_patches_table[0/1/2]` (voice.cc:131-133), or with a user-uploaded bank. Bank 0 holds basses/synths/metallic, bank 1 keys/plucked/mallets/percussion, bank 2 organs/pads/strings/brass (plaits/resources/fm_patches.py). **OUT = AUX** = `SoftClip(0.25·Σvoices)` (six_op_engine.cc:172), so they are identical mono outputs. The engine is registered `already_enveloped` (voice.cc:42-44), so the LPG is always bypassed.
**Trigger behavior:**
- *Unpatched* (six_op_engine.cc:112-126) = "envelope scrubbing". Both voices load the patch at HARMONICS. Voice 0 has `sustain=true` and its envelopes are evaluated at a frozen time `t = MORPH·1.5 s` (`RenderAtSample`, gate_duration = 1.5 s, voice.h:169-170). The LFO is scrubbed to `2 s·MORPH` (:114). Voice 1 stays un-gated, so it is silent. Note and velocity are tracked continuously.
- *Patched* (:127-151) = real note-on/off with round-robin over 2 voices (`kNumSixOpVoices`, six_op_engine.h:42). Each rising edge advances `active_voice_`, loads the *currently selected* patch into that voice and resets its LFO (phase only if the patch's LFO-sync bit is set; the delay always resets). Gate = TRIGGER_HIGH, so gate length drives sustain/release. The previous voice keeps releasing, which gives overlapping tails and allows two different patches at once. Note, velocity and MORPH are written only to the active voice; TIMBRE goes to both. Note and velocity are latched at note-on for keyboard/rate/velocity scaling (voice.h:186-191). The patch-phase reset happens on note-on if the patch's osc-sync bit is set (voice.h:194-198).

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | `f_op = ratio·(55/sr·0.25)·2^((note−9 + 12·(pitchEG+LFO_pitch))/12)` (voice.h:181-182, 206); fixed-frequency operators ignore it. Also drives keyboard level scaling and rate scaling. | semitones |
| harmonics | **Patch select.** `HysteresisQuantizer2(32 steps, hysteresis 0.005)` on `h·1.02` (six_op_engine.cc:76, 110) gives patch 0…31 of the bank. When the trigger is patched, the new patch loads only on the next trigger. | 32 discrete steps |
| timbre | **Brightness.** Adds `(t−0.5)·32` to the level of every *modulator* operator only (`is_modulator` from the algorithm), scaled by 0.125: ±2 units in the 2^(level) domain, ≈ ±12 dB of modulator output level, capped by headroom `127−level` (voice.h:219-225). | 0…1, ±12 dB on modulators (exponential in amplitude) |
| morph | **Envelope control.** Unpatched: scrub position (0…1.5 s into the envelopes, 0…2 s into the LFO). Patched: time scaling. Attack/decay rate × `2^((0.5−m)·8)` (×16 faster … ×1/16 slower); release rate × `2^(−|m−0.3|·8)` (release rate ×1 at m=0.3, ×0.19 at m=0, ×0.021 at m=1, so higher MORPH gives much longer releases) (voice.h:165-168). | 0…1, exponential |
| accent | **Velocity.** `nv = 16·(cbrt(accent) − 0.918)` (via `lut_cube_root`, dx_units.h:147-152); per-operator level += 0.125·nv·velocity_sensitivity(0…7). With LEVEL unpatched, accent = 0.8. | 0…1, cube-root curve |
| trigger | See above (gate + round-robin + patch latch). | bitmask |

#### Internal (patch) parameters — DX7 voice data, per patch (fm/patch.h:45-92, unpacked :98-145)
| Group | Fields | Count | Range |
|---|---|---|---|
| Per operator ×6 | EG rate 1-4, EG level 1-4 | 8 | 0-99 |
| | Keyboard level scaling: break point, left depth, right depth, left curve, right curve | 5 | 0-99 / 0-99 / 0-99 / curve 0-3 (−LIN, −EXP, +EXP, +LIN; dx_units.h:171-187) |
| | Keyboard rate scaling | 1 | 0-7 |
| | Amp-mod sensitivity | 1 | 0-3 (lut 0, 0.2588, 0.4274, 1) |
| | Velocity sensitivity | 1 | 0-7 |
| | Output level | 1 | 0-99 (OperatorLevel → TL curve, dx_units.h:89-97) |
| | Osc mode (ratio/fixed) | 1 | 0/1 |
| | Coarse | 1 | 0-31 (ratio mode: lut_coarse 0.5, 1, 2…31 as semitones; fixed: 1/10/100/1000 Hz decades) |
| | Fine | 1 | 0-99 (ratio ×(1+0.01·fine); fixed: 0.39864 st/step) |
| | Detune | 1 | 0-14 (±7 × 0.015 st) |
| | **Subtotal** | **21 × 6 = 126** | |
| Global | Pitch EG rate 1-4, level 1-4 | 8 | 0-99 (level 50 = 0; ±4 oct, dx_units.h:105-109) |
| | Algorithm | 1 | 0-31 (32 DX7 algorithms, fm/algorithms.cc:111+) |
| | Feedback | 1 | 0-7 (`2^fb/512`, operator.h:98) |
| | Osc key sync (phase reset) | 1 | 0/1 |
| | LFO: rate, delay, pitch-mod depth, amp-mod depth, sync, waveform, pitch-mod sensitivity | 7 | 0-99 ×4, 0/1, 0-5 (tri, saw-down, saw-up, square, sine, S&H), 0-7 |
| | Transpose | 1 | 0-48. **Unpacked but never used** by fm/voice.h |
| | Name | 10 chars | display only |
| **Total sound-affecting** | | **144 per patch** (126 operator + 18 global), ×32 patches per bank | |

Six of these are discrete selectors that need menus: algorithm (32), LFO waveform (6), KS curves (2 per op), osc mode (per op), coarse (32 steps), feedback (8). The two sync bits are toggles.

#### Hardcoded constants worth exposing (engine level, beyond the patch)
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Polyphony / voice allocation | engine2/six_op_engine.h:42; six_op_engine.cc:128-131 | 2 voices, round-robin, previous voice released | Tail overlap, patch-switch overlap | 1…8 voices (menu); mono/legato option |
| Patch quantizer | six_op_engine.cc:76, :110 | 32 steps, hysteresis 0.005, ×1.02 | Patch selection by HARMONICS | Replace with a patch menu plus an optional CV-scan |
| Scrub span (unpatched) | fm/voice.h:169; six_op_engine.cc:114 | Envelope 1.5 s; LFO 2.0 s × MORPH | How far MORPH scrubs into the envelope/LFO | 0.25…10 s |
| A/D time scaling | fm/voice.h:165-166 | `2^((0.5−m)·8)` (±4 octaves, center m=0.5) | Attack/decay stretch | span ±0…6 oct, center 0…1 |
| Release time scaling | fm/voice.h:167-168 | `2^(−|m−0.3|·8)`, peak at m=0.3 | Release stretch | separate release-scale param ±4 oct |
| Brightness depth / target | fm/voice.h:219-223 | ±16 level units × 0.125 (±2 → ≈±12 dB), modulators only | TIMBRE effect size; which operators respond | depth 0…±48 units; target menu: modulators / carriers / all / per-op mask |
| Velocity curve | fm/dx_units.h:150-151 | `16·(cbrt(v) − 0.918)` | Velocity response | offset 0.8…1.0, scale 8…32 |
| Output drive | engine2/six_op_engine.cc:172 | SoftClip(x·0.25) | Saturation of the sum | gain 0.1…1 |
| Base tuning / pitch-mod scale | fm/voice.h:72, :181-182 | a0 = 55 Hz/sr (×0.25, note−9); pitch EG/LFO 1.0 = 12 st | Global tune; pitch-EG and LFO depth multiplier | pitch-mod scale 0…24 st/unit |
| Amp-mod exponent | fm/voice.h:234-236 | `level·(1 − 2^(6.4·(sens·amp_mod − 1)))` | Tremolo depth curve (Dexed-matching) | 2…10, or a linear mode (the FAST_OP_LEVEL_MODULATION define, voice.h:42) |
| DX EG quirks | fm/envelope.h:167-171, :206-222, :247 | ascending-segment reshape `φ(2.5−φ)·0.6667`, jump threshold 6.7, rate adjust 7.2/(to−from), plateau ×0.6, attack plateau ×20, pitch-EG plateau increment 0.2 | Vintage EG "feel" (log-ish attacks, snappy plateaus) | Toggle "DX quirks" on/off; threshold 0…10 |
| Keyboard scaling constants | fm/dx_units.h:172-186 | break point offset +15 st, exp-curve 0.010467 / ×96, depth 0.02677 | KS curve shape | Usually leave fixed; expose break offset −24…+24 |
| Rate scaling constant | fm/dx_units.h:156-157 | `2^(rs·(note/3 − 7)/32)` | Envelope speed vs. pitch | slope 0…2× |
| Legacy envelope clock | fm/voice.h:74 | 44 100 Hz reference | Global EG speed (a hidden "time scale") | 0.25…4× |
| Feedback scale | fm/operator.h:98 | `2^fb/512` | Feedback-operator harshness per step | continuous 0…1 instead of 0-7 |
| Fixed-freq / detune steps | fm/dx_units.h:190-197 | fine 1%/step, fixed 0.39864 st/step, detune 0.015 st/step | Ratio granularity, detune spread | detune scale 0…0.1 st/step |

Skipped as implementation-only: staggered rendering (each block one voice renders 2 blocks, six_op_engine.cc:159-177), the one-render blank after a patch Setup (voice.h:155-162), Pow2Fast polynomial orders, the algorithm "compiler" and renderer specializations (algorithms.h), operator phase/frequency fixed-point (operator.h:92), the `min(a, 4.0)` amplitude clamp, kCorrectedSampleRate, the LFO S&H RNG, and the 0x7f/99 SysEx unpack masks.

#### Depth summary
6 exposed controls (note, harmonics = patch #, timbre, morph, accent, trigger/gate). The patch layer holds 144 sound parameters per patch (126 per-operator + 18 global), ×32 patches per bank, ×3 banks. On top of that there are ~16 engine-level hidden params. This is by far the deepest engine: a full UI is a DX7 editor. Menus are needed for algorithm (32), LFO wave (6), 12 KS curves, 6 osc modes, coarse steps, feedback steps, bank/patch select and voice count; there are 2 sync toggles. A per-operator on/off mask (`active_operators`, patch.h:92/144) exists but is always 0x3f and is never read by the voice; it would be a cheap 6-toggle addition.

---

### 5. Wave terrain — `engine2/wave_terrain_engine.cc`
A sine/cosine (quadrature) oscillator traces a circle that is squeezed into an ellipse and shifted in x. The path scans a 2-D terrain function z = F(x, y); 8 terrains are built in, plus an optional user terrain, and adjacent terrains are crossfaded. The engine runs at 2× and box-decimates. **OUT** = terrain height z. **AUX** = a sine phase-modulated by (path y + height): `sin(π·(y+z))`.
**Trigger behavior:** the engine ignores `trigger`. Unpatched it drones; patched, the voice-level LPG and envelope apply.

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | Path frequency f0 (the quadrature osc runs at f0/2 per oversampled sample). | semitones |
| harmonics | **Terrain select/morph.** `z = min(1.05·h, 1)·(N − 1.0001)`, N = 8 (or 9 when a user terrain is loaded). The output crossfades linearly between terrain ⌊z⌋ and ⌊z⌋+1 (:203-207, :224-226). | 0…1, continuous morph through an ordered list |
| timbre | **Path radius.** `r = 0.1 + 0.9·t·a·(2−a)` with `a = max(1 − 8·f0, 0)`, so the radius shrinks toward 0.1 for high notes (f0 ≥ 1/8, about 6 kHz). The quadrature osc further scales the amplitude by `(1 − 2·f0)` (oscillator/sine_oscillator.h:208). | 0.1…1.0, linear in t |
| morph | **Path offset / eccentricity.** `o = 1.9·m − 1` (−1…+0.9); `x = x_path·(1−|o|) + o`, `y = y_path`. Moving the center toward an edge also squeezes the x-axis, turning the circle into a narrowing ellipse (a vertical line at m=0). | 0…1, linear |
| accent | unused | — |
| trigger | unused | — |
| OUT vs AUX | OUT = mean over 2 oversamples of z. AUX = `Sine(1 + 0.5·mean(y+z))`. | — |

**Terrain list** (wave_terrain_engine.cc:128-178). `Sine(k+…)` with k = 4 is only a positive-phase offset.
0. `(Squash(Sine(1.273x), 2) − Sine(y·(x+1.571)·0.637))·0.57`, where Squash(x, a) = ax/(1+|ax|)
1. `Sine(Sine((x+y)·0.637) / (0.2 + (xy)²) · 0.159)`
2. `Sine(Sine(2.387·xy) / (0.35 + (xy)²) · 0.159)`
3. `Sine(xy / (2 + |5(x−0.25)(y+0.25)|) · 6.366)`
4. `Sine(0.159/(0.17 + |y−0.25|) + 0.477/(0.35 + |(x+0.5)(y+1.5)|))`
5-7. ROM wavetable banks 2, 1, 0 read as a terrain: x = wave index (64 waves), y = sample position (128). The data is stored integrated and differentiated on the fly (:93-121).
8. User terrain, 64×64 int8, bilinear (:53-71); present only when user data is loaded.

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Terrain function list / order | engine2/wave_terrain_engine.cc:128-178, :203 | 5 analytic + 3 wavetable + optional user | Available timbral families and morph order | Menu to pick the two endpoints (A/B) + crossfade, or a reorderable list |
| Per-terrain shape constants | :135-162 | e.g. Squash 2.0, denominators 0.2/0.35/2/0.17/0.35, gains 0.57, 0.159, 2.387, 6.366, 0.477, offsets 0.25/0.5/1.5/1.571 | Fold density, "spikiness" and sharpness of each terrain | One "warp/density" macro per terrain, ×0.25…4 |
| Radius base and span | :194-195 | 0.1 + 0.9·t | Minimum/maximum excursion (min brightness) | base 0…0.5, span 0…1.5 (radius >1 hits terrain edges) |
| HF radius attenuation | :193 | `1 − 8·f0` | Anti-harshness at high pitches | slope 0…16 |
| Offset range | :202 | `1.9·m − 1` (−1…0.9) | Center sweep extent | −1…+1 on both axes |
| X-squeeze coupling | :220 | x-radius ×(1−|o|), y unaffected | Eccentricity tied to offset | Independent x-radius, y-radius, y-offset, rotation |
| Path shape | :199-200 (RenderQuadrature) | circle (sin/cos, 1:1 frequency ratio) | Trajectory | x:y frequency ratio (Lissajous, menu or 0.5…4), path waveform |
| Terrain index scale | :206 | ×1.05, top-clamped | HARMONICS reaches the last terrain before the end of travel | 1.0…1.1 |
| AUX phase-mod depth and source | :228, :231 | `0.5·(y + z)`, offset 1.0 | AUX brightness; mix of path vs. height | depth 0…2, y/z balance 0…1 |
| Wavetable-as-terrain read mode | :90 (`#define DIFFERENTIATE_WAVE_DATA`), :108 | differentiated, scale 1/1024 | Raw (integrated, smoother/louder variance) vs. differentiated (true wave) | toggle |

Skipped as implementation-only: 2× oversampling (`kOversampling`, :186-187), the "magic sine" quadrature renormalization, the k = 4 positive-phase offset, the 1.0001 index guard, and table sizes (64, 128, 132).

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph), ~10 worthwhile hidden params (plus ~20 raw per-terrain constants if exposed individually). Switch-like: terrain set/order (menu, 8-9 entries), path frequency ratio and wavetable read mode need menus/toggles.

---

### 6. String machine — `engine2/string_machine_engine.cc`, `oscillator/string_synth_oscillator.h`, `chords/chord_bank.cc/.h`, `fx/ensemble.h`
Four divide-down "organ" oscillators, one per chord note, each mixing saw and square footages. Notes 0 and 2 go to the left bus, notes 1 and 3 to the right. Each bus has its own 12 dB SVF low-pass, then the buses are cross-mixed, then a stereo 3-tap BBD-style ensemble chorus is applied. **OUT** = left, **AUX** = right (a stereo pair).
**Trigger behavior:** the engine ignores `trigger`; it is a continuous drone/pad. Patched trigger uses the voice-level LPG/envelope (already_enveloped = false).

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | Root `f0·0.998` (slightly flat). Note k plays at `f0·0.998·chord_ratio[k]`. | semitones |
| harmonics | **Chord.** `HysteresisQuantizer2(11 steps, hysteresis 0.075)` on `h·1.02` (chord_bank.h:74, chord_bank.cc:89). The 11 chords are OCT, 5, sus4, m, m7, m9, m11, 69, M9, M7, M (chord_bank.cc:68-80). | 11 discrete steps |
| timbre | **Filter cutoff + ensemble.** `fc_L = 2.2·f0·2^(10·t)`, `fc_R = 1.5·fc_L`, Q = 1.0 (:118-120). Ensemble `amount = |t−0.5|·2` (maximum at both ends, 0 in the middle) and `depth = 0.35 + 0.65·t` (:131-134). So low TIMBRE gives a dark sound with shallow chorus, the middle is dry, and high TIMBRE is bright with deep chorus. | 0…1: cutoff exponential (10 oct), ensemble V-shaped |
| morph | **Registration.** Smoothed by `ONE_POLE(…, 0.1)` per block (:91), then interpolated through an 11-row registration table (:57-83), from pure saw 8' through hybrids to pure square 8'. | 0…1, linear interpolation across 10 segments |
| accent | unused | — |
| trigger | unused | — |
| OUT vs AUX | OUT = `0.66·LP_L + 0.33·LP_R`, AUX = `0.66·LP_R + 0.33·LP_L`, then ensemble. L carries notes 0 and 2, R carries notes 1 and 3. | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Chord table (11 × 4 semitone offsets) | chords/chord_bank.cc:68-80 (an alternative 17-chord `JON_CHORDS` table at :41-63) | e.g. OCT {0, 0.01, 11.99, 12}, m7 {0, 3, 7, 10}, M {0, 4, 7, 12} | Harmony; the 0.01/7.01/11.99 entries are deliberate ±1-cent doublings (chorusing) | Editable chord list (menu + 4 interval fields, −24…+24 st), detune of doublings 0…20 cents |
| Chord quantizer | chords/chord_bank.cc:89, chords/chord_bank.h:74 | 11 steps, hysteresis 0.075, ×1.02 | Chord-select stability | Menu |
| Number of voices | chords/chord_bank.h:40 | 4 notes | Chord density | 1…8 |
| Root detune | engine2/string_machine_engine.cc:104 | ×0.998 (≈−3.5 cents) | Global tuning offset | ±50 cents |
| Registration table (11 × 6 footage levels) | :57-70 | rows Saw → Saw+Saw → Full saw → … → Square; columns Saw 8', Sq 8', Saw 4', Sq 4', Saw 2', Sq 2' | Drawbar-style timbre presets that MORPH scans | Expose as 7 drawbars (0…1) directly, or keep the preset scan |
| Saw 1' footage | :99 | forced to 0 | Top footage (the oscillator supports it) | 0…1 |
| Registration smoothing | :91 | one-pole 0.1 per block | MORPH glide speed | 0.01…1 |
| Per-voice gain / HF fade-out | :107-112 | 0.25 × clamp(4 − 32·note_f0, 0, 1) (fades out between ≈4.5 kHz and 6 kHz) | Voice level; high-note cutoff | gain 0…0.5 |
| Note-to-channel routing | :113 | odd notes → AUX, even → OUT | Stereo spread of the chord | Spread 0…1 (all-center to hard split) |
| VCF cutoff mapping | :118 | `2.2·f0·2^(10·t)` (key-tracked) | Brightness range | offset ×0.5…4, span 60…144 st, key tracking 0…100% |
| Right-channel cutoff ratio | :120 | ×1.5 | Stereo brightness difference | 1…2 |
| VCF resonance / type | :119-120 | NaiveSvf LP, Q = 1.0 | Filter color | Q 0.5…5; type menu LP/BP/HP |
| Stereo cross-mix | :126-127 | 0.66 own / 0.33 other | Stereo width before ensemble | 0…0.5 crossfeed |
| Ensemble amount / depth mapping | :131-132 | amount = |t−0.5|·2, depth = 0.35 + 0.65·t | Chorus mix and modulation depth (tied to TIMBRE) | Separate amount 0…1, depth 0…1 |
| Ensemble LFO rates | fx/ensemble.h:73-74 | slow 0.75 Hz, fast 6.57 Hz (phase increments 67289 / 589980) | Chorus/vibrato speed | slow 0.1…3 Hz, fast 2…12 Hz |
| Ensemble mod depths | fx/ensemble.h:83-84 | 160 and 16 samples × depth (≈3.3 ms / 0.33 ms) | Pitch-wobble amount of each LFO | 0…320 / 0…64 samples |
| Ensemble base delay | fx/ensemble.h:98-106 | 192 samples (≈4 ms) | Chorus "size"/flange vs. chorus | 64…400 samples |
| Ensemble tap structure | fx/ensemble.h:70-71, 98-108 | 3 taps at 0°/120°/240°, each ×0.33; L taps 2×L-line + 1×R-line (R mirrored); dry = 1 − amount/2 | Solina-style 3-phase ensemble, stereo cross-taps | Tap gain 0…0.5; dry/wet law |

Skipped as implementation-only: the octave-shift trick for high frequencies (string_synth_oscillator.h:77-85), polyBLEP, the delay buffer (1024 / 511-sample lines), FREQUENCY_DIRTY tan approximation, `timbre_lp_` (computed at :92 but **never used**: the raw TIMBRE drives the filter), and the chord ratio pre-computation and Sort().

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph), ~18 worthwhile hidden params, plus two editable tables (11-chord table = 44 values, 11×6 registration table = 66 values). Switch-like: chord select (11-step menu), chord-table choice (stock/JON_CHORDS), filter type, voice count.

---

### 7. Chiptune — `engine2/chiptune_engine.cc/.h`, `engine2/arpeggiator.h`, `oscillator/super_square_oscillator.h`, `oscillator/nes_triangle_oscillator.h`, `chords/chord_bank.cc/.h`; envelope hook in voice.cc:182-191
"Super-square" oscillators (two hard-synced squares, faking PWM/sync sweeps) play either a 5-voice chord with inversions (free-running) or a single arpeggiated note (clocked). A NES-style 4-bit stepped triangle bass sits an octave below the root. **OUT** = chord / arpeggio (square voices). **AUX** = NES triangle bass.
**Trigger behavior:**
- *Unpatched* (chiptune_engine.cc:88-106): chord mode. HARMONICS picks the chord and TIMBRE the inversion/voicing over 5 voices; there is no envelope; `already_enveloped = false`.
- *Patched* (:72-87): **arpeggiator** mode. Each rising edge samples the chord (HARMONICS) and pattern (TIMBRE), then clocks the arpeggiator. One voice plays `f0·sorted_ratio[note]·2^octave`, and the bass follows the arpeggio's octave. `already_enveloped = true` (:70), so the LPG is bypassed. **Built-in envelope** (voice.cc:182-191): when TRIG is patched *and TIMBRE CV is not patched*, the internal decay envelope is removed from TIMBRE (`internal_envelope_amplitude_timbre = 0`) and the TIMBRE attenuverter value `s` ∈ [−1, +1] becomes the envelope shape (`set_envelope_shape(patch.timbre_modulation_amount)`). Otherwise the shape is `NO_ENVELOPE` (= 2) and notes sustain un-enveloped.

#### Exposed controls
| Control | What it does (mapping math) | Range / curve |
|---|---|---|
| note | Root f0. Chord voices `f0·ratio[v]`; arpeggio note `f0·sorted_ratio·2^oct`; bass `0.5·f0·2^oct` (:109). | semitones |
| harmonics | **Chord** (same 11-chord table and quantizer as engine 6: 11 steps, hysteresis 0.075, ×1.02). In arp mode it is latched on each trigger; arp note count excludes the ±1-cent/octave doublings (chord_bank.cc:97-98), e.g. OCT=1, 5=2, sus4/m/M=3, others 4. | 11 discrete steps |
| timbre (unpatched) | **Inversion/voicing.** `inv = t·20` (4 notes × 5 voices). Note i is transposed by `0.25·2^⌊(3+⌊inv⌋−i)/4⌋` (−2…+3 octaves); the "rotated" note crossfades between two octaves using frac(inv). Each voice gain is 0.25; odd voices are polarity-inverted (:94-96) (chord_bank.cc:107-152). | 0…1, 20 steps with crossfades |
| timbre (clocked) | **Arp pattern.** `HysteresisQuantizer2(12, 0.075)` (:48, :77): `mode = p/3` ∈ {UP, DOWN, UP_DOWN, RANDOM}, `range = 2^(p%3)` ∈ {1, 2, 4} octaves (:78-79). Latched on the trigger. | 12 discrete steps |
| morph | **Super-square shape.** `s = 0.995·m`. Slave/master ratio = `0.51 + 0.98·s` for s<0.5 (slave slower than master, which gives PWM-like duty changes), else `1 + 16·(s−0.5)²` (up to ≈4.9×, a hard-sync sweep) (super_square_oscillator.h:63-65). | 0…1, piecewise linear/quadratic |
| accent | unused | — |
| trigger | Unpatched = chord mode; patched = arpeggiator clock (+ envelope retrigger, `envelope_state = 1`, :81). | bitmask |
| envelope shape (TIMBRE attenuverter, clocked and TIMBRE unpatched) | Per-sample decay `env *= 1 − (2/48000)·2^(5|s|)·|s|` (:113-115). Time constant ≈ 15.6 ms at |s|=1, 177 ms at 0.5, 0.84 s at 0.25, 3.5 s at 0.1; no decay at s=0. Sign selects the AUX (bass) envelope: `aux_amt = clamp(20·s, 0, 1)` (one-pole smoothed 0.01). For s > 0.05 the bass is fully enveloped; for s ≤ 0 only OUT decays (:116-123). | −1…+1, bipolar; exponential time |
| OUT vs AUX | OUT = chord sum or arp voice (enveloped when enabled). AUX = NES triangle bass (enveloped only for s > 0). | — |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Super-square ratio map | oscillator/super_square_oscillator.h:63-65; engine2/chiptune_engine.cc:66 | `0.51+0.98s` / `1+16(s−0.5)²`, s = 0.995·m | PWM-ish (lower half) vs. sync-sweep (upper half) range | low end 0.25…1, top ratio 2…8 |
| Square duty | super_square_oscillator.h:104-141 | fixed 0.5 for both master and slave | Base pulse width (NES had 12.5/25/50/75%) | Menu: 12.5/25/50/75% or continuous 0.05…0.95 |
| Chord voice count / inversion span | chords/chord_bank.h:40-41; chord_bank.cc:112, :124-125 | 4 notes over 5 voices, 20 inversion steps, −2…+3 oct | Voicing range | span 1…6 oct |
| Chord voice gain / polarity | chord_bank.cc:119; chiptune_engine.cc:94-96 | 0.25 each; odd voices inverted | Level, phase-cancellation texture | gain 0…0.5; polarity toggle |
| Chord table | chords/chord_bank.cc:68-80 | 11 chords (shared with engine 6) | Harmony / arp note set | Editable list |
| Arp modes | engine2/arpeggiator.h:36-42, :71-118 | UP, DOWN, UP_DOWN (no end-note repeat), RANDOM (never repeats the same note+octave) | Pattern | Menu (could add order-played, converge, etc.) |
| Arp ranges / pattern layout | engine2/chiptune_engine.cc:48, :78-79 | 12 patterns = 4 modes × {1, 2, 4} octaves, hysteresis 0.075 | Range options | Separate mode menu + range 1…4 oct |
| Arp note ordering | chords/chord_bank.h:62-71 | ratios folded to ≤2, then sorted ascending | Arp walks the chord in pitch order within one octave | toggle sorted/as-written |
| Bass octave / tracking | engine2/chiptune_engine.cc:109 | 0.5·f0 × arp octave | Bass register and whether it follows the arp | −2…0 oct; follow on/off |
| NES triangle resolution | oscillator/nes_triangle_oscillator.h:43, :60-66, :140-141 | num_bits = 5 → 32 steps/cycle, 16 levels (4-bit) | Lo-fi stepping of the bass | bits 2…8 (menu) |
| NES→clean triangle crossfade | nes_triangle_oscillator.h:79-83 | fades from f = 1/64 (≈750 Hz) to 1/32 (≈1.5 kHz) | Where the stepped character disappears | threshold 0…1/16; off |
| Envelope decay law | engine2/chiptune_engine.cc:114-115 | `1 − (2/sr)·2^(5|s|)·|s|` | Decay time range (≈16 ms…∞) | min time 5…50 ms, max 0.1…10 s |
| Bass envelope amount law | :116-117, :120 | clamp(20·s, 0, 1), one-pole 0.01 | Whether the bass is enveloped | Independent 0…1 bass-env amount |
| Envelope availability | voice.cc:183-190 | only when TRIG patched and TIMBRE CV unpatched; shape = TIMBRE attenuverter | Routing quirk | Expose "env decay" as a normal knob always available |

Skipped as implementation-only: polyBLEP/integrated BLEP residuals, the kMaxFrequency clamps, the HysteresisQuantizer internals, and the `NO_ENVELOPE` sentinel value 2.

#### Depth summary
6 exposed controls (note, harmonics, timbre [voicing or arp pattern], morph, trigger, plus the envelope-shape attenuverter in clocked mode; accent unused), ~14 worthwhile hidden params. Switch-like: chord (11), arp mode (4) and range (3), square duty, NES bit depth, bass follow, and polarity toggles need menus/toggles.

---

## Depth summaries at a glance
- **0 VA-VCF:** 4 exposed controls, ~13 worthwhile hidden params. Menus: sub ratio, filter output modes, saturation stages.
- **1 Phase distortion:** 4 exposed controls, ~9 worthwhile hidden params. Menus: ratio quantization mode, carrier waveform.
- **2-4 Six-op FM:** 6 exposed controls, 144 DX7 patch params per patch (×32 patches ×3 banks), ~16 engine-level hidden params. Menus: algorithm, LFO wave, KS curves, osc mode, coarse, feedback, bank/patch, voice count.
- **5 Wave terrain:** 4 exposed controls, ~10 worthwhile hidden params (+~20 per-terrain constants). Menus: terrain set/order, path ratio, WT read mode.
- **6 String machine:** 4 exposed controls, ~18 worthwhile hidden params + chord table (44 values) + registration table (66 values). Menus: chord, chord table, filter type, voice count.
- **7 Chiptune:** 6 exposed controls (incl. trigger and envelope shape), ~14 worthwhile hidden params. Menus: chord, arp mode/range, duty, NES bits, bass follow.
