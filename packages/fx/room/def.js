export const DEF = {
  name: "room",
  title: "Room Reverb",
  credit: "after Dragonfly Room Reverb, Michael Willis; freeverb3, Teru Kamogashira",
  license: "GPL-3.0-or-later",
  params: [
    { key: "dry", name: "Dry", min: 0, max: 100, def: 80, unit: "pct" },
    { key: "early", name: "Early", min: 0, max: 100, def: 10, unit: "pct", help: "level of the early reflections, the first echoes off the walls" },
    { key: "earlySend", name: "Send", min: 0, max: 100, def: 20, unit: "pct", help: "how much of the early reflections also feeds the late reverb" },
    { key: "late", name: "Late", min: 0, max: 100, def: 20, unit: "pct", help: "level of the late reverb, the tail" },
    { key: "size", name: "Size", min: 8, max: 32, def: 12, unit: "m", digits: 1, help: "longer paths: smoother and slower to build up; short ones ring like metal" },
    { key: "width", name: "Width", min: 50, max: 150, def: 100, unit: "pct", help: "stereo width of the early reflections and the tail" },
    { key: "predelay", name: "Predelay", min: 0, max: 100, def: 8, unit: "ms", digits: 1, curve: 2, help: "wait before the tail; the early reflections come at once" },
    { key: "diffuse", name: "Diffuse", min: 0, max: 100, def: 70, unit: "pct", help: "low: separate echoes; high: a smooth wash" },
    { key: "decay", name: "Decay", min: 0.1, max: 10, def: 0.4, unit: "s", curve: "log", help: "time for the middle of the range to fall by 60 dB, about; however short, the room itself rings on for some 0.5 s per 10 m of size" },
    { key: "lowBoost", name: "Low boost", min: 0, max: 100, def: 50, unit: "pct", help: "feeds more lows back into the tail; does most with a short decay and a large size" },
    { key: "boostFreq", name: "Boost freq", min: 50, max: 1050, def: 600, unit: "Hz", curve: "log", help: "Low boost works below this" },
    { key: "lateDamp", name: "Late damp", min: 1000, max: 16000, def: 9400, unit: "Hz", curve: "log", help: "highs above this die sooner in the tail, and are cut from it" },
    { key: "earlyDamp", name: "Early damp", min: 1000, max: 16000, def: 10000, unit: "Hz", curve: "log", help: "takes highs out of the early reflections" },
    { key: "spin", name: "Spin", min: 0, max: 5, def: 0.8, unit: "Hz", curve: 2, help: "speed of the movement in the tail" },
    { key: "wander", name: "Wander", min: 0, max: 100, def: 40, unit: "pct", help: "depth of the movement in the tail; some is left at 0" },
    { key: "lowCut", name: "Low cut", min: 0, max: 200, def: 4, unit: "Hz", curve: 2, labels: { 0: "off" }, help: "takes lows out of what goes into the reverb" },
    { key: "highCut", name: "High cut", min: 1000, max: 16000, def: 16000, unit: "Hz", curve: "log", help: "takes highs out of what goes into the reverb" },
  ],
};

// The original's, by its banks. All have the default levels.
const COLUMNS = ["size", "width", "predelay", "decay", "diffuse", "spin", "wander", "highCut", "earlyDamp", "lateDamp", "lowBoost", "boostFreq", "lowCut"];
const BANKS = {
  Small: {
    "Small Bright Room": [8, 90, 4, 0.2, 60, 0.4, 40, 16000, 16000, 16000, 20, 600, 4],
    "Small Clear Room": [8, 90, 4, 0.2, 60, 0.8, 40, 16000, 11200, 10000, 40, 600, 4],
    "Small Dark Room": [8, 90, 4, 0.3, 70, 1.6, 20, 16000, 6400, 5500, 60, 1000, 4],
    "Small Drum Room": [9, 90, 8, 0.2, 24, 2.1, 10, 16000, 8200, 7000, 40, 400, 4],
    "Small Vocal Room": [8, 90, 0, 0.3, 86, 2.4, 12, 16000, 7600, 6400, 20, 400, 4],
  },
  Medium: {
    "Medium Bright Room": [12, 100, 8, 0.4, 60, 0.4, 40, 16000, 16000, 14000, 25, 600, 4],
    "Medium Clear Room": [12, 100, 8, 0.4, 70, 0.8, 40, 16000, 10000, 9400, 50, 600, 4],
    "Medium Dark Room": [12, 100, 8, 0.5, 70, 1.6, 20, 16000, 5800, 4600, 70, 1000, 4],
    "Medium Drum Room": [12, 100, 12, 0.4, 32, 2.4, 10, 16000, 8000, 6000, 50, 300, 4],
    "Medium Vocal Room": [12, 100, 2, 0.6, 92, 2.7, 12, 16000, 8000, 6000, 25, 400, 4],
  },
  Large: {
    "Large Bright Room": [15, 100, 12, 0.7, 70, 0.4, 40, 16000, 16000, 14000, 30, 600, 4],
    "Large Clear Room": [15, 100, 12, 0.7, 80, 0.4, 40, 16000, 9400, 8500, 60, 600, 4],
    "Large Dark Room": [15, 100, 12, 0.8, 80, 1.6, 20, 16000, 5200, 4000, 80, 1000, 4],
    "Large Drum Room": [14, 100, 16, 0.7, 40, 2.7, 10, 16000, 8000, 5000, 60, 300, 4],
    "Large Vocal Room": [15, 100, 4, 1, 98, 3.1, 12, 16000, 7000, 5000, 30, 400, 4],
  },
  Halls: {
    "Bright Hall": [24, 100, 12, 1.6, 78, 0.4, 40, 16000, 16000, 14000, 30, 600, 4],
    "Clear Hall": [24, 100, 12, 1.6, 84, 0.4, 40, 16000, 14000, 12000, 60, 600, 4],
    "Dark Hall": [24, 100, 12, 1.9, 80, 1.6, 20, 16000, 8000, 6000, 80, 1000, 4],
    "Percussion Hall": [20, 100, 16, 1.5, 40, 2.7, 10, 16000, 7000, 5000, 60, 300, 4],
    "Vocal Hall": [25, 100, 4, 2, 98, 3.1, 12, 16000, 6000, 5000, 30, 400, 4],
  },
  Effects: {
    "Bright Plate": [10, 100, 0, 1.8, 78, 1.6, 40, 16000, 16000, 15000, 10, 1000, 4],
    "Dark Plate": [10, 100, 0, 2, 78, 0.4, 20, 16000, 5200, 4000, 40, 500, 4],
    "Brick Wall": [20, 80, 80, 0.4, 12, 0.2, 5, 16000, 16000, 15000, 10, 200, 4],
    "Echo Chamber": [12, 120, 10, 4, 24, 2.3, 80, 16000, 12000, 9000, 20, 500, 4],
    "Long Tunnel": [25, 50, 0, 8, 90, 0.4, 10, 16000, 8000, 6000, 50, 500, 4],
  },
};
export const PRESETS = [{ name: "Default", values: {} }, ...Object.entries(BANKS).flatMap(([group, bank]) => Object.entries(bank).map(([name, row]) => (
  { name, group, values: Object.fromEntries(COLUMNS.map((key, i) => [key, row[i]])) })))];
