// The melody, and how a touch becomes a slice of it.
//
// Melody: two octaves of C major going up, C4 to C6. A note on a degree
// followed by a whole step (1 2 4 5 6) is an 8th; one followed by a half step
// (3 7) is a 16th. The top C closes it as an 8th. Positions and durations
// are in beats (quarter notes); the loop is as long as the last note's end,
// and slices wrap around it.
import type { PianoRollNote } from "./pianoRoll/types";
import type { InstrumentDoc } from "../../shared/instrument/instrument";
import type { SynthPatch } from "./shared/sixSines/synth";
import { defaultCircuitPatch } from "./circuitPatch";
import { blankPresets } from "../../shared/presets";
import { placeOnsets, type QuantizeMode } from "../../shared/transport";
import splitSweepPatch from "./splitSweepPatch.json";

export type PlayMode = "queue" | "together";

/**
 * Queue mode: when the next slice starts. end: when the one before ends.
 * time: `queueDelaySec` after the one before started. fraction:
 * `queueFraction` of the one before's length after it started.
 */
export type QueueGap = "end" | "time" | "fraction";
export const QUEUE_GAPS: QueueGap[] = ["end", "time", "fraction"];

export type QueuedMode = "none" | "drone" | "repeat";
export const QUEUED_MODES: QueuedMode[] = ["none", "drone", "repeat"];

/**
 * What a touch sounds while it waits in the queue (until its own slice starts),
 * on a second, quieter engine. Its pitch is the melody note under its x.
 * Rates go with height, from the bottom (min) to the top (max), unquantized.
 */
export interface QueuedSettings {
  mode: QueuedMode;
  /** Level of the queued engine, dB (the slices play at 0 dB). */
  levelDb: number;
  /** drone: how far the volume LFO dips below the level, dB (0 = no pulse). */
  depthDb: number;
  /** drone: the volume LFO's rate range. */
  lfoMinHz: number;
  lfoMaxHz: number;
  /** repeat: notes per second. */
  repeatMinHz: number;
  repeatMaxHz: number;
}

export interface SketchDoc extends InstrumentDoc {
  version: 1;
  bpm: number;
  /**
   * How fast the playhead moves through a slice, times the tempo (0.25 = 4×
   * slower). A touch's height still picks how much of the melody the slice
   * covers; this only stretches how long it takes to play.
   */
  playbackRate: number;
  /**
   * Grid steps per beat, in heard time (0 = off): starts wait for a line of the
   * page's transport and slice lengths are whole steps.
   */
  quantize: number;
  /** length: the notes stretch evenly to fit the length. notes: they snap to the grid too. */
  quantizeMode: QuantizeMode;
  notes: PianoRollNote[];
  queued: QueuedSettings;
  /**
   * Drag drops: while a pointer is held, a touch is dropped where it is this
   * many times a second (the press itself is the first). 0 = off. Simulates
   * fast multi-touch with a mouse. Not scaled by the tempo.
   */
  dragRateHz: number;
  /**
   * Voices sounding on the same pitch at once (overlapping slice notes, stacked
   * drones, repeats) fan out like a synth's spread: slot 0, +1, -1, +2, -2 ...,
   * each step detuned by `cents` and panned `stereo` further out (0..1 of the
   * way to the side per step), sharp to the right, flat to the left.
   */
  spread: SpreadSettings;
  /** Glide: each slice plays as one held note that glides from pitch to pitch. */
  glide: GlideSettings;
  /** Debug view: the playing slice's edges and a playhead on the canvas. */
  debug: boolean;
  /**
   * queue: a touch's slice waits for the ones before it. together: every
   * touch's slice starts at once, alongside whatever is playing.
   */
  playMode: PlayMode;
  /** A double tap leaves its slice looping; a double tap on a loop's dot removes it. */
  doubleTapLoops: boolean;
  /** Two presses within this many ms ... */
  doubleTapMs: number;
  /** ... and this many CSS pixels of each other are a double tap (also the reach for hitting a loop's dot). */
  doubleTapRadiusPx: number;
  /** Dragging up from a press speeds its slice up: ×2 for every this many px (down counts as 0). */
  dragSpeedPx: number;
  /** Dragging right from a press sets its slice's Macro 2 offset: 0..1 over this many px (left counts as 0). */
  dragMacroPx: number;
  queueGap: QueueGap;
  /** Seconds (not scaled by the tempo). */
  queueDelaySec: number;
  queueFraction: number;
  /** The preset slots under the presentation (null: blank). */
  presets: (Preset | null)[];
}

/**
 * A loop as a preset keeps it: where it was tapped and how it was dragged, not
 * how long it lasted, so it plays to whatever quantize is on when it comes in.
 */
export interface PresetLoop {
  x: number;
  y: number;
  speed: number;
  macro2: number;
}

/** What a preset holds: the melody and the loops playing over it. */
export interface Preset {
  notes: PianoRollNote[];
  loops: PresetLoop[];
}

export interface SpreadSettings {
  cents: number;
  stereo: number;
}

export const DEFAULT_SPREAD: SpreadSettings = { cents: 8, stereo: 0.35 };

/**
 * Glide (legato): a slice is one note, held from its first note's start to its
 * last note's end, its pitch gliding to each next note. A glide lasts `ms`;
 * `after` of it (0..1) falls after the next note's start, the rest before it
 * (at the end of the note before).
 */
export interface GlideSettings {
  on: boolean;
  ms: number;
  after: number;
}

export const DEFAULT_GLIDE: GlideSettings = { on: false, ms: 80, after: 0.2 };

/** A spread slot's tuning (semitones) and CLAP pan (0 left .. 0.5 centre .. 1 right). */
export function spreadOffsets(slot: number, spread: SpreadSettings): { tuning: number; pan: number } {
  if (slot === 0) return { tuning: 0, pan: 0.5 };
  const side = slot % 2 ? 1 : -1;
  const step = Math.ceil(slot / 2);
  return { tuning: (side * step * spread.cents) / 100, pan: 0.5 + 0.5 * side * Math.min(1, step * spread.stereo) };
}

export const DEFAULT_QUEUED: QueuedSettings = {
  mode: "drone",
  levelDb: -8,
  depthDb: 10,
  lfoMinHz: 0.05,
  lfoMaxHz: 6,
  repeatMinHz: 0.25,
  repeatMaxHz: 12,
};

/** Rate from a touch's height: y is 0 at the top, so height is 1 - y. Linear between min and max. */
export function rateAt(yNorm: number, min: number, max: number): number {
  const height = 1 - Math.min(1, Math.max(0, yNorm));
  return min + (max - min) * height;
}

/** The melody note at x (0..1 across the loop): the one with the latest onset at or before it, wrapping. */
export function pitchAt(notes: readonly TimedNote[], xNorm: number): number | null {
  const loop = loopLength(notes);
  if (!notes.length || loop <= 0) return null;
  const beat = xNorm * loop;
  let best: TimedNote | null = null;
  let bestBack = Infinity;
  for (const note of notes) {
    const back = (((beat - note.position) % loop) + loop) % loop;
    if (back < bestBack - 1e-9 || (Math.abs(back - bestBack) < 1e-9 && best && note.pitch > best.pitch)) {
      best = note;
      bestBack = back;
    }
  }
  return best?.pitch ?? null;
}

const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];
const EIGHTH = 0.5;
const SIXTEENTH = 0.25;
const START_PITCH = 60;
const OCTAVES = 2;
/** What timing needs of a note (readonly valtio snapshots fit). */
export type TimedNote = Pick<PianoRollNote, "id" | "pitch" | "position" | "duration">;

export const DEFAULT_BPM = 100;
export const DEFAULT_DRAG_RATE_HZ = 8;
/**
 * The tempo the queued rates are given at. The tempo scales every speed: the
 * slices (their lengths are in beats), the drone LFOs and the repeats (set in
 * Hz / per second at this tempo; 200 bpm plays them twice as fast).
 */
export const REFERENCE_BPM = 100;
export const speedOf = (bpm: number) => bpm / REFERENCE_BPM;
export const DEFAULT_PLAYBACK_RATE = 0.25;
/** Seconds per beat while a slice plays: the tempo times the playback rate. */
export const sliceSecPerBeat = (d: { bpm: number; playbackRate: number }) => 60 / (d.bpm * d.playbackRate);
export const VELOCITY = 100;

export function defaultMelody(): PianoRollNote[] {
  const notes: PianoRollNote[] = [];
  let pitch = START_PITCH;
  let position = 0;
  for (let i = 0; i <= OCTAVES * 7; i++) {
    const step = MAJOR_STEPS[i % 7];
    // The top note has no step after it; it is the tonic, an 8th.
    const duration = i === OCTAVES * 7 || step === 2 ? EIGHTH : SIXTEENTH;
    notes.push({ id: `m${i}`, pitch, position, duration, velocity: VELOCITY });
    position += duration;
    pitch += step;
  }
  return notes;
}

export function defaultDoc(): SketchDoc {
  return {
    version: 1,
    bpm: DEFAULT_BPM,
    playbackRate: DEFAULT_PLAYBACK_RATE,
    quantize: 0,
    quantizeMode: "length",
    notes: defaultMelody(),
    // The split-sweep project's patch: parameter values over the init preset.
    synth: structuredClone(splitSweepPatch) as SynthPatch,
    instrument: "sixsines",
    circuit: defaultCircuitPatch(),
    queued: { ...DEFAULT_QUEUED },
    dragRateHz: DEFAULT_DRAG_RATE_HZ,
    spread: { ...DEFAULT_SPREAD },
    glide: { ...DEFAULT_GLIDE },
    debug: true,
    playMode: "queue",
    doubleTapLoops: true,
    doubleTapMs: 600,
    doubleTapRadiusPx: 50,
    dragSpeedPx: 120,
    dragMacroPx: 300,
    queueGap: "end",
    queueDelaySec: 0.25,
    queueFraction: 0.5,
    presets: blankPresets(),
  };
}

/** Loop length in beats: the end of the last note. */
export function loopLength(notes: readonly TimedNote[]): number {
  return notes.reduce((end, note) => Math.max(end, note.position + note.duration), 0);
}

/** Shortest and longest slice, in beats: a 16th at the top, a half note at the bottom. */
export const MIN_SLICE_BEATS = 0.25;
export const MAX_SLICE_BEATS = 2;

/** Slice width from the touch's height (0 top .. 1 bottom), exponential: equal height per halving. */
export function sliceWidthBeats(yNorm: number): number {
  const y = Math.min(1, Math.max(0, yNorm));
  return MIN_SLICE_BEATS * (MAX_SLICE_BEATS / MIN_SLICE_BEATS) ** y;
}

/** Semitones shown above and below the melody (also how far past its ends one drag can take a note). */
const ROLL_MARGIN = 3;

export interface PitchRange {
  low: number;
  high: number;
}

/** The pitches the canvas spans, top to bottom. */
export function pitchRange(notes: readonly TimedNote[]): PitchRange {
  const pitches = notes.map((note) => note.pitch);
  return { low: Math.min(...pitches) - ROLL_MARGIN, high: Math.max(...pitches) + ROLL_MARGIN };
}

/** A semitone's height on the canvas (0..1). */
export const rowHeight = (range: PitchRange) => 1 / (range.high - range.low + 1);

/** A pitch's height on the canvas, 0 top .. 1 bottom. */
export const pitchY = (range: PitchRange, pitch: number) => (range.high - pitch + 0.5) * rowHeight(range);

/** The note whose horizontal line is drawn at x (0..1): the last to start at or before it, wrapping (as drawRoll). */
export function noteLineAt<T extends TimedNote>(notes: readonly T[], x: number): T | null {
  const sorted = [...notes].sort((a, b) => a.position - b.position);
  const beat = x * loopLength(notes);
  return sorted.filter((note) => note.position <= beat).at(-1) ?? sorted.at(-1) ?? null;
}

export interface SliceNote {
  /** The melody note it is (part of). */
  id: string;
  pitch: number;
  /** Beats from the slice's start. */
  offset: number;
  duration: number;
}

/**
 * The notes sounding in [start, start + width), with the melody repeated
 * every `loop` beats (so a slice past either end wraps). A note already
 * sounding at the start plays the rest of its length; one still sounding at
 * the end is cut off there.
 */
export function sliceNotes(notes: readonly TimedNote[], loop: number, start: number, width: number): SliceNote[] {
  if (loop <= 0) return [];
  const end = start + width;
  const out: SliceNote[] = [];
  for (let k = Math.floor(start / loop) - 1; k <= Math.floor(end / loop) + 1; k++) {
    for (const note of notes) {
      const s = Math.max(note.position + k * loop, start);
      const e = Math.min(note.position + note.duration + k * loop, end);
      if (e - s > 1e-6) out.push({ id: note.id, pitch: note.pitch, offset: s - start, duration: e - s });
    }
  }
  return out.sort((a, b) => a.offset - b.offset);
}

/**
 * A slice's notes snapped to a grid of `steps` steps over its `width` beats.
 * Onsets go to the nearest step; ones that share a step split it evenly, and
 * neighbours in it on the same pitch merge (placeOnsets). Notes that start
 * together stay together. A note that led straight into another still does;
 * any other end goes to the nearest step after its start.
 */
export function snapSliceNotes(notes: readonly SliceNote[], width: number, steps: number): SliceNote[] {
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const perBeat = steps / width;
  const chords: { offset: number; notes: SliceNote[] }[] = [];
  for (const note of notes) {
    const last = chords[chords.length - 1];
    if (last && near(last.offset, note.offset)) last.notes.push(note);
    else chords.push({ offset: note.offset, notes: [note] });
  }
  const pitches = chords.map((chord) => chord.notes.map((note) => note.pitch).sort((a, b) => a - b).join());
  const placed = placeOnsets(chords.map((chord) => chord.offset * perBeat), (a, b) => pitches[a] === pitches[b], steps - 1);
  const endOf = (end: number) => {
    if (end > width - 1e-6) return steps;
    const into = chords.findIndex((chord) => near(chord.offset, end));
    return into >= 0 ? placed[into].at : Math.round(end * perBeat);
  };
  const out: SliceNote[] = [];
  chords.forEach((chord, i) => {
    const { at, slot, owner } = placed[i];
    if (owner !== i) return;
    const merged = chords.filter((_, j) => placed[j].owner === i).flatMap((c) => c.notes);
    for (const note of chord.notes) {
      const end = Math.max(...merged.filter((n) => n.pitch === note.pitch).map((n) => n.offset + n.duration));
      let off = endOf(end);
      if (off <= at + 1e-9) off = at + slot;
      out.push({ id: note.id, pitch: note.pitch, offset: at / perBeat, duration: (off - at) / perBeat });
    }
  });
  return out;
}
