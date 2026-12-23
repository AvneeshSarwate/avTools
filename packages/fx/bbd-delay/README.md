# Bucket Brigade Delay

A delay on modelled bucket brigade chips, 20 to 1200 ms, with a compander, a
saturating loop, clock wobble, tempo sync and ping-pong. New for the browser;
MIT.

A line of N stages holds N / 2 samples, moved on by a clock of N / (2 x time).
The filters around the chip follow the clock, so long times and few stages are
dark. Times glide by moving the clock, which bends the pitch of what is in the
line; changing the number of stages keeps the sound too.

From `../../upstream/ensemble-chorus/sources/core/bbd.cc` (Jean-Pierre Cimalando, Colin Raffel): the
curve of the chip's output and the averaging time of the compander. Not from
it:

- That file samples the sound at the clock's ticks by linear interpolation and
  cannot clock faster than the sample rate. Here both filters are worked out at
  the moment of each tick, after Holters and Parker, "A Combined Model for a
  Bucket Brigade Device and its Input and Output Filters" (DAFx 2018).
- Its output filter has a peak of 13 dB near 2 kHz, at which a loop would howl.
  Both filters here are fifth order Butterworth ones.
- The compander has a limit of 30 dB, so silence is not blown up.

Where the clock would pass 100 kHz (short times with many stages) the line has
half the cells and half the clock; the filters stop at 15 kHz there anyway.

The presets are this port's, not judged by ear.

Build: `node tools/build.mjs bbd-delay`.
