// The patch editors: <plaits-editor> (packages/plaits/ui) and <lxr-editor>
// (packages/lxr/ui), one element of each shared by every tab. The focused
// instance's instrument decides which one shows; switching tabs, loading a
// project and undo/redo hydrate it silently with that instance's patch. Their
// edits are store actions (one undo step per editor gesture); the engine
// follows the document.
//
// The elements keep their own UI state, so this component renders once and
// follows the stores through valtio subscriptions: patch values (every knob
// move), voice counts (polled) and history availability reach the elements
// imperatively, without re-rendering React.
import { countRender } from "./renderCount";
import { useEffect, useRef } from "react";
import { subscribe } from "valtio";
import { type PlaitsEditorElement, registerPlaitsEditor } from "../../../packages/plaits/ui/plaits-editor.js";
import { type LxrEditorElement, registerLxrEditor } from "../../../packages/lxr/ui/lxr-editor.js";
import { doc, type SynthKind, ui } from "./model";
import { editPatch, historyState, loadPreset, redo, undo } from "./store";

registerPlaitsEditor();
registerLxrEditor();

/** What both editor elements provide (their state formats differ only in `format`). */
interface PatchEditor extends HTMLElement {
  getState(): { name?: string; values: Record<string, number> };
  loadState(state: { format: string; version: 1; name?: string; values: Record<string, number> }): void;
  historyState: { canUndo: boolean; canRedo: boolean; undoLabel?: string; redoLabel?: string } | null;
  voiceActivity: number;
}

const STATE_FORMAT: Record<SynthKind, string> = { plaits: "plaits-browser", lxr: "lxr-browser" };

function sameValues(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

/** Wires one editor element to the focused instance whenever that instance plays `synth`. */
function connectEditor(editor: PatchEditor, synth: SynthKind): () => void {
  const focusedPatch = () => {
    const patch = doc.instances.find((instance) => instance.id === doc.focused);
    return patch?.synth === synth ? patch : null;
  };

  // Follow the document: tab switches, project loads, undo/redo, tempo (in
  // every patch). The editor's own edits come back as the state it already
  // shows, so they never re-hydrate it (a drag keeps going).
  let shownValues: unknown = null;
  let shownId = "";
  const hydrate = () => {
    const patch = focusedPatch();
    editor.hidden = !patch;
    if (!patch || (patch.id === shownId && patch.values === shownValues)) return;
    shownId = patch.id;
    shownValues = patch.values;
    const state = editor.getState();
    // The editors call an unnamed patch "Untitled".
    if ((state.name ?? "Untitled") === (patch.patchName ?? "Untitled") && sameValues(state.values, patch.values)) return;
    editor.loadState({ format: STATE_FORMAT[synth], version: 1, name: patch.patchName, values: { ...patch.values } });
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

  // Edits apply to the focused instance only while it plays this editor's instrument.
  const target = () => focusedPatch()?.id;
  const onParameters = (event: Event) => {
    const id = target();
    if (id) editPatch(id, editor.getState().values, (event as CustomEvent<{ gesture: number }>).detail.gesture);
  };
  const onPreset = (event: Event) => {
    const id = target();
    const { state } = (event as CustomEvent<{ state: { name?: string; values: Record<string, number> } }>).detail;
    if (id) loadPreset(id, state.values, state.name);
  };
  const onHistory = (event: Event) => {
    if ((event as CustomEvent<{ action: "undo" | "redo" }>).detail.action === "undo") undo();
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
}

export function EditorHost() {
  countRender("EditorHost");
  const plaitsRef = useRef<PlaitsEditorElement>(null);
  const lxrRef = useRef<LxrEditorElement>(null);

  useEffect(() => {
    if (!plaitsRef.current || !lxrRef.current) return;
    const disconnect = [
      connectEditor(plaitsRef.current as unknown as PatchEditor, "plaits"),
      connectEditor(lxrRef.current as unknown as PatchEditor, "lxr"),
    ];
    return () => {
      for (const stop of disconnect) stop();
    };
  }, []);

  return (
    <>
      <plaits-editor ref={plaitsRef} theme="dark" />
      <lxr-editor ref={lxrRef} theme="dark" />
    </>
  );
}
