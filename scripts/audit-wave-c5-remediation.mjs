#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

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
    path.join(releaseRoot, 'qa', 'c5-remediation-audit.json'),
)

const ids = {
  lan: '9138897c-9b5b-45bb-b704-70496c5ac98d',
  gp: '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  ctk: '889ad91b-bd9e-455e-ba65-8ea51083e427',
  bkp: '03125571-d073-4bb4-9ddf-96cfdc45937e',
  its: '6ed7d283-8de3-4dd3-9301-a2227e3b7159',
}
const localeIds = Object.values(ids)
const readBytes = (file) => readFile(file)
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const normalize = (value) => String(value || '').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('th-TH')
const collectStrings = (value, rows = []) => {
  if (typeof value === 'string') rows.push(value)
  else if (Array.isArray(value)) value.forEach((entry) => collectStrings(entry, rows))
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => collectStrings(entry, rows))
  return rows
}
const issues = []
const addIssue = (localeId, code, detail = null, severity = 'P0') =>
  issues.push({ severity, localeId, code, detail })
const expect = (condition, localeId, code, detail = null) => {
  if (!condition) addIssue(localeId, code, detail)
}

const inventory = await readJson(path.join(releaseRoot, 'inputs', 'locale-inventory.json'))
const inventoryById = new Map((inventory.rows || []).map((row) => [row.localeId, row]))
const locales = new Map()
const candidates = new Map()
const media = new Map()
const claimLedgers = new Map()
const localeShas = {}
const boundaryShas = {}

for (const localeId of localeIds) {
  const localeFile = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const boundaryFile = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  const [localeBytes, boundaryBytes] = await Promise.all([readBytes(localeFile), readBytes(boundaryFile)])
  const page = JSON.parse(localeBytes.toString('utf8'))
  const candidateLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'candidate-ledger.json'))
  const mediaLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'media-ledger.json'))
  const claimLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json'))
  locales.set(localeId, page)
  candidates.set(localeId, candidateLedger.candidates || [])
  media.set(localeId, mediaLedger)
  claimLedgers.set(localeId, claimLedger)
  localeShas[localeId] = sha256(localeBytes)
  boundaryShas[localeId] = sha256(boundaryBytes)

  expect(page.locale?.localeId === localeId, localeId, 'LOCALE_ID_MISMATCH')
  expect(page.status?.activationStatus === 'not_active', localeId, 'ACTIVATION_STATUS_NOT_FAIL_CLOSED')
  expect(page.status?.publicationAuthorized === false, localeId, 'PUBLICATION_AUTHORIZATION_NOT_FALSE')
  expect(page.status?.indexPolicy === 'noindex', localeId, 'INDEX_POLICY_NOT_NOINDEX')
  expect(page.locale?.availableLanguages?.includes('th'), localeId, 'THAI_READER_CONTENT_MISSING')
  expect(page.locale?.availableLanguages?.includes('en'), localeId, 'ENGLISH_READER_CONTENT_MISSING')
  expect(page.evidence?.sources?.length >= 3 && page.evidence?.sources?.length <= 5, localeId, 'READER_SOURCE_SECTION_NOT_THREE_TO_FIVE', page.evidence?.sources?.length)
  for (const source of page.evidence?.sources || []) {
    expect(typeof source.supports === 'object' && Boolean(source.supports?.th?.trim()) && Boolean(source.supports?.en?.trim()), localeId, 'SOURCE_NOTE_NOT_BILINGUAL', source.id)
  }
  expect(
    boundaryShas[localeId] === inventoryById.get(localeId)?.boundary?.sha256,
    localeId,
    'BOUNDARY_BYTES_DIFFER_FROM_INVENTORY',
    { packaged: boundaryShas[localeId], inventory: inventoryById.get(localeId)?.boundary?.sha256 || null },
  )

  for (const row of candidateLedger.candidates || []) {
    if (!row.selectedAnchor) continue
    expect(row.publishable === true, localeId, 'SELECTED_ANCHOR_NOT_PUBLISHABLE', row.candidateId)
    expect(row.boundary?.contained === true, localeId, 'SELECTED_ANCHOR_NOT_CONTAINED', row.candidateId)
    expect(['inside_core', 'edge'].includes(row.boundary?.relation), localeId, 'SELECTED_ANCHOR_RELATION_INVALID', {
      candidateId: row.candidateId,
      relation: row.boundary?.relation || null,
    })
  }
}

const uniqueSorted = (values) => [...new Set(values)].sort()
const sameStringSet = (left, right) => JSON.stringify(uniqueSorted(left)) === JSON.stringify(uniqueSorted(right))
const inspectBindings = ({ value, localeId, pointer, canonical, publicSourceIds }) => {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => inspectBindings({ value: entry, localeId, pointer: `${pointer}/${index}`, canonical, publicSourceIds }))
    return
  }
  if (!value || typeof value !== 'object') return
  const claimIds = Array.isArray(value.claimIds) ? value.claimIds : Array.isArray(value.claimRefs) ? value.claimRefs : null
  const sourceIds = Array.isArray(value.sourceIds) ? value.sourceIds : Array.isArray(value.sourceRefs) ? value.sourceRefs : null
  if (claimIds) {
    expect(claimIds.length > 0, localeId, 'EMPTY_READER_CLAIM_BINDING', pointer)
    const expected = uniqueSorted(claimIds.flatMap((claimId) => canonical.get(claimId) || []))
    expect(claimIds.every((claimId) => canonical.has(claimId)), localeId, 'UNKNOWN_READER_CLAIM_BINDING', { pointer, claimIds })
    expect(Array.isArray(sourceIds) && sameStringSet(sourceIds, expected), localeId, 'READER_SOURCE_UNION_MISMATCH', { pointer, claimIds, expected, actual: sourceIds || [] })
    expect((sourceIds || []).every((sourceId) => publicSourceIds.has(sourceId)), localeId, 'READER_SOURCE_NOT_PROJECTED', { pointer, sourceIds })
  }
  for (const [key, entry] of Object.entries(value)) {
    if (['claimIds', 'claimRefs', 'sourceIds', 'sourceRefs'].includes(key)) continue
    inspectBindings({ value: entry, localeId, pointer: `${pointer}/${key}`, canonical, publicSourceIds })
  }
}

for (const localeId of localeIds) {
  const page = locales.get(localeId)
  const canonical = new Map((claimLedgers.get(localeId)?.claims || []).map((claim) => [
    claim.claimId,
    uniqueSorted((claim.support || []).map((support) => support.sourceId)),
  ]))
  const publicSourceIds = new Set((page.evidence?.sources || []).map((source) => source.id))
  inspectBindings({ value: page.body, localeId, pointer: '/body', canonical, publicSourceIds })
  for (const mapping of page.evidence?.claimSourceMap || []) {
    expect(sameStringSet(mapping.sourceIds || [], canonical.get(mapping.claimId) || []), localeId, 'CLAIM_MAP_CANONICAL_UNION_MISMATCH', mapping.claimId)
  }
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({
      document: page,
      entry: { localeId, slug: page.locale.slug },
      language,
    })
    expect(story.sources?.length >= 3 && story.sources?.length <= 5, localeId, 'RENDERED_SOURCE_SECTION_NOT_THREE_TO_FIVE', { language, count: story.sources?.length || 0 })
    if (page.status?.outputType === 'source_limited_planning_draft') {
      expect(story.faqs?.length === 4, localeId, 'RENDERED_FAQ_COUNT_NOT_FOUR', { language, count: story.faqs?.length || 0 })
      for (const [index, row] of (story.faqs || []).entries()) {
        expect(row.claimIds?.length > 0 && row.sourceIds?.length > 0 && row.sourceRefs?.length > 0, localeId, 'RENDERED_FAQ_BINDING_OR_CITATION_MISSING', { language, index })
      }
    }
    const visibleReaderText = collectStrings({
      eyebrow: story.eyebrow,
      thesis: story.thesis,
      quickAnswer: story.quickAnswer,
      recommendedDuration: story.meta?.recommendedDuration,
      facets: story.facets,
      audience: story.audience,
      opening: story.opening,
      chapters: story.chapters,
      routeGuide: story.routeGuide,
      trip: story.trip,
      respect: story.respect,
      noticing: story.noticing,
      localSupport: story.localSupport,
      faqs: story.faqs,
      aftertaste: story.aftertaste,
      evidencePack: story.evidencePack,
      sources: story.sources,
    }).join('\n')
    const forbiddenReaderPattern = language === 'th'
      ? /(?:ไม่ใช่เวลาที่จับจากการเดินจริง|เส้นอ้างอิง|พิกัด(?:อ้างอิง)?|หมุดวัตถุ|ขอบเขตเนื้อหา|กำลังยืนยัน|หลักฐานชุดนี้)/u
      : /(?:\bBest for\b|not field-timed|supported scope|reference line|reference point|surveyed object pins?|supplied reference|\bcontainment\b|waiting for field verification)/iu
    expect(!forbiddenReaderPattern.test(visibleReaderText), localeId, 'READER_BACKSTAGE_OR_TECHNICAL_LANGUAGE_VISIBLE', { language })
  }
}

const lanPage = locales.get(ids.lan)
const lanCandidates = candidates.get(ids.lan)
expect(lanPage.status?.outputType === 'field_verification_pack', ids.lan, 'LAN_OUTPUT_TYPE_CHANGED')
expect(lanCandidates.filter((row) => row.selectedAnchor).length === 0, ids.lan, 'LAN_SELECTED_ANCHOR_NOT_ZERO')
expect(!lanPage.body?.supportedModules?.routeDraft, ids.lan, 'LAN_ROUTE_PRESENT')
expect(!lanPage.media?.hero, ids.lan, 'LAN_HERO_PRESENT')
const lanSourceLedger = await readJson(path.join(releaseRoot, 'research', ids.lan, 'source-ledger.json'))
const lanConflictLedger = await readJson(path.join(releaseRoot, 'research', ids.lan, 'conflict-ledger.json'))
const lanSourcesById = new Map((lanSourceLedger.sources || []).map((row) => [row.sourceId, row]))
const lanYearConflict = (lanConflictLedger.conflicts || []).find((row) => row.conflictId === 'lan-conflict-market-year')
expect(/29 มีนาคม(?: พ\.ศ\.)? 2443/u.test(lanSourcesById.get('lan-src-dit')?.evidenceLocator || ''), ids.lan, 'LAN_DIT_2443_LOCATOR_MISSING')
expect((lanSourcesById.get('lan-src-dit')?.supports || []).some((row) => /2443/u.test(row)), ids.lan, 'LAN_DIT_2443_SUPPORT_MISSING')
expect(/29 มีนาคม 2442/u.test(lanSourcesById.get('lan-src-privy')?.evidenceLocator || ''), ids.lan, 'LAN_PRIVY_2442_LOCATOR_MISSING')
expect((lanSourcesById.get('lan-src-privy')?.supports || []).some((row) => /2442/u.test(row)), ids.lan, 'LAN_PRIVY_2442_SUPPORT_MISSING')
expect(/2443/u.test(lanYearConflict?.positions?.[0]?.statement || '') && /2442/u.test(lanYearConflict?.positions?.[1]?.statement || ''), ids.lan, 'LAN_CONFLICT_ATTRIBUTION_REVERSED')
expect(/กรมการค้าภายใน[^\n]*2443[^\n]*สำนักงานพระคลังข้างที่[^\n]*2442/u.test(JSON.stringify(lanPage.body?.publicSeed || {})), ids.lan, 'LAN_PUBLIC_TH_YEAR_ATTRIBUTION_REVERSED')
expect(/Department of Internal Trade[^\n]*2443 BE \(1900\)[^\n]*Privy Purse Bureau[^\n]*2442 BE \(1899\)/u.test(JSON.stringify(lanPage.body?.localizedContent?.en || {})), ids.lan, 'LAN_PUBLIC_EN_YEAR_ATTRIBUTION_REVERSED')

const bkpPage = locales.get(ids.bkp)
const bkpCandidates = candidates.get(ids.bkp)
const bkpFormer = ['bkp-cand-centre', 'bkp-cand-vault', 'bkp-cand-palace', 'bkp-cand-phra', 'bkp-cand-river-view']
expect(bkpCandidates.filter((row) => row.selectedAnchor).length === 0, ids.bkp, 'BKP_SELECTED_ANCHOR_NOT_ZERO')
expect(bkpPage.body?.supportedModules?.routeDraft?.routeWithheld === true, ids.bkp, 'BKP_ROUTE_NOT_WITHHELD')
expect((bkpPage.body?.supportedModules?.routeDraft?.stops || []).length === 0, ids.bkp, 'BKP_ROUTE_STOPS_NOT_ZERO')
expect(bkpPage.body?.supportedModules?.decision?.recommendedDuration === null, ids.bkp, 'BKP_DURATION_NOT_NULL')
expect(!bkpPage.media?.hero, ids.bkp, 'BKP_PUBLIC_HERO_PRESENT')
expect(JSON.stringify(bkpPage.body?.supportedModules?.routeDraft) === JSON.stringify({ routeWithheld: true, stops: [] }), ids.bkp, 'BKP_WITHHELD_ROUTE_STILL_CONTAINS_GAP_MEMO')
expect(/ห้องนิรภัย[^\n]*เก็บวารสาร/u.test(JSON.stringify(bkpPage.body?.supportedModules || {})), ids.bkp, 'BKP_PLACE_LED_VAULT_DETAIL_MISSING')
expect(/พ\.ศ\. 2561/u.test(JSON.stringify(bkpPage.body?.supportedModules || {})), ids.bkp, 'BKP_PLACE_LED_2018_DETAIL_MISSING')
expect((bkpPage.evidence?.sources || []).some((row) => row.id === 'bkp-src-commons-vault'), ids.bkp, 'BKP_VAULT_SOURCE_CARD_MISSING')
for (const candidateId of bkpFormer) {
  const row = bkpCandidates.find((candidate) => candidate.candidateId === candidateId)
  expect(Boolean(row), ids.bkp, 'BKP_FORMER_ANCHOR_MISSING', candidateId)
  expect(row?.selectedAnchor === false, ids.bkp, 'BKP_FORMER_ANCHOR_STILL_SELECTED', candidateId)
  expect(row?.boundary?.contained === false, ids.bkp, 'BKP_FORMER_ANCHOR_NOT_OUTSIDE', candidateId)
}

const itsPage = locales.get(ids.its)
const itsCandidates = candidates.get(ids.its)
const itsSelected = itsCandidates.filter((row) => row.selectedAnchor)
expect(itsSelected.length === 4, ids.its, 'ITS_SELECTED_ANCHOR_COUNT', itsSelected.length)
expect(new Set(itsSelected.map((row) => `${row.coordinates?.lat},${row.coordinates?.lon}`)).size === 4, ids.its, 'ITS_SELECTED_COORDINATES_NOT_DISTINCT')
expect(!itsSelected.some((row) => ['its-cand-exit1', 'its-cand-exit2'].includes(row.candidateId)), ids.its, 'ITS_DUPLICATE_EXIT_SELECTED')
const dilfallah = itsCandidates.find((row) => row.candidateId === 'its-cand-dilfallah')
expect(dilfallah?.selectedAnchor === true && dilfallah?.boundary?.contained === true, ids.its, 'ITS_DILFALLAH_NOT_SELECTED_INSIDE')
expect((itsPage.body?.supportedModules?.routeDraft?.stops || []).length === 4, ids.its, 'ITS_PUBLIC_STOP_COUNT_NOT_FOUR')

const ctkPage = locales.get(ids.ctk)
const ctkCandidates = candidates.get(ids.ctk)
const ctkSelectedIds = ctkCandidates.filter((row) => row.selectedAnchor).map((row) => row.candidateId)
expect(ctkSelectedIds.length === 5, ids.ctk, 'CTK_SELECTED_ANCHOR_COUNT', ctkSelectedIds.length)
for (const forbiddenId of ['ctk-cand-bts', 'ctk-cand-mrt', 'ctk-cand-interior-photo', 'ctk-cand-fountain']) {
  expect(!ctkSelectedIds.includes(forbiddenId), ids.ctk, 'CTK_FORBIDDEN_ROUTE_ANCHOR_SELECTED', forbiddenId)
}

const gpPage = locales.get(ids.gp)
const gpCandidates = candidates.get(ids.gp)
const gpSelected = gpCandidates.filter((row) => row.selectedAnchor)
expect(gpSelected.length === 4, ids.gp, 'GP_SELECTED_ANCHOR_COUNT')
expect(new Set(gpSelected.map((row) => `${row.coordinates?.lat},${row.coordinates?.lon}`)).size === 2, ids.gp, 'GP_DECISION_STAGES_MUST_USE_TWO_REAL_POSITIONS')
expect((gpPage.body?.supportedModules?.routeDraft?.stops || []).length === 4, ids.gp, 'GP_ROUTE_DECISION_STAGE_COUNT_NOT_FOUR')
expect(/สถานที่จริงสองแห่ง/u.test(gpPage.body?.supportedModules?.routeDraft?.mapNote || ''), ids.gp, 'GP_DUPLICATE_POINT_SEMANTICS_NOT_DISCLOSED_TH')
expect(/two actual places/iu.test(gpPage.body?.localizedContent?.en?.supportedModules?.routeDraft?.mapNote || ''), ids.gp, 'GP_DUPLICATE_POINT_SEMANTICS_NOT_DISCLOSED_EN')
expect(gpCandidates.find((row) => row.candidateId === 'gp-cand-north-view')?.selectedAnchor === false, ids.gp, 'GP_NORTH_VIEW_STILL_SELECTED')
expect(!/(?:photo|camera|ภาพ)/iu.test(gpPage.body?.supportedModules?.story?.aftertaste || ''), ids.gp, 'GP_AFTERTASTE_RECENTERED_ON_PHOTO')

const englishBodyText = (localeId) => JSON.stringify(locales.get(localeId).body?.localizedContent?.en || {})
for (const [localeId, patterns] of new Map([
  [ids.lan, [/Lan Luang Road \(ถนนหลานหลวง\)/u, /Nang Loeng Market \(ตลาดนางเลิ้ง\)/u, /Sala Chalerm Thani \(ศาลาเฉลิมธานี\)/u]],
  [ids.gp, [/Grand Palace \(พระบรมมหาราชวัง\)/u, /Mani Noppharat Gate \(ประตูมณีนพรัตน์\)/u, /Chakri Maha Prasat \(พระที่นั่งจักรีมหาปราสาท\)/u]],
  [ids.ctk, [/Chatuchak Park \(สวนจตุจักร\)/u, /BTS Mo Chit \(BTS หมอชิต\)/u, /MRT Chatuchak Park \(MRT สวนจตุจักร\)/u]],
  [ids.bkp, [/Bank of Thailand Learning Center \(ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย\)/u, /Bang Khun Phrom Palace \(วังบางขุนพรหม\)/u, /Knowledge Vault/u]],
  [ids.its, [/Itsaraphap station \(สถานีอิสรภาพ\)/u, /Wat Hong Rattanaram \(วัดหงส์รัตนาราม\)/u, /Dilfallah Mosque \(มัสยิดดินฟัลลาห์\)/u, /Wat Ratchasittharam \(วัดราชสิทธาราม\)/u]],
])) {
  const text = englishBodyText(localeId)
  for (const pattern of patterns) expect(pattern.test(text), localeId, 'ENGLISH_NAMED_PLACE_THAI_ORIGINAL_MISSING', String(pattern))
}

for (const localeId of [ids.gp, ids.ctk, ids.its]) {
  const page = locales.get(localeId)
  const thaiDuration = page.body?.supportedModules?.decision?.recommendedDuration || ''
  const englishDuration = page.body?.localizedContent?.en?.supportedModules?.decision?.recommendedDuration || ''
  expect(
    /(?:ชั่วโมง|นาที)/u.test(thaiDuration) && /(?:ตัด|จบ|กลับ|พัก)/u.test(thaiDuration) && !/(?:ไม่ใช่เวลาที่จับจากการเดินจริง|ขอบเขตที่รองรับ)/u.test(thaiDuration),
    localeId,
    'THAI_DURATION_NOT_READER_FACING_OR_SHORTENABLE',
  )
  expect(
    /(?:hours?|minutes?)/iu.test(englishDuration) && /(?:shorten|finish|end|return|rest)/iu.test(englishDuration) && !/(?:not field-timed|supported scope)/iu.test(englishDuration),
    localeId,
    'ENGLISH_DURATION_NOT_READER_FACING_OR_SHORTENABLE',
  )
}

const selectedHeroExpectations = new Map([[ids.gp, 1], [ids.ctk, 1], [ids.bkp, 0], [ids.its, 0], [ids.lan, 0]])
for (const [localeId, expectedCount] of selectedHeroExpectations) {
  const ledger = media.get(localeId)
  const selected = (ledger.mediaAssets || []).filter((asset) => asset.status === 'selected_hero_internal')
  expect(selected.length === expectedCount, localeId, 'SELECTED_HERO_COUNT_MISMATCH', { expectedCount, actual: selected.length })
  expect(Boolean(locales.get(localeId).media?.hero) === (expectedCount === 1), localeId, 'PUBLIC_HERO_PROJECTION_MISMATCH')
  for (const asset of selected) {
    for (const field of ['sourcePageUrl', 'directImageUrl', 'requiredAttributionText', 'rightsEvidence', 'boundaryRelation', 'locationMatch', 'privacyRisk', 'contentSafety', 'caption', 'altText']) {
      expect(typeof asset[field] === 'string' && Boolean(asset[field].trim()), localeId, 'SELECTED_HERO_FIELD_MISSING', `${asset.mediaAssetId}: ${field}`)
    }
    expect(/pass|safe|cleared/iu.test(asset.contentSafety || ''), localeId, 'SELECTED_HERO_CONTENT_SAFETY_NOT_CLEARED', asset.mediaAssetId)
  }
}
const ctkMedia = media.get(ids.ctk)
expect(ctkMedia.mediaAssets?.find((asset) => asset.mediaAssetId === 'ctk-media-fountain-prior-revalidated')?.status === 'withheld_after_revalidation', ids.ctk, 'CTK_PRIOR_FOUNTAIN_NOT_WITHHELD')
expect(media.get(ids.bkp).selectionReview?.priorHeroDisposition === 'withheld_after_revalidation', ids.bkp, 'BKP_PRIOR_HERO_DISPOSITION')

const noticingTitles = { th: [], en: [] }
for (const localeId of [ids.gp, ids.ctk, ids.bkp, ids.its]) {
  const page = locales.get(localeId)
  const th = page.body?.supportedModules
  const en = page.body?.localizedContent?.en?.supportedModules
  for (const [language, modules] of [['th', th], ['en', en]]) {
    const paragraphs = modules?.story?.paragraphs || []
    const evidence = modules?.story?.paragraphEvidence || []
    expect(paragraphs.length === evidence.length, localeId, 'PARAGRAPH_EVIDENCE_COUNT_MISMATCH', language)
    expect(evidence.every((row) => row.claimIds?.length && row.sourceIds?.length), localeId, 'PARAGRAPH_EVIDENCE_EMPTY', language)
    for (const row of modules?.noticingDraft || []) noticingTitles[language].push({ localeId, title: normalize(row.title) })
  }
}
for (const language of ['th', 'en']) {
  const rows = noticingTitles[language]
  expect(new Set(rows.map((row) => row.title)).size === rows.length, 'cohort-c5', 'NOTICING_TITLE_REPEATED_ACROSS_C5', language)
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-wave-c5-remediation-audit-v1',
  releaseRoot,
  localeCount: localeIds.length,
  outputTypeCounts: Object.fromEntries(
    [...new Set(localeIds.map((localeId) => locales.get(localeId).status?.outputType))]
      .sort()
      .map((outputType) => [outputType, localeIds.filter((localeId) => locales.get(localeId).status?.outputType === outputType).length]),
  ),
  localeShas,
  boundaryShas,
  mediaSummary: {
    selectedAndProjected: [ids.gp, ids.ctk],
    withheldPriorHero: [ids.bkp, ids.ctk],
    noHero: [ids.lan, ids.bkp, ids.its],
  },
  severityCounts,
  passed: Object.values(severityCounts).every((count) => count === 0),
  issues,
}
await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
process.stdout.write(`${JSON.stringify({ outputFile, localeCount: report.localeCount, severityCounts, passed: report.passed })}\n`)
if (!report.passed) process.exitCode = 1
