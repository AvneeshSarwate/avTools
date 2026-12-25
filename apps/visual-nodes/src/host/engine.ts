// The browser host: the page is the engine. It makes the GPU device and the
// runtime, drives frames, shows textures, feeds signals and external textures,
// saves projects, and opens the runtime to the outside over the dev server's
// WebSocket hub. The UI is not in here: it talks to the runtime through the
// same RPC surface as an agent, over a local transport this module returns.
import { FORMAT_FEATURES } from "../runtime/common.ts";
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
  let frames: (count: number) => Promise<void> = () => Promise.resolve();
  if (!navigator.gpu) throw new Error("This browser has no WebGPU.");
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  if (!adapter) throw new Error("No GPU adapter found.");
  const device = await adapter.requestDevice({ requiredFeatures: FORMAT_FEATURES.filter((feature) => adapter.features.has(feature)) });
  const runtime = new VisualRuntime(device);
  const presenter = new Presenter(runtime);
  const externals = new ExternalSources(runtime);

  const rpc = new RuntimeRpc(runtime, { encodePng, svgToPng, frames: (count) => frames(count) });
  rpc.addTool({
    listed: false,
    name: "project_save",
    description: "Save the project to its file now (it also autosaves about a second after any change).",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      await saveProject();
      return { name: projectStore.name, status: projectStore.status };
    },
  });

  // Script types live in files (nodes/<type>.ts), served, written and
  // type-checked by the dev server. The page takes a changed file by hot
  // update a moment later; `whenLoaded` waits for that, so a tool can say what
  // the new code did rather than what the old code was doing.
  const nodesApi = async (path: string, init?: RequestInit) => {
    const response = await fetch(`/api/nodes${path}`, init).catch(() => null);
    if (!response || response.headers.get("content-type")?.includes("json") !== true) throw new Error("script type files need the dev server (npm run dev in apps/visual-nodes)");
    const body = (await response.json()) as Record<string, unknown>;
    if (!response.ok) throw new Error(String(body.error ?? response.statusText));
    return body;
  };
  /** Wait until the page runs these files as they are on disk. Returns the ones it still does not, after a few seconds. */
  const whenLoaded = async (files: { name: string; mtime: number }[]): Promise<string[]> => {
    const behind = () => files.filter((file) => !(runtime.typeStamps[file.name] >= file.mtime)).map((file) => file.name);
    for (let waited = 0; waited < 3000 && behind().length > 0; waited += 40) await new Promise((resolve) => window.setTimeout(resolve, 40));
    return behind();
  };
  const NOT_LOADED = "the page has not taken this file (usually a syntax error: see typeErrors, and the dev server's output)";

  // Settings are the person's, not the project's: kept in this browser.
  const STEP_KEY = "vn.editStepMs";
  const storedStep = Number(window.localStorage.getItem(STEP_KEY) ?? NaN);
  if (Number.isFinite(storedStep) && storedStep >= 0) rpc.editStepMs = storedStep;
  rpc.addTool({
    name: "settings",
    description:
      "Read the app's settings, or change the ones given; they are kept across reloads. editStepMs: milliseconds between the steps of a graph_edit as they appear on the canvas (0 to 2000; 0 makes edits land all at once). Change it when the person asks for step-by-step edits to be off, slower or faster.",
    inputSchema: { type: "object", properties: { editStepMs: { type: "number" } } },
    run: (args) => {
      if (args.editStepMs !== undefined) {
        const value = args.editStepMs;
        if (typeof value !== "number" || !(value >= 0 && value <= 2000)) throw new Error("editStepMs must be a number from 0 to 2000");
        rpc.editStepMs = value;
        window.localStorage.setItem(STEP_KEY, String(value));
      }
      return { editStepMs: rpc.editStepMs };
    },
  });
  rpc.addTool({
    name: "check",
    description:
      "Is everything all right? Type-checks every script type file in nodes/, waits until the running graph has the files as they are on disk, lets two frames run, and returns { ok, typeErrors: [{ file, line, column, message }], notLoaded: [file], problems: [{ node, where, message }] }. Call it after editing a file in nodes/ directly (script_type_write and graph_edit already return the same things). ok:true means it type-checks, it loaded and nothing in the graph is failing: there is nothing further to verify.",
    inputSchema: { type: "object", properties: {} },
    run: async () => {
      const listing = (await nodesApi("?check=1")) as { types: { name: string; path: string; mtime: number; diagnostics: { file: string; line: number; column: number; message: string }[] }[] };
      const notLoaded = await whenLoaded(listing.types);
      const problems = await rpc.settle();
      const typeErrors = listing.types.flatMap((file) => file.diagnostics);
      return { ok: typeErrors.length === 0 && notLoaded.length === 0 && problems.length === 0, typeErrors, notLoaded: notLoaded.map((name) => `${listing.types.find((file) => file.name === name)?.path ?? name}: ${NOT_LOADED}`), problems };
    },
  });
  rpc.addTool({
    name: "script_type_read",
    description: "The TypeScript source of a script type (nodes/<type>.ts, editable:true), or of a built-in shader op (src/runtime/ops/<type>.ts, editable:false). Read `lfo` or `beat` for the shape of a script type, `pen` for one that draws and has its own UI.",
    inputSchema: { type: "object", properties: { type: { type: "string" } }, required: ["type"] },
    run: (args) => nodesApi(`/${encodeURIComponent(String(args.type))}`),
  });
  rpc.addTool({
    name: "script_type_write",
    description:
      'Create or replace a script type: writes nodes/<type>.ts, type-checks it and swaps it into the running graph (nodes of that type start over; nothing else reloads). With file access, editing the file and calling check does the same. Every node of the type, in every project, runs this one file.\n\nThe file is TypeScript whose default export is defineScript, imported with p from "@vn/script":\n\nimport { defineScript, p } from "@vn/script";\nexport default defineScript({\n  summary: "one line",\n  channels: { level: 0, pos: [0, 0] },          // names and starting values: a number, or an array for a vector param\n  params: { rate: p.float(1, { min: 0, max: 8 }), steps: p.int(4, { min: 1, max: 16 }), on: p.bool(true), mode: p.enum(["a", "b"]) },\n  setup({ ch, params, clock, sig, launch }) {   // once per node\n    let phase = 0;                              // per-node state\n    launch(async (ctx) => {                     // optional: a loop in musical time (ctx.wait(beats), ctx.waitSec(s), ctx.setBpm(n)); cancelled with the node\n      while (true) { await ctx.wait(1); ch.level = 1; }\n    });\n    return ({ t, dt, frame }) => {              // optional: every frame\n      phase += dt * params.rate;                // params are live: read them when used\n      ch.pos = [Math.cos(phase), Math.sin(phase)];\n      ch.level *= 0.9;\n    };\n  },\n});\n\nA type can also draw (picture: true, then ctx.picture(canvas) in setup; for p5: import { sketch } from "@vn/p5" and return sketch(ctx, (p) => { p.draw = () => {...}; })), keep saved state (state: {...}; ctx.state, ctx.setState, ctx.onState) and bring its own UI as React components (Panel in the properties panel, Preview over the preview of the node; they get { node } with node.useParams(), node.useState(), node.setState(), node.setParam(), node.send(message) -> ctx.onMessage, node.onFrame). Read nodes/pen.tsx for a small example of all of it, and src/runtime/script.ts for the whole API. A file with JSX is written as .tsx.\n\nAnswers { path, created, typeErrors: [{ line, column, message }], loaded, problems }. typeErrors empty, loaded true and problems empty means it works. Then graph_edit: g.add("<type>") and read its channels in any param expression as <node id>.<channel>.',
    inputSchema: { type: "object", properties: { type: { type: "string" }, code: { type: "string" } }, required: ["type", "code"] },
    run: async (args) => {
      const type = String(args.type);
      if (typeof args.code !== "string" || args.code.trim() === "") throw new Error('"code" is required (the TypeScript source)');
      const written = (await nodesApi(`/${encodeURIComponent(type)}`, { method: "PUT", body: args.code })) as { path: string; created: boolean; mtime: number; diagnostics: unknown[] };
      const loaded = (await whenLoaded([{ name: type, mtime: written.mtime }])).length === 0;
      const problems = await rpc.settle();
      return { path: written.path, created: written.created, typeErrors: written.diagnostics, loaded, ...(loaded ? {} : { notLoaded: NOT_LOADED }), problems };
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

  const frame = (ms: number) => {
    externals.update();
    runtime.frame(ms / 1000);
    presenter.present();
  };
  const tick = (ms: number) => {
    frame(ms);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // A hidden tab gets no animation frames. Keep the graph running anyway (the
  // browser lets a timer fire about once a second), so scripts keep time and
  // an agent's edits are still checked while the window is behind another.
  window.setInterval(() => {
    if (document.hidden) frame(performance.now());
  }, 100);
  frames = (count) =>
    new Promise((resolve) => {
      const finish = () => {
        window.clearTimeout(timer);
        stop();
        resolve();
      };
      let left = count;
      const stop = runtime.onFrame(() => {
        if ((left -= 1) <= 0) finish();
      });
      // Nothing is drawing (hidden, or the browser is busy): run the frames here.
      const timer = window.setTimeout(() => {
        while (left > 0) frame(performance.now());
      }, document.hidden ? 0 : 250);
    });

  return { runtime, presenter, uiTransport: uiEnd };
}
