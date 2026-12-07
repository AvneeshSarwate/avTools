// Project files, a service of the browser host. The file is the runtime's
// document; the runtime is the truth and this module only moves it to and
// from disk.
//
// Two backends, chosen at startup by asking for the project list:
//   disk    the dev server's /api/projects answers: projects load from and
//           autosave to projects/<name>/project.json.
//   manual  no such server (a static build): nothing saves by itself; Save
//           downloads the project as a file and Load opens one.
import { proxy } from "valtio";
import type { GraphDoc } from "../runtime/doc.ts";
import type { VisualRuntime } from "../runtime/runtime.ts";
import { starterDoc } from "./starter.ts";

export interface ProjectFile {
  app: "visual-nodes";
  name: string;
  savedAt: number;
  doc: GraphDoc;
}

export const projectStore = proxy({
  backend: "unknown" as "unknown" | "disk" | "manual",
  name: "default",
  available: [] as string[],
  status: "idle" as "idle" | "loading" | "dirty" | "saving" | "saved" | "error",
  error: null as string | null,
  lastSavedAt: null as number | null,
});

const AUTOSAVE_DELAY_MS = 1000;
const NAME = /^[a-zA-Z0-9_-]+$/;

let runtime: VisualRuntime | null = null;
let saveTimer: number | undefined;
let savePending = false;

export function projectNameFromUrl(): string {
  const name = new URL(window.location.href).searchParams.get("project");
  return name && NAME.test(name) ? name : "default";
}

export function switchProject(name: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("project", name);
  window.location.href = url.toString();
}

export async function listProjects(): Promise<string[]> {
  if (projectStore.backend === "manual") return [];
  try {
    const response = await fetch("/api/projects");
    // A static host answers with its 404 page or an index.html fallback.
    if (!response.ok || !response.headers.get("content-type")?.includes("json")) throw new Error("no project server");
    const body = (await response.json()) as { projects?: string[] };
    projectStore.available = body.projects ?? [];
    projectStore.backend = "disk";
  } catch {
    if (projectStore.backend === "unknown") projectStore.backend = "manual";
  }
  return projectStore.available;
}

function buildFile(): ProjectFile {
  return { app: "visual-nodes", name: projectStore.name, savedAt: Date.now(), doc: runtime!.snapshot() };
}

/** Open the project named in the URL and start saving changes to it. */
export async function openProject(target: VisualRuntime): Promise<void> {
  runtime = target;
  const name = projectNameFromUrl();
  projectStore.name = name;
  await listProjects();
  if (projectStore.backend === "disk") {
    projectStore.status = "loading";
    try {
      const response = await fetch(`/api/projects/${name}`);
      if (response.status === 404) {
        target.load(starterDoc());
        scheduleSave();
      } else {
        if (!response.ok) throw new Error(`load failed: ${response.status}`);
        const file = (await response.json()) as ProjectFile;
        target.load(file.doc);
        projectStore.status = "saved";
        projectStore.lastSavedAt = file.savedAt ?? null;
      }
    } catch (error) {
      projectStore.status = "error";
      projectStore.error = error instanceof Error ? error.message : String(error);
    }
  } else {
    target.load(starterDoc());
  }
  // Every document change, from the UI, an agent or undo, lands here.
  target.onApplied(scheduleSave);
  target.onReset(scheduleSave);
  window.addEventListener("beforeunload", (event) => {
    if (projectStore.backend === "manual" && projectStore.status === "dirty") event.preventDefault();
  });
}

function scheduleSave(): void {
  if (projectStore.status !== "saving") projectStore.status = "dirty";
  if (projectStore.backend !== "disk") return;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => void saveProject(), AUTOSAVE_DELAY_MS);
}

export async function saveProject(): Promise<void> {
  if (!runtime) return;
  if (projectStore.backend !== "disk") return saveProjectToFile();
  if (projectStore.status === "saving") {
    savePending = true;
    return;
  }
  window.clearTimeout(saveTimer);
  projectStore.status = "saving";
  const file = buildFile();
  try {
    const response = await fetch(`/api/projects/${file.name}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(file, null, 1) });
    if (!response.ok) throw new Error(`save failed: ${response.status}`);
    projectStore.status = "saved";
    projectStore.lastSavedAt = file.savedAt;
    projectStore.error = null;
  } catch (error) {
    projectStore.status = "error";
    projectStore.error = error instanceof Error ? error.message : String(error);
  }
  if (savePending) {
    savePending = false;
    scheduleSave();
  }
}

/** Save the project as a JSON file through the browser's download. */
export function saveProjectToFile(): void {
  if (!runtime) return;
  const file = buildFile();
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${file.name}.json`;
  link.click();
  URL.revokeObjectURL(url);
  if (projectStore.backend === "manual") {
    projectStore.status = "saved";
    projectStore.lastSavedAt = file.savedAt;
  }
}

/** Replace the open project with one read from a JSON file (a project file or a bare document). */
export async function loadProjectFromFile(source: File): Promise<void> {
  if (!runtime) return;
  try {
    const parsed = JSON.parse(await source.text()) as Partial<ProjectFile> & Partial<GraphDoc>;
    runtime.load(parsed.doc ?? parsed);
    projectStore.error = null;
  } catch (error) {
    projectStore.status = "error";
    projectStore.error = error instanceof Error ? error.message : String(error);
  }
}
