import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { centered, rotate2 } from "./lib.ts";

const params = defineParams({
  shape: p.enum(["circle", "box", "ring", "polygon"]),
  center: p.vec2([0, 0], { min: -1, max: 1 }),
  size: p.float(0.25, { min: 0, max: 1 }),
  /** Ring thickness, or the box's width as a multiple of its height. */
  aspect: p.float(1, { min: 0.05, max: 8 }),
  sides: p.int(5, { min: 3, max: 12 }),
  rotate: p.float(0, { min: -3.1416, max: 3.1416 }),
  soft: p.float(0.005, { min: 0, max: 0.5 }),
  fill: p.color([1, 1, 1, 1]),
  background: p.color([0, 0, 0, 0]),
});
const layout = topLayout(params.struct, []);

export const shape = defineTop({
  type: "shape",
  category: "generator",
  summary: "A circle, box, ring or polygon with a soft edge.",
  inputs: [],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const pos = rotate2(centered(uv, layout.$.globals.resolution) - u.center, u.rotate);
    let dist = std.length(pos) - u.size;
    if (u.shape === 1) {
      const q = std.abs(pos) - d.vec2f(u.size * u.aspect, u.size);
      dist = std.length(std.max(q, d.vec2f(0))) + std.min(std.max(q.x, q.y), 0);
    } else if (u.shape === 2) {
      dist = std.abs(std.length(pos) - u.size) - u.size * 0.2 * u.aspect;
    } else if (u.shape === 3) {
      const slice = 6.2831853 / d.f32(u.sides);
      const a = std.atan2(pos.x, pos.y) + 3.1415927;
      dist = std.cos(std.floor(0.5 + a / slice) * slice - a) * std.length(pos) - u.size;
    }
    const inside = 1 - std.smoothstep(-u.soft, u.soft + 0.0015, dist);
    return std.mix(u.background, u.fill, inside);
  },
});
