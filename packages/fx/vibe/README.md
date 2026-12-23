# Vibe

The Vibe of Guitarix in the browser: a model of a photocell phase shifter. A
lamp swells with an LFO and lights four photocells, each tuning one stage of
unequal capacitors; lamp, cells and transistors are modelled with their lag and
curves. By Ryan Billing for Rakarrack, modified for Guitarix by Andreas Degert
(`trunk/src/plugins/vibe.cc`, `trunk/src/faust/vibe_lfo_sine.dsp`).
GPL-2.0-or-later; conveyed as GPL-3.0-or-later, like Guitarix as a whole.

This is the stereo version. For the mono one set Phase to 0.

Different from the original:

- The LFO's state belongs to the instance (it was shared by all of them), and
  new LFO settings are heard within 16 samples, not 256.
- The filters are retuned every 4 samples whatever the block size.
- Feedback, cross, pan, mix and output are smoothed. Output is new.
- Phase is in degrees, not in turns.

Kept as it was: the emitter's path through the network has the sample rate in
it twice, which makes it a plain gain at audible frequencies.

The response in the editor is computed from the circuit for small signals, with
the photocells' present resistance. The presets other than the default are this
port's and were not judged by ear.

Build: `node tools/build.mjs vibe`.
