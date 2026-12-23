// The dev server imports this contract as a type only.
export type LiveOperation =
  | { kind: "state" }
  | { kind: "inspect"; selector: string }
  | { kind: "select"; col: number; row: number };

import { doc, ui } from "./model";
import { sequenceLines } from "./engine";
import { projectStore } from "./project";
import { selectCell, session } from "./session";

const hot = import.meta.hot;
if (hot) {
  const errors: string[] = [];
  function remember(message: string) {
    errors.push(message);
    if (errors.length > 10) errors.shift();
  }
  const onError = (event: ErrorEvent) => remember(event.message);
  const onRejection = (event: PromiseRejectionEvent) => remember(String(event.reason));
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  hot.dispose(() => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  });
  function run(op: LiveOperation) {
    switch (op.kind) {
      case "state":
        return { project: projectStore.name, status: projectStore.status, projectError: projectStore.error,
          tempo: doc.tempo, instances: doc.instances.map(({id, name, synth, fx}) => ({id, name, synth, fx: fx?.map((e) => e.kind)})), masterFx: doc.fx?.map((e) => e.kind),
          sequence: Array.from(sequenceLines, ([column, line]) => ({ column, ...line })), rows: doc.scenes.length, session, ui, errors };
      case "inspect": {
        const element = document.querySelector(op.selector);
        return { found: !!element, text: element?.textContent?.trim().slice(0, 300), tag: element?.tagName };
      }
      case "select":
        if (!doc.instances[op.col] || !doc.scenes[op.row]) throw new Error("Cell is outside the session grid");
        selectCell({ col: op.col, row: op.row });
        return session;
    }
  }
  hot.on("plaits:call", ({ id, op }: { id: string; op: LiveOperation }) => {
    try {
      hot.send("plaits:reply", { id, value: run(op) });
    } catch (error) {
      hot.send("plaits:reply", { id, error: String(error) });
    }
  });
  hot.send("plaits:ready", { path: location.pathname + location.search });
}
