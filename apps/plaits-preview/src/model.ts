// The project document: up to four instrument instances (the session grid's
// columns), each a Plaits synth or LXR-02 drum voices with a patch and a
// column of clip slots, one per scene (the grid's rows); plus the shared tempo
// and launch quantization. A valtio proxy
// for the UI; the audio engine reads immutable snapshots of it (engine.ts).
import { proxy } from "valtio";
import type { PianoRollNote } from "./pianoRoll/types";

export const MAX_INSTANCES = 4;
/** One per slot, so an instance keeps its colour wherever its tab moves. */
export const INSTANCE_COLORS = ["#ff9a3c", "#4fb3ff", "#7bd88f", "#e86fd8"];
export const DEFAULT_LOOP_BEATS = 16;
export const DEFAULT_SCENES = 8;
/** Shades a column's clips cycle through (clipColor). */
export const SHADES = 6;

export interface Clip {
  id: string;
  name: string;
  /** Which shade of its column's colour (0..SHADES-1); see clipColor. */
  shade: number;
  notes: PianoRollNote[];
  /** Loop length in beats; a playing clip loops on its own from where it was launched. */
  loopLength: number;
}

/** The instrument an instance plays: its engine (engine.ts) and editor (EditorHost.tsx). */
export type SynthKind = "plaits" | "lxr" | "sixsines" | "circuit";
export const SYNTHS: { kind: SynthKind; label: string; prefix: string }[] = [
  { kind: "plaits", label: "Plaits", prefix: "Plaits" },
  { kind: "lxr", label: "LXR Drums", prefix: "LXR" },
  { kind: "sixsines", label: "Six Sines", prefix: "Sines" },
  { kind: "circuit", label: "Circuit Synth", prefix: "Circuit" },
];
/** Each instrument's Tempo parameter (tempo-synced LFOs follow the transport); Six Sines and Circuit Synth have none. */
export const TEMPO_PARAM: Record<SynthKind, number | null> = { plaits: 19, lxr: 3, sixsines: null, circuit: null };
/** `values` with the transport tempo written into the instrument's Tempo parameter, if it has one. */
export function withTempo(synth: SynthKind, values: Record<string, number>, tempo: number): Record<string, number> {
  const param = TEMPO_PARAM[synth];
  return param === null ? values : { ...values, [param]: tempo };
}

export interface StashedPatch {
  values: Record<string, number>;
  patchName?: string;
  /** Six Sines: the native preset the values are changes to (undefined = its Init). */
  preset?: string;
}

/** An audio effect in a chain (packages/fx): its patch, by parameter key. */
export interface Effect {
  id: string;
  /** Which one: a kind of packages/fx/catalog.js. */
  kind: string;
  /** Only the values off their default. */
  values: Record<string, number>;
  /** Structured state, for effects that have some (a delay network). */
  data?: unknown;
  patchName: string;
  off?: boolean;
  /** Effects with a sidechain: the instance that drives it (its dry sound); none = the effect's own input. */
  key?: string;
}

export interface Instance {
  id: string;
  name: string;
  color: string;
  synth: SynthKind;
  /** The patch: the instrument's parameter values by id (only those off their default). */
  values: Record<string, number>;
  /** The editor's patch name (factory preset, or "Untitled"). */
  patchName?: string;
  /**
   * Six Sines only: the native preset (.sxsnp XML) last loaded or edited as a
   * whole (factory preset, wavetable, name); `values` are then the parameters
   * changed since, by id. Undefined = the Init preset.
   */
  preset?: string;
  /** The patch of an instrument switched away from, restored on switching back. */
  stash?: Partial<Record<SynthKind, StashedPatch>>;
  /** Clip slots by scene index (null = empty); as long as PreviewDoc.scenes. */
  clips: (Clip | null)[];
  /** The effects its sound goes through, in order. */
  fx?: Effect[];
  mute: boolean;
  solo: boolean;
}

export interface Scene {
  id: string;
  name: string;
}

/** Launch quantization: beats to the next boundary, 0 = immediately. */
export const QUANTIZE_OPTIONS: { value: string; label: string; beats: number }[] = [
  { value: "none", label: "None", beats: 0 },
  { value: "8bar", label: "8 Bars", beats: 32 },
  { value: "4bar", label: "4 Bars", beats: 16 },
  { value: "2bar", label: "2 Bars", beats: 8 },
  { value: "1bar", label: "1 Bar", beats: 4 },
  { value: "1/2", label: "1/2", beats: 2 },
  { value: "1/4", label: "1/4", beats: 1 },
  { value: "1/8", label: "1/8", beats: 0.5 },
  { value: "1/16", label: "1/16", beats: 0.25 },
];
export const quantizeBeats = (value: string) => QUANTIZE_OPTIONS.find((option) => option.value === value)?.beats ?? 4;

export interface PreviewDoc {
  sequence: string[];
  version: 2;
  tempo: number;
  /** Launch quantization (QUANTIZE_OPTIONS value). */
  quantize: string;
  /** The instance whose patch the editor shows and live input plays. */
  focused: string;
  scenes: Scene[];
  instances: Instance[];
  /** The effects on everything together. */
  fx?: Effect[];
}

let counter = 0;
export const newId = (prefix = "p") => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;

export function newScene(): Scene {
  return { id: newId("s"), name: "" };
}

export function newClip(shade: number, name = ""): Clip {
  return { id: newId("c"), name, shade, notes: [], loopLength: DEFAULT_LOOP_BEATS };
}

/** A fresh patch for an instrument at the transport tempo (synced LFOs follow it; store.ts setTempo). */
export const initPatch = (synth: SynthKind, tempo: number): StashedPatch =>
  ({ values: tempo === 120 ? {} : withTempo(synth, {}, tempo), patchName: "Init" });

export function newInstance(taken: Instance[], tempo = 120, scenes = DEFAULT_SCENES, synth: SynthKind = "plaits"): Instance {
  const usedColors = new Set(taken.map((instance) => instance.color));
  const color = INSTANCE_COLORS.find((c) => !usedColors.has(c)) ?? INSTANCE_COLORS[taken.length % INSTANCE_COLORS.length];
  const usedNames = new Set(taken.map((instance) => instance.name));
  const prefix = SYNTHS.find((s) => s.kind === synth)!.prefix;
  let n = 1;
  while (usedNames.has(`${prefix} ${n}`)) n += 1;
  return {
    id: newId(),
    name: `${prefix} ${n}`,
    color,
    synth,
    ...initPatch(synth, tempo),
    clips: Array.from({ length: scenes }, () => null),
    mute: false,
    solo: false,
  };
}

export function emptyDoc(): PreviewDoc {
  const first = newInstance([]);
  first.clips[0] = newClip(0);
  return {
    sequence: [""],
    version: 2,
    tempo: 120,
    quantize: "1bar",
    focused: first.id,
    scenes: Array.from({ length: DEFAULT_SCENES }, newScene),
    instances: [first],
  };
}

/** Version 1 (one clip per instance) or 2. */
export function isPreviewDoc(value: unknown): value is PreviewDoc {
  const doc = value as { version?: number; tempo?: unknown; instances?: unknown[] };
  if (!doc || typeof doc !== "object" || typeof doc.tempo !== "number" || !Array.isArray(doc.instances)) return false;
  if (doc.instances.length === 0 || doc.instances.length > MAX_INSTANCES) return false;
  if (doc.version === 1) return doc.instances.every((i) => !!(i as { clip?: { notes?: unknown } }).clip?.notes);
  return doc.version === 2 && Array.isArray((doc as PreviewDoc).scenes) &&
    (doc as PreviewDoc).instances.every((i) => typeof i.id === "string" && Array.isArray(i.clips));
}

/** A loaded document in the current shape: version 1's single clip becomes scene 1's. */
export function migrateDoc(input: PreviewDoc): PreviewDoc {
  const raw = input as unknown as { version: number; instances: (Instance & { clip?: { notes: PianoRollNote[]; loopLength: number } })[] };
  if (raw.version !== 1) return normalizeDoc(input);
  const scenes = Array.from({ length: DEFAULT_SCENES }, newScene);
  return normalizeDoc({
    sequence: [""],
    version: 2,
    tempo: input.tempo,
    quantize: "1bar",
    focused: input.focused,
    scenes,
    instances: raw.instances.map(({ clip, ...instance }) => ({
      ...instance,
      clips: scenes.map((_, row) =>
        row === 0 && clip ? { id: newId("c"), name: "", shade: 0, notes: clip.notes, loopLength: clip.loopLength } : null),
    })),
  });
}

/** Every column as long as the scene list; instances from before LXR are Plaits. */
function normalizeDoc(next: PreviewDoc): PreviewDoc {
  for (const instance of next.instances) {
    instance.clips = next.scenes.map((_, row) => instance.clips[row] ?? null);
    instance.synth ??= "plaits";
  }
  if (!Array.isArray(next.sequence) || !next.sequence.length || !next.sequence.every(s => typeof s === "string")) next.sequence = [""];
  next.quantize ??= "1bar";
  return next;
}

export const doc = proxy<PreviewDoc>(emptyDoc());

export function replaceDoc(next: PreviewDoc) {
  const migrated = migrateDoc(next);
  doc.sequence = migrated.sequence;
  doc.version = 2;
  doc.tempo = migrated.tempo;
  doc.quantize = migrated.quantize;
  doc.scenes = migrated.scenes;
  doc.instances = migrated.instances;
  doc.fx = migrated.fx ?? [];
  doc.focused = migrated.instances.some((instance) => instance.id === migrated.focused) ? migrated.focused : migrated.instances[0].id;
}

/** Whose effects: an instance's, or the master's. */
export type ChainId = string;
export const MASTER: ChainId = "master";
export const chainOf = (d: Pick<PreviewDoc, "instances" | "fx">, chain: ChainId): Effect[] =>
  (chain === MASTER ? d.fx : d.instances.find((instance) => instance.id === chain)?.fx) ?? [];

/** An effect wherever it is. */
export function findEffect(d: Pick<PreviewDoc, "instances" | "fx">, id: string): { chain: ChainId; index: number; effect: Effect } | null {
  for (const chain of [MASTER, ...d.instances.map((instance) => instance.id)]) {
    const effects = chainOf(d, chain);
    const index = effects.findIndex((effect) => effect.id === id);
    if (index >= 0) return { chain, index, effect: effects[index] };
  }
  return null;
}

export function focusedInstance(): Instance {
  return doc.instances.find((instance) => instance.id === doc.focused) ?? doc.instances[0];
}

/** Where a clip sits: its column (instance) and row (scene), or null. */
export function locateClip(d: Pick<PreviewDoc, "instances">, clipId: string): { col: number; row: number; instance: Instance; clip: Clip } | null {
  for (let col = 0; col < d.instances.length; col += 1) {
    const instance = d.instances[col];
    const row = instance.clips.findIndex((clip) => clip?.id === clipId);
    if (row >= 0) return { col, row, instance, clip: instance.clips[row]! };
  }
  return null;
}

/** A shade of the column colour: shade 0 is the colour itself, then alternately lighter and darker. */
export function clipColor(base: string, shade: number): string {
  const steps = [0, 0.28, -0.25, 0.5, -0.42, 0.68];
  const amount = steps[((shade % SHADES) + SHADES) % SHADES];
  const n = parseInt(base.slice(1), 16);
  const channel = (value: number) => Math.round(amount >= 0 ? value + (255 - value) * amount : value * (1 + amount));
  const r = channel((n >> 16) & 255), g = channel((n >> 8) & 255), b = channel(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/** The least-used shade in a column, for a new or arriving clip. */
export function freeShade(column: readonly (Clip | null)[], except?: string): number {
  const counts = new Array(SHADES).fill(0);
  for (const clip of column) if (clip && clip.id !== except) counts[clip.shade % SHADES] += 1;
  return counts.indexOf(Math.min(...counts));
}

/** A clip's display name: its own, or the scene row it sits in. */
export const clipLabel = (clip: Pick<Clip, "name">, row: number) => clip.name || `Clip ${row + 1}`;

/** Audible under mute/solo: any solo silences every instance not soloed. */
export function audible(instance: Pick<Instance, "mute" | "solo">, all: readonly Pick<Instance, "solo">[]): boolean {
  if (all.some((other) => other.solo)) return instance.solo;
  return !instance.mute;
}

/** Live, per-frame-ish state the UI shows but never saves. */
export const ui = proxy({
  /** Where the instruments and effects run: this page's Wasm, or the native CLAP host. */
  where: "browser" as "browser" | "native",
  audio: "off" as "off" | "starting" | "on" | "error",
  audioError: "",
  playing: false,
  sequencing: false,
  sequenceError: "",
  /** Sounding voices per instance id. */
  voices: {} as Record<string, number>,
  midiInputs: [] as string[],
  midiInput: "" as string,
  midiError: "",
  computerKeys: true,
  octave: 0,
  /** The effect whose editor is open. */
  effect: null as string | null,
});
