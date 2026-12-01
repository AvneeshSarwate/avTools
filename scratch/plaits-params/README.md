# Plaits parameter tables

Per-engine panel controls and hardcoded constants worth exposing, read from
`pichenettes/eurorack/plaits/dsp` (firmware 1.2). Each engine section has an
exposed-controls table, a hidden-constants table (file:line, value, what it
does, suggested modulation range) and a depth summary.

| File | Contents |
|---|---|
| `00-shared-voice-layer.md` | Voice wrapper: trigger, LPG, decay envelope, per-engine gain |
| `01-engines-0-7-firmware-1.2.md` | VA-VCF, phase distortion, six-op FM, wave terrain, string machine, chiptune |
| `02-engines-8-15-pitched.md` | VA, waveshaping, 2-op FM, grain/formant, additive, wavetable, chords, speech |
| `03-engines-16-20-noise-physical.md` | Swarm, filtered noise, particle, inharmonic string, modal |
| `04-engines-21-23-drums.md` | Bass drum, snare, hi-hat |

Line numbers point into the `plaits/` folder. Where engines use `stmlib`
(filters, soft clip, limiter), the behaviour was checked against upstream
stmlib or described from the library, without line numbers.
