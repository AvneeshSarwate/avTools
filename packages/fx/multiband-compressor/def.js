const bands = (make) => [1, 2, 3, 4, 5].map(make);
const onOff = { min: 0, max: 1, choices: ["Off", "On"] };

export const DEF = {
  name: "multiband-compressor",
  title: "Multiband Compressor",
  credit: "after Multiband Ravager, Joep Vanlier (Saike)",
  license: "MIT",
  params: [
    { key: "bands", name: "Bands", min: 1, max: 5, def: 3, step: 1 },
    ...[120, 1340, 5400, 11000].map((def, i) => ({ key: `freq${i + 1}`, name: `Crossover ${i + 1}`, min: 20, max: 20000, def, unit: "Hz", curve: "log" })),
    ...bands((b) => ({ key: `drive${b}`, name: `Drive ${b}`, min: -40, max: 60, def: 0, unit: "dB", help: "the band's level after its compressor, into the output limiting" })),
    ...bands((b) => ({ key: `mute${b}`, name: `Mute ${b}`, def: 0, ...onOff, help: "mute the band" })),
    ...bands((b) => ({ key: `solo${b}`, name: `Solo ${b}`, def: 0, ...onOff, help: "hear only this band (and others soloed)" })),
    ...bands((b) => ({ key: `bypass${b}`, name: `Bypass ${b}`, def: 0, ...onOff, help: "pass the band by its compressor" })),
    { key: "threshold", name: "Target", min: -40, max: 20, def: -6, unit: "dB", help: "the level each band is brought up to" },
    { key: "ratio", name: "Ratio", min: 1, max: 54.6, def: 4, curve: "log", help: "how firmly: at 10, a band 10 dB below the target ends 1 dB below it" },
    { key: "release", name: "Release", min: 5, max: 400, def: 125, unit: "ms", curve: "log", help: "how fast the gain comes up when the sound falls; it goes down at once" },
    { key: "maxBoost", name: "Most boost", min: 0, max: 120, def: 24, unit: "dB", digits: 0, labels: { 120: "no limit" }, help: "the most a band is turned up; without a limit, the faintest hiss is brought up to the target" },
    { key: "bidirectional", name: "Both ways", def: 0, ...onOff, help: "also turn down what is above the target" },
    { key: "coupled", name: "Link L/R", def: 1, ...onOff, help: "one gain for both sides" },
    { key: "input", name: "Input", min: -32, max: 32, def: 0, unit: "dB" },
    { key: "distortion", name: "Push", min: -32, max: 32, def: -8, unit: "dB", help: "gain into the clipper" },
    { key: "limit", name: "Clipper", min: 0, max: 3, def: 2, choices: ["None", "Hard", "Soft", "Hard, clean"], help: "what happens to peaks; the clean one has less aliasing and may overshoot a little" },
    { key: "output", name: "Output", min: -32, max: 32, def: 0, unit: "dB" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "the dry sound is taken after the crossovers, so the two stay in phase" },
    { key: "gate", name: "Gate", min: -120, max: 0, def: -120, unit: "dB", digits: 0, labels: { [-120]: "off" }, help: "silences the output when the input is below this" },
    { key: "dcFilter", name: "DC filter", def: 1, ...onOff, help: "steep low cut at 20 Hz" },
  ],
};

// Levels and gain changes in dB (above 0: turned up).
export const METERS = [...bands((b) => `level${b}`), ...bands((b) => `change${b}`), "inL", "inR", "outL", "outR"];

// The original has none; "Ravager" is close to how it starts, the rest are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Gentle Lift", values: { threshold: -14, ratio: 1.6, maxBoost: 9, release: 250, output: 7.2 } },
  { name: "Even Out", values: { threshold: -20, ratio: 2.5, maxBoost: 12, bidirectional: 1, release: 180, output: 10.6 } },
  { name: "Tame Peaks", values: { bands: 4, freq1: 120, freq2: 800, freq3: 4500, threshold: -26, ratio: 4, maxBoost: 0, bidirectional: 1, release: 160, output: 15.4 } },
  { name: "Air and Detail", values: { bands: 4, freq1: 150, freq2: 1200, freq3: 6000, threshold: -24, ratio: 3, maxBoost: 15, bypass1: 1, bypass2: 1, drive4: 2, output: 7 } },
  { name: "Loud Drums", values: { freq1: 110, freq2: 2500, threshold: -10, ratio: 6, maxBoost: 20, release: 60, bidirectional: 1, output: 2.6 } },
  { name: "Both Ways, Hard", values: { freq1: 88, freq2: 2500, threshold: -18, ratio: 20, maxBoost: 36, bidirectional: 1, release: 90, drive1: 3, drive3: 3, output: 7 } },
  { name: "Half and Half", values: { freq1: 88, freq2: 2500, threshold: -10, ratio: 12, maxBoost: 36, bidirectional: 1, release: 100, mix: 0.4, output: 3 } },
  { name: "Doom Guitar", values: { bands: 4, freq1: 90, freq2: 700, freq3: 3500, threshold: 0, ratio: 30, maxBoost: 48, release: 60, distortion: 6, limit: 1, drive4: -6, gate: -60, output: -14 } },
  { name: "Ravager", values: { bands: 2, freq1: 81, threshold: 0, ratio: 54.6, release: 125, maxBoost: 60, distortion: -8, limit: 0, output: -8 } },
];
