// The screen: the melody as a stepped black line on paper, drawn with p5, and
// the dots of queued and playing slices (draw.ts). A press queues a slice, or on a
// note's horizontal line drags its pitch (engine).
//
// Drawing is a naive redraw of whatever the state is at draw time. p5's own
// loop is off: the page's single frame loop (shared/frameLoop.ts) calls
// redraw() after the frame's timing updates.
import p5 from "p5";
import { useEffect, useRef } from "react";
import { snapshot } from "valtio";
import { onRender } from "./shared/frameLoop";
import { pointerInput } from "../../shared/take/take";
import { sliceInput } from "./input";
import { drawDot, drawPass, drawRoll } from "./draw";
import { sliceDotRadius, engine } from "./engine";
import { doc } from "./store";

// No friendly-error argument checks on every call. (p5 still tries to fetch its
// translations on import; the 404 for them in the console is harmless.)
(p5 as unknown as { disableFriendlyErrors: boolean }).disableFriendlyErrors = true;

/** Whether the canvas is on screen; false skips its redraw (playback goes on). */
export const sliceRender = { shown: true };

/** The running p5 sketch (set once its setup has run). */
let live: p5 | null = null;

/** Resolves once the canvas's p5 sketch has set up (thumbnails draw with it). */
export async function sliceCanvasReady(timeoutMs = 10000) {
  const until = performance.now() + timeoutMs;
  while (!live && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 10));
}

/** What the canvas shows now, drawn into `g`. `scale`: how much smaller than the canvas it is (a thumbnail). */
function drawNow(g: CanvasRenderingContext2D, width: number, height: number, scale: number) {
  const { notes, debug } = snapshot(doc);
  drawRoll(g, width, height, notes, engine.rollRange(), engine.draggedNotes());
  if (debug) for (const slice of engine.slices) if (slice.playing) drawPass(g, width, height, slice);
  // Back to front: the next slice to play is drawn last, on top.
  const radius = sliceDotRadius(width / scale, height / scale) * scale;
  for (const slice of [...engine.slices].reverse()) drawDot(g, width, height, slice, radius, 1 - slice.progress);
}

/** The canvas drawn straight into a small one (the composite's thumbnail), at its own size rather than scaled down. */
export function drawSliceThumbnail(g: CanvasRenderingContext2D, width: number, height: number) {
  g.save();
  g.beginPath();
  g.rect(0, 0, width, height);
  g.clip();
  drawNow(g, width, height, width / Math.max(1, live?.width ?? width));
  g.restore();
}

export function SliceCanvas({ width, height }: { width: number; height: number }) {
  const host = useRef<HTMLDivElement>(null);
  /** p5 runs setup asynchronously (2.x): no drawing or resizing before it. */
  const ready = useRef(false);
  const size = useRef({ width, height });
  size.current = { width, height };

  useEffect(() => {
    const element = host.current!;
    let removeWindowListeners = () => {};
    const releaseAll = () => sliceInput({ type: "releaseAll" });
    const instance = new p5((p: p5) => {
      p.setup = () => {
        const renderer = p.createCanvas(size.current.width, size.current.height);
        const canvas = renderer.elt as HTMLCanvasElement;
        canvas.classList.add("slice-canvas");
        // Input goes through the sketch's input channel (input.ts). Moves and
        // releases only for pointers pressed on the canvas.
        const send = (phase: "down" | "move" | "up", event: PointerEvent) => sliceInput(pointerInput(phase, event, canvas));
        // A press is a touch; held and dragged, it keeps dropping touches (engine.pressPointer).
        canvas.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          canvas.setPointerCapture(event.pointerId);
          send("down", event);
        });
        canvas.addEventListener("pointermove", (event) => {
          if (!engine.holds(event.pointerId)) {
            // Hovering: show where a press would grab a note's line.
            const { x, y } = pointerInput("move", event, canvas);
            const size = { width: canvas.clientWidth, height: canvas.clientHeight };
            canvas.style.cursor = event.buttons === 0 && engine.noteLineUnder(x, y, size) ? "ns-resize" : "";
            return;
          }
          // No button down: the release was missed (let go outside the window).
          send(event.pointerType === "mouse" && event.buttons === 0 ? "up" : "move", event);
        });
        const release = (event: PointerEvent) => {
          if (engine.holds(event.pointerId)) send("up", event);
        };
        canvas.addEventListener("pointerup", release);
        canvas.addEventListener("pointercancel", release);
        canvas.addEventListener("lostpointercapture", release);
        // Releases outside the canvas or the window: the window still sees most of
        // them, and losing focus (a release outside the browser) ends every press.
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
        window.addEventListener("blur", releaseAll);
        removeWindowListeners = () => {
          window.removeEventListener("pointerup", release);
          window.removeEventListener("pointercancel", release);
          window.removeEventListener("blur", releaseAll);
        };
        canvas.addEventListener("contextmenu", (event) => event.preventDefault());
        p.noLoop();
        ready.current = true;
        live = p;
      };
      p.draw = () => {
        drawNow(p.drawingContext as CanvasRenderingContext2D, p.width, p.height, 1);
      };
    }, element);
    const stop = onRender(() => {
      if (!ready.current || !sliceRender.shown) return;
      const { width: w, height: h } = size.current;
      if (instance.width !== w || instance.height !== h) instance.resizeCanvas(w, h, true);
      instance.redraw();
    });
    return () => {
      stop();
      removeWindowListeners();
      if (live === instance) {
        live = null;
      }
      instance.remove();
      ready.current = false;
    };
  }, []);

  return <div className="slice-canvas-host" data-take-picture="slice-melody" ref={host} style={{ width, height }} />;
}
