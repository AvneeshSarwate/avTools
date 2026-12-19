// Serves an instrument runtime from packages/<name>/ (worklet, Emscripten
// glue, Wasm) under <base><name>/, in dev from a middleware and in a build
// copied into the output. Copied from apps/plaits-preview/vite.config.ts.
// The worklet imports the glue beside itself and fetches the Wasm, so these
// files are served as they are, not bundled.
import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, URL } from "node:url";
import type { Plugin } from "vite";

const MIME: Record<string, string> = { ".js": "text/javascript", ".wasm": "application/wasm", ".json": "application/json" };

export function instrumentRuntime(name: string, files: string[]): Plugin {
  const dir = fileURLToPath(new URL(`../../../packages/${name}/`, import.meta.url));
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
        if (!files.includes(file)) return next();
        const path = resolve(dir, file);
        if (!path.startsWith(dir.replace(/\/$/, "") + sep) || !existsSync(path) || !statSync(path).isFile()) return next();
        response.setHeader("Content-Type", MIME[extname(path)] ?? "application/octet-stream");
        createReadStream(path).pipe(response);
      });
    },
    // The package resolves its worklet and Wasm next to itself by default;
    // Vite would emit unused copies of both. Point those defaults here instead.
    transform(code, id) {
      if (!id.replace(/\\/g, "/").endsWith(nodeModule)) return null;
      const pattern = new RegExp(`new URL\\("\\./(${files.map((f) => f.replace(/[.]/g, "\\.")).join("|")})", import\\.meta\\.url\\)`, "g");
      return code.replace(pattern, (_match, file) => `new URL(import.meta.env.BASE_URL + "${name}/${file}", location.href)`);
    },
    closeBundle() {
      if (!build) return;
      for (const file of files) cpSync(resolve(dir, file), resolve(outDir, name, file));
    },
  };
}
