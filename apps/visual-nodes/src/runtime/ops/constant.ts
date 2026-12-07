import { d } from "typegpu";
import { defineParams, defineTop, p, topLayout } from "./kit.ts";

const params = defineParams({ color: p.color([0.2, 0.4, 1, 1]) });
const layout = topLayout(params.struct, []);

export const constant = defineTop({
  type: "constant",
  category: "generator",
  summary: "One colour.",
  inputs: [],
  params,
  layout,
  fragment: () => {
    "use gpu";
    return d.vec4f(layout.$.params.color);
  },
});
