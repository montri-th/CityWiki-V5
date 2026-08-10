#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const ids = [
  '87501744-217f-477d-9d1b-a4c5b54d8427',
  'a3984617-1191-4de0-b732-44cc41894887',
  '7fa1b232-c721-4e58-b599-2ca8dac81ca2',
  'b93314b0-fd62-42bd-8dd8-7dad5d19ad7e',
  '12570fc1-b6db-4fb1-b2b1-fa14fb6cf204',
]
const sidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']
await mkdir(qaRoot, { recursive: true })

const testFile = 'tests/c15-entity-resolution-contract.test.mjs'
const testRun = spawnSync(process.execPath, ['--test', testFile], { cwd: projectRoot, encoding: 'utf8', env: process.env })
const testReport = {
  schemaVersion: 'citywiki-wave-c15-test-report-v1',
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
const testReportFile = path.join(qaRoot, 'wave-c15-test-report.json')
await writeFile(testReportFile, serialize(testReport), 'utf8')
if (!testReport.passed) throw new Error(`C15 tests failed: ${testRun.stderr || testRun.stdout}`)

const auditSummaryFile = path.join(qaRoot, 'wave-c15-audit-summary.json')
const auditSummary = await load(auditSummaryFile)
if (auditSummary.mechanicalChecksPassed !== true || auditSummary.publicationAuthorized !== false || auditSummary.safeToPromote !== false) {
  throw new Error('C15 audit summary is not in the required mechanically-passed, fail-closed state')
}
const independentReviewFile = path.join(qaRoot, 'wave-c15-independent-exact-prose-review.json')
const independentReview = await load(independentReviewFile)
if (independentReview.passed !== true || independentReview.independentPassClaim !== true || independentReview.reviewedLocaleCount !== ids.length) {
  throw new Error('C15 independent exact-prose review is absent or not a five-locale PASS')
}

const locales = []
for (const id of ids) {
  const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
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
    openedSourceCount: sources.sources.length,
    openedSourceUrls: sources.sources.map((source) => source.canonicalUrl),
    claimCount: claims.claims.length,
    attemptCount: log.receiptIntegrity.attemptCount,
    saturationReached: log.saturation.reached,
    routeWithheld: true,
    routeStopCount: 0,
    recommendedDuration: null,
    selectedAnchorCount: 0,
    planningPrimitiveCount: candidates.candidates.length,
    mediaAssetCount: media.mediaAssets.length,
    selectedHeroCount: media.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length,
    publicProjectionHeroCount: page.media?.hero ? 1 : 0,
    activationStatus: page.status.activationStatus,
    indexPolicy: page.status.indexPolicy,
    publicationAuthorized: page.status.publicationAuthorized,
    boundarySha256: page.boundary.geometrySha256,
  })
}

const markdownFile = path.join(qaRoot, 'wave-c15-builder-handoff-2026-08-10.md')
const markdown = `# CityWiki C15 builder handoff\n\nC15 is an internal, fail-closed working package. All five locales remain entity-resolution packs: no route, duration, CTA, selected anchor, media asset or hero is exposed. Every page remains not active, noindex and publication-authorised false.\n\n## Five locales\n\n- Makkasan: separates the khwaeng, named communities, factory, station and railway institutions; a 2022 exceptional opening is not current access.\n- Rajavithi: separates the road, Victory Monument junction, skywalk works and medical institutions; conflicting construction dates block a route promise.\n- La Salle: separates the road stretch, school, Si La Salle station and event framing; the map's interior omission and current footpath continuity still need direct checking.\n- Ladkrabang 30: separates Soi 30, branches 30/1 and 30/5, plus a Samut Prakan name collision.\n- Lam Pak Chi-North: no opened source confirms “North” as an official or shared place name; Moo 6–10 institutions, the canal and two mapped parts remain distinct.\n\n## Evidence and reader quality\n\n- ${locales.reduce((sum, row) => sum + row.openedSourceCount, 0)} opened canonical source pages, ${locales.reduce((sum, row) => sum + row.claimCount, 0)} atomic claims and ${locales.reduce((sum, row) => sum + row.planningPrimitiveCount, 0)} non-spatial planning primitives.\n- Thai and English noticing/respect items carry matching claim and source bindings.\n- Reader-facing text passed the scoped storytelling-language audit and the C15 entity-specific binding audit.\n- Fresh repository and official-social media searches were recorded, but no candidate passed identity, exact-location and story-fit gates; all five therefore have zero media and zero heroes.\n- Exact boundary bytes match the promoted working files and the strict source geometries. La Salle's one interior omission and Lam Pak Chi-North's two separate mapped parts remain explicit.\n- Independent exact-prose review passed all five files; it does not authorise publication.\n\n## Safety\n\nAll-accessible-channel saturation remains false. Current access, continuous crossings, returns, entity ownership and field conditions remain unresolved. Promotion is blocked until those gaps are resolved and a separate publication decision is made.\n`
await writeFile(markdownFile, markdown, 'utf8')

const projectFiles = [
  'scripts/wave-c15-specs.mjs',
  'scripts/wave-c15-editorial-trials.mjs',
  'scripts/wave-c15-localizations.mjs',
  'scripts/build-wave-c15-research.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-reader-storytelling-quality.mjs',
  'scripts/audit-media-carryforward.mjs',
  'scripts/audit-c15-entity-noticing-respect.mjs',
  'scripts/audit-c15-media.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-wave-c15.mjs',
  'scripts/build-wave-c15-handoff.mjs',
  testFile,
]
const releaseReferenceFiles = [
  'JSON-PHASE-SCOPE.md',
  'release-contract.json',
  'inputs/c15-source-reopen-handoff.md',
  'inputs/media-carryforward-35.json',
  'contracts/c15-entity-noticing-respect-evidence-v1.json',
  'contracts/media-carryforward-revalidation-v1.json',
  'contracts/reader-decision-evidence-binding-v1.json',
  'contracts/reader-noticing-respect-evidence-v1.json',
  'contracts/reader-storytelling-quality-v1.json',
  'contracts/research-attempt-receipt-contract-v1.json',
]
const qaNames = (await readdir(qaRoot))
  .filter((name) => name.startsWith('wave-c15-') && name.endsWith('.json'))
  .filter((name) => name !== 'wave-c15-sha256-handoff.json')
  .sort()
const artifactFiles = [
  ...ids.flatMap((id) => [
    path.join(releaseRoot, 'locales', `${id}.json`),
    path.join(releaseRoot, 'boundaries', `${id}.geojson`),
    ...sidecars.map((name) => path.join(releaseRoot, 'research', id, name)),
  ]),
  ...qaNames.map((name) => path.join(qaRoot, name)),
  markdownFile,
  ...releaseReferenceFiles.map((file) => path.join(releaseRoot, file)),
  ...projectFiles.map((file) => path.join(projectRoot, file)),
]
const artifacts = []
for (const file of artifactFiles) {
  const bytes = await readFile(file)
  artifacts.push({ path: path.relative(projectRoot, file), sha256: sha256(bytes), bytes: bytes.length })
}

const handoff = {
  schemaVersion: 'citywiki-wave-c15-checksummed-handoff-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  cohort: 'C15',
  releaseRoot,
  localeCount: locales.length,
  fixedDistribution: { entity_resolution_pack: 5, source_limited_planning_draft: 0 },
  promptAndContractBindings: {
    mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
    jsonPhaseScopeSha256: 'c2717306bd1b764f8a6078269e6990b5b04d3df7603eee9f0365b05448dd7884',
    releaseContractSha256: 'aab17393028d15e600efdb542b467a75c1f4b016d3836578dcb10df218cd3345',
    receiptContractSha256: '9ef68190fe0a1bb1accacc8c303bd8ed5d5949f97ae8df2cba2e1c7299fdb56b',
    readerDecisionEvidenceBindingSha256: '2eb3bf8714ee03a80de1bd207e72bff1d06f6c030cd1f0a90a8be5e56d9eec27',
    readerNoticingRespectEvidenceSha256: '132ef6fdcb7e3c085827109c0fe81c81af016d4ef0438be9efc4182920f008e5',
    readerStorytellingQualitySha256: '10af20efe0c1e625cb6eae9ce69d50cc543b66c84189819e8983b6c395cd3698',
    c15EntityNoticingRespectEvidenceSha256: sha256(await readFile(path.join(releaseRoot, 'contracts/c15-entity-noticing-respect-evidence-v1.json'))),
    mediaCarryforwardRevalidationSha256: '1261978a98674f939dbe35eb9ff9e988950893d3b919f04ec074e8825d43c60f',
    mediaCarryforwardInventorySha256: 'b5e8ca42f39d301f645cfdaa1ade20cbb3423ceca0f1dc031260f1472534677c',
  },
  mechanicalVerification: {
    auditsPassed: true,
    auditSummary: path.relative(projectRoot, auditSummaryFile),
    testReport: path.relative(projectRoot, testReportFile),
    testPassed: testReport.passed,
    independentExactProseReview: path.relative(projectRoot, independentReviewFile),
    independentExactProseReviewPassed: independentReview.passed,
    severityCounts: { P0: 0, P1: 0, P2: 0 },
  },
  safety: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    safeToPromote: false,
    independentExactProseReviewPassed: true,
    saturationClaimed: false,
  },
  boundaryPolicy: 'The five packaged boundary files are byte-identical to the promoted working files and geometry-deep-equal to the matching strict features. They guide research and map display, not administrative, legal, cadastral, ownership or community-consensus claims.',
  locales,
  unresolvedBlockers: {
    makkasan: ['which Makkasan entity owns the label', 'current SRT/workshop access', 'continuous crossing and return'],
    rajavithi: ['latest construction status', 'continuous accessible crossing and return', 'health-service privacy at thresholds'],
    laSalle: ['shared meaning of La Salle, Bang Na and Si La Salle', 'continuous footpath and crossings', 'meaning of the interior area omitted from the map'],
    ladkrabang30: ['parent-soi versus branch ownership', 'Bangkok versus Samut Prakan name collision', 'current public path and drainage condition'],
    lamPakChiNorth: ['provenance of “North”', 'relationship between the two mapped parts', 'validation across villages and institutions'],
  },
  artifactCount: artifacts.length,
  artifacts,
  independentReviewRequiredForPublication: true,
}
const handoffFile = path.join(qaRoot, 'wave-c15-sha256-handoff.json')
await writeFile(handoffFile, serialize(handoff), 'utf8')
const handoffSha256 = sha256(await readFile(handoffFile))

const checksumFile = path.join(qaRoot, 'wave-c15-sha256-handoff.sha256')
const checksumRows = [...artifacts, { path: path.relative(projectRoot, handoffFile), sha256: handoffSha256 }]
await writeFile(checksumFile, `${checksumRows.map((row) => `${row.sha256}  ${row.path}`).join('\n')}\n`, 'utf8')

console.log(JSON.stringify({
  handoffFile,
  handoffSha256,
  checksumFile,
  checksumSha256: sha256(await readFile(checksumFile)),
  markdownFile,
  markdownSha256: sha256(await readFile(markdownFile)),
  artifactCount: artifacts.length,
  localeCount: locales.length,
  testPassed: testReport.passed,
  independentReviewPassed: independentReview.passed,
}, null, 2))
