import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { centered, rotate2, uncentered } from "./lib.ts";

const params = defineParams({
  segments: p.int(6, { min: 1, max: 32 }),
  rotate: p.float(0, { min: -3.1416, max: 3.1416 }),
  twist: p.float(0, { min: -3.1416, max: 3.1416 }),
  zoom: p.float(1, { min: 0.1, max: 4 }),
});
const layout = topLayout(params.struct, ["src"]);

export const kaleido = defineTop({
  type: "kaleido",
  category: "filter",
  summary: "Mirror the image into wedges around the centre.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const res = layout.$.globals.resolution;
    const pos = centered(uv, res) / u.zoom;
    const wedge = 3.1415927 / d.f32(u.segments);
    let a = std.atan2(pos.y, pos.x) + u.rotate;
    a = std.abs(std.fract(a / (2 * wedge)) * 2 - 1) * wedge;
    const folded = rotate2(d.vec2f(std.cos(a), std.sin(a)) * std.length(pos), u.twist);
    const st = 1 - std.abs(std.fract(uncentered(folded, res) * 0.5) * 2 - 1);
    return std.textureSampleLevel(layout.$.src, layout.$.smp, st, 0);
  },
});
