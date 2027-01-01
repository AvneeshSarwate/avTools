// split-sweep's presentation: the canvas, as large as the window allows,
// played by clicking, and the row of scenes under it (Scenes.tsx). Always landscape: on a portrait window (a phone
// held upright) the whole view is turned 90° to fill the screen sideways,
// since a page cannot lock the orientation (iOS never, Android only in
// fullscreen). Its own page and the composite both render this.
import { useSnapshot } from "valtio";
import type { EmbeddableSketch, PresentProps } from "../../shared/embed";
import { presetLayout } from "../../shared/PresetRow";
import { canFullscreen, toggleFullscreen, useFullscreen, useViewport } from "../../shared/fullscreen";
import { engine } from "./engine";
import { drawGridThumbnail, Grid, gridRender } from "./Grid";
import { resetGridInput } from "./input";
import { ASPECT } from "./model";
import { SceneRow } from "./Scenes";
import { doc, loadDoc, project, ui } from "./store";

export function Presentation({ embedded = false, presets = true }: PresentProps) {
  const lineWidth = useSnapshot(doc).lineWidth;
  const viewport = useViewport();
  const fullscreen = useFullscreen();
  const rotated = viewport.h > viewport.w;
  // The landscape box the view lays out in (the window, sideways when rotated)
  const boxW = rotated ? viewport.h : viewport.w;
  const boxH = rotated ? viewport.w : viewport.h;
  // The grid leaves room for the scene row under it.
  const layout = presetLayout(Math.max(200, boxW), Math.max(130, boxH), ASPECT, presets);
  const width = layout.width;
  return (
    <div className={`present present--scenes${rotated ? " is-rotated" : ""}`} style={{ gap: layout.gap, ...(rotated ? { width: boxW, height: boxH } : null) }}>
      <div className="present__canvas">
        <Grid width={width} rotated={rotated} />
        {/* Inside the frame's corner, so the black text is always on a tile */}
        {embedded ? null : (
          <div className="present__controls" style={{ top: lineWidth * (width / ASPECT) + 8, right: lineWidth * (width / ASPECT) + 12 }}>
            {canFullscreen ? (
              <button className="present__button" onClick={() => void toggleFullscreen()}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
            ) : null}
            <button className="present__button" onClick={() => (ui.mode = "edit")}>edit</button>
          </div>
        )}
      </div>
      {presets ? <SceneRow layout={layout} /> : null}
    </div>
  );
}

export const splitSweepSketch: EmbeddableSketch = {
  slug: "split-sweep",
  title: "split · sweep",
  rotates: true,
  async load(data) {
    ui.mode = "present";
    if (data === undefined) await loadDoc();
    else project.openCopy(data as Parameters<typeof project.openCopy>[0]);
  },
  Present: Presentation,
  Presets: SceneRow,
  drawThumbnail: (g, width, height) => drawGridThumbnail(g, width, height),
  setShown: (shown) => void (gridRender.shown = shown),
  aspect: ASPECT,
  allOff() {
    resetGridInput();
    engine.panic();
  },
  startState: () => null,
  applyStartState: () => {},
  readProject: () => project.read(),
  async audioReady() {
    engine.start();
    await engine.ready();
  },
};
