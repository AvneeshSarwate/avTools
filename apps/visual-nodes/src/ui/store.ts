// UI state. Three kinds, kept apart on purpose:
//   graph    a reactive mirror of the runtime's document and node info. The
//            client mutates it; components read it with useSnapshot and
//            re-render only for the fields they read.
//   ui       reactive state that belongs to the UI alone (what is open).
//   monitor  the latest monitor frame, a plain object. Things that show
//            per-frame values subscribe with onMonitor and write to the DOM
//            themselves; it never goes through React.
import { proxy, subscribe } from "valtio";
import { emptyClientState, RuntimeClient, type MonitorFrame } from "../client/client.ts";
import type { Engine } from "../host/engine.ts";
import type { Command } from "../runtime/doc.ts";

export const graph = proxy(emptyClientState());

export const ui = proxy({
  /** The add-node palette: where it is on screen and the page point the node goes to. */
  palette: null as null | { screen: { x: number; y: number }; page: { x: number; y: number } },
  viewer: "shown" as "hidden" | "shown",
  playing: true,
  midi: "off" as "off" | "on" | "unavailable",
  /** Last failed action, shown in the top bar until the next one succeeds. */
  error: null as string | null,
});

/** How the side column was left: kept in this browser, not in the project. */
const SIDE_KEY = "vn.side";
function loadSide() {
  const start = { mode: "docked" as "docked" | "floating" | "collapsed", width: 380, float: { x: 80, y: 80, w: 400, h: 620 }, closed: {} as Record<string, boolean> };
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(SIDE_KEY) ?? "null") as Partial<typeof start> | null;
    if (saved && typeof saved === "object") return { ...start, ...saved, float: { ...start.float, ...saved.float }, closed: { ...saved.closed } };
  } catch {
    // unreadable: start over
  }
  return start;
}
export const side = proxy(loadSide());
subscribe(side, () => {
  try {
    globalThis.localStorage?.setItem(SIDE_KEY, JSON.stringify(side));
  } catch {
    // storage is full or off: the layout just is not remembered
  }
});

let engineRef: Engine | null = null;
let clientRef: RuntimeClient | null = null;

export const monitor: { frame: MonitorFrame | null } = { frame: null };
const monitorListeners = new Set<(frame: MonitorFrame) => void>();

export function onMonitor(listener: (frame: MonitorFrame) => void): () => void {
  monitorListeners.add(listener);
  if (monitor.frame) listener(monitor.frame);
  return () => monitorListeners.delete(listener);
}

export async function connectUi(engine: Engine): Promise<RuntimeClient> {
  engineRef = engine;
  const client = new RuntimeClient(engine.uiTransport, graph);
  client.onMonitor((frame) => {
    monitor.frame = frame;
    for (const listener of monitorListeners) listener(frame);
  });
  await client.connect();
  clientRef = client;
  return client;
}

export function client(): RuntimeClient {
  if (!clientRef) throw new Error("not connected yet");
  return clientRef;
}

/** The engine in this page, for what only a local UI can have: live previews. */
export function engine(): Engine | null {
  return engineRef;
}

function report<T>(promise: Promise<T>): Promise<T | undefined> {
  return promise.then(
    (value) => {
      if (ui.error) ui.error = null;
      return value;
    },
    (error: Error) => {
      ui.error = error.message;
      return undefined;
    },
  );
}

/** Apply document commands; a failure shows in the top bar. */
export function send(commands: Command[], gesture?: string): Promise<unknown> {
  return report(client().apply(commands, gesture));
}

/** Call a tool; a failure shows in the top bar and resolves undefined. */
export function call<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T | undefined> {
  return report(client().call<T>(name, args));
}

let gestureCounter = 0;
/** A fresh id for one drag; commands sent with it merge into one undo step. */
export function newGesture(): string {
  return `ui-${(gestureCounter += 1)}`;
}

/** Counts renders per component name in dev, to catch re-render regressions: `__vnRenders` in the console. */
const renders: Record<string, number> = {};
if (import.meta.env?.DEV) (globalThis as Record<string, unknown>).__vnRenders = renders;
export function countRender(name: string): void {
  if (import.meta.env?.DEV) renders[name] = (renders[name] ?? 0) + 1;
}
