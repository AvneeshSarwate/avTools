import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

export const registerCharacterCompressorEditor = () => defineFxEditor("character-compressor-editor", {
  DEF, PRESETS, METERS, width: 860, maxWidth: 940, accent: "#E0925A",
  style: ".choices { display: grid; grid-template-columns: auto auto; gap: 9px 8px; align-items: center; } .choices .lamp { flex: 1; } .big .lamp { flex: 1; }",
  layout: (ui) => ui.row(
    ui.panel("Detector hears", ui.column(
      ui.row(ui.knob("highpass"), ui.knob("lowpass")),
      ui.row(ui.knob("trim"), ui.knob("link")),
      row(ui, "big", ui.toggle("external"), ui.toggle("listen")))),
    ui.panel("Character", choices(ui, "design", "detector", "curve", "stage")),
    ui.panel("Curve", transfer(ui), ui.column(ui.knob("threshold", { size: 32 }), ui.row(ui.knob("ratio"), ui.knob("knee")), { style: "align-items:center" }), { grow: 1 }),
    ui.panel("Time", ui.column(ui.knob("attack"), ui.knob("release"), { style: "gap:14px" })),
    ui.panel("Out", ui.meter(["inL", "inR"], { label: "In", height: 112 }), change(ui),
      ui.column(ui.knob("makeup"), ui.toggle("autoMakeup"), ui.knob("mix"), { style: "align-items:center" }), ui.meter(["outL", "outR"], { label: "Out", height: 112 })),
  ),
});

const row = (ui, name, ...children) => {
  const node = ui.row(...children);
  node.classList.add(name);
  return node;
};

const choices = (ui, ...keys) => {
  const node = document.createElement("div");
  node.className = "choices";
  node.append(...keys.flatMap((key) => [ui.label(key), ui.segments(key)]));
  return node;
};

/** Gain change: down from the top, or up from the bottom when it expands. */
const change = (ui) => {
  const at = ["changeL", "changeR"].map((m) => METERS.indexOf(m));
  const node = ui.canvas({
    width: 18, height: 112, title: "gain change, to 24 dB",
    draw: (c, { width, height: h, meters, accent }) => {
      c.fillStyle = accent;
      at.forEach((i, k) => {
        const f = Math.min(1, Math.abs(meters[i]) / 24) * (h - 2);
        c.fillRect(1 + (k * (width - 2)) / 2, meters[i] > 0 ? h - 1 - f : 1, (width - 2) / 2 - 1, f);
      });
    },
  });
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = "GR";
  return ui.column(label, node, { style: "gap:1px;align-items:center" });
};

const FLOOR = -72;

/** The gain computer: dB to add (or, for a ratio below 1, to be negated). */
const reduction = (v, level) => {
  const amount = 1 - 1 / (v.ratio < 1 ? 1 / v.ratio : v.ratio);
  const over = level - v.threshold;
  const half = v.knee / 2;
  if (over <= -half) return 0;
  return over >= half ? over * amount : ((over + half) ** 2 / (2 * v.knee)) * amount;
};

/** The level that comes out in the long run, wet and dry together. */
const settled = (v, level) => {
  const sign = v.ratio < 1 ? 1 : -1;
  const compensation = -sign * (reduction(v, 0) / 2);
  const makeup = v.makeup + (v.autoMakeup ? compensation : 0);
  let gr = reduction(v, level + v.trim);
  if (v.design === 1) {
    // Fed from the output, it settles where the two agree.
    let [low, high] = [0, 120];
    for (let i = 0; i < 24; i += 1) {
      gr = (low + high) / 2;
      const boost = sign > 0 ? Math.min(gr, 24) : -gr;
      if (reduction(v, level + v.trim + boost + makeup) > gr) low = gr;
      else high = gr;
    }
  }
  const wet = (sign > 0 ? Math.min(gr, 24) : -gr) + makeup;
  return level + 20 * Math.log10(v.mix * 10 ** (wet / 20) + 1 - v.mix);
};

/** Level in against level out, with where the sound is now; dragging it moves threshold and ratio. */
const transfer = (ui) => ui.canvas({
  height: 146,
  title: "drag across for the threshold, up and down for the ratio",
  down: (x0, y0) => {
    const from = { threshold: ui.get("threshold"), slope: 1 / ui.get("ratio") };
    return {
      move: (x, y) => ui.edit({
        threshold: from.threshold + (x - x0) * -FLOOR,
        ratio: 1 / Math.max(1 / 20, Math.min(2, from.slope - (y - y0) * 1.2)),
      }),
    };
  },
  draw: (c, { width: w, height: h, values: v, meters, accent }) => {
    const [x, y] = [(db) => (w * (db - FLOOR)) / -FLOOR, (db) => h - (h * (db - FLOOR)) / -FLOOR];
    c.strokeStyle = "#262626";
    c.beginPath();
    for (let db = FLOOR + 12; db < 0; db += 12) {
      c.moveTo(x(db), 0);
      c.lineTo(x(db), h);
      c.moveTo(0, y(db));
      c.lineTo(w, y(db));
    }
    c.stroke();
    c.strokeStyle = "#3C3C3C";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(w, 0);
    c.stroke();
    c.setLineDash([2, 3]);
    c.beginPath();
    c.moveTo(x(v.threshold), 0);
    c.lineTo(x(v.threshold), h);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = accent;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let px = 0; px <= w; px += 1) c.lineTo(px, y(settled(v, FLOOR + (px / w) * -FLOOR)));
    c.stroke();
    const now = Math.max(meters[0], meters[1]);
    if (now > FLOOR && (meters[0] || meters[1]) && !v.external) {
      c.fillStyle = "#DCDCDC";
      c.beginPath();
      c.arc(x(Math.min(now, 0)), Math.max(3, y(settled(v, now))), 3, 0, 7);
      c.fill();
    }
  },
});
