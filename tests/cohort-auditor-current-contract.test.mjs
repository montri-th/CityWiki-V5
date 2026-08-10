import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

const projectRoot = path.resolve(import.meta.dirname, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const canonicalReleaseRoot = path.join(projectRoot, 'working', releaseId)
const c6Ids = [
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
]
const c10Ids = [
  'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4',
  '8f734935-c733-45b7-98c5-821f02cb059c',
  'a15f763a-1b41-411a-83c6-fafd2e485d33',
  '72f4cc35-4296-467b-9bee-f48df4f886f3',
  '71432a68-7978-4d55-9306-049d6109276e',
]

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
const runAudit = (script, releaseRoot, output) => spawnSync(
  process.execPath,
  [script, `--release=${releaseRoot}`, `--output=${output}`],
  { cwd: projectRoot, encoding: 'utf8' },
)
const resultDetail = (result) => `${result.stdout || ''}\n${result.stderr || ''}`.trim()

test('C6 structure auditor accepts governed media and rejects a selected-hero status drift', async () => {
  const temporaryRoot = await mkdtemp(path.join(tmpdir(), 'citywiki-c6-auditor-'))
  const shadowReleaseRoot = path.join(temporaryRoot, releaseId)
  const canonicalReport = path.join(temporaryRoot, 'canonical-c6.json')
  const negativeReport = path.join(temporaryRoot, 'negative-c6.json')
  try {
    const canonical = runAudit(
      'scripts/audit-wave-c6-structure.mjs',
      canonicalReleaseRoot,
      canonicalReport,
    )
    assert.equal(canonical.status, 0, resultDetail(canonical))
    assert.equal((await readJson(canonicalReport)).passed, true)

    await Promise.all([
      mkdir(path.join(shadowReleaseRoot, 'research'), { recursive: true }),
      mkdir(path.join(shadowReleaseRoot, 'locales'), { recursive: true }),
      mkdir(path.join(shadowReleaseRoot, 'boundaries'), { recursive: true }),
    ])
    await Promise.all(c6Ids.flatMap((localeId) => [
      cp(
        path.join(canonicalReleaseRoot, 'research', localeId),
        path.join(shadowReleaseRoot, 'research', localeId),
        { recursive: true },
      ),
      cp(
        path.join(canonicalReleaseRoot, 'locales', `${localeId}.json`),
        path.join(shadowReleaseRoot, 'locales', `${localeId}.json`),
      ),
      cp(
        path.join(canonicalReleaseRoot, 'boundaries', `${localeId}.geojson`),
        path.join(shadowReleaseRoot, 'boundaries', `${localeId}.geojson`),
      ),
    ]))

    const banthatMediaFile = path.join(
      shadowReleaseRoot,
      'research/9d4e1da3-399c-4be3-a49e-60291297a750/media-ledger.json',
    )
    const banthatMedia = await readJson(banthatMediaFile)
    banthatMedia.mediaAssets[0].status = 'selected_hero_internal'
    await writeJson(banthatMediaFile, banthatMedia)

    const negative = runAudit(
      'scripts/audit-wave-c6-structure.mjs',
      shadowReleaseRoot,
      negativeReport,
    )
    assert.equal(negative.status, 1, resultDetail(negative))
    const report = await readJson(negativeReport)
    const codes = new Set(report.issues.map((issue) => issue.code))
    assert.equal(report.passed, false)
    assert.ok(codes.has('MEDIA_ASSET_STATUS_CONTRACT'))
    assert.ok(codes.has('MEDIA_SELECTED_HERO_COUNT_CONTRACT'))
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true })
  }
})

test('C10 reader auditor accepts frozen counts and rejects an extra evidence source', async () => {
  const temporaryRoot = await mkdtemp(path.join(tmpdir(), 'citywiki-c10-auditor-'))
  const shadowReleaseRoot = path.join(temporaryRoot, releaseId)
  const canonicalReport = path.join(temporaryRoot, 'canonical-c10.json')
  const negativeReport = path.join(temporaryRoot, 'negative-c10.json')
  try {
    const canonical = runAudit(
      'scripts/audit-wave-c10-reader-projection.mjs',
      canonicalReleaseRoot,
      canonicalReport,
    )
    assert.equal(canonical.status, 0, resultDetail(canonical))
    assert.equal((await readJson(canonicalReport)).passed, true)

    await mkdir(path.join(shadowReleaseRoot, 'locales'), { recursive: true })
    await Promise.all(c10Ids.map((localeId) => cp(
      path.join(canonicalReleaseRoot, 'locales', `${localeId}.json`),
      path.join(shadowReleaseRoot, 'locales', `${localeId}.json`),
    )))

    const suanFile = path.join(
      shadowReleaseRoot,
      'locales/71432a68-7978-4d55-9306-049d6109276e.json',
    )
    const suan = await readJson(suanFile)
    suan.evidence.sources.push({
      id: 'negative-control-extra-source',
      title: 'Negative control',
      publisher: 'Negative control',
      url: 'https://example.invalid/negative-control',
      sourceType: 'official_web',
      supports: {
        th: 'แถวควบคุมเชิงลบที่ต้องถูกตรวจพบ',
        en: 'Negative-control row that must be detected.',
      },
    })
    await writeJson(suanFile, suan)

    const negative = runAudit(
      'scripts/audit-wave-c10-reader-projection.mjs',
      shadowReleaseRoot,
      negativeReport,
    )
    assert.equal(negative.status, 1, resultDetail(negative))
    const report = await readJson(negativeReport)
    const codes = new Set(report.issues.map((issue) => issue.code))
    assert.equal(report.passed, false)
    assert.ok(codes.has('LOCALE_EXACT_SHA_MISMATCH'))
    assert.ok(codes.has('EVIDENCE_SOURCE_COUNT_MISMATCH'))
    assert.ok(codes.has('C10_EVIDENCE_SOURCE_LOCALIZATION_COVERAGE_MISMATCH'))
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true })
  }
})
