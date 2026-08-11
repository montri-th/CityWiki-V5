// Restores rights-cleared heroes that an earlier published release carried and
// a later one dropped.
//
// This copies a media record the project already verified — same url,
// sourceUrl, credit, licenceUrl and confirmed_reusable status — from the
// release that last held it. It does not find new images and does not write
// alt text; a restored hero still counts against the alt backlog.
//
// Dry run by default, because it edits published payloads.
//
//   node scripts/restore-hero-carryforward.mjs --dry-run
//   node scripts/restore-hero-carryforward.mjs --apply
//   node scripts/restore-hero-carryforward.mjs --apply --locale=sao-chingcha

import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const RELEASES_DIR = join(projectRoot, "public/data/releases");

const apply = process.argv.includes("--apply");
const only = new Set(
  process.argv.filter((arg) => arg.startsWith("--locale=")).map((arg) => arg.slice("--locale=".length)),
);

async function loadRelease(release) {
  const localesDir = join(RELEASES_DIR, release, "locales");
  if (!existsSync(localesDir)) return [];
  const files = (await readdir(localesDir)).filter((name) => name.endsWith(".json")).sort();
  const documents = [];
  for (const file of files) {
    const path = join(localesDir, file);
    documents.push({ path, file, document: JSON.parse(await readFile(path, "utf8")) });
  }
  return documents;
}

const heroOf = (document) => document?.media?.hero || document?.body?.supportedModules?.media?.hero || null;

const releases = (await readdir(RELEASES_DIR, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (releases.length < 2) {
  console.log("Nothing to carry forward: fewer than two published releases.");
  process.exit(0);
}

const target = releases[releases.length - 1];
const targetDocuments = await loadRelease(target);

// Most recent source of a cleared hero per slug, excluding the target itself.
const clearedBySlug = new Map();
for (const release of releases.filter((name) => name !== target)) {
  for (const { document } of await loadRelease(release)) {
    const hero = heroOf(document);
    if (hero?.usageRightsStatus === "confirmed_reusable") {
      clearedBySlug.set(document.locale.slug, { release, hero });
    }
  }
}

const planned = [];
for (const entry of targetDocuments) {
  const slug = entry.document.locale.slug;
  if (only.size && !only.has(slug)) continue;
  if (heroOf(entry.document)) continue;
  const candidate = clearedBySlug.get(slug);
  if (!candidate) continue;
  planned.push({ ...entry, slug, from: candidate.release, hero: candidate.hero });
}

console.log(`Target release: ${target}`);
console.log(`Locales that lost a rights-cleared hero: ${planned.length}`);
for (const item of planned) {
  console.log(`  ${item.slug.padEnd(38)} restore from ${item.from}`);
  console.log(`      ${item.hero.credit}`);
}

if (!planned.length) process.exit(0);

if (!apply) {
  console.log("\nDry run. Nothing written. Re-run with --apply to restore these media records.");
  console.log("After applying: lower heroCarryForwardLossBaseline and raise altBacklogBaseline in");
  console.log("public/data/schema/media-policy.json, then run npm test.");
  process.exit(0);
}

for (const item of planned) {
  const next = { ...item.document };
  next.media = { ...(next.media || {}), hero: item.hero };
  await writeFile(item.path, `${JSON.stringify(next, null, 2)}\n`, "utf8");
}
console.log(`\nRestored ${planned.length} hero record(s).`);
console.log("Now update public/data/schema/media-policy.json:");
console.log(`  heroCarryForwardLossBaseline -> ${0}`);
console.log("  altBacklogBaseline -> re-run scripts/verify-media-rights.mjs and use the reported count");
