// The document's instruments and effect chains in the native CLAP host
// (oscClapHost, run by the dev server) instead of this page: a track per
// instance, its effects, the master's, all following the document. The
// transport stays in the page (engine.ts) and sends its notes there.
import { EFFECTS } from "../../../packages/fx/catalog.js";
import { base64, type HostEffect, type HostGraph, type HostNode } from "../../../packages/native-audio/graph";
import { ClapHost, type EngineEvent, hostPath } from "../../../packages/native-audio/host";
import { meterListeners, onMeterListener } from "./meters";
import { audible, chainOf, type Effect, findEffect, type Instance, MASTER, type PreviewDoc, type SynthKind } from "./model";
import { initPreset, presetValues } from "./sixSines";

const PLUGIN: Record<SynthKind, string> = { plaits: "plaits", lxr: "lxr", sixsines: "six-sines", circuit: "circuit" };
/** As the page's own master (engine.ts). */
const MASTER_GAIN = 0.9;

const path = hostPath();
/** Null where there is no host to run (a static build). */
export const host = path === null ? null : new ClapHost(path);

let current: PreviewDoc | null = null;

/** The effects' encoders for structured state, once loaded. */
const encoders = new Map<string, ((data: unknown) => Uint8Array) | null>();
const encoded = new WeakMap<object, string>();

function encodeData(effect: Effect): string | undefined {
  if (!effect.data) return undefined;
  const encode = encoders.get(effect.kind);
  if (encode === undefined) {
    encoders.set(effect.kind, null);
    void EFFECTS.find((e) => e.kind === effect.kind)?.load().then((module) => {
      encoders.set(effect.kind, (module.encodeData as ((data: unknown) => Uint8Array) | undefined) ?? null);
      if (current) void syncNative(current);
    }, (error) => console.error("[plaits-preview] effect", effect.kind, error));
  }
  if (!encode) return undefined;
  // Snapshots are never changed, so one encoding does for as long as the data stays the same.
  let bytes = encoded.get(effect.data as object);
  if (bytes === undefined) encoded.set(effect.data as object, (bytes = base64(encode(effect.data))));
  return bytes;
}

/**
 * Six Sines parameters that were changed on this preset at some time: when a
 * change goes away (undo), the preset's value is said, as leaving it out would
 * reload the plugin.
 */
const touched = new Map<string, { preset: string | undefined; ids: Set<string> }>();

function sixSinesParams({ id, preset, values }: Instance): Record<string, number> {
  let entry = touched.get(id);
  if (!entry || entry.preset !== preset) touched.set(id, (entry = { preset, ids: new Set() }));
  for (const key in values) entry.ids.add(key);
  const base = presetValues(preset);
  const params: Record<string, number> = {};
  for (const key of entry.ids) {
    const value = values[key] ?? base[key];
    if (value !== undefined) params[key] = value;
  }
  return params;
}

function instrumentOf(instance: Instance): HostNode {
  const plugin = PLUGIN[instance.synth];
  // Six Sines and Circuit Synth are not told the tempo in the page either.
  if (instance.synth === "sixsines") return { plugin, state: instance.preset ?? initPreset, params: sixSinesParams(instance), transport: false };
  return { plugin, params: instance.values, transport: instance.synth !== "circuit" };
}

const effectsOf = (doc: PreviewDoc, chain: string): HostEffect[] =>
  chainOf(doc, chain).map((effect) => ({
    id: effect.id,
    plugin: `fx/${effect.kind}`,
    params: effect.values,
    data: encodeData(effect),
    bypass: Boolean(effect.off),
    sidechain: effect.key,
  }));

const graphOf = (doc: PreviewDoc): HostGraph => ({
  tempo: doc.tempo,
  tracks: doc.instances.map((instance) => ({
    id: instance.id,
    instrument: instrumentOf(instance),
    fx: effectsOf(doc, instance.id),
    gain: audible(instance, doc.instances) ? 1 : 0,
  })),
  master: { gain: MASTER_GAIN, fx: effectsOf(doc, MASTER) },
});

export function syncNative(doc: PreviewDoc) {
  current = doc;
  const done = host!.sync(graphOf(doc));
  // After the graph that has the effects.
  followAll();
  return done;
}

export async function startNative(doc: PreviewDoc) {
  void syncNative(doc);
  await host!.connect();
}

export function stopNative() {
  current = null;
  for (const id of [...following.keys()]) follow(id);
  touched.clear();
  host!.disconnect();
}

export async function nativeVoices(): Promise<Record<string, number>> {
  const status = await host!.status();
  return Object.fromEntries(Object.entries(status?.tracks ?? {}).map(([id, { voices }]) => [id, voices]));
}

// ---------------------------------------------------------------- meters

const following = new Map<string, { address: string; stop: () => void }>();

/** Watches an effect's meters where it is now: moving it to another chain changes its address. */
function follow(id: string) {
  const listen = meterListeners.get(id);
  const found = current && listen ? findEffect(current, id) : null;
  const address = found ? `${found.chain === MASTER ? "/master" : `/track/${found.chain}`}/fx/${id}` : undefined;
  const now = following.get(id);
  if (now?.address === address) return;
  now?.stop();
  following.delete(id);
  if (address) following.set(id, { address, stop: host!.watchMeters(address, (values) => meterListeners.get(id)?.(values)) });
}
function followAll() {
  for (const id of new Set([...meterListeners.keys(), ...following.keys()])) follow(id);
}
if (host) onMeterListener(follow);

// ---------------------------------------------------------------- an instance's instrument

const NOTE_ON = 1, NOTE_OFF = 2, MIDI1 = 7;

/** What engine.ts plays an instance through; its patch and its effects follow the document. */
export class NativeVoice {
  constructor(private readonly id: string) {}
  async send(events: EngineEvent[]) {
    host!.send(this.id, events);
  }
  /** Nothing is ever scheduled ahead; the events go at once. */
  clearScheduled(events: EngineEvent[] = []) {
    return this.send(events);
  }
  noteOn({ noteId, key, velocity = 0.8 }: { noteId?: number; key: number; velocity?: number }) {
    return this.send([{ type: NOTE_ON, noteId, key, value: velocity }]);
  }
  noteOff({ noteId, key }: { noteId?: number; key: number }) {
    return this.send([{ type: NOTE_OFF, noteId, key }]);
  }
  midi1(data: ArrayLike<number>) {
    return this.send([{ type: MIDI1, paramId: data[0] | ((data[1] ?? 0) << 8) | ((data[2] ?? 0) << 16) }]);
  }
}
