import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  normalizeEvidenceItems,
  outputDocumentToStory,
} from '../src/reader-data.js'
import { normalizeReleaseLocale } from '../src/prototype-release.js'
import { publicContainmentPolicyIssue } from '../scripts/spatial-publication-policy.mjs'

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const workingRoot = join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)

const localeIds = {
  wang: 'ace339cf-74c1-430e-919e-480934a78c6f',
  yak: '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  sam: 'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  ratchaprasong: '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  sathu: 'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  klong: 'e72716f7-5237-4aa7-aa09-c213fdae78fb',
  somanas: '4799a097-2826-41c1-94c3-3cdd193ed0e6',
  kasetsart: 'b0f6b251-46cc-4704-9b60-d8b318fbd094',
  ratchayothin: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d',
  deves: '8ddb4be2-e46b-464f-8ed9-0c66ab8e0913',
}

const normalIds = [
  localeIds.wang,
  localeIds.sam,
  localeIds.ratchaprasong,
  localeIds.sathu,
  localeIds.somanas,
  localeIds.kasetsart,
  localeIds.ratchayothin,
]

const packIds = [localeIds.yak, localeIds.klong, localeIds.deves]
const allIds = [...normalIds, ...packIds]

async function loadLocale(localeId) {
  return JSON.parse(await readFile(join(workingRoot, 'locales', `${localeId}.json`), 'utf8'))
}

function entryFor(document) {
  return {
    localeId: document.locale.localeId,
    slug: document.locale.slug,
    name: document.locale.name,
    releaseId: document.releaseId,
  }
}

function renderEvidenceRows(items) {
  return renderToStaticMarkup(
    React.createElement(
      'ul',
      null,
      items.map((item, index) => React.createElement(
        'li',
        { key: `${item.text}-${index}` },
        React.createElement('p', null, item.text),
        item.sourceRefs.map((source) => React.createElement(
          'a',
          { key: source.id, href: source.url },
          source.title,
        )),
      )),
    ),
  )
}

test('evidence-pack arrays normalize to render-safe rows with visible list separation', async () => {
  const expected = new Map([
    [localeIds.yak, { field: 'knownItems', count: 10 }],
    [localeIds.klong, { field: 'safeItems', count: 4 }],
    [localeIds.deves, { field: 'knownItems', count: 5 }],
  ])

  for (const [localeId, expectation] of expected) {
    const document = await loadLocale(localeId)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'th' })
    const rows = story.evidencePack[expectation.field]
    assert.equal(rows.length, expectation.count, document.locale.slug)
    assert.ok(rows.every((row) => typeof row.text === 'string' && row.text.trim()))
    assert.ok(rows.every((row) => Array.isArray(row.sourceIds) && Array.isArray(row.sourceRefs)))
    const markup = renderEvidenceRows(rows)
    assert.equal((markup.match(/<li>/g) || []).length, expectation.count)
    assert.doesNotMatch(markup, /\[object Object\]/)
  }
})

test('minimal React regression covers object-array and string-array normalization', () => {
  const sources = [
    { id: 's1', title: 'Source one', publisher: 'Publisher', url: 'https://example.com/one' },
  ]
  const claimMappings = [
    { claimId: 'c1', claimText: 'legacy string', sourceIds: ['s1'] },
  ]
  const objectRows = normalizeEvidenceItems([
    { text: 'one', sourceIds: ['s1'] },
    { text: 'two', sourceIds: [] },
  ], { claimMappings, sources })
  const stringRows = normalizeEvidenceItems(['legacy string', 'another'], { claimMappings, sources })

  assert.equal((renderEvidenceRows(objectRows).match(/<li>/g) || []).length, 2)
  assert.equal((renderEvidenceRows(stringRows).match(/<li>/g) || []).length, 2)
  assert.equal(stringRows[0].sourceRefs[0].url, 'https://example.com/one')
})

test('all seven normal stories retain adjacent working citations in Thai and English', async () => {
  for (const localeId of normalIds) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.ok(story.opening.paragraphs[language].length >= 2, `${document.locale.slug}:${language}`)
      assert.ok(
        story.opening.paragraphs[language].every((paragraph) => paragraph.sourceRefs.length > 0),
        `${document.locale.slug}:${language}: opening citation`,
      )
      assert.ok(
        story.chapters.every((chapter) => chapter.sourceRefs.length > 0),
        `${document.locale.slug}:${language}: chapter citation`,
      )
      const emitted = [
        ...story.opening.paragraphs[language].flatMap((paragraph) => paragraph.sourceRefs),
        ...story.chapters.flatMap((chapter) => chapter.sourceRefs),
      ]
      assert.ok(emitted.every((source) => new URL(source.url).protocol === 'https:'))
      const citationMarkup = renderToStaticMarkup(React.createElement(
        'div',
        null,
        emitted.map((source, index) => React.createElement('a', { key: `${source.id}-${index}`, href: source.url }, source.title)),
      ))
      assert.equal((citationMarkup.match(/<a /g) || []).length, emitted.length)
    }
  }
})

test('English localization preserves claim, route, limitation and safety parity for all ten locales', async () => {
  for (const localeId of allIds) {
    const document = await loadLocale(localeId)
    const english = document.body.localizedContent?.en
    assert.ok(english, `${document.locale.slug}: English localization`)
    assert.deepEqual(document.locale.availableLanguages, ['th', 'en'])

    const thaiClaimById = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row]))
    assert.deepEqual(
      english.claimTranslations.map((row) => row.claimId).sort(),
      [...thaiClaimById.keys()].sort(),
      `${document.locale.slug}: claim IDs`,
    )
    for (const claim of english.claimTranslations) {
      assert.deepEqual(
        [...claim.sourceIds].sort(),
        [...thaiClaimById.get(claim.claimId).sourceIds].sort(),
        `${document.locale.slug}:${claim.claimId}: source IDs`,
      )
    }

    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.indexPolicy, 'noindex')
    assert.equal(document.status.publicationAuthorized, false)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    assert.equal(story.release.outputType, document.status.outputType)
    assert.equal(story.release.publicationAuthorized, false)

    if (document.body.kind === 'source_limited_planning_draft') {
      const thaiStops = document.body.supportedModules.routeDraft.stops
      const englishStops = english.supportedModules.routeDraft.stops
      assert.deepEqual(englishStops.map((row) => row.candidateId), thaiStops.map((row) => row.candidateId))
      for (let index = 0; index < thaiStops.length; index += 1) {
        assert.deepEqual(englishStops[index].sourceIds, thaiStops[index].sourceIds)
      }
      assert.equal(english.limitations.length, document.body.limitationsTh.length)
    } else {
      assert.equal(story.chapters.length, 0)
      assert.equal(story.meta.recommendedDuration, null)
      assert.ok(story.evidencePack.knownItems.length > 0)
    }
  }
})

test('release mapping exposes English only when a locale declares reviewed English content', () => {
  const base = {
    localeId: localeIds.wang,
    rank: 10,
    slug: 'wang-lang',
    displayTitle: { th: 'วังหลัง', en: 'Wang Lang' },
    contentPath: `locales/${localeIds.wang}.json`,
    boundaryPath: `boundaries/${localeIds.wang}.geojson`,
    outputType: 'source_limited_planning_draft',
    rendererVariant: 'source_limited',
  }
  assert.equal(normalizeReleaseLocale(base, 'test-release').documents.en, null)
  assert.equal(
    normalizeReleaseLocale({ ...base, availableLanguages: ['th', 'en'] }, 'test-release').documents.en,
    `/data/releases/test-release/locales/${localeIds.wang}.json`,
  )
})

test('REGENERATE_REQUIRED geometry blocks positive public containment language', async () => {
  assert.deepEqual(
    publicContainmentPolicyIssue('REGENERATE_REQUIRED', {
      routeDraft: { mapNote: 'จุดแวะทั้งห้าอยู่ในพื้นที่อ้างอิงระดับจุด' },
    })?.code,
    'REGENERATE_REQUIRED_PUBLIC_CONTAINMENT_ASSERTION',
  )
  assert.equal(
    publicContainmentPolicyIssue('READY', {
      routeDraft: { mapNote: 'จุดแวะทั้งห้าอยู่ในพื้นที่อ้างอิงระดับจุด' },
    }),
    null,
  )
  const sam = await loadLocale(localeIds.sam)
  assert.equal(publicContainmentPolicyIssue('REGENERATE_REQUIRED', sam.body), null)
})

test('reader-visible C1+C2 bytes contain no remediation-history or overclaim phrases', async () => {
  const forbidden = /source ledger|claim maps?|explicitly mapped claims?|จับคู่แหล่งแบบ\s*explicit|ตัดข้ออ้าง|ถูกถอดจากวง|ประมาณ\s*8\s*เมตร|เวลาแห่งศรัทธา|รักษาเวลาของศรัทธา|สถาบันศาสนาที่กำลังทำหน้าที่/iu
  for (const localeId of allIds) {
    const document = await loadLocale(localeId)
    assert.doesNotMatch(JSON.stringify(document.body), forbidden, document.locale.slug)
  }
})

test('normal visit UI uses reader-facing language rather than internal review workflow', async () => {
  const appSource = await readFile(join(projectRoot, 'src', 'App.jsx'), 'utf8')
  const contentSource = await readFile(join(projectRoot, 'src', 'content.js'), 'utf8')
  const publicRouteUi = `${appSource}\n${contentSource}`
  for (const forbidden of ['ร่างที่ยังไม่ยืนยัน', 'Unverified draft', 'verified itinerary', 'Stop containment', 'ไม่ใช่ itinerary']) {
    assert.ok(!publicRouteUi.includes(forbidden), `internal route workflow leaked: ${forbidden}`)
  }
  assert.ok(appSource.includes('ลำดับที่ปรับตามสภาพจริงได้'))
  assert.ok(appSource.includes('A visit outline you can adapt on the day'))
})

const c2Ids = [
  localeIds.klong,
  localeIds.somanas,
  localeIds.kasetsart,
  localeIds.ratchayothin,
  localeIds.deves,
]

function flattenStrings(value, output = []) {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((row) => flattenStrings(row, output))
  else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, row]) => {
      if (!['claimIds', 'sourceIds', 'sourceRefs'].includes(key)) flattenStrings(row, output)
    })
  }
  return output
}

function visibleReaderStrings(story) {
  return flattenStrings([
    story.thesis,
    story.quickAnswer,
    story.facets,
    story.audience,
    story.opening,
    story.chapters,
    story.routeGuide,
    story.trip,
    story.respect,
    story.noticing,
    story.faqs,
    story.aftertaste,
    story.evidencePack,
    story.sources.map((source) => source.note),
  ])
}

const c2ActiveRouteIds = [localeIds.kasetsart, localeIds.ratchayothin]

function rawC2BindingSurfaces(document, language) {
  const modules = language === 'th'
    ? document.body.supportedModules
    : document.body.localizedContent.en.supportedModules
  const rows = []
  const add = (id, text, claimIds, sourceIds) => rows.push({ id, text, claimIds, sourceIds })

  for (const row of modules.noticingDraft) {
    add(`noticing:${row.noticingId}`, `${row.title}\n${row.detail}`, row.claimIds, row.sourceIds)
  }
  for (const row of modules.comfortRespectDraft.items) {
    add(`respect:${row.respectId}`, `${row.title}\n${row.note}`, row.claimIds, row.sourceIds)
  }
  for (const row of modules.routeDraft.stops) {
    add(`stop:${row.candidateId}`, `${row.role} · ${row.name} · ${row.detail}`, row.claimRefs, row.sourceRefs)
  }
  add(
    'route:map-note',
    modules.routeDraft.mapNote,
    modules.routeDraft.claimRefs.mapNote,
    modules.routeDraft.sourceRefs.mapNote,
  )
  for (const field of ['arrival', 'timing', 'friction']) {
    add(`route:${field}`, modules.routeDraft[field], modules.routeDraft.claimRefs[field], modules.routeDraft.sourceRefs[field])
  }
  add(
    'decision:recommendedDuration',
    modules.decision.recommendedDuration,
    modules.decision.claimRefs.recommendedDuration,
    modules.decision.sourceRefs.recommendedDuration,
  )
  add('story:headline', modules.story.headline, modules.story.claimRefs.headline, modules.story.sourceRefs.headline)
  add('story:aftertaste', modules.story.aftertaste, modules.story.claimRefs.aftertaste, modules.story.sourceRefs.aftertaste)
  return rows
}

function projectedC2BindingSurfaces(story, language) {
  return [
    ...story.noticing.map((row) => ({ ...row, id: `noticing:${row.id}`, text: `${row.title}\n${row.detail}` })),
    ...story.respect.map((row) => ({ ...row, id: `respect:${row.id}`, text: `${row.title}\n${row.body}` })),
    ...story.trip.steps[language].map((row) => ({ ...row, id: `stop:${row.id}` })),
    ...story.routeGuide.options.map((row) => ({ ...row, id: `route:${row.id}`, text: row.note })),
    {
      id: 'route:friction',
      text: story.trip.friction,
      claimIds: story.trip.frictionClaimIds,
      sourceIds: story.trip.frictionSourceIds,
      sourceRefs: story.trip.frictionSourceRefs,
    },
    {
      id: 'decision:recommendedDuration',
      text: story.meta.recommendedDuration,
      claimIds: story.meta.recommendedDurationClaimIds,
      sourceIds: story.meta.recommendedDurationSourceIds,
      sourceRefs: story.meta.recommendedDurationSourceRefs,
    },
    {
      id: 'story:headline',
      text: story.opening.heading,
      claimIds: story.opening.headingClaimIds,
      sourceIds: story.opening.headingSourceIds,
      sourceRefs: story.opening.headingSourceRefs,
    },
    {
      id: 'story:aftertaste',
      text: story.aftertaste,
      claimIds: story.aftertasteClaimIds,
      sourceIds: story.aftertasteSourceIds,
      sourceRefs: story.aftertasteSourceRefs,
    },
  ]
}

test('active C2 routes preserve all 88 declared surface bindings without skip-on-missing', async () => {
  let projectedSurfaceCount = 0
  for (const localeId of c2ActiveRouteIds) {
    const document = await loadLocale(localeId)
    const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const rawRows = rawC2BindingSurfaces(document, language)
      const projectedRows = projectedC2BindingSurfaces(story, language)
      assert.equal(rawRows.length, 22, `${document.locale.slug}:${language}: raw binding surfaces`)
      assert.equal(projectedRows.length, rawRows.length, `${document.locale.slug}:${language}: projected binding surfaces`)
      const projectedById = new Map(projectedRows.map((row) => [row.id, row]))
      assert.equal(projectedById.size, projectedRows.length, `${document.locale.slug}:${language}: unique projected surface IDs`)

      for (const raw of rawRows) {
        const pointer = raw.id
        assert.ok(raw.text?.trim(), `${document.locale.slug}:${language}:${pointer}: raw text`)
        assert.ok(raw.claimIds?.length, `${document.locale.slug}:${language}:${pointer}: raw claimIds`)
        const expected = [...new Set(raw.claimIds.flatMap((claimId) => canonical.get(claimId) || []))].sort()
        assert.deepEqual([...new Set(raw.sourceIds || [])].sort(), expected, `${document.locale.slug}:${language}:${pointer}: raw sourceIds`)
        const projected = projectedById.get(pointer)
        assert.ok(projected, `${document.locale.slug}:${language}:${pointer}: projected surface missing`)
        assert.ok(projected.text?.trim(), `${document.locale.slug}:${language}:${pointer}: projected text`)
        assert.deepEqual(projected.claimIds, raw.claimIds, `${document.locale.slug}:${language}:${pointer}: claimIds`)
        assert.deepEqual([...new Set(projected.sourceIds || [])].sort(), expected, `${document.locale.slug}:${language}:${pointer}: sourceIds`)
        assert.deepEqual(
          [...new Set((projected.sourceRefs || []).map((row) => row.id))].sort(),
          expected,
          `${document.locale.slug}:${language}:${pointer}: sourceRefs`,
        )
        assert.ok((projected.sourceRefs || []).every((row) => new URL(row.url).protocol === 'https:'))
      }
      projectedSurfaceCount += projectedRows.length
    }
  }
  assert.equal(projectedSurfaceCount, 88)
})

test('production renderer places citations beside every C2 binding-bearing surface family', async () => {
  const appSource = await readFile(join(projectRoot, 'src', 'App.jsx'), 'utf8')
  for (const requiredSnippet of [
    'CitationLinks refs={item.sourceRefs} lang={lang}',
    'CitationLinks refs={step.sourceRefs} lang={lang}',
    'CitationLinks refs={option.sourceRefs} lang={lang}',
    'CitationLinks refs={story.trip.frictionSourceRefs} lang={lang}',
    'CitationLinks refs={story.opening.headingSourceRefs} lang={lang}',
    'CitationLinks refs={story.aftertasteSourceRefs} lang={lang}',
  ]) {
    assert.ok(appSource.includes(requiredSnippet), `missing renderer citation contract: ${requiredSnippet}`)
  }
  assert.ok(appSource.includes('<CitationLinks refs={item.sourceRefs} lang={lang} /></span>'), 'duration metadata citation missing')
})

test('C2 entity packs expose only the intended bound reader rows', async () => {
  const klong = await loadLocale(localeIds.klong)
  const deves = await loadLocale(localeIds.deves)
  for (const language of ['th', 'en']) {
    const klongStory = outputDocumentToStory({ document: klong, entry: entryFor(klong), language })
    assert.deepEqual(klongStory.evidencePack.knownItems.map((row) => row.claimIds), [['klong-claim-official-canal']])
    assert.deepEqual(klongStory.evidencePack.reasonItems.map((row) => row.claimIds), [['klong-claim-official-canal']])
    assert.deepEqual(
      klongStory.evidencePack.safeItems.map((row) => row.claimIds[0]),
      ['klong-claim-endpoints', 'klong-claim-water-gate', 'klong-claim-historic-network', 'klong-claim-same-name'],
    )

    const devesStory = outputDocumentToStory({ document: deves, entry: entryFor(deves), language })
    assert.equal(devesStory.evidencePack.safeItems.length, 1)
    assert.deepEqual(devesStory.evidencePack.safeItems[0].claimIds, [
      'deves-claim-broad-profile',
      'deves-claim-market-history',
      'deves-claim-thesis-scope',
      'deves-claim-current-institution',
      'deves-claim-traffic',
    ])
    assert.equal(devesStory.evidencePack.safeItems[0].sourceRefs.length, 5)
  }
})

test('C2 source cards are concise, bilingual, place-led and limited to used public sources', async () => {
  const forbidden = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
  let noteCount = 0
  for (const localeId of c2Ids) {
    const document = await loadLocale(localeId)
    const usedSourceIds = new Set(document.evidence.claimSourceMap.flatMap((row) => row.sourceIds))
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'th' })
    assert.ok(story.sources.length >= 3 && story.sources.length <= 5, document.locale.slug)
    for (const source of story.sources) {
      noteCount += 1
      assert.ok(usedSourceIds.has(source.id), `${document.locale.slug}:${source.id}: unused source card`)
      assert.equal(typeof source.note, 'object')
      assert.ok(source.note.th?.trim())
      assert.ok(source.note.en?.trim())
      assert.notEqual(source.note.th, source.note.en)
      assert.doesNotMatch(source.note.th, forbidden)
      assert.doesNotMatch(source.note.en, forbidden)
    }
  }
  assert.equal(noteCount, 25)
})

test('C2 first substantive English mentions retain source-given Thai originals', async () => {
  const expected = {
    [localeIds.klong]: [
      ['Khlong Khanom Chin', 'คลองขนมจีน'],
      ['Bangkok Noi District', 'เขตบางกอกน้อย'],
      ['Chao Phraya River', 'แม่น้ำเจ้าพระยา'],
      ['Khlong Bangkok Noi', 'คลองบางกอกน้อย'],
      ['Wat Dusidaram', 'วัดดุสิดาราม'],
      ['Sena district', 'อำเภอเสนา'],
      ['Phra Nakhon Si Ayutthaya', 'จังหวัดพระนครศรีอยุธยา'],
    ],
    [localeIds.somanas]: [
      ['Wat Somanas Ratchaworawihan', 'วัดโสมนัสราชวรวิหาร'],
      ['Queen Somanass Waddhanawathy', 'สมเด็จพระนางเจ้าโสมนัสวัฒนาวดี'],
      ['King Rama IV', 'รัชกาลที่ 4'],
      ['Wat Somanas Wihan', 'วัดโสมนัสวิหาร'],
      ['Pom Prap Sattru Phai', 'เขตป้อมปราบศัตรูพ่าย'],
      ['Dhammayut', 'ธรรมยุต'],
    ],
    [localeIds.kasetsart]: [
      ['Bangkhen campus', 'มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตบางเขน'],
      ['Ngam Wong Wan Road', 'ถนนงามวงศ์วาน'],
      ['Kasetsart University station', 'สถานีมหาวิทยาลัยเกษตรศาสตร์'],
      ['Chuang Kasetsilpakan Building', 'อาคารช่วงเกษตรศิลปการ'],
      ['60th Anniversary Kasetsart University Insect Museum', 'อาคารพิพิธภัณฑ์แมลง 60 ปี มหาวิทยาลัยเกษตรศาสตร์'],
      ['Kaset Fair', 'งานเกษตรแฟร์'],
      ['Phahonyothin gate', 'ประตูพหลโยธิน'],
    ],
    [localeIds.ratchayothin]: [
      ['Ratchayothin station', 'สถานีรัชโยธิน'],
      ['Phahonyothin 24', 'สถานีพหลโยธิน 24'],
      ['Sena Nikhom', 'สถานีเสนานิคม'],
      ['Kasetsart University', 'สถานีมหาวิทยาลัยเกษตรศาสตร์'],
      ['Major Cineplex Ratchayothin', 'เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน'],
      ['Elephant Tower', 'ตึกช้าง'],
      ['Ratchayothin intersection', 'แยกรัชโยธิน'],
      ['SCB Park Plaza', 'รัชโยธิน'],
    ],
    [localeIds.deves]: [
      ['Thewet', 'เทเวศร์'],
      ['Thewet Market', 'ตลาดเทเวศร์'],
      ['Samsen Road', 'ถนนสามเสน'],
      ['Rajamangala University of Technology Phra Nakhon', 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร'],
      ['Yaek Thewet', 'แยกเทเวศร์'],
    ],
  }

  for (const [localeId, names] of Object.entries(expected)) {
    const document = await loadLocale(localeId)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const strings = visibleReaderStrings(story)
    for (const [english, thai] of names) {
      const first = strings.find((row) => row.includes(english))
      assert.ok(first, `${document.locale.slug}: missing ${english}`)
      assert.match(first, new RegExp(thai), `${document.locale.slug}: ${english} must carry ${thai} at first mention`)
    }
  }
})
