// The canvas's input as an input channel (src/shared/take/take.ts), so the
// composite can record a take of it and replay it: pointers in the canvas's
// unit square (with its size in pixels, which double taps and drags measure
// in), the queued-mode button, presses on preset slots, and "every press ends" (the window lost focus).
import { snapshot } from "valtio";
import { presetPresses } from "../../shared/presets";
import { inputChannel, type PointerInput } from "../../shared/take/take";
import { engine } from "./engine";
import { cycleQueuedMode, doc, loadPresetNotes, savePreset } from "./store";

export type SliceInput = PointerInput | { type: "cycleQueuedMode" } | { type: "preset"; slot: number } | { type: "releaseAll" };

const presets = presetPresses({
  has: (slot) => !!doc.presets[slot],
  save: (slot) => savePreset(slot, { notes: doc.notes, loops: engine.presetLoops() }),
  load: (slot) => {
    const before = snapshot(doc);
    loadPresetNotes(slot);
    engine.swapLoops(before.presets[slot]?.loops ?? [], before.notes);
  },
});
/** Forget a press on a slot that hasn't loaded yet (all off). */
export const resetPresetPresses = presets.reset;

export const sliceInput = inputChannel<SliceInput>("slice-melody", (input) => {
  if (input.type === "cycleQueuedMode") cycleQueuedMode();
  else if (input.type === "preset") {
    // In the gesture itself, so the browser lets audio start.
    engine.start();
    presets.press((input as { slot: number }).slot);
  } else if (input.type === "releaseAll") engine.releaseAllPointers();
  else if (input.type === "pointer") {
    if (input.phase === "down") engine.pressPointer(input.id, input.x, input.y, { width: input.w, height: input.h });
    else if (input.phase === "move") engine.movePointer(input.id, input.x, input.y);
    else engine.releasePointer(input.id);
  }
});
