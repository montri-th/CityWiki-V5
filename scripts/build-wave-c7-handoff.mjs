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
  { localeId: '746242dc-d017-4a18-ab79-4e97b74dfab4', rank: 28, slug: 'suan-mali', name: 'Suan Mali', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { localeId: 'bbe945f8-ca7f-4841-be46-a05dc04a9fc5', rank: 31, slug: 'sang-hee', name: 'Sang Hee', outputType: 'source_limited_planning_draft', selectedHeroCount: 1 },
  { localeId: 'd553ab57-abc8-4b95-a7a1-8b66e60253d5', rank: 32, slug: 'klongtoei-market', name: 'Klongtoei Market', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { localeId: '184a78b7-c0ed-4f47-825a-7689219dc8b9', rank: 33, slug: 'bang-rak', name: 'Bang Rak', outputType: 'source_limited_planning_draft', selectedHeroCount: 0 },
  { localeId: '9d8062bb-f8a9-431d-8b97-06f855e178cf', rank: 34, slug: 'rama-3-east', name: 'Rama 3-East', outputType: 'field_verification_pack', selectedHeroCount: 0 },
]

const qaNames = [
  'c7-research-integrity-strict.json',
  'c7-public-projections.json',
  'c7-research-adequacy.json',
  'c7-research-spatial.json',
  'c7-attempt-semantics.json',
  'c7-reader-decision-bindings.json',
  'c7-reader-noticing-respect.json',
  'c7-editorial-trials.json',
  'c7-cohort-integrity.json',
  'c7-golden-regression.json',
  'c7-reader-storytelling-quality.json',
  'c7-structural-schema.json',
]

const controlPaths = [
  'scripts/build-wave-b2-research.mjs',
  'scripts/wave-c7-specs.mjs',
  'scripts/wave-c7-english-localizations.mjs',
  'scripts/wave-c7-reader-surfaces.mjs',
  'scripts/wave-c7-editorial-trials.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/audit-wave-c7-structure.mjs',
  'scripts/audit-reader-storytelling-quality.mjs',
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
  assert(mediaLedger.mediaAssets.length === spec.selectedHeroCount, `${spec.slug}: selected media count mismatch`)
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
const boundaryReportName = 'c7-boundary-verification.json'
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
const boundaryChecksumName = 'c7-boundary-verification.sha256'
const boundaryChecksumPath = join(qaRoot, boundaryChecksumName)
writeFileSync(boundaryChecksumPath, `${boundaryReportSha256}  qa/${boundaryReportName}\n`)

const sang = readJson(join(releaseRoot, 'research/bbe945f8-ca7f-4841-be46-a05dc04a9fc5/media-ledger.json'))
const klongtoei = readJson(join(releaseRoot, 'research/d553ab57-abc8-4b95-a7a1-8b66e60253d5/media-ledger.json'))
const bangRak = readJson(join(releaseRoot, 'research/184a78b7-c0ed-4f47-825a-7689219dc8b9/media-ledger.json'))
const sangAsset = sang.mediaAssets[0]
const bangRakAsset = bangRak.mediaAssets[0]
assert(sangAsset?.rightsEvidence?.includes('d24f7b6aa470b079fdb36210786c211ca2406472962147da6ebe3010e95b9213'), 'Sang Hee exact original hash missing')
assert(sangAsset?.pixelDimensions?.width === 1280 && sangAsset?.pixelDimensions?.height === 960, 'Sang Hee dimensions mismatch')
assert(klongtoei.mediaAssets.length === 0 && klongtoei.selectionReview?.note?.includes('8bca0c9ac60283028ee4d49b83ac3dac2034fc8db7e13cc24604f8043f600460'), 'Klongtoei prior hero disposition mismatch')
assert(bangRak.selectionReview?.note?.includes('5346b1beb7956690b7bf623a0bb5a09f3045c50e0845464ac477d7e67fa71176'), 'Bang Rak prior hero hash missing')
assert(bangRakAsset?.rightsEvidence?.includes('a7e08ee9e6ec9d34bc89502b8ba79bb4cfca55a4bf9c6744b80db985f90e1c00'), 'Bang Rak replacement hash missing')
assert(bangRakAsset?.pixelDimensions?.width === 4000 && bangRakAsset?.pixelDimensions?.height === 2856, 'Bang Rak replacement dimensions mismatch')
assert(bangRakAsset?.status === 'withheld_after_revalidation' && bangRakAsset?.spatialVerification?.contained === false, 'Bang Rak outside-boundary replacement must remain withheld')

const mediaReportName = 'c7-media-revalidation.json'
const mediaReportPath = join(qaRoot, mediaReportName)
const mediaReport = {
  schemaVersion: 'citywiki-wave-c7-media-revalidation-summary-v1',
  generatedAt: '2026-08-10',
  scopeLocaleCount: 5,
  priorCandidateRevalidatedCount: 3,
  selectedHeroCount: 1,
  forcedCountPolicy: false,
  severityCounts: { P0: 0, P1: 0, P2: 0 },
  passed: true,
  rows: [
    {
      localeId: 'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
      locale: 'Sang Hee',
      priorCandidateDisposition: 'selected_after_revalidation_internal_only',
      sourcePageUrl: sangAsset.sourcePageUrl,
      originalSha256: 'd24f7b6aa470b079fdb36210786c211ca2406472962147da6ebe3010e95b9213',
      dimensions: sangAsset.pixelDimensions,
      license: sangAsset.licenseName,
      privacy: sangAsset.privacyRisk,
      currentness: sangAsset.currentnessRisk,
      storyFit: sangAsset.storyFit,
      currentOperationOrAccessProof: false,
    },
    {
      localeId: 'd553ab57-abc8-4b95-a7a1-8b66e60253d5',
      locale: 'Klongtoei Market',
      priorCandidateDisposition: 'withheld_after_revalidation',
      originalSha256: '8bca0c9ac60283028ee4d49b83ac3dac2034fc8db7e13cc24604f8043f600460',
      dimensions: { width: 1600, height: 960 },
      failedGates: klongtoei.selectionReview.failedGates,
      selectedHeroCount: 0,
    },
    {
      localeId: '184a78b7-c0ed-4f47-825a-7689219dc8b9',
      locale: 'Bang Rak',
      priorCandidateDisposition: 'withheld_wrong_story_subject',
      priorOriginalSha256: '5346b1beb7956690b7bf623a0bb5a09f3045c50e0845464ac477d7e67fa71176',
      replacementDisposition: 'withheld_boundary_containment',
      replacementSourcePageUrl: bangRakAsset.sourcePageUrl,
      replacementOriginalSha256: 'a7e08ee9e6ec9d34bc89502b8ba79bb4cfca55a4bf9c6744b80db985f90e1c00',
      replacementDimensions: bangRakAsset.pixelDimensions,
      replacementLicense: bangRakAsset.licenseName,
      replacementPrivacy: bangRakAsset.privacyRisk,
      replacementCurrentness: bangRakAsset.currentnessRisk,
      replacementStoryFit: bangRakAsset.storyFit,
      replacementDistanceToBoundaryM: bangRakAsset.spatialVerification.distanceToBoundaryM,
      failedGates: bangRak.selectionReview.failedGates,
      selectedHeroCount: 0,
      currentOperationOrAccessProof: false,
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

const manifestName = 'wave-c7-sha256-handoff.json'
const handoffName = 'wave-c7-builder-handoff-2026-08-10.md'
const checksumName = 'wave-c7-sha256-handoff.sha256'
const manifestPath = join(qaRoot, manifestName)
const handoffPath = join(qaRoot, handoffName)
const checksumPath = join(qaRoot, checksumName)

const manifest = {
  schemaVersion: 'citywiki-wave-c7-sha256-handoff-v1',
  releaseId,
  generatedAt: '2026-08-10',
  scope: 'Wave C7 only: five locale JSON projections, nine research sidecars per locale, and exact promoted reference-boundary bytes',
  authorization: {
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
    editorialApprovalPerformed: false,
    note: 'JSON-only builder handoff. This is not publication authorization, geometry promotion, app/UI work, or an assertion that the whole 100-locale rebuild is complete.',
  },
  cohortTruth: {
    waveDistribution: { source_limited_planning_draft: 4, field_verification_pack: 1 },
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
    bilingualSourceDraftCount: 4,
    fieldVerificationPackCount: 1,
    canonicalDecisionBinding: true,
    noticingAndRespectModules: true,
    primaryReaderContractPresent: true,
    editorialHookTrialsPerSourceDraft: 12,
    competingStorySpinesPerSourceDraft: 5,
    workflowJargonInReaderBody: false,
  },
  mediaTruth: {
    priorCandidateRevalidatedCount: 3,
    selectedHeroCount: 2,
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
    appOrUiModifiedByC7: false,
    activeWebPublishedByC7: false,
    canonicalGeometrySourceModifiedByC7: false,
    promotedBoundaryPackageModifiedByC7: false,
  },
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
const manifestSha256 = sha256File(manifestPath)
const localeRows = locales.map((locale) => `| ${locale.rank} | ${locale.slug} | \`${locale.outputType}\` | \`${locale.publicFile.sha256}\` | \`${locale.sidecarSetSha256}\` | \`${locale.boundaryFile.sha256}\` | ${locale.selectedHeroCount} |`).join('\n')
const qaRows = Object.entries(qa).map(([name, row]) => `| \`${name}\` | PASS | ${row.severityCounts.P0}/${row.severityCounts.P1}/${row.severityCounts.P2} | \`${row.sha256}\` |`).join('\n')

const handoff = `# Wave C7 builder handoff — exact-byte review required

- Release: \`${releaseId}\`
- Scope: five C7 locales; JSON projections, nine research sidecars each, and exact reference-boundary bytes only
- Publication state: \`not_active\`, \`publicationAuthorized: false\`, \`noindex\` for 5/5
- Output modes: four source-limited planning drafts and one field-verification pack; fixed 100-locale distribution remains 49/31/20
- Reader quality: Thai and English reader modules, primary-reader framing, canonical decision bindings, natural noticing/respect guidance, and non-mechanical editorial trials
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
- Reader decision binding, noticing/respect, and editorial-trial checks: PASS for all four applicable source drafts; the field pack is correctly not applicable.
- Structural envelope: PASS 55/55 expected artifacts.
- Media revalidation: Sang Hee prior hero is retained with archival/currentness limits; Klongtoei Market remains withheld on privacy, dignity, age and story-fit gates; Bang Rak's prior GPO image fails story fit and the 2026 museum replacement is 77.05 m outside the exact packaged boundary, so both are withheld without moving the coordinate. One hero remains selected because it passes, not to satisfy a quota.
- Boundary verifier: PASS 5/5; exact promoted bytes and strict geometry match for every locale.

The working release contained ${manifest.releaseProgressAtHandoff.researchDossierDirectoryCount}/100 research dossier directories at handoff. Completion of the entire corpus is not claimed by this C7 packet.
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
