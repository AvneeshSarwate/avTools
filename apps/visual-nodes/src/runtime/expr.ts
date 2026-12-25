// Param expressions: a line of JavaScript evaluated every frame, in place of
// the param's value. In scope:
//   t, dt, frame        seconds, seconds since last frame, frame count
//   v                   the param's own value (so `v * sig("midi/cc/1")` scales the knob)
//   sig(name, or = 0)   a signal's latest value (see runtime signals)
//   <script node id>    that node's channels: `lfo1.rise * 2` (see refs.ts)
//   everything in Math  sin, cos, abs, PI, ...
//   sinN, cosN (0..1), lerp, clamp, fract, smoothstep, tri, pulse
// A scalar param takes a number; a vector or colour takes an array (or one
// number for all components).
import type { ParamValue } from "./doc.ts";

export interface ExprScope {
  t: number;
  dt: number;
  frame: number;
  sig: (name: string, fallback?: number) => number;
}

/** `refs` are the channel objects of the nodes named at compile time, in that order. */
export type CompiledExpr = (scope: ExprScope, v: ParamValue, refs: readonly unknown[]) => unknown;

const MATH_NAMES = Object.getOwnPropertyNames(Math);

const HELPERS = {
  /** sin and cos, 0..1 instead of -1..1. */
  sinN: (x: number) => 0.5 + 0.5 * Math.sin(x),
  cosN: (x: number) => 0.5 + 0.5 * Math.cos(x),
  lerp: (a: number, b: number, t: number) => a + (b - a) * t,
  clamp: (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x)),
  fract: (x: number) => x - Math.floor(x),
  smoothstep: (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  },
  /** Triangle wave, 0..1, period 1. */
  tri: (x: number) => 1 - Math.abs((x - Math.floor(x)) * 2 - 1),
  /** 1 for the first `width` of each period of 1, else 0. */
  pulse: (x: number, width = 0.5) => (x - Math.floor(x) < width ? 1 : 0),
};
/** What each helper does, for a person reading an expression. */
export const HELPER_HELP: Record<keyof typeof HELPERS, string> = {
  sinN: "sinN(x): sin, but 0 to 1; x in radians, one turn is 2 * PI",
  cosN: "cosN(x): cos, but 0 to 1; x in radians, one turn is 2 * PI",
  lerp: "lerp(a, b, t): from a to b as t goes 0 to 1",
  clamp: "clamp(x, lo = 0, hi = 1): x kept between lo and hi",
  fract: "fract(x): the part after the decimal point",
  smoothstep: "smoothstep(a, b, x): 0 to 1, eased, as x goes from a to b",
  tri: "tri(x): triangle wave, 0 to 1 and back, once per 1 of x",
  pulse: "pulse(x, width = 0.5): 1 for the first `width` of each 1 of x, else 0",
};
const HELPER_NAMES = Object.keys(HELPERS);
const HELPER_VALUES = Object.values(HELPERS);
const MATH_VALUES = MATH_NAMES.map((name) => (Math as unknown as Record<string, unknown>)[name]);

/** Names an expression already has a meaning for; a node cannot be called one of these. */
const NAME_KINDS = new Map<string, "value" | "time" | "signal" | "builtin">([
  ...[...MATH_NAMES, ...HELPER_NAMES].map((name) => [name, "builtin"] as const),
  ["t", "time"],
  ["dt", "time"],
  ["frame", "time"],
  ["sig", "signal"],
  ["v", "value"],
]);
export const SCOPE_NAMES: ReadonlySet<string> = new Set(NAME_KINDS.keys());
/** What sort of name an expression's own name is; null for one that is not (a node's, or nothing). */
export const nameKind = (name: string) => NAME_KINDS.get(name) ?? null;

/**
 * Compile an expression, throwing a SyntaxError for bad source. `refNames`
 * are the node ids it reads; their channel objects are passed at each call.
 */
export function compileExpr(source: string, refNames: readonly string[] = []): CompiledExpr {
  const fn = new Function(...MATH_NAMES, ...HELPER_NAMES, "t", "dt", "frame", "sig", "v", ...refNames, `"use strict"; return (${source}\n);`) as (...args: unknown[]) => unknown;
  return (scope, v, refs) => fn(...MATH_VALUES, ...HELPER_VALUES, scope.t, scope.dt, scope.frame, scope.sig, v, ...refs);
}
