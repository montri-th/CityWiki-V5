#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluateCameraCoordinate,
  evaluateResponsiveCropReview,
} from './media-spatial-crop-policy.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRelative = 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, releaseRelative)
const qaRoot = path.join(releaseRoot, 'qa')
const captureBaseline = process.argv.includes('--capture-baseline')
const outputArgument = process.argv.find((argument) => argument.startsWith('--output='))
const outputFile = outputArgument
  ? path.resolve(projectRoot, outputArgument.slice('--output='.length))
  : path.join(qaRoot, 'global-media-disposition-remediation-audit.json')

const priorAuditorReportedAggregate = 'cc03e7d2533c52718503834f44a6967b72659f20c54805de1137863fd216aaf7'
const authoritativeBaselineAggregate = '74beaccaf7eedb3a6921ad028843a4be6f792ef5b226cdf870bddc7fff72e567'
const expectedSelectedLocaleIds = [
  '889ad91b-bd9e-455e-ba65-8ea51083e427',
  '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a',
  '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
  'e427d510-3e61-4053-a28b-92b4143e7e0b',
].sort()

const requiredRemediationEvidence = {
  'a1bc9581-28a1-4724-9b47-a6b57a1fa144': {
    gates: ['exact_source_page', 'exact_original', 'camera_location', 'story_fit'],
    note: ['Big_swing_bangkok.JPG', 'morning'],
  },
  '9ec17d9a-fd08-4560-99fd-0821a13d20b2': {
    gates: ['currentness', 'crop', 'story_fit'],
    note: ['Phra_Sumen_Fort', '2014'],
  },
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9': {
    gates: ['exact_original', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Tha_Chang_Pier', '2012'],
  },
  'b03c1328-a456-495d-b627-b82b9a605228': {
    gates: ['exact_source_page', 'exact_original', 'camera_location', 'story_fit'],
    note: ['Bangkok_-_Chulalongkorn_University.jpg', 'public-learning'],
  },
  '5b92c50c-995b-4448-bab5-4c08ee15de84': {
    gates: ['exact_source_page', 'exact_original', 'camera_location', 'story_fit'],
    note: ['Bangkok_Pak_Khlong_Talat_1.jpg', 'logistics'],
  },
  '3f466d2d-9c21-4178-acfc-99ced90f1b03': {
    gates: ['privacy', 'currentness', 'story_fit'],
    note: ['Yaowarat_Road', '2007'],
  },
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3': {
    gates: ['exact_original', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Sieng_Kong_Zone', '2009'],
  },
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e': {
    gates: ['exact_location', 'boundary_containment', 'currentness', 'story_fit'],
    note: ['Bangkok_Siam_square_at_night.jpg', '2009'],
  },
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': {
    gates: ['exact_source_page', 'exact_original', 'camera_location', 'story_fit'],
    note: ['Si_Lom_Road', 'several clocks'],
  },
  'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d': {
    gates: ['boundary_containment'],
    note: ['outside', 'polygon'],
  },
  'e2ec0203-c151-4807-9b76-8d14118b4ccd': {
    gates: ['crop', 'worship_context', 'story_fit'],
    note: ['Santa Cruz', 'community'],
  },
  'b0f6b251-46cc-4704-9b60-d8b318fbd094': {
    gates: ['pixel_dimensions', 'capture_date', 'story_fit'],
    note: ['800 x 236', 'auditorium'],
  },
  '6934fca9-cb88-46c5-b370-3f376e77aa34': {
    gates: ['exact_source_page', 'exact_original', 'camera_location', 'story_fit'],
    note: ['MRT_Bang_Pho', 'material'],
  },
  'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4': {
    gates: ['exact_source_page', 'exact_original', 'currentness', 'story_fit'],
    note: ['Santiphap_Park_2.jpg', 'park'],
  },
  '4799a097-2826-41c1-94c3-3cdd193ed0e6': {
    gates: ['crop', 'privacy', 'worship_context', 'story_fit'],
    note: ['worship', 'withheld'],
  },
  'b17d05e7-dc90-4d19-8764-66d667308ae4': {
    gates: ['exact_source_page', 'exact_original', 'currentness', 'story_fit'],
    note: ['Bang_Sue_Grand_Station_Feb_2021.jpg', 'system'],
  },
  '71432a68-7978-4d55-9306-049d6109276e': {
    gates: ['exact_source_page', 'exact_original', 'currentness', 'story_fit'],
    note: ['Chai_Chon', 'seasonal'],
  },
  '480e6366-8541-475f-b870-e921280f6964': {
    gates: ['currentness', 'story_fit'],
    note: ['Pratu_Nam_intersection.jpg', '2020'],
  },
  '1d671f78-108c-4bcb-9da8-a29a3117e931': {
    gates: ['no_exact_file_candidate', 'entity_identity', 'story_fit'],
    note: ['Ratchada-West', 'no prior hero'],
  },
  'e3f25f1e-35ab-4225-9cef-785b12612c98': {
    gates: ['no_exact_file_candidate', 'exact_location', 'story_fit'],
    note: ['Klong Ton Sai-South', 'no prior hero'],
  },
  '184a78b7-c0ed-4f47-825a-7689219dc8b9': {
    gates: ['boundary_containment'],
    note: ['77.05 m outside', '347664760cf5f388'],
  },
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    gates: ['crop', 'dignity'],
    note: ['1440×470', '1024×470', '760×540', 'revered portrait banners'],
  },
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const asText = (value) => String(value || '').toLowerCase()

const localeNames = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .sort()
const localeRows = []
for (const name of localeNames) {
  const document = await readJson(path.join(releaseRoot, 'locales', name))
  localeRows.push({
    localeId: document.locale.localeId,
    rank: document.locale.rank,
    slug: document.locale.slug,
    document,
  })
}
localeRows.sort((left, right) => left.rank - right.rank)

const snapshotPaths = [
  ...localeNames.map((name) => `locales/${name}`),
  ...localeRows.map(({ localeId }) => `research/${localeId}/media-ledger.json`),
].sort()
const snapshotLines = []
for (const relativePath of snapshotPaths) {
  const bytes = await readFile(path.join(releaseRoot, relativePath))
  snapshotLines.push(`${relativePath}\t${sha256(bytes)}\n`)
}
const snapshotTsv = snapshotLines.join('')
const snapshotAggregate = sha256(snapshotTsv)

const inventory = await readJson(path.join(releaseRoot, 'inputs/media-carryforward-35.json'))
const baselineIds = new Set(inventory.rows.map((row) => row.localeId))
const issues = []
const rows = []
const mediaContractChecks = []
const issue = (severity, localeId, code, detail = null) => issues.push({ severity, localeId, code, detail })

for (const localeRow of localeRows) {
  const { localeId, rank, slug, document } = localeRow
  const ledger = await readJson(path.join(releaseRoot, 'research', localeId, 'media-ledger.json'))
  const assets = Array.isArray(ledger.mediaAssets) ? ledger.mediaAssets : []
  const selectedAssets = assets.filter((asset) => asset.status === 'selected_hero_internal')
  const review = ledger.selectionReview
  const publicHero = document.media?.hero || null
  const boundaryBytes = await readFile(path.join(releaseRoot, 'boundaries', `${localeId}.geojson`))
  const boundary = JSON.parse(boundaryBytes)
  const boundarySha256 = sha256(boundaryBytes)

  for (const asset of assets) {
    let spatial = null
    let crop = null
    try {
      if (asset.cameraCoordinates) {
        spatial = evaluateCameraCoordinate({ cameraCoordinates: asset.cameraCoordinates, geometry: boundary.geometry })
        if (asset.boundaryRelation !== spatial.relation) {
          issue('P0', localeId, 'MEDIA_RING_AWARE_RELATION_MISMATCH', {
            mediaAssetId: asset.mediaAssetId,
            declared: asset.boundaryRelation,
            computed: spatial.relation,
          })
        }
        if (asset.spatialVerification?.boundarySha256 !== boundarySha256) {
          issue('P0', localeId, 'MEDIA_SPATIAL_BOUNDARY_SHA_MISMATCH', {
            mediaAssetId: asset.mediaAssetId,
            declared: asset.spatialVerification?.boundarySha256 || null,
            computed: boundarySha256,
          })
        }
        if (
          asset.spatialVerification?.method !== spatial.method
          || asset.spatialVerification?.contained !== spatial.contained
          || Math.abs((asset.spatialVerification?.distanceToBoundaryM ?? Number.NaN) - spatial.distanceToBoundaryM) > 0.01
        ) {
          issue('P0', localeId, 'MEDIA_SPATIAL_VERIFICATION_MISMATCH', {
            mediaAssetId: asset.mediaAssetId,
            declared: asset.spatialVerification || null,
            computed: spatial,
          })
        }
        if (asset.status === 'selected_hero_internal' && !spatial.contained) {
          issue('P0', localeId, 'SELECTED_HERO_CAMERA_POINT_OUTSIDE_BOUNDARY', asset.mediaAssetId)
        }
      }
      if (asset.responsiveCropReview) {
        crop = evaluateResponsiveCropReview(asset.responsiveCropReview)
        if (asset.status === 'selected_hero_internal' && !crop.excludesAllSensitiveRegionsAtEverySlot) {
          issue('P0', localeId, 'SELECTED_HERO_DIGNITY_REGION_VISIBLE', {
            mediaAssetId: asset.mediaAssetId,
            slots: crop.slots.filter((slot) => !slot.excludesAllSensitiveRegions).map((slot) => slot.slotId),
          })
        }
        if (!crop.excludesAllSensitiveRegionsAtEverySlot) {
          const failedGates = (review?.failedGates || []).map(asText)
          if (!failedGates.includes('crop') || !failedGates.includes('dignity')) {
            issue('P1', localeId, 'FAILED_RESPONSIVE_CROP_GATES_NOT_RECORDED', asset.mediaAssetId)
          }
        }
      }
    } catch (error) {
      issue('P0', localeId, 'MEDIA_MACHINE_CONTRACT_EVALUATION_FAILED', {
        mediaAssetId: asset.mediaAssetId,
        message: error.message,
      })
    }
    if (spatial || crop) mediaContractChecks.push({ localeId, mediaAssetId: asset.mediaAssetId, spatial, crop })
  }

  if (localeId === '184a78b7-c0ed-4f47-825a-7689219dc8b9') {
    const asset = assets.find((row) => row.mediaAssetId === 'brk-media-bangkokian-museum-2026-01')
    const check = mediaContractChecks.find((row) => row.localeId === localeId && row.mediaAssetId === asset?.mediaAssetId)
    if (!asset || asset.status !== 'withheld_after_revalidation' || asset.displayPermission !== 'withheld_boundary_containment') {
      issue('P0', localeId, 'BANG_RAK_OUTSIDE_HERO_MUST_BE_WITHHELD')
    }
    if (check?.spatial?.contained !== false || check?.spatial?.distanceToBoundaryM !== 77.05) {
      issue('P0', localeId, 'BANG_RAK_EXACT_OUTSIDE_RESULT_MISMATCH', check?.spatial || null)
    }
  }

  if (localeId === 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663') {
    const asset = assets.find((row) => row.mediaAssetId === 'root-wat-mangkon-prior-hero-revalidation')
    const check = mediaContractChecks.find((row) => row.localeId === localeId && row.mediaAssetId === asset?.mediaAssetId)
    const failedSlots = check?.crop?.slots.filter((slot) => !slot.excludesAllSensitiveRegions).map((slot) => slot.slotId) || []
    if (!asset || asset.status !== 'withheld_after_revalidation' || asset.displayPermission !== 'withheld_crop_and_dignity') {
      issue('P0', localeId, 'WAT_MANGKON_CROP_DIGNITY_HERO_MUST_BE_WITHHELD')
    }
    if (
      !failedSlots.includes('desktop_1440x470')
      || !failedSlots.includes('tablet_1024x470')
      || !failedSlots.includes('independent_760x540')
    ) {
      issue('P0', localeId, 'WAT_MANGKON_REPRESENTATIVE_CROP_FAILURE_NOT_REPRODUCED', failedSlots)
    }
  }

  if (selectedAssets.length === 0) {
    if (!review || typeof review !== 'object') {
      issue('P1', localeId, 'NON_HERO_SELECTION_REVIEW_MISSING')
    } else {
      if (review.publicProjectionIncludesMedia !== false) issue('P1', localeId, 'NON_HERO_REVIEW_PUBLIC_FLAG_INVALID', review.publicProjectionIncludesMedia)
      if (!asText(review.heroStatus).trim()) issue('P1', localeId, 'NON_HERO_REVIEW_STATUS_MISSING')
      if (!asText(review.note).trim()) issue('P1', localeId, 'NON_HERO_REVIEW_NOTE_MISSING')
    }
    if (publicHero) issue('P0', localeId, 'PUBLIC_HERO_WITHOUT_SELECTED_ASSET')
  } else {
    if (selectedAssets.length !== 1) issue('P0', localeId, 'SELECTED_ASSET_COUNT_INVALID', selectedAssets.length)
    if (!publicHero) issue('P0', localeId, 'SELECTED_ASSET_NOT_PROJECTED')
  }

  if (baselineIds.has(localeId)) {
    if (!asText(review?.priorHeroDisposition).trim()) issue('P1', localeId, 'BASELINE_PRIOR_HERO_DISPOSITION_MISSING')
    if (selectedAssets.length === 0) {
      if (review?.priorHeroDisposition !== 'withheld_after_revalidation') {
        issue('P1', localeId, 'BASELINE_WITHHELD_DISPOSITION_INVALID', review?.priorHeroDisposition || null)
      }
      if (!Array.isArray(review?.failedGates) || review.failedGates.length === 0) {
        issue('P1', localeId, 'BASELINE_FAILED_GATES_MISSING')
      }
    }
  }

  const evidenceExpectation = requiredRemediationEvidence[localeId]
  if (evidenceExpectation && !captureBaseline) {
    const gates = (review?.failedGates || []).map(asText)
    for (const gateFragment of evidenceExpectation.gates) {
      if (!gates.some((gate) => gate.includes(gateFragment.toLowerCase()))) {
        issue('P1', localeId, 'REMEDIATION_EVIDENCE_GATE_MISSING', gateFragment)
      }
    }
    const note = asText(review?.note)
    for (const noteFragment of evidenceExpectation.note) {
      if (!note.includes(noteFragment.toLowerCase())) {
        issue('P1', localeId, 'REMEDIATION_EVIDENCE_NOTE_MISSING', noteFragment)
      }
    }
  }

  rows.push({
    localeId,
    rank,
    slug,
    baselinePriorHero: baselineIds.has(localeId),
    selectedHeroCount: selectedAssets.length,
    publicHeroPresent: Boolean(publicHero),
    selectionReviewPresent: Boolean(review),
    priorHeroDisposition: review?.priorHeroDisposition || null,
    failedGates: review?.failedGates || null,
  })
}

const selectedLocaleIds = rows.filter((row) => row.selectedHeroCount === 1).map((row) => row.localeId).sort()
if (JSON.stringify(selectedLocaleIds) !== JSON.stringify(expectedSelectedLocaleIds)) {
  issue('P0', null, 'GOVERNED_SELECTED_SET_CHANGED', { expectedSelectedLocaleIds, selectedLocaleIds })
}
const somanas = rows.find((row) => row.localeId === '4799a097-2826-41c1-94c3-3cdd193ed0e6')
if (!somanas || somanas.selectedHeroCount !== 0 || somanas.publicHeroPresent) {
  issue('P0', somanas?.localeId || null, 'WAT_SOMANAS_MUST_REMAIN_WITHHELD')
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((row) => row.severity === severity).length]),
)
const report = {
  schemaVersion: captureBaseline
    ? 'citywiki-global-media-disposition-remediation-baseline-v1'
    : 'citywiki-global-media-disposition-remediation-audit-v1',
  releaseRoot: releaseRelative,
  snapshotRecipe: {
    files: '100 locales/*.json plus 100 research/*/media-ledger.json',
    pathBasis: 'release-relative POSIX paths',
    ordering: 'lexical ascending',
    rowFormat: 'path<TAB>fileSha256<LF>',
    aggregate: 'SHA-256 of concatenated UTF-8 rows',
    rowCount: snapshotLines.length,
    byteCount: Buffer.byteLength(snapshotTsv),
    sha256: snapshotAggregate,
  },
  priorAuditorReportedSnapshot: {
    sha256: priorAuditorReportedAggregate,
    authority: 'non_authoritative_after_concurrent_drift',
    reproducedByThisRun: snapshotAggregate === priorAuditorReportedAggregate,
  },
  authoritativePreRemediationBaseline: captureBaseline ? {
    expectedSha256: authoritativeBaselineAggregate,
    reproduced: snapshotAggregate === authoritativeBaselineAggregate,
  } : undefined,
  counts: {
    localeCount: localeRows.length,
    mediaLedgerCount: rows.length,
    baselinePriorHeroCount: inventory.rows.length,
    selectedHeroCount: selectedLocaleIds.length,
    nonHeroCount: rows.filter((row) => row.selectedHeroCount === 0).length,
    nonHeroSelectionReviewCount: rows.filter((row) => row.selectedHeroCount === 0 && row.selectionReviewPresent).length,
  },
  expectedSelectedLocaleIds,
  selectedLocaleIds,
  mediaContractChecks,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
  issues,
  rows,
}

await mkdir(path.dirname(outputFile), { recursive: true })
if (captureBaseline) {
  if (snapshotAggregate !== authoritativeBaselineAggregate) {
    throw new Error(`Baseline drift before capture: expected ${authoritativeBaselineAggregate}, observed ${snapshotAggregate}`)
  }
  const tsvFile = path.join(qaRoot, 'global-media-disposition-remediation-baseline-checksums.tsv')
  await writeFile(tsvFile, snapshotTsv, 'utf8')
  const tsvStat = await stat(tsvFile)
  report.snapshotRecipe.tsvPath = path.relative(releaseRoot, tsvFile)
  report.snapshotRecipe.tsvByteCount = tsvStat.size
  report.snapshotRecipe.tsvSha256 = sha256(await readFile(tsvFile))
}
await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
process.stdout.write(`${JSON.stringify({ outputFile, snapshotAggregate, counts: report.counts, severityCounts, passed: report.passed }, null, 2)}\n`)
if (!captureBaseline && !report.passed) process.exitCode = 1
