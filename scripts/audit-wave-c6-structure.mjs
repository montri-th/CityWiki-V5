import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluateCameraCoordinate,
  evaluateResponsiveCropReview,
} from './media-spatial-crop-policy.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
    || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = outputArg
  ? path.resolve(projectRoot, outputArg)
  : path.join(releaseRoot, 'qa/wave-c6-structural-schema-audit.json')
const releaseId = path.basename(releaseRoot)
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))

const inventory = [
  {
    id: 'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
    rank: 21,
    slug: 'tha-pra',
    outputType: 'source_limited_planning_draft',
    media: { assetCount: 0, selectedHeroCount: 0, publicProjectionIncludesMedia: false },
  },
  {
    id: '9d4e1da3-399c-4be3-a49e-60291297a750',
    rank: 22,
    slug: 'banthat-thong',
    outputType: 'source_limited_planning_draft',
    media: {
      assetCount: 1,
      selectedHeroCount: 0,
      publicProjectionIncludesMedia: false,
      mediaAssetId: 'root-banthat-prior-hero-revalidation',
      status: 'withheld_after_revalidation',
      displayPermission: 'withheld_location_currentness_and_story_fit',
    },
  },
  {
    id: 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
    rank: 23,
    slug: 'bang-yi-kan-north',
    outputType: 'entity_resolution_pack',
    media: { assetCount: 0, selectedHeroCount: 0, publicProjectionIncludesMedia: false },
  },
  {
    id: 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
    rank: 26,
    slug: 'wat-mangkorn',
    outputType: 'source_limited_planning_draft',
    media: {
      assetCount: 1,
      selectedHeroCount: 0,
      publicProjectionIncludesMedia: false,
      mediaAssetId: 'root-wat-mangkon-prior-hero-revalidation',
      status: 'withheld_after_revalidation',
      displayPermission: 'withheld_crop_and_dignity',
    },
  },
  {
    id: '7430567c-5878-422e-97ba-2dbad5f0d9fe',
    rank: 27,
    slug: 'sri-iam',
    outputType: 'source_limited_planning_draft',
    media: {
      assetCount: 1,
      selectedHeroCount: 0,
      publicProjectionIncludesMedia: false,
      mediaAssetId: 'root-sri-iam-prior-hero-revalidation',
      status: 'withheld_after_revalidation',
      displayPermission: 'withheld_currentness_and_story_fit',
    },
  },
]

const sidecars = {
  'entity-boundary.json': 'citywiki-entity-boundary-v1',
  'research-log.json': 'citywiki-research-log-v1',
  'source-ledger.json': 'citywiki-source-ledger-v1',
  'candidate-ledger.json': 'citywiki-candidate-ledger-v1',
  'claim-ledger.json': 'citywiki-claim-ledger-v1',
  'conflict-ledger.json': 'citywiki-conflict-ledger-v1',
  'media-ledger.json': 'citywiki-media-ledger-v1',
  'prewriting.json': 'citywiki-prewriting-v1',
  'qa-research.json': 'citywiki-research-qa-v1',
}

const issues = []
const summaries = []
const artifacts = []
const add = (code, localeId, detail = null, severity = 'P0') => issues.push({ severity, code, localeId, detail })
const equalSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}

for (const expected of inventory) {
  const researchDir = path.join(releaseRoot, 'research', expected.id)
  const filenames = (await readdir(researchDir)).filter((file) => file.endsWith('.json')).sort()
  if (!equalSets(filenames, Object.keys(sidecars))) add('EXACT_NINE_SIDECARS_FAILED', expected.id, filenames)

  const parsed = {}
  for (const [filename, schemaVersion] of Object.entries(sidecars)) {
    const file = path.join(researchDir, filename)
    const text = await readFile(file, 'utf8')
    parsed[filename] = JSON.parse(text)
    artifacts.push({ localeId: expected.id, role: filename, path: file, sha256: sha256(text), bytes: Buffer.byteLength(text) })
    if (parsed[filename].schemaVersion !== schemaVersion) add('SIDECAR_SCHEMA_VERSION', expected.id, { filename, expected: schemaVersion, actual: parsed[filename].schemaVersion })
    if (parsed[filename].releaseId !== releaseId || parsed[filename].localeId !== expected.id) add('SIDECAR_ENVELOPE_IDENTITY', expected.id, filename)
  }

  const localeFile = path.join(releaseRoot, 'locales', `${expected.id}.json`)
  const localeText = await readFile(localeFile, 'utf8')
  const page = JSON.parse(localeText)
  artifacts.push({ localeId: expected.id, role: 'public-projection', path: localeFile, sha256: sha256(localeText), bytes: Buffer.byteLength(localeText) })
  if (page.schemaVersion !== 'citywiki-adaptive-public-locale-v2') add('PUBLIC_SCHEMA_VERSION', expected.id, page.schemaVersion)
  if (page.releaseId !== releaseId || page.locale?.localeId !== expected.id || page.locale?.rank !== expected.rank || page.locale?.slug !== expected.slug) add('PUBLIC_IDENTITY', expected.id)
  if (page.status?.outputType !== expected.outputType || page.body?.kind !== expected.outputType) add('FIXED_OUTPUT_MODE', expected.id, { expected: expected.outputType, actual: page.status?.outputType })
  if (page.status?.activationStatus !== 'not_active' || page.status?.publicationAuthorized !== false || page.status?.indexPolicy !== 'noindex' || page.quality?.indexedPublicationBlocked !== true) add('PUBLIC_SAFETY_CONSTANTS', expected.id)
  if (!equalSets(page.locale?.availableLanguages, ['th', 'en']) || page.body?.localizedContent?.en?.language !== 'en') add('THAI_ENGLISH_LANGUAGE_PARITY', expected.id)

  const boundaryFile = path.join(releaseRoot, 'boundaries', `${expected.id}.geojson`)
  const boundaryText = await readFile(boundaryFile, 'utf8')
  const packagedBoundary = JSON.parse(boundaryText)
  const boundarySha256 = sha256(boundaryText)
  artifacts.push({ localeId: expected.id, role: 'packaged-boundary', path: boundaryFile, sha256: boundarySha256, bytes: Buffer.byteLength(boundaryText) })
  const publicBoundaryResolved = path.resolve(path.dirname(localeFile), page.boundary?.geometryPath || '')
  const entityBoundaryResolved = path.resolve(researchDir, parsed['entity-boundary.json'].geometry?.geometryPath || '')
  if (publicBoundaryResolved !== boundaryFile || entityBoundaryResolved !== boundaryFile) add('PACKAGED_BOUNDARY_PATH', expected.id, { publicBoundaryResolved, entityBoundaryResolved, boundaryFile })
  if (page.boundary?.geometrySha256 !== boundarySha256 || parsed['entity-boundary.json'].geometry?.geometrySha256 !== boundarySha256) add('PACKAGED_BOUNDARY_SHA', expected.id, { boundarySha256, publicDeclared: page.boundary?.geometrySha256, entityDeclared: parsed['entity-boundary.json'].geometry?.geometrySha256 })
  if (packagedBoundary.type !== 'Feature' || packagedBoundary.properties?.schema_version !== 'citywiki-locale-boundary-v1' || packagedBoundary.properties?.locale_id !== expected.id) add('PACKAGED_BOUNDARY_SCHEMA_IDENTITY', expected.id)
  if (['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256'].some((key) => key in (packagedBoundary.properties || {}))) add('PACKAGED_BOUNDARY_INTERNAL_PROVENANCE_LEAK', expected.id)

  const log = parsed['research-log.json']
  const sources = parsed['source-ledger.json'].sources || []
  const candidates = parsed['candidate-ledger.json'].candidates || []
  const claims = parsed['claim-ledger.json'].claims || []
  const media = parsed['media-ledger.json']
  const prewriting = parsed['prewriting.json']
  const qa = parsed['qa-research.json']
  const mediaAssets = media.mediaAssets || []
  const selectedHeroes = mediaAssets.filter((asset) => asset.status === 'selected_hero_internal')
  const projectedHero = page.media?.hero || null
  const sourceIds = new Set(sources.map((row) => row.sourceId))
  if (log.receiptContractVersion !== 'citywiki-research-attempt-receipt-contract-v1' || log.strictReceiptRecovery !== true) add('STRICT_RECEIPT_CONTRACT', expected.id)
  if (log.saturation?.reached !== false || log.saturation?.allAccessibleChannelsExhausted !== false || log.saturation?.status !== 'not_claimed_after_strict_receipt_recovery') add('FALSE_SATURATION_REQUIRED', expected.id, log.saturation)
  if (!sources.length || sources.some((row) => !row.canonicalUrl || row.accessStatus !== 'opened' || row.canonicalPageOpened !== true || !row.authorityScope || !row.evidenceLocator || !row.geographicScope || !row.temporalScope || !row.independenceGroup || !(row.claimCaps || []).length || !(row.limitations || []).length)) add('SOURCE_SCOPE_FIELDS', expected.id)
  if (!claims.length || claims.some((row) => !row.publicWording || !row.geographicGrain || !row.freshnessStatus || !row.claimCap || !(row.support || []).length || row.support.some((support) => !sourceIds.has(support.sourceId) || !support.locator))) add('CLAIM_ENTAILMENT_FIELDS', expected.id)
  if (candidates.some((row) => row.selectedAnchor === true)) add('C6_ZERO_SELECTED_ANCHORS', expected.id)
  if (mediaAssets.length !== expected.media.assetCount) add('MEDIA_ASSET_COUNT_CONTRACT', expected.id, { expected: expected.media.assetCount, actual: mediaAssets.length })
  if (new Set(mediaAssets.map((asset) => asset.mediaAssetId)).size !== mediaAssets.length) add('MEDIA_ASSET_ID_NOT_UNIQUE', expected.id)
  if (expected.media.mediaAssetId && mediaAssets[0]?.mediaAssetId !== expected.media.mediaAssetId) add('MEDIA_ASSET_ID_CONTRACT', expected.id, { expected: expected.media.mediaAssetId, actual: mediaAssets[0]?.mediaAssetId || null })
  if (expected.media.status && mediaAssets[0]?.status !== expected.media.status) add('MEDIA_ASSET_STATUS_CONTRACT', expected.id, { expected: expected.media.status, actual: mediaAssets[0]?.status || null })
  if (expected.media.displayPermission && mediaAssets[0]?.displayPermission !== expected.media.displayPermission) add('MEDIA_DISPLAY_PERMISSION_CONTRACT', expected.id, { expected: expected.media.displayPermission, actual: mediaAssets[0]?.displayPermission || null })
  if (selectedHeroes.length !== expected.media.selectedHeroCount) add('MEDIA_SELECTED_HERO_COUNT_CONTRACT', expected.id, { expected: expected.media.selectedHeroCount, actual: selectedHeroes.length })
  if (media.selectionReview?.publicProjectionIncludesMedia !== expected.media.publicProjectionIncludesMedia) add('MEDIA_PUBLIC_PROJECTION_CONTRACT', expected.id, { expected: expected.media.publicProjectionIncludesMedia, actual: media.selectionReview?.publicProjectionIncludesMedia ?? null })
  if (expected.id === 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663' && mediaAssets[0]) {
    const asset = mediaAssets[0]
    const spatial = evaluateCameraCoordinate({ cameraCoordinates: asset.cameraCoordinates, geometry: packagedBoundary.geometry })
    const crop = evaluateResponsiveCropReview(asset.responsiveCropReview)
    const failedSlots = crop.slots.filter((slot) => !slot.excludesAllSensitiveRegions).map((slot) => slot.slotId)
    if (
      spatial.contained !== true
      || spatial.distanceToBoundaryM !== 74.22
      || asset.spatialVerification?.boundarySha256 !== boundarySha256
      || asset.boundaryRelation !== spatial.relation
    ) add('WAT_MANGKON_RING_AWARE_MEDIA_CONTRACT', expected.id, { spatial, spatialVerification: asset.spatialVerification })
    if (
      crop.excludesAllSensitiveRegionsAtEverySlot !== false
      || !failedSlots.includes('desktop_1440x470')
      || !failedSlots.includes('tablet_1024x470')
      || !failedSlots.includes('independent_760x540')
      || !(media.selectionReview?.failedGates || []).includes('crop')
      || !(media.selectionReview?.failedGates || []).includes('dignity')
    ) add('WAT_MANGKON_RENDERED_CROP_DIGNITY_CONTRACT', expected.id, { failedSlots, failedGates: media.selectionReview?.failedGates || [] })
  }
  if (expected.media.publicProjectionIncludesMedia) {
    const selected = selectedHeroes[0]
    const heroMatchesLedger = selected
      && projectedHero
      && projectedHero.url === selected.directImageUrl
      && projectedHero.sourceUrl === selected.sourcePageUrl
      && projectedHero.credit === selected.requiredAttributionText
      && projectedHero.licenseUrl === selected.licenseUrl
      && projectedHero.usageRightsStatus === selected.usageRightsStatus
      && projectedHero.alt?.th === selected.altText
      && projectedHero.caption?.th === selected.caption
      && typeof projectedHero.alt?.en === 'string'
      && projectedHero.alt.en.trim()
      && typeof projectedHero.caption?.en === 'string'
      && projectedHero.caption.en.trim()
    if (!heroMatchesLedger) add('MEDIA_HERO_LEDGER_PROJECTION_MISMATCH', expected.id)
  } else if (projectedHero) {
    add('MEDIA_HERO_MUST_BE_WITHHELD', expected.id)
  }
  if (qa.publicGate !== 'fail' || qa.publicProjectionCompatibility?.publicationAuthorized !== false || qa.publicProjectionCompatibility?.activationStatus !== 'not_active' || qa.publicProjectionCompatibility?.indexPolicy !== 'noindex') add('RESEARCH_QA_SAFETY', expected.id)

  const thaiClaimIds = page.evidence?.claimSourceMap?.map((row) => row.claimId) || []
  const englishClaims = page.body?.localizedContent?.en?.claimTranslations || []
  if (!equalSets(thaiClaimIds, claims.filter((row) => row.publishable === true).map((row) => row.claimId)) || !equalSets(thaiClaimIds, englishClaims.map((row) => row.claimId))) add('CLAIM_LANGUAGE_PROJECTION_PARITY', expected.id)

  if (expected.outputType === 'source_limited_planning_draft') {
    const thModules = page.body?.supportedModules
    const enModules = page.body?.localizedContent?.en?.supportedModules
    if (thModules?.routeDraft?.routeWithheld !== true || (thModules?.routeDraft?.stops || []).length !== 0 || thModules?.decision?.recommendedDuration !== null) add('THAI_WITHHELD_ROUTE_DURATION', expected.id)
    if (enModules?.routeDraft?.routeWithheld !== true || (enModules?.routeDraft?.stops || []).length !== 0 || enModules?.decision?.recommendedDuration !== null) add('ENGLISH_WITHHELD_ROUTE_DURATION', expected.id)
    if (prewriting.routeSpine?.routeWithheld !== true || (prewriting.routeSpine?.selectedCandidateIds || []).length !== 0) add('PREWRITING_WITHHELD_ROUTE', expected.id)
  } else {
    if (page.body?.supportedModules || page.body?.localizedContent?.en?.supportedModules) add('ENTITY_PACK_TRIP_MODULE_LEAK', expected.id)
    const publicSeedText = JSON.stringify(page.body?.publicSeed || {})
    if (/เที่ยวตาม|ไปเยือน|ออกเดิน|visit this|go there|come visit/iu.test(publicSeedText)) add('ENTITY_PACK_VISIT_CTA', expected.id)
    if (expected.id === 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9' && parsed['entity-boundary.json'].geometry?.registryOperationalStatus !== 'REGENERATE_REQUIRED') add('BANG_YI_KAN_REGENERATE_STATUS', expected.id, parsed['entity-boundary.json'].geometry?.registryOperationalStatus)
  }

  summaries.push({
    localeId: expected.id,
    slug: expected.slug,
    outputType: expected.outputType,
    sidecarCount: filenames.length,
    sourceCount: sources.length,
    claimCount: claims.length,
    candidateCount: candidates.length,
    selectedAnchorCount: candidates.filter((row) => row.selectedAnchor === true).length,
    mediaAssetCount: mediaAssets.length,
    selectedHeroCount: selectedHeroes.length,
    publicProjectionIncludesMedia: media.selectionReview?.publicProjectionIncludesMedia ?? null,
    saturationReached: log.saturation?.reached,
    availableLanguages: page.locale?.availableLanguages,
    packagedBoundarySha256: boundarySha256,
  })
}

const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((row) => row.severity === severity).length]))
const report = {
  schemaVersion: 'citywiki-wave-c6-structural-schema-audit-v2',
  releaseId,
  generatedAt: new Date().toISOString(),
  localeCount: summaries.length,
  expectedArtifactsPerLocale: 11,
  artifactCount: artifacts.length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  policy: 'Five fixed C6 output modes, exact nine-sidecar dossiers, one packaged promoted public boundary per locale, strict false-saturation receipts, bilingual parity, no route/duration invention, exact governed per-locale media disposition and immutable publication safety.',
  summaries,
  artifacts,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportFile, localeCount: summaries.length, artifactCount: artifacts.length, severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
