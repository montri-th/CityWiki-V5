#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { evaluateCameraCoordinate } from './media-spatial-crop-policy.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(projectRoot, process.argv.find((arg) => arg.startsWith('--release='))?.slice(10) || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const output = path.resolve(projectRoot, process.argv.find((arg) => arg.startsWith('--output='))?.slice(9) || path.join(releaseRoot, 'qa/c7-structural-schema.json'))
const releaseId = path.basename(releaseRoot)
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const equalSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}

const expected = [
  { id: '746242dc-d017-4a18-ab79-4e97b74dfab4', rank: 28, slug: 'suan-mali', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { id: 'bbe945f8-ca7f-4841-be46-a05dc04a9fc5', rank: 31, slug: 'sang-hee', outputType: 'source_limited_planning_draft', selectedHeroCount: 1 },
  { id: 'd553ab57-abc8-4b95-a7a1-8b66e60253d5', rank: 32, slug: 'klongtoei-market', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { id: '184a78b7-c0ed-4f47-825a-7689219dc8b9', rank: 33, slug: 'bang-rak', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { id: '9d8062bb-f8a9-431d-8b97-06f855e178cf', rank: 34, slug: 'rama-3-east', outputType: 'field_verification_pack', selectedHeroCount: 0 },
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
const rows = []
const artifacts = []
const add = (localeId, code, detail = null, severity = 'P0') => issues.push({ severity, localeId, code, detail })

for (const row of expected) {
  const researchDir = path.join(releaseRoot, 'research', row.id)
  const names = (await readdir(researchDir)).filter((name) => name.endsWith('.json')).sort()
  if (!equalSets(names, Object.keys(sidecars))) add(row.id, 'EXACT_NINE_SIDECARS_FAILED', names)
  const docs = {}
  for (const [name, schemaVersion] of Object.entries(sidecars)) {
    const file = path.join(researchDir, name)
    const bytes = await readFile(file)
    docs[name] = JSON.parse(bytes)
    artifacts.push({ localeId: row.id, role: name, path: file, bytes: bytes.length, sha256: sha256(bytes) })
    if (docs[name].schemaVersion !== schemaVersion) add(row.id, 'SIDECAR_SCHEMA_VERSION', { name, expected: schemaVersion, actual: docs[name].schemaVersion })
    if (docs[name].releaseId !== releaseId || docs[name].localeId !== row.id) add(row.id, 'SIDECAR_ENVELOPE_IDENTITY', name)
  }

  const localeFile = path.join(releaseRoot, 'locales', `${row.id}.json`)
  const localeBytes = await readFile(localeFile)
  const page = JSON.parse(localeBytes)
  artifacts.push({ localeId: row.id, role: 'reader-projection', path: localeFile, bytes: localeBytes.length, sha256: sha256(localeBytes) })
  if (page.schemaVersion !== 'citywiki-adaptive-public-locale-v2') add(row.id, 'PUBLIC_SCHEMA_VERSION', page.schemaVersion)
  if (page.releaseId !== releaseId || page.locale?.localeId !== row.id || page.locale?.rank !== row.rank || page.locale?.slug !== row.slug) add(row.id, 'PUBLIC_IDENTITY')
  if (page.status?.outputType !== row.outputType || page.body?.kind !== row.outputType) add(row.id, 'FIXED_OUTPUT_MODE', page.status?.outputType)
  if (page.status?.activationStatus !== 'not_active' || page.status?.publicationAuthorized !== false || page.status?.indexPolicy !== 'noindex' || page.quality?.indexedPublicationBlocked !== true) add(row.id, 'PUBLIC_SAFETY_CONSTANTS')
  if (!equalSets(page.locale?.availableLanguages, ['th', 'en']) || page.body?.localizedContent?.en?.language !== 'en') add(row.id, 'BILINGUAL_PARITY')

  const boundaryFile = path.join(releaseRoot, 'boundaries', `${row.id}.geojson`)
  const boundaryBytes = await readFile(boundaryFile)
  const boundary = JSON.parse(boundaryBytes)
  const boundaryDigest = sha256(boundaryBytes)
  artifacts.push({ localeId: row.id, role: 'packaged-boundary', path: boundaryFile, bytes: boundaryBytes.length, sha256: boundaryDigest })
  if (boundary.type !== 'Feature' || boundary.properties?.schema_version !== 'citywiki-locale-boundary-v1' || boundary.properties?.locale_id !== row.id) add(row.id, 'BOUNDARY_SCHEMA_IDENTITY')
  if (page.boundary?.geometrySha256 !== boundaryDigest || docs['entity-boundary.json'].geometry?.geometrySha256 !== boundaryDigest) add(row.id, 'BOUNDARY_SHA_MISMATCH', boundaryDigest)
  if (path.resolve(path.dirname(localeFile), page.boundary?.geometryPath || '') !== boundaryFile || path.resolve(researchDir, docs['entity-boundary.json'].geometry?.geometryPath || '') !== boundaryFile) add(row.id, 'BOUNDARY_PATH_MISMATCH')
  if (['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256'].some((key) => key in (boundary.properties || {}))) add(row.id, 'BOUNDARY_INTERNAL_PROVENANCE_LEAK')

  const log = docs['research-log.json']
  const sources = docs['source-ledger.json'].sources || []
  const candidates = docs['candidate-ledger.json'].candidates || []
  const claims = docs['claim-ledger.json'].claims || []
  const media = docs['media-ledger.json']
  const qa = docs['qa-research.json']
  if (log.receiptContractVersion !== 'citywiki-research-attempt-receipt-contract-v1' || log.strictReceiptRecovery !== true) add(row.id, 'STRICT_RECEIPT_CONTRACT')
  if (log.saturation?.reached !== false || log.saturation?.allAccessibleChannelsExhausted !== false || log.saturation?.status !== 'not_claimed_after_strict_receipt_recovery') add(row.id, 'FALSE_SATURATION_REQUIRED')
  if (candidates.some((candidate) => candidate.selectedAnchor === true)) add(row.id, 'SELECTED_ANCHOR_FORBIDDEN')
  const selectedMedia = (media.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal')
  if (selectedMedia.length !== row.selectedHeroCount || Boolean(page.media?.hero) !== (row.selectedHeroCount === 1)) add(row.id, 'HERO_LEDGER_PROJECTION_MISMATCH', { selected: selectedMedia.length, projection: Boolean(page.media?.hero) })
  if (media.selectionReview?.publicProjectionIncludesMedia !== (row.selectedHeroCount === 1)) add(row.id, 'MEDIA_SELECTION_REVIEW_MISMATCH')
  if (row.id === '184a78b7-c0ed-4f47-825a-7689219dc8b9') {
    const asset = (media.mediaAssets || []).find((candidate) => candidate.mediaAssetId === 'brk-media-bangkokian-museum-2026-01')
    if (!asset || asset.status !== 'withheld_after_revalidation' || asset.displayPermission !== 'withheld_boundary_containment') {
      add(row.id, 'BANG_RAK_OUTSIDE_HERO_NOT_WITHHELD')
    } else {
      const spatial = evaluateCameraCoordinate({ cameraCoordinates: asset.cameraCoordinates, geometry: boundary.geometry })
      if (
        spatial.contained !== false
        || spatial.distanceToBoundaryM !== 77.05
        || asset.spatialVerification?.boundarySha256 !== boundaryDigest
        || asset.boundaryRelation !== spatial.relation
      ) add(row.id, 'BANG_RAK_RING_AWARE_MEDIA_CONTRACT', { spatial, spatialVerification: asset.spatialVerification })
    }
    if (!(media.selectionReview?.failedGates || []).some((gate) => /boundary_containment/iu.test(gate))) {
      add(row.id, 'BANG_RAK_BOUNDARY_FAILURE_GATE_MISSING')
    }
  }
  if (qa.publicGate !== 'fail' || qa.publicProjectionCompatibility?.publicationAuthorized !== false || qa.publicProjectionCompatibility?.activationStatus !== 'not_active' || qa.publicProjectionCompatibility?.indexPolicy !== 'noindex') add(row.id, 'RESEARCH_QA_SAFETY')
  const projectedClaims = page.evidence?.claimSourceMap?.map((claim) => claim.claimId) || []
  const englishClaims = page.body?.localizedContent?.en?.claimTranslations?.map((claim) => claim.claimId) || []
  const publishableClaims = claims.filter((claim) => claim.publishable === true).map((claim) => claim.claimId)
  if (!equalSets(projectedClaims, publishableClaims) || !equalSets(projectedClaims, englishClaims)) add(row.id, 'CLAIM_PROJECTION_PARITY')

  if (row.outputType === 'source_limited_planning_draft') {
    for (const modules of [page.body?.supportedModules, page.body?.localizedContent?.en?.supportedModules]) {
      if (modules?.routeDraft?.routeWithheld !== true || (modules?.routeDraft?.stops || []).length || modules?.decision?.recommendedDuration !== null) add(row.id, 'ROUTE_OR_DURATION_LEAK')
    }
  } else {
    if (candidates.length !== 0) add(row.id, 'FIELD_PACK_CANDIDATES_NOT_ZERO', candidates.length)
    if (page.body?.supportedModules || page.body?.localizedContent?.en?.supportedModules || page.media?.hero) add(row.id, 'FIELD_PACK_TRIP_OR_MEDIA_LEAK')
  }

  rows.push({ localeId: row.id, rank: row.rank, slug: row.slug, outputType: row.outputType, sidecarCount: names.length, sourceCount: sources.length, candidateCount: candidates.length, claimCount: claims.length, selectedAnchorCount: 0, selectedHeroCount: selectedMedia.length, packagedBoundarySha256: boundaryDigest })
}

const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]))
const report = { schemaVersion: 'citywiki-wave-c7-structural-schema-audit-v1', releaseId, generatedAt: new Date().toISOString(), localeCount: rows.length, artifactCount: artifacts.length, severityCounts, passed: Object.values(severityCounts).every((count) => count === 0), rows, artifacts, issues }
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ output, localeCount: rows.length, artifactCount: artifacts.length, severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
