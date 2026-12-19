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
}
