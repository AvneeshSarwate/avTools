import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Button, Field, NumberBox } from "./ui/controls/controls";
import { ProjectControls } from "./shared/ProjectControls";
import { engine } from "./engine";
import { MAX_SLICE_BEATS, MIN_SLICE_BEATS, QUEUED_MODES } from "./model";
import { MelodyRoll } from "./MelodyRoll";
import { SliceCanvas } from "./SliceCanvas";
import { SynthDock } from "./SynthDock";
import { cycleQueuedMode, doc, history, loadDoc, project, rememberDevView, resetMelody, setBpm, setQueued, ui } from "./store";

// --- fullscreen (as split-sweep) ---------------------------------------------------
type WebkitDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

const webkitDocument = document as WebkitDocument;
const canFullscreen = !!(document.fullscreenEnabled || webkitDocument.webkitFullscreenEnabled);
const fullscreenElement = () => document.fullscreenElement ?? webkitDocument.webkitFullscreenElement ?? null;

async function toggleFullscreen() {
  try {
    if (fullscreenElement()) {
      await (document.exitFullscreen?.() ?? webkitDocument.webkitExitFullscreen?.());
      return;
    }
    const root = document.documentElement as WebkitElement;
    await (root.requestFullscreen?.() ?? root.webkitRequestFullscreen?.());
  } catch {
    // Fullscreen refused: the window view still works
  }
}

function useFullscreen() {
  const [on, setOn] = useState(() => !!fullscreenElement());
  useEffect(() => {
    const update = () => setOn(!!fullscreenElement());
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update);
    };
  }, []);
  return on;
}

/** Size of an element's content box, followed. */
function useBoxSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/** The default view: the canvas alone, filling the window, played by touch. */
function Presentation() {
  const [ref, size] = useBoxSize<HTMLDivElement>();
  const fullscreen = useFullscreen();
  const mode = useSnapshot(doc).queued.mode;
  return (
    <div className="present" ref={ref}>
      {size.width > 0 ? <SliceCanvas width={size.width} height={size.height} /> : null}
      <div className="present__controls">
        <button className="present__button" onClick={cycleQueuedMode} title="What touches waiting in the queue sound (Q)">queued: {mode}</button>
        {canFullscreen ? (
          <button className="present__button" onClick={() => void toggleFullscreen()}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
        ) : null}
        <button className="present__button" onClick={() => (ui.mode = "edit")}>edit</button>
      </div>
    </div>
  );
}

function HistoryStatus() {
  const state = useSnapshot(ui);
  return (
    <>
      <Button icon="undo" onClick={() => history.undo()} disabled={!state.canUndo} title="Undo (Cmd-Z)" />
      <Button icon="redo" onClick={() => history.redo()} disabled={!state.canRedo} title="Redo (Shift-Cmd-Z)" />
      <span className="dim">{state.lastAction}</span>
      <ProjectControls project={project} />
    </>
  );
}

/** What waiting touches sound, and its ranges. */
function QueuedBar() {
  const q = useSnapshot(doc).queued;
  return (
    <header className="melody__bar">
      <span className="melody__title">Queued touches</span>
      <div className="mode-switch">
        {QUEUED_MODES.map((mode) => (
          <Button key={mode} label={mode} active={q.mode === mode} tone="select" onClick={() => setQueued({ mode }, mode)} />
        ))}
      </div>
      <Field label="Level" title="The queued engine's level (slices play at 0 dB)">
        <NumberBox value={q.levelDb} min={-48} max={0} step={1} unit="dB" bar width={80} onChange={(levelDb) => setQueued({ levelDb }, "level")} />
      </Field>
      {q.mode === "drone" ? (
        <>
          <Field label="Spread" title="Detune added per drone on the same pitch, alternating up and down">
            <NumberBox value={q.spreadCents} min={0} max={50} step={0.5} unit="¢" bar width={80} onChange={(spreadCents) => setQueued({ spreadCents }, "spread")} />
          </Field>
          <Field label="LFO" title="Volume LFO rate: at the bottom of the screen … at the top">
            <NumberBox value={q.lfoMinHz} min={0.01} max={20} step={0.01} unit="Hz" width={80} onChange={(lfoMinHz) => setQueued({ lfoMinHz }, "LFO min")} />
            <span className="dim">…</span>
            <NumberBox value={q.lfoMaxHz} min={0.01} max={20} step={0.01} unit="Hz" width={80} onChange={(lfoMaxHz) => setQueued({ lfoMaxHz }, "LFO max")} />
          </Field>
        </>
      ) : null}
      {q.mode === "repeat" ? (
        <Field label="Rate" title="Notes per second: at the bottom of the screen … at the top">
          <NumberBox value={q.repeatMinHz} min={0.05} max={40} step={0.05} unit="/s" width={80} onChange={(repeatMinHz) => setQueued({ repeatMinHz }, "rate min")} />
          <span className="dim">…</span>
          <NumberBox value={q.repeatMaxHz} min={0.05} max={40} step={0.05} unit="/s" width={80} onChange={(repeatMaxHz) => setQueued({ repeatMaxHz }, "rate max")} />
        </Field>
      ) : null}
      <span className="dim">a waiting touch sounds the melody note under it until its slice starts; rate goes up with height</span>
    </header>
  );
}

function Editor() {
  const snap = useSnapshot(doc);
  const [stageRef, stage] = useBoxSize<HTMLDivElement>();
  return (
    <div className="editor">
      <header className="topbar">
        <span className="topbar__title">slice · melody</span>
        <Button label="Present" onClick={() => (ui.mode = "present")} title="The canvas alone, full window" />
        <span className="dim">
          touch: x = slice centre, height = slice length (16th at the top … half note at the bottom) · slices queue
        </span>
        <span className="spacer" />
        <HistoryStatus />
      </header>
      <div className="stage" ref={stageRef}>
        {stage.width > 0 ? <SliceCanvas width={stage.width} height={stage.height} /> : null}
      </div>
      <section className="melody">
        <header className="melody__bar">
          <span className="melody__title">Melody</span>
          <Field label="Tempo" title="Beats (quarter notes) per minute">
            <NumberBox value={snap.bpm} min={20} max={300} step={1} unit="bpm" bar width={90} onChange={setBpm} />
          </Field>
          <span className="dim">slices wrap at the loop end (the end of the last note) · {MAX_SLICE_BEATS / MIN_SLICE_BEATS}× range</span>
          <span className="spacer" />
          <Button label="Reset melody" onClick={resetMelody} title="Two octaves of C major, 8ths and 16ths" />
        </header>
        <MelodyRoll />
      </section>
      <section className="melody">
        <QueuedBar />
      </section>
      <SynthDock />
    </div>
  );
}

export function App() {
  const state = useSnapshot(ui);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    engine.warm();
    void loadDoc().then(() => setReady(true));
  }, []);

  useEffect(rememberDevView, [state.mode]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable], six-sines-editor, .pr-root")) return;
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) history.redo();
        else history.undo();
      } else if (mod && event.key.toLowerCase() === "y") {
        event.preventDefault();
        history.redo();
      } else if (!mod && event.key === "Escape") {
        engine.panic();
      } else if (!mod && event.key.toLowerCase() === "q") {
        cycleQueuedMode();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ready) return <div className="loading">loading…</div>;
  return state.mode === "present" ? <Presentation /> : <Editor />;
}
