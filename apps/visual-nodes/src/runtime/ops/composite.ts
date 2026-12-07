import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  mode: p.enum(["over", "add", "multiply", "screen", "difference", "max", "min"]),
  /** How much of `b` is applied. */
  mix: p.float(1, { min: 0, max: 1 }),
});
const layout = topLayout(params.struct, ["a", "b"]);

export const composite = defineTop({
  type: "composite",
  category: "composite",
  summary: "Blend b onto a.",
  inputs: ["a", "b"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const a = std.textureSample(layout.$.a, layout.$.smp, uv);
    const b = std.textureSample(layout.$.b, layout.$.smp, uv);
    // "over": b is premultiplied, as every op here outputs.
    let out = b + a * (1 - b.a);
    if (u.mode === 1) {
      out = a + b;
    } else if (u.mode === 2) {
      out = a * b;
    } else if (u.mode === 3) {
      out = 1 - (1 - a) * (1 - b);
    } else if (u.mode === 4) {
      out = d.vec4f(std.abs(a.rgb - b.rgb), std.max(a.a, b.a));
    } else if (u.mode === 5) {
      out = std.max(a, b);
    } else if (u.mode === 6) {
      out = std.min(a, b);
    }
    return std.mix(a, out, u.mix);
  },
});
