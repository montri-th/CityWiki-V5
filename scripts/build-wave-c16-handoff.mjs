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
  '2f3840f8-045a-4d5f-8b3d-98ab677597f7',
  '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a',
  'fe0b749e-bab6-45c7-9b19-607c6cddcd7c',
  '6431f89b-07b9-4c5b-b5a1-e850a49174d6',
  '5c332d64-049e-442d-b6ab-100f66d84163',
]
const sidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']

const testRun = spawnSync(process.execPath, ['--test', 'tests/c16-evidence-withheld-contract.test.mjs'], {
  cwd: projectRoot,
  encoding: 'utf8',
  env: process.env,
})
const testReport = {
  schemaVersion: 'citywiki-wave-c16-test-report-v1',
  generatedAt: new Date().toISOString(),
  command: 'node --test tests/c16-evidence-withheld-contract.test.mjs',
  exitCode: testRun.status,
  passed: testRun.status === 0,
  testFile: 'tests/c16-evidence-withheld-contract.test.mjs',
  testFileSha256: sha256(await readFile(path.join(projectRoot, 'tests/c16-evidence-withheld-contract.test.mjs'))),
  stdout: testRun.stdout,
  stderr: testRun.stderr,
  independentPassClaim: false,
}
const testReportFile = path.join(qaRoot, 'wave-c16-test-report.json')
await writeFile(testReportFile, serialize(testReport), 'utf8')
if (!testReport.passed) throw new Error(`C16 tests failed: ${testRun.stderr || testRun.stdout}`)

const auditSummaryFile = path.join(qaRoot, 'wave-c16-audit-summary.json')
const auditSummary = await load(auditSummaryFile)
if (auditSummary.mechanicalChecksPassed !== true || auditSummary.publicationAuthorized !== false || auditSummary.safeToPromote !== false) {
  throw new Error('C16 audit summary is not in the required mechanically-passed, fail-closed state')
}

const qaNames = (await readdir(qaRoot)).filter((name) => name.startsWith('wave-c16-') && name.endsWith('.json')).filter((name) => !['wave-c16-sha256-handoff.json'].includes(name)).sort()
const projectFiles = [
  'scripts/wave-c16-specs.mjs',
  'scripts/wave-c16-editorial-trials.mjs',
  'scripts/wave-c16-localizations.mjs',
  'scripts/build-wave-c16-research.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-media-carryforward.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-wave-c16.mjs',
  'scripts/build-wave-c16-handoff.mjs',
  'tests/c16-evidence-withheld-contract.test.mjs',
]
const releaseReferenceFiles = [
  'JSON-PHASE-SCOPE.md',
  'release-contract.json',
  'inputs/c16-source-reopen-handoff.md',
  'inputs/media-carryforward-35.json',
  'contracts/media-carryforward-revalidation-v1.json',
  'contracts/reader-decision-evidence-binding-v1.json',
  'contracts/reader-noticing-respect-evidence-v1.json',
  'contracts/research-attempt-receipt-contract-v1.json',
]
const artifactFiles = [
  ...ids.flatMap((id) => [
    path.join(releaseRoot, 'locales', `${id}.json`),
    path.join(releaseRoot, 'boundaries', `${id}.geojson`),
    ...sidecars.map((name) => path.join(releaseRoot, 'research', id, name)),
  ]),
  ...qaNames.map((name) => path.join(qaRoot, name)),
  ...releaseReferenceFiles.map((file) => path.join(releaseRoot, file)),
  ...projectFiles.map((file) => path.join(projectRoot, file)),
]
const artifacts = []
for (const file of artifactFiles) {
  const bytes = await readFile(file)
  artifacts.push({ path: path.relative(projectRoot, file), sha256: sha256(bytes), bytes: bytes.length })
}

const locales = []
for (const id of ids) {
  const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
  const sources = await load(path.join(releaseRoot, 'research', id, 'source-ledger.json'))
  const claims = await load(path.join(releaseRoot, 'research', id, 'claim-ledger.json'))
  const log = await load(path.join(releaseRoot, 'research', id, 'research-log.json'))
  const media = await load(path.join(releaseRoot, 'research', id, 'media-ledger.json'))
  const candidates = await load(path.join(releaseRoot, 'research', id, 'candidate-ledger.json'))
  const th = page.body?.supportedModules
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
    routeWithheld: th ? th.routeDraft.routeWithheld : true,
    routeStopCount: th ? th.routeDraft.stops.length : 0,
    recommendedDuration: th ? th.decision.recommendedDuration : null,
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

const handoff = {
  schemaVersion: 'citywiki-wave-c16-checksummed-handoff-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  cohort: 'C16',
  releaseRoot,
  localeCount: locales.length,
  fixedDistribution: { entity_resolution_pack: 1, source_limited_planning_draft: 4 },
  promptAndContractBindings: {
    mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
    jsonPhaseScopeSha256: 'c2717306bd1b764f8a6078269e6990b5b04d3df7603eee9f0365b05448dd7884',
    releaseContractSha256: 'aab17393028d15e600efdb542b467a75c1f4b016d3836578dcb10df218cd3345',
    receiptContractSha256: '9ef68190fe0a1bb1accacc8c303bd8ed5d5949f97ae8df2cba2e1c7299fdb56b',
    readerDecisionEvidenceBindingSha256: '2eb3bf8714ee03a80de1bd207e72bff1d06f6c030cd1f0a90a8be5e56d9eec27',
    readerNoticingRespectEvidenceSha256: '132ef6fdcb7e3c085827109c0fe81c81af016d4ef0438be9efc4182920f008e5',
    mediaCarryforwardRevalidationSha256: '1261978a98674f939dbe35eb9ff9e988950893d3b919f04ec074e8825d43c60f',
    mediaCarryforwardInventorySha256: 'b5e8ca42f39d301f645cfdaa1ade20cbb3423ceca0f1dc031260f1472534677c',
    editorialTrialAuditorSha256: '8124154282d366642a8bffd5b1be782f89648bfa7e6942130e79cccda7dba948',
    receiptSemanticsAuditorSha256: '9e8e2d4cac4e7545135307db2f95af48f98e11f894b14de0d3e0cf0d33cbce69',
    readerDecisionAuditorSha256: '8cd16b29eeec18f3c19c74598e84447e81014ea55c78f3ff51b71cd10e718bc6',
    readerNoticingRespectAuditorSha256: '166469d6782a57a50efa2c0e0058e1a1f89221d2ecd1055f0941d1d173af1c44',
    mediaCarryforwardAuditorSha256: 'd78a329eca772aeac90c12be5752950b50facd85856bfee1510932d0e35b1c09',
    spatialAuditorSha256: 'f33760142a87ccba078afa15ae34f91fe24f7f0c475417b0bef248e48bbeca81',
  },
  mechanicalVerification: {
    auditsPassed: auditSummary.mechanicalChecksPassed,
    testReport: path.relative(projectRoot, testReportFile),
    testPassed: testReport.passed,
    boundaryPackageReport: path.relative(projectRoot, auditSummary.externalAudits.boundaryPackage.file),
    trialIntegrityReport: path.relative(projectRoot, auditSummary.externalAudits.editorialTrialIntegrity.file),
    receiptSemanticsReport: path.relative(projectRoot, auditSummary.externalAudits.receiptSemantics.file),
    readerDecisionBindingsReport: path.relative(projectRoot, auditSummary.externalAudits.readerDecisionBindings.file),
    readerNoticingRespectReport: path.relative(projectRoot, auditSummary.externalAudits.readerNoticingRespect.file),
    mediaCarryforwardReport: path.relative(projectRoot, auditSummary.externalAudits.mediaCarryforward.file),
    canonicalStrictReport: path.relative(projectRoot, auditSummary.externalAudits.canonicalStrict.file),
    canonicalPublicReport: path.relative(projectRoot, auditSummary.externalAudits.canonicalPublic.file),
    canonicalAdequacyReport: path.relative(projectRoot, auditSummary.externalAudits.canonicalAdequacy.file),
    canonicalSpatialReport: path.relative(projectRoot, auditSummary.externalAudits.canonicalSpatial.file),
    severityCounts: { P0: 0, P1: 0, P2: 0 },
  },
  safety: { activationStatus: 'not_active', indexPolicy: 'noindex', publicationAuthorized: false, safeToPromote: false, independentPassClaim: false, saturationClaimed: false },
  boundaryPolicy: 'The five packaged boundary files are byte-identical to their promoted public CityWiki files and geometry-deep-equal to the matching raw strict features. No canonical source was modified.',
  locales,
  blockers: {
    liapKlongSong: ['dataset-label owner and geographic grain unresolved', 'wrong-geography collision still needs authority/local validation', 'no current end-to-end road observation'],
    templesShared: ['current steward/operator opening and threshold confirmation absent', 'crossings, step-free approach and return not observed end to end', 'worship and photography conditions require live confirmation'],
    watBangKhunThianNok: ['current conservation condition not established'],
    ramaIX: ['prior hero failed story-fit and dignity gates; a replacement must be independently sourced and ring-aware validated', 'interior-ring-aware location validation remains required for any future media or anchor'],
    watPhraSiMahathat: ['prior hero exact-original asset could not be opened; a replacement or successful exact-original revalidation is required'],
  },
  artifactCount: artifacts.length,
  artifacts,
  independentReviewRequired: true,
}
const handoffFile = path.join(qaRoot, 'wave-c16-sha256-handoff.json')
await writeFile(handoffFile, serialize(handoff), 'utf8')

const checksumFile = path.join(qaRoot, 'wave-c16-sha256-handoff.sha256')
const checksumText = `${artifacts.map((row) => `${row.sha256}  ${row.path}`).join('\n')}\n`
await writeFile(checksumFile, checksumText, 'utf8')

const markdownFile = path.join(qaRoot, 'wave-c16-builder-handoff-2026-08-10.md')
const markdown = `# CityWiki C16 builder handoff\n\nInternal working release only. No activation, publication, indexing, route, duration or CTA is authorised. One fully revalidated Wat Chom Thong / Wat Ratcha Orasaram hero is selected for the internal prototype; that selection does not authorise publication. Mechanical checks passed with P0/P1/P2 = 0/0/0; this is not an independent editorial PASS.\n\n## Fixed output\n\n- 5 locales: 1 entity-resolution pack and 4 source-limited drafts\n- 55 locale artifacts: five locale JSONs, five promoted-byte boundary copies and nine sidecars per locale\n- ${locales.reduce((sum, row) => sum + row.openedSourceCount, 0)} genuinely opened selected source URLs and ${locales.reduce((sum, row) => sum + row.claimCount, 0)} atomic claims\n- ${locales.reduce((sum, row) => sum + row.planningPrimitiveCount, 0)} evidence-bound, non-spatial planning primitives; 0 selected anchors, 0 route stops and null durations\n- 3 carry-forward media candidates were revalidated: 1 selected internal hero and 2 explicitly withheld\n- Saturation remains false for all five locales\n\n## Key decisions\n\n- Liap Klong Song remains entity-only because road, soi, address and project-section grains do not resolve the dataset label.\n- Wat Chom Thong is resolved to the present Wat Ratcha Orasaram, with the former name preserved historically; its exact Commons hero page, original, rights, dimensions, privacy, crop, story fit and ring-aware position were revalidated.\n- Wat Bang Khun Thian Nok keeps the thesis author, date, probability verbs and representation dignity visible.\n- King Rama IX Golden Jubilee Temple separates stated simple-functional intent from dated activity evidence; its boundary has one interior ring. Its prior hero was withheld because revered-person portraits fail the story-fit and dignity gates.\n- Wat Phra Si Mahathat balances living worship with history and attributed architectural/civic interpretation rather than reducing the temple to politics. Its prior hero was withheld because the exact original could not be opened for required visual checks.\n\n## Verification\n\nSee \`qa/wave-c16-audit-summary.json\`, the four \`qa/wave-c16-canonical-*-audit.json\` reports, \`qa/wave-c16-reader-noticing-respect-audit.json\`, \`qa/wave-c16-media-carryforward-audit.json\`, \`qa/wave-c16-test-report.json\`, \`qa/wave-c16-boundary-package-verification.json\` and \`qa/wave-c16-sha256-handoff.sha256\`.\n\n## Remaining blockers\n\nCurrent temple access, thresholds, crossings, step-free continuity and worship/photography conditions remain unresolved. Replacement media is still required for King Rama IX Golden Jubilee Temple and Wat Phra Si Mahathat. Liap Klong Song still needs name-owner and grain resolution. Independent editorial review remains required before any promotion.\n`
await writeFile(markdownFile, markdown, 'utf8')

console.log(JSON.stringify({ handoffFile, handoffSha256: sha256(await readFile(handoffFile)), checksumFile, checksumSha256: sha256(await readFile(checksumFile)), markdownFile, markdownSha256: sha256(await readFile(markdownFile)), artifactCount: artifacts.length, localeCount: locales.length, testPassed: testReport.passed }, null, 2))
