// A sketch's presentation as a piece other pages can mount (the composite):
// how to load it and the component that shows it. Each sketch exports one
// from its present module; its own page renders the same component, so a page
// that embeds it follows the sketch as it changes.
import type { ComponentType } from "react";

export interface PresentProps {
  /**
   * Shown inside another page: no fullscreen or edit buttons of its own (the
   * host has them), and nothing in the top-right corner (the host's).
   */
  embedded?: boolean;
}

export interface EmbeddableSketch {
  slug: string;
  title: string;
  /** Its presentation turns itself 90° on a portrait window (a landscape-only canvas). */
  rotates: boolean;
  /** Load the project and put the sketch in its presentation state. Call once. */
  load(): Promise<void>;
  Present: ComponentType<PresentProps>;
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
}
