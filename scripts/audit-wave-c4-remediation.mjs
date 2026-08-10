#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'
import {
  c4ReaderSourceCardCount,
  c4ReaderSourceCardCoverage,
  c4SourceNoteCount,
  c4SourceNoteCoverage,
  localizeC4SourceNote,
} from './wave-c4-source-notes.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const outputFile = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length) ||
    path.join(releaseRoot, 'qa', 'c4-remediation-audit.json'),
)

const ids = {
  ban: '3849d312-d297-4d07-b469-6b7a0e926a10',
  lad: '9a33a462-7ec6-427a-b5b4-ffc7517112b8',
  tobacco: 'c3662aa6-192e-4651-94c3-2b1359e916ca',
  south: 'f94dc953-a4c1-473e-9ca8-874fb2bccbb5',
  wat: 'd9ab50f5-cb58-404f-b1eb-8c3ee81d04f6',
}
const localeIds = Object.values(ids)
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const issues = []
const expect = (condition, localeId, code, detail = null, severity = 'P0') => {
  if (!condition) issues.push({ severity, localeId, code, detail })
}
const forbiddenReaderWorkflow = /\b(?:verified|confirmed|unverified|evidence|dataset|cell|feature|grain|field-timed|supported story scope|inspected official page|retained evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง|ชุดข้อมูล|เซลล์|ขอบเขตเนื้อหา/iu
const forbiddenEntityWorkflow = /\bproduct\b|\bdata owner\b|\breader stor(?:y|ies)\b|\bdestination stor(?:y|ies)\b|\bname under investigation\b|\bpublic name\b|\bpage type\b/iu
const forbiddenThaiEntityWorkflow = /ควรเล่าโครงข่ายถนน|ข้อมูลบนโต๊ะ|เล่าเรื่องแบบใด|เป็นแกนเรื่อง|ชนิดหน้า/iu
const forbiddenAmbiguousResearch = /unsupported spiral stair detail|dense residential (?:network|fabric)/iu
const deadBanDitShortUrl = 'https://www.dit.go.th/th/market/2383/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B8%B4%E0%B9%89%E0%B8%87'
const liveBanDitCanonicalUrl = 'https://www.dit.go.th/th/market/2383/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87/%E0%B8%81%E0%B8%A3-%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5-%E0%B8%87/'
const unique = (values) => [...new Set(values || [])]
const sameSet = (left, right) => JSON.stringify(unique(left).sort()) === JSON.stringify(unique(right).sort())
const canonicalSourcesFor = (page, claimIds) => {
  const claimById = new Map((page.evidence?.claimSourceMap || []).map((row) => [row.claimId, row]))
  return unique((claimIds || []).flatMap((claimId) => claimById.get(claimId)?.sourceIds || []))
}
const skippedReaderKeys = new Set([
  'sources', 'sourceRefs', 'sourceIds', 'claimRefs', 'claimIds', 'heroSourceRefs', 'heroSourceIds',
  'heroClaimIds', 'review', 'release', 'boundary', 'readerProjection', 'meta', 'heroMeta', 'map',
  'id', 'kind', 'schemaVersion', 'status', 'evidenceStatus', 'url', 'sourceUrl', 'licenseUrl',
])
const collectReaderStrings = (value, strings = []) => {
  if (typeof value === 'string') {
    strings.push(value)
    return strings
  }
  if (Array.isArray(value)) {
    for (const entry of value) collectReaderStrings(entry, strings)
    return strings
  }
  if (!value || typeof value !== 'object') return strings
  for (const [key, entry] of Object.entries(value)) {
    if (skippedReaderKeys.has(key) || /^(?:source|claim).*(?:Ids?|Refs?)$/iu.test(key)) continue
    collectReaderStrings(entry, strings)
  }
  return strings
}

const inventory = await load(path.join(releaseRoot, 'inputs', 'locale-inventory.json'))
const inventoryById = new Map((inventory.rows || []).map((row) => [row.localeId, row]))
const pages = new Map()
const candidateLedgers = new Map()
const claimLedgers = new Map()
const sourceLedgers = new Map()
const mediaLedgers = new Map()
const prewritings = new Map()
const logs = new Map()
const localeShas = {}
const boundaryShas = {}
let renderedSourceCardCount = 0

for (const localeId of localeIds) {
  const localeFile = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const boundaryFile = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  const [localeBytes, boundaryBytes] = await Promise.all([readFile(localeFile), readFile(boundaryFile)])
  const page = JSON.parse(localeBytes.toString('utf8'))
  const researchRoot = path.join(releaseRoot, 'research', localeId)
  const [candidateLedger, claimLedger, sourceLedger, mediaLedger, prewriting, log] = await Promise.all([
    load(path.join(researchRoot, 'candidate-ledger.json')),
    load(path.join(researchRoot, 'claim-ledger.json')),
    load(path.join(researchRoot, 'source-ledger.json')),
    load(path.join(researchRoot, 'media-ledger.json')),
    load(path.join(researchRoot, 'prewriting.json')),
    load(path.join(researchRoot, 'research-log.json')),
  ])
  pages.set(localeId, page)
  candidateLedgers.set(localeId, candidateLedger)
  claimLedgers.set(localeId, claimLedger)
  sourceLedgers.set(localeId, sourceLedger)
  mediaLedgers.set(localeId, mediaLedger)
  prewritings.set(localeId, prewriting)
  logs.set(localeId, log)
  localeShas[localeId] = sha256(localeBytes)
  boundaryShas[localeId] = sha256(boundaryBytes)

  expect(page.locale?.localeId === localeId, localeId, 'LOCALE_ID_MISMATCH')
  expect(page.status?.activationStatus === 'not_active', localeId, 'ACTIVATION_STATUS_NOT_FAIL_CLOSED')
  expect(page.status?.publicationAuthorized === false, localeId, 'PUBLICATION_AUTHORIZATION_NOT_FALSE')
  expect(page.status?.indexPolicy === 'noindex', localeId, 'INDEX_POLICY_NOT_NOINDEX')
  expect(page.locale?.availableLanguages?.includes('th'), localeId, 'THAI_READER_CONTENT_MISSING')
  expect(page.locale?.availableLanguages?.includes('en'), localeId, 'ENGLISH_READER_CONTENT_MISSING')
  expect(Boolean(page.body?.localizedContent?.en), localeId, 'ENGLISH_LOCALIZATION_MISSING')
  expect(boundaryShas[localeId] === inventoryById.get(localeId)?.boundary?.sha256, localeId, 'BOUNDARY_BYTES_DIFFER_FROM_INVENTORY')
  expect(log.receiptIntegrity?.sourceLedgerCount === sourceLedger.sources.length, localeId, 'SOURCE_RECEIPT_COUNT_MISMATCH')
  expect((log.receiptIntegrity?.unlinkedSourceIds || []).length === 0, localeId, 'UNLINKED_SOURCE_RECEIPT')

  const publicSources = page.evidence?.sources || []
  const expectedSourceIds = [...(c4SourceNoteCoverage[localeId] || [])].sort()
  const expectedCardSourceIds = [...(c4ReaderSourceCardCoverage[localeId] || [])].sort()
  const publicSourceIds = publicSources.map((source) => source.id).sort()
  expect(JSON.stringify(publicSourceIds) === JSON.stringify(expectedSourceIds), localeId, 'C4_SOURCE_NOTE_COVERAGE_MISMATCH', {
    expectedSourceIds,
    publicSourceIds,
  }, 'P1')
  const declaredReaderSourceCardIds = publicSources
    .filter((source) => /__reader_card$/u.test(source.sourceType || ''))
    .map((source) => source.id)
    .sort()
  expect(JSON.stringify(declaredReaderSourceCardIds) === JSON.stringify(expectedCardSourceIds), localeId, 'C4_READER_SOURCE_CARD_DECLARATION_MISMATCH', {
    expectedCardSourceIds,
    declaredReaderSourceCardIds,
  }, 'P1')
  expect(publicSources.every((source) => /__(?:reader_card|citation_only)$/u.test(source.sourceType || '')), localeId, 'C4_READER_SOURCE_ROLE_DECLARATION_MISSING', null, 'P1')
  const cardSources = publicSources.filter((source) => source.supports)
  const cardSourceIds = cardSources.map((source) => source.id).sort()
  expect(JSON.stringify(cardSourceIds) === JSON.stringify(expectedCardSourceIds), localeId, 'C4_READER_SOURCE_CARD_SELECTION_MISMATCH', {
    expectedCardSourceIds,
    cardSourceIds,
  }, 'P1')
  expect(cardSources.length >= 3 && cardSources.length <= 5, localeId, 'C4_READER_SOURCE_CARD_COUNT_OUT_OF_RANGE', cardSources.length, 'P1')
  renderedSourceCardCount += cardSources.length
  for (const source of publicSources) {
    const declaredNote = localizeC4SourceNote({ sourceId: source.id })
    expect(typeof declaredNote?.th === 'string' && /[ก-๙]/u.test(declaredNote.th), localeId, 'C4_THAI_SOURCE_NOTE_DEFINITION_MISSING', source.id, 'P1')
    expect(typeof declaredNote?.en === 'string' && /[A-Za-z]/u.test(declaredNote.en), localeId, 'C4_ENGLISH_SOURCE_NOTE_DEFINITION_MISSING', source.id, 'P1')
    expect(declaredNote?.th !== declaredNote?.en, localeId, 'C4_SOURCE_NOTE_DEFINITION_NOT_INDEPENDENTLY_LOCALIZED', source.id, 'P1')
    expect(!forbiddenAmbiguousResearch.test(`${declaredNote?.th || ''}\n${declaredNote?.en || ''}`), localeId, 'C4_SOURCE_NOTE_AMBIGUOUS_OR_UNBENCHMARKED', source.id, 'P1')
    if (localeId === ids.lad && source.id === 'lad-src-school') {
      expect(declaredNote?.th === 'โรงเรียนอนุบาลสามภาษาบ้านต้นไม้และที่อยู่สองแบบที่หน้าโรงเรียนระบุ: ซอยลาดพร้าว 48 และซอยพิบูลย์อุปถัมภ์บนถนนสุทธิสารวินิจฉัย', localeId, 'LAD_SCHOOL_SOURCE_NOTE_THAI_CAP_MISMATCH', declaredNote?.th, 'P1')
      expect(declaredNote?.en === 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) and the two addresses listed by the school: Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Soi Pibul Upatham (ซอยพิบูลย์อุปถัมภ์) on Sutthisan Winitchai Road (ถนนสุทธิสารวินิจฉัย)', localeId, 'LAD_SCHOOL_SOURCE_NOTE_ENGLISH_CAP_MISMATCH', declaredNote?.en, 'P1')
      expect(source.title === 'Contact — BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)', localeId, 'LAD_SCHOOL_SOURCE_TITLE_OFFICIAL_NAME_MISMATCH', source.title, 'P1')
      expect(source.publisher === 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)', localeId, 'LAD_SCHOOL_SOURCE_PUBLISHER_OFFICIAL_NAME_MISMATCH', source.publisher, 'P1')
      expect(!/สบายใจ|Sabai Jai/iu.test(`${declaredNote?.th || ''}\n${declaredNote?.en || ''}`), localeId, 'LAD_SCHOOL_SOURCE_NOTE_CROSSES_INTO_ROAD_STUDY', declaredNote, 'P1')
    }
    const shouldRenderCard = expectedCardSourceIds.includes(source.id)
    expect(Boolean(source.supports) === shouldRenderCard, localeId, 'C4_SOURCE_CARD_SUPPORTS_PRESENCE_MISMATCH', source.id, 'P1')
    if (shouldRenderCard) {
      expect(source.supports?.th === declaredNote.th && source.supports?.en === declaredNote.en, localeId, 'C4_PROJECTED_SOURCE_CARD_NOTE_MISMATCH', source.id, 'P1')
    }
  }

  const researchFiles = [
    'candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json',
    'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json',
  ]
  const researchText = (await Promise.all(researchFiles.map((name) => readFile(path.join(researchRoot, name), 'utf8')))).join('\n')
  expect(!forbiddenAmbiguousResearch.test(researchText), localeId, 'C4_AMBIGUOUS_LANGUAGE_IN_GENERATED_RESEARCH_BYTES', null, 'P1')

  if (localeId === ids.ban) {
    const publicDitSource = publicSources.find((source) => source.id === 'ban-src-dit')
    const privateDitSource = sourceLedger.sources.find((source) => source.sourceId === 'ban-src-dit')
    const marketClaim = page.evidence?.claimSourceMap?.find((claim) => claim.claimId === 'ban-claim-market')
    const privateMarketClaim = claimLedgers.get(localeId).claims?.find((claim) => claim.claimId === 'ban-claim-market')
    expect(publicDitSource?.url === liveBanDitCanonicalUrl, localeId, 'BAN_DIT_CANONICAL_URL_MISMATCH', publicDitSource?.url, 'P1')
    expect(privateDitSource?.canonicalUrl === liveBanDitCanonicalUrl, localeId, 'BAN_DIT_PRIVATE_CANONICAL_URL_MISMATCH', privateDitSource?.canonicalUrl, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.httpStatus === 200, localeId, 'BAN_DIT_LIVE_OPEN_RECEIPT_NOT_200', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.finalUrl === liveBanDitCanonicalUrl, localeId, 'BAN_DIT_LIVE_OPEN_FINAL_URL_MISMATCH', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.bodyBytes === 195176, localeId, 'BAN_DIT_LIVE_BODY_BYTES_MISMATCH', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.bodySha256 === '82efd67e1053ac5c313d2072bf799017b2509a417d4118065335d507dc8b8d6c', localeId, 'BAN_DIT_LIVE_BODY_SHA_MISMATCH', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.materialContent === true, localeId, 'BAN_DIT_LIVE_BODY_NOT_MATERIAL', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.semanticTermCounts?.listedHours1000To2300 === 1, localeId, 'BAN_DIT_LISTED_HOURS_LOCATOR_MISSING', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateDitSource?.liveOpenReceipt?.semanticTermCounts?.vendor === 0, localeId, 'BAN_DIT_VENDOR_TERM_COUNT_NOT_ZERO', privateDitSource?.liveOpenReceipt, 'P1')
    expect(privateMarketClaim?.freshnessStatus === 'current', localeId, 'BAN_DIT_MARKET_CLAIM_FRESHNESS_NOT_CURRENT', privateMarketClaim, 'P0')
    expect(sameSet(marketClaim?.sourceIds, ['ban-src-dit']) && /10\.00–23\.00/u.test(marketClaim?.claimText || ''), localeId, 'BAN_DIT_MARKET_CLAIM_NOT_NARROWED_TO_HOURS', marketClaim, 'P1')
    expect(!/รายชื่อร้าน|รายชื่อผู้ค้า|ไดเรกทอรี|vendor|shop list/iu.test(`${marketClaim?.claimText || ''}\n${JSON.stringify(publicDitSource?.supports || {})}`), localeId, 'BAN_DIT_VENDOR_LIST_OVERCLAIM_REINTRODUCED', { marketClaim, supports: publicDitSource?.supports }, 'P1')
    expect(!JSON.stringify(page).includes(deadBanDitShortUrl), localeId, 'BAN_DIT_DEAD_SHORT_URL_IN_PUBLIC_LOCALE', deadBanDitShortUrl, 'P1')
    expect(!researchText.includes(deadBanDitShortUrl), localeId, 'BAN_DIT_DEAD_SHORT_URL_IN_RESEARCH_BYTES', deadBanDitShortUrl, 'P1')
  }

  if (localeId === ids.lad) {
    const exactThaiSchoolClaim = 'เว็บไซต์โรงเรียนอนุบาลสามภาษาบ้านต้นไม้ระบุที่อยู่ทั้งซอยลาดพร้าว 48 และพิบูลอุปถัมภ์ ที่อยู่สองแบบนี้บอกว่าถนนสองระบบพาไปยังสถาบันเดียวกัน'
    const exactEnglishSchoolClaim = 'The BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) website gives addresses on both Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Pibul Upatham (พิบูลอุปถัมภ์), showing that the two road systems serve the same institution.'
    const thaiSchoolClaim = page.evidence?.claimSourceMap?.find((row) => row.claimId === 'lad-claim-school')
    const englishSchoolClaim = page.body?.localizedContent?.en?.claimTranslations?.find((row) => row.claimId === 'lad-claim-school')
    expect(thaiSchoolClaim?.claimText === exactThaiSchoolClaim, localeId, 'LAD_SCHOOL_THAI_CLAIM_OFFICIAL_NAME_MISMATCH', thaiSchoolClaim?.claimText, 'P1')
    expect(englishSchoolClaim?.text === exactEnglishSchoolClaim, localeId, 'LAD_SCHOOL_ENGLISH_CLAIM_OFFICIAL_NAME_MISMATCH', englishSchoolClaim?.text, 'P1')
    expect(!/โรงเรียนบ้านต้นไม้|Ban Ton Mai School/u.test(JSON.stringify(page)), localeId, 'LAD_SCHOOL_SHORTENED_NAME_REINTRODUCED', null, 'P1')
  }

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({
      document: page,
      entry: {
        localeId,
        slug: page.locale?.slug,
        displayTitle: page.locale?.name,
        outputType: page.status?.outputType,
        rendererVariant: page.status?.rendererVariant,
      },
      language,
    })
    const readerText = [
      ...collectReaderStrings(story),
      ...collectReaderStrings({
        scopeNote: story.review?.scopeNote,
        limitations: story.review?.limitations,
      }),
    ].join('\n')
    expect(!forbiddenReaderWorkflow.test(readerText), localeId, 'READER_VISIBLE_WORKFLOW_LANGUAGE', { language })
    expect(story.sources.length === cardSources.length, localeId, 'C4_PROJECTED_SOURCE_COUNT_MISMATCH', { language }, 'P1')
    story.sources.forEach((source, index) => {
      expect(source.note?.[language] === cardSources[index]?.supports?.[language], localeId, 'C4_PROJECTED_SOURCE_NOTE_MISMATCH', {
        language,
        sourceId: source.id,
      }, 'P1')
    })
    if (localeId === ids.lad) {
      const exactSchoolClaim = language === 'th'
        ? 'เว็บไซต์โรงเรียนอนุบาลสามภาษาบ้านต้นไม้ระบุที่อยู่ทั้งซอยลาดพร้าว 48 และพิบูลอุปถัมภ์ ที่อยู่สองแบบนี้บอกว่าถนนสองระบบพาไปยังสถาบันเดียวกัน'
        : 'The BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) website gives addresses on both Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Pibul Upatham (พิบูลอุปถัมภ์), showing that the two road systems serve the same institution.'
      const schoolReaderRow = story.evidencePack?.safeItems?.find((row) => row.claimIds?.includes('lad-claim-school'))
      expect(schoolReaderRow?.text === exactSchoolClaim, localeId, 'LAD_SCHOOL_PRODUCTION_READER_OFFICIAL_NAME_MISMATCH', { language, text: schoolReaderRow?.text }, 'P1')
    }
  }

  for (const candidate of candidateLedger.candidates || []) {
    if (!candidate.selectedAnchor) continue
    expect(candidate.publishable === true, localeId, 'SELECTED_ANCHOR_NOT_PUBLISHABLE', candidate.candidateId)
    expect(candidate.boundary?.contained === true, localeId, 'SELECTED_ANCHOR_NOT_CONTAINED', candidate.candidateId)
    expect(['inside_core', 'edge'].includes(candidate.boundary?.relation), localeId, 'SELECTED_ANCHOR_RELATION_INVALID', {
      candidateId: candidate.candidateId,
      relation: candidate.boundary?.relation || null,
    })
  }
}

expect(renderedSourceCardCount === c4ReaderSourceCardCount && c4SourceNoteCount === 35, null, 'C4_READER_SOURCE_CARD_TOTAL', {
  renderedSourceCardCount,
  declaredReaderSourceCardCount: c4ReaderSourceCardCount,
  declaredSourceNoteCount: c4SourceNoteCount,
}, 'P1')

const entitySeedBindings = new Map([
  [ids.lad, { label: ['lad-claim-unresolved'], reason: ['lad-claim-unresolved'] }],
  [ids.tobacco, { label: ['tob-claim-unresolved'], reason: ['tob-claim-unresolved'] }],
  [ids.south, { label: ['south-claim-unresolved'], reason: ['south-claim-unresolved', 'south-claim-watdao-address'] }],
])

for (const localeId of [ids.lad, ids.tobacco, ids.south]) {
  const page = pages.get(localeId)
  const selected = candidateLedgers.get(localeId).candidates.filter((candidate) => candidate.selectedAnchor)
  expect(page.status?.outputType === 'entity_resolution_pack', localeId, 'ENTITY_OUTPUT_TYPE_CHANGED')
  expect(selected.length === 0, localeId, 'ENTITY_SELECTED_ANCHOR_NOT_ZERO', selected.length)
  expect(!page.body?.supportedModules?.routeDraft, localeId, 'ENTITY_ROUTE_PRESENT')
  expect(!page.media?.hero, localeId, 'ENTITY_HERO_PRESENT')

  const rawPack = page.body?.localizedContent?.en?.publicSeed
  const story = outputDocumentToStory({
    document: page,
    entry: {
      localeId,
      slug: page.locale?.slug,
      displayTitle: page.locale?.name,
      outputType: page.status?.outputType,
      rendererVariant: page.status?.rendererVariant,
    },
    language: 'en',
  })
  expect(!forbiddenEntityWorkflow.test(JSON.stringify(rawPack)), localeId, 'ENTITY_ENGLISH_RAW_WORKFLOW_COPY', rawPack, 'P1')
  expect(!forbiddenEntityWorkflow.test(JSON.stringify({ evidencePack: story.evidencePack, sources: story.sources })), localeId, 'ENTITY_ENGLISH_PRODUCTION_WORKFLOW_COPY', null, 'P1')
  const rawThaiPack = page.body?.publicSeed
  const thaiStory = outputDocumentToStory({
    document: page,
    entry: {
      localeId,
      slug: page.locale?.slug,
      displayTitle: page.locale?.name,
      outputType: page.status?.outputType,
      rendererVariant: page.status?.rendererVariant,
    },
    language: 'th',
  })
  expect(!forbiddenThaiEntityWorkflow.test(JSON.stringify(rawThaiPack)), localeId, 'ENTITY_THAI_RAW_WORKFLOW_COPY', rawThaiPack, 'P1')
  expect(!forbiddenThaiEntityWorkflow.test(JSON.stringify(thaiStory.evidencePack)), localeId, 'ENTITY_THAI_PRODUCTION_WORKFLOW_COPY', thaiStory.evidencePack, 'P1')

  const expected = entitySeedBindings.get(localeId)
  for (const language of ['th', 'en']) {
    const rawSeed = language === 'th' ? page.body?.publicSeed : rawPack
    const rows = {
      label: language === 'th' ? rawSeed?.labelInDatasetTh : rawSeed?.label,
      reason: language === 'th' ? rawSeed?.whyResolutionMattersTh : rawSeed?.reason,
    }
    const localizedStory = outputDocumentToStory({
      document: page,
      entry: {
        localeId,
        slug: page.locale?.slug,
        displayTitle: page.locale?.name,
        outputType: page.status?.outputType,
        rendererVariant: page.status?.rendererVariant,
      },
      language,
    })
    const projectedRows = {
      label: localizedStory.evidencePack?.knownItems?.[0],
      reason: localizedStory.evidencePack?.reasonItems?.[0],
    }
    for (const surface of ['label', 'reason']) {
      const expectedClaimIds = expected[surface]
      const expectedSourceIds = canonicalSourcesFor(page, expectedClaimIds)
      expect(JSON.stringify(rows[surface]?.claimIds) === JSON.stringify(expectedClaimIds), localeId, 'ENTITY_RAW_SEED_CLAIM_BINDING_MISMATCH', { language, surface, row: rows[surface] }, 'P1')
      expect(JSON.stringify(rows[surface]?.sourceIds) === JSON.stringify(expectedSourceIds), localeId, 'ENTITY_RAW_SEED_SOURCE_BINDING_MISMATCH', { language, surface, row: rows[surface] }, 'P1')
      expect(JSON.stringify(projectedRows[surface]?.claimIds) === JSON.stringify(expectedClaimIds), localeId, 'ENTITY_READER_SEED_CLAIM_BINDING_MISMATCH', { language, surface, row: projectedRows[surface] }, 'P1')
      expect(JSON.stringify(projectedRows[surface]?.sourceIds) === JSON.stringify(expectedSourceIds), localeId, 'ENTITY_READER_SEED_SOURCE_BINDING_MISMATCH', { language, surface, row: projectedRows[surface] }, 'P1')
      expect((projectedRows[surface]?.sourceRefs || []).length === expectedSourceIds.length, localeId, 'ENTITY_READER_SEED_CITATION_COUNT_MISMATCH', { language, surface, row: projectedRows[surface] }, 'P1')
      expect((projectedRows[surface]?.sourceRefs || []).every((source) => /^https:\/\//u.test(source.url || '')), localeId, 'ENTITY_READER_SEED_NON_HTTPS_CITATION', { language, surface, row: projectedRows[surface] }, 'P1')
    }
    expect(JSON.stringify(localizedStory.heroClaimIds) === JSON.stringify(expected.label), localeId, 'ENTITY_HERO_CLAIM_BINDING_MISMATCH', { language, heroClaimIds: localizedStory.heroClaimIds }, 'P1')
    expect(JSON.stringify((localizedStory.heroSourceRefs || []).map((source) => source.id)) === JSON.stringify(canonicalSourcesFor(page, expected.label)), localeId, 'ENTITY_HERO_SOURCE_BINDING_MISMATCH', { language, heroSourceRefs: localizedStory.heroSourceRefs }, 'P1')
  }
}

const ladPage = pages.get(ids.lad)
const ladSchoolSource = ladPage.evidence?.sources?.find((source) => source.id === 'lad-src-school')
const ladSchoolLedgerSource = sourceLedgers.get(ids.lad).sources?.find((source) => source.sourceId === 'lad-src-school')
const ladSchoolClaim = ladPage.evidence?.claimSourceMap?.find((claim) => claim.claimId === 'lad-claim-school')
const ladSchoolClaimEn = ladPage.body?.localizedContent?.en?.claimTranslations?.find((claim) => claim.claimId === 'lad-claim-school')
const ladUnresolvedClaim = ladPage.evidence?.claimSourceMap?.find((claim) => claim.claimId === 'lad-claim-unresolved')
const ladUnresolvedClaimEn = ladPage.body?.localizedContent?.en?.claimTranslations?.find((claim) => claim.claimId === 'lad-claim-unresolved')
const ladRoadStudySource = ladPage.evidence?.sources?.find((source) => source.id === 'lad-src-road-study')
const ladRoadStudyLedgerSource = sourceLedgers.get(ids.lad).sources?.find((source) => source.sourceId === 'lad-src-road-study')
const ladRoadStudyClaim = ladPage.evidence?.claimSourceMap?.find((claim) => claim.claimId === 'lad-claim-network')
const ladRoadStudyCandidate = (candidateLedgers.get(ids.lad).candidates || []).find((candidate) => candidate.candidateId === 'lad-cand-sabaijai')
expect(/973 Soi Lat Phrao 48 and 973\/2 Pibul Upatham\/Sutthisan Winitchai addresses/u.test(ladSchoolLedgerSource?.evidenceLocator || ''), ids.lad, 'LAD_SCHOOL_LEDGER_OPERATOR_ADDRESS_CAP_MISSING', ladSchoolLedgerSource?.evidenceLocator, 'P1')
expect(sameSet(ladSchoolClaim?.sourceIds, ['lad-src-school']), ids.lad, 'LAD_SCHOOL_THAI_CLAIM_SOURCE_CAP_MISMATCH', ladSchoolClaim, 'P1')
expect(sameSet(ladSchoolClaimEn?.sourceIds, ['lad-src-school']), ids.lad, 'LAD_SCHOOL_ENGLISH_CLAIM_SOURCE_CAP_MISMATCH', ladSchoolClaimEn, 'P1')
expect(/พิบูลอุปถัมภ์/u.test(ladSchoolClaim?.claimText || '') && !/สบายใจ/u.test(ladSchoolClaim?.claimText || ''), ids.lad, 'LAD_SCHOOL_THAI_CLAIM_ADDRESS_MISMATCH', ladSchoolClaim?.claimText, 'P1')
expect(/Pibul Upatham/u.test(ladSchoolClaimEn?.text || '') && !/Sabai Jai/iu.test(ladSchoolClaimEn?.text || ''), ids.lad, 'LAD_SCHOOL_ENGLISH_CLAIM_ADDRESS_MISMATCH', ladSchoolClaimEn?.text, 'P1')
expect(!ladRoadStudySource && !ladRoadStudyLedgerSource && !ladRoadStudyClaim && !ladRoadStudyCandidate, ids.lad, 'LAD_EMPTY_ROAD_STUDY_STILL_PROMOTED', { ladRoadStudySource, ladRoadStudyLedgerSource, ladRoadStudyClaim, ladRoadStudyCandidate }, 'P1')
expect(sameSet(ladUnresolvedClaim?.sourceIds, ['lad-src-election', 'lad-src-motorbike', 'lad-src-pumps', 'lad-src-school', 'lad-src-eia']), ids.lad, 'LAD_UNRESOLVED_THAI_SOURCE_CAP_MISMATCH', ladUnresolvedClaim, 'P1')
expect(sameSet(ladUnresolvedClaimEn?.sourceIds, ['lad-src-election', 'lad-src-motorbike', 'lad-src-pumps', 'lad-src-school', 'lad-src-eia']), ids.lad, 'LAD_UNRESOLVED_ENGLISH_SOURCE_CAP_MISMATCH', ladUnresolvedClaimEn, 'P1')
const ladResearchLogText = JSON.stringify(logs.get(ids.lad))
expect(
  /former road-study URL was removed from evidence, reader cards, claims and dependent public wording/iu.test(ladResearchLogText)
    && /direct current response is empty HTML rather than a non-empty PDF/iu.test(ladResearchLogText)
    && /rejected_other_documented_reason/u.test(ladResearchLogText),
  ids.lad,
  'LAD_EMPTY_ROAD_STUDY_REJECTION_RECEIPT_MISSING',
  null,
  'P1',
)
expect(!/สบายใจ|Sabai Jai/iu.test(JSON.stringify(ladSchoolSource?.supports || {})), ids.lad, 'LAD_SCHOOL_PROJECTED_NOTE_CROSSES_INTO_ROAD_STUDY', ladSchoolSource?.supports, 'P1')
for (const language of ['th', 'en']) {
  const story = outputDocumentToStory({
    document: ladPage,
    entry: {
      localeId: ids.lad,
      slug: ladPage.locale?.slug,
      displayTitle: ladPage.locale?.name,
      outputType: ladPage.status?.outputType,
      rendererVariant: ladPage.status?.rendererVariant,
    },
    language,
  })
  const sabaiRows = [
    ...(story.evidencePack?.knownItems || []),
    ...(story.evidencePack?.reasonItems || []),
    ...(story.evidencePack?.safeItems || []),
    ...(story.evidencePack?.questionItems || []),
    ...(story.evidencePack?.nextItems || []),
  ].filter((row) => /สบายใจ|Sabai Jai/iu.test(row.text || ''))
  expect(sabaiRows.length === 0, ids.lad, 'LAD_UNSUPPORTED_SABAI_JAI_READER_ROW_REINTRODUCED', { language, sabaiRows }, 'P1')
  expect(!(story.sources || []).some((source) => source.id === 'lad-src-road-study'), ids.lad, 'LAD_EMPTY_ROAD_STUDY_READER_CARD_REINTRODUCED', { language }, 'P1')
}

const expectedThaiNextActions = new Map([
  [ids.lad, 'เทียบป้ายและที่อยู่ที่คนในพื้นที่ใช้ตลอดซอยหลักกับแยกย่อย แล้วดูทางเข้าสาธารณะ ทางข้าม และจุดกลับก่อนแนะนำให้ใครเดินทางมา'],
  [ids.south, 'เทียบคำว่า “ใต้” กับป้าย ที่อยู่ของสถาบัน และชื่อที่คนในพื้นที่ใช้ แล้วดูทางเข้าสาธารณะและทางเข้าของแต่ละแห่งก่อนถือว่าสถาบันใดเป็นสถานที่ตามชื่อนี้'],
])
for (const [localeId, expectedNextAction] of expectedThaiNextActions) {
  const page = pages.get(localeId)
  const story = outputDocumentToStory({
    document: page,
    entry: {
      localeId,
      slug: page.locale?.slug,
      displayTitle: page.locale?.name,
      outputType: page.status?.outputType,
      rendererVariant: page.status?.rendererVariant,
    },
    language: 'th',
  })
  expect(page.body?.publicSeed?.nextActionTh === expectedNextAction, localeId, 'ENTITY_THAI_RAW_READER_ACTION_MISMATCH', page.body?.publicSeed?.nextActionTh, 'P1')
  expect(story.evidencePack?.nextItems?.[0]?.text === expectedNextAction, localeId, 'ENTITY_THAI_PRODUCTION_READER_ACTION_MISMATCH', story.evidencePack?.nextItems?.[0]?.text, 'P1')
}

expect(/street signs.*locally used addresses.*public approaches.*crossings.*return points/isu.test(pages.get(ids.lad).body?.localizedContent?.en?.publicSeed?.nextAction || ''), ids.lad, 'LAD_DIRECT_SIGN_APPROACH_ACTION_MISSING', null, 'P1')
expect(/current signs.*steward names.*public approaches.*thresholds.*return points/isu.test(pages.get(ids.tobacco).body?.localizedContent?.en?.publicSeed?.nextAction || ''), ids.tobacco, 'TOBACCO_DIRECT_SIGN_APPROACH_ACTION_MISSING', null, 'P1')
expect(/South.*signs.*institutional addresses.*locally used names.*public approaches.*entrances/isu.test(pages.get(ids.south).body?.localizedContent?.en?.publicSeed?.nextAction || ''), ids.south, 'SOUTH_DIRECT_SIGN_APPROACH_ACTION_MISSING', null, 'P1')

const banPage = pages.get(ids.ban)
const banCandidates = candidateLedgers.get(ids.ban).candidates
expect(banPage.status?.outputType === 'source_limited_planning_draft', ids.ban, 'BAN_OUTPUT_TYPE_CHANGED')
expect(banCandidates.filter((candidate) => candidate.selectedAnchor).length === 0, ids.ban, 'BAN_SELECTED_ANCHOR_NOT_ZERO')
expect(banPage.body?.supportedModules?.routeDraft?.routeWithheld === true, ids.ban, 'BAN_ROUTE_NOT_WITHHELD')
expect((banPage.body?.supportedModules?.routeDraft?.stops || []).length === 0, ids.ban, 'BAN_ROUTE_STOPS_NOT_ZERO')
expect(banPage.body?.supportedModules?.decision?.recommendedDuration === null, ids.ban, 'BAN_DURATION_NOT_NULL')
for (const [language, modules] of [
  ['th', banPage.body?.supportedModules],
  ['en', banPage.body?.localizedContent?.en?.supportedModules],
]) {
  expect(sameSet(modules?.routeDraft?.claimRefs?.mapNote, ['ban-claim-community-links', 'ban-claim-no-open', 'ban-claim-market']), ids.ban, 'BAN_MAP_NOTE_CLAIM_BINDING_MISMATCH', language, 'P1')
  expect(sameSet(modules?.routeDraft?.sourceRefs?.mapNote, ['ban-src-sac', 'ban-src-gov', 'ban-src-dit']), ids.ban, 'BAN_MAP_NOTE_SOURCE_BINDING_MISMATCH', language, 'P1')
  expect(Boolean(modules?.routeDraft?.evidenceStatus?.mapNote), ids.ban, 'BAN_MAP_NOTE_EVIDENCE_STATUS_MISSING', language, 'P1')
}
for (const candidateId of ['ban-cand-market', 'ban-cand-sala', 'ban-cand-trok-lakhon']) {
  const candidate = banCandidates.find((row) => row.candidateId === candidateId)
  expect(Boolean(candidate), ids.ban, 'BAN_CONTEXT_CANDIDATE_MISSING', candidateId)
  expect(candidate?.selectedAnchor === false, ids.ban, 'BAN_OUTSIDE_CONTEXT_SELECTED', candidateId)
  expect(candidate?.boundary?.contained === false, ids.ban, 'BAN_EXPECTED_OUTSIDE_CONTEXT_NOT_OUTSIDE', candidateId)
}

const watPage = pages.get(ids.wat)
const watCandidates = candidateLedgers.get(ids.wat).candidates
const watSelected = watCandidates.filter((candidate) => candidate.selectedAnchor)
const watContextCandidateIds = [
  'wat-cand-public-entry',
  'wat-cand-school-edge',
  'wat-cand-ubosot',
  'wat-cand-chedi',
  'wat-cand-buddha',
]
expect(watPage.status?.outputType === 'source_limited_planning_draft', ids.wat, 'WAT_OUTPUT_TYPE_CHANGED')
expect(watSelected.length === 0, ids.wat, 'WAT_SELECTED_ANCHORS_NOT_WITHHELD', watSelected.map((candidate) => candidate.candidateId))
for (const candidateId of watContextCandidateIds) {
  const candidate = watCandidates.find((row) => row.candidateId === candidateId)
  expect(Boolean(candidate), ids.wat, 'WAT_FACTUAL_CONTEXT_CANDIDATE_MISSING', candidateId, 'P1')
  expect(candidate?.selectedAnchor === false, ids.wat, 'WAT_CONTEXT_CANDIDATE_STILL_SELECTED', candidateId)
  expect(candidate?.experiencePrimitive === true, ids.wat, 'WAT_CONTEXT_EXPERIENCE_PRIMITIVE_MISSING', candidateId)
  expect(candidate?.boundary?.contained === true, ids.wat, 'WAT_CONTEXT_CANDIDATE_CONTAINMENT_CHANGED', candidateId, 'P1')
}
const watPrewriting = prewritings.get(ids.wat)
expect(watPrewriting?.routeSpine?.routeWithheld === true, ids.wat, 'WAT_PREWRITING_ROUTE_NOT_WITHHELD')
expect((watPrewriting?.routeSpine?.selectedCandidateIds || []).length === 0, ids.wat, 'WAT_PREWRITING_SELECTED_CANDIDATES_REMAIN', watPrewriting?.routeSpine?.selectedCandidateIds)
expect(watPrewriting?.routeSpine?.arrivalLogic === 'none' && watPrewriting?.routeSpine?.returnLogic === 'none', ids.wat, 'WAT_PREWRITING_ARRIVAL_RETURN_REMAIN_ACTIVE', watPrewriting?.routeSpine)
expect((watPrewriting?.experienceInventory || []).length === 5, ids.wat, 'WAT_PREWRITING_CONTEXT_PRIMITIVES_NOT_FIVE', watPrewriting?.experienceInventory)

const watDurationResidue = /(?:2\s*[–-]\s*3(?:\s*ชั่วโมง|\s*hours?)?|two\s+to\s+three(?:\s+hours?)?)/iu
const watActiveSequenceResidue = /ลำดับด้านล่าง|เดินตามลำดับ|เริ่ม(?:เรื่อง)?ที่.+(?:แล้ว|ค่อย)|(?:begin|start) (?:the story )?(?:at|with).+(?:then|follow)|sequence below|follow(?:ing)? (?:the|this) (?:order|sequence)/iu
for (const [language, modules] of [
  ['th', watPage.body?.supportedModules],
  ['en', watPage.body?.localizedContent?.en?.supportedModules],
]) {
  expect(JSON.stringify(modules?.routeDraft) === JSON.stringify({ routeWithheld: true, stops: [] }), ids.wat, 'WAT_RAW_ROUTE_NOT_FULLY_WITHHELD', { language, routeDraft: modules?.routeDraft })
  expect(Object.hasOwn(modules?.decision || {}, 'recommendedDuration') && modules.decision.recommendedDuration === null, ids.wat, 'WAT_RAW_DURATION_NOT_EXPLICIT_NULL', language)
  for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
    expect(!Object.hasOwn(modules?.decision?.[mapName] || {}, 'recommendedDuration'), ids.wat, 'WAT_DURATION_BINDING_SHELL_REMAINS', { language, mapName })
  }
  const rawReaderSurface = JSON.stringify({
    quickAnswer: modules?.identity?.quickAnswer,
    honestNote: modules?.story?.honestNote,
    faqs: modules?.faqDrafts,
    routeDraft: modules?.routeDraft,
  })
  expect(!watDurationResidue.test(rawReaderSurface), ids.wat, 'WAT_RAW_RECOMMENDED_DURATION_RESIDUE', { language, rawReaderSurface })
  expect(!watActiveSequenceResidue.test(rawReaderSurface), ids.wat, 'WAT_RAW_ACTIVE_SEQUENCE_RESIDUE', { language, rawReaderSurface })

  const worshipChapter = modules?.story?.chapters?.find((row) => row.chapterId === 'wat-scene-worship')
  const worshipClaims = ['wat-claim-status', 'wat-claim-ubosot', 'wat-claim-heights']
  expect(sameSet(worshipChapter?.claimIds, worshipClaims), ids.wat, 'WAT_WORSHIP_CHAPTER_CLAIM_UNION_CHANGED', { language, worshipChapter }, 'P1')
  expect(sameSet(worshipChapter?.sourceIds, canonicalSourcesFor(watPage, worshipClaims)), ids.wat, 'WAT_WORSHIP_CHAPTER_SOURCE_UNION_CHANGED', { language, worshipChapter }, 'P1')

  const story = outputDocumentToStory({
    document: watPage,
    entry: {
      localeId: ids.wat,
      slug: watPage.locale?.slug,
      displayTitle: watPage.locale?.name,
      outputType: watPage.status?.outputType,
      rendererVariant: watPage.status?.rendererVariant,
    },
    language,
  })
  expect(story.meta?.recommendedDuration === null, ids.wat, 'WAT_PRODUCTION_DURATION_REMAINS', language)
  expect((story.meta?.recommendedDurationClaimIds || []).length === 0 && (story.meta?.recommendedDurationSourceIds || []).length === 0 && (story.meta?.recommendedDurationSourceRefs || []).length === 0, ids.wat, 'WAT_PRODUCTION_DURATION_RECEIPT_SHELL_REMAINS', language)
  expect(story.routeGuide?.intro == null && (story.routeGuide?.options || []).length === 0 && story.routeGuide?.isDraft === false, ids.wat, 'WAT_PRODUCTION_ROUTE_GUIDE_REMAINS', { language, routeGuide: story.routeGuide })
  expect((story.trip?.steps?.[language] || []).length === 0 && story.trip?.friction == null, ids.wat, 'WAT_PRODUCTION_TRIP_REMAINS', { language, trip: story.trip })
  expect((story.keyHighlights || []).length === 0 && (story.heroMeta || []).length === 0, ids.wat, 'WAT_PRODUCTION_DURATION_CHROME_REMAINS', language)
  expect((story.chapters || []).length === 3 && story.chapters.every((chapter) => chapter.sourceRefs?.length > 0), ids.wat, 'WAT_PRODUCTION_STORY_CHAPTERS_OR_CITATIONS_MISSING', { language, chapters: story.chapters }, 'P1')
  const productionReaderSurface = JSON.stringify({
    quickAnswer: story.quickAnswer,
    honestNote: story.opening?.honestNote,
    faqs: story.faqs,
    routeGuide: story.routeGuide,
    trip: story.trip,
    meta: story.meta,
  })
  expect(!watDurationResidue.test(productionReaderSurface), ids.wat, 'WAT_PRODUCTION_RECOMMENDED_DURATION_RESIDUE', { language, productionReaderSurface })
  expect(!watActiveSequenceResidue.test(productionReaderSurface), ids.wat, 'WAT_PRODUCTION_ACTIVE_SEQUENCE_RESIDUE', { language, productionReaderSurface })
}
expect(claimLedgers.get(ids.wat).claims.some((claim) => claim.claimId === 'wat-claim-study-grain'), ids.wat, 'WAT_2025_STUDY_CLAIM_MISSING')
expect(sourceLedgers.get(ids.wat).sources.some((source) => source.sourceId === 'wat-src-thonburi-2025'), ids.wat, 'WAT_R2_SOURCE_MISSING')

const watBmaProjectedSource = watPage.evidence?.sources?.find((source) => source.id === 'wat-src-bma-study')
const watBmaLedgerSource = sourceLedgers.get(ids.wat).sources.find((source) => source.sourceId === 'wat-src-bma-study')
const watBmaReceiptRecord = (logs.get(ids.wat).rounds || [])
  .flatMap((round) => round.attempts || [])
  .flatMap((attempt) => attempt.resultRecords || [])
  .find((record) => record.sourceId === 'wat-src-bma-study')
const watBmaCanonicalUrl = watBmaLedgerSource?.canonicalUrl || ''
expect(Boolean(watBmaProjectedSource && watBmaLedgerSource && watBmaReceiptRecord), ids.wat, 'WAT_BMA_PDF_RECORD_MISSING', null, 'P1')
expect(watBmaProjectedSource?.url === watBmaCanonicalUrl && watBmaReceiptRecord?.finalUrl === watBmaCanonicalUrl, ids.wat, 'WAT_BMA_PDF_URL_PARITY_MISMATCH', { projected: watBmaProjectedSource?.url, ledger: watBmaCanonicalUrl, receipt: watBmaReceiptRecord?.finalUrl }, 'P1')
expect(/%E0%B8%97%E0%B9%88%E0%B8%AD\.pdf$/u.test(watBmaCanonicalUrl), ids.wat, 'WAT_BMA_CANONICAL_PDF_FILENAME_MISMATCH', watBmaCanonicalUrl, 'P1')
expect(!/การท่องเที่ยว\.pdf$/u.test(decodeURIComponent(watBmaCanonicalUrl)), ids.wat, 'WAT_BMA_DEAD_PDF_URL_RETAINED', watBmaCanonicalUrl, 'P1')
expect(/PDF page 59/u.test(watBmaLedgerSource?.evidenceLocator || ''), ids.wat, 'WAT_BMA_PAGE_59_LOCATOR_MISSING', watBmaLedgerSource?.evidenceLocator, 'P1')
for (const [surface, receipt] of [
  ['source_ledger', watBmaLedgerSource?.liveOpenReceipt],
  ['research_receipt', watBmaReceiptRecord?.liveOpenReceipt],
]) {
  expect(receipt?.httpStatus === 200, ids.wat, 'WAT_BMA_LIVE_HTTP_STATUS_MISMATCH', { surface, receipt }, 'P1')
  expect(receipt?.contentType === 'application/pdf', ids.wat, 'WAT_BMA_LIVE_CONTENT_TYPE_MISMATCH', { surface, receipt }, 'P1')
  expect(receipt?.downloadedBytes === 9627068, ids.wat, 'WAT_BMA_LIVE_BYTE_COUNT_MISMATCH', { surface, receipt }, 'P1')
  expect(receipt?.pageCount === 84, ids.wat, 'WAT_BMA_LIVE_PAGE_COUNT_MISMATCH', { surface, receipt }, 'P1')
  expect(receipt?.finalUrl === watBmaCanonicalUrl, ids.wat, 'WAT_BMA_LIVE_FINAL_URL_MISMATCH', { surface, receipt }, 'P1')
  expect(/PDF page 59/u.test(receipt?.locatorVerified || ''), ids.wat, 'WAT_BMA_LIVE_PAGE_59_VERIFICATION_MISSING', { surface, receipt }, 'P1')
}

const tobaccoPage = pages.get(ids.tobacco)
const tobaccoThaiPurchase = tobaccoPage.evidence?.claimSourceMap?.find((row) => row.claimId === 'tob-claim-owner-history')
const tobaccoEnglishPurchase = tobaccoPage.body?.localizedContent?.en?.claimTranslations?.find((row) => row.claimId === 'tob-claim-owner-history')
expect(tobaccoThaiPurchase?.claimText === 'ประวัติการยาสูบระบุว่า พ.ศ. 2493 พลตรี หลวงชำนาญยุทธศิลป์ลงทุนซื้อที่ดินบริเวณคลองเตยประมาณ 641 ไร่ เพื่อสร้างศูนย์อำนวยการโรงงานยาสูบ', ids.tobacco, 'TOBACCO_NAMED_PURCHASER_THAI_MISMATCH', tobaccoThaiPurchase?.claimText, 'P1')
expect(tobaccoEnglishPurchase?.text === 'The Tobacco Authority history page says that in 1950 Major General Luang Chamnan Yutthasin (พลตรี หลวงชำนาญยุทธศิลป์) invested in buying about 641 rai in Khlong Toei (คลองเตย) to establish a tobacco-factory administration centre.', ids.tobacco, 'TOBACCO_NAMED_PURCHASER_ENGLISH_MISMATCH', tobaccoEnglishPurchase?.text, 'P1')
expect(!/Tobacco Authority of Thailand.*\bit bought/iu.test(tobaccoEnglishPurchase?.text || ''), ids.tobacco, 'TOBACCO_INSTITUTIONAL_PURCHASER_MISATTRIBUTION', tobaccoEnglishPurchase?.text, 'P1')

const watExactSchoolName = 'โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์'
const watBuildingThai = watPage.evidence?.claimSourceMap?.find((row) => row.claimId === 'wat-claim-building')
const watBuildingEnglish = watPage.body?.localizedContent?.en?.claimTranslations?.find((row) => row.claimId === 'wat-claim-building')
expect(watBuildingThai?.claimText === `${watExactSchoolName}วางศิลาฤกษ์ พ.ศ. 2493 เสร็จ พ.ศ. 2497 เป็นอาคารคอนกรีตเสริมเหล็กสามชั้นที่สำนักเรียนระบุว่ายังใช้ด้านการเรียนและสอบ`, ids.wat, 'WAT_EXACT_SCHOOL_NAME_THAI_MISMATCH', watBuildingThai?.claimText, 'P1')
expect(watBuildingEnglish?.text?.includes(`Phra Pariyattidhamma Phawana Nusonthi School (${watExactSchoolName})`), ids.wat, 'WAT_EXACT_SCHOOL_NAME_ENGLISH_MISSING', watBuildingEnglish?.text, 'P1')
expect(!/อาคารภาวนานุสนธิ|Phawana Nusonthi Building/u.test(JSON.stringify(watPage.body)), ids.wat, 'WAT_SHORTENED_SCHOOL_NAME_LEAK', null, 'P1')
expect(!/ธรณีไม่ชัด/u.test(JSON.stringify(watPage.body)), ids.wat, 'WAT_OPAQUE_THRESHOLD_WORDING', null, 'P2')
expect(JSON.stringify(watPage.body).includes('หยุดอยู่ภายนอกเมื่อทางเข้าหรือขอบพื้นที่ไม่ชัด'), ids.wat, 'WAT_CONCRETE_ENTRANCE_EDGE_RULE_MISSING', null, 'P2')
const watEnglishLearningChapter = watPage.body?.localizedContent?.en?.supportedModules?.story?.chapters?.find((row) => row.chapterId === 'wat-scene-learning')
expect(watEnglishLearningChapter?.respectNote === 'Do not enter classrooms, examination rooms or the library, and never photograph learners without permission.', ids.wat, 'WAT_ENGLISH_LEARNING_RESPECT_WORDING_MISMATCH', watEnglishLearningChapter?.respectNote, 'P1')
expect(!/classrooms, examinations or the library/iu.test(watEnglishLearningChapter?.respectNote || ''), ids.wat, 'WAT_ENGLISH_LEARNING_RESPECT_OLD_WORDING', watEnglishLearningChapter?.respectNote, 'P1')

const ladRounds = new Set((logs.get(ids.lad).rounds || []).map((round) => round.roundId))
expect(ladRounds.has('R2'), ids.lad, 'LAD_R2_ROUND_MISSING')
for (const localeId of [ids.ban, ids.lad]) {
  const queries = (logs.get(localeId).rounds || []).flatMap((round) => round.attempts || []).map((attempt) => attempt.query || '')
  expect(queries.some((query) => /Michelin/iu.test(query)), localeId, 'MICHELIN_ATTEMPT_MISSING')
}

for (const localeId of localeIds) {
  const page = pages.get(localeId)
  const ledger = mediaLedgers.get(localeId)
  const selected = (ledger.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal')
  expect(selected.length === 0, localeId, 'SELECTED_HERO_NOT_ZERO', selected.map((asset) => asset.mediaAssetId))
  expect(!page.media?.hero, localeId, 'PUBLIC_HERO_PRESENT')
}
expect(mediaLedgers.get(ids.wat).selectionReview?.priorHeroDisposition === 'withheld_after_revalidation', ids.wat, 'WAT_PRIOR_HERO_DISPOSITION')
expect((mediaLedgers.get(ids.wat).mediaAssets || []).filter((asset) => asset.status === 'withheld_after_revalidation').length === 2, ids.wat, 'WAT_REVALIDATED_MEDIA_COUNT')
expect((mediaLedgers.get(ids.ban).mediaAssets || [])[0]?.exactBinarySha256 === '56d4d95f608abf87202cf85e59f755c3658aa32ceb0a8e1651e70b258c401ded', ids.ban, 'BAN_MEDIA_BINARY_SHA_MISMATCH')
expect((mediaLedgers.get(ids.tobacco).mediaAssets || [])[0]?.exactBinarySha256 === '2858ed79f9af3094668ec7db7df63101a27719a5ad7f9d3f3fd2263d0a577fe2', ids.tobacco, 'TOBACCO_MEDIA_BINARY_SHA_MISMATCH')

for (const localeId of [ids.ban, ids.wat]) {
  const page = pages.get(localeId)
  const th = page.body?.supportedModules
  const en = page.body?.localizedContent?.en?.supportedModules
  expect((th?.story?.paragraphs || []).length === (th?.story?.paragraphEvidence || []).length, localeId, 'THAI_PARAGRAPH_BINDING_COUNT')
  expect((en?.story?.paragraphs || []).length === (en?.story?.paragraphEvidence || []).length, localeId, 'ENGLISH_PARAGRAPH_BINDING_COUNT')
  expect((th?.noticingDraft || []).length >= 3 && (en?.noticingDraft || []).length >= 3, localeId, 'NOTICING_COUNT_BELOW_THREE')
  expect((th?.comfortRespectDraft?.items || []).length >= 2 && (en?.comfortRespectDraft?.items || []).length >= 2, localeId, 'RESPECT_COUNT_BELOW_TWO')

  for (const [language, modules] of [['th', th], ['en', en]]) {
    for (const [index, evidence] of (modules?.story?.paragraphEvidence || []).entries()) {
      expect((evidence.claimIds || []).length > 0, localeId, 'C4_PARAGRAPH_CLAIM_BINDING_MISSING', { language, index }, 'P1')
      expect(sameSet(evidence.sourceIds, canonicalSourcesFor(page, evidence.claimIds)), localeId, 'C4_PARAGRAPH_CANONICAL_SOURCE_UNION_MISMATCH', { language, index, evidence }, 'P1')
    }
    for (const [index, faqRow] of (modules?.faqDrafts || []).entries()) {
      expect((faqRow.claimIds || []).length > 0, localeId, 'C4_FAQ_CLAIM_BINDING_MISSING', { language, index }, 'P1')
      expect(sameSet(faqRow.sourceIds, canonicalSourcesFor(page, faqRow.claimIds)), localeId, 'C4_FAQ_CANONICAL_SOURCE_UNION_MISMATCH', { language, index, faqRow }, 'P1')
    }

    const story = outputDocumentToStory({
      document: page,
      entry: {
        localeId,
        slug: page.locale?.slug,
        displayTitle: page.locale?.name,
        outputType: page.status?.outputType,
        rendererVariant: page.status?.rendererVariant,
      },
      language,
    })
    const openingRows = story.opening?.paragraphs?.[language] || []
    expect(openingRows.length === (modules?.story?.paragraphEvidence || []).length, localeId, 'C4_PRODUCTION_OPENING_COUNT_MISMATCH', { language }, 'P1')
    for (const [index, row] of openingRows.entries()) {
      const declared = modules.story.paragraphEvidence[index]
      expect(sameSet(row.claimIds, declared.claimIds), localeId, 'C4_PRODUCTION_OPENING_CLAIM_BINDING_MISMATCH', { language, index, row }, 'P1')
      expect(sameSet(row.sourceIds, canonicalSourcesFor(page, row.claimIds)), localeId, 'C4_PRODUCTION_OPENING_SOURCE_UNION_MISMATCH', { language, index, row }, 'P1')
      expect(row.sourceRefs?.length === row.sourceIds?.length && row.sourceRefs.length > 0, localeId, 'C4_PRODUCTION_OPENING_CITATION_MISSING', { language, index, row }, 'P1')
    }
    expect((story.faqs || []).length === (modules?.faqDrafts || []).length, localeId, 'C4_PRODUCTION_FAQ_COUNT_MISMATCH', { language }, 'P1')
    for (const [index, row] of (story.faqs || []).entries()) {
      const declared = modules.faqDrafts[index]
      expect(sameSet(row.claimIds, declared.claimIds), localeId, 'C4_PRODUCTION_FAQ_CLAIM_BINDING_MISMATCH', { language, index, row }, 'P1')
      expect(sameSet(row.sourceIds, canonicalSourcesFor(page, row.claimIds)), localeId, 'C4_PRODUCTION_FAQ_SOURCE_UNION_MISMATCH', { language, index, row }, 'P1')
      expect(row.sourceRefs?.length === row.sourceIds?.length && row.sourceRefs.length > 0, localeId, 'C4_PRODUCTION_FAQ_CITATION_MISSING', { language, index, row }, 'P1')
    }
  }

  for (let index = 0; index < (th?.faqDrafts || []).length; index += 1) {
    expect(sameSet(th.faqDrafts[index].claimIds, en.faqDrafts[index].claimIds), localeId, 'C4_FAQ_TH_EN_CLAIM_PARITY_MISMATCH', index, 'P1')
    expect(sameSet(th.faqDrafts[index].sourceIds, en.faqDrafts[index].sourceIds), localeId, 'C4_FAQ_TH_EN_SOURCE_PARITY_MISMATCH', index, 'P1')
  }
}

const watEnglishRouteNames = new Map([
  ['wat-cand-chedi', 'Maha Ratchamongkhon Chedi (พระมหาเจดีย์มหารัชมงคล)'],
  ['wat-cand-buddha', 'Phra Buddha Dhammakaya Thep Mongkhon (พระพุทธธรรมกายเทพมงคล)'],
])
const watEnglishModules = watPage.body?.localizedContent?.en?.supportedModules
const watEnglishStory = outputDocumentToStory({
  document: watPage,
  entry: {
    localeId: ids.wat,
    slug: watPage.locale?.slug,
    displayTitle: watPage.locale?.name,
    outputType: watPage.status?.outputType,
    rendererVariant: watPage.status?.rendererVariant,
  },
  language: 'en',
})
for (const [candidateId, exactName] of watEnglishRouteNames) {
  const rawChapter = watEnglishModules?.story?.chapters?.find((row) => row.chapterId === 'wat-scene-worship')
  expect(rawChapter?.body?.includes(exactName), ids.wat, 'WAT_ENGLISH_RAW_STORY_NAME_THAI_ORIGINAL_MISSING', { candidateId, body: rawChapter?.body }, 'P1')
  const projectedChapter = watEnglishStory.chapters?.[1]
  expect(projectedChapter?.body?.includes(exactName), ids.wat, 'WAT_ENGLISH_PRODUCTION_STORY_NAME_THAI_ORIGINAL_MISSING', { candidateId, chapter: projectedChapter }, 'P1')
}

const englishFirstMentionPhrases = new Map([
  [ids.ban, ['Ban Pitsanulok (บ้านพิษณุโลก)', 'Nang Loeng Market (ตลาดนางเลิ้ง)', 'Sala Chalerm Thani (ศาลาเฉลิมธานี)']],
  [ids.lad, ['Lat Phrao 48 (ลาดพร้าว 48)', 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้)']],
  [ids.tobacco, ['Tobacco (ยาสูบ)', 'Benjakitti Park (สวนเบญจกิติ)', 'Benjakitti Forest Park (สวนป่าเบญจกิติ)']],
  [ids.south, ['Bang Yi Kan-South (บางยี่ขัน-ใต้)', 'Wat Daowaduengsaram (วัดดาวดึงษาราม)', 'Bang Yi Khan (บางยี่ขัน)']],
  [ids.wat, ['Wat Paknam (วัดปากน้ำภาษีเจริญ)', 'Mongkhon Siri Library (ห้องสมุดมงคลสิริ)', 'Phra Pariyattidhamma Phawana Nusonthi School (โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์)', 'Bang Phai station (สถานีบางไผ่)']],
])
for (const [localeId, phrases] of englishFirstMentionPhrases) {
  const page = pages.get(localeId)
  const story = outputDocumentToStory({
    document: page,
    entry: {
      localeId,
      slug: page.locale?.slug,
      displayTitle: page.locale?.name,
      outputType: page.status?.outputType,
      rendererVariant: page.status?.rendererVariant,
    },
    language: 'en',
  })
  const readerText = collectReaderStrings(story).join('\n')
  for (const phrase of phrases) {
    expect(readerText.includes(phrase), localeId, 'ENGLISH_THAI_ORIGINAL_MISSING', phrase)
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-wave-c4-remediation-audit-v1',
  releaseRoot,
  localeCount: localeIds.length,
  outputTypeCounts: { source_limited_planning_draft: 2, entity_resolution_pack: 3 },
  localeShas,
  boundaryShas,
  keyDecisions: {
    banPitsanulok: 'route withheld; zero selected anchors; documented Nang Loeng relationships remain contextual',
    ladprao48: 'entity resolution retained; R2 institutional study round and Michelin no-result receipt added',
    tobacco: 'entity resolution retained; exact park image withheld because it would falsely resolve the product name',
    bangYiKanSouth: 'entity resolution retained; no adjacent temple substituted for the south-qualified cell',
    watPaknam: 'zero route anchors; five factual place points retained only outside routing; living-school-first story; 2025 study kept at convenience-sample grain; both outside-camera images withheld',
  },
  severityCounts,
  passed: Object.values(severityCounts).every((count) => count === 0),
  issues,
}
await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
process.stdout.write(`${JSON.stringify({ outputFile, localeCount: report.localeCount, severityCounts, passed: report.passed })}\n`)
if (!report.passed) process.exitCode = 1
