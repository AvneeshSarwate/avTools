// Every edit of the project document goes through these actions, each one
// undoable step on one page-wide history: patches (editor knobs, matrix,
// presets), clips (notes from the roll, loop length), instances (add, remove,
// rename, mute, solo) and the tempo.
//
// Not undoable, as in Live: which tab is focused, and live state (audio,
// MIDI port, computer keys, playing). A step does restore the focus it was
// made under, so undo shows the clip or patch it changed.
//
// The audio engine follows the document on its own (engine.ts diffs each
// instance's patch), so an undone knob or preset reaches the synth the same
// way an edit does.
import { proxy } from "valtio";
import { createHistory, type HistoryStatus } from "./history";
import { doc, type Instance, MAX_INSTANCES, newInstance, type PreviewDoc, replaceDoc } from "./model";
import type { PianoRollNote } from "./pianoRoll/types";

/** The Tempo parameter: the transport tempo is written into every patch (synced LFOs). */
export const TEMPO_PARAM = 19;

export const historyState = proxy<HistoryStatus>({ canUndo: false, canRedo: false });

// Restoring a step shows what it changed: its instance's tab, clip and patch
// (unless that instance is gone in the restored state).
const restore = (next: PreviewDoc, focusId: string | undefined) => {
  replaceDoc(next);
  if (focusId && find(doc, focusId)) doc.focused = focusId;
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
    for (const instance of d.instances) instance.values = { ...instance.values, [TEMPO_PARAM]: value };
  }, { coalesce: "tempo" });
}

// ---------------------------------------------------------------- instances

export function addInstance() {
  if (doc.instances.length >= MAX_INSTANCES) return;
  const instance = newInstance(doc.instances, doc.tempo);
  history.commit("add instance", (d) => {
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

// ---------------------------------------------------------------- patches

/** An edit in the patch editor; one editor gesture (a whole knob or matrix drag) is one step. */
export function editPatch(id: string, values: Record<string, number>, gesture: number) {
  history.commit(`${nameOf(id)}: edit patch`, (d) => {
    const instance = find(d, id);
    if (instance) instance.values = { ...values };
  }, { coalesce: `patch:${id}:${gesture}`, gesture: true, focus: id });
}

export function loadPreset(id: string, values: Record<string, number>, name?: string) {
  history.commit(`${nameOf(id)}: preset ${name ?? ""}`.trim(), (d) => {
    const instance = find(d, id);
    if (!instance) return;
    // The transport keeps its tempo across presets.
    instance.values = { ...values, [TEMPO_PARAM]: d.tempo };
    instance.patchName = name;
  }, { focus: id });
}

// ---------------------------------------------------------------- clips

export function setNotes(id: string, notes: PianoRollNote[], label: string) {
  history.commit(`${nameOf(id)}: ${label || "edit notes"}`, (d) => {
    const instance = find(d, id);
    if (instance) instance.clip.notes = notes;
  }, { focus: id });
}

export function setLoopLength(id: string, beats: number) {
  history.commit(`${nameOf(id)}: loop length`, (d) => {
    const instance = find(d, id);
    if (instance) instance.clip.loopLength = beats;
  }, { coalesce: `loop:${id}`, focus: id });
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
