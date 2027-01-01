// A Vite plugin: the touch bridge runs beside the dev server, and every page
// it serves gets touch.js. Nothing of it is in a build.
import { PORT, startTouchBridge, type TouchBridge, type TouchBridgeOptions } from "./bridge.ts";

// The little of Vite this needs: every app has its own Vite, whose types do not mix.
interface DevServer {
  httpServer: { once(event: "listening" | "close", listener: () => void): unknown } | null;
}

export function touchBridge(options: TouchBridgeOptions = {}) {
  // The panel is read with macOS's own USB library.
  const works = process.platform === "darwin";
  return {
    name: "touch-bridge",
    apply: "serve" as const,
    configureServer({ httpServer }: DevServer) {
      if (!works) return;
      let bridge: TouchBridge | null = null;
      httpServer?.once("listening", () => (bridge = startTouchBridge(options)));
      httpServer?.once("close", () => bridge?.stop());
    },
    transformIndexHtml() {
      if (!works) return [];
      // First, so that the page's own scripts already find a touchscreen.
      return [{ tag: "script", attrs: { type: "module", src: `http://localhost:${options.port ?? PORT}/touch.js` }, injectTo: "head-prepend" as const }];
    },
  };
}
