// Captures reviewer screenshots from the built site.
// Usage: node scripts/capture-review-shots.mjs [outputDir]
//
// Requires a local Chromium and the playwright package; both are dev-only, so
// this is not part of npm test. Run after npm run build.

import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "playwright";

const BASE_PATH = "/CityWiki-V5/";
const ROOT = resolve("dist/client");
const OUT = resolve(process.argv[2] || "review-shots");
const PORT = 4174;

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8", ".png": "image/png",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff": "font/woff",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

const server = await new Promise((done) => {
  const instance = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const rel = decodeURIComponent(pathname).startsWith(BASE_PATH)
      ? decodeURIComponent(pathname).slice(BASE_PATH.length) || "index.html"
      : "index.html";
    const candidate = join(ROOT, normalize(rel).replace(/^(\.\.[/\\])+/, ""));
    const target = existsSync(candidate) && statSync(candidate).isFile() ? candidate : join(ROOT, "index.html");
    res.writeHead(200, { "content-type": MIME[extname(target)] || "application/octet-stream" });
    res.end(await readFile(target));
  });
  instance.listen(PORT, "127.0.0.1", () => done(instance));
});

await mkdir(OUT, { recursive: true });
const CHROMIUM_PATH = process.env.CITYWIKI_CHROMIUM_PATH || "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const browser = await chromium.launch({ executablePath: existsSync(CHROMIUM_PATH) ? CHROMIUM_PATH : undefined });
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });

async function shot(name, slug, prepare) {
  await page.goto(`http://127.0.0.1:${PORT}${BASE_PATH}?area=${slug}&lang=th`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#root > *", { timeout: 20000 });
  await page.waitForTimeout(1800);
  if (prepare) await prepare(page);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: false });
  console.log(`captured ${name}.png`);
}

await shot("01-drawer-grouped", "sao-chingcha", async (target) => {
  await target.getByRole("button", { name: /เปลี่ยนพื้นที่|Change area/ }).first().click();
  await target.waitForTimeout(700);
});
await shot("02-story-first-screen", "sao-chingcha");
await shot("05-source-ledger", "sao-chingcha", async (target) => {
  const section = target.locator(".sources-section").first();
  await section.scrollIntoViewIfNeeded();
  await target.waitForTimeout(500);
  const bar = target.locator(".source-ledger-count");
  console.log("   ledger line:", (await bar.count()) ? await bar.first().innerText() : "(none)");
});
await shot("03-entity-pack", "bma-2");
await shot("04-field-pack", "talat-phlu-north");

await browser.close();
server.close();
