// @ts-self-types="./index.d.ts"
export * from "./def.js";
export * from "./editor.js";
export const wasmUrl = new URL("./bus-compressor.wasm", import.meta.url).href;
