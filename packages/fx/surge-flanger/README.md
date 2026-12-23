# Flanger

The flanger of Surge XT in the browser, by the Surge Synth Team: up to four
modulated combs on each side, tuned to a pitch and spaced in semitones, that
sound together or one after another. The code is
`include/sst/effects/Flanger.h` as it is. GPL-3.0-or-later.

Different from the original:

- a constant of 1e-18 is added to the input, which keeps the dying feedback
  out of denormals (Wasm cannot flush them);
- the width starts at its value after a reset (the original fades it in);
- tempo sync with a note division is a control of its own;
- Base Pitch is shown in Hz, not as a MIDI note.

Kept from it: "Noise" and "Sample & Hold" only ever raise the pitch of the
combs (their random numbers run from -1 to 0), and the two sides take their
own. The LFO is updated every 16 samples (Surge: 32).

The presets are Surge's.

Build: `node tools/build.mjs surge-flanger`. It
includes sst-basic-blocks, sst-filters, simde and fmt from
`../../upstream/lib`.
