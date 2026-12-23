import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const BEATS = [0, 1 / 8, 1 / 6, 1 / 4, 3 / 8, 1 / 3, 1 / 2, 3 / 4, 2 / 3, 1, 3 / 2, 2];

/** Times in ms and the filters' corner in Hz; at 120 bpm until the sound says better. */
const now = (v, meters) => {
  if (meters?.[0] > 0) return [...meters];
  const time = v.sync ? Math.max(20, BEATS[v.sync] * 500) : v.time;
  return [time, time * (1 + v.spread), Math.min(14400, (v.filter * (512 << v.stages) * 1000) / time)];
};

export const registerBbdDelayEditor = () => defineFxEditor("bbd-delay-editor", {
  DEF, PRESETS, METERS, width: 770, accent: "#5FC9A8",
  layout: (ui) => [
    ui.row(
      ui.panel("Time", ui.knob("time", { size: 40 }), ui.column(ui.label("sync"), ui.menu("sync", { label: null, width: 72 })), ui.knob("glide")),
      ui.panel("Echoes", echoes(ui), { grow: 1, head: legend() }),
      ui.panel("Loop", ui.knob("feedback", { size: 40 }), ui.knob("lowCut"), ui.knob("highCut")),
    ),
    ui.row(
      ui.panel("Chip", ui.column(ui.label("stages"), ui.menu("stages", { label: null, width: 80 })), ui.knob("filter"), ui.knob("hiss"), ui.knob("clockNoise"), { grow: 1 }),
      ui.panel("Level", ui.knob("drive"), ui.knob("amount", { label: "Compander" }), ui.toggle("compander", { label: "On" }), { grow: 1 }),
      ui.panel("Wobble", ui.knob("rate"), ui.knob("depth")),
      ui.panel("Stereo", ui.segments("mode", { vertical: true }), ui.knob("spread"), ui.knob("width"), { grow: 1 }),
      ui.panel("Out", ui.knob("mix"), ui.knob("output")),
    ),
  ],
});

const legend = () => {
  const node = document.createElement("span");
  node.className = "readout";
  node.style.fontWeight = "400";
  node.textContent = "over 3 s; tall: bright, strong colour: loud";
  return node;
};

/** Left above, right below; as high as the echo is bright, as strong as it is loud. */
const echoes = (ui) => ui.canvas({
  height: 68,
  draw: (c, { width, height, values: v, meters, accent }) => {
    const [left, right, chip] = now(v, meters);
    const middle = height / 2;
    const x = (ms) => 6 + ((width - 12) * ms) / 3000;
    const tall = (hz) => (middle - 3) * Math.max(0.04, Math.log(hz / 100) / Math.log(200));
    c.font = "9px system-ui, sans-serif";
    c.fillStyle = "#6A6A6A";
    for (const s of [1, 2]) {
      c.fillRect(x(1000 * s), 0, 1, height);
      c.fillText(`${s} s`, x(1000 * s) + 3, height - 3);
    }
    c.fillStyle = "#2E2E2E";
    c.fillRect(0, middle, width, 1);
    c.fillStyle = "#DCDCDC";
    c.fillRect(x(0) - 1, middle - tall(20000), 2, 2 * tall(20000));
    c.fillStyle = accent;
    const loud = Math.min(1, 2 * v.mix);
    // Each pass through a line darkens it once more.
    const bright = (pass) => Math.min(v.highCut, chip) / Math.sqrt(pass);
    const bar = (ms, pass, up, level) => {
      c.globalAlpha = Math.min(1, level) ** 0.6;
      const h = tall(Math.max(120, bright(pass)));
      c.fillRect(x(ms) - 1.5, up ? middle - h : middle + 1, 3, h);
    };
    for (let k = 1, level = loud, ms = [0, 0]; k < 160 && level > 0.01; k += 1, level = Math.min(loud, level * v.feedback)) {
      if (v.mode) {
        ms[0] += k % 2 ? left : right;
        if (ms[0] > 3000) break;
        bar(ms[0], k, k % 2 === 1, level);
      } else {
        ms = [ms[0] + left, ms[1] + right];
        if (ms[0] > 3000) break;
        bar(ms[0], k, true, level);
        if (ms[1] <= 3000) bar(ms[1], k, false, level);
      }
    }
    c.globalAlpha = 1;
    const text = `${left.toFixed(0)} ms, up to ${(Math.min(chip, 20000) / 1000).toFixed(1)} kHz`;
    c.fillStyle = "#9C9C9C";
    c.fillText(text, width - c.measureText(text).width - 5, 11);
  },
});
