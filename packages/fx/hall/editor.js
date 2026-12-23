import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";
import { decayPicture, highPassDb, lowPassDb, reverbLayout, reverbStyle, shelfDb, spacePanel } from "./reverb-editor.js";

export const registerHallEditor = () => defineFxEditor("hall-editor", {
  DEF, PRESETS, width: 800, accent: "#7FB4E8",
  style: reverbStyle,
  layout: (ui) => reverbLayout(ui, {
    first: [
      spacePanel(ui),
      ui.panel("Movement", ui.knob("modulation"), ui.knob("spin"), ui.knob("wander"), { grow: 1 }),
      ui.panel("Cut", ui.knob("lowCut"), ui.knob("highCut"), { grow: 1 }),
    ],
    lows: ["lowMult", "lowCross"],
    highs: ["highMult", "highCross"],
    picture: decayPicture(ui, { time, cut: (hz, v) => highPassDb(hz, v.lowCut) + lowPassDb(hz, v.highCut) }),
  }),
});

/** Once round the loop: a gain for the decay asked for, and a shelf at either end. */
function time(hz, v) {
  const seconds = 0.18253 * (v.size / 80);  // the mean of the eight loops
  const middle = (-60 * (seconds + 0.002)) / v.decay;
  const loss = middle + shelfDb(hz, v.lowCross, (middle * (1 - v.lowMult)) / v.lowMult) + shelfDb(hz, v.highCross, (middle * (1 - v.highMult)) / v.highMult, true);
  return (-60 * seconds) / loss;
}
