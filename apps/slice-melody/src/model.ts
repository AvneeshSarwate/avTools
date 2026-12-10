// The melody, and how a touch becomes a slice of it.
//
// Melody: two octaves of C major going up, C4 to C6. A note on a degree
// followed by a whole step (1 2 4 5 6) is an 8th; one followed by a half step
// (3 7) is a 16th. The top C closes it as an 8th. Positions and durations
// are in beats (quarter notes); the loop is as long as the last note's end,
// and slices wrap around it.
import type { PianoRollNote } from "./shared/pianoRoll/types";
import type { SynthPatch } from "./shared/sixSines/synth";
import splitSweepPatch from "./splitSweepPatch.json";

export interface SketchDoc {
  version: 1;
  bpm: number;
  notes: PianoRollNote[];
  synth: SynthPatch;
}

const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];
const EIGHTH = 0.5;
const SIXTEENTH = 0.25;
const START_PITCH = 60;
const OCTAVES = 2;
/** What timing needs of a note (readonly valtio snapshots fit). */
export type TimedNote = Pick<PianoRollNote, "pitch" | "position" | "duration">;

export const DEFAULT_BPM = 100;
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
    notes: defaultMelody(),
    // The split-sweep project's patch: parameter values over the init preset.
    synth: structuredClone(splitSweepPatch) as SynthPatch,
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

export interface SliceNote {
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
      if (e - s > 1e-6) out.push({ pitch: note.pitch, offset: s - start, duration: e - s });
    }
  }
  return out.sort((a, b) => a.offset - b.offset);
}
