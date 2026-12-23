import { AMPS, CABINETS, STACKS } from "./models.js";

const choice = (key, name, list, def, help) => ({ key, name, min: 0, max: list.length - 1, def, choices: list.map((x) => x.name), help });

export const DEF = {
  name: "tube-amp",
  title: "Tube Amp",
  credit: "Hermann Meyer, James Warden, Andreas Degert, Pete Shorthose (Guitarix)",
  license: "GPL-3.0-or-later",
  params: [
    { key: "input", name: "Input", min: -24, max: 24, def: 0, unit: "dB", help: "matches the level of what comes in to that of a guitar" },
    choice("amp", "Tubes", AMPS, 1, "preamp: three stages after the distortion; feedback: the same with two loops, dirtier; into 6V6: distortion between the preamp and a pair of power tubes"),
    { key: "pre", name: "Pre gain", min: -20, max: 20, def: -6, unit: "dB", help: "how hard the first tubes are driven" },
    { key: "gain", name: "Gain", min: -20, max: 20, def: -6, unit: "dB", help: "into the power tubes where there are any; else the level after the last tube" },
    { key: "drive", name: "Drive", min: 0, max: 1, def: 0.35, unit: "%", help: "of the distortion" },
    { key: "bands", name: "Bands", min: 0, max: 1, def: 1, unit: "%", help: "the kind of distortion: in four separate bands (100 %), or one soft curve over everything (0 %)" },
    { key: "deep", name: "Deep", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "lets lows under 31 Hz through between the tubes" },
    choice("stack", "Stack", STACKS, 2, "the circuit of the tone knobs; its knobs work on each other, as in the real ones"),
    { key: "bass", name: "Bass", min: 0, max: 1, def: 0.5, unit: "%" },
    { key: "middle", name: "Middle", min: 0, max: 1, def: 0.5, unit: "%" },
    { key: "treble", name: "Treble", min: 0, max: 1, def: 0.5, unit: "%" },
    { key: "presence", name: "Presence", min: 0, max: 10, def: 0, digits: 1, help: "a scooped filter with a peak at 3 kHz: blended in up to 5, louder above" },
    choice("cabinet", "Cabinet", CABINETS, 1, "a recorded loudspeaker"),
    { key: "output", name: "Output", min: -36, max: 12, def: 0, unit: "dB" },
    { key: "mono", name: "Mono", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "one amp for both sides, at half the computing; else each side has its own" },
  ],
};

export const METERS = ["in", "out"];

const at = (list, name) => list.findIndex((x) => x.name === name);
const preset = (name, tubes, stack, cabinet, values) => ({ name, values: { amp: at(AMPS, tubes), stack: at(STACKS, stack), cabinet: at(CABINETS, cabinet), ...values } });

// The first has the original's levels; all are this port's choices of parts.
export const PRESETS = [
  { name: "Default", values: {} },
  preset("Glassy Clean", "12AT7 preamp", "American clean (large)", "American clean", { pre: -3, drive: 0.2, bands: 0.6, gain: 6, bass: 0.5, middle: 0.45, treble: 0.65, output: -1.5 }),
  preset("Warm Keys", "12AU7 into 6V6", "American tweed", "1x15", { pre: -6, drive: 0.15, bands: 0.3, bass: 0.55, middle: 0.6, treble: 0.4, gain: -3, output: 5 }),
  preset("Tweed Edge", "6V6 single", "American tweed", "American tweed", { pre: -4, drive: 0.35, bands: 0.7, bass: 0.35, middle: 0.6, treble: 0.6, output: -4 }),
  preset("Chiming Crunch", "12AX7 into push-pull 6V6", "British chime (large)", "British chime", { pre: 0, drive: 0.45, bass: 0.4, middle: 0.5, treble: 0.65, presence: 2.5, output: -8 }),
  preset("British Rock", "12AX7 into 6V6", "British lead", "4x12", { pre: 0, drive: 0.6, gain: -4, bass: 0.45, middle: 0.65, treble: 0.6, presence: 3, output: -10.5 }),
  preset("Tight High Gain", "12AT7 into 6V6", "Californian high gain", "Californian", { input: 6, pre: 6, drive: 0.85, gain: -2, bass: 0.35, middle: 0.4, treble: 0.6, presence: 4, output: -14.5 }),
  preset("Loop Fuzz", "12AX7 feedback", "German crunch", "2x12", { input: 6, pre: 8, drive: 0.8, bands: 0.8, gain: 0, bass: 0.5, middle: 0.4, treble: 0.55, output: -12 }),
  preset("Bass Growl", "12AT7 preamp", "American hard rock", "4x10", { pre: 2, drive: 0.55, bands: 0.6, deep: 1, bass: 0.7, middle: 0.55, treble: 0.45, output: -8 }),
  preset("Small Radio", "12AU7 feedback", "Off", "1x8", { input: 8, pre: 8, drive: 0.7, bands: 0.5, gain: 0, output: -13 }),
  preset("Drum Grit", "6DJ8 preamp", "Active shelves", "Full range (lively)", { pre: 2, drive: 0.6, bands: 1, deep: 1, bass: 0.9, middle: 0.5, treble: 0.5, output: -14.5 }),
  preset("Synth Warmer", "12AX7 preamp", "Active shelves", "Off", { pre: -4, drive: 0.25, bands: 0.4, gain: 4, deep: 1, bass: 0.8, middle: 0.5, treble: 0.5, output: -3.5 }),
];
