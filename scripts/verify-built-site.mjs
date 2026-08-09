import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const root = resolve("dist/client");
const files = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    if (entry.isFile()) files.push(path);
  }
}

await walk(root);

const htmlFiles = files.filter((path) => extname(path) === ".html");
if (htmlFiles.length !== 2) {
  throw new Error(`Expected index.html and 404.html, found ${htmlFiles.length} HTML files`);
}

for (const path of htmlFiles) {
  const html = await readFile(path, "utf8");
  if (!/<meta\s+name=["']robots["']\s+content=["']noindex,nofollow,noarchive["']/i.test(html)) {
    throw new Error(`Missing strict noindex metadata: ${relative(root, path)}`);
  }
  if (!html.includes("/CityWiki-V5/")) {
    throw new Error(`Missing GitHub Pages base path: ${relative(root, path)}`);
  }
}

const manifest = JSON.parse(await readFile(join(root, "data/release-manifest.json"), "utf8"));
if (manifest.schemaVersion !== "citywiki-adaptive-public-manifest-v2" || manifest.locales?.length !== 100) {
  throw new Error("Built public manifest is not the governed adaptive-v2 Top 100 release");
}

const prohibited = [
  "internal/research-context",
  "internal/workpacks",
  "data-internal",
  "working-geometry",
  "contextual_unverified",
  "generatedPersona",
  "likelyRhythm",
  "drive.google.com",
  "/Users/",
];
const textExtensions = new Set([".html", ".js", ".css", ".json", ".geojson", ".txt"]);

for (const path of files.filter((candidate) => textExtensions.has(extname(candidate)))) {
  const text = await readFile(path, "utf8");
  for (const marker of prohibited) {
    if (text.includes(marker)) throw new Error(`Public build leaks ${marker}: ${relative(root, path)}`);
  }
}

console.log(`Built-site verification passed: ${files.length} files, ${manifest.locales.length} locales, strict noindex`);
