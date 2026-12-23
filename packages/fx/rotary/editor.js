import { defineFxEditor, el } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const DRUM = "#7FA9C9";

export const registerRotaryEditor = () => defineFxEditor("rotary-editor", {
  DEF, PRESETS, METERS, width: 820, maxWidth: 900, accent: "#E8A54B", style: `
    .lever .segments { gap: 3px; }
    .lever .lamp { width: 82px; height: 34px; font-size: 13px; letter-spacing: 0.04em; }
    .wide .body { justify-content: space-between; }
    .stage .number { gap: 0; justify-content: space-between; }
    .stage .number .label { width: 32px; }
    .stage .box { flex: none; width: 100px; }
    .stage select { height: 17px; }
  `,
  layout: (ui) => [
    ui.row(
      ui.panel("Speed", el("div.lever", {}, ui.segments("speed", { vertical: true })), rotors(ui), { grow: 1 }),
      ui.panel("Horn", ui.knob("hornLevel", { size: 36 }), ui.knob("leak"), ui.knob("hornMics")),
      ui.panel("Drum", ui.knob("drumLevel", { size: 36 }), ui.knob("drumMics")),
      ui.panel("Out", ui.knob("mix"), ui.knob("output")),
    ),
    wide(ui,
      ui.panel("Horn Motor", ...["hornSlow", "hornFast", "hornAccel", "hornDecel", "hornBrake"].map((key) => ui.knob(key)), { grow: 1, head: ui.segments("hornMotor") }),
      ui.panel("Drum Motor", ...["drumSlow", "drumFast", "drumAccel", "drumDecel", "drumBrake"].map((key) => ui.knob(key)), { grow: 1, head: ui.segments("drumMotor") }),
    ),
    wide(ui,
      ui.panel("Preamp", ...["drive", "driveBass", "driveBias", "driveSag", "driveFeedback", "driveLevel"].map((key) => ui.knob(key)), { grow: 1, head: ui.toggle("driveOn", { label: "On" }) }),
      ui.panel("Cabinet and Microphones", ...["micDist", "micAngle", "hornRadius", "drumRadius", "hornX", "hornZ"].map((key) => ui.knob(key)), { grow: 1 }),
    ),
    ui.row(
      ui.panel("Filters", curves(ui), { grow: 1 }),
      stage(ui, "Horn 1", "a"),
      stage(ui, "Horn 2", "b"),
      stage(ui, "Drum", "d"),
    ),
  ],
});

const wide = (ui, ...panels) => {
  const row = ui.row(...panels);
  row.classList.add("wide");
  return row;
};

const stage = (ui, title, key) => {
  const panel = ui.panel(title, ui.menu(`${key}Type`, { label: "Type", width: 100 }),
    ...["Freq", "Q", "Gain"].map((label) => ui.box(key + label, { label })), { column: true });
  panel.classList.add("stage");
  return panel;
};

/** Horn and drum from above, the listener below, turning as they are heard to. */
const rotors = (ui) => {
  const kinds = [
    { name: "horn", angle: 0, rpm: 2, way: -1 },
    { name: "drum", angle: 1, rpm: 3, way: 1 },
  ].map((k) => ({ ...k, shown: 0, told: 0, toldAt: -1 }));
  let last = 0;
  return ui.canvas({
    height: 118,
    animate: true,
    title: "horn and drum from above, with their microphones; the front is at the bottom",
    draw: (c, { width, height, values: v, meters, time, accent }) => {
      const passed = Math.min(0.1, time - last);
      last = time;
      kinds.forEach((k, i) => {
        // The meters come 30 times a second: carry on in between, and stop when they do.
        if (meters[k.angle] !== k.told) [k.told, k.toldAt] = [meters[k.angle], time];
        const speed = time - k.toldAt < 0.25 ? (k.way * meters[k.rpm]) / 60 : 0;
        k.shown += speed * passed;
        const off = k.told + speed * (time - k.toldAt) - k.shown;
        k.shown += 0.25 * (off - Math.round(off));
        rotor(c, { ...k, speed, x: width * (0.27 + 0.5 * i), y: height / 2, colour: i ? DRUM : accent, v });
        c.fillStyle = "#9C9C9C";
        c.font = '10px "Fira Sans", "Inter", system-ui, sans-serif';
        c.textAlign = "left";
        c.fillText(k.name, 6 + (width / 2) * i, 14);
        if (k.toldAt >= 0) c.fillText(`${Math.round(meters[k.rpm])} rpm`, 6 + (width / 2) * i, height - 7);
      });
    },
  });
};

const rotor = (c, { name, shown, speed, x, y, colour, v }) => {
  const horn = name === "horn";
  const TURN = 2 * Math.PI;
  // Turns clockwise from the bottom, as a canvas angle.
  const at = (turns) => (turns + 0.25) * TURN;
  const size = Math.max(12, 42 * Math.sqrt((horn ? v.hornRadius : v.drumRadius) / 50));
  c.fillStyle = "#202020";
  c.beginPath();
  c.arc(x, y, size, 0, TURN);
  c.fill();
  // A trail as long as a 24th of a second.
  const trail = Math.min(0.9, Math.abs(speed) / 24);
  const open = horn ? 0.07 : 0.2;
  const wedge = (from, to, alpha) => {
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, size, at(from), at(to));
    c.fill();
    c.globalAlpha = 1;
  };
  c.fillStyle = colour;
  if (trail > 0.02) {
    if (speed > 0) wedge(shown - open - trail, shown + open, 0.25);
    else wedge(shown - open, shown + open + trail, 0.25);
  }
  wedge(shown - open, shown + open, 1);
  if (horn) wedge(shown + 0.47, shown + 0.53, 0.4); // the other end, which is a dummy
  // Microphones: 180 degrees is left and right, 0 both in front.
  const away = horn ? v.micAngle / 720 : 0.25;
  for (const side of [away, -away]) {
    const r = size + 5 + (v.micDist - 9) * 0.06;
    c.fillStyle = "#DCDCDC";
    c.beginPath();
    c.arc(x + r * Math.cos(at(side)), y + r * Math.sin(at(side)), 2.5, 0, TURN);
    c.fill();
  }
};

/** The filters in front of the horn, and the drum's. */
const curves = (ui) => ui.canvas({
  height: 92,
  title: "what reaches the horn, and the drum",
  draw: (c, { width: w, height: h, values: v, accent }) => {
    const [top, bottom] = [18, -48];
    const y = (db) => (h * (top - Math.min(top, Math.max(bottom - 5, db)))) / (top - bottom);
    const x = (hz) => (w * Math.log10(hz / 20)) / 3;
    c.lineWidth = 1;
    c.strokeStyle = "#2E2E2E";
    c.beginPath();
    for (const hz of [100, 1000, 10000]) { c.moveTo(x(hz), 0); c.lineTo(x(hz), h); }
    c.moveTo(0, y(0));
    c.lineTo(w, y(0));
    c.stroke();
    c.fillStyle = "#6A6A6A";
    c.font = '9px "Fira Sans", "Inter", system-ui, sans-serif';
    c.textAlign = "left";
    for (const [hz, text] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) c.fillText(text, x(hz) + 3, h - 3);
    c.lineWidth = 1.5;
    for (const [keys, colour, name, row] of [[["d"], DRUM, "drum", 1], [["a", "b"], accent, "horn", 0]]) {
      const stages = keys.map((k) => coefficients(v[`${k}Type`], v[`${k}Freq`], v[`${k}Q`], v[`${k}Gain`]));
      c.strokeStyle = c.fillStyle = colour;
      c.beginPath();
      for (let i = 0; i <= w; i += 1) c.lineTo(i, y(stages.reduce((sum, s) => sum + decibels(s, 20 * 1000 ** (i / w)), 0)));
      c.stroke();
      c.fillText(name, 4, 10 + 11 * row);
    }
  },
});

const RATE = 48000;

/** eqCompute of b_whirl/eqcomp.c: [b0, b1, b2, a0, a1, a2]. */
const coefficients = (type, hz, q, db) => {
  const A = 10 ** (db / 40);
  const [s, c] = [Math.sin((2 * Math.PI * hz) / RATE), Math.cos((2 * Math.PI * hz) / RATE)];
  const alpha = s / (2 * q);
  const b = (Math.sqrt(A) / q) * s;
  const poles = [1 + alpha, -2 * c, 1 - alpha];
  return [
    () => [(1 - c) / 2, 1 - c, (1 - c) / 2, ...poles],
    () => [(1 + c) / 2, -(1 + c), (1 + c) / 2, ...poles],
    () => [s / 2, 0, -s / 2, ...poles],
    () => [alpha, 0, -alpha, ...poles],
    () => [1, -2 * c, 1, ...poles],
    () => [1 - alpha, -2 * c, 1 + alpha, ...poles],
    () => [1 + alpha * A, -2 * c, 1 - alpha * A, 1 + alpha / A, -2 * c, 1 - alpha / A],
    () => [A * (A + 1 - (A - 1) * c + b), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - b), A + 1 + (A - 1) * c + b, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - b],
    () => [A * (A + 1 + (A - 1) * c + b), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - b), A + 1 - (A - 1) * c + b, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - b],
  ][type]();
};

const decibels = ([b0, b1, b2, a0, a1, a2], hz) => {
  const w = (2 * Math.PI * hz) / RATE;
  const power = (p, q, r) => (p + q * Math.cos(w) + r * Math.cos(2 * w)) ** 2 + (q * Math.sin(w) + r * Math.sin(2 * w)) ** 2;
  return 10 * Math.log10(Math.max(1e-12, power(b0, b1, b2) / power(a0, a1, a2)));
};
