export const DEF = {
  name: "tremolo",
  title: "Tremolo",
  credit: "transmogrifox, Andreas Degert (Guitarix)",
  license: "GPL-3.0-or-later",
  params: [
    { key: "shape", name: "Shape", min: 0, max: 2, def: 0, choices: ["Triangle", "Sine", "Square"], help: "what drives the lamp; the photocell rounds it and lags behind" },
    { key: "rate", name: "Rate", min: 0.1, max: 50, def: 5, unit: "Hz", curve: "log" },
    { key: "depth", name: "Depth", min: 0, max: 1, def: 0.5, unit: "%", help: "how far the lamp goes out; the photocell makes the last part count most" },
    { key: "phase", name: "Phase", min: 0, max: 180, def: 0, unit: "deg", help: "how far the right side runs from the left: 180° swings from side to side" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%" },
    { key: "output", name: "Output", min: -12, max: 12, def: 0, unit: "dB", help: "to make up for what the dips take away" },
  ],
};

export const METERS = ["left", "right", "phase"];

// The first is the original's default; the others are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Gentle Sine", values: { shape: 1, rate: 4.2, depth: 0.32, output: 2 } },
  { name: "Slow Swell", values: { shape: 1, rate: 0.7, depth: 0.85, output: 4 } },
  { name: "Deep Surf", values: { shape: 1, rate: 6.8, depth: 0.8, output: 5 } },
  { name: "Side to Side", values: { shape: 1, rate: 2.6, depth: 0.75, phase: 180, output: 4 } },
  { name: "Wide Drift", values: { shape: 0, rate: 1.3, depth: 0.5, phase: 90, output: 3 } },
  { name: "Chopper", values: { shape: 2, rate: 4, depth: 1, output: 4 } },
  { name: "Flutter", values: { shape: 0, rate: 13, depth: 0.6, output: 4 } },
  { name: "Buzz", values: { shape: 1, rate: 38, depth: 0.7, phase: 60, output: 5 } },
];
