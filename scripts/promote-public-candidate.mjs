#!/usr/bin/env node

// Promote an independently approved staged candidate without overwriting an
// existing release. Candidate bytes are copied from their approved rows into
// a unique temporary tree, fully rehashed twice, and only then made visible by
// the final atomic manifest replacement.

import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readdir, rename, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateBrowserEvidence } from './live-reader-link-policy.mjs'
import {
  assertAbsent,
  assertCanonicalContained,
  assertDisjointTrees,
  assertNoSymlinkAncestors,
  assertSafeDirectory,
  copyApprovedFile,
  readRegularBytes,
  writeAtomicUnique,
} from './publication-file-safety.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const valueArg = (name) => process.argv.find((value) => value.startsWith(`--${name}=`))?.slice(name.length + 3)
const pathArg = (name, fallback) => path.resolve(projectRoot, valueArg(name) || fallback)
const apply = process.argv.includes('--apply')
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u
const hashPattern = /^[a-f0-9]{64}$/u
const releaseIdPattern = /^citywiki-bangkok-top100-[a-z0-9-]+-20\d{2}-\d{2}-\d{2}$/u
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u
const maxAuditAgeMs = 24 * 60 * 60_000
const governedSelectedLocaleIds = Object.freeze([
  '889ad91b-bd9e-455e-ba65-8ea51083e427',
  '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a',
  '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
  'e427d510-3e61-4053-a28b-92b4143e7e0b',
].sort())

const candidateDataRoot = pathArg(
  'candidate-data-root',
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09/promotion/public-data',
)
const candidateManifestFile = path.join(candidateDataRoot, 'release-manifest.json')
const candidateReportFile = pathArg(
  'candidate-report',
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09/qa/public-release-candidate-build.json',
)
const liveLinkAuditFile = pathArg('live-link-audit', '')
const mediaDispositionReportFile = pathArg('media-disposition-report', '')
const browserEvidenceFile = valueArg('browser-evidence') ? pathArg('browser-evidence', '') : null
const approvalFile = pathArg('approval', '')
const expectedApprovalSha256 = valueArg('expected-approval-sha256')
const expectedCurrentManifestSha256 = valueArg('expected-current-manifest-sha256')
const publicDataRoot = pathArg('public-data-root', 'public/data')
const publicManifestFile = path.join(publicDataRoot, 'release-manifest.json')
const publicReleasesRoot = path.join(publicDataRoot, 'releases')
const receiptFile = pathArg(
  'receipt',
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09/qa/public-release-promotion-receipt.json',
)
const readerDataFile = path.join(projectRoot, 'src', 'reader-data.js')
const appFile = path.join(projectRoot, 'src', 'App.jsx')

for (const name of ['approval', 'live-link-audit', 'media-disposition-report']) {
  if (!valueArg(name)) throw new Error(`--${name} is required`)
}
if (!hashPattern.test(expectedApprovalSha256 || '')) {
  throw new Error('--expected-approval-sha256 must be an exact SHA-256')
}
if (!hashPattern.test(expectedCurrentManifestSha256 || '')) {
  throw new Error('--expected-current-manifest-sha256 must be an exact SHA-256')
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const parseJson = (bytes, label) => {
  try {
    return JSON.parse(bytes)
  } catch (error) {
    throw new Error(`${label}: invalid JSON: ${error.message}`)
  }
}
const stableStringSet = (values) => JSON.stringify([...values].sort())
const isContained = (root, candidate) => {
  const relative = path.relative(path.resolve(root), path.resolve(candidate))
  return Boolean(relative) && !relative.startsWith('..') && !path.isAbsolute(relative)
}
const assertRecent = (value, label, now = Date.now()) => {
  const milliseconds = Date.parse(value)
  if (!Number.isFinite(milliseconds)) throw new Error(`${label}: invalid timestamp`)
  if (milliseconds > now + 5 * 60_000) throw new Error(`${label}: timestamp is in the future`)
  if (now - milliseconds > maxAuditAgeMs) throw new Error(`${label}: evidence is older than 24 hours`)
  return milliseconds
}
const assertUnchanged = async (file, expectedSha256, label) => {
  const bytes = await readRegularBytes(file, label)
  if (sha256(bytes) !== expectedSha256) throw new Error(`${label}: bytes drifted during promotion validation`)
}

await assertSafeDirectory(candidateDataRoot, 'candidate data root')
await assertSafeDirectory(publicDataRoot, 'public data root')
await assertDisjointTrees(candidateDataRoot, publicDataRoot, 'candidate/public data roots')
await assertCanonicalContained(candidateDataRoot, candidateManifestFile, 'candidate manifest')
await assertCanonicalContained(publicDataRoot, publicManifestFile, 'public manifest')
await assertCanonicalContained(publicDataRoot, publicReleasesRoot, 'public releases root')
await assertNoSymlinkAncestors(receiptFile, 'promotion receipt')
if (isContained(publicDataRoot, receiptFile)) throw new Error('Promotion receipt must remain outside public data')

const inputFiles = [
  [candidateManifestFile, 'candidate manifest'],
  [candidateReportFile, 'candidate build report'],
  [approvalFile, 'independent approval'],
  [liveLinkAuditFile, 'live-link audit'],
  [mediaDispositionReportFile, 'media-disposition report'],
  [publicManifestFile, 'current public manifest'],
  [readerDataFile, 'reader-data source'],
  [appFile, 'App source'],
]
if (browserEvidenceFile) inputFiles.push([browserEvidenceFile, 'browser evidence'])
const inputRows = await Promise.all(inputFiles.map(async ([file, label]) => {
  const bytes = await readRegularBytes(file, label)
  return { file, label, bytes, sha256: sha256(bytes) }
}))
const inputByLabel = new Map(inputRows.map((row) => [row.label, row]))
const json = (label) => parseJson(inputByLabel.get(label).bytes, label)

const candidateManifest = json('candidate manifest')
const candidateReport = json('candidate build report')
const approval = json('independent approval')
const liveLinkAudit = json('live-link audit')
const mediaDispositionReport = json('media-disposition report')
const currentManifest = json('current public manifest')
const browserEvidence = browserEvidenceFile ? json('browser evidence') : null
const candidateManifestSha256 = inputByLabel.get('candidate manifest').sha256
const candidateReportSha256 = inputByLabel.get('candidate build report').sha256
const approvalSha256 = inputByLabel.get('independent approval').sha256
const liveLinkAuditSha256 = inputByLabel.get('live-link audit').sha256
const mediaDispositionReportSha256 = inputByLabel.get('media-disposition report').sha256
const currentManifestSha256 = inputByLabel.get('current public manifest').sha256
const readerDataSha256 = inputByLabel.get('reader-data source').sha256
const appSha256 = inputByLabel.get('App source').sha256
const browserEvidenceSha256 = inputByLabel.get('browser evidence')?.sha256 || null

if (approvalSha256 !== expectedApprovalSha256) throw new Error('Independent approval SHA-256 mismatch')
if (currentManifestSha256 !== expectedCurrentManifestSha256) throw new Error('Current public manifest drifted')
if (
  currentManifest.schemaVersion !== 'citywiki-adaptive-public-manifest-v2'
  || !releaseIdPattern.test(currentManifest.releaseId || '')
) {
  throw new Error('Current public manifest has an unsupported identity')
}
if (
  candidateManifest.schemaVersion !== 'citywiki-adaptive-public-manifest-v2'
  || !releaseIdPattern.test(candidateManifest.releaseId || '')
  || !Array.isArray(candidateManifest.locales)
  || candidateManifest.locales.length !== 100
  || candidateManifest.localeCount !== 100
  || candidateManifest.confirmedReusableHeroCount !== governedSelectedLocaleIds.length
  || candidateManifest.publicationAuthorized !== false
  || candidateManifest.indexPolicy !== 'noindex'
) {
  throw new Error('Candidate manifest safeguards or inventory are invalid')
}
if (candidateManifest.releaseId === currentManifest.releaseId) {
  throw new Error('Candidate release ID must differ from the currently served release')
}

const manifestByLocaleId = new Map()
const candidateRanks = new Set()
const candidateSlugs = new Set()
for (const entry of candidateManifest.locales) {
  if (
    !uuidPattern.test(entry?.localeId || '')
    || !Number.isSafeInteger(entry.rank)
    || entry.rank < 1
    || entry.rank > 100
    || !slugPattern.test(entry.slug || '')
    || manifestByLocaleId.has(entry.localeId)
    || candidateRanks.has(entry.rank)
    || candidateSlugs.has(entry.slug)
    || entry.contentPath !== `locales/${entry.localeId}.json`
    || entry.boundaryPath !== `boundaries/${entry.localeId}.geojson`
  ) {
    throw new Error(`Candidate manifest contains an unsafe or duplicate entry: ${entry?.localeId || 'unknown'}`)
  }
  manifestByLocaleId.set(entry.localeId, entry)
  candidateRanks.add(entry.rank)
  candidateSlugs.add(entry.slug)
}

if (
  candidateReport.schemaVersion !== 'citywiki-working-to-public-candidate-v2'
  || candidateReport.candidateReleaseId !== candidateManifest.releaseId
  || candidateReport.candidateManifestSha256 !== candidateManifestSha256
  || candidateReport.registryManifestSha256 !== currentManifestSha256
  || candidateReport.localeCount !== 100
  || candidateReport.artifactCount !== 200
  || !hashPattern.test(candidateReport.artifactAggregateSha256 || '')
  || candidateReport.safeguards?.publicationMutationPerformed !== false
  || candidateReport.safeguards?.mediaGovernancePreflightPassed !== true
  || !Array.isArray(candidateReport.artifacts)
  || candidateReport.artifacts.length !== 200
) {
  throw new Error('Candidate build report is incomplete, stale or unsafe')
}

const expectedArtifacts = new Map()
for (const entry of candidateManifest.locales) {
  expectedArtifacts.set(`releases/${candidateManifest.releaseId}/${entry.contentPath}`, {
    localeId: entry.localeId,
    kind: 'locale',
  })
  expectedArtifacts.set(`releases/${candidateManifest.releaseId}/${entry.boundaryPath}`, {
    localeId: entry.localeId,
    kind: 'boundary',
  })
}
const artifactByTargetPath = new Map()
for (const [index, row] of candidateReport.artifacts.entries()) {
  const expected = expectedArtifacts.get(row?.targetPath)
  if (
    !expected
    || artifactByTargetPath.has(row.targetPath)
    || row.kind !== expected.kind
    || row.localeId !== expected.localeId
    || !hashPattern.test(row.sha256 || '')
    || !Number.isSafeInteger(row.bytes)
    || row.bytes < 1
  ) {
    throw new Error(`Candidate artifact ${index + 1} is extra, duplicate, unsafe or identity-mismatched`)
  }
  artifactByTargetPath.set(row.targetPath, row)
}
if (
  artifactByTargetPath.size !== expectedArtifacts.size
  || [...expectedArtifacts.keys()].some((targetPath) => !artifactByTargetPath.has(targetPath))
) {
  throw new Error('Candidate artifact set is not the exact 100 locale + 100 boundary manifest set')
}
const artifacts = [...artifactByTargetPath.values()].sort((left, right) => left.targetPath.localeCompare(right.targetPath))
const artifactAggregateInput = artifacts.map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`).join('')
if (sha256(artifactAggregateInput) !== candidateReport.artifactAggregateSha256) {
  throw new Error('Candidate artifact aggregate mismatch')
}

if (
  approval.schemaVersion !== 'citywiki-public-candidate-independent-approval-v2'
  || approval.decision !== 'PASS'
  || approval.approvedForPublicManifestPromotion !== true
  || approval.publicationMutationPerformed !== false
) {
  throw new Error('Independent approval does not authorize exact manifest promotion')
}
for (const gate of [
  'candidateArtifactsExact',
  'readerProjectionPassed',
  'liveVisibleLinksPassed',
  'mediaGovernancePassed',
  'boundaryPackagesExact',
  'fullCandidateTestsPassed',
  'productionBuildPassed',
  'builtSiteVerificationPassed',
]) {
  if (approval.gates?.[gate] !== true) throw new Error(`Independent approval gate is not true: ${gate}`)
}
if (
  approval.candidateReleaseId !== candidateManifest.releaseId
  || approval.candidateManifestSha256 !== candidateManifestSha256
  || approval.candidateBuildReportSha256 !== candidateReportSha256
  || approval.artifactAggregateSha256 !== candidateReport.artifactAggregateSha256
  || approval.artifactCount !== 200
  || approval.liveLinkAuditSha256 !== liveLinkAuditSha256
  || approval.mediaDispositionReportSha256 !== mediaDispositionReportSha256
  || approval.readerDataSha256 !== readerDataSha256
  || approval.appSha256 !== appSha256
  || (approval.browserEvidenceSha256 ?? null) !== browserEvidenceSha256
) {
  throw new Error('Independent approval does not pin every exact candidate/evidence input')
}

assertRecent(liveLinkAudit.auditedAt, 'live-link audit auditedAt')
if (
  liveLinkAudit.schemaVersion !== 'citywiki-live-reader-link-audit-v2'
  || liveLinkAudit.fullCandidateAudit !== true
  || liveLinkAudit.manifestSha256 !== candidateManifestSha256
  || liveLinkAudit.candidateBuildReportSha256 !== candidateReportSha256
  || liveLinkAudit.candidateArtifactAggregateSha256 !== candidateReport.artifactAggregateSha256
  || liveLinkAudit.readerDataSha256 !== readerDataSha256
  || liveLinkAudit.appSha256 !== appSha256
  || liveLinkAudit.localeCount !== 100
  || liveLinkAudit.projectedLanguageCount !== 200
  || liveLinkAudit.scope !== 'all'
  || liveLinkAudit.liveProbePerformed !== true
  || liveLinkAudit.passed !== true
  || liveLinkAudit.failedUrlCount !== 0
  || !Array.isArray(liveLinkAudit.issues)
  || liveLinkAudit.issues.length !== 0
  || !Array.isArray(liveLinkAudit.localeArtifacts)
  || liveLinkAudit.localeArtifacts.length !== 100
) {
  throw new Error('Live-link audit is incomplete, stale, failed or not bound to the full candidate')
}
const expectedLocaleArtifacts = new Map(
  artifacts.filter((row) => row.kind === 'locale').map((row) => [row.targetPath, row]),
)
const liveLocaleArtifacts = new Map()
for (const [index, row] of liveLinkAudit.localeArtifacts.entries()) {
  const expected = expectedLocaleArtifacts.get(row?.targetPath)
  if (
    !expected
    || liveLocaleArtifacts.has(row.targetPath)
    || row.kind !== 'locale'
    || row.localeId !== expected.localeId
    || row.sha256 !== expected.sha256
    || row.bytes !== expected.bytes
  ) {
    throw new Error(`Live-link locale artifact ${index + 1} is extra, duplicate or not candidate-exact`)
  }
  liveLocaleArtifacts.set(row.targetPath, row)
}
if (liveLocaleArtifacts.size !== 100) throw new Error('Live-link audit does not cover exactly 100 candidate locales')
const liveLocaleAggregate = [...liveLocaleArtifacts.values()]
  .sort((left, right) => left.targetPath.localeCompare(right.targetPath))
  .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
  .join('')
if (sha256(liveLocaleAggregate) !== liveLinkAudit.localeArtifactAggregateSha256) {
  throw new Error('Live-link locale artifact aggregate mismatch')
}

if ((liveLinkAudit.browserEvidenceSha256 ?? null) !== browserEvidenceSha256) {
  throw new Error('Live-link audit browser-evidence pin does not match the supplied evidence')
}
if (browserEvidence) {
  const evidenceRows = validateBrowserEvidence({
    evidence: browserEvidence,
    manifestSha256: candidateManifestSha256,
  })
  if (
    liveLinkAudit.browserEvidenceManifestSha256 !== candidateManifestSha256
    || liveLinkAudit.browserEvidenceCheckedAt !== browserEvidence.checkedAt
    || liveLinkAudit.browserEvidenceExpiresAt !== browserEvidence.expiresAt
    || liveLinkAudit.browserEvidenceRowCount !== evidenceRows.size
  ) {
    throw new Error('Live-link audit browser evidence metadata is not exact')
  }
} else if (
  liveLinkAudit.browserEvidenceCheckedAt !== null
  || liveLinkAudit.browserEvidenceExpiresAt !== null
  || liveLinkAudit.browserEvidenceManifestSha256 !== null
  || liveLinkAudit.browserEvidenceRowCount !== 0
  || liveLinkAudit.browserEvidenceAppliedCount !== 0
) {
  throw new Error('Live-link audit claims browser recovery without a pinned evidence file')
}

if (
  mediaDispositionReport.schemaVersion !== 'citywiki-global-media-disposition-remediation-audit-v1'
  || mediaDispositionReport.passed !== true
  || mediaDispositionReport.severityCounts?.P0 !== 0
  || mediaDispositionReport.severityCounts?.P1 !== 0
  || mediaDispositionReport.severityCounts?.P2 !== 0
  || !Array.isArray(mediaDispositionReport.issues)
  || mediaDispositionReport.issues.length !== 0
  || mediaDispositionReport.counts?.localeCount !== 100
  || mediaDispositionReport.counts?.mediaLedgerCount !== 100
  || mediaDispositionReport.counts?.baselinePriorHeroCount !== 35
  || mediaDispositionReport.counts?.selectedHeroCount !== governedSelectedLocaleIds.length
  || mediaDispositionReport.counts?.nonHeroCount !== 95
  || mediaDispositionReport.counts?.nonHeroSelectionReviewCount !== 95
  || mediaDispositionReport.snapshotRecipe?.rowCount !== 200
  || !hashPattern.test(mediaDispositionReport.snapshotRecipe?.sha256 || '')
  || !Array.isArray(mediaDispositionReport.rows)
  || mediaDispositionReport.rows.length !== 100
) {
  throw new Error('Media-disposition report is incomplete or failed')
}
const mediaRowsByLocaleId = new Map()
for (const [index, row] of mediaDispositionReport.rows.entries()) {
  const entry = manifestByLocaleId.get(row?.localeId)
  if (
    !entry
    || mediaRowsByLocaleId.has(row.localeId)
    || row.rank !== entry.rank
    || !Number.isSafeInteger(row.selectedHeroCount)
    || row.selectedHeroCount < 0
    || row.selectedHeroCount > 1
    || typeof row.publicHeroPresent !== 'boolean'
    || row.publicHeroPresent !== (row.selectedHeroCount === 1)
    || typeof row.baselinePriorHero !== 'boolean'
    || row.selectionReviewPresent !== true
  ) {
    throw new Error(`Media-disposition row ${index + 1} is extra, duplicate or not manifest-exact`)
  }
  mediaRowsByLocaleId.set(row.localeId, row)
}
if (mediaRowsByLocaleId.size !== 100) throw new Error('Media-disposition report does not cover exactly 100 locales')
const selectedFromMediaRows = [...mediaRowsByLocaleId.values()]
  .filter((row) => row.selectedHeroCount === 1)
  .map((row) => row.localeId)
const baselineMediaRows = [...mediaRowsByLocaleId.values()].filter((row) => row.baselinePriorHero)
const withheldBaselineRows = baselineMediaRows.filter((row) => row.selectedHeroCount === 0)
if (
  stableStringSet(selectedFromMediaRows) !== stableStringSet(governedSelectedLocaleIds)
  || baselineMediaRows.length !== 35
  || withheldBaselineRows.length !== 30
) {
  throw new Error('Media-disposition rows do not preserve the exact governed five selected locales and 30 withheld baseline heroes')
}
const selectedLocaleIdRows = mediaDispositionReport.selectedLocaleIds
const expectedSelectedLocaleIdRows = mediaDispositionReport.expectedSelectedLocaleIds
const selectedLocaleIds = [...new Set(selectedLocaleIdRows || [])].sort()
const expectedSelectedLocaleIds = [...new Set(expectedSelectedLocaleIdRows || [])].sort()
if (
  !Array.isArray(selectedLocaleIdRows)
  || !Array.isArray(expectedSelectedLocaleIdRows)
  || selectedLocaleIdRows.length !== governedSelectedLocaleIds.length
  || expectedSelectedLocaleIdRows.length !== governedSelectedLocaleIds.length
  || selectedLocaleIds.length !== governedSelectedLocaleIds.length
  || expectedSelectedLocaleIds.length !== governedSelectedLocaleIds.length
  || stableStringSet(selectedLocaleIds) !== stableStringSet(governedSelectedLocaleIds)
  || stableStringSet(expectedSelectedLocaleIds) !== stableStringSet(governedSelectedLocaleIds)
) {
  throw new Error('Media-disposition report does not preserve the exact governed five selected locales')
}

const candidateReleaseRoot = path.join(candidateDataRoot, 'releases', candidateManifest.releaseId)
const publicReleaseRoot = path.join(publicReleasesRoot, candidateManifest.releaseId)
await assertCanonicalContained(candidateDataRoot, candidateReleaseRoot, 'candidate release root')
await assertSafeDirectory(candidateReleaseRoot, 'candidate release root')
await assertCanonicalContained(publicDataRoot, publicReleaseRoot, 'public release root')
await assertAbsent(publicReleaseRoot, 'immutable public release')
if (apply) await assertAbsent(receiptFile, 'promotion receipt')

const exactDirectoryNames = async (directory, expectedType, label) => {
  const rows = await readdir(directory, { withFileTypes: true })
  if (rows.some((row) => row.isSymbolicLink() || (expectedType === 'file' ? !row.isFile() : !row.isDirectory()))) {
    throw new Error(`${label}: contains a symlink or unsupported entry type`)
  }
  return rows.map((row) => row.name).sort()
}
const expectedLocaleNames = candidateManifest.locales.map((entry) => `${entry.localeId}.json`).sort()
const expectedBoundaryNames = candidateManifest.locales.map((entry) => `${entry.localeId}.geojson`).sort()
const verifyArtifactTree = async (releaseRoot, label) => {
  await assertSafeDirectory(releaseRoot, label)
  const topLevel = await exactDirectoryNames(releaseRoot, 'directory', label)
  if (JSON.stringify(topLevel) !== JSON.stringify(['boundaries', 'locales'])) {
    throw new Error(`${label}: top-level inventory must be exactly boundaries/locales`)
  }
  const localeRoot = path.join(releaseRoot, 'locales')
  const boundaryRoot = path.join(releaseRoot, 'boundaries')
  await assertSafeDirectory(localeRoot, `${label} locales`)
  await assertSafeDirectory(boundaryRoot, `${label} boundaries`)
  const [localeNames, boundaryNames] = await Promise.all([
    exactDirectoryNames(localeRoot, 'file', `${label} locales`),
    exactDirectoryNames(boundaryRoot, 'file', `${label} boundaries`),
  ])
  if (JSON.stringify(localeNames) !== JSON.stringify(expectedLocaleNames)) {
    throw new Error(`${label}: locale inventory is not exact`)
  }
  if (JSON.stringify(boundaryNames) !== JSON.stringify(expectedBoundaryNames)) {
    throw new Error(`${label}: boundary inventory is not exact`)
  }
  const documents = new Map()
  for (const row of artifacts) {
    const prefix = `releases/${candidateManifest.releaseId}/`
    const relative = row.targetPath.slice(prefix.length)
    const file = path.join(releaseRoot, relative)
    await assertCanonicalContained(releaseRoot, file, `${label} ${relative}`)
    const bytes = await readRegularBytes(file, `${label} ${relative}`)
    if (bytes.length !== row.bytes || sha256(bytes) !== row.sha256) {
      throw new Error(`${label}: artifact hash/size mismatch: ${relative}`)
    }
    if (row.kind === 'locale') {
      const document = parseJson(bytes, `${label} ${relative}`)
      const entry = manifestByLocaleId.get(row.localeId)
      if (
        document.locale?.localeId !== row.localeId
        || document.locale?.rank !== entry.rank
        || document.locale?.slug !== entry.slug
      ) {
        throw new Error(`${label}: locale identity mismatch: ${relative}`)
      }
      documents.set(row.localeId, document)
    }
  }
  if (documents.size !== 100) throw new Error(`${label}: expected exactly 100 locale documents`)
  return documents
}

const candidateDocuments = await verifyArtifactTree(candidateReleaseRoot, 'candidate release')
const selectedFromCandidate = []
for (const entry of candidateManifest.locales) {
  const hasHero = Boolean(candidateDocuments.get(entry.localeId)?.media?.hero)
  const mediaRow = mediaRowsByLocaleId.get(entry.localeId)
  if (mediaRow.publicHeroPresent !== hasHero || mediaRow.selectedHeroCount !== (hasHero ? 1 : 0)) {
    throw new Error(`${entry.localeId}: candidate hero projection disagrees with the media-disposition report`)
  }
  if (hasHero) selectedFromCandidate.push(entry.localeId)
}
if (stableStringSet(selectedFromCandidate) !== stableStringSet(selectedLocaleIds)) {
  throw new Error('Candidate hero set does not match the exact governed five selected locales')
}

const validation = {
  candidateReleaseId: candidateManifest.releaseId,
  candidateManifestSha256,
  candidateBuildReportSha256: candidateReportSha256,
  artifactAggregateSha256: candidateReport.artifactAggregateSha256,
  artifactCount: artifacts.length,
  liveLinkAuditSha256,
  mediaDispositionReportSha256,
  browserEvidenceSha256,
  readerDataSha256,
  appSha256,
  approvalSha256,
  currentReleaseId: currentManifest.releaseId,
  currentManifestSha256,
  apply,
}
if (!apply) {
  console.log(JSON.stringify({ ...validation, validated: true, publicationMutationPerformed: false }, null, 2))
  process.exit(0)
}

await assertSafeDirectory(publicReleasesRoot, 'public releases root', { mustExist: false })
await mkdir(publicReleasesRoot, { recursive: true })
await assertSafeDirectory(publicReleasesRoot, 'public releases root')
let temporaryReleaseRoot = await mkdtemp(path.join(publicReleasesRoot, `.${candidateManifest.releaseId}-promotion-`))
try {
  await assertSafeDirectory(temporaryReleaseRoot, 'temporary public release')
  for (const row of artifacts) {
    const prefix = `releases/${candidateManifest.releaseId}/`
    const relative = row.targetPath.slice(prefix.length)
    const source = path.join(candidateReleaseRoot, relative)
    const target = path.join(temporaryReleaseRoot, relative)
    await assertCanonicalContained(candidateReleaseRoot, source, `apply source ${relative}`)
    await assertCanonicalContained(temporaryReleaseRoot, target, `apply target ${relative}`)
    await copyApprovedFile({
      source,
      target,
      expectedBytes: row.bytes,
      expectedSha256: row.sha256,
      label: `apply artifact ${relative}`,
    })
  }
  await verifyArtifactTree(temporaryReleaseRoot, 'temporary release')

  // Re-read all approved sources and evidence immediately before activation.
  await verifyArtifactTree(candidateReleaseRoot, 'final candidate release')
  for (const row of inputRows) await assertUnchanged(row.file, row.sha256, `final ${row.label}`)
  await assertAbsent(publicReleaseRoot, 'immutable public release')
  await rename(temporaryReleaseRoot, publicReleaseRoot)
  temporaryReleaseRoot = null

  // The renamed public release is independently rehashed in full. No manifest
  // byte is touched unless this exact 200-row verification succeeds.
  await verifyArtifactTree(publicReleaseRoot, 'public release before manifest swap')
  for (const row of inputRows) await assertUnchanged(row.file, row.sha256, `manifest-boundary ${row.label}`)
  assertRecent(liveLinkAudit.auditedAt, 'manifest-boundary live-link audit auditedAt')
  if (browserEvidence) {
    validateBrowserEvidence({ evidence: browserEvidence, manifestSha256: candidateManifestSha256 })
  }
  await writeAtomicUnique(publicManifestFile, inputByLabel.get('candidate manifest').bytes, 'public manifest')

  const receipt = {
    schemaVersion: 'citywiki-public-candidate-promotion-receipt-v2',
    ...validation,
    promotedManifestSha256: candidateManifestSha256,
    promotedReleaseRoot: publicReleaseRoot,
    publicationMutationPerformed: true,
    manifestWrittenLast: true,
    oldReleasePreserved: true,
  }
  await writeAtomicUnique(receiptFile, Buffer.from(`${JSON.stringify(receipt, null, 2)}\n`), 'promotion receipt')
  console.log(JSON.stringify(receipt, null, 2))
} finally {
  if (temporaryReleaseRoot) await rm(temporaryReleaseRoot, { recursive: true, force: true })
}
