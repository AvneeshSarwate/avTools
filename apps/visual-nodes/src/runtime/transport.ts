// How messages reach the runtime. A transport carries JSON-RPC messages (see
// rpc.ts) both ways and knows nothing about them. The same RPC surface runs
// over all of these: the UI in the same page (a local pair), an agent over a
// WebSocket, or whatever an embedding host has (a native bridge, OSC, stdin).
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export interface RpcMessage {
  jsonrpc: "2.0";
  id?: number | string | null;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export interface Transport {
  send(message: RpcMessage): void;
  /** Set by whoever reads this end. */
  onMessage: ((message: RpcMessage) => void) | null;
  onClose?: (() => void) | null;
  close?(): void;
}

/**
 * Two connected in-memory ends. Messages are delivered in a microtask, as
 * objects (no serialising), so a UI in the runtime's page uses the same
 * protocol as a remote one at no real cost.
 */
export function localTransportPair(): [Transport, Transport] {
  const make = (): Transport => ({ send: () => {}, onMessage: null });
  const a = make();
  const b = make();
  a.send = (message) => queueMicrotask(() => b.onMessage?.(message));
  b.send = (message) => queueMicrotask(() => a.onMessage?.(message));
  return [a, b];
}

interface SocketLike {
  send(data: string): void;
  close(): void;
  readyState: number;
  // Loosely typed so the DOM's WebSocket, Node's and `ws` all fit.
  onmessage: ((event: any) => void) | null;
  onclose: ((event: any) => void) | null;
  onopen: ((event: any) => void) | null;
}

/** A transport over a WebSocket (the standard one, in any platform that has it). Messages sent before it opens wait. */
export function webSocketTransport(socket: SocketLike): Transport {
  const waiting: string[] = [];
  const transport: Transport = {
    onMessage: null,
    onClose: null,
    send(message) {
      const text = JSON.stringify(message);
      if (socket.readyState === 1) socket.send(text);
      else if (socket.readyState === 0) waiting.push(text);
    },
    close: () => socket.close(),
  };
  socket.onopen = () => {
    for (const text of waiting.splice(0)) socket.send(text);
  };
  socket.onmessage = (event: { data: unknown }) => {
    if (typeof event.data !== "string") return;
    let message: RpcMessage;
    try {
      message = JSON.parse(event.data) as RpcMessage;
    } catch {
      return;
    }
    transport.onMessage?.(message);
  };
  socket.onclose = () => transport.onClose?.();
  return transport;
}
