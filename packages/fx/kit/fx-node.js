// @ts-self-types="./fx-node.d.ts"
// An effect as an audio node. `effect` is an effect package's index.js:
//
//   import * as dub from "./dub-delay/index.js";
//   const node = await FxNode.create(context, dub, { state });
//   source.connect(node.input); node.connect(context.destination);
import { fullValues } from "./fx-values.js";

const worklets = new WeakMap();
const downloads = new Map();
const builds = new Map();

function once(cache, key, make) {
  if (!cache.has(key)) {
    const made = make();
    cache.set(key, made);
    made.catch(() => cache.delete(key));
  }
  return cache.get(key);
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.arrayBuffer();
}

function build(url, wasmBytes, sampleRate) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(url, { type: "module" });
    const finish = (settle, value) => {
      worker.terminate();
      settle(value);
    };
    worker.onmessage = ({ data }) => (data.error ? finish(reject, new Error(data.error)) : finish(resolve, data));
    worker.onerror = (event) => finish(reject, new Error(event.message || "the effect's worker failed to load"));
    worker.postMessage({ wasmBytes, sampleRate });
  });
}

export class FxNode {
  static async create(context, effect, options = {}) {
    const workletUrl = String(options.workletUrl ?? new URL("./fx-worklet.js", import.meta.url));
    const prepareUrl = String(options.prepareUrl ?? new URL("./fx-prepare.js", import.meta.url));
    const wasmUrl = String(options.wasmUrl ?? effect.wasmUrl);
    if (!worklets.has(context)) worklets.set(context, new Map());
    const bytes = once(downloads, wasmUrl, () => download(wasmUrl));
    const [wasmBytes, built] = await Promise.all([
      bytes,
      bytes.then((b) => once(builds, `${wasmUrl} ${context.sampleRate}`, () => build(prepareUrl, b, context.sampleRate))),
      once(worklets.get(context), workletUrl, () => context.audioWorklet.addModule(workletUrl)),
    ]);
    const node = new FxNode(context, effect, options, wasmBytes, built);
    await node.ready;
    return node;
  }

  constructor(context, effect, { state, tempo, bypass = false, seed }, wasmBytes, built) {
    const { DEF, METERS = [], encodeData } = effect;
    this.context = context;
    this.def = DEF;
    this.ids = new Map(DEF.params.map((p, i) => [p.key, i]));
    this.encodeData = encodeData;
    this.latency = 0;
    this.lastError = undefined;
    this.meterListeners = new Set();
    this.node = new AudioWorkletNode(context, "fx", {
      numberOfInputs: DEF.sidechain ? 2 : 1,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      channelCount: 2,
      channelCountMode: "clamped-max",
      processorOptions: {
        wasmBytes,
        memory: built.memory,
        effect: built.effect,
        values: this.pairs(fullValues(DEF, state?.values)),
        bytes: encodeData && state?.data ? encodeData(state.data) : undefined,
        meterCount: METERS.length,
        tempo,
        bypass,
        seed: seed ?? Math.floor(Math.random() * 2 ** 32),
      },
    });
    /** What to connect a source to: `source.connect(fx.input)`; a sidechain, `source.connect(fx.input, 0, 1)`. */
    this.input = this.node;
    this.port = this.node.port;
    this.ready = new Promise((resolve, reject) => {
      this.port.onmessage = ({ data }) => {
        if (data.type === "ready") {
          this.latency = data.latency;
          resolve();
        } else if (data.type === "latency") this.latency = data.latency;
        else if (data.type === "meters") for (const listen of this.meterListeners) listen(data.values);
        else if (data.type === "blew-up") console.warn(`[${DEF.name}] the output was not a number; the effect was reset`);
        else if (data.type === "error") {
          this.lastError = new Error(data.message);
          console.error(`[${DEF.name}]`, this.lastError);
          reject(this.lastError);
        }
      };
    });
  }

  pairs(values) {
    return Object.entries(values).filter(([key]) => this.ids.has(key)).map(([key, value]) => [this.ids.get(key), Number(value)]);
  }

  connect(...args) {
    return this.node.connect(...args);
  }

  disconnect(...args) {
    return this.node.disconnect(...args);
  }

  /** Changes some parameters: `{ delay: 300 }`, or the editor's `[{ key, value }]`. */
  setParameters(changes) {
    const values = Array.isArray(changes) ? Object.fromEntries(changes.map(({ key, value }) => [key, value])) : changes;
    this.port.postMessage({ type: "params", values: this.pairs(values) });
  }

  /** Structured state, for effects that have any. */
  setData(data) {
    if (this.encodeData) this.port.postMessage({ type: "message", bytes: this.encodeData(data) });
  }

  /** Replaces the whole patch; what it leaves out goes to its default. */
  loadState({ values, data } = {}) {
    this.port.postMessage({ type: "params", values: this.pairs(fullValues(this.def, values)) });
    if (data) this.setData(data);
  }

  setTempo(bpm) {
    this.port.postMessage({ type: "tempo", bpm });
  }

  /** Clears tails and echoes. */
  reset() {
    this.port.postMessage({ type: "reset" });
  }

  setBypass(on) {
    this.port.postMessage({ type: "bypass", on });
  }

  /** Calls `listen(Float32Array)` about 30 times a second, until the function returned is called. */
  onMeters(listen) {
    this.meterListeners.add(listen);
    this.port.postMessage({ type: "meters", on: true });
    return () => {
      this.meterListeners.delete(listen);
      if (!this.meterListeners.size) this.port.postMessage({ type: "meters", on: false });
    };
  }

  dispose() {
    this.port.postMessage({ type: "dispose" });
    this.node.disconnect();
  }
}
