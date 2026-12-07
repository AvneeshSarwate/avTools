import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { centered, rotate2, uncentered } from "./lib.ts";

const params = defineParams({
  translate: p.vec2([0, 0], { min: -1, max: 1 }),
  rotate: p.float(0, { min: -3.1416, max: 3.1416 }),
  scale: p.float(1, { min: 0.05, max: 8 }),
  edge: p.enum(["hold", "repeat", "mirror", "clear"]),
});
const layout = topLayout(params.struct, ["src"]);

export const transform = defineTop({
  type: "transform",
  category: "filter",
  summary: "Move, rotate and scale, with a choice of what lies past the edge.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const res = layout.$.globals.resolution;
    const pos = rotate2(centered(uv, res) - u.translate, -u.rotate) / u.scale;
    let st = uncentered(pos, res);
    let alpha = d.f32(1);
    if (u.edge === 1) {
      st = std.fract(st);
    } else if (u.edge === 2) {
      st = 1 - std.abs(std.fract(st * 0.5) * 2 - 1);
    } else if (u.edge === 3) {
      const inside = std.step(d.vec2f(0), st) * std.step(st, d.vec2f(1));
      alpha = inside.x * inside.y;
    }
    return std.textureSampleLevel(layout.$.src, layout.$.smp, st, 0) * alpha;
  },
});
