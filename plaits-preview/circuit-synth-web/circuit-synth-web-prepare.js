// Builds the engine away from the audio and the page: working out its tables
// takes about a second. What comes back is the module's whole memory with the
// engine in it, for the worklet to copy (no other state exists: the module
// has no imports, and its stack is empty between calls).
export async function prepare(wasmBytes, sampleRate, voices) {
  const { instance } = await WebAssembly.instantiate(wasmBytes, {});
  const synth = instance.exports.cs_create(sampleRate, voices);
  return { synth, memory: instance.exports.memory.buffer.slice(0) };
}

if (typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope) {
  globalThis.onmessage = async ({ data }) => {
    try {
      const built = await prepare(data.wasmBytes, data.sampleRate, data.voices);
      globalThis.postMessage(built, [built.memory]);
    } catch (error) {
      globalThis.postMessage({ error: String(error?.stack ?? error) });
    }
  };
}
