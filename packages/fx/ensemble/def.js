const WAVES = ["Sine", "Square", "Fall", "Rise", "Triangle"];

const voice = (i) => {
  const [on, left, right] = [i <= 3, i !== 3 && i !== 4, i !== 1 && i !== 6].map(Number);
  return [
    { key: `on${i}`, name: `Voice ${i}`, min: 0, max: 1, def: on, choices: ["Off", "On"], help: "this delay line sounds" },
    { key: `phase${i}`, name: `Phase ${i}`, min: 0, max: 360, def: ((i - 1) % 3) * 120 + (i > 3 ? 60 : 0), unit: "deg", help: "where this voice is in both modulations" },
    { key: `depth${i}`, name: `Depth ${i}`, min: 0, max: 1, def: 0.5, unit: "%", help: "how far both modulations move this voice" },
    { key: `left${i}`, name: `Left ${i}`, min: 0, max: 1, def: left, choices: ["Off", "On"], help: "this voice goes to the left output" },
    { key: `right${i}`, name: `Right ${i}`, min: 0, max: 1, def: right, choices: ["Off", "On"], help: "this voice goes to the right output" },
  ];
};

export const DEF = {
  name: "ensemble",
  title: "Ensemble Chorus",
  credit: "after JPC Ensemble Chorus, Jean Pierre Cimalando",
  license: "BSL-1.0 AND MIT",
  params: [
    { key: "channels", name: "Feed", min: 0, max: 1, def: 0, choices: ["Stereo", "Mono"], help: "Stereo: voices 1 and 4 hear the left, 3 and 6 the right, 2 and 5 both. Mono: all hear both" },
    { key: "input", name: "Input", min: -24, max: 9.5, def: 0, unit: "dB", help: "drives the delay lines; the dry signal follows it too" },
    { key: "delay", name: "Delay", min: 0, max: 1, def: 0.5, unit: "%", help: "from the shortest to the longest that the number of stages allows, up to 100 ms" },
    { key: "stages", name: "Stages", min: 0, max: 4, def: 1, choices: ["512", "1024", "2048", "4096", "8192"], help: "of each line: more stages need a faster clock for the same delay, which is cleaner" },
    { key: "antiAlias", name: "Anti-alias", min: 200, max: 22000, def: 15000, unit: "Hz", curve: "log", help: "lowpass before the lines; high lets the clock fold bright sounds down" },
    { key: "range", name: "Range", min: 0, max: 1, def: 0.5, unit: "%", help: "how far both modulations move all the voices" },
    { key: "slowRate", name: "Rate", min: 0.01, max: 2, def: 1.005, unit: "Hz", curve: 2 },
    { key: "slowWave", name: "Slow wave", min: 0, max: 4, def: 4, choices: WAVES },
    { key: "slowRandom", name: "Random", min: 0, max: 1, def: 0.1, unit: "%", help: "the speed jitters" },
    { key: "fastRate", name: "Rate", min: 2, max: 10, def: 6, unit: "Hz" },
    { key: "fastWave", name: "Fast wave", min: 0, max: 4, def: 4, choices: WAVES },
    { key: "fastRandom", name: "Random", min: 0, max: 1, def: 0.1, unit: "%", help: "the speed jitters" },
    { key: "cutoff", name: "Cutoff", min: 100, max: 22000, def: 22000, unit: "Hz", curve: "log", help: "lowpass after the lines" },
    { key: "q", name: "Q", min: 0.05, max: 1, def: 0.7217 },
    { key: "dry", name: "Dry", min: 0, max: 1, def: Math.SQRT1_2, unit: "%" },
    { key: "wet", name: "Wet", min: 0, max: 1, def: Math.SQRT1_2, unit: "%" },
    { key: "output", name: "Output", min: -24, max: 9.5, def: 0, unit: "dB" },
    ...[1, 2, 3, 4, 5, 6].flatMap(voice),
  ],
};

/** The delay of each voice now, in ms. */
export const METERS = ["delay1", "delay2", "delay3", "delay4", "delay5", "delay6"];

const all = { on4: 1, on5: 1, on6: 1 };

// The original has only its default; the others are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "String Machine", values: { slowRate: 0.6, slowWave: 0, slowRandom: 0, fastWave: 0, fastRandom: 0, range: 0.6, delay: 0.1, dry: 0.15, wet: 0.9, output: 2.5 } },
  { name: "Six Voices", values: { ...all, slowRate: 0.35, range: 0.55, delay: 0.35, dry: 0.55, wet: 0.55 } },
  { name: "Slow Drift", values: { ...all, stages: 2, delay: 0.1, slowRate: 0.12, slowWave: 0, slowRandom: 0.3, range: 0.9, depth1: 0.8, depth2: 0.65, depth3: 0.8, depth4: 0.5, depth5: 0.65, depth6: 0.5, dry: 0.6, wet: 0.5, output: 4 } },
  { name: "Gentle Pair", values: { on2: 0, phase3: 180, delay: 0.05, slowRate: 0.5, slowWave: 0, range: 0.3, dry: 0.8, wet: 0.6, output: 3 } },
  { name: "Vibrato", values: { on1: 0, on3: 0, channels: 1, delay: 0, slowRate: 0.05, fastRate: 5.6, fastWave: 0, fastRandom: 0.05, range: 0.45, dry: 0, wet: 1, output: 6.5 } },
  { name: "Dark and Wide", values: { ...all, stages: 0, delay: 0.3, antiAlias: 6000, cutoff: 3200, slowRate: 0.25, left2: 1, right2: 0, left5: 0, right5: 1, range: 0.8, dry: 0.5, wet: 0.7 } },
  { name: "Steps", values: { slowWave: 1, slowRate: 1.6, slowRandom: 0, fastWave: 1, fastRate: 4.8, fastRandom: 0, range: 0.35, delay: 0.2, dry: 0.5, wet: 0.7, output: 3.5 } },
  { name: "Seasick", values: { delay: 0.8, stages: 2, slowRate: 0.9, slowWave: 0, range: 1, depth1: 1, depth2: 1, depth3: 1, dry: 0.3, wet: 0.8, output: 4.5 } },
];
