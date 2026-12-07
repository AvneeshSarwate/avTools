import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCommands, emptyDoc, type GraphDoc, type NodeDoc } from "./doc.ts";
import { checkLayout, drawLayout, tidyLayout, type LayoutInfo } from "./layout.ts";

const node = (id: string, type: string, x: number, y: number, inputs: (string | null)[] = [], params: NodeDoc["params"] = {}): NodeDoc => ({ id, type, x, y, inputs, params, exprs: {} });

function graph(nodes: NodeDoc[]): GraphDoc {
  const doc = emptyDoc();
  applyCommands(doc, nodes.map((entry) => ({ op: "addNode" as const, node: { ...entry, inputs: [] } })));
  for (const entry of nodes) entry.inputs.forEach((from, index) => from && applyCommands(doc, [{ op: "setInput", id: entry.id, index, from }]));
  return doc;
}

// A feedback loop, a script read by one node, and everything piled at the origin.
const piled = () =>
  graph([
    node("out", "level", 0, 0, ["mix"]),
    node("mix", "composite", 0, 0, ["fade", "gen"]),
    node("fade", "level", 0, 0, ["fb"]),
    node("fb", "feedback", 0, 0, ["mix"]),
    node("gen", "noise", 0, 30),
    node("lfo", "lfo", 0, 60),
    node("memo", "comment", 300, 300, [], { width: 200, height: 80 }),
  ]);
const info: LayoutInfo = {
  out: { kind: "shader", inputs: ["src"], refs: [] },
  mix: { kind: "shader", inputs: ["a", "b"], refs: [] },
  fade: { kind: "shader", inputs: ["src"], refs: [] },
  fb: { kind: "feedback", inputs: ["src"], refs: [] },
  gen: { kind: "shader", inputs: [], refs: ["lfo"] },
  lfo: { kind: "script", inputs: [], refs: [] },
  memo: { kind: "comment", inputs: [], refs: [] },
};

function tidied(): GraphDoc {
  const doc = piled();
  applyCommands(doc, [{ op: "moveNodes", moves: tidyLayout(doc, info) }]);
  return doc;
}

test("tidy puts each node right of what feeds it, by wire or by channel read", () => {
  const { nodes } = tidied();
  for (const [from, to] of [["fb", "fade"], ["fade", "mix"], ["gen", "mix"], ["mix", "out"], ["lfo", "gen"]]) assert.ok(nodes[from].x < nodes[to].x, `${from} left of ${to}`);
  assert.equal(nodes.gen.x, nodes.fade.x, "a source sits one column before what it feeds");
});

test("tidy leaves no overlaps or backward wires, and is stable", () => {
  const doc = tidied();
  assert.deepEqual(checkLayout(doc, info).filter((issue) => issue.kind !== "covered-by-comment"), []);
  assert.deepEqual(tidyLayout(doc, info), [], "a second pass moves nothing");
  assert.deepEqual(tidyLayout(piled(), info), tidyLayout(piled(), info), "same input, same moves");
});

test("the pile is reported before it is tidied", () => {
  const issues = checkLayout(piled(), info);
  assert.ok(issues.some((issue) => issue.kind === "overlap" && issue.nodes.includes("out") && issue.nodes.includes("mix")));
  assert.ok(issues.some((issue) => issue.kind === "backward-wire"));
  assert.ok(!issues.some((issue) => issue.kind === "backward-wire" && issue.nodes[1] === "fb"), "the wire into feedback is meant to run back");
});

test("a comment moves with the node it is nearest; a subset leaves the rest alone", () => {
  const doc = piled();
  applyCommands(doc, [{ op: "moveNodes", moves: [{ id: "out", x: 1000, y: 1000 }, { id: "memo", x: 1000, y: 1160 }] }]);
  const moves = tidyLayout(doc, info);
  const moved = new Map(moves.map((move) => [move.id, move]));
  const out = moved.get("out")!;
  const memo = moved.get("memo")!;
  assert.deepEqual([memo.x - 1000, memo.y - 1160], [out.x - 1000, out.y - 1000]);
  assert.deepEqual(tidyLayout(doc, info, { nodes: ["gen", "lfo"] }).map((move) => move.id).sort(), ["gen", "lfo"]);
});

test("the drawing has a box for every node and a path for every wire and read", () => {
  const doc = tidied();
  const { svg, width, height, bounds } = drawLayout(doc, info, 1000);
  assert.equal(width, 1000);
  assert.ok(height > 0 && bounds.w > 0);
  for (const id of Object.keys(doc.nodes)) assert.ok(svg.includes(`>${id}`), `label for ${id}`);
  assert.equal(svg.match(/<path /g)!.length, 6, "five wires and one read");
  assert.ok(svg.includes("x 0") || svg.includes("x 200"), "grid labels are canvas coordinates");
});
