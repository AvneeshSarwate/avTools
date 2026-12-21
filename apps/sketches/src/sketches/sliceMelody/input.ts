// The canvas's input as an input channel (src/shared/take/take.ts), so the
// composite can record a take of it and replay it: pointers in the canvas's
// unit square (with its size in pixels, which double taps and drags measure
// in), the queued-mode button, and "every press ends" (the window lost focus).
import { inputChannel, type PointerInput } from "../../shared/take/take";
import { engine } from "./engine";
import { cycleQueuedMode } from "./store";

export type SliceInput = PointerInput | { type: "cycleQueuedMode" } | { type: "releaseAll" };

export const sliceInput = inputChannel<SliceInput>("slice-melody", (input) => {
  if (input.type === "cycleQueuedMode") cycleQueuedMode();
  else if (input.type === "releaseAll") engine.releaseAllPointers();
  else if (input.type === "pointer") {
    if (input.phase === "down") engine.pressPointer(input.id, input.x, input.y, { width: input.w, height: input.h });
    else if (input.phase === "move") engine.movePointer(input.id, input.x, input.y);
    else engine.releasePointer(input.id);
  }
});
