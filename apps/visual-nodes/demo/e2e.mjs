// Headed end-to-end check of the app. Run with the dev server up:
//   cd apps/visual-nodes && npx vite      (port 5195)
//   node demo/e2e.mjs
// Uses the repo root's Playwright and the system Chrome (headless Chromium
// has no real GPU). Works in its own project, "e2e", which it resets.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(here, "../../../node_modules/playwright"));

rmSync(path.join(here, "../projects/e2e"), { recursive: true, force: true });
// A script type this run writes through the app, removed again at the end.
const scratchType = path.join(here, "../nodes/e2e_probe.ts");
rmSync(scratchType, { force: true });
const URL = "http://localhost:5195/?project=e2e";
const shots = path.join(here, "screenshots");
const MOD = process.platform === "darwin" ? "Meta" : "Control";

const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--enable-unsafe-webgpu"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
const problems = [];
page.on("pageerror", (error) => problems.push(`PAGE ERROR ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error" && !message.text().includes("404")) problems.push(`CONSOLE ${message.text()}`);
});

const sleep = (ms) => page.waitForTimeout(ms);
const doc = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__vn.runtime.doc)));
const history = () => page.evaluate(() => window.__vn.runtime.history.counts);
const renders = () => page.evaluate(() => ({ ...window.__vnRenders }));
const tool = (name, args = {}) =>
  // The same surface an agent uses, through the page's own client.
  page.evaluate(([name, args]) => window.__vn.client.call(name, args), [name, args]);
const header = (id) => page.locator(`[data-vn-node="${id}"] .vn-node__header`);
const center = async (locator) => {
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
// Shapes take pointer events through tldraw's canvas, not their own DOM, so click by position.
const clickNode = async (id) => {
  const at = await center(header(id));
  await page.mouse.click(at.x - 30, at.y);
  await sleep(150);
};
const step = (name) => console.log(`ok  ${name}`);

await page.goto(URL);
await page.waitForSelector(".vn-node");
await sleep(1500);

// ---- boot
assert.equal(await page.locator(".vn-node").count(), 17, "starter nodes on the canvas");
const stats = await tool("status_get");
assert.ok(stats.stats.fps > 30, `fps ${stats.stats.fps}`);
assert.deepEqual(stats.errors, {});
step(`boots: 17 nodes, ${stats.stats.fps.toFixed(0)} fps`);

// ---- a running graph re-renders nothing in React
const before = await renders();
await sleep(1200);
const after = await renders();
assert.deepEqual(after, before, "React rendered while the graph only animated");
step("animating graph causes no React renders");

// ---- drag a node: one moveNodes, undoable with the keyboard
const start = (await doc()).nodes.noise1;
const grip = await center(header("noise1"));
await page.mouse.move(grip.x - 30, grip.y);
await page.mouse.down();
await page.mouse.move(grip.x + 30, grip.y + 60, { steps: 8 });
await page.mouse.up();
await sleep(300);
const moved = (await doc()).nodes.noise1;
assert.ok(moved.x !== start.x && moved.y !== start.y, "node moved in the document");
assert.deepEqual(await history(), { undo: 1, redo: 0 }, "a drag is one undo step");
await page.keyboard.press(`${MOD}+KeyZ`);
await sleep(300);
assert.deepEqual((await doc()).nodes.noise1, start, "undo put the node back");
const back = await center(header("noise1"));
assert.ok(Math.abs(back.x - grip.x) < 2 && Math.abs(back.y - grip.y) < 2, "the shape followed the undo");
await page.keyboard.press(`${MOD}+Shift+KeyZ`);
await sleep(300);
assert.deepEqual((await doc()).nodes.noise1, moved, "redo moved it again");
step("drag node, undo, redo");

// ---- param drag: live, one undo step, and only the row re-renders
await clickNode("noise1");
await page.waitForSelector(".vn-param");
const row = page.locator(".vn-param", { hasText: "scale" }).first();
const box = await row.locator(".ui-number").boundingBox();
const undoBefore = (await history()).undo;
const rendersBefore = await renders();
await page.mouse.move(box.x + 20, box.y + box.height / 2);
await page.mouse.down();
await page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 10 });
await page.mouse.up();
await sleep(200);
const scale = (await doc()).nodes.noise1.params.scale;
assert.ok(scale > 3, `scale changed (${scale})`);
assert.equal((await history()).undo, undoBefore + 1, "a slider drag is one undo step");
const rendersAfter = await renders();
assert.equal(rendersAfter.NodeView, rendersBefore.NodeView, "a param drag re-rendered node shapes");
assert.equal(rendersAfter.WireLayer, rendersBefore.WireLayer, "a param drag re-rendered the wires");
step(`param drag (scale ${scale.toFixed(2)}): one undo step, node shapes untouched`);

// ---- Tab palette: a filter added with a node selected is wired after it
await page.mouse.move(700, 150);
await page.keyboard.press("Tab");
await page.waitForSelector(".vn-palette");
await page.keyboard.type("blur");
await page.keyboard.press("Enter");
await sleep(400);
let now = await doc();
assert.ok(now.nodes.blur1, "blur1 exists");
assert.deepEqual(now.nodes.blur1.inputs, ["noise1"], "wired after the selected node");
assert.equal(await page.locator('.vn-node[data-vn-node="blur1"]').count(), 1);
step("Tab palette adds a node wired after the selection");

// ---- drag a wire from an output port to an input port
const out = await center(page.locator('[data-vn-node="shape1"] [data-vn-port="out"]'));
const into = await center(page.locator('[data-vn-node="blur1"] [data-vn-port="0"]'));
await page.mouse.move(out.x, out.y);
await page.mouse.down();
await page.mouse.move((out.x + into.x) / 2, (out.y + into.y) / 2, { steps: 5 });
await page.mouse.move(into.x, into.y, { steps: 5 });
await page.mouse.up();
await sleep(300);
assert.deepEqual((await doc()).nodes.blur1.inputs, ["shape1"], "wire dragged onto the port");
step("wire drag");

// ---- a wire that would loop is refused, with the reason shown
const loop = await tool("node_connect", { from: "level1", to: "shape1" }).catch((error) => error.message);
assert.match(String(loop), /takes no inputs|loop/);
const refused = await tool("node_connect", { from: "level1", to: "level2" }).catch((error) => error.message);
assert.match(String(refused), /loop/);
step("loops outside feedback are refused");

// ---- delete with the keyboard, undo brings node and wires back
await clickNode("composite1");
await page.keyboard.press("Delete");
await sleep(300);
now = await doc();
assert.equal(now.nodes.composite1, undefined);
assert.equal(now.nodes.composite2.inputs[0] ?? null, null, "its wires went with it");
assert.equal(await page.locator('.vn-node[data-vn-node="composite1"]').count(), 0);
await page.keyboard.press(`${MOD}+KeyZ`);
await sleep(300);
now = await doc();
assert.deepEqual(now.nodes.composite1.inputs, ["level2", "shape1"]);
assert.equal(now.nodes.composite2.inputs[0], "composite1");
assert.equal(now.nodes.feedback1.inputs[0], "composite1");
assert.equal(await page.locator('.vn-node[data-vn-node="composite1"]').count(), 1);
step("delete, undo restores node and wires");

// ---- duplicate with the keyboard makes a real node
await clickNode("noise1");
await page.keyboard.press(`${MOD}+KeyD`);
await sleep(600);
now = await doc();
assert.ok(now.nodes.noise2, "noise2 exists");
assert.equal(now.nodes.noise2.params.scale, now.nodes.noise1.params.scale, "the copy has the params");
assert.equal(await page.locator(".vn-node").count(), Object.keys(now.nodes).length, "one shape per node, no strays");
step("duplicate");

// ---- expression: a param follows a signal
await tool("signals_set", { values: { "test/knob": 0.25 } });
await tool("param_expr", { node: "noise1", param: "scale", expr: 'sig("test/knob") * 40' });
await sleep(300);
let live = await page.evaluate(() => window.__vn.runtime.liveParams("noise1").scale);
assert.equal(live, 10);
await tool("signals_set", { values: { "test/knob": 0.5 } });
await sleep(200);
live = await page.evaluate(() => window.__vn.runtime.liveParams("noise1").scale);
assert.equal(live, 20);
const bad = await tool("param_expr", { node: "noise1", param: "scale", expr: "sin(" }).catch((error) => error.message);
assert.match(String(bad), /expression/);
step("expressions follow signals; a bad one is refused");

// ---- custom WGSL: params from the struct, errors with source lines, last good shader kept
const good = await tool("node_code", {
  node: "wgsl1",
  code: "struct Params {\n  amount: f32, // @min 0 @max 2 @default 1\n  tint: vec4f, // @color @default 0.2,0.8,1,1\n}\nfn top(uv: vec2f) -> vec4f {\n  return textureSample(in0, smp, uv) * params.amount + params.tint * uv.x;\n}\n",
});
assert.equal(good.info.error, null);
assert.deepEqual(good.info.inputs, ["in0"]);
assert.deepEqual(good.info.params.map((spec) => `${spec.name}:${spec.kind}`), ["amount:float", "tint:color"]);
await sleep(200);
assert.equal(await page.locator('[data-vn-node="wgsl1"] [data-vn-port="0"]').count(), 1, "the node grew an input port");
const broken = await tool("node_code", { node: "wgsl1", code: "fn top(uv: vec2f) -> vec4f {\n  return vec4f(uv, nope, 1.0);\n}\n" });
assert.ok(broken.info.error, "compile error reported");
assert.equal(broken.info.diagnostics[0].line, 2, "error line is a line of the node's own source");
assert.deepEqual(broken.info.inputs, ["in0"], "the last good shader is still the running one");
await page.keyboard.press("Escape");
await page.keyboard.press(`${MOD}+KeyZ`);
await sleep(400);
assert.equal((await tool("graph_get")).info.wgsl1.error, null, "undo went back to the code that compiles");
step("wgsl node: params from code, error lines, undo");

// ---- pictures: the output is not black, and an agent can fetch it
const shot = await tool("node_capture", { width: 256 });
assert.ok(shot.mean[0] + shot.mean[1] + shot.mean[2] > 0.01, `output is black (${shot.mean})`);
const png = path.join(shots, "e2e-capture.png");
execFileSync("node", [path.join(here, "../tools/vn.mjs"), "node_capture", '{"node":"noise1","width":320}', "--out", png]);
step(`capture (mean ${shot.mean.slice(0, 3).join(", ")}), and over the WebSocket hub from the CLI`);

// ---- script nodes: channels read by name in expressions
const liveOf = (id) => page.evaluate((id) => ({ ...window.__vn.runtime.liveParams(id) }), id);
const channels = () => page.evaluate(() => window.__vn.runtime.channelValues());
const errorsNow = async () => (await tool("status_get")).errors;
const refusal = (promise) => promise.then(() => "accepted", (error) => error.message);

assert.deepEqual((await tool("graph_get")).info.shape1.refs, ["beat1"], "the starter's shape reads the beat node");
assert.ok((await page.locator('[data-read="beat1~shape1"] path').getAttribute("d"))?.startsWith("M"), "and a dotted line shows it");
assert.equal(await page.locator('.vn-node[data-vn-node="beat1"] [data-vn-port]').count(), 0, "a script node has no ports");
assert.ok((await channels()).beat1.count >= 1, "the timing-library loop is counting beats");

// A script made after its reader still runs before it: the reader sees this frame's value.
await tool("node_add", { type: "lfo", id: "osc1", params: { rate: 2 } });
await tool("param_expr", { node: "noise1", param: "speed", expr: "osc1.ramp * 3 + osc1.sine" });
await sleep(300);
const sameFrame = await page.evaluate(() => {
  const ch = window.__vn.runtime.channelValues().osc1;
  return { got: window.__vn.runtime.liveParams("noise1").speed, want: ch.ramp * 3 + ch.sine };
});
assert.ok(Math.abs(sameFrame.got - sameFrame.want) < 1e-9, `reader is a frame behind (${sameFrame.got} vs ${sameFrame.want})`);
assert.equal(await page.locator('[data-read="osc1~noise1"]').count(), 1);
step("an expression reads a script node's channels, in the same frame");

// What cannot work is refused when asked for, with the reason.
assert.match(await refusal(tool("param_expr", { node: "osc1", param: "rate", expr: "osc1.sine" })), /loop \(osc1 -> osc1\)/);
await tool("node_add", { type: "lfo", id: "osc2", exprs: { rate: "1 + osc1.tri" } });
assert.match(await refusal(tool("param_expr", { node: "osc1", param: "rate", expr: "osc2.sine" })), /loop/);
assert.match(await refusal(tool("param_expr", { node: "shape1", param: "size", expr: "noise1.scale" })), /only script nodes have channels/);
assert.match(await refusal(tool("node_connect", { from: "osc1", to: "level1" })), /channels, not a picture/);
assert.match(await refusal(tool("output_set", { node: "osc1" })), /no picture/);
assert.match(await refusal(tool("node_rename", { id: "osc2", to: "sin" })), /expressions use that name/);
step("loops of reads, reads of picture nodes and wires from script nodes are refused");

// A channel that is not there is an error on the param, which keeps its own value.
await tool("param_expr", { node: "noise1", param: "scale", expr: "osc1.wobble" });
await sleep(200);
assert.match((await errorsNow()).noise1.exprErrors.scale, /osc1 has no channel "wobble" \(it has: sine, tri, ramp, square\)/);
await tool("param_expr", { node: "noise1", param: "scale", expr: null });
await sleep(200);
assert.equal((await errorsNow()).noise1, undefined);

// Renaming a script node rewrites the expressions that read it, as one undo step.
const undoDepth = (await history()).undo;
await tool("node_rename", { id: "osc1", to: "wobble" });
now = await doc();
assert.equal(now.nodes.noise1.exprs.speed, "wobble.ramp * 3 + wobble.sine");
assert.equal(now.nodes.osc2.exprs.rate, "1 + wobble.tri");
assert.equal((await history()).undo, undoDepth + 1);
await sleep(200);
assert.equal((await errorsNow()).noise1, undefined, "still reading after the rename");
assert.equal(await page.locator('[data-read="wobble~noise1"]').count(), 1);
await tool("history_undo");
now = await doc();
assert.equal(now.nodes.noise1.exprs.speed, "osc1.ramp * 3 + osc1.sine");
assert.ok(now.nodes.osc1 && !now.nodes.wobble);
step("rename follows through expressions; one undo puts it all back");

// Deleting a script node leaves its readers with an error, and undo mends them.
await tool("node_remove", { ids: ["osc2"] });
await tool("node_remove", { ids: ["osc1"] });
await sleep(200);
assert.match((await errorsNow()).noise1.exprErrors.speed, /osc1 is not defined/);
assert.equal((await liveOf("noise1")).speed, (await doc()).nodes.noise1.params.speed, "the param falls back to its own value");
assert.equal(await page.locator('[data-read="osc1~noise1"]').count(), 0);
await tool("history_undo");
await sleep(200);
assert.equal((await errorsNow()).noise1, undefined);
assert.equal(await page.locator('[data-read="osc1~noise1"]').count(), 1);
step("deleting a script node, and undoing it");

// ---- script types are TypeScript files: written, type-checked and swapped in without a reload
await page.evaluate(() => (window.__e2eMark = "same page"));
const probe = (value, extra = "") => `import { defineScript, p } from "@vn/script";

export default defineScript({
  summary: "e2e probe",
  channels: { value: 0, pair: [0, 0] },
  params: { gain: p.float(1, { min: 0, max: 4 }) },
  setup({ ch, params }) {${extra}
    return ({ frame }) => {
      ch.value = ${value} * params.gain;
      ch.pair = [frame % 2, 1];
    };
  },
});
`;
const wrong = await tool("script_type_write", { type: "e2e_probe", code: probe(1, "\n    ch.missing = 2;\n    const n: number = params.gain.toFixed(1);") });
assert.equal(wrong.created, true);
assert.equal(wrong.diagnostics.length, 2, JSON.stringify(wrong.diagnostics));
assert.match(wrong.diagnostics[0].message, /'missing' does not exist/);
assert.equal(wrong.diagnostics[0].line, 8);
assert.match(wrong.diagnostics[1].message, /not assignable to type 'number'/);
const right = await tool("script_type_write", { type: "e2e_probe", code: probe(5) });
assert.deepEqual(right.diagnostics, []);
assert.equal(right.loaded, true, right.problem);
assert.deepEqual(Object.keys(right.type.channels), ["value", "pair"]);
assert.ok((await tool("ops_list")).some((type) => type.type === "e2e_probe" && type.picture === false && type.source === "nodes/e2e_probe.ts"));
await tool("node_add", { type: "e2e_probe", params: { gain: 2 } });
await tool("param_expr", { node: "shape1", param: "sides", expr: "e2e_probe1.value" });
await tool("param_expr", { node: "shape1", param: "center", expr: "e2e_probe1.pair" });
await sleep(300);
assert.equal((await liveOf("shape1")).sides, 10);
assert.equal((await liveOf("shape1")).center[1], 1, "an array channel drives a vector param");
// Edit the type: its node starts over with the new code, and nothing else does.
const frameBefore = (await tool("status_get")).stats.frame;
const edited = await tool("script_type_write", { type: "e2e_probe", code: probe(3) });
assert.equal(edited.loaded, true, edited.problem);
await sleep(300);
assert.equal((await liveOf("shape1")).sides, 6, "the reader follows the new code");
assert.equal(await page.evaluate(() => window.__e2eMark), "same page", "the page did not reload");
assert.ok((await tool("status_get")).stats.frame > frameBefore, "the graph kept running");
assert.equal((await tool("script_type_read", { type: "e2e_probe" })).code, probe(3));
// Without the file the type is gone: its node says so and the reader falls back.
rmSync(scratchType);
await page.waitForFunction(() => !window.__vn.runtime.types.has("e2e_probe"), null, { timeout: 5000 });
await sleep(200);
assert.match((await errorsNow()).e2e_probe1.error, /unknown op type/);
await tool("node_remove", { ids: ["e2e_probe1"] });
await tool("param_expr", { node: "shape1", param: "sides", expr: null });
await tool("param_expr", { node: "shape1", param: "center", expr: null });
await sleep(200);
assert.deepEqual(await errorsNow(), {});
step("a script type written through the app: type errors reported, hot-swapped, removed");

// The code of a script node's type is shown, highlighted, in the inspector.
await clickNode("beat1");
await page.waitForSelector(".vn-code__editor .cm-content");
assert.match(await page.locator(".vn-code__editor .cm-content").innerText(), /export default defineScript/);
assert.ok((await page.locator(".vn-code__editor .cm-content span[class]").count()) > 10, "tokens are coloured");
await page.keyboard.press("Escape");
step("the inspector shows a script type's source with syntax highlighting");

// ---- comments: Markdown notes, edited in place, resized like a box
const note = page.locator('.vn-comment[data-vn-node="comment1"]');
assert.equal(await note.locator("h1").innerText(), "visual-nodes", "the note's Markdown is rendered");
assert.ok((await note.locator("li").count()) >= 4);
assert.equal(await note.locator("[data-vn-port]").count(), 0);
await tool("node_add", { type: "comment", id: "memo", x: -300, y: 900, params: { text: "plain **stars** <b>tag</b>", format: "plain" } });
const memo = page.locator('.vn-comment[data-vn-node="memo"]');
await memo.waitFor();
assert.equal(await memo.innerText(), "plain **stars** <b>tag</b>", "plain format shows the text as it is");
await tool("param_set", { node: "memo", params: { format: "markdown" } });
await sleep(150);
assert.equal(await memo.locator("strong").innerText(), "stars");
assert.equal(await memo.locator("b").count(), 0, "HTML in a note is shown as text, not run");
await page.evaluate(() => window.__vn.client.call("status_get")); // settle
const memoBox = await memo.boundingBox();
const depth = (await history()).undo;
await page.mouse.dblclick(memoBox.x + memoBox.width / 2, memoBox.y + memoBox.height / 2);
await page.waitForSelector(".vn-comment__edit");
await page.keyboard.press(`${MOD}+KeyA`);
await page.keyboard.type("## typed here");
await page.keyboard.press(`${MOD}+Enter`);
await sleep(200);
assert.equal((await doc()).nodes.memo.params.text, "## typed here");
assert.equal(await memo.locator("h2").innerText(), "typed here");
assert.equal((await history()).undo, depth + 1, "an edit in place is one undo step");
// Drag the note's corner: its width and height params follow.
await page.keyboard.press("Escape");
await page.mouse.click(memoBox.x + memoBox.width / 2, memoBox.y + memoBox.height / 2);
await sleep(150);
await page.mouse.move(memoBox.x + memoBox.width, memoBox.y + memoBox.height);
await page.mouse.down();
await page.mouse.move(memoBox.x + memoBox.width + 60, memoBox.y + memoBox.height + 40, { steps: 6 });
await page.mouse.up();
await sleep(400);
const sized = (await doc()).nodes.memo.params;
assert.ok(sized.width > 300 && sized.height > 140, `resized to ${sized.width} x ${sized.height}`);
assert.match(await refusal(tool("node_connect", { from: "memo", to: "level1" })), /comment/);
await tool("node_remove", { ids: ["memo"] });
step(`comments: Markdown, plain, edited in place, resized (${sized.width} x ${sized.height})`);

// ---- layout: a picture of it without the browser's screen, and a tidy-up
const pictureFile = path.join(shots, "e2e-layout.png");
const pictureJson = execFileSync("node", [path.join(here, "../tools/vn.mjs"), "layout_picture", '{"width":1200}', "--out", pictureFile]).toString();
assert.ok(existsSync(pictureFile) && pictureJson.includes('"issues"'));
const scattered = (await doc()).nodes;
await tool("node_move", { moves: [{ id: "hsv1", x: scattered.level2.x + 40, y: scattered.level2.y + 20 }, { id: "level1", x: -900, y: 900 }] });
let seen = await tool("layout_picture", {});
assert.ok(seen.issues.some((issue) => issue.kind === "overlap" && issue.nodes.includes("hsv1")), "an overlap is reported");
assert.ok(seen.issues.some((issue) => issue.kind === "backward-wire" && issue.nodes.includes("level1")), "a wire running backwards is reported");
const dry = await tool("layout_tidy", { dryRun: true });
assert.ok(dry.moves.length > 0 && dry.moved === 0);
const tidied = await tool("layout_tidy", {});
assert.deepEqual(tidied.moves, dry.moves, "the tidy-up is deterministic");
assert.deepEqual(tidied.issues.filter((issue) => issue.kind !== "covered-by-comment"), [], JSON.stringify(tidied.issues));
now = await doc();
for (const [from, to] of [["shape1", "composite1"], ["composite1", "composite2"], ["composite2", "hsv1"], ["hsv1", "level1"], ["beat1", "shape1"], ["lfo1", "hsv1"]]) {
  assert.ok(now.nodes[from].x < now.nodes[to].x, `${from} is left of ${to}`);
}
assert.deepEqual((await tool("layout_tidy", {})).moves, [], "tidying a tidy layout moves nothing");
await page.screenshot({ path: path.join(shots, "e2e-tidy.png") });
await tool("history_undo");
await tool("history_undo");
assert.deepEqual((await doc()).nodes.level1, scattered.level1, "one undo each for the tidy-up and the scatter");
step(`layout: picture over the hub, problems reported, tidy-up (${tidied.moves.length} moves) and undo`);

// ---- rename, bypass and a new resolution keep the graph rendering
await tool("node_rename", { id: "level2", to: "fade" });
now = await doc();
assert.equal(now.nodes.composite1.inputs[0], "fade", "wires follow a rename");
assert.equal(await page.locator('.vn-node[data-vn-node="fade"]').count(), 1);
await tool("node_bypass", { id: "fade", bypass: true });
await tool("resolution_set", { width: 960, height: 960 });
await sleep(500);
const square = await tool("node_capture", { width: 128 });
assert.equal(square.height, 128, "captures follow the resolution");
assert.ok(square.mean[0] > 0.01, "still rendering after rename, bypass and resize");
assert.deepEqual((await tool("status_get")).errors, {});
step("rename, bypass, resolution change");

// ---- persistence: autosave, reload, same document
await sleep(1600);
const saved = await doc();
await page.reload();
await page.waitForSelector(".vn-node");
await sleep(800);
assert.deepEqual(await doc(), saved, "the reloaded project is the saved one");
assert.deepEqual(await history(), { undo: 0, redo: 0 });
step("autosave and reload");

await page.screenshot({ path: path.join(shots, "e2e-final.png") });
assert.equal(existsSync(scratchType), false);
assert.deepEqual(problems, [], "page errors");
console.log("all checks passed");
await browser.close();
