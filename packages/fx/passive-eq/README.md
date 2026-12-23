# Passive EQ

[EQP-WDF-1A](https://github.com/ABSounds/EQP-WDF-1A) (Alberto Barrera) in the
browser: the equaliser network of a classic passive tube equaliser as wave
digital filters, with the component values upstream fitted to the hardware.
GPL-3.0; `chowdsp_wdf` by Jatin Chowdhury is BSD-3-Clause. Only the network is
modelled, as upstream: no tubes or transformers, so it adds no distortion.

Low boost and low cut do not cancel, as they turn over at different
frequencies: both together lift the bass and dip the low mids. The pad between
the two knobs moves both; the picture shows each alone, dashed.

Fixed: the original starts with 20 Hz components in the low band when it is set
to 60 Hz.

Different: all controls glide, the frequency switches too; the 2x oversampling
(always on, the original's default) uses this port's half-band filter, 55
samples late; no bypass and no choice of oversampling. The curve in the editor
is calculated from the circuit, as the effect has it at 48 kHz.

The presets are this port's and were not chosen by ear.

Build: `node tools/build.mjs passive-eq`.
