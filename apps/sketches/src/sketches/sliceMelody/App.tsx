import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Button } from "./ui/controls/controls";
import { ProjectControls } from "./shared/ProjectControls";
import { engine } from "./engine";
import { MAX_SLICE_BEATS, MIN_SLICE_BEATS } from "./model";
import { QueuedPanel } from "./QueuedPanel";
import { MelodyRoll } from "./MelodyRoll";
import { SliceCanvas } from "./SliceCanvas";
import { Presentation, useBoxSize } from "./Present";
import { SynthDock } from "./SynthDock";
import { cycleQueuedMode, doc, history, toggleDebug, loadDoc, project, rememberDevView, resetMelody, ui } from "./store";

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

function Editor() {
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
      <div className="workspace">
        <div className="stage" ref={stageRef}>
          {stage.width > 0 ? <SliceCanvas width={stage.width} height={stage.height} /> : null}
        </div>
        <QueuedPanel />
      </div>
      <section className="melody">
        <header className="melody__bar">
          <span className="melody__title">Melody</span>
          <span className="dim">slices wrap at the loop end (the end of the last note) · {MAX_SLICE_BEATS / MIN_SLICE_BEATS}× range</span>
          <span className="spacer" />
          <Button label="Reset melody" onClick={resetMelody} title="Two octaves of C major, 8ths and 16ths" />
        </header>
        <MelodyRoll />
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
      } else if (!mod && event.key.toLowerCase() === "d") {
        toggleDebug();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ready) return <div className="loading">loading…</div>;
  return state.mode === "present" ? <Presentation /> : <Editor />;
}
