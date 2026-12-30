// Circuit Synth's patch for split-sweep: a drone that swells in and out.
import { circuitPatch } from "../../shared/instrument/circuitSynth";

export const defaultCircuitPatch = () => circuitPatch("Split Sweep", {
  "Volume": 0.55,
  // What the sketches hold them at whatever the patch says.
  "Voices": 16,
  "Overlap": 1,
  "Stereo Spread": 0,
  "Osc A Model": 1,
  "Osc A Level": 0.7,
  // An octave down: two in unison would beat, and the drone's level with them.
  "Osc B Model": 1,
  "Osc B Octave": -1,
  "Osc B Fine": 3,
  "Osc B Level": 0.35,
  "Filter 1 Type": 4,
  "Filter 1 Cutoff": 0.55,
  "Filter 1 Resonance": 0.1,
  "Env 2 > Filter 1 Cutoff": 0,
  // The fade: 1.5 s each way, as in the Six Sines patch. The envelope is
  // straight and also turns the amp up from next to nothing, so the level goes as its
  // square: a swell, where a straight fade would seem to be nearly all there
  // at once.
  "Amp Env Attack": 0.794,
  "Amp Env Sustain": 1,
  "Amp Env Release": 0.794,
  "Amp Env Slope": 1,
  "Amp 1 Level": 0.01,
  "Amp 2 Level": 0,
  "Amp Env > Amp 1 Level": 1,
  "Amp Env > Amp 2 Level": 1,
  // The sweep boost.
  "Macro 4 > Voice Level": 1,
  // Each region's pan.
  "Macro 5 > Amp 1 Pan": 1,
  "Macro 5 > Amp 2 Pan": 1,
});
