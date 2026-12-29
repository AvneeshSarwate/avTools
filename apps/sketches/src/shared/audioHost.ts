// Whether the engines play in this page (Wasm, shared/audio.ts) or in the
// native CLAP host the dev server runs (oscClapHost, packages/native-audio).
//
// In the page unless a page turns it on: the composite does (its "native
// audio" button), but not for captures and renders, which need the sound here.
// Engines keep one HostTrack per instrument, and change over when
// `onAudioWhere` says so.
import { proxy } from "valtio";
import { ClapHost, type EngineEvent, hostPath } from "../../../../packages/native-audio/host";
import type { HostNode } from "../../../../packages/native-audio/graph";

const PARAM_VALUE = 4;
const KEY = "sketches:audio-where";
const path = hostPath();
const host = path === null ? null : new ClapHost(path);

export const audioHost = proxy({
  /** There is a dev server to run one. */
  available: host !== null,
  native: false,
  state: "off" as ClapHost["state"],
  message: "",
});
host?.onChange(() => {
  audioHost.state = host.state;
  audioHost.message = host.message;
});

const listeners = new Set<() => void>();
/** Runs `change` after the audio has moved; the engines there are made then. */
export function onAudioWhere(change: () => void): () => void {
  listeners.add(change);
  return () => listeners.delete(change);
}

export const isNativeAudio = () => audioHost.native;

export function setNativeAudio(native: boolean, remember = true) {
  if (!host || native === audioHost.native) return;
  audioHost.native = native;
  if (remember) {
    try {
      localStorage.setItem(KEY, native ? "native" : "browser");
    } catch {
      // No storage: it lasts as long as the page.
    }
  }
  for (const change of [...listeners]) change();
  if (native) host.connect().catch((error) => audioHost.native && console.error("[audio host]", error));
  else host.disconnect();
}

/** What this browser had last. */
export function restoreAudioWhere() {
  try {
    if (localStorage.getItem(KEY) === "native") setNativeAudio(true, false);
  } catch {
    // No storage: in the page.
  }
}

const tracks = new Map<string, HostTrack>();
let syncing: Promise<void> | null = null;

/** Tells the host of the tracks as they are, once for all that change together. */
function sync(): Promise<void> {
  syncing ??= Promise.resolve().then(() => {
    syncing = null;
    return host!.sync({
      tempo: 120,
      tracks: [...tracks.values()].map((track) => ({ id: track.id, instrument: track.instrument(), fx: [], gain: track.gain })),
      master: { gain: 1, fx: [] },
    });
  });
  return syncing;
}

/** Resolves once the host has every track so far, however long it takes to start. */
async function settled(): Promise<void> {
  while (audioHost.native && host!.state !== "on") {
    await new Promise<void>((resolve) => {
      const stop = host!.onChange(() => (stop(), resolve()));
    });
  }
  if (audioHost.native) await sync();
}

/** An instrument in the host. */
export class HostTrack {
  readonly ready: Promise<void>;

  private node: HostNode;

  constructor(readonly id: string, node: HostNode, public gain = 1) {
    if (tracks.has(id)) throw new Error(`a track "${id}" is there already`);
    this.node = { ...node, params: { ...node.params } };
    tracks.set(id, this);
    this.ready = sync().then(settled);
  }

  /** Its patch or gain is different now. Resolves when it is so in the host. */
  update(change: { node?: HostNode; gain?: number }): Promise<void> {
    if (change.node) this.node = { ...change.node, params: { ...change.node.params } };
    if (change.gain !== undefined) this.gain = change.gain;
    return sync();
  }

  instrument(): HostNode {
    return { ...this.node, params: { ...this.node.params } };
  }

  send(events: readonly EngineEvent[]) {
    // What notes bring with them (the drums' settings) is part of its patch from then on.
    for (const { type, paramId, value } of events) if (type === PARAM_VALUE) this.node.params[paramId!] = value!;
    host!.send(this.id, events);
  }

  dispose() {
    if (tracks.get(this.id) !== this) return;
    tracks.delete(this.id);
    void sync();
  }
}
