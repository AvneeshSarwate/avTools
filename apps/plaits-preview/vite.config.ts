import react from "@vitejs/plugin-react";
import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin, searchForWorkspaceRoot } from "vite";
import { projectFilesPlugin } from "./server/projectFiles";

// The Plaits runtime (packages/plaits): the worklet imports the Emscripten
// glue beside itself and fetches the Wasm, so these files are served as they
// are under <base>plaits/ (dev middleware, copied into the build), not bundled.
const PLAITS_DIR = fileURLToPath(new URL("../../packages/plaits/", import.meta.url));
const PLAITS_RUNTIME = ["plaits-worklet.js", "plaits.js", "plaits.wasm", "plaits-build.json"];
const MIME: Record<string, string> = { ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json" };

function plaitsRuntime(): Plugin {
  let outDir = "";
  let build = false;
  return {
    name: "plaits-runtime",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      build = config.command === "build";
    },
    configureServer(server) {
      server.middlewares.use((request: IncomingMessage, response: ServerResponse, next: () => void) => {
        const url = new URL(request.url ?? "/", "http://local");
        const name = url.pathname.startsWith("/plaits/") ? url.pathname.slice("/plaits/".length) : "";
        if (!PLAITS_RUNTIME.includes(name)) return next();
        const file = resolve(PLAITS_DIR, name);
        if (!file.startsWith(PLAITS_DIR.replace(/\/$/, "") + sep) || !existsSync(file) || !statSync(file).isFile()) return next();
        response.setHeader("Content-Type", MIME[extname(file)] ?? "application/octet-stream");
        createReadStream(file).pipe(response);
      });
    },
    // The package resolves its worklet and Wasm next to itself by default
    // (new URL("./plaits.wasm", import.meta.url)); Vite would emit unused
    // copies of both. Point those defaults at the runtime served here instead.
    transform(code, id) {
      if (!id.replace(/\\/g, "/").endsWith("/packages/plaits/plaits-node.js")) return null;
      return code.replace(/new URL\("\.\/(plaits-worklet\.js|plaits\.wasm)", import\.meta\.url\)/g,
        (_match, name) => `new URL(import.meta.env.BASE_URL + "plaits/${name}", location.href)`);
    },
    closeBundle() {
      if (!build) return;
      for (const name of PLAITS_RUNTIME) cpSync(resolve(PLAITS_DIR, name), resolve(outDir, "plaits", name));
    },
  };
}

export default defineConfig({
  plugins: [react(), projectFilesPlugin(), plaitsRuntime()],
  server: {
    host: "0.0.0.0",
    port: 5194,
    strictPort: true,
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
    // Autosave rewrites projects/*/project.json; those files are also bundled
    // (for static hosts), so watching them would reload the app on every save.
    watch: { ignored: ["**/projects/**"] },
  },
  resolve: {
    alias: {
      // Raw-TS workspace package, compiled by Vite straight from source.
      "@avtools/core-timing": fileURLToPath(new URL("../../packages/core-timing/mod.ts", import.meta.url)),
    },
    // Workspace packages imported as source resolve their deps from here.
    dedupe: ["react", "react-dom", "konva", "valtio", "seedrandom"],
  },
});
