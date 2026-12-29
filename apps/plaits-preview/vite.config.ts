import { liveMcp } from "./server/liveMcp";
import react from "@vitejs/plugin-react";
import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin, searchForWorkspaceRoot } from "vite";
import { clapHost } from "../../packages/native-audio/vite.ts";
import { projectFilesPlugin } from "./server/projectFiles";

// The runtimes (packages/plaits, packages/lxr, packages/fx and so on): worklets
// import files beside themselves and the Wasm is fetched, so these files are
// served as they are under <base><name>/ (dev middleware, copied
// into the build), not bundled.
const MIME: Record<string, string> = { ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json" };

function instrumentRuntime(name: string, files: string[]): Plugin {
  const dir = fileURLToPath(new URL(`../../packages/${name}/`, import.meta.url));
  const prefix = `/${name}/`;
  const nodeModule = `/packages/${name}/${name}-node.js`;
  let outDir = "";
  let build = false;
  return {
    name: `${name}-runtime`,
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      build = config.command === "build";
    },
    configureServer(server) {
      server.middlewares.use((request: IncomingMessage, response: ServerResponse, next: () => void) => {
        const url = new URL(request.url ?? "/", "http://local");
        const file = url.pathname.startsWith(prefix) ? decodeURIComponent(url.pathname.slice(prefix.length)) : "";
        // A trailing slash serves a whole folder (Six Sines' factory presets).
        if (!files.some((entry) => (entry.endsWith("/") ? file.startsWith(entry) : file === entry))) return next();
        const path = resolve(dir, file);
        if (!path.startsWith(dir.replace(/\/$/, "") + sep) || !existsSync(path) || !statSync(path).isFile()) return next();
        response.setHeader("Content-Type", MIME[extname(path)] ?? "application/octet-stream");
        createReadStream(path).pipe(response);
      });
    },
    // The package resolves its worklet and Wasm next to itself by default
    // (new URL("./x.wasm", import.meta.url)); Vite would emit unused copies of
    // both. Point those defaults at the runtime served here instead.
    transform(code, id) {
      if (!id.replace(/\\/g, "/").endsWith(nodeModule)) return null;
      const pattern = new RegExp(`new URL\\("\\./(${files.filter((f) => !f.endsWith("/")).map((f) => f.replace(/[.]/g, "\\.")).join("|")})", import\\.meta\\.url\\)`, "g");
      return code.replace(pattern, (_match, file) => `new URL(import.meta.env.BASE_URL + "${name}/${file}", location.href)`);
    },
    closeBundle() {
      if (!build) return;
      for (const file of files) cpSync(resolve(dir, file), resolve(outDir, name, file), { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    liveMcp(),
    projectFilesPlugin(),
    // The native host the page's audio can run in (nativeEngine.ts).
    clapHost({ wsPort: 9294, oscPort: 9295 }),
    instrumentRuntime("plaits", ["plaits-worklet.js", "plaits.js", "plaits.wasm", "plaits-build.json"]),
    instrumentRuntime("lxr", ["lxr-worklet.js", "lxr.js", "lxr.wasm", "lxr-build.json"]),
    instrumentRuntime("six-sines", ["six-sines-worklet.js", "six-sines.js", "six-sines.wasm", "six-sines-build.json", "ui/presets/"]),
    instrumentRuntime("fx", ["kit/fx-worklet.js", "kit/fx-prepare.js", "kit/fx-wasm.js"]),
    instrumentRuntime("circuit-synth-web", ["circuit-synth-web-worklet.js", "circuit-synth-web-prepare.js", "circuit-synth-web.wasm"]),
  ],
  server: {
    host: "0.0.0.0",
    port: 5194,
    strictPort: true,
    // packages/fx: the effects' Wasm, fetched from beside their modules.
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), fileURLToPath(new URL("../../packages/fx", import.meta.url))] },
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
