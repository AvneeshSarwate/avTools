// Resolve every TypeGPU op to WGSL and validate it with naga, without a GPU
// or a browser. Also validates the wgsl op's default source. Run with
// `npm run check-shaders`; pass --print to see the WGSL.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { common, tgpu } from "typegpu";
import { fragmentShell } from "../src/runtime/ops/kit.ts";
import { OPS } from "../src/runtime/ops/registry.ts";
import { buildWgslModule, DEFAULT_WGSL, parseWgsl } from "../src/runtime/wgslTop.ts";

const print = process.argv.includes("--print");
const dir = mkdtempSync(path.join(tmpdir(), "vn-shaders-"));
let failed = 0;

function validate(name: string, code: string): void {
  const file = path.join(dir, `${name}.wgsl`);
  writeFileSync(file, code);
  if (print) console.log(`// ---- ${name}\n${code}`);
  try {
    execFileSync("naga", [file], { stdio: "pipe" });
    console.log(`ok    ${name}`);
  } catch (error) {
    failed += 1;
    const out = error as { stderr?: Buffer; message: string };
    console.log(`FAIL  ${name}\n${out.stderr?.toString() || out.message}`);
  }
}

for (const def of Object.values(OPS)) {
  if (def.kind !== "shader") continue;
  try {
    validate(def.type, tgpu.resolve([common.fullScreenTriangle, fragmentShell(def)]));
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${def.type} (did not resolve)\n${(error as Error).message}`);
  }
}
validate("wgsl-default", buildWgslModule(DEFAULT_WGSL, parseWgsl(DEFAULT_WGSL).fields.length > 0).code);

process.exit(failed ? 1 : 0);
