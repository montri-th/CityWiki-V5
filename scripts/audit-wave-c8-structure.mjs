#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(projectRoot, process.argv.find((arg) => arg.startsWith('--release='))?.slice(10) || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const output = path.resolve(projectRoot, process.argv.find((arg) => arg.startsWith('--output='))?.slice(9) || path.join(releaseRoot, 'qa/c8-structural-schema.json'))
const releaseId = path.basename(releaseRoot)
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const equalSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}

const expected = [
  { id: '97c9edab-8cde-4616-b4a0-5c5b1e3049ca', rank: 35, slug: 'misagavan', outputType: 'entity_resolution_pack', selectedHeroCount: 0 },
  { id: 'f2d3acd4-0320-4033-8cb9-f7ec18125db0', rank: 36, slug: 'ratchada-east', outputType: 'field_verification_pack', selectedHeroCount: 0 },
  { id: 'e427d510-3e61-4053-a28b-92b4143e7e0b', rank: 38, slug: 'wat-arun', outputType: 'source_limited_planning_draft', selectedHeroCount: 1 },
  { id: 'ff64f2e9-8739-47d1-ac1b-9240d70089ed', rank: 39, slug: 'sam-peng', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { id: '9fd5ff21-20da-431f-8b24-9528124ea504', rank: 40, slug: 'ari', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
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
const report = { schemaVersion: 'citywiki-wave-c8-structural-schema-audit-v1', releaseId, generatedAt: new Date().toISOString(), localeCount: rows.length, artifactCount: artifacts.length, severityCounts, passed: Object.values(severityCounts).every((count) => count === 0), rows, artifacts, issues }
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ output, localeCount: rows.length, artifactCount: artifacts.length, severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
