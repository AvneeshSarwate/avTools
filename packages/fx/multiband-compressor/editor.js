import { defineFxEditor, el } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const COLORS = ["#D9705F", "#D9A24A", "#7DB86A", "#55A9C4", "#9A85D6"];
const METER = Object.fromEntries(METERS.map((name, i) => [name, i]));

export const registerMultibandCompressorEditor = () => defineFxEditor("multiband-compressor-editor", {
  DEF, PRESETS, METERS, width: 800, maxWidth: 980, accent: "#D9A24A",
  style: `
.band { flex: 1 1 0; min-width: 0; padding: 6px 8px; border-top: 2px solid var(--accent); display: grid; grid-template-columns: 52px 1fr; gap: 6px 10px; align-items: center; }
.band .range { grid-column: 1 / 3; display: flex; justify-content: space-between; white-space: nowrap; }
.band .range b { color: var(--accent); }
.band .buttons { display: flex; flex-direction: column; gap: 3px; }
.band .buttons .lamp { padding: 1px 6px; min-height: 15px; }`,
  layout: (ui) => [
    ui.row(ui.panel(null, ui.meter(["inL", "inR"], { label: "In", height: 136 }), spectrum(ui), ui.meter(["outL", "outR"], { label: "Out", height: 136 }), { grow: 1 })),
    ui.row(...COLORS.map((color, i) => band(ui, i, color))),
    ui.row(
      ui.panel("Every band", ui.column(ui.label("bands"), ui.segments("bands", { names: ["1", "2", "3", "4", "5"] }), ui.row(ui.toggle("bidirectional"), ui.toggle("coupled"))),
        ui.knob("threshold"), ui.knob("ratio"), ui.knob("release"), ui.knob("maxBoost", { label: "Most boost" }), { grow: 1 }),
      ui.panel("Out", ui.knob("input"), ui.knob("distortion"),
        ui.column(ui.menu("limit", { width: 88 }), ui.toggle("dcFilter")),
        ui.knob("gate"), ui.knob("output"), ui.knob("mix"), { grow: 1 }),
    ),
  ],
});

const hz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : v.toFixed(0));
/** Where the bands lie, as the DSP orders them: [from, to] in Hz. */
const edges = (v) => {
  const at = [20];
  for (let i = 1; i < v.bands; i += 1) at.push(Math.max(at[i - 1], v[`freq${i}`]));
  return [...at, 20000];
};

const band = (ui, i, color) => {
  const n = i + 1;
  const range = el("span.label");
  const node = el("section.panel.band", { style: `--accent:${color}` },
    el("div.range", {}, el("b", { textContent: `Band ${n}` }), range),
    ui.knob(`drive${n}`, { label: "Drive" }),
    el("div.buttons", {}, ui.toggle(`mute${n}`, { label: "Mute" }), ui.toggle(`solo${n}`, { label: "Solo" }), ui.toggle(`bypass${n}`, { label: "Bypass" })));
  ui.follow((v) => edges(v), (at) => {
    node.hidden = at.length < n + 1;
    if (!node.hidden) range.textContent = `${hz(at[i])} – ${hz(at[n])}`;
  });
  return node;
};

const x01 = (f) => Math.log10(f / 20) / 3;
const [TOP, BOTTOM] = [12, -60];

/** The bands over frequency: what goes in (grey), what the compressor makes of it, and the target. Crossovers and drives can be dragged. */
const spectrum = (ui) => {
  const node = ui.canvas({
    height: 150,
    title: "drag a line for a crossover; drag inside a band, up and down, for its drive",
    down: (x0, y0) => {
      const at = edges(ui.values);
      let near = 0;
      for (let i = 1; i < at.length - 1; i += 1) if (Math.abs(x01(at[i]) - x0) < Math.abs(x01(at[near]) - x0) || !near) near = i;
      if (near && Math.abs(x01(at[near]) - x0) < 0.02) {
        return { move: (x) => ui.edit({ [`freq${near}`]: Math.min(at[near + 1] / 1.1, Math.max(near > 1 ? at[near - 1] * 1.1 : 25, 20 * 1000 ** x)) }) };
      }
      const b = at.findIndex((f, i) => i > 0 && x01(f) > x0);
      if (b < 1) return null;
      const from = ui.get(`drive${b}`);
      return { move: (_, y) => ui.edit({ [`drive${b}`]: from - (y - y0) * (TOP - BOTTOM) }) };
    },
    draw: (c, { width: w, height: h, values: v, meters }) => {
      const y = (db) => (h * (TOP - Math.min(TOP, Math.max(BOTTOM, db)))) / (TOP - BOTTOM);
      const at = edges(v);
      const solo = at.slice(1).some((_, i) => v[`solo${i + 1}`]);
      c.font = "9px sans-serif";
      c.strokeStyle = "#232323";
      c.fillStyle = "#6A6A6A";
      c.beginPath();
      for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
        c.moveTo(w * x01(f), 0);
        c.lineTo(w * x01(f), h);
      }
      for (const db of [0, -12, -24, -36, -48]) {
        c.moveTo(0, y(db));
        c.lineTo(w, y(db));
      }
      c.stroke();
      for (let i = 0; i < at.length - 1; i += 1) {
        const n = i + 1;
        const [a, b] = [w * x01(at[i]) + 2, w * x01(at[i + 1]) - 2];
        if (b <= a) continue;
        const heard = solo ? v[`solo${n}`] : !v[`mute${n}`];
        const [level, change] = [meters[METER[`level${n}`]], meters[METER[`change${n}`]]];
        const playing = level !== 0 && level > BOTTOM;
        const color = COLORS[i];
        c.globalAlpha = heard ? 1 : 0.25;
        c.fillStyle = `${color}14`;
        c.fillRect(a, 0, b - a, h);
        if (playing) {
          c.fillStyle = "#4A4A4A";
          c.fillRect(a, y(level), b - a, h);
          // From where it was to where the compressor puts it.
          c.fillStyle = `${color}88`;
          c.fillRect(a, Math.min(y(level), y(level + change)), b - a, Math.abs(y(level + change) - y(level)));
          c.fillStyle = color;
          c.fillRect(a, y(level + change) - 1, b - a, 2);
        }
        c.textAlign = "center";
        c.fillStyle = "#DCDCDC";
        if (b - a > 34) c.fillText(v[`bypass${n}`] ? "bypass" : playing ? `${change > 0 ? "+" : ""}${change.toFixed(1)} dB` : String(n), (a + b) / 2, h - 5);
        c.globalAlpha = 1;
      }
      c.strokeStyle = "#9C9C9C";
      c.setLineDash([2, 3]);
      c.beginPath();
      c.moveTo(0, y(v.threshold));
      c.lineTo(w, y(v.threshold));
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = "#9C9C9C";
      c.textAlign = "left";
      c.fillText("target", 4, y(v.threshold) + (v.threshold > 0 ? 10 : -3));
      for (let i = 1; i < at.length - 1; i += 1) {
        const x = w * x01(at[i]);
        c.fillStyle = "#DCDCDC";
        c.fillRect(x - 0.75, 0, 1.5, h);
        c.beginPath();
        c.arc(x, 7, 4, 0, 7);
        c.fill();
      }
    },
  });
  node.addEventListener("pointermove", (event) => {
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    node.style.cursor = edges(ui.values).slice(1, -1).some((f) => Math.abs(x01(f) - x) < 0.02) ? "ew-resize" : "ns-resize";
  });
  return node;
};
