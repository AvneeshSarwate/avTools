export const DEF = {
  name: "vibe",
  title: "Vibe",
  credit: "Ryan Billing, Andreas Degert (Rakarrack, Guitarix)",
  license: "GPL-3.0-or-later",
  params: [
    { key: "rate", name: "Rate", min: 0.1, max: 10, def: 4.4, unit: "Hz", curve: "log" },
    { key: "width", name: "Width", min: 0, max: 1, def: 0.5, unit: "%", help: "how much the lamp swells; past about 90 % it stays full on for part of the turn" },
    { key: "depth", name: "Depth", min: 0, max: 1, def: 0.37, unit: "%", help: "how dark the lamp rests: more lets the sweep reach further down" },
    { key: "feedback", name: "Feedback", min: -1, max: 1, def: -0.6, unit: "%", help: "from the last stage back to the first: sharper, more vocal peaks" },
    { key: "phase", name: "Phase", min: -180, max: 180, def: 39.6, unit: "deg", help: "how far the right lamp runs from the left one" },
    { key: "cross", name: "Cross", min: -1, max: 1, def: 0, unit: "%", help: "mixes each side's effect into the other; at either end they are swapped, to the left also inverted" },
    { key: "pan", name: "Pan", min: -1, max: 1, def: 0, unit: "%", help: "the effect's place, left or right; the dry signal stays" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "100 % is the shifted signal alone (vibrato and moving colour); 50 % has as much dry, for the deepest notches" },
    { key: "output", name: "Output", min: -18, max: 12, def: 0, unit: "dB" },
  ],
};

export const METERS = ["lampLeft", "lampRight", "cellLeft", "cellRight"];

// The first is the original's default; the others are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Slow Chorus", values: { rate: 0.9, width: 0.62, depth: 0.45, feedback: -0.35, phase: 60, mix: 0.6, output: -2 } },
  { name: "Fast Throb", values: { rate: 6.2, width: 0.72, depth: 0.55, feedback: -0.6, phase: 25, mix: 0.75 } },
  { name: "Mono Throb", values: { rate: 3.1, width: 0.7, depth: 0.5, feedback: -0.5, phase: 0, mix: 0.7 } },
  { name: "Wide Swirl", values: { rate: 1.6, width: 0.7, depth: 0.5, feedback: -0.45, phase: 180, mix: 0.65, output: -1 } },
  { name: "Vibrato Only", values: { rate: 5.4, width: 0.55, depth: 0.3, feedback: 0, phase: 0, mix: 1 } },
  { name: "Deep Notches", values: { rate: 0.35, width: 0.85, depth: 0.8, feedback: 0.5, phase: 45, mix: 0.5, output: -2 } },
  { name: "Slow Vowels", values: { rate: 0.22, width: 0.8, depth: 0.6, feedback: -0.92, phase: 90, mix: 0.85, output: -3 } },
  { name: "Half Lit", values: { rate: 2.2, width: 0.3, depth: 0.12, feedback: -0.7, phase: 40, cross: 0.3, mix: 0.6, output: -2 } },
];
