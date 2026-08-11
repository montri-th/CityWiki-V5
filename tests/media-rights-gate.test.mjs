// Media rights, alt text, and the carry-forward regression.
//
// Rights hold: all 40 published heroes carry credit, licence and
// confirmed_reusable. Two things do not, and both are declared as counts so
// they cannot grow quietly:
//   - every hero falls back to the locale name for alt text
//   - the adaptive-v2 release carried 35 cleared heroes, quality-max kept 5,
//     and the 30 dropped locales all still exist
//
// The second one is why three of the five audited pages show a flat colour
// where a rights-cleared photograph was already available.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditMedia, heroOf, MEDIA_POLICY_PATH } from "../scripts/verify-media-rights.mjs";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));

test("every published hero carries usable rights", async () => {
  const result = await auditMedia();
  assert.deepEqual(
    result.rightsFailures,
    [],
    "a hero without credit, licence or confirmed reuse must never ship — this is the one media rule with no backlog",
  );
});

test("the alt backlog is declared and cannot grow", async () => {
  const result = await auditMedia();
  assert.equal(result.altOverBaseline, false, `${result.missingAlt.length} heroes lack alt against a baseline of ${result.baseline}`);
  assert.equal(result.baselineTooHigh, false, "alt was written for some heroes — lower the baseline in the same commit");
});

test("dropped rights-cleared heroes are counted, not forgotten", async () => {
  const result = await auditMedia();
  assert.equal(result.lossesOverBaseline, false, "more cleared heroes were dropped than declared");
  assert.equal(result.lossBaselineTooHigh, false, "heroes were carried forward — lower the loss baseline in the same commit");
  const lost = new Set(result.carryForwardLosses.map((entry) => entry.slug));
  for (const slug of ["sao-chingcha", "kadi-chine", "klongtoei-market"]) {
    assert.ok(lost.has(slug), `${slug} was audited as having no photograph; it should still be tracked as a carry-forward loss until restored`);
  }
});

test("the policy file explains each backlog and who owns it", async () => {
  const policy = JSON.parse(await readFile(join(projectRoot, MEDIA_POLICY_PATH), "utf8"));
  for (const key of ["altBacklogBaseline", "altBacklogOwner", "altBacklogReviewBy", "heroCarryForwardLossBaseline", "heroCarryForwardOwner", "heroCarryForwardReviewBy"]) {
    assert.ok(policy[key] !== undefined, `media policy must declare ${key}`);
  }
  assert.match(policy.altBacklogReviewBy, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(policy.heroCarryForwardReviewBy, /^\d{4}-\d{2}-\d{2}$/);
});

test("heroOf finds a hero wherever the payload puts it", () => {
  assert.equal(heroOf({ media: { hero: { url: "a" } } }).url, "a");
  assert.equal(heroOf({ body: { supportedModules: { media: { hero: { url: "b" } } } } }).url, "b");
  assert.equal(heroOf({ body: {} }), null);
});

test("the media gate runs in the commands that ship and test the release", async () => {
  const packageJson = JSON.parse(await readFile(join(projectRoot, "package.json"), "utf8"));
  for (const script of ["build", "test"]) {
    assert.match(packageJson.scripts[script], /verify-media-rights\.mjs/, `npm run ${script} must invoke the media gate`);
  }
});
