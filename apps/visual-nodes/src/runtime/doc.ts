// The graph document and the commands that change it. Plain data and pure
// functions: no GPU, no DOM. The runtime applies commands to its document and
// broadcasts them; a client applies the same commands to its mirror, so both
// stay equal without ever sending the whole document again.
//
// Every command returns the commands that undo it, which is all the history
// needs (see history.ts).

import { cleanCommon, type Common } from "./common.ts";

export type ParamValue = number | boolean | string | number[];

export interface NodeDoc {
  /** Unique readable name ("noise1"); also how wires and agents refer to it. */
  id: string;
  /** Operator type, a key of the op registry ("noise", "wgsl", ...). */
  type: string;
  /** Canvas position. UI layout lives in the document so any UI (or an agent) can place nodes. */
  x: number;
  y: number;
  /** Source node id per input slot; null or missing is unconnected. */
  inputs: (string | null)[];
  /** Param values that differ from the op's defaults. */
  params: Record<string, ParamValue>;
  /** Params driven by an expression instead of their value. */
  exprs: Record<string, string>;
  /** Expressions kept but switched off: the param uses its value. A param is in `exprs` or here, never both. */
  exprsOff?: Record<string, string>;
  /** Shader source of a `wgsl` node. */
  code?: string;
  /** Pass the first input through untouched. */
  bypass?: boolean;
  /** Size and pixel format of its texture, where not the defaults (common.ts). */
  common?: Common;
  /** A script node's own saved data (JSON): whatever its type keeps, such as the strokes of a drawing. */
  state?: unknown;
}

export interface GraphDoc {
  version: 1;
  /** Size of the texture of a node with no input, unless it sets its own (common.ts). */
  resolution: [number, number];
  nodes: Record<string, NodeDoc>;
  /** The node shown in the viewer and handed to the host as the result. */
  output: string | null;
}

export type Command =
  | { op: "addNode"; node: NodeDoc }
  | { op: "removeNode"; id: string }
  | { op: "setInput"; id: string; index: number; from: string | null }
  | { op: "setParam"; id: string; param: string; value: ParamValue | null }
  | { op: "setExpr"; id: string; param: string; expr: string | null; /** Keep it, but let the param use its value. */ off?: boolean }
  | { op: "setCode"; id: string; code: string | null }
  | { op: "setState"; id: string; state: unknown }
  | { op: "moveNodes"; moves: { id: string; x: number; y: number }[] }
  | { op: "setBypass"; id: string; bypass: boolean }
  | { op: "setCommon"; id: string; name: keyof Common; value: Common[keyof Common] | null }
  | { op: "setOutput"; id: string | null }
  | { op: "renameNode"; id: string; to: string }
  | { op: "setResolution"; resolution: [number, number] };

export const ID_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function emptyDoc(): GraphDoc {
  return { version: 1, resolution: [1280, 720], nodes: {}, output: null };
}

export function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function need(doc: GraphDoc, id: string): NodeDoc {
  const node = doc.nodes[id];
  if (!node) throw new Error(`no node "${id}"`);
  return node;
}

/** Input lists never end in an empty slot, so there is one way to write each wiring and undo restores it exactly. */
function trimInputs(node: NodeDoc): void {
  while (node.inputs.length > 0 && node.inputs[node.inputs.length - 1] === null) node.inputs.pop();
}

/** The first free "<base><n>" id. */
export function freeId(doc: GraphDoc, base: string, taken?: Set<string>): string {
  const stem = base.replace(/\d+$/, "") || "node";
  for (let n = 1; ; n += 1) {
    const id = `${stem}${n}`;
    if (!doc.nodes[id] && !taken?.has(id)) return id;
  }
}

/**
 * Apply one command in place and return its inverse (commands to run in
 * order). Throws, leaving the document untouched, when the command does not
 * fit the document.
 */
export function applyCommand(doc: GraphDoc, command: Command): Command[] {
  switch (command.op) {
    case "addNode": {
      const node = command.node;
      if (!ID_PATTERN.test(node.id)) throw new Error(`bad node id "${node.id}"`);
      if (doc.nodes[node.id]) throw new Error(`node "${node.id}" already exists`);
      // Wires to nodes that are not there (yet) are dropped rather than kept dangling.
      const inputs = (node.inputs ?? []).map((from) => (from && doc.nodes[from] ? from : null));
      doc.nodes[node.id] = { ...cloneJson(node), inputs, params: cloneJson(node.params ?? {}), exprs: cloneJson(node.exprs ?? {}) };
      trimInputs(doc.nodes[node.id]);
      return [{ op: "removeNode", id: node.id }];
    }
    case "removeNode": {
      const node = need(doc, command.id);
      const inverse: Command[] = [{ op: "addNode", node: cloneJson(node) }];
      for (const other of Object.values(doc.nodes)) {
        other.inputs.forEach((from, index) => {
          if (from !== node.id || other.id === node.id) return;
          other.inputs[index] = null;
          inverse.push({ op: "setInput", id: other.id, index, from: node.id });
        });
        trimInputs(other);
      }
      // A node wired to itself (through a feedback input) gets that wire back too.
      node.inputs.forEach((from, index) => {
        if (from === node.id) inverse.push({ op: "setInput", id: node.id, index, from: node.id });
      });
      if (doc.output === node.id) {
        doc.output = null;
        inverse.push({ op: "setOutput", id: node.id });
      }
      delete doc.nodes[node.id];
      return inverse;
    }
    case "setInput": {
      const node = need(doc, command.id);
      if (command.from !== null) need(doc, command.from);
      if (!Number.isInteger(command.index) || command.index < 0 || command.index > 15) throw new Error(`bad input index ${command.index}`);
      const before = node.inputs[command.index] ?? null;
      while (node.inputs.length <= command.index) node.inputs.push(null);
      node.inputs[command.index] = command.from;
      trimInputs(node);
      return [{ op: "setInput", id: node.id, index: command.index, from: before }];
    }
    case "setParam": {
      const node = need(doc, command.id);
      const before = command.param in node.params ? cloneJson(node.params[command.param]) : null;
      if (command.value === null) delete node.params[command.param];
      else node.params[command.param] = cloneJson(command.value);
      return [{ op: "setParam", id: node.id, param: command.param, value: before }];
    }
    case "setExpr": {
      const node = need(doc, command.id);
      const { param, expr } = command;
      const wasOff = node.exprsOff?.[param];
      const before = node.exprs[param] ?? wasOff ?? null;
      delete node.exprs[param];
      if (node.exprsOff) {
        delete node.exprsOff[param];
        if (Object.keys(node.exprsOff).length === 0) delete node.exprsOff;
      }
      if (expr !== null && expr.trim() !== "") {
        if (command.off) (node.exprsOff ??= {})[param] = expr;
        else node.exprs[param] = expr;
      }
      return [{ op: "setExpr", id: node.id, param, expr: before, ...(wasOff !== undefined ? { off: true } : {}) }];
    }
    case "setCode": {
      const node = need(doc, command.id);
      const before = node.code ?? null;
      if (command.code === null) delete node.code;
      else node.code = command.code;
      return [{ op: "setCode", id: node.id, code: before }];
    }
    case "setState": {
      const node = need(doc, command.id);
      const before = node.state === undefined ? null : cloneJson(node.state);
      if (command.state === null || command.state === undefined) delete node.state;
      else node.state = cloneJson(command.state);
      return [{ op: "setState", id: node.id, state: before }];
    }
    case "moveNodes": {
      const back = command.moves.map((move) => {
        const node = need(doc, move.id);
        return { id: node.id, x: node.x, y: node.y };
      });
      for (const move of command.moves) {
        const node = doc.nodes[move.id];
        node.x = move.x;
        node.y = move.y;
      }
      return [{ op: "moveNodes", moves: back }];
    }
    case "setBypass": {
      const node = need(doc, command.id);
      const before = node.bypass === true;
      if (command.bypass) node.bypass = true;
      else delete node.bypass;
      return [{ op: "setBypass", id: node.id, bypass: before }];
    }
    case "setCommon": {
      const node = need(doc, command.id);
      const before = cloneJson(node.common?.[command.name] ?? null);
      const next: Record<string, unknown> = { ...node.common };
      if (command.value === null) delete next[command.name];
      else next[command.name] = cloneJson(command.value);
      if (Object.keys(next).length > 0) node.common = next as Common;
      else delete node.common;
      return [{ op: "setCommon", id: node.id, name: command.name, value: before }];
    }
    case "setOutput": {
      if (command.id !== null) need(doc, command.id);
      const before = doc.output;
      doc.output = command.id;
      return [{ op: "setOutput", id: before }];
    }
    case "renameNode": {
      const node = need(doc, command.id);
      if (command.to === node.id) return [];
      if (!ID_PATTERN.test(command.to)) throw new Error(`bad node id "${command.to}" (letters, digits and _; not starting with a digit)`);
      if (doc.nodes[command.to]) throw new Error(`node "${command.to}" already exists`);
      const from = node.id;
      // Rebuild the record so the node keeps its place in iteration order.
      const next: Record<string, NodeDoc> = {};
      for (const [id, other] of Object.entries(doc.nodes)) next[id === from ? command.to : id] = other;
      for (const id of Object.keys(doc.nodes)) delete doc.nodes[id];
      Object.assign(doc.nodes, next);
      node.id = command.to;
      for (const other of Object.values(doc.nodes)) {
        other.inputs.forEach((source, index) => {
          if (source === from) other.inputs[index] = command.to;
        });
      }
      if (doc.output === from) doc.output = command.to;
      return [{ op: "renameNode", id: command.to, to: from }];
    }
    case "setResolution": {
      const [w, h] = command.resolution;
      if (!(Number.isInteger(w) && Number.isInteger(h) && w >= 1 && h >= 1 && w <= 8192 && h <= 8192)) throw new Error("resolution must be whole numbers from 1 to 8192");
      const before = doc.resolution;
      doc.resolution = [w, h];
      return [{ op: "setResolution", resolution: [before[0], before[1]] }];
    }
  }
}

/**
 * Apply commands as one step. If one fails, the ones before it are undone and
 * the error is rethrown. Returns the inverse of the whole step.
 */
export function applyCommands(doc: GraphDoc, commands: readonly Command[]): Command[] {
  const inverse: Command[] = [];
  try {
    for (const command of commands) inverse.unshift(...applyCommand(doc, command));
  } catch (error) {
    for (const command of inverse) applyCommand(doc, command);
    throw error;
  }
  return inverse;
}

/** Check a loaded file and fill in what an older or hand-written one leaves out. */
export function normalizeDoc(value: unknown): GraphDoc {
  const raw = value as Partial<GraphDoc> | null;
  if (!raw || typeof raw !== "object" || typeof raw.nodes !== "object" || raw.nodes === null) throw new Error("not a visual-nodes document");
  const doc = emptyDoc();
  if (Array.isArray(raw.resolution) && raw.resolution.length === 2) doc.resolution = [Math.round(raw.resolution[0]), Math.round(raw.resolution[1])];
  for (const [id, node] of Object.entries(raw.nodes)) {
    if (!ID_PATTERN.test(id) || !node || typeof node.type !== "string") throw new Error(`bad node "${id}"`);
    const common = cleanCommon(node.common);
    doc.nodes[id] = {
      id,
      type: node.type,
      x: Number(node.x) || 0,
      y: Number(node.y) || 0,
      inputs: Array.isArray(node.inputs) ? node.inputs.map((from) => (typeof from === "string" ? from : null)) : [],
      params: cloneJson(node.params ?? {}),
      exprs: cloneJson(node.exprs ?? {}),
      ...(node.exprsOff && Object.keys(node.exprsOff).length > 0 ? { exprsOff: cloneJson(node.exprsOff) } : {}),
      ...(typeof node.code === "string" ? { code: node.code } : {}),
      ...(node.bypass ? { bypass: true } : {}),
      ...(common ? { common } : {}),
      ...(node.state !== undefined && node.state !== null ? { state: cloneJson(node.state) } : {}),
    };
  }
  for (const node of Object.values(doc.nodes)) {
    node.inputs = node.inputs.map((from) => (from && doc.nodes[from] ? from : null));
    trimInputs(node);
  }
  doc.output = typeof raw.output === "string" && doc.nodes[raw.output] ? raw.output : null;
  return doc;
}
