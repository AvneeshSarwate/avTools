// The page's transport: one tempo and one grid that every sketch on the page
// plays to. Its beats are the root context's tempo map (shared/clock.ts), so a
// wait for a beat is retimed when the tempo changes.
//
// A sketch has tempo and quantize settings of its own (saved with its
// project). On its own page those drive the transport (followTempo). A host
// that shows several sketches (the composite) sets an override instead, which
// replaces every sketch's own settings without touching their projects.
//
// Grid lines are `origin + k * grid` beats. A take starts with a line at its
// first instant (resetTransport), so a replay meets the same lines.
import { proxy } from "valtio";
import type { TimeContext } from "@avtools/core-timing";
import { clockNow, rootContext } from "./clock";

/**
 * What quantize snaps. length: lengths and starts only, what is inside is
 * stretched evenly to fit. notes: the events inside snap to the grid too.
 */
export type QuantizeMode = "length" | "notes";

export interface TimingSettings {
  bpm: number;
  /** Grid steps per beat (0: off; under 1: steps longer than a beat). */
  quantize: number;
  quantizeMode: QuantizeMode;
}

export const QUANTIZE_OPTIONS: { value: number; label: string }[] = [
  { value: 0.25, label: "1 bar" }, { value: 0.5, label: "1/2" }, { value: 1, label: "1/4" }, { value: 2, label: "1/8" },
  { value: 3, label: "1/8 T" }, { value: 4, label: "1/16" }, { value: 8, label: "1/32" },
];

/** The host's settings, over every sketch's own (null: each sketch's own). */
export const transport = proxy<{ override: TimingSettings | null }>({ override: null });

/** A sketch's timing settings as they apply now: the host's where it sets them. */
export const effectiveTiming = <T extends TimingSettings>(own: T): T => (transport.override ? { ...own, ...transport.override } : own);

/** A grid step in beats (0: off). */
export const gridOf = (timing: TimingSettings) => (timing.quantize > 0 ? 1 / timing.quantize : 0);

let origin = 0;
const tempoListeners = new Set<() => void>();

function setTempo(bpm: number) {
  const root = rootContext();
  if (root.tempo.bpmAtTime(Infinity) === bpm) return;
  root.setBpm(bpm);
  for (const listener of tempoListeners) listener();
}

/** A sketch's own tempo drives the transport, unless a host does. */
export function followTempo(bpm: number) {
  if (!transport.override) setTempo(bpm);
}

export function setTransportOverride(timing: TimingSettings) {
  transport.override = timing;
  setTempo(timing.bpm);
}

/** Called as part of every tempo change, so contexts with a tempo of their own change at the same instant. */
export function onTempo(listener: () => void) {
  tempoListeners.add(listener);
}

/** Put a grid line at `time` (nothing should be playing). */
export function resetTransport(time: number) {
  origin = rootContext().tempo.beatsAtTime(time);
}

/** Transport beats at a clock time (default: now, for input; code running on the clock passes logicalTime()). */
export const transportBeats = (time = clockNow()) => rootContext().tempo.beatsAtTime(time);

/** The time of the clock event being handled: where a wait made now counts from. */
export const logicalTime = () => rootContext().mostRecentDescendentTime;

/** The first grid line at or after `beat` (`beat` itself when it is on one, or with no grid). */
export function nextLine(beat: number, grid: number): number {
  return grid > 0 ? origin + Math.ceil((beat - origin) / grid - 1e-6) * grid : beat;
}

/** The grid line nearest to `beat`. */
export const nearestLine = (beat: number, grid: number) => origin + Math.round((beat - origin) / grid) * grid;

/** Wait in `ctx` (whatever its own tempo) until a transport beat; returns at once if it has passed. */
export async function waitForBeat(ctx: TimeContext, beat: number): Promise<void> {
  if (beat <= transportBeats(logicalTime()) + 1e-9) return;
  const root = rootContext();
  await root.scheduler.sleepUntilBeats(ctx, root.tempo, beat);
}

/** `beats` rounded to whole grid steps, at least `least` of them. */
export const snapLength = (beats: number, grid: number, least = 1) => Math.max(least, Math.round(beats / grid)) * grid;

export interface PlacedOnset {
  /** Where it lands, in steps. */
  at: number;
  /** The part of its step it has to itself, in steps (1 when alone). */
  slot: number;
  /** The onset that sounds here: its own index, or an earlier one it was merged into. */
  owner: number;
}

/**
 * Snap onsets (in steps, ascending) to the nearest step, none past `last`.
 * Onsets that land on the same step split it evenly, in order; neighbours in
 * it that are the same (`same`) merge into the first.
 */
export function placeOnsets(onsets: readonly number[], same: (a: number, b: number) => boolean, last = Infinity): PlacedOnset[] {
  const stepOf = (i: number) => Math.min(last, Math.max(0, Math.round(onsets[i])));
  const out: PlacedOnset[] = [];
  for (let from = 0; from < onsets.length;) {
    const step = stepOf(from);
    const owners: number[] = [];
    let to = from;
    for (; to < onsets.length && stepOf(to) === step; to++) {
      const previous = owners[owners.length - 1];
      if (previous === undefined || !same(previous, to)) owners.push(to);
      out.push({ at: owners.length - 1, slot: 0, owner: owners[owners.length - 1] });
    }
    const slot = 1 / owners.length;
    for (let i = from; i < to; i++) out[i] = { at: step + out[i].at * slot, slot, owner: out[i].owner };
    from = to;
  }
  return out;
}
