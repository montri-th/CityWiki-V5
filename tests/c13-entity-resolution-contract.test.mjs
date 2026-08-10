import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const rows = [
  ['c76ad659-64bb-4525-bb00-016ea1e0855a', 'field_verification_pack'],
  ['bad402f0-c927-4ce6-89f9-7d44ea1b4ba3', 'field_verification_pack'],
  ['f26ef073-2efb-4447-a6bf-7314e273ee71', 'entity_resolution_pack'],
  ['3b120005-eb97-4244-b635-579c3abdfaa6', 'entity_resolution_pack'],
  ['0983ac9a-9c34-4a84-a2c0-24df8fa2c20d', 'entity_resolution_pack'],
]
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const collect = (value, out = []) => {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collect(row, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collect(row, out))
  return out
}
const unique = (values) => [...new Set(values.filter(Boolean))]
const sorted = (values) => [...values].sort()

const assertCanonicalBinding = ({ row, claimMappings, sources, message }) => {
  assert.ok(row, `${message}: missing rendered row`)
  assert.ok(row.claimIds.length > 0, `${message}: missing claimIds`)
  const claimById = new Map(claimMappings.map((claim) => [claim.claimId, claim]))
  const expectedSourceIds = unique(row.claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []))
  assert.deepEqual(sorted(row.sourceIds), sorted(expectedSourceIds), `${message}: canonical source union`)
  assert.equal(row.sourceRefs.length, expectedSourceIds.length, `${message}: complete sourceRefs`)
  assert.deepEqual(sorted(row.sourceRefs.map((source) => source.id)), sorted(expectedSourceIds), `${message}: sourceRef ids`)
  const sourceById = new Map(sources.map((source) => [source.id, source]))
  for (const sourceRef of row.sourceRefs) {
    assert.equal(sourceRef.url, sourceById.get(sourceRef.id)?.url, `${message}: canonical source URL`)
    assert.match(sourceRef.url, /^https:\/\//u, `${message}: HTTPS source URL`)
  }
}

test('C13 keeps the fixed 3 entity + 2 field distribution fail closed', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.status.outputType, type)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.status.publicationAuthorized, false)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
  }
})

test('C13 has no public anchors, routes, durations, CTA, media or heroes', async () => {
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((row) => row.selectedAnchor === false && row.coordinates == null), true)
    assert.equal(page.route, undefined)
    assert.equal(page.duration, undefined)
    assert.equal(page.cta, undefined)
    assert.equal(page.media, undefined)
    assert.equal(media.mediaAssets.length, 0)
    assert.equal(media.hero, undefined)
  }
})

test('C13 reader prose excludes backstage language', async () => {
  const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.doesNotMatch(collect(page.body).join('\n'), backstage)
  }
})

test('C13 field packs expose four source-bound questions in both languages', async () => {
  for (const [id, type] of rows.filter(([, type]) => type === 'field_verification_pack')) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.body.kind, type)
    assert.equal(page.body.publicSeed.knownNowTh.length > 0, true)
    assert.equal(page.body.publicSeed.needsFieldCheckTh.length, 4)
    assert.equal(page.body.localizedContent.en.publicSeed.known.length > 0, true)
    assert.equal(page.body.localizedContent.en.publicSeed.needsFieldCheck.length, 4)
  }
})

test('C13 geometry POI receipts remain discovery-only while canonical follow-ups are recorded', async () => {
  for (const [id] of rows) {
    const receipt = await load(path.join(release, 'research', id, 'geometry-poi-discovery-receipt.json'))
    assert.equal(receipt.safeguards.discoveryLeadOnly, true)
    assert.equal(receipt.safeguards.provesEntityIdentity, false)
    assert.equal(receipt.safeguards.provesOfficialBoundary, false)
    assert.equal(receipt.safeguards.provesAccessOrRoute, false)
    assert.equal(receipt.safeguards.selectedPublicAnchorCount, 0)
    assert.equal(receipt.canonicalFollowupBindings.length > 0, true)
  }
})

test('C13 receipts show real rounds and honest non-saturation', async () => {
  for (const [id] of rows) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const attempts = log.rounds.flatMap((round) => round.attempts)
    assert.ok(attempts.length >= 25)
    assert.ok(log.rounds.filter((round) => round.attempts.length).length >= 3)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
  }
})

test('C13 public source notes are bilingual and Thai gaps are reader-facing', async () => {
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.ok(page.evidence.sources.length > 0)
    for (const source of page.evidence.sources) {
      assert.equal(typeof source.supports, 'object')
      assert.match(source.supports.th, /[\u0E00-\u0E7F]/u)
      assert.ok(source.supports.en.trim())
    }
    assert.equal(page.quality.gaps.length, 5)
    page.quality.gaps.forEach((gap) => assert.match(gap.descriptionTh, /[\u0E00-\u0E7F]/u))
  }
})

test('C13 remediation keeps exact date and canonical source unions', async () => {
  const bkns = await load(path.join(release, 'research/bad402f0-c927-4ce6-89f9-7d44ea1b4ba3/source-ledger.json'))
  const footpath = bkns.sources.find((source) => source.sourceId === 'bkns-src-footpath')
  const orange = bkns.sources.find((source) => source.sourceId === 'bkns-src-orange')
  assert.equal(footpath.publishedDate, '2026-07-21')
  assert.match(footpath.evidenceLocator, /21 July 2026.*40%/u)
  assert.equal(orange.publishedDate, '2025-02-19')
  assert.match(orange.evidenceLocator, /19 February 2025/u)

  const bksrt = await load(path.join(release, 'research/3b120005-eb97-4244-b635-579c3abdfaa6/claim-ledger.json'))
  const campus = bksrt.claims.find((claim) => claim.claimId === 'bksrt-claim-campus')
  assert.deepEqual(new Set(campus.support.map((row) => row.sourceId)), new Set(['bksrt-src-campus', 'bksrt-src-bangkhen']))

  const bsn = await load(path.join(release, 'research/0983ac9a-9c34-4a84-a2c0-24df8fa2c20d/source-ledger.json'))
  const admin = bsn.sources.find((source) => source.sourceId === 'bsn-src-admin')
  assert.match(admin.canonicalUrl, /\/bangsue\/page\/sub\/23863\//u)
  assert.match(admin.title, /2569/u)
  assert.match(admin.evidenceLocator, /แขวงบางซื่อ/u)
  assert.match(admin.evidenceLocator, /แขวงวงศ์สว่าง/u)
  assert.doesNotMatch(JSON.stringify(admin), /FY2025|2568|PDF page 4/iu)
})

test('C13 English reader surfaces retain Thai originals and exclude search workflow language', async () => {
  const thaiOriginals = {
    'c76ad659-64bb-4525-bb00-016ea1e0855a': ['คลองบางขี้เก้ง', 'คลองบางขี้แก้ง', 'คลองบางด้วน', 'คลองทวีวัฒนา', 'ถนนหมู่บ้านเศรษฐกิจ'],
    'bad402f0-c927-4ce6-89f9-7d44ea1b4ba3': ['บางขุนนนท์', 'คลองบางขุนนนท์', 'คลองมอญ', 'สถานีบางขุนนนท์', 'วัดใหม่ยายแป้น'],
    'f26ef073-2efb-4447-a6bf-7314e273ee71': ['เขตบางเขน', 'แขวงอนุสาวรีย์', 'แขวงตลาดบางเขน', 'สถานีบางเขน', 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน'],
    '3b120005-eb97-4244-b635-579c3abdfaa6': ['สถานีบางเขน', 'สถานีวัดเสมียนนารี', 'พิพิธภัณฑ์ศิลปะไทยร่วมสมัย', 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน'],
    '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d': ['เขตบางซื่อ', 'แขวงบางซื่อ', 'ตำบลบางซ่อน', 'สถานีบางซ่อน', 'ตลาดบางซ่อน'],
  }
  const forbidden = /sharpens the search|validated interior search point|interior search point|organize fieldwork|ช่วยแยกคำค้น|wider colloquial area|พื้นที่กว้างกว่านั้น/iu
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const english = collect(page.body.localizedContent.en).join('\n')
    thaiOriginals[id].forEach((name) => assert.match(english, new RegExp(name, 'u')))
    assert.doesNotMatch(collect(page.body).join('\n'), forbidden)
  }
})

test('C13 entity heroes and label/reason rows keep exact canonical bindings in both languages', async () => {
  for (const [id, type] of rows.filter(([, type]) => type === 'entity_resolution_pack')) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: id, slug: page.locale.slug },
        language,
      })
      const claimMappings = language === 'th'
        ? page.evidence.claimSourceMap
        : page.body.localizedContent.en.claimTranslations
      const labelRow = story.evidencePack.knownItems[0]
      const reasonRow = story.evidencePack.reasonItems[0]
      assertCanonicalBinding({ row: labelRow, claimMappings, sources: page.evidence.sources, message: `${id}/${language}/label` })
      assertCanonicalBinding({ row: reasonRow, claimMappings, sources: page.evidence.sources, message: `${id}/${language}/reason` })
      assert.deepEqual(story.heroClaimIds, labelRow.claimIds, `${id}/${language}: hero claim projection`)
      assert.deepEqual(story.heroSourceIds, labelRow.sourceIds, `${id}/${language}: hero source projection`)
      assert.deepEqual(story.heroSourceRefs, labelRow.sourceRefs, `${id}/${language}: hero sourceRef projection`)
    }
  }
})

test('C13 first English hero mentions carry exact Thai originals without unsupported naming claims', async () => {
  const requirements = {
    'f26ef073-2efb-4447-a6bf-7314e273ee71': [
      /Kasetsart University \[มหาวิทยาลัยเกษตรศาสตร์\]/u,
    ],
    '3b120005-eb97-4244-b635-579c3abdfaa6': [
      /Bang Khen station \[สถานีบางเขน\]/u,
      /Wat Samian Nari station \[สถานีวัดเสมียนนารี\]/u,
      /MOCA Bangkok \[พิพิธภัณฑ์ศิลปะไทยร่วมสมัย\]/u,
      /Kasetsart University Bangkhen Campus \[มหาวิทยาลัยเกษตรศาสตร์ บางเขน\]/u,
    ],
  }
  for (const [id, patterns] of Object.entries(requirements)) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const story = outputDocumentToStory({ document: page, entry: { localeId: id, slug: page.locale.slug }, language: 'en' })
    patterns.forEach((pattern) => assert.match(story.thesis, pattern, `${id}: first hero mention`))
    const english = collect(page.body.localizedContent.en).join('\n')
    assert.doesNotMatch(english, /English styling.*Bangkhen|Bangkhen.*English styling/iu)
    assert.doesNotMatch(english, /not a second official station name/iu)
  }
})
