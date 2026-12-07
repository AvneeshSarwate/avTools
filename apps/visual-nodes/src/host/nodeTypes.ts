// Loads the script node types: every file in nodes/ (the folder beside src/,
// kept apart from the tool itself) is one type, named after the file. In dev,
// saving one of those files swaps the type in the running graph without a
// page reload (Vite hot-updates this module, which hands the runtime the new
// set). A static build bundles them like any other module.
import type { ScriptTop } from "../runtime/ops/kit.ts";
import type { VisualRuntime } from "../runtime/runtime.ts";

const files = import.meta.glob<{ default?: unknown }>(["../../nodes/*.ts", "../../nodes/*.tsx"]);
const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

async function collect(): Promise<{ types: ScriptTop[]; problems: Record<string, string> }> {
  const types: ScriptTop[] = [];
  const problems: Record<string, string> = {};
  await Promise.all(
    Object.entries(files).map(async ([path, load]) => {
      const file = path.slice(path.lastIndexOf("/") + 1);
      const name = file.slice(0, file.lastIndexOf("."));
      const source = `nodes/${file}`;
      if (!NAME.test(name)) {
        problems[name] = `${source}: a type's file name must be letters, digits and _`;
        return;
      }
      try {
        const def = (await load()).default as ScriptTop | undefined;
        if (!def || def.kind !== "script") throw new Error("the default export must be defineScript({...})");
        // The same object while the file is unchanged, so the runtime can tell which types changed.
        types.push(Object.assign(def, { type: name, source }));
      } catch (error) {
        problems[name] = `${source}: ${(error as Error).message}`;
      }
    }),
  );
  types.sort((a, b) => a.type.localeCompare(b.type));
  return { types, problems };
}

/** When each file was last modified, asked before loading them, so a stamp is never newer than the code it stands for. */
async function stamps(): Promise<Record<string, number>> {
  try {
    const listing = (await (await fetch("/api/nodes")).json()) as { types: { name: string; mtime: number }[] };
    return Object.fromEntries(listing.types.map((file) => [file.name, file.mtime]));
  } catch {
    return {}; // no dev server (a static build): the files cannot change
  }
}

export async function installNodeTypes(runtime: VisualRuntime): Promise<void> {
  if (import.meta.hot) import.meta.hot.data.runtime = runtime;
  const seen = await stamps();
  const { types, problems } = await collect();
  runtime.setScriptTypes(types, problems, seen);
}

// Written out in full: Vite finds a module that accepts its own updates by this exact text.
if (import.meta.hot) {
  import.meta.hot.accept();
  // A newer copy of this module, after a file in nodes/ changed: load the set again.
  const runtime = import.meta.hot.data.runtime as VisualRuntime | undefined;
  if (runtime) void installNodeTypes(runtime);
}
