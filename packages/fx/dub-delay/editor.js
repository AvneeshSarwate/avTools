import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";

export const registerDubDelayEditor = () => defineFxEditor("dub-delay-editor", {
  DEF, PRESETS, width: 640, accent: "#FFA53A",
  layout: (ui) => ui.row(
    ui.panel("Delay", ui.knob("time", { size: 40 }), echoes(ui), { grow: 1 }),
    ui.panel("Loop", ui.knob("feedback"), ui.knob("tone")),
    ui.panel("Wobble", ui.knob("lfoDepth"), ui.knob("lfoRate")),
    ui.panel("Out", ui.knob("mix"), ui.knob("output")),
  ),
});

/** The next four seconds of echoes. */
const echoes = (ui) => ui.canvas({
  height: 62,
  draw: (c, { width, height, values: v, accent }) => {
    const [seconds, loop] = [4, Math.abs(v.feedback) / 100];
    c.fillStyle = "#6A6A6A";
    c.fillRect(2, height * (1 - 0.9 * (1 - v.mix ** 2)), 3, height);
    c.fillStyle = accent;
    let level = 0.9 * (1 - (1 - v.mix) ** 2);
    for (let t = v.time; t < seconds * 1000 && v.time > 8 && level > 0.01; t += v.time) {
      c.fillRect(2 + (t / 1000 / seconds) * (width - 4), height * (1 - level), 3, height);
      level = Math.min(0.9, level * loop);
    }
  },
});
