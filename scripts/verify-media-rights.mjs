// Media rights and description gate.
//
// Every hero on the site is hotlinked from Wikimedia Commons and carries a
// credit, a licence URL and confirmed_reusable status — that part holds, and
// this gate keeps it holding. What does not hold is alt text: all 40 heroes in
// the two published releases fall back to the locale name, so a screen reader
// hears "Wat Arun" where a sighted reader sees the temple from the river.
//
// Alt text cannot be invented from a filename, so the backlog is declared as a
// count rather than pretended away. Adding a hero without alt pushes the count
// past the baseline and fails the build; writing alt for existing ones lowers
// the count and the baseline must then be lowered too.
//
// Usage: node scripts/verify-media-rights.mjs [--json]

import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
export const MEDIA_POLICY_PATH = "public/data/schema/media-policy.json";
const RELEASES_DIR = "public/data/releases";

const REQUIRED_FIELDS = ["url", "sourceUrl", "credit", "licenseUrl"];

export function heroOf(document) {
  return document?.media?.hero || document?.body?.supportedModules?.media?.hero || null;
}

export function figuresOf(document) {
  const figures = document?.media?.figures;
  return Array.isArray(figures) ? figures : [];
}

function hasText(value) {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "object") return Object.values(value).some((entry) => typeof entry === "string" && entry.trim().length > 0);
  return false;
}

export async function auditMedia({ root = projectRoot } = {}) {
  const policyPath = join(root, MEDIA_POLICY_PATH);
  const policy = existsSync(policyPath)
    ? JSON.parse(await readFile(policyPath, "utf8"))
    : { altBacklogBaseline: 0 };

  const releasesRoot = join(root, RELEASES_DIR);
  const releases = existsSync(releasesRoot)
    ? (await readdir(releasesRoot, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];

  const rightsFailures = [];
  const missingAlt = [];
  const coverage = [];
  // slug -> releases that carried a rights-cleared hero, so a hero that
  // disappears between releases is visible as a regression rather than as an
  // absence nobody can date.
  const heroHistory = new Map();
  const localeHistory = new Map();

  for (const release of releases.slice().sort()) {
    const localesDir = join(releasesRoot, release, "locales");
    if (!existsSync(localesDir)) continue;
    const files = (await readdir(localesDir)).filter((name) => name.endsWith(".json")).sort();
    let heroes = 0;
    for (const file of files) {
      const document = JSON.parse(await readFile(join(localesDir, file), "utf8"));
      const slugForHistory = document?.locale?.slug || file;
      if (!localeHistory.has(slugForHistory)) localeHistory.set(slugForHistory, new Set());
      localeHistory.get(slugForHistory).add(release);
      const hero = heroOf(document);
      if (hero && hero.usageRightsStatus === "confirmed_reusable") {
        if (!heroHistory.has(slugForHistory)) heroHistory.set(slugForHistory, new Map());
        heroHistory.get(slugForHistory).set(release, hero);
      }
      if (!hero) continue;
      heroes += 1;
      const slug = document?.locale?.slug || file;
      const missing = REQUIRED_FIELDS.filter((field) => !hasText(hero[field]));
      if (missing.length) rightsFailures.push({ release, slug, problem: `missing ${missing.join(", ")}` });
      if (hero.usageRightsStatus !== "confirmed_reusable") {
        rightsFailures.push({ release, slug, problem: `usageRightsStatus is ${hero.usageRightsStatus || "unset"}, not confirmed_reusable` });
      }
      if (!hasText(hero.alt)) missingAlt.push({ release, slug });
    }
    // In-body figures: same rights bar, but alt is a hard requirement — a
    // figure ships only if someone described the actual frame.
    for (const file of files) {
      const document = JSON.parse(await readFile(join(localesDir, file), "utf8"));
      for (const [index, figure] of figuresOf(document).entries()) {
        const slug = document?.locale?.slug || file;
        const label = `${slug} figure[${index}]`;
        const missing = REQUIRED_FIELDS.filter((field) => !hasText(figure[field]));
        if (missing.length) rightsFailures.push({ release, slug: label, problem: `missing ${missing.join(", ")}` });
        if (figure.usageRightsStatus !== "confirmed_reusable") {
          rightsFailures.push({ release, slug: label, problem: `usageRightsStatus is ${figure.usageRightsStatus || "unset"}` });
        }
        if (!hasText(figure.alt)) rightsFailures.push({ release, slug: label, problem: "figure without alt — figures have no alt backlog, they simply may not ship" });
      }
    }
    coverage.push({ release, locales: files.length, heroes });
  }

  const baseline = Number(policy.altBacklogBaseline) || 0;
  const altOverBaseline = missingAlt.length > baseline;
  const baselineTooHigh = missingAlt.length < baseline;

  // A hero that was rights-cleared in an earlier release and is missing from a
  // later one, for a locale that still exists, is dropped work — the licence
  // check was already paid for.
  const sortedReleases = releases.slice().sort();
  const latest = sortedReleases[sortedReleases.length - 1];
  const carryForwardLosses = [];
  if (latest) {
    for (const [slug, byRelease] of heroHistory) {
      if (byRelease.has(latest)) continue;
      if (!localeHistory.get(slug)?.has(latest)) continue;
      const previous = [...byRelease.keys()].sort().pop();
      carryForwardLosses.push({ slug, lastSeenIn: previous, missingFrom: latest });
    }
  }
  carryForwardLosses.sort((left, right) => left.slug.localeCompare(right.slug));
  const lossBaseline = Number(policy.heroCarryForwardLossBaseline) || 0;
  const lossesOverBaseline = carryForwardLosses.length > lossBaseline;
  const lossBaselineTooHigh = carryForwardLosses.length < lossBaseline;

  return {
    ok: rightsFailures.length === 0
      && !altOverBaseline && !baselineTooHigh
      && !lossesOverBaseline && !lossBaselineTooHigh,
    coverage,
    rightsFailures,
    missingAlt,
    baseline,
    altOverBaseline,
    baselineTooHigh,
    carryForwardLosses,
    lossBaseline,
    lossesOverBaseline,
    lossBaselineTooHigh,
    policy,
  };
}

function report(result) {
  const lines = ["Media rights gate:"];
  for (const entry of result.coverage) {
    const percent = entry.locales ? Math.round((entry.heroes / entry.locales) * 100) : 0;
    lines.push(`  ${entry.release}: ${entry.heroes} of ${entry.locales} locales have a hero (${percent}%)`);
  }
  lines.push(`  rights complete on ${result.coverage.reduce((sum, entry) => sum + entry.heroes, 0) - result.rightsFailures.length} hero(es)`);
  for (const failure of result.rightsFailures) {
    lines.push(`  FAIL ${failure.slug} (${failure.release}): ${failure.problem}`);
  }
  lines.push(`  heroes without alt text: ${result.missingAlt.length} (declared baseline ${result.baseline})`);
  if (result.altOverBaseline) {
    const extra = result.missingAlt.slice(result.baseline).map((entry) => entry.slug).join(", ");
    lines.push(`  FAIL alt backlog grew past the declared baseline. Write alt text or raise the baseline deliberately. Newest without alt: ${extra}`);
  }
  if (result.baselineTooHigh) {
    lines.push(`  FAIL the baseline is now higher than the real backlog — lower altBacklogBaseline to ${result.missingAlt.length} in ${MEDIA_POLICY_PATH}`);
  }
  lines.push(`  rights-cleared heroes lost since an earlier release: ${result.carryForwardLosses.length} (declared baseline ${result.lossBaseline})`);
  for (const loss of result.carryForwardLosses.slice(0, 40)) {
    lines.push(`      ${loss.slug} — had a cleared hero in ${loss.lastSeenIn}, none in ${loss.missingFrom}`);
  }
  if (result.lossesOverBaseline) {
    lines.push("  FAIL more cleared heroes were dropped than declared. Carry them forward or raise the baseline deliberately.");
  }
  if (result.lossBaselineTooHigh) {
    lines.push(`  FAIL fewer losses than declared — lower heroCarryForwardLossBaseline to ${result.carryForwardLosses.length} in ${MEDIA_POLICY_PATH}`);
  }
  lines.push(result.ok ? "Media rights gate passed." : "Media rights gate FAILED — deploy blocked.");
  return lines.join("\n");
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const result = await auditMedia();
  if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else console.log(report(result));
  process.exit(result.ok ? 0 : 1);
}
