// Kink detection: where a squiggle turns tightly enough to count as a hit.
//
// Over the fine samples (FINE_STEP apart in arc length):
//   1. heading θ(i): the direction from sample i-k to i+k, k = smoothPx / 2
//      (a central difference over smoothPx of arc length, which smooths
//      jitter without a separate filter);
//   2. turn per step dθ(i) = θ(i+1) - θ(i), wrapped to (-π, π];
//   3. windowed turn W(i): the sum of dθ over the samples within windowPx of
//      arc length around i, as |Σ dθ| (signed: left and right bends cancel)
//      or Σ |dθ| (absolute);
//   4. kinks are the local maxima of W at or above thresholdDeg, taken
//      strongest first, each suppressing any other within minSpacingPx,
//      ignoring endTrimPx at both ends.
//
// A kink's region comes from where it lies under the squiggle's guide; the
// phrase is the kinks in order, timed by the arc length between them
// (pxPerBeat), optionally quantized.
import { FINE_STEP, type Fine } from "./stroke";
import { regionAt, type GuideShape, type KinkParams, type TimingParams } from "./model";

export interface Kink {
  /** Fine sample index. */
  index: number;
  /** Arc length along the stroke. */
  s: number;
  x: number;
  y: number;
  /** Windowed turn at the peak, degrees. */
  turnDeg: number;
  pressure: number;
  /** When it was drawn: seconds from the stroke's start. */
  t: number;
}

export interface KinkResult {
  kinks: Kink[];
  /** Windowed turn per fine sample, degrees (for the tuning plot). */
  profile: Float32Array;
}

const DEG = 180 / Math.PI;

export function detectKinks(fine: Fine, params: KinkParams): KinkResult {
  const n = fine.n;
  const profile = new Float32Array(n);
  if (n < 3) return { kinks: [], profile };

  // 1. Heading
  const k = Math.max(1, Math.round(params.smoothPx / 2 / FINE_STEP));
  const heading = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - k);
    const b = Math.min(n - 1, i + k);
    heading[i] = Math.atan2(fine.y[b] - fine.y[a], fine.x[b] - fine.x[a]);
  }
  // 2. Turn per step (dθ[i] between samples i and i+1)
  const turn = new Float32Array(n);
  for (let i = 0; i < n - 1; i++) {
    let d = heading[i + 1] - heading[i];
    if (d > Math.PI) d -= Math.PI * 2;
    else if (d <= -Math.PI) d += Math.PI * 2;
    turn[i] = params.signed ? d : Math.abs(d);
  }
  // 3. Windowed sum (prefix sums; the window is in samples, near-uniform spacing)
  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + turn[i];
  const half = Math.max(1, Math.round(params.windowPx / 2 / FINE_STEP));
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - half);
    const b = Math.min(n - 1, i + half);
    profile[i] = Math.abs(prefix[b] - prefix[a]) * DEG;
  }
  // 4. Peaks, strongest first, with suppression
  const trim = params.endTrimPx;
  const candidates: number[] = [];
  for (let i = 1; i < n - 1; i++) {
    if (fine.s[i] < trim || fine.length - fine.s[i] < trim) continue;
    const w = profile[i];
    if (w < params.thresholdDeg) continue;
    // A plateau counts once (its first sample).
    if (w >= profile[i - 1] && w > profile[i + 1]) candidates.push(i);
    else if (w > profile[i - 1] && w === profile[i + 1]) candidates.push(i);
  }
  candidates.sort((a, b) => profile[b] - profile[a]);
  const taken: number[] = [];
  for (const i of candidates) {
    if (taken.every((j) => Math.abs(fine.s[j] - fine.s[i]) >= params.minSpacingPx)) taken.push(i);
  }
  taken.sort((a, b) => a - b);
  return {
    profile,
    kinks: taken.map((i) => ({ index: i, s: fine.s[i], x: fine.x[i], y: fine.y[i], turnDeg: profile[i], pressure: fine.p[i], t: fine.t[i] })),
  };
}

// Memo: detection reruns only when the points array or the parameters change.
const memo = new WeakMap<Fine, { key: string; result: KinkResult }>();

export function kinksOf(fine: Fine, params: KinkParams): KinkResult {
  const key = JSON.stringify(params);
  const hit = memo.get(fine);
  if (hit && hit.key === key) return hit.result;
  const result = detectKinks(fine, params);
  memo.set(fine, { key, result });
  return result;
}

// ------------------------------------------------------------ phrase

export interface Hit {
  /** Beats from the phrase start. */
  beat: number;
  region: number;
  /** Index into the kink list (for flashing it when it plays). */
  kink: number;
  velocity: number;
}

export interface Phrase {
  hits: Hit[];
  /** Beats: from the start to the end of the stroke. */
  length: number;
}

/**
 * A squiggle's phrase. `fine` is in guide-local coordinates (origin at the
 * guide centre); `size` is the guide's half-size.
 */
export function phraseOf(fine: Fine, kinks: Kink[], shape: GuideShape, size: number, timing: TimingParams): Phrase {
  if (kinks.length === 0) return { hits: [], length: 0 };
  // A kink's position on the time axis (arc length, or seconds drawn) and how many make a beat.
  const recorded = timing.source === "recorded";
  const at = (kink: Kink) => (recorded ? kink.t : kink.s);
  const perBeat = recorded ? 60 / timing.bpm : timing.pxPerBeat;
  const end = recorded ? (fine.n ? fine.t[fine.n - 1] : 0) : fine.length;
  const origin = timing.fromFirstKink ? at(kinks[0]) : 0;
  const grid = timing.quantize > 0 ? 1 / timing.quantize : 0;
  const snap = (beat: number) => (grid ? Math.round(beat / grid) * grid : beat);
  const hits = kinks.map((kink, i) => ({
    beat: snap(Math.max(0, at(kink) - origin) / perBeat),
    region: regionAt(shape, kink.x / size, kink.y / size),
    kink: i,
    velocity: timing.pressureVelocity ? 0.35 + 0.65 * kink.pressure : 1,
  }));
  let length = (end - origin) / perBeat;
  if (grid) length = Math.max(grid, Math.ceil(length / grid - 1e-6) * grid);
  // The end can't come before the last hit (quantizing can push a hit past it).
  length = Math.max(length, hits[hits.length - 1].beat + (grid || 0.25));
  return { hits, length };
}
