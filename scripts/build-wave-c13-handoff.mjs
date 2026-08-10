#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const ids = [
  'c76ad659-64bb-4525-bb00-016ea1e0855a',
  'bad402f0-c927-4ce6-89f9-7d44ea1b4ba3',
  'f26ef073-2efb-4447-a6bf-7314e273ee71',
  '3b120005-eb97-4244-b635-579c3abdfaa6',
  '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d',
]
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`

const testFile = 'tests/c13-entity-resolution-contract.test.mjs'
const testRun = spawnSync(process.execPath, ['--test', testFile], { cwd: projectRoot, encoding: 'utf8', env: process.env })
const testReport = {
  schemaVersion: 'citywiki-wave-c13-test-report-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  command: `node --test ${testFile}`,
  exitCode: testRun.status,
  passed: testRun.status === 0,
  testFile,
  testFileSha256: sha256(await readFile(path.join(projectRoot, testFile))),
  stdout: testRun.stdout,
  stderr: testRun.stderr,
  independentPassClaim: false,
}
const testReportFile = path.join(qaRoot, 'wave-c13-test-report.json')
await writeFile(testReportFile, serialize(testReport), 'utf8')
if (!testReport.passed) throw new Error(`C13 tests failed: ${testRun.stderr || testRun.stdout}`)

const auditSummaryFile = path.join(qaRoot, 'wave-c13-audit-summary.json')
const auditSummary = await load(auditSummaryFile)
if (auditSummary.mechanicalChecksPassed !== true || auditSummary.publicationAuthorized !== false || auditSummary.safeToPromote !== false) {
  throw new Error('C13 audit summary is not in the required mechanically-passed, fail-closed state')
}
const independentReviewFile = path.join(qaRoot, 'wave-c13-independent-exact-prose-review.json')
const independentReview = await load(independentReviewFile)
if (independentReview.passed !== true || independentReview.independentPassClaim !== true || independentReview.reviewedLocaleCount !== ids.length) {
  throw new Error('C13 independent exact-prose review is absent or not a five-locale PASS')
}

const locales = []
for (const id of ids) {
  const localeFile = path.join(releaseRoot, 'locales', `${id}.json`)
  const bytes = await readFile(localeFile)
  const page = JSON.parse(bytes)
  const sources = await load(path.join(releaseRoot, 'research', id, 'source-ledger.json'))
  const claims = await load(path.join(releaseRoot, 'research', id, 'claim-ledger.json'))
  const log = await load(path.join(releaseRoot, 'research', id, 'research-log.json'))
  const media = await load(path.join(releaseRoot, 'research', id, 'media-ledger.json'))
  const candidates = await load(path.join(releaseRoot, 'research', id, 'candidate-ledger.json'))
  locales.push({
    localeId: id,
    rank: page.locale.rank,
    slug: page.locale.slug,
    names: page.locale.name,
    outputType: page.status.outputType,
    localeFile: path.relative(projectRoot, localeFile),
    localeSha256: sha256(bytes),
    boundarySha256: page.boundary.geometrySha256,
    openedSourceCount: sources.sources.length,
    openedSourceUrls: sources.sources.map((row) => row.canonicalUrl),
    claimCount: claims.claims.length,
    attemptCount: log.receiptIntegrity.attemptCount,
    saturationReached: log.saturation.reached,
    planningPrimitiveCount: candidates.candidates.length,
    selectedAnchorCount: candidates.candidates.filter((row) => row.selectedAnchor === true).length,
    mediaAssetCount: media.mediaAssets.length,
    activationStatus: page.status.activationStatus,
    indexPolicy: page.status.indexPolicy,
    publicationAuthorized: page.status.publicationAuthorized,
  })
}

const buildManifestFile = path.join(qaRoot, 'wave-c13-build-manifest.json')
const projectSourceBindingAuditFile = path.join(qaRoot, 'wave-c13-project-source-binding-audit.json')
const handoff = {
  schemaVersion: 'citywiki-wave-c13-checksummed-handoff-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  cohort: 'C13',
  releaseRoot,
  localeCount: locales.length,
  fixedDistribution: { field_verification_pack: 2, entity_resolution_pack: 3 },
  promptAndContractBindings: {
    mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
    buildManifest: path.relative(projectRoot, buildManifestFile),
    buildManifestSha256: sha256(await readFile(buildManifestFile)),
    projectSourceBindingAudit: path.relative(projectRoot, projectSourceBindingAuditFile),
    projectSourceBindingAuditSha256: sha256(await readFile(projectSourceBindingAuditFile)),
    c13EntityNoticingRespectEvidenceSha256: sha256(await readFile(path.join(releaseRoot, 'contracts/c13-entity-noticing-respect-evidence-v1.json'))),
  },
  mechanicalVerification: {
    auditSummary: path.relative(projectRoot, auditSummaryFile),
    auditSummarySha256: sha256(await readFile(auditSummaryFile)),
    auditsPassed: true,
    testReport: path.relative(projectRoot, testReportFile),
    testReportSha256: sha256(await readFile(testReportFile)),
    testPassed: true,
    independentExactProseReview: path.relative(projectRoot, independentReviewFile),
    independentExactProseReviewSha256: sha256(await readFile(independentReviewFile)),
    independentExactProseReviewPassed: true,
  },
  safety: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    safeToPromote: false,
    saturationClaimed: false,
    publicRouteDurationCtaWithheld: true,
    mediaAndHeroWithheld: true,
  },
  evidencePolicy: 'Supplied geometry and OSM/Overpass observations are discovery-only keyword leads. Public factual claims require an opened canonical official, operator, research or attributable news source at the correct grain.',
  boundaryPolicy: 'The packaged boundary bytes are preserved exactly for internal search and containment. They are not asserted as administrative, legal, cadastral, ownership or community-consensus boundaries.',
  locales,
  independentReviewRequiredForPublication: true,
}

const handoffFile = path.join(qaRoot, 'wave-c13-sha256-handoff.json')
await writeFile(handoffFile, serialize(handoff), 'utf8')
const handoffSha256 = sha256(await readFile(handoffFile))
const checksumFile = path.join(qaRoot, 'wave-c13-sha256-handoff.sha256')
const checksumRows = [
  ...locales.map((row) => ({ path: row.localeFile, sha256: row.localeSha256 })),
  { path: path.relative(projectRoot, auditSummaryFile), sha256: handoff.mechanicalVerification.auditSummarySha256 },
  { path: path.relative(projectRoot, independentReviewFile), sha256: handoff.mechanicalVerification.independentExactProseReviewSha256 },
  { path: path.relative(projectRoot, testReportFile), sha256: handoff.mechanicalVerification.testReportSha256 },
  { path: path.relative(projectRoot, handoffFile), sha256: handoffSha256 },
]
await writeFile(checksumFile, `${checksumRows.map((row) => `${row.sha256}  ${row.path}`).join('\n')}\n`, 'utf8')

console.log(JSON.stringify({
  handoffFile,
  handoffSha256,
  checksumFile,
  checksumSha256: sha256(await readFile(checksumFile)),
  localeCount: locales.length,
  testPassed: true,
  independentReviewPassed: true,
}, null, 2))
