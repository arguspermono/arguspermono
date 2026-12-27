import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const htmlPath = path.resolve("viz/stats-3d.html");
const outPath = path.resolve("assets/stats-3d.png");
const html = fs.readFileSync(htmlPath, "utf8");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__SCENE_READY__), { timeout: 20000 });
  await page.waitForTimeout(400);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await page.screenshot({ path: outPath });
  console.log("Saved assets/stats-3d.png");
} finally {
  await browser.close();
  server.close();
}