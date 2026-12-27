import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const htmlPath = path.resolve("viz/stats-3d.html");
const dataPath = path.resolve("assets/gundam-data.json");
const outputPath = path.resolve("assets/stats-3d.png");
const html = fs.readFileSync(htmlPath, "utf8");
const data = JSON.stringify(JSON.parse(fs.readFileSync(dataPath, "utf8"))).replace(/</g, "\\u003c");
const threeModules = new Map();
for (const url of [
  "https://unpkg.com/three@0.169.0/build/three.module.js",
  "https://unpkg.com/three@0.169.0/examples/jsm/controls/OrbitControls.js",
]) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download Three.js module ${url}: HTTP ${response.status}`);
  threeModules.set(url, await response.text());
}
const moduleScript = '<script type="module">';
if (!html.includes(moduleScript)) throw new Error(`Could not find the module script in ${htmlPath}`);
const pageHtml = html.replace(moduleScript, `<script>window.__GUNDAM_DATA__=${data};</script>\n  ${moduleScript}`);
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => console.error(`3D page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") console.error(`3D page console: ${message.text()}`);
  });
  await page.route("https://unpkg.com/**", (route) => {
    const body = threeModules.get(route.request().url());
    if (!body) throw new Error(`Unexpected Three.js module request: ${route.request().url()}`);
    return route.fulfill({
      status: 200,
      contentType: "text/javascript; charset=utf-8",
      headers: { "access-control-allow-origin": "*" },
      body,
    });
  });
  await page.setContent(pageHtml, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__SCENE_READY__ === true || Boolean(window.__SCENE_ERROR__), { timeout: 30000 });
  const sceneError = await page.evaluate(() => window.__SCENE_ERROR__);
  if (sceneError) throw new Error(`Could not render the contribution scene: ${sceneError}`);
  await page.waitForTimeout(350);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await page.screenshot({ path: outputPath });
  console.log("Saved assets/stats-3d.png");
} finally {
  if (browser) await browser.close();
}
