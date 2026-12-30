// Circuit Synth's patch for slice-melody: a short, soft pluck that holds.
import { circuitPatch } from "../../shared/instrument/circuitSynth";

export const defaultCircuitPatch = () => circuitPatch("Slice Melody", {
  "Volume": 0.61,
  // What the sketches hold them at whatever the patch says.
  "Voices": 16,
  "Overlap": 1,
  // Slices are panned by the sketch (Spread).
  "Stereo Spread": 0,
  "Osc A Model": 1,
  "Osc A Level": 0.7,
  "Osc B Model": 1,
  // An octave down: two in unison would beat.
  "Osc B Octave": -1,
  "Osc B Fine": 3,
  "Osc B Level": 0.35,
  "Filter 1 Type": 4,
  "Filter 1 Cutoff": 0.45,
  "Filter 1 Resonance": 0.15,
  "Env 2 > Filter 1 Cutoff": 0.3,
  "Amp Env Attack": 0.2,
  "Amp Env Decay": 0.6,
  "Amp Env Sustain": 0.8,
  "Amp Env Release": 0.6,
  // Dragging a press right brightens it.
  "Macro 2 > Filter 1 Cutoff": 0.5,
  // A waiting drone's pulse.
  "Macro 4 > Voice Level": 1,
});
