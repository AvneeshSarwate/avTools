// The `wgsl` op: shader source typed in the app. The source is ordinary WGSL
// that defines
//
//   fn top(uv: vec2f) -> vec4f          the colour at uv ((0,0) is top left)
//   struct Params { ... }               optional; each field becomes a param
//
// and may read `globals` (resolution, time, dt, frame), `params`, the sampler
// `smp` and the input textures `in0` .. `in3`. An input the source names gets
// a port on the node. A trailing comment on a Params field sets its control:
//
//   speed: f32,     // @min 0 @max 10 @default 1
//   tint: vec4f,    // @color @default 1,0.5,0.2,1
//   mode: i32,      // @enum soft,hard,off
//   on: u32,        // @bool @default 1
//
// This file is text only (no GPU): it parses the source and builds the full
// module. The module is plain WGSL, so `naga` can check it on its own, and
// compile errors map back to source lines by a fixed offset.
import type { ParamSpec } from "./ops/kit.ts";

export const MAX_WGSL_INPUTS = 4;

export const DEFAULT_WGSL = `struct Params {
  speed: f32,      // @min 0 @max 4 @default 1
  rings: f32,      // @min 1 @max 40 @default 12
  tint: vec4f,     // @color @default 1,0.55,0.2,1
}

fn top(uv: vec2f) -> vec4f {
  let p = (uv - 0.5) * vec2f(globals.resolution.x / globals.resolution.y, 1.0);
  let wave = 0.5 + 0.5 * sin(length(p) * params.rings - globals.time * params.speed * 4.0);
  return params.tint * wave;
}
`;

const FIELD_TYPES: Record<string, { size: number; int?: "i32" | "u32" }> = {
  f32: { size: 1 },
  i32: { size: 1, int: "i32" },
  u32: { size: 1, int: "u32" },
  vec2f: { size: 2 },
  vec3f: { size: 3 },
  vec4f: { size: 4 },
  "vec2<f32>": { size: 2 },
  "vec3<f32>": { size: 3 },
  "vec4<f32>": { size: 4 },
};

export interface WgslField {
  name: string;
  /** Normalised WGSL type: f32, i32, u32, vec2f, vec3f or vec4f. */
  type: "f32" | "i32" | "u32" | "vec2f" | "vec3f" | "vec4f";
}

export interface ParsedWgsl {
  params: ParamSpec[];
  fields: WgslField[];
  /** Input names, "in0".."inN" up to the highest one the source reads. */
  inputs: string[];
  animated: boolean;
  /** Problems found before compiling (unsupported field types). */
  problems: { line: number; message: string }[];
}

function annotations(comment: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of comment.matchAll(/@(\w+)([^@]*)/g)) found.set(match[1], match[2].trim());
  return found;
}

function numbers(text: string | undefined): number[] {
  if (!text) return [];
  return text
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

function specOf(name: string, type: WgslField["type"], notes: Map<string, string>): ParamSpec {
  const given = numbers(notes.get("default"));
  const min = numbers(notes.get("min"))[0];
  const max = numbers(notes.get("max"))[0];
  if (type === "i32" || type === "u32") {
    if (notes.has("bool")) return { name, kind: "bool", default: (given[0] ?? 0) !== 0 };
    if (notes.has("enum")) {
      const options = (notes.get("enum") ?? "").split(/[\s,]+/).filter(Boolean);
      if (options.length > 0) return { name, kind: "enum", options, default: options[Math.round(given[0] ?? 0)] ?? options[0] };
    }
    const low = min ?? 0;
    return { name, kind: "int", default: Math.round(given[0] ?? low), min: low, max: max ?? Math.max(16, low + 16) };
  }
  if (type === "f32") {
    const low = min ?? Math.min(0, given[0] ?? 0);
    const high = max ?? Math.max(1, given[0] ?? 1);
    const step = numbers(notes.get("step"))[0];
    return { name, kind: "float", default: given[0] ?? Math.max(low, 0), min: low, max: high, ...(step ? { step } : {}) };
  }
  const size = Number(type[3]);
  const fill = (fallback: number) => Array.from({ length: size }, (_, i) => given[i] ?? (given.length === 1 ? given[0] : fallback));
  if (type === "vec4f" && notes.has("color")) return { name, kind: "color", default: given.length ? ([given[0] ?? 1, given[1] ?? given[0] ?? 1, given[2] ?? given[0] ?? 1, given[3] ?? 1] as [number, number, number, number]) : [1, 1, 1, 1] };
  const range = { min: min ?? (type === "vec2f" ? -1 : 0), max: max ?? 1 };
  if (type === "vec2f") return { name, kind: "vec2", default: fill(0) as [number, number], ...range };
  if (type === "vec3f") return { name, kind: "vec3", default: fill(0) as [number, number, number], ...range };
  return { name, kind: "vec4", default: fill(0) as [number, number, number, number], ...range };
}

/** Comments blanked out (same length and line breaks), so matches keep their positions. */
function withoutComments(source: string): string {
  return source.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (text) => text.replace(/[^\n]/g, " "));
}

export function parseWgsl(source: string): ParsedWgsl {
  const bare = withoutComments(source);
  const parsed: ParsedWgsl = { params: [], fields: [], inputs: [], animated: /\bglobals\s*\.\s*(time|dt|frame)\b/.test(bare), problems: [] };

  let highest = -1;
  for (const match of bare.matchAll(/\bin([0-9])\b/g)) highest = Math.max(highest, Number(match[1]));
  if (highest >= MAX_WGSL_INPUTS) {
    parsed.problems.push({ line: 1, message: `inputs are in0 to in${MAX_WGSL_INPUTS - 1}` });
    highest = MAX_WGSL_INPUTS - 1;
  }
  for (let i = 0; i <= highest; i += 1) parsed.inputs.push(`in${i}`);

  const head = /\bstruct\s+Params\s*\{/.exec(bare);
  if (!head) return parsed;
  const open = head.index + head[0].length;
  const close = bare.indexOf("}", open);
  if (close < 0) return parsed;
  const firstLine = source.slice(0, open).split("\n").length;
  const lines = source.slice(open, close).split("\n");
  const bareLines = bare.slice(open, close).split("\n");
  bareLines.forEach((text, index) => {
    // One field per line; its annotations are in that line's // comment.
    for (const field of text.matchAll(/(\w+)\s*:\s*([\w<>]+)\s*,?/g)) {
      const known = FIELD_TYPES[field[2]];
      if (!known) {
        parsed.problems.push({ line: firstLine + index, message: `Params.${field[1]}: "${field[2]}" cannot be a param (use f32, i32, u32, vec2f, vec3f or vec4f)` });
        continue;
      }
      const type = (known.int ?? (known.size === 1 ? "f32" : `vec${known.size}f`)) as WgslField["type"];
      const comment = lines[index].includes("//") ? lines[index].slice(lines[index].indexOf("//") + 2) : "";
      parsed.fields.push({ name: field[1], type });
      parsed.params.push(specOf(field[1], type, annotations(comment)));
    }
  });
  return parsed;
}

const PRELUDE_HEAD = `struct Globals {
  resolution: vec2f,
  time: f32,
  dt: f32,
  frame: f32,
}
@group(0) @binding(0) var<uniform> globals: Globals;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var in0: texture_2d<f32>;
@group(0) @binding(3) var in1: texture_2d<f32>;
@group(0) @binding(4) var in2: texture_2d<f32>;
@group(0) @binding(5) var in3: texture_2d<f32>;
`;

const PARAMS_BINDING = "@group(0) @binding(6) var<uniform> params: Params;\n";

const ENTRY = `
struct VnVertex {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn vn_vertex(@builtin(vertex_index) index: u32) -> VnVertex {
  let corner = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  let uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));
  return VnVertex(vec4f(corner[index], 0.0, 1.0), uv[index]);
}
@fragment fn vn_fragment(@location(0) uv: vec2f) -> @location(0) vec4f {
  return top(uv);
}
`;

/** The whole shader module for a source, and how many lines precede the source in it. */
export function buildWgslModule(source: string, hasParams: boolean): { code: string; lineOffset: number } {
  const prelude = PRELUDE_HEAD + (hasParams ? PARAMS_BINDING : "");
  return { code: `${prelude}${source}\n${ENTRY}`, lineOffset: prelude.split("\n").length - 1 };
}
