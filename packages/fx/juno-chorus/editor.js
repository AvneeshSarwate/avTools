import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const RIGHT = "#E88C6A";
// Hz and ms of each switch position, as in the C++.
const RATES = [0, 0.514, 0.842, 7.85];
const DEPTHS = [0, 2.13, 1.71, 0.236];

export const registerJunoChorusEditor = () => defineFxEditor("juno-chorus-editor", {
  DEF, PRESETS, METERS, width: 760, accent: "#6FB7E8",
  layout: (ui) => ui.row(
    ui.panel("Chorus",
      ui.segments("mode", { vertical: true }),
      ui.column(
        ui.row(sweep(ui)),
        ui.text((v) => (v.mode ? `${(RATES[v.mode] * v.rate).toFixed(2)} Hz, ±${(DEPTHS[v.mode] * v.depth).toFixed(2)} ms` : "off")),
        { style: "flex:1;gap:4px" }),
      ui.knob("rate"), ui.knob("depth"), { grow: 1 }),
    ui.panel("Circuit", ui.knob("drive"), ui.knob("noise")),
    ui.panel("Out", ui.toggle("stereo"), ui.knob("mix"), ui.knob("output")),
  ),
});

/** The two delays over the last four seconds. */
const sweep = (ui) => ui.canvas({
  height: 58,
  title: "the delay of the left (blue) and right (orange) side over four seconds, 0 to 7 ms",
  draw: (c, { width, height, values: v, meters, accent }) => {
    const [hz, depth] = [RATES[v.mode] * v.rate, DEPTHS[v.mode] * v.depth];
    const now = meters[0] ?? 0;
    for (const [side, colour] of [[-1, RIGHT], [1, accent]]) {
      c.beginPath();
      for (let x = 0; x <= width; x += 0.5) {
        const phase = (((now - 4 * hz * (1 - x / width)) % 1) + 1) % 1;
        const lfo = v.mode === 3 ? Math.sin(2 * Math.PI * phase) : 1 - 4 * Math.abs(phase - 0.5);
        c.lineTo(x, height * (1 - ((3.3 + side * depth * lfo) * (1 - side * 0.015)) / 7));
      }
      c.globalAlpha = v.mode ? 1 : 0.3;
      c.strokeStyle = colour;
      c.lineWidth = 1.25;
      c.stroke();
    }
    c.globalAlpha = 1;
  },
});
