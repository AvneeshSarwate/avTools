import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  /** Which host texture to show: "webcam", or an image URL in the browser host. */
  name: p.text("webcam"),
  fit: p.enum(["fill", "fit", "stretch"]),
  flipX: p.bool(false),
  opacity: p.float(1, { min: 0, max: 1 }),
});
const layout = topLayout(params.struct, ["source"]);

export const external = defineTop({
  type: "external",
  category: "generator",
  summary: "A texture the host supplies by name: a webcam, an image, another program's output.",
  inputs: ["source"],
  externalParam: "name",
  params,
  layout,
  animated: true,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const size = d.vec2f(std.textureDimensions(layout.$.source));
    const res = layout.$.globals.resolution;
    // How much wider the source is than the output.
    const ratio = (size.x / size.y) / (res.x / res.y);
    let scale = d.vec2f(1);
    if (u.fit === 0) {
      scale = d.vec2f(std.min(1 / ratio, 1), std.min(ratio, 1));
    } else if (u.fit === 1) {
      scale = d.vec2f(std.max(1 / ratio, 1), std.max(ratio, 1));
    }
    let st = (uv - 0.5) * scale + 0.5;
    if (u.flipX !== 0) {
      st = d.vec2f(1 - st.x, st.y);
    }
    const inside = std.step(d.vec2f(0), st) * std.step(st, d.vec2f(1));
    return std.textureSampleLevel(layout.$.source, layout.$.smp, st, 0) * (inside.x * inside.y * u.opacity);
  },
});
