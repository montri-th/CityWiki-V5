// Reproduction harness for the WebGL-absent teardown crash.
// Serves dist/client under the production base path, disables 3D APIs so
// MapLibre cannot acquire a WebGL2 context, then exercises the language and
// theme toggles that re-run the boundary map effect.
//
// Usage: node scripts/repro-webgl-teardown.mjs [slug]

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "playwright";

const BASE_PATH = "/CityWiki-V5/";
const ROOT = resolve("dist/client");
const SLUG = process.argv[2] || "sao-chingcha";
const PORT = 4173;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function startServer() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    let pathname = decodeURIComponent(url.pathname);
    if (!pathname.startsWith(BASE_PATH)) {
      res.writeHead(404).end("not found");
      return;
    }
    pathname = pathname.slice(BASE_PATH.length) || "index.html";
    const filePath = join(ROOT, normalize(pathname).replace(/^(\.\.[/\\])+/, ""));
    const target = existsSync(filePath) && statSync(filePath).isFile() ? filePath : join(ROOT, "index.html");
    try {
      const body = await readFile(target);
      res.writeHead(200, { "content-type": MIME[extname(target)] || "application/octet-stream" });
      res.end(body);
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  });
  return new Promise((done) => server.listen(PORT, "127.0.0.1", () => done(server)));
}

async function rootSignature(page) {
  return page.evaluate(() => {
    const root = document.getElementById("root");
    return {
      childCount: root ? root.childElementCount : -1,
      textLength: root ? root.textContent.trim().length : -1,
    };
  });
}

const server = await startServer();
const CHROMIUM_PATH = process.env.CITYWIKI_CHROMIUM_PATH || "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const browser = await chromium.launch({
  executablePath: existsSync(CHROMIUM_PATH) ? CHROMIUM_PATH : undefined,
  args: [...(process.env.CITYWIKI_ALLOW_WEBGL ? [] : ["--disable-3d-apis", "--disable-gpu", "--disable-software-rasterizer"])],
});
const page = await browser.newPage();

const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(String(error)));
page.on("console", (message) => {
  if (message.type() === "error") pageErrors.push(`console: ${message.text()}`);
});

const steps = [];
async function record(label) {
  await page.waitForTimeout(900);
  const signature = await rootSignature(page);
  steps.push({ label, ...signature, errorsSoFar: pageErrors.length });
  console.log(`${label.padEnd(22)} rootChildren=${signature.childCount} textLength=${signature.textLength} errors=${pageErrors.length}`);
}

const hasWebgl2 = await page.evaluate(() => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
});

// domcontentloaded, not networkidle: with WebGL on, the basemap keeps streaming
// tiles and the network never goes idle.
await page.goto(`http://127.0.0.1:${PORT}${BASE_PATH}?area=${SLUG}&lang=th`, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-locale-boundary]", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(2500);
console.log(`webgl2 available in harness: ${hasWebgl2}`);
await record("initial load");

async function tryClick(label, locator) {
  try {
    await locator.click({ timeout: 5000 });
    await record(label);
  } catch {
    console.log(`${label.padEnd(22)} control unreachable (tree already collapsed)`);
    await record(`${label} [no-op]`);
  }
}

await tryClick("after TH -> EN", page.getByRole("button", { name: "EN", exact: true }));
await tryClick("after EN -> TH", page.getByRole("button", { name: "TH", exact: true }));
await tryClick("after theme cycle", page.locator("button.theme-action").first());
await tryClick("after theme cycle 2", page.locator("button.theme-action").first());
await tryClick("after EN again", page.getByRole("button", { name: "EN", exact: true }));

const collapsed = steps.filter((step) => step.childCount === 0);
console.log("\n--- verdict ---");
console.log(`page errors: ${pageErrors.length}`);
for (const error of pageErrors.slice(0, 8)) console.log(`  ${error}`);
console.log(collapsed.length ? `REPRODUCED: React tree collapsed at ${collapsed.map((s) => s.label).join(", ")}` : "NOT REPRODUCED: root stayed mounted through every step");

await browser.close();
server.close();
process.exit(collapsed.length ? 1 : 0);
