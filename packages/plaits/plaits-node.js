// @ts-self-types="./plaits-node.d.ts"
// Main-thread facade for the Plaits AudioWorklet engine. The event model
// matches the Six Sines port: CLAP-shaped notes, note expressions, parameter
// values, per-note parameter offsets and raw MIDI 1 messages.
const registeredWorklets = new WeakMap();

export const PlaitsEventType = Object.freeze({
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
  tuning: 2,
  brightness: 5,
  pressure: 6,
});

function workletRegistration(context, url) {
  let registrations = registeredWorklets.get(context);
  if (!registrations) {
    registrations = new Map();
    registeredWorklets.set(context, registrations);
  }
  if (!registrations.has(url)) registrations.set(url, context.audioWorklet.addModule(url));
  return registrations.get(url);
}

async function bytesFrom(value, url, description) {
  if (value instanceof ArrayBuffer) return value;
  if (ArrayBuffer.isView(value)) {
    return value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
  }
  if (value && typeof value.arrayBuffer === "function") return value.arrayBuffer();
  if (url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${description} fetch failed: ${response.status}`);
    return response.arrayBuffer();
  }
  return undefined;
}

function withTimeout(promise, milliseconds, description) {
  let timeout;
  const expired = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error(`timeout waiting for ${description}`)), milliseconds);
  });
  return Promise.race([promise, expired]).finally(() => clearTimeout(timeout));
}

function valuesFrom(state) {
  if (!state) return {};
  return state.values ?? state;
}

export class PlaitsNode {
  static async create(context, options = {}) {
    const workletUrl = String(options.workletUrl ??
      new URL("./plaits-worklet.js", import.meta.url));
    const wasmUrl = String(options.wasmUrl ?? new URL("./plaits.wasm", import.meta.url));
    const [wasmBytes] = await Promise.all([
      bytesFrom(options.wasmBytes, wasmUrl, "Plaits Wasm"),
      workletRegistration(context, workletUrl),
    ]);
    const audioNode = new AudioWorkletNode(context, "plaits", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: {
        wasmBytes,
        values: valuesFrom(options.state),
        maxFrames: options.maxFrames,
        maxEventsPerQuantum: options.maxEventsPerQuantum,
        queueCapacity: options.queueCapacity,
      },
    });
    const synth = new PlaitsNode(context, audioNode);
    await withTimeout(synth.ready, options.readyTimeoutMs ?? 15_000, "Plaits worklet");
    return synth;
  }

  constructor(context, audioNode) {
    this.context = context;
    this.node = audioNode;
    this.port = audioNode.port;
    this.nextRequestId = 1;
    this.requests = new Map();
    this.lastQueuedFrame = -1;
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

  frameFor(event) {
    if (event.frame !== undefined) return Number(event.frame);
    if (event.time !== undefined) return Math.round(event.time * this.context.sampleRate);
    throw new Error("scheduled events require an explicit frame or time");
  }

  async send(events) {
    if (events.some((event) => event.frame !== undefined || event.time !== undefined)) {
      throw new Error("send() is immediate; use schedule() for explicit frame/time events");
    }
    if (!events.length) return { accepted: 0, rejected: 0 };
    const response = await this.request("eventsNow", { events });
    if (response.rejected) throw new Error(`worklet rejected ${response.rejected} event(s)`);
    return response;
  }

  async schedule(events) {
    const normalized = events.map((event, order) => ({
      ...event,
      frame: this.frameFor(event),
      order,
    })).sort((a, b) => a.frame - b.frame || a.order - b.order)
      .map(({ order: _, time: __, ...event }) => event);
    if (!normalized.length) return { accepted: 0, rejected: 0 };
    if (normalized[0].frame < this.lastQueuedFrame) {
      throw new Error(`event frame ${normalized[0].frame} precedes already queued frame ${this.lastQueuedFrame}`);
    }
    // Set before awaiting, so it stays in message order with clearScheduled().
    this.lastQueuedFrame = normalized.at(-1).frame;
    const response = await this.request("events", { events: normalized });
    if (response.rejected) throw new Error(`worklet rejected ${response.rejected} event(s)`);
    return response;
  }

  /**
   * Drop every scheduled event that has not been rendered yet, then deliver
   * `events` immediately (for example an allNotesOff on transport stop).
   * Later schedule() calls may start from any time again.
   */
  clearScheduled(events = []) {
    this.lastQueuedFrame = -1;
    return this.request("clearScheduled", { events });
  }

  deliver(events) {
    const timed = events.some((event) => event.frame !== undefined || event.time !== undefined);
    return timed ? this.schedule(events) : this.send(events);
  }

  noteOn({ noteId = -1, port = 0, channel = 0, key, velocity = 1, ...when }) {
    return this.deliver([{ type: PlaitsEventType.noteOn, noteId, port, channel,
      key, value: velocity, ...when }]);
  }

  noteOff({ noteId = -1, port = 0, channel = 0, key, velocity = 0, ...when }) {
    return this.deliver([{ type: PlaitsEventType.noteOff, noteId, port, channel,
      key, value: velocity, ...when }]);
  }

  noteExpression({ noteId = -1, port = 0, channel = 0, key = -1,
    expressionId, value, ...when }) {
    return this.deliver([{ type: PlaitsEventType.noteExpression, noteId, port, channel,
      key, expressionId, value, ...when }]);
  }

  paramValue({ paramId, value, ...when }) {
    return this.deliver([{ type: PlaitsEventType.paramValue, paramId, value, ...when }]);
  }

  /** Per-note offset in the parameter's own units (e.g. +0.2 Timbre, +12 Coarse). */
  paramMod({ noteId = -1, port = 0, channel = 0, key = -1, paramId, amount, ...when }) {
    return this.deliver([{ type: PlaitsEventType.paramMod, noteId, port, channel,
      key, paramId, value: amount, ...when }]);
  }

  allNotesOff(when = {}) {
    return this.deliver([{ type: PlaitsEventType.allNotesOff, ...when }]);
  }

  midi1(data, when = {}) {
    const status = data[0];
    const length = (status & 0xf0) === 0xc0 || (status & 0xf0) === 0xd0 ? 2 : 3;
    if (!Number.isInteger(status) || status < 0x80 || status >= 0xf0 || data.length < length ||
        Array.from(data).slice(1, length).some(b => !Number.isInteger(b) || b < 0 || b > 127)) {
      return Promise.reject(new Error("midi1 requires a complete MIDI channel message"));
    }
    return this.deliver([{ type: PlaitsEventType.midi1, port: 0,
      paramId: status | (data[1] << 8) | ((length === 3 ? data[2] : 0) << 16), ...when }]);
  }

  /** Set several parameters in one quantum. */
  setParameters(changes) {
    return this.send(changes.map(({ id, value }) =>
      ({ type: PlaitsEventType.paramValue, paramId: id, value })));
  }

  /** Replace the whole patch: every parameter not in `state` returns to its default. */
  loadState(state) {
    const values = valuesFrom(state);
    return this.send([
      { type: PlaitsEventType.resetParams },
      ...Object.entries(values).map(([id, value]) =>
        ({ type: PlaitsEventType.paramValue, paramId: Number(id), value: Number(value) })),
    ]);
  }

  async getParameterInfo() {
    return (await this.request("parameterInfo")).parameters;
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
