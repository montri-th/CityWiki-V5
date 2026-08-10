import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { outputDocumentToStory } from "../src/reader-data.js";
import { localizedPrototypeStatus } from "../src/prototype-release.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const releaseRoot = join(
  projectRoot,
  "working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09",
);

const locales = Object.freeze([
  {
    localeId: "e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4",
    slug: "rang-nam",
    outputType: "source_limited_planning_draft",
    boundarySha256: "7307c752437722a4bd0eebde08dfbd80ceb00c40a63e30a551ef659d15d7c54a",
  },
  {
    localeId: "8f734935-c733-45b7-98c5-821f02cb059c",
    slug: "rajmontri-south",
    outputType: "field_verification_pack",
    boundarySha256: "c7f364bb458988387fdb9caecae3c09935a6b929245f1c5a04241e98ad2515e3",
  },
  {
    localeId: "a15f763a-1b41-411a-83c6-fafd2e485d33",
    slug: "lat-mayom",
    outputType: "entity_resolution_pack",
    boundarySha256: "595534652312475cf85b06a7869c39642d1f1f473f22cfec3faa75135c840654",
  },
  {
    localeId: "72f4cc35-4296-467b-9bee-f48df4f886f3",
    slug: "wachira-dhammasatit",
    outputType: "entity_resolution_pack",
    boundarySha256: "48a7b568a35fffda3860193689152fa2dba530dd675e8a2021802f92b49be8ec",
  },
  {
    localeId: "71432a68-7978-4d55-9306-049d6109276e",
    slug: "suan-luang-rama-ix",
    outputType: "source_limited_planning_draft",
    boundarySha256: "d6a89d9a29f048706594cfaa3a051d3d03fb535fac8655e2d12163d48eb98739",
  },
]);

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const unique = (items) => [...new Set(items)];
const sorted = (items) => [...items].sort();

async function localePage(localeId) {
  return JSON.parse(await readFile(join(releaseRoot, "locales", `${localeId}.json`), "utf8"));
}

function canonicalSources(page, claimIds) {
  const claimMap = new Map(
    page.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]),
  );
  return unique(claimIds.flatMap((claimId) => {
    const sourceIds = claimMap.get(claimId);
    assert.ok(sourceIds, `${page.locale.slug}: canonical claim ${claimId}`);
    return sourceIds;
  }));
}

function citedMaterialRows(story, language) {
  return [
    ...(story.opening.paragraphs[language] || []),
    ...(story.chapters || []),
    ...["knownItems", "reasonItems", "safeItems", "questionItems", "nextItems"]
      .flatMap((key) => story.evidencePack?.[key] || []),
    ...(story.faqs || []),
  ].filter((row) => row.sourceRefs?.length);
}

test("C10 exact reader keeps canonical claims, source unions and HTTPS refs on all 92 cited rows", async () => {
  let citedRowCount = 0;

  for (const locale of locales) {
    const page = await localePage(locale.localeId);
    for (const language of ["th", "en"]) {
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: locale.localeId, slug: locale.slug },
        language,
      });
      const rows = citedMaterialRows(story, language);
      const expectedRows = locale.outputType === "source_limited_planning_draft"
        ? 10
        : locale.outputType === "entity_resolution_pack" ? 8 : 10;
      assert.equal(rows.length, expectedRows, `${locale.slug}/${language}: cited material row count`);
      citedRowCount += rows.length;

      for (const [index, row] of rows.entries()) {
        assert.ok(row.claimIds?.length, `${locale.slug}/${language}/${index}: claimIds`);
        const expectedSources = canonicalSources(page, row.claimIds);
        assert.deepEqual(sorted(row.sourceIds), sorted(expectedSources), `${locale.slug}/${language}/${index}: sourceIds`);
        assert.deepEqual(
          sorted(row.sourceRefs.map((source) => source.id)),
          sorted(expectedSources),
          `${locale.slug}/${language}/${index}: sourceRefs`,
        );
        assert.ok(
          row.sourceRefs.every((source) => /^https:\/\//u.test(source.url)),
          `${locale.slug}/${language}/${index}: HTTPS sourceRefs`,
        );
      }
    }
  }

  assert.equal(citedRowCount, 92);
});

test("C10 generated material rows carry explicit claim and source identity before reader projection", async () => {
  for (const locale of locales) {
    const page = await localePage(locale.localeId);
    const localized = page.body.localizedContent.en;

    if (locale.outputType === "source_limited_planning_draft") {
      for (const modules of [page.body.supportedModules, localized.supportedModules]) {
        for (const row of [...modules.story.paragraphs, ...modules.story.chapters]) {
          assert.equal(typeof row, "object", `${locale.slug}: material row object`);
          assert.ok(row.claimIds?.length, `${locale.slug}: raw claimIds`);
          assert.deepEqual(sorted(row.sourceIds), sorted(canonicalSources(page, row.claimIds)));
        }
      }
      continue;
    }

    const thaiKnown = locale.outputType === "entity_resolution_pack"
      ? page.body.publicSeed.safeToSayTh
      : page.body.publicSeed.knownNowTh;
    for (const row of [...thaiKnown, ...localized.publicSeed.known]) {
      assert.equal(typeof row, "object", `${locale.slug}: known row object`);
      assert.ok(row.claimIds?.length, `${locale.slug}: known claimIds`);
      assert.deepEqual(sorted(row.sourceIds), sorted(canonicalSources(page, row.claimIds)));
    }
  }
});

test("C10 reader uses direct place language and keeps workflow gaps out of the rendered disclosure", async () => {
  const prohibited = /Waiting for field verification|Resolving which place this name means|กำลังยืนยันว่าชื่อนี้|กำลังรอตรวจพื้นที่จริง|does not prove|does not establish|It establishes|จึงยืนยันได้เพียง|รายละเอียดนี้ยืนยัน|ไม่ยืนยันว่าชื่อ/iu;

  for (const locale of locales) {
    const page = await localePage(locale.localeId);
    for (const language of ["th", "en"]) {
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: locale.localeId, slug: locale.slug },
        language,
      });
      const status = localizedPrototypeStatus({ rendererVariant: page.status.rendererVariant }, language);
      const corpus = JSON.stringify({
        eyebrow: story.eyebrow,
        evidencePack: story.evidencePack,
        opening: story.opening,
        chapters: story.chapters,
        faqs: story.faqs,
        limitations: story.review.limitations,
        status,
      });
      assert.doesNotMatch(corpus, prohibited, `${locale.slug}/${language}: public process language`);
    }
  }

  const appSource = await readFile(join(projectRoot, "src/App.jsx"), "utf8");
  assert.doesNotMatch(appSource, /review\.gaps\.map|gap\.descriptionTh|gap\.riskTh|gap\.neededEvidenceTh/u);
  assert.doesNotMatch(appSource, /Evidence readiness|ความพร้อมของข้อมูล/u);
});

test("C10 Lat Mayom and Wachira Dhammasatit stay inside exact semantic caps", async () => {
  const lat = await localePage("a15f763a-1b41-411a-83c6-fafd2e485d33");
  const latClaim = lat.evidence.claimSourceMap.find((row) => row.claimId === "lat-claim-synthesis");
  assert.equal(lat.body.publicSeed.labelInDatasetTh.text, latClaim.claimText);
  assert.deepEqual(lat.body.publicSeed.labelInDatasetTh.claimIds, ["lat-claim-synthesis"]);
  assert.doesNotMatch(lat.body.publicSeed.labelInDatasetTh.text, /ผู้ดูแล.*คนละ|ขอบเขต.*คนละ/u);
  const latLedger = JSON.parse(await readFile(join(
    releaseRoot,
    "research/a15f763a-1b41-411a-83c6-fafd2e485d33/claim-ledger.json",
  ), "utf8"));
  assert.equal(latLedger.claims.find((row) => row.claimId === "lat-claim-synthesis").claimCap, "resolution agenda only");

  const wac = await localePage("72f4cc35-4296-467b-9bee-f48df4f886f3");
  const wacClaim = wac.evidence.claimSourceMap.find((row) => row.claimId === "wac-claim-institutions");
  const wacEnglish = wac.body.localizedContent.en.claimTranslations
    .find((row) => row.claimId === "wac-claim-institutions");
  assert.equal(
    wacClaim.claimText,
    "ชื่อเดียวกันสัมพันธ์กับห้องสมุดเพื่อการเรียนรู้และวัดวชิรธรรมสาธิตวรวิหารซึ่งเป็นคนละสถาบัน การอยู่บนแนวถนนเดียวกันไม่ได้ทำให้เป็นสถานที่เดียวกัน",
  );
  assert.equal(
    wacEnglish.text,
    "The name is associated with both a learning library and Wat Wachiratham Sathit Worawihan (วัดวชิรธรรมสาธิตวรวิหาร). They are separate institutions, not one destination.",
  );
  assert.doesNotMatch(`${wacClaim.claimText}\n${wacEnglish.text}`, /access|entry|permission|สิทธิ์|เข้าถึง/iu);
  const wacLedger = JSON.parse(await readFile(join(
    releaseRoot,
    "research/72f4cc35-4296-467b-9bee-f48df4f886f3/claim-ledger.json",
  ), "utf8"));
  assert.equal(
    wacLedger.claims.find((row) => row.claimId === "wac-claim-institutions").claimCap,
    "entity distinction; no access implication",
  );
});

test("C10 rebuild preserves exact boundaries, fail-closed status, zero public media and withheld routes", async () => {
  for (const locale of locales) {
    const page = await localePage(locale.localeId);
    const boundary = await readFile(join(releaseRoot, "boundaries", `${locale.localeId}.geojson`));
    assert.equal(sha256(boundary), locale.boundarySha256, `${locale.slug}: boundary bytes`);
    assert.equal(page.status.outputType, locale.outputType);
    assert.equal(page.status.activationStatus, "not_active");
    assert.equal(page.status.publicationAuthorized, false);
    assert.equal(page.status.indexPolicy, "noindex");
    assert.equal(page.status.sourcePublicReady, false);
    assert.equal(page.media, undefined, `${locale.slug}: no public media`);

    for (const language of ["th", "en"]) {
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: locale.localeId, slug: locale.slug },
        language,
      });
      assert.equal(story.hero, null, `${locale.slug}/${language}: no hero`);
      assert.deepEqual(story.routeGuide.options || [], [], `${locale.slug}/${language}: no route options`);
      assert.deepEqual(story.trip.steps[language] || [], [], `${locale.slug}/${language}: no route steps`);
      assert.equal(story.meta.recommendedDuration, null, `${locale.slug}/${language}: no duration`);
    }
  }
});
