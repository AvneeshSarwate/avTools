// The composite: several sketches' presentations on one page. Every one is
// mounted and keeps running (animating and sounding); one is shown at a time,
// the others hidden (visibility, so they keep their size and draw on). The
// top-right corner has a live thumbnail per sketch to switch between them,
// drawn each frame from the sketch's own canvas.
//
// It imports each sketch's present module (its EmbeddableSketch), the same
// component the sketch's own page renders, so changes to a sketch show up
// here with nothing to update. To add one, add its EmbeddableSketch to SKETCHES.
import { useEffect, useRef, useState } from "react";
import type { EmbeddableSketch } from "../../shared/embed";
import { onRender } from "../../shared/frameLoop";
import { canFullscreen, toggleFullscreen, useFullscreen, useViewport } from "../../shared/fullscreen";
import { sliceMelodySketch } from "../sliceMelody/Present";
import { splitSweepSketch } from "../splitSweep/Present";
import { squiggleDrumsSketch } from "../squiggleDrums/Present";

const SKETCHES: EmbeddableSketch[] = [splitSweepSketch, squiggleDrumsSketch, sliceMelodySketch];

const THUMB_W = 192;
const THUMB_H = 108;

/** Scratch canvases for stepwise downscaling, reused every frame. */
const scratch = [document.createElement("canvas"), document.createElement("canvas")];

/**
 * Draw `source` into (dx, dy, dw, dh) of `g`, shrinking it by halves first:
 * one big drawImage step skips most source pixels (thin lines break up or
 * vanish), while halving steps each average every pixel, like a mipmap.
 */
function drawDownscaled(g: CanvasRenderingContext2D, source: HTMLCanvasElement, dx: number, dy: number, dw: number, dh: number) {
  let from: CanvasImageSource = source;
  let w = source.width;
  let h = source.height;
  let k = 0;
  while (w / 2 >= dw && h / 2 >= dh) {
    const next = scratch[k % 2];
    const nw = Math.ceil(w / 2);
    const nh = Math.ceil(h / 2);
    if (next.width < nw || next.height < nh) {
      next.width = Math.max(next.width, nw);
      next.height = Math.max(next.height, nh);
    }
    const ng = next.getContext("2d")!;
    ng.imageSmoothingEnabled = true;
    ng.imageSmoothingQuality = "high";
    ng.clearRect(0, 0, nw, nh);
    ng.drawImage(from, 0, 0, w, h, 0, 0, nw, nh);
    from = next;
    w = nw;
    h = nh;
    k++;
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(from, 0, 0, w, h, dx, dy, dw, dh);
}

/** The sketch to show first: ?show=<slug>, else the first. */
function initialIndex() {
  const slug = new URLSearchParams(location.search).get("show");
  return Math.max(0, SKETCHES.findIndex((s) => s.slug === slug));
}

/** The largest canvas in an element: the sketch's picture (some draw on more than one). */
function mainCanvas(element: HTMLElement | null): HTMLCanvasElement | null {
  let best: HTMLCanvasElement | null = null;
  for (const canvas of element?.querySelectorAll("canvas") ?? []) {
    if (!best || canvas.width * canvas.height > best.width * best.height) best = canvas;
  }
  return best;
}

export function CompositeApp() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(initialIndex);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([]);
  const viewport = useViewport();
  const fullscreen = useFullscreen();

  useEffect(() => {
    Promise.all(SKETCHES.map((sketch) => sketch.load())).then(
      () => setReady(true),
      (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, []);

  // Keep the URL on the sketch shown, so a reload comes back to it.
  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("show", SKETCHES[active].slug);
    history.replaceState(null, "", url);
  }, [active]);

  // 1 / 2 / 3 … switch (when not typing).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < SKETCHES.length) setActive(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Thumbnails: each frame, after the sketches have drawn, copy each one's canvas in (fitted, centred).
  useEffect(() => {
    if (!ready) return;
    return onRender(() => {
      const dpr = window.devicePixelRatio || 1;
      SKETCHES.forEach((_, i) => {
        const thumb = thumbs.current[i];
        const g = thumb?.getContext("2d");
        if (!thumb || !g) return;
        const w = Math.round(THUMB_W * dpr);
        const h = Math.round(THUMB_H * dpr);
        if (thumb.width !== w || thumb.height !== h) {
          thumb.width = w;
          thumb.height = h;
        }
        g.fillStyle = "#000";
        g.fillRect(0, 0, w, h);
        const source = mainCanvas(layers.current[i]);
        if (!source || !source.width || !source.height) return;
        const scale = Math.min(w / source.width, h / source.height);
        const dw = source.width * scale;
        const dh = source.height * scale;
        drawDownscaled(g, source, (w - dw) / 2, (h - dh) / 2, dw, dh);
      });
    });
  }, [ready]);

  if (error) return <div className="loading">could not load: {error}</div>;
  if (!ready) return <div className="loading">loading…</div>;

  const shown = SKETCHES[active];
  // The switcher turns with the shown sketch when it turns itself (portrait window).
  const rotated = shown.rotates && viewport.h > viewport.w;
  return (
    <>
      {SKETCHES.map((sketch, i) => (
        <div key={sketch.slug} ref={(el) => void (layers.current[i] = el)} className={`composite__layer${i === active ? "" : " is-hidden"}`}>
          <sketch.Present embedded />
        </div>
      ))}
      <div className={`composite__overlay${rotated ? " is-rotated" : ""}`} style={rotated ? { width: viewport.h, height: viewport.w } : undefined}>
        <div className="composite__switcher">
          <div className="composite__thumbs">
            {SKETCHES.map((sketch, i) => (
              <button key={sketch.slug} className={`composite__thumb${i === active ? " is-active" : ""}`} title={`${sketch.title} (${i + 1})`}
                onClick={() => setActive(i)}>
                <canvas ref={(el) => void (thumbs.current[i] = el)} />
                <span>{sketch.title}</span>
              </button>
            ))}
          </div>
          <div className="composite__links">
            {canFullscreen ? (
              <button className="composite__link" onClick={() => void toggleFullscreen({ landscape: shown.rotates })}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
            ) : null}
            <a className="composite__link" href={`../${shown.slug}/?view=edit`} target="_blank" rel="noreferrer" title={`Open ${shown.title}'s editor in a new tab`}>edit</a>
          </div>
        </div>
      </div>
    </>
  );
}
