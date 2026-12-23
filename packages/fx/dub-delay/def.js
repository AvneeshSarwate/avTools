export const DEF = {
  name: "dub-delay",
  title: "Dub Delay",
  credit: "after MDA DubDelay, Paul Kellett",
  license: "GPL-3.0-or-later",
  params: [
    { key: "time", name: "Time", min: 0, max: 7500, def: 375, unit: "ms", curve: 3, help: "moving it bends the pitch of the echoes, like tape" },
    { key: "feedback", name: "Feedback", min: -110, max: 110, def: 55, unit: "pct", help: "to the right the loop is limited, to the left it is clipped; past 100 % it feeds itself" },
    { key: "tone", name: "Tone", min: -100, max: 100, def: -20, unit: "pct", help: "each echo loses highs (left) or lows (right)" },
    { key: "lfoDepth", name: "Depth", min: 0, max: 1, def: 0, unit: "%", help: "how far the time wobbles" },
    { key: "lfoRate", name: "Rate", min: 0.01, max: 10, def: 0.3, unit: "Hz", curve: "log" },
    { key: "mix", name: "Mix", min: 0, max: 1, def: 0.4, unit: "%" },
    { key: "output", name: "Output", min: -12, max: 6, def: 0, unit: "dB" },
  ],
};

// The original has none; these are this port's.
export const PRESETS = [
  { name: "Default", values: {} },
  { name: "Dark Dub", values: { time: 420, feedback: 82, tone: -58, lfoDepth: 0.06, lfoRate: 0.25, mix: 0.45 } },
  { name: "Siren Loop", values: { time: 280, feedback: 104, tone: 34, lfoDepth: 0.12, lfoRate: 0.12, mix: 0.4 } },
  { name: "Crushed Echo", values: { time: 190, feedback: -92, tone: -30, mix: 0.45 } },
  { name: "Thin Radio", values: { time: 330, feedback: 70, tone: 78, mix: 0.4 } },
  { name: "Seasick", values: { time: 90, feedback: 45, tone: -40, lfoDepth: 0.35, lfoRate: 0.7, mix: 0.55 } },
  { name: "Slap", values: { time: 95, feedback: 12, tone: -25, mix: 0.3 } },
];
