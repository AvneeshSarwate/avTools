// A WebSocket relay on the dev server, so programs outside the browser can
// reach the runtime running in a tab.
//
//   ws://localhost:5195/vn-ws?role=engine   the tab that runs the runtime
//   ws://localhost:5195/vn-ws               anyone else (an agent, a script)
//
// A client's JSON-RPC requests go to the engine and the answers come back to
// that client; the engine's notifications go to every client. The hub reads
// only message ids. With no engine connected, requests fail at once with a
// message saying so.
import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import type { Plugin } from "vite";
import { WebSocketServer, type WebSocket } from "ws";

export const HUB_PATH = "/vn-ws";

interface Pending {
  client: WebSocket;
  id: unknown;
}

export function agentHubPlugin(): Plugin {
  return {
    name: "visual-nodes-agent-hub",
    configureServer(server) {
      const wss = new WebSocketServer({ noServer: true });
      const clients = new Set<WebSocket>();
      const pending = new Map<string, Pending>();
      let engine: WebSocket | null = null;
      let counter = 0;

      const send = (socket: WebSocket, message: unknown) => {
        if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(message));
      };

      const failPending = (reason: string) => {
        for (const [key, { client, id }] of pending) {
          send(client, { jsonrpc: "2.0", id, error: { code: -32000, message: reason } });
          pending.delete(key);
        }
      };

      server.httpServer?.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
        const url = new URL(req.url ?? "/", "http://local");
        if (url.pathname !== HUB_PATH) return; // Vite's own HMR socket
        wss.handleUpgrade(req, socket, head, (ws) => {
          if (url.searchParams.get("role") === "engine") {
            // The newest tab is the engine; an older one is told and dropped.
            if (engine && engine !== ws) {
              failPending("the engine was replaced by another tab");
              engine.close(4000, "replaced by a newer engine tab");
            }
            engine = ws;
            ws.on("message", (data) => {
              let message: { id?: unknown };
              try {
                message = JSON.parse(String(data)) as { id?: unknown };
              } catch {
                return;
              }
              if (typeof message.id === "string" && pending.has(message.id)) {
                const { client, id } = pending.get(message.id)!;
                pending.delete(message.id);
                send(client, { ...message, id });
              } else if (message.id === undefined || message.id === null) {
                for (const client of clients) send(client, message);
              }
            });
            ws.on("close", () => {
              if (engine !== ws) return;
              engine = null;
              failPending("the engine tab closed");
            });
            return;
          }
          clients.add(ws);
          ws.on("message", (data) => {
            let message: { id?: unknown; method?: unknown };
            try {
              message = JSON.parse(String(data)) as { id?: unknown; method?: unknown };
            } catch {
              send(ws, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } });
              return;
            }
            const wantsReply = message.id !== undefined && message.id !== null;
            if (!engine || engine.readyState !== engine.OPEN) {
              if (wantsReply) send(ws, { jsonrpc: "2.0", id: message.id, error: { code: -32000, message: "no engine: open the app in a browser with WebGPU (the tab runs the graph)" } });
              return;
            }
            if (!wantsReply) {
              send(engine, message);
              return;
            }
            const key = `hub:${(counter += 1)}`;
            pending.set(key, { client: ws, id: message.id });
            send(engine, { ...message, id: key });
          });
          ws.on("close", () => {
            clients.delete(ws);
            for (const [key, entry] of pending) if (entry.client === ws) pending.delete(key);
          });
        });
      });
    },
  };
}
