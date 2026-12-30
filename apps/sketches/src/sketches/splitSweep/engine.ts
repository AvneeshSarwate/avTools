// Runtime of the split-sweep sketch: one drone voice per sounding region, the
// level (ramp in/out) and mix (A <-> B sweep) animations, and the frame loop
// that turns them into synth events. Plain objects, no React: the canvas
// reads `display()` each frame.
//
// Audio: one synth (Six Sines or Circuit Synth: shared/instrument) plays every
// region's note; a second plays live MIDI and roll previews. Per note, Macro 1..3 take the colour, Macro 5 the
// region's pan and Macro 4 the sweep boost: the patch routes Macro 4 Amplitude to Main Amplitude
// (Main Level set below 1 to leave headroom, Output Gain making up for it),
// and while a region sweeps its Macro 4 ramps up to the value that makes the
// note `sweepBoostDb` louder, and back down when the sweep ends. (Circuit
// Synth's patch routes it to Voice Level, good for about 6 dB.)
//
// Timing is core-timing throughout. A Track moves a phase u in 0..1 linearly
// at 1/duration per second; its value at any time is computed from where and
// when it last changed direction, so the frame loop can read it at the frame's
// own time. Each move is a branch of the root context that waits until the
// phase arrives and then fires the arrival callback (the end of a sweep's
// boost, of a fade). Reversing a move restarts that branch.
// The visible / audible value is logisticSigmoid(u, sharpness), so a reversal
// mid-sweep retraces the same curve.
import { type MidiInputEvent } from "@avtools/midi/browser";
import { snapshot, subscribe } from "valtio";
import { ClapNoteExpression, SixSinesEventType, type SixSinesEvent } from "../../../../../packages/six-sines/six-sines-node.js";
import { audioContext, audioOutput, outputDelay } from "../../shared/audio";
import { asBrowser, later, rootContext } from "../../shared/clock";
import { onUpdate } from "../../shared/frameLoop";
import { logisticSigmoid } from "../../shared/logisticSigmoid";
import { setMidiListener } from "../../shared/midiInput";
import { seconds as circuitSeconds } from "../../../../../packages/circuit-synth-web/ui/circuit-synth-values.js";
import { circuitId, circuitValue } from "../../shared/instrument/circuitSynth";
import { circuitAmplitude, circuitMacro4For, Instrument } from "../../shared/instrument/instrument";
import { SixSinesSynth } from "../../shared/sixSines/synth";
import { DEFAULT_SWEEP_BOOST_DB, DEFAULT_SWEEP_BOOST_RAMP_SEC, hexToRgb, regionPitches, type Region } from "./model";
import { doc, findRegion, ui } from "./store";

/** Six Sines ids for reading the boost routing out of the patch. */
const MAIN_LEVEL_ID = 500;
const MAIN_MOD_SLOTS = [0, 1, 2].map((i) => ({ source: 620 + 2 * i, depth: 621 + 2 * i, target: 650 + i }));
const MACRO_4_AMPLITUDE_SOURCE = 403;
const MAIN_AMPLITUDE_TARGET = 10;
const DRONE_VELOCITY = 0.8;
const PITCH_BEND_RANGE = 2;
/**
 * The least a region's colour takes to fade on or off (it follows the patch's
 * main attack and release). Also how long after coming on a region ignores taps.
 */
const FADE_SEC = 0.2;

/** The main envelope's attack and release in the patch: ids, and the engine's defaults for a patch that doesn't set them. */
const MAIN_ATTACK_ID = 503;
const MAIN_ATTACK_SHAPE_ID = 509;
const DEFAULT_MAIN_ATTACK = 0.05;
const MAIN_RELEASE_ID = 507;
const MAIN_RELEASE_SHAPE_ID = 511;
const DEFAULT_MAIN_RELEASE = 0.4;

/** Six Sines' 0..1 envelope times in seconds (up to 25). */
function envelopeSeconds(x: number): number {
  return x <= 0 ? 0 : (Math.exp(Math.LN2 + x * (10.12671184539795 - Math.LN2)) - 2) / 1000;
}

/** How far through its change an envelope stage is at `phase` (0..1), as the engine shapes it: straight at shape 0, late above, early below. */
function envelopeCurve(phase: number, shape: number): number {
  if (Math.abs(shape) < 1e-4) return phase;
  const k = 8 * shape * Math.abs(shape);
  return Math.expm1(k * phase) / Math.expm1(k);
}

/** How the patch fades a note in and out. */
interface Fade {
  attackSec: number;
  releaseSec: number;
  /** The envelope's level at a phase (0..1) of its attack; and the share left at a phase of its release. */
  attack(phase: number): number;
  release(phase: number): number;
  /** The note's amplitude with the envelope at a level. */
  amplitude(level: number): number;
}

const CIRCUIT_ATTACK = circuitId("Amp Env Attack");
const CIRCUIT_RELEASE = circuitId("Amp Env Release");
const CIRCUIT_SLOPE = circuitId("Amp Env Slope");

function patchFade(): Fade {
  if (doc.instrument === "circuit") {
    const patch = doc.circuit;
    const linear = circuitValue(patch, CIRCUIT_SLOPE) >= 0.5;
    return {
      attackSec: circuitSeconds(circuitValue(patch, CIRCUIT_ATTACK)),
      releaseSec: circuitSeconds(circuitValue(patch, CIRCUIT_RELEASE)),
      // As circuit-synth's envelope.rs: straight, or a capacitor charging towards 1.2 and discharging.
      attack: (phase) => (linear ? phase : Math.min(1, 1.2 * (1 - Math.exp(-1.8 * phase)))),
      release: (phase) => (linear ? 1 - phase : phase >= 1 ? 0 : Math.exp(-4.6 * phase)),
      amplitude: (level) => circuitAmplitude(patch, level),
    };
  }
  const { parameters } = doc.synth;
  return {
    attackSec: envelopeSeconds(parameters[MAIN_ATTACK_ID] ?? DEFAULT_MAIN_ATTACK),
    releaseSec: envelopeSeconds(parameters[MAIN_RELEASE_ID] ?? DEFAULT_MAIN_RELEASE),
    attack: (phase) => envelopeCurve(phase, parameters[MAIN_ATTACK_SHAPE_ID] ?? 0),
    release: (phase) => 1 - envelopeCurve(phase, parameters[MAIN_RELEASE_SHAPE_ID] ?? 0),
    amplitude: (level) => level,
  };
}

/** This far down (dB) a note counts as silent, and its region shows no colour. */
const SILENT_DB = 40;

/**
 * How strongly to show a note at an amplitude (0..1): by its loudness, evenly
 * in dB. Amplitude itself would look much faster than it sounds: at 12% a note
 * is still plainly heard, a 12% tint hardly seen.
 */
const loudness = (amplitude: number) => (amplitude <= 0 ? 0 : clamp01(1 + (20 * Math.log10(amplitude)) / SILENT_DB));

const now = () => rootContext().scheduler.now();
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

interface Segment {
  u0: number;
  t0: number;
  /** Seconds per whole unit. */
  duration: number;
  dir: -1 | 0 | 1;
  /** Where it stops. */
  to: number;
}

const at = ({ u0, t0, duration, dir, to }: Segment, t: number) => {
  if (dir === 0) return u0;
  const u = u0 + (dir * Math.max(0, t - t0)) / duration;
  return dir > 0 ? Math.min(to, u) : Math.max(to, u);
};

class Track {
  u0 = 0;
  t0 = 0;
  /** Seconds per whole unit. */
  duration = 1;
  to = 0;
  /** +1 / -1 while moving, 0 at rest. */
  dir: -1 | 0 | 1 = 0;
  private waiter: { cancel(): void } | null = null;
  /** The segment before the current one, so a time shortly before the last change (drawing behind the audio) still reads right. */
  private previous: Segment = { u0: 0, t0: -Infinity, duration: 1, dir: 0, to: 0 };

  value(t = now()): number {
    if (t < this.t0) return at(this.previous, t);
    return at(this, t);
  }

  private remember(t: number) {
    this.previous = { u0: this.u0, t0: this.t0, duration: this.duration, dir: this.dir, to: this.to };
    this.t0 = t;
  }

  get moving() {
    return this.dir !== 0;
  }

  /** Where it is heading and how long that will take, while it moves. */
  get motion(): { to: number; seconds: number } | null {
    return this.dir === 0 ? null : { to: this.to, seconds: Math.abs(this.to - this.value()) * this.duration };
  }

  /** To 0 or 1, at `durationSec` for the whole way. */
  go(dir: -1 | 1, durationSec: number, onArrive?: () => void) {
    this.move(dir, dir > 0 ? 1 : 0, durationSec, onArrive);
  }

  /** To `target`, getting there in `seconds` from wherever it is. */
  goTo(target: number, seconds: number, onArrive?: () => void) {
    const distance = target - this.value();
    if (Math.abs(distance) < 1e-6 || seconds <= 0) {
      this.set(target);
      onArrive?.();
      return;
    }
    this.move(distance > 0 ? 1 : -1, target, seconds / Math.abs(distance), onArrive);
  }

  private move(dir: -1 | 1, to: number, durationSec: number, onArrive?: () => void) {
    const t = now();
    const u = this.value(t);
    this.waiter?.cancel();
    this.waiter = null;
    this.remember(t);
    this.u0 = u;
    this.duration = Math.max(0.001, durationSec);
    this.dir = dir;
    this.to = to;
    const remaining = Math.abs(to - u) * this.duration;
    const waiter = rootContext().branch(async (ctx) => {
      try {
        await asBrowser(ctx).waitSec(remaining);
      } catch {
        return; // reversed or stopped: a newer move owns the track
      }
      if (this.waiter !== waiter) return;
      this.waiter = null;
      this.remember(now());
      this.u0 = to;
      this.dir = 0;
      onArrive?.();
    }, "track");
    this.waiter = waiter;
  }

  set(u: number) {
    this.waiter?.cancel();
    this.waiter = null;
    this.remember(now());
    this.u0 = clamp01(u);
    this.dir = 0;
  }
}

class RegionVoice {
  /** The attack: how far through it the colour (and note) is; 0 once released. */
  readonly level = new Track();
  /** The release: how far through it, and the level it started from (0: no tail left). */
  readonly tail = new Track();
  tailFrom = 0;
  /** How far grown the sweep line was at the release (RegionDisplay.line). */
  tailLine = 0;
  /** Moving for the first moment after coming on: taps do nothing. */
  readonly settle = new Track();
  readonly mix = new Track();
  sweepDirection: -1 | 1 | null = null;
  /** What clicks aim for: 1 sounding, 0 off (or fading out). */
  levelTarget: 0 | 1 = 0;
  noteId: number | null = null;
  key = 60;
  /** Last values sent: tuning, macro 1..5. NaN forces a send. */
  sent = [NaN, NaN, NaN, NaN, NaN, NaN];
  /** Curved values for drawing, refreshed every frame. */
  shown = { level: 0, mix: 0, line: 0 };
  /** The sweep boost: 0 normal .. 1 at `boostMacro` (the Macro 4 value for the boost). */
  readonly boost = new Track();
  boostMacro = 0;
}

/**
 * The Macro 4 value that makes a note `db` louder under the patch's routing.
 * A voice's amplitude goes as clamp(Main Level + depth * macro)^3, so
 * db = 60 log10((L + D m) / L). 0 when the patch has no Macro 4 -> Amplitude route.
 */
function boostMacroFor(db: number, parameters: Record<string, number>): number {
  const level = parameters[MAIN_LEVEL_ID] ?? 1;
  let depth = 0;
  for (const slot of MAIN_MOD_SLOTS) {
    if (parameters[slot.source] === MACRO_4_AMPLITUDE_SOURCE && parameters[slot.target] === MAIN_AMPLITUDE_TARGET) depth += parameters[slot.depth] ?? 0;
  }
  if (depth <= 0 || level <= 0) return 0;
  return clamp01((level * (10 ** (db / 60) - 1)) / depth);
}

/** The regions sounding, by id: each one's sweep phase, and where it was heading if it was moving. */
export type PlayState = Record<string, { phase: number; motion: { to: number; seconds: number } | null }>;

export interface RegionDisplay {
  level: number;
  mix: number;
  /** How far the sweep line has grown in, 0 (not there) .. 1 (full width): evenly over the fade on, back over the fade off. */
  line: number;
}

const OFF: RegionDisplay = { level: 0, mix: 0, line: 0 };

class SweepEngine {
  private voices = new Map<string, RegionVoice>();
  /** Live MIDI and roll previews. */
  private live: Instrument | null = null;
  private nextNoteId = 1;
  private previewNote: { noteId: number; key: number } | null = null;
  private liveNotes = new Map<string, { noteId: number; key: number; channel: number }>();
  private liveBend = new Map<number, number>();
  private started = false;

  /** Start audio, from a user gesture (the context resumes; the engines are already loading). */
  start() {
    this.warm();
    this.started = true;
    audioContext();
  }

  /**
   * Load the audio engines before any gesture: the context is made suspended
   * and each engine compiles its Wasm now, not during the first notes (a
   * compile on the audio thread stalls it: a delay and crackles, worst in
   * Safari). The region engine first, then the live/preview one.
   */
  warm() {
    if (this.warmed) return;
    this.warmed = true;
    const context = audioContext({ resume: false });
    const make = (onRestart: () => void) =>
      new Instrument(snapshot(doc), context, audioOutput(), (onPresetLoaded) => new SixSinesSynth(context, onPresetLoaded), onRestart);
    this.synth = make(() => this.retriggerAll());
    // A note sent while the worklet was loading was dropped: sound it now.
    const regionsReady = this.synth.ready.then(() => this.retriggerAll(), () => {});
    void regionsReady.then(() => {
      this.live = make(() => {
        this.liveNotes.clear();
        this.previewNote = null;
      });
    });
    const sync = () => {
      const patches = snapshot(doc);
      this.synth?.setPatches(patches);
      this.live?.setPatches(patches);
    };
    sync();
    subscribe(doc, sync);
    setMidiListener((event) => this.onMidi(event));
  }

  get audioStarted() {
    return this.started;
  }

  private warmed = false;
  /** Every region's note. */
  private synth: Instrument | null = null;

  display(id: string): RegionDisplay {
    return this.voices.get(id)?.shown ?? OFF;
  }

  private voice(id: string) {
    let voice = this.voices.get(id);
    if (!voice) this.voices.set(id, (voice = new RegionVoice()));
    return voice;
  }

  /** A region gone (split away, deleted, undone): its note ends. */
  private retire(id: string, voice: RegionVoice) {
    voice.level.set(0);
    voice.tail.set(0);
    voice.tailFrom = voice.tailLine = 0;
    voice.settle.set(0);
    voice.mix.set(0);
    voice.boost.set(0);
    this.noteOff(voice);
    this.voices.delete(id);
  }

  /** Macro 4 for the sweep boost, on the synth playing. */
  private boostMacro(): number {
    const db = doc.sweepBoostDb ?? DEFAULT_SWEEP_BOOST_DB;
    return this.synth?.kind === "circuit" ? circuitMacro4For(doc.circuit, db, DRONE_VELOCITY) : boostMacroFor(db, doc.synth.parameters);
  }

  /**
   * The sweep boost, `dir` +1 up (a sweep started) or -1 back to normal (it
   * ended, or the region was released), over the ramp time from where it is.
   * The frame loop turns it into the note's Macro 4 (the synth smooths the steps).
   */
  private setBoost(voice: RegionVoice, dir: -1 | 1) {
    const ramp = Math.max(0.001, doc.sweepBoostRampSec ?? DEFAULT_SWEEP_BOOST_RAMP_SEC);
    if (dir > 0) voice.boostMacro = this.boostMacro();
    const u = voice.boost.value();
    if (!voice.boost.moving && ((dir > 0 && u >= 1) || (dir < 0 && u <= 0))) return;
    voice.boost.go(dir, ramp);
  }


  /** `from`: the sweep phase a region that was fully off comes on at; `restart`: one still fading off does too. */
  private activate(voice: RegionVoice, region: Region, from = 0, restart = false) {
    if (voice.levelTarget === 1) return;
    if (voice.noteId === null) {
      // Still fading off: it comes on again where it is, over its own tail (unless `restart`).
      voice.mix.set(restart || this.levelAt(voice, now()) <= 0 ? from : voice.mix.value());
      this.noteOn(voice, region);
    }
    voice.sweepDirection = null;
    voice.levelTarget = 1;
    voice.level.go(1, Math.max(FADE_SEC, patchFade().attackSec));
    voice.settle.set(0);
    voice.settle.go(1, FADE_SEC);
  }

  /** A tap starts the voice at its first note, pauses a sweep, or resumes its last direction. */
  trigger(id: string) {
    const region = findRegion(id);
    if (!region) return;
    const voice = this.voice(id);
    if (voice.levelTarget === 0) {
      this.activate(voice, region, 0, true);
      return;
    }
    if (voice.mix.moving) {
      this.park(voice);
      return;
    }
    if (voice.settle.moving && voice.sweepDirection === null) return;
    const phase = voice.mix.value();
    this.sweep(id, phase <= 0 ? 1 : phase >= 1 ? -1 : voice.sweepDirection ?? 1);
  }

  sweep(id: string, dir: -1 | 1) {
    const region = findRegion(id);
    if (!region) return;
    const voice = this.voice(id);
    this.activate(voice, region);
    voice.sweepDirection = dir;
    const phase = voice.mix.value();
    if ((dir === 1 && phase >= 1) || (dir === -1 && phase <= 0)) {
      this.park(voice);
      return;
    }
    voice.mix.go(dir, region.slideSec, () => this.setBoost(voice, -1));
    this.setBoost(voice, 1);
  }

  private park(voice: RegionVoice, phase = voice.mix.value()) {
    voice.sweepDirection ??= phase >= 1 ? -1 : 1;
    voice.mix.set(phase);
    this.setBoost(voice, -1);
  }

  scrub(id: string, position?: number) {
    const region = findRegion(id);
    if (!region) return;
    const voice = this.voice(id);
    this.activate(voice, region);
    if (position === undefined) {
      this.park(voice);
      return;
    }
    // The playhead and pitch use the eased mix. Invert it to park the phase.
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (logisticSigmoid(mid, region.sharpness) < position) low = mid;
      else high = mid;
    }
    this.park(voice, position <= 0 ? 0 : position >= 1 ? 1 : (low + high) / 2);
  }

  /**
   * Right click: release the note, its colour fading with the patch's release:
   * like the sound, from the level it had got to, over the release's full time.
   * The sweep stops, as the note's pitch does.
   */
  release(id: string) {
    const voice = this.voices.get(id);
    if (!voice || voice.levelTarget === 0) return;
    voice.levelTarget = 0;
    voice.settle.set(0);
    this.noteOff(voice);
    this.setBoost(voice, -1);
    voice.mix.set(voice.mix.value());
    voice.tailFrom = this.levelAt(voice, now());
    voice.tailLine = this.lineAt(voice, now());
    voice.level.set(0);
    voice.tail.set(0);
    voice.tail.go(1, Math.max(FADE_SEC, patchFade().releaseSec), () => {
      voice.tailFrom = voice.tailLine = 0;
      if (voice.levelTarget === 0) voice.mix.set(0);
    });
  }

  private lineAt(voice: RegionVoice, t: number): number {
    return Math.max(voice.level.value(t), voice.tailLine * (1 - voice.tail.value(t)));
  }

  /** A region's envelope at a time (its colour shows the loudness of that): its attack, or what is left of an earlier release if that is stronger. */
  private levelAt(voice: RegionVoice, t: number, fade = patchFade()): number {
    const on = fade.attack(voice.level.value(t));
    const off = voice.tailFrom > 0 ? voice.tailFrom * fade.release(voice.tail.value(t)) : 0;
    return Math.max(on, off);
  }

  /** What is being played now (scenes save it). */
  state(): PlayState {
    const state: PlayState = {};
    for (const [id, voice] of this.voices) {
      if (voice.levelTarget === 1) state[id] = { phase: voice.mix.value(), motion: voice.mix.motion };
    }
    return state;
  }

  /**
   * Go to a scene (sweep phases by region id) from however things are: regions
   * sounding in both sweep to their new phase, all arriving together after
   * `seconds`; one that was off fades on already there; the rest are released.
   * `arrived` runs for each region once it is there.
   */
  moveTo(phases: Readonly<Record<string, number>>, seconds: number, arrived?: (id: string, voice: RegionVoice) => void) {
    for (const region of doc.regions) {
      const target = phases[region.id];
      if (target === undefined) {
        this.release(region.id);
        continue;
      }
      const voice = this.voice(region.id);
      this.activate(voice, region, target);
      this.sweepTo(voice, target, seconds, () => arrived?.(region.id, voice));
    }
  }

  /** Back to an earlier state, taking up the moves that were under way. */
  restore(state: PlayState, seconds: number) {
    this.moveTo(Object.fromEntries(Object.entries(state).map(([id, region]) => [id, region.phase])), seconds, (id, voice) => {
      const motion = state[id].motion;
      if (motion) this.sweepTo(voice, motion.to, motion.seconds);
    });
  }

  private sweepTo(voice: RegionVoice, target: number, seconds: number, arrived?: () => void) {
    const distance = target - voice.mix.value();
    const moves = Math.abs(distance) > 1e-4 && seconds > 0;
    voice.sweepDirection = moves ? (distance > 0 ? 1 : -1) : voice.sweepDirection ?? (target >= 1 ? -1 : 1);
    this.setBoost(voice, moves ? 1 : -1);
    voice.mix.goTo(target, moves ? seconds : 0, () => {
      if (moves) this.setBoost(voice, -1);
      arrived?.();
    });
  }

  releaseAll() {
    for (const id of this.voices.keys()) this.release(id);
  }

  /** Release every region except `keep`. */
  releaseOthers(keep: string | null) {
    for (const id of this.voices.keys()) if (id !== keep) this.release(id);
  }

  isOn(id: string) {
    return this.voices.get(id)?.levelTarget === 1;
  }

  // --- audio -----------------------------------------------------------------

  private noteOn(voice: RegionVoice, region: Region) {
    voice.key = regionPitches(region).a;
    voice.noteId = this.nextNoteId++;
    voice.sent.fill(NaN);
    this.synth?.send([{ type: SixSinesEventType.noteOn, noteId: voice.noteId, port: 0, channel: 0, key: voice.key, value: DRONE_VELOCITY }]);
    this.update(voice, region, now());
  }

  private noteOff(voice: RegionVoice) {
    if (voice.noteId === null) return;
    this.synth?.send([{ type: SixSinesEventType.noteOff, noteId: voice.noteId, port: 0, channel: 0, key: voice.key, value: 0 }]);
    voice.noteId = null;
  }

  /** The synth was swapped, or a preset load silenced it (and notes are dropped while it starts): sound the drones again. */
  private retriggerAll() {
    for (const [id, voice] of this.voices) {
      const region = findRegion(id);
      if (voice.noteId !== null && region) {
        voice.noteId = null;
        voice.boostMacro = this.boostMacro();
        this.noteOn(voice, region);
      }
    }
  }

  /** Advance to frame time `t`: display values for the grid, and per-voice updates to the synth. */
  frame(t: number) {
    // The picture is drawn as of when the sound now being made will be heard
    const shownAt = t - outputDelay();
    for (const [id, voice] of this.voices) {
      const region = findRegion(id);
      if (!region) {
        this.retire(id, voice);
        continue;
      }
      this.update(voice, region, t, shownAt);
    }
  }

  /** Audio values at `t`; the drawn ones at `shownAt` (behind by the output latency). */
  private update(voice: RegionVoice, region: Region, t: number, shownAt = t) {
    const mix = logisticSigmoid(voice.mix.value(t), region.sharpness);
    const fade = patchFade();
    voice.shown.level = loudness(fade.amplitude(this.levelAt(voice, shownAt, fade)));
    voice.shown.line = this.lineAt(voice, shownAt);
    voice.shown.mix = logisticSigmoid(voice.mix.value(shownAt), region.sharpness);
    const synth = this.synth;
    if (voice.noteId === null || !synth) return;
    const { a, b } = regionPitches(region);
    const colorA = hexToRgb(region.colorA);
    const colorB = hexToRgb(region.colorB);
    const values = [
      a + (b - a) * mix - voice.key,
      ...[0, 1, 2].map((i) => (colorA[i] + (colorB[i] - colorA[i]) * mix) / 255),
      voice.boost.value(t) * voice.boostMacro,
      region.pan,
    ];
    const events: SixSinesEvent[] = [];
    const identity = { noteId: voice.noteId, port: 0, channel: 0, key: voice.key };
    values.forEach((value, index) => {
      if (Math.abs(value - voice.sent[index]) < 1e-4) return;
      voice.sent[index] = value;
      events.push(index === 0
        ? { type: SixSinesEventType.noteExpression, ...identity, expressionId: ClapNoteExpression.tuning, value }
        : { type: SixSinesEventType.paramMod, ...identity, paramId: synth.macro(index), value });
    });
    synth.send(events);
  }

  // --- previews from the piano roll ---------------------------------------------

  /** Keyboard column: hold a key (on the live engine), coloured like the selected region's A. */
  previewKey(pitch: number | null) {
    const synth = this.live;
    if (!synth) return;
    if (this.previewNote) {
      synth.send([{ type: SixSinesEventType.noteOff, ...this.previewNote, port: 0, channel: 0, value: 0 }]);
      this.previewNote = null;
    }
    if (pitch === null) return;
    const note = { noteId: this.nextNoteId++, key: pitch };
    this.previewNote = note;
    synth.send(this.previewEvents(synth, note));
  }

  /** A note clicked, added or dragged in the roll: a short audition. */
  audition(pitch: number) {
    const synth = this.live;
    if (!synth) return;
    const note = { noteId: this.nextNoteId++, key: pitch };
    synth.send(this.previewEvents(synth, note));
    later(0.22, () => synth.send([{ type: SixSinesEventType.noteOff, ...note, port: 0, channel: 0, value: 0 }]), "audition");
  }

  private previewEvents(synth: Instrument, note: { noteId: number; key: number }): SixSinesEvent[] {
    const identity = { ...note, port: 0, channel: 0 };
    const region = findRegion(ui.selectedId);
    const rgb = region ? hexToRgb(region.colorA) : [0, 0, 0];
    return [
      { type: SixSinesEventType.noteOn, ...identity, value: DRONE_VELOCITY },
      ...rgb.map((c, i): SixSinesEvent => ({ type: SixSinesEventType.paramMod, ...identity, paramId: synth.macro(i + 1), value: c / 255 })),
      { type: SixSinesEventType.paramMod, ...identity, paramId: synth.macro(4), value: 0 },
      { type: SixSinesEventType.paramMod, ...identity, paramId: synth.macro(5), value: region?.pan ?? 0 },
    ];
  }

  // --- live MIDI: its own synth with the same patch -----------------

  private onMidi(event: MidiInputEvent) {
    const live = this.live;
    if (!live) return;
    if (event.type === "noteOn") {
      const id = `${event.channel}:${event.note}`;
      this.liveNoteOff(id);
      const note = { noteId: this.nextNoteId++, key: event.note, channel: event.channel };
      this.liveNotes.set(id, note);
      live.send([
        { type: SixSinesEventType.noteOn, ...note, port: 0, value: event.velocity / 127 },
        { type: SixSinesEventType.noteExpression, ...note, port: 0, expressionId: ClapNoteExpression.tuning, value: this.liveBend.get(event.channel) ?? 0 },
      ]);
    } else if (event.type === "noteOff") {
      this.liveNoteOff(`${event.channel}:${event.note}`);
    } else if (event.type === "pitchBend") {
      const semis = (event.bend / 8192) * PITCH_BEND_RANGE;
      this.liveBend.set(event.channel, semis);
      const events: SixSinesEvent[] = [];
      for (const note of this.liveNotes.values()) {
        if (note.channel === event.channel) {
          events.push({ type: SixSinesEventType.noteExpression, ...note, port: 0, expressionId: ClapNoteExpression.tuning, value: semis });
        }
      }
      live.send(events);
    } else if (event.type === "cc" && (event.controller === 120 || event.controller === 123)) {
      this.liveNotes.clear();
      live.send([{ type: SixSinesEventType.allNotesOff }]);
    }
  }

  private liveNoteOff(id: string) {
    const note = this.liveNotes.get(id);
    if (!note) return;
    this.liveNotes.delete(id);
    this.live?.send([{ type: SixSinesEventType.noteOff, ...note, port: 0, value: 0 }]);
  }

  /** Resolves once both engines are running with the patch (a render waits for this). */
  async ready() {
    this.warm();
    await this.synth?.ready;
    while (!this.live) await new Promise((resolve) => setTimeout(resolve, 10));
    await this.live.ready;
  }

  /** Silence at once: every region off, its animations at rest, every note released. */
  panic() {
    for (const voice of this.voices.values()) {
      voice.level.set(0);
      voice.tail.set(0);
      voice.tailFrom = voice.tailLine = 0;
      voice.settle.set(0);
      voice.mix.set(0);
      voice.levelTarget = 0;
      voice.noteId = null;
      voice.shown.level = 0;
      voice.shown.mix = 0;
      voice.shown.line = 0;
      voice.boost.set(0);
    }
    this.synth?.send([{ type: SixSinesEventType.allNotesOff }]);
    this.previewNote = null;
    this.liveNotes.clear();
    this.live?.send([{ type: SixSinesEventType.allNotesOff }]);
  }
}

export const engine = new SweepEngine();
// Engines load with the page (silently, suspended) rather than on the first tap.
engine.warm();
// Animation values update in the page's frame loop (before the grid draws),
// at the frame's time, whether or not audio has started.
onUpdate((time) => engine.frame(time));

// Debug handle for the console and browser checks.
(globalThis as Record<string, unknown>).__splitSweep = { engine, doc, ui };
