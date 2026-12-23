import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const RIGHT = "#7FA7D9";

export const registerVibeEditor = () => defineFxEditor("vibe-editor", {
  DEF, PRESETS, METERS, width: 780, accent: "#F0B04A",
  style: ".controls .body { justify-content: space-evenly; }",
  layout: (ui) => [
    ui.row(
      ui.panel("Lamps", lamps(ui)),
      ui.panel("Response", response(ui), { grow: 1 }),
    ),
    controls(ui,
      ui.panel("Lamp", ui.knob("rate", { size: 34 }), ui.knob("width"), ui.knob("depth"), { grow: 1 }),
      ui.panel("Stages", ui.knob("feedback"), { grow: 1 }),
      ui.panel("Stereo", ui.knob("phase"), ui.knob("cross"), ui.knob("pan"), { grow: 1 }),
      ui.panel("Out", ui.knob("mix"), ui.knob("output"), { grow: 1 }),
    ),
  ],
});

const controls = (ui, ...panels) => {
  const row = ui.row(...panels);
  row.classList.add("controls");
  return row;
};

/** Both lamps, and how bright they have been for the last two seconds. */
const lamps = (ui) => {
  const past = [];
  return ui.canvas({
    width: 230,
    height: 110,
    title: "the left lamp (amber) and the right one (blue), and their last two seconds",
    draw: (c, { height, width, meters, time, accent }) => {
      if (meters !== past.last) {
        past.last = meters;
        past.push([time, meters[0], meters[1]]);
        while (past.length && past[0][0] < time - 2) past.shift();
      }
      [[accent, meters[0], "L"], [RIGHT, meters[1], "R"]].forEach(([colour, light, name], i) => {
        const [x, y] = [30, height * (0.27 + 0.46 * i)];
        const glow = c.createRadialGradient(x, y, 2, x, y, 26);
        glow.addColorStop(0, colour);
        glow.addColorStop(1, `${colour}00`);
        c.globalAlpha = Math.min(1, light * 1.1);
        c.fillStyle = glow;
        c.fillRect(x - 26, y - 26, 52, 52);
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(x, y, 11, 0, 7);
        c.strokeStyle = "#5A5A5A";
        c.stroke();
        c.fillStyle = light > 0.5 ? "#141414" : "#9C9C9C";
        c.font = "10px sans-serif";
        c.textAlign = "center";
        c.fillText(name, x, y + 3.5);
        c.beginPath();
        for (const point of past) c.lineTo(width - 4 - ((time - point[0]) / 2) * (width - 68), height - 6 - point[i + 1] * (height - 12));
        c.strokeStyle = colour;
        c.lineWidth = 1.5;
        c.stroke();
        c.lineWidth = 1;
      });
    },
  });
};

// The four stages as they are for small signals, from the circuit's values
// (vibe.cpp) and the photocells' resistance.
const [R1, C2, GAIN] = [4700, 1e-6, -150 / 151];
const C1 = [0.015e-6, 0.22e-6, 470e-12, 0.0047e-6];
const SLOPE = 1 - 0.8 / 8.5 ** 2;
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const div = ([a, b], [c, d]) => { const m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; };
const add = ([a, b], [c, d]) => [a + c, b + d];
const scale = (k, [a, b]) => [k * a, k * b];

function wet(hz, cell, feedback) {
  const w = 2 * Math.PI * hz;
  const Rv = 4700 + cell;
  let through = [SLOPE, 0];
  let last;
  for (const c of C1) {
    const ratio = 1 + c / C2;
    const down = [ratio, w * (R1 + Rv) * c];
    const collector = div([GAIN * ratio, w * GAIN * Rv * c], down);
    const emitter = div([1, w * R1 * c], down);
    const coupling = div([1, w * Rv * C2], [1 + C2 / c, w * Rv * C2]);
    // out = coupling * (GAIN R1 / Rv + collector * (1 + out * 25 / cell))
    const out = div(mul(coupling, add([(GAIN * R1) / Rv, 0], collector)), add([1, 0], scale(-25 / cell, mul(coupling, collector))));
    last = mul(through, out);
    through = scale(SLOPE, mul(through, add(out, emitter)));
  }
  return div(through, add([1, 0], scale(-feedback * SLOPE, last)));
}

/** What each side does to the spectrum at this moment. */
const response = (ui) => ui.canvas({
  height: 110,
  title: "gain over frequency right now, left (amber) and right (blue)",
  draw: (c, { width, height, meters, values: v, accent }) => {
    const [top, bottom] = [15, -33];
    const y = (db) => (height * (top - Math.max(bottom, Math.min(top, db)))) / (top - bottom);
    c.strokeStyle = "#2E2E2E";
    c.fillStyle = "#6A6A6A";
    c.font = "9px sans-serif";
    c.beginPath();
    for (const [hz, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      const x = (width * Math.log10(hz / 20)) / 3;
      c.moveTo(x, 0);
      c.lineTo(x, height);
      c.fillText(name, x + 3, height - 4);
    }
    c.moveTo(0, y(0));
    c.lineTo(width, y(0));
    c.stroke();
    const pan = (side) => 1.3 * (1 - 1 / (10 * side ** 4 + 1));
    const [dry, amount] = [Math.min(1, 2 - 2 * v.mix), Math.min(1, 2 * v.mix)];
    // Before there is sound: both lamps half way.
    const cells = [meters[2] || 9000, meters[3] || 5000];
    [RIGHT, accent].forEach((colour, k) => {
      const own = 1 - k;
      c.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const hz = 20 * 1000 ** (x / width);
        const sides = [scale(pan(1 - v.pan), wet(hz, cells[0], v.feedback)), scale(pan(1 + v.pan), wet(hz, cells[1], v.feedback))];
        const mixed = add([dry, 0], scale(amount, add(scale(1 - Math.abs(v.cross), sides[own]), scale(v.cross, sides[1 - own]))));
        c.lineTo(x, y(v.output + 20 * Math.log10(Math.hypot(...mixed) + 1e-6)));
      }
      c.strokeStyle = colour;
      c.lineWidth = 1.5;
      c.stroke();
      c.lineWidth = 1;
    });
  },
});
