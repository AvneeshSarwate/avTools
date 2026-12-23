import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const RIGHT = "#7FA7D9";

export const registerSurgeFlangerEditor = () => defineFxEditor("surge-flanger-editor", {
  DEF, PRESETS, METERS, width: 600, accent: "#E9A15B",
  layout: (ui) => [
    ui.row(
      ui.panel("Sweep",
        ui.column(ui.menu("wave", { label: null, width: 104 }), ui.row(ui.toggle("sync"), ui.menu("division", { label: null, width: 64 }), { style: "gap:4px" })),
        ui.knob("rate", { size: 40 }), ui.knob("depth")),
      ui.panel("Combs", ui.knob("basePitch", { size: 40 }), ui.knob("voices"), ui.knob("spacing"), ui.knob("feedback"), ui.knob("damping", { label: "Damping" }), { grow: 1 }),
    ),
    ui.row(
      ui.panel("Tuning", tuning(ui), { grow: 1 }),
      ui.panel("Out", ui.menu("mode", { label: null, width: 116 }), ui.knob("width"), ui.knob("mix", { size: 40 })),
    ),
  ],
  style: ".body { justify-content: space-between; }",
});

/** Where the combs are tuned now, on a scale of 10 Hz to 20 kHz. */
const tuning = (ui) => ui.canvas({
  height: 62,
  title: "where each comb is tuned, now: left (orange, above) and right (blue, below)",
  draw: (c, { width, height, values: v, meters, accent }) => {
    // Without sound yet: where they are tuned at rest.
    const running = meters.some((m) => m > 0);
    const hz = (i) => (running ? meters[i] : v.basePitch * 2 ** (((i % 4) * v.spacing) / 12));
    const level = (i) => (running ? meters[8 + i] : v.mode > 1 ? Number(i % 4 === 0) : Math.min(1, Math.max(0, v.voices - (i % 4))));
    const x = (hz) => (width * Math.log10(Math.max(10, hz) / 10)) / Math.log10(2000);
    const middle = (height - 12) / 2;
    c.strokeStyle = "#2E2E2E";
    c.fillStyle = "#6A6A6A";
    c.font = "9px system-ui";
    c.beginPath();
    for (const [at, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      c.moveTo(x(at), 0);
      c.lineTo(x(at), height);
      c.fillText(name, x(at) + 3, height - 3);
    }
    c.moveTo(0, middle);
    c.lineTo(width, middle);
    c.stroke();
    for (let i = 0; i < 8; i += 1) {
      const long = (middle - 3) * Math.min(1, level(i));
      c.fillStyle = i < 4 ? accent : RIGHT;
      c.fillRect(Math.min(width - 3, x(hz(i))) - 1, i < 4 ? middle - long : middle, 3, long);
    }
  },
});
