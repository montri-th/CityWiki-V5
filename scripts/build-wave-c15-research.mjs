#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeReceiptRounds, assertReceiptIntegrity } from './research-attempt-receipts-v1.mjs'

const waveLower = process.env.CITYWIKI_BUILD_WAVE || 'c15'
if (!/^c(?:11|12|13|14|15)$/u.test(waveLower)) throw new Error(`Unsupported research wave: ${waveLower}`)
const waveUpper = waveLower.toUpperCase()
const [{ specs }, localizationModule] = await Promise.all([
  import(`./wave-${waveLower}-specs.mjs`),
  import(`./wave-${waveLower}-localizations.mjs`),
])
const buildEnglishLocalization = localizationModule[`build${waveUpper}EnglishLocalization`]
if (typeof buildEnglishLocalization !== 'function') throw new Error(`Missing ${waveUpper} English localization builder`)
const localizedSourceSupportNotes = localizationModule[`${waveLower}SourceSupportNotes`] || null
const localizedSeedBindings = localizationModule[`${waveLower}SeedBindings`] || null

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const projectSourceRoot = path.resolve(projectRoot, '../sources')
const researchRoot = path.join(releaseRoot, 'research')
const localeRoot = path.join(releaseRoot, 'locales')
const packagedBoundaryRoot = path.join(releaseRoot, 'boundaries')
const promotedBoundaryRoot = path.join(projectRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const strictBoundaryFile = path.resolve(projectRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const inventoryFile = path.join(releaseRoot, 'inputs/locale-inventory.json')
const mediaCarryforwardFile = path.join(releaseRoot, 'inputs/media-carryforward-35.json')
const c11SpatialDiscoveryFile = path.join(releaseRoot, 'inputs/c11-spatial-discovery.json')
const geometryPoiDiscoveryRoot = path.join(releaseRoot, 'discovery/geometry-ring-poi-osm-v1')
const c12GeometryPoiAttemptReceiptsFile = path.join(geometryPoiDiscoveryRoot, 'c12-geometry-poi-attempt-receipts.json')
const scopeFile = path.join(releaseRoot, 'JSON-PHASE-SCOPE.md')
const expectedScopeSha256 = 'c2717306bd1b764f8a6078269e6990b5b04d3df7603eee9f0365b05448dd7884'
const promptSourceFiles = {
  mayV2: path.join(projectSourceRoot, "May's CityWiki prompt v2.0.md"),
  cityWikiV24: path.join(projectSourceRoot, 'CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'),
  productBriefV03: path.join(projectSourceRoot, 'Product_Brief_CityWiki_v0_3.md'),
  jsonImplementationPlan: path.join(projectSourceRoot, 'CityWiki_JSON_Implementation_Plan.md'),
  cityWikiDesignSystemV10: path.join(projectSourceRoot, 'landometer_citywiki_design_system_v1_0_charming_voice_integrated(1).md'),
  jsonOutputAddendumV1: path.join(projectSourceRoot, 'CityWiki_JSON_Output_Addendum_v1.md'),
}
const expectedPromptSourceSha256 = {
  mayV2: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
  cityWikiV24: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
  productBriefV03: '8a1348be6a24091a24a2f67a27ae9a5c9e28ef72254d25b663434c007e941df0',
  jsonImplementationPlan: '023f8547b965164f148931d66de579c367e90c383aac7a74750cee7286aee5b4',
  cityWikiDesignSystemV10: '19288fb8b68c57d69eefc85984ade84f8bdd350fa544504bad067e314483889a',
  jsonOutputAddendumV1: '65ee194d5a6615c5bc940f2d1171ee362623c931997c404d6eb4375b9077cc96',
}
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
const mediaCarryforward = JSON.parse(await readFile(mediaCarryforwardFile, 'utf8'))
const mediaCarryforwardById = new Map((mediaCarryforward.rows || []).map((row) => [row.localeId, row]))
const c11SpatialDiscovery = waveLower === 'c11'
  ? JSON.parse(await readFile(c11SpatialDiscoveryFile, 'utf8'))
  : null
const c11SpatialById = new Map((c11SpatialDiscovery?.locales || []).map((row) => [row.localeId, row]))
const c12GeometryPoiAttemptReceipts = waveLower === 'c12'
  ? JSON.parse(await readFile(c12GeometryPoiAttemptReceiptsFile, 'utf8'))
  : null
if (c12GeometryPoiAttemptReceipts) {
  if (c12GeometryPoiAttemptReceipts.schemaVersion !== 'citywiki-c12-geometry-ring-poi-attempt-receipts-v1') throw new Error('C12 geometry-POI attempt receipt schema mismatch')
  if (c12GeometryPoiAttemptReceipts.releaseId !== releaseId) throw new Error('C12 geometry-POI attempt receipt release mismatch')
  if (c12GeometryPoiAttemptReceipts.receiptContractVersion !== 'citywiki-research-attempt-receipt-contract-v1') throw new Error('C12 geometry-POI receipt contract mismatch')
  if (c12GeometryPoiAttemptReceipts.status?.discoveryStatus !== 'discovery_only_not_claim_evidence' || c12GeometryPoiAttemptReceipts.status?.directClaimEvidence !== false || c12GeometryPoiAttemptReceipts.status?.publicationAuthorized !== false) {
    throw new Error('C12 geometry-POI attempt receipt policy mismatch')
  }
  const ids = (c12GeometryPoiAttemptReceipts.locales || []).map((row) => row.localeId)
  if (ids.length !== specs.length || new Set(ids).size !== ids.length || specs.some((spec) => !ids.includes(spec.locale.id))) throw new Error('C12 geometry-POI attempt receipt locale coverage mismatch')
}
const c12GeometryPoiAttemptById = new Map((c12GeometryPoiAttemptReceipts?.locales || []).map((row) => [row.localeId, row]))
const strictCollection = JSON.parse(await readFile(strictBoundaryFile, 'utf8'))
const strictById = new Map(strictCollection.features.map((feature) => [feature.properties?.locale_id, feature]))
const scopeSha256 = sha256(await readFile(scopeFile))
if (scopeSha256 !== expectedScopeSha256) throw new Error(`${waveUpper} scope SHA mismatch: ${scopeSha256}`)
const promptSourceBindings = Object.fromEntries(await Promise.all(Object.entries(promptSourceFiles).map(async ([key, file]) => {
  const digest = sha256(await readFile(file))
  if (digest !== expectedPromptSourceSha256[key]) throw new Error(`${waveUpper} project-source ${key} SHA mismatch: ${digest}`)
  return [key, { path: path.relative(projectRoot, file), sha256: digest }]
})))

const purpose = {
  productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
  visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
  editorialPrinciplesTh: [
    'เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง',
    'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ',
    'ทุกข้อเท็จจริงที่มีผลต่อการตัดสินใจต้องย้อนกลับไปหาแหล่งที่เปิดตรวจแล้วได้',
    'ขอบเขตบนแผนที่ช่วยกำกับการค้นและตรวจจุด แต่ไม่ใช่เขตปกครอง กรรมสิทธิ์ ขอบเขตกฎหมาย หรือความเห็นร่วมของชุมชน',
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

const geometryPoiDiscoveryFor = async (spec, boundary) => {
  if (!['c12', 'c13'].includes(waveLower)) return null
  const file = path.join(geometryPoiDiscoveryRoot, 'locales', `${spec.locale.id}.json`)
  const bytes = await readFile(file)
  const discovery = JSON.parse(bytes.toString('utf8'))
  if (discovery.schemaVersion !== 'citywiki-geometry-ring-poi-discovery-locale-v1') throw new Error(`${spec.locale.slug}: geometry-POI schema mismatch`)
  if (discovery.locale?.localeId !== spec.locale.id || discovery.locale?.slug !== spec.locale.slug) throw new Error(`${spec.locale.slug}: geometry-POI locale identity mismatch`)
  if (discovery.boundaryUse?.sha256 !== boundary.sha256 || discovery.boundaryUse?.inventorySha256 !== boundary.sha256) throw new Error(`${spec.locale.slug}: geometry-POI boundary SHA mismatch`)
  if (discovery.boundaryUse?.geometryType !== 'MultiPolygon' || discovery.boundaryUse?.components !== boundary.shape.componentCount || discovery.boundaryUse?.holes !== boundary.shape.holeCount) {
    throw new Error(`${spec.locale.slug}: geometry-POI MultiPolygon/components/holes mismatch`)
  }
  if (discovery.status?.discoveryStatus !== 'discovery_only_not_claim_evidence' || discovery.status?.mapRowsMaySupportPublicClaimsDirectly !== false || discovery.status?.canonicalSourceReopenRequired !== true) {
    throw new Error(`${spec.locale.slug}: geometry-POI discovery-only policy mismatch`)
  }
  const relationCounts = {
    contained: discovery.containedCandidates?.length || 0,
    nearEdgeSpillovers: discovery.nearEdgeSpillovers?.length || 0,
    holeExcluded: discovery.holeExcludedCandidates?.length || 0,
  }
  if (relationCounts.contained !== discovery.counts?.contained || relationCounts.nearEdgeSpillovers !== discovery.counts?.nearEdgeSpillovers || relationCounts.holeExcluded !== discovery.counts?.holeExcluded) {
    throw new Error(`${spec.locale.slug}: geometry-POI relation counts do not reconcile`)
  }
  const leadRows = [
    ...(discovery.containedCandidates || []).filter((row) => row.displayName).slice(0, 6),
    ...(discovery.nearEdgeSpillovers || []).filter((row) => row.displayName).slice(0, 6),
    ...(discovery.holeExcludedCandidates || []).filter((row) => row.displayName).slice(0, 3),
  ]
  const compactLead = (row) => ({
    candidateId: row.candidateId,
    displayName: row.displayName,
    category: row.category,
    keywordSeeds: row.keywordSeeds,
    coordinates: row.coordinates,
    positionSemantics: row.positionSemantics,
    spatial: row.spatial,
    elementUrl: row.provenance?.elementUrl,
    discoveryStatus: row.discoveryStatus,
    canonicalSourceReopenRequired: true,
  })
  const receiptSha256 = sha256(bytes)
  const exactC12AttemptReceipt = waveLower === 'c12' ? c12GeometryPoiAttemptById.get(spec.locale.id) : null
  if (waveLower === 'c12') {
    if (!exactC12AttemptReceipt || exactC12AttemptReceipt.localeIndexSha256 !== receiptSha256) throw new Error(`${spec.locale.slug}: exact C12 geometry-POI attempt receipt mismatch`)
    const exactAttempt = exactC12AttemptReceipt.attempt
    if (exactAttempt?.channel !== 'map_platform' || exactAttempt?.accessOutcome !== 'opened_results' || !Array.isArray(exactAttempt?.resultRecords) || exactAttempt.resultRecords.length === 0) {
      throw new Error(`${spec.locale.slug}: exact C12 geometry-POI attempt is incomplete`)
    }
    if (exactAttempt.resultRecords.some((row) => row.disposition !== 'rejected_unverifiable_claim' || row.discoveryStatus !== 'discovery_only_not_claim_evidence' || (row.createdClaimIds || []).length || (row.createdCandidateIds || []).length)) {
      throw new Error(`${spec.locale.slug}: exact C12 geometry-POI attempt leaks evidence or created ledger IDs`)
    }
  }
  const binding = envelope('citywiki-geometry-ring-poi-discovery-binding-v1', spec.locale.id, {
    sourceReceipt: { path: path.relative(projectRoot, file), sha256: receiptSha256 },
    ...(exactC12AttemptReceipt ? { sourceAttemptReceipt: { path: path.relative(projectRoot, c12GeometryPoiAttemptReceiptsFile), sha256: sha256(await readFile(c12GeometryPoiAttemptReceiptsFile)), localeIndexSha256: exactC12AttemptReceipt.localeIndexSha256 } } : {}),
    boundary: { geometrySha256: boundary.sha256, geometryType: boundary.shape.type, componentCount: boundary.shape.componentCount, ringCount: boundary.shape.ringCount, holeCount: boundary.shape.holeCount },
    method: discovery.method,
    relationCounts,
    keywordSeeds: (discovery.keywordSeeds || []).slice(0, 80),
    discoveryLeads: leadRows.map(compactLead),
    canonicalFollowupBindings: spec.geometryPoiFollowupBindings || [],
    safeguards: {
      discoveryLeadOnly: true,
      provesEntityIdentity: false,
      provesOfficialBoundary: false,
      provesCommunityBoundary: false,
      provesHistory: false,
      provesConsensus: false,
      provesCurrentOperation: false,
      provesAccessOrRoute: false,
      wayOrRelationContainmentIsRepresentativeCentreOnly: true,
      selectedPublicAnchorCount: 0,
    },
  })
  const generatedAttempt = {
    channel: 'map_platform',
    platform: 'OpenStreetMap / Overpass API',
    query: `geometry ring polygon POI enumeration for ${spec.locale.nameTh} ${spec.locale.nameEn}; exact MultiPolygon components and holes; then POI names/categories/operators/addresses used as keyword follow-up seeds`,
    accessOutcome: 'opened_results',
    resultRecords: leadRows.map((row) => ({
      resultUrl: row.provenance?.elementUrl,
      finalUrl: row.provenance?.elementUrl,
      disposition: 'rejected_other_documented_reason',
      rejectionReason: 'Retained in the separate discovery index as a keyword lead, but rejected from public evidence, source, anchor, route and claim ledgers until a canonical authority page is reopened.',
      title: row.displayName,
      evidenceLocator: `${row.spatial?.containmentRelation}; ${row.positionSemantics}; ${row.category?.group}/${row.category?.detail}`,
      receiptOrigin: 'fresh_geometry_ring_poi_discovery_2026-08-10',
    })),
    outcome: `Exact ring-aware enumeration retained ${relationCounts.contained} contained, ${relationCounts.nearEdgeSpillovers} near-edge and ${relationCounts.holeExcluded} hole-excluded discovery rows. Map rows created no factual claim or public anchor. ${(spec.geometryPoiFollowupBindings || []).length} POI-derived keyword lead(s) were followed to separately opened canonical sources recorded in this dossier.`,
  }
  const attempt = exactC12AttemptReceipt ? structuredClone(exactC12AttemptReceipt.attempt) : generatedAttempt
  return { binding, attempt }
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
  assertReceiptIntegrity(normalized, `${spec.locale.slug} ${waveUpper} receipt integrity`)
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
      : spec.outputType === 'field_verification_pack'
        ? 'Unverified threshold, crossing and return decision boundary'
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
  'wps-claim-living': 'พิธีบาลีเป็นหลักฐานตามวัน',
  'wps-claim-transit': 'ชั่วโมงรถไฟไม่ใช่เวลาเข้าวัด',
  'wps-claim-bibliography': 'บัญชีหนังสือชี้ทาง แต่ไม่แทนเนื้อหา',
}
const noticingEvidenceStatus = (claim) => /dated|volatile|current|stale|ugc/iu.test(claim.freshnessStatus || '')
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
  const claimIds = spec.claims.map((claim) => claim.claimId)
  const sourceIds = unique(spec.claims.flatMap((claim) => claim.support.map((row) => row.sourceId)))
  const maps = (fields, status) => ({
    claimRefs: Object.fromEntries(fields.map((field) => [field, claimIds])),
    sourceRefs: Object.fromEntries(fields.map((field) => [field, sourceIds])),
    evidenceStatus: Object.fromEntries(fields.map((field) => [field, status])),
  })
  return {
    identity: maps(['truthStatement', 'quickAnswer'], 'editorial_synthesis_from_bound_claims'),
    decision: maps(['goodFor', 'lessIdealFor', 'mainFriction'], 'editorial_allowance_from_supported_scope_not_field_timed'),
    story: maps(['headline', 'pullLine', 'aftertaste'], 'editorial_synthesis_from_bound_claims'),
    routeDraft: maps(['arrival', 'timing', 'friction', 'mapNote'], 'withheld'),
  }
}
const buildThaiSourceModules = (spec) => {
  const story = spec.story
  const bindings = makeDecisionBindings(spec)
  const paragraphs = story.paragraphs.map((claimIds) => claimIds.map((claimId) => spec.claims.find((claim) => claim.claimId === claimId).publicWording).join(' '))
  const chapters = story.chapters.map((chapter) => ({
    chapterId: chapter.chapterId,
    kicker: chapter.kicker,
    title: chapter.title,
    body: chapter.claimIds.map((claimId) => spec.claims.find((claim) => claim.claimId === claimId).publicWording).join(' '),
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
      title: spec.locale.id === '480e6366-8541-475f-b870-e921280f6964' ? 'อย่าเพิ่งวางประตูน้ำเป็นวงเดินเดียว' : 'เริ่มจากจุดหมายเดียวก่อน',
      mapNote: spec.locale.id === '480e6366-8541-475f-b870-e921280f6964'
        ? 'ตรอกตลาดกลางแจ้ง พื้นที่ในศูนย์การค้า และแนวก่อสร้างไม่ควรถูกสมมติว่าเชื่อมเป็นทางเดินสาธารณะต่อเนื่อง'
        : 'สถานที่ที่กล่าวถึงไม่จำเป็นต้องเชื่อมกันด้วยทางเดินสาธารณะที่ใช้ได้ตลอดช่วง',
      arrival: spec.locale.id === '480e6366-8541-475f-b870-e921280f6964'
        ? 'เลือกทางเข้าที่เจาะจงหลังตรวจแนวปิด จุดข้าม ธรณีตลาด และทางกลับของวันนั้น'
        : 'เลือกจุดเริ่มที่เจาะจงหลังตรวจทางเข้า ทางข้าม และทางกลับของวันนั้น',
      timing: spec.locale.id === '480e6366-8541-475f-b870-e921280f6964'
        ? 'วางแผนโดยไม่ผูกกับระยะเวลาตายตัว เพราะเวลาเปิด จุดข้าม และทางกลับอาจเปลี่ยนส่วนที่ไปได้จริง'
        : 'วางแผนโดยไม่ผูกกับระยะเวลาตายตัว เพราะการเข้า สภาพทาง และทางต่ออาจเปลี่ยนแผน',
      friction: story.friction,
      stops: [],
      steps: chapters.map((chapter) => ({ text: chapter.body, claimIds: chapter.claimIds, sourceIds: chapter.sourceIds })),
      ...bindings.routeDraft,
    },
    noticingDraft: spec.claims.map((claim, index) => ({ noticingId: `${spec.locale.id}-noticing-${index + 1}`, title: spec.noticingTitles?.[index] || humanNoticingTitles[claim.claimId] || 'รายละเอียดที่ควรสังเกต', detail: claim.publicWording, claimIds: [claim.claimId], sourceIds: unique(claim.support.map((row) => row.sourceId)), evidenceStatus: noticingEvidenceStatus(claim) })),
    comfortRespectDraft: {
      items: story.respect.map((note, index) => {
        const claimIds = story.respectClaims?.[index] || respectClaimIds(spec.claims, index)
        return { respectId: `${spec.locale.id}-respect-${index + 1}`, title: ['ที่ธรณี', 'คนก่อนภาพ', 'รักษาความหมายให้มีเจ้าของ'][index] || `ข้อควรเคารพ ${index + 1}`, note, claimIds, sourceIds: sourceIdsForClaims(claimIds, spec.claims), guidanceStatus: 'editorial_guidance_from_bound_context' }
      }),
    },
    faqDrafts: story.faqs.map(([q, a, claimIds]) => ({
      q,
      a,
      claimIds: unique((claimIds || []).filter((claimId) => spec.claims.some((claim) => claim.claimId === claimId))),
      sourceIds: sourceIdsForClaims(claimIds || [], spec.claims),
    })),
  }
}

const buildThaiEntitySeed = (spec) => {
  const claimById = new Map(spec.claims.map((row) => [row.claimId, row]))
  const sourceIdsFor = (claimIds) => unique(
    claimIds.flatMap((claimId) => claimById.get(claimId)?.support.map((row) => row.sourceId) || []),
  )
  const seedBindings = localizedSeedBindings?.[spec.locale.id] || {}
  const boundSeedText = (text, requestedClaimIds) => {
    const claimIds = unique((requestedClaimIds || []).filter((claimId) => claimById.has(claimId)))
    return claimIds.length ? { text, claimIds, sourceIds: sourceIdsFor(claimIds) } : text
  }
  const questionClaimIds = spec.publicSeed.questions.map((_, index) => {
    const explicit = unique((spec.publicSeed.questionClaims?.[index] || []).filter((claimId) => claimById.has(claimId)))
    if (explicit.length) return explicit
    const spine = spec.prewriting.storySpines[index % 3]
    const ids = unique((spine?.supportingClaimIds || []).filter((claimId) => claimById.has(claimId)))
    return ids.length ? ids : [spec.claims[Math.min(index, spec.claims.length - 1)].claimId]
  })
  return {
    labelInDatasetTh: boundSeedText(spec.publicSeed.label, seedBindings.labelClaims),
    whyResolutionMattersTh: boundSeedText(spec.publicSeed.reason, seedBindings.reasonClaims),
    safeToSayTh: spec.claims.map((claim, index) => ({
      noticingId: `${spec.locale.id}-noticing-${index + 1}`,
      title: spec.noticingTitles[index],
      text: claim.publicWording,
      claimIds: [claim.claimId],
      sourceIds: unique(claim.support.map((row) => row.sourceId)),
      evidenceStatus: noticingEvidenceStatus(claim),
    })),
    questionsToResolveTh: spec.publicSeed.questions.map((text, index) => ({
      respectId: `${spec.locale.id}-respect-${index + 1}`,
      text,
      claimIds: questionClaimIds[index],
      sourceIds: sourceIdsFor(questionClaimIds[index]),
      guidanceStatus: 'reader_guidance_from_bound_evidence',
    })),
    nextActionTh: boundSeedText(`${spec.publicSeed.safeUse} ${spec.publicSeed.nextAction}`, seedBindings.nextActionClaims),
  }
}

const buildThaiFieldSeed = (spec) => {
  const claimById = new Map(spec.claims.map((row) => [row.claimId, row]))
  const sourceIdsFor = (claimIds) => unique(
    claimIds.flatMap((claimId) => claimById.get(claimId)?.support.map((row) => row.sourceId) || []),
  )
  const seedBindings = localizedSeedBindings?.[spec.locale.id] || {}
  const boundSeedText = (text, requestedClaimIds) => {
    const claimIds = unique((requestedClaimIds || []).filter((claimId) => claimById.has(claimId)))
    return claimIds.length ? { text, claimIds, sourceIds: sourceIdsFor(claimIds) } : text
  }
  const questionClaimIds = spec.publicSeed.questions.map((_, index) => {
    const explicit = unique((spec.publicSeed.questionClaims?.[index] || []).filter((claimId) => claimById.has(claimId)))
    if (explicit.length) return explicit
    const spine = spec.prewriting.storySpines[index % 3]
    const ids = unique((spine?.supportingClaimIds || []).filter((claimId) => claimById.has(claimId)))
    return ids.length ? ids : [spec.claims[Math.min(index, spec.claims.length - 1)].claimId]
  })
  const safeUseNowTh = Array.isArray(spec.publicSeed.safeUse)
    && Array.isArray(seedBindings.safeUseClaims)
    && seedBindings.safeUseClaims.every(Array.isArray)
    ? spec.publicSeed.safeUse.map((text, index) => boundSeedText(text, seedBindings.safeUseClaims[index]))
    : boundSeedText(spec.publicSeed.safeUse, seedBindings.safeUseClaims)
  return {
    knownNowTh: spec.claims.map((claim, index) => ({
      noticingId: `${spec.locale.id}-noticing-${index + 1}`,
      title: spec.noticingTitles[index],
      text: claim.publicWording,
      claimIds: [claim.claimId],
      sourceIds: unique(claim.support.map((row) => row.sourceId)),
      evidenceStatus: noticingEvidenceStatus(claim),
    })),
    needsFieldCheckTh: spec.publicSeed.questions.map((text, index) => ({
      respectId: `${spec.locale.id}-respect-${index + 1}`,
      text,
      claimIds: questionClaimIds[index],
      sourceIds: sourceIdsFor(questionClaimIds[index]),
      guidanceStatus: 'reader_guidance_from_bound_evidence',
    })),
    safeUseNowTh,
    nextActionTh: boundSeedText(spec.publicSeed.nextAction, seedBindings.nextActionClaims),
  }
}

const projectSource = (source) => ({
  id: source.sourceId,
  publisher: source.publisher,
  title: source.title,
  url: source.canonicalUrl,
  sourceType: `grade_${source.grade}__${source.channel}__opened_canonical`,
  origin: 'active_public_page',
  accessed: source.retrievedAt,
  supports: localizedSourceSupportNotes?.[source.sourceId]
    ? { th: localizedSourceSupportNotes[source.sourceId], en: source.supports.join('; ') }
    : source.supports.join('; '),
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
  'community validation of intended grain': 'การยืนยันจากหลายชุมชนว่าชื่อนี้ตั้งใจหมายถึงหน่วยใด',
  'continuous accessible crossing and return': 'ทางข้ามที่เข้าถึงได้ต่อเนื่องและทางกลับที่ตรวจครบ',
  'current SRT/workshop access': 'สิทธิ์เข้าและเงื่อนไขปัจจุบันจากการรถไฟหรือผู้ดูแลโรงงาน',
  'current access and inter-component route': 'การเข้าถึงและทางเชื่อมปัจจุบันระหว่างพื้นที่สองส่วน',
  'current continuous footpath and crossings': 'ทางเท้าและทางข้ามปัจจุบันที่ต่อเนื่องตลอดช่วง',
  'current public path and drainage condition': 'ทางสาธารณะและสภาพการระบายน้ำในวันที่ตรวจจริง',
  'current skywalk construction status': 'สถานะงานทางเชื่อมลอยฟ้าจากเจ้าของโครงการล่าสุด',
  'end-to-end crossing and return': 'ทางข้ามและทางกลับที่ตรวจครบตลอดเส้น',
  'health-service privacy and threshold': 'ความเป็นส่วนตัวและขอบพื้นที่บริการสุขภาพที่ควรเคารพ',
  'local naming validation': 'การยืนยันชื่อที่คนใช้ซอยเรียกจริง',
  'local validation of La Salle–Bang Na naming': 'การยืนยันจากคนพื้นที่ว่าลาซาลกับบางนาถูกเรียกร่วมกันในขนาดใด',
  'media exact-coordinate and entity-fit review': 'ภาพที่มีตำแหน่งถ่ายตรงและสอดคล้องกับหน่วยที่ตั้งใจเล่า',
  'media exact-coordinate privacy and story-fit review': 'ภาพที่ยืนยันตำแหน่ง ความเป็นส่วนตัว และความเข้ากับเรื่อง',
  'media exact-coordinate privacy dignity and story-fit review': 'ภาพที่ยืนยันตำแหน่ง ความเป็นส่วนตัว ศักดิ์ศรี และความเข้ากับเรื่อง',
  'media exact-file and entity-fit review': 'ไฟล์ภาพต้นฉบับที่ตรงกับหน่วยและเรื่องที่ตั้งใจเล่า',
  'media exact-file school/privacy and story-fit review': 'ไฟล์ภาพที่คำนึงถึงโรงเรียน ความเป็นส่วนตัว และความเข้ากับเรื่อง',
  'official branch geometry and jurisdiction': 'ผังแขนซอยและเขตจังหวัดจากแหล่งทางการ',
  'owner and intended branch of the label': 'ที่มาของชื่อและแขนซอยที่เจ้าของข้อมูลตั้งใจหมายถึง',
  'owner and intended grain of La Salle label': 'เจ้าของชื่อและขนาดของลาซาลที่ตั้งใจหมายถึง',
  'owner and intended grain of Rajavithi label': 'เจ้าของชื่อและขนาดของราชวิถีที่ตั้งใจหมายถึง',
  'plural community and institution naming': 'การตรวจชื่อกับหลายชุมชนและหลายสถาบันโดยไม่รวมเสียง',
  'provenance and owner of the north label': 'ที่มาและผู้รับผิดชอบคำว่า “เหนือ”',
  'ring-aware containment for any future anchor': 'การตรวจว่าจุดในอนาคตไม่ตกในพื้นที่ด้านในที่เว้นออก',
  'validation across two disconnected components': 'การยืนยันความสัมพันธ์ของพื้นที่สองส่วนที่ไม่ต่อกัน',
  'ceremony and photography conditions': 'เงื่อนไขพิธีและการถ่ายภาพปัจจุบัน',
  'crossing and step-free path': 'ทางข้ามและเส้นทางไร้ขั้นแบบครบช่วง',
  'crossings and return': 'ทางข้ามและทางกลับที่ตรวจครบต้นทางถึงปลายทาง',
  'current condition and conservation authority': 'สภาพปัจจุบันและคำยืนยันจากหน่วยงานอนุรักษ์',
  'current observed access and mobility conditions': 'สภาพการเข้าถึงและการเคลื่อนที่ที่สำรวจสด',
  'current operator/temple confirmation': 'คำยืนยันปัจจุบันจากวัดหรือผู้ดูแล',
  'current temple/operator source': 'แหล่งปัจจุบันจากวัดหรือผู้ดูแลโดยตรง',
  'current threshold and opening': 'ธรณีและเวลาเปิดปัจจุบันจากผู้ดูแล',
  'intended grain relative to road, canal, sois and project segments': 'ขนาดของสิ่งที่ชื่อนี้หมายถึง เมื่อเทียบกับถนน คลอง ซอย และช่วงโครงการ',
  'local/authority validation of readable name': 'การยืนยันชื่อที่คนพื้นที่และหน่วยงานใช้จริง',
  'media exact-file and dignity review': 'การตรวจไฟล์ภาพต้นฉบับและศักดิ์ศรีของผู้คนกับศาสนสถาน',
  'media exact-file and ring-aware location review': 'การตรวจไฟล์ภาพต้นฉบับและตำแหน่งแบบคำนึงถึงวงในของขอบเขต',
  'media rights/location/dignity review': 'การตรวจสิทธิ์ ตำแหน่ง และศักดิ์ศรีของภาพ',
  'opening and activity participation': 'เวลาเปิดและเงื่อนไขเข้าร่วมกิจกรรม',
  'opening and sacred-zone threshold': 'เวลาเปิดและขอบพื้นที่ศักดิ์สิทธิ์ที่ผู้มาเยือนเข้าถึงได้',
  'opening and worship conditions': 'เวลาเปิดและเงื่อนไขการสักการะปัจจุบัน',
  'provenance and owner of the dataset label': 'ที่มาและผู้รับผิดชอบชื่อในชุดข้อมูล',
  'station exit/lift/crossing to temple': 'ทางออก ลิฟต์ และทางข้ามจากสถานีถึงวัด',
  'step-free approach and return': 'ทางไปและทางกลับแบบไร้ขั้นที่ต่อเนื่อง',
  'toilets and seating': 'ห้องน้ำและที่นั่งที่ยืนยันการใช้ได้จริง',
  'wrong-geography collision check with Pathum Thani': 'การแยกผลชื่อคล้ายในปทุมธานีออกจากพื้นที่เป้าหมาย',
  'owner and intended grain of Bang Bon 5-South label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าบางบอน 5-ใต้ตั้งใจหมายถึง',
  'local validation across road and khwaeng grains': 'การยืนยันจากคนพื้นที่ว่าชื่อนี้สัมพันธ์กับแนวถนนและแขวงใด',
  'current construction condition': 'สภาพงานก่อสร้างปัจจุบันจากการตรวจตรงจุด',
  'media exact-coordinate entity-fit and privacy review': 'ภาพที่ยืนยันจุดถ่าย ตรงกับหน่วยที่จะเล่า และผ่านการตรวจความเป็นส่วนตัว',
  'owner and intended grain of Bang Pai-West label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าบางไผ่-ตะวันตกตั้งใจหมายถึง',
  'local validation of west-side naming': 'การยืนยันจากคนพื้นที่ว่าคำว่าตะวันตกแบ่งตามคลอง ถนน หมู่ หรือเขตบริการใด',
  'current public path crossing and return': 'ทางสาธารณะ จุดข้าม และทางกลับที่ตรวจครบในวันใช้งาน',
  'institution thresholds and privacy': 'ขอบเขตการเข้าถึงสถาบันและความเป็นส่วนตัวของผู้ใช้บริการ',
  'media exact-coordinate safeguarding and story-fit review': 'ภาพที่ยืนยันจุดถ่าย ผ่านการคุ้มครองเด็กและผู้ใช้บริการ และเข้ากับเรื่อง',
  'current market footprint and governed opening confirmation': 'ขอบเขตตลาดปัจจุบันและเวลาเปิดที่ผู้ดูแลยืนยัน',
  'current market opening threshold and legal operator': 'เวลาเปิด ธรณีตลาด และผู้ดำเนินการตามกฎหมายที่ยืนยันปัจจุบัน',
  'current distinction and entry between Bon Marché and Prachaniwet 1 Market': 'การแยกบอง มาร์เช่กับตลาดประชานิเวศน์ ๑ และทางเข้าของแต่ละแห่งในวันใช้งาน',
  'current construction access and crossing observation': 'การสังเกตทางเข้าและจุดข้ามจริงระหว่างงานก่อสร้างปัจจุบัน',
  'end-to-end arrival crossing and return': 'การมาถึง จุดข้าม และทางกลับที่ตรวจครบต้นทางถึงปลายทาง',
  'step-free path toilets and seating': 'ทางไร้ขั้น ห้องน้ำ และที่นั่งที่ยืนยันว่าใช้ได้จริง',
  'media current exact-coordinate privacy and worker-respecting story-fit review': 'ภาพปัจจุบันที่ยืนยันจุดถ่าย ความเป็นส่วนตัว ศักดิ์ศรีคนทำงาน และความเข้ากับเรื่อง',
  'owner and intended grain of Prompong-South label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าพร้อมพงษ์-ใต้ตั้งใจหมายถึง',
  'local validation of south-side naming': 'การยืนยันจากคนพื้นที่ว่าคำว่าใต้หมายถึงฝั่งสถานี ซอย แขวง หรือพื้นที่ใด',
  'current BTS exits lifts and crossings': 'ทางออก ลิฟต์ และจุดข้ามของสถานี BTS ที่ตรวจวันใช้งาน',
  'current continuous footpath obstacles and return': 'ทางเท้าต่อเนื่อง สิ่งกีดขวาง และทางกลับที่ตรวจครบตรงซอย',
  'media exact-coordinate consent and story-fit review': 'ภาพที่ยืนยันจุดถ่าย การยินยอม และความเข้ากับเรื่อง',
  'owner and intended grain of New Phetchaburi Road label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าถนนเพชรบุรีตัดใหม่ตั้งใจหมายถึง',
  'target road segment and cross-district validation': 'ช่วงถนนเป้าหมายและการยืนยันความสัมพันธ์ข้ามเขต',
  'station-to-target relationship and step-free access': 'ความสัมพันธ์จากสถานีถึงจุดหมายและทางไร้ขั้นแบบครบช่วง',
  'media exact-coordinate segment-fit privacy and story review': 'ภาพที่ยืนยันจุดถ่าย ตรงกับช่วงถนน คุ้มครองความเป็นส่วนตัว และเข้ากับเรื่อง',
  'owner and intended grain of Surawong label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าสุรวงศ์ตั้งใจหมายถึง',
  'owner and intended grain of Lak Song label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าหลักสองตั้งใจหมายถึง',
  'owner and intended grain of Asoke-North label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าอโศก-เหนือตั้งใจหมายถึง',
  'owner and intended grain of Uttayan-East label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าอุทยาน-ตะวันออกตั้งใจหมายถึง',
  'owner and intended grain of Eakamai-South label': 'ที่มาของชื่อและขนาดพื้นที่ที่คำว่าเอกมัย-ใต้ตั้งใจหมายถึง',
  'current exact crossing surface and return': 'จุดข้าม สภาพพื้น และทางกลับที่ตรวจครบในวันใช้งาน',
  'current road-side stopping and photography conditions': 'เงื่อนไขการหยุดริมทางและการถ่ายภาพที่ตรวจในวันใช้งาน',
  'owner and intended grain of Klong Mon Klong Jek label': 'เจ้าของชื่อและขนาดของสิ่งที่คำว่า “คลองมอญ–คลองเจ๊ก” ตั้งใจหมายถึง',
  'public right-of-way on each bank and bridge': 'สิทธิ์ผ่านสาธารณะของแต่ละฝั่งคลองและแต่ละสะพาน',
  'current field condition and return': 'สภาพพื้นที่ปัจจุบันและทางกลับที่ตรวจครบตรงจุด',
  'plural local naming validation': 'การยืนยันชื่อจากคนพื้นที่หลายกลุ่มโดยไม่รวมทุกเสียงเป็นหนึ่ง',
  'media exact-coordinate privacy and access review': 'ภาพที่ยืนยันจุดถ่าย ความเป็นส่วนตัว และสิทธิ์เข้าถึงพื้นที่',
  'owner and intended grain of Taling Chan label': 'เจ้าของชื่อและขนาดของสิ่งที่คำว่า “ตลิ่งชัน” ตั้งใจหมายถึง',
  'current market operator and threshold': 'ผู้ดูแลตลาดและธรณีทางเข้าที่เป็นปัจจุบัน',
  'present versus future transit status on build day': 'สถานะขนส่งที่ใช้ได้วันนี้แยกจากโครงการในอนาคต ณ วันตรวจ',
  'media exact-coordinate entity and safeguarding review': 'ภาพที่ยืนยันจุดถ่าย ตรงกับหน่วย และผ่านการคุ้มครองผู้ใช้พื้นที่',
  'current cemetery and exercise-space operator': 'ผู้ดูแลสุสานและพื้นที่ออกกำลังในปัจจุบัน',
  'current threshold opening and ceremony conditions': 'ธรณี เวลาเปิด และเงื่อนไขพิธีในปัจจุบัน',
  'end-to-end respectful arrival and return': 'ทางมาถึงและทางกลับที่ตรวจครบโดยเคารพพื้นที่ความทรงจำ',
  'plural present-day community validation': 'การตรวจความหมายปัจจุบันกับคนหลายกลุ่มโดยไม่สรุปแทนทั้งหมด',
  'media exact-file rights dignity and privacy review': 'ไฟล์ภาพต้นฉบับที่ผ่านสิทธิ์ ศักดิ์ศรี และความเป็นส่วนตัว',
  'owner and provenance of Deves-North label': 'ที่มาและเจ้าของคำว่า “เทเวศร์-เหนือ”',
  'current market operator and exact threshold': 'ผู้ดูแลตลาดและธรณีทางเข้าที่แน่นอนในปัจจุบัน',
  'current public crossings and return': 'ทางข้ามสาธารณะและทางกลับที่ตรวจครบในปัจจุบัน',
  'romanisation and plural local naming validation': 'การตรวจรูปสะกดโรมันและชื่อที่คนหลายกลุ่มใช้จริง',
  'media exact-coordinate vendor privacy and story-fit review': 'ภาพที่ยืนยันจุดถ่าย คุ้มครองความเป็นส่วนตัวของผู้ค้า และเข้ากับเรื่อง',
  'current whole-complex and tenant-hour scope': 'ขอบเขตเวลาเปิดของทั้งตลาดแยกจากเวลาร้านย่อยในปัจจุบัน',
  'current public transit and last-mile crossing': 'ขนส่งสาธารณะและทางข้ามช่วงสุดท้ายที่ตรวจในปัจจุบัน',
  'step-free path service pickup toilets and seating': 'ทางไร้ขั้น จุดรับบริการ ห้องน้ำ และที่นั่งที่ยืนยันการใช้ได้',
  'plural trader and customer perspectives with consent': 'มุมมองของผู้ค้าและลูกค้าหลายคนที่ให้ความยินยอม',
  'media current exact-coordinate rights privacy and worker-respecting fit review': 'ภาพปัจจุบันที่ยืนยันจุดถ่าย สิทธิ์ ความเป็นส่วนตัว และเคารพคนทำงาน',
  'owner and intended meaning of Bang Ki Kang-West label': 'ที่มาของชื่อ “บางขี้แก้ง-ตะวันตก” ผู้ใช้ชื่อนี้ และสิ่งที่คำว่าตะวันตกตั้งใจแบ่ง',
  'exact current public bank crossing surface and return for Bang Ki Kang-West': 'ฝั่งคลอง จุดข้าม พื้นผิว และทางกลับที่เป็นทางสาธารณะตลอดช่วงของบางขี้แก้ง-ตะวันตกในวันตรวจ',
  'plural resident worker and waterway-steward naming validation for Bang Ki Kang-West': 'การยืนยันการสะกดและขนาดพื้นที่บางขี้แก้ง-ตะวันตกจากคนอยู่ คนทำงาน และผู้ดูแลทางน้ำหลายฝ่าย',
  'current observed canal-bank access and mobility conditions for Bang Ki Kang-West': 'สภาพการเข้าถึงริมคลองและการเคลื่อนที่ของบางขี้แก้ง-ตะวันตกที่สำรวจสดทั้งขาไปและขากลับ',
  'media exact-coordinate privacy and story-fit review for Bang Ki Kang-West': 'ภาพบางขี้แก้ง-ตะวันตกที่ยืนยันจุดถ่าย ความเป็นส่วนตัว สิทธิ์เข้าถึง และความตรงกับเรื่อง',
  'owner and intended meaning of Bang Kunnon-South label': 'ที่มาของชื่อ “บางขุนนนท์-ใต้” ผู้ใช้ชื่อนี้ และสิ่งที่คำว่าใต้ตั้งใจแบ่ง',
  'continuous current footpath and crossings on Bang Khun Non Road project section': 'ทางเท้าและจุดข้ามที่ต่อเนื่องตลอดช่วงโครงการถนนบางขุนนนท์ซึ่งตรวจหลังรายงาน 21 กรกฎาคม 2569',
  'day-of construction surface detour and return for Bang Khun Non-South target': 'พื้นผิว ทางเบี่ยงระหว่างก่อสร้าง และทางกลับของจุดหมายบางขุนนนท์-ใต้ในวันใช้งานจริง',
  'current temple thresholds opening and photography permission in Bang Khun Non event venues': 'ธรณี เวลาเปิด และการอนุญาตเข้า–ถ่ายภาพของวัดแต่ละแห่งที่เคยอยู่ในกิจกรรมบางขุนนนท์',
  'media exact-coordinate privacy and story-fit review for Bang Khun Non-South': 'ภาพบางขุนนนท์-ใต้ที่ยืนยันจุดถ่าย ความเป็นส่วนตัว สิทธิ์เข้าถึง และความตรงกับเรื่อง',
  'owner and intended entity behind unsuffixed Bang Ken label': 'หน่วยที่ป้าย “Bang Ken” ตั้งใจหมายถึง และหน่วยงานหรือผู้ใช้ชื่อซึ่งยืนยันชื่อเต็มนั้น',
  'plural local validation of Bang Ken Bang Khen Bangkhen spellings': 'การตรวจว่า Bang Ken, Bang Khen และ Bangkhen ใช้กับชื่อเต็มใด โดยถามผู้ดูแลและคนพื้นที่หลายฝ่าย',
  'current threshold and opening for selected Bang Khen institution': 'ธรณี ทางเข้า และเวลาเปิดปัจจุบันของสถาบันบางเขนที่เลือกอย่างเจาะจง',
  'end-to-end arrival crossing and return for selected Bang Khen entity': 'จุดมาถึง ทางข้าม และทางกลับที่ตรวจครบสำหรับหน่วยบางเขนซึ่งเลือกแล้ว',
  'media exact-file and selected-entity fit for Bang Ken': 'ไฟล์ภาพต้นฉบับที่ตรงกับหน่วยบางเขนซึ่งเลือก ผ่านสิทธิ์ ตำแหน่ง และความเป็นส่วนตัว',
  'owner and intended rail entity behind Bang Ken SRT label': 'สถานี ฝั่งรับส่ง หรือหน่วยรถไฟที่ป้าย “Bang Ken SRT” ตั้งใจหมายถึง พร้อมผู้รับผิดชอบชื่อ',
  'current exit side crossing surface and return at selected SRT station': 'ฝั่งทางออก จุดข้าม พื้นผิว และทางกลับที่ตรวจปัจจุบันของสถานีรถไฟซึ่งเลือกแล้ว',
  'current threshold and opening for selected nearby institution': 'ธรณี ทางเข้า เวลาเปิด และสิทธิ์ผ่านปัจจุบันของสถาบันใกล้สถานีที่เลือก',
  'plural resident worker operator validation of station-area meaning': 'การยืนยันความหมายของพื้นที่รอบสถานีจากผู้ให้บริการ คนอยู่ และคนทำงานหลายฝ่ายโดยไม่รวมเสียงแทนกัน',
  'media exact-file and rail-entity fit for Bang Ken SRT': 'ไฟล์ภาพต้นฉบับที่ตรงกับหน่วยรถไฟของ Bang Ken SRT ผ่านสิทธิ์ ตำแหน่ง ความเป็นส่วนตัว และความเข้ากับเรื่อง',
  'owner and intended entity behind unsuffixed Bang Son label': 'หน่วยที่ป้าย “บางซ่อน” ตั้งใจหมายถึง และผู้ดูแลหรือผู้ใช้ชื่อซึ่งยืนยันชื่อเต็มนั้น',
  'current market or institution threshold and opening for selected Bang Son target': 'ธรณี ทางเข้า และเวลาเปิดปัจจุบันของตลาดหรือสถาบันบางซ่อนที่เลือกอย่างเจาะจง',
  'end-to-end arrival interchange crossing and return for selected Bang Son target': 'จุดมาถึง จุดเชื่อมระบบ ทางข้าม และทางกลับที่ตรวจครบสำหรับจุดหมายบางซ่อนซึ่งเลือกแล้ว',
  'plural resident trader worker validation of present-day Bang Son meaning': 'การตรวจความหมายบางซ่อนในปัจจุบันกับคนอยู่ ผู้ค้า และคนทำงานหลายฝ่ายโดยไม่ใช้ชื่อตำบลเดิมแทน',
  'media exact-coordinate privacy and selected-entity fit for Bang Son': 'ภาพบางซ่อนที่ยืนยันจุดถ่าย ตรงกับหน่วยซึ่งเลือก ผ่านความเป็นส่วนตัวและความเข้ากับเรื่อง',
}
const makeQuality = (spec) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence: ['entity_resolution_pack', 'field_verification_pack'].includes(spec.outputType) ? 'low' : 'medium',
  strengthsTh: [
    'แยกสิ่งที่หลักฐานยืนยันออกจากสิ่งที่ยังต้องตรวจสดอย่างชัดเจน',
    'ข้อเขียนภาษาไทยและอังกฤษผูกกับแหล่งและตำแหน่งหลักฐานเดียวกัน',
    'งดเส้นทาง ระยะเวลา เวลาเปิด หรือภาพหลักทุกครั้งที่หลักฐานยังไม่พอ',
  ],
  gaps: spec.unresolvedGaps.map((gap, index) => ({ code: `${waveLower}_gap_${index + 1}`, severity: 'high', status: 'open', descriptionTh: gapThai[gap] || gap, riskTh: 'อาจทำให้ผู้อ่านตัดสินใจผิดหรือรบกวนการใช้พื้นที่จริง', neededEvidenceTh: 'คำยืนยันปัจจุบันจากเจ้าของข้อมูลหรือการสำรวจตรงที่มีวันที่และวิธีตรวจ' })),
  nextActionsTh: spec.unresolvedGaps.slice(0, 4).map((gap) => `ตรวจต่อ: ${gapThai[gap] || gap}`),
  indexedPublicationBlocked: true,
})

const mediaRevalidationFor = (localeId) => {
  const prior = mediaCarryforwardById.get(localeId) || null
  return {
    mediaAssets: [],
    hero: null,
    selectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: prior ? 'withheld_after_full_revalidation' : 'not_in_carryforward_baseline_no_fresh_candidate_passed',
      priorHeroDisposition: prior ? 'withheld_after_revalidation' : 'not_in_35_carryforward_baseline',
      priorHero: prior ? {
        sourcePageUrl: prior.priorHero?.sourceUrl || null,
        directImageUrl: prior.priorHero?.url || null,
        credit: prior.priorHero?.credit || null,
        licenseUrl: prior.priorHero?.licenseUrl || null,
        carryforwardStatus: prior.carryforwardStatus,
        automaticDisplayAllowed: prior.automaticDisplayAllowed,
      } : null,
      failedGates: prior
        ? ['currentness_2020_predates_present_construction', 'story_fit_worker_centred_trade_and_current_route']
        : ['entity_identity', 'exact_camera_coordinate_and_containment', 'story_fit'],
      note: prior
        ? 'The exact prior candidate Pratu_Nam_intersection.jpg was re-opened as a candidate, not an approval. Its 2020 junction view predates the present construction condition and does not represent the worker-centred trade story or prove a current route. It remains withheld; no asset or hero was promoted.'
        : 'The 35-image carry-forward inventory contains no row for this locale. Fresh repository and official-social searches did not produce an exact original whose rights, dimensions, capture date, camera coordinate, ring-aware containment, privacy, crop, currentness and entity-specific story fit all passed. No asset or hero was promoted.',
    },
  }
}

const buildOne = async (spec) => {
  const boundary = await copyAndVerifyBoundary(spec)
  const geometryPoiReceipt = await geometryPoiDiscoveryFor(spec, boundary)
  if (geometryPoiReceipt) spec = { ...spec, attempts: [...spec.attempts, geometryPoiReceipt.attempt] }
  const spatialDiscoveryRow = waveLower === 'c11' ? c11SpatialById.get(spec.locale.id) : null
  if (waveLower === 'c11') {
    if (!spatialDiscoveryRow) throw new Error(`${spec.locale.slug}: C11 spatial-discovery row missing`)
    if (spatialDiscoveryRow.boundary?.sha256 !== boundary.sha256) throw new Error(`${spec.locale.slug}: C11 spatial-discovery boundary SHA mismatch`)
    if (spatialDiscoveryRow.boundary?.geometryType !== 'MultiPolygon') throw new Error(`${spec.locale.slug}: C11 spatial discovery is not MultiPolygon-aware`)
    if (spatialDiscoveryRow.boundary?.componentCount !== boundary.shape.componentCount || spatialDiscoveryRow.boundary?.holeCount !== boundary.shape.holeCount) {
      throw new Error(`${spec.locale.slug}: C11 spatial-discovery shape mismatch`)
    }
    if (!['none_map_discovery_did_not_resolve_label_owner_or_intended_grain'].includes(spatialDiscoveryRow.entityResolutionChange)) {
      throw new Error(`${spec.locale.slug}: map discovery must not silently resolve the editorial entity`)
    }
    const relationTotal = Object.values(spatialDiscoveryRow.relationCounts || {}).reduce((sum, value) => sum + value, 0)
    if (relationTotal !== spatialDiscoveryRow.candidateCount || spatialDiscoveryRow.candidates?.length !== spatialDiscoveryRow.candidateCount) {
      throw new Error(`${spec.locale.slug}: C11 spatial relation counts do not reconcile`)
    }
  }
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
    : effectiveSpec.outputType === 'field_verification_pack'
      ? { kind: 'field_verification_pack', publicSeed: buildThaiFieldSeed(effectiveSpec) }
      : { kind: 'source_limited_planning_draft', supportedModules: buildThaiSourceModules(effectiveSpec), limitationsTh: effectiveSpec.limitationsTh }
  const english = buildEnglishLocalization({ localeId: spec.locale.id, thaiBody, mappedClaims: claims })
  if (heroSelected && Array.isArray(english.limitations)) {
    english.limitations = english.limitations.filter((row) => !row.startsWith('No hero image'))
    if (english.supportedModules?.story) english.supportedModules.story.honestNote = english.limitations.join(' ')
  }
  thaiBody.localizedContent = { en: english }
  const status = {
    outputType: spec.outputType,
    rendererVariant: spec.outputType === 'entity_resolution_pack' ? 'entity_resolution' : spec.outputType === 'field_verification_pack' ? 'field_verification' : 'source_limited',
    editorialReadiness: spec.outputType === 'entity_resolution_pack' ? 'entity_resolution' : spec.outputType === 'field_verification_pack' ? 'field_verification' : 'source_limited',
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
        ? ['ผู้อ่านที่ต้องแยกชื่อ จุดหมาย และขนาดของพื้นที่ให้ชัดก่อนวางแผน', 'คนมีเวลาหรือข้อจำกัดการเดินที่ควรได้รับคำเตือนตรง ๆ แทนคำแนะนำที่เดาจากชื่อคล้ายกัน']
        : spec.outputType === 'field_verification_pack'
          ? ['นักเดินทางอิสระแบบไม่ใช้รถที่ต้องแยกจุดหมายก่อนออกเดินทาง', 'คนที่ต้องพึ่งทางข้ามและทางกลับซึ่งตรวจสภาพของวันจริงแล้ว']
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
      sources: publicSources.map(projectSource),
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
    boundaryPolicy: { allowedMeaning: 'versioned reference boundary for search containment and point checks', excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus', 'temple ownership or sacred-zone boundary'], publicationAuthorizedForThisWorkingDraft: false, indexPolicy: 'noindex', selectedAnchorPolicy: `no selected anchors in ${waveUpper}` },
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
    stopDecision: { status: spec.outputType === 'entity_resolution_pack' ? 'stop_for_documented_entity_resolution_pack' : spec.outputType === 'field_verification_pack' ? 'stop_for_documented_field_verification_pack' : 'stop_for_evidence_bound_source_limited_draft', reason: 'Opened pages support a bounded identity/story draft, while unresolved current access and field conditions remain explicit; channel exhaustion and saturation are not claimed.', r5Triggered: true, r5Reason: 'The remaining decisions require direct owner confirmation, current observation or an exact media file review.' },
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
    generationMode: spec.outputType === 'entity_resolution_pack' ? 'evidence_bound_resolution_prewrite_no_route' : spec.outputType === 'field_verification_pack' ? 'evidence_bound_field_verification_prewrite_no_route' : 'evidence_bound_source_limited_prewrite_no_route',
    editorialTrialMethod: 'manual_place_specific_competing_trials',
    ...spec.prewriting,
    experienceInventory: candidates.map((candidate) => ({ candidateId: candidate.candidateId, name: candidate.name, basket: candidate.basket, visitorUse: candidate.visitorUse, boundaryRelation: candidate.boundary.relation, routeAnchor: false, sourceIds: candidate.sourceIds, claimIds: candidate.claimIds })),
    draftGate: { status: 'pass', reason: spec.outputType === 'entity_resolution_pack' ? 'Evidence is sufficient only for the bounded entity-resolution draft and its explicit missing decisions.' : spec.outputType === 'field_verification_pack' ? 'Evidence is sufficient only for the bounded field-verification pack; current thresholds, crossings, surfaces and return remain unresolved.' : 'Evidence is sufficient for bounded reader prose and non-route planning primitives, not for a route, duration, access promise or publication.', publicDraftAuthorized: false, requiredDraftMode: spec.outputType, unresolvedBeforePublication: effectiveSpec.unresolvedGaps },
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
  if (spatialDiscoveryRow) {
    sidecars['spatial-discovery.json'] = envelope('citywiki-c11-ring-assisted-spatial-discovery-locale-v1', spec.locale.id, {
      method: c11SpatialDiscovery.method,
      ...spatialDiscoveryRow,
      safeguards: {
        discoveryLeadOnly: true,
        provesEntityIdentity: false,
        provesOfficialBoundary: false,
        provesCommunityBoundary: false,
        provesHistory: false,
        provesConsensus: false,
        provesCurrentOperation: false,
        provesAccessOrRoute: false,
        selectedPublicAnchorCount: 0,
      },
    })
  }
  if (geometryPoiReceipt) sidecars['geometry-poi-discovery-receipt.json'] = geometryPoiReceipt.binding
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
  `scripts/wave-${waveLower}-specs.mjs`,
  `scripts/wave-${waveLower}-editorial-trials.mjs`,
  `scripts/wave-${waveLower}-localizations.mjs`,
  `scripts/build-wave-${waveLower}-research.mjs`,
  'scripts/research-attempt-receipts-v1.mjs',
  'scripts/verify-working-boundary-package.mjs',
  'scripts/audit-editorial-trial-integrity.mjs',
  'scripts/audit-research-attempt-semantics.mjs',
  'scripts/audit-reader-decision-bindings.mjs',
  'scripts/audit-reader-noticing-respect.mjs',
  'scripts/audit-reader-storytelling-quality.mjs',
  'scripts/audit-media-carryforward.mjs',
  `scripts/audit-${waveLower}-entity-noticing-respect.mjs`,
  `scripts/audit-${waveLower}-media.mjs`,
  'scripts/audit-research-integrity-strict.mjs',
  'scripts/audit-public-projections.mjs',
  'scripts/audit-research-adequacy.mjs',
  'scripts/audit-research-spatial.mjs',
  `scripts/audit-wave-${waveLower}.mjs`,
  `scripts/build-wave-${waveLower}-handoff.mjs`,
  `tests/${waveLower}-entity-resolution-contract.test.mjs`,
]
if (waveLower === 'c11') scriptFiles.push('scripts/build-c11-spatial-discovery.mjs')
if (waveLower !== 'c15') {
  scriptFiles.push(
    'scripts/build-wave-c15-research.mjs',
    'scripts/audit-c15-entity-noticing-respect.mjs',
    'scripts/audit-c15-media.mjs',
  )
}
const manifest = {
  schemaVersion: `citywiki-wave-${waveLower}-build-manifest-v1`,
  releaseId,
  generatedAt,
  cohort: waveUpper,
  localeCount: built.length,
  fixedDistribution: {
    entity_resolution_pack: specs.filter((spec) => spec.outputType === 'entity_resolution_pack').length,
    field_verification_pack: specs.filter((spec) => spec.outputType === 'field_verification_pack').length,
    source_limited_planning_draft: specs.filter((spec) => spec.outputType === 'source_limited_planning_draft').length,
  },
  promptBindings: {
    mayV2Sha256: promptSourceBindings.mayV2.sha256,
    cityWikiV24Sha256: promptSourceBindings.cityWikiV24.sha256,
    productBriefV03Sha256: promptSourceBindings.productBriefV03.sha256,
    jsonImplementationPlanSha256: promptSourceBindings.jsonImplementationPlan.sha256,
    cityWikiDesignSystemV10Sha256: promptSourceBindings.cityWikiDesignSystemV10.sha256,
    jsonOutputAddendumV1Sha256: promptSourceBindings.jsonOutputAddendumV1.sha256,
    sourceFiles: promptSourceBindings,
    jsonPhaseScopeSha256: scopeSha256,
  },
  contractBindings: {
    readerDecisionEvidenceBindingV1Sha256: '2eb3bf8714ee03a80de1bd207e72bff1d06f6c030cd1f0a90a8be5e56d9eec27',
    readerDecisionAuditSha256: '8cd16b29eeec18f3c19c74598e84447e81014ea55c78f3ff51b71cd10e718bc6',
    readerNoticingRespectEvidenceV1Sha256: '132ef6fdcb7e3c085827109c0fe81c81af016d4ef0438be9efc4182920f008e5',
    readerStorytellingQualityV1Sha256: '10af20efe0c1e625cb6eae9ce69d50cc543b66c84189819e8983b6c395cd3698',
    [`${waveLower}EntityNoticingRespectEvidenceV1Sha256`]: sha256(await readFile(path.join(releaseRoot, `contracts/${waveLower}-entity-noticing-respect-evidence-v1.json`))),
    mediaCarryforwardRevalidationV1Sha256: '1261978a98674f939dbe35eb9ff9e988950893d3b919f04ec074e8825d43c60f',
    releaseContractSha256: 'aab17393028d15e600efdb542b467a75c1f4b016d3836578dcb10df218cd3345',
    ...(waveLower === 'c11' ? { c11RingAssistedSpatialDiscoveryInputSha256: sha256(await readFile(c11SpatialDiscoveryFile)) } : {}),
    ...(['c12', 'c13'].includes(waveLower) ? { geometryRingPoiDiscoveryChecksumsSha256: sha256(await readFile(path.join(geometryPoiDiscoveryRoot, 'checksums.sha256'))) } : {}),
    ...(waveLower === 'c12' ? { c12GeometryPoiAttemptReceiptsSha256: sha256(await readFile(c12GeometryPoiAttemptReceiptsFile)) } : {}),
  },
  policy: { activationStatus: 'not_active', indexPolicy: 'noindex', publicationAuthorized: false, saturationClaimed: false, independentPassClaim: false, safeToPromote: false },
  boundaryPolicy: 'Exact promoted public boundary bytes are copied; geometry is independently deep-compared with the matching strict-source feature; internal raw provenance fields are excluded.',
  locales: built.map((row) => ({ localeId: row.spec.locale.id, rank: row.spec.locale.rank, slug: row.spec.locale.slug, outputType: row.spec.outputType, openedSourceCount: row.spec.sources.length, claimCount: row.spec.claims.length, planningPrimitiveCount: row.sidecars['candidate-ledger.json'].candidates.length, selectedAnchorCount: 0, routeStopCount: 0, recommendedDuration: null, mediaAssetCount: row.sidecars['media-ledger.json'].mediaAssets.length, selectedHeroCount: row.sidecars['media-ledger.json'].mediaAssets.filter((asset) => asset.status === 'selected_hero_internal').length, boundarySha256: row.boundary.sha256, boundaryShape: row.boundary.shape, promotedByteMatch: true, strictGeometryMatch: true, saturationReached: false, ...(row.sidecars['spatial-discovery.json'] ? { spatialDiscoveryCandidateCount: row.sidecars['spatial-discovery.json'].candidateCount, spatialRelationCounts: row.sidecars['spatial-discovery.json'].relationCounts, spatialEntityResolutionChange: row.sidecars['spatial-discovery.json'].entityResolutionChange } : {}), ...(row.sidecars['geometry-poi-discovery-receipt.json'] ? { geometryPoiRelationCounts: row.sidecars['geometry-poi-discovery-receipt.json'].relationCounts, geometryPoiCanonicalFollowupCount: row.sidecars['geometry-poi-discovery-receipt.json'].canonicalFollowupBindings.length } : {}) })),
  scripts: await Promise.all(scriptFiles.map(async (file) => ({ path: file, sha256: sha256(await readFile(path.join(projectRoot, file))) }))),
  artifacts: artifactRows,
  mechanicalBuildCompleted: true,
  independentReviewRequired: true,
}
const manifestFile = path.join(releaseRoot, `qa/wave-${waveLower}-build-manifest.json`)
await mkdir(path.dirname(manifestFile), { recursive: true })
await writeFile(manifestFile, serialize(manifest), 'utf8')

console.log(JSON.stringify({ releaseId, localeCount: built.length, manifestFile, artifacts: artifactRows.length, locales: manifest.locales }, null, 2))
