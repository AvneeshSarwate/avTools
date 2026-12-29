// A Vite plugin that runs the native CLAP host (oscClapHost) beside the dev server.
//
// The page reaches it through the dev server: GET <path> says how it is,
// a WebSocket to <path> is its OSC. So a tablet that opens the page over the
// network plays the host too, and the host itself listens on this machine only.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Duplex } from "node:stream";
import type { HostProcess } from "./host.ts";

// The little of Vite this needs: every app has its own Vite, whose types do not mix.
interface ProxyServer {
  on(event: "proxyReqWs", listener: (outgoing: { destroy(): void; setHeader(name: string, value: string): void }, request: IncomingMessage, socket: Duplex) => void): unknown;
}
interface DevServer {
  httpServer: { once(event: "listening" | "close", listener: () => void): unknown } | null;
  middlewares: { use(handler: (request: IncomingMessage, response: ServerResponse, next: () => void) => void): unknown };
}

export interface ClapHostOptions {
  /** On 127.0.0.1; different for every app, so that they can run together. */
  wsPort: number;
  oscPort: number;
}

const DIR = process.env.OSC_CLAP_HOST ?? fileURLToPath(new URL("../../../oscClapHost", import.meta.url));

export function clapHost({ wsPort, oscPort }: ClapHostOptions) {
  let path = "";
  const status: HostProcess = { state: "building", message: "starting" };
  let child: ChildProcess | null = null;
  let closed = false;

  const say = (state: HostProcess["state"], message: string) => {
    Object.assign(status, { state, message });
    if (state === "failed") console.error(`[clap-host] ${message}`);
    else console.log(`[clap-host] ${message}`);
  };

  /** Runs a step of the build; its output is shown only if it fails. */
  const step = (command: string, args: string[]) => new Promise<void>((done, fail) => {
    const running = spawn(command, args, { cwd: DIR, stdio: ["ignore", "pipe", "pipe"] });
    child = running;
    let output = "";
    const keep = (text: Buffer) => (output = (output + text).slice(-4000));
    running.stdout.on("data", keep);
    running.stderr.on("data", keep);
    running.on("error", (error) => fail(new Error(`${command}: ${error.message}`)));
    running.on("exit", (code) => (code === 0 ? done() : fail(new Error(`${command} ${args.join(" ")} failed:\n${output}`))));
  });

  const run = () => {
    const began = Date.now();
    let last = "";
    // It ends with its standard input, so it cannot outlive this process however that ends.
    const running = spawn(`${DIR}/target/release/clap-osc-host`,
      ["--ws-port", String(wsPort), "--osc-port", String(oscPort), "--exit-with-stdin", ...(process.env.CLAP_HOST_ARGS?.split(/\s+/).filter(Boolean) ?? [])],
      { cwd: DIR, stdio: ["pipe", "ignore", "pipe"], env: { ...process.env, RUST_LOG: process.env.RUST_LOG ?? "warn,clap_osc_host=info" } });
    child = running;
    running.stderr.on("data", (text: Buffer) => {
      for (const line of String(text).split("\n").filter(Boolean)) {
        if (line.includes("OSC CLAP Host running")) say("running", `running (OSC on UDP ${oscPort}, WebSocket ${wsPort})`);
        else if (/\b(WARN|ERROR)\b|^Error|panicked/.test(line)) console.error(`[clap-host] ${line}`);
        last = `${last}${line}\n`.slice(-1000);
      }
    });
    running.on("error", (error) => say("failed", error.message));
    running.on("exit", (code) => {
      if (closed) return;
      say("failed", `the host ended (${code}):\n${last}`);
      // Not again and again if it cannot even start.
      if (Date.now() - began > 5000) {
        say("building", "starting it again");
        setTimeout(() => !closed && run(), 500);
      }
    });
  };

  const start = async () => {
    try {
      if (!existsSync(`${DIR}/Cargo.toml`)) throw new Error(`oscClapHost is not at ${DIR} (set OSC_CLAP_HOST)`);
      say("building", "building the host");
      await step("cargo", ["build", "--release"]);
      if (!existsSync(`${DIR}/plugins/out/library.json`)) {
        say("building", "building the plugins (once; about a minute)");
        await step(process.execPath, ["plugins/build.mjs"]);
      }
      if (!closed) run();
    } catch (error) {
      if (!closed) say("failed", error instanceof Error ? error.message : String(error));
    }
  };

  return {
    name: "clap-host",
    config: (config: { base?: string }, { command, isPreview }: { command: string; isPreview?: boolean }) => {
      path = `${(config.base ?? "/").replace(/\/$/, "")}/__clap-host`;
      if (command !== "serve" || isPreview) return { define: { __CLAP_HOST__: "null" } };
      return {
        define: { __CLAP_HOST__: JSON.stringify({ path }) },
        server: {
          proxy: {
            [path]: {
              target: `ws://127.0.0.1:${wsPort}`,
              ws: true,
              configure: (proxy: ProxyServer) => {
                // Only this server's own pages; to the host they are then local.
                proxy.on("proxyReqWs", (outgoing, request, socket) => {
                  const { origin, host } = request.headers;
                  if (origin && new URL(origin).host !== host) {
                    console.error(`[clap-host] refused a page of ${origin}`);
                    outgoing.destroy();
                    socket.destroy();
                    return;
                  }
                  outgoing.setHeader("origin", "http://127.0.0.1");
                });
              },
            },
          },
        },
      };
    },
    configureServer(server: DevServer) {
      closed = false;
      // Before the proxy, which then sees only WebSockets.
      server.middlewares.use((request, response, next) => {
        if (request.url?.split("?")[0] !== path) return next();
        response.setHeader("Content-Type", "application/json");
        response.setHeader("Cache-Control", "no-store");
        response.end(JSON.stringify(status));
      });
      server.httpServer?.once("listening", () => void start());
      server.httpServer?.once("close", () => {
        closed = true;
        child?.kill("SIGINT");
      });
    },
  };
}
