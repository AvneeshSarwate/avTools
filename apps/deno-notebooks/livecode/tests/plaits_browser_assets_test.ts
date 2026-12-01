import { assert, assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { fromFileUrl, join } from "jsr:@std/path@1";
import { buildBrowserHostAssets } from "../browser_host/build_host_assets.ts";

const REPO_ROOT = fromFileUrl(new URL("../../../..", import.meta.url));
const RUNTIME_FILES = [
  "plaits-worklet.js",
  "plaits.js",
  "plaits.wasm",
  "plaits-build.json",
] as const;

Deno.test("browser host publishes the adjacent Plaits runtime", async () => {
  const outDir = await Deno.makeTempDir({ prefix: "plaits-host-assets-" });
  try {
    await buildBrowserHostAssets({ outDir });

    const engineHtml = await Deno.readTextFile(join(outDir, "engine.html"));
    assertStringIncludes(engineHtml, '"@avtools/plaits": "./plaits_node.js"');

    // The public module is bundled under its own name so it cannot clobber
    // the Emscripten glue (`plaits.js`) that the worklet imports.
    const publicBundle = await Deno.readTextFile(join(outDir, "plaits_node.js"));
    assertStringIncludes(publicBundle, 'new URL("./plaits-worklet.js"');
    assertStringIncludes(publicBundle, 'new URL("./plaits.wasm"');

    for (const name of RUNTIME_FILES) {
      const emitted = await Deno.readFile(join(outDir, name));
      const packaged = await Deno.readFile(join(REPO_ROOT, "packages/plaits", name));
      assert(emitted.byteLength > 0, `${name} must not be empty`);
      assertEquals(emitted, packaged, `${name} must be copied byte-for-byte`);
    }
  } finally {
    await Deno.remove(outDir, { recursive: true }).catch(() => {});
  }
});
