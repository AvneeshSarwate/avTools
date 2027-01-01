// The composite's side of takes (src/shared/take): its own input channel (which
// sketch is shown), and starting and stopping a recording. Files and the
// player page are in takeFiles.ts (which the player imports before any sketch).
import { beginRecording, endRecording, inputChannel, TAKE_FORMAT, TAKE_KIND, type CompositeView, type Take } from "../../shared/take/take";
import { enterTakeStart, newSeed } from "../../shared/take/replay";
import { applyTransport, settings, type CompositePanels, type CompositeTransport } from "./settings";
import { SKETCHES } from "./sketches";

export type CompositeInput =
  | { type: "show"; slug: string }
  /** These side by side, in order; the last one picked is `slug`. */
  | { type: "views"; slugs: string[]; slug: string }
  /** The switcher moved to a corner (swiped). */
  | { type: "corner"; left: boolean; bottom: boolean }
  /** The window changed size or went in or out of fullscreen. */
  | { type: "viewport"; w: number; h: number; fullscreen: boolean }
  /** The shared tempo and quantize (all of it, on every change). */
  | ({ type: "transport" } & CompositeTransport)
  /** The panels under the thumbnails, opened or closed. */
  | ({ type: "panels" } & CompositePanels);

export interface CompositeListeners {
  /** The sketches shown, in order, and the one picked last. */
  show(views: number[], active: number): void;
  corner(corner: { left: boolean; bottom: boolean }): void;
  viewport(view: { w: number; h: number; fullscreen: boolean }): void;
}

/** The sketches of these slugs that there are, each once. */
export const indicesOf = (slugs: readonly string[]) =>
  [...new Set(slugs.map((slug) => SKETCHES.findIndex((sketch) => sketch.slug === slug)))].filter((index) => index >= 0);

let listeners: CompositeListeners = { show: () => {}, corner: () => {}, viewport: () => {} };

/** Who acts on the composite's inputs (its state); the channel calls them. */
export function onCompositeInput(next: CompositeListeners) {
  listeners = next;
}

/** The composite's input channel: switching sketches, the switcher's corner and panels, the tempo, the window (recorded in a take like any input). */
export const compositeInput = inputChannel<CompositeInput>("composite", (input) => {
  if (input.type === "show") {
    const index = SKETCHES.findIndex((sketch) => sketch.slug === input.slug);
    if (index >= 0) listeners.show([index], index);
  } else if (input.type === "views") {
    const views = indicesOf(input.slugs);
    const index = SKETCHES.findIndex((sketch) => sketch.slug === input.slug);
    if (views.length) listeners.show(views, views.includes(index) ? index : views[views.length - 1]);
  } else if (input.type === "corner") {
    listeners.corner({ left: input.left, bottom: input.bottom });
  } else if (input.type === "viewport") {
    listeners.viewport({ w: input.w, h: input.h, fullscreen: input.fullscreen });
  } else if (input.type === "transport") {
    applyTransport({ bpm: input.bpm, on: input.on, quantize: input.quantize, quantizeMode: input.quantizeMode });
  } else if (input.type === "panels") {
    settings.panels = { controls: input.controls, tempo: input.tempo };
  }
});

let starting: Omit<Take, "events" | "duration"> | null = null;

/** Start recording: every sketch all off, the projects and start state noted, the random seed set. */
export function startTake(shown: number, composite: CompositeView) {
  const seed = newSeed();
  const start: Take["start"] = {
    show: SKETCHES[shown].slug,
    sketches: Object.fromEntries(SKETCHES.map((sketch) => [sketch.slug, sketch.startState()])),
    composite,
  };
  starting = {
    kind: TAKE_KIND,
    format: TAKE_FORMAT,
    recordedAt: new Date().toISOString(),
    app: __APP_COMMIT__,
    seed,
    start,
    projects: Object.fromEntries(SKETCHES.map((sketch) => [sketch.slug, sketch.readProject()])),
  };
  enterTakeStart(SKETCHES, start, seed);
  beginRecording();
}

export function stopTake(): Take | null {
  const { events, duration } = endRecording();
  const take = starting ? { ...starting, events, duration } : null;
  starting = null;
  return take;
}

