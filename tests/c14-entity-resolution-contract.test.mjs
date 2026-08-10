import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const rows = [
  ['69a601ac-60e6-4ff4-88b9-6796a44c0245', 'entity_resolution_pack'],
  ['a1d60bff-12fb-4f3d-b2fa-003ed33a8302', 'entity_resolution_pack'],
  ['480e6366-8541-475f-b870-e921280f6964', 'source_limited_planning_draft'],
  ['1988837c-fea3-40c7-b465-de9c8629ec45', 'entity_resolution_pack'],
  ['5d7a1552-a57c-4710-90dd-e7c6e259e71c', 'entity_resolution_pack'],
]
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const collect = (value, out = []) => {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collect(row, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collect(row, out))
  return out
}

test('C14 keeps its fixed 4 entity + 1 source-limited distribution fail closed', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.status.outputType, type)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.status.publicationAuthorized, false)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
  }
})

test('C14 has no anchors, routes, durations, CTA, media or heroes', async () => {
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((row) => row.selectedAnchor === false && row.coordinates == null), true)
    assert.equal(page.route, undefined)
    assert.equal(page.duration, undefined)
    assert.equal(page.media, undefined)
    assert.equal(media.mediaAssets.length, 0)
    if (page.status.outputType === 'source_limited_planning_draft') {
      assert.equal(page.body.supportedModules.routeDraft.routeWithheld, true)
      assert.equal(page.body.supportedModules.routeDraft.stops.length, 0)
    }
  }
})

test('C14 reader prose excludes backstage language', async () => {
  const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.doesNotMatch(collect(page.body).join('\n'), backstage)
  }
})

test('C14 exact reader projection passes the silent-provenance gate including visible review copy', () => {
  const result = spawnSync(
    process.execPath,
    [
      path.join(root, 'scripts/audit-reader-silent-provenance.mjs'),
      `--release=${release}`,
      `--locale=${rows.map(([id]) => id).join(',')}`,
    ],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(result.status, 0, result.stdout || result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.passed, true)
  assert.equal(report.checkedLocaleCount, rows.length)
  assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
})

test('Pratunam has a useful evidence-bound story while route and media stay withheld', async () => {
  const id = rows[2][0]
  const page = await load(path.join(release, 'locales', `${id}.json`))
  const prose = collect(page.body).join('\n')
  assert.match(prose, /ค้าส่ง|แฟชั่น|wholesale|fashion/iu)
  assert.match(prose, /ก่อสร้าง|construction/iu)
  assert.match(prose, /คนทำงาน|worker/iu)
  assert.equal(page.status.sourceStoryReady, true)
  assert.equal(page.body.supportedModules.routeDraft.routeWithheld, true)
})

test('C14 media audit accepts only the governed Pratunam revalidation disposition', async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), 'citywiki-c14-media-audit-'))
  const output = path.join(temporaryRoot, 'c14-media.json')
  try {
    const result = spawnSync(
      process.execPath,
      [
        path.join(root, 'scripts/audit-c14-media.mjs'),
        `--release=${release}`,
        `--output=${output}`,
      ],
      { cwd: root, encoding: 'utf8' },
    )
    assert.equal(result.status, 0, result.stdout || result.stderr)
    const report = await load(output)
    assert.equal(report.passed, true)
    assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
    const pratunam = report.reports.find((row) => row.localeId === '480e6366-8541-475f-b870-e921280f6964')
    assert.equal(pratunam?.passed, true)
    const failedGateCheck = pratunam.checks.find((row) => row.checkId === 'failed_gates_are_explicit')
    assert.deepEqual(failedGateCheck?.evidence?.actualFailedGates, [
      'currentness_2020_predates_present_construction',
      'story_fit_worker_centred_trade_and_current_route',
    ])
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true })
  }
})

test('C14 research receipts show real rounds and honest non-saturation', async () => {
  for (const [id] of rows) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const attempts = log.rounds.flatMap((round) => round.attempts)
    assert.ok(attempts.length >= 25)
    assert.ok(log.rounds.filter((round) => round.attempts.length).length >= 3)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
  }
})

test('C14 DOE and PropertyScout replacements keep exact live sources and honest retired receipts', async () => {
  const cases = [
    {
      localeId: '69a601ac-60e6-4ff4-88b9-6796a44c0245',
      sourceId: 'bb5-src-doe',
      currentUrl: 'https://www.doe.go.th/prd/download/download_by_pool_file/147120',
      retiredUrl: 'https://www.doe.go.th/prd/assets/upload/files/ipd_th/0a448084e53e69f82d92121076e41b2d.pdf',
      locatorSha: '3c7d6d84dab66a2873eef57d6339849a0eba7d451251b306ad0e743520e23f9d',
    },
    {
      localeId: '1988837c-fea3-40c7-b465-de9c8629ec45',
      sourceId: 'pps-src-propertyscout',
      currentUrl: 'https://propertyscout.co.th/คู่มือทำเล/พรอมพงษ/',
      retiredUrl: 'https://propertyscout.co.th/คู่มือทำเล/พร้อมพงษ์/',
      locatorSha: '369228952ce563f183f45e0a687d31e25447defdfa21235cb9367e5c3be968bf',
    },
  ]
  for (const row of cases) {
    const researchDir = path.join(release, 'research', row.localeId)
    const sourceLedger = await load(path.join(researchDir, 'source-ledger.json'))
    const log = await load(path.join(researchDir, 'research-log.json'))
    const source = sourceLedger.sources.find((candidate) => candidate.sourceId === row.sourceId)
    const records = log.rounds.flatMap((round) => round.attempts.flatMap((attempt) => attempt.resultRecords || []))
    assert.equal(source.canonicalUrl, row.currentUrl)
    assert.match(source.evidenceLocator, new RegExp(row.locatorSha, 'u'))
    assert.equal(records.some((record) => record.sourceId === row.sourceId && record.resultUrl === row.currentUrl && record.disposition === 'selected_source'), true)
    assert.equal(records.some((record) => record.resultUrl === row.retiredUrl && record.disposition === 'rejected_other_documented_reason' && /404/iu.test(record.rejectionReason || '')), true)
  }
  const bangBon = await load(path.join(release, 'locales', `${cases[0].localeId}.json`))
  const readerText = collect(bangBon.body).join('\n')
  assert.match(readerText, /6 กรกฎาคม 2569/u)
  assert.match(readerText, /6 July 2026/iu)
})
