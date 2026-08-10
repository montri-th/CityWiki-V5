#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'
import { localizedPrototypeStatus } from '../src/prototype-release.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
    || path.join('working', releaseId),
)
const expectedReaderDataSha256 = '2d13cdc4b07308099f62ad27d4dc6e30a1a7da9b8c5b1027e6ddf25ba7ca8106'
const expectedAppSha256 = '4318730d58fa53f1d95a79edbcff51c6e2af9942f251eff4636fdfddc580ec57'
const expectedPrototypeReleaseSha256 = '2d98ec27a6404a5e69ba818c03745cc956543f12f3048cd34c9a1956617c6bc1'
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = outputArg
  ? path.resolve(projectRoot, outputArg)
  : path.join(releaseRoot, 'qa/root-c10-reader-projection-exact.json')

const locales = Object.freeze([
  {
    id: 'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4',
    slug: 'rang-nam',
    expectedLocaleSha256: '99499f4558ef33da407c3de5111c7d33cb2a299fae83d03eb22a88c39fe01dc9',
    evidenceSourceCount: 6,
    readerCardCount: 5,
    materialRowsPerLanguage: 10,
  },
  {
    id: '8f734935-c733-45b7-98c5-821f02cb059c',
    slug: 'rajmontri-south',
    expectedLocaleSha256: '66c577788cda53d9e17a9f59e6c01e118d512f2cbe2a044eed5eafeb90cb7883',
    evidenceSourceCount: 5,
    readerCardCount: 5,
    materialRowsPerLanguage: 10,
  },
  {
    id: 'a15f763a-1b41-411a-83c6-fafd2e485d33',
    slug: 'lat-mayom',
    expectedLocaleSha256: 'c07262d18a93bbfd2dfad3e14ae5d8d979614322fad89cd70a5320b689421fab',
    evidenceSourceCount: 5,
    readerCardCount: 5,
    materialRowsPerLanguage: 8,
  },
  {
    id: '72f4cc35-4296-467b-9bee-f48df4f886f3',
    slug: 'wachira-dhammasatit',
    expectedLocaleSha256: 'a5ae9dd0f54a60b81dfce53e93552f35079b3368baada58303c36938811047ce',
    evidenceSourceCount: 6,
    readerCardCount: 5,
    materialRowsPerLanguage: 8,
  },
  {
    id: '71432a68-7978-4d55-9306-049d6109276e',
    slug: 'suan-luang-rama-ix',
    expectedLocaleSha256: 'f91ef6d516502e661e4e5e3645e3088e93a17e006f4c575ee1692fcba75a23b9',
    evidenceSourceCount: 4,
    readerCardCount: 4,
    materialRowsPerLanguage: 10,
  },
])

const openingBindings = Object.freeze({
  'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4': [
    ['rgn-claim-two-edges'],
    ['rgn-claim-event-friction', 'rgn-claim-event-expired'],
    ['rgn-claim-study-cap', 'rgn-claim-street-vending-cap', 'rgn-claim-synthesis'],
  ],
  '71432a68-7978-4d55-9306-049d6109276e': [
    ['sl9-claim-station-mall', 'sl9-claim-synthesis'],
    ['sl9-claim-park-identity', 'sl9-claim-plant-water'],
    ['sl9-claim-nongbon-separate'],
  ],
})

const entityBindings = Object.freeze({
  'a15f763a-1b41-411a-83c6-fafd2e485d33': {
    label: ['lat-claim-synthesis'],
    reason: ['lat-claim-tourism-cap', 'lat-claim-collision'],
  },
  '72f4cc35-4296-467b-9bee-f48df4f886f3': {
    label: ['wac-claim-road-grain', 'wac-claim-synthesis'],
    reason: ['wac-claim-synthesis'],
  },
})

const anchorPairs = Object.freeze({
  'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4': [
    ['Santiphap Park', 'สวนสันติภาพ'],
    ['Ratchawithi Road', 'ถนนราชวิถี'],
    ['Rang Nam Road', 'ถนนรางน้ำ'],
    ['Soi Rang Nam', 'ซอยรางน้ำ'],
    ['Victory Monument station', 'สถานีอนุสาวรีย์ชัยสมรภูมิ'],
    ['Ratchathewi District Office', 'สำนักงานเขตราชเทวี'],
  ],
  '8f734935-c733-45b7-98c5-821f02cb059c': [
    ['Ratchamontri Road', 'ถนนราชมนตรี'],
    ['Khlong Ratchamontri', 'คลองราชมนตรี'],
    ['Bang Khae Market', 'ตลาดบางแค'],
  ],
  'a15f763a-1b41-411a-83c6-fafd2e485d33': [
    ['Khlong Lat Mayom', 'คลองลัดมะยม'],
    ['Khlong Lat Mayom Floating Market', 'ตลาดน้ำคลองลัดมะยม'],
    ['Bang Ramat Road', 'ถนนบางระมาด'],
  ],
  '72f4cc35-4296-467b-9bee-f48df4f886f3': [
    ['Wachira Dhammasatit', 'วชิรธรรมสาธิต'],
    ['Sukhumvit 101/1 Road', 'ถนนสุขุมวิท 101/1'],
    ['Wat Wachiratham Sathit Worawihan', 'วัดวชิรธรรมสาธิตวรวิหาร'],
    ['Wachira Dhammasatit Soi 21', 'ซอยวชิรธรรมสาธิต 21'],
  ],
  '71432a68-7978-4d55-9306-049d6109276e': [
    ['Suan Luang Rama IX station', 'สถานีสวนหลวง ร.9'],
    ['Seacon Square', 'ซีคอนสแควร์'],
    ['Bueng Nong Bon Water Sports Center', 'ศูนย์กีฬาทางน้ำบึงหนองบอน'],
  ],
})

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const unique = (values) => [...new Set(values.filter(Boolean))]
const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right)
const equalSet = (left, right) => equal([...new Set(left)].sort(), [...new Set(right)].sort())
const readerText = (value) => typeof value === 'string' ? value : value?.text
const sourceIdsFromRefs = (refs) => (refs || []).map((ref) => ref.id)
const refsUseHttps = (refs) => (refs || []).length > 0 && refs.every((ref) => /^https:\/\//u.test(ref.url || ''))
const firstMentionPaired = (text, english, thai) => {
  const first = text.indexOf(english)
  return first >= 0 && first === text.indexOf(`${english} (${thai})`)
}
const storyCorpus = (story) => [
  story.eyebrow,
  story.thesis,
  story.quickAnswer,
  ...(story.facets || []).map((row) => row.body),
  story.audience?.fit?.summary,
  story.audience?.misfit?.summary,
  ...((story.opening?.paragraphs?.en || []).map((row) => row.text)),
  ...(story.chapters || []).flatMap((row) => [row.kicker, row.title, row.headline, row.body, row.respectNote]),
  ...(story.evidencePack?.knownItems || []).map((row) => row.text),
  ...(story.evidencePack?.reasonItems || []).map((row) => row.text),
  ...(story.evidencePack?.safeItems || []).map((row) => row.text),
  ...(story.evidencePack?.questionItems || []).map((row) => row.text),
  ...(story.evidencePack?.nextItems || []).map((row) => row.text),
  ...(story.respect || []).flatMap((row) => [row.title, row.body]),
  ...(story.noticing || []).flatMap((row) => [row.title, row.detail]),
  ...(story.faqs || []).flatMap((row) => [row.q, row.a]),
  ...(story.review?.limitations || []),
].filter((value) => typeof value === 'string' && value.trim()).join('\n')
const citedMaterialRows = (story, language) => [
  ...(story.opening?.paragraphs?.[language] || []),
  ...(story.chapters || []),
  ...['knownItems', 'reasonItems', 'safeItems', 'questionItems', 'nextItems']
    .flatMap((key) => story.evidencePack?.[key] || []),
  ...(story.faqs || []),
].filter((row) => (row.sourceRefs || []).length > 0)
const prohibitedReaderProcessLanguage = /Waiting for field verification|Resolving which place this name means|กำลังยืนยันว่าชื่อนี้|กำลังรอตรวจพื้นที่จริง|does not prove|does not establish|It establishes|จึงยืนยันได้เพียง|รายละเอียดนี้ยืนยัน|ไม่ยืนยันว่าชื่อ/iu

const issues = []
const rows = []
const addIssue = (code, localeId, detail) => issues.push({ severity: 'P1', code, localeId, detail })
const readerBytes = await readFile(path.join(projectRoot, 'src/reader-data.js'))
const readerDataSha256 = sha256(readerBytes)
if (readerDataSha256 !== expectedReaderDataSha256) {
  addIssue('READER_DATA_EXACT_SHA_MISMATCH', null, { expected: expectedReaderDataSha256, actual: readerDataSha256 })
}
const appSource = await readFile(path.join(projectRoot, 'src/App.jsx'), 'utf8')
const appSha256 = sha256(appSource)
if (appSha256 !== expectedAppSha256) {
  addIssue('APP_EXACT_SHA_MISMATCH', null, { expected: expectedAppSha256, actual: appSha256 })
}
const prototypeReleaseBytes = await readFile(path.join(projectRoot, 'src/prototype-release.js'))
const prototypeReleaseSha256 = sha256(prototypeReleaseBytes)
if (prototypeReleaseSha256 !== expectedPrototypeReleaseSha256) {
  addIssue('PROTOTYPE_RELEASE_EXACT_SHA_MISMATCH', null, { expected: expectedPrototypeReleaseSha256, actual: prototypeReleaseSha256 })
}
if (/review\.gaps\.map|gap\.descriptionTh|gap\.riskTh|gap\.neededEvidenceTh/u.test(appSource)) {
  addIssue('READER_RENDERS_INTERNAL_QUALITY_GAPS', null)
}

let sourceCount = 0
let localizedSourceNoteCount = 0
let readerCardCount = 0
let localizedReaderCardCount = 0
let openingRowCount = 0
let citedOpeningRowCount = 0
let entityRowCount = 0
let citedEntityRowCount = 0
let anchorPairCount = 0
let firstMentionPairCount = 0
let citedMaterialRowCount = 0
let canonicallyBoundMaterialRowCount = 0
const localeSha256 = {}
const expectedLocaleSha256 = Object.fromEntries(locales.map((locale) => [locale.id, locale.expectedLocaleSha256]))
const expectedSourceCount = locales.reduce((sum, locale) => sum + locale.evidenceSourceCount, 0)
const expectedReaderCardCount = locales.reduce((sum, locale) => sum + locale.readerCardCount, 0)
const expectedMaterialRowCount = locales.reduce((sum, locale) => sum + (locale.materialRowsPerLanguage * 2), 0)
const expectedAnchorPairCount = Object.values(anchorPairs).reduce((sum, pairs) => sum + pairs.length, 0)

for (const locale of locales) {
  const localeBytes = await readFile(path.join(releaseRoot, `locales/${locale.id}.json`))
  const localeDigest = sha256(localeBytes)
  localeSha256[locale.id] = localeDigest
  if (!locale.expectedLocaleSha256) {
    addIssue('LOCALE_SHA_PIN_PENDING', locale.id, { actual: localeDigest })
  } else if (localeDigest !== locale.expectedLocaleSha256) {
    addIssue('LOCALE_EXACT_SHA_MISMATCH', locale.id, { expected: locale.expectedLocaleSha256, actual: localeDigest })
  }
  const page = JSON.parse(localeBytes.toString('utf8'))
  const claimMap = new Map((page.evidence?.claimSourceMap || []).map((row) => [row.claimId, row.sourceIds]))
  const canonicalSources = (claimIds) => unique(claimIds.flatMap((claimId) => {
    const sourceIds = claimMap.get(claimId)
    if (!sourceIds) throw new Error(`${locale.slug}: missing canonical claim ${claimId}`)
    return sourceIds
  }))
  const entry = { localeId: locale.id, slug: locale.slug }
  const th = outputDocumentToStory({ document: page, entry, language: 'th' })
  const en = outputDocumentToStory({ document: page, entry, language: 'en' })
  const checks = {}

  let localeCitedMaterialRowCount = 0
  let localeCanonicallyBoundMaterialRowCount = 0
  for (const [language, story] of [['th', th], ['en', en]]) {
    const materialRows = citedMaterialRows(story, language)
    if (materialRows.length !== locale.materialRowsPerLanguage) {
      addIssue('CITED_MATERIAL_ROW_COUNT_MISMATCH', locale.id, {
        language,
        expected: locale.materialRowsPerLanguage,
        actual: materialRows.length,
      })
    }
    for (const [index, row] of materialRows.entries()) {
      citedMaterialRowCount += 1
      localeCitedMaterialRowCount += 1
      const expectedSources = row.claimIds?.length ? canonicalSources(row.claimIds) : []
      const canonical = row.claimIds?.length > 0
        && equalSet(row.sourceIds || [], expectedSources)
        && equalSet(sourceIdsFromRefs(row.sourceRefs), expectedSources)
        && refsUseHttps(row.sourceRefs)
      if (canonical) {
        canonicallyBoundMaterialRowCount += 1
        localeCanonicallyBoundMaterialRowCount += 1
      } else {
        addIssue('CITED_READER_ROW_CANONICAL_BINDING_MISMATCH', locale.id, {
          language,
          index,
          claimIds: row.claimIds || [],
          sourceIds: row.sourceIds || [],
          expectedSources,
        })
      }
    }
    const status = localizedPrototypeStatus({ rendererVariant: page.status.rendererVariant }, language)
    const visibleCorpus = `${storyCorpus(story)}\n${status.label}\n${status.message}`
    if (prohibitedReaderProcessLanguage.test(visibleCorpus)) {
      addIssue('READER_VISIBLE_PROCESS_LANGUAGE', locale.id, { language })
    }
  }
  checks.citedMaterialRowsCanonicallyBound = localeCitedMaterialRowCount === localeCanonicallyBoundMaterialRowCount

  const sourceRows = page.evidence?.sources || []
  sourceCount += sourceRows.length
  if (sourceRows.length !== locale.evidenceSourceCount) {
    addIssue('EVIDENCE_SOURCE_COUNT_MISMATCH', locale.id, {
      expected: locale.evidenceSourceCount,
      actual: sourceRows.length,
    })
  }
  const localizedNotes = sourceRows.filter((source) => (
    source.supports
    && typeof source.supports === 'object'
    && typeof source.supports.th === 'string'
    && /[\u0E00-\u0E7F]/u.test(source.supports.th)
    && typeof source.supports.en === 'string'
    && source.supports.en.trim()
  ))
  localizedSourceNoteCount += localizedNotes.length
  checks.sourceNotesLocalized = localizedNotes.length === sourceRows.length
  if (!checks.sourceNotesLocalized) addIssue('SOURCE_NOTE_NOT_LOCALIZED', locale.id, { sourceCount: sourceRows.length, localizedCount: localizedNotes.length })
  const sourceById = new Map(sourceRows.map((source) => [source.id, source]))
  const thaiReaderCards = th.sources || []
  const englishReaderCards = en.sources || []
  readerCardCount += thaiReaderCards.length
  localizedReaderCardCount += thaiReaderCards.filter((source) => (
    typeof source.note === 'object'
    && source.note.th
    && source.note.en
  )).length
  const readerCardsMatchContract = [thaiReaderCards, englishReaderCards].every((cards) => (
    cards.length === locale.readerCardCount
    && cards.every((card) => {
      const canonical = sourceById.get(card.id)
      return canonical
        && card.url === canonical.url
        && /^https:\/\//u.test(card.url || '')
        && equal(card.note, canonical.supports)
    })
  )) && equalSet(
    thaiReaderCards.map((source) => source.id),
    englishReaderCards.map((source) => source.id),
  )
  checks.readerCardProjectionMatchesContract = readerCardsMatchContract
  if (!readerCardsMatchContract) {
    addIssue('READER_CARD_PROJECTION_MISMATCH', locale.id, {
      expectedCount: locale.readerCardCount,
      thaiIds: thaiReaderCards.map((source) => source.id),
      englishIds: englishReaderCards.map((source) => source.id),
    })
  }

  const expectedOpenings = openingBindings[locale.id]
  if (expectedOpenings) {
    for (const [language, story] of [['th', th], ['en', en]]) {
      const projectedRows = story.opening.paragraphs[language] || []
      if (projectedRows.length !== expectedOpenings.length) addIssue('OPENING_ROW_COUNT_MISMATCH', locale.id, { language, actual: projectedRows.length, expected: expectedOpenings.length })
      projectedRows.forEach((row, index) => {
        openingRowCount += 1
        const expectedSources = canonicalSources(expectedOpenings[index] || [])
        const cited = equalSet(row.sourceIds, expectedSources)
          && equalSet(sourceIdsFromRefs(row.sourceRefs), expectedSources)
          && refsUseHttps(row.sourceRefs)
        if (cited) citedOpeningRowCount += 1
        else addIssue('OPENING_CANONICAL_CITATION_MISMATCH', locale.id, { language, index, actual: row.sourceIds, expected: expectedSources })
      })
    }
    checks.openingRowsCanonicallyCited = true
  }

  const expectedEntity = entityBindings[locale.id]
  if (expectedEntity) {
    for (const [language, story, seed] of [
      ['th', th, page.body.publicSeed],
      ['en', en, page.body.localizedContent.en.publicSeed],
    ]) {
      for (const [field, claimIds] of Object.entries(expectedEntity)) {
        entityRowCount += 1
        const raw = field === 'label'
          ? (language === 'th' ? seed.labelInDatasetTh : seed.label)
          : (language === 'th' ? seed.whyResolutionMattersTh : seed.reason)
        const projected = field === 'label' ? story.evidencePack.knownItems[0] : story.evidencePack.reasonItems[0]
        const expectedSources = canonicalSources(claimIds)
        const cited = raw
          && equal(raw.claimIds, claimIds)
          && equal(raw.sourceIds, expectedSources)
          && equal(projected?.claimIds, claimIds)
          && equal(projected?.sourceIds, expectedSources)
          && equal(sourceIdsFromRefs(projected?.sourceRefs), expectedSources)
          && refsUseHttps(projected?.sourceRefs)
        if (cited) citedEntityRowCount += 1
        else addIssue('ENTITY_IDENTITY_CANONICAL_CITATION_MISMATCH', locale.id, { language, field, actual: raw, expectedClaimIds: claimIds, expectedSources })
      }
    }
    checks.entityLabelReasonCanonicallyCited = true
  }

  const corpus = storyCorpus(en)
  const failedPairs = []
  for (const [english, thai] of anchorPairs[locale.id]) {
    anchorPairCount += 1
    if (firstMentionPaired(corpus, english, thai)) firstMentionPairCount += 1
    else failedPairs.push({ english, thai })
  }
  checks.firstEnglishMentionsIncludeThai = failedPairs.length === 0
  if (failedPairs.length) addIssue('FIRST_ENGLISH_MENTION_MISSING_THAI', locale.id, failedPairs)

  const publicBodyText = JSON.stringify(page.body)
  checks.noMayDoNotClaimLanguage = !/\b(?:verified|confirmed|unverified)\b|\beasy to get to\b|\bshort and easy\b|\beasy walk\b/iu.test(publicBodyText)
  if (!checks.noMayDoNotClaimLanguage) addIssue('MAY_DO_NOT_CLAIM_LANGUAGE', locale.id)
  if (locale.slug === 'suan-luang-rama-ix') {
    const lessIdeal = page.body.localizedContent.en.supportedModules.decision.lessIdealFor
    checks.stepFreeNeedPreserved = /short step-free route ready to follow/iu.test(lessIdeal) && !/easy/iu.test(lessIdeal)
    if (!checks.stepFreeNeedPreserved) addIssue('SL9_STEP_FREE_NEED_DRIFT', locale.id, lessIdeal)
  }
  if (locale.slug === 'lat-mayom') {
    const label = page.body.publicSeed.labelInDatasetTh
    const canonical = page.evidence.claimSourceMap.find((row) => row.claimId === 'lat-claim-synthesis')
    checks.latThaiLabelWithinSynthesisCap = label?.text === canonical?.claimText
      && equal(label?.claimIds, ['lat-claim-synthesis'])
      && !/ผู้ดูแล.*คนละ|ขอบเขต.*คนละ/u.test(label?.text || '')
    if (!checks.latThaiLabelWithinSynthesisCap) addIssue('LAT_THAI_LABEL_SYNTHESIS_CAP_DRIFT', locale.id, label)
  }
  if (locale.slug === 'wachira-dhammasatit') {
    const thaiClaim = page.evidence.claimSourceMap.find((row) => row.claimId === 'wac-claim-institutions')
    const englishClaim = page.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'wac-claim-institutions')
    checks.wacInstitutionClaimHasNoAccessImplication = !/access|entry|permission|สิทธิ์|เข้าถึง/iu.test(`${thaiClaim?.claimText || ''}\n${englishClaim?.text || ''}`)
    if (!checks.wacInstitutionClaimHasNoAccessImplication) addIssue('WAC_INSTITUTION_ACCESS_CAP_DRIFT', locale.id)
  }
  checks.failClosed = page.status?.activationStatus === 'not_active'
    && page.status?.publicationAuthorized === false
    && page.status?.indexPolicy === 'noindex'
  if (!checks.failClosed) addIssue('PUBLICATION_SAFEGUARD_DRIFT', locale.id)
  if (page.status?.outputType === 'source_limited_planning_draft') {
    checks.routeWithheld = [th, en].every((story) => (
      (story.routeGuide?.options || []).length === 0
      && (story.trip?.steps?.[story.release.language] || []).length === 0
      && story.meta?.recommendedDuration == null
    ))
    if (!checks.routeWithheld) addIssue('READER_ROUTE_OR_DURATION_LEAK', locale.id)
  }
  rows.push({ localeId: locale.id, slug: locale.slug, checks })
}

if (sourceCount !== expectedSourceCount || localizedSourceNoteCount !== expectedSourceCount) {
  addIssue('C10_EVIDENCE_SOURCE_LOCALIZATION_COVERAGE_MISMATCH', null, {
    expectedSourceCount,
    sourceCount,
    localizedSourceNoteCount,
  })
}
if (readerCardCount !== expectedReaderCardCount || localizedReaderCardCount !== expectedReaderCardCount) {
  addIssue('C10_READER_CARD_COVERAGE_MISMATCH', null, {
    expectedReaderCardCount,
    readerCardCount,
    localizedReaderCardCount,
  })
}
if (openingRowCount !== 12 || citedOpeningRowCount !== 12) {
  addIssue('C10_OPENING_CITATION_COVERAGE_NOT_12_OF_12', null, { openingRowCount, citedOpeningRowCount })
}
if (entityRowCount !== 8 || citedEntityRowCount !== 8) {
  addIssue('C10_ENTITY_IDENTITY_CITATION_COVERAGE_NOT_8_OF_8', null, { entityRowCount, citedEntityRowCount })
}
if (citedMaterialRowCount !== expectedMaterialRowCount || canonicallyBoundMaterialRowCount !== expectedMaterialRowCount) {
  addIssue('C10_CANONICAL_MATERIAL_CITATION_COVERAGE_MISMATCH', null, {
    expectedMaterialRowCount,
    citedMaterialRowCount,
    canonicallyBoundMaterialRowCount,
  })
}
if (anchorPairCount !== expectedAnchorPairCount || firstMentionPairCount !== expectedAnchorPairCount) {
  addIssue('C10_FIRST_ENGLISH_MENTION_COVERAGE_MISMATCH', null, {
    expectedAnchorPairCount,
    anchorPairCount,
    firstMentionPairCount,
  })
}

const report = {
  schemaVersion: 'citywiki-wave-c10-exact-reader-projection-audit-v3',
  releaseId,
  localeSha256,
  expectedLocaleSha256,
  readerDataSha256,
  expectedReaderDataSha256,
  appSha256,
  expectedAppSha256,
  prototypeReleaseSha256,
  expectedPrototypeReleaseSha256,
  checkedLocaleCount: locales.length,
  coverage: {
    sourceCount,
    localizedSourceNoteCount,
    expectedSourceCount,
    readerCardCount,
    localizedReaderCardCount,
    expectedReaderCardCount,
    openingRowCount,
    citedOpeningRowCount,
    entityRowCount,
    citedEntityRowCount,
    citedMaterialRowCount,
    canonicallyBoundMaterialRowCount,
    expectedMaterialRowCount,
    anchorPairCount,
    firstMentionPairCount,
    expectedAnchorPairCount,
  },
  severityCounts: { P0: 0, P1: issues.length, P2: 0 },
  passed: issues.length === 0,
  rows,
  issues,
}

await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportFile: outputFile, ...report.coverage, severityCounts: report.severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
