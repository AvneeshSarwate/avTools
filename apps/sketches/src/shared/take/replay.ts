// Starting a take and playing one back, for every sketch at once. Recording
// and replay start the same way (all off, the start state, the random seed),
// so a replay starts from where the recording did.
import { clockNow, reseed, rootContext } from "../clock";
import type { EmbeddableSketch } from "../embed";
import { resetTransport } from "../transport";
import { replayInput, setReplaying, type Take } from "./take";

/** All off, then the take's start state and random seed: where recording and replay both begin. */
export function enterTakeStart(sketches: EmbeddableSketch[], start: Take["start"], seed: string) {
  for (const sketch of sketches) sketch.allOff();
  for (const sketch of sketches) sketch.applyStartState(start.sketches[sketch.slug] ?? null);
  reseed(seed);
}

let replayStart: number | null = null;

/** Seconds into the take being replayed (0 when none is). */
export const replaySeconds = () => (replayStart === null ? 0 : Math.max(0, clockNow() - replayStart));

/**
 * Play the take's inputs at their times from now, on the page's clock (live,
 * or the offline clock a render steps). Live input is ignored meanwhile.
 * `onEnd` runs at the take's end. Returns a handle to stop it.
 */
export function playTake(take: Take, onEnd?: () => void): { cancel(): void } {
  setReplaying(true);
  const t0 = clockNow();
  replayStart = t0;
  resetTransport(t0);
  const branch = rootContext().branch(async (ctx) => {
    try {
      for (const event of take.events) {
        const wait = t0 + event.t - ctx.time;
        if (wait > 0) await ctx.waitSec(wait);
        replayInput(event);
      }
      const rest = t0 + take.duration - ctx.time;
      if (rest > 0) await ctx.waitSec(rest);
    } catch {
      return; // stopped
    } finally {
      setReplaying(false);
    }
    onEnd?.();
  }, "take replay");
  return {
    cancel: () => {
      branch.cancel();
      setReplaying(false);
    },
  };
}

/** A fresh seed for a new take. */
export const newSeed = () => Math.random().toString(36).slice(2, 12);
