import { createRoot } from "react-dom/client";
import { snapshot, subscribe } from "valtio";
import { App } from "./App";
import { doc, ui, emptyDoc, isPreviewDoc, type PreviewDoc, replaceDoc } from "./model";
import { createProject } from "./project";
import * as store from "./store";
import { history } from "./store";
import { restoreWhere, startAudio, stop } from "./engine";
import { selectCell, session } from "./session";

/** After a load: the first clip (column by column) is selected and focused. */
function selectFirstClip() {
  session.area = null;
  session.anchor = null;
  session.focusedClip = null;
  for (let col = 0; col < doc.instances.length; col += 1) {
    const row = doc.instances[col].clips.findIndex(Boolean);
    if (row >= 0) return selectCell({ col, row });
  }
  selectCell({ col: 0, row: 0 });
}
import "./styles.css";

// Projects committed to the repo, for a static host (no project server).
const bundled = Object.fromEntries(
  Object.entries(import.meta.glob<unknown>("../projects/*/project.json", { eager: true, import: "default" }))
    .map(([path, data]) => [path.split("/").at(-2)!, data]),
);

const project = createProject<PreviewDoc>({
  kind: "plaits-preview",
  read: () => JSON.parse(JSON.stringify(snapshot(doc))) as PreviewDoc,
  apply: (data) => {
    stop();
    replaceDoc(data ?? emptyDoc());
    history.reset();
    selectFirstClip();
  },
  isValid: isPreviewDoc,
  bundled,
});

subscribe(doc, () => project.changed());

// Dev only: the live document and actions, for the console and browser tests.
if (import.meta.env.DEV) Object.assign(window, { __plaitsPreview: { doc, ui, store, session } });

createRoot(document.getElementById("root")!).render(<App project={project} />);
restoreWhere();
void project.start("default").then(() => {
  // The native host makes sound without a click.
  if (ui.where === "native") startAudio().catch(() => {});
});
if (import.meta.env.DEV) void import("./liveTools");
