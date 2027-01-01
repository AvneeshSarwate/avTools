// Sends the touchscreen's fingers and pen to web pages on this computer: runs
// reader.m, and serves touch.js, which a page loads to get them, and a test page.
import { type ChildProcess, execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { Duplex } from "node:stream";
import { fileURLToPath } from "node:url";

export const PORT = 5310;

export interface TouchBridgeOptions {
  /** On 127.0.0.1. Best the same for every app: there is one panel, so they share one bridge. */
  port?: number;
  /** Another program in place of reader.m, to try this without a touchscreen. */
  reader?: string;
}
export interface TouchBridge {
  stop(): void;
}

const file = (name: string) => fileURLToPath(new URL(name, import.meta.url));
const FILES: Record<string, [name: string, type: string]> = { "/": ["test.html", "text/html"], "/touch.js": ["touch.js", "text/javascript"] };

/** Only pages served from this computer: any website can try to connect here. */
function isLocal(origin: string | undefined): origin is string {
  try {
    return ["localhost", "127.0.0.1"].includes(new URL(origin ?? "").hostname);
  } catch {
    return false;
  }
}

const made = (path: string) => {
  try {
    return statSync(path).mtimeMs;
  } catch {
    return 0;
  }
};

/** The path of the compiled reader, compiling it first if reader.m has changed. */
function buildReader(): Promise<string> {
  const program = file(".build/reader");
  if (made(program) > made(file("reader.m"))) return Promise.resolve(program);
  mkdirSync(file(".build"), { recursive: true });
  const frameworks = ["Foundation", "ApplicationServices", "IOKit", "IOUSBHost"].flatMap((name) => ["-framework", name]);
  return new Promise((done, fail) => {
    execFile("clang", ["-fobjc-arc", "-O2", "-Wall", "-o", program, file("reader.m"), ...frameworks], (error, _out, errors) => (error ? fail(new Error(`could not build the reader: ${errors || error.message}`)) : done(program)));
  });
}

/** A text frame of a WebSocket, as a server sends it. */
function frame(text: string): Buffer {
  const body = Buffer.from(text);
  const head = body.length < 126 ? Buffer.from([0x81, body.length]) : Buffer.from([0x81, 126, body.length >> 8, body.length & 255]);
  return Buffer.concat([head, body]);
}

/** Call `onText` with each of a page's messages. They are single words, so a frame is never long or in parts. */
function readFrames(socket: Duplex, onText: (text: string) => void) {
  let rest: Buffer = Buffer.alloc(0);
  socket.on("data", (chunk: Buffer) => {
    rest = Buffer.concat([rest, chunk]);
    while (rest.length >= 6) {
      const length = rest[1] & 127;
      if (length > 125) return socket.destroy();
      if (rest.length < 6 + length) return;
      const kind = rest[0] & 15;
      const mask = rest.subarray(2, 6);
      const text = Buffer.from(rest.subarray(6, 6 + length).map((byte, i) => byte ^ mask[i % 4]));
      rest = rest.subarray(6 + length);
      if (kind === 8) return socket.end();
      if (kind === 1) onText(String(text));
    }
  });
}

export function startTouchBridge({ port = PORT, reader: otherReader }: TouchBridgeOptions = {}): TouchBridge {
  const say = (text: string) => console.log(`[touch-bridge] ${text}`);
  let stopped = false;
  let reader: ChildProcess | null = null;
  let connected = false;

  /** The pages that can be seen, the one last in front at the end: it gets the touches, even while another program is being typed in. */
  const pages = new Set<Duplex>();
  let current: Duplex | null = null;
  const choose = () => {
    const next = [...pages].at(-1) ?? null;
    if (next === current) return;
    if (current?.writable) current.write(frame("null"));
    current = next;
  };

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const { origin } = request.headers;
    const headers = { "cache-control": "no-store", ...(isLocal(origin) ? { "access-control-allow-origin": origin } : {}) };
    if (pathname === "/panel.js") return response.writeHead(200, { ...headers, "content-type": "text/javascript" }).end(`export const connected = ${connected};\n`);
    const [name, type] = FILES[pathname] ?? [];
    if (!name) return response.writeHead(404).end();
    const body = await readFile(file(name));
    response.writeHead(200, { ...headers, "content-type": type }).end(body);
  });

  const sockets = new Set<Duplex>();
  server.on("upgrade", (request, socket: Duplex) => {
    const key = request.headers["sec-websocket-key"];
    if (!key || !isLocal(request.headers.origin)) return socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    const accept = createHash("sha1").update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest("base64");
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    // Each touch as it comes, not gathered into bigger packets.
    (socket as Duplex & { setNoDelay?(on: boolean): void }).setNoDelay?.(true);
    sockets.add(socket);
    const leave = () => {
      pages.delete(socket);
      choose();
    };
    readFrames(socket, (state) => {
      if (state === "hidden") return leave();
      if (state === "front") pages.delete(socket);
      pages.add(socket);
      choose();
    });
    socket.on("error", () => socket.destroy());
    socket.on("close", () => {
      sockets.delete(socket);
      leave();
    });
  });

  const read = async () => {
    const program = otherReader ?? (await buildReader());
    if (stopped) return;
    // It ends with its standard input, so it cannot outlive this process however that ends.
    const running = spawn(program, { stdio: ["pipe", "pipe", "pipe"] });
    reader = running;
    let rest = "";
    running.stdout.on("data", (chunk: Buffer) => {
      const lines = (rest + chunk).split("\n");
      rest = lines.pop() ?? "";
      const touches = lines.map((line) => line.split(" ").map(Number));
      if (touches.length > 0 && current?.writable) current.write(frame(JSON.stringify(touches)));
    });
    running.stderr.on("data", (chunk: Buffer) => {
      for (const line of String(chunk).split("\n").filter(Boolean)) {
        connected = line === "touch panel connected";
        say(line);
      }
    });
    running.on("error", (error) => say(error.message));
    running.on("exit", (code) => {
      connected = false;
      if (!stopped) say(`the reader ended (${code})`);
    });
  };

  // One bridge for all the dev servers: the others wait, and the next takes over when it ends.
  let waiting: ReturnType<typeof setTimeout> | null = null;
  const listen = () => {
    if (!stopped) server.listen(port, "127.0.0.1");
  };
  server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code !== "EADDRINUSE") return say(error.message);
    if (!waiting) say(`port ${port} is in use: sharing the bridge that is running`);
    waiting = setTimeout(listen, 1000);
  });
  server.on("listening", () => {
    say(`test page at http://localhost:${port}`);
    read().catch((error: Error) => say(error.message));
  });
  listen();

  return {
    stop() {
      stopped = true;
      if (waiting) clearTimeout(waiting);
      reader?.stdin?.end();
      for (const socket of sockets) socket.destroy();
      server.close();
      server.closeAllConnections();
    },
  };
}
