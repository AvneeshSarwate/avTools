// squiggle-drums' presentation: the canvas alone with text buttons in its
// corners (the add-stroke flow and the tools on the left). Its own page and
// the composite both render this.
import { useEffect } from "react";
import { useSnapshot } from "valtio";
import { presetLayout, PresetRow, type PresetsProps } from "../../shared/PresetRow";
import type { EmbeddableSketch, PresentProps } from "../../shared/embed";
import { canFullscreen, toggleFullscreen, useFullscreen, useViewport } from "../../shared/fullscreen";
import { cancel, done, donePlacing, live, redo, setTool } from "./flow";
import { ASPECT, type Preset } from "./model";
import { audioReady, setLabLoop, startAudio, stopAll } from "./player";
import { drawPreset, drawSceneThumbnail, resetSceneInput, Scene, sceneRender, squiggleInput, type SquiggleAction } from "./Scene";
import { doc, loadDoc, project, ui, type Tool } from "./store";
import "./style.css";

export const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: "select", label: "select", hint: "drag squiggles and play lines" },
  { id: "draw", label: "draw", hint: "draw play lines: pass near a squiggle's centre to play it, loop the line for a rest" },
  { id: "play", label: "play", hint: "tap a play line to loop it, tap again to stop it; tap a squiggle to hear it once" },
];

/** The flow's buttons for its current step, or null when idle. Shared by both views (`name`: the action as a take records it). */
export function flowButtons(step: string): { label: string; name: SquiggleAction; action: () => void }[] | null {
  switch (step) {
    case "placing":
      return [{ label: "done placing", name: "donePlacing", action: donePlacing }, { label: "cancel", name: "cancel", action: cancel }];
    case "drawing":
      return [{ label: "cancel", name: "cancel", action: cancel }];
    case "review":
      return [{ label: "redo", name: "redo", action: redo }, { label: "done", name: "done", action: done }, { label: "cancel", name: "cancel", action: cancel }];
    default:
      return null;
  }
}

/** A button's action, through the input channel (so a take records it). */
const act = (name: SquiggleAction, tool?: Tool) => squiggleInput(tool ? { type: "action", name, tool } : { type: "action", name });

export const FLOW_HINT: Record<string, string> = {
  placing: "drag the guide into place",
  drawing: "draw one stroke over the guide",
  review: "redo, or done to keep it",
};

const pressPreset = (slot: number) => squiggleInput({ type: "preset", slot });

/** The row of presets: under the presentation, or wherever a page that embeds the sketch puts it. */
export function Presets({ layout }: PresetsProps) {
  const { presets, line } = useSnapshot(doc);
  return <PresetRow presets={presets as readonly (Preset | null)[]} draw={drawPreset} look={JSON.stringify(line)} layout={layout} onPress={pressPreset} />;
}

/**
 * The default view: the canvas, as large as the window allows, with text
 * buttons in its corners and the row of presets under it. Always landscape: a portrait window turns the
 * whole view 90°.
 */
export function Presentation({ embedded = false, presets = true }: PresentProps) {
  const state = useSnapshot(ui);
  const viewport = useViewport();
  const fullscreen = useFullscreen();
  const rotated = viewport.h > viewport.w;
  const boxW = rotated ? viewport.h : viewport.w;
  const boxH = rotated ? viewport.w : viewport.h;
  const layout = presetLayout(boxW, boxH, ASPECT, presets);
  useEffect(() => {
    if (!embedded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!sceneRender.shown || ui.flow.step !== "idle" || !ui.selected || event.defaultPrevented) return;
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      act("deleteSelected");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [embedded]);


  const flow = flowButtons(state.flow.step);
  return (
    <div className={`present present--scenes${rotated ? " is-rotated" : ""}`} style={{ gap: layout.gap, ...(rotated ? { width: boxW, height: boxH } : null) }}>
      <div className="present__canvas">
        <Scene width={layout.width} rotated={rotated} />
        <div className="present__controls" style={{ top: 10, left: 12 }}>
          {flow ? (
            <>
              {flow.map((b) => <button key={b.label} className="present__button is-strong" onClick={() => act(b.name)}>{b.label}</button>)}
              <span className="present__hint">{FLOW_HINT[state.flow.step]}</span>
            </>
          ) : (
            <>
              <button className="present__button is-strong" onClick={() => act("addStroke")}>add stroke</button>
              <span className="present__sep" />
              {TOOLS.map((t) => (
                <button key={t.id} className={`present__button${state.tool === t.id ? " is-active" : ""}`} onClick={() => act("setTool", t.id)}>{t.label}</button>
              ))}
              <button className="present__button" onClick={() => act("stopAll")}>stop</button>
              {state.selected ? <button className="present__button" onClick={() => act("deleteSelected")}>delete {state.selected.kind === "line" ? "line" : "squiggle"}</button> : null}
            </>
          )}
        </div>
        {embedded ? null : (
          <div className="present__controls" style={{ top: 10, right: 12 }}>
            {canFullscreen ? (
              <button className="present__button" onClick={() => void toggleFullscreen()}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
            ) : null}
            <button className="present__button" onClick={() => (ui.view = "edit")}>edit</button>
          </div>
        )}
      </div>
      {presets ? <Presets layout={layout} /> : null}
    </div>
  );
}

export const squiggleDrumsSketch: EmbeddableSketch = {
  slug: "squiggle-drums",
  title: "squiggle · drums",
  rotates: true,
  async load(data) {
    ui.view = "present";
    if (data === undefined) await loadDoc();
    else project.openCopy(data as Parameters<typeof project.openCopy>[0]);
  },
  Present: Presentation,
  Presets,
  drawThumbnail: drawSceneThumbnail,
  setShown: (shown) => void (sceneRender.shown = shown),
  aspect: ASPECT,
  allOff() {
    setLabLoop(false);
    stopAll();
    resetSceneInput();
    cancel();
    live.line = null;
    ui.selected = null;
  },
  startState: () => ({ tool: ui.tool }),
  applyStartState(state) {
    const tool = (state as { tool?: Tool } | null)?.tool;
    if (tool && TOOLS.some((t) => t.id === tool)) setTool(tool);
  },
  readProject: () => project.read(),
  async audioReady() {
    startAudio();
    await audioReady();
  },
};
