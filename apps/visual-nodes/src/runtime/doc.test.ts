// The document layer on its own: commands, their inverses, history.
// Run with `npm test` (Node's test runner, no GPU or browser).
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCommands, cloneJson, emptyDoc, freeId, normalizeDoc, type Command, type GraphDoc, type NodeDoc } from "./doc.ts";
import { History } from "./history.ts";

const node = (id: string, type = "noise", inputs: (string | null)[] = []): NodeDoc => ({ id, type, x: 0, y: 0, inputs, params: {}, exprs: {} });

function sample(): GraphDoc {
  const doc = emptyDoc();
  applyCommands(doc, [
    { op: "addNode", node: node("a") },
    { op: "addNode", node: node("b", "blur", ["a"]) },
    { op: "addNode", node: node("c", "composite", ["a", "b"]) },
    { op: "setOutput", id: "c" },
  ]);
  return doc;
}

/** Every command must be exactly undone by what it returns. */
function roundTrip(commands: Command[]): GraphDoc {
  const doc = sample();
  const before = cloneJson(doc);
  const undo = applyCommands(doc, commands);
  const after = cloneJson(doc);
  const redo = applyCommands(doc, undo);
  assert.deepEqual(doc, before, "undo restores the document");
  applyCommands(doc, redo);
  assert.deepEqual(doc, after, "redo of the undo gets back");
  return doc;
}

test("each command inverts", () => {
  roundTrip([{ op: "addNode", node: node("d", "level", ["c"]) }]);
  roundTrip([{ op: "setInput", id: "c", index: 1, from: null }]);
  roundTrip([{ op: "setInput", id: "b", index: 3, from: "a" }]);
  roundTrip([{ op: "setParam", id: "a", param: "scale", value: 4 }]);
  roundTrip([{ op: "setParam", id: "a", param: "tint", value: [1, 0, 0, 1] }, { op: "setParam", id: "a", param: "tint", value: null }]);
  roundTrip([{ op: "setExpr", id: "a", param: "scale", expr: "sin(t)" }]);
  roundTrip([{ op: "setCode", id: "a", code: "fn top() {}" }]);
  roundTrip([{ op: "moveNodes", moves: [{ id: "a", x: 10, y: 20 }, { id: "b", x: -5, y: 7 }] }]);
  roundTrip([{ op: "setBypass", id: "b", bypass: true }]);
  roundTrip([{ op: "setCommon", id: "b", name: "outputResolution", value: "half" }, { op: "setCommon", id: "b", name: "resolution", value: [64, 32] }]);
  roundTrip([{ op: "setCommon", id: "b", name: "format", value: "rgba8fixed" }, { op: "setCommon", id: "b", name: "format", value: null }]);
  roundTrip([{ op: "setOutput", id: null }]);
  roundTrip([{ op: "setResolution", resolution: [640, 360] }]);
});

test("a switched-off expression is kept beside the value", () => {
  const on: Command = { op: "setExpr", id: "a", param: "scale", expr: "sin(t)" };
  const off: Command = { ...on, off: true };
  const kept = roundTrip([{ op: "setParam", id: "a", param: "scale", value: 4 }, on, off]).nodes.a;
  assert.deepEqual([kept.params.scale, kept.exprs, kept.exprsOff], [4, {}, { scale: "sin(t)" }]);
  assert.deepEqual(normalizeDoc({ nodes: { a: kept } }).nodes.a, kept, "it is saved and loaded");
  const back = roundTrip([on, off, on]).nodes.a;
  assert.deepEqual([back.exprs, back.exprsOff], [{ scale: "sin(t)" }, undefined]);
  assert.equal(roundTrip([off, { ...on, expr: null }]).nodes.a.exprsOff, undefined, "clearing deletes it");
  // From off, each way out must undo to off.
  const doc = sample();
  applyCommands(doc, [off]);
  const before = cloneJson(doc);
  for (const next of [on, { ...on, expr: null }]) {
    applyCommands(doc, applyCommands(doc, [next]));
    assert.deepEqual(doc, before);
  }
});

test("removing a node takes its wires and the output flag, and undo brings them back", () => {
  const doc = roundTrip([{ op: "removeNode", id: "a" }]);
  assert.deepEqual(doc.nodes.b.inputs, []);
  assert.deepEqual(doc.nodes.c.inputs, [null, "b"]);
  const gone = roundTrip([{ op: "removeNode", id: "c" }]);
  assert.equal(gone.output, null);
});

test("renaming follows wires and the output, and keeps node order", () => {
  const doc = roundTrip([{ op: "renameNode", id: "a", to: "source" }]);
  assert.deepEqual(Object.keys(doc.nodes), ["source", "b", "c"]);
  assert.deepEqual(doc.nodes.c.inputs, ["source", "b"]);
  const out = roundTrip([{ op: "renameNode", id: "c", to: "final" }]);
  assert.equal(out.output, "final");
});

test("a failing step leaves the document as it was", () => {
  const doc = sample();
  const before = cloneJson(doc);
  assert.throws(() => applyCommands(doc, [{ op: "setParam", id: "a", param: "x", value: 1 }, { op: "removeNode", id: "nope" }]), /no node "nope"/);
  assert.deepEqual(doc, before);
  assert.throws(() => applyCommands(doc, [{ op: "renameNode", id: "a", to: "b" }]), /already exists/);
  assert.throws(() => applyCommands(doc, [{ op: "renameNode", id: "a", to: "1bad" }]), /bad node id/);
});

test("history merges a gesture into one step and drops redo on a new edit", () => {
  const doc = sample();
  const history = new History();
  const run = (commands: Command[], gesture?: string) => history.record(commands, applyCommands(doc, commands), gesture);
  const start = cloneJson(doc);
  for (const value of [1, 2, 3]) run([{ op: "setParam", id: "a", param: "scale", value }], "drag-1");
  assert.deepEqual(history.counts, { undo: 1, redo: 0 });
  run([{ op: "setBypass", id: "b", bypass: true }]);
  assert.deepEqual(history.counts, { undo: 2, redo: 0 });
  history.undo(doc);
  history.undo(doc);
  assert.deepEqual(doc, start, "the whole drag undid at once");
  history.redo(doc);
  assert.equal(doc.nodes.a.params.scale, 3, "redo replays the whole drag");
  run([{ op: "setOutput", id: "a" }]);
  assert.deepEqual(history.counts, { undo: 2, redo: 0 });
  assert.equal(history.undo(doc) !== null && history.undo(doc) !== null && history.undo(doc) === null, true);
});

test("ids and loaded files", () => {
  const doc = sample();
  assert.equal(freeId(doc, "noise"), "noise1");
  assert.equal(freeId(doc, "noise1", new Set(["noise1"])), "noise2");
  const loaded = normalizeDoc({ nodes: { x: { type: "noise", inputs: ["ghost", null] }, y: { type: "blur", inputs: ["x"], bypass: true } }, output: "ghost" });
  assert.deepEqual(loaded.nodes.x.inputs, [], "wires to missing nodes are dropped");
  assert.equal(loaded.nodes.y.bypass, true);
  assert.equal(loaded.output, null);
  assert.throws(() => normalizeDoc({ nope: 1 }), /not a visual-nodes document/);
});
