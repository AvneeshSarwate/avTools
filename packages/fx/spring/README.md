# Spring Reverb

The spring reverb of Surge XT in the browser, by Jatin Chowdhury: a delay loop
through sixteen nested allpass stages that smear it into a spring's chirps,
with an echo network for the reflections. GPL-3.0-or-later.

`SpringReverbProc.*`, `ReflectionNetwork.h` and `SchroederAllpass.h` are
copies from `src/common/dsp/effects/chowdsp/spring_reverb`, changed; the
delays and filters they use are compiled from there as they are.

Different from the original:

- the delay lines are as long as the longest delay asked of them (about 1 MB
  in all at 48 kHz, where it was 290 MB);
- the random numbers (chaos, length of a knock) come from the host's seed;
- a constant of 1e-15 goes round the loop, to keep dying tails out of
  denormals, which Wasm cannot flush;
- a knock happens however short the press;
- the mix starts at its value after a reset (the original fades in from fully wet).

The presets are this port's, made from the numbers and not yet by ear.

Build: `node tools/build.mjs spring`. It
includes sst-basic-blocks and simde from `../../upstream/lib`.
