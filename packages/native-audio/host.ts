// The page's side of the native CLAP host (oscClapHost) that the dev server runs (vite.ts).
//
// The page says what the graph should be (`sync`), as often as it likes; the
// host is told only what changed, and the whole of it again when it (re)connects.
import { changes, emptyGraph, type HostGraph } from "./graph.ts";
import { d, decode, encode, i, type OscMessage, s } from "./osc.ts";

/** Null where there is no dev server to run one (a static build). */
declare const __CLAP_HOST__: { path: string } | null;
export const hostPath = (): string | null => (typeof __CLAP_HOST__ === "undefined" ? null : __CLAP_HOST__?.path ?? null);

/** What the dev server says of its host. */
export interface HostProcess {
  state: "building" | "running" | "failed";
  message: string;
}
export type HostState = "off" | "connecting" | "on" | "error";

/** An event as the browser engines take it (PlaitsEvent, SixSinesEvent). */
export interface EngineEvent {
  type: number;
  noteId?: number;
  port?: number;
  channel?: number;
  key?: number;
  paramId?: number;
  expressionId?: number;
  value?: number;
}

const RETRY_MS = 1000;

export class ClapHost {
  state: HostState = "off";
  message = "";
  private socket: WebSocket | null = null;
  private wanted: HostGraph = emptyGraph();
  /** What the host has, or is loading. */
  private sent: HostGraph | null = null;
  private request = 0;
  private waiting = new Map<number, () => void>();
  private statuses: ((status: HostStatus | null) => void)[] = [];
  private meters = new Map<string, (values: Float32Array) => void>();
  private listeners = new Set<() => void>();
  private open = false;
  private attempt = 0;

  constructor(private readonly path: string) {}

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Connects, and stays connected until `disconnect`. Resolves once the graph is loaded; rejects if there is no host. */
  async connect(): Promise<void> {
    if (!this.open) {
      this.open = true;
      this.sent = null;
      this.set("connecting", "");
      void this.dial(++this.attempt);
    }
    await new Promise<void>((resolve, reject) => {
      const look = () => {
        if (this.state === "on") resolve();
        else if (this.state === "error" || this.state === "off") reject(new Error(this.message || "the CLAP host was turned off"));
        else return;
        stop();
      };
      const stop = this.onChange(look);
      look();
    });
  }

  disconnect() {
    if (!this.open) return;
    // Its plugins are let go; the program goes on for the next time.
    this.deliver([{ address: "/graph/set", args: [s(JSON.stringify(emptyGraph())), i(0)] }]);
    this.open = false;
    this.attempt += 1;
    this.socket?.close();
    this.lost();
    this.set("off", "");
  }

  /** The graph as it should be. Resolves when the host has taken it on. */
  sync(graph: HostGraph): Promise<void> {
    this.wanted = graph;
    if (!this.connected || !this.sent) return Promise.resolve();
    const messages = changes(this.sent, graph);
    if (!messages) return this.sendGraph();
    this.sent = graph;
    if (messages.length) this.deliver(messages);
    return Promise.resolve();
  }

  /** Events for a track's instrument, now, as one. */
  send(track: string, events: readonly EngineEvent[]) {
    const messages = events.flatMap((event) => eventMessage(`/track/${track}`, event) ?? []);
    if (messages.length) this.deliver(messages);
  }

  async status(): Promise<HostStatus | null> {
    if (!this.connected) return null;
    return new Promise((resolve) => {
      this.statuses.push(resolve);
      this.deliver([{ address: "/status", args: [] }]);
    });
  }

  /** An effect's meters, by its address (/track/<id>/fx/<id>, /master/fx/<id>), whenever it runs. */
  watchMeters(address: string, listen: (values: Float32Array) => void): () => void {
    this.meters.set(address, listen);
    this.deliver([{ address: `${address}/meters`, args: [i(1)] }]);
    return () => {
      if (this.meters.get(address) !== listen) return;
      this.meters.delete(address);
      this.deliver([{ address: `${address}/meters`, args: [i(0)] }]);
    };
  }

  // ----------------------------------------------------------------

  private get connected() {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  private set(state: HostState, message: string) {
    if (state === this.state && message === this.message) return;
    this.state = state;
    this.message = message;
    for (const listener of [...this.listeners]) listener();
  }

  private deliver(messages: OscMessage[]) {
    if (this.connected) this.socket!.send(encode(messages));
  }

  private sendGraph(): Promise<void> {
    const request = ++this.request;
    this.sent = this.wanted;
    return new Promise((resolve) => {
      this.waiting.set(request, resolve);
      this.deliver([
        { address: "/graph/set", args: [s(JSON.stringify(this.wanted)), i(request)] },
        // An effect made anew is watched anew.
        ...[...this.meters.keys()].map((address) => ({ address: `${address}/meters`, args: [i(1)] })),
      ]);
    });
  }

  private lost() {
    this.socket = null;
    this.sent = null;
    for (const done of this.waiting.values()) done();
    this.waiting.clear();
    for (const answer of this.statuses.splice(0)) answer(null);
  }

  private async dial(attempt: number) {
    const again = () => {
      if (this.open && attempt === this.attempt) window.setTimeout(() => void this.dial(attempt), RETRY_MS);
    };
    const process = await fetch(this.path).then((r) => (r.ok ? (r.json() as Promise<HostProcess>) : null)).catch(() => null);
    if (!this.open || attempt !== this.attempt) return;
    if (process?.state !== "running") {
      if (process?.state === "building") this.set("connecting", process.message);
      else this.set("error", process?.message ?? "the dev server that runs the CLAP host does not answer");
      return again();
    }
    const url = new URL(this.path, location.href);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(url);
    socket.binaryType = "arraybuffer";
    this.socket = socket;
    socket.onopen = () => {
      void this.sendGraph().then(() => {
        if (this.socket === socket) this.set("on", "");
      });
    };
    socket.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => this.receive(data);
    socket.onclose = () => {
      if (this.socket !== socket) return;
      this.lost();
      this.set("connecting", "the CLAP host went away; trying again");
      again();
    };
  }

  private receive(data: ArrayBuffer) {
    const { address, args } = decode(data);
    if (address === "/graph/ready") {
      for (const error of JSON.parse(String(args[1])) as string[]) console.error("[clap-host]", error);
      this.waiting.get(Number(args[0]))?.();
      this.waiting.delete(Number(args[0]));
    } else if (address === "/status") {
      this.statuses.shift()?.(JSON.parse(String(args[0])) as HostStatus);
    } else if (address === "/meters") {
      this.meters.get(String(args[0]))?.(Float32Array.from(args.slice(1) as number[]));
    } else if (address === "/error") {
      console.error("[clap-host]", args[0]);
    }
  }
}

export interface HostStatus {
  tracks: Record<string, { voices: number }>;
  /** Addresses of plugins that stopped working. */
  failed: string[];
  sampleRate: number;
  /** The longest a buffer took to render since the last time this was asked, as a part of the time there was. Above 1 it broke up. */
  load: number;
}

function eventMessage(path: string, event: EngineEvent): OscMessage | null {
  const { type, noteId = -1, key = -1, channel = 0, port = 0, paramId = 0, value = 0 } = event;
  const identity = [i(key), i(channel), i(port)];
  switch (type) {
    case 1: return { address: `${path}/note/on`, args: [i(noteId), i(key), d(value), i(channel), i(port)] };
    case 2: return { address: `${path}/note/off`, args: [i(noteId), i(key), d(value), i(channel), i(port)] };
    case 3: return { address: `${path}/note/expr`, args: [i(noteId), i(event.expressionId ?? 0), d(value), ...identity] };
    case 4: return { address: `${path}/param/set`, args: [i(paramId), d(value)] };
    case 5: return { address: `${path}/param/mod`, args: [i(noteId), i(paramId), d(value), ...identity] };
    case 6: return { address: `${path}/notes/off`, args: [] };
    case 7: return { address: `${path}/midi`, args: [i(paramId & 0xff), i((paramId >> 8) & 0x7f), i((paramId >> 16) & 0x7f)] };
    default: return null;
  }
}
