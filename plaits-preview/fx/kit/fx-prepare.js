// A worker that builds an effect away from the audio thread and the page.
// What it sends back is the module's whole memory with the effect in it.
import { start } from "./fx-wasm.js";

export async function prepare(wasmBytes, sampleRate) {
  const wasm = await start(wasmBytes);
  wasm._initialize?.();
  const effect = wasm.fx_create(sampleRate);
  return { effect, memory: wasm.memory.buffer.slice(0) };
}

if (typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope) {
  globalThis.onmessage = async ({ data }) => {
    try {
      const built = await prepare(data.wasmBytes, data.sampleRate);
      globalThis.postMessage(built, [built.memory]);
    } catch (error) {
      globalThis.postMessage({ error: String(error?.stack ?? error) });
    }
  };
}
