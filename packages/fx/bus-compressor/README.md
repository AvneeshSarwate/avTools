# Bus Compressor

CTAGDRC (Phillip Lamp, github.com/p-hlp/CTAGDRC) in the browser: a clean
stereo-linked feed-forward compressor with a soft knee, attack and release that
can follow the sound by themselves, automatic make-up, lookahead and a dry/wet
mix. GPL-3.0-or-later. Design after Giannoulis, Massberg and Reiss; lookahead
after Daniel Rudrich.

Different from the original:

- The automatic attack, release and make-up worked once per host block, so they
  changed with the block size. They now behave as at blocks of 512 samples at
  48 kHz: the times are averages over the last 10.7 ms, renewed every 2.7 ms;
  the make-up follows with a time constant of 350 ms, without steps.
- Lookahead: each fall is faded in sample by sample, not block by block.
- The detector hears both halves of the right channel's wave (it took only the
  positive half, so the right side was often missed).
- With lookahead the gain and the sound are delayed equally (the sound was one
  sample early).
- A ratio at the far right is a true infinity:1, as its label says (it was 24:1).
- The crest factor's detectors start from the squared level (they started from
  the level itself, for the first 200 ms), and hold the times in silence.
- Input, make-up and mix are smoothed. Their ranges are smaller (18, 24 dB).
- No power switch; the host bypasses. Presets are this port's, set by
  measurement and not by ear.

Lookahead adds 5 ms of latency, which is reported.

Compared with the original's code on the same input (with the detector fix
put into it): equal to within rounding with the manual times; -65 dB apart with
lookahead; -35 to -52 dB with the automatic functions, whose timing is not tied
to blocks here.

Build: `node tools/build.mjs bus-compressor`.
