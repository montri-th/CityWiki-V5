import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const auditFile = path.join(projectRoot, 'scripts/audit-global-media-dispositions.mjs')
const auditOutput = path.join(os.tmpdir(), `citywiki-global-media-disposition-${process.pid}.json`)
const selectedLocaleIds = [
  '889ad91b-bd9e-455e-ba65-8ea51083e427',
  '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a',
  '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
  'e427d510-3e61-4053-a28b-92b4143e7e0b',
].sort()

const companionEvidence = {
  '1d671f78-108c-4bcb-9da8-a29a3117e931': {
    gates: ['no_exact_file_candidate', 'entity_identity', 'story_fit'],
    note: ['Ratchada-West', 'no prior hero'],
  },
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3': {
    gates: ['exact_original', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Sieng_Kong_Zone', '2009'],
  },
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e': {
    gates: ['exact_location', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Bangkok_Siam_square_at_night.jpg', '2009'],
  },
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9': {
    gates: ['exact_original', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Tha_Chang_Pier', '2012'],
  },
  'e3f25f1e-35ab-4225-9cef-785b12612c98': {
    gates: ['no_exact_file_candidate', 'exact_location', 'story_fit'],
    note: ['Klong Ton Sai-South', 'no prior hero'],
  },
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const loadLedger = (localeId) => readJson(path.join(releaseRoot, 'research', localeId, 'media-ledger.json'))
const includesFragment = (values, fragment) => values.some((value) => value.toLowerCase().includes(fragment.toLowerCase()))

test('global media disposition audit enforces the complete 100-locale contract', async () => {
  execFileSync(process.execPath, [auditFile, `--output=${auditOutput}`], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
  const report = await readJson(auditOutput)
  assert.equal(report.passed, true)
  assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  assert.deepEqual(report.counts, {
    localeCount: 100,
    mediaLedgerCount: 100,
    baselinePriorHeroCount: 35,
    selectedHeroCount: 5,
    nonHeroCount: 95,
    nonHeroSelectionReviewCount: 95,
  })
  assert.deepEqual(report.selectedLocaleIds, selectedLocaleIds)
  assert.equal(report.snapshotRecipe.rowCount, 200)
})

test('every non-hero has an honest review and every withheld baseline hero records failed gates', async () => {
  const inventory = await readJson(path.join(releaseRoot, 'inputs/media-carryforward-35.json'))
  const baselineIds = new Set(inventory.rows.map((row) => row.localeId))
  const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
    .filter((name) => name.endsWith('.json'))
    .sort()
  let selectedCount = 0
  let nonHeroCount = 0
  for (const name of localeFiles) {
    const localeId = name.slice(0, -'.json'.length)
    const ledger = await loadLedger(localeId)
    const selectedAssets = (ledger.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal')
    if (selectedAssets.length === 1) {
      selectedCount += 1
      continue
    }
    assert.equal(selectedAssets.length, 0, localeId)
    nonHeroCount += 1
    const review = ledger.selectionReview
    assert.ok(review && typeof review === 'object', `${localeId}: selectionReview`)
    assert.equal(review.publicProjectionIncludesMedia, false, localeId)
    assert.ok(String(review.heroStatus || '').trim(), `${localeId}: heroStatus`)
    assert.ok(String(review.note || '').trim(), `${localeId}: note`)
    if (baselineIds.has(localeId)) {
      assert.equal(review.priorHeroDisposition, 'withheld_after_revalidation', localeId)
      assert.ok(Array.isArray(review.failedGates) && review.failedGates.length > 0, `${localeId}: failedGates`)
    }
  }
  assert.equal(localeFiles.length, 100)
  assert.equal(selectedCount, 5)
  assert.equal(nonHeroCount, 95)
})

test('Bang Rak spatial and Wat Mangkon rendered-crop failures stay machine-checkable and withheld', async () => {
  const bangRak = await loadLedger('184a78b7-c0ed-4f47-825a-7689219dc8b9')
  const [bangRakAsset] = bangRak.mediaAssets
  assert.equal(bangRakAsset.status, 'withheld_after_revalidation')
  assert.equal(bangRakAsset.displayPermission, 'withheld_boundary_containment')
  assert.deepEqual(bangRakAsset.cameraCoordinates, {
    lat: 13.728398,
    lon: 100.518151,
    source: 'Wikimedia Commons exact-file metadata',
  })
  assert.equal(bangRakAsset.spatialVerification.boundarySha256, '347664760cf5f388ebbd696b2f49504e082ca067ad55504c67ec1bc8474fb60c')
  assert.equal(bangRakAsset.spatialVerification.contained, false)
  assert.equal(bangRakAsset.spatialVerification.distanceToBoundaryM, 77.05)
  assert.ok(bangRak.selectionReview.failedGates.some((gate) => gate.includes('boundary_containment')))

  const watMangkon = await loadLedger('b216747d-9d0c-4e7d-a30f-bcfcaa3b4663')
  const [watAsset] = watMangkon.mediaAssets
  assert.equal(watAsset.status, 'withheld_after_revalidation')
  assert.equal(watAsset.displayPermission, 'withheld_crop_and_dignity')
  assert.equal(watAsset.responsiveCropReview.objectFit, 'cover')
  assert.deepEqual(watAsset.responsiveCropReview.objectPosition, { xPercent: 50, yPercent: 50 })
  assert.deepEqual(watMangkon.selectionReview.failedGates, ['crop', 'dignity'])

  for (const localeId of ['184a78b7-c0ed-4f47-825a-7689219dc8b9', 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663']) {
    const page = await readJson(path.join(releaseRoot, 'locales', `${localeId}.json`))
    assert.equal(page.media?.hero, undefined, localeId)
  }
})

test('all five A-companion reviews retain exact evidence and Wat Somanas remains withheld', async () => {
  for (const [localeId, expected] of Object.entries(companionEvidence)) {
    const ledger = await loadLedger(localeId)
    const review = ledger.selectionReview
    assert.equal(review.publicProjectionIncludesMedia, false, localeId)
    for (const fragment of expected.gates) {
      assert.ok(includesFragment(review.failedGates, fragment), `${localeId}: gate ${fragment}`)
    }
    for (const fragment of expected.note) {
      assert.match(review.note, new RegExp(fragment.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'), 'iu'), `${localeId}: note ${fragment}`)
    }
  }

  const klongTonSai = await readJson(path.join(
    releaseRoot,
    'locales/e3f25f1e-35ab-4225-9cef-785b12612c98.json',
  ))
  assert.equal(klongTonSai.locale.rank, 65)

  const watSomanas = await loadLedger('4799a097-2826-41c1-94c3-3cdd193ed0e6')
  assert.equal((watSomanas.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal').length, 0)
  assert.equal(watSomanas.selectionReview.priorHeroDisposition, 'withheld_after_revalidation')
  assert.deepEqual(watSomanas.selectionReview.failedGates, ['crop', 'privacy', 'worship_context', 'story_fit'])
})
