import assert from "node:assert/strict";
import { test } from "node:test";
import { buildWgslModule, parseWgsl } from "./wgslTop.ts";

test("Params fields become specs, with annotations", () => {
  const parsed = parseWgsl(`
struct Params {
  speed: f32,      // @min 0 @max 10 @default 2
  tint: vec4f,     // @color @default 1,0.5,0.2,1
  mode: i32,       // @enum soft,hard,off @default 1
  on: u32,         // @bool @default 1
  offset: vec2f,
  steps: i32,      // @min 1 @max 9
}
fn top(uv: vec2f) -> vec4f { return textureSample(in1, smp, uv) * globals.time; } // in3 in a comment does not count
`);
  assert.deepEqual(parsed.problems, []);
  assert.deepEqual(parsed.inputs, ["in0", "in1"]);
  assert.equal(parsed.animated, true);
  assert.deepEqual(parsed.fields.map((field) => field.type), ["f32", "vec4f", "i32", "u32", "vec2f", "i32"]);
  assert.deepEqual(parsed.params, [
    { name: "speed", kind: "float", default: 2, min: 0, max: 10 },
    { name: "tint", kind: "color", default: [1, 0.5, 0.2, 1] },
    { name: "mode", kind: "enum", options: ["soft", "hard", "off"], default: "hard" },
    { name: "on", kind: "bool", default: true },
    { name: "offset", kind: "vec2", default: [0, 0], min: -1, max: 1 },
    { name: "steps", kind: "int", default: 1, min: 1, max: 9 },
  ]);
});

test("no Params, no inputs, still", () => {
  const parsed = parseWgsl("fn top(uv: vec2f) -> vec4f { return vec4f(uv, 0.0, 1.0); }");
  assert.deepEqual([parsed.params, parsed.inputs, parsed.animated], [[], [], false]);
});

test("a field type that cannot be a param is a problem on its line", () => {
  const parsed = parseWgsl("struct Params {\n  ok: f32,\n  m: mat4x4f,\n}\nfn top(uv: vec2f) -> vec4f { return vec4f(0.0); }");
  assert.equal(parsed.problems.length, 1);
  assert.equal(parsed.problems[0].line, 3);
});

test("the module puts the source after a prelude of known length", () => {
  const source = "fn top(uv: vec2f) -> vec4f { return vec4f(0.0); }";
  for (const hasParams of [false, true]) {
    const { code, lineOffset } = buildWgslModule(source, hasParams);
    assert.equal(code.split("\n")[lineOffset], source);
  }
});
