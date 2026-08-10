#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const outputFile = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length) ||
    path.join(releaseRoot, 'qa', 'wave-c2-semantic-spatial-audit.json'),
)

const ids = {
  somanas: '4799a097-2826-41c1-94c3-3cdd193ed0e6',
  kasetsart: 'b0f6b251-46cc-4704-9b60-d8b318fbd094',
  ratch: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d',
}
const issues = []
const addIssue = (localeId, language, code, detail = null) => {
  issues.push({ severity: 'P1', localeId, language, code, detail })
}
const expect = (condition, localeId, language, code, detail = null) => {
  if (!condition) addIssue(localeId, language, code, detail)
}
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const asSortedSet = (values) => [...new Set(Array.isArray(values) ? values : [])].sort()
const sameSet = (left, right) => JSON.stringify(asSortedSet(left)) === JSON.stringify(asSortedSet(right))
const sourceRefIds = (row) => (row?.sourceRefs || []).map((source) => source.id)
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  name: document.locale.name,
  releaseId: document.releaseId,
})

const documents = new Map()
const claims = new Map()
const candidates = new Map()
const prewritings = new Map()
const sourceLedgers = new Map()
for (const localeId of Object.values(ids)) {
  const [document, claimLedger, candidateLedger, prewriting, sourceLedger] = await Promise.all([
    readJson(path.join(releaseRoot, 'locales', `${localeId}.json`)),
    readJson(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json')),
    readJson(path.join(releaseRoot, 'research', localeId, 'candidate-ledger.json')),
    readJson(path.join(releaseRoot, 'research', localeId, 'prewriting.json')),
    readJson(path.join(releaseRoot, 'research', localeId, 'source-ledger.json')),
  ])
  documents.set(localeId, document)
  claims.set(localeId, new Map(claimLedger.claims.map((claim) => [claim.claimId, claim])))
  candidates.set(localeId, new Map(candidateLedger.candidates.map((candidate) => [candidate.candidateId, candidate])))
  prewritings.set(localeId, prewriting)
  sourceLedgers.set(localeId, new Map(sourceLedger.sources.map((source) => [source.sourceId, source])))
  expect(document.status?.activationStatus === 'not_active', localeId, null, 'ACTIVATION_NOT_FAIL_CLOSED')
  expect(document.status?.publicationAuthorized === false, localeId, null, 'PUBLICATION_AUTHORIZED')
  expect(document.status?.indexPolicy === 'noindex', localeId, null, 'INDEX_POLICY_NOT_NOINDEX')
  expect(!document.media?.hero, localeId, null, 'PUBLIC_HERO_PRESENT')
}

const checkBoundSurface = ({ document, canonical, localeId, language, code, row, expectedClaims = null }) => {
  expect(Boolean(row), localeId, language, `${code}_MISSING`)
  if (!row) return
  const claimIds = row.claimIds || []
  if (expectedClaims) expect(sameSet(claimIds, expectedClaims), localeId, language, `${code}_CLAIMS`, { actual: claimIds, expected: expectedClaims })
  expect(claimIds.length > 0, localeId, language, `${code}_CLAIMS_EMPTY`)
  const expectedSources = asSortedSet(claimIds.flatMap((claimId) => canonical.get(claimId) || []))
  expect(sameSet(row.sourceIds, expectedSources), localeId, language, `${code}_SOURCE_IDS`, { actual: row.sourceIds, expected: expectedSources })
  expect(sameSet(sourceRefIds(row), expectedSources), localeId, language, `${code}_SOURCE_REFS`, { actual: sourceRefIds(row), expected: expectedSources })
  expect((row.sourceRefs || []).every((source) => /^https:\/\//u.test(source.url || '')), localeId, language, `${code}_SOURCE_URL`)
}

const mapScopeContracts = new Map([
  [ids.somanas, {
    claimId: 'somanas-claim-reference-map-scope',
    noticingId: 'somanas-noticing-6',
    independenceCount: 5,
    boundarySourceId: 'somanas-src-spatial-provenance',
    sourceIds: ['somanas-src-spatial-provenance', 'somanas-src-onab', 'somanas-src-finearts-architecture', 'somanas-src-sac-murals', 'somanas-src-chula-viharn'],
    boundarySha256: '24674bf249b5506f38fb900895796ab33fe1ebee67228d97245657d0d18eb9ce',
    patterns: {
      th: [/ทั้งสี่.*อยู่ด้านใน/su, /ไม่ให้สิทธิ์เข้าพื้นที่ภายใน/u, /ป้าย.*พิธี.*ผู้ดูแล/su],
      en: [/all four.*inside/isu, /grants no interior access/iu, /signs.*ceremonies.*stewards/isu],
    },
  }],
  [ids.kasetsart, {
    claimId: 'kaset-claim-reference-map-scope',
    independenceCount: 3,
    boundarySourceId: 'kaset-src-spatial-provenance',
    sourceIds: ['kaset-src-spatial-provenance', 'kaset-src-bts-history', 'kaset-src-campus', 'kaset-src-library-office', 'kaset-src-insect'],
    boundarySha256: '8b001661d35ecbfa796fd91ed59189a19a3c97737364a33982ff8a5f56dab571',
    patterns: {
      th: [/ทั้งสี่.*อยู่ด้านใน/su, /สถานีมหาวิทยาลัยเกษตรศาสตร์.*ชิดขอบ.*นับเป็นด้านใน/su, /ไม่ใช่แนวเขตทรัพย์สิน/u, /ทางเดิน.*ทางลาด.*สิทธิ์เข้าอาคาร/su],
      en: [/all four.*inside/isu, /Kasetsart University station.*edge point counted inside/isu, /not a property boundary/iu, /path or ramp conditions nor building access/iu],
    },
  }],
  [ids.ratch, {
    claimId: 'ratch-claim-reference-map-scope',
    independenceCount: 6,
    boundarySourceId: 'ratch-src-spatial-provenance',
    sourceIds: ['ratch-src-spatial-provenance', 'ratch-src-bts-history', 'ratch-src-bts-map', 'ratch-src-bma-tunnel', 'ratch-src-major', 'ratch-src-elephant', 'ratch-src-scb'],
    boundarySha256: '9cef9ae0095e41b3b7f4470d7085c58a0982ca52b47de26c3940a88f519b467d',
    patterns: {
      th: [/สถานีรัชโยธิน.*ส่วนต่อเนื่องที่ควบคุมไว้.*นอกเส้น 60\.5 เมตร/su, /แยกรัชโยธิน.*ชิดขอบ.*นับเป็นด้านใน/su, /เมเจอร์.*Elephant Tower.*SCB Park.*อยู่ด้านใน/su, /ไม่ใช่เขตปกครอง.*เขตที่ดิน.*เขตกฎหมาย/su],
      en: [/Ratchayothin station.*controlled arrival spillover exactly 60\.5 metres outside/isu, /Ratchayothin intersection.*edge point counted inside/isu, /Major Cineplex Ratchayothin.*Elephant Tower.*SCB Park Plaza edge are inside/isu, /not administrative, cadastral or legal/iu],
    },
  }],
])

for (const [localeId, contract] of mapScopeContracts) {
  const document = documents.get(localeId)
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  expect(sameSet(canonical.get(contract.claimId), contract.sourceIds), localeId, null, 'MAP_SCOPE_CANONICAL_UNION', canonical.get(contract.claimId))
  const provenance = document.evidence.sources.find((source) => source.id === contract.boundarySourceId)
  expect(Boolean(provenance), localeId, null, 'MAP_SCOPE_PROVENANCE_SOURCE_MISSING')
  expect(/__citation_only$/u.test(provenance?.sourceType || ''), localeId, null, 'MAP_SCOPE_PROVENANCE_NOT_CITATION_ONLY', provenance?.sourceType)
  expect(/^https:\/\//u.test(provenance?.url || ''), localeId, null, 'MAP_SCOPE_PROVENANCE_URL_NOT_HTTPS', provenance?.url)
  expect(new RegExp(`/public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries/${localeId}\\.geojson$`, 'u').test(provenance?.url || ''), localeId, null, 'MAP_SCOPE_PROVENANCE_URL_WRONG', provenance?.url)
  const privateSourceById = sourceLedgers.get(localeId)
  const privateClaim = claims.get(localeId).get(contract.claimId)
  const actualIndependenceCount = new Set(
    (privateClaim?.support || []).map((support) => privateSourceById.get(support.sourceId)?.independenceGroup || support.sourceId),
  ).size
  expect(Boolean(privateClaim), localeId, null, 'MAP_SCOPE_PRIVATE_CLAIM_MISSING')
  expect(privateClaim?.independenceCount === contract.independenceCount, localeId, null, 'MAP_SCOPE_INDEPENDENCE_COUNT_PIN', { actual: privateClaim?.independenceCount, expected: contract.independenceCount })
  expect(privateClaim?.independenceCount === actualIndependenceCount, localeId, null, 'MAP_SCOPE_INDEPENDENCE_GROUP_MISMATCH', { recorded: privateClaim?.independenceCount, actual: actualIndependenceCount })
  for (const sourceId of contract.sourceIds) {
    const source = privateSourceById.get(sourceId)
    expect(Boolean(source), localeId, null, 'MAP_SCOPE_CHAIN_SOURCE_MISSING', sourceId)
    expect(source?.accessStatus === 'opened' && source?.canonicalPageOpened === true, localeId, null, 'MAP_SCOPE_CHAIN_OPEN_FLAGS', { sourceId, accessStatus: source?.accessStatus, canonicalPageOpened: source?.canonicalPageOpened })
    expect(source?.liveOpenReceipt?.httpStatus === 200, localeId, null, 'MAP_SCOPE_CHAIN_LIVE_HTTP', { sourceId, receipt: source?.liveOpenReceipt })
    expect(source?.liveOpenReceipt?.canonicalUrlExactMatch === true && source?.liveOpenReceipt?.finalUrl === source?.canonicalUrl, localeId, null, 'MAP_SCOPE_CHAIN_FINAL_URL', { sourceId, canonicalUrl: source?.canonicalUrl, receipt: source?.liveOpenReceipt })
    expect(Number(source?.liveOpenReceipt?.contentBytes) > 0 && /^[a-f0-9]{64}$/u.test(source?.liveOpenReceipt?.bodySha256 || '') && Boolean(source?.liveOpenReceipt?.contentCheck), localeId, null, 'MAP_SCOPE_CHAIN_CONTENT_RECEIPT', { sourceId, receipt: source?.liveOpenReceipt })
  }
  expect(privateSourceById.get(contract.boundarySourceId)?.liveOpenReceipt?.bodySha256 === contract.boundarySha256, localeId, null, 'MAP_SCOPE_PROVENANCE_BODY_SHA', privateSourceById.get(contract.boundarySourceId)?.liveOpenReceipt)
  const languageBindings = []
  for (const language of ['th', 'en']) {
    const modules = language === 'th'
      ? document.body.supportedModules
      : document.body.localizedContent?.en?.supportedModules
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    let projected
    let semanticText
    if (contract.noticingId) {
      expect(
        JSON.stringify(modules?.routeDraft) === JSON.stringify({ routeWithheld: true, stops: [] }),
        localeId,
        language,
        'MAP_SCOPE_ROUTE_NOT_WITHHELD',
        modules?.routeDraft,
      )
      const raw = modules?.noticingDraft?.find((row) => row.noticingId === contract.noticingId)
      expect(Boolean(raw), localeId, language, 'MAP_SCOPE_RAW_NOTICING_MISSING')
      expect(sameSet(raw?.claimIds, [contract.claimId]), localeId, language, 'MAP_SCOPE_RAW_CLAIM_IDS', raw?.claimIds)
      expect(sameSet(raw?.sourceIds, contract.sourceIds), localeId, language, 'MAP_SCOPE_RAW_SOURCE_IDS', raw?.sourceIds)
      expect(Boolean(raw?.evidenceStatus), localeId, language, 'MAP_SCOPE_RAW_EVIDENCE_STATUS')
      languageBindings.push({ claimIds: asSortedSet(raw?.claimIds), sourceIds: asSortedSet(raw?.sourceIds) })
      expect(story.routeGuide.options.length === 0, localeId, language, 'MAP_SCOPE_WITHHELD_ROUTE_OPTION_PRESENT', story.routeGuide.options)
      expect(story.trip.steps[language].length === 0, localeId, language, 'MAP_SCOPE_WITHHELD_ROUTE_STEP_PRESENT', story.trip.steps[language])
      projected = story.noticing.find((row) => row.id === contract.noticingId)
      semanticText = projected?.detail
    } else {
      expect(modules?.routeDraft?.mapNoteCitationPlacement === 'route_option', localeId, language, 'MAP_SCOPE_CITATION_PLACEMENT')
      expect(sameSet(modules?.routeDraft?.claimRefs?.mapNote, [contract.claimId]), localeId, language, 'MAP_SCOPE_RAW_CLAIM_IDS', modules?.routeDraft?.claimRefs?.mapNote)
      expect(sameSet(modules?.routeDraft?.sourceRefs?.mapNote, contract.sourceIds), localeId, language, 'MAP_SCOPE_RAW_SOURCE_IDS', modules?.routeDraft?.sourceRefs?.mapNote)
      expect(Boolean(modules?.routeDraft?.evidenceStatus?.mapNote), localeId, language, 'MAP_SCOPE_RAW_EVIDENCE_STATUS')
      languageBindings.push({
        claimIds: asSortedSet(modules?.routeDraft?.claimRefs?.mapNote),
        sourceIds: asSortedSet(modules?.routeDraft?.sourceRefs?.mapNote),
      })
      expect(story.routeGuide.mapNote === null, localeId, language, 'MAP_SCOPE_PLAIN_UNCITED_PATH_STILL_ACTIVE', story.routeGuide.mapNote)
      projected = story.routeGuide.options.find((row) => row.id === 'map-note')
      semanticText = projected?.note
    }
    checkBoundSurface({ document, canonical, localeId, language, code: 'MAP_SCOPE_PROJECTED', row: projected, expectedClaims: [contract.claimId] })
    expect(sameSet(projected?.sourceIds, contract.sourceIds), localeId, language, 'MAP_SCOPE_PROJECTED_EXACT_SOURCE', projected?.sourceIds)
    for (const pattern of contract.patterns[language]) {
      expect(pattern.test(semanticText || ''), localeId, language, 'MAP_SCOPE_SEMANTIC_PARITY', { pattern: String(pattern), text: semanticText })
    }
  }
  expect(JSON.stringify(languageBindings[0]) === JSON.stringify(languageBindings[1]), localeId, null, 'MAP_SCOPE_TH_EN_BINDING_PARITY', languageBindings)
}

const somanas = documents.get(ids.somanas)
const somanasCanonical = new Map(somanas.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
const somanasClaim = claims.get(ids.somanas).get('somanas-claim-murals')
expect(Boolean(somanasClaim), ids.somanas, null, 'SOMANAS_MURAL_CLAIM_MISSING')
expect(/สิบประเภท/u.test(somanasClaim?.atomicClaim || ''), ids.somanas, 'th', 'SOMANAS_CANONICAL_UNIT_NOT_TYPES')
for (const language of ['th', 'en']) {
  const story = outputDocumentToStory({ document: somanas, entry: entryFor(somanas), language })
  const headline = {
    text: story.opening.heading,
    claimIds: story.opening.headingClaimIds,
    sourceIds: story.opening.headingSourceIds,
    sourceRefs: story.opening.headingSourceRefs,
  }
  const noticing = story.noticing.find((row) => row.id === 'somanas-noticing-2')
  checkBoundSurface({ document: somanas, canonical: somanasCanonical, localeId: ids.somanas, language, code: 'SOMANAS_HEADLINE', row: headline, expectedClaims: ['somanas-claim-murals'] })
  checkBoundSurface({ document: somanas, canonical: somanasCanonical, localeId: ids.somanas, language, code: 'SOMANAS_NOTICING', row: noticing, expectedClaims: ['somanas-claim-murals'] })
  const text = `${headline.text || ''}\n${noticing?.title || ''}\n${noticing?.detail || ''}`
  expect(!/สิบภาพ|ten images|ten-part/iu.test(text), ids.somanas, language, 'SOMANAS_IMAGE_COUNT_UNIT')
  expect(
    language === 'th' ? /สิบประเภท/u.test(text) : /ten (?:asubha )?(?:subjects|types|categor(?:y|ies))/iu.test(text),
    ids.somanas,
    language,
    'SOMANAS_TYPE_UNIT_NOT_VISIBLE',
  )
}

const ratch = documents.get(ids.ratch)
const ratchCanonical = new Map(ratch.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
const ratchCandidateById = candidates.get(ids.ratch)
const expectedRelations = new Map([
  ['ratch-cand-station', { relation: 'controlled_spillover', contained: false, distanceToBoundaryM: 60.5 }],
  ['ratch-cand-intersection', { relation: 'edge', contained: true }],
  ['ratch-cand-major', { relation: 'inside_core', contained: true }],
  ['ratch-cand-elephant', { relation: 'inside_core', contained: true }],
  ['ratch-cand-scb', { relation: 'inside_core', contained: true }],
])
for (const [candidateId, expected] of expectedRelations) {
  const candidate = ratchCandidateById.get(candidateId)
  expect(Boolean(candidate), ids.ratch, null, 'RATCH_SELECTED_CANDIDATE_MISSING', candidateId)
  expect(candidate?.selectedAnchor === true, ids.ratch, null, 'RATCH_CANDIDATE_NOT_SELECTED', candidateId)
  expect(candidate?.boundary?.relation === expected.relation, ids.ratch, null, 'RATCH_BOUNDARY_RELATION', { candidateId, actual: candidate?.boundary?.relation, expected: expected.relation })
  expect(candidate?.boundary?.contained === expected.contained, ids.ratch, null, 'RATCH_BOUNDARY_CONTAINMENT', { candidateId, actual: candidate?.boundary?.contained, expected: expected.contained })
  if ('distanceToBoundaryM' in expected) {
    expect(candidate?.boundary?.distanceToBoundaryM === expected.distanceToBoundaryM, ids.ratch, null, 'RATCH_SPILLOVER_DISTANCE', { actual: candidate?.boundary?.distanceToBoundaryM, expected: expected.distanceToBoundaryM })
  }
}

const elephantClaim = claims.get(ids.ratch).get('ratch-claim-elephant')
expect(elephantClaim?.claimCap === 'database specifications and broad use only', ids.ratch, null, 'RATCH_ELEPHANT_CLAIM_CAP_CHANGED', elephantClaim?.claimCap)
const bannedElephantShape = /รูปช้าง|รูปทรง|รูปร่าง|มวลอาคาร|elephant[- ](?:form|shape|shaped)|\bshape\b|\bsilhouette\b/iu
const btsOpeningClaim = claims.get(ids.ratch).get('ratch-claim-bts-open')
const tunnelOpeningClaim = claims.get(ids.ratch).get('ratch-claim-tunnel')
expect(btsOpeningClaim?.claimCap === 'opening date and grouped extension only', ids.ratch, null, 'RATCH_BTS_OPENING_CAP_CHANGED', btsOpeningClaim?.claimCap)
expect(tunnelOpeningClaim?.claimCap === 'configuration/date at opening; no current traffic or safety', ids.ratch, null, 'RATCH_TUNNEL_OPENING_CAP_CHANGED', tunnelOpeningClaim?.claimCap)
const bannedSpatialAssertion = /เมืองสามระดับ|สามระดับการเคลื่อนที่|ทางแยกที่เมืองซ้อนกันสามชั้น|รางยกระดับ|รถไฟฟ้าอยู่เหนือถนน|รางอยู่เหนือศีรษะ|เหนือทางแยก|three (?:movement )?levels|elevated rail|above(?: the)? (?:road|intersection)|city[- ]section|movement layers/iu

for (const language of ['th', 'en']) {
  const story = outputDocumentToStory({ document: ratch, entry: entryFor(ratch), language })
  const mapNote = story.routeGuide.options.find((row) => row.id === 'map-note')?.note || ''
  expect(/60\.5/u.test(mapNote), ids.ratch, language, 'RATCH_MAP_SPILLOVER_DISTANCE_NOT_VISIBLE')
  expect(
    language === 'th'
      ? /สถานีรัชโยธิน.*นอกเส้น 60\.5 เมตร/su.test(mapNote) && /แยกรัชโยธิน.*ชิดขอบ.*นับเป็นด้านใน/su.test(mapNote) && /อยู่ด้านใน/u.test(mapNote)
      : /Ratchayothin station.*controlled arrival spillover exactly 60\.5 metres outside/siu.test(mapNote) && /intersection.*edge point counted inside/iu.test(mapNote) && /are inside/iu.test(mapNote),
    ids.ratch,
    language,
    'RATCH_MAP_RELATIONS_NOT_EXPLICIT',
  )
  expect(!/จุดหลักอยู่ในขอบเขต|all (?:main )?(?:points|stops|anchors).*(?:inside|within)/iu.test(mapNote), ids.ratch, language, 'RATCH_FALSE_ALL_INSIDE')

  const intersection = story.trip.steps[language].find((row) => row.id === 'ratch-cand-intersection')
  checkBoundSurface({ document: ratch, canonical: ratchCanonical, localeId: ids.ratch, language, code: 'RATCH_INTERSECTION_STOP', row: intersection, expectedClaims: ['ratch-claim-tunnel', 'ratch-claim-maintenance'] })
  expect(/อุโมงค์|tunnel/iu.test(intersection?.text || ''), ids.ratch, language, 'RATCH_INTERSECTION_TUNNEL_MISSING')
  expect(!/ราง|รถไฟ|\brail\b|\btrain\b/iu.test(intersection?.text || ''), ids.ratch, language, 'RATCH_INTERSECTION_RAIL_ADDED')

  const chronologyIdentity = story.facets.find((row) => sameSet(row.claimIds, ['ratch-claim-bts-open', 'ratch-claim-tunnel']))
  const chronologyNoticing = story.noticing.find((row) => row.id === 'ratchayothin-noticing-2')
  checkBoundSurface({ document: ratch, canonical: ratchCanonical, localeId: ids.ratch, language, code: 'RATCH_CHRONOLOGY_IDENTITY', row: chronologyIdentity, expectedClaims: ['ratch-claim-bts-open', 'ratch-claim-tunnel'] })
  checkBoundSurface({ document: ratch, canonical: ratchCanonical, localeId: ids.ratch, language, code: 'RATCH_CHRONOLOGY_NOTICING', row: chronologyNoticing, expectedClaims: ['ratch-claim-bts-open', 'ratch-claim-tunnel'] })
  const exactReaderProjection = JSON.stringify({
    identity: chronologyIdentity,
    noticing: story.noticing,
    heading: story.opening.heading,
    paragraphs: story.opening.paragraphs[language],
    chapters: story.chapters,
    routeTitle: story.routeGuide.title,
    aftertaste: story.aftertaste,
  })
  expect(!bannedSpatialAssertion.test(exactReaderProjection), ids.ratch, language, 'RATCH_SPATIAL_ASSERTION_OVER_CHRONOLOGY_CAP')
  if (language === 'th') {
    const chronologyText = `${chronologyIdentity?.body || ''}\n${chronologyNoticing?.title || ''}\n${chronologyNoticing?.detail || ''}`
    expect(/2561.*2562/su.test(chronologyText), ids.ratch, language, 'RATCH_CHRONOLOGY_DATES_NOT_VISIBLE')
    expect(/อุโมงค์สี่ช่องจราจร/u.test(chronologyText), ids.ratch, language, 'RATCH_TUNNEL_CONFIGURATION_NOT_VISIBLE')
  } else {
    const chronologyText = `${chronologyIdentity?.body || ''}\n${chronologyNoticing?.detail || ''}`
    expect(/Ratchayothin \(รัชโยธิน\)/u.test(chronologyIdentity?.body || ''), ids.ratch, language, 'RATCH_EN_THAI_ORIGINAL_MISSING')
    expect(/four-lane tunnel.*2018.*station.*2019/isu.test(chronologyText), ids.ratch, language, 'RATCH_EN_CHRONOLOGY_NOT_VISIBLE')
  }

  const elephantRows = [
    story.noticing.find((row) => row.id === 'ratchayothin-noticing-4'),
    story.trip.steps[language].find((row) => row.id === 'ratch-cand-elephant'),
    story.chapters.find((row) => row.claimIds?.includes('ratch-claim-elephant')),
    story.opening.paragraphs[language].find((row) => row.claimIds?.includes('ratch-claim-elephant')),
    story.faqs.find((row) => row.claimIds?.includes('ratch-claim-elephant')),
  ]
  for (const [index, row] of elephantRows.entries()) {
    checkBoundSurface({ document: ratch, canonical: ratchCanonical, localeId: ids.ratch, language, code: `RATCH_ELEPHANT_SURFACE_${index}`, row })
    const text = [row?.text, row?.title, row?.detail, row?.body, row?.question, row?.answer, row?.kicker].filter(Boolean).join('\n')
    expect(!bannedElephantShape.test(text), ids.ratch, language, 'RATCH_ELEPHANT_SHAPE_OVER_CAP', { index, text })
    expect(!(row?.sourceIds || []).includes('ratch-src-commons'), ids.ratch, language, 'RATCH_WITHHELD_MEDIA_SOURCE_PUBLIC', { index })
  }
}

const ratchPrewriting = prewritings.get(ids.ratch)
const prewritingSurfaces = JSON.stringify({
  placeTruth: ratchPrewriting?.placeTruth,
  readerContract: ratchPrewriting?.readerContract,
  routeSpine: ratchPrewriting?.routeSpine,
  smallTrueThings: ratchPrewriting?.smallTrueThings,
  nonTransferableSentences: ratchPrewriting?.nonTransferableSentences,
  storySpines: ratchPrewriting?.storySpines,
  hookTrials: ratchPrewriting?.hookTrials,
})
expect(!bannedSpatialAssertion.test(prewritingSurfaces), ids.ratch, 'th', 'RATCH_PREWRITING_SPATIAL_ASSERTION_OVER_CAP')
const tunnelSmallTruth = ratchPrewriting?.smallTrueThings?.[1]
expect(tunnelSmallTruth?.claimId === 'ratch-claim-tunnel', ids.ratch, 'th', 'RATCH_SMALL_TRUTH_TUNNEL_BINDING', tunnelSmallTruth)
expect(/สี่ช่องจราจร.*5 พฤศจิกายน 2561/u.test(tunnelSmallTruth?.text || ''), ids.ratch, 'th', 'RATCH_SMALL_TRUTH_EXCEEDS_TUNNEL_CAP', tunnelSmallTruth?.text)
const tunnelHook = ratchPrewriting?.hookTrials?.find((row) => row.hookId === 'ratch-hook-2')
expect(tunnelHook?.status === 'publishable_alternate', ids.ratch, 'th', 'RATCH_HOOK_STATUS', tunnelHook?.status)
expect(sameSet(tunnelHook?.supportingClaimIds, ['ratch-claim-tunnel']), ids.ratch, 'th', 'RATCH_HOOK_TUNNEL_BINDING', tunnelHook?.supportingClaimIds)
expect(tunnelHook?.text === tunnelSmallTruth?.text, ids.ratch, 'th', 'RATCH_HOOK_SMALL_TRUTH_PARITY')
const selectedSpine = ratchPrewriting?.storySpines?.find((row) => row.status === 'selected')
expect(sameSet(selectedSpine?.supportingClaimIds, ['ratch-claim-bts-open', 'ratch-claim-tunnel']), ids.ratch, 'th', 'RATCH_SELECTED_SPINE_CLAIM_CAP', selectedSpine?.supportingClaimIds)
const fieldOnlySpatialCandidate = ratchCandidateById.get('ratch-cand-rail-view')
expect(fieldOnlySpatialCandidate?.publishable === false, ids.ratch, null, 'RATCH_SPATIAL_FIELD_LEAD_PUBLISHABLE')
expect(fieldOnlySpatialCandidate?.evidenceStatus === 'supported', ids.ratch, null, 'RATCH_SPATIAL_FIELD_LEAD_STATUS', fieldOnlySpatialCandidate?.evidenceStatus)
expect(fieldOnlySpatialCandidate?.selectedAnchor === false, ids.ratch, null, 'RATCH_SPATIAL_FIELD_LEAD_SELECTED')
expect(
  !bannedSpatialAssertion.test([fieldOnlySpatialCandidate?.name, fieldOnlySpatialCandidate?.storyUse, fieldOnlySpatialCandidate?.visitorUse].filter(Boolean).join('\n')),
  ids.ratch,
  null,
  'RATCH_SPATIAL_FIELD_LEAD_ASSERTION',
)

const severityCounts = { P0: 0, P1: issues.length, P2: 0 }
const report = {
  schemaVersion: 'citywiki-wave-c2-semantic-spatial-audit-v3',
  releaseRoot,
  reviewedLocaleIds: Object.values(ids),
  checks: {
    somanasMuralUnit: 'ten categories/subjects, never ten images',
    c2MapScopeCitationContract: 'Somanas keeps the exact cited map-scope fact on a noticing surface while its route is withheld; Kasetsart and Ratchayothin keep citation-bearing route options. All three retain TH/EN claim/source parity, a live public boundary GeoJSON and live original point/operator sources.',
    ratchStationRelation: 'controlled spillover 60.5 m outside; edge/inside relations explicit',
    ratchIntersectionCap: 'tunnel-only route observation with canonical citations',
    ratchChronologyCap: 'identity, noticing, selected spine, small true thing and hook remain within opening chronology and tunnel configuration/date caps',
    ratchElephantCap: 'building identity/specifications/broad-use wording only; media remains withheld',
  },
  severityCounts,
  passed: issues.length === 0,
  issues,
}
await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
process.stdout.write(`${JSON.stringify({ outputFile, severityCounts, passed: report.passed })}\n`)
if (!report.passed) process.exitCode = 1
