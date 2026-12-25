// Play lines: what a line plays, and the timed path a playing dot follows.
//
// Triggers: a line passing within triggerRadiusPx of a squiggle's centre (its
// guide origin) triggers that squiggle, at the line's closest approach. Each
// run of samples inside the radius is one pass, so a line can trigger the same
// squiggle on several passes. Triggers within groupPx of arc length of each
// other form one group and play together (in parallel).
//
// Rests: a loop drawn in the line is a silent rest of
// arcLength / restPxPerBeat beats, while the dot goes round it.
// Circle triggers still play inside loops, interrupting the rest.
//
// A rest starts and ends at a self-intersection. Loops are sequential.
//
// Timing: between events the dot travels at travelPxPerSec and nothing
// plays. At a trigger group, with holdAtHits the dot waits there for the
// longest phrase in the group; without, the phrases start and the dot carries on.
import { effectiveTiming, gridOf, snapLength } from "../../shared/transport";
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

/** One piece of the dot's journey: arc length s0 → s1 over transport beats t0 → t1 (from the instance's start). */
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

/**
 * The timed path of one pass of a line, in beats, read at its start (later
 * edits apply from the next pass). Quantized, every phrase starts on a grid
 * step: the time between two phrases (travel and rests together) is rounded to
 * whole steps and the dot's speed there adjusted to fit, and so is the way to
 * the first phrase and from the last to the line's end.
 */
export function scheduleOf(points: readonly number[], doc: SketchDoc): { spans: Span[]; duration: number } {
  const fine = fineOf(points);
  const { loops, triggers } = lineEvents(points, doc);
  const timing = effectiveTiming(doc.timing);
  const beatsPerSec = timing.bpm / 60;
  const grid = gridOf(timing);
  const spans: Span[] = [];
  let t = 0;
  let s = 0;
  /** Beats per unit of arc length inside a rest (0: travelling). */
  let restRate = 0;
  /** The first span since the last phrase, and when that phrase let the dot go. */
  let gapFrom = 0;
  let gapStart = 0;
  const travel = (to: number) => {
    if (to <= s) return;
    const dt = (to - s) * (restRate || beatsPerSec / Math.max(1, doc.line.travelPxPerSec));
    spans.push({ s0: s, s1: to, t0: t, t1: t + dt, rest: restRate ? true : undefined });
    t += dt;
    s = to;
  };
  /** Round the gap just travelled to at least `least` steps. */
  const snapGap = (least: number) => {
    const length = t - gapStart;
    if (grid && length > 0) {
      const scale = snapLength(length, grid, least) / length;
      for (let i = gapFrom; i < spans.length; i++) {
        spans[i].t0 = gapStart + (spans[i].t0 - gapStart) * scale;
        spans[i].t1 = gapStart + (spans[i].t1 - gapStart) * scale;
      }
      t = gapStart + length * scale;
    }
  };
  type Event = { s: number; trigger: Trigger } | { s: number; restRate: number };
  const events: Event[] = triggers.map((trigger) => ({ s: trigger.s, trigger }));
  for (const loop of loops) {
    const length = loop.s1 - loop.s0;
    const beats = length / Math.max(1, doc.line.restPxPerBeat);
    const duration = Math.max(0.05 * beatsPerSec, grid ? snapLength(beats, grid) : beats);
    events.push({ s: loop.s0, restRate: duration / length }, { s: loop.s1, restRate: 0 });
  }
  events.sort((a, b) => a.s - b.s);
  let first = true;
  for (const event of events) {
    travel(event.s);
    if ("restRate" in event) {
      restRate = event.restRate;
      continue;
    }
    // Phrases the dot doesn't wait for stay at least a step apart, so they keep their order.
    snapGap(first || doc.line.holdAtHits ? 0 : 1);
    first = false;
    const phrases = event.trigger.squiggles
      .map((id) => doc.squiggles.find((q) => q.id === id))
      .filter((q): q is Squiggle => !!q)
      .map((q) => squigglePhrase(q, doc));
    const hold = doc.line.holdAtHits ? Math.max(0, ...phrases.map((p) => p.length)) : 0;
    spans.push({ s0: s, s1: s, t0: t, t1: t + hold, squiggles: event.trigger.squiggles });
    t += hold;
    gapFrom = spans.length;
    gapStart = t;
  }

  travel(fine.length);
  // Without holding, the next pass starts at least a step after the last phrase did.
  snapGap(first || !doc.line.holdAtHits ? 1 : 0);
  return { spans, duration: Math.max(t, grid) };
}
/**
 * A pass under way, moved to another grid. `old` is its schedule, `next` the
 * same journey scheduled on the new grid (scheduleOf: the same spans, timed
 * differently), `started` how many spans have begun. A phrase already playing
 * finishes as it was. The gap under way (or after that phrase) is shortened or
 * lengthened so the next phrase starts at `land(earliest, ideal)`; everything
 * after it follows `next`. The dot doesn't jump.
 */
export function regridSchedule(
  old: Span[], next: { spans: Span[]; duration: number }, started: number, elapsed: number,
  land: (earliest: number, ideal: number) => number,
): { spans: Span[]; duration: number } {
  const spans = old.slice(0, started);
  const current = spans[started - 1];
  let from = elapsed;
  /** How much of a travelling span under way is done (1: nothing of it left to retime). */
  let done = 1;
  if (current?.squiggles) from = Math.max(elapsed, current.t1);
  else if (current && current.t1 > current.t0) done = Math.min(1, Math.max(0, (elapsed - current.t0) / (current.t1 - current.t0)));
  if (done > 1 - 1e-6) done = 1;

  let after = started;
  while (after < next.spans.length && !next.spans[after].squiggles) after++;
  // What is left of the gap: each span's length on the new grid, or if that rounded it away, on the old one.
  const lengths = (source: Span[]) => {
    const rest = source.slice(started, after).map((span) => span.t1 - span.t0);
    const partial = done < 1 ? (source[started - 1].t1 - source[started - 1].t0) * (1 - done) : 0;
    return { partial, rest, total: rest.reduce((sum, length) => sum + length, partial) };
  };
  const ideal = lengths(next.spans);
  const share = ideal.total > 0 ? ideal : lengths(old);
  const target = land(from, from + ideal.total);
  const scale = share.total > 0 ? (target - from) / share.total : 0;
  let t = from;
  if (done < 1) {
    // Its start moves too, so the dot is where it was and only its speed changes.
    const left = share.partial * scale;
    spans[started - 1] = { ...current, t0: elapsed - (left * done) / (1 - done), t1: elapsed + left };
    t += left;
  }
  share.rest.forEach((length, i) => {
    spans.push({ ...next.spans[started + i], t0: t, t1: t + length * scale });
    t += length * scale;
  });
  const shift = target - (after < next.spans.length ? next.spans[after].t0 : next.duration);
  for (const span of next.spans.slice(after)) spans.push({ ...span, t0: span.t0 + shift, t1: span.t1 + shift });
  return { spans, duration: next.duration + shift };
}

/** Arc length of the dot `elapsed` beats into a play. */
export function arcAt(spans: Span[], elapsed: number): number {
  for (const span of spans) {
    if (elapsed <= span.t1) {
      const f = span.t1 > span.t0 ? Math.max(0, (elapsed - span.t0) / (span.t1 - span.t0)) : 1;
      return span.s0 + (span.s1 - span.s0) * f;
    }
  }
  return spans.length ? spans[spans.length - 1].s1 : 0;
}
