// The screen: the melody as a stepped black line on paper, drawn with p5, and
// the dots of queued and playing slices. A press anywhere queues a slice (engine).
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
import { sliceDotRadius, engine, type Slice } from "./engine";
import { loopLength } from "./model";
import { doc } from "./store";

// No friendly-error argument checks on every call. (p5 still tries to fetch its
// translations on import; the 404 for them in the console is harmless.)
(p5 as unknown as { disableFriendlyErrors: boolean }).disableFriendlyErrors = true;

/** The paper the other sketches are drawn on (split-sweep's tiles, squiggle-drums' page). */
const BACKGROUND = "#ece8df";
const INK = "#141414";
const DOT: [number, number, number] = [120, 210, 255];

/**
 * The melody as one stepped black line across the loop: each note a level at
 * its pitch from its start to the next note's start, joined by risers; rests
 * hold the last pitch, and the start of the loop carries on from its last
 * note (the melody loops).
 */
function drawRoll(p: p5) {
  const { notes } = snapshot(doc);
  const w = p.width;
  const h = p.height;
  p.background(BACKGROUND);
  const loop = loopLength(notes);
  if (!notes.length || loop <= 0) return;

  let low = Infinity;
  let high = -Infinity;
  for (const note of notes) {
    low = Math.min(low, note.pitch);
    high = Math.max(high, note.pitch);
  }
  low -= 1;
  high += 1;
  const rowH = h / (high - low + 1);
  const beatW = w / loop;
  const y = (pitch: number) => (high - pitch + 0.5) * rowH;
  const sorted = [...notes].sort((a, b) => a.position - b.position);

  p.noFill();
  p.stroke(INK);
  p.strokeWeight(Math.max(1, Math.min(w, h) * 0.006));
  p.strokeJoin(p.MITER);
  p.strokeCap(p.SQUARE);
  p.beginShape();
  let level = y(sorted[sorted.length - 1].pitch);
  p.vertex(0, level);
  for (const note of sorted) {
    const x = note.position * beatW;
    p.vertex(x, level);
    level = y(note.pitch);
    p.vertex(x, level);
  }
  p.vertex(w, level);
  p.endShape();
}

const DEBUG_EDGE: [number, number, number] = [120, 210, 255];
const PLAYHEAD = INK;

/** Debug view: each playing slice's span (in two parts when it wraps) and its playhead. */
function drawDebug(p: p5) {
  for (const slice of engine.slices) if (slice.playing) drawSliceDebug(p, slice);
}

function drawSliceDebug(p: p5, slice: Slice) {
  const range = slice.range;
  if (!range || range.loop <= 0) return;
  const { start, width, loop } = range;
  const toX = (beat: number) => ((((beat % loop) + loop) % loop) / loop) * p.width;
  const left = toX(start);
  const right = toX(start + width);
  const spans = width >= loop ? [[0, p.width]] : left <= right ? [[left, right]] : [[left, p.width], [0, right]];
  p.noStroke();
  p.fill(DEBUG_EDGE[0], DEBUG_EDGE[1], DEBUG_EDGE[2], 28);
  for (const [a, b] of spans) p.rect(a, 0, b - a, p.height);
  const head = toX(start + slice.progress * width);
  p.stroke(PLAYHEAD);
  p.strokeWeight(1.5);
  p.line(head, 0, head, p.height);
}

/** `scale`: drawn this much smaller than the canvas it stands for (a thumbnail): dots and rings shrink with it. */
function drawDots(p: p5, scale = 1) {
  const radius = sliceDotRadius(p.width / scale, p.height / scale) * scale;
  p.noStroke();
  // Back to front: the next slice to play is drawn last, on top.
  for (let i = engine.slices.length - 1; i >= 0; i--) {
    const slice = engine.slices[i];
    const alpha = 255 * (1 - slice.progress);
    const x = slice.x * p.width;
    const y = slice.y * p.height;
    p.fill(DOT[0], DOT[1], DOT[2], alpha);
    p.circle(x, y, radius * 2);
  }
}

/** Whether the canvas is on screen; false skips its redraw (playback goes on). */
export const sliceRender = { shown: true };

/** The running p5 sketch (set once its setup has run), and the buffer thumbnails draw into. */
let live: p5 | null = null;

/** Resolves once the canvas's p5 sketch has set up (thumbnails draw with it). */
export async function sliceCanvasReady(timeoutMs = 10000) {
  const until = performance.now() + timeoutMs;
  while (!live && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 10));
}
let thumbBuffer: p5.Graphics | null = null;

/**
 * The canvas drawn straight into a small one (the composite's thumbnail): the
 * same drawing code on an offscreen p5 buffer of exactly the target size
 * (device pixels, density 1), laid out for that size rather than scaled down
 * from the big canvas, then copied in 1:1.
 */
export function drawSliceThumbnail(g: CanvasRenderingContext2D, width: number, height: number) {
  if (!live) {
    g.fillStyle = BACKGROUND;
    g.fillRect(0, 0, width, height);
    return;
  }
  if (!thumbBuffer || thumbBuffer.width !== width || thumbBuffer.height !== height) {
    thumbBuffer?.remove();
    thumbBuffer = live.createGraphics(width, height);
    thumbBuffer.pixelDensity(1);
  }
  const buffer = thumbBuffer as unknown as p5;
  drawRoll(buffer);
  if (doc.debug) drawDebug(buffer);
  drawDots(buffer, width / Math.max(1, live.width));
  g.drawImage(thumbBuffer.elt, 0, 0);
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
          if (!engine.holds(event.pointerId)) return;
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
        drawRoll(p);
        if (doc.debug) drawDebug(p);
        drawDots(p);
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
        thumbBuffer = null;
      }
      instance.remove();
      ready.current = false;
    };
  }, []);

  return <div className="slice-canvas-host" data-take-picture="slice-melody" ref={host} style={{ width, height }} />;
}
