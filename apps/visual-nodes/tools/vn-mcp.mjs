#!/usr/bin/env node
// MCP server for visual-nodes, over stdio: what an agent's MCP client starts.
//
//   claude mcp add visual-nodes -- node apps/visual-nodes/tools/vn-mcp.mjs
//   (the repo's .mcp.json already does this for Claude Code)
//
// It is a bridge. The tools live in the app, in the browser tab that runs the
// graph (src/runtime/rpc.ts); this forwards `tools/list` and `tools/call` to
// it through the dev server's WebSocket hub and answers the MCP handshake
// itself, so it starts and stays up whether or not the app is running. When
// the app comes up, or its tools change, clients are told to list them again.
//
// VN_URL picks another hub (default ws://localhost:5195/vn-ws).
import { createInterface } from "node:readline";

const url = process.env.VN_URL ?? "ws://localhost:5195/vn-ws";
const NOT_RUNNING = "visual-nodes is not reachable. Start it (cd apps/visual-nodes && npm run dev) and open http://localhost:5195 in a browser with WebGPU: the tab runs the graph.";
const INSTRUCTIONS =
  "visual-nodes: a node graph of GPU texture operators running live in a browser tab. ops_list: the operator types. graph_get: the graph. graph_edit: change it. Script node types are TypeScript files in apps/visual-nodes/nodes/: edit one and call check, or use script_type_write. Every tool that changes something returns `problems`; empty means it works, so do not verify by looking unless asked.";

const log = (...parts) => console.error("[vn-mcp]", ...parts);
const reply = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);

let socket = null;
let ready = false;
let listed = false;
let nextId = 0;
const waiting = new Map();
const openWaiters = new Set();

function connect() {
  socket = new WebSocket(url);
  socket.onopen = () => {
    ready = true;
    // No notifications wanted from the app: this client only calls tools.
    call("initialize", { subscribe: [] }).catch(() => {});
    for (const done of openWaiters) done();
    openWaiters.clear();
    if (listed) reply({ jsonrpc: "2.0", method: "notifications/tools/list_changed" });
  };
  socket.onmessage = (event) => {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return;
    }
    const entry = waiting.get(message.id);
    if (!entry) return;
    waiting.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  };
  socket.onerror = () => {};
  socket.onclose = () => {
    ready = false;
    for (const entry of waiting.values()) entry.reject(new Error("the connection to visual-nodes closed"));
    waiting.clear();
    setTimeout(connect, 1000);
  };
}

function call(method, params) {
  return new Promise((resolve, reject) => {
    const id = `mcp:${(nextId += 1)}`;
    waiting.set(id, { resolve, reject });
    socket.send(JSON.stringify({ jsonrpc: "2.0", id, method, params }));
  });
}

/** Whether the hub is connected, giving it a moment if it is not yet. */
function whenReady(ms) {
  if (ready) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      openWaiters.delete(done);
      resolve(true);
    };
    const timer = setTimeout(() => {
      openWaiters.delete(done);
      resolve(false);
    }, ms);
    openWaiters.add(done);
  });
}

async function handle(message) {
  const { id, method, params } = message;
  const wantsReply = id !== undefined && id !== null;
  const answer = (result) => wantsReply && reply({ jsonrpc: "2.0", id, result });
  const failed = (text) => answer({ content: [{ type: "text", text }], isError: true });
  switch (method) {
    case "initialize":
      return answer({
        protocolVersion: params?.protocolVersion ?? "2025-06-18",
        capabilities: { tools: { listChanged: true } },
        serverInfo: { name: "visual-nodes", version: "0.1.0" },
        instructions: INSTRUCTIONS,
      });
    case "ping":
      return answer({});
    case "tools/list": {
      listed = true;
      if (!(await whenReady(3000))) return answer({ tools: [] });
      try {
        return answer(await call("tools/list", {}));
      } catch (error) {
        log("tools/list:", error.message);
        return answer({ tools: [] });
      }
    }
    case "tools/call": {
      if (!(await whenReady(2000))) return failed(NOT_RUNNING);
      try {
        return answer(await call("tools/call", params));
      } catch (error) {
        return failed(error.message.startsWith("no engine") ? NOT_RUNNING : error.message);
      }
    }
    default:
      if (wantsReply) reply({ jsonrpc: "2.0", id, error: { code: -32601, message: `no method "${method}"` } });
  }
}

connect();
createInterface({ input: process.stdin }).on("line", (line) => {
  if (line.trim() === "") return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } });
  }
  void handle(message);
});
process.stdin.on("end", () => process.exit(0));
