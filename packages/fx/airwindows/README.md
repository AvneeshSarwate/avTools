# Airwindows

44 insert effects by Chris Johnson (Airwindows) as one effect with a menu,
from Paul Walker's framework-free collection in this repository. MIT licence.

- Tape: ToTape9, ToTape6, TapeHack2, IronOxide5, Dubly3
- Saturation: Density3, Tube2, Spiral2, Weave, Mackity, Creature, Inflamer, SingleEndedTriode
- Distortion: Distortion, Hypersoft, HardVacuum, OneCornerClip
- Desk: ChannelX, BussColors4, Desk4, Focus
- Dynamics: Pressure6, ButterComp2, BeziComp, Pop3, Point, Gatelope
- EQ & Filter: SmoothEQ3, Parametric, ToneSlant, Air4, Capacitor2, YLowpass, DeBess, DubSub2
- Lo-Fi: DeRez5, Pockey2, DeBez, CrunchyGrooveWear, ToVinyl4
- Ambience: ClearCoat, VerbTiny, StarChild2, Melt

The host sees `algorithm`, `p1` to `p10` (0 to 1), `mix` and `output`; what
p1 to p10 are depends on the algorithm (`algorithms.js`). Choosing one in the
editor also sets its own values. Saved patches hold an algorithm by its place
in the list, so new ones go at the end.

## Different from the originals

The sound of each is that of the original's 32-bit version, sample for sample
or within 1e-7 of the peak (`test.mjs` compares them). Around it:

- a change of algorithm starts the new one afresh and crossfades over 10 ms;
- moving parameters glide over about 15 ms, in steps of 32 samples;
- one that runs off to infinity (Point can) is started again;
- `mix` and `output` are this port's. The delay of a few samples that some
  have is not reported, so a partial `mix` can comb.

Changes to the code, made by `generate/make.mjs`: `long double` is `double`;
two library calls in the dither are bit operations with the same results;
random numbers come from each instance's own seed; ButterComp2's noise is no
longer shared between instances.

Labels: shortened names are written out. ChannelX's five types, named after
hardware in the original, are Classic, Punchy, Open, Small and Budget here.
DeBess's Listen switch was labelled the wrong way round. Three defaults differ,
because the originals start silent, dry or loud: Density3 at Density 0 (was
-1), SingleEndedTriode at full wet (was dry), ToneSlant flat (was +6 dB).

The presets are this port's.

## Building

`node tools/build.mjs airwindows`. `dsp/`,
`algorithms.hpp`, `algorithms.js` and `help.js` are generated and committed.
To change the choice of algorithms edit `generate/algorithms.mjs`, then
`node generate/make.mjs`; `node test.mjs` checks them all after a build.
