import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";
import { hsv2rgb, rgb2hsv } from "./lib.ts";

const params = defineParams({
  hue: p.float(0, { min: -1, max: 1 }),
  saturation: p.float(1, { min: 0, max: 4 }),
  value: p.float(1, { min: 0, max: 4 }),
});
const layout = topLayout(params.struct, ["src"]);

export const hsv = defineTop({
  type: "hsv",
  category: "filter",
  summary: "Shift hue, scale saturation and value.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const c = std.textureSample(layout.$.src, layout.$.smp, uv);
    const h = rgb2hsv(c.rgb);
    const shifted = d.vec3f(std.fract(h.x + u.hue + 1), std.saturate(h.y * u.saturation), h.z * u.value);
    return d.vec4f(hsv2rgb(shifted), c.a);
  },
});
