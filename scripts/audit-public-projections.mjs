import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const requestedLocaleIds = new Set(
  (process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length) || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
)
const explicitReportFile = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = explicitReportFile
  ? path.resolve(projectRoot, explicitReportFile)
  : path.join(
      releaseRoot,
      'qa',
      requestedLocaleIds.size ? `public-projection-audit-${[...requestedLocaleIds].join('-')}.json` : 'public-projection-audit.json',
    )
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const normalize = (value) => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase()
const thaiWordSegmenter = new Intl.Segmenter('th', { granularity: 'word' })
const countThaiWords = (value) =>
  [...thaiWordSegmenter.segment(String(value || ''))].filter((segment) => segment.isWordLike).length
const collectSourceIds = (value, output = []) => {
  if (Array.isArray(value)) {
    for (const item of value) collectSourceIds(item, output)
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'sourceIds' && Array.isArray(item)) output.push(...item)
      else collectSourceIds(item, output)
    }
  }
  return output
}
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, output))
  return output
}
const nonReaderKeys = new Set([
  'schemaVersion', 'language', 'noticingId', 'respectId', 'claimId', 'claimIds', 'sourceIds',
  'claimRefs', 'sourceRefs', 'evidenceStatus', 'guidanceStatus',
])
const collectReaderStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectReaderStrings(item, output))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (!nonReaderKeys.has(key)) collectReaderStrings(item, output)
    }
  }
  return output
}
const equalStringSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const evidenceValueIsRenderable = (value) => {
  const rows = Array.isArray(value) ? value : [value]
  return rows.every((row) =>
    typeof row === 'string'
      ? Boolean(row.trim())
      : Boolean(
          row &&
          typeof row === 'object' &&
          !Array.isArray(row) &&
          typeof row.text === 'string' &&
          row.text.trim() &&
          (row.sourceIds === undefined || Array.isArray(row.sourceIds)),
        ),
  )
}

const releaseContract = await loadJson(path.join(releaseRoot, 'release-contract.json'))
const localesRoot = path.join(releaseRoot, 'locales')
let localeFiles = []
try {
  localeFiles = (await readdir(localesRoot))
    .filter((file) => file.endsWith('.json'))
    .filter((file) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(file.replace(/\.json$/u, '')))
    .sort()
} catch {
  localeFiles = []
}

const issues = []
const summaries = []
const crossLocaleCopy = new Map()
const storyCorpus = []
const addIssue = (severity, code, localeId, detail = null) =>
  issues.push({ severity, code, localeId, detail })
const checkObjectKeys = (value, allowed, required, localeId, context) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    addIssue('P0', 'SCHEMA_OBJECT_REQUIRED', localeId, context)
    return
  }
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) addIssue('P0', 'SCHEMA_ADDITIONAL_PROPERTY', localeId, `${context}.${key}`)
  }
  for (const key of required) {
    if (!Object.hasOwn(value, key)) addIssue('P0', 'SCHEMA_REQUIRED_PROPERTY', localeId, `${context}.${key}`)
  }
}
const registerDistinctCopy = (field, value, localeId) => {
  const normalized = normalize(value)
  if (!normalized) return
  const key = `${field}:${normalized}`
  const firstLocaleId = crossLocaleCopy.get(key)
  if (firstLocaleId && firstLocaleId !== localeId) {
    addIssue('P0', 'CROSS_LOCALE_COPY_DUPLICATION', localeId, { field, firstLocaleId })
  } else {
    crossLocaleCopy.set(key, localeId)
  }
}
const storyTokenSet = (value) =>
  new Set(
    [...thaiWordSegmenter.segment(normalize(value))]
      .filter((segment) => segment.isWordLike && segment.segment.length > 1)
      .map((segment) => segment.segment),
  )
const internalLanguagePattern =
  /Locale Insight|\b(?:json|noindex|p0|p1|p2|qa|sign[- ]?off|workflow|claim[- ]?map|source[- ]?ledger|research[- ]?gate|draft[- ]?gate|public[- ]?gate|locale|polygon|segment|field[- ]?audit|promotion)\b|หลักฐานยังไม่ครบตามระบบ|รอทีมผลิต|เวิร์กโฟลว์|เลดเจอร์|โลเคล/iu
const prohibitedPromisePattern =
  /\b(?:hidden gem|must[- ]?(?:visit|see|eat)|the best|open daily|easy to (?:get to|reach)|completely safe)\b|ห้ามพลาด|ดีที่สุด|เปิดทุกวัน|เดินทางง่าย|เข้าถึงง่าย|ปลอดภัยแน่นอน/iu
const privateContactPattern =
  /(?:\b0\d{1,2}[- ]?\d{3,4}[- ]?\d{4}\b|\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b)/u
const rawCoordinatePattern = /(?:\b(?:lat|lon|lng|latitude|longitude)\b|พิกัด)\s*[:=]?\s*-?\d{1,3}\.\d{3,}/iu
const searchResultUrlPattern = /(?:google\.[^/]+\/search|bing\.com\/search|search\.yahoo\.|duckduckgo\.com\/(?:html|\?q=))/iu

for (const filename of localeFiles) {
  const localeId = filename.replace(/\.json$/, '')
  const page = await loadJson(path.join(localesRoot, filename))
  let sourceLedger
  let claimLedger
  let mediaLedger
  let researchQa
  try {
    const researchRoot = path.join(releaseRoot, 'research', localeId)
    sourceLedger = await loadJson(path.join(researchRoot, 'source-ledger.json'))
    claimLedger = await loadJson(path.join(researchRoot, 'claim-ledger.json'))
    mediaLedger = await loadJson(path.join(researchRoot, 'media-ledger.json'))
    researchQa = await loadJson(path.join(researchRoot, 'qa-research.json'))
  } catch {
    addIssue('P0', 'PUBLIC_WITHOUT_COMPLETE_RESEARCH_DOSSIER', localeId)
    continue
  }

  checkObjectKeys(
    page,
    ['schemaVersion', 'releaseId', 'generatedAt', 'locale', 'status', 'purpose', 'boundary', 'body', 'evidence', 'media', 'quality'],
    ['schemaVersion', 'releaseId', 'generatedAt', 'locale', 'status', 'purpose', 'boundary', 'body', 'evidence', 'quality'],
    localeId,
    '$',
  )
  checkObjectKeys(
    page.status,
    [
      'outputType',
      'rendererVariant',
      'editorialReadiness',
      'sourcePageReady',
      'sourceStoryReady',
      'sourcePublicReady',
      'workpackStage',
      'activationStatus',
      'publicationAuthorized',
      'indexPolicy',
      'promotionRequired',
    ],
    [
      'outputType',
      'rendererVariant',
      'editorialReadiness',
      'sourcePageReady',
      'sourceStoryReady',
      'sourcePublicReady',
      'workpackStage',
      'activationStatus',
      'publicationAuthorized',
      'indexPolicy',
      'promotionRequired',
    ],
    localeId,
    '$.status',
  )
  checkObjectKeys(
    page.evidence,
    ['mappingStatus', 'sourceCount', 'claimMapCount', 'sources', 'claimSourceMap'],
    ['mappingStatus', 'sourceCount', 'claimMapCount'],
    localeId,
    '$.evidence',
  )

  if (page.schemaVersion !== releaseContract.publicProjectionSchema) {
    addIssue('P0', 'PUBLIC_SCHEMA_VERSION', localeId, page.schemaVersion)
  }
  if (page.releaseId !== releaseContract.releaseId) {
    addIssue('P0', 'PUBLIC_RELEASE_ID', localeId, page.releaseId)
  }
  if (page.locale?.localeId !== localeId) addIssue('P0', 'PUBLIC_LOCALE_ID', localeId, page.locale?.localeId)
  if (
    page.status?.publicationAuthorized !== false ||
    page.status?.activationStatus !== 'not_active' ||
    page.status?.indexPolicy !== 'noindex' ||
    page.status?.promotionRequired !== true
  ) {
    addIssue('P0', 'PUBLIC_SAFETY_CONSTANTS', localeId)
  }
  const expectedPublicOutputType =
    researchQa.recommendedOutputType === 'destination_page'
      ? 'source_limited_planning_draft'
      : researchQa.recommendedOutputType
  if (page.status?.outputType !== expectedPublicOutputType) {
    addIssue('P0', 'PUBLIC_OUTPUT_TYPE_MISMATCH', localeId, {
      public: page.status?.outputType,
      research: researchQa.recommendedOutputType,
      expectedPublic: expectedPublicOutputType,
    })
  }
  if (page.body?.kind !== page.status?.outputType) {
    addIssue('P0', 'PUBLIC_BODY_KIND_MISMATCH', localeId, page.body?.kind)
  }
  const primaryAudiences = page.purpose?.primaryAudienceTh
  if (!Array.isArray(primaryAudiences) || primaryAudiences.length < 1 || primaryAudiences.length > 2) {
    addIssue('P0', 'PRIMARY_AUDIENCE_COUNT_OUTSIDE_CONTRACT', localeId, Array.isArray(primaryAudiences) ? primaryAudiences.length : null)
  } else if (primaryAudiences.some((audience) => typeof audience !== 'string' || !audience.trim())) {
    addIssue('P0', 'PRIMARY_AUDIENCE_EMPTY', localeId)
  }
  if (page.quality?.indexedPublicationBlocked !== true) {
    addIssue('P0', 'PUBLIC_INDEX_BLOCK_MISSING', localeId)
  }
  const forbiddenBoundaryFields = [
    'sourceSystem',
    'sourceReleaseId',
    'sourceReleaseStatus',
    'sourceGeometryClass',
    'boundarySemantics',
    'registryOperationalStatus',
    'coordinateReferenceSystem',
    'crsStatus',
    'topologyPassed',
  ]
  const leakedBoundaryFields = forbiddenBoundaryFields.filter((field) => Object.hasOwn(page.boundary || {}, field))
  if (leakedBoundaryFields.length) {
    addIssue('P0', 'INTERNAL_BOUNDARY_PROVENANCE_IN_PUBLIC_PROJECTION', localeId, leakedBoundaryFields)
  }
  if (page.boundary?.labelTh !== 'ขอบเขตอ้างอิงของเรื่องนี้') {
    addIssue('P1', 'READER_BOUNDARY_LABEL_NOT_CURRENT', localeId, page.boundary?.labelTh || null)
  }

  const privateSourceById = new Map((sourceLedger.sources || []).map((source) => [source.sourceId, source]))
  const publicSources = page.evidence?.sources || []
  const publicSourceById = new Map(publicSources.map((source) => [source.id, source]))
  if (page.evidence?.sourceCount !== publicSources.length) {
    addIssue('P0', 'PUBLIC_SOURCE_COUNT_MISMATCH', localeId)
  }
  if (page.evidence?.claimMapCount !== (page.evidence?.claimSourceMap || []).length) {
    addIssue('P0', 'PUBLIC_CLAIM_MAP_COUNT_MISMATCH', localeId)
  }
  for (const source of publicSources) {
    checkObjectKeys(
      source,
      ['id', 'publisher', 'title', 'url', 'sourceType', 'origin', 'accessed', 'supports'],
      ['id', 'publisher', 'title', 'url', 'sourceType', 'origin'],
      localeId,
      `$.evidence.sources[${source.id || '?'}]`,
    )
    if (!['active_public_page', 'curated_editorial_benchmark'].includes(source.origin)) {
      addIssue('P0', 'SCHEMA_SOURCE_ORIGIN_ENUM', localeId, `${source.id}: ${source.origin}`)
    }
    if (!/^https?:\/\//i.test(source.url || '') || searchResultUrlPattern.test(source.url || '')) {
      addIssue('P0', 'PUBLIC_SOURCE_NOT_CANONICAL_PAGE_URL', localeId, source.id)
    }
    const privateSource = privateSourceById.get(source.id)
    if (!privateSource) {
      addIssue('P0', 'PUBLIC_SOURCE_NOT_IN_PRIVATE_LEDGER', localeId, source.id)
      continue
    }
    if (privateSource.accessStatus !== 'opened') {
      addIssue('P0', 'PUBLIC_SOURCE_NOT_OPENED', localeId, source.id)
    }
    if (normalize(source.url).replace(/\/$/, '') !== normalize(privateSource.canonicalUrl).replace(/\/$/, '')) {
      addIssue('P0', 'PUBLIC_SOURCE_URL_MISMATCH', localeId, source.id)
    }
  }

  const bodySourceIds = [...new Set(collectSourceIds(page.body))]
  const projectedReaderCardNotes = publicSources
    .filter((source) => String(source.sourceType || '').endsWith('__reader_card'))
    .map((source) => source.supports)
  const readerVisibleProse = collectReaderStrings({
    body: page.body,
    sourceCardNotes: projectedReaderCardNotes,
  }).join('\n')
  if (internalLanguagePattern.test(readerVisibleProse)) {
    addIssue('P0', 'INTERNAL_WORKFLOW_LANGUAGE_IN_READER_VISIBLE_PROSE', localeId)
  }
  const mappedClaimTexts = (page.evidence?.claimSourceMap || [])
    .map((mapping) => String(mapping.claimText || ''))
    .filter(Boolean)
  const superlativeTokens = new Set(
    collectStrings(page.body).flatMap((value) => [
      ...(value.match(/[ก-๙A-Za-z]{1,30}ที่สุด/gu) || []),
      ...(value.match(/(?:แห่งแรก(?:ของ|ใน)|อันดับ(?:หนึ่ง|1))/gu) || []),
    ]),
  )
  for (const token of superlativeTokens) {
    if (!mappedClaimTexts.some((claimText) => claimText.includes(token))) {
      addIssue('P0', 'UNMAPPED_SUPERLATIVE_IN_READER_BODY', localeId, token)
    }
  }
  for (const sourceId of bodySourceIds) {
    if (!publicSourceById.has(sourceId)) addIssue('P0', 'BODY_SOURCE_ID_MISSING', localeId, sourceId)
  }

  const privateClaimById = new Map((claimLedger.claims || []).map((claim) => [claim.claimId, claim]))
  const bodyText = JSON.stringify(page.body)
  if (researchQa.claimProjectionPolicy === 'all_publishable_claims') {
    const expectedClaimIds = (claimLedger.claims || [])
      .filter((claim) => claim.publishable === true)
      .map((claim) => claim.claimId)
      .sort()
    const actualClaimIds = [...new Set((page.evidence?.claimSourceMap || []).map((mapping) => mapping.claimId))].sort()
    if (JSON.stringify(expectedClaimIds) !== JSON.stringify(actualClaimIds)) {
      addIssue('P0', 'ALL_PUBLISHABLE_CLAIMS_NOT_PROJECTED', localeId, { expectedClaimIds, actualClaimIds })
    }
  }
  for (const mapping of page.evidence?.claimSourceMap || []) {
    checkObjectKeys(
      mapping,
      ['claimId', 'claimText', 'claimLanguage', 'sourceIds', 'mappingBasis'],
      ['claimId', 'claimText', 'claimLanguage', 'sourceIds', 'mappingBasis'],
      localeId,
      `$.evidence.claimSourceMap[${mapping.claimId || '?'}]`,
    )
    if (!['source_supports_statement', 'curated_explicit_claim_map'].includes(mapping.mappingBasis)) {
      addIssue('P0', 'SCHEMA_CLAIM_MAPPING_BASIS_ENUM', localeId, `${mapping.claimId}: ${mapping.mappingBasis}`)
    }
    const privateClaim = privateClaimById.get(mapping.claimId)
    if (!privateClaim) {
      addIssue('P0', 'PUBLIC_CLAIM_NOT_IN_PRIVATE_LEDGER', localeId, mapping.claimId)
      continue
    }
    if (privateClaim.publishable !== true) {
      addIssue('P0', 'NONPUBLISHABLE_CLAIM_PROJECTED', localeId, mapping.claimId)
    }
    if (normalize(mapping.claimText) !== normalize(privateClaim.publicWording)) {
      addIssue('P0', 'PUBLIC_CLAIM_TEXT_MISMATCH', localeId, mapping.claimId)
    }
    if (!bodyText.includes(mapping.claimText)) {
      addIssue('P1', 'MAPPED_CLAIM_TEXT_NOT_FOUND_VERBATIM_IN_BODY', localeId, mapping.claimId)
    }
    for (const sourceId of mapping.sourceIds || []) {
      if (!publicSourceById.has(sourceId)) {
        addIssue('P0', 'CLAIM_MAP_SOURCE_MISSING_PUBLICLY', localeId, `${mapping.claimId} -> ${sourceId}`)
      }
      if (!(privateClaim.support || []).some((support) => support.sourceId === sourceId)) {
        addIssue('P0', 'CLAIM_MAP_SOURCE_NOT_PRIVATE_SUPPORT', localeId, `${mapping.claimId} -> ${sourceId}`)
      }
    }
  }

  const modules = page.body?.supportedModules
  if (page.status?.outputType === 'entity_resolution_pack') {
    checkObjectKeys(page.body, ['kind', 'publicSeed', 'localizedContent'], ['kind', 'publicSeed'], localeId, '$.body')
    checkObjectKeys(
      page.body?.publicSeed,
      ['labelInDatasetTh', 'whyResolutionMattersTh', 'safeToSayTh', 'questionsToResolveTh', 'nextActionTh'],
      ['labelInDatasetTh', 'whyResolutionMattersTh', 'questionsToResolveTh', 'nextActionTh'],
      localeId,
      '$.body.publicSeed',
    )
  }
  if (page.status?.outputType === 'field_verification_pack') {
    checkObjectKeys(page.body, ['kind', 'publicSeed', 'localizedContent'], ['kind', 'publicSeed'], localeId, '$.body')
    checkObjectKeys(
      page.body?.publicSeed,
      ['knownNowTh', 'needsFieldCheckTh', 'safeUseNowTh', 'nextActionTh'],
      ['knownNowTh', 'needsFieldCheckTh', 'safeUseNowTh', 'nextActionTh'],
      localeId,
      '$.body.publicSeed',
    )
  }
  if (page.status?.outputType === 'source_limited_planning_draft') {
    checkObjectKeys(page.body, ['kind', 'supportedModules', 'limitationsTh', 'localizedContent'], ['kind', 'supportedModules', 'limitationsTh'], localeId, '$.body')
    if (!modules || typeof modules !== 'object') addIssue('P0', 'SOURCE_LIMITED_MODULES_MISSING', localeId)
    const truth = modules?.identity?.truthStatement
    const quick = modules?.identity?.quickAnswer
    const story = modules?.story || {}
    const headline = story.headline
    const pullLine = story.pullLine
    const coreHeadings = [truth, quick, headline, pullLine].filter(Boolean).map(normalize)
    if (new Set(coreHeadings).size !== coreHeadings.length) {
      addIssue('P1', 'CORE_COPY_DUPLICATION', localeId)
    }
    registerDistinctCopy('identity.truthStatement', truth, localeId)
    registerDistinctCopy('identity.quickAnswer', quick, localeId)
    registerDistinctCopy('story.headline', headline, localeId)
    registerDistinctCopy('story.pullLine', pullLine, localeId)
    const openingText = (story.paragraphs || [])
      .map((paragraph) => typeof paragraph === 'string' ? paragraph : paragraph?.text)
      .filter((paragraph) => typeof paragraph === 'string' && paragraph.trim())
      .join(' ')
    registerDistinctCopy('story.paragraphs', openingText, localeId)
    storyCorpus.push({ localeId, text: openingText })
    if (typeof modules?.decision?.goodFor !== 'string' || !modules.decision.goodFor.trim()) {
      addIssue('P0', 'DECISION_GOOD_FOR_NOT_STRING', localeId)
    }
    if (typeof modules?.decision?.lessIdealFor !== 'string' || !modules.decision.lessIdealFor.trim()) {
      addIssue('P0', 'DECISION_LESS_IDEAL_NOT_STRING', localeId)
    }
    if (typeof modules?.decision?.mainFriction !== 'string' || !modules.decision.mainFriction.trim()) {
      addIssue('P0', 'DECISION_FRICTION_NOT_STRING', localeId)
    }
    const chapters = story.chapters || []
    const openingParagraphs = story.paragraphs || []
    if (openingParagraphs.length < 2 || openingParagraphs.length > 4) {
      addIssue('P0', 'STORY_OPENING_PARAGRAPH_COUNT_OUTSIDE_RANGE', localeId, openingParagraphs.length)
    } else {
      const openingWordCount = countThaiWords(openingText)
      const [openingMin, openingMax] = releaseContract.readerReadyContract.openingWordRange
      if (openingWordCount < openingMin || openingWordCount > openingMax) {
        addIssue('P1', 'STORY_OPENING_WORD_COUNT_OUTSIDE_RANGE', localeId, {
          count: openingWordCount,
          expected: [openingMin, openingMax],
          counter: 'Intl.Segmenter(th)',
        })
      }
    }
    if (chapters.length < 2 || chapters.length > 4) {
      addIssue('P0', 'STORY_SCENE_COUNT_OUTSIDE_RANGE', localeId, chapters.length)
    }
    for (const chapter of chapters) {
      if (!(chapter.sourceIds || []).length) {
        addIssue('P0', 'STORY_SCENE_WITHOUT_SOURCE', localeId, chapter.chapterId || chapter.title)
      }
    }
    const route = modules.routeDraft
    if (!route || typeof route !== 'object') {
      addIssue('P0', 'PUBLIC_ROUTE_DRAFT_MISSING', localeId)
    } else {
      const routeStops = route.stops || []
      const evidenceWithheldRoute = route.routeWithheld === true
      if (evidenceWithheldRoute) {
        if (routeStops.length !== 0) {
          addIssue('P0', 'WITHHELD_ROUTE_MUST_HAVE_ZERO_STOPS', localeId, routeStops.length)
        }
        if (modules.decision?.recommendedDuration !== null) {
          addIssue('P0', 'WITHHELD_ROUTE_MUST_HAVE_NULL_DURATION', localeId, modules.decision?.recommendedDuration)
        }
      } else {
        for (const field of ['arrival', 'timing', 'friction']) {
          if (typeof route[field] !== 'string' || !route[field].trim()) {
            addIssue('P0', 'PUBLIC_ROUTE_UTILITY_FIELD_MISSING', localeId, field)
          }
        }
        if (
          routeStops.length < releaseContract.normalMicroLocaleAdequacy.selectedAnchorsMin ||
          routeStops.length > releaseContract.normalMicroLocaleAdequacy.selectedAnchorsMax
        ) {
          addIssue('P0', 'PUBLIC_ROUTE_STOP_COUNT_OUTSIDE_RANGE', localeId, routeStops.length)
        }
      }
      for (const stop of routeStops) {
        if (!(stop.sourceIds || []).length) {
          addIssue('P0', 'PUBLIC_ROUTE_STOP_WITHOUT_SOURCE', localeId, stop.candidateId || stop.name)
        }
      }
    }
    const noticing = modules.noticingDraft || []
    if (noticing.length < releaseContract.readerReadyContract.smallTrueThingsMin) {
      addIssue('P1', 'PUBLIC_SMALL_TRUE_THINGS_BELOW_MINIMUM', localeId, noticing.length)
    }
    if (typeof modules.scopeNote !== 'string' || !modules.scopeNote.trim()) {
      addIssue('P0', 'PUBLIC_SCOPE_NOTE_MISSING', localeId)
    }
    const faq = modules.faqDrafts || []
    if (faq.length < releaseContract.readerReadyContract.faqMin || faq.length > releaseContract.readerReadyContract.faqMax) {
      addIssue('P0', 'PUBLIC_FAQ_COUNT_OUTSIDE_RANGE', localeId, faq.length)
    }
    for (const [faqIndex, item] of faq.entries()) {
      if (typeof item?.q !== 'string' || !item.q.trim() || typeof item?.a !== 'string' || !item.a.trim()) {
        addIssue('P0', 'PUBLIC_FAQ_ITEM_INCOMPLETE', localeId, faqIndex)
      }
    }
    if (prohibitedPromisePattern.test(JSON.stringify(modules))) {
      addIssue('P0', 'MAY_V2_PROHIBITED_PROMISE', localeId)
    }
    if (privateContactPattern.test(JSON.stringify(modules))) {
      addIssue('P0', 'PRIVATE_CONTACT_IN_READER_BODY', localeId)
    }
    if (rawCoordinatePattern.test(JSON.stringify(modules))) {
      addIssue('P0', 'RAW_COORDINATE_IN_READER_BODY', localeId)
    }
  }

  const english = page.body?.localizedContent?.en
  if (english) {
    if (!equalStringSets(page.locale?.availableLanguages, ['th', 'en'])) {
      addIssue('P0', 'ENGLISH_AVAILABLE_LANGUAGE_DECLARATION_MISMATCH', localeId, page.locale?.availableLanguages || null)
    }
    if (english.schemaVersion !== 'citywiki-reader-localization-v1' || english.language !== 'en') {
      addIssue('P0', 'ENGLISH_LOCALIZATION_CONTRACT_MISMATCH', localeId)
    }
    const thaiClaimMap = page.evidence?.claimSourceMap || []
    const englishClaims = english.claimTranslations || []
    if (!equalStringSets(thaiClaimMap.map((row) => row.claimId), englishClaims.map((row) => row.claimId))) {
      addIssue('P0', 'ENGLISH_CLAIM_ID_PARITY_MISMATCH', localeId)
    }
    const thaiClaimById = new Map(thaiClaimMap.map((row) => [row.claimId, row]))
    for (const claim of englishClaims) {
      if (typeof claim.text !== 'string' || !claim.text.trim()) {
        addIssue('P0', 'ENGLISH_CLAIM_TEXT_MISSING', localeId, claim.claimId)
      }
      if (!equalStringSets(claim.sourceIds, thaiClaimById.get(claim.claimId)?.sourceIds || [])) {
        addIssue('P0', 'ENGLISH_CLAIM_SOURCE_PARITY_MISMATCH', localeId, claim.claimId)
      }
    }

    if (page.status?.outputType === 'source_limited_planning_draft') {
      const thaiRouteStops = page.body.supportedModules?.routeDraft?.stops || []
      const englishRouteStops = english.supportedModules?.routeDraft?.stops || []
      if (!equalStringSets(thaiRouteStops.map((row) => row.candidateId), englishRouteStops.map((row) => row.candidateId))) {
        addIssue('P0', 'ENGLISH_ROUTE_STOP_ID_PARITY_MISMATCH', localeId)
      }
      const thaiStopById = new Map(thaiRouteStops.map((row) => [row.candidateId, row]))
      for (const stop of englishRouteStops) {
        if (!equalStringSets(stop.sourceIds, thaiStopById.get(stop.candidateId)?.sourceIds || [])) {
          addIssue('P0', 'ENGLISH_ROUTE_STOP_SOURCE_PARITY_MISMATCH', localeId, stop.candidateId)
        }
      }
      const thaiChapterById = new Map((page.body.supportedModules?.story?.chapters || []).map((row) => [row.chapterId, row]))
      const englishChapters = english.supportedModules?.story?.chapters || []
      if (!equalStringSets([...thaiChapterById.keys()], englishChapters.map((row) => row.chapterId))) {
        addIssue('P0', 'ENGLISH_CHAPTER_ID_PARITY_MISMATCH', localeId)
      }
      if (!Array.isArray(english.limitations) || english.limitations.length !== (page.body.limitationsTh || []).length) {
        addIssue('P1', 'ENGLISH_LIMITATION_COUNT_PARITY_MISMATCH', localeId)
      }
    } else {
      const known = english.publicSeed?.known
      if (!Array.isArray(known) || !known.length || !evidenceValueIsRenderable(known)) {
        addIssue('P0', 'ENGLISH_EVIDENCE_PACK_KNOWN_ITEMS_INVALID', localeId)
      }
    }
  }

  if (page.status?.outputType === 'entity_resolution_pack') {
    for (const field of ['labelInDatasetTh', 'whyResolutionMattersTh', 'safeToSayTh', 'questionsToResolveTh', 'nextActionTh']) {
      if (page.body.publicSeed?.[field] !== undefined && !evidenceValueIsRenderable(page.body.publicSeed[field])) {
        addIssue('P0', 'EVIDENCE_PACK_RENDER_VALUE_INVALID', localeId, field)
      }
    }
  }
  if (page.status?.outputType === 'field_verification_pack') {
    for (const field of ['knownNowTh', 'needsFieldCheckTh', 'safeUseNowTh', 'nextActionTh']) {
      if (page.body.publicSeed?.[field] !== undefined && !evidenceValueIsRenderable(page.body.publicSeed[field])) {
        addIssue('P0', 'EVIDENCE_PACK_RENDER_VALUE_INVALID', localeId, field)
      }
    }
  }

  if (page.media?.hero) {
    checkObjectKeys(page.media, ['hero'], ['hero'], localeId, '$.media')
    checkObjectKeys(
      page.media.hero,
      ['url', 'sourceUrl', 'credit', 'licenseUrl', 'usageRightsStatus', 'alt', 'caption'],
      ['url', 'sourceUrl', 'credit', 'licenseUrl', 'usageRightsStatus'],
      localeId,
      '$.media.hero',
    )
    const matchingPrivateMedia = (mediaLedger.mediaAssets || []).find(
      (asset) => normalize(asset.sourcePageUrl) === normalize(page.media.hero.sourceUrl),
    )
    if (!matchingPrivateMedia) {
      addIssue('P0', 'HERO_NOT_IN_PRIVATE_MEDIA_LEDGER', localeId, page.media.hero.sourceUrl)
    } else {
      if (page.media.hero.usageRightsStatus !== 'confirmed_reusable') {
        addIssue('P0', 'PUBLIC_HERO_RIGHTS_STATUS_INVALID', localeId, page.media.hero.usageRightsStatus)
      }
      if (matchingPrivateMedia.usageRightsStatus !== 'confirmed_reusable') {
        addIssue('P0', 'HERO_RIGHTS_NOT_CONFIRMED', localeId, matchingPrivateMedia.mediaAssetId)
      }
      if (normalize(matchingPrivateMedia.licenseUrl) !== normalize(page.media.hero.licenseUrl)) {
        addIssue('P0', 'HERO_LICENSE_URL_MISMATCH', localeId, matchingPrivateMedia.mediaAssetId)
      }
      for (const field of ['requiredAttributionText', 'rightsEvidence', 'boundaryRelation', 'locationMatch', 'privacyRisk', 'contentSafety', 'caption', 'altText']) {
        if (typeof matchingPrivateMedia[field] !== 'string' || !matchingPrivateMedia[field].trim()) {
          addIssue('P0', 'HERO_PRIVATE_MEDIA_FIELD_MISSING', localeId, `${matchingPrivateMedia.mediaAssetId}: ${field}`)
        }
      }
      if (/unverified|unknown|pending/i.test(matchingPrivateMedia.locationMatch || '')) {
        addIssue('P0', 'HERO_LOCATION_NOT_VERIFIED', localeId, matchingPrivateMedia.mediaAssetId)
      }
      if (!/pass|safe|cleared/i.test(matchingPrivateMedia.contentSafety || '')) {
        addIssue('P0', 'HERO_CONTENT_SAFETY_NOT_CLEARED', localeId, matchingPrivateMedia.mediaAssetId)
      }
    }
  }

  summaries.push({
    localeId,
    outputType: page.status?.outputType,
    sourceCount: publicSources.length,
    claimMapCount: (page.evidence?.claimSourceMap || []).length,
    bodySourceIdCount: bodySourceIds.length,
    sceneCount: modules?.story?.chapters?.length ?? null,
    noticingCount: modules?.noticingDraft?.length ?? null,
    hasHero: Boolean(page.media?.hero),
  })
}

for (let leftIndex = 0; leftIndex < storyCorpus.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < storyCorpus.length; rightIndex += 1) {
    const left = storyCorpus[leftIndex]
    const right = storyCorpus[rightIndex]
    const leftTokens = storyTokenSet(left.text)
    const rightTokens = storyTokenSet(right.text)
    const intersectionSize = [...leftTokens].filter((token) => rightTokens.has(token)).length
    const unionSize = new Set([...leftTokens, ...rightTokens]).size
    const similarity = unionSize ? intersectionSize / unionSize : 1
    if (similarity >= 0.55) {
      addIssue('P1', 'CROSS_LOCALE_STORY_SIMILARITY', right.localeId, {
        comparedWith: left.localeId,
        jaccardSimilarity: Number(similarity.toFixed(3)),
        threshold: 0.55,
      })
    }
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-public-projection-audit-v1',
  releaseId: releaseContract.releaseId,
  generatedAt: new Date().toISOString(),
  projectionCount: localeFiles.length,
  auditedProjectionCount: summaries.length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  summaries,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    reportFile,
    projectionCount: localeFiles.length,
    auditedProjectionCount: summaries.length,
    severityCounts,
    passed: report.passed,
  }),
)
if (severityCounts.P0 > 0 || severityCounts.P1 > 0) process.exitCode = 1
