// The row of preset slots of a presentation, each a picture of its preset:
// under the sketch's picture, or wherever a page that embeds the sketch puts it.
// Press: load it. Double tap: save the current state there (presets.ts).
import { memo, useEffect, useRef } from "react";
import { PRESET_SLOTS } from "./presets";
import "./presetRow.css";

/** The gaps, as a fraction of the picture's width. */
const GAP = 0.006;
/** The row's width, as a fraction of the picture's. */
const ROW = 2 / 3;

/** A slot's width, as a fraction of the picture's, in a row that is `row` of it. */
const slotIn = (row: number) => (row - (PRESET_SLOTS - 1) * GAP) / PRESET_SLOTS;

export interface PresetLayout {
  /** The sketch's picture (for a row somewhere else, the one it would fit under). */
  width: number;
  height: number;
  slot: { width: number; height: number };
  gap: number;
}

/**
 * The largest picture that fits in a box with the row (and a gap on either side
 * of it) underneath. Slots are in the picture's own shape: `aspect`, or
 * whatever fills the box (null). The row is two thirds of the picture's width,
 * more on an upright one, where slots are small. Without `row` (it is
 * somewhere else) the picture has the whole box.
 */
export function presetLayout(boxW: number, boxH: number, aspect: number | null, row = true): PresetLayout {
  const slot = slotIn(boxW < boxH && aspect === null ? 0.96 : ROW);
  const [below, gaps] = row ? [slot, 2 * GAP] : [0, 0];
  const width = Math.floor(aspect === null ? boxW : Math.min(boxW, boxH / ((1 + below) / aspect + gaps)));
  const height = aspect === null ? Math.max(1, Math.floor((boxH - gaps * width) / (1 + below))) : Math.round(width / aspect);
  return { width, height, slot: { width: width * slot, height: height * slot }, gap: width * GAP };
}

/** The largest row alone that fits in a box. */
export function presetRowLayout(boxW: number, boxH: number, aspect: number): PresetLayout {
  const slot = slotIn(ROW);
  const width = Math.max(1, Math.min(boxW / ROW, (boxH * aspect) / slot));
  const height = width / aspect;
  return { width, height, slot: { width: width * slot, height: height * slot }, gap: width * GAP };
}

/** A sketch's own row of presets, as a component to put anywhere. */
export interface PresetsProps {
  layout: PresetLayout;
}

type Draw<P> = (g: CanvasRenderingContext2D, width: number, height: number, preset: P, layout: PresetLayout) => void;

interface SlotProps {
  index: number;
  /** A snapshot: a new object when the preset changes. */
  preset: unknown;
  draw: Draw<never>;
  /** Changes when the picture would for another reason. */
  look: string;
  layout: PresetLayout;
  onPress(slot: number): void;
}

const Slot = memo(function Slot({ index, preset, draw, look, layout, onPress }: SlotProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = layout.slot;
  useEffect(() => {
    if (!canvas.current || !preset) return;
    const scale = Math.max(2, window.devicePixelRatio || 1);
    canvas.current.width = Math.round(width * scale);
    canvas.current.height = Math.round(height * scale);
    draw(canvas.current.getContext("2d")!, canvas.current.width, canvas.current.height, preset as never, layout);
  }, [preset, draw, look, width, height]);
  return (
    <button
      className={`preset${preset ? "" : " is-blank"}`}
      style={{ width, height }}
      aria-label={`Preset ${index + 1}${preset ? "" : " (blank)"}`}
      title={preset ? "Press: load this preset. Double tap: save the current state here" : "Double tap: save the current state here"}
      onPointerDown={(event) => {
        if (event.button === 0) onPress(index);
      }}
      onClick={(event) => {
        // From the keyboard (a pointer has already pressed).
        if (event.detail === 0) onPress(index);
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {preset ? <canvas ref={canvas} data-take-copy="" style={{ width, height }} /> : null}
    </button>
  );
});

/** `draw` and `onPress` should be stable (module functions). */
export function PresetRow<P>({ presets, draw, look = "", layout, onPress }: {
  presets: readonly (P | null)[];
  draw: Draw<P>;
  look?: string;
  layout: PresetLayout;
  onPress(slot: number): void;
}) {
  return (
    <div className="presets" style={{ gap: layout.gap }}>
      {Array.from({ length: PRESET_SLOTS }, (_, i) => (
        <Slot key={i} index={i} preset={presets[i] ?? null} draw={draw as Draw<never>} look={look} layout={layout} onPress={onPress} />
      ))}
    </div>
  );
}
