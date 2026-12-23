export const DEF = {
  name: "passive-eq",
  title: "Passive EQ",
  credit: "after EQP-WDF-1A, Alberto Barrera; chowdsp_wdf, Jatin Chowdhury",
  license: "GPL-3.0-or-later",
  params: [
    { key: "loFreq", name: "Low frequency", min: 0, max: 3, def: 2, choices: ["20", "30", "60", "100"], help: "Hz, of the low shelves; boost and cut share it" },
    { key: "loBoost", name: "Boost", min: 0, max: 10, def: 0, curve: 3.33, digits: 2, help: "raises the lows, up to about 14 dB. Use it together with Cut" },
    { key: "loCut", name: "Cut", min: 0, max: 10, def: 0, curve: 3.33, digits: 2, help: "lowers the lows, up to about 18 dB, reaching higher up than Boost: with both, the bass rises and the low mids dip" },
    { key: "hiFreq", name: "High boost frequency", min: 0, max: 6, def: 3, choices: ["3", "4", "5", "8", "10", "12", "16"], help: "kHz, of the peak" },
    { key: "hiBoost", name: "Boost", min: 0, max: 10, def: 0, digits: 1, help: "a peak of up to about 18 dB" },
    { key: "hiWidth", name: "Bandwidth", min: 0, max: 10, def: 5, digits: 1, help: "0 is sharp and high, 10 broad and lower" },
    { key: "hiCutFreq", name: "High cut frequency", min: 0, max: 2, def: 2, choices: ["5", "10", "20"], help: "kHz, of the high shelf" },
    { key: "hiCut", name: "Cut", min: 0, max: 10, def: 0, digits: 1, help: "lowers the highs" },
    { key: "output", name: "Output", min: -20, max: 20, def: 0, unit: "dB" },
  ],
};

// The original has none; these are this port's.
export const PRESETS = [
  { name: "Flat", values: {} },
  { name: "Boost and Cut: Kick", values: { loFreq: 2, loBoost: 5, loCut: 3, output: -5 } },
  { name: "Boost and Cut: Sub", values: { loFreq: 1, loBoost: 7, loCut: 4, output: 0 } },
  { name: "Boost and Cut: Bass Line", values: { loFreq: 3, loBoost: 4, loCut: 2.5, hiFreq: 0, hiBoost: 3, hiWidth: 7, output: -7 } },
  { name: "Air", values: { hiFreq: 6, hiBoost: 5, hiWidth: 7, output: 0 } },
  { name: "Vocal Presence", values: { loFreq: 3, loCut: 0.6, hiFreq: 3, hiBoost: 4, hiWidth: 8, hiCutFreq: 2, hiCut: 2, output: 3 } },
  { name: "Warm and Dark", values: { loFreq: 3, loBoost: 1.5, hiCutFreq: 1, hiCut: 5, output: -6 } },
  { name: "Mix Smile", values: { loFreq: 1, loBoost: 2.5, loCut: 1, hiFreq: 5, hiBoost: 3, hiWidth: 10, output: -1.5 } },
  { name: "Thin Out", values: { loFreq: 3, loCut: 8, hiFreq: 1, hiBoost: 3, hiWidth: 6, output: 8 } },
];
