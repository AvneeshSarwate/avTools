export const DEF = {
  name: "phaser",
  title: "Analog Phaser",
  credit: "after ChowPhaser, Jatin Chowdhury",
  license: "BSD-3-Clause",
  params: [
    { key: "rate", name: "Rate", min: 0, max: 16, def: 0.4, unit: "Hz", curve: 2 },
    { key: "fast", name: "×10", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "ten times the rate, up to 160 Hz, and a little less depth" },
    { key: "depth", name: "Depth", min: 0, max: 0.95, def: 0.7, unit: "%" },
    { key: "skew", name: "Skew", min: -3, max: 3, def: 0, help: "where the sweep spends its time: right of the middle low, left of it high" },
    { key: "feedback", name: "Feedback", min: 0, max: 0.95, def: 0.4, unit: "%", help: "deepens and widens the one broad notch of the feedback stage" },
    { key: "drive", name: "Drive", min: 0.1, max: 5, def: 1, curve: 2, help: "saturates the first state of the feedback filter" },
    { key: "dirt", name: "Dirt", min: 0.1, max: 5, def: 1, curve: 2, help: "saturates its second state" },
    { key: "thrash", name: "Thrash", min: 0.1, max: 5, def: 1, curve: 2, help: "saturates what is fed back" },
    { key: "stages", name: "Stages", min: 1, max: 50, def: 8, curve: 2.155, digits: 1, help: "all-pass stages; more make more notches" },
    { key: "modulation", name: "Modulation", min: -1, max: 1, def: 0.5, unit: "%", help: "how much goes through the stages; near 50 % the notches are deepest. In Mono, the sign picks the side that gets it" },
    { key: "stereo", name: "Channels", min: 0, max: 1, def: 1, choices: ["Mono", "Stereo"], help: "Stereo: a phaser for each side. Mono: the sum of both, with the modulated sound on one side and the feedback stage alone on the other" },
    { key: "offset", name: "Offset", min: 0, max: 180, def: 0, unit: "deg", help: "Stereo: how far the right sweep is behind the left" },
    { key: "ratio", name: "R rate", min: 0.5, max: 2, def: 1, unit: "x", curve: "log", help: "Stereo: speed of the right sweep against the left; at 1 they run together" },
    { key: "level", name: "Keep level", min: 0, max: 1, def: 1, choices: ["Off", "On"], help: "takes back the gain that feedback adds; off is the original, up to 26 dB louder" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "with the dry sound" },
    { key: "output", name: "Output", min: -30, max: 24, def: 0, unit: "dB" },
  ],
};

export const METERS = ["left", "right"];

// The original has none; these are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Slow Four", values: { rate: 0.15, depth: 0.85, stages: 4, feedback: 0.2 } },
  { name: "Wide Swirl", values: { rate: 0.3, depth: 0.8, stages: 6, feedback: 0.45, offset: 90 } },
  { name: "Drifting Sides", values: { rate: 0.22, depth: 0.75, stages: 10, feedback: 0.3, ratio: 1.3 } },
  { name: "Many Notches", values: { rate: 0.1, depth: 0.6, stages: 32, feedback: 0.3, offset: 40, output: 3 } },
  { name: "Hollow", values: { rate: 0.2, depth: 0.8, feedback: 0.92, modulation: 0.3, stages: 6, output: 11 } },
  { name: "Vibrato", values: { rate: 5, depth: 0.45, modulation: 1, stages: 12, feedback: 0 } },
  { name: "One to Two", values: { stereo: 0, rate: 0.5, depth: 0.8, modulation: 1, stages: 8, feedback: 0.3 } },
  { name: "Thrashed", values: { rate: 0.6, depth: 0.85, feedback: 0.8, drive: 4, dirt: 3, thrash: 4, output: 12 } },
  { name: "Growl", values: { rate: 4.5, fast: 1, depth: 0.7, stages: 14, feedback: 0.5, output: 3 } },
];
