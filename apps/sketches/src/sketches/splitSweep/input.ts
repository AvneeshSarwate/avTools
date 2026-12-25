// The grid's pointer input, as an input channel (src/shared/take/take.ts):
// pointers in the grid's own unit square, so a take records and replays them
// whatever the window's size or turn. Gestures on a region:
//   tap           trigger (start / pause / resume its sweep)
//   double tap    release
//   swipe         sweep in the swipe's direction along the region
//   hold          scrub: the playhead follows the pointer along the region
//   right click   release
// On a scene slot (Scenes.tsx):
//   press         move to its scene
//   double tap    save the state there, as it was before the first press
// In edit mode a press selects the region first (and places a split's anchor).
// Times come from the clock (later, clockNow), so a replay decides holds and
// double taps the same way.
import { clockNow, later } from "../../shared/clock";
import { inputChannel, type PointerInput } from "../../shared/take/take";
import { DEFAULT_LINE_WIDTH, DEFAULT_SCENE_LERP_SEC, regionAt } from "./model";
import { engine, type PlayState } from "./engine";
import { doc, findRegion, placeAnchor, saveScene, select, ui } from "./store";
import { tileOf } from "./Grid";

/** Two taps on a region this close in time and space turn it off. */
const DOUBLE_TAP_SEC = 0.3;
const DOUBLE_TAP_PX = 40;
const HOLD_SEC = 0.2;
const GESTURE_PX = 8;

export interface Gesture {
  id: string;
  /** Where it started: unit square, and pixels. */
  start: { x: number; y: number };
  px: number;
  py: number;
  vertical: boolean;
  kind: "pending" | "swipe" | "scrub" | "drag";
  timer: { cancel(): void };
}

/** Pointers held on the grid, by pointer id (the grid draws the dragging ones' pitch). */
export const gestures = new Map<number, Gesture>();
let lastTap: { id: string; time: number; x: number; y: number } | null = null;

function down(input: PointerInput) {
  engine.start();
  const region = regionAt(doc.regions, input.x, input.y);
  if (!region) return;
  const right = input.button === 2;
  if ((input.button ?? 0) !== 0 && !right) return;

  if (ui.mode === "edit") {
    if (ui.split && !right) {
      if (region.id === ui.selectedId) placeAnchor(input.x, input.y);
      return;
    }
    if (region.id !== ui.selectedId) {
      select(region.id);
      return;
    }
    if (!ui.solo) return;
  }
  if (right) {
    lastTap = null;
    engine.release(region.id);
    return;
  }
  if ([...gestures.values()].some((gesture) => gesture.id === region.id)) return;
  const gesture: Gesture = {
    id: region.id,
    start: { x: input.x, y: input.y },
    px: input.x * input.w,
    py: input.y * input.h,
    vertical: region.direction === "vertical",
    kind: "pending",
    timer: later(HOLD_SEC, () => {
      gesture.kind = "scrub";
      lastTap = null;
      engine.scrub(region.id);
    }, "hold"),
  };
  gestures.set(input.id, gesture);
}

function move(input: PointerInput) {
  const gesture = gestures.get(input.id);
  if (!gesture || gesture.kind === "swipe") return;
  const { w: width, h: height } = input;
  if (gesture.kind === "scrub" || gesture.kind === "drag") {
    gesture.kind = "drag";
    const region = findRegion(gesture.id);
    if (!region) return;
    const line = Math.max(1, (doc.lineWidth ?? DEFAULT_LINE_WIDTH) * height);
    const tile = tileOf(region, width, height, 0, 0, line);
    const vertical = region.direction === "vertical";
    const offset = vertical ? input.y * height - tile.y : input.x * width - tile.x;
    const span = vertical ? tile.h : tile.w;
    engine.scrub(gesture.id, (offset + line / 2) / (span + line));
    return;
  }
  if (Math.hypot(input.x * width - gesture.px, input.y * height - gesture.py) < GESTURE_PX) return;
  gesture.timer.cancel();
  gesture.kind = "swipe";
  lastTap = null;
  const delta = gesture.vertical ? input.y - gesture.start.y : input.x - gesture.start.x;
  const across = gesture.vertical ? input.x - gesture.start.x : input.y - gesture.start.y;
  const alongPx = Math.abs(delta) * (gesture.vertical ? height : width);
  const acrossPx = Math.abs(across) * (gesture.vertical ? width : height);
  if (alongPx >= acrossPx && delta !== 0) engine.sweep(gesture.id, delta > 0 ? 1 : -1);
}

function end(pointerId: number) {
  const gesture = gestures.get(pointerId);
  gesture?.timer.cancel();
  gestures.delete(pointerId);
  return gesture;
}

function up(input: PointerInput) {
  const gesture = gestures.get(input.id);
  if (!gesture) return;
  if (gesture.kind === "pending") move(input);
  end(input.id);
  if (gesture.kind !== "pending") return;
  const tap = { id: gesture.id, time: clockNow(), x: input.x * input.w, y: input.y * input.h };
  const previous = lastTap;
  if (previous && previous.id === tap.id && tap.time - previous.time < DOUBLE_TAP_SEC &&
    Math.hypot(tap.x - previous.x, tap.y - previous.y) < DOUBLE_TAP_PX) {
    lastTap = null;
    engine.release(tap.id);
  } else {
    lastTap = tap;
    engine.trigger(tap.id);
  }
}

/** How long the grid takes to go back when a press turns out to be half of a double tap. */
const SCENE_UNDO_SEC = 0.1;
/** The last press on a slot, and the state it found. */
let lastScene: { slot: number; time: number; before: PlayState; moved: boolean } | null = null;

/**
 * A press acts at once, without waiting to see whether it is a double tap: the
 * second press saves what the first one found and goes back to it.
 */
function pressScene(slot: number) {
  engine.start();
  const time = clockNow();
  if (lastScene && lastScene.slot === slot && time - lastScene.time < DOUBLE_TAP_SEC) {
    const { before, moved } = lastScene;
    lastScene = null;
    saveScene(slot, { on: Object.fromEntries(Object.entries(before).map(([id, region]) => [id, region.phase])) });
    if (moved) engine.restore(before, SCENE_UNDO_SEC);
    return;
  }
  const scene = doc.scenes[slot];
  lastScene = { slot, time, before: engine.state(), moved: !!scene };
  if (scene) engine.moveTo(scene.on, doc.sceneLerpSec ?? DEFAULT_SCENE_LERP_SEC);
}

export type GridInput = PointerInput | { type: "scene"; slot: number };

export const gridInput = inputChannel<GridInput>("split-sweep", (input) => {
  if (input.type === "scene") pressScene((input as { slot: number }).slot);
  if (input.type !== "pointer") return;
  if (input.phase === "down") down(input);
  else if (input.phase === "move") move(input);
  else if (input.phase === "up") up(input);
  else end(input.id);
});

/** Forget every press and the last tap (all off). */
export function resetGridInput() {
  for (const gesture of gestures.values()) gesture.timer.cancel();
  gestures.clear();
  lastTap = null;
  lastScene = null;
}
