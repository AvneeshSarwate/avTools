// UI-facing state: the document (valtio, persisted, undoable) and the UI
// mode. Runtime playback state (the slice queue) lives in engine.ts.
import { proxy, snapshot } from "valtio";
import { createHistory } from "./shared/history";
import { createProject } from "./shared/project";
import { plain } from "../../shared/presets";
import type { QuantizeMode } from "../../shared/transport";
import type { CircuitPatch } from "../../shared/instrument/circuitSynth";
import type { InstrumentKind } from "../../shared/instrument/instrument";
import type { PianoRollNote } from "./pianoRoll/types";
import { DEFAULT_GLIDE, DEFAULT_QUEUED, DEFAULT_SPREAD, defaultDoc, defaultMelody, QUEUED_MODES, type PlayMode, type QueueGap, type QueuedSettings, type SketchDoc, type SpreadSettings, type GlideSettings, type Preset } from "./model";

export const doc = proxy<SketchDoc>(defaultDoc());

// In dev a full reload comes back to the same view; deployed builds open presenting.
const DEV_VIEW_KEY = "slice-melody:dev-view";
const devView: { mode?: "present" | "edit" } = import.meta.env.DEV ? JSON.parse(sessionStorage.getItem(DEV_VIEW_KEY) ?? "{}") : {};

export function rememberDevView() {
  if (import.meta.env.DEV) sessionStorage.setItem(DEV_VIEW_KEY, JSON.stringify({ mode: ui.mode }));
}

export const ui = proxy<{
  /** present: the canvas alone (the default view); edit: canvas, piano roll and synth. */
  mode: "present" | "edit";
  canUndo: boolean;
  canRedo: boolean;
  lastAction: string;
}>({
  mode: new URLSearchParams(location.search).get("view") === "edit" ? "edit" : devView.mode ?? "present",
  canUndo: false,
  canRedo: false,
  lastAction: "",
});

// The repo's project files, built in: a static host opens these (?project=, default slice-melody).
const bundled = Object.fromEntries(
  Object.entries(import.meta.glob("../../../projects/*/project.json", { eager: true, import: "default" }))
    .map(([path, data]) => [path.split("/").at(-2)!, data]),
);

export const project = createProject<SketchDoc>({
  kind: "slice-melody",
  bundled,
  read: () => snapshot(doc) as SketchDoc,
  isValid: (data): data is SketchDoc => !!data && typeof data === "object" && Array.isArray((data as SketchDoc).notes),
  apply: (data) => {
    replaceDoc({ ...defaultDoc(), ...(data ?? {}), queued: { ...DEFAULT_QUEUED, ...(data?.queued ?? {}) }, spread: { ...DEFAULT_SPREAD, ...(data?.spread ?? {}) }, glide: { ...DEFAULT_GLIDE, ...(data?.glide ?? {}) } });
    history.reset();
  },
});

function replaceDoc(next: SketchDoc) {
  doc.version = next.version;
  doc.bpm = next.bpm;
  doc.playbackRate = next.playbackRate;
  doc.quantize = next.quantize;
  doc.quantizeMode = next.quantizeMode;
  doc.notes = next.notes;
  doc.instrument = next.instrument;
  doc.synth = next.synth;
  doc.circuit = next.circuit;
  doc.queued = next.queued;
  doc.dragRateHz = next.dragRateHz;
  doc.debug = next.debug;
  doc.spread = next.spread;
  doc.glide = next.glide;
  doc.playMode = next.playMode;
  doc.doubleTapLoops = next.doubleTapLoops;
  doc.doubleTapMs = next.doubleTapMs;
  doc.doubleTapRadiusPx = next.doubleTapRadiusPx;
  doc.dragSpeedPx = next.dragSpeedPx;
  doc.dragMacroPx = next.dragMacroPx;
  doc.queueGap = next.queueGap;
  doc.queueDelaySec = next.queueDelaySec;
  doc.queueFraction = next.queueFraction;
  doc.presets = next.presets;
  project.changed();
}

export const history = createHistory(doc, replaceDoc, (state) => {
  ui.canUndo = state.canUndo;
  ui.canRedo = state.canRedo;
  if (state.label) ui.lastAction = state.label;
  project.changed();
});

export const loadDoc = () => project.start("slice-melody");

export function setNotes(notes: PianoRollNote[], label: string) {
  history.commit(`notes: ${label}`, (d) => {
    d.notes = notes;
  });
}

/** A note's line dragged on the canvas (`drag` names the drag, whose changes undo together). */
export function setNotePitch(id: string, pitch: number, drag: number) {
  const current = doc.notes.find((n) => n.id === id);
  if (!current || current.pitch === pitch) return;
  history.commit("drag note", (d) => {
    const note = d.notes.find((n) => n.id === id);
    if (note) note.pitch = pitch;
  }, { coalesce: `note-drag:${drag}` });
}

export function savePreset(slot: number, preset: Preset) {
  history.commit(`save preset ${slot + 1}`, (d) => {
    d.presets[slot] = plain(preset);
  });
}

/** A preset's melody becomes the melody (its loops are the engine's: engine.swapLoops). */
export function loadPresetNotes(slot: number) {
  history.commit(`load preset ${slot + 1}`, (d) => {
    const preset = d.presets[slot];
    if (preset) d.notes = plain(preset.notes);
  });
}

export function resetMelody() {
  history.commit("reset melody", (d) => {
    d.notes = defaultMelody();
  });
}

export function setBpm(bpm: number) {
  history.commit("tempo", (d) => {
    d.bpm = Math.min(300, Math.max(20, bpm));
  }, { coalesce: "bpm" });
}

export function setQuantize(quantize: number) {
  history.commit("quantize", (d) => {
    d.quantize = quantize;
  });
}

export function setQuantizeMode(mode: QuantizeMode) {
  history.commit(`quantize: ${mode}`, (d) => {
    d.quantizeMode = mode;
  });
}

export function setSynthParameters(changes: { id: number; value: number }[]) {
  history.commit("synth parameter", (d) => {
    const parameters = { ...d.synth.parameters };
    for (const change of changes) parameters[change.id] = change.value;
    d.synth = { ...d.synth, parameters };
  }, { coalesce: `synth:${changes.map((c) => c.id).join(",")}` });
}

export function setSynthPreset(preset: string) {
  history.commit("synth preset", (d) => {
    d.synth = { preset, parameters: {} };
  });
}

export function setQueued(patch: Partial<QueuedSettings>, label: string) {
  history.commit(`queued: ${label}`, (d) => {
    d.queued = { ...d.queued, ...patch };
  }, { coalesce: `queued:${Object.keys(patch).join(",")}` });
}

/** The next queued-touch mode (none → drone → repeat → none). */
export function cycleQueuedMode() {
  const next = QUEUED_MODES[(QUEUED_MODES.indexOf(doc.queued.mode) + 1) % QUEUED_MODES.length];
  history.commit(`queued: ${next}`, (d) => {
    d.queued = { ...d.queued, mode: next };
  });
}

export function setDragRate(hz: number) {
  history.commit("drag rate", (d) => {
    d.dragRateHz = Math.min(60, Math.max(0, hz));
  }, { coalesce: "drag-rate" });
}

export function toggleDebug() {
  history.commit(doc.debug ? "debug view off" : "debug view on", (d) => {
    d.debug = !d.debug;
  });
}

export function setPlayMode(mode: PlayMode) {
  history.commit(mode === "queue" ? "play: queue" : "play: together", (d) => {
    d.playMode = mode;
  });
}

export function setSpread(patch: Partial<SpreadSettings>, label: string) {
  history.commit(`spread: ${label}`, (d) => {
    d.spread = { ...d.spread, ...patch };
  }, { coalesce: `spread:${Object.keys(patch).join(",")}` });
}

export function setGlide(patch: Partial<GlideSettings>, label: string) {
  history.commit(`glide: ${label}`, (d) => {
    d.glide = { ...d.glide, ...patch };
  }, { coalesce: `glide:${Object.keys(patch).join(",")}` });
}

export function toggleDoubleTapLoops() {
  history.commit(doc.doubleTapLoops ? "double-tap loops off" : "double-tap loops on", (d) => {
    d.doubleTapLoops = !d.doubleTapLoops;
  });
}

export function setQueueGap(gap: QueueGap) {
  history.commit(`next starts: ${gap}`, (d) => {
    d.queueGap = gap;
  });
}

export function setQueueDelay(sec: number) {
  history.commit("queue delay", (d) => {
    d.queueDelaySec = Math.max(0, sec);
  }, { coalesce: "queue-delay" });
}

export function setQueueFraction(fraction: number) {
  history.commit("queue fraction", (d) => {
    d.queueFraction = Math.max(0, fraction);
  }, { coalesce: "queue-fraction" });
}

export function setPlaybackRate(rate: number) {
  history.commit("playback rate", (d) => {
    d.playbackRate = Math.min(8, Math.max(0.01, rate));
  }, { coalesce: "playback-rate" });
}

export function setDoubleTap(patch: { doubleTapMs?: number; doubleTapRadiusPx?: number }) {
  history.commit(patch.doubleTapMs !== undefined ? "double-tap time" : "double-tap radius", (d) => {
    if (patch.doubleTapMs !== undefined) d.doubleTapMs = Math.max(50, patch.doubleTapMs);
    if (patch.doubleTapRadiusPx !== undefined) d.doubleTapRadiusPx = Math.max(1, patch.doubleTapRadiusPx);
  }, { coalesce: `double-tap:${Object.keys(patch).join(",")}` });
}

export function setDragSpeedPx(px: number) {
  history.commit("drag speed", (d) => {
    d.dragSpeedPx = Math.max(10, px);
  }, { coalesce: "drag-speed" });
}

export function setDragMacroPx(px: number) {
  history.commit("drag macro 2", (d) => {
    d.dragMacroPx = Math.max(10, px);
  }, { coalesce: "drag-macro" });
}

export function setInstrument(instrument: InstrumentKind) {
  if (instrument === doc.instrument) return;
  history.commit("instrument", (d) => {
    d.instrument = instrument;
  });
}

export function setCircuitPatch(patch: CircuitPatch, gesture?: number) {
  history.commit(gesture === undefined ? "synth preset" : "synth parameter", (d) => {
    d.circuit = patch;
  }, gesture === undefined ? {} : { coalesce: `circuit:${gesture}` });
}
