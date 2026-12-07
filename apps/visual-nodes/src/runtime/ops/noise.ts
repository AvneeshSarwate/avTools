import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { centered, fbm } from "./lib.ts";

const params = defineParams({
  scale: p.float(4, { min: 0.1, max: 40 }),
  speed: p.float(0.3, { min: 0, max: 4 }),
  octaves: p.int(4, { min: 1, max: 8 }),
  gain: p.float(0.5, { min: 0, max: 1 }),
  contrast: p.float(1.4, { min: 0, max: 6 }),
  offset: p.vec2([0, 0], { min: -10, max: 10 }),
  low: p.color([0, 0, 0, 1]),
  high: p.color([1, 1, 1, 1]),
});
const layout = topLayout(params.struct, []);

export const noise = defineTop({
  type: "noise",
  category: "generator",
  summary: "Animated fractal noise between two colours.",
  inputs: [],
  params,
  layout,
  animated: true,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const pos = centered(uv, layout.$.globals.resolution) * u.scale + u.offset;
    const n = fbm(pos, layout.$.globals.time * u.speed, u.octaves, u.gain);
    const t = std.saturate((n - 0.5) * u.contrast + 0.5);
    return std.mix(u.low, u.high, t);
  },
});
