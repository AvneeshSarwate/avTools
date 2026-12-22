// The editor's reading and writing of values against circuit_synth's own:
//   cargo run --release --example tables -- vectors | node tests/values.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FACTORY } from "../ui/circuit-synth-data.js";
import { PARAMS, parseTyped, presetText, readPreset, textOf } from "../ui/circuit-synth-values.js";

const lines = readFileSync(0, "utf8").trim().split("\n").map((line) => JSON.parse(line));
const wrong = [];
let presets = 0;
for (const line of lines) {
  if (line[0] === "typed") {
    const [, id, text, was, want] = line;
    const got = parseTyped(PARAMS[id], text, was);
    if (want === null || got === null ? want !== got : Math.abs(got - want) > 1e-12) wrong.push([PARAMS[id].name, text, was, want, got]);
  } else if (line[0] === "preset") {
    const { name, values } = readPreset(line[1]);
    const factory = FACTORY[presets++];
    assert.equal(name, factory.name);
    PARAMS.forEach((p) => assert.equal(values[p.id], factory.values[p.id] ?? p.def, `${name}: ${p.name}`));
    assert.equal(presetText(name, values), line[1]);
  } else {
    const [id, value, want] = line;
    const got = textOf(PARAMS[id], value);
    if (got !== want) wrong.push([PARAMS[id].name, value, want, got]);
  }
}
assert.ok(presets > 0 && lines.length > 1000);
if (wrong.length) console.log(wrong.slice(0, 25));
assert.equal(wrong.length, 0, `${wrong.length} of ${lines.length} differ`);
console.log(`${lines.length} values and ${presets} presets agree`);
