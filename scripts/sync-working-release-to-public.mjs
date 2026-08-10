#!/usr/bin/env node

// This command deliberately stages an immutable public-data candidate. It never
// mutates the manifest or release currently served by the site. Promotion is a
// separate, hash-pinned step after the staged tree passes independent review.

import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readdir, rename, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertAbsent,
  assertCanonicalContained,
  assertDisjointTrees,
  assertSafeDirectory,
  readRegularBytes,
  writeAtomicUnique,
  writeExclusive,
} from './publication-file-safety.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const pathArgument = (name, fallback) => {
  const value = process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3)
  return path.resolve(projectRoot, value || fallback)
}
const textArgument = (name, fallback) =>
  process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || fallback

const workingRoot = pathArgument('working', 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const registryManifestFile = pathArgument('manifest', 'public/data/release-manifest.json')
const nextReleaseId = textArgument('release-id', 'citywiki-bangkok-top100-quality-max-v1-2026-08-10')
const generatedAt = textArgument('generated-at', '2026-08-10')
const stageDataRoot = pathArgument(
  'stage-data-root',
  path.relative(projectRoot, path.join(workingRoot, 'promotion/public-data')),
)
const reportFile = pathArgument(
  'report',
  path.relative(projectRoot, path.join(workingRoot, 'qa/public-release-candidate-build.json')),
)
const candidateManifestFile = path.join(stageDataRoot, 'release-manifest.json')
const candidateReleaseRoot = path.join(stageDataRoot, 'releases', nextReleaseId)
const candidateLocaleRoot = path.join(candidateReleaseRoot, 'locales')
const candidateBoundaryRoot = path.join(candidateReleaseRoot, 'boundaries')
const releaseIdPattern = /^citywiki-bangkok-top100-[a-z0-9-]+-20\d{2}-\d{2}-\d{2}$/
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const parseJson = (bytes, label) => {
  try {
    return JSON.parse(bytes)
  } catch (error) {
    throw new Error(`${label}: invalid JSON: ${error.message}`)
  }
}
const exactFileNames = async (directory, suffix, label) => {
  await assertSafeDirectory(directory, label)
  const entries = await readdir(directory, { withFileTypes: true })
  if (entries.some((entry) => entry.isSymbolicLink() || !entry.isFile() || !entry.name.endsWith(suffix))) {
    throw new Error(`${label}: inventory contains an extra, symlink or unsupported entry`)
  }
  return entries.map((entry) => entry.name).sort()
}

if (!releaseIdPattern.test(nextReleaseId)) throw new Error(`Invalid candidate release ID: ${nextReleaseId}`)
if (!/^20\d{2}-\d{2}-\d{2}$/.test(generatedAt)) throw new Error(`Invalid generated-at date: ${generatedAt}`)
await assertSafeDirectory(workingRoot, 'working root')
await assertCanonicalContained(workingRoot, stageDataRoot, 'candidate stage root')
await assertCanonicalContained(workingRoot, reportFile, 'candidate report')
await assertSafeDirectory(path.dirname(registryManifestFile), 'public registry data root')
await assertDisjointTrees(stageDataRoot, path.dirname(registryManifestFile), 'candidate/public data roots')
await assertSafeDirectory(stageDataRoot, 'candidate stage root', { mustExist: false })
await mkdir(stageDataRoot, { recursive: true })
await assertSafeDirectory(stageDataRoot, 'candidate stage root')
await assertCanonicalContained(stageDataRoot, candidateReleaseRoot, 'candidate release root')
await assertAbsent(candidateReleaseRoot, 'immutable candidate release')

const registryManifestBytes = await readRegularBytes(registryManifestFile, 'public registry manifest')
const registryManifest = parseJson(registryManifestBytes, 'public registry manifest')
if (!Array.isArray(registryManifest.locales) || registryManifest.locales.length !== 100) {
  throw new Error(`Expected exactly 100 registry locales, received ${registryManifest.locales?.length ?? 'none'}`)
}
const priorMediaInventoryFile = path.join(workingRoot, 'inputs/media-carryforward-35.json')
const priorMediaInventoryBytes = await readRegularBytes(priorMediaInventoryFile, 'prior public media inventory')
const priorMediaInventory = parseJson(priorMediaInventoryBytes, 'prior public media inventory')
if (!Array.isArray(priorMediaInventory.rows) || priorMediaInventory.rows.length !== 35) {
  throw new Error('Prior public media inventory must contain exactly 35 governed rows')
}
const priorHeroLocaleIds = new Set(priorMediaInventory.rows.map((row) => row.localeId))
if (priorHeroLocaleIds.size !== 35 || [...priorHeroLocaleIds].some((localeId) => !uuidPattern.test(localeId || ''))) {
  throw new Error('Prior public media inventory must contain 35 unique governed locale IDs')
}
const registryLocaleIds = new Set(registryManifest.locales.map((entry) => entry.localeId))
if ([...priorHeroLocaleIds].some((localeId) => !registryLocaleIds.has(localeId))) {
  throw new Error('Prior public media inventory contains a locale outside the 100-locale registry')
}

const expectedLocaleFiles = registryManifest.locales.map((entry) => `${entry.localeId}.json`).sort()
const expectedBoundaryFiles = registryManifest.locales.map((entry) => `${entry.localeId}.geojson`).sort()
const sourceLocaleFiles = await exactFileNames(path.join(workingRoot, 'locales'), '.json', 'working locale directory')
const sourceBoundaryFiles = await exactFileNames(
  path.join(workingRoot, 'boundaries'),
  '.geojson',
  'working boundary directory',
)
if (JSON.stringify(sourceLocaleFiles) !== JSON.stringify(expectedLocaleFiles)) {
  throw new Error('Working locale inventory does not exactly match the 100-locale registry')
}
if (JSON.stringify(sourceBoundaryFiles) !== JSON.stringify(expectedBoundaryFiles)) {
  throw new Error('Working boundary inventory does not exactly match the 100-locale registry')
}

const snapshots = []
const nextEntries = []
const localeIds = new Set()
const ranks = new Set()
const slugs = new Set()
let confirmedReusableHeroCount = 0
let governedSelectedHeroCount = 0
let completedSelectedHeroSelectionReviewCount = 0
let completedPriorHeroDispositionCount = 0
let completedNonHeroSelectionReviewCount = 0

for (const entry of registryManifest.locales) {
  if (!uuidPattern.test(entry.localeId || '')) throw new Error(`Invalid registry locale ID: ${entry.localeId}`)
  if (localeIds.has(entry.localeId)) throw new Error(`Duplicate registry locale ID: ${entry.localeId}`)
  if (ranks.has(entry.rank)) throw new Error(`Duplicate registry rank: ${entry.rank}`)
  if (slugs.has(entry.slug)) throw new Error(`Duplicate registry slug: ${entry.slug}`)
  localeIds.add(entry.localeId)
  ranks.add(entry.rank)
  slugs.add(entry.slug)
  if (!slugPattern.test(entry.slug || '')) throw new Error(`${entry.localeId}: invalid stable public slug`)
  if (entry.contentPath !== `locales/${entry.localeId}.json`) throw new Error(`${entry.localeId}: unsafe contentPath`)
  if (entry.boundaryPath !== `boundaries/${entry.localeId}.geojson`) throw new Error(`${entry.localeId}: unsafe boundaryPath`)

  const localeSource = path.join(workingRoot, 'locales', `${entry.localeId}.json`)
  const boundarySource = path.join(workingRoot, 'boundaries', `${entry.localeId}.geojson`)
  const mediaLedgerSource = path.join(workingRoot, 'research', entry.localeId, 'media-ledger.json')
  const localeTarget = path.join(candidateReleaseRoot, entry.contentPath)
  const boundaryTarget = path.join(candidateReleaseRoot, entry.boundaryPath)
  await assertCanonicalContained(workingRoot, localeSource, `${entry.localeId}: working locale`)
  await assertCanonicalContained(workingRoot, boundarySource, `${entry.localeId}: working boundary`)
  await assertCanonicalContained(workingRoot, mediaLedgerSource, `${entry.localeId}: media ledger`)
  await assertCanonicalContained(stageDataRoot, localeTarget, `${entry.localeId}: locale target`)
  await assertCanonicalContained(stageDataRoot, boundaryTarget, `${entry.localeId}: boundary target`)

  const [localeBytes, boundaryBytes, mediaLedgerBytes] = await Promise.all([
    readRegularBytes(localeSource, `${entry.localeId}: working locale`),
    readRegularBytes(boundarySource, `${entry.localeId}: working boundary`),
    readRegularBytes(mediaLedgerSource, `${entry.localeId}: media ledger`),
  ])
  const document = parseJson(localeBytes, `${entry.localeId}: working locale`)
  const boundary = parseJson(boundaryBytes, `${entry.localeId}: working boundary`)
  const mediaLedger = parseJson(mediaLedgerBytes, `${entry.localeId}: media ledger`)
  if (document.locale?.localeId !== entry.localeId || boundary.id !== entry.localeId || boundary.properties?.locale_id !== entry.localeId) {
    throw new Error(`${entry.localeId}: source locale/boundary join mismatch`)
  }
  if (document.locale?.rank !== entry.rank || boundary.properties?.rank !== entry.rank) {
    throw new Error(`${entry.localeId}: working locale/boundary rank does not match the public registry`)
  }
  if (document.status?.publicationAuthorized !== false || document.status?.indexPolicy !== 'noindex' || document.status?.activationStatus !== 'not_active') {
    throw new Error(`${entry.localeId}: fail-closed publication safeguards changed`)
  }
  if (document.status?.sourcePublicReady !== false || document.status?.promotionRequired !== true) {
    throw new Error(`${entry.localeId}: source readiness or promotion safeguard changed`)
  }
  if (document.status?.outputType !== entry.outputType || document.status?.rendererVariant !== entry.rendererVariant) {
    throw new Error(`${entry.localeId}: output type or renderer variant drifted from the registry`)
  }
  if (document.body?.kind !== entry.outputType) throw new Error(`${entry.localeId}: body kind drifted from output type`)
  if (!document.locale?.name?.th?.trim() || !document.locale?.name?.en?.trim()) {
    throw new Error(`${entry.localeId}: bilingual editorial display title is incomplete`)
  }
  const languages = [...new Set(document.locale.availableLanguages || [])].sort()
  if (JSON.stringify(languages) !== JSON.stringify(['en', 'th'])) {
    throw new Error(`${entry.localeId}: candidate requires exact Thai and English reader availability`)
  }

  const selectedAssets = (mediaLedger.mediaAssets || [])
    .filter((asset) => asset.status === 'selected_hero_internal')
  const publicHero = document.media?.hero || null
  if (selectedAssets.length > 1) throw new Error(`${entry.localeId}: multiple selected media-ledger heroes`)
  if (publicHero && selectedAssets.length !== 1) {
    throw new Error(`${entry.localeId}: public hero lacks exactly one governed selected media asset`)
  }
  if (!publicHero && selectedAssets.length !== 0) {
    throw new Error(`${entry.localeId}: selected media asset is not projected by the locale`)
  }
  if (publicHero) {
    if (!priorHeroLocaleIds.has(entry.localeId)) {
      throw new Error(`${entry.localeId}: selected hero is outside the governed prior-hero inventory`)
    }
    if (document.status.outputType !== 'source_limited_planning_draft') {
      throw new Error(`${entry.localeId}: unresolved output cannot project a hero`)
    }
    const review = mediaLedger.selectionReview
    if (
      !review
      || review.publicProjectionIncludesMedia !== true
      || !String(review.heroStatus || '').trim()
      || !String(review.note || '').trim()
    ) {
      throw new Error(`${entry.localeId}: selected hero lacks a complete media selection review`)
    }
    completedSelectedHeroSelectionReviewCount += 1
    const selected = selectedAssets[0]
    const expectedHero = {
      url: selected.directImageUrl,
      sourceUrl: selected.sourcePageUrl,
      credit: selected.requiredAttributionText,
      licenseUrl: selected.licenseUrl,
      usageRightsStatus: selected.usageRightsStatus,
    }
    for (const [field, expected] of Object.entries(expectedHero)) {
      if (publicHero[field] !== expected) {
        throw new Error(`${entry.localeId}: public hero ${field} does not match the governed selected asset`)
      }
    }
    if (publicHero.alt?.th && publicHero.alt.th !== selected.altText) {
      throw new Error(`${entry.localeId}: public Thai hero alt does not match the reviewed selected asset`)
    }
    if (publicHero.caption?.th && publicHero.caption.th !== selected.caption) {
      throw new Error(`${entry.localeId}: public Thai hero caption does not match the reviewed selected asset`)
    }
    governedSelectedHeroCount += 1
  } else {
    const review = mediaLedger.selectionReview
    if (!review || review.publicProjectionIncludesMedia !== false || !String(review.note || '').trim()) {
      throw new Error(`${entry.localeId}: non-hero media ledger lacks a complete selectionReview`)
    }
    completedNonHeroSelectionReviewCount += 1
    if (priorHeroLocaleIds.has(entry.localeId)) {
      if (
        review.priorHeroDisposition !== 'withheld_after_revalidation' ||
        !Array.isArray(review.failedGates) ||
        review.failedGates.length === 0
      ) {
        throw new Error(`${entry.localeId}: prior public hero lacks evidence-backed revalidation disposition`)
      }
      completedPriorHeroDispositionCount += 1
    }
  }

  const projected = structuredClone(document)
  projected.releaseId = nextReleaseId
  projected.locale.rank = entry.rank
  // Preserve the existing public slug as the compatibility URL. The reviewed
  // working slug remains pinned in the build report when it differs.
  projected.locale.slug = entry.slug
  const projectedBoundary = structuredClone(boundary)
  // Keep Locale Insight's source label and geometry untouched, while aligning
  // the reader-facing boundary label with the reviewed candidate title.
  projectedBoundary.properties.rank = entry.rank
  projectedBoundary.properties.citywiki_display_name_th = projected.locale.name.th
  const projectedBoundaryBytes = Buffer.from(`${JSON.stringify(projectedBoundary, null, 2)}\n`)
  if (!projected.boundary || typeof projected.boundary.geometrySha256 !== 'string') {
    throw new Error(`${entry.localeId}: locale is missing its packaged boundary checksum`)
  }
  projected.boundary.geometrySha256 = sha256(projectedBoundaryBytes)
  const projectedBytes = Buffer.from(`${JSON.stringify(projected, null, 2)}\n`)
  if (projected.media?.hero) confirmedReusableHeroCount += 1

  snapshots.push({
    localeId: entry.localeId,
    localeSource,
    boundarySource,
    mediaLedgerSource,
    localeTarget,
    boundaryTarget,
    localeBytes,
    boundaryBytes,
    mediaLedgerBytes,
    projectedBytes,
    projectedBoundaryBytes,
    workingSlug: document.locale.slug,
    publicSlug: entry.slug,
  })
  nextEntries.push({
    ...entry,
    slug: entry.slug,
    displayTitle: projected.locale.name,
    availableLanguages: ['th', 'en'],
  })
}

const candidateManifest = {
  ...registryManifest,
  releaseId: nextReleaseId,
  generatedAt,
  confirmedReusableHeroCount,
  locales: nextEntries,
}
const candidateManifestBytes = Buffer.from(`${JSON.stringify(candidateManifest, null, 2)}\n`)
const candidateReleasesRoot = path.join(stageDataRoot, 'releases')
await assertCanonicalContained(stageDataRoot, candidateManifestFile, 'candidate manifest')
await assertCanonicalContained(stageDataRoot, candidateReleasesRoot, 'candidate releases root')
if (path.resolve(reportFile) === path.resolve(candidateManifestFile)) {
  throw new Error('Candidate report must not overwrite the candidate manifest')
}
await assertSafeDirectory(candidateReleasesRoot, 'candidate releases root', { mustExist: false })
await mkdir(candidateReleasesRoot, { recursive: true })
await assertSafeDirectory(candidateReleasesRoot, 'candidate releases root')

const verifyStagedRelease = async (releaseRoot, artifactRows, label) => {
  await assertSafeDirectory(releaseRoot, label)
  const topLevel = await readdir(releaseRoot, { withFileTypes: true })
  if (
    topLevel.some((entry) => entry.isSymbolicLink() || !entry.isDirectory())
    || JSON.stringify(topLevel.map((entry) => entry.name).sort()) !== JSON.stringify(['boundaries', 'locales'])
  ) {
    throw new Error(`${label}: top-level inventory must be exactly boundaries/locales`)
  }
  const localeRoot = path.join(releaseRoot, 'locales')
  const boundaryRoot = path.join(releaseRoot, 'boundaries')
  const [localeFiles, boundaryFiles] = await Promise.all([
    exactFileNames(localeRoot, '.json', `${label} locales`),
    exactFileNames(boundaryRoot, '.geojson', `${label} boundaries`),
  ])
  if (JSON.stringify(localeFiles) !== JSON.stringify(expectedLocaleFiles)) {
    throw new Error(`${label}: locale inventory is not exactly 100 files`)
  }
  if (JSON.stringify(boundaryFiles) !== JSON.stringify(expectedBoundaryFiles)) {
    throw new Error(`${label}: boundary inventory is not exactly 100 files`)
  }
  for (const row of artifactRows) {
    const prefix = `releases/${nextReleaseId}/`
    const relative = row.targetPath.slice(prefix.length)
    const file = path.join(releaseRoot, relative)
    await assertCanonicalContained(releaseRoot, file, `${label} ${relative}`)
    const bytes = await readRegularBytes(file, `${label} ${relative}`)
    if (bytes.length !== row.bytes || sha256(bytes) !== row.sha256) {
      throw new Error(`${label}: staged artifact hash/size mismatch: ${relative}`)
    }
  }
}

const assertSourceSnapshotsUnchanged = async (label) => {
  for (const snapshot of snapshots) {
    const [currentLocale, currentBoundary, currentMediaLedger] = await Promise.all([
      readRegularBytes(snapshot.localeSource, `${snapshot.localeId}: ${label} working locale`),
      readRegularBytes(snapshot.boundarySource, `${snapshot.localeId}: ${label} working boundary`),
      readRegularBytes(snapshot.mediaLedgerSource, `${snapshot.localeId}: ${label} media ledger`),
    ])
    if (
      currentLocale.length !== snapshot.localeBytes.length
      || sha256(currentLocale) !== sha256(snapshot.localeBytes)
      || currentBoundary.length !== snapshot.boundaryBytes.length
      || sha256(currentBoundary) !== sha256(snapshot.boundaryBytes)
      || currentMediaLedger.length !== snapshot.mediaLedgerBytes.length
      || sha256(currentMediaLedger) !== sha256(snapshot.mediaLedgerBytes)
    ) {
      throw new Error(`${snapshot.localeId}: working source drifted during candidate staging`)
    }
  }
  const [currentRegistryManifestBytes, currentPriorMediaInventoryBytes] = await Promise.all([
    readRegularBytes(registryManifestFile, `${label} public registry manifest`),
    readRegularBytes(priorMediaInventoryFile, `${label} prior public media inventory`),
  ])
  if (
    sha256(currentRegistryManifestBytes) !== sha256(registryManifestBytes)
    || sha256(currentPriorMediaInventoryBytes) !== sha256(priorMediaInventoryBytes)
  ) {
    throw new Error('Registry manifest or prior media inventory drifted during candidate staging')
  }
}

let temporaryReleaseRoot = await mkdtemp(path.join(candidateReleasesRoot, `.${nextReleaseId}-stage-`))
try {
  const temporaryLocaleRoot = path.join(temporaryReleaseRoot, 'locales')
  const temporaryBoundaryRoot = path.join(temporaryReleaseRoot, 'boundaries')
  await mkdir(temporaryLocaleRoot)
  await mkdir(temporaryBoundaryRoot)
  const artifactRows = []
  for (const snapshot of snapshots) {
    for (const [kind, relative, bytes] of [
      ['locale', `locales/${snapshot.localeId}.json`, snapshot.projectedBytes],
      ['boundary', `boundaries/${snapshot.localeId}.geojson`, snapshot.projectedBoundaryBytes],
    ]) {
      const target = path.join(temporaryReleaseRoot, relative)
      await assertCanonicalContained(temporaryReleaseRoot, target, `${snapshot.localeId}: temporary ${kind}`)
      await writeExclusive(target, bytes, `${snapshot.localeId}: temporary ${kind}`)
      const writtenBytes = await readRegularBytes(target, `${snapshot.localeId}: staged ${kind}`)
      if (writtenBytes.length !== bytes.length || sha256(writtenBytes) !== sha256(bytes)) {
        throw new Error(`${snapshot.localeId}: staged ${kind} hash/size mismatch`)
      }
      artifactRows.push({
        localeId: snapshot.localeId,
        kind,
        targetPath: `releases/${nextReleaseId}/${relative}`,
        bytes: writtenBytes.length,
        sha256: sha256(writtenBytes),
      })
    }
  }
  artifactRows.sort((left, right) => left.targetPath.localeCompare(right.targetPath))
  if (
    artifactRows.length !== 200
    || artifactRows.filter((row) => row.kind === 'locale').length !== 100
    || artifactRows.filter((row) => row.kind === 'boundary').length !== 100
  ) {
    throw new Error('Candidate artifact set must be exactly 100 locales + 100 boundaries')
  }
  await verifyStagedRelease(temporaryReleaseRoot, artifactRows, 'temporary candidate release')

  await assertSourceSnapshotsUnchanged('pre-commit')

  await assertAbsent(candidateReleaseRoot, 'immutable candidate release')
  await rename(temporaryReleaseRoot, candidateReleaseRoot)
  temporaryReleaseRoot = null
  await verifyStagedRelease(candidateReleaseRoot, artifactRows, 'immutable candidate release')
  await assertSourceSnapshotsUnchanged('manifest-boundary')

  const aggregateInput = artifactRows
    .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
    .join('')
  const report = {
    schemaVersion: 'citywiki-working-to-public-candidate-v2',
    sourceReleaseId: snapshots.length ? parseJson(snapshots[0].localeBytes, 'first working locale').releaseId : null,
    candidateReleaseId: nextReleaseId,
    workingRoot,
    stageDataRoot,
    candidateManifestFile,
    localeCount: nextEntries.length,
    artifactCount: artifactRows.length,
    confirmedReusableHeroCount,
    governedSelectedHeroCount,
    completedSelectedHeroSelectionReviewCount,
    completedPriorHeroDispositionCount,
    completedNonHeroSelectionReviewCount,
    stablePublicSlugCount: snapshots.filter((row) => row.workingSlug === row.publicSlug).length,
    compatibilitySlugOverrides: snapshots
      .filter((row) => row.workingSlug !== row.publicSlug)
      .map((row) => ({ localeId: row.localeId, workingSlug: row.workingSlug, publicSlug: row.publicSlug })),
    registryManifestSha256: sha256(registryManifestBytes),
    priorMediaInventorySha256: sha256(priorMediaInventoryBytes),
    candidateManifestSha256: sha256(candidateManifestBytes),
    artifactAggregateSha256: sha256(aggregateInput),
    safeguards: {
      publicationMutationPerformed: false,
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      activationStatus: 'not_active',
      sourcePublicReady: false,
      promotionRequired: true,
      independentReviewRequired: true,
      mediaGovernancePreflightPassed:
        governedSelectedHeroCount === confirmedReusableHeroCount
        && completedSelectedHeroSelectionReviewCount === confirmedReusableHeroCount
        && completedNonHeroSelectionReviewCount === 100 - confirmedReusableHeroCount
        && completedPriorHeroDispositionCount === 35 - confirmedReusableHeroCount,
    },
    artifacts: artifactRows,
  }
  const reportBytes = Buffer.from(`${JSON.stringify(report, null, 2)}\n`)

  // The staged release is fully verified and immutable before its manifest is
  // replaced. The report is written only after that manifest-last boundary.
  await writeAtomicUnique(candidateManifestFile, candidateManifestBytes, 'candidate manifest')
  await writeAtomicUnique(reportFile, reportBytes, 'candidate build report')

  console.log(JSON.stringify({
    reportFile,
    candidateManifestFile,
    candidateReleaseId: nextReleaseId,
    localeCount: report.localeCount,
    artifactCount: report.artifactCount,
    confirmedReusableHeroCount,
    candidateManifestSha256: report.candidateManifestSha256,
    artifactAggregateSha256: report.artifactAggregateSha256,
    publicationMutationPerformed: false,
  }, null, 2))
} finally {
  if (temporaryReleaseRoot) await rm(temporaryReleaseRoot, { recursive: true, force: true })
}
