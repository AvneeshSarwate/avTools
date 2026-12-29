// Preset slots, for sketches whose presets are swapped in over time
// (slice-melody, squiggle-drums): the press gestures, and the order of a swap.
// The row that shows them is PresetRow.tsx.
import { clockNow, later, rootContext } from "./clock";

export const PRESET_SLOTS = 8;
/** Two presses on a slot this close are a double tap. */
const DOUBLE_TAP_SEC = 0.3;

export const blankPresets = () => Array.from({ length: PRESET_SLOTS }, () => null);

/** A plain copy of JSON data (a valtio proxy or snapshot included), sharing nothing with it. */
export const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/**
 * Presses on slots: a press loads its preset, a double tap saves the current
 * state there. A load waits out the double-tap time, so a double tap never
 * starts a swap it would have to take back. Timed on the clock, so a take's
 * replay decides the same way.
 */
export function presetPresses(slots: { has(slot: number): boolean; load(slot: number): void; save(slot: number): void }) {
  let last: { slot: number; time: number } | null = null;
  let loading: { cancel(): void } | null = null;
  const reset = () => {
    loading?.cancel();
    loading = null;
    last = null;
  };
  const press = (slot: number) => {
    const time = clockNow();
    const second = last?.slot === slot && time - last.time < DOUBLE_TAP_SEC;
    reset();
    if (second) {
      slots.save(slot);
      return;
    }
    last = { slot, time };
    if (!slots.has(slot)) return;
    loading = later(DOUBLE_TAP_SEC, () => {
      loading = null;
      slots.load(slot);
    }, "load preset");
  };
  return { press, reset };
}

/**
 * What comes in as things drop out: one waiting item, picked at random, per
 * dropout; when nothing is left to drop out, all the rest at once.
 */
export class SwapQueue<T> {
  waiting: T[] = [];

  /** Call after each dropout (and once at the start of a swap, if nothing has to drop out). `leaving`: how many still will. */
  next(leaving: number): T[] {
    if (leaving === 0) return this.waiting.splice(0);
    // The root's generator, which a take reseeds.
    return this.waiting.splice(Math.floor(rootContext().random() * this.waiting.length), 1);
  }
}
