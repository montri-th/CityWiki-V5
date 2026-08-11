// Validates every published locale payload against the published JSON Schema.
//
// Why this exists: verify-public-release.mjs only string-compared the
// schemaVersion field, and nothing in the repository ever loaded
// citywiki-adaptive-public-locale-v2.schema.json. The suite reported 51/51
// green while 100/100 payloads of the shipped release failed the schema they
// claimed to conform to. A gate that never opens the contract is not a gate.
//
// Known debt is declared in schema-exceptions.json, pinned to the exact rules
// that fail. An excepted locale that starts failing a *different* rule still
// fails the build, and an exception that no longer applies fails it too, so the
// list can only shrink.
//
// Usage:  node scripts/verify-published-schema.mjs [--json]

import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));

export const SCHEMA_PATH = "public/data/schema/citywiki-adaptive-public-locale-v2.schema.json";
export const EXCEPTIONS_PATH = "public/data/schema/schema-exceptions.json";
const RELEASES_DIR = "public/data/releases";

// A failing payload is identified by the set of rule paths it breaks, so an
// exception cannot silently absorb a new kind of failure.
function ruleKey(error) {
  const path = error.instancePath.replace(/\/\d+/g, "/*") || "/";
  const detail = error.params?.missingProperty
    ? `:${error.params.missingProperty}`
    : error.params?.additionalProperty
      ? `:${error.params.additionalProperty}`
      : "";
  return `${path} ${error.keyword}${detail}`;
}

// body is discriminated on kind, so the only errors without information of
// their own are the combinator wrappers, which merely restate that a child
// failed. Everything else is a real rule and must be reported.
const WRAPPER_KEYWORDS = new Set(["if", "then", "else", "oneOf", "anyOf", "allOf"]);
function meaningfulErrors(errors) {
  return errors.filter((error) => !WRAPPER_KEYWORDS.has(error.keyword));
}

export async function loadExceptions(root = projectRoot) {
  const path = join(root, EXCEPTIONS_PATH);
  if (!existsSync(path)) return [];
  const parsed = JSON.parse(await readFile(path, "utf8"));
  return Array.isArray(parsed.exceptions) ? parsed.exceptions : [];
}

export async function validateReleases({ root = projectRoot, today = null } = {}) {
  const schemaPath = join(root, SCHEMA_PATH);
  if (!existsSync(schemaPath)) {
    return { ok: false, checked: 0, failures: [{ release: "-", slug: "-", rules: [`missing schema file: ${SCHEMA_PATH}`] }], staleExceptions: [], expiredExceptions: [] };
  }
  const schema = JSON.parse(await readFile(schemaPath, "utf8"));
  const ajv = new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);

  const exceptions = await loadExceptions(root);
  const exceptionFor = (release, slug) =>
    exceptions.find((entry) => entry.release === release && entry.slug === slug);

  const releasesRoot = join(root, RELEASES_DIR);
  const releases = existsSync(releasesRoot)
    ? (await readdir(releasesRoot, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];

  const failures = [];
  const accepted = [];
  let checked = 0;

  for (const release of releases) {
    const localesDir = join(releasesRoot, release, "locales");
    if (!existsSync(localesDir)) continue;
    const files = (await readdir(localesDir)).filter((name) => name.endsWith(".json")).sort();
    for (const file of files) {
      const document = JSON.parse(await readFile(join(localesDir, file), "utf8"));
      checked += 1;
      if (validate(document)) continue;
      const slug = document?.locale?.slug || file;
      const rules = [...new Set(meaningfulErrors(validate.errors).map(ruleKey))].sort();
      if (!rules.length) continue;
      const exception = exceptionFor(release, slug);
      const covered = exception && JSON.stringify([...exception.rules].sort()) === JSON.stringify(rules);
      if (covered) accepted.push({ release, slug, rules, exception });
      else failures.push({ release, slug, file, rules, exception: exception ? "rules changed since the exception was recorded" : null });
    }
  }

  // An exception that no longer matches a real failure must be deleted, so the
  // list cannot quietly outlive the problem it documented.
  const acceptedKeys = new Set(accepted.map((entry) => `${entry.release}::${entry.slug}`));
  const failureKeys = new Set(failures.map((entry) => `${entry.release}::${entry.slug}`));
  const staleExceptions = exceptions.filter(
    (entry) => !acceptedKeys.has(`${entry.release}::${entry.slug}`) && !failureKeys.has(`${entry.release}::${entry.slug}`),
  );

  const now = today || new Date().toISOString().slice(0, 10);
  const expiredExceptions = exceptions.filter((entry) => entry.reviewBy && entry.reviewBy < now);

  return {
    ok: failures.length === 0 && staleExceptions.length === 0 && expiredExceptions.length === 0,
    checked,
    accepted,
    failures,
    staleExceptions,
    expiredExceptions,
  };
}

function report(result) {
  const lines = [];
  lines.push(`Published-schema gate: ${result.checked} locale payloads checked against ${SCHEMA_PATH}`);
  if (result.accepted?.length) {
    lines.push(`  ${result.accepted.length} declared exception(s) still matching their recorded rules:`);
    for (const entry of result.accepted) {
      lines.push(`    - ${entry.slug} (${entry.release}) :: ${entry.rules.join("; ")} — review by ${entry.exception.reviewBy || "unset"}`);
    }
  }
  for (const failure of result.failures) {
    lines.push(`  FAIL ${failure.slug} (${failure.release})`);
    for (const rule of failure.rules) lines.push(`        ${rule}`);
    if (failure.exception) lines.push(`        note: ${failure.exception}`);
  }
  for (const entry of result.staleExceptions) {
    lines.push(`  STALE EXCEPTION ${entry.slug} (${entry.release}) no longer fails — delete it from ${EXCEPTIONS_PATH}`);
  }
  for (const entry of result.expiredExceptions) {
    lines.push(`  EXPIRED EXCEPTION ${entry.slug} (${entry.release}) was due ${entry.reviewBy}`);
  }
  lines.push(result.ok ? "Published-schema gate passed." : "Published-schema gate FAILED — deploy blocked.");
  return lines.join("\n");
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  const result = await validateReleases();
  if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else console.log(report(result));
  process.exit(result.ok ? 0 : 1);
}
