const onOff = ["Off", "On"];
const level = { min: -30, max: 0, unit: "dB", labels: { "-30": "off" } };
const seed = { min: 0, max: 999, step: 1 };
const seedHelp = "another number gives another arrangement of the same kind";

export const DEF = {
  name: "cloud-reverb",
  title: "Cloud Reverb",
  credit: "after Cloud Seed, Ghost Note Audio",
  license: "MIT",
  params: [
    { key: "preDelay", name: "Pre-delay", min: 0, max: 500, def: 18, unit: "ms", curve: 2 },
    { key: "size", name: "Size", min: 20, max: 1000, def: 110, unit: "ms", curve: "log", help: "about how long each late line is; short is dense at once, long takes time to build" },
    { key: "decay", name: "Decay", min: 0.05, max: 60, def: 2.4, unit: "s", curve: "log", help: "for the lines to fall 60 dB; the diffusers inside them make it longer" },
    { key: "lateFeedback", name: "Smear", min: 0, max: 1, def: 0.7, unit: "%", help: "how much the late diffusion spreads each echo" },
    { key: "lineModDepth", name: "Drift", min: 0, max: 2.5, def: 0.3, unit: "ms", help: "how far the late lines' lengths wander; high detunes the tail" },
    { key: "lineModRate", name: "Drift rate", min: 0, max: 5, def: 0.4, unit: "Hz", curve: 3 },
    { key: "width", name: "Width", min: 0, max: 1, def: 1, unit: "%", help: "how different the two sides' reverbs are: at 0 % they are the same" },
    { key: "dry", name: "Dry", ...level, def: 0 },
    { key: "early", name: "Early", ...level, def: -18, help: "taps and early diffusion, before the late lines" },
    { key: "late", name: "Late", ...level, def: -10 },

    { key: "inputMix", name: "To mono", min: 0, max: 1, def: 0.2, unit: "%", help: "mixes the two inputs, the dry sound too" },
    { key: "lowCutOn", name: "Low cut on", min: 0, max: 1, def: 1, choices: onOff },
    { key: "lowCut", name: "Low cut", min: 20, max: 1000, def: 120, unit: "Hz", curve: "log" },
    { key: "highCutOn", name: "High cut on", min: 0, max: 1, def: 0, choices: onOff },
    { key: "highCut", name: "High cut", min: 400, max: 20000, def: 9000, unit: "Hz", curve: "log" },

    { key: "tapOn", name: "Taps on", min: 0, max: 1, def: 1, choices: onOff, help: "a cluster of echoes ahead of everything else" },
    { key: "tapCount", name: "Count", min: 1, max: 256, def: 24, step: 1, curve: 2 },
    { key: "tapLength", name: "Length", min: 10, max: 1000, def: 90, unit: "ms", curve: 2, help: "the time the taps are spread over" },
    { key: "tapDecay", name: "Fade", min: 0, max: 1, def: 0.9, unit: "%", help: "how much later taps are quieter" },
    { key: "seedTap", name: "Seed", ...seed, def: 334, help: seedHelp },

    { key: "earlyOn", name: "Early diffusion on", min: 0, max: 1, def: 1, choices: onOff, help: "blurs the sound before the late lines" },
    { key: "earlyStages", name: "Stages", min: 1, max: 12, def: 5, step: 1 },
    { key: "earlyDelay", name: "Length", min: 10, max: 100, def: 24, unit: "ms" },
    { key: "earlyFeedback", name: "Amount", min: 0, max: 1, def: 0.62, unit: "%" },
    { key: "earlyModDepth", name: "Drift", min: 0, max: 2.5, def: 0.12, unit: "ms" },
    { key: "earlyModRate", name: "Rate", min: 0, max: 5, def: 0.5, unit: "Hz", curve: 3 },
    { key: "seedEarly", name: "Seed", ...seed, def: 185, help: seedHelp },

    { key: "lines", name: "Lines", min: 1, max: 12, def: 10, step: 1, help: "delays in parallel, on each side" },
    { key: "lateMode", name: "Heard", min: 0, max: 1, def: 1, choices: ["Before", "After"], help: "the lines are heard before or after their diffusion and damping" },
    { key: "seedLines", name: "Seed", ...seed, def: 218, help: seedHelp },

    { key: "lateDiffOn", name: "Late diffusion on", min: 0, max: 1, def: 1, choices: onOff, help: "blurs the sound on every trip round the late lines" },
    { key: "lateStages", name: "Stages", min: 1, max: 8, def: 4, step: 1, help: "more is denser, and costs more" },
    { key: "lateDelay", name: "Length", min: 10, max: 100, def: 34, unit: "ms" },
    { key: "lateModDepth", name: "Drift", min: 0, max: 2.5, def: 0.2, unit: "ms" },
    { key: "lateModRate", name: "Rate", min: 0, max: 5, def: 0.35, unit: "Hz", curve: 3 },
    { key: "seedLate", name: "Seed", ...seed, def: 365, help: seedHelp },
    { key: "interpolate", name: "Smooth", min: 0, max: 1, def: 1, choices: onOff, help: "off, the drift moves in steps: a grainy noise in the tail" },

    { key: "lowShelfOn", name: "Low shelf on", min: 0, max: 1, def: 1, choices: onOff, help: "on every trip round: lows die sooner" },
    { key: "lowFreq", name: "Low", min: 20, max: 1000, def: 160, unit: "Hz", curve: "log" },
    { key: "lowGain", name: "Low gain", min: -20, max: 0, def: -1.5, unit: "dB" },
    { key: "highShelfOn", name: "High shelf on", min: 0, max: 1, def: 1, choices: onOff, help: "on every trip round: highs die sooner" },
    { key: "highFreq", name: "High", min: 400, max: 20000, def: 5000, unit: "Hz", curve: "log" },
    { key: "highGain", name: "High gain", min: -20, max: 0, def: -2.5, unit: "dB" },
    { key: "dampOn", name: "Damping on", min: 0, max: 1, def: 0, choices: onOff, help: "a gentle low-pass on every trip round" },
    { key: "damp", name: "Damping", min: 400, max: 20000, def: 8000, unit: "Hz", curve: "log" },
  ],
};

// Dark Plate is the original's; the others are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Dark Plate", values: { preDelay: 0, size: 96.0797, decay: 4.7986, lateFeedback: 0.8507, lineModDepth: 0.68, lineModRate: 0.0947, width: 1, dry: -3.882, early: -30, late: -10.158, inputMix: 0.2347, lowCutOn: 1, lowCut: 339.942, highCutOn: 0, highCut: 2040.0, tapOn: 0, tapCount: 50, tapLength: 986.833, tapDecay: 1, seedTap: 333, earlyOn: 0, earlyStages: 4, earlyDelay: 37.603, earlyFeedback: 0.7707, earlyModDepth: 0.3597, earlyModRate: 0.1068, seedEarly: 184, lines: 12, lateMode: 1, seedLines: 218, lateDiffOn: 1, lateStages: 4, lateDelay: 31.6, lateModDepth: 0.367, lateModRate: 0.0583, seedLate: 365, interpolate: 1, lowShelfOn: 0, lowFreq: 193.709, lowGain: -8.88, highShelfOn: 1, highFreq: 4517.8, highGain: -4.64, dampOn: 0, damp: 18654.1 } },
  { name: "Small Room", values: { preDelay: 3, size: 24, decay: 0.35, lateFeedback: 0.6, lineModDepth: 0.08, early: -13, late: -10, inputMix: 0.3, lowCut: 90, highCutOn: 1, highCut: 9000, tapCount: 12, tapLength: 28, earlyStages: 3, earlyDelay: 12, earlyFeedback: 0.55, lines: 12, lateStages: 3, lateDelay: 14, lateModDepth: 0.08, highFreq: 4200, highGain: -3, lowGain: -1 } },
  { name: "Drum Chamber", values: { preDelay: 8, size: 42, decay: 0.9, lateFeedback: 0.66, lineModDepth: 0.12, early: -15, late: -13, lowCut: 70, tapCount: 40, tapLength: 60, tapDecay: 0.6, seedTap: 71, earlyStages: 4, earlyDelay: 15, earlyFeedback: 0.6, lines: 12, lateStages: 4, lateDelay: 20, lateModDepth: 0.1, highFreq: 7000, highGain: -1.8, lowShelfOn: 0 } },
  { name: "Vocal Plate", values: { preDelay: 35, size: 60, decay: 1.7, lateFeedback: 0.78, lineModDepth: 0.35, lineModRate: 0.7, early: -30, late: -5, inputMix: 0.6, lowCut: 220, tapOn: 0, earlyStages: 6, earlyDelay: 16, earlyFeedback: 0.7, lines: 12, lateStages: 5, lateDelay: 22, lateModDepth: 0.3, lateModRate: 0.6, highFreq: 8000, highGain: -1.5, lowGain: -2 } },
  { name: "Concert Hall", values: { preDelay: 32, size: 190, decay: 3.4, lateFeedback: 0.72, early: -19, late: -7, tapCount: 36, tapLength: 170, tapDecay: 0.85, earlyStages: 7, earlyDelay: 42, earlyFeedback: 0.66, lines: 12, lateStages: 5, lateDelay: 58, lateModDepth: 0.3, lowFreq: 110, highFreq: 3600, highGain: -3.5 } },
  { name: "Dark Cathedral", values: { preDelay: 55, size: 330, decay: 8, lateFeedback: 0.76, lineModDepth: 0.5, lineModRate: 0.2, early: -22, late: -10, highCutOn: 1, highCut: 6000, tapCount: 60, tapLength: 420, earlyStages: 8, earlyDelay: 70, earlyFeedback: 0.7, lines: 12, lateStages: 6, lateDelay: 86, lateModDepth: 0.4, highFreq: 2200, highGain: -5, dampOn: 1, damp: 7000 } },
  { name: "Scatter", values: { preDelay: 0, size: 420, decay: 4, lateFeedback: 0.35, lineModDepth: 0.2, early: -13, late: -11, lowCut: 180, tapCount: 11, tapLength: 820, tapDecay: 0.7, seedTap: 512, earlyOn: 0, lines: 5, seedLines: 640, lateStages: 2, lateDelay: 60, highFreq: 4000, highGain: -4 } },
  { name: "Slow Bloom", values: { dry: -4, preDelay: 0, size: 480, decay: 9, lateFeedback: 0.82, lineModDepth: 0.8, lineModRate: 0.3, early: -30, late: -5, lowCut: 160, tapCount: 180, tapLength: 1000, tapDecay: 0, earlyStages: 10, earlyDelay: 95, earlyFeedback: 0.78, earlyModDepth: 0.4, lines: 12, lateStages: 6, lateDelay: 95, lateModDepth: 0.5, highFreq: 4500, highGain: -2 } },
  { name: "Chorus Cloud", values: { dry: -3, preDelay: 10, size: 150, decay: 5, lateFeedback: 0.74, lineModDepth: 2.2, lineModRate: 0.55, early: -30, late: -5, lowCut: 200, tapOn: 0, earlyStages: 6, earlyDelay: 40, earlyModDepth: 1, lines: 12, lateStages: 4, lateDelay: 46, lateModDepth: 1.4, lateModRate: 0.45, highFreq: 6000, highGain: -1.5 } },
  { name: "Endless Pad", values: { dry: -8, preDelay: 0, size: 620, decay: 50, lateFeedback: 0.84, lineModDepth: 1.1, lineModRate: 0.15, early: -30, late: -8, inputMix: 0.4, lowCut: 240, highCutOn: 1, highCut: 7000, tapCount: 140, tapLength: 900, tapDecay: 0, earlyStages: 12, earlyDelay: 100, earlyFeedback: 0.76, earlyModDepth: 0.6, lines: 12, lateStages: 8, lateDelay: 100, lateModDepth: 0.7, lateModRate: 0.2, lowFreq: 200, lowGain: -1, highFreq: 5500, highGain: -1.2 } },
];
