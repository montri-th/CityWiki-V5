// The source card showed five rows and read as the complete list.
//
// Measured on the shipped release: Sao Chingcha carries 13 sources in its
// payload and displayed 5; Klong Toei rendered 120 outbound links drawn from
// 13 unique sources, one of them repeated 21 times. Neither the truncation nor
// the repetition was visible to the reader.
//
// These tests hold the two rules that fix it: the projection must report how
// many sources exist, and in-body citations must resolve to a ledger row.

import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { outputDocumentToStory, READER_CARD_SOURCE_LIMIT } from "../src/reader-data.js";
import { normalizeReleaseLocale } from "../src/prototype-release.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const RELEASE = "citywiki-bangkok-top100-quality-max-v1-2026-08-11";
const localesDir = join(projectRoot, "public/data/releases", RELEASE, "locales");

async function loadStories() {
  const files = (await readdir(localesDir)).filter((name) => name.endsWith(".json"));
  const stories = [];
  for (const file of files) {
    const document = JSON.parse(await readFile(join(localesDir, file), "utf8"));
    const entry = normalizeReleaseLocale(
      {
        localeId: document.locale.localeId,
        rank: document.locale.rank,
        slug: document.locale.slug,
        displayTitle: document.locale.name,
        availableLanguages: document.locale.availableLanguages,
        outputType: document.status.outputType,
        rendererVariant: document.status.rendererVariant,
        contentPath: `locales/${file}`,
        boundaryPath: `boundaries/${document.locale.localeId}.geojson`,
      },
      RELEASE,
    );
    stories.push({ document, story: outputDocumentToStory({ document, entry, language: "th" }) });
  }
  return stories;
}

const stories = await loadStories();

test("the card never claims to be the whole list", () => {
  for (const { document, story } of stories) {
    const total = document.evidence.sources.length;
    assert.equal(story.sourceLedger.total, total, `${story.slug}: the ledger must report every source in the payload`);
    assert.ok(
      story.sourceLedger.shown <= READER_CARD_SOURCE_LIMIT,
      `${story.slug}: the card shows at most ${READER_CARD_SOURCE_LIMIT} rows`,
    );
    assert.equal(story.allSources.length, total, `${story.slug}: the full ledger must be available to the reader`);
  }
});

test("pages with more sources than fit are the norm, so the count must be shown", () => {
  const truncated = stories.filter(({ story }) => story.sourceLedger.total > story.sourceLedger.shown);
  assert.ok(
    truncated.length > 20,
    `expected many truncated pages in this release, found ${truncated.length} — if this drops, check the projection rather than relaxing the test`,
  );
  const saoChingcha = stories.find(({ story }) => story.slug === "sao-chingcha");
  assert.ok(saoChingcha, "sao-chingcha is one of the audited pages and must stay in the release");
  assert.equal(saoChingcha.story.sourceLedger.shown, 5);
  assert.equal(saoChingcha.story.sourceLedger.total, 13, "the audit measured 13 sources behind 5 visible rows");
});

test("every in-body citation can resolve to a ledger row", () => {
  const collectRefs = (value, found = [], seen = new WeakSet()) => {
    if (!value || typeof value !== "object") return found;
    if (seen.has(value)) return found;
    seen.add(value);
    if (Array.isArray(value)) {
      for (const item of value) collectRefs(item, found, seen);
      return found;
    }
    for (const [key, child] of Object.entries(value)) {
      if (key.toLowerCase().endsWith("sourcerefs") && Array.isArray(child)) found.push(...child);
      else collectRefs(child, found, seen);
    }
    return found;
  };

  for (const { story } of stories) {
    const refs = collectRefs(story);
    const ledgerSize = story.allSources.length;
    for (const ref of refs) {
      assert.ok(
        Number.isInteger(ref.ledgerIndex) && ref.ledgerIndex >= 1 && ref.ledgerIndex <= ledgerSize,
        `${story.slug}: citation for ${ref.id} has ledgerIndex ${ref.ledgerIndex}, outside 1..${ledgerSize} — a compact citation would link to a row that does not exist`,
      );
    }
  }
});

test("the renderer offers the full list and a file, and anchors the rows", async () => {
  const app = await readFile(join(projectRoot, "src/App.jsx"), "utf8");
  assert.match(app, /source-ledger-count/, "the page must state how many sources it is showing of how many");
  assert.match(app, /sourceLedgerCsv/, "the full ledger must be downloadable, not only scrollable");
  assert.match(app, /id=\{anchorId\}/, "ledger rows need anchors for the compact citations to target");
  assert.match(app, /hashchange/, "landing on a row beyond the visible five must expand the list first");
  assert.match(app, /variant = "full"/, "citations must distinguish first mention from in-body repeats");
});
