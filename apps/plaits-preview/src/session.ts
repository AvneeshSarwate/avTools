// Session-grid selection (view state: not saved, not undone), after Ableton
// Live's Session View:
//   - the selection is one rectangular area of slots (click, Shift-click from
//     the anchor, or drag out from an empty slot); there is no picking of
//     scattered slots;
//   - one selected clip is focused: the piano roll edits it and shows the
//     other selected clips behind it, in column-major order (selectedClips);
//   - selecting slots in a column focuses that column's instance (its patch
//     in the editor, live input).
import { proxy } from "valtio";
import { type Clip, doc, type Instance, type PreviewDoc } from "./model";

export interface Cell {
  col: number;
  row: number;
}

/** Inclusive slot area. */
export interface Area {
  c0: number;
  r0: number;
  c1: number;
  r1: number;
}

export const session = proxy({
  /** The corner Shift-click and Shift-arrows extend from. */
  anchor: null as Cell | null,
  area: null as Area | null,
  /** The clip the piano roll edits (inside the area, or the last one focused). */
  focusedClip: null as string | null,
});

export const areaOf = (a: Cell, b: Cell): Area => ({
  c0: Math.min(a.col, b.col),
  r0: Math.min(a.row, b.row),
  c1: Math.max(a.col, b.col),
  r1: Math.max(a.row, b.row),
});

export const inArea = (area: Area | null, col: number, row: number) =>
  !!area && col >= area.c0 && col <= area.c1 && row >= area.r0 && row <= area.r1;

export interface SelectedClip {
  col: number;
  row: number;
  instance: Instance;
  clip: Clip;
}

/** The clips in the selected area, column by column, top to bottom. */
export function selectedClips(d: Pick<PreviewDoc, "instances"> = doc, area: Area | null = session.area): SelectedClip[] {
  const out: SelectedClip[] = [];
  if (!area) return out;
  for (let col = area.c0; col <= area.c1 && col < d.instances.length; col += 1) {
    const instance = d.instances[col];
    for (let row = area.r0; row <= area.r1 && row < instance.clips.length; row += 1) {
      const clip = instance.clips[row];
      if (clip) out.push({ col, row, instance, clip });
    }
  }
  return out;
}

const clamp = (cell: Cell): Cell => ({
  col: Math.max(0, Math.min(doc.instances.length - 1, cell.col)),
  row: Math.max(0, Math.min(doc.scenes.length - 1, cell.row)),
});

/** Select an area (anchor stays where the gesture began) and pick the focused clip. */
const sameCell = (a: Cell | null, b: Cell) => !!a && a.col === b.col && a.row === b.row;
const sameArea = (a: Area | null, b: Area) => !!a && a.c0 === b.c0 && a.r0 === b.r0 && a.c1 === b.c1 && a.r1 === b.r1;

/**
 * Select an area (anchor stays where the gesture began) and pick the focused
 * clip. Writes only what changes: drags call this on every pointer move.
 */
export function selectArea(anchor: Cell, to: Cell, focusAt?: Cell) {
  const a = clamp(anchor);
  const b = clamp(to);
  const area = areaOf(a, b);
  if (!sameCell(session.anchor, a)) session.anchor = a;
  if (!sameArea(session.area, area)) session.area = area;
  const clips = selectedClips();
  const at = focusAt ? doc.instances[focusAt.col]?.clips[focusAt.row] : null;
  const focused = at ? at.id
    : clips.some((entry) => entry.clip.id === session.focusedClip) ? session.focusedClip : clips[0]?.clip.id ?? null;
  if (session.focusedClip !== focused) session.focusedClip = focused;
  const instance = doc.instances[focusAt?.col ?? b.col];
  if (instance && doc.focused !== instance.id) doc.focused = instance.id;
}

export const selectCell = (cell: Cell) => selectArea(cell, cell, cell);

/** Focus a clip in the roll (from the roll's background notes or bars); the area stays. */
export function focusClip(clipId: string) {
  for (let col = 0; col < doc.instances.length; col += 1) {
    const row = doc.instances[col].clips.findIndex((clip) => clip?.id === clipId);
    if (row < 0) continue;
    if (session.focusedClip !== clipId) session.focusedClip = clipId;
    if (doc.focused !== doc.instances[col].id) doc.focused = doc.instances[col].id;
    if (!inArea(session.area, col, row)) selectCell({ col, row });
    return;
  }
}

/** Keep the selection inside the grid after the document changed (delete, undo, load). */
export function pruneSelection() {
  if (session.area) {
    const maxCol = doc.instances.length - 1;
    const maxRow = doc.scenes.length - 1;
    const area = session.area;
    if (area.c0 > maxCol || area.r0 > maxRow) {
      session.area = null;
      session.anchor = null;
    } else if (area.c1 > maxCol || area.r1 > maxRow) {
      session.area = { ...area, c1: Math.min(area.c1, maxCol), r1: Math.min(area.r1, maxRow) };
      if (session.anchor) session.anchor = clamp(session.anchor);
    }
  }
  if (session.focusedClip && !doc.instances.some((i) => i.clips.some((clip) => clip?.id === session.focusedClip))) {
    session.focusedClip = selectedClips()[0]?.clip.id ?? null;
  }
}
