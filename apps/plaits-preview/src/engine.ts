// Audio: one PlaitsNode per instance, each through its own gain (mute/solo)
// into a shared master, and a clip player on a shared transport.
//
// The player is a look-ahead scheduler. Every TICK_MS it turns the notes
// starting in the next LOOKAHEAD_S of transport time into timed engine events
// (note on/off and MPE note expressions sampled along each curve) and hands
// those due before the horizon to PlaitsNode.schedule(), which places them
// sample-accurately inside the AudioWorklet. Events that fall later (note-offs,
// the tail of an expression curve) wait in a pending list until their window,
// because schedule() takes events in time order only. Stop drops whatever is
// queued (clearScheduled) and releases every voice.
import { snapshot, subscribe } from "valtio";
import {
  ClapNoteExpression,
  PlaitsEventType,
  PlaitsNode,
  type PlaitsEvent,
} from "../../../packages/plaits/plaits-node.js";
import { audible, doc, type Instance, type PreviewDoc, ui } from "./model";
import { pitchOffsetAt, pressureAt, timbreAt } from "./mpe";
import type { PianoRollNote } from "./pianoRoll/types";

const TICK_MS = 25;
const LOOKAHEAD_S = 0.12;
/** Expression curves are sampled this often while a note plays. */
const CURVE_STEP_S = 0.01;
/** Transport start offset, so the first notes are not already late. */
const START_DELAY_S = 0.06;

const runtimeBase = () => new URL(`${import.meta.env.BASE_URL}plaits/`, location.origin);

interface Voice {
  node: PlaitsNode;
  gain: GainNode;
}

interface Pending {
  time: number;
  seq: number;
  instanceId: string;
  event: PlaitsEvent;
}

/** A note occurrence the transport has started, for highlights. */
interface Sounding {
  instanceId: string;
  noteId: string;
  on: number;
  off: number;
}

let context: AudioContext | null = null;
let master: GainNode | null = null;
const voices = new Map<string, Voice>();
/** The patch each engine last received, to send only what changed. */
const appliedPatch = new Map<string, Record<string, number>>();
const creating = new Map<string, Promise<void>>();

let current: PreviewDoc = snapshot(doc) as PreviewDoc;
subscribe(doc, () => {
  current = snapshot(doc) as PreviewDoc;
  syncVoices();
});

const report = (error: unknown) => console.error("[plaits-preview]", error);

export function audioContext(): AudioContext | null {
  return context;
}

/** Start audio (needs a user gesture the first time). */
export async function startAudio(): Promise<void> {
  if (!context) {
    ui.audio = "starting";
    try {
      context = new AudioContext({ latencyHint: "interactive" });
      master = context.createGain();
      master.gain.value = 0.9;
      master.connect(context.destination);
    } catch (error) {
      ui.audio = "error";
      ui.audioError = String(error);
      throw error;
    }
  }
  await context.resume();
  syncVoices();
  await Promise.all(creating.values());
  ui.audio = "on";
}

function syncVoices() {
  if (!context || !master) return;
  const instances = current.instances;
  for (const instance of instances) {
    if (!voices.has(instance.id) && !creating.has(instance.id)) createVoice(instance);
  }
  for (const [id, voice] of voices) {
    if (!instances.some((instance) => instance.id === id)) {
      appliedPatch.delete(id);
      voice.gain.disconnect();
      voice.node.disconnect();
      void voice.node.dispose().catch(report);
      voices.delete(id);
    }
  }
  for (const instance of instances) {
    const voice = voices.get(instance.id);
    if (!voice) continue;
    voice.gain.gain.setTargetAtTime(audible(instance, instances) ? 1 : 0, context.currentTime, 0.01);
    syncPatch(instance.id, voice.node, instance.values);
  }
}

/**
 * The engine follows the document's patch: edits, presets and undo all
 * arrive here. Changed values go as parameter changes; a value that went
 * away (back to its default) needs the whole patch reloaded.
 */
function syncPatch(id: string, node: PlaitsNode, values: Record<string, number>) {
  const applied = appliedPatch.get(id);
  if (applied === values) return;
  appliedPatch.set(id, values);
  if (!applied || Object.keys(applied).some((key) => !(key in values))) {
    void node.loadState({ values: { ...values } }).catch(report);
    return;
  }
  const changes: { id: number; value: number }[] = [];
  for (const [key, value] of Object.entries(values)) {
    if (applied[key] !== value) changes.push({ id: Number(key), value });
  }
  if (changes.length) void node.setParameters(changes).catch(report);
}

function createVoice(instance: Instance) {
  const ctx = context!;
  const base = runtimeBase();
  const promise = PlaitsNode.create(ctx, {
    workletUrl: new URL("plaits-worklet.js", base),
    wasmUrl: new URL("plaits.wasm", base),
    state: { values: { ...instance.values } },
  }).then((node) => {
    creating.delete(instance.id);
    // Removed while it was loading.
    if (!current.instances.some((candidate) => candidate.id === instance.id)) {
      void node.dispose().catch(report);
      return;
    }
    const gain = ctx.createGain();
    gain.gain.value = audible(instance, current.instances) ? 1 : 0;
    node.connect(gain);
    gain.connect(master!);
    voices.set(instance.id, { node, gain });
    appliedPatch.set(instance.id, instance.values);
    // The patch may have changed while loading.
    const latest = current.instances.find((candidate) => candidate.id === instance.id);
    if (latest) syncPatch(instance.id, node, latest.values);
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
  const voice = voices.get(instanceId);
  if (!voice) return;
  liveNoteOff(tag);
  const noteId = liveNoteId++;
  liveHeld.set(tag, { instanceId, noteId, key });
  void voice.node.noteOn({ noteId, key, velocity }).catch(report);
}

export function liveNoteOff(tag: string) {
  const held = liveHeld.get(tag);
  if (!held) return;
  liveHeld.delete(tag);
  void voices.get(held.instanceId)?.node.noteOff({ noteId: held.noteId, key: held.key }).catch(report);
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
  void voices.get(instanceId)?.node.midi1(bytes).catch(report);
}

export async function voiceCounts(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  await Promise.all([...voices].map(async ([id, voice]) => {
    const stats = await voice.node.stats().catch(() => null);
    out[id] = Number(stats?.activeVoiceCount ?? 0);
  }));
  return out;
}

// ---------------------------------------------------------------- transport

let startTime = 0;      // context time of transport beat 0
let tempo = 120;        // bpm the anchor was taken at
let scheduledBeat = 0;  // notes starting before this beat are generated
let tickTimer: number | undefined;
let pending: Pending[] = [];
let seq = 0;
let engineNoteId = 1;
let sounding: Sounding[] = [];
const lastScheduled = new Map<string, number>();

const secondsPerBeat = () => 60 / tempo;
const timeAt = (beat: number) => startTime + beat * secondsPerBeat();
const beatAt = (time: number) => (time - startTime) / secondsPerBeat();

/** The transport position in beats, or null when stopped. */
export function transportBeat(): number | null {
  if (!ui.playing || !context) return null;
  return Math.max(0, beatAt(context.currentTime - context.outputLatency));
}

/** Notes of each instance's clip sounding now (ids), for highlights. */
export function soundingNotes(instanceId: string): string[] {
  if (!context || !ui.playing) return [];
  const now = context.currentTime - context.outputLatency;
  return sounding.filter((s) => s.instanceId === instanceId && s.on <= now && now < s.off).map((s) => s.noteId);
}

export async function play() {
  await startAudio();
  if (ui.playing || !context) return;
  tempo = current.tempo;
  startTime = context.currentTime + START_DELAY_S;
  scheduledBeat = 0;
  pending = [];
  sounding = [];
  ui.playing = true;
  tick();
  tickTimer = window.setInterval(tick, TICK_MS);
}

export function stop() {
  if (!ui.playing) return;
  ui.playing = false;
  window.clearInterval(tickTimer);
  pending = [];
  sounding = [];
  lastScheduled.clear();
  for (const voice of voices.values()) {
    void voice.node.clearScheduled([{ type: PlaitsEventType.allNotesOff }]).catch(report);
  }
}

/** Re-anchor so the beat under the playhead stays put through a tempo change. */
function followTempo() {
  if (!context || current.tempo === tempo) return;
  const now = context.currentTime;
  const beat = beatAt(now);
  tempo = current.tempo;
  startTime = now - beat * secondsPerBeat();
}

function tick() {
  if (!context || !ui.playing) return;
  followTempo();
  const horizon = context.currentTime + LOOKAHEAD_S;
  const endBeat = beatAt(horizon);
  if (endBeat > scheduledBeat) {
    for (const instance of current.instances) generate(instance, scheduledBeat, endBeat);
    scheduledBeat = endBeat;
  }
  flush(horizon);
  const forget = context.currentTime - 1;
  if (sounding.length > 256) sounding = sounding.filter((s) => s.off > forget);
}

/** Queue every occurrence of the clip's notes that starts in [fromBeat, toBeat). */
function generate(instance: Instance, fromBeat: number, toBeat: number) {
  const { loopLength, notes } = instance.clip;
  if (!(loopLength > 0)) return;
  for (const note of notes) {
    if (note.position >= loopLength || note.position < 0) continue;
    // First loop pass whose copy of the note starts at or after fromBeat.
    let pass = Math.ceil((fromBeat - note.position) / loopLength);
    for (let start = pass * loopLength + note.position; start < toBeat; pass += 1, start = pass * loopLength + note.position) {
      // A note is cut at its loop's end, as in Ableton.
      const end = Math.min(start + note.duration, (pass + 1) * loopLength);
      queueNote(instance.id, note, timeAt(start), timeAt(end));
    }
  }
}

function queueNote(instanceId: string, note: PianoRollNote, on: number, off: number) {
  const noteId = engineNoteId++;
  const key = note.pitch;
  const push = (time: number, event: PlaitsEvent) => pending.push({ time, seq: seq++, instanceId, event: { ...event, time } });
  const expression = (time: number, expressionId: number, value: number) =>
    push(time, { type: PlaitsEventType.noteExpression, noteId, key, expressionId, value });

  push(on, { type: PlaitsEventType.noteOn, noteId, key, value: Math.max(0, Math.min(1, note.velocity / 127)) });
  // Only the curves a note has: a missing curve leaves the expression alone.
  const curves: [boolean, number, (t: number) => number][] = [
    [!!note.mpePitch?.points.length, ClapNoteExpression.tuning, (t) => pitchOffsetAt(note, t)],
    [!!note.mpePressure?.points.length, ClapNoteExpression.pressure, (t) => pressureAt(note, t) / 127],
    [!!note.mpeTimbre?.points.length, ClapNoteExpression.brightness, (t) => timbreAt(note, t) / 127],
  ];
  const length = Math.max(0, off - on);
  const steps = Math.max(1, Math.ceil(length / CURVE_STEP_S));
  for (const [present, id, at] of curves) {
    if (!present) continue;
    expression(on, id, at(0));
    const points = id === ClapNoteExpression.tuning ? note.mpePitch!.points
      : id === ClapNoteExpression.pressure ? note.mpePressure!.points : note.mpeTimbre!.points;
    if (points.length < 2) continue;
    let last = at(0);
    for (let step = 1; step < steps; step += 1) {
      const t = step / steps;
      const value = at(t);
      if (value !== last) expression(on + t * length, id, value);
      last = value;
    }
  }
  push(off, { type: PlaitsEventType.noteOff, noteId, key, value: 0 });
  sounding.push({ instanceId, noteId: note.id, on, off });
}

function flush(horizon: number) {
  if (pending.length === 0) return;
  pending.sort((a, b) => a.time - b.time || a.seq - b.seq);
  let due = 0;
  while (due < pending.length && pending[due].time < horizon) due += 1;
  if (due === 0) return;
  const batch = pending.slice(0, due);
  pending = pending.slice(due);
  const byInstance = new Map<string, PlaitsEvent[]>();
  for (const item of batch) {
    let list = byInstance.get(item.instanceId);
    if (!list) byInstance.set(item.instanceId, (list = []));
    list.push(item.event);
  }
  const now = context!.currentTime;
  for (const [id, events] of byInstance) {
    const voice = voices.get(id);
    if (!voice) continue;
    // A late tick (a throttled background tab) must not hand the worklet the
    // past, nor anything before what it already has (schedule() is in order).
    let floor = Math.max(now, lastScheduled.get(id) ?? 0);
    for (const event of events) floor = event.time = Math.max(event.time!, floor);
    lastScheduled.set(id, floor);
    void voice.node.schedule(events).catch(report);
  }
}
