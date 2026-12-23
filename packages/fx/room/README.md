# Room Reverb

Dragonfly Room Reverb (Michael Willis) in the browser: early reflections, and a
tail from freeverb3's progenitor2 (Teru Kamogashira), a figure-of-eight tank of
nested allpasses after David Griesinger and Jon Dattorro.
GPL-3.0-or-later; freeverb3 is GPL-2.0-or-later.

A short Decay does not shorten everything: the allpasses ring on for about 0.5 s
per 10 m of Size, as in the original. The picture includes this.

Both reverbs share `../_dragonfly`: the delay lines (`freeverb/lines.hpp`), the
early reflections, the frame around them and the editor's code. The rest of
freeverb3 is compiled as it is from `../../upstream/dragonfly-reverb/common/freeverb`.

Different from the original:

- Moving Size, Predelay keeps the tail: the delay lines have room for the
  longest setting from the start, nothing is allocated, and each change fades
  from the old length to the new one in 1024 samples, one change after another.
  (It was a new, silent delay line at every step.)
- Levels, Send and Width are smoothed.
- Low cut at 0 no longer holds an offset for ever (it works at 0.5 Hz).
- Low boost is held where it would keep the lows up for more than 30 s. At a
  size of 8 m and a decay near 2 s they grew for ever.
- The early reflections' fixed 4 Hz high-pass is at 4 Hz at every sample rate
  (it was calculated for 48 kHz).
- A preset sets the four levels too, to 80, 10, 20 and 20 % (the original's
  presets hold these, but its window leaves the sliders alone).
- A picture calculated from the parameters takes the place of the spectrogram.

With fixed settings the wet sound was compared with the original code, compiled
natively, for all presets and twelve random settings: the
difference is at most -95 dB at 48 kHz. At other rates the high-pass above makes
a small one.
Not judged by ear.

The 25 presets and their banks are the original's.

Build: `node tools/build.mjs room`.
