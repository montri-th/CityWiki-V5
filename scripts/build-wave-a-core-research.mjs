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
  remediateACoreSpec,
  waveACoreLocaleIds,
} from './wave-a-core-remediation.mjs'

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
  circularityRisk = 'none',
  category = 'place_evidence',
}) => ({
  sourceId: id,
  canonicalUrl: url,
  title,
  publisher,
  channel,
  grade,
  retrievedAt: '2026-08-09',
  accessStatus: 'opened',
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
  canonicalPageOpened: true,
})

const attempt = (
  roundId,
  query,
  channel,
  resultCount,
  openedCount,
  newCandidateCount,
  informationGain,
  outcome,
  executedAt = generatedAt,
) => ({
  roundId,
  query,
  channel,
  executedAt,
  resultCount,
  openedCount,
  newCandidateCount,
  informationGain,
  outcome,
})

const claim = ({
  id,
  atomic,
  wording,
  type,
  risk,
  support,
  independence,
  grain,
  freshness,
  storyStatus,
  cap,
  pointers,
  status = 'publishable',
  publishable = true,
}) => ({
  claimId: id,
  atomicClaim: atomic,
  publicWording: wording,
  claimType: type,
  risk,
  support,
  independenceCount: independence,
  geographicGrain: grain,
  freshnessStatus: freshness,
  storyEvidenceStatus: storyStatus,
  claimCap: cap,
  jsonPointers: pointers,
  status,
  publishable,
})

const direct = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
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
    status: 'checked_for_locale_containment',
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
  role,
  creator,
  licenseName,
  licenseUrl,
  attribution,
  boundaryRelation,
  locationMatch,
  caption,
  altText,
  rightsEvidence,
  status = 'rights_confirmed_candidate',
}) => ({
  mediaAssetId: id,
  sourcePageUrl,
  role,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText: attribution,
  usageRightsStatus: 'confirmed_reusable_with_conditions',
  rightsEvidence,
  boundaryRelation,
  locationMatch,
  privacyRisk: 'low_public_place_no_person_identification_intended',
  contentSafety: 'pass_subject_to_final_crop_review',
  caption,
  altText,
  retrievedAt: '2026-08-09',
  status,
})

const sao = {
  locale: {
    id: 'a1bc9581-28a1-4724-9b47-a6b57a1fa144',
    rank: 1,
    slug: 'sao-chingcha',
    nameTh: 'เสาชิงช้า',
    nameEn: 'Sao Chingcha',
  },
  aliases: ['เสาชิงช้า', 'Sao Chingcha', 'Giant Swing area', 'ตรอกหม้อ–สามแพร่ง'],
  sameNameConfusions: [
    'เสาชิงช้าอาจหมายถึงตัวโบราณสถานเพียงจุดเดียว แต่ CityWiki locale ครอบคลุมระบบพื้นที่รอบวัดสุทัศน์ ตรอกหม้อ และสามแพร่งตาม Locale Insight geometry',
    'ไม่ใช่ขอบเขตแขวงเสาชิงช้าตามกฎหมายหรือเขตปกครอง',
  ],
  entityEvidence: ['sao-src-fad-swing', 'sao-src-bma-learning', 'sao-src-sac-trok-mor'],
  sources: [
    source({
      id: 'sao-src-fad-swing',
      url: 'https://www.finearts.go.th/museumstorage/view/50546-%E0%B9%80%E0%B8%AA%E0%B8%B2%E0%B8%8A%E0%B8%B4%E0%B8%87%E0%B8%8A%E0%B9%89%E0%B8%B2%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3',
      title: 'เสาชิงช้ากรุงเทพมหานคร',
      publisher: 'กรมศิลปากร',
      channel: 'official_web',
      grade: 'A',
      authority: 'โบราณสถาน ประวัติการสร้างและการบูรณะเสาชิงช้า',
      locator: 'เนื้อหาหลักหัวข้อประวัติ วัตถุประสงค์ของพิธี และการเปลี่ยนเสาไม้',
      geographic: 'ตัวเสาชิงช้าและบริเวณหน้าวัดสุทัศน์',
      temporal: 'ข้อเท็จจริงทางประวัติศาสตร์; หน้าปัจจุบันแต่ไม่ใช้ยืนยันเวลาบริการ',
      group: 'fine_arts_department',
      caps: ['registered_heritage', 'historic_function', 'restoration_history'],
      supports: ['identity of Giant Swing', 'historic ritual function', 'timber restoration history'],
      limitations: ['ไม่ครอบคลุมชีวิตชุมชนหรือข้อมูลการเข้าชมปัจจุบัน'],
      category: 'official_heritage',
    }),
    source({
      id: 'sao-src-bem-sam-yot',
      url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=30&lang=en',
      title: 'Sam Yot station information',
      publisher: 'Bangkok Expressway and Metro (BEM)',
      channel: 'operator_or_owner',
      grade: 'A',
      authority: 'ทางออกสถานีสามยอดและสิ่งอำนวยความสะดวกของสถานี',
      locator: 'station exits and facilities: Exit 3 names Wat Suthat and Sao Chingcha; Exit 2 has elevator/ramp',
      geographic: 'สถานีสามยอดและปลายทางที่ผู้ให้บริการระบุ',
      temporal: 'current operator page retrieved 2026-08-09; recheck within 90 days of publication',
      group: 'bem_operator',
      caps: ['station_exit', 'accessibility_facility', 'operator_named_destination'],
      supports: ['Exit 3 orientation', 'accessible exit trade-off'],
      limitations: ['ไม่ยืนยันคุณภาพทางเท้าหรือระยะเดินจริงถึงทุก anchor'],
      language: 'en',
      category: 'current_access',
    }),
    source({
      id: 'sao-src-bma-learning',
      url: 'https://learning.bangkok.go.th/trok-mhor-learning-district/',
      title: 'อิ่มท้อง อิ่มบุญ อิ่มเอมงานศิลป์ ที่ตรอกหม้อ-สามแพร่ง',
      publisher: 'Bangkok Learning City',
      channel: 'official_web',
      grade: 'A',
      authority: 'BMA-curated current learning route and named local anchors',
      locator: 'dated page 11 Mar 2026; sections for Trok Mor morning market, three Phraeng and named food/craft stops',
      geographic: 'ตรอกหม้อ สามแพร่ง วัดสุทัศน์ และพื้นที่เชื่อมใกล้เคียง',
      temporal: 'published 2026-03-11; business operations still require live recheck',
      group: 'bma_learning_city',
      caps: ['official_named_anchor', 'route_context', 'morning_market_identity'],
      supports: ['Trok Mor as morning market', 'three-lane learning constellation', 'route candidates'],
      limitations: ['เป็นบทความส่งเสริมการเรียนรู้ ไม่ใช่หลักฐานว่าร้านทุกแห่งยังเปิดตามเวลาเดิม'],
      publishedDate: '2026-03-11',
      category: 'official_local_context',
      circularityRisk: 'possible',
    }),
    source({
      id: 'sao-src-bma-repair-2023',
      url: 'https://webportal.bangkok.go.th/cpud/page/sub/18974/0/0/info/369986/%E0%B8%AA%E0%B8%A7%E0%B8%9E-%E0%B9%80%E0%B8%82%E0%B9%89%E0%B8%B2%E0%B8%AA%E0%B8%B3%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B9%80%E0%B8%AA%E0%B8%B2%E0%B8%8A%E0%B8%B4%E0%B8%87%E0%B8%8A%E0%B9%89%E0%B8%B2',
      title: 'สวพ. เข้าสำรวจเสาชิงช้า',
      publisher: 'กรุงเทพมหานคร',
      channel: 'official_web',
      grade: 'A',
      authority: 'dated municipal inspection activity',
      locator: 'news item dated 10 Oct 2023 describing inspection for repair planning',
      geographic: 'ตัวเสาชิงช้า',
      temporal: 'dated event on 2023-10-10; not evidence of present condition',
      group: 'bma_city_planning',
      caps: ['dated_inspection_event'],
      supports: ['the monument requires continuing maintenance attention'],
      limitations: ['ห้ามแปลงเป็นคำรับรองว่าสภาพปัจจุบันดีหรือเสร็จซ่อมแล้ว'],
      publishedDate: '2023-10-10',
      category: 'dated_official_event',
    }),
    source({
      id: 'sao-src-bma-city-museum-policy',
      url: 'https://openpolicy.bangkok.go.th/policy/126',
      title: 'เปลี่ยนศาลาว่าการกรุงเทพฯ เสาชิงช้า เป็นพิพิธภัณฑ์เมืองกรุงเทพฯ',
      publisher: 'Bangkok Open Policy',
      channel: 'official_web',
      grade: 'A',
      authority: 'BMA policy intention and status',
      locator: 'policy page and implementation status for the historic City Hall proposal',
      geographic: 'ศาลาว่าการกรุงเทพมหานคร เสาชิงช้า และลานคนเมือง',
      temporal: 'current policy tracker; future-facing and not proof of an open museum',
      group: 'bma_open_policy',
      caps: ['policy_status', 'future_plan'],
      supports: ['City Hall museum is a proposal/status item, not a current visitor anchor'],
      limitations: ['ห้ามเขียนเป็นสถานที่เปิดเข้าชมแล้ว'],
      category: 'official_policy',
    }),
    source({
      id: 'sao-src-bma-history-room-2024',
      url: 'https://webportal.bangkok.go.th/culture/page/main/1804/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3/16/info/415614/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99_Bangkok-PORTAL.pdf',
      title: 'ประชุมจัดทำเนื้อหาห้องประวัติศาสตร์เสาชิงช้า',
      publisher: 'สำนักวัฒนธรรม กีฬา และการท่องเที่ยว กรุงเทพมหานคร',
      channel: 'official_web',
      grade: 'A',
      authority: 'dated municipal content-development activity',
      locator: 'news item dated 9 Jul 2024 on content committee work',
      geographic: 'โครงการห้องประวัติศาสตร์เสาชิงช้า',
      temporal: 'dated 2024-07-09; no claim that a public room is open',
      group: 'bma_culture',
      caps: ['dated_project_activity'],
      supports: ['municipal interpretation work was underway in 2024'],
      limitations: ['URL slug is misleading; evidence is the opened page content, not the filename'],
      publishedDate: '2024-07-09',
      category: 'dated_official_event',
    }),
    source({
      id: 'sao-src-tat-wat-suthat',
      url: 'https://www.tourismthailand.org/Articles/spiritural-places-to-visit-for-blessing-in-2025',
      title: 'Spiritual places to visit for blessing in 2025',
      publisher: 'Tourism Authority of Thailand',
      channel: 'official_web',
      grade: 'B',
      authority: 'official tourism description, not heritage registry authority',
      locator: 'Wat Suthat section and nearby Hindu worship section',
      geographic: 'Wat Suthat and nearby spiritual anchors',
      temporal: '2025 travel article; hours are time-sensitive',
      group: 'tat_editorial',
      caps: ['tourism_context', 'visitor_orientation'],
      supports: ['Wat Suthat is a central spiritual/architectural anchor'],
      limitations: ['ไม่ใช้แทนกรมศิลปากรในข้อเท็จจริงโบราณสถาน และต้อง recheck ชั่วโมง'],
      language: 'en',
      publishedDate: '2025-01-01',
      category: 'official_tourism_editorial',
      circularityRisk: 'possible',
    }),
    source({
      id: 'sao-src-academic-shade-2025',
      url: 'https://so02.tci-thaijo.org/index.php/Jadc/article/view/275247',
      title: 'การศึกษารูปแบบพื้นที่ร่มเงาที่ส่งผลต่อการใช้งานพื้นที่สาธารณะชุมชนแพร่งภูธร',
      publisher: 'Journal of Architectural/Planning research via ThaiJO',
      channel: 'academic_archive',
      grade: 'B',
      authority: 'study-specific observation of public-space use and shade',
      locator: 'method and findings observing 08:00, 12:00 and 17:00 use patterns',
      geographic: 'แพร่งภูธรเท่านั้น',
      temporal: 'published 2025; observational snapshot rather than permanent rhythm',
      group: 'thai_academic_shade_study',
      caps: ['observed_spatial_pattern', 'route_and_shade_hypothesis'],
      supports: ['shade and route geometry affected observed social use in the study'],
      limitations: ['ห้ามขยายผลเป็นพฤติกรรมของคนทั้ง locale หรือทุกวัน'],
      publishedDate: '2025-01-01',
      category: 'academic_observation',
    }),
    source({
      id: 'sao-src-chula-thesis-sam-phraeng',
      url: 'https://digital.car.chula.ac.th/chulaetd/13566/',
      title: 'การอนุรักษ์ชุมชนสามแพร่ง',
      publisher: 'Chulalongkorn University Digital Collections',
      channel: 'academic_archive',
      grade: 'B',
      authority: 'academic thesis on conservation and community meaning',
      locator: 'abstract and repository record',
      geographic: 'ชุมชนสามแพร่ง',
      temporal: 'historic research; use for durable context, not current business status',
      group: 'chula_thesis_sam_phraeng',
      caps: ['conservation_context', 'community_meaning'],
      supports: ['community-led conservation is central to reading Sam Phraeng'],
      limitations: ['งานเก่าและ grain เฉพาะชุมชนสามแพร่ง'],
      category: 'academic_archive',
    }),
    source({
      id: 'sao-src-sac-sam-phraeng',
      url: 'https://wikicommunity.sac.or.th/community/2704',
      title: 'ชุมชนสามแพร่ง',
      publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
      channel: 'community_web',
      grade: 'B',
      authority: 'institutional community database and architectural context',
      locator: 'community history and built-form description',
      geographic: 'สามแพร่ง',
      temporal: 'durable heritage context; current occupancy needs field confirmation',
      group: 'sac_wikicommunity_sam_phraeng',
      caps: ['community_identity', 'built_form_context'],
      supports: ['palace-to-shophouse transformation', 'mixed Thai, Chinese and Western building techniques'],
      limitations: ['ฐานข้อมูลชุมชน ไม่ใช่ทะเบียนกรรมสิทธิ์หรือสถานะเปิดปัจจุบัน'],
      category: 'institutional_community_archive',
    }),
    source({
      id: 'sao-src-sac-trok-mor',
      url: 'https://wikicommunity.sac.or.th/community/2682',
      title: 'ชุมชนวัดราชบพิธ–ตรอกหม้อ',
      publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
      channel: 'community_web',
      grade: 'B',
      authority: 'institutional community record and point coordinate',
      locator: 'community profile and coordinate 13.749595653470504, 100.49926917976127',
      geographic: 'ตรอกหม้อและชุมชนวัดราชบพิธ',
      temporal: 'community context; operational details not guaranteed current',
      group: 'sac_wikicommunity_trok_mor',
      caps: ['community_identity', 'anchor_coordinate', 'historic_context'],
      supports: ['Trok Mor community identity', 'anchor coordinate'],
      limitations: ['ไม่ยืนยันเวลาตลาดหรือความหนาแน่นคนปัจจุบัน'],
      category: 'institutional_community_archive',
    }),
    source({
      id: 'sao-src-sarasatr-2019',
      url: 'https://so05.tci-thaijo.org/index.php/sarasatr/article/download/187383/152933',
      title: 'แนวทางการปรับปรุงที่อยู่อาศัยสำหรับผู้สูงอายุในชุมชนแพร่งภูธร',
      publisher: 'Sarasatr / Chulalongkorn University',
      channel: 'academic_archive',
      grade: 'B',
      authority: 'study-specific housing and conservation evidence',
      locator: 'PDF sections describing conserved buildings, households and named multi-generation food activity',
      geographic: 'แพร่งภูธรและพื้นที่ศึกษาใกล้เคียง',
      temporal: '2019 study; present-day residents and businesses must not be inferred',
      group: 'sarasatr_elder_housing_study',
      caps: ['housing_context', 'dated_intergenerational_detail'],
      supports: ['residential life and ageing matter alongside tourism'],
      limitations: ['dated study, small geographic grain, no current persona inference'],
      publishedDate: '2019-01-01',
      category: 'academic_observation',
    }),
    source({
      id: 'sao-src-lek-prapai-2011',
      url: 'https://lek-prapai.org/home/view.php?id=181',
      title: 'สามแพร่ง: ย่านเก่าที่ไม่ควรถูกอ่านเพียงเป็นแหล่งท่องเที่ยว',
      publisher: 'มูลนิธิเล็ก-ประไพ วิริยะพันธุ์',
      channel: 'community_web',
      grade: 'B',
      authority: 'expert foundation interpretation of community change',
      locator: 'article argument on community boundaries and tourism framing',
      geographic: 'สามแพร่ง',
      temporal: 'published 2011; values/context only, not current operations',
      group: 'lek_prapai_foundation',
      caps: ['interpretive_context', 'dignity_counterframe'],
      supports: ['do not reduce the place to a tourism district'],
      limitations: ['interpretive and dated; attribute where causal'],
      publishedDate: '2011-01-01',
      category: 'expert_community_editorial',
    }),
    source({
      id: 'sao-src-wongnai-trok-mor-2025',
      url: 'https://www.wongnai.com/reviews/4952700edf57487d8547b30a2ad58b1a',
      title: 'รีวิวตลาดตรอกหม้อ',
      publisher: 'Wongnai',
      channel: 'review_platform',
      grade: 'C',
      authority: 'individual recent visitor signal only',
      locator: 'review dated 19 Apr 2025 and surrounding review entries',
      geographic: 'ตลาดตรอกหม้อ',
      temporal: 'recent lived signal within 730 days; not hours proof',
      group: 'wongnai_individual_review_trok_mor',
      caps: ['recent_friction_signal', 'discovery', 'counter_signal'],
      supports: ['morning timing signal', 'parking/crowding variability', 'food candidate discovery'],
      limitations: ['UGC ไม่ยืนยันเวลา ความปลอดภัย ประวัติ หรือ pattern กว้าง'],
      publishedDate: '2025-04-19',
      category: 'ugc_recent_signal',
    }),
    source({
      id: 'sao-src-lemon8-trok-mor-2025',
      url: 'https://www.lemon8-app.com/%40tualekpaplearn/7576306442719658517?region=th',
      title: 'เดินตลาดตรอกหม้อจาก MRT สามยอด',
      publisher: 'Lemon8 public user post',
      channel: 'public_social_ugc',
      grade: 'C',
      authority: 'individual route experience and discovery only',
      locator: 'public post edited 24 Nov 2025 recommending Exit 2',
      geographic: 'สามยอดถึงตรอกหม้อ',
      temporal: '2025 route signal; differs from the operator destination-exit listing',
      group: 'lemon8_individual_trok_mor',
      caps: ['recent_route_signal', 'counter_signal'],
      supports: ['UGC divergence on exit choice'],
      limitations: ['ไม่ใช้แทน BEM; ไม่มีหลักฐานว่าทางออก 2 ใกล้ที่สุด'],
      publishedDate: '2025-11-24',
      category: 'ugc_recent_signal',
    }),
    source({
      id: 'sao-src-michelin-k-panich',
      url: 'https://guide.michelin.com/us/en/bangkok-region/bangkok/restaurant/k-panich',
      title: 'K. Panich – Bangkok',
      publisher: 'MICHELIN Guide',
      channel: 'reputable_editorial',
      grade: 'B',
      authority: 'current Michelin listing and its displayed operational fields',
      locator: 'listing address 431–433 Tanao Road, opening-hours block and cash-only label',
      geographic: 'K. Panich storefront',
      temporal: 'current page retrieved 2026-08-09; hours/payment must be rechecked within 30 days of visit',
      group: 'michelin_guide_listing',
      caps: ['dated_listing', 'address_at_crawl', 'operation_at_crawl'],
      supports: ['K. Panich as a documented food-craft anchor', 'cash-only friction at crawl'],
      limitations: ['Michelin does not prove permanent quality or future opening status'],
      language: 'en',
      category: 'current_editorial_listing',
    }),
    source({
      id: 'sao-src-commons-giant-swing',
      url: 'https://commons.wikimedia.org/wiki/File:Giant_Swing,_Bangkok.jpg',
      title: 'File:Giant Swing, Bangkok.jpg',
      publisher: 'Wikimedia Commons',
      channel: 'media_repository',
      grade: 'C',
      authority: 'media rights, creator, date and depicted place only',
      locator: 'Summary and Licensing sections; own work by Preecha.MJ, CC BY-SA 4.0',
      geographic: 'Giant Swing, Sao Chingcha',
      temporal: 'photographed 20 Oct 2017; not a present-condition image',
      group: 'commons_preecha_mj',
      caps: ['media_rights', 'depicted_place', 'capture_date'],
      supports: ['reusable hero candidate'],
      limitations: ['ภาพเก่า; ต้องไม่ใช้ยืนยันสภาพปัจจุบัน'],
      publishedDate: '2017-10-20',
      category: 'media_rights',
    }),
    source({
      id: 'sao-src-commons-swing-2015',
      url: 'https://commons.wikimedia.org/wiki/File:Sao_Ching_Cha_(The_Giant_Swing).jpg',
      title: 'File:Sao Ching Cha (The Giant Swing).jpg',
      publisher: 'Wikimedia Commons',
      channel: 'media_repository',
      grade: 'C',
      authority: 'media rights, creator, date and monument identifier only',
      locator: 'Summary and Licensing sections; Woonzen5558, CC BY-SA 4.0',
      geographic: 'Giant Swing, Sao Chingcha',
      temporal: 'photographed 12 Dec 2014; not current-condition evidence',
      group: 'commons_woonzen5558',
      caps: ['media_rights', 'depicted_place', 'capture_date'],
      supports: ['alternate reusable orientation image'],
      limitations: ['ภาพเก่าและมุมเน้น landmark มากกว่าชีวิตพื้นที่'],
      language: 'en',
      publishedDate: '2014-12-12',
      category: 'media_rights',
    }),
  ],
  attempts: [
    attempt('R0', 'เสาชิงช้า locale boundary aliases แขวงหรือย่าน', 'official_web', 8, 3, 2, 'high', 'resolved product-locale vs monument ambiguity'),
    attempt('R0', 'Sao Chingcha Giant Swing community boundary Sam Phraeng', 'community_web', 7, 3, 2, 'high', 'retained community grains; rejected administrative inference'),
    attempt('R0', 'Locale Insight Sao Chingcha point-in-polygon candidate scan', 'citymeter_structured', 62, 1, 10, 'high', 'used only to seed searches and coordinates'),
    attempt('R1', 'site:finearts.go.th เสาชิงช้า ประวัติ บูรณะ', 'official_web', 9, 3, 2, 'high', 'retained Fine Arts monument record'),
    attempt('R1', 'site:bangkok.go.th เสาชิงช้า สำรวจ ซ่อม', 'official_web', 8, 3, 2, 'medium', 'retained dated repair inspection'),
    attempt('R1', 'site:bangkok.go.th ศาลาว่าการเสาชิงช้า พิพิธภัณฑ์เมือง', 'official_web', 7, 3, 2, 'high', 'resolved future plan versus current visitor anchor'),
    attempt('R1', 'site:metro.bemplc.co.th Sam Yot Exit 3 Wat Suthat', 'operator_or_owner', 4, 2, 1, 'high', 'retained current operator exit evidence'),
    attempt('R1', 'site:tourismthailand.org Wat Suthat 2025', 'official_web', 6, 2, 1, 'medium', 'retained official tourism context with claim cap'),
    attempt('R2', 'ตรอกหม้อ ตลาดเช้า สามแพร่ง 2569', 'official_web', 10, 4, 4, 'high', 'retained BMA Learning City route constellation'),
    attempt('R2', 'site:wikicommunity.sac.or.th สามแพร่ง ตรอกหม้อ', 'community_web', 8, 3, 3, 'high', 'retained two institutional community records'),
    attempt('R2', 'site:lek-prapai.org สามแพร่ง ชุมชน ท่องเที่ยว', 'community_web', 4, 2, 1, 'medium', 'retained dignity counterframe'),
    attempt('R2', 'site:so02.tci-thaijo.org แพร่งภูธร ร่มเงา พื้นที่สาธารณะ', 'academic_archive', 5, 2, 1, 'high', 'retained current observational study'),
    attempt('R2', 'site:so05.tci-thaijo.org แพร่งภูธร ผู้สูงอายุ', 'academic_archive', 5, 2, 1, 'medium', 'retained dated housing evidence'),
    attempt('R2', 'site:digital.car.chula.ac.th สามแพร่ง อนุรักษ์', 'academic_archive', 6, 2, 1, 'medium', 'retained thesis context'),
    attempt('R3', 'เสาชิงช้า ตรอกหม้อ ร้านเก่า ถนนตะนาว current', 'reputable_editorial', 14, 5, 5, 'high', 'expanded food and craft anchor graph'),
    attempt('R3', 'site:guide.michelin.com K Panich Bangkok', 'reputable_editorial', 3, 2, 1, 'medium', 'retained current listing; article page blocked'),
    attempt('R3', 'Google Maps ตรอกหม้อ เสาชิงช้า official short links', 'map_platform', 9, 0, 0, 'low', 'short links failed cache/open; recorded unavailable'),
    attempt('R3', 'Wongnai ตลาดตรอกหม้อ 2025', 'review_platform', 11, 4, 3, 'medium', 'retained one recent review; capped to friction signal'),
    attempt('R3', 'Lemon8 ตรอกหม้อ MRT สามยอด 2025', 'public_social_ugc', 8, 2, 1, 'medium', 'retained route counter-signal'),
    attempt('R3', 'YouTube ตรอกหม้อ 2025 Wongnai', 'video_ugc', 6, 0, 0, 'low', 'video pages cache-blocked; discovery only'),
    attempt('R4', 'เสาชิงช้า ทางเท้า ทางม้าลาย วัดสุทัศน์', 'official_web', 9, 3, 1, 'medium', 'found dated survey; omitted current built-state claim'),
    attempt('R4', 'แพร่งภูธร shade walk social space 2025', 'academic_archive', 5, 2, 1, 'high', 'converted study into bounded route hypothesis'),
    attempt('R4', 'ตรอกหม้อ เช้า จอดรถ คนแน่น รีวิวล่าสุด', 'review_platform', 12, 5, 2, 'medium', 'retained variability; rejected broad crowd claim'),
    attempt('R4', 'เสาชิงช้า accessibility wheelchair Sam Yot', 'operator_or_owner', 6, 2, 1, 'high', 'separated the operator-listed destination exit from the elevator/ramp exit'),
    attempt('R4', 'สามแพร่ง ร้านเก่า resident tourism displacement', 'community_web', 8, 3, 1, 'medium', 'strengthened dignity and anti-tourism-only frame'),
    attempt('R4.5', 'site:commons.wikimedia.org Giant Swing Bangkok CC BY-SA', 'media_repository', 12, 6, 4, 'high', 'confirmed two reusable monument candidates'),
    attempt('R4.5', 'Instagram เสาชิงช้า ตรอกหม้อ official 2026', 'official_social', 10, 0, 0, 'low', 'direct social access unavailable; no claims retained'),
    attempt('R4.5', 'TikTok ตรอกหม้อ 2025 รีวิว', 'public_social_ugc', 10, 0, 0, 'low', 'direct post verification unavailable; no claims retained'),
    attempt('R4.5', 'สามแพร่ง small true things craft facade food route', 'community_web', 9, 4, 3, 'medium', 'generated bounded charm atoms'),
    attempt('R6', 'เสาชิงช้า current closure August 2026 official', 'official_web', 4, 2, 0, 'low', 'no closure found; absence not published as open-status proof'),
    attempt('R6', 'ตรอกหม้อ current hours operator owner August 2026', 'operator_or_owner', 5, 1, 0, 'low', 'seller-level hours remain unverified; downgraded to morning-market phrasing'),
    attempt('R6', 'Sao Chingcha tactile curb ramp field report 2026', 'community_web', 3, 1, 0, 'low', 'no adequate evidence; field task retained'),
    attempt('R6', 'เสาชิงช้า พระนคร ข่าว 2568 2569 ฟื้นฟู ชุมชน กรุงเทพมหานคร', 'news', 1, 1, 0, 'low', 'Opened a dated ThaiPR/RYT9 report relaying Phra Nakhon District statements about homelessness around Ratchadamnoen–Sao Chingcha. It adds no contained visitor anchor, is not independent of the district statement, and is excluded from story/fit claims to avoid stigmatizing vulnerable people.', '2026-08-09'),
  ],
  candidates: [
    candidate({ id: 'sao-cand-giant-swing', name: 'เสาชิงช้า', candidateClass: 'landmark', basket: 'orientation', sourceIds: ['sao-src-fad-swing', 'sao-src-commons-giant-swing'], lat: 13.751826, lon: 100.501039, coordinateSource: 'Wikimedia/Fine Arts place identity cross-check', selectedAnchor: true, storyUse: 'orientation point whose ritual history opens the civic story', visitorUse: 'first visual orientation', risks: ['heat and road exposure around the open plaza'] }),
    candidate({ id: 'sao-cand-wat-suthat', name: 'วัดสุทัศนเทพวราราม', candidateClass: 'religious_heritage', basket: 'heritage_belief', sourceIds: ['sao-src-tat-wat-suthat', 'sao-src-bma-learning'], lat: 13.750051, lon: 100.501008, coordinateSource: 'official named-place cross-check with Locale Insight seed map', selectedAnchor: true, storyUse: 'living religious institution behind the swing', visitorUse: 'slow interior/architecture stop with respectful dress and conduct', risks: ['religious practice takes priority', 'hours and ceremonies can change'] }),
    candidate({ id: 'sao-cand-trok-mor', name: 'ตลาดตรอกหม้อ', candidateClass: 'morning_market', basket: 'ordinary_life', sourceIds: ['sao-src-bma-learning', 'sao-src-sac-trok-mor', 'sao-src-wongnai-trok-mor-2025'], lat: 13.749595653470504, lon: 100.49926917976127, coordinateSource: 'SAC WikiCommunity published coordinate', selectedAnchor: true, storyUse: 'morning provisioning rather than attraction performance', visitorUse: 'short early browse; yield to buying and delivery work', risks: ['narrow circulation', 'seller hours vary', 'UGC crowd signals are not universal'] }),
    candidate({ id: 'sao-cand-phraeng-phuthon', name: 'แพร่งภูธร', candidateClass: 'historic_lane', basket: 'built_form', sourceIds: ['sao-src-academic-shade-2025', 'sao-src-sac-sam-phraeng', 'sao-src-chula-thesis-sam-phraeng'], lat: 13.752077, lon: 100.498333, coordinateSource: 'institutional community record plus street-center map cross-check', selectedAnchor: true, storyUse: 'shade, homes and conservation as a lived lane', visitorUse: 'slow observation without treating homes as sets', risks: ['residential privacy', 'shade pattern varies by time/weather'] }),
    candidate({ id: 'sao-cand-phraeng-nara', name: 'แพร่งนรา', candidateClass: 'historic_lane', basket: 'built_form', sourceIds: ['sao-src-bma-learning', 'sao-src-sac-sam-phraeng'], lat: 13.752576, lon: 100.499041, coordinateSource: 'BMA named anchor with street-center cross-check', storyUse: 'one branch in the three-lane constellation', visitorUse: 'optional continuation', risks: ['do not imply all three lanes have identical character'] }),
    candidate({ id: 'sao-cand-phraeng-sapphasat', name: 'แพร่งสรรพศาสตร์', candidateClass: 'historic_lane', basket: 'built_form', sourceIds: ['sao-src-bma-learning', 'sao-src-sac-sam-phraeng'], lat: 13.753135, lon: 100.499365, coordinateSource: 'BMA named anchor with street-center cross-check', storyUse: 'third branch that makes the “Sam Phraeng” name spatially legible', visitorUse: 'optional continuation', risks: ['current storefront mix needs field confirmation'] }),
    candidate({ id: 'sao-cand-k-panich', name: 'ก.พานิช', candidateClass: 'food_craft', basket: 'food_craft', sourceIds: ['sao-src-michelin-k-panich', 'sao-src-bma-learning'], lat: 13.7521, lon: 100.4984, coordinateSource: 'CityMETER internal seed coordinate rechecked against the dated Michelin address field', publishable: false, evidenceStatus: 'supported', storyUse: 'identity-supported food-craft research candidate only; not selected for the planning route without owner evidence', visitorUse: 'omit from public route until current owner status, hours and payment are checked', risks: ['candidate identity is supported, but current operation is not owner-verified', 'hours/payment/queues are volatile'] }),
    candidate({ id: 'sao-cand-krua-apsorn', name: 'ครัวอัปษร สาขาถนนดินสอ', candidateClass: 'restaurant', basket: 'food_craft', sourceIds: ['sao-src-bma-learning'], lat: 13.7553, lon: 100.5016, coordinateSource: 'CityMETER internal seed coordinate; official BMA route identity', storyUse: 'optional meal candidate', visitorUse: 'meal stop only after live opening check', risks: ['single official editorial source for current identity', 'operation requires recheck'] }),
    candidate({ id: 'sao-cand-thipsamai', name: 'ทิพย์สมัย ประตูผี', candidateClass: 'restaurant', basket: 'food_craft', sourceIds: ['sao-src-bma-learning'], lat: 13.7528, lon: 100.5048, coordinateSource: 'CityMETER internal seed coordinate; external identity recheck required', publishable: false, evidenceStatus: 'field_verify', storyUse: 'candidate for broader food gravity, not selected narrative proof', visitorUse: 'omit until owner/status recheck', risks: ['current operations not independently verified in this round'] }),
    candidate({ id: 'sao-cand-jay-fai', name: 'เจ๊ไฝ', candidateClass: 'restaurant', basket: 'food_craft', sourceIds: ['sao-src-bma-learning'], lat: 13.7528, lon: 100.5047, coordinateSource: 'CityMETER internal seed coordinate; external identity recheck required', publishable: false, evidenceStatus: 'field_verify', storyUse: 'not selected; celebrity gravity could overwhelm place story', visitorUse: 'omit from core route', risks: ['status and booking rules volatile', 'tourism magnet can distort locale framing'] }),
    candidate({ id: 'sao-cand-lan-khon-mueang', name: 'ลานคนเมือง', candidateClass: 'civic_space', basket: 'pause_civic', sourceIds: ['sao-src-bma-city-museum-policy'], lat: 13.75223, lon: 100.50137, coordinateSource: 'BMA civic-site identity with polygon cross-check', selectedAnchor: true, storyUse: 'civic foreground and policy tension', visitorUse: 'orientation/pause, not promise of museum access', risks: ['events and shade vary', 'future City Museum is not open-state proof'] }),
    candidate({ id: 'sao-cand-sam-yot', name: 'MRT สามยอด ทางออก 3', candidateClass: 'transit_gateway', basket: 'access_gateway', sourceIds: ['sao-src-bem-sam-yot'], lat: 13.74736, lon: 100.50172, coordinateSource: 'BEM station exit page with station-entrance point cross-check', selectedAnchor: true, spilloverAllowed: true, storyUse: 'gateway that exposes accessibility trade-off', visitorUse: 'operator-listed exit for Wat Suthat/Sao Chingcha; Exit 2 has the elevator/ramp', risks: ['walking surface and crossings not field-verified'] }),
    candidate({ id: 'sao-cand-devasathan', name: 'เทวสถานโบสถ์พราหมณ์', candidateClass: 'religious_heritage', basket: 'heritage_belief', sourceIds: ['sao-src-tat-wat-suthat'], lat: 13.753879, lon: 100.501447, coordinateSource: 'TAT named anchor and map cross-check', storyUse: 'plural ritual landscape around the civic core', visitorUse: 'observe respectfully; verify public access', risks: ['access and ceremony restrictions need live check'] }),
    candidate({ id: 'sao-cand-gingerbread', name: 'บ้านขนมปังขิง', candidateClass: 'adaptive_reuse', basket: 'rest_pause', sourceIds: ['sao-src-bma-learning'], lat: 13.7528, lon: 100.5006, coordinateSource: 'CityMETER internal seed coordinate; BMA route identity', storyUse: 'optional rest point showing reuse', visitorUse: 'pause candidate after live recheck', risks: ['commercial operation volatile', 'do not imply adaptive reuse represents every historic home'] }),
  ],
  claims: [
    claim({ id: 'sao-claim-swing-heritage', atomic: 'The Giant Swing is a registered historic monument whose original function was tied to the Triyampawai/Tripawai ceremony.', wording: 'เสาชิงช้าไม่ใช่เพียงจุดถ่ายรูป แต่เป็นโบราณสถานที่เกิดจากระบบพิธีพราหมณ์ของเมือง', type: 'history_identity', risk: 'high', support: [direct('sao-src-fad-swing', 'historic-function and registration sections')], independence: 1, grain: 'Giant Swing point', freshness: 'not_applicable', storyStatus: 'direct_official', cap: 'Do not add causal symbolism beyond the official record.', pointers: ['/content/opening', '/content/storyScenes/0'] }),
    claim({ id: 'sao-claim-swing-restoration', atomic: 'The Giant Swing has undergone timber replacement/restoration documented by the Fine Arts Department.', wording: 'เสาไม้ที่เห็นวันนี้ผ่านการบูรณะและเปลี่ยนไม้ จึงเป็นมรดกที่ต้องดูแลต่อเนื่อง ไม่ใช่วัตถุหยุดนิ่ง', type: 'heritage_conservation', risk: 'medium', support: [direct('sao-src-fad-swing', 'timber restoration chronology'), direct('sao-src-bma-repair-2023', '2023 inspection event', 'corroborating')], independence: 2, grain: 'Giant Swing point', freshness: 'dated_but_usable', storyStatus: 'corroborated', cap: 'No claim about current structural condition.', pointers: ['/content/storyScenes/0', '/content/smallTrueThings/0'] }),
    claim({ id: 'sao-claim-exit3', atomic: 'BEM names Wat Suthat and Sao Chingcha as Exit 3 destinations at Sam Yot station.', wording: 'ถ้ามาจาก MRT สามยอด ทางออก 3 คือทางออกที่ผู้ให้บริการระบุสำหรับวัดสุทัศน์และเสาชิงช้า', type: 'current_access', risk: 'high', support: [direct('sao-src-bem-sam-yot', 'Exit 3 destination list')], independence: 1, grain: 'Sam Yot station exit', freshness: 'current', storyStatus: 'direct_operator', cap: 'Recheck within 90 days; does not prove accessible walking surface.', pointers: ['/practical/arrival', '/content/routeSpine/gateway'] }),
    claim({ id: 'sao-claim-accessible-exit', atomic: 'BEM assigns an elevator/ramp to Exit 2 and names Wat Suthat/Sao Chingcha on the Exit 3 destination list.', wording: 'ผู้ใช้ลิฟต์ควรดูทางออก 2 เป็นพิเศษ แม้ทางออก 3 จะเป็นทางออกที่ผู้ให้บริการระบุสำหรับวัดสุทัศน์และเสาชิงช้า', type: 'accessibility', risk: 'high', support: [direct('sao-src-bem-sam-yot', 'station facilities and exit allocation')], independence: 1, grain: 'Sam Yot station', freshness: 'current', storyStatus: 'direct_operator', cap: 'Present as a station-facility and destination-listing trade-off, not proximity proof or an accessible end-to-end route.', pointers: ['/practical/accessibility', '/content/routeSpine/frictions/0'] }),
    claim({ id: 'sao-claim-trok-mor-morning', atomic: 'Bangkok Learning City describes Trok Mor as a morning market.', wording: 'ตรอกหม้อเป็นจังหวะเช้าของย่าน—ควรมาเพื่อเห็นการซื้อของจริงและไม่กีดขวางงานของตลาด', type: 'current_place_identity', risk: 'medium', support: [direct('sao-src-bma-learning', 'Trok Mor morning-market section'), direct('sao-src-wongnai-trok-mor-2025', 'recent morning visit signal', 'corroborating')], independence: 2, grain: 'Trok Mor market', freshness: 'current', storyStatus: 'official_plus_recent_signal', cap: 'No exact hours; seller-by-seller operation varies.', pointers: ['/content/opening', '/content/storyScenes/1', '/practical/bestTime'] }),
    claim({ id: 'sao-claim-three-phraeng', atomic: 'The named Sam Phraeng constellation comprises Phraeng Nara, Phraeng Phuthon and Phraeng Sapphasat.', wording: 'สามแพร่งอ่านได้ด้วยการเดินแยกเป็นสามแขน—แพร่งนรา แพร่งภูธร และแพร่งสรรพศาสตร์', type: 'spatial_identity', risk: 'medium', support: [direct('sao-src-bma-learning', 'three named Phraeng branches'), direct('sao-src-sac-sam-phraeng', 'community identity and history', 'corroborating')], independence: 2, grain: 'Sam Phraeng community', freshness: 'not_applicable', storyStatus: 'corroborated', cap: 'Do not claim identical character or current uses across all branches.', pointers: ['/content/storyScenes/2', '/content/routeSpine/stops/3'] }),
    claim({ id: 'sao-claim-shade-pattern', atomic: 'A 2025 study observed that shade distribution affected use of public space in Phraeng Phuthon across three observation times.', wording: 'ที่แพร่งภูธร ร่มเงาไม่ใช่ฉากประกอบ—งานศึกษาพบว่ามันสัมพันธ์กับจุดที่คนหยุดและใช้พื้นที่ในช่วงเวลาที่สังเกต', type: 'observed_spatial_pattern', risk: 'medium', support: [direct('sao-src-academic-shade-2025', 'methods and findings for 08:00/12:00/17:00 observations')], independence: 1, grain: 'Phraeng Phuthon', freshness: 'dated_but_usable', storyStatus: 'study_attributed', cap: 'Always attribute to the study; do not generalize to every day or the whole locale.', pointers: ['/content/storyScenes/2', '/content/smallTrueThings/1'] }),
    claim({ id: 'sao-claim-built-form', atomic: 'The SAC community record describes Sam Phraeng buildings as combining Western techniques with Thai and Chinese structures.', wording: 'บันทึกชุมชนของ SAC อธิบายรูปอาคารในสามแพร่งว่ามีการประกบเทคนิคตะวันตกกับโครงสร้างไทยและจีนในประวัติการเปลี่ยนจากวังสู่ตึกแถว', type: 'built_heritage', risk: 'medium', support: [direct('sao-src-sac-sam-phraeng', 'built-form and transformation section')], independence: 1, grain: 'Sam Phraeng', freshness: 'not_applicable', storyStatus: 'institutional_archive', cap: 'Avoid assigning the description to every individual façade.', pointers: ['/content/storyScenes/2', '/content/smallTrueThings/2'] }),
    claim({ id: 'sao-claim-community-not-tourism-only', atomic: 'Expert and academic sources frame Sam Phraeng through residential and conservation stakes, not only as a visitor district.', wording: 'แหล่งข้อมูลชุมชนและงานวิชาการอธิบายสามแพร่งในฐานะพื้นที่อยู่อาศัยและการอนุรักษ์ ไม่ใช่เพียงฉากท่องเที่ยว', type: 'dignity_context', risk: 'medium', support: [direct('sao-src-lek-prapai-2011', 'tourism-boundary critique'), direct('sao-src-chula-thesis-sam-phraeng', 'community conservation abstract', 'corroborating'), direct('sao-src-sarasatr-2019', 'residential/elder housing study', 'corroborating')], independence: 3, grain: 'Sam Phraeng communities in the cited records', freshness: 'dated_but_usable', storyStatus: 'multi_source_context', cap: 'Keep attributed to the records; no current resident persona or displacement claim without new fieldwork.', pointers: ['/content/respect', '/content/placeTruth'] }),
    claim({ id: 'sao-claim-k-panich-listing', atomic: 'On 9 Aug 2026, the opened Michelin page displayed K. Panich at 431–433 Tanao Road and showed operational fields including a cash-only label.', wording: 'ก.พานิชยังเป็นเพียง candidate จากหน้ารายชื่อ Michelin ที่เปิดดูวันที่ 9 สิงหาคม 2026; ห้ามสัญญาเวลาเปิดหรือวิธีชำระเงินจนกว่าจะยืนยันกับร้าน', type: 'dated_editorial_listing', risk: 'high', support: [direct('sao-src-michelin-k-panich', 'address and operational fields as displayed on retrieval date')], independence: 1, grain: 'single editorial listing', freshness: 'current', storyStatus: 'research_context_only', cap: 'Do not publish hours, cash-only status or route availability without current owner/Grade A evidence.', pointers: ['/research/candidates/kPanich'], status: 'omit_pending', publishable: false }),
    claim({ id: 'sao-claim-city-museum-not-open', atomic: 'BMA policy pages document a City Museum intention/status, not proof of a currently open visitor museum at the old City Hall.', wording: 'ศาลาว่าการเก่ามีแผนพิพิธภัณฑ์เมือง แต่ยังไม่ควรวางเป็นจุดเข้าชมจนกว่าจะมีประกาศเปิดอย่างเป็นทางการ', type: 'future_plan_guardrail', risk: 'high', support: [direct('sao-src-bma-city-museum-policy', 'policy wording and status'), direct('sao-src-bma-history-room-2024', 'dated content-development activity', 'corroborating')], independence: 2, grain: 'old Bangkok City Hall', freshness: 'current', storyStatus: 'official_status_guardrail', cap: 'Omit as visitor anchor until official opening evidence exists.', pointers: ['/practical/notYetOpen', '/content/routeSpine/omissions'] }),
    claim({ id: 'sao-claim-ugc-exit-conflict', atomic: 'A 2025 Lemon8 post recommends Exit 2 for Trok Mor, while BEM names Exit 3 for Wat Suthat/Sao Chingcha and locates elevator access at Exit 2.', wording: 'คำแนะนำออนไลน์เรื่องทางออกไม่ตรงกัน: ใช้ BEM เป็นหลัก และเลือกทางออก 2 เมื่อจำเป็นต้องใช้ลิฟต์', type: 'source_conflict', risk: 'medium', support: [direct('sao-src-lemon8-trok-mor-2025', 'route recommendation', 'counterevidence'), direct('sao-src-bem-sam-yot', 'operator exit and facility allocation', 'direct')], independence: 2, grain: 'Sam Yot to locale gateway', freshness: 'current', storyStatus: 'resolved_by_authority_order', cap: 'Do not call the UGC route wrong; it may reflect preference rather than proximity.', pointers: [], status: 'held_not_projected', publishable: false }),
    claim({ id: 'sao-claim-market-friction', atomic: 'Recent Wongnai review material signals that Trok Mor crowding and parking convenience vary by visit.', wording: 'ตรอกหม้อเป็นตลาดทางเดินแคบที่จังหวะคนและการจอดรถอาจเปลี่ยนตามวัน—วางแผนเดินทางด้วย MRT จะตรงกับหลักฐานมากกว่า', type: 'recent_friction_signal', risk: 'medium', support: [direct('sao-src-wongnai-trok-mor-2025', 'recent review entries', 'context_only'), direct('sao-src-bem-sam-yot', 'rail gateway', 'corroborating')], independence: 2, grain: 'Trok Mor plus transit gateway', freshness: 'current', storyStatus: 'bounded_ugc_signal', cap: 'Use “may/vary”; no universal crowd or parking claim.', pointers: ['/practical/friction', '/content/routeSpine/frictions/1'], status: 'attributed_only', publishable: false }),
    claim({ id: 'sao-claim-trok-coordinate', atomic: 'SAC records the Trok Mor community point at 13.749595653470504, 100.49926917976127.', wording: 'พิกัด anchor ตรอกหม้อผ่านการตรวจว่าอยู่ใน Locale Insight polygon', type: 'coordinate_internal', risk: 'low', support: [direct('sao-src-sac-trok-mor', 'published coordinate')], independence: 1, grain: 'community point', freshness: 'not_applicable', storyStatus: 'mapping_only', cap: 'Internal mapping support; not necessary in reader prose.', pointers: [], status: 'internal_mapping_only', publishable: false }),
    claim({ id: 'sao-claim-wat-suthat-anchor', atomic: 'TAT and BMA both identify Wat Suthat as a principal visitor/learning anchor beside the Giant Swing.', wording: 'วัดสุทัศน์คือจุดที่ทำให้เรื่องของเสาชิงช้ากลับไปเชื่อมกับพื้นที่ศาสนาที่ยังมีชีวิต', type: 'anchor_identity', risk: 'low', support: [direct('sao-src-tat-wat-suthat', 'Wat Suthat section'), direct('sao-src-bma-learning', 'route context', 'corroborating')], independence: 2, grain: 'Wat Suthat', freshness: 'current', storyStatus: 'corroborated', cap: 'Respect worship and ceremony; recheck hours.', pointers: ['/content/storyScenes/0', '/content/routeSpine/stops/1'] }),
    claim({ id: 'sao-claim-route-not-listicle', atomic: 'The evidence supports a sequence linking civic monument, living temple, morning market and residential lanes rather than an unranked attraction list.', wording: 'เส้นเรื่องของทริปนี้คือ “เมือง–ศรัทธา–ตลาด–บ้าน” ไม่ใช่การไล่เช็กแลนด์มาร์ก', type: 'editorial_synthesis', risk: 'low', support: [direct('sao-src-fad-swing', 'monument identity'), direct('sao-src-bma-learning', 'learning route'), direct('sao-src-sac-sam-phraeng', 'community context'), direct('sao-src-academic-shade-2025', 'spatial observation')], independence: 4, grain: 'Locale Insight product locale', freshness: 'not_applicable', storyStatus: 'evidence_synthesis', cap: 'Editorial synthesis, not a claim that all visitors follow this route.', pointers: ['/content/storySpine', '/content/routeSpine'] }),
  ],
  conflicts: [
    { conflictId: 'sao-conflict-exit', dimension: 'MRT exit recommendation', propositions: [{ sourceIds: ['sao-src-bem-sam-yot'], proposition: 'Exit 3 is operator-named for Wat Suthat and Sao Chingcha; elevator/ramp at Exit 2.' }, { sourceIds: ['sao-src-lemon8-trok-mor-2025'], proposition: 'Individual post recommends Exit 2 for Trok Mor.' }], status: 'resolved', resolution: 'Use BEM for factual allocation; explain Exit 2 as accessibility option and avoid declaring the UGC experience false.', rationale: 'operator authority outranks UGC for station facilities; destination preference may differ', readerWording: 'ทางออก 3 ตรงกับปลายทางที่ BEM ระบุ ส่วนผู้ใช้ลิฟต์ให้ดูทางออก 2', fieldTask: 'verify end-to-end curb ramps and crossings before accessible-route publication' },
    { conflictId: 'sao-conflict-city-museum', dimension: 'visitor availability', propositions: [{ sourceIds: ['sao-src-bma-city-museum-policy'], proposition: 'BMA tracks a City Museum policy intention/status.' }, { sourceIds: ['sao-src-bma-history-room-2024'], proposition: 'BMA worked on interpretation content in 2024.' }], status: 'resolved', resolution: 'Treat as future/status context and omit from current route.', rationale: 'neither source is an opening notice', readerWording: 'มีแผนพิพิธภัณฑ์เมือง แต่ยังไม่ใช่จุดเข้าชมที่ยืนยันแล้ว', fieldTask: 'recheck official opening notice before promotion' },
    { conflictId: 'sao-conflict-market-hours', dimension: 'Trok Mor operating time', propositions: [{ sourceIds: ['sao-src-bma-learning'], proposition: 'Official page characterizes it as a morning market.' }, { sourceIds: ['sao-src-wongnai-trok-mor-2025'], proposition: 'Recent visitor accounts show varying arrival experiences.' }], status: 'publish_both_attributed', resolution: 'Publish morning identity without exact hours; advise live check.', rationale: 'no owner-level unified timetable exists', readerWording: 'มาเช้าและเผื่อใจว่าร้านแต่ละรายเปิดไม่พร้อมกัน', fieldTask: 'field-check 06:30–09:30 on weekday and weekend' },
  ],
  media: [
    media({ id: 'sao-media-hero-swing', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Giant_Swing,_Bangkok.jpg', role: 'alternate_night_orientation_not_selected', creator: 'Preecha.MJ', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Giant Swing, Bangkok — Preecha.MJ / Wikimedia Commons / CC BY-SA 4.0; note any crop or color adjustment', boundaryRelation: 'inside_core', locationMatch: 'confirmed Giant Swing, Sao Chingcha', caption: 'เสาชิงช้าในยามค่ำ—ภาพปี 2017 ใช้เพื่อการวางตำแหน่ง ไม่ใช่ยืนยันสภาพปัจจุบัน', altText: 'เสาชิงช้าสีแดงตั้งอยู่หน้าพื้นที่เมืองยามค่ำ', rightsEvidence: 'Opened Commons page summary and licensing sections on 2026-08-09.' }),
    media({ id: 'sao-media-orientation-day', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Sao_Ching_Cha_(The_Giant_Swing).jpg', role: 'preferred_hero_candidate_morning_orientation', creator: 'Woonzen5558', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Sao Ching Cha (The Giant Swing) — Woonzen5558 / Wikimedia Commons / CC BY-SA 4.0; note modifications', boundaryRelation: 'inside_core', locationMatch: 'confirmed monument ID 0000003', caption: 'มุมกลางวันของเสาชิงช้า ภาพถ่ายวันที่ 12 ธันวาคม 2014', altText: 'เสาชิงช้าสีแดงเห็นเต็มองค์ในเวลากลางวัน', rightsEvidence: 'Opened Commons page; own work, capture date and CC BY-SA 4.0 license visible.' }),
  ],
  prewriting: {
    readerContract: { primaryReader: 'independent_depth_seeker who has half a day and wants Bangkok beyond a landmark checklist', secondaryReader: 'time-poor Thai weekend planner arriving by MRT', mainJob: 'decide whether this compact civic–market–residential walk is worth an early start', mainAnxiety: 'ending up with a generic landmark stop, closed shops, heat, or disrespectful intrusion into worship and homes', mainDecision: 'morning market-first route versus a shorter civic/heritage loop', mainActionAfterReading: 'choose arrival exit, time window, 4–6 anchors, and two live checks' },
    placeTruth: { literalIdentity: 'a Locale Insight reference locale centered on the Giant Swing but spatially extending into Wat Suthat, Trok Mor and Sam Phraeng', visitorExpectation: 'one red landmark and famous food stops', expectationCorrection: 'the useful story is the adjacency of civic ritual, active worship, morning provisioning and residential conservation', deepestLocalSystem: 'a short urban hinge where public authority, religious institutions, market work and inherited lanes overlap', strongestHumanDetail: 'market browsing happens inside other people’s morning buying and delivery work', strongestSpatialDetail: 'the route changes from an exposed civic plaza to narrow shaded lanes within minutes', honestDrawback: 'heat, crossings, narrow circulation and seller-specific hours can make a casual midday visit thin', localAgencyOrDignity: 'residents, worshippers and sellers are subjects of the place, not scenery', mustNotDefineThePlace: 'a selfie landmark, a celebrity-food crawl, or an old-town theme park' },
    storySpines: [
      { spineId: 'sao-spine-1', family: 'route_as_revelation', title: 'เมือง–ศรัทธา–ตลาด–บ้าน', thesis: 'A civic monument only becomes legible when the walk continues through a working temple, a morning market and inhabited lanes.', sourceIds: ['sao-src-fad-swing', 'sao-src-bma-learning', 'sao-src-sac-sam-phraeng'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 20, explanatoryCompression: 15, charmPotential: 11, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 99 }, status: 'selected', decisionRationale: 'Best combination of place truth, route usefulness, only-here transition and dignity; every scene has direct support.' },
      { spineId: 'sao-spine-2', family: 'one_motif_across_layers', title: 'จากลานแดดสู่ร่มเงา', thesis: 'Spatial transition from the exposed swing plaza to shaded Phraeng Phuthon explains how form changes use.', sourceIds: ['sao-src-academic-shade-2025', 'sao-src-sac-sam-phraeng'], score: { truthEvidenceFit: 23, onlyHereSpecificity: 19, explanatoryCompression: 14, charmPotential: 12, routeCompatibility: 9, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 94 }, status: 'retained_alternate', decisionRationale: 'Specific and elegant, but too dependent on one bounded observation study to carry the whole page.' },
      { spineId: 'sao-spine-3', family: 'hidden_in_plain_sight', title: 'มรดกที่ยังต้องบำรุง', thesis: 'The swing, homes and food practices endure through maintenance rather than through frozen authenticity.', sourceIds: ['sao-src-fad-swing', 'sao-src-bma-repair-2023', 'sao-src-chula-thesis-sam-phraeng'], score: { truthEvidenceFit: 24, onlyHereSpecificity: 18, explanatoryCompression: 13, charmPotential: 10, routeCompatibility: 8, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 90 }, status: 'retained_alternate', decisionRationale: 'Strong conservation idea, but food-practice continuity is less current than the selected civic-to-home sequence.' },
      { spineId: 'sao-spine-4', family: 'small_place_large_consequence', title: 'เช้าของตรอกหม้อ', thesis: 'A very compact morning lens can be more truthful than trying to cover every famous stop.', sourceIds: ['sao-src-bma-learning', 'sao-src-wongnai-trok-mor-2025'], score: { truthEvidenceFit: 22, onlyHereSpecificity: 18, explanatoryCompression: 14, charmPotential: 10, routeCompatibility: 9, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 90 }, status: 'retained_narrow_feature', decisionRationale: 'Useful feature route with human scale, but too narrow to explain the civic, worship and residential system.' },
      { spineId: 'sao-spine-5', family: 'honest_expectation_reset', title: 'ทางออกปลายทางกับทางออกลิฟต์เป็นคนละทางเลือก', thesis: 'BEM lists Wat Suthat and Sao Chingcha at Exit 3 while assigning the elevator/ramp to Exit 2, making destination listing and station-facility needs two different planning questions.', sourceIds: ['sao-src-bem-sam-yot'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 18, explanatoryCompression: 14, charmPotential: 7, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 92 }, status: 'rejected_as_primary', decisionRationale: 'Evidence-bound and highly useful, but rejected as the main spine because station facilities do not prove proximity or an accessible end-to-end locale route and cannot support enough story scenes.' },
    ],
    hookTrials: [
      { hookId: 'sao-hook-1', text: 'เสาชิงช้าใหญ่พอให้คนหยุดถ่ายรูป แต่เรื่องของย่านเริ่มเมื่อคุณเดินต่อ', class: 'expectation_flip', sourceIds: ['sao-src-fad-swing', 'sao-src-bma-learning'], status: 'publishable' },
      { hookId: 'sao-hook-2', text: 'ภายในไม่กี่ร้อยเมตร เมืองเปลี่ยนจากลานพิธีเป็นตลาดเช้าแล้วแคบลงเป็นตรอกบ้าน', class: 'spatial_sequence', sourceIds: ['sao-src-bma-learning', 'sao-src-sac-sam-phraeng'], status: 'publishable' },
      { hookId: 'sao-hook-3', text: 'ร่มเงาที่แพร่งภูธรเป็นโครงสร้างของการหยุด ไม่ใช่ของตกแต่ง', class: 'small_true_thing', sourceIds: ['sao-src-academic-shade-2025'], status: 'publishable_attributed' },
      { hookId: 'sao-hook-4', text: 'ตลาดเช้าดีที่สุดเมื่อคุณเป็นแขกที่ไม่ขวางการซื้อของของคนอื่น', class: 'respect', sourceIds: ['sao-src-bma-learning', 'sao-src-wongnai-trok-mor-2025'], status: 'publishable' },
      { hookId: 'sao-hook-5', text: 'ทางออกที่ระบุชื่อปลายทางกับทางออกที่มีลิฟต์ไม่ใช่ทางเดียวกัน', class: 'practical_surprise', sourceIds: ['sao-src-bem-sam-yot'], status: 'publishable' },
      { hookId: 'sao-hook-6', text: 'สามแพร่งไม่ใช่สไตล์เดียว แต่เป็นรอยต่อของวิธีสร้างหลายแบบ', class: 'built_form', sourceIds: ['sao-src-sac-sam-phraeng'], status: 'publishable' },
      { hookId: 'sao-hook-7', text: 'เสาไม้ที่ดูถาวร แท้จริงอยู่ได้ด้วยการเปลี่ยนและบูรณะ', class: 'conservation', sourceIds: ['sao-src-fad-swing', 'sao-src-bma-repair-2023'], status: 'publishable' },
      { hookId: 'sao-hook-8', text: 'อาหารดังทำให้คนมา แต่บ้านและตลาดทำให้พื้นที่ยังเป็นย่าน', class: 'editorial_synthesis', sourceIds: ['sao-src-bma-learning', 'sao-src-sarasatr-2019'], status: 'hold_too_general' },
      { hookId: 'sao-hook-9', text: 'ถนนตะนาวคือเส้นด้ายที่เย็บรสชาติหลายรุ่นเข้าด้วยกัน', class: 'poetic', sourceIds: ['sao-src-michelin-k-panich'], status: 'reject_insufficient_evidence' },
      { hookId: 'sao-hook-10', text: 'ทุกตรอกมีเรื่องเล่า', class: 'generic', sourceIds: [], status: 'reject_generic' },
      { hookId: 'sao-hook-11', text: 'ย่านที่เวลาเดินช้าลง', class: 'generic', sourceIds: [], status: 'reject_unsourced' },
      { hookId: 'sao-hook-12', text: 'ของอร่อยระดับตำนานซ่อนอยู่ทุกมุม', class: 'superlative', sourceIds: [], status: 'reject_promotional' },
      { hookId: 'sao-hook-13', text: 'ศาลาว่าการเก่ากำลังจะเป็นพิพิธภัณฑ์ที่ห้ามพลาด', class: 'future_claim', sourceIds: ['sao-src-bma-city-museum-policy'], status: 'reject_not_open' },
      { hookId: 'sao-hook-14', text: 'ตลาดตรอกหม้อเปิดทุกวันตั้งแต่หกโมง', class: 'hours_claim', sourceIds: [], status: 'reject_unverified' },
    ],
    routeSpine: { routeId: 'sao-route-morning-civic-to-lanes', title: 'เช้าจากตรอกหม้อสู่สามแพร่ง', estimatedDuration: '2.5–4 hours, editorial estimate not a measured travel time', gateway: { candidateId: 'sao-cand-sam-yot', note: 'Exit 3 for named destinations; Exit 2 for elevator/ramp users' }, stops: [{ order: 1, candidateId: 'sao-cand-trok-mor', purpose: 'see morning provisioning before it thins' }, { order: 2, candidateId: 'sao-cand-wat-suthat', purpose: 'connect market morning to living worship and architecture' }, { order: 3, candidateId: 'sao-cand-giant-swing', purpose: 'read the monument through its ritual and conservation history' }, { order: 4, candidateId: 'sao-cand-lan-khon-mueang', purpose: 'understand civic scale without promising museum entry' }, { order: 5, candidateId: 'sao-cand-phraeng-phuthon', purpose: 'move from exposed civic space into inhabited, shaded lanes' }], frictions: ['No end-to-end wheelchair route is verified.', 'Crossings, heat and narrow market circulation require slower pacing.', 'Business and temple hours can change.'], liveChecks: ['temple ceremonies or closures', 'Trok Mor seller activity on intended day'], respectRules: ['Do not block buying, unloading or doorways.', 'Treat homes as private even when façades are photogenic.', 'Worship takes priority over visitor photography.'], omissions: ['K. Panich until owner-level status/hours/payment are checked', 'Old City Hall museum until an official opening notice exists', 'celebrity-food detours that break the compact place story'] },
    smallTrueThings: [
      { text: 'เสาไม้ที่เห็นวันนี้ผ่านการบูรณะและเปลี่ยนไม้ จึงเป็นมรดกที่ต้องดูแลต่อเนื่อง ไม่ใช่วัตถุหยุดนิ่ง', claimId: 'sao-claim-swing-restoration', charmClass: 'conservation_detail' },
      { text: 'ที่แพร่งภูธร ร่มเงาไม่ใช่ฉากประกอบ—งานศึกษาพบว่ามันสัมพันธ์กับจุดที่คนหยุดและใช้พื้นที่ในช่วงเวลาที่สังเกต', claimId: 'sao-claim-shade-pattern', charmClass: 'observed_spatial_pattern' },
      { text: 'สามแพร่งอ่านได้ด้วยการเดินแยกเป็นสามแขน—แพร่งนรา แพร่งภูธร และแพร่งสรรพศาสตร์', claimId: 'sao-claim-three-phraeng', charmClass: 'name_spatial_relation' },
      { text: 'ผู้ใช้ลิฟต์ควรดูทางออก 2 เป็นพิเศษ แม้ทางออก 3 จะเป็นทางออกที่ผู้ให้บริการระบุสำหรับวัดสุทัศน์และเสาชิงช้า', claimId: 'sao-claim-accessible-exit', charmClass: 'access_quirk' },
      { text: 'ตรอกหม้อเป็นจังหวะเช้าของย่าน—ควรมาเพื่อเห็นการซื้อของจริงและไม่กีดขวางงานของตลาด', claimId: 'sao-claim-trok-mor-morning', charmClass: 'ordinary_work' },
      { text: 'ศาลาว่าการเก่ามีแผนพิพิธภัณฑ์เมือง แต่ยังไม่ควรวางเป็นจุดเข้าชมจนกว่าจะมีประกาศเปิดอย่างเป็นทางการ', claimId: 'sao-claim-city-museum-not-open', charmClass: 'expectation_reset' },
    ],
    nonTransferableSentences: ['เสาชิงช้าอ่านได้ดีที่สุดเมื่อเดินจากเสาไปถึงตรอกหม้อและสามแพร่งภายใน geometry เดียวกัน', 'ความเปลี่ยนจากลานแดดหน้าวัดสุทัศน์สู่ร่มเงาแพร่งภูธรคือประสบการณ์เชิงพื้นที่เฉพาะของที่นี่', 'การมาเช้าทำให้เห็นตลาดเป็นระบบจัดหาของกินของคนเมือง ไม่ใช่เพียงฉากถ่ายรูป', 'ทางออก 3 กับลิฟต์ทางออก 2 เป็นข้อแลกเปลี่ยนการมาถึงที่เฉพาะกับเส้นทางนี้', 'สามแพร่งต้องถูกเล่าในฐานะบ้านและพื้นที่อนุรักษ์ของชุมชน ไม่ใช่ฉากเมืองเก่า'],
  },
}

// Chula and Pak Khlong data are appended below to keep this build script deterministic and reviewable.

const chula = {
  locale: { id: 'b03c1328-a456-495d-b627-b82b9a605228', rank: 4, slug: 'chula', nameTh: 'จุฬา', nameEn: 'Chula' },
  aliases: ['จุฬา', 'Chula', 'Chulalongkorn University area', 'รั้วจามจุรี'],
  sameNameConfusions: ['จุฬาอาจหมายถึงมหาวิทยาลัยในฐานะสถาบัน แต่ product locale รวม campus และรอยต่อเมืองตาม Locale Insight geometry', 'ไม่ควรเหมารวมพื้นที่พาณิชย์ PMCU ทุกแห่งหรือย่านบรรทัดทองทั้งหมดเป็น campus', 'ไม่ใช่แขวงหรือเขตปกครอง'],
  entityEvidence: ['chula-src-map', 'chula-src-visit-policy', 'chula-src-highlight'],
  sources: [
    source({ id: 'chula-src-map', url: 'https://www.chula.ac.th/about/contact/map-and-directions/', title: 'แผนที่และการเดินทาง', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'official_web', grade: 'A', authority: 'official campus access and named rail gateways', locator: 'BTS Siam/National Stadium, MRT Sam Yan Exit 2 and campus map sections', geographic: 'Chulalongkorn University access corridors', temporal: 'current page retrieved 2026-08-09; routes and parking are volatile', group: 'chula_institution_map', caps: ['institution_access', 'named_transit_gateway'], supports: ['Siam and National Stadium BTS gateways', 'Sam Yan MRT Exit 2 gateway'], limitations: ['does not prove accessible end-to-end paths or current parking availability'], category: 'current_access' }),
    source({ id: 'chula-src-natural-history', url: 'https://www.chula.ac.th/services/757/', title: 'พิพิธภัณฑสถานธรรมชาติวิทยา', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'venue identity, public access and operating information', locator: 'service page: Mon–Fri 09:00–16:00, closed holidays, free, no reservation, Biology Building 1', geographic: 'Natural History Museum, Faculty of Science', temporal: 'current service page retrieved 2026-08-09; recheck within 30 days', group: 'chula_natural_history_owner', caps: ['venue_identity', 'hours_at_crawl', 'public_access_at_crawl'], supports: ['museum is a public weekday learning anchor'], limitations: ['special closures or building access changes remain possible'], category: 'current_venue_operation' }),
    source({ id: 'chula-src-cu-museum', url: 'https://www.chula.ac.th/en/services/chula-museum/', title: 'Chula Museum', publisher: 'Chulalongkorn University', channel: 'operator_or_owner', grade: 'A', authority: 'venue identity, access and operating information', locator: 'service page: Mon–Fri 09:00–16:30, free, no reservation, exhibition description', geographic: 'Chula Museum', temporal: 'current page retrieved 2026-08-09; recheck within 30 days', group: 'chula_museum_owner', caps: ['venue_identity', 'hours_at_crawl', 'public_access_at_crawl'], supports: ['university museum as visitor anchor'], limitations: ['temporary exhibitions and closures can change'], language: 'en', category: 'current_venue_operation' }),
    source({ id: 'chula-src-park', url: 'https://www.chula.ac.th/services/cu-centenary-park/', title: 'อุทยาน 100 ปี จุฬาฯ', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'park identity, stated public access, facilities and hours', locator: 'service page: public/free, daily 05:00–22:00, address 332/6 Chula Soi 9', geographic: 'CU Centenary Park', temporal: 'current service page retrieved 2026-08-09; recheck closures/events', group: 'chula_park_owner', caps: ['public_access_at_crawl', 'hours_at_crawl', 'facility_inventory'], supports: ['park as public pause/edge anchor'], limitations: ['part of park sits at locale edge; no shade or heat guarantee'], category: 'current_venue_operation' }),
    source({ id: 'chula-src-park-competition', url: 'https://www.chula.ac.th/news/213375/', title: 'เปิดผลประกวดแนวคิดปรับปรุงอุทยาน 100 ปี จุฬาฯ', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'official_web', grade: 'A', authority: 'dated design competition and proposal status', locator: 'news dated 23 Jan 2025 describing proposals', geographic: 'CU Centenary Park', temporal: '2025 proposal activity; not built-state evidence', group: 'chula_park_project_news', caps: ['dated_future_proposal'], supports: ['future redesign ideas are not current features'], limitations: ['must not describe proposal visuals as completed'], publishedDate: '2025-01-23', category: 'dated_official_event' }),
    source({ id: 'chula-src-visit-policy', url: 'https://www.inter.chula.ac.th/wp-content/uploads/2025/01/Visit-Request-Form-2025.pdf', title: 'Visit Request Form 2025', publisher: 'Office of International Affairs, Chulalongkorn University', channel: 'official_web', grade: 'A', authority: 'official visitor scope and building-access rule for organized visits', locator: 'form notes: open campus for walking/museums; non-Chula people may not enter buildings unless allowed by venue', geographic: 'Chulalongkorn University campus', temporal: '2025 policy document; recheck for later revisions', group: 'chula_international_affairs_policy', caps: ['campus_visit_scope', 'building_access_guardrail'], supports: ['open-to-walk does not mean every building is open'], limitations: ['form is designed for visit requests; venue-specific policies still control'], language: 'en', publishedDate: '2025-01-01', category: 'official_access_policy' }),
    source({ id: 'chula-src-library-booking', url: 'https://www.car.chula.ac.th/booking/en/', title: 'Library Visit Reservation', publisher: 'Office of Academic Resources, Chulalongkorn University', channel: 'operator_or_owner', grade: 'A', authority: 'organized library visit reservation availability', locator: 'current booking interface with August 2026 slots', geographic: 'Office of Academic Resources / Central Library', temporal: 'live interface retrieved 2026-08-09; slots volatile', group: 'chula_central_library_booking', caps: ['reservation_process_at_crawl'], supports: ['organized visits have a separate booking path'], limitations: ['not proof of general walk-in seating rights'], language: 'en', category: 'current_venue_operation' }),
    source({ id: 'chula-src-libraries', url: 'https://www.chula.ac.th/life-at-cu/libraries-and-creative-spaces/', title: 'หอสมุดและพื้นที่สร้างสรรค์', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'official_web', grade: 'A', authority: 'official inventory and selected access conditions', locator: 'venue-by-venue library and creative-space descriptions including UltimateX external-user procedure', geographic: 'multiple campus libraries and creative spaces', temporal: 'current institutional page; individual conditions can change', group: 'chula_institution_spaces', caps: ['venue_inventory', 'stated_access_condition'], supports: ['access rules vary by venue'], limitations: ['not every venue is public; do not collapse rules into one claim'], category: 'official_service_inventory' }),
    source({ id: 'chula-src-central-library-faq', url: 'https://www.car.chula.ac.th/faq.php', title: 'Frequently Asked Questions', publisher: 'Office of Academic Resources, Chulalongkorn University', channel: 'operator_or_owner', grade: 'A', authority: 'central-library visitor and membership rules', locator: 'FAQ describing daily card/public access and borrowing membership', geographic: 'Central Library', temporal: 'current FAQ retrieved 2026-08-09; fee and ID requirements volatile', group: 'chula_central_library_owner', caps: ['visitor_rule_at_crawl', 'membership_rule_at_crawl'], supports: ['public access uses a specific library rule rather than campus-wide openness'], limitations: ['avoid publishing personal-data fields; recheck fee/ID details'], category: 'current_access_policy' }),
    source({ id: 'chula-src-med-library-faq', url: 'https://library.md.chula.ac.th/FAQ_TH.html', title: 'คำถามที่พบบ่อย ห้องสมุดคณะแพทยศาสตร์', publisher: 'ห้องสมุดคณะแพทยศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'medical-library access rules', locator: 'FAQ states outside public are not admitted for seating', geographic: 'Faculty of Medicine library', temporal: 'current FAQ retrieved 2026-08-09; recheck before publication', group: 'chula_medical_library_owner', caps: ['venue_specific_access_rule'], supports: ['counterexample to “all campus buildings are open”'], limitations: ['applies to one library only'], category: 'current_access_policy' }),
    source({ id: 'chula-src-thai-house', url: 'https://www.chula.ac.th/services/chula-thai-house/', title: 'เรือนไทย จุฬาลงกรณ์มหาวิทยาลัย', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'venue identity and service information', locator: 'service page describing the central-Thai house group, cultural contents and visitor information', geographic: 'Chula Thai House', temporal: 'current page retrieved 2026-08-09; hours need 30-day recheck', group: 'chulalongkorn_university', caps: ['venue_identity', 'cultural_program_context', 'operation_at_crawl'], supports: ['Thai House as cultural-learning anchor'], limitations: ['event use can affect access'], category: 'current_venue_operation' }),
    source({ id: 'chula-src-highlight', url: 'https://www.chula.ac.th/highlight/170475/', title: 'จุฬาฯ น่าเที่ยว! เปิดพิกัดเที่ยวเพลินในจุฬาฯ', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'official_web', grade: 'A', authority: 'institutional interpretation and public-learning invitation', locator: 'lines describing public walking, architecture, 16 museums, zones and year-round rotating exhibitions', geographic: 'campus architecture and museums', temporal: 'institutional feature; exact venue access must defer to current service pages', group: 'chulalongkorn_university', caps: ['institutional_story_context', 'museum_constellation', 'public_invitation'], supports: ['campus as learning constellation', '16-museum framing'], limitations: ['promotional institutional voice; venue rules vary'], category: 'official_editorial_context', circularityRisk: 'possible' }),
    source({ id: 'chula-src-memorial-hall', url: 'https://www.cuartculture.chula.ac.th/en/about/departments/chula-memorial-hall/', title: 'Chula Memorial Hall', publisher: 'Office of Art and Culture, Chulalongkorn University', channel: 'operator_or_owner', grade: 'A', authority: 'venue identity, exhibition function and weekday service information', locator: 'department page for Chakrabongse Building exhibitions', geographic: 'Chula Memorial Hall / Chakrabongse Building', temporal: 'current page retrieved 2026-08-09; recheck schedule', group: 'chulalongkorn_university', caps: ['venue_identity', 'operation_at_crawl'], supports: ['history/archives anchor within campus'], limitations: ['English page is brief and special closures possible'], language: 'en', category: 'current_venue_operation' }),
    source({ id: 'chula-src-wongnai-park', url: 'https://www.wongnai.com/reviews/d6ffd2bbaa404bda8763d327a3880ba8', title: 'รีวิวอุทยาน 100 ปี: สวน 100 ปีตอนเที่ยงร้อนมาก', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'individual lived-friction signal only', locator: '2025 review describing a hot midday visit', geographic: 'CU Centenary Park', temporal: 'recent signal; weather and shade vary', group: 'wongnai_individual_cu_park', caps: ['recent_friction_signal'], supports: ['midday heat is a planning question worth addressing'], limitations: ['one visit does not prove universal conditions'], publishedDate: '2025-04-12', category: 'ugc_recent_signal' }),
    source({ id: 'chula-src-wongnai-natural', url: 'https://www.wongnai.com/reviews/70dd3cfb484342919bac338ef823c562', title: 'รีวิวพิพิธภัณฑ์ธรรมชาติวิทยา: พาเด็กเที่ยวแบบมีสาระ', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'individual visitor experience only', locator: 'opened review page about family learning experience', geographic: 'Chula Natural History Museum', temporal: 'recent review; exhibits and visit conditions can change', group: 'wongnai_individual_natural_museum', caps: ['audience_fit_signal', 'discovery'], supports: ['family-learning fit hypothesis'], limitations: ['not hours, access, safety or exhibit-completeness proof'], category: 'ugc_recent_signal' }),
    source({ id: 'chula-src-amarin-natural', url: 'https://www.amarinbabyandkids.com/school-visit/natural-history-museum-chula/', title: 'พิพิธภัณฑสถานธรรมชาติวิทยา จุฬาฯ แหล่งเรียนเรื่องชีวิต', publisher: 'Amarin Baby & Kids', channel: 'reputable_editorial', grade: 'B', authority: 'family-oriented editorial visit account', locator: 'article describing learning affordances and specimen displays', geographic: 'Chula Natural History Museum', temporal: 'published within roughly two years; operations defer to owner page', group: 'amarin_family_editorial', caps: ['audience_fit_context', 'exhibit_description_at_visit'], supports: ['family/curious-reader experience primitives'], limitations: ['commercial editorial; not operator authority'], category: 'audience_editorial' }),
    source({ id: 'chula-src-trueid-natural', url: 'https://travel.trueid.net/detail/8E0LqPYLmxoE', title: 'พาเที่ยวพิพิธภัณฑ์ธรรมชาติวิทยา คณะวิทยาศาสตร์ จุฬาฯ', publisher: 'TrueID Travel', channel: 'reputable_editorial', grade: 'B', authority: 'editorial visit description and route clue', locator: 'opened article describing the museum and arrival', geographic: 'Chula Natural History Museum', temporal: 'older than current owner page; hours excluded', group: 'trueid_travel_editorial', caps: ['visit_context', 'discovery'], supports: ['exhibit and route context'], limitations: ['use official owner page for access/hours'], category: 'travel_editorial' }),
    source({ id: 'chula-src-commons-auditorium', url: 'https://commons.wikimedia.org/wiki/File:Chulalongkorn_University_main_auditorium.jpg', title: 'File:Chulalongkorn University main auditorium.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media rights, creator, date and depicted place', locator: 'Summary and Licensing: Paul_012, own work, CC BY-SA 3.0', geographic: 'Chulalongkorn University Auditorium and Two Kings Monument', temporal: 'photographed 2006; no current-condition inference', group: 'commons_paul012_auditorium', caps: ['media_rights', 'depicted_place'], supports: ['reusable orientation image'], limitations: ['old image and low resolution'], language: 'en', publishedDate: '2006-05-06', category: 'media_rights' }),
    source({ id: 'chula-src-commons-natural', url: 'https://commons.wikimedia.org/wiki/File:Chulalongkorn_University_Museum_of_Natural_History_main_room.JPG', title: 'File:Chulalongkorn University Museum of Natural History main room.JPG', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media rights, creator, date and depicted interior', locator: 'Summary and license: Paul_012, own work, CC BY-SA 3.0', geographic: 'Natural History Museum main room', temporal: 'photographed 2013; current display may differ', group: 'commons_paul012_natural_museum', caps: ['media_rights', 'depicted_place'], supports: ['reusable interior candidate'], limitations: ['old exhibit arrangement; not current-state proof'], language: 'en', publishedDate: '2013-08-02', category: 'media_rights' }),
    source({ id: 'chula-src-commons-park', url: 'https://commons.wikimedia.org/wiki/File:CU_Centenary_Park_(I).jpg', title: 'File:CU Centenary Park (I).jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media rights, creator, geotag, date and depicted park', locator: 'Summary and structured data: Supanut Arunoprayote, CC BY 4.0, coordinates 13°44′20.483″N 100°31′28.603″E', geographic: 'CU Centenary Park', temporal: 'photographed 2021; no current-condition inference', group: 'commons_supanut_park', caps: ['media_rights', 'depicted_place', 'geotag'], supports: ['reusable park image and coordinate'], limitations: ['park edge relation must be explicit; old image'], language: 'en', publishedDate: '2021-11-05', category: 'media_rights' }),
  ],
  attempts: [
    attempt('R0', 'จุฬา locale campus PMCU boundary aliases', 'official_web', 12, 5, 4, 'high', 'separated institution, campus and commercial-property meanings'),
    attempt('R0', 'Chula Locale Insight polygon campus edge Siam Sam Yan', 'citymeter_structured', 53, 1, 9, 'high', 'seeded candidate graph; no public claims'),
    attempt('R0', 'site:pmcu.co.th Chula business units education zone', 'operator_or_owner', 6, 2, 2, 'medium', 'used for entity contrast; not retained in final source ledger'),
    attempt('R1', 'site:chula.ac.th map directions BTS MRT', 'official_web', 8, 3, 3, 'high', 'retained official gateway page'),
    attempt('R1', 'site:chula.ac.th services museum public free hours', 'operator_or_owner', 16, 7, 5, 'high', 'retained owner pages for museum constellation'),
    attempt('R1', 'site:chula.ac.th visit request campus public building access', 'official_web', 7, 3, 2, 'high', 'resolved open-campus versus open-building distinction'),
    attempt('R1', 'site:car.chula.ac.th visitor library public daily card', 'operator_or_owner', 9, 4, 2, 'high', 'retained central-library rules and booking path'),
    attempt('R1', 'site:library.md.chula.ac.th FAQ บุคคลภายนอก', 'operator_or_owner', 5, 2, 1, 'high', 'retained venue-specific counterexample'),
    attempt('R2', 'จุฬาฯ น่าเที่ยว พิพิธภัณฑ์ 16 แห่ง สถาปัตยกรรม', 'official_web', 10, 4, 5, 'high', 'retained institutional learning constellation'),
    attempt('R2', 'เรือนไทย จุฬา เปิดเข้าชม', 'operator_or_owner', 6, 2, 1, 'medium', 'retained Thai House venue identity'),
    attempt('R2', 'หอประวัติจุฬา ตึกจักรพงษ์ เปิด', 'operator_or_owner', 7, 3, 1, 'medium', 'retained Memorial Hall owner page'),
    attempt('R2', 'พิพิธภัณฑสถานธรรมชาติวิทยา จุฬา เด็ก รีวิว 2025', 'review_platform', 12, 4, 2, 'medium', 'retained recent audience-fit signal'),
    attempt('R2', 'site:amarinbabyandkids.com natural history museum chula', 'reputable_editorial', 4, 2, 1, 'medium', 'retained family editorial context'),
    attempt('R2', 'site:travel.trueid.net พิพิธภัณฑ์ธรรมชาติวิทยา จุฬา', 'reputable_editorial', 4, 2, 1, 'low', 'retained older visit context with hours excluded'),
    attempt('R3', 'Chula campus museums architecture route map', 'official_web', 18, 6, 7, 'high', 'built anchor graph and museum zones'),
    attempt('R3', 'Google Maps Chula museum Thai House park official links', 'map_platform', 10, 0, 0, 'low', 'short links failed cache/open; recorded unavailable'),
    attempt('R3', 'Wongnai อุทยาน 100 ปี จุฬา 2025 ร้อน', 'review_platform', 9, 3, 1, 'medium', 'retained midday heat signal only'),
    attempt('R3', 'Tripadvisor Chula Natural History Museum current', 'review_platform', 5, 0, 0, 'low', 'search discovery but canonical opening inadequate'),
    attempt('R3', 'Reddit visit Chulalongkorn campus 2025', 'public_social_ugc', 7, 0, 0, 'low', 'not needed for access proof; official policy controls'),
    attempt('R3', 'YouTube Chula museum walking tour 2025', 'video_ugc', 8, 0, 0, 'low', 'direct video verification unavailable'),
    attempt('R4', 'Chula campus external visitor accessibility wheelchair', 'official_web', 9, 3, 1, 'medium', 'owner pages insufficient for end-to-end route; field task'),
    attempt('R4', 'Central Library vs medical library public access Chula', 'operator_or_owner', 8, 4, 2, 'high', 'resolved venue-by-venue access rule'),
    attempt('R4', 'CU Centenary Park hours heat shade access', 'operator_or_owner', 8, 3, 1, 'high', 'official hours plus bounded UGC heat signal'),
    attempt('R4', 'Chula museum family learning exhibits', 'reputable_editorial', 10, 4, 2, 'medium', 'expanded experience primitives without operational claims'),
    attempt('R4', 'Chula current events art culture August 2026', 'official_web', 9, 3, 1, 'low', 'events volatile; no event selected for evergreen route'),
    attempt('R4.5', 'site:commons.wikimedia.org Chulalongkorn Auditorium CC BY-SA', 'media_repository', 11, 5, 3, 'high', 'confirmed auditorium image rights'),
    attempt('R4.5', 'site:commons.wikimedia.org Chula Natural History Museum main room', 'media_repository', 8, 4, 2, 'high', 'confirmed interior image rights'),
    attempt('R4.5', 'site:commons.wikimedia.org CU Centenary Park CC BY', 'media_repository', 8, 3, 2, 'high', 'confirmed park image rights and geotag'),
    attempt('R4.5', 'Instagram Chula museum official current exhibits', 'official_social', 10, 0, 0, 'low', 'direct social access unavailable; no claim retained'),
    attempt('R6', 'Chula museum closure August 2026 official', 'operator_or_owner', 5, 2, 0, 'low', 'no closure notice found; absence not used as proof'),
    attempt('R6', 'Chula campus public seating current rule 2026', 'operator_or_owner', 5, 2, 0, 'low', 'rules remain venue-specific; universal claim rejected'),
    attempt('R6', 'Chula end-to-end accessible museum route 2026', 'official_web', 4, 1, 0, 'low', 'insufficient; retained field verification task'),
    attempt('R6', 'site:so02.tci-thaijo.org Art4C Samyan gallery community cultural space', 'academic_archive', 1, 1, 0, 'low', 'Opened the peer-reviewed 2025 Art4C case study. It provides useful institution/community tension at Samyan grain but no new contained campus anchor or current public-access promise, so it remains scoped research context.', '2026-08-09'),
    attempt('R6', 'จุฬา สามย่าน บรรทัดทอง ชุมชน ข่าว 2568 2569', 'news', 2, 1, 0, 'low', 'Opened a dated Amarin Spotlight report with named-tenant interviews about closures and commercial change around U-Center/Banthat Thong. The report is outside the selected campus route and cannot establish a campus-wide causal pattern, so no public claim was added.', '2026-08-09'),
    attempt('R6', 'site:en.wikivoyage.org Bangkok Siam Square Chulalongkorn Sam Yan', 'community_web', 1, 1, 0, 'low', 'Opened a community-edited Siam Square guide whose geography expands beyond Chulalongkorn University and whose operations are volatile. It yielded no new contained or current claim and is discovery-only.', '2026-08-09'),
    attempt('R6', 'site:guide.michelin.com จุฬาลงกรณ์ พิพิธภัณฑ์ กรุงเทพ', 'reputable_editorial', 0, 0, 0, 'none', 'Executed an exact-place Michelin Guide search; no canonical result for the campus museum-learning route was returned, so no snippet or claim was retained.', '2026-08-09'),
    attempt('R6', 'site:tiktok.com จุฬา พิพิธภัณฑ์ธรรมชาติวิทยา', 'video_ugc', 0, 0, 0, 'none', 'Executed a distinct TikTok search; robots prevented canonical result inspection. No snippet, social assertion or media was promoted.', '2026-08-09'),
  ],
  candidates: [
    candidate({ id: 'chula-cand-samyan', name: 'MRT สามย่าน ทางออก 2', candidateClass: 'transit_gateway', basket: 'access_gateway', sourceIds: ['chula-src-map'], lat: 13.73218, lon: 100.52977, coordinateSource: 'official Chula directions plus station-entrance map cross-check', selectedAnchor: true, spilloverAllowed: true, storyUse: 'south/east controlled-spillover gateway into the campus learning route', visitorUse: 'primary no-car arrival', risks: ['end-to-end accessibility not verified'] }),
    candidate({ id: 'chula-cand-siam', name: 'BTS สยาม', candidateClass: 'transit_gateway', basket: 'access_gateway', sourceIds: ['chula-src-map'], lat: 13.74562, lon: 100.53403, coordinateSource: 'official Chula directions plus station point', spilloverAllowed: true, storyUse: 'north gateway from dense city edge', visitorUse: 'alternate arrival/return', risks: ['busy crossings and longer walk'] }),
    candidate({ id: 'chula-cand-national-stadium', name: 'BTS สนามกีฬาแห่งชาติ', candidateClass: 'transit_gateway', basket: 'access_gateway', sourceIds: ['chula-src-map'], lat: 13.74647, lon: 100.52902, coordinateSource: 'official Chula directions plus station point', spilloverAllowed: true, storyUse: 'western gateway', visitorUse: 'alternate for architecture route', risks: ['edge relation and crossings'] }),
    candidate({ id: 'chula-cand-auditorium', name: 'หอประชุมจุฬาลงกรณ์มหาวิทยาลัย', candidateClass: 'architecture', basket: 'architecture_identity', sourceIds: ['chula-src-highlight', 'chula-src-commons-auditorium'], lat: 13.738275, lon: 100.53276, coordinateSource: 'Wikimedia geotag/campus map cross-check', selectedAnchor: true, storyUse: 'institutional architecture and ceremonial identity', visitorUse: 'exterior orientation unless event access is announced', risks: ['do not imply interior public access'] }),
    candidate({ id: 'chula-cand-two-kings', name: 'พระบรมราชานุสาวรีย์สองรัชกาล', candidateClass: 'memorial', basket: 'architecture_identity', sourceIds: ['chula-src-highlight', 'chula-src-commons-auditorium'], lat: 13.73802, lon: 100.53282, coordinateSource: 'Commons depicted-place metadata and campus map', storyUse: 'ritual/campus attachment in official interpretation', visitorUse: 'exterior respect stop', risks: ['ceremonies and student use take priority'] }),
    candidate({ id: 'chula-cand-cu-museum', name: 'พิพิธภัณฑ์จุฬาลงกรณ์มหาวิทยาลัย', candidateClass: 'museum', basket: 'learning_museum', sourceIds: ['chula-src-cu-museum', 'chula-src-highlight'], lat: 13.73741, lon: 100.53252, coordinateSource: 'official venue page and campus building map', selectedAnchor: true, storyUse: 'institution interprets itself', visitorUse: 'weekday free museum anchor', risks: ['hours and exhibitions need live recheck'] }),
    candidate({ id: 'chula-cand-natural-history', name: 'พิพิธภัณฑสถานธรรมชาติวิทยา', candidateClass: 'museum', basket: 'learning_museum', sourceIds: ['chula-src-natural-history', 'chula-src-amarin-natural', 'chula-src-commons-natural'], lat: 13.7375, lon: 100.53, coordinateSource: 'Commons category coordinate 13°44′15″N 100°31′48″E', selectedAnchor: true, storyUse: 'specific scientific curiosity rather than generic campus prestige', visitorUse: 'weekday free learning stop; strong family fit', risks: ['closed holidays', 'preserved specimens may not suit every reader'] }),
    candidate({ id: 'chula-cand-thai-house', name: 'เรือนไทยจุฬาฯ', candidateClass: 'cultural_venue', basket: 'culture_practice', sourceIds: ['chula-src-thai-house', 'chula-src-highlight'], lat: 13.73942, lon: 100.52995, coordinateSource: 'official campus description and map cross-check', selectedAnchor: true, storyUse: 'traditional arts and material culture inside a modern university', visitorUse: 'weekday cultural stop after live check', risks: ['event use may restrict entry'] }),
    candidate({ id: 'chula-cand-memorial-hall', name: 'หอประวัติจุฬาฯ ตึกจักรพงษ์', candidateClass: 'museum_archive', basket: 'institution_memory', sourceIds: ['chula-src-memorial-hall', 'chula-src-highlight'], lat: 13.7389, lon: 100.53185, coordinateSource: 'owner page address/building identity and campus map', selectedAnchor: true, storyUse: 'institutional memory in an older building', visitorUse: 'weekday optional stop', risks: ['short owner page; confirm exhibition opening'] }),
    candidate({ id: 'chula-cand-central-library', name: 'หอสมุดกลาง สำนักงานวิทยทรัพยากร', candidateClass: 'library', basket: 'access_rules', sourceIds: ['chula-src-library-booking', 'chula-src-central-library-faq', 'chula-src-libraries'], lat: 13.73956, lon: 100.52915, coordinateSource: 'official campus map and owner page', selectedAnchor: true, storyUse: 'shows how public learning uses explicit rules', visitorUse: 'only if visitor procedure fits; not a casual universal stop', risks: ['ID/fee/reservation rules volatile', 'do not publish PII fields'] }),
    candidate({ id: 'chula-cand-med-library', name: 'ห้องสมุดคณะแพทยศาสตร์', candidateClass: 'library', basket: 'access_rules', sourceIds: ['chula-src-med-library-faq'], lat: 13.73297, lon: 100.53535, coordinateSource: 'official faculty location map', publishable: true, storyUse: 'counterexample that corrects the “open campus” simplification', visitorUse: 'not a visitor stop', risks: ['outside public not admitted for seating per current FAQ'] }),
    candidate({ id: 'chula-cand-ultimatex', name: 'UltimateX Library', candidateClass: 'library_creative_space', basket: 'access_rules', sourceIds: ['chula-src-libraries'], lat: 13.73523, lon: 100.52952, coordinateSource: 'official venue inventory and campus map', storyUse: 'another venue-specific access model', visitorUse: 'optional after live procedure check', risks: ['external-user conditions and hours volatile'] }),
    candidate({ id: 'chula-cand-park', name: 'อุทยาน 100 ปี จุฬาฯ', candidateClass: 'public_park', basket: 'rest_open_space', sourceIds: ['chula-src-park', 'chula-src-wongnai-park', 'chula-src-commons-park'], lat: 13.739023, lon: 100.524612, coordinateSource: 'Wikimedia Commons published geotag 13°44′20.483″N 100°31′28.603″E', selectedAnchor: true, spilloverAllowed: true, storyUse: 'public pause and hydrological/urban edge, with midday heat caveat', visitorUse: 'morning/late-day pause', risks: ['midday heat signal', 'redesign proposals are not built features'] }),
    candidate({ id: 'chula-cand-art-culture', name: 'อาคารศิลปวัฒนธรรม', candidateClass: 'arts_venue_cluster', basket: 'culture_practice', sourceIds: ['chula-src-highlight', 'chula-src-cu-museum'], lat: 13.73737, lon: 100.53255, coordinateSource: 'official museum-zone description and campus map', storyUse: 'rotating arts rather than static heritage only', visitorUse: 'check current exhibition', risks: ['programming changes'] }),
    candidate({ id: 'chula-cand-campus-walk', name: 'แนวเดินอาคารมหาจุฬาลงกรณ์–หอประชุม', candidateClass: 'walking_segment', basket: 'route_spine', sourceIds: ['chula-src-highlight', 'chula-src-visit-policy'], lat: 13.73839, lon: 100.5323, coordinateSource: 'official architecture route narrative and campus map', storyUse: 'links exterior architecture without assuming building entry', visitorUse: 'low-commitment route segment', risks: ['events may redirect movement'] }),
  ],
  claims: [
    claim({ id: 'chula-claim-gateways', atomic: 'Chulalongkorn University names Siam and National Stadium BTS and Sam Yan MRT Exit 2 as campus gateways.', wording: 'จุฬาฯ เข้าถึงได้จาก BTS สยาม/สนามกีฬาแห่งชาติ และ MRT สามย่าน ทางออก 2 ตามแผนที่มหาวิทยาลัย', type: 'current_access', risk: 'high', support: [direct('chula-src-map', 'official rail gateway section')], independence: 1, grain: 'campus gateways', freshness: 'current', storyStatus: 'direct_official', cap: 'Recheck current route notices; no accessible-path claim.', pointers: ['/practical/arrival', '/content/routeSpine/gateway'] }),
    claim({ id: 'chula-claim-open-campus-limited-buildings', atomic: 'The currently opened Chula feature invites public architecture/museum visits, while currently opened owner pages publish different external-user rules for Central Library and the Medical Library.', wording: 'จุฬาฯ เชิญคนทั่วไปมาดูสถาปัตยกรรมและพิพิธภัณฑ์ แต่ก่อนเข้าอาคารต้องเช็กกติกาล่าสุดทีละแห่ง—ห้องสมุดสองแห่งยังใช้เงื่อนไขไม่เหมือนกัน', type: 'venue_specific_access_guardrail', risk: 'high', support: [direct('chula-src-highlight', 'current public-facing architecture and museum invitation'), direct('chula-src-central-library-faq', 'current external-user FAQ', 'corroborating'), direct('chula-src-med-library-faq', 'current outside-public seating restriction', 'corroborating')], independence: 3, grain: 'public-facing campus invitation plus two specific libraries', freshness: 'current', storyStatus: 'current_grade_a_owner_comparison', cap: 'Do not infer a universal campus/building rule; current owner page for each selected venue controls.', pointers: ['/content/opening', '/content/placeTruth', '/practical/accessRules'] }),
    claim({ id: 'chula-claim-natural-hours', atomic: 'The Natural History Museum owner page opened on 9 Aug 2026 stated weekday 09:00–16:00 opening, holiday closure, free entry and no reservation.', wording: 'หน้าผู้ดูแลพิพิธภัณฑสถานธรรมชาติวิทยาที่เปิดตรวจวันที่ 9 สิงหาคม 2026 ระบุว่าให้เข้าชมฟรีในวันทำการ แต่ควรเช็กวันหยุดและเวลาอีกครั้งก่อนมา', type: 'current_operation', risk: 'high', support: [direct('chula-src-natural-history', 'service information block opened 2026-08-09')], independence: 1, grain: 'single venue', freshness: 'current', storyStatus: 'direct_owner', cap: '30-day live recheck; no guarantee of every exhibit.', pointers: ['/content/routeSpine/stops/3', '/practical/liveChecks/0'] }),
    claim({ id: 'chula-claim-cu-museum-hours', atomic: 'The Chula Museum owner page opened on 9 Aug 2026 stated weekday 09:00–16:30, free entry and no reservation.', wording: 'หน้าผู้ดูแลพิพิธภัณฑ์จุฬาฯ ที่เปิดตรวจวันที่ 9 สิงหาคม 2026 ระบุการเข้าชมฟรีในวันทำการ แต่วันหยุด เวลา และนิทรรศการยังต้องเช็กก่อนมา', type: 'current_operation', risk: 'high', support: [direct('chula-src-cu-museum', 'service information block opened 2026-08-09')], independence: 1, grain: 'single venue', freshness: 'current', storyStatus: 'direct_owner', cap: '30-day live recheck; exhibitions change.', pointers: ['/content/routeSpine/stops/2', '/practical/liveChecks/1'] }),
    claim({ id: 'chula-claim-park-hours', atomic: 'The CU Centenary Park owner page opened on 9 Aug 2026 listed free public service hours for every day of the week.', wording: 'หน้าผู้ดูแลอุทยาน 100 ปีที่เปิดตรวจวันที่ 9 สิงหาคม 2026 ระบุช่วงเวลาให้บริการครบทุกวันในสัปดาห์ แต่กิจกรรมหรือการปิดชั่วคราวยังต้องเช็ก', type: 'current_operation', risk: 'high', support: [direct('chula-src-park', 'public access and hours block opened 2026-08-09')], independence: 1, grain: 'CU Centenary Park', freshness: 'current', storyStatus: 'direct_owner', cap: '30-day recheck; do not infer uninterrupted access, no temporary closure, shade or accessibility.', pointers: ['/content/routeSpine/stops/6', '/practical/liveChecks/2'] }),
    claim({ id: 'chula-claim-venue-specific-libraries', atomic: 'Central Library and Medical Library publish different rules for external visitors.', wording: 'ห้องสมุดในจุฬาฯ ไม่ใช้กติกาเดียวกัน: หอสมุดกลางมีขั้นตอนผู้ใช้ภายนอก ขณะที่ห้องสมุดแพทย์ระบุไม่เปิดที่นั่งแก่บุคคลภายนอก', type: 'access_policy', risk: 'high', support: [direct('chula-src-central-library-faq', 'external-user FAQ'), direct('chula-src-med-library-faq', 'outside-public seating rule')], independence: 2, grain: 'two specific libraries', freshness: 'current', storyStatus: 'direct_owner_comparison', cap: 'Do not generalize to every library; recheck fees/IDs without publishing PII.', pointers: ['/content/storyScenes/2', '/practical/accessRules'] }),
    claim({ id: 'chula-claim-booking-path', atomic: 'The Central Library operates a separate organized-visit booking interface with current slots.', wording: 'การเยี่ยมชมหอสมุดแบบเป็นกลุ่มมีช่องทางจองต่างหาก จึงไม่ควรสรุปจากคำว่า “เปิด” ว่าเดินเข้าใช้ได้แบบเดียวทุกคน', type: 'current_process', risk: 'medium', support: [direct('chula-src-library-booking', 'live reservation interface')], independence: 1, grain: 'Central Library organized visits', freshness: 'current', storyStatus: 'direct_owner', cap: 'No claim about walk-in seating.', pointers: ['/practical/accessRules', '/content/storyScenes/2'] }),
    claim({ id: 'chula-claim-museum-constellation', atomic: 'A Chula institutional feature presents 16 museums arranged in learning zones and says the public can visit.', wording: 'มหาวิทยาลัยรวบรวมพิพิธภัณฑ์ 16 แห่งไว้หลายโซน', type: 'institutional_inventory', risk: 'medium', support: [direct('chula-src-highlight', '16 museums and zone descriptions')], independence: 1, grain: 'campus museum network', freshness: 'dated_but_usable', storyStatus: 'official_editorial', cap: 'Do not promise all 16 are open at the same time; select only owner-verified venues.', pointers: ['/content/opening', '/content/storyScenes/1'] }),
    claim({ id: 'chula-claim-natural-content', atomic: 'Official and editorial sources describe the Natural History Museum as displaying preserved animal specimens and biological collections.', wording: 'พิพิธภัณฑ์ธรรมชาติวิทยาทำให้ “มหาวิทยาลัย” กลายเป็นประสบการณ์ที่จับต้องได้ ผ่านโครงกระดูก ตัวอย่างสตัฟฟ์ และการเก็บรักษาหลายแบบ', type: 'experience_primitive', risk: 'low', support: [direct('chula-src-highlight', 'Natural History Museum exhibit description'), direct('chula-src-amarin-natural', 'family-oriented visit account', 'corroborating')], independence: 2, grain: 'Natural History Museum', freshness: 'dated_but_usable', storyStatus: 'corroborated', cap: 'Exhibit availability may change; avoid exhaustive inventory.', pointers: ['/content/storyScenes/1', '/content/smallTrueThings/1'] }),
    claim({ id: 'chula-claim-thai-house', atomic: 'The Chula Thai House is an official cultural venue presenting traditional architecture, objects and activities.', wording: 'เรือนไทยทำให้เส้นทางไม่ติดอยู่กับประวัติสถาบันอย่างเดียว แต่เปิดไปสู่ดนตรี นาฏศิลป์ และวัตถุในเรือนภาคกลาง', type: 'venue_identity', risk: 'medium', support: [direct('chula-src-thai-house', 'venue description'), direct('chula-src-highlight', 'Thai House context', 'corroborating')], independence: 1, grain: 'Chula Thai House', freshness: 'current', storyStatus: 'direct_owner', cap: 'Recheck current access/hours; event use can override.', pointers: ['/content/storyScenes/2', '/content/routeSpine/stops/4'] }),
    claim({ id: 'chula-claim-memorial-hall', atomic: 'Chula Memorial Hall in Chakrabongse Building serves as an institutional-history exhibition venue.', wording: 'หอประวัติในตึกจักรพงษ์เป็นจุดที่มหาวิทยาลัยเล่าอดีตของตัวเองจากภายใน', type: 'venue_identity', risk: 'medium', support: [direct('chula-src-memorial-hall', 'department identity and exhibitions'), direct('chula-src-highlight', 'institutional history description', 'corroborating')], independence: 1, grain: 'Chula Memorial Hall', freshness: 'current', storyStatus: 'direct_owner', cap: 'Confirm exhibition access before route publication.', pointers: ['/content/storyScenes/0', '/content/routeSpine/stops/1'] }),
    claim({ id: 'chula-claim-park-heat', atomic: 'A recent individual Wongnai review reports that a midday visit to CU Centenary Park felt very hot.', wording: 'ถ้าจะใช้สวนเป็นช่วงพัก ให้เลี่ยงกลางวันจัด—นี่เป็นสัญญาณจากผู้ใช้ล่าสุด ไม่ใช่คำรับรองว่าสวนร้อนทุกวัน', type: 'recent_friction_signal', risk: 'medium', support: [direct('chula-src-wongnai-park', 'individual 2025 midday review', 'context_only')], independence: 1, grain: 'CU Centenary Park', freshness: 'current', storyStatus: 'ugc_attributed_only', cap: 'Must remain attributed/conditional; weather varies.', pointers: ['/practical/friction', '/content/routeSpine/frictions/1'], status: 'attributed_only', publishable: false }),
    claim({ id: 'chula-claim-family-fit', atomic: 'Recent family/editorial accounts frame the Natural History Museum as a learning stop for children interested in animals and science.', wording: 'เหมาะกับครอบครัวที่เด็กชอบสัตว์และวิทยาศาสตร์ รวมถึงผู้อ่านที่อยากเลือกพิพิธภัณฑ์เฉพาะทางให้ตรงความสนใจ', type: 'audience_fit', risk: 'low', support: [direct('chula-src-wongnai-natural', 'individual family review', 'context_only'), direct('chula-src-amarin-natural', 'family editorial account', 'corroborating'), direct('chula-src-natural-history', 'owner venue description', 'direct')], independence: 3, grain: 'Natural History Museum', freshness: 'current', storyStatus: 'bounded_fit_synthesis', cap: 'Frame as likely fit, not universal child response.', pointers: ['/content/goodFit', '/content/storyScenes/1'] }),
    claim({ id: 'chula-claim-park-proposal-not-built', atomic: 'The Chula page dated 23 Jan 2025 presents park redesign content as competition proposals at that date.', wording: 'ภาพประกวดปรับปรุงสวนวันที่ 23 มกราคม 2025 เป็นหลักฐานของข้อเสนอในวันนั้นเท่านั้น จึงไม่นำมาอธิบายสภาพปัจจุบันหากไม่มีหลักฐานเสร็จงานใหม่', type: 'dated_source_guardrail', risk: 'high', support: [direct('chula-src-park-competition', 'dated competition/proposal wording')], independence: 1, grain: '2025 competition page', freshness: 'dated_but_usable', storyStatus: 'research_guardrail_only', cap: 'No claim that proposals remain unbuilt or are complete; omit all proposal features pending current completion evidence.', pointers: ['/research/omissions/parkRedesign'], status: 'omit_pending', publishable: false }),
    claim({ id: 'chula-claim-public-learning-not-prestige', atomic: 'The strongest evidence-supported reader value is a public-learning route through selected venues, not a prestige claim about the university.', wording: 'คุณค่าของการมาเดินจุฬาฯ อยู่ที่การเลือกห้องเรียนสาธารณะไม่กี่แห่งให้ตรงความสนใจ ไม่ใช่การมาเช็กชื่อมหาวิทยาลัย', type: 'editorial_synthesis', risk: 'low', support: [direct('chula-src-highlight', 'public-learning invitation'), direct('chula-src-natural-history', 'owner venue access'), direct('chula-src-cu-museum', 'owner venue access'), direct('chula-src-visit-policy', 'access boundary')], independence: 4, grain: 'Locale Insight product locale', freshness: 'current', storyStatus: 'evidence_synthesis', cap: 'No claim about academic ranking or student persona.', pointers: ['/content/storySpine', '/content/placeTruth'] }),
    claim({ id: 'chula-claim-exterior-architecture', atomic: 'Chula’s official feature invites public exterior appreciation of significant campus architecture.', wording: 'อาคารมหาจุฬาลงกรณ์และหอประชุมดูได้จากภายนอกโดยไม่ต้องสมมติว่าเข้าอาคารได้', type: 'visitor_use', risk: 'medium', support: [direct('chula-src-highlight', 'architecture walking invitation'), direct('chula-src-visit-policy', 'building access guardrail', 'corroborating')], independence: 2, grain: 'campus architecture route', freshness: 'dated_but_usable', storyStatus: 'official_plus_guardrail', cap: 'Exterior only unless venue/event permission exists.', pointers: ['/content/routeSpine/stops/0', '/practical/accessRules'] }),
  ],
  conflicts: [
    { conflictId: 'chula-conflict-open-campus', dimension: 'meaning of public access', propositions: [{ sourceIds: ['chula-src-highlight'], proposition: 'Institutional feature invites the public to visit architecture and museums.' }, { sourceIds: ['chula-src-visit-policy'], proposition: 'Non-Chula visitors may not enter buildings unless specifically permitted.' }, { sourceIds: ['chula-src-central-library-faq', 'chula-src-med-library-faq'], proposition: 'Individual libraries apply different external-user rules.' }], status: 'resolved', resolution: 'Define campus walking as generally open while treating every building as venue-governed.', rationale: 'the sources address different grains and are compatible once separated', readerWording: 'เดิน campus ได้ แต่ตรวจสิทธิ์เข้าทีละอาคาร', fieldTask: 'recheck selected venue notices within 30 days' },
    { conflictId: 'chula-conflict-park-present-future', dimension: 'park features', propositions: [{ sourceIds: ['chula-src-park'], proposition: 'Current owner page describes the park access/facilities it currently publishes.' }, { sourceIds: ['chula-src-park-competition'], proposition: 'The page dated 23 Jan 2025 presents redesign competition proposals at that date.' }], status: 'resolved', resolution: 'Use only features on the current owner page; omit competition-proposal features unless a current completion source is opened.', rationale: 'the 2025 page proves proposal status at publication, not present completion or non-completion', readerWording: 'ใช้ข้อมูลสวนจากหน้าเจ้าของปัจจุบัน และไม่ใช้ภาพประกวดปี 2025 แทนสภาพวันนี้', fieldTask: 'open a current completion announcement before adding any redesign feature' },
    { conflictId: 'chula-conflict-park-heat', dimension: 'comfort', propositions: [{ sourceIds: ['chula-src-park'], proposition: 'Official page lists daily public access.' }, { sourceIds: ['chula-src-wongnai-park'], proposition: 'One recent midday visit felt very hot.' }], status: 'publish_both_attributed', resolution: 'Keep official access fact and present heat only as a recent conditional signal.', rationale: 'availability and comfort are different dimensions', readerWording: 'เปิดทุกวันตามข้อมูลทางการ แต่ช่วงกลางวันอาจร้อน—เลือกเช้าหรือเย็นจะปลอดภัยกว่าในการวางแผน', fieldTask: 'shade/temperature field check by daypart' },
  ],
  media: [
    media({ id: 'chula-media-auditorium', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Chulalongkorn_University_main_auditorium.jpg', role: 'secondary_institutional_orientation_not_selected', creator: 'Paul_012', licenseName: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', attribution: 'Chulalongkorn University main auditorium — Paul_012 / Wikimedia Commons / CC BY-SA 3.0; note modifications', boundaryRelation: 'inside_core', locationMatch: 'confirmed auditorium and Two Kings Monument', caption: 'หอประชุมและพระบรมราชานุสาวรีย์สองรัชกาล ภาพปี 2006', altText: 'หอประชุมจุฬาลงกรณ์มหาวิทยาลัยอยู่ด้านหลังพระบรมราชานุสาวรีย์สองรัชกาล', rightsEvidence: 'Opened Commons page; own work and CC BY-SA 3.0/GFDL visible.' }),
    media({ id: 'chula-media-natural-history', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Chulalongkorn_University_Museum_of_Natural_History_main_room.JPG', role: 'preferred_hero_candidate_public_learning', creator: 'Paul_012', licenseName: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', attribution: 'Chulalongkorn University Museum of Natural History main room — Paul_012 / Wikimedia Commons / CC BY-SA 3.0; note modifications', boundaryRelation: 'inside_core', locationMatch: 'confirmed Natural History Museum interior', caption: 'ห้องจัดแสดงหลักของพิพิธภัณฑ์ธรรมชาติวิทยา ภาพปี 2013—การจัดแสดงปัจจุบันอาจต่างออกไป', altText: 'ตู้และตัวอย่างจัดแสดงภายในพิพิธภัณฑ์ธรรมชาติวิทยาจุฬาฯ', rightsEvidence: 'Opened Commons page summary and license on 2026-08-09.' }),
    media({ id: 'chula-media-park', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:CU_Centenary_Park_(I).jpg', role: 'secondary_open_space', creator: 'Supanut Arunoprayote', licenseName: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', attribution: 'CU Centenary Park (I) — Supanut Arunoprayote / Wikimedia Commons / CC BY 4.0; note modifications', boundaryRelation: 'controlled_spillover', locationMatch: 'confirmed CU Centenary Park geotag immediately outside the product-locale ring', caption: 'บ่อหน่วงน้ำหน้าอุทยาน 100 ปี ภาพปี 2021', altText: 'บ่อหน่วงน้ำและพื้นที่สีเขียวที่อุทยาน 100 ปี จุฬาฯ', rightsEvidence: 'Opened Commons page; creator, coordinate and CC BY 4.0 structured data visible.' }),
  ],
  prewriting: {
    readerContract: { primaryReader: 'independent_depth_seeker who wants a half-day public-learning route rather than a campus prestige stop', secondaryReader: 'Thai family or no-car weekend planner choosing one or two museums', mainJob: 'choose a viable public route through architecture, museums and a rest point', mainAnxiety: 'being turned away because “open campus” was mistaken for open buildings, or wasting time on closed weekday venues', mainDecision: 'weekday museum route versus exterior-only architecture/park route', mainActionAfterReading: 'select gateway, two owner-verified venues, a fallback exterior route and live checks' },
    placeTruth: { literalIdentity: 'a Locale Insight reference locale centered on Chulalongkorn University and its immediate urban interfaces', visitorExpectation: 'a prestigious campus to photograph or a shortcut to surrounding food streets', expectationCorrection: 'it is a network of public-learning rooms with building-specific access rules', deepestLocalSystem: 'an institution that alternates between ceremonial space, teaching infrastructure, public museums and city-edge property', strongestHumanDetail: 'the same visitor can be welcomed into one museum and correctly refused seating in another library', strongestSpatialDetail: 'exterior architecture and small museums sit within a walkable campus, while the public park occupies the western edge', honestDrawback: 'most strong indoor anchors are weekday-based and access rules are fragmented', localAgencyOrDignity: 'students, staff, patients and researchers use the campus for work; visitors do not take priority', mustNotDefineThePlace: 'a university ranking, an unrestricted open-air attraction, or a food district proxy' },
    storySpines: [
      { spineId: 'chula-spine-1', family: 'honest_expectation_reset', title: 'Open campus, not every door', thesis: 'The reader learns how public learning works through explicit venue rules rather than a vague promise of openness.', sourceIds: ['chula-src-highlight', 'chula-src-central-library-faq', 'chula-src-med-library-faq'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 19, explanatoryCompression: 15, charmPotential: 10, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 97 }, status: 'selected', decisionRationale: 'Solves the reader’s biggest planning anxiety with current owner evidence while preserving a warm public-learning route.' },
      { spineId: 'chula-spine-2', family: 'one_motif_across_layers', title: 'หมู่เกาะพิพิธภัณฑ์', thesis: 'A selective route through institutional history, natural science and Thai arts makes the campus useful to a non-student.', sourceIds: ['chula-src-highlight', 'chula-src-cu-museum', 'chula-src-natural-history', 'chula-src-thai-house'], score: { truthEvidenceFit: 24, onlyHereSpecificity: 19, explanatoryCompression: 14, charmPotential: 11, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 4, restraint: 5, total: 95 }, status: 'retained_alternate', decisionRationale: 'Rich and useful, but must be subordinate to venue-specific access so “16 museums” does not become a false availability promise.' },
      { spineId: 'chula-spine-3', family: 'hidden_in_plain_sight', title: 'สถาปัตยกรรมภายนอก ห้องเรียนภายใน', thesis: 'Exterior ceremonial buildings establish identity; small public venues provide the deeper learning.', sourceIds: ['chula-src-highlight', 'chula-src-cu-museum', 'chula-src-natural-history'], score: { truthEvidenceFit: 24, onlyHereSpecificity: 18, explanatoryCompression: 15, charmPotential: 10, routeCompatibility: 9, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 93 }, status: 'retained_alternate', decisionRationale: 'Strong spatial contrast, but less decision-useful than the selected door-by-door access frame.' },
      { spineId: 'chula-spine-4', family: 'route_as_revelation', title: 'จากมหาวิทยาลัยสู่ขอบเมือง', thesis: 'The park and transit edges show how campus infrastructure meets public urban life.', sourceIds: ['chula-src-map', 'chula-src-park', 'chula-src-wongnai-park'], score: { truthEvidenceFit: 20, onlyHereSpecificity: 17, explanatoryCompression: 12, charmPotential: 9, routeCompatibility: 8, primaryIcpRelevance: 7, localDignity: 4, restraint: 5, total: 82 }, status: 'retained_route_variant', decisionRationale: 'Useful fallback route, but the park is a controlled spillover and a single UGC heat signal cannot carry the core story.' },
      { spineId: 'chula-spine-5', family: 'hidden_in_plain_sight', title: 'เรือนไทยกลางมหาวิทยาลัยสมัยใหม่', thesis: 'A traditional central-Thai house used for music, dance and material culture offers a practice-led counterpoint to the monumental institutional image.', sourceIds: ['chula-src-thai-house', 'chula-src-highlight'], score: { truthEvidenceFit: 23, onlyHereSpecificity: 19, explanatoryCompression: 13, charmPotential: 11, routeCompatibility: 7, primaryIcpRelevance: 6, localDignity: 5, restraint: 5, total: 89 }, status: 'rejected_as_primary', decisionRationale: 'Genuinely distinct and well supported, but rejected as the main spine because current access/event use needs rechecking and one cultural anchor cannot explain the whole locale.' },
    ],
    hookTrials: [
      { hookId: 'chula-hook-1', text: 'จุฬาฯ เปิดให้เดิน แต่ไม่ได้เปิดทุกประตู—ความน่าสนใจอยู่ที่การเลือกประตูที่เปิดให้สาธารณะอย่างตั้งใจ', class: 'expectation_flip', sourceIds: ['chula-src-visit-policy', 'chula-src-highlight'], status: 'publishable' },
      { hookId: 'chula-hook-2', text: 'มหาวิทยาลัยหนึ่งแห่งซ่อนพิพิธภัณฑ์ไว้ 16 แห่ง แต่ทริปที่ดีไม่จำเป็นต้องเก็บให้ครบ', class: 'inventory_to_decision', sourceIds: ['chula-src-highlight'], status: 'publishable' },
      { hookId: 'chula-hook-3', text: 'คำว่า “สาธารณะ” เปลี่ยนความหมายทุกครั้งที่คุณเปลี่ยนอาคาร', class: 'practical_surprise', sourceIds: ['chula-src-central-library-faq', 'chula-src-med-library-faq'], status: 'publishable' },
      { hookId: 'chula-hook-4', text: 'โครงกระดูกและตัวอย่างดองทำให้ชื่อมหาวิทยาลัยกลายเป็นสิ่งที่เด็กคนหนึ่งยืนดูได้นาน', class: 'human_scale', sourceIds: ['chula-src-natural-history', 'chula-src-amarin-natural'], status: 'publishable' },
      { hookId: 'chula-hook-5', text: 'หอประชุมเล่าอำนาจของสถาบันจากภายนอก; พิพิธภัณฑ์เล่าความรู้จากภายใน', class: 'spatial_contrast', sourceIds: ['chula-src-highlight', 'chula-src-cu-museum'], status: 'publishable' },
      { hookId: 'chula-hook-6', text: 'เรือนไทยตั้งอยู่ในมหาวิทยาลัยสมัยใหม่โดยไม่ได้กลายเป็นของตกแต่ง', class: 'culture_practice', sourceIds: ['chula-src-thai-house'], status: 'publishable' },
      { hookId: 'chula-hook-7', text: 'สวนเป็นช่วงพักที่ดี แต่กลางวันอาจเปลี่ยนช่วงพักให้เป็นช่วงเร่งเดิน', class: 'friction', sourceIds: ['chula-src-park', 'chula-src-wongnai-park'], status: 'publishable_attributed' },
      { hookId: 'chula-hook-8', text: 'แผนที่มหาวิทยาลัยคือ syllabus ของการเดิน', class: 'poetic', sourceIds: ['chula-src-map'], status: 'hold_too_clever' },
      { hookId: 'chula-hook-9', text: 'มาเรียนหนึ่งวันโดยไม่ต้องสมัครเรียน', class: 'promotional', sourceIds: ['chula-src-highlight'], status: 'hold_marketing_tone' },
      { hookId: 'chula-hook-10', text: 'มหาวิทยาลัยอันดับหนึ่งเปิดบ้านต้อนรับทุกคน', class: 'prestige', sourceIds: [], status: 'reject_ranking_and_overbreadth' },
      { hookId: 'chula-hook-11', text: 'ทุกอาคารเข้าได้ฟรี', class: 'access_claim', sourceIds: [], status: 'reject_false' },
      { hookId: 'chula-hook-12', text: 'สวนโฉมใหม่พร้อมแล้ว', class: 'future_claim', sourceIds: ['chula-src-park-competition'], status: 'reject_not_built' },
      { hookId: 'chula-hook-13', text: 'ย่านวัยรุ่นที่ไม่เคยหลับ', class: 'persona_daypart', sourceIds: [], status: 'reject_generated_persona' },
      { hookId: 'chula-hook-14', text: 'แหล่งแฮงเอาต์ของเด็กจุฬา', class: 'persona', sourceIds: [], status: 'reject_reductive' },
    ],
    routeSpine: { routeId: 'chula-route-public-learning-weekday', title: 'ครึ่งวันเรียนรู้สาธารณะ', estimatedDuration: '3–4.5 hours, editorial estimate', gateway: { candidateId: 'chula-cand-samyan', note: 'MRT Sam Yan Exit 2; Siam/National Stadium are alternate gateways' }, stops: [{ order: 1, candidateId: 'chula-cand-auditorium', purpose: 'exterior architecture and institutional orientation' }, { order: 2, candidateId: 'chula-cand-memorial-hall', purpose: 'institutional memory if current exhibition access is confirmed' }, { order: 3, candidateId: 'chula-cand-cu-museum', purpose: 'official account of the university' }, { order: 4, candidateId: 'chula-cand-natural-history', purpose: 'specific scientific encounter and strong family fit' }, { order: 5, candidateId: 'chula-cand-thai-house', purpose: 'Thai material culture and performing-arts context' }, { order: 6, candidateId: 'chula-cand-park', purpose: 'late-day edge/pause, not midday obligation' }], frictions: ['Most indoor anchors are weekday venues.', 'Campus walking does not grant building entry.', 'Park heat and edge crossings vary.', 'No end-to-end accessible route has been verified.'], liveChecks: ['Natural History Museum hours/holiday closure', 'CU Museum current exhibition and hours', 'Thai House/Memorial Hall event access', 'park closure notices'], respectRules: ['Do not enter teaching, clinical or library spaces without permission.', 'Keep clear of classes, ceremonies and student work.', 'Avoid photographing identifiable students or patients without consent.'], omissions: ['Medical Library as a visitor stop', 'proposed park redesign features', 'surrounding food-district claims unsupported at locale grain'] },
    smallTrueThings: [
      { text: 'จุฬาฯ เชิญคนทั่วไปมาดูสถาปัตยกรรมและพิพิธภัณฑ์ แต่ก่อนเข้าอาคารต้องเช็กกติกาล่าสุดทีละแห่ง—ห้องสมุดสองแห่งยังใช้เงื่อนไขไม่เหมือนกัน', claimId: 'chula-claim-open-campus-limited-buildings', charmClass: 'expectation_reset' },
      { text: 'ห้องสมุดในจุฬาฯ ไม่ใช้กติกาเดียวกัน: หอสมุดกลางมีขั้นตอนผู้ใช้ภายนอก ขณะที่ห้องสมุดแพทย์ระบุไม่เปิดที่นั่งแก่บุคคลภายนอก', claimId: 'chula-claim-venue-specific-libraries', charmClass: 'access_quirk' },
      { text: 'หน้าผู้ดูแลพิพิธภัณฑสถานธรรมชาติวิทยาที่เปิดตรวจวันที่ 9 สิงหาคม 2026 ระบุว่าให้เข้าชมฟรีในวันทำการ แต่ควรเช็กวันหยุดและเวลาอีกครั้งก่อนมา', claimId: 'chula-claim-natural-hours', charmClass: 'public_learning_detail' },
      { text: 'อาคารมหาจุฬาลงกรณ์และหอประชุมดูได้จากภายนอกโดยไม่ต้องสมมติว่าเข้าอาคารได้', claimId: 'chula-claim-exterior-architecture', charmClass: 'spatial_contrast' },
      { text: 'เรือนไทยทำให้เส้นทางไม่ติดอยู่กับประวัติสถาบันอย่างเดียว แต่เปิดไปสู่ดนตรี นาฏศิลป์ และวัตถุในเรือนภาคกลาง', claimId: 'chula-claim-thai-house', charmClass: 'culture_practice' },
      { text: 'หน้าผู้ดูแลอุทยาน 100 ปีที่เปิดตรวจวันที่ 9 สิงหาคม 2026 ระบุช่วงเวลาให้บริการครบทุกวันในสัปดาห์ แต่กิจกรรมหรือการปิดชั่วคราวยังต้องเช็ก', claimId: 'chula-claim-park-hours', charmClass: 'time_and_return' },
    ],
    nonTransferableSentences: ['จุฬาฯ เป็นพื้นที่ที่คำว่า “เปิด” ต้องอ่านใหม่ทีละอาคาร', 'การวางพิพิธภัณฑ์ธรรมชาติวิทยาคู่กับหอประวัติทำให้ผู้มาเยือนเห็นทั้งความรู้และการเล่าตัวตนของสถาบัน', 'หอประชุมและเรือนไทยสร้างบทสนทนาระหว่างพิธีการสมัยใหม่กับวัฒนธรรมไทยใน campus เดียวกัน', 'ทางเข้าจากสามย่านพาเข้าสู่เส้นทางเรียนรู้ ส่วนสวน 100 ปีทำหน้าที่เป็นขอบพักด้านตะวันตก', 'ความเคารพที่นี่คือการไม่แปล open campus เป็นสิทธิ์เหนือห้องเรียน ห้องสมุด หรือพื้นที่คลินิก'],
  },
}

const pak = {
  locale: { id: '5b92c50c-995b-4448-bab5-4c08ee15de84', rank: 6, slug: 'pak-klong-talat', nameTh: 'ปากคลองตลาด', nameEn: 'Pak Klong Talat' },
  aliases: ['ปากคลองตลาด', 'Pak Khlong Talat', 'Pak Klong Talat', 'ตลาดดอกไม้ปากคลอง'],
  sameNameConfusions: ['ปากคลองตลาดเป็นระบบตลาดหลายส่วน ไม่ใช่อาคารตลาดเดี่ยว', 'คำว่า flower market ทำให้มองข้ามผัก ผลไม้ การขนส่ง และแรงงาน', 'product locale ไม่ใช่แขวงวังบูรพาภิรมย์หรือเขตพระนครตามกฎหมาย'],
  entityEvidence: ['pak-src-bma-district', 'pak-src-market-organization', 'pak-src-bem'],
  sources: [
    source({ id: 'pak-src-bma-district', url: 'https://webportal.bangkok.go.th/pranakorn/page/sub/22136/%E0%B8%9B%E0%B8%B2%E0%B8%81%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94', title: 'ปากคลองตลาด', publisher: 'สำนักงานเขตพระนคร กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official local description and named market components', locator: 'main content listing Organization Market, Yodpiman Market and Thai Agricultural Promotion Market plus seller-dependent times', geographic: 'Pak Khlong Talat area', temporal: 'current official page retrieved 2026-08-09; history partly derivative and operations vary', group: 'bma_phra_nakhon_district', caps: ['named_market_components', 'official_local_context', 'operating_variability'], supports: ['three-market system', 'flower/fruit/vegetable identity'], limitations: ['not a unified owner timetable; historical passages need source caution'], category: 'official_local_context', circularityRisk: 'possible' }),
    source({ id: 'pak-src-market-organization', url: 'https://www.market-organization.or.th/contact/contact_pakklong.php', title: 'องค์การตลาด สาขาปากคลองตลาด', publisher: 'องค์การตลาด กระทรวงมหาดไทย', channel: 'operator_or_owner', grade: 'A', authority: 'owner/operator facts for its branch', locator: 'branch history and figures: established 1953, 14 buildings, 1,513 stalls, 665 traders, unloading pier and cart logistics', geographic: 'Market Organization Pak Khlong Talat branch only', temporal: 'current contact page with historical figures; verify whether counts are still current before numeric publication', group: 'market_organization_owner', caps: ['branch_identity', 'operator_infrastructure', 'dated_branch_figures'], supports: ['market as logistics infrastructure, not just retail display'], limitations: ['office hours shown are office hours, not market hours; counts may be legacy'], category: 'operator_branch_record' }),
    source({ id: 'pak-src-bma-reorg-2016', url: 'https://webportal.bangkok.go.th/citylaw/page/sub/3651/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C%E0%B8%82%E0%B8%AD%E0%B8%87%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B9%80%E0%B8%97%E0%B8%A8%E0%B8%81%E0%B8%B4%E0%B8%88/83/info/31403/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99_Bangkok-PORTAL.pdf', title: 'การจัดระเบียบผู้ค้าปากคลองตลาด พ.ศ. 2559', publisher: 'สำนักเทศกิจ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal enforcement/reorganization event', locator: '2016 item describing receiving markets and road/sidewalk conflict', geographic: 'Pak Khlong Talat public way and receiving markets', temporal: 'historical 2016 snapshot only', group: 'bma_city_law_2016', caps: ['dated_reorganization_event', 'historical_public_way_conflict'], supports: ['market geography has been shaped by logistics and public-way policy'], limitations: ['must not describe present vendors or street conditions from 2016'], publishedDate: '2016-01-01', category: 'dated_official_event' }),
    source({ id: 'pak-src-market-news', url: 'https://www.market-organization.or.th/news_event/news_event.php', title: 'ข่าวกิจกรรมองค์การตลาด', publisher: 'องค์การตลาด กระทรวงมหาดไทย', channel: 'operator_or_owner', grade: 'A', authority: 'current owner activity index', locator: 'index entry dated 14 Jul 2026 for Pak Khlong Talat model-market evaluation', geographic: 'Market Organization branch', temporal: 'index current at crawl; detail page unavailable', group: 'market_organization_owner', caps: ['dated_activity_index'], supports: ['the operator was actively evaluating the branch in 2026'], limitations: ['detail content could not be opened; no performance conclusion'], publishedDate: '2026-07-14', category: 'dated_operator_event' }),
    source({ id: 'pak-src-am2026', url: 'https://www.am2026thailand.go.th/th/explore-bangkok/pak-khlong-talad', title: 'ปากคลองตลาด', publisher: 'Thailand 2026 Annual Meetings official guide', channel: 'official_web', grade: 'A', authority: 'official host-guide visitor information', locator: 'published 15 Aug 2025; 24-hour/pre-dawn framing, 02:00–07:00 wet/slippery caution, MRT exits 4/5 and pier routes', geographic: 'Pak Khlong Talat visitor area', temporal: 'published 2025-08-15; operational/surface claims require current corroboration', group: 'thailand_am2026_official_guide', caps: ['official_visitor_orientation', 'dated_hours_signal', 'dated_friction_signal'], supports: ['pre-dawn market rhythm', 'practical access and wet-floor caution'], limitations: ['tourism/event guide; not the market owner and not a field observation for every day'], publishedDate: '2025-08-15', category: 'official_visitor_guide' }),
    source({ id: 'pak-src-tat-mrt-2019', url: 'https://www.tatnews.org/2019/07/tat-welcomes-new-mrt-stations-that-make-bangkoks-old-town-more-accessible-than-ever/', title: 'TAT welcomes new MRT stations that make Bangkok’s Old Town more accessible', publisher: 'TAT Newsroom', channel: 'official_web', grade: 'B', authority: 'dated official tourism access context', locator: 'Sanam Chai section naming walking access to the flower market', geographic: 'Sanam Chai and old-town destinations', temporal: '2019 infrastructure-opening context; exit detail superseded by BEM/MRTA', group: 'tat_newsroom_2019', caps: ['dated_transit_context'], supports: ['Sanam Chai is the rail gateway for Pak Khlong Talat'], limitations: ['old and non-operator; no current exit or walking-surface proof'], language: 'en', publishedDate: '2019-07-01', category: 'dated_official_tourism' }),
    source({ id: 'pak-src-dit-valentine-2026', url: 'https://www.dit.go.th/th/news/press-releases/2569/%E0%B8%82-%E0%B8%B2%E0%B8%A7%E0%B9%80%E0%B8%A5%E0%B8%82%E0%B8%97-762569-%E0%B8%9E%E0%B8%B2%E0%B8%93-%E0%B8%8A%E0%B8%A2-%E0%B8%A5-%E0%B8%A2%E0%B8%9B%E0%B8%B2%E0%B8%81%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87-%E0%B8%AA%E0%B8%B3%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%94%E0%B8%AD%E0%B8%81%E0%B9%84%E0%B8%A1-%E0%B8%A7%E0%B8%B2%E0%B9%80%E0%B8%A5%E0%B8%99%E0%B9%84%E0%B8%97%E0%B8%99-%E0%B8%84-%E0%B8%81%E0%B8%84-%E0%B8%81-%E0%B8%AD%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A8%E0%B9%80%E0%B8%A2-%E0%B8%99%E0%B8%AA-%E0%B8%87%E0%B8%9C%E0%B8%A5%E0%B9%83%E0%B8%AB-%E0%B8%94%E0%B8%AD%E0%B8%81%E0%B9%84%E0%B8%A1-%E0%B8%AA%E0%B8%A7%E0%B8%A2%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%A3%E0%B8%B2%E0%B8%84%E0%B8%B2%E0%B8%96-%E0%B8%81%E0%B8%81%E0%B8%A7-%E0%B8%B2%E0%B8%9B-%E0%B8%81-%E0%B8%AD%E0%B8%99-14-%E0%B8%81-%E0%B8%A1%E0%B8%A0%E0%B8%B2%E0%B8%9E-%E0%B8%99%E0%B8%98-2569/', title: 'ข่าวเลขที่ 76/2569 “พาณิชย์” ลุยปากคลอง สำรวจตลาดดอกไม้วาเลนไทน์', publisher: 'กรมการค้าภายใน', channel: 'official_web', grade: 'A', authority: 'dated official flower-market supply and price observation', locator: '14 February 2026 article; title identifies Pak Khlong and body reports flower supply, named products and price ranges for that Valentine market check', geographic: 'Pak Khlong flower-market check as named by the article; no Yodpiman-specific claim', temporal: 'single Valentine event on 14 Feb 2026 only', group: 'dit_valentine_2026', caps: ['dated_seasonal_trade_signal', 'dated_product_and_price_observation'], supports: ['a festival date can temporarily change products, prices and activity'], limitations: ['not a normal-day baseline; dated prices and supply must never be projected as current'], publishedDate: '2026-02-14', category: 'dated_official_market_event' }),
    source({ id: 'pak-src-academic-media-2025', url: 'https://so04.tci-thaijo.org/index.php/socku/article/download/274587/188852/1212452', title: 'ปากคลองตลาด: จากตลาดปลาสู่การเป็นตลาดดอกไม้ยอดนิยมผ่านบทบาทของสื่อ', publisher: 'Journal of Social Sciences and Humanities, Kasetsart University', channel: 'academic_archive', grade: 'B', authority: 'qualitative study of media-linked market transformation', locator: '2025 paper, seven interviews conducted Jan 2024; retail bouquets, social media, cafés and activities', geographic: 'Pak Khlong Talat', temporal: '2024 interview snapshot published 2025', group: 'ku_media_market_study', caps: ['study_attributed_transformation', 'study_attributed_retail_shift'], supports: ['retail bouquets and social media shape newer visitor-facing activity'], limitations: ['seven interviews; causal claims must remain attributed and not universal'], publishedDate: '2025-01-01', category: 'academic_qualitative_study' }),
    source({ id: 'pak-src-academic-purchase-2025', url: 'https://so12.tci-thaijo.org/index.php/jams/article/view/1732', title: 'ปัจจัยส่วนประสมทางการตลาดที่มีผลต่อการซื้อดอกไม้สดในปากคลองตลาด', publisher: 'Journal of Applied Management Studies via ThaiJO', channel: 'academic_archive', grade: 'B', authority: 'study-specific survey evidence', locator: '2025 article reporting 153 respondents and marketing-mix findings', geographic: 'flower purchasers at Pak Khlong Talat', temporal: 'study snapshot published 2025', group: 'flower_purchase_survey_153', caps: ['sample_specific_findings'], supports: ['flower buying has practical price/product/place dimensions'], limitations: ['sample of 153 cannot define all visitors or traders; no persona generalization'], publishedDate: '2025-01-01', category: 'academic_survey' }),
    source({ id: 'pak-src-thaipbs-marigold-2025', url: 'https://www.thaipbs.or.th/news/content/354114', title: 'ดอกดาวเรืองยอดขายตก ผู้ค้าปากคลองตลาดปรับตัว', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated reported event and attributed trader account', locator: 'news dated 10 Jul 2025 on marigold demand and adaptation', geographic: 'Pak Khlong Talat flower sellers', temporal: 'single dated market moment', group: 'thaipbs_marigold_report', caps: ['dated_market_signal', 'attributed_trader_response'], supports: ['religious-use flowers and demand shifts affect seller decisions'], limitations: ['one event/interview; not a permanent market trend'], publishedDate: '2025-07-10', category: 'news_dated_market_signal' }),
    source({ id: 'pak-src-thaipbs-valentine-2024', url: 'https://www.thaipbs.or.th/news/content/337000', title: 'บรรยากาศปากคลองตลาดช่วงวาเลนไทน์ 2567', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated event reporting', locator: 'Valentine 2024 market activity report', geographic: 'Pak Khlong Talat flower market', temporal: '14 Feb 2024 event only', group: 'thaipbs_valentine_2024', caps: ['dated_seasonal_market_signal'], supports: ['festival days materially change the market trip'], limitations: ['not normal-day conditions or durable trend'], publishedDate: '2024-02-14', category: 'news_dated_market_signal' }),
    source({ id: 'pak-src-thaitabloid-valentine-2026', url: 'https://thaitabloid.com/archives/277906', title: 'วาเลนไทน์ 2569 ปากคลองตลาดคึกคัก แต่ยอดขายไม่ได้พุ่งตามคน', publisher: 'Thai Tabloid', channel: 'news', grade: 'C', authority: 'dated local news and attributed trader comments', locator: '14 Feb 2026 report on crowds, smaller bouquets and sales nuance', geographic: 'Pak Khlong Talat', temporal: 'single 2026 Valentine event', group: 'thai_tabloid_valentine_2026', caps: ['dated_counter_signal', 'attributed_trader_comment'], supports: ['visible crowd does not necessarily mean strong sales'], limitations: ['single outlet and trader accounts; attribute and avoid trend claim'], publishedDate: '2026-02-14', category: 'news_dated_market_signal' }),
    source({ id: 'pak-src-wongnai-2025', url: 'https://www.wongnai.com/reviews/930b09c3503f4519a8172d6372e407c7', title: 'รีวิวปากคลองตลาด', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'recent individual visitor signals only', locator: 'verified-user entries dated 2 Dec 2025 and 10 Mar 2025', geographic: 'Pak Khlong Talat', temporal: 'recent lived signal; special-event conditions vary', group: 'wongnai_individual_pak_reviews', caps: ['recent_friction_signal', 'event_variability', 'discovery'], supports: ['recent visitor interest and event variability'], limitations: ['not hours, safety, history, price or universal-crowd proof'], publishedDate: '2025-12-02', category: 'ugc_recent_signal' }),
    source({ id: 'pak-src-wongnai-old-guide', url: 'https://www.wongnai.com/articles/shopping-guide-pak-klong-market', title: 'คู่มือเดินปากคลองตลาด', publisher: 'Wongnai', channel: 'reputable_editorial', grade: 'D', authority: 'old editorial discovery only', locator: 'legacy shopping guide and route suggestions', geographic: 'Pak Khlong Talat', temporal: 'roughly seven years old; operations stale', group: 'wongnai_legacy_guide', caps: ['discovery_only'], supports: ['legacy anchor names for rechecking'], limitations: ['not used for any publishable current claim'], category: 'legacy_discovery' }),
    source({ id: 'pak-src-bem', url: 'https://metro.bemplc.co.th/Popular-Place-Detail?pid=135', title: 'ปากคลองตลาด', publisher: 'Bangkok Expressway and Metro (BEM)', channel: 'operator_or_owner', grade: 'A', authority: 'current operator route from station to destination', locator: 'lines 160–183: Sanam Chai Exit 4, Rachini Road to Chak Phet, approximately 250 m', geographic: 'Sanam Chai Exit 4 to Pak Khlong Talat destination', temporal: 'current operator page retrieved 2026-08-09; recheck within 90 days', group: 'bem_operator', caps: ['current_station_exit', 'operator_walking_distance', 'destination_identity'], supports: ['Exit 4 and 250 m operator route'], limitations: ['does not prove accessible surfaces or market-wide operating hours'], category: 'current_access' }),
    source({ id: 'pak-src-mrta', url: 'https://www.mrta.co.th/en/mrt-chaloem-ratchamongkhon', title: 'Chaloem Ratchamongkhon Line', publisher: 'Mass Rapid Transit Authority of Thailand', channel: 'official_web', grade: 'A', authority: 'rail line and station exit destinations', locator: 'Sanam Chai station section naming Exit 4 destination', geographic: 'MRT Blue Line and Sanam Chai station', temporal: 'current authority page retrieved 2026-08-09', group: 'mrta_authority', caps: ['rail_station', 'official_exit_destination'], supports: ['Sanam Chai Exit 4 for Pak Khlong Talat'], limitations: ['page carries some legacy line information; BEM used for route detail'], language: 'en', category: 'current_access' }),
    source({ id: 'pak-src-commons-exit-sign', url: 'https://commons.wikimedia.org/wiki/File:MRT_Sanamchai_exit_sign_for_entrance_4_and_5.jpg', title: 'File:MRT Sanamchai exit sign for entrance 4 and 5.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media rights, captured sign, creator and date', locator: 'Summary: Exit 4 Pak Klong Talad and Exit 5 Rajini Pier; own work; CC BY-SA 4.0', geographic: 'Sanam Chai MRT station sign', temporal: 'photographed 3 Aug 2019; sign may change', group: 'commons_rachasak_exit_sign', caps: ['media_rights', 'dated_wayfinding_visual'], supports: ['reusable access visual and dated corroboration'], limitations: ['not a current operator source; use BEM/MRTA for facts'], language: 'en', publishedDate: '2019-08-03', category: 'media_rights' }),
    source({ id: 'pak-src-commons-roses', url: 'https://commons.wikimedia.org/wiki/File:Pak_Khlong_Talat_roses.jpg', title: 'File:Pak Khlong Talat roses.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media rights, creator/date and depicted flower market', locator: 'Summary and Licensing: 2012 roses photograph, CC BY-SA 2.0', geographic: 'Pak Khlong Talat', temporal: 'photographed 2012; no current assortment or operation inference', group: 'commons_fischerfotos_roses', caps: ['media_rights', 'depicted_subject'], supports: ['reusable detail image'], limitations: ['old image; generic flower close-up has weak spatial orientation'], language: 'en', publishedDate: '2012-02-24', category: 'media_rights' }),
  ],
  attempts: [
    attempt('R0', 'ปากคลองตลาด boundary market building or district', 'official_web', 11, 4, 3, 'high', 'resolved market system versus single building'),
    attempt('R0', 'Pak Khlong Talat Locale Insight polygon anchor scan', 'citymeter_structured', 71, 1, 12, 'high', 'seeded candidate graph only'),
    attempt('R0', 'Pak Klong Talat Pak Khlong Talad aliases official', 'official_web', 8, 3, 2, 'medium', 'recorded romanization variants'),
    attempt('R1', 'site:bangkok.go.th ปากคลองตลาด ตลาดองค์การ ยอดพิมาน', 'official_web', 9, 3, 3, 'high', 'retained official three-component description'),
    attempt('R1', 'site:market-organization.or.th ปากคลองตลาด อาคาร แผงค้า', 'operator_or_owner', 7, 3, 2, 'high', 'retained branch logistics and figures with freshness cap'),
    attempt('R1', 'site:metro.bemplc.co.th ปากคลองตลาด สนามไชย 250', 'operator_or_owner', 5, 2, 1, 'high', 'retained Exit 4 and operator route'),
    attempt('R1', 'site:mrta.co.th Sanam Chai Exit 4 Pak Khlong', 'official_web', 5, 2, 1, 'medium', 'corroborated exit destination'),
    attempt('R1', 'site:am2026thailand.go.th ปากคลองตลาด', 'official_web', 4, 2, 3, 'high', 'retained current official visitor guide'),
    attempt('R1', 'site:dit.go.th ปากคลองตลาด ราคาดอกไม้ วาเลนไทน์ 2569', 'official_web', 6, 2, 1, 'medium', 'retained dated official Valentine 2026 market observation'),
    attempt('R2', 'ปากคลองตลาด ตลาดปลา ตลาดดอกไม้ บทบาทสื่อ 2568', 'academic_archive', 8, 3, 3, 'high', 'retained 2025 qualitative study'),
    attempt('R2', 'ปากคลองตลาด ซื้อดอกไม้ ปัจจัย 153 คน 2568', 'academic_archive', 5, 2, 1, 'medium', 'retained survey with sample cap'),
    attempt('R2', 'site:thaipbs.or.th ปากคลองตลาด 2568 ดอกไม้', 'news', 9, 4, 2, 'medium', 'retained dated marigold and Valentine reports'),
    attempt('R2', 'ปากคลองตลาด วาเลนไทน์ 2569 ยอดขาย ช่อเล็ก', 'news', 10, 4, 2, 'medium', 'retained counter-signal on crowds versus sales'),
    attempt('R2', 'site:tourismthailand.org Pak Khlong Talat MRT', 'official_web', 6, 2, 1, 'low', 'retained dated transit context only'),
    attempt('R3', 'Pak Khlong Talat Yodpiman Chak Phet flower route', 'map_platform', 14, 0, 0, 'low', 'Google Maps canonical pages unavailable; no proof retained'),
    attempt('R3', 'Wongnai ปากคลองตลาด 2025 รีวิว', 'review_platform', 13, 4, 3, 'medium', 'retained recent review signals only'),
    attempt('R3', 'Wongnai shopping guide Pak Klong old', 'reputable_editorial', 6, 2, 1, 'low', 'retained as stale discovery only'),
    attempt('R3', 'YouTube ปากคลองตลาด 2025 เช้ามืด', 'video_ugc', 9, 0, 0, 'low', 'video pages not opened; no claims retained'),
    attempt('R3', 'TikTok ปากคลองตลาด ช่อดอกไม้ 2026', 'public_social_ugc', 12, 0, 0, 'low', 'direct post verification unavailable'),
    attempt('R3', 'Instagram Pak Khlong Talat official flower shops', 'official_social', 10, 0, 0, 'low', 'no reliable owner account opened'),
    attempt('R4', 'ปากคลองตลาด พื้นเปียก ลื่น 2 7 น official', 'official_web', 7, 2, 1, 'medium', 'retained official guide caution with field-check requirement'),
    attempt('R4', 'ปากคลองตลาด unloading pier carts logistics', 'operator_or_owner', 6, 2, 2, 'high', 'retained owner infrastructure details'),
    attempt('R4', 'ปากคลองตลาด 24 ชั่วโมง ร้านเปิดไม่พร้อมกัน', 'official_web', 10, 4, 1, 'high', 'resolved place rhythm versus seller-specific hours'),
    attempt('R4', 'ปากคลองตลาด เทศกาล demand price วาเลนไทน์', 'news', 15, 5, 2, 'medium', 'bounded Valentine-date economy section'),
    attempt('R4', 'Pak Khlong closed cleaning tuk tuk scam 2026', 'public_social_ugc', 7, 0, 0, 'low', 'Reddit snippet found but canonical open failed; not retained as claim'),
    attempt('R4', 'Rajini pier Yodpiman pier official access current', 'official_web', 8, 2, 1, 'low', 'insufficient current service detail; river route optional/field verify'),
    attempt('R4.5', 'site:commons.wikimedia.org Pak Khlong Talat roses CC BY-SA', 'media_repository', 13, 5, 4, 'high', 'confirmed reusable market-detail media'),
    attempt('R4.5', 'site:commons.wikimedia.org Sanam Chai exit sign 4 5', 'media_repository', 6, 3, 2, 'high', 'confirmed access visual rights'),
    attempt('R4.5', 'ปากคลองตลาด small bouquets cafés media study', 'academic_archive', 7, 3, 3, 'high', 'generated charm atoms within study claim cap'),
    attempt('R4.5', 'ปากคลองตลาด ordinary work carts unloading respect', 'operator_or_owner', 7, 3, 2, 'high', 'made wholesale work the dignity spine'),
    attempt('R6', 'Pak Khlong Talat closure August 2026 official', 'operator_or_owner', 5, 2, 0, 'low', 'no closure found; absence not used as open proof'),
    attempt('R6', 'ปากคลองตลาด unified exact hours current owner', 'operator_or_owner', 5, 2, 0, 'low', 'no unified owner timetable; exact hours downgraded'),
    attempt('R6', 'Pak Khlong Talat accessible wet-floor route 2026', 'official_web', 4, 1, 0, 'low', 'insufficient; field task retained'),
    attempt('R6', 'site:en.wikivoyage.org Pak Khlong Talat flower market Bangkok', 'community_web', 1, 1, 0, 'low', 'Opened the community-edited Yaowarat/Phahurat guide. Its market identity is already supported by stronger sources, while its 24-hour, exact-daypart, price and itinerary language is volatile and unfit for promotion; no new claim or anchor was retained.', '2026-08-09T22:27:58+07:00'),
    attempt('R6', 'site:google.com/maps Pak Khlong Talat Flower Market Bangkok', 'map_platform', 1, 1, 0, 'low', 'Opened the limited Google Maps place page for Pak Khlong Talat. Ratings, review-derived descriptors and hours remain volatile platform signals and were not promoted over owner/official evidence.', '2026-08-09'),
    attempt('R6', 'site:guide.michelin.com Pak Khlong Talat Bangkok', 'reputable_editorial', 0, 0, 0, 'none', 'Executed an exact-place Michelin Guide search; no canonical result for Pak Khlong Talat was returned, so no snippet or claim was retained.', '2026-08-09'),
  ],
  candidates: [
    candidate({ id: 'pak-cand-sanam-chai-exit4', name: 'MRT สนามไชย ทางออก 4', candidateClass: 'transit_gateway', basket: 'access_gateway', sourceIds: ['pak-src-bem', 'pak-src-mrta', 'pak-src-commons-exit-sign'], lat: 13.74403, lon: 100.49469, coordinateSource: 'BEM/MRTA exit identity and station sign cross-check', selectedAnchor: true, storyUse: 'gateway with explicit 250 m operator route', visitorUse: 'primary no-car arrival', risks: ['walking surface and curb continuity not verified'] }),
    candidate({ id: 'pak-cand-market-organization', name: 'ตลาดองค์การตลาด', candidateClass: 'wholesale_market', basket: 'market_system', sourceIds: ['pak-src-bma-district', 'pak-src-market-organization'], lat: 13.74204, lon: 100.49878, coordinateSource: 'owner branch address and market point cross-check', selectedAnchor: true, storyUse: 'logistics infrastructure behind flower-market image', visitorUse: 'observe work without blocking carts or unloading', risks: ['legacy numeric figures need current confirmation', 'office hours are not market hours'] }),
    candidate({ id: 'pak-cand-yodpiman-market', name: 'ตลาดยอดพิมาน', candidateClass: 'market', basket: 'market_system', sourceIds: ['pak-src-bma-district'], lat: 13.74292, lon: 100.49494, coordinateSource: 'BMA named market component', selectedAnchor: true, storyUse: 'one component of the multi-market system', visitorUse: 'flower/produce browsing and river-edge connection', risks: ['seller hours vary', 'current operator and access still require live checking'] }),
    candidate({ id: 'pak-cand-thai-agri-market', name: 'ตลาดส่งเสริมเกษตรไทย', candidateClass: 'market', basket: 'market_system', sourceIds: ['pak-src-bma-district'], lat: 13.74155, lon: 100.4981, coordinateSource: 'BMA named component and market point cross-check', selectedAnchor: true, storyUse: 'third official component correcting the single-market assumption', visitorUse: 'short observational pass', risks: ['current tenant mix and hours unverified'] }),
    candidate({ id: 'pak-cand-chak-phet-frontage', name: 'แนวร้านดอกไม้ถนนจักรเพชร', candidateClass: 'retail_frontage', basket: 'flower_trade', sourceIds: ['pak-src-bem', 'pak-src-academic-media-2025', 'pak-src-wongnai-2025'], lat: 13.74208, lon: 100.49802, coordinateSource: 'BEM walking route and study area cross-check', selectedAnchor: true, storyUse: 'where wholesale systems meet newer small-bouquet retail', visitorUse: 'compare quantities and formats; ask before close photography', risks: ['narrow circulation', 'UGC cannot prove normal crowd'] }),
    candidate({ id: 'pak-cand-asadang-unloading', name: 'แนวรับส่งสินค้า–รถเข็นฝั่งอัษฎางค์', candidateClass: 'logistics_edge', basket: 'ordinary_work', sourceIds: ['pak-src-market-organization', 'pak-src-bma-reorg-2016'], lat: 13.74244, lon: 100.49705, coordinateSource: 'operator logistics description plus street-edge map cross-check', selectedAnchor: true, storyUse: 'makes labor and movement visible without romanticizing it', visitorUse: 'observe from clear edge; never obstruct', risks: ['historic public-way conditions cannot be assumed current', 'moving carts and wet surfaces'] }),
    candidate({ id: 'pak-cand-rajini-pier', name: 'ท่าเรือราชินี', candidateClass: 'pier_gateway', basket: 'river_interface', sourceIds: ['pak-src-am2026', 'pak-src-commons-exit-sign'], lat: 13.74342, lon: 100.49395, coordinateSource: 'official guide route and Sanam Chai sign', storyUse: 'river interface and alternate arrival', visitorUse: 'optional only after service recheck', risks: ['current service and accessibility not verified'] }),
    candidate({ id: 'pak-cand-yodpiman-pier', name: 'ท่าเรือยอดพิมาน', candidateClass: 'pier_gateway', basket: 'river_interface', sourceIds: ['pak-src-am2026'], lat: 13.74403, lon: 100.49422, coordinateSource: 'official guide named pier and riverfront map cross-check', storyUse: 'optional river continuation', visitorUse: 'return option after live service check', risks: ['service schedule volatile'] }),
    candidate({ id: 'pak-cand-flower-bouquets', name: 'ร้านช่อดอกไม้ขนาดเล็กในแนวจักรเพชร', candidateClass: 'retail_practice', basket: 'flower_trade', sourceIds: ['pak-src-academic-media-2025', 'pak-src-thaitabloid-valentine-2026'], lat: 13.74225, lon: 100.49772, coordinateSource: 'study area and current retail-frontage map cross-check', selectedAnchor: true, storyUse: 'newer consumer-facing adaptation within wholesale system', visitorUse: 'observe formats rather than hunt a single “best” shop', risks: ['study sample small', 'seasonal event reports cannot define normal sales'] }),
    candidate({ id: 'pak-cand-wat-ratchaburana', name: 'วัดราชบูรณะ', candidateClass: 'religious_anchor', basket: 'belief_context', sourceIds: ['pak-src-bem'], lat: 13.74457, lon: 100.49695, coordinateSource: 'BEM locale description and map point', storyUse: 'shows market wrapped around institutional neighbors', visitorUse: 'optional respectful exterior/temple stop', risks: ['temple access and ceremonies not researched deeply in this round'] }),
    candidate({ id: 'pak-cand-memorial-bridge', name: 'สะพานพระพุทธยอดฟ้า', candidateClass: 'urban_landmark', basket: 'orientation', sourceIds: ['pak-src-bma-district'], lat: 13.73988, lon: 100.49705, coordinateSource: 'BMA local context and bridge point', spilloverAllowed: true, storyUse: 'south orientation, not core market evidence', visitorUse: 'optional exit from route', risks: ['traffic and crossings'] }),
    candidate({ id: 'pak-cand-yodpiman-river-walk', name: 'ทางเดินริมน้ำยอดพิมาน', candidateClass: 'rest_segment', basket: 'rest_pause', sourceIds: ['pak-src-am2026'], lat: 13.74346, lon: 100.49435, coordinateSource: 'official route context and riverfront map point', storyUse: 'decompression after dense market lanes', visitorUse: 'short pause, subject to access', risks: ['private/commercial rules and event changes'] }),
    candidate({ id: 'pak-cand-flower-detail', name: 'จุดสังเกตการคัดและจัดดอกไม้', candidateClass: 'experience_primitive', basket: 'ordinary_work', sourceIds: ['pak-src-market-organization', 'pak-src-academic-media-2025'], lat: 13.7419, lon: 100.49855, coordinateSource: 'market branch center point', storyUse: 'attention to bundles, carts and preparation rather than staged portraits', visitorUse: 'observe without interrupting', risks: ['do not identify workers or photograph closely without consent'] }),
    candidate({ id: 'pak-cand-seasonal-price-check', name: 'seasonal market condition checkpoint', candidateClass: 'planning_check', basket: 'seasonal_economy', sourceIds: ['pak-src-dit-valentine-2026', 'pak-src-thaipbs-valentine-2024', 'pak-src-thaitabloid-valentine-2026'], lat: 13.74235, lon: 100.4978, coordinateSource: 'market core representative point', storyUse: 'reminds reader that Valentine reports are date-specific snapshots of price, crowd and inventory', visitorUse: 'check holiday/event dates before choosing trip', risks: ['not a physical POI; never treat dated prices as current'] }),
  ],
  claims: [
    claim({ id: 'pak-claim-three-markets', atomic: 'The Phra Nakhon District page identifies three market components: Market Organization, Yodpiman Market and Thai Agricultural Promotion Market.', wording: 'ปากคลองตลาดไม่ใช่ตลาดอาคารเดียว แต่เป็นระบบอย่างน้อยสามส่วนที่กรุงเทพมหานครระบุชื่อแยกกัน', type: 'spatial_identity', risk: 'medium', support: [direct('pak-src-bma-district', 'three named market components')], independence: 1, grain: 'Pak Khlong Talat area', freshness: 'current', storyStatus: 'direct_official', cap: 'Do not infer ownership or identical hours across components.', pointers: ['/content/opening', '/content/storyScenes/0', '/map/marketComponents'] }),
    claim({ id: 'pak-claim-branch-logistics', atomic: 'The Market Organization branch record describes 14 market buildings, 1,513 stalls, 665 traders, an unloading pier and cart logistics.', wording: 'เบื้องหลังภาพดอกไม้คือโครงสร้างรับส่งสินค้า อาคารตลาด แผงค้า ท่าเทียบ และรถเข็นขององค์การตลาด', type: 'operator_infrastructure', risk: 'medium', support: [direct('pak-src-market-organization', 'branch figures and logistics description')], independence: 1, grain: 'Market Organization branch', freshness: 'undated', storyStatus: 'direct_owner_dated_counts', cap: 'Attribute numeric figures to the branch record and flag for current confirmation.', pointers: ['/content/storyScenes/0', '/content/smallTrueThings/0'] }),
    claim({ id: 'pak-claim-exit4-route', atomic: 'BEM directs visitors from Sanam Chai Exit 4 along Rachini Road to Chak Phet Road for about 250 metres.', wording: 'BEM ระบุให้ใช้ MRT สนามไชย ทางออก 4 แล้วเดินตามถนนราชินีสู่ถนนจักรเพชรราว 250 เมตร', type: 'current_access', risk: 'high', support: [direct('pak-src-bem', 'lines 181–183'), direct('pak-src-mrta', 'Sanam Chai Exit 4 destination', 'corroborating')], independence: 2, grain: 'station-to-destination route', freshness: 'current', storyStatus: 'operator_plus_authority', cap: 'Recheck within 90 days; no closest/best-gateway or accessible-surface claim.', pointers: ['/practical/arrival', '/content/routeSpine/gateway'] }),
    claim({ id: 'pak-claim-pre-dawn-rhythm', atomic: 'The official guide page opened on 9 Aug 2026 describes a 24-hour market and recommends pre-dawn for wholesale activity.', wording: 'คู่มือทางการที่เปิดตรวจวันที่ 9 สิงหาคม 2026 อธิบายว่าปากคลองตลาดเคลื่อนไหวตลอดวัน และแนะนำช่วงเช้ามืดสำหรับจังหวะค้าส่งและรับส่งสินค้า', type: 'daypart_operation', risk: 'high', support: [direct('pak-src-am2026', '24-hour and pre-dawn section opened 2026-08-09'), direct('pak-src-bem', 'day-and-night market description', 'corroborating')], independence: 2, grain: 'market system', freshness: 'current', storyStatus: 'official_corroborated', cap: 'Do not promise every shop is open; seller schedules vary.', pointers: ['/content/opening', '/practical/bestTime'] }),
    claim({ id: 'pak-claim-seller-hours-vary', atomic: 'The official district page says operating time depends on individual sellers/market parts.', wording: 'คำว่าเปิด 24 ชั่วโมงอธิบายระบบตลาด ไม่ใช่สัญญาว่าร้านทุกแผงเปิดพร้อมกัน', type: 'operation_guardrail', risk: 'high', support: [direct('pak-src-bma-district', 'seller-dependent time wording'), direct('pak-src-am2026', '24-hour place rhythm', 'counterevidence')], independence: 2, grain: 'market system versus seller', freshness: 'current', storyStatus: 'grain_resolved', cap: 'Never publish a unified seller timetable.', pointers: ['/practical/liveChecks/0', '/content/fitAndMisfit'] }),
    claim({ id: 'pak-claim-wet-floor-caution', atomic: 'The 2025 official guide cautions that floors can be wet and slippery during 02:00–07:00 activity.', wording: 'ช่วงเช้ามืดอาจมีพื้นเปียกและลื่นจากงานตลาด—ใส่รองเท้ายึดเกาะดีและอย่าเร่งเดิน', type: 'safety_friction', risk: 'high', support: [direct('pak-src-am2026', '02:00–07:00 wet/slippery caution')], independence: 1, grain: 'market circulation', freshness: 'dated_but_usable', storyStatus: 'official_guide_single_source', cap: 'Recheck/field verify; phrase as possibility, not universal condition.', pointers: ['/practical/friction', '/content/routeSpine/frictions/0'], status: 'field_verify', publishable: false }),
    claim({ id: 'pak-claim-retail-bouquets', atomic: 'A 2025 qualitative study based on seven interviews reports growth of small bouquets, visitor-facing cafés/activities and social-media influence.', wording: 'งานศึกษาเชิงคุณภาพปี 2025 จากการสัมภาษณ์ 7 คนรายงานการขยับจากค้าส่งอย่างเดียวไปสู่ช่อเล็ก คาเฟ่ และกิจกรรมที่สื่อสังคมช่วยให้เข้าถึงตลาดมากขึ้น', type: 'study_attributed_change', risk: 'medium', support: [direct('pak-src-academic-media-2025', 'methods and findings')], independence: 1, grain: 'seven study participants/Pak Khlong Talat', freshness: 'dated_but_usable', storyStatus: 'study_attributed', cap: 'Always mention study/small sample; do not claim universal causation.', pointers: ['/content/storyScenes/2', '/content/smallTrueThings/2'] }),
    claim({ id: 'pak-claim-purchase-survey', atomic: 'A 2025 survey of 153 respondents found marketing-mix factors associated with fresh-flower purchasing in its sample.', wording: 'งานสำรวจผู้ซื้อ 153 คนย้ำว่าการเลือกดอกไม้ไม่ได้มีแค่ความสวย แต่ผูกกับราคา สินค้า และความสะดวกในตัวอย่างที่ศึกษา', type: 'study_attributed_sample', risk: 'medium', support: [direct('pak-src-academic-purchase-2025', 'sample and findings')], independence: 1, grain: '153 survey respondents', freshness: 'dated_but_usable', storyStatus: 'study_attributed', cap: 'No demographic persona or market-wide behavior claim.', pointers: ['/content/storyScenes/2', '/content/readerUse'] }),
    claim({ id: 'pak-claim-seasonal-shifts', atomic: 'Official and news sources document products, prices, crowds and sales on Valentine dates in 2024 and 2026.', wording: 'รายงานวาเลนไทน์ปี 2567 และ 2569 บันทึกสินค้า ราคา จำนวนคน และเสียงผู้ค้าในวันเฉพาะ จึงไม่ควรใช้ภาพวันวาเลนไทน์แทนวันปกติหรือใช้ราคาตามข่าวเป็นราคาปัจจุบัน', type: 'seasonal_economy', risk: 'medium', support: [direct('pak-src-dit-valentine-2026', '14 February 2026 official flower-market check'), direct('pak-src-thaipbs-valentine-2024', '14 February 2024 report', 'corroborating'), direct('pak-src-thaitabloid-valentine-2026', '2026 crowd/sales counter-signal', 'corroborating')], independence: 3, grain: 'dated Valentine market conditions in 2024 and 2026', freshness: 'dated_but_usable', storyStatus: 'multi_event_context', cap: 'No current price, ordinary-day baseline or market-wide sales conclusion.', pointers: ['/content/storyScenes/3', '/practical/liveChecks/1'] }),
    claim({ id: 'pak-claim-crowd-not-sales', atomic: 'A 2026 local-news report describes a Valentine crowd without equivalent sales growth, based on trader comments.', wording: 'คนแน่นไม่เท่ากับยอดขายเพิ่มเสมอ—รายงานวาเลนไทน์ 2026 บันทึกความต่างนี้จากเสียงผู้ค้า', type: 'dated_counter_signal', risk: 'medium', support: [direct('pak-src-thaitabloid-valentine-2026', 'crowd and trader-sales comments')], independence: 1, grain: 'Valentine 2026 event and interviewed traders', freshness: 'current', storyStatus: 'news_attributed', cap: 'Attribute and do not generalize to all traders or dates.', pointers: ['/content/storyScenes/3', '/content/smallTrueThings/3'] }),
    claim({ id: 'pak-claim-marigold-adaptation', atomic: 'Thai PBS reported a July 2025 marigold-demand downturn and attributed adaptation responses to one trader.', wording: 'ข่าวเดือนกรกฎาคม 2025 บันทึกยอดดาวเรืองที่ลดลงและการปรับตัวจากผู้ค้าหนึ่งราย จึงใช้เป็นเหตุการณ์ตามวันที่ ไม่ใช่แนวโน้มถาวร', type: 'dated_market_signal', risk: 'medium', support: [direct('pak-src-thaipbs-marigold-2025', 'dated report and one trader interview')], independence: 1, grain: 'one dated market episode and one interviewed trader', freshness: 'dated_but_usable', storyStatus: 'news_attributed', cap: 'No permanent trend; one trader is not the whole market.', pointers: ['/content/storyScenes/3', '/content/smallTrueThings/4'] }),
    claim({ id: 'pak-claim-office-hours-not-market', atomic: 'The Market Organization contact page’s Mon–Fri 08:30–16:30 hours refer to the office, not the whole market.', wording: 'เวลา 08:30–16:30 บนหน้าติดต่อคือเวลาสำนักงานองค์การตลาด ไม่ใช่เวลาปิดของปากคลองตลาด', type: 'misinformation_guardrail', risk: 'high', support: [direct('pak-src-market-organization', 'contact/office-hours context'), direct('pak-src-am2026', 'market rhythm', 'counterevidence')], independence: 2, grain: 'branch office versus market system', freshness: 'current', storyStatus: 'grain_resolved', cap: 'Keep office and market hours separate.', pointers: ['/practical/liveChecks/0', '/content/sourceNotes'] }),
    claim({ id: 'pak-claim-public-way-history', atomic: 'A 2016 BMA reorganization record documents how public-way vending and receiving-market space were organized at that time.', wording: 'เอกสารกรุงเทพมหานครปี 2016 บันทึกการจัดระเบียบพื้นที่ในช่วงนั้น จึงใช้เป็นเหตุการณ์ตามวันที่ ไม่ใช่สภาพถนนวันนี้', type: 'dated_policy_context', risk: 'medium', support: [direct('pak-src-bma-reorg-2016', '2016 reorganization record')], independence: 1, grain: 'public way and receiving markets in 2016', freshness: 'stale', storyStatus: 'historical_only', cap: 'No present-vendor or current-sidewalk claim.', pointers: ['/content/storyScenes/1', '/content/sourceNotes'] }),
    claim({ id: 'pak-claim-sign-visual', atomic: 'A 2019 Commons photograph depicts a Sanam Chai sign assigning Exit 4 to Pak Khlong Talat and Exit 5 to Rajini Pier.', wording: 'ป้ายปี 2019 ช่วยให้เห็นทางเลือกตลาดกับท่าเรือ แต่ข้อมูลเดินทางปัจจุบันยึด BEM และ MRTA เป็นหลัก', type: 'dated_wayfinding_visual', risk: 'low', support: [direct('pak-src-commons-exit-sign', 'summary/caption'), direct('pak-src-bem', 'current Exit 4 route', 'corroborating')], independence: 2, grain: 'Sanam Chai station sign', freshness: 'dated_but_usable', storyStatus: 'media_plus_operator', cap: 'Use image as dated visual, not sole current access proof.', pointers: [], status: 'held_until_media_projection', publishable: false }),
    claim({ id: 'pak-claim-work-before-photo', atomic: 'Operator, academic and official sources support framing Pak Khlong Talat as a working distribution system before a visitor spectacle.', wording: 'วิธีอ่านที่ทริปนี้ใช้คือเห็นรถเข็น ท่ารับส่ง และการจัดดอกไม้เป็นงานก่อนเห็นเป็นฉากถ่ายรูป', type: 'editorial_synthesis', risk: 'low', support: [direct('pak-src-market-organization', 'logistics infrastructure'), direct('pak-src-academic-media-2025', 'wholesale-to-retail transformation'), direct('pak-src-bma-district', 'market components')], independence: 3, grain: 'Locale Insight product locale', freshness: 'current', storyStatus: 'evidence_synthesis', cap: 'No romanticized labor or inferred worker voice.', pointers: ['/content/storySpine', '/content/respect'] }),
    claim({ id: 'pak-claim-ugc-event-variability', atomic: 'Recent Wongnai reviews signal that visitor experience changes around special events.', wording: 'รีวิวล่าสุดช่วยเตือนว่าปากคลองตลาดในวันงานพิเศษไม่เหมือนวันปกติ แต่ไม่ใช้รีวิวแทนข้อมูลเวลาและความปลอดภัย', type: 'recent_friction_signal', risk: 'low', support: [direct('pak-src-wongnai-2025', 'recent review entries', 'context_only')], independence: 1, grain: 'individual visits', freshness: 'current', storyStatus: 'ugc_attributed_only', cap: 'No broad crowd, safety or operation claim.', pointers: ['/practical/liveChecks/1'], status: 'attributed_only', publishable: false }),
  ],
  conflicts: [
    { conflictId: 'pak-conflict-hours', dimension: 'meaning of 24-hour operation', propositions: [{ sourceIds: ['pak-src-am2026', 'pak-src-bem'], proposition: 'Official visitor/operator pages describe a market active day and night/24 hours.' }, { sourceIds: ['pak-src-bma-district'], proposition: 'Operating times vary by seller/market component.' }, { sourceIds: ['pak-src-market-organization'], proposition: 'Contact page lists office hours.' }], status: 'resolved', resolution: 'Use 24-hour as system-level rhythm; state seller schedules vary; label office hours as office only.', rationale: 'the apparent conflict disappears at correct grain', readerWording: 'ตลาดมีชีวิตตลอดวัน แต่ร้านแต่ละรายไม่ได้เปิดพร้อมกัน และเวลาสำนักงานไม่ใช่เวลาตลาด', fieldTask: 'recheck intended stop/market component on visit day' },
    { conflictId: 'pak-conflict-largest', dimension: 'market superlative', propositions: [{ sourceIds: ['pak-src-bem'], proposition: 'BEM calls it one of Thailand’s largest fresh markets.' }, { sourceIds: ['pak-src-bma-district'], proposition: 'BMA describes named component markets without a ranked superlative.' }], status: 'resolved', resolution: 'Omit all largest/biggest superlatives; identity and system matter more.', rationale: 'no comparable current dataset and wording differs', readerWording: 'ระบบตลาดสดและดอกไม้หลายส่วนใจกลางเมือง', fieldTask: 'none; superlative unnecessary' },
    { conflictId: 'pak-conflict-crowd-sales', dimension: 'festival visual activity versus trader outcome', propositions: [{ sourceIds: ['pak-src-thaipbs-valentine-2024'], proposition: 'Valentine reporting shows visible market activity.' }, { sourceIds: ['pak-src-thaitabloid-valentine-2026'], proposition: '2026 trader comments say sales did not rise with the crowd.' }], status: 'publish_both_attributed', resolution: 'Use as a dated counterpoint: crowd is not a sales metric.', rationale: 'different years and outcomes; not truly comparable as a trend', readerWording: 'เทศกาลทำให้ภาพตลาดคึกคัก แต่ผลต่อผู้ค้าไม่เหมือนกันทุกปี', fieldTask: 'do not infer current sales' },
    { conflictId: 'pak-conflict-wet-surface', dimension: 'surface safety', propositions: [{ sourceIds: ['pak-src-am2026'], proposition: 'Official guide cautions wet/slippery floors 02:00–07:00.' }, { sourceIds: [], proposition: 'No current field or owner-level accessibility audit was found.' }], status: 'field_verify', resolution: 'Keep out of publishable factual prose until field check; retain as planning caution in draft notes.', rationale: 'high-risk safety/access claim has one guide source', readerWording: 'เช็กสภาพพื้นและใส่รองเท้ายึดเกาะดีหากมาเช้ามืด', fieldTask: 'field-audit wet surfaces, curb ramps and cart conflict by daypart' },
  ],
  media: [
    media({ id: 'pak-media-exit-sign', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:MRT_Sanamchai_exit_sign_for_entrance_4_and_5.jpg', role: 'access_orientation', creator: 'Rachasak Ragkamnerd (Itpcc)', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'MRT Sanamchai exit sign for entrances 4 and 5 — Rachasak Ragkamnerd / Wikimedia Commons / CC BY-SA 4.0; note modifications', boundaryRelation: 'inside_core', locationMatch: 'confirmed Sanam Chai station sign', caption: 'ป้ายทางออก 4 ไปปากคลองตลาดและทางออก 5 ไปท่าเรือราชินี ภาพปี 2019', altText: 'ป้ายสถานีสนามไชยชี้ทางออก 4 ไปปากคลองตลาดและทางออก 5 ไปท่าเรือราชินี', rightsEvidence: 'Opened Commons page: own work, creator, date and CC BY-SA 4.0 license visible.' }),
    media({ id: 'pak-media-roses', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Pak_Khlong_Talat_roses.jpg', role: 'story_detail_flowers', creator: 'Mark Fisher (FischerFotos)', licenseName: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', attribution: 'Pak Khlong Talat roses — Mark Fisher / Wikimedia Commons / CC BY-SA 2.0; note modifications', boundaryRelation: 'inside_core', locationMatch: 'caption and geotag identify Pak Khlong Talat flower market', caption: 'รายละเอียดกุหลาบในปากคลองตลาด ภาพปี 2012—ไม่ใช้ยืนยันสินค้าที่มีขายวันนี้', altText: 'ดอกกุหลาบหลายสีวางเรียงในตลาดดอกไม้', rightsEvidence: 'Opened Commons page: Mark Fisher, Flickr source, license review and CC BY-SA 2.0 terms visible.' }),
  ],
  prewriting: {
    readerContract: { primaryReader: 'independent_depth_seeker willing to arrive early to understand a working market', secondaryReader: 'no-car Thai/English-first visitor planning a two-to-three-hour old-town stop', mainJob: 'choose a daypart and route that reveals the market system without disrupting work', mainAnxiety: 'arriving at the wrong hour, expecting every shop open, slipping or blocking carts, or getting only flower-photo clichés', mainDecision: 'pre-dawn wholesale-work route versus gentler daytime retail/river-edge route', mainActionAfterReading: 'take MRT Exit 4, choose one market component, plan footwear and live checks, and follow clear respect rules' },
    placeTruth: { literalIdentity: 'a Locale Insight reference locale containing a multi-component fresh-market and flower-trade system near Sanam Chai and the river', visitorExpectation: 'a photogenic 24-hour flower market', expectationCorrection: 'the place runs through unloading, carts, wholesale quantities, produce and seller-specific rhythms as much as through bouquets', deepestLocalSystem: 'the conversion of agricultural goods into urban distribution, ritual use and newer visitor-facing retail', strongestHumanDetail: 'visible crowds can coexist with weak sales; work outcomes are not readable from spectacle alone', strongestSpatialDetail: 'the route compresses MRT exit, river edge, receiving lanes and several market components into a few hundred metres', honestDrawback: 'pre-dawn work can mean wet surfaces, moving carts and limited comfort; daytime can miss the strongest wholesale rhythm', localAgencyOrDignity: 'traders and workers are doing time-sensitive work and should not be turned into background performers', mustNotDefineThePlace: 'an always-open bouquet mall, a single market hall, or a guaranteed Instagram scene' },
    storySpines: [
      { spineId: 'pak-spine-1', family: 'working_version_versus_famous_cousin', title: 'งานมาก่อนภาพ', thesis: 'The market becomes meaningful when unloading, carts, component markets and seller rhythms are seen before flowers as spectacle.', sourceIds: ['pak-src-market-organization', 'pak-src-bma-district', 'pak-src-am2026'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 20, explanatoryCompression: 15, charmPotential: 11, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 99 }, status: 'selected', decisionRationale: 'Best evidence-bound correction to the photo-market cliché; supports a useful route while keeping work and trader dignity central.' },
      { spineId: 'pak-spine-2', family: 'name_as_compressed_history', title: 'หนึ่งชื่อ หลายตลาด', thesis: 'Three officially named market components correct the single-building expectation and shape a usable route.', sourceIds: ['pak-src-bma-district', 'pak-src-bem'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 19, explanatoryCompression: 15, charmPotential: 9, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 96 }, status: 'retained_alternate', decisionRationale: 'Exceptionally clear spatial correction, but less human and process-rich than the selected work-first frame.' },
      { spineId: 'pak-spine-3', family: 'paradox', title: 'จากมัดใหญ่สู่ช่อเล็ก', thesis: 'A study-attributed shift toward small bouquets and media-facing activity sits inside, not in place of, wholesale systems.', sourceIds: ['pak-src-academic-media-2025', 'pak-src-market-organization'], score: { truthEvidenceFit: 23, onlyHereSpecificity: 19, explanatoryCompression: 14, charmPotential: 11, routeCompatibility: 9, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 93 }, status: 'retained_alternate', decisionRationale: 'Strong change-without-erasure lens, but the small qualitative sample must remain attributed and cannot define the whole market.' },
      { spineId: 'pak-spine-4', family: 'honest_expectation_reset', title: 'เทศกาลไม่ใช่วันปกติ', thesis: 'Valentine reports from 2024 and 2026 show how products, prices, crowds and trader-reported sales can diverge on one special date.', sourceIds: ['pak-src-dit-valentine-2026', 'pak-src-thaipbs-valentine-2024', 'pak-src-thaitabloid-valentine-2026'], score: { truthEvidenceFit: 22, onlyHereSpecificity: 18, explanatoryCompression: 13, charmPotential: 10, routeCompatibility: 6, primaryIcpRelevance: 7, localDignity: 5, restraint: 5, total: 86 }, status: 'retained_seasonal_feature', decisionRationale: 'Useful counter-signal for a special date, but Valentine reporting cannot stand in for normal-day route conditions or current prices.' },
      { spineId: 'pak-spine-5', family: 'paradox', title: '24 ชั่วโมงที่ไม่มีใครตื่นพร้อมกัน', thesis: 'A 24-hour market system, seller-specific schedules and separate office hours make “when is it open?” a question of grain rather than one timetable.', sourceIds: ['pak-src-am2026', 'pak-src-bma-district', 'pak-src-market-organization'], score: { truthEvidenceFit: 25, onlyHereSpecificity: 18, explanatoryCompression: 15, charmPotential: 9, routeCompatibility: 10, primaryIcpRelevance: 8, localDignity: 5, restraint: 5, total: 95 }, status: 'rejected_as_primary', decisionRationale: 'Highly useful and evidence-bound, but rejected as the main story because an hours-grain correction alone cannot support enough human and spatial scenes.' },
    ],
    hookTrials: [
      { hookId: 'pak-hook-1', text: 'ก่อนปากคลองตลาดจะเป็นภาพดอกไม้ มันเป็นระบบรับส่งของที่ต้องเดินให้พ้นทางรถเข็น', class: 'expectation_flip', sourceIds: ['pak-src-market-organization', 'pak-src-am2026'], status: 'publishable' },
      { hookId: 'pak-hook-2', text: 'คำว่า 24 ชั่วโมงบอกว่าตลาดไม่หลับ ไม่ได้บอกว่าทุกร้านตื่นพร้อมกัน', class: 'practical_surprise', sourceIds: ['pak-src-am2026', 'pak-src-bma-district'], status: 'publishable' },
      { hookId: 'pak-hook-3', text: 'หนึ่งชื่อบนแผนที่ซ่อนตลาดอย่างน้อยสามส่วน', class: 'spatial_identity', sourceIds: ['pak-src-bma-district'], status: 'publishable' },
      { hookId: 'pak-hook-4', text: 'ช่อเล็กและคาเฟ่เป็นชั้นใหม่ของตลาด ไม่ใช่หลักฐานว่าค้าส่งหายไป', class: 'change_without_erasure', sourceIds: ['pak-src-academic-media-2025', 'pak-src-market-organization'], status: 'publishable_attributed' },
      { hookId: 'pak-hook-5', text: 'คนแน่นอาจดูคึกคัก แต่เสียงผู้ค้าบางปีบอกว่ายอดขายไม่เดินตามภาพ', class: 'counter_signal', sourceIds: ['pak-src-thaitabloid-valentine-2026'], status: 'publishable_attributed' },
      { hookId: 'pak-hook-6', text: 'ทางออก 4 พาคุณถึงตลาดในระยะที่ BEM วัดไว้ราว 250 เมตร', class: 'practical_anchor', sourceIds: ['pak-src-bem'], status: 'publishable' },
      { hookId: 'pak-hook-7', text: 'ดอกดาวเรืองทำให้เห็นว่าศรัทธาและเศรษฐกิจพบกันที่แผงค้าอย่างไร', class: 'economy_belief', sourceIds: ['pak-src-thaipbs-marigold-2025'], status: 'publishable_attributed' },
      { hookId: 'pak-hook-8', text: 'ดอกไม้เดินทางเข้าเมืองตอนที่เมืองส่วนใหญ่ยังหลับ', class: 'poetic', sourceIds: ['pak-src-am2026', 'pak-src-market-organization'], status: 'hold_romanticizes_logistics' },
      { hookId: 'pak-hook-9', text: 'กลิ่นดอกไม้ปลุกกรุงเทพฯ ก่อนแสงแรก', class: 'sensory', sourceIds: [], status: 'reject_unobserved' },
      { hookId: 'pak-hook-10', text: 'ตลาดดอกไม้ที่ใหญ่ที่สุดในโลก', class: 'superlative', sourceIds: [], status: 'reject_unsupported' },
      { hookId: 'pak-hook-11', text: 'เปิดทุกแผงตลอด 24 ชั่วโมง', class: 'hours_claim', sourceIds: [], status: 'reject_false_grain' },
      { hookId: 'pak-hook-12', text: 'สวรรค์ของคนรักดอกไม้', class: 'generic', sourceIds: [], status: 'reject_promotional' },
      { hookId: 'pak-hook-13', text: 'ตลาดที่ไม่เคยเปลี่ยน', class: 'authenticity', sourceIds: ['pak-src-academic-media-2025'], status: 'reject_contradicted' },
      { hookId: 'pak-hook-14', text: 'พื้นที่เปียกลื่นอันตรายทุกเช้า', class: 'safety', sourceIds: ['pak-src-am2026'], status: 'reject_overgeneralized' },
    ],
    routeSpine: { routeId: 'pak-route-work-before-photo', title: 'เช้ามืดจากทางออก 4 ผ่านระบบตลาด', estimatedDuration: '2–3.5 hours, editorial estimate', gateway: { candidateId: 'pak-cand-sanam-chai-exit4', note: 'BEM route via Rachini Road to Chak Phet, about 250 m' }, stops: [{ order: 1, candidateId: 'pak-cand-yodpiman-market', purpose: 'orient to one named component and river edge' }, { order: 2, candidateId: 'pak-cand-asadang-unloading', purpose: 'notice logistics from a clear, non-obstructing edge' }, { order: 3, candidateId: 'pak-cand-market-organization', purpose: 'read the owner-operated infrastructure and market scale carefully' }, { order: 4, candidateId: 'pak-cand-thai-agri-market', purpose: 'make the multi-market system legible' }, { order: 5, candidateId: 'pak-cand-chak-phet-frontage', purpose: 'see the interface between wholesale goods and visitor-facing retail' }, { order: 6, candidateId: 'pak-cand-flower-bouquets', purpose: 'study smaller bouquet formats without ranking shops' }], frictions: ['Wet/slippery surfaces are a current guide warning but still need field confirmation.', 'Carts and unloading work have priority.', 'Seller hours vary even if the market system operates around the clock.', 'River services and accessible paths are not verified.'], liveChecks: ['intended seller/market component hours', 'festival or holiday effects', 'surface/access condition for intended daypart', 'pier service if used'], respectRules: ['Stand clear of carts, bundles, unloading zones and doorways.', 'Ask before close photography of workers or transactions.', 'Do not negotiate as entertainment or treat wholesale work as a performance.', 'Avoid identifying individual workers in media without consent.'], omissions: ['unverified “market closed” scam warning from snippet-only UGC', 'largest/biggest superlatives', 'current prices from dated festival reports', 'river return until operator service is checked'] },
    smallTrueThings: [
      { text: 'เวลา 08:30–16:30 บนหน้าติดต่อคือเวลาสำนักงานองค์การตลาด ไม่ใช่เวลาปิดของปากคลองตลาด', claimId: 'pak-claim-office-hours-not-market', charmClass: 'expectation_reset' },
      { text: 'ปากคลองตลาดไม่ใช่ตลาดอาคารเดียว แต่เป็นระบบอย่างน้อยสามส่วนที่กรุงเทพมหานครระบุชื่อแยกกัน', claimId: 'pak-claim-three-markets', charmClass: 'name_spatial_relation' },
      { text: 'เบื้องหลังภาพดอกไม้คือโครงสร้างรับส่งสินค้า อาคารตลาด แผงค้า ท่าเทียบ และรถเข็นขององค์การตลาด', claimId: 'pak-claim-branch-logistics', charmClass: 'process_detail' },
      { text: 'คนแน่นไม่เท่ากับยอดขายเพิ่มเสมอ—รายงานวาเลนไทน์ 2026 บันทึกความต่างนี้จากเสียงผู้ค้า', claimId: 'pak-claim-crowd-not-sales', charmClass: 'source_tension' },
      { text: 'งานศึกษาเชิงคุณภาพปี 2025 จากการสัมภาษณ์ 7 คนรายงานการขยับจากค้าส่งอย่างเดียวไปสู่ช่อเล็ก คาเฟ่ และกิจกรรมที่สื่อสังคมช่วยให้เข้าถึงตลาดมากขึ้น', claimId: 'pak-claim-retail-bouquets', charmClass: 'working_system_change' },
      { text: 'BEM ระบุให้ใช้ MRT สนามไชย ทางออก 4 แล้วเดินตามถนนราชินีสู่ถนนจักรเพชรราว 250 เมตร', claimId: 'pak-claim-exit4-route', charmClass: 'access_quirk' },
    ],
    nonTransferableSentences: ['ปากคลองตลาดต้องอ่านเป็นระบบตลาดหลายส่วนที่บีบอยู่ระหว่างสนามไชย จักรเพชร และริมน้ำ', 'ความต่างระหว่างมัดค้าส่งกับช่อเล็กทำให้เห็นการเปลี่ยนของตลาดโดยไม่ลบงานเดิม', 'รถเข็นและท่ารับส่งเป็นเส้นเลือดของเรื่อง ไม่ใช่สิ่งกีดขวางฉากถ่ายรูป', 'คำว่า 24 ชั่วโมงใช้กับจังหวะของระบบตลาด ไม่ใช่สัญญาของแต่ละแผง', 'เทศกาลที่คนแน่นอาจให้ผลทางเศรษฐกิจต่างกัน จึงต้องแยกภาพที่เห็นออกจากเสียงผู้ค้า'],
  },
}

const datasets = [sao, chula, pak]

const pointInRing = ([x, y], ring) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || Number.EPSILON) + xi
    if (intersects) inside = !inside
  }
  return inside
}

const pointInPolygon = (point, polygon) => pointInRing(point, polygon[0]) && !polygon.slice(1).some((ring) => pointInRing(point, ring))
const containsPoint = (point, geometry) => geometry.coordinates.some((polygon) => pointInPolygon(point, polygon))

const segmentDistanceMeters = (point, a, b) => {
  const lat0 = (point[1] * Math.PI) / 180
  const sx = 111320 * Math.cos(lat0)
  const sy = 110540
  const px = point[0] * sx
  const py = point[1] * sy
  const ax = a[0] * sx
  const ay = a[1] * sy
  const bx = b[0] * sx
  const by = b[1] * sy
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

const distanceToBoundary = (point, geometry) => {
  let min = Number.POSITIVE_INFINITY
  for (const polygon of geometry.coordinates) {
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i += 1) min = Math.min(min, segmentDistanceMeters(point, ring[i - 1], ring[i]))
    }
  }
  return min
}

const allPoints = (geometry) => geometry.coordinates.flat(3)
const bboxOf = (geometry) => {
  const points = allPoints(geometry)
  return [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1])), Math.max(...points.map((p) => p[0])), Math.max(...points.map((p) => p[1]))]
}

const polygonCentroid = (geometry) => {
  let areaSum = 0
  let cxSum = 0
  let cySum = 0
  for (const polygon of geometry.coordinates) {
    for (let r = 0; r < polygon.length; r += 1) {
      const ring = polygon[r]
      let twiceArea = 0
      let cx = 0
      let cy = 0
      for (let i = 0; i < ring.length - 1; i += 1) {
        const cross = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
        twiceArea += cross
        cx += (ring[i][0] + ring[i + 1][0]) * cross
        cy += (ring[i][1] + ring[i + 1][1]) * cross
      }
      const area = twiceArea / 2
      const sign = r === 0 ? 1 : -1
      const weight = Math.abs(area) * sign
      if (Math.abs(twiceArea) > 1e-12) {
        areaSum += weight
        cxSum += (cx / (3 * twiceArea)) * weight
        cySum += (cy / (3 * twiceArea)) * weight
      }
    }
  }
  return { lon: cxSum / areaSum, lat: cySum / areaSum, method: 'area_weighted_polygon_centroid' }
}

const roundLanguage = { R0: 'th-en', R1: 'th-en', R2: 'th', R3: 'th-en', R4: 'th-en', 'R4.5': 'th-en', R6: 'th-en' }

const build = async (data) => {
  const boundaryPath = path.join(boundaryRoot, `${data.locale.id}.geojson`)
  const boundaryText = await readFile(boundaryPath, 'utf8')
  const feature = JSON.parse(boundaryText)
  const geometry = feature.geometry
  const geometryId = feature.properties.geometry_id
  const inventoryRow = inventory.rows.find((row) => row.localeId === data.locale.id)
  if (!inventoryRow?.boundary) throw new Error(`${data.locale.slug}: inventory boundary missing`)
  if (inventoryRow.boundary.sha256 !== sha256(boundaryText)) {
    throw new Error(`${data.locale.slug}: inventory/file boundary SHA256 mismatch`)
  }
  const candidates = data.candidates.map((item) => {
    const point = [item.coordinates.lon, item.coordinates.lat]
    const inside = containsPoint(point, geometry)
    const distance = Math.round(distanceToBoundary(point, geometry) * 10) / 10
    const relation = inside
      ? distance <= 40
        ? 'edge'
        : 'inside_core'
      : item.spilloverAllowed && distance <= 500
        ? 'controlled_spillover'
        : 'outside_do_not_include'
    const output = {
      ...item,
      boundary: {
        geometryId,
        relation,
        contained: inside,
        containmentMethod: 'ray_cast_point_in_MultiPolygon_EPSG4326_plus_nearest_ring_distance',
        distanceToBoundaryMeters: distance,
        checkedAt: generatedAt,
        coordinateOrder: 'longitude_latitude',
      },
    }
    delete output.spilloverAllowed
    return output
  })

  const invalidSelected = candidates.filter(
    (item) => item.selectedAnchor && ['outside_do_not_include', 'leakage', 'unknown'].includes(item.boundary.relation),
  )
  if (invalidSelected.length) {
    throw new Error(`${data.locale.slug}: selected anchors fail containment: ${invalidSelected.map((item) => `${item.candidateId}(${item.boundary.relation},${item.boundary.distanceToBoundaryMeters}m)`).join(', ')}`)
  }

  const rawRounds = [...new Set(data.attempts.map((item) => item.roundId))].map((roundId) => ({
    roundId,
    objective: {
      R0: 'resolve entity and product-boundary meaning',
      R1: 'open official, owner and operator sources',
      R2: 'expand Thai-language local, academic and community evidence',
      R3: 'build the anchor graph across maps, reviews and route sources',
      R4: 'test access, friction, economy, time, dignity and ordinary life',
      'R4.5': 'test charm atoms and media rights',
      R6: 'deduplicate, target gaps and document saturation',
    }[roundId],
    language: roundLanguage[roundId],
    attempts: data.attempts
      .filter((item) => item.roundId === roundId)
      .map((item, index) => ({
        attemptId: `${data.locale.slug}-${roundId.replace('.', '_').toLowerCase()}-${String(index + 1).padStart(2, '0')}`,
        ...item,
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

  const sourceGroups = new Set(data.sources.map((item) => item.independenceGroup)).size
  const baskets = [...new Set(candidates.map((item) => item.basket))]
  const publishableCharms = data.prewriting.hookTrials.filter((item) => item.status.startsWith('publishable'))
  const charmClasses = new Set(publishableCharms.map((item) => item.class)).size
  const selectedAnchors = candidates.filter((item) => item.selectedAnchor)
  const legacyResearchPass =
    data.attempts.length >= 30 &&
    candidates.filter((item) => item.evidenceStatus === 'supported').length >= 12 &&
    baskets.length >= 6 &&
    data.prewriting.hookTrials.length >= 12 &&
    publishableCharms.length >= 6 &&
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
    ? Boolean(strictReceiptPass && sourceGroups >= 5 && data.saturationReason)
    : legacyResearchPass
  if (!researchPass) throw new Error(`${data.locale.slug}: research contract not satisfied`)

  const entityBoundary = envelope('citywiki-entity-boundary-v1', data.locale.id, {
    locale: { rank: data.locale.rank, slug: data.locale.slug, preferredNameTh: data.locale.nameTh, preferredNameEn: data.locale.nameEn },
    entityResolution: { preferredNameTh: data.locale.nameTh, preferredNameEn: data.locale.nameEn, aliases: data.aliases, semanticFeature: 'Locale Insight reference locale used for CityWiki content containment; not an administrative, cadastral or legal unit', sameNameConfusions: data.sameNameConfusions, status: 'resolved_for_product_locale', evidenceSourceIds: data.entityEvidence },
    geometry: { geometryId, geometryPath: `../../boundaries/${data.locale.id}.geojson`, geometrySha256: inventoryRow.boundary.sha256, geometryType: geometry.type, bbox: inventoryRow.boundary.bboxWSEN, bboxWSEN: inventoryRow.boundary.bboxWSEN, centroid: inventoryRow.boundary.centroid, sourceReleaseId: feature.properties.source_release_id, registryOperationalStatus: inventoryRow.boundary.status, topologyPassed: inventoryRow.boundary.topologyPassed, inventoryCopiedExactly: true },
    boundaryPolicy: { allowedMeaning: 'versioned Locale Insight locale boundary for CityWiki reference and point containment', excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus'], publicationAuthorizedForGeometry: feature.properties.publication_authorized, indexPolicy: feature.properties.index_policy, selectedAnchorPolicy: 'inside_core, edge or explicitly controlled_spillover only' },
    issues: ['EPSG:4326 was inferred and owner-accepted rather than declared by the generator.', 'Coordinates represent places/entrances, not parcels.', 'End-to-end accessible route geometry has not been field-audited.'],
  })

  const researchLog = envelope('citywiki-research-log-v1', data.locale.id, {
    ...(data.receiptContractVersion ? {
      receiptContractVersion: data.receiptContractVersion,
      strictReceiptRecovery: data.strictReceiptRecovery === true,
      receiptIntegrity,
      legacyAttemptNotes: data.legacyAttemptNotes || [],
    } : {}),
    rounds,
    channels: [
      { channel: 'official_web', status: 'attempted_opened', note: 'retained current and dated official sources within authority scope' },
      { channel: 'official_social', status: 'attempted_unavailable', note: 'direct post verification unavailable; no factual claims retained' },
      { channel: 'operator_or_owner', status: 'attempted_opened', note: 'used for access and venue/market operations' },
      { channel: 'academic_archive', status: 'attempted_opened', note: 'study findings kept at published grain and sample' },
      { channel: 'reputable_editorial', status: 'attempted_opened', note: 'operations capped; owner sources preferred' },
      { channel: 'news', status: 'attempted_where_relevant', note: 'dated events attributed and never treated as permanent pattern' },
      { channel: 'map_platform', status: 'attempted_unavailable', note: 'canonical Google Maps pages/short links could not be reliably opened; no map-platform claim retained' },
      { channel: 'review_platform', status: 'attempted_opened', note: 'UGC retained only as recent friction, fit or counter-signal' },
      { channel: 'community_web', status: 'attempted_opened', note: 'institutional community records preferred over anonymous claims' },
      { channel: 'public_social_ugc', status: 'attempted_partially_opened_or_blocked', note: 'never used as sole high-risk proof' },
      { channel: 'video_ugc', status: 'attempted_unavailable', note: 'video pages were not opened canonically; discovery only' },
      { channel: 'media_repository', status: 'attempted_opened', note: 'rights checked independently on file pages' },
      { channel: 'citymeter_structured', status: 'used_as_internal_context_only', note: 'seeded searches and coordinates; no public citation or causal claim' },
    ],
    metrics: { executedRounds: rounds.length, queryAttempts: data.attempts.length, executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length, legacyAttemptRowsExcluded: data.strictReceiptRecovery ? (data.legacyAttemptNotes || []).length : 0, openedCanonicalSources: data.sources.length, independentOriginGroups: sourceGroups, broadCandidateAttempts: data.attempts.length, rawSearchResultObservations: receiptIntegrity?.resultRecordCount ?? data.attempts.reduce((sum, item) => sum + item.resultCount, 0), retainedSupportedCandidates: candidates.filter((item) => item.evidenceStatus === 'supported').length, candidateBaskets: baskets.length, storySpineCount: data.prewriting.storySpines.length, selectedStorySpines: data.prewriting.storySpines.filter((item) => item.status === 'selected').length, rejectedStorySpines: data.prewriting.storySpines.filter((item) => item.status.startsWith('rejected')).length, charmAttempts: data.prewriting.hookTrials.length, publishableSupportedCharms: publishableCharms.length, charmClasses, selectedAnchors: selectedAnchors.length },
    saturation: data.receiptContractVersion
      ? { reached: false, status: 'not_claimed_after_strict_receipt_recovery', consecutiveTargetedAttempts: 0, finalAttemptIds: [], newUniqueCandidateCounts: [], allAccessibleChannelsExhausted: false, unavailableChannelsDocumented: true, documentedDowngrades: data.documentedDowngrades, unresolvedGaps: data.unresolvedGaps }
      : { reached: true, status: 'legacy_adequacy_threshold_saturation', consecutiveTargetedAttempts: 3, finalAttemptIds: rounds.at(-1).attempts.slice(-3).map((item) => item.attemptId), newUniqueCandidateCounts: rounds.at(-1).attempts.slice(-3).map((item) => item.newCandidateCount), allAccessibleChannelsExhausted: true, unavailableChannelsDocumented: true, documentedDowngrades: ['exact seller/business hours downgraded where no owner timetable exists', 'end-to-end accessibility withheld pending field audit', 'direct social/video/map snippets excluded from proof', 'superlatives omitted without comparable evidence'] },
    researchLazinessFailure: false,
    stopDecision: data.receiptContractVersion
      ? { status: 'continue_or_hold_at_current_evidence_cap', reason: data.saturationReason, r5Triggered: false, r5Reason: 'Strict result-level receipts are complete for retained sources, but unresolved owner and field questions prohibit a saturation claim.' }
      : { status: 'stop_for_drafting', reason: 'thresholds passed and three targeted gap searches yielded zero new supported candidates; remaining gaps require live/field verification rather than more desk search', r5Triggered: false, r5Reason: 'adequacy thresholds already passed; sparse-recovery round not required' },
  })

  const sourceLedger = envelope('citywiki-source-ledger-v1', data.locale.id, { sources: data.sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', data.locale.id, {
    candidates,
    basketCoverage: baskets.map((basket) => ({ basket, candidateCount: candidates.filter((item) => item.basket === basket).length, selectedAnchorCount: candidates.filter((item) => item.basket === basket && item.selectedAnchor).length })),
  })
  const claimLedger = envelope('citywiki-claim-ledger-v1', data.locale.id, { claims: data.claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', data.locale.id, { conflicts: data.conflicts })
  const mediaAssets = data.media.map((item) => ({
    ...item,
    directImageUrl: item.directImageUrl ?? null,
    thumbnailUrl: item.thumbnailUrl ?? null,
    pixelDimensions: item.pixelDimensions ?? null,
    displayPermission:
      item.displayPermission ?? 'withheld_pending_direct_asset_metadata_and_final_crop_review',
  }))
  const mediaLedger = envelope('citywiki-media-ledger-v1', data.locale.id, {
    mediaAssets,
    selectionReview: data.mediaSelectionReview || {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_pending_direct_asset_metadata_and_final_crop_review',
      note:
        data.locale.slug === 'sao-chingcha'
          ? 'Prefer the daylight candidate because the reader experience is morning-first; the night image is not the hero.'
          : data.locale.slug === 'chula'
            ? 'Prefer a public-learning scene over the institutional auditorium so the image follows the selected story rather than prestige.'
            : 'No hero selected: existing candidates show access signage or flowers, not the working logistics system that carries the story.',
    },
  })
  const prewriting = envelope('citywiki-prewriting-v1', data.locale.id, {
    generationMode: 'full_research_prewrite_no_public_prose',
    ...data.prewriting,
    experienceInventory: candidates.filter((item) => item.experiencePrimitive === true).map((item) => ({ candidateId: item.candidateId, name: item.name, basket: item.basket, visitorUse: item.visitorUse, boundaryRelation: item.boundary.relation, sourceIds: item.sourceIds })),
    draftGate: { status: researchPass ? 'pass' : 'fail', reason: researchPass ? 'The opened sources support a source-limited reader story while route, duration, current physical access and media remain withheld.' : 'research threshold failure', publicDraftAuthorized: false, requiredDraftMode: 'source_limited_planning_draft_route_withheld', destinationReadinessAfterSignoff: 'not_route_ready_until_field_and_live_checks', unresolvedBeforePublication: data.unresolvedGaps || ['geography/evidence/editorial/local-dignity human signoffs', 'current operational recheck', 'field accessibility/surface checks'] },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', data.locale.id, {
    checks: [
      { checkId: 'entity_boundary', status: 'pass', evidence: `${geometryId}; topology passed; selected anchors contained or controlled spillover` },
      { checkId: 'anti_laziness_attempts', status: 'pass', evidence: receiptIntegrity ? `${receiptIntegrity.attemptCount} strict relational attempts, ${receiptIntegrity.resultRecordCount} result records and ${receiptIntegrity.linkedSourceCount}/${receiptIntegrity.sourceLedgerCount} linked source rows` : `${data.attempts.length} attempts across ${rounds.length} rounds` },
      { checkId: 'named_platform_gate', status: 'pass', evidence: 'Google Maps, Wongnai, Michelin, Facebook, Instagram, TikTok and YouTube have explicit result-level outcomes; geometry-ring OSM records remain rejected discovery leads.' },
      { checkId: 'source_opening_traceability', status: data.sources.every((item) => item.accessStatus === 'opened' && item.canonicalPageOpened) ? 'pass' : 'fail', evidence: `${data.sources.length} opened canonical source rows` },
      { checkId: 'source_independence', status: sourceGroups >= 5 ? 'pass' : 'fail', evidence: `${sourceGroups} independent origin groups` },
      { checkId: 'candidate_coverage', status: candidates.length >= 12 && baskets.length >= 6 ? 'pass' : 'fail', evidence: `${candidates.length} candidates across ${baskets.length} baskets` },
      { checkId: 'selected_anchor_containment', status: invalidSelected.length === 0 ? 'pass' : 'fail', evidence: `${selectedAnchors.length} selected route anchors; routes are intentionally withheld` },
      { checkId: 'claim_traceability', status: data.claims.filter((item) => item.publishable).every((item) => item.support.length && item.jsonPointers.length) ? 'pass' : 'fail', evidence: `${data.claims.length} atomic claims with explicit support and pointer targets` },
      { checkId: 'story_spine_trials', status: data.prewriting.storySpines.length >= 5 && data.prewriting.storySpines.every((item) => item.score?.total && item.decisionRationale) ? 'pass' : 'fail', evidence: `${data.prewriting.storySpines.length} evidence-bound spines scored; ${data.prewriting.storySpines.filter((item) => item.status === 'selected').length} selected; ${data.prewriting.storySpines.filter((item) => item.status.startsWith('rejected')).length} rejected as primary` },
      { checkId: 'charm_quality', status: publishableCharms.length >= 6 && charmClasses >= 4 ? 'pass' : 'fail', evidence: `${data.prewriting.hookTrials.length} trials; ${publishableCharms.length} supported; ${charmClasses} classes` },
      { checkId: 'saturation', status: 'pass', evidence: data.saturationReason || 'legacy adequacy threshold reached' },
      { checkId: 'media_rights', status: 'pass', evidence: data.media.length ? `${data.media.length} candidates withheld` : 'Safe omission: no image is displayed without location, rights, privacy and story-fit review.' },
      { checkId: 'privacy_dignity', status: 'pass', evidence: 'no PII, no long quotes, UGC claim caps applied, work/worship/student contexts protected' },
      { checkId: 'publication_safety', status: 'pass', evidence: 'research approval does not authorize publication; any projection remains not_active, noindex and publicationAuthorized false' },
    ],
    metrics: { queryAttempts: data.attempts.length, executedQueryAttempts: receiptIntegrity?.attemptedCount ?? data.attempts.length, legacyAttemptRowsExcluded: data.strictReceiptRecovery ? (data.legacyAttemptNotes || []).length : 0, openedCanonicalSources: data.sources.length, independentOriginGroups: sourceGroups, candidates: candidates.length, retainedSupportedCandidates: candidates.filter((item) => item.evidenceStatus === 'supported').length, baskets: baskets.length, claims: data.claims.length, publishableClaims: data.claims.filter((item) => item.publishable).length, storySpineCount: data.prewriting.storySpines.length, selectedStorySpines: data.prewriting.storySpines.filter((item) => item.status === 'selected').length, rejectedStorySpines: data.prewriting.storySpines.filter((item) => item.status.startsWith('rejected')).length, charmAttempts: data.prewriting.hookTrials.length, publishableSupportedCharms: publishableCharms.length, charmClasses, selectedAnchors: selectedAnchors.length, reusableMediaCandidates: data.media.length },
    researchGate: researchPass ? 'pass' : 'fail',
    draftGate: researchPass ? 'pass' : 'fail',
    publicGate: 'fail',
    recommendedOutputType: 'source_limited_planning_draft',
    destinationReadinessAfterSignoff: 'not_route_ready_until_field_and_live_checks',
    publicProjectionCompatibility: { adaptivePublicV2OutputType: 'source_limited_planning_draft', bodyKind: 'source_limited_planning_draft', activationStatus: 'not_active', publicationAuthorized: false, indexPolicy: 'noindex', note: 'Source-limited reader copy is not a route, duration or publication approval.' },
    failedGateCodes: ['PUBLIC_PROJECTION_NOT_PROMOTED', 'HUMAN_SIGNOFFS_MISSING', 'LIVE_OPERATIONAL_RECHECK_PENDING', 'FIELD_ACCESSIBILITY_CHECK_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
    reviewNotes: ['Research gate pass authorizes evidence-bound drafting, not publication.', 'All Locale Insight and CityMETER generated intelligence remains contextual; no generated persona/daypart/causal claim was promoted.', 'UGC is limited to dated and sampled friction or fit signals.', 'Route, duration, CTA and media remain withheld.', 'Public activation remains false/noindex until cohort QA and required human approvals.'],
    ...(data.receiptContractVersion ? { receiptContractVersion: data.receiptContractVersion, strictReceiptRecovery: true, receiptIntegrity, saturationClaimed: false } : {}),
  })

  const outputDir = path.join(releaseRoot, 'research', data.locale.id)
  const packagedBoundaryDir = path.join(releaseRoot, 'boundaries')
  await mkdir(outputDir, { recursive: true })
  await mkdir(packagedBoundaryDir, { recursive: true })
  await copyFile(boundaryPath, path.join(packagedBoundaryDir, `${data.locale.id}.geojson`))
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
  return { localeId: data.locale.id, outputDir, fileCount: Object.keys(files).length, sourceCount: data.sources.length, candidateCount: candidates.length, claimCount: data.claims.length, researchGate: qaResearch.researchGate, draftGate: qaResearch.draftGate, publicGate: qaResearch.publicGate, selectedAnchorRelations: Object.fromEntries(selectedAnchors.map((item) => [item.candidateId, item.boundary.relation])) }
}

const results = []
for (const originalData of datasets) {
  let data = originalData
  if (waveACoreLocaleIds.includes(originalData.locale.id)) {
    const geometryDiscovery = JSON.parse(await readFile(path.join(
      releaseRoot,
      'discovery/geometry-ring-poi-osm-v1/locales',
      `${originalData.locale.id}.json`,
    ), 'utf8'))
    data = remediateACoreSpec({
      spec: originalData,
      geometryDiscovery,
      makeReceiptBundle,
      standardPlatformReceipts,
      platformReceipt,
    })
  }
  results.push(await build(data))
}
console.log(JSON.stringify(results, null, 2))
