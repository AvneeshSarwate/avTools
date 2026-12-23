import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";

export const registerPlateEditor = () => defineFxEditor("plate-editor", {
  DEF, PRESETS, width: 800, maxWidth: 920, accent: "#8FC7E8",
  style: ".idle { opacity: 0.35; } .row:last-child > .panel > .body { justify-content: space-evenly; }",
  layout: (ui) => {
    const [size, pitch] = [ui.knob("size", { size: 44 }), ui.knob("pitch")];
    ui.follow((v) => v.tuned, (tuned) => {
      size.classList.toggle("idle", !!tuned);
      pitch.classList.toggle("idle", !tuned);
    });
    const time = ui.text((v) => `rings for ${lasting(seconds(v, 0))}`);
    return [
      ui.row(
        ui.panel("Tank", size, ui.knob("decay", { size: 44 }), ui.knob("diffusion"),
          ui.column(ui.row(tail(ui)), ui.row(ui.toggle("hold"), ui.momentary("clear"), ui.space(), time), { style: "flex:1" }), { grow: 1 }),
        ui.panel("Tuned", ui.toggle("tuned", { label: "On" }), pitch),
      ),
      ui.row(
        ui.panel("In", ui.knob("send"), ui.knob("preDelay"), ui.knob("inLowCut"), ui.knob("inHighCut"), ui.toggle("diffuse"), { grow: 1 }),
        ui.panel("Damping", ui.knob("lowCut"), ui.knob("highCut"), { grow: 1 }),
        ui.panel("Movement", ui.knob("modRate"), ui.knob("modDepth"), ui.knob("modShape"), { grow: 1 }),
        ui.panel("Out", ui.knob("dry"), ui.knob("wet"), ui.segments("ceiling", { vertical: true }), { grow: 1 }),
      ),
    ];
  },
});

/** Seconds to fall 60 dB, at `hz` or (0) without the filters, at 48 kHz. */
function seconds(v, hz) {
  const scale = v.tuned ? 0.0025 * 2 ** ((60 - v.pitch) / 12) : v.size;
  const pass = (10794.5 / 29761) * (44.1 / 48) * scale;
  const kept = v.hold ? 1 : (1 - (0.8999 * (1 - v.decay) + 0.0001) ** 2) ** 2;
  let db = -20 * Math.log10(kept);
  if (hz && !v.hold) db += 10 * Math.log10(1 + (hz / v.highCut) ** 2) + 10 * Math.log10(1 + (v.lowCut / hz) ** 2);
  return db > 0 ? (60 * pass) / db : Infinity;
}

const lasting = (s) => (s > 600 ? "ever" : s >= 10 ? `${s.toFixed(0)} s` : s >= 0.1 ? `${s.toFixed(1)} s` : `${(1000 * s).toFixed(0)} ms`);

/** How lows, middle and highs die away. */
const tail = (ui) => ui.canvas({
  height: 58,
  title: "the tail over time, down to -60 dB: whole, and at 100 Hz and 5 kHz",
  draw: (c, { width, height, values: v, accent }) => {
    const longest = seconds(v, 1000);
    const span = [0.25, 0.5, 1, 2, 5, 10, 20, 50].find((s) => s >= longest * 0.9 + v.preDelay / 1000) ?? 100;
    const x = (t) => (width * t) / span;
    c.strokeStyle = "#262626";
    c.beginPath();
    for (let i = 1; i < 5; i += 1) {
      c.moveTo((width * i) / 5, 0);
      c.lineTo((width * i) / 5, height);
    }
    c.stroke();
    const start = v.preDelay / 1000;
    const line = (hz, colour, fill) => {
      const s = seconds(v, hz);
      const end = Math.min(span, start + s);
      c.beginPath();
      c.moveTo(x(start), height);
      c.lineTo(x(start), 4);
      c.lineTo(x(end), 4 + (height - 4) * Math.min(1, (end - start) / s));
      c.strokeStyle = colour;
      c.lineWidth = 1.5;
      c.stroke();
      if (!fill) return;
      c.lineTo(x(end), height);
      c.fillStyle = fill;
      c.fill();
    };
    line(1000, accent, `${accent}22`);
    line(100, "#C98F5A");
    line(5000, "#E8E8E8");
    c.font = "9px system-ui, sans-serif";
    c.textAlign = "right";
    [["low", "#C98F5A"], ["mid", accent], ["high", "#E8E8E8"]].forEach(([name, colour], i) => {
      c.fillStyle = colour;
      c.fillText(name, width - 5 - (2 - i) * 24, 11);
    });
    c.fillStyle = "#6A6A6A";
    c.fillText(span < 1 ? `${span * 1000} ms` : `${span} s`, width - 5, height - 4);
  },
});
