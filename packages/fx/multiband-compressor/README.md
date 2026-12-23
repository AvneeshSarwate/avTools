# Multiband Compressor

Multiband Ravager 0.14 (Joep Vanlier, "Saike", github.com/JoepVanlier/JSFX) in
the browser. Up to five bands, each brought up to one target level by an instant
upward compressor (and down to it, with "Both ways"), then pushed together into
a clipper. MIT.

Translated by hand from the JSFX, keeping its names. REAPER's script engine is
not here to run it in, so the two were not compared; that the bands add up to a
flat response was measured.

Different from the original:

- "Bidirectional" was a slider connected to nothing, beside a button that did
  work. There is one switch. It turns down by the ratio: the script turned down
  less the higher the ratio was.
- "Most boost" is new. The script brings anything up to the target, so silence
  with a trace of hiss gains over 200 dB; "no limit" is that.
- The attack was the logarithm of 0, which REAPER's engine stores as 0: an
  instant attack. That is what it is here.
- "Mix" is new. The output never passes +18 dB of full scale.
- Crossovers are in Hz and stay there at any sample rate; the ratio is the ratio
  itself, the release is in ms. Threshold ("Target") goes down to -40 dB.
- Crossovers, threshold and ratio are smoothed; the filters are cleared when the
  number of bands changes.
- The gate looks at both halves of the wave. Its speed is the script's at 48 kHz.
- No linear-phase FIR mode, no particles, no spectrum, and not the 5 samples of
  delay in front of everything, which changed nothing.
- The defaults are milder. "Ravager" is close to how the original starts; the
  other presets are this port's, set by measurement and not by ear.

Build: `node tools/build.mjs multiband-compressor`.
