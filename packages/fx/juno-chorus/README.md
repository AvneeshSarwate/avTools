# Eighties Chorus

The bucket-brigade chorus of [Ultramaster KR-106](https://github.com/kayrockscreenprinting/ultramaster_kr106)
in the browser: two delay lines swept in opposite directions by one LFO, with
the measured gains, filters, saturation and noise of the hardware. The model is
upstream's `Source/DSP/KR106Chorus.h`, compiled as it is. GPL-3.0; authors in
`../../upstream/kr106/AUTHORS`.

With a mono input, noise at 100 % and everything else at its default it is the
original (apart from the fix below). Like the original it is about 4 dB louder
than the dry sound.

Added: rate and depth relative to the switch position; dry/wet mix (50 % is the
original balance); output; a stereo dry path (on by default, off gives the
original's mono sum); one noise control, at 0 by default, for the hiss, hum and
ticks that upstream has always on. The hum is that of 60 Hz mains.

Fixed: upstream starts the noise of both channels from the same seed, so the
hiss sat in the middle; here each channel, and each instance, has its own.

The first three presets are the switch positions; the others are this port's
and were not chosen by ear.

Build: `node tools/build.mjs juno-chorus`.
