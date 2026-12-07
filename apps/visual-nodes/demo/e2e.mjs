// Headed end-to-end check of the app. Run with the dev server up:
//   cd apps/visual-nodes && npx vite      (port 5195)
//   node demo/e2e.mjs
// Uses the repo root's Playwright and the system Chrome (headless Chromium
// has no real GPU). Works in its own project, "e2e", which it resets.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(here, "../../../node_modules/playwright"));

rmSync(path.join(here, "../projects/e2e"), { recursive: true, force: true });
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
assert.equal(await page.locator(".vn-node").count(), 9, "starter nodes on the canvas");
const stats = await tool("status_get");
assert.ok(stats.stats.fps > 30, `fps ${stats.stats.fps}`);
assert.deepEqual(stats.errors, {});
step(`boots: 9 nodes, ${stats.stats.fps.toFixed(0)} fps`);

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
assert.equal(now.nodes.level1.inputs[0] ?? null, null, "its wires went with it");
assert.equal(await page.locator('.vn-node[data-vn-node="composite1"]').count(), 0);
await page.keyboard.press(`${MOD}+KeyZ`);
await sleep(300);
now = await doc();
assert.deepEqual(now.nodes.composite1.inputs, ["level2", "shape1"]);
assert.equal(now.nodes.level1.inputs[0], "composite1");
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
assert.deepEqual(problems, [], "page errors");
console.log("all checks passed");
await browser.close();
