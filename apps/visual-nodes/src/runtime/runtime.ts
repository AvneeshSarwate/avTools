// The graph runtime: owns the document, its history and every GPU resource,
// and renders the graph. It needs a GPUDevice and nothing else from its
// platform: no DOM, no UI. A host calls `frame()` at its own rate and reads
// textures out; everything else arrives as commands (see rpc.ts).
//
// Rendering. Each node owns one texture of the document's resolution. Nodes
// render in dependency order, and only when something they depend on changed:
// a param value, an input's content, or (for ops that read time) the clock. A
// still graph costs nothing per frame.
import { common, d, tgpu, type TgpuRoot } from "typegpu";
import { createBlitter, type BlitSource, type Blitter } from "./blit.ts";
import { applyCommands, cloneJson, emptyDoc, freeId, normalizeDoc, type Command, type GraphDoc, type NodeDoc, type ParamValue } from "./doc.ts";
import { compileExpr, type CompiledExpr, type ExprScope } from "./expr.ts";
import { History } from "./history.ts";
import { coerceParam, defaultOf, fragmentShell, Globals, schemaOfKind, uniformValue, type ParamSpec, type ShaderTop, type TopDefinition } from "./ops/kit.ts";
import { OPS } from "./ops/registry.ts";
import { buildWgslModule, MAX_WGSL_INPUTS, parseWgsl, type ParsedWgsl } from "./wgslTop.ts";

/** Float, so feedback loops and stacked blends neither clip nor band. */
export const NODE_FORMAT: GPUTextureFormat = "rgba16float";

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
}

interface NodeState {
  id: string;
  type: string;
  def: TopDefinition | null;
  texture: GPUTexture;
  view: GPUTextureView;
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
  info: NodeInfo;
}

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

  private states = new Map<string, NodeState>();
  private order: NodeState[] = [];
  private orderStale = true;
  private globals;
  private rawGlobals: GPUBuffer;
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
    this.globals = this.root.createBuffer(Globals).$usage("uniform");
    this.rawGlobals = this.root.unwrap(this.globals);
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

  // ---------- document ----------

  /**
   * Apply commands as one undoable step. Values are checked against the ops
   * first; the commands returned are the ones applied (params coerced).
   */
  apply(commands: readonly Command[], options: { gesture?: string; origin?: string } = {}): Command[] {
    const checked = commands.map((command) => this.check(command));
    const undo = applyCommands(this.doc, checked);
    const loop = this.findLoop();
    if (loop) {
      applyCommands(this.doc, undo);
      throw new Error(`that would make a loop (${loop.join(" -> ")}); loops must pass through a feedback node`);
    }
    this.history.record(checked, undo, options.gesture);
    this.committed(checked, options.origin);
    return checked;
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
    const def = OPS[type];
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

  private check(command: Command): Command {
    switch (command.op) {
      case "addNode": {
        if (!OPS[command.node.type]) throw new Error(`unknown op type "${command.node.type}" (see ops_list)`);
        return command;
      }
      case "setParam": {
        if (command.value === null) return command;
        const spec = this.states.get(command.id)?.specs.find((s) => s.name === command.param);
        if (spec) return { ...command, value: coerceParam(spec, command.value) };
        const node = this.doc.nodes[command.id];
        // A wgsl node's params come and go with its code; other ops have a fixed list.
        if (node && OPS[node.type]?.kind !== "wgsl") throw new Error(`${node.type} has no param "${command.param}"`);
        return command;
      }
      case "setExpr": {
        if (command.expr !== null && command.expr.trim() !== "") {
          try {
            compileExpr(command.expr);
          } catch (error) {
            throw new Error(`expression: ${(error as Error).message}`);
          }
        }
        return command;
      }
      case "setInput": {
        const node = this.doc.nodes[command.id];
        const def = node ? OPS[node.type] : undefined;
        const limit = !def ? 0 : def.kind === "wgsl" ? MAX_WGSL_INPUTS : def.inputs.length;
        if (node && command.from !== null && command.index >= limit) throw new Error(`${node.id} (${node.type}) has ${limit} input${limit === 1 ? "" : "s"}`);
        return command;
      }
      default:
        return command;
    }
  }

  /** A cycle of wires that does not pass through a feedback node, if any. */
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
      if (OPS[node.type]?.kind !== "feedback") {
        for (const from of node.inputs) {
          const found = from ? visit(from) : null;
          if (found) return found;
        }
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
    for (const command of commands) this.follow(command);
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
        if (state) this.compileWgsl(state);
        break;
      }
      case "setResolution":
        for (const state of this.states.values()) {
          state.texture.destroy();
          this.makeTexture(state);
        }
        this.rewired();
        break;
      default:
        break;
    }
  }

  private rewired(): void {
    this.orderStale = true;
    for (const state of this.states.values()) {
      state.bindGroup = null;
      state.rawBindGroup = null;
    }
  }

  // ---------- node state ----------

  private makeTexture(state: NodeState): void {
    const [width, height] = this.doc.resolution;
    state.texture = this.device.createTexture({
      label: `vn:${state.id}`,
      size: [width, height],
      format: NODE_FORMAT,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.COPY_DST,
    });
    state.view = state.texture.createView();
    state.version += 1;
    state.dirty = true;
    state.blit = null;
    state.copiedFrom = null;
  }

  private addState(node: NodeDoc): void {
    const def = OPS[node.type] ?? null;
    const state: NodeState = {
      id: node.id,
      type: node.type,
      def,
      texture: null as unknown as GPUTexture,
      view: null as unknown as GPUTextureView,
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
      info: {
        type: node.type,
        kind: def?.kind ?? "unknown",
        inputs: def ? [...def.inputs] : [],
        params: def?.params ?? [],
        animated: def?.kind === "shader" ? def.animated : false,
        error: def ? null : `unknown op type "${node.type}"`,
        diagnostics: [],
        exprErrors: {},
      },
    };
    this.makeTexture(state);
    if (def?.kind === "shader") state.buffer = this.root.createBuffer(def.struct as d.WgslStruct<{ x: d.F32 }>).$usage("uniform") as unknown as NodeState["buffer"];
    this.states.set(node.id, state);
    this.readExprs(state);
    if (def?.kind === "wgsl") this.compileWgsl(state);
    this.infoChanged.add(node.id);
  }

  private dropState(state: NodeState): void {
    state.compileToken += 1;
    state.texture.destroy();
    state.buffer?.destroy();
  }

  private readExprs(state: NodeState): void {
    const node = this.doc.nodes[state.id];
    state.exprs.clear();
    const errors: Record<string, string> = {};
    for (const [param, source] of Object.entries(node?.exprs ?? {})) {
      try {
        state.exprs.set(param, { source, fn: compileExpr(source) });
      } catch (error) {
        state.exprs.set(param, { source, fn: null });
        errors[param] = (error as Error).message;
      }
    }
    state.paramsDirty = true;
    this.setExprErrors(state, errors);
  }

  private setExprErrors(state: NodeState, errors: Record<string, string>): void {
    const before = state.info.exprErrors;
    const keys = Object.keys(errors);
    if (keys.length === Object.keys(before).length && keys.every((key) => before[key] === errors[key])) return;
    state.info = { ...state.info, exprErrors: errors };
    this.infoChanged.add(state.id);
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
          value = coerceParam(spec, expr.fn(this.scope, value));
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
      fragment: { module, entryPoint: "vn_fragment", targets: [{ format: NODE_FORMAT }] },
    });
    const scope = this.device.popErrorScope();

    void (async () => {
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
    })();
  }

  // ---------- rendering ----------

  private makePipeline(def: ShaderTop) {
    return this.root.createRenderPipeline({ vertex: common.fullScreenTriangle, fragment: fragmentShell(def), targets: { format: NODE_FORMAT } });
  }

  /** The state whose texture stands for a node: itself, or what a bypassed node passes through. */
  private effective(id: string | null | undefined, depth = 0): NodeState | null {
    if (!id || depth > 64) return null;
    const node = this.doc.nodes[id];
    if (!node) return null;
    if (node.bypass) return this.effective(node.inputs[0], depth + 1);
    return this.states.get(id) ?? null;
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

    const [width, height] = this.doc.resolution;
    this.globals.write({ resolution: [width, height], time: stats.time, dt: scope.dt, frame: stats.frame } as never);

    let encoder: GPUCommandEncoder | null = null;
    let cooked = 0;
    const feedbacks: NodeState[] = [];

    for (const state of this.order) {
      const node = this.doc.nodes[state.id];
      const def = state.def;
      if (!node || !def || node.bypass) continue;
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
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: state.view, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] });
      if (def.kind === "shader") {
        if (!state.bindGroup) {
          const entries: Record<string, unknown> = { globals: this.globals, params: state.buffer, smp: this.sampler };
          def.inputs.forEach((name, i) => (entries[name] = state.seen[i]?.view ?? this.blankView));
          if (def.externalParam) {
            const name = String(state.live[def.externalParam] ?? "");
            entries[def.externalInput!] = this.externals.get(name)?.view ?? this.blankView;
          }
          state.bindGroup = this.root.createBindGroup(def.layout, entries as never);
        }
        let pipeline = this.pipelines.get(def.type);
        if (!pipeline) this.pipelines.set(def.type, (pipeline = this.makePipeline(def)));
        pipeline.with(state.bindGroup as never).with(pass).draw(3);
      } else if (state.rawPipeline) {
        if (!state.rawBindGroup) {
          const entries: GPUBindGroupEntry[] = [
            { binding: 0, resource: { buffer: this.rawGlobals } },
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
        encoder.copyTextureToTexture({ texture: source.texture }, { texture: state.texture }, [width, height]);
      } else {
        encoder.beginRenderPass({ colorAttachments: [{ view: state.view, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] }).end();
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
  blitSource(id: string | null): { source: BlitSource; version: number; key: unknown } | null {
    const state = this.effective(id);
    if (!state) return null;
    state.blit ??= this.blitter.bind(state.view);
    return { source: state.blit, version: state.version, key: state.texture };
  }

  /** Read a node's picture back as 8-bit RGBA, scaled to at most `maxWidth` wide. */
  async capture(id: string, maxWidth = 512): Promise<{ width: number; height: number; rgba: Uint8Array }> {
    const picture = this.blitSource(id);
    if (!picture) throw new Error(`no node "${id}"`);
    const [fullWidth, fullHeight] = this.doc.resolution;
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
    this.globals.destroy();
  }
}
