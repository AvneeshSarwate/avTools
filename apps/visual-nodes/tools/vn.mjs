#!/usr/bin/env node
// Drive a running visual-nodes tab from the command line, over the dev
// server's WebSocket hub. For agents and scripts.
//
//   node tools/vn.mjs tools                          list the tools
//   node tools/vn.mjs <tool> ['<json arguments>']    call one, print its result
//   node tools/vn.mjs node_capture '{"node":"blur1"}' --out shot.png
//
// --url ws://host:port/vn-ws picks another server (default localhost:5195).
const args = process.argv.slice(2);
const take = (flag) => {
  const index = args.indexOf(flag);
  return index < 0 ? undefined : args.splice(index, 2)[1];
};
const url = take("--url") ?? process.env.VN_URL ?? "ws://localhost:5195/vn-ws";
const out = take("--out");
const [tool, json] = args;

if (!tool) {
  console.error("usage: vn.mjs tools | vn.mjs <tool> ['<json arguments>'] [--out file.png] [--url ws://...]");
  process.exit(2);
}

const socket = new WebSocket(url);
let nextId = 0;
const waiting = new Map();
const call = (method, params) =>
  new Promise((resolve, reject) => {
    const id = (nextId += 1);
    waiting.set(id, { resolve, reject });
    socket.send(JSON.stringify({ jsonrpc: "2.0", id, method, params }));
  });

socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  const entry = waiting.get(message.id);
  if (!entry) return; // a notification
  waiting.delete(message.id);
  if (message.error) entry.reject(new Error(message.error.message));
  else entry.resolve(message.result);
};
socket.onerror = () => {
  console.error(`cannot reach ${url} (is \`npm run dev\` running in apps/visual-nodes?)`);
  process.exit(1);
};
socket.onopen = async () => {
  try {
    if (tool === "tools") {
      const { tools } = await call("tools/list", {});
      for (const entry of tools) console.log(`${entry.name}\n    ${entry.description}\n    args: ${JSON.stringify(entry.inputSchema.properties)}`);
    } else {
      const result = await call("tools/call", { name: tool, arguments: json ? JSON.parse(json) : {} });
      const image = result.content?.find((part) => part.type === "image");
      if (image && out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, Buffer.from(image.data, "base64"));
      }
      if (result.isError) {
        console.error(result.content?.[0]?.text ?? "error");
        process.exitCode = 1;
      } else {
        console.log(JSON.stringify(result.structuredContent, null, 2));
        if (image) console.log(out ? `(image written to ${out})` : "(an image came back; pass --out file.png to keep it)");
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
  socket.close();
};
