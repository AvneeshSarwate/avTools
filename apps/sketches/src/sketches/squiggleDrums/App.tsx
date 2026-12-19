import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Button } from "../../shared/controls/controls";
import { ProjectControls } from "../../shared/ProjectControls";
import { addStroke, cancel, clearSelection, done, donePlacing, redo, setTool } from "./flow";
import { ASPECT } from "./model";
import { Panel } from "./Panel";
import { setLabLoop, startAudio, stopAll } from "./player";
import { Scene } from "./Scene";
import { FLOW_HINT, flowButtons, Presentation, TOOLS } from "./Present";
import { VoicesDock } from "./VoicesDock";
import { deleteSelected, DOCK_MIN, history, loadDoc, PANEL_MAX, PANEL_MIN, project, rememberDevView, ui, view, type Tool } from "./store";

function dragWith(event: React.PointerEvent, move: (dx: number, dy: number) => void) {
  event.preventDefault();
  const x0 = event.clientX;
  const y0 = event.clientY;
  const onMove = (e: PointerEvent) => move(e.clientX - x0, e.clientY - y0);
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    document.body.classList.remove("is-resizing");
  };
  document.body.classList.add("is-resizing");
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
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

function Toolbar() {
  const state = useSnapshot(ui);
  const flow = flowButtons(state.flow.step);
  if (flow) {
    return (
      <>
        {flow.map((b) => <Button key={b.label} label={b.label} tone={b.label === "cancel" ? "neutral" : "select"} onClick={b.action} />)}
        <span className="dim">{FLOW_HINT[state.flow.step]}</span>
      </>
    );
  }
  return (
    <>
      <Button label="Add stroke" tone="select" onClick={addStroke} title="A (place the guide, draw one stroke, redo or done)" />
      <div className="mode-switch">
        {TOOLS.map((t, i) => (
          <Button key={t.id} label={t.label} active={state.tool === t.id} tone={t.id === "play" ? "play" : "select"}
            onClick={() => setTool(t.id)} title={`${t.hint} (${i + 1})`} />
        ))}
      </div>
      <Button label="Stop" onClick={stopAll} title="Stop every play (Esc)" />
      <Button label="Delete" tone="rec" disabled={!state.selected} onClick={deleteSelected} title="Delete the selected line or squiggle (⌫)" />
    </>
  );
}

export function SquiggleDrumsApp() {
  const state = useSnapshot(ui);
  const layout = useSnapshot(view);
  const [ready, setReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [sceneWidth, setSceneWidth] = useState(800);

  useEffect(() => {
    void loadDoc().then(() => setReady(true));
  }, []);

  useLayoutEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSceneWidth(Math.max(320, Math.floor(Math.min(width - 24, (height - 24) * ASPECT))));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ready, state.view]);

  useEffect(rememberDevView, [state.view, state.tool]);

  // The lab loop belongs to the edit view.
  useEffect(() => {
    if (state.view !== "edit" && ui.loopSelected) {
      ui.loopSelected = false;
      setLabLoop(false);
    }
  }, [state.view]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) history.redo();
        else history.undo();
        return;
      }
      if (mod) return;
      const step = ui.flow.step;
      if (event.key === "Escape") {
        if (step !== "idle") cancel();
        else {
          stopAll();
          clearSelection();
        }
      } else if (event.key === "Enter") {
        if (step === "placing") donePlacing();
        else if (step === "review") done();
      } else if (event.key === "r" && step === "review") {
        redo();
      } else if (step !== "idle") {
        return;
      } else if (event.key === "a") {
        addStroke();
      } else if (event.key === "1" || event.key === "2" || event.key === "3") {
        setTool(TOOLS[Number(event.key) - 1].id);
      } else if ((event.key === "Backspace" || event.key === "Delete")) {
        event.preventDefault();
        deleteSelected();
      } else if (event.key === " " && ui.view === "edit") {
        event.preventDefault();
        startAudio();
        ui.loopSelected = !ui.loopSelected;
        setLabLoop(ui.loopSelected);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ready) return <div className="loading">loading…</div>;
  if (state.view === "present") return <Presentation />;
  return (
    <div className="squiggle-drums">
      <header className="topbar">
        <span className="topbar__title">squiggle · drums</span>
        <Button label="Present" onClick={() => (ui.view = "present")} title="The canvas alone, full window" />
        <Toolbar />
        <span className="spacer" />
        <HistoryStatus />
      </header>
      <main className="workspace">
        <div className="workspace__main">
          <div className="stage" ref={stageRef}>
            <Scene width={sceneWidth} />
          </div>
          <div
            className="resizer resizer--row"
            title="Drag to resize the voices dock"
            onPointerDown={(event) => {
              const start = view.dockHeight;
              dragWith(event, (_, dy) => (view.dockHeight = Math.max(DOCK_MIN, Math.round(start - dy))));
            }}
          />
          <div className="dock-slot" style={{ height: layout.dockHeight }}>
            <VoicesDock />
          </div>
        </div>
        <div
          className="resizer resizer--col"
          title="Drag to resize the properties panel"
          onPointerDown={(event) => {
            const start = view.panelWidth;
            dragWith(event, (dx) => (view.panelWidth = Math.min(PANEL_MAX, Math.max(PANEL_MIN, start - dx))));
          }}
        />
        <div className="panel-slot" style={{ width: layout.panelWidth }}>
          <Panel />
        </div>
      </main>
    </div>
  );
}
