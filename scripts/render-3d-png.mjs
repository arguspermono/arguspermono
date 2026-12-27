import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const htmlPath = path.resolve("viz/stats-3d.html");
const dataPath = path.resolve("assets/gundam-data.json");
const outputPath = path.resolve("assets/stats-3d.png");
const svgPaths = [
  path.resolve("assets/gundam-hero.svg"),
  path.resolve("assets/gundam-stats.svg"),
];
const html = fs.readFileSync(htmlPath, "utf8");
const data = JSON.stringify(JSON.parse(fs.readFileSync(dataPath, "utf8"))).replace(/</g, "\\u003c");

const moduleSources = [
  {
    url: "https://unpkg.com/three@0.169.0/build/three.module.js",
    localPath: path.resolve("node_modules/three/build/three.module.js"),
  },
  {
    url: "https://unpkg.com/three@0.169.0/examples/jsm/controls/OrbitControls.js",
    localPath: path.resolve("node_modules/three/examples/jsm/controls/OrbitControls.js"),
  },
];

const threeModules = new Map();
for (const { url, localPath } of moduleSources) {
  if (fs.existsSync(localPath)) {
    threeModules.set(url, fs.readFileSync(localPath, "utf8"));
  } else {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not download Three.js module ${url}: HTTP ${response.status}`);
    threeModules.set(url, await response.text());
  }
}

const moduleScript = '<script type="module">';
if (!html.includes(moduleScript)) throw new Error(`Could not find the module script in ${htmlPath}`);
const pageHtml = html.replace(moduleScript, `<script>window.__GUNDAM_DATA__=${data};</script>\n  ${moduleScript}`);
let browser;

async function checkSvgLayout(svgPath) {
  const page = await browser.newPage({ viewport: { width: 1120, height: 520 } });
  try {
    await page.setContent(fs.readFileSync(svgPath, "utf8"), { waitUntil: "load" });
    const report = await page.evaluate(() => {
      const svg = document.querySelector("svg");
      if (!svg) return { errors: ["SVG root is missing"], textCount: 0, slashHits: 0 };

      const [, , width, height] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
      const errors = [];
      const textNodes = [...svg.querySelectorAll("text")];
      const boxes = textNodes.map((node) => {
        const box = node.getBBox();
        return {
          node,
          text: node.textContent.trim().replace(/\s+/g, " "),
          left: box.x,
          top: box.y,
          right: box.x + box.width,
          bottom: box.y + box.height,
        };
      });

      let slashHits = 0;
      for (const box of boxes) {
        if (box.left < 31.5 || box.right > width - 31.5) {
          errors.push(`text outside 32px horizontal safe margin: "${box.text}" (x=${box.left.toFixed(1)}..${box.right.toFixed(1)})`);
        }
        if (box.top < 0 || box.bottom > height) {
          errors.push(`text outside viewBox vertically: "${box.text}"`);
        }
        if (box.text.includes("//")) {
          slashHits += 1;
          errors.push(`anti-slop violation (// in SVG label): "${box.text}"`);
        }
      }

      for (let first = 0; first < boxes.length; first += 1) {
        for (let second = first + 1; second < boxes.length; second += 1) {
          const a = boxes[first];
          const b = boxes[second];
          if (a.left < b.right - 0.25 && a.right > b.left + 0.25
            && a.top < b.bottom - 0.25 && a.bottom > b.top + 0.25) {
            errors.push(`text overlap: "${a.text}" / "${b.text}"`);
          }
        }
      }

      for (const metric of svg.querySelectorAll("[data-metric-box]")) {
        const [left, top, boxWidth, boxHeight] = metric.dataset.metricBox.split(",").map(Number);
        for (const node of metric.querySelectorAll("text")) {
          const box = node.getBBox();
          if (box.x < left + 6 || box.x + box.width > left + boxWidth - 6
            || box.y < top + 6 || box.y + box.height > top + boxHeight - 6) {
            errors.push(`text escapes its KPI card: "${node.textContent.trim()}"`);
          }
        }
      }

      const copyClip = svg.querySelector("#copy-bounds rect");
      const emblemClip = svg.querySelector("#emblem-bounds rect");
      const tickerClip = svg.querySelector("#ticker-bounds rect");
      if (copyClip && emblemClip) {
        const copy = copyClip.getBBox();
        const emblem = emblemClip.getBBox();
        if (copy.x + copy.width > emblem.x) errors.push("hero text and emblem columns overlap");
        for (const node of svg.querySelectorAll("#copy-column text")) {
          const box = node.getBBox();
          if (box.x < copy.x || box.x + box.width > copy.x + copy.width) {
            errors.push(`hero copy escapes its column: "${node.textContent.trim()}" (right=${(box.x + box.width).toFixed(1)}, limit=${(copy.x + copy.width).toFixed(1)})`);
          }
        }
      }
      if (tickerClip) {
        const ticker = tickerClip.getBBox();
        for (const node of svg.querySelectorAll("#emblem-column text")) {
          const box = node.getBBox();
          if (box.y + box.height >= ticker.y) {
            errors.push(`emblem label overlaps the ticker strip: "${node.textContent.trim()}"`);
          }
        }
        for (const node of svg.querySelectorAll("#ticker-strip text")) {
          const box = node.getBBox();
          if (box.x < ticker.x || box.x + box.width > ticker.x + ticker.width) {
            errors.push(`ticker text clipped horizontally: "${node.textContent.trim()}"`);
          }
        }
      }
      return { errors, textCount: boxes.length, slashHits };
    });

    if (report.errors.length) {
      throw new Error(`${path.basename(svgPath)} layout check failed:\n${report.errors.join("\n")}`);
    }
    console.log(`${path.basename(svgPath)} layout check passed: ${report.textCount} text bounds, 0 overlaps, 0 clipping, 0 '//' labels.`);
  } finally {
    await page.close();
  }
}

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
  for (const svgPath of svgPaths) await checkSvgLayout(svgPath);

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
