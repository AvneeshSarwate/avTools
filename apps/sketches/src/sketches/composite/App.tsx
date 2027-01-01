// The composite: several sketches' presentations on one page. Every one is
// mounted and keeps running (animating and sounding); one is shown at a time, or
// several side by side (double-click thumbnails; layout.ts says where), the
// others hidden (visibility, so they keep their size) and told so, so they
// skip redrawing their canvases. The top-right corner has a live thumbnail per
// sketch to switch between them, which each sketch redraws itself at the
// thumbnail's size every frame (EmbeddableSketch.drawThumbnail).
//
// It imports each sketch's present module (its EmbeddableSketch), the same
// component the sketch's own page renders, so changes to a sketch show up
// here with nothing to update. To add one, add its EmbeddableSketch to
// SKETCHES (sketches.ts).
//
// Beside the thumbnails, on the side away from the screen's edge, "menu" opens
// the row of fullscreen, edit and take buttons, and "tempo" the tempo and
// quantize that every sketch plays to (settings.ts, TransportPanel.tsx).
//
// Takes: "record" records a performance (takes.ts, src/shared/take); the
// player page (composite/?take, Player.tsx) mounts this same component with a
// take to play it live, capture it live, or render it offline (PlayerRun).
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useSnapshot } from "valtio";
import { audioContext, audioOutput } from "../../shared/audio";
import { AudioWhereButton } from "./AudioWhereButton";
import { onRender } from "../../shared/frameLoop";
import { clockNow } from "../../shared/clock";
import { canFullscreen, stageOverride, toggleFullscreen, useFullscreen, useViewport, ViewportContext } from "../../shared/fullscreen";
import { paintStage } from "../../shared/take/paint";
import { drawTakeFrame, renderTake, type OfflineSetup, type RenderResult } from "../../shared/take/render";
import { enterTakeStart, playTake, replaySeconds } from "../../shared/take/replay";
import { recordingSeconds, takeState, type CompositeView, type Take } from "../../shared/take/take";
import { paneLayout } from "./layout";
import { PresetRows } from "./Presets";
import { loadSettings, settings, takeSettings, type CompositePanels } from "./settings";
import { SKETCHES } from "./sketches";
import { openPlayer, saveTakeFile, takeFileName } from "./takeFiles";
import { compositeInput, indicesOf, onCompositeInput, startTake, stopTake } from "./takes";
import { TransportPanel } from "./TransportPanel";

/** What the player page asks of the composite. */
export interface PlayerRun {
  take: Take;
  /** play: live; capture: live, recorded to a video file; render: offline (setup installed before this loaded). */
  mode: "play" | "capture" | "render";
  setup?: OfflineSetup;
  /** full: the whole composite as it was on screen (switcher, buttons, at the recorded window's layout); sketch: the shown sketch alone. */
  picture: "full" | "sketch";
  /** Capture and render output size, and the seconds kept after the take's end. */
  width: number;
  height: number;
  fps: number;
  tailSec: number;
  onStatus(status: PlayerStatus): void;
}

/** Where a take's view starts: its recorded one, or (early takes) a 16:9 window. */
const startView = (take: Take): CompositeView =>
  take.start.composite ?? { viewport: { w: 1920, h: 1080 }, fullscreen: false, corner: { left: false, bottom: false } };

/** CSS `ease-out` (cubic-bezier(0, 0, 0.58, 1)) at progress p in 0..1. */
function easeOut(p: number) {
  const x1 = 0;
  const x2 = 0.58;
  const bez = (t: number, a: number, b: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, x1, x2) < p) lo = mid;
    else hi = mid;
  }
  return bez((lo + hi) / 2, 0, 1);
}
/** The switcher's corner slide (composite/style.css). */
const SLIDE_SEC = 0.1;

/**
 * The slide of something that moves when the switcher changes corner, on the
 * render's clock: given where it is laid out now, its offset from there.
 */
function cornerSlide(changedAt: { current: number }) {
  let final: { x: number; y: number } | null = null;
  let shownAt: { x: number; y: number } | null = null;
  let slide: { from: { x: number; y: number }; t0: number } | null = null;
  return (box: { x: number; y: number }, time: number) => {
    const moved = final && (Math.abs(box.x - final.x) > 0.5 || Math.abs(box.y - final.y) > 0.5);
    if (moved && time - changedAt.current < SLIDE_SEC) slide = { from: shownAt ?? final!, t0: changedAt.current };
    final = { x: box.x, y: box.y };
    let at = final;
    if (slide) {
      const p = (time - slide.t0) / SLIDE_SEC;
      if (p >= 1) slide = null;
      else {
        const e = easeOut(Math.max(0, p));
        at = { x: slide.from.x + (final.x - slide.from.x) * e, y: slide.from.y + (final.y - slide.from.y) * e };
      }
    }
    shownAt = at;
    return { x: at.x - box.x, y: at.y - box.y };
  };
}

export type PlayerStatus =
  | { phase: "preparing" }
  | { phase: "playing"; seconds: number }
  | { phase: "rendering"; fraction: number; frame: number; frames: number }
  | { phase: "done"; result?: RenderResult; capture?: { blob: Blob; name: string } }
  | { phase: "error"; message: string };

const THUMB_W = 192;
const THUMB_H = 108;

/** Two presses of a thumbnail within this are a double one. */
const DOUBLE_MS = 300;

/** The sketches to show first: ?show=<slug>,<slug>…, else the first. */
function initialViews() {
  const views = indicesOf(new URLSearchParams(location.search).get("show")?.split(",") ?? []);
  return views.length ? views : [0];
}
/** The sketches a take starts with. */
function takeViews(take: Take) {
  const views = indicesOf(take.start.composite?.views ?? [take.start.show]);
  return views.length ? views : [0];
}
/** The one picked last when a take starts. */
function takeActive(take: Take) {
  const views = takeViews(take);
  const index = SKETCHES.findIndex((s) => s.slug === take.start.show);
  return views.includes(index) ? index : views[views.length - 1];
}

export function CompositeApp({ run }: { run?: PlayerRun } = {}) {
  // A run drawn as the full view lays the composite out in a stage the size
  // of the recorded window (not this one), with its fullscreen state.
  const staged = !!run && run.picture === "full" && run.mode !== "play";
  const firstRender = useRef(true);
  if (firstRender.current) {
    firstRender.current = false;
    if (run) takeSettings(run.take.start.composite);
    else loadSettings();
    if (staged) {
      const view = startView(run.take);
      stageOverride.viewport = { ...view.viewport };
      stageOverride.fullscreen = view.fullscreen;
    }
  }
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The sketches shown, in the order of their panes. */
  const [views, setViews] = useState(() => (run ? takeViews(run.take) : initialViews()));
  /** The one of them picked last. */
  const [active, setActive] = useState(() => (run ? takeActive(run.take) : views[views.length - 1]));
  /** Both, read synchronously (a render draws them every frame). */
  const viewsRef = useRef(views);
  const activeRef = useRef(active);
  const thumbPress = useRef<{ index: number; at: number; before: number[]; timer: number } | null>(null);
  const [lastTake, setLastTake] = useState<Take | null>(null);
  const take = useSnapshot(takeState);
  const panels = useSnapshot(settings).panels;
  const recClock = useRef<HTMLSpanElement>(null);
  const captureCanvas = useRef<HTMLCanvasElement>(null);
  const [corner, setCorner] = useState(() => (run ? { ...startView(run.take).corner } : { left: false, bottom: false }));
  /** The corner now (synchronous, for starting a take), and when it last changed on the clock (the render's slide). */
  const cornerRef = useRef(corner);
  const cornerChangedAt = useRef(-Infinity);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const overlay = useRef<HTMLDivElement>(null);
  const presetRows = useRef<HTMLDivElement>(null);
  const switcherPress = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipedSwitcher = useRef(false);
  const holdThumbsUntil = useRef(0);
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([]);
  const fps = useRef<HTMLSpanElement>(null);
  const viewport = useViewport();
  const fullscreen = useFullscreen();

  useEffect(() => {
    // Switching, the switcher's corner and the window go through the
    // composite's input channel (so takes record them).
    onCompositeInput({
      show: (next, index) => {
        viewsRef.current = next;
        setViews(next);
        activeRef.current = index;
        setActive(index);
      },
      corner: (next) => {
        cornerRef.current = next;
        cornerChangedAt.current = clockNow();
        setCorner(next);
      },
      // Live, the window is what it is; a staged run takes the recorded one.
      viewport: ({ w, h, fullscreen }) => {
        if (!staged) return;
        stageOverride.viewport = { w, h };
        stageOverride.fullscreen = fullscreen;
      },
    });
    Promise.all(SKETCHES.map((sketch) => sketch.load(run ? (run.take.projects[sketch.slug] ?? null) : undefined))).then(
      () => setReady(true),
      (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, []);

  /** That sketch alone. */
  const show = (index: number) => compositeInput({ type: "show", slug: SKETCHES[index].slug });

  /** That sketch beside those in `before`, or no longer (the last one stays). */
  const toggleView = (index: number, before: number[]) => {
    const rest = before.filter((i) => i !== index);
    const next = rest.length === before.length ? [...before, index] : rest.length ? rest : before;
    compositeInput({ type: "views", slugs: next.map((i) => SKETCHES[i].slug), slug: SKETCHES[next.includes(index) ? index : next[next.length - 1]].slug });
  };

  /**
   * A thumbnail pressed: once shows it alone, twice toggles it beside what was
   * shown before the first. With one sketch on show the first press acts at
   * once; with several it waits for a second, so the panes don't jump.
   */
  const pressThumb = (index: number) => {
    const last = thumbPress.current;
    if (last) window.clearTimeout(last.timer);
    const at = performance.now();
    if (last && last.index === index && at - last.at < DOUBLE_MS) {
      thumbPress.current = null;
      toggleView(index, last.before);
      return;
    }
    const before = viewsRef.current;
    const several = before.length > 1;
    thumbPress.current = { index, at, before, timer: several ? window.setTimeout(() => show(index), DOUBLE_MS) : 0 };
    if (!several) show(index);
  };
  useEffect(() => () => window.clearTimeout(thumbPress.current?.timer), []);

  // Keep the URL on the sketches shown, so a reload comes back to them.
  useEffect(() => {
    if (run) return;
    const url = new URL(location.href);
    // As it is read: commas need no escape in a query.
    url.searchParams.delete("show");
    const rest = url.searchParams.toString();
    url.search = `?show=${views.map((i) => SKETCHES[i].slug).join(",")}${rest ? `&${rest}` : ""}`;
    history.replaceState(null, "", url);
  }, [views]);

  // 1 / 2 / 3 … switch, with shift beside the others (when not typing).
  useEffect(() => {
    if (run) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      // With shift the key is a sign, which depends on the keyboard; its place doesn't.
      const index = Number(event.shiftKey ? event.code.replace("Digit", "") : event.key) - 1;
      if (!Number.isInteger(index) || index < 0 || index >= SKETCHES.length) return;
      if (event.shiftKey) toggleView(index, viewsRef.current);
      else show(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Only the sketches shown redraw their own canvas; the others keep sounding.
  // Capturing or rendering, none do: the take's frames are drawn on their own.
  useEffect(() => {
    SKETCHES.forEach((sketch, i) => sketch.setShown(views.includes(i) && (!run || run.mode === "play")));
  }, [views]);

  // The window and fullscreen, recorded as they change (a take's full view is laid out at its size).
  useEffect(() => {
    if (run) return;
    compositeInput({ type: "viewport", w: viewport.w, h: viewport.h, fullscreen });
  }, [viewport.w, viewport.h, fullscreen]);

  // The recording's clock (a replay shows it too, as it was).
  useEffect(() => {
    if (take.mode !== "recording" && !run) return;
    return onRender(() => {
      const s = Math.floor(run ? replaySeconds() : recordingSeconds());
      if (recClock.current) recClock.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    });
  }, [take.mode, ready]);

  // The player's run: once every sketch is loaded and its audio is in, start
  // from the take's start and play its inputs.
  useEffect(() => {
    if (!ready || !run) return;
    let stopped = false;
    /** Played to the end (the status stays "done"). */
    let finished = false;
    const stops: (() => void)[] = [];
    const fail = (e: unknown) => run.onStatus({ phase: "error", message: e instanceof Error ? e.message : String(e) });
    void (async () => {
      run.onStatus({ phase: "preparing" });
      await Promise.all(SKETCHES.map((sketch) => sketch.audioReady()));
      if (stopped) return;
      viewsRef.current = takeViews(run.take);
      setViews(viewsRef.current);
      activeRef.current = takeActive(run.take);
      setActive(activeRef.current);
      const view = startView(run.take);
      cornerRef.current = { ...view.corner };
      setCorner({ ...view.corner });
      enterTakeStart(SKETCHES, run.take.start, run.take.seed);
      const draw = frameDrawer();
      if (run.mode === "render") {
        playTake(run.take);
        const result = await renderTake({
          setup: run.setup!,
          take: run.take,
          draw,
          onProgress: (fraction, frame, frames) => {
            if (frame % 15 === 0 || frame === frames) run.onStatus({ phase: "rendering", fraction, frame, frames });
            return !stopped;
          },
        });
        run.onStatus({ phase: "done", result });
        return;
      }
      if (run.mode === "capture") {
        const canvas = captureCanvas.current!;
        const g = canvas.getContext("2d", { alpha: false })!;
        stops.push(onRender((time) => draw(g, canvas.width, canvas.height, time)));
        const recorder = captureRecorder(canvas, run.fps);
        stops.push(() => recorder.stop());
        recorder.start();
        const ended = playTake(run.take, () => {
          window.setTimeout(async () => {
            const blob = await recorder.stop();
            finished = true;
            run.onStatus({ phase: "done", capture: { blob, name: takeFileName(run.take).replace(".take.json", `.capture.${blob.type.includes("mp4") ? "mp4" : "webm"}`) } });
          }, run.tailSec * 1000);
        });
        stops.push(() => ended.cancel());
      } else {
        const ended = playTake(run.take, () => {
          finished = true;
          run.onStatus({ phase: "done" });
        });
        stops.push(() => ended.cancel());
      }
      const t0 = performance.now();
      stops.push(onRender(() => {
        if (!finished) run.onStatus({ phase: "playing", seconds: (performance.now() - t0) / 1000 });
      }));
    })().catch(fail);
    return () => {
      stopped = true;
      for (const stop of stops) stop();
    };
  }, [ready]);

  const toggleRecording = () => {
    if (take.mode === "recording") {
      const done = stopTake();
      if (done) setLastTake(done);
    } else if (take.mode === "idle") {
      startTake(activeRef.current, { viewport: { w: window.innerWidth, h: window.innerHeight }, fullscreen, corner: { ...cornerRef.current }, transport: { ...settings.transport }, panels: { ...settings.panels }, views: viewsRef.current.map((i) => SKETCHES[i].slug) });
    }
  };

  /**
   * How a run draws a frame: the full view (the stage painted, the
   * switcher sliding between corners on the clock as it did on screen) or the
   * shown sketch alone (of several, the one picked last).
   */
  const frameDrawer = () => {
    if (run?.picture !== "full") {
      return (g: CanvasRenderingContext2D, width: number, height: number, time: number) =>
        drawTakeFrame(g, width, height, SKETCHES[activeRef.current], time);
    }
    const switcherSlide = cornerSlide(cornerChangedAt);
    const tabsSlide = cornerSlide(cornerChangedAt);
    return (g: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const shown = viewsRef.current.map((i) => layers.current[i]?.firstElementChild as HTMLElement | null | undefined);
      paintStage(g, width, height, {
        stage: stage.current!,
        roots: [...shown, presetRows.current, overlay.current].filter((r): r is HTMLElement => !!r),
        sketches: SKETCHES,
        time,
        offset: (element, box) => {
          if (element.classList.contains("composite__switcher")) return switcherSlide(box, time);
          // The buttons beside the thumbnails, as they lie in the row (the switcher's own slide moves the row).
          if (element.classList.contains("composite__tabs")) return tabsSlide({ x: element.offsetLeft, y: 0 }, time);
          return null;
        },
      });
    };
  };

  // Thumbnails: each frame, after the sketches' updates, every sketch redraws
  // itself into its thumbnail at the thumbnail's own resolution (nothing is
  // copied or scaled down from the big canvases).
  useEffect(() => {
    if (!ready || (run && run.mode !== "play")) return;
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
  // The switcher turns with the shown sketch when it turns itself (portrait window); in panes none does.
  const rotated = views.length === 1 && shown.rotates && viewport.h > viewport.w;
  const layout = paneLayout(views.length, viewport.w, viewport.h, corner);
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
    compositeInput({ type: "corner", ...next });
  };


  const togglePanel = (panel: keyof CompositePanels) =>
    compositeInput({ type: "panels", ...settings.panels, [panel]: !settings.panels[panel] });

  // A run shows the record button as it was during the take (recording, with its clock).
  const recording = take.mode === "recording" || !!run;
  const view = (
    <>
      {SKETCHES.map((sketch, i) => {
        // One that is hidden has the window, as when it is shown alone.
        const { x, y, w, h } = layout.panes[views.indexOf(i)] ?? { x: 0, y: 0, ...viewport };
        return (
          <div key={sketch.slug} ref={(el) => void (layers.current[i] = el)} className={`composite__layer${views.includes(i) ? "" : " is-hidden"}`}
            style={{ left: x, top: y, width: w, height: h }}>
            <ViewportContext.Provider value={{ w, h }}>
              <sketch.Present embedded presets={!layout.presets || !views.includes(i)} />
            </ViewportContext.Provider>
          </div>
        );
      })}
      {layout.presets ? <PresetRows ref={presetRows} sketches={views.map((i) => SKETCHES[i])} box={layout.presets} panels={panels} bottom={corner.bottom} /> : null}
      {run ? null : <span ref={fps} className="composite__fps" data-right={corner.bottom && (rotated ? !corner.left : corner.left)}>— FPS</span>}
      <div ref={overlay} className={`composite__overlay${rotated ? " is-rotated" : ""}`} style={rotated ? { width: viewport.h, height: viewport.w } : undefined}>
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
          <div className="composite__row">
          <div className="composite__tabs">
            <button className={`composite__tab${panels.controls ? " is-active" : ""}${recording ? " is-recording" : ""}`} aria-pressed={panels.controls}
              onClick={() => togglePanel("controls")} title="Show or hide fullscreen, edit, record and takes">menu</button>
            <button className={`composite__tab${panels.tempo ? " is-active" : ""}`} aria-pressed={panels.tempo}
              onClick={() => togglePanel("tempo")} title="Show or hide tempo and quantize">tempo</button>
          </div>
          <div className="composite__thumbs">
            {SKETCHES.map((sketch, i) => (
              <button key={sketch.slug} className={`composite__thumb${views.includes(i) ? " is-active" : ""}`}
                title={`${sketch.title} (${i + 1}). Double-click: beside the others, or no longer (shift ${i + 1})`}
                onClick={() => pressThumb(i)}>
                <canvas ref={(el) => void (thumbs.current[i] = el)} data-take-thumb={sketch.slug} />
                <span>{sketch.title}</span>
              </button>
            ))}
          </div>
          </div>
          <div className="composite__panels">
          {panels.controls ? (
          <div className="composite__links">
            {canFullscreen ? (
              <button className="composite__link" onClick={() => void toggleFullscreen({ landscape: shown.rotates })}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
            ) : null}
            {views.map((i) => SKETCHES[i]).map(({ slug, title }) => (
              <a key={slug} className="composite__link" href={`../${slug}/?view=edit`} target="_blank" rel="noreferrer" title={`Open ${title}'s editor in a new tab`}>{views.length > 1 ? `edit ${title}` : "edit"}</a>
            ))}
            <button className={`composite__link${recording ? " is-recording" : ""}`} onClick={toggleRecording}
              title={recording ? "Stop recording the take" : "Record a take: every sketch goes all off, then your input is recorded"}>
              {recording ? <>■ stop <span ref={recClock}>0:00</span></> : "● record"}
            </button>
            {lastTake && take.mode === "idle" && !run ? (
              <>
                <button className="composite__link" onClick={() => saveTakeFile(lastTake)} title="Download the take as a file">save take</button>
                <button className="composite__link" onClick={() => openPlayer(lastTake)} title="Play, capture or render the take in a new tab">replay</button>
              </>
            ) : null}
            {take.mode === "idle" && !run ? (
              <button className="composite__link" onClick={() => openPlayer(null)} title="Open a take file in the player (new tab)">open take…</button>
            ) : null}
            {run ? null : <AudioWhereButton />}
          </div>
          ) : null}
          {panels.tempo ? (
            // A press here isn't a swipe of the switcher.
            <div onPointerDown={(event) => {
              event.stopPropagation();
              swipedSwitcher.current = false;
            }}>
              <TransportPanel rotated={rotated} />
            </div>
          ) : null}
          </div>
        </div>
      </div>
    </>
  );

  if (!run || run.mode === "play") return view;
  // Captured or rendered: laid out in the stage (the recorded window's size,
  // out of sight), painted frame by frame into the capture canvas or the render.
  const stageView = stageOverride.viewport ?? viewport;
  return (
    <>
      <div ref={stage} className="composite__stage" style={{ width: stageView.w, height: stageView.h }}>
        {view}
      </div>
      {run.mode === "capture" ? <canvas ref={captureCanvas} className="composite__capture" width={run.width} height={run.height} /> : null}
    </>
  );
}

/**
 * Live capture: the canvas's frames and the page's sound (audioOutput) into
 * a MediaRecorder, as MP4 where the browser records it, else WebM.
 */
function captureRecorder(canvas: HTMLCanvasElement, fps: number) {
  const context = audioContext() as AudioContext;
  const tap = context.createMediaStreamDestination();
  audioOutput().connect(tap);
  const stream = new MediaStream([...canvas.captureStream(fps).getVideoTracks(), ...tap.stream.getAudioTracks()]);
  const type = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => void (event.data.size && chunks.push(event.data));
  let stopping: Promise<Blob> | null = null;
  return {
    start: () => recorder.start(1000),
    stop(): Promise<Blob> {
      stopping ??= new Promise((resolve) => {
        const finish = () => {
          audioOutput().disconnect(tap);
          resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
        };
        if (recorder.state === "inactive") finish();
        else {
          recorder.onstop = finish;
          recorder.stop();
        }
      });
      return stopping;
    },
  };
}

