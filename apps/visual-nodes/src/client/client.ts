// The client side of the runtime's RPC surface: keeps a mirror of the
// document equal to the runtime's by applying the same commands, and calls
// tools. It knows nothing about any UI toolkit; hand it the objects to keep
// up to date (a UI passes reactive ones) and listen for what changed.
import { applyCommands, emptyDoc, type Command, type GraphDoc, type ParamValue } from "../runtime/doc.ts";
import type { ChannelValue } from "../runtime/ops/kit.ts";
import type { NodeInfo, RuntimeStats, TypeInfo } from "../runtime/runtime.ts";
import type { RpcMessage, Transport } from "../runtime/transport.ts";

export interface ClientState {
  ready: boolean;
  doc: GraphDoc;
  info: Record<string, NodeInfo>;
  /** The operator types there are; changes when a script type file does. */
  types: TypeInfo[];
  /** Script type files that did not load, by type. */
  typeProblems: Record<string, string>;
}

export interface MonitorFrame {
  stats: RuntimeStats;
  signals: Record<string, number>;
  /** Resolved values of params driven by expressions, by node. */
  exprs: Record<string, Record<string, ParamValue>>;
  /** Script nodes' channel values, by node. */
  channels: Record<string, Record<string, ChannelValue>>;
  history: { undo: number; redo: number };
}

export function emptyClientState(): ClientState {
  return { ready: false, doc: emptyDoc(), info: {}, types: [], typeProblems: {} };
}

export class RuntimeClient {
  private nextId = 0;
  private waiting = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>();
  private changeListeners = new Set<(commands: Command[] | null) => void>();
  private monitorListeners = new Set<(frame: MonitorFrame) => void>();

  constructor(
    private transport: Transport,
    /** Mutated in place as the runtime's document changes. */
    readonly state: ClientState,
  ) {
    transport.onMessage = (message) => this.receive(message);
  }

  async connect(topics: string[] = ["doc", "info", "monitor"]): Promise<void> {
    const hello = (await this.request("initialize", { subscribe: topics })) as { doc: GraphDoc; info: Record<string, NodeInfo>; types: TypeInfo[] };
    this.state.types = hello.types;
    this.reset(hello.doc, hello.info);
    this.state.ready = true;
  }

  /** Call a tool; resolves with its value, rejects with its message. */
  async call<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    const result = (await this.request("tools/call", { name, arguments: args })) as { structuredContent?: unknown; content?: { text?: string }[]; isError?: boolean };
    if (result.isError) throw new Error(result.content?.[0]?.text ?? `${name} failed`);
    return result.structuredContent as T;
  }

  /** Apply document commands as one undo step (or part of a gesture's step). */
  apply(commands: Command[], gesture?: string): Promise<unknown> {
    return this.call("graph_apply", gesture ? { commands, gesture } : { commands });
  }

  /** After the mirror changed: the commands applied, or null when the document was replaced. */
  onChange(listener: (commands: Command[] | null) => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onMonitor(listener: (frame: MonitorFrame) => void): () => void {
    this.monitorListeners.add(listener);
    return () => this.monitorListeners.delete(listener);
  }

  private request(method: string, params: unknown): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const id = (this.nextId += 1);
      this.waiting.set(id, { resolve, reject });
      this.transport.send({ jsonrpc: "2.0", id, method, params });
    });
  }

  private reset(doc: GraphDoc, info: Record<string, NodeInfo>): void {
    // Copies: over a local transport these are the runtime's own objects.
    this.state.doc = JSON.parse(JSON.stringify(doc)) as GraphDoc;
    this.state.info = { ...info };
    for (const listener of this.changeListeners) listener(null);
  }

  private receive(message: RpcMessage): void {
    if (typeof message.id === "number" && this.waiting.has(message.id)) {
      const entry = this.waiting.get(message.id)!;
      this.waiting.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result);
      return;
    }
    const params = message.params as Record<string, unknown> | undefined;
    switch (message.method) {
      case "notifications/doc/applied": {
        const commands = params!.commands as Command[];
        applyCommands(this.state.doc, commands);
        for (const listener of this.changeListeners) listener(commands);
        break;
      }
      case "notifications/doc/reset":
        this.reset(params!.doc as GraphDoc, params!.info as Record<string, NodeInfo>);
        break;
      case "notifications/nodes/info":
        for (const [id, info] of Object.entries(params!.info as Record<string, NodeInfo | null>)) {
          if (info) this.state.info[id] = info;
          else delete this.state.info[id];
        }
        break;
      case "notifications/types/changed":
        this.state.types = params!.types as TypeInfo[];
        this.state.typeProblems = params!.problems as Record<string, string>;
        break;
      case "notifications/monitor":
        for (const listener of this.monitorListeners) listener(params as unknown as MonitorFrame);
        break;
      default:
        break;
    }
  }
}
