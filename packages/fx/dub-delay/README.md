# Dub Delay

MDA DubDelay (Paul Kellett; LV2 port by David Robillard) in the browser: a
feedback delay whose loop is filtered and limited or clipped, so it can be
pushed past 100 % without running away. GPL-3.0-or-later.

Only the left input feeds the delay, as in the original; the dry signal stays
stereo.

Different from the original: the LFO runs at the speed it says whatever the
block size; the full 7.5 s are there at any sample rate; 0 dB of output passes
the dry signal at its own level (it was 6 dB up); mix and output are smoothed.
The presets are this port's.

Build: `node tools/build.mjs dub-delay`.
