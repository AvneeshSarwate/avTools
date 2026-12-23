# Ensemble Chorus

JPC Ensemble Chorus (Jean Pierre Cimalando) in the browser: a string ensemble
chorus of three to six bucket brigade delay lines, each moved by a slow and a
fast oscillator at its own phase. The lines model the chip, its filters and its
compander, after Raffel and Smith (2010). Boost Software License 1.0; the delay
line is MIT.

The sound code is that of `sources/core`, with the libraries it used
(DSPFilters, gsl-lite, jsl, Boost, pugixml) replaced by a few lines.
With the default settings it gives what the original core gives, to about 45 dB
below the signal, once past the first sound after silence. (The original was
built with stand-ins for the DSPFilters classes, which were not at hand.)

Fixed:

- Stages: the control passed the number of the line where the number of stages
  belonged, so every line had 512 cells whatever was chosen, and only at 1024
  was the delay what it should be. A line of N stages now has N / 2 cells, as
  the clock is computed for; that leaves the default as it was.
- After digital silence the compressor had no limit and the first sound came
  out as a bang (a peak of 86 for a normal signal). It is limited.
- With 8192 stages the delay control ran backwards.

Different:

- Rates are in Hz and levels in dB; no bypass (that is the host's).
- Delay, levels, routing, depth and filters are smoothed, and a change of
  stages ducks the wet sound for a few ms.
- Each voice keeps its own line when others are switched on or off.
- Filter cutoffs start at 100 or 200 Hz, not at 0.

The jitter of the original's clock (each tick is placed in the sample the wrong
way round) is kept: it is part of the sound. The original has no presets but
its default; the others are this port's, not judged by ear.

Build: `node tools/build.mjs ensemble`.
