// Shader helpers shared by ops. Each is a 'use gpu' function: TypeScript that
// unplugin-typegpu turns into WGSL where it is called.
import { d, std } from "typegpu";

export const hash21 = (p: d.v2f) => {
  "use gpu";
  const q = std.fract(p * d.vec2f(123.34, 456.21));
  const r = q + std.dot(q, q + 45.32);
  return std.fract(r.x * r.y);
};

/** Smooth value noise in 0..1; `z` slides between layers, for animation. */
export const valueNoise = (p: d.v2f, z: number) => {
  "use gpu";
  const zi = std.floor(z);
  const zf = std.fract(z);
  const i = std.floor(p);
  const f = std.fract(p);
  const u = f * f * (3 - 2 * f);
  const o0 = d.vec2f(zi * 37.7, zi * 17.3);
  const o1 = o0 + d.vec2f(37.7, 17.3);
  const a = std.mix(
    std.mix(hash21(i + o0), hash21(i + d.vec2f(1, 0) + o0), u.x),
    std.mix(hash21(i + d.vec2f(0, 1) + o0), hash21(i + d.vec2f(1, 1) + o0), u.x),
    u.y,
  );
  const b = std.mix(
    std.mix(hash21(i + o1), hash21(i + d.vec2f(1, 0) + o1), u.x),
    std.mix(hash21(i + d.vec2f(0, 1) + o1), hash21(i + d.vec2f(1, 1) + o1), u.x),
    u.y,
  );
  return std.mix(a, b, zf * zf * (3 - 2 * zf));
};

export const fbm = (p: d.v2f, z: number, octaves: number, gain: number) => {
  "use gpu";
  let sum = d.f32(0);
  let amp = d.f32(0.5);
  let norm = d.f32(0);
  let q = d.vec2f(p);
  for (let i = d.i32(0); i < 8; i++) {
    if (i < octaves) {
      sum += amp * valueNoise(q, z + d.f32(i) * 11.3);
      norm += amp;
      amp *= gain;
      q = q * 2.03 + d.vec2f(17.1, 9.2);
    }
  }
  return sum / std.max(norm, 0.0001);
};

export const rotate2 = (p: d.v2f, angle: number) => {
  "use gpu";
  const c = std.cos(angle);
  const s = std.sin(angle);
  return d.vec2f(p.x * c - p.y * s, p.x * s + p.y * c);
};

/** uv (0..1, top left origin) to centred coordinates with square pixels, y up, ±0.5 tall. */
export const centered = (uv: d.v2f, resolution: d.v2f) => {
  "use gpu";
  const p = uv - 0.5;
  return d.vec2f(p.x * (resolution.x / resolution.y), -p.y);
};

export const uncentered = (p: d.v2f, resolution: d.v2f) => {
  "use gpu";
  return d.vec2f(p.x / (resolution.x / resolution.y), -p.y) + 0.5;
};

export const rgb2hsv = (c: d.v3f) => {
  "use gpu";
  const k = d.vec4f(0, -1 / 3, 2 / 3, -1);
  const p = std.mix(d.vec4f(c.zy, k.wz), d.vec4f(c.yz, k.xy), std.step(c.z, c.y));
  const q = std.mix(d.vec4f(p.xyw, c.x), d.vec4f(c.x, p.yzx), std.step(p.x, c.x));
  const dd = q.x - std.min(q.w, q.y);
  const e = 1e-10;
  return d.vec3f(std.abs(q.z + (q.w - q.y) / (6 * dd + e)), dd / (q.x + e), q.x);
};

export const hsv2rgb = (c: d.v3f) => {
  "use gpu";
  const k = d.vec4f(1, 2 / 3, 1 / 3, 3);
  const p = std.abs(std.fract(c.xxx + k.xyz) * 6 - k.www);
  return c.z * std.mix(k.xxx, std.saturate(p - k.xxx), c.y);
};
