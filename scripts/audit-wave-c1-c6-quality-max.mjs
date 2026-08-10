#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseArgument = process.argv.find((value) => value.startsWith('--release='))
const canonicalRelease = 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const release = releaseArgument?.slice('--release='.length) || canonicalRelease
const localeIds = Object.freeze([
  'ace339cf-74c1-430e-919e-480934a78c6f',
  '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
])
const localeArgument = `--locale=${localeIds.join(',')}`
const expectedResearchFiles = Object.freeze([
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'entity-boundary.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
])
const reports = [
  {
    script: 'audit-reader-silent-provenance.mjs',
    output: path.posix.join(release, 'qa/wave-c1-c6-silent-provenance-v3.json'),
  },
  {
    script: 'audit-global-reader-quality-max.mjs',
    output: path.posix.join(release, 'qa/wave-c1-c6-global-reader-quality-max.json'),
  },
]

const expectedIds = [...localeIds].sort()
const failures = []
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const releaseRoot = path.resolve(projectRoot, release)

const artifactManifest = async () => {
  const entries = []
  for (const localeId of localeIds) {
    const actualResearchFiles = (await readdir(path.join(releaseRoot, 'research', localeId)))
      .filter((name) => name.endsWith('.json'))
      .sort()
    if (JSON.stringify(actualResearchFiles) !== JSON.stringify(expectedResearchFiles)) {
      throw new Error(`${localeId}: exact research inventory mismatch ${JSON.stringify(actualResearchFiles)}`)
    }
    const paths = [
      path.join(releaseRoot, 'locales', `${localeId}.json`),
      path.join(releaseRoot, 'boundaries', `${localeId}.geojson`),
      ...expectedResearchFiles
        .map((name) => path.join(releaseRoot, 'research', localeId, name)),
    ]
    for (const file of paths) {
      entries.push({
        path: path.relative(releaseRoot, file),
        sha256: sha256(await readFile(file)),
      })
    }
  }
  entries.sort((left, right) => left.path.localeCompare(right.path))
  const expectedArtifactCount = localeIds.length * (2 + expectedResearchFiles.length)
  if (entries.length !== expectedArtifactCount) {
    throw new Error(`exact artifact inventory count ${entries.length}, expected ${expectedArtifactCount}`)
  }
  return {
    artifactCount: entries.length,
    aggregateSha256: sha256(JSON.stringify(entries)),
    entries,
  }
}

let determinism = null
const rebuildTwiceRequested = process.argv.includes('--rebuild-twice')
if (!rebuildTwiceRequested) {
  failures.push('deterministic rebuild is mandatory; rerun with --rebuild-twice')
} else {
  if (release !== canonicalRelease) {
    throw new Error(`The C1/C6 builders are release-pinned; deterministic rebuild requires ${canonicalRelease}`)
  }
  const rebuildCommands = [
    ['build-wave-b3-dossiers.mjs', '--spec-module=wave-c1-specs.mjs', `--release=${release}`],
    ['build-wave-b2-research.mjs', '--spec-module=wave-c6-specs.mjs', `--release=${release}`],
    ['root-media-revalidation-c1-c2-c6.mjs', `--release=${release}`, localeArgument],
  ]
  const rounds = []
  for (let round = 1; round <= 2; round += 1) {
    for (const [script, ...args] of rebuildCommands) {
      const result = spawnSync(process.execPath, [path.join(here, script), ...args], {
        cwd: projectRoot,
        encoding: 'utf8',
      })
      if (result.status !== 0) {
        failures.push(`deterministic rebuild ${round} ${script}: exited ${result.status}\n${result.stderr || result.stdout}`)
        break
      }
    }
    if (failures.length) break
    rounds.push({ round, ...(await artifactManifest()) })
  }
  const identical = rounds.length === 2
    && rounds[0].aggregateSha256 === rounds[1].aggregateSha256
    && JSON.stringify(rounds[0].entries) === JSON.stringify(rounds[1].entries)
  if (!identical) failures.push('deterministic rebuild: two exact artifact manifests differ or are incomplete')
  determinism = {
    schemaVersion: 'citywiki-wave-c1-c6-determinism-v1',
    localeIds,
    rounds,
    identical,
  }
  await writeFile(
    path.join(releaseRoot, 'qa/wave-c1-c6-determinism.json'),
    `${JSON.stringify(determinism, null, 2)}\n`,
  )
}

const exactProjectionTest = spawnSync(process.execPath, [
  '--test',
  path.join(projectRoot, 'tests/c1-c6-reader-quality-max.test.mjs'),
], {
  cwd: projectRoot,
  encoding: 'utf8',
})
if (exactProjectionTest.status !== 0) {
  failures.push(`exact C1/C6 projection test: exited ${exactProjectionTest.status}\n${exactProjectionTest.stderr || exactProjectionTest.stdout}`)
}

for (const report of reports) {
  const result = spawnSync(process.execPath, [
    path.join(here, report.script),
    `--release=${release}`,
    localeArgument,
    `--output=${report.output}`,
  ], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
  const reportPath = path.resolve(projectRoot, report.output)
  let payload = null
  try {
    payload = JSON.parse(await readFile(reportPath, 'utf8'))
  } catch (error) {
    failures.push(`${report.script}: unreadable report ${error.message}`)
  }
  if (payload) {
    const checkedIds = (payload.rows || []).map((row) => row.localeId).sort()
    if (payload.checkedLocaleCount !== localeIds.length) {
      failures.push(`${report.script}: checked ${payload.checkedLocaleCount}, expected ${localeIds.length}`)
    }
    if (JSON.stringify(checkedIds) !== JSON.stringify(expectedIds)) {
      failures.push(`${report.script}: exact locale set mismatch ${JSON.stringify(checkedIds)}`)
    }
    if (payload.passed !== true || (payload.issues || []).length !== 0) {
      failures.push(`${report.script}: ${(payload.issues || []).length} issue(s)`)
    }
  }
  if (result.status !== 0) {
    failures.push(`${report.script}: exited ${result.status}\n${result.stderr || result.stdout}`)
  }
}

const summary = {
  schemaVersion: 'citywiki-wave-c1-c6-quality-max-audit-v1',
  releaseRoot,
  requestedLocaleCount: localeIds.length,
  localeIds,
  reportPaths: reports.map((row) => path.resolve(projectRoot, row.output)),
  exactProjectionTest: {
    path: path.join(projectRoot, 'tests/c1-c6-reader-quality-max.test.mjs'),
    passed: exactProjectionTest.status === 0,
  },
  determinism,
  passed: failures.length === 0,
  failures,
}

console.log(JSON.stringify(summary, null, 2))
if (failures.length) process.exitCode = 1
