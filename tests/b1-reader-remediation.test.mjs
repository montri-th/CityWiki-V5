import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const ids = {
  kadi: 'e2ec0203-c151-4807-9b76-8d14118b4ccd',
  kta: 'b17d05e7-dc90-4d19-8764-66d667308ae4',
  bma2: 'a61a6aad-4356-429b-b88f-f3df5b498a6f',
  talat: '5ddd1186-4a1f-4fa9-bbc3-3dbcbfcb87d7',
}
const sourceIds = [ids.kadi, ids.kta]
const packIds = [ids.bma2, ids.talat]
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const locale = (id) => load(path.join(releaseRoot, 'locales', `${id}.json`))
const research = (id, file) => load(path.join(releaseRoot, 'research', id, file))
const sorted = (values) => [...new Set(values || [])].sort()
const sha256 = (value) => createHash('sha256').update(value).digest('hex')

const walkBindings = (value, visit, pointer = '$') => {
  if (!value || typeof value !== 'object') return
  if (Array.isArray(value)) {
    value.forEach((row, index) => walkBindings(row, visit, `${pointer}[${index}]`))
    return
  }
  if (Array.isArray(value.claimIds)) visit(value.claimIds, value.sourceIds || [], pointer)
  else if (typeof value.claimId === 'string' && Array.isArray(value.sourceIds)) {
    visit([value.claimId], value.sourceIds, pointer)
  }
  if (value.claimRefs && typeof value.claimRefs === 'object' && !Array.isArray(value.claimRefs)) {
    for (const [key, claimIds] of Object.entries(value.claimRefs)) {
      visit(claimIds, value.sourceRefs?.[key] || [], `${pointer}.claimRefs.${key}`)
    }
  }
  for (const [key, row] of Object.entries(value)) {
    if (!['claimIds', 'claimId', 'sourceIds', 'claimRefs', 'sourceRefs'].includes(key)) {
      walkBindings(row, visit, `${pointer}.${key}`)
    }
  }
}

test('B1 publishes bilingual reader value while route, duration, media and activation stay withheld', async () => {
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.quality.indexedPublicationBlocked, true)
    assert.equal(page.media?.hero, undefined)
    assert.ok(page.evidence.sources.every((source) =>
      typeof source.supports?.th === 'string' && typeof source.supports?.en === 'string',
    ))
    const candidateLedger = await research(id, 'candidate-ledger.json')
    const mediaLedger = await research(id, 'media-ledger.json')
    assert.equal(candidateLedger.candidates.filter((row) => row.selectedAnchor === true).length, 0)
    assert.equal(mediaLedger.mediaAssets.length, 0)
    if (sourceIds.includes(id)) {
      for (const modules of [page.body.supportedModules, page.body.localizedContent.en.supportedModules]) {
        assert.equal(modules.routeDraft.routeWithheld, true)
        assert.equal(modules.routeDraft.stops.length, 0)
        assert.equal(modules.routeDraft.steps.length, 0)
        assert.equal(modules.decision.recommendedDuration, null)
      }
    }
  }
})

test('all recursive B1 reader bindings equal the canonical claim-to-source union', async () => {
  let checked = 0
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    const canonical = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, sorted(row.sourceIds)]))
    walkBindings(page.body, (claimIds, sourceIds, pointer) => {
      checked += 1
      const unknown = claimIds.filter((claimId) => !canonical.has(claimId))
      assert.deepEqual(unknown, [], `${id} ${pointer} has unknown claims`)
      assert.deepEqual(
        sorted(claimIds.flatMap((claimId) => canonical.get(claimId) || [])),
        sorted(sourceIds),
        `${id} ${pointer} source union`,
      )
    })
  }
  assert.ok(checked >= 200)
})

test('B1 exact production reader projects adjacent citations in Thai and English', async () => {
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    const entry = { localeId: id, slug: page.locale.slug }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry, language })
      assert.equal(story.routeGuide.options.length, 0)
      assert.equal(story.meta.recommendedDuration, null)
      assert.equal(story.hero, null)
      if (sourceIds.includes(id)) {
        const opening = story.opening.paragraphs[language]
        assert.equal(opening.length, 3)
        assert.ok(opening.every((row) => row.sourceRefs.length > 0))
        assert.equal(story.faqs.length, 5)
        assert.ok(story.faqs.every((row) => row.sourceRefs.length > 0))
      } else {
        const pack = story.evidencePack
        const rows = [
          ...pack.knownItems,
          ...pack.reasonItems,
          ...pack.safeItems,
          ...pack.questionItems,
          ...pack.nextItems,
        ]
        assert.ok(rows.length >= 10)
        assert.ok(rows.every((row) => row.sourceRefs.length > 0))
      }
    }
  }
})

test('B1 geometry-ring records remain discovery-only and boundaries are exact packaged bytes', async () => {
  for (const id of Object.values(ids)) {
    const log = await research(id, 'research-log.json')
    assert.equal(log.receiptContractVersion, 'citywiki-research-attempt-receipt-contract-v1')
    assert.equal(log.strictReceiptRecovery, true)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
    const geometryRecords = log.rounds
      .flatMap((round) => round.attempts || [])
      .filter((attempt) => /geometry ring POI discovery/iu.test(attempt.query))
      .flatMap((attempt) => attempt.resultRecords || [])
    assert.equal(geometryRecords.length, 12)
    assert.ok(geometryRecords.every((row) =>
      row.disposition === 'rejected_unverifiable_claim' &&
      row.candidateIds.length === 0 &&
      row.claimIds.length === 0 &&
      !row.sourceId,
    ))
    const entity = await research(id, 'entity-boundary.json')
    const packaged = await readFile(path.join(releaseRoot, 'boundaries', `${id}.geojson`))
    assert.equal(sha256(packaged), entity.geometry.geometrySha256)
    assert.equal(entity.geometry.geometryPath, `../../boundaries/${id}.geojson`)
  }
})

test('B1 reader prose uses reader-facing uncertainty and keeps first English anchors bilingual', async () => {
  const banned = /\b(?:verified|confirmed|verification|unverified|evidence|workflow|claim[- ]?map|source[- ]?ledger)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    const entry = { localeId: id, slug: page.locale.slug }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry, language })
      assert.equal(banned.test(JSON.stringify(story)), false, `${id} ${language} reader projection`)
    }
  }
  const expectedThaiOriginals = {
    [ids.kadi]: ['กะดีจีน', 'พิพิธภัณฑ์บ้านกุฎีจีน', 'วัดซางตาครู้ส', 'วัดกัลยาณมิตร', 'ศาลเจ้าเกียนอันเกง'],
    [ids.kta]: ['สถานีกลางกรุงเทพอภิวัฒน์', 'สถานีบางซื่อ', 'รังสิต', 'ตลิ่งชัน'],
    [ids.bma2]: ['ศาลาว่าการกรุงเทพมหานคร 2', 'ถนนมิตรไมตรี'],
    [ids.talat]: ['ตลาดพลู', 'สถานีรถไฟตลาดพลู', 'BTS ตลาดพลู'],
  }
  for (const [id, names] of Object.entries(expectedThaiOriginals)) {
    const page = await locale(id)
    const englishReader = JSON.stringify(page.body.localizedContent.en)
    for (const name of names) assert.match(englishReader, new RegExp(name, 'u'), `${id}: ${name}`)
  }
})
