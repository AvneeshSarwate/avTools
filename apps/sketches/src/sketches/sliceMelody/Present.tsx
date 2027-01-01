// slice-melody's presentation: the canvas on black over its presets, played
// by touch. Its own page and the composite both render this. (The sketch keeps
// its own copies of shared code, so this fullscreen helper is its own too.)
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { presetLayout, PresetRow, type PresetsProps } from "../../shared/PresetRow";
import type { EmbeddableSketch, PresentProps } from "../../shared/embed";
import { drawPreset } from "./draw";
import { engine } from "./engine";
import { drawSliceThumbnail, SliceCanvas, sliceCanvasReady, sliceRender } from "./SliceCanvas";
import { resetPresetPresses, sliceInput } from "./input";
import type { Preset } from "./model";
import { doc, loadDoc, project, ui } from "./store";
import "./present.css";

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
export function useBoxSize<T extends HTMLElement>() {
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

/** The canvas's shape on a landscape window: the other sketches', so switching between them in the composite keeps it in place. */
const ASPECT = 16 / 9;

const pressPreset = (slot: number) => sliceInput({ type: "preset", slot });

/** The row of presets: under the presentation, or wherever a page that embeds the sketch puts it. */
export function Presets({ layout }: PresetsProps) {
  const { presets } = useSnapshot(doc);
  return <PresetRow presets={presets as readonly (Preset | null)[]} draw={drawPreset} layout={layout} onPress={pressPreset} />;
}

/** The default view: the canvas on black, played by touch, over the row of presets. An upright window (this sketch doesn't turn) it fills. */
export function Presentation({ embedded = false, presets = true }: PresentProps) {
  const [ref, size] = useBoxSize<HTMLDivElement>();
  const fullscreen = useFullscreen();
  const { queued: { mode } } = useSnapshot(doc);
  const layout = presetLayout(size.width, size.height, size.width < size.height ? null : ASPECT, presets);
  return (
    <div className={`slice-present${embedded ? " is-embedded" : ""}`} ref={ref} style={{ gap: layout.gap }}>
      {size.width > 0 ? (
        <>
          <div className="slice-present__canvas">
            <SliceCanvas width={layout.width} height={layout.height} />
            <div className="slice-present__controls">
              <button className="slice-present__button" onClick={() => sliceInput({ type: "cycleQueuedMode" })} title="What touches waiting in the queue sound (Q)">queued: {mode}</button>
              {embedded ? null : (
                <>
                  {canFullscreen ? (
                    <button className="slice-present__button" onClick={() => void toggleFullscreen()}>{fullscreen ? "exit fullscreen" : "fullscreen"}</button>
                  ) : null}
                  <button className="slice-present__button" onClick={() => (ui.mode = "edit")}>edit</button>
                </>
              )}
            </div>
          </div>
          {presets ? <Presets layout={layout} /> : null}
        </>
      ) : null}
    </div>
  );
}

export const sliceMelodySketch: EmbeddableSketch = {
  slug: "slice-melody",
  title: "slice · melody",
  rotates: false,
  async load(data) {
    ui.mode = "present";
    engine.warm();
    if (data === undefined) await loadDoc();
    else project.openCopy(data as Parameters<typeof project.openCopy>[0]);
  },
  Present: Presentation,
  Presets,
  drawThumbnail: (g, width, height) => drawSliceThumbnail(g, width, height),
  setShown: (shown) => void (sliceRender.shown = shown),
  aspect: ASPECT,
  allOff() {
    resetPresetPresses();
    engine.panic();
  },
  startState: () => null,
  applyStartState: () => {},
  readProject: () => project.read(),
  async audioReady() {
    engine.start();
    await engine.ready();
    await sliceCanvasReady();
  },
};
