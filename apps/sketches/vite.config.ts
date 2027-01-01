import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import typegpu from "unplugin-typegpu/vite";
import { defineConfig, searchForWorkspaceRoot } from "vite";
import { clapHost } from "../../packages/native-audio/vite.ts";
import { touchBridge } from "../../packages/touch-bridge/vite.ts";
import { instrumentRuntime } from "./server/instrumentRuntime";
import { projectFilesPlugin } from "./server/projectFiles";

import { sixSinesUiAssets } from "../livecode-tldraw/sixSinesUiAssets";

// Pages: the landing page plus every folder with an index.html (one per sketch).
// Folders in OWN_PROJECTS are sketches with their own Vite project (own
// package.json and dev server), built separately by tools/deploy-pages.sh.
const OWN_PROJECTS: string[] = [];
const root = fileURLToPath(new URL(".", import.meta.url));
const pages: Record<string, string> = { index: resolve(root, "index.html") };
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isDirectory() && !["node_modules", "src", "server", "projects", "dist", ...OWN_PROJECTS].includes(entry.name) && existsSync(resolve(root, entry.name, "index.html"))) {
    pages[entry.name] = resolve(root, entry.name, "index.html");
  }
}

// The commit the app was built from, stamped into recorded takes (a replay
// follows the code, so a take records which code it was made with).
const git = (command: string) => {
  try {
    return execSync(`git ${command}`, { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
};
const appCommit = { commit: git("rev-parse HEAD") || null, dirty: git("status --porcelain -- .") !== "" };

export default defineConfig({
  define: { __APP_COMMIT__: JSON.stringify(appCommit) },
  build: { rollupOptions: { input: pages } },
  // typegpu: compiles 'use gpu' functions to WGSL (pointer-pressure); it skips files that don't import typegpu.
  plugins: [react(), typegpu(), projectFilesPlugin(), sixSinesUiAssets({ engine: true }),
    // The native host the composite's audio can run in (src/shared/audioHost.ts).
    clapHost({ wsPort: 9292, oscPort: 9293 }),
    // The touchscreen and its pen, in every page while developing.
    touchBridge(),
    // LXR and Plaits drum engines (squiggle-drums), served under <base>lxr/ and <base>plaits/
    instrumentRuntime("lxr", ["lxr-worklet.js", "lxr.js", "lxr.wasm"]),
    // Circuit Synth (split-sweep, slice-melody), under <base>circuit-synth-web/
    instrumentRuntime("circuit-synth-web", ["circuit-synth-web-worklet.js", "circuit-synth-web-prepare.js", "circuit-synth-web.wasm"]),
    instrumentRuntime("plaits", ["plaits-worklet.js", "plaits.js", "plaits.wasm"]),
  ],
  server: {
    host: "0.0.0.0",
    port: 5192,
    strictPort: true,
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
    // Autosave rewrites projects/*/project.json on every edit. Those files are
    // also bundled (store.ts's import.meta.glob, for static hosts), so a
    // watched save would hot-swap every module importing the store: a remount
    // of the whole UI per edit. In dev the project API reads them from disk.
    watch: { ignored: ["**/projects/**"] },
  },
  resolve: {
    alias: {
      // Raw-TS workspace packages, compiled by Vite straight from source.
      "@avtools/core-timing": fileURLToPath(
        new URL("../../packages/core-timing/mod.ts", import.meta.url),
      ),
      "@avtools/midi/browser": fileURLToPath(
        new URL("../../packages/midi/browser.ts", import.meta.url),
      ),
    },
    // Workspace packages imported as source resolve their deps from here.
    dedupe: ["react", "react-dom", "konva", "valtio", "seedrandom", "@midival/core"],
  },
});
