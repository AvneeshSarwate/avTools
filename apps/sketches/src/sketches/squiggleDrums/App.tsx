import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Button } from "../../shared/controls/controls";
import { ProjectControls } from "../../shared/ProjectControls";
import { addStroke, cancel, clearSelection, done, donePlacing, redo, setTool } from "./flow";
import { ASPECT } from "./model";
import { Panel } from "./Panel";
import { setLabLoop, startAudio, stopAll } from "./player";
import { Scene } from "./Scene";
import { VoicesDock } from "./VoicesDock";
import { deleteSelected, DOCK_MIN, history, loadDoc, PANEL_MAX, PANEL_MIN, project, rememberDevView, ui, view, type Tool } from "./store";

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: "select", label: "select", hint: "drag squiggles and play lines" },
  { id: "draw", label: "draw", hint: "draw play lines: pass near a squiggle's centre to play it, loop the line for a rest" },
  { id: "play", label: "play", hint: "tap a play line to loop it, tap again to stop it; tap a squiggle to hear it once" },
];

/** The flow's buttons for its current step, or null when idle. Shared by both views. */
function flowButtons(step: string): { label: string; action: () => void }[] | null {
  switch (step) {
    case "placing":
      return [{ label: "done placing", action: donePlacing }, { label: "cancel", action: cancel }];
    case "drawing":
      return [{ label: "cancel", action: cancel }];
    case "review":
      return [{ label: "redo", action: redo }, { label: "done", action: done }, { label: "cancel", action: cancel }];
    default:
      return null;
  }
}

const FLOW_HINT: Record<string, string> = {
  placing: "drag the guide into place",
  drawing: "draw one stroke over the guide",
  review: "redo, or done to keep it",
};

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

// --- fullscreen (as split-sweep) ---------------------------------------------------
type WebkitDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
type LockableOrientation = ScreenOrientation & { lock?: (orientation: string) => Promise<void> };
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
    await (screen.orientation as LockableOrientation | undefined)?.lock?.("landscape");
  } catch {
    // No lock or no fullscreen here: the view still turns itself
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

/**
 * The default view: the canvas alone, as large as the window allows, with
 * text buttons in its corners. Always landscape: a portrait window turns the
 * whole view 90°.
 */
function Presentation() {
  const state = useSnapshot(ui);
  const [viewport, setViewport] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);
  const fullscreen = useFullscreen();
  const rotated = viewport.h > viewport.w;
  const boxW = rotated ? viewport.h : viewport.w;
  const boxH = rotated ? viewport.w : viewport.h;
  const width = Math.max(200, Math.floor(Math.min(boxW, boxH * ASPECT)));
  const flow = flowButtons(state.flow.step);
  return (
    <div className={`present${rotated ? " is-rotated" : ""}`} style={rotated ? { width: boxW, height: boxH } : undefined}>
      <div className="present__canvas">
        <Scene width={width} rotated={rotated} />
        <div className="present__controls" style={{ top: 10, left: 12 }}>
          {flow ? (
            <>
              {flow.map((b) => <button key={b.label} className="present__button is-strong" onClick={b.action}>{b.label}</button>)}
              <span className="present__hint">{FLOW_HINT[state.flow.step]}</span>
            </>
          ) : (
            <>
              <button className="present__button is-strong" onClick={addStroke}>add stroke</button>
              <span className="present__sep" />
              {TOOLS.map((t) => (
                <button key={t.id} className={`present__button${state.tool === t.id ? " is-active" : ""}`} onClick={() => setTool(t.id)}>{t.label}</button>
              ))}
              <button className="present__button" onClick={stopAll}>stop</button>
              {state.selected ? <button className="present__button" onClick={deleteSelected}>delete {state.selected.kind === "line" ? "line" : "squiggle"}</button> : null}
            </>
          )}
        </div>
        <div className="present__controls" style={{ top: 10, right: 12 }}>
          {canFullscreen ? (
            <button className="present__button" onClick={() => void toggleFullscreen()}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
          ) : null}
          <button className="present__button" onClick={() => (ui.view = "edit")}>edit</button>
        </div>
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
