# Analog Phaser

[ChowPhaser](https://github.com/jatinchowdhury18/ChowPhaser) (Jatin Chowdhury)
in the browser, based very loosely on a German phaser of the 1970s: a feedback
stage with saturation in its filter, then 1 to 50 all-pass stages, both swept
by one LFO through a model of a photoresistor. BSD-3-Clause. The filters are
upstream's own files, compiled as they are; the small part of JUCE they need is
rewritten in `shim/`.

The original comes as two plugins, one for mono input and one for stereo; here
they are a switch. The stereo plugin has every control twice, left and right;
here the sides share them, and only the phase (offset) and the speed (R rate)
of the right sweep can differ.

Added: dry/wet mix; output; "Keep level", which takes back the up to 26 dB that
feedback adds (off is the original). The original starts with everything at
zero; here the defaults already phase. The LFO is a true sine, not JUCE's
approximation of one. The modulated side changes over smoothly in Mono.

In the picture the saturation is left out. The presets are this port's and were
not chosen by ear.

Build: `node tools/build.mjs phaser`.
