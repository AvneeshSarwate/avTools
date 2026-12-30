// Runtime: the slice queue, the synth that plays it (Six Sines or Circuit
// Synth: shared/instrument), and the quieter second one that sounds the touches still waiting in the queue.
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
//           starting at the top. Without quantize, each LFO's phase starts at
//           its own touch.
//   repeat  the note retriggered at a rate that goes with the height.
// Pitch edits are heard live: a note still to start takes its new pitch, one
// sounding is bent to it (with glide on, it glides there). Changes to notes'
// timing apply from the next pass.
// Spread: every note (slice notes on the main engine, drones and repeats on
// the queued one) takes the lowest free slot on its key on that engine, so
// same-pitch voices sounding at once fan out in detune and pan (spreadOn).
// Both are timed in transport beats (rates are set at REFERENCE_BPM), so a
// tempo change speeds up drones and repeats already sounding, without a jump
// in phase.
// Quantize (src/shared/transport.ts): starts wait for a grid line, a slice's
// length is whole steps, and drones and repeats run in whole steps from a line.
// The volume LFO is a per-note offset of Macro 4 Level, which the patch routes
// to Main Amplitude (-1..0 is about -23 dB..0 dB, so depth tops out near 23 dB;
// Six Sines ignores the CLAP volume expression; Circuit Synth's patch routes it
// to Voice Level, down to silence at -1). If the patch loses that route, drones still sound but
// stop pulsing.
import { snapshot, subscribe } from "valtio";
import { ClapNoteExpression, SixSinesEventType, type SixSinesEvent } from "../../../../../packages/six-sines/six-sines-node.js";
import type { TimeContext } from "@avtools/core-timing";
import { audioContext, audioOutput } from "./shared/audio";
import { asBrowser, clockNow, rootContext } from "./shared/clock";
import { circuitMacro4For, Instrument } from "../../shared/instrument/instrument";
import { SixSinesSynth } from "./shared/sixSines/synth";
import {
  effectiveTiming, followTempo, gridOf, logicalTime, nearestLine, nextLine, onTempo, snapLength, transport, transportBeats, waitForBeat,
  type TimingSettings,
} from "../../shared/transport";
import { SwapQueue } from "../../shared/presets";
import {
  loopLength, noteLineAt, pitchAt, pitchRange, pitchY, rateAt, REFERENCE_BPM, rowHeight, sliceNotes, sliceWidthBeats, snapSliceNotes, spreadOffsets,
  type PitchRange, type PresetLoop, type QueuedMode, type SliceNote, type TimedNote,
} from "./model";
import { doc, setNotePitch } from "./store";

const NOTE_VELOCITY = 0.8;
/** CSS pixels: how near a press must be to a note's line to grab it. */
const LINE_GRAB_PX = 12;
const AUDITION_SEC = 0.22;
/** Glides update the tuning this often (seconds). */
const GLIDE_STEP_SEC = 0.005;
/** A note cut by a slice edge down to less than this is a click, not a note: skipped. */
const MIN_FRAGMENT_SEC = 0.015;
/** repeat: a note's length at the reference tempo, at most half its period. */
const REPEAT_GATE_SEC = 0.12;

const dbToGain = (db: number) => 10 ** (db / 20);
/** The clock in ms: double taps are timed on it, so a take's replay times them the same. */
const clockMs = () => clockNow() * 1000;

/** Tempo and quantize as they apply now: this sketch's own, or its host's. */
const timing = () => effectiveTiming<TimingSettings>({ bpm: doc.bpm, quantize: doc.quantize, quantizeMode: doc.quantizeMode });

/** A slice pass's length in transport beats: its width over the playback rate and its speed, in whole steps with a grid. */
const passBeats = (slice: Slice, width: number, grid: number) => {
  const beats = width / (doc.playbackRate * slice.speed);
  return grid > 0 ? snapLength(beats, grid) : beats;
};

/** The tempo of a slice's context: the transport's × its melody beats per transport beat. */
const sliceBpm = (slice: Slice) => timing().bpm * slice.ratio;

/** Speed from how far a press has been dragged up (px; down counts as 0): doubles every `pxPerDoubling`. */
const dragSpeed = (upPx: number, pxPerDoubling: number) => 2 ** (Math.max(0, upPx) / Math.max(1, pxPerDoubling));

/** A queued rate (per second at REFERENCE_BPM) as beats per cycle, in whole steps with a grid. */
const cycleBeats = (rateHz: number, grid: number) => {
  const beats = REFERENCE_BPM / 60 / Math.max(0.001, rateHz);
  return grid > 0 ? snapLength(beats, grid) : beats;
};

/**
 * Voices per Six Sines engine (Circuit Synth has 16). Every note has its own id, so a pitch hit again while it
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
  /** Melody beats per transport beat in this pass: the playback rate × speed, adjusted so a quantized pass ends on a grid line. */
  ratio: number;
  /** The pass playing now: where it began on ctx's beats, its width in melody beats, its length in transport beats, and its grid (0: free). */
  pass?: {
    beat0: number;
    width: number;
    beats: number;
    grid: number;
    /** Retune what is sounding to the melody as it is now (repitch). */
    repitch: () => void;
    /** Set by a preset load: the pitches this pass goes on playing, by note id. */
    held?: Map<string, number>;
  };
  /** The context playing it, while it plays: its own (cloned) tempo, so setBpm on it moves only this slice. */
  ctx?: TimeContext;
  playing: boolean;
  /** A loop (left by a double tap): plays its slice over and over until removed. */
  loop?: boolean;
  /** On its way out in a preset swap: it stops at the end of its pass. `notes`: the melody it plays until then. */
  leaving?: { notes: readonly TimedNote[] };
  /** Set when it starts playing (the debug view draws them): its range in beats and the loop it wraps on. */
  range?: { start: number; width: number; loop: number };
}

export const sliceDotRadius = (width: number, height: number) => Math.max(8, Math.min(width, height) * 0.018);

type Tap = { at: number; x: number; y: number; slice: Slice | null };

interface QueuedVoice {
  stop(): void;
  /** The note under its touch changed pitch. */
  repitch(key: number): void;
}

interface SpreadNote {
  identity: { noteId: number; port: number; channel: number; key: number };
  /** The spread slot's detune (semitones), the note's tuning before any glide. */
  tuning: number;
  pan: number;
  /** Semitones it is bent from its key now, detune aside. */
  bent: number;
  release(): void;
}

/** What starts a note, tuned and panned as it is. */
const noteEvents = ({ identity, tuning, pan, bent }: Omit<SpreadNote, "release">): SixSinesEvent[] => [
  { type: SixSinesEventType.noteOn, ...identity, value: NOTE_VELOCITY },
  { type: SixSinesEventType.noteExpression, ...identity, expressionId: ClapNoteExpression.tuning, value: tuning + bent },
  { type: SixSinesEventType.noteExpression, ...identity, expressionId: ClapNoteExpression.pan, value: pan },
];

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
  private synth: Instrument | null = null;
  /** The queued touches' engine, behind its own (quiet) gain. */
  private queuedSynth: Instrument | null = null;
  private queuedGain: GainNode | null = null;
  private queuedVoices = new Map<Slice, QueuedVoice>();
  /** Touches that found the player busy, so they sound while they wait (whatever the mode was then). */
  private sounded = new WeakSet<Slice>();
  /** Spread slots in use, per key, on each engine (see SpreadNote). */
  private mainSlots = new Map<number, Set<number>>();
  private queuedSlots = new Map<number, Set<number>>();
  private queuedMode: QueuedMode = doc.queued.mode;

  /** Load the engines before any gesture (the context starts suspended), so the first touch doesn't wait on Wasm. */
  warm() {
    if (this.synth) return;
    const context = audioContext({ resume: false });
    const make = (output: AudioNode, onRestart: () => void) =>
      new Instrument(snapshot(doc), context, output, (onPresetLoaded) => new SixSinesSynth(context, onPresetLoaded, output, VOICES), onRestart);
    this.synth = make(audioOutput(), () => this.resound());
    this.queuedGain = context.createGain();
    this.queuedGain.gain.value = dbToGain(doc.queued.levelDb);
    this.queuedGain.connect(audioOutput());
    // The second engine after the first, so their Wasm compiles don't overlap.
    void this.synth.ready.then(() => {
      this.queuedSynth = make(this.queuedGain!, () => this.restartQueued());
      this.queuedSynth.setHostGain(dbToGain(doc.queued.levelDb));
    }, () => {});
    // Slices play in contexts with their own tempo: they follow the transport's at the same instant.
    onTempo(() => {
      for (const slice of this.running.keys()) slice.ctx?.setBpm(sliceBpm(slice));
    });
    let grid = gridOf(timing());
    const sync = () => {
      followTempo(doc.bpm);
      if (gridOf(timing()) !== grid) {
        grid = gridOf(timing());
        this.restartQueued();
      }
      const patches = snapshot(doc);
      this.synth?.setPatches(patches);
      this.queuedSynth?.setPatches(patches);
      this.queuedSynth?.setHostGain(dbToGain(doc.queued.levelDb));
      this.queuedGain?.gain.setTargetAtTime(dbToGain(doc.queued.levelDb), context.currentTime, 0.03);
      if (doc.queued.mode !== this.queuedMode) {
        this.queuedMode = doc.queued.mode;
        this.restartQueued();
      }
    };
    sync();
    subscribe(doc, sync);
    subscribe(transport, sync);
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

  /** Loops of a preset waiting to come in, as leaving ones stop. */
  private swap = new SwapQueue<PresetLoop>();

  /** Pointers dragging a note's line (they do nothing else). */
  private noteDrags = new Map<number, { drag: number; id: string; pitch: number; y0: number }>();
  private noteDragCount = 0;
  /** The pitches the canvas spans while a line is dragged: held still, so the drag doesn't rescale the picture it follows. */
  private heldRange: PitchRange | null = null;

  /** The pitches the canvas spans now. */
  rollRange(): PitchRange {
    return this.heldRange ?? pitchRange(doc.notes);
  }

  /** Notes whose line is being dragged. */
  draggedNotes(): string[] {
    return [...this.noteDrags.values()].map((drag) => drag.id);
  }

  /** The note whose line a press at (x, y) would grab; a loop's dot on the line comes first. */
  noteLineUnder(x: number, y: number, size: { width: number; height: number }) {
    const note = noteLineAt(doc.notes, x);
    if (!note || Math.abs(pitchY(this.rollRange(), note.pitch) - y) * size.height > LINE_GRAB_PX) return null;
    const dot = sliceDotRadius(size.width, size.height);
    const onDot = [...this.loops].some((loop) => Math.hypot((loop.x - x) * size.width, (loop.y - y) * size.height) <= dot);
    return onDot ? null : note;
  }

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
    const line = this.noteLineUnder(x, y, size);
    if (line) {
      this.lastTap = null;
      this.heldRange ??= pitchRange(doc.notes);
      this.noteDrags.set(pointerId, { drag: this.noteDragCount++, id: line.id, pitch: line.pitch, y0: y });
      return;
    }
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
    const line = this.noteDrags.get(pointerId);
    if (line) {
      const up = Math.round((line.y0 - y) / rowHeight(this.rollRange()));
      setNotePitch(line.id, Math.min(127, Math.max(0, line.pitch + up)), line.drag);
      return;
    }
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
    if (this.noteDrags.delete(pointerId)) {
      if (!this.noteDrags.size) this.heldRange = null;
      return;
    }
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
    return this.drags.has(pointerId) || this.noteDrags.has(pointerId);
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
    for (const id of [...this.drags.keys(), ...this.noteDrags.keys()]) this.releasePointer(id);
  }

  /** A slice's Macro 2: kept for its notes still to start, and sent now to the ones sounding. */
  private setMacro2(slice: Slice, value: number) {
    if (Math.abs(value - slice.macro2) < 0.002) return;
    slice.macro2 = value;
    const voices = [...(this.sounding.get(slice) ?? [])];
    if (voices.length) this.synth?.send(voices.flatMap((voice) => this.macro2Events(voice.identity, value)));
  }

  private macro2Events(identity: SpreadNote["identity"], value: number): SixSinesEvent[] {
    return this.synth ? [{ type: SixSinesEventType.paramMod, ...identity, paramId: this.synth.macro(2), value }] : [];
  }

  /** The synth was swapped, or a preset load silenced it: what slices are holding sounds again, as it was. */
  private resound() {
    for (const [slice, voices] of this.sounding) {
      for (const voice of voices) {
        this.synth?.send([...noteEvents(voice), ...(slice.macro2 > 0 ? this.macro2Events(voice.identity, slice.macro2) : [])]);
      }
    }
  }

  /** A slice's speed: kept for when it plays (or its next cycle), and applied now if it is playing. */
  private setSpeed(slice: Slice, speed: number) {
    if (speed === slice.speed) return;
    slice.speed = speed;
    const { ctx, pass } = slice;
    if (!ctx || !pass) return;
    if (pass.grid <= 0) {
      slice.ratio = doc.playbackRate * speed;
    } else {
      // The next whole number of steps: what is left of this pass is retimed to
      // still end on a grid line, so the next one starts in phase.
      const beats = passBeats(slice, pass.width, pass.grid);
      if (beats === pass.beats) return;
      pass.beats = beats;
      const now = transportBeats(logicalTime());
      const left = Math.max(1e-6, pass.beat0 + pass.width - ctx.tempo.beatsAtTime(logicalTime()));
      const end = Math.max(nextLine(now + 1e-3, pass.grid), nearestLine(now + (left / pass.width) * beats, pass.grid));
      slice.ratio = left / (end - now);
    }
    ctx.setBpm(sliceBpm(slice));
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
    this.stopQueued(slice);
    running.cancel();
    this.running.delete(slice);
    this.together.delete(running);
    for (const voice of this.sounding.get(slice) ?? []) voice.release();
    this.sounding.delete(slice);
    slice.ctx = undefined;
    slice.pass = undefined;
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
      this.launch(slice, undefined, transportBeats());
    }
    return slice;
  }

  private removeLoop(slice: Slice) {
    slice.loop = false;
    this.loops.delete(slice);
    this.cancelSlice(slice);
    if (slice.leaving) this.swapNext();
  }

  /** The loops as a preset keeps them: mid-swap, what it is swapping to. */
  presetLoops(): PresetLoop[] {
    const staying = [...this.loops].filter((slice) => !slice.leaving);
    return [...staying, ...this.swap.waiting].map(({ x, y, speed, macro2 }) => ({ x, y, speed, macro2 }));
  }

  /**
   * Swap the loops playing for `next`. Each loop finishes its pass, on the
   * melody it has (`notes`, the one before the swap), and one of `next`, picked
   * at random, comes in for it; once none are left to stop, the rest come in
   * together. A loop that is also in `next` just keeps playing.
   */
  swapLoops(next: readonly PresetLoop[], notes: readonly TimedNote[]) {
    this.start();
    const held = new Map(notes.map((note) => [note.id, note.pitch]));
    for (const slice of this.slices) if (slice.pass) slice.pass.held ??= held;
    const leaving = new Set(this.loops);
    this.swap.waiting = next.filter((loop) => {
      const same = [...leaving].find((s) => s.x === loop.x && s.y === loop.y && s.speed === loop.speed && s.macro2 === loop.macro2);
      if (!same) return true;
      leaving.delete(same);
      same.leaving = undefined;
      return false;
    }).map((loop) => ({ ...loop }));
    for (const slice of leaving) slice.leaving ??= { notes };
    // Ones that haven't started playing have no pass to finish.
    for (const slice of leaving) if (!slice.playing) this.removeLoop(slice);
    if (!leaving.size) this.swapNext();
  }

  /** A note's pitch now for a slice playing it: the melody's as it is, so edits are heard at once (its timing is the pass's). */
  private pitchNow(slice: Slice, note: SliceNote): number {
    const held = slice.pass?.held;
    return (held ? held.get(note.id) : doc.notes.find((n) => n.id === note.id)?.pitch) ?? note.pitch;
  }

  /** The melody changed: everything sounding follows its notes' pitches. */
  repitch() {
    for (const slice of this.slices) slice.pass?.repitch();
    for (const [slice, voice] of this.queuedVoices) {
      const key = pitchAt(doc.notes, slice.x);
      if (key !== null) voice.repitch(key);
    }
  }

  /** Bend a sounding voice `semitones` from its key. */
  private bend(synth: Instrument | null, voice: SpreadNote, semitones: number) {
    voice.bent = semitones;
    synth?.send([{ type: SixSinesEventType.noteExpression, ...voice.identity, expressionId: ClapNoteExpression.tuning, value: voice.tuning + semitones }]);
  }

  /** A leaving loop has stopped (or none had to): bring in what comes next, from now or the next grid line. */
  private swapNext() {
    for (const loop of this.swap.next([...this.loops].filter((slice) => slice.leaving).length)) {
      const slice: Slice = { id: this.nextSliceId++, ...loop, progress: 0, playing: false, ratio: doc.playbackRate * loop.speed, loop: true };
      this.slices.push(slice);
      this.loops.add(slice);
      void this.launch(slice);
    }
  }

  /** A touch at (x, y), 0..1 of the canvas: queue its slice, or start it now (together mode). */
  touch(x: number, y: number): Slice {
    this.start();
    const slice: Slice = { id: this.nextSliceId++, x, y, progress: 0, playing: false, speed: 1, ratio: doc.playbackRate, macro2: 0 };
    this.slices.push(slice);
    if (doc.playMode === "together") {
      this.launch(slice, undefined, transportBeats());
      return slice;
    }
    // It waits if the player is still in the gap after the last start.
    const waits = this.player !== null;
    this.queue.push(slice);
    if (waits) this.startQueued(slice);
    if (!this.player) {
      // Starts each slice in its own branch, then waits the gap (doc.queueGap)
      // before the next: its whole length (end), a fixed time, or a fraction of
      // its length. The gap is read at each start. With a grid, each start then
      // waits for the next line.
      let from = transportBeats();
      this.player = rootContext().branch(async (ctx) => {
        while (this.queue.length) {
          await waitForBeat(ctx, nextLine(from, gridOf(timing())));
          const next = this.queue.shift();
          if (!next) break; // cancelled while it waited
          if (doc.queueGap === "time") {
            this.launch(next);
            await ctx.waitSec(doc.queueDelaySec);
            from = transportBeats(logicalTime());
            continue;
          }
          // end / fraction: measured on the slice's own clock (its speed can change
          // while it plays), as a mark at that fraction of its length.
          const fraction = doc.queueGap === "fraction" ? doc.queueFraction : 1;
          await this.launch(next, fraction);
          from = transportBeats(logicalTime());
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
   * past 1, after the extra fraction at its final speed). With a grid, it
   * starts on the first line at or after `from` (transport beats).
   */
  private launch(slice: Slice, markAt?: number, from = transportBeats(logicalTime())): Promise<void> {
    let resolveMark = () => {};
    const mark = new Promise<void>((resolve) => (resolveMark = resolve));
    const branch = rootContext().branch(async (ctx) => {
      // One pass, repeated while the slice is a loop (a double tap can make it
      // one at any time). Each pass rereads the melody and tempo, and the
      // context's own (cloned) tempo keeps its speed across passes.
      let first = true;
      do {
        // Passes are whole steps, so this only waits before the first (or after quantize is turned on).
        await waitForBeat(ctx, nextLine(first ? from : transportBeats(logicalTime()), gridOf(timing())));
        await this.play(ctx, slice, first && markAt !== undefined && markAt < 1 ? { at: markAt, reached: resolveMark } : undefined);
        // A loop lets the queue go on after its first pass.
        if (first && slice.loop) resolveMark();
        first = false;
      } while (slice.loop && !slice.leaving);
      this.together.delete(branch);
      this.running.delete(slice);
      this.drop(slice);
      if (slice.leaving) {
        slice.loop = false;
        this.loops.delete(slice);
        this.sounding.delete(slice);
        this.swapNext();
      }
      if (markAt !== undefined && markAt > 1) await ctx.wait((markAt - 1) * sliceWidthBeats(slice.y));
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
   * bpm × playback rate × the slice's speed, or with a grid whatever makes the
   * pass end on a line (which stretches the notes evenly). Quantizing notes
   * then moves them to the grid's steps within the pass.
   */
  private async play(ctx: TimeContext, slice: Slice, mark?: { at: number; reached: () => void }) {
    this.stopQueued(slice);
    // Read the melody and tempo when the slice starts, so edits apply to what is queued.
    const notes = slice.leaving?.notes ?? snapshot(doc).notes;
    const loop = loopLength(notes);
    const width = sliceWidthBeats(slice.y);
    const start = slice.x * loop - width / 2;
    const now = logicalTime();
    const { quantizeMode } = timing();
    const grid = gridOf(timing());
    const beats = passBeats(slice, width, grid);
    slice.ratio = width / beats;
    ctx.setBpm(sliceBpm(slice));
    const beat0 = ctx.tempo.beatsAtTime(now);
    slice.pass = { beat0, width, beats, grid, repitch: () => {} };
    const startSecPerBeat = 60 / sliceBpm(slice);
    slice.range = { start, width, loop };
    slice.playing = true;
    slice.progress = 0;
    slice.ctx = ctx;
    const sounding = this.sounding.get(slice) ?? new Set<SpreadNote>();
    this.sounding.set(slice, sounding);

    type Event = { beat: number; order: number; run: () => void };
    const events: Event[] = [];
    let playable = sliceNotes(notes, loop, start, width).filter((note) => note.duration * startSecPerBeat >= MIN_FRAGMENT_SEC);
    if (grid > 0 && quantizeMode === "notes") playable = snapSliceNotes(playable, width, Math.round(beats / grid));
    const glide = doc.glide;
    if (glide.on && playable.length) this.glideEvents(ctx, slice, playable, startSecPerBeat, glide, sounding, events);
    else {
      /** What is sounding: each voice, the note it plays and the pitch it is at. */
      const bent = new Map<SpreadNote, { note: SliceNote; pitch: number }>();
      slice.pass.repitch = () => {
        for (const [voice, at] of bent) {
          const pitch = this.pitchNow(slice, at.note);
          if (pitch === at.pitch) continue;
          at.pitch = pitch;
          this.bend(this.synth, voice, pitch - voice.identity.key);
        }
      };
      for (const note of playable) {
        let voice: SpreadNote | null = null;
        // At the same beat: offs first (freeing spread slots), then ons, then the mark.
        events.push({ beat: note.offset, order: 1, run: () => {
          // Starts with the slice's Macro 2, in the same send as its note-on.
          const pitch = this.pitchNow(slice, note);
          voice = this.spreadOn(this.synth, this.mainSlots, pitch, (identity) =>
            slice.macro2 > 0 ? this.macro2Events(identity, slice.macro2) : []);
          sounding.add(voice);
          bent.set(voice, { note, pitch });
        } });
        events.push({ beat: note.offset + note.duration, order: 0, run: () => {
          if (!voice) return;
          voice.release();
          sounding.delete(voice);
          bent.delete(voice);
        } });
      }
    }
    if (mark) events.push({ beat: mark.at * width, order: 2, run: mark.reached });
    events.sort((a, b) => a.beat - b.beat || a.order - b.order);

    // The dot's fade follows the slice's own beats (it shares ctx's tempo).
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
    slice.pass = undefined;
    // A loop keeps its set for the next cycle; anything else is done with it.
    if (!slice.loop) this.sounding.delete(slice);
  }

  /**
   * Glide: the slice as one note, from its first note's start to its last
   * note's end, its tuning expression gliding to each next pitch. A glide
   * takes glide.ms (real time), `after` of it after the next note's start and
   * the rest before (never earlier than the start of the note before). Between
   * notes closer than that, the glides on either side shrink to share the gap. Glides
   * step every GLIDE_STEP_SEC in their own branch of the slice's context; a
   * new glide takes over from wherever the last one had got to. Pitches are read
   * as each glide starts, and an edit to the note being held (or glided to)
   * starts a glide of its own to the new pitch.
   */
  private glideEvents(
    ctx: TimeContext,
    slice: Slice,
    notes: SliceNote[],
    secPerBeat: number,
    glide: { ms: number; after: number },
    sounding: Set<SpreadNote>,
    events: { beat: number; order: number; run: () => void }[],
  ) {
    let voice: SpreadNote | null = null;
    /** The note held or being glided to, and its pitch as last heard. */
    let current = notes[0];
    let target = current.pitch;
    /** Semitones from the voice's key, now (without the spread detune). */
    let bend = 0;
    let generation = 0;
    /** Glide from wherever the pitch is to the current note's, over `duration` seconds from `at`; nothing if it is there or on its way. */
    const glideTo = (duration: number, at?: number) => {
      const pitch = this.pitchNow(slice, current);
      if (!voice || pitch === target) return;
      target = pitch;
      const mine = ++generation;
      const from = bend;
      const to = pitch - voice.identity.key;
      ctx.branch(async (g) => {
        const frames = asBrowser(g);
        const t0 = at ?? frames.time;
        while (mine === generation && voice) {
          const f = duration > 0 ? Math.min(1, Math.max(0, (frames.time - t0) / duration)) : 1;
          bend = from + (to - from) * f;
          this.bend(this.synth, voice, bend);
          if (f >= 1) break;
          await frames.waitSec(GLIDE_STEP_SEC);
        }
      }, "glide");
    };
    slice.pass!.repitch = () => glideTo(totalSec, clockNow());
    events.push({ beat: notes[0].offset, order: 1, run: () => {
      target = this.pitchNow(slice, current);
      voice = this.spreadOn(this.synth, this.mainSlots, target, (identity) =>
        slice.macro2 > 0 ? this.macro2Events(identity, slice.macro2) : []);
      sounding.add(voice);
      bend = 0;
    } });
    const totalSec = Math.max(0.001, glide.ms / 1000);
    const after = Math.min(1, Math.max(0, glide.after));
    /** How much of a glide fits between note i and the next. */
    const room = (i: number) => (i + 1 < notes.length ? Math.min(totalSec, Math.max(0, notes[i + 1].offset - notes[i].offset) * secPerBeat) : totalSec);
    for (let i = 1; i < notes.length; i++) {
      const beforeBeats = (room(i - 1) * (1 - after)) / secPerBeat;
      const afterSec = room(i) * after;
      const startBeat = Math.max(notes[i - 1].offset, notes[i].offset - beforeBeats);
      // Clamped start: the glide is shorter by what was cut off before.
      const duration = (notes[i].offset - startBeat) * secPerBeat + afterSec;
      events.push({ beat: startBeat, order: 1, run: () => {
        current = notes[i];
        glideTo(duration);
      } });
    }
    const end = Math.max(...notes.map((n) => n.offset + n.duration));
    events.push({ beat: end, order: 0, run: () => {
      generation++;
      if (!voice) return;
      voice.release();
      sounding.delete(voice);
      voice = null;
    } });
  }

  // --- queued touches ----------------------------------------------------------

  private startQueued(slice: Slice) {
    this.sounded.add(slice);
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
    const waiting = this.slices.filter((slice) => this.sounded.has(slice));
    for (const voice of this.queuedVoices.values()) voice.stop();
    this.queuedVoices.clear();
    // The first in line has no sound of its own if it is only waiting for the grid.
    for (const slice of waiting) if (this.queue.includes(slice)) this.startQueued(slice);
  }

  /**
   * A queued drone. Free: it sounds at once, its LFO at the rate given (scaled
   * by the tempo). With a grid: it starts on the next line, and the LFO's
   * period is whole steps, so its peaks fall on lines.
   */
  private drone(key: number, rateHz: number): QueuedVoice {
    const synth = this.queuedSynth;
    const grid = gridOf(timing());
    const from = nextLine(transportBeats(), grid);
    let voice: SpreadNote | null = null;
    let pitch = key;
    const lfo = rootContext().branch(async (ctx) => {
      const frames = asBrowser(ctx);
      if (grid > 0) await waitForBeat(ctx, from);
      // Starts at the LFO's peak (Macro 4 offset 0), so the touch is heard at once.
      voice = this.spreadOn(synth, this.queuedSlots, pitch);
      const identity = voice.identity;
      const beatsPerCycle = cycleBeats(rateHz, grid);
      const beat0 = grid > 0 ? from : ctx.beats;
      let sent = 0;
      while (true) {
        await frames.waitFrame();
        const phase = (frames.beats - beat0) / beatsPerCycle;
        // 0 at the peak, 1 at the trough
        const dip = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
        // Read each frame, so a depth change reaches drones already sounding
        const down = -doc.queued.depthDb * dip;
        const value = synth?.kind === "circuit" ? circuitMacro4For(doc.circuit, down, NOTE_VELOCITY) : macroForDb(down);
        if (Math.abs(value - sent) < 0.002) continue;
        sent = value;
        synth?.send([{ type: SixSinesEventType.paramMod, ...identity, paramId: synth.macro(4), value }]);
      }
    }, "queued drone");
    return {
      stop: () => {
        lfo.cancel();
        voice?.release();
      },
      repitch: (next) => {
        if (next === pitch) return;
        pitch = next;
        if (voice) this.bend(synth, voice, pitch - voice.identity.key);
      },
    };
  }

  /** A queued repeat. With a grid, its notes start on lines, whole steps apart. */
  private repeat(key: number, rateHz: number): QueuedVoice {
    const synth = this.queuedSynth;
    const grid = gridOf(timing());
    const from = nextLine(transportBeats(), grid);
    let sounding: SpreadNote | null = null;
    let pitch = key;
    const loop = rootContext().branch(async (ctx) => {
      const period = cycleBeats(rateHz, grid);
      const gate = Math.min((REPEAT_GATE_SEC * REFERENCE_BPM) / 60, period / 2);
      const beat0 = grid > 0 ? from : ctx.beats;
      for (let i = 0; ; i++) {
        await waitForBeat(ctx, beat0 + i * period);
        sounding = this.spreadOn(synth, this.queuedSlots, pitch);
        await waitForBeat(ctx, beat0 + i * period + gate);
        sounding.release();
        sounding = null;
      }
    }, "queued repeat");
    return {
      stop: () => {
        loop.cancel();
        sounding?.release();
        sounding = null;
      },
      repitch: (next) => {
        if (next === pitch) return;
        pitch = next;
        if (sounding) this.bend(synth, sounding, pitch - sounding.identity.key);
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
    synth: Instrument | null,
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
    synth?.send([...noteEvents({ identity, tuning, pan, bent: 0 }), ...extra(identity)]);
    let released = false;
    return {
      identity,
      tuning,
      pan,
      bent: 0,
      release: () => {
        if (released) return;
        released = true;
        this.noteOff(synth, noteId, key);
        taken.delete(slot);
      },
    };
  }

  private noteOn(synth: Instrument | null, key: number): number {
    const noteId = this.nextNoteId++;
    synth?.send([{ type: SixSinesEventType.noteOn, noteId, port: 0, channel: 0, key, value: NOTE_VELOCITY }]);
    return noteId;
  }

  private noteOff(synth: Instrument | null, noteId: number, key: number) {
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
    this.releaseAllPointers();
    this.swap.waiting = [];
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
// Pitch edits from anywhere (a dragged line, the piano roll, undo) reach what is sounding.
subscribe(doc, () => engine.repitch());
