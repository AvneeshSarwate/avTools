# Sources

Where each model's circuit, values and methods came from, so that anyone can
check why a recreation was built the way it was. For each source: what was
taken from it, and whether it was read directly during this work or is cited
through another source.

Manufacturer service documents are copyrighted and are used for reference
only: no schematic or text from them is reproduced here. Netlists in
`spice/` are our own transcriptions unless marked otherwise.

## Minimoog Model D, early oscillator board (`minimoog`)

| Source | What was taken | How it was read |
|---|---|---|
| Moog Music, *Minimoog Service Manual*. Scan: https://archive.org/details/moog_Moog_Minimoog_Service_Manual | Fig. 9-3 (oscillator board, serial numbers below 10175): the sawtooth amplifier (Q7 E402, Q4, Q9 / Q8, Q3; R46, R5 5.6K; R45 1.2K; R47 100; R48 12K; R49 1K; R36 2.7K; R15 2.2K; C3 100 pF; 10 pF etched; R24, R4, R25). Section 2.16: how the oscillator works. Specification: short-term stability better than 0.25 %. | Schematic read from the scan, enlarged five times; text from the scan's OCR |
| Thierry Fraudet, *mini-moop*, MIT licence. https://github.com/tfraudet/mini-moop | `tools/spice/board1-core.lib` (timing capacitor, reset transistor, Schmitt trigger), `board1-shapers.lib` (triangle and rectangle shapers), bipolar transistor cards in `models.lib`: used in `spice/` with its licence file. From its `tools/spice/README.md`: the converter's values (R20 1K tempco, R27 51.1K, R50 39K, the "-4 V" line, R42 160K, R79 1K), the assumed 4.7 ohm emitter resistance, and the regulator's output resistance in ngspice (0.06 to 0.08 mV per mA). | Files read directly |
| S. D'Angelo, L. Gabrielli, L. Turchet, "Fast approximation of the Lambert W function for virtual analog modelling", DAFx-19. https://iris.unitn.it/bitstream/11572/250641/4/DAFx2019_paper_5.pdf | Closed form of the transistor pair with series resistance through the Wright omega function (`src/expo.rs`). | Read directly |
| North Coast Synthesis, "Temperature compensation with NTC thermistors". https://northcoastsynthesis.com/news/temperature-compensation-with-ntc-thermistors | The 3350 ppm/K figure a tempco resistor has to cancel. | Read directly |
| A. Abidi, R. Meyer, "Noise in relaxation oscillators", IEEE JSSC, 1983. https://typeset.io/pdf/noise-in-relaxation-oscillators-1xwutgcouh.pdf | Order of magnitude of cycle-to-cycle jitter (a few to a few tens of parts per million), behind the default threshold noise. | Read directly |

Ours, not from a source: the E402 JFET card (typical data-sheet figures), the
timing capacitor's -120 ppm/K (typical polystyrene, from memory), every
thermal setting (warm-up rise, time constants, wander), and the supply
network behind the coupling model (1 uH harness, 1.5 ohm capacitor series
resistance). The coupling itself was measured in ngspice
(`spice/coupling.py`).

## Roland Juno-6 / Juno-60 ramp generator (`juno`)

| Source | What was taken | How it was read |
|---|---|---|
| Roland, *JU-6 Service Notes*, first edition (CPU board sheet dated May 10, 1982). Scan: https://el34world.com/charts/Schematics/files/Roland/Roland_juno_6_schematic.pdf | The ramp generator: R36 200K, C7 1 nF, TL082 integrator, reset transistor TR5 with R35 2.2K, differentiator C6 270 pF / R34 10K, base resistor R33 1K, clock taken straight from the 8253. The 12 V peak-to-peak ramp at TP3. | Schematic read from the scan at about five to eleven times its resolution |
| Thea Flowers, "The Design of the Roland Juno oscillators", CC BY-SA 4.0. https://blog.thea.codes/the-design-of-the-juno-dco/ | That TR5 is a 2SA1015; the master clock's 1 to 3.5 MHz range and its division by 8253 timers; the calculation that the reset lasts about 5.3 us and leaves about 9 %, which our fitted transistor storage figure was chosen to agree with. | Read directly |

Ours: both device models (a 2SA1015 card and a behavioural TL082, from
data-sheet figures), the clock's levels and edge time, the +/-15 V rails
(read only at thumbnail size), and the master clock's rest frequency.

## Roland TB-303 oscillator (`tb303`)

| Source | What was taken | How it was read |
|---|---|---|
| Limor Fried / Adafruit, *x0xb0x* (a TB-303 clone), permissive licence; KiCad conversion and netlist export at https://github.com/cozycactus/x0xb0x-hardware (`kicad-working/validation/vcf-simulation/fullchain-parts.json`) | Every value and connection of the core and the square shaper: C33 0.01 uF, latch Q27 (2SA733) / Q25 (2SC536), D25, clamp Q24 with R101 10K to 5.333 V, follower Q28 (2SK30A) with R105 10K, shaper Q8 with R35 100K, C10 0.01 uF, R34 10K, R36 10K, R45 22K, C11 1 uF. | Netlist read directly |
| Roland, TB-303 schematic. Scan: https://el34world.com/charts/Schematics/files/Roland/Roland_tb303.pdf | Cross-check of the above: same topology and values, Q28's O rank, the sawtooth sketched between 12 V and 5.5 V. | Read from the scan, enlarged five times |
| Richie Burnett, synth-diy list, August 2011. https://synth-diy.org/pipermail/synth-diy/2011-August/136153.html | That Q24 / Q25 / Q27 act as a thyristor that holds until its current falls. | Read directly |

Ours: all device cards (data-sheet figures; the storage time is a plain
small-signal value). The exponential converter is not modelled.

## Buchla 259 wavefolder (`westcoast`)

| Source | What was taken | How it was read |
|---|---|---|
| F. Esqueda, H. Pöntynen, V. Välimäki, J. D. Parker, "Virtual Analog Buchla 259 Wavefolder", DAFx-17. https://www.dafx17.eca.ed.ac.uk/papers/DAFx17_paper_82.pdf | The circuit (five folding cells and a direct path into two summing amplifiers), every value of its Table 1, the cells' +/-6 V supply, the idealised op-amp, equations 9 to 11 and 19 to 21, and the trapezoid-rule output filter. | Read directly; the table and figures also read as images |
| chowdsp_utils `WestCoastWavefolder` (GPLv3), https://github.com/Chowdhury-DSP/chowdsp_utils ; Surge `sst-waveshapers` `westCoastFoldADAA` (GPL-3.0-or-later), https://github.com/surge-synthesizer/sst-waveshapers | Nothing taken. Their constants were compared with the paper's and agree. | Files read directly |

The paper adapts its schematic from Andre Theelen's DIY version and cites
Aaron Lanterman's lectures for the analysis; neither was retrieved. The
oscillator feeding the folder is an ideal sine: the paper gives no circuit
for the 259's own.

## MSK 013 triangle core and sine shaper (`msk013`)

| Source | What was taken | How it was read |
|---|---|---|
| Matthew Skala, North Coast Synthesis MSK 013 "Middle Path VCO" design files, GNU GPL version 3. https://files.northcoastsynthesis.com/msk-013.zip | From `complexvco.kicad_sch`, checked net by net against `complexvco.kicad_pcb`: the triangle core (C19 1200 pF, R52 8.2K, R53 2.7K, R54 39K, R55 2.7K, R56 2.7K, LM13700 U12, LF353 U9) and the sine shaper (base chain R93 to R105 680 ohm, R106 to R115 100K, twelve 2N3904s in four collector groups with 18K loads, TL074 followers, 6 V across R122 22K for the shared current, output mixers 39K / 18K with 100 pF, zeners D9 / D10), and the soft-sync parts between the two oscillators (C16 6800 pF, R51 10K, D3). The transcriptions in `spice/msk013/` carry that licence. | Files read directly |
| The same author's manual for the module (in the same archive, `docs/`). | The circuit explanation, and the reference to the shaper's origin. | Read directly |
| Barrie Gilbert, US patent 4,475,169 (expired, per the manual). | The shaper's principle. | Cited through the manual; not opened |
| Texas Instruments data sheets for the LM13700, LF353 and TL07x; onsemi for the 2N3904 and 1N5231B. | Figures the device cards and stand-ins in `spice/msk013/models.lib` are set to (each is listed there). | Read directly |

Ours: every device card and IC stand-in; in particular how the TL074
followers behave at their limit and how fast the LM13700 acts as a
comparator, neither of which is on a data sheet. The exponential converter
is transcribed (`spice/msk013/expo.lib`) but not used by the model. For
sync, the other oscillator's square is stood in for by a +/-5.4 V source
slewing at 5 V/us (what this core's own square does), D3 is given our
1N4148 card, and two constants in `src/msk013/sync.rs` are fitted to the
ngspice runs; the rule for when the trigger lets go with the diode
conducting (its loop gain passing one) is our reading of the circuit.

## Filters (`filter`)

These are ports and textbook designs, not circuits solved here.

| Source | What was taken | How it was read |
|---|---|---|
| S. D'Angelo, V. Välimäki, "An improved virtual analog model of the Moog ladder filter", ICASSP 2013; reference implementation as `ImprovedModel.h` in D. Diakopoulos's MoogLadders, ISC licence. https://github.com/ddiakopoulos/MoogLadders | `filter::Ladder`: the update, ported line for line. | Code read directly; the paper not opened |
| Robin Schmidt, Open303, MIT licence: `rosic_TeeBeeFilter` (its `TB_303` mode, with coefficient fits credited there to "mystran" and "kunn" of the KVR forum) and `rosic_OnePoleFilter`. https://github.com/RobinSchmidt/Open303 | `filter::DiodeLadder`. | Code read directly |
| Eric Tarr, `korg35LPF` and `korg35HPF` in the Faust libraries' `vaeffects.lib`, STK-4.3 licence; after Will Pirkle's application notes on the Korg 35. https://github.com/grame-cncm/faustlibraries | `filter::Korg35`: the linear structure. | Faust code read directly; Pirkle's notes not opened |
| Andrew Simper (Cytomic), "Linear trapezoidal integrated SVF", 2013. https://cytomic.com/technical-papers/ | `filter::StateVariable`: the linear filter. | From memory of the paper; not re-opened |
| V. Zavalishin, "The Art of VA Filter Design" (Native Instruments, free PDF). | The way the nonlinear loops in `OtaCascade` and `StateVariable` are solved, and the pole-mixing table. | From memory of the book; not re-opened |

Ours: the ladder's tuning, the Korg 35's saturation, both nonlinearities of
the state-variable filter, all of `OtaCascade` (including how hard its
stages are driven and its bass make-up, which follow no one instrument),
the half-band filters in `filter::oversample`, and every level scaling.
`OtaCascade` owes nothing to the Ultramaster KR-106: when it was written,
only a header comment in the KR-106's filter describing the hardware's
resonance amplifier had been read. The KR-106's filter was read in full
afterwards, first to compare the two (`parity/`) and then to port it as
`JunoVcf`, below.

| Source | What was taken | How it was read |
|---|---|---|
| Ultramaster KR-106, `Source/DSP/KR106VCF.h`, GNU GPL version 3. https://github.com/kayrockscreenprinting/ultramaster_kr106 | `filter::JunoVcf`: the whole model, ported line for line, with its authors' fits to a Juno-6 and Juno-106 and its half-band resamplers (after Laurent de Soras's HIIR). That file is under the GPL. | Code read directly; checked bit for bit against the original built from source |

## Sync

None of the Minimoog, TB-303 or Juno has a sync input, and no published
modification was followed: how the pulse is wired in `spice/sync_resets.py`
and `spice/tb303/sync_resets.py` is ours, chosen as the plainest way to
fire each circuit's own reset, and the model's forced resets are calibrated
to ngspice runs with that wiring. The MSK 013's sync is the module's own
(see its section).

## Methods

| Source | Used for | How it was read |
|---|---|---|
| E. Brandt, "Hard sync without aliasing", ICMC 2001. https://www.cs.cmu.edu/~eli/papers/icmc01-hardsync.pdf | The idea of correcting each discontinuity with a band-limited residual. | Cited through later papers and code; not opened |
| F. Esqueda, S. Bilbao, V. Välimäki, "Aliasing reduction in clipped signals", IEEE TSP, 2016. https://www.pure.ed.ac.uk/ws/files/26997332/07499828.pdf | Band-limited corners (BLAMP): the integral of the kernel that `src/kernel.rs` tabulates. | Read directly |
| F. Esqueda, V. Välimäki, S. Bilbao, "Eliminating aliasing caused by discontinuities using integrals of the sinc function", ISMRA 2016. https://www.ness.music.ed.ac.uk/wp-content/uploads/2016/12/ISMRA2016-48-1.pdf | Residuals of any order as repeated integrals of one kernel. | Read directly |
| M. J. Olsen, K. J. Werner, F. G. Germain, "Network variable preserving step-size control in wave digital filters", DAFx-17. https://dafx17.eca.ed.ac.uk/papers/DAFx17_paper_74.pdf | Precedent for simulating a relaxation oscillator with fine steps only around the switching event and a correction placed at its exact time. | Read directly |
| ngspice 42. https://ngspice.sourceforge.io | Reference simulation of every circuit. | Run directly |

Kernel details that are ours: Kaiser-windowed sinc, half-width 32 samples,
tables read with cubic Hermite interpolation using each integral as the
next one's derivative.
