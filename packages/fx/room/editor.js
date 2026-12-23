import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";
import { allPass2, decayPicture, highPassDb, lowPass2, lowPassDb, magnitudeDb, reverbLayout, reverbStyle, spacePanel } from "./reverb-editor.js";

export const registerRoomEditor = () => defineFxEditor("room-editor", {
  DEF, PRESETS, width: 740, accent: "#8CC98A",
  style: reverbStyle,
  layout: (ui) => reverbLayout(ui, {
    first: [
      spacePanel(ui),
      ui.panel("Movement", ui.knob("spin"), ui.knob("wander"), { grow: 1 }),
      ui.panel("Cut", ui.knob("lowCut"), ui.knob("highCut"), { grow: 1 }),
    ],
    lows: ["lowBoost", "boostFreq"],
    highs: ["lateDamp", "earlyDamp"],
    picture: decayPicture(ui, { time, cut }),
  }),
});

const cut = (hz, v) => highPassDb(hz, v.lowCut) + lowPassDb(hz, v.highCut) + magnitudeDb(lowPass2(hz, v.lateDamp, 2));

/**
 * Once round the figure of eight, on average: what its gains, its damping and its
 * bass boost leave. Its allpasses ring on whatever the decay is, 0.5 s for 10 m
 * (measured); that is added so that the picture agrees with the sound.
 */
function time(hz, v) {
  const scale = v.size / 10;
  // 20 log10 of 0.237 · 0.844³ · 0.906 · 0.938³, each to the power of scale / decay.
  const loss = (19.45 * scale) / v.decay;
  // Held as in room.cpp.
  const boost = Math.min((v.lowBoost / 20 / v.decay ** 1.5) * scale, 10 ** ((loss - 0.523 * scale) / 20) - 1);
  const [ar, ai] = allPass2(hz, 150, 4);
  const [lr, li] = lowPass2(hz, v.boostFreq, 2);
  const lows = magnitudeDb([1 + boost * (ar * lr - ai * li), boost * (ar * li + ai * lr)]);
  const loop = (60 * 0.5229 * scale) / Math.max(0.05, 2 * (loss - lows - lowPassDb(hz, v.lateDamp)));
  return Math.hypot(loop, 0.5 * scale);
}
