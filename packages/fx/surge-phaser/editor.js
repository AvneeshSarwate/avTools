import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const RIGHT = "#7FA7D9";

export const registerSurgePhaserEditor = () => defineFxEditor("surge-phaser-editor", {
  DEF, PRESETS, METERS, width: 600, accent: "#B58CF0",
  layout: (ui) => [
    ui.row(
      ui.panel("Sweep",
        ui.column(ui.menu("wave", { label: null, width: 104 }), ui.row(ui.toggle("sync"), ui.menu("division", { label: null, width: 64 }), { style: "gap:4px" })),
        ui.knob("rate", { size: 40 }), ui.knob("depth"), ui.knob("stereo"),
        ui.row(ui.toggle("hold"), ui.knob("position"), { style: "gap:2px" }), { grow: 1 }),
      ui.panel("Out", ui.knob("width"), ui.knob("mix", { size: 40 })),
    ),
    ui.panel(null, notches(ui)),
    ui.row(
      ui.panel("Stages", ui.knob("stages"), ui.knob("center"), ui.knob("spread"), ui.knob("sharpness"), ui.knob("feedback"), { grow: 1 }),
      ui.panel("Tone", ui.toggle("toneOn"), ui.knob("tone")),
    ),
  ],
  style: ".body { justify-content: space-between; }",
});

const RATE = 48000;

/** What the effect does to each frequency with the sweep at `lfo`, as Phaser.h sets its filters. */
function response(v, lfo) {
  const omega = (octaves) => (2 * Math.PI * 440 * 2 ** octaves) / RATE;
  // A filter as [b0, b1, b2, a0, a1, a2].
  const filter = (at, q, b) => {
    const [cos, alpha] = [Math.cos(at), Math.sin(at) / (2 * q)];
    return [...b(cos, alpha), 1 + alpha, -2 * cos, 1 - alpha];
  };
  const stages = [];
  for (let i = 0; i < v.stages; i += 1) {
    const at = omega(v.stages < 2 ? 2 * v.center + 1.5 / 12 + 2 * lfo : 2 * v.center + v.spread * 2 ** ((2 * (i + 1)) / v.stages) + (2 / (i + 1)) * lfo);
    if (at <= Math.PI) stages.push(filter(at, 1 + 0.8 * v.sharpness, (cos, alpha) => [1 - alpha, -2 * cos, 1 + alpha]));
  }
  const tone = [];
  if (v.toneOn) {
    const [low, high] = [v.tone > 0 ? 67 : 67 + 79 * v.tone, v.tone > 0 ? -33 + 100 * v.tone : -33];
    tone.push(filter(omega(low / 12 - 2), 0.707, (cos) => [(1 - cos) / 2, 1 - cos, (1 - cos) / 2]));
    tone.push(filter(omega(high / 12 - 2), 0.707, (cos) => [(1 + cos) / 2, -1 - cos, (1 + cos) / 2]));
  }
  const through = (filters, w, [re, im]) => {
    const [c1, s1, c2, s2] = [Math.cos(w), -Math.sin(w), Math.cos(2 * w), -Math.sin(2 * w)];
    for (const [b0, b1, b2, a0, a1, a2] of filters) {
      const [nr, ni, dr, di] = [b0 + b1 * c1 + b2 * c2, b1 * s1 + b2 * s2, a0 + a1 * c1 + a2 * c2, a1 * s1 + a2 * s2];
      const size = dr * dr + di * di;
      const [hr, hi] = [(nr * dr + ni * di) / size, (ni * dr - nr * di) / size];
      [re, im] = [re * hr - im * hi, re * hi + im * hr];
    }
    return [re, im];
  };
  return (hz) => {
    const w = (2 * Math.PI * hz) / RATE;
    let [re, im] = through(stages, w, [1, 0]);
    // The feedback is a sample late.
    const fb = 0.95 * v.feedback;
    const [lr, li] = [1 - fb * (re * Math.cos(w) + im * Math.sin(w)), -fb * (im * Math.cos(w) - re * Math.sin(w))];
    const size = lr * lr + li * li;
    [re, im] = through(tone, w, [(re * lr + im * li) / size, (im * lr - re * li) / size]);
    return 20 * Math.log10(Math.hypot(1 - v.mix + v.mix * re, v.mix * im) + 1e-6);
  };
}

const notches = (ui) => ui.canvas({
  height: 104,
  title: "what gets through at each frequency, now: left (purple) and right (blue), 20 Hz to 20 kHz",
  draw: (c, { width, height, values, meters, accent }) => {
    const [top, bottom] = [15, -33];
    const x = (hz) => (width * Math.log10(hz / 20)) / 3;
    const y = (db) => (height * (top - Math.max(bottom, Math.min(top, db)))) / (top - bottom);
    c.strokeStyle = "#2E2E2E";
    c.fillStyle = "#6A6A6A";
    c.font = "9px system-ui";
    c.beginPath();
    for (const [hz, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      c.moveTo(x(hz), 0);
      c.lineTo(x(hz), height);
      c.fillText(name, x(hz) + 3, height - 3);
    }
    c.moveTo(0, y(0));
    c.lineTo(width, y(0));
    c.stroke();
    const line = (lfo, colour) => {
      const gain = response(values, lfo);
      c.beginPath();
      for (let at = 0; at <= width; at += 1.5) c.lineTo(at, y(gain(20 * 1000 ** (at / width))));
      c.strokeStyle = colour;
      c.lineWidth = 1.5;
      c.stroke();
    };
    if (meters[0] !== meters[1]) line(meters[1], RIGHT);
    line(meters[0], accent);
  },
});
