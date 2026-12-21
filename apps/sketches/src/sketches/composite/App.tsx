// The composite: several sketches' presentations on one page. Every one is
// mounted and keeps running (animating and sounding); one is shown at a time,
// the others hidden (visibility, so they keep their size) and told so, so they
// skip redrawing their canvases. The top-right corner has a live thumbnail per
// sketch to switch between them, which each sketch redraws itself at the
// thumbnail's size every frame (EmbeddableSketch.drawThumbnail).
//
// It imports each sketch's present module (its EmbeddableSketch), the same
// component the sketch's own page renders, so changes to a sketch show up
// here with nothing to update. To add one, add its EmbeddableSketch to
// SKETCHES (sketches.ts).
//
// Takes: "record" records a performance (takes.ts, src/shared/take); the
// player page (composite/?take, Player.tsx) mounts this same component with a
// take to play it live, capture it live, or render it offline (PlayerRun).
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useSnapshot } from "valtio";
import { audioContext, audioOutput } from "../../shared/audio";
import { onRender } from "../../shared/frameLoop";
import { canFullscreen, toggleFullscreen, useFullscreen, useViewport } from "../../shared/fullscreen";
import { drawTakeFrame, renderTake, type OfflineSetup, type RenderResult } from "../../shared/take/render";
import { enterTakeStart, playTake } from "../../shared/take/replay";
import { recordingSeconds, takeState, type Take } from "../../shared/take/take";
import { SKETCHES } from "./sketches";
import { openPlayer, saveTakeFile, takeFileName } from "./takeFiles";
import { compositeInput, onShow, startTake, stopTake } from "./takes";

/** What the player page asks of the composite. */
export interface PlayerRun {
  take: Take;
  /** play: live; capture: live, recorded to a video file; render: offline (setup installed before this loaded). */
  mode: "play" | "capture" | "render";
  setup?: OfflineSetup;
  /** Capture and render output size, and the seconds kept after the take's end. */
  width: number;
  height: number;
  fps: number;
  tailSec: number;
  onStatus(status: PlayerStatus): void;
}

export type PlayerStatus =
  | { phase: "preparing" }
  | { phase: "playing"; seconds: number }
  | { phase: "rendering"; fraction: number; frame: number; frames: number }
  | { phase: "done"; result?: RenderResult; capture?: { blob: Blob; name: string } }
  | { phase: "error"; message: string };

const THUMB_W = 192;
const THUMB_H = 108;

/** The sketch to show first: ?show=<slug>, else the first. */
function initialIndex() {
  const slug = new URLSearchParams(location.search).get("show");
  return Math.max(0, SKETCHES.findIndex((s) => s.slug === slug));
}

export function CompositeApp({ run }: { run?: PlayerRun } = {}) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(() => (run ? Math.max(0, SKETCHES.findIndex((s) => s.slug === run.take.start.show)) : initialIndex()));
  /** The shown sketch, read synchronously (a render draws it every frame). */
  const activeRef = useRef(active);
  const [lastTake, setLastTake] = useState<Take | null>(null);
  const take = useSnapshot(takeState);
  const recClock = useRef<HTMLSpanElement>(null);
  const captureCanvas = useRef<HTMLCanvasElement>(null);
  const [corner, setCorner] = useState({ left: false, bottom: false });
  const switcherPress = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipedSwitcher = useRef(false);
  const holdThumbsUntil = useRef(0);
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([]);
  const fps = useRef<HTMLSpanElement>(null);
  const viewport = useViewport();
  const fullscreen = useFullscreen();

  useEffect(() => {
    // Switching goes through the composite's input channel (so takes record it).
    onShow((index) => {
      activeRef.current = index;
      setActive(index);
    });
    Promise.all(SKETCHES.map((sketch) => sketch.load(run ? (run.take.projects[sketch.slug] ?? null) : undefined))).then(
      () => setReady(true),
      (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, []);

  const show = (index: number) => compositeInput({ type: "show", slug: SKETCHES[index].slug });

  // Keep the URL on the sketch shown, so a reload comes back to it.
  useEffect(() => {
    if (run) return;
    const url = new URL(location.href);
    url.searchParams.set("show", SKETCHES[active].slug);
    history.replaceState(null, "", url);
  }, [active]);

  // 1 / 2 / 3 … switch (when not typing).
  useEffect(() => {
    if (run) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < SKETCHES.length) show(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Only the sketch shown redraws its own canvas; the others keep sounding.
  // Capturing or rendering, none do: the take's frames are drawn on their own.
  useEffect(() => {
    SKETCHES.forEach((sketch, i) => sketch.setShown(i === active && (!run || run.mode === "play")));
  }, [active]);

  // The recording's clock.
  useEffect(() => {
    if (take.mode !== "recording") return;
    return onRender(() => {
      const s = Math.floor(recordingSeconds());
      if (recClock.current) recClock.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    });
  }, [take.mode]);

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
      const start = Math.max(0, SKETCHES.findIndex((s) => s.slug === run.take.start.show));
      activeRef.current = start;
      setActive(start);
      enterTakeStart(SKETCHES, run.take.start, run.take.seed);
      if (run.mode === "render") {
        playTake(run.take);
        const result = await renderTake({
          setup: run.setup!,
          take: run.take,
          shown: () => SKETCHES[activeRef.current],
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
        stops.push(onRender((time) => drawTakeFrame(g, canvas.width, canvas.height, SKETCHES[activeRef.current], time)));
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
      startTake(activeRef.current);
    }
  };

  // Thumbnails: each frame, after the sketches' updates, every sketch redraws
  // itself into its thumbnail at the thumbnail's own resolution (nothing is
  // copied or scaled down from the big canvases).
  useEffect(() => {
    if (!ready || run) return;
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

  if (run) {
    return (
      <>
        {SKETCHES.map((sketch, i) => (
          <div key={sketch.slug} className={`composite__layer${i === active && run.mode === "play" ? "" : " is-hidden"}`}>
            <sketch.Present embedded />
          </div>
        ))}
        {run.mode === "capture" ? <canvas ref={captureCanvas} className="composite__capture" width={run.width} height={run.height} /> : null}
      </>
    );
  }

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
                onClick={() => show(i)}>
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
          <div className="composite__links">
            <button className={`composite__link${take.mode === "recording" ? " is-recording" : ""}`} onClick={toggleRecording}
              title={take.mode === "recording" ? "Stop recording the take" : "Record a take: every sketch goes all off, then your input is recorded"}>
              {take.mode === "recording" ? <>■ stop <span ref={recClock}>0:00</span></> : "● record"}
            </button>
            {lastTake && take.mode === "idle" ? (
              <>
                <button className="composite__link" onClick={() => saveTakeFile(lastTake)} title="Download the take as a file">save take</button>
                <button className="composite__link" onClick={() => openPlayer(lastTake)} title="Play, capture or render the take in a new tab">replay</button>
              </>
            ) : null}
            {take.mode === "idle" ? (
              <button className="composite__link" onClick={() => openPlayer(null)} title="Open a take file in the player (new tab)">open take…</button>
            ) : null}
          </div>
        </div>
      </div>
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

