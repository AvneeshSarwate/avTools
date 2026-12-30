// Running an effect's Wasm, for the builder, the tests and (copied below its
// own code, since a worklet file imports nothing) the worklet.

/** Whatever a library linked in might ask of a system: there is none. */
export function imports(module, memory) {
  const given = {
    // What little a C library asks for at start-up, so that it finds nothing.
    random_get: (at, n) => { new Uint8Array(memory().buffer, at, n).forEach((_, i, a) => (a[i] = Math.random() * 256)); return 0; },
    environ_sizes_get: (count, size) => { new DataView(memory().buffer).setUint32(count, 0, true); new DataView(memory().buffer).setUint32(size, 0, true); return 0; },
    clock_time_get: (_id, _precision, at) => { new DataView(memory().buffer).setBigUint64(at, 0n, true); return 0; },
    fd_write: (_fd, vectors, count, written) => {
      const view = new DataView(memory().buffer);
      let total = 0;
      for (let i = 0; i < count; i += 1) total += view.getUint32(vectors + 8 * i + 4, true);
      view.setUint32(written, total, true);
      return 0;
    },
    proc_exit: () => { throw new Error("the effect aborted"); },
    abort: () => { throw new Error("the effect aborted"); },
    _abort_js: () => { throw new Error("the effect aborted"); },
  };
  const out = {};
  for (const { module: from, name, kind } of WebAssembly.Module.imports(module)) {
    if (kind === "function") (out[from] ??= {})[name] = given[name] ?? (() => 0);
  }
  return out;
}

export async function start(wasmBytes) {
  const module = await WebAssembly.compile(wasmBytes);
  let exports;
  const instance = await WebAssembly.instantiate(module, imports(module, () => exports.memory));
  exports = instance.exports;
  return exports;
}
