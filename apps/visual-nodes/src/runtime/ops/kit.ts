// What a TOP (texture operator) definition is made of. An op is one fragment
// shader over a full-screen triangle, reading:
//   layout.$.globals        time, frame and resolution, the same for every node
//   layout.$.params         the op's own uniforms, one field per param
//   layout.$.smp            a linear, clamping sampler
//   layout.$.<input name>   one texture per input
//
// Param specs are plain JSON: the same list drives the uniform struct, the
// inspector's controls and what agents see in `ops_list`.
import { d, tgpu } from "typegpu";
import type { ParamValue } from "../doc.ts";

/** `folder`: the section of the properties panel it is shown in (`p.folder`). */
export type ParamSpec = { folder?: string } & (
  | { name: string; kind: "float"; default: number; min: number; max: number; step?: number }
  | { name: string; kind: "int"; default: number; min: number; max: number }
  | { name: string; kind: "bool"; default: boolean }
  /** Stored as the option's name, uploaded as its index (i32). */
  | { name: string; kind: "enum"; default: string; options: string[] }
  | { name: string; kind: "vec2"; default: [number, number]; min: number; max: number }
  | { name: string; kind: "vec3"; default: [number, number, number]; min: number; max: number }
  | { name: string; kind: "vec4"; default: [number, number, number, number]; min: number; max: number }
  /** RGBA, each 0..1 (values above 1 are allowed: textures are float). */
  | { name: string; kind: "color"; default: [number, number, number, number] }
  /** Not a uniform: read by the runtime or host (an external texture's name). */
  | { name: string; kind: "text"; default: string }
);

export type ParamKind = ParamSpec["kind"];

type Unnamed<K extends ParamKind> = Omit<Extract<ParamSpec, { kind: K }>, "name">;

/** Param spec constructors: `p.float(1, { min: 0, max: 4 })`. */
export const p = {
  float: (def: number, range: { min?: number; max?: number; step?: number } = {}): Unnamed<"float"> => ({
    kind: "float",
    default: def,
    min: range.min ?? 0,
    max: range.max ?? 1,
    ...(range.step ? { step: range.step } : {}),
  }),
  int: (def: number, range: { min?: number; max?: number } = {}): Unnamed<"int"> => ({ kind: "int", default: def, min: range.min ?? 0, max: range.max ?? 16 }),
  bool: (def = false): Unnamed<"bool"> => ({ kind: "bool", default: def }),
  enum: <const O extends readonly string[]>(options: O, def: O[number] = options[0]): Unnamed<"enum"> => ({ kind: "enum", default: def, options: [...options] }),
  vec2: (def: [number, number], range: { min?: number; max?: number } = {}): Unnamed<"vec2"> => ({ kind: "vec2", default: def, min: range.min ?? -1, max: range.max ?? 1 }),
  color: (def: [number, number, number, number] = [1, 1, 1, 1]): Unnamed<"color"> => ({ kind: "color", default: def }),
  text: (def = ""): Unnamed<"text"> => ({ kind: "text", default: def }),
  /** Show these params together, in a section that folds: `...p.folder("Top", { a: p.float(), b: p.bool() })`. */
  folder: <S extends Record<string, AnySpec>>(folder: string, specs: S): S => Object.fromEntries(Object.entries(specs).map(([name, spec]) => [name, { ...spec, folder }])) as S,
};

export type AnySpec = { [K in ParamKind]: Unnamed<K> }[ParamKind];

type SchemaOfKind = {
  float: typeof d.f32;
  int: typeof d.i32;
  bool: typeof d.u32;
  enum: typeof d.i32;
  vec2: typeof d.vec2f;
  vec3: typeof d.vec3f;
  vec4: typeof d.vec4f;
  color: typeof d.vec4f;
};

const SCHEMAS = { float: d.f32, int: d.i32, bool: d.u32, enum: d.i32, vec2: d.vec2f, vec3: d.vec3f, vec4: d.vec4f, color: d.vec4f } as const;

/** The uniform schema of a param kind, or null for kinds that are not uniforms. */
export function schemaOfKind(kind: ParamKind) {
  return kind === "text" ? null : SCHEMAS[kind];
}

type UniformKeys<S extends Record<string, AnySpec>> = { [K in keyof S]: S[K]["kind"] extends "text" ? never : K }[keyof S];
type StructFields<S extends Record<string, AnySpec>> = { [K in UniformKeys<S>]: SchemaOfKind[Exclude<S[K]["kind"], "text">] };

/** Declare an op's params: the specs (in declaration order) and the matching uniform struct. */
export function defineParams<const S extends Record<string, AnySpec>>(specs: S) {
  const list = Object.entries(specs).map(([name, spec]) => ({ name, ...spec }) as ParamSpec);
  const fields: Record<string, unknown> = {};
  for (const spec of list) {
    const schema = schemaOfKind(spec.kind);
    if (schema) fields[spec.name] = schema;
  }
  if (Object.keys(fields).length === 0) throw new Error("an op needs at least one uniform param");
  return { specs: list, struct: d.struct(fields as StructFields<S>) };
}

/** Uniforms every node gets. */
export const Globals = d.struct({
  /** Texture size in pixels. */
  resolution: d.vec2f,
  /** Seconds since the runtime started, paused with the transport. */
  time: d.f32,
  /** Seconds since the previous frame. */
  dt: d.f32,
  /** Frame count. */
  frame: d.f32,
});

const TEXTURE = d.texture2d(d.f32);
type TextureEntry = { texture: typeof TEXTURE };

/** The bind group layout of an op with these params and inputs (see the top of this file). */
export function topLayout<S extends d.AnyWgslStruct, const I extends readonly string[]>(struct: S, inputs: I) {
  const entries: Record<string, unknown> = {
    globals: { uniform: Globals },
    params: { uniform: struct },
    smp: { sampler: "filtering" },
  };
  for (const name of inputs) {
    if (name in entries) throw new Error(`input name "${name}" is reserved`);
    entries[name] = { texture: TEXTURE };
  }
  return tgpu.bindGroupLayout(
    entries as { globals: { uniform: typeof Globals }; params: { uniform: S }; smp: { sampler: "filtering" } } & { [K in I[number]]: TextureEntry },
  );
}

export type TopCategory = "generator" | "filter" | "composite" | "special" | "control";

interface TopBase {
  type: string;
  category: TopCategory;
  /** One line for the palette and for agents. */
  summary: string;
  /** Input names, in slot order. */
  inputs: readonly string[];
  params: ParamSpec[];
}

/** A fragment-shader op written with TypeGPU. */
export interface ShaderTop extends TopBase {
  kind: "shader";
  /** Reads globals.time, dt or frame, so it renders every frame. Without it a node renders only when its params or inputs change. */
  animated: boolean;
  struct: d.AnyWgslStruct;
  // The concrete layout type differs per op; the runtime only needs to build bind groups from it.
  layout: ReturnType<typeof tgpu.bindGroupLayout>;
  fragment: (uv: d.v2f) => d.v4f;
  /**
   * The last input is not a wire: the host supplies it by name, the name being
   * this text param's value (see runtime.setExternalTexture).
   */
  externalParam?: string;
  /** Layout key of that host-supplied texture. */
  externalInput?: string;
}

/** Outputs what its input looked like one frame ago; the one place a wire may close a loop. */
export interface FeedbackTop extends TopBase {
  kind: "feedback";
}

/** WGSL written in the app; inputs and params come from the node's code. */
export interface WgslTop extends TopBase {
  kind: "wgsl";
  defaultCode: string;
}

export type ChannelValue = number | number[];

/**
 * A node that is TypeScript, written with defineScript (script.ts): it can
 * keep named numbers (channels) for expressions on other nodes to read, draw
 * a picture, keep saved state, and bring its own UI.
 */
export interface ScriptTop extends TopBase {
  kind: "script";
  /** Channel names and the values they start with. */
  channels: Record<string, ChannelValue>;
  /** It draws a picture (a canvas copied into its texture), so it wires like any other node. */
  picture: boolean;
  /** What a new node's saved state is. */
  state?: unknown;
  /** Show the standard param controls in the inspector. */
  controls: boolean;
  /** What each node's UI-side store starts as. The runtime never touches it. */
  ui?: unknown;
  /** React components for a UI to mount. The runtime never touches them. */
  views: { Panel?: unknown; Preview?: unknown };
  /** Runs once per node; may return a function to run every frame. */
  setup: (context: never) => unknown;
  /** Where the type is written, for people and agents. */
  source?: string;
}

/** A note on the canvas. Nothing runs: it is its text and its size. */
export interface CommentTop extends TopBase {
  kind: "comment";
}

export type TopDefinition = ShaderTop | FeedbackTop | WgslTop | ScriptTop | CommentTop;

/** Whether nodes of this kind have a texture: something to wire, show and capture. */
export function hasPicture(def: TopDefinition | null | undefined): boolean {
  return !!def && (def.kind === "script" ? def.picture : def.kind !== "comment");
}

/** The entry function for an op's fragment: what a pipeline (or `tgpu.resolve`) takes. */
export function fragmentShell(def: ShaderTop) {
  const fragment = def.fragment;
  return tgpu.fragmentFn({ in: { uv: d.vec2f }, out: d.vec4f })((input) => {
    "use gpu";
    return fragment(input.uv);
  });
}

export function defineTop<S extends d.AnyWgslStruct>(def: {
  type: string;
  category: TopCategory;
  summary: string;
  inputs: readonly string[];
  params: { specs: ParamSpec[]; struct: S };
  layout: unknown;
  animated?: boolean;
  externalParam?: string;
  fragment: (uv: d.v2f) => d.v4f;
}): ShaderTop {
  const wired = def.externalParam ? def.inputs.slice(0, -1) : def.inputs;
  return {
    kind: "shader",
    type: def.type,
    category: def.category,
    summary: def.summary,
    inputs: wired,
    params: def.params.specs,
    animated: def.animated ?? false,
    struct: def.params.struct,
    layout: def.layout as ShaderTop["layout"],
    fragment: def.fragment,
    externalParam: def.externalParam,
    externalInput: def.externalParam ? def.inputs.at(-1) : undefined,
  };
}

/** The value a param has when the node does not set it. */
export function defaultOf(spec: ParamSpec): ParamValue {
  return Array.isArray(spec.default) ? [...spec.default] : spec.default;
}

/** Coerce any value to what the spec can hold, or throw with a message for whoever sent it. */
export function coerceParam(spec: ParamSpec, value: unknown): ParamValue {
  const fail = (want: string): never => {
    throw new Error(`param "${spec.name}" wants ${want}, got ${JSON.stringify(value)}`);
  };
  switch (spec.kind) {
    case "float":
    case "int": {
      const n = typeof value === "boolean" ? Number(value) : value;
      if (typeof n !== "number" || !Number.isFinite(n)) return fail("a number");
      return spec.kind === "int" ? Math.round(n) : n;
    }
    case "bool":
      if (typeof value === "boolean") return value;
      if (typeof value === "number") return value !== 0;
      return fail("true or false");
    case "enum":
      if (typeof value === "number" && spec.options[Math.round(value)] !== undefined) return spec.options[Math.round(value)];
      if (typeof value === "string" && spec.options.includes(value)) return value;
      return fail(`one of ${spec.options.join(", ")}`);
    case "text":
      return typeof value === "string" ? value : fail("text");
    default: {
      const size = spec.default.length;
      if (typeof value === "number" && Number.isFinite(value)) return Array.from({ length: size }, () => value);
      if (Array.isArray(value) && value.length === size && value.every((n) => typeof n === "number" && Number.isFinite(n))) return [...value] as number[];
      // A colour given as rgb gets full alpha.
      if (spec.kind === "color" && Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === "number")) return [...value, 1] as number[];
      return fail(`${size} numbers`);
    }
  }
}

/** What goes in the uniform buffer for a value: enums as indices, booleans as 0/1. */
export function uniformValue(spec: ParamSpec, value: ParamValue): number | number[] | null {
  switch (spec.kind) {
    case "text":
      return null;
    case "enum":
      return Math.max(0, spec.options.indexOf(String(value)));
    case "bool":
      return value ? 1 : 0;
    default:
      return value as number | number[];
  }
}
