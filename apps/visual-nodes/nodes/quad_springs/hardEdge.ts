// A canvas always antialiases a path, but a rectangle on whole pixels has no
// soft edge. So the shapes are given here as rows of whole-pixel rectangles.
import type { Vec } from "./physics.ts";

/** How far along x the rounded rectangle 0..w by 0..h (rounded at w, h) reaches in the row at `v`; null past its end. */
function reach(w: number, h: number, radius: number, v: number): number | null {
  if (v > h || w <= 0) return null;
  const over = v - (h - radius);
  return over <= 0 ? w : w - radius + Math.sqrt(Math.max(0, radius * radius - over * over));
}

/**
 * Pixels (x, y, width, height) of the rectangle from frame corner `a` to inner
 * corner `b`, or, with `line`, of a line that thick along its two inner sides.
 */
export function hardShape(a: Vec, b: Vec, radius: number, line: number | null): [number, number, number, number][] {
  const w = Math.abs(b.x - a.x);
  const h = Math.abs(b.y - a.y);
  const sx = b.x >= a.x ? 1 : -1;
  const sy = b.y >= a.y ? 1 : -1;
  const half = (line ?? 0) / 2;
  const pixel = (at: number) => Math.ceil(at - 0.5);
  const out: [number, number, number, number][] = [];
  const end = a.y + sy * (h + half);
  for (let y = pixel(Math.min(a.y, end)); y < pixel(Math.max(a.y, end)); y += 1) {
    const v = (y + 0.5 - a.y) * sy;
    const to = reach(w + half, h + half, radius > 0 ? radius + half : 0, v);
    if (to === null) continue;
    const from = line === null ? 0 : (reach(w - half, h - half, Math.max(0, radius - half), v) ?? 0);
    const left = pixel(a.x + sx * (sx > 0 ? from : to));
    const width = pixel(a.x + sx * (sx > 0 ? to : from)) - left;
    if (width <= 0) continue;
    const last = out[out.length - 1];
    if (last && last[0] === left && last[2] === width && last[1] + last[3] === y) last[3] += 1;
    else out.push([left, y, width, 1]);
  }
  return out;
}
