export const DEF = {
  name: "juno-chorus",
  title: "Eighties Chorus",
  credit: "after the chorus of Ultramaster KR-106, Kayrock Screenprinting",
  license: "GPL-3.0-or-later",
  params: [
    { key: "mode", name: "Mode", min: 0, max: 3, def: 1, choices: ["Off", "I", "II", "I+II"], help: "I is slow and deep, II faster and a little shallower, I+II a fast shallow vibrato" },
    { key: "rate", name: "Rate", min: 0.25, max: 4, def: 1, unit: "x", curve: "log", help: "times the speed of the switch position" },
    { key: "depth", name: "Depth", min: 0, max: 1.5, def: 1, unit: "%", help: "of the sweep of the switch position" },
    { key: "drive", name: "Drive", min: 0, max: 100, def: 50, unit: "pct", help: "how early the delay chips saturate; 50 is the usual circuit" },
    { key: "noise", name: "Noise", min: 0, max: 4, def: 0, unit: "%", curve: 2, help: "hiss, 120 Hz hum and the tick at each turn of the sweep; 100 % is as measured on the hardware" },
    { key: "stereo", name: "Stereo dry", min: 0, max: 1, def: 1, choices: ["Off", "On"], help: "keeps the dry sound in stereo; off, both sides get the mono sum as in the original. The chorus itself is always fed in mono" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 0.5, unit: "%", help: "50 % is the original balance" },
    { key: "output", name: "Output", min: -24, max: 12, def: 0, unit: "dB" },
  ],
};

export const METERS = ["phase"];

// The switch positions, and this port's own.
export const PRESETS = [
  { name: "I", values: {} },
  { name: "II", values: { mode: 2 } },
  { name: "I+II", values: { mode: 3 } },
  { name: "I, Noisy Original", values: { noise: 1, stereo: 0 } },
  { name: "Slow Pad", values: { rate: 0.4, depth: 1.2, mix: 0.55 } },
  { name: "Light Widener", values: { mode: 2, rate: 0.5, depth: 0.5, mix: 0.25, output: 1.5 } },
  { name: "Rotor", values: { mode: 3, rate: 0.85, depth: 1.5 } },
  { name: "Warble, Wet Only", values: { mode: 2, rate: 1.6, depth: 0.7, mix: 1, output: 1 } },
  { name: "Driven", values: { drive: 100, depth: 1.15, noise: 0.5 } },
];
