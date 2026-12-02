// The project document: up to four Plaits instances, each with a patch and
// one looping clip, plus the shared tempo. A valtio proxy for the UI; the
// audio engine reads immutable snapshots of it (engine.ts).
import { proxy } from "valtio";
import type { PianoRollNote } from "./pianoRoll/types";

export const MAX_INSTANCES = 4;
/** One per slot, so an instance keeps its colour wherever its tab moves. */
export const INSTANCE_COLORS = ["#ff9a3c", "#4fb3ff", "#7bd88f", "#e86fd8"];
export const DEFAULT_LOOP_BEATS = 16;

export interface Clip {
  notes: PianoRollNote[];
  /** Loop length in beats; every clip loops on its own against the shared transport. */
  loopLength: number;
}

export interface Instance {
  id: string;
  name: string;
  color: string;
  /** The patch: Plaits parameter values by id (only those off their default). */
  values: Record<string, number>;
  /** The editor's patch name (factory preset, or "Untitled"). */
  patchName?: string;
  clip: Clip;
  mute: boolean;
  solo: boolean;
}

export interface PreviewDoc {
  version: 1;
  tempo: number;
  focused: string;
  instances: Instance[];
}

let counter = 0;
const newId = () => `p${Date.now().toString(36)}${(counter++).toString(36)}`;

export function newInstance(taken: Instance[], tempo = 120): Instance {
  const usedColors = new Set(taken.map((instance) => instance.color));
  const color = INSTANCE_COLORS.find((c) => !usedColors.has(c)) ?? INSTANCE_COLORS[taken.length % INSTANCE_COLORS.length];
  const usedNames = new Set(taken.map((instance) => instance.name));
  let n = 1;
  while (usedNames.has(`Plaits ${n}`)) n += 1;
  return {
    id: newId(),
    name: `Plaits ${n}`,
    color,
    // Synced LFOs follow the transport (App.tsx setTempo).
    values: tempo === 120 ? {} : { 19: tempo },
    patchName: "Init",
    clip: { notes: [], loopLength: DEFAULT_LOOP_BEATS },
    mute: false,
    solo: false,
  };
}

export function emptyDoc(): PreviewDoc {
  const first = newInstance([]);
  return { version: 1, tempo: 120, focused: first.id, instances: [first] };
}

export function isPreviewDoc(value: unknown): value is PreviewDoc {
  const doc = value as PreviewDoc;
  return !!doc && typeof doc === "object" && doc.version === 1 && typeof doc.tempo === "number" &&
    Array.isArray(doc.instances) && doc.instances.length > 0 && doc.instances.length <= MAX_INSTANCES &&
    doc.instances.every((instance) => typeof instance.id === "string" && !!instance.clip && Array.isArray(instance.clip.notes));
}

export const doc = proxy<PreviewDoc>(emptyDoc());

export function replaceDoc(next: PreviewDoc) {
  ui.generation += 1;
  doc.version = 1;
  doc.tempo = next.tempo;
  doc.instances = next.instances;
  doc.focused = next.instances.some((instance) => instance.id === next.focused) ? next.focused : next.instances[0].id;
}

export function focusedInstance(): Instance {
  return doc.instances.find((instance) => instance.id === doc.focused) ?? doc.instances[0];
}

/** Audible under mute/solo: any solo silences every instance not soloed. */
export function audible(instance: Pick<Instance, "mute" | "solo">, all: readonly Pick<Instance, "solo">[]): boolean {
  if (all.some((other) => other.solo)) return instance.solo;
  return !instance.mute;
}

/** Live, per-frame-ish state the UI shows but never saves. */
export const ui = proxy({
  audio: "off" as "off" | "starting" | "on" | "error",
  audioError: "",
  playing: false,
  /** Sounding voices per instance id. */
  voices: {} as Record<string, number>,
  midiInputs: [] as string[],
  midiInput: "" as string,
  midiError: "",
  computerKeys: true,
  /** Bumped when a project replaces the document (views re-hydrate). */
  generation: 0,
  octave: 0,
});
