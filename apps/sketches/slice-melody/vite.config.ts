import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, searchForWorkspaceRoot } from "vite";
import { projectFilesPlugin } from "./server/projectFiles";

import { sixSinesUiAssets } from "../../livecode-tldraw/sixSinesUiAssets";

export default defineConfig({
  plugins: [react(), projectFilesPlugin(), sixSinesUiAssets({ engine: true })],
  server: {
    host: "0.0.0.0",
    port: 5193,
    strictPort: true,
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
    // Autosave rewrites projects/*/project.json; those files are also bundled
    // (store.ts's import.meta.glob, for static hosts), so don't hot-swap on save.
    watch: { ignored: ["**/projects/**"] },
  },
  resolve: {
    alias: {
      // Raw-TS workspace package, compiled by Vite straight from source.
      "@avtools/core-timing": fileURLToPath(new URL("../../../packages/core-timing/mod.ts", import.meta.url)),
    },
    dedupe: ["react", "react-dom", "konva", "valtio"],
  },
});
