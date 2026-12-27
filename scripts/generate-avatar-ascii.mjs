import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const sourcePath = path.resolve("assets/avatar-source.png");
const outputPath = path.resolve("assets/avatar-ascii.json");
const username = process.env.GH_USER || "arguspermono";

if (!fs.existsSync(sourcePath)) {
  const res = await fetch(`https://github.com/${encodeURIComponent(username)}.png?size=400`);
  if (!res.ok) throw new Error(`Failed to fetch GitHub avatar: HTTP ${res.status}`);
  fs.writeFileSync(sourcePath, Buffer.from(await res.arrayBuffer()));
}

const raw = fs.readFileSync(sourcePath);
const mime = raw[0] === 0xff && raw[1] === 0xd8 ? "image/jpeg" : "image/png";
const dataUrl = `data:${mime};base64,${raw.toString("base64")}`;

const cols = 42;
const rows = 26;
// Center-crop onto Arya (white tee, glasses, peace sign) in the group avatar.
// Set AVATAR_FULL=1 to render the entire square photo instead.
const full = process.env.AVATAR_FULL === "1";
const crop = full
  ? { x: 0, y: 0, w: 1, h: 1 }
  : { x: 0.27, y: 0.27, w: 0.45, h: 0.49 };

const ramp = " .:-=+*#%@";

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
  const result = await page.evaluate(async ({ dataUrl, cols, rows, crop, ramp }) => {
    const img = new Image();
    img.src = dataUrl;
    await img.decode();

    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(
      img,
      img.width * crop.x,
      img.height * crop.y,
      img.width * crop.w,
      img.height * crop.h,
      0,
      0,
      cols,
      rows,
    );

    const { data } = ctx.getImageData(0, 0, cols, rows);
    const luminances = [];
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      luminances.push(0.299 * r + 0.587 * g + 0.114 * b);
    }

    // Gentle percentile contrast stretch so dark hair, glasses, and bright shirt pop cleanly
    const sorted = [...luminances].sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.06)];
    const hi = sorted[Math.floor(sorted.length * 0.96)];
    const span = Math.max(1, hi - lo);

    const asciiRows = [];
    const shadeRows = [];
    for (let y = 0; y < rows; y += 1) {
      let line = "";
      const shades = [];
      for (let x = 0; x < cols; x += 1) {
        const rawLum = luminances[y * cols + x];
        let norm = (rawLum - lo) / span;
        norm = Math.max(0, Math.min(1, norm));
        // Slight gamma boost for crisper midtone separation
        norm = Math.pow(norm, 0.92);
        const charIdx = Math.min(ramp.length - 1, Math.floor(norm * ramp.length));
        line += ramp[charIdx];
        shades.push(Math.round(norm * 5)); // 0..5 palette bucket
      }
      asciiRows.push(line);
      shadeRows.push(shades);
    }

    return { cols, rows, asciiRows, shadeRows, ramp };
  }, { dataUrl, cols, rows, crop, ramp });

  fs.writeFileSync(outputPath, JSON.stringify({
    username,
    crop,
    cols: result.cols,
    rows: result.rows,
    asciiRows: result.asciiRows,
    shadeRows: result.shadeRows,
  }) + "\n", "utf8");

  console.log(`Generated ${outputPath} (${result.cols}x${result.rows})`);
  console.log(result.asciiRows.slice(0, 12).join("\n"));
} finally {
  await browser.close();
}
