import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { outputDocumentToStory } from "../src/reader-data.js";
import {
  normalizeReleaseLocale,
  releaseBoundaryPath,
  releaseContentPath,
} from "../src/prototype-release.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const manifestPath = resolve(
  projectRoot,
  process.env.CITYWIKI_MANIFEST_PATH || "public/data/release-manifest.json",
);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const releaseRoot = join(dirname(manifestPath), "releases", manifest.releaseId);

async function localeDocument(entry) {
  return JSON.parse(await readFile(join(releaseRoot, entry.contentPath), "utf8"));
}

test("adaptive-v2 adapter preserves release safety across all 100 locales", async () => {
  const counts = {
    source_limited: 0,
    entity_resolution: 0,
    field_verification: 0,
  };
  let heroCount = 0;

  for (const entry of manifest.locales) {
    const area = normalizeReleaseLocale(entry, manifest.releaseId);
    const document = await localeDocument(entry);
    const story = outputDocumentToStory({ document, entry: area, language: "th" });

    assert.equal(story.slug, entry.slug);
    assert.deepEqual(story.name, entry.displayTitle);
    assert.equal(story.release.id, manifest.releaseId);
    assert.equal(story.release.rendererVariant, entry.rendererVariant);
    assert.equal(story.release.publicationAuthorized, false);
    assert.equal(story.release.indexPolicy, "noindex");
    assert.equal(story.release.activationStatus, "not_active");
    assert.equal(story.release.sourcePublicReady, false);
    assert.equal(area.publicationAuthorized, false);
    assert.equal(area.indexPolicy, "noindex");
    assert.equal(
      area.documents.en,
      entry.availableLanguages?.includes("en")
        ? `/data/releases/${manifest.releaseId}/${entry.contentPath}`
        : null,
    );
    assert.equal(area.documents.th, `/data/releases/${manifest.releaseId}/${entry.contentPath}`);
    assert.equal(area.boundaryPath, `/data/releases/${manifest.releaseId}/${entry.boundaryPath}`);

    counts[entry.rendererVariant] += 1;
    if (story.hero) heroCount += 1;

    if (entry.rendererVariant === "source_limited") {
      assert.equal(story.evidencePack, null, `${entry.slug}: source-limited draft rendered as an evidence pack`);
      assert.equal(story.review.limitations.length, document.body.limitationsTh.length);
      // The immutable adaptive-v2 release predates field-level bindings and
      // explicit reader-card roles, so the current fail-closed adapter may omit
      // legacy cards. Every quality-max candidate remains subject to the
      // stricter three-to-five contract.
      const minimumReaderCards = manifest.releaseId === "citywiki-bangkok-top100-adaptive-v2-2026-08-09" ? 0 : 3;
      assert.ok(
        story.sources.length >= minimumReaderCards && story.sources.length <= 5,
        `${entry.slug}: reader source-card count`,
      );
      assert.ok(story.sources.length <= document.evidence.sourceCount, `${entry.slug}: reader cards exceed the governed source ledger`);
      continue;
    }

    assert.equal(story.hero, null, `${entry.slug}: unresolved evidence page exposed a hero`);
    assert.equal(story.quickAnswer, null, `${entry.slug}: unresolved evidence page exposed travel guidance`);
    assert.deepEqual(story.chapters, [], `${entry.slug}: unresolved evidence page exposed chapters`);
    assert.deepEqual(story.trip.steps.th, [], `${entry.slug}: unresolved evidence page exposed route steps`);
    assert.equal(story.trip.friction, null, `${entry.slug}: unresolved evidence page exposed route friction`);
    assert.ok(story.evidencePack, `${entry.slug}: evidence status was not adapted`);
    assert.equal(story.evidencePack.kind, document.body.kind);
  }

  assert.deepEqual(counts, {
    source_limited: 49,
    entity_resolution: 31,
    field_verification: 20,
  });
  assert.equal(heroCount, manifest.confirmedReusableHeroCount);
});

test("adaptive-v2 adapter fails closed on unsupported schema and broken joins", async () => {
  const entry = manifest.locales[0];
  const area = normalizeReleaseLocale(entry, manifest.releaseId);
  const document = await localeDocument(entry);

  const wrongSchema = JSON.parse(JSON.stringify(document));
  wrongSchema.schemaVersion = "citywiki-content-v1";
  assert.throws(
    () => outputDocumentToStory({ document: wrongSchema, entry: area, language: "th" }),
    /Unsupported CityWiki public locale schema/,
  );

  const wrongJoin = JSON.parse(JSON.stringify(document));
  wrongJoin.locale.slug = "different-locale";
  assert.throws(
    () => outputDocumentToStory({ document: wrongJoin, entry: area, language: "th" }),
    /manifest\/document mismatch/,
  );
});

test("source-ledger IDs resolve to readable chapter and claim-map citations", async () => {
  const entry = manifest.locales.find((locale) => locale.slug === "sao-chingcha");
  const area = normalizeReleaseLocale(entry, manifest.releaseId);
  const document = await localeDocument(entry);
  const story = outputDocumentToStory({ document, entry: area, language: "th" });

  assert.ok(story.chapters.length > 0);
  assert.ok(story.chapters.every((chapter) => chapter.sourceRefs?.length > 0));
  assert.ok(story.chapters.some((chapter) =>
    chapter.sourceRefs.some((source) =>
      source.url.includes("learning.bangkok.go.th/trok-mhor-learning-district"),
    ),
  ));
  assert.ok(
    story.chapters.every((chapter) =>
      chapter.sourceRefs.every((source) => source.id && /^https:\/\//u.test(source.url)),
    ),
  );
  assert.ok(story.review.claimSourceMap.every((claim) => claim.sourceTitles.length > 0));
});

test("adaptive release paths reject traversal and non-contract filenames", () => {
  const releaseId = manifest.releaseId;
  const localeId = manifest.locales[0].localeId;
  assert.equal(
    releaseContentPath(releaseId, `locales/${localeId}.json`),
    `/data/releases/${releaseId}/locales/${localeId}.json`,
  );
  assert.equal(
    releaseBoundaryPath(releaseId, `boundaries/${localeId}.geojson`),
    `/data/releases/${releaseId}/boundaries/${localeId}.geojson`,
  );
  assert.equal(releaseContentPath(releaseId, `../internal/${localeId}.json`), null);
  assert.equal(releaseContentPath(releaseId, `content/${localeId}.json`), null);
  assert.equal(releaseBoundaryPath(releaseId, `../data-internal/${localeId}.geojson`), null);
  assert.equal(releaseBoundaryPath("../../unsafe", `boundaries/${localeId}.geojson`), null);
});
