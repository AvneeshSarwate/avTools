// A sketch's presentation as a piece other pages can mount (the composite):
// how to load it and the component that shows it. Each sketch exports one
// from its present module; its own page renders the same component, so a page
// that embeds it follows the sketch as it changes.
import type { ComponentType } from "react";
import type { PresetsProps } from "./PresetRow";

export interface PresentProps {
  /**
   * Shown inside another page: no fullscreen or edit buttons of its own (the
   * host has them), and nothing in the top-right corner (the host's).
   */
  embedded?: boolean;
  /** Its row of presets under it (the default); false when the host puts `Presets` somewhere else. */
  presets?: boolean;
}

export interface EmbeddableSketch {
  slug: string;
  title: string;
  /** Its presentation turns itself 90° on a portrait window (a landscape-only canvas). */
  rotates: boolean;
  /**
   * Put the sketch in its presentation state and open its project: the saved
   * one, or `project` (a take's copy, never saved) when given. Call once.
   */
  load(project?: unknown): Promise<void>;
  Present: ComponentType<PresentProps>;
  /** Its row of presets by itself, the same one `Present` has under it: sized by `layout` (presetRowLayout for a row alone). */
  Presets: ComponentType<PresetsProps>;
  /**
   * Draw the sketch as it is now into `g` (width × height device pixels, the
   * whole area), at that size: redrawn as vectors, not scaled down from its
   * canvas, so a thumbnail is sharp and costs one small redraw. Lines keep at
   * least a pixel; text that would be too small is left out.
   */
  drawThumbnail(g: CanvasRenderingContext2D, width: number, height: number, time: number): void;
  /**
   * Whether its presentation is on screen. While hidden it skips redrawing its
   * own canvas; sound, timing and state go on as usual. Shown by default.
   */
  setShown(shown: boolean): void;
  /**
   * Width / height of its picture, or null when it fills whatever box it is
   * given. A render letterboxes drawThumbnail into a box of this shape.
   */
  aspect: number | null;
  /**
   * All off: every sound stops and the interaction state resets (tools,
   * gestures, half-made strokes), the project as it is. Where a take starts.
   */
  allOff(): void;
  /** State a take starts from besides the project (a tool), JSON-able; and setting it back. */
  startState(): unknown;
  applyStartState(state: unknown): void;
  /** Its project's data now (what the project file holds). */
  readProject(): unknown;
  /** Start its audio and resolve once every engine it will need has loaded (a render waits for this). */
  audioReady(): Promise<void>;
}
