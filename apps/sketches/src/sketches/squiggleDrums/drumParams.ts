// The parameters a region can set on its drum, from each engine's parameter
// table. A region stores only the values it changes (VoiceMap.params, by
// parameter id); every hit sends the voice's full set (the region's values,
// else the defaults) just before its note, so regions sharing one engine
// node each sound with their own settings.
import lxrTable from "../../../../../packages/lxr/lxr-params.json";
import plaitsTable from "../../../../../packages/plaits/plaits-params.json";
import type { VoiceMap } from "./model";

export interface DrumParam {
  id: number;
  name: string;
  /** Group heading (LXR's sections; Plaits: one group). */
  section: string;
  kind: "number" | "enum" | "toggle";
  min: number;
  max: number;
  step: number;
  default: number;
  labels?: string[];
}

interface LxrEntry { id: number; name: string; section: string; kind: string; min: number; max: number; default: number; labels?: string[] }

const LXR_SECTIONS: Record<string, string> = {
  osc: "Oscillator", pitch: "Pitch env", aeg: "Amp env", fm: "FM", modosc: "Mod osc", noise: "Noise",
  click: "Transient", filter: "Filter", velocity: "Velocity", lfo: "LFO", mix: "Mix",
};

const lxrParams: DrumParam[][] = (lxrTable as { voices: { params: LxrEntry[] }[] }).voices.map((voice) =>
  voice.params.map((p) => ({
    id: p.id,
    name: p.name,
    section: LXR_SECTIONS[p.section] ?? p.section,
    kind: p.kind === "enum" ? "enum" : p.kind === "toggle" ? "toggle" : "number",
    min: p.min,
    max: p.max,
    step: 1,
    default: p.default,
    labels: p.labels,
  })));

interface PlaitsEntry { id: number; flags: number; minValue: number; maxValue: number; defaultValue: number; name: string }
const plaitsById = new Map((plaitsTable as { parameters: PlaitsEntry[] }).parameters.map((p) => [p.id, p]));

/** Harmonics / Timbre / Morph mean different things per drum engine (from the Plaits editor). */
const PLAITS_MACRO_NAMES: Record<number, [string, string, string]> = {
  21: ["Attack / drive", "Tone", "Decay"],
  22: ["Tone ↔ noise", "Mode balance", "Decay"],
  23: ["Metal ↔ noise", "HP cutoff", "Decay"],
};
/** The Plaits parameters that matter for a drum hit. */
const PLAITS_IDS = [1, 2, 3, 12, 4, 5, 7];

function plaitsParams(engine: number): DrumParam[] {
  const names = PLAITS_MACRO_NAMES[engine];
  return PLAITS_IDS.flatMap((id) => {
    const p = plaitsById.get(id);
    if (!p) return [];
    const name = names && id >= 1 && id <= 3 ? `${p.name}: ${names[id - 1]}` : p.name;
    const stepped = (p.flags & 1) !== 0 || p.maxValue - p.minValue > 10;
    return [{ id, name, section: "Plaits", kind: "number" as const, min: p.minValue, max: p.maxValue, step: stepped ? 1 : 0.01, default: p.defaultValue }];
  });
}

const plaitsCache = new Map<number, DrumParam[]>();

export function paramsFor(map: Pick<VoiceMap, "engine" | "voice">): DrumParam[] {
  if (map.engine === "lxr") return lxrParams[map.voice] ?? [];
  let list = plaitsCache.get(map.voice);
  if (!list) plaitsCache.set(map.voice, (list = plaitsParams(map.voice)));
  return list;
}

/** The value a region plays a parameter at. */
export const paramValue = (map: VoiceMap, param: DrumParam) => map.params?.[param.id] ?? param.default;

/** How many of a voice's parameters a region has changed from the defaults. */
export function changedCount(map: VoiceMap): number {
  return paramsFor(map).filter((p) => map.params?.[p.id] !== undefined && map.params[p.id] !== p.default).length;
}
