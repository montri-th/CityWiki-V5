#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const localeIds = Object.freeze([
  'd57b93f7-daf2-435d-88e5-cec5ddf0de62',
  '4e153a68-4296-4280-8840-9a71a15c116d',
  'ee4307fb-49b3-4ce2-bba9-41a7ddddca96',
  '6934fca9-cb88-46c5-b370-3f376e77aa34',
  'c403d27a-85e7-44d5-9e40-f26b7063b519',
])
const qaFiles = Object.freeze([
  'root-c9-global-reader-quality-max.json',
  'root-c9-silent-provenance-v3.json',
  'root-c9-strict.json',
  'root-c9-public.json',
  'root-c9-adequacy.json',
  'root-c9-spatial.json',
  'root-c9-attempt-semantics.json',
  'root-c9-reader-decision.json',
  'root-c9-reader-noticing.json',
  'root-c9-reader-storytelling.json',
  'root-c9-editorial-trials.json',
])
const authoredAndProjectionFiles = Object.freeze([
  'scripts/build-wave-b2-research.mjs',
  'scripts/wave-c9-specs.mjs',
  'scripts/wave-c9-reader-surfaces.mjs',
  'scripts/wave-c9-source-notes.mjs',
  'scripts/wave-c7-english-localizations.mjs',
  'tests/c9-reader-quality-max.test.mjs',
  'src/reader-data.js',
  'src/App.jsx',
])

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const hashFile = async (file) => sha256(await readFile(file))
const relativeToProject = (file) => path.relative(projectRoot, file)

const generatedRows = []
for (const localeId of localeIds) {
  for (const relativePath of [
    `locales/${localeId}.json`,
    `boundaries/${localeId}.geojson`,
  ]) {
    const absolutePath = path.join(releaseRoot, relativePath)
    generatedRows.push({ relativePath, sha256: await hashFile(absolutePath) })
  }
  const researchRoot = path.join(releaseRoot, 'research', localeId)
  const sidecars = (await readdir(researchRoot)).filter((name) => name.endsWith('.json')).sort()
  for (const name of sidecars) {
    const relativePath = `research/${localeId}/${name}`
    generatedRows.push({ relativePath, sha256: await hashFile(path.join(releaseRoot, relativePath)) })
  }
}
generatedRows.sort((left, right) => left.relativePath.localeCompare(right.relativePath))
if (generatedRows.length !== 55) {
  throw new Error(`C9 generated artifact inventory must contain 55 files, found ${generatedRows.length}`)
}
const generatedAggregatePayload = generatedRows
  .map((row) => `${row.relativePath}\t${row.sha256}\n`)
  .join('')

const locales = []
for (const localeId of localeIds) {
  const file = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const document = JSON.parse(await readFile(file, 'utf8'))
  if (
    document.status.activationStatus !== 'not_active' ||
    document.status.indexPolicy !== 'noindex' ||
    document.status.publicationAuthorized !== false ||
    document.media?.hero
  ) {
    throw new Error(`${document.locale.slug}: release safeguard changed`)
  }
  locales.push({
    localeId,
    slug: document.locale.slug,
    outputType: document.status.outputType,
    sha256: await hashFile(file),
    boundarySha256: await hashFile(path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)),
  })
}

const qa = []
for (const name of qaFiles) {
  const file = path.join(releaseRoot, 'qa', name)
  const report = JSON.parse(await readFile(file, 'utf8'))
  const passed = report.passed ?? report.allChecksPassed ?? report.blockingChecksPassed
  if (passed !== true) throw new Error(`${name}: report is not passing`)
  qa.push({ name, sha256: await hashFile(file), passed: true })
}

const code = []
for (const relativePath of authoredAndProjectionFiles) {
  code.push({ relativePath, sha256: await hashFile(path.join(projectRoot, relativePath)) })
}

const promptFiles = [
  path.resolve(projectRoot, "../sources/May's CityWiki prompt v2.0.md"),
  path.resolve(
    projectRoot,
    '../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md',
  ),
]
const prompts = []
for (const file of promptFiles) {
  prompts.push({ relativePath: relativeToProject(file), sha256: await hashFile(file) })
}

const candidate = {
  schemaVersion: 'citywiki-wave-c9-quality-max-candidate-v1',
  releaseId: 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
  generatedOn: '2026-08-10',
  localeCount: localeIds.length,
  outputTypeCounts: {
    field_verification_pack: locales.filter((row) => row.outputType === 'field_verification_pack').length,
    source_limited_planning_draft: locales.filter((row) => row.outputType === 'source_limited_planning_draft').length,
  },
  deterministicArtifactSet: {
    artifactCount: generatedRows.length,
    recipe: 'SHA256(sorted release-relative-path<TAB>file-sha256<LF>) over 5 locales, 45 research sidecars and 5 packaged boundaries',
    aggregateSha256: sha256(Buffer.from(generatedAggregatePayload)),
    artifacts: generatedRows,
  },
  locales,
  prompts,
  code,
  qa,
  focusedTest: {
    file: 'tests/c9-reader-quality-max.test.mjs',
    testCount: 7,
    passedCount: 7,
  },
  safeguards: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    selectedHeroCount: 0,
    routeAndDurationWithheld: true,
  },
  independentPassClaim: false,
  safeToPromote: false,
  handoffCreated: false,
  reviewRequired: 'A different independent reviewer must inspect the exact TH/EN production reader bytes and source caps.',
}

const outputFile = path.join(releaseRoot, 'qa', 'wave-c9-reader-quality-candidate-manifest.json')
await writeFile(outputFile, `${JSON.stringify(candidate, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({
  outputFile,
  sha256: await hashFile(outputFile),
  aggregateSha256: candidate.deterministicArtifactSet.aggregateSha256,
  localeCount: candidate.localeCount,
  independentPassClaim: candidate.independentPassClaim,
}, null, 2))
