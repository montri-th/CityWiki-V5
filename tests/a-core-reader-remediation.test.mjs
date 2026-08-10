import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const ids = {
  sao: 'a1bc9581-28a1-4724-9b47-a6b57a1fa144',
  chula: 'b03c1328-a456-495d-b627-b82b9a605228',
  pak: '5b92c50c-995b-4448-bab5-4c08ee15de84',
}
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
  else if (typeof value.claimId === 'string' && Array.isArray(value.sourceIds)) visit([value.claimId], value.sourceIds, pointer)
  if (value.claimRefs && typeof value.claimRefs === 'object' && !Array.isArray(value.claimRefs)) {
    for (const [key, claimIds] of Object.entries(value.claimRefs)) {
      visit(claimIds, value.sourceRefs?.[key] || [], `${pointer}.claimRefs.${key}`)
    }
  }
  for (const [key, row] of Object.entries(value)) {
    if (!['claimIds', 'claimId', 'sourceIds', 'claimRefs', 'sourceRefs'].includes(key)) walkBindings(row, visit, `${pointer}.${key}`)
  }
}

test('Wave A core stays bilingual and fail-closed without route, duration, media or activation', async () => {
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.quality.indexedPublicationBlocked, true)
    assert.equal(page.media?.hero, undefined)
    assert.ok(page.evidence.sources.every((source) => typeof source.supports?.th === 'string' && typeof source.supports?.en === 'string'))
    const candidates = await research(id, 'candidate-ledger.json')
    const media = await research(id, 'media-ledger.json')
    assert.equal(candidates.candidates.filter((row) => row.selectedAnchor === true).length, 0)
    assert.equal(media.mediaAssets.length, 0)
    for (const modules of [page.body.supportedModules, page.body.localizedContent.en.supportedModules]) {
      assert.equal(modules.routeDraft.routeWithheld, true)
      assert.equal(modules.routeDraft.stops.length, 0)
      assert.equal(modules.routeDraft.steps.length, 0)
      assert.equal(modules.decision.recommendedDuration, null)
    }
  }
})

test('Wave A core recursive bindings equal every canonical claim-to-source union', async () => {
  let checked = 0
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    const canonical = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, sorted(row.sourceIds)]))
    walkBindings(page.body, (claimIds, sourceIds, pointer) => {
      checked += 1
      assert.deepEqual(claimIds.filter((claimId) => !canonical.has(claimId)), [], `${id} ${pointer} unknown claim`)
      assert.deepEqual(sorted(claimIds.flatMap((claimId) => canonical.get(claimId) || [])), sorted(sourceIds), `${id} ${pointer} source union`)
    })
  }
  assert.ok(checked >= 150)
})

test('Wave A exact production reader keeps citations beside every TH and EN opening and FAQ', async () => {
  for (const id of Object.values(ids)) {
    const page = await locale(id)
    const entry = { localeId: id, slug: page.locale.slug }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry, language })
      assert.equal(story.routeGuide.options.length, 0)
      assert.equal(story.meta.recommendedDuration, null)
      assert.equal(story.hero, null)
      const opening = story.opening.paragraphs[language]
      assert.equal(opening.length, 3)
      assert.ok(opening.every((row) => row.claimIds.length > 0 && row.sourceIds.length > 0 && row.sourceRefs.length > 0))
      assert.equal(story.faqs.length, 4)
      assert.ok(story.faqs.every((row) => row.claimIds.length > 0 && row.sourceIds.length > 0 && row.sourceRefs.length > 0))
    }
  }
})

test('Wave A geometry receipts remain discovery-only and packaged boundaries are byte exact', async () => {
  for (const id of Object.values(ids)) {
    const log = await research(id, 'research-log.json')
    assert.equal(log.receiptContractVersion, 'citywiki-research-attempt-receipt-contract-v1')
    assert.equal(log.strictReceiptRecovery, true)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
    const geometryRows = log.rounds
      .flatMap((round) => round.attempts || [])
      .filter((attempt) => /geometry ring POI discovery/iu.test(attempt.query))
      .flatMap((attempt) => attempt.resultRecords || [])
    assert.equal(geometryRows.length, 12)
    assert.ok(geometryRows.every((row) => row.disposition === 'rejected_unverifiable_claim' && row.candidateIds.length === 0 && row.claimIds.length === 0 && !row.sourceId))
    const entity = await research(id, 'entity-boundary.json')
    const packaged = await readFile(path.join(releaseRoot, 'boundaries', `${id}.geojson`))
    assert.equal(sha256(packaged), entity.geometry.geometrySha256)
    assert.equal(entity.geometry.geometryPath, `../../boundaries/${id}.geojson`)
  }
})

test('Wave A reader prose avoids trust-state and preserves key Thai originals in English', async () => {
  const banned = /\b(?:verified|confirmed|verification|unverified|evidence|workflow|claim[- ]?map|source[- ]?ledger)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
  const expected = {
    [ids.sao]: ['เสาชิงช้า', 'วัดสุทัศนเทพวราราม', 'ตรอกหม้อ', 'สามแพร่ง'],
    [ids.chula]: ['จุฬาลงกรณ์มหาวิทยาลัย', 'พิพิธภัณฑสถานธรรมชาติวิทยา', 'เรือนไทยจุฬาลงกรณ์มหาวิทยาลัย', 'อุทยาน 100 ปี จุฬาฯ'],
    [ids.pak]: ['ปากคลองตลาด', 'สถานีสนามไชย', 'ถนนราชินี', 'ถนนจักรเพชร'],
  }
  for (const [id, names] of Object.entries(expected)) {
    const page = await locale(id)
    const entry = { localeId: id, slug: page.locale.slug }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry, language })
      assert.equal(banned.test(JSON.stringify(story)), false, `${id} ${language} reader projection`)
    }
    const english = JSON.stringify(page.body.localizedContent.en)
    for (const name of names) assert.match(english, new RegExp(name, 'u'), `${id}: ${name}`)
  }
})
