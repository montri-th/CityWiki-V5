import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const script = path.join(root, 'scripts', 'build-editorial-cross-review.mjs')
const auditScript = path.join(root, 'scripts', 'audit-editorial-cross-review.mjs')
const sha256 = (value) => createHash('sha256').update(value).digest('hex')

const makeFixture = async () => {
  const release = await mkdtemp(path.join(tmpdir(), 'citywiki-editorial-merge-'))
  await mkdir(path.join(release, 'contracts'))
  await mkdir(path.join(release, 'inputs'))
  await mkdir(path.join(release, 'locales'))
  await mkdir(path.join(release, 'qa'))
  await writeFile(
    path.join(release, 'contracts', 'editorial-cross-review-contract-v1.json'),
    `${JSON.stringify({
      releaseId: 'fixture-release',
      appliesTo: ['source_limited_planning_draft'],
      dimensions: [{ id: 'quality', weight: 100 }],
      normalPagePassScore: 90,
      nonCompensableFailures: [
        'fake route, hours, access, safety, price, quotation, sensory observation, or current status',
      ],
    })}\n`,
  )
  const pages = new Map()
  const localeIds = Array.from({ length: 100 }, (_, index) => `locale-${String(index + 1).padStart(3, '0')}`)
  for (const localeId of localeIds) {
    const bytes = Buffer.from(`${JSON.stringify({ status: { outputType: 'source_limited_planning_draft' }, locale: { localeId } }, null, 2)}\n`)
    pages.set(localeId, bytes)
    await writeFile(path.join(release, 'locales', `${localeId}.json`), bytes)
  }
  await writeFile(
    path.join(release, 'inputs', 'research-work-units.json'),
    `${JSON.stringify({ workUnits: localeIds.map((localeId) => ({ unitId: localeId, locales: [{ localeId }] })) })}\n`,
  )
  const row = (localeId, verdict = 'pass') => ({
    localeId,
    localeName: localeId,
    outputType: 'source_limited_planning_draft',
    primaryDrafter: `citywiki_${localeId}_production_pipeline`,
    independentReviewer: 'independent-reviewer',
    reviewMethod: 'independent_ai_editorial_review',
    reviewedAt: '2026-08-11',
    reviewedProjectionSha256: sha256(pages.get(localeId)),
    verdict,
    charmingScore: { dimensions: { quality: verdict === 'pass' ? 90 : 80 }, total: verdict === 'pass' ? 90 : 80 },
    deductions: [{ dimension: 'quality', points: verdict === 'pass' ? 10 : 20, detail: 'fixture deduction' }],
    nonCompensableFailures: verdict === 'pass' ? [] : ['fixture failure'],
    humanSignoffGranted: false,
    publicationAuthorized: false,
  })
  return { release, row, localeIds }
}

test('editorial review builder uses the last exact-byte row and requires full current coverage', async () => {
  const { release, row, localeIds } = await makeFixture()
  const baseline = path.join(release, 'qa', 'baseline.json')
  const override = path.join(release, 'qa', 'override.json')
  const output = path.join(release, 'qa', 'merged.json')
  await writeFile(baseline, `${JSON.stringify({ rows: localeIds.map((localeId, index) => row(localeId, index === 0 ? 'fail' : 'pass')) })}\n`)
  await writeFile(override, `${JSON.stringify({ rows: [row('locale-001')] })}\n`)
  const run = spawnSync(process.execPath, [
    script,
    `--release=${release}`,
    `--input=${baseline}`,
    `--input=${override}`,
    `--output=${output}`,
    '--require-pass',
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr || run.stdout)
  const merged = JSON.parse(await readFile(output, 'utf8'))
  assert.equal(merged.reviews.length, 100)
  assert.equal(merged.reviews.every((entry) => entry.verdict === 'pass'), true)
  assert.equal(merged.selectedSourceOrderByLocaleId['locale-001'], 2)
  assert.equal(merged.selectedSourceOrderByLocaleId['locale-002'], 1)
})

test('editorial review builder fails closed on stale projections and failed final verdicts', async () => {
  const { release, row, localeIds } = await makeFixture()
  const stale = path.join(release, 'stale.json')
  const failed = path.join(release, 'qa', 'failed.json')
  const output = path.join(release, 'qa', 'merged.json')
  await writeFile(stale, `${JSON.stringify({ rows: localeIds.map((localeId, index) => index === 0 ? { ...row(localeId), reviewedProjectionSha256: '0'.repeat(64) } : row(localeId)) })}\n`)
  const staleRun = spawnSync(process.execPath, [script, `--release=${release}`, `--input=${stale}`, `--output=${output}`], { cwd: root, encoding: 'utf8' })
  assert.notEqual(staleRun.status, 0)
  assert.match(staleRun.stderr, /stale review projection SHA/u)

  await writeFile(failed, `${JSON.stringify({ rows: localeIds.map((localeId, index) => row(localeId, index === 0 ? 'fail' : 'pass')) })}\n`)
  const failedRun = spawnSync(process.execPath, [script, `--release=${release}`, `--input=${failed}`, `--output=${output}`, '--require-pass'], { cwd: root, encoding: 'utf8' })
  assert.notEqual(failedRun.status, 0)
  assert.match(failedRun.stderr, /final review verdict is fail/u)

  const nonCompensableRows = localeIds.map((localeId) => row(localeId))
  nonCompensableRows[0].nonCompensableFailures = ['fake route, hours, access, safety, price, quotation, sensory observation, or current status']
  await writeFile(failed, `${JSON.stringify({ rows: nonCompensableRows })}\n`)
  const nonCompensableRun = spawnSync(process.execPath, [script, `--release=${release}`, `--input=${failed}`, `--output=${output}`, '--require-pass'], { cwd: root, encoding: 'utf8' })
  assert.notEqual(nonCompensableRun.status, 0)
  assert.match(nonCompensableRun.stderr, /retains a non-compensable failure/u)
})

test('editorial review builder rejects duplicate rows and case-only reviewer self-approval', async () => {
  const { release, row, localeIds } = await makeFixture()
  const input = path.join(release, 'input.json')
  const output = path.join(release, 'merged.json')
  const rows = localeIds.map((localeId) => row(localeId))
  await writeFile(input, `${JSON.stringify({ rows: [...rows, rows[0]] })}\n`)
  const duplicateRun = spawnSync(process.execPath, [script, `--release=${release}`, `--input=${input}`, `--output=${output}`], { cwd: root, encoding: 'utf8' })
  assert.notEqual(duplicateRun.status, 0)
  assert.match(duplicateRun.stderr, /duplicate localeId/u)

  rows[0] = { ...rows[0], independentReviewer: rows[0].primaryDrafter.toUpperCase() }
  await writeFile(input, `${JSON.stringify({ rows })}\n`)
  const selfReviewRun = spawnSync(process.execPath, [script, `--release=${release}`, `--input=${input}`, `--output=${output}`], { cwd: root, encoding: 'utf8' })
  assert.notEqual(selfReviewRun.status, 0)
  assert.match(selfReviewRun.stderr, /reviewer is not independent/u)
})

test('editorial review builder cannot overwrite or alias a final input artifact', async () => {
  const { release, row, localeIds } = await makeFixture()
  const input = path.join(release, 'qa', 'source.json')
  const output = path.join(release, 'qa', 'merged.json')
  await writeFile(input, `${JSON.stringify({ rows: localeIds.map((localeId) => row(localeId)) })}\n`)

  const overwriteRun = spawnSync(process.execPath, [
    script,
    `--release=${release}`,
    `--input=${input}`,
    `--output=${input}`,
    '--require-pass',
  ], { cwd: root, encoding: 'utf8' })
  assert.notEqual(overwriteRun.status, 0)
  assert.match(overwriteRun.stderr, /must not overwrite an input artifact/u)

  const duplicateInputRun = spawnSync(process.execPath, [
    script,
    `--release=${release}`,
    `--input=${input}`,
    `--input=${input}`,
    `--output=${output}`,
    '--require-pass',
  ], { cwd: root, encoding: 'utf8' })
  assert.notEqual(duplicateInputRun.status, 0)
  assert.match(duplicateInputRun.stderr, /inputs must be distinct ordinary files/u)
})

test('editorial review auditor accepts the final temp-release artifact and rejects a pinned unknown source row', async () => {
  const { release, row, localeIds } = await makeFixture()
  const input = path.join(release, 'qa', 'source.json')
  const output = path.join(release, 'qa', 'merged.json')
  const report = path.join(release, 'qa', 'audit.json')
  await writeFile(input, `${JSON.stringify({ reviewer: 'independent-reviewer', batch: 1, rows: localeIds.map((localeId) => row(localeId)) })}\n`)

  const buildRun = spawnSync(process.execPath, [
    script,
    `--release=${release}`,
    `--input=${input}`,
    `--output=${output}`,
    '--require-pass',
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(buildRun.status, 0, buildRun.stderr || buildRun.stdout)
  const auditRun = spawnSync(process.execPath, [
    auditScript,
    `--release=${release}`,
    `--review=${output}`,
    `--output=${report}`,
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(auditRun.status, 0, auditRun.stderr || auditRun.stdout)

  const source = JSON.parse(await readFile(input, 'utf8'))
  source.rows.push({ ...row('locale-001'), localeId: 'unknown-locale' })
  const sourceBytes = Buffer.from(`${JSON.stringify(source)}\n`)
  await writeFile(input, sourceBytes)
  const merged = JSON.parse(await readFile(output, 'utf8'))
  const sourcePin = merged.sourceArtifacts[0]
  sourcePin.sha256 = sha256(sourceBytes)
  sourcePin.bytes = sourceBytes.length
  sourcePin.rowCount = source.rows.length
  merged.reviewSources = [`${sourcePin.path}#sha256=${sourcePin.sha256}`]
  const indexBytes = Buffer.from(`1\t${sourcePin.path}\t${sourcePin.sha256}\t${sourcePin.bytes}\t${sourcePin.rowCount}\n`)
  merged.inputIndexSha256 = sha256(indexBytes)
  await writeFile(output, `${JSON.stringify(merged, null, 2)}\n`)

  const rejectedRun = spawnSync(process.execPath, [
    auditScript,
    `--release=${release}`,
    `--review=${output}`,
    `--output=${report}`,
  ], { cwd: root, encoding: 'utf8' })
  assert.notEqual(rejectedRun.status, 0)
  const rejectedReport = JSON.parse(await readFile(report, 'utf8'))
  assert.equal(
    rejectedReport.issues.some((issue) => issue.code === 'EDITORIAL_REVIEW_SOURCE_UNKNOWN_LOCALE'),
    true,
  )
})
