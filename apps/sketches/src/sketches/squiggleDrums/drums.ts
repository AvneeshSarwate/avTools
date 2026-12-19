// The drum engines: one node per distinct voice in use, made on first use
// and kept. LXR plays one voice type per node (param 0), repitched by the
// note (Key Track); Plaits plays one engine per node (bass drum, snare,
// hi-hat) at OUT or AUX. Both are one-shot here: a hit is a note-on, and
// Plaits gets its note-off a moment later. Events are sent as the scheduler
// reaches them (no lookahead), as in plaits-preview.
import { LxrNode } from "../../../../../packages/lxr/lxr-node.js";
import { PlaitsNode } from "../../../../../packages/plaits/plaits-node.js";
import { audioContext } from "../../shared/audio";
import { paramsFor, paramValue } from "./drumParams";
import type { VoiceMap } from "./model";

/** Event types (the same numbering in both engines). */
const NOTE_ON = 1;
const PARAM_VALUE = 4;

const runtimeBase = (name: string) => new URL(`${import.meta.env.BASE_URL}${name}/`, location.origin);

type DrumEvent = { type: number; noteId?: number; key?: number; paramId?: number; value?: number };

interface DrumNode {
  send(events: DrumEvent[]): Promise<unknown>;
  noteOn(event: { key: number; velocity?: number; noteId?: number }): Promise<unknown>;
  noteOff(event: { key: number; noteId?: number }): Promise<unknown>;
  allNotesOff(): Promise<unknown>;
  connect(destination: AudioNode): unknown;
}

const report = (error: unknown) => console.error("[drums]", error);
const PLAITS_GATE_MS = 60;

class Drums {
  private nodes = new Map<string, DrumNode | null>();
  private master: GainNode | null = null;
  private noteId = 1;

  /** Start audio (from a gesture: the first one resumes the context). */
  start() {
    const ctx = audioContext();
    if (!this.master) {
      this.master = ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(ctx.destination);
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
    const ctx = audioContext();
    const created: Promise<DrumNode> = map.engine === "lxr"
      ? LxrNode.create(ctx, {
        state: { values: { 0: map.voice, 1: 1 } },
        workletUrl: new URL("lxr-worklet.js", runtimeBase("lxr")),
        wasmUrl: new URL("lxr.wasm", runtimeBase("lxr")),
      })
      : PlaitsNode.create(ctx, {
        state: { values: { 0: map.voice, 6: map.aux ? 1 : -1 } },
        workletUrl: new URL("plaits-worklet.js", runtimeBase("plaits")),
        wasmUrl: new URL("plaits.wasm", runtimeBase("plaits")),
      });
    created.then((node) => {
      node.connect(this.master!);
      this.nodes.set(key, node);
    }, (error) => {
      this.nodes.delete(key);
      report(error);
    });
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
    void node.send(events).catch(report);
    if (map.engine === "plaits") {
      window.setTimeout(() => void node.noteOff({ noteId, key: map.key }).catch(report), PLAITS_GATE_MS);
    }
  }

  panic() {
    for (const node of this.nodes.values()) void node?.allNotesOff().catch(report);
  }
}

export const drums = new Drums();
