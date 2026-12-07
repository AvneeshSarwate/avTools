// Every operator type. To add one: copy an op file, change it, list it here.
import { blur } from "./blur.ts";
import { composite } from "./composite.ts";
import { constant } from "./constant.ts";
import { displace } from "./displace.ts";
import { edge } from "./edge.ts";
import { external } from "./external.ts";
import { hsv } from "./hsv.ts";
import { kaleido } from "./kaleido.ts";
import type { TopDefinition } from "./kit.ts";
import { level } from "./level.ts";
import { noise } from "./noise.ts";
import { ramp } from "./ramp.ts";
import { shape } from "./shape.ts";
import { transform } from "./transform.ts";
import { DEFAULT_WGSL } from "../wgslTop.ts";

const feedback: TopDefinition = {
  kind: "feedback",
  type: "feedback",
  category: "special",
  summary: "Its input as it was one frame ago. The only node a wire may loop back into.",
  inputs: ["src"],
  params: [],
};

const wgsl: TopDefinition = {
  kind: "wgsl",
  type: "wgsl",
  category: "special",
  summary: "Your own WGSL: `fn top(uv)` plus a `struct Params` whose fields become mappable params.",
  inputs: [],
  params: [],
  defaultCode: DEFAULT_WGSL,
};

export const DEFAULT_COMMENT = "**Note**\n\nDouble-click to edit. This is *Markdown*.";

const comment: TopDefinition = {
  kind: "comment",
  type: "comment",
  category: "special",
  summary: "A note on the canvas, in Markdown. Resize it; double-click to edit.",
  inputs: [],
  params: [
    { name: "text", kind: "text", default: DEFAULT_COMMENT },
    { name: "format", kind: "enum", default: "markdown", options: ["markdown", "plain"] },
    { name: "width", kind: "float", default: 280, min: 120, max: 2000 },
    { name: "height", kind: "float", default: 130, min: 40, max: 2000 },
  ],
};

export const OPS: Record<string, TopDefinition> = Object.fromEntries(
  [noise, ramp, constant, shape, external, level, hsv, blur, transform, displace, edge, kaleido, composite, feedback, wgsl, comment].map((def) => [def.type, def]),
);
