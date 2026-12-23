import { defineFxEditor, fromUnit, toUnit } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";
import { gainAt } from "./network.js";

const CUT = "#7FA7D9";

export const registerPassiveEqEditor = () => defineFxEditor("passive-eq-editor", {
  DEF, PRESETS, width: 780, accent: "#F0A64B",
  layout: (ui) => [
    ui.panel(null, curve(ui)),
    ui.row(
      ui.panel("Low", ui.segments("loFreq", { vertical: true }), ui.knob("loBoost"), both(ui), ui.knob("loCut"), { grow: 1, head: unit("Hz · boost and cut together") }),
      ui.panel("High boost", ui.column(
        ui.segments("hiFreq"),
        ui.row(ui.knob("hiBoost"), ui.knob("hiWidth"), { style: "justify-content:space-evenly" }), { style: "flex:1" }), { grow: 1, head: unit("kHz") }),
      ui.panel("High cut", ui.segments("hiCutFreq", { vertical: true }), ui.knob("hiCut"), { grow: 1, head: unit("kHz") }),
      ui.panel("Out", ui.knob("output"), { grow: 1 }),
    ),
  ],
  style: ".body { justify-content: space-evenly; } .hint { font-weight: 400; letter-spacing: 0; color: var(--faint); }",
});

const unit = (text) => {
  const node = document.createElement("span");
  node.className = "hint";
  node.textContent = text;
  return node;
};

/** Boost to the right, cut upwards: one drag does both. */
const both = (ui) => {
  const [boost, cut] = [ui.param("loBoost"), ui.param("loCut")];
  return ui.canvas({
    width: 84,
    height: 72,
    title: "low boost and cut in one drag: right boosts, up cuts. Both at once lift the bass and hollow out the low mids above it",
    down: (x, y) => {
      const move = (px, py) => ui.edit({ loBoost: fromUnit(boost, px), loCut: fromUnit(cut, 1 - py) });
      move(x, y);
      return { move };
    },
    draw: (c, { width, height, values: v, accent }) => {
      const [x, y] = [toUnit(boost, v.loBoost), 1 - toUnit(cut, v.loCut)];
      c.font = "9px system-ui";
      c.fillStyle = "#6A6A6A";
      c.fillText("cut ↑", 4, 11);
      c.textAlign = "right";
      c.fillText("boost →", width - 4, height - 4);
      c.textAlign = "left";
      const [px, py] = [5 + x * (width - 10), 5 + y * (height - 10)];
      c.lineWidth = 1;
      c.strokeStyle = accent;
      c.beginPath();
      c.moveTo(5, py);
      c.lineTo(px, py);
      c.stroke();
      c.strokeStyle = CUT;
      c.beginPath();
      c.moveTo(px, height - 5);
      c.lineTo(px, py);
      c.stroke();
      c.fillStyle = "#DCDCDC";
      c.beginPath();
      c.arc(px, py, 4, 0, 7);
      c.fill();
    },
  });
};

/** The response, and when the lows are both boosted and cut, what each would do alone. */
const curve = (ui) => ui.canvas({
  height: 124,
  title: "the response of the circuit, 20 Hz to 20 kHz; dashed: the low boost alone and the low cut alone",
  draw: (c, { width, height, values: v, accent }) => {
    const [top, bottom] = [21, -21];
    const x = (hz) => (width * Math.log10(hz / 20)) / 3;
    const y = (db) => (height * (top - Math.max(bottom, Math.min(top, db)))) / (top - bottom);
    c.font = "9px system-ui";
    c.lineWidth = 1;
    c.strokeStyle = "#2A2A2A";
    c.fillStyle = "#6A6A6A";
    c.beginPath();
    for (const [hz, name] of [[50], [100, "100"], [200], [500], [1000, "1k"], [2000], [5000], [10000, "10k"]]) {
      c.moveTo(x(hz), 0);
      c.lineTo(x(hz), height);
      if (name) c.fillText(name, x(hz) + 3, height - 4);
    }
    for (const db of [-12, 0, 12]) {
      c.moveTo(0, y(db));
      c.lineTo(width, y(db));
      c.fillText(`${db > 0 ? "+" : ""}${db}`, 4, y(db) - 3);
    }
    c.stroke();
    const trace = (values, colour) => {
      c.beginPath();
      for (let at = 0; at <= width; at += 1.5) c.lineTo(at, y(gainAt(20 * 1000 ** (at / width), values)));
      c.strokeStyle = colour;
      c.stroke();
    };
    if (v.loBoost > 0.02 && v.loCut > 0.02) {
      c.setLineDash([3, 3]);
      c.globalAlpha = 0.55;
      trace({ ...v, loCut: 0 }, accent);
      trace({ ...v, loBoost: 0 }, CUT);
      c.setLineDash([]);
      c.globalAlpha = 1;
    }
    c.lineWidth = 1.75;
    trace(v, accent);
    c.lineTo(width, y(0));
    c.lineTo(0, y(0));
    c.fillStyle = `${accent}22`;
    c.fill();
  },
});
