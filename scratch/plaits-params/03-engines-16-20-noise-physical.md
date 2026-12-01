# Plaits engines 16–20: Swarm, Filtered noise, Particle, Inharmonic string, Modal resonator

Paths are relative to `plaits/dsp/` unless noted. `stmlib` is an empty submodule in the checkout, so stmlib behaviour (Svf, CosineOscillator, Limiter, FxEngine helpers) was checked against upstream `pichenettes/stmlib` at commit d18def8. Line numbers are cited only for files in the plaits tree.

**Conventions used below**
- `mtof(n)` = 13.75 Hz · 2^((n−9)/12), the standard MIDI-to-Hz mapping. `NoteToFrequency(n)` (engine/engine.h) returns `mtof(n) / 47872.34`, a frequency normalised to the sample rate (the hardware runs at about 47.87 kHz). Write this as "fn".
- Block size is 12 samples (`kBlockSize`, dsp.h), so there are about 4000 control blocks per second.
- `SemitonesToRatio(x)` = 2^(x/12).
- `Svf` is the stmlib TPT state-variable filter: g = tan(πf), r = 1/Q.
- These settings live in voice.cc and are not engine code, but they change how each engine sounds (voice.cc:58-62):

| Engine | OUT gain | AUX gain | already_enveloped |
|---|---|---|---|
| 16 Swarm | −3.0 | 1.0 | false |
| 17 Noise | −1.0 | −1.0 | false |
| 18 Particle | −2.0 | 1.0 | false |
| 19 String | −1.0 | 0.8 | true |
| 20 Modal | −1.0 | 0.8 | true |

  A negative gain means the signal goes through a stmlib `Limiter` with pre-gain |g|; the limiter's output is ×0.8. "already_enveloped = true" means the low-pass gate (LPG) is never applied. For engines 16-18 the LPG runs only when TRIG or LEVEL is patched (voice.cc:230-231).
- `accent` = 0.8 when LEVEL is unpatched. When LEVEL is patched, accent = clamp(1.3·L/(0.3+|L|), 0, 1) (voice.cc:160-162).

---

### 16. Swarm — `engine/swarm_engine.h`, `engine/swarm_engine.cc`
Eight free-running voices, each made of a polyBLEP sawtooth and a sine at the same pitch. A per-voice random "grain envelope" moves each voice's pitch around the note and either windows its amplitude (grain cloud) or glides it continuously (swarm of glissandi). **OUT** = sum of the 8 sawtooths. **AUX** = sum of the 8 sines, sharing the same pitches and envelopes.

**Trigger behavior:**
- **Unpatched:** the swarm runs continuously. Each new grain draws a random speed factor `fm` = 0.5 + 1.5·rand.
- **Patched:** "burst mode". On each rising edge, every voice's envelope is reset to phase 0.5 (the window peak) with `fm` = 16, so the first grain is very fast. Each later grain multiplies `fm` by 0.8 + 0.2·rand, so the burst keeps slowing down, gets slower and slower, and effectively freezes until the next trigger.
- With TRIG patched, the voice LPG/decay also shapes the output, because the engine is not self-enveloped.

#### Exposed controls
| Control | What it does | Range / curve |
|---|---|---|
| note | f0 = NoteToFrequency(note), the centre pitch of all voices (cc:56). | Exponential. 1 V/oct. |
| harmonics | Pitch spread: `spread` = H³ (cc:60-61). Each voice is pitch-offset by 48·expo·spread·rank semitones, where expo is the envelope's random value. On top of that, a static linear detune ×(1 + rank·(rank+0.01)·spread·0.25) is applied (h:217-220). | Cubic, so most of the knob's travel is near-unison. At H=1, voices can deviate by ±48 semitones (up to +64 for voice 7, see ranks below), with a static detune of up to about +45%. |
| timbre | Grain density/rate: the per-block phase increment is `density` = NoteToFrequency(120·T)·0.025·12 (cc:58-59). In Hz this is about 0.0251·mtof(120·T)·fm. | Exponential. About 0.2 Hz at T=0, 6.6 Hz at T=0.5 and 210 Hz at T=1 (×fm, which is 0.5–2). |
| morph | Grain size: `size_ratio` = 0.25·2^(7·(1−M)) (cc:62-63), multiplied by 0.97 for each successive voice (cc:82). Below 1 the voice is in glissando mode (pitch ramps linearly, in semitones, from the previous random target to the next across the grain; amplitude is 1). At 1 or above it is in grain mode: fixed random pitch with a Hann window 0.5·(1+cos(π·(φ−0.5)·size_ratio)), whose duty cycle is 2/size_ratio (h:87-105). | Exponential. M=0 gives size_ratio 32 (short grains, 1/16 duty). M≈0.714 is the grain/glide crossover for voice 0. M=1 gives 0.25 (smooth glissandi). |
| accent | Not used. | — |
| trigger | Unpatched: free cloud. Patched: burst restart on each rising edge (see above). HIGH is ignored. | Discrete. |

#### Hardcoded constants worth exposing
| Constant / internal param | Location | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Voice count `kNumSwarmVoices` | engine/swarm_engine.h:44 | 8 | Thickness of the swarm and CPU cost. Per-voice gain is 1/N. | 1–32 (integer) |
| Voice rank layout | engine/swarm_engine.cc:43-46 | n = (8−1)/2, which is **3** because of integer division. rank = (i−3)/3, giving −1, −0.667, −0.333, 0, 0.333, 0.667, 1, 1.333 | Spread is asymmetric: voice 7 overshoots upward. Exposing a symmetry/skew control (or a true n = 3.5) would recentre it. | skew −1…+1 |
| Max pitch-spread depth | engine/swarm_engine.h:217 | 48 semitones × expo × spread × rank | Width of the random pitch cloud at full HARMONICS. | 0–96 semitones |
| Static linear detune | engine/swarm_engine.h:219-220 | rank·(rank+0.01)·spread·**0.25** | Always-on chorus-like detune. Always positive (roughly rank²), so the outer voices go sharp. | 0–1.0 |
| Spread curve exponent | engine/swarm_engine.cc:60-61 | H³ | Response curve of the HARMONICS knob. | exponent 1–4 |
| Density range | engine/swarm_engine.cc:58-59 | mtof(T·**120**)·**0.025** | Lowest and highest grain rates. | span 60–140 semitones; scale 0.005–0.1 |
| Grain-size range | engine/swarm_engine.cc:62-63 | **0.25**·2^((1−M)·**84**/12) | The sizes MORPH sweeps between, and where the grain/glide crossover falls. | base 0.1–1; span 36–120 semitones |
| Per-voice size ratio | engine/swarm_engine.cc:82 | ×**0.97** per voice | Staggers the grain sizes so voices don't all cross between grain and glide modes at once. | 0.8–1.0 |
| Free-run grain duration randomisation | engine/swarm_engine.h:82 | fm = **0.5 + 1.5**·rand | How irregular grain timing is in free mode. | min 0.1–1, span 0–4 |
| Burst start speed | engine/swarm_engine.h:64-65 | phase = **0.5**, fm = **16** | Attack speed of a triggered burst, and whether it starts at the window peak. | fm 1–64; start phase 0–1 |
| Burst deceleration | engine/swarm_engine.h:80 | fm ×= **0.8 + 0.2**·rand per grain | How fast a burst slows down and freezes. | factor 0.5–1.0 (≥1 gives a sustaining burst) |
| Grain window shape | engine/swarm_engine.h:101-104 | Raised-cosine (Hann), width 2/size_ratio | Grain envelope character. | Selectable window shape: Hann/Tukey/expo (menu) |
| Glide vs. step pitch | engine/swarm_engine.h:91-95 | Pitch glides in glide mode and steps in grain mode. Grain mode uses unipolar `from_` (0..1); glide mode is bipolar (2x−1). | In grain mode, positive-rank voices only go up and negative-rank voices only go down. | Toggle for a bipolar grain pitch |
| Oscillator waveforms | engine/swarm_engine.h:129-187, 222-223 | OUT = saw, AUX = sine | Output timbres. | Menu, e.g. saw/square/tri/sine for each output |

Skipped as implementation-only: the 1/N amplitude normalisation (h:213); the click-free smoothing of the grain/glide crossfade (0.5 coefficient, ×0.95 decay, h:107-113); polyBLEP and the kMaxFrequency = 0.25 clamp (h:146-148); FastSineOscillator's fade-out near Nyquist; the limiter make-up gain (−3.0).

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph) plus the trigger mode, and ~13 worthwhile hidden params. Discrete or menu params: voice count (integer), waveform choice per output, window shape, grain-pitch polarity toggle.

---

### 17. Filtered noise — `engine/noise_engine.cc`, `noise/clocked_noise.h`
Two clocked (sample-and-hold, polyBLEP-smoothed) white-noise sources feed resonant SVFs. **OUT** = noise 1 through one SVF at f0 that crossfades LP → BP → HP. **AUX** = noise 1 through a band-pass at f0, plus noise 2 (clocked proportionally faster or slower) through a band-pass at f1, which is f0 offset by HARMONICS ±24 semitones.

**Trigger behavior:**
- **Continuous** in all cases.
- **Patched:** each rising edge resets both noise clocks' phase (`phase_ = 1`), forcing an immediate new random value (a synced S&H step). Patching TRIG also extends the clock range down by 2 octaves. The voice LPG envelopes the output when TRIG or LEVEL is patched.

#### Exposed controls
| Control | What it does | Range / curve |
|---|---|---|
| note | Filter frequency f0 = NoteToFrequency(note) for the OUT filter and AUX band-pass 1 (cc:63). | 1 V/oct |
| harmonics | Two jobs: (1) the OUT filter mode, crossfaded LP→BP→HP. Gains are lp = max(1−2H, 0), bp = 1−2·\|H−0.5\|, hp = min(1−2H, 0) (the HP is phase-inverted; stmlib Svf::ProcessMultimodeLPtoHP, cc:95-96). (2) AUX band-pass 2 frequency f1 = NoteToFrequency(note + 48·H − 24) (cc:64-65). | Linear 0..1. f1 offset −24…+24 semitones. |
| timbre | Noise clock rate: clock_f = NoteToFrequency(T·(128−L) + L), with L = 0 if TRIG is unpatched and −24 if patched (cc:66-70). Noise 2 clocks at clock_f·f1/f0 (cc:74). Above fn 0.25 (about 12 kHz) the S&H crossfades to raw white noise: raw_amount = clamp(4·(f−0.25), 0, 1) (clocked_noise.h:69-70). | Exponential. TRIG unpatched: about 8 Hz → 13.3 kHz. TRIG patched: about 2 Hz → 13.3 kHz. |
| morph | Resonance of all three filters: q = 0.5·2^(10·M) (cc:71). Gain is normalised by 1/√((0.5+q)·40·f0) (cc:88). | Exponential, Q from 0.5 to 512 (self-oscillation-like ringing at the top). |
| accent | Not used. | — |
| trigger | Rising edge resyncs the noise clocks (cc:72-74, clocked_noise.h:59-61). Patching it widens TIMBRE's range. | Discrete |

#### Hardcoded constants worth exposing
| Constant / internal param | Location | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| f1 offset span | engine/noise_engine.cc:64-65 | ±24 semitones (H·48 − 24) | Interval between the two AUX band-passes. | ±0–48 semitones, or a separate "f1 interval" knob |
| Coupling of filter mode and f1 to HARMONICS | engine/noise_engine.cc:65, 79-80 | Both are driven by HARMONICS | They could be split into two independent controls: OUT mode and AUX interval. | Separate 0..1 controls |
| Clock range | engine/noise_engine.cc:66-70 | low note 0 (free) or −24 (triggered), high note 128 | Lowest S&H rate: how "steppy" or bit-crushed the noise can get. | low −48…+24, high 96–140 |
| Noise-2 clock tracking | engine/noise_engine.cc:74 | clock_f·f1/f0 (ratio-locked) | Noise 2's clock follows the f1 interval. A tracking amount of 0 would make both clocks equal. | tracking 0–1 |
| Q range | engine/noise_engine.cc:71 | **0.5**·2^(**120**·M/12) | Lowest and highest resonance. | base 0.3–1; span 60–140 semitones |
| Q loudness compensation | engine/noise_engine.cc:88 | 1/√((**0.5**+q)·**40**·f0) | How much resonant settings are turned down. This is also pitch-dependent: lower f0 gives more gain. | compensation amount 0–1 (blend with unity) |
| AUX band-pass mix | engine/noise_engine.cc:97-98 | BP1 + BP2 at 1:1 | Balance between the two AUX bands. | −1…+1 balance |
| White-noise blend above the clock threshold | noise/clocked_noise.h:69-70 | starts at fn **0.25**, slope **4** | Where clocked noise gives way to plain white noise at the top of TIMBRE. Mostly a smoothing measure, but audible. | threshold 0.1–0.5 |
| Filter structures | engine/noise_engine.cc:95-98 | OUT: 2-pole multimode. AUX: two 2-pole BPs | Slope and character of the filters. | Menu: 2-pole/4-pole; LP/BP/HP/notch for AUX |

Skipped as implementation-only: the polyBLEP on S&H steps; the ParameterInterpolator smoothing of f0/f1/q/mode; FREQUENCY_ACCURATE tan; the `frequency` clamp to [0, 1]; the limiter make-up gain (−1.0 on both outputs).

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph) plus trigger sync, and ~8 worthwhile hidden params. Discrete or menu params: filter topology/mode menus. A "split HARMONICS into mode + interval" switch is worth considering.

---

### 18. Particle — `engine/particle_engine.cc`, `noise/particle.h`, `fx/diffuser.h`
Six "Dust" generators emit sparse random-amplitude impulses. Each impulse randomly retunes its own resonant band-pass around f0, once per block. The summed BP output goes through a fixed low-pass at f0 and then a modulated all-pass diffuser/reverb whose amount depends on MORPH. **OUT** = filtered, diffused "rain" of pings. **AUX** = the raw, unfiltered impulse train (sum of all six dust streams).

**Trigger behavior:**
- **Continuous** random dust in all cases.
- **Patched:** each rising edge makes all 6 particles fire an impulse of amplitude 1.0 on the first sample of the block, each with its own random pitch (particle.h:58-61). The result is a "strike" layered on top of the background dust. With TRIG or LEVEL patched, the LPG envelopes everything.

#### Exposed controls
| Control | What it does | Range / curve |
|---|---|---|
| note | f0 = NoteToFrequency(note): the centre frequency of the per-impulse band-passes and the cutoff of the OUT post low-pass (cc:56, 89). | 1 V/oct |
| harmonics | Frequency randomisation: spread = 48·H² semitones (cc:65). Each impulse's BP is set to f0·2^(spread·u/12), u ∈ [−1, 1], capped at fn 0.25 (particle.h:68-71). | Quadratic. 0 to ±48 semitones. |
| timbre | Density: d_sqrt = NoteToFrequency(60 + 72·T²) and per-particle probability per sample = d_sqrt²/6 (cc:57-59). Impulse amplitude is u/density ∈ [0, 1) (gain = 1/density, cc:60). | Very steep. Total rate across all 6 particles is about 1.4/s at T=0, 2.4/s at T=0.25, 11/s at T=0.5, 154/s at T=0.75 and 5900/s at T=1. |
| morph | Bipolar. **M < 0.5:** diffusion = (1−2M)². Diffuser wet amount = 0.8·diffusion² and reverb time rt = 0.25 + 0.5·diffusion (cc:66-70, 92-96). The filter Q stays at 1.5. **M ≥ 0.5:** no diffusion; Q = 0.5 + (2^(10·(M−0.5)))² (cc:61-64). | Centre (0.5) is dry with Q 1.5. Fully left: dense reverb wash (wet 0.8, rt 0.75). Fully right: Q ≈ 1024 (pitched pings). |
| accent | Not used. | — |
| trigger | Rising edge forces a 6-particle strike (see above). HIGH is ignored. | Discrete |

#### Hardcoded constants worth exposing
| Constant / internal param | Location | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Particle count `kNumParticles` | engine/particle_engine.h:38 | 6 | Polyphony of resonant pings, and the number of simultaneous strike pings. Density is divided by N, so the total rate doesn't change. | 1–16 (integer) |
| Density mapping | engine/particle_engine.cc:57-59 | mtof(**60** + **72**·T²) squared, /N | Lowest and highest impulse rates, and the TIMBRE curve. | base note 36–84, span 48–96, exponent 1–3 |
| Impulse amplitude distribution | noise/particle.h:65-66 | s = u/density, uniform in (0, 1], unipolar | Dynamic variation between pings; always positive. | Menu: uniform/fixed/bipolar, plus a "velocity randomness" 0–1 |
| Pitch-spread depth and curve | engine/particle_engine.cc:65 | **48**·H² semitones, uniform distribution | Width of the random pitch field. | 0–96 semitones. Quantise to scale (menu) |
| Ping frequency ceiling | noise/particle.h:70 | fn **0.25** (about 12 kHz) | Highest ping pitch. | 0.1–0.45 |
| Q range (MORPH ≥ 0.5) | engine/particle_engine.cc:61-64 | Q = **0.5** + (2^((M−0.5)·**120**/12))², i.e. 1.5–1024.5 | Ring time and pitchedness of each ping. | max Q 10–4000 |
| Per-ping gain compensation | noise/particle.h:72 | 0.5/√(q·f·√density) | Keeps loudness roughly constant across Q, pitch and density. Its strength is a tonal balance choice. | compensation amount 0–1 |
| Post low-pass on OUT | engine/particle_engine.cc:89-90 | Svf LP, cutoff = min(f0, 0.49), **Q 0.5** | Strongly darkens pings above the note. With wide spread, the upper pings are heavily attenuated. | cutoff offset −24…+48 semitones relative to f0; Q 0.5–4; bypass switch |
| Diffusion curve | engine/particle_engine.cc:66-70, 92-94 | diffusion = (1−2M)²; wet = **0.8**·diffusion² | How fast the reverb fades in on the left half of MORPH. | max wet 0–1; exponent 1–4 |
| Diffuser reverb time | engine/particle_engine.cc:94 | rt = **0.5**·diffusion + **0.25** | Feedback around the diffuser loop, i.e. decay length. | 0–0.95 (could be decoupled from wet) |
| Diffuser all-pass coefficient | fx/diffuser.h:69 | kap = **0.625** | Density and smear of the diffusion. | 0.3–0.8 |
| Diffuser loop damping | fx/diffuser.h:70, 85 | one-pole LP coefficient klp = **0.75** | Brightness of the reverb tail. | 0.1–1.0 |
| Diffuser delay lengths | fx/diffuser.h:54-60 | 126, 180, 269, 444 (input APs); 1653, 2010 (loop APs); 3411 (loop delay) samples | Room size and colouration. | single "size" scaler 0.25–2× |
| Diffuser modulation | fx/diffuser.h:45, 82, 84 | LFO 0.3 Hz; ap4 at 400 ± **43** samples; loop delay at 3070 ± **340** samples | Chorus-like shimmer in the tail. | rate 0.05–3 Hz; depth 0–2× |
| Diffuser loop/output gain | fx/diffuser.h:90-92 | Wet is written ×**2.0**; out = in + amount·(wet − in) | Wet level relative to dry. | wet gain 0.5–4 |

Skipped as implementation-only: only one filter retune per particle per block (`can_radomize_frequency`, particle.h:62-75); FREQUENCY_DIRTY tan; 12-bit diffuser memory format (FxEngine<8192, FORMAT_12_BIT>, a lo-fi artefact you can drop); the 0.49 cutoff clamp; the limiter make-up gain (−2.0).

#### Depth summary
4 exposed controls (note, harmonics, timbre, morph, where morph is a bipolar dual-function knob) plus the trigger strike, and ~15 worthwhile hidden params, about 6 of them the reverb. Discrete or menu params: particle count (integer), amplitude distribution, pitch quantisation scale, post-LP bypass.

---

### 19. Inharmonic string — `engine/string_engine.cc`, `physical_modelling/string_voice.cc`, `physical_modelling/string.cc`, `physical_modelling/delay_line.h`
Three-voice round-robin Karplus-Strong/waveguide strings. Each string is a delay line with an in-loop SVF low-pass (damping), a DC blocker, and one of two nonlinearities. Below the centre of HARMONICS a "curved bridge" amplitude-dependent delay modulation gives a sitar-like buzz. Above the centre an all-pass "stretch" gives dispersion (stiff, inharmonic, bell-like strings), plus a random delay jitter at the extreme. **OUT** = sum of the 3 strings. **AUX** = sum of the 3 low-passed excitation signals (noise burst or dust).

**Trigger behavior:**
- **Unpatched ("sustain"):** only the active string is continuously excited by filtered Dust (random impulses), giving a bowed, rubbed or scraped string whose impulse rate depends on TIMBRE. The other two strings keep their state.
- **Patched:** each rising edge advances to the next of 3 strings (round-robin). The string that was playing keeps ringing at the pitch it had 14 blocks (about 3.5 ms) earlier, a guard against CV lagging the gate (string_engine.cc:61-66). The new string gets a burst of white noise exactly 1/f0 samples long (one period) through a low-pass.
- Self-enveloped, so the LPG is never applied.

#### Exposed controls
| Control | What it does | Range / curve |
|---|---|---|
| note | f0 = NoteToFrequency(note). Delay = 1/f0 samples, clamped to [4, 1020] (string.cc:90-91). | 1 V/oct. Below about 47 Hz the delay clamps and a linear SRC takes over. |
| harmonics | "Structure", mapped to a nonlinearity amount x (string_voice.cc:107-109). H < 0.24: x = (H−0.24)·4.166 ∈ [−1, 0), curved bridge with amount −x. 0.24–0.26: 0 (pure harmonic string, dead zone). H > 0.26: x = (H−0.26)·1.35135 ∈ (0, 1], dispersion. **Bridge:** curvature = x²·0.01 and delay ×(1 − curved_bridge·curvature) (string.cc:135-136, 153, 169-173). **Dispersion:** all-pass stretch point = x(2−x)·0.225, all-pass gain = −0.618·x/(0.15+x); for x > 0.75, delay jitter = (4(x−0.75))²·0.1 (string.cc:125-138, 148-164). | Three zones, the middle one flat. Left = buzz/sitar, centre = clean KS, right = stiff → bell → noisy/jittery. |
| timbre | Brightness b = T² (string_engine.cc:82). Excitation LP cutoff = min(4f0·2^((b(2−b)−0.5)·72/12), 0.499), which runs from f0/2 to 32·f0 (string_voice.cc:72-79). Adds 24·b semitones to the in-loop damping cutoff (string.cc:104-106). Sets the dispersion-noise colour 0.06 + 0.94·b² (string.cc:133). In sustain mode it also sets the dust density: dust_f = 0.00005 + 0.99995·(T⁴)² (string_voice.cc:65, 83). | Quadratic. Dust rate is about 2.4 impulses/s at T=0, 190/s at T=0.5 and 48000/s at T=1 (continuous noise). |
| morph | Damping d. The in-loop LP cutoff sits 12 + 60·d² + 24·b semitones above f0, capped at 84 (string.cc:104-107). For d ≥ 0.95 it crossfades to infinite sustain: b → 1, cutoff → 0.4999 (string.cc:110-115). | Quadratic in the semitone domain. Top 5% = infinite decay. |
| accent | Pushes brightness and damping toward 1 by 25%·accent: b += 0.25·A·(1−b), d += 0.25·A·(1−d) (string_voice.cc:67-68). In sustain mode it also scales dust amplitude by A (string_voice.cc:85). It does **not** scale the triggered burst level. | 0..1 (0.8 when LEVEL is unpatched) |
| trigger | Unpatched: dust-excited sustain on one string. Patched: noise burst plus 3-voice round-robin on each rising edge. | Discrete |

#### Hardcoded constants worth exposing
| Constant / internal param | Location | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Polyphony `kNumStrings` | engine/string_engine.h:37 | 3 | How many strings ring over each other. | 1–8 (integer) |
| Pitch-hold lookback for released strings | engine/string_engine.cc:64 | 14 blocks (about 3.5 ms) | Mostly a fix for CV/gate lag; can be fixed at 0 in software. | 0–16 blocks (or hide) |
| Excitation type | engine/string_engine.cc:77-78; string_voice.cc:82-100 | sustain = Dust, trigger = white-noise burst | Exciter character. | Menu: noise burst / dust / impulse / plectrum, with sustain independent of patching |
| Burst length | physical_modelling/string_voice.cc:78 | 1/f0 samples (one period) | Pluck "fatness" and noisiness. | 0.1–4 periods |
| Burst excitation level | physical_modelling/string_voice.cc:93 | uniform ±1, not accent-scaled | Strike level (pluck velocity). | 0–2, accent-scaled |
| Excitation LP mapping | physical_modelling/string_voice.cc:72-77 | base = **4**·f0, range = **72** semitones, curve b(2−b)−0.5; Q = **1.0** (sustain) / **0.5** (trigger) | Pluck/bow brightness range and resonance of the exciter. | base 1–16× f0; range 24–96 semitones; Q 0.5–4 |
| Dust density curve | physical_modelling/string_voice.cc:65, 83 | dust_f = **0.00005** + **0.99995**·T⁸ | Grit rate of the bowed/sustain mode. Separate from brightness. | min rate 0.1–100/s; independent density knob |
| Dust amplitude scaling | physical_modelling/string_voice.cc:85 | ·(**8** − 6·dust_f)·accent | Sustain excitation level, i.e. how hard the string is driven. | 1–16 |
| Accent → brightness/damping | physical_modelling/string_voice.cc:67-68 | **0.25** | Velocity sensitivity of tone and decay. | 0–1 |
| Structure zone mapping | physical_modelling/string_voice.cc:107-109 | bridge zone below 0.24, dead zone 0.24–0.26, dispersion above 0.26; slopes 4.166 and 1.35135 | Split point and width of the "clean" zone. | split 0.1–0.9; dead zone 0–0.2 (or expose bridge and dispersion as two knobs) |
| Damping filter cutoff law | physical_modelling/string.cc:104-107 | **12** + **60**·d² + **24**·b semitones above f0, max **84** | Overall decay range and how much brightness lengthens high partials. | offset 0–24; damping span 24–96; brightness span 0–48 |
| Damping filter Q | physical_modelling/string.cc:117 | **0.5** (SVF LP in loop) | Resonant colouring of the decay. Above 0.707 a "body" peak appears. | 0.5–2 |
| Infinite-sustain threshold | physical_modelling/string.cc:110-115 | starts at d = **0.95**, slope 20 | Where MORPH switches into a never-decaying string. | 0.8–1.0, or an off switch |
| Dispersion stretch point | physical_modelling/string.cc:125 | x(2−x)·**0.225** | Share of the delay spent in the all-pass, i.e. the amount of inharmonic stretch. | 0–0.45 |
| Dispersion all-pass gain | physical_modelling/string.cc:138 | −**0.618**·x/(**0.15**+x) | Strength of the frequency-dependent delay (stiffness). | −0.95…+0.95 |
| Dispersion tuning correction | physical_modelling/string.cc:126-127, 158 | (160/48000)·delay clamped to [1, 2.1]; factor (0.408 − 0.308·sp) | Keeps the fundamental in tune as stiffness rises. Exposing it as "detune by stiffness" is optional. | 0–1 correction amount |
| Delay-jitter noise | physical_modelling/string.cc:129-133, 149-151 | starts at x > **0.75**; amount (4(x−0.75))²·**0.1**; noise one-pole coefficient **0.06** + **0.94**·b² | Rough, noisy, "broken string" pitch instability. | threshold 0.5–1; depth 0–0.3; colour 0.01–1 |
| Curved-bridge depth | physical_modelling/string.cc:136 | x²·**0.01** | Strength of the sitar buzz. | 0–0.05 |
| Curved-bridge threshold and asymmetry | physical_modelling/string.cc:170-172 | threshold **0.025**; sign +1 / **−1.5** | Amplitude where the buzz starts; asymmetry between positive and negative swings. | threshold 0–0.2; asymmetry −3…+3 |
| DC blocker in loop | physical_modelling/string.cc:57 | coefficient 1 − 20/48000 (about 3 Hz) | Mostly technical, but it also adds a little low-frequency loss. | (optional) 1–50 Hz |

Skipped as implementation-only: `kDelayLineSize` 1024 and the linear SRC for f0 < ~47 Hz (string.h:43, string.cc:93-102, 185); the `lut_svf_shift` delay compensation for the damping filter's phase (tuning, string.cc:119); ±20 loop clamp (string.cc:176); `ap_delay ≥ 4 && main_delay ≥ 4` fallback to Hermite (string.cc:159-163); truncation of the all-pass delay to an integer (delay_line.h:59); the 0.499 cutoff clamps; FREQUENCY_DIRTY/FAST tan; the limiter make-up gain (−1.0).

#### Depth summary
5 exposed controls (note, harmonics, timbre, morph, accent) plus the trigger mode, and ~20 worthwhile hidden params. Discrete or menu params: string count (integer), exciter type menu, "sustain mode" toggle (independent of patching), infinite-sustain on/off. HARMONICS is really a 3-zone switch-plus-amount, so consider splitting it into a bridge/dispersion selector plus an amount slider.

---

### 20. Modal resonator — `engine/modal_engine.cc`, `physical_modelling/modal_voice.cc`, `physical_modelling/resonator.cc`, `physical_modelling/resonator.h`
A bank of 24 parallel two-pole SVF band-pass resonators (modes) tuned to a stretched/compressed harmonic series (Rings-style modal synthesis), driven by a low-passed exciter. **OUT** = resonator output (sum of 24 modes). **AUX** = the low-passed exciter signal (click or dust).

**Trigger behavior:**
- **Unpatched ("sustain"):** continuous Dust excitation (random impulses, density from TIMBRE) through a gentler low-pass (Q 0.7). The result is a continuously rubbed or rained-on resonator.
- **Patched:** each rising edge writes a single-sample impulse (a mallet click) through a resonant low-pass (Q 1.5). The resonator rings freely afterwards.
- Monophonic, with one shared resonator: re-strikes add energy to modes that are still ringing.
- Self-enveloped, so the LPG is never applied.

#### Exposed controls
| Control | What it does | Range / curve |
|---|---|---|
| note | f0 = NoteToFrequency(note). It is then divided by a stretch compensation so that the **3rd** mode stays at 3·f0 when stiffness is non-zero (resonator.cc:80-81, 59-70). | 1 V/oct |
| harmonics | "Structure" s, one-pole smoothed with coefficient 0.01 per block (≈25 ms, modal_engine.cc:57). Stiffness comes from `lut_stiffness(s)` (resources/lookup_tables.py:148-168). s < 0.25: −(0.25−s)·0.25, down to −0.0625 (partials compressed). 0.25–0.3: 0 (harmonic). 0.3–0.9: 0.01·10^(2.005·(s−0.3)/0.6) − 0.01, from 0 to about 1.0 (increasingly inharmonic, bar/bell). 0.9–1: 1.5 − cos(π·g²)/2, from 1 to 2, with the last two entries = 2 (very sparse partials). Mode n has frequency f0·n·(1 + Σ stiffness·k^j), where k = 0.98 (positive stiffness) or 0.93 (negative) (resonator.cc:99-131). Also darkens: brightness ×(1 − 0.3·s) (resonator.cc:87). | Piecewise LUT, 65 points. Flat harmonic zone at 0.25–0.3. |
| timbre | Brightness b. Exciter LP cutoff = min(f·2^((b(2−b)−0.5)·range/12), 0.499), where f = 2·f0 and range = 60 semitones when triggered (about 0.35·f0 … 11.3·f0), or f = 4·f0 and range = 36 when sustained (about 1.4·f0 … 11·f0) (modal_voice.cc:69-73). Higher-mode Q loss: q_loss = b'(2−b')·0.85 + 0.15, where b' = b·(1−0.3·s)·(1−0.3·d); each successive mode's q is multiplied by q_loss (resonator.cc:87-89, 132). Sustain dust density = 0.00005 + 0.99995·(T²)² (modal_voice.cc:64, 78). | Dust rate is about 2.4/s at T=0, 3000/s at T=0.5 and 48000/s at T=1. |
| morph | Damping d. Base q = 500·(2^(79.7·d/12))². Mode Q = 1 + f_mode·q (resonator.cc:85-86, 107), so the decay time is about the same for all modes before q_loss. Approximate T60 of the fundamental: 0.023 s at d=0, 0.23 s at 0.25, 2.3 s at 0.5, 23 s at 0.75, >200 s at 1. Also: brightness ×(1 − 0.3·d) (resonator.cc:88), and strike amplitude ×(1 − 0.5·d) (modal_voice.cc:85). | Exponential: ×10 decay time per quarter turn. |
| accent | b += 0.25·A·(1−b) and d += 0.25·A·(1−d) (modal_voice.cc:66-67). Strike amplitude is (0.12 + 0.08·A)·(1 − 0.5·d)·2^(24·c²/12)/c, with c the normalised exciter cutoff (modal_voice.cc:85-87). Sustain dust amplitude is ×A (modal_voice.cc:80). | 0..1 (0.8 when LEVEL is unpatched) |
| trigger | Unpatched: dust sustain. Patched: one impulse per rising edge. | Discrete |

#### Hardcoded constants worth exposing
| Constant / internal param | Location | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Number of modes `kMaxNumModes` (resolution) | physical_modelling/resonator.h:36; modal_voice.cc:49 | 24 (processed in batches of 4) | Richness of the spectrum and CPU cost. | 4–64 (integer, multiple of 4 in this implementation) |
| Excitation/pickup position | physical_modelling/modal_voice.cc:49; resonator.cc:44-52 | **0.015**. Mode amplitude a_n = 0.25·(0.5 + 0.5·cos(2π·0.015·n)): 0.25 at n=0, 0.19 at n=11, 0.055 at n=23 | Comb-like spectral tilt/notches, like Rings' POSITION. Larger values put nulls in the spectrum. | 0–0.5 (recompute the amplitude table when it changes) |
| Exciter type | physical_modelling/modal_voice.cc:77-89 | sustain = Dust, trigger = single impulse | Exciter character. | Menu: impulse / noise burst / dust / mallet (with a sustain toggle independent of patching) |
| Exciter LP mapping | physical_modelling/modal_voice.cc:69-74 | trigger: base **2**·f0, range **60** semitones, Q **1.5**. Sustain: base **4**·f0, range **36** semitones, Q **0.7** | Mallet hardness range and how resonant the click is. | base 0.5–16× f0; range 24–96 semitones; Q 0.5–4 |
| Strike amplitude law | physical_modelling/modal_voice.cc:85-87 | (**0.12** + **0.08**·A)·(1 − **0.5**·d)·2^(**24**·c²/12)/c | Strike level, velocity sensitivity, and the "damped means quieter" coupling. | base 0.05–0.5; velocity 0–0.3; damping coupling 0–1 |
| Dust density and amplitude | physical_modelling/modal_voice.cc:64, 78-80 | dust_f = **0.00005** + **0.99995**·T⁴; amplitude ×(**4** − 3·dust_f)·A | Grain rate of sustain excitation (tied to brightness) and its level. | independent density 0.1/s–48k/s; gain 1–8 |
| Accent → brightness/damping | physical_modelling/modal_voice.cc:66-67 | **0.25** | Velocity sensitivity of tone and decay. | 0–1 |
| Stiffness curve (`lut_stiffness`) | plaits/resources/lookup_tables.py:148-168; used at resonator.cc:80 | zones <0.25 / 0.25–0.3 / 0.3–0.9 / 0.9–1 with the constants above (−0.25 slope; 0.01·10^(2.005g); 1.5 − cos/2; end = 2.0) | Inharmonicity map: compressed → harmonic → stiff bar → bell → sparse clusters. | Expose stiffness directly (−0.1…+2), or allow a user-drawn curve |
| Stiffness decay per mode | physical_modelling/resonator.cc:63-67, 124-130 | ×**0.93** (negative) / ×**0.98** (positive) | How quickly the partial stretch saturates at high mode numbers (bar versus bell spacing). | 0.85–1.0 |
| Pitch-anchor mode | physical_modelling/resonator.cc:81 | 3 (third partial held at 3·f0) | Which partial stays in tune as stiffness changes; the perceived pitch shift. | 1–8 (integer) |
| Structure slew | engine/modal_engine.cc:57 | one-pole **0.01** per block (τ about 25 ms) | Smoothness of HARMONICS sweeps; fast modulation gives zipper-free glides. | 0.001–1 |
| Damping → Q law | physical_modelling/resonator.cc:85-86 | q = **500**·2^(2·**79.7**·d/12) | Shortest and longest decay (about 23 ms to over 200 s T60). | base 50–5000; span 40–100 semitones |
| Mode Q frequency scaling | physical_modelling/resonator.cc:107 | Q_n = **1** + f_n·q (constant decay time across modes) | Whether high modes decay at the same rate as low ones (before q_loss). | exponent on f_n 0–1.5 |
| Brightness → high-mode loss | physical_modelling/resonator.cc:89, 132 | q_loss = b(2−b)·**0.85** + **0.15**, multiplied cumulatively per mode | How much faster upper modes die: wood versus metal. | floor 0.01–1; span 0–1 |
| Brightness reduction by structure/damping | physical_modelling/resonator.cc:87-88 | ×(1 − **0.3**·s)·(1 − **0.3**·d) | Coupling that keeps stiff or long-decay settings from getting harsh. | 0–0.6 each |

Skipped as implementation-only: the 0.499 mode-frequency clamp and mode_attenuation = 1 − 2·f_mode Nyquist roll-off (resonator.cc:101-104); batch-of-4 processing (`kModeBatchSize`); FREQUENCY_FAST tan; the 1/c normalisation part of the strike amplitude; the 0.499 exciter cutoff clamp; the limiter make-up gain (−1.0 OUT).

#### Depth summary
5 exposed controls (note, harmonics, timbre, morph, accent) plus the trigger mode, and ~15 worthwhile hidden params. Discrete or menu params: number of modes (integer, ideally a multiple of 4), pitch-anchor mode (integer), exciter type menu, sustain-mode toggle. The stiffness LUT can be exposed either as a curve editor or as one direct stiffness slider.
