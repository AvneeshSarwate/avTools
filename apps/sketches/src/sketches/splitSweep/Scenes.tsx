// The row of scene slots under the presentation. A scene is what is being
// played: which regions sound and where each one's sweep line is. Pressing a
// slot moves the grid from how it is now to its scene; a double tap saves how
// it is now there (input.ts, so takes record both).
import { memo, useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { logisticSigmoid } from "../../shared/logisticSigmoid";
import { drawGrid } from "./Grid";
import { gridInput } from "./input";
import { ASPECT, SCENE_SLOTS, type Region, type Scene } from "./model";
import { doc } from "./store";

const OFF = { level: 0, mix: 0, line: 0 };

// Sizes as fractions of the grid's width: the row is two thirds of it, one
// line of slots in the grid's own shape.
const ROW = 2 / 3;
const GAP = 0.006;
const SLOT = (ROW - (SCENE_SLOTS - 1) * GAP) / SCENE_SLOTS;

/** The widest grid that fits in a box with the row (and a gap on either side of it) underneath. */
export const gridWidthWithScenes = (boxW: number, boxH: number) => Math.min(boxW, boxH / ((1 + SLOT) / ASPECT + 2 * GAP));

const Slot = memo(function Slot({ index, width }: { index: number; width: number }) {
  // Redrawn when the scene or the layout and colours under it change.
  const state = useSnapshot(doc);
  const scene = state.scenes[index] as Scene | null;
  const canvas = useRef<HTMLCanvasElement>(null);
  const height = width / ASPECT;
  useEffect(() => {
    if (!canvas.current || !scene) return;
    const scale = Math.max(2, window.devicePixelRatio || 1);
    canvas.current.width = Math.round(width * scale);
    canvas.current.height = Math.round(height * scale);
    const regions = new Map((state.regions as readonly Region[]).map((region) => [region.id, region]));
    drawGrid(canvas.current.getContext("2d")!, canvas.current.width, canvas.current.height, (id) => {
      const phase = scene.on[id];
      return phase === undefined ? OFF : { level: 1, line: 1, mix: logisticSigmoid(phase, regions.get(id)?.sharpness ?? 0) };
    });
  }, [scene, state.regions, state.lineWidth, state.cornerRadius, width, height]);
  const press = () => gridInput({ type: "scene", slot: index });
  return (
    <button
      className={`scene${scene ? "" : " is-blank"}`}
      style={{ width, height }}
      aria-label={`Scene ${index + 1}${scene ? "" : " (blank)"}`}
      title={scene ? "Press: move to this scene. Double tap: save the current state here" : "Double tap: save the current state here"}
      onPointerDown={(event) => {
        if (event.button === 0) press();
      }}
      onClick={(event) => {
        // From the keyboard (a pointer has already pressed).
        if (event.detail === 0) press();
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {scene ? <canvas ref={canvas} data-take-copy="" style={{ width, height }} /> : null}
    </button>
  );
});

export function SceneRow({ gridWidth }: { gridWidth: number }) {
  return (
    <div className="scenes" style={{ gap: gridWidth * GAP, marginTop: gridWidth * GAP }}>
      {Array.from({ length: SCENE_SLOTS }, (_, i) => <Slot key={i} index={i} width={gridWidth * SLOT} />)}
    </div>
  );
}
