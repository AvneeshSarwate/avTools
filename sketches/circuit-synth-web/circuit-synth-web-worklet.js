// The engine in the audio thread. It arrives already built, as the memory of
// a Wasm instance (circuit-synth-web-prepare.js). Events come over the port
// and take effect at the start of the next render quantum.
const DEFAULT_QUEUE_CAPACITY = 4096;

class CircuitSynthProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    this.queue = [];
    this.capacity = processorOptions.queueCapacity ?? DEFAULT_QUEUE_CAPACITY;
    this.ready = false;
    this.disposed = false;
    this.port.onmessage = ({ data }) => this.onMessage(data);
    this.initialize(processorOptions).catch((error) => this.fail(error));
  }

  async initialize({ wasmBytes, memory, synth, values }) {
    const { instance } = await WebAssembly.instantiate(wasmBytes, {});
    this.wasm = instance.exports;
    const missing = memory.byteLength - this.wasm.memory.buffer.byteLength;
    if (missing > 0) this.wasm.memory.grow(missing / 65536);
    new Uint8Array(this.wasm.memory.buffer).set(new Uint8Array(memory));
    this.synth = synth;
    this.maxFrames = this.wasm.cs_max_frames();
    // The patch goes ahead of anything already waiting.
    for (const [id, value] of Object.entries(values ?? {})) {
      this.deliver({ type: 4, paramId: Number(id), value: Number(value) });
    }
    this.ready = true;
    this.port.postMessage({ type: "ready" });
  }

  fail(error, requestId) {
    this.ready = false;
    this.port.postMessage({ type: "error", requestId, message: String(error?.stack ?? error) });
  }

  onMessage(message) {
    const { type, requestId } = message;
    if (type === "events") {
      const accepted = Math.min(message.events.length, this.capacity - this.queue.length);
      for (let i = 0; i < accepted; i += 1) this.queue.push(message.events[i]);
      this.port.postMessage({ type: "eventsQueued", requestId, accepted, rejected: message.events.length - accepted });
    } else if (type === "stats") {
      this.port.postMessage({
        type: "stats",
        requestId,
        queuedEventCount: this.queue.length,
        activeVoiceCount: this.ready ? this.wasm.cs_active_voices(this.synth) : 0,
      });
    } else if (type === "dispose") {
      this.ready = false;
      this.disposed = true;
      this.port.postMessage({ type: "disposed", requestId });
    }
  }

  deliver(event) {
    // An expression is named by its own field, as in the other engines.
    const id = event.type === 3 ? event.expressionId : event.paramId;
    this.wasm.cs_event(this.synth, event.type, event.noteId ?? -1, event.channel ?? -1, event.key ?? -1, id ?? 0, event.value ?? 0);
  }

  process(_inputs, [output]) {
    if (this.disposed) return false;
    if (!this.ready || !output?.length) return true;
    try {
      for (const event of this.queue) this.deliver(event);
      this.queue.length = 0;
      const frames = output[0].length;
      for (let done = 0; done < frames; done += this.maxFrames) {
        const count = Math.min(this.maxFrames, frames - done);
        this.wasm.cs_process(this.synth, count);
        // Nothing in the engine allocates, so the memory stays where it is.
        this.left ??= new Float32Array(this.wasm.memory.buffer, this.wasm.cs_left(this.synth), this.maxFrames);
        this.right ??= new Float32Array(this.wasm.memory.buffer, this.wasm.cs_right(this.synth), this.maxFrames);
        output[0].set(count === this.maxFrames ? this.left : this.left.subarray(0, count), done);
        output[1]?.set(count === this.maxFrames ? this.right : this.right.subarray(0, count), done);
      }
    } catch (error) {
      for (const channel of output) channel.fill(0);
      this.fail(error);
    }
    return true;
  }
}

registerProcessor("circuit-synth", CircuitSynthProcessor);
