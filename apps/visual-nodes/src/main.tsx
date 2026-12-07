import ReactDOM from "react-dom/client";
import "tldraw/tldraw.css";
import "./ui/styles.css";
import { startEngine } from "./host/engine.ts";
import { App } from "./ui/App.tsx";
import { connectUi } from "./ui/store.ts";

const rootElement = document.getElementById("root")!;

// The engine (GPU device, runtime, project) starts first; the UI then
// connects to it like any other client.
startEngine()
  .then(async (engine) => {
    const client = await connectUi(engine);
    // For poking at from the console, and for demo/e2e.mjs.
    (globalThis as Record<string, unknown>).__vn = { ...engine, client };
    ReactDOM.createRoot(rootElement).render(<App />);
  })
  .catch((error: Error) => {
    rootElement.innerHTML = `<div class="boot-error"><b>Visual Nodes could not start.</b><br>${error.message}</div>`;
    console.error(error);
  });
