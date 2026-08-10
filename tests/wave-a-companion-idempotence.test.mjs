import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

const projectRoot = path.resolve(import.meta.dirname, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const canonicalReleaseRoot = path.join(projectRoot, 'working', releaseId)
const siamId = '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e'
const replacementSourceId = 'si-src-siam-piwat-milestones'
const dossierFiles = [
  'entity-boundary.json',
  'research-log.json',
  'source-ledger.json',
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
]
const outputFiles = [
  ...dossierFiles.map((name) => `research/${siamId}/${name}`),
  `locales/${siamId}.json`,
  `boundaries/${siamId}.geojson`,
]
const discoveryFile = `discovery/geometry-ring-poi-osm-v1/locales/${siamId}.json`

const sha256File = async (file) => createHash('sha256').update(await readFile(file)).digest('hex')
const snapshot = async (root) => Object.fromEntries(await Promise.all(outputFiles.map(async (relativeFile) => [
  relativeFile,
  await sha256File(path.join(root, relativeFile)),
])))
const copyIntoShadow = async (shadowRoot, relativeFile) => {
  const destination = path.join(shadowRoot, relativeFile)
  await mkdir(path.dirname(destination), { recursive: true })
  await copyFile(path.join(canonicalReleaseRoot, relativeFile), destination)
}
const assertSingleReplacement = async (shadowRoot) => {
  const sourceLedger = JSON.parse(await readFile(
    path.join(shadowRoot, `research/${siamId}/source-ledger.json`),
    'utf8',
  ))
  const researchLog = JSON.parse(await readFile(
    path.join(shadowRoot, `research/${siamId}/research-log.json`),
    'utf8',
  ))
  assert.equal(sourceLedger.sources.filter((source) => source.sourceId === replacementSourceId).length, 1)
  assert.equal(new Set(sourceLedger.sources.map((source) => source.sourceId)).size, sourceLedger.sources.length)

  const attempts = researchLog.rounds.flatMap((round) => round.attempts)
  const replacementAttempts = attempts.filter((attempt) =>
    attempt.resultRecords.some((record) =>
      record.sourceId === replacementSourceId && record.disposition === 'selected_source'))
  const replacementRecords = replacementAttempts.flatMap((attempt) =>
    attempt.resultRecords.filter((record) =>
      record.sourceId === replacementSourceId && record.disposition === 'selected_source'))
  assert.equal(replacementAttempts.length, 1)
  assert.equal(replacementRecords.length, 1)
}

test('filtered Siam companion build is byte-idempotent in a shadow release', async () => {
  const shadowRoot = await mkdtemp(path.join(tmpdir(), 'citywiki-siam-idempotence-'))
  const canonicalBefore = await snapshot(canonicalReleaseRoot)
  try {
    await Promise.all([
      ...dossierFiles.map((name) => copyIntoShadow(shadowRoot, `research/${siamId}/${name}`)),
      copyIntoShadow(shadowRoot, discoveryFile),
    ])
    const buildArgs = [
      'scripts/build-wave-a-companion.mjs',
      `--locale=${siamId}`,
      `--release-root=${shadowRoot}`,
    ]

    execFileSync(process.execPath, buildArgs, { cwd: projectRoot, stdio: 'pipe' })
    const first = await snapshot(shadowRoot)
    await assertSingleReplacement(shadowRoot)

    execFileSync(process.execPath, buildArgs, { cwd: projectRoot, stdio: 'pipe' })
    const second = await snapshot(shadowRoot)
    await assertSingleReplacement(shadowRoot)

    assert.equal(Object.keys(first).length, 11)
    assert.deepEqual(second, first)
    assert.deepEqual(await snapshot(canonicalReleaseRoot), canonicalBefore)
  } finally {
    await rm(shadowRoot, { recursive: true, force: true })
  }
})
