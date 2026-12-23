# Tape

CHOW Tape Model (Jatin Chowdhury; https://github.com/jatinchowdhury18/AnalogTapeModel)
in the browser: input filters, mid/side, tone, compression, the magnetic
hysteresis of a tape machine, chewed and degraded tape, wow and flutter, and
the losses of the playback head. GPL-3.0. The pieces of JUCE and chowdsp_utils
it needs are rewritten in `blocks.hpp`, with their notices.

`make-data.py` makes `presets.js` (the original's 95, by author) and
`stn_weights.inc` (the 231 small nets of the STN solver) from the original's
files.

All of it is there except mix groups, the linear-phase and 16x oversampling,
the separate oversampling for offline rendering, and setting the wow and
flutter rates from tempo or tape speed.

## Different from the original

Fixed:

- The loss filter added each new set of coefficients to a fraction of the last one.
- At rates such as 48 kHz it reported half a sample more delay than it has.
- The solvers are caught when they run away downwards, not only upwards.
- Presets from before version 2.11 give the mix as 0 to 100, which the current
  plugin plays as 100 % wet; and six from before chew and degrade had switches
  leave them off. Here they sound as they were made.

Not dependent on the block size any more: wow drift picks a new rate every 512
samples, chew and degrade keep to steps of 64 and 2048, and switches,
levels and the mix fade over 512.

Smoother: the filters' frequencies, "undo" and "put back", the dry signal's
delay; changing the oversampling, or to or from V1, dips for a few
milliseconds. While wow and flutter are off, their delay line hears the sound
instead of silence, so they come in without a gap.

Other: the V1 solver has no bias oscillator, because the original's always
gives 0; both sides of wow and flutter come from one calculation, as they
always were the same; the state is in double precision; rates are in Hz and
the tone in dB; the nominal tape speed is the 15 ips of the Default preset.
Loading a preset sets the oversampling to 2x (the original leaves it alone).

Presets named after products have other names here.

The loop shown is the model itself, run on a slow sine; the loss curve is the
one its filter is designed from, which the filter follows only roughly below
some 700 Hz.

Build: `node tools/build.mjs tape`.
