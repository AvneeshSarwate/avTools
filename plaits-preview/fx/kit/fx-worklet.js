// Any effect in the audio thread: a copy of the memory of an instance that
// fx-prepare.js built. Messages take effect at the start of the next block.
const FADE_SECONDS = 0.01;
const METER_SECONDS = 1 / 30;

function imports(module) {
  // Everything the module asked a system for was asked while it was built.
  const out = {};
  for (const { module: from, name, kind } of WebAssembly.Module.imports(module)) {
    if (kind === "function") (out[from] ??= {})[name] = /abort|proc_exit/.test(name) ? () => { throw new Error("the effect aborted"); } : () => 0;
  }
  return out;
}

class FxProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    this.waiting = [];
    this.wet = processorOptions.bypass ? 0 : 1;
    this.wetTarget = this.wet;
    this.meterCount = processorOptions.meterCount;
    this.metersOn = false;
    this.nextMeters = 0;
    this.port.onmessage = ({ data }) => this.waiting.push(data);
    this.initialize(processorOptions).catch((error) => this.fail(error));
  }

  async initialize({ wasmBytes, memory, effect, values, bytes, tempo, seed }) {
    const module = await WebAssembly.compile(wasmBytes);
    this.wasm = (await WebAssembly.instantiate(module, imports(module))).exports;
    const missing = memory.byteLength - this.wasm.memory.buffer.byteLength;
    if (missing > 0) this.wasm.memory.grow(missing / 65536);
    new Uint8Array(this.wasm.memory.buffer).set(new Uint8Array(memory));
    this.effect = effect;
    this.wasm.fx_seed(effect, seed);
    if (tempo) this.wasm.fx_tempo(effect, tempo);
    this.set(values);
    if (bytes) this.message(bytes);
    // Whatever moving the parameters stirred up.
    this.wasm.fx_reset(effect);
    this.ready = true;
    this.port.postMessage({ type: "ready", latency: this.wasm.fx_latency(effect) });
  }

  fail(error) {
    this.ready = false;
    this.failed = true;
    this.port.postMessage({ type: "error", message: String(error?.stack ?? error) });
  }

  set(values) {
    for (const [id, value] of values) this.wasm.fx_set(this.effect, id, value);
    this.wasm.fx_set_done(this.effect);
  }

  message(bytes) {
    const at = this.wasm.fx_bytes(this.effect, bytes.length);
    new Uint8Array(this.wasm.memory.buffer).set(bytes, at);
    this.wasm.fx_message(this.effect, bytes.length);
  }

  /** The effect's sample buffers (again, if its memory has grown). */
  views() {
    if (this.buffer === this.wasm.memory.buffer) return;
    this.buffer = this.wasm.memory.buffer;
    const at = (address, n) => new Float32Array(this.buffer, address, n);
    this.in = [0, 1, 2, 3].map((c) => at(this.wasm.fx_in(this.effect, c), 128));
    this.out = [0, 1].map((c) => at(this.wasm.fx_out(this.effect, c), 128));
    this.meters = at(this.wasm.fx_meters(this.effect), this.meterCount);
  }

  handle(message) {
    switch (message.type) {
      case "params": {
        this.set(message.values);
        const latency = this.wasm.fx_latency(this.effect);
        if (latency !== this.latency) this.port.postMessage({ type: "latency", latency: (this.latency = latency) });
        break;
      }
      case "message": this.message(message.bytes); break;
      case "tempo": this.wasm.fx_tempo(this.effect, message.bpm); break;
      case "reset": this.wasm.fx_reset(this.effect); break;
      case "bypass": this.wetTarget = message.on ? 0 : 1; break;
      case "meters": this.metersOn = message.on; break;
      case "dispose": this.disposed = true; break;
    }
  }

  process([main, side], [output]) {
    if (this.disposed) return false;
    const [left, right] = [main?.[0], main?.[1] ?? main?.[0]];
    if (!this.ready) {
      // Not there yet, or failed: the sound goes by untouched.
      if (left) { output[0].set(left); output[1].set(right); }
      if (this.failed) this.waiting.length = 0;
      return true;
    }
    try {
      if (this.waiting.length) {
        for (const message of this.waiting) this.handle(message);
        this.waiting.length = 0;
      }
      this.views();
      if (left) { this.in[0].set(left); this.in[1].set(right); } else { this.in[0].fill(0); this.in[1].fill(0); }
      const key = side?.[0];
      this.in[2].set(key ?? this.in[0]);
      this.in[3].set(key ? side[1] ?? key : this.in[1]);
      this.wasm.fx_process(this.effect, 128);
      this.views();
      const [outLeft, outRight] = this.out;
      if (!Number.isFinite(outLeft[127] + outRight[127])) {
        // A blown-up filter never comes back by itself.
        this.wasm.fx_reset(this.effect);
        this.port.postMessage({ type: "blew-up" });
        output[0].fill(0);
        output[1].fill(0);
        return true;
      }
      output[0].set(outLeft);
      output[1].set(outRight);
      if (this.wet !== 1 || this.wetTarget !== 1) {
        const step = 1 / (FADE_SECONDS * sampleRate);
        for (let i = 0; i < 128; i += 1) {
          this.wet += Math.max(-step, Math.min(step, this.wetTarget - this.wet));
          output[0][i] = this.wet * output[0][i] + (left ? (1 - this.wet) * left[i] : 0);
          output[1][i] = this.wet * output[1][i] + (left ? (1 - this.wet) * right[i] : 0);
        }
      }
      if (this.metersOn && this.meterCount && currentTime >= this.nextMeters) {
        this.nextMeters = currentTime + METER_SECONDS;
        this.wasm.fx_meters(this.effect);
        this.port.postMessage({ type: "meters", values: this.meters.slice() });
      }
    } catch (error) {
      output[0].fill(0);
      output[1].fill(0);
      this.fail(error);
    }
    return true;
  }
}

registerProcessor("fx", FxProcessor);
