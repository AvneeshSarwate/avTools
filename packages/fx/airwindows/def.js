import { ALGORITHMS } from "./algorithms.js";

const first = ALGORITHMS[0];
/** The ten shared parameters mean what the chosen algorithm makes of them. */
export const SLOTS = Array.from({ length: 10 }, (_, i) => `p${i + 1}`);

export const DEF = {
  name: "airwindows",
  title: "Airwindows",
  credit: "44 plugins by Chris Johnson",
  license: "MIT",
  params: [
    { key: "algorithm", name: "Algorithm", min: 0, max: ALGORITHMS.length - 1, def: 0, choices: ALGORITHMS.map((a) => a.id) },
    ...SLOTS.map((key, i) => ({ key, name: `Param ${i + 1}`, min: 0, max: 1, def: first.params[i]?.def ?? 0, digits: 3, help: "what it does depends on the algorithm" })),
    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "besides the algorithm's own; tapes and some clippers are a little late, which hollows out a mix" },
    { key: "output", name: "Output", min: -24, max: 24, def: 0, unit: "dB" },
  ],
};

export const METERS = ["inL", "inR", "outL", "outR"];

/** Every parameter for an algorithm as it comes, or with some of its values given by their names. */
export function valuesFor(index, given = {}) {
  const { id, params } = ALGORITHMS[index];
  for (const name of Object.keys(given)) if (!params.some((p) => p.name === name)) throw new Error(`${id} has no "${name}"`);
  return { algorithm: index, ...Object.fromEntries(SLOTS.map((key, i) => {
    const p = params[i];
    return [key, p ? given[p.name] ?? p.def : DEF.params[i + 1].def];
  })) };
}

const preset = (name, id, given, rest) => ({ name, values: { ...valuesFor(ALGORITHMS.findIndex((a) => a.id === id), given), ...rest } });

// The plugins have none; these are this port's.
export const PRESETS = [
  preset("Tape Machine", "ToTape9"),
  preset("Slammed Tape", "ToTape9", { Input: 0.72, Shape: 0.4, "Head Bump": 0.6, Output: 0.5 }, { output: -3 }),
  preset("Tired Cassette", "ToTape6", { Input: 0.62, Soften: 0.8, "Head Bump": 0.35, Flutter: 0.9 }, { output: -3 }),
  preset("Fat Density", "Density3", { Density: 0.5, Highpass: 0.3, Output: 0.6 }, { output: -3 }),
  preset("Mixer in the Red", "Mackity", { "In Trim": 0.5, "Out Pad": 0.35 }, { output: -4 }),
  preset("Roaring Drums", "Creature", { Drive: 0.45, Depth: 0.35, "Inv/Wet": 0.85 }, { output: -9 }),
  preset("Punchy Bus", "BussColors4", { Colour: 5 / 7, Input: 0.6, Output: 0.45 }),
  preset("Springy Glue", "Pressure6", { Compress: 0.5 }),
  preset("Huge Snare", "Point", { Input: 0.6, Point: 0, Speed: 0.166 }),
  preset("Warm Lowpass", "YLowpass", { Gain: 0.25, Freq: 0.35, Resonance: 0.45, "Reso Edge": 0.05 }, { output: -7 }),
  preset("Dusty Sampler", "Pockey2", { "Rate Crush": 0.4, Bits: 0.25 }),
  preset("Worn Record", "ToVinyl4", { "Side Highpass": 0.6, "High Limit": 0.55, "Groove Wear": 0.35 }),
  preset("Bright Room", "ClearCoat", { Room: 6 / 16, "Dry/Wet": 0.35 }),
  preset("Prime Echoes", "StarChild2", { Sustain: 0.85, Grain: 0.9, "Dry/Wet": 0.4 }),
];
