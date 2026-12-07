import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import type { Plugin, WebSocketClient } from "vite";
import type { LiveOperation } from "../src/liveTools";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const result = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value) }] });

export function liveMcp(): Plugin {
  return { name: "plaits-live-mcp", apply: "serve", configureServer(server) {
    const tabs = new Map<string, { path: string; client: WebSocketClient }>();
    const pending = new Map<string, { client: WebSocketClient; finish(value: unknown, error?: string): void }>();
    server.ws.on("plaits:ready", ({ path }, client) => {
      if (typeof path !== "string") return;
      const id = randomUUID();
      tabs.set(id, { path, client });
      client.socket.once("close", () => {
        tabs.delete(id);
        for (const call of pending.values()) {
          if (call.client === client) call.finish(null, "Tab disconnected");
        }
      });
    });
    server.ws.on("plaits:reply", ({id, value, error}, client) => {
      const call = pending.get(id);
      if (call && call.client === client) call.finish(value, error);
    });
    async function invoke(tab: string, op: LiveOperation) {
      const target = tabs.get(tab);
      if (!target) throw new Error("Unknown tab. Call list_tabs for current IDs.");
      const value = await new Promise((resolve, reject) => {
        const id = randomUUID();
        const timer = setTimeout(() => finish(null, "Tab timed out"), 3000);
        function finish(value: unknown, error?: string) {
          clearTimeout(timer);
          pending.delete(id);
          if (error) reject(new Error(error));
          else resolve(value);
        }
        pending.set(id, { client: target.client, finish });
        target.client.send("plaits:call", { id, op });
      });
      return result(value);
    }
    server.middlewares.use("/mcp", async (req, res) => {
      const host = req.headers.host ?? "";
      if (!loopback.has(req.socket.remoteAddress ?? "") || !localHost.test(host) ||
          (req.headers.origin !== undefined && req.headers.origin !== "http://" + host)) {
        res.writeHead(403).end();
        return;
      }
      const mcp = new McpServer({ name: "plaits-preview", version: "1.0.0" });
      const tab = z.string();
      mcp.registerTool("list_tabs", { description: "List connected Plaits Preview tabs and project URLs." },
        async () => result(Array.from(tabs, ([id, {path}]) => ({ id, path }))));
      mcp.registerTool("get_state", { description: "Read project, transport, selection and recent runtime errors.", inputSchema: { tab } },
        ({tab}) => invoke(tab, {kind: "state"}));
      mcp.registerTool("inspect_element", { description: "Query the first DOM element matching a CSS selector.", inputSchema: { tab, selector: z.string() } },
        ({tab, selector}) => invoke(tab, {kind: "inspect", selector}));
      mcp.registerTool("select_cell", { description: "Change the live grid selection (zero-based).", inputSchema: { tab, col: z.number().int().nonnegative(), row: z.number().int().nonnegative() } },
        ({tab, col, row}) => invoke(tab, {kind: "select", col, row}));
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      res.once("close", () => { void mcp.close(); });
      try {
        await mcp.connect(transport);
        await transport.handleRequest(req, res);
      } catch (error) {
        server.config.logger.error(String(error));
        if (!res.headersSent) res.writeHead(500);
        res.end();
      }
    });
  }};
}
