import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  strength: p.float(2, { min: 0, max: 16 }),
  /** Sample distance in pixels. */
  width: p.float(1, { min: 0.5, max: 8 }),
  color: p.color([1, 1, 1, 1]),
  /** 0 shows only the edges, 1 draws them over the source. */
  over: p.float(0, { min: 0, max: 1 }),
});
const layout = topLayout(params.struct, ["src"]);

const luma = (c: d.v4f) => {
  "use gpu";
  return std.dot(c.rgb, d.vec3f(0.299, 0.587, 0.114));
};

export const edge = defineTop({
  type: "edge",
  category: "filter",
  summary: "Outline where brightness changes.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const px = u.width / layout.$.globals.resolution;
    const c = std.textureSampleLevel(layout.$.src, layout.$.smp, uv, 0);
    const l = luma(std.textureSampleLevel(layout.$.src, layout.$.smp, uv - d.vec2f(px.x, 0), 0));
    const r = luma(std.textureSampleLevel(layout.$.src, layout.$.smp, uv + d.vec2f(px.x, 0), 0));
    const t = luma(std.textureSampleLevel(layout.$.src, layout.$.smp, uv - d.vec2f(0, px.y), 0));
    const b = luma(std.textureSampleLevel(layout.$.src, layout.$.smp, uv + d.vec2f(0, px.y), 0));
    const e = std.saturate(std.length(d.vec2f(r - l, b - t)) * u.strength);
    return std.mix(u.color * e, std.mix(c, u.color, e), u.over);
  },
});
