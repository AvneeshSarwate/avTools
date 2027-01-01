// Sends the touchscreen's fingers and pen to web pages on this computer: runs
// reader.m, and serves touch.js, which a page loads to get them, and a test page.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createServer as createSocketServer, type Socket } from "node:net";
import { tmpdir } from "node:os";
import type { Duplex } from "node:stream";
import { fileURLToPath } from "node:url";

export const PORT = 5310;

export interface TouchBridgeOptions {
  /** On 127.0.0.1. Best the same for every app: there is one panel, so they share one bridge. */
  port?: number;
  /** A program in place of reader.m, to try this without a touchscreen: it is given the path of the socket to print to. */
  reader?: string;
}
/** x, y, width, height. */
type Box = [number, number, number, number];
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

const run = (command: string, ...args: string[]) => new Promise<void>((done, fail) => {
  execFile(command, args, (error, _out, errors) => (error ? fail(new Error(`${command}: ${errors || error.message}`)) : done()));
});

const APP = "TouchBridge";
const APP_ID = "com.avtools.touch-bridge";
const INFO = `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>${APP_ID}</string>
  <key>CFBundleName</key><string>${APP}</string>
  <key>CFBundleExecutable</key><string>${APP}</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSUIElement</key><true/>
</dict></plist>
`;

/** The reader as an app, making it first if reader.m has changed. */
async function buildReader(): Promise<string> {
  const app = file(`.build/${APP}.app`);
  if (made(`${app}/Contents/MacOS/${APP}`) > made(file("reader.m"))) return app;
  // Made beside it and then put in its place: another dev server may be doing the same.
  const fresh = file(`.build/${process.pid}-${Date.now()}`);
  const program = `${fresh}/Contents/MacOS/${APP}`;
  mkdirSync(`${fresh}/Contents/MacOS`, { recursive: true });
  try {
    writeFileSync(`${fresh}/Contents/Info.plist`, INFO);
    await run("clang", "-fobjc-arc", "-O2", "-Wall", "-o", program, file("reader.m"), "-framework", "AppKit", "-framework", "IOKit");
    await run("codesign", "--force", "--sign", "-", fresh);
    rmSync(app, { recursive: true, force: true });
    renameSync(fresh, app);
  } finally {
    rmSync(fresh, { recursive: true, force: true });
  }
  // The permission was for the app as it was. Forget it, so that macOS asks again rather than quietly refusing.
  await run("tccutil", "reset", "ListenEvent", APP_ID).catch(() => {});
  return app;
}

/** A text frame of a WebSocket, as a server sends it. */
function frame(text: string): Buffer {
  const body = Buffer.from(text);
  const head = body.length < 126 ? Buffer.from([0x81, body.length]) : Buffer.from([0x81, 126, body.length >> 8, body.length & 255]);
  return Buffer.concat([head, body]);
}

/** Call `onText` with each of a page's messages. They are short, so a frame is never long or in parts. */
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
  let reader: Socket | null = null;
  let connected = false;

  /** Where the window of each page that can be seen is on the screen. */
  const pages = new Map<Duplex, Box>();
  /** The page each finger, and the pen, is on: that of the window that was on top where it came down. */
  const holders = new Map<number, Duplex>();
  const holderFor = (windows: number[]): Duplex | null => {
    for (let i = 0; i + 3 < windows.length; i += 4) {
      for (const [socket, box] of pages) if (box.every((side, k) => Math.abs(side - windows[i + k]) <= 2)) return socket;
    }
    return null;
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
      for (const [finger, holder] of holders) if (holder === socket) holders.delete(finger);
    };
    // "hidden", or where its window is.
    readFrames(socket, (text) => {
      const box = text.split(" ").map(Number);
      if (box.length === 4) pages.set(socket, box as Box);
      else leave();
    });
    socket.on("error", () => socket.destroy());
    socket.on("close", () => {
      sockets.delete(socket);
      leave();
    });
  });

  /** Where the reader prints to. It ends when this closes, so it cannot outlive this process however that ends. */
  const path = `${tmpdir()}/touch-bridge-${process.pid}-${port}.sock`;
  let said = "";
  const fromReader = createSocketServer((socket) => {
    reader = socket;
    let rest = "";
    socket.on("data", (chunk) => {
      const lines = (rest + chunk).split("\n");
      rest = lines.pop() ?? "";
      const touches = new Map<Duplex, number[][]>();
      const give = (holder: Duplex | undefined, touch: number[]) => {
        if (holder) touches.set(holder, [...(touches.get(holder) ?? []), touch]);
      };
      for (const line of lines) {
        if (line.startsWith("@ ")) {
          const [finger, ...windows] = line.slice(2).split(" ").map(Number);
          const before = holders.get(finger);
          const holder = holderFor(windows);
          // The pen went from over one window to another.
          if (before && before !== holder) give(before, [finger, 0, 0, 0, 0]);
          if (holder) holders.set(finger, holder);
          else holders.delete(finger);
        } else if (!line.startsWith("# ")) {
          const touch = line.split(" ").map(Number);
          give(holders.get(touch[0]), touch);
          if (touch[1] === 0) holders.delete(touch[0]);
        } else {
          connected = line === "# touch panel connected";
          if (line !== said) say(line.slice(2));
          said = line;
        }
      }
      for (const [holder, all] of touches) if (holder.writable) holder.write(frame(JSON.stringify(all)));
    });
    socket.on("error", () => {});
    socket.on("close", () => {
      reader = null;
      connected = false;
      // It ends by itself to learn of a permission, and macOS ends it on giving one.
      setTimeout(() => void openReader().catch((error: Error) => say(error.message)), 1000);
    });
  });
  const openReader = async () => {
    if (stopped) return;
    const program = otherReader ?? (await buildReader());
    if (stopped) return;
    // Through `open`, or it would count as part of the terminal.
    if (otherReader) await run(program, path);
    else await run("open", "-n", "-g", program, "--args", path);
  };
  const read = async () => {
    rmSync(path, { force: true });
    fromReader.listen(path);
    await openReader();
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
      reader?.destroy();
      fromReader.close();
      for (const socket of sockets) socket.destroy();
      server.close();
      server.closeAllConnections();
    },
  };
}
