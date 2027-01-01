// Every shown sketch's presets together, in a box of their own (layout.ts): a
// row each (the sketch's own `Presets`), in the order of the panes, on the side
// of the box away from the switcher, which shares it.
import type { Ref } from "react";
import type { EmbeddableSketch } from "../../shared/embed";
import { presetRowLayout } from "../../shared/PresetRow";
import type { Box } from "./layout";
import type { CompositePanels } from "./settings";

const ASPECT = 16 / 9;
/** In CSS pixels: around the rows, and a row's name. */
const MARGIN = 12;
const NAME = 20;
/** The switcher's thumbnails, and what each of its panels adds. */
const SWITCHER = 150;
const PANEL: Record<keyof CompositePanels, number> = { controls: 30, tempo: 106 };

export function PresetRows({ ref, sketches, box, panels, bottom }: {
  ref: Ref<HTMLDivElement>;
  sketches: EmbeddableSketch[];
  box: Box;
  panels: CompositePanels;
  /** The switcher is at the bottom. */
  bottom: boolean;
}) {
  const switcher = SWITCHER + (panels.controls ? PANEL.controls : 0) + (panels.tempo ? PANEL.tempo : 0);
  const rowH = (box.h - switcher) / sketches.length - MARGIN - NAME;
  return (
    <div ref={ref} className={`composite__presets${bottom ? " is-top" : ""}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h, gap: MARGIN, padding: MARGIN }}>
      {sketches.map(({ slug, title, aspect, Presets }) => (
        <div key={slug} className="composite__preset-row">
          <span style={{ height: NAME }}>{title}</span>
          <Presets layout={presetRowLayout(box.w - 2 * MARGIN, rowH, aspect ?? ASPECT)} />
        </div>
      ))}
    </div>
  );
}
