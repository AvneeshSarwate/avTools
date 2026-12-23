// The effects between two audio nodes, following a list in the document
// (engine.ts): nodes are made, removed, reordered and given their values here.
// An effect that is still loading is not in the path yet.
import { EFFECTS } from "../../../packages/fx/catalog.js";
import { FxNode } from "../../../packages/fx/kit/fx-node.js";
import type { FxDef } from "../../../packages/fx/kit/fx-values.js";
import type { Effect } from "./model";

const RUNTIME = new URL(`${import.meta.env.BASE_URL}fx/kit/`, location.origin);
/** Long enough for the fade around a change of wiring. */
const FADE_S = 0.006;

interface Slot {
  /** Null while it loads, and if it could not. */
  node: FxNode | null;
  def?: FxDef;
  /** The structured state of an effect that has not had any set. */
  initialData?: unknown;
  effect: Effect;
  /** What drives its sidechain. */
  key: AudioNode | null;
}

const meterListeners = new Map<string, (values: Float32Array) => void>();
const live = new Map<string, FxNode>();
const stops = new Map<string, () => void>();

function followMeters(id: string) {
  stops.get(id)?.();
  stops.delete(id);
  const [node, listen] = [live.get(id), meterListeners.get(id)];
  if (node && listen) stops.set(id, node.onMeters(listen));
}

/** What an effect's meters show, for its editor, whenever it runs. */
export function watchMeters(id: string, listen: (values: Float32Array) => void): () => void {
  meterListeners.set(id, listen);
  followMeters(id);
  return () => {
    meterListeners.delete(id);
    followMeters(id);
  };
}

export class FxChain {
  private slots = new Map<string, Slot>();
  private effects: readonly Effect[] = [];
  private tempo = 120;
  private wired = "";
  private rewiring = 0;
  private disposed = false;
  private links: [AudioNode, AudioNode][] = [];
  private readonly end: GainNode;

  constructor(
    private readonly context: AudioContext,
    readonly input: AudioNode,
    output: AudioNode,
    /** An instance's dry sound, or null while there is none. */
    private readonly dryOf: (instanceId: string) => AudioNode | null,
  ) {
    this.end = context.createGain();
    this.end.connect(output);
    this.link(input, this.end);
  }

  sync(effects: readonly Effect[], tempo: number) {
    this.effects = effects;
    if (tempo !== this.tempo) {
      this.tempo = tempo;
      for (const { node } of this.slots.values()) node?.setTempo(tempo);
    }
    for (const effect of effects) {
      const slot = this.slots.get(effect.id);
      if (slot) this.update(slot, effect);
      else this.create(effect);
    }
    this.wire();
  }

  dispose() {
    this.disposed = true;
    window.clearTimeout(this.rewiring);
    for (const [from, to] of this.links) from.disconnect(to);
    this.end.disconnect();
    for (const id of [...this.slots.keys()]) this.drop(id);
  }

  private create(effect: Effect) {
    const slot: Slot = { node: null, effect, key: null };
    this.slots.set(effect.id, slot);
    void (async () => {
      const listing = EFFECTS.find((e) => e.kind === effect.kind);
      if (!listing) throw new Error(`there is no effect "${effect.kind}"`);
      const module = await listing.load();
      const node = await FxNode.create(this.context, module, {
        state: { values: slot.effect.values, data: slot.effect.data },
        tempo: this.tempo,
        bypass: slot.effect.off,
        workletUrl: new URL("fx-worklet.js", RUNTIME),
        prepareUrl: new URL("fx-prepare.js", RUNTIME),
      });
      if (this.disposed || this.slots.get(effect.id) !== slot) return node.dispose();
      slot.def = module.DEF;
      slot.initialData = module.PRESETS[0]?.data;
      slot.node = node;
      live.set(effect.id, node);
      followMeters(effect.id);
      // What changed while it loaded.
      node.loadState({ values: slot.effect.values, data: slot.effect.data });
      node.setBypass(Boolean(slot.effect.off));
      node.setTempo(this.tempo);
      this.wire();
    })().catch((error: unknown) => console.error("[plaits-preview] effect", effect.kind, error));
  }

  private update(slot: Slot, effect: Effect) {
    const before = slot.effect;
    slot.effect = effect;
    const { node, def } = slot;
    if (!node || !def || before === effect) return;
    if (before.values !== effect.values) {
      const changes: Record<string, number> = {};
      for (const p of def.params) {
        const value = effect.values[p.key] ?? p.def;
        if (value !== (before.values[p.key] ?? p.def)) changes[p.key] = value;
      }
      node.setParameters(changes);
    }
    if (before.data !== effect.data) {
      // Undone back to before there was any: the initial one.
      const data = effect.data ?? slot.initialData;
      if (data !== undefined) node.setData(data);
    }
    if (Boolean(before.off) !== Boolean(effect.off)) node.setBypass(Boolean(effect.off));
  }

  private drop(id: string) {
    const slot = this.slots.get(id);
    if (slot?.node) slot.key?.disconnect(slot.node.input);
    slot?.node?.dispose();
    this.slots.delete(id);
    if (live.delete(id)) followMeters(id);
  }

  /** Connects what is loaded in the order of the list, under a short dip if anything moves. */
  private wire() {
    for (const slot of this.slots.values()) {
      const key = slot.effect.key && slot.def?.sidechain ? this.dryOf(slot.effect.key) : null;
      if (!slot.node || key === slot.key) continue;
      slot.key?.disconnect(slot.node.input);
      slot.key = key;
      key?.connect(slot.node.input, 0, 1);
    }
    const order = this.order();
    if (order.join() === this.wired && this.slots.size === this.effects.length) return;
    if (this.rewiring) return;
    const now = this.context.currentTime;
    this.end.gain.setTargetAtTime(0, now, FADE_S / 3);
    this.rewiring = window.setTimeout(() => {
      this.rewiring = 0;
      this.rewire();
      this.end.gain.setTargetAtTime(1, this.context.currentTime, FADE_S / 3);
    }, 1000 * FADE_S * 2);
  }

  private order(): string[] {
    return this.effects.filter(({ id }) => this.slots.get(id)?.node).map(({ id }) => id);
  }

  private rewire() {
    const order = this.order();
    const nodes = order.map((id) => this.slots.get(id)!.node!);
    // The input also feeds sidechains: only its way into this chain is undone.
    for (const [from, to] of this.links) from.disconnect(to);
    this.links = [];
    for (const id of [...this.slots.keys()]) if (!this.effects.some((effect) => effect.id === id)) this.drop(id);
    let from: AudioNode = this.input;
    for (const node of nodes) {
      this.link(from, node.input);
      from = node.node;
    }
    this.link(from, this.end);
    this.wired = order.join();
  }

  private link(from: AudioNode, to: AudioNode) {
    from.connect(to);
    this.links.push([from, to]);
  }
}
