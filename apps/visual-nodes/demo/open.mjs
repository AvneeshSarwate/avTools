// Open the app in headed system Chrome (headless Chromium has no real GPU),
// print page errors, take a screenshot, and stay open so tools/vn.mjs and
// other scripts can drive it. Run with the dev server up:
//   node demo/open.mjs [seconds to stay open, default 600]
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(here, "../../../node_modules/playwright"));

const hold = Number(process.argv[2] ?? 600);
const url = process.env.VN_PAGE ?? "http://localhost:5195/?project=scratch";
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--enable-unsafe-webgpu"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
page.on("pageerror", (error) => console.log("PAGE ERROR", error.message));
page.on("console", (message) => {
  if (message.type() === "error" || message.type() === "warning") console.log(`CONSOLE ${message.type()}`, message.text());
});
await page.goto(url);
await page.waitForTimeout(3500);
await page.screenshot({ path: path.join(here, "screenshots", "open.png") });
console.log("opened", url);
await page.waitForTimeout(hold * 1000);
await browser.close();
