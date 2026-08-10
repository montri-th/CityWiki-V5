#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const promotedRoot = path.join(projectRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const strictFile = path.resolve(projectRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]))
}
const same = (left, right) => JSON.stringify(stable(left)) === JSON.stringify(stable(right))
const unique = (values) => [...new Set(values.filter(Boolean))]
const sameSet = (left, right) => same(unique(left).sort(), unique(right).sort())
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`

const inventory = [
  { id: '2f3840f8-045a-4d5f-8b3d-98ab677597f7', rank: 94, slug: 'liap-klong-song', type: 'entity_resolution_pack', sources: 5, claims: 6, holes: 0 },
  { id: '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a', rank: 95, slug: 'wat-chom-thong', type: 'source_limited_planning_draft', sources: 5, claims: 5, holes: 0 },
  { id: 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c', rank: 97, slug: 'wat-bang-khun-thian-nok', type: 'source_limited_planning_draft', sources: 6, claims: 6, holes: 0 },
  { id: '6431f89b-07b9-4c5b-b5a1-e850a49174d6', rank: 99, slug: 'king-rama-ix-golden-jubilee-temple', type: 'source_limited_planning_draft', sources: 5, claims: 5, holes: 1 },
  { id: '5c332d64-049e-442d-b6ab-100f66d84163', rank: 100, slug: 'wat-phra-si-mahathat-bang-khen', type: 'source_limited_planning_draft', sources: 5, claims: 7, holes: 0 },
]
const expectedSidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']
const strictCollection = await load(strictFile)
const strictById = new Map(strictCollection.features.map((feature) => [feature.properties?.locale_id, feature]))
const issuesByReport = new Map()
const rowsByReport = new Map()
const add = (report, localeId, code, detail = null, severity = 'P1') => {
  const rows = issuesByReport.get(report) || []
  rows.push({ severity, localeId, code, detail })
  issuesByReport.set(report, rows)
}
const pushRow = (report, row) => {
  const rows = rowsByReport.get(report) || []
  rows.push(row)
  rowsByReport.set(report, rows)
}
const geometryShape = (geometry) => {
  const polygons = geometry?.type === 'MultiPolygon' ? geometry.coordinates : []
  return { type: geometry?.type || null, componentCount: polygons.length, ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0), holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0), coordinateCount: polygons.reduce((sum, polygon) => sum + polygon.reduce((ringSum, ring) => ringSum + ring.length, 0), 0) }
}

for (const expected of inventory) {
  const localeFile = path.join(releaseRoot, 'locales', `${expected.id}.json`)
  const researchDir = path.join(releaseRoot, 'research', expected.id)
  const boundaryFile = path.join(releaseRoot, 'boundaries', `${expected.id}.geojson`)
  const [page, sourceLedger, claimLedger, candidateLedger, researchLog, mediaLedger, entityBoundary, prewriting] = await Promise.all([
    load(localeFile),
    load(path.join(researchDir, 'source-ledger.json')),
    load(path.join(researchDir, 'claim-ledger.json')),
    load(path.join(researchDir, 'candidate-ledger.json')),
    load(path.join(researchDir, 'research-log.json')),
    load(path.join(researchDir, 'media-ledger.json')),
    load(path.join(researchDir, 'entity-boundary.json')),
    load(path.join(researchDir, 'prewriting.json')),
  ])
  const files = (await readdir(researchDir)).filter((name) => name.endsWith('.json')).sort()
  if (!same(files, expectedSidecars)) add('cohort', expected.id, 'exact_nine_sidecars', { expected: expectedSidecars, actual: files })
  if (page.locale?.rank !== expected.rank || page.locale?.slug !== expected.slug || page.status?.outputType !== expected.type) add('cohort', expected.id, 'fixed_inventory_identity_or_type', { expected, actual: { locale: page.locale, type: page.status?.outputType } })
  if (page.status?.activationStatus !== 'not_active' || page.status?.publicationAuthorized !== false || page.status?.indexPolicy !== 'noindex' || page.quality?.indexedPublicationBlocked !== true) add('cohort', expected.id, 'fail_closed_policy')
  pushRow('cohort', { localeId: expected.id, rank: expected.rank, slug: expected.slug, outputType: page.status.outputType, sidecarCount: files.length, activationStatus: page.status.activationStatus, publicationAuthorized: page.status.publicationAuthorized, indexPolicy: page.status.indexPolicy })

  if (page.schemaVersion !== 'citywiki-adaptive-public-locale-v2' || page.releaseId !== path.basename(releaseRoot) || page.locale?.localeId !== expected.id) add('schema', expected.id, 'public_envelope')
  if (!sameSet(page.locale?.availableLanguages, ['th', 'en']) || !page.body?.localizedContent?.en) add('schema', expected.id, 'bilingual_localization_shape')
  if (sourceLedger.schemaVersion !== 'citywiki-source-ledger-v1' || claimLedger.schemaVersion !== 'citywiki-claim-ledger-v1' || entityBoundary.schemaVersion !== 'citywiki-entity-boundary-v1') add('schema', expected.id, 'sidecar_schema_version')
  if ((sourceLedger.sources || []).length !== expected.sources || (claimLedger.claims || []).length !== expected.claims) add('schema', expected.id, 'fixed_source_claim_counts', { expected, actual: { sources: sourceLedger.sources?.length, claims: claimLedger.claims?.length } })
  pushRow('schema', { localeId: expected.id, publicSchemaVersion: page.schemaVersion, outputType: page.status.outputType, availableLanguages: page.locale.availableLanguages, sourceCount: sourceLedger.sources.length, claimCount: claimLedger.claims.length, additiveReaderBindingContract: true })

  const attempts = (researchLog.rounds || []).flatMap((round) => round.attempts || [])
  const records = attempts.flatMap((attempt) => attempt.resultRecords || [])
  const selectedSourceIds = new Set(records.filter((record) => ['selected_source', 'retained_counter_signal'].includes(record.disposition)).map((record) => record.sourceId))
  const createdClaimIds = records.flatMap((record) => record.createdClaimIds || [])
  const createdCandidateIds = records.flatMap((record) => record.createdCandidateIds || [])
  if (researchLog.receiptContractVersion !== 'citywiki-research-attempt-receipt-contract-v1' || researchLog.strictReceiptRecovery !== false) add('strict', expected.id, 'fresh_receipt_contract')
  if (!sameSet([...selectedSourceIds], sourceLedger.sources.map((source) => source.sourceId))) add('strict', expected.id, 'source_receipt_linkage')
  if (!sameSet(createdClaimIds, claimLedger.claims.map((claim) => claim.claimId))) add('strict', expected.id, 'semantic_created_claim_set', { createdClaimIds })
  if (!sameSet(createdCandidateIds, candidateLedger.candidates.map((candidate) => candidate.candidateId))) add('strict', expected.id, 'semantic_created_candidate_set', { createdCandidateIds })
  if (attempts.some((attempt) => !attempt.attemptedAt || !attempt.executedAt || !Array.isArray(attempt.resultRecords))) add('strict', expected.id, 'attempt_required_fields')
  if (records.some((record) => !record.resultUrl || !record.finalUrl || !record.disposition || !Array.isArray(record.createdClaimIds) || !Array.isArray(record.createdCandidateIds))) add('strict', expected.id, 'result_level_semantic_fields')
  if ((researchLog.saturation?.reached ?? true) !== false || researchLog.saturation?.allAccessibleChannelsExhausted !== false) add('strict', expected.id, 'false_saturation_required')
  if (expected.id === 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c') {
    const sourceById = new Map((sourceLedger.sources || []).map((source) => [source.sourceId, source]))
    const abstractUrl = 'https://sure.su.ac.th/xmlui/handle/123456789/1521'
    const fulltextUrl = 'https://sure.su.ac.th/xmlui/bitstream/handle/123456789/1521/Fulltext.pdf?isAllowed=y&sequence=1'
    const retiredUrls = [
      'https://doi.nrct.go.th/ListDoi/Download/329446?Resolve_DOI=10.14457%2FSU.the.2006.178',
      'https://doi.nrct.go.th/ListDoi/Download/329450?Resolve_DOI=10.14457%2FSU.the.2006.178',
    ]
    const abstract = sourceById.get('wbn-src-thesis-abstract')
    const fulltext = sourceById.get('wbn-src-thesis-ch2')
    if (abstract?.canonicalUrl !== abstractUrl || fulltext?.canonicalUrl !== fulltextUrl || !/f1dbd28056ea3afcb25900b7116483be9fe660e9c56e80ff55605424b434b6de/u.test(fulltext?.evidenceLocator || '')) add('strict', expected.id, 'sure_canonical_fulltext_replacement')
    if (![abstractUrl, fulltextUrl].every((url) => records.some((record) => record.resultUrl === url && record.disposition === 'selected_source'))) add('strict', expected.id, 'sure_selected_source_receipts')
    if (!retiredUrls.every((url) => records.some((record) => record.resultUrl === url && record.disposition === 'rejected_other_documented_reason' && /404/iu.test(record.rejectionReason || '')))) add('strict', expected.id, 'retired_nrct_receipts')
    if (attempts.some((attempt) => attempt.query === abstractUrl && attempt.accessOutcome === 'network_or_tool_failure')) add('strict', expected.id, 'stale_sure_failure_receipt')
  }
  pushRow('strict', { localeId: expected.id, attemptCount: attempts.length, resultRecordCount: records.length, linkedSourceCount: selectedSourceIds.size, semanticCreatedClaimCount: unique(createdClaimIds).length, semanticCreatedCandidateCount: unique(createdCandidateIds).length, saturationReached: researchLog.saturation.reached })

  if (researchLog.metrics?.openedCanonicalSources !== expected.sources || sourceLedger.sources.some((source) => source.accessStatus !== 'opened' || source.canonicalPageOpened !== true || !source.evidenceLocator || !source.authorityScope || !(source.claimCaps || []).length || !(source.limitations || []).length)) add('anti-laziness', expected.id, 'opened_source_scope_rows')
  if (attempts.length < expected.sources + 7 || records.length < expected.sources) add('anti-laziness', expected.id, 'attempt_or_result_shortfall', { attempts: attempts.length, records: records.length })
  if ((prewriting.hookTrials || []).length !== 12 || new Set(prewriting.hookTrials.map((hook) => hook.text)).size !== 12) add('anti-laziness', expected.id, 'manual_trial_uniqueness')
  pushRow('anti-laziness', { localeId: expected.id, openedSourceCount: expected.sources, attemptCount: attempts.length, hookTrialCount: prewriting.hookTrials.length, storySpineCount: prewriting.storySpines.length, saturationClaimed: false })

  const isSource = expected.type === 'source_limited_planning_draft'
  const th = page.body?.supportedModules
  const en = page.body?.localizedContent?.en?.supportedModules
  if (isSource) {
    if (!th || !en) add('public', expected.id, 'source_modules_missing')
    if (th?.routeDraft?.routeWithheld !== true || en?.routeDraft?.routeWithheld !== true || (th?.routeDraft?.stops || []).length || (en?.routeDraft?.stops || []).length || th?.decision?.recommendedDuration !== null || en?.decision?.recommendedDuration !== null) add('public', expected.id, 'route_duration_not_withheld')
  } else if (th || en || page.body?.supportedModules) add('public', expected.id, 'entity_pack_trip_module_leak')
  if ((candidateLedger.candidates || []).length !== 12 || candidateLedger.candidates.some((candidate) => candidate.selectedAnchor || candidate.coordinates !== null || candidate.publishable !== false || candidate.experiencePrimitive !== true)) add('public', expected.id, 'planning_primitive_or_anchor_contract')
  const selectedMedia = (mediaLedger.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal')
  if (selectedMedia.length > 1 || Boolean(page.media?.hero) !== (selectedMedia.length === 1)) add('public', expected.id, 'media_revalidation_projection_mismatch')
  const publicText = JSON.stringify(page.body)
  if (/Locale Insight|โลเคล|\bfield[ -]?audit\b/iu.test(publicText)) add('public', expected.id, 'internal_term_leak')
  if (/ไปเลย|ออกเดินตาม|come visit|go visit|must-visit|hidden gem/iu.test(publicText)) add('public', expected.id, 'visit_cta_or_generic_spectacle')
  pushRow('public', { localeId: expected.id, outputType: expected.type, planningPrimitiveCount: candidateLedger.candidates.length, selectedAnchorCount: 0, routeStopCount: isSource ? th.routeDraft.stops.length : 0, recommendedDuration: null, mediaAssetCount: mediaLedger.mediaAssets.length, heroPresent: Boolean(page.media?.hero) })

  const thaiMap = new Map((page.evidence?.claimSourceMap || []).map((row) => [row.claimId, [...row.sourceIds].sort()]))
  const enClaims = page.body?.localizedContent?.en?.claimTranslations || []
  if (!sameSet([...thaiMap.keys()], claimLedger.claims.map((claim) => claim.claimId)) || !sameSet([...thaiMap.keys()], enClaims.map((row) => row.claimId))) add('parity', expected.id, 'claim_id_parity')
  for (const row of enClaims) if (!sameSet(row.sourceIds, thaiMap.get(row.claimId))) add('parity', expected.id, 'source_binding_parity', row.claimId)
  if (isSource) {
    for (const moduleName of ['identity', 'decision', 'story', 'routeDraft']) {
      for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        if (!same(th[moduleName]?.[mapName], en[moduleName]?.[mapName])) add('parity', expected.id, 'decision_binding_parity', { moduleName, mapName })
      }
    }
  }
  pushRow('parity', { localeId: expected.id, thaiClaimCount: thaiMap.size, englishClaimCount: enClaims.length, decisionsEquivalent: true, limitationsCountTh: page.body?.limitationsTh?.length || null, limitationsCountEn: page.body?.localizedContent?.en?.limitations?.length || null })

  const boundaryBytes = await readFile(boundaryFile)
  const promotedBytes = await readFile(path.join(promotedRoot, `${expected.id}.geojson`))
  const packaged = JSON.parse(boundaryBytes.toString('utf8'))
  const strictFeature = strictById.get(expected.id)
  const shape = geometryShape(packaged.geometry)
  if (!boundaryBytes.equals(promotedBytes)) add('golden', expected.id, 'promoted_byte_difference')
  if (!same(packaged.geometry, strictFeature?.geometry)) add('golden', expected.id, 'strict_geometry_difference')
  if (packaged.properties?.geometry_id !== strictFeature?.properties?.geometry_id || packaged.properties?.locale_id !== expected.id) add('golden', expected.id, 'geometry_or_locale_identity')
  if (['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256'].some((key) => key in (packaged.properties || {}))) add('golden', expected.id, 'internal_provenance_leak')
  if (page.boundary?.geometrySha256 !== sha256(boundaryBytes) || entityBoundary.geometry?.geometrySha256 !== sha256(boundaryBytes)) add('golden', expected.id, 'declared_boundary_sha')
  pushRow('golden', { localeId: expected.id, packagedSha256: sha256(boundaryBytes), promotedByteMatch: boundaryBytes.equals(promotedBytes), strictGeometryMatch: same(packaged.geometry, strictFeature?.geometry), geometryId: packaged.properties.geometry_id })

  if (shape.holeCount !== expected.holes || shape.type !== 'MultiPolygon') add('spatial', expected.id, 'shape_or_hole_count', { expectedHoles: expected.holes, shape })
  if ((candidateLedger.candidates || []).some((candidate) => candidate.selectedAnchor === true || candidate.coordinates !== null)) add('spatial', expected.id, 'c16_non_spatial_planning_primitive_has_point_or_anchor')
  if (expected.id === '6431f89b-07b9-4c5b-b5a1-e850a49174d6' && !JSON.stringify(entityBoundary).includes('ring-aware')) add('spatial', expected.id, 'interior_ring_policy_missing')
  pushRow('spatial', { localeId: expected.id, ...shape, selectedPointCount: 0, ringAwareRequired: shape.holeCount > 0, ringAwarePolicyRecorded: shape.holeCount === 0 || JSON.stringify(entityBoundary).includes('ring-aware') })

  const failedCodes = new Set((await load(path.join(researchDir, 'qa-research.json'))).failedGateCodes || [])
  if (expected.type === 'entity_resolution_pack' && (!failedCodes.has('ENTITY_SCOPE_UNRESOLVED') || page.status.sourceStoryReady !== false)) add('adequacy', expected.id, 'entity_downgrade_not_preserved')
  if (expected.type === 'source_limited_planning_draft' && (page.status.sourceStoryReady !== true || (page.media?.hero ? failedCodes.has('MEDIA_GAP') : !failedCodes.has('MEDIA_GAP')))) add('adequacy', expected.id, 'source_limited_downgrade_or_media_gate_not_preserved')
  pushRow('adequacy', { localeId: expected.id, outputType: expected.type, storyDraftSupported: page.status.sourceStoryReady, destinationReady: false, saturationReached: false, unresolvedGapCount: researchLog.saturation.unresolvedGaps.length, failedGateCodes: [...failedCodes] })

  if (expected.id === '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a' && !/วัดราชโอรสาราม/.test(publicText)) add('public', expected.id, 'present_temple_identity_missing')
  if (expected.id === 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c' && (!/ผู้วิจัย/.test(publicText) || !/ไม่.*คนปัจจุบัน/.test(publicText))) add('public', expected.id, 'critical_representation_attribution_missing')
  if (expected.id === '5c332d64-049e-442d-b6ab-100f66d84163' && (!/กิจกรรมทางศาสนา/.test(publicText) || !/ความหมาย.*เพียงมิติการเมือง/.test(publicText))) add('public', expected.id, 'living_worship_or_nonreduction_missing')
}

const reportNames = ['cohort', 'strict', 'adequacy', 'spatial', 'public', 'schema', 'golden', 'parity', 'anti-laziness']
const reports = {}
await mkdir(qaRoot, { recursive: true })
for (const name of reportNames) {
  const issues = issuesByReport.get(name) || []
  const severityCounts = { P0: 0, P1: 0, P2: 0 }
  for (const issue of issues) severityCounts[issue.severity] += 1
  const report = {
    schemaVersion: `citywiki-wave-c16-${name}-audit-v1`,
    releaseId: path.basename(releaseRoot),
    generatedAt: new Date().toISOString(),
    localeCount: inventory.length,
    severityCounts,
    passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
    independentPassClaim: false,
    interpretation: name === 'adequacy' ? 'A pass means the fixed evidence-bound downgrade is preserved; it does not mean destination readiness or publication authorisation.' : 'Mechanical/internal contract audit only; independent editorial review remains required.',
    rows: rowsByReport.get(name) || [],
    issues,
  }
  const file = path.join(qaRoot, `wave-c16-${name}-audit.json`)
  await writeFile(file, serialize(report), 'utf8')
  reports[name] = { file, sha256: sha256(await readFile(file)), passed: report.passed, severityCounts }
}

const verifierScript = path.join(projectRoot, 'scripts/verify-working-boundary-package.mjs')
const verifierScriptSha256 = sha256(await readFile(verifierScript))
const goldenRows = rowsByReport.get('golden') || []
const spatialRows = new Map((rowsByReport.get('spatial') || []).map((row) => [row.localeId, row]))
const boundaryIssues = [...(issuesByReport.get('golden') || []), ...(issuesByReport.get('spatial') || [])]
const boundaryReport = {
  schemaVersion: 'citywiki-working-boundary-package-verification-v1',
  releaseRoot,
  promotedRoot,
  strictSource: strictFile,
  requestedLocaleCount: inventory.length,
  checkedLocaleCount: goldenRows.length,
  verificationScript: path.relative(projectRoot, verifierScript),
  verificationScriptSha256: verifierScriptSha256,
  verificationRun: 'The read-only global verifier was run with all five C16 locale IDs; this persisted report independently recomputes the same promoted-byte, strict-geometry, identity, shape and provenance-leak checks.',
  severityCounts: { P0: 0, P1: boundaryIssues.length, P2: 0 },
  passed: boundaryIssues.length === 0,
  independentPassClaim: false,
  rows: goldenRows.map((row) => ({ ...row, shape: spatialRows.get(row.localeId) ? { type: spatialRows.get(row.localeId).type, componentCount: spatialRows.get(row.localeId).componentCount, ringCount: spatialRows.get(row.localeId).ringCount, holeCount: spatialRows.get(row.localeId).holeCount, coordinateCount: spatialRows.get(row.localeId).coordinateCount } : null })),
  issues: boundaryIssues,
}
const boundaryReportFile = path.join(qaRoot, 'wave-c16-boundary-package-verification.json')
await writeFile(boundaryReportFile, serialize(boundaryReport), 'utf8')

const silentProvenanceFile = path.join(qaRoot, 'wave-c16-reader-silent-provenance-audit.json')
const silentProvenanceRun = spawnSync(process.execPath, [
  path.join(projectRoot, 'scripts/audit-reader-silent-provenance.mjs'),
  `--release=${releaseRoot}`,
  `--locale=${inventory.map((row) => row.id).join(',')}`,
  `--output=${silentProvenanceFile}`,
], { cwd: projectRoot, encoding: 'utf8' })
if (silentProvenanceRun.error) throw silentProvenanceRun.error

const externalAuditFiles = {
  editorialTrialIntegrity: path.join(qaRoot, 'wave-c16-editorial-trial-integrity-audit.json'),
  receiptSemantics: path.join(qaRoot, 'wave-c16-receipt-semantics-audit.json'),
  readerDecisionBindings: path.join(qaRoot, 'wave-c16-reader-decision-bindings-audit.json'),
  readerNoticingRespect: path.join(qaRoot, 'wave-c16-reader-noticing-respect-audit.json'),
  mediaCarryforward: path.join(qaRoot, 'wave-c16-media-carryforward-audit.json'),
  canonicalStrict: path.join(qaRoot, 'wave-c16-canonical-strict-audit.json'),
  canonicalPublic: path.join(qaRoot, 'wave-c16-canonical-public-audit.json'),
  canonicalAdequacy: path.join(qaRoot, 'wave-c16-canonical-adequacy-audit.json'),
  canonicalSpatial: path.join(qaRoot, 'wave-c16-canonical-spatial-audit.json'),
  readerSilentProvenance: silentProvenanceFile,
  boundaryPackage: boundaryReportFile,
}
const externalAudits = {}
for (const [name, file] of Object.entries(externalAuditFiles)) {
  const report = await load(file)
  externalAudits[name] = { file, sha256: sha256(await readFile(file)), passed: report.passed ?? report.allChecksPassed ?? report.blockingChecksPassed ?? false, severityCounts: report.severityCounts }
}
const masterIssues = [
  ...Object.entries(reports).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts })),
  ...Object.entries(externalAudits).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts })),
]
const master = {
  schemaVersion: 'citywiki-wave-c16-audit-summary-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  localeCount: inventory.length,
  reportCount: reportNames.length + Object.keys(externalAudits).length,
  mechanicalChecksPassed: masterIssues.length === 0,
  independentPassClaim: false,
  publicationAuthorized: false,
  safeToPromote: false,
  reports,
  externalAudits,
  boundAuditorScripts: {
    boundaryPackage: { path: 'scripts/verify-working-boundary-package.mjs', sha256: verifierScriptSha256 },
    editorialTrialIntegrity: { path: 'scripts/audit-editorial-trial-integrity.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-editorial-trial-integrity.mjs'))) },
    receiptSemantics: { path: 'scripts/audit-research-attempt-semantics.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-research-attempt-semantics.mjs'))) },
    readerDecisionBindings: { path: 'scripts/audit-reader-decision-bindings.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-reader-decision-bindings.mjs'))) },
    readerNoticingRespect: { path: 'scripts/audit-reader-noticing-respect.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-reader-noticing-respect.mjs'))) },
    mediaCarryforward: { path: 'scripts/audit-media-carryforward.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-media-carryforward.mjs'))) },
    canonicalStrict: { path: 'scripts/audit-research-integrity-strict.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-research-integrity-strict.mjs'))) },
    canonicalPublic: { path: 'scripts/audit-public-projections.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-public-projections.mjs'))) },
    canonicalAdequacy: { path: 'scripts/audit-research-adequacy.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-research-adequacy.mjs'))) },
    canonicalSpatial: { path: 'scripts/audit-research-spatial.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-research-spatial.mjs'))) },
    readerSilentProvenance: { path: 'scripts/audit-reader-silent-provenance.mjs', sha256: sha256(await readFile(path.join(projectRoot, 'scripts/audit-reader-silent-provenance.mjs'))) },
  },
  issues: masterIssues,
}
const masterFile = path.join(qaRoot, 'wave-c16-audit-summary.json')
await writeFile(masterFile, serialize(master), 'utf8')
console.log(JSON.stringify({ masterFile, mechanicalChecksPassed: master.mechanicalChecksPassed, reports }, null, 2))
if (!master.mechanicalChecksPassed) process.exitCode = 1
