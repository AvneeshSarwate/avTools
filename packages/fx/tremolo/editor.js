import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const RIGHT = "#7FA7D9";

export const registerTremoloEditor = () => defineFxEditor("tremolo-editor", {
  DEF, PRESETS, METERS, width: 660, accent: "#E8735A",
  layout: (ui) => ui.row(
    ui.panel("Lamp", ui.segments("shape", { vertical: true }), ui.knob("rate", { size: 40 }), ui.knob("depth")),
    ui.panel("Level", swing(ui), { grow: 1 }),
    ui.panel("Out", ui.knob("phase"), ui.knob("mix"), ui.knob("output")),
  ),
});

const lfo = [
  (at) => 1 - Math.abs(1 - 2 * at),
  (at) => 0.5 + 0.5 * Math.cos(2 * Math.PI * at),
  (at) => (at < 0.5 ? 1 : 0),
];

/** One settled turn of the gain, as the photocell makes it (tremolo.cpp). */
function turn(v, steps) {
  const dt = Math.min(0.002, 1 / v.rate / steps);
  const alpha = (x) => dt / (dt + 0.06 * Math.exp(-2.4849 * x));
  const count = Math.round(1 / v.rate / dt);
  const gains = new Float32Array(count);
  let cell = 0;
  for (let round = 0; round < Math.max(2, Math.ceil(0.5 * v.rate)); round += 1) {
    for (let i = 0; i < count; i += 1) {
      const held = cell * (1 - alpha(cell));
      cell = held + alpha(held) * (1 - v.depth * (1 - lfo[v.shape](i / count))) ** 1.9;
      gains[i] = 1 - v.mix + (v.mix * 2700) / (Math.exp(13.8155 / Math.log(8.552 * cell + Math.E)) + 2700);
    }
  }
  return (at) => gains[Math.floor((at - Math.floor(at)) * count)];
}

/** Two turns of the level, left and right, and where it is now. */
const swing = (ui) => {
  let shown;
  let gain;
  return ui.canvas({
    height: 76,
    title: "two turns of the level: left (red) and right (blue)",
    draw: (c, { width, height, values: v, meters, accent }) => {
      const key = [v.shape, v.rate, v.depth, v.mix].join();
      if (key !== shown) [shown, gain] = [key, turn(v, 160)];
      const y = (g) => height - 3 - g * (height - 6);
      const line = (shift, colour) => {
        c.beginPath();
        for (let x = 0; x <= width; x += 1) c.lineTo(x, y(gain((2 * x) / width + shift)));
        c.strokeStyle = colour;
        c.lineWidth = 1.5;
        c.stroke();
        c.lineTo(width, height);
        c.lineTo(0, height);
        c.fillStyle = `${colour}1E`;
        c.fill();
      };
      c.fillStyle = "#2E2E2E";
      c.fillRect(width / 2, 0, 1, height);
      if (v.phase) line(v.phase / 360, RIGHT);
      line(0, accent);
      if (!meters[0]) return;
      const at = (meters[2] * width) / 2;
      [[v.phase ? v.phase / 360 : null, RIGHT], [0, accent]].forEach(([shift, colour]) => {
        if (shift === null) return;
        c.beginPath();
        c.arc(at, y(gain(meters[2] + shift)), 3.5, 0, 7);
        c.fillStyle = colour;
        c.fill();
      });
    },
  });
};
