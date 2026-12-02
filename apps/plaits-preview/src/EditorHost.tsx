// The <plaits-editor> webcomponent (packages/plaits/ui), one element shared by
// every tab: switching tabs, loading a project and undo/redo hydrate it
// silently with the focused instance's patch. Its edits are store actions
// (one undo step per editor gesture); the engine follows the document.
import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { registerPlaitsEditor, type PlaitsEditorElement } from "../../../packages/plaits/ui/plaits-editor.js";
import { doc, ui } from "./model";
import { editPatch, historyState, loadPreset, redo, undo } from "./store";

registerPlaitsEditor();

function sameValues(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

export function EditorHost() {
  const ref = useRef<PlaitsEditorElement>(null);
  const { focused, instances } = useSnapshot(doc);
  const { voices } = useSnapshot(ui);
  const history = useSnapshot(historyState);
  const patch = instances.find((instance) => instance.id === focused);

  // Follow the document: tab switches, project loads, undo/redo, tempo. The
  // editor's own edits come back here as the state it already shows, so they
  // never re-hydrate it (a drag keeps going).
  useEffect(() => {
    const editor = ref.current;
    if (!editor || !patch) return;
    const state = editor.getState();
    // The editor calls an unnamed patch "Untitled".
    if ((state.name ?? "Untitled") === (patch.patchName ?? "Untitled") && sameValues(state.values, patch.values)) return;
    editor.loadState({ format: "plaits-browser", version: 1, name: patch.patchName, values: { ...patch.values } });
  }, [patch]);

  useEffect(() => {
    const editor = ref.current;
    if (!editor) return;
    const onParameters = (event: CustomEvent<{ changes: { id: number; value: number }[]; gesture: number }>) => {
      editPatch(doc.focused, editor.getState().values, event.detail.gesture);
    };
    const onPreset = (event: CustomEvent<{ state: { name?: string; values: Record<string, number> } }>) => {
      loadPreset(doc.focused, event.detail.state.values, event.detail.state.name);
    };
    const onHistory = (event: CustomEvent<{ action: "undo" | "redo" }>) => {
      if (event.detail.action === "undo") undo();
      else redo();
    };
    editor.addEventListener("parameters-change", onParameters);
    editor.addEventListener("preset-change", onPreset);
    editor.addEventListener("history-request", onHistory);
    return () => {
      editor.removeEventListener("parameters-change", onParameters);
      editor.removeEventListener("preset-change", onPreset);
      editor.removeEventListener("history-request", onHistory);
    };
  }, []);

  useEffect(() => {
    if (ref.current) {
      ref.current.historyState = {
        canUndo: history.canUndo,
        canRedo: history.canRedo,
        undoLabel: history.undoLabel,
        redoLabel: history.redoLabel,
      };
    }
  }, [history.canUndo, history.canRedo, history.undoLabel, history.redoLabel]);

  useEffect(() => {
    if (ref.current) ref.current.voiceActivity = voices[focused] ?? 0;
  }, [voices, focused]);

  return <plaits-editor ref={ref} theme="dark" />;
}
