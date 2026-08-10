import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'
import { c9ReaderSourceCardIds } from '../scripts/wave-c9-source-notes.mjs'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const promotedBoundaryRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)

const locales = Object.freeze([
  ['d57b93f7-daf2-435d-88e5-cec5ddf0de62', 'talad-plu-south', 'field_verification_pack'],
  ['4e153a68-4296-4280-8840-9a71a15c116d', 'song-wat', 'source_limited_planning_draft'],
  ['ee4307fb-49b3-4ce2-bba9-41a7ddddca96', 'borom-sai-2-north', 'field_verification_pack'],
  ['6934fca9-cb88-46c5-b370-3f376e77aa34', 'bang-po', 'source_limited_planning_draft'],
  ['c403d27a-85e7-44d5-9e40-f26b7063b519', 'rama-3-west', 'field_verification_pack'],
])

const sourceDraftIds = new Set([
  '4e153a68-4296-4280-8840-9a71a15c116d',
  '6934fca9-cb88-46c5-b370-3f376e77aa34',
])

const rama3WestBrtSource = Object.freeze({
  localeId: 'c403d27a-85e7-44d5-9e40-f26b7063b519',
  sourceId: 'r3w-src-brt',
  url: 'https://btsapp1.bts.co.th/website/brt/routemap.html',
})

const forbiddenWorkflow = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const sortedUnique = (values) => [...new Set(values || [])].sort()
const loadLocale = async (localeId) => JSON.parse(
  await readFile(path.join(releaseRoot, 'locales', `${localeId}.json`), 'utf8'),
)
const loadResearchLedger = async (localeId, name) => JSON.parse(
  await readFile(path.join(releaseRoot, 'research', localeId, `${name}.json`), 'utf8'),
)
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  rank: document.locale.rank,
})

function canonicalSources(document, claimIds) {
  const byClaim = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  return sortedUnique(claimIds.flatMap((claimId) => {
    assert.ok(byClaim.has(claimId), `${document.locale.slug}: missing canonical claim ${claimId}`)
    return byClaim.get(claimId)
  }))
}

function assertBound(document, row, message) {
  assert.ok(row?.claimIds?.length, `${message}: claimIds`)
  assert.ok(row?.sourceIds?.length, `${message}: sourceIds`)
  assert.ok(row?.sourceRefs?.length, `${message}: sourceRefs`)
  const expected = canonicalSources(document, row.claimIds)
  assert.deepEqual(sortedUnique(row.sourceIds), expected, `${message}: canonical source union`)
  assert.deepEqual(
    sortedUnique(row.sourceRefs.map((ref) => ref.id)),
    expected,
    `${message}: adjacent source references`,
  )
  assert.ok(row.sourceRefs.every((ref) => /^https:\/\//u.test(ref.url)), `${message}: HTTPS references`)
}

function collectSourceIds(value, output = new Set(), seen = new WeakSet()) {
  if (Array.isArray(value)) {
    value.forEach((entry) => collectSourceIds(entry, output, seen))
    return output
  }
  if (!value || typeof value !== 'object') return output
  if (seen.has(value)) return output
  seen.add(value)
  for (const [key, entry] of Object.entries(value)) {
    if (key === 'sources' || key === 'sourceRefs' || key === 'release') continue
    if (key === 'sourceIds' && Array.isArray(entry)) entry.forEach((sourceId) => output.add(sourceId))
    else collectSourceIds(entry, output, seen)
  }
  return output
}

const contentProjection = (story, language) => ({
  thesis: story.thesis,
  quickAnswer: story.quickAnswer,
  facets: story.facets?.map(({ title, body }) => ({ title, body })),
  opening: {
    heading: story.opening?.heading,
    paragraphs: story.opening?.paragraphs?.[language]?.map((row) => row.text),
    honestNote: story.opening?.honestNote,
  },
  chapters: story.chapters?.map(({ kicker, title, body }) => ({ kicker, title, body })),
  respect: story.respect?.map(({ title, text }) => ({ title, text })),
  noticing: story.noticing?.map(({ title, text, detail }) => ({ title, text, detail })),
  faqs: story.faqs?.map(({ q, a }) => ({ q, a })),
  aftertaste: story.aftertaste,
  evidencePack: story.evidencePack && {
    knownItems: story.evidencePack.knownItems?.map((row) => row.text),
    reasonItems: story.evidencePack.reasonItems?.map((row) => row.text),
    safeItems: story.evidencePack.safeItems?.map((row) => row.text),
    questionItems: story.evidencePack.questionItems?.map((row) => row.text),
    nextItems: story.evidencePack.nextItems?.map((row) => row.text),
  },
  sourceNotes: story.sources?.map((row) => row.note?.[language] || row.note),
})

const sourceDraftMaterialRows = (story, language) => [
  {
    text: story.thesis,
    claimIds: story.heroClaimIds,
    sourceIds: story.heroSourceIds,
    sourceRefs: story.heroSourceRefs,
  },
  {
    text: story.quickAnswer,
    claimIds: story.quickAnswerClaimIds,
    sourceIds: story.quickAnswerSourceIds,
    sourceRefs: story.quickAnswerSourceRefs,
  },
  ...(story.facets || []),
  {
    text: story.opening?.heading,
    claimIds: story.opening?.headingClaimIds,
    sourceIds: story.opening?.headingSourceIds,
    sourceRefs: story.opening?.headingSourceRefs,
  },
  ...(story.opening?.paragraphs?.[language] || []),
  ...(story.chapters || []),
  ...(story.respect || []),
  ...(story.noticing || []),
  ...(story.faqs || []),
  {
    text: story.aftertaste,
    claimIds: story.aftertasteClaimIds,
    sourceIds: story.aftertasteSourceIds,
    sourceRefs: story.aftertasteSourceRefs,
  },
].filter((row) => row?.text || row?.body || row?.detail || row?.a || row?.title)

const normalizeProse = (value) => String(value || '')
  .toLocaleLowerCase()
  .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
  .trim()

test('C9 exact source cards are selected, bilingual, used and reader-facing', async () => {
  assert.deepEqual(Object.keys(c9ReaderSourceCardIds).sort(), locales.map(([id]) => id).sort())
  for (const [localeId, slug] of locales) {
    const document = await loadLocale(localeId)
    const expectedIds = [...c9ReaderSourceCardIds[localeId]].sort()
    assert.ok(expectedIds.length >= 3 && expectedIds.length <= 5, `${slug}: three-to-five cards`)
    assert.deepEqual(
      document.evidence.sources
        .filter((source) => source.sourceType.endsWith('__reader_card'))
        .map((source) => source.id)
        .sort(),
      expectedIds,
      `${slug}: card declaration`,
    )
    assert.ok(document.evidence.sources
      .filter((source) => !expectedIds.includes(source.id))
      .every((source) => source.sourceType.endsWith('__citation_only')), `${slug}: citation-only roles`)

    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.deepEqual(story.sources.map((source) => source.id).sort(), expectedIds, `${slug}/${language}: cards`)
      const usedSourceIds = collectSourceIds(story)
      for (const source of story.sources) {
        const raw = document.evidence.sources.find((row) => row.id === source.id)
        assert.equal(typeof raw?.supports, 'object', `${slug}/${source.id}: localized source note`)
        assert.match(raw.supports.th, /\p{Script=Thai}/u, `${slug}/${source.id}: Thai note`)
        assert.match(raw.supports.en, /[A-Za-z]/u, `${slug}/${source.id}: English note`)
        assert.match(source.url, /^https:\/\//u, `${slug}/${source.id}: HTTPS source card`)
        assert.ok(usedSourceIds.has(source.id), `${slug}/${language}/${source.id}: card supports public copy`)
      }
      assert.doesNotMatch(
        JSON.stringify(contentProjection(story, language)),
        forbiddenWorkflow,
        `${slug}/${language}: silent provenance`,
      )
    }
  }
})

test('C9 Rama 3-West uses the live operator station list and caps it to named stations', async () => {
  const [document, sourceLedger, claimLedger] = await Promise.all([
    loadLocale(rama3WestBrtSource.localeId),
    loadResearchLedger(rama3WestBrtSource.localeId, 'source-ledger'),
    loadResearchLedger(rama3WestBrtSource.localeId, 'claim-ledger'),
  ])
  const readerSource = document.evidence.sources.find((row) => row.id === rama3WestBrtSource.sourceId)
  assert.ok(readerSource, 'rama-3-west: BRT reader source exists')
  assert.equal(readerSource.url, rama3WestBrtSource.url)
  assert.notEqual(readerSource.url, 'https://www.bts.co.th/bus/bus-route.html')

  const source = sourceLedger.sources.find((row) => row.sourceId === rama3WestBrtSource.sourceId)
  assert.ok(source, 'rama-3-west: BRT canonical source exists')
  assert.equal(source.canonicalUrl, rama3WestBrtSource.url)
  assert.match(source.evidenceLocator, /Nararam 3 \(B5\).*Rama III Bridge \(B11\)/u)
  assert.deepEqual(source.claimCaps, ['named_operator_station_list'])
  assert.match(source.limitations.join(' '), /same-day operation/u)
  assert.match(source.limitations.join(' '), /continuous step-free final mile and return/u)

  const claim = claimLedger.claims.find((row) => row.claimId === 'r3w-claim-brt-cap')
  assert.ok(claim, 'rama-3-west: bounded BRT claim exists')
  assert.deepEqual(claim.support.map((row) => row.sourceId), [rama3WestBrtSource.sourceId])
  assert.match(claim.claimCap, /named stations only/u)
  assert.match(claim.claimCap, /no same-day service/u)

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const card = story.sources.find((row) => row.id === rama3WestBrtSource.sourceId)
    assert.equal(card?.url, rama3WestBrtSource.url, `rama-3-west/${language}: live BRT card`)
    const visible = JSON.stringify(contentProjection(story, language))
    assert.match(visible, language === 'th' ? /สถานีนราราม 3/u : /Nararam 3/u)
    assert.match(visible, language === 'th' ? /สถานีสะพานพระราม 3/u : /Rama III Bridge/u)
  }
})

test('C9 field packs bind every factual and decision row to exact canonical sources', async () => {
  for (const [localeId, slug, outputType] of locales.filter(([, , type]) => type !== 'source_limited_planning_draft')) {
    const document = await loadLocale(localeId)
    assert.equal(document.status.outputType, outputType)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      for (const key of ['knownItems', 'reasonItems', 'safeItems', 'nextItems']) {
        for (const [index, row] of (story.evidencePack[key] || []).entries()) {
          assertBound(document, row, `${slug}/${language}/${key}/${index}`)
        }
      }
      assert.equal(story.routeGuide.options.length, 0, `${slug}/${language}: no route options`)
      assert.deepEqual(story.trip.steps[language] || [], [], `${slug}/${language}: no trip steps`)
    }
  }
})

test('C9 source-limited stories retain exact citations on all material reader surfaces', async () => {
  for (const [localeId, slug] of locales.filter(([id]) => sourceDraftIds.has(id))) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      for (const [index, row] of sourceDraftMaterialRows(story, language).entries()) {
        assertBound(document, row, `${slug}/${language}/material/${index}`)
      }
      assert.equal(story.faqs.length, 4, `${slug}/${language}: four decision FAQs`)
      assert.deepEqual(story.routeGuide.options, [], `${slug}/${language}: route withheld`)
      assert.deepEqual(story.trip.steps[language], [], `${slug}/${language}: trip steps withheld`)
      assert.equal(story.meta.recommendedDuration, null, `${slug}/${language}: no invented duration`)
      const modules = language === 'th'
        ? document.body.supportedModules
        : document.body.localizedContent.en.supportedModules
      assert.equal(modules.routeDraft.routeWithheld, true, `${slug}/${language}: raw route withheld`)
      assert.equal(modules.routeDraft.mapNoteCitationPlacement, 'route_option', `${slug}/${language}: governed map note`)
      const mapClaimIds = modules.routeDraft.claimRefs.mapNote
      assert.ok(mapClaimIds.length, `${slug}/${language}: map-note claims`)
      assert.deepEqual(
        sortedUnique(modules.routeDraft.sourceRefs.mapNote),
        canonicalSources(document, mapClaimIds),
        `${slug}/${language}: map-note canonical union`,
      )
    }
  }
})

test('C9 decision facets use the intended semantic claims, not positional source slices', async () => {
  const expected = {
    '4e153a68-4296-4280-8840-9a71a15c116d': [
      ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
      ['swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
      ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
      ['swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
      ['swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
    ],
    '6934fca9-cb88-46c5-b370-3f376e77aa34': [
      ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
      ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
      ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
      ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
      ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
    ],
  }
  for (const [localeId, slug] of locales.filter(([id]) => sourceDraftIds.has(id))) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.deepEqual(
        story.facets.map((row) => row.claimIds),
        expected[localeId],
        `${slug}/${language}: semantic facet bindings`,
      )
    }
  }
})

test('C9 English copy retains source-given Thai names and openings do not duplicate chapters', async () => {
  const requiredEnglishNames = {
    'd57b93f7-daf2-435d-88e5-cec5ddf0de62': [
      'Talat Phlu market (ตลาดพลู)',
      'Talat Phlu railway station (สถานีรถไฟตลาดพลู)',
      'Talat Phlu BTS station (สถานีตลาดพลู)',
      'Bangkok Yai canal (คลองบางกอกใหญ่)',
    ],
    '4e153a68-4296-4280-8840-9a71a15c116d': [
      'Song Wat (ทรงวาด)',
      'Song Wat Road (ถนนทรงวาด)',
    ],
    'ee4307fb-49b3-4ce2-bba9-41a7ddddca96': [
      'Borommaratchachonnani Road (ถนนบรมราชชนนี)',
      'Phutthamonthon Sai 2 (ถนนพุทธมณฑลสาย 2)',
      'bus route 1-4 (รถประจำทางสาย 1-4)',
    ],
    '6934fca9-cb88-46c5-b370-3f376e77aa34': [
      'Bang Pho (บางโพ)',
      'Chulalongkorn University (จุฬาลงกรณ์มหาวิทยาลัย)',
      'Thai PBS (ไทยพีบีเอส)',
      'Bang Pho station (สถานีบางโพ)',
    ],
    'c403d27a-85e7-44d5-9e40-f26b7063b519': [
      'Rama III Road (ถนนพระรามที่ 3)',
      'Thanon Tok (ถนนตก)',
      'Chuea Phloeng (ถนนเชื้อเพลิง)',
      'Bangkok BRT (รถโดยสารด่วนพิเศษ BRT)',
    ],
  }

  for (const [localeId, slug] of locales) {
    const document = await loadLocale(localeId)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const visible = JSON.stringify(contentProjection(story, 'en'))
    for (const name of requiredEnglishNames[localeId]) {
      assert.ok(visible.includes(name), `${slug}: missing Thai original for ${name}`)
    }
    if (!sourceDraftIds.has(localeId)) continue
    const openings = story.opening.paragraphs.en.map((row) => normalizeProse(row.text))
    const chapters = story.chapters.map((row) => normalizeProse(row.body))
    for (const [openingIndex, opening] of openings.entries()) {
      for (const [chapterIndex, chapter] of chapters.entries()) {
        assert.notEqual(opening, chapter, `${slug}: opening ${openingIndex} duplicates chapter ${chapterIndex}`)
        assert.ok(
          !opening.includes(chapter) && !chapter.includes(opening),
          `${slug}: opening ${openingIndex} substantially reuses chapter ${chapterIndex}`,
        )
      }
    }
  }
})

test('C9 remains fail-closed with exact promoted boundaries and no ungated media', async () => {
  for (const [localeId, slug, outputType] of locales) {
    const document = await loadLocale(localeId)
    assert.equal(document.status.outputType, outputType)
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.publicationAuthorized, false)
    assert.equal(document.status.indexPolicy, 'noindex')
    assert.equal(document.status.promotionRequired, true)
    assert.equal(document.media?.hero, undefined, `${slug}: hero withheld`)
    const [packaged, promoted] = await Promise.all([
      readFile(path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)),
      readFile(path.join(promotedBoundaryRoot, `${localeId}.geojson`)),
    ])
    assert.deepEqual(packaged, promoted, `${slug}: exact promoted boundary bytes`)
  }
})
