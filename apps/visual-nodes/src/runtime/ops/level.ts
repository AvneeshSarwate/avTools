import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  brightness: p.float(1, { min: 0, max: 4 }),
  contrast: p.float(1, { min: 0, max: 4 }),
  gamma: p.float(1, { min: 0.1, max: 4 }),
  invert: p.float(0, { min: 0, max: 1 }),
  opacity: p.float(1, { min: 0, max: 1 }),
});
const layout = topLayout(params.struct, ["src"]);

export const level = defineTop({
  type: "level",
  category: "filter",
  summary: "Brightness, contrast, gamma, invert and opacity.",
  inputs: ["src"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const c = std.textureSample(layout.$.src, layout.$.smp, uv);
    let rgb = std.mix(c.rgb, 1 - c.rgb, u.invert);
    rgb = (rgb - 0.5) * u.contrast + 0.5;
    rgb = std.pow(std.max(rgb, d.vec3f(0)), d.vec3f(1 / u.gamma)) * u.brightness;
    return d.vec4f(rgb, c.a) * u.opacity;
  },
});
