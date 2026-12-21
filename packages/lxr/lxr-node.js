// @ts-self-types="./lxr-node.d.ts"
// Main-thread facade for the LXR-02 drum voices' AudioWorklet (lxr.wasm).
// The method names and event numbering match the Plaits port's PlaitsNode, so
// an app can hold either; the drums are one-shot, so note-offs, expressions
// and all-notes-off are accepted and do nothing.
//
// SPDX-License-Identifier: GPL-3.0-only
const registeredWorklets = new WeakMap();

export const LxrEventType = Object.freeze({
  noteOn: 1,
  noteOff: 2,
  noteExpression: 3,
  paramValue: 4,
  paramMod: 5,
  allNotesOff: 6,
  midi1: 7,
  resetParams: 8,
});

/** Global parameter ids; voice v's parameter k is 1000 * (v + 1) + k (lxr-params.json). */
export const LxrParam = Object.freeze({ voice: 0, keyTrack: 1, gain: 2, tempo: 3 });

function workletRegistration(context, url) {
  let registrations = registeredWorklets.get(context);
  if (!registrations) {
    registrations = new Map();
    registeredWorklets.set(context, registrations);
  }
  if (!registrations.has(url)) registrations.set(url, context.audioWorklet.addModule(url));
  return registrations.get(url);
}

async function bytesFrom(value, url) {
  if (value instanceof ArrayBuffer) return value;
  if (ArrayBuffer.isView(value)) return value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`LXR Wasm fetch failed: ${response.status}`);
  return response.arrayBuffer();
}

function withTimeout(promise, milliseconds, description) {
  let timeout;
  const expired = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error(`timeout waiting for ${description}`)), milliseconds);
  });
  return Promise.race([promise, expired]).finally(() => clearTimeout(timeout));
}

const valuesFrom = (state) => (state ? state.values ?? state : {});

export class LxrNode {
  static async create(context, options = {}) {
    const workletUrl = String(options.workletUrl ?? new URL("./lxr-worklet.js", import.meta.url));
    const wasmUrl = String(options.wasmUrl ?? new URL("./lxr.wasm", import.meta.url));
    const [wasmBytes] = await Promise.all([
      bytesFrom(options.wasmBytes, wasmUrl),
      workletRegistration(context, workletUrl),
    ]);
    const audioNode = new AudioWorkletNode(context, "lxr-processor", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { wasmBytes, values: valuesFrom(options.state), seed: options.seed },
    });
    const drums = new LxrNode(context, audioNode);
    await withTimeout(drums.ready, options.readyTimeoutMs ?? 15_000, "LXR worklet");
    return drums;
  }

  constructor(context, audioNode) {
    this.context = context;
    this.node = audioNode;
    this.port = audioNode.port;
    this.nextRequestId = 1;
    this.requests = new Map();
    this.lastError = undefined;
    this.ready = new Promise((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
    this.port.onmessage = ({ data }) => this.onMessage(data);
    this.port.start();
  }

  connect(...args) {
    return this.node.connect(...args);
  }

  disconnect(...args) {
    return this.node.disconnect(...args);
  }

  onMessage(message) {
    if (message?.type === "ready") {
      this.readyInfo = message;
      this.resolveReady(message);
      return;
    }
    if (message?.type === "error") {
      const error = new Error(message.message);
      this.lastError = error;
      if (message.requestId && this.requests.has(message.requestId)) {
        this.requests.get(message.requestId).reject(error);
        this.requests.delete(message.requestId);
      } else {
        this.rejectReady(error);
      }
      return;
    }
    if (message?.requestId && this.requests.has(message.requestId)) {
      this.requests.get(message.requestId).resolve(message);
      this.requests.delete(message.requestId);
    }
  }

  request(type, payload = {}) {
    const requestId = this.nextRequestId++;
    const result = new Promise((resolve, reject) => this.requests.set(requestId, { resolve, reject }));
    this.port.postMessage({ type, requestId, ...payload });
    return result;
  }

  /** Deliver events on the next render quantum (no timestamps: realtime only). */
  send(events) {
    if (!events.length) return Promise.resolve({ accepted: 0, rejected: 0 });
    return this.request("events", { events });
  }

  /** Nothing is scheduled ahead, so this just delivers `events`. */
  clearScheduled(events = []) {
    return this.request("clearScheduled", { events });
  }

  noteOn({ key, velocity = 1 }) {
    return this.send([{ type: LxrEventType.noteOn, key, value: velocity }]);
  }

  noteOff({ key }) {
    return this.send([{ type: LxrEventType.noteOff, key }]);
  }

  allNotesOff() {
    return this.send([{ type: LxrEventType.allNotesOff }]);
  }

  midi1(data) {
    const status = data[0];
    if (!Number.isInteger(status) || status < 0x80 || status >= 0xf0) {
      return Promise.reject(new Error("midi1 requires a MIDI channel message"));
    }
    return this.send([{ type: LxrEventType.midi1, paramId: status | ((data[1] ?? 0) << 8) | ((data[2] ?? 0) << 16) }]);
  }

  setParameters(changes) {
    return this.send(changes.map(({ id, value }) => ({ type: LxrEventType.paramValue, paramId: id, value })));
  }

  /** Replace the whole patch: every parameter not in `state` returns to its default. */
  loadState(state) {
    return this.request("loadState", { values: valuesFrom(state) });
  }

  /** Current values of the given parameter ids, as the engine holds them. */
  async getParameters(ids) {
    return (await this.request("getParameters", { ids })).values;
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
