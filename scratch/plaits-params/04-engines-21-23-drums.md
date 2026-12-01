# Plaits drum engines (21–23): parameters and hidden constants

Conventions used below (all paths relative to `plaits/dsp/`):

- **f0** is the normalized frequency from `NoteToFrequency(note)` (engine/engine.h:39-43): `f0 = 13.75 Hz · 2^((note−9)/12) / 47872.34`, which is `440·2^((note−69)/12)/47872.34`. So note 69 = 440 Hz and note 60 ≈ 261.6 Hz. `NoteToFrequency` clamps (note − 9) to −128..127. The voice clamps the modulated note to −119..120.
- Time constants use `kSampleRate = 48000` (dsp.h:36). A per-sample multiplier `1 − 1/(T·SR)` is an exponential decay with time constant T. A multiplier `1 − c` has τ = 1/(c·48000).
- `ONE_POLE(y, x, c)` is `y += c·(x−y)`. Its −3 dB cutoff is about `−ln(1−c)·48000/2π` Hz.
- `SemitonesToRatio(x)` = 2^(x/12). `SoftClip(x)` = `x(27+x²)/(27+9x²)`, clamped to ±1 beyond |x|>3 (stmlib dsp.h:101-113).
- `Svf::set_f_q(f, Q)` is a TPT state-variable filter with g = tan(πf) (approximated) and damping r = 1/Q. Its BAND_PASS output is not normalized, so peak gain is about Q. A resonator with Q = 1 + q·f decays with amplitude τ ≈ Q/(π·f) samples ≈ q/π samples. The decay time therefore depends on q, not on pitch.
- **Voice-level context** (voice.cc): all three engines register with `already_enveloped = true` and out/aux gain 0.8 (voice.cc:63-65), so the LPG is always bypassed. `accent` = 0.8 when LEVEL is unpatched, else `clamp(1.3·L/(0.3+|L|), 0, 1)` (voice.cc:160-162). `trigger` = UNPATCHED, or RISING_EDGE|HIGH from the 1 ms-delayed trigger input (voice.cc:148-153). When TRIG is patched, the voice's internal decay envelope can be routed to note/timbre/morph through the attenuverters. This applies to every engine, not just these three.
- None of the three engines reads `TRIGGER_HIGH`, so gate length has no effect. Only RISING_EDGE (strike) and UNPATCHED (drone mode) matter.

---

### 21. Bass drum — `engine/bass_drum_engine.cc`, `drums/analog_bass_drum.h`, `drums/synthetic_bass_drum.h`, `fx/overdrive.h`

**OUT** is an analog-style 808 model. A 1 ms pulse goes through a diode-shaped differentiator and strikes a high-Q SVF band-pass resonator. The resonator frequency is pushed up by a 6 ms "attack FM" pulse and by "self-FM" from its own low-pass output (Q43 leakage). A tone one-pole LP and a click leak follow, then the Overdrive waveshaper. **AUX** is a synthetic 909-style model (described in the code as "inadvertently 909-ish"). A phase-held, FM-swept "distorted sine" (a triangle soft-clipped toward a sine, plus phase noise) goes through a transistor-VCA saturator, gets a click + band-passed noise transient, then a tone one-pole LP.

**Trigger behavior:** When unpatched, both models enter *sustain* (drone) mode, and nothing is ever struck. OUT swaps the resonator for a free-running `SineOscillator` at amplitude `accent·morph` (analog_bass_drum.h:106-109, 156-157). Self-FM and overdrive still apply in drone mode. AUX runs the DistortedSine continuously through the TransistorVCA at gain `accent·morph²` (synthetic_bass_drum.h:141, 166-182), with dirtiness = HARMONICS. When patched, each rising edge fires both models and they decay freely. There is no choke and no gate dependence. Retriggering does not reset the resonator state, so hits overlap and sum.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| Note | Both outputs: resonator / oscillator frequency f0 (engine/engine.h:39). OUT: the overdrive amount fades out with pitch, `×max(1−16·f0,0)`, so it reaches 0 above about 2.99 kHz (bass_drum_engine.cc:58-59). The tone LP tracks pitch (×4·f0). AUX: dirtiness is scaled by `max(1−8·f0,0)` (synthetic_bass_drum.h:146) and the tone LP tracks pitch. | Exponential, semitones |
| TIMBRE (OUT) | "Tone". One-pole LP coefficient `min(4·f0·2^(9·timbre), 1)` (analog_bass_drum.h:93-95): the cutoff sweeps 9 octaves up from about 0.64·f0 Hz, and the filter becomes a bypass once the coefficient hits 1. Click leak of the raw exciter into the output: `0.08·(timbre+0.25)` (l.96, mixed at l.167). | 0..1, exponential cutoff, linear click |
| TIMBRE (AUX) | Same tone LP law (synthetic_bass_drum.h:154-156). Also sets the transient (click + noise) level, `transient_level = timbre` (l.157, l.213). | 0..1 |
| MORPH (OUT) | Decay. Resonator base Q `q = 1500·2^(80·morph/12)` (l.92), applied as SVF Q = `1 + q·f` (l.159). Amplitude τ runs from about 10 ms to about 1.01 s, exponential in morph. In drone mode the level is `accent·morph` (l.108). | 0..1, exponential time |
| MORPH (AUX) | Decay. The value is squared first (l.141). Body envelope τ = `20 ms·2^(5·morph²)` runs from 20 ms to 640 ms (l.151-152). While triggered, it also sets **dirtiness** = `0.4 − 0.25·morph²` (bass_drum_engine.cc:87-89), so longer decays come out cleaner. Drone level is `accent·morph²`. | 0..1, squared then exponential |
| HARMONICS (OUT) | Split into three zones (bass_drum_engine.cc:56-59). Attack-FM amount `min(4h,1)` covers h 0..0.25. Self-FM amount `clamp(4h−1,0,1)` covers h 0.25..0.5. Drive `max(2h−1,0)·max(1−16f0,0)` covers h 0.5..1 and feeds `Overdrive(0.5+0.5·drive)` (l.75-78). Attack FM raises the pitch by up to `+1.7×` (2.7× f0) for about 6 ms. Self-FM raises it by `0.08·punch`. | 0..1, piecewise linear |
| HARMONICS (AUX) | While triggered: FM-envelope amount `min(2h,1)` (h 0..0.5) gives a pitch sweep of up to `1+3.5·amount` = 4.5× f0. FM-envelope decay `max(2h−1,0)`, squared, sets τ = `8 ms·(1+4·x²)` from 8 to 40 ms (h 0.5..1) (bass_drum_engine.cc:90-91; synthetic_bass_drum.h:142, 148-149). In drone mode, HARMONICS becomes dirtiness (phase-noise + triangle-ish waveshape amount) (bass_drum_engine.cc:87-88). | 0..1, piecewise |
| Accent | OUT: exciter pulse height `3 + 7·accent` (analog_bass_drum.h:102). This is a nonlinear dynamic because of the diode clipper and overdrive. AUX: initial body and transient envelope level `0.3 + 0.7·accent` (synthetic_bass_drum.h:161), which drives the TransistorVCA harder. Drone level: OUT `accent·morph`, AUX `accent·morph²`. | 0..1 (0.8 default) |
| Trigger | Rising edge strikes. Unpatched selects drone mode (see above). HIGH is ignored. | Bitmask |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| HARMONICS zone split (attack-FM / self-FM / drive) | engine/bass_drum_engine.cc:56-59 | ×4, (×4)−1, (×2)−1 | One knob drives three effects in sequence. A port could expose them as independent sliders. | 3 separate 0..1 controls |
| Overdrive floor and depth | engine/bass_drum_engine.cc:76 | `0.5 + 0.5·drive` | OUT is always lightly saturated (drive 0.5, small-signal gain ≈1.07). Depth sets the maximum grit. | floor 0..0.8, depth 0..0.5 |
| Drive pitch roll-off | engine/bass_drum_engine.cc:59 | `1 − 16·f0` | Removes the overdrive on high-pitched kicks | slope 0..32 |
| Overdrive curve | fx/overdrive.h:50-56 | pre-gain `0.5d → 24d⁵` blended by d², post-gain `1/SoftClip(0.33 + d(2−d)(pre−0.33))` | Shape and maximum gain (24) of the soft-clip drive, with auto make-up gain | max pre-gain 4..48 |
| Exciter pulse width | drums/analog_bass_drum.h:85 | 1 ms (48 samples) | Length of the strike, from click to thud | 0.2–5 ms |
| Exciter pulse height law | drums/analog_bass_drum.h:102 | `3 + 7·accent` | Base strike strength and accent depth | base 1–6, depth 0–12 |
| Pulse tail decay | drums/analog_bass_drum.h:87, 119 | τ = 0.2 ms | Tail of the exciter after the flat top | 0.05–2 ms |
| Pulse differentiator + DC leak | drums/analog_bass_drum.h:88, 127-128 | LP coeff `1/(0.1 ms·SR)` (≈1.8 kHz). Output `(pulse − lp) + 0.044·pulse` | Spikiness versus body of the excitation (an HP'd edge plus a little sustained push) | filter time 0.03–1 ms, leak 0–0.2 |
| Diode clipper | drums/analog_bass_drum.h:65-72, 128, 147 | x≥0: linear. x<0: `0.7·2x/(1+|2x|)` | Asymmetric clipping of the exciter and of the "punch" path | neg gain 1–4, neg ceiling 0.3–1 |
| Attack-FM pulse length | drums/analog_bass_drum.h:86 | 6 ms (smoothed with the 0.1 ms LP, l.144) | Duration of the initial pitch-up "boing" | 1–30 ms |
| Attack-FM depth | drums/analog_bass_drum.h:150 | 1.7 (f × 2.7 max) | Size of the initial pitch spike | 0–4 |
| Retrigger pulse | drums/analog_bass_drum.h:89, 136, 139, 162 | −0.8 at the end of the FM pulse, decays with τ = 50 ms, injected as `−0.2·retrig` (+0.16) | A second slow push into the resonator about 6 ms in (extra low thump / DC sag) | amp 0–2, τ 10–200 ms, injection 0–0.5 |
| Self-FM "punch" | drums/analog_bass_drum.h:147, 151 | `punch = 0.7 + Diode(10·lp_out − 1)`. Depth 0.08 | Amplitude-dependent pitch (pitch droops as the hit decays). In drone mode it is quadrature self-FM. | offset 0–1.5, gain 2–30, depth 0–0.3 |
| Resonator decay law | drums/analog_bass_drum.h:92, 159 | base q 1500, span 80 semitones, SVF Q = `1 + q·f` | Shortest and longest decay (τ ≈ 10 ms … 1.01 s) | base 300–5000, span 40–100 st |
| Tone LP law | drums/analog_bass_drum.h:93-95 | coeff `4·f0·2^(tone·108/12)`, clamped at 1 | Lowest cutoff (×4 f0) and sweep range (9 octaves) | base ×1–×16, span 48–120 st |
| Click leak law | drums/analog_bass_drum.h:96, 167 | `0.08·(tone + 0.25)` | How much raw exciter reaches the output | 0–0.3 |
| AUX: decay squaring and body decay law | drums/synthetic_bass_drum.h:141, 151-152 | morph², τ = `20 ms·2^(−(−60·morph²)/12)` = 20–640 ms | Decay range and curve | base 5–50 ms, span 24–84 st |
| AUX: body hold | drums/synthetic_bass_drum.h:162, 196-201 | 1 ms (both envelopes hold before decaying) | Attack plateau | 0–10 ms |
| AUX: phase reset/hold | drums/synthetic_bass_drum.h:163, 184-187 | Phase held at 0.25 for 1.3 ms | Start phase (0.25 = zero crossing of the distorted sine) and the silent gap before the body | phase 0–1, hold 0–5 ms |
| AUX: FM envelope depth | drums/synthetic_bass_drum.h:189 | 3.5 (×4.5 max pitch) | Pitch sweep depth | 0–8 |
| AUX: FM envelope time law | drums/synthetic_bass_drum.h:148-149 | τ = `8 ms·(1 + 4·x²)`, 8–40 ms | Pitch sweep length | base 2–20 ms, factor 0–10 |
| AUX: transient envelope | drums/synthetic_bass_drum.h:153 | τ = 5 ms | Length of the click/noise burst | 1–30 ms |
| AUX: envelope smoothing | drums/synthetic_bass_drum.h:203-206 | ONE_POLE coeff 0.1 (≈805 Hz, τ ≈ 0.2 ms) on body, transient and FM envelopes | Attack softness (rounds the instant attack) | 0.01–1 |
| AUX: click generator | drums/synthetic_bass_drum.h:51, 55-57 | Step input → SLOPE rise 0.5 / fall 0.1 → minus one-pole (0.04, ≈312 Hz) → SVF LP 5 kHz, Q 2 | Click brightness and ring | LP 1–15 kHz, Q 0.5–5, HP 0.01–0.2 |
| AUX: attack-noise band | drums/synthetic_bass_drum.h:79-82 | Uniform noise, LP 0.05 (≈392 Hz) minus LP 0.005 (≈38 Hz) | Noise color of the transient (a low "thwack") | LP 100 Hz–5 kHz, HP 10–500 Hz |
| AUX: dirtiness law (triggered) | engine/bass_drum_engine.cc:87-89 | `0.4 − 0.25·morph²` | Waveshape grit and pitch wobble of the triggered body. A good candidate to decouple from MORPH. | independent 0–1 |
| AUX: dirtiness pitch roll-off | drums/synthetic_bass_drum.h:146 | `1 − 8·f0` | Removes dirtiness on high notes | 0–16 |
| AUX: phase-noise color | drums/synthetic_bass_drum.h:172 | White −0.5..0.5 → one-pole 0.002 (≈15 Hz), scaled by dirtiness | Rate/roughness of the pitch jitter | 0.0005–0.05 |
| AUX: distorted-sine shape | drums/synthetic_bass_drum.h:114-122 | Triangle t → `2t/(1+|t|)`, crossfaded with a clean sine by (1−dirtiness) | Waveshape between sine and rounded triangle | Shape knee 0.5–4 |
| AUX: transistor VCA | drums/synthetic_bass_drum.h:124-127, 212 | `s' = (s − 0.6)·g`. Output `3s'/(2+|s'|) + 0.3·g`, subtracted from the mix (polarity flip) | Bias asymmetry (0.6), saturation, and an envelope-following DC thump (0.3) | bias 0–1, sat 1–5, DC 0–0.6 |
| AUX: accent law | drums/synthetic_bass_drum.h:161 | `0.3 + 0.7·accent` | Velocity range | base 0–1 |

Skipped as implementation-only: `scale = 0.001/f0` resonator input normalization (analog_bass_drum.h:91); frequency clamps (`CONSTRAIN(f,0,0.4)` l.153, phase-increment `min(…,0.5)` synthetic l.190, SineOscillator 0.5 clamp); ParameterInterpolators for sustain gain, f0 and overdrive gains; SVF/one-pole tan approximations (FREQUENCY_DIRTY/FAST); `lp_out_ = 0` reset on trigger (analog l.103); post-processor out/aux gain 0.8 (voice.cc:63).

#### Depth summary
6 exposed controls (note, timbre, morph, harmonics, accent, trigger), with OUT and AUX mapped differently. About 31 worthwhile hidden parameters (16 for OUT + overdrive, 15 for AUX). Discrete: drone/strike mode, set by the trigger being patched or unpatched (a toggle). If ported literally, the 3-zone HARMONICS split is a "macro". Breaking it into separate attack-FM / self-FM / drive sliders adds no menus, only sliders.

---

### 22. Snare drum — `engine/snare_drum_engine.cc`, `drums/analog_snare_drum.h`, `drums/synthetic_snare_drum.h`

**OUT** is an analog 808-style model. A 1 ms pulse excites 5 SVF band-pass modes (ratios 1, 2, 3.18, 4.16, 5.62; only 2 are active in the 808 half of TIMBRE). The shell is summed and soft-clipped. Half-wave-rectified white noise with its own decay envelope passes through a band-pass at 16·f0 and is mixed in by "snappy". **AUX** is a synthetic 909-style model. Two "distorted sine" oscillators at a 1 : 1.47 ratio get a 7 ms FM pitch sweep and 909-style reset coupling, then a one-pole LP at 3·f0. White noise is band-passed (HP 10·f0 / LP 35·f0) with a hold-then-decay envelope. The two are equal-power crossfaded by "snappy".

**Trigger behavior:** When unpatched, both models drone with no strike. OUT: the 5 resonators are replaced by 5 free-running sines at `0.25·accent·morph` each (gain-weighted), and the noise level is `accent·morph·snappy·2` (analog_snare_drum.h:134-137, 161-172). AUX: the drum and snare amplitudes are held at `accent·morph`, with FM off (synthetic_snare_drum.h:110-118). When patched, each rising edge strikes. OUT gets a pulse of height 3+7·accent and its noise envelope resets to 2.0. AUX gets amplitudes 0.3+0.7·accent, its FM envelope resets to 1, both oscillator phases reset to 0, and the snare hold timer restarts. HIGH is ignored.

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| Note | OUT: mode frequencies `f0·{1,2,3.18,4.16,5.62}` (each clamped to 0.499) and noise BPF at `16·f0` with Q `1+1.5·f_noise` (analog_snare_drum.h:104-109, 128-131). AUX: osc 1 at f0, osc 2 at 1.47·f0, drum LP at 3·f0, snare noise HP 10·f0 / LP 35·f0. Reset-coupling amount fades out as f0 → 0.125 (synthetic_snare_drum.h:95-101, 139-140). | Exponential |
| TIMBRE (OUT) | "Tone": the mode gain balance (analog_snare_drum.h:111-126). For tone < 2/3 (808 mode), t = 1.5·tone, `g0 = 1.5 + 4.5(1−t)²`, `g1 = 2t + 0.15`, and modes 2–4 are 0. For tone ≥ 2/3 (extended), t = 3(tone − 2/3), `g0 = 1.5 − 0.5t`, `g1 = 2.15 − 0.7t`, `g2 = t`, `g3 = t²`, `g4 = t⁴`. | 0..1, two-segment |
| TIMBRE (AUX) | "FM amount", squared (l.81). Pitch sweep `f = f0·(1 + 4·fm²·env)` with env τ = 7 ms (l.87, 147), up to 5× f0. Lengthens the drum decay by up to ×2 (`−12·fm²` semitones in the decrement, l.82-84). Scales the 909 reset-coupling noise (l.142). | 0..1, squared |
| MORPH (OUT) | Decay, shaped as `decay_xt = d − d² + d³` (l.77). Shell base Q `q = 2000·2^(84·decay_xt/12)` (l.80). Mode 0 uses SVF Q `1+q·f`, modes 1–4 use `1+0.25·q·f` (l.106-108), giving τ ≈ 13 ms…1.7 s for mode 0 and ¼ of that for the others. Noise envelope τ = `12.25 ms·2^(d·(50+10·snappy)/12)` (l.81-82), from 12 ms up to 220–392 ms. Drone level `accent·d`. | 0..1, cubic-ish then exponential |
| MORPH (AUX) | Decay. Drum τ = `15 ms·2^(6·decay_xt + fm² − 7·snappy/12)` (l.82-84), about 15 ms…960 ms at fm = snappy = 0. Snare τ = `10 ms·2^(5·d + 7·snappy/12)` (l.85-86), 10…320 ms (×1.5 at snappy 1). Snare hold `(40 + 30·d) ms` (l.107). Drone level `accent·d`. | 0..1, exponential |
| HARMONICS (OUT) | "Snappy". Remapped `clamp(1.1·h − 0.05, 0, 1)` (l.85-86), giving dead zones at both ends. Noise gain `2·snappy` (l.172). Shell multiplied by `(1 − snappy)` (l.178). The raw h sets the exciter leak `h(2−h)·0.1` (l.83) and lengthens the noise decay (+10 semitones of span, l.82). | 0..1 |
| HARMONICS (AUX) | "Snappy". The raw h shortens the drum (−7 st) and lengthens the snare (+7 st) (l.82-86). It is then remapped `1.1h − 0.05` (l.89-90). Equal-power mix: drum `√(1−s)`, snare `√s` (l.92-93). Snare LP Q `0.5 + 2s` (l.99-100). | 0..1 |
| Accent | OUT: pulse height `3 + 7·accent` (l.90). The shell is soft-clipped, so accent adds saturation. AUX: `0.3 + 0.7·accent` for both envelopes (l.104). Drone level `accent·morph`. | 0..1 (0.8 default) |
| Trigger | Rising edge strikes. Unpatched selects drone mode. | Bitmask |

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Mode frequency ratios (shell partials) | drums/analog_snare_drum.h:94-99 | {1.00, 2.00, 3.18, 4.16, 5.62} | Inharmonicity of the drum shell | each 1–8 (or a "stretch" macro) |
| Number of modes | drums/analog_snare_drum.h:50 | 5 (only 2 below tone 2/3) | Shell complexity | 1–8 (integer) |
| Shell decay law | drums/analog_snare_drum.h:77, 80, 108 | `decay_xt = d − d² + d³`. Base q 2000, span 84 st. Upper modes ×0.25 | Decay range (13 ms–1.7 s), curve, and how fast the overtones die relative to the fundamental | base 500–8000, span 48–100 st, upper ratio 0.05–1 |
| 808 / extended tone breakpoint | drums/analog_snare_drum.h:111, 119 | 0.666667 | Where the extra modes start fading in | 0.3–1 |
| 808-mode gain law | drums/analog_snare_drum.h:113-116 | `g0 = 1.5 + 4.5(1−t)²`, `g1 = 2t + 0.15` | Fundamental-versus-2nd-mode balance | coefficients ±50% |
| Extended-mode gain law | drums/analog_snare_drum.h:120-125 | `g0 = 1.5−0.5t`, `g1 = 2.15−0.7t`, `g2..4 = t, t², t⁴` | Brightness roll-off of the upper modes (squaring cascade) | exponent 1–4 per step |
| Exciter pulse | drums/analog_snare_drum.h:78-79, 90 | 1 ms width, 0.1 ms tail, height `3 + 7·accent` | Strike length, strength and accent depth | width 0.2–5 ms, tail 0.02–1 ms, depth 0–12 |
| Exciter shaping | drums/analog_snare_drum.h:154, 158-160 | pulse LP coeff 0.75 (≈10.6 kHz). Mode 0 gets `(pulse − lp) + 0.006·pulse`, modes 1–4 get `0.026·pulse` | Edge-versus-body excitation, and fundamental-versus-overtone strike balance | 0.001–0.05 each |
| Exciter leak law | drums/analog_snare_drum.h:83, 164 | `snappy(2−snappy)·0.1` | Raw click passed through each mode's output | 0–0.3 |
| Shell saturation | drums/analog_snare_drum.h:166 | `SoftClip(shell)`, unity pre-gain | Shell compression and grit (very active at high accent) | pre-gain 0.25–4 |
| Noise source shape | drums/analog_snare_drum.h:169-170 | Uniform ±1, half-wave rectified (negatives → 0) | Noise asymmetry / DC content (transistor-like) | toggle or rectification 0–1 |
| Noise envelope law | drums/analog_snare_drum.h:81-82, 91 | Start level 2.0. Decrement `0.0017·2^(−d·(50 + 10·snappy)/12)` gives τ 12.25 ms → 220–392 ms | Snare-wire length range, and how snappy lengthens it | base τ 3–40 ms, span 24–72 st, snappy add 0–24 st |
| Noise band-pass | drums/analog_snare_drum.h:128-131 | f = `16·f0` (clamped 0.499), Q = `1 + 1.5·f` | Snare-wire color (tracks pitch) | ratio 4–40, Q 0.5–10 |
| Noise / shell mix law | drums/analog_snare_drum.h:85-86, 172, 178 | snappy' = `1.1·s − 0.05`. Noise ×`2·snappy'`, shell ×`(1 − snappy')` | Crossfade shape (linear, with dead zones) | noise gain 0.5–4 |
| Drone sine level | drums/analog_snare_drum.h:162 | 0.25 × gain[i] × sustain gain | Level of drone mode relative to strikes | 0.05–1 |
| AUX: FM amount curve and depth | drums/synthetic_snare_drum.h:81, 147 | timbre² × 4 (up to ×5 pitch) | Pitch sweep depth ("pew") | depth 0–10 |
| AUX: FM envelope time | drums/synthetic_snare_drum.h:87 | τ = 7 ms | Pitch sweep length (also the attack noise burst, see below) | 1–40 ms |
| AUX: drum decay law | drums/synthetic_snare_drum.h:82-84 | base τ 15 ms. Exponent `−72·decay_xt − 12·fm² + 7·snappy` semitones | Body decay range and its coupling to FM and snappy | base 5–50 ms, span 36–96 st, couplings ±24 st |
| AUX: drum tail threshold | drums/synthetic_snare_drum.h:124-126 | Below amplitude 0.03 the drum decays only every other sample (τ doubles) | Long, quiet "tail" (two-slope envelope) | threshold 0–0.2, tail rate ×0.25–1 |
| AUX: snare decay law | drums/synthetic_snare_drum.h:85-86 | base τ 10 ms. Exponent `−60·d − 7·snappy` | Wire decay range (10–320 ms) | base 3–40 ms, span 24–84 st |
| AUX: snare hold | drums/synthetic_snare_drum.h:107, 127-131 | `(0.04 + 0.03·d)·SR` gives 40–70 ms | Flat "hold" stage before the wires decay (909 trait) | 0–150 ms |
| AUX: oscillator ratio | drums/synthetic_snare_drum.h:149 | 1.47 | Interval between the two body oscillators (909 value) | 1.0–3.0 |
| AUX: body mix | drums/synthetic_snare_drum.h:166-168 | DC −0.1, osc1 ×0.60, osc2 ×0.25 | Balance of the two body tones, plus an envelope-following DC thump | each 0–1, DC −0.3–0.3 |
| AUX: distorted-sine shape | drums/synthetic_snare_drum.h:65-68 | triangle offset −1.3, then `2t/(1+|t|)` | Asymmetry and waveshape of the body oscillators | offset −1.5–−1.0 |
| AUX: drum LP | drums/synthetic_snare_drum.h:101, 170 | one-pole at `3·f0` | Body darkness | ratio 1–10 |
| AUX: snare noise band | drums/synthetic_snare_drum.h:95-100, 172-174 | Uniform 0..1 noise → SVF LP `35·f0`, Q `0.5 + 2·snappy` → one-pole HP `10·f0` | Wire color (band tracks pitch) and resonance | LP ratio 10–80, HP ratio 2–30, Q base 0.5–3 |
| AUX: snare envelope add-ons | drums/synthetic_snare_drum.h:175 | `(snare + 0.1)·(snare_amp + fm_env)` | The +0.1 DC gives a thump with the envelope. Adding fm_env gives a 7 ms extra noise burst at the attack. | DC 0–0.3, burst 0–2 |
| AUX: mix law | drums/synthetic_snare_drum.h:89-93 | snappy' = `1.1·s − 0.05`. Drum `√(1−s')`, snare `√s'` | Equal-power crossfade | curve exponent 0.5–1 |
| AUX: 909 reset coupling | drums/synthetic_snare_drum.h:139-156 | amount = `clamp((0.125 − f0)·8, 0, 1)² · fm²`. Noise = (±1 ±1)·amount·0.025. Reflect-reset is enabled when amount > 0.1 | Intermodulation / roughness between the two oscillators at low pitch with high FM | depth 0–0.1, threshold 0–0.5 |
| Accent law (both) | analog_snare_drum.h:90; synthetic_snare_drum.h:104 | `3 + 7·a` / `0.3 + 0.7·a` | Velocity range | as BD |

Skipped as implementation-only: mode-frequency clamp 0.499 and `f_noise` clamp (analog l.105, 129); `min(…,0.5)` filter-frequency clamps (synthetic l.95-96); FREQUENCY_FAST tan approximations; ParameterInterpolator on sustain gain; post-processor gain 0.8 (voice.cc:64).

#### Depth summary
6 exposed controls (note, timbre, morph, harmonics, accent, trigger), each mapped differently on OUT (808) and AUX (909). About 30 worthwhile hidden parameters (15 for OUT, 14 for AUX, plus the accent laws). Discrete: drone/strike mode toggle; number of shell modes (integer); OUT TIMBRE's 808/extended split at 2/3, which could become a menu ("808 2-mode / 5-mode") plus a continuous tone; noise rectification on/off; AUX reset-coupling on/off (a hard threshold at 0.1).

---

### 23. Hi-hat — `engine/hi_hat_engine.cc`, `engine/hi_hat_engine.h`, `drums/hi_hat.h`, `oscillator/oscillator.h`

Both outputs use the same `HiHat` template with different template arguments (hi_hat_engine.h:53-54). The signal flow is: metallic noise at 2·f0 → SVF band-pass → crossfade toward clocked sample-and-hold noise → VCA with exponential envelope → SVF high-pass at the same cutoff. **OUT** = `HiHat<SquareNoise, SwingVCA, resonance=true, two_stage_envelope=false>`: an 808-style sum of 6 square oscillators, a resonant BPF, an asymmetric "swing" transistor VCA, and a single-slope decay. **AUX** = `HiHat<RingModNoise, LinearVCA, resonance=false, two_stage_envelope=true>`: three ring-modulated square×saw pairs (KR-55 / FM-like), a Q = 1 BPF, a linear VCA, and a two-slope envelope that switches to a fast "cut" decay below 0.5.

**Trigger behavior:** When unpatched, both run as continuous filtered metallic noise at VCA gain `accent·morph` (hi_hat.h:234-243). The envelope is never fired. When patched, each rising edge sets the envelope to `(1.5 + 0.5·(1−morph))·(0.3 + 0.7·accent)` (l.201-203), and it then decays. Oscillators keep running across hits (no phase reset). HIGH is ignored, so there is no open/closed gate behavior. A shorter MORPH gives "closed", a longer one gives "open".

#### Exposed controls
| Control | What it does (precisely, with the actual mapping math summarized) | Range / curve |
|---|---|---|
| Note | Metallic noise rendered at `2·f0` (hi_hat.h:206). OUT: 6 squares at `2·f0·ratio`, scaling linearly with pitch. Around note 56 (≈207 Hz) this matches the 808's nominal 414 Hz base. AUX: the pair frequencies are scaled by `r = 2f0/(0.01 + 2f0)` (l.112). This tracks pitch only at low notes and saturates toward the fixed Hz values at high notes (r ≈ 0.52 at note 60). Also sets the S&H noise clock `f0·(16 + 16·(1−n²))` (l.221). | Exponential (AUX compressed) |
| TIMBRE | "Tone". BPF and HPF cutoff `150 Hz·2^(6·tone)`, i.e. 150 Hz → 9.6 kHz, clamped to 16 kHz (l.209-211, 246). OUT BPF Q = `3 + 3·tone` (3–6). AUX BPF Q = 1 (l.213). HPF Q = 0.5 on both (l.246). | 0..1, exponential (6 octaves) |
| MORPH | Decay. Main envelope τ = `6.94 ms·2^(7·morph)` = 6.9 ms → 889 ms (l.196-197). AUX only: below envelope 0.5 it switches to the cut decay τ = `8.33 ms·2^(3·morph)` = 8.3 → 67 ms (l.198-199, 240-242). Also lowers the initial envelope level, `1.5 + 0.5·(1−morph)` (l.202). Drone level `accent·morph`. | 0..1, exponential |
| HARMONICS | "Noisiness", squared (l.220). Crossfade `out += n²·(noise − out)` from band-passed metallic noise to uniform S&H noise in ±0.5, applied after the BPF (l.224-231). Raising it also lowers the S&H clock from 32·f0 to 16·f0 (l.221). | 0..1, squared |
| Accent | Envelope peak `×(0.3 + 0.7·accent)` (l.202). On OUT this drives the SwingVCA saturation harder. Drone level `accent·morph`. | 0..1 (0.8 default) |
| Trigger | Rising edge fires the envelope. Unpatched selects drone. | Bitmask |

Both outputs share TIMBRE/MORPH/HARMONICS/note with identical mapping laws. They differ only in noise source, BPF Q, VCA and envelope shape.

#### Hardcoded constants worth exposing
| Constant / internal param | Location (file:line) | Current value | What it controls sonically | Suggested modulation range |
|---|---|---|---|---|
| Metallic noise source (per output) | engine/hi_hat_engine.h:53-54 | OUT: SquareNoise. AUX: RingModNoise | 808 square-cluster versus KR-55 / ring-mod character | menu {Square6, RingMod3} |
| VCA type (per output) | engine/hi_hat_engine.h:53-54; drums/hi_hat.h:147-161 | OUT: SwingVCA. AUX: LinearVCA | Saturated, asymmetric, DC-offset VCA versus clean | menu {Swing, Linear} |
| Resonant BPF flag | engine/hi_hat_engine.h:53-54; drums/hi_hat.h:213 | OUT true (Q = 3+3·tone), AUX false (Q = 1) | Ringing / pitched band versus broad band | toggle, or Q base 0.5–10 and tone→Q 0–10 |
| Two-stage envelope flag + threshold | engine/hi_hat_engine.h:53-54; drums/hi_hat.h:240-242 | OUT false, AUX true, threshold 0.5 | "Choked" tail. The envelope cuts off once it falls below 0.5. | toggle, threshold 0–1.5 |
| Square-oscillator ratios | drums/hi_hat.h:58-61 | {1.0, 1.304, 1.466, 1.787, 1.932, 2.536} (×2·f0) | 808 metallic cluster spacing | each 0.5–4, or a "spread" macro |
| Number of square oscillators and output scale | drums/hi_hat.h:54-86 | 6 oscillators. Output `0.33·count − 1` | Density of the cluster | 2–8 (integer) |
| Metallic pitch multiplier | drums/hi_hat.h:206 | `2·f0` | Octave offset of the metallic noise relative to the note | 0.5–8 |
| Ring-mod pair frequencies | drums/hi_hat.h:113-119 | (200, 7530), (510, 8075), (730, 10500) Hz | AUX's spectral cluster (sum/difference sidebands) | each 50 Hz–12 kHz |
| Ring-mod pitch tracking | drums/hi_hat.h:112 | `r = f/(0.01 + f)` (half-tracking point at 2f0 = 0.01, ≈ 239 Hz engine pitch) | How much NOTE moves AUX (saturating) | knee 0.001–0.1, or a linear-tracking toggle |
| Ring-mod pair waveforms | drums/hi_hat.h:136-137 | Square (pw 0.5) × saw, band-limited | Harshness and sideband content of each pair | menu per osc {saw, square, triangle} + pw 0.1–0.9 |
| Envelope decay law | drums/hi_hat.h:196-197 | Decrement `0.003·2^(−84·d/12)`, τ 6.9 ms → 889 ms | Shortest and longest hat | base τ 2–20 ms, span 48–108 st |
| Cut-decay law (AUX) | drums/hi_hat.h:198-199 | Decrement `0.0025·2^(−36·d/12)`, τ 8.3 → 67 ms | Length of the choked tail | base τ 2–30 ms, span 0–60 st |
| Initial envelope level | drums/hi_hat.h:202 | `(1.5 + 0.5·(1−d))·(0.3 + 0.7·accent)` | Peak level (shorter hats are hotter), accent range, and how long AUX stays above the 0.5 cut threshold | base 0.5–3, decay comp 0–1 |
| Filter cutoff law | drums/hi_hat.h:209-211, 246 | `150 Hz·2^(tone·72/12)`, clamped at 16 kHz. HPF uses the same cutoff. | Tone sweep range. Locking BPF and HPF together gives a narrowing band. | base 50–1000 Hz, span 36–96 st, HPF offset ±24 st |
| HPF Q | drums/hi_hat.h:246 | 0.5 | Steepness and resonance of the post-VCA high-pass | 0.5–4 |
| Clocked-noise law | drums/hi_hat.h:220-222, 228 | n = h². Clock `f0·(16 + 16·(1−n))`, clamped 0.5. Amplitude ±0.5 | Grain / pitch of the digital noise layer and the crossfade curve | clock ratio 2–64, exponent 1–3 |
| SwingVCA shape | drums/hi_hat.h:150-152 | Positive half ×4, negative half ×0.1, `s/(1+|s|)`, then `(s + 0.1)·gain` | Asymmetric distortion and envelope-following DC click (removed partly by the HPF) | pos gain 1–10, neg gain 0–1, offset 0–0.3 |
| Signal-chain order | drums/hi_hat.h:205-247 | BPF → noise mix → VCA → HPF | Noise layer added after the BPF (so it is unfiltered except by the HPF). The HPF after the VCA strips the SwingVCA DC. | menu (noise pre/post BPF) |

Skipped as implementation-only: oscillator frequency clamps (0.499 in SquareNoise l.67; `kMaxFrequency = 0.25` and pw clamps in oscillator.h:50, 98-103); polyBLEP band-limiting in `Oscillator`; uint32 phase accumulators; `temp_buffer_` sharing (hi_hat_engine.cc:39, 62-63, 75-76); SVF `FREQUENCY_ACCURATE` tan approximation; sustain-gain ParameterInterpolator; post-processor gain 0.8 (voice.cc:65).

#### Depth summary
6 exposed controls (note, timbre, morph, harmonics, accent, trigger), shared by OUT and AUX with identical laws. About 18 worthwhile hidden parameters in the shared template. Making them independent per output doubles this to about 36. Switch-like parameters that need menus or toggles: the metallic noise source {Square6, RingMod}, VCA type {Swing, Linear}, resonant BPF on/off, two-stage envelope on/off, oscillator count (integer), ring-mod pair waveforms, and the drone/strike mode toggle. Because the template already turns these four switches into compile-time choices, they map naturally to per-output menus.
