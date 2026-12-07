import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { centered, rotate2 } from "./lib.ts";

const params = defineParams({
  shape: p.enum(["linear", "radial", "angular"]),
  angle: p.float(0, { min: -3.1416, max: 3.1416 }),
  repeat: p.float(1, { min: 0.1, max: 32 }),
  phase: p.float(0, { min: -1, max: 1 }),
  mirror: p.bool(false),
  start: p.color([0, 0, 0, 1]),
  end: p.color([1, 1, 1, 1]),
});
const layout = topLayout(params.struct, []);

export const ramp = defineTop({
  type: "ramp",
  category: "generator",
  summary: "Linear, radial or angular gradient between two colours.",
  inputs: [],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const pos = rotate2(centered(uv, layout.$.globals.resolution), u.angle);
    let t = pos.x + 0.5;
    if (u.shape === 1) {
      t = std.length(pos) * 2;
    } else if (u.shape === 2) {
      t = std.atan2(pos.y, pos.x) / 6.2831853 + 0.5;
    }
    t = t * u.repeat + u.phase;
    if (u.mirror !== 0) {
      t = 1 - std.abs(std.fract(t * 0.5) * 2 - 1);
    } else if (u.repeat > 1 || u.shape === 2) {
      t = std.fract(t);
    }
    return std.mix(u.start, u.end, std.saturate(t));
  },
});
