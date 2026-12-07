import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  /** Radius as a fraction of the image height. */
  radius: p.float(0.02, { min: 0, max: 0.3 }),
  samples: p.int(32, { min: 4, max: 96 }),
});
const layout = topLayout(params.struct, ["src"]);

// One pass: samples on a golden-angle spiral disc. Good enough at small radii
// and for feedback trails; a separable two-pass blur would need a multi-pass op.
export const blur = defineTop({
  type: "blur",
  category: "filter",
  summary: "Disc blur in one pass.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const res = layout.$.globals.resolution;
    const count = d.f32(u.samples);
    let sum = d.vec4f(0);
    for (let i = d.i32(0); i < u.samples; i++) {
      const k = d.f32(i) + 0.5;
      const r = std.sqrt(k / count) * u.radius;
      const a = k * 2.3999632;
      const offset = d.vec2f(std.cos(a) * r * (res.y / res.x), std.sin(a) * r);
      sum += std.textureSampleLevel(layout.$.src, layout.$.smp, uv + offset, 0);
    }
    return sum / count;
  },
});
