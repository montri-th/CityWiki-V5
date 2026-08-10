#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const projectRoot = resolve(repoRoot, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = join(repoRoot, 'working', releaseId)
const qaRoot = join(releaseRoot, 'qa')
const promotedBoundaryRoot = join(
  repoRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const canonicalGeometryPath = resolve(
  repoRoot,
  '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson',
)

const sidecarNames = [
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

const localeSpecs = [
  { localeId: '97c9edab-8cde-4616-b4a0-5c5b1e3049ca', rank: 35, slug: 'misagavan', name: 'Misagavan', outputType: 'entity_resolution_pack', selectedHeroCount: 0 },
  { localeId: 'f2d3acd4-0320-4033-8cb9-f7ec18125db0', rank: 36, slug: 'ratchada-east', name: 'Ratchada-East', outputType: 'field_verification_pack', selectedHeroCount: 0 },
  { localeId: 'e427d510-3e61-4053-a28b-92b4143e7e0b', rank: 38, slug: 'wat-arun', name: 'Wat Arun', outputType: 'source_limited_planning_draft', selectedHeroCount: 1 },
  { localeId: 'ff64f2e9-8739-47d1-ac1b-9240d70089ed', rank: 39, slug: 'sam-peng', name: 'Sam Peng', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { localeId: '9fd5ff21-20da-431f-8b24-9528124ea504', rank: 40, slug: 'ari', name: 'Ari', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
]

const qaNames = [
  'c8-research-integrity-strict.json',
  'c8-public-projections.json',
  'c8-research-adequacy.json',
  'c8-research-spatial.json',
  'c8-attempt-semantics.json',
  'c8-reader-decision-bindings.json',
  'c8-reader-noticing-respect.json',
  'c8-editorial-trials.json',
  'c8-cohort-integrity.json',
  'c8-golden-regression.json',
  'c8-reader-storytelling-quality.json',
  'c8-structural-schema.json',
  'c8-media-carryforward.json',
  'c8-exact-prose-review.json',
]

const controlPaths = [
  'scripts/build-wave-b2-research.mjs',
  'scripts/wave-c8-specs.mjs',
  'scripts/wave-c7-specs.mjs',
  'scripts/wave-c7-english-localizations.mjs',
  'scripts/wave-c7-reader-surfaces.mjs',
  'scripts/wave-c7-editorial-trials.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/audit-wave-c8-structure.mjs',
  'scripts/audit-reader-storytelling-quality.mjs',
  'scripts/audit-media-carryforward.mjs',
  'scripts/audit-wave-c8-exact-prose.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-cohort-integrity.mjs',
  'scripts/audit-golden-regression.mjs',
  'scripts/verify-working-boundary-package.mjs',
]

const inputPaths = [
  ['release-contract.json', join(releaseRoot, 'release-contract.json')],
  ['JSON-PHASE-SCOPE.md', join(releaseRoot, 'JSON-PHASE-SCOPE.md')],
  ['contracts/evidence-sidecar-contract-v1.json', join(releaseRoot, 'contracts/evidence-sidecar-contract-v1.json')],
  ['contracts/public-projection-contract-v1.json', join(releaseRoot, 'contracts/public-projection-contract-v1.json')],
  ['contracts/media-carryforward-revalidation-v1.json', join(releaseRoot, 'contracts/media-carryforward-revalidation-v1.json')],
  ['contracts/reader-decision-evidence-binding-v1.json', join(releaseRoot, 'contracts/reader-decision-evidence-binding-v1.json')],
  ['contracts/reader-noticing-respect-evidence-v1.json', join(releaseRoot, 'contracts/reader-noticing-respect-evidence-v1.json')],
  ['contracts/reader-storytelling-quality-v1.json', join(releaseRoot, 'contracts/reader-storytelling-quality-v1.json')],
  ['contracts/research-attempt-receipt-contract-v1.json', join(releaseRoot, 'contracts/research-attempt-receipt-contract-v1.json')],
  ['canonical-geometry/strict-boundaries-v1.1.geojson', canonicalGeometryPath],
  ["project-sources/May's CityWiki prompt v2.0.md", join(projectRoot, 'sources', "May's CityWiki prompt v2.0.md")],
  [
    'project-sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md',
    join(projectRoot, 'sources', 'CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'),
  ],
]

const sha256Bytes = (bytes) => createHash('sha256').update(bytes).digest('hex')
const sha256File = (file) => {
  if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`Required file missing: ${file}`)
  return sha256Bytes(readFileSync(file))
}
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}
const reportPassed = (report) => report.passed === true || report.allChecksPassed === true
const sidecarSetSha = (sidecars) => sha256Bytes(
  Object.entries(sidecars)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([basename, digest]) => `${digest}  ${basename}\n`)
    .join(''),
)
const geometryShape = (geometry) => {
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.coordinates
  assert(Array.isArray(polygons), 'Boundary geometry must be Polygon or MultiPolygon')
  return {
    polygonCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
    ringPointCounts: polygons.map((polygon) => polygon.map((ring) => ring.length)),
  }
}

const canonicalGeometry = readJson(canonicalGeometryPath)
const canonicalByLocaleId = new Map(
  canonicalGeometry.features.map((feature) => [feature.properties?.locale_id, feature]),
)

const locales = localeSpecs.map((spec) => {
  const publicPath = join(releaseRoot, 'locales', `${spec.localeId}.json`)
  const researchRoot = join(releaseRoot, 'research', spec.localeId)
  const boundaryPath = join(releaseRoot, 'boundaries', `${spec.localeId}.geojson`)
  const promotedPath = join(promotedBoundaryRoot, `${spec.localeId}.geojson`)
  const publicDoc = readJson(publicPath)
  const prewriting = readJson(join(researchRoot, 'prewriting.json'))
  const candidateLedger = readJson(join(researchRoot, 'candidate-ledger.json'))
  const mediaLedger = readJson(join(researchRoot, 'media-ledger.json'))
  const entityBoundary = readJson(join(researchRoot, 'entity-boundary.json'))
  const researchLog = readJson(join(researchRoot, 'research-log.json'))
  const boundaryBytes = readFileSync(boundaryPath)
  const promotedBytes = readFileSync(promotedPath)
  const boundaryDoc = JSON.parse(boundaryBytes.toString('utf8'))
  const boundarySha256 = sha256Bytes(boundaryBytes)
  const canonicalFeature = canonicalByLocaleId.get(spec.localeId)
  const actualSidecars = readdirSync(researchRoot)
    .filter((name) => statSync(join(researchRoot, name)).isFile())
    .sort()

  assert(JSON.stringify(actualSidecars) === JSON.stringify([...sidecarNames].sort()), `${spec.slug}: exact nine-sidecar set mismatch`)
  assert(publicDoc.locale?.localeId === spec.localeId, `${spec.slug}: public locale id mismatch`)
  assert(publicDoc.locale?.rank === spec.rank && publicDoc.locale?.slug === spec.slug, `${spec.slug}: rank or slug mismatch`)
  assert(publicDoc.status?.outputType === spec.outputType && publicDoc.body?.kind === spec.outputType, `${spec.slug}: fixed output type mismatch`)
  assert(publicDoc.status?.activationStatus === 'not_active', `${spec.slug}: activation must remain not_active`)
  assert(publicDoc.status?.publicationAuthorized === false, `${spec.slug}: publication must remain unauthorized`)
  assert(publicDoc.status?.indexPolicy === 'noindex', `${spec.slug}: index policy must remain noindex`)
  assert(prewriting.routeSpine?.routeWithheld === true, `${spec.slug}: route must remain withheld`)
  assert((prewriting.routeSpine?.selectedCandidateIds || []).length === 0, `${spec.slug}: route anchors must remain empty`)
  assert(candidateLedger.candidates.filter((candidate) => candidate.selectedAnchor === true).length === 0, `${spec.slug}: selected anchors must remain zero`)
  assert(researchLog.saturation?.reached === false, `${spec.slug}: research saturation must not be claimed`)
  assert(mediaLedger.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length === spec.selectedHeroCount, `${spec.slug}: selected media count mismatch`)
  assert(Boolean(publicDoc.media?.hero) === (spec.selectedHeroCount === 1), `${spec.slug}: public hero projection mismatch`)
  assert(boundaryBytes.equals(promotedBytes), `${spec.slug}: boundary is not byte-identical to promoted source`)
  assert(JSON.stringify(boundaryDoc.geometry) === JSON.stringify(canonicalFeature?.geometry), `${spec.slug}: strict geometry mismatch`)
  assert(publicDoc.boundary?.geometrySha256 === boundarySha256, `${spec.slug}: public boundary hash mismatch`)
  assert(entityBoundary.geometry?.geometrySha256 === boundarySha256, `${spec.slug}: entity boundary hash mismatch`)
  assert(resolve(dirname(publicPath), publicDoc.boundary?.geometryPath || '') === boundaryPath, `${spec.slug}: public boundary path mismatch`)
  assert(resolve(researchRoot, entityBoundary.geometry?.geometryPath || '') === boundaryPath, `${spec.slug}: research boundary path mismatch`)

  const sidecars = Object.fromEntries(sidecarNames.map((name) => [name, sha256File(join(researchRoot, name))]))
  return {
    ...spec,
    selectedAnchorCount: 0,
    routeWithheld: true,
    recommendedDuration: null,
    saturationReached: false,
    publicFile: { path: relative(releaseRoot, publicPath), sha256: sha256File(publicPath) },
    boundaryFile: {
      path: relative(releaseRoot, boundaryPath),
      sha256: boundarySha256,
      promotedSourcePath: relative(repoRoot, promotedPath),
      promotedSourceSha256: sha256Bytes(promotedBytes),
      exactByteIdentityToPromotedSource: true,
      exactGeometryIdentityToCanonicalStrictFeature: true,
      geometryType: boundaryDoc.geometry.type,
      ...geometryShape(boundaryDoc.geometry),
    },
    sidecars,
    sidecarSetSha256: sidecarSetSha(sidecars),
    mediaSelectionReview: mediaLedger.selectionReview,
  }
})

const verifierPath = join(repoRoot, 'scripts/verify-working-boundary-package.mjs')
const boundaryReportName = 'c8-boundary-verification.json'
const boundaryReportPath = join(qaRoot, boundaryReportName)
const boundaryStdout = execFileSync(
  process.execPath,
  [verifierPath, ...localeSpecs.map((spec) => `--locale=${spec.localeId}`)],
  { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
)
const boundaryReport = JSON.parse(boundaryStdout)
assert(boundaryReport.passed === true && boundaryReport.checkedLocaleCount === 5, 'Boundary verifier did not pass 5/5')
assert(boundaryReport.rows.every((row) => row.promotedByteMatch && row.strictGeometryMatch), 'Boundary identity verification is incomplete')
writeFileSync(boundaryReportPath, boundaryStdout)
const boundaryReportSha256 = sha256File(boundaryReportPath)
const boundaryChecksumName = 'c8-boundary-verification.sha256'
const boundaryChecksumPath = join(qaRoot, boundaryChecksumName)
writeFileSync(boundaryChecksumPath, `${boundaryReportSha256}  qa/${boundaryReportName}\n`)

const watArun = readJson(join(releaseRoot, 'research/e427d510-3e61-4053-a28b-92b4143e7e0b/media-ledger.json'))
const samPeng = readJson(join(releaseRoot, 'research/ff64f2e9-8739-47d1-ac1b-9240d70089ed/media-ledger.json'))
const watArunAsset = watArun.mediaAssets.find((asset) => asset.status === 'selected_hero_internal')
const samPengAsset = samPeng.mediaAssets.find((asset) => asset.status === 'withheld_after_revalidation')
assert(watArunAsset?.rightsEvidence?.includes('b68297a11823724e3bb167bc03c5e661e71fa5db8ace78fab3c782e8efc07050'), 'Wat Arun exact original hash missing')
assert(watArunAsset?.pixelDimensions?.width === 2268 && watArunAsset?.pixelDimensions?.height === 4032, 'Wat Arun dimensions mismatch')
assert(watArunAsset?.captureDate === '2025-11-25' && watArunAsset?.boundaryRelation === 'inside_reference_boundary_exact_coordinates', 'Wat Arun date or coordinate disposition mismatch')
assert(samPengAsset?.rightsEvidence?.includes('c298f5df50ad3fbf65d8360cc330a9b5ffb6b1fd4083398ed76efb04cb9ed822'), 'Sam Peng exact prior original hash missing')
assert(samPengAsset?.pixelDimensions?.width === 3072 && samPengAsset?.pixelDimensions?.height === 2048, 'Sam Peng dimensions mismatch')
assert(samPeng.selectionReview?.publicProjectionIncludesMedia === false && samPeng.selectionReview?.priorHeroDisposition === 'withheld_after_revalidation', 'Sam Peng prior hero disposition mismatch')

const mediaReportName = 'c8-media-revalidation.json'
const mediaReportPath = join(qaRoot, mediaReportName)
const mediaReport = {
  schemaVersion: 'citywiki-wave-c8-media-revalidation-summary-v1',
  generatedAt: '2026-08-10',
  scopeLocaleCount: 5,
  priorCandidateRevalidatedCount: 2,
  selectedHeroCount: 1,
  forcedCountPolicy: false,
  severityCounts: { P0: 0, P1: 0, P2: 0 },
  passed: true,
  rows: [
    {
      localeId: 'e427d510-3e61-4053-a28b-92b4143e7e0b',
      locale: 'Wat Arun',
      priorCandidateDisposition: 'withheld_after_revalidation',
      replacementDisposition: 'selected_after_revalidation_internal_only',
      sourcePageUrl: watArunAsset.sourcePageUrl,
      originalSha256: 'b68297a11823724e3bb167bc03c5e661e71fa5db8ace78fab3c782e8efc07050',
      dimensions: watArunAsset.pixelDimensions,
      license: watArunAsset.licenseName,
      privacy: watArunAsset.privacyRisk,
      currentness: watArunAsset.currentnessRisk,
      storyFit: watArunAsset.storyFit,
      currentOperationOrAccessProof: false,
    },
    {
      localeId: 'ff64f2e9-8739-47d1-ac1b-9240d70089ed',
      locale: 'Sam Peng',
      priorCandidateDisposition: 'withheld_after_revalidation',
      originalSha256: 'c298f5df50ad3fbf65d8360cc330a9b5ffb6b1fd4083398ed76efb04cb9ed822',
      dimensions: samPengAsset.pixelDimensions,
      failedGates: samPeng.selectionReview.failedGates,
      selectedHeroCount: 0,
    },
  ],
}
writeFileSync(mediaReportPath, `${JSON.stringify(mediaReport, null, 2)}\n`)

const qa = Object.fromEntries([...qaNames, boundaryReportName, mediaReportName].map((name) => {
  const file = join(qaRoot, name)
  const report = readJson(file)
  assert(reportPassed(report), `${name}: QA did not pass`)
  assert(report.severityCounts?.P0 === 0 && report.severityCounts?.P1 === 0 && report.severityCounts?.P2 === 0, `${name}: QA has findings`)
  return [name, {
    sha256: sha256File(file),
    passed: true,
    severityCounts: report.severityCounts,
    auditedLocaleCount: report.localeCount ?? report.completeDossierCount ?? report.auditedProjectionCount ?? report.checkedLocaleCount ?? report.scopeLocaleCount ?? null,
    artifactCount: report.artifactCount ?? null,
  }]
}))

const manifestName = 'wave-c8-sha256-handoff.json'
const handoffName = 'wave-c8-builder-handoff-2026-08-10.md'
const checksumName = 'wave-c8-sha256-handoff.sha256'
const manifestPath = join(qaRoot, manifestName)
const handoffPath = join(qaRoot, handoffName)
const checksumPath = join(qaRoot, checksumName)

const manifest = {
  schemaVersion: 'citywiki-wave-c8-sha256-handoff-v1',
  releaseId,
  generatedAt: '2026-08-10',
  scope: 'Wave C8 only: five locale JSON projections, nine research sidecars per locale, and exact promoted reference-boundary bytes',
  authorization: {
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
    editorialApprovalPerformed: false,
    note: 'JSON-only builder handoff. This is not publication authorization, geometry promotion, app/UI work, or an assertion that the whole 100-locale rebuild is complete.',
  },
  cohortTruth: {
    waveDistribution: { source_limited_planning_draft: 3, entity_resolution_pack: 1, field_verification_pack: 1 },
    fixedCorpusDistribution: { source_limited_planning_draft: 49, entity_resolution_pack: 31, field_verification_pack: 20 },
  },
  researchTruth: {
    strictResultLevelReceiptLocaleCount: 5,
    saturationClaimed: false,
    selectedAnchorCount: 0,
    routeInvented: false,
    durationInvented: false,
    visitCtaInvented: false,
    localeInsightRole: 'contextual intelligence only; never historical, administrative, quotation, or causal proof',
  },
  readerTruth: {
    bilingualSourceDraftCount: 3,
    entityResolutionPackCount: 1,
    fieldVerificationPackCount: 1,
    canonicalDecisionBinding: true,
    noticingAndRespectModules: true,
    primaryReaderContractPresent: true,
    editorialHookTrialsPerSourceDraft: 12,
    competingStorySpinesPerSourceDraft: 5,
    workflowJargonInReaderBody: false,
  },
  mediaTruth: {
    priorCandidateRevalidatedCount: 2,
    selectedHeroCount: 1,
    forcedCountPolicy: false,
    report: { path: `qa/${mediaReportName}`, sha256: sha256File(mediaReportPath) },
  },
  boundaryTruth: {
    packagedBoundaryCount: 5,
    promotedSourceByteIdentityCount: boundaryReport.rows.filter((row) => row.promotedByteMatch).length,
    canonicalStrictGeometryIdentityCount: boundaryReport.rows.filter((row) => row.strictGeometryMatch).length,
    internalProvenanceExposedInPackagedBoundaries: false,
    semantics: 'reference/search containment only; not administrative, cadastral, legal, historical, or community-consensus boundaries',
    verifier: { path: relative(repoRoot, verifierPath), sha256: sha256File(verifierPath) },
    report: { path: `qa/${boundaryReportName}`, sha256: boundaryReportSha256 },
    checksum: { path: `qa/${boundaryChecksumName}`, sha256: sha256File(boundaryChecksumPath) },
  },
  controls: Object.fromEntries(controlPaths.map((file) => [file, sha256File(join(repoRoot, file))])),
  inputs: Object.fromEntries(inputPaths.map(([label, file]) => [label, sha256File(file)])),
  locales,
  qa,
  exactArtifactCount: locales.length * (sidecarNames.length + 2),
  releaseProgressAtHandoff: {
    researchDossierDirectoryCount: readdirSync(join(releaseRoot, 'research')).filter((name) => statSync(join(releaseRoot, 'research', name)).isDirectory()).length,
    targetLocaleCount: 100,
    completeClaimed: false,
  },
  scopeGuard: {
    appOrUiModifiedByC8: false,
    activeWebPublishedByC8: false,
    canonicalGeometrySourceModifiedByC8: false,
    promotedBoundaryPackageModifiedByC8: false,
  },
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
const manifestSha256 = sha256File(manifestPath)
const localeRows = locales.map((locale) => `| ${locale.rank} | ${locale.slug} | \`${locale.outputType}\` | \`${locale.publicFile.sha256}\` | \`${locale.sidecarSetSha256}\` | \`${locale.boundaryFile.sha256}\` | ${locale.selectedHeroCount} |`).join('\n')
const qaRows = Object.entries(qa).map(([name, row]) => `| \`${name}\` | PASS | ${row.severityCounts.P0}/${row.severityCounts.P1}/${row.severityCounts.P2} | \`${row.sha256}\` |`).join('\n')

const handoff = `# Wave C8 builder handoff — exact-byte review required

- Release: \`${releaseId}\`
- Scope: five C8 locales; JSON projections, nine research sidecars each, and exact reference-boundary bytes only
- Publication state: \`not_active\`, \`publicationAuthorized: false\`, \`noindex\` for 5/5
- Output modes: three source-limited planning drafts, one entity-resolution pack, and one field-verification pack; fixed 100-locale distribution remains 49/31/20
- Reader quality: Thai and English reader modules, primary-reader framing, canonical decision bindings, natural noticing/respect guidance, and non-mechanical editorial trials
- Exact prose review: five Thai/English reader bodies checked for semantic claim binding, practical limitations, dignity, backstage language, and route/duration/CTA/media consistency
- Approval: builder handoff only; no app/UI change, publication, or geometry promotion is authorised here
- Manifest: \`qa/${manifestName}\`
- Manifest SHA-256: \`${manifestSha256}\`

## Exact artifact identities

The sidecar-set SHA-256 is derived from nine basename-sorted lines formatted \`<file_sha256>  <basename>\\n\`.

| Rank | Locale | Fixed output type | Public JSON SHA-256 | Nine-sidecar-set SHA-256 | Boundary SHA-256 | Selected heroes |
|---:|---|---|---|---|---|---:|
${localeRows}

All five boundaries are exact-byte matches to their promoted reference files and exact-geometry matches to the canonical strict feature. They remain reference/search envelopes, not administrative, cadastral, legal, historical, or community-consensus facts.

## Scoped verification

| Check | Result | P0/P1/P2 | Report SHA-256 |
|---|---|---:|---|
${qaRows}

- Strict research receipts: PASS 5/5 with result-level evidence and no false success semantics.
- Reader storytelling quality: PASS 5/5; no release/workflow/audit/schema or clearance jargon leaked into reader-facing copy.
- Exact prose review: PASS 5/5 after correcting semantic claim bindings and removing product-selection language from the Misagavan reader pack.
- Reader decision binding, noticing/respect, and editorial-trial checks: PASS for all three applicable source drafts; both resolution packs are correctly not applicable.
- Structural envelope: PASS 55/55 expected artifacts.
- Media revalidation: Wat Arun's prior and first replacement candidates were withheld; a boundary-matched 2025 material-detail image passed rights, coordinate, privacy, currentness-disclosure and story-fit gates. Sam Peng's 2007 image was withheld on privacy, age and spectacle-story-fit gates. One hero is selected because it passes, not to satisfy a quota.
- Boundary verifier: PASS 5/5; exact promoted bytes and strict geometry match for every locale.

The working release contained ${manifest.releaseProgressAtHandoff.researchDossierDirectoryCount}/100 research dossier directories at handoff. Completion of the entire corpus is not claimed by this C8 packet.
`

writeFileSync(handoffPath, handoff)
const handoffSha256 = sha256File(handoffPath)
writeFileSync(checksumPath, `${manifestSha256}  qa/${manifestName}\n${handoffSha256}  qa/${handoffName}\n`)

console.log(JSON.stringify({
  manifestPath,
  manifestSha256,
  handoffPath,
  handoffSha256,
  checksumPath,
  checksumSha256: sha256File(checksumPath),
  boundaryReportPath,
  boundaryReportSha256,
  mediaReportPath,
  mediaReportSha256: sha256File(mediaReportPath),
  localeCount: locales.length,
  exactArtifactCount: manifest.exactArtifactCount,
  qaPassed: Object.values(qa).every((row) => row.passed),
}, null, 2))
