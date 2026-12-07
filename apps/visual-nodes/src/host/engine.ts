// The browser host: the page is the engine. It makes the GPU device and the
// runtime, drives frames, shows textures, feeds signals and external textures,
// saves projects, and opens the runtime to the outside over the dev server's
// WebSocket hub. The UI is not in here: it talks to the runtime through the
// same RPC surface as an agent, over a local transport this module returns.
import { RuntimeRpc } from "../runtime/rpc.ts";
import { VisualRuntime } from "../runtime/runtime.ts";
import { localTransportPair, webSocketTransport, type Transport } from "../runtime/transport.ts";
import { encodePng, ExternalSources, installPointerSignals, svgToPng } from "./inputs.ts";
import { installNodeTypes } from "./nodeTypes.ts";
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

  const rpc = new RuntimeRpc(runtime, { encodePng, svgToPng });
  rpc.addTool({
    name: "project_save",
    description: "Save the project to its file now (it also autosaves about a second after any change).",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      await saveProject();
      return { name: projectStore.name, status: projectStore.status };
    },
  });

  // Script types live in files (nodes/<type>.ts). These two tools let a client
  // with no file access read and write them through the dev server.
  const nodeFile = async (name: string, init?: RequestInit) => {
    const response = await fetch(`/api/nodes/${encodeURIComponent(name)}`, init).catch(() => null);
    if (!response || response.headers.get("content-type")?.includes("json") !== true) throw new Error("script type files need the dev server (npm run dev)");
    const body = (await response.json()) as Record<string, unknown>;
    if (!response.ok) throw new Error(String(body.error ?? response.statusText));
    return body;
  };
  rpc.addTool({
    name: "script_type_read",
    description: "The TypeScript source of a script type (nodes/<type>.ts, editable:true), or of a built-in shader op (src/runtime/ops/<type>.ts, editable:false). Read `lfo` or `beat` for the shape of a script type.",
    inputSchema: { type: "object", properties: { type: { type: "string" } }, required: ["type"] },
    run: (args) => nodeFile(String(args.type)),
  });
  rpc.addTool({
    name: "script_type_write",
    description:
      'Create or replace a script type by writing nodes/<type>.ts, type-check it, and swap it into the running graph (nodes of that type start over; nothing else reloads). The file is TypeScript whose default export is defineScript({ summary, channels: { name: 0 }, params?: { rate: p.float(1, { min: 0, max: 8 }) }, setup({ ch, params, clock, sig, launch }) { ...; return ({ t, dt, frame }) => { ch.name = ...; }; } }), imported from "@vn/script". `ch` holds the channels (fixed keys; a number, or number[] for vector params); setup runs once per node and may return a per-frame function; launch(async (ctx) => { await ctx.wait(beats); ... }) runs a timing-library block that is cancelled when the node goes away. Returns `diagnostics` from the type checker (line, column, message): fix those first. `loaded` says whether the running graph has the new code; `problem` is why not. Then add a node of the type (node_add) and read its channels in any param expression as <node id>.<channel>.',
    inputSchema: { type: "object", properties: { type: { type: "string" }, code: { type: "string" } }, required: ["type", "code"] },
    run: async (args) => {
      const type = String(args.type);
      if (typeof args.code !== "string" || args.code.trim() === "") throw new Error('"code" is required (the TypeScript source)');
      const before = runtime.types.get(type);
      // The swap arrives by hot update, a moment after the file is written.
      const swapped = new Promise<boolean>((resolve) => {
        const stop = runtime.onTypes(() => {
          if (runtime.types.get(type) === before && !runtime.typeProblems[type]) return;
          stop();
          resolve(true);
        });
        window.setTimeout(() => {
          stop();
          resolve(false);
        }, 4000);
      });
      const written = await nodeFile(type, { method: "PUT", body: args.code });
      const loaded = written.changed === true ? await swapped : runtime.types.has(type);
      const problem = runtime.typeProblems[type] ?? (loaded ? null : "the page did not take the new file; see the dev server's output for a transform error");
      return { ...written, loaded: loaded && !runtime.typeProblems[type], problem, type: runtime.describeTypes().find((entry) => entry.type === type) ?? null };
    },
  });

  const [runtimeEnd, uiEnd] = localTransportPair();
  rpc.attach(runtimeEnd, "ui");

  await installNodeTypes(runtime);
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
