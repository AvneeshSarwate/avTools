// @ts-self-types="./circuit-synth-web-node.d.ts"
// Main-thread side of the circuit-synth AudioWorklet engine. The events are
// those of this repository's other browser engines (PlaitsNode and so on):
// CLAP-shaped notes, note expressions, parameter values and modulations, and
// raw MIDI 1. They take effect in the next render quantum; there is no
// scheduling ahead.
export const CircuitSynthEventType = Object.freeze({
  noteOn: 1,
  noteOff: 2,
  noteExpression: 3,
  paramValue: 4,
  paramMod: 5,
  allNotesOff: 6,
  midi1: 7,
  resetParams: 8,
});

export const ClapNoteExpression = Object.freeze({
  volume: 0,
  pan: 1,
  tuning: 2,
  expression: 4,
  brightness: 5,
  pressure: 6,
});

const worklets = new WeakMap();
const downloads = new Map();
const builds = new Map();

/** What `make` promises for `key`, asked for once (again after a failure). */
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
  if (!response.ok) throw new Error(`circuit-synth Wasm fetch failed: ${response.status}`);
  return response.arrayBuffer();
}

/** An engine built in a worker: one serves every node of the same rate and size. */
function build(prepareUrl, wasmBytes, sampleRate, voices) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(prepareUrl, { type: "module" });
    const finish = (settle, value) => {
      worker.terminate();
      settle(value);
    };
    worker.onmessage = ({ data }) => (data.error ? finish(reject, new Error(data.error)) : finish(resolve, data));
    worker.onerror = (event) => finish(reject, new Error(event.message || "circuit-synth worker failed to load"));
    worker.postMessage({ wasmBytes, sampleRate, voices });
  });
}

export class CircuitSynthNode {
  static async create(context, options = {}) {
    const workletUrl = String(options.workletUrl ?? new URL("./circuit-synth-web-worklet.js", import.meta.url));
    const prepareUrl = String(options.prepareUrl ?? new URL("./circuit-synth-web-prepare.js", import.meta.url));
    const wasmUrl = String(options.wasmUrl ?? new URL("./circuit-synth-web.wasm", import.meta.url));
    const voices = options.voices ?? 16;
    if (!worklets.has(context)) worklets.set(context, new Map());
    const [built, wasmBytes] = await Promise.all([
      once(downloads, wasmUrl, () => download(wasmUrl))
        .then((bytes) => once(builds, `${wasmUrl} ${context.sampleRate} ${voices}`, () => build(prepareUrl, bytes, context.sampleRate, voices))),
      once(downloads, wasmUrl, () => download(wasmUrl)),
      once(worklets.get(context), workletUrl, () => context.audioWorklet.addModule(workletUrl)),
    ]);
    const node = new AudioWorkletNode(context, "circuit-synth", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: {
        wasmBytes,
        memory: built.memory,
        synth: built.synth,
        values: options.state?.values,
        queueCapacity: options.queueCapacity,
      },
    });
    const synth = new CircuitSynthNode(context, node);
    await synth.ready;
    return synth;
  }

  constructor(context, node) {
    this.context = context;
    this.node = node;
    this.port = node.port;
    this.nextRequestId = 1;
    this.requests = new Map();
    this.lastError = undefined;
    this.ready = new Promise((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
    this.port.onmessage = ({ data }) => this.onMessage(data);
  }

  onMessage(message) {
    if (message.type === "ready") return this.resolveReady();
    const request = this.requests.get(message.requestId);
    this.requests.delete(message.requestId);
    if (message.type === "error") {
      this.lastError = new Error(message.message);
      console.error("[circuit-synth]", this.lastError);
      this.rejectReady(this.lastError);
      request?.reject(this.lastError);
    } else {
      request?.resolve(message);
    }
  }

  request(type, payload = {}) {
    const requestId = this.nextRequestId++;
    const result = new Promise((resolve, reject) => this.requests.set(requestId, { resolve, reject }));
    this.port.postMessage({ type, requestId, ...payload });
    return result;
  }

  connect(...args) {
    return this.node.connect(...args);
  }

  disconnect(...args) {
    return this.node.disconnect(...args);
  }

  async send(events) {
    if (!events.length) return { accepted: 0, rejected: 0 };
    const response = await this.request("events", { events });
    if (response.rejected) throw new Error(`worklet rejected ${response.rejected} event(s)`);
    return response;
  }

  /** Nothing is ever scheduled ahead: delivers `events`, as the other engines' nodes do after clearing. */
  clearScheduled(events = []) {
    return this.send(events);
  }

  noteOn({ noteId = -1, channel = 0, key, velocity = 1 }) {
    return this.send([{ type: CircuitSynthEventType.noteOn, noteId, channel, key, value: velocity }]);
  }

  noteOff({ noteId = -1, channel = -1, key }) {
    return this.send([{ type: CircuitSynthEventType.noteOff, noteId, channel, key }]);
  }

  noteExpression({ noteId = -1, channel = -1, key = -1, expressionId, value }) {
    return this.send([{ type: CircuitSynthEventType.noteExpression, noteId, channel, key, expressionId, value }]);
  }

  /** Adds `amount` to a parameter, in its own units, for the notes named (all, if none are). */
  paramMod({ noteId = -1, channel = -1, key = -1, paramId, amount }) {
    return this.send([{ type: CircuitSynthEventType.paramMod, noteId, channel, key, paramId, value: amount }]);
  }

  allNotesOff() {
    return this.send([{ type: CircuitSynthEventType.allNotesOff }]);
  }

  /** One complete channel message. */
  midi1(data) {
    return this.send([{ type: CircuitSynthEventType.midi1, paramId: data[0] | ((data[1] ?? 0) << 8) | ((data[2] ?? 0) << 16) }]);
  }

  setParameters(changes) {
    return this.send(changes.map(({ id, value }) => ({ type: CircuitSynthEventType.paramValue, paramId: id, value })));
  }

  /** Replaces the whole patch: every parameter not in `values` goes to its default. */
  loadState({ values }) {
    return this.send([
      { type: CircuitSynthEventType.resetParams },
      ...Object.entries(values).map(([id, value]) => ({ type: CircuitSynthEventType.paramValue, paramId: Number(id), value: Number(value) })),
    ]);
  }

  stats() {
    return this.request("stats");
  }

  async dispose() {
    const result = await this.request("dispose");
    this.port.close();
    return result;
  }
}
