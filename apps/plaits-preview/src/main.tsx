import { createRoot } from "react-dom/client";
import { snapshot, subscribe } from "valtio";
import { App } from "./App";
import { doc, ui, emptyDoc, isPreviewDoc, type PreviewDoc, replaceDoc } from "./model";
import { createProject } from "./project";
import * as store from "./store";
import { history } from "./store";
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
    replaceDoc(data ?? emptyDoc());
    history.reset();
  },
  isValid: isPreviewDoc,
  bundled,
});

subscribe(doc, () => project.changed());

// Dev only: the live document and actions, for the console and browser tests.
if (import.meta.env.DEV) Object.assign(window, { __plaitsPreview: { doc, ui, store } });

createRoot(document.getElementById("root")!).render(<App project={project} />);
void project.start("default");
