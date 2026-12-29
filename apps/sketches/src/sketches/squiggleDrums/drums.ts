// The drum engines: one node per distinct voice in use, made on first use
// and kept. LXR plays one voice type per node (param 0), repitched by the
// note (Key Track); Plaits plays one engine per node (bass drum, snare,
// hi-hat) at OUT or AUX. Both are one-shot here: a hit is a note-on, and
// Plaits gets its note-off a moment later. Events are sent as the scheduler
// reaches them (no lookahead), as in plaits-preview. In an offline render,
// Plaits events carry the render's timestamp and LXR's (it takes none) are
// delivered when the render's audio reaches their time (shared/audio.ts).
// With the page's audio in the native host, a node is a track there.
import { LxrNode } from "../../../../../packages/lxr/lxr-node.js";
import { PlaitsNode } from "../../../../../packages/plaits/plaits-node.js";
import { atEventTime, audioContext, audioOutput, eventTime, track } from "../../shared/audio";
import { HostTrack, isNativeAudio, onAudioWhere } from "../../shared/audioHost";
import { later } from "../../shared/clock";
import { paramsFor, paramValue } from "./drumParams";
import type { VoiceMap } from "./model";

/** Event types (the same numbering in both engines). */
const NOTE_ON = 1;
const NOTE_OFF = 2;
const ALL_NOTES_OFF = 6;
const PARAM_VALUE = 4;

const runtimeBase = (name: string) => new URL(`${import.meta.env.BASE_URL}${name}/`, location.origin);

type DrumEvent = { type: number; noteId?: number; key?: number; paramId?: number; value?: number };

interface DrumNode {
  send(events: DrumEvent[]): Promise<unknown>;
  /** Plaits only: events with an explicit time. */
  schedule?(events: (DrumEvent & { time: number })[]): Promise<unknown>;
  dispose(): unknown;
}
/** One in the page. */
interface PageNode extends DrumNode {
  connect(destination: AudioNode): unknown;
}

const report = (error: unknown) => console.error("[drums]", error);
/** A uint32 from a string (FNV-1a). */
const seedOf = (text: string) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const PLAITS_GATE_MS = 60;
const MASTER_GAIN = 0.8;

class Drums {
  private nodes = new Map<string, DrumNode | null>();
  /** Every node being made, so a render can wait until all are in. */
  private loading = new Set<Promise<unknown>>();
  private master: GainNode | null = null;
  private noteId = 1;
  /** A voice map for every node, to make it again when the audio moves. */
  private maps = new Map<string, VoiceMap>();
  private moves = 0;

  constructor() {
    onAudioWhere(() => {
      this.moves += 1;
      for (const node of this.nodes.values()) node?.dispose();
      this.nodes.clear();
      for (const map of this.maps.values()) this.prepare(map);
    });
  }

  /** Start audio (from a gesture: the first one resumes the context). */
  start() {
    const ctx = audioContext();
    if (!this.master) {
      this.master = ctx.createGain();
      this.master.gain.value = MASTER_GAIN;
      this.master.connect(audioOutput());
    }
  }

  private keyOf(map: VoiceMap) {
    return map.engine === "lxr" ? `lxr:${map.voice}` : `plaits:${map.voice}:${map.aux ? 1 : 0}`;
  }

  /** Make the node for a voice now (so its first hit isn't lost to loading). */
  prepare(map: VoiceMap) {
    this.start();
    const key = this.keyOf(map);
    if (this.nodes.has(key)) return;
    this.nodes.set(key, null);
    this.maps.set(key, map);
    const move = this.moves;
    const done = (isNativeAudio() ? this.makeInHost(key, map) : this.makeHere(key, map)).then((node) => {
      // The audio moved while it loaded.
      if (move === this.moves) this.nodes.set(key, node);
      else node.dispose();
    }, (error) => {
      if (move === this.moves) this.nodes.delete(key);
      report(error);
    });
    this.loading.add(done);
    void done.finally(() => this.loading.delete(done));
  }

  private async makeInHost(key: string, map: VoiceMap): Promise<DrumNode> {
    const track = new HostTrack(`drums-${key.replaceAll(":", "-")}`, map.engine === "lxr"
      ? { plugin: "lxr", params: { 0: map.voice, 1: 1 }, options: { seed: seedOf(key) }, transport: false }
      : { plugin: "plaits", params: { 0: map.voice, 6: map.aux ? 1 : -1 }, transport: false }, MASTER_GAIN);
    // Moved back before the host had it: the track must not be in the way of the next one.
    const stop = onAudioWhere(() => track.dispose());
    await track.ready;
    stop();
    return { send: async (events) => track.send(events), dispose: () => track.dispose() };
  }

  private async makeHere(key: string, map: VoiceMap): Promise<DrumNode> {
    const ctx = audioContext();
    const node: PageNode = await (map.engine === "lxr"
      ? LxrNode.create(ctx, {
        state: { values: { 0: map.voice, 1: 1 } },
        // A fixed seed per voice: its noise is the same every time, so a take replays and renders the same.
        seed: seedOf(key),
        workletUrl: new URL("lxr-worklet.js", runtimeBase("lxr")),
        wasmUrl: new URL("lxr.wasm", runtimeBase("lxr")),
      })
      : PlaitsNode.create(ctx, {
        state: { values: { 0: map.voice, 6: map.aux ? 1 : -1 } },
        workletUrl: new URL("plaits-worklet.js", runtimeBase("plaits")),
        wasmUrl: new URL("plaits.wasm", runtimeBase("plaits")),
      }));
    node.connect(this.master!);
    return node;
  }

  /** Resolves once every node asked for so far has loaded (or failed). */
  async ready() {
    while (this.loading.size) await Promise.all([...this.loading]);
  }

  /** Events now: stamped offline (Plaits), or delivered as the audio reaches now (LXR offline), else untimed. */
  private deliver(node: DrumNode, events: DrumEvent[]) {
    const time = eventTime();
    if (time === undefined) void node.send(events).catch(report);
    else if (node.schedule) void track(node.schedule(events.map((event) => ({ ...event, time })))).catch(report);
    else atEventTime(() => track(node.send(events)).catch(report));
  }

  hit(map: VoiceMap, velocity = 1) {
    const key = this.keyOf(map);
    const node = this.nodes.get(key);
    if (node === undefined) {
      this.prepare(map);
      return;
    }
    if (!node) return; // still loading
    const noteId = this.noteId++;
    const v = Math.max(0.01, Math.min(1, map.velocity * velocity));
    // The region's parameters, then its note, in one batch: they land in the
    // same render quantum, in order, so the hit sounds with this region's
    // settings even when another region shares the node. (A hit still
    // ringing when the next one retunes the node follows the new values.)
    const events: DrumEvent[] = paramsFor(map).map((param) => ({ type: PARAM_VALUE, paramId: param.id, value: paramValue(map, param) }));
    events.push({ type: NOTE_ON, noteId, key: map.key, value: v });
    this.deliver(node, events);
    if (map.engine === "plaits") {
      later(PLAITS_GATE_MS / 1000, () => this.deliver(node, [{ type: NOTE_OFF, noteId, key: map.key, value: 0 }]), "plaits gate");
    }
  }

  panic() {
    for (const node of this.nodes.values()) if (node) this.deliver(node, [{ type: ALL_NOTES_OFF }]);
  }
}

export const drums = new Drums();
