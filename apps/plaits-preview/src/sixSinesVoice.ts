// A Six Sines engine (packages/six-sines) behind the interface engine.ts
// drives every instrument with. Its patch is a native preset plus changed
// values (sixSines.ts): the preset is loaded into the engine as a whole, and
// values go as parameter changes. A value whose change goes away (undo, back
// to the preset's) is set back to the preset's value; only a new preset
// reloads the engine.
import { SixSinesEventType, SixSinesNode } from "../../../packages/six-sines/six-sines-node.js";
import { initPreset, presetValues } from "./sixSines";

const bytes = (preset: string | undefined) => new TextEncoder().encode(preset ?? initPreset);

export class SixSinesVoice {
  private constructor(
    private readonly node: SixSinesNode,
    private preset: string | undefined,
    private applied: Record<string, number> = {},
  ) {}

  static async create(context: BaseAudioContext, base: URL, state: { values: Record<string, number>; preset?: string }) {
    const node = await SixSinesNode.create(context, {
      workletUrl: new URL("six-sines-worklet.js", base),
      wasmUrl: new URL("six-sines.wasm", base),
      presetBytes: bytes(state.preset),
    });
    const voice = new SixSinesVoice(node, state.preset);
    await voice.setParameters(Object.entries(state.values).map(([id, value]) => ({ id: Number(id), value })));
    return voice;
  }

  connect(destination: AudioNode) {
    return this.node.connect(destination);
  }
  disconnect() {
    this.node.disconnect();
  }
  dispose() {
    return this.node.dispose();
  }
  send(events: Parameters<SixSinesNode["send"]>[0]) {
    return this.node.send(events);
  }
  /** Nothing is ever scheduled ahead here; deliver the events. */
  clearScheduled(events: Parameters<SixSinesNode["send"]>[0] = []) {
    return this.node.send(events);
  }
  noteOn(event: { noteId?: number; key: number; velocity?: number }) {
    return this.node.noteOn(event);
  }
  noteOff(event: { noteId?: number; key: number }) {
    return this.node.noteOff(event);
  }
  midi1(data: ArrayLike<number>) {
    return this.node.midi1(data);
  }
  stats() {
    return this.node.stats();
  }

  setParameters(changes: { id: number; value: number }[]) {
    for (const { id, value } of changes) this.applied[id] = value;
    return this.node.send(changes.map(({ id, value }) => ({ type: SixSinesEventType.paramValue, paramId: id, value })));
  }

  async loadState(state: { values: Record<string, number>; preset?: string }) {
    const base = presetValues(state.preset);
    const changes: { id: number; value: number }[] = [];
    let reload = state.preset !== this.preset;
    if (!reload) {
      for (const id of new Set([...Object.keys(this.applied), ...Object.keys(state.values)])) {
        const value = state.values[id] ?? base[id];
        // A parameter the preset leaves out has no value to go back to.
        if (value === undefined) reload = true;
        else if (value !== (this.applied[id] ?? base[id])) changes.push({ id: Number(id), value });
      }
    }
    if (reload) {
      this.preset = state.preset;
      this.applied = {};
      await this.node.loadPreset(bytes(state.preset));
      return this.setParameters(Object.entries(state.values).map(([id, value]) => ({ id: Number(id), value })));
    }
    await this.setParameters(changes);
    this.applied = { ...state.values };
  }
}
