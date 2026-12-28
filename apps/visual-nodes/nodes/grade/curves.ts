// The curves of a grade: points in 0..1 both ways, joined smoothly without
// overshoot. They are the node's saved state; what the shader reads is each
// one sampled SIZE times (a 1D LUT), one after another in a buffer.
export type Point = [x: number, y: number];

/**
 * `hue...` curves have hue across (they join up at the ends) and are flat at a
 * half when they do nothing. The others are brightness in, brightness out.
 */
export const CURVES = ["all", "red", "green", "blue", "hueHue", "hueSat", "hueLight"] as const;
export type CurveName = (typeof CURVES)[number];
export type Curves = Record<CurveName, Point[]>;

export const SIZE = 256;
export const wraps = (name: CurveName) => name.startsWith("hue");

/** The curve that changes nothing. A hue one starts with a point on each main hue, so dragging one leaves the others. */
export const neutral = (name: CurveName): Point[] => (wraps(name) ? Array.from({ length: 6 }, (_, i): Point => [(i + 0.5) / 6, 0.5]) : [[0, 0], [1, 1]]);
export const neutralCurves = () => Object.fromEntries(CURVES.map((name) => [name, neutral(name)])) as Curves;

/** Sample a curve, at i / (SIZE - 1), or at i / SIZE when it wraps. Points are in order of x. Monotone cubic (Fritsch and Carlson). */
export function sample(points: readonly (readonly [number, number])[], wrap: boolean): Float32Array {
  // Going round, the last points also come before the first, and the first after the last.
  const at = wrap ? [-1, 0, 1].flatMap((turn) => points.map(([x, y]) => [x + turn, y])) : points;
  const last = at.length - 1;
  const slope = (i: number) => (at[i + 1][1] - at[i][1]) / Math.max(1e-6, at[i + 1][0] - at[i][0]);
  const tangent = at.map((_, i) => {
    if (last === 0) return 0;
    if (i === 0) return slope(0);
    if (i === last) return slope(last - 1);
    const [a, b] = [slope(i - 1), slope(i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const out = new Float32Array(SIZE);
  let k = 0;
  for (let i = 0; i < SIZE; i += 1) {
    const x = i / (wrap ? SIZE : SIZE - 1);
    while (k < last - 1 && x > at[k + 1][0]) k += 1;
    if (x <= at[0][0] || last === 0) out[i] = at[0][1];
    else if (x >= at[last][0]) out[i] = at[last][1];
    else {
      const [[x0, y0], [x1, y1]] = [at[k], at[k + 1]];
      const h = x1 - x0;
      const t = (x - x0) / Math.max(1e-6, h);
      const y = (1 + 2 * t) * (1 - t) ** 2 * y0 + t * (1 - t) ** 2 * h * tangent[k] + t * t * (3 - 2 * t) * y1 + t * t * (t - 1) * h * tangent[k + 1];
      out[i] = Math.min(1, Math.max(0, y));
    }
  }
  return out;
}
