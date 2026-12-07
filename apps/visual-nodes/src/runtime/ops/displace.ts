import { d, std } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({
  amount: p.float(0.05, { min: -0.5, max: 0.5 }),
  /** Where the map's red and green are zero displacement. */
  midpoint: p.float(0.5, { min: 0, max: 1 }),
});
const layout = topLayout(params.struct, ["src", "map"]);

export const displace = defineTop({
  type: "displace",
  category: "filter",
  summary: "Push the source's pixels around by the map's red and green.",
  inputs: ["src", "map"],
  params,
  layout,
  fragment: (uv) => {
    "use gpu";
    const u = layout.$.params;
    const m = std.textureSample(layout.$.map, layout.$.smp, uv);
    const offset = (m.rg - u.midpoint) * u.amount;
    return std.textureSampleLevel(layout.$.src, layout.$.smp, uv + offset, 0);
  },
});
