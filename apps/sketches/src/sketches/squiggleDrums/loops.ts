// Play lines: finding the loops drawn in them, what each loop encloses, and
// the timed path a playing dot follows.
//
// Loop detection walks the line's fine samples. At sample i it looks for an
// earlier sample j, at least minLoopPx of arc length back and after the end
// of the previous loop, within closeTolPx of it: the line has come back on
// itself (a crossing, or a near-closure). Of the run of samples that keep
// qualifying from there, the closest pair is the loop's closing point; the
// loop is samples j..i. The search then continues after i, so loops are
// sequential and never nest.
//
// A loop encloses a squiggle when at least `enclose` of its fine samples lie
// inside the loop's polygon. Enclosed squiggles play together (in parallel)
// while the dot goes round; the loop lasts as long as the longest phrase. An
// empty loop is a rest of arcLength / restPxPerBeat beats. Between loops the
// dot travels at travelPxPerSec and nothing plays.
import { kinksOf, phraseOf, type Phrase } from "./kinks";
import type { LineParams, SketchDoc, Squiggle } from "./model";
import { FINE_STEP, fineOf, type Fine } from "./stroke";

export interface Loop {
  /** Fine sample indices: the loop runs j0 → j1 along the line. */
  j0: number;
  j1: number;
  /** Polygon (world units), x, y pairs. */
  polygon: number[];
  /** Squiggle ids inside. */
  squiggles: string[];
}

export function detectLoops(fine: Fine, params: LineParams): Omit<Loop, "squiggles">[] {
  const loops: Omit<Loop, "squiggles">[] = [];
  const tol2 = params.closeTolPx * params.closeTolPx;
  const gap = Math.max(4, Math.round(params.minLoopPx / FINE_STEP));
  let floor = 0; // samples before this belong to an earlier loop
  const closest = (i: number) => {
    let best = -1;
    let bestD = Infinity;
    for (let j = floor; j <= i - gap; j++) {
      const d = (fine.x[i] - fine.x[j]) ** 2 + (fine.y[i] - fine.y[j]) ** 2;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
    return { j: best, d: bestD };
  };
  let i = floor + gap;
  while (i < fine.n) {
    const first = closest(i);
    if (first.j < 0 || first.d > tol2) {
      i++;
      continue;
    }
    // Follow the run while it still qualifies; keep the tightest pair.
    let best = { i, j: first.j, d: first.d };
    let k = i + 1;
    while (k < fine.n) {
      const c = closest(k);
      if (c.j < 0 || c.d > tol2) break;
      if (c.d < best.d) best = { i: k, j: c.j, d: c.d };
      k++;
    }
    const polygon: number[] = [];
    for (let m = best.j; m <= best.i; m++) polygon.push(fine.x[m], fine.y[m]);
    loops.push({ j0: best.j, j1: best.i, polygon });
    floor = best.i;
    i = best.i + gap;
  }
  return loops;
}

export function pointInPolygon(polygon: readonly number[], x: number, y: number): boolean {
  let inside = false;
  const n = polygon.length / 2;
  for (let a = 0, b = n - 1; a < n; b = a++) {
    const xa = polygon[2 * a], ya = polygon[2 * a + 1];
    const xb = polygon[2 * b], yb = polygon[2 * b + 1];
    if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
  }
  return inside;
}

function encloses(polygon: readonly number[], squiggle: Squiggle, fraction: number): boolean {
  const fine = fineOf(squiggle.points);
  if (fine.n === 0) return false;
  // Every 4th sample is plenty for a fraction.
  let total = 0;
  let inside = 0;
  for (let i = 0; i < fine.n; i += 4) {
    total++;
    if (pointInPolygon(polygon, fine.x[i] + squiggle.x, fine.y[i] + squiggle.y)) inside++;
  }
  return inside / total >= fraction;
}

// Memo: the loops of a line are recomputed only when the line, the line
// parameters, or a squiggle's points or position change (it is read every frame).
const arrayIds = new WeakMap<object, number>();
let nextArrayId = 1;
const arrayId = (array: object) => {
  let id = arrayIds.get(array);
  if (!id) arrayIds.set(array, (id = nextArrayId++));
  return id;
};
const loopMemo = new WeakMap<object, { key: string; loops: Loop[] }>();

export function loopsOf(points: readonly number[], doc: SketchDoc): Loop[] {
  const key = JSON.stringify(doc.line) + doc.squiggles.map((s) => `${s.id}:${s.x}:${s.y}:${arrayId(s.points)}`).join(",");
  const hit = loopMemo.get(points);
  if (hit && hit.key === key) return hit.loops;
  const fine = fineOf(points);
  const loops = detectLoops(fine, doc.line).map((loop) => ({
    ...loop,
    squiggles: doc.squiggles.filter((s) => encloses(loop.polygon, s, doc.line.enclose)).map((s) => s.id),
  }));
  loopMemo.set(points, { key, loops });
  return loops;
}

export function squigglePhrase(squiggle: Squiggle, doc: SketchDoc): Phrase {
  const fine = fineOf(squiggle.points);
  const { kinks } = kinksOf(fine, doc.kink);
  return phraseOf(fine, kinks, squiggle.shape, squiggle.size, doc.timing);
}

// ------------------------------------------------------------ schedule

/** One piece of the dot's journey: arc length s0 → s1 over seconds t0 → t1 (from the instance's start). */
export interface Span {
  s0: number;
  s1: number;
  t0: number;
  t1: number;
  /** A loop: the squiggles it plays (empty: a rest). Absent: travel between loops. */
  loop?: { squiggles: string[] };
}

/** The timed path of one play of a line, read at its start (later edits don't change a play in progress). */
export function scheduleOf(points: readonly number[], doc: SketchDoc): { spans: Span[]; duration: number } {
  const fine = fineOf(points);
  const loops = loopsOf(points, doc);
  const secPerBeat = 60 / doc.timing.bpm;
  const spans: Span[] = [];
  let t = 0;
  let s = 0;
  const travel = (to: number) => {
    if (to <= s) return;
    const dt = (to - s) / Math.max(1, doc.line.travelPxPerSec);
    spans.push({ s0: s, s1: to, t0: t, t1: t + dt });
    t += dt;
    s = to;
  };
  for (const loop of loops) {
    travel(fine.s[loop.j0]);
    const end = fine.s[loop.j1];
    const phrases = loop.squiggles
      .map((id) => doc.squiggles.find((q) => q.id === id))
      .filter((q): q is Squiggle => !!q)
      .map((q) => squigglePhrase(q, doc));
    const beats = phrases.length
      ? Math.max(0, ...phrases.map((p) => p.length))
      : (end - s) / Math.max(1, doc.line.restPxPerBeat);
    const grid = doc.timing.quantize > 0 ? 1 / doc.timing.quantize : 0;
    const snapped = grid && !phrases.length ? Math.max(grid, Math.round(beats / grid) * grid) : beats;
    const dt = Math.max(0.05, snapped * secPerBeat);
    spans.push({ s0: s, s1: end, t0: t, t1: t + dt, loop: { squiggles: loop.squiggles } });
    t += dt;
    s = end;
  }
  travel(fine.length);
  return { spans, duration: t };
}

/** Arc length of the dot at time `elapsed` seconds into a play. */
export function arcAt(spans: Span[], elapsed: number): number {
  for (const span of spans) {
    if (elapsed <= span.t1) {
      const f = span.t1 > span.t0 ? Math.max(0, (elapsed - span.t0) / (span.t1 - span.t0)) : 1;
      return span.s0 + (span.s1 - span.s0) * f;
    }
  }
  return spans.length ? spans[spans.length - 1].s1 : 0;
}
