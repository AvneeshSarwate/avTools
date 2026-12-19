// The add-stroke flow as an explicit state machine, and the live (not yet
// committed) strokes.
//
//   step       shows                              actions → next step
//   ─────────  ─────────────────────────────────  ─────────────────────────────────────
//   idle       the tool (select / draw / play)    addStroke → placing
//   placing    the guide, draggable               drag: move it; donePlacing → drawing;
//                                                 cancel → idle
//   drawing    the guide, fixed; ink as drawn     pen down: begin the stroke;
//                                                 pen up (≥ 2 points) → review;
//                                                 cancel → idle
//   review     the stroke with its kinks          redo → drawing (stroke dropped,
//                                                 guide kept where it is);
//                                                 done → idle (committed as a squiggle,
//                                                 selected); cancel → idle
//
// Decisions: the guide is stored with the squiggle and moves with it (its
// regions are what the kinks mean). Redo keeps the guide's position. The next
// add-stroke starts the guide where the last one was placed.
import { newId, roundPoints, WORLD_H, WORLD_W } from "./model";
import { StrokeBuilder } from "./stroke";
import { doc, history, ui } from "./store";

/** Strokes in progress: plain objects, read by the canvas every frame. */
export const live: {
  /** The add-stroke flow's stroke, in guide-local coordinates. */
  stroke: StrokeBuilder | null;
  /** A play line being drawn (draw tool), world coordinates. */
  line: StrokeBuilder | null;
} = { stroke: null, line: null };

let lastPlaced = { x: WORLD_W / 2, y: WORLD_H / 2 };

export function addStroke() {
  ui.selected = null;
  live.stroke = null;
  ui.flow = { step: "placing", ...lastPlaced };
}

export function moveGuide(x: number, y: number) {
  if (ui.flow.step !== "placing") return;
  const margin = 20;
  ui.flow = { step: "placing", x: Math.max(margin, Math.min(WORLD_W - margin, x)), y: Math.max(margin, Math.min(WORLD_H - margin, y)) };
}

export function donePlacing() {
  const flow = ui.flow;
  if (flow.step !== "placing") return;
  lastPlaced = { x: flow.x, y: flow.y };
  ui.flow = { step: "drawing", x: flow.x, y: flow.y };
}

/** Pen down in the drawing step. Returns the builder to feed, or null if this step doesn't take a stroke. */
export function beginStroke(): StrokeBuilder | null {
  if (ui.flow.step !== "drawing" || live.stroke) return null;
  live.stroke = new StrokeBuilder();
  return live.stroke;
}

/** Pen up. A tap (under 2 points) is dropped and the step waits for a real stroke. */
export function endStroke() {
  const flow = ui.flow;
  if (flow.step !== "drawing" || !live.stroke) return;
  if (live.stroke.count < 2) {
    live.stroke = null;
    return;
  }
  ui.flow = { step: "review", x: flow.x, y: flow.y };
}

export function redo() {
  const flow = ui.flow;
  if (flow.step !== "review" && flow.step !== "drawing") return;
  live.stroke = null;
  ui.flow = { step: "drawing", x: flow.x, y: flow.y };
}

export function done() {
  const flow = ui.flow;
  if (flow.step !== "review" || !live.stroke) return;
  const id = newId("sq");
  const points = roundPoints(live.stroke.points);
  history.commit("add squiggle", (d) => {
    d.squiggles.push({ id, x: flow.x, y: flow.y, shape: doc.guideShape, mode: doc.guideMode, size: doc.guideSize, points });
  });
  live.stroke = null;
  ui.flow = { step: "idle" };
  ui.selected = { kind: "squiggle", id };
}

export function cancel() {
  live.stroke = null;
  ui.flow = { step: "idle" };
}

/** A finished play line (draw tool). Too short a line (a tap) is dropped. */
export function commitLine() {
  const line = live.line;
  live.line = null;
  if (!line || line.count < 4) return;
  const id = newId("line");
  const points = roundPoints(line.points);
  history.commit("add play line", (d) => {
    d.lines.push({ id, points });
  });
}
