// The composite's side of takes (src/shared/take): its own input channel (which
// sketch is shown), and starting and stopping a recording. Files and the
// player page are in takeFiles.ts (which the player imports before any sketch).
import { beginRecording, endRecording, inputChannel, TAKE_FORMAT, TAKE_KIND, type Take } from "../../shared/take/take";
import { enterTakeStart, newSeed } from "../../shared/take/replay";
import { SKETCHES } from "./sketches";

export type CompositeInput = { type: "show"; slug: string };

let showListener: (index: number) => void = () => {};

/** Who switches the shown sketch (the composite's state); the channel calls it. */
export function onShow(listener: (index: number) => void) {
  showListener = listener;
}

/** The composite's input channel: switching sketches (recorded in a take like any input). */
export const compositeInput = inputChannel<CompositeInput>("composite", (input) => {
  if (input.type !== "show") return;
  const index = SKETCHES.findIndex((sketch) => sketch.slug === input.slug);
  if (index >= 0) showListener(index);
});

let starting: Omit<Take, "events" | "duration"> | null = null;

/** Start recording: every sketch all off, the projects and start state noted, the random seed set. */
export function startTake(shown: number) {
  const seed = newSeed();
  const start: Take["start"] = {
    show: SKETCHES[shown].slug,
    sketches: Object.fromEntries(SKETCHES.map((sketch) => [sketch.slug, sketch.startState()])),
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

