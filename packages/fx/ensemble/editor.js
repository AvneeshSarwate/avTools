import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

/** The delay in ms that the knob asks for, as the C++ works it out. */
const delayOf = (v) => {
  const stages = 512 << v.stages;
  const ends = [stages / 44.1, Math.min(stages / 3, 100)].sort((a, b) => a - b);
  return ends[0] + v.delay * (ends[1] - ends[0]);
};
/** Where the modulations can take a voice: [shortest, longest] in ms. */
const reach = (v, i) => {
  const stages = 512 << v.stages;
  const clock = stages / 2 / delayOf(v);
  const by = (2 * v.range * v[`depth${i}`] * 0.25 * stages) / 1000;
  return [stages / 2 / (clock + by), stages / 2 / (clock - by)];
};

export const registerEnsembleEditor = () => defineFxEditor("ensemble-editor", {
  DEF, PRESETS, METERS, width: 960, accent: "#C9A2FF",
  style: ".voices { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 22px; flex: 1; } .voice { display: flex; gap: 8px; align-items: center; min-width: 0; } .voice > .lamp { width: 22px; padding: 0; } .voice.off > :not(:first-child) { opacity: 0.4; } .waves { gap: 5px; }",
  layout: (ui) => [
    ui.row(
      ui.panel("Input", ui.knob("input"), ui.segments("channels", { vertical: true })),
      ui.panel("Lines", ui.knob("delay"), ui.column(ui.label("stages"), ui.menu("stages", { label: null, width: 62 })), ui.knob("antiAlias"),
        { head: ui.text((v) => `${delayOf(v).toFixed(0)} ms, clock ${((512 << v.stages) / 2 / delayOf(v)).toFixed(1)} kHz`) }),
      ui.panel("Slow", ui.knob("slowRate"), ui.knob("slowRandom"), ...wave(ui, "slowWave"), { grow: 1 }),
      ui.panel("Fast", ui.knob("fastRate"), ui.knob("fastRandom"), ...wave(ui, "fastWave"), { grow: 1 }),
      ui.panel("Lowpass", ui.knob("cutoff"), ui.knob("q")),
      ui.panel("Out", ui.knob("dry"), ui.knob("wet"), ui.knob("output")),
    ),
    ui.row(
      ui.panel("Motion", ui.knob("range", { size: 40 })),
      ui.panel("Voices", voices(ui), { grow: 1, head: ui.text(() => "the marks show each delay as it moves") }),
    ),
  ],
});

const SHAPES = [(p) => (1 + Math.sin(2 * Math.PI * p)) / 2, (p) => +(p >= 0.5), (p) => 1 - p, (p) => p, (p) => 1 - Math.abs(1 - 2 * p)];
const wave = (ui, key) => [ui.column(ui.label(key, "Wave"), ui.menu(key, { label: null, width: 74 })), ui.canvas({
  height: 34,
  draw: (c, { width, height, values, accent }) => {
    c.strokeStyle = accent;
    c.lineWidth = 1.5;
    c.lineJoin = "round";
    c.beginPath();
    for (let x = 3; x <= width - 3; x += 0.5) c.lineTo(x, height - 5 - (height - 10) * SHAPES[values[key]]((2 * (x - 3)) / (width - 5) % 1));
    c.stroke();
  },
})];

const voices = (ui) => {
  const grid = document.createElement("div");
  grid.className = "voices";
  // 1 to 3 down the left, 4 to 6 down the right.
  for (const i of [1, 4, 2, 5, 3, 6]) {
    const line = document.createElement("div");
    line.append(ui.toggle(`on${i}`, { label: String(i) }), ui.box(`phase${i}`, { label: "Phase", width: 96 }), ui.box(`depth${i}`, { label: "Depth", width: 96 }),
      ui.canvas({ height: 16, draw: motion(i), title: "this voice's delay, and how far it moves" }),
      ui.row(ui.toggle(`left${i}`, { label: "L" }), ui.toggle(`right${i}`, { label: "R" }), { style: "gap:2px" }));
    ui.follow((v) => v[`on${i}`], (on) => (line.className = on ? "voice" : "voice off"));
    grid.append(line);
  }
  return grid;
};

const motion = (i) => (c, { width, height, values: v, meters, accent }) => {
  // The same scale for all six, to the widest that any is moved.
  const ends = [1, 2, 3, 4, 5, 6].map((k) => reach(v, k));
  const [a, b] = [Math.min(...ends.map((e) => e[0])) - 0.3, Math.max(...ends.map((e) => e[1])) + 0.3];
  const x = (ms) => 2 + ((width - 4) * (ms - a)) / (b - a);
  const [from, to] = reach(v, i);
  c.fillStyle = `${accent}30`;
  c.fillRect(x(from), 5, x(to) - x(from), height - 10);
  c.fillStyle = "#6A6A6A";
  c.fillRect(x(delayOf(v)) - 0.5, 3, 1, height - 6);
  if (meters[i - 1] > 0) {
    c.fillStyle = accent;
    c.fillRect(x(meters[i - 1]) - 1.5, 2, 3, height - 4);
  }
};
