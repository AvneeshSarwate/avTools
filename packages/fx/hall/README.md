# Hall Reverb

Dragonfly Hall Reverb (Michael Willis, Rob van den Berg) in the browser: early
reflections, and a tail from freeverb3's zrev2 (Teru Kamogashira), a feedback
delay network of eight lines with separate decay times for lows, middle and
highs. GPL-3.0-or-later; freeverb3 is GPL-2.0-or-later.

Both reverbs share `../_dragonfly`: the delay lines (`freeverb/lines.hpp`), the
early reflections, the frame around them and the editor's code. The rest of
freeverb3 is compiled as it is from `../../upstream/dragonfly-reverb/common/freeverb`.

Different from the original:

- Moving Size, Predelay or Wander keeps the tail: the delay lines have room for the
  longest setting from the start, nothing is allocated, and each change fades
  from the old length to the new one in 1024 samples, one change after another.
  (It was a new, silent delay line at every step.)
- Levels, Send and Width are smoothed.
- Low cut at 0 no longer holds an offset for ever (it works at 0.5 Hz).
- A preset sets the four levels too, to 80, 10, 20 and 20 % (the original's
  presets hold these, but its window leaves the sliders alone).
- A picture calculated from the parameters takes the place of the spectrogram.

With fixed settings the wet sound was compared with the original code, compiled
natively, for all presets and twelve random settings: the
difference is at most -95 dB, and most are the same to the bit.
Not judged by ear.

The 25 presets and their banks are the original's.

Build: `node tools/build.mjs hall`.
