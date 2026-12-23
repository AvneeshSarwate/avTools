import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";

export const registerSpringEditor = () => defineFxEditor("spring-editor", {
  DEF, PRESETS, width: 580, accent: "#6FC7B0",
  layout: (ui) => ui.row(
    ui.panel("Spring", ui.knob("size", { size: 40 }), ui.knob("decay", { size: 40 }), ui.knob("spin"), ui.knob("reflections"), ui.knob("damping"), {
      grow: 1,
      head: ui.text((v) => `rings for ${ring(v).toFixed(1)} s`),
    }),
    ui.panel("Shake", ui.knob("chaos"), ui.momentary("knock")),
    ui.panel("Out", ui.knob("mix", { size: 40 })),
  ),
  style: ".heading .readout { font-weight: 400; letter-spacing: 0; margin-left: auto; } .body { justify-content: space-around; }",
});

/** Seconds to fall 60 dB, as SpringReverbProc::setParams has it. */
const ring = (v) => 0.5 * 9 ** (0.95 * v.decay - 0.7 * (1 - v.size ** 2));
