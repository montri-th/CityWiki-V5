import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const workingRelease = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const localeId = 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d'

test('silent-provenance audit inspects the review scope and limitations rendered by the reader', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'citywiki-visible-review-'))
  try {
    const localesRoot = path.join(tempRoot, 'locales')
    await mkdir(localesRoot, { recursive: true })
    const document = JSON.parse(await readFile(
      path.join(workingRelease, 'locales', `${localeId}.json`),
      'utf8',
    ))
    document.body.supportedModules.scopeNote = 'ขอบเขตนี้เป็นคำรับรองที่ผู้อ่านจะเห็น'
    document.body.limitationsTh = ['หลักฐานชุดนี้ยังไม่ยืนยันรายละเอียดวันเดินทาง']
    await writeFile(
      path.join(localesRoot, `${localeId}.json`),
      `${JSON.stringify(document, null, 2)}\n`,
      'utf8',
    )

    const result = spawnSync(
      process.execPath,
      [
        path.join(projectRoot, 'scripts/audit-reader-silent-provenance.mjs'),
        `--release=${tempRoot}`,
        `--locale=${localeId}`,
      ],
      { cwd: projectRoot, encoding: 'utf8' },
    )
    assert.equal(result.status, 1)
    const report = JSON.parse(result.stdout)
    assert.equal(report.passed, false)
    assert.ok(report.issues.some((issue) => issue.pointer === '/review/scopeNote'))
    assert.ok(report.issues.some((issue) => issue.pointer === '/review/limitations/0'))
  } finally {
    await rm(tempRoot, { recursive: true, force: true })
  }
})
