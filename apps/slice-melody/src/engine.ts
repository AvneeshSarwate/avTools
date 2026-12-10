// Runtime: the slice queue and the Six Sines engine that plays it.
//
// A touch queues a slice. One core-timing branch (the player) plays the queue
// in order: each slice's notes are branches that wait to their offset, sound,
// and wait out their (cut) length; a frame branch moves the slice's `progress`
// from 0 to 1 at frame times; the player waits the slice's length, then starts
// the next one. Timing changes this state; the canvas only reads it.
import { snapshot, subscribe } from "valtio";
import { SixSinesEventType } from "../../../packages/six-sines/six-sines-node.js";
import type { TimeContext } from "@avtools/core-timing";
import { audioContext } from "./shared/audio";
import { asBrowser, rootContext } from "./shared/clock";
import { SixSinesSynth } from "./shared/sixSines/synth";
import { loopLength, sliceNotes, sliceWidthBeats } from "./model";
import { doc } from "./store";

const NOTE_VELOCITY = 0.8;
const AUDITION_SEC = 0.22;
/** A note cut by a slice edge down to less than this is a click, not a note: skipped. */
const MIN_FRAGMENT_SEC = 0.015;

export interface Slice {
  id: number;
  /** Where it was touched, 0..1 across and down the canvas: the dot. */
  x: number;
  y: number;
  /** 0 until it starts playing, then up to 1 at its end. */
  progress: number;
  playing: boolean;
}

type Branch = ReturnType<TimeContext["branch"]>;

class Engine {
  /** Queued and playing slices, in play order: the canvas draws these. */
  readonly slices: Slice[] = [];
  private nextSliceId = 1;
  private nextNoteId = 1;
  private player: Branch | null = null;
  private synth: SixSinesSynth | null = null;

  /** Load the engine before any gesture (the context starts suspended), so the first touch doesn't wait on Wasm. */
  warm() {
    if (this.synth) return;
    this.synth = new SixSinesSynth(audioContext({ resume: false }));
    const sync = () => this.synth?.setPatch(snapshot(doc).synth);
    sync();
    subscribe(doc, sync);
  }

  /** From a gesture: start the audio context. */
  start() {
    this.warm();
    audioContext();
  }

  /** A touch at (x, y), 0..1 of the canvas: queue its slice. */
  touch(x: number, y: number) {
    this.start();
    this.slices.push({ id: this.nextSliceId++, x, y, progress: 0, playing: false });
    if (!this.player) {
      this.player = rootContext().branch(async (ctx) => {
        while (this.slices.length) {
          await this.play(ctx, this.slices[0]);
          this.slices.shift();
        }
        this.player = null;
      }, "slice player");
    }
  }

  private async play(ctx: TimeContext, slice: Slice) {
    // Read the melody and tempo when the slice starts, so edits apply to what is queued.
    const notes = snapshot(doc).notes;
    const loop = loopLength(notes);
    const width = sliceWidthBeats(slice.y);
    const start = slice.x * loop - width / 2;
    const secPerBeat = 60 / doc.bpm;
    const duration = width * secPerBeat;
    const t0 = ctx.time;
    slice.playing = true;

    for (const note of sliceNotes(notes, loop, start, width)) {
      if (note.duration * secPerBeat < MIN_FRAGMENT_SEC) continue;
      ctx.branch(async (n) => {
        await n.waitSec(note.offset * secPerBeat);
        const id = this.noteOn(note.pitch);
        await n.waitSec(note.duration * secPerBeat);
        this.noteOff(id, note.pitch);
      }, "slice note");
    }
    const fade = ctx.branch(async (a) => {
      const frames = asBrowser(a);
      while (true) {
        await frames.waitFrame();
        slice.progress = Math.min(1, (frames.time - t0) / duration);
      }
    }, "slice fade");

    await ctx.waitSec(duration);
    fade.cancel();
    slice.progress = 1;
  }

  private noteOn(key: number): number {
    const noteId = this.nextNoteId++;
    this.synth?.send([{ type: SixSinesEventType.noteOn, noteId, port: 0, channel: 0, key, value: NOTE_VELOCITY }]);
    return noteId;
  }

  private noteOff(noteId: number, key: number) {
    this.synth?.send([{ type: SixSinesEventType.noteOff, noteId, port: 0, channel: 0, key, value: 0 }]);
  }

  /** A short note (piano roll clicks). */
  audition(pitch: number) {
    this.start();
    rootContext().branch(async (ctx) => {
      const id = this.noteOn(pitch);
      await ctx.waitSec(AUDITION_SEC);
      this.noteOff(id, pitch);
    }, "audition");
  }

  private held = new Map<number, number>();

  /** The roll's keyboard column: held while pressed. */
  key(pitch: number, on: boolean) {
    this.start();
    const id = this.held.get(pitch);
    if (id !== undefined) {
      this.noteOff(id, pitch);
      this.held.delete(pitch);
    }
    if (on) this.held.set(pitch, this.noteOn(pitch));
  }

  /** Stop everything: the queue empties and every note is released. */
  panic() {
    this.player?.cancel();
    this.player = null;
    this.slices.length = 0;
    this.held.clear();
    this.synth?.send([{ type: SixSinesEventType.allNotesOff }]);
  }
}

export const engine = new Engine();
