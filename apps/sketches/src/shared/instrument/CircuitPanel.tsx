// The <circuit-synth-editor> widget bound to a patch held by the host: edits
// come out as onPatch, and a patch changed from outside (undo, load) is shown.
import { useEffect, useRef } from "react";
import { type CircuitSynthEditorElement, registerCircuitSynthEditor } from "../../../../../packages/circuit-synth-web/ui/circuit-synth-editor.js";
import type { CircuitPatch } from "./circuitSynth";

registerCircuitSynthEditor();

const same = (a: Record<string, number>, b: Record<string, number>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
};

export function CircuitPanel({ patch, onPatch }: {
  patch: CircuitPatch;
  /** `gesture` is shared by all the changes of one drag; undefined for a whole patch loaded. */
  onPatch: (patch: CircuitPatch, gesture?: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const widget = useRef<CircuitSynthEditorElement | null>(null);
  const callback = useRef(onPatch);
  callback.current = onPatch;

  useEffect(() => {
    const element = document.createElement("circuit-synth-editor") as CircuitSynthEditorElement;
    host.current?.append(element);
    widget.current = element;
    const report = (event: Event) => {
      const { name, values } = element.getState();
      callback.current({ name, parameters: values }, (event as CustomEvent<{ gesture?: number }>).detail.gesture);
    };
    element.addEventListener("parameters-change", report);
    element.addEventListener("preset-change", report);
    return () => {
      element.remove();
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    const element = widget.current;
    if (!element) return;
    // Its own edits come back as what it already shows; loading them would end a drag.
    const shown = element.getState();
    if (shown.name === patch.name && same(shown.values, patch.parameters)) return;
    element.loadState({ format: "circuit-synth-browser", version: 1, name: patch.name, values: { ...patch.parameters } });
  }, [patch]);

  return <div className="circuit-panel" ref={host} onKeyDown={(event) => event.stopPropagation()} />;
}
