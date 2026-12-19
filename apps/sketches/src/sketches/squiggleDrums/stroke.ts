// Stroke capture and resampling, after pointer-pressure's CPU pipeline
// (src/sketches/pointerPressure/strokes.ts), without its GPU ink:
//
//   pointer samples (coalesced) → One Euro filter (2D on position, separately
//   on pressure) → control points ≥ MIN_SPACING apart, each with its time and
//   pressure → centripetal Catmull-Rom through them → fine samples at a fixed
//   arc-length spacing (Fine), which kink detection and drawing read.
//
// Control points are what a squiggle or play line stores (flat, PT floats
// each: x, y, t, p); fine samples are derived and cached per points array.
import { OneEuroFilter, OneEuroFilter2D } from "../pointerPressure/oneEuro";
import { PT } from "./model";

const MIN_SPACING = 2; // world units between control points
/** Arc length between fine samples. */
export const FINE_STEP = 2;

export class StrokeBuilder {
  readonly points: number[] = [];
  private readonly fxy = new OneEuroFilter2D(3, 0.03);
  private readonly fp = new OneEuroFilter(5, 2);
  private t0 = -1;
  /** Bumped on every accepted point, so caches keyed on it can tell. */
  version = 0;

  /** x, y in world units; t in seconds (pointer event time). */
  add(x: number, y: number, pressure: number, t: number) {
    if (this.t0 < 0) this.t0 = t;
    this.fxy.filter(x, y, t);
    const fx = this.fxy.x;
    const fy = this.fxy.y;
    const p = Math.min(1, Math.max(0, this.fp.filter(pressure, t)));
    const n = this.points.length;
    if (n > 0) {
      const dx = fx - this.points[n - PT];
      const dy = fy - this.points[n - PT + 1];
      if (dx * dx + dy * dy < MIN_SPACING * MIN_SPACING) return;
    }
    this.points.push(fx, fy, t - this.t0, p);
    this.version++;
  }

  get count() {
    return this.points.length / PT;
  }

  private cached: { version: number; fine: Fine } | null = null;

  /** Fine samples of the stroke so far (the points array grows in place, so this caches by version, not identity). */
  fine(): Fine {
    if (!this.cached || this.cached.version !== this.version) this.cached = { version: this.version, fine: resample(this.points) };
    return this.cached.fine;
  }
}

/** Fine samples along a stroke, FINE_STEP apart in arc length. */
export interface Fine {
  n: number;
  x: Float32Array;
  y: Float32Array;
  t: Float32Array;
  p: Float32Array;
  /** Arc length at each sample (≈ i · FINE_STEP; the last one may be closer). */
  s: Float32Array;
  length: number;
}

const cache = new WeakMap<object, Fine>();

/** Fine samples of a stored points array (cached by the array's identity: stored arrays are never mutated). */
export function fineOf(points: readonly number[]): Fine {
  let fine = cache.get(points);
  if (!fine) {
    fine = resample(points);
    cache.set(points, fine);
  }
  return fine;
}

/**
 * Centripetal Catmull-Rom through the control points, densely sampled, then
 * resampled at FINE_STEP of arc length (time and pressure interpolated
 * linearly between control points along the way).
 */
export function resample(points: readonly number[]): Fine {
  const n = points.length / PT;
  const dense: number[] = []; // x, y, t, p
  if (n === 1) dense.push(points[0], points[1], points[2], points[3]);
  for (let s = 0; s < n - 1; s++) {
    const o1 = s * PT;
    const o2 = o1 + PT;
    const x1 = points[o1], y1 = points[o1 + 1];
    const x2 = points[o2], y2 = points[o2 + 1];
    let x0: number, y0: number, x3: number, y3: number;
    if (s > 0) {
      x0 = points[o1 - PT]; y0 = points[o1 - PT + 1];
    } else {
      x0 = 2 * x1 - x2; y0 = 2 * y1 - y2;
    }
    if (s + 2 < n) {
      x3 = points[o2 + PT]; y3 = points[o2 + PT + 1];
    } else {
      x3 = 2 * x2 - x1; y3 = 2 * y2 - y1;
    }
    let d1 = Math.sqrt(Math.hypot(x2 - x1, y2 - y1));
    let d0 = Math.sqrt(Math.hypot(x1 - x0, y1 - y0));
    let d2 = Math.sqrt(Math.hypot(x3 - x2, y3 - y2));
    if (d1 < 1e-4) d1 = 1;
    if (d0 < 1e-4) d0 = d1;
    if (d2 < 1e-4) d2 = d1;
    const t1x = ((x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1) * d1;
    const t1y = ((y1 - y0) / d0 - (y2 - y0) / (d0 + d1) + (y2 - y1) / d1) * d1;
    const t2x = ((x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2) * d1;
    const t2y = ((y2 - y1) / d1 - (y3 - y1) / (d1 + d2) + (y3 - y2) / d2) * d1;
    const ax = 2 * x1 - 2 * x2 + t1x + t2x, bx = -3 * x1 + 3 * x2 - 2 * t1x - t2x;
    const ay = 2 * y1 - 2 * y2 + t1y + t2y, by = -3 * y1 + 3 * y2 - 2 * t1y - t2y;
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.5));
    const ta = points[o1 + 2], tb = points[o2 + 2], pa = points[o1 + 3], pb = points[o2 + 3];
    if (s === 0) dense.push(x1, y1, ta, pa);
    for (let j = 1; j <= steps; j++) {
      const u = j / steps, u2 = u * u, u3 = u2 * u;
      dense.push(ax * u3 + bx * u2 + t1x * u + x1, ay * u3 + by * u2 + t1y * u + y1, ta + (tb - ta) * u, pa + (pb - pa) * u);
    }
  }

  // Uniform arc-length resampling of the dense polyline.
  const dn = dense.length / 4;
  const out = { x: [] as number[], y: [] as number[], t: [] as number[], p: [] as number[], s: [] as number[] };
  const push = (o: number, f: number, s: number) => {
    const q = o + 4;
    out.x.push(dense[o] + (dense[q] - dense[o]) * f);
    out.y.push(dense[o + 1] + (dense[q + 1] - dense[o + 1]) * f);
    out.t.push(dense[o + 2] + (dense[q + 2] - dense[o + 2]) * f);
    out.p.push(dense[o + 3] + (dense[q + 3] - dense[o + 3]) * f);
    out.s.push(s);
  };
  if (dn > 0) {
    out.x.push(dense[0]); out.y.push(dense[1]); out.t.push(dense[2]); out.p.push(dense[3]); out.s.push(0);
  }
  let travelled = 0;
  let next = FINE_STEP;
  for (let i = 0; i < dn - 1; i++) {
    const o = i * 4;
    const seg = Math.hypot(dense[o + 4] - dense[o], dense[o + 5] - dense[o + 1]);
    while (seg > 0 && travelled + seg >= next) {
      push(o, (next - travelled) / seg, next);
      next += FINE_STEP;
    }
    travelled += seg;
  }
  // The end point itself, unless a sample already landed on it.
  if (dn > 1 && travelled - out.s[out.s.length - 1] > 0.05) {
    const o = (dn - 1) * 4;
    out.x.push(dense[o]); out.y.push(dense[o + 1]); out.t.push(dense[o + 2]); out.p.push(dense[o + 3]); out.s.push(travelled);
  }
  return {
    n: out.x.length,
    x: Float32Array.from(out.x),
    y: Float32Array.from(out.y),
    t: Float32Array.from(out.t),
    p: Float32Array.from(out.p),
    s: Float32Array.from(out.s),
    length: out.s.length ? out.s[out.s.length - 1] : 0,
  };
}

/** The fine sample nearest to (x, y), and its distance (in the stroke's own coordinates). */
export function nearestSample(fine: Fine, x: number, y: number): { index: number; distance: number } {
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < fine.n; i++) {
    const d = (fine.x[i] - x) ** 2 + (fine.y[i] - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return { index: best, distance: Math.sqrt(bestD) };
}

/** Position along a stroke at arc length s (clamped), interpolated between fine samples. */
export function pointAt(fine: Fine, s: number): { x: number; y: number } {
  if (fine.n === 0) return { x: 0, y: 0 };
  if (s <= 0) return { x: fine.x[0], y: fine.y[0] };
  if (s >= fine.length) return { x: fine.x[fine.n - 1], y: fine.y[fine.n - 1] };
  let i = Math.min(fine.n - 2, Math.floor(s / FINE_STEP));
  while (i > 0 && fine.s[i] > s) i--;
  while (i < fine.n - 2 && fine.s[i + 1] < s) i++;
  const span = fine.s[i + 1] - fine.s[i];
  const f = span > 0 ? (s - fine.s[i]) / span : 0;
  return { x: fine.x[i] + (fine.x[i + 1] - fine.x[i]) * f, y: fine.y[i] + (fine.y[i + 1] - fine.y[i]) * f };
}
