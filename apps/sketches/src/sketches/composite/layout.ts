// Where the sketches shown go in the window: one fills it, several share it as
// panes. To try another arrangement, change `paneLayout`: it only says boxes,
// and every sketch lays itself out in the one it gets.
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PaneLayout {
  /** One per sketch, in order. */
  panes: Box[];
  /** Where every sketch's presets go together, out of their panes (Presets.tsx); null: each row is under its sketch. */
  presets: Box | null;
}

/** Between panes, in CSS pixels. */
const GAP = 8;
// A pane's height over its width. Always landscape, so no sketch turns itself in one.
/** A 16:9 picture. */
const PICTURE = 9 / 16;
/** With its row of presets under it (presetLayout in shared/PresetRow.tsx: 0.618). */
const PICTURE_AND_PRESETS = 0.62;

/**
 * Boxes for `count` sketches in a w × h window. Panes are in the grid that
 * makes them largest; if it has a cell to spare, that is the one in the
 * switcher's corner. Three or more put their presets together in that cell, if
 * the pictures are then no smaller than with the presets under them.
 */
export function paneLayout(count: number, w: number, h: number, corner: { left: boolean; bottom: boolean }): PaneLayout {
  if (count <= 1) return { panes: [{ x: 0, y: 0, w, h }], presets: null };
  const grid = (cols: number, shape: number) => {
    const rows = Math.ceil(count / cols);
    const cellW = (w - GAP * (cols - 1)) / cols;
    const cellH = (h - GAP * (rows - 1)) / rows;
    return { cols, rows, cellW, cellH, shape, paneW: Math.floor(Math.min(cellW, cellH / shape)) };
  };
  const grids = Array.from({ length: count }, (_, i) => i + 1);
  const together = count > 2 ? grids.map((cols) => grid(cols, PICTURE)).filter((g) => g.cols * g.rows > count) : [];
  // The first of the largest.
  const best = [...together, ...grids.map((cols) => grid(cols, PICTURE_AND_PRESETS))].reduce((a, b) => (b.paneW > a.paneW ? b : a));
  const { cols, rows, cellW, cellH, paneW } = best;
  const paneH = Math.ceil(paneW * best.shape);
  const at = (cell: number, boxW: number, boxH: number): Box => ({
    x: Math.round((cell % cols) * (cellW + GAP) + (cellW - boxW) / 2),
    y: Math.round(Math.floor(cell / cols) * (cellH + GAP) + (cellH - boxH) / 2),
    w: Math.floor(boxW),
    h: Math.floor(boxH),
  });
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  const spare = (corner.bottom ? rows - 1 : 0) * cols + (corner.left ? 0 : cols - 1);
  if (cells.length > count) cells.splice(spare, 1);
  return {
    panes: cells.slice(0, count).map((cell) => at(cell, paneW, paneH)),
    presets: best.shape === PICTURE ? at(spare, cellW, cellH) : null,
  };
}
