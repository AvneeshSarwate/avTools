import react from "@vitejs/plugin-react";
import typegpu from "unplugin-typegpu/vite";
import { defineConfig } from "vite";
import { agentHubPlugin } from "./server/agentHub";
import { projectFilesPlugin } from "./server/projectFiles";

export default defineConfig({
  // typegpu() compiles the 'use gpu' functions in src/runtime/ops to WGSL.
  plugins: [typegpu(), react(), projectFilesPlugin(), agentHubPlugin()],
  server: {
    host: "0.0.0.0",
    port: 5195,
    strictPort: true,
  },
});
