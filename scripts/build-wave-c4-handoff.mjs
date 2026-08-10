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
const inputsRoot = path.join(releaseRoot, 'inputs')
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const ids = [
  '3849d312-d297-4d07-b469-6b7a0e926a10',
  '9a33a462-7ec6-427a-b5b4-ffc7517112b8',
  'c3662aa6-192e-4651-94c3-2b1359e916ca',
  'f94dc953-a4c1-473e-9ca8-874fb2bccbb5',
  'd9ab50f5-cb58-404f-b1eb-8c3ee81d04f6',
]
const sidecars = [
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'entity-boundary.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
]

const boundaryRun = spawnSync(
  process.execPath,
  ['scripts/verify-working-boundary-package.mjs', ...ids.map((id) => `--locale=${id}`)],
  { cwd: projectRoot, encoding: 'utf8', env: process.env },
)
if (boundaryRun.status !== 0) throw new Error(`C4 boundary verification failed: ${boundaryRun.stderr || boundaryRun.stdout}`)
const boundaryReport = JSON.parse(boundaryRun.stdout)
if (boundaryReport.passed !== true || Object.values(boundaryReport.severityCounts || {}).some((count) => count !== 0)) {
  throw new Error('C4 boundary verification did not return a clean pass')
}
const boundaryReportFile = path.join(qaRoot, 'c4-boundary-package-verification.json')
await writeFile(boundaryReportFile, serialize(boundaryReport), 'utf8')

const qaNames = [
  'c4-attempt-semantics.json',
  'c4-boundary-package-verification.json',
  'c4-cohort-integrity.json',
  'c4-editorial-trials.json',
  'c4-golden-regression.json',
  'c4-media-carryforward.json',
  'c4-public-projections.json',
  'c4-reader-decision-bindings.json',
  'c4-reader-noticing-respect.json',
  'c4-reader-storytelling-quality.json',
  'c4-remediation-audit.json',
  'c4-research-adequacy.json',
  'c4-research-integrity.json',
  'c4-spatial.json',
]
for (const name of qaNames) {
  const report = await load(path.join(qaRoot, name))
  const counts = report.severityCounts || {}
  const zeroCounts = ['P0', 'P1', 'P2'].every((severity) => (counts[severity] || 0) === 0)
  const declaredPass = report.passed === true || report.allChecksPassed === true
  if (!zeroCounts || !declaredPass) throw new Error(`C4 QA report is not a clean pass: ${name}`)
}

const projectFiles = [
  'scripts/wave-c4-specs.mjs',
  'scripts/wave-c4-remediation-overlays.mjs',
  'scripts/wave-c4-english-localizations.mjs',
  'scripts/build-wave-b2-research.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/audit-wave-c4-remediation.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-cohort-integrity.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-reader-storytelling-quality.mjs',
  'scripts/audit-media-carryforward.mjs',
  'scripts/audit-golden-regression.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/build-wave-c4-handoff.mjs',
]
const releaseReferenceFiles = [
  'JSON-PHASE-SCOPE.md',
  'release-contract.json',
  'inputs/legacy-a-b-c4-remediation-handoff.md',
  'inputs/locale-inventory.json',
  'inputs/media-carryforward-35.json',
  'contracts/media-carryforward-revalidation-v1.json',
  'contracts/reader-decision-evidence-binding-v1.json',
  'contracts/reader-noticing-respect-evidence-v1.json',
  'contracts/reader-storytelling-quality-v1.json',
  'contracts/research-attempt-receipt-contract-v1.json',
]
const promptFiles = [
  path.resolve(projectRoot, "../sources/May's CityWiki prompt v2.0.md"),
  path.resolve(projectRoot, '../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'),
]
const reviewFiles = [path.join(qaRoot, 'c4-reader-icp-red-team.md')]
const artifactFiles = [
  ...ids.flatMap((id) => [
    path.join(releaseRoot, 'locales', `${id}.json`),
    path.join(releaseRoot, 'boundaries', `${id}.geojson`),
    ...sidecars.map((name) => path.join(releaseRoot, 'research', id, name)),
  ]),
  ...qaNames.map((name) => path.join(qaRoot, name)),
  ...reviewFiles,
  ...releaseReferenceFiles.map((file) => path.join(releaseRoot, file)),
  ...projectFiles.map((file) => path.join(projectRoot, file)),
  ...promptFiles,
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
  const th = page.body?.supportedModules || null
  const en = page.body?.localizedContent?.en?.supportedModules || null
  locales.push({
    localeId: id,
    rank: page.locale.rank,
    slug: page.locale.slug,
    names: page.locale.name,
    outputType: page.status.outputType,
    localeJsonSha256: sha256(await readFile(path.join(releaseRoot, 'locales', `${id}.json`))),
    boundarySha256: sha256(await readFile(path.join(releaseRoot, 'boundaries', `${id}.geojson`))),
    openedSourceCount: sources.sources.length,
    claimCount: claims.claims.length,
    attemptCount: log.receiptIntegrity?.attemptCount || log.rounds?.flatMap((round) => round.attempts || []).length || 0,
    executedRoundIds: (log.rounds || []).map((round) => round.roundId),
    selectedAnchorCount: candidates.candidates.filter((candidate) => candidate.selectedAnchor).length,
    planningPrimitiveCount: candidates.candidates.filter((candidate) => candidate.selectedAnchor || candidate.experiencePrimitive === true).length,
    routeWithheld: th?.routeDraft?.routeWithheld === true,
    thaiRouteStopCount: th?.routeDraft?.stops?.length || 0,
    englishRouteStopCount: en?.routeDraft?.stops?.length || 0,
    recommendedDurationTh: th?.decision?.recommendedDuration ?? null,
    recommendedDurationEn: en?.decision?.recommendedDuration ?? null,
    selectedHeroCount: media.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length,
    withheldMediaCount: media.mediaAssets.filter((asset) => asset.status === 'withheld_after_revalidation').length,
    publicHeroPresent: Boolean(page.media?.hero),
    activationStatus: page.status.activationStatus,
    indexPolicy: page.status.indexPolicy,
    publicationAuthorized: page.status.publicationAuthorized,
  })
}

const byArtifactPath = new Map(artifacts.map((row) => [row.path, row]))
const releaseRelative = path.join('working', path.basename(releaseRoot))
const handoff = {
  schemaVersion: 'citywiki-wave-c4-remediated-exact-byte-handoff-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  cohort: 'C4',
  releaseRoot,
  localeCount: locales.length,
  fixedDistribution: { source_limited_planning_draft: 2, entity_resolution_pack: 3 },
  promptAndContractBindings: {
    mayV2Sha256: byArtifactPath.get("../sources/May's CityWiki prompt v2.0.md").sha256,
    cityWikiV24Sha256: byArtifactPath.get('../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md').sha256,
    jsonPhaseScopeSha256: byArtifactPath.get(path.join(releaseRelative, 'JSON-PHASE-SCOPE.md')).sha256,
    releaseContractSha256: byArtifactPath.get(path.join(releaseRelative, 'release-contract.json')).sha256,
    readerDecisionEvidenceBindingSha256: byArtifactPath.get(path.join(releaseRelative, 'contracts/reader-decision-evidence-binding-v1.json')).sha256,
    readerNoticingRespectEvidenceSha256: byArtifactPath.get(path.join(releaseRelative, 'contracts/reader-noticing-respect-evidence-v1.json')).sha256,
    readerStorytellingQualitySha256: byArtifactPath.get(path.join(releaseRelative, 'contracts/reader-storytelling-quality-v1.json')).sha256,
    mediaCarryforwardRevalidationSha256: byArtifactPath.get(path.join(releaseRelative, 'contracts/media-carryforward-revalidation-v1.json')).sha256,
  },
  mechanicalVerification: {
    reports: qaNames.map((name) => ({ path: path.join(releaseRelative, 'qa', name), passed: true, severityCounts: { P0: 0, P1: 0, P2: 0 } })),
    boundaryExactByteAndStrictGeometryMatch: true,
    severityCounts: { P0: 0, P1: 0, P2: 0 },
  },
  readerReview: {
    path: path.join(releaseRelative, 'qa', 'c4-reader-icp-red-team.md'),
    status: 'author_self_review_complete_independent_review_still_required',
  },
  safety: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    safeToPromote: false,
    independentPassClaim: false,
  },
  keyDecisions: {
    banPitsanulok: 'Route and duration withheld after four former Nang Loeng route points tested outside; the restricted-house story remains evidence-bound.',
    ladprao48: 'Entity-resolution pack retained; institutional study classified in R2; current official EIA reopened; Michelin no-result recorded.',
    tobacco: 'Entity-resolution pack retained; exact inside-camera park image withheld because it would falsely resolve Tobacco as the whole park.',
    bangYiKanSouth: 'Entity-resolution pack retained; no temple or broader community record substituted for the south-qualified name.',
    watPaknam: 'Five contained anchors support a conservative route; active learning leads the story; 2025 study stays at convenience-sample grain; both outside-camera heroes withheld.',
  },
  locales,
  artifactCount: artifacts.length,
  artifacts,
  independentReviewRequired: true,
}

const handoffFile = path.join(inputsRoot, 'c4-remediated-exact-byte-review-handoff.json')
await writeFile(handoffFile, serialize(handoff), 'utf8')
const checksumFile = path.join(inputsRoot, 'c4-remediated-exact-byte-review-handoff.sha256')
await writeFile(checksumFile, `${artifacts.map((row) => `${row.sha256}  ${row.path}`).join('\n')}\n`, 'utf8')
const markdownFile = path.join(inputsRoot, 'c4-remediated-exact-byte-review-handoff.md')
const markdown = `# C4 remediated exact-byte review handoff\n\nInternal, fail-closed JSON release. Mechanical QA is clean at P0/P1/P2 = 0/0/0; the author-side ICP red-team is complete, but this is not an independent editorial PASS.\n\n## Scope\n\n- 5 locale JSONs: 2 source-limited reader drafts and 3 entity-resolution packs\n- Thai and English content, canonical evidence bindings, release-local exact boundaries, strict receipts, editorial trials, noticing/respect modules, and explicit media dispositions\n- Ban Pitsanulok has no route or duration after spatial review; Wat Paknam has five contained anchors\n- No C4 hero is selected. The prior Wat Paknam hero and all three other exact originals remain withheld after revalidation\n\n## Independent review\n\nReview the exact hashes in \`inputs/c4-remediated-exact-byte-review-handoff.sha256\`, the locale decisions in \`inputs/c4-remediated-exact-byte-review-handoff.json\`, and every scoped QA report. Confirm reader value, source/claim fidelity, spatial decisions, duration labels, entity-pack safeguards and media reasoning. A clean checksum or mechanical report does not authorize activation, indexing or publication.\n`
await writeFile(markdownFile, markdown, 'utf8')

console.log(JSON.stringify({
  handoffFile,
  handoffSha256: sha256(await readFile(handoffFile)),
  checksumFile,
  checksumSha256: sha256(await readFile(checksumFile)),
  markdownFile,
  markdownSha256: sha256(await readFile(markdownFile)),
  artifactCount: artifacts.length,
  localeCount: locales.length,
}, null, 2))
