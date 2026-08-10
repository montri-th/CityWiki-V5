import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'
import {
  c4ReaderSourceCardCount,
  c4ReaderSourceCardCoverage,
  c4SourceNoteCount,
  c4SourceNoteCoverage,
  localizeC4SourceNote,
} from '../scripts/wave-c4-source-notes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const ids = [
  '3849d312-d297-4d07-b469-6b7a0e926a10',
  '9a33a462-7ec6-427a-b5b4-ffc7517112b8',
  'c3662aa6-192e-4651-94c3-2b1359e916ca',
  'd9ab50f5-cb58-404f-b1eb-8c3ee81d04f6',
  'f94dc953-a4c1-473e-9ca8-874fb2bccbb5',
]
const deadBanDitShortUrl = 'https://www.dit.go.th/th/market/2383/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B8%B4%E0%B9%89%E0%B8%87'
const liveBanDitCanonicalUrl = 'https://www.dit.go.th/th/market/2383/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87/%E0%B8%81%E0%B8%A3-%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5-%E0%B8%87/'
const loadLocale = async (id) => JSON.parse(await readFile(path.join(release, 'locales', `${id}.json`), 'utf8'))
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  displayTitle: document.locale.name,
  outputType: document.status.outputType,
  rendererVariant: document.status.rendererVariant,
})
const unique = (values) => [...new Set(values || [])]
const sameSet = (left, right) => {
  const a = unique(left).sort()
  const b = unique(right).sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const canonicalSourcesFor = (document, claimIds, language = 'th') => {
  const claims = language === 'en'
    ? document.body.localizedContent.en.claimTranslations
    : document.evidence.claimSourceMap
  const byId = new Map(claims.map((claim) => [claim.claimId, claim]))
  return unique((claimIds || []).flatMap((claimId) => byId.get(claimId)?.sourceIds || []))
}

test('C4 exact production projections pass silent-provenance v3 in both languages', () => {
  const result = spawnSync(
    process.execPath,
    [
      path.join(root, 'scripts/audit-reader-silent-provenance.mjs'),
      `--release=${release}`,
      `--locale=${ids.join(',')}`,
    ],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(result.status, 0, result.stdout || result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.passed, true)
  assert.equal(report.checkedLocaleCount, 5)
  assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  assert.ok(report.rows.every((row) => row.issueCount === 0))
})

test('C4 reader copy stays direct while every locale remains fail closed', async () => {
  const backstage = /\b(?:verified|confirmed|unverified|evidence|dataset|cell|grain|field-timed|supported story scope|inspected official page|retained evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง|ชุดข้อมูล|เซลล์|ขอบเขตเนื้อหา/iu
  for (const id of ids) {
    const document = await loadLocale(id)
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.publicationAuthorized, false)
    assert.equal(document.status.indexPolicy, 'noindex')
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const readerFields = [
        story.thesis,
        ...(story.facets || []).flatMap((row) => [row.title, row.body]),
        ...(story.opening?.paragraphs?.[language] || []).map((row) => row.text),
        ...(story.chapters || []).flatMap((row) => [row.kicker, row.title, row.body, row.respectNote]),
        ...(story.evidencePack?.knownItems || []).map((row) => row.text),
        ...(story.evidencePack?.reasonItems || []).map((row) => row.text),
        ...(story.evidencePack?.safeItems || []).map((row) => row.text),
        ...(story.evidencePack?.questionItems || []).map((row) => row.text),
        ...(story.evidencePack?.nextItems || []).map((row) => row.text),
        ...(story.faqs || []).flatMap((row) => [row.q, row.a]),
        story.review?.scopeNote,
        ...(story.review?.limitations || []),
      ].filter(Boolean).join('\n')
      assert.doesNotMatch(readerFields, backstage, `${document.locale.slug}:${language}`)
    }
  }
})

test('C4 English localization preserves exact claim IDs and source bindings', async () => {
  for (const id of ids) {
    const document = await loadLocale(id)
    const thaiRows = document.evidence.claimSourceMap
    const englishRows = document.body.localizedContent.en.claimTranslations
    assert.deepEqual(englishRows.map((row) => row.claimId), thaiRows.map((row) => row.claimId), document.locale.slug)
    for (const english of englishRows) {
      const thai = thaiRows.find((row) => row.claimId === english.claimId)
      assert.ok(thai, `${document.locale.slug}:${english.claimId}`)
      assert.deepEqual(english.sourceIds, thai.sourceIds, `${document.locale.slug}:${english.claimId}:sources`)
    }
  }
})

test('C4 entity identity and why-it-matters rows bind exact canonical unions in TH and EN', async () => {
  const expected = new Map([
    [ids[1], {
      label: ['lad-claim-unresolved'],
      reason: ['lad-claim-unresolved'],
    }],
    [ids[2], {
      label: ['tob-claim-unresolved'],
      reason: ['tob-claim-unresolved'],
    }],
    [ids[4], {
      label: ['south-claim-unresolved'],
      reason: ['south-claim-unresolved', 'south-claim-watdao-address'],
    }],
  ])

  for (const [id, bindings] of expected) {
    const document = await loadLocale(id)
    for (const language of ['th', 'en']) {
      const rawSeed = language === 'th'
        ? document.body.publicSeed
        : document.body.localizedContent.en.publicSeed
      const rawLabel = language === 'th' ? rawSeed.labelInDatasetTh : rawSeed.label
      const rawReason = language === 'th' ? rawSeed.whyResolutionMattersTh : rawSeed.reason
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })

      for (const [surface, rawRow, expectedClaimIds, projectedRow] of [
        ['label', rawLabel, bindings.label, story.evidencePack.knownItems[0]],
        ['reason', rawReason, bindings.reason, story.evidencePack.reasonItems[0]],
      ]) {
        const expectedSourceIds = canonicalSourcesFor(document, expectedClaimIds, language)
        assert.deepEqual(rawRow.claimIds, expectedClaimIds, `${document.locale.slug}:${language}:${surface}:raw-claims`)
        assert.deepEqual(rawRow.sourceIds, expectedSourceIds, `${document.locale.slug}:${language}:${surface}:raw-sources`)
        assert.deepEqual(projectedRow.claimIds, expectedClaimIds, `${document.locale.slug}:${language}:${surface}:reader-claims`)
        assert.deepEqual(projectedRow.sourceIds, expectedSourceIds, `${document.locale.slug}:${language}:${surface}:reader-sources`)
        assert.deepEqual(projectedRow.sourceRefs.map((source) => source.id), expectedSourceIds, `${document.locale.slug}:${language}:${surface}:reader-links`)
        assert.ok(projectedRow.sourceRefs.every((source) => /^https:\/\//u.test(source.url)), `${document.locale.slug}:${language}:${surface}:https`)
      }

      assert.deepEqual(story.heroClaimIds, bindings.label, `${document.locale.slug}:${language}:hero-claims`)
      assert.deepEqual(
        story.heroSourceRefs.map((source) => source.id),
        canonicalSourcesFor(document, bindings.label, language),
        `${document.locale.slug}:${language}:hero-sources`,
      )
    }
  }
})

test('C4 English entity packs resolve place names directly without product or story-production workflow copy', async () => {
  const forbiddenWorkflow = /\bproduct\b|\bdata owner\b|\breader stor(?:y|ies)\b|\bdestination stor(?:y|ies)\b|\bname under investigation\b|\bpublic name\b|\bpage type\b/iu
  const directInspection = new Map([
    [ids[1], /street signs.*locally used addresses.*public approaches.*crossings.*return points/isu],
    [ids[2], /current signs.*steward names.*public approaches.*thresholds.*return points/isu],
    [ids[4], /South.*signs.*institutional addresses.*locally used names.*public approaches.*entrances/isu],
  ])

  for (const [id, inspectionPattern] of directInspection) {
    const document = await loadLocale(id)
    const rawPack = document.body.localizedContent.en.publicSeed
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const rawText = JSON.stringify(rawPack)
    const readerText = JSON.stringify({ evidencePack: story.evidencePack, sources: story.sources })
    assert.doesNotMatch(rawText, forbiddenWorkflow, `${document.locale.slug}:raw-pack`)
    assert.doesNotMatch(readerText, forbiddenWorkflow, `${document.locale.slug}:production-pack`)
    assert.match(rawPack.nextAction, inspectionPattern, `${document.locale.slug}:direct-inspection`)
  }
})

test('C4 Thai Lad and South packs use reader checks instead of desk, story or page workflow copy', async () => {
  const forbiddenWorkflow = /ควรเล่าโครงข่ายถนน|ข้อมูลบนโต๊ะ|เล่าเรื่องแบบใด|เป็นแกนเรื่อง|ชนิดหน้า/iu
  const expectedNextActions = new Map([
    [ids[1], 'เทียบป้ายและที่อยู่ที่คนในพื้นที่ใช้ตลอดซอยหลักกับแยกย่อย แล้วดูทางเข้าสาธารณะ ทางข้าม และจุดกลับก่อนแนะนำให้ใครเดินทางมา'],
    [ids[4], 'เทียบคำว่า “ใต้” กับป้าย ที่อยู่ของสถาบัน และชื่อที่คนในพื้นที่ใช้ แล้วดูทางเข้าสาธารณะและทางเข้าของแต่ละแห่งก่อนถือว่าสถาบันใดเป็นสถานที่ตามชื่อนี้'],
  ])

  for (const [id, expectedNextAction] of expectedNextActions) {
    const document = await loadLocale(id)
    const rawPack = document.body.publicSeed
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'th' })
    assert.doesNotMatch(JSON.stringify(rawPack), forbiddenWorkflow, `${document.locale.slug}:th:raw-pack`)
    assert.doesNotMatch(JSON.stringify(story.evidencePack), forbiddenWorkflow, `${document.locale.slug}:th:production-pack`)
    assert.equal(rawPack.nextActionTh, expectedNextAction, `${document.locale.slug}:th:raw-next-action`)
    assert.equal(story.evidencePack.nextItems[0].text, expectedNextAction, `${document.locale.slug}:th:reader-next-action`)
  }
})

test('C4 English first substantive names retain their Thai originals', async () => {
  const required = new Map([
    [ids[0], ['Ban Pitsanulok (บ้านพิษณุโลก)', 'Nang Loeng Market (ตลาดนางเลิ้ง)', 'Sala Chalerm Thani (ศาลาเฉลิมธานี)']],
    [ids[1], ['Lat Phrao 48 (ลาดพร้าว 48)', 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)']],
    [ids[2], ['Tobacco (ยาสูบ)', 'Benjakitti Park (สวนเบญจกิติ)', 'Benjakitti Forest Park (สวนป่าเบญจกิติ)']],
    [ids[3], ['Wat Paknam (วัดปากน้ำภาษีเจริญ)', 'Mongkhon Siri Library (ห้องสมุดมงคลสิริ)', 'Phra Pariyattidhamma Phawana Nusonthi School (โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์)', 'Bang Phai station (สถานีบางไผ่)']],
    [ids[4], ['Bang Yi Kan-South (บางยี่ขัน-ใต้)', 'Wat Daowaduengsaram (วัดดาวดึงษาราม)', 'Bang Yi Khan (บางยี่ขัน)']],
  ])
  for (const [id, phrases] of required) {
    const document = await loadLocale(id)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const text = JSON.stringify({
      thesis: story.thesis,
      facets: story.facets,
      opening: story.opening,
      chapters: story.chapters,
      evidencePack: story.evidencePack,
      faqs: story.faqs,
      review: story.review,
    })
    for (const phrase of phrases) assert.match(text, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u'))
  }
})

test('Ban Pitsanulok factual map note retains exact bilingual claim and source bindings', async () => {
  const document = await loadLocale(ids[0])
  const expectedClaimIds = ['ban-claim-community-links', 'ban-claim-no-open', 'ban-claim-market']
  const expectedSourceIds = ['ban-src-sac', 'ban-src-gov', 'ban-src-dit']
  for (const [language, modules] of [
    ['th', document.body.supportedModules],
    ['en', document.body.localizedContent.en.supportedModules],
  ]) {
    assert.ok(modules.routeDraft.mapNote, `${language}:map-note`)
    assert.ok(sameSet(modules.routeDraft.claimRefs.mapNote, expectedClaimIds), `${language}:map-note-claims`)
    assert.ok(sameSet(modules.routeDraft.sourceRefs.mapNote, expectedSourceIds), `${language}:map-note-sources`)
    assert.ok(modules.routeDraft.evidenceStatus.mapNote, `${language}:map-note-status`)
  }
})

test('C4 retains all 35 current source-note definitions and projects only 3–5 important source cards per locale', async () => {
  const forbidden = /unsupported spiral stair detail|dense residential network|dense residential fabric/iu
  let sourceDefinitionCount = 0
  let readerCardCount = 0
  for (const id of ids) {
    const document = await loadLocale(id)
    const expectedIds = [...(c4SourceNoteCoverage[id] || [])].sort()
    const expectedCardIds = [...(c4ReaderSourceCardCoverage[id] || [])].sort()
    const sourceIds = document.evidence.sources.map((source) => source.id).sort()
    assert.deepEqual(sourceIds, expectedIds, `${document.locale.slug}:source-note-coverage`)
    const declaredCardIds = document.evidence.sources
      .filter((source) => /__reader_card$/u.test(source.sourceType))
      .map((source) => source.id)
      .sort()
    assert.deepEqual(declaredCardIds, expectedCardIds, `${document.locale.slug}:reader-card-declaration`)
    assert.ok(document.evidence.sources.every((source) => /__(?:reader_card|citation_only)$/u.test(source.sourceType)), `${document.locale.slug}:source-role-declaration`)
    sourceDefinitionCount += sourceIds.length

    for (const source of document.evidence.sources) {
      const definition = localizeC4SourceNote({ sourceId: source.id })
      assert.deepEqual(Object.keys(definition).sort(), ['en', 'th'], `${document.locale.slug}:${source.id}:definition-languages`)
      assert.match(definition.th, /[ก-๙]/u, `${document.locale.slug}:${source.id}:thai-note`)
      assert.match(definition.en, /[A-Za-z]/u, `${document.locale.slug}:${source.id}:english-note`)
      assert.notEqual(definition.th, definition.en, `${document.locale.slug}:${source.id}:independent-localization`)
      assert.doesNotMatch(`${definition.th}\n${definition.en}`, forbidden, `${document.locale.slug}:${source.id}:reader-wording`)
      if (expectedCardIds.includes(source.id)) assert.deepEqual(source.supports, definition, `${document.locale.slug}:${source.id}:selected-note`)
      else assert.equal(source.supports, undefined, `${document.locale.slug}:${source.id}:citation-only-source`)
    }

    const selectedSources = document.evidence.sources.filter((source) => source.supports)
    assert.ok(selectedSources.length >= 3 && selectedSources.length <= 5, `${document.locale.slug}:reader-card-range`)
    assert.deepEqual(selectedSources.map((source) => source.id).sort(), expectedCardIds, `${document.locale.slug}:reader-card-selection`)
    readerCardCount += selectedSources.length
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.sources.length, selectedSources.length, `${document.locale.slug}:${language}:source-count`)
      story.sources.forEach((source, index) => {
        assert.equal(source.note[language], selectedSources[index].supports[language], `${document.locale.slug}:${language}:${source.id}:projected-note`)
      })
    }
  }
  assert.equal(sourceDefinitionCount, 35)
  assert.equal(c4SourceNoteCount, 35)
  assert.equal(readerCardCount, 25)
  assert.equal(c4ReaderSourceCardCount, 25)
})

test('C4 Ban DIT citations stay within the live page identity, road and 10:00–23:00 hour cap', async () => {
  const document = await loadLocale(ids[0])
  const publicSource = document.evidence.sources.find((source) => source.id === 'ban-src-dit')
  assert.equal(publicSource.url, liveBanDitCanonicalUrl)
  assert.ok(!JSON.stringify(document).includes(deadBanDitShortUrl))

  const researchRoot = path.join(release, 'research', ids[0])
  const sourceLedger = JSON.parse(await readFile(path.join(researchRoot, 'source-ledger.json'), 'utf8'))
  const claimLedger = JSON.parse(await readFile(path.join(researchRoot, 'claim-ledger.json'), 'utf8'))
  const researchLogText = await readFile(path.join(researchRoot, 'research-log.json'), 'utf8')
  const privateSource = sourceLedger.sources.find((source) => source.sourceId === 'ban-src-dit')
  const marketClaim = claimLedger.claims.find((claim) => claim.claimId === 'ban-claim-market')
  assert.equal(marketClaim.freshnessStatus, 'current')
  assert.equal(privateSource.canonicalUrl, liveBanDitCanonicalUrl)
  assert.equal(privateSource.liveOpenReceipt.httpStatus, 200)
  assert.equal(privateSource.liveOpenReceipt.finalUrl, liveBanDitCanonicalUrl)
  assert.equal(privateSource.liveOpenReceipt.bodyBytes, 195176)
  assert.equal(privateSource.liveOpenReceipt.bodySha256, '82efd67e1053ac5c313d2072bf799017b2509a417d4118065335d507dc8b8d6c')
  assert.equal(privateSource.liveOpenReceipt.materialContent, true)
  assert.equal(privateSource.liveOpenReceipt.semanticTermCounts.listedHours1000To2300, 1)
  assert.equal(privateSource.liveOpenReceipt.semanticTermCounts.vendor, 0)
  assert.ok(!JSON.stringify(sourceLedger).includes(deadBanDitShortUrl))
  assert.ok(!researchLogText.includes(deadBanDitShortUrl))

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    assert.equal(story.sources.find((source) => source.id === 'ban-src-dit').url, liveBanDitCanonicalUrl)
    const visibleRefs = [
      ...(story.opening.paragraphs[language] || []).flatMap((row) => row.sourceRefs || []),
      ...(story.faqs || []).flatMap((row) => row.sourceRefs || []),
    ].filter((source) => source.id === 'ban-src-dit')
    assert.ok(visibleRefs.length >= 2, `${language}:reader-visible DIT citation count`)
    assert.ok(visibleRefs.every((source) => source.url === liveBanDitCanonicalUrl), `${language}:reader-visible DIT URL`)
    assert.match(JSON.stringify(story), language === 'th' ? /10\.00–23\.00/u : /10:00–23:00/u)
    assert.doesNotMatch(JSON.stringify(story), /รายชื่อร้าน|รายชื่อผู้ค้า|ไดเรกทอรี|vendor|shop list/iu)
  }
})

test('C4 Lad school card stays inside the operator cap while the empty road study is fully withheld', async () => {
  const document = await loadLocale(ids[1])
  const expectedNote = {
    th: 'โรงเรียนอนุบาลสามภาษาบ้านต้นไม้และที่อยู่สองแบบที่หน้าโรงเรียนระบุ: ซอยลาดพร้าว 48 และซอยพิบูลย์อุปถัมภ์บนถนนสุทธิสารวินิจฉัย',
    en: 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) and the two addresses listed by the school: Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Soi Pibul Upatham (ซอยพิบูลย์อุปถัมภ์) on Sutthisan Winitchai Road (ถนนสุทธิสารวินิจฉัย)',
  }
  const schoolSource = document.evidence.sources.find((source) => source.id === 'lad-src-school')
  assert.equal(schoolSource.title, 'Contact — BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)')
  assert.equal(schoolSource.publisher, 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)')
  assert.deepEqual(localizeC4SourceNote({ sourceId: 'lad-src-school' }), expectedNote)
  assert.deepEqual(schoolSource.supports, expectedNote)
  assert.doesNotMatch(JSON.stringify(schoolSource.supports), /สบายใจ|Sabai Jai/iu)

  const thaiSchoolClaim = document.evidence.claimSourceMap.find((row) => row.claimId === 'lad-claim-school')
  const englishSchoolClaim = document.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'lad-claim-school')
  assert.deepEqual(thaiSchoolClaim.sourceIds, ['lad-src-school'])
  assert.deepEqual(englishSchoolClaim.sourceIds, ['lad-src-school'])
  assert.equal(thaiSchoolClaim.claimText, 'เว็บไซต์โรงเรียนอนุบาลสามภาษาบ้านต้นไม้ระบุที่อยู่ทั้งซอยลาดพร้าว 48 และพิบูลอุปถัมภ์ ที่อยู่สองแบบนี้บอกว่าถนนสองระบบพาไปยังสถาบันเดียวกัน')
  assert.equal(englishSchoolClaim.text, 'The BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) website gives addresses on both Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Pibul Upatham (พิบูลอุปถัมภ์), showing that the two road systems serve the same institution.')
  assert.match(thaiSchoolClaim.claimText, /พิบูลอุปถัมภ์/u)
  assert.match(englishSchoolClaim.text, /Pibul Upatham/u)
  assert.doesNotMatch(`${thaiSchoolClaim.claimText}\n${englishSchoolClaim.text}`, /สบายใจ|Sabai Jai/iu)
  assert.doesNotMatch(JSON.stringify(document), /โรงเรียนบ้านต้นไม้|Ban Ton Mai School/u)

  assert.equal(document.evidence.sources.some((row) => row.id === 'lad-src-road-study'), false)
  assert.equal(document.evidence.claimSourceMap.some((row) => row.claimId === 'lad-claim-network'), false)
  assert.equal(document.body.localizedContent.en.claimTranslations.some((row) => row.claimId === 'lad-claim-network'), false)
  const expectedUnresolvedSources = ['lad-src-election', 'lad-src-motorbike', 'lad-src-pumps', 'lad-src-school', 'lad-src-eia'].sort()
  const thaiUnresolvedClaim = document.evidence.claimSourceMap.find((row) => row.claimId === 'lad-claim-unresolved')
  const englishUnresolvedClaim = document.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'lad-claim-unresolved')
  assert.deepEqual([...thaiUnresolvedClaim.sourceIds].sort(), expectedUnresolvedSources)
  assert.deepEqual([...englishUnresolvedClaim.sourceIds].sort(), expectedUnresolvedSources)

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const schoolCard = story.sources.find((source) => source.id === 'lad-src-school')
    assert.equal(schoolCard.note[language], expectedNote[language], `${language}:school-card-note`)
    const schoolRow = story.evidencePack.safeItems.find((row) => row.claimIds.includes('lad-claim-school'))
    assert.equal(
      schoolRow.text,
      language === 'th'
        ? 'เว็บไซต์โรงเรียนอนุบาลสามภาษาบ้านต้นไม้ระบุที่อยู่ทั้งซอยลาดพร้าว 48 และพิบูลอุปถัมภ์ ที่อยู่สองแบบนี้บอกว่าถนนสองระบบพาไปยังสถาบันเดียวกัน'
        : 'The BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) website gives addresses on both Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Pibul Upatham (พิบูลอุปถัมภ์), showing that the two road systems serve the same institution.',
      `${language}:school-reader-claim`,
    )
    assert.equal(story.sources.some((source) => source.id === 'lad-src-road-study'), false, `${language}:empty-road-study-card`)
    const sabaiRows = [
      ...story.evidencePack.knownItems,
      ...story.evidencePack.reasonItems,
      ...story.evidencePack.safeItems,
      ...story.evidencePack.questionItems,
      ...story.evidencePack.nextItems,
    ].filter((row) => /สบายใจ|Sabai Jai/iu.test(row.text))
    assert.equal(sabaiRows.length, 0, `${language}:unsupported-Sabai-Jai-reader-row-count`)
  }

  const researchLog = JSON.parse(await readFile(path.join(release, 'research', ids[1], 'research-log.json'), 'utf8'))
  const researchText = JSON.stringify(researchLog)
  assert.match(researchText, /former road-study URL was removed from evidence, reader cards, claims and dependent public wording/iu)
  assert.match(researchText, /direct current response is empty HTML rather than a non-empty PDF/iu)
  assert.match(researchText, /rejected_other_documented_reason/u)
})

test('C4 Ban and Wat openings and FAQs retain exact canonical bindings in the TH/EN production reader', async () => {
  for (const id of [ids[0], ids[3]]) {
    const document = await loadLocale(id)
    const thaiModules = document.body.supportedModules
    const englishModules = document.body.localizedContent.en.supportedModules

    assert.equal(thaiModules.story.paragraphEvidence.length, 3, `${document.locale.slug}:th:opening-count`)
    assert.equal(englishModules.story.paragraphEvidence.length, 3, `${document.locale.slug}:en:opening-count`)
    assert.equal(thaiModules.faqDrafts.length, 4, `${document.locale.slug}:th:faq-count`)
    assert.equal(englishModules.faqDrafts.length, 4, `${document.locale.slug}:en:faq-count`)

    for (const [language, modules] of [['th', thaiModules], ['en', englishModules]]) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const openingRows = story.opening.paragraphs[language]
      assert.equal(openingRows.length, modules.story.paragraphEvidence.length, `${document.locale.slug}:${language}:projected-opening-count`)

      modules.story.paragraphEvidence.forEach((declared, index) => {
        assert.ok(declared.claimIds.length > 0, `${document.locale.slug}:${language}:opening-${index + 1}:claims`)
        const canonical = canonicalSourcesFor(document, declared.claimIds, language)
        assert.ok(sameSet(declared.sourceIds, canonical), `${document.locale.slug}:${language}:opening-${index + 1}:declared-union`)
        const projected = openingRows[index]
        assert.ok(sameSet(projected.claimIds, declared.claimIds), `${document.locale.slug}:${language}:opening-${index + 1}:projected-claims`)
        assert.ok(sameSet(projected.sourceIds, canonical), `${document.locale.slug}:${language}:opening-${index + 1}:projected-union`)
        assert.equal(projected.sourceRefs.length, canonical.length, `${document.locale.slug}:${language}:opening-${index + 1}:citations`)
      })

      assert.equal(story.faqs.length, modules.faqDrafts.length, `${document.locale.slug}:${language}:projected-faq-count`)
      modules.faqDrafts.forEach((declared, index) => {
        assert.ok(declared.claimIds.length > 0, `${document.locale.slug}:${language}:faq-${index + 1}:claims`)
        const canonical = canonicalSourcesFor(document, declared.claimIds, language)
        assert.ok(sameSet(declared.sourceIds, canonical), `${document.locale.slug}:${language}:faq-${index + 1}:declared-union`)
        const projected = story.faqs[index]
        assert.ok(sameSet(projected.claimIds, declared.claimIds), `${document.locale.slug}:${language}:faq-${index + 1}:projected-claims`)
        assert.ok(sameSet(projected.sourceIds, canonical), `${document.locale.slug}:${language}:faq-${index + 1}:projected-union`)
        assert.equal(projected.sourceRefs.length, canonical.length, `${document.locale.slug}:${language}:faq-${index + 1}:citations`)
      })
    }

    thaiModules.faqDrafts.forEach((row, index) => {
      assert.ok(sameSet(row.claimIds, englishModules.faqDrafts[index].claimIds), `${document.locale.slug}:faq-${index + 1}:claim-parity`)
      assert.ok(sameSet(row.sourceIds, englishModules.faqDrafts[index].sourceIds), `${document.locale.slug}:faq-${index + 1}:source-parity`)
    })
  }
})

test('C4 opening projection fails closed when its declared source union is corrupted', async () => {
  const document = structuredClone(await loadLocale(ids[0]))
  document.body.supportedModules.story.paragraphEvidence[0].sourceIds = ['ban-src-dit']
  const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'th' })
  assert.deepEqual(story.opening.paragraphs.th[0].claimIds, [])
  assert.deepEqual(story.opening.paragraphs.th[0].sourceIds, [])
  assert.deepEqual(story.opening.paragraphs.th[0].sourceRefs, [])
})

test('C4 Wat Paknam fully withholds route and duration while preserving factual story chapters', async () => {
  const wat = await loadLocale(ids[3])
  const researchRoot = path.join(release, 'research', ids[3])
  const candidateLedger = JSON.parse(await readFile(path.join(researchRoot, 'candidate-ledger.json'), 'utf8'))
  const prewriting = JSON.parse(await readFile(path.join(researchRoot, 'prewriting.json'), 'utf8'))
  const contextCandidateIds = [
    'wat-cand-public-entry',
    'wat-cand-school-edge',
    'wat-cand-ubosot',
    'wat-cand-chedi',
    'wat-cand-buddha',
  ]
  assert.equal(candidateLedger.candidates.filter((row) => row.selectedAnchor).length, 0)
  for (const candidateId of contextCandidateIds) {
    const candidate = candidateLedger.candidates.find((row) => row.candidateId === candidateId)
    assert.ok(candidate, `${candidateId}:factual-context-retained`)
    assert.equal(candidate.selectedAnchor, false, `${candidateId}:not-a-route-anchor`)
    assert.equal(candidate.experiencePrimitive, true, `${candidateId}:story-research-primitive`)
    assert.equal(candidate.boundary.contained, true, `${candidateId}:containment-preserved`)
  }
  assert.equal(prewriting.routeSpine.routeWithheld, true)
  assert.deepEqual(prewriting.routeSpine.selectedCandidateIds, [])
  assert.equal(prewriting.routeSpine.arrivalLogic, 'none')
  assert.equal(prewriting.routeSpine.returnLogic, 'none')
  assert.equal(prewriting.experienceInventory.length, 5)

  const durationResidue = /(?:2\s*[–-]\s*3(?:\s*ชั่วโมง|\s*hours?)?|two\s+to\s+three(?:\s+hours?)?)/iu
  const activeSequenceResidue = /ลำดับด้านล่าง|เดินตามลำดับ|เริ่ม(?:เรื่อง)?ที่.+(?:แล้ว|ค่อย)|(?:begin|start) (?:the story )?(?:at|with).+(?:then|follow)|sequence below|follow(?:ing)? (?:the|this) (?:order|sequence)/iu
  const worshipClaims = ['wat-claim-status', 'wat-claim-ubosot', 'wat-claim-heights']

  for (const [language, modules] of [
    ['th', wat.body.supportedModules],
    ['en', wat.body.localizedContent.en.supportedModules],
  ]) {
    assert.deepEqual(modules.routeDraft, { routeWithheld: true, stops: [] }, `${language}:raw-route-withheld`)
    assert.equal(modules.decision.recommendedDuration, null, `${language}:raw-duration-null`)
    for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
      assert.equal(Object.hasOwn(modules.decision[mapName], 'recommendedDuration'), false, `${language}:${mapName}:no-duration-shell`)
    }
    const rawReaderSurface = JSON.stringify({
      quickAnswer: modules.identity.quickAnswer,
      honestNote: modules.story.honestNote,
      faqs: modules.faqDrafts,
      routeDraft: modules.routeDraft,
    })
    assert.doesNotMatch(rawReaderSurface, durationResidue, `${language}:raw-duration-residue`)
    assert.doesNotMatch(rawReaderSurface, activeSequenceResidue, `${language}:raw-active-sequence-residue`)

    const rawWorship = modules.story.chapters.find((row) => row.chapterId === 'wat-scene-worship')
    assert.ok(rawWorship, `${language}:raw-worship-chapter`)
    assert.ok(sameSet(rawWorship.claimIds, worshipClaims), `${language}:worship-claims`)
    assert.ok(sameSet(rawWorship.sourceIds, canonicalSourcesFor(wat, worshipClaims, language)), `${language}:worship-sources`)

    const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language })
    assert.equal(story.meta.recommendedDuration, null, `${language}:production-duration-null`)
    assert.deepEqual(story.meta.recommendedDurationClaimIds, [], `${language}:no-duration-claims`)
    assert.deepEqual(story.meta.recommendedDurationSourceIds, [], `${language}:no-duration-sources`)
    assert.deepEqual(story.meta.recommendedDurationSourceRefs, [], `${language}:no-duration-citations`)
    assert.equal(story.routeGuide.intro, null, `${language}:no-route-intro`)
    assert.deepEqual(story.routeGuide.options, [], `${language}:no-route-options`)
    assert.equal(story.routeGuide.isDraft, false, `${language}:route-not-draft`)
    assert.deepEqual(story.trip.steps[language], [], `${language}:no-trip-steps`)
    assert.equal(story.trip.friction, null, `${language}:no-trip-friction`)
    assert.deepEqual(story.keyHighlights, [], `${language}:no-duration-highlight`)
    assert.deepEqual(story.heroMeta, [], `${language}:no-duration-hero-meta`)
    assert.equal(story.chapters.length, 3, `${language}:story-chapters-retained`)
    for (const chapter of story.chapters) {
      assert.ok(chapter.claimIds.length > 0, `${language}:${chapter.title}:claims`)
      assert.ok(chapter.sourceIds.length > 0, `${language}:${chapter.title}:sources`)
      assert.equal(chapter.sourceRefs.length, chapter.sourceIds.length, `${language}:${chapter.title}:citations`)
    }
    const productionReaderSurface = JSON.stringify({
      quickAnswer: story.quickAnswer,
      honestNote: story.opening.honestNote,
      faqs: story.faqs,
      routeGuide: story.routeGuide,
      trip: story.trip,
      meta: story.meta,
    })
    assert.doesNotMatch(productionReaderSurface, durationResidue, `${language}:production-duration-residue`)
    assert.doesNotMatch(productionReaderSurface, activeSequenceResidue, `${language}:production-active-sequence-residue`)
  }
})

test('C4 generated research bytes remove ambiguous wording and South reader Thai has no technical feature token', async () => {
  const forbidden = /unsupported spiral stair detail|dense residential network|dense residential fabric/iu
  const researchNames = [
    'candidate-ledger.json',
    'claim-ledger.json',
    'conflict-ledger.json',
    'entity-boundary.json',
    'media-ledger.json',
    'prewriting.json',
    'qa-research.json',
    'research-log.json',
    'source-ledger.json',
  ]
  for (const id of ids) {
    const researchRoot = path.join(release, 'research', id)
    for (const name of researchNames) {
      const text = await readFile(path.join(researchRoot, name), 'utf8')
      assert.doesNotMatch(text, forbidden, `${id}:${name}`)
    }
  }

  const south = await loadLocale(ids[4])
  const thaiStory = outputDocumentToStory({ document: south, entry: entryFor(south), language: 'th' })
  const readerText = JSON.stringify(thaiStory.evidencePack)
  assert.doesNotMatch(readerText, /feature/iu)
  assert.match(readerText, /พื้นที่ตามชื่อนี้/u)
})

test('C4 exact purchaser and official school name remain source-faithful in TH and EN', async () => {
  const tobacco = await loadLocale(ids[2])
  const tobaccoThai = tobacco.evidence.claimSourceMap.find((row) => row.claimId === 'tob-claim-owner-history')
  const tobaccoEnglish = tobacco.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'tob-claim-owner-history')
  assert.equal(
    tobaccoThai.claimText,
    'ประวัติการยาสูบระบุว่า พ.ศ. 2493 พลตรี หลวงชำนาญยุทธศิลป์ลงทุนซื้อที่ดินบริเวณคลองเตยประมาณ 641 ไร่ เพื่อสร้างศูนย์อำนวยการโรงงานยาสูบ',
  )
  assert.equal(
    tobaccoEnglish.text,
    'The Tobacco Authority history page says that in 1950 Major General Luang Chamnan Yutthasin (พลตรี หลวงชำนาญยุทธศิลป์) invested in buying about 641 rai in Khlong Toei (คลองเตย) to establish a tobacco-factory administration centre.',
  )
  assert.doesNotMatch(tobaccoEnglish.text, /Tobacco Authority of Thailand.*\bit bought/iu)

  const wat = await loadLocale(ids[3])
  const exactThaiName = 'โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์'
  const exactEnglishName = `Phra Pariyattidhamma Phawana Nusonthi School (${exactThaiName})`
  const watThai = wat.evidence.claimSourceMap.find((row) => row.claimId === 'wat-claim-building')
  const watEnglish = wat.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'wat-claim-building')
  assert.equal(
    watThai.claimText,
    `${exactThaiName}วางศิลาฤกษ์ พ.ศ. 2493 เสร็จ พ.ศ. 2497 เป็นอาคารคอนกรีตเสริมเหล็กสามชั้นที่สำนักเรียนระบุว่ายังใช้ด้านการเรียนและสอบ`,
  )
  assert.match(watEnglish.text, new RegExp(exactEnglishName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u'))
  assert.doesNotMatch(JSON.stringify(wat.body), /อาคารภาวนานุสนธิ|Phawana Nusonthi Building/u)
  assert.match(JSON.stringify(wat.body.supportedModules), new RegExp(exactThaiName, 'u'))
  assert.match(JSON.stringify(wat.body.localizedContent.en), new RegExp(exactThaiName, 'u'))
})

test('C4 Wat Paknam ordination hall remains in the cited story rather than a route stop', async () => {
  const wat = await loadLocale(ids[3])
  const expectedClaims = ['wat-claim-heights', 'wat-claim-status', 'wat-claim-ubosot']
  const expectedSources = ['wat-src-bma-event', 'wat-src-bma-study', 'wat-src-history']

  for (const language of ['th', 'en']) {
    const modules = language === 'th'
      ? wat.body.supportedModules
      : wat.body.localizedContent.en.supportedModules
    const rawChapter = modules.story.chapters.find((row) => row.chapterId === 'wat-scene-worship')
    assert.ok(rawChapter, `wat-paknam:${language}:raw-worship-chapter`)
    assert.deepEqual([...rawChapter.claimIds].sort(), expectedClaims)
    assert.deepEqual([...rawChapter.sourceIds].sort(), expectedSources)
    assert.deepEqual(modules.routeDraft.stops, [])

    const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language })
    const chapter = story.chapters[1]
    assert.deepEqual([...chapter.claimIds].sort(), expectedClaims)
    assert.deepEqual([...chapter.sourceIds].sort(), expectedSources)
    assert.equal(chapter.sourceRefs.length, expectedSources.length)
    assert.deepEqual(story.trip.steps[language], [])
  }
})

test('C4 Wat Paknam BMA study uses the reopened canonical 84-page PDF receipt everywhere', async () => {
  const wat = await loadLocale(ids[3])
  const sourceLedger = JSON.parse(await readFile(path.join(release, 'research', ids[3], 'source-ledger.json'), 'utf8'))
  const researchLog = JSON.parse(await readFile(path.join(release, 'research', ids[3], 'research-log.json'), 'utf8'))
  const projected = wat.evidence.sources.find((source) => source.id === 'wat-src-bma-study')
  const ledger = sourceLedger.sources.find((source) => source.sourceId === 'wat-src-bma-study')
  const receiptRecord = researchLog.rounds
    .flatMap((round) => round.attempts || [])
    .flatMap((attempt) => attempt.resultRecords || [])
    .find((record) => record.sourceId === 'wat-src-bma-study')

  assert.ok(projected)
  assert.ok(ledger)
  assert.ok(receiptRecord)
  assert.equal(projected.url, ledger.canonicalUrl)
  assert.equal(receiptRecord.finalUrl, ledger.canonicalUrl)
  assert.match(ledger.canonicalUrl, /%E0%B8%97%E0%B9%88%E0%B8%AD\.pdf$/u)
  assert.doesNotMatch(decodeURIComponent(ledger.canonicalUrl), /การท่องเที่ยว\.pdf$/u)
  assert.match(ledger.evidenceLocator, /PDF page 59/u)

  const expectedProbe = {
    httpStatus: 200,
    contentType: 'application/pdf',
    downloadedBytes: 9627068,
    pageCount: 84,
  }
  for (const [surface, receipt] of [
    ['source-ledger', ledger.liveOpenReceipt],
    ['research-receipt', receiptRecord.liveOpenReceipt],
  ]) {
    assert.ok(receipt, `${surface}:missing-live-open-receipt`)
    for (const [field, value] of Object.entries(expectedProbe)) {
      assert.equal(receipt[field], value, `${surface}:${field}`)
    }
    assert.equal(receipt.finalUrl, ledger.canonicalUrl, `${surface}:final-url`)
    assert.match(receipt.locatorVerified, /PDF page 59/u, `${surface}:page-59`)
  }

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language })
    const citedStoryRows = [
      ...(story.opening.paragraphs[language] || []),
      ...(story.chapters || []),
      ...(story.noticing || []),
    ].filter((row) => row.sourceIds?.includes('wat-src-bma-study'))
    assert.ok(citedStoryRows.length >= 2, `${language}:bma-study-story-citations`)
    for (const row of citedStoryRows) {
      const source = row.sourceRefs.find((ref) => ref.id === 'wat-src-bma-study')
      assert.equal(source?.url, ledger.canonicalUrl, `${language}:story-pdf-url`)
    }
    assert.deepEqual(story.trip.steps[language], [], `${language}:bma-facts-not-route-steps`)
  }
})

test('C4 Wat Paknam respect copy uses a concrete entrance and area-edge stop rule', async () => {
  const wat = await loadLocale(ids[3])
  const thaiRespect = wat.body.supportedModules.comfortRespectDraft.items.find((row) => row.respectId === 'wat-respect-worship')
  const englishRespect = wat.body.localizedContent.en.supportedModules.comfortRespectDraft.items.find((row) => row.respectId === 'wat-respect-worship')
  assert.equal(thaiRespect.note, 'แต่งกายสุภาพ ปิดเสียง หลีกทางพิธี และหยุดอยู่ภายนอกเมื่อทางเข้าหรือขอบพื้นที่ไม่ชัด')
  assert.doesNotMatch(JSON.stringify(wat.body), /ธรณีไม่ชัด/u)
  assert.match(englishRespect.note, /threshold is unclear/iu)
})

test('C4 Wat English learning respect and factual structure names remain in the story only', async () => {
  const wat = await loadLocale(ids[3])
  const englishModules = wat.body.localizedContent.en.supportedModules
  const learningChapter = englishModules.story.chapters.find((row) => row.chapterId === 'wat-scene-learning')
  assert.equal(
    learningChapter.respectNote,
    'Do not enter classrooms, examination rooms or the library, and never photograph learners without permission.',
  )
  assert.doesNotMatch(learningChapter.respectNote, /classrooms, examinations or the library/iu)

  const expectedNames = new Map([
    ['wat-cand-chedi', 'Maha Ratchamongkhon Chedi (พระมหาเจดีย์มหารัชมงคล)'],
    ['wat-cand-buddha', 'Phra Buddha Dhammakaya Thep Mongkhon (พระพุทธธรรมกายเทพมงคล)'],
  ])
  const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language: 'en' })
  const rawWorshipChapter = englishModules.story.chapters.find((row) => row.chapterId === 'wat-scene-worship')
  const projectedWorshipChapter = story.chapters[1]
  for (const [candidateId, expectedName] of expectedNames) {
    const exactName = new RegExp(expectedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u')
    assert.match(rawWorshipChapter.body, exactName, `${candidateId}:raw-story-name`)
    assert.match(projectedWorshipChapter.body, exactName, `${candidateId}:projected-story-name`)
  }
  assert.deepEqual(englishModules.routeDraft, { routeWithheld: true, stops: [] })
  assert.deepEqual(story.trip.steps.en, [])
})
