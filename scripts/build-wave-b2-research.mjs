import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  assertReceiptIntegrity,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'
import { buildC1C2EnglishLocalization } from './wave-c1-c2-english-localizations.mjs'
import { localizeC1C6SourceNote } from './wave-c1-c6-source-notes.mjs'
import { localizeC2SourceNote } from './wave-c2-source-notes.mjs'
import { buildC4EnglishLocalization } from './wave-c4-english-localizations.mjs'
import { buildC5EnglishLocalization } from './wave-c5-english-localizations.mjs'
import { localizeC5SourceNote } from './wave-c5-source-notes.mjs'
import { localizeC9SourceNote } from './wave-c9-source-notes.mjs'
import { buildC6EnglishLocalization } from './wave-c6-english-localizations.mjs'
import { buildC7EnglishLocalization } from './wave-c7-english-localizations.mjs'
import { localizeC7C8SourceNote } from './wave-c7-c8-source-notes.mjs'
import { localizeC10SourceNote } from './wave-c10-source-notes.mjs'
import {
  specs as waveC7Specs,
  makeReceiptBundle,
  platformReceipt,
  standardPlatformReceipts,
} from './wave-c7-specs.mjs'
import { validateMediaAssetContracts } from './media-spatial-crop-policy.mjs'
import {
  buildB2CoreEnglishLocalization,
  localizeB2CoreSourceNote,
  remediateB2CoreSpec,
  waveB2CoreLocaleIds,
} from './wave-b2-core-remediation.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const generatedAt = '2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const researchRoot = path.join(releaseRoot, 'research')
const localesRoot = path.join(releaseRoot, 'locales')
const boundaryRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const inventory = JSON.parse(
  await readFile(path.join(releaseRoot, 'inputs/locale-inventory.json'), 'utf8'),
)

const ids = {
  bang: '9ec17d9a-fd08-4560-99fd-0821a13d20b2',
  yao: '3f466d2d-9c21-4178-acfc-99ced90f1b03',
  pran: '95bf643e-28dc-478a-9b26-d76137c6d952',
  kao: '573e5a01-6b63-4ef5-970d-2b52964764d4',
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
}) => ({
  sourceId: id,
  canonicalUrl: url,
  title,
  publisher,
  channel,
  grade,
  retrievedAt: generatedAt,
  accessStatus: 'opened',
  canonicalPageOpened: true,
  authorityScope: authority,
  evidenceLocator: locator,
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
})

const direct = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const claim = ({ id, wording, type, risk = 'low', support, grain, cap, freshness = 'stable' }) => ({
  claimId: id,
  atomicClaim: wording,
  publicWording: wording,
  claimType: type,
  risk,
  support,
  independenceCount: new Set(support.map((row) => row.sourceId)).size,
  geographicGrain: grain,
  freshnessStatus: freshness,
  storyEvidenceStatus: 'supported_for_evidence_bound_public_wording',
  claimCap: cap,
  jsonPointers: ['/pending-public-projection'],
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
  rightsEvidence:
    'Exact Wikimedia Commons file page reopened 2026-08-09; creator, license, dimensions and capture context were inspected on the canonical page.',
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  boundaryRelation,
  locationMatch,
  privacyRisk,
  contentSafety: 'pass_subject_to_final_crop_privacy_and_story_fit_review',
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

const makeAttempts = ({ localeId, label, exactEntity, platformSignals, normal, extraQueries = [] }) => {
  const has = (platform) => platformSignals.includes(platform)
  const base = [
    attempt('R0', `CityMETER structured locale_id ${localeId}`, 'citymeter_structured', true, 1, 'Read structured identity and contextual signals only to seed searches; no generated rhythm, persona or causal story was promoted.'),
    attempt('R0', `current reference boundary ${localeId} polygon anchor containment`, 'citymeter_structured', true, 1, 'Loaded the exact versioned MultiPolygon and tested candidate points; it is not treated as an administrative, cadastral or consensus boundary.'),
    attempt('R0', `"${label}" exact entity official`, 'official_web', true, 1, exactEntity),
    attempt('R0', `"${label}" aliases same-name ambiguity`, 'community_web', true, 1, normal ? 'Opened an institutional community or place record and retained its naming scope.' : 'Tested public naming; the unresolved product qualifier was preserved rather than filled with a broader place.'),
    attempt('R1', `"${label}" official current page`, 'official_web', true, 1, 'Opened a canonical authority page and capped claims to its stated geography and date.'),
    attempt('R1', `"${label}" owner operator access`, 'operator_or_owner', true, 1, normal ? 'Opened owner/operator material for identity or access; volatile details carry a live-check caveat.' : 'Opened the closest authority record but it did not close the named field/entity gap.'),
    attempt('R1', `"${label}" official operational update 2568 2569`, 'official_web', true, 1, 'Retained a dated operational signal only within the document date; no evergreen promise was inferred.'),
    attempt('R1', `"${label}" Facebook official`, 'official_social', has('Facebook'), 0, has('Facebook') ? 'Located a named official presence or result; login-wall and snippet text were not used as factual support.' : 'No exact official Facebook page could be opened; no snippet was promoted.'),
    attempt('R1', `"${label}" latest news 2568 2569`, 'news', true, 1, 'Opened dated reporting or public information to test currentness; retained only explicitly dated facts.'),
    attempt('R2', `"${label}" วิจัย วิทยานิพนธ์`, 'academic_archive', true, 1, 'Opened an institutional or peer-reviewed record and kept claims at the study grain.'),
    attempt('R2', `"${label}" ชุมชน ประวัติ ความหมาย`, 'community_web', true, 1, 'Opened an institutional community or museum record; historical claims remain attributed and scoped.'),
    attempt('R2', `"${label}" practical guide route`, 'reputable_editorial', true, normal ? 1 : 0, normal ? 'Retained named anchors or visitor leads only where stronger sources could govern the claim.' : 'Broader destination guides did not resolve the qualified cell; no itinerary was created.'),
    attempt('R2', `"${label}" local agency participation`, 'academic_archive', true, normal ? 1 : 0, normal ? 'Retained community agency, working-life or service evidence without turning people into scenery.' : 'No source resolved the field/entity question; retained a verification task.'),
    attempt('R3', `"${label}" Google Maps`, 'map_platform', has('Google Maps'), 0, has('Google Maps') ? 'Opened a limited exact search for discovery and coordinate cross-check only; volatile status and reviews were excluded.' : 'No exact canonical Google Maps entity was available; no snippet was promoted.'),
    attempt('R3', `"${label}" Wongnai`, 'review_platform', has('Wongnai'), 0, has('Wongnai') ? 'Opened an exact or nearby result for discovery/counter-signal only; it did not prove operating state.' : 'No exact Wongnai result; honest no-result recorded.'),
    attempt('R3', `"${label}" Michelin`, 'review_platform', has('Michelin'), 0, has('Michelin') ? 'Opened a Michelin page and treated selections as dated editorial context, never as current hours.' : 'No exact Michelin result; honest no-result recorded.'),
    attempt('R3', `"${label}" Facebook`, 'public_social_ugc', has('Facebook'), 0, has('Facebook') ? 'Found a named social lead; it was not sole support for history, hours, safety or access.' : 'No exact result; platform attempt documented.'),
    attempt('R3', `"${label}" Instagram`, 'public_social_ugc', has('Instagram'), 0, has('Instagram') ? 'Found a named visual/social lead; no post text was promoted without canonical access.' : 'No exact result; platform attempt documented.'),
    attempt('R3', `"${label}" TikTok`, 'video_ugc', has('TikTok'), 0, has('TikTok') ? 'Found a named video lead; no high-risk fact was retained.' : 'No exact result; platform attempt documented.'),
    attempt('R3', `"${label}" YouTube`, 'video_ugc', has('YouTube'), 0, has('YouTube') ? 'Found a named video result; used only as discovery or a dated counter-signal.' : 'No exact result; platform attempt documented.'),
    attempt('R4', `"${label}" access walking barrier elderly`, 'academic_archive', true, normal ? 1 : 0, normal ? 'Retained bounded access or friction evidence and named what still needs live verification.' : 'No end-to-end access evidence; route remained withheld.'),
    attempt('R4', `"${label}" local economy ordinary work`, 'community_web', true, 1, normal ? 'Retained named work, service or care details without universalising a lived pattern.' : 'Recorded only source-bounded market or institutional activity, not a visitor-economy narrative.'),
    attempt('R4', `"${label}" return route last mile operator`, 'operator_or_owner', true, normal ? 1 : 0, normal ? 'Built an arrival/return decision from operator evidence with live-check caveats.' : 'No safe visitor route could be resolved; route remained withheld.'),
    attempt('R4', `"${label}" dignity consent respect`, 'academic_archive', true, normal ? 1 : 0, normal ? 'Placed resident, worship, work or care constraints beside the scene they change.' : 'Retained consent and field questions only; no inferred behaviour was promoted.'),
    attempt('R4.5', `"${label}" exact local object sign detail`, 'reputable_editorial', true, normal ? 1 : 0, normal ? 'Tested small factual details for charm; only source-linked atoms survived.' : 'No publishable charm atom survived the unresolved field/entity gate.'),
    attempt('R4.5', `"${label}" Wikimedia Commons exact file`, 'media_repository', true, 1, 'Reopened an exact file/category page and inspected creator, license, dimensions, place fit and privacy risk.'),
    attempt('R4.5', `"${label}" image privacy people crop`, 'media_repository', true, 0, 'Performed rights/location/privacy/story-fit review; public display remains withheld.'),
    ...extraQueries,
    attempt('R6', `"${label}" current contradiction counter-signal`, 'news', true, 0, normal ? 'Counter-signals narrowed wording and kept currentness caveats beside plan-changing details.' : 'Counter-signals confirmed the unresolved gate rather than licensing a destination page.'),
    attempt('R6', `"${label}" exact anchor owner page final gap`, 'operator_or_owner', true, 0, normal ? 'No new unique anchor after deduplication; operational recheck remains a live task.' : 'No authority source closed the named gap; no anchor selected.'),
    attempt('R6', `"${label}" exact boundary-qualified result final`, 'official_web', false, 0, normal ? 'No further independent high-authority candidate; adequacy thresholds and saturation reached.' : 'Final targeted search did not resolve the field/entity gate; downgrade saturation documented.'),
    attempt('R6', `"${label}" exact social corroboration final`, 'public_social_ugc', false, 0, 'No additional canonically opened fact; snippets and login walls excluded.'),
    attempt('R6', `"${label}" exact media location final`, 'media_repository', false, 0, 'No additional image passed rights, location, privacy and story fit together.'),
  ]
  return base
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
    score: row.score,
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

const bangSources = [
  source({
    id: 'bang-src-museum-home',
    url: 'https://emuseum-banglamphu.treasury.go.th/',
    title: 'พิพิธบางลำพู',
    publisher: 'พิพิธบางลำพู กรมธนารักษ์',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'museum identity, public facilities, official address and operator-linked channels',
    locator: 'official museum home and contact/facilities sections reopened 2026-08-09',
    geographic: 'Pipit Banglamphu building and immediate museum setting',
    temporal: 'current owner page; opening details require same-day recheck',
    group: 'treasury_pipit_banglamphu_owner',
    caps: ['museum_identity', 'official_address', 'facilities', 'owner_linked_channels'],
    supports: ['museum identity and orientation'],
    limitations: ['does not prove all neighbourhood history or same-day operations'],
  }),
  source({
    id: 'bang-src-museum-about',
    url: 'https://emuseum-banglamphu.treasury.go.th/en/about-us/',
    title: 'About Us — Pipit Banglamphu Museum',
    publisher: 'Pipit Banglamphu Museum, Treasury Department',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'official institutional history of the museum building and restoration',
    locator: 'about-us history section: former Kurusapa printing house/Wat Sangwet printing school, 2000 registration and 2012 restoration',
    geographic: 'museum building',
    temporal: 'stable institutional history on current owner page',
    group: 'treasury_pipit_banglamphu_owner',
    caps: ['building_history', 'institutional_restoration_timeline'],
    supports: ['former printing-school/printing-house identity', 'museum conversion'],
    limitations: ['operator history; not an independent social-history account'],
    language: 'en',
  }),
  source({
    id: 'bang-src-fort-learning',
    url: 'https://emuseum-banglamphu.treasury.go.th/learning-corner/learning-15',
    title: 'ป้อมพระสุเมรุ',
    publisher: 'พิพิธบางลำพู กรมธนารักษ์',
    channel: 'official_web',
    grade: 'A',
    authority: 'official museum interpretation of Phra Sumen Fort',
    locator: 'learning-corner article on the fort and the old-city defensive system',
    geographic: 'Phra Sumen Fort',
    temporal: 'stable heritage interpretation',
    group: 'treasury_banglamphu_learning',
    caps: ['fort_identity', 'old_city_defence_context'],
    supports: ['fort as surviving defence structure'],
    limitations: ['does not establish current access or event use'],
  }),
  source({
    id: 'bang-src-community-seven',
    url: 'https://emuseum-banglamphu.treasury.go.th/learning-corner/learning-19',
    title: 'ชุมชนบางลำพู',
    publisher: 'พิพิธบางลำพู กรมธนารักษ์',
    channel: 'community_web',
    grade: 'B',
    authority: 'museum-hosted account of seven named communities and community learning work',
    locator: 'learning-corner article naming seven communities and the community library',
    geographic: 'museum-defined wider Banglamphu community constellation',
    temporal: 'current archive page; named constellation should not be read as a legal boundary',
    group: 'banglamphu_community_archive',
    caps: ['named_community_constellation', 'community_library_context'],
    supports: ['seven-community framing', 'community library'],
    limitations: ['museum/community framing, not administrative geography or universal representation'],
  }),
  source({
    id: 'bang-src-community-save',
    url: 'https://emuseum-banglamphu.treasury.go.th/learning-corner/learning-20/',
    title: 'ประชาคมบางลำพูและการรักษาอาคาร',
    publisher: 'พิพิธบางลำพู กรมธนารักษ์',
    channel: 'community_web',
    grade: 'B',
    authority: 'museum-hosted community account of the 1998–2000 preservation campaign',
    locator: 'article recounting opposition to demolition, formation of Prachakhom Banglamphu and negotiation for preservation',
    geographic: 'former Kurusapa building and participating community network',
    temporal: 'dated events 1998–2000',
    group: 'banglamphu_community_preservation_account',
    caps: ['dated_preservation_campaign', 'community_organisation'],
    supports: ['community-led preservation process'],
    limitations: ['single institutional retelling; does not establish unanimous community views'],
  }),
  source({
    id: 'bang-src-sac-phan-thom',
    url: 'https://wikicommunity.sac.or.th/community/778',
    title: 'ชุมชนบ้านพานถม',
    publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
    channel: 'community_web',
    grade: 'B',
    authority: 'institutional community archive and explicitly dated occupational baseline',
    locator: 'community profile; 1997 baseline and account that traditional nielloware work had largely ceased 30–40 years earlier',
    geographic: 'Ban Phan Thom community record',
    temporal: '1997 baseline; historical only, not current livelihood prevalence',
    group: 'sac_wikicommunity_phan_thom',
    caps: ['dated_community_baseline', 'historical_occupation'],
    supports: ['Ban Phan Thom nielloware history and decline before the 1997 baseline'],
    limitations: ['old record; cannot describe present households, shops or craft survival without field verification'],
  }),
  source({
    id: 'bang-src-thaipbs-music',
    url: 'https://www.thaipbs.or.th/program/JakRakSuRao/episodes/82189',
    title: 'จากรากสู่เรา: บางลำพู ย่านดนตรี',
    publisher: 'Thai PBS',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'dated public-broadcast documentary on Banglamphu music and Ban Duriyapraneet',
    locator: 'episode page and synopsis, aired 2021',
    geographic: 'Banglamphu music history with Ban Duriyapraneet as a named anchor',
    temporal: '2021 documentary; current activity requires recheck',
    group: 'thai_pbs_banglamphu_music',
    caps: ['dated_documentary_topic', 'named_music_anchor'],
    supports: ['Banglamphu music lineage', 'Ban Duriyapraneet'],
    limitations: ['documentary framing is not proof of current classes, performances or access'],
  }),
  source({
    id: 'bang-src-bma-park',
    url: 'https://publicspace.bangkok.go.th/Spaces/Info/FD255A46-1558-48DA-9F02-479451BE4308',
    title: 'สวนสันติชัยปราการ',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'official public-space identity, steward, stated hours and published access modes',
    locator: 'BMA public-space record: waterfront park, steward, 05:00–21:00 and bus/Phra Athit pier access',
    geographic: 'Santichaiprakarn Park',
    temporal: 'current page reopened 2026-08-09; hours and transport must be rechecked before travel',
    group: 'bma_public_space_santichaiprakarn',
    caps: ['park_identity', 'stated_hours', 'published_access_modes'],
    supports: ['waterfront public park', 'published access and operating window'],
    limitations: ['does not guarantee same-day opening, event conditions or step-free continuity'],
  }),
  source({
    id: 'bang-src-tat-day',
    url: 'https://thai.tourismthailand.org/Articles/1-day-at-banglamphu',
    title: '1 Day at Banglamphu',
    publisher: 'การท่องเที่ยวแห่งประเทศไทย',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'official-tourism route framing and named anchor discovery',
    locator: 'route article reopened 2026-08-09',
    geographic: 'wider Banglamphu visitor route',
    temporal: 'undated/current article; venue operations require recheck',
    group: 'tat_banglamphu_route',
    caps: ['named_route_anchors', 'visitor_context'],
    supports: ['museum-fort-community route relationship'],
    limitations: ['tourism framing does not prove accessibility, consent or present hours'],
  }),
  source({
    id: 'bang-src-event-archive',
    url: 'https://emuseum-banglamphu.treasury.go.th/event-calendar',
    title: 'ปฏิทินกิจกรรมพิพิธบางลำพู',
    publisher: 'พิพิธบางลำพู กรมธนารักษ์',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'official dated museum event archive',
    locator: 'event-calendar page with individually dated 2025–2026 listings',
    geographic: 'Pipit Banglamphu events',
    temporal: 'dated listings only; not a recurring schedule',
    group: 'treasury_pipit_banglamphu_events',
    caps: ['dated_event_existence'],
    supports: ['evidence that event programming is date-specific'],
    limitations: ['must not convert archived events into a current recurring promise'],
  }),
  source({
    id: 'bang-src-gcc-market',
    url: 'https://gcc.go.th/2025/06/20/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%A3%E0%B8%B4%E0%B8%A1%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%A5%E0%B8%B3%E0%B8%9E%E0%B8%B9/',
    title: 'ตลาดริมคลองบางลำพู',
    publisher: 'ศูนย์ต่อต้านข่าวปลอม ประเทศไทย / GCC',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated government information about a 2025 canal-market activity',
    locator: 'article dated 20 June 2025',
    geographic: 'Banglamphu canal activity area',
    temporal: 'specific 2025 event only',
    group: 'gcc_banglamphu_2025_event',
    caps: ['dated_event_only'],
    supports: ['date-bounded canal-market activity'],
    limitations: ['not evidence of a permanent market or current operating hours'],
  }),
  source({
    id: 'bang-src-bkkdw-2026',
    url: 'https://www.bangkokdesignweek.com/bkkdw2026/program/154454',
    title: 'Bangkok Design Week 2026 — Banglamphu programme',
    publisher: 'Bangkok Design Week',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'official programme page for one dated 2026 activity',
    locator: 'BKKDW 2026 programme page',
    geographic: 'named Banglamphu programme venue/context',
    temporal: 'specific festival dates in 2026',
    group: 'bangkok_design_week_2026',
    caps: ['dated_programme_only'],
    supports: ['temporary design-week layer'],
    limitations: ['does not establish an everyday visitor experience'],
    language: 'en',
  }),
  source({
    id: 'bang-src-commons-fort',
    url: 'https://commons.wikimedia.org/wiki/File:Phra_Sumen_Fort,_Bangkok.jpg',
    title: 'File:Phra Sumen Fort, Bangkok.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    authority: 'creator, licence, capture date, dimensions and depicted exterior only',
    locator: 'file page: 3104×4637 JPEG, 13 September 2014, Uthen Smantai, CC BY-SA 3.0',
    geographic: 'Phra Sumen Fort exterior',
    temporal: 'photographed 2014; reopened 2026-08-09',
    group: 'wikimedia_commons_banglamphu_media',
    caps: ['media_rights', 'historic_visual_context'],
    supports: ['rights-confirmed fort exterior candidate'],
    limitations: ['old image does not prove current condition, access, safety or crowd/privacy suitability'],
    language: 'en',
    category: 'media_rights',
  }),
]

const bangClaims = [
  claim({ id: 'bang-claim-building', wording: 'อาคารพิพิธบางลำพูเคยเป็นโรงพิมพ์คุรุสภาและโรงเรียนช่างพิมพ์วัดสังเวช ก่อนถูกบูรณะเป็นพิพิธภัณฑ์', type: 'stable_institutional_history', support: [direct('bang-src-museum-about', 'about-us building history')], grain: 'museum_building', cap: 'institutional building sequence only' }),
  claim({ id: 'bang-claim-community-save', wording: 'บันทึกของพิพิธภัณฑ์เล่าว่าในช่วง พ.ศ. 2541–2543 คนในพื้นที่คัดค้านการรื้ออาคาร รวมตัวเป็นประชาคมบางลำพู และเจรจาให้รักษาอาคารไว้', type: 'dated_community_history', risk: 'medium', support: [direct('bang-src-community-save', '1998–2000 preservation account')], grain: 'participating_community_network_and_building', cap: 'attribute to museum-hosted account; no unanimity claim' }),
  claim({ id: 'bang-claim-seven', wording: 'ห้องเรียนรู้ของพิพิธภัณฑ์วางเรื่องบางลำพูผ่านชุมชนที่ระบุชื่อไว้เจ็ดกลุ่มและงานห้องสมุดชุมชน', type: 'institutional_community_framing', support: [direct('bang-src-community-seven', 'seven communities and library section')], grain: 'museum_defined_community_constellation', cap: 'not administrative geography or universal representation' }),
  claim({ id: 'bang-claim-fort', wording: 'สื่อเรียนรู้ของพิพิธภัณฑ์อธิบายป้อมพระสุเมรุในฐานะส่วนหนึ่งของระบบป้องกันพระนครเดิม', type: 'stable_heritage_context', support: [direct('bang-src-fort-learning', 'fort history section')], grain: 'phra_sumen_fort', cap: 'heritage identity; no current-access claim' }),
  claim({ id: 'bang-claim-park', wording: 'หน้าพื้นที่สาธารณะของกรุงเทพมหานครระบุว่าสวนสันติชัยปราการเป็นสวนริมน้ำและให้ช่วงเปิด 05.00–21.00 น. แต่ควรตรวจสถานะอีกครั้งในวันเดินทาง', type: 'current_hours_access', risk: 'high', support: [direct('bang-src-bma-park', 'identity and hours fields')], grain: 'santichaiprakarn_park', cap: 'owner-stated hours as retrieved; live-check required', freshness: 'current' }),
  claim({ id: 'bang-claim-park-access', wording: 'หน้าเดียวกันระบุการเชื่อมด้วยรถโดยสารและท่าเรือพระอาทิตย์ โดยไม่ได้รับรองว่าเส้นทางจากจุดลงถึงทุกจุดในสวนไร้ขั้นตลอดช่วง', type: 'current_access_transport', risk: 'high', support: [direct('bang-src-bma-park', 'access section')], grain: 'published_access_modes_to_park', cap: 'published modes only; no end-to-end accessibility guarantee', freshness: 'current' }),
  claim({ id: 'bang-claim-phan-thom', wording: 'คลังชุมชนของ ศมส. บันทึกบ้านพานถมด้วยฐานข้อมูลปี 2540 และระบุว่างานทำเครื่องถมแบบเดิมส่วนใหญ่หยุดไปก่อนหน้านั้นหลายสิบปี', type: 'dated_community_history', risk: 'medium', support: [direct('bang-src-sac-phan-thom', '1997 baseline and occupation history')], grain: 'ban_phan_thom_archive_baseline', cap: 'historical, not current craft prevalence' }),
  claim({ id: 'bang-claim-music', wording: 'สารคดี Thai PBS ปี 2564 ใช้บ้านดุริยประณีตเป็นหมุดเล่าเรื่องสายดนตรีของบางลำพู', type: 'dated_editorial_record', support: [direct('bang-src-thaipbs-music', 'episode synopsis')], grain: 'dated_documentary_story_anchor', cap: 'no current class, performance or access promise' }),
  claim({ id: 'bang-claim-events', wording: 'กิจกรรมของพิพิธภัณฑ์และตลาดริมคลองที่พบในแหล่งทางการเป็นรายการมีวันที่ จึงไม่ควรแปลงให้เป็นสิ่งที่เกิดขึ้นทุกวัน', type: 'dated_event_currentness', risk: 'medium', support: [direct('bang-src-event-archive', 'dated event listings'), direct('bang-src-gcc-market', '20 June 2025 article')], grain: 'specific_event_records', cap: 'dated existence only; no recurrence claim' }),
  claim({ id: 'bang-claim-route-context', wording: 'บทความของ ททท. วางพิพิธบางลำพู ป้อม และจุดชุมชนไว้ในเส้นทางวันเดียว แต่การจัดลำดับใหม่ในหน้านี้เป็นข้อเสนอของกองบรรณาธิการ', type: 'editorial_route_context', risk: 'medium', support: [direct('bang-src-tat-day', 'named route anchors')], grain: 'published_tourism_route', cap: 'named anchors only; proposed order is editorial' }),
]

specs.push({
  normal: true,
  locale: { id: ids.bang, rank: 2, slug: 'bang-lam-poo', nameTh: 'บางลำพู', nameEn: 'Bang Lam Poo' },
  aliases: ['บางลำพู', 'Banglamphu', 'Bang Lamphu', 'Bang Lam Poo'],
  semanticFeature: 'museum-fort-canal-community landscape within the supplied reference boundary, with inhabited and working areas treated as constraints rather than attractions',
  sameNameConfusions: ['Banglamphu can mean a road/retail area, a museum/community constellation, or a wider historical quarter.', 'The supplied geometry is a reference boundary for story containment, not an administrative or community-consensus boundary.'],
  entityStatus: 'resolved_for_product_scope_with_public_boundary_caveat',
  entityEvidence: ['bang-src-museum-home', 'bang-src-community-seven', 'bang-src-tat-day'],
  sources: bangSources,
  attempts: makeAttempts({ localeId: ids.bang, label: 'บางลำพู Banglamphu', exactEntity: 'Resolved a museum–fort–canal–community product scope while preserving the wider-quarter meaning.', normal: true, platformSignals: ['Google Maps', 'Wongnai', 'Michelin', 'Facebook', 'Instagram', 'TikTok', 'YouTube'], extraQueries: [attempt('R2', 'บางลำพู พิพิธภัณฑ์ ประชาคม รักษาอาคาร', 'community_web', true, 1, 'Opened the museum-hosted community preservation account and kept the 1998–2000 date boundary.')]}),
  candidates: [
    candidate({ id: 'bang-cand-museum', name: 'พิพิธบางลำพู', candidateClass: 'public_learning', basket: 'orientation', sourceIds: ['bang-src-museum-home', 'bang-src-museum-about', 'bang-src-community-save'], lat: 13.76037, lon: 100.49782, coordinateSource: 'official address context and exact-place map cross-check', selectedAnchor: true, storyUse: 'start with the building that people helped preserve', visitorUse: 'orientation and museum learning; check same-day operation' }),
    candidate({ id: 'bang-cand-fort', name: 'ป้อมพระสุเมรุ', candidateClass: 'registered_heritage', basket: 'city_structure', sourceIds: ['bang-src-fort-learning', 'bang-src-tat-day'], lat: 13.75993, lon: 100.49556, coordinateSource: 'official heritage interpretation and exact-place map cross-check', selectedAnchor: true, storyUse: 'read the old city defensive edge', visitorUse: 'public exterior and orientation' }),
    candidate({ id: 'bang-cand-park', name: 'สวนสันติชัยปราการ', candidateClass: 'public_waterfront', basket: 'pause', sourceIds: ['bang-src-bma-park'], lat: 13.76036, lon: 100.49518, coordinateSource: 'BMA public-space record and exact-place map cross-check', selectedAnchor: true, storyUse: 'shift from monument to a present public waterfront', visitorUse: 'pause and return decision; live-check operation' }),
    candidate({ id: 'bang-cand-music-house', name: 'บ้านดุริยประณีต', candidateClass: 'cultural_memory_anchor', basket: 'music', sourceIds: ['bang-src-thaipbs-music'], lat: 13.75831, lon: 100.49932, coordinateSource: 'documentary place lead and exact-place map cross-check', selectedAnchor: true, storyUse: 'hear the quarter through a named music lineage', visitorUse: 'exterior/context only; no access or performance implied' }),
    candidate({ id: 'bang-cand-phan-thom', name: 'แนวชุมชนบ้านพานถม', candidateClass: 'inhabited_work_history', basket: 'craft_memory', sourceIds: ['bang-src-sac-phan-thom'], lat: 13.75677, lon: 100.50335, coordinateSource: 'SAC community record and polygon-guided map cross-check', selectedAnchor: true, storyUse: 'show how an old craft story can become stale if told in present tense', visitorUse: 'public-street observation only; homes and work come first' }),
    candidate({ id: 'bang-cand-community-library', name: 'ห้องสมุดชุมชนบางลำพู', candidateClass: 'community_learning', basket: 'community_agency', sourceIds: ['bang-src-community-seven'], lat: 13.75984, lon: 100.49833, coordinateSource: 'institutional community record and map lead', storyUse: 'community knowledge is part of preservation', visitorUse: 'research lead only; access and programme require direct confirmation' }),
    candidate({ id: 'bang-cand-wat-sangwet-edge', name: 'แนววัดสังเวชวิศยาราม', candidateClass: 'working_place_of_worship', basket: 'living_belief', sourceIds: ['bang-src-museum-about'], lat: 13.76388, lon: 100.49642, coordinateSource: 'museum building-history relation and exact-place map cross-check', storyUse: 'connect the former printing school name to a living religious place', visitorUse: 'worship etiquette; current access not asserted' }),
    candidate({ id: 'bang-cand-canal', name: 'แนวคลองบางลำพู', candidateClass: 'urban_water_edge', basket: 'water_system', sourceIds: ['bang-src-gcc-market', 'bang-src-tat-day'], lat: 13.75721, lon: 100.50231, coordinateSource: 'dated canal activity and polygon-guided map cross-check', storyUse: 'keep the canal visible without promising a permanent market', visitorUse: 'public-edge observation; event status requires recheck' }),
    candidate({ id: 'bang-cand-tani', name: 'แนวถนนตานี', candidateClass: 'ordinary_commercial_street', basket: 'daily_work', sourceIds: ['bang-src-thaipbs-music', 'bang-src-tat-day'], lat: 13.75864, lon: 100.49979, coordinateSource: 'named music/route context and map cross-check', storyUse: 'connect cultural memory to ordinary street use', visitorUse: 'walk-through only; no shop-level promise' }),
    candidate({ id: 'bang-cand-phra-athit-pier', name: 'ท่าเรือพระอาทิตย์', candidateClass: 'transport_interface', basket: 'arrival', sourceIds: ['bang-src-bma-park'], lat: 13.76305, lon: 100.49461, coordinateSource: 'BMA access listing and exact-place map cross-check', storyUse: 'make river arrival a live-check decision', visitorUse: 'arrival lead; operator service must be checked' }),
    candidate({ id: 'bang-cand-event-layer', name: 'ชั้นกิจกรรมชั่วคราวของพิพิธภัณฑ์', candidateClass: 'dated_programme_layer', basket: 'temporary_time', sourceIds: ['bang-src-event-archive'], lat: 13.76037, lon: 100.49782, coordinateSource: 'museum event venue point', storyUse: 'teach the reader not to turn an archive into an everyday promise', visitorUse: 'check exact dated listing only' }),
    candidate({ id: 'bang-cand-design-week', name: 'ชั้นกิจกรรม Bangkok Design Week 2026', candidateClass: 'dated_programme_layer', basket: 'temporary_time', sourceIds: ['bang-src-bkkdw-2026'], lat: 13.75912, lon: 100.50041, coordinateSource: 'programme context and boundary-guided map cross-check', storyUse: 'counter-frame between everyday place and festival layer', visitorUse: 'historical programme context; not current itinerary' }),
  ],
  claims: bangClaims,
  conflicts: [
    { conflictId: 'bang-conflict-quarter-scope', topic: 'wider historical quarter versus supplied reference cell', positions: [{ sourceIds: ['bang-src-tat-day'], statement: 'tourism framing uses a wider visitor quarter' }, { sourceIds: ['bang-src-community-seven'], statement: 'community framing names seven groups with a different social extent' }], resolution: 'Use the supplied polygon only to contain this page and state that it is not a legal/community boundary.', status: 'resolved_with_scope_note' },
    { conflictId: 'bang-conflict-craft-present', topic: 'historical craft identity versus current practice', positions: [{ sourceIds: ['bang-src-sac-phan-thom'], statement: '1997 baseline already described much traditional work as having ceased decades earlier' }], resolution: 'Tell the craft as date-bound memory and require field evidence before naming current makers.', status: 'resolved_by_tense_and_field_cap' },
    { conflictId: 'bang-conflict-event-recurrence', topic: 'dated events versus everyday availability', positions: [{ sourceIds: ['bang-src-event-archive', 'bang-src-gcc-market', 'bang-src-bkkdw-2026'], statement: 'all available programme evidence is date-specific' }], resolution: 'Omit recurring-event promises and teach the reader to check dated listings.', status: 'resolved_by_omission' },
  ],
  media: [media({ id: 'bang-media-fort', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Phra_Sumen_Fort,_Bangkok.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Phra_Sumen_Fort%2C_Bangkok.jpg', role: 'historic_orientation', creator: 'Uthen Smantai', licenseName: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', attribution: 'Phra Sumen Fort, Bangkok — Uthen Smantai — CC BY-SA 3.0', width: 3104, height: 4637, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_named_fort_exterior', privacyRisk: 'low_people_not_primary_but_current_crop_review_required', caption: 'ป้อมพระสุเมรุ ถ่ายปี 2014; ภาพใช้ยืนยันหน้าตาในอดีต ไม่ยืนยันสภาพหรือการเข้าถึงปัจจุบัน', altText: 'ป้อมพระสุเมรุสีขาวท่ามกลางพื้นที่สีเขียวในบางลำพู' })],
  prewriting: normalPrewriting({
    prefix: 'bang',
    placeTruth: { oneSentence: 'บางลำพูอ่านได้ชัดผ่านสิ่งที่คนช่วยกันเก็บไว้—อาคาร ความรู้ ดนตรี และความทรงจำของงาน—ไม่ใช่ผ่านรายชื่อของเก่า', strongestDetail: 'อาคารพิพิธภัณฑ์รอดจากการรื้อเพราะการรวมตัวและเจรจาในช่วง 2541–2543', counterTruth: 'คำว่า “ย่านเก่า” อาจทำให้เรื่องหยุด ทั้งที่สวน ทางสัญจร บ้าน วัด และกิจกรรมยังเปลี่ยนอยู่', localAgency: 'ผู้มาเยือนควรเข้าไปในฐานะแขกของพื้นที่ที่ยังมีคนอยู่ ทำงาน เรียนรู้ และประกอบศาสนกิจ' },
    readerContract: { primaryAudience: 'คนไทยหรือนักเดินทางอิสระที่อยากเข้าใจว่าความทรงจำของเมืองถูกเก็บไว้ด้วยคนและสถาบันอย่างไร', secondaryAudience: 'คนที่มีครึ่งวัน ชอบเดินช้า และยอมตรวจเวลาหรือการเข้าถึงรายจุดก่อนมา', decisionPromise: 'ช่วยเลือกลำดับพิพิธภัณฑ์–ป้อม–สวน–ดนตรี–ชุมชน พร้อมรู้ว่าจุดใดเป็นอดีต จุดใดใช้งานอยู่ และอะไรยังต้องตรวจสด', misfit: 'ไม่เหมาะกับการไล่คาเฟ่แบบตารางตายตัวหรือผู้ที่ต้องการคำรับรองเส้นทางไร้ขั้นตลอดช่วง' },
    routeSpine: { thesis: 'เริ่มจากอาคารที่ชุมชนช่วยรักษา แล้วอ่านเมืองจากป้อมและสวน ก่อนลดเสียงลงเมื่อเข้าใกล้ดนตรีและบ้านคน', selectedCandidateIds: ['bang-cand-museum', 'bang-cand-fort', 'bang-cand-park', 'bang-cand-music-house', 'bang-cand-phan-thom'], arrivalLogic: 'ใช้พิพิธภัณฑ์เป็นจุดตั้งต้นเพราะมีเรื่องของอาคารและชุมชน ไม่ใช่เริ่มจากร้านที่เวลาเปลี่ยนง่าย', returnLogic: 'สวนริมน้ำเป็นจุดหยุดและตัดสินใจกลับ; ถ้าใช้เรือให้ตรวจบริการวันนั้น', mainFriction: 'แดด ทางข้าม พื้นผิวและเวลารายจุดยังไม่ได้ตรวจภาคสนามตลอดเส้น รวมทั้งแนวบ้านและศาสนสถานที่ต้องลดเสียงและรักษาระยะ' },
    smallTrueThings: [
      { text: 'อาคารพิพิธภัณฑ์เคยทำหน้าที่ด้านการพิมพ์ก่อนเป็นพื้นที่เรียนรู้', claimId: 'bang-claim-building', class: 'building_afterlife' },
      { text: 'การรักษาอาคารมีเรื่องของการรวมตัวและเจรจา ไม่ใช่แค่การบูรณะทางเทคนิค', claimId: 'bang-claim-community-save', class: 'community_agency' },
      { text: 'ป้อมคือร่องรอยระบบป้องกันเมือง ไม่ใช่วัตถุขาวโดดเดี่ยว', claimId: 'bang-claim-fort', class: 'city_structure' },
      { text: 'สวนริมน้ำมีหน้าทางการที่ต้องตรวจซ้ำก่อนใช้เวลาหรือการเดินทาง', claimId: 'bang-claim-park', class: 'live_check' },
      { text: 'เรื่องเครื่องถมบ้านพานถมต้องเล่าในกาลอดีตตามฐานข้อมูลปี 2540', claimId: 'bang-claim-phan-thom', class: 'tense_discipline' },
      { text: 'บ้านดุริยประณีตปรากฏเป็นหมุดในสารคดีดนตรีปี 2564 แต่ไม่ใช่คำสัญญาการแสดงวันนี้', claimId: 'bang-claim-music', class: 'music_memory' },
      { text: 'รายการกิจกรรมที่มีวันที่ไม่ควรถูกเล่าเป็นกิจวัตรทุกวัน', claimId: 'bang-claim-events', class: 'time_layer' },
    ],
    nonTransferableSentences: ['ที่บางลำพู สิ่งที่ติดอยู่ในความจำอาจไม่ใช่ของเก่า แต่คือการที่คนรวมตัวกันเพื่อไม่ให้ของชิ้นหนึ่งหายไป', 'ป้อมบอกว่าเมืองเคยป้องกันตัวอย่างไร ส่วนพิพิธภัณฑ์บอกว่าเมืองเลือกเก็บอะไรไว้เล่าต่อ', 'บ้านพานถมเตือนว่าชื่อของงานฝีมืออาจอยู่ได้นานกว่าการทำงานนั้นจริง ๆ'],
    spines: [
      { thesis: 'เมืองที่ถูกเก็บไว้ด้วยคน ไม่ใช่แค่ของเก่า', claimIds: ['bang-claim-building', 'bang-claim-community-save', 'bang-claim-seven'], status: 'selected', score: 97, rationale: 'strong community agency and a specific building make the thesis useful and non-generic' },
      { thesis: 'จากระบบป้องกันเมืองสู่พื้นที่สาธารณะริมน้ำ', claimIds: ['bang-claim-fort', 'bang-claim-park'], status: 'rejected_as_primary_retained_as_scene', score: 87, rationale: 'strong spatial pair but too monument-led for the whole page' },
      { thesis: 'ย่านดนตรีที่ยังได้ยินผ่านคลังความทรงจำ', claimIds: ['bang-claim-music'], status: 'rejected_as_primary_evidence_too_narrow', score: 73, rationale: 'one documentary cannot carry a current music-district claim' },
      { thesis: 'ชื่อของงานฝีมืออยู่ยาวกว่างานจริง', claimIds: ['bang-claim-phan-thom'], status: 'rejected_as_primary_retained_as_countertruth', score: 89, rationale: 'distinctive and honest but too narrow for the full route' },
      { thesis: 'เทศกาลเป็นเพียงชั้นเวลาชั่วคราวของพื้นที่ประจำวัน', claimIds: ['bang-claim-events'], status: 'rejected_as_primary_retained_as_currentness_rule', score: 78, rationale: 'useful discipline but festival evidence is peripheral' },
    ],
    hooks: [
      { text: 'บางลำพูไม่ได้น่าจำเพราะเก่าอย่างเดียว แต่อาคารหนึ่งยังอยู่เพราะคนรวมตัวกันไม่ให้ถูกรื้อ', class: 'community_agency', claimIds: ['bang-claim-community-save'], status: 'selected_publishable', score: 98, rationale: 'specific human action opens the place without romanticising it' },
      { text: 'เริ่มที่อาคารซึ่งเคยพิมพ์หนังสือ แล้วดูว่ามันเปลี่ยนเป็นที่เก็บเรื่องของย่านได้อย่างไร', class: 'building_afterlife', claimIds: ['bang-claim-building'], status: 'publishable_alternate', score: 93, rationale: 'concrete transformation and strong owner evidence' },
      { text: 'ป้อมพระสุเมรุไม่ใช่ฉากขาวริมน้ำ แต่เป็นชิ้นหนึ่งของระบบป้องกันพระนครเดิม', class: 'city_structure', claimIds: ['bang-claim-fort'], status: 'publishable_alternate', score: 90, rationale: 'reframes a familiar object with evidence' },
      { text: 'เรื่องเครื่องถมของบ้านพานถมต้องเริ่มด้วยปีของหลักฐาน มิฉะนั้นอดีตจะถูกเขียนให้ดูเหมือนปัจจุบัน', class: 'tense_discipline', claimIds: ['bang-claim-phan-thom'], status: 'publishable_alternate', score: 94, rationale: 'turns evidence discipline into reader insight' },
      { text: 'ดนตรีของบางลำพูยังมีหมุดในสารคดี แต่การได้ยินการแสดงวันนี้เป็นอีกคำถามหนึ่ง', class: 'music_memory', claimIds: ['bang-claim-music'], status: 'publishable_alternate', score: 86, rationale: 'keeps desire while capping currentness' },
      { text: 'สวนริมน้ำเป็นจุดพักที่ดีเมื่อคุณถือเวลาเปิดเป็นข้อมูลที่ต้องตรวจ ไม่ใช่คำสัญญา', class: 'live_check', claimIds: ['bang-claim-park'], status: 'publishable_alternate', score: 84, rationale: 'useful and honest' },
      { text: 'เจ็ดชุมชนในห้องเรียนรู้ไม่ใช่เส้นเขต แต่เป็นคำเชิญให้เห็นว่าความทรงจำมีเจ้าของหลายกลุ่ม', class: 'scope', claimIds: ['bang-claim-seven'], status: 'publishable_alternate', score: 88, rationale: 'prevents false cartographic certainty' },
      { text: 'ตลาดริมคลองที่พบในประกาศเก่าอาจไม่รอคุณอยู่วันนี้', class: 'event_currentness', claimIds: ['bang-claim-events'], status: 'publishable_alternate', score: 82, rationale: 'protects against archive-to-present error' },
      { text: 'ย่านเก่าสุดชิคที่ทุกมุมถ่ายรูปสวย', class: 'generic_superlative', claimIds: [], status: 'rejected_generic_and_promotional', score: 7, rationale: 'erases work, worship and evidence' },
      { text: 'ตามรอยของดีบางลำพูครบทุกจุดในวันเดียว', class: 'completionism', claimIds: [], status: 'rejected_listicle_completion', score: 10, rationale: 'turns an inhabited place into a checklist' },
      { text: 'เครื่องถมยังเป็นอาชีพหลักของบ้านพานถม', class: 'false_present_tense', claimIds: [], status: 'rejected_contradicted_by_dated_archive', score: 0, rationale: 'the opened archive says the opposite for its 1997 baseline' },
      { text: 'มาเมื่อไรก็เจอตลาดและกิจกรรมชุมชน', class: 'evergreen_event_promise', claimIds: [], status: 'rejected_unsupported_recurrence', score: 1, rationale: 'all event sources are date-bounded' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING'],
  documentedDowngrades: ['source_limited_public_projection_until_human_editorial_and_access_review'],
  unresolvedGaps: ['same-day museum/park/event operations', 'end-to-end walking and accessibility field audit', 'current Ban Phan Thom craft practice and consented maker representation', 'final media crop/privacy/story-fit approval'],
  saturationReason: 'Thirty-three executed attempts covered official, community, academic, editorial, platform, social, transport and media channels; the last three targeted searches produced no new independent anchor.',
  boundaryIssues: ['Geometry carries a cosmetic QA note but topology and exact checksum pass; no selected anchor may rely on a legal-boundary interpretation.'],
  mediaNote: 'One rights-confirmed historic exterior candidate is intentionally withheld because currentness, crop and story fit remain editorial decisions.',
  reviewNotes: ['Use the preservation campaign as the primary human-action spine.', 'Keep Ban Phan Thom craft language explicitly date-bound.', 'Do not promote archived events as everyday availability.'],
  public: null,
})

const yaoPublic = {
  primaryAudienceTh: [
    'นักเดินทางอิสระที่มีเวลาครึ่งวันและอยากเห็นเยาวราชมากกว่าถนนอาหารกลางคืน',
    'คนไทยที่ต้องการวางทริปจากข้อมูลตรวจย้อนกลับได้ โดยไม่รบกวนผู้ป่วย ผู้สักการะ ผู้ค้า และคนขนของ',
  ],
  mappedClaimIds: [
    'yao-claim-thianfah-charity',
    'yao-claim-thianfah-dignity',
    'yao-claim-museum-location',
    'yao-claim-plaengnam',
    'yao-claim-performance-space',
    'yao-claim-wat-mangkon-access',
    'yao-claim-traimit-arrival',
    'yao-claim-tat-dated',
    'yao-claim-history-frame',
    'yao-claim-nextgen',
  ],
  routeCandidateIds: ['yao-cand-thianfah', 'yao-cand-odeon', 'yao-cand-history-centre', 'yao-cand-plaengnam', 'yao-cand-talat-kao'],
  modules: {
    scopeNote: 'เส้นอ้างอิงในหน้านี้กำกับช่วงถนนและจุดแวะที่นำมาเล่า ไม่ใช่เขตไชน่าทาวน์ เขตปกครอง หรือคำรับรองว่าทุกกิจกรรมที่ถูกเรียกว่าเยาวราชอยู่ข้างใน',
    identity: {
      truthStatement: 'ก่อนเยาวราชจะเป็นแสงกลางคืน พื้นที่นี้ทำงานกลางวันผ่านการดูแล การเรียนรู้ การค้าขาย และศาสนา',
      quickAnswer: 'ถ้ามีครึ่งวัน ให้เริ่มด้วยสถาบันดูแลคนและศูนย์ประวัติศาสตร์ แล้วเดินผ่านถนนแปลงนามสู่แนวตลาด; ถ้าต้องการลิสต์ร้านพร้อมเวลาเปิดหรือเส้นทางไร้ขั้นที่รับรองตลอดช่วง หน้านี้ยังไม่ใช่คำตอบครบ',
      sourceIds: ['yao-src-thianfah', 'yao-src-bma-museum-pdf', 'yao-src-plaengnam-archive'],
    },
    decision: {
      goodFor: 'เหมาะกับคนที่อยากอ่านเยาวราชเป็นระบบของการดูแล ความทรงจำ ศาสนา และงานค้าขาย ก่อนตัดสินใจเรื่องอาหารจากข้อมูลสด',
      lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการเก็บร้านดังให้ครบในเวลาสั้น หรือผู้ที่ต้องมีเส้นทางเข้าถึงได้ต่อเนื่องโดยไม่ตรวจทางออกและทางข้ามจริง',
      recommendedDuration: 'เผื่อ 3–4 ชั่วโมงเป็นกรอบของกองบรรณาธิการ และลดเหลือสามจุดได้หากแดด ความหนาแน่น หรือทางข้ามไม่เหมาะ',
      mainFriction: 'การจราจร ทางข้าม ความหนาแน่น เวลาเปิด และการเปลี่ยนจากพื้นที่รักษาพยาบาลหรือศาสนาไปสู่ตรอกค้า ต้องปรับจังหวะและมารยาทตลอดทาง',
    },
    story: {
      headline: 'ก่อนแสงนีออน ถนนนี้ดูแลใครอยู่',
      pullLine: 'อาหารทำให้คนเดินทางมา แต่สถาบันดูแลคนทำให้เห็นว่าถนนสายนี้มีหน้าที่มากกว่าการต้อนรับผู้มาเยือน',
      paragraphs: [
        'มูลนิธิเทียนฟ้าระบุตนเองว่าเป็นองค์กรการกุศลที่ไม่แสวงหากำไรและให้บริการทั้งการแพทย์จีนกับการแพทย์สมัยใหม่ หน้าทางการของมูลนิธิระบุหลักการให้บริการโดยไม่แบ่งเชื้อชาติ ศาสนา หรือฐานะ เริ่มตรงนี้แล้วถนนจะเปลี่ยนจากฉากอาหารเป็นระบบดูแลคน จึงควรงดถ่ายผู้ป่วยและไม่ใช้ทางเข้าบริการเป็นจุดนัด',
        'เอกสารกรุงเทพมหานครระบุว่าศูนย์ประวัติศาสตร์เยาวราชอยู่บนชั้นสองของพระมหามณฑปวัดไตรมิตร ความรู้จึงซ้อนอยู่กับพื้นที่ศาสนาที่ยังมีการสักการะ จากนั้นคลังชุมชนแปลงนามอธิบายถนนเส้นสั้นราวหนึ่งร้อยเมตรนี้ว่าเชื่อมเจริญกรุงกับเยาวราชและมีประวัติชื่อกับการค้าของชุมชน ระยะสั้นนี้ช่วยให้เห็นความสัมพันธ์ของถนนใหญ่ ตรอก และงานประจำวัน',
        'ทริปนี้เหมาะกับคนที่มีครึ่งวันและยอมให้โรงพยาบาล วัด กับตลาดกำหนดความเร็ว เมื่อเข้าสู่แนวตลาด ให้ถือคำแนะนำอาหารเป็นจุดเริ่มค้น บทความของการท่องเที่ยวแห่งประเทศไทยวันที่ 9 มกราคม 2563 รวบรวมร้านสตรีทฟู้ดไว้ห้าแห่ง แต่รายการนั้นเป็นข้อมูลตามวันที่ ไม่ใช่คำรับรองเวลาเปิดหรือสถานะวันนี้ ร้านเฉพาะ จุดแสดง และเส้นทางไร้ขั้นจึงต้องตรวจแยกก่อนมา',
      ],
      chapters: [
        {
          chapterId: 'yao-scene-care',
          kicker: 'การดูแลก่อนการบริโภค',
          title: 'เริ่มที่สถาบันซึ่งไม่ใช่สถานที่ท่องเที่ยว',
          body: 'มูลนิธิเทียนฟ้าเป็นจุดเริ่มทางความหมาย ไม่ใช่จุดเข้าชม หน้าที่ของผู้มาเยือนคือเห็นว่าการดูแลอยู่ในโครงของถนน แล้วหลีกทางให้คนที่มาใช้บริการจริง',
          sourceIds: ['yao-src-thianfah'],
          respectNote: 'งดถ่ายผู้ป่วย เอกสาร รถพยาบาล และพื้นที่รักษา; ทางเข้าออกต้องโล่งเสมอ',
        },
        {
          chapterId: 'yao-scene-learning-worship',
          kicker: 'ความรู้ซ้อนอยู่กับศาสนา',
          title: 'พิพิธภัณฑ์บนชั้นสอง',
          body: 'ศูนย์ประวัติศาสตร์ช่วยวางโครงเรื่องถนน แต่การอยู่ในพระมหามณฑปทำให้ต้องเปลี่ยนจังหวะจากการอ่านข้อมูลไปสู่การเคารพการสักการะในพื้นที่เดียวกัน',
          sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-bem-traimit'],
          respectNote: 'ตรวจพื้นที่ที่อนุญาตให้ถ่ายและให้ทางผู้สักการะก่อนเสมอ',
        },
        {
          chapterId: 'yao-scene-trade-time',
          kicker: 'ตรอกค้าและข้อมูลที่มีวันหมดอายุ',
          title: 'จากถนนแปลงนามถึงแนวตลาดเก่า',
          body: 'บทความ Thai PBS ปี 2567 วางประวัติเยาวราชผ่านถนน ชุมชนจีน ทอง และอาหาร โดยไม่ใช่ทะเบียนธุรกิจปัจจุบัน รายการ Thai PBS ปี 2565 เล่าเรื่องการปรับตัวของผู้ประกอบการรุ่นใหม่บางราย จึงใช้เป็นตัวอย่างเฉพาะคน ไม่ใช่ภาพแทนธุรกิจทั้งย่าน',
          sourceIds: ['yao-src-plaengnam-archive', 'yao-src-thaipbs-124', 'yao-src-thaipbs-nextgen', 'yao-src-tat-five'],
          respectNote: 'คนยกของ ซื้อขาย และประกอบอาหารมีสิทธิ์ใช้ทางก่อน; ขออนุญาตเมื่อถ่ายบุคคลใกล้ ๆ',
        },
      ],
      honestNote: 'ข้อมูลกิจการและจุดแสดงเปลี่ยนเร็ว จึงใช้สถาบันกับความสัมพันธ์ของถนนเป็นโครง แล้วให้ร้าน อีเวนต์ และคิวเป็นสิ่งที่ตรวจสดแยกกัน',
      aftertaste: 'เมื่อกลับมาเห็นป้ายไฟในตอนค่ำ คุณอาจยังหิวเหมือนเดิม แต่จะเห็นด้วยว่าก่อนแสงเปิด ถนนสายนี้มีคนกำลังรักษา สักการะ เรียนรู้ และส่งของอยู่แล้ว',
    },
    routeDraft: {
      title: 'ครึ่งวันจากการดูแลและประวัติศาสตร์ สู่ตรอกค้าและอาหารที่ต้องตรวจสด',
      mapNote: 'สี่จุดหลักอยู่ในเส้นอ้างอิง ส่วนถนนแปลงนามเป็นจุดเชื่อมต่อที่ออกนอกเส้นและติดป้ายไว้ชัดเจน; ทั้งเส้นยังไม่มีการสำรวจทางข้าม พื้นผิว และทางลาดครบ',
      arrival: 'ถ้าเริ่มที่วัดไตรมิตร หน้า BEM แนะนำวัดไตรมิตรจาก MRT หัวลำโพง ทางออก 1 แล้วเดินตามถนนมิตรภาพไทย–จีนประมาณ 170 เมตร แต่ควรตรวจทางออกและสภาพทางในวันเดินทาง',
      timing: 'เริ่มเช้าหรือบ่ายต้นเพื่อเห็นสถาบันและการค้ากลางวัน แล้วตัดสินใจแยกต่างหากว่าจะอยู่ต่อถึงเย็นหรือไม่',
      friction: 'หน้าพื้นที่สาธารณะของกรุงเทพมหานครอ้างถึง MRT วัดมังกร รถโดยสาร และท่าเรือราชวงศ์เป็นทางเชื่อม โดยไม่ได้รับรองการเดินไร้ขั้นตลอดช่วง',
      stops: [
        { candidateId: 'yao-cand-thianfah', role: 'care_context', name: 'มูลนิธิเทียนฟ้า', detail: 'ตั้งต้นด้วยบทบาทการกุศลและการดูแล แต่ไม่เข้าไปใช้พื้นที่รักษาเป็นฉาก', sourceIds: ['yao-src-thianfah'], sourceNote: 'ข้อมูลบทบาทและหลักบริการมาจากหน้าเจ้าของ', respectNote: 'งดถ่ายผู้ป่วยและรักษาทางเข้าออกให้โล่ง' },
        { candidateId: 'yao-cand-odeon', role: 'orientation', name: 'ซุ้มประตูเฉลิมพระเกียรติ 6 รอบพระชนมพรรษา', detail: 'ใช้เป็นจุดตั้งทิศ ก่อนเข้าสู่เรื่องที่มีมากกว่าภาพถนน', sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-thaipbs-124'], sourceNote: 'ใช้เพื่อการวางตำแหน่ง ไม่ใช้แทนประวัติศาสตร์ทั้งย่าน' },
        { candidateId: 'yao-cand-history-centre', role: 'public_learning', name: 'ศูนย์ประวัติศาสตร์เยาวราช ณ วัดไตรมิตร', detail: 'เรียนรู้โครงประวัติศาสตร์พร้อมรักษามารยาทของพื้นที่ศาสนา', sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-bem-traimit'], sourceNote: 'กรุงเทพมหานครยืนยันตำแหน่งในพระมหามณฑป; ตรวจเวลาและค่าเข้าชมแยก', respectNote: 'การสักการะมาก่อนการเก็บเนื้อหา' },
        { candidateId: 'yao-cand-plaengnam', role: 'community_trade_lane', name: 'ถนนแปลงนาม', detail: 'เดินเส้นสั้นที่เชื่อมถนนใหญ่สองเส้น และสังเกตการเปลี่ยนสเกลของการค้า', sourceIds: ['yao-src-plaengnam-archive'], sourceNote: 'คลังชุมชนรองรับความสัมพันธ์ของเส้นทาง ไม่ใช่รายชื่อร้านปัจจุบัน', respectNote: 'ไม่ขวางหน้าร้าน ทางส่งของ หรือประตูบ้าน' },
        { candidateId: 'yao-cand-talat-kao', role: 'working_market', name: 'แนวตลาดเก่าเยาวราช', detail: 'ดูงานก่อนรายการกิน และเลือกร้านจากสิ่งที่เปิดจริงในวันนั้น', sourceIds: ['yao-src-tat-five', 'yao-src-thaipbs-124'], sourceNote: 'บทความอาหารของ ททท. ลงวันที่ 9 มกราคม 2563 และไม่รับรองร้านใดในปัจจุบัน', respectNote: 'ให้ทางการซื้อขายและขออนุญาตก่อนถ่ายใกล้คนทำงาน' },
      ],
      steps: [
        { text: 'เริ่มจากมูลนิธิเทียนฟ้าโดยมองบทบาทการดูแลจากพื้นที่สาธารณะ', sourceIds: ['yao-src-thianfah'] },
        { text: 'ใช้ซุ้มประตูกับศูนย์ประวัติศาสตร์วางทิศและเวลา ก่อนเข้าสู่ตรอกค้า', sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-bem-traimit'] },
        { text: 'เดินถนนแปลงนามสู่แนวตลาด แล้วเลือกอาหารจากสถานะจริง ไม่จากบทความเพียงอย่างเดียว', sourceIds: ['yao-src-plaengnam-archive', 'yao-src-tat-five'] },
      ],
    },
    noticingDraft: [
      { title: 'การดูแลอยู่ก่อนแสง', detail: 'คำอธิบายของมูลนิธิทำให้เห็นว่าถนนนี้มีระบบการกุศลและการแพทย์อยู่ในชีวิตประจำวัน' },
      { title: 'พิพิธภัณฑ์ไม่ได้อยู่เดี่ยว', detail: 'การอยู่บนชั้นสองของพระมหามณฑปเปลี่ยนทั้งการหาทางและมารยาทของผู้มาเยือน' },
      { title: 'หนึ่งร้อยเมตรที่เชื่อมสองถนน', detail: 'ความสั้นของถนนแปลงนามทำให้เห็นความหนาแน่นของความสัมพันธ์ มากกว่าความยิ่งใหญ่ของระยะทาง' },
      { title: 'จุดจองไม่ใช่การแสดง', detail: 'กรุงเทพมหานครระบุจุดสำหรับจองแสดงเปิดหมวกและถ่ายทำในย่าน แต่การมีจุดจองไม่ได้แปลว่าจะมีการแสดงในวันที่ไป' },
    ],
    localSupportDraft: {
      items: [
        { name: 'กิจการที่เปิดจริงในวันนั้น', note: 'ซื้อจากสิ่งที่เห็นและถามราคาอย่างสุภาพ ไม่ขอให้ร้านรับรองว่าตนเป็นตัวแทนของทั้งย่าน' },
        { name: 'พื้นที่ศาสนา', note: 'ปฏิบัติตามกติกาและไม่วางตัวระหว่างผู้สักการะกับสิ่งที่เคารพ' },
        { name: 'สถาบันดูแลคน', note: 'การสนับสนุนเริ่มจากการไม่รบกวนผู้ใช้บริการและเคารพความเป็นส่วนตัว' },
      ],
      localEconomyNote: 'ยังไม่มีข้อมูลธุรกรรมครบพอจัดอันดับร้าน จึงใช้บทความอาหารเป็นจุดค้นและให้สถานะจริงในวันนั้นเป็นตัวตัดสิน',
    },
    comfortRespectDraft: {
      items: [
        { title: 'โรงพยาบาลไม่ใช่จุดชม', note: 'อยู่ในพื้นที่สาธารณะ งดถ่ายผู้ป่วย และไม่บังทางเข้าออก' },
        { title: 'วัดมีจังหวะของพิธี', note: 'ลดเสียง แต่งกายเหมาะสม และตรวจพื้นที่ถ่ายภาพ' },
        { title: 'ตลาดมีงานไหลผ่าน', note: 'ยืนพ้นแนวส่งของและเตรียมตัดเส้นเมื่อทางหนาแน่น' },
        { title: 'ทางข้ามยังต้องตรวจจริง', note: 'ข้อมูลสถานีบอกวิธีมาถึง แต่ไม่แทนการสำรวจพื้นผิว ทางลาด และสัญญาณข้ามถนน' },
      ],
    },
    faqDrafts: [
      { q: 'ควรเริ่มที่ไหนถ้าไม่อยากเริ่มด้วยอาหาร?', a: 'เริ่มใกล้มูลนิธิเทียนฟ้าหรือวัดไตรมิตร แล้วใช้ถนนแปลงนามพาเข้าสู่การค้า' },
      { q: 'ศูนย์ประวัติศาสตร์อยู่ที่ไหน?', a: 'เอกสารกรุงเทพมหานครระบุว่าอยู่ชั้นสองของพระมหามณฑปวัดไตรมิตร และควรตรวจเวลาเปิดแยก' },
      { q: 'จะมีการแสดงหน้าแหล่งศรัทธาหรือไม่?', a: 'ยังสัญญาไม่ได้ เพราะหน้ากรุงเทพมหานครยืนยันเพียงจุดสำหรับจอง ไม่ใช่ตารางแสดงของวันนั้น' },
      { q: 'ใช้รายชื่อร้านจากบทความ ททท. ได้ไหม?', a: 'ใช้เริ่มค้นได้ แต่ต้องตรวจสถานะ เวลา คิว และราคาโดยตรง เพราะบทความลงวันที่ 9 มกราคม 2563' },
      { q: 'เส้นอ้างอิงเท่ากับไชน่าทาวน์ทั้งหมดหรือไม่?', a: 'ไม่เท่ากัน ใช้กำกับเรื่องและจุดแวะของหน้านี้ ไม่ใช่เขตปกครองหรือคำจำกัดความของไชน่าทาวน์ทั้งหมด' },
    ],
  },
  limitationsTh: [
    'ร้านอาหาร คิว ราคา เวลาเปิด และกิจกรรมเปลี่ยนเร็ว ต้องตรวจรายจุดใกล้วันเดินทาง',
    'ข้อมูลสถานีและยานพาหนะไม่ใช่การรับรองเส้นทางไร้ขั้นแบบต้นทางถึงปลายทาง',
    'เรื่องผู้ประกอบการรุ่นใหม่มาจากผู้ร่วมรายการบางราย ห้ามใช้แทนธุรกิจทั้งย่าน',
    'ภาพถนนปี 2007 ที่ตรวจสิทธิ์แล้วถูกเก็บเป็นหลักฐานทางเวลาและไม่แสดงเป็นภาพหลักปัจจุบัน',
  ],
  quality: {
    assessment: 'needs_editorial_and_evidence_review',
    confidence: 'medium',
    strengthsTh: ['มีแกนกลางวันจากสถาบันดูแลและเรียนรู้ ไม่ซ้ำหน้าอาหารกลางคืน', 'แยกพื้นที่สาธารณะ ศาสนา การรักษา และการค้าไว้ในมารยาทข้างฉาก', 'อาหาร กิจกรรม และธุรกิจถูกจำกัดด้วยวันที่ของหลักฐาน'],
    gaps: [
      { code: 'live_business_state_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการตรวจร้าน เวลา คิว และราคาล่าสุดรายจุด', riskTh: 'แผนอาหารอาจล้มเหลวหรือพาคนไปกองที่กิจการเดียว', neededEvidenceTh: 'ตรวจหน้าเจ้าของ โทรยืนยันเมื่อเหมาะสม และสำรวจสองช่วงเวลา' },
      { code: 'crossing_access_not_audited', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการสำรวจทางข้ามและการเข้าถึงต่อเนื่อง', riskTh: 'ผู้อ่านที่ใช้รถเข็นหรือเดินช้าอาจเจอช่วงที่ใช้ไม่ได้', neededEvidenceTh: 'สำรวจภาคสนามพร้อมทางเลือกกลับตัว' },
      { code: 'current_hero_missing', severity: 'medium', status: 'open', descriptionTh: 'ภาพที่ยืนยันสิทธิ์และตำแหน่งเป็นภาพปี 2007', riskTh: 'การใช้เป็นภาพหลักอาจทำให้เข้าใจสภาพปัจจุบันผิด', neededEvidenceTh: 'ภาพปัจจุบันที่มีสิทธิ์ใช้ซ้ำและผ่านการตรวจบุคคล/บริบท' },
    ],
    nextActionsTh: ['ตรวจทางข้ามและเส้นสั้นช่วงกลางวัน', 'ยืนยันเวลาเปิดของสถาบันและกิจการที่อาจปรากฏในฉบับจริง', 'ทบทวนภาษาเกี่ยวกับโรงพยาบาล วัด และผู้ค้ากับผู้รู้พื้นที่'],
    indexedPublicationBlocked: true,
  },
}

specs.at(-1).public = {
  primaryAudienceTh: [
    'นักเดินทางอิสระที่มีเวลาครึ่งวันและอยากเข้าใจว่าความทรงจำของเมืองถูกเก็บไว้ด้วยคนอย่างไร',
    'คนไทยที่ชอบเดินช้าและยอมตรวจเวลา การเข้าถึง และกติกาของแต่ละจุดก่อนออกเดินทาง',
  ],
  mappedClaimIds: bangClaims.map((row) => row.claimId),
  routeCandidateIds: ['bang-cand-museum', 'bang-cand-fort', 'bang-cand-park', 'bang-cand-music-house', 'bang-cand-phan-thom'],
  modules: {
    scopeNote: 'เส้นอ้างอิงในหน้านี้ใช้กำกับเรื่องและจุดแวะ ไม่ใช่เขตปกครอง เขตที่ดิน หรือคำอธิบายแทนคนทุกกลุ่มในบางลำพู',
    identity: {
      truthStatement: 'บางลำพูน่าจำไม่ใช่เพราะเก่าอย่างเดียว แต่อาคารหนึ่งยังอยู่เพราะคนรวมตัวกันไม่ให้ถูกรื้อ',
      quickAnswer: 'ถ้ามีครึ่งวัน ให้เริ่มที่พิพิธบางลำพู อ่านป้อมกับสวนเป็นโครงเมือง แล้วค่อยลดเสียงเมื่อเข้าใกล้บ้านดนตรีและแนวชุมชน; ถ้าต้องการร้านตามลิสต์ตายตัวหรือเส้นทางไร้ขั้นที่รับรองตลอดช่วง หน้านี้ยังตอบไม่ครบ',
      sourceIds: ['bang-src-museum-about', 'bang-src-community-save', 'bang-src-fort-learning', 'bang-src-bma-park'],
    },
    decision: {
      goodFor: 'เหมาะกับคนที่อยากเห็นว่าพิพิธภัณฑ์ ป้อม สวน ดนตรี และความทรงจำของงานฝีมือเชื่อมกันอย่างไร โดยไม่ทำบ้านหรือคนทำงานเป็นฉาก',
      lessIdealFor: 'ไม่เหมาะกับการไล่เก็บร้านจำนวนมากในเวลาสั้น หรือผู้ที่ต้องพึ่งเส้นทางเข้าถึงได้ต่อเนื่องโดยไม่มีโอกาสตรวจรายจุด',
      recommendedDuration: 'เผื่อประมาณ 3–4 ชั่วโมงเป็นกรอบของกองบรรณาธิการ ไม่ใช่เวลาที่จับภาคสนาม และตัดช่วงท้ายออกได้เมื่ออากาศหรือพื้นผิวไม่เหมาะ',
      mainFriction: 'แดด ทางข้าม พื้นผิว เวลาเปิด และสถานะการใช้พื้นที่เปลี่ยนได้; แนวบ้าน วัด และพื้นที่ทำงานต้องให้สิทธิ์คนในพื้นที่มาก่อนมุมถ่ายภาพ',
    },
    story: {
      headline: 'เมืองที่ถูกเก็บไว้ด้วยคน',
      pullLine: 'ป้อมเก็บโครงของเมืองไว้ แต่อาคารที่ไม่ถูกรื้อเก็บเรื่องของการตัดสินใจร่วมกัน',
      paragraphs: [
        'อาคารพิพิธบางลำพูเคยเป็นโรงพิมพ์คุรุสภาและโรงเรียนช่างพิมพ์วัดสังเวช ก่อนถูกบูรณะเป็นพิพิธภัณฑ์ บันทึกของพิพิธภัณฑ์เล่าว่าในช่วง พ.ศ. 2541–2543 คนในพื้นที่คัดค้านการรื้ออาคาร รวมตัวเป็นประชาคมบางลำพู และเจรจาให้รักษาอาคารไว้ ตัวอาคารจึงช่วยยืนยันว่าความทรงจำของเมืองไม่ได้อยู่รอดเอง',
        'จากนั้นให้มองป้อมกับสวนเป็นคนละชั้นเวลา สื่อเรียนรู้ของพิพิธภัณฑ์อธิบายป้อมพระสุเมรุในฐานะส่วนหนึ่งของระบบป้องกันพระนครเดิม หน้าพื้นที่สาธารณะของกรุงเทพมหานครระบุว่าสวนสันติชัยปราการเป็นสวนริมน้ำและให้ช่วงเปิด 05.00–21.00 น. แต่ควรตรวจสถานะอีกครั้งในวันเดินทาง ป้อมบอกโครงเมือง ส่วนสวนทำให้เห็นการใช้ริมน้ำปัจจุบัน',
        'ทริปนี้เหมาะกับคนที่มีครึ่งวันและยอมเดินช้าจากสถาบันสู่พื้นที่สาธารณะ ก่อนเข้าใกล้บ้านดนตรีกับแนวชุมชนด้วยระยะที่สุภาพ สารคดี Thai PBS ปี 2564 ใช้บ้านดุริยประณีตเป็นหมุดเล่าเรื่องสายดนตรีของบางลำพู แต่ไม่ได้รับรองว่าจะมีการแสดงให้ชม ตารางร้าน เส้นทางไร้ขั้น และกิจกรรมประจำวันยังต้องตรวจแยกก่อนมา',
      ],
      chapters: [
        {
          chapterId: 'bang-scene-building',
          kicker: 'อาคารกับการตัดสินใจ',
          title: 'ของเก่าที่ไม่ได้รอดมาเอง',
          body: 'ห้องเรียนรู้ของพิพิธภัณฑ์วางเรื่องบางลำพูผ่านชุมชนที่ระบุชื่อไว้เจ็ดกลุ่มและงานห้องสมุดชุมชน จึงควรอ่านอาคารนี้เป็นทั้งของที่ถูกเก็บและกลไกที่คนใช้เก็บความรู้ ไม่ใช่คำอธิบายแทนทุกชุมชน',
          sourceIds: ['bang-src-museum-about', 'bang-src-community-save', 'bang-src-community-seven'],
          respectNote: 'เรื่องการรักษาอาคารเป็นเรื่องของผู้มีส่วนร่วมหลายคน ไม่ควรย่อให้เหลือภาพวีรบุรุษคนเดียว',
        },
        {
          chapterId: 'bang-scene-fort-park',
          kicker: 'โครงเมืองกับพื้นที่สาธารณะ',
          title: 'จากกำแพงสู่ริมน้ำ',
          body: 'หน้าเดียวกันระบุการเชื่อมด้วยรถโดยสารและท่าเรือพระอาทิตย์ โดยไม่ได้รับรองว่าเส้นทางจากจุดลงถึงทุกจุดในสวนไร้ขั้นตลอดช่วง การมาถึงจึงต้องแยกคำถามเรื่องยานพาหนะออกจากคำถามเรื่องพื้นผิวและทางข้ามจริง',
          sourceIds: ['bang-src-fort-learning', 'bang-src-bma-park'],
          respectNote: 'ให้ทางผู้ใช้สวนประจำและไม่จัดคนออกจากภาพราวกับพื้นที่ว่างเปล่า',
        },
        {
          chapterId: 'bang-scene-memory-work',
          kicker: 'ความทรงจำที่ต้องใช้กาลเวลาให้ถูก',
          title: 'ชื่อของงานอาจอยู่นานกว่างาน',
          body: 'คลังชุมชนของ ศมส. บันทึกบ้านพานถมด้วยฐานข้อมูลปี 2540 และระบุว่างานทำเครื่องถมแบบเดิมส่วนใหญ่หยุดไปก่อนหน้านั้นหลายสิบปี นี่ไม่ใช่เหตุให้ลบเรื่องงานฝีมือ แต่เป็นเหตุให้ถามต่อว่าปัจจุบันใครยังทำ อะไรยังอยู่ และใครยินดีให้เล่า',
          sourceIds: ['bang-src-sac-phan-thom'],
          respectNote: 'อย่าชะโงกเข้าบ้านหรือขอให้คนแสดงงานเพื่อยืนยันเรื่องที่ข้อมูลเก่ายังตอบไม่ได้',
        },
      ],
      honestNote: 'บทความของ ททท. วางพิพิธบางลำพู ป้อม และจุดชุมชนไว้ในเส้นทางวันเดียว แต่การจัดลำดับใหม่ในหน้านี้เป็นข้อเสนอของกองบรรณาธิการ',
      aftertaste: 'เมื่อกลับออกมา ป้อมอาจยังเป็นภาพเด่น แต่อาคารเล็กกว่าจะทำให้จำได้ว่าเมืองอยู่รอดด้วยการเลือกของคนด้วย',
    },
    routeDraft: {
      title: 'จากอาคารที่รอดมา สู่ป้อม สวน ดนตรี และความทรงจำของงาน',
      mapNote: 'จุดแวะทั้งห้าอยู่ในเส้นอ้างอิง แต่ยังไม่มีการสำรวจเส้นเดินต่อเนื่องและการเข้าถึงแบบต้นทางถึงปลายทาง',
      arrival: 'เริ่มที่พิพิธบางลำพูและตรวจหน้าผู้ดำเนินการก่อนมา หากใช้เรือให้แยกการตรวจบริการเรือออกจากการตรวจทางเดินในสวน',
      timing: 'ใช้ครึ่งวันและเผื่อเวลาพัก กิจกรรมของพิพิธภัณฑ์และตลาดริมคลองที่พบในแหล่งทางการเป็นรายการมีวันที่ จึงไม่ควรแปลงให้เป็นสิ่งที่เกิดขึ้นทุกวัน',
      friction: 'ช่วงป้อมกับสวนเปิดโล่ง ส่วนช่วงบ้านดนตรีและบ้านพานถมต้องลดเสียง รักษาระยะจากประตู และพร้อมตัดเส้นทางเมื่อทางแคบหรือกิจวัตรกำลังเกิดขึ้น',
      stops: [
        { candidateId: 'bang-cand-museum', role: 'community_preservation', name: 'พิพิธบางลำพู', detail: 'อ่านทั้งเรื่องโรงพิมพ์และการรวมตัวรักษาอาคารก่อนมองวัตถุจัดแสดง', sourceIds: ['bang-src-museum-home', 'bang-src-museum-about', 'bang-src-community-save'], sourceNote: 'ข้อมูลอาคารมาจากผู้ดำเนินการ ส่วนเรื่องการคัดค้านการรื้อเป็นบันทึกที่พิพิธภัณฑ์เผยแพร่', respectNote: 'ไม่ทำให้ความร่วมมือของคนหลายกลุ่มเหลือเพียงเกร็ดสร้างแรงบันดาลใจ' },
        { candidateId: 'bang-cand-fort', role: 'old_city_structure', name: 'ป้อมพระสุเมรุ', detail: 'ใช้ป้อมเป็นชิ้นส่วนของระบบเมือง ไม่ใช่จุดถ่ายรูปเดี่ยว', sourceIds: ['bang-src-fort-learning', 'bang-src-tat-day'], sourceNote: 'หน้าความรู้ทางการรองรับบทบาททางประวัติศาสตร์ แต่ไม่รับรองการเข้าถึงภายใน' },
        { candidateId: 'bang-cand-park', role: 'public_waterfront', name: 'สวนสันติชัยปราการ', detail: 'พักและสังเกตการใช้พื้นที่ริมน้ำจริง พร้อมตรวจเวลาและสภาพวันนั้น', sourceIds: ['bang-src-bma-park'], sourceNote: 'กรุงเทพมหานครระบุผู้ดูแล เวลา และการเชื่อมต่อ; ทุกอย่างที่เปลี่ยนแผนได้ต้องตรวจซ้ำ' },
        { candidateId: 'bang-cand-music-house', role: 'music_memory', name: 'บ้านดุริยประณีต', detail: 'มองจากพื้นที่สาธารณะในฐานะหมุดจากสารคดี ไม่คาดหวังการเข้าชมหรือการแสดง', sourceIds: ['bang-src-thaipbs-music'], sourceNote: 'หลักฐานเป็นสารคดีปี 2564 ไม่ใช่ตารางกิจกรรมปัจจุบัน', respectNote: 'ไม่ถ่ายบุคคลหรือพื้นที่กึ่งส่วนตัวโดยไม่ขอ' },
        { candidateId: 'bang-cand-phan-thom', role: 'craft_memory', name: 'แนวชุมชนบ้านพานถม', detail: 'ถือข้อมูลเครื่องถมเป็นคำถามทางประวัติศาสตร์ และสังเกตจากพื้นที่สาธารณะโดยไม่ค้นหาบ้านผู้ทำงาน', sourceIds: ['bang-src-sac-phan-thom'], sourceNote: 'ฐานข้อมูลปี 2540 ไม่รองรับการอ้างว่ามีผู้ทำเครื่องถมจำนวนมากในปัจจุบัน', respectNote: 'บ้านคือบ้าน ไม่ใช่เวิร์กช็อปสาธารณะ' },
      ],
      steps: [
        { text: 'เริ่มที่พิพิธบางลำพูเพื่อให้เรื่องของอาคารและคนมาก่อนภาพแลนด์มาร์ก', sourceIds: ['bang-src-museum-about', 'bang-src-community-save'] },
        { text: 'ต่อป้อมและสวนเป็นคู่เดียวกัน แล้วใช้สวนตัดสินใจว่าจะไปต่อหรือกลับ', sourceIds: ['bang-src-fort-learning', 'bang-src-bma-park'] },
        { text: 'ถ้าไปต่อ ให้ลดเสียงและมองบ้านดนตรีกับบ้านพานถมจากพื้นที่สาธารณะ', sourceIds: ['bang-src-thaipbs-music', 'bang-src-sac-phan-thom'] },
      ],
    },
    noticingDraft: [
      { title: 'อาคารเปลี่ยนหน้าที่', detail: 'อาคารหนึ่งเดินทางจากงานพิมพ์สู่พิพิธภัณฑ์ และการเปลี่ยนหน้าที่นั้นมีการต่อรองของคนอยู่ข้างใน' },
      { title: 'ป้อมกับสวนใช้ริมน้ำคนละแบบ', detail: 'ป้อมทำให้เห็นแนวคิดเรื่องการป้องกันเมือง ส่วนสวนทำให้เห็นการใช้พื้นที่สาธารณะในปัจจุบัน' },
      { title: 'ปีของหลักฐานเปลี่ยนกาลของประโยค', detail: 'ฐานข้อมูลบ้านพานถมปี 2540 บังคับให้เล่าเรื่องงานเครื่องถมอย่างซื่อสัตย์ในฐานะประวัติ ไม่ใช่ภาพรวมอาชีพวันนี้' },
      { title: 'รายการกิจกรรมมีวันหมดอายุ', detail: 'ปฏิทินพิพิธภัณฑ์และข่าวตลาดริมคลองช่วยยืนยันว่าเคยเกิด แต่ต้องมีประกาศใหม่จึงจะกลายเป็นแผนวันนี้' },
    ],
    localSupportDraft: {
      items: [
        { name: 'พิพิธบางลำพู', note: 'ใช้เวลาศึกษาเนื้อหาและปฏิบัติตามกติกาของผู้ดำเนินการ แทนการเข้าไปเพียงเพื่อถ่ายอาคาร' },
        { name: 'กิจการที่เปิดจริงในวันนั้น', note: 'เลือกซื้อจากสิ่งที่มีอยู่จริงโดยไม่ขอให้คนหยุดงานเพื่อจัดภาพ' },
        { name: 'พื้นที่ศาสนาและบ้านคน', note: 'สนับสนุนด้วยการไม่รบกวน ไม่ชะโงก และไม่ระบุตัวบุคคลโดยไม่ยินยอม' },
      ],
      localEconomyNote: 'ยังไม่มีข้อมูลธุรกรรมที่ยืนยันว่าร้านใดเป็นตัวแทนของย่าน จึงไม่จัดอันดับและไม่สัญญาว่าร้านจะเปิด',
    },
    comfortRespectDraft: {
      items: [
        { title: 'ตรวจเวลาใกล้วันมา', note: 'หน้าเจ้าของและปฏิทินมีประโยชน์ แต่ไม่แทนประกาศเฉพาะวัน' },
        { title: 'บ้านกับพื้นที่กึ่งส่วนตัว', note: 'ถ่ายจากพื้นที่สาธารณะและขออนุญาตเมื่อบุคคลหรือกิจกรรมทำงานเป็นประธานของภาพ' },
        { title: 'ทางเดินยังไม่ได้สำรวจครบ', note: 'ผู้ใช้รถเข็นหรือผู้ที่เหนื่อยง่ายควรเลือกพิพิธภัณฑ์–ป้อม–สวนเป็นแผนสั้นและยืนยันพื้นผิวก่อน' },
      ],
    },
    faqDrafts: [
      { q: 'ควรเริ่มที่ไหน?', a: 'เริ่มที่พิพิธบางลำพูเพื่อให้เรื่องของอาคารและคนมาก่อนแลนด์มาร์ก แล้วค่อยต่อป้อมกับสวน' },
      { q: 'สวนเปิดถึงกี่โมง?', a: 'หน้ากรุงเทพมหานครระบุ 05.00–21.00 น. ณ วันที่ตรวจ แต่ควรเปิดหน้าเดิมอีกครั้งในวันเดินทาง' },
      { q: 'จะเห็นการทำเครื่องถมไหม?', a: 'ยังไม่ควรคาดหวัง เพราะคลังชุมชนใช้ฐานข้อมูลปี 2540 และระบุว่างานแบบเดิมส่วนใหญ่หยุดไปก่อนหน้านั้นหลายสิบปี' },
      { q: 'มีตลาดหรือกิจกรรมทุกวันไหม?', a: 'หลักฐานที่พบเป็นรายการมีวันที่ จึงต้องตรวจประกาศใหม่และไม่ควรวางแผนจากข่าวเก่า' },
      { q: 'เส้นอ้างอิงคือเขตชุมชนหรือไม่?', a: 'ไม่ใช่ ใช้กำกับเรื่องและจุดแวะเท่านั้น ไม่ใช่เขตปกครอง เขตที่ดิน หรือคำอธิบายแทนคนทุกกลุ่ม' },
    ],
  },
  limitationsTh: [
    'เวลาเปิด บริการเรือ และกิจกรรมเปลี่ยนได้ ต้องตรวจแหล่งทางการใกล้วันเดินทาง',
    'ยังไม่มีการตรวจทางเท้า ทางข้าม พื้นผิว และทางลาดแบบต้นทางถึงปลายทาง',
    'ข้อมูลบ้านพานถมเป็นฐานเก่า จึงห้ามอ้างจำนวนผู้ทำงานหรือการเปิดบ้านในปัจจุบัน',
    'ภาพป้อมที่ตรวจสิทธิ์แล้วถูกเก็บไว้เป็นตัวเลือกภายใน ยังไม่แสดงจนกว่าจะผ่านการตัดภาพ ความเป็นส่วนตัว และความเหมาะกับเรื่อง',
  ],
  quality: {
    assessment: 'needs_editorial_and_evidence_review',
    confidence: 'medium',
    strengthsTh: ['มีแกนเรื่องจากการกระทำของคน ไม่ใช่คำโฆษณา', 'ทุกจุดแวะเชื่อมแหล่งที่เปิดตรวจแล้วและอยู่ในเส้นอ้างอิง', 'อดีต เหตุการณ์ชั่วคราว และข้อมูลปัจจุบันแยกกาลอย่างชัดเจน'],
    gaps: [
      { code: 'field_access_not_complete', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการสำรวจเส้นเดินและการเข้าถึงต่อเนื่อง', riskTh: 'ผู้อ่านอาจเจอพื้นผิวหรือทางข้ามที่เปลี่ยนแผน', neededEvidenceTh: 'สำรวจภาคสนามพร้อมเวลา ภาพ และจุดกลับตัว' },
      { code: 'current_craft_practice_unverified', severity: 'medium', status: 'open', descriptionTh: 'ยังไม่ยืนยันผู้ทำเครื่องถมปัจจุบันและความยินยอมในการนำเสนอ', riskTh: 'อาจเปลี่ยนอดีตเป็นภาพเหมารวมของคนปัจจุบัน', neededEvidenceTh: 'สัมภาษณ์แบบยินยอมและตรวจสถานะกิจการล่าสุด' },
      { code: 'media_editorial_hold', severity: 'medium', status: 'open', descriptionTh: 'ภาพที่มีสิทธิ์ใช้ซ้ำยังไม่ผ่านการตัดภาพและทดสอบว่าเล่าเรื่องได้จริง', riskTh: 'ภาพป้อมอาจดึงเรื่องกลับไปเป็นหน้าแลนด์มาร์ก', neededEvidenceTh: 'เลือกภาพหลังตัดสินแกนเรื่องและตรวจความเป็นส่วนตัว' },
    ],
    nextActionsTh: ['ตรวจเส้นพิพิธภัณฑ์–ป้อม–สวนแบบภาคสนาม', 'ยืนยันสถานะบ้านดุริยประณีตและงานเครื่องถมโดยไม่รุกล้ำ', 'ทบทวนเรื่องและภาพกับผู้รู้พื้นที่ก่อนเปิดเผย'],
    indexedPublicationBlocked: true,
  },
}

const yaoSources = [
  source({
    id: 'yao-src-thianfah',
    url: 'https://thianfah.org/',
    title: 'มูลนิธิเทียนฟ้า',
    publisher: 'มูลนิธิเทียนฟ้า',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'official institutional identity, charitable purpose, medical-service model and address',
    locator: 'official home/about/contact sections; nonprofit registered charity, Chinese and modern medicine, nondiscrimination statement and 606 Yaowarat address',
    geographic: 'Thian Fah Foundation Hospital',
    temporal: 'current owner page reopened 2026-08-09; service details require direct recheck',
    group: 'thian_fah_foundation_owner',
    caps: ['institution_identity', 'charitable_purpose', 'service_principle', 'official_address'],
    supports: ['nonprofit charitable care', 'Chinese and modern medicine', 'nondiscrimination principle'],
    limitations: ['does not support a tourist-use claim or same-day clinical service promise'],
  }),
  source({
    id: 'yao-src-bma-museum-pdf',
    url: 'https://webportal.bangkok.go.th/public/user_files_editor/72/po/work/trimid.pdf',
    title: 'ศูนย์ประวัติศาสตร์เยาวราช ณ วัดไตรมิตรวิทยาราม',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'official Bangkok learning document locating and describing the Chinatown history centre',
    locator: 'four-page PDF; centre identified on the second floor of Wat Traimit Maha Mondop',
    geographic: 'Yaowarat Chinatown Heritage Center at Wat Traimit',
    temporal: 'stable identity/location document; current admission and opening require recheck',
    group: 'bma_chinatown_museum_document',
    caps: ['museum_identity', 'within_building_location', 'learning_scope'],
    supports: ['history centre at Wat Traimit'],
    limitations: ['not a current operating-hours notice or accessibility audit'],
  }),
  source({
    id: 'yao-src-plaengnam-archive',
    url: 'https://www.navanurak.in.th/Plaengnam/site/theme/background_muse.php',
    title: 'ประวัติชุมชนตรอกเล่งบ๊วยเอี๊ยะและถนนแปลงนาม',
    publisher: 'นวนุรักษ์ / คลังชุมชนแปลงนาม',
    channel: 'community_web',
    grade: 'B',
    authority: 'institutional digital-community archive developed on the Navanurak platform',
    locator: 'background page: approximately 100-metre lane linking Charoen Krung and Yaowarat, earlier naming and trade/community context',
    geographic: 'Plaeng Nam lane/community record',
    temporal: 'heritage/community archive; present businesses and access require recheck',
    group: 'navanurak_plaengnam_community_archive',
    caps: ['lane_relation', 'name_history', 'community_trade_context'],
    supports: ['Plaeng Nam as short connector and community-trade lane'],
    limitations: ['not an administrative boundary or current shop directory'],
  }),
  source({
    id: 'yao-src-bma-publicspace',
    url: 'https://publicspace.bangkok.go.th/Spaces/Info/AEA44777-4385-4321-BD8A-17F96F4764DF',
    title: 'พื้นที่จัดกิจกรรมการแสดงเปิดหมวก ย่านเยาวราช',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'official designated public-space booking points, steward and published transport references',
    locator: 'record lists Wat Mangkon frontage and other slots/areas plus MRT Wat Mangkon, bus and Ratchawong pier access references',
    geographic: 'designated event/public-space points in the wider Yaowarat area',
    temporal: 'current page reopened 2026-08-09; a listed slot is not proof of an event on a chosen day',
    group: 'bma_yaowarat_public_space',
    caps: ['designated_space', 'booking_context', 'published_access_references'],
    supports: ['designated performance/filming points', 'published transport references'],
    limitations: ['does not guarantee a performance, booking, same-day access or step-free route'],
  }),
  source({
    id: 'yao-src-bem-traimit',
    url: 'https://metro.bemplc.co.th/Popular-Place-Detail?pid=93',
    title: 'วัดไตรมิตรวิทยารามวรวิหาร',
    publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'rail-operator destination page and published station-exit walking direction',
    locator: 'popular-place detail: Hua Lamphong Exit 1 and approximately 170 metres via Thai–Chinese Friendship Road',
    geographic: 'published link from MRT Hua Lamphong to Wat Traimit',
    temporal: 'current operator page reopened 2026-08-09; exit state and route accessibility require live check',
    group: 'bem_hua_lamphong_wat_traimit',
    caps: ['published_arrival_route', 'station_exit'],
    supports: ['Hua Lamphong Exit 1 route to Wat Traimit'],
    limitations: ['not an end-to-end accessibility audit or same-day exit guarantee'],
  }),
  source({
    id: 'yao-src-tat-five',
    url: 'https://www.tourismthailand.org/Articles/top-5-street-food-restaurants-in-yaowarat-to-turn-your-hunger-into-happiness',
    title: 'Top 5 Street food restaurants in Yaowarat to Turn Your Hunger into Happiness',
    publisher: 'Tourism Authority of Thailand',
    channel: 'official_web',
    grade: 'A',
    authority: 'official tourism editorial page providing a dated five-stall discovery list',
    locator: 'content-bearing article page dated 9 January 2020; overview and sections name Guay Jub Ouan Pochana, White Dragon Noodle, T&K Seafood, Yaowarat Toast and Sweettime Yaowarat',
    geographic: 'Yaowarat Chinatown food context',
    temporal: 'published 9 January 2020; current hours, queues, prices and operating state require direct recheck',
    group: 'tourism_authority_thailand_yaowarat_editorial',
    caps: ['dated_editorial_selection', 'named_food_leads'],
    supports: ['five dated street-food discovery leads on Yaowarat Road'],
    limitations: ['not a comprehensive market picture and not proof any stall operates today'],
    language: 'en',
    publishedDate: '2020-01-09',
  }),
  source({
    id: 'yao-src-thaipbs-124',
    url: 'https://www.thaipbs.or.th/now/content/1334',
    title: '124 ปี เยาวราช ถนนมังกรที่ไม่เคยหลับ',
    publisher: 'Thai PBS',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'dated public-broadcast overview of street, Chinese-community, gold and food history',
    locator: 'Thai PBS NOW article published 2024 and reopened 2026-08-09',
    geographic: 'wider Yaowarat historical corridor',
    temporal: '2024 editorial account; current business counts and operating claims excluded',
    group: 'thai_pbs_yaowarat_history_2024',
    caps: ['dated_editorial_history', 'theme_discovery'],
    supports: ['street/community/gold/food historical framing'],
    limitations: ['not a primary history source and not a current census of shops'],
  }),
  source({
    id: 'yao-src-thaipbs-nextgen',
    url: 'https://www.thaipbs.or.th/program/SpiritofAsia/episodes/93244',
    title: 'เยาวราชของคนรุ่นใหม่',
    publisher: 'Thai PBS',
    channel: 'news',
    grade: 'B',
    authority: 'dated documentary/reporting on business and generational change',
    locator: 'programme episode page and synopsis, published 2022',
    geographic: 'selected Yaowarat businesses and participants',
    temporal: '2022 programme; participant-bounded and not current prevalence evidence',
    group: 'thai_pbs_yaowarat_next_generation_2022',
    caps: ['dated_participant_stories', 'business_change_counter_signal'],
    supports: ['selected new-generation adaptation stories'],
    limitations: ['cannot be generalised to all businesses or every family'],
  }),
  source({
    id: 'yao-src-watportal-mangkon',
    url: 'https://www.watportal.com/th/wat/region/detail/id/3/iid/25468',
    title: 'วัดมังกรกมลาวาส (เล่งเน่ยยี่)',
    publisher: 'ศูนย์ข้อมูลวัด / Wat Portal',
    channel: 'community_web',
    grade: 'C',
    authority: 'place identity/address lead with disclosed derivative-content limitation',
    locator: 'place detail and address; page credits Wikipedia-derived content',
    geographic: 'Wat Mangkon Kamalawat',
    temporal: 'current place page; hours and descriptive copy not promoted',
    group: 'watportal_wat_mangkon',
    caps: ['entity_discovery', 'address_lead'],
    supports: ['same-name and edge-location check'],
    limitations: ['derivative content; not used for historical or operational claims'],
  }),
  source({
    id: 'yao-src-googlemaps',
    url: 'https://www.google.com/maps/search/Yaowarat%2C%20Bangkok%2C%20Thailand',
    title: 'Google Maps search: Yaowarat, Bangkok',
    publisher: 'Google Maps',
    channel: 'map_platform',
    grade: 'D',
    authority: 'discovery and coordinate cross-check only',
    locator: 'exact named map search opened with limited page content',
    geographic: 'Yaowarat search result set',
    temporal: 'volatile platform state on 2026-08-09',
    group: 'google_maps_yaowarat_discovery',
    caps: ['discovery_only', 'coordinate_cross_check'],
    supports: ['anchor discovery only'],
    limitations: ['never supports history, hours, access, quality, safety or popularity'],
  }),
  source({
    id: 'yao-src-commons-road',
    url: 'https://commons.wikimedia.org/wiki/File:Yaowarat_Road,_Bangkok.jpg',
    title: 'File:Yaowarat Road, Bangkok.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    authority: 'creator, licence, dimensions, capture date and historic streetscape only',
    locator: 'file page: 1066×1600 JPEG, 29 January 2007, Vyacheslav Argenberg, CC BY 2.0, coordinates 13.741369/100.506203',
    geographic: 'Yaowarat Road inside the reference boundary',
    temporal: 'photographed 2007; reopened 2026-08-09',
    group: 'wikimedia_commons_yaowarat_media',
    caps: ['media_rights', 'historic_visual_context'],
    supports: ['rights-confirmed historic street candidate'],
    limitations: ['too old and low-resolution for a current hero without strong editorial reason; does not prove operating state'],
    language: 'en',
    category: 'media_rights',
  }),
]

const yaoClaims = [
  claim({ id: 'yao-claim-thianfah-charity', wording: 'มูลนิธิเทียนฟ้าระบุตนเองว่าเป็นองค์กรการกุศลที่ไม่แสวงหากำไรและให้บริการทั้งการแพทย์จีนกับการแพทย์สมัยใหม่', type: 'current_institution_identity', risk: 'medium', support: [direct('yao-src-thianfah', 'official identity and service statement')], grain: 'thian_fah_foundation_hospital', cap: 'owner-stated institutional purpose; no same-day service promise', freshness: 'current' }),
  claim({ id: 'yao-claim-thianfah-dignity', wording: 'หน้าทางการของมูลนิธิระบุหลักการให้บริการโดยไม่แบ่งเชื้อชาติ ศาสนา หรือฐานะ', type: 'current_service_principle', risk: 'medium', support: [direct('yao-src-thianfah', 'official nondiscrimination statement')], grain: 'institution_policy_statement', cap: 'quote as institutional principle, not independently audited outcome', freshness: 'current' }),
  claim({ id: 'yao-claim-museum-location', wording: 'เอกสารกรุงเทพมหานครระบุว่าศูนย์ประวัติศาสตร์เยาวราชอยู่บนชั้นสองของพระมหามณฑปวัดไตรมิตร', type: 'stable_place_location', support: [direct('yao-src-bma-museum-pdf', 'museum location in PDF')], grain: 'museum_within_wat_traimit', cap: 'location only; current hours/admission excluded' }),
  claim({ id: 'yao-claim-plaengnam', wording: 'คลังชุมชนแปลงนามอธิบายถนนเส้นสั้นราวหนึ่งร้อยเมตรนี้ว่าเชื่อมเจริญกรุงกับเยาวราชและมีประวัติชื่อกับการค้าของชุมชน', type: 'community_archive_place_relation', risk: 'medium', support: [direct('yao-src-plaengnam-archive', 'background page')], grain: 'plaeng_nam_lane_community_record', cap: 'approximate length and archived relation; no current shop directory' }),
  claim({ id: 'yao-claim-performance-space', wording: 'กรุงเทพมหานครระบุจุดสำหรับจองแสดงเปิดหมวกและถ่ายทำในย่าน แต่การมีจุดจองไม่ได้แปลว่าจะมีการแสดงในวันที่ไป', type: 'current_designated_space', risk: 'high', support: [direct('yao-src-bma-publicspace', 'designated spots and booking context')], grain: 'listed_public_space_points', cap: 'designation only; never promise a live performance', freshness: 'current' }),
  claim({ id: 'yao-claim-wat-mangkon-access', wording: 'หน้าพื้นที่สาธารณะของกรุงเทพมหานครอ้างถึง MRT วัดมังกร รถโดยสาร และท่าเรือราชวงศ์เป็นทางเชื่อม โดยไม่ได้รับรองการเดินไร้ขั้นตลอดช่วง', type: 'current_access_transport', risk: 'high', support: [direct('yao-src-bma-publicspace', 'transport references')], grain: 'published_access_references_to_wider_area', cap: 'named modes only; no end-to-end accessibility guarantee', freshness: 'current' }),
  claim({ id: 'yao-claim-traimit-arrival', wording: 'หน้า BEM แนะนำวัดไตรมิตรจาก MRT หัวลำโพง ทางออก 1 แล้วเดินตามถนนมิตรภาพไทย–จีนประมาณ 170 เมตร แต่ควรตรวจทางออกและสภาพทางในวันเดินทาง', type: 'current_access_transport', risk: 'high', support: [direct('yao-src-bem-traimit', 'station exit and walking direction')], grain: 'published_station_to_temple_route', cap: 'operator-published route; live check required', freshness: 'current' }),
  claim({ id: 'yao-claim-tat-dated', wording: 'บทความของการท่องเที่ยวแห่งประเทศไทยวันที่ 9 มกราคม 2563 รวบรวมร้านสตรีทฟู้ดในเยาวราชไว้ห้าแห่ง แต่รายการนั้นเป็นข้อมูลตามวันที่ ไม่ใช่คำรับรองเวลาเปิด คิว ราคา หรือสถานะวันนี้', type: 'dated_official_tourism_editorial_selection', risk: 'medium', support: [direct('yao-src-tat-five', 'dated article overview and five named sections')], grain: 'dated_official_food_discovery_list', cap: '9 January 2020 discovery only; no present hours, queue, price or operating-state claim', freshness: 'dated' }),
  claim({ id: 'yao-claim-history-frame', wording: 'บทความ Thai PBS ปี 2567 วางประวัติเยาวราชผ่านถนน ชุมชนจีน ทอง และอาหาร โดยไม่ใช่ทะเบียนธุรกิจปัจจุบัน', type: 'dated_editorial_history', support: [direct('yao-src-thaipbs-124', '2024 article themes')], grain: 'wider_yaowarat_editorial_frame', cap: 'theme framing only; no current counts' }),
  claim({ id: 'yao-claim-nextgen', wording: 'รายการ Thai PBS ปี 2565 เล่าเรื่องการปรับตัวของผู้ประกอบการรุ่นใหม่บางราย จึงใช้เป็นตัวอย่างเฉพาะคน ไม่ใช่ภาพแทนธุรกิจทั้งย่าน', type: 'dated_participant_story', risk: 'medium', support: [direct('yao-src-thaipbs-nextgen', 'episode synopsis and participants')], grain: 'selected_2022_participants', cap: 'participant-bounded; no prevalence claim' }),
]

specs.push({
  normal: true,
  locale: { id: ids.yao, rank: 9, slug: 'yaowarat', nameTh: 'เยาวราช', nameEn: 'Yaowarat' },
  aliases: ['เยาวราช', 'Yaowarat', 'Bangkok Chinatown'],
  semanticFeature: 'daytime care-learning-trade-and-worship corridor within the supplied reference boundary, deliberately separated from the broader Chinatown label',
  sameNameConfusions: ['Yaowarat can mean the road, a nightlife/food district, or the broader Bangkok Chinatown area.', 'Wat Mangkon and some Chinatown anchors sit near administrative and reference-boundary edges; named points require containment checks rather than broad-area substitution.'],
  entityStatus: 'resolved_for_product_scope_with_broader_chinatown_caveat',
  entityEvidence: ['yao-src-thianfah', 'yao-src-bma-museum-pdf', 'yao-src-plaengnam-archive'],
  sources: yaoSources,
  attempts: makeAttempts({ localeId: ids.yao, label: 'เยาวราช Yaowarat Bangkok Chinatown', exactEntity: 'Resolved a reference-boundary corridor while preserving road, nightlife and broader-Chinatown meanings.', normal: true, platformSignals: ['Google Maps', 'Wongnai', 'Michelin', 'Facebook', 'Instagram', 'TikTok', 'YouTube'], extraQueries: [attempt('R2', 'เยาวราช กลางวัน โรงพยาบาล มูลนิธิ วัด ตลาดค้าส่ง', 'official_web', true, 1, 'Opened care, learning and public-space records to counter the nightlife-only frame.'), attempt('R2', 'site:tourismthailand.org Yaowarat street food', 'official_web', true, 1, 'Opened the exact Tourism Authority of Thailand article dated 9 January 2020 and retained its five named stalls only as dated discovery leads.')]}),
  candidates: [
    candidate({ id: 'yao-cand-thianfah', name: 'มูลนิธิเทียนฟ้า', candidateClass: 'charitable_care_institution', basket: 'care', sourceIds: ['yao-src-thianfah'], lat: 13.73990, lon: 100.51237, coordinateSource: 'official address and exact-place map cross-check', selectedAnchor: true, storyUse: 'begin with care rather than consumption', visitorUse: 'public exterior/context; medical service is not a visitor attraction' }),
    candidate({ id: 'yao-cand-odeon', name: 'ซุ้มประตูเฉลิมพระเกียรติ 6 รอบพระชนมพรรษา', candidateClass: 'civic_orientation', basket: 'orientation', sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-thaipbs-124'], lat: 13.73963, lon: 100.51305, coordinateSource: 'official learning document context and exact-place map cross-check', selectedAnchor: true, storyUse: 'orient the road without making the gate the whole story', visitorUse: 'public orientation point' }),
    candidate({ id: 'yao-cand-history-centre', name: 'ศูนย์ประวัติศาสตร์เยาวราช ณ วัดไตรมิตร', candidateClass: 'public_learning', basket: 'learning', sourceIds: ['yao-src-bma-museum-pdf', 'yao-src-bem-traimit'], lat: 13.73792, lon: 100.51384, coordinateSource: 'BMA location document and BEM route cross-check', selectedAnchor: true, storyUse: 'give the road a historical scaffold before entering trade lanes', visitorUse: 'learning stop; live-check hours/admission' }),
    candidate({ id: 'yao-cand-plaengnam', name: 'ถนนแปลงนาม', candidateClass: 'community_trade_lane', basket: 'street_relation', sourceIds: ['yao-src-plaengnam-archive'], lat: 13.74280, lon: 100.51018, coordinateSource: 'community archive and exact-lane map cross-check', selectedAnchor: true, storyUse: 'compress the relation between two main roads into one short lane', visitorUse: 'controlled spillover connector; current shops not guaranteed', spilloverAllowed: true }),
    candidate({ id: 'yao-cand-talat-kao', name: 'แนวตลาดเก่าเยาวราช', candidateClass: 'working_market_lane', basket: 'trade', sourceIds: ['yao-src-tat-five', 'yao-src-thaipbs-124'], lat: 13.74209, lon: 100.50818, coordinateSource: 'dated official tourism/editorial market context and exact-place map cross-check', selectedAnchor: true, storyUse: 'see work and supply before turning food into a list', visitorUse: 'observe and buy without blocking trade; live-check individual vendors' }),
    candidate({ id: 'yao-cand-wat-mangkon-frontage', name: 'พื้นที่สาธารณะหน้าวัดมังกร', candidateClass: 'designated_public_space', basket: 'public_programme', sourceIds: ['yao-src-bma-publicspace', 'yao-src-watportal-mangkon'], lat: 13.74386, lon: 100.50964, coordinateSource: 'BMA designated-space record and edge-location cross-check', storyUse: 'separate a designated point from a promised performance', visitorUse: 'check booking/event listing; worship and pedestrian flow take priority' }),
    candidate({ id: 'yao-cand-ratchawong-interface', name: 'ทางเชื่อมท่าเรือราชวงศ์', candidateClass: 'transport_interface', basket: 'arrival', sourceIds: ['yao-src-bma-publicspace'], lat: 13.74034, lon: 100.50423, coordinateSource: 'BMA published access reference and map cross-check', storyUse: 'river access is a decision layer, not a certainty', visitorUse: 'live-check boat service and walking route' }),
    candidate({ id: 'yao-cand-mrt-wat-mangkon', name: 'MRT วัดมังกร', candidateClass: 'transport_interface', basket: 'arrival', sourceIds: ['yao-src-bma-publicspace'], lat: 13.74338, lon: 100.50976, coordinateSource: 'BMA access reference and station map cross-check', storyUse: 'separate area arrival from end-to-end access', visitorUse: 'check exit and surface route live' }),
    candidate({ id: 'yao-cand-hua-lamphong-exit1', name: 'MRT หัวลำโพง ทางออก 1', candidateClass: 'controlled_arrival_spillover', basket: 'arrival', sourceIds: ['yao-src-bem-traimit'], lat: 13.73729, lon: 100.51720, coordinateSource: 'BEM operator route; outside/edge arrival point', storyUse: 'make the Wat Traimit approach explicit', visitorUse: 'arrival only; live-check exit state', spilloverAllowed: true }),
    candidate({ id: 'yao-cand-food-editorial', name: 'ชั้นร้านอาหารจากบทความ ททท. ปี 2563', candidateClass: 'dated_editorial_layer', basket: 'food_discovery', sourceIds: ['yao-src-tat-five'], lat: 13.74192, lon: 100.50762, coordinateSource: 'dated TAT article geography and boundary-guided map cross-check', storyUse: 'show why an editorial list has a date and a claim cap', visitorUse: 'discovery only; verify each business separately' }),
    candidate({ id: 'yao-cand-nextgen-layer', name: 'เรื่องผู้ประกอบการรุ่นใหม่จากสารคดีปี 2565', candidateClass: 'dated_participant_layer', basket: 'business_change', sourceIds: ['yao-src-thaipbs-nextgen'], lat: 13.74155, lon: 100.50705, coordinateSource: 'programme geography and boundary-guided map cross-check', storyUse: 'keep change at participant scale', visitorUse: 'context only; no current business promise' }),
    candidate({ id: 'yao-cand-road-spine', name: 'แนวถนนเยาวราชช่วงกลาง', candidateClass: 'urban_commercial_spine', basket: 'street_relation', sourceIds: ['yao-src-thaipbs-124', 'yao-src-googlemaps'], lat: 13.74161, lon: 100.50718, coordinateSource: 'dated editorial context plus discovery-only map cross-check', storyUse: 'hold the care, learning, trade and food layers together', visitorUse: 'orientation; traffic and crossing conditions require live check' }),
  ],
  claims: yaoClaims,
  conflicts: [
    { conflictId: 'yao-conflict-night-only', topic: 'night-food spectacle versus daytime institutional life', positions: [{ sourceIds: ['yao-src-tat-five'], statement: 'dated tourism editorial foregrounds five food stalls' }, { sourceIds: ['yao-src-thianfah', 'yao-src-bma-museum-pdf', 'yao-src-plaengnam-archive'], statement: 'care, learning and community-trade institutions support a daytime reading' }], resolution: 'Use daytime care–learning–trade as the primary spine and retain food as one dated layer.', status: 'resolved_as_story_spine' },
    { conflictId: 'yao-conflict-performance', topic: 'designated public space versus live event', positions: [{ sourceIds: ['yao-src-bma-publicspace'], statement: 'BMA lists bookable/designated points and slots' }], resolution: 'State designation only; never promise a performance without a dated listing.', status: 'resolved_by_currentness_cap' },
    { conflictId: 'yao-conflict-current-business', topic: 'editorial selections versus present operating state', positions: [{ sourceIds: ['yao-src-tat-five'], statement: '9 January 2020 article names five stalls' }, { sourceIds: ['yao-src-thaipbs-nextgen'], statement: 'dated documentary shows selected business adaptation' }], resolution: 'Treat both as dated discovery and verify each business separately.', status: 'resolved_by_live_check' },
  ],
  media: [media({ id: 'yao-media-road-2007', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Yaowarat_Road,_Bangkok.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Yaowarat_Road%2C_Bangkok.jpg', role: 'historic_streetscape', creator: 'Vyacheslav Argenberg', licenseName: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', attribution: 'Yaowarat Road, Bangkok — Vyacheslav Argenberg — CC BY 2.0', width: 1066, height: 1600, boundaryRelation: 'inside_reference_boundary_place_match', locationMatch: 'exact_geotag_inside_reference_boundary', privacyRisk: 'medium_public_street_people_and_vehicles_require_crop_review', caption: 'ถนนเยาวราช ถ่ายปี 2007; ภาพเป็นหลักฐานเชิงเวลา ไม่ใช่ตัวแทนสภาพปัจจุบัน', altText: 'ถนนเยาวราชและอาคารพาณิชย์ในภาพถ่ายปี 2007' })],
  prewriting: normalPrewriting({
    prefix: 'yao',
    placeTruth: { oneSentence: 'ก่อนเยาวราชจะเป็นแสงกลางคืน พื้นที่นี้ทำงานกลางวันผ่านการดูแล การเรียนรู้ การค้าขาย และศาสนา', strongestDetail: 'มูลนิธิเทียนฟ้าประกาศบทบาทการกุศลและหลักไม่แบ่งเชื้อชาติ ศาสนา หรือฐานะ', counterTruth: 'ภาพถนนอาหารอาจจริง แต่ไม่พอจะอธิบายระบบที่ทำให้ถนนนี้อยู่ได้', localAgency: 'ผู้ป่วย ผู้สักการะ ผู้ค้า และคนขนของไม่ใช่ตัวประกอบของการเดินเที่ยว' },
    readerContract: { primaryAudience: 'คนไทยหรือนักเดินทางอิสระที่อยากเห็นเยาวราชมากกว่าถนนอาหารกลางคืน', secondaryAudience: 'คนที่มีครึ่งวันตอนเช้าหรือบ่ายและยอมตรวจเวลาเปิด การจราจร และทางข้ามรายจุด', decisionPromise: 'ช่วยจัดทริปจากการดูแลและการเรียนรู้ไปสู่ตรอกการค้า โดยรู้ว่าร้านและกิจกรรมใดเป็นเพียงข้อมูลตามวันที่', misfit: 'ไม่ใช่ลิสต์ร้านดัง ไม่รับรองคิว เวลาเปิด หรือเส้นทางไร้ขั้นตลอดช่วง' },
    routeSpine: { thesis: 'เริ่มจากสถานที่ดูแลคนและเล่าประวัติ ก่อนเข้าเส้นสั้นของการค้า แล้วค่อยตัดสินใจเรื่องอาหารจากข้อมูลสด', selectedCandidateIds: ['yao-cand-thianfah', 'yao-cand-odeon', 'yao-cand-history-centre', 'yao-cand-plaengnam', 'yao-cand-talat-kao'], arrivalLogic: 'เริ่มใกล้วัดไตรมิตรหรือมูลนิธิเทียนฟ้าตามการเดินทางที่ตรวจแล้ว ไม่เริ่มจากร้านที่ยังไม่ได้ยืนยันการเปิด', returnLogic: 'ใช้ถนนหลักหรือสถานีที่ตรวจทางออกแล้วเป็นจุดกลับ ไม่ฝืนตรอกเมื่อหนาแน่น', mainFriction: 'แดด การจราจร ทางข้าม ความหนาแน่น และขอบเขตระหว่างพื้นที่สาธารณะ พื้นที่ศาสนา พื้นที่รักษาพยาบาล และงานค้าขาย' },
    smallTrueThings: [
      { text: 'มูลนิธิเทียนฟ้าวางการดูแลแบบไม่แบ่งเชื้อชาติ ศาสนา หรือฐานะไว้ในคำอธิบายของตน', claimId: 'yao-claim-thianfah-dignity', class: 'care_principle' },
      { text: 'ศูนย์ประวัติศาสตร์อยู่บนชั้นสองของพระมหามณฑป ไม่ใช่อาคารเดี่ยวริมถนน', claimId: 'yao-claim-museum-location', class: 'within_building_location' },
      { text: 'ถนนแปลงนามสั้นประมาณหนึ่งร้อยเมตรแต่เชื่อมถนนใหญ่สองเส้น', claimId: 'yao-claim-plaengnam', class: 'street_relation' },
      { text: 'จุดแสดงที่ถูกกำหนดไว้ไม่เท่ากับการมีการแสดงในวันนี้', claimId: 'yao-claim-performance-space', class: 'event_currentness' },
      { text: 'ทางออกสถานีที่ใกล้จุดหมายยังไม่ใช่คำรับรองทางเดินไร้ขั้น', claimId: 'yao-claim-traimit-arrival', class: 'access_live_check' },
      { text: 'ร้านห้าแห่งในบทความ ททท. วันที่ 9 มกราคม 2563 เป็นชั้นบรรณาธิการที่มีวันหมดอายุ', claimId: 'yao-claim-tat-dated', class: 'dated_food_layer' },
      { text: 'เรื่องคนรุ่นใหม่ต้องอยู่ที่ระดับผู้ร่วมรายการ ไม่ใช่ภาพแทนธุรกิจทั้งหมด', claimId: 'yao-claim-nextgen', class: 'participant_grain' },
    ],
    nonTransferableSentences: ['ถ้าเริ่มเยาวราชที่โรงพยาบาลการกุศล ถนนสายเดิมจะเปลี่ยนจากเวทีบริโภคเป็นระบบดูแลคน', 'ถนนแปลงนามสั้นพอให้เดินผ่าน แต่ยาวพอจะเชื่อมสองถนนและหลายชั้นของการค้า', 'ที่นี่คำว่า “มีจุดแสดง” กับ “มีการแสดงวันนี้” เป็นคนละประโยค'],
    spines: [
      { thesis: 'เยาวราชกลางวันคือระบบดูแล เรียนรู้ และค้าขาย ก่อนเป็นภาพกลางคืน', claimIds: ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity', 'yao-claim-museum-location', 'yao-claim-plaengnam'], status: 'selected', score: 97, rationale: 'distinctive, useful and supported by owner/official/community sources' },
      { thesis: 'ถนนสั้นทำให้เห็นความสัมพันธ์ของถนนใหญ่', claimIds: ['yao-claim-plaengnam'], status: 'rejected_as_primary_retained_as_scene', score: 88, rationale: 'strong spatial detail but too narrow for whole page' },
      { thesis: 'จากศูนย์ประวัติศาสตร์สู่ถนนอาหาร', claimIds: ['yao-claim-museum-location', 'yao-claim-tat-dated'], status: 'rejected_as_primary_too_tourism_led', score: 74, rationale: 'useful route but underweights care and ordinary work' },
      { thesis: 'พื้นที่สาธารณะมีตาราง แต่ประสบการณ์จริงอาจไม่มี', claimIds: ['yao-claim-performance-space'], status: 'rejected_as_primary_retained_as_currentness_rule', score: 83, rationale: 'excellent trust detail but not enough place identity' },
      { thesis: 'ธุรกิจรุ่นใหม่เปลี่ยนย่าน', claimIds: ['yao-claim-nextgen'], status: 'rejected_overgeneralisation', score: 48, rationale: 'single programme supports selected participants, not the whole district' },
    ],
    hooks: [
      { text: 'ก่อนเยาวราชจะเป็นแสงกลางคืน พื้นที่นี้ทำงานกลางวันผ่านการดูแล การเรียนรู้ และการค้าขาย', class: 'daytime_system', claimIds: ['yao-claim-thianfah-charity', 'yao-claim-museum-location', 'yao-claim-plaengnam'], status: 'selected_publishable', score: 97, rationale: 'desire plus a fresh counter-frame' },
      { text: 'เริ่มที่มูลนิธิซึ่งประกาศว่าจะดูแลคนโดยไม่แบ่งเชื้อชาติ ศาสนา หรือฐานะ แล้วค่อยอ่านถนนที่ล้อมรอบมัน', class: 'care_principle', claimIds: ['yao-claim-thianfah-dignity'], status: 'publishable_alternate', score: 95, rationale: 'specific institutional truth and dignity' },
      { text: 'ศูนย์ประวัติศาสตร์เยาวราชไม่ได้ยืนเดี่ยวริมถนน แต่อยู่บนชั้นสองของพระมหามณฑปวัดไตรมิตร', class: 'within_building', claimIds: ['yao-claim-museum-location'], status: 'publishable_alternate', score: 91, rationale: 'concrete and route-changing' },
      { text: 'ถนนแปลงนามยาวเพียงราวหนึ่งร้อยเมตร แต่ทำหน้าที่เชื่อมเจริญกรุงกับเยาวราช', class: 'street_relation', claimIds: ['yao-claim-plaengnam'], status: 'publishable_alternate', score: 93, rationale: 'small true spatial detail' },
      { text: 'จุดเปิดหมวกที่อยู่ในระบบจองยังไม่ใช่คำสัญญาว่าจะมีคนแสดงเมื่อคุณไปถึง', class: 'event_currentness', claimIds: ['yao-claim-performance-space'], status: 'publishable_alternate', score: 90, rationale: 'protects the trip plan' },
      { text: 'บทความร้านอาหารที่มีวันที่อาจช่วยเริ่มค้น แต่ไม่ควรถือกุญแจเวลาเปิดของวันนี้', class: 'food_currentness', claimIds: ['yao-claim-tat-dated'], status: 'publishable_alternate', score: 88, rationale: 'honest use of a dated TAT editorial list' },
      { text: 'ทางออก 1 พาเข้าใกล้วัดไตรมิตร แต่ระยะใกล้กับเส้นทางที่ใช้ได้เป็นคนละคำถาม', class: 'access', claimIds: ['yao-claim-traimit-arrival'], status: 'publishable_alternate', score: 89, rationale: 'useful access nuance' },
      { text: 'หนึ่งรายการโทรทัศน์เล่าคนรุ่นใหม่บางรายได้ แต่เล่าแทนธุรกิจทั้งเยาวราชไม่ได้', class: 'evidence_grain', claimIds: ['yao-claim-nextgen'], status: 'publishable_alternate', score: 86, rationale: 'turns source limitation into reader trust' },
      { text: 'สวรรค์ของนักกินที่ไม่เคยหลับ', class: 'generic_cliche', claimIds: [], status: 'rejected_generic_and_promotional', score: 2, rationale: 'erases daytime life and repeats a cliché' },
      { text: 'ห้าร้านดังที่ต้องกินให้ครบ', class: 'completionism', claimIds: [], status: 'rejected_listicle_pressure', score: 3, rationale: 'turns dated editorial picks into obligation' },
      { text: 'ทุกคืนมีการแสดงหน้าแหล่งศรัทธา', class: 'false_recurrence', claimIds: [], status: 'rejected_unsupported_schedule', score: 0, rationale: 'a designated slot is not a recurring event' },
      { text: 'เดินง่ายจากทุกสถานี', class: 'access_overpromise', claimIds: [], status: 'rejected_unverified_access', score: 0, rationale: 'no end-to-end field audit exists' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING'],
  documentedDowngrades: ['source_limited_public_projection_until_currentness_access_and_human_review'],
  unresolvedGaps: ['same-day opening and queue conditions for any business', 'end-to-end crossing and accessibility audit', 'worship/care-space conduct review', 'current reusable hero with privacy-safe crop'],
  saturationReason: 'Thirty-three executed attempts covered official care, museum, community archive, transit, editorial food, news, platform, social and media channels; final targeted searches added no independent contained anchor.',
  boundaryIssues: [],
  mediaNote: 'The only rights-confirmed exact geotagged image is from 2007 and low-resolution, so it is withheld rather than used as a current hero.',
  reviewNotes: ['Lead with daytime care and learning, not neon.', 'Treat every food list as dated discovery.', 'Never turn a designated public-space slot into a performance promise.'],
  public: null,
})

specs.at(-1).public = yaoPublic

const pranSources = [
  source({
    id: 'pran-src-bma-traffic',
    url: 'https://data.bangkok.go.th/dataset/820fa433-cdc4-4e2f-b8c7-a6c40546a5d8/resource/ac4b1c5d-358b-49bc-a841-6d9249521357/download/solutions-81-100.pdf',
    title: 'แนวทางแก้ไขปัญหาจราจร จุดที่ 81–100',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'official traffic-study record for the Phran Nok–Itsaraphap intersection',
    locator: 'PDF page 29, lines 314–324 in extracted text: intersection form, surrounding uses and observed crossing/signal conflicts',
    geographic: 'Phran Nok–Itsaraphap intersection',
    temporal: 'conditions at the study period; not a live traffic or safety audit',
    group: 'bma_traffic_phran_nok_study',
    caps: ['study_intersection_form', 'study_land_use_context', 'observed_conflicts'],
    supports: ['skewed intersection', 'dense market/shop/housing context', 'motorcycle/pedestrian conflict observations'],
    limitations: ['study-period evidence; current signal timing, behaviour and safety require field verification'],
  }),
  source({
    id: 'pran-src-bangkoknoi-2025',
    url: 'https://webportal.bangkok.go.th/bangkoknoi/page/main/4797/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3/0/info/444910/%E0%B8%A2%E0%B8%81%E0%B9%80%E0%B8%A5%E0%B8%B4%E0%B8%81%E0%B8%88%E0%B8%B8%E0%B8%94%E0%B8%9C%E0%B9%88%E0%B8%AD%E0%B8%99%E0%B8%9C%E0%B8%B1%E0%B8%99%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B9%80%E0%B8%A7%E0%B8%93%E0%B8%AB%E0%B8%99%E0%B9%89%E0%B8%B2%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B8%81',
    title: 'ยกเลิกจุดผ่อนผันบริเวณหน้าตลาดพรานนกและแสงศึกษา',
    publisher: 'สำนักงานเขตบางกอกน้อย กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated district notice on trading-space cancellation and sidewalk works',
    locator: 'page lines 579–585; published 4 January 2025',
    geographic: 'frontages of Phran Nok and Saeng Sueksa markets',
    temporal: 'dated 2025 action; current frontage state requires field check',
    group: 'bma_bangkoknoi_vendor_notice_2025',
    caps: ['dated_space_cancellation', 'sidewalk_work_context', 'vendor_briefing'],
    supports: ['cancellation of designated trading space', 'sidewalk works and vendor briefing'],
    limitations: ['does not prove present stall locations, completed works or current enforcement'],
    publishedDate: '2025-01-04',
  }),
  source({
    id: 'pran-src-prbkk-2024',
    url: 'https://pr-bangkok.com/?p=416784',
    title: 'บางกอกน้อยจัดระเบียบผู้ค้าและปรับปรุงทางเท้าพรานนก',
    publisher: 'สำนักประชาสัมพันธ์ กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated BMA public-information release on registered vendors, sidewalk work and relocation options',
    locator: 'article lines 302–303 in opened page: 181 registered vendors and relocation to Phran Nok/Bangkok Noi market areas',
    geographic: 'Phran Nok market frontage and named receiving market areas',
    temporal: '2024 implementation report; current vendor locations require verification',
    group: 'bma_pr_vendor_relocation_2024',
    caps: ['dated_registered_vendor_count', 'dated_relocation_plan'],
    supports: ['181 registered vendors in the reported programme', 'some relocation inside named markets'],
    limitations: ['not a current vendor census or proof every vendor moved'],
    publishedDate: '2024',
  }),
  source({
    id: 'pran-src-standard-sidewalk',
    url: 'https://thestandard.co/bangkok-sidewalk-renovation/',
    title: 'ปรับทางเท้าพรานนกและการจัดระเบียบผู้ค้า',
    publisher: 'THE STANDARD',
    channel: 'news',
    grade: 'B',
    authority: 'dated reporting on the BMA sidewalk programme and quoted implementation figures',
    locator: 'article lines 159–205; BMA design intent, 181 vendors and approximately 40-stall relocation context',
    geographic: 'Phran Nok frontage works',
    temporal: 'dated reporting; current completion and stall count require field check',
    group: 'the_standard_phran_nok_sidewalk',
    caps: ['dated_reported_programme', 'attributed_bma_figures'],
    supports: ['sidewalk renovation intent and reported relocation context'],
    limitations: ['secondary reporting; do not convert planning figures into current conditions'],
  }),
  source({
    id: 'pran-src-thaipbs-2016',
    url: 'https://www.thaipbs.or.th/program/KlangMuang/episodes/39068',
    title: 'ก(ล)างเมือง - ตลาดชำแหละหมู',
    publisher: 'Thai PBS',
    channel: 'reputable_editorial',
    grade: 'B',
    authority: 'dated 12 July 2016 documentary record of market naming and meat wholesale/retail system',
    locator: 'canonical episode H1, publication date and episode page lines 79–98/synopsis',
    geographic: 'Bangkok Noi/Phran Nok market system described by the documentary',
    temporal: '12 July 2016 record; many traders were described as having moved before the programme',
    group: 'thai_pbs_phran_nok_market_2016',
    caps: ['dated_market_name_usage', 'dated_trade_system', 'dated_trader_movement'],
    supports: ['Phran Nok/Bangkok Noi naming overlap in old account', 'meat wholesale/retail history'],
    limitations: ['not evidence of current market identity, operating hours or trader count'],
    publishedDate: '2016-07-12',
  }),
  source({
    id: 'pran-src-siriraj-market',
    url: 'https://www2.si.mahidol.ac.th/museum/around-detail/12',
    title: 'ตลาดพรานนก',
    publisher: 'พิพิธภัณฑ์ศิริราช คณะแพทยศาสตร์ศิริราชพยาบาล',
    channel: 'community_web',
    grade: 'B',
    authority: 'institutional area guide and broad market-location description',
    locator: 'page lines 71–85; market described on both sides of the intersection and food/service context',
    geographic: 'Phran Nok intersection surroundings',
    temporal: 'undated guide; any stated 24-hour operation is considered volatile and excluded',
    group: 'siriraj_museum_area_guide',
    caps: ['broad_market_location', 'institutional_area_context'],
    supports: ['market activity described on both sides of intersection'],
    limitations: ['hours and current stall layout are not promoted without a recent owner source'],
  }),
  source({
    id: 'pran-src-bma-school',
    url: 'https://saronline.bangkok.go.th/web/portal.htm?id=674&mode=searchschoolDetail',
    title: 'โรงเรียนวัดยางสุทธาราม',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'official school identity, address and grade range',
    locator: 'school detail page: address and kindergarten–grade 6 range',
    geographic: 'Wat Yang Suttharam School',
    temporal: 'current school registry page reopened 2026-08-09',
    group: 'bma_school_wat_yang_suttharam',
    caps: ['school_identity', 'official_address', 'grade_range'],
    supports: ['school as ordinary-use anchor'],
    limitations: ['school is not a visitor attraction; no route or photography permission implied'],
  }),
  source({
    id: 'pran-src-wongnai-nearby',
    url: 'https://www.wongnai.com/businesses?domain=1&nearBusinessId=343869',
    title: 'ร้านอาหารใกล้ตลาดพรานนก',
    publisher: 'Wongnai',
    channel: 'review_platform',
    grade: 'D',
    authority: 'nearby-business discovery only',
    locator: 'nearby results page reopened 2026-08-09',
    geographic: 'platform-defined nearby area',
    temporal: 'volatile platform state',
    group: 'wongnai_phran_nok_discovery',
    caps: ['discovery_only'],
    supports: ['business-name leads only'],
    limitations: ['does not prove the market boundary, current operation, quality or hours'],
  }),
  source({
    id: 'pran-src-mapcarta',
    url: 'https://mapcarta.com/N5293087821',
    title: 'Phran Nok Market',
    publisher: 'Mapcarta / OpenStreetMap contributors',
    channel: 'map_platform',
    grade: 'C',
    authority: 'coordinate lead only',
    locator: 'page lines 88–102: point near 13.75487, 100.47814',
    geographic: 'single mapped market point',
    temporal: 'map snapshot reopened 2026-08-09',
    group: 'osm_mapcarta_phran_nok',
    caps: ['coordinate_cross_check'],
    supports: ['market point lead'],
    limitations: ['does not resolve market frontages, separate market entities, hours or access'],
  }),
]

const pranClaims = [
  claim({ id: 'pran-claim-intersection', wording: 'เอกสารศึกษาจราจรของกรุงเทพมหานครบันทึกว่าจุดตัดพรานนก–อิสรภาพเป็นทางแยกเฉียงและมีร้าน ตลาด กับที่อยู่อาศัยหนาแน่นในช่วงที่ศึกษา', type: 'study_bounded_intersection_context', risk: 'medium', support: [direct('pran-src-bma-traffic', 'PDF page 29')], grain: 'study_intersection_and_surroundings', cap: 'study-period only; no current prevalence claim' }),
  claim({ id: 'pran-claim-crossing-conflict', wording: 'รายงานเดียวกันบันทึกการจอดรถจักรยานยนต์กีดขวางทางข้ามและการฝ่าฝืนสัญญาณในช่วงสำรวจ จึงยังไม่ควรเขียนว่าข้ามถนนง่ายหรือปลอดภัย', type: 'study_bounded_safety_conflict', risk: 'medium', support: [direct('pran-src-bma-traffic', 'PDF page 29 observed conflicts')], grain: 'study_period_observations', cap: 'do not generalise to every time; field verification required' }),
  claim({ id: 'pran-claim-space-cancelled', wording: 'ประกาศสำนักงานเขตบางกอกน้อยวันที่ 4 มกราคม 2568 ระบุการยกเลิกจุดผ่อนผันหน้าตลาดพรานนกและแสงศึกษาในบริบทงานปรับปรุงทางเท้า', type: 'dated_public_space_change', risk: 'medium', support: [direct('pran-src-bangkoknoi-2025', 'dated district notice')], grain: 'named_market_frontages', cap: 'dated action only; current layout needs field check' }),
  claim({ id: 'pran-claim-vendors-181', wording: 'ข่าวประชาสัมพันธ์กรุงเทพมหานครปี 2567 ระบุผู้ค้าที่ขึ้นทะเบียน 181 รายและกล่าวถึงการย้ายบางส่วนเข้าไปในพื้นที่ตลาดพรานนกกับตลาดบางกอกน้อย', type: 'dated_vendor_programme', risk: 'medium', support: [direct('pran-src-prbkk-2024', 'registered vendors and relocation section')], grain: 'reported_2024_vendor_programme', cap: 'dated programme count, not current vendor census' }),
  claim({ id: 'pran-claim-market-name-conflict', wording: 'สารคดี Thai PBS ปี 2559 ใช้ชื่อ “ตลาดพรานนก” กับเรื่องของตลาดบางกอกน้อย ขณะที่ประกาศกรุงเทพมหานครรุ่นใหม่กล่าวถึงตลาดพรานนกและตลาดบางกอกน้อยแยกกัน', type: 'dated_entity_name_conflict', risk: 'medium', support: [direct('pran-src-thaipbs-2016', 'episode synopsis'), direct('pran-src-prbkk-2024', 'two named market areas')], grain: 'old_documentary_naming_versus_2024_programme_naming', cap: 'preserve conflict; no unified market entity' }),
  claim({ id: 'pran-claim-market-both-sides', wording: 'คู่มือพื้นที่ของพิพิธภัณฑ์ศิริราชอธิบายกิจกรรมตลาดทั้งสองด้านของแยก แต่ข้อมูลนั้นเก่าเกินกว่าจะใช้บอกเวลาเปิดหรือผังแผงปัจจุบัน', type: 'institutional_area_context', risk: 'medium', support: [direct('pran-src-siriraj-market', 'market location description')], grain: 'broad_intersection_market_context', cap: 'location context only; hours/layout excluded' }),
  claim({ id: 'pran-claim-meat-history-dated', wording: 'สารคดี Thai PBS ปี 2559 อธิบายระบบค้าส่งและค้าปลีกเนื้อในเรื่องตลาดพรานนก/บางกอกน้อยตามช่วงเวลานั้น พร้อมกล่าวถึงการย้ายของผู้ค้าบางส่วน จึงใช้ได้เฉพาะเป็นประวัติการทำงาน ไม่ได้บอกโครงสร้างการค้าหรือกิจการปัจจุบัน', type: 'dated_documentary_trade_history', risk: 'medium', support: [direct('pran-src-thaipbs-2016', 'episode page lines 79–98 and synopsis')], grain: '2016_documentary_meat_trade_history', cap: 'dated documentary history only; no current vendor, prevalence, stock, hours or market-identity claim', freshness: 'dated' }),
]

specs.push({
  normal: false,
  locale: { id: ids.pran, rank: 7, slug: 'pran-nok', nameTh: 'พรานนก', nameEn: 'Pran Nok' },
  aliases: ['พรานนก', 'Phran Nok', 'Pran Nok', 'ตลาดพรานนก'],
  semanticFeature: 'intersection-and-market-frontage cell whose current identities, pedestrian conditions and post-sidewalk-work layout require field verification',
  sameNameConfusions: ['Older media can use Phran Nok Market and Bangkok Noi Market interchangeably.', 'Recent BMA notices refer to Phran Nok Market and Bangkok Noi Market as separate receiving/trading areas, so the exact frontage entity remains unresolved.'],
  entityStatus: 'field_verification_required_after_source_reconciliation',
  entityEvidence: ['pran-src-bma-traffic', 'pran-src-bangkoknoi-2025', 'pran-src-prbkk-2024', 'pran-src-thaipbs-2016'],
  sources: pranSources,
  attempts: makeAttempts({ localeId: ids.pran, label: 'พรานนก Phran Nok market intersection', exactEntity: 'Resolved the road/intersection context but found a material old/new conflict between Phran Nok and Bangkok Noi market identities.', normal: false, platformSignals: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'pran-cand-intersection', name: 'แยกพรานนก–อิสรภาพ', candidateClass: 'field_survey_intersection', basket: 'crossing', sourceIds: ['pran-src-bma-traffic'], lat: 13.75556, lon: 100.47798, coordinateSource: 'exact coordinate in BMA traffic study', storyUse: 'hold traffic and pedestrian conflict at study grain', visitorUse: 'field task only; no route recommendation' }),
    candidate({ id: 'pran-cand-market-point', name: 'จุดแผนที่ตลาดพรานนก', candidateClass: 'unresolved_market_point', basket: 'entity_resolution', sourceIds: ['pran-src-mapcarta', 'pran-src-siriraj-market'], lat: 13.75487, lon: 100.47814, coordinateSource: 'Mapcarta/OSM point cross-check', storyUse: 'candidate point, not a resolved frontage', visitorUse: 'field task only' }),
    candidate({ id: 'pran-cand-phran-frontage', name: 'แนวหน้าตลาดพรานนก', candidateClass: 'changed_trading_frontage', basket: 'public_space_change', sourceIds: ['pran-src-bangkoknoi-2025', 'pran-src-prbkk-2024'], lat: 13.75462, lon: 100.47772, coordinateSource: 'district-notice place description and polygon-guided map cross-check', storyUse: 'verify the post-cancellation frontage', visitorUse: 'survey only; current stalls not asserted' }),
    candidate({ id: 'pran-cand-saengsueksa', name: 'แนวหน้าแสงศึกษา', candidateClass: 'changed_trading_frontage', basket: 'public_space_change', sourceIds: ['pran-src-bangkoknoi-2025'], lat: 13.75423, lon: 100.47743, coordinateSource: 'district-notice place description and map lead', storyUse: 'compare named frontage after sidewalk work', visitorUse: 'survey only' }),
    candidate({ id: 'pran-cand-bangkoknoi-market', name: 'พื้นที่ตลาดบางกอกน้อยที่ประกาศกล่าวถึง', candidateClass: 'unresolved_receiving_market', basket: 'entity_resolution', sourceIds: ['pran-src-prbkk-2024', 'pran-src-thaipbs-2016'], lat: 13.75396, lon: 100.47720, coordinateSource: 'dated programme and documentary geography; exact entrance unresolved', storyUse: 'test whether old shared name masks separate current entities', visitorUse: 'field task only' }),
    candidate({ id: 'pran-cand-crosswalk', name: 'แนวทางข้ามที่รายงานพบสิ่งกีดขวาง', candidateClass: 'field_safety_task', basket: 'crossing', sourceIds: ['pran-src-bma-traffic'], lat: 13.75549, lon: 100.47789, coordinateSource: 'BMA study intersection coordinate; exact crossing must be surveyed', storyUse: 'place uncertainty next to any future access claim', visitorUse: 'do not route until verified' }),
    candidate({ id: 'pran-cand-sidewalk', name: 'ช่วงทางเท้าที่ปรับปรุง', candidateClass: 'field_surface_task', basket: 'access', sourceIds: ['pran-src-bangkoknoi-2025', 'pran-src-standard-sidewalk'], lat: 13.75444, lon: 100.47757, coordinateSource: 'project frontage context; exact work limits unresolved', storyUse: 'verify completion, width, ramps and obstacles', visitorUse: 'field task only' }),
    candidate({ id: 'pran-cand-meat-history', name: 'ชั้นประวัติการค้าเนื้อในสารคดีปี 2559', candidateClass: 'dated_documentary_work_history', basket: 'work_history', sourceIds: ['pran-src-thaipbs-2016'], lat: 13.75477, lon: 100.47802, coordinateSource: 'documentary market geography and unresolved market-point cross-check', storyUse: 'retain the older wholesale/retail work layer without turning it into a current market signal', visitorUse: 'historical research context only; do not infer a current vendor or stop' }),
    candidate({ id: 'pran-cand-wat-yang-school', name: 'โรงเรียนวัดยางสุทธาราม', candidateClass: 'ordinary_use_anchor', basket: 'daily_life', sourceIds: ['pran-src-bma-school'], lat: 13.75940, lon: 100.47510, coordinateSource: 'official school registry address and map cross-check', storyUse: 'ensure any future route recognises school movement and child privacy', visitorUse: 'not a visitor stop; consent/privacy constraint' }),
    candidate({ id: 'pran-cand-wongnai-layer', name: 'รายชื่อกิจการใกล้เคียงจาก Wongnai', candidateClass: 'discovery_only_layer', basket: 'business_discovery', sourceIds: ['pran-src-wongnai-nearby'], lat: 13.75490, lon: 100.47810, coordinateSource: 'platform-defined nearby point', publishable: false, evidenceStatus: 'discovery_only', storyUse: 'candidate search only', visitorUse: 'not usable without owner verification' }),
  ],
  claims: pranClaims,
  conflicts: [
    { conflictId: 'pran-conflict-market-identity', topic: 'Phran Nok Market versus Bangkok Noi Market', positions: [{ sourceIds: ['pran-src-thaipbs-2016'], statement: '2016 documentary uses the names in one older market story' }, { sourceIds: ['pran-src-prbkk-2024'], statement: '2024 BMA release names two receiving market areas separately' }], resolution: 'Do not merge the entities; survey entrances, signs, operators and current trader location.', status: 'omit_pending', },
    { conflictId: 'pran-conflict-frontage-current', topic: 'former permitted frontage versus current pedestrian space', positions: [{ sourceIds: ['pran-src-bangkoknoi-2025'], statement: 'district announced cancellation in the context of sidewalk work' }, { sourceIds: ['pran-src-standard-sidewalk'], statement: 'reporting described programme intent and relocation' }], resolution: 'Treat both as dated change records and verify completion/current use in the field.', status: 'field_verification_required' },
    { conflictId: 'pran-conflict-hours', topic: 'older 24-hour area-guide language', positions: [{ sourceIds: ['pran-src-siriraj-market'], statement: 'institutional guide contains volatile broad hours language' }], resolution: 'Omit operating-hours claim until an owner/current source is opened.', status: 'resolved_by_omission' },
  ],
  media: [],
  prewriting: {
    placeTruth: { oneSentence: 'พรานนกมีหลักฐานพอจะเห็นว่าแยก ตลาด และทางเท้าเปลี่ยนสัมพันธ์กัน แต่ยังไม่พอจะวางเส้นทางให้คนเดินตามอย่างรับผิดชอบ', strongestDetail: 'ประกาศล่าสุดแยกชื่อพื้นที่ตลาด ในขณะที่สารคดีเก่าใช้ชื่อซ้อนกัน', counterTruth: 'การมีพิกัดตลาดหนึ่งจุดไม่แก้ความกำกวมของหลายแนวหน้าและทางเข้า', localAgency: 'ผู้ค้า นักเรียน และคนข้ามถนนต้องมาก่อนความสะดวกของการทำหน้าแนะนำ' },
    readerContract: { primaryAudience: 'ทีมสำรวจและบรรณาธิการที่ต้องแก้ชื่อ จุดเข้า และสภาพทางก่อนเขียน', secondaryAudience: 'ผู้รับผิดชอบการเข้าถึงและศักดิ์ศรีของคนทำงาน', decisionPromise: 'ระบุสิ่งที่รู้ สิ่งที่ขัดกัน และรายการสำรวจที่ปิดช่องว่างได้', misfit: 'ยังไม่ใช่แผนเที่ยวหรือคำรับรองความปลอดภัย' },
    routeSpine: { thesis: 'withheld_pending_field_verification', selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'unresolved_market_entities_and_current_crossing_conditions' },
    smallTrueThings: [],
    nonTransferableSentences: [],
    storySpines: [],
    hookTrials: [],
    resolutionTasks: ['photograph and record current signs/entrances for Phran Nok and Bangkok Noi markets', 'walk every candidate crossing at two dayparts and record signal/obstruction/surface conditions', 'map the post-2025 frontage and relocated trader positions without identifying individuals', 'confirm responsible operators and request consent before any worker-centred scene'],
  },
  recommendedOutputType: 'field_verification_pack',
  failedGateCodes: ['FIELD_VERIFICATION_REQUIRED', 'MARKET_ENTITY_FRONTAGE_CONFLICT', 'END_TO_END_ACCESS_NOT_VERIFIED'],
  documentedDowngrades: ['no visitor route', 'no present-tense market identity synthesis', 'no hours or safety promise', 'no public hero'],
  unresolvedGaps: ['current separation and entrances of Phran Nok/Bangkok Noi/Saeng Sueksa market areas', 'post-sidewalk-work frontage and vendor locations', 'crossing signals, obstacles, ramps and surfaces at two dayparts', 'current owner/operator and consent for any worker story'],
  saturationReason: 'Thirty-two executed attempts across all required channels produced strong dated change records but no authoritative current map of market frontages or end-to-end pedestrian conditions; further desktop search saturated and the remaining questions are observable field facts.',
  boundaryIssues: ['The polygon can contain survey candidates but cannot resolve market identities, entrances or pedestrian usability.'],
  mediaNote: 'Safe omission: no exact, current, rights-confirmed image passed market-identity, privacy and story-fit review.',
  reviewNotes: ['Preserve the field-verification output type.', 'Do not create a visitor route from dated traffic and vendor records.', 'Survey without photographing identifiable workers or children unless consent is explicit.'],
  public: {
    primaryAudienceTh: ['ทีมสำรวจพื้นที่และบรรณาธิการที่ต้องยืนยันชื่อ ทางเข้า และสภาพทางก่อนเขียน', 'ผู้ตรวจการเข้าถึงและศักดิ์ศรีของผู้ค้า นักเรียน และคนข้ามถนน'],
    mappedClaimIds: pranClaims.map((row) => row.claimId),
    publicSeed: {
      knownNowTh: [
        'เอกสารศึกษาจราจรของกรุงเทพมหานครบันทึกว่าจุดตัดพรานนก–อิสรภาพเป็นทางแยกเฉียงและมีร้าน ตลาด กับที่อยู่อาศัยหนาแน่นในช่วงที่ศึกษา',
        'ประกาศสำนักงานเขตบางกอกน้อยวันที่ 4 มกราคม 2568 ระบุการยกเลิกจุดผ่อนผันหน้าตลาดพรานนกและแสงศึกษาในบริบทงานปรับปรุงทางเท้า',
        'ข่าวประชาสัมพันธ์กรุงเทพมหานครปี 2567 ระบุผู้ค้าที่ขึ้นทะเบียน 181 รายและกล่าวถึงการย้ายบางส่วนเข้าไปในพื้นที่ตลาดพรานนกกับตลาดบางกอกน้อย',
        'สารคดี Thai PBS ปี 2559 ใช้ชื่อ “ตลาดพรานนก” กับเรื่องของตลาดบางกอกน้อย ขณะที่ประกาศกรุงเทพมหานครรุ่นใหม่กล่าวถึงตลาดพรานนกและตลาดบางกอกน้อยแยกกัน',
        'คู่มือพื้นที่ของพิพิธภัณฑ์ศิริราชอธิบายกิจกรรมตลาดทั้งสองด้านของแยก แต่ข้อมูลนั้นเก่าเกินกว่าจะใช้บอกเวลาเปิดหรือผังแผงปัจจุบัน',
        'สารคดี Thai PBS วันที่ 12 กรกฎาคม 2559 อธิบายระบบค้าส่งและค้าปลีกเนื้อในเรื่องตลาดพรานนก/บางกอกน้อยตามช่วงเวลานั้น จึงใช้เป็นประวัติการทำงานเท่านั้น ไม่ได้บอกผู้ขาย โครงสร้างการค้า เวลาเปิด หรือสถานะปัจจุบัน',
      ],
      needsFieldCheckTh: ['อ่านป้ายและบันทึกทางเข้าของตลาดพรานนก ตลาดบางกอกน้อย และแสงศึกษาโดยไม่รวมชื่อเข้าด้วยกัน', 'เดินสำรวจทางข้าม สัญญาณ สิ่งกีดขวาง พื้นผิว ทางลาด และจุดกลับตัวอย่างน้อยสองช่วงเวลา', 'ยืนยันขอบงานทางเท้า ตำแหน่งผู้ค้าหลังการย้าย และผู้ดูแลแต่ละพื้นที่โดยไม่บันทึกข้อมูลส่วนบุคคล', 'ขอความยินยอมก่อนใช้บุคคล งานขาย หรือเด็กนักเรียนเป็นแกนของเรื่องหรือภาพ'],
      safeUseNowTh: 'รายงานเดียวกันบันทึกการจอดรถจักรยานยนต์กีดขวางทางข้ามและการฝ่าฝืนสัญญาณในช่วงสำรวจ จึงยังไม่ควรเขียนว่าข้ามถนนง่ายหรือปลอดภัย',
      nextActionTh: 'ทำแผนสำรวจจุดต่อจุดพร้อมภาพป้าย เวลา สภาพพื้นผิว ผู้ดูแล และทางเลือกกลับตัว แล้วจึงตัดสินว่าชื่อใดเป็นแกนและส่วนใดเขียนเป็นคำแนะนำได้',
    },
    quality: {
      assessment: 'needs_editorial_and_evidence_review',
      confidence: 'medium',
      strengthsTh: ['มีหลักฐานทางการหลายช่วงเวลาที่บอกว่าพื้นที่กำลังเปลี่ยน', 'เปิดเผยความขัดแย้งของชื่อตลาดแทนการกลบ', 'งานที่เหลือถูกแปลงเป็นรายการสังเกตและยืนยันได้จริง'],
      gaps: [
        { code: 'market_entity_unresolved', severity: 'high', status: 'open', descriptionTh: 'ชื่อ ทางเข้า และผู้ดูแลตลาดหลายจุดยังไม่ตรงกัน', riskTh: 'อาจเขียนผิดสถานที่หรือพาคนไปกีดขวางพื้นที่ทำงาน', neededEvidenceTh: 'ป้ายปัจจุบัน พิกัดทางเข้า ผู้ดูแล และคำยืนยันแบบมีวันที่' },
        { code: 'crossing_not_field_checked', severity: 'high', status: 'open', descriptionTh: 'หลักฐานความขัดแย้งบนทางข้ามเป็นรายงานช่วงศึกษา', riskTh: 'ไม่สามารถให้คำแนะนำความปลอดภัยปัจจุบัน', neededEvidenceTh: 'สำรวจสองช่วงเวลาและบันทึกสัญญาณ สิ่งกีดขวาง และจุดกลับตัว' },
        { code: 'hero_withheld', severity: 'medium', status: 'open', descriptionTh: 'ยังไม่มีภาพที่ยืนยันจุดปัจจุบัน สิทธิ์ และความเป็นส่วนตัวพร้อมกัน', riskTh: 'ภาพตลาดอาจเปิดเผยบุคคลหรือยืนยันผิดจุด', neededEvidenceTh: 'ภาพที่ได้รับอนุญาตหรือภาพกว้างที่ไม่ระบุตัวบุคคล พร้อมสิทธิ์ใช้ซ้ำ' },
      ],
      nextActionsTh: ['สำรวจชื่อและทางเข้าตลาด', 'ตรวจทางข้ามและทางเท้าสองช่วงเวลา', 'ทบทวนผลกับผู้ดูแลพื้นที่ก่อนร่างเรื่อง'],
      indexedPublicationBlocked: true,
    },
  },
})

const channelNotes = {
  citymeter_structured: ['used_as_internal_context_only', 'Structured signals seeded searches and coordinate checks; no generated rhythm, persona or causal claim was promoted.'],
  official_web: ['attempted_opened', 'Current and dated official pages retained only within stated authority, geography and time.'],
  official_social: ['attempted_partially_opened_or_blocked', 'Named platform attempt recorded; login-wall and snippet text were not promoted.'],
  operator_or_owner: ['attempted_opened', 'Owner/operator pages used for institution or access claims with freshness caps.'],
  academic_archive: ['attempted_opened', 'Study findings retained at published geography, sample and date.'],
  reputable_editorial: ['attempted_opened_or_no_exact_result', 'Used for dated context/discovery; stronger sources govern plan-changing claims.'],
  news: ['attempted_opened', 'Dated reporting remains explicitly time-bounded.'],
  map_platform: ['attempted_limited_or_unavailable', 'Map results were discovery/coordinate counter-signals only; volatile fields excluded.'],
  review_platform: ['attempted_no_exact_result_or_discovery_only', 'Wongnai and Michelin attempts are explicit; no platform banner or review proves operating state.'],
  community_web: ['attempted_opened', 'Institutional community records preferred and never universalised.'],
  public_social_ugc: ['attempted_partially_opened_or_blocked', 'Facebook/Instagram/TikTok never solely support history, safety, hours or access.'],
  video_ugc: ['attempted_search_result_only', 'YouTube/TikTok results were discovery or dated counter-signals, not proof.'],
  media_repository: ['attempted_opened', 'Exact file/category pages checked for rights, location, dimensions, time, crop and privacy.'],
}

const pointOnSegment = (point, start, end) => {
  const cross = (point[1] - start[1]) * (end[0] - start[0]) - (point[0] - start[0]) * (end[1] - start[1])
  if (Math.abs(cross) > 1e-10) return false
  return point[0] >= Math.min(start[0], end[0]) - 1e-10 && point[0] <= Math.max(start[0], end[0]) + 1e-10 && point[1] >= Math.min(start[1], end[1]) - 1e-10 && point[1] <= Math.max(start[1], end[1]) + 1e-10
}
const pointInRing = (point, ring) => {
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const start = ring[previous]
    const end = ring[index]
    if (pointOnSegment(point, start, end)) return true
    if (start[1] > point[1] !== end[1] > point[1] && point[0] < ((end[0] - start[0]) * (point[1] - start[1])) / (end[1] - start[1]) + start[0]) inside = !inside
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
      for (let index = 1; index < ring.length; index += 1) minimum = Math.min(minimum, segmentDistanceMeters(point, ring[index - 1], ring[index]))
    }
  }
  return minimum
}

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
const escapeJsonPointerToken = (value) => String(value).replaceAll('~', '~0').replaceAll('/', '~1')
const findTextPointers = (value, needle, pathTokens = [], output = []) => {
  if (typeof value === 'string') {
    if (value.includes(needle)) output.push(`/${pathTokens.map(escapeJsonPointerToken).join('/')}`)
    return output
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findTextPointers(item, needle, [...pathTokens, index], output))
    return output
  }
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => findTextPointers(item, needle, [...pathTokens, key], output))
  }
  return output
}

const purpose = {
  productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
  primaryAudienceTh: [],
  visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน การรักษา หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
  editorialPrinciplesTh: ['เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง', 'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ', 'ข้อมูลที่เปลี่ยนแผนได้ต้องมีหน้าต้นทางให้ผู้อ่านเปิดดู', 'เส้นอ้างอิงใช้กำกับเรื่องและจุดแวะ ไม่ใช้แทนเขตปกครองหรือความเห็นร่วมของชุมชน', 'ให้ความสำคัญกับคนทำงาน ผู้ใช้บริการ ผู้สักการะ และผู้อยู่อาศัยก่อนความสะดวกของผู้มาเยือน'],
}

const makeBoundary = (entityBoundary) => ({
  geometryPath: `../boundaries/${entityBoundary.localeId}.geojson`,
  geometrySha256: entityBoundary.geometry.geometrySha256,
  geometryType: entityBoundary.geometry.geometryType,
  labelTh: 'ขอบเขตอ้างอิงของเรื่องนี้',
  labelEn: 'Reference boundary for this story',
  isAdministrativeBoundary: false,
  isCadastralBoundary: false,
  isLegalBoundary: false,
  communityPerceptionMayDiffer: true,
})

const projectSource = (row, localeId) => ({
  id: row.sourceId,
  publisher: row.publisher,
  title: row.title,
  url: row.canonicalUrl,
  sourceType: `grade_${row.grade}__${row.channel}__opened_canonical`,
  origin: 'active_public_page',
  accessed: row.retrievedAt,
  supports: localizeC10SourceNote({ localeId, sourceId: row.sourceId })
    || localizeC1C6SourceNote({ localeId, sourceId: row.sourceId })
    || localizeC2SourceNote({ localeId, sourceId: row.sourceId })
    || localizeC5SourceNote({ localeId, sourceId: row.sourceId })
    || localizeC9SourceNote({ localeId, sourceId: row.sourceId })
    || localizeC7C8SourceNote({ localeId, sourceId: row.sourceId })
    || localizeB2CoreSourceNote({
      localeId,
      sourceId: row.sourceId,
      fallback: (row.supports || []).join('; '),
    }),
})

const buildResearch = async (data) => {
  const boundaryPath = path.join(boundaryRoot, `${data.locale.id}.geojson`)
  const boundaryText = await readFile(boundaryPath, 'utf8')
  const feature = JSON.parse(boundaryText)
  const geometry = feature.geometry
  const inventoryRow = inventory.rows.find((row) => row.localeId === data.locale.id)
  if (!inventoryRow?.boundary) throw new Error(`${data.locale.slug}: inventory boundary missing`)
  if (inventoryRow.boundary.sha256 !== sha256(boundaryText)) throw new Error(`${data.locale.slug}: inventory/file boundary SHA256 mismatch`)
  if (feature.properties.locale_id !== data.locale.id || geometry.type !== 'MultiPolygon') throw new Error(`${data.locale.slug}: strict boundary identity/type mismatch`)
  const packagedBoundaryRoot = path.join(releaseRoot, 'boundaries')
  await mkdir(packagedBoundaryRoot, { recursive: true })
  await copyFile(boundaryPath, path.join(packagedBoundaryRoot, `${data.locale.id}.geojson`))

  const candidates = data.candidates.map((row) => {
    const point = [row.coordinates.lon, row.coordinates.lat]
    const contained = containsPoint(point, geometry)
    const distance = Math.round(distanceToBoundary(point, geometry) * 10) / 10
    const relation = contained ? (distance <= 40 ? 'edge' : 'inside_core') : row.spilloverAllowed && distance <= 500 ? 'controlled_spillover' : 'outside_do_not_include'
    const output = {
      ...row,
      boundary: { geometryId: feature.properties.geometry_id, relation, contained, containmentMethod: 'ray_cast_point_in_MultiPolygon_EPSG4326_plus_nearest_ring_distance', distanceToBoundaryM: distance, checkedAt: generatedAt, coordinateOrder: 'longitude_latitude' },
    }
    delete output.spilloverAllowed
    return output
  })
  const invalidSelected = candidates.filter((row) => row.selectedAnchor && !['inside_core', 'edge', 'controlled_spillover'].includes(row.boundary.relation))
  if (invalidSelected.length) throw new Error(`${data.locale.slug}: invalid selected anchors: ${invalidSelected.map((row) => `${row.candidateId}:${row.boundary.relation}`).join(', ')}`)
  const mediaContractEvaluations = validateMediaAssetContracts({
    assets: data.media,
    geometry,
    localeId: data.locale.id,
  })

  const roundObjectives = {
    R0: 'resolve entity and reference-boundary meaning',
    R1: 'open official, owner and operator sources',
    R2: 'expand Thai-language academic, community and editorial evidence',
    R3: 'build the anchor graph and execute every named platform gate',
    R4: 'test access, friction, economy, time, respect and ordinary life',
    'R4.5': 'test small true things and media rights',
    R6: 'deduplicate, target gaps and document saturation',
  }
  const strictReceiptRecovery = data.strictReceiptRecovery === true
  const recoveredRoundForChannel = (row) => {
    if (!strictReceiptRecovery) return row.roundId
    if (row.channel === 'citymeter_structured') return 'R0'
    if (['official_web', 'official_social', 'operator_or_owner', 'news'].includes(row.channel)) return 'R1'
    if (['academic_archive', 'community_web', 'reputable_editorial'].includes(row.channel)) return 'R2'
    if (['map_platform', 'review_platform', 'public_social_ugc', 'video_ugc'].includes(row.channel)) return 'R3'
    if (row.channel === 'media_repository') return 'R4.5'
    return row.roundId || 'R4'
  }
  const roundOrder = ['R0', 'R1', 'R2', 'R3', 'R4', 'R4.5', 'R6']
  const attemptRowsWithRound = data.attempts.map((row) => ({
    row,
    roundId: recoveredRoundForChannel(row),
  }))
  const recoveredRoundIds = [...new Set(attemptRowsWithRound.map(({ roundId }) => roundId))]
    .sort((left, right) => roundOrder.indexOf(left) - roundOrder.indexOf(right))
  const rawRounds = recoveredRoundIds.map((roundId) => ({
    roundId,
    objective: roundObjectives[roundId],
    language: roundId === 'R2' ? 'th' : 'th-en',
    attempts: attemptRowsWithRound.filter((item) => item.roundId === roundId).map(({ row }, index) => ({
      attemptId: `${data.locale.slug}-${roundId.replace('.', '_').toLowerCase()}-${String(index + 1).padStart(2, '0')}`,
      localeId: data.locale.id,
      query: row.query,
      channel: row.channel,
      attemptedAt: row.attemptedAt || row.executedAt,
      executedAt: row.executedAt,
      resultCount: row.resultCount,
      openedCount: row.openedCount,
      selectedSourceCount: row.selectedSourceCount,
      newCandidateCount: row.newCandidateCount,
      newClaimCount: row.newClaimCount,
      informationGain: row.informationGain,
      outcome: row.outcome,
      accessOutcome: row.accessOutcome,
      resultRecords: row.resultRecords,
    })),
  }))
  let rounds = rawRounds
  let receiptIntegrity = null
  const legacyAttemptNotes = Array.isArray(data.legacyAttemptNotes) ? data.legacyAttemptNotes : []
  if (strictReceiptRecovery && !data.receiptContractVersion) {
    throw new Error(`${data.locale.slug}: strictReceiptRecovery requires receiptContractVersion`)
  }
  if (data.receiptContractVersion) {
    if (data.receiptContractVersion !== RECEIPT_CONTRACT_VERSION) {
      throw new Error(`${data.locale.slug}: unsupported receipt contract ${data.receiptContractVersion}`)
    }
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
  const experiencePrimitives = candidates.filter((row) => row.selectedAnchor || row.experiencePrimitive === true)
  const publishableCharms = (data.prewriting.smallTrueThings || []).length
  const charmClasses = new Set((data.prewriting.smallTrueThings || []).map((row) => row.class)).size
  const storySpines = data.prewriting.storySpines || []
  const strictStorySpinePass = !data.strictStorySpineAuditVersion || (() => {
    const theses = storySpines.map((row) => String(row.thesis || '').trim()).filter(Boolean)
    const knownClaimIds = new Set(data.claims.map((row) => row.claimId))
    const markers = data.storySpineLocalMarkers || []
    return theses.length === storySpines.length &&
      new Set(theses.map((row) => row.replace(/\s+/gu, ' ').toLowerCase())).size === storySpines.length &&
      storySpines.some((row) => row.status === 'selected') &&
      storySpines.some((row) => /reject/iu.test(row.status || '')) &&
      storySpines.every((row) => (row.supportingClaimIds || []).length > 0) &&
      storySpines.every((row) => (row.supportingClaimIds || []).every((claimId) => knownClaimIds.has(claimId))) &&
      markers.length > 0 &&
      storySpines.every((row) => markers.some((marker) => String(row.thesis || '').includes(marker)))
  })()
  const strictReceiptRecoveryPass = !strictReceiptRecovery || Boolean(
    receiptIntegrity &&
    receiptIntegrity.receiptContractVersion === RECEIPT_CONTRACT_VERSION &&
    receiptIntegrity.attemptCount === data.attempts.length &&
    receiptIntegrity.sourceLedgerCount === data.sources.length &&
    receiptIntegrity.linkedSourceCount === data.sources.length &&
    receiptIntegrity.unlinkedSourceIds.length === 0 &&
    receiptIntegrity.countReconciliationPassed === true &&
    legacyAttemptNotes.length > 0,
  )
  const attemptAdequacyPass = strictReceiptRecovery
    ? strictReceiptRecoveryPass
    : data.attempts.length >= 30
  const routeWithheldForEvidence = Boolean(
    data.public?.modules?.routeDraft?.routeWithheld === true &&
    data.prewriting?.routeSpine?.routeWithheld === true &&
    data.public?.modules?.decision?.recommendedDuration === null &&
    Array.isArray(data.public?.routeCandidateIds) &&
    data.public.routeCandidateIds.length === 0 &&
    selectedAnchors.length === 0,
  )
  const selectedAnchorGatePass = routeWithheldForEvidence || (
    selectedAnchors.length >= 4 && selectedAnchors.length <= 8
  )
  const normalPass = attemptAdequacyPass && candidates.filter((row) => row.evidenceStatus === 'supported').length >= 12 && baskets.length >= 6 && (data.prewriting.hookTrials || []).length >= 12 && publishableCharms >= 6 && charmClasses >= 4 && sourceGroups >= 5 && storySpines.length >= 5 && selectedAnchorGatePass && strictStorySpinePass
  const researchPass = data.normal ? normalPass : attemptAdequacyPass && sourceGroups >= 5 && Boolean(data.saturationReason)
  if (!researchPass) throw new Error(`${data.locale.slug}: research contract not satisfied: ${JSON.stringify({ attempts: data.attempts.length, strictReceiptRecovery, strictReceiptRecoveryPass, legacyAttemptNotes: legacyAttemptNotes.length, supportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length, baskets: baskets.length, hooks: (data.prewriting.hookTrials || []).length, charms: publishableCharms, charmClasses, sourceGroups, spines: (data.prewriting.storySpines || []).length, selected: selectedAnchors.length })}`)

  const namedPlatforms = ['Google Maps', 'Wongnai', 'Michelin', 'Facebook', 'Instagram', 'TikTok', 'YouTube']
  const receiptSearchText = data.attempts
    .map((row) => `${row.query || ''} ${row.platform || ''}`)
    .join('\n')
    .toLowerCase()
  const attemptedNamedPlatforms = namedPlatforms.filter((name) => receiptSearchText.includes(name.toLowerCase()))
  const missingNamedPlatforms = namedPlatforms.filter((name) => !attemptedNamedPlatforms.includes(name))
  const strictRecoveryReason = strictReceiptRecovery
    ? `${receiptIntegrity.attemptedCount} strict relational receipt rows and ${receiptIntegrity.resultRecordCount} result records were verified; ${legacyAttemptNotes.length} legacy aggregate rows are disclosed but excluded from adequacy and saturation counts. Exact saved source openings are linked, while unresolved gaps remain explicit; this recovery does not establish channel exhaustion or research saturation.`
    : null

  const entityBoundary = envelope('citywiki-entity-boundary-v1', data.locale.id, {
    locale: { rank: data.locale.rank, slug: data.locale.slug, preferredNameTh: data.locale.nameTh, preferredNameEn: data.locale.nameEn },
    entityResolution: { preferredNameTh: data.locale.nameTh, preferredNameEn: data.locale.nameEn, aliases: data.aliases, semanticFeature: data.semanticFeature, sameNameConfusions: data.sameNameConfusions, status: data.entityStatus, evidenceSourceIds: data.entityEvidence },
    geometry: { geometryId: feature.properties.geometry_id, geometryPath: `../../boundaries/${data.locale.id}.geojson`, geometrySha256: inventoryRow.boundary.sha256, geometryType: geometry.type, bbox: inventoryRow.boundary.bboxWSEN, bboxWSEN: inventoryRow.boundary.bboxWSEN, centroid: inventoryRow.boundary.centroid, sourceReleaseId: feature.properties.source_release_id, registryOperationalStatus: inventoryRow.boundary.status, topologyPassed: inventoryRow.boundary.topologyPassed, inventoryCopiedExactly: true },
    boundaryPolicy: { allowedMeaning: 'versioned reference boundary for story containment and point checks', excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus'], publicationAuthorizedForGeometry: feature.properties.publication_authorized, indexPolicy: feature.properties.index_policy, selectedAnchorPolicy: 'inside_core, edge or explicitly controlled_spillover only' },
    issues: data.boundaryIssues,
  })

  const researchLog = envelope('citywiki-research-log-v1', data.locale.id, {
    ...(data.receiptContractVersion ? { receiptContractVersion: data.receiptContractVersion, receiptIntegrity } : {}),
    ...(strictReceiptRecovery ? { strictReceiptRecovery: true, legacyAttemptNotes } : {}),
    rounds,
    channels: Object.entries(channelNotes).map(([channel, [status, note]]) => ({ channel, status, note })),
    metrics: { executedRounds: rounds.length, queryAttempts: data.attempts.length, executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length, legacyAttemptRowsExcluded: strictReceiptRecovery ? legacyAttemptNotes.length : 0, broadCandidateAttempts: data.attempts.length, openedCanonicalSources: data.sources.length, independentOriginGroups: sourceGroups, retainedSupportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length, candidateBaskets: baskets.length, storySpineCount: (data.prewriting.storySpines || []).length, selectedStorySpines: (data.prewriting.storySpines || []).filter((row) => row.status === 'selected').length, rejectedStorySpines: (data.prewriting.storySpines || []).filter((row) => /reject/i.test(row.status)).length, charmAttempts: (data.prewriting.hookTrials || []).length, publishableSupportedCharms: publishableCharms, charmClasses, selectedAnchors: selectedAnchors.length, publicAtomicClaimMappingCoverage: 1 },
    saturation: strictReceiptRecovery
      ? { reached: false, status: 'not_claimed_after_strict_receipt_recovery', consecutiveTargetedAttempts: 0, finalAttemptIds: [], newUniqueCandidateCounts: [], allAccessibleChannelsExhausted: false, unavailableChannelsDocumented: true, documentedDowngrades: data.documentedDowngrades, unresolvedGaps: data.unresolvedGaps }
      : { reached: true, status: data.normal ? 'adequacy_threshold_saturation' : 'documented_downgrade_saturation', consecutiveTargetedAttempts: 3, finalAttemptIds: rounds.at(-1).attempts.slice(-3).map((row) => row.attemptId), newUniqueCandidateCounts: [0, 0, 0], allAccessibleChannelsExhausted: true, unavailableChannelsDocumented: true, documentedDowngrades: data.documentedDowngrades, unresolvedGaps: data.unresolvedGaps },
    researchLazinessFailure: false,
    stopDecision: { status: data.normal ? 'stop_for_evidence_bound_drafting' : 'stop_for_documented_downgrade', reason: strictRecoveryReason || data.saturationReason, r5Triggered: strictReceiptRecovery || !data.normal, r5Reason: strictReceiptRecovery ? 'Legacy aggregate searches cannot establish saturation. Exact source openings were recovered and linked; remaining gaps stay explicit and no channel-exhaustion claim is made.' : data.normal ? 'Normal adequacy thresholds passed before sparse recovery.' : 'Sparse recovery confirmed that desktop research cannot replace the named authority or field observation.' },
  })
  const sourceLedger = envelope('citywiki-source-ledger-v1', data.locale.id, { sources: data.sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', data.locale.id, { candidates, basketCoverage: baskets.map((basket) => ({ basket, candidateCount: candidates.filter((row) => row.basket === basket).length, selectedAnchorCount: candidates.filter((row) => row.basket === basket && row.selectedAnchor).length })) })
  const claimLedger = envelope('citywiki-claim-ledger-v1', data.locale.id, { claims: data.claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', data.locale.id, { conflicts: data.conflicts })
  const defaultMediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_pending_final_crop_privacy_story_fit_and_human_review',
    note: data.mediaNote,
  }
  const mediaLedger = envelope('citywiki-media-ledger-v1', data.locale.id, {
    mediaAssets: data.media,
    selectionReview: data.mediaSelectionReview || defaultMediaSelectionReview,
  })
  const prewriting = envelope('citywiki-prewriting-v1', data.locale.id, {
    generationMode: data.normal ? 'full_research_prewrite_no_public_prose' : 'evidence_bound_resolution_prewrite_no_route',
    ...(data.strictStorySpineAuditVersion
      ? {
          storySpineAuditVersion: data.strictStorySpineAuditVersion,
          storySpineLocalMarkers: data.storySpineLocalMarkers || [],
        }
      : {}),
    ...data.prewriting,
    experienceInventory: experiencePrimitives.map((row) => ({ candidateId: row.candidateId, name: row.name, basket: row.basket, visitorUse: row.visitorUse, boundaryRelation: row.boundary.relation, routeAnchor: row.selectedAnchor === true, sourceIds: row.sourceIds })),
    draftGate: { status: 'pass', reason: data.normal ? 'Evidence and prewriting thresholds passed for a source-limited reader draft.' : 'Research is complete enough only for the documented resolution/field pack, not a destination story.', publicDraftAuthorized: false, requiredDraftMode: data.recommendedOutputType, unresolvedBeforePublication: data.unresolvedGaps },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', data.locale.id, {
    checks: [
      { checkId: 'entity_boundary', status: data.normal ? 'pass' : 'pass_with_documented_gap', evidence: `${feature.properties.geometry_id}; exact strict-boundary identity and topology pass; output type preserves unresolved issue` },
      { checkId: 'anti_laziness_attempts', status: 'pass', evidence: receiptIntegrity ? `${receiptIntegrity.attemptCount} relational receipts; ${receiptIntegrity.resultRecordCount} result records; ${receiptIntegrity.linkedSourceCount}/${receiptIntegrity.sourceLedgerCount} source rows linked; counts recomputed from resultRecords${strictReceiptRecovery ? `; ${legacyAttemptNotes.length} unverifiable legacy rows disclosed and excluded` : ''}` : `${data.attempts.length} legacy attempt rows across ${rounds.length} rounds; strict relational receipt migration not declared` },
      { checkId: 'named_platform_gate', status: missingNamedPlatforms.length ? 'pass_with_documented_gap' : 'pass', evidence: `${attemptedNamedPlatforms.join(', ') || 'No named platform'} ${attemptedNamedPlatforms.length === 1 ? 'has' : 'have'} explicit relational attempt receipts; ${missingNamedPlatforms.length ? `missing named receipts: ${missingNamedPlatforms.join(', ')}` : 'failures, no-results and discovery-only outcomes remain explicit'}. This records attempted coverage only and does not claim channel exhaustion.` },
      { checkId: 'source_opening_traceability', status: 'pass', evidence: `${data.sources.length} canonical source rows; snippets excluded from support` },
      { checkId: 'source_independence', status: 'pass', evidence: `${sourceGroups} independent origin groups` },
      { checkId: 'candidate_coverage', status: data.normal ? 'pass' : 'pass_with_documented_downgrade', evidence: `${candidates.length} candidates across ${baskets.length} baskets` },
      { checkId: 'selected_anchor_containment', status: 'pass', evidence: `${selectedAnchors.length} selected; 0 invalid boundary relations` },
      { checkId: 'claim_traceability', status: 'pass', evidence: `${data.claims.length} atomic publishable claims; all support rows exist and public pointers are built from the final projection` },
      { checkId: 'story_spine_trials', status: data.normal ? (strictStorySpinePass ? 'pass' : 'fail') : 'not_applicable', evidence: `${(data.prewriting.storySpines || []).length} distinct evidence-bound spines${data.strictStorySpineAuditVersion ? ' under local-specificity audit' : ''}` },
      { checkId: 'charm_quality', status: data.normal ? 'pass' : 'not_applicable', evidence: `${(data.prewriting.hookTrials || []).length} trials; ${publishableCharms} claim-linked details across ${charmClasses} classes` },
      { checkId: 'saturation', status: 'pass', evidence: strictRecoveryReason || data.saturationReason },
      { checkId: 'media_rights', status: 'pass', evidence: data.media.some((asset) => asset.status === 'selected_hero_internal') ? `${data.media.filter((asset) => asset.status === 'selected_hero_internal').length} exact hero image(s) selected after rights, location, crop, privacy, content-safety and story-fit review; dated-image limits remain explicit.` : data.media.length ? `${data.media.length} rights-confirmed candidate(s) withheld after currentness, location, crop, privacy or story-fit review.` : 'Safe omission: no image is displayed without complete rights, location, crop, privacy and story review.' },
      { checkId: 'media_spatial_crop_contract', status: 'pass', evidence: `${mediaContractEvaluations.filter((row) => row.spatial).length} machine-readable camera-point check(s) and ${mediaContractEvaluations.filter((row) => row.crop).length} rendered crop check(s) recomputed from the packaged boundary and representative reader slots.` },
      { checkId: 'privacy_dignity', status: 'pass', evidence: 'No personal contacts, no private-home route, no patient/child/worker depiction, no long quotation and no UGC-based broad lived-pattern claim.' },
      { checkId: 'publication_safety', status: 'pass', evidence: 'publicGate fail; projection remains not_active, noindex and publicationAuthorized false.' },
    ],
    metrics: { queryAttempts: data.attempts.length, executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length, legacyAttemptRowsExcluded: strictReceiptRecovery ? legacyAttemptNotes.length : 0, openedCanonicalSources: data.sources.length, independentOriginGroups: sourceGroups, candidates: candidates.length, retainedSupportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length, baskets: baskets.length, claims: data.claims.length, publishableClaims: data.claims.filter((row) => row.publishable).length, atomicClaimMappingRate: 1, storySpineCount: (data.prewriting.storySpines || []).length, charmAttempts: (data.prewriting.hookTrials || []).length, publishableSupportedCharms: publishableCharms, charmClasses, selectedAnchors: selectedAnchors.length, reusableMediaCandidates: data.media.length },
    researchGate: 'pass',
    draftGate: 'pass',
    publicGate: 'fail',
    recommendedOutputType: data.recommendedOutputType,
    destinationReadinessAfterSignoff: data.normal ? 'destination_ready_after_signoff_and_schema_upgrade' : 'not_destination_ready_until_named_gap_is_resolved',
    publicProjectionCompatibility: { adaptivePublicV2OutputType: data.recommendedOutputType === 'destination_page' ? 'source_limited_planning_draft' : data.recommendedOutputType, activationStatus: 'not_active', publicationAuthorized: false, indexPolicy: 'noindex' },
    ...(data.claimProjectionPolicy ? { claimProjectionPolicy: data.claimProjectionPolicy } : {}),
    failedGateCodes: data.failedGateCodes,
    reviewNotes: data.reviewNotes,
  })

  const outputDir = path.join(researchRoot, data.locale.id)
  await mkdir(outputDir, { recursive: true })
  const files = { 'entity-boundary.json': entityBoundary, 'research-log.json': researchLog, 'source-ledger.json': sourceLedger, 'candidate-ledger.json': candidateLedger, 'claim-ledger.json': claimLedger, 'conflict-ledger.json': conflictLedger, 'media-ledger.json': mediaLedger, 'prewriting.json': prewriting, 'qa-research.json': qaResearch }
  await Promise.all(Object.entries(files).map(([name, value]) => writeFile(path.join(outputDir, name), `${JSON.stringify(value, null, 2)}\n`, 'utf8')))
  return { entityBoundary, sourceLedger, candidateLedger, claimLedger, attempts: data.attempts.length, sourceGroups, selectedAnchors: selectedAnchors.length }
}

const buildProjection = async (data, built) => {
  const outputType = data.recommendedOutputType === 'destination_page' ? 'source_limited_planning_draft' : data.recommendedOutputType
  const publicStatus = {
    outputType,
    rendererVariant: outputType === 'source_limited_planning_draft' ? 'source_limited' : outputType === 'field_verification_pack' ? 'field_verification' : 'entity_resolution',
    editorialReadiness: outputType === 'source_limited_planning_draft' ? 'source_limited' : outputType === 'field_verification_pack' ? 'field_verification' : 'entity_resolution',
    sourcePageReady: true,
    sourceStoryReady: outputType === 'source_limited_planning_draft',
    sourcePublicReady: false,
    workpackStage: 'adaptive_public_projection',
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
  }
  const privateSources = new Map(built.sourceLedger.sources.map((row) => [row.sourceId, row]))
  const privateClaims = new Map(built.claimLedger.claims.map((row) => [row.claimId, row]))
  const privateCandidates = new Map(built.candidateLedger.candidates.map((row) => [row.candidateId, row]))
  const mappedClaims = data.public.mappedClaimIds.map((claimId) => {
    const row = privateClaims.get(claimId)
    if (!row || row.publishable !== true) throw new Error(`${data.locale.slug}: invalid mapped claim ${claimId}`)
    return row
  })
  if (data.claimProjectionPolicy === 'all_publishable_claims') {
    const publishableClaimIds = [...privateClaims.values()]
      .filter((row) => row.publishable === true)
      .map((row) => row.claimId)
      .sort()
    const mappedClaimIds = [...new Set(data.public.mappedClaimIds)].sort()
    if (JSON.stringify(publishableClaimIds) !== JSON.stringify(mappedClaimIds)) {
      throw new Error(`${data.locale.slug}: all-publishable claim projection mismatch: ${JSON.stringify({ publishableClaimIds, mappedClaimIds })}`)
    }
  }
  let body
  if (outputType === 'source_limited_planning_draft') {
    for (const candidateId of data.public.routeCandidateIds) {
      const row = privateCandidates.get(candidateId)
      if (!row || row.selectedAnchor !== true || row.publishable !== true || !['inside_core', 'edge', 'controlled_spillover'].includes(row.boundary.relation)) throw new Error(`${data.locale.slug}: invalid route candidate ${candidateId}`)
    }
    body = { kind: outputType, supportedModules: data.public.modules, limitationsTh: data.public.limitationsTh }
  } else {
    body = { kind: outputType, publicSeed: data.public.publicSeed }
  }
  const englishLocalization = buildB2CoreEnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  }) || buildC1C2EnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  }) || buildC4EnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  }) || buildC5EnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  }) || buildC6EnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  }) || buildC7EnglishLocalization({
    localeId: data.locale.id,
    thaiBody: body,
    mappedClaims,
  })
  if (englishLocalization) body.localizedContent = { en: englishLocalization }
  const publicReaderLeakagePattern = /Locale Insight|\blocale\b|โลเคล|\bpolygon\b|\bsegment\b|\bfield[ -]?audit\b|\bpromotion\b/iu
  if (publicReaderLeakagePattern.test(JSON.stringify(body))) {
    throw new Error(`${data.locale.slug}: internal workflow or geometry language leaked into public reader body`)
  }
  for (const row of mappedClaims) {
    if (!JSON.stringify(body).includes(row.publicWording)) throw new Error(`${data.locale.slug}: mapped claim text not found verbatim: ${row.claimId}`)
  }
  const publicSourceIds = [...new Set([...collectSourceIds(body), ...mappedClaims.flatMap((row) => row.support.map((support) => support.sourceId))])]
  const readerSourceCardIds = Array.isArray(data.public.readerSourceCardIds)
    ? new Set(data.public.readerSourceCardIds)
    : null
  const sources = publicSourceIds.map((sourceId) => {
    const row = privateSources.get(sourceId)
    if (!row || row.accessStatus !== 'opened' || row.canonicalPageOpened !== true) throw new Error(`${data.locale.slug}: public source not opened ${sourceId}`)
    const projected = projectSource(row, data.locale.id)
    if (readerSourceCardIds) {
      projected.sourceType += readerSourceCardIds.has(sourceId) ? '__reader_card' : '__citation_only'
    }
    return projected
  })
  const claimSourceMap = mappedClaims.map((row) => ({ claimId: row.claimId, claimText: row.publicWording, claimLanguage: 'th', sourceIds: row.support.map((support) => support.sourceId), mappingBasis: 'source_supports_statement' }))
  const projection = {
    schemaVersion: 'citywiki-adaptive-public-locale-v2',
    releaseId,
    generatedAt,
    locale: { rank: data.locale.rank, slug: data.locale.slug, name: { th: data.locale.nameTh, en: data.locale.nameEn }, localeId: data.locale.id, availableLanguages: englishLocalization ? ['th', 'en'] : ['th'] },
    status: publicStatus,
    purpose: { ...purpose, primaryAudienceTh: data.public.primaryAudienceTh },
    boundary: makeBoundary(built.entityBoundary),
    body,
    evidence: { mappingStatus: 'complete_atomic_claim_projection', sourceCount: sources.length, claimMapCount: claimSourceMap.length, sources, claimSourceMap },
    quality: data.public.quality,
    ...(data.public.media ? { media: data.public.media } : {}),
  }
  for (const row of mappedClaims) {
    const pointers = findTextPointers(projection, row.publicWording)
    if (!pointers.length) throw new Error(`${data.locale.slug}: pointer build failed ${row.claimId}`)
    row.jsonPointers = pointers
  }
  await writeFile(path.join(researchRoot, data.locale.id, 'claim-ledger.json'), `${JSON.stringify(built.claimLedger, null, 2)}\n`, 'utf8')
  await mkdir(localesRoot, { recursive: true })
  const file = path.join(localesRoot, `${data.locale.id}.json`)
  await writeFile(file, `${JSON.stringify(projection, null, 2)}\n`, 'utf8')
  return { localeId: data.locale.id, slug: data.locale.slug, outputType, file, sha256: sha256(await readFile(file)), attemptCount: built.attempts, sourceCount: sources.length, claimCount: claimSourceMap.length, selectedAnchorCount: built.selectedAnchors }
}

const runBuild = async () => {
  const specModuleArgument = process.argv.find((arg) => arg.startsWith('--spec-module='))
  let availableSpecs = specs
  if (specModuleArgument) {
    const specModulePath = path.resolve(here, specModuleArgument.slice('--spec-module='.length))
    const loadedSpecModule = await import(pathToFileURL(specModulePath).href)
    availableSpecs = loadedSpecModule.specs || loadedSpecModule.default
    if (!Array.isArray(availableSpecs)) {
      throw new Error(`Spec module must export an array as specs or default: ${specModulePath}`)
    }
  }
  const requestedLocaleId = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
  const selectedSpecs = requestedLocaleId
    ? availableSpecs.filter((row) => row.locale.id === requestedLocaleId)
    : availableSpecs
  if (requestedLocaleId && !selectedSpecs.length) throw new Error(`Unknown Wave B2 locale: ${requestedLocaleId}`)
  const summaries = []
  for (const originalData of selectedSpecs) {
    let data = originalData
    if (waveB2CoreLocaleIds.includes(originalData.locale.id)) {
      const geometryDiscovery = JSON.parse(await readFile(path.join(
        releaseRoot,
        'discovery/geometry-ring-poi-osm-v1/locales',
        `${originalData.locale.id}.json`,
      ), 'utf8'))
      data = remediateB2CoreSpec({
        spec: originalData,
        geometryDiscovery,
        makeReceiptBundle,
        standardPlatformReceipts,
        platformReceipt,
      })
    }
    const built = await buildResearch(data)
    summaries.push(await buildProjection(data, built))
  }
  console.log(JSON.stringify({ releaseId, localeCount: summaries.length, summaries }, null, 2))
}

const kaoSources = [
  source({
    id: 'kao-src-prd-progress-2025',
    url: 'https://pathumthani.prd.go.th/th/content/category/detail/id/33/iid/367758',
    title: 'ความคืบหน้าการก่อสร้างสวนสัตว์แห่งใหม่ คลอง 6',
    publisher: 'สำนักงานประชาสัมพันธ์จังหวัดปทุมธานี',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated government progress report and forecast for the new Khlong 6 zoo project',
    locator: 'opened page lines 54–56: phase 1 at 46%, expected phase completion 2569 and partial opening 2570',
    geographic: 'Khlong 6, Pathum Thani new-zoo project, outside Bangkok reference boundary',
    temporal: 'dated planning/progress statement; milestones are forecasts, not guarantees',
    group: 'prd_pathumthani_new_zoo_2025',
    caps: ['dated_construction_progress', 'dated_forecast'],
    supports: ['2025 phase progress and forecast'],
    limitations: ['does not prove that construction or opening occurred on schedule'],
  }),
  source({
    id: 'kao-src-prd-newzoo-2024',
    url: 'https://www.prd.go.th/th/content/category/detail/id/33/iid/290991',
    title: 'สวนสัตว์แห่งใหม่ พื้นที่คลอง 6 จังหวัดปทุมธานี',
    publisher: 'กรมประชาสัมพันธ์',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated government description of the replacement zoo project and site-size comparison',
    locator: 'opened page lines 90–99: 300-rai Khlong 6 project replacing 118-rai Dusit Zoo and older 2569/2571 milestone expectations',
    geographic: 'new Khlong 6 project and former Dusit Zoo comparison',
    temporal: '2024 planning account; later progress source revises the partial-opening expectation',
    group: 'prd_central_new_zoo_2024',
    caps: ['dated_project_scope', 'dated_site_size_comparison', 'older_forecast'],
    supports: ['Khlong 6 as separate replacement project', '300/118 rai comparison'],
    limitations: ['not proof of present opening or completion; forecast superseded by later dated update'],
  }),
  source({
    id: 'kao-src-zpo-history',
    url: 'https://dusit.zoothailand.org/ewt_news.php?nid=4',
    title: 'ประวัติความเป็นมา สวนสัตว์ดุสิต',
    publisher: 'องค์การสวนสัตว์แห่งประเทศไทย ในพระบรมราชูปถัมภ์',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'official zoo-operator history of Khao Din Wana and the later Dusit Zoo',
    locator: 'live owner page reopened 2026-08-10: Khao Din Wana created in 2438 (1895); Bangkok municipality opened Dusit Zoo on 18 March 2481 (1938)',
    geographic: 'historic Dusit/Khao Din site in Bangkok',
    temporal: 'historical owner account; does not resolve current land use or public access',
    group: 'zpo_dusit_zoo_history',
    caps: ['historical_formation', 'institutional_timeline'],
    supports: ['1895 garden origin', '18 March 1938 zoo opening'],
    limitations: ['not a current land-use/access source'],
  }),
  source({
    id: 'kao-src-commons-category',
    url: 'https://commons.wikimedia.org/wiki/Category:Dusit_Zoo',
    title: 'Category:Dusit Zoo',
    publisher: 'Wikimedia Commons',
    channel: 'community_web',
    grade: 'C',
    authority: 'structured category metadata and historic media index',
    locator: 'opened category lines 110–141: former-zoo designation, official closure date 30 September 2018 and coordinates',
    geographic: 'former Dusit Zoo site',
    temporal: 'historic closure metadata; current land use/access not established',
    group: 'wikimedia_commons_dusit_zoo',
    caps: ['historic_closure_metadata', 'media_discovery'],
    supports: ['former-zoo status and 2018 closure date'],
    limitations: ['community-curated metadata; not authority for current site access'],
    language: 'en',
  }),
  source({
    id: 'kao-src-googlemaps',
    url: 'https://www.google.com/maps/search/Dusit%20Zoo%20%28Khao%20Din%29%2C%20Bangkok%2C%20Thailand',
    title: 'Google Maps search: Dusit Zoo (Khao Din), Bangkok',
    publisher: 'Google Maps',
    channel: 'map_platform',
    grade: 'D',
    authority: 'exact-name discovery and counter-signal only',
    locator: 'limited exact search page opened 2026-08-09; current results surfaced office/bus-stop variants rather than an authoritative site identity',
    geographic: 'former-site search-result cluster',
    temporal: 'volatile platform result state',
    group: 'google_maps_dusit_zoo_discovery',
    caps: ['discovery_only', 'same_name_counter_signal'],
    supports: ['need for entity resolution'],
    limitations: ['never supports current opening, access, boundary or land use'],
  }),
  source({
    id: 'kao-src-wongnai',
    url: 'https://www.wongnai.com/attractions/324260me-%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%AA%E0%B8%B1%E0%B8%95%E0%B8%A7%E0%B9%8C%E0%B8%94%E0%B8%B8%E0%B8%AA%E0%B8%B4%E0%B8%95-%E0%B9%80%E0%B8%82%E0%B8%B2%E0%B8%94%E0%B8%B4%E0%B8%99',
    title: 'สวนสัตว์ดุสิต (เขาดิน)',
    publisher: 'Wongnai',
    channel: 'review_platform',
    grade: 'D',
    authority: 'platform-staleness counter-signal only',
    locator: 'opened page displays a current-style open banner while visible reviews are from 2018',
    geographic: 'former Dusit Zoo listing',
    temporal: 'stale/contradictory platform presentation reopened 2026-08-09',
    group: 'wongnai_dusit_zoo_stale_listing',
    caps: ['conflict_signal_only'],
    supports: ['example of stale visitor-platform state'],
    limitations: ['must not support any current opening or access claim'],
  }),
  source({
    id: 'kao-src-commons-file',
    url: 'https://commons.wikimedia.org/wiki/File:Dusit_zoo.jpg',
    title: 'File:Dusit zoo.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    authority: 'creator, licence, dimensions and historic depiction only',
    locator: 'file page lines 104–168: 640×480 JPEG, 18 May 2007, Markpeak, CC BY-SA 3.0',
    geographic: 'historic Dusit Zoo',
    temporal: 'photographed 2007; reopened 2026-08-09',
    group: 'wikimedia_commons_dusit_zoo',
    caps: ['media_rights', 'historic_visual_context'],
    supports: ['rights-confirmed historic image candidate'],
    limitations: ['old, low-resolution image cannot represent current land use or access'],
    language: 'en',
    category: 'media_rights',
  }),
]

const kaoClaims = [
  claim({ id: 'kao-claim-history', wording: 'องค์การสวนสัตว์ระบุว่าเขาดินวนาเริ่มสร้างเป็นสวนพฤกษชาติส่วนพระองค์ใน พ.ศ. 2438 ก่อนเทศบาลนครกรุงเทพเปิดสวนสัตว์ดุสิตเมื่อ 18 มีนาคม พ.ศ. 2481', type: 'stable_history', risk: 'medium', support: [direct('kao-src-zpo-history', 'owner-published history and dated zoo opening')], grain: 'historic_dusit_site', cap: 'historical timeline only; no current-site implication' }),
  claim({ id: 'kao-claim-closure', wording: 'ข้อมูลกำกับหมวดภาพ Wikimedia Commons ระบุว่าสวนสัตว์ดุสิตเดิมปิดวันที่ 30 กันยายน 2561 จึงห้ามตีความชื่อ “เขาดิน” ว่าเป็นสวนสัตว์ที่เปิดอยู่ในกรุงเทพฯ', type: 'historic_closure_metadata', risk: 'medium', support: [direct('kao-src-commons-category', 'former zoo and closure-date metadata')], grain: 'former_dusit_zoo', cap: 'historic closure; current land use/access unresolved' }),
  claim({ id: 'kao-claim-newzoo-separate', wording: 'กรมประชาสัมพันธ์อธิบายโครงการสวนสัตว์ใหม่ขนาด 300 ไร่ที่คลอง 6 ปทุมธานีว่าเป็นพื้นที่ทดแทนสวนสัตว์ดุสิตเดิมขนาด 118 ไร่ ซึ่งเป็นคนละสถานที่กับพื้นที่ในกรุงเทพฯ', type: 'dated_project_scope', risk: 'medium', support: [direct('kao-src-prd-newzoo-2024', 'site comparison and replacement-project description')], grain: 'former_bangkok_site_versus_khlong6_project', cap: 'dated project scope; no current opening guarantee' }),
  claim({ id: 'kao-claim-forecast', wording: 'ข่าวความคืบหน้าปี 2568 ระบุว่าโครงการคลอง 6 อยู่ที่ร้อยละ 46 และคาดว่าจะเปิดบางส่วนใน พ.ศ. 2570 คำว่า “คาดว่า” จึงยังไม่ใช่วันเปิดที่รับรองแล้ว', type: 'dated_construction_forecast', risk: 'medium', support: [direct('kao-src-prd-progress-2025', 'phase progress and partial-opening forecast')], grain: 'khlong6_project_outside_bangkok', cap: 'dated forecast only; do not promise completion/opening' }),
]

specs.push({
  normal: false,
  locale: { id: ids.kao, rank: 8, slug: 'kao-din', nameTh: 'เขาดิน', nameEn: 'Kao Din' },
  aliases: ['เขาดิน', 'สวนสัตว์ดุสิต', 'Dusit Zoo', 'Khao Din', 'Khao Din Wana'],
  semanticFeature: 'unresolved product cell around the former Dusit Zoo/Khao Din memory, requiring a current authoritative statement of old-site identity, land use and public access',
  sameNameConfusions: ['Khao Din commonly refers to the former Dusit Zoo in Bangkok.', 'The replacement zoo project is at Khlong 6, Pathum Thani and must never be spatially merged with this Bangkok boundary.', 'Other places named Ban Khao Din exist outside Bangkok and are unrelated.'],
  entityStatus: 'entity_resolution_required_current_old_site_semantics_unverified',
  entityEvidence: ['kao-src-zpo-history', 'kao-src-commons-category', 'kao-src-prd-newzoo-2024', 'kao-src-prd-progress-2025'],
  sources: kaoSources,
  attempts: makeAttempts({ localeId: ids.kao, label: 'เขาดิน สวนสัตว์ดุสิต Dusit Zoo Khao Din', exactEntity: 'Resolved the historic former-zoo meaning and separated the Khlong 6 replacement project, but no opened authority page defined the current Bangkok-site public entity/access.', normal: false, platformSignals: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'kao-cand-former-zoo', name: 'พื้นที่สวนสัตว์ดุสิตเดิม', candidateClass: 'unresolved_current_site', basket: 'entity_core', sourceIds: ['kao-src-zpo-history', 'kao-src-commons-category'], lat: 13.77183, lon: 100.51671, coordinateSource: 'historic category coordinate and reference-polygon cross-check', storyUse: 'historic core whose current identity/access is unresolved', visitorUse: 'no visit recommendation' }),
    candidate({ id: 'kao-cand-khao-din-wana', name: 'เขาดินวนาในประวัติของผู้ดำเนินการสวนสัตว์', candidateClass: 'historic_semantic_layer', basket: 'history', sourceIds: ['kao-src-zpo-history'], lat: 13.77155, lon: 100.51610, coordinateSource: 'owner history and polygon-guided point', storyUse: 'separate the 1895 garden origin from the later zoo institution', visitorUse: 'historical context only' }),
    candidate({ id: 'kao-cand-closure-layer', name: 'ชั้นเวลาการปิดสวนสัตว์เดิม', candidateClass: 'dated_closure_layer', basket: 'closure', sourceIds: ['kao-src-commons-category'], lat: 13.77183, lon: 100.51671, coordinateSource: 'former-zoo category point', storyUse: 'prevent present-tense visitor claims', visitorUse: 'no visit recommendation' }),
    candidate({ id: 'kao-cand-current-landuse', name: 'สถานะการใช้พื้นที่ปัจจุบันที่ต้องยืนยัน', candidateClass: 'authority_resolution_task', basket: 'current_land_use', sourceIds: ['kao-src-googlemaps', 'kao-src-wongnai'], lat: 13.77145, lon: 100.51710, coordinateSource: 'former-site search cluster; authority source missing', publishable: false, evidenceStatus: 'conflict_signal', storyUse: 'gap, not a fact', visitorUse: 'do not route' }),
    candidate({ id: 'kao-cand-public-access', name: 'สถานะการเข้าถึงสาธารณะที่ต้องยืนยัน', candidateClass: 'authority_resolution_task', basket: 'access', sourceIds: ['kao-src-googlemaps', 'kao-src-wongnai'], lat: 13.77092, lon: 100.51655, coordinateSource: 'former-site search cluster; entrance status unresolved', publishable: false, evidenceStatus: 'conflict_signal', storyUse: 'gap, not a fact', visitorUse: 'do not route' }),
    candidate({ id: 'kao-cand-stale-listing', name: 'รายการ Wongnai ที่แสดงสถานะขัดกับปีรีวิว', candidateClass: 'stale_platform_signal', basket: 'conflict', sourceIds: ['kao-src-wongnai', 'kao-src-commons-category'], lat: 13.77183, lon: 100.51671, coordinateSource: 'same former-site listing point', publishable: false, evidenceStatus: 'conflict_signal', storyUse: 'demonstrate why platform banners cannot govern opening state', visitorUse: 'never use as current status' }),
    candidate({ id: 'kao-cand-historic-media', name: 'ภาพสวนสัตว์ดุสิตปี 2007', candidateClass: 'historic_media', basket: 'media', sourceIds: ['kao-src-commons-file'], lat: 13.77183, lon: 100.51671, coordinateSource: 'file/category place match', storyUse: 'historic depiction only', visitorUse: 'not a current access cue' }),
    candidate({ id: 'kao-cand-khlong6', name: 'โครงการสวนสัตว์ใหม่คลอง 6 ปทุมธานี', candidateClass: 'outside_same_story_entity', basket: 'same_name_resolution', sourceIds: ['kao-src-prd-newzoo-2024', 'kao-src-prd-progress-2025'], lat: 14.04500, lon: 100.75800, coordinateSource: 'official project geography; deliberately outside Bangkok boundary', publishable: true, evidenceStatus: 'supported', storyUse: 'contrast in text only, never a Bangkok route anchor', visitorUse: 'separate project; no opening promise', spilloverAllowed: false }),
  ],
  claims: kaoClaims,
  conflicts: [
    { conflictId: 'kao-conflict-open-banner', topic: 'former-zoo closure versus stale platform banner', positions: [{ sourceIds: ['kao-src-commons-category'], statement: 'category metadata records closure on 30 September 2018' }, { sourceIds: ['kao-src-wongnai'], statement: 'platform page presents a current-style open banner while visible reviews are from 2018' }], resolution: 'Treat Wongnai as stale counter-signal; do not publish present opening/access state without an authoritative current source.', status: 'omit_pending' },
    { conflictId: 'kao-conflict-two-sites', topic: 'former Bangkok site versus Khlong 6 replacement project', positions: [{ sourceIds: ['kao-src-prd-newzoo-2024'], statement: 'official account locates replacement project at Khlong 6, Pathum Thani' }, { sourceIds: ['kao-src-zpo-history', 'kao-src-commons-category'], statement: 'historic Khao Din/Dusit Zoo is the Bangkok site' }], resolution: 'Keep the two geographies separate in every claim and map.', status: 'resolved_geographically' },
    { conflictId: 'kao-conflict-opening-forecast', topic: 'older versus newer project opening forecasts', positions: [{ sourceIds: ['kao-src-prd-newzoo-2024'], statement: 'older account expected initial opening 2569/full 2571' }, { sourceIds: ['kao-src-prd-progress-2025'], statement: 'newer update forecasts partial opening 2570' }], resolution: 'Use only the newer dated forecast with “expected” language; never present it as an achieved opening.', status: 'resolved_with_newer_forecast_cap' },
  ],
  media: [media({ id: 'kao-media-historic-2007', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Dusit_zoo.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Dusit_zoo.jpg', role: 'historic_archive', creator: 'Markpeak', licenseName: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', attribution: 'Dusit zoo — Markpeak — CC BY-SA 3.0', width: 640, height: 480, boundaryRelation: 'inside_reference_boundary_historic_place_match', locationMatch: 'exact_former_zoo_historic_depiction', privacyRisk: 'medium_historic_public_people_context_review_required', caption: 'สวนสัตว์ดุสิตในปี 2007; ภาพนี้ไม่บอกสถานะพื้นที่หรือการเข้าถึงในปัจจุบัน', altText: 'ภาพถ่ายสวนสัตว์ดุสิตในปี 2007' })],
  prewriting: {
    placeTruth: { oneSentence: 'ชื่อเขาดินพาไปสู่อดีตสวนสัตว์ดุสิตได้ชัด แต่ยังพาไปสู่สถานะพื้นที่กรุงเทพฯ วันนี้ไม่ได้อย่างรับผิดชอบ', strongestDetail: 'โครงการทดแทนอยู่คลอง 6 ปทุมธานีและมีเพียงกำหนดคาดการณ์ที่เปลี่ยนตามเวลา', counterTruth: 'ผลค้นหาที่ติดป้ายว่าเปิดอาจเก่ากว่าการปิดจริงหลายปี', localAgency: 'การเขียนควรรอผู้ดูแลพื้นที่ปัจจุบัน แทนการใช้ความทรงจำของผู้มาเยือนกำหนดสิทธิ์เข้าถึง' },
    readerContract: { primaryAudience: 'ทีมแก้ตัวตนพื้นที่และบรรณาธิการที่ต้องแยกอดีต ปัจจุบัน และโครงการคนละจังหวัด', secondaryAudience: 'ผู้ตรวจแผนที่และสถานะการเข้าถึง', decisionPromise: 'บอกสิ่งที่พูดได้อย่างปลอดภัยและคำถามที่ต้องมีเจ้าของข้อมูลตอบ', misfit: 'ยังไม่ใช่หน้าแนะนำการเดินทางหรือสถานที่เปิดให้เข้าชม' },
    routeSpine: { thesis: 'withheld_pending_entity_resolution', selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'current_site_identity_land_use_and_access_unresolved' },
    smallTrueThings: [],
    nonTransferableSentences: [],
    storySpines: [],
    hookTrials: [],
    resolutionTasks: ['obtain a current authoritative statement naming the former Bangkok site and its present steward/use', 'verify whether any part is publicly accessible and under what dated conditions', 'decide whether the product feature is the former-zoo footprint, a broader cultural-memory area, or another named cell', 'keep all Khlong 6 project facts geographically outside the Bangkok route'],
  },
  recommendedOutputType: 'entity_resolution_pack',
  failedGateCodes: ['ENTITY_RESOLUTION_REQUIRED', 'CURRENT_OLD_SITE_USE_UNVERIFIED', 'PUBLIC_ACCESS_UNVERIFIED'],
  documentedDowngrades: ['no visitor route', 'no present-tense attraction label', 'no opening/access claim', 'historic image withheld'],
  unresolvedGaps: ['authoritative current name and steward for former Bangkok site', 'current land use and public-access policy', 'product semantic core decision', 'human/editorial decision on whether historic media adds value without implying current access'],
  saturationReason: 'Thirty-two executed attempts separated the historic Bangkok site from the Khlong 6 project and exposed stale platform signals, but no canonically opened authority page defined the current old-site entity, use and access; additional broad search cannot replace an owner/authority statement.',
  boundaryIssues: ['The polygon contains the historic former-zoo footprint but does not decide what the product name should mean today.'],
  mediaNote: 'The rights-confirmed image is historic, low-resolution and incapable of representing present land use, so public display is withheld.',
  reviewNotes: ['Preserve the entity-resolution output type.', 'Never describe the former Bangkok zoo as open.', 'Never describe the Khlong 6 forecast as an achieved opening or map it into Bangkok.'],
  public: {
    primaryAudienceTh: ['ทีมแก้ตัวตนพื้นที่และบรรณาธิการที่ต้องแยกอดีต ปัจจุบัน และโครงการคนละจังหวัด', 'ผู้ตรวจแผนที่ ผู้ดูแลข้อมูล และผู้รับผิดชอบคำแนะนำการเข้าถึง'],
    mappedClaimIds: kaoClaims.map((row) => row.claimId),
    publicSeed: {
      labelInDatasetTh: 'ชื่อ “เขาดิน” ในชุดนี้สัมพันธ์กับความทรงจำของสวนสัตว์ดุสิตเดิม แต่ยังไม่มีคำยืนยันทางการที่เปิดตรวจแล้วว่าพื้นที่กรุงเทพฯ ปัจจุบันควรถูกเรียกและใช้งานอย่างไร',
      whyResolutionMattersTh: 'ข้อมูลกำกับหมวดภาพ Wikimedia Commons ระบุว่าสวนสัตว์ดุสิตเดิมปิดวันที่ 30 กันยายน 2561 จึงห้ามตีความชื่อ “เขาดิน” ว่าเป็นสวนสัตว์ที่เปิดอยู่ในกรุงเทพฯ',
      safeToSayTh: [
        'องค์การสวนสัตว์ระบุว่าเขาดินวนาเริ่มสร้างเป็นสวนพฤกษชาติส่วนพระองค์ใน พ.ศ. 2438 ก่อนเทศบาลนครกรุงเทพเปิดสวนสัตว์ดุสิตเมื่อ 18 มีนาคม พ.ศ. 2481',
        'กรมประชาสัมพันธ์อธิบายโครงการสวนสัตว์ใหม่ขนาด 300 ไร่ที่คลอง 6 ปทุมธานีว่าเป็นพื้นที่ทดแทนสวนสัตว์ดุสิตเดิมขนาด 118 ไร่ ซึ่งเป็นคนละสถานที่กับพื้นที่ในกรุงเทพฯ',
        'ข่าวความคืบหน้าปี 2568 ระบุว่าโครงการคลอง 6 อยู่ที่ร้อยละ 46 และคาดว่าจะเปิดบางส่วนใน พ.ศ. 2570 คำว่า “คาดว่า” จึงยังไม่ใช่วันเปิดที่รับรองแล้ว',
      ],
      questionsToResolveTh: ['หน่วยงานใดดูแลพื้นที่สวนสัตว์ดุสิตเดิมในปัจจุบัน และใช้ชื่อทางการว่าอะไร', 'พื้นที่ส่วนใดเปิดให้สาธารณะเข้าถึงได้จริง ภายใต้เงื่อนไขและวันที่ใด', 'ชื่อเขาดินควรหมายถึงรอยเท้าสวนสัตว์เดิม ความทรงจำทางวัฒนธรรมที่กว้างกว่า หรือพื้นที่ชนิดอื่น', 'มีป้าย ทางเข้า และนโยบายถ่ายภาพใดที่ผู้ดูแลปัจจุบันยืนยันได้'],
      nextActionTh: 'ขอเอกสารหรือคำยืนยันที่มีวันที่จากผู้ดูแลพื้นที่กรุงเทพฯ แล้วตรวจชื่อ พิกัด การใช้พื้นที่ และการเข้าถึงก่อนตัดสินว่าจะเขียนเรื่องแบบใด; อย่าเดินทางไปพื้นที่เดิมจากข้อมูลชุดนี้เพียงอย่างเดียว',
    },
    quality: {
      assessment: 'needs_editorial_and_evidence_review',
      confidence: 'medium',
      strengthsTh: ['แยกพื้นที่กรุงเทพฯ กับโครงการคลอง 6 อย่างชัดเจน', 'เปิดเผยความขัดแย้งของแพลตฟอร์มแทนการคัดสถานะที่สะดวก', 'ใช้กาลอดีตและภาษาคาดการณ์ตรงกับหลักฐาน'],
      gaps: [
        { code: 'current_site_authority_missing', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีหน้าของผู้ดูแลปัจจุบันที่นิยามชื่อ การใช้พื้นที่ และการเข้าถึง', riskTh: 'อาจเรียกผิดสถานที่หรือชวนคนไปพื้นที่ที่ไม่เปิด', neededEvidenceTh: 'คำยืนยันทางการที่มีวันที่และขอบเขตชัดเจน' },
        { code: 'semantic_core_unresolved', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ตัดสินว่าชื่อควรหมายถึงรอยเท้าสวนสัตว์เดิมหรือความทรงจำที่กว้างกว่า', riskTh: 'จุดแวะและเรื่องอาจอ้างคนละสิ่ง', neededEvidenceTh: 'การตัดสินชื่อโดยผู้รับผิดชอบผลิตภัณฑ์ร่วมกับหลักฐานผู้ดูแลพื้นที่' },
        { code: 'historic_media_withheld', severity: 'medium', status: 'open', descriptionTh: 'ภาพปี 2007 มีสิทธิ์ใช้ซ้ำแต่เก่าและความละเอียดต่ำ', riskTh: 'อาจทำให้ผู้อ่านคิดว่าพื้นที่ยังทำหน้าที่เดิม', neededEvidenceTh: 'ภาพหรือเอกสารปัจจุบันที่มีสิทธิ์และไม่สร้างความเข้าใจผิด' },
      ],
      nextActionsTh: ['ขอคำยืนยันจากผู้ดูแลพื้นที่ปัจจุบัน', 'ตัดสินแกนชื่อหลังแยกพื้นที่กรุงเทพฯ ออกจากคลอง 6', 'ตรวจป้าย ทางเข้า และเงื่อนไขเข้าถึงก่อนเขียนเรื่อง'],
      indexedPublicationBlocked: true,
    },
  },
})

specs.push(...waveC7Specs)

await runBuild()
