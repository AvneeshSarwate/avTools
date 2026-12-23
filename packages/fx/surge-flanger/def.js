export const DIVISIONS = ["8 bars", "4 bars", "2 bars", "1 bar", "1/2 dotted", "1/2", "1/2 triplet", "1/4 dotted", "1/4", "1/4 triplet", "1/8 dotted", "1/8", "1/8 triplet", "1/16", "1/16 triplet", "1/32"];

export const DEF = {
  name: "surge-flanger",
  title: "Flanger",
  credit: "Surge Synth Team (Surge XT)",
  license: "GPL-3.0-or-later",
  tempo: true,
  params: [
    { key: "mode", name: "Mode", min: 0, max: 3, def: 0, choices: ["Dry + Combs", "Combs Only", "Dry + Arp Combs", "Arp Combs Only"], help: "with or without the dry sound; Arp plays the four combs one after another, one per sweep" },
    { key: "wave", name: "Waveform", min: 0, max: 5, def: 0, choices: ["Sine", "Triangle", "Sawtooth", "Noise", "Sample & Hold", "Square"] },
    { key: "rate", name: "Rate", min: 2 ** -7, max: 512, def: 0.25, unit: "Hz", curve: "log" },
    { key: "sync", name: "Sync", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "the rate follows the tempo" },
    { key: "division", name: "Division", min: 0, max: 15, def: 3, choices: DIVISIONS, help: "how long one sweep takes when synced" },
    { key: "depth", name: "Depth", min: 0, max: 1, def: 1, unit: "%", help: "how far the combs' delays move; at 100 % they reach zero" },
    { key: "voices", name: "Count", min: 1, max: 4, def: 4, help: "combs on each side; the last one fades in (not in the Arp modes)" },
    { key: "basePitch", name: "Base Pitch", min: 440 * 2 ** (-69 / 12), max: 440 * 2 ** (58 / 12), def: 440 * 2 ** (-9 / 12), unit: "Hz", curve: "log", help: "what the first comb is tuned to: low for chorus, high for flanging" },
    { key: "spacing", name: "Spacing", min: 0, max: 12, def: 0, unit: "st", help: "how much higher each comb is than the one before" },
    { key: "feedback", name: "Feedback", min: 0, max: 1, def: 0, unit: "%" },
    { key: "damping", name: "HF Damping", min: 0, max: 1, def: 0.1, unit: "%", help: "how much is taken out of the feedback" },
    { key: "width", name: "Width", min: -24, max: 24, def: 0, unit: "dB", help: "level of the sides" },
    { key: "mix", name: "Mix", min: -1, max: 1, def: 0.8, unit: "%", help: "level of the combs; negative turns them upside down" },
  ],
};

// Where each comb is tuned (Hz), and its level.
const each = (name) => ["L1", "L2", "L3", "L4", "R1", "R2", "R3", "R4"].map((n) => name + n);
export const METERS = [...each("hz"), ...each("level")];

// Surge's own.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Big Chorus", values: { mode: 0, wave: 0, rate: 0.11182, depth: 1, voices: 4, basePitch: 43.654, spacing: 0, feedback: 0, damping: 0, width: 0, mix: 1 } },
  { name: "Fast", values: { mode: 0, wave: 0, rate: 0.39995, depth: 1, voices: 1, basePitch: 830.61, spacing: 0, feedback: 0, damping: 0.1, width: 0, mix: 0.8 } },
  { name: "Fat One", values: { mode: 0, wave: 0, rate: 1.1842, depth: 0.0089286, voices: 4, basePitch: 8.8443, spacing: 3.1929, feedback: 0.34464, damping: 0.2, width: 14.486, mix: 0.12143 } },
  { name: "Fatter", values: { mode: 0, wave: 0, rate: 0.79994, depth: 0.22, voices: 1.3268, basePitch: 90.545, spacing: 2.1429, feedback: 0.085714, damping: 0.1, width: 14.914, mix: 0.4 } },
  { name: "Slow Move", values: { mode: 0, wave: 1, rate: 0.12, depth: 0.70357, voices: 1.1982, basePitch: 261.63, spacing: 0, feedback: 0.5, damping: 0.1, width: 18, mix: 0.5 } },
  { name: "Warm", values: { mode: 0, wave: 0, rate: 0.20006, depth: 1, voices: 1.6429, basePitch: 261.63, spacing: 1.4357, feedback: 0.07, damping: 0.2, width: 12, mix: 0.59286 } },
  { name: "Wide", values: { mode: 2, wave: 1, rate: 0.32048, depth: 0.75357, voices: 2.1357, basePitch: 80.474, spacing: 12, feedback: 0.15536, damping: 0.1, width: 10.371, mix: 1 } },
];
