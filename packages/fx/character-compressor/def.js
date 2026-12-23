export const DEF = {
  name: "character-compressor",
  title: "Character Compressor",
  credit: "after Squeezer, Martin Zuther",
  license: "GPL-3.0-or-later",
  sidechain: true,
  params: [
    { key: "external", name: "External", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the sidechain input drives the compressor instead of the sound itself" },
    { key: "highpass", name: "Low cut", min: 20, max: 15000, def: 20, unit: "Hz", curve: "log", labels: { 20: "off" }, help: "what the detector hears loses its lows, so the bass does not pump the rest" },
    { key: "lowpass", name: "High cut", min: 20, max: 15000, def: 15000, unit: "Hz", curve: "log", labels: { 15000: "off" }, help: "what the detector hears loses its highs" },
    { key: "listen", name: "Listen", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "hear what the detector hears" },
    { key: "trim", name: "Drive", min: -18, max: 18, def: 0, unit: "dB", help: "gain into the detector only: more of it compresses more" },
    { key: "link", name: "Link", min: 0, max: 1, def: 1, unit: "%", help: "at 100 % both sides are turned down together; at 0 % each by itself" },
    { key: "design", name: "Design", min: 0, max: 1, def: 1, choices: ["Forward", "Back"], help: "what is measured: the input (precise), or the output (softer, less than the ratio says, and make-up drives it)" },
    { key: "detector", name: "Detector", min: 0, max: 1, def: 0, choices: ["Peak", "RMS"], help: "RMS averages over 30 ms" },
    { key: "curve", name: "Envelope", min: 0, max: 2, def: 2, choices: ["Linear", "Smooth", "Log"], help: "Linear releases at a steady 10 dB per release time; Smooth holds peaks and releases softly; Log goes fast at first" },
    { key: "stage", name: "Gain stage", min: 0, max: 1, def: 0, choices: ["Direct", "Optical"], help: "Optical adds the lag of a light cell: slow for small gain reduction, fast for deep, and it gives way under sudden peaks" },
    { key: "threshold", name: "Threshold", min: -68, max: -1, def: -20, unit: "dB" },
    { key: "ratio", name: "Ratio", min: 0.5, max: 20, def: 3, curve: "log", labels: { 1: "1 (off)" }, help: "dB in for each dB out, above the threshold; below 1 it makes loud louder (24 dB at most)" },
    { key: "knee", name: "Knee", min: 0, max: 48, def: 0, unit: "dB", help: "how wide the bend at the threshold is; 0 is a corner" },
    { key: "attack", name: "Attack", min: 0.02, max: 500, def: 10, unit: "ms", curve: "log" },
    { key: "release", name: "Release", min: 0, max: 8000, def: 175, unit: "ms", curve: 4 },
    { key: "makeup", name: "Make-up", min: -24, max: 24, def: 0, unit: "dB" },
    { key: "autoMakeup", name: "Auto", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "adds back half of what threshold, ratio and knee take from a full-scale sound" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%" },
  ],
};

// Levels and gain change in dB.
export const METERS = ["inL", "inR", "outL", "outR", "changeL", "changeR"];

// The original has none; these are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Soft Touch", values: { threshold: -30, ratio: 1.8, knee: 24, attack: 20, release: 300, curve: 1, makeup: 8.9 } },
  { name: "Optical Vocal", values: { stage: 1, threshold: -32, ratio: 4, knee: 12, attack: 5, release: 250, highpass: 100, makeup: 14.2 } },
  { name: "Optical Bass", values: { stage: 1, design: 0, detector: 1, threshold: -30, ratio: 5, attack: 15, release: 400, makeup: 10.6 } },
  { name: "Drum Snap", values: { design: 0, threshold: -26, ratio: 4, attack: 25, release: 90, curve: 0, makeup: 7.2 } },
  { name: "Fast Grab", values: { threshold: -34, ratio: 8, attack: 0.05, release: 60, makeup: 19.4 } },
  { name: "Bus Glue", values: { threshold: -28, ratio: 2.5, knee: 12, attack: 30, release: 180, highpass: 90, curve: 1, makeup: 10 } },
  { name: "Slow Rider", values: { detector: 1, threshold: -38, ratio: 2.5, knee: 24, attack: 200, release: 2000, makeup: 11.9 } },
  { name: "Lows Pump", values: { design: 0, threshold: -38, ratio: 10, attack: 1, release: 350, lowpass: 150, curve: 0, makeup: 21 } },
  { name: "Crushed, Half Dry", values: { design: 0, threshold: -36, ratio: 20, attack: 0.1, release: 50, makeup: 24, mix: 0.6 } },
  { name: "Ducker (sidechain)", values: { external: 1, design: 0, threshold: -36, ratio: 3, attack: 2, release: 250, curve: 1 } },
  { name: "Louder Peaks", values: { design: 0, threshold: -18, ratio: 0.67, knee: 12, attack: 2, release: 80, makeup: -2 } },
];
