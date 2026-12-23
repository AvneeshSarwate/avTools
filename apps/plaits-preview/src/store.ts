// Every edit of the project document goes through these actions, each one
// undoable step on one page-wide history: patches (editor knobs, matrix,
// presets), clips (notes from the roll, loop length, name; create, delete,
// copy, paste, duplicate, move), scenes (insert, delete, rename), instances
// (add, remove, rename, mute, solo), the tempo and launch quantization.
//
// Not undoable, as in Live: selection and focus, launching and stopping, and
// live state (audio, MIDI port, computer keys). A step does restore the focus
// it was made under, so undo shows the clip or patch it changed.
//
// The audio engine follows the document on its own (engine.ts diffs each
// instance's patch, and players read their clip each loop pass), so an undone
// edit reaches the synth the same way an edit does.
import { proxy } from "valtio";
import { EFFECTS } from "../../../packages/fx/catalog.js";
import { createHistory, type HistoryStatus } from "./history";
import {
  type ChainId,
  chainOf,
  type Clip,
  clipLabel,
  doc,
  type Effect,
  findEffect,
  freeShade,
  initPatch,
  type Instance,
  locateClip,
  MASTER,
  MAX_INSTANCES,
  newClip,
  newId,
  newInstance,
  newScene,
  type PreviewDoc,
  replaceDoc,
  type SynthKind,
  SYNTHS,
  TEMPO_PARAM,
  ui,
  withTempo,
} from "./model";
import { type Area, focusClip, pruneSelection } from "./session";
import type { PianoRollNote } from "./pianoRoll/types";

export const historyState = proxy<HistoryStatus>({ canUndo: false, canRedo: false });

// Restoring a step shows what it changed: its instance's tab, clip and patch
// (unless that instance is gone in the restored state).
const restore = (next: PreviewDoc, focusId: string | undefined) => {
  replaceDoc(next);
  pruneSelection();
  if (!focusId) return;
  if (find(doc, focusId)) doc.focused = focusId;
  else if (locateClip(doc, focusId)) focusClip(focusId);
};

export const history = createHistory<PreviewDoc>(doc, restore, (status) => {
  historyState.canUndo = status.canUndo;
  historyState.canRedo = status.canRedo;
  historyState.undoLabel = status.undoLabel;
  historyState.redoLabel = status.redoLabel;
  historyState.label = status.label;
});

export const undo = () => history.undo();
export const redo = () => history.redo();

const find = (d: PreviewDoc, id: string): Instance | undefined => d.instances.find((instance) => instance.id === id);
const nameOf = (id: string) => find(doc, id)?.name ?? "instance";

// ---------------------------------------------------------------- focus (not undoable)

export function focus(id: string) {
  if (find(doc, id)) doc.focused = id;
}

// ---------------------------------------------------------------- transport

export function setTempo(value: number) {
  history.commit("tempo", (d) => {
    d.tempo = value;
    for (const instance of d.instances) {
      if (TEMPO_PARAM[instance.synth] !== null) instance.values = withTempo(instance.synth, instance.values, value);
    }
  }, { coalesce: "tempo" });
}

// ---------------------------------------------------------------- instances

export function addInstance(synth: SynthKind = "plaits") {
  if (doc.instances.length >= MAX_INSTANCES) return;
  const instance = newInstance(doc.instances, doc.tempo, doc.scenes.length, synth);
  history.commit(`add ${instance.name}`, (d) => {
    d.instances.push(instance);
    d.focused = instance.id;
  }, { focus: instance.id });
}

export function removeInstance(id: string) {
  if (doc.instances.length <= 1) return;
  history.commit(`remove ${nameOf(id)}`, (d) => {
    const index = d.instances.findIndex((instance) => instance.id === id);
    if (index < 0) return;
    d.instances.splice(index, 1);
    if (d.focused === id) d.focused = d.instances[Math.max(0, index - 1)].id;
  }, { focus: id });
}

export function renameInstance(id: string, name: string) {
  history.commit("rename", (d) => {
    const instance = find(d, id);
    if (instance) instance.name = name;
  }, { focus: id });
}

export function setMute(id: string, on: boolean) {
  history.commit(`${on ? "mute" : "unmute"} ${nameOf(id)}`, (d) => {
    const instance = find(d, id);
    if (instance) instance.mute = on;
  }, { focus: id });
}

export function setSolo(id: string, on: boolean) {
  history.commit(`${on ? "solo" : "unsolo"} ${nameOf(id)}`, (d) => {
    const instance = find(d, id);
    if (instance) instance.solo = on;
  }, { focus: id });
}

/**
 * Switch an instance's instrument. Its clips stay; the patch it had is kept
 * on the instance and comes back on switching back (else a fresh patch).
 */
export function setSynth(id: string, synth: SynthKind) {
  const instance = find(doc, id);
  if (!instance || instance.synth === synth) return;
  history.commit(`${nameOf(id)}: ${SYNTHS.find((s) => s.kind === synth)!.label}`, (d) => {
    const target = find(d, id);
    if (!target) return;
    const stash = { ...target.stash, [target.synth]: { values: target.values, patchName: target.patchName, preset: target.preset } };
    const restored = stash[synth] ?? initPatch(synth, d.tempo);
    delete stash[synth];
    target.synth = synth;
    target.values = withTempo(synth, { ...restored.values }, d.tempo);
    target.patchName = restored.patchName;
    target.preset = restored.preset;
    target.stash = stash;
  }, { focus: id });
}

// ---------------------------------------------------------------- patches

/** An edit in the patch editor; one editor gesture (a whole knob or matrix drag) is one step. */
export function editPatch(id: string, values: Record<string, number>, gesture: number) {
  history.commit(`${nameOf(id)}: edit patch`, (d) => {
    const instance = find(d, id);
    if (instance) instance.values = { ...values };
  }, { coalesce: `patch:${id}:${gesture}`, gesture: true, focus: id });
}

/** A whole patch from the editor (a preset, Init, an import); Six Sines passes its native preset. */
export function loadPreset(id: string, values: Record<string, number>, name?: string, preset?: string) {
  history.commit(`${nameOf(id)}: preset ${name ?? ""}`.trim(), (d) => {
    const instance = find(d, id);
    if (!instance) return;
    // The transport keeps its tempo across presets.
    instance.values = withTempo(instance.synth, { ...values }, d.tempo);
    instance.patchName = name;
    instance.preset = preset;
  }, { focus: id });
}

// ---------------------------------------------------------------- effects

const effectTitle = (kind: string) => EFFECTS.find((e) => e.kind === kind)?.title ?? kind;
const chainName = (chain: ChainId) => (chain === MASTER ? "Master" : nameOf(chain));
const focusOf = (chain: ChainId) => (chain === MASTER ? undefined : chain);

/** Change one effect; an effect no longer there is left alone. */
function commitEffect(id: string, what: string, mutate: (effect: Effect) => void, options: { coalesce?: string; gesture?: boolean } = {}) {
  const found = findEffect(doc, id);
  if (!found) return;
  history.commit(`${effectTitle(found.effect.kind)}: ${what}`, (d) => {
    const target = findEffect(d, id);
    if (target) mutate(target.effect);
  }, { ...options, focus: focusOf(found.chain) });
}

/** Adds an effect at the end of a chain and opens its editor. */
export function addEffect(chain: ChainId, kind: string) {
  const effect: Effect = { id: newId("f"), kind, values: {}, patchName: "Default" };
  history.commit(`${chainName(chain)}: add ${effectTitle(kind)}`, (d) => {
    const owner = chain === MASTER ? d : find(d, chain);
    if (owner) owner.fx = [...(owner.fx ?? []), effect];
  }, { focus: focusOf(chain) });
  ui.effect = effect.id;
}

export function removeEffect(id: string) {
  const found = findEffect(doc, id);
  if (!found) return;
  history.commit(`${chainName(found.chain)}: remove ${effectTitle(found.effect.kind)}`, (d) => {
    chainOf(d, found.chain).splice(found.index, 1);
  }, { focus: focusOf(found.chain) });
  if (ui.effect === id) ui.effect = null;
}

/** Moves an effect to a place in its chain or another's. */
export function moveEffect(id: string, chain: ChainId, index: number) {
  const found = findEffect(doc, id);
  if (!found || (found.chain === chain && (index === found.index || index === found.index + 1))) return;
  history.commit(`move ${effectTitle(found.effect.kind)}`, (d) => {
    const owner = chain === MASTER ? d : find(d, chain);
    if (!owner) return;
    const [effect] = chainOf(d, found.chain).splice(found.index, 1);
    const to = [...(owner.fx ?? [])];
    to.splice(found.chain === chain && found.index < index ? index - 1 : index, 0, JSON.parse(JSON.stringify(effect)) as Effect);
    owner.fx = to;
  }, { focus: focusOf(found.chain) });
}

export function setEffectOn(id: string, on: boolean) {
  commitEffect(id, on ? "on" : "off", (effect) => {
    if (on) delete effect.off;
    else effect.off = true;
  });
}

export function setEffectKey(id: string, instanceId: string | undefined) {
  commitEffect(id, "sidechain", (effect) => {
    // Effects with a sidechain have a switch for it, "external".
    const { external: _, ...values } = effect.values;
    if (instanceId) {
      effect.key = instanceId;
      effect.values = { ...values, external: 1 };
    } else {
      delete effect.key;
      effect.values = values;
    }
  });
}

/** An edit in an effect's editor; one gesture is one step. */
export function editEffect(id: string, patch: { values: Record<string, number>; data?: unknown }, gesture: number) {
  commitEffect(id, "edit", (effect) => {
    effect.values = patch.values;
    if (patch.data !== undefined) effect.data = patch.data;
  }, { coalesce: `fx:${id}:${gesture}`, gesture: true });
}

export function loadEffectPreset(id: string, patch: { name: string; values: Record<string, number>; data?: unknown }) {
  commitEffect(id, `preset ${patch.name}`, (effect) => {
    effect.values = patch.values;
    effect.patchName = patch.name;
    if (patch.data !== undefined) effect.data = patch.data;
  });
}

// ---------------------------------------------------------------- clips

const clipName = (clipId: string) => {
  const found = locateClip(doc, clipId);
  return found ? `${found.instance.name}: ${clipLabel(found.clip, found.row)}` : "clip";
};
const clipIn = (d: PreviewDoc, clipId: string) => locateClip(d, clipId)?.clip;

export function setNotes(clipId: string, notes: PianoRollNote[], label: string) {
  history.commit(`${clipName(clipId)}: ${label || "edit notes"}`, (d) => {
    const clip = clipIn(d, clipId);
    if (clip) clip.notes = notes;
  }, { focus: clipId });
}

export function setLoopLength(clipId: string, beats: number) {
  history.commit(`${clipName(clipId)}: loop length`, (d) => {
    const clip = clipIn(d, clipId);
    if (clip) clip.loopLength = beats;
  }, { coalesce: `loop:${clipId}`, focus: clipId });
}

export function renameClip(clipId: string, name: string) {
  history.commit(`rename ${clipName(clipId)}`, (d) => {
    const clip = clipIn(d, clipId);
    if (clip) clip.name = name;
  }, { focus: clipId });
}

/** A new empty clip in an empty slot (double-click). Returns its id. */
export function createClip(col: number, row: number): string | null {
  const instance = doc.instances[col];
  if (!instance || row < 0 || row >= doc.scenes.length || instance.clips[row]) return null;
  const clip = newClip(freeShade(instance.clips));
  history.commit(`${instance.name}: new clip`, (d) => {
    d.instances[col].clips[row] = clip;
  }, { focus: clip.id });
  return clip.id;
}

export function deleteClips(clipIds: readonly string[]) {
  if (!clipIds.length) return;
  history.commit(clipIds.length === 1 ? `delete ${clipName(clipIds[0])}` : `delete ${clipIds.length} clips`, (d) => {
    for (const instance of d.instances) {
      instance.clips = instance.clips.map((clip) => (clip && clipIds.includes(clip.id) ? null : clip));
    }
  });
}

/** Clips of an area by offset from its top-left corner, for copy, duplicate and move. */
export interface ClipBlock {
  cols: number;
  rows: number;
  cells: { dc: number; dr: number; clip: Clip }[];
}

export function blockOf(area: Area, d: PreviewDoc = doc): ClipBlock {
  const cells: ClipBlock["cells"] = [];
  for (let col = area.c0; col <= area.c1 && col < d.instances.length; col += 1) {
    for (let row = area.r0; row <= area.r1 && row < d.scenes.length; row += 1) {
      const clip = d.instances[col].clips[row];
      if (clip) cells.push({ dc: col - area.c0, dr: row - area.r0, clip: JSON.parse(JSON.stringify(clip)) as Clip });
    }
  }
  return { cols: area.c1 - area.c0 + 1, rows: area.r1 - area.r0 + 1, cells };
}

/** Grow the grid so `rows` exist (new scenes are empty in every column). */
function ensureRows(d: PreviewDoc, rows: number) {
  while (d.scenes.length < rows) {
    d.scenes.push(newScene());
    for (const instance of d.instances) instance.clips.push(null);
  }
}

/**
 * Write a block's clips with its top-left at (col, row): new ids, replacing
 * what is there, adding scenes below as needed; columns past the last
 * instance are dropped. A clip landing in another column takes a free shade.
 */
function writeBlock(d: PreviewDoc, block: ClipBlock, col: number, row: number, sameColumns: boolean): Area | null {
  const fits = block.cells.filter((cell) => col + cell.dc < d.instances.length && col + cell.dc >= 0 && row + cell.dr >= 0);
  if (!fits.length) return null;
  ensureRows(d, row + block.rows);
  for (const { dc, dr, clip } of fits) {
    const column = d.instances[col + dc].clips;
    const copy: Clip = { ...clip, id: newId("c"), notes: clip.notes.map((note) => ({ ...note })) };
    if (!sameColumns) copy.shade = freeShade(column, column[row + dr]?.id);
    column[row + dr] = copy;
  }
  return { c0: col, r0: row, c1: Math.min(d.instances.length - 1, col + block.cols - 1), r1: row + block.rows - 1 };
}

/** Paste a copied block at a slot (the selection's top-left); returns the pasted area. */
export function pasteBlock(block: ClipBlock, col: number, row: number, sourceCol: number): Area | null {
  let area: Area | null = null;
  history.commit(block.cells.length === 1 ? "paste clip" : `paste ${block.cells.length} clips`, (d) => {
    area = writeBlock(d, block, col, row, col === sourceCol);
  });
  return area;
}

/**
 * Duplicate an area: new scenes are inserted right below it and the copies go
 * there, so nothing is overwritten (other columns get empty slots there).
 */
export function duplicateArea(area: Area): Area | null {
  const block = blockOf(area);
  if (!block.cells.length) return null;
  let out: Area | null = null;
  history.commit(block.cells.length === 1 ? "duplicate clip" : `duplicate ${block.cells.length} clips`, (d) => {
    insertRows(d, area.r1 + 1, block.rows);
    out = writeBlock(d, block, area.c0, area.r1 + 1, true);
  });
  return out;
}

/** Move (or with `copy`, copy) an area's clips by an offset of columns and rows; returns the new area. */
export function moveArea(area: Area, dCol: number, dRow: number, copy: boolean): Area | null {
  if (dCol === 0 && dRow === 0) return null;
  const block = blockOf(area);
  if (!block.cells.length || area.c0 + dCol < 0 || area.r0 + dRow < 0) return null;
  let out: Area | null = null;
  history.commit(`${copy ? "copy" : "move"} ${block.cells.length === 1 ? "clip" : `${block.cells.length} clips`}`, (d) => {
    if (!copy) {
      const ids = new Set(block.cells.map((cell) => cell.clip.id));
      for (const instance of d.instances) instance.clips = instance.clips.map((clip) => (clip && ids.has(clip.id) ? null : clip));
    }
    out = writeBlock(d, block, area.c0 + dCol, area.r0 + dRow, dCol === 0);
    // A move keeps the clips' identity (the roll's focus and a playing clip follow them).
    if (!copy && out) {
      for (const { dc, dr, clip } of block.cells) {
        const column = d.instances[area.c0 + dCol + dc]?.clips;
        const moved = column?.[area.r0 + dRow + dr];
        if (moved) moved.id = clip.id;
      }
    }
  });
  return out;
}

// ---------------------------------------------------------------- scenes

function insertRows(d: PreviewDoc, at: number, count: number) {
  for (let i = 0; i < count; i += 1) {
    d.scenes.splice(at, 0, newScene());
    for (const instance of d.instances) instance.clips.splice(at, 0, null);
  }
}

export function insertScene(at: number) {
  history.commit("insert scene", (d) => insertRows(d, Math.max(0, Math.min(d.scenes.length, at)), 1));
}

/** Delete scene rows (and their clips); one scene always remains. */
export function deleteScenes(r0: number, r1: number) {
  const count = Math.min(r1, doc.scenes.length - 1) - r0 + 1;
  if (count <= 0 || count >= doc.scenes.length) return;
  history.commit(count === 1 ? "delete scene" : `delete ${count} scenes`, (d) => {
    d.scenes.splice(r0, count);
    for (const instance of d.instances) instance.clips.splice(r0, count);
  });
}

export function renameScene(row: number, name: string) {
  history.commit("rename scene", (d) => {
    if (d.scenes[row]) d.scenes[row].name = name;
  });
}

export function setQuantize(value: string) {
  history.commit("launch quantization", (d) => {
    d.quantize = value;
  });
}

// ---------------------------------------------------------------- keys

/** Cmd/Ctrl-Z, Shift-Cmd/Ctrl-Z and Ctrl-Y anywhere but text fields (the roll routes its own keys here). */
export function installHistoryKeys(): () => void {
  const onKey = (event: KeyboardEvent) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.defaultPrevented) return;
    const key = event.key.toLowerCase();
    const isUndo = key === "z" && !event.shiftKey;
    const isRedo = (key === "z" && event.shiftKey) || (key === "y" && event.ctrlKey && !event.metaKey);
    if (!isUndo && !isRedo) return;
    const el = event.composedPath()[0] as HTMLElement | undefined;
    if (el && typeof el.tagName === "string") {
      // Text fields keep their own text undo; the roll handles its keys.
      if (el.isContentEditable || ["INPUT", "TEXTAREA"].includes(el.tagName) || el.closest?.(".pr-root")) return;
    }
    event.preventDefault();
    if (isUndo) undo();
    else redo();
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}

export function editSequence(column: number, text: string) {
  history.commit("edit sequence", d => { d.sequence[column] = text; }, { coalesce: "sequence-" + column });
}

export function addSequenceColumn() {
  history.commit("add sequence column", d => { d.sequence.push(""); });
}

export function removeSequenceColumn(column: number) {
  if (doc.sequence.length > 1) history.commit("remove sequence column", d => { d.sequence.splice(column, 1); });
}
