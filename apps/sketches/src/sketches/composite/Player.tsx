// The take player (composite/?take): open a take file (or the take the
// composite that opened this tab hands over), then
//   play     replay it live, as performed
//   capture  replay it live and record the window's picture and sound to a
//            video file (MediaRecorder): what you see is what you get
//   render   render it offline (src/shared/take/render.ts): frame-exact, at
//            any size, faster or slower than real time, to MP4 / WebM + WAV
// The take's projects are opened as copies that are never saved, so playing a
// take never changes the projects on disk. Each run starts from a fresh page
// (the clock and audio are set up for the mode before the sketches load), so
// "again" reloads the page with the take kept in sessionStorage when it fits.
import { useEffect, useRef, useState, type ComponentType } from "react";
import { restoreAudioWhere } from "../../shared/audioHost";
import { DEFAULT_RENDER, installOffline, type RenderResult } from "../../shared/take/render";
import type { Take } from "../../shared/take/take";
import type { PlayerRun, PlayerStatus } from "./App";
import { downloadBlob, readTakeFile, takeFileName, takeFromOpener } from "./takeFiles";

const STORE_KEY = "composite:take";
const FIXED_SIZES = [
  { key: "1920x1080", label: "1920 × 1080", width: 1920, height: 1080 },
  { key: "1280x720", label: "1280 × 720", width: 1280, height: 720 },
  { key: "3840x2160", label: "3840 × 2160", width: 3840, height: 2160 },
  { key: "1080x1920", label: "1080 × 1920 (portrait)", width: 1080, height: 1920 },
];

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Output sizes: the recorded window's shape (×2 and ×1, within 4K) first, then fixed ones. */
function sizesFor(take: Take | null) {
  const view = take?.start.composite?.viewport;
  if (!view) return FIXED_SIZES;
  // k times the window, the long side within 3840 and the short within 2160 (4K, either way up).
  const fit = (k: number) => {
    const scale = Math.min(k, 3840 / Math.max(view.w, view.h), 2160 / Math.min(view.w, view.h));
    return { width: even(view.w * scale), height: even(view.h * scale) };
  };
  const two = fit(2);
  const one = { width: even(view.w), height: even(view.h) };
  return [
    { key: "window2", label: `window × 2 (${two.width} × ${two.height})`, ...two },
    { key: "window1", label: `window (${one.width} × ${one.height})`, ...one },
    ...FIXED_SIZES,
  ];
}

function storedTake(): Take | null {
  try {
    const text = sessionStorage.getItem(STORE_KEY);
    return text ? (JSON.parse(text) as Take) : null;
  } catch {
    return null;
  }
}

function storeTake(take: Take) {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(take));
  } catch {
    // Too big for sessionStorage: "again" will ask for the file.
    sessionStorage.removeItem(STORE_KEY);
  }
}

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;

type Options = { size: string; fps: number; tailSec: number; picture: PlayerRun["picture"] };

/**
 * Options the URL can preset (for scripted renders): size=window2 | window1 |
 * 1280x720 …, picture=full | sketch, fps=30, tail=2, mode=render.
 */
function urlOptions(): Partial<Options> & { mode?: PlayerRun["mode"] } {
  const params = new URLSearchParams(location.search);
  const out: Partial<Options> & { mode?: PlayerRun["mode"] } = {};
  const size = params.get("size");
  if (size) out.size = size;
  const picture = params.get("picture");
  if (picture === "full" || picture === "sketch") out.picture = picture;
  if (params.get("fps")) out.fps = Number(params.get("fps"));
  if (params.get("tail")) out.tailSec = Number(params.get("tail"));
  const mode = params.get("mode");
  if (mode === "play" || mode === "capture" || mode === "render") out.mode = mode;
  return out;
}

export function Player() {
  const [take, setTake] = useState<Take | null>(storedTake);
  const [error, setError] = useState<string | null>(null);
  const preset = useRef(urlOptions());
  const [options, setOptions] = useState<Options>({ size: "window2", fps: DEFAULT_RENDER.fps, tailSec: DEFAULT_RENDER.tailSec, picture: "full", ...preset.current });
  const sizes = sizesFor(take);
  const [running, setRunning] = useState<{ App: ComponentType<{ run?: PlayerRun }>; run: PlayerRun } | null>(null);
  const [status, setStatus] = useState<PlayerStatus | null>(null);

  useEffect(() => {
    void takeFromOpener().then((handed) => {
      if (handed) {
        storeTake(handed);
        setTake(handed);
      }
    });
  }, []);

  const open = async (file: File | undefined) => {
    if (!file) return;
    try {
      const loaded = await readTakeFile(file);
      storeTake(loaded);
      setTake(loaded);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const start = async (mode: PlayerRun["mode"]) => {
    if (!take) return;
    const size = sizes.find((s) => s.key === options.size) ?? sizes[0];
    const render = { ...DEFAULT_RENDER, width: size.width, height: size.height, fps: options.fps, tailSec: options.tailSec };
    // Offline: the clock and audio before the sketches load.
    const setup = mode === "render" ? installOffline(take, render) : undefined;
    // Captures and renders take the page's own sound.
    if (mode === "play") restoreAudioWhere();
    const { CompositeApp } = await import("./App");
    setRunning({
      App: CompositeApp,
      run: { take, mode, setup, picture: options.picture, width: size.width, height: size.height, fps: options.fps, tailSec: options.tailSec, onStatus: setStatus },
    });
  };

  // A scripted run (?take&mode=render…) starts as soon as the take is in.
  useEffect(() => {
    if (take && preset.current.mode && !running) void start(preset.current.mode);
  }, [take]);

  if (running) {
    const { App, run } = running;
    return (
      <>
        <App run={run} />
        <PlayerStatusPanel status={status} run={run} />
      </>
    );
  }

  const commit = __APP_COMMIT__.commit;
  const otherCode = take && take.app.commit && commit && take.app.commit !== commit;
  return (
    <div className="player">
      <h1>take player</h1>
      <label className="player__file"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void open(event.dataTransfer.files[0]);
        }}>
        <input type="file" accept=".json,application/json" onChange={(event) => void open(event.target.files?.[0])} />
        <span>{take ? "open another take…" : "open a take file (or drop it here)"}</span>
      </label>
      {error ? <p className="player__error">{error}</p> : null}
      {take ? (
        <>
          <dl className="player__info">
            <dt>recorded</dt><dd>{new Date(take.recordedAt).toLocaleString()}</dd>
            <dt>length</dt><dd>{time(take.duration)} · {take.events.length} inputs</dd>
            <dt>starts on</dt><dd>{take.start.show}</dd>
            <dt>code</dt>
            <dd>
              {take.app.commit ? take.app.commit.slice(0, 10) : "unknown"}{take.app.dirty ? " (with uncommitted changes)" : ""}
              {otherCode ? <span className="player__warn"> · this page runs {commit!.slice(0, 10)}: the take may play differently. Check out its commit to reproduce it exactly.</span> : null}
            </dd>
          </dl>
          <div className="player__options">
            <label>picture <select value={options.picture} onChange={(e) => setOptions({ ...options, picture: e.target.value as Options["picture"] })}>
              <option value="full">full view (switcher and buttons, as on screen)</option>
              <option value="sketch">the sketch alone</option>
            </select></label>
            <label>size <select value={sizes.some((s) => s.key === options.size) ? options.size : sizes[0].key} onChange={(e) => setOptions({ ...options, size: e.target.value })}>
              {sizes.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select></label>
            <label>fps <select value={options.fps} onChange={(e) => setOptions({ ...options, fps: Number(e.target.value) })}>
              {[24, 30, 60].map((f) => <option key={f} value={f}>{f}</option>)}
            </select></label>
            <label>tail <input type="number" min={0} max={30} step={0.5} value={options.tailSec}
              onChange={(e) => setOptions({ ...options, tailSec: Math.max(0, Number(e.target.value)) })} /> s</label>
          </div>
          <div className="player__actions">
            <button onClick={() => void start("play")} title="Replay it live in this tab">play</button>
            <button onClick={() => void start("capture")} title="Replay it live and record picture and sound to a video file">capture live</button>
            <button className="is-strong" onClick={() => void start("render")} title="Render it offline, frame by frame, to a video file and a WAV">render offline</button>
          </div>
          <p className="player__note">Projects are opened from the take and never saved. Each run starts from a fresh page; keep this tab visible while it runs.</p>
        </>
      ) : null}
    </div>
  );
}

function PlayerStatusPanel({ status, run }: { status: PlayerStatus | null; run: PlayerRun }) {
  const fileBase = takeFileName(run.take).replace(".take.json", "");
  const again = () => location.reload();
  if (!status || status.phase === "preparing") return <div className="player__hud">loading the take…</div>;
  if (status.phase === "error") {
    return <div className="player__hud is-panel"><p className="player__error">{status.message}</p><button onClick={again}>back</button></div>;
  }
  if (status.phase === "playing") {
    return <div className="player__hud">{run.mode === "capture" ? "● capturing" : "playing"} {time(status.seconds)} / {time(run.take.duration)}</div>;
  }
  if (status.phase === "rendering") {
    return (
      <div className="player__hud is-panel">
        <p>rendering frame {status.frame} / {status.frames}</p>
        <progress value={status.fraction} max={1} />
      </div>
    );
  }
  const result: RenderResult | undefined = status.result;
  return (
    <div className="player__hud is-panel" data-done="true">
      {result ? (
        <>
          <p>rendered {time(result.seconds)} ({result.frames} frames) in {result.elapsed.toFixed(1)} s · {result.format.container} {result.format.video}/{result.format.audio}</p>
          <button onClick={() => downloadBlob(result.video, `${fileBase}.${result.format.container}`)}>download video</button>
          <button onClick={() => downloadBlob(result.wav, `${fileBase}.wav`)}>download WAV</button>
        </>
      ) : status.capture ? (
        <button onClick={() => downloadBlob(status.capture!.blob, status.capture!.name)}>download capture</button>
      ) : <p>done</p>}
      <button onClick={again}>again</button>
    </div>
  );
}
