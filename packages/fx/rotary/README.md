# Rotary Speaker

The rotary speaker of setBfree (b_whirl) in the browser, with its tube preamp
(b_overdrive) in front: a horn and a drum turning past two microphones, each
with its reflections, its own speeds and its own inertia. By Fredrik Kilander,
Robin Gareus, Ken Restivo and Will Panther. GPL-2.0-or-later.

`b_whirl/eqcomp.c` is compiled as it is; the rest is lifted from `whirl.c`,
`lv2.c` and `overdrive.c` into `rotary.cpp`, `horn_colour.hpp` and
`preamp.hpp`. At fixed settings and through slow, fast and stop, with other
geometry, with brakes and with the preamp, the output is within -90 dB of
upstream's `whirlProc` and `overdrive` at 48 kHz.

Different from the original:

- Geometry (radii, offsets, microphones) glides, which bends the pitch as
  moving a microphone would. Upstream fades to the dry sound, clears its
  delays and rebuilds its tables; here distances are worked out per sample.
- A change of filter type is a 20 ms crossfade, not a fade through the dry sound.
- Stereo in: the speaker hears the sum of both sides at half level, the dry
  sound of the mix stays stereo. Mix and output are new.
- One speed switch for both motors, and one for each that can follow it or
  not: the same nine combinations.
- The preamp's two bass feedbacks are one control, as in the organ
  ("character"), without its steps; its global feedback stops at 0.75, short of
  oscillating on its own; its settings are smoothed.
- Filter gains end at +18 dB, not +48.

Fixed: a filter frequency jumping down by more than 0.02 of the sample rate was
sent far below zero; a microphone angle under 180 degrees brought the horn's
microphones together at the back, by the plugin's own idea of where the front
is, and now does at the front.

Kept: the preamp does not really oversample (see `preamp.hpp`), and it changes
somewhat with the sample rate. The horn's comb filters are left out; upstream
has them switched off.

"Sharp Horn" is upstream's `whirl-sharp.cfg`, with a shelf of -48 dB where it
asks for -60, which upstream refuses. The other presets are this port's, set by
numbers and not by ear.

Build: `node tools/build.mjs rotary`.
