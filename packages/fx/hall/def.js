export const DEF = {
  name: "hall",
  title: "Hall Reverb",
  credit: "after Dragonfly Hall Reverb, Michael Willis and Rob van den Berg; freeverb3, Teru Kamogashira",
  license: "GPL-3.0-or-later",
  params: [
    { key: "dry", name: "Dry", min: 0, max: 100, def: 80, unit: "pct" },
    { key: "early", name: "Early", min: 0, max: 100, def: 10, unit: "pct", help: "level of the early reflections, the first echoes off the walls" },
    { key: "earlySend", name: "Send", min: 0, max: 100, def: 20, unit: "pct", help: "how much of the early reflections also feeds the late reverb" },
    { key: "late", name: "Late", min: 0, max: 100, def: 20, unit: "pct", help: "level of the late reverb, the tail" },
    { key: "size", name: "Size", min: 10, max: 60, def: 24, unit: "m", digits: 1, help: "longer paths: smoother and slower to build up; short ones ring like metal" },
    { key: "width", name: "Width", min: 50, max: 150, def: 100, unit: "pct", help: "stereo width of the early reflections and the tail" },
    { key: "predelay", name: "Predelay", min: 0, max: 100, def: 4, unit: "ms", digits: 1, curve: 2, help: "wait before the tail; the early reflections come at once" },
    { key: "diffuse", name: "Diffuse", min: 0, max: 100, def: 90, unit: "pct", help: "low: separate echoes; high: a smooth wash" },
    { key: "decay", name: "Decay", min: 0.1, max: 10, def: 1.3, unit: "s", curve: "log", help: "time for the middle of the range to fall by 60 dB" },
    { key: "lowCross", name: "Low cross", min: 200, max: 1200, def: 500, unit: "Hz", curve: "log", help: "below this the decay is multiplied by Low mult" },
    { key: "lowMult", name: "Low mult", min: 0.5, max: 2.5, def: 1.3, unit: "x", help: "decay time of the lows, as a multiple of Decay" },
    { key: "highCross", name: "High cross", min: 1000, max: 16000, def: 5500, unit: "Hz", curve: "log", help: "above this the decay is multiplied by High mult" },
    { key: "highMult", name: "High mult", min: 0.2, max: 1.2, def: 0.5, unit: "x", help: "decay time of the highs, as a multiple of Decay" },
    { key: "spin", name: "Spin", min: 0, max: 10, def: 3.3, unit: "Hz", curve: 2, help: "speed of the chorus on the tail" },
    { key: "wander", name: "Wander", min: 0, max: 40, def: 15, unit: "ms", digits: 1, help: "length of the chorus on the tail" },
    { key: "modulation", name: "Amount", min: 0, max: 100, def: 15, unit: "pct", help: "depth of all movement in the tail" },
    { key: "lowCut", name: "Low cut", min: 0, max: 200, def: 4, unit: "Hz", curve: 2, labels: { 0: "off" }, help: "takes lows out of the reverb, not of the dry sound" },
    { key: "highCut", name: "High cut", min: 1000, max: 16000, def: 7600, unit: "Hz", curve: "log", help: "takes highs out of the reverb, not of the dry sound" },
  ],
};

// The original's, by its banks. All have the default levels.
const COLUMNS = ["size", "width", "predelay", "diffuse", "lowCut", "lowCross", "lowMult", "highCut", "highCross", "highMult", "spin", "wander", "decay", "modulation"];
const BANKS = {
  Rooms: {
    "Bright Room": [10, 90, 4, 90, 4, 500, 0.8, 16000, 7900, 0.75, 1, 25, 0.6, 30],
    "Clear Room": [10, 90, 4, 90, 4, 500, 0.9, 13000, 5800, 0.5, 1, 25, 0.6, 30],
    "Dark Room": [10, 90, 4, 50, 4, 500, 1.2, 7300, 4900, 0.35, 1, 25, 0.7, 30],
    "Small Chamber": [16, 80, 8, 70, 4, 500, 1.1, 8200, 5500, 0.35, 1.2, 10, 0.8, 20],
    "Large Chamber": [20, 80, 8, 90, 4, 500, 1.3, 7000, 4900, 0.25, 1.8, 12, 1, 20],
  },
  Studios: {
    "Acoustic Studio": [12, 90, 8, 75, 4, 450, 1.5, 7600, 4900, 0.8, 2.5, 7, 0.8, 20],
    "Electric Studio": [12, 90, 6, 45, 4, 250, 1.25, 7600, 5800, 0.7, 2.5, 7, 0.9, 30],
    "Percussion Studio": [12, 90, 6, 30, 20, 200, 1.75, 5800, 5200, 0.45, 2.5, 7, 0.7, 10],
    "Piano Studio": [12, 80, 8, 40, 20, 600, 1.5, 8200, 5800, 0.5, 2.8, 10, 0.7, 15],
    "Vocal Studio": [12, 90, 0, 60, 4, 400, 1.2, 5800, 5200, 0.4, 2.5, 7, 0.8, 10],
  },
  "Small Halls": {
    "Small Bright Hall": [24, 80, 12, 90, 4, 400, 1.1, 11200, 6250, 0.75, 2.5, 13, 1.3, 15],
    "Small Clear Hall": [24, 100, 4, 90, 4, 500, 1.3, 7600, 5500, 0.5, 3.3, 15, 1.3, 15],
    "Small Dark Hall": [24, 100, 12, 60, 4, 500, 1.5, 5800, 4000, 0.35, 2.5, 10, 1.5, 15],
    "Small Percussion Hall": [24, 80, 12, 40, 20, 250, 2, 5200, 4000, 0.35, 2, 13, 1.1, 10],
    "Small Vocal Hall": [24, 80, 4, 60, 4, 500, 1.25, 6250, 5200, 0.35, 3.1, 15, 1.2, 10],
  },
  "Medium Halls": {
    "Medium Bright Hall": [30, 100, 18, 90, 4, 400, 1.25, 10000, 6400, 0.6, 2.9, 15, 1.6, 15],
    "Medium Clear Hall": [30, 100, 8, 90, 4, 500, 1.5, 7600, 5500, 0.5, 2.9, 15, 1.7, 15],
    "Medium Dark Hall": [30, 100, 18, 60, 4, 500, 1.75, 5800, 4000, 0.4, 2.9, 15, 1.8, 15],
    "Medium Percussion Hall": [30, 80, 12, 40, 20, 300, 2, 5200, 4000, 0.35, 2, 12, 1.2, 10],
    "Medium Vocal Hall": [32, 80, 8, 75, 4, 600, 1.5, 5800, 5200, 0.4, 2.8, 16, 1.3, 10],
  },
  "Large Halls": {
    "Large Bright Hall": [40, 100, 20, 90, 4, 400, 1.5, 8200, 5800, 0.5, 2.1, 20, 2.5, 15],
    "Large Clear Hall": [40, 100, 12, 80, 4, 550, 2, 8200, 5200, 0.4, 2.1, 20, 2.8, 15],
    "Large Dark Hall": [40, 100, 20, 60, 4, 600, 2.5, 6250, 2800, 0.2, 2.1, 20, 3, 15],
    "Large Vocal Hall": [40, 80, 12, 80, 4, 700, 2.25, 6250, 4600, 0.3, 2.1, 17, 2.4, 10],
    "Great Hall": [50, 90, 20, 95, 4, 750, 2.5, 5500, 4000, 0.3, 2.6, 22, 3.8, 15],
  },
};
export const PRESETS = [{ name: "Default", values: {} }, ...Object.entries(BANKS).flatMap(([group, bank]) => Object.entries(bank).map(([name, row]) => (
  { name, group, values: Object.fromEntries(COLUMNS.map((key, i) => [key, row[i]])) })))];
