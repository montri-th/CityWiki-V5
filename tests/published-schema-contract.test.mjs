// The gate that was missing.
//
// Before this round, public/data/schema/citywiki-adaptive-public-locale-v2.schema.json
// was never opened by any script or test. verify-public-release.mjs compared the
// schemaVersion *string* and stopped there, so 100/100 payloads of the shipped
// release violated the schema they declared while the suite reported 51/51 green.
//
// These tests hold the gate to behaviour, not to wording: they run the validator
// over throwaway fixtures and assert it actually rejects what it should.

import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, cp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { validateReleases, SCHEMA_PATH, EXCEPTIONS_PATH, loadExceptions } from "../scripts/verify-published-schema.mjs";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const LIVE_RELEASE = "citywiki-bangkok-top100-quality-max-v1-2026-08-11";

// A fixture root holding one real payload, so mutations exercise the real schema.
async function fixtureRoot(mutate, exceptions = { exceptions: [] }) {
  const root = await mkdtemp(join(tmpdir(), "citywiki-schema-"));
  await mkdir(join(root, "public/data/schema"), { recursive: true });
  await mkdir(join(root, "public/data/releases/test-release/locales"), { recursive: true });
  await cp(join(projectRoot, SCHEMA_PATH), join(root, SCHEMA_PATH));

  const sourcePath = join(projectRoot, "public/data/releases", LIVE_RELEASE, "locales");
  const { readdir } = await import("node:fs/promises");
  const names = (await readdir(sourcePath)).filter((name) => name.endsWith(".json"));
  let document = null;
  for (const name of names) {
    const candidate = JSON.parse(await readFile(join(sourcePath, name), "utf8"));
    // Pick a payload that currently passes, so any failure comes from the mutation.
    const probe = await validateReleases({ root: projectRoot });
    const failingSlugs = new Set(probe.accepted.concat(probe.failures).map((entry) => entry.slug));
    if (!failingSlugs.has(candidate.locale.slug)) { document = candidate; break; }
  }
  assert.ok(document, "expected at least one payload that passes the published schema");
  const mutated = mutate ? mutate(structuredClone(document)) : document;
  await writeFile(join(root, "public/data/releases/test-release/locales/fixture.json"), JSON.stringify(mutated, null, 2));
  await writeFile(join(root, EXCEPTIONS_PATH), JSON.stringify(exceptions, null, 2));
  return { root, slug: mutated.locale.slug };
}

test("the gate opens the published schema and accepts a conforming payload", async () => {
  const { root } = await fixtureRoot(null);
  const result = await validateReleases({ root, today: "2026-08-11" });
  assert.equal(result.checked, 1);
  assert.equal(result.ok, true, `a known-good payload must pass: ${JSON.stringify(result.failures)}`);
});

test("the gate rejects a payload that breaks the schema", async () => {
  const { root } = await fixtureRoot((document) => {
    delete document.evidence.sourceCount;
    return document;
  });
  const result = await validateReleases({ root, today: "2026-08-11" });
  assert.equal(result.ok, false, "a payload missing a required field must block the build");
  assert.equal(result.failures.length, 1);
  assert.ok(
    result.failures[0].rules.some((rule) => rule.includes("sourceCount")),
    `the failure must name the broken rule, got ${JSON.stringify(result.failures[0].rules)}`,
  );
});

test("the gate rejects an unknown field rather than ignoring it", async () => {
  const { root } = await fixtureRoot((document) => {
    document.body.somethingNobodyDeclared = true;
    return document;
  });
  const result = await validateReleases({ root, today: "2026-08-11" });
  assert.equal(result.ok, false, "additionalProperties must stay closed, otherwise drift returns silently");
});

test("an exception only covers the exact rules it was recorded for", async () => {
  const broken = (document) => {
    delete document.evidence.sourceCount;
    return document;
  };
  const { slug } = await fixtureRoot(broken);

  const matching = await fixtureRoot(broken, {
    exceptions: [{ release: "test-release", slug, rules: ["/evidence required:sourceCount"], reason: "test", owner: "test", reviewBy: "2099-01-01" }],
  });
  const covered = await validateReleases({ root: matching.root, today: "2026-08-11" });
  assert.equal(covered.ok, true, "an exception pinned to the actual rule should hold the build open");

  const mismatched = await fixtureRoot(broken, {
    exceptions: [{ release: "test-release", slug, rules: ["/quality/gaps/* required:riskTh"], reason: "test", owner: "test", reviewBy: "2099-01-01" }],
  });
  const uncovered = await validateReleases({ root: mismatched.root, today: "2026-08-11" });
  assert.equal(uncovered.ok, false, "an exception recorded for a different rule must not absorb a new failure");
});

test("an exception that no longer applies blocks the build so the list can only shrink", async () => {
  const { slug } = await fixtureRoot(null);
  const { root } = await fixtureRoot(null, {
    exceptions: [{ release: "test-release", slug, rules: ["/evidence required:sourceCount"], reason: "already fixed", owner: "test", reviewBy: "2099-01-01" }],
  });
  const result = await validateReleases({ root, today: "2026-08-11" });
  assert.equal(result.ok, false, "a stale exception must be deleted, not left behind");
  assert.equal(result.staleExceptions.length, 1);
});

test("an exception past its review date blocks the build", async () => {
  const broken = (document) => { delete document.evidence.sourceCount; return document; };
  const { slug } = await fixtureRoot(broken);
  const { root } = await fixtureRoot(broken, {
    exceptions: [{ release: "test-release", slug, rules: ["/evidence required:sourceCount"], reason: "test", owner: "test", reviewBy: "2026-01-01" }],
  });
  const result = await validateReleases({ root, today: "2026-08-11" });
  assert.equal(result.ok, false, "debt cannot outlive its review date silently");
  assert.equal(result.expiredExceptions.length, 1);
});

test("every declared exception names a reason, an owner and a review date", async () => {
  for (const entry of await loadExceptions()) {
    assert.ok(entry.release && entry.slug, "an exception must identify the payload it covers");
    assert.ok(Array.isArray(entry.rules) && entry.rules.length, `${entry.slug}: an exception must pin the rules it covers`);
    assert.ok(entry.reason && entry.reason.length > 30, `${entry.slug}: an exception needs a reason a reviewer can judge`);
    assert.ok(entry.owner, `${entry.slug}: an exception needs an owner`);
    assert.match(entry.reviewBy || "", /^\d{4}-\d{2}-\d{2}$/, `${entry.slug}: an exception needs a review date`);
  }
});

test("the shipped releases pass the gate as currently declared", async () => {
  const result = await validateReleases({ root: projectRoot, today: "2026-08-11" });
  assert.equal(result.ok, true, `published payloads must pass or be explicitly excepted:\n${JSON.stringify(result.failures, null, 2)}`);
  assert.ok(result.checked >= 200, `the gate must cover every release, checked ${result.checked}`);
});

test("the gate is wired into the commands that ship and test the release", async () => {
  const packageJson = JSON.parse(await readFile(join(projectRoot, "package.json"), "utf8"));
  for (const script of ["build", "test"]) {
    assert.match(
      packageJson.scripts[script],
      /verify-published-schema\.mjs/,
      `npm run ${script} must invoke the schema gate; an unwired gate is what let 0/100 ship green`,
    );
  }
});
