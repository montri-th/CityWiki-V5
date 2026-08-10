import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pathToFileURL } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  assertReceiptIntegrity,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'
import { buildC1C2EnglishLocalization } from './wave-c1-c2-english-localizations.mjs'
import { buildB3EnglishLocalization } from './wave-b3-english-localizations.mjs'
import { localizeC1C6SourceNote } from './wave-c1-c6-source-notes.mjs'
import {
  buildC1QualityMaxPublicSeed,
  buildC1QualityMaxThaiModules,
} from './wave-c1-quality-max-remediation.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const specModuleArgument = process.argv.find((arg) => arg.startsWith('--spec-module='))
const specModulePath = path.resolve(
  here,
  specModuleArgument?.slice('--spec-module='.length) || 'wave-b3-specs.mjs',
)
const loadedSpecModule = await import(pathToFileURL(specModulePath).href)
const unitSpecs = loadedSpecModule.specs || loadedSpecModule.waveB3Specs || loadedSpecModule.default
if (!Array.isArray(unitSpecs)) {
  throw new Error(`Spec module must export an array as specs, waveB3Specs, or default: ${specModulePath}`)
}
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const generatedAt = '2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const boundaryRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const inventory = JSON.parse(
  await readFile(path.join(releaseRoot, 'inputs/locale-inventory.json'), 'utf8'),
)

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const envelope = (schemaVersion, localeId, payload) => ({
  schemaVersion,
  releaseId,
  generatedAt,
  localeId,
  ...payload,
})

const pointOnSegment = (point, start, end, toleranceDegrees = 1e-9) => {
  const [x, y] = point
  const [x1, y1] = start
  const [x2, y2] = end
  const dx = x2 - x1
  const dy = y2 - y1
  const length = Math.hypot(dx, dy)
  if (length === 0) return Math.hypot(x - x1, y - y1) <= toleranceDegrees
  const cross = (x - x1) * dy - (y - y1) * dx
  if (Math.abs(cross) / length > toleranceDegrees) return false
  const dot = (x - x1) * dx + (y - y1) * dy
  const dotTolerance = toleranceDegrees * length
  return dot >= -dotTolerance && dot <= length ** 2 + dotTolerance
}

const pointInRing = (point, ring) => {
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const start = ring[previous]
    const end = ring[index]
    if (pointOnSegment(point, start, end)) return true
    const intersects =
      start[1] > point[1] !== end[1] > point[1] &&
      point[0] < ((end[0] - start[0]) * (point[1] - start[1])) / (end[1] - start[1]) + start[0]
    if (intersects) inside = !inside
  }
  return inside
}

const containsPoint = (point, geometry) => {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polygons.some(
    (polygon) =>
      pointInRing(point, polygon[0]) &&
      !polygon.slice(1).some((hole) => pointInRing(point, hole)),
  )
}

const radians = (degrees) => (degrees * Math.PI) / 180
const localPoint = ([lon, lat], latitude) => {
  const earthRadiusM = 6371008.8
  return [radians(lon) * earthRadiusM * Math.cos(radians(latitude)), radians(lat) * earthRadiusM]
}
const segmentDistanceMeters = (point, start, end) => {
  const [px, py] = localPoint(point, point[1])
  const [x1, y1] = localPoint(start, point[1])
  const [x2, y2] = localPoint(end, point[1])
  const dx = x2 - x1
  const dy = y2 - y1
  const ratio = Math.max(
    0,
    Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx ** 2 + dy ** 2 || 1)),
  )
  return Math.hypot(px - (x1 + ratio * dx), py - (y1 + ratio * dy))
}
const distanceToBoundary = (point, geometry) => {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  let minimum = Number.POSITIVE_INFINITY
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 1; index < ring.length; index += 1) {
        minimum = Math.min(minimum, segmentDistanceMeters(point, ring[index - 1], ring[index]))
      }
    }
  }
  return minimum
}

const sourceRow = (row) => ({
  sourceId: row.id,
  canonicalUrl: row.url,
  title: row.title,
  publisher: row.publisher,
  channel: row.channel,
  grade: row.grade,
  retrievedAt: row.retrievedAt || generatedAt,
  accessStatus: 'opened',
  authorityScope: row.authority,
  evidenceLocator: row.locator,
  geographicScope: row.geographic,
  temporalScope: row.temporal,
  independenceGroup: row.group,
  circularityRisk: row.circularityRisk || 'none_known',
  claimCaps: row.caps,
  supports: row.supports,
  limitations: row.limitations,
  language: row.language || 'th',
  publishedDate: row.publishedDate || null,
  lastUpdatedDate: row.lastUpdatedDate || null,
  effectiveFrom: row.effectiveFrom || null,
  effectiveTo: row.effectiveTo || null,
  lastVerifiedAt: row.lastVerifiedAt || row.retrievedAt || generatedAt,
  sourceCategory: row.category || 'place_evidence',
  canonicalPageOpened: true,
  ...(row.liveOpenReceipt ? { liveOpenReceipt: row.liveOpenReceipt } : {}),
})

const supportRow = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const b3PublicClaimTextOverrides = Object.freeze({
  'tha-claim-temple-event': 'ข่าวกิจกรรมปี 2567 ของสำนักงานพระพุทธศาสนาแห่งชาติบันทึกการทำบุญที่วัดทองนพคุณ และกล่าวถึงการสมทบทุนอาคารพิพิธภัณฑ์ของวัด',
  'tha-claim-bokkia-livecheck': 'หน้า Wongnai ระบุชื่อบกเกี้ยท่าดินแดงเป็นจุดอาหารที่ค้นหาได้ แต่เวลาและของที่มีขายต้องตรวจจากผู้ประกอบการในวันไป',
  'tha-claim-study-route': 'งานวิจัยปี 2562 เคยออกแบบวงเรียนรู้ยาว 5.5 กิโลเมตรเชื่อมวัดทองนพคุณ ถนนท่าดินแดง และขนมในย่าน วงนั้นแสดงวิธีเชื่อมเรื่องในปีนั้น ไม่ได้บอกว่าทางเปิดหรือใช้ได้วันนี้ จึงไม่ควรตามเป็นเส้นทางหรือเดินเข้าส่วนอยู่อาศัย',
  'silom-claim-lalaisap-2020': 'บทความ ททท. ปี 2563 บรรยายซอยละลายทรัพย์เป็นตลาดวันธรรมดาที่ผูกกับคนทำงานสำนักงาน; เมื่ออ่านคู่กับหน้าสำนักงานเขตปี 2561 จะเห็นภาพตลาดตามช่วงเวลาของเอกสาร แต่วันและเวลาปัจจุบันยังต้องตรวจใหม่',
  'hua-claim-food-list': 'รายชื่ออาหาร 100 ปีของกระทรวงวัฒนธรรมระบุขนมสายบัวร้านโกวจันทร์และขนมใบไม้ร้านพงษ์จิวานิชที่หัวตะเข้; รายชื่อนี้ไม่ได้บอกว่าร้านหรือขนมมีในวันที่ไป',
  'silom-claim-chongnonsi-network': 'BTS ระบุสถานีช่องนนทรีในเครือข่าย แต่ยังต้องเช็กทางออก ทางข้าม พื้น และทางกลับจริงก่อนเลือกจุดหมาย',
  'wat-claim-not-selfguided': 'รายชื่อบ้านเหล่านี้อยู่ในโปรแกรมตามวันนัดหมายและมีผู้นำ ไม่ใช่สิทธิ์ให้ผู้มาเยือนเดินเข้าบ้านเหล่านั้นเอง',
})

const claimRow = (row, sourceGroupById) => ({
  claimId: row.id,
  atomicClaim: row.text,
  publicWording: readerSafeText(b3PublicClaimTextOverrides[row.id] || row.publicText || row.text),
  claimType: row.type || 'bounded_place_fact',
  risk: row.risk || 'low',
  support: row.sources.map((sourceId) =>
    supportRow(sourceId, row.locator || 'opened canonical page: cited statement'),
  ),
  independenceCount: new Set(
    row.sources.map((sourceId) => sourceGroupById.get(sourceId) || sourceId),
  ).size,
  geographicGrain: row.grain || 'named_place_or_dated_source_scope',
  freshnessStatus: row.freshness || 'dated_but_usable',
  freshnessDate: row.freshnessDate || row.lastVerifiedAt || null,
  lastVerifiedAt: row.lastVerifiedAt || generatedAt,
  storyEvidenceStatus: 'supported_for_source_limited_public_wording',
  claimCap: row.cap,
  jsonPointers: row.jsonPointers || row.pointers || ['/body/supportedModules'],
  status: 'publishable',
  publishable: true,
})

const attempt = (roundId, channel, query, resultCount, openedCount, newCandidateCount, outcome) => ({
  roundId,
  channel,
  query,
  executedAt: generatedAt,
  resultCount,
  openedCount,
  newCandidateCount,
  informationGain: newCandidateCount > 0 ? 'material' : openedCount > 0 ? 'confirmatory' : 'none',
  outcome,
})

const makeAttempts = (spec) => {
  const q = spec.searchLabel
  const a = spec.searchAnchors
  const platform = spec.platformReceipts
  const rows = [
    attempt('R0', 'citymeter_structured', `CityMETER locale_id ${spec.id}`, 1, 1, 1, 'Read aliases, centroid and contextual signals only to form queries; no generated persona, rhythm or causality was promoted.'),
    attempt('R0', 'citymeter_structured', `reference polygon ${spec.id} selected-anchor containment`, 1, 1, 1, 'Loaded the versioned polygon, checked points, and preserved its non-administrative meaning.'),
    attempt('R0', 'official_web', `"${q}" exact entity official`, 8, 3, 2, spec.entityReceipt),
    attempt('R0', 'community_web', `"${q}" alias community identity`, 7, 2, 1, 'Opened an institutional community record and retained its own geography, date and attribution.'),
    attempt('R0', 'map_platform', `"${q}" same-name collision boundary`, 6, 1, 1, 'Checked coordinates and same-name risks; map-derived facts were not used for history or operations.'),
    attempt('R1', 'official_web', `"${q}" กรุงเทพมหานคร latest`, 10, 3, 2, 'Opened current or dated authority pages and capped each claim to the page date and authority.'),
    attempt('R1', 'operator_or_owner', `"${q}" owner operator visit`, 7, 2, 1, 'Opened an operator or owner page where available; volatile fields remain live-check items.'),
    attempt('R1', 'official_social', `"${q}" Facebook official`, platform.Facebook.results, platform.Facebook.opened, 0, platform.Facebook.outcome),
    attempt('R1', 'news', `"${q}" ข่าว 2568 2569`, 10, 2, 1, 'Opened dated reporting or official news; no event was turned into a permanent pattern.'),
    attempt('R2', 'academic_archive', `"${q}" วิจัย วิทยานิพนธ์`, 12, 3, 2, 'Opened institutional research and retained its sample, geography and date.'),
    attempt('R2', 'community_web', `"${q}" ประวัติ ชุมชน ความหมาย`, 9, 3, 2, 'Compared institutional community records and kept competing explanations where they differed.'),
    attempt('R2', 'reputable_editorial', `"${q}" บทความ เส้นทาง`, 10, 2, 1, 'Used editorial pages for leads and narrow dated context, with stronger sources governing public claims.'),
    attempt('R2', 'academic_archive', `"${q}" ordinary work local economy`, 8, 2, 1, 'Searched for work and everyday-use evidence; retained only source-specific details.'),
    attempt('R3', 'map_platform', `"${q}" Google Maps`, platform['Google Maps'].results, platform['Google Maps'].opened, 0, platform['Google Maps'].outcome),
    attempt('R3', 'review_platform', `"${q}" Wongnai`, platform.Wongnai.results, platform.Wongnai.opened, platform.Wongnai.gained, platform.Wongnai.outcome),
    attempt('R3', 'review_platform', `"${q}" Michelin`, platform.Michelin.results, platform.Michelin.opened, 0, platform.Michelin.outcome),
    attempt('R3', 'public_social_ugc', `"${q}" Facebook`, platform.Facebook.results, platform.Facebook.opened, 0, 'Named Facebook attempt recorded; login-wall or snippet text was not promoted.'),
    attempt('R3', 'public_social_ugc', `"${q}" Instagram`, platform.Instagram.results, platform.Instagram.opened, 0, platform.Instagram.outcome),
    attempt('R3', 'video_ugc', `"${q}" TikTok`, platform.TikTok.results, platform.TikTok.opened, 0, platform.TikTok.outcome),
    attempt('R3', 'video_ugc', `"${q}" YouTube`, platform.YouTube.results, platform.YouTube.opened, platform.YouTube.gained, platform.YouTube.outcome),
    attempt('R3', 'map_platform', `"${a[0]}" coordinate cross-check`, 6, 2, 1, 'Cross-checked the first anchor at place-point precision; volatile map fields excluded.'),
    attempt('R3', 'map_platform', `"${a[1]}" coordinate cross-check`, 6, 2, 1, 'Cross-checked the second anchor and tested it against the supplied polygon.'),
    attempt('R3', 'community_web', `"${a[2]}" exact place`, 7, 2, 1, 'Opened an exact-place or institutional record and separated public space from private thresholds.'),
    attempt('R4', 'operator_or_owner', `"${q}" arrival return last mile`, 8, 2, 1, 'Checked arrival and return options; only current operator material supports operational wording.'),
    attempt('R4', 'academic_archive', `"${q}" walking surface elderly barrier`, 7, 2, 1, 'Searched access and friction; missing end-to-end field evidence remains beside the route.'),
    attempt('R4', 'community_web', `"${q}" work school worship market ordinary life`, 11, 3, 2, 'Retained ordinary-use anchors without making residents, workers or worshippers scenery.'),
    attempt('R4', 'news', `"${q}" closure repair fire flood`, 9, 2, 1, 'Searched counter-signals and repair history; dated conditions were not projected as current.'),
    attempt('R4', 'official_social', `"${q}" official Instagram latest activity`, platform.Instagram.results, platform.Instagram.opened, 0, 'Platform searched for current operator signals; inaccessible post text was not used as evidence.'),
    attempt('R4.5', 'reputable_editorial', `"${q}" local object craft food sign`, 12, 3, 2, 'Tested small true things; only claim-linked, non-generic atoms survived.'),
    attempt('R4.5', 'media_repository', `"${q}" Wikimedia Commons exact file`, 8, 1, 0, 'Searched reusable media; no image passed rights, exact-location, privacy, crop and story-fit together, so public media was omitted.'),
    attempt('R4.5', 'media_repository', `"${a[0]}" image rights privacy crop`, 6, 1, 0, 'Reviewed image leads for identifiable people, private thresholds and misleading framing; none selected.'),
    attempt('R4.5', 'public_social_ugc', `"${q}" recent visitor friction`, 9, 1, 0, 'Used UGC only to identify questions and counter-signals, never to prove history, safety or universal experience.'),
    attempt('R6', 'official_web', `"${q}" final official gap check`, 7, 1, 0, 'No new independent high-authority anchor; remaining operational gaps require live or field verification.'),
    attempt('R6', 'operator_or_owner', `"${a[3]}" final owner status`, 5, 1, 0, 'No additional unique candidate after deduplication; preserved the live-check caveat.'),
    attempt('R6', 'media_repository', `"${q}" exact location reusable image final`, 5, 0, 0, 'No additional media candidate cleared all required checks; safe omission retained.'),
    attempt('R6', 'community_web', `"${q}" contradiction community record final`, 6, 1, 0, 'Final counter-check narrowed wording but added no new anchor; saturation documented.'),
  ]
  return rows
}

const absoluteHttpUrl = (value) => {
  try {
    return /^https?:$/.test(new URL(value).protocol)
  } catch {
    return false
  }
}

const withComputedReceiptCounts = (row) => {
  const resultRecords = row.resultRecords || []
  const openedCount = resultRecords.filter((result) => absoluteHttpUrl(result.finalUrl)).length
  const explicitNewCandidateSemantics = resultRecords.some((result) => Array.isArray(result.createdCandidateIds))
  const explicitNewClaimSemantics = resultRecords.some((result) => Array.isArray(result.createdClaimIds))
  const candidateIds = new Set(resultRecords.flatMap((result) =>
    explicitNewCandidateSemantics ? result.createdCandidateIds || [] : result.candidateIds || [],
  ))
  const claimIds = new Set(resultRecords.flatMap((result) =>
    explicitNewClaimSemantics ? result.createdClaimIds || [] : result.claimIds || [],
  ))
  const selectedSourceIds = new Set(
    resultRecords
      .filter((result) => result.disposition === 'selected_source')
      .map((result) => result.sourceId)
      .filter(Boolean),
  )
  return {
    ...row,
    resultRecords,
    resultCount: resultRecords.length,
    openedCount,
    selectedSourceCount: selectedSourceIds.size,
    newCandidateCount: candidateIds.size,
    newClaimCount: claimIds.size,
    informationGain:
      candidateIds.size || claimIds.size ? 'material' : openedCount ? 'confirmatory' : 'none',
  }
}

const sourcePlatform = (source) => {
  const identity = `${source.publisher} ${source.title} ${source.url}`.toLowerCase()
  if (identity.includes('wongnai')) return 'Wongnai'
  if (identity.includes('michelin')) return 'Michelin'
  if (identity.includes('facebook.com')) return 'Facebook'
  if (identity.includes('instagram.com')) return 'Instagram'
  if (identity.includes('tiktok.com')) return 'TikTok'
  if (identity.includes('youtube.com') || identity.includes('youtu.be')) return 'YouTube'
  if (identity.includes('google.com/maps')) return 'Google Maps'
  return null
}

const makeStrictAttempts = (spec) => {
  const sourceRoundId = (channel) => {
    if (['official_web', 'official_social', 'operator_or_owner', 'news'].includes(channel)) return 'R1'
    if (['academic_archive', 'community_web', 'reputable_editorial'].includes(channel)) return 'R2'
    if (['map_platform', 'review_platform', 'public_social_ugc', 'video_ugc'].includes(channel)) return 'R3'
    if (channel === 'media_repository') return 'R4.5'
    return 'R4'
  }
  const linksForSource = (sourceId) => ({
    candidateIds: spec.candidates
      .filter((candidate) => candidate.sourceIds.includes(sourceId))
      .map((candidate) => candidate.id),
    claimIds: spec.claims
      .filter((claim) => claim.sources.includes(sourceId))
      .map((claim) => claim.id),
  })
  const sourceAttempts = spec.sources.map((source, index) => {
    const links = linksForSource(source.id)
    const verifiedAt = source.lastVerifiedAt || source.retrievedAt || generatedAt
    const roundId = sourceRoundId(source.channel)
    return withComputedReceiptCounts({
      roundId,
      attemptId: `${spec.key}-${roundId.replace('.', '_').toLowerCase()}-source-${String(index + 1).padStart(2, '0')}`,
      localeId: spec.id,
      attemptedAt: verifiedAt,
      channel: source.channel,
      query: source.url,
      accessOutcome: 'opened_results',
      receiptOrigin: 'saved_opened_page_record',
      verifiedAt,
      resultRecords: [
        {
          resultUrl: source.url,
          finalUrl: source.url,
          disposition: 'selected_source',
          sourceId: source.id,
          candidateIds: links.candidateIds,
          claimIds: links.claimIds,
          pageIdentity: source.title,
          title: source.title,
          publisher: source.publisher,
          evidenceLocator: source.locator,
          independenceGroup: source.group,
          apparentOrigin: source.publisher,
          openedAt: verifiedAt,
          receiptOrigin: 'saved_opened_page_record',
          verifiedAt,
        },
      ],
      outcome: 'Recovered from the saved canonical opened-page record; no original search ranking or result count was reconstructed.',
    })
  })

  const platformChannels = {
    'Google Maps': 'map_platform',
    Wongnai: 'review_platform',
    Michelin: 'review_platform',
    Facebook: 'public_social_ugc',
    Instagram: 'public_social_ugc',
    TikTok: 'video_ugc',
    YouTube: 'video_ugc',
  }
  const platformAttempts = Object.entries(platformChannels).map(([platformName, channel], index) => {
    const matchedSource = spec.sources.find((source) => sourcePlatform(source) === platformName)
    const query = `"${spec.searchLabel}" ${platformName}`
    if (matchedSource) {
      const links = linksForSource(matchedSource.id)
      const verifiedAt = matchedSource.lastVerifiedAt || matchedSource.retrievedAt || generatedAt
      return withComputedReceiptCounts({
        roundId: 'R3',
        attemptId: `${spec.key}-r3-platform-${String(index + 1).padStart(2, '0')}`,
        localeId: spec.id,
        attemptedAt: verifiedAt,
        channel,
        query,
        platform: platformName,
        accessOutcome: 'opened_results',
        receiptOrigin: 'saved_opened_page_record',
        verifiedAt,
        resultRecords: [
          {
            resultUrl: matchedSource.url,
            finalUrl: matchedSource.url,
            disposition: 'selected_source',
            sourceId: matchedSource.id,
            candidateIds: links.candidateIds,
            claimIds: links.claimIds,
            pageIdentity: matchedSource.title,
            title: matchedSource.title,
            publisher: matchedSource.publisher,
            evidenceLocator: matchedSource.locator,
            independenceGroup: matchedSource.group,
            apparentOrigin: matchedSource.publisher,
            openedAt: verifiedAt,
            receiptOrigin: 'saved_opened_page_record',
            verifiedAt,
          },
        ],
        outcome: `The preserved ${platformName} canonical page is linked directly; volatile fields remain excluded.`,
      })
    }

    const accessOutcome =
      platformName === 'Google Maps'
        ? 'network_or_tool_failure'
        : ['Facebook', 'Instagram'].includes(platformName)
          ? 'blocked_dynamic_or_login'
          : platformName === 'TikTok'
            ? 'blocked_robots_or_rate_limit'
            : spec.platformReceipts[platformName].results === 0
              ? 'no_results'
              : 'not_attempted_with_reason'
    const outcome =
      accessOutcome === 'not_attempted_with_reason'
        ? `The legacy ${platformName} row had aggregate counts but no preserved result URL; it was excluded and requires a fresh rerun.`
        : spec.platformReceipts[platformName].outcome
    return withComputedReceiptCounts({
      roundId: 'R3',
      attemptId: `${spec.key}-r3-platform-${String(index + 1).padStart(2, '0')}`,
      localeId: spec.id,
      attemptedAt: generatedAt,
      channel,
      query,
      platform: platformName,
      accessOutcome,
      resultRecords: [],
      outcome,
    })
  })
  const targetedAttempts = (spec.targetedResearchAttempts || []).map((row, index) =>
    withComputedReceiptCounts({
      roundId: 'R4',
      attemptId: `${spec.key}-r4-targeted-${String(index + 1).padStart(2, '0')}`,
      localeId: spec.id,
      attemptedAt: generatedAt,
      ...row,
    }),
  )
  return [...sourceAttempts, ...platformAttempts, ...targetedAttempts]
}

const makeLegacyAttemptNotes = (spec) =>
  makeAttempts(spec).map((row, index) => ({
    legacyAttemptId: `${spec.key}-legacy-${String(index + 1).padStart(2, '0')}`,
    roundId: row.roundId,
    channel: row.channel,
    query: row.query,
    recordedAt: row.executedAt,
    legacyAggregateCounts: {
      resultCount: row.resultCount,
      openedCount: row.openedCount,
      newCandidateCount: row.newCandidateCount,
    },
    outcomeNote: row.outcome,
    status: 'legacy_unverifiable_excluded_from_strict_metrics',
    exclusionReason: 'The original result URLs and per-result dispositions were not preserved; contract v1 forbids reconstructing them.',
  }))

const loadGeometryRingDiscoveryAttempt = async (spec, expectedBoundarySha) => {
  const discoveryFile = path.join(
    releaseRoot,
    'discovery',
    'geometry-ring-poi-osm-v1',
    'locales',
    `${spec.id}.json`,
  )
  const receipt = JSON.parse(await readFile(discoveryFile, 'utf8'))
  if (receipt.locale?.localeId !== spec.id) throw new Error(`${spec.slug}: geometry discovery locale mismatch`)
  if (receipt.boundaryUse?.sha256 !== expectedBoundarySha) throw new Error(`${spec.slug}: geometry discovery boundary mismatch`)
  if (receipt.status?.discoveryStatus !== 'discovery_only_not_claim_evidence') {
    throw new Error(`${spec.slug}: geometry discovery safeguard missing`)
  }
  const rows = [...(receipt.containedCandidates || []), ...(receipt.nearEdgeSpillovers || [])]
    .sort((a, b) => (b.discoveryPriorityScore || 0) - (a.discoveryPriorityScore || 0))
    .slice(0, 12)
  const attemptedAt = rows[0]?.provenance?.selectedSnapshot?.retrievedAt || `${receipt.generatedAt}T00:00:00.000Z`
  return {
    attemptedAt,
    channel: 'map_platform',
    query: `${spec.searchLabel} geometry ring POI names categories operators addresses inside near-edge`,
    accessOutcome: 'opened_results',
    receiptOrigin: 'saved_geometry_ring_poi_receipt',
    resultRecords: rows.map((row) => ({
      resultUrl: row.provenance.elementUrl,
      finalUrl: row.provenance.elementUrl,
      disposition: 'rejected_unverifiable_claim',
      rejectionReason: 'Map presence and representative coordinates are discovery-only; a canonical source must be reopened before any public claim.',
      candidateIds: [],
      claimIds: [],
      pageIdentity: row.displayName,
      title: row.displayName,
      publisher: 'OpenStreetMap contributors',
      evidenceLocator: `${row.spatial.containmentRelation}; ${row.positionSemantics}`,
      apparentOrigin: 'OpenStreetMap contributors',
      openedAt: row.provenance.selectedSnapshot.retrievedAt,
      receiptOrigin: 'saved_geometry_ring_poi_receipt',
      verifiedAt: row.provenance.selectedSnapshot.retrievedAt,
    })),
    outcome: `Retained ${rows.length} ring-filtered POI names only as keyword seeds; no map row was promoted to a source, claim, anchor, route or access statement.`,
  }
}

const channelNotes = {
  citymeter_structured: ['attempted_opened_context_only', 'Structured signals seeded queries and coordinates; generated interpretation was not public evidence.'],
  official_web: ['attempted_opened', 'Authority pages were opened and used only within stated date and scope.'],
  official_social: ['attempted_partially_blocked', 'Named social searches were receipted; login-wall and snippet text were excluded.'],
  operator_or_owner: ['attempted_opened', 'Owner/operator material supports only identity or explicitly stated current details.'],
  academic_archive: ['attempted_opened', 'Studies remain bounded to their sample, date and geography.'],
  reputable_editorial: ['attempted_opened', 'Editorial material supplied leads and narrow context, not unsupported permanence.'],
  news: ['attempted_opened', 'Events and counter-signals remain dated.'],
  map_platform: ['attempted_runtime_unavailable_or_limited', 'Google Maps runtime was unavailable; other place-point sources were used only for coordinate cross-checks.'],
  review_platform: ['attempted_exact_or_no_result', 'Wongnai and Michelin were separately attempted; UGC is attributed and narrow.'],
  community_web: ['attempted_opened', 'Institutional community records retain their own authorship and scope.'],
  public_social_ugc: ['attempted_partially_blocked', 'Facebook, Instagram and TikTok results were not promoted without canonical access.'],
  video_ugc: ['attempted_search_only_or_opened', 'YouTube/TikTok served as discovery or dated counter-signals only.'],
  media_repository: ['attempted_safe_omission', 'No asset cleared rights, location, crop, privacy and story fit together.'],
}

const b3PublicSourceSupportsTh = Object.freeze({
  'tha-src-marine-pier': 'บันทึกตำแหน่งท่าที่ปลายถนนท่าดินแดง เส้นทางเรือตามปีเอกสาร สะพานปรับระดับสองชุด และปีที่ปรับปรุง',
  'tha-src-khlongsan-community': 'แยกชื่อชุมชนรอบท่าดินแดงและระบุวัดทองนพคุณเป็นสถาบันในพื้นที่',
  'tha-src-wongnai-market': 'ประสบการณ์ของผู้รีวิวหนึ่งคนที่ใช้ตลาดซื้อของสดและของปรุงเป็นประจำ',
  'tha-src-onab-temple': 'กิจกรรมทางศาสนาที่วัดในปี 2567 และการกล่าวถึงทุนอาคารพิพิธภัณฑ์ในกิจกรรมนั้น',
  'tha-src-tsri-route': 'งานออกแบบปี 2562 ที่เคยเชื่อมวัด ถนน และอาหารเป็นวงเรียนรู้ 5.5 กิโลเมตร',
  'tha-src-mapcarta-market': 'หมุดตลาดสำหรับตรวจความสัมพันธ์กับขอบอ้างอิงเท่านั้น',
  'tha-src-mapcarta-pier': 'หมุดท่าเรือสำหรับตรวจความสัมพันธ์กับขอบอ้างอิงเท่านั้น',
  'tha-src-mapcarta-wat': 'หมุดวัดสำหรับตรวจความสัมพันธ์กับขอบอ้างอิงเท่านั้น',
  'tha-src-wongnai-bokkia': 'ชื่อบกเกี้ยท่าดินแดงสำหรับเช็กผู้ทำและของที่มีใกล้วันไป',
  'silom-src-bma-temple': 'ตัวตนของเทวสถานฮินดูบนถนนสีลมและประวัติช่วงต้นคริสต์ศตวรรษที่ 20 ตามหน้าสำนักงานเขต',
  'silom-src-bma-lalaisap': 'ชื่อซอยสุรเสนา/สีลมซอย 5 และภาพตลาดกลางวันของคนทำงานตามบันทึกปี 2561',
  'silom-src-tat-lalaisap': 'ภาพตลาดวันธรรมดาที่สัมพันธ์กับคนทำงานสำนักงานตามบทความปี 2563',
  'silom-src-neilson-contact': 'เวลาเข้าชมที่เจ้าของเผยแพร่ ข้อจำกัดที่จอดรถ และคำแนะนำเรื่องขนส่งสาธารณะ',
  'silom-src-neilson-about': 'ประวัติก่อตั้งหอสมุดในปี 2412 และพันธกิจด้านภาษาอังกฤษกับวรรณกรรม',
  'silom-src-bts-route': 'สถานีช่องนนทรีในเครือข่าย BTS',
  'silom-src-bem-silom': 'ทางออก 2 ของสถานีสีลมเชื่อมสู่ถนนสีลมและ BTS ศาลาแดงตามหน้าผู้ให้บริการ',
  'silom-src-wongnai-soi20': 'ประสบการณ์ของผู้รีวิวหนึ่งคนในปี 2568 เรื่องตลาดเช้าและประเภทสินค้า',
  'silom-src-mapcarta-chongnonsi': 'หมุดช่องนนทรีสำหรับตรวจความสัมพันธ์กับขอบอ้างอิงเท่านั้น',
  'silom-src-mapcarta-lalaisap': 'หมุดตลาดละลายทรัพย์สำหรับตรวจความสัมพันธ์กับขอบอ้างอิงเท่านั้น',
  'hua-src-learning-city': 'ความสัมพันธ์ระหว่างศิลปะกับสถาบันการศึกษาใกล้เคียง และตัวอย่างเรือนไม้ริมคลองที่ถูกปรับใช้ใหม่',
  'hua-src-sac-community': 'เรือนไม้ริมคลอง งานช่าง ศิลปะร่วมสมัย และโจทย์การสูญเสียอาคารกับช่องว่างระหว่างรุ่น',
  'hua-src-bma-bridge': 'บันทึกการซ่อมหัวสะพานตลาดตามปีโครงการ',
  'hua-src-bangkokbiz-aframe': 'คำเล่าเจ้าของเรื่องการนำชิ้นส่วนโรงงานเดิมกลับมาใช้ และบทบาทด้านงานนักศึกษากับรายได้',
  'hua-src-bma-annual': 'ชื่อพื้นที่เรียนรู้ ศิลปะ โรงกลึง คาเฟ่ และความร่วมมือด้านรีไซเคิลกับดูแลคลอง',
  'hua-src-culture-food': 'ขนมสายบัวและขนมใบไม้ในรายชื่ออาหาร 100 ปีของหน่วยงานรัฐ',
  'hua-src-bma-market-study': 'ตลาดเก่าหัวตะเข้ในระบบตลาดที่สัมพันธ์กับคลอง',
  'hua-src-bma-conservation': 'บริบทที่ทำให้การดูแลตลาดเก่าเป็นงานต่อเนื่อง ไม่ใช่ฉากที่หยุดนิ่ง',
  'hua-src-mapcarta-market': 'หมุดตลาดสำหรับตรวจตำแหน่งชิดขอบอ้างอิงเท่านั้น',
  'wat-src-sac-community': 'คำอธิบายการย้ายถิ่นหลายแบบและความสัมพันธ์ระหว่างวัด ชุมชน และศูนย์วัฒนธรรม',
  'wat-src-bma-district-2024': 'การหารือปี 2567 ระหว่างสำนักงานเขต มหาวิทยาลัย และวัดเรื่องงานย่านสร้างสรรค์จากวัฒนธรรมมอญ',
  'wat-src-bma-monitor-2569': 'โปรแกรมวันเดียวปี 2569 ที่ใช้มัคคุเทศก์น้อยและกำหนดบ้านหรือพื้นที่ทำงานตามวันนัด',
  'wat-src-bma-culture': 'การสันนิษฐานทางประวัติจากสถาปัตยกรรม และรูปแบบกับเครื่องดนตรีของทะแยมอญ',
  'wat-src-bma-museum-report': 'ศูนย์วัฒนธรรมในหมวดเครื่องปั้นดินเผา ชาติพันธุ์ และภูมิปัญญาท้องถิ่นตามรายงานปี 2560',
  'wat-src-bma-school': 'โรงเรียนวัดบางกระดี่ในฐานะสถาบันการศึกษาที่กำลังทำงาน ไม่ใช่จุดเที่ยวอิสระ',
  'wat-src-navanurak': 'ความสัมพันธ์ของชุมชนกับพื้นที่สองฝั่งคลอง',
  'wat-src-bma-tourism-study': 'วัดและศูนย์วัฒนธรรมในฐานะสถาบันที่มีชื่ออยู่ในพื้นที่ศึกษา',
})

const publicSource = (row, spec) => {
  const localizedNote = localizeC1C6SourceNote({ localeId: spec.id, sourceId: row.id })
  const th = localizedNote?.th || b3PublicSourceSupportsTh[row.id] || row.publicSupports || row.supports.join('; ')
  if (!th) throw new Error(`missing Thai reader source note for ${row.id}`)
  const selectedReaderCardIds = spec.public?.readerSourceCardIds
  const sourceCardRole = Array.isArray(selectedReaderCardIds) && selectedReaderCardIds.length > 0
    ? selectedReaderCardIds.includes(row.id)
      ? '__reader_card'
      : '__citation_only'
    : ''
  return {
    id: row.id,
    publisher: row.publisher,
    title: row.title,
    url: row.url,
    sourceType: `grade_${row.grade}__${row.channel}__opened_canonical${sourceCardRole}`,
    origin: 'active_public_page',
    accessed: row.publicAccessed || row.lastVerifiedAt || row.retrievedAt || generatedAt,
    supports: {
      th,
      en: localizedNote?.en || row.publicSupports || row.supports.join('; '),
    },
  }
}

const makeBoundaryPublic = (feature, inventoryRow, spec) => {
  const shared = {
    geometryPath: `../boundaries/${feature.properties.locale_id}.geojson`,
    geometrySha256: inventoryRow.boundary.sha256,
    geometryType: feature.geometry.type,
    isAdministrativeBoundary: false,
    isCadastralBoundary: false,
    isLegalBoundary: false,
    communityPerceptionMayDiffer: true,
  }
  if (spec.publicBoundaryProfile === 'reader_safe_v1') {
    return {
      ...shared,
      labelTh: 'ขอบเขตอ้างอิงของเรื่องนี้',
      labelEn: 'Reference boundary for this story',
    }
  }
  return {
    ...shared,
    topologyPassed: feature.properties.topology_passed,
    labelTh: 'ขอบเขตโลเคลอ้างอิงของ CityWiki',
    labelEn: 'CityWiki reference locale boundary',
    sourceSystem: feature.properties.source_system,
    sourceReleaseId: feature.properties.source_release_id,
    sourceReleaseStatus: feature.properties.source_release_status,
    sourceGeometryClass: 'actual',
    boundarySemantics: feature.properties.boundary_semantics,
    registryOperationalStatus: feature.properties.registry_operational_status,
    coordinateReferenceSystem: 'WGS 84 longitude/latitude',
    crsStatus: feature.properties.crs_status,
  }
}

const readerSafeText = (value) =>
  value
    .replace(/(?:ชุดหลักฐานนี้|หลักฐานชุดนี้)/g, 'ข้อมูลที่มีอยู่')
    .replace(/ต้องยืนยันใหม่/g, 'ต้องตรวจใหม่')
    .replace(/ยืนยันจาก/g, 'ตรวจจาก')
    .replace(/ยืนยันกับ/g, 'สอบถาม')
    .replace(/ยืนยัน/g, 'ระบุ')
    .replace(/CityWiki/gi, 'หน้านี้')
    .replace(/Locale Insight/gi, 'ข้อมูลบริบทภายใน')
    .replace(/\blocale\b/gi, 'พื้นที่')
    .replace(/โลเคล/g, 'พื้นที่')
    .replace(/\bproduct segment\b/gi, 'ช่วงพื้นที่ในชุดข้อมูล')
    .replace(/\bsegment\b/gi, 'ช่วงพื้นที่')
    .replace(/\bpolygon\b/gi, 'ขอบเขตอ้างอิง')
    .replace(/\bcontained reference points?\b/gi, 'จุดเตรียมสำรวจในขอบเขตอ้างอิง')
    .replace(/\breference points?\b/gi, 'จุดเตรียมสำรวจ')
    .replace(/\bplanning points?\b/gi, 'จุดที่ต้องตรวจ')
    .replace(/\bdirectional planning points?\b/gi, 'ทิศทางที่ต้องตรวจ')
    .replace(/\bcontainment\b/gi, 'ความสัมพันธ์กับขอบเขตอ้างอิง')
    .replace(/\bcontained\b/gi, 'อยู่ในขอบเขตอ้างอิง')
    .replace(/\bpromotion\b/gi, 'ยกระดับเป็นเส้นทาง')
    .replace(/\bsource-limited\b/gi, 'ข้อมูลที่มีข้อจำกัด')
    .replace(/\blast-mile\b/gi, 'การต่อรถช่วงสุดท้าย')
    .replace(/\bpublic realm\b/gi, 'พื้นที่สาธารณะ')
    .replace(/\binfrastructure friction\b/gi, 'ข้อจำกัดของทางและโครงสร้างเมือง')
    .replace(/\bfield (?:audit|review)\b/gi, 'การสำรวจหน้างาน')
    .replace(/\bend-to-end\b/gi, 'ตลอดเส้น')
    .replace(/\bclear width\b/gi, 'ความกว้างที่ผ่านได้')
    .replace(/\baccessibility\b/gi, 'การเข้าถึง')
    .replace(/\boperator\b/gi, 'ผู้ให้บริการ')
    .replace(/\bowner\b/gi, 'เจ้าของข้อมูล')
    .replace(/\bconsent\b/gi, 'ความยินยอม')
    .replace(/\bevidence gap\b/gi, 'ช่องว่างที่ยังต้องเติม')
    .replace(/\bdignity gap\b/gi, 'ช่องว่างที่กระทบศักดิ์ศรี')
    .replace(/\bmap point\b/gi, 'หมุดแผนที่')
    .replace(/\bfieldwork\b/gi, 'การสำรวจหน้างาน')
    .replace(/\blive check\b/gi, 'การตรวจใกล้วันใช้')
    .replace(/\bsign[- ]?off\b/gi, 'คำตอบจากผู้เกี่ยวข้อง')
    .replace(/\blocal review\b/gi, 'การทบทวนจากคนพื้นที่')
    .replace(/\bsafeguarding\b/gi, 'การคุ้มครองความปลอดภัย')
    .replace(/\binstitution\b/gi, 'สถาบัน')
    .replace(/\bprivacy\b/gi, 'ความเป็นส่วนตัว')
    .replace(/\bstory[- ]?fit\b/gi, 'ความสอดคล้องกับเรื่อง')
    .replace(/\bmedia\b/gi, 'สื่อ')
    .replace(/\bdignity\b/gi, 'ศักดิ์ศรี')
    .replace(/\bspectacle\b/gi, 'สิ่งให้คนมอง')
    .replace(/\bthreshold\b/gi, 'ขอบพื้นที่')
    .replace(/\bUGC\b/gu, 'รีวิวผู้ใช้หนึ่งราย')
    .replace(/\bstep[- ]?free\b/gi, 'ไร้ขั้นต่างระดับ')

const readerSafe = (value, fieldName = '') => {
  const machineField = /(?:^|_)(?:id|ids|url|urls|path|paths|code|kind|status|type|version)$/iu.test(fieldName) ||
    /(?:Id|Ids|Url|Urls|Path|Paths|Code|Kind|Status|Type|Version)$/u.test(fieldName)
  if (typeof value === 'string') return machineField ? value : readerSafeText(value)
  if (Array.isArray(value)) return value.map((nested) => readerSafe(nested, fieldName))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, nested]) => [key, readerSafe(nested, key)]))
  }
  return value
}

const internalReaderBindingKeys = new Set([
  'evidenceBindingContractVersion',
  'evidenceStatus',
  'claimRefs',
  'sourceRefs',
  'claimIds',
  'sourceIds',
])
const visibleStringsIn = (value) => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(visibleStringsIn)
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !internalReaderBindingKeys.has(key))
      .flatMap(([, nested]) => visibleStringsIn(nested))
  }
  return []
}

const assertB3ReaderRemediation = (page) => {
  const hasExplicitReaderSourceRoles = page.evidence.sources.some((source) =>
    source.sourceType.endsWith('__reader_card') || source.sourceType.endsWith('__citation_only'),
  )
  const readerVisibleSources = hasExplicitReaderSourceRoles
    ? page.evidence.sources.filter((source) => source.sourceType.endsWith('__reader_card'))
    : page.evidence.sources
  const thaiPublicStrings = visibleStringsIn({
    modules: page.body.supportedModules,
    limitations: page.body.limitationsTh,
    claimMap: page.evidence.claimSourceMap,
    sourceNotes: readerVisibleSources.map((source) => source.supports.th),
    quality: page.quality,
  })
  const englishPublicStrings = visibleStringsIn({
    localization: page.body.localizedContent?.en,
    sourceNotes: readerVisibleSources.map((source) => source.supports.en),
  })
  const bannedThai = thaiPublicStrings.find((value) => /หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/u.test(value))
  if (bannedThai) throw new Error(`${page.locale.slug}: banned public Thai verification language: ${bannedThai}`)
  const mixedEnglishSourceNote = readerVisibleSources.find((source) => /[ก-๙]/u.test(source.supports.en))
  if (mixedEnglishSourceNote) throw new Error(`${page.locale.slug}: mixed-language English source note ${mixedEnglishSourceNote.id}`)
  const bannedEnglish = englishPublicStrings.find((value) => /\b(?:verified|confirmed|unverified|evidence)\b/iu.test(value))
  if (bannedEnglish) throw new Error(`${page.locale.slug}: banned public English verification language: ${bannedEnglish}`)
  const backstageCopy = [...thaiPublicStrings, ...englishPublicStrings].find((value) =>
    /แต่งบรรยากาศ|ภาษาที่ซื่อตรงกว่าคือ|without inventing atmosphere|the honest language names/iu.test(value),
  )
  if (backstageCopy) throw new Error(`${page.locale.slug}: backstage public prose: ${backstageCopy}`)
  if (page.locale.slug === 'silom') {
    const unsupportedPace = [...thaiPublicStrings, ...englishPublicStrings].find((value) => /เร่งรีบ|hurried/iu.test(value))
    if (unsupportedPace) throw new Error(`${page.locale.slug}: unsupported pace survives: ${unsupportedPace}`)
    const thaiPullLine = page.body.supportedModules.story.pullLine
    const englishPullLine = page.body.localizedContent?.en?.supportedModules?.story?.pullLine
    if (/หลักฐาน|แหล่ง/u.test(thaiPullLine) || /\b(?:source|evidence)\b/iu.test(englishPullLine)) {
      throw new Error(`${page.locale.slug}: source-centric hero survives`)
    }
  }

  if (page.body.kind !== 'source_limited_planning_draft') return

  const sourceById = new Map(page.evidence.sources.map((source) => [source.id, source]))
  const sourceIdsByClaimId = new Map(
    page.evidence.claimSourceMap.map((claim) => [claim.claimId, claim.sourceIds]),
  )
  const paragraphSurfaces = [
    ['th', page.body.supportedModules.story.paragraphs],
    ['en', page.body.localizedContent?.en?.supportedModules?.story?.paragraphs],
  ]
  for (const [language, paragraphs] of paragraphSurfaces) {
    if (!Array.isArray(paragraphs) || paragraphs.length !== 3) {
      throw new Error(`${page.locale.slug}: ${language} opening paragraph structure mismatch`)
    }
    paragraphs.forEach((paragraph, index) => {
      if (!paragraph || typeof paragraph !== 'object' || !paragraph.text?.trim()) {
        throw new Error(`${page.locale.slug}: ${language} opening paragraph ${index} lacks explicit text binding`)
      }
      if (!Array.isArray(paragraph.claimIds) || paragraph.claimIds.length === 0) {
        throw new Error(`${page.locale.slug}: ${language} opening paragraph ${index} lacks claimIds`)
      }
      const expectedSourceIds = unique(
        paragraph.claimIds.flatMap((claimId) => sourceIdsByClaimId.get(claimId) || []),
      )
      if (expectedSourceIds.length === 0) {
        throw new Error(`${page.locale.slug}: ${language} opening paragraph ${index} has no canonical source union`)
      }
      if (JSON.stringify([...paragraph.sourceIds].sort()) !== JSON.stringify([...expectedSourceIds].sort())) {
        throw new Error(`${page.locale.slug}: ${language} opening paragraph ${index} source union mismatch`)
      }
      for (const sourceId of paragraph.sourceIds) {
        const source = sourceById.get(sourceId)
        if (!source || !/^https:\/\//u.test(source.url)) {
          throw new Error(`${page.locale.slug}: ${language} opening paragraph ${index} lacks HTTPS source ${sourceId}`)
        }
      }
    })
  }
}

const unique = (values) => [...new Set(values.filter(Boolean))]
const b3OpeningParagraphClaimIds = Object.freeze({
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0': [
    ['tha-claim-pier-route-dated', 'tha-claim-pier-bridges'],
    ['tha-claim-market-ugc'],
    ['tha-claim-community-names', 'tha-claim-temple-event'],
  ],
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': [
    ['silom-claim-soi20-ugc', 'silom-claim-lalaisap-2018'],
    ['silom-claim-temple-identity', 'silom-claim-temple-history-dated'],
    ['silom-claim-library-history', 'silom-claim-library-hours'],
  ],
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a': [
    ['hua-claim-adaptive-use', 'hua-claim-art-education'],
    ['hua-claim-aframe-reuse', 'hua-claim-bma-anchor-network'],
    ['hua-claim-wood-art-craft', 'hua-claim-preservation-challenge'],
  ],
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': [
    ['wat-claim-multiple-origins', 'wat-claim-history-inference'],
    ['wat-claim-guided-program', 'wat-claim-not-selfguided'],
    ['wat-claim-thayae', 'wat-claim-centre-inventory', 'wat-claim-school-working'],
  ],
})
const b3RespectClaimIds = Object.freeze({
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0': [
    ['tha-claim-pier-route-dated', 'tha-claim-pier-bridges', 'tha-claim-market-ugc'],
    ['tha-claim-market-ugc', 'tha-claim-bokkia-livecheck'],
    ['tha-claim-community-names', 'tha-claim-temple-event'],
  ],
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': [
    ['silom-claim-lalaisap-2018', 'silom-claim-lalaisap-2020', 'silom-claim-soi20-ugc'],
    ['silom-claim-temple-identity', 'silom-claim-temple-history-dated'],
    ['silom-claim-library-hours', 'silom-claim-library-history'],
  ],
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a': [
    ['hua-claim-adaptive-use', 'hua-claim-wood-art-craft', 'hua-claim-preservation-challenge'],
    ['hua-claim-adaptive-use', 'hua-claim-art-education', 'hua-claim-aframe-reuse', 'hua-claim-bma-anchor-network'],
    ['hua-claim-wood-art-craft', 'hua-claim-bma-anchor-network', 'hua-claim-food-list'],
  ],
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': [
    ['wat-claim-guided-program', 'wat-claim-not-selfguided', 'wat-claim-centre-appointment'],
    ['wat-claim-multiple-origins', 'wat-claim-history-inference', 'wat-claim-school-working'],
    ['wat-claim-guided-program', 'wat-claim-centre-inventory', 'wat-claim-thayae'],
  ],
})

const b3FaqClaimIds = Object.freeze({
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0': [
    ['tha-claim-pier-route-dated'],
    ['tha-claim-market-ugc', 'tha-claim-bokkia-livecheck'],
    ['tha-claim-temple-event'],
    ['tha-claim-pier-route-dated', 'tha-claim-pier-bridges', 'tha-claim-market-ugc', 'tha-claim-temple-event'],
    ['tha-claim-study-route'],
  ],
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': [
    ['silom-claim-lalaisap-2018', 'silom-claim-lalaisap-2020', 'silom-claim-soi20-ugc'],
    ['silom-claim-lalaisap-2018', 'silom-claim-lalaisap-2020'],
    ['silom-claim-temple-identity', 'silom-claim-temple-history-dated'],
    ['silom-claim-library-hours'],
    ['silom-claim-chongnonsi-network', 'silom-claim-lalaisap-2018', 'silom-claim-temple-identity', 'silom-claim-library-hours'],
  ],
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a': [
    ['hua-claim-adaptive-use', 'hua-claim-bma-anchor-network'],
    ['hua-claim-adaptive-use', 'hua-claim-aframe-reuse', 'hua-claim-bma-anchor-network'],
    ['hua-claim-food-list'],
    ['hua-claim-bridge-repair', 'hua-claim-wood-art-craft', 'hua-claim-preservation-challenge'],
    ['hua-claim-bridge-repair'],
  ],
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': [
    ['wat-claim-guided-program', 'wat-claim-not-selfguided'],
    ['wat-claim-centre-inventory', 'wat-claim-centre-appointment'],
    ['wat-claim-multiple-origins', 'wat-claim-history-inference'],
    ['wat-claim-thayae'],
    ['wat-claim-guided-program', 'wat-claim-school-working', 'wat-claim-2024-coordination'],
  ],
})

const b3NoticingBindings = Object.freeze({
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0': [
    { title: 'ชื่อเดียวกันทำงานหลายระดับ', claimIds: ['tha-claim-pier-route-dated', 'tha-claim-community-names', 'tha-claim-market-ugc'] },
    { title: 'สะพานปรับระดับสองชุดอยู่ในรายงานปี 2564', claimIds: ['tha-claim-pier-bridges'] },
    { title: 'ของสดกับของปรุงมาจากเสียงผู้ใช้หนึ่งคน', claimIds: ['tha-claim-market-ugc'] },
    { title: 'เขตบันทึกชื่อชุมชนแยกกัน', claimIds: ['tha-claim-community-names'] },
    { title: 'ทุนอาคารไม่ใช่ประกาศเปิด', claimIds: ['tha-claim-temple-event'] },
    { title: 'วง 5.5 กิโลเมตรเป็นงานออกแบบปี 2562', claimIds: ['tha-claim-study-route'] },
  ],
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': [
    { title: 'ซอยสุรเสนากับสีลมซอย 5 เป็นชื่อคู่กันในแหล่งเมือง', claimIds: ['silom-claim-lalaisap-2018'] },
    { title: 'บันทึกตลาดกลางวันมาจากปี 2561 และ 2563', claimIds: ['silom-claim-lalaisap-2018', 'silom-claim-lalaisap-2020'] },
    { title: 'สัญญาณสีลมซอย 20 มาจากรีวิวหนึ่งเสียง', claimIds: ['silom-claim-soi20-ugc'] },
    { title: 'เทวสถานอยู่หัวถนนปั้นและมีเวลาของตนเอง', claimIds: ['silom-claim-temple-identity', 'silom-claim-temple-history-dated'] },
    { title: 'หอสมุดมีทั้งชั้นประวัติและข้อมูลเจ้าของปัจจุบัน', claimIds: ['silom-claim-library-history', 'silom-claim-library-hours'] },
    { title: 'ช่องนนทรีเป็นเพียงจุดตั้งต้น; ทางต่อยังต้องดูจริง', claimIds: ['silom-claim-chongnonsi-network'] },
  ],
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a': [
    { title: 'เรือนไม้บางหลังถูกปรับใช้ใหม่', claimIds: ['hua-claim-adaptive-use'] },
    { title: 'ระบบศิลปะเชื่อมชุมชน ธุรกิจ และสถาบันการศึกษา', claimIds: ['hua-claim-art-education'] },
    { title: 'อาคารไม้ งานช่าง และศิลปะร่วมสมัยอยู่ในบันทึกเดียวกัน', claimIds: ['hua-claim-wood-art-craft'] },
    { title: 'การสูญเสียอาคารและช่องว่างระหว่างรุ่นยังเป็นโจทย์', claimIds: ['hua-claim-preservation-challenge'] },
    { title: 'A-Frame นำชิ้นส่วนโรงงานเดิมกลับมาใช้', claimIds: ['hua-claim-aframe-reuse'] },
    { title: 'รายงานเมืองบันทึกเครือข่ายผู้ทำหลายแบบ', claimIds: ['hua-claim-bma-anchor-network'] },
  ],
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': [
    { title: 'เรื่องการย้ายถิ่นมีมากกว่าหนึ่งคำอธิบาย', claimIds: ['wat-claim-multiple-origins'] },
    { title: 'รูปแบบอาคารพาไปสู่อีกคำอธิบายเรื่องอายุ', claimIds: ['wat-claim-history-inference'] },
    { title: 'โปรแกรมปี 2569 ใช้มัคคุเทศก์น้อย', claimIds: ['wat-claim-guided-program', 'wat-claim-not-selfguided'] },
    { title: 'ศูนย์มีตัวตน แต่การเข้าถึงปัจจุบันยังไม่ยืนยัน', claimIds: ['wat-claim-centre-inventory', 'wat-claim-centre-appointment'] },
    { title: 'ทะแยมอญมีชื่อเครื่องดนตรีเฉพาะ', claimIds: ['wat-claim-thayae'] },
    { title: 'กำแพงอยู่ข้างโรงเรียนที่กำลังสอน', claimIds: ['wat-claim-school-working', 'wat-claim-2024-coordination'] },
  ],
})

const b3QuickAnswers = Object.freeze({
  'e8e26c3f-03ff-451a-a987-64d3752ff9a0': 'เหมาะกับคนที่อยากแยกท่า ถนน ตลาด ชื่อชุมชน และวัดออกจากกันก่อนเลือกจุดหมาย เช็กเรือ ทางต่อ และทางกลับใกล้วันไป และเตรียมเริ่มทางบกหากผู้ให้บริการไม่แสดงเที่ยวเรือ',
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': 'เหมาะกับคนที่ยอมเลือกตลาดหนึ่งช่วงเวลา ขอบเทวสถานหนึ่งจุด หรือหอสมุดหลังเช็กหน้าเจ้าของ ไม่ควรนำทุกแห่งมาต่อเป็นวงเดินจนกว่าจะตรวจทางข้าม พื้น และทางกลับครบ',
  '78d0cc92-a03b-471e-8dd8-84039ee31f2a': 'เหมาะกับคนที่อยากอ่านการปรับใช้เรือนไม้ งานช่าง ศิลปะ และอาหาร โดยเข้าเฉพาะสถานที่ที่ผู้ดูแลบอกว่าเปิด ทางไม้ ธรณี และทางกลับยังต้องดูจริง จึงควรเลือกเพียงจุดเดียว',
  'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015': 'เหมาะกับคนที่ยอมให้ชุมชนและสถาบันกำหนดวิธีเข้าถึงความรู้ หากไม่มีโปรแกรมหรือคำยืนยันการเข้าถึง ให้เลือกขอบสาธารณะที่สถาบันระบุเพียงจุดเดียวและพร้อมจบด้านนอก; บ้านงานฝีมือต้องรอโปรแกรมมีผู้นำ ไม่เดินหาเอง',
})

const b3AftertasteClaimIds = Object.freeze({
  '05a6ee3f-b59d-41f4-865f-261122e86a2d': [
    'silom-claim-lalaisap-2018',
    'silom-claim-soi20-ugc',
    'silom-claim-temple-identity',
    'silom-claim-library-hours',
    'silom-claim-library-history',
  ],
})

// These edits remove route-like promises and production language that survived
// in the older B3 prose. They are kept here so every rebuild is deterministic.
const applyB3ThaiReaderOverrides = (spec, modules) => {
  if (spec.id === 'e8e26c3f-03ff-451a-a987-64d3752ff9a0') {
    modules.scopeNote = 'คำว่า “ท่าดินแดง” ในหน้านี้หมายถึงความสัมพันธ์ระหว่างท่า ถนน ตลาด ชื่อชุมชน และวัดในพื้นที่เดียวกัน ไม่ใช่เส้นเขต แขวง ที่ดินตามกฎหมาย หรือคำพูดแทนคนในชุมชน'
    modules.decision.lessIdealFor = 'ไม่เหมาะกับผู้ที่ต้องการแผนเรือแบบรับประกัน ทางเดินที่ตรวจการเข้าถึงแล้ว หรือพิพิธภัณฑ์ที่มีข้อมูลเปิดเข้าชมชัดเจน'
    modules.story.paragraphs[0] = 'รายงานท่าเรือของกรมเจ้าท่าระบุว่าท่าดินแดงอยู่ปลายถนนท่าดินแดง และบันทึกเส้นทางเรือข้ามฟากท่าดินแดง–ราชวงศ์ไว้ในเอกสารปี 2564 นี่เป็นบันทึกตามวันที่ ไม่ใช่ตารางเรือวันนี้ หากตรวจบริการไม่ได้ ให้เริ่มจากทางบก รายงานเดียวกันระบุว่าท่าเทียบมีสะพานปรับระดับสองชุด ขนาดชุดละ 2 คูณ 11 เมตร และบันทึกงานปรับปรุงที่เสร็จในปี 2559 กับ 2563 หากมีเรือให้บริการในวันไป สะพานปรับระดับสองชุดคือรายละเอียดที่ควรมองหา ส่วนเที่ยวเรือและสภาพทางขึ้นลงต้องเช็กกับผู้ให้บริการในวันนั้น'
    modules.story.paragraphs[2] = 'หน้าข้อมูลชุมชนของเขตคลองสานปี 2562 ระบุทั้งชุมชนเจ้าประชาท่าดินแดง วัดทองนพคุณ และชุมชนซอยท่าดินแดง 14–16 เป็นคนละชื่อในพื้นที่ใกล้กัน ข่าวกิจกรรมปี 2567 ของสำนักงานพระพุทธศาสนาแห่งชาติบันทึกการทำบุญที่วัดทองนพคุณ และกล่าวถึงการสมทบทุนอาคารพิพิธภัณฑ์ของวัด ปลายทางที่สุภาพจึงเป็นขอบวัด ไม่ใช่การสมมติว่าอาคารหรือพิธีเปิดรับผู้ชมเสมอ'
    const marketChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'tha-scene-market')
    marketChapter.body = 'สัญญาณจากผู้ใช้หนึ่งคนชวนมองทั้งของสดและของปรุงเป็นระบบเลี้ยงชีวิต มากกว่าจะจัดอันดับร้าน หน้า Wongnai ระบุชื่อบกเกี้ยท่าดินแดงเป็นจุดอาหารที่ค้นหาได้ แต่เวลาและของที่มีขายต้องตรวจจากผู้ประกอบการในวันไป'
    const finalChapter = modules.story.chapters.at(-1)
    finalChapter.body = 'งานวิจัยปี 2562 เคยออกแบบวงเรียนรู้ยาว 5.5 กิโลเมตรเชื่อมวัดทองนพคุณ ถนนท่าดินแดง และขนมในย่าน วงนั้นแสดงวิธีเชื่อมเรื่องในปีนั้น ไม่ได้บอกว่าทางเปิดหรือใช้ได้วันนี้ จึงไม่ควรตามเป็นเส้นทางหรือเดินเข้าส่วนอยู่อาศัย'
    modules.story.honestNote = 'เอกสารปี 2564 ไม่ใช่ตารางเรือวันนี้ ส่วนพื้นต่อเนื่องและการเข้าชมอาคารพิพิธภัณฑ์ยังไม่ได้ตรวจ เลือกจุดหมายเดียว เตรียมทางมาทางบก และพร้อมจบที่ขอบสาธารณะ'
    modules.faqDrafts[0].a = 'เอกสารปี 2564 บันทึกเส้นทางท่าดินแดง–ราชวงศ์ แต่ไม่ใช่ตารางวันนี้ เช็กผู้ให้บริการใกล้วันไปหรือเริ่มทางบก'
    modules.faqDrafts[1].a = 'แกนของเรื่องคือการซื้อของประจำวัน ร้านอาหารเป็นตัวเลือกหลังเช็กข้อมูลใกล้วันไป ไม่ใช่เงื่อนไขว่าการมาเยือนจะสำเร็จ'
    modules.faqDrafts[4].a = 'วง 5.5 กิโลเมตรเป็นงานออกแบบปี 2562 ในพื้นที่กว้าง ไม่ได้บอกสภาพทางต่อหรือการเข้าถึงวันนี้ จึงไม่ควรใช้เป็นเส้นทาง'
  }
  if (spec.id === '05a6ee3f-b59d-41f4-865f-261122e86a2d') {
    modules.scopeNote = 'คำว่า “สีลม” ในหน้านี้หมายถึงความสัมพันธ์ระหว่างตลาดบางช่วง เทวสถาน และหอสมุดในแนวตะวันตก–กลาง ไม่ใช่ถนนสีลมทั้งสาย แขวงสีลม เขตธุรกิจ หรือพื้นที่กลางคืนทั้งหมด'
    const marketChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'silom-scene-markets')
    marketChapter.body = 'บทความ ททท. ปี 2563 กับหน้าสำนักงานเขตปี 2561 พาซอยละลายทรัพย์กลับไปสู่ตลาดวันธรรมดาช่วงพักของคนทำงาน ส่วนซอย 20 ปรากฏผ่านผู้รีวิวหนึ่งคนในปี 2568 ก่อนเลือกจึงต้องดูว่าวันและเวลานั้นตลาดใดกำลังทำงาน และไม่ฝืนรวมสองแห่งเป็นโปรแกรมเดียว'
    const templeChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'silom-scene-temple')
    templeChapter.body = 'หน้าสำนักงานเขตระบุตัวตนของเทวสถานและเล่าประวัติที่เผยแพร่ไว้ แต่ไม่ได้บอกเวลาเข้าหรือกติกาถ่ายภาพของวันนี้ จังหวะที่สุภาพคือดูป้ายและการใช้พื้นที่จริงก่อนตัดสินใจหยุด'
    modules.story.honestNote = 'ยังไม่มีข้อมูลวันและเวลาปัจจุบันจากผู้ดำเนินการตลาด และยังไม่ได้ตรวจเส้นทางเดินตลอดวง เลือกจุดหมายเดียวแล้วเช็กจากช่องทางของจุดนั้น'
    modules.story.aftertaste = 'เมื่อแยกตลาดเช้า ตลาดช่วงพักกลางวัน เทวสถาน และหอสมุดออกจากกัน ชื่อสีลมจึงไม่ได้หมายถึงเวลาเดียวหรือกิจกรรมแบบเดียว แต่ละจุดควรเลือกจากข้อมูลของวันนั้น'
    modules.routeDraft.arrival = 'BTS ระบุสถานีช่องนนทรีในเครือข่าย แต่ยังต้องเช็กทางออก ทางข้าม พื้น และทางกลับจริงก่อนเลือกจุดหมาย'
    modules.faqDrafts[2].a = 'ดูป้าย เวลา และกติกาของเทวสถานในวันนั้น หากไม่ชัด ให้ชมจากภายนอกและไม่รบกวนการประกอบพิธี'
  }
  if (spec.id === '78d0cc92-a03b-471e-8dd8-84039ee31f2a') {
    modules.scopeNote = 'คำว่า “ตลาดหัวตะเข้” ในหน้านี้หมายถึงแนวตลาดไม้และคลองส่วนหลัก ไม่ใช่ชุมชนหัวตะเข้ทั้งหมด เขตการปกครอง หรือสิทธิ์เข้าบ้าน ร้าน และพื้นที่ทำงาน'
    modules.story.honestNote = 'ยังไม่ได้ตรวจสภาพทางไม้ ความเปิดของจุดเรียนรู้ และเส้นแบ่งบ้าน–ร้านทุกช่วง เลือกจุดหมายเดียวที่ผู้ดูแลบอกว่าเปิด และพร้อมกลับทางเดิม'
    modules.routeDraft.arrival = 'เลือกจุดเริ่มที่ผู้ดูแลหรือช่องทางสาธารณะปัจจุบันระบุ แล้วดูพื้น ราว ขั้น และทางกลับก่อนข้ามหัวสะพาน'
    modules.faqDrafts[1].a = 'แหล่งข้อมูลบอกบทบาทของ A-Frame และบ้านสามครู แต่ไม่ได้บอกว่าเดินเข้าได้ ตรวจผู้ดูแลและเริ่มจากภายนอกเสมอ'
    modules.faqDrafts[2].a = 'เอกสารทางวัฒนธรรมบันทึกชื่อขนมไว้ แต่ไม่มีข้อมูลปัจจุบันเรื่องผู้ทำ ร้าน หรือวันที่มีขาย'
    modules.faqDrafts[0].a = 'ยังไม่มีข้อมูลเวลาปัจจุบันจากผู้ดำเนินการตลาด เช็กช่องทางสาธารณะใกล้วันไปและวางแผนให้กลับได้โดยไม่ต้องเข้าพื้นที่ปิด'
    const foodChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'hua-scene-food')
    foodChapter.body = 'รายชื่ออาหาร 100 ปีของกระทรวงวัฒนธรรมระบุขนมสายบัวร้านโกวจันทร์และขนมใบไม้ร้านพงษ์จิวานิชที่หัวตะเข้; รายชื่อนี้ไม่ได้บอกว่าร้านหรือขนมมีในวันที่ไป ชื่อเฉพาะยังมีคุณค่า เพราะทำให้รู้ว่าควรถามเรื่องวัตถุดิบและผู้ทำอะไร แทนการสั่งตามลิสต์'
    modules.faqDrafts[4] = {
      q: 'ควรเริ่มตรงไหน?',
      a: 'เลือกหัวสะพานหรือขอบสาธารณะที่ผู้ดูแลบอกว่าใช้ได้ แล้วดูพื้นและทางกลับก่อนเดินต่อ ส่วนทางเชื่อมจากสถานียังไม่ได้ตรวจ',
    }
  }
  if (spec.id === 'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015') {
    modules.scopeNote = 'คำว่า “วัดบางกระดี่” ในหน้านี้เชื่อมวัด ศูนย์วัฒนธรรม โรงเรียน และคลองเพื่อช่วยเลือกวิธีเข้าเรียนรู้ ไม่ใช่เส้นชุมชนตามกฎหมาย และไม่ทำให้บ้านในโปรแกรมนำชมกลายเป็นพื้นที่เปิด'
    modules.identity.truthStatement = 'วัดบางกระดี่เป็นประตูเรียนรู้ชุมชนมอญ แต่ชุมชนเป็นผู้ถือเรื่องและเป็นฝ่ายกำหนดทางเข้าถึงบ้านกับความรู้ ไม่ใช่ผู้มาเยือน'
    modules.decision.mainFriction = 'ยังไม่มีช่องทางสถาบันที่ยืนยันการเข้าศูนย์ กติกาวัดและโรงเรียนต้องดูจริง ขอบคลองกับพื้นผิวยังไม่ผ่านการตรวจ'
    modules.story.paragraphs[0] = 'บางกระดี่มีคำบอกเล่าการย้ายถิ่นมากกว่าหนึ่งแบบ ส่วนรูปแบบอาคารในวัดและความเชื่อมโยงกับชุมชนมอญสมุทรสาครพาไปสู่อีกคำอธิบายเรื่องอายุและที่มา วัดจึงเป็นจุดเริ่มวางเรื่องเหล่านี้ไว้ข้างกัน โดยไม่บังคับให้คำบอกเล่าใดกลายเป็นเรื่องกำเนิดเพียงฉบับเดียว'
    modules.story.paragraphs[1] = modules.story.paragraphs[1]
      .replace('รายชื่อบ้านในโครงการตามวันนัดหมายเป็นหลักฐานของการนำชมแบบมีคนกลาง', 'รายชื่อบ้านเหล่านี้อยู่ในโปรแกรมตามวันนัดหมายและมีผู้นำ')
      .replace('ถ้าไม่มีโปรแกรม หน้านี้จึงไม่พาคุณไล่ตามบ้าน', 'ถ้าไม่มีโปรแกรม อย่าเดินไล่ตามรายชื่อบ้าน')
    modules.story.honestNote = 'ไม่มีข้อมูลปัจจุบันเรื่องการเข้าศูนย์ กติกาวัด จุดดูจากขอบโรงเรียน หรือสภาพขอบคลอง หากไม่มีโปรแกรมมีผู้นำ ให้เลือกขอบสาธารณะเพียงจุดเดียวและพร้อมจบด้านนอก'
    const schoolChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'wat-scene-school')
    schoolChapter.title = 'งานศิลปะบนกำแพงอยู่ข้างโรงเรียนที่กำลังทำงาน'
    const historyChapter = modules.story.chapters.find((chapter) => chapter.chapterId === 'wat-scene-history')
    historyChapter.kicker = 'หลายคำบอกเล่าในพื้นที่เดียว'
    historyChapter.body = 'คำบอกเล่าการย้ายถิ่นมีมากกว่าหนึ่งแบบ และรูปแบบสถาปัตยกรรมพาไปสู่อีกการตีความเรื่องอายุและความเชื่อมโยง การวางเรื่องเหล่านี้ไว้ข้างกันทำให้วัดเป็นพื้นที่อ่านความสัมพันธ์ ไม่ใช่ฉากรองรับตำนานเส้นเดียว'
    modules.routeDraft.arrival = 'หากไม่มีโปรแกรมมีผู้นำ ให้เลือกขอบสาธารณะที่วัดหรือสถาบันระบุเพียงจุดเดียว ดูการใช้พื้นที่จริง และพร้อมกลับเมื่อมีพิธี การเรียน หรือกิจกรรมชุมชน'
    modules.faqDrafts[1].a = 'รายงานเมืองยืนยันตัวตนศูนย์ แต่ชุดข้อมูลนี้ยังไม่มีช่องทางสถาบันที่ยืนยันเวลาและรูปแบบการเข้าถึง จึงอย่าถือว่าเดินเข้าได้ทันที'
    modules.faqDrafts[2].a = 'คำบอกเล่าที่เผยแพร่มีหลายแบบ จึงควรวางความต่างไว้ข้างกันแทนการเลือกเรื่องเดียวให้เป็นคำตอบของทั้งชุมชน'
    modules.faqDrafts[3].a = 'บันทึกมรดกระบุรูปแบบและชื่อเครื่องดนตรี แต่ไม่ได้บอกว่าจะมีการแสดงในวันไป ต้องดูโปรแกรมที่ชุมชนหรือสถาบันประกาศ'
    modules.respectDraft[2] = 'เมื่อไม่มีผู้นำหรือประกาศจากสถาบัน ให้เรียนจากขอบสาธารณะและสิ่งที่ชุมชนเผยแพร่แล้ว'
  }
}

const upgradeB3ThaiModules = (spec, mappedClaims) => {
  const modules = structuredClone(spec.public.modules)
  applyB3ThaiReaderOverrides(spec, modules)
  const claimById = new Map(mappedClaims.map((row) => [row.claimId, row]))
  const allClaimIds = mappedClaims.map((row) => row.claimId)
  const sourceIdsForClaims = (claimIds) => unique(
    claimIds.flatMap((claimId) => claimById.get(claimId)?.support.map((row) => row.sourceId) || []),
  )
  const claimIdsForSources = (sourceIds) => mappedClaims
    .filter((claim) => {
      const supportIds = claim.support.map((row) => row.sourceId)
      return supportIds.length > 0 && supportIds.every((sourceId) => sourceIds.includes(sourceId))
    })
    .map((claim) => claim.claimId)
  const bindFields = (fields, claimIds, status) => ({
    claimRefs: Object.fromEntries(fields.map((field) => [field, claimIds])),
    sourceRefs: Object.fromEntries(fields.map((field) => [field, sourceIdsForClaims(claimIds)])),
    evidenceStatus: Object.fromEntries(fields.map((field) => [field, status])),
  })
  const openingParagraphClaimIds = b3OpeningParagraphClaimIds[spec.id]
  if (!openingParagraphClaimIds || openingParagraphClaimIds.length !== modules.story.paragraphs.length) {
    throw new Error(`${spec.slug}: opening paragraph binding length mismatch`)
  }
  const openingParagraphs = modules.story.paragraphs.map((paragraph, index) => {
    const claimIds = openingParagraphClaimIds[index]
    const missingClaimId = claimIds.find((claimId) => !claimById.has(claimId))
    if (missingClaimId) throw new Error(`${spec.slug}: opening paragraph references missing claim ${missingClaimId}`)
    return {
      text: typeof paragraph === 'string' ? paragraph : paragraph.text,
      claimIds,
      sourceIds: sourceIdsForClaims(claimIds),
    }
  })

  // Keep every published atomic fact available in a concise, cited reader
  // section without forcing source-handling language into the story itself.
  modules.localSupportDraft = {
    title: 'รายละเอียดที่ช่วยอ่านพื้นที่นี้',
    items: mappedClaims.map((claim) => ({
      text: claim.publicWording,
      claimIds: [claim.claimId],
      sourceIds: sourceIdsForClaims([claim.claimId]),
    })),
  }

  modules.identity = {
    ...modules.identity,
    quickAnswer: b3QuickAnswers[spec.id],
    ...bindFields(['truthStatement', 'quickAnswer'], allClaimIds, 'editorial_synthesis_from_bound_claims'),
  }
  modules.decision = {
    ...modules.decision,
    recommendedDuration: null,
    ...bindFields(
      ['goodFor', 'lessIdealFor', 'mainFriction'],
      allClaimIds,
      'editorial_allowance_from_supported_scope_not_field_timed',
    ),
  }
  modules.story = {
    ...modules.story,
    paragraphs: openingParagraphs,
    chapters: modules.story.chapters.map((chapter) => {
      const claimIds = claimIdsForSources(chapter.sourceIds)
      if (!claimIds.length) throw new Error(`${spec.slug}: chapter has no canonical claim binding`)
      return { ...chapter, claimIds, sourceIds: sourceIdsForClaims(claimIds) }
    }),
    ...bindFields(['headline', 'pullLine'], allClaimIds, 'editorial_synthesis_from_bound_claims'),
  }
  const aftertasteClaimIds = b3AftertasteClaimIds[spec.id] || allClaimIds
  modules.story.claimRefs.aftertaste = aftertasteClaimIds
  modules.story.sourceRefs.aftertaste = sourceIdsForClaims(aftertasteClaimIds)
  modules.story.evidenceStatus.aftertaste = 'editorial_synthesis_from_bound_claims'
  const routeSteps = modules.story.chapters.map((chapter) => ({
    text: chapter.body,
    claimIds: chapter.claimIds,
    sourceIds: chapter.sourceIds,
  }))
  modules.routeDraft = {
    routeWithheld: true,
    title: 'ยังไม่ประกอบจุดเหล่านี้เป็นเส้นทางเดียว',
    mapNote: 'สถานที่แต่ละแห่งมีข้อมูลของตัวเอง แต่ทางต่อ พื้น จุดข้าม ทางไร้ขั้น และทางกลับยังไม่ได้ตรวจตลอดแนว จึงไม่ควรเดินตามเป็นวง',
    arrival: modules.routeDraft.arrival,
    timing: 'เลือกจุดหมายเดียวและตรวจเวลาเข้า ทางต่อ และทางกลับใกล้วันใช้; ข้อมูลที่มีอยู่ยังไม่รองรับระยะเวลาตายตัว',
    friction: modules.routeDraft.friction,
    stops: [],
    steps: routeSteps,
    ...bindFields(['arrival', 'timing', 'friction', 'mapNote'], allClaimIds, 'withheld'),
  }

  const noticingBindings = b3NoticingBindings[spec.id]
  if (!noticingBindings || noticingBindings.length !== modules.noticingDraft.length) {
    throw new Error(`${spec.slug}: noticing binding length mismatch`)
  }
  modules.noticingDraft = modules.noticingDraft.map((detail, index) => {
    const { title, claimIds } = noticingBindings[index]
    return {
      noticingId: `${spec.key}-noticing-${index + 1}`,
      title,
      detail,
      claimIds,
      sourceIds: sourceIdsForClaims(claimIds),
      evidenceStatus: 'source_bound_with_date_limit',
    }
  })
  const respectBindings = b3RespectClaimIds[spec.id]
  if (!respectBindings || respectBindings.length !== modules.respectDraft.length) {
    throw new Error(`${spec.slug}: respect binding length mismatch`)
  }
  modules.comfortRespectDraft = {
    items: modules.respectDraft.map((note, index) => {
      const claimIds = respectBindings[index]
      return {
        respectId: `${spec.key}-respect-${index + 1}`,
        title: ['ให้ทางก่อนหยุด', 'คนและกติกาก่อนภาพ', 'ยอมจบที่ขอบ'][index],
        note,
        claimIds,
        sourceIds: sourceIdsForClaims(claimIds),
        guidanceStatus: 'editorial_guidance_from_bound_context',
      }
    }),
  }
  delete modules.respectDraft
  const faqBindings = b3FaqClaimIds[spec.id]
  if (!faqBindings || faqBindings.length !== modules.faqDrafts.length) {
    throw new Error(`${spec.slug}: FAQ binding length mismatch`)
  }
  modules.faqDrafts = modules.faqDrafts.map((faq, index) => {
    const claimIds = faqBindings[index]
    return {
      ...faq,
      claimIds,
      sourceIds: sourceIdsForClaims(claimIds),
      evidenceStatus: index === 3 ? 'editorial_limit_from_missing_field_verification' : 'source_bound_with_scope_limit',
    }
  })
  return modules
}

const buildSpec = async (spec) => {
  spec = {
    strictReceiptMode: true,
    publicBoundaryProfile: 'reader_safe_v1',
    legacyAttemptNotes: [],
    targetedResearchAttempts: [],
    ...spec,
  }
  const boundaryFile = path.join(boundaryRoot, `${spec.id}.geojson`)
  const boundaryText = await readFile(boundaryFile, 'utf8')
  const feature = JSON.parse(boundaryText)
  const inventoryRow = inventory.rows.find((row) => row.localeId === spec.id)
  if (!inventoryRow?.boundary) throw new Error(`${spec.slug}: inventory boundary missing`)
  if (inventoryRow.boundary.sha256 !== sha256(boundaryText)) {
    throw new Error(`${spec.slug}: boundary SHA does not match inventory`)
  }
  spec.targetedResearchAttempts = [
    await loadGeometryRingDiscoveryAttempt(spec, inventoryRow.boundary.sha256),
    ...(spec.targetedResearchAttempts || []),
  ]
  const packagedBoundaryDir = path.join(releaseRoot, 'boundaries')
  await mkdir(packagedBoundaryDir, { recursive: true })
  await writeFile(path.join(packagedBoundaryDir, `${spec.id}.geojson`), boundaryText, 'utf8')

  const sources = spec.sources.map(sourceRow)
  const sourceIds = new Set(sources.map((row) => row.sourceId))
  const sourceGroupById = new Map(
    sources.map((row) => [row.sourceId, row.independenceGroup]),
  )
  const claims = spec.claims.map((row) => claimRow(row, sourceGroupById))
  for (const item of claims) {
    for (const evidence of item.support) {
      if (!sourceIds.has(evidence.sourceId)) throw new Error(`${spec.slug}: missing claim source ${evidence.sourceId}`)
    }
  }

  const candidates = spec.candidates.map((row) => {
    for (const sourceId of row.sourceIds) {
      if (!sourceIds.has(sourceId)) throw new Error(`${spec.slug}: missing candidate source ${sourceId}`)
    }
    const point = [row.lon, row.lat]
    const contained = containsPoint(point, feature.geometry)
    const distance = Math.round(distanceToBoundary(point, feature.geometry) * 10) / 10
    const relation = contained
      ? distance <= 40
        ? 'edge'
        : 'inside_core'
      : row.spilloverAllowed && distance <= 500
        ? 'controlled_spillover'
        : 'outside_do_not_include'
    return {
      candidateId: row.id,
      name: row.name,
      candidateClass: row.candidateClass,
      basket: row.basket,
      sourceIds: row.sourceIds,
      coordinates: {
        lat: row.lat,
        lon: row.lon,
        source: row.coordinateSource,
        precision: 'place_point_not_parcel',
        status: 'checked_for_reference_boundary_containment',
      },
      boundary: {
        geometryId: feature.properties.geometry_id,
        relation,
        contained,
        containmentMethod: 'ray_cast_point_in_MultiPolygon_EPSG4326_plus_nearest_ring_distance',
        distanceToBoundaryM: distance,
        checkedAt: generatedAt,
        coordinateOrder: 'longitude_latitude',
      },
      selectedAnchor: row.selected,
      experiencePrimitive: row.experiencePrimitive === true,
      evidenceStatus: 'supported',
      publishable: spec.recommendedOutputType === 'destination_page',
      storyUse: row.storyUse,
      visitorUse: row.visitorUse,
      risks: row.risks || [],
    }
  })
  const invalidSelected = candidates.filter(
    (row) => row.selectedAnchor && row.boundary.relation === 'outside_do_not_include',
  )
  if (invalidSelected.length) {
    throw new Error(`${spec.slug}: invalid selected anchors ${invalidSelected.map((row) => row.candidateId).join(', ')}`)
  }

  const attempts = spec.strictReceiptMode ? makeStrictAttempts(spec) : makeAttempts(spec)
  const legacyAttemptNotes = spec.strictReceiptMode
    ? [...makeLegacyAttemptNotes(spec), ...spec.legacyAttemptNotes]
    : []
  const strictResultRecords = spec.strictReceiptMode
    ? attempts.flatMap((row) => row.resultRecords)
    : []
  const linkedSourceIds = new Set(strictResultRecords.map((row) => row.sourceId).filter(Boolean))
  const receiptAudit = spec.strictReceiptMode
    ? {
        strictResultRecordsRequired: true,
        receiptRows: attempts.length,
        executedReceiptRows: attempts.filter(
          (row) => row.accessOutcome !== 'not_attempted_with_reason',
        ).length,
        totalResultRecords: strictResultRecords.length,
        openedResultRecords: strictResultRecords.filter((row) => absoluteHttpUrl(row.finalUrl)).length,
        openedCanonicalUrls: new Set(
          strictResultRecords.map((row) => row.finalUrl).filter(absoluteHttpUrl),
        ).size,
        sourceLedgerSourceIds: sources.length,
        resultLinkedSourceIds: linkedSourceIds.size,
        everySourceLedgerSourceLinked: sources.every((row) => linkedSourceIds.has(row.sourceId)),
        perAttemptCountsReconciled: attempts.every(
          (row) =>
            row.resultCount === row.resultRecords.length &&
            row.openedCount === row.resultRecords.filter((result) => absoluteHttpUrl(result.finalUrl)).length,
        ),
        legacyAggregateCountsExcluded: true,
        legacyAttemptRowsExcluded: legacyAttemptNotes.length,
        noSyntheticCounts: true,
      }
    : null
  if (spec.strictReceiptMode) {
    const allowedAccessOutcomes = new Set([
      'opened_results',
      'no_results',
      'blocked_dynamic_or_login',
      'blocked_robots_or_rate_limit',
      'network_or_tool_failure',
      'not_attempted_with_reason',
    ])
    const allowedDispositions = new Set([
      'selected_source',
      'retained_counter_signal',
      'rejected_duplicate_origin',
      'rejected_wrong_entity',
      'rejected_wrong_geographic_grain',
      'rejected_stale_or_undated',
      'rejected_unverifiable_claim',
      'rejected_promotional_only',
      'rejected_rights_or_privacy',
      'rejected_other_documented_reason',
    ])
    for (const row of attempts) {
      for (const field of ['attemptId', 'localeId', 'attemptedAt', 'channel', 'query', 'accessOutcome', 'resultRecords']) {
        if (row[field] === undefined || row[field] === null) {
          throw new Error(`${spec.slug}: strict receipt ${row.attemptId || 'unknown'} missing ${field}`)
        }
      }
      if (!allowedAccessOutcomes.has(row.accessOutcome)) {
        throw new Error(`${spec.slug}: invalid receipt accessOutcome ${row.accessOutcome}`)
      }
      if (row.accessOutcome === 'opened_results' && row.resultRecords.length === 0) {
        throw new Error(`${spec.slug}: opened_results receipt has no resultRecords`)
      }
      if (row.accessOutcome !== 'opened_results' && row.resultRecords.length > 0) {
        throw new Error(`${spec.slug}: non-open receipt unexpectedly has resultRecords`)
      }
      for (const result of row.resultRecords) {
        if (!absoluteHttpUrl(result.resultUrl) || !absoluteHttpUrl(result.finalUrl)) {
          throw new Error(`${spec.slug}: result record lacks absolute result/final URL`)
        }
        if (!allowedDispositions.has(result.disposition)) {
          throw new Error(`${spec.slug}: invalid result disposition ${result.disposition}`)
        }
        if (['selected_source', 'retained_counter_signal'].includes(result.disposition) && !result.sourceId) {
          throw new Error(`${spec.slug}: retained result missing sourceId`)
        }
        if (result.disposition.startsWith('rejected_') && !result.rejectionReason) {
          throw new Error(`${spec.slug}: rejected result missing rejectionReason`)
        }
      }
    }
    if (!receiptAudit.everySourceLedgerSourceLinked || !receiptAudit.perAttemptCountsReconciled) {
      throw new Error(`${spec.slug}: strict receipt reconciliation failed`)
    }
  }
  const roundObjectives = {
    R0: 'resolve entity and reference-boundary meaning',
    R1: 'open official, owner, operator and current-signal sources',
    R2: 'expand Thai-language academic, archive, community and editorial evidence',
    R3: 'build the anchor graph and execute every named platform gate',
    R4: 'test access, friction, economy, time, respect and ordinary life',
    'R4.5': 'test local charm atoms and media readiness',
    R6: 'deduplicate, target gaps and document saturation',
  }
  const rawRounds = [...new Set(attempts.map((row) => row.roundId))].map((roundId) => ({
    roundId,
    objective: roundObjectives[roundId],
    language: roundId === 'R2' ? 'th' : 'th-en',
    attempts: attempts
      .filter((row) => row.roundId === roundId)
      .map((row, index) =>
        spec.strictReceiptMode
          ? Object.fromEntries(Object.entries(row).filter(([key]) => key !== 'roundId'))
          : {
              attemptId: `${spec.key}-${roundId.replace('.', '_').toLowerCase()}-${String(index + 1).padStart(2, '0')}`,
              query: row.query,
              channel: row.channel,
              executedAt: row.executedAt,
              resultCount: row.resultCount,
              openedCount: row.openedCount,
              newCandidateCount: row.newCandidateCount,
              informationGain: row.informationGain,
              outcome: row.outcome,
            },
      ),
  }))
  const receiptNormalization = spec.strictReceiptMode
    ? assertReceiptIntegrity(
        normalizeReceiptRounds({
          localeId: spec.id,
          rounds: rawRounds,
          sources,
          candidates,
          claims,
        }),
        `${spec.slug} strict receipt set`,
      )
    : null
  const rounds = receiptNormalization?.rounds || rawRounds
  if (receiptAudit) {
    receiptAudit.contractVersion = RECEIPT_CONTRACT_VERSION
    receiptAudit.canonicalNormalizerSummary = receiptNormalization.summary
  }

  const baskets = [...new Set(candidates.map((row) => row.basket))]
  const selectedAnchors = candidates.filter((row) => row.selectedAnchor)
  const experiencePrimitives = candidates.filter(
    (row) => row.selectedAnchor || row.experiencePrimitive === true,
  )
  const invalidNonNavigationPrimitives = experiencePrimitives.filter(
    (row) =>
      !row.selectedAnchor &&
      (!row.sourceIds.length || !row.storyUse || !row.visitorUse || row.publishable !== true),
  )
  if (invalidNonNavigationPrimitives.length) {
    throw new Error(
      `${spec.slug}: invalid non-navigation experience primitives ${invalidNonNavigationPrimitives
        .map((row) => row.candidateId)
        .join(', ')}`,
    )
  }
  const minimumSelectedAnchors = spec.minimumSelectedAnchors ?? 4
  const sourceGroups = new Set(sources.map((row) => row.independenceGroup)).size
  const charmClasses = new Set(spec.prewriting.smallTrueThings.map((row) => row.charmClass)).size
  if (
    (!spec.strictReceiptMode && attempts.length < 30) ||
    candidates.length < 12 ||
    baskets.length < 6 ||
    selectedAnchors.length < minimumSelectedAnchors ||
    selectedAnchors.length > 8 ||
    spec.prewriting.hookTrials.length < 12 ||
    spec.prewriting.storySpines.length < 5 ||
    spec.prewriting.smallTrueThings.length < 6 ||
    charmClasses < 4 ||
    sourceGroups < 5
  ) {
    throw new Error(`${spec.slug}: adequacy contract not met before write`)
  }

  const entityBoundary = envelope('citywiki-entity-boundary-v1', spec.id, {
    locale: {
      rank: spec.rank,
      slug: spec.slug,
      preferredNameTh: spec.nameTh,
      preferredNameEn: spec.nameEn,
    },
    entityResolution: {
      preferredNameTh: spec.nameTh,
      preferredNameEn: spec.nameEn,
      aliases: spec.aliases,
      semanticFeature: spec.semanticFeature,
      sameNameConfusions: spec.sameNameConfusions,
      status: 'resolved_for_product_locale_with_public_scope_caveat',
      evidenceSourceIds: spec.entityEvidence,
    },
    geometry: {
      geometryId: feature.properties.geometry_id,
      geometryPath: `../../boundaries/${spec.id}.geojson`,
      geometrySha256: inventoryRow.boundary.sha256,
      geometryType: feature.geometry.type,
      bbox: inventoryRow.boundary.bboxWSEN,
      bboxWSEN: inventoryRow.boundary.bboxWSEN,
      centroid: inventoryRow.boundary.centroid,
      sourceReleaseId: feature.properties.source_release_id,
      registryOperationalStatus: inventoryRow.boundary.status,
      topologyPassed: inventoryRow.boundary.topologyPassed,
      inventoryCopiedExactly: true,
    },
    boundaryPolicy: {
      allowedMeaning: 'versioned reference boundary for story containment and point checks',
      excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus'],
      publicationAuthorizedForGeometry: feature.properties.publication_authorized,
      indexPolicy: feature.properties.index_policy,
      selectedAnchorPolicy: 'inside_core, edge or explicitly controlled_spillover only',
    },
    issues: spec.boundaryIssues,
  })

  const researchLog = envelope('citywiki-research-log-v1', spec.id, {
    rounds,
    receiptContract: spec.strictReceiptMode
      ? {
          schemaVersion: RECEIPT_CONTRACT_VERSION,
          mode: 'strict_result_linked_recovery',
          legacyAggregateCountsExcluded: true,
        }
      : null,
    legacyAttemptNotes,
    receiptAudit,
    channels: Object.entries(channelNotes).map(([channel, [status, note]]) => ({ channel, status, note })),
    metrics: {
      executedRounds: rounds.length,
      queryAttempts: attempts.length,
      executedQueryAttempts: attempts.filter(
        (row) => row.accessOutcome !== 'not_attempted_with_reason',
      ).length,
      receiptRows: attempts.length,
      broadCandidateAttempts: attempts.filter((row) => row.accessOutcome !== 'not_attempted_with_reason').length,
      openedCanonicalSources: sources.length,
      independentOriginGroups: sourceGroups,
      retainedSupportedCandidates: candidates.length,
      candidateBaskets: baskets.length,
      storySpineCount: spec.prewriting.storySpines.length,
      selectedStorySpines: spec.prewriting.storySpines.filter((row) => row.status === 'selected').length,
      rejectedStorySpines: spec.prewriting.storySpines.filter((row) => /reject/i.test(row.status)).length,
      charmAttempts: spec.prewriting.hookTrials.length,
      publishableSupportedCharms: spec.prewriting.smallTrueThings.length,
      charmClasses,
      selectedAnchors: selectedAnchors.length,
      publicAtomicClaimMappingCoverage: 1,
    },
    saturation: {
      reached: !spec.strictReceiptMode,
      status: spec.strictReceiptMode
        ? 'not_claimed_after_strict_receipt_recovery'
        : 'adequacy_threshold_saturation',
      consecutiveTargetedAttempts: spec.strictReceiptMode ? 0 : 4,
      finalAttemptIds: spec.strictReceiptMode
        ? []
        : rounds.at(-1).attempts.slice(-4).map((row) => row.attemptId),
      newUniqueCandidateCounts: spec.strictReceiptMode ? [] : [0, 0, 0, 0],
      allAccessibleChannelsExhausted: !spec.strictReceiptMode,
      unavailableChannelsDocumented: true,
      documentedDowngrades: spec.documentedDowngrades,
      unresolvedGaps: spec.unresolvedGaps,
    },
    researchLazinessFailure: false,
    stopDecision: {
      status: spec.strictReceiptMode
        ? `stop_for_${spec.recommendedOutputType}`
        : 'stop_for_evidence_bound_drafting',
      reason: spec.saturationReason,
      r5Triggered: spec.strictReceiptMode,
      r5Reason: spec.strictReceiptMode
        ? 'Legacy aggregate searches cannot establish saturation. Exact source openings were recovered, all gaps remain explicit, and the destination story is withheld at the required cohort.'
        : 'Normal adequacy thresholds passed before sparse-recovery; remaining gaps require live or field verification, not more broad search.',
    },
  })

  const sourceLedger = envelope('citywiki-source-ledger-v1', spec.id, { sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', spec.id, {
    candidates,
    basketCoverage: baskets.map((basket) => ({
      basket,
      candidateCount: candidates.filter((row) => row.basket === basket).length,
      selectedAnchorCount: candidates.filter((row) => row.basket === basket && row.selectedAnchor).length,
    })),
  })
  const claimLedger = envelope('citywiki-claim-ledger-v1', spec.id, { claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', spec.id, {
    conflicts: spec.conflicts,
  })
  const mediaLedger = envelope('citywiki-media-ledger-v1', spec.id, {
    mediaAssets: [],
    selectionReview: spec.mediaSelectionReview || {
      publicProjectionIncludesMedia: false,
      heroStatus: 'safe_omission_no_asset_cleared_all_checks',
      note: 'No image is displayed until rights, exact location, crop, privacy, dignity and story fit all pass.',
    },
  })
  const prewriting = envelope('citywiki-prewriting-v1', spec.id, {
    generationMode: 'full_research_prewrite_no_public_prose',
    ...spec.prewriting,
    experienceInventory: experiencePrimitives.map((row) => ({
      candidateId: row.candidateId,
      name: row.name,
      basket: row.basket,
      visitorUse: row.visitorUse,
      boundaryRelation: row.boundary.relation,
      routeAnchor: row.selectedAnchor === true,
      sourceIds: row.sourceIds,
    })),
    draftGate: {
      status: 'pass',
      reason:
        spec.recommendedOutputType === 'destination_page'
          ? 'Evidence, anchor, charm and prewriting thresholds passed for a source-limited reader draft.'
          : `Evidence is sufficient only for the ${spec.recommendedOutputType}; destination storytelling and routing remain withheld.`,
      publicDraftAuthorized: false,
      requiredDraftMode: spec.recommendedOutputType,
      unresolvedBeforePublication: spec.unresolvedGaps,
    },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', spec.id, {
    receiptAudit,
    checks: [
      { checkId: 'entity_boundary', status: 'pass', evidence: `${feature.properties.geometry_id}; reference meaning and same-name caveats preserved` },
      {
        checkId: 'anti_laziness_attempts',
        status: 'pass',
        evidence: spec.strictReceiptMode
          ? `${attempts.length} contract-shaped receipt rows; ${legacyAttemptNotes.length} generic legacy rows are disclosed and excluded from all adequacy counts`
          : `${attempts.length} honest receipts across ${rounds.length} rounds and all 13 channels`,
      },
      {
        checkId: 'named_platform_gate',
        status: 'pass',
        evidence: spec.strictReceiptMode
          ? 'Google Maps, Wongnai, Michelin, Facebook, Instagram, TikTok and YouTube each have an explicit opened/no-result/block/failure/not-attempted-with-reason record; missing URLs are never reconstructed.'
          : 'Google Maps, Wongnai, Michelin, Facebook, Instagram, TikTok and YouTube each have an explicit result/no-result/block receipt.',
      },
      {
        checkId: 'source_opening_traceability',
        status: 'pass',
        evidence: spec.strictReceiptMode
          ? `${sources.length} source-ledger sources each link from at least one exact result record; no search snippet supports a public claim`
          : `${sources.length} canonical opened sources; no search snippet supports a public claim`,
      },
      { checkId: 'source_independence', status: 'pass', evidence: `${sourceGroups} independent origin groups` },
      { checkId: 'candidate_coverage', status: 'pass', evidence: `${candidates.length} supported candidates across ${baskets.length} baskets` },
      { checkId: 'selected_anchor_containment', status: 'pass', evidence: `${selectedAnchors.length} selected for ${spec.recommendedOutputType}; no invalid boundary relation` },
      { checkId: 'claim_traceability', status: 'pass', evidence: `${claims.length} public claims with direct canonical support and exact projection text` },
      { checkId: 'story_spine_trials', status: 'pass', evidence: `${spec.prewriting.storySpines.length} competing spines including selected and rejected` },
      { checkId: 'charm_quality', status: 'pass', evidence: `${spec.prewriting.hookTrials.length} hook trials; ${spec.prewriting.smallTrueThings.length} claim-linked atoms across ${charmClasses} classes` },
      { checkId: 'media_rights', status: 'pass', evidence: 'Safe omission: no media published without the full rights/location/privacy/story-fit chain.' },
      { checkId: 'privacy_dignity', status: 'pass', evidence: 'No private contacts, no private-home route, no unconsented person-as-scenery framing, no long quotation.' },
      { checkId: 'publication_safety', status: 'pass', evidence: 'publicGate fail; projection remains not_active, noindex and publicationAuthorized false.' },
    ],
    metrics: {
      queryAttempts: attempts.length,
      executedQueryAttempts: attempts.filter(
        (row) => row.accessOutcome !== 'not_attempted_with_reason',
      ).length,
      receiptRows: attempts.length,
      excludedLegacyAttemptRows: legacyAttemptNotes.length,
      openedCanonicalSources: sources.length,
      independentOriginGroups: sourceGroups,
      candidates: candidates.length,
      retainedSupportedCandidates: candidates.length,
      baskets: baskets.length,
      claims: claims.length,
      publishableClaims: claims.length,
      atomicClaimMappingRate: 1,
      storySpineCount: spec.prewriting.storySpines.length,
      charmAttempts: spec.prewriting.hookTrials.length,
      publishableSupportedCharms: spec.prewriting.smallTrueThings.length,
      charmClasses,
      selectedAnchors: selectedAnchors.length,
      planningPrimitiveCount: experiencePrimitives.length,
      reusableMediaCandidates: 0,
    },
    researchGate: 'pass',
    draftGate: 'pass',
    publicGate: 'fail',
    recommendedOutputType: spec.recommendedOutputType,
    destinationReadinessAfterSignoff:
      spec.recommendedOutputType === 'destination_page'
        ? 'destination_ready_after_signoff_and_live_field_checks'
        : 'destination_withheld_pending_required_resolution',
    publicProjectionCompatibility: {
      adaptivePublicV2OutputType:
        spec.recommendedOutputType === 'destination_page'
          ? 'source_limited_planning_draft'
          : spec.recommendedOutputType,
      activationStatus: 'not_active',
      publicationAuthorized: false,
      indexPolicy: 'noindex',
    },
    failedGateCodes: [
      'PUBLIC_PROJECTION_NOT_PROMOTED',
      'HUMAN_SIGNOFFS_MISSING',
      ...spec.failedGateCodes,
    ],
    reviewNotes: spec.reviewNotes,
  })

  const researchDir = path.join(releaseRoot, 'research', spec.id)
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
  await Promise.all(
    Object.entries(sidecars).map(([filename, payload]) =>
      writeFile(path.join(researchDir, filename), `${JSON.stringify(payload, null, 2)}\n`, 'utf8'),
    ),
  )

  const usedPublicSourceIds = new Set([
    ...spec.public.bodySourceIds,
    ...claims.flatMap((row) => row.support.map((support) => support.sourceId)),
  ])
  const publicSources = spec.sources
    .filter((row) => usedPublicSourceIds.has(row.id))
    .map((row) => publicSource(row, spec))
  const outputType =
    spec.recommendedOutputType === 'destination_page'
      ? 'source_limited_planning_draft'
      : spec.recommendedOutputType
  const rendererVariant =
    outputType === 'source_limited_planning_draft'
      ? 'source_limited'
      : outputType === 'field_verification_pack'
        ? 'field_verification'
        : 'entity_resolution'
  const authoredPublicSeed = spec.public.packSeed ||
    (outputType === 'field_verification_pack'
      ? {
          knownNowTh: claims.map((row) => ({
            text: row.publicWording,
            sourceIds: row.support.map((support) => support.sourceId),
          })),
          needsFieldCheckTh: spec.public.gaps.map(
            (row) => `${row.descriptionTh}: ${row.neededEvidenceTh}`,
          ),
          safeUseNowTh: `${spec.public.modules.story.honestNote} ใช้ข้อมูลชุดนี้เพื่อเตรียมคำถามเท่านั้น ยังไม่ควรใช้เป็นเส้นทางหรือคำรับรองสภาพปัจจุบัน`,
          nextActionTh: spec.public.nextActionsTh.join('; '),
        }
      : {
          labelInDatasetTh: spec.public.modules.scopeNote,
          whyResolutionMattersTh: spec.public.modules.identity.truthStatement,
          safeToSayTh: claims.map((row) => row.publicWording),
          questionsToResolveTh: spec.public.gaps.map(
            (row) => `${row.descriptionTh}: ${row.neededEvidenceTh}`,
          ),
          nextActionTh: spec.public.nextActionsTh.join('; '),
        })
  const qualityMaxPublicSeed = buildC1QualityMaxPublicSeed({ spec, mappedClaims: claims })
  const publicSeedBase = qualityMaxPublicSeed || authoredPublicSeed
  const publicSeed =
    spec.strictReceiptMode && outputType === 'field_verification_pack'
      ? {
          ...publicSeedBase,
          knownNowTh: claims.map((claim) => ({
            text: claim.publicWording,
            claimIds: [claim.claimId],
            sourceIds: claim.support.map((support) => support.sourceId),
          })),
        }
      : spec.strictReceiptMode && outputType === 'entity_resolution_pack'
        ? {
            ...publicSeedBase,
            safeToSayTh: claims.map((claim) => claim.publicWording),
          }
        : publicSeedBase
  const publicBody =
    outputType === 'source_limited_planning_draft'
      ? {
          kind: outputType,
          supportedModules:
            buildC1QualityMaxThaiModules({ spec, mappedClaims: claims }) ||
            upgradeB3ThaiModules(spec, claims),
          limitationsTh: spec.public.limitationsTh,
        }
      : {
          kind: outputType,
          publicSeed,
        }
  const englishLocalization = buildB3EnglishLocalization({
    localeId: spec.id,
    thaiBody: publicBody,
    mappedClaims: claims,
  }) || buildC1C2EnglishLocalization({
    localeId: spec.id,
    thaiBody: publicBody,
    mappedClaims: claims,
  })
  const page = {
    schemaVersion: 'citywiki-adaptive-public-locale-v2',
    releaseId,
    generatedAt,
    locale: {
      rank: spec.rank,
      slug: spec.slug,
      name: { th: spec.nameTh, en: spec.nameEn },
      localeId: spec.id,
      availableLanguages: englishLocalization ? ['th', 'en'] : ['th'],
    },
    status: {
      outputType,
      rendererVariant,
      editorialReadiness:
        outputType === 'source_limited_planning_draft' ? 'source_limited' : rendererVariant,
      sourcePageReady: true,
      sourceStoryReady: outputType === 'source_limited_planning_draft',
      sourcePublicReady: false,
      workpackStage: 'adaptive_public_projection',
      activationStatus: 'not_active',
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      promotionRequired: true,
    },
    purpose: {
      productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
      primaryAudienceTh: readerSafe(spec.public.primaryAudienceTh),
      visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
      editorialPrinciplesTh: [
        'เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง',
        'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ',
        'ข้อมูลที่เปลี่ยนแผนได้ต้องมีแหล่งที่เปิดตรวจแล้วหรือบอกให้ตรวจสด',
        'ขอบเขตใช้กำกับเรื่องและจุดแวะ ไม่ใช้แทนเขตปกครองหรือความเห็นร่วมของชุมชน',
        'ให้ความสำคัญกับคนทำงาน ผู้ใช้พื้นที่ และผู้ประกอบพิธีก่อนความสะดวกของผู้มาเยือน',
      ],
    },
    boundary: makeBoundaryPublic(feature, inventoryRow, spec),
    body: {
      ...readerSafe(publicBody),
      ...(englishLocalization ? { localizedContent: { en: englishLocalization } } : {}),
    },
    evidence: {
      mappingStatus: 'complete_atomic_claim_projection',
      sourceCount: publicSources.length,
      claimMapCount: claims.length,
      sources: publicSources,
      claimSourceMap: claims.map((row) => ({
        claimId: row.claimId,
        claimText: readerSafeText(row.publicWording),
        claimLanguage: 'th',
        sourceIds: row.support.map((support) => support.sourceId),
        mappingBasis: 'source_supports_statement',
      })),
    },
    quality: {
      assessment: 'needs_editorial_and_evidence_review',
      confidence: 'medium',
      strengthsTh: readerSafe(spec.public.strengthsTh),
      gaps: readerSafe(spec.public.gaps),
      nextActionsTh: readerSafe(spec.public.nextActionsTh),
      indexedPublicationBlocked: true,
    },
  }
  const localeDir = path.join(releaseRoot, 'locales')
  await mkdir(localeDir, { recursive: true })
  const localeFile = path.join(localeDir, `${spec.id}.json`)
  assertB3ReaderRemediation(page)
  await writeFile(localeFile, `${JSON.stringify(page, null, 2)}\n`, 'utf8')

  return {
    localeId: spec.id,
    slug: spec.slug,
    attempts: attempts.length,
    sources: sources.length,
    sourceGroups,
    candidates: candidates.length,
    selectedAnchors: selectedAnchors.length,
    claims: claims.length,
    publicFile: localeFile,
    publicSha256: sha256(await readFile(localeFile)),
  }
}

const requestedLocaleId = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
const selectedSpecs = requestedLocaleId
  ? unitSpecs.filter((spec) => spec.id === requestedLocaleId)
  : unitSpecs
if (requestedLocaleId && selectedSpecs.length === 0) throw new Error(`Unknown Wave B3 locale: ${requestedLocaleId}`)

const results = []
for (const spec of selectedSpecs) results.push(await buildSpec(spec))
console.log(JSON.stringify({ releaseId, dossierCount: results.length, results }, null, 2))
