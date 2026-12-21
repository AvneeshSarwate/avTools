// Runtime: the slice queue, the Six Sines engine that plays it, and the
// quieter second engine that sounds the touches still waiting in the queue.
//
// A touch queues a slice (doc.playMode "queue"), or starts it at once in its
// own branch ("together", so any number play over each other). One core-timing
// branch (the player) plays the queue in order: each slice's notes are branches that wait to their offset, sound,
// and wait out their (cut) length; a frame branch moves the slice's `progress`
// from 0 to 1 at frame times; the player waits the slice's length, then starts
// the next one. Timing changes this state; the canvas only reads it.
//
// Queued sounds (doc.queued.mode): a touch that has to wait sounds the melody
// note under its x from the moment it is queued until its slice starts.
//   drone   the note held, its volume on a sine LFO whose rate goes with the
//           touch's height, from the level down by `depthDb` and back,
//           starting at the top (audible from the touch). Each LFO's phase starts at
//           its own touch: nothing is on a grid.
//   repeat  the note retriggered at a rate that goes with the height.
// Spread: every note (slice notes on the main engine, drones and repeats on
// the queued one) takes the lowest free slot on its key on that engine, so
// same-pitch voices sounding at once fan out in detune and pan (spreadOn).
// The tempo scales both (rates are set at REFERENCE_BPM), read live: a tempo
// change speeds up drones and repeats already sounding, without a jump in
// phase (the LFO's phase is integrated frame to frame).
// The volume LFO is a per-note offset of Macro 4 Level, which the patch routes
// to Main Amplitude (-1..0 is about -23 dB..0 dB, so depth tops out near 23 dB;
// Six Sines ignores the CLAP volume expression). If the patch loses that route, drones still sound but
// stop pulsing.
import { snapshot, subscribe } from "valtio";
import { ClapNoteExpression, SixSinesEventType, type SixSinesEvent } from "../../../../../packages/six-sines/six-sines-node.js";
import type { TimeContext } from "@avtools/core-timing";
import { audioContext, audioOutput } from "./shared/audio";
import { asBrowser, clockNow, rootContext } from "./shared/clock";
import { SixSinesSynth } from "./shared/sixSines/synth";
import { loopLength, pitchAt, rateAt, sliceNotes, sliceWidthBeats, speedOf, spreadOffsets, type QueuedMode } from "./model";
import { doc } from "./store";

const NOTE_VELOCITY = 0.8;
const AUDITION_SEC = 0.22;
/** Glides update the tuning this often (seconds). */
const GLIDE_STEP_SEC = 0.005;
/** A note cut by a slice edge down to less than this is a click, not a note: skipped. */
const MIN_FRAGMENT_SEC = 0.015;
/** Macro 4 Level: the per-note volume offset for drones. */
const MACRO_4_LEVEL = 40750;
/** Macro 2 Level: a per-note offset set by dragging a press right. */
const MACRO_2_LEVEL = 40250;
/** repeat: a note's length at the reference tempo, at most half its period. */
const REPEAT_GATE_SEC = 0.12;

const dbToGain = (db: number) => 10 ** (db / 20);
/** The clock in ms: double taps are timed on it, so a take's replay times them the same. */
const clockMs = () => clockNow() * 1000;

/** A slice's tempo: the base tempo × playback rate × its own speed. */
const sliceBpm = (slice: Slice) => doc.bpm * doc.playbackRate * slice.speed;

/** Speed from how far a press has been dragged up (px; down counts as 0): doubles every `pxPerDoubling`. */
const dragSpeed = (upPx: number, pxPerDoubling: number) => 2 ** (Math.max(0, upPx) / Math.max(1, pxPerDoubling));

/**
 * Voices per engine. Every note has its own id, so a pitch hit again while it
 * sounds gets another voice and a note-off releases only its own; nothing is
 * stolen until this many are sounding at once.
 */
const VOICES = 256;

/**
 * The Macro 4 Level offset that turns a note down by `db` (<= 0) under this
 * patch's Macro 4 -> Main Amplitude route. Measured offline: offset m scales
 * the output by (1 + 0.585 m)^3 (0 -> 0 dB, -0.5 -> -9 dB, -1 -> -23 dB, the
 * floor), so m = (10^(db/60) - 1) / 0.585.
 */
const MACRO_4_SLOPE = 0.585;
const macroForDb = (db: number) => Math.max(-1, (10 ** (Math.min(0, db) / 60) - 1) / MACRO_4_SLOPE);

export interface Slice {
  id: number;
  /** Where it was touched, 0..1 across and down the canvas: the dot. */
  x: number;
  y: number;
  /** 0 until it starts playing, then up to 1 at its end. */
  progress: number;
  /**
   * Playback speed of this slice, times the tempo and playback rate: set by
   * dragging up from its press (dragSpeed), locked on release. A loop keeps it
   * across cycles.
   */
  speed: number;
  /** Macro 2 offset (0..1) for this slice's notes: set by dragging right from its press, locked on release. */
  macro2: number;
  /** The context playing it, while it plays: its own (cloned) tempo, so setBpm on it moves only this slice. */
  ctx?: TimeContext;
  playing: boolean;
  /** A loop (left by a double tap): plays its slice over and over until removed. */
  loop?: boolean;
  /** Set when it starts playing (the debug view draws them): its range in beats and the loop it wraps on. */
  range?: { start: number; width: number; loop: number };
}

export const sliceDotRadius = (width: number, height: number) => Math.max(8, Math.min(width, height) * 0.018);

type Tap = { at: number; x: number; y: number; slice: Slice | null };

interface QueuedVoice {
  stop(): void;
}

interface SpreadNote {
  identity: { noteId: number; port: number; channel: number; key: number };
  /** The spread slot's detune (semitones), the note's tuning before any glide. */
  tuning: number;
  release(): void;
}

type Branch = ReturnType<TimeContext["branch"]>;

class Engine {
  /** Every slice waiting or playing: the canvas draws these. */
  readonly slices: Slice[] = [];
  /** Slices waiting their turn (queue mode). */
  private queue: Slice[] = [];
  /** Slices playing in their own branches (together mode, and queue mode's starts). */
  private together = new Set<Branch>();
  /** The same branches by slice, so one can be cut off (a double tap's first tap). */
  private running = new Map<Slice, Branch>();
  private nextSliceId = 1;
  private nextNoteId = 1;
  private player: Branch | null = null;
  private synth: SixSinesSynth | null = null;
  /** The queued touches' engine, behind its own (quiet) gain. */
  private queuedSynth: SixSinesSynth | null = null;
  private queuedGain: GainNode | null = null;
  private queuedVoices = new Map<Slice, QueuedVoice>();
  /** Spread slots in use, per key, on each engine (see SpreadNote). */
  private mainSlots = new Map<number, Set<number>>();
  private queuedSlots = new Map<number, Set<number>>();
  private queuedMode: QueuedMode = doc.queued.mode;

  /** Load the engines before any gesture (the context starts suspended), so the first touch doesn't wait on Wasm. */
  warm() {
    if (this.synth) return;
    const context = audioContext({ resume: false });
    this.synth = new SixSinesSynth(context, () => {}, audioOutput(), VOICES);
    this.queuedGain = context.createGain();
    this.queuedGain.gain.value = dbToGain(doc.queued.levelDb);
    this.queuedGain.connect(audioOutput());
    // The second engine after the first, so their Wasm compiles don't overlap.
    void this.synth.ready.then(() => {
      this.queuedSynth = new SixSinesSynth(context, () => {}, this.queuedGain!, VOICES);
      this.queuedSynth.setPatch(snapshot(doc).synth);
    }, () => {});
    const sync = () => {
      const patch = snapshot(doc).synth;
      this.synth?.setPatch(patch);
      this.queuedSynth?.setPatch(patch);
      this.queuedGain?.gain.setTargetAtTime(dbToGain(doc.queued.levelDb), context.currentTime, 0.03);
      if (doc.queued.mode !== this.queuedMode) {
        this.queuedMode = doc.queued.mode;
        this.restartQueued();
      }
    };
    sync();
    subscribe(doc, sync);
  }

  /** From a gesture: start the audio context. */
  start() {
    this.warm();
    audioContext();
  }

  /** Slices a double tap turned into loops (they repeat until removed). */
  private loops = new Set<Slice>();
  /** Notes sounding per slice, so a removed loop can release them. */
  private sounding = new Map<Slice, Set<SpreadNote>>();
  /** The last press, for double-tap detection. */
  private lastTap: Tap | null = null;
  /**
   * A press on a loop's dot may be the first half of the double tap that
   * removes it, so its slice waits out the double-tap time before it starts
   * (this branch); the second tap cancels it.
   */
  private pendingTap: Branch | null = null;

  /** Pointers held down: where each is now, and its drop timer. */
  private drags = new Map<number, {
    x: number;
    y: number;
    /** Drag drops' timer (none for the press of a double tap). */
    timer: Branch | null;
    /** The press's slice (a loop for a double tap's press): dragging up sets its speed. */
    slice: Slice | null;
    /** Where it was pressed (0..1) and the canvas height in px, for the upward distance. */
    y0: number;
    height: number;
    x0: number;
    width: number;
    edit?: { speed: number; macro2: number; tap: Tap | null };
  }>();

  /**
   * A pointer pressed at (x, y): a touch now, then one every 1/doc.dragRateHz
   * seconds where the pointer is, until it is released. The rate is read
   * per drop, so changing it mid-drag applies from the next one.
   */
  /** `size`: the canvas in CSS pixels, so double taps are measured in pixels. */
  pressPointer(pointerId: number, x: number, y: number, size: { width: number; height: number }) {
    this.releasePointer(pointerId);
    const tapped = this.doubleTap(x, y, size);
    if (tapped !== false) {
      // A double tap: no drag drops, but dragging up still sets the new loop's speed.
      this.drags.set(pointerId, { x, y, timer: null, slice: tapped, y0: y, height: size.height, x0: x, width: size.width });
      return;
    }
    const innerRadius = sliceDotRadius(size.width, size.height);
    const existing = this.slices.find((slice) => slice.loop &&
      Math.hypot((slice.x - x) * size.width, (slice.y - y) * size.height) <= innerRadius);
    if (existing) {
      this.pendingTap?.cancel();
      this.pendingTap = null;
      const tap = { at: clockMs(), x, y, slice: null };
      this.lastTap = tap;
      this.drags.set(pointerId, {
        x, y, timer: null, slice: existing, y0: y, height: size.height, x0: x, width: size.width,
        edit: { speed: existing.speed, macro2: existing.macro2, tap },
      });
      return;
    }
    const onLoopDot = doc.doubleTapLoops && [...this.loops].some((loop) =>
      Math.hypot((loop.x - x) * size.width, (loop.y - y) * size.height) <= innerRadius);
    // On a loop's dot the slice is held back until it can't be a double tap's first half.
    const slice = onLoopDot ? null : this.touch(x, y);
    this.lastTap = { at: clockMs(), x, y, slice };
    const drag = { x, y, timer: null as Branch | null, slice, y0: y, height: size.height, x0: x, width: size.width };
    if (onLoopDot) {
      this.pendingTap?.cancel();
      const pending = rootContext().branch(async (ctx) => {
        await ctx.waitSec(doc.doubleTapMs / 1000);
        if (this.pendingTap !== pending) return;
        this.pendingTap = null;
        const late = this.touch(x, y);
        if (this.lastTap && this.lastTap.slice === null && this.lastTap.x === x && this.lastTap.y === y) this.lastTap.slice = late;
        // Still held: dragging now steers it, as with any press.
        if (this.drags.get(pointerId) === drag) drag.slice = late;
      }, "pending tap");
      this.pendingTap = pending;
    }
    drag.timer = rootContext().branch(async (ctx) => {
      while (true) {
        const rate = doc.dragRateHz;
        if (rate <= 0) return;
        await ctx.waitSec(1 / rate);
        this.touch(drag.x, drag.y);
      }
    }, "drag drops");
    this.drags.set(pointerId, drag);
  }

  movePointer(pointerId: number, x: number, y: number) {
    const drag = this.drags.get(pointerId);
    if (!drag) return;
    drag.x = Math.min(1, Math.max(0, x));
    drag.y = Math.min(1, Math.max(0, y));
    if (!drag.slice?.loop) return;
    const up = (drag.y0 - y) * drag.height;
    const right = (x - drag.x0) * drag.width;
    if (drag.edit?.tap) {
      if (Math.hypot(up, right) < 4) return;
      if (this.lastTap === drag.edit.tap) this.lastTap = null;
      drag.edit.tap = null;
    }
    const speed = drag.edit
      ? Math.max(1, drag.edit.speed * 2 ** (up / Math.max(1, doc.dragSpeedPx)))
      : dragSpeed(up, doc.dragSpeedPx);
    this.setSpeed(drag.slice, speed);
    this.setMacro2(drag.slice, Math.min(1, Math.max(0, (drag.edit?.macro2 ?? 0) + right / Math.max(1, doc.dragMacroPx))));
  }

  /** Release locks the slice's speed in: it just stops following the pointer. */
  releasePointer(pointerId: number) {
    const drag = this.drags.get(pointerId);
    if (!drag) return;
    drag.timer?.cancel();
    this.drags.delete(pointerId);
    const tap = drag.edit?.tap;
    if (!tap || tap !== this.lastTap) return;
    this.pendingTap?.cancel();
    const pending = rootContext().branch(async (ctx) => {
      const remaining = doc.doubleTapLoops ? doc.doubleTapMs - (clockMs() - tap.at) : 0;
      await ctx.waitSec(Math.max(0, remaining) / 1000);
      if (this.pendingTap !== pending) return;
      this.pendingTap = null;
      tap.slice = this.touch(tap.x, tap.y);
    }, "pending loop tap");
    this.pendingTap = pending;
  }

  /** Whether a pointer is pressed on the canvas. */
  holds(pointerId: number) {
    return this.drags.has(pointerId);
  }

  /** Resolves once both engines are running with the patch (a render waits for this). */
  async ready() {
    this.warm();
    await this.synth?.ready;
    while (!this.queuedSynth) await new Promise((resolve) => setTimeout(resolve, 10));
    await this.queuedSynth.ready;
  }

  /** Every press ends (the window lost focus, so a release may never come). */
  releaseAllPointers() {
    for (const id of [...this.drags.keys()]) this.releasePointer(id);
  }

  /** A slice's Macro 2: kept for its notes still to start, and sent now to the ones sounding. */
  private setMacro2(slice: Slice, value: number) {
    if (Math.abs(value - slice.macro2) < 0.002) return;
    slice.macro2 = value;
    const voices = [...(this.sounding.get(slice) ?? [])];
    if (voices.length) {
      this.synth?.send(voices.map((voice) => ({ type: SixSinesEventType.paramMod, ...voice.identity, paramId: MACRO_2_LEVEL, value })));
    }
  }

  /** A slice's speed: kept for when it plays (or its next cycle), and applied now if it is playing. */
  private setSpeed(slice: Slice, speed: number) {
    if (speed === slice.speed) return;
    slice.speed = speed;
    slice.ctx?.setBpm(sliceBpm(slice));
  }

  /**
   * A press that completes a double tap (doc.doubleTapLoops; within
   * doc.doubleTapMs and doc.doubleTapRadiusPx of the last press): removes the loop whose
   * dot it lands on (and cancels the first tap's slice), or turns the first tap's slice into
   * a loop: playing, it keeps repeating; waiting, it loops once it starts; already
   * over (a short slice), it starts again as a loop. No second slice is made. Returns false if it was not one,
   * else the new loop (null when it removed one).
   */
  private doubleTap(x: number, y: number, size: { width: number; height: number }): Slice | null | false {
    const last = this.lastTap;
    const now = clockMs();
    const distance = (a: { x: number; y: number }) => Math.hypot((a.x - x) * size.width, (a.y - y) * size.height);
    const near = (a: { x: number; y: number }) => distance(a) <= doc.doubleTapRadiusPx;
    if (!doc.doubleTapLoops || !last || now - last.at > doc.doubleTapMs || !near(last)) return false;
    this.lastTap = null;
    // A first tap held back on a loop's dot never starts.
    this.pendingTap?.cancel();
    this.pendingTap = null;
    // The loop whose dot it lands on, if any (not the first tap's own slice): only the dot itself deletes.
    const dot = sliceDotRadius(size.width, size.height);
    const hit = [...this.loops].filter((loop) => loop !== last.slice && distance(loop) <= dot).sort((a, b) => distance(a) - distance(b))[0];
    if (hit) {
      // Removing a loop: the first tap was only half of this, so its slice goes too.
      this.removeLoop(hit);
      if (last.slice) this.cancelSlice(last.slice);
      return null;
    }
    // Otherwise the first tap's slice becomes the loop: no second slice.
    return last.slice ? this.makeLoop(last.slice) : null;
  }

  /** Stop a one-shot slice: out of the queue if waiting, cut off (notes released) if playing. */
  private cancelSlice(slice: Slice) {
    const running = this.running.get(slice);
    if (!running) {
      this.cancelWaiting(slice);
      return;
    }
    running.cancel();
    this.running.delete(slice);
    this.together.delete(running);
    for (const voice of this.sounding.get(slice) ?? []) voice.release();
    this.sounding.delete(slice);
    slice.ctx = undefined;
    this.drop(slice);
  }

  private cancelWaiting(slice: Slice) {
    this.stopQueued(slice);
    const index = this.queue.indexOf(slice);
    if (index >= 0) this.queue.splice(index, 1);
    this.drop(slice);
  }

  /** Mark a slice as a loop; its launch branch repeats it while it is one. */
  private makeLoop(slice: Slice): Slice {
    slice.loop = true;
    this.loops.add(slice);
    const over = !this.running.has(slice) && !this.queue.includes(slice);
    if (over) {
      // It already played out: start it again, now looping.
      if (!this.slices.includes(slice)) this.slices.push(slice);
      this.launch(slice);
    }
    return slice;
  }

  private removeLoop(slice: Slice) {
    slice.loop = false;
    this.loops.delete(slice);
    this.cancelSlice(slice);
  }

  /** A touch at (x, y), 0..1 of the canvas: queue its slice, or start it now (together mode). */
  touch(x: number, y: number): Slice {
    this.start();
    const slice: Slice = { id: this.nextSliceId++, x, y, progress: 0, playing: false, speed: 1, macro2: 0 };
    this.slices.push(slice);
    if (doc.playMode === "together") {
      this.launch(slice);
      return slice;
    }
    // It waits if the player is still in the gap after the last start.
    const waits = this.player !== null;
    this.queue.push(slice);
    if (waits) this.startQueued(slice);
    if (!this.player) {
      // Starts each slice in its own branch, then waits the gap (doc.queueGap)
      // before the next: its whole length (end), a fixed time, or a fraction of
      // its length. The gap is read at each start.
      this.player = rootContext().branch(async (ctx) => {
        while (this.queue.length) {
          const next = this.queue.shift()!;
          if (doc.queueGap === "time") {
            this.launch(next);
            await ctx.waitSec(doc.queueDelaySec);
            continue;
          }
          // end / fraction: measured on the slice's own clock (its speed can change
          // while it plays), as a mark at that fraction of its length.
          const fraction = doc.queueGap === "fraction" ? doc.queueFraction : 1;
          await this.launch(next, fraction);
        }
        this.player = null;
      }, "slice player");
    }
    return slice;
  }

  /**
   * Play a slice now, in its own branch with its own (cloned) tempo; it is
   * dropped when it ends. With `markAt` (a fraction of its length) the returned
   * promise resolves when its playhead gets there (at its end for anything
   * past 1, after the extra fraction at its final speed).
   */
  private launch(slice: Slice, markAt?: number): Promise<void> {
    let resolveMark = () => {};
    const mark = new Promise<void>((resolve) => (resolveMark = resolve));
    const branch = rootContext().branch(async (ctx) => {
      // One pass, repeated while the slice is a loop (a double tap can make it
      // one at any time). Each pass rereads the melody and tempo, and the
      // context's own (cloned) tempo keeps its speed across passes.
      let first = true;
      do {
        await this.play(ctx, slice, first && markAt !== undefined && markAt < 1 ? { at: markAt, reached: resolveMark } : undefined);
        // A loop lets the queue go on after its first pass.
        if (first && slice.loop) resolveMark();
        first = false;
      } while (slice.loop);
      this.together.delete(branch);
      this.running.delete(slice);
      this.drop(slice);
      if (markAt !== undefined && markAt >= 1) {
        await ctx.waitSec((markAt - 1) * sliceWidthBeats(slice.y) * 60 / sliceBpm(slice));
      }
      resolveMark();
    }, "slice", { tempo: "cloned" });
    branch.handleCancel(resolveMark);
    this.together.add(branch);
    this.running.set(slice, branch);
    return markAt === undefined ? Promise.resolve() : mark;
  }

  private drop(slice: Slice) {
    const index = this.slices.indexOf(slice);
    if (index >= 0) this.slices.splice(index, 1);
  }

  /**
   * Play one pass of a slice in `ctx`, which must have its own tempo (a branch
   * with { tempo: "cloned" }). Flattened: the notes' ons and offs are one
   * sorted list of events, played by this one loop with wait(beats), so a
   * setBpm on ctx (the slice's speed) retimes everything still to come and
   * reaches nothing else. Beats here are melody beats; the tempo is
   * bpm × playback rate × the slice's speed.
   */
  private async play(ctx: TimeContext, slice: Slice, mark?: { at: number; reached: () => void }) {
    this.stopQueued(slice);
    // Read the melody and tempo when the slice starts, so edits apply to what is queued.
    const notes = snapshot(doc).notes;
    const loop = loopLength(notes);
    const width = sliceWidthBeats(slice.y);
    const start = slice.x * loop - width / 2;
    ctx.setBpm(sliceBpm(slice));
    const startSecPerBeat = 60 / sliceBpm(slice);
    slice.range = { start, width, loop };
    slice.playing = true;
    slice.progress = 0;
    slice.ctx = ctx;
    const sounding = this.sounding.get(slice) ?? new Set<SpreadNote>();
    this.sounding.set(slice, sounding);

    type Event = { beat: number; order: number; run: () => void };
    const events: Event[] = [];
    const playable = sliceNotes(notes, loop, start, width).filter((note) => note.duration * startSecPerBeat >= MIN_FRAGMENT_SEC);
    const glide = doc.glide;
    if (glide.on && playable.length) this.glideEvents(ctx, slice, playable, startSecPerBeat, glide, sounding, events);
    else for (const note of playable) {
      let voice: SpreadNote | null = null;
      // At the same beat: offs first (freeing spread slots), then ons, then the mark.
      events.push({ beat: note.offset, order: 1, run: () => {
        // Starts with the slice's Macro 2, in the same send as its note-on.
        voice = this.spreadOn(this.synth, this.mainSlots, note.pitch, (identity) =>
          slice.macro2 > 0 ? [{ type: SixSinesEventType.paramMod, ...identity, paramId: MACRO_2_LEVEL, value: slice.macro2 }] : []);
        sounding.add(voice);
      } });
      events.push({ beat: note.offset + note.duration, order: 0, run: () => {
        if (!voice) return;
        voice.release();
        sounding.delete(voice);
      } });
    }
    if (mark) events.push({ beat: mark.at * width, order: 2, run: mark.reached });
    events.sort((a, b) => a.beat - b.beat || a.order - b.order);

    // The dot's fade follows the slice's own beats (it shares ctx's tempo).
    const beat0 = ctx.beats;
    const fade = ctx.branch(async (a) => {
      const frames = asBrowser(a);
      while (true) {
        await frames.waitFrame();
        slice.progress = Math.min(1, (frames.beats - beat0) / width);
      }
    }, "slice fade");

    for (const event of events) {
      const ahead = beat0 + event.beat - ctx.beats;
      if (ahead > 0) await ctx.wait(ahead);
      event.run();
    }
    const rest = beat0 + width - ctx.beats;
    if (rest > 0) await ctx.wait(rest);
    fade.cancel();
    slice.progress = 1;
    slice.ctx = undefined;
    // A loop keeps its set for the next cycle; anything else is done with it.
    if (!slice.loop) this.sounding.delete(slice);
  }

  /**
   * Glide: the slice as one note, from its first note's start to its last
   * note's end, its tuning expression gliding to each next pitch. A glide
   * takes glide.ms (real time), `after` of it after the next note's start and
   * the rest before (never earlier than the start of the note before). Glides
   * step every GLIDE_STEP_SEC in their own branch of the slice's context; a
   * new glide takes over from wherever the last one had got to.
   */
  private glideEvents(
    ctx: TimeContext,
    slice: Slice,
    notes: { pitch: number; offset: number; duration: number }[],
    secPerBeat: number,
    glide: { ms: number; after: number },
    sounding: Set<SpreadNote>,
    events: { beat: number; order: number; run: () => void }[],
  ) {
    const key = notes[0].pitch;
    let voice: SpreadNote | null = null;
    /** Semitones from the voice's key, now (without the spread detune). */
    let bend = 0;
    let generation = 0;
    const send = (semitones: number) => {
      if (!voice) return;
      bend = semitones;
      this.synth?.send([{ type: SixSinesEventType.noteExpression, ...voice.identity, expressionId: ClapNoteExpression.tuning, value: voice.tuning + semitones }]);
    };
    events.push({ beat: notes[0].offset, order: 1, run: () => {
      voice = this.spreadOn(this.synth, this.mainSlots, key, (identity) =>
        slice.macro2 > 0 ? [{ type: SixSinesEventType.paramMod, ...identity, paramId: MACRO_2_LEVEL, value: slice.macro2 }] : []);
      sounding.add(voice);
      bend = 0;
    } });
    const totalSec = Math.max(0.001, glide.ms / 1000);
    const afterSec = totalSec * Math.min(1, Math.max(0, glide.after));
    for (let i = 1; i < notes.length; i++) {
      const target = notes[i].pitch - key;
      if (notes[i].pitch === notes[i - 1].pitch) continue;
      const beforeBeats = (totalSec - afterSec) / secPerBeat;
      const startBeat = Math.max(notes[i - 1].offset, notes[i].offset - beforeBeats);
      // Clamped start: the glide is shorter by what was cut off before.
      const duration = (notes[i].offset - startBeat) * secPerBeat + afterSec;
      events.push({ beat: startBeat, order: 1, run: () => {
        const mine = ++generation;
        const from = bend;
        ctx.branch(async (g) => {
          const frames = asBrowser(g);
          const t0 = frames.time;
          while (mine === generation) {
            const f = duration > 0 ? Math.min(1, (frames.time - t0) / duration) : 1;
            send(from + (target - from) * f);
            if (f >= 1) break;
            await frames.waitSec(GLIDE_STEP_SEC);
          }
        }, "glide");
      } });
    }
    const end = Math.max(...notes.map((n) => n.offset + n.duration));
    events.push({ beat: end, order: 0, run: () => {
      generation++;
      if (!voice) return;
      voice.release();
      sounding.delete(voice);
    } });
  }

  // --- queued touches ----------------------------------------------------------

  private startQueued(slice: Slice) {
    const settings = doc.queued;
    if (settings.mode === "none" || this.queuedVoices.has(slice)) return;
    const key = pitchAt(snapshot(doc).notes, slice.x);
    if (key === null) return;
    const voice = settings.mode === "drone"
      ? this.drone(key, rateAt(slice.y, settings.lfoMinHz, settings.lfoMaxHz))
      : this.repeat(key, rateAt(slice.y, settings.repeatMinHz, settings.repeatMaxHz));
    this.queuedVoices.set(slice, voice);
  }

  private stopQueued(slice: Slice) {
    this.queuedVoices.get(slice)?.stop();
    this.queuedVoices.delete(slice);
  }

  /** The mode changed: every waiting touch switches to the new sound. */
  private restartQueued() {
    for (const voice of this.queuedVoices.values()) voice.stop();
    this.queuedVoices.clear();
    for (const slice of this.slices) if (!slice.playing) this.startQueued(slice);
  }

  private drone(key: number, rateHz: number): QueuedVoice {
    const synth = this.queuedSynth;
    // Starts at the LFO's peak (Macro 4 offset 0), so the touch is heard at once.
    const voice = this.spreadOn(synth, this.queuedSlots, key);
    const identity = voice.identity;
    const lfo = rootContext().branch(async (ctx) => {
      const frames = asBrowser(ctx);
      let last = ctx.time;
      let phase = 0;
      let sent = 0;
      while (true) {
        await frames.waitFrame();
        phase += rateHz * speedOf(doc.bpm) * (frames.time - last);
        last = frames.time;
        // 0 at the peak, 1 at the trough
        const dip = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
        // Read each frame, so a depth change reaches drones already sounding
        const value = macroForDb(-doc.queued.depthDb * dip);
        if (Math.abs(value - sent) < 0.002) continue;
        sent = value;
        synth?.send([{ type: SixSinesEventType.paramMod, ...identity, paramId: MACRO_4_LEVEL, value }]);
      }
    }, "queued drone");
    return {
      stop: () => {
        lfo.cancel();
        voice.release();
      },
    };
  }

  private repeat(key: number, rateHz: number): QueuedVoice {
    const synth = this.queuedSynth;
    let sounding: SpreadNote | null = null;
    const loop = rootContext().branch(async (ctx) => {
      while (true) {
        // The tempo is read per note, so a change applies from the next one.
        const speed = speedOf(doc.bpm);
        const period = 1 / (rateHz * speed);
        const gate = Math.min(REPEAT_GATE_SEC / speed, period / 2);
        sounding = this.spreadOn(synth, this.queuedSlots, key);
        await ctx.waitSec(gate);
        sounding.release();
        sounding = null;
        await ctx.waitSec(period - gate);
      }
    }, "queued repeat");
    return {
      stop: () => {
        loop.cancel();
        sounding?.release();
        sounding = null;
      },
    };
  }

  // --- notes ---------------------------------------------------------------------

  /**
   * A note that takes the lowest free spread slot on its key (on that engine),
   * detuned and panned by it (spreadOffsets, read from doc.spread when it
   * starts), and gives the slot back on release. One voice on a pitch is slot 0:
   * centred and in tune.
   */
  private spreadOn(
    synth: SixSinesSynth | null,
    slots: Map<number, Set<number>>,
    key: number,
    extra: (identity: SpreadNote["identity"]) => SixSinesEvent[] = () => [],
  ): SpreadNote {
    const taken = slots.get(key) ?? new Set<number>();
    slots.set(key, taken);
    let slot = 0;
    while (taken.has(slot)) slot++;
    taken.add(slot);
    const { tuning, pan } = spreadOffsets(slot, doc.spread);
    const noteId = this.nextNoteId++;
    const identity = { noteId, port: 0, channel: 0, key };
    synth?.send([
      { type: SixSinesEventType.noteOn, ...identity, value: NOTE_VELOCITY },
      { type: SixSinesEventType.noteExpression, ...identity, expressionId: ClapNoteExpression.tuning, value: tuning },
      { type: SixSinesEventType.noteExpression, ...identity, expressionId: ClapNoteExpression.pan, value: pan },
      ...extra(identity),
    ]);
    let released = false;
    return {
      identity,
      tuning,
      release: () => {
        if (released) return;
        released = true;
        this.noteOff(synth, noteId, key);
        taken.delete(slot);
      },
    };
  }

  private noteOn(synth: SixSinesSynth | null, key: number): number {
    const noteId = this.nextNoteId++;
    synth?.send([{ type: SixSinesEventType.noteOn, noteId, port: 0, channel: 0, key, value: NOTE_VELOCITY }]);
    return noteId;
  }

  private noteOff(synth: SixSinesSynth | null, noteId: number, key: number) {
    synth?.send([{ type: SixSinesEventType.noteOff, noteId, port: 0, channel: 0, key, value: 0 }]);
  }

  /** A short note (piano roll clicks). */
  audition(pitch: number) {
    this.start();
    rootContext().branch(async (ctx) => {
      const id = this.noteOn(this.synth, pitch);
      await ctx.waitSec(AUDITION_SEC);
      this.noteOff(this.synth, id, pitch);
    }, "audition");
  }

  private held = new Map<number, number>();

  /** The roll's keyboard column: held while pressed. */
  key(pitch: number, on: boolean) {
    this.start();
    const id = this.held.get(pitch);
    if (id !== undefined) {
      this.noteOff(this.synth, id, pitch);
      this.held.delete(pitch);
    }
    if (on) this.held.set(pitch, this.noteOn(this.synth, pitch));
  }

  /** Stop everything: the queue empties and every note is released. */
  panic() {
    for (const id of [...this.drags.keys()]) this.releasePointer(id);
    this.player?.cancel();
    this.player = null;
    for (const voice of this.queuedVoices.values()) voice.stop();
    this.queuedVoices.clear();
    this.mainSlots.clear();
    this.queuedSlots.clear();
    for (const slice of [...this.loops]) this.removeLoop(slice);
    this.lastTap = null;
    this.pendingTap?.cancel();
    this.pendingTap = null;
    for (const branch of this.together) branch.cancel();
    this.together.clear();
    this.running.clear();
    this.queue.length = 0;
    this.slices.length = 0;
    this.held.clear();
    this.synth?.send([{ type: SixSinesEventType.allNotesOff }]);
    this.queuedSynth?.send([{ type: SixSinesEventType.allNotesOff }]);
  }
}

export const engine = new Engine();
