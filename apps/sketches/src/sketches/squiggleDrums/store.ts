// UI-facing state: the document (valtio, persisted, undoable) and the UI
// state (view, tool, selection, the add-stroke flow). Strokes being drawn,
// drags and playback are plain objects elsewhere (flow.ts `live`, player.ts).
import { proxy, snapshot, subscribe } from "valtio";
import { createHistory } from "../../shared/history";
import { createProject } from "../../shared/project";
import { plain } from "../../shared/presets";
import { normalizeDoc, type Preset, type SketchDoc } from "./model";

export const doc = proxy<SketchDoc>(normalizeDoc(null));

export type Tool = "select" | "draw" | "play";

/**
 * The add-stroke flow (see flow.ts for the transitions). The guide's origin
 * (world units) rides along from placing to the commit.
 */
export type Flow =
  | { step: "idle" }
  | { step: "placing"; x: number; y: number }
  | { step: "drawing"; x: number; y: number }
  | { step: "review"; x: number; y: number };

export type Selection = { kind: "squiggle" | "line"; id: string } | null;

// Dev: a full reload (editing a module) keeps the view and tool.
const DEV_VIEW_KEY = "squiggle-drums:dev-view";
const devView: { view?: "present" | "edit"; tool?: Tool } = import.meta.env.DEV
  ? JSON.parse(sessionStorage.getItem(DEV_VIEW_KEY) ?? "{}")
  : {};

export function rememberDevView() {
  if (import.meta.env.DEV) sessionStorage.setItem(DEV_VIEW_KEY, JSON.stringify({ view: ui.view, tool: ui.tool }));
}

export const ui = proxy<{
  /** present: the canvas alone (the default); edit: the canvas with the tuning panel. */
  view: "present" | "edit";
  tool: Tool;
  flow: Flow;
  selected: Selection;
  /** Edit: loop the selected squiggle's phrase (or the stroke under review), re-read each pass. */
  loopSelected: boolean;
  /** Draw detected kinks on every squiggle (edit view always shows them on the selection). */
  showKinks: boolean;
  /** Voices dock: whose drum parameters are open: `region:<i>` (drums mode) or `pitched`, or null. */
  expanded: string | null;
  /** Draw every squiggle's guide (the selected one and the one being placed always show). */
  showGuides: boolean;
  canUndo: boolean;
  canRedo: boolean;
  lastAction: string;
}>({
  view: new URLSearchParams(location.search).get("view") === "edit" ? "edit" : devView.view ?? "present",
  tool: devView.tool ?? "select",
  flow: { step: "idle" },
  selected: null,
  loopSelected: false,
  showKinks: false,
  expanded: null,
  showGuides: false,
  canUndo: false,
  canRedo: false,
  lastAction: "",
});

/** Page layout: saved with the project, outside undo. */
export interface ViewLayout {
  panelWidth: number;
  /** Height of the voices dock under the canvas. */
  dockHeight: number;
  /** Panel sections closed, by id. */
  collapsed: Record<string, boolean>;
}
export const PANEL_MIN = 300;
export const PANEL_MAX = 900;
export const DOCK_MIN = 90;
const DEFAULT_VIEW: ViewLayout = { panelWidth: 400, dockHeight: 230, collapsed: {} };
export const view = proxy<ViewLayout>({ ...DEFAULT_VIEW });

type SavedData = SketchDoc & { view?: Partial<ViewLayout> };

const bundled = Object.fromEntries(
  Object.entries(import.meta.glob("../../../projects/*/project.json", { eager: true, import: "default" }))
    .map(([path, data]) => [path.split("/").at(-2)!, data]),
);

export const project = createProject<SavedData>({
  kind: "squiggle-drums",
  bundled,
  read: () => ({ ...(snapshot(doc) as SketchDoc), view: snapshot(view) }),
  isValid: (data): data is SavedData => !!data && typeof data === "object" && Array.isArray((data as SketchDoc).squiggles),
  apply: (data) => {
    replaceDoc(normalizeDoc(data));
    Object.assign(view, DEFAULT_VIEW, data?.view ?? {});
    history.reset();
  },
});
subscribe(view, () => project.changed());

function replaceDoc(next: SketchDoc) {
  Object.assign(doc, next);
  const selected = ui.selected;
  if (selected) {
    const list = selected.kind === "squiggle" ? next.squiggles : next.lines;
    if (!list.some((item) => item.id === selected.id)) ui.selected = null;
  }
  project.changed();
}

export const history = createHistory(doc, replaceDoc, (state) => {
  ui.canUndo = state.canUndo;
  ui.canRedo = state.canRedo;
  if (state.label) ui.lastAction = state.label;
  project.changed();
});

export const loadDoc = () => project.start("squiggle-drums");

export const findSquiggle = (id: string | null | undefined) => (id ? doc.squiggles.find((s) => s.id === id) : undefined);
export const findLine = (id: string | null | undefined) => (id ? doc.lines.find((l) => l.id === id) : undefined);

/** A parameter edit: one undo step per gesture (coalesced by key). */
export function setParam<K extends "kink" | "timing" | "line">(group: K, key: keyof SketchDoc[K], value: SketchDoc[K][keyof SketchDoc[K]]) {
  history.commit(`${String(key)}`, (d) => {
    (d[group] as unknown as Record<string, unknown>)[key as string] = value;
  }, { coalesce: `${group}.${String(key)}` });
}

export function savePreset(slot: number, preset: Preset) {
  history.commit(`save preset ${slot + 1}`, (d) => {
    d.presets[slot] = plain(preset);
  });
}

/** A preset's squiggles and lines replace the canvas's (which lines play is the player's: player.swapLines). */
export function loadPresetCanvas(slot: number) {
  history.commit(`load preset ${slot + 1}`, (d) => {
    const preset = d.presets[slot];
    if (!preset) return;
    d.squiggles = plain(preset.squiggles);
    d.lines = plain(preset.lines);
  });
  ui.selected = null;
}

export function deleteSelected() {
  const selected = ui.selected;
  if (!selected) return;
  history.commit(`delete ${selected.kind}`, (d) => {
    if (selected.kind === "squiggle") d.squiggles = d.squiggles.filter((s) => s.id !== selected.id);
    else d.lines = d.lines.filter((l) => l.id !== selected.id);
  });
  ui.selected = null;
}
