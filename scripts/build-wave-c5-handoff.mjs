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
  '9138897c-9b5b-45bb-b704-70496c5ac98d',
  '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  '889ad91b-bd9e-455e-ba65-8ea51083e427',
  '03125571-d073-4bb4-9ddf-96cfdc45937e',
  '6ed7d283-8de3-4dd3-9301-a2227e3b7159',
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
if (boundaryRun.status !== 0) throw new Error(`C5 boundary verification failed: ${boundaryRun.stderr || boundaryRun.stdout}`)
const boundaryReport = JSON.parse(boundaryRun.stdout)
if (boundaryReport.passed !== true || Object.values(boundaryReport.severityCounts || {}).some((count) => count !== 0)) {
  throw new Error('C5 boundary verification did not return a clean pass')
}
const boundaryReportFile = path.join(qaRoot, 'c5-boundary-package-verification.json')
await writeFile(boundaryReportFile, serialize(boundaryReport), 'utf8')

const qaNames = [
  'c5-attempt-semantics.json',
  'c5-boundary-package-verification.json',
  'c5-cohort-integrity.json',
  'c5-editorial-trials.json',
  'c5-media-carryforward.json',
  'c5-public-projections.json',
  'c5-reader-decision-bindings.json',
  'c5-reader-noticing-respect.json',
  'c5-reader-storytelling-quality.json',
  'c5-remediation-audit.json',
  'c5-research-adequacy.json',
  'c5-research-integrity.json',
  'c5-spatial.json',
]
for (const name of qaNames) {
  const report = await load(path.join(qaRoot, name))
  const counts = report.severityCounts || {}
  const zeroCounts = ['P0', 'P1', 'P2'].every((severity) => (counts[severity] || 0) === 0)
  const declaredPass = report.passed === true || report.allChecksPassed === true
  if (!zeroCounts || !declaredPass) throw new Error(`C5 QA report is not a clean pass: ${name}`)
}

const projectFiles = [
  'scripts/wave-c5-specs.mjs',
  'scripts/wave-c5-remediation-overlays.mjs',
  'scripts/wave-c5-english-localizations.mjs',
  'scripts/build-wave-b2-research.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/audit-wave-c5-remediation.mjs',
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
  'scripts/verify-working-boundary-package.mjs',
  'scripts/build-wave-c5-handoff.mjs',
]
const releaseReferenceFiles = [
  'JSON-PHASE-SCOPE.md',
  'release-contract.json',
  'inputs/c5-discovery-brief.md',
  'inputs/c5-source-reopen-handoff.md',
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
const artifactFiles = [
  ...ids.flatMap((id) => [
    path.join(releaseRoot, 'locales', `${id}.json`),
    path.join(releaseRoot, 'boundaries', `${id}.geojson`),
    ...sidecars.map((name) => path.join(releaseRoot, 'research', id, name)),
  ]),
  ...qaNames.map((name) => path.join(qaRoot, name)),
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
    selectedAnchorCount: candidates.candidates.filter((candidate) => candidate.selectedAnchor).length,
    planningPrimitiveCount: candidates.candidates.filter((candidate) => candidate.selectedAnchor || candidate.experiencePrimitive === true).length,
    routeWithheld: th?.routeDraft?.routeWithheld === true,
    thaiRouteStopCount: th?.routeDraft?.stops?.length || 0,
    englishRouteStopCount: en?.routeDraft?.stops?.length || 0,
    recommendedDurationTh: th?.decision?.recommendedDuration ?? null,
    recommendedDurationEn: en?.decision?.recommendedDuration ?? null,
    selectedHeroCount: media.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length,
    publicHeroPresent: Boolean(page.media?.hero),
    activationStatus: page.status.activationStatus,
    indexPolicy: page.status.indexPolicy,
    publicationAuthorized: page.status.publicationAuthorized,
  })
}

const byArtifactPath = new Map(artifacts.map((row) => [row.path, row]))
const handoff = {
  schemaVersion: 'citywiki-wave-c5-remediated-exact-byte-handoff-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  cohort: 'C5',
  releaseRoot,
  localeCount: locales.length,
  fixedDistribution: { field_verification_pack: 1, source_limited_planning_draft: 4 },
  promptAndContractBindings: {
    mayV2Sha256: byArtifactPath.get("../sources/May's CityWiki prompt v2.0.md").sha256,
    cityWikiV24Sha256: byArtifactPath.get('../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md').sha256,
    jsonPhaseScopeSha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'JSON-PHASE-SCOPE.md')).sha256,
    releaseContractSha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'release-contract.json')).sha256,
    readerDecisionEvidenceBindingSha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'contracts/reader-decision-evidence-binding-v1.json')).sha256,
    readerNoticingRespectEvidenceSha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'contracts/reader-noticing-respect-evidence-v1.json')).sha256,
    readerStorytellingQualitySha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'contracts/reader-storytelling-quality-v1.json')).sha256,
    mediaCarryforwardRevalidationSha256: byArtifactPath.get(path.join('working', path.basename(releaseRoot), 'contracts/media-carryforward-revalidation-v1.json')).sha256,
  },
  mechanicalVerification: {
    reports: qaNames.map((name) => ({ path: path.relative(projectRoot, path.join(qaRoot, name)), passed: true, severityCounts: { P0: 0, P1: 0, P2: 0 } })),
    boundaryExactByteAndStrictGeometryMatch: true,
    severityCounts: { P0: 0, P1: 0, P2: 0 },
  },
  safety: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    safeToPromote: false,
    independentPassClaim: false,
  },
  keyDecisions: {
    lanLuang: 'Field-verification pack retained: zero route stops, duration, CTA and hero.',
    grandPalace: 'Four in-area anchors; north exterior view removed; one exact 2013 Chakri Maha Prasat hero selected with dated-image limits.',
    suanChatuchak: 'Five owner-named in-park anchors; station/media/fountain anchors removed; 2006 fountain withheld and exact 2023 park replacement selected.',
    bangKhunProm: 'All five former route points are outside the supplied area; route, duration, arrival and hero are withheld.',
    itsarapab: 'Four distinct in-area anchors; duplicate exit points removed; Dilfallah identity and position use the exact official mosque directory.',
  },
  locales,
  artifactCount: artifacts.length,
  artifacts,
  independentReviewRequired: true,
}

const handoffFile = path.join(inputsRoot, 'c5-remediated-exact-byte-review-handoff.json')
await writeFile(handoffFile, serialize(handoff), 'utf8')
const checksumFile = path.join(inputsRoot, 'c5-remediated-exact-byte-review-handoff.sha256')
await writeFile(checksumFile, `${artifacts.map((row) => `${row.sha256}  ${row.path}`).join('\n')}\n`, 'utf8')
const markdownFile = path.join(inputsRoot, 'c5-remediated-exact-byte-review-handoff.md')
const markdown = `# C5 remediated exact-byte review handoff\n\nInternal, fail-closed working release. Mechanical QA is clean at P0/P1/P2 = 0/0/0; this is not an independent editorial PASS.\n\n## Scope\n\n- 5 locale JSONs: 4 source-limited reader drafts and 1 field-verification pack\n- Thai and English reader content, canonical claim/source bindings, noticing/respect modules and exact release-local boundaries\n- Grand Palace and Suan Chatuchak each have one exact revalidated internal hero; Bang Khun Prom's prior hero and Suan Chatuchak's prior fountain are explicitly withheld\n- Lan Luang remains zero-route; Bang Khun Prom's route is withheld; Itsarapab now uses four distinct in-area anchors\n\n## Independent review\n\nReview the exact hashes in \`inputs/c5-remediated-exact-byte-review-handoff.sha256\`, the locale-level decisions in \`inputs/c5-remediated-exact-byte-review-handoff.json\`, and every scoped QA report listed there. Confirm reader storytelling, source/claim fidelity, spatial containment, route truth, duration labels and media consistency. Do not infer activation or publication authority from a clean mechanical result.\n`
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
