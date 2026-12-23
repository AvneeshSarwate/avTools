export const DEF = {
  name: "bbd-delay",
  title: "Bucket Brigade Delay",
  credit: "chip after Jean Pierre Cimalando, Raffel and Smith; method of Holters and Parker",
  license: "MIT",
  tempo: true,
  params: [
    { key: "sync", name: "Sync", min: 0, max: 11, def: 0, choices: ["Free", "1/32", "1/16 T", "1/16", "1/16 D", "1/8 T", "1/8", "1/8 D", "1/4 T", "1/4", "1/4 D", "1/2"], help: "the time in notes of the tempo; halved while it is over 1.2 s" },
    { key: "time", name: "Time", min: 20, max: 1200, def: 330, unit: "ms", curve: "log", help: "the clock follows it: moving it bends the pitch, and long times are darker" },
    { key: "stages", name: "Stages", min: 0, max: 4, def: 3, choices: ["1024", "2048", "4096", "2 x 4096", "4 x 4096"], help: "fewer stages need a slower clock for the same time: darker and rougher" },
    { key: "glide", name: "Glide", min: 5, max: 2000, def: 120, unit: "ms", curve: "log", help: "how slowly the clock goes to a new time" },
    { key: "drive", name: "Drive", min: -12, max: 24, def: 0, unit: "dB", help: "into the soft saturation before the line" },
    { key: "compander", name: "Compander", min: 0, max: 1, def: 1, choices: ["Off", "On"], help: "squeezes the sound into the line and opens it up after: less noise, and it breathes" },
    { key: "amount", name: "Amount", min: 0, max: 1, def: 1, unit: "%", help: "100 % is the usual 2:1 in and 1:2 out" },
    { key: "filter", name: "Filter", min: 0.2, max: 0.6, def: 0.42, unit: "%", help: "corner of the filters around the chip, as a part of the clock; from about 45 % the clock folds tones back" },
    { key: "hiss", name: "Hiss", min: 0, max: 1, def: 0, unit: "%", help: "noise of the chip" },
    { key: "clockNoise", name: "Clock", min: 0, max: 1, def: 0, unit: "%", help: "whine at half the clock; heard at long times with few stages" },
    { key: "feedback", name: "Feedback", min: 0, max: 1.15, def: 0.45, unit: "%", help: "past about 100 % it feeds itself, held by the saturation" },
    { key: "lowCut", name: "Low cut", min: 20, max: 1000, def: 60, unit: "Hz", curve: "log", help: "each echo loses lows" },
    { key: "highCut", name: "High cut", min: 500, max: 18000, def: 9000, unit: "Hz", curve: "log", help: "each echo loses highs, on top of what the chip takes" },
    { key: "rate", name: "Rate", min: 0.05, max: 10, def: 0.6, unit: "Hz", curve: "log", help: "speed of the wobble of the clock" },
    { key: "depth", name: "Depth", min: 0, max: 1, def: 0.12, unit: "%", help: "how far the clock wobbles, up to 12 %; the two sides a quarter turn apart" },
    { key: "mode", name: "Mode", min: 0, max: 1, def: 0, choices: ["Stereo", "Ping-pong"], help: "Ping-pong: both inputs into the left line, and each line into the other" },
    { key: "spread", name: "Spread", min: 0, max: 0.5, def: 0, unit: "%", help: "the right line is this much longer" },
    { key: "width", name: "Width", min: 0, max: 1, def: 1, unit: "%", help: "of the echoes; 0 is mono" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 0.35, unit: "%", help: "at 50 % both are at full level" },
    { key: "output", name: "Output", min: -24, max: 12, def: 0, unit: "dB" },
  ],
};

/** As they are now: times in ms, the corner of the chip's filters in Hz. */
export const METERS = ["timeLeft", "timeRight", "corner"];

export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Short Slap", values: { time: 95, stages: 1, feedback: 0.12, depth: 0, mix: 0.35, output: 1.5 } },
  { name: "Dotted Bounce", values: { sync: 7, stages: 3, mode: 1, feedback: 0.55, depth: 0.1, mix: 0.36 } },
  { name: "Long and Murky", values: { time: 780, stages: 2, feedback: 0.62, lowCut: 110, depth: 0.16, rate: 0.35, mix: 0.4 } },
  { name: "Double Track", values: { time: 28, stages: 0, feedback: 0, spread: 0.3, depth: 0.32, rate: 0.7, mix: 0.45, output: -2 } },
  { name: "Hollow Chorus", values: { time: 20, stages: 1, feedback: 0.55, depth: 0.45, rate: 0.28, mix: 0.5, output: -2 } },
  { name: "Broken Clock", values: { time: 520, stages: 0, filter: 0.6, feedback: 0.5, compander: 0, clockNoise: 0.35, hiss: 0.35, lowCut: 150, mix: 0.4 } },
  { name: "Edge of Howl", values: { time: 300, stages: 2, feedback: 1.04, drive: 6, lowCut: 180, highCut: 3500, depth: 0.2, rate: 0.2, glide: 400, mix: 0.33 } },
  { name: "Worn Tape", values: { time: 410, stages: 3, drive: 9, feedback: 0.5, highCut: 4200, lowCut: 120, depth: 0.3, rate: 1.3, hiss: 0.25, amount: 0.6, mix: 0.4, output: -2 } },
];
