// The <plaits-editor> webcomponent (packages/plaits/ui), one element shared by
// every tab: switching tabs, loading a project and undo/redo hydrate it
// silently with the focused instance's patch. Its edits are store actions
// (one undo step per editor gesture); the engine follows the document.
//
// The element keeps its own UI state, so this component renders once and
// follows the stores through valtio subscriptions: patch values (every knob
// move), voice counts (polled) and history availability reach the element
// imperatively, without re-rendering React.
import { countRender } from "./renderCount";
import { useEffect, useRef } from "react";
import { subscribe } from "valtio";
import { registerPlaitsEditor, type PlaitsEditorElement } from "../../../packages/plaits/ui/plaits-editor.js";
import { doc, ui } from "./model";
import { editPatch, historyState, loadPreset, redo, undo } from "./store";

registerPlaitsEditor();

function sameValues(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

export function EditorHost() {
  countRender("EditorHost");
  const ref = useRef<PlaitsEditorElement>(null);

  useEffect(() => {
    const editor = ref.current;
    if (!editor) return;

    // Follow the document: tab switches, project loads, undo/redo, tempo (the
    // Tempo parameter is in every patch). The editor's own edits come back as
    // the state it already shows, so they never re-hydrate it (a drag keeps going).
    let shownValues: unknown = null;
    let shownId = "";
    const hydrate = () => {
      const patch = doc.instances.find((instance) => instance.id === doc.focused);
      if (!patch || (patch.id === shownId && patch.values === shownValues)) return;
      shownId = patch.id;
      shownValues = patch.values;
      const state = editor.getState();
      // The editor calls an unnamed patch "Untitled".
      if ((state.name ?? "Untitled") === (patch.patchName ?? "Untitled") && sameValues(state.values, patch.values)) return;
      editor.loadState({ format: "plaits-browser", version: 1, name: patch.patchName, values: { ...patch.values } });
    };

    const showVoices = () => {
      editor.voiceActivity = ui.voices[doc.focused] ?? 0;
    };

    const showHistory = () => {
      editor.historyState = {
        canUndo: historyState.canUndo,
        canRedo: historyState.canRedo,
        undoLabel: historyState.undoLabel,
        redoLabel: historyState.redoLabel,
      };
    };

    hydrate();
    showVoices();
    showHistory();
    const unsubscribe = [
      subscribe(doc, () => {
        hydrate();
        showVoices();
      }),
      subscribe(ui.voices, showVoices),
      subscribe(historyState, showHistory),
    ];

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
      for (const stop of unsubscribe) stop();
      editor.removeEventListener("parameters-change", onParameters);
      editor.removeEventListener("preset-change", onPreset);
      editor.removeEventListener("history-request", onHistory);
    };
  }, []);

  return <plaits-editor ref={ref} theme="dark" />;
}
