export const DIVISIONS = ["8 bars", "4 bars", "2 bars", "1 bar", "1/2 dotted", "1/2", "1/2 triplet", "1/4 dotted", "1/4", "1/4 triplet", "1/8 dotted", "1/8", "1/8 triplet", "1/16", "1/16 triplet", "1/32"];

export const DEF = {
  name: "surge-phaser",
  title: "Phaser",
  credit: "Surge Synth Team (Surge XT)",
  license: "GPL-3.0-or-later",
  tempo: true,
  params: [
    { key: "wave", name: "Waveform", min: 0, max: 6, def: 0, choices: ["Sine", "Triangle", "Ramp", "Saw", "Square", "Noise", "Sample & Hold"] },
    { key: "rate", name: "Rate", min: 2 ** -7, max: 512, def: 0.3, unit: "Hz", curve: "log" },
    { key: "sync", name: "Sync", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the rate follows the tempo" },
    { key: "division", name: "Division", min: 0, max: 15, def: 3, choices: DIVISIONS, help: "how long one sweep takes when synced" },
    { key: "hold", name: "Hold", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "stops the sweep; Position then sets where it stands" },
    { key: "position", name: "Position", min: 0, max: 1, def: 0, unit: "%", help: "where in the sweep it stands while held" },
    { key: "depth", name: "Depth", min: 0, max: 1, def: 0.5, unit: "%", help: "how far the sweep goes; the low stages move most" },
    { key: "stereo", name: "Stereo", min: 0, max: 1, def: 0, unit: "%", help: "how far the right side's sweep runs from the left's" },
    { key: "stages", name: "Count", min: 1, max: 16, def: 4, step: 1, help: "filter stages, each worth a notch; a single one has a fixed place and a wide sweep" },
    { key: "center", name: "Center", min: -1, max: 1, def: 0, unit: "%", help: "moves all the stages, two octaves either way" },
    { key: "spread", name: "Spread", min: 0, max: 1, def: 0, unit: "%", help: "pulls the stages apart, upwards (not with a single stage)" },
    { key: "sharpness", name: "Sharpness", min: -1, max: 1, def: 0, unit: "%", help: "narrow or wide stages" },
    { key: "feedback", name: "Feedback", min: -1, max: 1, def: 0, unit: "%", help: "turns the space between the notches into peaks; negative puts them elsewhere" },
    { key: "toneOn", name: "Filter", min: 0, max: 1, def: 1, choices: ["Off", "On"], help: "the tone filter; even at 0 it takes the wet sound down above 5 kHz" },
    { key: "tone", name: "Tone", min: -1, max: 1, def: 0, unit: "%", help: "wet sound only: darker to the left, thinner to the right" },
    { key: "width", name: "Width", min: -24, max: 24, def: 0, unit: "dB", help: "level of the wet sound's sides" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 0.5, unit: "%", help: "notches are deepest at 50 %" },
  ],
};

export const METERS = ["left", "right"];

// Surge's own, as it loads them now: they date from before the choice of
// waveform and the tone filter, so triangle and off.
const old = { wave: 1, toneOn: 0 };
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Aliens", values: { ...old, rate: 0.20956, center: -0.010714, feedback: -0.9, sharpness: 0.8, depth: 0.78571, stereo: 0.74286, mix: 0.35, width: 14.829, stages: 6, spread: 0.86607 } },
  { name: "Decent", values: { ...old, rate: 0.30614, center: 1, feedback: 0.50357, sharpness: 0, depth: 1, stereo: 0.5, mix: 0.25, width: 0, stages: 1, spread: 0.61607 } },
  { name: "Max Stereo", values: { ...old, rate: 0.48, center: 0, feedback: -0.48929, sharpness: 0.0035714, depth: 1, stereo: 1, mix: 0.5, width: 6, stages: 4, spread: 1 } },
  { name: "Narrow And Sweet", values: { ...old, rate: 0.31017, center: 0, feedback: 0, sharpness: 0, depth: 0.25, stereo: 0.8, mix: 0.6, width: -4, stages: 4, spread: 0.8 } },
  { name: "Soft Spread", values: { ...old, rate: 0.60016, center: 0, feedback: 0, sharpness: 0.25, depth: 1, stereo: 1, mix: 0.5, width: 2, stages: 1, spread: 0.8 } },
  { name: "Stereo Phaser", values: { ...old, rate: 0.39164, center: 0, feedback: -0.625, sharpness: 0.28393, depth: 0.81786, stereo: 0.74732, mix: 0.49375 } },
  { name: "Stereo Wide", values: { ...old, rate: 0.22226, center: 0, feedback: 0, sharpness: 0, depth: 0.25, stereo: 0.8, mix: 0.7, width: 12, stages: 4, spread: 0.8 } },
  { name: "Sweetspot", values: { ...old, rate: 0.31017, center: 0, feedback: 0, sharpness: 0, depth: 0.25, stereo: 0.8, mix: 0.3, width: 6, stages: 4, spread: 0.8 } },
  { name: "Talky", values: { ...old, rate: 0.25025, center: 0.057143, feedback: 0.85893, sharpness: -0.40179, depth: 0.71875, stereo: 0.58661, mix: 0.69464 } },
];
