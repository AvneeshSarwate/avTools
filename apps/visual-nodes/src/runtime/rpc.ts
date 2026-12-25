// The runtime's one operational surface, as JSON-RPC 2.0 in the shape of the
// Model Context Protocol: `initialize`, `tools/list`, `tools/call`, and
// notifications. The UI, an agent and a script all drive the runtime through
// the same tools; nothing the UI can do bypasses them.
//
// For agents the surface is kept small on purpose (AGENT_TOOLS below is what
// `tools/list` returns): read the graph, change it with one batch tool
// (graph_edit), and every tool that changes something answers with `problems`,
// whatever is wrong in the graph afterwards, so nothing has to be looked up
// or looked at to know an edit worked. The finer-grained tools the UI calls
// stay callable but are not listed.
//
// Notifications a peer can subscribe to (in `initialize`):
//   doc      notifications/doc/applied { revision, commands, origin }
//            notifications/doc/reset   { revision, doc, info }
//   info     notifications/nodes/info  { info: { [id]: NodeInfo | null } }
//            notifications/types/changed { types, problems }
//   monitor  notifications/monitor     { stats, signals, exprs, channels, history }   (about 10 a second)
import { OUTPUT_RESOLUTIONS, PIXEL_FORMATS, type Common } from "./common.ts";
import { cloneJson, freeId, type Command, type NodeDoc, type ParamValue } from "./doc.ts";
import { boxOf, checkLayout, drawLayout, tidyLayout } from "./layout.ts";
import type { NodeInfo, Problem, VisualRuntime } from "./runtime.ts";
import type { RpcMessage, Transport } from "./transport.ts";

export const PROTOCOL_VERSION = "2025-06-18";

type Content = { type: "text"; text: string } | { type: "image"; data: string; mimeType: string };

/** What a tool returns: a JSON value, optionally with extra content (an image). */
export interface ToolResult {
  value: unknown;
  content?: Content[];
}

export interface Tool {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, unknown>; required?: string[] };
  /** False keeps it out of `tools/list` (it can still be called). */
  listed?: boolean;
  run(args: Record<string, unknown>, peer: string): unknown | Promise<unknown>;
}

/** The built-in tools an agent is shown. Hosts add theirs (check, script_type_read, script_type_write). */
const AGENT_TOOLS = new Set(["graph_get", "ops_list", "graph_edit", "signals_set", "node_capture", "layout_picture", "history_undo", "history_redo"]);

/** Platform services the tools use when the host has them. */
export interface RpcHost {
  /** Needed by node_capture. */
  encodePng?(rgba: Uint8Array, width: number, height: number): Promise<Uint8Array>;
  /** Needed for layout_picture to return an image and not only SVG text. */
  svgToPng?(svg: string, width: number, height: number): Promise<Uint8Array>;
  /** Resolve once the runtime has run `count` more frames, driving them if nothing else is (a hidden tab). */
  frames?(count: number): Promise<void>;
}

interface Peer {
  name: string;
  transport: Transport;
  topics: Set<string>;
}

const NODE_SPACING_X = 280;
const boxOfNode = (node: NodeDoc, resolution: readonly [number, number]) => boxOf(node, resolution);

function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function str(args: Record<string, unknown>, key: string): string {
  const value = args[key];
  if (typeof value !== "string" || value === "") throw new Error(`"${key}" is required (a string)`);
  return value;
}

const schema = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object" as const, properties, required });
const S = { type: "string" };
const N = { type: "number" };

const GRAPH_EDIT_HELP = `Change the graph by running JavaScript against \`g\`. The whole call is one undo step, and if the code throws, nothing is changed. The steps appear on the canvas a moment apart so a person watching can follow; \`stepMs\` sets the gap for this call (0: all at once), and left out it is the app's setting (the \`settings\` tool), which is what to change when the person asks for it off, slower or faster. Synchronous, plain JavaScript (not TypeScript); \`return\` a value to get it back as \`result\`. Answers { result, changed, problems }: \`problems\` lists everything wrong in the graph after the edit (a node not running, a param whose expression fails, a wgsl compile error with lines); empty means it works.

g.add(type, { id?, x?, y?, from?, params?, exprs?, code?, output? }) -> id   add a node. \`from\`: wire that node into the new node's first input and place it to its right. \`params\`: { name: value }. \`exprs\`: { name: "expression" }. \`code\`: WGSL, for type "wgsl". \`output: true\`: show it in the viewer.
g.set(node, { param: value, ... })       set params (null puts one back to its default). Numbers; arrays for vec/colour; the option's name for an enum.
g.map(node, { param: "expr" | null })    drive params with expressions, evaluated every frame; null clears one.
g.connect(from, to, input?)              wire from's picture into to. \`input\`: the slot's name or index; left out, the first free slot.
g.disconnect(to, input?)                 remove the wire into that slot, or every wire into \`to\`.
g.remove(...ids)   g.rename(id, newId)   g.move(id, x, y)   g.bypass(id, on = true)   g.output(id | null)
g.code(node, wgslSource)                 replace a wgsl node's source.
g.state(scriptNode, json | null)         replace a script node's saved state (g.node(id).state reads it; null puts back what its type starts with).
g.send(scriptNode, message)              hand a script node a message, as its own UI does (not saved, not undoable).
g.common(node, { outputResolution?, resolution?, format? })   the size and pixel format of the node's picture (null puts one back to its default). \`outputResolution\`: ${OUTPUT_RESOLUTIONS.join(", ")} (default useinput: the first wired input's size; eighth to 8x scale it; fit, limit and custom use \`resolution\`: [width, height]). \`format\`: useinput (default) or ${Object.keys(PIXEL_FORMATS).join(", ")}. \`info.size\` and \`info.format\` say what it came to.
g.resolution(width, height)              the graph's resolution: the picture size of nodes with no input that set none.
g.tidy(ids?) -> number of nodes moved    lay nodes out left to right by what feeds what.
g.ids() -> [id]    g.node(id) -> { id, type, x, y, inputs, params, exprs, exprsOff?, code?, bypass?, common?, live, info }   (\`live\`: param values now, after expressions; \`exprsOff\`: expressions the person has switched off, kept for later; \`info\`: input names, param specs, error)
g.channels(scriptNode) -> { channel: value }
g.signal(name, number)   g.play(on)      not undoable: a signal that expressions read with sig(name); the clock.

Expressions (g.map, exprs) are one JavaScript expression: t (seconds), dt, frame, v (the param's own value), sig("name", fallback), everything in Math (sin, PI, ...), sinN and cosN (0..1), lerp, clamp, fract, smoothstep, tri, pulse, and any script node's id as its channels: "0.2 + 0.1 * beat1.pulse". A vector or colour param takes an array: "[cos(t), sin(t)]". A read that would make a loop is refused.

Not allowed, and refused with the reason: a wire that closes a loop anywhere but into a feedback node; a wire from a script or comment node (they have no picture); a param or node id that does not exist.

Example:
const n = g.add("noise", { params: { scale: 4 } });
const k = g.add("kaleido", { from: n, exprs: { rotate: "t * 0.2" } });
g.connect(k, "composite1", "b");
return [n, k];`;

export class RuntimeRpc {
  private peers = new Set<Peer>();
  private tools = new Map<string, Tool>();
  private lastMonitor = 0;
  private editCounter = 0;
  /**
   * Milliseconds between the steps of a graph_edit as they appear, so a
   * person watching sees a big edit being made; 0 lands it all at once. The
   * host's `settings` tool changes it; a call's own `stepMs` overrides it.
   */
  editStepMs = 80;

  constructor(
    private runtime: VisualRuntime,
    private host: RpcHost = {},
  ) {
    for (const tool of this.builtinTools()) this.tools.set(tool.name, { ...tool, listed: AGENT_TOOLS.has(tool.name) });
    runtime.onApplied((commands, origin) => this.notify("doc", "notifications/doc/applied", { revision: runtime.revision, commands, origin: origin ?? null }));
    runtime.onReset(() => this.notify("doc", "notifications/doc/reset", { revision: runtime.revision, doc: runtime.doc, info: runtime.allInfo() }));
    runtime.onInfo((ids) => {
      const info: Record<string, NodeInfo | null> = {};
      for (const id of ids) info[id] = runtime.info(id);
      this.notify("info", "notifications/nodes/info", { info });
    });
    runtime.onTypes(() => this.notify("info", "notifications/types/changed", { types: runtime.describeTypes(), problems: runtime.typeProblems }));
    runtime.onFrame(() => this.monitor());
  }

  /** Add a tool of the host's own (project files, for one). */
  addTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  /**
   * Wait for what an edit set going (shader compiles, then two frames, so
   * every expression and script has run with it) and return what is wrong in
   * the graph now. Tools that change things end with this.
   */
  async settle(): Promise<Problem[]> {
    const runtime = this.runtime;
    await Promise.race([runtime.whenCompiled(), new Promise((resolve) => setTimeout(resolve, 5000))]);
    if (this.host.frames) await this.host.frames(2);
    else {
      await new Promise<void>((resolve) => {
        let left = 2;
        const timer = setTimeout(() => {
          stop();
          resolve();
        }, 1000);
        const stop = runtime.onFrame(() => {
          if ((left -= 1) > 0) return;
          stop();
          clearTimeout(timer);
          resolve();
        });
      });
    }
    return runtime.problems();
  }

  /** Serve a transport. Returns a function that stops. */
  attach(transport: Transport, name: string): () => void {
    const peer: Peer = { name, transport, topics: new Set(["doc", "info"]) };
    this.peers.add(peer);
    transport.onMessage = (message) => void this.receive(peer, message);
    const detach = () => {
      this.peers.delete(peer);
      transport.onMessage = null;
    };
    transport.onClose = detach;
    return detach;
  }

  private notify(topic: string, method: string, params: unknown): void {
    for (const peer of this.peers) if (peer.topics.has(topic)) peer.transport.send({ jsonrpc: "2.0", method, params });
  }

  private monitor(): void {
    const now = Date.now();
    if (now - this.lastMonitor < 100) return;
    let wanted = false;
    for (const peer of this.peers) if (peer.topics.has("monitor")) wanted = true;
    if (!wanted) return;
    this.lastMonitor = now;
    this.notify("monitor", "notifications/monitor", {
      stats: { ...this.runtime.stats },
      signals: Object.fromEntries(this.runtime.signals),
      exprs: this.runtime.exprValues(),
      channels: this.runtime.channelValues(),
      history: this.runtime.history.counts,
    });
  }

  private async receive(peer: Peer, message: RpcMessage): Promise<void> {
    if (typeof message.method !== "string") return;
    const reply = message.id !== undefined && message.id !== null;
    try {
      const result = await this.dispatch(peer, message.method, (message.params ?? {}) as Record<string, unknown>);
      if (reply) peer.transport.send({ jsonrpc: "2.0", id: message.id, result });
    } catch (error) {
      if (reply) peer.transport.send({ jsonrpc: "2.0", id: message.id, error: { code: -32603, message: (error as Error).message } });
    }
  }

  private async dispatch(peer: Peer, method: string, params: Record<string, unknown>): Promise<unknown> {
    switch (method) {
      case "initialize": {
        if (Array.isArray(params.subscribe)) peer.topics = new Set(params.subscribe.filter((topic): topic is string => typeof topic === "string"));
        return {
          protocolVersion: PROTOCOL_VERSION,
          serverInfo: { name: "visual-nodes", version: "0.1.0" },
          capabilities: { tools: {} },
          instructions:
            "A node graph of GPU texture operators, running live in a browser tab. ops_list: the operator types. graph_get: the graph. graph_edit: change it (a batch of edits as one undo step). Script nodes have no picture: they keep channels (numbers) that any param expression reads by node name, e.g. `lfo1.sine * 2`; their types are TypeScript files in nodes/ (script_type_read / script_type_write, or edit the file and call check). Every tool that changes something returns `problems`: empty means the graph is running with no errors, so there is nothing to verify by looking. node_capture and layout_picture return pictures; use them only when asked to look.",
          // Beyond MCP: the state a UI needs to start mirroring.
          revision: this.runtime.revision,
          doc: this.runtime.doc,
          info: this.runtime.allInfo(),
          types: this.runtime.describeTypes(),
        };
      }
      case "ping":
        return {};
      case "tools/list":
        return { tools: [...this.tools.values()].filter((tool) => tool.listed !== false).map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) };
      case "tools/call": {
        const tool = this.tools.get(String(params.name));
        if (!tool) throw new Error(`no tool "${String(params.name)}"`);
        try {
          const out = await tool.run((params.arguments ?? {}) as Record<string, unknown>, peer.name);
          const result: ToolResult = out && typeof out === "object" && "value" in out && "content" in out ? (out as ToolResult) : { value: out };
          return {
            content: [{ type: "text", text: JSON.stringify(result.value ?? null) }, ...(result.content ?? [])],
            structuredContent: result.value ?? null,
          };
        } catch (error) {
          return { content: [{ type: "text", text: (error as Error).message }], isError: true };
        }
      }
      default:
        if (method.startsWith("notifications/")) return null;
        throw new Error(`no method "${method}"`);
    }
  }

  // ---------- tools ----------

  private builtinTools(): Tool[] {
    const runtime = this.runtime;
    const apply = (commands: Command[], peer: string, gesture?: string) => runtime.apply(commands, { origin: peer, gesture });
    const node = (id: string) => {
      const found = runtime.doc.nodes[id];
      if (!found) throw new Error(`no node "${id}"`);
      return found;
    };
    const describe = (id: string) => ({ ...cloneJson(node(id)), info: runtime.info(id) });

    /** Input slot from an index or a name ("b"), or the first free one. */
    const slot = (id: string, input: unknown): number => {
      const names = runtime.info(id)?.inputs ?? [];
      if (typeof input === "number") return input;
      if (typeof input === "string") {
        const index = names.indexOf(input);
        if (index < 0) throw new Error(`${id} has no input "${input}" (it has: ${names.join(", ") || "none"})`);
        return index;
      }
      const free = names.findIndex((_, index) => !node(id).inputs[index]);
      if (names.length === 0) throw new Error(`${id} takes no inputs`);
      return free < 0 ? 0 : free;
    };

    const place = (after?: string): { x: number; y: number } => {
      if (after && runtime.doc.nodes[after]) return { x: runtime.doc.nodes[after].x + NODE_SPACING_X, y: runtime.doc.nodes[after].y };
      const nodes = Object.values(runtime.doc.nodes);
      if (nodes.length === 0) return { x: 0, y: 0 };
      const last = nodes.reduce((a, b) => (b.x > a.x ? b : a));
      return { x: last.x + NODE_SPACING_X, y: last.y };
    };

    return [
      {
        name: "graph_get",
        description:
          "The whole graph: `doc` (nodes with their type, position, inputs, params that differ from the default, expressions and code; the output node; the resolution), each node's `info` (input names, param specs, what it reads, channel names, its error), script nodes' current `channels`, and `problems` (everything wrong now; empty when all is well).",
        inputSchema: schema({}),
        run: () => ({ revision: runtime.revision, doc: runtime.doc, info: runtime.allInfo(), channels: runtime.channelValues(), problems: runtime.problems() }),
      },
      {
        name: "ops_list",
        description:
          "Every operator type with its inputs and params (kind, default, range). Types with picture:false have no texture: script types have `channels` instead (and `source`, the TypeScript file that defines them); `comment` is a Markdown note on the canvas (params text, format, width, height).",
        inputSchema: schema({}),
        run: () => runtime.describeTypes(),
      },
      {
        name: "graph_edit",
        description: GRAPH_EDIT_HELP,
        inputSchema: schema({ code: S, stepMs: N }, ["code"]),
        run: async (args, peer) => {
          const code = str(args, "code");
          const stepMs = Math.max(0, Math.min(2000, typeof args.stepMs === "number" && Number.isFinite(args.stepMs) ? args.stepMs : this.editStepMs));
          const groups: Command[][] = [];
          const gesture = `edit-${(this.editCounter += 1)}`;
          let steps = 0;
          const run = (commands: Command[]) => {
            if (commands.length === 0) return;
            apply(commands, peer, gesture);
            groups.push(commands);
            steps += commands.length;
          };
          const each = (values: unknown, what: string) => {
            if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error(`${what} takes an object, e.g. { name: value }`);
            return Object.entries(values as Record<string, unknown>);
          };
          const g = {
            ids: () => Object.keys(runtime.doc.nodes),
            node: (id: string) => ({ ...describe(id), live: { ...runtime.liveParams(id) } }),
            add: (type: string, options: Record<string, unknown> = {}) => {
              if (typeof type !== "string") throw new Error('g.add takes a type name first: g.add("noise", { ... })');
              const unknown = Object.keys(options).filter((key) => !["id", "x", "y", "from", "params", "exprs", "code", "output"].includes(key));
              if (unknown.length > 0) throw new Error(`g.add has no option "${unknown[0]}" (it has: id, x, y, from, params, exprs, code, output)`);
              const from = typeof options.from === "string" ? options.from : undefined;
              if (from) node(from);
              const at = typeof options.x === "number" && typeof options.y === "number" ? { x: options.x, y: options.y } : place(from);
              const created = runtime.newNode(type, at, typeof options.id === "string" ? options.id : undefined);
              if (typeof options.code === "string") created.code = options.code;
              const commands: Command[] = [{ op: "addNode", node: created }];
              if (from) commands.push({ op: "setInput", id: created.id, index: 0, from });
              for (const [param, value] of each(options.params ?? {}, "params")) commands.push({ op: "setParam", id: created.id, param, value: value as ParamValue });
              for (const [param, expr] of each(options.exprs ?? {}, "exprs")) commands.push({ op: "setExpr", id: created.id, param, expr: expr as string });
              if (options.output === true) commands.push({ op: "setOutput", id: created.id });
              run(commands);
              return created.id;
            },
            set: (id: string, params: unknown) => run(each(params, "g.set(node, params)").map(([param, value]) => ({ op: "setParam", id: node(id).id, param, value: value as ParamValue | null }))),
            map: (id: string, exprs: unknown) =>
              run(
                each(exprs, "g.map(node, exprs)").map(([param, expr]) => {
                  if (expr !== null && typeof expr !== "string") throw new Error(`g.map: the expression for "${param}" must be a string of JavaScript, or null to clear it`);
                  if (!runtime.info(node(id).id)?.params.some((spec) => spec.name === param)) throw new Error(`${id} has no param "${param}" (it has: ${runtime.info(id)?.params.map((spec) => spec.name).join(", ") || "none"})`);
                  return { op: "setExpr", id, param, expr };
                }),
              ),
            connect: (from: string, to: string, input?: unknown) => run([{ op: "setInput", id: node(to).id, index: slot(to, input), from: node(from).id }]),
            disconnect: (to: string, input?: unknown) => {
              const target = node(to);
              const slots = input === undefined ? target.inputs.map((_, index) => index) : [slot(to, input)];
              run(slots.filter((index) => target.inputs[index]).map((index) => ({ op: "setInput", id: to, index, from: null })));
            },
            remove: (...ids: string[]) => run(ids.flat().map((id) => ({ op: "removeNode", id: node(id).id }))),
            rename: (id: string, to: string) => run([{ op: "renameNode", id: node(id).id, to }]),
            move: (id: string, x: number, y: number) => {
              if (typeof x !== "number" || typeof y !== "number") throw new Error("g.move(node, x, y) takes two numbers");
              run([{ op: "moveNodes", moves: [{ id: node(id).id, x: Math.round(x), y: Math.round(y) }] }]);
            },
            bypass: (id: string, on = true) => run([{ op: "setBypass", id: node(id).id, bypass: on === true }]),
            common: (id: string, settings: unknown) => run(each(settings, "g.common(node, settings)").map(([name, value]) => ({ op: "setCommon", id: node(id).id, name: name as keyof Common, value: value as Common[keyof Common] | null }))),
            output: (id: string | null) => run([{ op: "setOutput", id: id === null ? null : node(id).id }]),
            state: (id: string, value: unknown) => run([{ op: "setState", id: node(id).id, state: value }]),
            send: (id: string, message: unknown) => runtime.sendToNode(node(id).id, message),
            code: (id: string, source: string) => {
              if (node(id).type !== "wgsl") throw new Error(`${id} is a ${node(id).type} node; only wgsl nodes carry code (a script type's code is its file: script_type_write)`);
              if (typeof source !== "string") throw new Error("g.code(node, source) takes the WGSL source as a string");
              run([{ op: "setCode", id, code: source }]);
            },
            resolution: (width: number, height: number) => run([{ op: "setResolution", resolution: [Number(width), Number(height)] }]),
            tidy: (ids?: string[]) => {
              const moves = tidyLayout(runtime.doc, runtime.allInfo(), { nodes: Array.isArray(ids) ? ids : undefined });
              if (moves.length > 0) run([{ op: "moveNodes", moves }]);
              return moves.length;
            },
            channels: (id: string) => {
              const values = runtime.channelValues()[node(id).id];
              if (!values) throw new Error(`${id} is a ${node(id).type} node; only script nodes have channels`);
              return values;
            },
            signal: (name: string, value: number) => {
              if (typeof name !== "string" || typeof value !== "number" || !Number.isFinite(value)) throw new Error('g.signal(name, value) takes a name and a finite number');
              runtime.setSignal(name, value);
            },
            play: (on = true) => runtime.setPlaying(on === true),
          };
          let result: unknown;
          try {
            const out = (new Function("g", `"use strict";\n${code}`) as (api: typeof g) => unknown)(g);
            if (out && typeof (out as { then?: unknown }).then === "function") throw new Error("graph_edit code runs synchronously: no await, no promises");
            result = out === undefined ? null : JSON.parse(JSON.stringify(out));
          } catch (error) {
            const takenBack = steps > 0 && runtime.abandon(gesture, peer);
            throw new Error(`${(error as Error)?.message ?? String(error)}${takenBack ? " (nothing was changed: the edits before this were taken back)" : " (nothing was changed)"}`);
          }
          // Shown step by step: the edit is already known to be whole, so take
          // it back and play the same commands in, a moment apart, still as
          // one undo step. At most about four seconds however many steps.
          let note: string | undefined;
          if (stepMs > 0 && groups.length > 1 && runtime.abandon(gesture, peer)) {
            const wait = Math.min(stepMs, 4000 / groups.length);
            const replay = `${gesture}-shown`;
            for (let index = 0; index < groups.length; index += 1) {
              if (index > 0) await new Promise((resolve) => setTimeout(resolve, wait));
              try {
                apply(groups[index], peer, replay);
              } catch (error) {
                // Someone changed the graph while it played, and a later step no longer fits.
                note = `stopped after ${index} of ${groups.length} steps: the graph was changed meanwhile (${(error as Error).message}). graph_get shows where it stands.`;
                break;
              }
            }
          }
          return { result, changed: steps > 0, ...(note ? { note } : {}), problems: await this.settle() };
        },
      },
      {
        name: "graph_apply",
        description:
          "Apply raw document commands as one undo step. Commands: addNode{node}, removeNode{id}, setInput{id,index,from}, setParam{id,param,value}, setExpr{id,param,expr,off?} (off:true keeps the expression but lets the param use its value), setCode{id,code}, moveNodes{moves:[{id,x,y}]}, setBypass{id,bypass}, setCommon{id,name,value} (name: outputResolution, resolution or format), setOutput{id}, renameNode{id,to}, setResolution{resolution:[w,h]}. Calls sharing a `gesture` id merge into one undo step.",
        inputSchema: schema({ commands: { type: "array", items: { type: "object" } }, gesture: S }, ["commands"]),
        run: (args, peer) => {
          if (!Array.isArray(args.commands)) throw new Error('"commands" must be an array');
          apply(args.commands as Command[], peer, typeof args.gesture === "string" ? args.gesture : undefined);
          return { revision: runtime.revision };
        },
      },
      {
        name: "node_add",
        description:
          "Add a node. `from` wires an existing node into the new node's first input (and places it to that node's right). `params` and `exprs` set values and expressions; `code` is the source of a wgsl node. Becomes the output if the graph has none, or with output:true.",
        inputSchema: schema({ type: S, id: S, x: N, y: N, from: S, params: { type: "object" }, exprs: { type: "object" }, code: S, output: { type: "boolean" } }, ["type"]),
        run: (args, peer) => {
          const from = typeof args.from === "string" ? args.from : undefined;
          if (from) node(from);
          const picture = runtime.hasPicture(str(args, "type"));
          const at = typeof args.x === "number" && typeof args.y === "number" ? { x: args.x, y: args.y } : place(from);
          const created = runtime.newNode(str(args, "type"), at, typeof args.id === "string" ? args.id : undefined);
          if (typeof args.code === "string") created.code = args.code;
          const commands: Command[] = [{ op: "addNode", node: created }];
          if (from && picture) commands.push({ op: "setInput", id: created.id, index: 0, from });
          for (const [param, value] of Object.entries((args.params ?? {}) as Record<string, ParamValue>)) commands.push({ op: "setParam", id: created.id, param, value });
          for (const [param, expr] of Object.entries((args.exprs ?? {}) as Record<string, string>)) commands.push({ op: "setExpr", id: created.id, param, expr });
          if (args.output === true || (args.output !== false && picture && runtime.doc.output === null)) commands.push({ op: "setOutput", id: created.id });
          apply(commands, peer);
          return describe(created.id);
        },
      },
      {
        name: "node_remove",
        description: "Remove nodes (and the wires that touch them).",
        inputSchema: schema({ ids: { type: "array", items: S } }, ["ids"]),
        run: (args, peer) => {
          const ids = Array.isArray(args.ids) ? (args.ids as string[]) : [str(args, "id")];
          apply(ids.map((id) => ({ op: "removeNode", id })), peer);
          return { removed: ids };
        },
      },
      {
        name: "nodes_duplicate",
        description: "Copy nodes, keeping the wires between the copies and the wires coming into them. Each entry names the node to copy and where the copy goes.",
        inputSchema: schema({ nodes: { type: "array", items: schema({ from: S, x: N, y: N }, ["from", "x", "y"]) } }, ["nodes"]),
        run: (args, peer) => {
          const wanted = (args.nodes ?? []) as { from: string; x: number; y: number }[];
          const taken = new Set<string>();
          const idOf = new Map<string, string>();
          const copies: NodeDoc[] = wanted.map((entry) => {
            const copy = cloneJson(node(entry.from));
            copy.id = freeId(runtime.doc, copy.id, taken);
            taken.add(copy.id);
            idOf.set(entry.from, copy.id);
            copy.x = entry.x;
            copy.y = entry.y;
            return copy;
          });
          const commands: Command[] = copies.map((copy) => ({ op: "addNode", node: { ...copy, inputs: [] } }));
          for (const copy of copies) {
            copy.inputs.forEach((from, index) => {
              if (from) commands.push({ op: "setInput", id: copy.id, index, from: idOf.get(from) ?? from });
            });
          }
          if (commands.length > 0) apply(commands, peer);
          return { ids: copies.map((copy) => copy.id) };
        },
      },
      {
        name: "node_connect",
        description: "Wire `from`'s output into an input of `to`. `input` is the slot's index or name; left out, the first free slot. A wire that closes a loop is refused unless `to` is a feedback node.",
        inputSchema: schema({ from: S, to: S, input: {} }, ["from", "to"]),
        run: (args, peer) => {
          const to = str(args, "to");
          const index = slot(to, args.input);
          apply([{ op: "setInput", id: to, index, from: str(args, "from") }], peer);
          return { to, input: index };
        },
      },
      {
        name: "node_disconnect",
        description: "Remove the wire into an input of `to` (index or name; left out, every input).",
        inputSchema: schema({ to: S, input: {} }, ["to"]),
        run: (args, peer) => {
          const to = str(args, "to");
          const indices = args.input === undefined ? node(to).inputs.map((_, index) => index) : [slot(to, args.input)];
          apply(indices.filter((index) => node(to).inputs[index]).map((index) => ({ op: "setInput", id: to, index, from: null })), peer);
          return { to };
        },
      },
      {
        name: "node_move",
        description: "Move nodes on the canvas.",
        inputSchema: schema({ moves: { type: "array", items: schema({ id: S, x: N, y: N }, ["id", "x", "y"]) } }, ["moves"]),
        run: (args, peer) => {
          apply([{ op: "moveNodes", moves: args.moves as { id: string; x: number; y: number }[] }], peer, typeof args.gesture === "string" ? args.gesture : undefined);
          return {};
        },
      },
      {
        name: "node_rename",
        description: "Change a node's id. Wires follow.",
        inputSchema: schema({ id: S, to: S }, ["id", "to"]),
        run: (args, peer) => {
          apply([{ op: "renameNode", id: str(args, "id"), to: str(args, "to") }], peer);
          return { id: str(args, "to") };
        },
      },
      {
        name: "node_bypass",
        description: "Bypass a node: it passes its first input through.",
        inputSchema: schema({ id: S, bypass: { type: "boolean" } }, ["id", "bypass"]),
        run: (args, peer) => {
          apply([{ op: "setBypass", id: str(args, "id"), bypass: args.bypass === true }], peer);
          return {};
        },
      },
      {
        name: "param_set",
        description: "Set param values on a node: {node, params: {name: value}}. Numbers, booleans, option names for enums, arrays for vectors and colours (RGBA 0..1). null puts a param back to its default.",
        inputSchema: schema({ node: S, params: { type: "object" }, gesture: S }, ["node", "params"]),
        run: (args, peer) => {
          const id = str(args, "node");
          const commands = Object.entries((args.params ?? {}) as Record<string, ParamValue | null>).map(([param, value]): Command => ({ op: "setParam", id, param, value }));
          apply(commands, peer, typeof args.gesture === "string" ? args.gesture : undefined);
          return { node: id, params: node(id).params };
        },
      },
      {
        name: "node_state",
        description: "Replace a script node's saved state (JSON): {node, state}. Calls that share a `gesture` are one undo step.",
        inputSchema: schema({ node: S, state: {}, gesture: S }, ["node"]),
        run: (args, peer) => {
          apply([{ op: "setState", id: str(args, "node"), state: args.state ?? null }], peer, typeof args.gesture === "string" ? args.gesture : undefined);
          return { node: str(args, "node") };
        },
      },
      {
        name: "node_send",
        description: "Hand a script node's running half a message (its onMessage): {node, message}. Not saved, not undoable.",
        inputSchema: schema({ node: S, message: {} }, ["node"]),
        run: (args) => {
          runtime.sendToNode(str(args, "node"), args.message);
          return { node: str(args, "node") };
        },
      },
      {
        name: "param_expr",
        description:
          'Drive a param with a JavaScript expression evaluated every frame, or clear it with expr:null. In scope: t (seconds), dt, frame, v (the param\'s own value), sig("name", fallback) for a signal, Math\'s functions and constants (sin, PI, ...), sinN and cosN (0..1), lerp, clamp, fract, smoothstep, tri, pulse. Vector and colour params take an array. A script node\'s id is in scope as its channels: "lfo1.sine * 2" reads channel sine of node lfo1 (that node then runs first each frame; a read that would make a loop is refused). Example: "0.5 + 0.5 * sin(t * 2)" or "v * sig(\'midi/cc/1\')".',
        inputSchema: schema({ node: S, param: S, expr: { type: ["string", "null"] } }, ["node", "param", "expr"]),
        run: (args, peer) => {
          const id = str(args, "node");
          apply([{ op: "setExpr", id, param: str(args, "param"), expr: typeof args.expr === "string" ? args.expr : null }], peer);
          return { node: id, exprs: node(id).exprs };
        },
      },
      {
        name: "node_code",
        description:
          "Set the WGSL source of a wgsl node and wait for it to compile. Define `fn top(uv: vec2f) -> vec4f`; optionally `struct Params { name: f32, // @min 0 @max 4 @default 1 }` (also i32, u32, vec2f, vec3f, vec4f; annotations @min @max @default @step @color @bool @enum a,b). Available: globals.resolution/time/dt/frame, params.<field>, sampler `smp`, textures in0..in3 (naming one adds an input port). Returns the node's params, inputs and any compile errors with line numbers.",
        inputSchema: schema({ node: S, code: S }, ["node", "code"]),
        run: async (args, peer) => {
          const id = str(args, "node");
          if (node(id).type !== "wgsl") throw new Error(`${id} is a ${node(id).type} node; only wgsl nodes have code`);
          const settled = new Promise<void>((resolve) => {
            const stop = runtime.onInfo((ids) => {
              if (!ids.includes(id)) return;
              stop();
              resolve();
            });
            setTimeout(() => {
              stop();
              resolve();
            }, 5000);
          });
          apply([{ op: "setCode", id, code: str(args, "code") }], peer);
          await settled;
          return { node: id, info: runtime.info(id) };
        },
      },
      {
        name: "output_set",
        description: "Choose the node shown in the viewer and handed to the host as the result (null for none).",
        inputSchema: schema({ node: { type: ["string", "null"] } }, ["node"]),
        run: (args, peer) => {
          apply([{ op: "setOutput", id: typeof args.node === "string" ? args.node : null }], peer);
          return { output: runtime.doc.output };
        },
      },
      {
        name: "resolution_set",
        description: "Set the size of every node's texture.",
        inputSchema: schema({ width: N, height: N }, ["width", "height"]),
        run: (args, peer) => {
          apply([{ op: "setResolution", resolution: [Number(args.width), Number(args.height)] }], peer);
          return { resolution: runtime.doc.resolution };
        },
      },
      {
        name: "history_undo",
        description: "Undo the last step (whoever made it).",
        inputSchema: schema({}),
        run: async (_args, peer) => ({ undone: runtime.undo(peer), ...runtime.history.counts, problems: await this.settle() }),
      },
      {
        name: "history_redo",
        description: "Redo the step last undone.",
        inputSchema: schema({}),
        run: async (_args, peer) => ({ redone: runtime.redo(peer), ...runtime.history.counts, problems: await this.settle() }),
      },
      {
        name: "signals_set",
        description: 'Set named live values that param expressions read with sig("name"): {values: {name: number}}. Not saved, not undoable; send them as often as you like.',
        inputSchema: schema({ values: { type: "object" } }, ["values"]),
        run: (args) => {
          for (const [name, value] of Object.entries((args.values ?? {}) as Record<string, unknown>)) {
            if (typeof value === "number" && Number.isFinite(value)) runtime.setSignal(name, value);
          }
          return {};
        },
      },
      {
        name: "signals_get",
        description: "Every signal's latest value.",
        inputSchema: schema({}),
        run: () => Object.fromEntries(runtime.signals),
      },
      {
        name: "channels_get",
        description: "The current channel values of every script node, by node: what `<node>.<channel>` reads in an expression.",
        inputSchema: schema({}),
        run: () => runtime.channelValues(),
      },
      {
        name: "status_get",
        description: "Frame rate, nodes rendered last frame, clock, undo depth, and every node's error if it has one.",
        inputSchema: schema({}),
        run: () => {
          const errors: Record<string, unknown> = {};
          for (const [id, info] of Object.entries(runtime.allInfo())) {
            if (info.error || Object.keys(info.exprErrors).length > 0) errors[id] = { error: info.error, diagnostics: info.diagnostics, exprErrors: info.exprErrors };
          }
          return { stats: { ...runtime.stats }, history: runtime.history.counts, output: runtime.doc.output, resolution: runtime.doc.resolution, nodes: Object.keys(runtime.doc.nodes).length, errors, typeProblems: runtime.typeProblems };
        },
      },
      {
        name: "transport_set",
        description: "Play or pause the clock (time, frame). Paused, only edits re-render.",
        inputSchema: schema({ playing: { type: "boolean" } }, ["playing"]),
        run: (args) => {
          runtime.setPlaying(args.playing === true);
          return { playing: runtime.stats.playing };
        },
      },
      {
        name: "node_capture",
        description: "A picture of a node's output (the output node if `node` is left out) as a PNG, at most `width` pixels wide (default 512), with its mean colour.",
        inputSchema: schema({ node: S, width: N }),
        run: async (args): Promise<ToolResult> => {
          const id = typeof args.node === "string" ? args.node : runtime.doc.output;
          if (!id) throw new Error("no node given and the graph has no output node");
          const { width, height, rgba } = await runtime.capture(id, typeof args.width === "number" ? args.width : 512);
          const mean = [0, 0, 0, 0];
          for (let i = 0; i < rgba.length; i += 4) for (let c = 0; c < 4; c += 1) mean[c] += rgba[i + c];
          const value = { node: id, width, height, mean: mean.map((sum) => Math.round((sum / (width * height) / 255) * 1000) / 1000) };
          if (!this.host.encodePng) return { value: { ...value, note: "this host cannot encode PNG; only the mean colour is returned" }, content: [] };
          const png = await this.host.encodePng(rgba, width, height);
          return { value, content: [{ type: "image", data: base64(png), mimeType: "image/png" }] };
        },
      },
      {
        name: "layout_tidy",
        description:
          "Tidy where nodes sit, as one undo step: columns left to right by what feeds what (wires and channel reads), sources beside what they feed, rows kept in their current order, comments moved along with the node they are nearest. Deterministic. `nodes` limits it to some nodes; dryRun:true returns the moves without making them. Returns the moves and the layout problems that remain (overlaps, wires running right to left). Follow with layout_picture to look at the result, and node_move for what still reads badly.",
        inputSchema: schema({ nodes: { type: "array", items: S }, gapX: N, gapY: N, dryRun: { type: "boolean" } }),
        run: (args, peer) => {
          const moves = tidyLayout(runtime.doc, runtime.allInfo(), {
            nodes: Array.isArray(args.nodes) ? (args.nodes as string[]) : undefined,
            gapX: typeof args.gapX === "number" ? args.gapX : undefined,
            gapY: typeof args.gapY === "number" ? args.gapY : undefined,
          });
          if (args.dryRun !== true && moves.length > 0) apply([{ op: "moveNodes", moves }], peer);
          return { moved: args.dryRun === true ? 0 : moves.length, moves, issues: args.dryRun === true ? undefined : checkLayout(runtime.doc, runtime.allInfo()) };
        },
      },
      {
        name: "layout_picture",
        description:
          "A simplified picture of the layout, for judging placement by eye: a labelled box for each node where it sits on the canvas, wires (dashed amber into feedback), dotted teal channel reads, comments as dashed outlines, and a grid labelled in canvas coordinates (the x and y that node_move takes). Also returns each node's box and the layout problems found (overlaps, wires running right to left). `width` is the picture's width in pixels (default 1400).",
        inputSchema: schema({ width: N }),
        run: async (args): Promise<ToolResult> => {
          const info = runtime.allInfo();
          const picture = drawLayout(runtime.doc, info, typeof args.width === "number" ? Math.max(200, Math.min(4000, Math.round(args.width))) : 1400);
          const resolution = runtime.doc.resolution;
          const value = {
            width: picture.width,
            height: picture.height,
            bounds: picture.bounds,
            nodes: Object.values(runtime.doc.nodes).map((entry) => ({ id: entry.id, type: entry.type, ...boxOfNode(entry, resolution) })),
            issues: checkLayout(runtime.doc, info),
          };
          if (!this.host.svgToPng) return { value: { ...value, svg: picture.svg }, content: [] };
          const png = await this.host.svgToPng(picture.svg, picture.width, picture.height);
          return { value, content: [{ type: "image", data: base64(png), mimeType: "image/png" }] };
        },
      },
      {
        name: "project_load",
        description: "Replace the whole graph with a document (as graph_get returns in `doc`). Undo history starts over.",
        inputSchema: schema({ doc: { type: "object" } }, ["doc"]),
        run: (args) => {
          runtime.load(args.doc);
          return { revision: runtime.revision, nodes: Object.keys(runtime.doc.nodes).length };
        },
      },
    ];
  }
}
