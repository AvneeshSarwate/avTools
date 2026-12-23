export const DEF = {
  name: "spring",
  title: "Spring Reverb",
  credit: "Jatin Chowdhury, Surge Synth Team (Surge XT)",
  license: "GPL-3.0-or-later",
  params: [
    { key: "size", name: "Size", min: 0, max: 1, def: 0.5, unit: "%", help: "length of the spring: slower, deeper drips; moving it bends the sound" },
    { key: "decay", name: "Decay", min: 0, max: 1, def: 0.5, unit: "%", help: "how long it rings; a longer spring rings longer too" },
    { key: "reflections", name: "Reflections", min: 0, max: 1, def: 1, unit: "%", help: "how much of the sound bounces between the ends as separate echoes" },
    { key: "damping", name: "HF Damping", min: 0, max: 1, def: 0.5, unit: "%", help: "takes highs off, from 18 kHz down to 4 kHz" },
    { key: "spin", name: "Spin", min: 0, max: 1, def: 0.5, unit: "%", help: "how the coils smear the sound: low is a metallic chirp, high a plain echo" },
    { key: "chaos", name: "Chaos", min: 0, max: 1, def: 0, unit: "%", help: "shakes the length of the spring at random" },
    { key: "knock", name: "Knock", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "hits the spring" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 0.5, unit: "%" },
  ],
};

// The first is the original's default; the others are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Guitar Combo", values: { size: 0.35, decay: 0.55, reflections: 0.6, damping: 0.6, spin: 0.4, mix: 0.3 } },
  { name: "Surf Drip", values: { size: 0.28, decay: 0.75, reflections: 0.35, damping: 0.25, spin: 0.12, mix: 0.45 } },
  { name: "Long Tank", values: { size: 0.75, decay: 0.8, reflections: 0.8, damping: 0.5, spin: 0.35, mix: 0.4 } },
  { name: "Dub Crash", values: { size: 0.6, decay: 1, reflections: 0.4, damping: 0.45, spin: 0.05, chaos: 0.15, mix: 0.5 } },
  { name: "Dark Coil", values: { size: 0.9, decay: 0.7, reflections: 1, damping: 1, spin: 0.5, mix: 0.45 } },
  { name: "Short Clang", values: { size: 0.02, decay: 0.7, reflections: 0, damping: 0.1, spin: 0.25, mix: 0.4 } },
  { name: "Warped", values: { size: 0.5, decay: 0.7, reflections: 0.5, damping: 0.4, spin: 0.3, chaos: 0.6, mix: 0.45 } },
  { name: "Slack Echo", values: { size: 1, decay: 0.6, reflections: 0.9, damping: 0.35, spin: 1, mix: 0.4 } },
];
