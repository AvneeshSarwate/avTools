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

export const OPS: Record<string, TopDefinition> = Object.fromEntries(
  [noise, ramp, constant, shape, external, level, hsv, blur, transform, displace, edge, kaleido, composite, feedback, wgsl].map((def) => [def.type, def]),
);
