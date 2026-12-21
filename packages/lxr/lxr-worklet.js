// AudioWorklet processor for the LXR-02 drum voices (lxr.wasm). Each node
// gets its own Wasm instance, so the firmware's globals are never shared.
//
// Events use the Plaits port's numbering (noteOn 1, noteOff 2,
// noteExpression 3, paramValue 4, paramMod 5, allNotesOff 6, midi1 7,
// resetParams 8) so an app can drive either instrument the same way. They
// are applied at the start of the next render quantum. The drums are
// one-shot: note-off, expressions, per-note modulation and all-notes-off
// have nothing to act on and are accepted and ignored.
//
// SPDX-License-Identifier: GPL-3.0-only
import createLxrModule from "./lxr.js";

const QUANTUM = 128;
// A drum counts as sounding for the voice display while its output stays
// above -66 dBFS, with a short hold so a decay's zero crossings do not flicker.
const ACTIVE_THRESHOLD = 5e-4;
const ACTIVE_HOLD_QUANTA = 12;

class LxrProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.ready = false;
    this.pending = [];
    this.activeHold = 0;
    this.port.onmessage = ({ data }) => this.onMessage(data);
    this.initialize(options.processorOptions ?? {}).catch((error) => {
      this.port.postMessage({ type: "error", message: String(error?.stack ?? error) });
    });
  }

  async initialize(options) {
    if (!options.wasmBytes) throw new Error("LxrProcessor requires processorOptions.wasmBytes");
    this.wasm = await createLxrModule({ wasmBinary: new Uint8Array(options.wasmBytes) });
    // The noise generator's seed: given, so a render is repeatable; else random.
    const seed = Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
    this.handle = this.wasm._lxrb_create(sampleRate, seed);
    if (!this.handle) throw new Error("lxrb_create failed");
    this.left = this.wasm._malloc(QUANTUM * 4);
    this.right = this.wasm._malloc(QUANTUM * 4);
    this.buildId = this.wasm.UTF8ToString(this.wasm._lxrb_build_id());
    for (const [id, value] of Object.entries(options.values ?? {})) {
      this.wasm._lxrb_set_param(this.handle, Number(id), Number(value));
    }
    this.ready = true;
    this.port.postMessage({ type: "ready", buildId: this.buildId });
  }

  onMessage(message) {
    try {
      switch (message?.type) {
        case "events":
          this.pending.push(...(message.events ?? []));
          this.port.postMessage({ type: "eventsQueued", requestId: message.requestId,
            accepted: message.events?.length ?? 0, rejected: 0 });
          break;
        case "clearScheduled":
          // Nothing is ever scheduled ahead; deliver the events.
          this.pending.push(...(message.events ?? []));
          this.port.postMessage({ type: "scheduledCleared", requestId: message.requestId,
            dropped: 0, accepted: message.events?.length ?? 0, rejected: 0 });
          break;
        case "loadState":
          this.pending.push({ type: 8 }, ...Object.entries(message.values ?? {})
            .map(([id, value]) => ({ type: 4, paramId: Number(id), value: Number(value) })));
          this.port.postMessage({ type: "stateLoaded", requestId: message.requestId });
          break;
        case "stats":
          this.port.postMessage({
            type: "stats",
            requestId: message.requestId,
            activeVoiceCount: this.activeHold > 0 ? 1 : 0,
            buildId: this.buildId ?? "",
          });
          break;
        case "getParameters": {
          const values = {};
          for (const id of message.ids ?? []) values[id] = this.ready ? this.wasm._lxrb_get_param(this.handle, id) : 0;
          this.port.postMessage({ type: "parameters", requestId: message.requestId, values });
          break;
        }
        case "dispose":
          if (this.ready) {
            this.wasm._free(this.left);
            this.wasm._free(this.right);
            this.wasm._lxrb_destroy(this.handle);
            this.ready = false;
          }
          this.port.postMessage({ type: "disposed", requestId: message.requestId });
          break;
        default:
          break;
      }
    } catch (error) {
      this.port.postMessage({ type: "error", requestId: message?.requestId, message: String(error?.stack ?? error) });
    }
  }

  apply(event) {
    const { wasm, handle } = this;
    switch (event.type) {
      case 1: // noteOn, value = velocity 0..1
        wasm._lxrb_note_on(handle, 0, clampKey(event.key), Math.max(1, Math.round(127 * clamp01(event.value ?? 1))));
        break;
      case 4: // paramValue
        wasm._lxrb_set_param(handle, event.paramId >>> 0, Number(event.value));
        break;
      case 7: { // midi1, packed as PlaitsNode does: status | data1 << 8 | data2 << 16
        const packed = event.paramId >>> 0;
        this.midi1([packed & 0xff, (packed >> 8) & 0x7f, (packed >> 16) & 0x7f]);
        break;
      }
      case 8: // resetParams
        wasm._lxrb_reset_params(handle);
        break;
      default: // 2 noteOff, 3 noteExpression, 5 paramMod, 6 allNotesOff: one-shot drums
        break;
    }
  }

  midi1(data) {
    const status = data[0] & 0xf0;
    if (status === 0x90 && data[2] > 0) this.wasm._lxrb_note_on(this.handle, 0, data[1] & 0x7f, data[2] & 0x7f);
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!this.ready || !output?.length) return true;
    if (this.pending.length) {
      const events = this.pending;
      this.pending = [];
      for (const event of events) this.apply(event);
    }
    const frames = output[0].length;
    for (let offset = 0; offset < frames; offset += QUANTUM) {
      const n = Math.min(QUANTUM, frames - offset);
      this.wasm._lxrb_process(this.handle, this.left, this.right, n);
      const heap = this.wasm.HEAPF32;
      output[0].set(heap.subarray(this.left >> 2, (this.left >> 2) + n), offset);
      if (output[1]) output[1].set(heap.subarray(this.right >> 2, (this.right >> 2) + n), offset);
    }
    this.activeHold = this.wasm._lxrb_last_peak(this.handle) > ACTIVE_THRESHOLD ? ACTIVE_HOLD_QUANTA
      : Math.max(0, this.activeHold - 1);
    return true;
  }
}

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const clampKey = (k) => Math.max(0, Math.min(127, Math.round(Number(k) || 60)));

registerProcessor("lxr-processor", LxrProcessor);
