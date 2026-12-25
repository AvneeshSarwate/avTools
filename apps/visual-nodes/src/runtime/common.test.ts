// Sizes and formats of nodes, worked out from the document alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanCommon, resolveOutputs, type Common } from "./common.ts";
import { emptyDoc, type NodeDoc } from "./doc.ts";

const all = new Set(["rgba8fixed", "rgba16float"]);
function outputs(nodes: Record<string, { type?: string; inputs?: (string | null)[]; common?: Common; bypass?: boolean }>) {
  const doc = emptyDoc();
  for (const [id, node] of Object.entries(nodes)) doc.nodes[id] = { id, type: "noise", x: 0, y: 0, inputs: [], params: {}, exprs: {}, ...node } as NodeDoc;
  return Object.fromEntries([...resolveOutputs(doc, (type) => type === "feedback", all)].map(([id, out]) => [id, `${out.size.join("x")} ${out.format}`]));
}

test("each output resolution", () => {
  const size = (common: Common) => outputs({ a: { common: { outputResolution: "custom", resolution: [400, 200] } }, b: { inputs: ["a"], common } }).b.split(" ")[0];
  assert.equal(size({}), "400x200");
  assert.equal(size({ outputResolution: "quarter" }), "100x50");
  assert.equal(size({ outputResolution: "2x" }), "800x400");
  assert.equal(size({ outputResolution: "fit", resolution: [1000, 1000] }), "1000x500");
  assert.equal(size({ outputResolution: "limit", resolution: [1000, 1000] }), "400x200");
  assert.equal(size({ outputResolution: "limit", resolution: [100, 100] }), "100x50");
  assert.equal(size({ outputResolution: "custom", resolution: [30, 90] }), "30x90");
  assert.equal(outputs({ a: { common: { outputResolution: "8x" } } }).a, "8192x4608 rgba16float", "held to the largest texture");
});

test("format follows the first wired input, and an unsupported one is not used", () => {
  const out = outputs({ a: { common: { format: "rgba8fixed" } }, b: { inputs: [null, "a"] }, c: { inputs: ["b"], common: { format: "rgba32float" } } });
  assert.deepEqual([out.b, out.c], ["1280x720 rgba8fixed", "1280x720 rgba8fixed"]);
});

test("a loop takes its size from outside, whichever input the feedback is on", () => {
  const src = { common: { outputResolution: "half", format: "rgba8fixed" } as Common };
  const want = "320x180 rgba8fixed";
  for (const inputs of [["src", "last"], ["last", "src"]]) {
    const step = { inputs, common: { outputResolution: "half" } as Common };
    const last = { type: "feedback", inputs: ["b"] };
    const b = { inputs: ["step"] };
    for (const nodes of [{ src, step, b, last }, { last, b, step, src }]) {
      const out = outputs(nodes);
      assert.deepEqual([out.step, out.b, out.last], [want, want, want]);
    }
  }
  const alone = outputs({ last: { type: "feedback", inputs: ["step"] }, step: { inputs: ["last"], common: { outputResolution: "half" } } });
  assert.deepEqual([alone.last, alone.step], ["640x360 rgba16float", "640x360 rgba16float"]);
});

test("a bypassed node has the size of what it passes through", () => {
  const out = outputs({ a: { common: { outputResolution: "half" } }, b: { inputs: ["a"], bypass: true, common: { outputResolution: "half" } }, c: { inputs: ["b"] } });
  assert.deepEqual([out.b, out.c], ["640x360 rgba16float", "640x360 rgba16float"]);
});

test("loading drops settings that do not fit", () => {
  assert.deepEqual(cleanCommon({ outputResolution: "half", format: "nope", resolution: [0, 5] }), { outputResolution: "half" });
  assert.equal(cleanCommon({}), undefined);
});
