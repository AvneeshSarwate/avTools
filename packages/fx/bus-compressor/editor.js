import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

export const registerBusCompressorEditor = () => defineFxEditor("bus-compressor-editor", {
  DEF, PRESETS, METERS, width: 640, maxWidth: 700, accent: "#5FC3A8",
  layout: (ui) => ui.row(
    ui.panel("In", ui.knob("input"), ui.meter(["inL", "inR"], { height: 112 })),
    ui.panel("Curve", transfer(ui), ui.column(ui.knob("threshold", { size: 32 }), ui.row(ui.knob("ratio"), ui.knob("knee")), { style: "align-items:center" }), { grow: 1 }),
    ui.panel("Time", ui.column(
      ui.row(timed(ui, "attack", "autoAttack"), timed(ui, "release", "autoRelease")),
      ui.toggle("lookahead"), { style: "gap:12px" })),
    ui.panel("Out", ui.row(timed(ui, "makeup", "autoMakeup", false), ui.knob("mix"), { style: "align-items:flex-start" }),
      ui.meter("reduction", { label: "GR", down: true, min: 0, max: 24, height: 98 }), ui.meter(["outL", "outR"], { label: "Out", height: 98 })),
  ),
});

/** A knob with the switch that takes over from it (or adds to it) below. */
const timed = (ui, key, auto, replaces = true) => {
  const knob = ui.knob(key);
  if (replaces) ui.follow((v) => v[auto], (on) => (knob.style.opacity = on ? 0.35 : 1));
  return ui.column(knob, ui.toggle(auto, { label: "Auto" }), { style: "width:52px;align-items:center" });
};

const FLOOR = -60;

/** Level in against level out, with where the sound is now; dragging it moves threshold and ratio. */
const transfer = (ui) => ui.canvas({
  height: 134,
  title: "drag across for the threshold, up and down for the ratio",
  down: (x0, y0) => {
    const from = { threshold: ui.get("threshold"), slope: 1 / ui.get("ratio") };
    return {
      move: (x, y) => ui.edit({
        threshold: from.threshold + (x - x0) * -FLOOR,
        ratio: 1 / Math.max(1 / 24, Math.min(1, from.slope - (y - y0) * 1.2)),
      }),
    };
  },
  draw: (c, { width: w, height: h, values: v, meters, accent }) => {
    const [x, y] = [(db) => (w * (db - FLOOR)) / -FLOOR, (db) => h - (h * (db - FLOOR)) / -FLOOR];
    c.strokeStyle = "#262626";
    c.beginPath();
    for (let db = -48; db < 0; db += 12) {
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

    const slope = v.ratio > 23.9 ? -1 : 1 / v.ratio - 1;
    const out = (level) => {
      const over = level - v.threshold;
      const half = v.knee / 2;
      const change = over <= -half ? 0 : over <= half ? (0.5 * slope * (over + half) ** 2) / v.knee : slope * over;
      return level + 20 * Math.log10(v.mix * 10 ** ((change + v.makeup) / 20) + 1 - v.mix);
    };
    c.strokeStyle = accent;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let px = 0; px <= w; px += 1) c.lineTo(px, y(out(FLOOR + (px / w) * -FLOOR)));
    c.stroke();
    const now = Math.max(meters[0], meters[1]) + v.input;
    if (now > FLOOR && (meters[0] || meters[1])) {
      c.fillStyle = "#DCDCDC";
      c.beginPath();
      c.arc(x(Math.min(now, 0)), Math.max(3, y(out(now))), 3, 0, 7);
      c.fill();
    }
  },
});
