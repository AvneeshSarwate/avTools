# Refinements that probably cannot be heard

Some of what is in the sync models was added to match ngspice more closely
and very likely makes no audible difference. It is listed here so nobody
mistakes it for something the sound depends on, and so it can be dropped
if these models are ported somewhere it would be a burden.

"Probably" because this is judged from the size of each effect. Nobody has
listened for them.

| Refinement | Where | Size of the effect | Why it probably cannot be heard |
|---|---|---|---|
| Minimoog: after a forced reset the ramp sets off 0.9 us later than after its own | `FORCED_HOLD_US` in `src/minimoog/osc.rs` | 1.6 mV on an 8 V sawtooth at 440 Hz (74 dB down); about 36 mV at 5 kHz | Far below the oscillator's own drift and noise |
| TB-303: a forced recharge stops short of the usual top | `src/tb303/sync_calib.rs`, used in `fire` in `src/tb303/osc.rs` | 20 to 110 mV on a 6 V sawtooth for resets from the lower two thirds of the ramp (1 to 2 % in level); up to 0.4 V only for resets from near the top | A level change of a percent or two on some cycles; where it is large, the slave has hardly begun its ramp and there is little waveform to change |
| MSK 013: the sync pulse reaches the trigger 0.55 us after the edge | `PULSE_LAG_US` in `src/msk013/sync.rs` | Moves turning points by about half a microsecond | Took the error against ngspice from about -30 dB to -40 dB; the behaviour was the same before |
| MSK 013: how stiffly the sync capacitor holds the trigger's output | `GIVE` in `src/msk013/sync.rs` | Moves the lower turning point by about 40 mV of 5 V | As above |

What does shape the sound, and is modelled: that sync and the
sub-oscillator exist at all, and that the MSK 013's sync is the module's
own soft sync and not a reset. With it connected and locked (slave tuned to
2 kHz, master at 1.7 kHz) the sine's second harmonic is 18 dB below its
fundamental and the third 29 dB, against better than 60 dB down running
free.

A ceiling on all of it: ngspice here runs on device cards and IC stand-ins
written from data sheets (see [CITATIONS.md](CITATIONS.md)). Agreeing with
it to -50 dB is not agreeing with an instrument to -50 dB, and two real
units differ by far more than any row above.
