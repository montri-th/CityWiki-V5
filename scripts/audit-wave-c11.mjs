#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const releaseArg = `--release=${path.relative(projectRoot, releaseRoot)}`
const expected = [
  ['b1d3a414-359c-487c-9ff1-a383ce6e6d75', 'entity_resolution_pack', { contained: 17, near_edge: 19, outside: 0 }],
  ['deff5057-ff5e-43fc-bd4f-1c2ae0719719', 'entity_resolution_pack', { contained: 17, near_edge: 1, outside: 0 }],
  ['1eba4285-b0f8-4f67-8c1c-13f92c307ac9', 'field_verification_pack', { contained: 16, near_edge: 11, outside: 1 }],
  ['5d23d51b-af54-4bed-b6bd-5595782155d2', 'field_verification_pack', { contained: 17, near_edge: 0, outside: 0 }],
  ['f4746f48-02a1-4750-b4b8-c8413e8ac700', 'field_verification_pack', { contained: 15, near_edge: 6, outside: 1 }],
]
const ids = expected.map(([id]) => id)
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const allZero = (counts = {}) => Object.values(counts).every((count) => count === 0)
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collectStrings(row, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collectStrings(row, output))
  return output
}
const hasKey = (value, pattern) => {
  if (Array.isArray(value)) return value.some((row) => hasKey(row, pattern))
  if (!value || typeof value !== 'object') return false
  return Object.entries(value).some(([key, row]) => pattern.test(key) || hasKey(row, pattern))
}

await mkdir(qaRoot, { recursive: true })
const generic = [
  ['canonicalStrict', 'scripts/audit-research-integrity-strict.mjs', 'wave-c11-canonical-strict-audit.json', 'comma'],
  ['canonicalPublic', 'scripts/audit-public-projections.mjs', 'wave-c11-canonical-public-audit.json', 'comma'],
  ['canonicalAdequacy', 'scripts/audit-research-adequacy.mjs', 'wave-c11-canonical-adequacy-audit.json', 'comma'],
  ['canonicalSpatial', 'scripts/audit-research-spatial.mjs', 'wave-c11-canonical-spatial-audit.json', 'comma'],
  ['editorialTrialIntegrity', 'scripts/audit-editorial-trial-integrity.mjs', 'wave-c11-editorial-trial-integrity-audit.json', 'repeat'],
  ['receiptSemantics', 'scripts/audit-research-attempt-semantics.mjs', 'wave-c11-receipt-semantics-audit.json', 'repeat'],
  ['readerDecisionBindings', 'scripts/audit-reader-decision-bindings.mjs', 'wave-c11-reader-decision-bindings-audit.json', 'repeat'],
  ['readerNoticingRespect', 'scripts/audit-reader-noticing-respect.mjs', 'wave-c11-reader-noticing-respect-audit.json', 'repeat'],
  ['readerStorytellingQuality', 'scripts/audit-reader-storytelling-quality.mjs', 'wave-c11-reader-storytelling-quality-audit.json', 'repeat'],
]
const reports = {}
for (const [name, script, outputName, localeMode] of generic) {
  const outputFile = path.join(qaRoot, outputName)
  const localeArgs = localeMode === 'comma' ? [`--locale=${ids.join(',')}`] : ids.map((id) => `--locale=${id}`)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, ...localeArgs, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  const passed = name === 'canonicalStrict'
    ? report.allChecksPassed === true
    : report.passed === true && allZero(report.severityCounts)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed, severityCounts: report.severityCounts, exitCode: run.status, stderr: run.status === 0 ? null : run.stderr.trim() || null }
}

for (const [name, script, outputName] of [
  ['c11EntityFieldNoticingRespect', 'scripts/audit-c11-entity-noticing-respect.mjs', 'wave-c11-entity-noticing-respect-audit.json'],
  ['c11Media', 'scripts/audit-c11-media.mjs', 'wave-c11-media-audit.json'],
]) {
  const outputFile = path.join(qaRoot, outputName)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed: report.passed === true && allZero(report.severityCounts), severityCounts: report.severityCounts, exitCode: run.status, stderr: run.status === 0 ? null : run.stderr.trim() || null }
}

for (const [name, script, outputName] of [
  ['globalReaderQualityMax', 'scripts/audit-global-reader-quality-max.mjs', 'wave-c11-global-reader-quality-max.json'],
  ['silentProvenance', 'scripts/audit-reader-silent-provenance.mjs', 'wave-c11-silent-provenance-v3.json'],
]) {
  const outputFile = path.join(qaRoot, outputName)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, ...ids.map((id) => `--locale=${id}`), `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed: report.passed === true && allZero(report.severityCounts), severityCounts: report.severityCounts, exitCode: run.status, stderr: run.status === 0 ? null : run.stderr.trim() || null }
}

const boundaryOutput = path.join(qaRoot, 'wave-c11-boundary-package-verification.json')
const boundaryRun = spawnSync(process.execPath, [path.join(projectRoot, 'scripts/verify-working-boundary-package.mjs'), releaseArg, ...ids.map((id) => `--locale=${id}`)], { cwd: projectRoot, encoding: 'utf8' })
await writeFile(boundaryOutput, boundaryRun.stdout, 'utf8')
const boundaryReport = await load(boundaryOutput)
reports.boundaryPackage = { file: boundaryOutput, sha256: sha256(await readFile(boundaryOutput)), passed: boundaryReport.passed === true && allZero(boundaryReport.severityCounts), severityCounts: boundaryReport.severityCounts, exitCode: boundaryRun.status, stderr: boundaryRun.status === 0 ? null : boundaryRun.stderr.trim() || null }

const manifestFile = path.join(qaRoot, 'wave-c11-build-manifest.json')
const manifest = await load(manifestFile)
const promptChecks = {
  mayV2: manifest.promptBindings?.mayV2Sha256 === '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
  cityWikiV24: manifest.promptBindings?.cityWikiV24Sha256 === '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
  distribution: manifest.fixedDistribution?.entity_resolution_pack === 2 && manifest.fixedDistribution?.field_verification_pack === 3 && manifest.fixedDistribution?.source_limited_planning_draft === 0,
  noIndependentPass: manifest.policy?.independentPassClaim === false,
  failClosed: manifest.policy?.publicationAuthorized === false && manifest.policy?.activationStatus === 'not_active' && manifest.policy?.indexPolicy === 'noindex',
  spatialInputBound: manifest.contractBindings?.c11RingAssistedSpatialDiscoveryInputSha256 === sha256(await readFile(path.join(releaseRoot, 'inputs/c11-spatial-discovery.json'))),
}
const promptIssues = Object.entries(promptChecks).filter(([, passed]) => !passed).map(([checkId]) => ({ severity: 'P0', checkId }))
const promptReport = {
  schemaVersion: 'citywiki-wave-c11-project-source-binding-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  checks: promptChecks,
  severityCounts: { P0: promptIssues.length, P1: 0, P2: 0 },
  passed: promptIssues.length === 0,
  publicationAuthorized: false,
  safeToPromote: false,
  issues: promptIssues,
}
const promptOutput = path.join(qaRoot, 'wave-c11-project-source-binding-audit.json')
await writeFile(promptOutput, serialize(promptReport), 'utf8')
reports.projectSourceBindings = { file: promptOutput, sha256: sha256(await readFile(promptOutput)), passed: promptReport.passed, severityCounts: promptReport.severityCounts, exitCode: promptReport.passed ? 0 : 1 }

const spatialInput = await load(path.join(releaseRoot, 'inputs/c11-spatial-discovery.json'))
const spatialInputById = new Map(spatialInput.locales.map((row) => [row.localeId, row]))
const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
const customRows = []
const customIssues = []
for (const [localeId, outputType, expectedRelationCounts] of expected) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const researchDir = path.join(releaseRoot, 'research', localeId)
  const log = await load(path.join(researchDir, 'research-log.json'))
  const candidates = await load(path.join(researchDir, 'candidate-ledger.json'))
  const sources = await load(path.join(researchDir, 'source-ledger.json'))
  const media = await load(path.join(researchDir, 'media-ledger.json'))
  const spatial = await load(path.join(researchDir, 'spatial-discovery.json'))
  const gapLedger = await load(path.join(researchDir, 'gap-ledger.json'))
  const decisionBindings = await load(path.join(researchDir, 'reader-decision-bindings.json'))
  const localizationDossier = await load(path.join(researchDir, 'localization-dossier.json'))
  const inputRow = spatialInputById.get(localeId)
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const bodyText = collectStrings(page.body).join('\n')
  const relationTotal = Object.values(spatial.relationCounts || {}).reduce((sum, count) => sum + count, 0)
  const independentGroups = new Set((sources.sources || []).map((source) => source.independenceGroup)).size
  const checks = {
    fixedOutputType: page.status?.outputType === outputType && page.body?.kind === outputType,
    failClosed: page.status?.activationStatus === 'not_active' && page.status?.indexPolicy === 'noindex' && page.status?.publicationAuthorized === false,
    bilingual: page.locale?.availableLanguages?.includes('th') && page.locale?.availableLanguages?.includes('en'),
    zeroPublicAnchorsRoutesDurationCtaHero: candidates.candidates?.length === 12
      && candidates.candidates.every((row) => row.selectedAnchor === false && row.coordinates == null)
      && page.route == null && page.duration == null && page.cta == null && page.media == null
      && !hasKey(page.body, /^(route|routes|stops|duration|recommendedDuration|cta|hero)$/iu)
      && (media.mediaAssets || []).length === 0,
    antiLaziness: attempts.length >= 33 && (log.rounds || []).filter((round) => (round.attempts || []).length).length >= 3 && independentGroups >= 5,
    resultLevelReceipts: attempts.every((attempt) => Array.isArray(attempt.resultRecords) && attempt.executedAt && attempt.accessOutcome && String(attempt.receiptOrigin || '').startsWith('fresh_targeted_research_')),
    honestNonSaturation: log.saturation?.reached === false && log.saturation?.allAccessibleChannelsExhausted === false && log.researchLazinessFailure === false,
    readerBodyNoBackstage: !backstage.test(bodyText),
    exactSpatialCounts: JSON.stringify(spatial.relationCounts) === JSON.stringify(expectedRelationCounts) && relationTotal === spatial.candidateCount && spatial.candidates?.length === spatial.candidateCount,
    spatialBoundaryBound: spatial.boundary?.sha256 === page.boundary?.geometrySha256 && spatial.boundary?.geometryType === 'MultiPolygon',
    ringAwareMethod: spatial.method?.exactContainment === true && spatial.method?.multiPolygonComponentsHandled === true && spatial.method?.interiorRingsExcluded === true && spatial.method?.noBoundaryCoordinatesSentExternally === true,
    discoveryOnlySemantics: spatial.safeguards?.discoveryLeadOnly === true
      && spatial.safeguards?.provesEntityIdentity === false
      && spatial.safeguards?.provesOfficialBoundary === false
      && spatial.safeguards?.provesHistory === false
      && spatial.safeguards?.provesConsensus === false
      && spatial.safeguards?.provesCurrentOperation === false
      && spatial.safeguards?.provesAccessOrRoute === false
      && spatial.safeguards?.selectedPublicAnchorCount === 0,
    candidateRelationsExplicit: spatial.candidates?.every((candidate) => ['contained', 'near_edge', 'outside'].includes(candidate.spatialRelation) && candidate.containmentMethod === 'exact_point_in_multipolygon_with_hole_exclusion' && candidate.allowedUse === 'discovery keyword only'),
    outsideNotPromoted: spatial.keywordSeeds?.every((seed) => seed.spatialRelation !== 'outside'),
    entityResolutionUnchanged: spatial.entityResolutionChange === 'none_map_discovery_did_not_resolve_label_owner_or_intended_grain',
    inputParity: inputRow?.boundary?.sha256 === spatial.boundary?.sha256 && JSON.stringify(inputRow?.relationCounts) === JSON.stringify(spatial.relationCounts),
    openGapLedger: gapLedger.outputType === outputType
      && gapLedger.gapCount === gapLedger.openGapCount
      && gapLedger.gapCount >= 3
      && gapLedger.saturationReached === false
      && gapLedger.gaps?.every((gap) => gap.status === 'open' && gap.saturationEffect === 'keeps_saturation_false'),
    readerDecisionBindings: decisionBindings.outputType === outputType
      && decisionBindings.allBindingsMechanicallyComplete === true
      && decisionBindings.independentReaderReviewCompleted === false
      && decisionBindings.readerDecisionState?.exactDestinationResolved === false
      && decisionBindings.readerDecisionState?.routePublished === false
      && decisionBindings.readerDecisionState?.durationPublished === false
      && decisionBindings.readerDecisionState?.itineraryCtaPublished === false
      && decisionBindings.readerDecisionState?.heroPublished === false,
    localizationDossier: localizationDossier.outputType === outputType
      && localizationDossier.claimCount === page.evidence?.claimMapCount
      && localizationDossier.translationCount === page.evidence?.claimMapCount
      && Object.values(localizationDossier.checks || {}).every((value) => value === true || value === 0)
      && localizationDossier.independentLanguageReviewCompleted === false
      && localizationDossier.publicationAuthorized === false,
  }
  const failed = Object.entries(checks).filter(([, passed]) => !passed).map(([checkId]) => checkId)
  customRows.push({ localeId, outputType, attemptCount: attempts.length, independentOriginGroups: independentGroups, spatialCandidateCount: spatial.candidateCount, spatialRelationCounts: spatial.relationCounts, openGapCount: gapLedger.openGapCount, readerDecisionBindingCount: decisionBindings.knownBindings.length + decisionBindings.questionBindings.length, localizationClaimCount: localizationDossier.claimCount, checks, passed: failed.length === 0 })
  failed.forEach((checkId) => customIssues.push({ severity: 'P1', localeId, checkId }))
}
const customReport = {
  schemaVersion: 'citywiki-wave-c11-custom-contract-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  localeCount: expected.length,
  severityCounts: { P0: 0, P1: customIssues.length, P2: 0 },
  passed: customIssues.length === 0,
  independentPassClaim: false,
  publicationAuthorized: false,
  safeToPromote: false,
  rows: customRows,
  issues: customIssues,
}
const customOutput = path.join(qaRoot, 'wave-c11-custom-contract-audit.json')
await writeFile(customOutput, serialize(customReport), 'utf8')
reports.customContract = { file: customOutput, sha256: sha256(await readFile(customOutput)), passed: customReport.passed, severityCounts: customReport.severityCounts, exitCode: customReport.passed ? 0 : 1 }

const issues = Object.entries(reports).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts, exitCode: report.exitCode, stderr: report.stderr || null }))
const master = {
  schemaVersion: 'citywiki-wave-c11-audit-summary-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  localeCount: expected.length,
  distribution: { entity_resolution_pack: 2, field_verification_pack: 3 },
  reportCount: Object.keys(reports).length,
  mechanicalChecksPassed: issues.length === 0,
  independentPassClaim: false,
  publicationAuthorized: false,
  safeToPromote: false,
  reports,
  issues,
}
const masterFile = path.join(qaRoot, 'wave-c11-audit-summary.json')
await writeFile(masterFile, serialize(master), 'utf8')
console.log(JSON.stringify({ masterFile, mechanicalChecksPassed: master.mechanicalChecksPassed, issues }, null, 2))
if (!master.mechanicalChecksPassed) process.exitCode = 1
