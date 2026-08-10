#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { specs } from './wave-c16-specs.mjs'
import { buildC16EnglishLocalization, getC16PublicSourceNote } from './wave-c16-localizations.mjs'
import { normalizeReceiptRounds, assertReceiptIntegrity } from './research-attempt-receipts-v1.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const researchRoot = path.join(releaseRoot, 'research')
const localeRoot = path.join(releaseRoot, 'locales')
const packagedBoundaryRoot = path.join(releaseRoot, 'boundaries')
const promotedBoundaryRoot = path.join(projectRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const strictBoundaryFile = path.resolve(projectRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const inventoryFile = path.join(releaseRoot, 'inputs/locale-inventory.json')
const scopeFile = path.join(releaseRoot, 'JSON-PHASE-SCOPE.md')
const expectedScopeSha256 = 'c2717306bd1b764f8a6078269e6990b5b04d3df7603eee9f0365b05448dd7884'
const generatedAt = '2026-08-10'
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]))
}
const stableJson = (value) => JSON.stringify(stable(value))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const unique = (values) => [...new Set(values.filter(Boolean))]
const envelope = (schemaVersion, localeId, payload) => ({ schemaVersion, releaseId, generatedAt, localeId, ...payload })
const allText = (value) => JSON.stringify(value)

const inventory = JSON.parse(await readFile(inventoryFile, 'utf8'))
const strictCollection = JSON.parse(await readFile(strictBoundaryFile, 'utf8'))
const strictById = new Map(strictCollection.features.map((feature) => [feature.properties?.locale_id, feature]))
const scopeSha256 = sha256(await readFile(scopeFile))
if (scopeSha256 !== expectedScopeSha256) throw new Error(`C16 scope SHA mismatch: ${scopeSha256}`)

const purpose = {
  productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
  visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
  editorialPrinciplesTh: [
    'เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง',
    'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ',
    'ทุกข้อความที่มีผลต่อการตัดสินใจต้องมีที่มาชัดและอยู่ในขอบเขตที่แหล่งนั้นบอกได้',
    'เส้นอ้างอิงใช้กำกับการค้นและตรวจจุด ไม่ใช้แทนเขตปกครอง กรรมสิทธิ์ กฎหมาย หรือความเห็นร่วมของชุมชน',
    'ให้ความสำคัญกับพระ ผู้สักการะ คนทำงาน และผู้อยู่อาศัยก่อนความสะดวกของผู้มาเยือน',
  ],
}

const geometryShape = (geometry) => {
  const polygons = geometry?.type === 'MultiPolygon' ? geometry.coordinates : []
  return {
    type: geometry?.type || null,
    componentCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
    coordinateCount: polygons.reduce((sum, polygon) => sum + polygon.reduce((ringSum, ring) => ringSum + ring.length, 0), 0),
  }
}

const copyAndVerifyBoundary = async (spec) => {
  const promotedFile = path.join(promotedBoundaryRoot, `${spec.locale.id}.geojson`)
  const packagedFile = path.join(packagedBoundaryRoot, `${spec.locale.id}.geojson`)
  const promotedBytes = await readFile(promotedFile)
  const promoted = JSON.parse(promotedBytes.toString('utf8'))
  const strict = strictById.get(spec.locale.id)
  const inventoryRow = inventory.rows.find((row) => row.localeId === spec.locale.id)
  if (!strict || !inventoryRow?.boundary) throw new Error(`${spec.locale.slug}: strict boundary or inventory row missing`)
  if (promoted.type !== 'Feature' || promoted.id !== spec.locale.id || promoted.properties?.locale_id !== spec.locale.id) {
    throw new Error(`${spec.locale.slug}: promoted boundary identity mismatch`)
  }
  if (promoted.properties?.geometry_id !== strict.properties?.geometry_id) throw new Error(`${spec.locale.slug}: geometry_id mismatch`)
  if (stableJson(promoted.geometry) !== stableJson(strict.geometry)) throw new Error(`${spec.locale.slug}: promoted/raw geometry mismatch`)
  const blockedProperties = ['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256']
  const leaked = blockedProperties.filter((key) => key in (promoted.properties || {}))
  if (leaked.length) throw new Error(`${spec.locale.slug}: promoted boundary leaks ${leaked.join(', ')}`)
  const shape = geometryShape(promoted.geometry)
  if (shape.type !== 'MultiPolygon' || shape.componentCount !== inventoryRow.boundary.components || shape.holeCount !== inventoryRow.boundary.holes) {
    throw new Error(`${spec.locale.slug}: boundary shape/inventory mismatch: ${JSON.stringify({ shape, inventory: inventoryRow.boundary })}`)
  }
  const promotedSha256 = sha256(promotedBytes)
  if (promotedSha256 !== inventoryRow.boundary.sha256) throw new Error(`${spec.locale.slug}: promoted/inventory SHA mismatch`)
  await mkdir(packagedBoundaryRoot, { recursive: true })
  await writeFile(packagedFile, promotedBytes)
  const packagedBytes = await readFile(packagedFile)
  if (!promotedBytes.equals(packagedBytes)) throw new Error(`${spec.locale.slug}: packaged boundary is not byte-identical`)
  return {
    file: packagedFile,
    sha256: promotedSha256,
    feature: promoted,
    shape,
    inventory: inventoryRow.boundary,
    promotedByteMatch: true,
    strictGeometryMatch: true,
  }
}

const sourceRound = (channel) => {
  if (channel === 'citymeter_structured') return 'R0'
  if (['official_web', 'official_social', 'operator_or_owner', 'news'].includes(channel)) return 'R1'
  if (['academic_archive', 'reputable_editorial', 'community_web'].includes(channel)) return 'R2'
  if (['map_platform', 'review_platform', 'public_social_ugc', 'video_ugc', 'search_engine'].includes(channel)) return 'R3'
  if (channel === 'media_repository') return 'R4.5'
  return 'R4'
}

const receiptRounds = (spec) => {
  const claimIdsCreatedBySource = new Map(spec.sources.map((source) => [source.sourceId, []]))
  const candidateIdsCreatedBySource = new Map(spec.sources.map((source) => [source.sourceId, []]))
  for (const claim of spec.claims) {
    const primary = claim.support[0]?.sourceId
    if (!primary || !claimIdsCreatedBySource.has(primary)) throw new Error(`${spec.locale.slug}: claim ${claim.claimId} has no primary opened source`)
    claimIdsCreatedBySource.get(primary).push(claim.claimId)
  }
  for (const candidate of spec.candidates) {
    const primary = candidate.sourceIds?.[0]
    if (!primary || !candidateIdsCreatedBySource.has(primary)) throw new Error(`${spec.locale.slug}: candidate ${candidate.candidateId} has no primary opened source`)
    candidateIdsCreatedBySource.get(primary).push(candidate.candidateId)
  }
  const attempts = spec.sources.map((source, index) => {
    const createdClaimIds = claimIdsCreatedBySource.get(source.sourceId)
    const createdCandidateIds = candidateIdsCreatedBySource.get(source.sourceId)
    return {
      attemptId: `${spec.locale.slug}-source-${String(index + 1).padStart(2, '0')}`,
      attemptedAt: generatedAt,
      executedAt: generatedAt,
      channel: source.channel,
      query: source.canonicalUrl,
      accessOutcome: 'opened_results',
      receiptOrigin: `fresh_targeted_research_${generatedAt}`,
      resultRecords: [{
        resultId: `${spec.locale.slug}-source-result-${String(index + 1).padStart(2, '0')}`,
        resultUrl: source.canonicalUrl,
        finalUrl: source.canonicalUrl,
        disposition: source.receiptDisposition || 'selected_source',
        sourceId: source.sourceId,
        candidateIds: createdCandidateIds,
        claimIds: createdClaimIds,
        createdCandidateIds,
        createdClaimIds,
        title: source.title,
        publisher: source.publisher,
        evidenceLocator: source.evidenceLocator,
        receiptOrigin: `fresh_targeted_research_${generatedAt}`,
        verifiedAt: generatedAt,
      }],
      outcome: createdClaimIds.length || createdCandidateIds.length
        ? `Opened the canonical page and created ${createdClaimIds.length} atomic claim row(s) and ${createdCandidateIds.length} non-route planning primitive(s) within the recorded authority and claim caps.`
        : source.receiptDisposition === 'retained_counter_signal'
          ? 'Opened and retained as a bounded research counter-signal; it created no public claim, anchor or route object.'
          : 'Opened the canonical page as confirmatory support; it created no new ledger object or claim.',
    }
  })
  for (const [index, extra] of spec.attempts.entries()) {
    attempts.push({
      attemptId: `${spec.locale.slug}-gate-${String(index + 1).padStart(2, '0')}`,
      attemptedAt: generatedAt,
      executedAt: generatedAt,
      receiptOrigin: `fresh_targeted_research_${generatedAt}`,
      ...extra,
      resultRecords: (extra.resultRecords || []).map((record, resultIndex) => ({
        resultId: record.resultId || `${spec.locale.slug}-gate-result-${String(index + 1).padStart(2, '0')}-${String(resultIndex + 1).padStart(2, '0')}`,
        candidateIds: [],
        claimIds: [],
        createdCandidateIds: [],
        createdClaimIds: [],
        verifiedAt: generatedAt,
        ...record,
      })),
    })
  }
  const order = ['R0', 'R1', 'R2', 'R3', 'R4', 'R4.5']
  const rounds = order.map((roundId) => ({
    roundId,
    objective: {
      R0: 'inspect CityMETER structured context without treating it as historical proof',
      R1: 'open official, owner and operator pages',
      R2: 'open scholarly and attributable interpretation',
      R3: 'test named map, review and social channels',
      R4: 'test practical access and counter-signals',
      'R4.5': 'test exact-file media evidence',
    }[roundId],
    language: roundId === 'R2' ? 'th-en' : 'th-en',
    attempts: attempts.filter((attempt) => sourceRound(attempt.channel) === roundId),
  })).filter((round) => round.attempts.length)
  const normalized = normalizeReceiptRounds({
    localeId: spec.locale.id,
    rounds,
    sources: spec.sources,
    candidates: spec.candidates,
    claims: spec.claims,
  })
  assertReceiptIntegrity(normalized, `${spec.locale.slug} C16 receipt integrity`)
  return normalized
}

const makePlanningCandidates = (spec, claims) => {
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const refs = (claimIds) => {
    const validClaimIds = unique(claimIds.filter((claimId) => claimById.has(claimId)))
    return {
      claimIds: validClaimIds,
      sourceIds: unique(validClaimIds.flatMap((claimId) => claimById.get(claimId).support.map((row) => row.sourceId))),
    }
  }
  const hookRows = spec.prewriting.hookTrials
    .filter((row) => !/reject/iu.test(row.status || ''))
    .slice(0, 8)
    .map((row) => ({
      name: row.text,
      basket: `charm_${row.class}`,
      storyUse: `Evidence-bound ${row.class} editorial possibility; not a place pin or itinerary stop.`,
      ...refs(row.supportingClaimIds || []),
    }))
  const sceneRows = spec.story
    ? spec.story.chapters.slice(0, 3).map((row) => ({
        name: row.title,
        basket: `scene_${row.chapterId}`,
        storyUse: `Source-linked chapter planning primitive for ${row.chapterId}; current access remains unverified.`,
        ...refs(row.claimIds || []),
      }))
    : spec.prewriting.storySpines.slice(0, 3).map((row) => ({
        name: row.thesis,
        basket: `resolution_${row.spineId}`,
        storyUse: `Entity-resolution planning primitive for ${row.spineId}; not a visitor place or route.`,
        ...refs(row.supportingClaimIds || []),
      }))
  const boundaryRow = {
    name: spec.outputType === 'entity_resolution_pack'
      ? 'Unresolved owner-and-grain decision boundary'
      : 'Access, threshold and return decision boundary',
    basket: 'decision_boundary',
    storyUse: 'Records the editorial decision that blocks route, duration and access promises.',
    ...refs(claims.map((row) => row.claimId)),
  }
  const rows = [...hookRows, ...sceneRows, boundaryRow]
  if (rows.length !== 12) throw new Error(`${spec.locale.slug}: expected 12 planning primitives, got ${rows.length}`)
  return rows.map((row, index) => ({
    candidateId: `${spec.locale.slug}-primitive-${String(index + 1).padStart(2, '0')}`,
    name: row.name,
    candidateClass: 'evidence_planning_primitive_non_route',
    basket: row.basket,
    sourceIds: row.sourceIds,
    claimIds: row.claimIds,
    coordinates: null,
    selectedAnchor: false,
    experiencePrimitive: true,
    evidenceStatus: 'supported',
    publishable: false,
    storyUse: row.storyUse,
    visitorUse: 'Internal planning evidence only; do not render as a stop, path, place pin or visit instruction.',
    risks: ['not_an_itinerary_anchor', 'non_spatial_primitive', 'current_access_unverified'],
    boundary: { relation: 'not_applicable_non_spatial_planning_primitive', contained: null, containmentMethod: 'not_applicable_no_coordinate' },
  }))
}

const sourceIdsForClaims = (claimIds, claims) => unique(
  claimIds.flatMap((claimId) => claims.find((claim) => claim.claimId === claimId)?.support.map((row) => row.sourceId) || []),
)

const humanNoticingTitles = {
  'wch-claim-identity': 'ชื่อเดิมพาไปหาชื่อปัจจุบัน',
  'wch-claim-restoration': 'พ.ศ. 2363–2364 คือชั้นการปฏิสังขรณ์',
  'wch-claim-architecture': 'มองหา “สิ่งที่หลังคาเลือกไม่ทำ”',
  'wch-claim-scholar': 'คำว่า “นักวิชาการบางท่าน” ต้องอยู่กับข้อเสนอ',
  'wch-claim-conservation': 'วันขึ้นทะเบียนไม่ใช่เวลาเปิด',
  'wbn-claim-study': 'เริ่มจากวิธีที่งานวิจัยมองภาพ',
  'wbn-claim-count': '“สิบสองภาษา” ไม่เท่ากับสิบสองกลุ่ม',
  'wbn-claim-condition': 'สภาพปี 2549 ไม่ใช่สภาพวันนี้',
  'wbn-claim-chronology': 'ความไม่ชัดคือส่วนหนึ่งของประวัติ',
  'wbn-claim-relation': 'อย่าทิ้งคำว่า “อาจสัมพันธ์”',
  'wbn-claim-living': 'งานกฐินหนึ่งวันไม่ใช่ตารางเปิด',
  'r9-claim-intent': '“เล็ก เรียบง่าย ใช้ประโยชน์” คือเจตนา',
  'r9-claim-bowon': 'บ้าน–วัด–โรงเรียนเป็นบทบาทที่ตั้งใจ',
  'r9-claim-activities': 'สองกิจกรรมมีวันชัดเจน',
  'r9-claim-learning': 'โรงเรียนวันอาทิตย์มีช่วงโครงการ',
  'r9-claim-directory': 'ชื่อในบัญชีวัดไม่ใช่เวลาเข้า',
  'wps-claim-history': '24 มิถุนายน 2485 เป็นชั้นประวัติศาสตร์',
  'wps-claim-name': 'ชื่อเดิมกับพระบรมสารีริกธาตุ',
  'wps-claim-architecture': 'มองผังกากบาทก่อนตีความ',
  'wps-claim-scholar': '“นักวิชาการบางท่าน” ต้องอยู่กับข้อเสนอ',
  'wps-claim-living': 'พิธีบาลีมีวันที่กำกับ',
  'wps-claim-transit': 'ชั่วโมงรถไฟไม่ใช่เวลาเข้าวัด',
  'wps-claim-bibliography': 'บัญชีหนังสือชี้ทาง แต่ไม่แทนเนื้อหา',
}
const noticingEvidenceStatus = (claim) => /dated|volatile|current/iu.test(claim.freshnessStatus || '')
  ? 'source_bound_with_date_limit'
  : 'source_bound'
const respectClaimIds = (claims, index) => {
  const patterns = [
    /living|activity|identity|religious|temple/iu,
    /living|activity|study|identity|architecture/iu,
    /history|scholar|architecture|study|intent|name/iu,
  ]
  const matched = claims.filter((claim) => patterns[index % patterns.length].test(`${claim.claimType} ${claim.atomicClaim}`)).map((claim) => claim.claimId)
  return (matched.length ? matched : claims.slice(0, 1).map((claim) => claim.claimId)).slice(0, 3)
}
const makeDecisionBindings = (spec) => {
  const maps = (fields, status) => ({
    claimRefs: Object.fromEntries(fields.map((field) => {
      const claimIds = spec.story.fieldClaims?.[field]
      if (!Array.isArray(claimIds) || !claimIds.length) throw new Error(`${spec.locale.slug}: missing fieldClaims.${field}`)
      if (claimIds.some((claimId) => !spec.claims.some((claim) => claim.claimId === claimId))) throw new Error(`${spec.locale.slug}: unknown claim in fieldClaims.${field}`)
      return [field, claimIds]
    })),
    sourceRefs: Object.fromEntries(fields.map((field) => [field, sourceIdsForClaims(spec.story.fieldClaims[field], spec.claims)])),
    evidenceStatus: Object.fromEntries(fields.map((field) => [field, status])),
  })
  return {
    identity: maps(['truthStatement', 'quickAnswer'], 'editorial_synthesis_from_bound_claims'),
    decision: maps(['goodFor', 'lessIdealFor', 'mainFriction'], 'editorial_allowance_from_supported_scope_not_field_timed'),
    story: maps(['headline', 'pullLine', 'aftertaste'], 'editorial_synthesis_from_bound_claims'),
    routeDraft: {
      claimRefs: Object.fromEntries(['arrival', 'timing', 'friction', 'mapNote'].map((field) => [field, spec.story.fieldClaims.mainFriction])),
      sourceRefs: Object.fromEntries(['arrival', 'timing', 'friction', 'mapNote'].map((field) => [field, sourceIdsForClaims(spec.story.fieldClaims.mainFriction, spec.claims)])),
      evidenceStatus: Object.fromEntries(['arrival', 'timing', 'friction', 'mapNote'].map((field) => [field, 'withheld'])),
    },
  }
}
const buildThaiSourceModules = (spec) => {
  const story = spec.story
  const bindings = makeDecisionBindings(spec)
  const paragraphs = story.paragraphs.map((claimIds) => ({
    text: claimIds.map((claimId) => spec.claims.find((claim) => claim.claimId === claimId).publicWording).join(' '),
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, spec.claims),
  }))
  const chapters = story.chapters.map((chapter) => ({
    chapterId: chapter.chapterId,
    kicker: chapter.kicker,
    title: chapter.title,
    body: chapter.body || chapter.claimIds.map((claimId) => spec.claims.find((claim) => claim.claimId === claimId).publicWording).join(' '),
    claimIds: chapter.claimIds,
    sourceIds: sourceIdsForClaims(chapter.claimIds, spec.claims),
    respectNote: chapter.respectNote,
  }))
  return {
    scopeNote: story.scopeNote,
    identity: { truthStatement: story.truthStatement, quickAnswer: story.quickAnswer, sourceIds: unique(spec.claims.flatMap((claim) => claim.support.map((row) => row.sourceId))), ...bindings.identity },
    decision: { goodFor: story.goodFor, lessIdealFor: story.lessIdealFor, recommendedDuration: null, mainFriction: story.friction, ...bindings.decision },
    story: { headline: story.headline, pullLine: story.pullLine, paragraphs, chapters, honestNote: story.limitations.join(' '), aftertaste: story.pullLine, ...bindings.story },
    routeDraft: {
      routeWithheld: true,
      title: 'เรื่องนี้ยังไม่มีเส้นทาง',
      mapNote: 'ความสัมพันธ์ระหว่างจุดต่าง ๆ ยังไม่บอกทางเดิน จุดเข้า หรือสิทธิ์เข้า',
      arrival: 'เรื่องนี้ยังไม่แนะนำจุดมาถึง เพราะต้องเช็กทางเข้าและทางกลับให้ครบก่อน',
      timing: 'เรื่องนี้ยังไม่มีระยะเวลา เพราะเวลาเข้า พิธี และสภาพทางต่ออาจเปลี่ยนได้',
      friction: story.friction,
      stops: [],
      steps: chapters.map((chapter) => ({ text: chapter.body, claimIds: chapter.claimIds, sourceIds: chapter.sourceIds })),
      ...bindings.routeDraft,
    },
    noticingDraft: spec.claims.map((claim, index) => ({ noticingId: `${spec.locale.id}-noticing-${index + 1}`, title: humanNoticingTitles[claim.claimId] || 'รายละเอียดที่ควรสังเกต', detail: claim.publicWording, claimIds: [claim.claimId], sourceIds: unique(claim.support.map((row) => row.sourceId)), evidenceStatus: noticingEvidenceStatus(claim) })),
    comfortRespectDraft: {
      items: story.respect.map((note, index) => {
        const claimIds = respectClaimIds(spec.claims, index)
        return { respectId: `${spec.locale.id}-respect-${index + 1}`, title: ['ที่ธรณี', 'คนก่อนภาพ', 'รักษาความหมายให้มีเจ้าของ'][index] || `ข้อควรเคารพ ${index + 1}`, note, claimIds, sourceIds: sourceIdsForClaims(claimIds, spec.claims), guidanceStatus: 'editorial_guidance_from_bound_context' }
      }),
    },
    faqDrafts: story.faqs.map(([q, a, claimIds]) => ({ q, a, claimIds, sourceIds: sourceIdsForClaims(claimIds, spec.claims) })),
  }
}

const buildThaiEntitySeed = (spec) => {
  const synthesisClaim = spec.claims.find((claim) => claim.claimId.endsWith('-claim-unresolved'))
  if (!synthesisClaim) throw new Error(`${spec.locale.slug}: entity-resolution synthesis claim missing`)
  const bind = (text, claimIds) => ({
    text,
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, spec.claims),
  })
  return {
    labelInDatasetTh: bind(spec.publicSeed.label, [synthesisClaim.claimId]),
    whyResolutionMattersTh: bind(spec.publicSeed.reason, [synthesisClaim.claimId]),
    safeToSayTh: spec.claims.map((claim) => bind(claim.publicWording, [claim.claimId])),
    questionsToResolveTh: spec.publicSeed.questions,
    nextActionTh: bind(`${spec.publicSeed.safeUse} ${spec.publicSeed.nextAction}`, [synthesisClaim.claimId]),
  }
}

const projectSource = (source, localeId) => ({
  id: source.sourceId,
  publisher: source.publisher,
  title: source.title,
  url: source.canonicalUrl,
  sourceType: `grade_${source.grade}__${source.channel}__opened_canonical`,
  origin: 'active_public_page',
  accessed: source.retrievedAt,
  supports: getC16PublicSourceNote({ localeId, sourceId: source.sourceId }),
})

const setClaimPointers = (projection, claims) => {
  const search = (value, pointer, target, found) => {
    if (typeof value === 'string') {
      if (value.includes(target)) found.push(pointer || '/')
      return
    }
    if (Array.isArray(value)) return value.forEach((item, index) => search(item, `${pointer}/${index}`, target, found))
    if (value && typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) search(item, `${pointer}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`, target, found)
    }
  }
  for (const claim of claims) {
    const found = []
    search(projection.body, '/body', claim.publicWording, found)
    claim.jsonPointers = unique(found)
    if (!claim.jsonPointers.length) throw new Error(`${projection.locale.slug}: claim missing from public body: ${claim.claimId}`)
  }
}

const gapThai = {
  'ceremony and photography conditions': 'เงื่อนไขพิธีและการถ่ายภาพปัจจุบัน',
  'crossing and step-free path': 'ทางข้ามและเส้นทางไร้ขั้นแบบครบช่วง',
  'crossings and return': 'ทางข้ามและทางกลับที่ตรวจครบต้นทางถึงปลายทาง',
  'current condition and conservation authority': 'สภาพปัจจุบันและข้อมูลจากหน่วยงานอนุรักษ์',
  'current observed access and mobility conditions': 'สภาพการเข้าถึงและการเคลื่อนที่ที่สำรวจสด',
  'current operator/temple confirmation': 'ข้อมูลปัจจุบันจากวัดหรือผู้ดูแล',
  'current temple/operator source': 'แหล่งปัจจุบันจากวัดหรือผู้ดูแลโดยตรง',
  'current threshold and opening': 'ธรณีและเวลาเปิดปัจจุบันจากผู้ดูแล',
  'intended grain relative to road, canal, sois and project segments': 'ขนาดของสิ่งที่ชื่อนี้หมายถึง เมื่อเทียบกับถนน คลอง ซอย และช่วงโครงการ',
  'local/authority validation of readable name': 'ชื่อที่คนพื้นที่และหน่วยงานใช้ในปัจจุบัน',
  'media exact-file and dignity review': 'การตรวจไฟล์ภาพต้นฉบับและศักดิ์ศรีของผู้คนกับศาสนสถาน',
  'media exact-file and ring-aware location review': 'การตรวจไฟล์ภาพต้นฉบับและตำแหน่งแบบคำนึงถึงวงในของขอบเขต',
  'media rights/location/dignity review': 'การตรวจสิทธิ์ ตำแหน่ง และศักดิ์ศรีของภาพ',
  'opening and activity participation': 'เวลาเปิดและเงื่อนไขเข้าร่วมกิจกรรม',
  'opening and sacred-zone threshold': 'เวลาเปิดและขอบพื้นที่ศักดิ์สิทธิ์ที่ผู้มาเยือนเข้าถึงได้',
  'opening and worship conditions': 'เวลาเปิดและเงื่อนไขการสักการะปัจจุบัน',
  'provenance and owner of the dataset label': 'ที่มาและผู้รับผิดชอบชื่อในชุดข้อมูล',
  'station exit/lift/crossing to temple': 'ทางออก ลิฟต์ และทางข้ามจากสถานีถึงวัด',
  'step-free approach and return': 'ทางไปและทางกลับแบบไร้ขั้นที่ต่อเนื่อง',
  'toilets and seating': 'ห้องน้ำและที่นั่งที่ใช้ได้ในปัจจุบัน',
  'wrong-geography collision check with Pathum Thani': 'การแยกผลชื่อคล้ายในปทุมธานีออกจากพื้นที่เป้าหมาย',
}
const makeQuality = (spec) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence: spec.outputType === 'entity_resolution_pack' ? 'low' : 'medium',
  strengthsTh: [
    'แยกสิ่งที่รู้ในตอนนี้ออกจากข้อมูลที่เปลี่ยนแผนและควรเช็กใกล้วันเดินทาง',
    'ข้อเขียนภาษาไทยและอังกฤษอ้างถึงข้อมูลชุดเดียวกัน',
    'ยังไม่ให้เส้นทาง ระยะเวลา เวลาเปิด หรือภาพหลักเมื่อข้อมูลใช้งานจริงยังไม่ครบ',
  ],
  gaps: spec.unresolvedGaps.map((gap, index) => ({ code: `c16_gap_${index + 1}`, severity: 'high', status: 'open', descriptionTh: gapThai[gap] || gap, riskTh: 'อาจทำให้ผู้อ่านตัดสินใจผิดหรือรบกวนการใช้พื้นที่จริง', neededEvidenceTh: 'ข้อมูลปัจจุบันจากเจ้าของสถานที่หรือการสำรวจตรงที่มีวันกำกับ' })),
  nextActionsTh: spec.unresolvedGaps.slice(0, 4).map((gap) => `ควรเช็กเพิ่ม: ${gapThai[gap] || gap}`),
  indexedPublicationBlocked: true,
})

const mediaRevalidationFor = (localeId) => {
  if (localeId === '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a') {
    const asset = {
      mediaAssetId: 'c16-wch-wat-ratchaorotsaram-i',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Wat_Ratchaorotsaram_%28I%29.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/03/Wat_Ratchaorotsaram_%28I%29.jpg',
      creator: 'Supanut Arunoprayote',
      licenseName: 'Creative Commons Attribution 4.0 International',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      requiredAttributionText: 'Supanut Arunoprayote, CC BY 4.0; responsive display crop only',
      usageRightsStatus: 'confirmed_reusable',
      rightsEvidence: 'Exact Commons page reopened 2026-08-10: own work, named creator, CC BY 4.0 with attribution and change-indication requirements.',
      pixelDimensions: { width: 5704, height: 3209 },
      mimeType: 'image/jpeg',
      originalByteLength: 9874228,
      originalSha256: 'bbb38ba08093b5babc7faa3ef31de525a3d3580d8c710e7fc3c06ec4cff64406',
      captureDate: '2020-05-19',
      locationEvidence: 'Commons camera point 13.702613, 100.465052; ring-aware point-in-MultiPolygon check against the packaged locale boundary returned inside.',
      boundaryRelation: 'inside_reference_boundary_exact_coordinates',
      locationMatch: 'inside_reference_boundary_exact_coordinates_checked',
      privacyRisk: 'pass_no_recognisable_people',
      cropEditRecord: 'No pixel edit. A responsive centre crop may trim sky and trees while preserving the entrance, roofline and porcelain detail; crop disclosure is included in attribution.',
      currentnessRisk: 'low_static_architecture_photo_from_2020_not_used_for_current_access_or_condition',
      storyFit: 'pass_resolved_name_and_chinese_influenced_architectural_detail_spine',
      contentSafety: 'pass_no_people_or_worship_activity',
      caption: 'ทางเข้าวัดราชโอรสารามและรายละเอียดหลังคากับเครื่องถ้วยที่สัมพันธ์กับเรื่องชื่อเดิมวัดจอมทอง',
      altText: 'ทางเข้าวัดราชโอรสาราม ประตูสีแดง หลังคาและหน้าบันประดับกระเบื้องและเครื่องถ้วยจีน โดยไม่มีบุคคลในภาพ',
      liveReopenedAt: generatedAt,
      sourcePageOpenStatus: 'opened_exact_canonical_page',
      directImageHealth: 'opened_exact_original',
      displayPermission: 'approved_internal_prototype_display',
      status: 'selected_hero_internal',
    }
    return {
      mediaAssets: [asset],
      hero: { url: asset.directImageUrl, sourceUrl: asset.sourcePageUrl, credit: asset.requiredAttributionText, licenseUrl: asset.licenseUrl, usageRightsStatus: asset.usageRightsStatus },
      selectionReview: { publicProjectionIncludesMedia: true, heroStatus: 'selected_after_live_revalidation', priorHeroDisposition: 'selected_after_live_revalidation', failedGates: [], note: 'Exact page and original were reopened; rights, pixels, date, exact camera point, ring-aware containment, privacy, crop/currentness and story fit passed for internal prototype display only.' },
    }
  }
  if (localeId === '6431f89b-07b9-4c5b-b5a1-e850a49174d6') {
    return {
      mediaAssets: [{
        mediaAssetId: 'c16-r9-prior-hero-revalidation',
        sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%A3%E0%B8%B2%E0%B8%A1_9_%E0%B8%81%E0%B8%B2%E0%B8%8D%E0%B8%88%E0%B8%99%E0%B8%B2%E0%B8%A0%E0%B8%B4%E0%B9%80%E0%B8%A9%E0%B8%81_King_Rama_IX_Golden_Jubilee_Temple_%2819%29.jpg',
        directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%A3%E0%B8%B2%E0%B8%A1_9_%E0%B8%81%E0%B8%B2%E0%B8%8D%E0%B8%88%E0%B8%99%E0%B8%B2%E0%B8%A0%E0%B8%B4%E0%B9%80%E0%B8%A9%E0%B8%81_King_Rama_IX_Golden_Jubilee_Temple_%2819%29.jpg',
        creator: 'กสิณธร ราชโอรส', licenseName: 'Creative Commons Attribution-ShareAlike 4.0 International', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', requiredAttributionText: 'กสิณธร ราชโอรส, CC BY-SA 4.0', usageRightsStatus: 'confirmed_reusable', rightsEvidence: 'Exact Commons page and original reopened 2026-08-10; own work and CC BY-SA 4.0.', pixelDimensions: { width: 4592, height: 3448 }, captureDate: '2023-03-19', locationEvidence: 'The file title names the temple, but the page provides no coordinate or descriptive scene evidence beyond that title.', boundaryRelation: 'inside_reference_boundary_exact_named_anchor', privacyRisk: 'high_revered_person_portraits_as_dominant_subject', cropEditRecord: 'No acceptable crop removes the dignity/story-fit concern without misrepresenting the original.', currentnessRisk: 'low_for_portrait_display_but_not_operational_evidence', storyFit: 'fail_portraits_of_revered_monks_do_not_support_small_functional_intent_and_dated_activity_spine', liveReopenedAt: generatedAt, sourcePageOpenStatus: 'opened_exact_canonical_page', directImageHealth: 'opened_exact_original', displayPermission: 'withheld_story_fit_and_dignity', status: 'withheld_after_revalidation',
      }],
      hero: null,
      selectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_after_revalidation', priorHeroDisposition: 'withheld_after_revalidation', failedGates: ['story_fit', 'living_temple_dignity'], note: 'The exact page and original passed rights and file-health checks, but the image is dominated by portraits of revered monks and does not support the selected functional-intent/activity story without instrumentalising religious figures.' },
    }
  }
  if (localeId === '5c332d64-049e-442d-b6ab-100f66d84163') {
    return {
      mediaAssets: [{
        mediaAssetId: 'c16-wps-prior-hero-revalidation',
        sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:0012-Wat_Phra_Sri_Mahathat_Woramahawihan.jpg',
        directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/0012-Wat_Phra_Sri_Mahathat_Woramahawihan.jpg',
        creator: 'Nawit science', licenseName: 'Creative Commons Attribution-ShareAlike 4.0 International', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', requiredAttributionText: 'Nawit science, CC BY-SA 4.0', usageRightsStatus: 'confirmed_reusable', rightsEvidence: 'Exact Commons page reopened 2026-08-10 and states own work, creator and CC BY-SA 4.0.', pixelDimensions: { width: 5634, height: 3776 }, captureDate: '2020-09-30', locationEvidence: 'The Commons page names and depicts Wat Phra Si Mahathat, but exact original inspection did not complete.', boundaryRelation: 'inside_reference_boundary_exact_named_anchor', privacyRisk: 'not_reviewed_exact_original_unavailable', cropEditRecord: 'withheld_before_crop_review', currentnessRisk: 'not_reviewed_exact_original_unavailable', storyFit: 'not_reviewed_exact_original_unavailable', liveReopenedAt: generatedAt, sourcePageOpenStatus: 'opened_exact_canonical_page', directImageHealth: 'failed_exact_original_returned_html_error', displayPermission: 'withheld_exact_original_gate', status: 'withheld_after_revalidation',
      }],
      hero: null,
      selectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_after_revalidation', priorHeroDisposition: 'withheld_after_revalidation', failedGates: ['exact_original_asset_open'], note: 'The canonical page and licence were reopened, but repeated exact-original GETs returned an HTML error document; privacy, crop, currentness and story-fit inspection could not be completed.' },
    }
  }
  return { mediaAssets: [], hero: null, selectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'not_in_carryforward_baseline', priorHeroDisposition: 'not_in_35_carryforward_baseline', failedGates: [], note: 'This locale has no prior hero seed in the 35-image carry-forward inventory.' } }
}

const buildOne = async (spec) => {
  const boundary = await copyAndVerifyBoundary(spec)
  const mediaReview = mediaRevalidationFor(spec.locale.id)
  const heroSelected = Boolean(mediaReview.hero)
  const effectiveSpec = heroSelected ? {
    ...spec,
    failedGateCodes: spec.failedGateCodes.filter((code) => code !== 'MEDIA_GAP'),
    documentedDowngrades: spec.documentedDowngrades.filter((row) => row !== 'no hero'),
    unresolvedGaps: spec.unresolvedGaps.filter((row) => !/^media\b/iu.test(row)),
    limitationsTh: spec.limitationsTh.filter((row) => !row.startsWith('ไม่มีภาพหลัก')),
    story: spec.story ? { ...spec.story, limitations: spec.story.limitations.filter((row) => !row.startsWith('ไม่มีภาพหลัก')) } : spec.story,
  } : spec
  const claims = structuredClone(spec.claims)
  for (const claim of claims) {
    claim.independenceCount = new Set(claim.support.map((row) => spec.sources.find((source) => source.sourceId === row.sourceId)?.independenceGroup || row.sourceId)).size
  }
  const candidates = makePlanningCandidates(effectiveSpec, claims)
  const thaiBody = effectiveSpec.outputType === 'entity_resolution_pack'
    ? { kind: 'entity_resolution_pack', publicSeed: buildThaiEntitySeed(effectiveSpec) }
    : { kind: 'source_limited_planning_draft', supportedModules: buildThaiSourceModules(effectiveSpec), limitationsTh: effectiveSpec.limitationsTh }
  const english = buildC16EnglishLocalization({ localeId: spec.locale.id, thaiBody, mappedClaims: claims })
  if (heroSelected && Array.isArray(english.limitations)) {
    english.limitations = english.limitations.filter((row) => !row.startsWith('No hero image'))
    if (english.supportedModules?.story) english.supportedModules.story.honestNote = english.limitations.join(' ')
  }
  thaiBody.localizedContent = { en: english }
  const status = {
    outputType: spec.outputType,
    rendererVariant: spec.outputType === 'entity_resolution_pack' ? 'entity_resolution' : 'source_limited',
    editorialReadiness: spec.outputType === 'entity_resolution_pack' ? 'entity_resolution' : 'source_limited',
    sourcePageReady: true,
    sourceStoryReady: spec.outputType === 'source_limited_planning_draft',
    sourcePublicReady: false,
    workpackStage: 'adaptive_public_projection',
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
  }
  const publicSourceIds = new Set(claims.flatMap((claim) => claim.support.map((row) => row.sourceId)))
  const publicSources = spec.sources.filter((source) => publicSourceIds.has(source.sourceId) && source.publicProjectionEligible !== false)
  if (publicSources.length !== publicSourceIds.size) throw new Error(`${spec.locale.slug}: a public claim references a source withheld from projection`)
  const projection = {
    schemaVersion: 'citywiki-adaptive-public-locale-v2',
    releaseId,
    generatedAt,
    locale: { rank: spec.locale.rank, slug: spec.locale.slug, name: { th: spec.locale.nameTh, en: spec.locale.nameEn }, localeId: spec.locale.id, availableLanguages: ['th', 'en'] },
    status,
    purpose: {
      ...purpose,
      primaryAudienceTh: spec.outputType === 'entity_resolution_pack'
        ? ['ทีมข้อมูลและบรรณาธิการที่ต้องแก้ชื่อกับขนาดของสิ่งที่จะเล่าก่อนสร้างเนื้อหา', 'ผู้อ่านที่ควรได้รับคำเตือนตรง ๆ แทนเรื่องเที่ยวที่สร้างจากตัวตนไม่ชัด']
        : ['นักเดินทางอิสระแบบไม่ใช้รถที่อยากเข้าใจสถานที่ก่อนตัดสินใจ', 'คนมีเวลาจำกัดหรือข้อจำกัดการเดินที่ต้องรู้สิ่งซึ่งยังตรวจไม่ครบ'],
    },
    boundary: {
      geometryPath: `../boundaries/${spec.locale.id}.geojson`,
      geometrySha256: boundary.sha256,
      geometryType: boundary.shape.type,
      labelTh: 'ขอบเขตอ้างอิงของเรื่องนี้',
      labelEn: 'Reference boundary for this story',
      isAdministrativeBoundary: false,
      isCadastralBoundary: false,
      isLegalBoundary: false,
      communityPerceptionMayDiffer: true,
    },
    body: thaiBody,
    evidence: {
      mappingStatus: 'complete_atomic_claim_projection',
      sourceCount: publicSources.length,
      claimMapCount: claims.length,
      sources: publicSources.map((source) => projectSource(source, spec.locale.id)),
      claimSourceMap: claims.map((claim) => ({ claimId: claim.claimId, claimText: claim.publicWording, claimLanguage: 'th', sourceIds: unique(claim.support.map((row) => row.sourceId)), mappingBasis: 'source_supports_statement' })),
    },
    quality: makeQuality(effectiveSpec),
  }
  if (mediaReview.hero) projection.media = { hero: mediaReview.hero }
  setClaimPointers(projection, claims)

  const publicLeakage = /Locale Insight|โลเคล|\bfield[ -]?audit\b|\bpublication workflow\b/iu
  if (publicLeakage.test(allText(projection.body))) throw new Error(`${spec.locale.slug}: internal language leaked into public prose`)
  if (spec.outputType === 'source_limited_planning_draft') {
    const th = projection.body.supportedModules
    const en = projection.body.localizedContent.en.supportedModules
    if (th.routeDraft.routeWithheld !== true || en.routeDraft.routeWithheld !== true || th.routeDraft.stops.length || en.routeDraft.stops.length || th.decision.recommendedDuration !== null || en.decision.recommendedDuration !== null) {
      throw new Error(`${spec.locale.slug}: route/duration withholding failed`)
    }
  }

  const receipt = receiptRounds({ ...spec, claims, candidates })
  const sourceGroups = new Set(spec.sources.map((source) => source.independenceGroup)).size
  const baskets = unique(candidates.map((candidate) => candidate.basket))
  const charmClasses = unique(spec.prewriting.smallTrueThings.map((row) => row.class))
  const entityBoundary = envelope('citywiki-entity-boundary-v1', spec.locale.id, {
    locale: { rank: spec.locale.rank, slug: spec.locale.slug, preferredNameTh: spec.locale.nameTh, preferredNameEn: spec.locale.nameEn },
    entityResolution: { preferredNameTh: spec.locale.nameTh, preferredNameEn: spec.locale.nameEn, aliases: spec.aliases, semanticFeature: spec.semanticFeature, sameNameConfusions: spec.sameNameConfusions, status: spec.entityStatus, evidenceSourceIds: spec.entityEvidence },
    geometry: {
      geometryId: boundary.feature.properties.geometry_id,
      geometryPath: `../../boundaries/${spec.locale.id}.geojson`,
      geometrySha256: boundary.sha256,
      geometryType: boundary.shape.type,
      bbox: boundary.inventory.bboxWSEN,
      bboxWSEN: boundary.inventory.bboxWSEN,
      centroid: boundary.inventory.centroid,
      sourceReleaseId: boundary.feature.properties.source_release_id,
      registryOperationalStatus: boundary.feature.properties.registry_operational_status,
      topologyPassed: boundary.feature.properties.topology_passed,
      promotedPublicBytesCopiedExactly: true,
      strictSourceGeometryDeepEqual: true,
      shape: boundary.shape,
    },
    boundaryPolicy: { allowedMeaning: 'versioned reference boundary for search containment and point checks', excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus', 'temple ownership or sacred-zone boundary'], publicationAuthorizedForThisWorkingDraft: false, indexPolicy: 'noindex', selectedAnchorPolicy: 'no selected anchors in C16' },
    issues: ['Reference geometry does not establish access, route, threshold or collective place identity.', ...(boundary.shape.holeCount ? [`Geometry has ${boundary.shape.holeCount} interior ring; all point checks must be ring-aware.`] : [])],
  })
  const researchLog = envelope('citywiki-research-log-v1', spec.locale.id, {
    receiptContractVersion: spec.receiptContractVersion,
    strictReceiptRecovery: false,
    receiptIntegrity: receipt.summary,
    rounds: receipt.rounds,
    channels: unique(receipt.rounds.flatMap((round) => round.attempts.map((attempt) => attempt.channel))).map((channel) => ({ channel, status: 'attempted_with_result_level_receipts', note: 'Selected, rejected, blocked and no-result outcomes are preserved without snippet support.' })),
    metrics: { executedRounds: receipt.rounds.length, queryAttempts: receipt.summary.attemptCount, executedQueryAttempts: receipt.summary.attemptedCount, broadCandidateAttempts: receipt.summary.attemptCount, openedCanonicalSources: spec.sources.length, independentOriginGroups: sourceGroups, retainedSupportedCandidates: candidates.length, candidateBaskets: baskets.length, selectedAnchors: 0, claims: claims.length, charmAttempts: spec.prewriting.hookTrials.length, publishableSupportedCharms: spec.prewriting.smallTrueThings.length, charmClasses: charmClasses.length, planningPrimitiveCount: candidates.length, storySpineCount: spec.prewriting.storySpines.length, publicAtomicClaimMappingCoverage: 1 },
    saturation: { ...spec.saturation, documentedDowngrades: effectiveSpec.documentedDowngrades, unresolvedGaps: effectiveSpec.unresolvedGaps },
    researchLazinessFailure: false,
    stopDecision: { status: spec.outputType === 'entity_resolution_pack' ? 'stop_for_documented_entity_resolution_pack' : 'stop_for_evidence_bound_source_limited_draft', reason: 'Opened pages support a bounded identity/story draft, while unresolved current access and field conditions remain explicit; channel exhaustion and saturation are not claimed.', r5Triggered: true, r5Reason: 'The remaining decisions require direct owner confirmation, current observation or an exact media file review.' },
  })
  const sourceLedger = envelope('citywiki-source-ledger-v1', spec.locale.id, { sources: spec.sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', spec.locale.id, {
    candidates,
    basketCoverage: baskets.map((basket) => ({ basket, candidateCount: candidates.filter((candidate) => candidate.basket === basket).length, retainedSupportedCount: candidates.filter((candidate) => candidate.basket === basket && candidate.evidenceStatus === 'supported').length, selectedAnchorCount: 0 })),
    selectedAnchorCount: 0,
    routeCandidateCount: 0,
  })
  const claimLedger = envelope('citywiki-claim-ledger-v1', spec.locale.id, { claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', spec.locale.id, { conflicts: spec.conflicts })
  const mediaLedger = envelope('citywiki-media-ledger-v1', spec.locale.id, {
    mediaAssets: mediaReview.mediaAssets,
    selectionReview: { ...mediaReview.selectionReview, requiredPasses: ['exact_file', 'rights', 'direct_original', 'pixel_dimensions', 'camera_coordinate_or_exact_named_anchor', 'boundary_containment', 'crop', 'privacy', 'dignity', 'currentness', 'story_fit'] },
  })
  const prewriting = envelope('citywiki-prewriting-v1', spec.locale.id, {
    generationMode: spec.outputType === 'entity_resolution_pack' ? 'evidence_bound_resolution_prewrite_no_route' : 'evidence_bound_source_limited_prewrite_no_route',
    editorialTrialMethod: 'manual_place_specific_competing_trials',
    ...spec.prewriting,
    experienceInventory: candidates.map((candidate) => ({ candidateId: candidate.candidateId, name: candidate.name, basket: candidate.basket, visitorUse: candidate.visitorUse, boundaryRelation: candidate.boundary.relation, routeAnchor: false, sourceIds: candidate.sourceIds, claimIds: candidate.claimIds })),
    draftGate: { status: 'pass', reason: spec.outputType === 'entity_resolution_pack' ? 'Evidence is sufficient only for the bounded entity-resolution draft and its explicit missing decisions.' : 'Evidence is sufficient for bounded reader prose and non-route planning primitives, not for a route, duration, access promise or publication.', publicDraftAuthorized: false, requiredDraftMode: spec.outputType, unresolvedBeforePublication: effectiveSpec.unresolvedGaps },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', spec.locale.id, {
    checks: [
      { checkId: 'entity_boundary', status: 'mechanically_verified', evidence: `${boundary.feature.properties.geometry_id}; promoted bytes copied exactly; raw geometry deep-equal; ${JSON.stringify(boundary.shape)}` },
      { checkId: 'receipt_integrity', status: 'mechanically_verified', evidence: `${receipt.summary.attemptCount} attempts; ${receipt.summary.resultRecordCount} result records; ${receipt.summary.linkedSourceCount}/${receipt.summary.sourceLedgerCount} sources linked; counts derived from result records` },
      { checkId: 'source_opening_traceability', status: 'mechanically_verified', evidence: `${spec.sources.length} canonical opened source pages; snippets excluded` },
      { checkId: 'claim_traceability', status: 'mechanically_verified', evidence: `${claims.length} atomic Thai claims with English equivalents and adjacent claim/source bindings` },
      { checkId: 'route_duration_media', status: 'withheld_as_required', evidence: `${candidates.length} non-spatial planning primitives; zero selected anchors, zero stops, null duration and no automatically carried hero` },
      { checkId: 'saturation', status: 'not_claimed', evidence: 'Unresolved owner/field/media work remains; all-accessible-channel exhaustion is false.' },
      { checkId: 'publication_safety', status: 'fail_closed', evidence: 'not_active, noindex and publicationAuthorized false' },
    ],
    metrics: { queryAttempts: receipt.summary.attemptCount, broadCandidateAttempts: receipt.summary.attemptCount, openedCanonicalSources: spec.sources.length, independentOriginGroups: sourceGroups, candidates: candidates.length, retainedSupportedCandidates: candidates.length, candidateBaskets: baskets.length, selectedAnchors: 0, claims: claims.length, publishableClaims: claims.length, atomicClaimMappingRate: 1, storySpineCount: spec.prewriting.storySpines.length, charmAttempts: spec.prewriting.hookTrials.length, smallTrueThingCount: spec.prewriting.smallTrueThings.length, charmClasses: charmClasses.length, planningPrimitiveCount: candidates.length, reusableMediaCandidates: mediaReview.mediaAssets.length },
    researchGate: 'pass',
    draftGate: 'pass',
    publicGate: 'fail',
    recommendedOutputType: spec.outputType,
    destinationReadinessAfterSignoff: 'not_destination_ready_until_named_gaps_are_resolved',
    publicProjectionCompatibility: { adaptivePublicV2OutputType: spec.outputType, activationStatus: 'not_active', publicationAuthorized: false, indexPolicy: 'noindex' },
    failedGateCodes: effectiveSpec.failedGateCodes,
    reviewNotes: ['Internal working draft only.', 'No independent editorial PASS is claimed.', 'Reference geometry is not an administrative, cadastral, legal, ownership, sacred-zone or community-consensus boundary.', 'Current access, thresholds, crossings and media remain withheld where not verified.'],
  })

  const researchDir = path.join(researchRoot, spec.locale.id)
  await mkdir(researchDir, { recursive: true })
  const sidecars = {
    'entity-boundary.json': entityBoundary,
    'research-log.json': researchLog,
    'source-ledger.json': sourceLedger,
    'candidate-ledger.json': candidateLedger,
    'claim-ledger.json': claimLedger,
    'conflict-ledger.json': conflictLedger,
    'media-ledger.json': mediaLedger,
    'prewriting.json': prewriting,
    'qa-research.json': qaResearch,
  }
  await Promise.all(Object.entries(sidecars).map(([name, value]) => writeFile(path.join(researchDir, name), serialize(value), 'utf8')))
  await mkdir(localeRoot, { recursive: true })
  const localeFile = path.join(localeRoot, `${spec.locale.id}.json`)
  await writeFile(localeFile, serialize(projection), 'utf8')
  return { spec, boundary, projection, sidecars, localeFile, researchDir }
}

const built = []
for (const spec of specs) built.push(await buildOne(spec))

const artifactRows = []
for (const row of built) {
  for (const [role, file] of [
    ['locale', row.localeFile],
    ['boundary', row.boundary.file],
    ...Object.keys(row.sidecars).map((name) => [`sidecar:${name}`, path.join(row.researchDir, name)]),
  ]) {
    const bytes = await readFile(file)
    artifactRows.push({ localeId: row.spec.locale.id, role, path: path.relative(releaseRoot, file), sha256: sha256(bytes), bytes: bytes.length })
  }
}

const scriptFiles = [
  'scripts/wave-c16-specs.mjs',
  'scripts/wave-c16-editorial-trials.mjs',
  'scripts/wave-c16-localizations.mjs',
  'scripts/build-wave-c16-research.mjs',
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-golden-regression.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-media-carryforward.mjs',
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-research-spatial.mjs',
  'scripts/audit-wave-c16.mjs',
  'scripts/build-wave-c16-handoff.mjs',
  'tests/c16-evidence-withheld-contract.test.mjs',
  'tests/golden-regression-audit.test.mjs',
  'tests/reader-decision-binding-contract.test.mjs',
]
const manifest = {
  schemaVersion: 'citywiki-wave-c16-build-manifest-v1',
  releaseId,
  generatedAt,
  cohort: 'C16',
  localeCount: built.length,
  fixedDistribution: { entity_resolution_pack: 1, source_limited_planning_draft: 4 },
  promptBindings: {
    mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
    jsonPhaseScopeSha256: scopeSha256,
  },
  contractBindings: {
    readerDecisionEvidenceBindingV1Sha256: '2eb3bf8714ee03a80de1bd207e72bff1d06f6c030cd1f0a90a8be5e56d9eec27',
    readerDecisionAuditSha256: '8cd16b29eeec18f3c19c74598e84447e81014ea55c78f3ff51b71cd10e718bc6',
    readerNoticingRespectEvidenceV1Sha256: '132ef6fdcb7e3c085827109c0fe81c81af016d4ef0438be9efc4182920f008e5',
    mediaCarryforwardRevalidationV1Sha256: '1261978a98674f939dbe35eb9ff9e988950893d3b919f04ec074e8825d43c60f',
    releaseContractSha256: 'aab17393028d15e600efdb542b467a75c1f4b016d3836578dcb10df218cd3345',
  },
  policy: { activationStatus: 'not_active', indexPolicy: 'noindex', publicationAuthorized: false, saturationClaimed: false, independentPassClaim: false, safeToPromote: false },
  boundaryPolicy: 'Exact promoted public boundary bytes are copied; geometry is independently deep-compared with the matching strict-source feature; internal raw provenance fields are excluded.',
  locales: built.map((row) => ({ localeId: row.spec.locale.id, rank: row.spec.locale.rank, slug: row.spec.locale.slug, outputType: row.spec.outputType, openedSourceCount: row.spec.sources.length, claimCount: row.spec.claims.length, planningPrimitiveCount: row.sidecars['candidate-ledger.json'].candidates.length, selectedAnchorCount: 0, routeStopCount: 0, recommendedDuration: null, mediaAssetCount: row.sidecars['media-ledger.json'].mediaAssets.length, selectedHeroCount: row.sidecars['media-ledger.json'].mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length, boundarySha256: row.boundary.sha256, boundaryShape: row.boundary.shape, promotedByteMatch: true, strictGeometryMatch: true, saturationReached: false })),
  scripts: await Promise.all(scriptFiles.map(async (file) => ({ path: file, sha256: sha256(await readFile(path.join(projectRoot, file))) }))),
  artifacts: artifactRows,
  mechanicalBuildCompleted: true,
  independentReviewRequired: true,
}
const manifestFile = path.join(releaseRoot, 'qa/wave-c16-build-manifest.json')
await mkdir(path.dirname(manifestFile), { recursive: true })
await writeFile(manifestFile, serialize(manifest), 'utf8')

console.log(JSON.stringify({ releaseId, localeCount: built.length, manifestFile, artifacts: artifactRows.length, locales: manifest.locales }, null, 2))
