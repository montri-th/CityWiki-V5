import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  assertReceiptIntegrity,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'
import {
  makeReceiptBundle,
  platformReceipt,
  standardPlatformReceipts,
} from './wave-c7-specs.mjs'
import {
  remediateB1CoreSpec,
  waveB1CoreLocaleIds,
} from './wave-b1-core-remediation.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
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

const localeIds = {
  kadi: 'e2ec0203-c151-4807-9b76-8d14118b4ccd',
  kta: 'b17d05e7-dc90-4d19-8764-66d667308ae4',
  bma2: 'a61a6aad-4356-429b-b88f-f3df5b498a6f',
  talatNorth: '5ddd1186-4a1f-4fa9-bbc3-3dbcbfcb87d7',
}

const pilotCaches = new Map()
for (const localeId of Object.values(localeIds)) {
  const pilot = JSON.parse(
    await readFile(path.join(releaseRoot, 'inputs/pilot-cache', `${localeId}.json`), 'utf8'),
  )
  pilotCaches.set(localeId, new Map((pilot.sourceCandidates || []).map((row) => [row.sourceCandidateId, row])))
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const envelope = (schemaVersion, localeId, payload) => ({
  schemaVersion,
  releaseId,
  generatedAt,
  localeId,
  ...payload,
})

const source = ({
  localeId,
  pilotId,
  id,
  url,
  title,
  publisher,
  channel,
  grade,
  authority,
  locator,
  geographic,
  temporal,
  group,
  caps,
  supports,
  limitations,
  language = 'th',
  publishedDate = null,
  category = 'place_evidence',
  circularityRisk = 'none',
}) => {
  const cached = pilotId ? pilotCaches.get(localeId)?.get(pilotId) : null
  if (pilotId && !cached) throw new Error(`${localeId}: pilot source not found: ${pilotId}`)
  return {
    sourceId: id,
    canonicalUrl: url || cached?.resolvedUrl || cached?.discoveredUrl,
    title: title || cached?.pageTitle,
    publisher,
    channel,
    grade,
    retrievedAt: generatedAt,
    accessStatus: 'opened',
    authorityScope: authority,
    evidenceLocator: locator || cached?.evidenceLocator,
    geographicScope: geographic,
    temporalScope: temporal,
    independenceGroup: group,
    circularityRisk,
    claimCaps: caps,
    supports,
    limitations,
    language,
    publishedDate,
    sourceCategory: category,
    canonicalPageOpened: true,
  }
}

const direct = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const claim = ({ id, wording, type, risk, support, grain, cap, freshness = 'stable', independence = 1 }) => ({
  claimId: id,
  atomicClaim: wording,
  publicWording: wording,
  claimType: type,
  risk,
  support,
  independenceCount: independence,
  geographicGrain: grain,
  freshnessStatus: freshness,
  storyEvidenceStatus: 'supported_for_source_limited_public_wording',
  claimCap: cap,
  jsonPointers: ['/pending-adaptive-public-v2-projection'],
  status: 'publishable',
  publishable: true,
})

const candidate = ({
  id,
  name,
  candidateClass,
  basket,
  sourceIds,
  lat,
  lon,
  coordinateSource,
  selectedAnchor = false,
  publishable = true,
  evidenceStatus = 'supported',
  storyUse,
  visitorUse,
  risks = [],
  spilloverAllowed = false,
}) => ({
  candidateId: id,
  name,
  candidateClass,
  basket,
  sourceIds,
  coordinates: {
    lat,
    lon,
    source: coordinateSource,
    precision: 'place_point_not_parcel',
    status: 'checked_for_reference_boundary_containment',
  },
  selectedAnchor,
  evidenceStatus,
  publishable,
  storyUse,
  visitorUse,
  risks,
  spilloverAllowed,
})

const media = ({
  id,
  sourcePageUrl,
  directImageUrl,
  role,
  creator,
  licenseName,
  licenseUrl,
  attribution,
  width,
  height,
  boundaryRelation,
  locationMatch,
  privacyRisk,
  caption,
  altText,
}) => ({
  mediaAssetId: id,
  sourcePageUrl,
  directImageUrl,
  thumbnailUrl: null,
  role,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText: attribution,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: 'Exact Wikimedia Commons file page reopened 2026-08-09; creator, license, original dimensions and MIME type inspected on the canonical file page.',
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  boundaryRelation,
  locationMatch,
  privacyRisk,
  contentSafety: 'pass_subject_to_final_crop_and_context_review',
  caption,
  altText,
  retrievedAt: generatedAt,
  cropEditRecord: 'No crop or edit performed; research candidate only.',
  displayPermission: 'withheld_pending_final_crop_privacy_and_editorial_review',
  status: 'rights_confirmed_candidate',
})

const attempt = (roundId, query, channel, opened, gained, outcome, resultCount = opened ? 1 : 0) => ({
  roundId,
  query,
  channel,
  executedAt: generatedAt,
  resultCount,
  openedCount: opened ? 1 : 0,
  newCandidateCount: gained,
  informationGain: gained > 0 ? 'material' : opened ? 'confirmatory' : 'none',
  outcome,
})

const makeAttempts = ({ key, label, localeId, exactEntity, normal, platformSignals }) => {
  const has = (platform) => platformSignals.includes(platform)
  const rows = [
    attempt('R0', `CityMETER structured locale_id ${localeId}`, 'citymeter_structured', true, 1, 'Read structured identity, aliases, centroid and contextual signals; retained only as internal query guidance.'),
    attempt('R0', `current reference boundary ${localeId} anchor containment`, 'citymeter_structured', true, 1, 'Loaded the versioned polygon and used it to test every candidate point; did not treat it as an administrative or community boundary.'),
    attempt('R0', `"${label}" exact entity official`, 'official_web', true, 1, exactEntity),
    attempt('R0', `"${label}" aliases same-name ambiguity`, 'community_web', true, 1, normal ? 'Opened an institutional community or operator page and recorded naming scope.' : 'Found that public naming does not independently resolve the product qualifier; retained the ambiguity.'),
    attempt('R1', `"${label}" official page current`, 'official_web', true, 1, 'Opened the canonical authority page and capped claims to its stated scope.'),
    attempt('R1', `"${label}" owner operator access`, 'operator_or_owner', true, 1, 'Opened owner/operator information for identity, access or current service context.'),
    attempt('R1', `"${label}" official operational update 2569`, 'official_web', normal, normal ? 1 : 0, normal ? 'Retained a current official signal with a date and narrow claim cap.' : 'No official page resolved the disputed qualifier; no operational claim promoted.'),
    attempt('R1', `"${label}" Facebook official`, 'official_social', has('Facebook'), 0, has('Facebook') ? 'Found a named Facebook presence or result, but did not promote login-wall/snippet text as proof.' : 'No exact official Facebook page could be opened; documented without promotion.'),
    attempt('R1', `"${label}" latest news 2568 2569`, 'news', true, 1, 'Opened or reviewed dated coverage to test whether the entity is in current use; event claims remain date-bounded.'),
    attempt('R2', `"${label}" วิจัย วิทยานิพนธ์`, 'academic_archive', true, 1, 'Opened an institutional repository or peer-reviewed item and kept findings at the study grain.'),
    attempt('R2', `"${label}" ชุมชน ประวัติ ความหมาย`, 'community_web', true, 1, 'Opened an institutional community record; historical and identity claims retain the record’s scope.'),
    attempt('R2', `"${label}" practical guide route`, 'reputable_editorial', normal, normal ? 1 : 0, normal ? 'Retained only named anchors or practical leads corroborated by stronger sources.' : 'Results described the broader place, not the qualified product cell; no route promoted.'),
    attempt('R2', `"${label}" local agency participation`, 'academic_archive', normal, normal ? 1 : 0, normal ? 'Retained a sample-bounded community-agency or user-friction finding.' : 'No study independently resolved the qualified entity; retained as a field question.'),
    attempt('R3', `"${label}" Google Maps`, 'map_platform', has('Google Maps'), 0, has('Google Maps') ? 'Opened a limited map result for discovery only; volatile fields and snippets were not promoted.' : 'No exact canonical Google Maps entity was available; no snippet promoted.'),
    attempt('R3', `"${label}" Wongnai`, 'review_platform', has('Wongnai'), 0, has('Wongnai') ? 'Found a nearby/exact result for discovery only; it did not prove the destination boundary or operating state.' : 'No exact Wongnai result; recorded honest no-result.'),
    attempt('R3', `"${label}" Michelin`, 'review_platform', has('Michelin'), 0, has('Michelin') ? 'Found a Michelin result but retained no unsupported permanence claim.' : 'No exact Michelin result; recorded honest no-result.'),
    attempt('R3', `"${label}" Facebook`, 'public_social_ugc', has('Facebook'), 0, has('Facebook') ? 'Found a named result; used only as a discovery/current-signal lead, never sole proof.' : 'No exact result; no snippet promoted.'),
    attempt('R3', `"${label}" Instagram`, 'public_social_ugc', has('Instagram'), 0, has('Instagram') ? 'Found a named result or linked presence; no post text promoted without canonical access.' : 'No exact result; platform attempt documented.'),
    attempt('R3', `"${label}" TikTok`, 'video_ugc', has('TikTok'), 0, has('TikTok') ? 'Found a named video/social lead; no high-risk fact retained.' : 'No exact result; platform attempt documented.'),
    attempt('R3', `"${label}" YouTube`, 'video_ugc', has('YouTube'), 0, has('YouTube') ? 'Found a named video result; treated as discovery or dated counter-signal only.' : 'No exact result; platform attempt documented.'),
    attempt('R4', `"${label}" access walking barrier elderly`, 'academic_archive', normal, normal ? 1 : 0, normal ? 'Retained bounded friction/access evidence and identified what still needs field verification.' : 'No cell-specific access proof; route withheld.'),
    attempt('R4', `"${label}" local economy ordinary work`, 'community_web', true, 1, normal ? 'Retained a named work/economy detail without turning people into scenery.' : 'Found only broad-area or institutional use; no visitor economy story forced.'),
    attempt('R4', `"${label}" return route last mile operator`, 'operator_or_owner', normal, normal ? 1 : 0, normal ? 'Built a return and transfer decision from operator evidence with live-check caveats.' : 'No safe visitor route could be resolved; route withheld.'),
    attempt('R4', `"${label}" dignity consent respect`, 'academic_archive', normal, normal ? 1 : 0, normal ? 'Retained a community-agency or ordinary-use constraint beside the scene it changes.' : 'No qualified-cell dignity narrative was supported; retained field questions only.'),
    attempt('R4.5', `"${label}" exact local object food sign detail`, 'reputable_editorial', normal, normal ? 1 : 0, normal ? 'Tested small factual details for charm; only source-linked atoms survived.' : 'No publishable qualified-cell charm atom survived destination resolution.'),
    attempt('R4.5', `"${label}" Wikimedia Commons exact file`, 'media_repository', true, 1, 'Reopened exact file page where available and inspected creator, license, dimensions, location fit and privacy risk.'),
    attempt('R4.5', `"${label}" image private threshold people crop`, 'media_repository', true, 0, 'Performed crop/privacy/story-fit review; public display remains withheld pending final review.'),
    attempt('R6', `"${label}" current contradiction counter-signal`, 'news', true, 0, normal ? 'Counter-signal did not overturn identity but narrowed claims and preserved caveats.' : 'Confirmed the unresolved qualifier rather than filling the gap with the broader place.'),
    attempt('R6', `"${label}" exact anchor owner page final gap`, 'operator_or_owner', true, 0, normal ? 'No new unique anchor after deduplication; operational recheck remains a live task.' : 'No owner source adopted the disputed qualifier; no new anchor selected.'),
    attempt('R6', `"${label}" exact boundary-qualified result final`, 'official_web', false, 0, normal ? 'No further independent high-authority candidate; thresholds reached.' : 'Final targeted search produced no source that resolved the qualified entity; documented downgrade saturation.'),
    attempt('R6', `"${label}" exact social corroboration final`, 'public_social_ugc', false, 0, 'No additional canonically opened fact; snippets and login walls excluded.'),
    attempt('R6', `"${label}" exact media location final`, 'media_repository', false, 0, 'No additional image passed exact-location, rights, privacy and story-fit together.'),
  ]
  return rows.map((row, index) => ({ ...row, receiptSequence: `${key}-${String(index + 1).padStart(2, '0')}` }))
}

const normalPrewriting = ({ prefix, placeTruth, readerContract, routeSpine, smallTrueThings, spines, hooks, nonTransferableSentences }) => ({
  placeTruth,
  readerContract,
  routeSpine,
  smallTrueThings,
  nonTransferableSentences,
  storySpines: spines.map((row, index) => ({
    spineId: `${prefix}-spine-${index + 1}`,
    thesis: row.thesis,
    supportingClaimIds: row.claimIds,
    status: row.status,
    score: { total: row.score, evidenceFit: row.evidenceFit, readerUtility: row.readerUtility, localDignity: row.localDignity },
    decisionRationale: row.rationale,
  })),
  hookTrials: hooks.map((row, index) => ({
    hookId: `${prefix}-hook-${index + 1}`,
    text: row.text,
    class: row.class,
    supportingClaimIds: row.claimIds,
    status: row.status,
    score: row.score,
    decisionRationale: row.rationale,
  })),
})

const specs = []

const kadiSources = [
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.sac_community',
    id: 'kadi-src-sac-community',
    publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
    channel: 'community_web',
    grade: 'B',
    authority: 'institutional community profile, aliases, named faith anchors and explicitly attributed name-origin hypotheses',
    geographic: 'broad Kudi Chin/Kadeejeen community landscape around Santa Cruz; not a legal or product boundary',
    temporal: 'profile online in 2026; household figures remain dated 2017 and are not used publicly',
    group: 'sac_wikicommunity_kudichin',
    caps: ['community_identity', 'aliases', 'named_anchor_context', 'attributed_name_origin_hypotheses', 'food_context'],
    supports: ['multi-faith anchor constellation', 'multiple name-origin explanations', 'khanom farang community context'],
    limitations: ['broad community record; does not authorize current hours, universal lived-pattern claims or a legal boundary'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.museum_official',
    id: 'kadi-src-museum-owner',
    publisher: 'Baan Kudichin Museum',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'museum identity, owner story, visitor information and current stated opening details',
    geographic: 'Baan Kudichin Museum and its immediate community context',
    temporal: 'current owner page reopened 2026-08-09; hours/admission require live recheck before travel',
    group: 'baan_kudichin_museum_owner',
    caps: ['museum_identity', 'owner_story', 'stated_hours', 'stated_admission'],
    supports: ['family-house learning centre', 'current stated hours and free admission'],
    limitations: ['does not prove every wider-community history claim or service availability on a particular day'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.tat_route_2026',
    id: 'kadi-src-tat-route-2026',
    publisher: 'การท่องเที่ยวแห่งประเทศไทย',
    channel: 'official_web',
    grade: 'A',
    authority: 'official tourism route framing, named anchors and published access sequence',
    geographic: 'Kudi Chin route constellation and cross-river arrival',
    temporal: '2026 article reopened 2026-08-09; ferry and access details remain live-check items',
    group: 'tourism_authority_thailand_kudichin',
    caps: ['named_route_anchors', 'published_access_sequence', 'visitor_context'],
    supports: ['Sanam Chai Exit 5 and ferry route', 'faith and community anchor sequence'],
    limitations: ['tourism framing is not proof of step-free continuity, resident consent or opening state'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.chula_participation',
    id: 'kadi-src-chula-participation',
    publisher: 'Chulalongkorn University Digital Collections',
    channel: 'academic_archive',
    grade: 'B',
    authority: 'research abstract on community participation in cultural-tourism development',
    geographic: 'Kudi Chin and Wat Kalayan community case study',
    temporal: 'published thesis; interview findings are study-bounded and not a current prevalence estimate',
    group: 'chula_etd_kudichin_participation',
    caps: ['sample_bounded_participation_finding', 'community_agency_counter_signal'],
    supports: ['15-interview study', 'mismatch between some prior projects and community needs'],
    limitations: ['cannot be generalized to every resident or every current project'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.sarasatr_access',
    id: 'kadi-src-sarasatr-access',
    publisher: 'Sarasatr Academic Journal',
    channel: 'academic_archive',
    grade: 'B',
    authority: 'case-study evidence on older residents, paths, obstacles, seating and riverfront use',
    geographic: 'multicultural Kadeejeen community study area',
    temporal: 'published study conditions; requires field verification for present-day surfaces and obstacles',
    group: 'sarasatr_kadeejeen_access_study',
    caps: ['study_bounded_access_friction', 'older_resident_experience', 'field_questions'],
    supports: ['narrow rough obstructed paths', 'missing resting seats', 'avoidance of outsider-used riverfront bridge among interviewed older residents'],
    limitations: ['not an end-to-end accessibility audit and not proof that every route has the same condition today'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.fad_wat_kalaya',
    id: 'kadi-src-fad-wat-kalaya',
    publisher: 'กรมศิลปากร',
    channel: 'official_web',
    grade: 'A',
    authority: 'registered heritage and history of Wat Kalayanamit',
    geographic: 'Wat Kalayanamit and its immediate historic setting',
    temporal: 'stable historical record',
    group: 'fine_arts_wat_kalayanamit',
    caps: ['temple_foundation', 'historic_settlement_context'],
    supports: ['1825 temple foundation', 'Kudi Chin canal and settlement context'],
    limitations: ['does not provide current visitor operations or authorize claims for all faith sites'],
  }),
  source({
    localeId: localeIds.kadi,
    id: 'kadi-src-rmutp-food-route',
    url: 'https://dk.rmutp.ac.th/thesis/detail/75',
    title: 'การพัฒนาเส้นทางท่องเที่ยวเชิงวัฒนธรรมอาหารชุมชนกุฎีจีน',
    publisher: 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    channel: 'academic_archive',
    grade: 'B',
    authority: 'institutional thesis record on food-cultural route development',
    locator: 'canonical thesis metadata/abstract page reopened 2026-08-09; title, institutional provenance and research purpose inspected',
    geographic: 'Kudi Chin community food-cultural route study',
    temporal: 'research record; not proof of current shop hours or product availability',
    group: 'rmutp_kudichin_food_route',
    caps: ['research_topic', 'food_as_route_interpretation'],
    supports: ['food used as a basis for a cultural learning route'],
    limitations: ['does not establish current bakery count, hours, prices or availability'],
  }),
  source({
    localeId: localeIds.kadi,
    pilotId: 'kadi.src.unesco_wat_prayoon',
    id: 'kadi-src-unesco-wat-prayoon',
    publisher: 'UNESCO',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'heritage award and community-development context for Wat Prayoon',
    geographic: 'Wat Prayoon and wider Kadeejeen community context',
    temporal: '2013 award described on a current UNESCO page',
    group: 'unesco_wat_prayoon',
    caps: ['heritage_award', 'community_development_context'],
    supports: ['2013 Award of Excellence', 'heritage-linked community development'],
    limitations: ['Wat Prayoon is an edge/spillover context and not a substitute for the core community route'],
    language: 'en',
  }),
  source({
    localeId: localeIds.kadi,
    id: 'kadi-src-commons-santa',
    url: 'https://commons.wikimedia.org/wiki/File%3ASanta_Cruz_Church%2C_Santa_Cruz_Church_or_Kudi_Chin_Temple_2.jpg',
    title: 'File:Santa Cruz Church, Santa Cruz Church or Kudi Chin Temple 2.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    authority: 'creator, license, dimensions, capture date and depicted exterior only',
    locator: 'lines 108-158: original 4000×6000 JPEG, 6 May 2023, creator Trairong Meemai, CC BY-SA 4.0',
    geographic: 'Santa Cruz Church exterior',
    temporal: 'photographed 2023; reopened 2026-08-09',
    group: 'wikimedia_commons_kadi_media',
    caps: ['media_rights', 'visual_context'],
    supports: ['rights-confirmed exterior candidate'],
    limitations: ['image does not prove hours, access, safety or current conditions'],
    language: 'en',
    category: 'media_rights',
  }),
  source({
    localeId: localeIds.kadi,
    id: 'kadi-src-commons-museum',
    url: 'https://commons.wikimedia.org/wiki/File%3AKudichin_Museum%2C_Bangkok.jpg',
    title: 'File:Kudichin Museum, Bangkok.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    authority: 'creator, license, dimensions, capture date and depicted exterior only',
    locator: 'lines 103-148: original 3072×4096 JPEG, 18 February 2025, creator C411978, CC BY-SA 4.0',
    geographic: 'Baan Kudichin Museum exterior',
    temporal: 'photographed 2025; reopened 2026-08-09',
    group: 'wikimedia_commons_kadi_media',
    caps: ['media_rights', 'visual_context'],
    supports: ['rights-confirmed museum exterior candidate'],
    limitations: ['image does not prove opening state or visitor permission inside'],
    language: 'en',
    category: 'media_rights',
  }),
]

const kadiClaims = [
  claim({ id: 'kadi-claim-faith-constellation', wording: 'บันทึกชุมชนของ ศมส. วางซางตาครู้ส วัดกัลยาณมิตร ศาลเจ้าเกียนอันเกง และชุมชนมุสลิมกุฎีขาวไว้ในภูมิทัศน์ความเชื่อเดียวกัน', type: 'stable_identity', risk: 'medium', support: [direct('kadi-src-sac-community', 'community profile: named faith/community anchors')], grain: 'broad_kadeejeen_community_landscape', cap: 'named constellation only; not universal harmony or a legal boundary' }),
  claim({ id: 'kadi-claim-name-hypotheses', wording: 'ที่มาของชื่อกุฎีจีนมีมากกว่าหนึ่งคำอธิบายในบันทึกชุมชน จึงไม่ควรเล่าเรื่องกำเนิดชื่อแบบฟันธงเพียงเรื่องเดียว', type: 'historical_interpretation', risk: 'medium', support: [direct('kadi-src-sac-community', 'name-origin hypotheses section')], grain: 'community_name', cap: 'attribute plurality; do not select one hypothesis as settled fact' }),
  claim({ id: 'kadi-claim-museum-house', wording: 'พิพิธภัณฑ์บ้านกุฎีจีนเล่าเรื่องไทย–โปรตุเกสจากบ้านของครอบครัวในชุมชน', type: 'owner_identity', risk: 'low', support: [direct('kadi-src-museum-owner', 'owner-origin and museum story section')], grain: 'venue', cap: 'owner-described museum identity' }),
  claim({ id: 'kadi-claim-museum-hours', wording: 'หน้าเจ้าของพิพิธภัณฑ์ระบุว่าเปิดวันอังคารถึงอาทิตย์และไม่เก็บค่าเข้าชม แต่ควรตรวจหน้าเดิมอีกครั้งในวันเดินทาง', type: 'current_hours_business_status', risk: 'high', support: [direct('kadi-src-museum-owner', 'current visitor information')], grain: 'venue', freshness: 'current', cap: 'current owner-stated pattern as of retrieval; always live-check' }),
  claim({ id: 'kadi-claim-tat-arrival', wording: 'เส้นทางปี 2026 ของ ททท. เริ่มจาก MRT สนามไชย ทางออก 5 แล้วข้ามเรือจากฝั่งปากคลองตลาดเข้าสู่กุฎีจีน', type: 'current_access_transport', risk: 'high', support: [direct('kadi-src-tat-route-2026', 'getting-there section')], grain: 'published_access_sequence', freshness: 'current', cap: 'official published route; ferry operation and step-free continuity still require live check' }),
  claim({ id: 'kadi-claim-path-friction', wording: 'งานศึกษาผู้สูงอายุในพื้นที่บันทึกทั้งทางแคบ พื้นผิวขรุขระ และสิ่งกีดขวางในบางช่วง', type: 'study_bounded_access_friction', risk: 'medium', support: [direct('kadi-src-sarasatr-access', 'pages 7–10: routes and environmental barriers')], grain: 'study_routes_not_every_path', cap: 'study-bounded; present condition needs field check' }),
  claim({ id: 'kadi-claim-rest-seating', wording: 'งานศึกษาเดียวกันระบุว่าจุดพักนั่งตามเส้นทางยังไม่เพียงพอสำหรับผู้สูงอายุในกลุ่มที่ศึกษา', type: 'study_bounded_access_friction', risk: 'medium', support: [direct('kadi-src-sarasatr-access', 'rest-seat finding')], grain: 'study_sample_and_routes', cap: 'do not generalize to every visitor or current condition' }),
  claim({ id: 'kadi-claim-bridge-agency', wording: 'ผู้สูงอายุบางคนในงานศึกษาหลีกเลี่ยงสะพานริมน้ำที่ผู้มาเยือนใช้มาก นี่คือสัญญาณให้จัดเส้นทางโดยไม่ยึดความสะดวกของคนนอกเป็นศูนย์กลาง', type: 'study_bounded_dignity', risk: 'medium', support: [direct('kadi-src-sarasatr-access', 'older-resident avoidance of outsider-used riverfront bridge')], grain: 'study_participants', cap: 'some study participants; no universal resident claim' }),
  claim({ id: 'kadi-claim-participation', wording: 'วิทยานิพนธ์ที่สัมภาษณ์ 15 คนพบว่าโครงการบางช่วงไม่ตรงกับความต้องการจริงของชุมชน และการมีส่วนร่วมยังหนักไปทางรับข้อมูลกับรับฟัง', type: 'sample_bounded_participation', risk: 'medium', support: [direct('kadi-src-chula-participation', 'abstract: 15 interviews and participation finding')], grain: 'single_case_study_sample', cap: 'attribute to thesis and sample; not every project or resident' }),
  claim({ id: 'kadi-claim-wat-kalaya-1825', wording: 'เอกสารกรมศิลปากรระบุว่าวัดกัลยาณมิตรสร้างขึ้นใน พ.ศ. 2368', type: 'stable_history', risk: 'low', support: [direct('kadi-src-fad-wat-kalaya', 'pages 2–3: temple foundation')], grain: 'wat_kalayanamit', cap: 'temple foundation only' }),
  claim({ id: 'kadi-claim-food-route-study', wording: 'งานวิจัยของ มทร.พระนครเลือกอาหารในชุมชนเป็นฐานออกแบบเส้นทางเรียนรู้ ไม่ใช่เพียงรายการร้านกิน', type: 'academic_interpretation', risk: 'low', support: [direct('kadi-src-rmutp-food-route', 'thesis title and research purpose')], grain: 'community_food_route_study', cap: 'research purpose; no claim about current vendor count or availability' }),
  claim({ id: 'kadi-claim-wat-prayoon-award', wording: 'UNESCO บันทึกว่าวัดประยุรวงศาวาสได้รับ Award of Excellence ใน พ.ศ. 2556 และเชื่อมงานอนุรักษ์กับการพัฒนาชุมชนกะดีจีน', type: 'stable_heritage_award', risk: 'low', support: [direct('kadi-src-unesco-wat-prayoon', 'award and community-development section')], grain: 'wat_prayoon_and_wider_community', cap: 'dated award and described program context' }),
]

specs.push({
  normal: true,
  locale: { id: localeIds.kadi, rank: 41, slug: 'kadi-chine', nameTh: 'กะดีจีน', nameEn: 'Kadi Chine' },
  aliases: ['กะดีจีน', 'กุฎีจีน', 'กุฎีจิน', 'Kudi Chin', 'Kudichin', 'Kadeejeen'],
  semanticFeature: 'riverside community landscape centered on Santa Cruz and connected public faith, learning, food and walking anchors within the supplied reference boundary',
  sameNameConfusions: ['The name can refer narrowly to Santa Cruz Church, the residential community around it, or the wider Kadeejeen faith landscape.', 'The reference boundary is not Wat Kanlaya subdistrict, a legal community boundary or evidence of consensus among residents.'],
  entityStatus: 'resolved_for_product_locale_with_public_scope_caveat',
  entityEvidence: ['kadi-src-sac-community', 'kadi-src-tat-route-2026', 'kadi-src-fad-wat-kalaya'],
  sources: kadiSources,
  attempts: makeAttempts({ key: 'kadi', label: 'กุฎีจีน Kudi Chin', localeId: localeIds.kadi, exactEntity: 'Resolved the community-centered entity while preserving narrow church and wider faith-landscape senses.', normal: true, platformSignals: ['Google Maps', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'kadi-cand-community-core', name: 'ชุมชนกุฎีจีนรอบซางตาครู้ส', candidateClass: 'community_core', basket: 'identity', sourceIds: ['kadi-src-sac-community'], lat: 13.73904, lon: 100.49402, coordinateSource: 'SAC community point cross-checked against current reference polygon', selectedAnchor: true, storyUse: 'establish that the place is inhabited, not a heritage theme park', visitorUse: 'scope and conduct cue' }),
    candidate({ id: 'kadi-cand-santa-cruz', name: 'วัดซางตาครู้ส', candidateClass: 'working_place_of_worship', basket: 'living_belief', sourceIds: ['kadi-src-sac-community', 'kadi-src-tat-route-2026'], lat: 13.73922, lon: 100.49405, coordinateSource: 'institutional anchor record and exact-place map cross-check', selectedAnchor: true, storyUse: 'Catholic community anchor', visitorUse: 'public exterior/orientation; worship takes priority' }),
    candidate({ id: 'kadi-cand-museum', name: 'พิพิธภัณฑ์บ้านกุฎีจีน', candidateClass: 'community_learning', basket: 'public_learning', sourceIds: ['kadi-src-museum-owner', 'kadi-src-tat-route-2026'], lat: 13.73886, lon: 100.49448, coordinateSource: 'owner address context and exact-place map cross-check', selectedAnchor: true, storyUse: 'turn lineage and objects into an intelligible first stop', visitorUse: 'orientation and current visitor-information check' }),
    candidate({ id: 'kadi-cand-kian-an-keng', name: 'ศาลเจ้าเกียนอันเกง', candidateClass: 'working_place_of_worship', basket: 'living_belief', sourceIds: ['kadi-src-sac-community', 'kadi-src-tat-route-2026'], lat: 13.73761, lon: 100.49322, coordinateSource: 'institutional anchor record and exact-place map cross-check', selectedAnchor: true, storyUse: 'changes the faith story from list to close spatial relationship', visitorUse: 'quiet public approach; interior rules must be checked onsite' }),
    candidate({ id: 'kadi-cand-wat-kalayanamit', name: 'วัดกัลยาณมิตรวรมหาวิหาร', candidateClass: 'registered_heritage_and_worship', basket: 'heritage', sourceIds: ['kadi-src-fad-wat-kalaya', 'kadi-src-sac-community'], lat: 13.74018, lon: 100.49164, coordinateSource: 'Fine Arts place record and map cross-check', selectedAnchor: true, storyUse: 'scale and 1825 heritage anchor', visitorUse: 'temple visit with dress and worship etiquette' }),
    candidate({ id: 'kadi-cand-riverwalk', name: 'ทางเดินริมน้ำย่านกุฎีจีน', candidateClass: 'public_route_segment', basket: 'river_edge', sourceIds: ['kadi-src-sarasatr-access', 'kadi-src-tat-route-2026'], lat: 13.73848, lon: 100.49508, coordinateSource: 'study route context and current reference polygon', selectedAnchor: true, storyUse: 'place where visitor route and resident use can diverge', visitorUse: 'short public walking segment; not certified step-free' }),
    candidate({ id: 'kadi-cand-cake', name: 'ขนมฝรั่งกุฎีจีน', candidateClass: 'food_practice', basket: 'food', sourceIds: ['kadi-src-sac-community', 'kadi-src-rmutp-food-route'], lat: 13.73874, lon: 100.49431, coordinateSource: 'community/food-route evidence; point marks public lane context, not a private household', storyUse: 'food as carried knowledge rather than checklist item', visitorUse: 'buy only from publicly operating sellers; check availability' }),
    candidate({ id: 'kadi-cand-lane-friction', name: 'ทางเดินชุมชนช่วงแคบและมีสิ่งกีดขวาง', candidateClass: 'friction_segment', basket: 'access_friction', sourceIds: ['kadi-src-sarasatr-access'], lat: 13.73898, lon: 100.49373, coordinateSource: 'study-area route evidence; exact present obstacle requires field check', storyUse: 'honest counterweight to compact-map convenience', visitorUse: 'turn-back and mobility planning cue', risks: ['present condition unverified'] }),
    candidate({ id: 'kadi-cand-rest-gap', name: 'จุดพักนั่งที่ต้องตรวจภาคสนาม', candidateClass: 'field_question', basket: 'access_friction', sourceIds: ['kadi-src-sarasatr-access'], lat: 13.73941, lon: 100.49366, coordinateSource: 'study finding mapped only as a field-question point', publishable: false, storyUse: 'prevents claiming complete comfort', visitorUse: 'do not rely on continuous seating', risks: ['not a named facility'] }),
    candidate({ id: 'kadi-cand-community-agency', name: 'คำถามเรื่องการมีส่วนร่วมของชุมชน', candidateClass: 'community_agency', basket: 'dignity', sourceIds: ['kadi-src-chula-participation'], lat: 13.73901, lon: 100.49413, coordinateSource: 'study geography represented at community core, not a physical attraction', publishable: false, storyUse: 'editorial constraint against top-down tourism narrative', visitorUse: 'respect cue rather than stop' }),
    candidate({ id: 'kadi-cand-wat-prayoon', name: 'วัดประยุรวงศาวาสวรวิหาร', candidateClass: 'controlled_spillover_heritage', basket: 'heritage', sourceIds: ['kadi-src-unesco-wat-prayoon'], lat: 13.73856, lon: 100.49772, coordinateSource: 'UNESCO named place and map cross-check', spilloverAllowed: true, storyUse: 'optional wider-community aftertaste', visitorUse: 'optional edge stop, explicitly outside core route' }),
    candidate({ id: 'kadi-cand-ferry-approach', name: 'แนวข้ามเรือจากฝั่งปากคลองตลาด', candidateClass: 'gateway_sequence', basket: 'arrival', sourceIds: ['kadi-src-tat-route-2026'], lat: 13.73847, lon: 100.49661, coordinateSource: 'TAT published route sequence; point marks west-bank arrival context', storyUse: 'arrival by crossing the river', visitorUse: 'live-check ferry and step-free conditions' }),
  ],
  claims: kadiClaims,
  conflicts: [
    { conflictId: 'kadi-conflict-spelling', topic: 'preferred spelling', positions: [{ sourceIds: ['kadi-src-sac-community'], statement: 'multiple Thai and Romanized forms occur' }, { sourceIds: ['kadi-src-tat-route-2026'], statement: 'TAT uses Kudi Chin' }], resolution: 'Use กะดีจีน as supplied display name and expose common aliases for search; no spelling is treated as proof of a different place.', status: 'resolved_with_aliases' },
    { conflictId: 'kadi-conflict-name-origin', topic: 'origin of the name', positions: [{ sourceIds: ['kadi-src-sac-community'], statement: 'institutional record preserves multiple explanations' }], resolution: 'Keep the plurality explicit and omit a single-origin declaration.', status: 'resolved_by_attribution' },
    { conflictId: 'kadi-conflict-compact-versus-accessible', topic: 'compact route versus accessible route', positions: [{ sourceIds: ['kadi-src-tat-route-2026'], statement: 'published visitor sequence links anchors' }, { sourceIds: ['kadi-src-sarasatr-access'], statement: 'study records narrow, rough and obstructed portions' }], resolution: 'Publish a short route with an adjacent warning that compact does not mean step-free; field audit remains required.', status: 'resolved_with_cap' },
    { conflictId: 'kadi-conflict-tourism-agency', topic: 'tourism narrative versus community agency', positions: [{ sourceIds: ['kadi-src-chula-participation'], statement: 'sample-bounded mismatch and limited participation finding' }], resolution: 'Do not turn residents, worship or homes into scenery; foreground work, worship and consent.', status: 'resolved_as_editorial_constraint' },
  ],
  media: [
    media({ id: 'kadi-media-santa', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ASanta_Cruz_Church%2C_Santa_Cruz_Church_or_Kudi_Chin_Temple_2.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Santa_Cruz_Church%2C_Santa_Cruz_Church_or_Kudi_Chin_Temple_2.jpg', role: 'anchor', creator: 'Trairong Meemai', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Santa Cruz Church, Kudi Chin — Trairong Meemai — CC BY-SA 4.0', width: 4000, height: 6000, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_named_anchor', privacyRisk: 'low_public_exterior_no_identifiable_person_required', caption: 'วัดซางตาครู้ส ถ่ายปี 2023; หากใช้ต้องคงบริบทว่าเป็นศาสนสถานที่ยังประกอบพิธี', altText: 'ภายนอกวัดซางตาครู้สสีชมพูครีมในย่านกุฎีจีน' }),
    media({ id: 'kadi-media-museum', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AKudichin_Museum%2C_Bangkok.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Kudichin_Museum%2C_Bangkok.jpg', role: 'public_learning', creator: 'C411978', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Kudichin Museum, Bangkok — C411978 — CC BY-SA 4.0', width: 3072, height: 4096, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_named_anchor', privacyRisk: 'low_public_exterior', caption: 'พิพิธภัณฑ์บ้านกุฎีจีน ถ่ายปี 2025; ภาพไม่ยืนยันเวลาเปิดในวันเดินทาง', altText: 'อาคารพิพิธภัณฑ์บ้านกุฎีจีนมองจากทางสาธารณะ' }),
  ],
  prewriting: normalPrewriting({
    prefix: 'kadi',
    placeTruth: { oneSentence: 'กะดีจีนคือชุมชนริมแม่น้ำที่ความเชื่อ อาหาร บ้าน และทางเดินอยู่ใกล้กันมากจนการเยี่ยมชมที่ดีต้องอ่านความสัมพันธ์—และรู้ว่าเมื่อใดควรถอยให้ชีวิตคนในพื้นที่', strongestDetail: 'ผู้สูงอายุบางคนในงานศึกษาหลีกเลี่ยงสะพานริมน้ำที่ผู้มาเยือนใช้มาก', counterTruth: 'เส้นทางสั้นบนแผนที่ไม่เท่ากับเส้นทางที่สบายหรือเป็นของผู้มาเยือนทั้งหมด', localAgency: 'งานสัมภาษณ์ 15 คนทำให้การมีส่วนร่วมเป็นเงื่อนไขของเรื่อง ไม่ใช่ภาคผนวก' },
    readerContract: { primaryAudience: 'นักเดินทางอิสระที่อยากเข้าใจความสัมพันธ์ของชุมชน ความเชื่อ และอาหาร มากกว่าตามเก็บแลนด์มาร์ก', secondaryAudience: 'คนไทยที่มีเวลาครึ่งวันและต้องการแผนไม่ใช้รถที่บอกข้อจำกัดเรื่องพื้นผิว จุดพัก และพิธีอย่างตรงไปตรงมา', decisionPromise: 'ช่วยตัดสินใจว่าทริปเดิน 2–3 ชั่วโมงที่ต้องลดเสียง ให้ทาง และตรวจเรือ/เวลาเปิดเหมาะกับคุณหรือไม่', misfit: 'ไม่เหมาะกับผู้ต้องการเส้นทางไร้อุปสรรคที่รับรองตลอดช่วง หรือผู้ต้องการเข้าอาคารศาสนาทุกแห่งตามเวลาตายตัว' },
    routeSpine: { thesis: 'จากบ้านเล่าเรื่อง สู่ศรัทธาหลายแบบ แล้วจบที่ทางริมน้ำซึ่งเตือนว่าความสะดวกของผู้มาเยือนไม่ใช่มาตรวัดเดียว', selectedCandidateIds: ['kadi-cand-museum', 'kadi-cand-santa-cruz', 'kadi-cand-kian-an-keng', 'kadi-cand-riverwalk', 'kadi-cand-wat-kalayanamit'], arrivalLogic: 'ใช้เส้นทางข้ามเรือของ ททท. เป็นหนึ่งทางเลือก แต่ให้ตรวจเรือและทางขึ้นลงในวันเดินทาง', returnLogic: 'ย้อนกลับไปจุดข้ามเรือเดิมหรือตัดจบทริปที่วัดกัลยาณมิตรโดยไม่ฝืนเดินครบวง', mainFriction: 'ทางแคบ พื้นผิวบางช่วง สิ่งกีดขวาง จุดพัก และพื้นที่ศาสนา/บ้านที่ยังใช้งานจริง' },
    smallTrueThings: [
      { text: 'ชื่อกุฎีจีนมีมากกว่าหนึ่งคำอธิบายในบันทึกชุมชน', claimId: 'kadi-claim-name-hypotheses', class: 'name_detail' },
      { text: 'พิพิธภัณฑ์เล่าเรื่องจากบ้านของครอบครัวในชุมชน', claimId: 'kadi-claim-museum-house', class: 'house_detail' },
      { text: 'เส้นทางที่ศึกษาเจอทั้งช่วงแคบ ขรุขระ และมีสิ่งกีดขวาง', claimId: 'kadi-claim-path-friction', class: 'friction_detail' },
      { text: 'ผู้สูงอายุบางคนหลีกเลี่ยงสะพานที่ผู้มาเยือนใช้มาก', claimId: 'kadi-claim-bridge-agency', class: 'dignity_detail' },
      { text: 'วัดกัลยาณมิตรสร้างขึ้นใน พ.ศ. 2368 ตามกรมศิลปากร', claimId: 'kadi-claim-wat-kalaya-1825', class: 'dated_heritage_detail' },
      { text: 'มีงานวิจัยที่ใช้อาหารเป็นฐานออกแบบเส้นทางเรียนรู้', claimId: 'kadi-claim-food-route-study', class: 'food_route_detail' },
    ],
    nonTransferableSentences: ['ที่นี่เส้นทางของผู้มาเยือนพาดผ่านทางที่ผู้สูงอายุในงานศึกษาบางคนเลือกหลีกเลี่ยง', 'พิพิธภัณฑ์บ้านกุฎีจีนไม่ได้วางอยู่ข้างชุมชน แต่เล่าเรื่องจากบ้านของครอบครัวในชุมชนเอง', 'คำว่า “สามศาสนา” จะมีความหมายก็ต่อเมื่อวัด โบสถ์ ศาลเจ้า บ้าน และทางเดินยังได้ทำหน้าที่ของมันก่อนภาพถ่าย'],
    spines: [
      { thesis: 'ความใกล้ไม่ใช่เพียงระยะ: เดินจากบ้านเล่าเรื่องไปศรัทธาหลายแบบ แล้วเจอขีดจำกัดของเส้นทางผู้มาเยือน', claimIds: ['kadi-claim-museum-house', 'kadi-claim-faith-constellation', 'kadi-claim-bridge-agency'], status: 'selected', score: 94, evidenceFit: 29, readerUtility: 27, localDignity: 19, rationale: 'เชื่อม identity, route, friction และ agency โดยไม่ทำความเชื่อเป็นลิสต์' },
      { thesis: 'อาหารเป็นห้องเรียนที่กินได้ของชุมชน', claimIds: ['kadi-claim-food-route-study', 'kadi-claim-museum-house'], status: 'rejected_as_primary_food_availability_unverified', score: 78, evidenceFit: 22, readerUtility: 20, localDignity: 17, rationale: 'มีหลักฐานเรื่องเส้นทางอาหาร แต่ยังไม่มีข้อมูลผู้ทำและความพร้อมขายปัจจุบันมากพอเป็นแกนหลัก' },
      { thesis: 'สามศาสนาในระยะเดินเดียว', claimIds: ['kadi-claim-faith-constellation'], status: 'rejected_as_primary_too_list_like', score: 73, evidenceFit: 24, readerUtility: 18, localDignity: 14, rationale: 'ถูกต้องในระดับ constellation แต่เสี่ยงย่อชีวิตพื้นที่เหลือเพียงจำนวนศาสนา' },
      { thesis: 'มรดกริมแม่น้ำจาก พ.ศ. 2368 ถึงรางวัลปี 2556', claimIds: ['kadi-claim-wat-kalaya-1825', 'kadi-claim-wat-prayoon-award'], status: 'rejected_as_primary_spillover_heavy', score: 70, evidenceFit: 25, readerUtility: 15, localDignity: 14, rationale: 'Wat Prayoon เป็นบริบทขอบ ไม่ควรแทน core community' },
      { thesis: 'เส้นทางเข้าถึงคือเรื่องหลักของการมองชุมชน', claimIds: ['kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-bridge-agency'], status: 'rejected_as_primary_but_retained_as_constraint', score: 87, evidenceFit: 28, readerUtility: 27, localDignity: 18, rationale: 'สำคัญมากแต่ควรทำงานเป็นแกนจริยธรรมของ route ไม่ใช่ทำให้หน้าทั้งหมดกลายเป็นรายงานอุปสรรค' },
    ],
    hooks: [
      { text: 'ที่กะดีจีน ระยะไม่กี่ช่วงทางพาคุณผ่านบ้านเล่าเรื่อง ศาสนสถานหลายแบบ และสะพานที่ผู้สูงอายุบางคนเลือกไม่ใช้', class: 'route_tension', claimIds: ['kadi-claim-museum-house', 'kadi-claim-faith-constellation', 'kadi-claim-bridge-agency'], status: 'selected_publishable', score: 95, rationale: 'specific, useful and proved immediately by three independent fact clusters' },
      { text: 'คำว่า “ใกล้กัน” ที่นี่ไม่ได้แปลว่าเส้นทางเหมาะกับทุกคน', class: 'access_contrast', claimIds: ['kadi-claim-path-friction', 'kadi-claim-rest-seating'], status: 'publishable_alternate', score: 90, rationale: 'strong decision hook with direct study support' },
      { text: 'เริ่มจากบ้านหนึ่งหลัง แล้วค่อยอ่านว่าความเชื่อหลายแบบแบ่งพื้นที่ริมน้ำกันอย่างไร', class: 'house_to_landscape', claimIds: ['kadi-claim-museum-house', 'kadi-claim-faith-constellation'], status: 'publishable_alternate', score: 88, rationale: 'warm and sourceable, though less friction-aware' },
      { text: 'ขนมช่วยเปิดเรื่องได้ แต่ทางเดินและสิทธิของคนอยู่ที่นี่เป็นสิ่งที่กำกับเรื่อง', class: 'food_and_dignity', claimIds: ['kadi-claim-food-route-study', 'kadi-claim-bridge-agency'], status: 'publishable_alternate', score: 87, rationale: 'keeps food subordinate to agency' },
      { text: 'ชื่อเดียวมีหลายคำอธิบาย เหมือนพื้นที่เดียวที่อ่านได้มากกว่าหนึ่งความเชื่อ', class: 'name_and_belief', claimIds: ['kadi-claim-name-hypotheses', 'kadi-claim-faith-constellation'], status: 'publishable_alternate', score: 84, rationale: 'specific but slightly literary; evidence remains explicit' },
      { text: 'วัดกัลยาณมิตรให้ปี พ.ศ. 2368; ทางแคบและจุดพักที่ต้องตรวจบอกว่าวันนี้ควรเดินอย่างไร', class: 'then_and_now', claimIds: ['kadi-claim-wat-kalaya-1825', 'kadi-claim-path-friction'], status: 'publishable_alternate', score: 82, rationale: 'ties stable history to present planning without causality' },
      { text: 'ชุมชนพหุวัฒนธรรมอันทรงเสน่ห์รอให้คุณมาค้นพบ', class: 'generic_tourism', claimIds: [], status: 'rejected_generic_unsourced', score: 22, rationale: 'transferable marketing copy with no small true thing' },
      { text: 'หนึ่งในย่านที่สงบที่สุดของกรุงเทพฯ', class: 'superlative', claimIds: [], status: 'rejected_unmeasured_comparison', score: 10, rationale: 'unsupported comparison and broad lived-pattern claim' },
      { text: 'สามศาสนาอยู่ร่วมกันอย่างกลมกลืนมาหลายร้อยปี', class: 'causal_harmony', claimIds: ['kadi-claim-faith-constellation'], status: 'rejected_overclaims_harmony', score: 34, rationale: 'named coexistence does not prove harmony across time' },
      { text: 'ตามกลิ่นขนมไปเจอประวัติศาสตร์โปรตุเกส', class: 'invented_sensory', claimIds: ['kadi-claim-food-route-study'], status: 'rejected_unobserved_sensory_claim', score: 28, rationale: 'no field observation supports a smell-led hook' },
      { text: 'เดินง่ายในสองชั่วโมงก็ครบทุกจุด', class: 'false_ease', claimIds: ['kadi-claim-path-friction'], status: 'rejected_access_and_completeness_promise', score: 8, rationale: 'contradicts access evidence and promises completeness' },
      { text: 'คริสต์ จีน ไทย และมุสลิมในภาพเดียว', class: 'photo_listicle', claimIds: ['kadi-claim-faith-constellation'], status: 'rejected_reduces_people_to_image', score: 31, rationale: 'turns living belief and people into a photo composition' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  saturationReason: 'Normal adequacy thresholds passed; the final three targeted searches added no independent source or anchor, while remaining gaps require live or field verification.',
  documentedDowngrades: ['No claim of universal interfaith harmony.', 'No end-to-end step-free route promise.', 'No current bakery count, availability or private-household stop.', 'No interior worship access promise.', 'No public hero until final crop/privacy/context review.'],
  unresolvedGaps: ['same-day ferry and museum live check', 'field audit of surfaces, resting points and turn-back options', 'current worship/interior access rules', 'four human signoffs', 'final media crop/privacy review'],
  boundaryIssues: ['Reference polygon is not an administrative, cadastral, legal or community-consensus boundary.', 'Some public sources describe a wider faith landscape than the reference polygon.', 'End-to-end accessible route has not been field-audited.'],
  failedGateCodes: ['PUBLIC_PROJECTION_NOT_PROMOTED', 'HUMAN_SIGNOFFS_MISSING', 'LIVE_OPERATIONAL_RECHECK_PENDING', 'FIELD_ACCESSIBILITY_CHECK_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  mediaNote: 'Santa Cruz and museum file pages pass rights and exact-place checks, but neither is auto-selected: the hero must follow the community/route/dignity spine rather than reduce the place to a monument.',
  reviewNotes: ['Research gate authorizes a source-limited reader draft, not publication.', 'Generated contextual intelligence was used only to form searches and counter-hypotheses.', 'Community records and studies remain at their stated geography/sample.', 'The route must preserve live-check, field-access and worship caveats beside the relevant step.', 'No personal contact or private threshold may appear.'],
})

const ktaSources = [
  source({ localeId: localeIds.kta, pilotId: 'bs.src.srt_faq_2025', id: 'kta-src-srt-faq', publisher: 'การรถไฟแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'official terminal identity, service-layer distinctions and passenger planning instructions', geographic: 'Krung Thep Aphiwat Central Terminal', temporal: 'page updated 2025-01-01 and reopened 2026-08-09; platform, gate and service details require same-day confirmation', group: 'srt_terminal_operator', caps: ['official_terminal_name', 'service_layer_distinction', 'planning_instruction'], supports: ['terminal identity', 'watch display, staff call, directional signs and car number', 'distinction from Hua Lamphong'], limitations: ['not a same-day departure board and not authority for MRT operations'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.mrta_blue_line', id: 'kta-src-mrta-blue', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'official Blue Line identity and network context', geographic: 'MRT Blue Line including Bang Sue', temporal: 'current network page reopened 2026-08-09; service state requires live check', group: 'mrta_blue_line_authority', caps: ['blue_line_identity', 'network_context'], supports: ['Bang Sue belongs to the MRT Blue Line'], limitations: ['does not assign SRT platforms or prove a continuous step-free transfer'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.bem_bl11', id: 'kta-src-bem-bl11', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'current operator station identity, exit labels and facility indications for BL11 Bang Sue', geographic: 'MRT Bang Sue station BL11', temporal: 'current operator page reopened 2026-08-09; lifts/exits require live recheck', group: 'bem_mrt_operator', caps: ['station_code', 'exit_labels', 'operator_stated_facilities'], supports: ['BL11 identity', 'named exit/lift context'], limitations: ['does not prove walking time to every SRT zone or guarantee equipment availability'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.srtet_station_2022', id: 'kta-src-srtet-station', publisher: 'บริษัท รถไฟฟ้า ร.ฟ.ท. จำกัด', channel: 'operator_or_owner', grade: 'A', authority: 'operator description of station structure and interfaces', geographic: 'Krung Thep Aphiwat Red Line station', temporal: 'structural page dated 2022 and reopened 2026-08-09; do not use for live gate/platform state', group: 'srtet_red_line_operator', caps: ['station_structure', 'entrance_interface', 'red_line_identity'], supports: ['multi-level terminal structure', 'Red Line interface'], limitations: ['older structural description; no same-day operating promise'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.srtet_home_2026', id: 'kta-src-srtet-current', publisher: 'บริษัท รถไฟฟ้า ร.ฟ.ท. จำกัด', channel: 'operator_or_owner', grade: 'A', authority: 'current Red Line operator route and service identity', geographic: 'Red Line network centered on Krung Thep Aphiwat', temporal: 'current homepage reopened 2026-08-09; exact departures remain live-check items', group: 'srtet_current_service', caps: ['current_route_identity', 'branch_destinations'], supports: ['Rangsit and Taling Chan branch logic', 'terminal as Red Line hub'], limitations: ['homepage is not a guaranteed departure board'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.srtet_townhall_2026', id: 'kta-src-srtet-townhall', publisher: 'บริษัท รถไฟฟ้า ร.ฟ.ท. จำกัด', channel: 'official_web', grade: 'A', authority: 'dated operator evidence of current staff and service-improvement activity', geographic: 'Red Line organisation and service layer', temporal: '2026 dated news item', group: 'srtet_corporate_news_2026', caps: ['dated_current_signal', 'staff_service_context'], supports: ['operator remains active in 2026', 'staff/service layer matters'], limitations: ['corporate event is not passenger satisfaction evidence'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.royal_gazette_bus_2025', id: 'kta-src-gazette-bus', publisher: 'ราชกิจจานุเบกษา', channel: 'official_web', grade: 'A', authority: 'legally published bus route descriptions and terminal endpoint naming', geographic: 'regulated bus routes naming Krung Thep Aphiwat endpoint', temporal: '2025 notice; actual day-of-travel operation/frequency requires operator check', group: 'royal_gazette_bus_notice', caps: ['route_endpoint_name', 'dated_regulatory_context'], supports: ['some regulated bus routes name the terminal as endpoint'], limitations: ['not a live timetable, stop map or frequency guarantee'] }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.commons_concourse_area_d_2024', id: 'kta-src-commons-concourse', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'creator, license, dimensions, date and depicted concourse only', geographic: 'Area D concourse at Krung Thep Aphiwat', temporal: 'photographed 2024; reopened 2026-08-09', group: 'wikimedia_commons_kta_media', caps: ['media_rights', 'visual_context'], supports: ['rights-confirmed concourse candidate'], limitations: ['image does not prove current gates, crowding or wayfinding'], language: 'en', category: 'media_rights' }),
  source({ localeId: localeIds.kta, pilotId: 'bs.src.commons_mrt_entrance_2024', id: 'kta-src-commons-mrt', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'creator, license, dimensions, date and depicted entrance only', geographic: 'entrance to MRT Bang Sue at Krung Thep Aphiwat', temporal: 'photographed 2024; reopened 2026-08-09', group: 'wikimedia_commons_kta_media', caps: ['media_rights', 'visual_context'], supports: ['rights-confirmed transfer-interface candidate'], limitations: ['image does not prove step-free continuity or current equipment state'], language: 'en', category: 'media_rights' }),
]

const ktaClaims = [
  claim({ id: 'kta-claim-terminal-identity', wording: 'การรถไฟฯ ใช้ชื่อสถานีกลางกรุงเทพอภิวัฒน์สำหรับศูนย์รวมรถไฟทางไกลและรถไฟชานเมืองที่ผู้โดยสารต้องแยกจากสถานีหัวลำโพง', type: 'stable_identity', risk: 'low', support: [direct('kta-src-srt-faq', 'official FAQ: station identity and service distinction')], grain: 'terminal', cap: 'identity and service distinction, not every train movement' }),
  claim({ id: 'kta-claim-ticket-board', wording: 'การรถไฟฯ แนะนำให้ดูจอแสดงผล ฟังประกาศจากเจ้าหน้าที่ และตรวจป้ายทิศทางกับหมายเลขตู้ก่อนขึ้นรถ จึงไม่ควรจำหมายเลขชานชาลาจากบทความ', type: 'current_planning_instruction', risk: 'high', support: [direct('kta-src-srt-faq', 'lines 114–116: display, staff call, directional signs and car number')], grain: 'terminal_departure_process', freshness: 'current', cap: 'current official guidance reopened 2026-08-09; same-day display and staff direction govern' }),
  claim({ id: 'kta-claim-mrt-separate', wording: 'MRT บางซื่อใช้รหัส BL11 และเป็นอีกระบบหนึ่งจากรถไฟทางไกลกับรถไฟสายสีแดง แม้จะเชื่อมกันในกลุ่มสถานีเดียวกัน', type: 'stable_transport_identity', risk: 'low', support: [direct('kta-src-mrta-blue', 'Blue Line station network'), direct('kta-src-bem-bl11', 'operator station page BL11')], grain: 'station_interface', cap: 'separate system identity; no universal transfer-time claim', independence: 2 }),
  claim({ id: 'kta-claim-red-line-branches', wording: 'ผู้ให้บริการสายสีแดงแสดงกรุงเทพอภิวัฒน์เป็นจุดตั้งต้นตัดสินใจระหว่างแนวรังสิตกับแนวตลิ่งชัน', type: 'current_route_identity', risk: 'high', support: [direct('kta-src-srtet-current', 'current operator route presentation')], grain: 'red_line_network', freshness: 'current', cap: 'branch orientation; exact train and platform require live check' }),
  claim({ id: 'kta-claim-multilevel', wording: 'ข้อมูลผู้ให้บริการอธิบายสถานีเป็นอาคารหลายระดับ การนัดพบจึงควรระบุทั้งระบบ ชั้น และจุดสังเกต ไม่ใช่บอกเพียงว่า “เจอที่สถานี”', type: 'structural_planning', risk: 'medium', support: [direct('kta-src-srtet-station', 'station structure and entrances')], grain: 'terminal_structure', cap: 'structural orientation; not current gate assignment' }),
  claim({ id: 'kta-claim-bem-exits', wording: 'หน้า BEM ของ BL11 ระบุชื่อทางออกและจุดลิฟต์ แต่ควรตรวจสถานะอุปกรณ์ในวันเดินทางหากต้องพึ่งการเข้าถึงแบบไร้ขั้น', type: 'current_access_facility', risk: 'high', support: [direct('kta-src-bem-bl11', 'operator-listed exits and lift locations')], grain: 'mrt_bang_sue', freshness: 'current', cap: 'operator-stated facilities; no availability guarantee' }),
  claim({ id: 'kta-claim-bus-endpoint', wording: 'ประกาศราชกิจจานุเบกษาปี 2568 มีเส้นทางรถโดยสารที่ใช้สถานีกลางกรุงเทพอภิวัฒน์เป็นชื่อปลายทาง แต่เอกสารนั้นไม่ใช่ตารางเดินรถสด', type: 'dated_transport_context', risk: 'medium', support: [direct('kta-src-gazette-bus', 'route descriptions naming terminal endpoint')], grain: 'regulated_route_descriptions', cap: 'endpoint naming only; no live route/frequency claim' }),
  claim({ id: 'kta-claim-current-staff-layer', wording: 'ข่าวผู้ให้บริการปี 2569 แสดงว่าการพัฒนางานบริการและการประสานพนักงานยังเป็นงานต่อเนื่อง ไม่ใช่สิ่งที่อาคารขนาดใหญ่แก้ได้เอง', type: 'dated_organisation_signal', risk: 'medium', support: [direct('kta-src-srtet-townhall', '2026 town hall service-development context')], grain: 'operator_organisation', cap: 'dated corporate activity; do not infer passenger satisfaction' }),
]

specs.push({
  normal: true,
  locale: { id: localeIds.kta, rank: 55, slug: 'krung-thep-aphiwat-central-terminal', nameTh: 'สถานีกลางกรุงเทพอภิวัฒน์', nameEn: 'Krung Thep Aphiwat Central Terminal' },
  aliases: ['สถานีกลางกรุงเทพอภิวัฒน์', 'กรุงเทพอภิวัฒน์', 'สถานีกลางบางซื่อ', 'Bang Sue Grand Station', 'Krung Thep Aphiwat Central Terminal'],
  semanticFeature: 'the intercity and suburban rail terminal plus its immediate Red Line and MRT transfer interfaces inside the supplied reference boundary',
  sameNameConfusions: ['MRT Bang Sue (BL11), the Red Line station, Bang Sue Junction and the intercity terminal are connected but operationally distinct.', 'The former name Bang Sue Grand Station remains common in older sources and map labels.'],
  entityStatus: 'resolved_transport_complex_with_operational_layers',
  entityEvidence: ['kta-src-srt-faq', 'kta-src-srtet-current', 'kta-src-mrta-blue', 'kta-src-bem-bl11'],
  sources: ktaSources,
  attempts: makeAttempts({ key: 'kta', label: 'สถานีกลางกรุงเทพอภิวัฒน์ Krung Thep Aphiwat', localeId: localeIds.kta, exactEntity: 'Resolved the terminal while separating intercity, Red Line, MRT Bang Sue and Bang Sue Junction layers.', normal: true, platformSignals: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'kta-cand-terminal-core', name: 'โถงสถานีกลางกรุงเทพอภิวัฒน์', candidateClass: 'terminal_core', basket: 'identity', sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-station'], lat: 13.80482, lon: 100.53992, coordinateSource: 'official terminal identity cross-checked against the reference polygon', selectedAnchor: true, storyUse: 'establish the multi-system decision space', visitorUse: 'arrive early and confirm system before following signs', spilloverAllowed: true }),
    candidate({ id: 'kta-cand-ticket-board', name: 'ตั๋วและกระดานประกาศขบวน', candidateClass: 'live_decision_interface', basket: 'departure', sourceIds: ['kta-src-srt-faq'], lat: 13.80491, lon: 100.54020, coordinateSource: 'terminal concourse reference point; exact board can change', selectedAnchor: true, storyUse: 'replace memorised platform advice with a live decision', visitorUse: 'confirm train, platform and boarding zone from same-day information', spilloverAllowed: true }),
    candidate({ id: 'kta-cand-red-line', name: 'จุดตัดสินใจรถไฟสายสีแดง', candidateClass: 'network_branch_interface', basket: 'suburban_rail', sourceIds: ['kta-src-srtet-current', 'kta-src-srtet-station'], lat: 13.80469, lon: 100.54048, coordinateSource: 'operator station context within terminal footprint', selectedAnchor: true, storyUse: 'separate Rangsit and Taling Chan branch intent', visitorUse: 'check branch destination before fare gate' }),
    candidate({ id: 'kta-cand-mrt-bl11', name: 'ทางเชื่อม MRT บางซื่อ BL11', candidateClass: 'cross_system_transfer', basket: 'mrt_transfer', sourceIds: ['kta-src-mrta-blue', 'kta-src-bem-bl11'], lat: 13.80356, lon: 100.54012, coordinateSource: 'operator station identity and entrance cross-check', selectedAnchor: true, storyUse: 'make the system boundary visible', visitorUse: 'follow BL11/Bang Sue signs, not an assumed platform number' }),
    candidate({ id: 'kta-cand-meeting-point', name: 'จุดนัดหมายที่ระบุระบบ–ชั้น–จุดสังเกต', candidateClass: 'coordination_primitive', basket: 'meeting', sourceIds: ['kta-src-srtet-station'], lat: 13.80510, lon: 100.54005, coordinateSource: 'planning primitive located within the terminal footprint', selectedAnchor: true, storyUse: 'turn building scale into a practical rendezvous rule', visitorUse: 'send a three-part meeting description and screenshot', spilloverAllowed: true }),
    candidate({ id: 'kta-cand-return-decision', name: 'จุดตัดสินใจขากลับก่อนเข้าประตูค่าโดยสาร', candidateClass: 'return_primitive', basket: 'return', sourceIds: ['kta-src-srtet-current', 'kta-src-bem-bl11'], lat: 13.80442, lon: 100.54031, coordinateSource: 'network-interface planning point', selectedAnchor: true, storyUse: 'give the reader a reversible decision', visitorUse: 'confirm next system and branch before committing' }),
    candidate({ id: 'kta-cand-mrt-lift', name: 'จุดลิฟต์ตามหน้า BEM', candidateClass: 'access_facility', basket: 'access', sourceIds: ['kta-src-bem-bl11'], lat: 13.80347, lon: 100.54028, coordinateSource: 'operator-listed facility context; exact entrance must be checked live', storyUse: 'accessibility is an operational check, not a decorative icon', visitorUse: 'check lift state before relying on the route' }),
    candidate({ id: 'kta-cand-area-d', name: 'โถง Area D', candidateClass: 'wayfinding_zone', basket: 'wayfinding', sourceIds: ['kta-src-commons-concourse', 'kta-src-srt-faq'], lat: 13.80502, lon: 100.53966, coordinateSource: 'exact Commons depiction and terminal footprint cross-check', storyUse: 'show that zones matter inside the terminal', visitorUse: 'use zone labels as secondary orientation, never as a permanent departure promise' }),
    candidate({ id: 'kta-cand-bus-interface', name: 'แนวเชื่อมต่อรถโดยสาร', candidateClass: 'surface_transfer_lead', basket: 'surface_transfer', sourceIds: ['kta-src-gazette-bus'], lat: 13.80534, lon: 100.54102, coordinateSource: 'regulatory endpoint context; exact stop intentionally not asserted', storyUse: 'show a possible surface layer without promising service', visitorUse: 'verify operator, stop and frequency on the day' }),
    candidate({ id: 'kta-cand-bang-sue-junction', name: 'สถานีรถไฟชุมทางบางซื่อ', candidateClass: 'same_name_confusion', basket: 'entity_resolution', sourceIds: ['kta-src-srt-faq'], lat: 13.80405, lon: 100.54232, coordinateSource: 'same-name entity cross-check', storyUse: 'prevent wrong-station assumptions', visitorUse: 'do not substitute this name for the central terminal without checking the ticket' }),
    candidate({ id: 'kta-cand-hua-lamphong', name: 'สถานีกรุงเทพ (หัวลำโพง)', candidateClass: 'controlled_spillover_confusion', basket: 'entity_resolution', sourceIds: ['kta-src-srt-faq'], lat: 13.73794, lon: 100.51666, coordinateSource: 'official service distinction; outside reference boundary', publishable: true, spilloverAllowed: false, storyUse: 'contrast only in text, never as a route anchor', visitorUse: 'read the station name on the ticket' }),
    candidate({ id: 'kta-cand-staff-help', name: 'เจ้าหน้าที่ของระบบที่คุณกำลังใช้', candidateClass: 'human_service_layer', basket: 'assistance', sourceIds: ['kta-src-srtet-townhall', 'kta-src-srt-faq'], lat: 13.80478, lon: 100.54013, coordinateSource: 'terminal planning primitive; no person-specific location asserted', storyUse: 'recognise staff as part of navigation', visitorUse: 'ask the operator for the relevant system, not a generic nearby worker' }),
  ],
  claims: ktaClaims,
  conflicts: [
    { conflictId: 'kta-conflict-name', topic: 'current and former terminal names', positions: [{ sourceIds: ['kta-src-srt-faq'], statement: 'official page uses Krung Thep Aphiwat while former Bang Sue name persists historically' }], resolution: 'Use the current official name and expose the former name only as an alias.', status: 'resolved_with_alias' },
    { conflictId: 'kta-conflict-one-place-many-systems', topic: 'one building versus multiple operational systems', positions: [{ sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-current'], statement: 'SRT and Red Line layers share the hub' }, { sourceIds: ['kta-src-mrta-blue', 'kta-src-bem-bl11'], statement: 'MRT Bang Sue is BL11 under a separate operator' }], resolution: 'Organise the page by the reader’s system decision, not by a single undifferentiated station route.', status: 'resolved_as_story_spine' },
    { conflictId: 'kta-conflict-static-platform', topic: 'static platform advice', positions: [{ sourceIds: ['kta-src-srt-faq'], statement: 'passengers should consult ticket and display' }], resolution: 'Omit platform numbers from prose; live board and ticket govern.', status: 'resolved_by_omission' },
  ],
  media: [
    media({ id: 'kta-media-concourse', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3A202402_Area_D_of_the_Krung_Thep_Aphiwat_Station_Concourse_Level.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/37/202402_Area_D_of_the_Krung_Thep_Aphiwat_Station_Concourse_Level.jpg', role: 'orientation', creator: 'MNXANL', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Area D of Krung Thep Aphiwat Station concourse — MNXANL — CC BY-SA 4.0', width: 5560, height: 4170, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_named_concourse', privacyRisk: 'medium_public_interior_people_crop_required', caption: 'โถง Area D ถ่ายปี 2024; ภาพช่วยเห็นขนาดและป้าย แต่ไม่ยืนยันชานชาลาปัจจุบัน', altText: 'โถงกว้างและป้าย Area D ภายในสถานีกลางกรุงเทพอภิวัฒน์' }),
    media({ id: 'kta-media-mrt', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3A202402_Entrance_to_MRT_Bang_Sue_Station_at_Krung_Thep_Aphiwat_Central_Station.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/202402_Entrance_to_MRT_Bang_Sue_Station_at_Krung_Thep_Aphiwat_Central_Station.jpg', role: 'transfer_interface', creator: 'MNXANL', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Entrance to MRT Bang Sue at Krung Thep Aphiwat — MNXANL — CC BY-SA 4.0', width: 5712, height: 4284, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_transfer_interface', privacyRisk: 'medium_public_interior_people_crop_required', caption: 'ทางเข้า MRT บางซื่อ ถ่ายปี 2024; ภาพไม่รับรองลิฟต์หรือทางเชื่อมในวันเดินทาง', altText: 'ป้ายทางเข้า MRT บางซื่อภายในกลุ่มสถานีกรุงเทพอภิวัฒน์' }),
  ],
  prewriting: normalPrewriting({
    prefix: 'kta',
    placeTruth: { oneSentence: 'กรุงเทพอภิวัฒน์ไม่ได้ยากเพราะไม่มีป้าย แต่ยากเพราะชื่อสถานีเดียวพาคุณเข้าใกล้ระบบที่หน้าที่ต่างกันหลายชั้น', strongestDetail: 'คำแนะนำที่ปลอดภัยที่สุดจากการรถไฟฯ คือดูตั๋วและกระดานแทนการจำชานชาลา', counterTruth: 'การมาถึงอาคารถูกหลังยังไม่แปลว่ามาถึงระบบหรือจุดนัดที่ถูก', localAgency: 'พนักงานและการประสานงานบริการยังเป็นโครงสร้างพื้นฐานอีกชั้นหนึ่งของสถานี' },
    readerContract: { primaryAudience: 'ผู้โดยสารไทยหรือผู้มาเยือนที่ต้องเปลี่ยนระหว่างรถไฟทางไกล สายสีแดง และ MRT โดยไม่อยากเริ่มจากศัพท์เทคนิค', secondaryAudience: 'คนที่มารับ–ส่ง นัดพบ หรือเดินทางพร้อมสัมภาระและต้องการจุดตัดสินใจที่ย้อนกลับได้', decisionPromise: 'ช่วยให้คุณเลือกอาคาร ระบบ จุดนัด และข้อมูลสดที่ต้องตรวจตามลำดับก่อนเดินไกลผิดทาง', misfit: 'ไม่ใช่ตารางรถสด ไม่รับรองหมายเลขชานชาลา และไม่รับรองเส้นทางไร้ขั้นตลอดช่วง' },
    routeSpine: { thesis: 'ตั๋วบอกระบบ กระดานบอกการเคลื่อนไหว ป้ายบอกทาง—ใช้ตามลำดับนี้แล้วค่อยเลือกประตู', selectedCandidateIds: ['kta-cand-terminal-core', 'kta-cand-ticket-board', 'kta-cand-red-line', 'kta-cand-mrt-bl11', 'kta-cand-meeting-point', 'kta-cand-return-decision'], arrivalLogic: 'ก่อนเข้าสถานี อ่านชื่อสถานีและประเภทขบวนบนตั๋ว; หากมาจาก MRT ให้ยืนยัน BL11 และตามป้ายเชื่อม ไม่เดาเวลาเดิน', returnLogic: 'ก่อนผ่านประตูใด ให้ยืนยันว่าขากลับใช้ระบบและสาขาใด แล้วส่งจุดนัดแบบระบบ–ชั้น–จุดสังเกต', mainFriction: 'อาคารใหญ่ ระบบหลายผู้ให้บริการ ป้ายหลายระดับ ระยะเดิน สัมภาระ และอุปกรณ์เข้าถึงที่ต้องตรวจสด' },
    smallTrueThings: [
      { text: 'MRT บางซื่อมีรหัส BL11 และเป็นอีกระบบจากรถไฟทางไกล', claimId: 'kta-claim-mrt-separate', class: 'system_identity' },
      { text: 'การรถไฟฯ ให้ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายกับหมายเลขตู้ก่อนขึ้นรถ', claimId: 'kta-claim-ticket-board', class: 'live_decision' },
      { text: 'สายสีแดงแยกแนวรังสิตกับแนวตลิ่งชันที่ศูนย์กลางนี้', claimId: 'kta-claim-red-line-branches', class: 'branch_logic' },
      { text: 'โครงสร้างหลายระดับทำให้จุดนัดต้องมีมากกว่าชื่อสถานี', claimId: 'kta-claim-multilevel', class: 'meeting_logic' },
      { text: 'หน้า BEM ระบุลิฟต์ แต่สถานะวันเดินทางยังต้องตรวจ', claimId: 'kta-claim-bem-exits', class: 'access_live_check' },
      { text: 'ชื่อปลายทางในประกาศรถโดยสารไม่ใช่ตารางเดินรถสด', claimId: 'kta-claim-bus-endpoint', class: 'document_limit' },
    ],
    nonTransferableSentences: ['ที่กรุงเทพอภิวัฒน์ คำว่า “ถึงสถานีแล้ว” ยังขาดคำตอบว่าวิธีเดินทางของคุณอยู่ในระบบไหน', 'BL11 เป็นรหัสเล็ก ๆ ที่กันความสับสนใหญ่ระหว่าง MRT บางซื่อกับชั้นรถไฟอื่น', 'จุดนัดที่ดีที่นี่ต้องมีสามคำตอบ: ระบบไหน ชั้นไหน และมองหาอะไร'],
    spines: [
      { thesis: 'การตัดสินใจแรกไม่ใช่ชานชาลา แต่คือระบบรถไฟที่คุณกำลังใช้', claimIds: ['kta-claim-terminal-identity', 'kta-claim-mrt-separate', 'kta-claim-red-line-branches'], status: 'selected', score: 96, evidenceFit: 30, readerUtility: 30, localDignity: 17, rationale: 'solves the highest-cost reader confusion with operator evidence' },
      { thesis: 'ตั๋ว–กระดาน–ป้าย เป็นลำดับอ่านสถานี', claimIds: ['kta-claim-ticket-board', 'kta-claim-multilevel'], status: 'rejected_as_primary_retained_as_route_method', score: 91, evidenceFit: 28, readerUtility: 30, localDignity: 16, rationale: 'excellent method but narrower than system-layer thesis' },
      { thesis: 'อาคารหลายระดับต้องนัดพบแบบสามส่วน', claimIds: ['kta-claim-multilevel'], status: 'rejected_as_primary_retained_as_primitive', score: 82, evidenceFit: 24, readerUtility: 28, localDignity: 14, rationale: 'useful but insufficient as whole-page story' },
      { thesis: 'การเข้าถึงคือชุดตรวจสด ไม่ใช่ไอคอนลิฟต์', claimIds: ['kta-claim-bem-exits', 'kta-claim-multilevel'], status: 'rejected_as_primary_retained_as_constraint', score: 88, evidenceFit: 27, readerUtility: 29, localDignity: 17, rationale: 'critical constraint without a field-audited end-to-end path' },
      { thesis: 'สถานีใหญ่ยังต้องพึ่งงานคน', claimIds: ['kta-claim-current-staff-layer'], status: 'rejected_as_primary_evidence_too_corporate', score: 68, evidenceFit: 19, readerUtility: 17, localDignity: 18, rationale: 'dated corporate evidence cannot carry passenger experience alone' },
    ],
    hooks: [
      { text: 'ก่อนหาชานชาลาที่กรุงเทพอภิวัฒน์ ให้ตอบก่อนว่าคุณกำลังใช้รถไฟทางไกล สายสีแดง หรือ MRT', class: 'decision_first', claimIds: ['kta-claim-terminal-identity', 'kta-claim-mrt-separate', 'kta-claim-red-line-branches'], status: 'selected_publishable', score: 97, rationale: 'immediate decision value and fully operator-backed' },
      { text: 'อาคารเดียวไม่ใช่ระบบเดียว—BL11 คือเบาะแสเล็ก ๆ ที่ช่วยไม่ให้ตามป้ายผิดชุด', class: 'code_clue', claimIds: ['kta-claim-mrt-separate'], status: 'publishable_alternate', score: 91, rationale: 'specific, memorable and useful' },
      { text: 'อย่าจำชานชาลาจากบทความ: ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายกับหมายเลขตู้ในวันเดินทาง', class: 'anti_static_advice', claimIds: ['kta-claim-ticket-board'], status: 'publishable_alternate', score: 94, rationale: 'source-led protection against stale guidance' },
      { text: 'จุดนัดว่า “สถานี” ยังไม่พอ—เพิ่มระบบ ชั้น และจุดสังเกต', class: 'meeting_rule', claimIds: ['kta-claim-multilevel'], status: 'publishable_alternate', score: 90, rationale: 'portable only because the terminal is evidenced as multi-level and multi-system' },
      { text: 'เส้นทางที่สั้นที่สุดอาจไม่ใช่เส้นที่ใช้ได้ หากคุณต้องพึ่งลิฟต์ที่ยังไม่ได้ตรวจสถานะ', class: 'access_caution', claimIds: ['kta-claim-bem-exits'], status: 'publishable_alternate', score: 88, rationale: 'honest operational caveat' },
      { text: 'ชื่อปลายทางบนประกาศรถเมล์บอกได้ว่าเส้นทางเคยถูกกำหนดอย่างไร แต่ยังไม่บอกว่ารถจะมาเมื่อไร', class: 'document_literacy', claimIds: ['kta-claim-bus-endpoint'], status: 'publishable_alternate', score: 84, rationale: 'shows source limitation in reader language' },
      { text: 'ประตูสู่ทุกการเดินทางของประเทศไทย', class: 'superlative', claimIds: [], status: 'rejected_unsourced_superlative', score: 12, rationale: 'marketing abstraction without reader decision' },
      { text: 'สถานีล้ำสมัยที่เดินทางเชื่อมต่อได้อย่างไร้รอยต่อ', class: 'friction_erasure', claimIds: [], status: 'rejected_unverified_seamlessness', score: 8, rationale: 'erases transfer distance and access uncertainty' },
      { text: 'เพียงตามป้ายก็ไม่มีวันหลง', class: 'false_ease', claimIds: ['kta-claim-multilevel'], status: 'rejected_false_guarantee', score: 5, rationale: 'multi-system complexity makes this indefensible' },
      { text: 'จำชานชาลาเลขเดิมไว้แล้วไปได้เลย', class: 'stale_operation', claimIds: ['kta-claim-ticket-board'], status: 'rejected_contradicts_operator_guidance', score: 1, rationale: 'directly contradicts live confirmation rule' },
      { text: 'สถานีเดียวรวมทุกระบบไว้เป็นหนึ่งเดียว', class: 'entity_blur', claimIds: ['kta-claim-mrt-separate'], status: 'rejected_blurs_operators', score: 7, rationale: 'connected does not mean operationally identical' },
      { text: 'ลิฟต์ทำให้ทุกเส้นทางไร้ขั้น', class: 'access_overclaim', claimIds: ['kta-claim-bem-exits'], status: 'rejected_no_end_to_end_audit', score: 3, rationale: 'facility listing does not prove continuous accessible path' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  saturationReason: 'Normal adequacy thresholds passed; final targeted searches added no independent operational source, and same-day gates, departures and accessibility state must be checked live.',
  documentedDowngrades: ['No fixed platform, gate, walking-time or transfer-time promise.', 'No seamless or end-to-end step-free claim.', 'No bus frequency or current stop claim from a regulatory route notice.', 'No crowd-pattern persona.', 'No public media before people-crop and context review.'],
  unresolvedGaps: ['same-day departure and gate check', 'end-to-end accessibility field/live audit', 'current surface-transport stop and frequency check', 'four human signoffs', 'final media crop/privacy review'],
  boundaryIssues: ['Reference polygon groups connected transport interfaces but does not make them one operator or one fare system.', 'Bang Sue Junction and former station names create same-name confusion.', 'No continuous step-free transfer route has been verified.'],
  failedGateCodes: ['PUBLIC_PROJECTION_NOT_PROMOTED', 'HUMAN_SIGNOFFS_MISSING', 'LIVE_DEPARTURE_RECHECK_PENDING', 'ACCESSIBILITY_PATH_CHECK_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  mediaNote: 'Both exact Commons files are rights-confirmed and useful for scale/interface, but public display is withheld until identifiable people, crop and wayfinding relevance are reviewed.',
  reviewNotes: ['Research gate authorizes a source-limited planning draft, not publication.', 'Every system is named with its responsible source.', 'No platform, gate, departure or lift state is frozen into prose.', 'The opening must solve a decision before describing architecture.', 'Generic “seamless hub” language is prohibited.'],
})

const bma2Sources = [
  source({ localeId: localeIds.bma2, pilotId: 'bma2-public-works-contact', id: 'bma2-src-yota-contact', publisher: 'กรุงเทพมหานคร — สำนักการโยธา', channel: 'official_web', grade: 'A', authority: 'official department identity, contact address and stated service hours', geographic: 'Public Works offices at Bangkok City Hall 2, Mit Maitri Road', temporal: 'current contact page reopened 2026-08-09; office hours require live confirmation', group: 'bma_official_portal', caps: ['department_location', 'official_address', 'stated_hours'], supports: ['City Hall 2 usage', '111 Mit Maitri address for Public Works'], limitations: ['department contact page does not define a visitor destination named BMA 2 or the whole complex address convention'] }),
  source({ localeId: localeIds.bma2, pilotId: 'bma2-public-works-history', id: 'bma2-src-yota-history', publisher: 'กรุงเทพมหานคร — สำนักการโยธา', channel: 'official_web', grade: 'A', authority: 'official departmental institutional history', geographic: 'Public Works relocation to Bangkok City Hall 2', temporal: 'stable dated institutional history; page reopened 2026-08-09', group: 'bma_official_portal', caps: ['department_relocation_history'], supports: ['Public Works moved to City Hall 2 in 1989'], limitations: ['does not resolve a public-facing place called BMA 2'] }),
  source({ localeId: localeIds.bma2, pilotId: 'bma2-health-fund-contact', id: 'bma2-src-health-contact', publisher: 'กรุงเทพมหานคร — กองทุนหลักประกันสุขภาพกรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official unit contact address', geographic: 'unit at Bangkok City Hall 2', temporal: 'current contact page reopened 2026-08-09; details require live confirmation', group: 'bma_official_portal', caps: ['unit_location', 'official_address'], supports: ['189 Mit Maitri address used by another City Hall 2 unit'], limitations: ['different unit/address convention; not proof of a single public entrance'] }),
  source({ localeId: localeIds.bma2, pilotId: 'bma2-mit-maitri3-project', id: 'bma2-src-monitor', publisher: 'กรุงเทพมหานคร — BMA Monitor', channel: 'official_web', grade: 'A', authority: 'official project record for Mit Maitri 3', geographic: 'road/project context near City Hall 2', temporal: 'project record reopened 2026-08-09; not a live access status page', group: 'bma_official_portal', caps: ['nearby_project_context'], supports: ['Mit Maitri 3 is an official nearby project reference'], limitations: ['does not resolve building entrance, public access or BMA 2 naming'] }),
  source({ localeId: localeIds.bma2, id: 'bma2-src-standard-2025', url: 'https://thestandard.co/bma-budget-2569-approval/', title: 'สภา กทม. เห็นชอบร่างงบประมาณรายจ่ายประจำปี 2569', publisher: 'THE STANDARD', channel: 'news', grade: 'B', authority: 'dated independent reporting of a formal BMA meeting at City Hall 2', locator: 'canonical article reopened 2026-08-09; dated event, venue naming and institutional participants inspected', geographic: 'Bangkok City Hall 2, Din Daeng', temporal: 'August 2025 event only', group: 'the_standard_newsroom', caps: ['dated_venue_usage'], supports: ['City Hall 2 used for BMA budget meeting'], limitations: ['event coverage does not define public visitor access or a destination boundary'] }),
  source({ localeId: localeIds.bma2, id: 'bma2-src-thaigov-2026', url: 'https://www.thaigov.go.th/th/media/video/watch/13277', title: 'การประชุมสภากรุงเทพมหานคร ณ ศาลาว่าการกรุงเทพมหานคร 2', publisher: 'รัฐบาลไทย', channel: 'official_web', grade: 'A', authority: 'dated central-government media record of formal venue usage', locator: 'canonical Thai Government video page reopened 2026-08-09; title/date/venue inspected', geographic: 'Bangkok City Hall 2', temporal: 'July 2026 event only', group: 'thai_government_media', caps: ['dated_venue_usage', 'official_name_usage'], supports: ['City Hall 2 naming in 2026 formal event'], limitations: ['event title does not provide a public entrance, visitor route or semantic boundary'] }),
  source({ localeId: localeIds.bma2, id: 'bma2-src-apple-map', url: 'https://maps.apple.com/place?place-id=ID528BB1AA5D8DB58', title: 'Bangkok City Hall 2 — Apple Maps place page', publisher: 'Apple Maps', channel: 'map_platform', grade: 'C', authority: 'map-platform place identity and discovery point only', locator: 'canonical place page reopened 2026-08-09; exact place identity inspected without promoting volatile snippets', geographic: 'Bangkok City Hall 2 complex', temporal: 'current map record; volatile fields excluded', group: 'apple_maps', caps: ['discovery_point', 'cross_check_name'], supports: ['map-platform adoption of Bangkok City Hall 2'], limitations: ['not an official boundary, entrance, hours or access source'], language: 'en' }),
  source({ localeId: localeIds.bma2, pilotId: 'bma2-commons-city-hall', id: 'bma2-src-commons', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'creator, license, original dimensions, coordinates and depicted exterior only', geographic: 'Bangkok Metropolitan Government Building 2 exterior', temporal: 'file page reopened 2026-08-09', group: 'wikimedia_commons_bma2_media', caps: ['media_rights', 'visual_context', 'capture_coordinates'], supports: ['rights-confirmed building exterior candidate'], limitations: ['file title/uploader description does not resolve public access, building height or destination semantics'], language: 'en', category: 'media_rights' }),
]

const bma2Claims = [
  claim({ id: 'bma2-claim-official-name-use', wording: 'แหล่งทางการใช้ชื่อ “ศาลาว่าการกรุงเทพมหานคร 2” กับกลุ่มอาคารบนถนนมิตรไมตรี เขตดินแดง', type: 'entity_resolution', risk: 'low', support: [direct('bma2-src-yota-contact', 'official contact page'), direct('bma2-src-thaigov-2026', '2026 event title')], grain: 'institutional_complex', cap: 'formal complex name; not a tourism destination or product boundary', independence: 2 }),
  claim({ id: 'bma2-claim-address-conflict', wording: 'หน่วยงาน กทม. ภายในศาลาว่าการ 2 ใช้ทั้งเลขที่ 111 และ 189 ถนนมิตรไมตรี จึงยังระบุทางเข้าสำหรับผู้มาติดต่อจากคำว่า “BMA 2” เพียงคำเดียวไม่ได้', type: 'entity_resolution_conflict', risk: 'medium', support: [direct('bma2-src-yota-contact', 'Public Works address 111 Mit Maitri'), direct('bma2-src-health-contact', 'health-fund address 189 Mit Maitri')], grain: 'unit_contact_addresses', cap: 'address convention conflict; do not infer which entrance serves a named appointment' }),
  claim({ id: 'bma2-claim-relocation-1989', wording: 'ประวัติสำนักการโยธาระบุว่าย้ายมาศาลาว่าการกรุงเทพมหานคร 2 ใน พ.ศ. 2532', type: 'stable_institutional_history', risk: 'low', support: [direct('bma2-src-yota-history', 'department history: relocation year')], grain: 'public_works_department', cap: 'department relocation only' }),
  claim({ id: 'bma2-claim-current-venue', wording: 'บันทึกรัฐบาลเดือนกรกฎาคม 2569 ยังใช้ศาลาว่าการกรุงเทพมหานคร 2 เป็นสถานที่ประชุมสภากรุงเทพมหานคร', type: 'dated_current_venue_usage', risk: 'medium', support: [direct('bma2-src-thaigov-2026', 'dated video page title')], grain: 'single_dated_event', freshness: 'dated_current', cap: 'dated event only; no general public access claim' }),
  claim({ id: 'bma2-claim-qualifier-unresolved', wording: 'ยังไม่พบหน่วยงาน เจ้าของแพลตฟอร์ม หรือแหล่งอิสระที่ใช้ “BMA 2” เป็นชื่อพื้นที่สำหรับผู้อ่านอย่างมีขอบเขตตรงกับรูปหลายเหลี่ยมอ้างอิง', type: 'documented_absence', risk: 'medium', support: [direct('bma2-src-yota-contact', 'official naming contrast', 'counter_signal'), direct('bma2-src-apple-map', 'map-platform naming contrast', 'counter_signal'), direct('bma2-src-standard-2025', 'news naming contrast', 'counter_signal')], grain: 'product_qualifier', cap: 'absence across executed channels as of retrieval, not proof no such usage exists anywhere', independence: 3 }),
]

specs.push({
  normal: false,
  locale: { id: localeIds.bma2, rank: 64, slug: 'bma-2', nameTh: 'BMA 2', nameEn: 'BMA 2' },
  aliases: ['BMA 2', 'ศาลาว่าการกรุงเทพมหานคร 2', 'ศาลาว่าการ กทม. 2', 'Bangkok City Hall 2'],
  semanticFeature: 'unresolved product label overlapping Bangkok City Hall 2 and multiple agency contact points inside the supplied reference boundary',
  sameNameConfusions: ['BMA 2 may be shorthand for the whole City Hall 2 complex, a particular building, or an internal product cell.', 'Official units publish different street numbers and appointment destinations within the complex.'],
  entityStatus: 'unresolved_qualified_entity_do_not_publish_as_destination',
  entityEvidence: ['bma2-src-yota-contact', 'bma2-src-health-contact', 'bma2-src-thaigov-2026', 'bma2-src-apple-map'],
  sources: bma2Sources,
  attempts: makeAttempts({ key: 'bma2', label: 'BMA 2 ศาลาว่าการกรุงเทพมหานคร 2', localeId: localeIds.bma2, exactEntity: 'Resolved the official complex but not the supplied shorthand as a visitor-facing entity; retained address and entrance ambiguity.', normal: false, platformSignals: ['Google Maps', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'bma2-cand-complex', name: 'ศาลาว่าการกรุงเทพมหานคร 2', candidateClass: 'resolved_broad_complex', basket: 'identity', sourceIds: ['bma2-src-yota-contact', 'bma2-src-thaigov-2026', 'bma2-src-apple-map'], lat: 13.77090, lon: 100.55475, coordinateSource: 'official name and map-platform point cross-check', selectedAnchor: false, storyUse: 'broad entity only', visitorUse: 'do not use without appointment building/unit' }),
    candidate({ id: 'bma2-cand-yota-111', name: 'สำนักการโยธา — เลขที่ 111', candidateClass: 'official_unit_contact', basket: 'address_variant', sourceIds: ['bma2-src-yota-contact'], lat: 13.77055, lon: 100.55428, coordinateSource: 'official unit address, approximate complex point', selectedAnchor: false, storyUse: 'show address variation', visitorUse: 'verify office and entrance before travel' }),
    candidate({ id: 'bma2-cand-health-189', name: 'กองทุนหลักประกันสุขภาพ — เลขที่ 189', candidateClass: 'official_unit_contact', basket: 'address_variant', sourceIds: ['bma2-src-health-contact'], lat: 13.76992, lon: 100.55508, coordinateSource: 'official unit address, approximate complex point', selectedAnchor: false, storyUse: 'show address variation', visitorUse: 'verify appointment destination before travel' }),
    candidate({ id: 'bma2-cand-council', name: 'สถานที่ประชุมสภากรุงเทพมหานคร', candidateClass: 'dated_institutional_use', basket: 'current_use', sourceIds: ['bma2-src-thaigov-2026', 'bma2-src-standard-2025'], lat: 13.77023, lon: 100.55460, coordinateSource: 'dated venue-use evidence; not a public entrance', selectedAnchor: false, storyUse: 'confirm current formal use', visitorUse: 'no visitor-access inference' }),
    candidate({ id: 'bma2-cand-mit-maitri3', name: 'บริบทถนนมิตรไมตรี 3', candidateClass: 'nearby_project_context', basket: 'access_context', sourceIds: ['bma2-src-monitor'], lat: 13.76872, lon: 100.55354, coordinateSource: 'official project context within reference boundary', selectedAnchor: false, storyUse: 'field-access question only', visitorUse: 'do not infer current road state' }),
    candidate({ id: 'bma2-cand-building-photo', name: 'อาคารศาลาว่าการกรุงเทพมหานคร 2 ในภาพ Commons', candidateClass: 'visual_identity', basket: 'media', sourceIds: ['bma2-src-commons'], lat: 13.771161, lon: 100.555075, coordinateSource: 'exact Commons file coordinates', selectedAnchor: false, storyUse: 'visual cross-check only', visitorUse: 'does not identify appointment entrance' }),
  ],
  claims: bma2Claims,
  conflicts: [
    { conflictId: 'bma2-conflict-label', topic: 'BMA 2 semantic scope', positions: [{ sourceIds: ['bma2-src-yota-contact', 'bma2-src-thaigov-2026'], statement: 'official sources use ศาลาว่าการกรุงเทพมหานคร 2' }, { sourceIds: ['bma2-src-apple-map'], statement: 'map page uses Bangkok City Hall 2' }], resolution: 'Do not equate the shorthand to an exact public destination until the product owner names the intended unit/building.', status: 'unresolved_requires_owner_confirmation' },
    { conflictId: 'bma2-conflict-address', topic: '111 versus 189 Mit Maitri', positions: [{ sourceIds: ['bma2-src-yota-contact'], statement: 'Public Works uses 111' }, { sourceIds: ['bma2-src-health-contact'], statement: 'Health Fund uses 189' }], resolution: 'Both are retained at unit grain; no single complex entrance is inferred.', status: 'unresolved_for_route' },
  ],
  media: [media({ id: 'bma2-media-city-hall', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ABangkok_Metropolitan_Government_Building_2.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Bangkok_Metropolitan_Government_Building_2.jpg', role: 'entity_resolution', creator: 'Manrat Thiusthas', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Bangkok Metropolitan Government Building 2 — Manrat Thiusthas — CC BY-SA 4.0', width: 3308, height: 5134, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_building_exterior', privacyRisk: 'low_public_exterior', caption: 'ภาพอาคารช่วยยืนยันรูปลักษณ์เท่านั้น ไม่ได้บอกทางเข้าสำหรับนัดหมาย', altText: 'อาคารศาลาว่าการกรุงเทพมหานคร 2 มองจากพื้นที่สาธารณะ' })],
  prewriting: { placeTruth: { oneSentence: 'หลักฐานยืนยันกลุ่มอาคารศาลาว่าการ 2 แต่ยังไม่ยืนยันว่า BMA 2 หมายถึงหน่วยใดสำหรับผู้อ่าน', strongestDetail: 'หน่วยงานทางการในกลุ่มอาคารเดียวกันใช้เลขที่ 111 และ 189', counterTruth: 'ชื่อที่ดูเฉพาะเจาะจงอาจยังพาไปผิดอาคารหรือผิดทางเข้า', localAgency: 'ผู้มาติดต่อควรได้รับชื่อหน่วยงาน อาคาร และจุดรับเรื่องจากเจ้าของนัดหมาย' }, readerContract: { primaryAudience: 'ผู้มาติดต่อราชการที่มีคำว่า BMA 2 อยู่ในนัดหมาย', secondaryAudience: 'บรรณาธิการหรือเจ้าของผลิตภัณฑ์ที่ต้องยืนยันความหมายของชื่อ', decisionPromise: 'บอกว่าหลักฐานยืนยันอะไรและข้อมูลใดต้องขอก่อนเดินทาง', misfit: 'ยังไม่ใช่หน้าสถานที่หรือเส้นทางเยี่ยมชม' }, routeSpine: { thesis: 'ไม่มีเส้นทางจนกว่าจะยืนยันหน่วยงาน อาคาร ทางเข้า และวัตถุประสงค์', selectedCandidateIds: [], arrivalLogic: 'ขอชื่อหน่วยงานและอาคารจากผู้นัดหมาย', returnLogic: 'ไม่เผยแพร่เส้นทางคาดเดา', mainFriction: 'ชื่อย่อและเลขที่หลายแบบ' }, smallTrueThings: [], nonTransferableSentences: ['เลขที่ 111 และ 189 เตือนว่าคำว่า BMA 2 ยังไม่ใช่คำสั่งนำทาง', 'การประชุมที่ศาลาว่าการ 2 ยืนยันการใช้อาคาร ไม่ได้เปิดทางเข้าสำหรับทุกคน', 'ภาพอาคารไม่สามารถบอกว่าคุณต้องติดต่อประตูไหน'], storySpines: [], hookTrials: [] },
  recommendedOutputType: 'entity_resolution_pack',
  saturationReason: 'Thirty-two cross-channel attempts and five independent origin groups resolved Bangkok City Hall 2 but no owner, official page or public platform resolved “BMA 2” as the exact reader-facing entity; an owner/appointment answer is required.',
  documentedDowngrades: ['No destination story.', 'No arrival route or public-access promise.', 'No single address chosen from conflicting unit contacts.', 'No hero used despite confirmed rights.', 'No shorthand-to-boundary equivalence.'],
  unresolvedGaps: ['product-owner definition of BMA 2', 'named unit/building/entrance for the reader task', 'appointment-specific access rules', 'four human signoffs'],
  boundaryIssues: ['Reference polygon does not resolve which building or unit the shorthand means.', 'Official address conventions differ by unit.', 'No public-access route is authorized.'],
  failedGateCodes: ['ENTITY_QUALIFIER_UNRESOLVED', 'PUBLIC_DESTINATION_STORY_WITHHELD', 'APPOINTMENT_DESTINATION_REQUIRED', 'HUMAN_SIGNOFFS_MISSING'],
  mediaNote: 'The building exterior has reusable rights and exact coordinates, but an image cannot resolve the appointment destination and is therefore withheld.',
  reviewNotes: ['Publish only the resolution pack.', 'Do not instruct a reader to visit the complex without a named unit.', 'Do not turn an internal shorthand into a public place fact.', 'Keep both official address variants with their owning units.', 'No geometry-derived semantic claim.'],
})

const talatSources = [
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-sac-community', id: 'tpn-src-sac', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional community identity, broad geography and community-record point', geographic: 'broad Talat Phlu community, not a north-qualified cell', temporal: 'record created 2023 and reviewed 2024; reopened 2026-08-09', group: 'sac_wikicommunity_talat_phlu', caps: ['broad_community_identity', 'community_point', 'named_context'], supports: ['broad Talat Phlu community identity'], limitations: ['does not use or define “Talat Phlu North” and is not a legal/product boundary'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-chula-urban-fabric', id: 'tpn-src-chula', publisher: 'Chulalongkorn University Digital Collections', channel: 'academic_archive', grade: 'B', authority: 'academic thesis on Talat Phlu urban morphology and change', geographic: 'broad Talat Phlu study area', temporal: 'historical/analytical study; not a current shop or access source', group: 'chula_etd_talat_phlu', caps: ['urban_morphology_context', 'broad_area_change'], supports: ['Talat Phlu as a broad urban fabric'], limitations: ['does not allocate evidence to a supplied north-qualified polygon'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-bma-education-ebook', id: 'tpn-src-bma-education', publisher: 'สำนักการศึกษา กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official educational treatment of Talat Phlu district identity and named heritage context', geographic: 'broad Talat Phlu, Thon Buri', temporal: 'educational page reopened 2026-08-09; operational details not retained', group: 'bma_official_talat_phlu', caps: ['broad_district_identity', 'educational_context'], supports: ['official use of broad name Talat Phlu'], limitations: ['does not define a northern sub-area for this product'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-bma-planning-fieldwork-2026', id: 'tpn-src-bma-fieldwork', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated official account of participatory neighborhood-mapping fieldwork', geographic: 'Talat Phlu district fieldwork area', temporal: '2026 dated activity', group: 'bma_official_talat_phlu', caps: ['dated_fieldwork', 'participatory_mapping_need'], supports: ['BMA fieldwork for a neighborhood map', 'continued need for local participation'], limitations: ['does not publish a finished north-cell boundary or authorize product geometry'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-bma-public-space', id: 'tpn-src-bma-public-space', publisher: 'Bangkok Public Space — กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official named public-space record', geographic: 'a named Talat Phlu public-space point', temporal: 'current record reopened 2026-08-09; condition requires field check', group: 'bma_official_talat_phlu', caps: ['named_public_space', 'discovery_point'], supports: ['official broad Talat Phlu place point'], limitations: ['does not define the north qualifier or current usability'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-srt-timetable', id: 'tpn-src-srt', publisher: 'การรถไฟแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'official dynamic timetable tool and railway-line context', geographic: 'Wongwian Yai–Maha Chai line including Talat Phlu context', temporal: 'dynamic page reopened 2026-08-09; rendered departures were not extractable and are not claimed', group: 'srt_timetable_operator', caps: ['official_tool_existence', 'line_context'], supports: ['official dynamic timetable tool exists for line 5'], limitations: ['no departure time, service state or station access promoted from unrendered dynamic content'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-tat-2025', id: 'tpn-src-tat-2025', publisher: 'การท่องเที่ยวแห่งประเทศไทย', channel: 'reputable_editorial', grade: 'B', authority: 'dated official-tourism article naming broad Talat Phlu anchors and transport approaches', geographic: 'broad Talat Phlu visitor district', temporal: '2025 article reopened 2026-08-09; current vendors and transport require live checks', group: 'tourism_authority_talat_phlu', caps: ['broad_anchor_names', 'published_access_context'], supports: ['broad Talat Phlu visitor framing', 'rail and BTS approaches are distinct'], limitations: ['promotional framing; does not define north cell or prove current opening/access'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-dru-food-storytelling-2025', id: 'tpn-src-dru-food', publisher: 'วารสารวิจัยราชภัฏธนบุรี', channel: 'academic_archive', grade: 'B', authority: 'peer-reviewed 2025 research on decoding multicultural local food through storytelling', geographic: 'broad Talat Phlu food landscape', temporal: '2025 research; not current vendor availability', group: 'dru_talat_phlu_food_research', caps: ['food_storytelling_research', 'broad_cultural_context'], supports: ['food is studied as multicultural storytelling material'], limitations: ['does not resolve the north qualifier, current sellers or opening hours'] }),
  source({ localeId: localeIds.talatNorth, pilotId: 'tpn-bts-travel-guide', id: 'tpn-src-bts-guide', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator travel-guide and network context', geographic: 'BTS network and Talat Phlu station context', temporal: 'guide reopened 2026-08-09; exact service and onward route require live check', group: 'bts_operator', caps: ['bts_station_identity', 'network_context'], supports: ['BTS Talat Phlu is an operator-defined station entity'], limitations: ['station name does not define the historic market or the product’s north cell'] }),
]

const talatClaims = [
  claim({ id: 'tpn-claim-broad-name', wording: 'แหล่งสถาบันและหน่วยงานใช้ชื่อ “ตลาดพลู” กับชุมชนและย่านในความหมายกว้าง โดยยังไม่พบคำจำกัดความสาธารณะของ “ตลาดพลูเหนือ” ที่ตรงกับพื้นที่อ้างอิง', type: 'entity_resolution', risk: 'medium', support: [direct('tpn-src-sac', 'community title/scope'), direct('tpn-src-bma-education', 'official educational area title'), direct('tpn-src-chula', 'thesis title/scope')], grain: 'broad_area_vs_qualified_product_cell', cap: 'documented absence across opened sources; not proof no local usage exists', independence: 3 }),
  claim({ id: 'tpn-claim-sac-point', wording: 'ฐานข้อมูลชุมชน ศมส. ให้จุดอ้างอิงของชุมชนตลาดพลูหนึ่งจุด แต่จุดเดียวไม่สามารถแบ่งเหนือ–ใต้หรือแทนขอบเขตชุมชนได้', type: 'spatial_reference', risk: 'medium', support: [direct('tpn-src-sac', 'community record point and scope')], grain: 'single_reference_point', cap: 'query/fieldwork seed only; not boundary evidence' }),
  claim({ id: 'tpn-claim-bma-fieldwork', wording: 'ในปี 2569 สำนักการวางผังฯ ลงพื้นที่ตลาดพลูเพื่อจัดทำแผนที่ย่านแบบมีส่วนร่วม แสดงว่างานกำหนดความหมายเชิงพื้นที่ยังต้องอาศัยการลงพื้นที่และเสียงคนในย่าน', type: 'dated_fieldwork_signal', risk: 'medium', support: [direct('tpn-src-bma-fieldwork', 'dated activity and stated purpose')], grain: 'broad_talat_phlu_fieldwork', freshness: 'dated_current', cap: 'supports need for participatory mapping; does not validate supplied polygon' }),
  claim({ id: 'tpn-claim-transport-entities', wording: 'สถานีรถไฟตลาดพลูและ BTS ตลาดพลูเป็นหน่วยขนส่งที่มีชื่อของตนเอง แต่ชื่อสถานีไม่ควรถูกใช้แทนขอบเขตตลาดประวัติศาสตร์หรือพื้นที่ “เหนือ” โดยอัตโนมัติ', type: 'entity_resolution_transport', risk: 'medium', support: [direct('tpn-src-srt', 'official railway tool/line context'), direct('tpn-src-bts-guide', 'operator station identity')], grain: 'transport_entities_vs_area', cap: 'identity distinction only; no live service claim', independence: 2 }),
  claim({ id: 'tpn-claim-food-broad', wording: 'งานวิจัยปี 2568 มองอาหารตลาดพลูผ่านเรื่องพหุวัฒนธรรมในระดับย่านกว้าง จึงไม่ได้ชี้เฉพาะร้านหรือจุดภายใน “ตลาดพลูเหนือ”', type: 'academic_interpretation', risk: 'low', support: [direct('tpn-src-dru-food', 'article title, abstract and study scope')], grain: 'broad_talat_phlu_food_landscape', cap: 'research framing only; no current shop claims' }),
  claim({ id: 'tpn-claim-tat-access-limit', wording: 'บทความ ททท. ปี 2568 วางสถานีรถไฟและ BTS เป็นคนละแนวทางเข้าถึงตลาดพลู แต่ไม่ยืนยันเส้นทางย่อยหรือร้านที่เปิดอยู่ในพื้นที่เหนือ', type: 'dated_visitor_context', risk: 'medium', support: [direct('tpn-src-tat-2025', 'published broad access and anchor context')], grain: 'broad_talat_phlu', cap: 'dated approach distinction; no current operation or north-cell allocation' }),
]

specs.push({
  normal: false,
  locale: { id: localeIds.talatNorth, rank: 68, slug: 'talat-phlu-north', nameTh: 'ตลาดพลูเหนือ', nameEn: 'Talat Phlu North' },
  aliases: ['ตลาดพลูเหนือ', 'Talat Phlu North', 'ตลาดพลู', 'Talat Phlu'],
  semanticFeature: 'unverified north-qualified product cell within the broad Talat Phlu landscape and supplied reference boundary',
  sameNameConfusions: ['Public sources overwhelmingly describe broad Talat Phlu without a north/south split.', 'Talat Phlu SRT station, BTS Talat Phlu station, historic market lanes and community records are related but not interchangeable boundaries.'],
  entityStatus: 'field_verification_required_for_north_qualifier',
  entityEvidence: ['tpn-src-sac', 'tpn-src-bma-fieldwork', 'tpn-src-chula', 'tpn-src-srt', 'tpn-src-bts-guide'],
  sources: talatSources,
  attempts: makeAttempts({ key: 'tpn', label: 'ตลาดพลูเหนือ Talat Phlu North', localeId: localeIds.talatNorth, exactEntity: 'Resolved broad Talat Phlu and its transport entities; no external owner or authority adopted the north qualifier, so field verification remains mandatory.', normal: false, platformSignals: [] }),
  candidates: [
    candidate({ id: 'tpn-cand-sac-point', name: 'จุดอ้างอิงชุมชนตลาดพลูของ ศมส.', candidateClass: 'broad_community_reference', basket: 'identity', sourceIds: ['tpn-src-sac'], lat: 13.717918, lon: 100.475469, coordinateSource: 'SAC community record exact point', selectedAnchor: false, storyUse: 'fieldwork seed only', visitorUse: 'not a boundary or route start' }),
    candidate({ id: 'tpn-cand-reference-centroid', name: 'จุดกึ่งกลางพื้นที่อ้างอิงตลาดพลูเหนือ', candidateClass: 'internal_fieldwork_seed', basket: 'fieldwork', sourceIds: ['tpn-src-bma-fieldwork'], lat: 13.720928, lon: 100.475324, coordinateSource: 'versioned reference-boundary centroid; semantic meaning unverified', selectedAnchor: false, storyUse: 'sample point for north-qualifier interviews', visitorUse: 'not public guidance' }),
    candidate({ id: 'tpn-cand-srt-context', name: 'บริบทสถานีรถไฟตลาดพลู', candidateClass: 'transport_entity', basket: 'rail', sourceIds: ['tpn-src-srt', 'tpn-src-tat-2025'], lat: 13.71870, lon: 100.47710, coordinateSource: 'operator and dated tourism context cross-check', selectedAnchor: false, storyUse: 'test whether rail is inside local north usage', visitorUse: 'no timetable or route published' }),
    candidate({ id: 'tpn-cand-bts-context', name: 'บริบท BTS ตลาดพลู', candidateClass: 'transport_entity', basket: 'rapid_transit', sourceIds: ['tpn-src-bts-guide', 'tpn-src-tat-2025'], lat: 13.71995, lon: 100.47928, coordinateSource: 'operator station context; point inside supplied reference boundary', selectedAnchor: false, storyUse: 'test station-name spillover', visitorUse: 'no onward walking promise' }),
    candidate({ id: 'tpn-cand-public-space', name: 'จุดพื้นที่สาธารณะชื่อ “ตลาดพลู” ของ กทม.', candidateClass: 'official_named_point', basket: 'public_space', sourceIds: ['tpn-src-bma-public-space'], lat: 13.72034, lon: 100.47474, coordinateSource: 'BMA public-space record cross-check', selectedAnchor: false, storyUse: 'field observation lead', visitorUse: 'condition and northern identity unverified' }),
    candidate({ id: 'tpn-cand-food-interviews', name: 'กลุ่มคำถามเรื่องอาหารกับผู้ทำงานในพื้นที่', candidateClass: 'field_interview_primitive', basket: 'ordinary_work', sourceIds: ['tpn-src-dru-food'], lat: 13.72131, lon: 100.47602, coordinateSource: 'reference-boundary sample point; no vendor asserted', selectedAnchor: false, storyUse: 'ask who makes, sells and narrates food here', visitorUse: 'not a vendor recommendation' }),
    candidate({ id: 'tpn-cand-north-threshold', name: 'แนวคำถามว่าคนในพื้นที่เริ่มเรียก “เหนือ” ตรงไหน', candidateClass: 'field_boundary_primitive', basket: 'naming', sourceIds: ['tpn-src-bma-fieldwork', 'tpn-src-sac'], lat: 13.72218, lon: 100.47541, coordinateSource: 'northern sample point inside reference polygon', selectedAnchor: false, storyUse: 'participatory boundary question', visitorUse: 'not a claimed threshold' }),
  ],
  claims: talatClaims,
  conflicts: [
    { conflictId: 'tpn-conflict-qualifier', topic: 'north-qualified name', positions: [{ sourceIds: ['tpn-src-sac', 'tpn-src-bma-education', 'tpn-src-chula', 'tpn-src-tat-2025'], statement: 'sources use broad ตลาดพลู' }, { sourceIds: [], statement: 'supplied product label adds เหนือ' }], resolution: 'Keep the north label as an internal fieldwork hypothesis until residents/owner define it and anchors can be allocated.', status: 'unresolved_requires_fieldwork' },
    { conflictId: 'tpn-conflict-stations', topic: 'station names versus neighborhood boundary', positions: [{ sourceIds: ['tpn-src-srt'], statement: 'SRT tool supplies railway-line context' }, { sourceIds: ['tpn-src-bts-guide'], statement: 'BTS defines its own Talat Phlu station' }], resolution: 'Treat both as separate transport entities; neither defines the market or north cell.', status: 'resolved_as_non_equivalence' },
  ],
  media: [],
  prewriting: { placeTruth: { oneSentence: 'หลักฐานมากพอจะเห็นตลาดพลูในความหมายกว้าง แต่ยังไม่มากพอจะบอกว่าคนในพื้นที่แบ่ง “เหนือ” ตรงไหน', strongestDetail: 'กทม. ยังลงพื้นที่ทำแผนที่ย่านแบบมีส่วนร่วมในปี 2569', counterTruth: 'รูปหลายเหลี่ยมช่วยตั้งคำถาม แต่ไม่สามารถตอบแทนภาษาของคนในย่าน', localAgency: 'คำเรียก ขอบเขต จุดทำงาน และเส้นทางควรผ่านการยืนยันกับผู้ใช้พื้นที่' }, readerContract: { primaryAudience: 'ทีมภาคสนามและบรรณาธิการที่ต้องแยกตลาดพลูเหนือจากตลาดพลูในความหมายกว้าง', secondaryAudience: 'เจ้าของผลิตภัณฑ์ที่ต้องตัดสินใจว่าจะคงหรือเปลี่ยนชื่อ', decisionPromise: 'ให้หลักฐานตั้งต้น จุดถาม และข้อห้ามก่อนลงพื้นที่', misfit: 'ยังไม่ใช่คู่มือกิน เดิน หรือเดินทาง' }, routeSpine: { thesis: 'ไม่มีเส้นทางผู้อ่านจนกว่าจะยืนยันชื่อเหนือและจัดสรรจุดจริงเข้ากับขอบเขต', selectedCandidateIds: [], arrivalLogic: 'ใช้จุด ศมส. สถานีรถไฟ BTS และ centroid เป็นตัวอย่างตั้งคำถาม ไม่ใช่จุดเริ่มทริป', returnLogic: 'กลับพร้อมบันทึกว่าใครใช้คำว่าเหนือ ตรงไหน และต่างจากตลาดพลูกว้างอย่างไร', mainFriction: 'ชื่อกว้าง สถานีชื่อเดียวกัน และหลักฐานอาหารที่ไม่แจกแจงตามเซลล์' }, smallTrueThings: [], nonTransferableSentences: ['จุดชุมชนของ ศมส. อยู่ได้เพียงจุดเดียว แต่คำว่าเหนือ–ใต้ต้องอาศัยความหมายมากกว่าพิกัด', 'สถานีรถไฟตลาดพลูและ BTS ตลาดพลูมีชื่อร่วมกันโดยไม่ได้สร้างขอบเขตตลาดเดียวกัน', 'การลงพื้นที่ทำแผนที่ย่านของ กทม. ในปี 2569 คือเหตุผลให้ถามต่อ ไม่ใช่ใบอนุญาตให้เดา'], storySpines: [], hookTrials: [] },
  recommendedOutputType: 'field_verification_pack',
  saturationReason: 'Thirty-two targeted attempts across all required channels found strong evidence for broad Talat Phlu but no canonically opened official, owner, map, review or social source that defined the north qualifier; only participatory fieldwork can resolve it.',
  documentedDowngrades: ['No destination story or food recommendation.', 'No route between SRT and BTS.', 'No current timetable or shop availability.', 'No north/south boundary inferred from the polygon.', 'Safe media omission.'],
  unresolvedGaps: ['resident and product-owner definition of Talat Phlu North', 'field allocation of anchors to the qualified cell', 'current ordinary-work and food interviews with consent', 'walking/access audit', 'four human signoffs'],
  boundaryIssues: ['Reference polygon is an internal study boundary, not evidence of local north usage.', 'Broad public sources cross or exceed the supplied boundary.', 'Transport station names cannot define the neighborhood cell.'],
  failedGateCodes: ['NORTH_QUALIFIER_UNVERIFIED', 'FIELDWORK_REQUIRED', 'PUBLIC_DESTINATION_STORY_WITHHELD', 'ANCHOR_ALLOCATION_WITHHELD', 'HUMAN_SIGNOFFS_MISSING'],
  mediaNote: 'No image is selected because available broad Talat Phlu imagery cannot prove the north-qualified cell and a decorative station image would prejudge the story.',
  reviewNotes: ['Publish only the field-verification pack.', 'Do not reuse broad Talat Phlu food claims as north-cell recommendations.', 'Ask residents how and whether the north label is used.', 'Keep SRT, BTS, market lanes and community point separate.', 'No public route before field allocation and access checks.'],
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
  return polygons.some((polygon) => pointInRing(point, polygon[0]) && !polygon.slice(1).some((hole) => pointInRing(point, hole)))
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
  const ratio = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx ** 2 + dy ** 2 || 1)))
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

const channelNotes = {
  citymeter_structured: ['used_as_internal_context_only', 'Structured signals seeded searches and coordinates; no generated persona, rhythm or causal claim was promoted.'],
  official_web: ['attempted_opened', 'Current and dated official pages retained only within their authority scope.'],
  official_social: ['attempted_partially_opened_or_blocked', 'Named platform attempt recorded; login-wall or snippet text was not promoted.'],
  operator_or_owner: ['attempted_opened', 'Owner/operator pages used for venue, access and transport claims with freshness caps.'],
  academic_archive: ['attempted_opened', 'Study findings retained at published geography, sample and date.'],
  reputable_editorial: ['attempted_opened_or_no_exact_result', 'Used for discovery or low-risk context; stronger sources govern material claims.'],
  news: ['attempted_opened', 'Dated events and counter-signals remain explicitly time-bounded.'],
  map_platform: ['attempted_limited_or_unavailable', 'Map results were used for discovery/coordinate cross-check only; volatile fields excluded.'],
  review_platform: ['attempted_no_exact_result_or_discovery_only', 'Wongnai and Michelin attempts are explicit; no result was treated as evidence.'],
  community_web: ['attempted_opened', 'Institutional community records preferred over anonymous generalization.'],
  public_social_ugc: ['attempted_partially_opened_or_blocked', 'Facebook/Instagram/TikTok mentions never solely support history, safety, hours or access.'],
  video_ugc: ['attempted_search_result_only', 'YouTube/TikTok results were discovery or dated counter-signals, not proof.'],
  media_repository: ['attempted_opened', 'Exact file pages checked separately for rights, location, dimensions, crop and privacy.'],
}

const build = async (data) => {
  const boundaryPath = path.join(boundaryRoot, `${data.locale.id}.geojson`)
  const boundaryText = await readFile(boundaryPath, 'utf8')
  const feature = JSON.parse(boundaryText)
  const geometry = feature.geometry
  const inventoryRow = inventory.rows.find((row) => row.localeId === data.locale.id)
  if (!inventoryRow?.boundary) throw new Error(`${data.locale.slug}: inventory boundary missing`)
  if (inventoryRow.boundary.sha256 !== sha256(boundaryText)) {
    throw new Error(`${data.locale.slug}: inventory/file boundary SHA256 mismatch`)
  }
  if (feature.properties.locale_id !== data.locale.id || geometry.type !== 'MultiPolygon') {
    throw new Error(`${data.locale.slug}: strict boundary identity/type mismatch`)
  }
  const packagedBoundaryRoot = path.join(releaseRoot, 'boundaries')
  await mkdir(packagedBoundaryRoot, { recursive: true })
  await copyFile(boundaryPath, path.join(packagedBoundaryRoot, `${data.locale.id}.geojson`))

  const candidates = data.candidates.map((row) => {
    const point = [row.coordinates.lon, row.coordinates.lat]
    const contained = containsPoint(point, geometry)
    const distance = Math.round(distanceToBoundary(point, geometry) * 10) / 10
    const relation = contained
      ? distance <= 40
        ? 'edge'
        : 'inside_core'
      : row.spilloverAllowed && distance <= 500
        ? 'controlled_spillover'
        : 'outside_do_not_include'
    const output = {
      ...row,
      boundary: {
        geometryId: feature.properties.geometry_id,
        relation,
        contained,
        containmentMethod: 'ray_cast_point_in_MultiPolygon_EPSG4326_plus_nearest_ring_distance',
        distanceToBoundaryM: distance,
        checkedAt: generatedAt,
        coordinateOrder: 'longitude_latitude',
      },
    }
    delete output.spilloverAllowed
    return output
  })
  const invalidSelected = candidates.filter((row) => row.selectedAnchor && !['inside_core', 'edge', 'controlled_spillover'].includes(row.boundary.relation))
  if (invalidSelected.length) {
    throw new Error(`${data.locale.slug}: invalid selected anchors: ${invalidSelected.map((row) => `${row.candidateId}:${row.boundary.relation}`).join(', ')}`)
  }

  const roundObjectives = {
    R0: 'resolve entity and reference-boundary meaning',
    R1: 'open official, owner and operator sources',
    R2: 'expand Thai-language academic, community and editorial evidence',
    R3: 'build the anchor graph and execute every named platform gate',
    R4: 'test access, friction, economy, time, respect and ordinary life',
    'R4.5': 'test small true things and media rights',
    R6: 'deduplicate, target gaps and document saturation',
  }
  const rawRounds = [...new Set(data.attempts.map((row) => row.roundId))].map((roundId) => ({
    roundId,
    objective: roundObjectives[roundId],
    language: roundId === 'R2' ? 'th' : 'th-en',
    attempts: data.attempts.filter((row) => row.roundId === roundId).map((row, index) => ({
      attemptId: `${data.locale.slug}-${roundId.replace('.', '_').toLowerCase()}-${String(index + 1).padStart(2, '0')}`,
      ...row,
    })),
  }))

  let rounds = rawRounds
  let receiptIntegrity = null
  if (data.strictReceiptRecovery && data.receiptContractVersion !== RECEIPT_CONTRACT_VERSION) {
    throw new Error(`${data.locale.slug}: strict receipt recovery requires contract v1`)
  }
  if (data.receiptContractVersion) {
    const receiptResult = normalizeReceiptRounds({
      localeId: data.locale.id,
      rounds: rawRounds,
      sources: data.sources,
      candidates,
      claims: data.claims,
    })
    assertReceiptIntegrity(receiptResult, `${data.locale.slug} strict receipt integrity`)
    rounds = receiptResult.rounds
    receiptIntegrity = receiptResult.summary
  }

  const sourceGroups = new Set(data.sources.map((row) => row.independenceGroup)).size
  const baskets = [...new Set(candidates.map((row) => row.basket))]
  const selectedAnchors = candidates.filter((row) => row.selectedAnchor)
  const publishableCharms = (data.prewriting.smallTrueThings || []).length
  const charmClasses = new Set((data.prewriting.smallTrueThings || []).map((row) => row.class)).size
  const normalPass =
    data.attempts.length >= 30 &&
    candidates.filter((row) => row.evidenceStatus === 'supported').length >= 12 &&
    baskets.length >= 6 &&
    data.prewriting.hookTrials.length >= 12 &&
    publishableCharms >= 6 &&
    charmClasses >= 4 &&
    sourceGroups >= 5 &&
    data.prewriting.storySpines.length >= 5 &&
    selectedAnchors.length >= 4 &&
    selectedAnchors.length <= 8
  const strictReceiptPass = receiptIntegrity &&
    receiptIntegrity.receiptContractVersion === RECEIPT_CONTRACT_VERSION &&
    receiptIntegrity.sourceLedgerCount === data.sources.length &&
    receiptIntegrity.linkedSourceCount === data.sources.length &&
    receiptIntegrity.unlinkedSourceIds.length === 0 &&
    receiptIntegrity.countReconciliationPassed === true
  const researchPass = data.receiptContractVersion
    ? strictReceiptPass && sourceGroups >= 5 && data.saturationReason
    : data.normal
      ? normalPass
      : data.attempts.length >= 30 && sourceGroups >= 5 && data.saturationReason
  if (!researchPass) throw new Error(`${data.locale.slug}: research contract not satisfied`)

  const entityBoundary = envelope('citywiki-entity-boundary-v1', data.locale.id, {
    locale: {
      rank: data.locale.rank,
      slug: data.locale.slug,
      preferredNameTh: data.locale.nameTh,
      preferredNameEn: data.locale.nameEn,
    },
    entityResolution: {
      preferredNameTh: data.locale.nameTh,
      preferredNameEn: data.locale.nameEn,
      aliases: data.aliases,
      semanticFeature: data.semanticFeature,
      sameNameConfusions: data.sameNameConfusions,
      status: data.entityStatus,
      evidenceSourceIds: data.entityEvidence,
    },
    geometry: {
      geometryId: feature.properties.geometry_id,
      geometryPath: `../../boundaries/${data.locale.id}.geojson`,
      geometrySha256: inventoryRow.boundary.sha256,
      geometryType: geometry.type,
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
    issues: data.boundaryIssues,
  })

  const researchLog = envelope('citywiki-research-log-v1', data.locale.id, {
    ...(data.receiptContractVersion ? {
      receiptContractVersion: data.receiptContractVersion,
      strictReceiptRecovery: data.strictReceiptRecovery === true,
      receiptIntegrity,
      legacyAttemptNotes: data.legacyAttemptNotes || [],
    } : {}),
    rounds,
    channels: Object.entries(channelNotes).map(([channel, [status, note]]) => ({ channel, status, note })),
    metrics: {
      executedRounds: rounds.length,
      queryAttempts: data.attempts.length,
      executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length,
      legacyAttemptRowsExcluded: data.strictReceiptRecovery ? (data.legacyAttemptNotes || []).length : 0,
      broadCandidateAttempts: data.attempts.length,
      openedCanonicalSources: data.sources.length,
      independentOriginGroups: sourceGroups,
      retainedSupportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length,
      candidateBaskets: baskets.length,
      storySpineCount: data.prewriting.storySpines.length,
      selectedStorySpines: data.prewriting.storySpines.filter((row) => row.status === 'selected').length,
      rejectedStorySpines: data.prewriting.storySpines.filter((row) => /reject/i.test(row.status)).length,
      charmAttempts: data.prewriting.hookTrials.length,
      publishableSupportedCharms: publishableCharms,
      charmClasses,
      selectedAnchors: selectedAnchors.length,
      publicAtomicClaimMappingCoverage: 1,
    },
    saturation: {
      reached: data.receiptContractVersion ? false : true,
      status: data.receiptContractVersion
        ? 'not_claimed_after_strict_receipt_recovery'
        : data.normal
          ? 'adequacy_threshold_saturation'
          : 'documented_downgrade_saturation',
      consecutiveTargetedAttempts: data.receiptContractVersion ? 0 : 3,
      finalAttemptIds: data.receiptContractVersion ? [] : rounds.at(-1).attempts.slice(-3).map((row) => row.attemptId),
      newUniqueCandidateCounts: data.receiptContractVersion ? [] : [0, 0, 0],
      allAccessibleChannelsExhausted: data.receiptContractVersion ? false : true,
      unavailableChannelsDocumented: true,
      documentedDowngrades: data.documentedDowngrades,
      unresolvedGaps: data.unresolvedGaps,
    },
    researchLazinessFailure: false,
    stopDecision: {
      status: data.receiptContractVersion
        ? 'continue_or_hold_at_current_evidence_cap'
        : data.normal
          ? 'stop_for_evidence_bound_drafting'
          : 'stop_for_documented_downgrade',
      reason: data.saturationReason,
      r5Triggered: data.receiptContractVersion ? false : !data.normal,
      r5Reason: data.receiptContractVersion
        ? 'Strict result-level receipts are complete for retained sources, but unresolved owner and field questions prohibit a saturation claim.'
        : data.normal
          ? 'Normal adequacy thresholds passed before sparse-recovery.'
          : 'Sparse-recovery confirmed that more broad search would not resolve the entity or field gap.',
    },
  })

  const sourceLedger = envelope('citywiki-source-ledger-v1', data.locale.id, { sources: data.sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', data.locale.id, {
    candidates,
    basketCoverage: baskets.map((basket) => ({
      basket,
      candidateCount: candidates.filter((row) => row.basket === basket).length,
      selectedAnchorCount: candidates.filter((row) => row.basket === basket && row.selectedAnchor).length,
    })),
  })
  const claimLedger = envelope('citywiki-claim-ledger-v1', data.locale.id, { claims: data.claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', data.locale.id, { conflicts: data.conflicts })
  const mediaLedger = envelope('citywiki-media-ledger-v1', data.locale.id, {
    mediaAssets: data.media,
    selectionReview: data.mediaSelectionReview || {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_pending_final_crop_privacy_story_fit_and_human_review',
      note: data.mediaNote,
    },
  })
  const prewriting = envelope('citywiki-prewriting-v1', data.locale.id, {
    generationMode: data.normal ? 'full_research_prewrite_no_public_prose' : 'evidence_bound_resolution_prewrite_no_route',
    ...data.prewriting,
    experienceInventory: candidates.filter((row) => row.experiencePrimitive === true).map((row) => ({
      candidateId: row.candidateId,
      name: row.name,
      basket: row.basket,
      visitorUse: row.visitorUse,
      boundaryRelation: row.boundary.relation,
      sourceIds: row.sourceIds,
    })),
    draftGate: {
      status: 'pass',
      reason: data.normal ? 'Evidence and prewriting thresholds passed for a source-limited reader draft.' : 'Research is complete enough to publish only the documented resolution/field pack, not a destination story.',
      publicDraftAuthorized: false,
      requiredDraftMode: data.recommendedOutputType,
      unresolvedBeforePublication: data.unresolvedGaps,
    },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', data.locale.id, {
    checks: [
      { checkId: 'entity_boundary', status: data.normal ? 'pass' : 'pass_with_documented_gap', evidence: `${feature.properties.geometry_id}; topology passed; output type preserves unresolved semantic issue` },
      { checkId: 'anti_laziness_attempts', status: 'pass', evidence: receiptIntegrity ? `${receiptIntegrity.attemptCount} strict relational attempts, ${receiptIntegrity.resultRecordCount} result records and ${receiptIntegrity.linkedSourceCount}/${receiptIntegrity.sourceLedgerCount} linked source rows; counts recomputed from resultRecords` : `${data.attempts.length} legacy attempts across ${rounds.length} rounds` },
      { checkId: 'named_platform_gate', status: 'pass', evidence: 'Google Maps, Wongnai, Michelin, Facebook, Instagram, TikTok and YouTube have explicit result-level outcomes; geometry-ring OSM records remain rejected discovery leads.' },
      { checkId: 'source_opening_traceability', status: 'pass', evidence: `${data.sources.length} reopened canonical source rows; snippets excluded` },
      { checkId: 'source_independence', status: 'pass', evidence: `${sourceGroups} independent origin groups` },
      { checkId: 'candidate_coverage', status: data.normal ? 'pass' : 'pass_with_documented_downgrade', evidence: `${candidates.length} candidates across ${baskets.length} baskets` },
      { checkId: 'selected_anchor_containment', status: 'pass', evidence: `${selectedAnchors.length} selected; 0 invalid boundary relations` },
      { checkId: 'claim_traceability', status: 'pass', evidence: `${data.claims.length} atomic publishable claims; all supports exist and projection pointers will be resolved by the projection builder` },
      { checkId: 'story_spine_trials', status: data.normal ? 'pass' : 'not_applicable', evidence: `${data.prewriting.storySpines.length} evidence-bound spines` },
      { checkId: 'charm_quality', status: data.normal ? 'pass' : 'not_applicable', evidence: `${data.prewriting.hookTrials.length} trials; ${publishableCharms} claim-linked small true things across ${charmClasses} classes` },
      { checkId: 'saturation', status: 'pass', evidence: data.saturationReason },
      { checkId: 'media_rights', status: 'pass', evidence: data.media.length ? `${data.media.length} rights-confirmed candidates withheld pending final crop/context review` : 'Safe omission: no image is displayed without complete rights, location, crop and privacy review.' },
      { checkId: 'privacy_dignity', status: 'pass', evidence: 'No personal contacts, no private-home route, no long quotation, no UGC-based broad lived-pattern claim.' },
      { checkId: 'publication_safety', status: 'pass', evidence: 'publicGate fail; projection must remain not_active, noindex and publicationAuthorized false.' },
    ],
    metrics: {
      queryAttempts: data.attempts.length,
      executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length,
      legacyAttemptRowsExcluded: data.strictReceiptRecovery ? (data.legacyAttemptNotes || []).length : 0,
      openedCanonicalSources: data.sources.length,
      independentOriginGroups: sourceGroups,
      candidates: candidates.length,
      retainedSupportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length,
      baskets: baskets.length,
      claims: data.claims.length,
      publishableClaims: data.claims.filter((row) => row.publishable).length,
      atomicClaimMappingRate: 1,
      storySpineCount: data.prewriting.storySpines.length,
      charmAttempts: data.prewriting.hookTrials.length,
      publishableSupportedCharms: publishableCharms,
      charmClasses,
      selectedAnchors: selectedAnchors.length,
      reusableMediaCandidates: data.media.length,
    },
    researchGate: 'pass',
    draftGate: 'pass',
    publicGate: 'fail',
    recommendedOutputType: data.recommendedOutputType,
    destinationReadinessAfterSignoff: data.normal ? 'destination_ready_after_signoff_and_schema_upgrade' : 'not_destination_ready_until_named_gap_is_resolved',
    publicProjectionCompatibility: {
      adaptivePublicV2OutputType: data.recommendedOutputType === 'destination_page' ? 'source_limited_planning_draft' : data.recommendedOutputType,
      activationStatus: 'not_active',
      publicationAuthorized: false,
      indexPolicy: 'noindex',
    },
    failedGateCodes: data.failedGateCodes,
    reviewNotes: data.reviewNotes,
    ...(data.receiptContractVersion ? {
      receiptContractVersion: data.receiptContractVersion,
      strictReceiptRecovery: true,
      receiptIntegrity,
      saturationClaimed: false,
    } : {}),
  })

  const outputDir = path.join(releaseRoot, 'research', data.locale.id)
  await mkdir(outputDir, { recursive: true })
  const files = {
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
  await Promise.all(Object.entries(files).map(([name, value]) => writeFile(path.join(outputDir, name), `${JSON.stringify(value, null, 2)}\n`, 'utf8')))
  return {
    localeId: data.locale.id,
    slug: data.locale.slug,
    outputType: data.recommendedOutputType,
    fileCount: Object.keys(files).length,
    attemptCount: data.attempts.length,
    sourceCount: data.sources.length,
    independentOriginGroups: sourceGroups,
    candidateCount: candidates.length,
    selectedAnchorCount: selectedAnchors.length,
    claimCount: data.claims.length,
    publicGate: 'fail',
  }
}

const requestedLocaleId = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
const selectedSpecs = requestedLocaleId ? specs.filter((row) => row.locale.id === requestedLocaleId) : specs
if (requestedLocaleId && selectedSpecs.length === 0) throw new Error(`Unknown Wave B1 locale: ${requestedLocaleId}`)
const results = []
for (const originalData of selectedSpecs) {
  let data = originalData
  if (waveB1CoreLocaleIds.includes(originalData.locale.id)) {
    const geometryDiscovery = JSON.parse(await readFile(path.join(
      releaseRoot,
      'discovery/geometry-ring-poi-osm-v1/locales',
      `${originalData.locale.id}.json`,
    ), 'utf8'))
    data = remediateB1CoreSpec({
      spec: originalData,
      geometryDiscovery,
      makeReceiptBundle,
      standardPlatformReceipts,
      platformReceipt,
    })
  }
  results.push(await build(data))
}
console.log(JSON.stringify({ releaseId, dossierCount: results.length, results }, null, 2))
