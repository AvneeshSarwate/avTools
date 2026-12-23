# Tremolo

The Tremolo of Guitarix in the browser: an LFO drives a model of a vactrol (a
lamp and a photocell in one), which follows it with its own lag and curve.
Model by transmogrifox, for Guitarix by Andreas Degert
(`trunk/src/faust/tremolo.dsp`). GPL-2.0-or-later; conveyed as
GPL-3.0-or-later, like Guitarix as a whole.

Different from the original:

- Stereo, with a phase between the sides (at 0 it is the original on both).
- The square wave can be reached: the original has it, but the range of its
  parameter stops at sine.
- The triangle has exactly the rate it says; it was rounded to whole samples,
  and each turn was a sample or two long.
- Depth, mix and output are smoothed. Output is new.
- After a reset the photocell starts settled, not dark.

The presets other than the default are this port's and were not judged by ear.

Build: `node tools/build.mjs tremolo`.
