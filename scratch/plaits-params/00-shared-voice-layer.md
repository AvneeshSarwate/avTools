## Shared voice layer (applies to every engine) — `dsp/voice.cc`, `voice.h`, `envelope.h`, `fx/low_pass_gate.h`

Signal flow: patch + CV → `ApplyModulations` → engine `Render(OUT, AUX)` → per-engine gain / limiter → low-pass gate (unless bypassed) → output. Control-rate stuff runs once per 12-sample block at 48 kHz.

**Trigger behavior:** trigger is delayed 5 samples (`kTriggerDelay`), rises at >0.3 and falls at <0.1. A rising edge fires the LPG ping (only when LEVEL is unpatched) and the decay envelope. When trigger is patched, the decay envelope becomes an internal modulation source for FREQ, TIMBRE and MORPH. Its depth is set by the three attenuverters.

#### Patch controls (global, every engine)
| Control | What it does | Range / curve |
|---|---|---|
| note / FREQUENCY | Pitch (semitones). The note CV is averaged with the previous block. | -119 to 120 after modulation |
| harmonics / timbre / morph | Passed to the engine after adding the CV. | 0 to 1, clamped |
| frequency_modulation_amount | Attenuverter. Scales the FM CV, or the decay env (value² × 48 st) when trigger is patched. Curve: `a *= max(|a|-0.05, 0.05) * 1.05` | -1 to 1 |
| timbre_modulation_amount | Same curve, applied to the TIMBRE CV or decay env. Chiptune: sets its envelope shape instead. | -1 to 1 |
| morph_modulation_amount | Same curve, applied to the MORPH CV or decay env. Speech: sets word speed. | -1 to 1 |
| decay | Decay env rate `short_decay = 200·12/48000 · 2^(-96·decay/12)`; the env runs at `2 × short_decay`. Also sets the LPG tail. | 0 to 1 (exp) |
| lpg_colour | LPG response, from VCF+VCA toward VCA only: filter cutoff offset (`+0.04·hf`), HF bleed, and a longer tail (`+12 st·hf`). | 0 to 1 |
| accent / LEVEL | `1.3·L/(0.3+|L|)`, clamped 0 to 1. Fixed at 0.8 when unpatched. With LEVEL patched, the LPG follows LEVEL as a "vactrol" instead of pinging. | 0 to 1 |
| engine | Picks one of 24 engines (with hysteresis), sampled on trigger when trigger is patched. | discrete 0 to 23 |

#### Hardcoded constants worth exposing
| Constant | Location | Value | Controls | Suggested range |
|---|---|---|---|---|
| Decay env base rate / span | voice.cc `short_decay` | 200 blocks/s, −96 st span | Shortest and longest decay of the internal env | span 48 to 120 st |
| Decay → pitch depth | voice.cc ApplyModulations(note) | value² × 48 st | Pitch-sweep amount from the internal env (the classic Plaits "pluck" sweep) | 0 to 96 st; also expose the exponent (²) |
| Decay env multiplier | voice.cc `short_decay * 2.0f` | 2× | Env speed relative to the LPG decay | 0.5 to 4× |
| LPG tail | voice.cc `decay_tail` | 20 blocks/s, −72 st·decay + 12 st·colour | Length of the vactrol's slow tail | span 36 to 96 st |
| LPG attack (ping) | voice.cc | `NoteToFrequency(note)·12·2` per block | Ping rise time; tracks pitch | scale 0.25 to 4× |
| Vactrol attack coefficient | envelope.h:80 | 0.6 | How fast the vactrol opens | 0.05 to 1 |
| Vactrol decay shape | envelope.h:81 | `short + (1−s⁴)·tail` | Two-stage fast-then-slow decay; the ⁴ sets the knee | exponent 1 to 8 |
| LPG filter cutoff map | envelope.h:85 | `0.003 + 0.3·s⁴ + 0.04·hf` (normalized freq) | Closed and open brightness of the gate | min 0.001 to 0.02, max 0.1 to 0.45 |
| LPG filter Q | low_pass_gate.h:57 | 0.4 | Resonance of the gate filter | 0.3 to 4 |
| HF bleed curve | envelope.h:86 | `(t²+(1−t²)·hf)·hf²` | How much unfiltered signal leaks through | expose as is, driven by colour |
| Trigger thresholds / delay | voice.cc, voice.h:71 | 0.3 / 0.1, 5 samples | Trigger detection | implementation; keep |
| Per-engine OUT/AUX gain (negative = soft limiter) | voice.cc:40-65 | e.g. VA 0.8, Swarm −3.0 (limiter), Noise −1.0 | Output level / limiter drive per engine | gain 0 to 2; limiter on/off |
| `already_enveloped` flag | voice.cc:40-65 | true for six-op, string, modal, drums | Bypasses the LPG for engines with their own envelope | boolean: let the user force the LPG on |

Skipped as implementation-only: trigger delay line, Clip16/int16 conversion, engine-quantizer hysteresis, note averaging.

#### Depth summary
About 10 global controls plus about 10 worthwhile hidden params. The internal decay envelope is effectively a built-in mod source with three destinations, so in a ported UI make it one envelope with a mod-matrix row instead of hardwiring it. Discrete: engine select, LPG bypass.
