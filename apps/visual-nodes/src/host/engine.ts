// The browser host: the page is the engine. It makes the GPU device and the
// runtime, drives frames, shows textures, feeds signals and external textures,
// saves projects, and opens the runtime to the outside over the dev server's
// WebSocket hub. The UI is not in here: it talks to the runtime through the
// same RPC surface as an agent, over a local transport this module returns.
import { RuntimeRpc } from "../runtime/rpc.ts";
import { VisualRuntime } from "../runtime/runtime.ts";
import { localTransportPair, webSocketTransport, type Transport } from "../runtime/transport.ts";
import { encodePng, ExternalSources, installPointerSignals } from "./inputs.ts";
import { Presenter } from "./presenter.ts";
import { openProject, projectStore, saveProject } from "./project.ts";

export interface Engine {
  runtime: VisualRuntime;
  presenter: Presenter;
  /** The UI's end of its connection to the runtime. */
  uiTransport: Transport;
}

const HUB_PATH = "/vn-ws";

/** Keep an engine connection to the hub open, if there is a hub (the dev server). */
function connectHub(rpc: RuntimeRpc): void {
  let delay = 500;
  const open = () => {
    const socket = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}${HUB_PATH}?role=engine`);
    const transport = webSocketTransport(socket);
    const detach = rpc.attach(transport, "remote");
    let replaced = false;
    socket.addEventListener("open", () => (delay = 500));
    socket.addEventListener("close", (event) => {
      detach();
      // Code 4000: another tab took over as the engine. Do not fight it.
      replaced = event.code === 4000;
      if (replaced) console.warn("visual-nodes: another tab is now the engine for remote clients");
      else if (projectStore.backend === "disk") window.setTimeout(open, (delay = Math.min(delay * 2, 5000)));
    });
  };
  open();
}

export async function startEngine(): Promise<Engine> {
  if (!navigator.gpu) throw new Error("This browser has no WebGPU.");
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  if (!adapter) throw new Error("No GPU adapter found.");
  const device = await adapter.requestDevice();
  const runtime = new VisualRuntime(device);
  const presenter = new Presenter(runtime);
  const externals = new ExternalSources(runtime);

  const rpc = new RuntimeRpc(runtime, { encodePng });
  rpc.addTool({
    name: "project_save",
    description: "Save the project to its file now (it also autosaves about a second after any change).",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      await saveProject();
      return { name: projectStore.name, status: projectStore.status };
    },
  });

  const [runtimeEnd, uiEnd] = localTransportPair();
  rpc.attach(runtimeEnd, "ui");

  await openProject(runtime);
  if (projectStore.backend === "disk") connectHub(rpc);

  installPointerSignals(runtime);
  externals.sync();
  runtime.onApplied(() => externals.sync());
  runtime.onReset(() => externals.sync());

  const tick = (ms: number) => {
    externals.update();
    runtime.frame(ms / 1000);
    presenter.present();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return { runtime, presenter, uiTransport: uiEnd };
}
