# Character Compressor

Squeezer (Martin Zuther, github.com/mzuther/Squeezer) in the browser, always in
stereo: a compressor whose colour comes from its parts. It measures its input or
its own output, by peak or RMS, with three kinds of envelope and an optional
optical gain stage; it takes a sidechain, filters what it hears, and can expand
upward. GPL-3.0-or-later.

The side chain, gain stages and filters are the original's files, compiled as
they are; only the loop around them is rewritten. On the same input it gives the
same samples as the original (eight settings compared, limits below apart). Its
quirks are kept: the optical stage moves twice per sample, so it is twice as fast
as its table says; and with the external input the "Back" design hears the
sidechain turned down by the gain reduction less the automatic make-up, whether
or not that is on.

Different from the original:

- Levels are dB below full scale (the original's 0 dB is 20 dB lower).
- The default threshold is -20 dBFS, not -32.
- The gain stage called "FET" there passes the gain on unchanged; it is
  "Direct" here.
- The ratio goes down to 0.5, not 0.1, and expansion adds 24 dB at most: in the
  "Back" design it could grow without end.
- The knee can be anything from 0 to 48 dB, not only 0, 24 and 48.
- Threshold, drive, make-up and mix are smoothed; make-up goes to 24 dB, not 36.
- "Drive" is the original's input trim. No dither and no bypass switch.
- Presets are this port's, set by measurement and not by ear. The ducker needs
  something connected to the sidechain; without that it compresses by itself.

Build: `node tools/build.mjs character-compressor`.
