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
// Circle triggers still play inside loops, interrupting the rest.
//
// A rest starts and ends at a self-intersection. Loops are sequential.
//
// Timing: between events the dot travels at travelPxPerSec and nothing
// plays. At a trigger group, with holdAtHits the dot waits there for the
// longest phrase in the group; without, the phrases start and the dot carries on.
import { kinksOf, phraseOf, type Phrase } from "./kinks";
import type { LineParams, SketchDoc, Squiggle } from "./model";
import { fineOf, type Fine } from "./stroke";

export interface Loop {
  /** Arc lengths at the two visits to the intersection. */
  s0: number;
  s1: number;
  /** Polygon (world units), x, y pairs. */
  polygon: number[];
}

export function detectLoops(fine: Fine, params: LineParams): Loop[] {
  const { x, y, s, n } = fine;
  const loops: Loop[] = [];
  let floor = 0;
  let previousEnd = 0;

  for (let i = 2; i < n - 1; i++) {
    const dx = x[i + 1] - x[i];
    const dy = y[i + 1] - y[i];
    let crossing: { j: number; t: number; s0: number; s1: number } | undefined;

    for (let j = floor; j < i - 1 && s[i + 1] - s[j] >= params.minLoopPx; j++) {
      if (Math.max(x[i], x[i + 1]) < Math.min(x[j], x[j + 1]) ||
          Math.min(x[i], x[i + 1]) > Math.max(x[j], x[j + 1]) ||
          Math.max(y[i], y[i + 1]) < Math.min(y[j], y[j + 1]) ||
          Math.min(y[i], y[i + 1]) > Math.max(y[j], y[j + 1])) continue;

      const ex = x[j + 1] - x[j];
      const ey = y[j + 1] - y[j];
      const cross = dx * ey - dy * ex;
      if (cross === 0) continue; // Parallel or retracing an existing segment.
      const ox = x[j] - x[i];
      const oy = y[j] - y[i];
      const t = (ox * ey - oy * ex) / cross;
      const u = (ox * dy - oy * dx) / cross;
      if (t < 0 || t > 1 || u < 0 || u > 1 || (crossing && t >= crossing.t)) continue;

      const s0 = s[j] + u * (s[j + 1] - s[j]);
      const s1 = s[i] + t * (s[i + 1] - s[i]);
      if (s0 < previousEnd || s1 - s0 < params.minLoopPx) continue;
      crossing = { j, t, s0, s1 };
    }

    if (!crossing) continue;
    const polygon = [x[i] + crossing.t * dx, y[i] + crossing.t * dy];
    for (let k = crossing.j + 1; k <= i; k++) polygon.push(x[k], y[k]);
    loops.push({ s0: crossing.s0, s1: crossing.s1, polygon });
    floor = i;
    previousEnd = crossing.s1;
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
export function detectTriggers(fine: Fine, squiggles: readonly Squiggle[], params: LineParams): Trigger[] {
  const r2 = params.triggerRadiusPx * params.triggerRadiusPx;
  const passes: { i: number; id: string }[] = [];
  for (const squiggle of squiggles) {
    let best = -1;
    let bestD = Infinity;
    const close = () => {
      if (best >= 0) passes.push({ i: best, id: squiggle.id });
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
    if (last && s - last.s <= params.groupPx && !last.squiggles.includes(pass.id)) {
      last.squiggles.push(pass.id);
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

export function lineEvents(points: readonly number[], doc: SketchDoc, fine = fineOf(points)): LineEvents {
  const key = JSON.stringify(doc.line) + doc.squiggles.map((s) => `${s.id}:${s.x}:${s.y}:${arrayId(s.points)}`).join(",");
  const hit = memo.get(fine);
  if (hit && hit.key === key) return hit.events;
  const loops = detectLoops(fine, doc.line);
  const events = { loops, triggers: detectTriggers(fine, doc.squiggles, doc.line) };
  memo.set(fine, { key, events });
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
  let restRate = 0;
  const travel = (to: number) => {
    if (to <= s) return;
    const dt = (to - s) * (restRate || 1 / Math.max(1, doc.line.travelPxPerSec));
    spans.push({ s0: s, s1: to, t0: t, t1: t + dt, rest: restRate ? true : undefined });
    t += dt;
    s = to;
  };
  type Event = { s: number; trigger: Trigger } | { s: number; restRate: number };
  const events: Event[] = triggers.map((trigger) => ({ s: trigger.s, trigger }));
  for (const loop of loops) {
    const length = loop.s1 - loop.s0;
    const beats = length / Math.max(1, doc.line.restPxPerBeat);
    const snapped = grid ? Math.max(grid, Math.round(beats / grid) * grid) : beats;
    const duration = Math.max(0.05, snapped * secPerBeat);
    events.push({ s: loop.s0, restRate: duration / length }, { s: loop.s1, restRate: 0 });
  }
  events.sort((a, b) => a.s - b.s);
  for (const event of events) {
    travel(event.s);
    if ("restRate" in event) {
      restRate = event.restRate;
      continue;
    }
    const phrases = event.trigger.squiggles
      .map((id) => doc.squiggles.find((q) => q.id === id))
      .filter((q): q is Squiggle => !!q)
      .map((q) => squigglePhrase(q, doc));
    const hold = doc.line.holdAtHits ? Math.max(0, ...phrases.map((p) => p.length)) * secPerBeat : 0;
    spans.push({ s0: s, s1: s, t0: t, t1: t + hold, squiggles: event.trigger.squiggles });
    t += hold;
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
