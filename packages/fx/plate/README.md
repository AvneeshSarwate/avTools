# Plate

Plateau from Valley Audio's Rack modules (Dale Johnson) in the browser: a plate
reverb after Jon Dattorro's 1997 design, with a tank from tiny to huge, hold,
and a tuned mode that rings at a pitch. GPL-3.0-or-later.

As in the original, the reverb hears the sum of both inputs, input and output
stop at full scale (10 V there, 1.0 here), hold keeps adding what comes in, and
the tank is laid out for 44.1 kHz, so at 48 kHz it is 8 % shorter and its
modulation faster. Above 48 kHz it stays as at 48 kHz (the original kept
shrinking).

Different from the original:
- no CV inputs, no artwork; the filters, modulation and pre-delay are in Hz and
  ms as they are at 48 kHz. The filter knobs' ranges are the halves that did
  something, and Low cut turns the other way: up cuts more;
- tuned mode has its own Pitch in semitones (the original reuses Size), over the
  same five octaves;
- the input's -18 dB option is a Send from -18 to 0 dB;
- controls glide as knobs do in Rack; the switches (hold, tuned, diffuse input)
  glide too, where the original jumps.

Compared with the original's reverb core at 44.1 and 48 kHz, fixed settings, the
difference is 97 dB or more below the signal.

The presets, apart from Default, are this port's and were not made by ear.

Build: `node tools/build.mjs plate`.
