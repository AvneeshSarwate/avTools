import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeExpr, renameFree } from "./refs.ts";

const free = (source: string) => [...analyzeExpr(source).free.keys()].sort();

test("free identifiers are the names read, not properties, keys or strings", () => {
  assert.deepEqual(free("lfo1.sine * 2"), ["lfo1"]);
  assert.deepEqual(free('a.lfo1 + ({ lfo1: 1 }).lfo1 + "lfo1" + `lfo1`'), ["a"]);
  assert.deepEqual(free("x ? lfo1 : y"), ["lfo1", "x", "y"]);
  assert.deepEqual(free("obj[lfo1.step]"), ["lfo1", "obj"]);
  assert.deepEqual(free("`${lfo1.sine}px`"), ["lfo1"]);
  assert.deepEqual(free("[...beat1.pos, 0]"), ["beat1"]);
  assert.equal(analyzeExpr("lfo1.a + lfo1.b").free.get("lfo1")!.length, 2);
});

test("a name the expression declares is local everywhere in it", () => {
  assert.deepEqual(free("[1, 2].map((x) => x * k)"), ["k"]);
  assert.deepEqual(free("((lfo1) => lfo1.sine)(other)"), ["other"]);
  assert.deepEqual(free("(({ a, b: [c] }, ...rest) => a + c + rest.length + d)(e)"), ["d", "e"]);
  assert.deepEqual(free("(function f(n) { return n ? f(n - 1) : g; })(3)"), ["g"]);
});

test("source that is not one expression is a SyntaxError, the same one each time", () => {
  assert.throws(() => analyzeExpr("sin("), SyntaxError);
  assert.throws(() => analyzeExpr("sin("), SyntaxError);
  assert.throws(() => analyzeExpr("a; b"), SyntaxError);
  assert.throws(() => analyzeExpr(""), SyntaxError);
});

test("renaming rewrites the references and nothing else", () => {
  assert.equal(renameFree('lfo1.sine + lfo1["tri"] + a.lfo1 + "lfo1"', "lfo1", "wobble"), 'wobble.sine + wobble["tri"] + a.lfo1 + "lfo1"');
  assert.equal(renameFree("`${lfo1.ramp} lfo1`", "lfo1", "w"), "`${w.ramp} lfo1`");
  assert.equal(renameFree("({ lfo1 }).lfo1.sine", "lfo1", "w"), "({ lfo1: w }).lfo1.sine");
  assert.equal(renameFree("((lfo1) => lfo1)(2)", "lfo1", "w"), "((lfo1) => lfo1)(2)");
  assert.equal(renameFree("lfo10.sine", "lfo1", "w"), "lfo10.sine");
});
