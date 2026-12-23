# Cloud Reverb

Cloud Seed's reverb (Ghost Note Audio, MIT) in the browser: pre-delay, up to
256 taps, up to 12 early allpass stages, then up to 12 modulated delay lines a
side, each with up to 8 allpass stages and an equaliser in its loop. Good for
large, slow, unreal spaces, and small ones too. MIT.

This is not Ghost Note Audio's product; the editor and all presets but Dark
Plate are this port's (and were not made by ear).

All 45 parameters are here, in units, with the ranges of the original. The
random series are the same, so a seed gives the same arrangement. As in the
original, To mono mixes the dry sound too.

Different from the original:
- the late lines' feedback came back one host block late, so the tail depended
  on the block size; here it is always 512 samples at 48 kHz (10.7 ms);
- about 12 MB for an instance at 48 kHz, not 67: the buffers are as long as the
  parameters can ask for;
- early drift below 0.5 ms works (it was switched off);
- the two cut filters let go of silence whatever its sign; they stuck when the
  last sample was negative;
- changes are crossfaded or glide; what is switched off is emptied, so old
  sound does not come back with it;
- Width is the original's cross seed the other way up; its Low Cut and High Cut
  labels were swapped.

Compared with the original in blocks of 512 at 48 kHz, fixed settings, noise in:
the difference is 87 dB or more below the sound while it plays and 70 dB in the
dying tail (56 and 48 dB with Smooth off, where rounding decides which sample is
read). That was with the drifts started at the same phase.

Build: `node tools/build.mjs cloud-reverb`.
