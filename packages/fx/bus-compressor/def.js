export const DEF = {
  name: "bus-compressor",
  title: "Bus Compressor",
  credit: "after CTAGDRC, Phillip Lamp",
  license: "GPL-3.0-or-later",
  params: [
    { key: "input", name: "Input", min: -18, max: 18, def: 0, unit: "dB", help: "gain before the compressor (dry signal too)" },
    { key: "threshold", name: "Threshold", min: -60, max: 0, def: -10, unit: "dB" },
    { key: "ratio", name: "Ratio", min: 1, max: 24, def: 2, curve: 2, digits: 1, labels: { 24: "∞" }, help: "dB in for each dB out, above the threshold" },
    { key: "knee", name: "Knee", min: 0, max: 24, def: 6, unit: "dB", help: "how wide the bend at the threshold is; 0 is a corner" },
    { key: "attack", name: "Attack", min: 0, max: 100, def: 2, unit: "ms", curve: 2 },
    { key: "autoAttack", name: "Auto", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the attack follows how peaky the sound is: faster for drums, slower for pads. The knob rests." },
    { key: "release", name: "Release", min: 5, max: 1500, def: 140, unit: "ms", curve: 2.86 },
    { key: "autoRelease", name: "Auto", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the release follows how peaky the sound is: faster for drums, slower for pads. The knob rests." },
    { key: "lookahead", name: "Lookahead", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the gain comes down before a peak instead of on it; delays the sound by 5 ms" },
    { key: "makeup", name: "Make-up", min: -24, max: 24, def: 0, unit: "dB" },
    { key: "autoMakeup", name: "Auto", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "adds back the average gain reduction, on top of the make-up knob" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "how much of the compressed sound; the rest is the sound before compression" },
  ],
};

// Levels in dB; gain reduction in dB, 0 or below.
export const METERS = ["inL", "inR", "outL", "outR", "reduction"];

// The original has none; these are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Gentle Glue", values: { threshold: -24, ratio: 1.6, knee: 12, attack: 30, release: 250, makeup: 4 } },
  { name: "Follows the Sound", values: { threshold: -24, ratio: 2.5, knee: 8, autoAttack: 1, autoRelease: 1, makeup: 6.5 } },
  { name: "Drum Bus Punch", values: { threshold: -22, ratio: 4, knee: 4, attack: 28, release: 110, makeup: 5.5 } },
  { name: "Slow Leveller", values: { threshold: -30, ratio: 2.2, knee: 18, attack: 80, release: 900, makeup: 9 } },
  { name: "Bass Hold", values: { threshold: -26, ratio: 5, knee: 6, attack: 12, release: 180, makeup: 10.5 } },
  { name: "Parallel Crush", values: { threshold: -42, ratio: 10, knee: 6, attack: 1, release: 90, makeup: 22.5, mix: 0.35 } },
  { name: "Pumping", values: { threshold: -30, ratio: 8, knee: 3, attack: 2, release: 320, makeup: 17 } },
  { name: "Peak Limit", values: { threshold: -14, ratio: 24, knee: 0, attack: 0, release: 60, lookahead: 1, makeup: 5 } },
  { name: "Flattened", values: { threshold: -32, ratio: 24, knee: 0, attack: 0, release: 40, lookahead: 1, makeup: 22 } },
];
