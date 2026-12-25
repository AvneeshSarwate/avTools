// The settings every node with a picture has, after the Common page of a
// TouchDesigner TOP: the size and pixel format of its texture. Plain data and
// pure functions: no GPU.
//
// "Use Input" follows the first wired input. A node with none takes the
// graph's resolution and DEFAULT_FORMAT. Names are TouchDesigner's.
import type { GraphDoc } from "./doc.ts";

export type Size = [width: number, height: number];

export const OUTPUT_RESOLUTIONS = ["useinput", "eighth", "quarter", "half", "2x", "4x", "8x", "fit", "limit", "custom"] as const;
export type OutputResolution = (typeof OUTPUT_RESOLUTIONS)[number];

/** The output resolutions that read `resolution`. */
export const SIZED: ReadonlySet<OutputResolution> = new Set(["fit", "limit", "custom"]);

const SCALES: Partial<Record<OutputResolution, number>> = { eighth: 1 / 8, quarter: 1 / 4, half: 1 / 2, "2x": 2, "4x": 4, "8x": 8 };

interface Format {
  gpu: GPUTextureFormat;
  /** Device features it needs, to be rendered into and filtered. */
  needs?: GPUFeatureName[];
  /** How its channels read, when not as stored: one value as grey. */
  swizzle?: string;
  /** A canvas cannot be copied into it. */
  noCanvas?: true;
}

const MONO = { swizzle: "rrr1" };
const mono = (...needs: GPUFeatureName[]): GPUFeatureName[] => ["texture-component-swizzle", ...needs];

/** TouchDesigner's pixel formats that WebGPU can render into and filter, in its order (its 16-bit fixed ones cannot be filtered). */
export const PIXEL_FORMATS = {
  rgba8fixed: { gpu: "rgba8unorm" },
  srgba8fixed: { gpu: "rgba8unorm-srgb" },
  rgba16float: { gpu: "rgba16float" },
  rgba32float: { gpu: "rgba32float", needs: ["float32-filterable"] },
  rgb10a2fixed: { gpu: "rgb10a2unorm" },
  rgba11float: { gpu: "rg11b10ufloat", needs: ["rg11b10ufloat-renderable"], noCanvas: true },
  mono8fixed: { gpu: "r8unorm", needs: mono(), ...MONO },
  mono16float: { gpu: "r16float", needs: mono(), ...MONO },
  mono32float: { gpu: "r32float", needs: mono("float32-filterable"), ...MONO },
  rg8fixed: { gpu: "rg8unorm" },
  rg16float: { gpu: "rg16float" },
  rg32float: { gpu: "rg32float", needs: ["float32-filterable"] },
} satisfies Record<string, Format>;
export type PixelFormat = keyof typeof PIXEL_FORMATS;

export const DEFAULT_FORMAT: PixelFormat = "rgba16float";

/** What to ask a GPU device for, where the adapter has it, so every format above is there. */
export const FORMAT_FEATURES: GPUFeatureName[] = ["float32-filterable", "float32-blendable", "rg11b10ufloat-renderable", "texture-component-swizzle"];

export const formatOf = (name: PixelFormat): Format => PIXEL_FORMATS[name];

/** The formats a device can do; `canvas`: only those a canvas can be copied into. */
export function formatsFor(features: { has(name: string): boolean }, canvas = false): PixelFormat[] {
  return (Object.keys(PIXEL_FORMATS) as PixelFormat[]).filter((name) => {
    const format = formatOf(name);
    return (format.needs ?? []).every((feature) => features.has(feature)) && !(canvas && format.noCanvas);
  });
}

/** A node's own settings; what is left out is at its default. */
export interface Common {
  /** Default "useinput". */
  outputResolution?: OutputResolution;
  /** For fit, limit and custom. Default: the graph's resolution. */
  resolution?: Size;
  /** Default "useinput". */
  format?: "useinput" | PixelFormat;
}

/** Check a value for one of the settings, or throw with a message for whoever sent it. */
export function coerceCommon(name: string, value: unknown): Common[keyof Common] {
  const fail = (want: string): never => {
    throw new Error(`common "${name}" wants ${want}, got ${JSON.stringify(value)}`);
  };
  switch (name) {
    case "outputResolution":
      return OUTPUT_RESOLUTIONS.includes(value as OutputResolution) ? (value as OutputResolution) : fail(`one of ${OUTPUT_RESOLUTIONS.join(", ")}`);
    case "resolution":
      return Array.isArray(value) && value.length === 2 && value.every((n) => Number.isInteger(n) && n >= 1 && n <= 8192) ? [value[0], value[1]] : fail("[width, height], whole numbers from 1 to 8192");
    case "format":
      return value === "useinput" || (typeof value === "string" && Object.hasOwn(PIXEL_FORMATS, value)) ? (value as PixelFormat) : fail(`one of useinput, ${Object.keys(PIXEL_FORMATS).join(", ")}`);
    default:
      throw new Error(`no common setting "${name}" (there are: outputResolution, resolution, format)`);
  }
}

/** The settings of a loaded node, without any that do not fit; undefined if none are left. */
export function cleanCommon(value: unknown): Common | undefined {
  if (!value || typeof value !== "object") return undefined;
  const out: Record<string, unknown> = {};
  for (const [name, entry] of Object.entries(value)) {
    try {
      out[name] = coerceCommon(name, entry);
    } catch {
      // left at its default
    }
  }
  return Object.keys(out).length > 0 ? (out as Common) : undefined;
}

/** The size and format of a node's texture. */
export interface Output {
  size: Size;
  format: PixelFormat;
}

/** Scale to whole pixels, keeping the shape, within what a texture can be. */
function scaled([w, h]: Size, by: number, max: number): Size {
  const scale = Math.min(by, max / w, max / h);
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
}

/**
 * Work out every node's size and format. A bypassed node has those of what it
 * passes through. In a loop, a wire from a feedback node back into the loop
 * is passed over for the next input, so a loop has its size from outside it.
 */
export function resolveOutputs(doc: GraphDoc, isFeedback: (type: string) => boolean, formats: ReadonlySet<string>, maxSize = 8192): Map<string, Output> {
  const done = new Map<string, Output>();
  const visiting = new Set<string>();
  const fallback = (): Output => ({ size: [doc.resolution[0], doc.resolution[1]], format: DEFAULT_FORMAT });

  /** The node whose picture a wire from `id` carries. */
  const through = (id: string | null | undefined): string | null => {
    for (let depth = 0; id && depth <= 64; depth += 1) {
      const node = doc.nodes[id];
      if (!node) return null;
      if (!node.bypass) return id;
      id = node.inputs[0];
    }
    return null;
  };
  const leadsBack = (from: string, target: string): boolean => {
    const seen = new Set<string>();
    const stack = [from];
    for (let id = stack.pop(); id; id = stack.pop()) {
      if (id === target) return true;
      if (seen.has(id)) continue;
      seen.add(id);
      for (const input of doc.nodes[id].inputs) {
        const source = through(input);
        if (source) stack.push(source);
      }
    }
    return false;
  };

  const visit = (id: string): Output | null => {
    const known = done.get(id);
    if (known) return known;
    if (visiting.has(id)) return null;
    visiting.add(id);
    const node = doc.nodes[id];
    let input: Output | null = null;
    if (node.bypass) {
      const source = through(id);
      input = source ? visit(source) : null;
    } else {
      for (const wire of node.inputs) {
        const source = through(wire);
        if (!source || (isFeedback(doc.nodes[source].type) && leadsBack(source, id))) continue;
        input = visit(source);
        if (input) break;
      }
    }
    const out: Output = input ? { size: [...input.size], format: input.format } : fallback();
    if (!node.bypass && node.common) {
      const { outputResolution = "useinput", resolution = doc.resolution, format = "useinput" } = node.common;
      const [w, h] = out.size;
      const fit = Math.min(resolution[0] / w, resolution[1] / h);
      if (outputResolution === "custom") out.size = scaled([resolution[0], resolution[1]], 1, maxSize);
      else if (outputResolution === "fit") out.size = scaled(out.size, fit, maxSize);
      else if (outputResolution === "limit") out.size = scaled(out.size, Math.min(1, fit), maxSize);
      else if (outputResolution !== "useinput") out.size = scaled(out.size, SCALES[outputResolution]!, maxSize);
      if (format !== "useinput" && formats.has(format)) out.format = format;
    }
    visiting.delete(id);
    done.set(id, out);
    return out;
  };
  for (const id of Object.keys(doc.nodes)) visit(id);
  return done;
}
