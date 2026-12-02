// The <plaits-editor> webcomponent (packages/plaits/ui), one element shared by
// every tab: switching tabs hydrates it with that instance's patch. Edits go
// to the focused instance's patch (the document) and its engine.
import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { registerPlaitsEditor, type PlaitsEditorElement } from "../../../packages/plaits/ui/plaits-editor.js";
import { loadState, setParameters } from "./engine";
import { doc, ui } from "./model";

registerPlaitsEditor();

export function EditorHost({ onChange }: { onChange: () => void }) {
  const ref = useRef<PlaitsEditorElement>(null);
  const { focused, tempo } = useSnapshot(doc);
  const { voices } = useSnapshot(ui);

  const { generation } = useSnapshot(ui);

  // Hydrate silently on a tab switch and when a project is loaded.
  useEffect(() => {
    const editor = ref.current;
    const current = doc.instances.find((candidate) => candidate.id === focused);
    if (!editor || !current) return;
    editor.loadState({ format: "plaits-browser", version: 1, name: current.patchName, values: { ...current.values } });
  }, [focused, generation]);

  useEffect(() => {
    const editor = ref.current;
    if (!editor) return;
    const onParameters = (event: CustomEvent<{ changes: { id: number; value: number }[] }>) => {
      const target = doc.instances.find((candidate) => candidate.id === doc.focused);
      if (!target) return;
      target.values = editor.getState().values;
      setParameters(target.id, event.detail.changes);
      onChange();
    };
    const onPreset = (event: CustomEvent<{ state: { name?: string; values: Record<string, number> } }>) => {
      const target = doc.instances.find((candidate) => candidate.id === doc.focused);
      if (!target) return;
      target.values = { ...event.detail.state.values };
      target.patchName = event.detail.state.name;
      loadState(target.id, target.values);
      onChange();
    };
    editor.addEventListener("parameters-change", onParameters);
    editor.addEventListener("preset-change", onPreset);
    return () => {
      editor.removeEventListener("parameters-change", onParameters);
      editor.removeEventListener("preset-change", onPreset);
    };
  }, [onChange]);

  // The transport tempo is written into every patch (App.tsx setTempo); keep
  // the editor's copy current, or its next edit would carry the old one back.
  useEffect(() => {
    ref.current?.setParameters([{ id: 19, value: tempo }]);
  }, [tempo]);

  useEffect(() => {
    if (ref.current) ref.current.voiceActivity = voices[focused] ?? 0;
  }, [voices, focused]);

  return <plaits-editor ref={ref} theme="dark" />;
}
