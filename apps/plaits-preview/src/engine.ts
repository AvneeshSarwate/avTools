// Audio, in this page or in the native CLAP host (nativeEngine.ts; setWhere
// changes over). In the page: one instrument node per instance (PlaitsNode, LxrNode, a Six Sines
// voice or CircuitSynthNode, by the instance's synth), each through its own gain (mute/solo) into
// a shared master (each instance and the master with a chain of effects,
// fxChain.ts), and clip players on a shared transport. All take the same
// event numbering; the LXR drums are one-shot and ignore note-offs and
// expressions.
//
// Timing runs on @avtools/core-timing: one root TimeContext (shared tempo map,
// drift-free logical time) and, while the transport runs, a transport branch
// that parents everything playing. A clip player is a branch of it that
// waits for its launch beat and then loops through the clip note by note; each
// note is a branch of the player that sends its note-off when its length has
// passed or when it is cancelled. So stopping a clip at a quantized beat is a
// branch that waits for that beat and cancels the player (its held notes end
// right there), and stopping the transport cancels the whole tree.
//
// Events are sent to the engine as the scheduler reaches them (realtime, no
// lookahead or timestamps), so a cancel never has to take back sent events.
import { type DateTimeContext, launch, type TimeContext } from "@avtools/core-timing";
import { snapshot, subscribe } from "valtio";
import {
  ClapNoteExpression,
  PlaitsEventType,
  PlaitsNode,
  type PlaitsEvent,
} from "../../../packages/plaits/plaits-node.js";
import { LxrNode } from "../../../packages/lxr/lxr-node.js";
import { CircuitSynthNode } from "../../../packages/circuit-synth-web/circuit-synth-web-node.js";
import { FxChain } from "./fxChain";
import { SixSinesVoice } from "./sixSinesVoice";
import { audible, chainOf, doc, type Instance, MASTER, type PreviewDoc, type SynthKind, ui } from "./model";
import { host, nativeVoices, NativeVoice, startNative, stopNative, syncNative } from "./nativeEngine";
import { pitchOffsetAt, pressureAt, timbreAt } from "./mpe";
import { compileSequence } from "./sequence";
import type { PianoRollNote } from "./pianoRoll/types";

/** Expression curves are sampled this often while a note plays. */
const CURVE_STEP_S = 0.01;

/** Where each instrument's runtime is served (vite.config.ts instrumentRuntime). */
const RUNTIME_DIR: Record<SynthKind, string> = { plaits: "plaits", lxr: "lxr", sixsines: "six-sines", circuit: "circuit-synth-web" };
const runtimeBase = (synth: SynthKind) => new URL(`${import.meta.env.BASE_URL}${RUNTIME_DIR[synth]}/`, location.origin);

/** A patch as the engine loads it: values, and Six Sines' native preset. */
interface PatchState {
  values: Record<string, number>;
  preset?: string;
}

/** What notes are played on, wherever it runs. */
interface PlayedNode {
  send(events: PlaitsEvent[]): Promise<unknown>;
  clearScheduled(events?: PlaitsEvent[]): Promise<unknown>;
  noteOn(event: { noteId?: number; key: number; velocity?: number }): Promise<unknown>;
  noteOff(event: { noteId?: number; key: number }): Promise<unknown>;
  midi1(data: ArrayLike<number>): Promise<unknown>;
}

/** What the app uses of an instrument node in the page; PlaitsNode, LxrNode, SixSinesVoice and CircuitSynthNode provide it. */
interface InstrumentNode extends PlayedNode {
  connect(destination: AudioNode): unknown;
  disconnect(): void;
  dispose(): Promise<unknown>;
  setParameters(changes: { id: number; value: number }[]): Promise<unknown>;
  loadState(state: PatchState): Promise<unknown>;
  stats(): Promise<unknown>;
}

interface Voice {
  node: InstrumentNode;
  fx: FxChain;
  gain: GainNode;
  synth: SynthKind;
}

/** A note occurrence the transport has started, for highlights. */
/** A note a player has started, for highlights (logical seconds; off is Infinity while held). */
interface Sounding {
  playerId: number;
  clipId: string;
  noteId: string;
  on: number;
  off: number;
}

let context: AudioContext | null = null;
let master: GainNode | null = null;
let masterFx: FxChain | null = null;
const voices = new Map<string, Voice>();
const nativeNodes = new Map<string, NativeVoice>();
/** The patch each engine last received, to send only what changed. */
const appliedPatch = new Map<string, PatchState>();
const creating = new Map<string, Promise<void>>();

let current: PreviewDoc = snapshot(doc) as PreviewDoc;
subscribe(doc, () => {
  current = snapshot(doc) as PreviewDoc;
  if (nativeOn) void syncNative(current).catch(report);
  else syncVoices();
  if (root) followTempo();
});

const report = (error: unknown) => console.error("[plaits-preview]", error);

export function audioContext(): AudioContext | null {
  return context;
}

/** The native host is asked for (it may still be starting). */
let nativeOn = false;

/** An instance's instrument, wherever it runs. */
function nodeOf(instanceId: string): PlayedNode | undefined {
  if (ui.where !== "native") return voices.get(instanceId)?.node;
  if (!current.instances.some((instance) => instance.id === instanceId)) return undefined;
  let node = nativeNodes.get(instanceId);
  if (!node) nativeNodes.set(instanceId, (node = new NativeVoice(instanceId)));
  return node;
}

host?.onChange(() => {
  if (!nativeOn) return;
  ui.audio = host!.state === "on" ? "on" : host!.state === "error" ? "error" : "starting";
  ui.audioError = host!.message;
});

const WHERE_KEY = "plaits-preview:audio-where";

/** What this browser had last, if it can still be had. */
export function restoreWhere() {
  try {
    if (host && localStorage.getItem(WHERE_KEY) === "native") ui.where = "native";
  } catch { /* a per-browser convenience */ }
}

/** Runs the audio in the page or in the native host; what plays goes on there from its next note. */
export async function setWhere(where: "browser" | "native") {
  if (where === ui.where || (where === "native" && !host)) return;
  const wasOn = ui.audio !== "off";
  releaseLiveNotes();
  for (const { id } of current.instances) void nodeOf(id)?.clearScheduled([{ type: PlaitsEventType.allNotesOff }]).catch(report);
  if (ui.where === "native") {
    nativeOn = false;
    stopNative();
    nativeNodes.clear();
  } else {
    dropVoices();
    void context?.suspend().catch(report);
  }
  ui.where = where;
  ui.audio = "off";
  ui.audioError = "";
  try {
    localStorage.setItem(WHERE_KEY, where);
  } catch { /* a per-browser convenience */ }
  // The host needs no gesture; the page's audio had one if it was on, and this is one too.
  if (wasOn || where === "native") await startAudio();
}

/** Start audio (in the page it needs a user gesture the first time). */
export async function startAudio(): Promise<void> {
  if (ui.where === "native") {
    if (nativeOn && host!.state === "on") return;
    nativeOn = true;
    ui.audio = "starting";
    await startNative(current);
    return;
  }
  if (!context) {
    ui.audio = "starting";
    try {
      context = new AudioContext({ latencyHint: "interactive" });
      master = context.createGain();
      master.gain.value = 0.9;
      masterFx = new FxChain(context, master, context.destination, dryOf);
    } catch (error) {
      ui.audio = "error";
      ui.audioError = String(error);
      throw error;
    }
  }
  await context.resume();
  syncVoices();
  await Promise.all(creating.values());
  if (ui.where === "browser") ui.audio = "on";
}

function dropVoice(id: string, voice: Voice) {
  appliedPatch.delete(id);
  voice.gain.disconnect();
  voice.fx.dispose();
  voice.node.disconnect();
  void voice.node.dispose().catch(report);
  voices.delete(id);
}

/** The page's engines go; its master effects too, by an empty chain. */
function dropVoices() {
  for (const [id, voice] of voices) dropVoice(id, voice);
  masterFx?.sync([], current.tempo);
}

function syncVoices() {
  if (!context || !master || ui.where !== "browser") return;
  const instances = current.instances;
  for (const [id, voice] of voices) {
    // Gone, or switched to the other instrument (recreated below).
    const instance = instances.find((candidate) => candidate.id === id);
    if (!instance || instance.synth !== voice.synth) {
      dropVoice(id, voice);
    }
  }
  for (const instance of instances) {
    if (!voices.has(instance.id) && !creating.has(instance.id)) createVoice(instance);
  }
  for (const instance of instances) {
    const voice = voices.get(instance.id);
    if (!voice) continue;
    voice.gain.gain.setTargetAtTime(audible(instance, instances) ? 1 : 0, context.currentTime, 0.01);
    syncPatch(instance.id, voice.node, instance);
    voice.fx.sync(chainOf(current, instance.id), current.tempo);
  }
  masterFx!.sync(chainOf(current, MASTER), current.tempo);
}

/** An instance's sound before its effects, for a sidechain: never a loop. */
function dryOf(instanceId: string): AudioNode | null {
  return voices.get(instanceId)?.fx.input ?? null;
}

/**
 * The engine follows the document's patch: edits, presets and undo all
 * arrive here. Changed values go as parameter changes; a value that went
 * away (back to its default) needs the whole patch reloaded.
 */
function syncPatch(id: string, node: InstrumentNode, { values, preset }: PatchState) {
  const applied = appliedPatch.get(id);
  if (applied?.values === values && applied.preset === preset) return;
  appliedPatch.set(id, { values, preset });
  if (!applied || applied.preset !== preset || Object.keys(applied.values).some((key) => !(key in values))) {
    void node.loadState({ values: { ...values }, preset }).catch(report);
    return;
  }
  const changes: { id: number; value: number }[] = [];
  for (const [key, value] of Object.entries(values)) {
    if (applied.values[key] !== value) changes.push({ id: Number(key), value });
  }
  if (changes.length) void node.setParameters(changes).catch(report);
}

function createVoice(instance: Instance) {
  const ctx = context!;
  const synth = instance.synth;
  const base = runtimeBase(synth);
  const options = { state: { values: { ...instance.values } } };
  const created: Promise<InstrumentNode> = synth === "sixsines"
    ? SixSinesVoice.create(ctx, base, { values: { ...instance.values }, preset: instance.preset })
    : synth === "circuit"
    ? CircuitSynthNode.create(ctx, {
      ...options,
      workletUrl: new URL("circuit-synth-web-worklet.js", base),
      prepareUrl: new URL("circuit-synth-web-prepare.js", base),
      wasmUrl: new URL("circuit-synth-web.wasm", base),
    })
    : synth === "lxr"
    ? LxrNode.create(ctx, { ...options, workletUrl: new URL("lxr-worklet.js", base), wasmUrl: new URL("lxr.wasm", base) })
    : PlaitsNode.create(ctx, { ...options, workletUrl: new URL("plaits-worklet.js", base), wasmUrl: new URL("plaits.wasm", base) });
  const promise = created.then((node) => {
    creating.delete(instance.id);
    // Removed, or switched instrument, or the audio went to the host, while it was loading.
    if (ui.where !== "browser" || !current.instances.some((candidate) => candidate.id === instance.id && candidate.synth === synth)) {
      void node.dispose().catch(report);
      syncVoices();
      return;
    }
    const gain = ctx.createGain();
    gain.gain.value = audible(instance, current.instances) ? 1 : 0;
    const input = ctx.createGain();
    node.connect(input);
    gain.connect(master!);
    voices.set(instance.id, { node, fx: new FxChain(ctx, input, gain, dryOf), gain, synth });
    appliedPatch.set(instance.id, { values: instance.values, preset: instance.preset });
    // The patch may have changed while loading.
    const latest = current.instances.find((candidate) => candidate.id === instance.id);
    if (latest) syncPatch(instance.id, node, latest);
    // Its effects, and any others' sidechains from it.
    syncVoices();
  }, (error) => {
    creating.delete(instance.id);
    report(error);
  });
  creating.set(instance.id, promise);
}

// ---------------------------------------------------------------- live input

let liveNoteId = 1_000_000_000;
const liveHeld = new Map<string, { instanceId: string; noteId: number; key: number }>();

/** A note held from the computer keyboard or the roll's keyboard column. `tag` identifies it for the release. */
export function liveNoteOn(instanceId: string, tag: string, key: number, velocity = 0.8) {
  const node = nodeOf(instanceId);
  if (!node) return;
  liveNoteOff(tag);
  const noteId = liveNoteId++;
  liveHeld.set(tag, { instanceId, noteId, key });
  void node.noteOn({ noteId, key, velocity }).catch(report);
}

export function liveNoteOff(tag: string) {
  const held = liveHeld.get(tag);
  if (!held) return;
  liveHeld.delete(tag);
  void nodeOf(held.instanceId)?.noteOff({ noteId: held.noteId, key: held.key }).catch(report);
}

export function releaseLiveNotes() {
  for (const tag of [...liveHeld.keys()]) liveNoteOff(tag);
}

/** A short audition (a note drawn or clicked in the roll). */
export function previewNote(instanceId: string, key: number, velocity: number) {
  const tag = `preview:${key}`;
  liveNoteOn(instanceId, tag, key, velocity);
  window.setTimeout(() => {
    if (liveHeld.get(tag)) liveNoteOff(tag);
  }, 250);
}

/** Raw MIDI 1 (the engine does MPE itself) to one instance. */
export function midiIn(instanceId: string, bytes: ArrayLike<number>) {
  void nodeOf(instanceId)?.midi1(bytes).catch(report);
}

export async function voiceCounts(): Promise<Record<string, number>> {
  if (ui.where === "native") return nativeVoices();
  const out: Record<string, number> = {};
  await Promise.all([...voices].map(async ([id, voice]) => {
    const stats = await voice.node.stats().catch(() => null) as { activeVoiceCount?: number } | null;
    out[id] = Number(stats?.activeVoiceCount ?? 0);
  }));
  return out;
}

// ---------------------------------------------------------------- clock

let root: DateTimeContext | null = null;

/** The page's root TimeContext: a heartbeat keeps its logical time at "now" for new branches. */
function rootContext(): DateTimeContext {
  if (root) return root;
  launch(async (ctx) => {
    root = ctx;
    while (true) {
      await ctx.waitSec(1 / 60);
    }
  }, { bpm: current.tempo, debugName: "plaits-preview-root" });
  if (!root) throw new Error("launch did not start synchronously");
  return root;
}

/** Send events to an instance's engine now. */
function send(instanceId: string, events: PlaitsEvent[]) {
  void nodeOf(instanceId)?.send(events).catch(report);
}

/** The logical time things happen at outside a timeslice (a cancel from a click). */
const logicalNow = () => rootContext().rootContext!.mostRecentDescendentTime;

// ---------------------------------------------------------------- transport

/**
 * A clip playing (or due to) on an instance, in transport beats: from `start`,
 * where its first loop begins, until `end` (Infinity while it runs). The
 * engine plays any number per instance; the session view's launch actions
 * keep it to one per column (launch.ts).
 */
export interface Player {
  id: number;
  instanceId: string;
  clipId: string;
  start: number;
  end: number;
}

interface PlayerRun extends Player {
  cancel: () => void;
  stopper: { cancel: () => void } | null;
}

let transport: TimeContext | null = null;
let transportHandle: { cancel: () => void } | null = null;
/** Root beat where transport beat 0 is. */
let originBeats = 0;
let players: PlayerRun[] = [];
let playerId = 1;
let engineNoteId = 1;
let sounding: Sounding[] = [];

const rootBeatsAt = (time: number) => rootContext().tempo.beatsAtTime(time);
/** What is audible now, in logical seconds (output latency behind the scheduler). */
const audibleTime = () => rootContext().scheduler.now() - (ui.where === "browser" ? context?.outputLatency ?? 0 : 0);

/** The transport position in beats (as heard), or null when stopped. */
export function transportBeat(): number | null {
  if (!ui.playing) return null;
  return Math.max(0, rootBeatsAt(audibleTime()) - originBeats);
}

/** Notes of a clip sounding now (ids), for highlights. */
export function soundingNotes(clipId: string): string[] {
  if (!ui.playing) return [];
  const now = audibleTime();
  return sounding.filter((s) => s.clipId === clipId && s.on <= now && now < s.off).map((s) => s.noteId);
}

/** The clip players, current and queued. */
export function currentPlayers(): readonly Readonly<Player>[] {
  return ui.sequencing ? [...sequenceLines.values()] : players;
}

/**
 * The transport beat a launch lands on with this quantization (beats; 0 =
 * immediately): the next boundary from now. With the transport stopped, 0.
 */
export function launchBeat(quantize: number): number {
  if (!ui.playing) return 0;
  const now = rootBeatsAt(rootContext().scheduler.now()) - originBeats;
  if (!(quantize > 0)) return Math.max(0, now);
  return Math.ceil(now / quantize - 1e-9) * quantize;
}

/** Start the transport (if it is not running) with beat 0 at the current moment. */
function ensureTransport(): TimeContext {
  if (transport) return transport;
  const r = rootContext();
  originBeats = rootBeatsAt(r.rootContext!.mostRecentDescendentTime);
  transportHandle = r.branch(async (ctx) => {
    transport = ctx;
    // Lives until cancelled; players and stoppers are its branches.
    while (true) await ctx.waitSec(3600);
  }, "transport");
  ui.playing = true;
  return transport!;
}

/** Play a clip on an instance from a transport beat (see launchBeat); starts the transport. */
export function startClip(instanceId: string, clipId: string, at: number): Player {
  const t = ensureTransport();
  const run: PlayerRun = { id: playerId++, instanceId, clipId, start: at, end: Infinity, cancel: () => {}, stopper: null };
  const handle = t.branch((ctx) => playClip(ctx, run), `clip-${clipId}`);
  run.cancel = handle.cancel;
  handle.finally(() => {
    players = players.filter((candidate) => candidate !== run);
    run.stopper?.cancel();
  });
  players.push(run);
  return run;
}

/** Stop a player at a transport beat: a queued one that has not started is dropped. */
export function stopPlayer(id: number, at: number) {
  const run = players.find((candidate) => candidate.id === id);
  if (!run || !transport) return;
  if (at >= run.end) return;
  run.end = at;
  run.stopper?.cancel();
  if (at <= run.start || at <= launchBeat(0)) {
    run.cancel();
    return;
  }
  run.stopper = transport.branch(async (ctx) => {
    await ctx.wait(originBeats + at - ctx.beats);
    run.cancel();
  }, "stop");
}

async function playClip(ctx: TimeContext, run: PlayerRun) {
  const ahead = originBeats + run.start - ctx.beats;
  if (ahead > 0) await ctx.wait(ahead);
  while (!endsBy(ctx, run)) {
    const instance = current.instances.find((candidate) => candidate.id === run.instanceId);
    const clip = instance?.clips.find((candidate) => candidate?.id === run.clipId);
    // Deleted (or emptied) while playing: it stops.
    if (!clip || !(clip.loopLength > 0)) return;
    const { loopLength } = clip;
    // One pass with the clip as it is now; edits apply from the next pass.
    await playPass(ctx, run, clip.notes, loopLength, 0);
  }
  // Got to its end before its stopper did: held notes end here too.
  run.cancel();
}

/** Whether a player's end has come: what is due on that very beat is not its to play. */
const endsBy = (ctx: TimeContext, run: Player) => ctx.beats - originBeats >= run.end - 1e-6;

async function playPass(ctx: TimeContext, run: Player, sourceNotes: PianoRollNote[], loopLength: number, transpose: number) {
  const notes = sourceNotes
    .filter((note) => note.position >= 0 && note.position < loopLength)
    .sort((a, b) => a.position - b.position);
  let cursor = 0;
  for (const note of notes) {
    if (note.position > cursor) await ctx.wait(note.position - cursor);
    cursor = note.position;
    // The stopper is due on the same beat, and may come after this.
    if (endsBy(ctx, run)) return;
    // A note is cut at its loop's end, as in Ableton.
    playNote(ctx, run, note, Math.min(note.duration, loopLength - note.position), transpose);
  }
  if (loopLength > cursor) await ctx.wait(loopLength - cursor);
}

/** One note as a branch of its player: on now, expression points while held, off when done or cancelled. */
function playNote(parent: TimeContext, run: Player, note: PianoRollNote, beats: number, transpose: number) {
  const { instanceId } = run;
  const noteId = engineNoteId++;
  const key = note.pitch + transpose;
  if (key < 0 || key > 127) return;
  const on = parent.time;
  send(instanceId, [{ type: PlaitsEventType.noteOn, noteId, key, value: Math.max(0, Math.min(1, note.velocity / 127)) }]);
  const entry: Sounding = { playerId: run.id, clipId: run.clipId, noteId: note.id, on, off: Infinity };
  sounding.push(entry);
  // Only the curves a note has: a missing curve leaves the expression alone.
  const curves: [number, (t: number) => number][] = [];
  if (note.mpePitch?.points.length) curves.push([ClapNoteExpression.tuning, (t) => pitchOffsetAt(note, t)]);
  if (note.mpePressure?.points.length) curves.push([ClapNoteExpression.pressure, (t) => pressureAt(note, t) / 127]);
  if (note.mpeTimbre?.points.length) curves.push([ClapNoteExpression.brightness, (t) => timbreAt(note, t) / 127]);
  const last = new Map<number, number>();
  const express = (time: number, u: number) => {
    const events: PlaitsEvent[] = [];
    for (const [id, at] of curves) {
      const value = at(u);
      if (last.get(id) === value) continue;
      last.set(id, value);
      events.push({ type: PlaitsEventType.noteExpression, noteId, key, expressionId: id, value });
    }
    if (events.length) send(instanceId, events);
  };
  express(on, 0);
  let released = false;
  const release = (time: number) => {
    if (released) return;
    released = true;
    entry.off = time;
    send(instanceId, [{ type: PlaitsEventType.noteOff, noteId, key, value: 0 }]);
  };
  const handle = parent.branch(async (ctx) => {
    const startBeats = ctx.beats;
    if (curves.length) {
      // Step through the curves while the note is held.
      while (ctx.beats - startBeats < beats - 1e-9) {
        const step = Math.min(beats - (ctx.beats - startBeats), CURVE_STEP_S * (ctx.bpm / 60));
        await ctx.wait(step);
        express(ctx.time, Math.min(1, (ctx.beats - startBeats) / beats));
      }
    } else {
      await ctx.wait(beats);
    }
    release(ctx.time);
  }, `note-${key}`);
  handle.handleCancel(() => release(logicalNow()));
}

interface PlayingLine extends Player {
  row: number;
  duration: number;
  transpose: number;
}
export const sequenceLines = new Map<number, PlayingLine>();
let playbackRequest = 0;
export const requestPlayback = () => ++playbackRequest;
export const isCurrentRequest = (request: number) => request === playbackRequest;

export async function playSequence() {
  const { columns, errors } = compileSequence(doc);
  if (errors.length || !columns.some(lines => lines.length)) return;
  const request = requestPlayback();
  await startAudio();
  if (!isCurrentRequest(request)) return;
  stop();
  const t = ensureTransport();
  ui.sequencing = true;
  ui.sequenceError = "";
  columns.forEach((lines, column) => {
    if (!lines.length) return;
    t.branch(async ctx => {
      while (true) {
        for (const line of lines) {
          const instance = current.instances.find(i => i.id === line.instanceId);
          const clip = instance?.clips.find(c => c?.id === line.clipId);
          if (!clip || !Number.isFinite(clip.loopLength) || clip.loopLength <= 0) {
            ui.sequenceError = `Column ${column + 1}, line ${line.row + 1}: “${line.name}” is unavailable.`;
            queueMicrotask(() => { if (transport === t) stop(); });
            return;
          }
          const run = { ...line, id: playerId++, start: ctx.beats - originBeats,
            duration: clip.loopLength * line.repeats, end: Infinity };
          sequenceLines.set(column, run);
          for (let pass = 0; pass < line.repeats; pass++) {
            await playPass(ctx, run, clip.notes, clip.loopLength, line.transpose);
          }
        }
      }
    }, `sequence-${column}`);
  });
}

export async function play() {
  const request = requestPlayback();
  await startAudio();
  if (!isCurrentRequest(request)) return;
  ensureTransport();
}

/** Stop the transport: every clip stops and every voice is released. */
export function stop() {
  requestPlayback();
  sequenceLines.clear();
  ui.sequencing = false;
  if (!ui.playing) return;
  ui.playing = false;
  transportHandle?.cancel();
  transportHandle = null;
  transport = null;
  players = [];
  sounding = [];
  for (const { id } of current.instances) {
    void nodeOf(id)?.clearScheduled([{ type: PlaitsEventType.allNotesOff }]).catch(report);
  }
}

/** The tempo follows the document; core-timing retimes pending beat waits. */
let appliedTempo: number | null = null;
function followTempo() {
  if (current.tempo === appliedTempo || !(current.tempo > 0)) return;
  appliedTempo = current.tempo;
  rootContext().setBpm(current.tempo);
}
