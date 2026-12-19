// Play lines: what a line plays, and the timed path a playing dot follows.
//
// Triggers: a line passing within triggerRadiusPx of a squiggle's centre (its
// guide origin) triggers that squiggle, at the line's closest approach. Each
// run of samples inside the radius is one pass, so a line can trigger the same
// squiggle on several passes. Triggers within groupPx of arc length of each
// other form one group and play together (in parallel).
//
// Rests: a loop drawn in the line is a silent rest of
// arcLength / restPxPerBeat beats (quantized), while the dot goes round it.
// A trigger inside a loop's stretch of line is ignored (the loop is a rest).
//
// Loop detection walks the line's fine samples. At sample i it looks for an
// earlier sample j, at least minLoopPx of arc length back and after the end
// of the previous loop, within closeTolPx of it: the line has come back on
// itself (a crossing, or a near-closure). Of the run of samples that keep
// qualifying from there, the closest pair is the loop's closing point; the
// loop is samples j..i. The search then continues after i, so loops are
// sequential and never nest.
//
// Timing: between events the dot travels at travelPxPerSec and nothing
// plays. At a trigger group, with holdAtHits the dot waits there for the
// longest phrase in the group; without, the phrases start and the dot carries on.
import { kinksOf, phraseOf, type Phrase } from "./kinks";
import type { LineParams, SketchDoc, Squiggle } from "./model";
import { FINE_STEP, fineOf, type Fine } from "./stroke";

export interface Loop {
  /** Fine sample indices: the loop runs j0 → j1 along the line. */
  j0: number;
  j1: number;
  /** Polygon (world units), x, y pairs. */
  polygon: number[];
}

export function detectLoops(fine: Fine, params: LineParams): Loop[] {
  const loops: Loop[] = [];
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

/** Squiggles triggered together at one point of the line. */
export interface Trigger {
  /** Arc length along the line, and the point there (world units). */
  s: number;
  x: number;
  y: number;
  squiggles: string[];
}

/** Every pass of the line within triggerRadiusPx of a squiggle's centre, at its closest approach, grouped. */
export function detectTriggers(fine: Fine, squiggles: readonly Squiggle[], params: LineParams, loops: Loop[]): Trigger[] {
  const r2 = params.triggerRadiusPx * params.triggerRadiusPx;
  const inLoop = (i: number) => loops.some((loop) => i > loop.j0 && i < loop.j1);
  const passes: { i: number; id: string }[] = [];
  for (const squiggle of squiggles) {
    let best = -1;
    let bestD = Infinity;
    const close = () => {
      if (best >= 0 && !inLoop(best)) passes.push({ i: best, id: squiggle.id });
      best = -1;
      bestD = Infinity;
    };
    for (let i = 0; i < fine.n; i++) {
      const d = (fine.x[i] - squiggle.x) ** 2 + (fine.y[i] - squiggle.y) ** 2;
      if (d <= r2) {
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      } else {
        close();
      }
    }
    close();
  }
  passes.sort((a, b) => a.i - b.i);
  const triggers: Trigger[] = [];
  for (const pass of passes) {
    const s = fine.s[pass.i];
    const last = triggers[triggers.length - 1];
    if (last && s - last.s <= params.groupPx) {
      if (!last.squiggles.includes(pass.id)) last.squiggles.push(pass.id);
    } else {
      triggers.push({ s, x: fine.x[pass.i], y: fine.y[pass.i], squiggles: [pass.id] });
    }
  }
  return triggers;
}

// Memo: a line's loops and triggers are recomputed only when the line, the
// line parameters, or a squiggle's position or points change (read every frame).
const arrayIds = new WeakMap<object, number>();
let nextArrayId = 1;
const arrayId = (array: object) => {
  let id = arrayIds.get(array);
  if (!id) arrayIds.set(array, (id = nextArrayId++));
  return id;
};
export interface LineEvents {
  loops: Loop[];
  triggers: Trigger[];
}
const memo = new WeakMap<object, { key: string; events: LineEvents }>();

export function lineEvents(points: readonly number[], doc: SketchDoc): LineEvents {
  const key = JSON.stringify(doc.line) + doc.squiggles.map((s) => `${s.id}:${s.x}:${s.y}:${arrayId(s.points)}`).join(",");
  const hit = memo.get(points);
  if (hit && hit.key === key) return hit.events;
  const fine = fineOf(points);
  const loops = detectLoops(fine, doc.line);
  const events = { loops, triggers: detectTriggers(fine, doc.squiggles, doc.line, loops) };
  memo.set(points, { key, events });
  return events;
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
  /** Squiggles that start at t0 (a trigger group). */
  squiggles?: string[];
  /** A loop's silent rest. */
  rest?: true;
}

/** The timed path of one pass of a line, read at its start (later edits apply from the next pass). */
export function scheduleOf(points: readonly number[], doc: SketchDoc): { spans: Span[]; duration: number } {
  const fine = fineOf(points);
  const { loops, triggers } = lineEvents(points, doc);
  const secPerBeat = 60 / doc.timing.bpm;
  const grid = doc.timing.quantize > 0 ? 1 / doc.timing.quantize : 0;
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
  type Event = { s: number; loop?: Loop; trigger?: Trigger };
  const events: Event[] = [
    ...loops.map((loop) => ({ s: fine.s[loop.j0], loop })),
    ...triggers.map((trigger) => ({ s: trigger.s, trigger })),
  ].sort((a, b) => a.s - b.s);
  for (const event of events) {
    travel(event.s);
    if (event.loop) {
      const end = fine.s[event.loop.j1];
      const beats = (end - s) / Math.max(1, doc.line.restPxPerBeat);
      const snapped = grid ? Math.max(grid, Math.round(beats / grid) * grid) : beats;
      const dt = Math.max(0.05, snapped * secPerBeat);
      spans.push({ s0: s, s1: end, t0: t, t1: t + dt, rest: true });
      t += dt;
      s = end;
    } else if (event.trigger) {
      const phrases = event.trigger.squiggles
        .map((id) => doc.squiggles.find((q) => q.id === id))
        .filter((q): q is Squiggle => !!q)
        .map((q) => squigglePhrase(q, doc));
      const hold = doc.line.holdAtHits ? Math.max(0, ...phrases.map((p) => p.length)) * secPerBeat : 0;
      spans.push({ s0: s, s1: s, t0: t, t1: t + hold, squiggles: event.trigger.squiggles });
      t += hold;
    }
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
