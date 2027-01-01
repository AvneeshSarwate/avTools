import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import typegpu from "unplugin-typegpu/vite";
import { defineConfig, searchForWorkspaceRoot } from "vite";
import { touchBridge } from "../../packages/touch-bridge/vite.ts";
import { agentHubPlugin } from "./server/agentHub";
import { nodeFilesPlugin } from "./server/nodeFiles";
import { projectFilesPlugin } from "./server/projectFiles";

export default defineConfig({
  // typegpu() compiles the 'use gpu' functions in src/runtime/ops to WGSL.
  // touchBridge(): the Alogic touchscreen and its pen, as touch and pen events in the page.
  plugins: [typegpu(), react(), projectFilesPlugin(), nodeFilesPlugin(), agentHubPlugin(), touchBridge()],
  resolve: {
    alias: {
      // What a script type file in nodes/ imports.
      "@vn/script": fileURLToPath(new URL("./src/runtime/script.ts", import.meta.url)),
      // p5 for a type that draws with it. Swap this to run sketches on another p5.
      "@vn/p5": fileURLToPath(new URL("./src/host/p5.ts", import.meta.url)),
      // The app's own controls, for a type's Panel to reuse if it wants to.
      "@vn/ui": fileURLToPath(new URL("./src/ui/controls.tsx", import.meta.url)),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5195,
    strictPort: true,
    // The timing library is compiled from source, from the repo's packages/.
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
  },
});
