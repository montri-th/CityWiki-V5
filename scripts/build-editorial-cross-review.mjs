#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { lstat, readFile, readdir, realpath, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const canonicalRelease = 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const valueFor = (prefix) => process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length)
const release = valueFor('--release=') || canonicalRelease
const releaseRoot = path.resolve(projectRoot, release)
const inputPaths = process.argv
  .filter((arg) => arg.startsWith('--input='))
  .map((arg) => path.resolve(projectRoot, arg.slice('--input='.length)))
const outputPath = path.resolve(
  projectRoot,
  valueFor('--output=') || path.join(release, 'qa', 'editorial-cross-review.json'),
)
const requirePass = process.argv.includes('--require-pass')

if (!inputPaths.length) throw new Error('At least one --input=<review artifact> is required')

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const loadJsonWithBytes = async (file) => {
  const bytes = await readFile(file)
  return { bytes, value: JSON.parse(bytes.toString('utf8')) }
}
const portablePath = (file) => {
  return path.relative(projectRoot, file)
}

if (requirePass) {
  const qaRoot = path.join(releaseRoot, 'qa')
  const qaRealRoot = await realpath(qaRoot)
  const inputRealPaths = new Set()
  const inputFileIdentities = new Set()
  for (const file of inputPaths) {
    const info = await lstat(file)
    if (!info.isFile() || info.isSymbolicLink()) throw new Error(`${file}: final review input must be an ordinary file`)
    const inputRealPath = await realpath(file)
    const relative = path.relative(qaRealRoot, inputRealPath)
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`${file}: final review input must stay inside release qa`)
    const identity = `${info.dev}:${info.ino}`
    if (inputRealPaths.has(inputRealPath) || inputFileIdentities.has(identity)) {
      throw new Error(`${file}: final review inputs must be distinct ordinary files`)
    }
    inputRealPaths.add(inputRealPath)
    inputFileIdentities.add(identity)
  }
  const outputParent = await realpath(path.dirname(outputPath))
  if (outputParent !== qaRealRoot) throw new Error(`${outputPath}: final review output must be directly inside release qa`)
  const canonicalOutputPath = path.join(outputParent, path.basename(outputPath))
  if (inputRealPaths.has(canonicalOutputPath)) {
    throw new Error(`${outputPath}: final review output must not overwrite an input artifact`)
  }
  try {
    const outputInfo = await lstat(outputPath)
    if (outputInfo.isSymbolicLink() || !outputInfo.isFile()) throw new Error(`${outputPath}: final review output must be an ordinary file`)
    const outputRealPath = await realpath(outputPath)
    const outputIdentity = `${outputInfo.dev}:${outputInfo.ino}`
    if (inputRealPaths.has(outputRealPath) || inputFileIdentities.has(outputIdentity)) {
      throw new Error(`${outputPath}: final review output must not overwrite an input artifact`)
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

const contract = JSON.parse(
  await readFile(path.join(releaseRoot, 'contracts', 'editorial-cross-review-contract-v1.json'), 'utf8'),
)
const workUnits = JSON.parse(
  await readFile(path.join(releaseRoot, 'inputs', 'research-work-units.json'), 'utf8'),
)
const expectedPrimaryDrafterByLocaleId = new Map()
const expectedLocaleIdsRaw = []
for (const unit of workUnits.workUnits || []) {
  const primaryDrafter = `citywiki_${String(unit.unitId).toLowerCase()}_production_pipeline`
  for (const locale of unit.locales || []) {
    expectedLocaleIdsRaw.push(locale.localeId)
    expectedPrimaryDrafterByLocaleId.set(locale.localeId, primaryDrafter)
  }
}
const expectedLocaleIds = [...new Set(expectedLocaleIdsRaw)].sort()
if (expectedLocaleIdsRaw.length !== 100 || expectedLocaleIds.length !== 100) {
  throw new Error(`research work units must define exactly 100 unique locales, got ${expectedLocaleIdsRaw.length}/${expectedLocaleIds.length}`)
}
const localeNames = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .sort()
const localeRows = []
for (const name of localeNames) {
  const file = path.join(releaseRoot, 'locales', name)
  const bytes = await readFile(file)
  const page = JSON.parse(bytes.toString('utf8'))
  localeRows.push({
    localeId: name.replace(/\.json$/u, ''),
    outputType: page.status?.outputType || null,
    projectionSha256: sha256(bytes),
  })
}
const actualLocaleIds = localeRows.map((row) => row.localeId).sort()
if (JSON.stringify(actualLocaleIds) !== JSON.stringify(expectedLocaleIds)) {
  throw new Error('current locale inventory does not exactly match the 100 research work-unit locales')
}
const localeById = new Map(localeRows.map((row) => [row.localeId, row]))

const sourceArtifacts = []
const selectedByLocaleId = new Map()
for (let index = 0; index < inputPaths.length; index += 1) {
  const file = inputPaths[index]
  const { bytes, value } = await loadJsonWithBytes(file)
  const rows = Array.isArray(value.rows) ? value.rows : value.reviews
  if (!Array.isArray(rows)) throw new Error(`${file}: expected rows or reviews array`)
  const source = {
    order: index + 1,
    path: portablePath(file),
    sha256: sha256(bytes),
    bytes: bytes.length,
    rowCount: rows.length,
    reviewer: value.reviewer || null,
    batch: value.batch || null,
  }
  sourceArtifacts.push(source)
  const seenLocaleIds = new Set()
  for (const row of rows) {
    if (!row?.localeId) throw new Error(`${file}: review row is missing localeId`)
    if (!localeById.has(row.localeId)) throw new Error(`${file}: unknown localeId ${row.localeId}`)
    if (seenLocaleIds.has(row.localeId)) throw new Error(`${file}: duplicate localeId ${row.localeId}`)
    seenLocaleIds.add(row.localeId)
    selectedByLocaleId.set(row.localeId, { row, sourceOrder: source.order })
  }
}

const missingLocaleIds = localeRows
  .map((row) => row.localeId)
  .filter((localeId) => !selectedByLocaleId.has(localeId))
if (missingLocaleIds.length) {
  throw new Error(`Missing current editorial review rows: ${missingLocaleIds.join(', ')}`)
}

const reviews = []
for (const locale of localeRows) {
  const selected = selectedByLocaleId.get(locale.localeId)
  const row = selected.row
  if (row.reviewedProjectionSha256 !== locale.projectionSha256) {
    throw new Error(`${locale.localeId}: stale review projection SHA ${row.reviewedProjectionSha256 || 'missing'} != ${locale.projectionSha256}`)
  }
  if (row.outputType !== locale.outputType) {
    throw new Error(`${locale.localeId}: review outputType ${row.outputType || 'missing'} != ${locale.outputType || 'missing'}`)
  }
  if (!row.primaryDrafter?.trim() || !row.independentReviewer?.trim()) {
    throw new Error(`${locale.localeId}: reviewer identities are required`)
  }
  const expectedPrimaryDrafter = expectedPrimaryDrafterByLocaleId.get(locale.localeId)
  if (!expectedPrimaryDrafter || row.primaryDrafter !== expectedPrimaryDrafter) {
    throw new Error(`${locale.localeId}: primary drafter ${row.primaryDrafter || 'missing'} != ${expectedPrimaryDrafter || 'unmapped'}`)
  }
  if (row.primaryDrafter.trim().toLowerCase() === row.independentReviewer.trim().toLowerCase()) {
    throw new Error(`${locale.localeId}: reviewer is not independent`)
  }
  if (row.reviewMethod !== 'independent_ai_editorial_review') {
    throw new Error(`${locale.localeId}: invalid review method`)
  }
  if (row.publicationAuthorized !== false || row.humanSignoffGranted !== false) {
    throw new Error(`${locale.localeId}: fail-closed safety constants changed`)
  }
  if (requirePass && row.verdict !== 'pass') {
    throw new Error(`${locale.localeId}: final review verdict is ${row.verdict || 'missing'}`)
  }
  if (!Array.isArray(row.nonCompensableFailures)) {
    throw new Error(`${locale.localeId}: nonCompensableFailures must be an array`)
  }
  if (requirePass && row.nonCompensableFailures.length) {
    throw new Error(`${locale.localeId}: final review retains a non-compensable failure`)
  }
  reviews.push(structuredClone(row))
}

reviews.sort((left, right) => left.localeId.localeCompare(right.localeId))
const reviewedDates = reviews.map((row) => row.reviewedAt).filter(Boolean).sort()
const sourceIndex = sourceArtifacts.map(({ path: sourcePath, sha256: digest, bytes, rowCount, order }) => ({
  order,
  path: sourcePath,
  sha256: digest,
  bytes,
  rowCount,
}))
const sourceIndexBytes = Buffer.from(`${sourceIndex.map((row) => `${row.order}\t${row.path}\t${row.sha256}\t${row.bytes}\t${row.rowCount}`).join('\n')}\n`)
const artifact = {
  schemaVersion: 'citywiki-editorial-cross-review-v1',
  releaseId: contract.releaseId,
  generatedAt: reviewedDates.at(-1) || null,
  publicationAuthorized: false,
  humanSignoffGranted: false,
  reviewContract: '../contracts/editorial-cross-review-contract-v1.json',
  reviewSources: sourceArtifacts.map((row) => `${row.path}#sha256=${row.sha256}`),
  sourceArtifacts,
  inputIndexSha256: sha256(sourceIndexBytes),
  selectedSourceOrderByLocaleId: Object.fromEntries(
    [...selectedByLocaleId.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([localeId, selected]) => [localeId, selected.sourceOrder]),
  ),
  reviews,
}
await writeFile(outputPath, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8')
const outputBytes = await readFile(outputPath)
console.log(JSON.stringify({
  outputPath,
  sha256: sha256(outputBytes),
  bytes: outputBytes.length,
  reviewCount: reviews.length,
  inputCount: sourceArtifacts.length,
  inputIndexSha256: artifact.inputIndexSha256,
  requirePass,
}))
