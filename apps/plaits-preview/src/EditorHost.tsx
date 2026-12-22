// The patch editors: <plaits-editor> (packages/plaits/ui), <lxr-editor>
// (packages/lxr/ui), <six-sines-editor> (packages/six-sines/ui) and
// <circuit-synth-editor> (packages/circuit-synth-web/ui), one
// element of each shared by every tab. The focused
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
import { registerSixSinesEditor, type SixSinesEditorElement } from "../../../packages/six-sines/ui/six-sines-editor.js";
import { type CircuitSynthEditorElement, registerCircuitSynthEditor } from "../../../packages/circuit-synth-web/ui/circuit-synth-editor.js";
import { doc, type Instance, type SynthKind, ui } from "./model";
import { changesFrom, initPreset, presetName, presetValues } from "./sixSines";
import { editPatch, historyState, loadPreset, redo, undo } from "./store";

registerPlaitsEditor();
registerLxrEditor();
registerSixSinesEditor();
registerCircuitSynthEditor();

/** What the elements but Six Sines' provide (their state formats differ only in `format`). */
interface PatchEditor extends HTMLElement {
  getState(): { name?: string; values: Record<string, number> };
  loadState(state: { format: string; version: 1; name?: string; values: Record<string, number> }): void;
  historyState: { canUndo: boolean; canRedo: boolean; undoLabel?: string; redoLabel?: string } | null;
  voiceActivity: number;
}

type ValuesSynth = Exclude<SynthKind, "sixsines">;
const STATE_FORMAT: Record<ValuesSynth, string> = { plaits: "plaits-browser", lxr: "lxr-browser", circuit: "circuit-synth-browser" };

const focusedPatchOf = (synth: SynthKind): Instance | null => {
  const patch = doc.instances.find((instance) => instance.id === doc.focused);
  return patch?.synth === synth ? patch : null;
};

/** The page-wide history, shown by an editor's undo/redo buttons. */
const historySnapshot = () => ({
  canUndo: historyState.canUndo,
  canRedo: historyState.canRedo,
  undoLabel: historyState.undoLabel,
  redoLabel: historyState.redoLabel,
});

const onHistory = (event: Event) => {
  if ((event as CustomEvent<{ action: "undo" | "redo" }>).detail.action === "undo") undo();
  else redo();
};

function sameValues(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

/** Wires one editor element to the focused instance whenever that instance plays `synth`. */
function connectEditor(editor: PatchEditor, synth: ValuesSynth): () => void {
  const focusedPatch = () => focusedPatchOf(synth);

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
    editor.historyState = historySnapshot();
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

/**
 * <six-sines-editor> works on native presets: a patch is its preset plus the
 * values changed since (sixSines.ts). A new preset (factory, Init, import,
 * wavetable, name) reloads the editor; a value change is applied as one.
 */
function connectSixSines(editor: SixSinesEditorElement): () => void {
  editor.presetBaseUrl = new URL(`${import.meta.env.BASE_URL}six-sines/ui/`, location.origin).href;
  const focusedPatch = () => focusedPatchOf("sixsines");

  let shownId = "";
  let shownValues: unknown = null;
  let shownPreset: string | undefined | null = null;
  const remember = (patch: Instance) => {
    shownId = patch.id;
    shownValues = patch.values;
    shownPreset = patch.preset;
  };
  const load = (patch: Instance) => {
    editor.loadPreset(patch.preset ?? initPreset);
    const changes = Object.entries(patch.values).map(([id, value]) => ({ id: Number(id), value }));
    if (changes.length) editor.setParameters(changes);
  };
  const hydrate = () => {
    const patch = focusedPatch();
    editor.hidden = !patch;
    if (!patch || (patch.id === shownId && patch.values === shownValues && patch.preset === shownPreset)) return;
    const samePreset = patch.id === shownId && patch.preset === shownPreset;
    remember(patch);
    if (!samePreset) return load(patch);
    // Same preset (undo/redo of an edit, or the editor's own edit coming back):
    // set what differs.
    const shown = editor.getParameterValues();
    const base = presetValues(patch.preset);
    const changes: { id: number; value: number }[] = [];
    for (const id of new Set([...Object.keys(shown), ...Object.keys(patch.values)])) {
      const value = patch.values[id] ?? base[id];
      if (value === undefined) return load(patch);
      if (Math.fround(value) !== Math.fround(shown[id] ?? NaN)) changes.push({ id: Number(id), value });
    }
    if (changes.length) editor.setParameters(changes);
  };
  const showHistory = () => {
    editor.historyState = historySnapshot();
  };

  hydrate();
  showHistory();
  const unsubscribe = [subscribe(doc, hydrate), subscribe(historyState, showHistory)];

  const onParameters = (event: Event) => {
    const patch = focusedPatch();
    if (!patch) return;
    editPatch(patch.id, changesFrom(patch.preset, editor.getParameterValues()), (event as CustomEvent<{ gesture: number }>).detail.gesture);
  };
  const onPreset = (event: Event) => {
    const patch = focusedPatch();
    if (!patch) return;
    const { preset } = (event as CustomEvent<{ preset: string }>).detail;
    loadPreset(patch.id, {}, presetName(preset), preset);
    // The editor already shows it.
    const loaded = focusedPatch();
    if (loaded) remember(loaded);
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
  const sixSinesRef = useRef<SixSinesEditorElement>(null);
  const circuitRef = useRef<CircuitSynthEditorElement>(null);

  useEffect(() => {
    if (!plaitsRef.current || !lxrRef.current || !sixSinesRef.current || !circuitRef.current) return;
    const disconnect = [
      connectEditor(plaitsRef.current as unknown as PatchEditor, "plaits"),
      connectEditor(lxrRef.current as unknown as PatchEditor, "lxr"),
      connectSixSines(sixSinesRef.current),
      connectEditor(circuitRef.current as unknown as PatchEditor, "circuit"),
    ];
    return () => {
      for (const stop of disconnect) stop();
    };
  }, []);

  return (
    <>
      <plaits-editor ref={plaitsRef} theme="dark" />
      <lxr-editor ref={lxrRef} theme="dark" />
      <six-sines-editor ref={sixSinesRef} />
      <circuit-synth-editor ref={circuitRef} />
    </>
  );
}
