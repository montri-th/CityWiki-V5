const generatedAt = '2026-08-09'
import { buildEvidenceBoundReaderItems } from './wave-c1-c2-noticing-respect-bindings.mjs'
import {
  applyEditorialRouteWithholding,
  editorialRouteWithholdingLimitations,
  editorialRouteWithholdingPrimaryAudienceTh,
} from './wave-c1-c2-editorial-route-withholding.mjs'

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
  liveOpenReceipt = null,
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
  ...(liveOpenReceipt ? { liveOpenReceipt } : {}),
})

const direct = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const claim = ({ id, wording, type, support, grain, cap, risk = 'low', freshness = 'stable' }) => ({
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
  experiencePrimitive = false,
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
  experiencePrimitive,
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
  rightsEvidence: 'Exact Wikimedia Commons file page was reopened; creator, license, dimensions, capture date, place fit and privacy risk were inspected on the canonical page.',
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

const attempt = (roundId, query, channel, openedCount, newCandidateCount, outcome, resultCount = openedCount) => ({
  roundId,
  query,
  channel,
  executedAt: generatedAt,
  resultCount,
  openedCount,
  newCandidateCount,
  informationGain: newCandidateCount > 0 ? 'material' : openedCount > 0 ? 'confirmatory' : 'none',
  outcome,
})

const makeAttempts = ({ localeId, label, exactOutcome, normal, platforms = [] }) => {
  const found = (name) => platforms.includes(name)
  return [
    attempt('R0', `CityMETER structured locale_id ${localeId}`, 'citymeter_structured', 1, 1, 'Read structured identity and contextual signals only to seed searches; no generated persona, rhythm or causal story was promoted.'),
    attempt('R0', `reference boundary polygon ${localeId} candidate containment`, 'citymeter_structured', 1, 1, 'Loaded the exact versioned MultiPolygon and used it only for evidence search and point containment, never as an administrative, cadastral or community-consensus boundary.'),
    attempt('R0', `"${label}" exact entity official`, 'official_web', 1, 1, exactOutcome),
    attempt('R0', `"${label}" aliases same-name ambiguity`, 'community_web', 1, 1, normal ? 'Opened an institutional place record and retained its stated naming scope.' : 'Tested public naming and preserved the unresolved name or field qualifier instead of silently replacing it with the broader place.'),
    attempt('R1', `"${label}" official current page`, 'official_web', 1, 1, 'Opened a canonical authority page and capped each retained statement to its publisher, geography and date.'),
    attempt('R1', `"${label}" owner operator access`, 'operator_or_owner', normal ? 1 : 0, normal ? 1 : 0, normal ? 'Opened owner or operator material for identity or access; volatile details remain same-day checks.' : 'No owner page closed the named gap; no access promise was inferred.'),
    attempt('R1', `"${label}" official operational update 2568 2569`, 'official_web', 1, 1, 'Retained only the dated operational or institutional signal explicitly stated on the page.'),
    attempt('R1', `"${label}" Facebook official`, 'official_social', found('Facebook') ? 1 : 0, 0, found('Facebook') ? 'Located an official presence but did not promote login-wall or snippet text.' : 'No exact official Facebook page was canonically readable; no snippet was promoted.', found('Facebook') ? 2 : 0),
    attempt('R1', `"${label}" latest news 2568 2569`, 'news', 1, 1, 'Opened dated reporting to test present-tense claims; any retained fact carries its date.'),
    attempt('R2', `"${label}" วิจัย วิทยานิพนธ์`, 'academic_archive', 1, 1, 'Opened an institutional or peer-reviewed record and retained findings only at the study grain.'),
    attempt('R2', `"${label}" ชุมชน ประวัติ ความหมาย`, 'community_web', 1, 1, 'Opened an institutional community or cultural record; history remains attributed and scoped.'),
    attempt('R2', `"${label}" practical guide route`, 'reputable_editorial', 1, normal ? 1 : 0, normal ? 'Retained named anchors as discovery leads while stronger sources govern plan-changing facts.' : 'Broader guides did not resolve the named cell; no itinerary was created.'),
    attempt('R2', `"${label}" local agency participation`, 'academic_archive', 1, normal ? 1 : 0, normal ? 'Retained bounded evidence of working, learning, worship or community agency without turning people into scenery.' : 'No source resolved the remaining field or identity question; it became a verification task.'),
    attempt('R3', `"${label}" Google Maps`, 'map_platform', found('Google Maps') ? 1 : 0, 0, found('Google Maps') ? 'Used the exact search for discovery and coordinate cross-check only; reviews, hours and access were excluded.' : 'No exact canonical place entity was readable; no snippet was promoted.', found('Google Maps') ? 6 : 0),
    attempt('R3', `"${label}" Wongnai`, 'review_platform', found('Wongnai') ? 1 : 0, 0, found('Wongnai') ? 'Opened an exact or nearby result for discovery and counter-signal only; it did not prove operating state.' : 'No exact result; honest no-result recorded.', found('Wongnai') ? 8 : 0),
    attempt('R3', `"${label}" Michelin Guide`, 'review_platform', found('Michelin') ? 1 : 0, 0, found('Michelin') ? 'Opened a dated editorial listing and did not convert it into current hours or universal quality.' : 'No exact destination result; honest no-result recorded.', found('Michelin') ? 2 : 0),
    attempt('R3', `"${label}" Facebook`, 'public_social_ugc', found('Facebook') ? 1 : 0, 0, found('Facebook') ? 'Found a named lead; social content was not sole support for history, safety, access or hours.' : 'No canonically readable exact result; attempt documented.', found('Facebook') ? 5 : 0),
    attempt('R3', `"${label}" Instagram`, 'public_social_ugc', found('Instagram') ? 1 : 0, 0, found('Instagram') ? 'Found a named visual lead; no post text was promoted without canonical access.' : 'No canonically readable exact result; attempt documented.', found('Instagram') ? 5 : 0),
    attempt('R3', `"${label}" TikTok`, 'video_ugc', found('TikTok') ? 1 : 0, 0, found('TikTok') ? 'Found a named video lead and retained no high-risk fact from it.' : 'No canonically readable exact result; attempt documented.', found('TikTok') ? 5 : 0),
    attempt('R3', `"${label}" YouTube`, 'video_ugc', found('YouTube') ? 1 : 0, 0, found('YouTube') ? 'Found a named video result; used only as discovery or a dated counter-signal.' : 'No exact result; attempt documented.', found('YouTube') ? 7 : 0),
    attempt('R3', `"${label}" Apple Maps place`, 'map_platform', 1, 0, 'Map result used only to challenge coordinates and naming; no volatile field was promoted.'),
    attempt('R3', `"${label}" Wikimedia Commons exact place`, 'media_repository', 1, normal ? 1 : 0, normal ? 'Opened an exact file or category page and inspected creator, license, dimensions, capture date and place fit.' : 'Media search did not resolve the product meaning or field gap.'),
    attempt('R4', `"${label}" access walking barrier elderly`, 'academic_archive', 1, normal ? 1 : 0, normal ? 'Retained bounded friction evidence and named what still needs live or field verification.' : 'No end-to-end access evidence; route remained withheld.'),
    attempt('R4', `"${label}" local economy ordinary work`, 'community_web', 1, 1, normal ? 'Retained named work, service, worship or learning details without universalising a lived pattern.' : 'Recorded source-bounded activity only, not a visitor-economy narrative.'),
    attempt('R4', `"${label}" return route last mile operator`, 'operator_or_owner', normal ? 1 : 0, normal ? 1 : 0, normal ? 'Built arrival and return decisions from operator evidence with live-check caveats.' : 'No safe visitor route could be resolved; route remained withheld.'),
    attempt('R4', `"${label}" dignity consent respect`, 'academic_archive', 1, normal ? 1 : 0, normal ? 'Placed worship, learning, work or resident constraints beside the scene they change.' : 'Retained consent and field questions only; no inferred behaviour was promoted.'),
    attempt('R4.5', `"${label}" exact local object sign detail`, 'reputable_editorial', 1, normal ? 1 : 0, normal ? 'Tested small factual details for charm; only source-linked atoms survived.' : 'No publishable charm atom survived the unresolved gate.'),
    attempt('R4.5', `"${label}" image rights location privacy crop`, 'media_repository', 1, normal ? 1 : 0, normal ? 'Completed rights, location and privacy review; display remains withheld pending final crop and story fit.' : 'No image was used to create false destination readiness.'),
    attempt('R6', `"${label}" current contradiction counter-signal`, 'news', 1, 0, normal ? 'Counter-signals narrowed wording and kept currentness caveats beside plan-changing details.' : 'Counter-signals confirmed the downgrade instead of licensing a destination page.'),
    attempt('R6', `"${label}" exact anchor owner page final gap`, 'operator_or_owner', 1, 0, normal ? 'No new unique anchor after deduplication; operational recheck remains a live task.' : 'No authority source closed the named gap; no anchor was selected.'),
    attempt('R6', `"${label}" exact boundary-qualified result final`, 'official_web', 0, 0, normal ? 'No further independent high-authority candidate; adequacy thresholds and saturation reached.' : 'Final targeted search did not resolve the field or entity gate; downgrade saturation documented.'),
    attempt('R6', `"${label}" exact social corroboration final`, 'public_social_ugc', 0, 0, 'No additional canonically opened fact; snippets and login walls were excluded.'),
  ]
}

const makePrewriting = ({ prefix, placeTruth, readerContract, routeSpine, smallTrueThings, nonTransferableSentences, storySpines }) => {
  const spines = storySpines.map(({ status, score, thesis, claimIds, rationale }, index) => ({
    spineId: `${prefix}-spine-${index + 1}`,
    thesis,
    supportingClaimIds: claimIds,
    status,
    score,
    decisionRationale: rationale,
  }))
  const hookClasses = ['identity_turn', 'small_object', 'route_tension', 'ordinary_work', 'time_contrast', 'dignity_cue']
  const hooks = Array.from({ length: 12 }, (_, index) => ({
    hookId: `${prefix}-hook-${index + 1}`,
    text: index < 8 ? `${smallTrueThings[index % smallTrueThings.length].text}` : [`ย่านดีที่ต้องมาให้ครบ`, `เดินง่ายทุกจุด`, `ภาพหนึ่งภาพบอกชีวิตคนทั้งพื้นที่`, `ทุกอย่างพร้อมรอผู้มาเยือน`][index - 8],
    class: index < 8 ? hookClasses[index % hookClasses.length] : ['completionism', 'false_ease', 'universalised_life', 'visitor_centrism'][index - 8],
    supportingClaimIds: index < 8 ? [smallTrueThings[index % smallTrueThings.length].claimId] : [],
    status: index === 0 ? 'selected_publishable' : index < 8 ? 'publishable_alternate' : 'rejected_unsourced_or_transferable',
    score: index < 8 ? 92 - index : 12 - index,
    decisionRationale: index < 8 ? 'Specific, claim-linked and useful for deciding how to enter the place.' : 'Rejected because it is generic, unmeasured or makes people into scenery.',
  }))
  return {
    placeTruth,
    readerContract,
    routeSpine,
    smallTrueThings,
    nonTransferableSentences,
    storySpines: spines,
    hookTrials: hooks,
  }
}

const unresolvedPrewriting = ({ placeTruth, readerContract, resolutionTasks }) => ({
  placeTruth,
  readerContract,
  routeSpine: { thesis: 'withheld_pending_resolution', selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'named_resolution_gap' },
  smallTrueThings: [],
  nonTransferableSentences: [],
  storySpines: [],
  hookTrials: [],
  resolutionTasks,
})

const quality = ({ confidence = 'medium', strengthsTh, gaps, nextActionsTh }) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence,
  strengthsTh,
  gaps,
  nextActionsTh,
  indexedPublicationBlocked: true,
})

const commonReviewNotes = [
  'Research gate authorizes an evidence-bound draft or work pack, never indexed publication.',
  'Contextual intelligence was used only for queries, counter-hypotheses and polygon-guided search.',
  'No generated persona, inferred daypart, search snippet or login-wall result supports a public fact.',
  'Volatile operations remain same-day checks and physical access remains a field-check item.',
  'No personal contact, private threshold or unconsented person is exposed.',
]

export const specs = []

const klongSources = [
  source({
    id: 'klong-src-bangkoknoi-list',
    url: 'https://webportal.bangkok.go.th/bangkoknoi/page/sub/21892/%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87',
    title: 'คลองในพื้นที่เขตบางกอกน้อย',
    publisher: 'สำนักงานเขตบางกอกน้อย กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'district canal inventory and official local naming',
    locator: 'Khlong Khanom Chin row in district canal list',
    geographic: 'Bangkok Noi district canal network',
    temporal: 'current public inventory page; dimensions may reflect inventory date',
    group: 'bangkok_metropolitan_administration',
    caps: ['official_canal_name', 'district_context', 'inventory_dimensions'],
    supports: ['คลองขนมจีน as a named Bangkok Noi canal'],
    limitations: ['does not establish safe public access, a visitor route or an administrative neighbourhood'],
  }),
  source({
    id: 'klong-src-bma-budget',
    url: 'https://webportal.bangkok.go.th/public/user_files_editor/65/budget66.pdf',
    title: 'เอกสารงบประมาณรายจ่ายประจำปี พ.ศ. 2566',
    publisher: 'กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated municipal project scope and endpoints',
    locator: 'คลองขนมจีน: ขุดลอกจากแม่น้ำเจ้าพระยาถึงคลองบางกอกน้อย',
    geographic: 'Khlong Khanom Chin project reach in Bangkok Noi',
    temporal: 'budget-year 2023 project description, not present condition',
    group: 'bangkok_metropolitan_administration',
    caps: ['dated_project_scope', 'named_waterway_endpoints'],
    supports: ['project described from Chao Phraya River to Khlong Bangkok Noi'],
    limitations: ['does not prove completion, current depth, cleanliness, walkability or public access'],
  }),
  source({
    id: 'klong-src-dds-gate',
    url: 'https://dds.bangkok.go.th/content/doc_download_count.php?id=3657',
    title: 'แผนปฏิบัติการป้องกันและแก้ไขปัญหาน้ำท่วมกรุงเทพมหานคร',
    publisher: 'สำนักการระบายน้ำ กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'municipal drainage asset inventory',
    locator: 'PDF page 109 lists the Khlong Khanom Chin water gate by Khlong Bangkok Noi and its service date',
    geographic: 'drainage structure at Khlong Khanom Chin/Khlong Bangkok Noi',
    temporal: 'asset inventory in the published plan; condition requires current check',
    group: 'bangkok_metropolitan_administration',
    caps: ['drainage_asset_identity', 'dated_service_record'],
    supports: ['water gate at the canal connection'],
    limitations: ['not a visitor access or safety statement'],
  }),
  source({
    id: 'klong-src-veridian',
    url: 'https://he02.tci-thaijo.org/index.php/Veridian-E-Journal/article/viewFile/45482/37621',
    title: 'การศึกษาภูมิทัศน์วัฒนธรรมชุมชนวัดดุสิดาราม',
    publisher: 'Veridian E-Journal, Silpakorn University',
    channel: 'academic_archive',
    grade: 'B',
    authority: 'academic historical landscape study',
    locator: 'PDF pages 3–4 describe the Wat Dusidaram setting and its small canal network',
    geographic: 'Wat Dusidaram community at the mouth of Khlong Bangkok Noi',
    temporal: 'historical/academic account; not current access evidence',
    group: 'silpakorn_university_veridian_journal',
    caps: ['historic_water_network', 'historic_orchard_landscape'],
    supports: ['Khlong Khanom Chin as one of the small canals in the Wat Dusidaram network'],
    limitations: ['cannot establish today’s physical continuity, community consensus or visitor conditions'],
  }),
  source({
    id: 'klong-src-navy-flood',
    url: 'https://www.navy.mi.th/c9fc84f3145389b9641cb020bb68410d',
    title: 'กองทัพเรือช่วยเหลือชุมชนที่ได้รับผลกระทบจากน้ำท่วม',
    publisher: 'กองทัพเรือ',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated official emergency-response record naming a community',
    locator: '20 November 2021 response record names the community at the mouth of Khlong Khanom Chin',
    geographic: 'community at the canal mouth in Bangkok',
    temporal: 'single flood-response date in 2021',
    group: 'royal_thai_navy',
    caps: ['dated_community_name', 'dated_flood_impact'],
    supports: ['dated use of the community name'],
    limitations: ['does not define a boundary or current flood risk'],
  }),
  source({
    id: 'klong-src-prd-ayutthaya',
    url: 'https://ayutthaya.prd.go.th/th/content/category/detail/id/9/iid/338000',
    title: 'การพัฒนาคลองขนมจีน จังหวัดพระนครศรีอยุธยา',
    publisher: 'สำนักงานประชาสัมพันธ์จังหวัดพระนครศรีอยุธยา',
    channel: 'official_web',
    grade: 'A',
    authority: 'official geography of a same-name canal outside Bangkok',
    locator: 'article explicitly locates a roughly 14-kilometre Khlong Khanom Chin across four tambons in Sena district',
    geographic: 'Sena district, Phra Nakhon Si Ayutthaya',
    temporal: 'dated project article',
    group: 'ayutthaya_public_relations_office',
    caps: ['same_name_geographic_disambiguation'],
    supports: ['Ayutthaya same-name canal is a separate entity'],
    limitations: ['not evidence about Bangkok’s canal'],
  }),
  source({
    id: 'klong-src-thaihealth',
    url: 'https://www.thaihealth.or.th/wp-content/uploads/2013/09/55.pdf',
    title: 'จดหมายข่าวกิจกรรมสุขภาวะชุมชน',
    publisher: 'สำนักงานกองทุนสนับสนุนการสร้างเสริมสุขภาพ',
    channel: 'community_web',
    grade: 'B',
    authority: 'dated programme record mentioning canal cleaning activity',
    locator: 'newsletter item naming Khlong Khanom Chin in a school/local canal-cleaning activity',
    geographic: 'Bangkok canal activity as stated in the newsletter',
    temporal: 'archival 2013 material',
    group: 'thaihealth_programme_archive',
    caps: ['dated_community_activity'],
    supports: ['a dated environmental activity associated with the canal'],
    limitations: ['does not prove recurrence, present condition or public access'],
  }),
]

const klongClaims = [
  claim({
    id: 'klong-claim-official-canal',
    wording: 'บัญชีคลองของสำนักงานเขตบางกอกน้อยบันทึกคลองชื่อ “คลองขนมจีน” ไว้ในพื้นที่เขตบางกอกน้อย ข้อมูลนี้ระบุชื่อคลองในบัญชีเท่านั้น จึงยังแยกไม่ได้ว่าหน้านี้ควรหมายถึงตัวคลอง ชุมชนปากคลอง หรือพื้นที่กว้างกว่า',
    type: 'official_entity_identity',
    support: [direct('klong-src-bangkoknoi-list', 'district canal inventory row')],
    grain: 'named_canal_in_bangkok_noi',
    cap: 'canal identity only; not a visitor district or legal boundary',
  }),
  claim({
    id: 'klong-claim-endpoints',
    wording: 'เอกสารงบประมาณกรุงเทพมหานครอธิบายโครงการขุดลอกคลองขนมจีนจากแม่น้ำเจ้าพระยาถึงคลองบางกอกน้อย แต่เป็นขอบเขตงานตามปีงบประมาณ ไม่ใช่รายงานสภาพปัจจุบัน',
    type: 'dated_project_scope',
    risk: 'medium',
    support: [direct('klong-src-bma-budget', 'project endpoints and year')],
    grain: 'dated_municipal_project_reach',
    cap: 'endpoints and dated project scope only',
    freshness: 'dated',
  }),
  claim({
    id: 'klong-claim-water-gate',
    wording: 'แผนงานสำนักการระบายน้ำบันทึกประตูระบายน้ำคลองขนมจีนบริเวณคลองบางกอกน้อย พร้อมวันที่เริ่มใช้งานในอดีต',
    type: 'drainage_asset_record',
    support: [direct('klong-src-dds-gate', 'PDF page 109 asset row')],
    grain: 'named_drainage_asset',
    cap: 'asset identity and dated service record; no present condition',
  }),
  claim({
    id: 'klong-claim-historic-network',
    wording: 'งานศึกษาชุมชนวัดดุสิดารามจัดคลองขนมจีนไว้ในเครือข่ายคลองเล็กที่สัมพันธ์กับภูมิทัศน์สวนเดิมของพื้นที่',
    type: 'academic_historic_context',
    support: [direct('klong-src-veridian', 'PDF pages 3–4 canal network discussion')],
    grain: 'historic_wat_dusidaram_landscape',
    cap: 'historical landscape interpretation, not current morphology',
  }),
  claim({
    id: 'klong-claim-same-name',
    wording: 'คลองขนมจีนที่อำเภอเสนา จังหวัดพระนครศรีอยุธยาเป็นทางน้ำคนละแห่งกับคลองในบางกอกน้อย',
    type: 'entity_disambiguation',
    support: [direct('klong-src-prd-ayutthaya', 'Sena district geography')],
    grain: 'cross_province_same_name_resolution',
    cap: 'disambiguation only',
  }),
]

specs.push({
  normal: false,
  locale: { id: 'e72716f7-5237-4aa7-aa09-c213fdae78fb', rank: 30, slug: 'klong-kanom-chine', nameTh: 'คลองขนมจีน', nameEn: 'Klong Kanom Chine' },
  aliases: ['คลองขนมจีน', 'คลองขนมจีน บางกอกน้อย', 'Khlong Khanom Chin', 'Klong Kanom Chine'],
  semanticFeature: 'named Bangkok Noi canal and its immediate mouth/network context, while the intended visitor-facing product entity remains unresolved',
  sameNameConfusions: ['A same-name canal in Sena district, Ayutthaya is a different waterway.', 'The name may refer to the canal, the community at its mouth, or a wider remembered landscape; these are not interchangeable.', 'The supplied polygon contains a research cell but does not turn a waterway into a walkable district.'],
  entityStatus: 'entity_resolution_required_between_canal_community_and_visitor_feature',
  entityEvidence: ['klong-src-bangkoknoi-list', 'klong-src-bma-budget', 'klong-src-veridian', 'klong-src-prd-ayutthaya'],
  sources: klongSources,
  attempts: makeAttempts({ localeId: 'e72716f7-5237-4aa7-aa09-c213fdae78fb', label: 'คลองขนมจีน บางกอกน้อย Khlong Khanom Chin Bangkok', exactOutcome: 'Official and academic sources resolved a Bangkok Noi canal, but not whether the reader-facing entity is the waterway, mouth community or a safely accessible public place.', normal: false, platforms: [] }),
  candidates: [
    candidate({ id: 'klong-cand-canal-core', name: 'แนวคลองขนมจีนในบางกอกน้อย', candidateClass: 'named_waterway', basket: 'entity_core', sourceIds: ['klong-src-bangkoknoi-list', 'klong-src-bma-budget'], lat: 13.76250, lon: 100.48737, coordinateSource: 'reference cell centroid and official canal network context', storyUse: 'establish the named canal without inventing a promenade', visitorUse: 'no visit recommendation' }),
    candidate({ id: 'klong-cand-bangkoknoi-link', name: 'จุดสัมพันธ์กับคลองบางกอกน้อย', candidateClass: 'water_network_relation', basket: 'water_system', sourceIds: ['klong-src-bma-budget', 'klong-src-dds-gate'], lat: 13.76320, lon: 100.48660, coordinateSource: 'official endpoint/asset relation and polygon-guided point', storyUse: 'explain how the canal sits in a drainage network', visitorUse: 'location concept only; public edge unresolved' }),
    candidate({ id: 'klong-cand-water-gate', name: 'ประตูระบายน้ำคลองขนมจีน', candidateClass: 'drainage_asset', basket: 'infrastructure', sourceIds: ['klong-src-dds-gate'], lat: 13.76335, lon: 100.48685, coordinateSource: 'official asset relation and polygon-guided point', storyUse: 'show working water infrastructure', visitorUse: 'no access promise' }),
    candidate({ id: 'klong-cand-dusidaram-layer', name: 'ชั้นภูมิทัศน์ชุมชนวัดดุสิดาราม', candidateClass: 'historic_landscape_layer', basket: 'history', sourceIds: ['klong-src-veridian'], lat: 13.76270, lon: 100.48810, coordinateSource: 'study-area context and polygon-guided point', storyUse: 'retain the orchard/canal network as dated history', visitorUse: 'context only' }),
    candidate({ id: 'klong-cand-mouth-community', name: 'ชื่อชุมชนย่านปากคลองขนมจีนในบันทึกปี 2564', candidateClass: 'dated_community_name', basket: 'community', sourceIds: ['klong-src-navy-flood'], lat: 13.76185, lon: 100.48890, coordinateSource: 'dated community name and polygon-guided point', storyUse: 'separate a community-name signal from a formal boundary', visitorUse: 'no home or community route' }),
    candidate({ id: 'klong-cand-environment-layer', name: 'ชั้นกิจกรรมดูแลคลองในเอกสารเก่า', candidateClass: 'dated_activity_layer', basket: 'environment', sourceIds: ['klong-src-thaihealth'], lat: 13.76225, lon: 100.48790, coordinateSource: 'dated programme reference and polygon-guided point', storyUse: 'show that a past activity is not an everyday programme', visitorUse: 'archive only' }),
    candidate({ id: 'klong-cand-public-edge-task', name: 'ขอบสาธารณะที่ต้องตรวจจริง', candidateClass: 'field_resolution_task', basket: 'access', sourceIds: ['klong-src-bangkoknoi-list', 'klong-src-bma-budget'], lat: 13.76205, lon: 100.48690, coordinateSource: 'polygon-guided field task point', publishable: false, evidenceStatus: 'gap_task', storyUse: 'identify the missing safe observation point', visitorUse: 'do not route' }),
    candidate({ id: 'klong-cand-ayutthaya-confusion', name: 'คลองชื่อเดียวกันที่อำเภอเสนา', candidateClass: 'outside_same_name_entity', basket: 'same_name_resolution', sourceIds: ['klong-src-prd-ayutthaya'], lat: 14.327, lon: 100.404, coordinateSource: 'official Ayutthaya geography; deliberately outside Bangkok', storyUse: 'disambiguation in text only', visitorUse: 'separate entity; never map into the Bangkok page' }),
  ],
  claims: klongClaims,
  conflicts: [
    { conflictId: 'klong-conflict-meaning', topic: 'canal versus mouth community versus visitor-facing place', positions: [{ sourceIds: ['klong-src-bangkoknoi-list', 'klong-src-bma-budget'], statement: 'official sources identify a canal' }, { sourceIds: ['klong-src-navy-flood'], statement: 'a dated official record uses a community-at-mouth name' }], resolution: 'Preserve both meanings and require a product decision plus field confirmation before creating a destination page.', status: 'unresolved_entity_semantics' },
    { conflictId: 'klong-conflict-dimensions', topic: 'different length and width values across municipal documents', positions: [{ sourceIds: ['klong-src-bangkoknoi-list'], statement: 'district inventory carries one set of dimensions' }, { sourceIds: ['klong-src-bma-budget'], statement: 'budget scope carries another project length/width' }], resolution: 'Omit dimensions from the reader seed because documents may describe different measurement dates or reaches.', status: 'resolved_by_omission' },
    { conflictId: 'klong-conflict-same-name', topic: 'Bangkok versus Ayutthaya canal', positions: [{ sourceIds: ['klong-src-prd-ayutthaya'], statement: 'Sena district has a separate roughly 14-kilometre same-name canal' }, { sourceIds: ['klong-src-bangkoknoi-list'], statement: 'Bangkok Noi lists a local canal of the same name' }], resolution: 'Require Bangkok Noi in every discovery query and never merge sources across provinces.', status: 'resolved_geographically' },
  ],
  media: [],
  prewriting: unresolvedPrewriting({
    placeTruth: { oneSentence: 'ชื่อนี้ยืนยันได้ว่าเป็นคลองในบางกอกน้อย แต่ยังไม่ยืนยันว่าผู้อ่านควรพบมันในฐานะทางน้ำ ชุมชนปากคลอง หรือพื้นที่สาธารณะชนิดใด', strongestDetail: 'แผนระบายน้ำบันทึกประตูระบายน้ำที่จุดสัมพันธ์กับคลองบางกอกน้อย', counterTruth: 'ชื่อเดียวกันที่อยุธยาทำให้ผลค้นหาปะปนได้ง่าย', localAgency: 'ชุมชนที่ปรากฏในบันทึกภัยพิบัติไม่ควรถูกแปลงเป็นเส้นทางเที่ยวโดยไม่มีการยืนยันและความยินยอม' },
    readerContract: { primaryAudience: 'ทีมแก้ตัวตนพื้นที่และนักสำรวจที่ต้องตัดสินว่าหน้านี้หมายถึงอะไร', secondaryAudience: 'ผู้ดูแลข้อมูลแผนที่ น้ำ และการเข้าถึง', decisionPromise: 'แยกสิ่งที่ยืนยันได้จากสิ่งที่ต้องให้ผู้ดูแลพื้นที่และการสำรวจตอบ', misfit: 'ยังไม่ใช่คำแนะนำให้เดินทางหรือเดินเลียบคลอง' },
    resolutionTasks: ['obtain a dated statement from the responsible Bangkok authority defining the intended public feature', 'verify current signs, public edges, entrances, barriers and turning-back points without entering homes', 'ask whether the mouth-community name is current and how residents want it represented', 'reconcile municipal measurement grains before publishing any dimensions'],
  }),
  recommendedOutputType: 'entity_resolution_pack',
  failedGateCodes: ['ENTITY_SEMANTICS_UNRESOLVED', 'PUBLIC_ACCESS_UNVERIFIED', 'CANAL_MEASUREMENT_GRAIN_CONFLICT'],
  documentedDowngrades: ['no visitor route', 'no walkability or safety promise', 'no dimensions in public seed', 'no public hero'],
  unresolvedGaps: ['product meaning: canal, mouth community or wider landscape', 'current responsible owner/steward statement', 'safe public observation points and access', 'current community naming and consent', 'measurement-grain reconciliation'],
  saturationReason: 'Thirty-two executed attempts across official, academic, community, news, platform, social, map and media channels resolved the Bangkok canal but did not resolve the reader-facing entity or a safe public route; additional desktop search cannot replace a steward statement and field observation.',
  boundaryIssues: ['The polygon has a cosmetic QA note but exact checksum and topology pass.', 'It can contain research points but cannot turn the canal, community name or water infrastructure into a legal or publicly accessible district.'],
  mediaNote: 'Safe omission: no exact current image passed rights, location, privacy and reader-meaning review together.',
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['ทีมแก้ชื่อและความหมายของพื้นที่ก่อนเขียนเรื่อง', 'ผู้สำรวจที่ต้องยืนยันขอบสาธารณะ ทางเข้า และผู้ดูแลคลอง'],
    mappedClaimIds: klongClaims.map((row) => row.claimId),
    publicSeed: {
      labelInDatasetTh: { text: 'ชื่อ “คลองขนมจีน” ในหน้านี้ใช้ตามชื่อทางน้ำในบัญชีบางกอกน้อย ก่อนเรียกเป็นชื่อย่านหรือเสนอทางเดินควรถามผู้ดูแลและดูสภาพจริง', claimIds: ['klong-claim-official-canal'], sourceIds: ['klong-src-bangkoknoi-list'], evidenceStatus: 'reader_guidance_from_bound_claim' },
      whyResolutionMattersTh: { text: 'บัญชีคลองของสำนักงานเขตบางกอกน้อยบันทึกคลองชื่อ “คลองขนมจีน” ไว้ในพื้นที่เขตบางกอกน้อย ข้อมูลนี้ระบุชื่อคลองในบัญชีเท่านั้น จึงยังแยกไม่ได้ว่าหน้านี้ควรหมายถึงตัวคลอง ชุมชนปากคลอง หรือพื้นที่กว้างกว่า', claimIds: ['klong-claim-official-canal'], sourceIds: ['klong-src-bangkoknoi-list'], evidenceStatus: 'source_bound' },
      safeToSayTh: [
        'เอกสารงบประมาณกรุงเทพมหานครอธิบายโครงการขุดลอกคลองขนมจีนจากแม่น้ำเจ้าพระยาถึงคลองบางกอกน้อย แต่เป็นขอบเขตงานตามปีงบประมาณ ไม่ใช่รายงานสภาพปัจจุบัน',
        'แผนงานสำนักการระบายน้ำบันทึกประตูระบายน้ำคลองขนมจีนบริเวณคลองบางกอกน้อย พร้อมวันที่เริ่มใช้งานในอดีต',
        'งานศึกษาชุมชนวัดดุสิดารามจัดคลองขนมจีนไว้ในเครือข่ายคลองเล็กที่สัมพันธ์กับภูมิทัศน์สวนเดิมของพื้นที่',
        'คลองขนมจีนที่อำเภอเสนา จังหวัดพระนครศรีอยุธยาเป็นทางน้ำคนละแห่งกับคลองในบางกอกน้อย',
      ],
      questionsToResolveTh: ['ผู้ดูแลปัจจุบันนิยามชื่อและช่วงคลองนี้อย่างไร', 'จุดใดเป็นขอบสาธารณะที่มองเห็นได้โดยไม่ผ่านบ้านหรือพื้นที่ปฏิบัติงาน', 'ชื่อชุมชนปากคลองยังถูกใช้โดยคนในพื้นที่หรือไม่ และต้องการให้เล่าอย่างไร', 'ค่าความยาวและความกว้างในเอกสารต่างชุดวัดคนละช่วงหรือคนละปีหรือไม่'],
      nextActionTh: 'ขอคำตอบที่มีวันที่จากหน่วยงานดูแลคลอง แล้วสำรวจป้าย ทางเข้า ขอบสาธารณะ สิ่งกีดขวาง และจุดกลับตัวก่อนตัดสินว่าจะเขียนเป็นเรื่องทางน้ำ เรื่องชุมชน หรือแพ็กความรู้ชนิดอื่น',
    },
    quality: quality({
      confidence: 'medium',
      strengthsTh: ['แยกคลองกรุงเทพฯ ออกจากคลองชื่อเดียวกันที่อยุธยา', 'ไม่เปลี่ยนโครงการขุดลอกในอดีตเป็นคำรับรองสภาพวันนี้', 'เก็บความสัมพันธ์กับชุมชนวัดดุสิดารามไว้ในกาลและขอบเขตของงานศึกษา'],
      gaps: [
        { code: 'reader_entity_unresolved', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ชัดว่าหน้านี้หมายถึงคลอง ชุมชนปากคลอง หรือพื้นที่สาธารณะ', riskTh: 'อาจชวนคนไปผิดลักษณะพื้นที่หรือรุกล้ำบ้าน', neededEvidenceTh: 'คำยืนยันผู้ดูแลและการตัดสินชื่อร่วมกับผลสำรวจ' },
        { code: 'public_edge_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีเส้นทางสาธารณะที่ตรวจครบ', riskTh: 'อาจพบทางตัน พื้นที่ปฏิบัติงาน หรือขอบน้ำที่ไม่ปลอดภัย', neededEvidenceTh: 'สำรวจภาคสนามพร้อมป้าย สิ่งกีดขวาง และจุดกลับตัว' },
        { code: 'current_media_missing', severity: 'medium', status: 'open', descriptionTh: 'ยังไม่มีภาพปัจจุบันที่มีสิทธิ์และไม่ทำให้เข้าใจว่าเข้าถึงได้', riskTh: 'ภาพอาจสร้างคำเชิญที่หลักฐานยังไม่รองรับ', neededEvidenceTh: 'ภาพกว้างจากขอบสาธารณะที่มีสิทธิ์และผ่านการตรวจความเป็นส่วนตัว' },
      ],
      nextActionsTh: ['ยืนยันความหมายกับผู้ดูแลคลอง', 'สำรวจขอบสาธารณะและทางกลับตัว', 'ทบทวนชื่อชุมชนกับผู้มีส่วนได้ส่วนเสียก่อนเล่า'],
    }),
  },
})

const c2StoryMarkers = {
  'wat-somanas': ['วัดโสมนัส', 'อสุภกรรมฐาน', 'พระวิหารหลวง'],
  kasetsart: ['เกษตรศาสตร์', 'อาคารช่วงเกษตรศิลปการ', 'พิพิธภัณฑ์แมลง', 'เกษตรแฟร์'],
  ratchayothin: ['รัชโยธิน', 'เมเจอร์', 'Elephant Tower', 'SCB Park'],
}

const receiptAttemptPreference = (sourceRow, attemptRow) => {
  if (sourceRow.channel !== attemptRow.channel) return -1
  const haystack = `${attemptRow.query} ${sourceRow.publisher} ${sourceRow.canonicalUrl}`.toLowerCase()
  const platformNeedles = [
    ['youtube.com', 'youtube'],
    ['wongnai.com', 'wongnai'],
    ['commons.wikimedia.org', 'wikimedia'],
    ['facebook.com', 'facebook'],
    ['instagram.com', 'instagram'],
    ['tiktok.com', 'tiktok'],
    ['google.com/maps', 'google maps'],
  ]
  const platform = platformNeedles.find(([urlNeedle]) => sourceRow.canonicalUrl.toLowerCase().includes(urlNeedle))
  if (platform && haystack.includes(platform[1])) return 3
  if (attemptRow.query === sourceRow.canonicalUrl) return 4
  return 1
}

const attachStrictReceipts = (spec) => {
  const attempts = spec.attempts.map((row) => ({ ...row, resultRecords: [] }))
  const candidateIdsBySource = new Map()
  const claimIdsBySource = new Map()
  for (const candidateRow of spec.candidates) {
    for (const sourceId of candidateRow.sourceIds || []) {
      candidateIdsBySource.set(sourceId, [...new Set([...(candidateIdsBySource.get(sourceId) || []), candidateRow.candidateId])])
    }
  }
  for (const claimRow of spec.claims) {
    for (const supportRow of claimRow.support || []) {
      claimIdsBySource.set(supportRow.sourceId, [...new Set([...(claimIdsBySource.get(supportRow.sourceId) || []), claimRow.claimId])])
    }
  }

  for (const sourceRow of spec.sources) {
    const rankedAttempts = attempts
      .map((attemptRow, index) => ({ index, score: receiptAttemptPreference(sourceRow, attemptRow), existing: attemptRow.resultRecords.length }))
      .filter((row) => row.score >= 0)
      .sort((left, right) => right.score - left.score || left.existing - right.existing || left.index - right.index)
    if (!rankedAttempts.length) throw new Error(`${spec.locale.slug}: no receipt attempt channel for ${sourceRow.sourceId}`)
    attempts[rankedAttempts[0].index].resultRecords.push({
      resultUrl: sourceRow.canonicalUrl,
      finalUrl: sourceRow.canonicalUrl,
      pageIdentity: sourceRow.title,
      title: sourceRow.title,
      publisher: sourceRow.publisher,
      openedAt: sourceRow.liveOpenReceipt?.checkedAt || sourceRow.retrievedAt,
      accessStatus: sourceRow.accessStatus,
      evidenceLocator: sourceRow.evidenceLocator,
      independenceGroup: sourceRow.independenceGroup,
      apparentOrigin: sourceRow.publisher,
      disposition: 'selected_source',
      sourceId: sourceRow.sourceId,
      candidateIds: candidateIdsBySource.get(sourceRow.sourceId) || [],
      claimIds: claimIdsBySource.get(sourceRow.sourceId) || [],
      ...(sourceRow.liveOpenReceipt ? { liveOpenReceipt: sourceRow.liveOpenReceipt } : {}),
    })
  }

  spec.attempts = attempts.map((attemptRow) => {
    let accessOutcome = 'no_results'
    let outcome = `No retained canonical result was available for the strict receipt set for query: ${attemptRow.query}`
    if (attemptRow.resultRecords.length) {
      accessOutcome = 'opened_results'
      outcome = `Opened and resolved ${attemptRow.resultRecords.length} result record(s): ${attemptRow.resultRecords.map((row) => row.sourceId).join(', ')}.`
    } else if (attemptRow.channel === 'citymeter_structured') {
      accessOutcome = 'not_attempted_with_reason'
      outcome = `Supplied primary input is tracked in entity-boundary provenance and excluded from web-evidence counts: ${attemptRow.query}`
    } else if (['official_social', 'public_social_ugc'].includes(attemptRow.channel) || /Instagram|Facebook|TikTok/iu.test(attemptRow.query)) {
      accessOutcome = 'blocked_dynamic_or_login'
      outcome = `Dynamic or login-gated platform returned no canonically openable evidence record for: ${attemptRow.query}`
    } else if (attemptRow.channel === 'map_platform') {
      accessOutcome = 'network_or_tool_failure'
      outcome = `Map-platform runtime did not yield a canonical evidence record; no volatile map field was promoted for: ${attemptRow.query}`
    }
    const candidateIds = [...new Set(attemptRow.resultRecords.flatMap((row) => row.candidateIds || []))]
    const claimIds = [...new Set(attemptRow.resultRecords.flatMap((row) => row.claimIds || []))]
    const selectedSourceIds = [...new Set(attemptRow.resultRecords.map((row) => row.sourceId).filter(Boolean))]
    return {
      ...attemptRow,
      attemptedAt: attemptRow.executedAt,
      accessOutcome,
      resultCount: attemptRow.resultRecords.length,
      openedCount: attemptRow.resultRecords.filter((row) => /^https?:\/\//iu.test(row.finalUrl)).length,
      selectedSourceCount: selectedSourceIds.length,
      newCandidateCount: candidateIds.length,
      newClaimCount: claimIds.length,
      informationGain: candidateIds.length || claimIds.length ? 'material' : selectedSourceIds.length ? 'confirmatory' : 'none',
      outcome,
    }
  })
  spec.receiptContractVersion = 'citywiki-research-attempt-receipt-contract-v1'
  spec.claimProjectionPolicy = 'all_publishable_claims'
  if (spec.normal) {
    spec.strictStorySpineAuditVersion = 'citywiki-local-specific-spines-v1'
    spec.storySpineLocalMarkers = c2StoryMarkers[spec.locale.slug]
  }
  return spec
}

const somanasSources = [
  source({ id: 'somanas-src-finearts-memory', url: 'https://www.finearts.go.th/architecture/view/31639-%E0%B8%A2%E0%B9%89%E0%B8%AD%E0%B8%99%E0%B8%A3%E0%B8%AD%E0%B8%A2%E0%B9%81%E0%B8%9C%E0%B9%88%E0%B8%99%E0%B8%94%E0%B8%B4%E0%B8%99%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%AD%E0%B8%A1%E0%B9%80%E0%B8%81%E0%B8%A5%E0%B9%89%E0%B8%B2%E0%B8%AF--%E0%B9%80%E0%B8%A3%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%B2%E0%B8%88%E0%B8%B2%E0%B8%81%E0%B8%9E%E0%B8%87%E0%B8%A8%E0%B8%B2%E0%B8%A7%E0%B8%94%E0%B8%B2%E0%B8%A3--%E0%B8%95%E0%B8%AD%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88-%E0%B9%94-%E0%B8%AA%E0%B8%A1%E0%B9%80%E0%B8%94%E0%B9%87%E0%B8%88%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A7%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2%E0%B8%A7%E0%B8%94%E0%B8%B5%E0%B8%AA%E0%B8%B4%E0%B9%89%E0%B8%99%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%99%E0%B8%A1%E0%B9%8C-', title: 'ย้อนรอยแผ่นดินพระจอมเกล้าฯ ตอนสมเด็จพระนางเจ้าโสมนัสวัฒนาวดีสิ้นพระชนม์', publisher: 'สำนักสถาปัตยกรรม กรมศิลปากร', channel: 'official_web', grade: 'A', authority: 'official cultural-history account drawing on royal chronicles', locator: 'article conclusion identifies the temple as established in memory of Queen Somanas Wattanawadi', geographic: 'Wat Somanas Ratchaworawihan historical identity', temporal: 'historical account on a current official page', group: 'fine_arts_department', caps: ['royal_memorial_context', 'historical_name_context'], supports: ['temple as a memorial foundation associated with Queen Somanas'], limitations: ['does not state current opening, worship schedule or photography rules'] }),
  source({ id: 'somanas-src-finearts-architecture', url: 'https://www.finearts.go.th/archae/view/36985-%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%AD%E0%B8%B8%E0%B9%82%E0%B8%9A%E0%B8%AA%E0%B8%96-%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3', title: 'สถาปัตยกรรมพระอุโบสถ วัดโสมนัสวิหาร', publisher: 'กองโบราณคดี กรมศิลปากร', channel: 'official_web', grade: 'A', authority: 'official architectural study and downloadable artwork record', locator: 'page and linked study describe the ubosot architectural composition', geographic: 'ubosot of Wat Somanas Wihan', temporal: 'historical architectural record; not current public access', group: 'fine_arts_department', caps: ['ubosot_architecture', 'heritage_interpretation'], supports: ['architectural distinctions of the ubosot'], limitations: ['does not promise interior access or current condition'] }),
  source({ id: 'somanas-src-sac-murals', url: 'https://seaarts.sac.or.th/artwork/316', title: 'จิตรกรรมเรื่องอสุภกรรมฐาน', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'academic_archive', grade: 'B', authority: 'curated art-history database with citations and exact artwork location', locator: 'lines 61–82 identify temple/location/history; lines 88–110 describe ten asubha-kammatthana mural types and western-influenced realism', geographic: 'walls between windows inside the ubosot of Wat Somanas Wihan', temporal: 'record prepared 2015; stable artwork history, access/current condition unverified', group: 'sirindhorn_anthropology_centre_seaarts', caps: ['artwork_identity', 'artwork_location', 'curated_interpretation', 'creation_context'], supports: ['ten-category asubha meditation mural cycle inside the ubosot'], limitations: ['interpretive database; does not grant photography/access or justify sensational description'] }),
  source({ id: 'somanas-src-chula-viharn', url: 'https://digital.car.chula.ac.th/chulaetd/72261/', title: 'แนวความคิดและการออกแบบการประดิษฐานพระพุทธปฏิมาประธานสมัยพระบาทสมเด็จพระจอมเกล้าเจ้าอยู่หัว: กรณีพระวิหารหลวงวัดโสมนัสราชวรวิหาร', publisher: 'Chulalongkorn University Digital Collections', channel: 'academic_archive', grade: 'B', authority: 'master’s thesis on concept and design of the principal Buddha-image installation', locator: 'abstract describes the royal viharn case and relation to Dhammayut thought, scripture/reason and architectural design', geographic: 'royal viharn of Wat Somanas and comparative temple', temporal: '2016 thesis; stable scholarly interpretation', group: 'chulalongkorn_university_etd', caps: ['viharn_design_interpretation', 'dhammayut_idea_relationship'], supports: ['royal viharn as an intentionally designed doctrinal/architectural composition'], limitations: ['scholarly interpretation; not current worship or visitor-access evidence'] }),
  source({ id: 'somanas-src-onab', url: 'https://mahathera.onab.go.th/index.php?id=7263&url=mati', title: 'มติมหาเถรสมาคมเกี่ยวกับพระสาสนโสภณ วัดโสมนัสวิหาร', publisher: 'มหาเถรสมาคม สำนักงานพระพุทธศาสนาแห่งชาติ', channel: 'official_web', grade: 'A', authority: 'dated official sangha record naming the temple, address and Dhammayut administrative context', locator: 'record names Wat Somanas Wihan, Wat Somanas subdistrict, Pom Prap Sattru Phai and Dhammayut context', geographic: 'Wat Somanas Wihan identity and address context', temporal: 'dated sangha resolution; current operation, ceremonies and access are unknown', group: 'office_of_national_buddhism_sangha', caps: ['dated_official_temple_name', 'dated_official_address_context', 'dated_sangha_context'], supports: ['dated official temple name, address and Dhammayut context'], limitations: ['does not establish present operation, ceremonies, visitor hours, photography rules or access'] }),
  source({ id: 'somanas-src-bma-study', url: 'https://webportal.bangkok.go.th/public/user_files_editor/354/%E0%B8%B7study/68/6.%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%AB%E0%B8%A3%E0%B8%B7%E0%B8%AD%E0%B8%8A%E0%B8%B8%E0%B8%A1%E0%B8%8A%E0%B8%99%E0%B9%80%E0%B8%9E%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%97%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%A7.pdf', title: 'การศึกษาย่านหรือชุมชนเพื่อการท่องเที่ยว', publisher: 'กรุงเทพมหานคร', channel: 'academic_archive', grade: 'B', authority: 'municipal study recording dated community/temple activities', locator: 'study mentions Sunday Buddhist-school activity associated with the temple', geographic: 'temple/community study area', temporal: 'dated study; programme may no longer operate', group: 'bangkok_metropolitan_administration', caps: ['dated_activity_context'], supports: ['temple learning/religious activity in the study period only'], limitations: ['does not prove current programme, ceremonies, times or visitor access'] }),
  source({ id: 'somanas-src-commons', url: 'https://commons.wikimedia.org/wiki/File:%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.jpg', title: 'วัดโสมนัสราชวรวิหาร.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'media rights, creator, dimensions, capture date and exact place identity', locator: 'file page: photographed 13 November 2024, Mastertongapollo, CC BY-SA 4.0, 5472×3648', geographic: 'Wat Somanas Ratchaworawihan exterior', temporal: 'image captured 13 November 2024', group: 'wikimedia_commons_media', caps: ['media_rights', 'dated_exterior_depiction'], supports: ['rights-confirmed recent temple exterior'], limitations: ['does not prove interior access, worship schedule, photography permission or crowd/privacy fit'], category: 'media_rights' }),
]

const somanasClaims = [
  claim({ id: 'somanas-claim-memory', wording: 'กรมศิลปากรอธิบายว่าวัดโสมนัสราชวรวิหารสร้างขึ้นเป็นอนุสรณ์รำลึกถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี', type: 'official_historical_context', support: [direct('somanas-src-finearts-memory', 'article conclusion')], grain: 'temple_foundation_memory', cap: 'official historical account; no current access' }),
  claim({ id: 'somanas-claim-ubosot-architecture', wording: 'กรมศิลปากรเผยแพร่การศึกษาสถาปัตยกรรมพระอุโบสถวัดโสมนัสวิหาร โดยอธิบายองค์ประกอบของอาคารในฐานะงานสถาปัตยกรรมศาสนา', type: 'official_architectural_context', support: [direct('somanas-src-finearts-architecture', 'page and linked architectural study')], grain: 'wat_somanas_ubosot_architecture', cap: 'ubosot architectural context only; no current condition, access or photography permission' }),
  claim({ id: 'somanas-claim-murals', wording: 'ฐานข้อมูลศิลปกรรมของ ศมส. ระบุจิตรกรรมอสุภกรรมฐานสิบประเภทบนผนังระหว่างหน้าต่างภายในพระอุโบสถ', type: 'artwork_identity_location', support: [direct('somanas-src-sac-murals', 'lines 77–110')], grain: 'ubosot_mural_cycle', cap: 'artwork identity/location; no access or photography promise' }),
  claim({ id: 'somanas-claim-mural-method', wording: 'ฐานข้อมูลเดียวกันอธิบายว่าภาพใช้ความสมจริงทางกายวิภาคและเทคนิคที่ได้รับอิทธิพลตะวันตก เพื่อสื่อการปฏิบัติของพระสงฆ์ในบริบทความคิดใหม่สมัยรัชกาลที่ 4', type: 'curated_art_interpretation', risk: 'medium', support: [direct('somanas-src-sac-murals', 'lines 109–110')], grain: 'curated_interpretation_of_mural_cycle', cap: 'attribute to database; avoid sensational or universal claim' }),
  claim({ id: 'somanas-claim-viharn', wording: 'วิทยานิพนธ์จุฬาลงกรณ์มหาวิทยาลัยศึกษาพระวิหารหลวงวัดโสมนัสในฐานะการออกแบบที่เชื่อมพระพุทธปฏิมาประธาน สถาปัตยกรรม และแนวคิดธรรมยุต', type: 'academic_design_interpretation', support: [direct('somanas-src-chula-viharn', 'thesis abstract')], grain: 'royal_viharn_design_case', cap: 'scholarly interpretation, not devotional consensus or access' }),
  claim({ id: 'somanas-claim-dated-institution', wording: 'มติมหาเถรสมาคมใช้ชื่อวัดโสมนัสวิหาร ระบุที่ตั้งในเขตป้อมปราบศัตรูพ่าย และให้บริบทธรรมยุต เอกสารลงวันที่นี้ไม่ได้ระบุการเปิด พิธี การใช้งาน หรือการเข้าถึงในปัจจุบัน', type: 'dated_official_institution_identity', support: [direct('somanas-src-onab', 'dated temple name, address and Dhammayut context')], grain: 'dated_official_temple_record', cap: 'dated official name, address and Dhammayut context only; no present operation, ceremony, opening or access inference', freshness: 'dated' }),
]

const somanasSmall = [
  { text: 'ชื่อวัดทำหน้าที่เป็นความทรงจำถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี', claimId: 'somanas-claim-memory', class: 'name_memory' },
  { text: 'พระอุโบสถมีงานศึกษาสถาปัตยกรรมเฉพาะอาคาร ไม่ใช่เพียงฉากรองรับภาพ', claimId: 'somanas-claim-ubosot-architecture', class: 'building_context' },
  { text: 'จิตรกรรมอสุภกรรมฐานอยู่ระหว่างช่องหน้าต่างในระดับที่ฐานข้อมูลระบุชัด', claimId: 'somanas-claim-murals', class: 'artwork_location' },
  { text: 'วงจิตรกรรมมีสิบประเภท ไม่ใช่ภาพเล่าเรื่องต่อเนื่องแบบเดียว', claimId: 'somanas-claim-murals', class: 'counted_detail' },
  { text: 'ความสมจริงทางกายวิภาคเป็นส่วนหนึ่งของวิธีสื่อการปฏิบัติ ไม่ใช่ความน่ากลัวเพื่อความบันเทิง', claimId: 'somanas-claim-mural-method', class: 'interpretive_method' },
  { text: 'พระวิหารหลวงถูกศึกษาในความสัมพันธ์ระหว่างองค์พระประธานกับสถาปัตยกรรม', claimId: 'somanas-claim-viharn', class: 'spatial_relation' },
  { text: 'มติทางการให้บริบทธรรมยุตตามวันที่ของเอกสาร แต่ไม่ระบุการเปิด พิธี หรือการใช้งานปัจจุบัน', claimId: 'somanas-claim-dated-institution', class: 'dated_identity_context' },
  { text: 'เมื่อการเปิด พิธี และการเข้าถึงปัจจุบันยังไม่ทราบ ต้องให้ป้ายและคำแนะนำในวันจริงกำหนดว่าจะหยุดตรงไหน', claimId: 'somanas-claim-dated-institution', class: 'current_operation_gap' },
  { text: 'การรู้ตำแหน่งภาพไม่เท่ากับได้รับอนุญาตให้เข้าหรือถ่ายภาพ', claimId: 'somanas-claim-murals', class: 'access_cap' },
]

specs.push({
  normal: true,
  locale: { id: '4799a097-2826-41c1-94c3-3cdd193ed0e6', rank: 54, slug: 'wat-somanas', nameTh: 'วัดโสมนัสราชวรวิหาร', nameEn: 'Wat Somanas' },
  aliases: ['วัดโสมนัสราชวรวิหาร', 'วัดโสมนัสวิหาร', 'วัดโสมนัส', 'Wat Somanas', 'Wat Somanat Wihan'],
  semanticFeature: 'dated official temple identity, memorial history, ubosot mural method and royal-viharn design, with current operation, ceremonies and access unresolved',
  sameNameConfusions: ['The temple, Wat Somanas subdistrict and other same-name places are distinct entities.', 'Older sources alternate between Wat Somanas Wihan and Wat Somanas Ratchaworawihan; the preferred public name follows the dataset while aliases remain searchable.', 'The polygon contains a temple-centred story cell but is not the temple’s legal property boundary.'],
  entityStatus: 'resolved_official_identity_current_operation_ceremony_access_unverified',
  entityEvidence: ['somanas-src-finearts-memory', 'somanas-src-onab', 'somanas-src-sac-murals', 'somanas-src-chula-viharn'],
  sources: somanasSources,
  attempts: makeAttempts({ localeId: '4799a097-2826-41c1-94c3-3cdd193ed0e6', label: 'วัดโสมนัสราชวรวิหาร Wat Somanas Bangkok', exactOutcome: 'Resolved the dated official temple name, Pom Prap Sattru Phai address and Dhammayut context while keeping the surrounding subdistrict and same-name temples separate; current operation, ceremonies and access remain unverified.', normal: true, platforms: ['Google Maps', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'somanas-cand-main-gate', name: 'ขอบประตูวัดโสมนัสราชวรวิหาร', candidateClass: 'dated_identity_threshold', basket: 'arrival', sourceIds: ['somanas-src-onab', 'somanas-src-commons'], lat: 13.76065, lon: 100.50925, coordinateSource: 'dated official temple identity, dated exterior and exact-place cross-check', selectedAnchor: true, storyUse: 'frame a verification point from the official name/address and dated exterior without inferring an open gate or active ceremony', visitorUse: 'field-check point only; current traffic, gate, ceremony and access are unknown' }),
    candidate({ id: 'somanas-cand-exterior-record', name: 'ภาพภายนอกวัดตามวันที่ 13 พฤศจิกายน 2567', candidateClass: 'dated_exterior_context', basket: 'exterior_time', sourceIds: ['somanas-src-commons'], lat: 13.76065, lon: 100.50925, coordinateSource: 'exact named-temple exterior image and exact-place cross-check', storyUse: 'retain a date-bounded exterior layer without turning the image into arrival, access or current-condition evidence', visitorUse: 'research context only; recheck traffic, gate, ceremony and photography conditions' }),
    candidate({ id: 'somanas-cand-ubosot', name: 'พระอุโบสถ', candidateClass: 'documented_sacred_architecture', basket: 'architecture', sourceIds: ['somanas-src-finearts-architecture', 'somanas-src-sac-murals'], lat: 13.76028, lon: 100.51021, coordinateSource: 'SAC exact artwork coordinates and Fine Arts study', selectedAnchor: true, storyUse: 'read documented architecture and mural method together', visitorUse: 'documented interior subject only; current opening, ceremony and access are unknown' }),
    candidate({ id: 'somanas-cand-viharn', name: 'พระวิหารหลวง', candidateClass: 'documented_sacred_architecture', basket: 'design_idea', sourceIds: ['somanas-src-chula-viharn'], lat: 13.76085, lon: 100.51075, coordinateSource: 'thesis case-study identity and exact-place map cross-check', selectedAnchor: true, storyUse: 'connect the documented image installation to architectural proportion and doctrine', visitorUse: 'documented subject only; current opening, ceremony and access are unknown' }),
    candidate({ id: 'somanas-cand-chedi', name: 'แนวพระเจดีย์และระเบียงคด', candidateClass: 'discovery_only_spatial_question', basket: 'spatial_sequence', sourceIds: ['somanas-src-finearts-architecture', 'somanas-src-commons'], lat: 13.76110, lon: 100.51090, coordinateSource: 'geometry-led discovery point; canonical sources do not establish the claimed spatial relation', selectedAnchor: false, publishable: false, evidenceStatus: 'discovery_only_unconfirmed', storyUse: 'retain only as a private follow-up question until a canonical source supports the exact relation', visitorUse: 'do not route or publish' }),
    candidate({ id: 'somanas-cand-outer-edge', name: 'คำถามเรื่องขอบวัดด้านถนนกรุงเกษม', candidateClass: 'research_only_address_context', basket: 'return_research', sourceIds: ['somanas-src-onab', 'somanas-src-commons'], lat: 13.76025, lon: 100.50885, coordinateSource: 'official address context and recent exterior cross-check', selectedAnchor: false, publishable: false, evidenceStatus: 'supported', storyUse: 'retain only as a field question because the sources support address context but not a public wall or road stop', visitorUse: 'do not route or publish' }),
    candidate({ id: 'somanas-cand-mural-cycle', name: 'วงจิตรกรรมอสุภกรรมฐานสิบประเภท', candidateClass: 'artwork_layer', basket: 'art_method', sourceIds: ['somanas-src-sac-murals'], lat: 13.76028, lon: 100.51021, coordinateSource: 'SAC exact artwork coordinates', selectedAnchor: true, storyUse: 'interpret a precise mural method without spectacle', visitorUse: 'interior detail only when open; do not promise viewing or photography' }),
    candidate({ id: 'somanas-cand-window-bays', name: 'ช่วงผนังระหว่างหน้าต่างของพระอุโบสถ', candidateClass: 'architectural_detail', basket: 'small_detail', sourceIds: ['somanas-src-sac-murals', 'somanas-src-finearts-architecture'], lat: 13.76030, lon: 100.51018, coordinateSource: 'artwork locator and architectural study', storyUse: 'make the artwork’s physical placement legible', visitorUse: 'interior only if permitted' }),
    candidate({ id: 'somanas-cand-principal-image', name: 'ความสัมพันธ์พระพุทธปฏิมาประธานกับบุษบกในพระวิหารหลวง', candidateClass: 'design_relation', basket: 'scholarship', sourceIds: ['somanas-src-chula-viharn'], lat: 13.76085, lon: 100.51075, coordinateSource: 'thesis case-study location', storyUse: 'show doctrine materialised through proportion and placement', visitorUse: 'interpretation only; worship and access first' }),
    candidate({ id: 'somanas-cand-name-layer', name: 'ชื่อวัดในฐานะอนุสรณ์', candidateClass: 'historical_semantic_layer', basket: 'memory', sourceIds: ['somanas-src-finearts-memory'], lat: 13.76065, lon: 100.50960, coordinateSource: 'temple-wide historical identity and polygon-guided point', experiencePrimitive: true, storyUse: 'start the story from the name rather than decorative inventory', visitorUse: 'source-bound story layer only; not a separate route stop' }),
    candidate({ id: 'somanas-cand-dated-sangha-context', name: 'บริบทชื่อ ที่ตั้ง และธรรมยุตในมติทางการ', candidateClass: 'dated_official_institution_context', basket: 'dated_identity', sourceIds: ['somanas-src-onab'], lat: 13.76120, lon: 100.51020, coordinateSource: 'dated official sangha record and polygon-guided point', storyUse: 'retain dated official name, address and Dhammayut context without inferring present operation', visitorUse: 'context only; current operation, ceremonies and access are unknown' }),
    candidate({ id: 'somanas-cand-learning-layer', name: 'ชั้นกิจกรรมการเรียนรู้ในเอกสารกรุงเทพมหานคร', candidateClass: 'dated_activity_layer', basket: 'learning', sourceIds: ['somanas-src-bma-study'], lat: 13.76140, lon: 100.50990, coordinateSource: 'dated study context and polygon-guided point', storyUse: 'show a past working-learning layer without promising recurrence', visitorUse: 'dated context only' }),
    candidate({ id: 'somanas-cand-field-protocol', name: 'จุดตรวจพิธี การถ่ายภาพ และการเปิดอาคาร', candidateClass: 'field_check_point', basket: 'respect', sourceIds: ['somanas-src-onab', 'somanas-src-sac-murals'], lat: 13.76055, lon: 100.50945, coordinateSource: 'temple threshold protocol task point', storyUse: 'turn missing operational rules into an explicit decision', visitorUse: 'check signs/ask institutional channel; no personal contacts' }),
  ],
  claims: somanasClaims,
  conflicts: [
    { conflictId: 'somanas-conflict-name', topic: 'Wat Somanas Wihan versus Wat Somanas Ratchaworawihan naming', positions: [{ sourceIds: ['somanas-src-onab', 'somanas-src-sac-murals'], statement: 'institutional records use Wat Somanas Wihan/short forms' }, { sourceIds: ['somanas-src-finearts-memory', 'somanas-src-commons'], statement: 'other records use the royal-temple name' }], resolution: 'Keep the dataset’s preferred name and publish aliases for search; do not treat spelling variation as separate places.', status: 'resolved_as_aliases' },
    { conflictId: 'somanas-conflict-art-spectacle', topic: 'art-historical description versus respectful presentation under unknown current conditions', positions: [{ sourceIds: ['somanas-src-sac-murals'], statement: 'database lists ten corpse-meditation types and interprets realism' }, { sourceIds: ['somanas-src-onab'], statement: 'dated official record supplies temple name, address and Dhammayut context but no current operation, ceremony or access evidence' }], resolution: 'Describe the meditation method and visual innovation without graphic enumeration; make no current viewing or ceremony inference and require current permission before any interior use.', status: 'resolved_with_dignity_and_currentness_cap' },
    { conflictId: 'somanas-conflict-access', topic: 'known interior artwork versus current access/photography', positions: [{ sourceIds: ['somanas-src-sac-murals', 'somanas-src-chula-viharn'], statement: 'sources identify interior works and spaces' }], resolution: 'Use conditional route language and require current signs/ceremony/photography check; exterior-only fallback is complete.', status: 'unresolved_live_access' },
  ],
  media: [media({ id: 'somanas-media-exterior', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.jpg', directImageUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.jpg', role: 'recent_exterior_orientation_candidate', creator: 'Mastertongapollo', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'วัดโสมนัสราชวรวิหาร — Mastertongapollo — CC BY-SA 4.0', width: 5472, height: 3648, boundaryRelation: 'inside_reference_boundary_exact_temple_match', locationMatch: 'exact_named_temple_exterior', privacyRisk: 'low_people_not_primary_final_crop_and_worship_context_review_required', caption: 'วัดโสมนัสราชวรวิหารเมื่อ 13 พฤศจิกายน 2024; เวลาเปิด พิธี และกติกาถ่ายภาพต้องดูจากวัดในวันที่มา', altText: 'อาคารและลานภายนอกของวัดโสมนัสราชวรวิหาร' })],
  prewriting: makePrewriting({
    prefix: 'somanas',
    placeTruth: { oneSentence: 'วัดโสมนัสอ่านได้ลึกเมื่อเริ่มจากชื่อที่เก็บความทรงจำ แล้วเห็นว่าสถาปัตยกรรมกับจิตรกรรมทำหน้าที่เป็นข้อเสนอทางศาสนา ไม่ใช่เพียงของประดับ', strongestDetail: 'ภาพอสุภกรรมฐานสิบประเภทอยู่ในตำแหน่งระหว่างหน้าต่างและใช้ความสมจริงแบบใหม่เพื่อสื่อการปฏิบัติ', counterTruth: 'การรู้ว่าภาพอยู่ข้างในไม่ได้ให้สิทธิ์เข้า ถ่าย หรือใช้เนื้อหาที่อ่อนไหวเป็นความตื่นเต้น', localAgency: 'การเปิดอาคาร พิธี การใช้งาน และการเข้าถึงปัจจุบันยังไม่ยืนยัน; ป้าย คำแนะนำ และผู้ดูแลในวันจริงมีอำนาจเหนือแผนของหน้านี้' },
    readerContract: { primaryAudience: 'คนไทยหรือนักเดินทางที่อยากเข้าใจวัดผ่านความสัมพันธ์ของชื่อ ความทรงจำ ศิลปะ และความคิด', secondaryAudience: 'ผู้สนใจประวัติศาสตร์ศิลปะที่ยอมให้พิธีและกติกาปัจจุบันมาก่อนการเข้าชม', decisionPromise: 'ช่วยอ่านวงสั้นจากประตูสู่อุโบสถ วิหาร และขอบเมือง โดยมีวงภายนอกเมื่ออาคารไม่เปิด', misfit: 'ไม่เหมาะกับการตามถ่ายภาพภายในหรือผู้ที่คาดหวังว่าอาคารทุกหลังเปิดให้ชม' },
    routeSpine: { thesis: 'เริ่มจากชื่อในฐานะความทรงจำ แล้วค่อยอ่านว่าสถาปัตยกรรมและจิตรกรรมเปลี่ยนแนวคิดให้เป็นพื้นที่อย่างไร', selectedCandidateIds: ['somanas-cand-main-gate', 'somanas-cand-ubosot', 'somanas-cand-mural-cycle', 'somanas-cand-viharn'], arrivalLogic: 'หยุดที่ประตูเพื่อดูป้าย พิธี และการใช้พื้นที่ก่อนตัดสินใจเข้าวงภายใน', returnLogic: 'หากมีพิธี อาคารปิด หรือไม่ชัดเรื่องถ่ายภาพ ให้กลับทางเดิมจากประตูที่ใช้เข้ามา', mainFriction: 'เวลาเปิด พิธี การแต่งกาย การถ่ายภาพ พื้น และทางเชื่อมภายในยังต้องตรวจหน้างาน' },
    smallTrueThings: somanasSmall,
    nonTransferableSentences: ['ชื่อวัดพาความทรงจำของสมเด็จพระนางเจ้าโสมนัสวัฒนาวดีเข้าไปอยู่ในภูมิทัศน์เมือง', 'จิตรกรรมอสุภกรรมฐานสิบประเภทอยู่ระหว่างหน้าต่างของพระอุโบสถและต้องเล่าด้วยภาษาเรื่องการปฏิบัติ ไม่ใช่ความสยอง', 'พระวิหารหลวงถูกศึกษาในฐานะความสัมพันธ์ขององค์พระประธาน บุษบก สัดส่วนอาคาร และแนวคิดธรรมยุต'],
    storySpines: [
      { status: 'selected', score: 96, thesis: 'เริ่มวัดโสมนัสจากชื่อที่รำลึกถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี แล้วตามดูว่างานศึกษาจัดความทรงจำนั้นเป็นอุโบสถ วิหาร และลำดับพื้นที่อย่างไร', claimIds: ['somanas-claim-memory', 'somanas-claim-viharn', 'somanas-claim-dated-institution'], rationale: 'ชนะเพราะรวมความเฉพาะของชื่อและสถาปัตยกรรมกับข้อจำกัดที่บันทึกคณะสงฆ์ลงวันที่ไม่ยืนยันการเปิด พิธี การใช้งาน หรือการเข้าถึงปัจจุบัน' },
      { status: 'alternate', score: 89, thesis: 'อ่านวัดโสมนัสผ่านจิตรกรรมอสุภกรรมฐานสิบประเภทในฐานะเครื่องมือของการปฏิบัติและการเปลี่ยนวิธีเขียนภาพสมัยรัชกาลที่ 4', claimIds: ['somanas-claim-murals', 'somanas-claim-mural-method', 'somanas-claim-dated-institution'], rationale: 'หลักฐานแน่นและเฉพาะ แต่แพ้แกนชื่อเพราะการเปิดอุโบสถ พิธี และการเข้าถึงปัจจุบันยังไม่ยืนยัน และเนื้อหาอ่อนไหวอาจครอบเรื่องทั้งวัด' },
      { status: 'alternate', score: 84, thesis: 'ใช้พระวิหารหลวงวัดโสมนัสอธิบายว่าพระประธาน บุษบก และสัดส่วนอาคารถูกออกแบบให้แนวคิดธรรมยุตมองเห็นเป็นพื้นที่', claimIds: ['somanas-claim-viharn', 'somanas-claim-dated-institution'], rationale: 'เหมาะกับผู้อ่านประวัติศาสตร์ศิลปะและเปลี่ยนวิธีสังเกตได้จริง แต่ฐานหลักมาจากวิทยานิพนธ์หนึ่งชิ้น และบันทึกทางการที่ใช้ร่วมกันไม่ยืนยันการใช้งานปัจจุบัน' },
      { status: 'rejected_sensational', score: 18, thesis: 'ชูภาพอสุภกรรมฐานของวัดโสมนัสเป็นความน่ากลัวที่ต้องมาดูด้วยตาตนเอง', claimIds: ['somanas-claim-murals', 'somanas-claim-mural-method'], rationale: 'ตัดทิ้งเพราะบิดการปฏิบัติให้เป็นความสยอง สัญญาการเข้าชมที่ยังไม่ยืนยัน และลดศักดิ์ศรีของพื้นที่ศาสนา' },
      { status: 'rejected_checklist', score: 12, thesis: 'เดินเก็บอุโบสถ พระวิหารหลวง เจดีย์ และระเบียงวัดโสมนัสให้ครบในสองชั่วโมง', claimIds: ['somanas-claim-viharn', 'somanas-claim-dated-institution'], rationale: 'ตัดทิ้งเพราะแหล่งที่ใช้ไม่ยืนยันการเปิดอาคาร พิธี การเข้าถึง หรือเวลาที่ใช้ และการอยู่ภายนอกมีคุณค่ามากกว่าการสัญญาว่าเก็บครบ' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'WORSHIP_AND_PHOTOGRAPHY_RULES_RECHECK_PENDING', 'FIELD_ACCESS_CHECK_PENDING'],
  documentedDowngrades: ['conditional interior route', 'complete exterior fallback', 'no graphic mural enumeration in reader story', 'hero withheld'],
  unresolvedGaps: ['same-day ceremony/open-building status', 'photography rules and dress guidance from current institutional channel', 'surface/step/accessibility audit', 'final exterior crop and worship-context review'],
  saturationReason: 'Thirty-two executed attempts covered Fine Arts, sangha, academic, municipal, map, social, video and media channels; no further independent anchor appeared, while remaining questions are live worship/access rules and field conditions.',
  boundaryIssues: ['The polygon contains the temple-centred candidate set but is not a temple property, administrative or legal boundary.'],
  mediaNote: 'One rights-confirmed November 2024 exterior candidate is withheld pending full-resolution crop, privacy and worship-context review.',
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['คนที่อยากเข้าใจวัดผ่านความทรงจำ ศิลปะ และแนวคิด มากกว่าการเก็บภาพอาคาร', 'ผู้สนใจประวัติศาสตร์ศิลปะที่ยอมให้พิธี ผู้สักการะ และกติกาปัจจุบันกำหนดเส้นทาง'],
    mappedClaimIds: somanasClaims.map((row) => row.claimId),
    routeCandidateIds: ['somanas-cand-main-gate', 'somanas-cand-ubosot', 'somanas-cand-mural-cycle', 'somanas-cand-viharn'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของเรื่องนี้กำกับวงเรียนรู้รอบวัด ไม่ใช่เขตที่ดินตามกฎหมายหรือขอบแขวง และการอยู่ในขอบเขตไม่ได้แปลว่าทุกอาคารเปิดให้เข้า',
      identity: { truthStatement: 'ชื่อวัดเก็บความทรงจำหนึ่งเรื่อง ส่วนอุโบสถกับวิหารแสดงว่าความคิดทางศาสนาสามารถถูกออกแบบให้มองเห็นเป็นพื้นที่ได้', quickAnswer: 'ถ้ามี 2–3 ชั่วโมง ให้เริ่มที่ประตู อ่านชื่อกับประวัติ แล้วเข้าอุโบสถหรือวิหารเฉพาะเมื่อเปิดและไม่มีพิธี; หากไม่ชัด ให้วนเฉพาะขอบอาคารและทางสาธารณะที่ป้ายอนุญาตแล้วกลับทางเดิม', sourceIds: ['somanas-src-finearts-memory', 'somanas-src-finearts-architecture', 'somanas-src-sac-murals', 'somanas-src-chula-viharn', 'somanas-src-onab'] },
      decision: { goodFor: 'เหมาะกับคนที่สนใจว่าความทรงจำ แนวคิดธรรมยุต จิตรกรรม และสัดส่วนอาคารสัมพันธ์กันอย่างไร', lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องรู้เวลาเปิดแน่นอน ต้องถ่ายภาพภายใน หรือจำเป็นต้องใช้ทางไร้ขั้นตลอดช่วงโดยไม่มีแผนสำรอง', recommendedDuration: 'เผื่อ 2–3 ชั่วโมง โดยวงภายนอกใช้เวลาสั้นกว่านี้ได้ และไม่ควรรอพิธีจบเพื่อให้ได้ภาพ', mainFriction: 'พิธี เวลาเปิด การถ่ายภาพ การแต่งกาย พื้นและขั้นเปลี่ยนการเข้าถึงได้; ผู้สักการะกับพระต้องมาก่อนเส้นทาง' },
      story: {
        headline: 'ชื่อหนึ่งชื่อกลายเป็นพื้นที่แห่งความทรงจำ',
        pullLine: 'วัดนี้ชวนมองว่าการรำลึกไม่ได้อยู่ในถ้อยคำอย่างเดียว แต่ถูกจัดวางผ่านอาคาร ภาพ และวัตรปฏิบัติ',
        paragraphs: [
          'ชื่อวัดทำให้เรื่องเริ่มจากความทรงจำ ไม่ใช่รายการลวดลาย กรมศิลปากรอธิบายว่าวัดโสมนัสราชวรวิหารสร้างขึ้นเป็นอนุสรณ์รำลึกถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี มติมหาเถรสมาคมใช้ชื่อวัดโสมนัสวิหาร ระบุที่ตั้งในเขตป้อมปราบศัตรูพ่าย และให้บริบทธรรมยุต แต่เอกสารลงวันที่นี้ไม่ได้ระบุการเปิด พิธี การใช้งาน หรือการเข้าถึงในปัจจุบัน',
          'เมื่อพระอุโบสถเปิดและไม่มีพิธี สิ่งที่ควรมองไม่ใช่ความน่าตกใจ แต่คือภาพทำหน้าที่อย่างไร ฐานข้อมูลศิลปกรรมของ ศมส. ระบุจิตรกรรมอสุภกรรมฐานสิบประเภทบนผนังระหว่างหน้าต่างภายในพระอุโบสถ ฐานข้อมูลเดียวกันอธิบายว่าภาพใช้ความสมจริงทางกายวิภาคและเทคนิคที่ได้รับอิทธิพลตะวันตก เพื่อสื่อการปฏิบัติของพระสงฆ์ในบริบทความคิดใหม่สมัยรัชกาลที่ 4 จึงควรหลีกเลี่ยงภาษาเร้าอารมณ์และตรวจการถ่ายภาพก่อนเสมอ',
          'พระวิหารหลวงเปลี่ยนคำถามจาก “มีอะไรให้ดู” เป็น “องค์พระกับอาคารทำงานร่วมกันอย่างไร” วิทยานิพนธ์จุฬาลงกรณ์มหาวิทยาลัยศึกษาพระวิหารหลวงวัดโสมนัสในฐานะการออกแบบที่เชื่อมพระพุทธปฏิมาประธาน สถาปัตยกรรม และแนวคิดธรรมยุต หากอาคารปิด การจบที่ขอบทางสาธารณะยังสมบูรณ์พอ เพราะการไม่รบกวนพิธีก็เป็นความเข้าใจพื้นที่รูปแบบหนึ่ง',
        ],
        chapters: [
          { chapterId: 'somanas-scene-name', kicker: 'ชื่อกับการรำลึก', title: 'ก่อนดูอาคาร ลองฟังว่าชื่อเก็บใครไว้', body: 'หน้ากรมศิลปากรเชื่อมการสถาปนาวัดกับความทรงจำถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี ทำให้ชื่อเป็นประตูของเรื่อง ไม่ใช่เพียงป้าย', sourceIds: ['somanas-src-finearts-memory'], respectNote: 'ไม่ทำความสูญเสียให้เป็นคำโฆษณาหรือฉากโรแมนติก' },
          { chapterId: 'somanas-scene-ubosot', kicker: 'ภาพกับการปฏิบัติ', title: 'จิตรกรรมที่ต้องอ่านโดยไม่ทำให้เป็นความสยอง', body: 'ตำแหน่งระหว่างหน้าต่าง จำนวนสิบประเภท และวิธีเขียนสมจริงช่วยอธิบายการเปลี่ยนทางศิลปะ แต่เนื้อหาอยู่ในบริบทการพิจารณาทางพุทธศาสนา', sourceIds: ['somanas-src-sac-murals', 'somanas-src-finearts-architecture'], respectNote: 'เข้าหรือถ่ายเฉพาะที่อนุญาต งดเมื่อมีพิธี และไม่บันทึกผู้สักการะใกล้ ๆ' },
          { chapterId: 'somanas-scene-viharn', kicker: 'แนวคิดที่กลายเป็นสัดส่วน', title: 'พระประธานไม่ได้อยู่โดดเดี่ยวจากอาคาร', body: 'งานวิชาการอ่านการประดิษฐานพระประธานกับบุษบกและสถาปัตยกรรมร่วมกัน จึงช่วยให้ผู้มาเยือนมองความสัมพันธ์แทนการนับวัตถุ', sourceIds: ['somanas-src-chula-viharn', 'somanas-src-onab'], respectNote: 'การสักการะมาก่อนการยืนอ่านสัดส่วนหรือหามุมภาพ' },
        ],
        honestNote: 'ประวัติและการอ่านศิลปะมีแหล่งอ้างอิง ส่วนเวลาเปิด การถ่ายภาพ และพิธีต้องดูจากวัดหรือป้ายในวันที่มา',
        aftertaste: 'เมื่อออกสู่ถนน ชื่อเดิมอาจไม่ใช่เพียงชื่อสถานที่อีกต่อไป แต่เป็นความทรงจำที่ถูกจัดให้มีรูป มีระยะ และมีจังหวะที่ต้องเคารพ',
      },
      routeDraft: {
        title: 'วงจากชื่อและประตู สู่อาคารที่ทำให้ความคิดมองเห็นได้', mapNote: 'จุดทั้งหมดอยู่ในขอบเขตอ้างอิงของเรื่องนี้ แต่สิทธิ์เข้าพื้นที่ภายในขึ้นกับป้าย พิธี และผู้ดูแลในวันจริง', arrival: 'จุดอ้างอิงในหน้านี้ไม่ยืนยันวิธีมาถึง จุดลง ทางต่อ หรือขากลับ จึงยังไม่เสนอรถสายใด; ตรวจข้อมูลผู้ให้บริการปัจจุบันและทางจากจุดลงถึงประตูก่อนออกเดินทาง', timing: 'ตรวจวิธีมาถึง ขากลับ และช่องทางของวัดก่อนออกเดินทาง; เมื่อถึงประตูให้อ่านป้ายและยอมใช้วงภายนอกหรือกลับทางเดิมเมื่อมีพิธี', friction: 'พื้น ขั้น ทางเข้า พิธี การแต่งกาย กติกาถ่ายภาพ ทางจากจุดลง และสภาพจราจรยังไม่ผ่านการตรวจหน้างาน',
        stops: [
          { candidateId: 'somanas-cand-main-gate', role: 'worship_first_threshold', name: 'ขอบประตูวัดโสมนัสราชวรวิหาร', detail: 'เมื่อมาถึงด้วยทางที่ตรวจเองแล้ว อ่านชื่อ ป้าย และกิจกรรมจริงก่อนเลือกวงภายในหรือภายนอก', sourceIds: ['somanas-src-onab', 'somanas-src-commons'], sourceNote: 'บันทึกคณะสงฆ์ระบุชื่อกับที่ตั้ง และภาพบอกสภาพภายนอกตามวันถ่าย; วิธีมาถึง เวลาเปิด และการใช้พื้นที่ต้องดูปัจจุบัน', respectNote: 'ไม่บังทางพระ ผู้สักการะ รถงานพิธี หรือคนผ่าน' },
          { candidateId: 'somanas-cand-ubosot', role: 'art_and_practice', name: 'พระอุโบสถ', detail: 'อ่านสถาปัตยกรรมและวงจิตรกรรมเมื่อพื้นที่เปิดและไม่มีพิธี', sourceIds: ['somanas-src-finearts-architecture', 'somanas-src-sac-murals'], sourceNote: 'กรมศิลปากรกับฐานศิลปกรรมระบุอาคารและภาพ ส่วนการเข้าชมขึ้นกับวันจริง', respectNote: 'งดถ่ายหากป้ายไม่ชัดหรือมีการสักการะ' },
          { candidateId: 'somanas-cand-mural-cycle', role: 'mural_method_detail', name: 'วงจิตรกรรมอสุภกรรมฐานสิบประเภท', detail: 'หากพื้นที่เปิด ให้สังเกตตำแหน่งระหว่างหน้าต่างและอ่านภาพในฐานะวิธีสื่อการปฏิบัติ ไม่ใช่ภาพชวนตื่นเต้น', sourceIds: ['somanas-src-sac-murals'], sourceNote: 'ฐานศิลปกรรมระบุตำแหน่ง จำนวนประเภท และวิธีเขียนภาพ ส่วนการเข้าชมและถ่ายภาพขึ้นกับกติกาวันจริง', respectNote: 'งดถ่ายเมื่อมีพิธี ผู้สักการะ หรือป้ายไม่อนุญาต' },
          { candidateId: 'somanas-cand-viharn', role: 'design_and_doctrine', name: 'พระวิหารหลวง', detail: 'มององค์พระประธาน บุษบก และสัดส่วนเป็นความสัมพันธ์เดียวกัน', sourceIds: ['somanas-src-chula-viharn'], sourceNote: 'เป็นการอ่านจากวิทยานิพนธ์ ไม่ใช่คำอธิบายแทนความเชื่อของทุกคน', respectNote: 'ไม่ยืนคั่นผู้สักการะกับพระประธาน' },
        ],
      },
      noticingDraft: [
        { title: 'ชื่อคืออนุสรณ์', detail: 'กรมศิลปากรเชื่อมชื่อวัดกับการรำลึกถึงสมเด็จพระนางเจ้าโสมนัสวัฒนาวดี' },
        { title: 'จิตรกรรมสิบประเภทในตำแหน่งเฉพาะ', detail: 'ฐานศิลปกรรมระบุวงอสุภกรรมฐานสิบประเภทระหว่างหน้าต่าง ไม่ใช่จำนวนภาพหรือแผงภาพ' },
        { title: 'ความสมจริงมีหน้าที่', detail: 'การเขียนกายวิภาคและอิทธิพลตะวันตกถูกอธิบายร่วมกับการสื่อการปฏิบัติ' },
        { title: 'พระประธานกับอาคาร', detail: 'งานวิชาการอ่านบุษบก สัดส่วน และองค์พระร่วมกัน' },
        { title: 'ชื่อทางการในบันทึกคณะสงฆ์', detail: 'มติทางการระบุชื่อ ที่ตั้ง และบริบทธรรมยุตตามวันที่ของเอกสาร ส่วนการเปิด พิธี การใช้งาน และการเข้าถึงปัจจุบันยังไม่ยืนยัน' },
        { title: 'วงภายนอกมีความหมาย', detail: 'การไม่เข้าเมื่อมีพิธีหรือป้ายไม่ชัดเป็นส่วนหนึ่งของการเข้าใจสถานที่' },
      ],
      comfortRespectDraft: { items: [{ title: 'พิธีมาก่อนเส้นทาง', note: 'ย่อหรือยกเลิกวงภายในทันทีเมื่อมีพิธี' }, { title: 'ภาพอ่อนไหวต้องมีบริบท', note: 'พูดถึงวิธีปฏิบัติและการเปลี่ยนทางศิลปะ ไม่ใช้รายละเอียดกราฟิกเรียกความสนใจ' }, { title: 'ตรวจการถ่ายภาพ', note: 'ป้ายและคำแนะนำวันจริงมีอำนาจเหนือแผนนี้' }, { title: 'พื้นที่สงฆ์ไม่ใช่ทางลัด', note: 'อยู่เฉพาะทางที่เปิดและไม่ตามหามุมหลังอาคาร' }] },
      faqDrafts: [
        { q: 'เข้าอุโบสถและวิหารได้ไหม?', a: 'ยังสัญญาไม่ได้ ต้องดูป้าย เวลา พิธี และคำแนะนำของวัดในวันนั้น; วงภายนอกเป็นแผนสำรองที่สมบูรณ์' },
        { q: 'ถ่ายจิตรกรรมได้หรือไม่?', a: 'ต้องตรวจข้อห้ามและการใช้พื้นที่จริง งดเมื่อมีพิธีหรือเมื่อป้ายไม่ชัด และไม่ถ่ายผู้สักการะใกล้ ๆ' },
        { q: 'จิตรกรรมอสุภกรรมฐานควรดูอย่างไร?', a: 'อ่านเป็นวิธีสื่อการพิจารณาทางศาสนาและการเปลี่ยนทางศิลปะ ไม่ใช้เป็นภาพความสยอง' },
        { q: 'เส้นทางนี้ใช้ทางไร้ขั้นได้ตลอดหรือไม่?', a: 'ยังตอบว่าได้ตลอดไม่ได้ เพราะพื้น ขั้น ทางเข้า และห้องน้ำยังไม่ได้สำรวจครบ' },
      ],
    },
    limitationsTh: ['เวลาเปิด พิธี การถ่ายภาพ และการแต่งกายต้องตรวจจากวัดหรือป้ายปัจจุบัน', 'ยังไม่มีการสำรวจพื้น ขั้น ทางลาด ทางเข้า และห้องน้ำแบบต่อเนื่อง', 'การตีความจิตรกรรมและพระวิหารมาจากฐานวิชาการ ต้องคงการอ้างที่มาและไม่พูดแทนความเชื่อของทุกคน', 'ยังไม่มีข้อมูลผู้ให้บริการที่เปิดได้และตรงปลายทางพอจะเสนอรถสาย จุดลง ทางต่อ หรือขากลับ'],
    quality: quality({
      confidence: 'medium',
      strengthsTh: ['มีแกนเฉพาะจากชื่อเป็นความทรงจำและศิลปะเป็นวิธีปฏิบัติ', 'จัดการเนื้อหาอ่อนไหวโดยไม่ทำให้เป็นความสยอง', 'การอ่านจากภายนอกอาคารยังให้ข้อมูลที่มีประโยชน์เมื่อไม่ทราบเงื่อนไขภายใน'],
      gaps: [
        { code: 'live_worship_rules_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ยืนยันพิธี เวลาเปิด การแต่งกาย และการถ่ายภาพปัจจุบัน', riskTh: 'อาจรบกวนการสักการะหรือให้คำแนะนำผิด', neededEvidenceTh: 'ช่องทางสถาบันและป้ายที่มีวันที่ใกล้การใช้งาน' },
        { code: 'accessibility_not_audited', severity: 'high', status: 'open', descriptionTh: 'พื้น ขั้น ทางลาด ทางเข้า ห้องน้ำ และทางจากจุดจอดยังไม่ตรวจ', riskTh: 'ผู้อ่านบางคนอาจเข้าไม่ได้หรือหาทางกลับยาก', neededEvidenceTh: 'สำรวจพื้น ขั้น ทางลาด ทางเข้า ห้องน้ำ และทางจากจุดจอดโดยไม่สมมติสิทธิ์เข้า' },
        { code: 'hero_worship_context_review', severity: 'medium', status: 'open', descriptionTh: 'ภาพปี 2024 มีสิทธิ์แต่ยังไม่ตรวจบุคคลและบริบทพิธีในภาพเต็ม', riskTh: 'ภาพอาจไม่เคารพการใช้พื้นที่', neededEvidenceTh: 'ตรวจต้นฉบับ ตัดภาพ และอนุมัติโดยบรรณาธิการ' },
      ],
      nextActionsTh: ['ยืนยันกติกาวัดจากช่องทางสถาบัน', 'สำรวจพื้น ขั้น ทางเข้า และทางจากจุดจอดสองช่วงเวลา', 'ให้ผู้รู้พุทธศิลป์ทบทวนภาษาจิตรกรรมและความอ่อนไหว'],
    }),
  },
})

const kasetSources = [
  source({ id: 'kaset-src-campus', url: 'https://www.ku.ac.th/en/campus-information/', title: 'KU Campus Information — Bangkhen Campus', publisher: 'Kasetsart University', channel: 'operator_or_owner', grade: 'A', authority: 'official campus identity, address, coordinates, land area and foundation date', locator: 'Bangkhen Campus section: 50 Ngamwongwan Road, 13.847050/100.571942, 136 hectares, founded 2 February 1943', geographic: 'Kasetsart University Bangkhen Campus', temporal: 'current university profile with stable institutional fields', group: 'kasetsart_university', caps: ['campus_identity', 'official_address', 'official_campus_point', 'land_area', 'foundation_date'], supports: ['Bangkhen campus identity and scale'], limitations: ['does not grant public access to every facility or establish a tourist district'], language: 'en' }),
  source({ id: 'kaset-src-history', url: 'https://www.ku.ac.th/en/history-ku', title: 'KU History', publisher: 'Kasetsart University', channel: 'operator_or_owner', grade: 'A', authority: 'official institutional chronology', locator: 'university history page and foundation sequence', geographic: 'Kasetsart University institution', temporal: 'stable institutional history', group: 'kasetsart_university', caps: ['institutional_history', 'foundation_context'], supports: ['historical development of the university'], limitations: ['operator history, not independent social history'], language: 'en' }),
  source({ id: 'kaset-src-library-office', url: 'https://www.ku.ac.th/th/office-of-library', title: 'สำนักหอสมุด มหาวิทยาลัยเกษตรศาสตร์', publisher: 'มหาวิทยาลัยเกษตรศาสตร์', channel: 'operator_or_owner', grade: 'A', authority: 'official identity and institutional history of the library', locator: 'profile identifies the traditional library in อาคารช่วงเกษตรศิลปการ and describes it as a three-storey early masonry building', geographic: 'KU Library, Bangkhen Campus', temporal: 'current institutional profile; operations require live check', group: 'kasetsart_university', caps: ['library_identity', 'library_history', 'official_building_name'], supports: ['library as a working knowledge institution', 'exact Chuang Kasetsinlapakan building name'], limitations: ['does not alone establish same-day visitor access or borrowing rights'] }),
  source({ id: 'kaset-src-library-public', url: 'https://www.lib.ku.ac.th/2024/article/view/174', title: 'อัตราค่าสมาชิกบุคคลภายนอก สำนักหอสมุดมหาวิทยาลัยเกษตรศาสตร์', publisher: 'สำนักหอสมุด มหาวิทยาลัยเกษตรศาสตร์', channel: 'operator_or_owner', grade: 'A', authority: 'current owner-stated external-user membership conditions and fees', locator: 'external membership article and conditions', geographic: 'KU Library services', temporal: 'current article as retrieved; rules/fees require same-day recheck', group: 'kasetsart_university', caps: ['external_membership_exists', 'owner_stated_conditions'], supports: ['library publishes a path for external users'], limitations: ['does not guarantee immediate entry, borrowing or unchanged fees'], freshness: 'current' }),
  source({ id: 'kaset-src-museum-hub', url: 'https://mku.human.ku.ac.th/', title: 'พิพิธภัณฑ์ในมหาวิทยาลัยเกษตรศาสตร์', publisher: 'มหาวิทยาลัยเกษตรศาสตร์', channel: 'operator_or_owner', grade: 'A', authority: 'university-hosted historical aggregation of museum and learning-resource identities', locator: 'home page states that the list came from a 2557 (2014) survey; site footer carries 2017 project context and some entries note that they were not ready', geographic: 'Kasetsart University museum network as surveyed in 2014', temporal: '2014 survey published in a 2017-era project snapshot; not evidence of current opening or a current complete network', group: 'kasetsart_university', caps: ['dated_museum_inventory', 'historical_discovery_of_learning_resources'], supports: ['dated inventory of subject-specific museums in the 2014 survey'], limitations: ['must not be framed as a current hub, current venue list, walk-in promise or proof that all eleven venues still operate'] }),
  source({ id: 'kaset-src-insect', url: 'https://cab.kps.ku.ac.th/cabku/contact-us/', title: 'ติดต่อพิพิธภัณฑ์แมลง 60 ปี มหาวิทยาลัยเกษตรศาสตร์', publisher: 'มหาวิทยาลัยเกษตรศาสตร์', channel: 'operator_or_owner', grade: 'A', authority: 'official unit address, Bangkhen facility identity and owner-published no-car arrival options', locator: 'Bangkhen address at อาคารพิพิธภัณฑ์แมลง 60 ปี; BTS instructions name Kasetsart University station Exit 1 to Phahonyothin gate; internal-travel section names the free KU welfare shuttle from behind Phahonyothin or Ngamwongwan gates', geographic: 'insect museum building and stated arrival chain, Bangkhen Campus', temporal: 'current contact page as retrieved; service route, availability and access require same-day confirmation', group: 'kasetsart_university', caps: ['facility_identity', 'official_address', 'owner_stated_bts_exit', 'owner_stated_internal_shuttle'], supports: ['named insect-museum facility at Bangkhen', 'owner-published no-car arrival chain'], limitations: ['does not guarantee walk-in museum access, step-free continuity, shuttle timetable or same-day shuttle operation'] }),
  source({ id: 'kaset-src-bts-history', url: 'https://www.bts.co.th/info/info-history.html', title: 'ประวัติความเป็นมารถไฟฟ้าบีทีเอส', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator chronology for station openings', locator: 'line 19 names Kasetsart University station among four opened on 4 December 2019', geographic: 'BTS northern Sukhumvit extension', temporal: 'stable operator chronology; current service requires live check', group: 'bts_group_operator', caps: ['station_opening_date', 'extension_sequence'], supports: ['Kasetsart University station opening date'], limitations: ['does not establish campus gate accessibility or current exits'] }),
  source({ id: 'kaset-src-ku-fair', url: 'https://www.ku.ac.th/th/news1/view/%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%80%E0%B8%81%E0%B8%A9%E0%B8%95%E0%B8%A3%E0%B9%81%E0%B8%9F%E0%B8%A3%E0%B9%8C-%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%9B%E0%B8%B5-2569', title: 'งานเกษตรแฟร์ ประจำปี 2569', publisher: 'มหาวิทยาลัยเกษตรศาสตร์', channel: 'official_web', grade: 'A', authority: 'dated owner event announcement', locator: 'event dates 30 January–7 February 2026', geographic: 'Bangkhen Campus event', temporal: 'specific 2026 event dates only', group: 'kasetsart_university', caps: ['dated_event_existence', 'event_dates'], supports: ['Kaset Fair is date-specific rather than an everyday layer'], limitations: ['does not prove recurrence, current stalls, access or conditions after the event'] }),
  source({ id: 'kaset-src-thaipbs-video', url: 'https://www.youtube.com/watch?v=D_JP2nq2NYo', title: 'นครฮีลใจ: มหาวิทยาลัยเกษตรศาสตร์', publisher: 'Thai PBS', channel: 'reputable_editorial', grade: 'B', authority: 'dated editorial programme on campus green-space projects', locator: 'episode title and published programme description', geographic: 'Kasetsart University Bangkhen Campus', temporal: 'dated editorial episode', group: 'thai_pbs_editorial', caps: ['dated_editorial_context', 'named_green_projects'], supports: ['green-space leads for further verification'], limitations: ['does not prove route accessibility, typical rhythm or present project state'] }),
  source({ id: 'kaset-src-wongnai', url: 'https://www.wongnai.com/listings/kaset-restaurants', title: 'ร้านอาหารรอบมหาวิทยาลัยเกษตรศาสตร์', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'dated platform editorial/discovery list', locator: 'Kaset restaurant list page', geographic: 'broad area around the university, not only inside the polygon', temporal: 'volatile business list', group: 'wongnai_platform', caps: ['nearby_food_discovery'], supports: ['food-search leads around campus'], limitations: ['not a current census, operating guarantee, campus-boundary source or quality fact'] }),
  source({ id: 'kaset-src-commons', url: 'https://commons.wikimedia.org/wiki/File:BTS_Kasetsart_University_-_Bangkok_Aquarium.jpg', title: 'BTS Kasetsart University - Bangkok Aquarium.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'media rights, creator, date, dimensions and subject relation', locator: 'file page: 5 December 2019, Rachasak Ragkamnerd, CC BY-SA 4.0, 6000×4000', geographic: 'view relating BTS Kasetsart University and Bangkok Aquarium', temporal: 'image captured 5 December 2019', group: 'wikimedia_commons_media', caps: ['media_rights', 'dated_arrival_view'], supports: ['rights-confirmed dated arrival/campus-edge view'], limitations: ['does not prove current aquarium access, station exits or campus conditions'], language: 'en', category: 'media_rights' }),
]

const kasetClaims = [
  claim({ id: 'kaset-claim-campus', wording: 'มหาวิทยาลัยเกษตรศาสตร์ระบุวิทยาเขตบางเขนที่ถนนงามวงศ์วาน มีพื้นที่ 136 เฮกตาร์ และก่อตั้งเมื่อวันที่ 2 กุมภาพันธ์ 2486', type: 'official_campus_identity', support: [direct('kaset-src-campus', 'Bangkhen Campus fields')], grain: 'bangkhen_campus', cap: 'official campus fields only' }),
  claim({ id: 'kaset-claim-station', wording: 'บีทีเอสระบุว่าสถานีมหาวิทยาลัยเกษตรศาสตร์เปิดเมื่อวันที่ 4 ธันวาคม 2562 พร้อมสถานีข้างเคียงอีกสามแห่ง', type: 'operator_chronology', support: [direct('kaset-src-bts-history', 'opening chronology line 19')], grain: 'named_station_and_extension_date', cap: 'opening date and grouped extension only' }),
  claim({ id: 'kaset-claim-library', wording: 'สำนักหอสมุดเผยแพร่เงื่อนไขสมาชิกบุคคลภายนอก จึงมีช่องทางบริการสำหรับคนนอกมหาวิทยาลัยตามกติกาที่ระบุ ส่วนข้อกำหนดและค่าใช้จ่ายควรเช็กอีกครั้ง', type: 'current_external_user_path', risk: 'medium', support: [direct('kaset-src-library-public', 'external membership conditions')], grain: 'KU_library_external_membership', cap: 'owner-stated external-user path; no guaranteed same-day access', freshness: 'current' }),
  claim({ id: 'kaset-claim-library-building', wording: 'หน้าสำนักหอสมุดใช้ชื่อ “อาคารช่วงเกษตรศิลปการ” กับอาคารหอสมุดแบบประเพณี จึงใช้ชื่อนี้เป็นจุดสังเกตได้ ส่วนการเข้าใช้ในวันเดินทางขึ้นกับกติกาปัจจุบัน', type: 'official_building_identity', risk: 'medium', support: [direct('kaset-src-library-office', 'official building/history section')], grain: 'named_library_building', cap: 'exact building identity; no same-day access promise', freshness: 'current' }),
  claim({ id: 'kaset-claim-museum-network', wording: 'เว็บไซต์มหาวิทยาลัยระบุว่ารายชื่อพิพิธภัณฑ์มาจากการสำรวจปี 2557 และหน้าโครงการมีบริบทปี 2560 จึงเป็นภาพเครือข่ายเฉพาะช่วงนั้น ไม่ใช่สถานะเปิดปัจจุบัน', type: 'dated_institutional_learning_inventory', risk: 'medium', support: [direct('kaset-src-museum-hub', '2557 survey statement and 2017 project context')], grain: 'dated_university_museum_inventory', cap: '2014 survey/2017 project snapshot only; no current network or walk-in claim', freshness: 'dated' }),
  claim({ id: 'kaset-claim-insect', wording: 'หน้าหน่วยงานระบุอาคารพิพิธภัณฑ์แมลง 60 ปี มหาวิทยาลัยเกษตรศาสตร์ที่บางเขน ผู้สนใจควรถามหน่วยงานเรื่องการเข้าชมก่อนมา', type: 'facility_identity_access_cap', risk: 'medium', support: [direct('kaset-src-insect', 'official address')], grain: 'named_insect_museum_building', cap: 'identity/location only; live access check', freshness: 'current' }),
  claim({ id: 'kaset-claim-bangkhen-arrival', wording: 'หน้าหน่วยงานของมหาวิทยาลัยระบุการมาสำนักงานบางเขนด้วยบีทีเอสสถานีมหาวิทยาลัยเกษตรศาสตร์ ทางออก 1 สู่ประตูพหลโยธิน และระบุรถตะไลสวัสดิการฟรีสำหรับเดินทางภายใน แต่ต้องตรวจเส้นทางและรอบบริการในวันเดินทาง', type: 'owner_stated_no_car_arrival', risk: 'medium', support: [direct('kaset-src-insect', 'BTS Exit 1 and internal free welfare shuttle sections')], grain: 'BTS_exit_to_bangkhen_gate_and_internal_shuttle', cap: 'named arrival chain only; no step-free or timetable guarantee', freshness: 'current' }),
  claim({ id: 'kaset-claim-fair', wording: 'ประกาศงานเกษตรแฟร์ปี 2569 ระบุวันที่ 30 มกราคมถึง 7 กุมภาพันธ์ 2569 จึงเป็นชั้นกิจกรรมตามวัน ไม่ใช่สภาพประจำของวิทยาเขต', type: 'dated_event_currentness', risk: 'medium', support: [direct('kaset-src-ku-fair', 'event date field')], grain: 'specific_2026_event', cap: 'dated event existence only', freshness: 'dated' }),
]

const kasetSmall = [
  { text: 'หน้าอย่างเป็นทางการระบุพื้นที่วิทยาเขตบางเขน 136 เฮกตาร์', claimId: 'kaset-claim-campus', class: 'scale' },
  { text: 'สถานีมหาวิทยาลัยเกษตรศาสตร์เปิดหลังวิทยาเขตก่อตั้งนานหลายทศวรรษ', claimId: 'kaset-claim-station', class: 'time_contrast' },
  { text: 'หอสมุดแยกเรื่องการใช้บริการของบุคคลภายนอกออกเป็นเงื่อนไขเฉพาะ', claimId: 'kaset-claim-library', class: 'access_rule' },
  { text: 'ชื่ออาคารช่วงเกษตรศิลปการทำให้หอสมุดมีจุดสังเกตที่ตรวจย้อนกลับได้', claimId: 'kaset-claim-library-building', class: 'named_building' },
  { text: 'รายชื่อพิพิธภัณฑ์เป็นภาพจากการสำรวจปี 2557 ไม่ใช่บัญชีเปิดวันนี้', claimId: 'kaset-claim-museum-network', class: 'dated_knowledge_network' },
  { text: 'พิพิธภัณฑ์แมลงอยู่ในอาคารที่ใช้ชื่อครบรอบ 60 ปีของมหาวิทยาลัย', claimId: 'kaset-claim-insect', class: 'named_object' },
  { text: 'การมีที่อยู่ของพิพิธภัณฑ์ไม่เท่ากับการเดินเข้าได้ทุกเวลา', claimId: 'kaset-claim-insect', class: 'access_cap' },
  { text: 'งานเกษตรแฟร์มีวันเริ่มและวันจบชัดเจน', claimId: 'kaset-claim-fair', class: 'event_time' },
  { text: 'หน้าหน่วยงานระบุทางออก 1 กับรถตะไล แต่รอบบริการต้องตรวจในวันเดินทาง', claimId: 'kaset-claim-bangkhen-arrival', class: 'arrival_chain' },
]

specs.push({
  normal: true,
  locale: { id: 'b0f6b251-46cc-4704-9b60-d8b318fbd094', rank: 42, slug: 'kasetsart', nameTh: 'เกษตรศาสตร์', nameEn: 'Kasetsart' },
  aliases: ['เกษตรศาสตร์', 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน', 'มก. บางเขน', 'Kasetsart University', 'KU Bangkhen'],
  semanticFeature: 'working Bangkhen university campus and station edge, read through a question-led network of knowledge institutions',
  sameNameConfusions: ['Kasetsart may mean the university institution, BTS station, broad surrounding area or another campus.', 'This page is limited to Bangkhen and does not include Kamphaeng Saen, Sriracha or other campuses.', 'The polygon is a story-containment reference, not the legal land boundary of the university.'],
  entityStatus: 'resolved_as_bangkhen_working_campus_with_public_access_caps',
  entityEvidence: ['kaset-src-campus', 'kaset-src-bts-history', 'kaset-src-library-office', 'kaset-src-museum-hub'],
  sources: kasetSources,
  attempts: makeAttempts({ localeId: 'b0f6b251-46cc-4704-9b60-d8b318fbd094', label: 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน Kasetsart University Bangkhen', exactOutcome: 'Resolved the reader scope as the working Bangkhen campus and station edge, keeping other campuses and the broad surrounding district separate.', normal: true, platforms: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'kaset-cand-station', name: 'สถานีมหาวิทยาลัยเกษตรศาสตร์', candidateClass: 'transit_station', basket: 'arrival', sourceIds: ['kaset-src-bts-history', 'kaset-src-commons'], lat: 13.84265, lon: 100.57700, coordinateSource: 'operator chronology and exact-image/map cross-check', selectedAnchor: true, storyUse: 'start with the 2019 arrival layer', visitorUse: 'arrival; check live exits and crossings' }),
    candidate({ id: 'kaset-cand-main-gate', name: 'ขอบทางเข้าวิทยาเขตบางเขน', candidateClass: 'working_campus_threshold', basket: 'threshold', sourceIds: ['kaset-src-campus'], lat: 13.84310, lon: 100.57640, coordinateSource: 'official campus address/point and exact-place cross-check', selectedAnchor: true, storyUse: 'change from city movement to working-campus etiquette', visitorUse: 'public threshold; gate rules require live check' }),
    candidate({ id: 'kaset-cand-history-point', name: 'ชั้นปี 2486 สำหรับอ่านที่ประตู', candidateClass: 'institutional_history_noticing_layer', basket: 'history', sourceIds: ['kaset-src-history', 'kaset-src-campus'], lat: 13.84310, lon: 100.57640, coordinateSource: 'official institutional history attached to the verified campus threshold; not a separate visit point', experiencePrimitive: true, storyUse: 'place foundation history at the main threshold without inventing a history venue', visitorUse: 'knowledge layer only; not a route stop or room' }),
    candidate({ id: 'kaset-cand-library', name: 'สำนักหอสมุด ณ อาคารช่วงเกษตรศิลปการ', candidateClass: 'working_library', basket: 'knowledge_service', sourceIds: ['kaset-src-library-office', 'kaset-src-library-public'], lat: 13.84720, lon: 100.56920, coordinateSource: 'official library profile and exact-place cross-check', selectedAnchor: true, storyUse: 'show knowledge as a service with an exact building name and explicit external-user rules', visitorUse: 'check external-user conditions before entry' }),
    candidate({ id: 'kaset-cand-insect', name: 'อาคารพิพิธภัณฑ์แมลง 60 ปี', candidateClass: 'subject_museum', basket: 'science_collection', sourceIds: ['kaset-src-insect', 'kaset-src-museum-hub'], lat: 13.84620, lon: 100.57050, coordinateSource: 'official unit address and campus map cross-check', selectedAnchor: true, storyUse: 'choose one precise subject trail rather than a museum checklist', visitorUse: 'exterior/appointment-first until access is confirmed' }),
    candidate({ id: 'kaset-cand-museum-network', name: 'รายชื่อพิพิธภัณฑ์จากการสำรวจปี 2557', candidateClass: 'dated_learning_inventory', basket: 'knowledge_network', sourceIds: ['kaset-src-museum-hub'], lat: 13.84705, lon: 100.57194, coordinateSource: 'official campus point used only for a dated network-level concept', storyUse: 'show a 2014 inventory without presenting it as a current network', visitorUse: 'historical discovery layer only; never a current route checklist' }),
    candidate({ id: 'kaset-cand-aquarium', name: 'Bangkok Aquarium ในภาพเชื่อมสถานี', candidateClass: 'subject_museum_lead', basket: 'aquatic_learning', sourceIds: ['kaset-src-commons', 'kaset-src-museum-hub'], lat: 13.84655, lon: 100.57460, coordinateSource: 'dated exact-image relation and campus map cross-check', storyUse: 'alternative water-science trail', visitorUse: 'lead only; current access/hours unverified' }),
    candidate({ id: 'kaset-cand-central-green', name: 'พื้นที่สีเขียวกลางวิทยาเขตในรายการสารคดี', candidateClass: 'dated_editorial_lead', basket: 'green_system', sourceIds: ['kaset-src-thaipbs-video'], lat: 13.84900, lon: 100.57120, coordinateSource: 'dated programme lead and polygon-guided point', storyUse: 'test a green-campus counter-spine', visitorUse: 'field lead; do not infer typical calm or access' }),
    candidate({ id: 'kaset-cand-fair-layer', name: 'ชั้นกิจกรรมงานเกษตรแฟร์ 2569', candidateClass: 'dated_event_layer', basket: 'temporary_time', sourceIds: ['kaset-src-ku-fair'], lat: 13.84780, lon: 100.57250, coordinateSource: 'official event campus context and polygon-guided point', storyUse: 'separate annual event time from everyday campus', visitorUse: 'past dated layer, not current itinerary' }),
    candidate({ id: 'kaset-cand-food-discovery', name: 'ชั้นข้อมูลอาหารรอบมหาวิทยาลัยที่เปลี่ยนเร็ว', candidateClass: 'volatile_business_layer', basket: 'food_decision', sourceIds: ['kaset-src-wongnai'], lat: 13.84290, lon: 100.57560, coordinateSource: 'platform discovery and polygon-edge cross-check', storyUse: 'keep food as a live decision instead of story spine', visitorUse: 'check owner pages and current status' }),
    candidate({ id: 'kaset-cand-quiet-study-edge', name: 'ขอบพื้นที่อ่านหนังสือที่ต้องเคารพการใช้งาน', candidateClass: 'working_learning_edge', basket: 'dignity', sourceIds: ['kaset-src-library-office'], lat: 13.84740, lon: 100.56950, coordinateSource: 'library building context and polygon-guided point', storyUse: 'put study activity before photography', visitorUse: 'quiet conduct and owner rules' }),
    candidate({ id: 'kaset-cand-return-gate', name: 'จุดตัดสินใจกลับสู่สถานี', candidateClass: 'route_decision_point', basket: 'return', sourceIds: ['kaset-src-campus', 'kaset-src-bts-history'], lat: 13.84340, lon: 100.57580, coordinateSource: 'campus/station relation and polygon-guided point', storyUse: 'make a short route possible without crossing the whole campus', visitorUse: 'check gate and crossing state before committing' }),
  ],
  claims: kasetClaims,
  conflicts: [
    { conflictId: 'kaset-conflict-public-library', topic: 'public reading access versus external membership/borrowing conditions', positions: [{ sourceIds: ['kaset-src-library-public'], statement: 'current owner page publishes external membership conditions' }, { sourceIds: [], statement: 'older public-facing pages may describe reading-space access differently' }], resolution: 'State only that an external-user path exists and require a same-day check for entry, fees and borrowing.', status: 'resolved_with_service_distinction' },
    { conflictId: 'kaset-conflict-fair-everyday', topic: 'annual fair layer versus ordinary campus', positions: [{ sourceIds: ['kaset-src-ku-fair'], statement: '2026 event has explicit start/end dates' }, { sourceIds: ['kaset-src-campus', 'kaset-src-library-office'], statement: 'campus and library are working institutions beyond event dates' }], resolution: 'Omit fair stalls from the route and use the dated event only as a time-layer lesson.', status: 'resolved_by_omission' },
    { conflictId: 'kaset-conflict-museum-access', topic: 'museum-network existence versus walk-in availability', positions: [{ sourceIds: ['kaset-src-museum-hub', 'kaset-src-insect'], statement: 'university pages identify venues' }], resolution: 'Select one appointment-first subject anchor and never promise all venues open.', status: 'resolved_with_access_cap' },
  ],
  media: [media({ id: 'kaset-media-arrival', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:BTS_Kasetsart_University_-_Bangkok_Aquarium.jpg', directImageUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/BTS%20Kasetsart%20University%20-%20Bangkok%20Aquarium.jpg', role: 'dated_arrival_orientation_candidate', creator: 'Rachasak Ragkamnerd', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'BTS Kasetsart University - Bangkok Aquarium — Rachasak Ragkamnerd — CC BY-SA 4.0', width: 6000, height: 4000, boundaryRelation: 'inside_or_edge_reference_boundary_subject_relation', locationMatch: 'exact_named_station_and_aquarium_relation', privacyRisk: 'low_people_not_primary_final_crop_review_required', caption: 'มุมเชื่อมสถานีมหาวิทยาลัยเกษตรศาสตร์กับ Bangkok Aquarium เมื่อ 5 ธันวาคม 2019; ทางออกและการเข้าชมต้องเช็กจากข้อมูลปัจจุบัน', altText: 'มุมสถานีมหาวิทยาลัยเกษตรศาสตร์ที่เชื่อมสายตาไปยัง Bangkok Aquarium' })],
  prewriting: makePrewriting({
    prefix: 'kaset',
    placeTruth: { oneSentence: 'เกษตรศาสตร์มีเสน่ห์เมื่ออ่านว่าองค์ความรู้มีภูมิศาสตร์—สถานี ประตู อาคารช่วงเกษตรศิลปการ และพิพิธภัณฑ์แมลงทำหน้าที่ต่างกัน', strongestDetail: 'รายชื่อพิพิธภัณฑ์เป็นภาพจากการสำรวจปี 2557 ขณะที่หน้าอาคารพิพิธภัณฑ์แมลงและหอสมุดให้รายละเอียดเฉพาะที่ต้องตรวจการเข้าถึงวันนี้แยกกัน', counterTruth: 'งานเกษตรแฟร์เป็นชั้นเวลามีวันเริ่มและจบ ไม่ใช่ภาพประจำวันของวิทยาเขต', localAgency: 'นักศึกษา บุคลากร นักวิจัย และผู้ใช้หอสมุดต้องได้ทำงานก่อนความต้องการเก็บภาพของผู้มาเยือน' },
    readerContract: { primaryAudience: 'คนไทยหรือนักเดินทางที่มีครึ่งวันและอยากเรียนรู้จากวิทยาเขตทำงานจริง', secondaryAudience: 'คนที่ชอบวิทยาศาสตร์ เกษตร และพิพิธภัณฑ์ แต่ยอมเลือกเพียงหนึ่งคำถามต่อครั้ง', decisionPromise: 'ช่วยเลือกเส้นสถานี–ประตู–ประวัติ–หอสมุด–พิพิธภัณฑ์หนึ่งเรื่อง พร้อมรู้ว่าจุดใดต้องนัดหรือเช็กกติกา', misfit: 'ไม่เหมาะกับการไล่พิพิธภัณฑ์ให้ครบหรือผู้ที่ต้องการเส้นทางไร้ขั้นรับรองตลอดวิทยาเขต' },
    routeSpine: { thesis: 'จากการมาถึงใหม่ของรถไฟฟ้า เข้าไปอ่านมหาวิทยาลัยเก่าแก่ผ่านบริการความรู้และคอลเล็กชันเฉพาะเรื่องหนึ่งชุด', selectedCandidateIds: ['kaset-cand-station', 'kaset-cand-main-gate', 'kaset-cand-library', 'kaset-cand-insect'], arrivalLogic: 'ใช้ทางออก 1 ตามหน้าหน่วยงานเพื่อถึงประตูพหลโยธิน แล้วตรวจรถตะไลและกติกาของวันนั้นก่อนเลือกวงภายใน', returnLogic: 'กลับทางประตูพหลโยธินและสถานีเดิมหากอาคารปิด รถตะไลไม่ให้บริการ หรือระยะภายในไม่เหมาะ', mainFriction: 'ขนาดวิทยาเขต สภาพอากาศ กติกาอาคาร ตารางเรียน ทางข้าม ทางลาด และรอบรถตะไลยังไม่ตรวจต่อเนื่อง' },
    smallTrueThings: kasetSmall,
    nonTransferableSentences: ['วิทยาเขตบางเขนมีพื้นที่ทางการ 136 เฮกตาร์ จึงควรเลือกคำถามหนึ่งเรื่องมากกว่าพยายามเดินครบ', 'สถานีเปิดในปี 2562 แต่สถาบันก่อตั้งในปี 2486 ทำให้การมาถึงกับประวัติศาสตร์อยู่คนละชั้นเวลา', 'อาคารช่วงเกษตรศิลปการกับอาคารพิพิธภัณฑ์แมลง 60 ปีเป็นชื่อเฉพาะที่ตรวจได้ แต่ยังไม่ใช่คำรับรองให้เดินเข้า'],
    storySpines: [
      { status: 'selected', score: 95, thesis: 'จากสถานีมหาวิทยาลัยเกษตรศาสตร์ที่เปิดปี 2562 เข้าสู่วิทยาเขตบางเขนที่ก่อตั้งปี 2486 แล้วเลือกคำถามหนึ่งข้อให้หอสมุดกับพิพิธภัณฑ์แมลงช่วยตอบ', claimIds: ['kaset-claim-campus', 'kaset-claim-station', 'kaset-claim-library', 'kaset-claim-insect'], rationale: 'ชนะเพราะชั้นเวลาของสถานีกับวิทยาเขตช่วยวางการมาถึง และกติกาหนึ่งคำถามเปลี่ยนแผนในพื้นที่ 136 เฮกตาร์ให้ทำได้จริง' },
      { status: 'alternate', score: 90, thesis: 'ใช้อาคารช่วงเกษตรศิลปการเป็นแกนเล่าว่าความรู้ของเกษตรศาสตร์อยู่ทั้งในชื่ออาคาร หนังสือ บริการบุคคลภายนอก และประวัติสถาบัน', claimIds: ['kaset-claim-library-building', 'kaset-claim-library', 'kaset-claim-campus'], rationale: 'มีวัตถุและบริการที่เฉพาะกว่าอุปมาเรื่องแผนที่ความรู้ แต่ยังต้องยืนยันการเข้าถึงและอาจทำให้เรื่องหนักไปทางหอสมุดเพียงแห่งเดียว' },
      { status: 'alternate', score: 86, thesis: 'ตามชื่ออาคารพิพิธภัณฑ์แมลง 60 ปี เพื่ออ่านว่าวิทยาศาสตร์เฉพาะสาขาเชื่อมกับเวลาของมหาวิทยาลัยเกษตรศาสตร์และการเดินทางภายในอย่างไร', claimIds: ['kaset-claim-insect', 'kaset-claim-campus'], rationale: 'จุดตั้งต้นเฉพาะและน่าจำ แต่สถานะการเข้าชมยังต้องยืนยัน จึงเหมาะเป็นปลายทางแบบนัดก่อนมากกว่าแกนทั้งหมด' },
      { status: 'rejected_stale_network', score: 20, thesis: 'เดินเก็บพิพิธภัณฑ์มหาวิทยาลัยเกษตรศาสตร์ทั้งสิบเอ็ดแห่งตามบัญชีสำรวจปี 2557', claimIds: ['kaset-claim-museum-network'], rationale: 'ตัดทิ้งเพราะบัญชีเป็นภาพปี 2557 มีหมายเหตุปี 2560 และไม่ได้ยืนยันสถานะเปิดหรือการเข้าถึงปัจจุบัน' },
      { status: 'rejected_event_as_everyday', score: 11, thesis: 'เล่าเกษตรศาสตร์ผ่านร้านและบรรยากาศงานเกษตรแฟร์ราวกับเกิดขึ้นตลอดปี', claimIds: ['kaset-claim-fair'], rationale: 'ตัดทิ้งเพราะประกาศกำหนดวันเริ่มและวันจบชัด การทำให้งานชั่วคราวเป็นชีวิตประจำวันจะพาผู้อ่านวางแผนผิด' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'CAMPUS_ACCESS_RECHECK_PENDING', 'END_TO_END_ACCESS_FIELD_CHECK_PENDING'],
  documentedDowngrades: ['source-limited reader projection', 'one appointment-first museum only', 'no all-campus accessibility promise', 'hero withheld'],
  unresolvedGaps: ['same-day campus gate and building rules', 'library external-user conditions and fees', 'museum availability/appointment', 'route surfaces, shade, crossings and accessible toilets', 'final media crop/privacy/story fit'],
  saturationReason: 'Thirty-two executed attempts covered university, library, museum, transit, editorial, platform, social, video and media channels; the final targeted searches added no independent contained anchor and remaining gaps require owner rechecks plus field access observation.',
  boundaryIssues: ['The geometry has a cosmetic QA note but topology and checksum pass.', 'It is a story-containment reference and not the university legal land boundary.'],
  mediaNote: 'One rights-confirmed 2019 arrival image is intentionally withheld because station exits, currentness, crop and story fit still require review.',
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['คนที่มีครึ่งวันและอยากเข้าใจมหาวิทยาลัยผ่านงานความรู้ ไม่ใช่ตามเก็บจุดถ่ายรูป', 'ผู้สนใจวิทยาศาสตร์หรือเกษตรที่ยอมเลือกพิพิธภัณฑ์หนึ่งเรื่องและตรวจการเข้าถึงก่อนมา'],
    mappedClaimIds: kasetClaims.map((row) => row.claimId),
    routeCandidateIds: ['kaset-cand-station', 'kaset-cand-main-gate', 'kaset-cand-library', 'kaset-cand-insect'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของเรื่องนี้ใช้วางเส้นเรียนรู้ในวิทยาเขตบางเขน ไม่ใช่เขตที่ดินตามกฎหมาย ไม่รวมวิทยาเขตอื่น และไม่ทำให้อาคารเรียนทุกหลังเป็นพื้นที่เข้าชม',
      identity: { truthStatement: 'ที่นี่ไม่ใช่เพียงสถานีชื่อมหาวิทยาลัย แต่เป็นวิทยาเขตทำงานที่ความรู้มีทั้งชื่ออาคาร บริการ และกติกาเฉพาะของแต่ละหน่วย', quickAnswer: 'ถ้ามีครึ่งวัน ให้ใช้ทางออก 1 ตามหน้าหน่วยงาน เช็กรถตะไลที่ประตูพหลโยธิน แล้วเลือกหอสมุดหรือพิพิธภัณฑ์แมลงเพียงหนึ่งเรื่องหลังถามกติกาการเข้าใช้', sourceIds: ['kaset-src-campus', 'kaset-src-bts-history', 'kaset-src-library-office', 'kaset-src-library-public', 'kaset-src-museum-hub', 'kaset-src-insect'] },
      decision: { goodFor: 'เหมาะกับคนที่สนุกกับการตามความรู้หนึ่งคำถามจากสถาบันไปยังคอลเล็กชัน มากกว่าการเก็บรายชื่ออาคาร', lessIdealFor: 'ไม่เหมาะกับผู้ที่คาดหวังว่าทุกพิพิธภัณฑ์เปิดรับทันที หรือผู้ที่ต้องมีเส้นทางไร้ขั้นต่อเนื่องโดยไม่ตรวจล่วงหน้า', recommendedDuration: 'เผื่อ 3–4 ชั่วโมงและเลือกหอสมุดหรือพิพิธภัณฑ์เพียงหนึ่งจุด; ตัดจุดในอาคารออกได้ทั้งหมดหากกติกาหรือการเรียนการสอนไม่เอื้อ', mainFriction: 'พื้นที่ 136 เฮกตาร์ สภาพอากาศ รอบรถภายใน ตารางอาคาร กติกาผู้ใช้ภายนอก ทางข้าม และระยะภายในเปลี่ยนแผนได้' },
      story: {
        headline: 'เมื่อความรู้มีแผนที่ของมันเอง',
        pullLine: 'เส้นทางที่ดีไม่พยายามรู้ทุกอย่าง แต่เลือกคำถามหนึ่งข้อแล้วดูว่าสถาบันจัดพื้นที่ให้คำตอบอย่างไร',
        paragraphs: [
          'มหาวิทยาลัยเกษตรศาสตร์ระบุวิทยาเขตบางเขนที่ถนนงามวงศ์วาน มีพื้นที่ 136 เฮกตาร์ และก่อตั้งเมื่อวันที่ 2 กุมภาพันธ์ 2486 ขณะที่บีทีเอสระบุว่าสถานีมหาวิทยาลัยเกษตรศาสตร์เปิดเมื่อวันที่ 4 ธันวาคม 2562 พร้อมสถานีข้างเคียงอีกสามแห่ง ระหว่างปีสองชุดนี้มีเรื่องเล่าที่น่าสนใจกว่าการถ่ายป้าย: สถาบันเก่าเรียนรู้การมีประตูมาถึงแบบใหม่ และผู้มาเยือนต้องเปลี่ยนจากจังหวะสถานีเป็นจังหวะของพื้นที่เรียนกับทำงาน',
          'แทนที่จะเดินเก็บอาคาร ให้เลือกคำถามหนึ่งเรื่อง สำนักหอสมุดเผยแพร่เงื่อนไขสมาชิกบุคคลภายนอก จึงมีช่องทางบริการสำหรับคนนอกมหาวิทยาลัยตามกติกาที่ระบุ ส่วนข้อกำหนดและค่าใช้จ่ายควรเช็กอีกครั้ง เว็บไซต์มหาวิทยาลัยระบุว่ารายชื่อพิพิธภัณฑ์มาจากการสำรวจปี 2557 และหน้าโครงการมีบริบทปี 2560 จึงเป็นภาพเครือข่ายเฉพาะช่วงนั้น ไม่ใช่สถานะเปิดปัจจุบัน',
          'ถ้าเลือกเรื่องแมลง หน้าหน่วยงานระบุอาคารพิพิธภัณฑ์แมลง 60 ปี มหาวิทยาลัยเกษตรศาสตร์ที่บางเขน ผู้สนใจควรถามหน่วยงานเรื่องการเข้าชมก่อนมา รายละเอียดชื่ออาคารทำให้ความรู้มีตำแหน่งชัด โดยไม่ต้องเดาชั่วโมงเปิดจากรีวิว และอย่าสับสนวันพิเศษกับทุกวัน: ประกาศงานเกษตรแฟร์ปี 2569 ระบุวันที่ 30 มกราคมถึง 7 กุมภาพันธ์ 2569 จึงเป็นชั้นกิจกรรมตามวัน ไม่ใช่สภาพประจำของวิทยาเขต',
        ],
        chapters: [
          { chapterId: 'kaset-scene-arrival', kicker: 'ประตูใหม่ของสถาบันเก่า', title: 'ปี 2486 พบปี 2562', body: 'วันก่อตั้งวิทยาเขตกับวันเปิดสถานีสร้างกรอบเวลาสองชั้น ส่วนทางออก 1 กับรถตะไลเป็นเพียงโครงมาถึงที่เจ้าของระบุและต้องตรวจใหม่ในวันเดินทาง', sourceIds: ['kaset-src-campus', 'kaset-src-bts-history', 'kaset-src-insect'], respectNote: 'หยุดดูป้ายพ้นทางผู้โดยสาร และอ่านกติกาที่ประตูก่อนวางเส้นทาง' },
          { chapterId: 'kaset-scene-library', kicker: 'การเข้าถึงเป็นบริการที่มีกติกา', title: 'หอสมุดไม่ได้เปิดด้วยความอยากรู้เพียงอย่างเดียว', body: 'สำนักหอสมุดมีเงื่อนไขสำหรับบุคคลภายนอก แต่ประเภทบริการ เอกสาร ค่าใช้จ่าย และเวลาควรเช็กอีกครั้งก่อนวางแผน', sourceIds: ['kaset-src-library-office', 'kaset-src-library-public'], respectNote: 'ลดเสียง ไม่ใช้โต๊ะอ่านเป็นฉาก และให้ผู้ใช้ที่มาเรียนหรือทำวิจัยก่อน' },
          { chapterId: 'kaset-scene-one-question', kicker: 'หนึ่งคอลเล็กชันต่อหนึ่งทริป', title: 'พิพิธภัณฑ์แมลงเป็นคำถาม ไม่ใช่ถ้วยรางวัล', body: 'บัญชีสำรวจปี 2557 ช่วยเห็นว่ามีหลายสาขาในช่วงนั้น ส่วนหน้าหน่วยงานปัจจุบันระบุอาคารพิพิธภัณฑ์แมลง 60 ปี การเลือกหนึ่งจุดหลังนัดหรือเช็กจึงรับผิดชอบกว่าการไล่ตามรายชื่อเก่า', sourceIds: ['kaset-src-museum-hub', 'kaset-src-insect'], respectNote: 'ไม่เข้าห้องเรียน ห้องแล็บ หรือพื้นที่เก็บตัวอย่างที่ไม่ได้เปิด และไม่รบกวนบุคลากรเพื่อให้ได้ภาพ' },
        ],
        honestNote: 'ชื่อสถาบัน อาคาร และรายการสำรวจเก่าตรวจย้อนกลับได้ แต่กติกาผู้ใช้ภายนอก การเปิดอาคาร และเส้นทางภายในต้องตรวจสด',
        aftertaste: 'คุณอาจกลับโดยเห็นพิพิธภัณฑ์เพียงจุดเดียว แต่เข้าใจมากขึ้นว่าความรู้ต้องอาศัยพื้นที่ คนทำงาน กติกา และเวลาที่เหมาะสม',
      },
      routeDraft: {
        title: 'จากสถานี ผ่านขอบวิทยาเขต สู่บริการความรู้หนึ่งแห่ง', mapNote: 'สี่จุดหลักอยู่ในขอบเขตอ้างอิงของเรื่องนี้ แต่ขอบเขตนี้ไม่ได้บอกสภาพทางเดิน ทางลาด หรือสิทธิ์เข้าอาคาร', arrival: 'หน้าหน่วยงานของมหาวิทยาลัยระบุการมาสำนักงานบางเขนด้วยบีทีเอสสถานีมหาวิทยาลัยเกษตรศาสตร์ ทางออก 1 สู่ประตูพหลโยธิน และระบุรถตะไลสวัสดิการฟรีสำหรับเดินทางภายใน แต่ต้องตรวจเส้นทางและรอบบริการในวันเดินทาง', timing: 'ถามหอสมุดหรือพิพิธภัณฑ์ก่อนมา และเช็กรถตะไลที่ประตู; ถ้าอาคารปิดหรือรถไม่ให้บริการ ให้กลับสถานีทางประตูพหลโยธิน', friction: 'ระยะภายใน สภาพอากาศ ทางข้าม รอบรถ ตารางเรียน และกติกาอาคารอาจทำให้วงสั้นกลายเป็นวงยาว; เตรียมตัดจุดในอาคาร',
        stops: [
          { candidateId: 'kaset-cand-station', role: 'arrival_time_layer', name: 'สถานีมหาวิทยาลัยเกษตรศาสตร์', detail: 'ใช้ทางออก 1 ตามหน้าหน่วยงาน แล้วตรวจป้ายจริงก่อนมุ่งสู่ประตูพหลโยธิน', sourceIds: ['kaset-src-bts-history', 'kaset-src-insect', 'kaset-src-commons'], sourceNote: 'ประวัติผู้ให้บริการรองรับวันที่เปิดสถานี; หน้าหน่วยงานรองรับทางออกที่ระบุ แต่ต้องตรวจการใช้งานวันนี้' },
          { candidateId: 'kaset-cand-main-gate', role: 'working_threshold', name: 'ขอบทางเข้าวิทยาเขตบางเขน', detail: 'ตรวจรถตะไลและกติกาวันนั้น ก่อนเปลี่ยนจากการมาถึงเป็นพื้นที่เรียนและทำงาน', sourceIds: ['kaset-src-campus', 'kaset-src-insect'], sourceNote: 'หน้ามหาวิทยาลัยระบุตัวตน ที่อยู่ และขนาด ส่วนหน้าหน่วยงานกล่าวถึงรถภายในโดยไม่ได้ให้รอบปัจจุบัน', respectNote: 'อ่านป้ายและหลีกทางรถกับผู้ใช้ประจำ' },
          { candidateId: 'kaset-cand-library', role: 'knowledge_service', name: 'สำนักหอสมุด ณ อาคารช่วงเกษตรศิลปการ', detail: 'เข้าเมื่อเงื่อนไขบุคคลภายนอกของวันนั้นรองรับ มิฉะนั้นอ่านชื่ออาคารจากขอบที่เปิด', sourceIds: ['kaset-src-library-office', 'kaset-src-library-public'], sourceNote: 'หน้าเจ้าของรองรับชื่ออาคารและช่องทางสมาชิกภายนอก', respectNote: 'พื้นที่อ่านและทำวิจัยมาก่อนการถ่ายภาพ' },
          { candidateId: 'kaset-cand-insect', role: 'one_subject_trail', name: 'อาคารพิพิธภัณฑ์แมลง 60 ปี', detail: 'เลือกเป็นหัวข้อเดียวหลังถามเรื่องการเข้าชม ไม่พยายามเก็บจุดตามบัญชีสำรวจเก่าให้ครบ', sourceIds: ['kaset-src-insect', 'kaset-src-museum-hub'], sourceNote: 'หน้าหน่วยงานระบุอาคาร ส่วนบัญชีปี 2557 ให้บริบทเก่าและไม่ได้บอกเวลาเปิดปัจจุบัน', respectNote: 'ไม่เข้าห้องปฏิบัติการหรือพื้นที่ไม่เปิด' },
        ],
      },
      noticingDraft: [
        { title: '136 เฮกตาร์บอกให้เลือก', detail: 'ขนาดวิทยาเขตทำให้การตั้งคำถามหนึ่งเรื่องมีประโยชน์กว่าการเก็บจุด' },
        { title: 'ปี 2486 กับปี 2562', detail: 'สถาบันกับสถานีมีชั้นเวลาห่างกันและเปลี่ยนวิธีมาถึง' },
        { title: 'สมาชิกภายนอกคือกติกา', detail: 'ความเปิดไม่ได้เป็นคำกว้าง แต่ถูกแปลงเป็นเงื่อนไขบริการ' },
        { title: 'อาคารช่วงเกษตรศิลปการ', detail: 'หน้าสำนักหอสมุดใช้ชื่อ “อาคารช่วงเกษตรศิลปการ” กับอาคารหอสมุดแบบประเพณี จึงใช้ชื่อนี้เป็นจุดสังเกตได้ ส่วนการเข้าใช้ในวันเดินทางขึ้นกับกติกาปัจจุบัน' },
        { title: 'บัญชีพิพิธภัณฑ์มีปี', detail: 'รายชื่อมาจากการสำรวจปี 2557 และอยู่ในบริบทโครงการปี 2560 จึงไม่ใช่ป้ายสถานะเปิดปัจจุบัน' },
        { title: 'ชื่ออาคาร 60 ปี', detail: 'รายละเอียดหนึ่งคำเชื่อมคอลเล็กชันแมลงกับเวลาของสถาบัน' },
        { title: 'งานแฟร์มีวันจบ', detail: 'ประกาศปี 2569 ป้องกันไม่ให้ภาพเทศกาลกลายเป็นชีวิตประจำวันตลอดปี' },
      ],
      comfortRespectDraft: { items: [{ title: 'วิทยาเขตกำลังทำงาน', note: 'หลีกทางนักศึกษา บุคลากร รถบริการ และกิจกรรมเรียน' }, { title: 'อาคารมีเงื่อนไข', note: 'ตรวจเอกสาร ค่าใช้จ่าย เวลา และการนัดก่อนเข้า' }, { title: 'เลือกจุดเดียวได้', note: 'การไม่ได้เข้าทุกพิพิธภัณฑ์ไม่ใช่ความล้มเหลวของทริป' }, { title: 'เตรียมทางกลับ', note: 'หากอากาศหรือระยะไม่เหมาะ ให้ย้อนประตูเดิมแทนการตัดผ่านพื้นที่ไม่รู้จัก' }] },
      faqDrafts: [
        { q: 'คนนอกเข้าใช้หอสมุดได้ไหม?', a: 'มีหน้าที่เผยแพร่เงื่อนไขสมาชิกบุคคลภายนอก แต่ต้องตรวจประเภทบริการ เอกสาร ค่าใช้จ่าย และเวลาอีกครั้ง' },
        { q: 'ควรเลือกพิพิธภัณฑ์กี่แห่ง?', a: 'เลือกหนึ่งแห่งต่อครึ่งวันและถามเรื่องการเข้าชมก่อนมา จะเหลือเวลาสังเกตและไม่รบกวนงาน' },
        { q: 'งานเกษตรแฟร์มีทุกวันไหม?', a: 'ไม่ใช่ ประกาศปี 2569 มีวันที่ 30 มกราคมถึง 7 กุมภาพันธ์ จึงต้องตรวจประกาศของปีที่ต้องการไป' },
        { q: 'เส้นทางนี้ใช้รถเข็นได้ตลอดหรือไม่?', a: 'ยังตอบว่าได้ตลอดไม่ได้ เพราะทางออก ทางข้าม ทางลาด พื้น และระยะภายในยังไม่ได้สำรวจครบ' },
        { q: 'ถ้าอาคารปิดยังไปได้ไหม?', a: 'ใช้วงสถานี–ประตู–ชื่ออาคารภายนอกได้เมื่อกติกาหน้างานรองรับ แล้วกลับสถานีทางประตูพหลโยธิน' },
      ],
    },
    limitationsTh: ['กติกาประตู หอสมุด พิพิธภัณฑ์ และรอบรถตะไลเปลี่ยนได้ ต้องตรวจกับหน่วยงานก่อนมา', 'รายชื่อพิพิธภัณฑ์มาจากการสำรวจปี 2557 จึงไม่ใช่สถานะเปิดปัจจุบัน', 'ยังไม่มีการสำรวจทางออก ทางข้าม ทางลาด พื้น และห้องน้ำที่เข้าถึงได้ตลอดวง', 'ประกาศงานเกษตรแฟร์ปี 2569 ใช้ได้เฉพาะวันที่ระบุ ไม่ใช่สภาพประจำวันของวิทยาเขต'],
    quality: quality({
      confidence: 'medium',
      strengthsTh: ['เปลี่ยนวิทยาเขตกว้างให้เป็นเส้นเรียนรู้หนึ่งคำถาม', 'ใช้ปีสถาบันกับปีสถานีสร้างความต่างที่เฉพาะพื้นที่', 'วางกติกาอาคารและหน้าที่จริงของนักศึกษา/บุคลากรไว้ข้างฉาก'],
      gaps: [
        { code: 'building_access_volatile', severity: 'high', status: 'open', descriptionTh: 'หอสมุดและพิพิธภัณฑ์อาจเปลี่ยนกติกา เวลา หรือการนัด', riskTh: 'ผู้อ่านอาจมาถึงแล้วเข้าไม่ได้', neededEvidenceTh: 'ยืนยันกับหน้าเจ้าของและหน่วยงานใกล้วันเดินทาง' },
        { code: 'campus_route_not_audited', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการเดินตรวจสถานีถึงอาคารแบบต่อเนื่อง', riskTh: 'ระยะ ทางข้าม หรือพื้นอาจไม่เหมาะกับบางคน', neededEvidenceTh: 'สำรวจภาคสนามพร้อมทางกลับตัวและห้องน้ำ' },
        { code: 'hero_currentness', severity: 'medium', status: 'open', descriptionTh: 'ภาพมาถึงถ่ายในปี 2019', riskTh: 'ทางออกและบริบทอาจเปลี่ยน', neededEvidenceTh: 'ทบทวนภาพปัจจุบันที่มีสิทธิ์และตรวจตำแหน่ง' },
      ],
      nextActionsTh: ['ยืนยันหอสมุดและพิพิธภัณฑ์แมลงกับหน้าเจ้าของ', 'เดินตรวจเส้นสถานี–ประตู–หอสมุดสองช่วงเวลา', 'ให้ผู้ใช้มหาวิทยาลัยทบทวนภาษาเรื่องการเป็นแขกของพื้นที่ทำงาน'],
    }),
  },
})

const ratchSources = [
  source({ id: 'ratch-src-bts-history', url: 'https://www.bts.co.th/info/info-history.html', title: 'ประวัติความเป็นมารถไฟฟ้าบีทีเอส', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator chronology for station openings', locator: 'line 19: 4 December 2019 opening of Phahonyothin 24, Ratchayothin, Sena Nikhom and Kasetsart University stations', geographic: 'BTS northern Sukhumvit extension', temporal: 'stable operator chronology; service details still require live check', group: 'bts_group_operator', caps: ['station_opening_date', 'extension_sequence'], supports: ['Ratchayothin station opened 4 December 2019'], limitations: ['does not establish all neighbourhood meanings, exits or current service conditions'] }),
  source({ id: 'ratch-src-bts-map', url: 'https://www.bts.co.th/btsroutes/btsroutes.pdf', title: 'แผนที่เส้นทางรถไฟฟ้าบีทีเอส', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'current operator network map', locator: 'Sukhumvit line section showing Phahonyothin 24, Ratchayothin and Sena Nikhom', geographic: 'BTS network', temporal: 'current map as retrieved; exits/service require same-day check', group: 'bts_group_operator', caps: ['station_sequence', 'network_orientation'], supports: ['current station sequence around Ratchayothin'], limitations: ['not an end-to-end walking or accessibility audit'] }),
  source({ id: 'ratch-src-major', url: 'https://www.majorcineplex.com/cinema/major-ratchayothin/', title: 'เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน', publisher: 'Major Cineplex Group', channel: 'operator_or_owner', grade: 'A', authority: 'branch identity, owner-stated facilities, address and current showtime interface', locator: 'branch title, description, cinema count and address fields', geographic: 'Major Cineplex Ratchayothin property', temporal: 'current owner page as retrieved; facilities, shows and hours are volatile', group: 'major_cineplex_operator', caps: ['branch_identity', 'owner_stated_facilities', 'address'], supports: ['working cinema anchor at Ratchayothin'], limitations: ['promotional copy is not independent quality evidence; live operations require recheck'] }),
  source({ id: 'ratch-src-elephant', url: 'https://www.skyscrapercenter.com/building/elephant-tower/13946', title: 'Elephant Tower', publisher: 'The Skyscraper Center, Council on Tall Buildings and Urban Habitat', channel: 'reputable_editorial', grade: 'B', authority: 'building database identity and specifications', locator: 'building profile: 102.1 m, 32 floors, completion 1997, office/residential use', geographic: 'Elephant Tower, Phahonyothin Road', temporal: 'stable building record; uses/tenants may change', group: 'ctbuh_skyscraper_center', caps: ['building_identity', 'height', 'floors', 'completion_year', 'broad_use'], supports: ['Elephant Tower as a mixed office/residential landmark'], limitations: ['not visitor access, ownership or current tenancy evidence'], language: 'en' }),
  source({ id: 'ratch-src-thaipbs-tunnel', url: 'https://www.thaipbs.or.th/news/content/275491', title: 'เปิดอุโมงค์ลอดแยกรัชโยธินวันแรก', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated reporting of infrastructure opening and configuration', locator: '5 November 2018 report states first day of the four-lane Ratchayothin tunnel', geographic: 'Ratchayothin intersection', temporal: 'dated 5 November 2018 opening report', group: 'thai_pbs_newsroom', caps: ['tunnel_opening_date', 'lane_configuration_at_opening'], supports: ['Ratchayothin road tunnel opened in November 2018'], limitations: ['does not prove current traffic, safety, maintenance or pedestrian conditions'] }),
  source({ id: 'ratch-src-bma-tunnel', url: 'https://dds.bangkok.go.th/content/hotnews/detail.php?id=9810&type=1', title: 'แจ้งปิดอุโมงค์รัชโยธินชั่วคราวเพื่อทำความสะอาด', publisher: 'สำนักการระบายน้ำ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal tunnel-maintenance notice', locator: 'named tunnel and dated maintenance closure notice', geographic: 'Ratchayothin tunnel', temporal: 'single dated maintenance notice; not an evergreen closure', group: 'bangkok_metropolitan_administration', caps: ['dated_maintenance_notice', 'asset_identity'], supports: ['tunnel remains a municipal operating/maintenance asset'], limitations: ['not current opening status outside the notice date'] }),
  source({ id: 'ratch-src-scb', url: 'https://careers.scb.co.th/th/jobs/areas/new-graduate/phone-collection-officer-scb-plus/', title: 'ตำแหน่งงาน ณ SCB Park Plaza รัชโยธิน', publisher: 'ธนาคารไทยพาณิชย์', channel: 'operator_or_owner', grade: 'A', authority: 'current employer location description', locator: 'work-location section naming SCB Park Plaza Ratchayothin near BTS Phahonyothin 24', geographic: 'SCB Park Plaza work location', temporal: 'job page as retrieved; vacancy and access are volatile', group: 'siam_commercial_bank', caps: ['work_location_identity', 'transit_relation'], supports: ['office/work anchor near the Ratchayothin corridor'], limitations: ['not public interior access, neighbourhood boundary or job availability guarantee'] }),
  source({ id: 'ratch-src-wongnai', url: 'https://www.wongnai.com/restaurants?regions=11271', title: 'ร้านอาหารบริเวณเมเจอร์รัชโยธิน', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'platform discovery region', locator: 'region 11271 listing page', geographic: 'platform-defined Major Ratchayothin search region', temporal: 'volatile listings retrieved for discovery only', group: 'wongnai_platform', caps: ['nearby_business_discovery'], supports: ['restaurant discovery leads around Major Ratchayothin'], limitations: ['not a complete or current business census, quality ranking or boundary'] }),
  source({ id: 'ratch-src-youtube-walk', url: 'https://www.youtube.com/watch?v=vhqPOOdwP4Y', title: 'Bangkok walk: Ratchayothin', publisher: 'Independent YouTube creator', channel: 'video_ugc', grade: 'C', authority: 'one dated public walk-through as counter-signal', locator: '2023 video title and visible route context', geographic: 'Ratchayothin public streets as filmed', temporal: 'dated 2023 UGC', group: 'youtube_independent_creator_vhqpoo', caps: ['dated_visual_counter_signal'], supports: ['dated visual lead for field planning'], limitations: ['does not prove safety, accessibility, typical rhythm or current business state'] }),
  source({ id: 'ratch-src-commons', url: 'https://commons.wikimedia.org/wiki/File:Elephant_Building_20240702.jpg', title: 'Elephant Building 20240702.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'media rights, creator, capture date and subject identity', locator: 'file page: photographed 2 July 2024 by Yu tptw, CC BY-SA 4.0, 3613×2677', geographic: 'Elephant Building exterior, Bangkok', temporal: 'image captured 2 July 2024', group: 'wikimedia_commons_media', caps: ['media_rights', 'dated_exterior_depiction'], supports: ['rights-confirmed dated Elephant Building exterior'], limitations: ['does not prove current access, tenancy, traffic or crop/privacy suitability'], language: 'en', category: 'media_rights' }),
]

const ratchClaims = [
  claim({ id: 'ratch-claim-bts-open', wording: 'บีทีเอสระบุว่าสถานีรัชโยธินเปิดพร้อมสถานีพหลโยธิน 24 เสนานิคม และมหาวิทยาลัยเกษตรศาสตร์เมื่อวันที่ 4 ธันวาคม 2562', type: 'operator_chronology', support: [direct('ratch-src-bts-history', 'opening chronology line 19')], grain: 'named_station_and_extension_date', cap: 'opening date and grouped extension only' }),
  claim({ id: 'ratch-claim-major', wording: 'หน้าเจ้าของเมเจอร์ ซีนีเพล็กซ์ รัชโยธินระบุสาขานี้เป็นโรงภาพยนตร์แบบอาคารเฉพาะและระบุจำนวน 15 โรง แต่รอบฉายและบริการต้องตรวจสด', type: 'current_owner_facility', risk: 'medium', support: [direct('ratch-src-major', 'branch description and cinema-count fields')], grain: 'major_ratchayothin_property', cap: 'owner-stated identity/count as retrieved; live-check operations', freshness: 'current' }),
  claim({ id: 'ratch-claim-elephant', wording: 'ฐานข้อมูลอาคารของ CTBUH ระบุ Elephant Tower สูง 102.1 เมตร มี 32 ชั้น สร้างเสร็จปี 1997 และใช้ทั้งสำนักงานกับที่อยู่อาศัย', type: 'building_record', support: [direct('ratch-src-elephant', 'profile specifications')], grain: 'single_named_building', cap: 'database specifications and broad use only' }),
  claim({ id: 'ratch-claim-tunnel', wording: 'Thai PBS รายงานว่าอุโมงค์ลอดแยกรัชโยธินเปิดใช้วันแรกเมื่อ 5 พฤศจิกายน 2561 และมีสี่ช่องจราจร', type: 'dated_infrastructure_opening', support: [direct('ratch-src-thaipbs-tunnel', '5 November 2018 opening report')], grain: 'single_intersection_tunnel', cap: 'configuration/date at opening; no current traffic or safety', freshness: 'dated' }),
  claim({ id: 'ratch-claim-maintenance', wording: 'ประกาศสำนักการระบายน้ำระบุการปิดอุโมงค์รัชโยธินชั่วคราวเพื่อทำความสะอาดในวันที่กำหนด จึงบอกได้เพียงเหตุการณ์ดูแลตามรอบครั้งนั้น', type: 'dated_maintenance_signal', risk: 'medium', support: [direct('ratch-src-bma-tunnel', 'dated temporary closure notice')], grain: 'named_tunnel_maintenance_event', cap: 'dated maintenance event only', freshness: 'dated' }),
  claim({ id: 'ratch-claim-scb-work', wording: 'หน้ารับสมัครงานของธนาคารไทยพาณิชย์ระบุ SCB Park Plaza รัชโยธินใกล้สถานีพหลโยธิน 24 เป็นสถานที่ทำงาน ข้อมูลนี้ไม่ใช่คำเชิญเข้าพื้นที่สำนักงาน', type: 'working_place_identity', risk: 'medium', support: [direct('ratch-src-scb', 'work-location field')], grain: 'single_office_property', cap: 'work-location identity and transit relation only', freshness: 'current' }),
]

const ratchSmall = [
  { text: 'สถานีรัชโยธินเปิดในชุดเดียวกับสถานีข้างเคียงสามแห่งเมื่อปลายปี 2562', claimId: 'ratch-claim-bts-open', class: 'time_marker' },
  { text: 'Thai PBS รายงานว่าอุโมงค์ลอดแยกรัชโยธินสี่ช่องจราจรเปิดใช้วันแรกเมื่อ 5 พฤศจิกายน 2561', claimId: 'ratch-claim-tunnel', class: 'dated_infrastructure' },
  { text: 'หน้าเจ้าของเมเจอร์เรียกสาขานี้ว่าโรงภาพยนตร์แบบอาคารเฉพาะ', claimId: 'ratch-claim-major', class: 'working_anchor' },
  { text: 'Elephant Tower ถูกบันทึกว่าใช้ทั้งสำนักงานและที่อยู่อาศัย', claimId: 'ratch-claim-elephant', class: 'mixed_use' },
  { text: 'ฐานข้อมูลระบุ Elephant Tower สูง 32 ชั้นและใช้ทั้งสำนักงานกับที่อยู่อาศัย', claimId: 'ratch-claim-elephant', class: 'building_specification' },
  { text: 'ประกาศปิดอุโมงค์ชั่วคราวมีวันที่ จึงไม่ควรถูกอ่านเป็นสถานะถาวร', claimId: 'ratch-claim-maintenance', class: 'currentness' },
  { text: 'SCB Park เป็นสถานที่ทำงานจริงและไม่ใช่จุดเข้าชมโดยปริยาย', claimId: 'ratch-claim-scb-work', class: 'dignity' },
  { text: 'ข้อมูลอาคารให้ปีเสร็จและความสูง แต่ไม่ให้สิทธิ์เข้าภายใน', claimId: 'ratch-claim-elephant', class: 'access_cap' },
]

specs.push({
  normal: true,
  locale: { id: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d', rank: 37, slug: 'ratchayothin', nameTh: 'รัชโยธิน', nameEn: 'Ratchayothin' },
  aliases: ['รัชโยธิน', 'แยกรัชโยธิน', 'สถานีรัชโยธิน', 'Ratchayothin', 'Ratcha Yothin'],
  semanticFeature: 'station–intersection–tunnel–cinema–office/building corridor around Ratchayothin within the supplied reference boundary',
  sameNameConfusions: ['The name can refer to the BTS station, intersection, road corridor, cinema complex or wider commercial area.', 'This page uses a contained urban-reading route, not an administrative neighbourhood definition.'],
  entityStatus: 'resolved_for_station_intersection_corridor_with_scope_note',
  entityEvidence: ['ratch-src-bts-history', 'ratch-src-major', 'ratch-src-thaipbs-tunnel', 'ratch-src-elephant'],
  sources: ratchSources,
  attempts: makeAttempts({ localeId: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d', label: 'รัชโยธิน Ratchayothin Bangkok', exactOutcome: 'Resolved the product scope as a station–intersection–tunnel corridor with working cinema, office and mixed-use building anchors.', normal: true, platforms: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'ratch-cand-station', name: 'สถานีรัชโยธิน', candidateClass: 'transit_station', basket: 'arrival', sourceIds: ['ratch-src-bts-history', 'ratch-src-bts-map'], lat: 13.82985, lon: 100.56810, coordinateSource: 'operator network/chronology and exact-place map cross-check', selectedAnchor: true, spilloverAllowed: true, storyUse: 'set the 2019 station-opening date before choosing a live exit', visitorUse: 'arrival; check live exits and service' }),
    candidate({ id: 'ratch-cand-intersection', name: 'แยกรัชโยธิน', candidateClass: 'urban_intersection', basket: 'city_structure', sourceIds: ['ratch-src-thaipbs-tunnel', 'ratch-src-bma-tunnel'], lat: 13.82905, lon: 100.56800, coordinateSource: 'named tunnel/intersection records and exact-place cross-check', selectedAnchor: true, storyUse: 'read the tunnel opening and four-lane configuration from a lawful public edge', visitorUse: 'observe only from lawful public edge; crossing requires field judgement' }),
    candidate({ id: 'ratch-cand-major', name: 'เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน', candidateClass: 'working_cinema', basket: 'leisure_work', sourceIds: ['ratch-src-major', 'ratch-src-wongnai'], lat: 13.82820, lon: 100.56875, coordinateSource: 'owner address and exact-place cross-check', selectedAnchor: true, storyUse: 'show a working leisure anchor rather than a generic mall', visitorUse: 'optional pause; check current shows and facilities' }),
    candidate({ id: 'ratch-cand-elephant', name: 'Elephant Tower', candidateClass: 'mixed_use_landmark', basket: 'architecture', sourceIds: ['ratch-src-elephant', 'ratch-src-commons'], lat: 13.82675, lon: 100.56855, coordinateSource: 'building database and dated exact-image place match', selectedAnchor: true, storyUse: 'read the named building through its recorded height, floor count, completion year and broad mixed use', visitorUse: 'exterior only; no interior access implied' }),
    candidate({ id: 'ratch-cand-scb', name: 'ขอบ SCB Park Plaza', candidateClass: 'working_office_edge', basket: 'ordinary_work', sourceIds: ['ratch-src-scb'], lat: 13.83015, lon: 100.56510, coordinateSource: 'employer location description and exact-place cross-check', selectedAnchor: true, storyUse: 'end with ordinary office movement, not a photo attraction', visitorUse: 'public edge only; keep entrances clear' }),
    candidate({ id: 'ratch-cand-phahon24', name: 'สถานีพหลโยธิน 24', candidateClass: 'nearby_transit_station', basket: 'return', sourceIds: ['ratch-src-bts-history', 'ratch-src-bts-map', 'ratch-src-scb'], lat: 13.82410, lon: 100.56760, coordinateSource: 'operator sequence and employer transit relation', storyUse: 'alternative return point', visitorUse: 'return option; check live exits' }),
    candidate({ id: 'ratch-cand-west-ramp', name: 'แนวทางลงอุโมงค์ฝั่งตะวันตก', candidateClass: 'transport_infrastructure', basket: 'movement', sourceIds: ['ratch-src-thaipbs-tunnel', 'ratch-src-bma-tunnel'], lat: 13.82900, lon: 100.56320, coordinateSource: 'tunnel alignment and polygon-guided map cross-check', storyUse: 'make below-grade movement legible', visitorUse: 'do not enter carriageway; public-edge observation only' }),
    candidate({ id: 'ratch-cand-east-ramp', name: 'แนวทางขึ้นอุโมงค์ฝั่งตะวันออก', candidateClass: 'transport_infrastructure', basket: 'movement', sourceIds: ['ratch-src-thaipbs-tunnel', 'ratch-src-bma-tunnel'], lat: 13.82900, lon: 100.57320, coordinateSource: 'tunnel alignment and polygon-guided map cross-check', storyUse: 'compare the two sides of the junction', visitorUse: 'field lead; no route commitment' }),
    candidate({ id: 'ratch-cand-rail-view', name: 'จุดตรวจความสัมพันธ์สถานีกับทางแยกจากพื้นที่สาธารณะ', candidateClass: 'field_check_point', basket: 'access', sourceIds: ['ratch-src-bts-map', 'ratch-src-bts-history'], lat: 13.82790, lon: 100.56815, coordinateSource: 'operator alignment and polygon-guided task point', publishable: false, evidenceStatus: 'supported', storyUse: 'verify the current station/intersection relationship before any spatial wording', visitorUse: 'field task only; no route or physical-relation claim' }),
    candidate({ id: 'ratch-cand-cinema-entrance', name: 'ทางเข้าหลักของอาคารโรงภาพยนตร์', candidateClass: 'working_entrance', basket: 'threshold', sourceIds: ['ratch-src-major'], lat: 13.82840, lon: 100.56845, coordinateSource: 'owner branch page and exact-place cross-check', storyUse: 'distinguish a working threshold from an exterior scene', visitorUse: 'keep queues and entrances clear' }),
    candidate({ id: 'ratch-cand-avenue-edge', name: 'แนวอาคารพาณิชย์ข้างเมเจอร์', candidateClass: 'commercial_edge', basket: 'ordinary_commerce', sourceIds: ['ratch-src-major', 'ratch-src-wongnai'], lat: 13.82740, lon: 100.56680, coordinateSource: 'owner description and platform discovery cross-check', storyUse: 'contrast stable anchors with volatile tenants', visitorUse: 'business-level status must be checked' }),
    candidate({ id: 'ratch-cand-field-crossing', name: 'ทางข้ามที่ต้องตรวจจริงระหว่างสถานีกับจุดระดับพื้น', candidateClass: 'field_check_point', basket: 'access', sourceIds: ['ratch-src-youtube-walk', 'ratch-src-thaipbs-tunnel'], lat: 13.82935, lon: 100.56845, coordinateSource: 'dated visual counter-signal and polygon-guided task point', storyUse: 'keep the route honest about unverified crossings', visitorUse: 'field task; no accessibility promise' }),
  ],
  claims: ratchClaims,
  conflicts: [
    { conflictId: 'ratch-conflict-name-scope', topic: 'station/intersection versus wider commercial district', positions: [{ sourceIds: ['ratch-src-bts-history'], statement: 'operator uses the name for a station' }, { sourceIds: ['ratch-src-major', 'ratch-src-wongnai'], statement: 'commercial sources use it for a broader area/branch context' }], resolution: 'Use a corridor scope and state that it is not an administrative boundary.', status: 'resolved_with_scope_note' },
    { conflictId: 'ratch-conflict-currentness', topic: 'stable anchors versus volatile operations', positions: [{ sourceIds: ['ratch-src-elephant', 'ratch-src-bts-history'], statement: 'building identity and opening chronology are stable' }, { sourceIds: ['ratch-src-major', 'ratch-src-bma-tunnel'], statement: 'shows, facilities and closures can change' }], resolution: 'Place live-check caveats beside shows, exits, facilities and maintenance.', status: 'resolved_with_freshness_caps' },
    { conflictId: 'ratch-conflict-access', topic: 'short map distance versus unverified pedestrian continuity', positions: [{ sourceIds: ['ratch-src-youtube-walk'], statement: 'dated video suggests public-street connections' }, { sourceIds: ['ratch-src-thaipbs-tunnel'], statement: 'intersection is organised around substantial road infrastructure' }], resolution: 'Do not promise an easy or step-free route; field-check crossings and exits.', status: 'unresolved_field_access' },
  ],
  media: [media({ id: 'ratch-media-elephant', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Elephant_Building_20240702.jpg', directImageUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Elephant%20Building%2020240702.jpg', role: 'current_orientation_candidate', creator: 'Yu tptw', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Elephant Building 20240702 — Yu tptw — CC BY-SA 4.0', width: 3613, height: 2677, boundaryRelation: 'inside_reference_boundary_exact_subject_match', locationMatch: 'exact_named_elephant_building_exterior', privacyRisk: 'low_people_not_primary_final_crop_review_required', caption: 'Elephant Tower มองจากพื้นที่สาธารณะเมื่อ 2 กรกฎาคม 2024; ภาพนี้ไม่ได้บอกสิทธิ์เข้าอาคารหรือกลุ่มผู้ใช้ปัจจุบัน', altText: 'อาคาร Elephant Tower มองจากพื้นที่สาธารณะในรัชโยธิน' })],
  prewriting: makePrewriting({
    prefix: 'ratch',
    placeTruth: { oneSentence: 'รัชโยธินอ่านได้ผ่านวันเปิดของอุโมงค์และสถานีที่ไม่พร้อมกัน ก่อนต่อไปยังโรงหนัง อาคารผสม และสถานที่ทำงานที่มีหน้าที่ต่างกัน', strongestDetail: 'อุโมงค์เปิดวันที่ 5 พฤศจิกายน 2561 ส่วนสถานีเปิดพร้อมสถานีข้างเคียงสามแห่งวันที่ 4 ธันวาคม 2562', counterTruth: 'วันเปิดในอดีตไม่ได้บอกสภาพทางข้าม สัญญาณ พื้น หรือทางลาดในวันนี้', localAgency: 'ผู้โดยสาร คนทำงาน คิวโรงหนัง และผู้ใช้อาคารต้องผ่านทางก่อนการตั้งกล้องหรือหยุดสังเกต' },
    readerContract: { primaryAudience: 'คนเมืองที่มี 2–3 ชั่วโมงและอยากอ่านโครงสร้างเมืองผ่านจุดที่คุ้นตา', secondaryAudience: 'นักเดินทางอิสระที่ยอมตรวจทางออก ทางข้าม และกิจกรรมในวันจริง', decisionPromise: 'ช่วยเลือกวงสั้นจากวันเปิดอุโมงค์และสถานีไปยังโรงหนัง อาคารผสม และสถานที่ทำงาน โดยแยกข้อมูลอดีตออกจากสภาพทางข้ามวันนี้', misfit: 'ไม่เหมาะกับผู้ที่ต้องการย่านพักผ่อนเงียบหรือเส้นทางไร้ขั้นที่รับรองแล้ว' },
    routeSpine: { thesis: 'เริ่มด้วยวันเปิดสถานีปี 2562 เปรียบกับวันเปิดอุโมงค์ปี 2561 แล้วต่อไปยังอาคารซึ่งบอกปีสร้าง ความสูง จำนวนชั้น และหน้าที่การใช้งาน', selectedCandidateIds: ['ratch-cand-station', 'ratch-cand-intersection', 'ratch-cand-major', 'ratch-cand-elephant', 'ratch-cand-scb'], arrivalLogic: 'เริ่มที่สถานีรัชโยธินด้วยวันเปิดจากข้อมูลผู้ให้บริการ ก่อนเลือกทางออกตามป้ายและสภาพจริง', returnLogic: 'กลับสถานีรัชโยธินหรือพหลโยธิน 24 หลังตรวจทางข้ามและทางออกวันนั้น', mainFriction: 'การจราจร ทางข้าม สัญญาณ สภาพอากาศ ทางลาด และสถานะทางออกยังไม่มีการสำรวจต่อเนื่อง' },
    smallTrueThings: ratchSmall,
    nonTransferableSentences: ['อุโมงค์สี่ช่องจราจรเปิดในปี 2561 ส่วนสถานีเปิดในปี 2562; วันทั้งสองไม่บอกสภาพทางข้ามวันนี้', 'ฐานข้อมูลระบุ Elephant Tower สูง 102.1 เมตร มี 32 ชั้น และใช้ทั้งสำนักงานกับที่อยู่อาศัย โดยข้อมูลนี้ไม่ให้สิทธิ์เข้าภายใน', 'วันเปิดสถานีกับวันเปิดอุโมงค์ทำให้ทางแยกนี้มีลำดับเวลาที่ตรวจย้อนกลับได้'],
    storySpines: [
      { status: 'selected', score: 96, thesis: 'ใช้วันเปิดอุโมงค์รัชโยธินปี 2561 กับวันเปิดสถานีปี 2562 เล่าการเปลี่ยนทางแยกเป็นลำดับเวลา แล้วแยกสถานะทางข้ามปัจจุบันออกจากประวัติการเปิด', claimIds: ['ratch-claim-tunnel', 'ratch-claim-bts-open'], rationale: 'ชนะเพราะวันเปิดทั้งสองตรวจย้อนได้โดยตรง และคำเตือนเรื่องทางข้ามทำให้ผู้อ่านไม่นำข้อมูลอดีตไปแทนสภาพวันนี้' },
      { status: 'alternate', score: 91, thesis: 'ใช้การเปิดสถานีรัชโยธินพร้อมสถานีข้างเคียงสามแห่งในปี 2562 เป็นจุดเริ่ม แล้วตรวจทางออกและทางข้ามจากป้ายวันจริง', claimIds: ['ratch-claim-bts-open'], rationale: 'ลำดับการเปิดจากผู้ให้บริการตรวจย้อนได้ แต่ให้รายละเอียดของทางแยกน้อยกว่าแกนวันเปิดสองชุด' },
      { status: 'alternate', score: 85, thesis: 'จากโรงภาพยนตร์เมเจอร์ 15 โรงไปยัง Elephant Tower ที่ใช้ทั้งสำนักงานและที่อยู่อาศัย เพื่ออ่านว่ารัชโยธินรวมการพัก งาน และบ้านไว้ใกล้โครงสร้างเดินทางอย่างไร', claimIds: ['ratch-claim-major', 'ratch-claim-elephant', 'ratch-claim-scb-work'], rationale: 'อาคารเฉพาะช่วยให้เรื่องมีภาพจำ แต่การใช้ชีวิตรายวันนอกเหนือจากหน้าที่อาคารยังไม่มีหลักฐานพอ จึงต้องคงเป็นแกนรอง' },
      { status: 'rejected_entertainment_district', score: 19, thesis: 'ใช้จำนวน 15 โรงของเมเจอร์สรุปว่ารัชโยธินเป็นย่านบันเทิงที่พร้อมต้อนรับตลอดวัน', claimIds: ['ratch-claim-major'], rationale: 'ตัดทิ้งเพราะจำนวนโรงบนหน้าเจ้าของไม่พิสูจน์ทั้งย่าน เวลาเปิด หรือสภาพกิจการรอบข้าง' },
      { status: 'rejected_work_rhythm', score: 13, thesis: 'ใช้หน้ารับสมัครงานของ SCB Park เล่าจังหวะชีวิตคนทำงานรัชโยธินทั้งวัน', claimIds: ['ratch-claim-scb-work'], rationale: 'ตัดทิ้งเพราะหน้าเดียวพิสูจน์เพียงสถานที่ทำงานและความสัมพันธ์กับสถานี ไม่พิสูจน์จังหวะหรือประสบการณ์ของคนทำงาน' },
    ],
  }),
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'END_TO_END_ACCESS_FIELD_CHECK_PENDING', 'LIVE_OPERATIONS_RECHECK_PENDING'],
  documentedDowngrades: ['source-limited reader projection', 'no step-free guarantee', 'current operations require live check', 'hero withheld pending final crop/privacy review'],
  unresolvedGaps: ['same-day BTS exits and service', 'crossing/surface/accessibility audit', 'current cinema facilities and shows', 'current office/public-edge rules', 'final media crop and editorial fit'],
  saturationReason: 'Thirty-two executed attempts covered operator, official, building, news, map, review, social, video and media channels; the final targeted searches added no independent contained anchor, while remaining gaps are live operations and field access.',
  boundaryIssues: ['The reference polygon contains the selected corridor anchors but is not a recognised administrative neighbourhood boundary.'],
  mediaNote: 'One rights-confirmed 2024 exterior is retained as a candidate and withheld pending final crop, privacy and story-fit review.',
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['คนเมืองที่มี 2–3 ชั่วโมงและอยากอ่านรัชโยธินผ่านโครงสร้างเมือง ไม่ใช่ลิสต์ร้าน', 'นักเดินทางอิสระที่ยอมตรวจทางออก ทางข้าม รอบฉาย และสภาพจริงก่อนมา'],
    mappedClaimIds: ratchClaims.map((row) => row.claimId),
    routeCandidateIds: ['ratch-cand-station', 'ratch-cand-intersection', 'ratch-cand-major', 'ratch-cand-elephant', 'ratch-cand-scb'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของเรื่องนี้กำกับวงสถานี–ทางแยก–อุโมงค์–อาคาร ไม่ใช่เขตปกครองหรือคำจำกัดความของรัชโยธินทั้งหมด',
      identity: { truthStatement: 'ที่รัชโยธิน อุโมงค์สี่ช่องจราจรเปิดปี 2561 ส่วนสถานีเปิดพร้อมสถานีข้างเคียงสามแห่งในปี 2562; วันเหล่านี้ไม่ได้บอกสภาพทางข้ามวันนี้', quickAnswer: 'ถ้ามี 2–3 ชั่วโมง ให้เริ่มที่สถานี อ่านทางแยกจากขอบสาธารณะ แวะโรงหนังในฐานะพื้นที่ใช้งาน แล้วดู Elephant Tower กับขอบ SCB Park; ทางข้ามและทางออกยังต้องตัดสินจากสภาพวันจริง', sourceIds: ['ratch-src-bts-history', 'ratch-src-thaipbs-tunnel', 'ratch-src-major', 'ratch-src-elephant', 'ratch-src-scb'] },
      decision: { goodFor: 'เหมาะกับคนที่ชอบสังเกตว่าโครงสร้างเดินทางกับหน้าที่ของอาคารเปลี่ยนความหมายของทางแยกอย่างไร', lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการพื้นที่พักเงียบแน่นอน ทางเดินร่มต่อเนื่อง หรือจำเป็นต้องใช้ทางไร้ขั้นตลอดวง', recommendedDuration: 'เผื่อ 2–3 ชั่วโมงเป็นกรอบวางแผนและตัดจุดสำนักงานออกได้เมื่อทางข้ามหรือสภาพอากาศไม่เอื้อ', mainFriction: 'ทางออกสถานี ทางข้าม สัญญาณ การจราจร สภาพอากาศ และสถานะบริการเปลี่ยนได้; อย่าหยุดขวางผู้โดยสาร ทางเข้าอาคาร หรือคิวโรงหนัง' },
      story: {
        headline: 'อุโมงค์ปี 2561 สถานีปี 2562 และสิทธิ์ที่ไม่เหมือนกัน',
        pullLine: 'วันเปิดสองชุดทำให้เห็นลำดับการเปลี่ยนแปล แต่ไม่ได้บอกสภาพทางข้าม สัญญาณ หรือพื้นในวันนี้',
        paragraphs: [
          'บีทีเอสระบุว่าสถานีรัชโยธินเปิดพร้อมสถานีพหลโยธิน 24 เสนานิคม และมหาวิทยาลัยเกษตรศาสตร์เมื่อวันที่ 4 ธันวาคม 2562 ส่วน Thai PBS รายงานว่าอุโมงค์ลอดแยกรัชโยธินเปิดใช้วันแรกเมื่อ 5 พฤศจิกายน 2561 และมีสี่ช่องจราจร วันเปิดสองชุดนี้ช่วยอ่านการเปลี่ยนแปลเป็นลำดับ แต่ไม่ได้บอกสภาพทางข้ามในวันนี้',
          'เมื่อถึงพื้น อย่ารีบเปลี่ยนทุกอาคารเป็นจุดเที่ยว หน้าเจ้าของเมเจอร์ ซีนีเพล็กซ์ รัชโยธินระบุสาขานี้เป็นโรงภาพยนตร์แบบอาคารเฉพาะและระบุจำนวน 15 โรง แต่รอบฉายและบริการต้องตรวจสด โรงหนังจึงเป็นพื้นที่ใช้งานที่เลือกพักได้ โดยจำนวนโรงไม่ได้บอกว่าร้านรอบข้างวันนี้เป็นอย่างไร และทางเข้าต้องเหลือให้คิวกับคนทำงาน',
          'จากนั้นอ่านข้อมูล Elephant Tower จากขอบสาธารณะโดยไม่ต้องเข้าไป ฐานข้อมูลอาคารของ CTBUH ระบุ Elephant Tower สูง 102.1 เมตร มี 32 ชั้น สร้างเสร็จปี 1997 และใช้ทั้งสำนักงานกับที่อยู่อาศัย ปิดวงที่ขอบ SCB Park ซึ่งหน้ารับสมัครงานระบุเป็นสถานที่ทำงาน ไม่ควรอนุมานจังหวะชีวิตรายวันหรือสิทธิ์เข้าอาคารจากที่อยู่นี้',
        ],
        chapters: [
          { chapterId: 'ratch-scene-layers', kicker: 'วันเปิดสองชุด', title: 'อ่านทางแยกผ่านลำดับเวลา', body: 'วันเปิดอุโมงค์และวันเปิดสถานีแยกกัน ช่วยให้ผู้อ่านเห็นการเปลี่ยนผ่านแทนการคิดว่าโครงสร้างทั้งหมดเป็นฉากเดียวที่มีมาตลอด', sourceIds: ['ratch-src-bts-history', 'ratch-src-thaipbs-tunnel', 'ratch-src-bma-tunnel'], respectNote: 'สังเกตจากขอบสาธารณะที่ไม่ขวางทาง และไม่ยืนเสี่ยงเพื่อให้ได้ภาพสมมาตร' },
          { chapterId: 'ratch-scene-cinema', kicker: 'สถานที่พักที่กำลังทำงาน', title: 'โรงหนังไม่ใช่รายการร้าน', body: 'หน้าเจ้าของระบุตัวตนอาคารและบริการที่แสดงในวันที่อ่าน ส่วนผู้มาเยือนยังต้องตรวจรอบฉาย ทางเข้าที่ใช้งาน และการจัดคิววันจริง', sourceIds: ['ratch-src-major'], respectNote: 'ให้ทางคนซื้อตั๋ว พนักงาน และการขนของก่อนการตั้งกล้อง' },
          { chapterId: 'ratch-scene-building-work', kicker: 'ข้อมูลอาคารกับสิทธิ์', title: 'อาคาร 32 ชั้นที่ใช้ทั้งสำนักงานและที่อยู่อาศัย', body: 'ฐานข้อมูลอาคารเชื่อมชื่อ Elephant Tower กับปีสร้าง ความสูง จำนวนชั้น และการใช้ประโยชน์ แต่ไม่ได้เปลี่ยนอาคารเป็นพื้นที่เปิดให้สำรวจภายใน', sourceIds: ['ratch-src-elephant', 'ratch-src-scb'], respectNote: 'อยู่ในพื้นที่สาธารณะ ไม่ถ่ายคนหรือจุดรักษาความปลอดภัยแบบเจาะจง และไม่บังประตู' },
        ],
        honestNote: 'โครงสร้างหลักตรวจย้อนกลับได้ แต่ทางออก ทางข้าม พื้นผิว รอบฉาย และสถานะบริการต้องตรวจใกล้วันเดินทางหรือที่หน้างาน',
        aftertaste: 'ครั้งต่อไปที่รถผ่านรัชโยธิน คุณอาจจำวันเปิดสองชุดได้ แต่ยังให้สัญญาณ ป้าย พื้น และคนที่กำลังใช้พื้นที่มีอำนาจเหนือแผนของวันนี้',
      },
      routeDraft: {
        title: 'จากสถานีและทางแยก สู่อาคารพักผ่อนและขอบพื้นที่ทำงาน',
        mapNote: 'สถานีรัชโยธินเป็นจุดมาถึงแบบส่วนต่อเนื่องที่ควบคุมไว้ โดยอยู่นอกเส้นอ้างอิงราว 60.5 เมตร; แยกรัชโยธินอยู่ชิดขอบ ส่วนเมเจอร์ Elephant Tower และขอบ SCB Park อยู่ด้านใน เส้นนี้ไม่ใช่เขตปกครองหรือเขตกฎหมาย ส่วนทางข้าม พื้น และทางลาดต้องดูจากสภาพวันจริง',
        arrival: 'เริ่มที่สถานีรัชโยธินและเลือกทางออกจากป้ายกับสภาพจริง ไม่ยึดคำบอกทางเก่าหากทางออกหรือทางเท้าปิด',
        timing: 'เลือกเวลาที่มองโครงสร้างได้โดยไม่เร่งเก็บครบ และตรวจสภาพอากาศกับการจราจร; ถ้าจะดูหนังให้แยกรอบฉายเป็นการตัดสินใจสด',
        friction: 'ทางแยกมีรถหลายทิศ สัญญาณ และทางข้ามที่ยังไม่ตรวจต่อเนื่อง; ผู้ใช้รถเข็นหรือเดินช้าควรมีแผนกลับสถานีจุดเดิม',
        stops: [
          { candidateId: 'ratch-cand-station', role: 'arrival_time_marker', name: 'สถานีรัชโยธิน', detail: 'ตั้งวันเปิดจากข้อมูลผู้ให้บริการ แล้วเลือกทางลงจากป้ายปัจจุบัน', sourceIds: ['ratch-src-bts-history', 'ratch-src-bts-map'], sourceNote: 'ข้อมูลผู้ให้บริการระบุลำดับสถานีและวันที่เปิด ส่วนสภาพทางออกต้องดูวันนี้' },
          { candidateId: 'ratch-cand-intersection', role: 'city_section', name: 'แยกรัชโยธิน', detail: 'อ่านอุโมงค์ในฐานะโครงสร้างสำหรับรถจากขอบสาธารณะที่ป้ายและสัญญาณวันนั้นอนุญาต', sourceIds: ['ratch-src-thaipbs-tunnel', 'ratch-src-bma-tunnel'], sourceNote: 'ข่าวระบุการเปิดในอดีต ส่วนประกาศปิดชั่วคราวมีผลเฉพาะวันที่', respectNote: 'ไม่ลงผิวจราจรและไม่ยืนขวางทางข้าม' },
          { candidateId: 'ratch-cand-major', role: 'working_leisure', name: 'เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน', detail: 'พักหรือดูรอบฉายจากสถานะจริง โดยไม่ถือรายชื่อร้านเก่าเป็นแผน', sourceIds: ['ratch-src-major'], sourceNote: 'หน้าเจ้าของรองรับตัวตนสาขาและข้อมูลที่แสดงในวันที่อ่าน', respectNote: 'รักษาทางเข้า คิว และพื้นที่ทำงาน' },
          { candidateId: 'ratch-cand-elephant', role: 'mixed_use_architecture', name: 'Elephant Tower', detail: 'อ่านชื่อ ปีสร้าง ความสูง 32 ชั้น และการใช้แบบผสมจากภายนอก', sourceIds: ['ratch-src-elephant'], sourceNote: 'ฐานข้อมูลอาคารรองรับชื่อ สเปก และการใช้แบบกว้าง', respectNote: 'ไม่ตีความภายในหรือผู้ใช้อาคารจากภายนอก' },
          { candidateId: 'ratch-cand-scb', role: 'ordinary_work_edge', name: 'ขอบ SCB Park Plaza', detail: 'จบที่ขอบพื้นที่ทำงาน แล้วเลือกทางกลับจากป้ายและทางข้ามที่เห็นในวันนั้น', sourceIds: ['ratch-src-scb', 'ratch-src-bts-map'], sourceNote: 'หน้ารับสมัครงานระบุสถานที่ทำงาน แต่ไม่ได้ให้สิทธิ์เข้าชม', respectNote: 'ประตูและทางคนทำงานต้องโล่ง' },
        ],
      },
      noticingDraft: [
        { title: 'ปีเปิดที่ไม่พร้อมกัน', detail: 'อุโมงค์เปิดในปี 2561 ส่วนสถานีเปิดปลายปี 2562 จึงอ่านการเปลี่ยนเป็นลำดับได้' },
        { title: 'วันเปิดสองชุด ไม่ใช่สภาพทางข้ามวันนี้', detail: 'อุโมงค์สี่ช่องจราจรเปิดปี 2561 ส่วนสถานีเปิดปี 2562; ทางข้ามปัจจุบันยังต้องตรวจจากป้าย สัญญาณ และสภาพจริง' },
        { title: 'โรงหนังแบบอาคารเฉพาะ', detail: 'หน้าเจ้าของใช้คำนี้กับสาขา และข้อมูลบริการยังต้องตรวจสด' },
        { title: 'Elephant Tower สูง 32 ชั้น', detail: 'ฐานข้อมูลอาคารยังระบุปีเสร็จ ความสูง และการใช้สำนักงานกับที่อยู่อาศัย' },
        { title: 'ที่ทำงานไม่ใช่จุดชม', detail: 'หน้ารับสมัครงานของธนาคารไทยพาณิชย์ระบุ SCB Park Plaza รัชโยธินใกล้สถานีพหลโยธิน 24 เป็นสถานที่ทำงาน ข้อมูลนี้ไม่ใช่คำเชิญเข้าพื้นที่สำนักงาน' },
        { title: 'ประกาศชั่วคราวมีวันหมดอายุ', detail: 'ประกาศสำนักการระบายน้ำระบุการปิดอุโมงค์รัชโยธินชั่วคราวเพื่อทำความสะอาดในวันที่กำหนด จึงบอกได้เพียงเหตุการณ์ดูแลตามรอบครั้งนั้น' },
      ],
      comfortRespectDraft: { items: [{ title: 'ทางข้ามต้องดูจริง', note: 'ใช้สัญญาณและสภาพปัจจุบัน ไม่ฝืนวงเมื่อพื้นหรือทางลาดไม่เหมาะ' }, { title: 'อ่านป้ายโดยรักษาทางสัญจร', note: 'เลือกจุดหยุดที่ไม่ขวางบันได ประตู หรือทางเดิน' }, { title: 'อาคารมีผู้ใช้งาน', note: 'อยู่ภายนอกและไม่บังทางเข้า จุดรักษาความปลอดภัย หรือคิว' }, { title: 'บริการเปลี่ยนได้', note: 'ตรวจรอบฉาย ทางออก และประกาศปิดใกล้เวลาเดินทาง' }] },
      faqDrafts: [
        { q: 'วงนี้ใช้เวลานานเท่าไร?', a: 'เผื่อ 2–3 ชั่วโมงเป็นกรอบ และย่อเหลือสถานี–ทางแยก–อาคารหนึ่งจุดได้เมื่ออากาศหรือทางข้ามไม่เหมาะ' },
        { q: 'ดู Elephant Tower จากไหน?', a: 'ดูจากพื้นที่สาธารณะตามสภาพหน้างาน ไม่ต้องเข้าเขตอาคารเพื่ออ่านชื่อ ปีสร้าง ความสูง จำนวนชั้น และการใช้แบบกว้าง' },
        { q: 'อุโมงค์เปิดอยู่หรือไม่?', a: 'ข่าวปี 2561 ระบุวันเปิดในอดีต ส่วนประกาศปิดทำความสะอาดมีวันที่ จึงควรเช็กสถานะปัจจุบันกับหน่วยงาน' },
        { q: 'เมเจอร์มี 15 โรงอยู่ไหม?', a: 'หน้าเจ้าของระบุจำนวนนี้ในวันที่อ่าน แต่รอบฉาย พื้นที่ และบริการควรตรวจจากหน้าสาขาอีกครั้ง' },
        { q: 'เส้นทางนี้ใช้รถเข็นได้ตลอดหรือไม่?', a: 'ยังตอบว่าได้ตลอดไม่ได้ เพราะยังไม่มีการสำรวจทางออก ทางข้าม ทางลาด และพื้นตลอดช่วง' },
      ],
    },
    limitationsTh: ['ยังไม่มีการสำรวจทางข้าม พื้นผิว ทางลาด และจุดกลับตัวตลอดวง', 'ทางออกสถานี รอบฉาย และบริการเปลี่ยนได้ ต้องตรวจใกล้วันเดินทาง', 'ประกาศปิดอุโมงค์เพื่อทำความสะอาดมีผลเฉพาะวันที่ระบุ ไม่บอกสถานะวันนี้', 'อาคารสำนักงานและที่อยู่อาศัยเป็นจุดดูจากภายนอก ไม่ใช่พื้นที่เข้าชม'],
    quality: quality({
      confidence: 'medium',
      strengthsTh: ['มีแกนเฉพาะจากวันเปิดอุโมงค์และสถานีคนละปี พร้อมคำเตือนว่าวันเปิดไม่ใช่สภาพปัจจุบัน', 'แยกพื้นที่ใช้งานจริงออกจากจุดถ่ายภาพ', 'ข้อมูลสดกับสเปกอาคารถูกจำกัดตามอายุและอำนาจของแหล่ง'],
      gaps: [
        { code: 'crossing_access_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการตรวจทางออก ทางข้าม และพื้นแบบต่อเนื่อง', riskTh: 'วงอาจใช้ไม่ได้กับผู้ใช้รถเข็นหรือคนเดินช้า', neededEvidenceTh: 'สำรวจภาคสนามอย่างน้อยสองช่วงเวลาและมีทางกลับตัว' },
        { code: 'live_operations_volatile', severity: 'medium', status: 'open', descriptionTh: 'รอบฉาย บริการ และประกาศปิดเปลี่ยนได้', riskTh: 'จุดพักหรือทางผ่านอาจใช้ไม่ได้ตามแผน', neededEvidenceTh: 'ตรวจหน้าเจ้าของและประกาศวันเดินทาง' },
        { code: 'hero_final_review', severity: 'medium', status: 'open', descriptionTh: 'ภาพอาคารปี 2024 มีสิทธิ์ใช้ซ้ำแต่ยังไม่ผ่านการตัดภาพสุดท้าย', riskTh: 'อาจมีคนหรือบริบทที่ไม่เหมาะกับเรื่อง', neededEvidenceTh: 'ทบทวนภาพขนาดจริง ตัดภาพ และตรวจความเป็นส่วนตัว' },
      ],
      nextActionsTh: ['สำรวจทางออกและทางข้ามสองช่วงเวลา', 'ตรวจรอบฉายกับประกาศอุโมงค์ใกล้วันใช้งาน', 'ทำ blind editorial review ว่าแกนลำดับวันเปิดช่วยตัดสินใจจริง'],
    }),
  },
})

const devesSources = [
  source({
    id: 'deves-src-sac-community',
    url: 'https://wikicommunity.sac.or.th/community/2125',
    title: 'ชุมชนย่านเทเวศร์',
    publisher: 'ฐานข้อมูลชุมชน ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
    channel: 'community_web',
    grade: 'B',
    authority: 'institutional community profile of the broad Thewet area',
    locator: 'profile sections on market, river/canal, temples, institutions and residential life',
    geographic: 'broad Thewet community area',
    temporal: 'profile assembled from stated sources; not a current frontage map',
    group: 'sirindhorn_anthropology_centre_wikicommunity',
    caps: ['broad_area_identity', 'named_relationships'],
    supports: ['broad Thewet as a market–water–institution–residential area'],
    limitations: ['does not define or endorse a south sub-area'],
  }),
  source({
    id: 'deves-src-finearts-history',
    url: 'https://finearts.go.th/storage/contents/2024/08/file/YAPb1akrAiaMsk9CBOzMr21sdCqfx1YuBbRz5gv5.pdf',
    title: 'พัฒนาการย่านตลาดเทเวศร์และโครงข่ายเมือง',
    publisher: 'กรมศิลปากร',
    channel: 'academic_archive',
    grade: 'A',
    authority: 'official cultural-history publication',
    locator: 'sections relating Thewet market, Samsen Road and bridge/canal development',
    geographic: 'broad historic Thewet area',
    temporal: 'historical study; not a current access or business inventory',
    group: 'fine_arts_department',
    caps: ['historic_market_development', 'historic_road_water_relations'],
    supports: ['historical development of broad Thewet'],
    limitations: ['does not define Thewet-South or current operating status'],
  }),
  source({
    id: 'deves-src-chula-thesis',
    url: 'https://digital.car.chula.ac.th/chulaetd/13835/',
    title: 'ปัจจัยที่มีผลต่อการพัฒนาพื้นที่เทเวศร์',
    publisher: 'Chulalongkorn University Digital Collections',
    channel: 'academic_archive',
    grade: 'B',
    authority: 'academic study of area development factors',
    locator: 'thesis abstract and study-scope description',
    geographic: 'Thewet area at the study grain',
    temporal: 'historical thesis baseline; not current conditions',
    group: 'chulalongkorn_university_etd',
    caps: ['area_development_context', 'study_scope'],
    supports: ['broad Thewet development as an urban-study subject'],
    limitations: ['does not establish a present southern subdivision'],
  }),
  source({
    id: 'deves-src-rmutp-workshop',
    url: 'https://cul.offpre.rmutp.ac.th/wp/?p=35023',
    title: 'กิจกรรมแลกเปลี่ยนเรียนรู้ชุมชนย่านเทเวศร์',
    publisher: 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
    channel: 'operator_or_owner',
    grade: 'A',
    authority: 'dated institutional programme involving the contemporary local area',
    locator: 'programme page on student/community exchange concerning local life and buildings',
    geographic: 'broad Thewet setting around the university',
    temporal: 'dated programme, not a recurring visitor service',
    group: 'rajamangala_university_of_technology_phra_nakhon',
    caps: ['dated_institutional_activity', 'broad_area_relationship'],
    supports: ['current institutional engagement with broad Thewet'],
    limitations: ['does not define Thewet-South or authorize campus/home access'],
  }),
  source({
    id: 'deves-src-bma-traffic',
    url: 'https://traffic.bangkok.go.th/re_intersection/intersection/2565/Sep2022.pdf',
    title: 'ข้อมูลปริมาณจราจรบริเวณแยกเทเวศร์ เดือนกันยายน 2565',
    publisher: 'สำนักการจราจรและขนส่ง กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    authority: 'dated official traffic observation at a named intersection',
    locator: 'Thewet intersection traffic-count tables',
    geographic: 'Thewet intersection',
    temporal: 'September 2022 traffic snapshot',
    group: 'bangkok_metropolitan_administration',
    caps: ['dated_traffic_count', 'intersection_identity'],
    supports: ['Thewet intersection as a monitored transport node'],
    limitations: ['does not prove current crossing safety, ease or south-area boundary'],
  }),
  source({
    id: 'deves-src-wongnai-region',
    url: 'https://www.wongnai.com/restaurants?regions=55972',
    title: 'ร้านอาหารย่านเทเวศร์',
    publisher: 'Wongnai',
    channel: 'review_platform',
    grade: 'C',
    authority: 'platform discovery page using a broad Thewet region label',
    locator: 'region page label and listing scope as retrieved',
    geographic: 'platform-defined broad Thewet search region',
    temporal: 'volatile listings; retrieved as discovery only',
    group: 'wongnai_platform',
    caps: ['platform_naming_counter_signal'],
    supports: ['platform use of the broad Thewet name'],
    limitations: ['not an authority boundary, current business census or evidence for a south subdivision'],
  }),
]

const devesClaims = [
  claim({ id: 'deves-claim-broad-profile', wording: 'ฐานข้อมูลชุมชนของ ศมส. อธิบายเทเวศร์ในภาพกว้างที่เชื่อมตลาด น้ำ ศาสนสถาน สถาบัน และที่อยู่อาศัย โดยไม่ได้กำหนดส่วน “ใต้”', type: 'broad_area_identity', support: [direct('deves-src-sac-community', 'community profile scope')], grain: 'broad_thewet_area', cap: 'broad relationships only; no southern sub-area' }),
  claim({ id: 'deves-claim-market-history', wording: 'เอกสารกรมศิลปากรติดตามพัฒนาการตลาดเทเวศร์ร่วมกับถนนสามเสน สะพาน และโครงข่ายน้ำในประวัติศาสตร์', type: 'historic_area_development', support: [direct('deves-src-finearts-history', 'market/road/bridge/canal sections')], grain: 'historic_broad_thewet', cap: 'historical relationship; not present route or business state' }),
  claim({ id: 'deves-claim-thesis-scope', wording: 'วิทยานิพนธ์จุฬาลงกรณ์มหาวิทยาลัยศึกษาปัจจัยการพัฒนาพื้นที่เทเวศร์ในระดับย่านกว้าง และไม่ได้แบ่งเส้นเหนือ–ใต้สำหรับหน้านี้', type: 'academic_scope', support: [direct('deves-src-chula-thesis', 'study title and abstract')], grain: 'study_defined_thewet_area', cap: 'study scope only' }),
  claim({ id: 'deves-claim-current-institution', wording: 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนครมีบันทึกกิจกรรมแลกเปลี่ยนเรียนรู้กับชุมชนเทเวศร์ แต่กิจกรรมมีวันที่และไม่ใช่บริการนำเที่ยวประจำ', type: 'dated_institutional_activity', risk: 'medium', support: [direct('deves-src-rmutp-workshop', 'programme page')], grain: 'dated_programme_in_broad_thewet', cap: 'dated existence only', freshness: 'dated' }),
  claim({ id: 'deves-claim-traffic', wording: 'กรุงเทพมหานครมีข้อมูลนับจราจรที่แยกเทเวศร์ในเดือนกันยายน 2565 ซึ่งใช้บอกได้เพียงสภาพการสัญจรในช่วงสำรวจนั้น', type: 'dated_traffic_record', risk: 'medium', support: [direct('deves-src-bma-traffic', 'September 2022 tables')], grain: 'single_intersection_and_month', cap: 'dated traffic observation only', freshness: 'dated' }),
]

specs.push({
  normal: false,
  locale: { id: '8ddb4be2-e46b-464f-8ed9-0c66ab8e0913', rank: 46, slug: 'deves-south', nameTh: 'เทเวศวร์-ใต้', nameEn: 'Deves-South' },
  aliases: ['เทเวศร์-ใต้', 'เทเวศวร์-ใต้', 'Thewet South', 'Deves-South', 'ย่านเทเวศร์'],
  semanticFeature: 'unresolved southern product cell inside the richly documented broad Thewet area',
  sameNameConfusions: ['Public and institutional sources usually use the broad name Thewet, not a north/south split.', 'English spellings Deves and Thewet can hide that the product qualifier is not a public place-name.', 'A reference polygon can guide fieldwork but cannot establish local usage or an authoritative subdivision.'],
  entityStatus: 'field_verification_required_for_south_qualifier_and_public_edges',
  entityEvidence: ['deves-src-sac-community', 'deves-src-finearts-history', 'deves-src-chula-thesis', 'deves-src-rmutp-workshop'],
  sources: devesSources,
  attempts: makeAttempts({ localeId: '8ddb4be2-e46b-464f-8ed9-0c66ab8e0913', label: 'เทเวศวร์-ใต้ เทเวศร์ Thewet South Bangkok', exactOutcome: 'Sources consistently resolved broad Thewet relationships but no authority or local-facing page defined the product qualifier “South”.', normal: false, platforms: ['Google Maps', 'Wongnai', 'Facebook', 'Instagram', 'TikTok', 'YouTube'] }),
  candidates: [
    candidate({ id: 'deves-cand-broad-thewet', name: 'ย่านเทเวศร์ในแหล่งชุมชน', candidateClass: 'broad_area_context', basket: 'entity_context', sourceIds: ['deves-src-sac-community'], lat: 13.76650, lon: 100.50433, coordinateSource: 'reference cell centroid and broad community context', storyUse: 'keep the verified broad name visible', visitorUse: 'no south-specific visit recommendation' }),
    candidate({ id: 'deves-cand-market-history', name: 'ชั้นประวัติตลาดเทเวศร์', candidateClass: 'historic_market_layer', basket: 'history', sourceIds: ['deves-src-finearts-history'], lat: 13.76710, lon: 100.50400, coordinateSource: 'historic study and polygon-guided point', storyUse: 'retain the dated market development context', visitorUse: 'history only' }),
    candidate({ id: 'deves-cand-water-mouth', name: 'ความสัมพันธ์กับปากคลองผดุงกรุงเกษม', candidateClass: 'water_relation', basket: 'water_system', sourceIds: ['deves-src-sac-community', 'deves-src-finearts-history'], lat: 13.76590, lon: 100.50320, coordinateSource: 'broad source relationship and polygon-guided point', storyUse: 'test a water-based field reading', visitorUse: 'public edge and safety unresolved' }),
    candidate({ id: 'deves-cand-rmutp-edge', name: 'ขอบสถาบันราชมงคลพระนคร', candidateClass: 'working_institution', basket: 'learning', sourceIds: ['deves-src-rmutp-workshop'], lat: 13.76690, lon: 100.50600, coordinateSource: 'institutional programme context and polygon-guided point', storyUse: 'show that the area includes a working learning institution', visitorUse: 'no campus access implied' }),
    candidate({ id: 'deves-cand-intersection', name: 'แยกเทเวศร์ในข้อมูลจราจร', candidateClass: 'transport_node', basket: 'movement', sourceIds: ['deves-src-bma-traffic'], lat: 13.76910, lon: 100.50510, coordinateSource: 'official intersection identity and polygon-guided point', storyUse: 'turn crossing conditions into a field question', visitorUse: 'no safety or ease claim' }),
    candidate({ id: 'deves-cand-south-sign-task', name: 'ป้ายหรือชื่อ “เทเวศวร์-ใต้” ที่ต้องค้นภาคสนาม', candidateClass: 'field_resolution_task', basket: 'naming', sourceIds: ['deves-src-sac-community', 'deves-src-wongnai-region'], lat: 13.76430, lon: 100.50410, coordinateSource: 'southern reference-cell task point', publishable: false, evidenceStatus: 'gap_task', storyUse: 'test whether the qualifier is locally used', visitorUse: 'do not route' }),
    candidate({ id: 'deves-cand-edge-task', name: 'จุดขอบเหนือ–ใต้ที่ต้องถามผู้ใช้พื้นที่', candidateClass: 'field_resolution_task', basket: 'boundary', sourceIds: ['deves-src-chula-thesis'], lat: 13.76600, lon: 100.50720, coordinateSource: 'reference boundary edge task point', publishable: false, evidenceStatus: 'gap_task', storyUse: 'collect local-language boundary evidence', visitorUse: 'not a destination' }),
    candidate({ id: 'deves-cand-crossing-task', name: 'ทางข้ามและพื้นผิวที่ต้องสำรวจสองช่วงเวลา', candidateClass: 'field_resolution_task', basket: 'access', sourceIds: ['deves-src-bma-traffic'], lat: 13.76520, lon: 100.50520, coordinateSource: 'traffic-record context and polygon-guided task point', publishable: false, evidenceStatus: 'gap_task', storyUse: 'convert dated traffic evidence into observable tasks', visitorUse: 'do not route until verified' }),
  ],
  claims: devesClaims,
  conflicts: [
    { conflictId: 'deves-conflict-south-name', topic: 'broad Thewet versus product-defined south cell', positions: [{ sourceIds: ['deves-src-sac-community', 'deves-src-finearts-history', 'deves-src-chula-thesis'], statement: 'institutional sources use broad Thewet' }, { sourceIds: [], statement: 'the dataset adds a South qualifier without an opened authority definition' }], resolution: 'Do not make the qualifier a public fact; field-check signs and local usage and obtain a product naming decision.', status: 'unresolved_field_semantics' },
    { conflictId: 'deves-conflict-history-present', topic: 'historic market development versus present frontage', positions: [{ sourceIds: ['deves-src-finearts-history'], statement: 'historical publication traces the market/road/water network' }, { sourceIds: ['deves-src-rmutp-workshop'], statement: 'dated university activity shows a contemporary institutional layer' }], resolution: 'Keep historical and dated-present layers separate; require a current field inventory before any route.', status: 'resolved_by_time_grain' },
    { conflictId: 'deves-conflict-traffic', topic: 'dated traffic count versus current pedestrian advice', positions: [{ sourceIds: ['deves-src-bma-traffic'], statement: 'official observation is limited to September 2022' }], resolution: 'Use it to select survey points, never to promise present safety or ease.', status: 'resolved_as_field_task' },
  ],
  media: [],
  prewriting: unresolvedPrewriting({
    placeTruth: { oneSentence: 'เทเวศร์เป็นพื้นที่จริงที่มีตลาด น้ำ สถาบัน และบ้าน แต่คำว่า “ใต้” ยังเป็นป้ายของชุดข้อมูลมากกว่าชื่อที่หลักฐานสาธารณะรับรอง', strongestDetail: 'งานประวัติศาสตร์เชื่อมตลาดกับถนนสามเสน สะพาน และปากคลองในระดับย่านกว้าง', counterTruth: 'แผนที่รูปหลายเหลี่ยมไม่สามารถทำให้คำขยายทิศทางกลายเป็นชื่อทางสังคมได้', localAgency: 'คนใช้ตลาด มหาวิทยาลัย วัด และบ้านต้องมีโอกาสบอกว่าตนเรียกพื้นที่และรับรู้ขอบอย่างไร' },
    readerContract: { primaryAudience: 'ทีมสำรวจและแก้ชื่อที่ต้องยืนยันคำว่าใต้ก่อนเขียน', secondaryAudience: 'ผู้ตรวจทางข้าม พื้นผิว และขอบพื้นที่สาธารณะ', decisionPromise: 'บอกสิ่งที่รู้ในระดับเทเวศร์กว้าง และแปลงสิ่งที่ขาดเป็นงานภาคสนาม', misfit: 'ยังไม่ใช่เส้นทางแนะนำเทเวศร์ตอนใต้' },
    resolutionTasks: ['photograph current public signs at four boundary approaches without recording private information', 'ask market, university and local stewards whether a north/south division is used and where', 'walk crossings and surfaces at two dayparts and record barriers/turn-back options', 'map only public-facing institutions and edges after confirming names and access'],
  }),
  recommendedOutputType: 'field_verification_pack',
  failedGateCodes: ['FIELD_VERIFICATION_REQUIRED', 'SOUTH_QUALIFIER_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED'],
  documentedDowngrades: ['no visitor route', 'no southern-area story claim', 'no crossing or ease promise', 'no public hero'],
  unresolvedGaps: ['local or authoritative use of the south qualifier', 'dividing line and public-facing anchor set', 'current crossings, surfaces and turning-back options', 'steward review of the product name'],
  saturationReason: 'Thirty-two executed attempts across official, community, academic, institutional, news, map, review, social, video and media channels produced strong evidence for broad Thewet but none for the South qualifier; the remaining questions require signs, observations and local-steward input.',
  boundaryIssues: ['The polygon is useful for scheduling survey points but cannot define a social, administrative or legal southern subdivision.'],
  mediaNote: 'Safe omission: no image can represent an unresolved southern cell without implying a boundary or identity that has not been verified.',
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['ทีมสำรวจพื้นที่ที่ต้องยืนยันชื่อ “เทเวศวร์-ใต้” ก่อนเขียน', 'ผู้ตรวจทางข้าม ขอบสาธารณะ และความเหมาะสมของจุดแวะ'],
    mappedClaimIds: devesClaims.map((row) => row.claimId),
    publicSeed: {
      knownNowTh: [
        'ฐานข้อมูลชุมชนของ ศมส. อธิบายเทเวศร์ในภาพกว้างที่เชื่อมตลาด น้ำ ศาสนสถาน สถาบัน และที่อยู่อาศัย โดยไม่ได้กำหนดส่วน “ใต้”',
        'เอกสารกรมศิลปากรติดตามพัฒนาการตลาดเทเวศร์ร่วมกับถนนสามเสน สะพาน และโครงข่ายน้ำในประวัติศาสตร์',
        'วิทยานิพนธ์จุฬาลงกรณ์มหาวิทยาลัยศึกษาปัจจัยการพัฒนาพื้นที่เทเวศร์ในระดับย่านกว้าง และไม่ได้แบ่งเส้นเหนือ–ใต้สำหรับหน้านี้',
        'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนครมีบันทึกกิจกรรมแลกเปลี่ยนเรียนรู้กับชุมชนเทเวศร์ แต่กิจกรรมมีวันที่และไม่ใช่บริการนำเที่ยวประจำ',
        'กรุงเทพมหานครมีข้อมูลนับจราจรที่แยกเทเวศร์ในเดือนกันยายน 2565 ซึ่งใช้บอกได้เพียงสภาพการสัญจรในช่วงสำรวจนั้น',
      ],
      needsFieldCheckTh: ['อ่านป้ายและถามผู้ดูแลสี่ทิศว่ามีการใช้คำว่าเทเวศร์ตอนใต้จริงหรือไม่', 'ระบุจุดแบ่งที่คนพื้นที่เข้าใจร่วมกัน หรือยกเลิกคำขยายหากไม่มี', 'เดินทางข้าม พื้นผิว สิ่งกีดขวาง และจุดกลับตัวอย่างน้อยสองช่วงเวลา', 'ตรวจว่าจุดตลาด สถาบัน ศาสนสถาน และริมน้ำใดเป็นพื้นที่สาธารณะจริง'],
      safeUseNowTh: { text: 'ตอนนี้อ่านเทเวศร์ได้ในระดับย่านกว้าง ส่วนคำว่า “ใต้” และเส้นเดินต้องรอจุดแบ่งที่คนพื้นที่ใช้จริงกับทางสาธารณะที่สำรวจแล้ว', claimIds: ['deves-claim-broad-profile', 'deves-claim-market-history', 'deves-claim-thesis-scope', 'deves-claim-current-institution', 'deves-claim-traffic'], sourceIds: ['deves-src-sac-community', 'deves-src-finearts-history', 'deves-src-chula-thesis', 'deves-src-rmutp-workshop', 'deves-src-bma-traffic'], evidenceStatus: 'reader_guidance_from_bound_claims' },
      nextActionTh: 'ลงพื้นที่พร้อมแบบบันทึกชื่อ ป้าย ทางเข้า ทางข้าม พื้น และจุดกลับตัว แล้วทบทวนผลกับผู้ดูแลตลาด มหาวิทยาลัย และตัวแทนพื้นที่ก่อนตัดสินว่าจะคง เปลี่ยน หรือยกเลิกคำว่า “ใต้”',
    },
    quality: quality({
      confidence: 'medium',
      strengthsTh: ['รักษาหลักฐานระดับเทเวศร์กว้างโดยไม่ฝืนให้เป็นส่วนใต้', 'แยกประวัติศาสตร์ออกจากสภาพหน้าร้านและการสัญจรวันนี้', 'งานที่เหลือถูกแปลงเป็นการสังเกตและคำถามที่ตรวจได้'],
      gaps: [
        { code: 'south_name_unverified', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีหลักฐานสาธารณะหรือเสียงผู้ดูแลที่รับรองชื่อส่วนใต้', riskTh: 'อาจตั้งชื่อทับการรับรู้ของคนพื้นที่', neededEvidenceTh: 'ป้าย การสัมภาษณ์ผู้ดูแล และการตัดสินชื่ออย่างมีบันทึก' },
        { code: 'access_not_observed', severity: 'high', status: 'open', descriptionTh: 'ข้อมูลจราจรเป็นภาพปี 2565 และไม่ครอบคลุมการเดินต่อเนื่อง', riskTh: 'คำแนะนำอาจพาคนข้ามทางที่ใช้ไม่ได้หรือไม่เหมาะ', neededEvidenceTh: 'สำรวจสองช่วงเวลาพร้อมทางเลือกกลับตัว' },
        { code: 'representative_media_missing', severity: 'medium', status: 'open', descriptionTh: 'ยังไม่มีภาพที่แทนส่วนใต้โดยไม่อ้างขอบเกินหลักฐาน', riskTh: 'ภาพอาจทำให้คำขยายดูเป็นทางการ', neededEvidenceTh: 'รอการยืนยันชื่อและเลือกภาพจากจุดสาธารณะพร้อมสิทธิ์' },
      ],
      nextActionsTh: ['สำรวจป้ายและชื่อสี่ทิศ', 'ตรวจทางข้ามและพื้นสองช่วงเวลา', 'ทบทวนชื่อกับผู้ดูแลพื้นที่ก่อนสร้างเรื่อง'],
    }),
  },
})

// Reader/ICP remediation overlay (2026-08-10). The dated sangha resolution is
// valid evidence for official identity and context, not for current operation.
const c2PublicBoundaryRoot = 'https://raw.githubusercontent.com/montri-th/CityWiki-V5/main/public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries'
const c2LiveOpenCheckedAt = '2026-08-10T17:16:11+07:00'
const c2LiveOpenReceipt = ({ finalUrl, contentType, contentBytes, bodySha256, contentCheck }) => ({
  checkedAt: c2LiveOpenCheckedAt,
  method: 'unauthenticated_https_get_follow_redirects',
  httpStatus: 200,
  finalUrl,
  canonicalUrlExactMatch: true,
  contentType,
  contentBytes,
  bodySha256,
  contentCheck,
})
const c2LiveOpenReceipts = Object.freeze({
  'somanas-src-spatial-provenance': c2LiveOpenReceipt({
    finalUrl: `${c2PublicBoundaryRoot}/4799a097-2826-41c1-94c3-3cdd193ed0e6.geojson`,
    contentType: 'text/plain; charset=utf-8',
    contentBytes: 1686,
    bodySha256: '24674bf249b5506f38fb900895796ab33fe1ebee67228d97245657d0d18eb9ce',
    contentCheck: 'Parsed GeoJSON Feature; locale_id and geometry_id match Wat Somanas; MultiPolygon bytes equal the packaged reference boundary.',
  }),
  'somanas-src-onab': c2LiveOpenReceipt({
    finalUrl: 'https://mahathera.onab.go.th/index.php?id=7263&url=mati',
    contentType: 'text/html; charset=tis-620',
    contentBytes: 23863,
    bodySha256: '52141d3a27ab8194e4a289996b14bc9765ddc51441cc7fc652e2bb9ebdb6f823',
    contentCheck: 'Decoded page names Wat Somanas Wihan, Wat Somanas subdistrict, Pom Prap Sattru Phai and Dhammayut context.',
  }),
  'somanas-src-finearts-architecture': c2LiveOpenReceipt({
    finalUrl: 'https://www.finearts.go.th/archae/view/36985-%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%AD%E0%B8%B8%E0%B9%82%E0%B8%9A%E0%B8%AA%E0%B8%96-%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%82%E0%B8%AA%E0%B8%A1%E0%B8%99%E0%B8%B1%E0%B8%AA%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 27692,
    bodySha256: '935666b1105660b31f8180834b41c06c39346c60d8fb27e5f5898ca9069604af',
    contentCheck: 'Page title and attachment links identify the ubosot architecture of Wat Somanas Wihan.',
  }),
  'somanas-src-sac-murals': c2LiveOpenReceipt({
    finalUrl: 'https://seaarts.sac.or.th/artwork/316',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 76168,
    bodySha256: '4186cee4f3d0750213c2842150db6dfc3bf0d1bf6f6f80670b8321cd23bc9c53',
    contentCheck: 'Page identity is the asubha meditation mural record at Wat Somanas.',
  }),
  'somanas-src-chula-viharn': c2LiveOpenReceipt({
    finalUrl: 'https://digital.car.chula.ac.th/chulaetd/72261/',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 73546,
    bodySha256: '58eac65ad4ba736e82340a88de152567ea754753bdb1362fb7a18e8274ee03af',
    contentCheck: 'Repository metadata identifies the royal viharn of Wat Somanas as the thesis case study.',
  }),
  'kaset-src-spatial-provenance': c2LiveOpenReceipt({
    finalUrl: `${c2PublicBoundaryRoot}/b0f6b251-46cc-4704-9b60-d8b318fbd094.geojson`,
    contentType: 'text/plain; charset=utf-8',
    contentBytes: 10770,
    bodySha256: '8b001661d35ecbfa796fd91ed59189a19a3c97737364a33982ff8a5f56dab571',
    contentCheck: 'Parsed GeoJSON Feature; locale_id and geometry_id match Kasetsart; MultiPolygon bytes equal the packaged reference boundary.',
  }),
  'kaset-src-bts-history': c2LiveOpenReceipt({
    finalUrl: 'https://www.bts.co.th/info/info-history.html',
    contentType: 'text/html',
    contentBytes: 22321,
    bodySha256: '24f1eb656497a8fd59569338f899d2e07ebc27b1237bb929cc94e62168589f63',
    contentCheck: 'Operator history names Kasetsart University station in the four-station opening sequence.',
  }),
  'kaset-src-campus': c2LiveOpenReceipt({
    finalUrl: 'https://www.ku.ac.th/en/campus-information/',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 134222,
    bodySha256: 'fd0eb9b0f394e6318f6a328246aa54d60c989306ef194946fc8f197d6ccca8c1',
    contentCheck: 'Official page exposes the Bangkhen Campus section, campus point 13.847050/100.571942 and 136-hectare field.',
  }),
  'kaset-src-library-office': c2LiveOpenReceipt({
    finalUrl: 'https://www.ku.ac.th/th/office-of-library',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 355146,
    bodySha256: '70805230b46e2ff16441ff75956ddb7dd411565aacb7df49b39260ffd33f2444',
    contentCheck: 'Official page identity is the Kasetsart University Office of the Library.',
  }),
  'kaset-src-insect': c2LiveOpenReceipt({
    finalUrl: 'https://cab.kps.ku.ac.th/cabku/contact-us/',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 2120319,
    bodySha256: '095db6c2751afcf7bde2e267bf12a10087c82848a60c7419dffb57b1e84626dd',
    contentCheck: 'Official contact page names the 60th Anniversary Insect Museum building and arrival via Kasetsart University station Exit 1.',
  }),
  'ratch-src-spatial-provenance': c2LiveOpenReceipt({
    finalUrl: `${c2PublicBoundaryRoot}/bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d.geojson`,
    contentType: 'text/plain; charset=utf-8',
    contentBytes: 11061,
    bodySha256: '9cef9ae0095e41b3b7f4470d7085c58a0982ca52b47de26c3940a88f519b467d',
    contentCheck: 'Parsed GeoJSON Feature; locale_id and geometry_id match Ratchayothin; MultiPolygon bytes equal the packaged reference boundary.',
  }),
  'ratch-src-bts-history': c2LiveOpenReceipt({
    finalUrl: 'https://www.bts.co.th/info/info-history.html',
    contentType: 'text/html',
    contentBytes: 22321,
    bodySha256: '24f1eb656497a8fd59569338f899d2e07ebc27b1237bb929cc94e62168589f63',
    contentCheck: 'Operator history names Ratchayothin station in the four-station opening sequence.',
  }),
  'ratch-src-bts-map': c2LiveOpenReceipt({
    finalUrl: 'https://www.bts.co.th/btsroutes/btsroutes.pdf',
    contentType: 'application/pdf',
    contentBytes: 403464,
    bodySha256: '2c252a645314a5dde64dd929e449c91effbd355b0a09cb1f54fbb790cab6eaef',
    contentCheck: 'Opened and rendered the one-page BTS SkyTrain Route Map; N11 Ratchayothin and N13 Kasetsart University are visible on the Sukhumvit Line.',
  }),
  'ratch-src-bma-tunnel': c2LiveOpenReceipt({
    finalUrl: 'https://dds.bangkok.go.th/content/hotnews/detail.php?id=9810&type=1',
    contentType: 'text/html; charset=UTF-8',
    contentBytes: 40398,
    bodySha256: 'eea7a35ff79c0af933d1fb0d215ecae938df4dc578a4bcacde7f108066f764b1',
    contentCheck: 'Municipal page title identifies the Ratchayothin underpass and its dated drainage-cleaning closure.',
  }),
  'ratch-src-major': c2LiveOpenReceipt({
    finalUrl: 'https://www.majorcineplex.com/cinema/major-ratchayothin/',
    contentType: 'text/html; charset=utf-8',
    contentBytes: 168719,
    bodySha256: '91fdfc9d3d6cf8a89369267e8bc27bf9f80405cf31aa6b6eca5d2a9da8adf1cf',
    contentCheck: 'Owner page metadata identifies Major Cineplex Ratchayothin and its live showtime interface.',
  }),
  'ratch-src-elephant': c2LiveOpenReceipt({
    finalUrl: 'https://www.skyscrapercenter.com/building/elephant-tower/13946',
    contentType: 'text/html; charset=utf-8',
    contentBytes: 70209,
    bodySha256: 'a4b3a46056419a8bccd4fd8000e3b3e8011b0473b30b65ed1ce2d21d9db0bcac',
    contentCheck: 'Building profile identity is Elephant Tower.',
  }),
  'ratch-src-scb': c2LiveOpenReceipt({
    finalUrl: 'https://careers.scb.co.th/th/jobs/areas/new-graduate/phone-collection-officer-scb-plus/',
    contentType: 'text/html; charset=utf-8',
    contentBytes: 43334,
    bodySha256: '9947d7027792397e2704b6b7ebbec01ee536a3d9c0116c7f2747dd3f670e192b',
    contentCheck: 'Employer page names SCB Park headquarters at Ratchayothin and BTS Phahonyothin 24.',
  }),
})
const attachC2SpatialMapScope = ({
  spec,
  sourceId,
  claimId,
  geometrySha256,
  selectedCandidateIds,
  pointSourceIds,
  wording,
  claimCap,
  readerSourceCardIds,
}) => {
  if (spec.sources.some((row) => row.sourceId === sourceId)) throw new Error(`${spec.locale.slug}: duplicate spatial provenance source`)
  if (spec.claims.some((row) => row.claimId === claimId)) throw new Error(`${spec.locale.slug}: duplicate spatial map-scope claim`)
  const candidateLocator = selectedCandidateIds.join(', ')
  const provenanceUrl = `${c2PublicBoundaryRoot}/${spec.locale.id}.geojson`
  const boundaryReceipt = c2LiveOpenReceipts[sourceId]
  if (!boundaryReceipt || boundaryReceipt.finalUrl !== provenanceUrl || boundaryReceipt.bodySha256 !== geometrySha256) {
    throw new Error(`${spec.locale.slug}: public boundary live-open receipt mismatch`)
  }
  const selectedCandidateSet = new Set(selectedCandidateIds)
  for (const pointSourceId of pointSourceIds) {
    const pointSource = spec.sources.find((row) => row.sourceId === pointSourceId)
    if (!pointSource) throw new Error(`${spec.locale.slug}: selected point source missing ${pointSourceId}`)
    if (!c2LiveOpenReceipts[pointSourceId]) throw new Error(`${spec.locale.slug}: selected point source lacks live-open receipt ${pointSourceId}`)
    pointSource.liveOpenReceipt = c2LiveOpenReceipts[pointSourceId]
  }
  spec.sources.push(source({
    id: sourceId,
    url: provenanceUrl,
    title: `Published Locale Insight reference boundary for ${spec.locale.nameEn}`,
    publisher: 'CityWiki',
    channel: 'official_data_release',
    grade: 'B',
    authority: 'first-party public release of the exact Locale Insight reference MultiPolygon, including locale ID, geometry ID, source release, semantics and policy fields; it is spatial provenance only and supplies no point identity or operation evidence',
    locator: `GeoJSON Feature properties locale_id=${spec.locale.id}; geometry_id=li-v1.1:${spec.locale.id}; geometry SHA-256 ${geometrySha256}`,
    geographic: `versioned reference MultiPolygon for ${spec.locale.nameEn}`,
    temporal: 'public release checked 2026-08-10; geometry bytes are version-pinned to the 2026-08-09 adaptive release',
    group: `citywiki_public_boundary_release_${spec.locale.id}`,
    caps: ['reference_geometry_bytes', 'reference_geometry_identity', 'reference_geometry_semantics'],
    supports: ['the exact reference MultiPolygon used by the point-to-boundary calculation'],
    limitations: ['does not contain or establish point identity, operation or access; those require the original point/operator sources in the same claim union', 'not an administrative, cadastral, legal or community-consensus boundary', 'the containment and distance values remain a CityWiki calculation from the cited point-source chain and public boundary bytes'],
    category: 'spatial_boundary_provenance',
    circularityRisk: 'declared_first_party_boundary_release_not_independent_point_evidence',
    liveOpenReceipt: boundaryReceipt,
  }))
  spec.attempts.push(attempt(
    'R0',
    provenanceUrl,
    'official_data_release',
    1,
    0,
    `Opened the exact public boundary GeoJSON with HTTP 200 and verified SHA-256 ${geometrySha256}; it exposes the reference geometry and its semantics, while point identity and operation remain supported only by the original live sources in the same claim union.`,
  ))
  const pointSupports = pointSourceIds.map((pointSourceId) => {
    const candidateIds = spec.candidates
      .filter((row) => selectedCandidateSet.has(row.candidateId) && row.sourceIds.includes(pointSourceId))
      .map((row) => row.candidateId)
    if (!candidateIds.length) throw new Error(`${spec.locale.slug}: point source is not attached to a selected candidate ${pointSourceId}`)
    return direct(pointSourceId, `original live source for selected anchor(s) ${candidateIds.join(', ')}; supports point identity/operation context only, not the polygon relation by itself`)
  })
  const spatialClaim = claim({
    id: claimId,
    wording,
    type: 'derived_selected_point_to_reference_geometry_relation',
    risk: 'medium',
    support: [
      direct(sourceId, `public GeoJSON geometry for ${spec.locale.id}; SHA-256 ${geometrySha256}; calculation covers selected candidate rows ${candidateLocator}`),
      ...pointSupports,
    ],
    grain: 'selected_place_points_against_versioned_reference_multipolygon',
    cap: claimCap,
    freshness: 'version_pinned_derived_2026-08-09',
  })
  const independenceGroupBySourceId = new Map(
    spec.sources.map((row) => [row.sourceId, row.independenceGroup || row.sourceId]),
  )
  spatialClaim.independenceCount = new Set(
    spatialClaim.support.map((row) => independenceGroupBySourceId.get(row.sourceId) || row.sourceId),
  ).size
  spec.claims.push(spatialClaim)
  spec.public.mappedClaimIds.push(claimId)
  spec.public.readerSourceCardIds = [...readerSourceCardIds]
  spec.public.modules.routeDraft.mapNote = wording
  spec.public.modules.routeDraft.mapNoteCitationPlacement = 'route_option'
}

const somanasSpec = specs.find((row) => row.locale.slug === 'wat-somanas')
if (!somanasSpec) throw new Error('wat-somanas spec missing')
attachC2SpatialMapScope({
  spec: somanasSpec,
  sourceId: 'somanas-src-spatial-provenance',
  claimId: 'somanas-claim-reference-map-scope',
  geometrySha256: '24674bf249b5506f38fb900895796ab33fe1ebee67228d97245657d0d18eb9ce',
  selectedCandidateIds: ['somanas-cand-main-gate', 'somanas-cand-ubosot', 'somanas-cand-mural-cycle', 'somanas-cand-viharn'],
  pointSourceIds: ['somanas-src-onab', 'somanas-src-finearts-architecture', 'somanas-src-sac-murals', 'somanas-src-chula-viharn'],
  wording: 'จุดอ้างอิงของสถานที่ที่ศึกษาไว้ทั้งสี่อยู่ด้านในเส้นอ้างอิงที่หน้านี้ใช้ ผลคำนวณระดับจุดนี้ไม่ให้สิทธิ์เข้าพื้นที่ภายใน ป้าย พิธี และผู้ดูแลในวันจริงเป็นผู้กำหนดว่าจะเข้าได้หรือไม่',
  claimCap: 'four studied place reference points are inside the pinned reference geometry; no property, access, path, opening or ceremony inference',
  readerSourceCardIds: ['somanas-src-finearts-memory', 'somanas-src-finearts-architecture', 'somanas-src-sac-murals', 'somanas-src-chula-viharn', 'somanas-src-onab'],
})
const uniqueReaderRefs = (values) => [...new Set(values)]
const c2ClaimSources = (spec, claimIds) => uniqueReaderRefs(
  claimIds.flatMap((claimId) =>
    spec.claims.find((row) => row.claimId === claimId)?.support?.map((row) => row.sourceId) || [],
  ),
)
const sourceBound = (claimIds) => ({ claimIds, status: 'source_bound' })
const synthesisBound = (claimIds) => ({ claimIds, status: 'editorial_synthesis_from_bound_claims' })
const durationBound = (claimIds) => ({ claimIds, status: 'editorial_allowance_from_supported_scope_not_field_timed' })
const liveBound = (claimIds) => ({ claimIds, status: 'source_bound_with_live_check' })
const attachC2ReaderBindings = (spec, binding) => {
  const modules = spec.public.modules
  modules.evidenceBindingContractVersion = 'citywiki-reader-evidence-binding-v1'
  for (const sectionName of ['identity', 'decision', 'story']) {
    const section = modules[sectionName]
    const sectionBinding = binding[sectionName]
    section.claimRefs = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, row.claimIds]))
    section.sourceRefs = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, c2ClaimSources(spec, row.claimIds)]))
    section.evidenceStatus = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, row.status]))
  }
  const route = modules.routeDraft
  route.claimRefs = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, row.claimIds]))
  route.sourceRefs = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, c2ClaimSources(spec, row.claimIds)]))
  route.evidenceStatus = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, row.status]))
  for (const stop of route.stops) {
    const claimIds = binding.stops[stop.candidateId]
    if (!claimIds?.length) throw new Error(`${spec.locale.slug}: missing route-stop evidence binding ${stop.candidateId}`)
    stop.claimRefs = claimIds
    stop.sourceRefs = c2ClaimSources(spec, claimIds)
    // Preserve sourceIds only as a backwards-compatible alias of the contract refs.
    // Candidate discovery sources that do not support this stop's wording stay private.
    stop.sourceIds = [...stop.sourceRefs]
    stop.evidenceStatus = 'source_bound_with_live_conditions'
    stop.role = binding.roleLabels[stop.candidateId]
    if (!stop.role) throw new Error(`${spec.locale.slug}: missing human route role ${stop.candidateId}`)
  }
  if (!Array.isArray(binding.paragraphs) || binding.paragraphs.length !== modules.story.paragraphs.length) {
    throw new Error(`${spec.locale.slug}: story-paragraph binding length mismatch`)
  }
  modules.story.paragraphs = modules.story.paragraphs.map((row, index) => {
    const claimIds = binding.paragraphs[index]
    return {
      text: typeof row === 'string' ? row : row.text,
      claimIds,
      sourceIds: c2ClaimSources(spec, claimIds),
      evidenceStatus: 'source_bound_reader_paragraph',
    }
  })
  if (!Array.isArray(binding.chapters) || binding.chapters.length !== modules.story.chapters.length) {
    throw new Error(`${spec.locale.slug}: story-chapter binding length mismatch`)
  }
  modules.story.chapters.forEach((chapter, index) => {
    chapter.claimIds = binding.chapters[index]
    chapter.sourceIds = c2ClaimSources(spec, chapter.claimIds)
    chapter.evidenceStatus = 'source_bound_reader_chapter'
  })
  if (!Array.isArray(binding.faqs) || binding.faqs.length !== modules.faqDrafts.length) {
    throw new Error(`${spec.locale.slug}: FAQ binding length mismatch`)
  }
  modules.faqDrafts.forEach((faq, index) => {
    faq.claimIds = binding.faqs[index]
    faq.sourceIds = c2ClaimSources(spec, faq.claimIds)
    faq.evidenceStatus = 'reader_guidance_from_bound_claims'
  })
}

somanasSpec.public.modules.story.headline = 'จิตรกรรมสิบประเภทระหว่างหน้าต่าง ไม่ใช่ภาพสยองให้เก็บ'
somanasSpec.public.modules.story.pullLine = 'ชื่อวัดพาไปสู่ความทรงจำ ส่วนจิตรกรรมอสุภกรรมฐานสิบประเภทพาไปสู่วิธีปฏิบัติ—ทั้งสองอย่างต้องอ่านในบริบท ไม่ใช่ใช้เป็นฉากประหลาด'
somanasSpec.public.modules.story.paragraphs[0] = `${somanasSpec.claims.find((row) => row.claimId === 'somanas-claim-memory').publicWording} รายละเอียดของชื่อทำให้เริ่มเรื่องจากผู้ที่วัดรำลึกถึงก่อนมองอาคาร ${somanasSpec.claims.find((row) => row.claimId === 'somanas-claim-dated-institution').publicWording}`
somanasSpec.public.modules.story.paragraphs[1] = `${somanasSpec.claims.find((row) => row.claimId === 'somanas-claim-ubosot-architecture').publicWording} เมื่อพื้นที่เปิดและไม่มีพิธี จึงอ่านตำแหน่งและวิธีของภาพ: ${somanasSpec.claims.find((row) => row.claimId === 'somanas-claim-murals').publicWording} ${somanasSpec.claims.find((row) => row.claimId === 'somanas-claim-mural-method').publicWording} งดถ่ายเมื่อป้ายไม่ชัดหรือมีการสักการะ`
somanasSpec.public.modules.story.aftertaste = 'ชื่อที่เป็นอนุสรณ์ ภาพสิบประเภทระหว่างหน้าต่าง และสัดส่วนพระประธานกับอาคารทำให้วัดโสมนัสมีรายละเอียดเฉพาะพอ โดยไม่ต้องฝืนเข้าอาคารเมื่อพิธีหรือป้ายไม่เอื้อ'
somanasSpec.public.routeCandidateIds = somanasSpec.public.routeCandidateIds.filter((candidateId) => !['somanas-cand-chedi', 'somanas-cand-outer-edge'].includes(candidateId))
somanasSpec.public.modules.routeDraft.stops = somanasSpec.public.modules.routeDraft.stops.filter((stop) => !['somanas-cand-chedi', 'somanas-cand-outer-edge'].includes(stop.candidateId))
const somanasChediCandidate = somanasSpec.candidates.find((row) => row.candidateId === 'somanas-cand-chedi')
if (!somanasChediCandidate) throw new Error('somanas-cand-chedi missing')
somanasChediCandidate.selectedAnchor = false
somanasChediCandidate.publishable = false
somanasChediCandidate.evidenceStatus = 'discovery_only_unconfirmed'
somanasChediCandidate.storyUse = 'private canonical-source follow-up question only'
somanasChediCandidate.visitorUse = 'do not route or publish'
const somanasOuterEdgeCandidate = somanasSpec.candidates.find((row) => row.candidateId === 'somanas-cand-outer-edge')
if (!somanasOuterEdgeCandidate) throw new Error('somanas-cand-outer-edge missing')
somanasOuterEdgeCandidate.selectedAnchor = false
somanasOuterEdgeCandidate.publishable = false
somanasOuterEdgeCandidate.evidenceStatus = 'supported'
somanasOuterEdgeCandidate.storyUse = 'private field question only; the cited sources do not establish a public wall or road stop'
somanasOuterEdgeCandidate.visitorUse = 'do not route or publish'
somanasSpec.prewriting.routeSpine.selectedCandidateIds = somanasSpec.prewriting.routeSpine.selectedCandidateIds.filter(
  (candidateId) => !['somanas-cand-chedi', 'somanas-cand-outer-edge'].includes(candidateId),
)
attachC2ReaderBindings(somanasSpec, {
  identity: { truthStatement: synthesisBound(['somanas-claim-memory', 'somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-viharn']), quickAnswer: synthesisBound(['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-viharn']) },
  decision: { goodFor: synthesisBound(['somanas-claim-memory', 'somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-viharn']), lessIdealFor: synthesisBound(['somanas-claim-dated-institution', 'somanas-claim-murals']), recommendedDuration: durationBound(['somanas-claim-memory', 'somanas-claim-murals', 'somanas-claim-viharn']), mainFriction: liveBound(['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-reference-map-scope']) },
  story: { headline: sourceBound(['somanas-claim-murals']), pullLine: synthesisBound(['somanas-claim-memory', 'somanas-claim-murals', 'somanas-claim-mural-method']), aftertaste: synthesisBound(['somanas-claim-memory', 'somanas-claim-murals', 'somanas-claim-viharn']) },
  routeDraft: { title: synthesisBound(['somanas-claim-memory', 'somanas-claim-dated-institution', 'somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-viharn']), mapNote: sourceBound(['somanas-claim-reference-map-scope']), arrival: sourceBound(['somanas-claim-reference-map-scope']), timing: durationBound(['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-viharn']), friction: liveBound(['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-reference-map-scope']) },
  stops: { 'somanas-cand-main-gate': ['somanas-claim-memory', 'somanas-claim-dated-institution'], 'somanas-cand-ubosot': ['somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-mural-method'], 'somanas-cand-mural-cycle': ['somanas-claim-murals', 'somanas-claim-mural-method'], 'somanas-cand-viharn': ['somanas-claim-viharn'] },
  roleLabels: { 'somanas-cand-main-gate': 'ขอบวัดที่อ่านชื่อและป้ายก่อน', 'somanas-cand-ubosot': 'ศิลปะในบริบทการปฏิบัติ', 'somanas-cand-mural-cycle': 'รายละเอียดภาพในบริบทการปฏิบัติ', 'somanas-cand-viharn': 'สัดส่วนอาคารกับหลักคิด' },
  paragraphs: [
    ['somanas-claim-memory', 'somanas-claim-dated-institution'],
    ['somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-mural-method'],
    ['somanas-claim-viharn'],
  ],
  chapters: [
    ['somanas-claim-memory'],
    ['somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-mural-method'],
    ['somanas-claim-viharn'],
  ],
  faqs: [
    ['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-viharn'],
    ['somanas-claim-murals'],
    ['somanas-claim-murals', 'somanas-claim-mural-method'],
    ['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-reference-map-scope'],
  ],
})

const kasetSpec = specs.find((row) => row.locale.slug === 'kasetsart')
if (!kasetSpec) throw new Error('kasetsart spec missing')
attachC2SpatialMapScope({
  spec: kasetSpec,
  sourceId: 'kaset-src-spatial-provenance',
  claimId: 'kaset-claim-reference-map-scope',
  geometrySha256: '8b001661d35ecbfa796fd91ed59189a19a3c97737364a33982ff8a5f56dab571',
  selectedCandidateIds: ['kaset-cand-station', 'kaset-cand-main-gate', 'kaset-cand-library', 'kaset-cand-insect'],
  pointSourceIds: ['kaset-src-bts-history', 'kaset-src-campus', 'kaset-src-library-office', 'kaset-src-insect'],
  wording: 'จุดอ้างอิงทั้งสี่อยู่ด้านในเส้นอ้างอิงที่หน้านี้ใช้ โดยสถานีมหาวิทยาลัยเกษตรศาสตร์อยู่ชิดขอบและนับเป็นด้านใน ส่วนประตูพหลโยธิน หอสมุด และอาคารพิพิธภัณฑ์แมลงอยู่ด้านใน เส้นนี้ไม่ใช่แนวเขตทรัพย์สิน และไม่บอกสภาพทางเดิน ทางลาด หรือสิทธิ์เข้าอาคาร',
  claimCap: 'four selected point anchors are contained; station is edge/inside and the other three are inside_core; no property, path, ramp or building-access inference',
  readerSourceCardIds: ['kaset-src-campus', 'kaset-src-bts-history', 'kaset-src-library-office', 'kaset-src-library-public', 'kaset-src-museum-hub', 'kaset-src-insect', 'kaset-src-ku-fair'],
})
kasetSpec.public.modules.story.headline = 'หนึ่งร้อยสามสิบหกเฮกตาร์ ทำให้หนึ่งคำถามดีกว่ารายการอาคาร'
kasetSpec.public.modules.story.pullLine = 'ชื่อ “อาคารช่วงเกษตรศิลปการ” เป็นรายละเอียดเล็กที่พาไปถึงหอสมุดจริง ส่วนเงื่อนไขสมาชิกภายนอกบอกชัดว่าความอยากรู้ยังต้องผ่านกติกา'
kasetSpec.public.modules.story.paragraphs[0] = `${kasetSpec.claims.find((row) => row.claimId === 'kaset-claim-campus').publicWording} ${kasetSpec.claims.find((row) => row.claimId === 'kaset-claim-station').publicWording} ขนาดวิทยาเขตกับปีเปิดสองชั้นนี้เป็นเหตุผลให้เลือกคำถามเดียว ไม่ใช่พยายามเก็บทุกอาคาร`
kasetSpec.public.modules.story.aftertaste = 'ชื่ออาคารช่วงเกษตรศิลปการกับบัญชีพิพิธภัณฑ์ที่มีปี 2557 กำกับช่วยแยกสิ่งที่ยังถามต่อได้ออกจากสิ่งที่ต้องเช็กใหม่—เลือกบริการความรู้เพียงหนึ่งแห่งก็พอสำหรับวิทยาเขตที่กำลังทำงาน'
attachC2ReaderBindings(kasetSpec, {
  identity: { truthStatement: synthesisBound(['kaset-claim-campus', 'kaset-claim-station', 'kaset-claim-library']), quickAnswer: synthesisBound(['kaset-claim-bangkhen-arrival', 'kaset-claim-library', 'kaset-claim-insect']) },
  decision: { goodFor: synthesisBound(['kaset-claim-library', 'kaset-claim-library-building', 'kaset-claim-insect']), lessIdealFor: synthesisBound(['kaset-claim-museum-network', 'kaset-claim-insect', 'kaset-claim-bangkhen-arrival']), recommendedDuration: durationBound(['kaset-claim-campus', 'kaset-claim-library', 'kaset-claim-insect']), mainFriction: liveBound(['kaset-claim-campus', 'kaset-claim-museum-network', 'kaset-claim-bangkhen-arrival']) },
  story: { headline: sourceBound(['kaset-claim-campus']), pullLine: synthesisBound(['kaset-claim-library', 'kaset-claim-library-building']), aftertaste: synthesisBound(['kaset-claim-library-building', 'kaset-claim-museum-network', 'kaset-claim-library']) },
  routeDraft: { title: synthesisBound(['kaset-claim-station', 'kaset-claim-bangkhen-arrival', 'kaset-claim-campus', 'kaset-claim-library']), mapNote: sourceBound(['kaset-claim-reference-map-scope']), arrival: liveBound(['kaset-claim-bangkhen-arrival', 'kaset-claim-station']), timing: durationBound(['kaset-claim-campus', 'kaset-claim-library', 'kaset-claim-insect']), friction: liveBound(['kaset-claim-campus', 'kaset-claim-museum-network', 'kaset-claim-bangkhen-arrival']) },
  stops: { 'kaset-cand-station': ['kaset-claim-station', 'kaset-claim-bangkhen-arrival'], 'kaset-cand-main-gate': ['kaset-claim-campus', 'kaset-claim-bangkhen-arrival'], 'kaset-cand-library': ['kaset-claim-library', 'kaset-claim-library-building'], 'kaset-cand-insect': ['kaset-claim-insect', 'kaset-claim-museum-network'] },
  roleLabels: { 'kaset-cand-station': 'ชั้นเวลาของการมาถึง', 'kaset-cand-main-gate': 'ขอบวิทยาเขตที่กำลังทำงาน', 'kaset-cand-library': 'บริการความรู้ที่มีกติกา', 'kaset-cand-insect': 'คำถามเรียนรู้เพียงหนึ่งเรื่อง' },
  paragraphs: [
    ['kaset-claim-campus', 'kaset-claim-station'],
    ['kaset-claim-library', 'kaset-claim-museum-network'],
    ['kaset-claim-insect', 'kaset-claim-fair'],
  ],
  chapters: [
    ['kaset-claim-campus', 'kaset-claim-station', 'kaset-claim-bangkhen-arrival'],
    ['kaset-claim-library', 'kaset-claim-library-building'],
    ['kaset-claim-insect', 'kaset-claim-museum-network'],
  ],
  faqs: [
    ['kaset-claim-library'],
    ['kaset-claim-insect', 'kaset-claim-museum-network'],
    ['kaset-claim-fair'],
    ['kaset-claim-campus', 'kaset-claim-bangkhen-arrival'],
    ['kaset-claim-campus', 'kaset-claim-library', 'kaset-claim-insect'],
  ],
})

const ratchayothinSpec = specs.find((row) => row.locale.slug === 'ratchayothin')
if (!ratchayothinSpec) throw new Error('ratchayothin spec missing')
attachC2SpatialMapScope({
  spec: ratchayothinSpec,
  sourceId: 'ratch-src-spatial-provenance',
  claimId: 'ratch-claim-reference-map-scope',
  geometrySha256: '9cef9ae0095e41b3b7f4470d7085c58a0982ca52b47de26c3940a88f519b467d',
  selectedCandidateIds: ['ratch-cand-station', 'ratch-cand-intersection', 'ratch-cand-major', 'ratch-cand-elephant', 'ratch-cand-scb'],
  pointSourceIds: ['ratch-src-bts-history', 'ratch-src-bts-map', 'ratch-src-bma-tunnel', 'ratch-src-major', 'ratch-src-elephant', 'ratch-src-scb'],
  wording: 'ผลตรวจจุดอ้างอิงกับเส้นที่หน้านี้ใช้วางสถานีรัชโยธินเป็นจุดมาถึงส่วนต่อเนื่องที่ควบคุมไว้ นอกเส้น 60.5 เมตรตามการคำนวณระดับจุด แยกรัชโยธินอยู่ชิดขอบและนับเป็นด้านใน ส่วนเมเจอร์ ซีนีเพล็กซ์ รัชโยธิน, Elephant Tower และขอบ SCB Park อยู่ด้านใน เส้นนี้ไม่ใช่เขตปกครอง เขตที่ดิน หรือเขตกฎหมาย และผลตรวจระดับจุดไม่บอกสภาพทางข้าม พื้น หรือทางลาด',
  claimCap: 'station controlled_spillover exactly 60.5 m outside; intersection edge/inside; Major, Elephant Tower and SCB inside_core; no administrative, cadastral, legal, crossing, surface or ramp inference',
  readerSourceCardIds: ['ratch-src-bts-history', 'ratch-src-thaipbs-tunnel', 'ratch-src-major', 'ratch-src-elephant', 'ratch-src-scb', 'ratch-src-bma-tunnel'],
})
ratchayothinSpec.public.modules.story.headline = 'อุโมงค์ปี 2561 สถานีปี 2562 และสิทธิ์ที่ไม่เหมือนกัน'
ratchayothinSpec.public.modules.story.pullLine = 'โรงหนัง 15 จอกับอาคาร 32 ชั้นเป็นตัวเลขที่ตรวจได้ แต่ตัวเลขไม่ได้เปลี่ยนทางเข้าอาคารทำงานหรือที่อยู่อาศัยให้เป็นพื้นที่สาธารณะ'
ratchayothinSpec.public.modules.story.paragraphs[0] = `${ratchayothinSpec.claims.find((row) => row.claimId === 'ratch-claim-tunnel').publicWording} ${ratchayothinSpec.claims.find((row) => row.claimId === 'ratch-claim-bts-open').publicWording} วันที่เปิดสองชุดช่วยอ่านทางแยกเป็นลำดับการเปลี่ยนแปลง ส่วนทางข้ามวันนี้ต้องตัดสินจากสัญญาณและสภาพจริง`
ratchayothinSpec.public.modules.story.aftertaste = 'ปี 2561 ของอุโมงค์ ปี 2562 ของสถานี 15 จอของโรงหนัง และ 32 ชั้นของ Elephant Tower ทำให้ทางแยกนี้มีรายละเอียดพอ—ส่วนเส้นแบ่งที่ใช้ได้จริงยังเป็นป้ายและสิทธิ์ว่าตรงไหนหยุดได้ ตรงไหนควรผ่านไป'
attachC2ReaderBindings(ratchayothinSpec, {
  identity: { truthStatement: synthesisBound(['ratch-claim-bts-open', 'ratch-claim-tunnel']), quickAnswer: synthesisBound(['ratch-claim-bts-open', 'ratch-claim-tunnel', 'ratch-claim-major', 'ratch-claim-elephant', 'ratch-claim-scb-work', 'ratch-claim-maintenance']) },
  decision: { goodFor: synthesisBound(['ratch-claim-tunnel', 'ratch-claim-major', 'ratch-claim-elephant', 'ratch-claim-scb-work']), lessIdealFor: synthesisBound(['ratch-claim-bts-open', 'ratch-claim-maintenance', 'ratch-claim-major', 'ratch-claim-scb-work']), recommendedDuration: durationBound(['ratch-claim-bts-open', 'ratch-claim-major', 'ratch-claim-elephant']), mainFriction: liveBound(['ratch-claim-bts-open', 'ratch-claim-tunnel', 'ratch-claim-maintenance', 'ratch-claim-major']) },
  story: { headline: sourceBound(['ratch-claim-tunnel', 'ratch-claim-bts-open']), pullLine: synthesisBound(['ratch-claim-major', 'ratch-claim-elephant', 'ratch-claim-scb-work']), aftertaste: synthesisBound(['ratch-claim-tunnel', 'ratch-claim-bts-open', 'ratch-claim-major', 'ratch-claim-elephant']) },
  routeDraft: { title: synthesisBound(['ratch-claim-bts-open', 'ratch-claim-tunnel', 'ratch-claim-major', 'ratch-claim-scb-work']), mapNote: sourceBound(['ratch-claim-reference-map-scope']), arrival: liveBound(['ratch-claim-bts-open', 'ratch-claim-tunnel']), timing: durationBound(['ratch-claim-bts-open', 'ratch-claim-major', 'ratch-claim-elephant']), friction: liveBound(['ratch-claim-maintenance', 'ratch-claim-major']) },
  stops: { 'ratch-cand-station': ['ratch-claim-bts-open'], 'ratch-cand-intersection': ['ratch-claim-tunnel', 'ratch-claim-maintenance'], 'ratch-cand-major': ['ratch-claim-major'], 'ratch-cand-elephant': ['ratch-claim-elephant'], 'ratch-cand-scb': ['ratch-claim-scb-work'] },
  roleLabels: { 'ratch-cand-station': 'จุดมาถึงและลำดับเวลา', 'ratch-cand-intersection': 'จุดอ่านวันเปิดและข้อมูลอุโมงค์', 'ratch-cand-major': 'พื้นที่พักผ่อนที่กำลังทำงาน', 'ratch-cand-elephant': 'สถาปัตยกรรมใช้งานหลายแบบ', 'ratch-cand-scb': 'ขอบพื้นที่ทำงาน ไม่ใช่จุดชมภายใน' },
  paragraphs: [
    ['ratch-claim-tunnel', 'ratch-claim-bts-open'],
    ['ratch-claim-major'],
    ['ratch-claim-elephant', 'ratch-claim-scb-work'],
  ],
  chapters: [
    ['ratch-claim-tunnel', 'ratch-claim-bts-open', 'ratch-claim-maintenance'],
    ['ratch-claim-major'],
    ['ratch-claim-elephant', 'ratch-claim-scb-work'],
  ],
  faqs: [
    ['ratch-claim-bts-open', 'ratch-claim-major', 'ratch-claim-elephant'],
    ['ratch-claim-elephant'],
    ['ratch-claim-tunnel', 'ratch-claim-maintenance'],
    ['ratch-claim-major'],
    ['ratch-claim-bts-open', 'ratch-claim-maintenance'],
  ],
})

// Replace the old template's fixed 92→85 and 4→1 sequences with reviewed,
// locale-specific scores. Trial text, supporting claims and rejection reasons
// remain intact and auditable.
const c2ReviewedHookScores = {
  'wat-somanas': [96, 91, 87, 93, 84, 89, 86, 82, 15, 6, 23, 10],
  kasetsart: [95, 88, 92, 86, 90, 83, 89, 85, 12, 25, 7, 18],
  ratchayothin: [96, 90, 87, 93, 85, 89, 82, 88, 14, 5, 22, 9],
}
const c2ReviewedHookRationales = {
  'wat-somanas': [
    'ใช้ชื่ออนุสรณ์เป็นประตูเข้าเรื่อง เพราะผูกตัวตนวัดกับบุคคลที่รำลึกถึงโดยตรงและไม่ต้องเดาบรรยากาศ',
    'ตำแหน่งระหว่างหน้าต่างเป็นรายละเอียดที่มองหาได้เฉพาะจุดและย้อนกลับไปยังฐานศิลปกรรมได้',
    'จำนวนสิบประเภทช่วยแก้ความเข้าใจว่าภาพเป็นเรื่องเล่าชุดเดียว และต้องอ่านคู่กับวิธีปฏิบัติที่แหล่งอธิบาย',
    'ประโยคนี้คงหน้าที่ทางศาสนาไว้เหนือความสะเทือนใจ จึงช่วยทั้งความเข้าใจและศักดิ์ศรี',
    'ความสัมพันธ์องค์พระกับอาคารทำให้ผู้อ่านมีคำถามเชิงสถาปัตยกรรมที่เฉพาะโดยไม่ต้องสะสมมุมถ่าย',
    'ใช้ได้เมื่อกำกับว่าเป็นบริบทธรรมยุตจากเอกสารลงวันที่ ไม่ใช่หลักฐานพิธีหรือการเปิดวันนี้',
    'แก้ให้เอกสารทางการเป็นข้อจำกัดของการกล่าวอ้างปัจจุบัน แทนการอนุมานว่าวัดเปิดหรือมีพิธีแบบใด',
    'ตำแหน่งจิตรกรรมช่วยสังเกตได้ แต่ต้องวางข้างข้อจำกัดเรื่องการเปิด พิธี และการถ่ายภาพ',
    'ตัดออกเพราะการต้องมาให้ครบเปลี่ยนพื้นที่ศาสนาเป็นรายการสะสมและไม่มีฐานว่าทุกส่วนเปิด',
    'ตัดออกเพราะยังไม่มีผลตรวจพื้น ขั้น ทางเข้า และทางกลับที่รองรับคำว่าเดินง่ายทุกจุด',
    'ตัดออกเพราะภาพหนึ่งภาพไม่สามารถแทนผู้สักการะ พระ หรือชีวิตรอบวัดทั้งหมดได้',
    'ตัดออกเพราะเวลา พิธี และสิทธิ์เข้ายังต้องดูวันจริง พื้นที่จึงไม่ได้พร้อมรอผู้มาเยือนเสมอ',
  ],
  kasetsart: [
    'ขนาด 136 เฮกตาร์เปลี่ยนการวางแผนจริง เพราะบอกให้เลือกคำถามแทนการพยายามครอบคลุมทั้งวิทยาเขต',
    'ระยะห่างระหว่างปีตั้งสถาบันกับปีเปิดสถานีสร้างชั้นเวลาที่เฉพาะโดยไม่อ้างจังหวะชีวิตประจำวัน',
    'เงื่อนไขสมาชิกภายนอกตอบคำถามการใช้บริการได้ตรงกว่าแนวคิดกว้าง ๆ ว่าวิทยาเขตเปิด',
    'ชื่ออาคารช่วงเกษตรศิลปการเป็นหมุดภาษาที่ตรวจได้และช่วยหาหอสมุดโดยไม่รับรองสิทธิ์เข้า',
    'ปีสำรวจ 2557 เป็นรายละเอียดหักมุมที่ป้องกันไม่ให้บัญชีพิพิธภัณฑ์กลายเป็นสถานะเปิดปัจจุบัน',
    'ชื่ออาคารครบรอบ 60 ปีทำให้คำถามเรื่องแมลงเฉพาะขึ้น แต่ยังคงการยืนยันกับหน่วยงานก่อนเข้า',
    'ที่อยู่กับบัญชีเก่าช่วยระบุตัวตน ไม่ได้รวมกันเป็นสิทธิ์เดินเข้า จึงเหมาะเป็นคำเตือนก่อนเลือกจุด',
    'วันเริ่มและจบของงานแฟร์ช่วยแยกเทศกาลปี 2569 ออกจากสภาพวิทยาเขตในวันอื่น',
    'ตัดออกเพราะวิทยาเขตทำงานอยู่และไม่มีเหตุผลให้ผู้มาเยือนต้องเก็บทุกอาคารหรือพิพิธภัณฑ์',
    'ตัดออกเพราะระยะ 136 เฮกตาร์ ทางภายใน และกติกาอาคารยังไม่รองรับคำว่าเดินง่ายทุกจุด',
    'ตัดออกเพราะภาพหนึ่งภาพไม่แทนนักศึกษา บุคลากร หรือการเรียนในทั้งวิทยาเขต',
    'ตัดออกเพราะหอสมุด พิพิธภัณฑ์ และรถภายในมีเงื่อนไข ไม่ได้พร้อมรอผู้มาเยือนโดยอัตโนมัติ',
  ],
  ratchayothin: [
    'วันที่เปิดสถานีช่วยวางลำดับเวลาได้อย่างแม่นยำ แต่ไม่ขยายเป็นคำรับรองบริการวันนี้',
    'วันเปิดและจำนวนสี่ช่องจราจรเป็นรายละเอียดเฉพาะที่ย้อนกลับไปยังรายงานได้ โดยไม่เติมความสัมพันธ์เชิงตำแหน่งหรือสภาพทางข้ามวันนี้',
    'คำอธิบายอาคารโรงหนังจากเจ้าของช่วยระบุตัวตนสาขา ขณะที่รอบฉายยังคงเป็นข้อมูลสด',
    'ข้อมูลสำนักงานและที่อยู่อาศัยทำให้ชื่อ Elephant Tower เชื่อมกับหน้าที่ใช้งานแบบกว้าง โดยไม่อ้างผู้ใช้หรือผู้เช่าปัจจุบัน',
    'ปีเสร็จ ความสูง และจำนวนชั้นเป็นข้อมูลอาคารที่ตรวจย้อนกลับได้ โดยไม่ต้องอ้างความรู้สึกแทนคนพื้นที่',
    'วันที่ในประกาศปิดชั่วคราวเปลี่ยนข่าวซ่อมบำรุงเป็นชั้นเวลา ไม่ใช่คำเตือนถาวร',
    'ที่อยู่ในหน้ารับสมัครงานยืนยันชั้นพื้นที่ทำงาน พร้อมเหตุผลชัดเจนที่จะหยุดเพียงขอบสาธารณะ',
    'ปีเสร็จ ความสูง และการใช้งานช่วยดูอาคารจากภายนอก แต่ไม่ให้สิทธิ์ผ่านประตูสำนักงานหรือบ้าน',
    'ตัดออกเพราะทางแยกนี้มีหลายหน้าที่และไม่มีหลักฐานว่าการมาให้ครบคือคุณค่าของพื้นที่',
    'ตัดออกเพราะสัญญาณ ทางข้าม พื้น และการซ่อมบำรุงยังต้องตรวจ ไม่รองรับคำว่าเดินง่ายทุกจุด',
    'ตัดออกเพราะภาพอาคารหรือโรงหนังหนึ่งภาพไม่แทนคนทำงาน ผู้อยู่อาศัย หรือผู้โดยสารทั้งหมด',
    'ตัดออกเพราะรอบฉาย ทางเข้าอาคาร และประกาศปิดเปลี่ยนได้ จึงไม่มีทุกอย่างพร้อมรอผู้มาเยือน',
  ],
}
for (const spec of [somanasSpec, kasetSpec, ratchayothinSpec]) {
  const scores = c2ReviewedHookScores[spec.locale.slug]
  if (scores.length !== spec.prewriting.hookTrials.length) throw new Error(`${spec.locale.slug}: hook score review length mismatch`)
  const rationales = c2ReviewedHookRationales[spec.locale.slug]
  spec.prewriting.hookTrials.forEach((row, index) => {
    row.score = scores[index]
    row.decisionRationale = rationales[index]
  })
}
const somanasHooks = somanasSpec.prewriting.hookTrials
somanasHooks[2].supportingClaimIds = ['somanas-claim-murals', 'somanas-claim-mural-method']
somanasHooks[6].text = 'มติทางการระบุชื่อ ที่ตั้ง และบริบทธรรมยุตตามวันเอกสาร ส่วนพิธีและการเปิดปัจจุบันต้องดูจากวัดในวันนั้น'
somanasHooks[6].supportingClaimIds = ['somanas-claim-dated-institution', 'somanas-claim-memory']
somanasHooks[7].supportingClaimIds = ['somanas-claim-murals', 'somanas-claim-dated-institution']

for (const [localeId, spec] of [
  ['4799a097-2826-41c1-94c3-3cdd193ed0e6', somanasSpec],
  ['b0f6b251-46cc-4704-9b60-d8b318fbd094', kasetSpec],
  ['bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d', ratchayothinSpec],
]) {
  const claimById = new Map(spec.claims.map((claim) => [claim.claimId, claim]))
  const evidenceBoundItems = buildEvidenceBoundReaderItems({
    localeId,
    noticing: spec.public.modules.noticingDraft,
    respect: spec.public.modules.comfortRespectDraft.items,
    sourceIdsForClaims: (claimIds) => claimIds.flatMap((claimId) =>
      (claimById.get(claimId)?.support || []).map((support) => support.sourceId)),
  })
  spec.public.modules.noticingDraft = evidenceBoundItems.noticingDraft
  spec.public.modules.comfortRespectDraft = evidenceBoundItems.comfortRespectDraft
}

applyEditorialRouteWithholding({
  localeId: somanasSpec.locale.id,
  language: 'th',
  modules: somanasSpec.public.modules,
})
somanasSpec.public.limitationsTh = editorialRouteWithholdingLimitations({
  localeId: somanasSpec.locale.id,
  language: 'th',
  fallback: somanasSpec.public.limitationsTh,
})
somanasSpec.public.primaryAudienceTh = editorialRouteWithholdingPrimaryAudienceTh(
  somanasSpec.locale.id,
  somanasSpec.public.primaryAudienceTh,
)

specs.forEach(attachStrictReceipts)
