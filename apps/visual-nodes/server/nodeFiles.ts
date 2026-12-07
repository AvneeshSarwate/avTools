// Vite dev-server middleware for the script type files in nodes/:
//   GET /api/nodes          { types: [{ name, path, mtime }] }; with ?check=1,
//                           each also has the type checker's `diagnostics`
//   GET /api/nodes/<name>   { name, path, code, editable }   (a built-in op's
//                           source is served too, read-only)
//   PUT /api/nodes/<name>   body: TypeScript source. Writes nodes/<name>.ts and
//                           answers with the type checker's errors for it.
// Writing the file is what swaps the type into the running graph: Vite sees
// the change and hot-updates the page. The type check is the same one
// `npm run type-check` does, kept warm between calls.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import ts from "typescript";
import type { Plugin } from "vite";

const appDir = fileURLToPath(new URL("../", import.meta.url));
const nodesDir = path.join(appDir, "nodes");
const opsDir = path.join(appDir, "src/runtime/ops");
const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const TYPE_FILE = /^([A-Za-z_][A-Za-z0-9_]*)\.tsx?$/;

/** The file of a type in nodes/: the one there is, or where a new one goes (.tsx when it has JSX). */
function typeFile(name: string, code?: string): string {
  for (const ext of [".ts", ".tsx"]) if (existsSync(path.join(nodesDir, name + ext))) return path.join(nodesDir, name + ext);
  return path.join(nodesDir, name + (code !== undefined && /<\/[A-Za-z.]*>|\/>/.test(code) ? ".tsx" : ".ts"));
}

export interface Diagnostic {
  line: number;
  column: number;
  message: string;
}

let service: ts.LanguageService | null = null;
const roots = new Set<string>();

function languageService(): ts.LanguageService {
  if (service) return service;
  const configPath = path.join(appDir, "tsconfig.json");
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(configPath, ts.sys.readFile).config, ts.sys, appDir);
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => [...roots],
    getScriptVersion: (file) => {
      try {
        return String(statSync(file).mtimeMs);
      } catch {
        return "0";
      }
    },
    getScriptSnapshot: (file) => (existsSync(file) ? ts.ScriptSnapshot.fromString(readFileSync(file, "utf8")) : undefined),
    getCurrentDirectory: () => appDir,
    getCompilationSettings: () => config.options,
    getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  service = ts.createLanguageService(host, ts.createDocumentRegistry());
  return service;
}

/** Syntax and type errors of one file in nodes/. */
export function checkNodeFile(file: string): Diagnostic[] {
  roots.add(file);
  const checker = languageService();
  return [...checker.getSyntacticDiagnostics(file), ...checker.getSemanticDiagnostics(file)].map((diagnostic) => {
    const at = diagnostic.file && diagnostic.start !== undefined ? diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start) : { line: 0, character: 0 };
    return { line: at.line + 1, column: at.character + 1, message: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n") };
  });
}

function readBody(req: NodeJS.ReadableStream): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.setEncoding("utf8");
    req.on("data", (chunk: string) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

/** The TypeScript files under a type's own folder (nodes/<type>/), its helpers. */
function helperFiles(name: string): string[] {
  const dir = path.join(nodesDir, name);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return (readdirSync(dir, { recursive: true }) as string[]).filter((entry) => /\.tsx?$/.test(entry) && !entry.endsWith(".d.ts")).map((entry) => path.join(dir, entry));
}

export function nodeFilesPlugin(): Plugin {
  return {
    name: "visual-nodes-node-files",
    // A type file that was deleted and is written again: Vite still holds the
    // old module, now imported by nothing, and would reload the whole page for
    // it. Mark it changed and let the loader's own hot update pick the file up.
    hotUpdate({ type, file, modules, timestamp }) {
      if (type !== "create" || path.dirname(file) !== nodesDir) return;
      return modules.filter((mod) => {
        if (mod.file !== file || mod.importers.size > 0) return true;
        this.environment.moduleGraph.invalidateModule(mod, new Set(), timestamp, true);
        return false;
      });
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://local");
        if (url.pathname !== "/api/nodes" && !url.pathname.startsWith("/api/nodes/")) return next();
        res.setHeader("content-type", "application/json");
        const answer = (status: number, body: unknown) => {
          res.statusCode = status;
          res.end(JSON.stringify(body));
        };
        try {
          const name = url.pathname.slice("/api/nodes".length).replace(/^\//, "");
          if (name === "") {
            await mkdir(nodesDir, { recursive: true });
            const entries = (await readdir(nodesDir)).filter((entry) => TYPE_FILE.test(entry)).sort();
            const check = url.searchParams.has("check");
            return answer(200, {
              types: entries.map((entry) => {
                const file = path.join(nodesDir, entry);
                const name = entry.replace(TYPE_FILE, "$1");
                const helpers = helperFiles(name);
                // A type is as new as the newest of its file and its helpers.
                const mtime = Math.max(statSync(file).mtimeMs, ...helpers.map((helper) => statSync(helper).mtimeMs));
                const diagnostics = check ? [...checkNodeFile(file).map((item) => ({ ...item, file: `nodes/${entry}` })), ...helpers.flatMap((helper) => checkNodeFile(helper).map((item) => ({ ...item, file: path.relative(appDir, helper) })))] : undefined;
                return { name, path: `nodes/${entry}`, mtime, ...(diagnostics ? { diagnostics } : {}) };
              }),
            });
          }
          if (!NAME.test(name)) return answer(400, { error: "a type name is letters, digits and _, not starting with a digit" });
          if (req.method === "GET") {
            const file = typeFile(name);
            if (existsSync(file)) return answer(200, { name, path: `nodes/${path.basename(file)}`, code: await readFile(file, "utf8"), editable: true });
            const op = path.join(opsDir, `${name}.ts`);
            if (existsSync(op)) return answer(200, { name, path: `src/runtime/ops/${name}.ts`, code: await readFile(op, "utf8"), editable: false });
            return answer(404, { error: `no source file for "${name}"` });
          }
          if (req.method === "PUT") {
            if (existsSync(path.join(opsDir, `${name}.ts`))) return answer(400, { error: `"${name}" is a built-in op; name the script type something else` });
            const code = await readBody(req);
            const file = typeFile(name, code);
            await mkdir(nodesDir, { recursive: true });
            const existed = existsSync(file);
            const changed = !existed || (await readFile(file, "utf8")) !== code;
            if (changed) await writeFile(file, code, "utf8");
            return answer(200, { name, path: `nodes/${path.basename(file)}`, created: !existed, changed, mtime: statSync(file).mtimeMs, diagnostics: checkNodeFile(file) });
          }
          return answer(405, { error: "method not allowed" });
        } catch (error) {
          return answer(500, { error: String(error) });
        }
      });
    },
  };
}
