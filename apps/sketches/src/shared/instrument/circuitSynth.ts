// One Circuit Synth engine (an AudioWorklet, or in the native host when the
// page's audio is there) kept in step with a patch: parameter values by id,
// those left out at their defaults. As shared/sixSines/synth.ts does for Six
// Sines, except that no patch change ever silences it.
import { CircuitSynthNode, type CircuitSynthEvent } from "../../../../../packages/circuit-synth-web/circuit-synth-web-node.js";
import { PARAMS } from "../../../../../packages/circuit-synth-web/ui/circuit-synth-values.js";
import { atEventTime, audioOutput, eventTime, track } from "../audio";
import { HostTrack, isNativeAudio, onAudioWhere } from "../audioHost";

export interface CircuitPatch {
  name?: string;
  /** By parameter id; those left out are at their defaults. */
  parameters: Record<string, number>;
}

const assets = () => new URL(`${import.meta.env.BASE_URL}circuit-synth-web/`, location.origin);

const ids = new Map(PARAMS.map((p) => [p.name, p.id]));
/** A parameter's id by its name ("Macro 4", "Amp Env > Amp 1 Level"). */
export function circuitId(name: string): number {
  const id = ids.get(name);
  if (id === undefined) throw new Error(`Circuit Synth has no parameter "${name}"`);
  return id;
}

/** A parameter's value in a patch. */
export const circuitValue = (patch: CircuitPatch, id: number): number => patch.parameters[id] ?? PARAMS[id].def;

/** A patch written by parameter name. */
export const circuitPatch = (name: string, values: Record<string, number>): CircuitPatch => ({
  name,
  parameters: Object.fromEntries(Object.entries(values).map(([key, value]) => [circuitId(key), value])),
});

/** The most the engine has. */
const VOICES = 16;
/**
 * Held at these on top of every patch: the sketches sound several notes on one
 * key at once, each with its own tuning and macros, which must not take each
 * other's voices.
 */
const OVERRIDES = { [circuitId("Voices")]: VOICES, [circuitId("Overlap")]: 1 };

const reportError = (error: unknown) => console.error("[Circuit Synth]", error);

let tracks = 0;

export class CircuitSynth {
  private node: CircuitSynthNode | null = null;
  private host: HostTrack | null = null;
  private playable = false;
  private values: Record<string, number>;
  private gain = 1;
  private disposed = false;
  private starting: Promise<void>;
  /** Counts starts: a start that finds it changed was for where the audio no longer is. */
  private starts = 0;
  private readonly unfollow: () => void;

  /** `onRestart` runs when the engine has been made anew (the audio moved), so nothing sounds in it. */
  constructor(private readonly context: BaseAudioContext, patch: CircuitPatch, onRestart: () => void = () => {}, private readonly output: AudioNode = audioOutput()) {
    this.values = { ...patch.parameters, ...OVERRIDES };
    this.starting = this.start();
    this.unfollow = onAudioWhere(() => {
      this.stop();
      this.starting = this.start();
      this.starting.then(onRestart, () => {});
    });
  }

  get ready(): Promise<void> {
    return this.starting;
  }

  get isReady() {
    return this.playable;
  }

  private start(): Promise<void> {
    const mine = ++this.starts;
    const current = () => !this.disposed && mine === this.starts;
    const started = (isNativeAudio() ? this.startInHost(current) : this.startHere(current)).then(() => {
      if (current()) this.playable = true;
      // Moved meanwhile: ready when the start after this one is.
      else if (!this.disposed) return this.starting;
    });
    started.catch(reportError);
    return started;
  }

  private async startInHost(_current: () => boolean) {
    this.host = new HostTrack(`circuit-${++tracks}`, this.hostNode(), this.gain);
    await this.host.ready;
  }

  private hostNode() {
    return { plugin: "circuit", params: this.values, transport: false };
  }

  private async startHere(current: () => boolean) {
    const base = assets();
    const given = this.values;
    const node = await CircuitSynthNode.create(this.context, {
      workletUrl: new URL("circuit-synth-web-worklet.js", base),
      prepareUrl: new URL("circuit-synth-web-prepare.js", base),
      wasmUrl: new URL("circuit-synth-web.wasm", base),
      state: { values: given },
      voices: VOICES,
    });
    if (!current()) {
      void node.dispose().catch(reportError);
      return;
    }
    node.connect(this.output);
    this.node = node;
    // Edited while it was loading.
    if (this.values !== given) void track(node.loadState({ values: this.values })).catch(reportError);
  }

  private stop() {
    this.playable = false;
    this.host?.dispose();
    this.host = null;
    this.node?.disconnect();
    void this.node?.dispose().catch(reportError);
    this.node = null;
  }

  setPatch(patch: CircuitPatch) {
    const previous = this.values;
    const next: Record<string, number> = { ...patch.parameters, ...OVERRIDES };
    const changes = Object.entries(next).filter(([id, value]) => previous[id] !== value);
    // Gone from the patch: back to the default.
    for (const id in previous) if (!(id in next)) changes.push([id, PARAMS[Number(id)].def]);
    if (!changes.length) return;
    this.values = next;
    void this.host?.update({ node: this.hostNode() });
    if (this.node) void track(this.node.setParameters(changes.map(([id, value]) => ({ id: Number(id), value })))).catch(reportError);
  }

  /** How loud it is in the native host; in the page its `output` sees to that. */
  setHostGain(gain: number) {
    if (gain === this.gain) return;
    this.gain = gain;
    void this.host?.update({ gain });
  }

  /** Untimed events. Dropped until the engine is ready. */
  send(events: CircuitSynthEvent[]) {
    if (!this.playable || !events.length) return;
    if (this.host) return this.host.send(events);
    const node = this.node!;
    const deliver = () => track(node.send(events)).catch(reportError);
    // It takes no timestamps: a render waits for the time.
    if (eventTime() === undefined) void deliver();
    else atEventTime(deliver);
  }

  dispose() {
    this.disposed = true;
    this.unfollow();
    this.stop();
  }
}
