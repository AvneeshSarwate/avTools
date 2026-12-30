// The document of the split-sweep sketch: the unit square cut into
// axis-aligned rectangles (only the leaves are stored; the lines are their
// edges), each with its own colours, notes and slide; plus the synth patch.
import type { PianoRollNote } from "../../shared/pianoRoll/types";
import type { InstrumentDoc } from "../../shared/instrument/instrument";
import { defaultCircuitPatch } from "./circuitPatch";
import { withPanRoute } from "./panRoute";

export interface Region {
  id: string;
  /** Unit-square coordinates, y down. */
  x: number;
  y: number;
  w: number;
  h: number;
  colorA: string;
  colorB: string;
  /** -1 (left) .. 1 (right). */
  pan: number;
  /** The roll's notes; the first two (by position, then pitch) are A and B. */
  notes: PianoRollNote[];
  /** Seconds for a full ramp-in, ramp-out or A/B sweep. */
  slideSec: number;
  /** logisticSigmoid sharpness, 0 (linear) .. 1 (step). */
  sharpness: number;
  /** The A -> B sweep: left to right (default) or top to bottom; B -> A runs back. */
  direction?: SweepDirection;
}

export type SweepDirection = "horizontal" | "vertical";

export interface SketchDoc extends InstrumentDoc {
  version: 1;
  regions: Region[];
  /** Radius of the tiles' corners inside the frame, as a fraction of the canvas height. */
  cornerRadius: number;
  /** Thickness of the dividers, frame and sweep line, as a fraction of the canvas height. */
  lineWidth: number;
  /** How much louder (dB) a region's note is while it sweeps between A and B. */
  sweepBoostDb: number;
  /** Seconds for the boost to ramp up when a sweep starts, and back down when it ends. */
  sweepBoostRampSec: number;
  /** The scene slots under the presentation (SCENE_SLOTS of them; null: blank). */
  scenes: (Scene | null)[];
  /** Seconds to move to a scene. */
  sceneLerpSec: number;
}

/** A moment of playing: the regions sounding, by id, and each one's sweep phase (0 at A .. 1 at B). */
export interface Scene {
  on: Record<string, number>;
}

export const SCENE_SLOTS = 8;
export const DEFAULT_SCENE_LERP_SEC = 1;

export const DEFAULT_SWEEP_BOOST_DB = 6;
export const DEFAULT_SWEEP_BOOST_RAMP_SEC = 0.05;

/** The corner radius and line width controls work in pixels at this canvas height. */
export const REFERENCE_HEIGHT = 1080;
export const DEFAULT_CORNER_RADIUS = 12 / REFERENCE_HEIGHT;
export const DEFAULT_LINE_WIDTH = 7 / REFERENCE_HEIGHT;

/** Width : height of the grid. Regions are stored in unit coordinates on both axes. */
export const ASPECT = 16 / 9;

export type SplitAxis = "vertical" | "horizontal";

/** Smallest side a split may leave, in unit-square terms. */
export const MIN_SIDE = 0.02;

export const newId = () => Math.random().toString(36).slice(2, 10);

const note = (pitch: number, position: number): PianoRollNote => ({ id: newId(), pitch, position, duration: 1, velocity: 100 });

export function defaultRegion(): Region {
  return {
    id: newId(),
    x: 0, y: 0, w: 1, h: 1,
    colorA: "#e4572e",
    colorB: "#2e86ab",
    pan: 0,
    notes: [note(60, 0), note(67, 1)],
    slideSec: 2,
    sharpness: 0.5,
  };
}

export function defaultDoc(): SketchDoc {
  return { version: 1, regions: [defaultRegion()], cornerRadius: DEFAULT_CORNER_RADIUS, lineWidth: DEFAULT_LINE_WIDTH,
    sweepBoostDb: DEFAULT_SWEEP_BOOST_DB, sweepBoostRampSec: DEFAULT_SWEEP_BOOST_RAMP_SEC, instrument: "sixsines", synth: { parameters: withPanRoute({}) }, circuit: defaultCircuitPatch(),
    scenes: Array.from({ length: SCENE_SLOTS }, () => null), sceneLerpSec: DEFAULT_SCENE_LERP_SEC };
}

export function regionAt(regions: readonly Region[], x: number, y: number): Region | undefined {
  // Half-open on the far edges so a point on a shared edge picks one region.
  return regions.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) ??
    regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}

/** Clamp an anchor inside a region so both halves keep MIN_SIDE. */
export function clampAnchor(region: Region, x: number, y: number) {
  const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  return {
    x: clamp(x, region.x + MIN_SIDE, region.x + region.w - MIN_SIDE),
    y: clamp(y, region.y + MIN_SIDE, region.y + region.h - MIN_SIDE),
  };
}

export function canSplit(region: Region, axis: SplitAxis) {
  return (axis === "vertical" ? region.w : region.h) >= 2 * MIN_SIDE;
}

/** Both halves keep the parent's properties (notes get fresh ids). */
export function splitRegion(region: Region, axis: SplitAxis, anchor: { x: number; y: number }): [Region, Region] {
  // JSON copy: the region may be a valtio proxy, which structuredClone rejects.
  const plain = JSON.parse(JSON.stringify(region)) as Region;
  const copy = (r: Partial<Region>): Region => ({
    ...plain,
    notes: plain.notes.map((n) => ({ ...n, id: newId() })),
    id: newId(),
    ...r,
  });
  if (axis === "vertical") {
    const left = anchor.x - region.x;
    return [copy({ w: left }), copy({ x: anchor.x, w: region.w - left })];
  }
  const top = anchor.y - region.y;
  return [copy({ h: top }), copy({ y: anchor.y, h: region.h - top })];
}

/** The A and B pitches: the first two notes in time (ties: lower first). One note is both. */
export function regionPitches(region: Region): { a: number; b: number } {
  const sorted = [...region.notes].sort((p, q) => p.position - q.position || p.pitch - q.pitch);
  const a = sorted[0]?.pitch ?? 60;
  return { a, b: sorted[1]?.pitch ?? a };
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

// --- deleting a region ---------------------------------------------------------
//
// Regions only ever come from splitting a rectangle in two, so for any region
// R some side is exactly tiled by the regions touching it (in the split tree,
// that side is R's sibling). Stretching those neighbours across R removes it
// and keeps every region a rectangle; no tree is needed. When several sides
// qualify, the one with the fewest neighbours wins (a single full-edge
// neighbour is a plain merge), then left, top, right, bottom.

export type Side = "left" | "top" | "right" | "bottom";
export interface DeletePlan {
  side: Side;
  absorbers: string[];
}

const EPS = 1e-6;

export function deletePlan(regions: readonly Region[], id: string): DeletePlan | null {
  const r = regions.find((region) => region.id === id);
  if (!r || regions.length < 2) return null;
  const plans: DeletePlan[] = [];
  for (const side of ["left", "top", "right", "bottom"] as const) {
    const vertical = side === "left" || side === "right";
    const edge = side === "left" ? r.x : side === "right" ? r.x + r.w : side === "top" ? r.y : r.y + r.h;
    const [lo, hi] = vertical ? [r.y, r.y + r.h] : [r.x, r.x + r.w];
    const touching = regions.filter((n) => {
      if (n.id === r.id) return false;
      const facing = side === "left" ? n.x + n.w : side === "right" ? n.x : side === "top" ? n.y + n.h : n.y;
      if (Math.abs(facing - edge) > EPS) return false;
      const [a, b] = vertical ? [n.y, n.y + n.h] : [n.x, n.x + n.w];
      return Math.min(b, hi) - Math.max(a, lo) > EPS;
    });
    if (touching.length === 0) continue;
    const inside = touching.every((n) => {
      const [a, b] = vertical ? [n.y, n.y + n.h] : [n.x, n.x + n.w];
      return a >= lo - EPS && b <= hi + EPS;
    });
    const covered = touching.reduce((sum, n) => sum + (vertical ? n.h : n.w), 0);
    if (inside && Math.abs(covered - (hi - lo)) < EPS * 10) plans.push({ side, absorbers: touching.map((n) => n.id) });
  }
  plans.sort((p, q) => p.absorbers.length - q.absorbers.length);
  return plans[0] ?? null;
}

/** Stretch the plan's neighbours across the deleted region (mutates `regions`). */
export function applyDelete(regions: Region[], id: string, plan: DeletePlan) {
  const index = regions.findIndex((region) => region.id === id);
  if (index < 0) return;
  const r = regions[index];
  for (const n of regions) {
    if (!plan.absorbers.includes(n.id)) continue;
    if (plan.side === "left") n.w += r.w;
    else if (plan.side === "right") {
      n.x = r.x;
      n.w += r.w;
    } else if (plan.side === "top") n.h += r.h;
    else {
      n.y = r.y;
      n.h += r.h;
    }
  }
  regions.splice(index, 1);
}
