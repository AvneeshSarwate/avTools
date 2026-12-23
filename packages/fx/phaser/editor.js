import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";
import { response } from "./response.js";

const RIGHT = "#E8A15C";

export const registerPhaserEditor = () => defineFxEditor("phaser-editor", {
  DEF, PRESETS, METERS, width: 760, accent: "#5FC9A8",
  layout: (ui) => [
    ui.row(
      ui.panel(null, notches(ui), { grow: 1 }),
      ui.panel("Out", ui.column(ui.row(ui.knob("mix"), ui.knob("output")), ui.toggle("level"))),
    ),
    ui.row(
      ui.panel("Sweep", ui.knob("rate", { size: 32 }), ui.toggle("fast"), ui.knob("depth"), ui.knob("skew"), { grow: 1 }),
      ui.panel("Feedback", ui.knob("feedback"), ui.knob("drive"), ui.knob("dirt"), ui.knob("thrash"), { grow: 1 }),
      ui.panel("Stages", ui.knob("stages"), ui.knob("modulation"), { grow: 1 }),
      ui.panel("Sides", ui.segments("stereo", { vertical: true }), ui.knob("offset"), ui.knob("ratio"), { grow: 1 }),
    ),
  ],
  style: ".body { justify-content: space-between; }",
});

const notches = (ui) => ui.canvas({
  height: 104,
  title: "what gets through at each frequency, now: left (green) and right (orange), 20 Hz to 20 kHz",
  draw: (c, { width, height, values: v, meters, accent }) => {
    const [top, bottom] = [v.level ? 9 : 27, v.level ? -39 : -33];
    const x = (hz) => (width * Math.log10(hz / 20)) / 3;
    const y = (db) => (height * (top - Math.max(bottom, Math.min(top, db)))) / (top - bottom);
    c.strokeStyle = "#2E2E2E";
    c.fillStyle = "#6A6A6A";
    c.font = "9px system-ui";
    c.beginPath();
    for (const [hz, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      c.moveTo(x(hz), 0);
      c.lineTo(x(hz), height);
      c.fillText(name, x(hz) + 3, height - 4);
    }
    c.moveTo(0, y(0));
    c.lineTo(width, y(0));
    c.stroke();
    c.lineWidth = 1.5;
    for (const [channel, colour] of [[1, RIGHT], [0, accent]]) {
      const gain = response(v, channel, meters[channel] ?? 0);
      c.strokeStyle = colour;
      c.beginPath();
      for (let at = 0; at <= width; at += 1) c.lineTo(at, y(gain(20 * 1000 ** (at / width))));
      c.stroke();
    }
  },
});
