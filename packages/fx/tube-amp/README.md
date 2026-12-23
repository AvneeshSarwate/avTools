# Tube Amp

The tube amps, tone stacks and cabinets of Guitarix in the browser, by Hermann
Meyer, James Warden, Andreas Degert and Pete Shorthose, in the order of its
GxAmplifier plugin: input, amp, presence, tone stack, cabinet, output.
GPL-2.0-or-later; conveyed as GPL-3.0-or-later, like Guitarix as a whole.

Each side has an amp of its own; Mono runs one for both, at about half the
computing.

## Where the choices come from

All under `trunk/src`. The names are descriptive and this port's own. Where
Guitarix names a style after a product, that is a style and not a measurement
of the product.

Tubes (`faust/gxamp*.dsp`, with the tube tables of `gx_head/engine/tabels`).
Guitarix has 18 and a plain gain; those left out are near doubles of ones here
(on the same chords, levels matched, what differed was 22 to 44 dB below the
signal):

| here | file |
|---|---|
| No tubes | gxnoamp |
| 12AX7, 12AT7, 6DJ8 preamp | gxamp, gxamp14, gxamp10 |
| 6V6 single | gxamp2 |
| 12AX7, 12AU7, 12AT7 feedback | gxamp9, gxamp11, gxamp17 |
| 12AX7, 12AU7, 12AT7 into 6V6 | gxamp5, gxamp4, gxamp15 |
| 12AX7, 12AU7 into push-pull 6V6 | gxamp7, gxamp8 |
| left out | gxamp3, gxamp6, gxamp12, gxamp13, gxamp16, gxamp18 |

Tone stacks: `Active shelves` is `faust/tonestack_default.dsp`; the others are
the 26 sets of parts in `faust/tonestack.dsp`, which came there from the CAPS
plugins, based on work of D. T. Yeh:

| here | environment |
|---|---|
| American tweed | bassman |
| American clean, (large), (small) | fender_default, twin, princeton |
| American blues, hot, reverb | fender_blues, fender_deville, ampeg_rev |
| American hard rock, practice, dark | ampeg, peavey, gibsen |
| Californian lead, high gain | mesa, soldano |
| Three giants, Three channels | bogner, groove |
| British early, lead, modern, loud | jtm45, jcm800, jcm2000, mlead |
| British transistor | m2199 |
| British chime (small), (large) | ac15, ac30 |
| German crunch, high gain | crunch, engl |
| Russian 100 watts | sovtek |
| Japanese practice, transistor | ibanez, roland |

Cabinets: the impulse responses compiled into Guitarix
(`LV2/DSP/cab_data.cc`, under its GPL header; the file does not say how they
were recorded). The wave files in `trunk/IR` are not used.

| here | array `cab_data_` |
|---|---|
| 4x12, 2x12, 1x12, 4x10, 2x10, 1x15, 1x8 | the same |
| High gain | HighGain |
| American clean, tweed, small | Twin, Bassman, Princeton |
| Californian | mesa |
| British, British chime | Marshall, AC30 |
| Boomy, Sizzling | A2, briliant |
| Full range (lively), (even) | vitalize, charisma |

Presence is the `contrast_ir_desc` response with the blend of `gxamp.cpp`.

## Different from the original

- The amps are written out as the five circuits they are, instead of a
  generated file each. At 96 kHz they give what the generated code gives, to
  about 120 dB below the signal or better; so do the tone stacks.
- They run at twice the context's rate below 80 kHz (31 samples of latency),
  else at the context's own; the original resamples to 96 kHz.
- Amps, stacks and cabinets are evened out in loudness, by a fixed gain each,
  so that they can be compared. The input and output knobs are new; the
  cabinet's level and the master volume are gone.
- The cabinet and presence filters are convolved directly, without a delay.
  At other rates than theirs (48 kHz; 1x8: 44.1 kHz) they are resampled when
  the amp is built, and start about 0.17 ms later.
- Another amp, stack or cabinet comes in through a mute of about 10 ms, with
  its tubes already warm.
- The tone knobs are smoothed.
- The rack's tube tables are used. In the LV2 plugins' `valve.h` two lines of
  the second table are commented out, which gives the tubes after them each
  other's plate resistance; none of the amps here use those.

The presets are this port's and were not judged by ear.

`make-data.mjs` writes `stacks.hpp` and `curves.js` from Guitarix's sources and
the names in `models.js`.

Build: `node tools/build.mjs tube-amp`.
