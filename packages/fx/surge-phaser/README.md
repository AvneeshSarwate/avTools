# Phaser

The phaser of Surge XT in the browser, by the Surge Synth Team: up to sixteen
second-order allpass stages that can be spread over the spectrum, feedback
either way, seven sweep shapes. The code is `include/sst/effects/Phaser.h` as it is. GPL-3.0-or-later.

Different from the original, none of it meant to be heard:

- the filters of all sixteen stages are allocated at the start, not when the
  count first rises;
- tails and settled filter coefficients below 1e-20 are set to zero, since
  Wasm cannot flush denormals;
- mix and width start at their values after a reset (the original fades in
  from fully wet).

The "extras" of the original's parameters are controls of their own: tempo
sync with a note division, switching off the LFO (Hold, where Position is
what the rate knob then does), and switching off the tone filter. The LFO is
updated every 128 samples, blocks being 16 samples (Surge: 256 and 32).

A count of 1 is what Surge labels "Legacy (4 stages)"; its code runs one stage
there, and so does this.

The presets are Surge's, as it converts them when loading (triangle, tone
filter off). "Stereo Phaser" and "Talky" were saved before Count, Width and
Spread existed; they get 4, 0 dB and 0, which is Surge's rule for such patches,
not necessarily how they first sounded.

Build: `node tools/build.mjs surge-phaser`. It
includes sst-basic-blocks, sst-filters, simde and fmt from
`../../upstream/lib`.

The default patch moves: Depth is 50 % and Rate 0.3 Hz (0 and 1 Hz in Surge).
