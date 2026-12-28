// The graph runtime: owns the document, its history and every GPU resource,
// and renders the graph. It needs a GPUDevice and nothing else from its
// platform: no DOM, no UI. A host calls `frame()` at its own rate and reads
// textures out; everything else arrives as commands (see rpc.ts).
//
// Rendering. Each node owns one texture, its size and format its own setting
// or its input's (common.ts). Nodes
// render in dependency order, and only when something they depend on changed:
// a param value, an input's content, or (for ops that read time) the clock. A
// still graph costs nothing per frame.
//
// Script nodes have no picture: they keep channels, numbers that expressions
// on other nodes read by the script node's name (`lfo1.rise`). Such a read is
// a dependency like a wire: it orders the frame and may not form a loop.
import { common, d, tgpu, type TgpuRoot } from "typegpu";
import { createBlitter, type BlitSource, type Blitter } from "./blit.ts";
import { coerceCommon, DEFAULT_FORMAT, formatOf, formatsFor, resolveOutputs, type Output, type PixelFormat, type Size } from "./common.ts";
import { applyCommand, applyCommands, cloneJson, emptyDoc, freeId, normalizeDoc, type Command, type GraphDoc, type NodeDoc, type ParamValue } from "./doc.ts";
import { compileExpr, SCOPE_NAMES, type CompiledExpr, type ExprScope } from "./expr.ts";
import { History } from "./history.ts";
import { coerceParam, defaultOf, fragmentShell, Globals, hasPicture, schemaOfKind, uniformValue, type ChannelValue, type ParamSpec, type ScriptTop, type ShaderTop, type TopDefinition } from "./ops/kit.ts";
import { OPS } from "./ops/registry.ts";
import { analyzeExpr, renameFree } from "./refs.ts";
import { startTimed } from "./script.ts";
import { buildWgslModule, MAX_WGSL_INPUTS, parseWgsl, type ParsedWgsl } from "./wgslTop.ts";

/** What a node's texture is unless set: float, so feedback loops and stacked blends neither clip nor band. */
export const NODE_FORMAT: GPUTextureFormat = formatOf(DEFAULT_FORMAT).gpu;

/** What a node currently is, for UIs and agents: ephemeral, derived, never saved. */
export interface NodeInfo {
  type: string;
  kind: TopDefinition["kind"] | "unknown";
  inputs: string[];
  params: ParamSpec[];
  /** Renders every frame. */
  animated: boolean;
  /** Why the node is not rendering (unknown type, shader did not compile). */
  error: string | null;
  /** Compile messages of a `wgsl` node, with lines of its own source. */
  diagnostics: { line: number; message: string }[];
  /** Expression errors by param; such a param falls back to its value. */
  exprErrors: Record<string, string>;
  /** Script nodes whose channels this node's expressions read. */
  refs: string[];
  /** A script node's channel names. */
  channels: string[];
  /** A script node's type file. */
  source?: string;
  /** It has a picture: it can be wired from, shown and captured. */
  picture: boolean;
  /** Its picture's size and pixel format now (a bypassed node's: its input's). */
  size?: Size;
  format?: PixelFormat;
}

/** Something wrong in the graph right now, in words for whoever can fix it. */
export interface Problem {
  /** The node it is on, or null for a type file that did not load. */
  node: string | null;
  /** What it is about: "node", "param <name>", or "type <name>". */
  where: string;
  message: string;
  /** Lines of the node's own source, for a wgsl node that did not compile. */
  diagnostics?: { line: number; message: string }[];
}

/** An operator type as UIs and agents see it. */
export interface TypeInfo {
  type: string;
  kind: TopDefinition["kind"];
  category: TopDefinition["category"];
  summary: string;
  inputs: string[];
  params: ParamSpec[];
  /** False for comments and for script types that do not draw: nothing to wire, show or capture. */
  picture: boolean;
  channels?: Record<string, ChannelValue>;
  source?: string;
  defaultCode?: string;
  /** A script type's applet parts: saved state, its own panel, its own preview layer, and whether the standard controls show. */
  applet?: { state: boolean; panel: boolean; preview: boolean; controls: boolean };
}

export interface RuntimeStats {
  fps: number;
  /** Nodes rendered in the last frame. */
  cooked: number;
  /** CPU milliseconds the last frame took to record. */
  frameMs: number;
  time: number;
  frame: number;
  playing: boolean;
}

interface ExprState {
  source: string;
  fn: CompiledExpr | null;
  /** Ids of the script nodes it reads, in the order the function takes them. */
  refs: string[];
}

interface ScriptState {
  ch: Record<string, ChannelValue>;
  /** What readers get: read-only, and a missing channel is an error that names it. */
  view: object;
  frame: ((clock: ExprScope) => unknown) | null;
  started: boolean;
  timed: { cancel(): void }[];
  /** The current error came from the frame function, so a good frame clears it. */
  frameFailed: boolean;
  /** What a picture node shows, copied into its texture each frame. */
  source: GPUCopyExternalImageSource | null;
  disposers: (() => void)[];
  stateListeners: ((state: unknown) => void)[];
  /** The script is setting its own state right now: it needs no telling. */
  settingState: boolean;
  messageListeners: ((message: unknown) => void)[];
}

interface NodeState {
  id: string;
  type: string;
  def: TopDefinition | null;
  /** Null for a script node. */
  texture: GPUTexture | null;
  /** To read it by. */
  view: GPUTextureView | null;
  /** To render into it: a view that reads one channel as grey cannot be. */
  target: GPUTextureView | null;
  format: GPUTextureFormat;
  globals: GlobalsBuffer | null;
  /** Bumped whenever the texture's content changes. */
  version: number;
  /** Must render next frame. */
  dirty: boolean;
  paramsDirty: boolean;
  /** Input content versions at the last render. */
  seen: (NodeState | null)[];
  seenVersions: number[];
  specs: ParamSpec[];
  inputNames: string[];
  animated: boolean;
  exprs: Map<string, ExprState>;
  /** Resolved values (after expressions), by param. */
  live: Record<string, ParamValue>;
  uniforms: Record<string, number | number[]>;
  buffer: { write(value: never): void; destroy(): void } | null;
  rawBuffer: GPUBuffer | null;
  /** Rebuilt when inputs are rewired or textures replaced. */
  bindGroup: unknown;
  rawBindGroup: GPUBindGroup | null;
  // wgsl
  parsed: ParsedWgsl | null;
  rawPipeline: GPURenderPipeline | null;
  compileToken: number;
  // feedback
  copiedFrom: NodeState | null;
  copiedVersion: number;
  blit: BlitSource | null;
  script: ScriptState | null;
  info: NodeInfo;
}

type GlobalsBuffer = ReturnType<VisualRuntime["makeGlobals"]>;

type Listener<T extends unknown[]> = (...args: T) => void;

function sameUniform(a: number | number[] | undefined, b: number | number[]): boolean {
  if (typeof b === "number") return a === b;
  if (!Array.isArray(a) || a.length !== b.length) return false;
  for (let i = 0; i < b.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

export class VisualRuntime {
  readonly device: GPUDevice;
  readonly root: TgpuRoot;
  readonly blitter: Blitter;
  doc: GraphDoc = emptyDoc();
  /** Bumped on every document change. */
  revision = 0;
  readonly history = new History();
  /** Named live values for expressions: `sig("midi/cc/1")`. Anything may write them. */
  readonly signals = new Map<string, number>();
  readonly stats: RuntimeStats = { fps: 0, cooked: 0, frameMs: 0, time: 0, frame: 0, playing: true };

  /** Operator types by name: the built-in ops, plus the script types the host loads. */
  readonly types = new Map<string, TopDefinition>(Object.entries(OPS));
  /** Script type files that did not load, by type name. */
  typeProblems: Record<string, string> = {};
  /** What a script node's own UI threw, by "<node>:<part>". */
  private uiProblems = new Map<string, string>();
  /** When the file behind each loaded script type was last modified, as the host knows it. */
  typeStamps: Record<string, number> = {};
  private compiling = 0;
  private compileWaiters: (() => void)[] = [];

  private states = new Map<string, NodeState>();
  private order: NodeState[] = [];
  private orderStale = true;
  /** One per texture size in use, as `globals.resolution` is the node's own; by "<width>x<height>". */
  private globals = new Map<string, GlobalsBuffer>();
  /** Every node's size and format, worked out from the document when next asked for. */
  private outputs: Map<string, Output> | null = null;
  private formats: ReadonlySet<PixelFormat>;
  private sampler: GPUSampler;
  private blank: GPUTexture;
  private blankView: GPUTextureView;
  private pipelines = new Map<string, ReturnType<VisualRuntime["makePipeline"]>>();
  private wgslLayouts = new Map<boolean, GPUBindGroupLayout>();
  private externals = new Map<string, { texture: GPUTexture; view: GPUTextureView }>();
  private lastNow: number | null = null;
  private infoChanged = new Set<string>();
  private destroyed = false;

  private appliedListeners = new Set<Listener<[commands: Command[], origin: string | undefined]>>();
  private resetListeners = new Set<Listener<[]>>();
  private infoListeners = new Set<Listener<[ids: string[]]>>();
  private frameListeners = new Set<Listener<[]>>();
  private typesListeners = new Set<Listener<[]>>();

  private readonly scope: ExprScope = {
    t: 0,
    dt: 0,
    frame: 0,
    sig: (name, fallback = 0) => this.signals.get(name) ?? fallback,
  };

  constructor(device: GPUDevice) {
    this.device = device;
    this.root = tgpu.initFromDevice({ device });
    this.blitter = createBlitter(this.root);
    this.formats = new Set(formatsFor(device.features));
    this.sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
    this.blank = device.createTexture({ size: [1, 1], format: NODE_FORMAT, usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
    this.blankView = this.blank.createView();
  }

  // ---------- events ----------

  /** Commands that were applied (by anyone, undo and redo included). */
  onApplied(listener: Listener<[Command[], string | undefined]>): () => void {
    this.appliedListeners.add(listener);
    return () => this.appliedListeners.delete(listener);
  }

  /** The whole document was replaced. */
  onReset(listener: Listener<[]>): () => void {
    this.resetListeners.add(listener);
    return () => this.resetListeners.delete(listener);
  }

  /** `info(id)` changed for these nodes (null now for removed ones). */
  onInfo(listener: Listener<[string[]]>): () => void {
    this.infoListeners.add(listener);
    return () => this.infoListeners.delete(listener);
  }

  /** After each frame's commands were submitted. */
  onFrame(listener: Listener<[]>): () => void {
    this.frameListeners.add(listener);
    return () => this.frameListeners.delete(listener);
  }

  /** The set of operator types changed (a script type file was added, edited or removed). */
  onTypes(listener: Listener<[]>): () => void {
    this.typesListeners.add(listener);
    return () => this.typesListeners.delete(listener);
  }

  // ---------- operator types ----------

  /**
   * Replace the script types (the host calls this at start and whenever a
   * type file changes). Nodes of a type that changed start over with the new
   * code; everything else keeps running.
   */
  setScriptTypes(defs: readonly ScriptTop[], problems: Record<string, string> = {}, stamps: Record<string, number> = {}): void {
    this.typeStamps = stamps;
    const next = new Map<string, ScriptTop>();
    const refused: Record<string, string> = { ...problems };
    for (const def of defs) {
      if (OPS[def.type]) refused[def.type] = `"${def.type}" is a built-in op; name the file something else`;
      else if (SCOPE_NAMES.has(def.type)) refused[def.type] = `"${def.type}" is a name expressions use; name the file something else`;
      else next.set(def.type, def);
    }
    const touched = new Set<string>();
    for (const [type, def] of this.types) {
      if (def.kind !== "script" || next.get(type) === def) continue;
      touched.add(type);
      this.types.delete(type);
    }
    for (const [type, def] of next) {
      if (this.types.get(type) === def) continue;
      touched.add(type);
      this.types.set(type, def);
    }
    this.outputs = null;
    this.typeProblems = refused;
    for (const node of Object.values(this.doc.nodes)) {
      if (!touched.has(node.type)) continue;
      const old = this.states.get(node.id);
      if (old) this.dropState(old);
      this.addState(node);
    }
    this.rewired();
    this.rebindExprs();
    for (const listener of this.typesListeners) listener();
    this.flushInfo();
  }

  describeTypes(): TypeInfo[] {
    return [...this.types.values()].map((def) => ({
      type: def.type,
      kind: def.kind,
      category: def.category,
      summary: def.summary,
      inputs: [...def.inputs],
      params: def.params,
      picture: hasPicture(def),
      ...(def.kind === "script" ? { channels: def.channels, source: def.source, applet: { state: def.state !== undefined, panel: !!def.views.Panel, preview: !!def.views.Preview, controls: def.controls } } : {}),
      ...(def.kind === "wgsl" ? { defaultCode: def.defaultCode } : {}),
    }));
  }

  /** Whether nodes of this type have a texture (script nodes do not). */
  hasPicture(type: string): boolean {
    return hasPicture(this.types.get(type));
  }

  /** The pixel formats nodes of this type can have on this device. */
  formatsOf(type: string): PixelFormat[] {
    return formatsFor(this.device.features, this.types.get(type)?.kind === "script");
  }

  // ---------- document ----------

  /**
   * Apply commands as one undoable step. Values are checked against the ops
   * first; the commands returned are the ones applied (params coerced).
   */
  apply(commands: readonly Command[], options: { gesture?: string; origin?: string } = {}): Command[] {
    const applied: Command[] = [];
    const undo: Command[] = [];
    try {
      // One at a time, so each is checked against the document the ones before it made.
      for (const command of commands) {
        for (const step of this.prepare(command)) {
          undo.unshift(...applyCommand(this.doc, step));
          applied.push(step);
        }
      }
      const loop = this.findLoop();
      if (loop) throw new Error(`that would make a loop (${loop.join(" -> ")}); only a wire into a feedback node may close one`);
    } catch (error) {
      for (const command of undo) applyCommand(this.doc, command);
      throw error;
    }
    this.history.record(applied, undo, options.gesture);
    this.committed(applied, options.origin);
    return applied;
  }

  /** Take back what a gesture did so far, leaving nothing to redo: for a batch that failed part way. */
  abandon(gesture: string, origin?: string): boolean {
    const commands = this.history.abandon(this.doc, gesture);
    if (commands) this.committed(commands, origin);
    return commands !== null;
  }

  undo(origin?: string): boolean {
    const commands = this.history.undo(this.doc);
    if (commands) this.committed(commands, origin);
    return commands !== null;
  }

  redo(origin?: string): boolean {
    const commands = this.history.redo(this.doc);
    if (commands) this.committed(commands, origin);
    return commands !== null;
  }

  /** Replace the document (opening a project). History starts over. */
  load(value: unknown): void {
    const doc = normalizeDoc(value);
    this.doc = doc;
    this.outputs = null;
    this.history.clear();
    for (const state of this.states.values()) this.dropState(state);
    this.states.clear();
    for (const node of Object.values(doc.nodes)) this.addState(node);
    this.orderStale = true;
    this.revision += 1;
    for (const listener of this.resetListeners) listener();
    this.flushInfo();
  }

  /** A new node of `type` with default params, ready for an addNode command. */
  newNode(type: string, at: { x: number; y: number }, id?: string, taken?: Set<string>): NodeDoc {
    const def = this.types.get(type);
    if (!def) throw new Error(`unknown op type "${type}" (see ops_list)`);
    return {
      id: id ?? freeId(this.doc, type, taken),
      type,
      x: at.x,
      y: at.y,
      inputs: [],
      params: {},
      exprs: {},
      ...(def.kind === "wgsl" ? { code: def.defaultCode } : {}),
    };
  }

  private kindOf(id: string | null | undefined): TopDefinition["kind"] | undefined {
    const node = id ? this.doc.nodes[id] : undefined;
    return node ? this.types.get(node.type)?.kind : undefined;
  }

  /**
   * Check a command against the op types and the document as it stands, and
   * return what to apply for it: the command itself (params coerced), plus,
   * for a rename, the expressions that named the node rewritten to follow.
   */
  private prepare(command: Command): Command[] {
    switch (command.op) {
      case "addNode": {
        if (!this.types.has(command.node.type)) throw new Error(`unknown op type "${command.node.type}" (see ops_list)`);
        if (SCOPE_NAMES.has(command.node.id)) throw new Error(`a node cannot be called "${command.node.id}": expressions use that name`);
        return [command];
      }
      case "renameNode": {
        const node = this.doc.nodes[command.id];
        if (!node || command.to === command.id) return [command];
        if (SCOPE_NAMES.has(command.to)) throw new Error(`a node cannot be called "${command.to}": expressions use that name`);
        if (this.kindOf(node.id) !== "script") return [command];
        const follow: Command[] = [];
        for (const other of Object.values(this.doc.nodes)) {
          // The ones switched off too, so they still work when switched on again.
          const sources = [...Object.entries(other.exprs).map((entry) => [...entry, false] as const), ...Object.entries(other.exprsOff ?? {}).map((entry) => [...entry, true] as const)];
          for (const [param, source, off] of sources) {
            let renamed = source;
            try {
              renamed = renameFree(source, node.id, command.to);
            } catch {
              // An expression that does not parse reads nothing.
            }
            if (renamed !== source) follow.push({ op: "setExpr", id: other.id, param, expr: renamed, ...(off ? { off } : {}) });
          }
        }
        return [...follow, command];
      }
      case "setParam": {
        if (command.value === null) return [command];
        const node = this.doc.nodes[command.id];
        const def = node ? this.types.get(node.type) : undefined;
        // A node added earlier in the same step has no state yet: its op's list will do.
        const specs = this.states.get(command.id)?.specs ?? (def && def.kind !== "wgsl" ? def.params : undefined);
        const spec = specs?.find((s) => s.name === command.param);
        if (spec) return [{ ...command, value: coerceParam(spec, command.value) }];
        // A wgsl node's params come and go with its code; other ops have a fixed list.
        if (node && def?.kind !== "wgsl") throw new Error(`${node.type} has no param "${command.param}"`);
        return [command];
      }
      case "setExpr": {
        // One being switched off is not run, so it may be broken (it reads a node since deleted, say).
        if (!command.off && command.expr !== null && command.expr.trim() !== "") {
          try {
            this.bindExpr(command.expr);
          } catch (error) {
            throw new Error(`expression: ${(error as Error).message}`);
          }
        }
        return [command];
      }
      case "setInput": {
        const node = this.doc.nodes[command.id];
        const def = node ? this.types.get(node.type) : undefined;
        const limit = !def ? 0 : def.kind === "wgsl" ? MAX_WGSL_INPUTS : def.inputs.length;
        if (node && command.from !== null && command.index >= limit) throw new Error(`${node.id} (${node.type}) has ${limit} input${limit === 1 ? "" : "s"}`);
        if (this.kindOf(command.from) === "script" && !this.hasPicture(this.doc.nodes[command.from!].type)) throw new Error(`${command.from} is a script node with no picture: it has channels. Read one in a param's expression: ${command.from}.<channel>`);
        if (this.kindOf(command.from) === "comment") throw new Error(`${command.from} is a comment: it has no picture`);
        return [command];
      }
      case "setCommon": {
        const node = this.doc.nodes[command.id];
        if (!node) return [command];
        if (!this.hasPicture(node.type)) throw new Error(`${node.id} is a ${this.kindOf(node.id)} node: it has no picture, so no size or format`);
        if (command.value === null) return [command];
        const value = coerceCommon(command.name, command.value);
        if (command.name === "format" && value !== "useinput") {
          const can = this.formatsOf(node.type);
          if (!can.includes(value as PixelFormat)) throw new Error(`${node.id} cannot be ${String(value)} here (it can be: ${can.join(", ")})`);
        }
        return [{ ...command, value }];
      }
      case "setOutput":
        if (command.id && !hasPicture(this.types.get(this.doc.nodes[command.id]?.type ?? "")) && this.doc.nodes[command.id]) throw new Error(`${command.id} is a ${this.kindOf(command.id)} node: it has no picture to show`);
        return [command];
      case "setState": {
        if (this.doc.nodes[command.id] && this.kindOf(command.id) !== "script") throw new Error(`${command.id} is a ${this.kindOf(command.id)} node; only script nodes keep state`);
        try {
          return [{ ...command, state: command.state === undefined ? null : cloneJson(command.state) }];
        } catch {
          throw new Error("state must be JSON (plain objects, arrays, numbers, strings, booleans)");
        }
      }
      case "setBypass":
        if (command.bypass && !this.types.get(this.doc.nodes[command.id]?.type ?? "")?.inputs.length && (this.kindOf(command.id) === "script" || this.kindOf(command.id) === "comment")) throw new Error(`${command.id} is a ${this.kindOf(command.id)} node: there is nothing to pass through`);
        return [command];
      default:
        return [command];
    }
  }

  /**
   * Compile an expression against the document: free names that are script
   * nodes become references to their channels. Throws for source that does
   * not parse, or that names a node with no channels.
   */
  private bindExpr(source: string): { fn: CompiledExpr; refs: string[] } {
    const refs: string[] = [];
    for (const name of analyzeExpr(source).free.keys()) {
      if (SCOPE_NAMES.has(name)) continue;
      const node = this.doc.nodes[name];
      if (!node) continue;
      if (this.kindOf(name) !== "script") throw new Error(`${name} is a ${node.type} node; only script nodes have channels to read`);
      refs.push(name);
    }
    return { fn: compileExpr(source, refs), refs };
  }

  /** Script nodes a node's expressions read, from the document alone. */
  private docRefs(node: NodeDoc): string[] {
    let refs: string[] | null = null;
    for (const source of Object.values(node.exprs)) {
      let names: Iterable<string>;
      try {
        names = analyzeExpr(source).free.keys();
      } catch {
        continue;
      }
      for (const name of names) {
        if (!SCOPE_NAMES.has(name) && this.kindOf(name) === "script" && !(refs ??= []).includes(name)) refs.push(name);
      }
    }
    return refs ?? [];
  }

  /** A cycle of wires and channel reads, if any. A wire into a feedback node does not count: it reads last frame. */
  private findLoop(): string[] | null {
    const done = new Set<string>();
    const path: string[] = [];
    const onPath = new Set<string>();
    const visit = (id: string): string[] | null => {
      if (onPath.has(id)) return [...path.slice(path.indexOf(id)), id];
      if (done.has(id)) return null;
      const node = this.doc.nodes[id];
      if (!node) return null;
      onPath.add(id);
      path.push(id);
      if (this.types.get(node.type)?.kind !== "feedback") {
        for (const from of node.inputs) {
          const found = from ? visit(from) : null;
          if (found) return found;
        }
      }
      for (const from of this.docRefs(node)) {
        const found = visit(from);
        if (found) return found;
      }
      path.pop();
      onPath.delete(id);
      done.add(id);
      return null;
    };
    for (const id of Object.keys(this.doc.nodes)) {
      const found = visit(id);
      if (found) return found.reverse();
    }
    return null;
  }

  private committed(commands: Command[], origin: string | undefined): void {
    this.outputs = null;
    for (const command of commands) this.follow(command);
    // Which names are nodes changed, so what every expression reads may have too.
    if (commands.some((command) => command.op === "addNode" || command.op === "removeNode" || command.op === "renameNode")) this.rebindExprs();
    this.revision += 1;
    for (const listener of this.appliedListeners) listener(commands, origin);
    this.flushInfo();
  }

  /** Bring GPU state in line with one applied command. */
  private follow(command: Command): void {
    switch (command.op) {
      case "addNode":
        this.addState(this.doc.nodes[command.node.id]);
        this.rewired();
        break;
      case "removeNode": {
        const state = this.states.get(command.id);
        if (state) this.dropState(state);
        this.states.delete(command.id);
        this.infoChanged.add(command.id);
        this.rewired();
        break;
      }
      case "renameNode": {
        const state = this.states.get(command.id);
        if (state) {
          this.states.delete(command.id);
          state.id = command.to;
          this.states.set(command.to, state);
          this.infoChanged.add(command.id);
          this.infoChanged.add(command.to);
        }
        this.rewired();
        break;
      }
      case "setInput":
      case "setBypass":
      case "setCommon":
      case "setResolution":
        this.rewired();
        break;
      case "setParam": {
        const state = this.states.get(command.id);
        if (!state) break;
        state.paramsDirty = true;
        // An external node's name param picks its texture.
        if (state.def?.kind === "shader" && state.def.externalParam === command.param) state.bindGroup = null;
        break;
      }
      case "setExpr": {
        const state = this.states.get(command.id);
        if (state) this.readExprs(state);
        break;
      }
      case "setCode": {
        const state = this.states.get(command.id);
        if (state?.def?.kind === "wgsl") this.compileWgsl(state);
        break;
      }
      case "setState": {
        const state = this.states.get(command.id);
        if (state?.script && !state.script.settingState) this.tell(state, state.script, state.script.stateListeners, this.stateOf(state), "in onState");
        break;
      }
      default:
        break;
    }
  }

  private rewired(): void {
    this.orderStale = true;
    this.refit();
    for (const state of this.states.values()) {
      state.bindGroup = null;
      state.rawBindGroup = null;
    }
  }

  // ---------- node state ----------

  private outputOf(id: string): Output {
    this.outputs ??= resolveOutputs(this.doc, (type) => this.types.get(type)?.kind === "feedback", this.formats, this.device.limits.maxTextureDimension2D);
    return this.outputs.get(id) ?? { size: [...this.doc.resolution], format: DEFAULT_FORMAT };
  }

  /** Remake the textures whose size or format is no longer what the document says. */
  private refit(): void {
    for (const state of this.states.values()) {
      // Part way through a step, a node may be renamed in the document and not here yet.
      if (!state.texture || !this.doc.nodes[state.id]) continue;
      const { size, format } = this.outputOf(state.id);
      const reformat = state.info.format !== format;
      if (!reformat && state.texture.width === size[0] && state.texture.height === size[1]) continue;
      state.texture.destroy();
      this.makeTexture(state);
      if (state.def?.kind === "wgsl" && reformat) {
        // A pipeline draws into one format only.
        state.rawPipeline = null;
        this.compileWgsl(state);
      }
      if (state.script) {
        // A picture is drawn at its size: its script starts over at the new one.
        this.stopScript(state.script);
        state.script.started = false;
      }
    }
    const used = new Set([...this.states.values()].map((state) => state.globals));
    for (const [key, globals] of this.globals) {
      if (used.has(globals)) continue;
      globals.buffer.destroy();
      this.globals.delete(key);
    }
  }

  private makeGlobals() {
    const buffer = this.root.createBuffer(Globals).$usage("uniform");
    return { buffer, raw: this.root.unwrap(buffer) };
  }

  private makeTexture(state: NodeState): void {
    const { size, format } = this.outputOf(state.id);
    const { gpu, swizzle } = formatOf(format);
    state.format = gpu;
    const key = size.join("x");
    state.globals = this.globals.get(key) ?? this.makeGlobals();
    this.globals.set(key, state.globals);
    state.info = { ...state.info, size, format };
    this.infoChanged.add(state.id);
    state.texture = this.device.createTexture({
      label: `vn:${state.id}`,
      size,
      format: gpu,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.COPY_DST,
    });
    state.target = state.texture.createView();
    state.view = swizzle ? state.texture.createView({ swizzle }) : state.target;
    state.version += 1;
    state.dirty = true;
    state.blit = null;
    state.copiedFrom = null;
  }

  private addState(node: NodeDoc): void {
    const def = this.types.get(node.type) ?? null;
    const state: NodeState = {
      id: node.id,
      type: node.type,
      def,
      texture: null,
      view: null,
      target: null,
      format: NODE_FORMAT,
      globals: null,
      version: 0,
      dirty: true,
      paramsDirty: true,
      seen: [],
      seenVersions: [],
      specs: def?.params ?? [],
      inputNames: def ? [...def.inputs] : [],
      animated: def?.kind === "shader" ? def.animated : false,
      exprs: new Map(),
      live: {},
      uniforms: {},
      buffer: null,
      rawBuffer: null,
      bindGroup: null,
      rawBindGroup: null,
      parsed: null,
      rawPipeline: null,
      compileToken: 0,
      copiedFrom: null,
      copiedVersion: -1,
      blit: null,
      script: null,
      info: {
        type: node.type,
        kind: def?.kind ?? "unknown",
        inputs: def ? [...def.inputs] : [],
        params: def?.params ?? [],
        animated: def?.kind === "shader" ? def.animated : false,
        error: def ? null : `unknown op type "${node.type}"`,
        diagnostics: [],
        exprErrors: {},
        refs: [],
        channels: def?.kind === "script" ? Object.keys(def.channels) : [],
        ...(def?.kind === "script" && def.source ? { source: def.source } : {}),
        picture: hasPicture(def),
      },
    };
    if (def?.kind === "script") state.script = this.makeScript(state, def);
    if (!def || hasPicture(def)) this.makeTexture(state);
    if (def?.kind === "shader") state.buffer = this.root.createBuffer(def.struct as d.WgslStruct<{ x: d.F32 }>).$usage("uniform") as unknown as NodeState["buffer"];
    this.states.set(node.id, state);
    this.readExprs(state);
    if (def?.kind === "wgsl") this.compileWgsl(state);
    this.infoChanged.add(node.id);
  }

  private dropState(state: NodeState): void {
    state.compileToken += 1;
    state.texture?.destroy();
    state.buffer?.destroy();
    if (state.script) this.stopScript(state.script);
  }

  // ---------- script nodes ----------

  private makeScript(state: NodeState, def: ScriptTop): ScriptState {
    const script: ScriptState = { ch: Object.seal(cloneJson(def.channels)), view: {}, frame: null, started: false, timed: [], frameFailed: false, source: null, disposers: [], stateListeners: [], settingState: false, messageListeners: [] };
    const names = () => Object.keys(script.ch).join(", ") || "none";
    script.view = new Proxy(
      {},
      {
        get: (_target, key) => {
          if (typeof key !== "string") return undefined;
          if (key in script.ch) return script.ch[key];
          throw new Error(`${state.id} has no channel "${key}" (it has: ${names()})`);
        },
        set: () => {
          throw new Error(`${state.id}'s channels are set by its own script`);
        },
        has: (_target, key) => typeof key === "string" && key in script.ch,
        ownKeys: () => Object.keys(script.ch),
        getOwnPropertyDescriptor: (_target, key) => (typeof key === "string" && key in script.ch ? { value: script.ch[key], enumerable: true, configurable: true, writable: false } : undefined),
      },
    );
    return script;
  }

  private setError(state: NodeState, error: string | null): void {
    if (state.info.error === error) return;
    state.info = { ...state.info, error };
    this.infoChanged.add(state.id);
  }

  /** Run a script node's setup. Its params are resolved by now, and so are the nodes it depends on. */
  private startScript(state: NodeState, def: ScriptTop, script: ScriptState): void {
    script.started = true;
    const failed = (where: string) => (error: Error) => {
      if (this.states.get(state.id) !== state || state.script !== script) return;
      script.frameFailed = false;
      this.setError(state, `${where}: ${error?.message ?? String(error)}`);
      this.flushInfo();
    };
    const stateNow = () => this.stateOf(state);
    try {
      const out = (def.setup as (context: unknown) => unknown)({
        ch: script.ch,
        params: state.live,
        clock: this.scope,
        sig: this.scope.sig,
        launch: (block: Parameters<typeof startTimed>[0], options?: Parameters<typeof startTimed>[1]) => {
          const handle = startTimed(block, options, failed("in launch"));
          script.timed.push(handle);
          return handle;
        },
        resolution: this.outputOf(state.id).size,
        picture: (source: GPUCopyExternalImageSource) => {
          if (!def.picture) throw new Error("picture() needs `picture: true` in defineScript");
          script.source = source;
        },
        gpu: {
          root: this.root,
          format: state.format,
          target: () => {
            if (!def.picture) throw new Error("gpu.target() needs `picture: true` in defineScript");
            state.version += 1;
            return state.target!;
          },
          input: (name: string) => {
            const index = def.inputs.indexOf(name);
            if (index < 0) throw new Error(`gpu.input("${name}"): the type's inputs are ${def.inputs.join(", ") || "none"}`);
            const source = this.effective(this.doc.nodes[state.id]?.inputs[index]);
            return source && { view: source.view!, version: source.version };
          },
        },
        get state() {
          return stateNow();
        },
        setState: (next: unknown) => {
          script.settingState = true;
          try {
            this.apply([{ op: "setState", id: state.id, state: next }], { origin: `node:${state.id}` });
          } finally {
            script.settingState = false;
          }
        },
        onState: (listener: (value: unknown) => void) => void script.stateListeners.push(listener),
        onMessage: (listener: (message: unknown) => void) => void script.messageListeners.push(listener),
        onDispose: (cleanup: () => void) => void script.disposers.push(cleanup),
      });
      script.frame = typeof out === "function" ? (out as ScriptState["frame"]) : null;
      const bad = this.badChannel(def, script);
      if (bad) throw new Error(bad);
      this.setError(state, null);
    } catch (error) {
      failed("in setup")(error as Error);
    }
  }

  /** A channel that is no longer what it was declared as, in words, or null. */
  private badChannel(def: ScriptTop, script: ScriptState): string | null {
    for (const name in def.channels) {
      const want = def.channels[name];
      const value = script.ch[name] as unknown;
      if (typeof want === "number") {
        if (typeof value !== "number" || !Number.isFinite(value)) return `channel "${name}" must be a finite number, but is ${JSON.stringify(value) ?? String(value)}${typeof value === "number" ? ` (${value})` : ""}`;
      } else if (!Array.isArray(value) || value.length !== want.length || !value.every((n) => typeof n === "number" && Number.isFinite(n))) {
        return `channel "${name}" must be ${want.length} finite numbers, but is ${JSON.stringify(value) ?? String(value)}`;
      }
    }
    return null;
  }

  private stopScript(script: ScriptState): void {
    for (const handle of script.timed) handle.cancel();
    script.timed.length = 0;
    script.frame = null;
    for (const cleanup of script.disposers.splice(0)) {
      try {
        cleanup();
      } catch {
        // the node is going away; nothing to report it on
      }
    }
    script.stateListeners.length = 0;
    script.messageListeners.length = 0;
    script.source = null;
  }

  /** A script node's saved state: what the document holds, or what its type starts with. */
  private stateOf(state: NodeState): unknown {
    const saved = this.doc.nodes[state.id]?.state;
    return saved !== undefined ? saved : state.def?.kind === "script" ? state.def.state : undefined;
  }

  private tell(state: NodeState, script: ScriptState, listeners: ((value: unknown) => void)[], value: unknown, where: string): void {
    for (const listener of [...listeners]) {
      try {
        listener(value);
      } catch (error) {
        script.frameFailed = false;
        this.setError(state, `${where}: ${(error as Error)?.message ?? String(error)}`);
      }
    }
  }

  /** Hand a script node's running half a message from its UI half (or from anyone). */
  sendToNode(id: string, message: unknown): void {
    const state = this.states.get(id);
    if (!state?.script) throw new Error(this.doc.nodes[id] ? `${id} is not a script node` : `no node "${id}"`);
    this.tell(state, state.script, state.script.messageListeners, message, "in onMessage");
    this.flushInfo();
  }

  /** Copy a picture node's canvas into its texture. */
  private copyPicture(state: NodeState, script: ScriptState): void {
    const source = script.source as (GPUCopyExternalImageSource & { width?: number; height?: number; videoWidth?: number; videoHeight?: number }) | null;
    if (!source || !state.texture) return;
    const width = Math.min(state.texture.width, source.videoWidth ?? source.width ?? 0);
    const height = Math.min(state.texture.height, source.videoHeight ?? source.height ?? 0);
    if (width === 0 || height === 0) return;
    this.device.queue.copyExternalImageToTexture({ source }, { texture: state.texture, premultipliedAlpha: true }, [width, height]);
    state.version += 1;
  }

  private runScript(state: NodeState, def: ScriptTop, script: ScriptState): void {
    if (state.paramsDirty || state.exprs.size > 0) this.updateParams(state);
    if (!script.started) this.startScript(state, def, script);
    if (!script.frame) {
      // No frame function: the picture is drawn elsewhere (on a message, on a timer).
      if (script.source) {
        try {
          this.copyPicture(state, script);
        } catch (error) {
          this.setError(state, `copying the picture: ${(error as Error)?.message ?? String(error)}`);
        }
      }
      return;
    }
    try {
      script.frame(this.scope);
      const bad = this.badChannel(def, script);
      if (bad) throw new Error(bad);
      this.copyPicture(state, script);
      if (script.frameFailed) {
        script.frameFailed = false;
        this.setError(state, null);
      }
    } catch (error) {
      script.frameFailed = true;
      this.setError(state, `each frame: ${(error as Error)?.message ?? String(error)}`);
    }
  }

  // ---------- expressions ----------

  /** Read every node's expressions again: which names are nodes has changed. */
  private rebindExprs(): void {
    for (const state of this.states.values()) {
      const node = this.doc.nodes[state.id];
      if (state.exprs.size > 0 || (node && Object.keys(node.exprs).length > 0)) this.readExprs(state);
    }
    this.orderStale = true;
  }

  private readExprs(state: NodeState): void {
    const node = this.doc.nodes[state.id];
    state.exprs.clear();
    const errors: Record<string, string> = {};
    const refs: string[] = [];
    for (const [param, source] of Object.entries(node?.exprs ?? {})) {
      try {
        const bound = this.bindExpr(source);
        state.exprs.set(param, { source, ...bound });
        for (const id of bound.refs) if (!refs.includes(id)) refs.push(id);
      } catch (error) {
        state.exprs.set(param, { source, fn: null, refs: [] });
        errors[param] = (error as Error).message;
      }
    }
    state.paramsDirty = true;
    this.orderStale = true;
    if (refs.join("|") !== state.info.refs.join("|")) {
      state.info = { ...state.info, refs };
      this.infoChanged.add(state.id);
    }
    this.setExprErrors(state, errors);
  }

  private setExprErrors(state: NodeState, errors: Record<string, string>): void {
    const before = state.info.exprErrors;
    const keys = Object.keys(errors);
    if (keys.length === Object.keys(before).length && keys.every((key) => before[key] === errors[key])) return;
    state.info = { ...state.info, exprErrors: errors };
    this.infoChanged.add(state.id);
  }

  private refArgs: unknown[] = [];
  private channelsOf(refs: readonly string[]): readonly unknown[] {
    if (refs.length === 0) return refs;
    const args = this.refArgs;
    args.length = refs.length;
    for (let i = 0; i < refs.length; i += 1) args[i] = this.states.get(refs[i])?.script?.view;
    return args;
  }

  /** Resolve values (expressions applied) and upload the ones that changed. */
  private updateParams(state: NodeState): void {
    const node = this.doc.nodes[state.id];
    if (!node) return;
    let errors: Record<string, string> | null = null;
    let changed = false;
    for (const spec of state.specs) {
      let value: ParamValue;
      try {
        value = spec.name in node.params ? coerceParam(spec, node.params[spec.name]) : defaultOf(spec);
      } catch {
        value = defaultOf(spec);
      }
      const expr = state.exprs.get(spec.name);
      if (expr?.fn) {
        try {
          value = coerceParam(spec, expr.fn(this.scope, value, this.channelsOf(expr.refs)));
        } catch (error) {
          (errors ??= {})[spec.name] = (error as Error).message;
        }
      } else if (expr) {
        (errors ??= {})[spec.name] = state.info.exprErrors[spec.name] ?? "does not compile";
      }
      state.live[spec.name] = value;
      const uniform = uniformValue(spec, value);
      if (uniform !== null && !sameUniform(state.uniforms[spec.name], uniform)) {
        state.uniforms[spec.name] = uniform;
        changed = true;
      }
    }
    state.paramsDirty = false;
    if (state.exprs.size > 0 || Object.keys(state.info.exprErrors).length > 0) this.setExprErrors(state, errors ?? {});
    if (changed && state.buffer) {
      state.buffer.write(state.uniforms as never);
      state.dirty = true;
    }
  }

  // ---------- wgsl nodes ----------

  private wgslLayout(hasParams: boolean): GPUBindGroupLayout {
    let layout = this.wgslLayouts.get(hasParams);
    if (!layout) {
      const entries: GPUBindGroupLayoutEntry[] = [
        { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
        { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: "filtering" } },
      ];
      for (let i = 0; i < MAX_WGSL_INPUTS; i += 1) entries.push({ binding: 2 + i, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: "float" } });
      if (hasParams) entries.push({ binding: 2 + MAX_WGSL_INPUTS, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } });
      layout = this.device.createBindGroupLayout({ entries });
      this.wgslLayouts.set(hasParams, layout);
    }
    return layout;
  }

  /**
   * Compile a wgsl node's code. The node keeps rendering its last good shader
   * until the new one compiles, so a typo never blanks the output.
   */
  private compileWgsl(state: NodeState): void {
    const source = this.doc.nodes[state.id]?.code ?? "";
    const token = (state.compileToken += 1);
    const parsed = parseWgsl(source);
    const hasParams = parsed.fields.length > 0;
    const { code, lineOffset } = buildWgslModule(source, hasParams);

    const fail = (error: string, diagnostics: NodeInfo["diagnostics"]) => {
      if (token !== state.compileToken) return;
      state.info = { ...state.info, error, diagnostics };
      this.infoChanged.add(state.id);
      this.flushInfo();
    };

    if (parsed.problems.length > 0) {
      fail(parsed.problems[0].message, parsed.problems);
      return;
    }

    this.device.pushErrorScope("validation");
    const module = this.device.createShaderModule({ code });
    const layout = this.wgslLayout(hasParams);
    const pipeline = this.device.createRenderPipelineAsync({
      layout: this.device.createPipelineLayout({ bindGroupLayouts: [layout] }),
      vertex: { module, entryPoint: "vn_vertex" },
      fragment: { module, entryPoint: "vn_fragment", targets: [{ format: state.format }] },
    });
    const scope = this.device.popErrorScope();

    const work = async () => {
      const [info, built, scopeError] = await Promise.all([
        module.getCompilationInfo(),
        pipeline.then(
          (value) => value,
          (error: Error) => error,
        ),
        scope,
      ]);
      if (token !== state.compileToken || this.destroyed) return;
      const diagnostics = info.messages
        .filter((message) => message.type === "error")
        .map((message) => ({ line: Math.max(1, message.lineNum - lineOffset), message: message.message }));
      if (diagnostics.length > 0 || built instanceof Error) {
        const first = diagnostics[0];
        fail(first ? `line ${first.line}: ${first.message}` : ((built as Error).message ?? scopeError?.message ?? "shader did not compile"), diagnostics);
        return;
      }
      // Swap in the new shader and the params it declares.
      state.buffer?.destroy();
      state.buffer = null;
      state.rawBuffer = null;
      if (hasParams) {
        const fields: Record<string, unknown> = {};
        for (const [index, field] of parsed.fields.entries()) fields[field.name] = field.type === "u32" ? d.u32 : schemaOfKind(parsed.params[index].kind);
        const buffer = this.root.createBuffer(d.struct(fields as Record<string, typeof d.f32>)).$usage("uniform");
        state.buffer = buffer as unknown as NodeState["buffer"];
        state.rawBuffer = this.root.unwrap(buffer);
      }
      state.parsed = parsed;
      state.rawPipeline = built;
      state.specs = parsed.params;
      state.inputNames = parsed.inputs;
      state.animated = parsed.animated;
      state.uniforms = {};
      state.paramsDirty = true;
      state.rawBindGroup = null;
      state.dirty = true;
      state.info = { ...state.info, inputs: parsed.inputs, params: parsed.params, animated: parsed.animated, error: null, diagnostics: [] };
      this.infoChanged.add(state.id);
      this.flushInfo();
    };
    this.compiling += 1;
    void (async () => {
      try {
        await work();
      } finally {
        this.compiling -= 1;
        if (this.compiling === 0) for (const done of this.compileWaiters.splice(0)) done();
      }
    })();
  }

  /** Resolves when no wgsl node is still compiling. */
  whenCompiled(): Promise<void> {
    return this.compiling === 0 ? Promise.resolve() : new Promise((resolve) => this.compileWaiters.push(resolve));
  }

  // ---------- rendering ----------

  private makePipeline(def: ShaderTop, format: GPUTextureFormat) {
    return this.root.createRenderPipeline({ vertex: common.fullScreenTriangle, fragment: fragmentShell(def), targets: { format } });
  }

  /** The state whose texture stands for a node: itself, or what a bypassed node passes through. */
  private effective(id: string | null | undefined, depth = 0): NodeState | null {
    if (!id || depth > 64) return null;
    const node = this.doc.nodes[id];
    if (!node) return null;
    if (node.bypass) return this.effective(node.inputs[0], depth + 1);
    const state = this.states.get(id);
    return state?.texture ? state : null;
  }

  private sortNodes(): void {
    const order: NodeState[] = [];
    const done = new Set<string>();
    const visit = (id: string) => {
      if (done.has(id)) return;
      done.add(id);
      const node = this.doc.nodes[id];
      const state = this.states.get(id);
      if (!node || !state) return;
      // A feedback node reads last frame, so it does not wait for its input.
      if (state.def?.kind !== "feedback") for (const from of node.inputs) if (from) visit(from);
      // A channel read needs this frame's value, whatever kind of node reads it.
      for (const from of this.docRefs(node)) visit(from);
      order.push(state);
    };
    for (const id of Object.keys(this.doc.nodes)) visit(id);
    this.order = order;
    this.orderStale = false;
  }

  /**
   * Render one frame. `now` is the host's clock in seconds; the runtime's own
   * time advances by its change while playing.
   */
  frame(now: number): void {
    if (this.destroyed) return;
    const started = typeof performance !== "undefined" ? performance.now() : 0;
    const stats = this.stats;
    const dt = this.lastNow === null ? 0 : Math.min(0.25, Math.max(0, now - this.lastNow));
    if (this.lastNow !== null && now > this.lastNow) stats.fps += (1 / (now - this.lastNow) - stats.fps) * 0.1;
    this.lastNow = now;
    if (stats.playing) {
      stats.time += dt;
      stats.frame += 1;
    }
    const scope = this.scope;
    scope.t = stats.time;
    scope.dt = stats.playing ? dt : 0;
    scope.frame = stats.frame;
    if (this.orderStale) this.sortNodes();

    for (const [key, { buffer }] of this.globals) buffer.write({ resolution: key.split("x").map(Number), time: stats.time, dt: scope.dt, frame: stats.frame } as never);

    let encoder: GPUCommandEncoder | null = null;
    let cooked = 0;
    const feedbacks: NodeState[] = [];

    for (const state of this.order) {
      const node = this.doc.nodes[state.id];
      const def = state.def;
      if (!node || !def || def.kind === "comment") continue;
      if (def.kind === "script") {
        // It submits its own work, so what it reads has to be drawn by then.
        if (encoder && def.inputs.length > 0) {
          this.device.queue.submit([encoder.finish()]);
          encoder = null;
        }
        if (state.script) this.runScript(state, def, state.script);
        continue;
      }
      if (node.bypass) continue;
      if (def.kind === "feedback") {
        feedbacks.push(state);
        continue;
      }
      if (def.kind === "wgsl" && !state.rawPipeline) continue;

      if (state.paramsDirty || state.exprs.size > 0) this.updateParams(state);

      // Inputs: the textures behind each slot, and whether any changed.
      const count = def.kind === "wgsl" ? MAX_WGSL_INPUTS : def.inputs.length;
      let stale = state.dirty || (state.animated && stats.playing);
      for (let i = 0; i < count; i += 1) {
        const source = this.effective(node.inputs[i]);
        if (state.seen[i] !== source || (source !== null && state.seenVersions[i] !== source.version)) stale = true;
        state.seen[i] = source;
        state.seenVersions[i] = source?.version ?? -1;
      }
      if (!stale) continue;

      encoder ??= this.device.createCommandEncoder();
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: state.target!, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] });
      if (def.kind === "shader") {
        if (!state.bindGroup) {
          const entries: Record<string, unknown> = { globals: state.globals!.buffer, params: state.buffer, smp: this.sampler };
          def.inputs.forEach((name, i) => (entries[name] = state.seen[i]?.view ?? this.blankView));
          if (def.externalParam) {
            const name = String(state.live[def.externalParam] ?? "");
            entries[def.externalInput!] = this.externals.get(name)?.view ?? this.blankView;
          }
          state.bindGroup = this.root.createBindGroup(def.layout, entries as never);
        }
        let pipeline = this.pipelines.get(`${def.type} ${state.format}`);
        if (!pipeline) this.pipelines.set(`${def.type} ${state.format}`, (pipeline = this.makePipeline(def, state.format)));
        pipeline.with(state.bindGroup as never).with(pass).draw(3);
      } else if (state.rawPipeline) {
        if (!state.rawBindGroup) {
          const entries: GPUBindGroupEntry[] = [
            { binding: 0, resource: { buffer: state.globals!.raw } },
            { binding: 1, resource: this.sampler },
          ];
          for (let i = 0; i < MAX_WGSL_INPUTS; i += 1) entries.push({ binding: 2 + i, resource: state.seen[i]?.view ?? this.blankView });
          if (state.rawBuffer) entries.push({ binding: 2 + MAX_WGSL_INPUTS, resource: { buffer: state.rawBuffer } });
          state.rawBindGroup = this.device.createBindGroup({ layout: this.wgslLayout(state.rawBuffer !== null), entries });
        }
        pass.setPipeline(state.rawPipeline);
        pass.setBindGroup(0, state.rawBindGroup);
        pass.draw(3);
      }
      pass.end();
      state.version += 1;
      state.dirty = false;
      cooked += 1;
    }

    // Feedback nodes take a copy of their input now, for next frame's readers.
    for (const state of feedbacks) {
      const source = this.effective(this.doc.nodes[state.id]?.inputs[0]);
      if (source === state) continue;
      if (source === state.copiedFrom && (source === null || source.version === state.copiedVersion) && !state.dirty) continue;
      encoder ??= this.device.createCommandEncoder();
      if (source) {
        const from = source.texture!;
        const to = state.texture!;
        if (from.format === to.format && from.width === to.width && from.height === to.height) encoder.copyTextureToTexture({ texture: from }, { texture: to }, [to.width, to.height]);
        else this.blitter.copy(encoder, (source.blit ??= this.blitter.bind(source.view!)), state.target!, state.format);
      } else {
        encoder.beginRenderPass({ colorAttachments: [{ view: state.target!, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] }).end();
      }
      state.copiedFrom = source;
      state.copiedVersion = source?.version ?? -1;
      state.dirty = false;
      state.version += 1;
      cooked += 1;
    }

    if (encoder) this.device.queue.submit([encoder.finish()]);
    stats.cooked = cooked;
    if (started) stats.frameMs = performance.now() - started;
    this.flushInfo();
    for (const listener of this.frameListeners) listener();
  }

  private flushInfo(): void {
    if (this.infoChanged.size === 0) return;
    const ids = [...this.infoChanged];
    this.infoChanged.clear();
    for (const listener of this.infoListeners) listener(ids);
  }

  // ---------- reading results ----------

  info(id: string): NodeInfo | null {
    return this.states.get(id)?.info ?? null;
  }

  /** Current param values after expressions, for monitors. */
  liveParams(id: string): Readonly<Record<string, ParamValue>> | null {
    return this.states.get(id)?.live ?? null;
  }

  /** Resolved values of params that have an expression, by node. */
  exprValues(): Record<string, Record<string, ParamValue>> {
    const out: Record<string, Record<string, ParamValue>> = {};
    for (const state of this.states.values()) {
      if (state.exprs.size === 0) continue;
      const values: Record<string, ParamValue> = {};
      for (const param of state.exprs.keys()) if (param in state.live) values[param] = state.live[param];
      out[state.id] = values;
    }
    return out;
  }

  /** A UI that shows a script type's components reports what they throw here (null: it is fine again), so it reaches `problems`. */
  setUiProblem(node: string, part: string, message: string | null): void {
    if (message === null) this.uiProblems.delete(`${node}:${part}`);
    else this.uiProblems.set(`${node}:${part}`, message);
  }

  /** Everything wrong in the graph now: nodes not running, params whose expression failed, type files that did not load. */
  problems(): Problem[] {
    const out: Problem[] = [];
    for (const [type, message] of Object.entries(this.typeProblems)) out.push({ node: null, where: `type ${type}`, message });
    for (const [key, message] of this.uiProblems) {
      const [node, part] = key.split(":");
      if (this.states.has(node)) out.push({ node, where: `ui ${part}`, message });
    }
    for (const state of this.states.values()) {
      const info = state.info;
      if (info.error) out.push({ node: state.id, where: "node", message: info.error, ...(info.diagnostics.length > 0 ? { diagnostics: info.diagnostics } : {}) });
      const wanted = this.doc.nodes[state.id]?.common?.format;
      if (wanted && wanted !== "useinput" && !this.formatsOf(state.type).includes(wanted)) out.push({ node: state.id, where: "common format", message: `this device has no ${wanted}; the node uses its input's format` });
      for (const [param, message] of Object.entries(info.exprErrors)) out.push({ node: state.id, where: `param ${param}`, message: `expression ${JSON.stringify(state.exprs.get(param)?.source ?? "")}: ${message}` });
    }
    return out;
  }

  /** Every script node's channels, by node. */
  channelValues(): Record<string, Record<string, ChannelValue>> {
    const out: Record<string, Record<string, ChannelValue>> = {};
    for (const state of this.states.values()) if (state.script) out[state.id] = { ...state.script.ch };
    return out;
  }

  allInfo(): Record<string, NodeInfo> {
    const out: Record<string, NodeInfo> = {};
    for (const state of this.states.values()) out[state.id] = state.info;
    return out;
  }

  /** The texture showing a node's result (a bypassed node shows its input), or null. */
  texture(id: string | null): GPUTexture | null {
    return this.effective(id)?.texture ?? null;
  }

  /** A source for `blitter.draw`, plus a number that changes when the picture does. */
  blitSource(id: string | null): { source: BlitSource; version: number; key: GPUTexture } | null {
    const state = this.effective(id);
    if (!state) return null;
    state.blit ??= this.blitter.bind(state.view!);
    return { source: state.blit, version: state.version, key: state.texture! };
  }

  /** Read a node's picture back as 8-bit RGBA, scaled to at most `maxWidth` wide. */
  async capture(id: string, maxWidth = 512): Promise<{ width: number; height: number; rgba: Uint8Array }> {
    const picture = this.blitSource(id);
    if (!picture) throw new Error(this.states.has(id) ? `${id} has no picture to capture` : `no node "${id}"`);
    const { width: fullWidth, height: fullHeight } = this.texture(id)!;
    const width = Math.max(1, Math.min(fullWidth, Math.round(maxWidth)));
    const height = Math.max(1, Math.round((width * fullHeight) / fullWidth));
    const target = this.device.createTexture({ size: [width, height], format: "rgba8unorm", usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
    const bytesPerRow = Math.ceil((width * 4) / 256) * 256;
    const buffer = this.device.createBuffer({ size: bytesPerRow * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const encoder = this.device.createCommandEncoder();
    this.blitter.draw(encoder, picture.source, target.createView(), "rgba8unorm");
    encoder.copyTextureToBuffer({ texture: target }, { buffer, bytesPerRow }, [width, height]);
    this.device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const padded = new Uint8Array(buffer.getMappedRange());
    const rgba = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y += 1) rgba.set(padded.subarray(y * bytesPerRow, y * bytesPerRow + width * 4), y * width * 4);
    buffer.unmap();
    buffer.destroy();
    target.destroy();
    return { width, height, rgba };
  }

  // ---------- host inputs ----------

  setSignal(name: string, value: number): void {
    this.signals.set(name, value);
  }

  /**
   * Give (or with null, take away) a texture that `external` nodes show by
   * name. The host owns the texture and updates its content.
   */
  setExternalTexture(name: string, texture: GPUTexture | null): void {
    if (texture) this.externals.set(name, { texture, view: texture.createView() });
    else this.externals.delete(name);
    for (const state of this.states.values()) {
      if (state.def?.kind === "shader" && state.def.externalParam) state.bindGroup = null;
    }
  }

  /** Names that `external` nodes are asking for. */
  wantedExternals(): Set<string> {
    const names = new Set<string>();
    for (const state of this.states.values()) {
      if (state.def?.kind !== "shader" || !state.def.externalParam) continue;
      const node = this.doc.nodes[state.id];
      const spec = state.specs.find((s) => s.name === (state.def as ShaderTop).externalParam);
      const name = String(node?.params[spec?.name ?? ""] ?? spec?.default ?? "");
      if (name) names.add(name);
    }
    return names;
  }

  setPlaying(playing: boolean): void {
    this.stats.playing = playing;
  }

  /** A copy of the document, as saved in a project file. */
  snapshot(): GraphDoc {
    return cloneJson(this.doc);
  }

  destroy(): void {
    this.destroyed = true;
    for (const state of this.states.values()) this.dropState(state);
    this.states.clear();
    this.blank.destroy();
    for (const { buffer } of this.globals.values()) buffer.destroy();
  }
}
