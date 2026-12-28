import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const htmlPath = path.resolve("building-stats.html");
const dataPath = path.resolve("assets/gundam-data.json");
const outputPath = path.resolve("assets/stats-3d.png");
const svgPaths = [
  path.resolve("assets/profile-hero.svg"),
  path.resolve("assets/profile-work.svg"),
  path.resolve("assets/profile-toolbox.svg"),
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
const pageHtml = html.replace(moduleScript, `<script>window.__GUNDAM_DATA__=${data};window.__SNAPSHOT__=true;</script>\n  ${moduleScript}`);
let browser;

async function checkSvgLayout(svgPath) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  try {
    await page.setContent(fs.readFileSync(svgPath, "utf8"), { waitUntil: "load" });
    const report = await page.evaluate(() => {
      const svg = document.querySelector("svg");
      if (!svg) return { errors: ["SVG root is missing"], textCount: 0, gradients: 0 };

      const [, , width, height] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
      const errors = [];
      const gradients = svg.querySelectorAll("linearGradient, radialGradient").length;
      if (gradients > 0) errors.push(`flat-color violation: found ${gradients} gradient definition(s)`);

      const textNodes = [...svg.querySelectorAll("text")].filter((node) => {
        // Skip only the intentionally scrolling marquee and rotating role pill layers
        if (node.closest("[clip-path='url(#marquee-clip)']")) return false;
        if (node.parentElement?.querySelector(":scope > animate, :scope > animateTransform")) return false;
        return true;
      });
      const boxes = textNodes.map((node) => {
        const box = node.getBBox();
        return {
          text: node.textContent.trim().replace(/\s+/g, " "),
          left: box.x,
          top: box.y,
          right: box.x + box.width,
          bottom: box.y + box.height,
        };
      });

      for (const box of boxes) {
        if (box.left < 31 || box.right > width - 31) {
          errors.push(`text outside horizontal safe margin: "${box.text}" (x=${box.left.toFixed(1)}..${box.right.toFixed(1)})`);
        }
        if (box.top < 0 || box.bottom > height) {
          errors.push(`text outside viewBox vertically: "${box.text}"`);
        }
        if (box.text.includes("//")) {
          errors.push(`anti-slop violation (// in SVG label): "${box.text}"`);
        }
      }

      for (let first = 0; first < boxes.length; first += 1) {
        for (let second = first + 1; second < boxes.length; second += 1) {
          const a = boxes[first];
          const b = boxes[second];
          if (a.left < b.right - 0.5 && a.right > b.left + 0.5
            && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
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
            errors.push(`text escapes KPI card: "${node.textContent.trim()}"`);
          }
        }
      }

      return { errors, textCount: boxes.length, gradients };
    });

    if (report.errors.length) {
      throw new Error(`${path.basename(svgPath)} audit failed:\n${report.errors.join("\n")}`);
    }
    console.log(`${path.basename(svgPath)} audit passed: ${report.textCount} static text bounds, 0 overlaps, 0 gradients.`);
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
  for (const svgPath of svgPaths) await checkSvgLayout(svgPath);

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
  await page.screenshot({ path: outputPath, timeout: 60000 });
  console.log("Saved assets/stats-3d.png");
} finally {
  if (browser) await browser.close();
}
