// The squiggle-drums document and the pure pieces around it: the world the
// canvas shows, split-regions guide shapes, the drum voices a region can map
// to, and the tunable parameters (kink detection, timing, play lines).
//
// Units: everything on the canvas is in world units, a fixed 1600 × 900 (16:9)
// space the canvas scales to fit. Arc length (which sets timing) is in world
// units too, so a squiggle plays the same on any screen.

import { blankPresets } from "../../shared/presets";
import type { QuantizeMode } from "../../shared/transport";

export const WORLD_W = 1600;
export const WORLD_H = 900;
export const ASPECT = WORLD_W / WORLD_H;

/** Stroke points, flat: x, y (world units), t (seconds since the stroke began), p (pressure 0..1). */
export const PT = 4;

// ------------------------------------------------------------ guide shapes

export type GuideShape = "quadrants" | "sectors" | "bands";

export interface GuideShapeInfo {
  id: GuideShape;
  label: string;
  /** Region names, in region index order. */
  regions: string[];
}

export const GUIDE_SHAPES: GuideShapeInfo[] = [
  { id: "quadrants", label: "Quadrants", regions: ["upper right", "upper left", "lower left", "lower right"] },
  { id: "sectors", label: "Sectors (6)", regions: ["0°", "60°", "120°", "180°", "240°", "300°"] },
  { id: "bands", label: "Bands (4)", regions: ["top", "upper middle", "lower middle", "bottom"] },
];

export const shapeInfo = (shape: GuideShape) => GUIDE_SHAPES.find((s) => s.id === shape) ?? GUIDE_SHAPES[0];

const SECTORS = 6;
const BANDS = 4;

/**
 * The region under a point given relative to the guide's origin, in units of
 * the guide's half-size (so the drawn guide spans -1..1). Quadrants and
 * sectors extend past the drawn square; bands clamp to the top / bottom one.
 */
export function regionAt(shape: GuideShape, u: number, v: number): number {
  switch (shape) {
    case "quadrants":
      return v < 0 ? (u >= 0 ? 0 : 1) : (u < 0 ? 2 : 3);
    case "sectors": {
      // Counter-clockwise from +x, screen y pointing down.
      let angle = Math.atan2(-v, u);
      if (angle < 0) angle += Math.PI * 2;
      return Math.min(SECTORS - 1, Math.floor(angle / ((Math.PI * 2) / SECTORS)));
    }
    case "bands":
      return Math.max(0, Math.min(BANDS - 1, Math.floor(((v + 1) / 2) * BANDS)));
  }
}

/** Region fills, by region index. */
export const REGION_COLORS = ["#e4572e", "#2e86ab", "#f3a712", "#6a994e", "#8e5572", "#3d5a80"];

// ------------------------------------------------------------ drum voices

export type DrumEngine = "lxr" | "plaits";

/** What a region plays: an engine, its voice, the note it is played at, and (Plaits) OUT or AUX. */
export interface VoiceMap {
  engine: DrumEngine;
  /** LXR: voice type 0..4. Plaits: engine index (21 bass drum, 22 snare, 23 hi-hat). */
  voice: number;
  /** MIDI note; LXR repitches around 60 (Key Track), Plaits plays it as pitch. */
  key: number;
  /** Plaits only: the AUX (909-style) output instead of OUT (808-style). */
  aux: boolean;
  /** 0..1 */
  velocity: number;
  /** Engine parameters this region sets on each hit (by parameter id; drumParams.ts). Missing: the default. */
  params?: Record<string, number>;
}

export const LXR_VOICES = ["Kick", "Tom", "Snare", "Cymbal", "HiHat"];
export const PLAITS_VOICES: { engine: number; label: string }[] = [
  { engine: 21, label: "Bass drum" },
  { engine: 22, label: "Snare" },
  { engine: 23, label: "Hi-hat" },
];

export function voiceLabel(map: VoiceMap): string {
  if (map.engine === "lxr") return `LXR ${LXR_VOICES[map.voice] ?? "?"}`;
  const name = PLAITS_VOICES.find((v) => v.engine === map.voice)?.label ?? "?";
  return `Plaits ${name} ${map.aux ? "909" : "808"}`;
}

/** A few letters for canvas labels. */
export function voiceShort(map: VoiceMap): string {
  if (map.engine === "lxr") return ["KK", "TM", "SN", "CY", "HH"][map.voice] ?? "?";
  return ({ 21: "bd", 22: "sd", 23: "hh" } as Record<number, string>)[map.voice] ?? "?";
}

const lxr = (voice: number, key = 60, velocity = 0.9): VoiceMap => ({ engine: "lxr", voice, key, aux: false, velocity });

/**
 * How a guide's regions sound. drums: each region its own drum (mappings).
 * pitched: one drum for the whole squiggle, each region a note on it (pitched).
 */
export type GuideMode = "drums" | "pitched";
export const GUIDE_MODES: { id: GuideMode; label: string }[] = [
  { id: "drums", label: "Drum per region" },
  { id: "pitched", label: "One drum, pitch per region" },
];

/** Pitched mode, per guide shape: the drum (its key unused) and each region's note. */
export interface PitchedVoice {
  voice: VoiceMap;
  keys: number[];
}

export function defaultPitched(): Record<GuideShape, PitchedVoice> {
  return {
    // upper right, upper left, lower left, lower right: higher at the top
    quadrants: { voice: lxr(1), keys: [67, 64, 57, 60] },
    sectors: { voice: lxr(1), keys: [60, 62, 64, 67, 69, 72] },
    // top to bottom
    bands: { voice: lxr(1), keys: [72, 67, 64, 60] },
  };
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
/** MIDI note name, C4 = 60. */
export const noteName = (key: number) => `${NOTE_NAMES[((key % 12) + 12) % 12]}${Math.floor(key / 12) - 1}`;

/** What each region of a guide plays. */
export function regionVoices(doc: Pick<SketchDoc, "mappings" | "pitched">, shape: GuideShape, mode: GuideMode = "drums"): VoiceMap[] {
  if (mode === "pitched") {
    const pitched = doc.pitched[shape];
    return pitched.keys.map((key) => ({ ...pitched.voice, key }));
  }
  return doc.mappings[shape] ?? [];
}

/** A region's label on the canvas: the drum (drums mode) or the note (pitched). */
export const regionLabel = (map: VoiceMap, mode: GuideMode = "drums") => (mode === "pitched" ? noteName(map.key) : voiceShort(map));

export function defaultMappings(): Record<GuideShape, VoiceMap[]> {
  return {
    // upper right, upper left, lower left, lower right
    quadrants: [lxr(4), lxr(2), lxr(0), lxr(1)],
    sectors: [lxr(4), lxr(1, 67), lxr(2), lxr(0), lxr(1, 55), lxr(3)],
    // top to bottom
    bands: [lxr(4), lxr(2), lxr(1), lxr(0)],
  };
}

// ------------------------------------------------------------ parameters

/** Kink detection (kinks.ts). */
export interface KinkParams {
  /** Heading at a sample is the direction across this much arc length (smooths jitter). */
  smoothPx: number;
  /** Turning is summed over a window of this much arc length around each sample. */
  windowPx: number;
  /** A peak of windowed turning at least this large (degrees) is a kink. */
  thresholdDeg: number;
  /** Kinks closer than this (arc length) keep only the stronger. */
  minSpacingPx: number;
  /** Ignore this much arc length at each end of the stroke (pen-down and lift hooks). */
  endTrimPx: number;
  /**
   * Signed: turning left and right cancel inside the window, so a hairpin or
   * a little loop counts and a fast wiggle doesn't. Absolute: every bend counts.
   */
  signed: boolean;
}

/** How arc length becomes time. */
export interface TimingParams {
  bpm: number;
  /**
   * Where hit times come from. length: the arc length between kinks
   * (pxPerBeat). recorded: when each kink was drawn (real seconds, so the
   * phrase plays back at the speed it was drawn; quantize still applies).
   */
  source: "length" | "recorded";
  /** Arc length per beat between kinks. */
  pxPerBeat: number;
  /**
   * Grid steps per beat (0: off): plays start on a grid line of the page's
   * transport, and phrase lengths, the gaps between phrases and whole passes
   * are whole steps.
   */
  quantize: number;
  /** length: a phrase's hits stretch evenly to fit its length. notes: they snap to the grid too. */
  quantizeMode: QuantizeMode;
  /** Time starts at the first kink (the lead-in is silent and dropped) or at the stroke's start. */
  fromFirstKink: boolean;
  /** Velocity follows pen pressure at the kink. */
  pressureVelocity: boolean;
}

/** Play lines: loop detection and playback. */
export interface LineParams {
  /** A loop needs at least this much arc length (smaller ones are ignored as jitter). */
  minLoopPx: number;
  /** A line passing within this distance of a squiggle's centre triggers it. */
  triggerRadiusPx: number;
  /** Triggers within this much arc length of each other play together. */
  groupPx: number;
  /** The dot waits at a trigger for its phrases to finish (off: they start and the dot carries on). */
  holdAtHits: boolean;
  /** An empty loop is a rest: its arc length per beat. */
  restPxPerBeat: number;
  /** The dot's speed along the line between loops (world units per second). */
  travelPxPerSec: number;
}

export function defaultKinkParams(): KinkParams {
  return { smoothPx: 8, windowPx: 36, thresholdDeg: 90, minSpacingPx: 28, endTrimPx: 8, signed: true };
}
export function defaultTimingParams(): TimingParams {
  return { bpm: 110, source: "length", pxPerBeat: 160, quantize: 4, quantizeMode: "notes", fromFirstKink: true, pressureVelocity: false };
}
export function defaultLineParams(): LineParams {
  return { minLoopPx: 120, triggerRadiusPx: 60, groupPx: 30, holdAtHits: true, restPxPerBeat: 380, travelPxPerSec: 700 };
}

/** What play lines are drawn in, greys and dark tints: all darker than the regions' colours, and far enough apart to tell lines from each other. */
const LINE_INKS = ["#101010", "#707070", "#343434", "#8a8a8a", "#545454", "#5b1f66", "#0d4f4c", "#63390f", "#1d2c6b", "#74122f"];

/** An ink for a new line: one of those the fewest `lines` have, at random (`random`: 0..1). */
export function pickInk(lines: readonly Pick<PlayLine, "ink">[], random = 0): string {
  const uses = LINE_INKS.map((ink) => lines.filter((line) => line.ink === ink).length);
  const free = LINE_INKS.filter((_, i) => uses[i] === Math.min(...uses));
  return free[Math.floor(random * free.length)];
}

// ------------------------------------------------------------ document

export interface Squiggle {
  id: string;
  /** Guide origin, world units. The guide is stored with the squiggle and moves with it. */
  x: number;
  y: number;
  shape: GuideShape;
  /** How its regions sound (absent in older files: drums). */
  mode?: GuideMode;
  /** Guide half-size, world units. */
  size: number;
  /** Stroke points relative to the guide origin (flat, PT per point). */
  points: number[];
}

export interface PlayLine {
  id: string;
  /** Its colour, one of LINE_INKS. Files from before it get one on load (normalizeDoc). */
  ink: string;
  /** World units (flat, PT per point). */
  points: number[];
}

/** What a preset holds: everything on the canvas, and which of its play lines are looping. */
export interface Preset {
  squiggles: Squiggle[];
  lines: PlayLine[];
  /** Ids of the lines that are on. */
  on: string[];
}

export interface SketchDoc {
  version: 1;
  squiggles: Squiggle[];
  lines: PlayLine[];
  /** The guide new strokes are drawn over. */
  guideShape: GuideShape;
  guideMode: GuideMode;
  guideSize: number;
  mappings: Record<GuideShape, VoiceMap[]>;
  pitched: Record<GuideShape, PitchedVoice>;
  kink: KinkParams;
  timing: TimingParams;
  line: LineParams;
  /** The preset slots under the presentation (null: blank). */
  presets: (Preset | null)[];
}

export function defaultDoc(): SketchDoc {
  return {
    version: 1,
    squiggles: [],
    lines: [],
    guideShape: "quadrants",
    guideMode: "drums",
    guideSize: 200,
    mappings: defaultMappings(),
    pitched: defaultPitched(),
    kink: defaultKinkParams(),
    timing: defaultTimingParams(),
    line: defaultLineParams(),
    presets: blankPresets(),
  };
}

/** A loaded file over the defaults: missing parameters (from older files) take their defaults. */
export function normalizeDoc(data: Partial<SketchDoc> | null): SketchDoc {
  const base = defaultDoc();
  if (!data) return base;
  const mappings = { ...base.mappings };
  for (const shape of GUIDE_SHAPES) {
    const saved = data.mappings?.[shape.id];
    if (saved) mappings[shape.id] = shape.regions.map((_, i) => saved[i] ?? base.mappings[shape.id][i]);
  }
  const pitched = { ...base.pitched };
  for (const shape of GUIDE_SHAPES) {
    const saved = data.pitched?.[shape.id];
    const fallback = base.pitched[shape.id];
    if (saved) pitched[shape.id] = { voice: saved.voice ?? fallback.voice, keys: shape.regions.map((_, i) => saved.keys?.[i] ?? fallback.keys[i]) };
  }
  // Lines from before inks: a different one each, a line the same in every preset it is in.
  const inks = new Map<string, string>();
  const inked = (lines: readonly PlayLine[]) => lines.map((line) => {
    const ink = line.ink ?? inks.get(line.id) ?? pickInk([...inks.values()].map((ink) => ({ ink })));
    inks.set(line.id, ink);
    return { ...line, ink };
  });
  return {
    ...base,
    ...data,
    version: 1,
    lines: inked(data.lines ?? []),
    presets: (data.presets ?? base.presets).map((preset) => preset && { ...preset, lines: inked(preset.lines) }),
    mappings,
    pitched,
    kink: { ...base.kink, ...data.kink },
    timing: { ...base.timing, ...data.timing },
    // Only known keys (older files had `enclose`)
    line: Object.fromEntries(Object.entries(base.line).map(([k, v]) => [k, (data.line as Record<string, unknown> | undefined)?.[k] ?? v])) as unknown as LineParams,
  };
}

let counter = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

/** Points rounded for storage (0.1 unit, 1 ms, 1/100 pressure). */
export function roundPoints(points: number[]): number[] {
  return points.map((v, i) => {
    const k = i % PT;
    return k < 2 ? Math.round(v * 10) / 10 : k === 2 ? Math.round(v * 1000) / 1000 : Math.round(v * 100) / 100;
  });
}
