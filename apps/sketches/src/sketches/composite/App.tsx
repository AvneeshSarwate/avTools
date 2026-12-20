// The composite: several sketches' presentations on one page. Every one is
// mounted and keeps running (animating and sounding); one is shown at a time,
// the others hidden (visibility, so they keep their size) and told so, so they
// skip redrawing their canvases. The top-right corner has a live thumbnail per
// sketch to switch between them, which each sketch redraws itself at the
// thumbnail's size every frame (EmbeddableSketch.drawThumbnail).
//
// It imports each sketch's present module (its EmbeddableSketch), the same
// component the sketch's own page renders, so changes to a sketch show up
// here with nothing to update. To add one, add its EmbeddableSketch to SKETCHES.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { EmbeddableSketch } from "../../shared/embed";
import { onRender } from "../../shared/frameLoop";
import { canFullscreen, toggleFullscreen, useFullscreen, useViewport } from "../../shared/fullscreen";
import { sliceMelodySketch } from "../sliceMelody/Present";
import { splitSweepSketch } from "../splitSweep/Present";
import { squiggleDrumsSketch } from "../squiggleDrums/Present";

const SKETCHES: EmbeddableSketch[] = [splitSweepSketch, squiggleDrumsSketch, sliceMelodySketch];

const THUMB_W = 192;
const THUMB_H = 108;

/** The sketch to show first: ?show=<slug>, else the first. */
function initialIndex() {
  const slug = new URLSearchParams(location.search).get("show");
  return Math.max(0, SKETCHES.findIndex((s) => s.slug === slug));
}

export function CompositeApp() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(initialIndex);
  const [corner, setCorner] = useState({ left: false, bottom: false });
  const switcherPress = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipedSwitcher = useRef(false);
  const holdThumbsUntil = useRef(0);
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([]);
  const fps = useRef<HTMLSpanElement>(null);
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

  // Only the sketch shown redraws its own canvas; the others keep sounding.
  useEffect(() => {
    SKETCHES.forEach((sketch, i) => sketch.setShown(i === active));
  }, [active]);

  // Thumbnails: each frame, after the sketches' updates, every sketch redraws
  // itself into its thumbnail at the thumbnail's own resolution (nothing is
  // copied or scaled down from the big canvases).
  useEffect(() => {
    if (!ready) return;
    let sampleStart = performance.now();
    let frames = 0;
    return onRender((time) => {
      const now = performance.now();
      frames++;
      const elapsed = now - sampleStart;
      if (elapsed >= 1000) {
        if (fps.current) fps.current.textContent = `${Math.round((frames * 1000) / elapsed)} FPS`;
        sampleStart = now;
        frames = 0;
      }
      if (now < holdThumbsUntil.current) return;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(THUMB_W * dpr);
      const h = Math.round(THUMB_H * dpr);
      SKETCHES.forEach((sketch, i) => {
        const thumb = thumbs.current[i];
        const g = thumb?.getContext("2d");
        if (!thumb || !g) return;
        if (thumb.width !== w || thumb.height !== h) {
          thumb.width = w;
          thumb.height = h;
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1;
        sketch.drawThumbnail(g, w, h, time);
      });
    });
  }, [ready]);

  if (error) return <div className="loading">could not load: {error}</div>;
  if (!ready) return <div className="loading">loading…</div>;

  const shown = SKETCHES[active];
  // The switcher turns with the shown sketch when it turns itself (portrait window).
  const rotated = shown.rotates && viewport.h > viewport.w;
  const onSwitcherDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    swipedSwitcher.current = false;
    switcherPress.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    // Capture on the original target so an ordinary tap still clicks its button.
    (event.target as Element).setPointerCapture(event.pointerId);
  };

  const onSwitcherUp = (event: PointerEvent<HTMLDivElement>) => {
    const press = switcherPress.current;
    if (!press || press.id !== event.pointerId) return;
    switcherPress.current = null;
    const screenX = event.clientX - press.x;
    const screenY = event.clientY - press.y;
    if (Math.hypot(screenX, screenY) < 32) return;
    swipedSwitcher.current = true;
    const x = rotated ? screenY : screenX;
    const y = rotated ? -screenX : screenY;
    const horizontal = Math.abs(x);
    const vertical = Math.abs(y);
    const next = {
      left: horizontal >= vertical / 2 ? x < 0 : corner.left,
      bottom: vertical >= horizontal / 2 ? y > 0 : corner.bottom,
    };
    if (next.left === corner.left && next.bottom === corner.bottom) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      holdThumbsUntil.current = performance.now() + 100;
    }
    setCorner(next);
  };


  return (
    <>
      {SKETCHES.map((sketch, i) => (
        <div key={sketch.slug} className={`composite__layer${i === active ? "" : " is-hidden"}`}>
          <sketch.Present embedded />
        </div>
      ))}
      <span ref={fps} className="composite__fps" data-right={corner.bottom && (rotated ? !corner.left : corner.left)}>— FPS</span>
      <div className={`composite__overlay${rotated ? " is-rotated" : ""}`} style={rotated ? { width: viewport.h, height: viewport.w } : undefined}>
        <div
          className="composite__switcher"
          data-side={corner.left ? "left" : "right"}
          data-edge={corner.bottom ? "bottom" : "top"}
          onPointerDown={onSwitcherDown}
          onPointerUp={onSwitcherUp}
          onLostPointerCapture={(event) => {
            if (switcherPress.current?.id === event.pointerId) switcherPress.current = null;
          }}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (!swipedSwitcher.current || event.detail === 0) return;
            swipedSwitcher.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
        >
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
