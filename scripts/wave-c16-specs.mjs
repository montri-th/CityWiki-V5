import { getC16EditorialTrials } from './wave-c16-editorial-trials.mjs'

const reopenedAt = '2026-08-10'

const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic,
  temporal, group, caps, supports, limitations, publishedDate = null,
  language = 'th', category = 'place_evidence', receiptOrigin = 'live_direct_open',
  receiptDisposition = 'selected_source', publicProjectionEligible = true,
}) => ({
  sourceId: id,
  canonicalUrl: url,
  title,
  publisher,
  channel,
  grade,
  retrievedAt: reopenedAt,
  accessStatus: 'opened',
  canonicalPageOpened: true,
  authorityScope: authority,
  evidenceLocator: locator,
  geographicScope: geographic,
  temporalScope: temporal,
  independenceGroup: group,
  circularityRisk: 'none',
  claimCaps: caps,
  supports,
  limitations,
  publishedDate,
  language,
  sourceCategory: category,
  receiptOrigin,
  receiptDisposition,
  publicProjectionEligible,
})

const support = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const claim = ({ id, th, type, sources, grain, cap, risk = 'low', freshness = 'stable' }) => ({
  claimId: id,
  atomicClaim: th,
  publicWording: th,
  claimType: type,
  risk,
  support: sources,
  geographicGrain: grain,
  freshnessStatus: freshness,
  storyEvidenceStatus: 'supported_for_evidence_bound_public_wording',
  claimCap: cap,
  jsonPointers: ['/pending-public-projection'],
  status: 'publishable',
  publishable: true,
})

const blocked = ({ query, channel, outcome, accessOutcome = 'blocked_dynamic_or_login', platform = null }) => ({
  query,
  channel,
  platform,
  accessOutcome,
  resultRecords: [],
  outcome,
})

const rejected = ({ query, channel, url, disposition, reason, outcome, platform = null }) => ({
  query,
  channel,
  platform,
  accessOutcome: 'opened_results',
  resultRecords: [{
    resultUrl: url,
    finalUrl: url,
    disposition,
    rejectionReason: reason,
    candidateIds: [],
    claimIds: [],
    receiptOrigin: 'live_direct_open',
    verifiedAt: reopenedAt,
  }],
  outcome,
})

const standardPlatformAttempts = (label, overrides = {}) => [
  blocked({ query: `\"${label}\" Google Maps current listing`, channel: 'map_platform', platform: 'Google Maps', accessOutcome: 'blocked_dynamic_or_login', outcome: overrides.google || 'The platform attempt did not yield a stable canonically readable result; no review, hour, coordinate, accessibility or route claim is reconstructed.' }),
  blocked({ query: `\"${label}\" Wongnai`, channel: 'review_platform', platform: 'Wongnai', accessOutcome: 'no_results', outcome: overrides.wongnai || 'No additional canonically readable result was retained for factual support.' }),
  blocked({ query: `\"${label}\" Michelin`, channel: 'review_platform', platform: 'Michelin', accessOutcome: 'no_results', outcome: 'No exact result suitable for a factual place, quality or operation claim was retained.' }),
  blocked({ query: `\"${label}\" Facebook official`, channel: 'official_social', platform: 'Facebook', outcome: overrides.facebook || 'Direct governance and currentness could not be validated in the research environment; search snippets were excluded.' }),
  blocked({ query: `\"${label}\" Instagram`, channel: 'public_social_ugc', platform: 'Instagram', accessOutcome: 'no_results', outcome: 'No canonically readable exact result suitable for factual support was retained.' }),
  blocked({ query: `\"${label}\" TikTok`, channel: 'video_ugc', platform: 'TikTok', accessOutcome: 'no_results', outcome: 'No canonically readable exact result suitable for factual support was retained.' }),
  blocked({ query: `\"${label}\" YouTube`, channel: 'video_ugc', platform: 'YouTube', accessOutcome: 'no_results', outcome: overrides.youtube || 'No directly readable result was retained as factual support; snippets and dated videos were excluded.' }),
]

const channelCoverageAttempts = (label) => [
  blocked({ query: `CityMETER structured record \"${label}\"`, channel: 'citymeter_structured', accessOutcome: 'no_results', outcome: 'The structured-input pass yielded no additional claim-ready place evidence with public provenance; the locale label and boundary remain contextual search controls only.' }),
  blocked({ query: `site:go.th \"${label}\" additional official record`, channel: 'official_web', accessOutcome: 'no_results', outcome: 'No additional canonically readable official page expanded the retained authority scope.' }),
  blocked({ query: `\"${label}\" official Facebook admin access`, channel: 'official_social', platform: 'Facebook', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The governance and current-access check could not be completed through the dynamic/login surface; snippets were excluded.' }),
  blocked({ query: `\"${label}\" operator owner current access`, channel: 'operator_or_owner', accessOutcome: 'no_results', outcome: 'No directly governed operator or owner page with current threshold, hours and worship conditions was retained.' }),
  blocked({ query: `\"${label}\" site:ac.th OR site:tci-thaijo.org`, channel: 'academic_archive', accessOutcome: 'no_results', outcome: 'No additional canonically readable academic record added a distinct claim beyond the opened dossier sources.' }),
  blocked({ query: `\"${label}\" long-form editorial`, channel: 'reputable_editorial', accessOutcome: 'no_results', outcome: 'No additional attributable editorial page with sufficient evidence locators was retained.' }),
  blocked({ query: `\"${label}\" ข่าว 2568 2569`, channel: 'news', accessOutcome: 'no_results', outcome: 'No additional dated news page was retained for an operational, access or recurring-activity claim.' }),
  blocked({ query: `\"${label}\" OpenStreetMap exact place`, channel: 'map_platform', platform: 'OpenStreetMap', accessOutcome: 'no_results', outcome: 'No map result was promoted into a coordinate, route, entrance or accessibility assertion.' }),
  blocked({ query: `\"${label}\" Tripadvisor review`, channel: 'review_platform', platform: 'Tripadvisor', accessOutcome: 'no_results', outcome: 'No review-platform result was retained as factual support for quality, hours or access.' }),
  blocked({ query: `\"${label}\" Pantip community account`, channel: 'community_web', platform: 'Pantip', accessOutcome: 'no_results', outcome: 'No canonically readable community account with verifiable scope and date was retained.' }),
  blocked({ query: `\"${label}\" public post X`, channel: 'public_social_ugc', platform: 'X', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The public-social surface did not yield a canonically readable, governable result; snippets were excluded.' }),
  blocked({ query: `\"${label}\" Vimeo recent`, channel: 'video_ugc', platform: 'Vimeo', accessOutcome: 'no_results', outcome: 'No exact, dated video with independently verifiable place and claim scope was retained.' }),
  blocked({ query: `\"${label}\" Wikimedia Commons exact file`, channel: 'media_repository', platform: 'Wikimedia Commons', accessOutcome: 'no_results', outcome: 'No exact file passed rights, original-file, pixel, camera-location, boundary, privacy, dignity, crop and story-fit review together.' }),
  blocked({ query: `\"${label}\" alternate Thai spelling`, channel: 'search_engine', accessOutcome: 'no_results', outcome: 'Alias expansion returned no additional canonical origin suitable for the evidence ledger.' }),
  blocked({ query: `\"${label}\" address district owner`, channel: 'search_engine', accessOutcome: 'no_results', outcome: 'The address-and-owner expansion did not resolve any remaining threshold or entity question.' }),
  blocked({ query: `\"${label}\" current entrance crossing toilet`, channel: 'search_engine', accessOutcome: 'no_results', outcome: 'The practical-access expansion produced no direct, current source for entrance, crossing, toilet, seating or return conditions.' }),
]

const commonLimitations = [
  'ไม่มีเส้นทางหรือระยะเวลา เพราะทางเข้า ทางข้าม สภาพพื้น และทางกลับยังไม่ได้ตรวจครบจากต้นทางถึงปลายทาง',
  'เวลาเปิดและเงื่อนไขเข้าอาจเปลี่ยนได้; ควรเช็กกับวัดหรือผู้ดูแลก่อนเดินทาง',
]

const templeRespect = [
  'ให้การสักการะ พิธี ป้ายปัจจุบัน และผู้ดูแลกำหนดสิทธิ์เข้าและระยะของผู้มาเยือน',
  'ไม่ถ่ายใบหน้า พิธี หรือผู้ปฏิบัติงานใกล้ ๆ โดยไม่ขอความยินยอม',
  'อ่านประวัติศาสตร์และศิลปะโดยไม่ลดศาสนสถานที่ยังมีชีวิตให้เป็นฉากหรือวัตถุสะสม',
]

const templeReaderSafety = {
  wch: {
    limitations: [
      'ยังไม่มีเส้นทางวัดราชโอรสาราม เพราะทางเข้า ทางข้าม ระดับพื้น และทางกลับของธรณีนี้ยังไม่ได้ตรวจต่อเนื่อง',
      'ชื่อเดิมวัดจอมทองและประวัติการอนุรักษ์ไม่ใช่เวลาเปิด; ก่อนเดินทางให้ตรวจป้ายหรือถามผู้ดูแลวัดราชโอรสาราม',
    ],
    respect: [
      'ที่วัดราชโอรสาราม ให้พิธี ป้ายปัจจุบัน และผู้ดูแลกำหนดประตูที่ใช้กับระยะของผู้มาเยือน',
      'ก่อนถ่ายที่วัดราชโอรสาราม ให้ขอความยินยอมจากบุคคลในเฟรม และเว้นกล้องจากพิธีที่กำลังดำเนินอยู่',
      'ใช้ชื่อวัดจอมทองในบริบทประวัติศาสตร์ โดยไม่ลดวัดราชโอรสารามที่ยังมีชีวิตให้เป็นฉาก',
    ],
  },
  wbn: {
    limitations: [
      'ยังไม่มีเส้นทางเข้าพระอุโบสถวัดบางขุนเทียนนอก เพราะธรณี ทางข้าม สภาพพื้น และทางกลับยังไม่ได้ตรวจต่อเนื่อง',
      'วิทยานิพนธ์บันทึกสภาพภาพในปี 2549 ไม่ใช่สภาพวันนี้; ก่อนเดินทางต้องถามวัดเรื่องเวลาเข้าและพื้นที่ศักดิ์สิทธิ์',
    ],
    respect: [
      'ที่วัดบางขุนเทียนนอก ให้การสักการะกับการอนุรักษ์มาก่อนการดูหรือถ่ายภาพบานหน้าต่าง',
      'อย่าใช้ภาพประวัติศาสตร์เป็นป้ายเรียกคนปัจจุบัน หรือเปลี่ยนความต่างให้เป็นสิ่งแปลกตา',
      'คงคำว่า “อาจ” และชื่อผู้วิจัยไว้กับข้อเสนอเรื่องช่วงเวลาและความสัมพันธ์ทางศิลปะ',
    ],
  },
  r9: {
    limitations: [
      'ยังไม่มีเส้นทางวัดพระราม 9 กาญจนาภิเษก เพราะจุดมาถึง ทางข้าม ระดับพื้น และทางกลับยังไม่ได้ตรวจต่อเนื่อง',
      'บัญชีเขตและบันทึกกิจกรรมที่มีวันที่ไม่ใช่เวลาเปิดวันนี้; ให้ตรวจประกาศล่าสุดของวัดก่อนเดินทาง',
    ],
    respect: [
      'ที่วัดพระราม 9 กาญจนาภิเษก ให้ประกาศกิจกรรม พิธี และผู้ดูแลกำหนดเวลาเข้ากับระยะของผู้มาเยือน',
      'ไม่ถ่ายใบหน้า ผู้สักการะ หรือกิจกรรมชุมชนใกล้ ๆ โดยไม่ขอความยินยอม',
      'แยกเจตนาบ้าน–วัด–โรงเรียนออกจากผลที่เกิดจริงกับคนในพื้นที่',
    ],
  },
  wps: {
    limitations: [
      'ยังไม่มีเส้นทางจากสถานีวัดพระศรีมหาธาตุถึงธรณีวัด เพราะทางออก ลิฟต์ ทางข้าม ระดับพื้น และทางกลับยังไม่ได้ตรวจต่อเนื่อง',
      'เวลาระบบรถไฟไม่ใช่เวลาเปิดวัด; ให้ตรวจพิธี ป้าย และผู้ดูแลวัดพระศรีมหาธาตุก่อนเดินทาง',
    ],
    respect: [
      'ที่วัดพระศรีมหาธาตุ ให้พิธี ป้ายปัจจุบัน และผู้ดูแลกำหนดประตูเข้ากับระยะของผู้มาเยือน ไม่ใช่เวลาระบบรถไฟ',
      'ไม่ถ่ายใบหน้า ผู้สักการะ หรือพิธีใกล้ ๆ โดยไม่ขอความยินยอม',
      'วางการตีความการเมืองไว้ข้างชีวิตทางศาสนา โดยระบุเจ้าของความเห็นทุกครั้ง',
    ],
  },
}

const makePrewriting = ({ prefix, truth, claims, respect = templeRespect }) => {
  const editorialTrials = getC16EditorialTrials(prefix)
  const trueThings = editorialTrials.hooks.filter((row) => !String(row.status).startsWith('rejected')).slice(0, 6).map((row, index) => ({
    smallTrueThingId: `${prefix}-truth-${index + 1}`,
    text: row.text,
    claimId: row.supportingClaimIds[0],
    class: row.class,
    status: 'publishable_supported',
  }))
  return {
    placeTruth: {
      oneSentence: truth,
      strongestDetail: trueThings[0]?.text || truth,
      counterTruth: 'เรื่องที่ซื่อสัตย์ต้องสั้นลงเมื่อเวลาเข้า ทางข้าม และเงื่อนไขการสักการะยังไม่ยืนยัน',
      localAgency: 'ผู้สักการะ พระ ผู้ดูแล คนทำงาน และผู้อยู่อาศัยกำหนดจังหวะของสถานที่ก่อนความสะดวกของผู้มาเยือน',
    },
    readerContract: {
      primaryAudience: 'นักเดินทางอิสระแบบไม่ใช้รถที่อยากเข้าใจสถานที่ก่อนตัดสินใจ',
      secondaryAudience: 'คนมีเวลาจำกัดหรือข้อจำกัดด้านการเดินที่ต้องรู้สิ่งซึ่งยังตรวจไม่ครบ',
      decisionPromise: 'ให้ตัวตน เหตุผลที่น่าสนใจ และขอบเขตความรู้โดยไม่แต่งเส้นทางหรือรับรองการเข้า',
      misfit: 'ไม่ใช่เช็กลิสต์ ไม่รับรองเวลา ความสะดวก หรือการถ่ายภาพ',
    },
    routeSpine: {
      thesis: 'withheld_until_arrival_crossing_return_and_current_access_are_evidenced',
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'current threshold, access, crossing and return evidence missing',
    },
    smallTrueThings: trueThings,
    nonTransferableSentences: trueThings.map((row) => row.text),
    storySpines: editorialTrials.spines,
    hookTrials: editorialTrials.hooks,
    respectChecklist: respect,
  }
}

export const specs = []

// Liap Klong Song: evidence pack only. The label currently spans road, sois and project segments.
{
  const id = '2f3840f8-045a-4d5f-8b3d-98ab677597f7'
  const sources = [
    source({ id: 'lks-src-road-project', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=18129&r=site%2Fprojectview', title: 'โครงการพัฒนาถนนสวย ถนนเลียบคลองสอง เขตคลองสามวา ปี 2568', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal project title, responsible office, target length and reported work', locator: 'project ID 18129: title, Khlong Sam Wa responsibility, 3.5 km target and 2024–2025 monthly reports', geographic: 'named road project in Khlong Sam Wa; not a visitor district or full label definition', temporal: '2024–2025 project reporting reopened 2026-08-10', group: 'bma_policy_tracking_18129', caps: ['dated_project_scope', 'named_road_usage'], supports: ['municipal use of the road name', '3.5 km project target'], limitations: ['does not prove every part is currently clear, safe or walkable'] }),
    source({ id: 'lks-src-small-project', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=8883&r=site%2Fprojectview', title: 'โครงการปรับปรุงถนนเลียบคลองสอง ช่วงลำรางตาเชยถึงถนนหทัยราษฎร์', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal segment project and length', locator: 'project ID 8883: Lam Rang Ta Choei–Hathai Rat segment, 0.13 km, reported complete', geographic: 'one named road segment only', temporal: 'dated project record reopened 2026-08-10', group: 'bma_policy_tracking_8883', caps: ['dated_segment_scope'], supports: ['one separately scoped 0.13 km improvement segment'], limitations: ['not the whole road, canal, set of sois or reader-facing area'] }),
    source({ id: 'lks-src-health64', url: 'https://webportal.bangkok.go.th/healthcenter64/index?cover=1', title: 'ศูนย์บริการสาธารณสุข 64 คลองสามวา', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'current municipal facility identity and address wording', locator: 'homepage address: 1 Soi Liap Khlong Song 10, Bang Chan, Khlong Sam Wa', geographic: 'one facility address', temporal: 'live page reopened 2026-08-10; no claim about all corridor services', group: 'bma_health_center_64', caps: ['address_name_usage'], supports: ['official use of Soi Liap Khlong Song 10'], limitations: ['does not define the larger entity, visitor scope or route'] }),
    source({ id: 'lks-src-wongnai-address', url: 'https://www.wongnai.com/restaurants/sangthong', title: 'แสงทองเป็ดย่าง ถนนเลียบคลองสอง', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'address-language and commercial discovery only', locator: 'listing name and address on Liap Khlong Song Road; visible reviews are dated', geographic: 'one commercial listing address', temporal: 'volatile listing reopened 2026-08-10; current operation unverified', group: 'wongnai_sangthong_listing', caps: ['address_discovery_only'], supports: ['commercial use of the road name'], limitations: ['not current operation, quality, accepted area scope or route'] }),
    source({ id: 'lks-src-district-plan-2568', url: 'https://webportal.bangkok.go.th/public/user_files_editor/47/ITA/plan_ksw_2568.pdf', title: 'แผนปฏิบัติราชการประจำปี พ.ศ. 2568 สำนักงานเขตคลองสามวา', publisher: 'สำนักงานเขตคลองสามวา กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated district operational-plan road inventory', locator: 'road table entry for Thanon Liap Khlong Song: 3,145 metres, 31 sois, six identified as public sois', geographic: 'one district-plan inventory row for the named road; not a neighbourhood boundary', temporal: 'fiscal-year 2025 plan reopened 2026-08-10', group: 'bma_khlong_sam_wa_plan_2568', caps: ['dated_road_inventory'], supports: ['dated road length and soi-count inventory'], limitations: ['does not prove current surface, continuity, safety, access or a collectively accepted district'] }),
  ]
  const claims = [
    claim({ id: 'lks-claim-road-project', th: 'กรุงเทพมหานครใช้ชื่อ “ถนนเลียบคลองสอง” กับโครงการของเขตคลองสามวาที่ตั้งเป้าดำเนินงาน 3.5 กิโลเมตร และรายงานงานเป็นรายเดือนในช่วงปี 2567–2568; ขอบเขตนี้บอกเพียงงานตามโครงการในช่วงนั้น ไม่ได้บอกสภาพถนนทุกช่วงวันนี้', type: 'dated_project_scope', sources: [support('lks-src-road-project', 'project title, target length and monthly reports')], grain: 'one municipal road project', cap: 'dated project scope only', freshness: 'dated' }),
    claim({ id: 'lks-claim-section', th: 'อีกหน้าหนึ่งของกรุงเทพมหานครแยกช่วงลำรางตาเชยถึงถนนหทัยราษฎร์เป็นโครงการยาว 0.13 กิโลเมตร เมื่อวางคู่กับโครงการ 3.5 กิโลเมตรจึงเห็นว่าชื่อเดียวกันถูกใช้กับคนละช่วงและคนละขนาด', type: 'section_grain_warning', sources: [support('lks-src-small-project', 'named section and 0.13 km length')], grain: 'one improvement section', cap: 'section evidence; no area aggregation', freshness: 'dated' }),
    claim({ id: 'lks-claim-address', th: 'หน้าเทศบาลของศูนย์บริการสาธารณสุข 64 ใช้ที่อยู่ “ซอยเลียบคลองสอง 10” ในแขวงบางชัน เขตคลองสามวา จึงบอกได้ว่าชื่อนี้ใช้ในที่อยู่หนึ่งแห่ง', type: 'official_address_usage', sources: [support('lks-src-health64', 'homepage address')], grain: 'single facility address', cap: 'address wording only' }),
    claim({ id: 'lks-claim-commercial', th: 'หน้าร้านบน Wongnai ใช้คำว่า “ถนนเลียบคลองสอง” ในชื่อและที่อยู่ แต่รายละเอียดร้านและรีวิวที่เปลี่ยนได้ไม่ได้บอกว่าชื่อนี้เป็นย่านขนาดใด', type: 'commercial_address_counter_signal', sources: [support('lks-src-wongnai-address', 'listing name and address')], grain: 'single commercial listing', cap: 'discovery and address usage only', freshness: 'volatile' }),
    claim({ id: 'lks-claim-road-inventory', th: 'แผนปฏิบัติราชการปี 2568 ของสำนักงานเขตคลองสามวาระบุถนนเลียบคลองสองยาว 3,145 เมตร มีซอยย่อย 31 ซอย และระบุว่าเป็นซอยสาธารณะ 6 ซอย; บัญชีนี้บอกโครงข่ายถนนในปีนั้น ไม่ใช่ขอบเขตย่านหรือสภาพทางวันนี้', type: 'dated_road_inventory_with_cap', sources: [support('lks-src-district-plan-2568', 'road table: length, total sois and public-soi count')], grain: 'one dated district road-inventory row', cap: 'inventory figures only; no area, access or condition inference', freshness: 'dated' }),
    claim({ id: 'lks-claim-unresolved', th: 'เอกสารต่างชุดใช้ชื่อถนนเลียบคลองสองกับถนน ซอย ที่อยู่ และช่วงโครงการคนละขนาด จึงยังรวม “เลียบคลอง 2” เป็นจุดหมายเดียวไม่ได้จนกว่าจะรู้ว่าชุดข้อมูลตั้งใจหมายถึงส่วนไหน', type: 'entity_resolution_conclusion', sources: [support('lks-src-road-project', 'road-project scope', 'synthesis'), support('lks-src-small-project', 'segment scope', 'synthesis'), support('lks-src-health64', 'address scope', 'synthesis'), support('lks-src-wongnai-address', 'commercial address scope', 'context_only')], grain: 'unresolved dataset label across multiple grains', cap: 'resolution conclusion; no visitor entity' }),
  ]
  specs.push({
    cohort: 'C16',
    locale: { id, rank: 94, slug: 'liap-klong-song', nameTh: 'เลียบคลอง 2', nameEn: 'Liap Klong Song' },
    aliases: ['เลียบคลองสอง', 'ถนนเลียบคลองสอง', 'Liap Khlong Song'],
    semanticFeature: 'unresolved dataset label spanning a road, numbered sois, addresses and separately scoped municipal project segments',
    sameNameConfusions: ['Liap Khlong Song road/sois in Khlong Sam Wa must not be merged with similarly named Khlong 2 places in Pathum Thani.', 'A project segment is not the whole road, canal-side area or a collectively accepted neighbourhood.'],
    entityStatus: 'entity_resolution_required_scope_and_name_owner_unverified',
    entityEvidence: sources.map((row) => row.sourceId),
    sources,
    claims,
    candidates: [],
    conflicts: [{ conflictId: 'lks-conflict-grain', topic: 'road, soi, address and project-segment grains', positions: [{ sourceIds: ['lks-src-road-project'], statement: 'One city project uses a 3.5 km road scope.' }, { sourceIds: ['lks-src-small-project'], statement: 'Another city project isolates a 0.13 km segment.' }, { sourceIds: ['lks-src-health64', 'lks-src-wongnai-address'], statement: 'Address pages use the name at individual premises.' }], resolution: 'Do not treat the dataset label as a resolved visitor place; recover label provenance and intended grain.', status: 'open' }],
    prewriting: makePrewriting({ prefix: 'lks', truth: 'เลียบคลอง 2 ยังเป็นคำถามเรื่องขนาดของชื่อ มากกว่าเรื่องเล่าปลายทาง', claims, respect: ['อย่าเปลี่ยนถนนที่คนใช้ทำงานและกลับบ้านเป็นเส้นท่องเที่ยวโดยไม่มีการสำรวจ', 'ไม่อนุมานความปลอดภัย การเดินได้ หรือความเป็นชุมชนจากชื่อที่อยู่', 'แยกผลโครงการที่มีวันที่ออกจากสภาพจริงวันนี้'] }),
    outputType: 'entity_resolution_pack',
    failedGateCodes: ['ENTITY_SCOPE_UNRESOLVED', 'NAME_OWNER_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CURRENT_ACCESS_UNVERIFIED', 'MEDIA_GAP'],
    documentedDowngrades: ['entity pack only', 'zero anchors', 'no route', 'no duration', 'no visit call to action', 'no hero'],
    unresolvedGaps: ['provenance and owner of the dataset label', 'intended grain relative to road, canal, sois and project segments', 'wrong-geography collision check with Pathum Thani', 'local/authority validation of readable name', 'current observed access and mobility conditions'],
    attempts: [
      ...standardPlatformAttempts('เลียบคลอง 2 Liap Klong Song', { wongnai: 'One exact listing was opened and retained only for address-language evidence; no ranking or operation claim is made.' }),
      ...channelCoverageAttempts('เลียบคลอง 2 Liap Klong Song'),
      blocked({ query: 'site:webportal.bangkok.go.th/khlongsamwa \"เลียบคลองสอง\" 2568', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'A direct district inspection page was discovered but its stable final URL could not be retained; no snippet claim was used.' }),
      blocked({ query: '\"เลียบคลอง 2\" รังสิต คลองหลวง', channel: 'search_engine', accessOutcome: 'no_results', outcome: 'Wrong-geography results were observed during discovery, but no canonically opened URL was retained; the collision remains a resolution question, not a factual place claim.' }),
    ],
    publicSeed: {
      label: '“เลียบคลอง 2” ถูกใช้กับถนน กลุ่มซอย ที่อยู่ และช่วงโครงการคนละขนาด',
      reason: 'หน่วยงานและที่อยู่ต่างชุดใช้ชื่อเดียวกันกับคนละส่วน จึงยังไม่ควรรวมทั้งหมดเป็นจุดหมายเดียว',
      knownTitle: 'ชื่อแต่ละแบบหมายถึงอะไร',
      questionTitle: 'คำถามที่เจ้าของข้อมูลต้องตอบ',
      safeTitle: 'ใช้ข้อมูลนี้อย่างปลอดภัยตอนนี้',
      questions: ['ชื่อในชุดข้อมูลมาจากใครและตั้งใจหมายถึงถนน คลอง กลุ่มซอย หรือพื้นที่เล่าเรื่อง?', 'ช่วง 3.5 กิโลเมตรกับช่วง 0.13 กิโลเมตรสัมพันธ์กับเส้นที่ตั้งใจใช้อย่างไร?', 'จะแยกผลค้นชื่อคล้ายกันในปทุมธานีอย่างไร?', 'คนใช้ถนนและหน่วยงานพื้นที่เรียกขนาดของพื้นที่นี้ว่าอะไร?'],
      safeUse: 'ตอนนี้ควรใช้ชื่อนี้เพื่อแยกคำถามเรื่องขนาดเท่านั้น ไม่ใช้แทนจุดแวะ เส้นทาง หรือระยะเวลา',
      nextAction: 'ก่อนนัดหมายหรือวางเส้นทาง ให้ถามเจ้าของชุดข้อมูล หน่วยงานพื้นที่ และผู้ใช้ถนนว่าชื่อนี้หมายถึงส่วนใด',
    },
    limitationsTh: [...commonLimitations, 'ชื่อและขอบเขตของสิ่งที่จะเล่ายังไม่ถูกแก้ให้เป็น entity เดียว'],
  })
}

// Wat Chom Thong: resolve the historical label to the present Wat Ratcha Orasaram.
{
  const id = '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a'
  const sources = [
    source({ id: 'wch-src-fad', url: 'https://www.finearts.go.th/archae/view/54674', title: 'วัดราชโอรสารามราชวรวิหาร', publisher: 'กรมศิลปากร', channel: 'official_web', grade: 'A', authority: 'present identity, former name, dated restoration narrative and architectural description', locator: 'identity/history and architecture sections: present Wat Ratcha Orasaram, former Wat Chom Thong, 1820–1821 restoration and Chinese-influenced decoration', geographic: 'Wat Ratcha Orasaram itself', temporal: 'stable historical/architectural record reopened 2026-08-10; not current visitor access', group: 'fine_arts_department', caps: ['present_identity', 'documented_history', 'architectural_description'], supports: ['former/current name relationship', 'Rama II/Rama III-period restoration narrative', 'architectural details'], limitations: ['not current opening, threshold, ceremony, accessibility or photography permission'] }),
    source({ id: 'wch-src-sac-place', url: 'https://seaarts.sac.or.th/artwork/130', title: 'วัดราชโอรสารามราชวรวิหาร', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'academic_archive', grade: 'B', authority: 'scholarly artwork record, aliases, plan, conservation dates and attributed interpretation', locator: 'record identity/other names, history, plan, conservation and academic-information sections', geographic: 'Wat Ratcha Orasaram complex', temporal: 'record dated 2016-05-03; stable interpretation, current access unverified', group: 'sac_seaarts_record_130', caps: ['scholarly_record', 'conservation_history', 'attributed_interpretation'], supports: ['Wat Chom Thong as former/other name', 'registered 22 Nov 1949', 'Chinese-influenced roof and ornament analysis'], limitations: ['scholarly interpretation must remain attributed; not current operation'] }),
    source({ id: 'wch-src-sac-ubosot', url: 'https://seaarts.sac.or.th/artwork/13?lang=en', title: 'Ubosot of Wat Ratcha Orasaram', publisher: 'Princess Maha Chakri Sirindhorn Anthropology Centre', channel: 'academic_archive', grade: 'B', authority: 'scholarly record of the sacred zone and attributed architectural interpretation', locator: 'history, conservation, architecture and academic information sections', geographic: 'ubosot and sacred zone of Wat Ratcha Orasaram', temporal: 'record dated 2015-05-26; current worship access unverified', group: 'sac_seaarts_record_13', caps: ['architectural_description', 'attributed_scholarly_interpretation'], supports: ['alternative Wat Jomthong name', 'veranda, roof and Chinese porcelain details', 'scholars-believe wording'], limitations: ['does not establish current hours or access; interpretive claims require attribution'], language: 'en' }),
    source({ id: 'wch-src-prd-2024', url: 'https://www.prd.go.th/th/content/category/detail/id/8/cid/31/iid/291278', title: 'ข่าวกิจกรรมที่วัดราชโอรสารามราชวรวิหาร', publisher: 'กรมประชาสัมพันธ์', channel: 'news', grade: 'A', authority: 'dated government-news evidence of one public activity only', locator: 'dated activity report naming Wat Ratcha Orasaram as the venue', geographic: 'one named event at the present temple', temporal: 'dated report; no ordinary-day access implication', group: 'prd_activity_report_291278', caps: ['dated_activity_counter_signal'], supports: ['research-only dated evidence that the present temple remains an activity venue'], limitations: ['not temple governance, ordinary hours, worship threshold, accessibility or recurring schedule'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'wch-src-banmuang-2026', url: 'https://www.banmuang.co.th/news/politic/469970', title: 'ข่าวอ้างถึงกิจกรรมที่วัดราชโอรสาราม', publisher: 'บ้านเมือง', channel: 'news', grade: 'C', authority: 'dated secondary current-activity counter-signal', locator: 'article reports a dated social post and names the temple; no direct operator statement', geographic: 'one reported event at the present temple', temporal: 'dated 2026 news; not an evergreen access source', group: 'banmuang_news_469970', caps: ['secondary_dated_counter_signal'], supports: ['research-only currentness lead'], limitations: ['secondary, politically framed and insufficient for governance, hours, access or ordinary worship conditions'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
  ]
  const claims = [
    claim({ id: 'wch-claim-identity', th: 'กรมศิลปากรระบุว่าสถานที่ปัจจุบันคือวัดราชโอรสารามราชวรวิหาร และชื่อเดิมคือ “วัดจอมทอง”; หน้านี้จึงใช้ชื่อชุดข้อมูลเป็นประตูสู่อัตลักษณ์ปัจจุบัน ไม่ได้สร้างวัดคนละแห่ง', type: 'resolved_current_identity', risk: 'high', sources: [support('wch-src-fad', 'identity and former-name section'), support('wch-src-sac-place', 'other names')], grain: 'single present temple and its historical name', cap: 'name relationship only; no access implication', freshness: 'current' }),
    claim({ id: 'wch-claim-restoration', th: 'บันทึกกรมศิลปากรเล่าว่าใน พ.ศ. 2363 พระเจ้าลูกยาเธอ กรมหมื่นเจษฎาบดินทร์ทรงแวะวัดจอมทองระหว่างเตรียมทัพ และเมื่อเสด็จกลับใน พ.ศ. 2364 จึงทรงปฏิสังขรณ์วัดก่อนถวายเป็นพระอารามหลวงในรัชกาลที่ 2', type: 'official_historical_narrative', sources: [support('wch-src-fad', '1820–1821 campaign and restoration narrative')], grain: 'documented temple history', cap: 'official historical account' }),
    claim({ id: 'wch-claim-architecture', th: 'คำอธิบายของกรมศิลปากรและระเบียน ศมส. ชี้ให้สังเกตหลังคาที่ลดเครื่องยอดแบบขนบ ศาลารอบอาคาร และลวดลายกระเบื้องกับเครื่องถ้วยจีน—รายละเอียดเล็กที่บอกการทดลองทางสถาปัตยกรรมโดยไม่ต้องเรียกทั้งวัดว่า “แปลก”', type: 'architectural_detail', sources: [support('wch-src-fad', 'architecture section'), support('wch-src-sac-ubosot', 'architecture section')], grain: 'temple architecture and ubosot', cap: 'descriptive details; no universal stylistic claim' }),
    claim({ id: 'wch-claim-scholar', th: 'ระเบียน ศมส. ใช้ถ้อยคำว่า “นักวิชาการบางท่าน” หรือ “scholars believe” เมื่อตีความว่าวัดนี้เป็นหมุดหมายต้นของศิลปะจีนในพระอารามแบบนอกขนบ ดังนั้นความหมายนี้ต้องคงฐานะเป็นข้อเสนอทางวิชาการ ไม่ใช่ความหมายที่ทุกฝ่ายเห็นตรงกัน', type: 'attributed_scholarly_interpretation', risk: 'medium', sources: [support('wch-src-sac-place', 'academic information section'), support('wch-src-sac-ubosot', 'academic information: scholars believe')], grain: 'scholarly interpretation of one temple', cap: 'attribute to scholars; no consensus claim' }),
    claim({ id: 'wch-claim-conservation', th: 'ระเบียน ศมส. ระบุวันที่ขึ้นทะเบียนโบราณสถาน 22 พฤศจิกายน 2492 และบันทึกการอนุรักษ์หลายช่วง; วันที่เหล่านี้อธิบายประวัติการดูแล ไม่ได้บอกเวลาเข้าชมวันนี้', type: 'conservation_history_with_cap', sources: [support('wch-src-sac-place', 'conservation section'), support('wch-src-sac-ubosot', 'conservation section')], grain: 'registered monument record', cap: 'dated conservation history only' }),
  ]
  const story = {
    scopeNote: 'เรื่องนี้ใช้ชื่อเดิม “วัดจอมทอง” พาไปสู่วัดราชโอรสารามในปัจจุบัน แล้วอ่านชั้นชื่อ การปฏิสังขรณ์ และการทดลองทางสถาปัตยกรรม',
    truthStatement: 'ชื่อเก่าไม่ได้หายไป—มันช่วยให้เห็นว่าวัดราชโอรสารามเปลี่ยนผ่านอย่างไรโดยยังเป็นศาสนสถานที่มีชีวิต',
    quickAnswer: 'อ่านที่นี่เพื่อเชื่อมชื่อเดิม การอุปถัมภ์ และรายละเอียดจีนในสถาปัตยกรรม; หากต้องใช้เวลาเข้า เส้นทางไร้ขั้น หรือกติกาถ่ายภาพที่แน่นอน ควรเช็กกับวัดก่อนเดินทาง',
    goodFor: 'ผู้อ่านที่สนใจประวัติชื่อและสถาปัตยกรรม โดยพร้อมให้พิธีและผู้สักการะมาก่อน',
    lessIdealFor: 'ผู้ที่ต้องพึ่งเวลาเข้าที่แน่นอน ทางเดินต่อเนื่อง หรือคาดหวังว่าทุกส่วนเปิดให้ชม',
    friction: 'ก่อนวางแผนจริงยังต้องเช็กเวลา ทางเข้า พิธี พื้นต่างระดับ ห้องน้ำ ที่นั่ง การถ่ายภาพ และทางกลับกับวัดหรือผู้ดูแล',
    headline: 'ตามชื่อวัดจอมทองไปพบวัดราชโอรสาราม—แล้วหยุดดูสิ่งที่หลังคาเลือกไม่ทำ',
    pullLine: 'เสน่ห์ไม่ได้อยู่ที่คำว่าเก่าหรือจีน แต่อยู่ที่การอ่านการเลือกทางสถาปัตยกรรมอย่างมีที่มา',
    paragraphs: [['wch-claim-identity', 'wch-claim-restoration'], ['wch-claim-architecture', 'wch-claim-scholar'], ['wch-claim-conservation']],
    chapters: [
      { chapterId: 'wch-scene-name', kicker: 'ชื่อเดิมกับตัวตนปัจจุบัน', title: 'วัดจอมทองไม่ใช่อีกวัดหนึ่ง', body: 'เริ่มด้วยการแก้ชื่อในใจ: วัดจอมทองพาไปยังวัดราชโอรสารามราชวรวิหารในปัจจุบัน เรื่องการปฏิสังขรณ์ช่วง พ.ศ. 2363–2364 จึงอธิบายการเปลี่ยนสถานะและผู้อุปถัมภ์ โดยไม่สร้างวัดอีกแห่งขึ้นมา', claimIds: ['wch-claim-identity', 'wch-claim-restoration'], respectNote: 'ใช้ชื่อปัจจุบันเมื่อกล่าวถึงสถานที่ และรักษาชื่อเดิมในบริบทประวัติศาสตร์' },
      { chapterId: 'wch-scene-roof', kicker: 'สังเกตสิ่งที่ไม่ได้เติม', title: 'หลังคาและเครื่องถ้วยเล่าการทดลอง', body: 'มองให้ละเอียดก่อนเรียกชื่อรูปแบบ: เครื่องยอดที่ลดลง ศาลารอบอาคาร และเครื่องถ้วยช่วยให้เห็นการทดลองอย่างเฉพาะเจาะจง ส่วนความหมายใหญ่ในประวัติศาสตร์ศิลปะยังคงเป็นข้อเสนอของนักวิชาการบางท่าน', claimIds: ['wch-claim-architecture', 'wch-claim-scholar'], respectNote: 'สังเกตจากระยะที่ไม่รบกวนผู้สักการะ และไม่ถ่ายพิธีหรือบุคคลใกล้ ๆ โดยไม่ขอ' },
      { chapterId: 'wch-scene-care', kicker: 'วันขึ้นทะเบียนไม่ใช่เวลาเปิด', title: 'ประวัติการดูแลต้องอยู่ข้างคำเตือนปัจจุบัน', body: 'วันที่ขึ้นทะเบียน พ.ศ. 2492 และช่วงอนุรักษ์ต่อมาเรียงเป็นประวัติการดูแล แต่ไม่ตอบว่าประตูใดเปิดในวันนี้ ระยะของผู้มาเยือนจึงยังขึ้นกับป้าย พิธี และผู้ดูแลปัจจุบัน', claimIds: ['wch-claim-conservation'], respectNote: 'ให้ป้ายและผู้ดูแลปัจจุบันกำหนดพื้นที่ที่เข้าถึงได้' },
    ],
    respect: templeReaderSafety.wch.respect,
    faqs: [['วัดจอมทองกับวัดราชโอรสารามคือแห่งเดียวกันไหม?', 'กรมศิลปากรระบุว่าวัดจอมทองเป็นชื่อเดิมของวัดราชโอรสารามในปัจจุบัน', ['wch-claim-identity']], ['นักวิชาการเห็นตรงกันเรื่อง “วัดนอกอย่าง” หรือไม่?', 'ระเบียนใช้ถ้อยคำเชิงข้อเสนอ เช่น “นักวิชาการบางท่าน” จึงควรอ่านเป็นการตีความที่มีที่มา ไม่ใช่ฉันทามติ', ['wch-claim-scholar']], ['เข้าได้เวลาใด?', 'เรื่องนี้ไม่มีเวลาปัจจุบันจากวัดหรือผู้ดูแล จึงควรเช็กก่อนออกเดินทาง', ['wch-claim-conservation']], ['ถ่ายภาพได้ไหม?', 'ให้ป้าย พิธี และผู้ดูแลปัจจุบันเป็นผู้กำหนด โดยไม่ถ่ายบุคคลหรือพิธีใกล้ ๆ โดยไม่ขอ', ['wch-claim-architecture']]],
    fieldClaims: {
      truthStatement: ['wch-claim-identity', 'wch-claim-restoration'],
      quickAnswer: ['wch-claim-identity', 'wch-claim-restoration', 'wch-claim-architecture', 'wch-claim-scholar', 'wch-claim-conservation'],
      goodFor: ['wch-claim-identity', 'wch-claim-architecture', 'wch-claim-scholar'],
      lessIdealFor: ['wch-claim-conservation'],
      mainFriction: ['wch-claim-conservation'],
      headline: ['wch-claim-identity', 'wch-claim-architecture'],
      pullLine: ['wch-claim-architecture', 'wch-claim-scholar'],
      aftertaste: ['wch-claim-architecture', 'wch-claim-scholar'],
    },
    limitations: templeReaderSafety.wch.limitations,
  }
  specs.push({ cohort: 'C16', locale: { id, rank: 95, slug: 'wat-chom-thong', nameTh: 'วัดจอมทอง', nameEn: 'Wat Chom Thong' }, aliases: ['Wat Jom Tong', 'วัดราชโอรสาราม', 'Wat Ratcha Orasaram'], semanticFeature: 'the present Wat Ratcha Orasaram, historically named Wat Chom Thong', sameNameConfusions: ['The dataset label is the historical name of the present Wat Ratcha Orasaram, not a separate current temple.'], entityStatus: 'resolved_to_present_wat_ratcha_orasaram_historical_name_preserved', entityEvidence: ['wch-src-fad', 'wch-src-sac-place'], sources, claims, candidates: [], conflicts: [{ conflictId: 'wch-conflict-name', topic: 'dataset label versus present temple name', positions: [{ sourceIds: ['wch-src-fad', 'wch-src-sac-place'], statement: 'Wat Chom Thong is the former or alternate name of present Wat Ratcha Orasaram.' }], resolution: 'Lead with present identity while preserving Wat Chom Thong as the historical dataset label.', status: 'resolved' }], prewriting: makePrewriting({ prefix: 'wch', truth: story.truthStatement, claims, respect: templeReaderSafety.wch.respect }), outputType: 'source_limited_planning_draft', failedGateCodes: ['CURRENT_TEMPLE_ACCESS_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'WORSHIP_CONDITIONS_UNVERIFIED', 'MEDIA_GAP'], documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no access promise', 'no hero'], unresolvedGaps: ['current threshold and opening', 'ceremony and photography conditions', 'step-free approach and return', 'toilets and seating', 'media exact-file and dignity review'], attempts: [...standardPlatformAttempts('วัดราชโอรสาราม Wat Ratcha Orasaram'), ...channelCoverageAttempts('วัดราชโอรสาราม Wat Ratcha Orasaram'), rejected({ query: 'Wat Ratcha Orasaram current hours', channel: 'map_platform', platform: 'Apple Maps', url: 'https://maps.apple.com/place?auid=14405242551950097133', disposition: 'rejected_unverifiable_claim', reason: 'A directory-style hour claim was not corroborated by the temple or an operator; no current-hour claim is retained.', outcome: 'The result was opened only as a counter-signal and rejected for current access.' }), blocked({ query: 'Wat Ratcha Orasaram exact reusable image current story fit', channel: 'media_repository', accessOutcome: 'no_results', outcome: 'No additional exact file passed all media gates; carry-forward media is handled by a separate explicit revalidation record.' })], story, limitationsTh: templeReaderSafety.wch.limitations })
}

// Wat Bang Khun Thian Nok: use the thesis critically, keeping probability and dignity.
{
  const id = 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c'
  const sources = [
    source({ id: 'wbn-src-thesis-abstract', url: 'https://sure.su.ac.th/xmlui/handle/123456789/1521', title: 'ภาพสิบสองภาษาที่บานหน้าต่างอุโบสถวัดบางขุนเทียนนอก', publisher: 'มหาวิทยาลัยศิลปากร', channel: 'academic_archive', grade: 'B', authority: 'Silpakorn University SURE item record exposing the master’s-thesis abstract, method, findings and uncertainty language', locator: 'official SURE record reopened as 200 HTML on 2026-08-10: abstract records paired figures, study-time condition, 22 identified peoples plus one unidentified, and a probable Wat Pho/Rama III relation', geographic: 'ubosot window panels at Wat Bang Khun Thian Nok', temporal: '2006 thesis; condition and interpretation must not be presented as current', group: 'silpakorn_thesis_2006_178', caps: ['thesis_findings', 'dated_condition', 'attributed_probability'], supports: ['study object and method', '22 identified plus one unidentified finding', 'dated deterioration', 'probable historical relation'], limitations: ['not current condition, access, community interpretation or consensus'], category: 'scholarly_evidence' }),
    source({ id: 'wbn-src-thesis-ch2', url: 'https://sure.su.ac.th/xmlui/bitstream/handle/123456789/1521/Fulltext.pdf?isAllowed=y&sequence=1', title: 'ภาพสิบสองภาษาที่บานหน้าต่างอุโบสถวัดบางขุนเทียนนอก — วิทยานิพนธ์ฉบับเต็ม', publisher: 'มหาวิทยาลัยศิลปากร', channel: 'academic_archive', grade: 'B', authority: 'full thesis linked from the official SURE item record, including the chapter documenting location, uncertain history, prior scholarship and architectural observations', locator: '112-page official SURE fulltext reopened as 200 application/pdf on 2026-08-10; 9,153,517 bytes; SHA-256 f1dbd28056ea3afcb25900b7116483be9fe660e9c56e80ff55605424b434b6de; chapter 2 describes Soi Chom Thong 19, unclear temple history, probable late-Ayutthaya form and Rama III-period additions', geographic: 'Wat Bang Khun Thian Nok at the study-time temple grain', temporal: '2006 scholarly documentation; present condition/access unverified', group: 'silpakorn_thesis_2006_178', caps: ['dated_scholarly_documentation', 'attributed_probability'], supports: ['study-time location and historical uncertainty', 'probable late-Ayutthaya/Rama III chronology'], limitations: ['oral lore is not independently confirmed; physical condition may have changed'], category: 'scholarly_evidence' }),
    source({ id: 'wbn-src-dmc-2025', url: 'https://www.dmc.tv/temple/14723', title: 'กฐินวัดบางขุนเทียนนอก พ.ศ. 2568', publisher: 'DMC.tv', channel: 'news', grade: 'C', authority: 'dated secondary report of one religious event', locator: 'event listing gives 12 October 2025 at 09:00 and an update date of 13 November 2025', geographic: 'one reported event at Wat Bang Khun Thian Nok', temporal: 'single dated 2025 event; no recurrence or current-access implication', group: 'dmc_temple_report_14723', caps: ['secondary_dated_activity'], supports: ['one dated living-religious-activity report'], limitations: ['not the temple operator; names and contact details are excluded; no general hours, access or participation promise'] }),
    source({ id: 'wbn-src-classstart', url: 'https://books.classstart.org/thai-buddhist-temples/02/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%82%E0%B8%B8%E0%B8%99%E0%B9%80%E0%B8%97%E0%B8%B5%E0%B8%A2%E0%B8%99%E0%B8%99%E0%B8%AD%E0%B8%81.html', title: 'วัดบางขุนเทียนนอก', publisher: 'ClassStart Books', channel: 'community_web', grade: 'C', authority: 'secondary temple-directory and historical lead only', locator: 'temple identity and compiled historical description', geographic: 'named temple', temporal: 'undated compilation; current operation unverified', group: 'classstart_temple_compilation', caps: ['identity_research_lead_only'], supports: ['research-only identity and comparison lead'], limitations: ['historical precision, provenance and currentness are insufficient for public claims'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'wbn-src-voicetv', url: 'https://www.voicetv.co.th/read/312996', title: 'ภาพสิบสองภาษาที่วัดบางขุนเทียนนอก', publisher: 'Voice TV', channel: 'reputable_editorial', grade: 'C', authority: 'secondary interpretation and terminology counter-signal', locator: 'article discussing the painted figures and twelve-language label', geographic: 'ubosot panels at the named temple', temporal: 'dated secondary article; current condition unverified', group: 'voicetv_article_312996', caps: ['secondary_interpretation_only'], supports: ['research-only terminology and framing comparison'], limitations: ['redundant to the thesis and not used for condition, access or historical precision'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'wbn-src-matichon', url: 'https://www.matichon.co.th/local/arts-culture/news_179623', title: 'บทความภาพสิบสองภาษาวัดบางขุนเทียนนอก', publisher: 'มติชน', channel: 'news', grade: 'C', authority: 'dated secondary framing counter-signal', locator: 'arts-and-culture article using sensational discovery framing around the historical paintings', geographic: 'historical painted panels at the named temple', temporal: 'older article; current condition and access unverified', group: 'matichon_news_179623', caps: ['framing_counter_signal_only'], supports: ['research-only dignity and spectacle-language red-team signal'], limitations: ['not used to support classification, current condition, access or visitor promise'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
  ]
  const claims = [
    claim({ id: 'wbn-claim-study', th: 'วิทยานิพนธ์มหาวิทยาลัยศิลปากร พ.ศ. 2549 ศึกษาภาพคู่ชาย–หญิงบนบานหน้าต่างพระอุโบสถวัดบางขุนเทียนนอกด้วยเอกสารและภาพถ่ายภาคสนาม; จึงเป็นงานตีความเฉพาะชิ้นและเฉพาะเวลา ไม่ใช่เสียงของคนที่ถูกแทนภาพ', type: 'scholarly_scope_and_method', risk: 'medium', sources: [support('wbn-src-thesis-abstract', 'title, method and scope')], grain: 'one 2006 thesis on ubosot panels', cap: 'study scope and method only', freshness: 'dated' }),
    claim({ id: 'wbn-claim-count', th: 'แม้หัวข้อภาพมักถูกเรียกว่า “ภาพสิบสองภาษา” ผู้วิจัยรายงานว่าจำแนกได้ 22 ชนชาติและมีอีก 1 ภาพที่ยังระบุไม่ได้; ตัวเลขนี้เป็นผลของผู้วิจัย ไม่ควรใช้ติดป้ายคนปัจจุบันหรือทำเป็นโชว์ความแปลก', type: 'critical_representation_finding', risk: 'medium', sources: [support('wbn-src-thesis-abstract', 'finding: 22 identified and one unidentified')], grain: 'researcher classification of historical painted figures', cap: 'attribute to researcher; no present ethnic labeling', freshness: 'historical_interpretation' }),
    claim({ id: 'wbn-claim-condition', th: 'บทคัดย่อบันทึกว่าเมื่อทำวิจัย ภาพจำนวนหนึ่งเสื่อมสภาพมากจนคุณค่าทางศิลปะบางส่วนสูญไป; นี่เป็นสภาพที่ผู้วิจัยพบใน พ.ศ. 2549 ไม่ใช่รายงานการอนุรักษ์วันนี้', type: 'dated_condition_with_cap', sources: [support('wbn-src-thesis-abstract', 'condition statement at research time')], grain: 'study-time panel condition', cap: 'dated condition only', freshness: 'dated' }),
    claim({ id: 'wbn-claim-chronology', th: 'บทที่ 2 ระบุว่าประวัติวัดยังไม่ชัด และใช้รูปแบบผังกับอาคารเสนออย่างระมัดระวังว่าวัดอาจมีมาตั้งแต่ปลายอยุธยา ก่อนมีการบูรณะหรือสร้างเพิ่มราวรัชกาลที่ 3', type: 'attributed_probabilistic_chronology', risk: 'medium', sources: [support('wbn-src-thesis-ch2', 'history unclear and probable chronology')], grain: 'scholarly chronology hypothesis', cap: 'retain probability; no definitive founding date' }),
    claim({ id: 'wbn-claim-relation', th: 'ผู้วิจัยเสนอว่าภาพอาจสัมพันธ์กับภาพ “ภาษา” ที่วัดพระเชตุพนในช่วง พ.ศ. 2374 แต่คำว่า “น่าจะ” ต้องเดินไปกับข้อเสนอนี้ทุกครั้ง', type: 'attributed_probable_relation', risk: 'medium', sources: [support('wbn-src-thesis-abstract', 'probable relation to Wat Pho in 1831')], grain: 'scholarly comparison between historical artworks', cap: 'probable relation attributed to researcher' }),
    claim({ id: 'wbn-claim-living', th: 'DMC.tv รายงานงานกฐินที่วัดบางขุนเทียนนอกวันที่ 12 ตุลาคม 2568 เวลา 09.00 น. และหน้าเว็บระบุวันปรับปรุง 13 พฤศจิกายน 2568; ข้อมูลนี้ใช้กับกิจกรรมวันนั้นเท่านั้น ไม่ใช่เวลาเปิดหรือตารางประจำของวัด', type: 'secondary_dated_living_activity', sources: [support('wbn-src-dmc-2025', 'event date, time and page update date')], grain: 'one secondary report of one religious event', cap: 'dated event report only; no recurrence, access or operator claim', freshness: 'dated' }),
  ]
  const story = {
    scopeNote: 'ฉบับนี้อ่านงานวิจัยเรื่องภาพบนบานหน้าต่างอย่างวิพากษ์ ไม่ใช้ภาพแทนคนจริง และไม่ถือสภาพปี 2549 ว่าเป็นสภาพวันนี้',
    truthStatement: 'ประเด็นสำคัญไม่ใช่จำนวน “ชนชาติ” แต่คือวิธีที่เรารักษาระยะระหว่างภาพเก่า คำของผู้วิจัย และคนจริงในปัจจุบัน',
    quickAnswer: 'เหมาะกับคนที่อยากอ่านประวัติศาสตร์ภาพแทนอย่างระมัดระวัง; ยังไม่เหมาะกับผู้ที่ต้องการเห็นภาพแน่นอน เวลาเปิด หรือข้อมูลการอนุรักษ์ปัจจุบัน',
    goodFor: 'ผู้อ่านที่สนใจศิลปะ ประวัติศาสตร์การจัดหมวดหมู่ และจริยธรรมการมอง โดยรักษาคำว่า “อาจ” ไว้กับข้อเสนอที่ยังไม่ตายตัว',
    lessIdealFor: 'ผู้ที่ต้องการคำตอบตายตัวเรื่องวันสร้าง สภาพภาพปัจจุบัน ทางเข้า หรือการถ่ายภาพภายใน',
    friction: 'ก่อนวางแผนเข้าชมต้องเช็กเวลาเปิด สภาพการอนุรักษ์ พิธี ทางเข้า การถ่ายภาพ ทางข้าม ห้องน้ำ ที่นั่ง และทางกลับกับวัดหรือผู้ดูแล',
    headline: 'อย่านับ “ผู้คน” บนบานหน้าต่างก่อนอ่านว่าใครเป็นคนตั้งชื่อให้ภาพ',
    pullLine: 'การมองอย่างเคารพเริ่มจากการเก็บคำว่า “ผู้วิจัยเสนอ” ไว้ข้างทุกข้อสรุปที่ยังไม่ตายตัว',
    paragraphs: [['wbn-claim-study', 'wbn-claim-count'], ['wbn-claim-condition'], ['wbn-claim-chronology', 'wbn-claim-relation']],
    chapters: [
      { chapterId: 'wbn-scene-label', kicker: 'ชื่อหมวดไม่ใช่ตัวคน', title: 'จาก “สิบสองภาษา” ถึงผลจำแนกของผู้วิจัย', body: 'ก่อนนับจำนวนภาพ ให้ถามก่อนว่าใครเป็นผู้ตั้งหมวด คำว่า “สิบสองภาษา” กับตัวเลข 22 ชนชาติและอีก 1 ภาพที่ยังระบุไม่ได้อยู่ในงานศึกษาบานหน้าต่างปี 2549 ไม่ใช่อัตลักษณ์ของคนที่มีชีวิตอยู่วันนี้', claimIds: ['wbn-claim-study', 'wbn-claim-count'], respectNote: 'ไม่ใช้ภาพประวัติศาสตร์ติดป้ายอัตลักษณ์ของคนปัจจุบัน และไม่ทำความต่างให้เป็นของแปลก' },
      { chapterId: 'wbn-scene-condition', kicker: 'สภาพและกิจกรรมมีวันที่', title: 'บันทึกปี 2549 กับงานปี 2568 ไม่ใช่ตารางวันนี้', body: 'วันที่สองชุดช่วยไม่ให้เรื่องไหลรวมกัน: สภาพภาพเป็นสิ่งที่ผู้วิจัยพบใน พ.ศ. 2549 ส่วนงานกฐินเป็นกิจกรรมเช้าวันหนึ่งในเดือนตุลาคม 2568 ทั้งคู่ไม่สัญญาว่าผู้มาเยือนจะพบอะไรในวันอื่น', claimIds: ['wbn-claim-condition', 'wbn-claim-living'], respectNote: 'ไม่คาดหวังให้เปิดอาคารหรือจัดแสงเพื่อการชม; ให้การอนุรักษ์และพิธีมาก่อน' },
      { chapterId: 'wbn-scene-probability', kicker: 'คำว่า “อาจ” ต้องอยู่กับข้อเสนอ', title: 'ลำดับเวลาและความสัมพันธ์ต้องคงระดับความมั่นใจ', body: 'ความไม่ชัดเป็นส่วนหนึ่งของประวัติที่นี่ ทั้งต้นกำเนิดที่อาจอยู่ปลายอยุธยา งานช่วงรัชกาลที่ 3 และความสัมพันธ์ที่ผู้วิจัยเสนอกับวัดพระเชตุพนยังต้องเดินคู่กับคำว่า “อาจ” และ “น่าจะ”', claimIds: ['wbn-claim-chronology', 'wbn-claim-relation'], respectNote: 'อย่าเล่าข้อเสนอทางวิชาการเป็นเรื่องราวที่ตายตัว' },
    ],
    respect: templeReaderSafety.wbn.respect,
    faqs: [['ภาพมีสิบสองชนชาติจริงไหม?', 'ชื่อหัวข้อใช้คำว่าสิบสองภาษา แต่ผู้วิจัยรายงานว่าจำแนกได้ 22 และมี 1 ภาพที่ไม่ระบุได้ จึงต้องอ้างว่าเป็นผลการจำแนกของงานนั้น', ['wbn-claim-count']], ['ภาพยังอยู่ในสภาพเดิมไหม?', 'ไม่ทราบ งานวิจัยบันทึกสภาพเมื่อ พ.ศ. 2549 เท่านั้น', ['wbn-claim-condition']], ['วัดมีกิจกรรมศาสนาในข้อมูลล่าสุดเมื่อใด?', 'มีรายงานงานกฐินวันที่ 12 ตุลาคม 2568 แต่ข้อมูลนี้ใช้กับวันนั้น ไม่ใช่ตารางประจำหรือเวลาเปิด', ['wbn-claim-living']], ['วัดสร้างสมัยใด?', 'งานวิจัยบอกว่าประวัติไม่ชัด และเสนออย่างระมัดระวังว่าอาจเริ่มปลายอยุธยาก่อนมีงานเพิ่มราวรัชกาลที่ 3', ['wbn-claim-chronology']], ['เข้าไปดูได้ไหม?', 'เรื่องนี้ไม่มีเวลา ทางเข้า พิธี หรือกติกาถ่ายภาพจากวัดในปัจจุบัน จึงควรเช็กกับผู้ดูแลก่อนเดินทาง', ['wbn-claim-condition', 'wbn-claim-living']]],
    fieldClaims: {
      truthStatement: ['wbn-claim-study', 'wbn-claim-count'],
      quickAnswer: ['wbn-claim-study', 'wbn-claim-count', 'wbn-claim-condition'],
      goodFor: ['wbn-claim-study', 'wbn-claim-count', 'wbn-claim-chronology', 'wbn-claim-relation'],
      lessIdealFor: ['wbn-claim-condition', 'wbn-claim-chronology'],
      mainFriction: ['wbn-claim-condition', 'wbn-claim-living'],
      headline: ['wbn-claim-study', 'wbn-claim-count'],
      pullLine: ['wbn-claim-chronology', 'wbn-claim-relation'],
      aftertaste: ['wbn-claim-chronology', 'wbn-claim-relation'],
    },
    limitations: [...templeReaderSafety.wbn.limitations, 'สภาพภาพและการอนุรักษ์ปัจจุบันยังไม่มีรายงานตรงที่เปิดตรวจได้'],
  }
  specs.push({ cohort: 'C16', locale: { id, rank: 97, slug: 'wat-bang-khun-thian-nok', nameTh: 'วัดบางขุนเทียนนอก', nameEn: 'Wat Bang Khun Thian Nok' }, aliases: ['วัดบางขุนเทียน-นอก', 'Wat Bang Kun Tien Nok'], semanticFeature: 'living temple whose historical ubosot-panel representations are documented by a dated art-history thesis', sameNameConfusions: ['Wat Bang Khun Thian Nok, Wat Bang Khun Thian Klang and nearby names must not be merged.', 'Historical painted classifications are not labels for present people.'], entityStatus: 'resolved_temple_identity_current_access_and_conservation_unverified', entityEvidence: sources.map((row) => row.sourceId), sources, claims, candidates: [], conflicts: [{ conflictId: 'wbn-conflict-count', topic: 'traditional title versus thesis classification', positions: [{ sourceIds: ['wbn-src-thesis-abstract'], statement: 'The subject is called twelve-nationality paintings, while the researcher reports 22 identified peoples and one unidentified figure.' }], resolution: 'State both only with attribution and explain that the categories belong to historical representation and research, not present people.', status: 'resolved_for_attributed_wording' }], prewriting: makePrewriting({ prefix: 'wbn', truth: story.truthStatement, claims, respect: templeReaderSafety.wbn.respect }), outputType: 'source_limited_planning_draft', failedGateCodes: ['CURRENT_TEMPLE_ACCESS_UNVERIFIED', 'CURRENT_CONSERVATION_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'WORSHIP_CONDITIONS_UNVERIFIED', 'MEDIA_GAP'], documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no current-condition claim', 'no hero'], unresolvedGaps: ['current condition and conservation authority', 'opening and sacred-zone threshold', 'current temple/operator source', 'crossings and return', 'media rights/location/dignity review'], attempts: [...standardPlatformAttempts('วัดบางขุนเทียนนอก Wat Bang Khun Thian Nok'), ...channelCoverageAttempts('วัดบางขุนเทียนนอก Wat Bang Khun Thian Nok'), rejected({ query: 'retired NRCT abstract download for SU.the.2006.178', channel: 'academic_archive', url: 'https://doi.nrct.go.th/ListDoi/Download/329446?Resolve_DOI=10.14457%2FSU.the.2006.178', disposition: 'rejected_other_documented_reason', reason: 'The formerly selected NRCT download now resolves to a 404 HTML response and cannot serve the abstract.', outcome: 'Retired from selected sources; the live official Silpakorn SURE item record now supplies the abstract.' }), rejected({ query: 'retired NRCT chapter download for SU.the.2006.178', channel: 'academic_archive', url: 'https://doi.nrct.go.th/ListDoi/Download/329450?Resolve_DOI=10.14457%2FSU.the.2006.178', disposition: 'rejected_other_documented_reason', reason: 'The formerly selected NRCT download now resolves to a 404 HTML response and cannot serve chapter 2.', outcome: 'Retired from selected sources; the full thesis linked by the live official Silpakorn SURE record now supplies the chapter.' }), blocked({ query: 'https://pantip.com/topic/44136870', channel: 'public_social_ugc', accessOutcome: 'network_or_tool_failure', platform: 'Pantip', outcome: 'A recent search result could not be opened canonically; its comments about access were excluded.' })], story, limitationsTh: story.limitations })
}

// King Rama IX Golden Jubilee Temple: modest functional intention plus dated living activity.
{
  const id = '6431f89b-07b9-4c5b-b5a1-e850a49174d6'
  const sources = [
    source({ id: 'r9-src-rdpb', url: 'https://web.rdpb.go.th/TH/Projects/ประเภทของโครงการด้านต่างๆ-c54/สวัสดิการสังคม-การศึกษา-v245', title: 'วัดพระราม ๙ กาญจนาภิเษก', publisher: 'สำนักงาน กปร.', channel: 'official_web', grade: 'A', authority: 'stated project intention and social-welfare/education framing', locator: 'project text describing a small, simple temple, maximum functional benefit, community spiritual centre and บ้าน–วัด–โรงเรียน role', geographic: 'King Rama IX Golden Jubilee Temple project', temporal: 'institutional project description reopened 2026-08-10; intended role, not independently measured outcome', group: 'rdpb_project_record', caps: ['stated_design_intent', 'stated_community_role'], supports: ['small/simple/max-function intention', 'บ้าน–วัด–โรงเรียน intention'], limitations: ['does not measure present outcomes, opening, access or activity frequency'] }),
    source({ id: 'r9-src-bma-monitor', url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?ID=61910&r=site%2Fprojectview', title: 'กิจกรรมศาสนาและชุมชน ณ วัดพระราม 9 กาญจนาภิเษก', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal activity records', locator: '29 and 31 May 2026 activity entries and 2025–2026 Sunday Buddhist school programme', geographic: 'named temple activity site', temporal: 'dated organiser records only; not an everyday schedule', group: 'bma_policy_monitor_61910', caps: ['dated_activity_only'], supports: ['May 2026 cleanup and tree-candle activity', 'dated Sunday Buddhist school programme'], limitations: ['not proof of daily access, recurring availability or general community outcome'] }),
    source({ id: 'r9-src-district-directory', url: 'https://webportal.bangkok.go.th/public/huaikhwang/page/sub/869', title: 'ข้อมูลทั่วไปเขตห้วยขวาง', publisher: 'สำนักงานเขตห้วยขวาง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'district directory identity and public institutional contact listing', locator: 'temple list includes Wat Rama IX Kanchanaphisek and telephone numbers', geographic: 'Huai Khwang district directory', temporal: 'live directory reopened 2026-08-10; no operating hours', group: 'bma_huai_khwang_directory', caps: ['directory_identity'], supports: ['temple identity in district directory'], limitations: ['directory contact is not current opening, access, event or route proof'] }),
    source({ id: 'r9-src-dasta', url: 'https://cbtthailand.dasta.or.th/webapp/relattraction/content/2998/', title: 'วัดพระราม 9 กาญจนาภิเษก', publisher: 'องค์การบริหารการพัฒนาพื้นที่พิเศษเพื่อการท่องเที่ยวอย่างยั่งยืน', channel: 'community_web', grade: 'B', authority: 'government tourism-directory identity and interpretation lead only', locator: 'identity and descriptive account; undated opening-hour field separately rejected', geographic: 'named temple', temporal: 'undated live directory reopened 2026-08-10', group: 'dasta_cbt_attraction_2998', caps: ['identity_counter_signal_only'], supports: ['research-only identity and intention comparison'], limitations: ['hours are undated and not operator-confirmed; no access, route or ordinary-day condition claim'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'r9-src-thairath-2025', url: 'https://www.thairath.co.th/news/local/2880088', title: 'ข่าวกิจกรรมวัดพระราม 9 กาญจนาภิเษก เดือนกันยายน 2568', publisher: 'ไทยรัฐ', channel: 'news', grade: 'C', authority: 'dated secondary event announcement only', locator: '1 September 2025 report of a temple invitation beginning 4 September 2025 on Thursdays at 17:00', geographic: 'one reported activity at the named temple', temporal: 'dated September 2025 announcement; recurrence and currentness unverified', group: 'thairath_news_2880088', caps: ['secondary_dated_activity_counter_signal'], supports: ['research-only currentness lead for one announced activity'], limitations: ['not the temple operator, not an evergreen schedule and not evidence of present access'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
  ]
  const claims = [
    claim({ id: 'r9-claim-intent', th: 'สำนักงาน กปร. อธิบายเจตนาของวัดพระราม 9 กาญจนาภิเษกว่าเป็นวัดขนาดเล็ก เรียบง่าย และใช้ประโยชน์ได้สูงสุด; คำเหล่านี้เป็นเจตนาของโครงการ ไม่ใช่ผลประเมินความสำเร็จในปัจจุบัน', type: 'stated_design_intent', sources: [support('r9-src-rdpb', 'small, simple, maximum-function wording')], grain: 'institutional project intention', cap: 'attribute as intent; no outcome claim' }),
    claim({ id: 'r9-claim-bowon', th: 'หน้าเดียวกันวางบทบาทที่ตั้งใจไว้ให้เป็นศูนย์รวมจิตใจและพื้นที่กิจกรรมแบบ “บ้าน–วัด–โรงเรียน”; หน้านี้จึงเล่าความสัมพันธ์ที่โครงการหวังสร้าง ไม่เหมารวมว่าคนทั้งชุมชนใช้วัดแบบเดียวกัน', type: 'stated_community_role', risk: 'medium', sources: [support('r9-src-rdpb', 'community spiritual centre and บ้าน–วัด–โรงเรียน wording')], grain: 'stated programme role', cap: 'intended relationship only; no universalised lived pattern' }),
    claim({ id: 'r9-claim-activities', th: 'หน้าติดตามของกรุงเทพมหานครบันทึกกิจกรรมจิตอาสาดูแลศาสนสถานวันที่ 29 พฤษภาคม 2569 และกิจกรรมเวียนเทียนต้นไม้วันที่ 31 พฤษภาคม 2569 ที่วัดแห่งนี้; สองวันที่มีชื่อชัดบอกกิจกรรมตามวาระ ไม่ใช่ตารางทุกวัน', type: 'dated_living_activity', sources: [support('r9-src-bma-monitor', '29 and 31 May 2026 entries')], grain: 'two dated organiser activities at the temple', cap: 'dated events only', freshness: 'dated_current' }),
    claim({ id: 'r9-claim-learning', th: 'หน้าเดียวกันยังลงโครงการโรงเรียนพระพุทธศาสนาวันอาทิตย์ช่วงตุลาคม 2568–กันยายน 2569 จึงเห็นว่าผู้จัดบันทึกกิจกรรมการเรียนรู้ทางศาสนาไว้ในช่วงนั้น โดยไม่ได้บอกว่ามีรอบถัดไป', type: 'dated_learning_programme', sources: [support('r9-src-bma-monitor', 'October 2025–September 2026 programme record')], grain: 'one dated programme period', cap: 'programme-period evidence only', freshness: 'dated_current' }),
    claim({ id: 'r9-claim-directory', th: 'สำนักงานเขตห้วยขวางลงชื่อวัดพระราม 9 กาญจนาภิเษกไว้ในบัญชีวัดของเขต แต่หน้าบัญชีไม่ได้ให้เวลาเปิดหรือเงื่อนไขเข้า จึงบอกได้เพียงตัวตนของวัด', type: 'district_directory_identity_with_cap', sources: [support('r9-src-district-directory', 'district temple list')], grain: 'district directory entry', cap: 'identity only; no access' }),
  ]
  const story = {
    scopeNote: 'ฉบับนี้อ่านวัดจากเจตนา “เล็ก เรียบง่าย ใช้ประโยชน์” คู่กับกิจกรรมที่มีวันที่ ไม่แปลงบทบาทที่ตั้งใจไว้เป็นผลลัพธ์ของชุมชนทั้งหมด',
    truthStatement: 'ความหมายของวัดนี้อยู่ที่ขนาดของความตั้งใจ—เรียบง่ายพอให้กิจกรรมจริงมีพื้นที่ โดยไม่ต้องทำให้ความศรัทธาเป็นอนุสาวรีย์สำหรับผู้มาเยือน',
    quickAnswer: 'อ่านที่นี่เพื่อเชื่อมเจตนาการออกแบบ ศาสนา และกิจกรรมชุมชนที่มีวันที่; หากต้องใช้เวลาเปิด เส้นทาง หรือกำหนดการของวันไป ควรเช็กกับวัดก่อนเดินทาง',
    goodFor: 'ผู้อ่านที่สนใจวัดในฐานะสถาบันใช้งานจริง และแยกเจตนาของโครงการออกจากกิจกรรมที่เกิดขึ้นตามวันที่ระบุ',
    lessIdealFor: 'ผู้ที่ต้องพึ่งเวลาแน่นอน ทางไร้ขั้น กำหนดการล่วงหน้า หรือหวังถ่ายภาพพิธี',
    friction: 'ก่อนวางแผนจริงยังต้องเช็กเวลา ทางเข้า พิธี ทางข้าม ที่นั่ง ห้องน้ำ การเข้าร่วมกิจกรรม และทางกลับกับวัดหรือผู้ดูแล',
    headline: 'วัดเล็กไม่ได้แปลว่าเรื่องเล็ก—ถ้าอ่านคำว่า “ใช้ประโยชน์” ข้างวันที่คนลงมือจริง',
    pullLine: 'เจตนาที่เรียบง่ายมีน้ำหนักเมื่อมองคู่กับกิจกรรมที่เกิดขึ้นจริงตามวันที่ระบุ',
    paragraphs: [['r9-claim-intent', 'r9-claim-bowon'], ['r9-claim-activities', 'r9-claim-learning'], ['r9-claim-directory']],
    chapters: [
      { chapterId: 'r9-scene-intent', kicker: 'เจตนาไม่ใช่ผลประเมิน', title: 'เล็ก เรียบง่าย ใช้ประโยชน์', body: 'อ่านคำว่า “เล็ก เรียบง่าย ใช้ประโยชน์ได้สูงสุด” ในฐานะเจตนาของโครงการ แล้ววางบทบาทบ้าน–วัด–โรงเรียนไว้ข้างกัน ถ้อยคำเหล่านี้บอกสิ่งที่อยากให้เกิด ไม่ได้ให้คะแนนผลลัพธ์หรือพูดแทนคนทั้งชุมชน', claimIds: ['r9-claim-intent', 'r9-claim-bowon'], respectNote: 'อย่าใช้ความเรียบง่ายเป็นเหตุเข้าไปทุกพื้นที่; การใช้งานของวัดและผู้สักการะมาก่อน' },
      { chapterId: 'r9-scene-dates', kicker: 'กิจกรรมต้องมีวันที่', title: 'สองวันในเดือนพฤษภาคมกับหนึ่งช่วงการเรียนรู้', body: 'บันทึกกิจกรรมมีประโยชน์เมื่อวันที่ยังอยู่ครบ: สองวาระในเดือนพฤษภาคม 2569 และโรงเรียนวันอาทิตย์ช่วงตุลาคม 2568–กันยายน 2569 ทำให้เห็นวัดกำลังทำงาน โดยไม่กลายเป็นตารางถาวร', claimIds: ['r9-claim-activities', 'r9-claim-learning'], respectNote: 'ไม่สรุปกิจกรรมตามวาระว่าเป็นภาพแทนชีวิตทุกวันหรือทุกคน' },
      { chapterId: 'r9-scene-threshold', kicker: 'ชื่อในบัญชีไม่ใช่ประตู', title: 'บัญชีรายชื่อไม่ได้บอกเวลาเข้า', body: 'สำนักงานเขตห้วยขวางลงชื่อวัดไว้ในบัญชี จึงช่วยแยกตัวตนของสถานที่ แต่ไม่ได้บอกทางเข้าหรือเวลา ขั้นตอนใช้งานจริงจึงยังเป็นเรื่องของป้ายและผู้ดูแลวัดในวันนั้น', claimIds: ['r9-claim-directory'], respectNote: 'ให้ป้าย ผู้ดูแล และพิธีวันจริงกำหนดการเข้า' },
    ],
    respect: templeReaderSafety.r9.respect,
    faqs: [['วัดนี้ตั้งใจให้เรียบง่ายจริงไหม?', 'สำนักงาน กปร. ใช้คำว่าเล็ก เรียบง่าย และใช้ประโยชน์ได้สูงสุดในคำอธิบายเจตนาโครงการ', ['r9-claim-intent']], ['มีกิจกรรมชุมชนไหม?', 'มีบันทึกกิจกรรมและโครงการที่ระบุวันที่ แต่ไม่ควรแปลงเป็นตารางประจำหรือผลลัพธ์ของคนทั้งชุมชน', ['r9-claim-activities', 'r9-claim-learning']], ['เปิดกี่โมง?', 'บัญชีของเขตมีชื่อวัดแต่ไม่มีเวลาเปิด จึงควรเช็กกับวัดก่อนเดินทาง', ['r9-claim-directory']], ['เข้าร่วมกิจกรรมได้ไหม?', 'ข้อมูลที่มีระบุเฉพาะวันที่และช่วงโครงการ ควรเช็กประกาศล่าสุดกับวัดก่อนเดินทางหรือเข้าร่วม', ['r9-claim-activities', 'r9-claim-learning']]],
    fieldClaims: {
      truthStatement: ['r9-claim-intent', 'r9-claim-bowon', 'r9-claim-activities'],
      quickAnswer: ['r9-claim-intent', 'r9-claim-bowon', 'r9-claim-activities', 'r9-claim-learning', 'r9-claim-directory'],
      goodFor: ['r9-claim-intent', 'r9-claim-bowon', 'r9-claim-activities', 'r9-claim-learning'],
      lessIdealFor: ['r9-claim-directory'],
      mainFriction: ['r9-claim-directory'],
      headline: ['r9-claim-intent', 'r9-claim-activities'],
      pullLine: ['r9-claim-intent', 'r9-claim-activities'],
      aftertaste: ['r9-claim-intent', 'r9-claim-activities'],
    },
    limitations: templeReaderSafety.r9.limitations,
  }
  specs.push({ cohort: 'C16', locale: { id, rank: 99, slug: 'king-rama-ix-golden-jubilee-temple', nameTh: 'วัดพระราม 9 กาญจนาภิเษก', nameEn: 'King Rama IX Golden Jubilee Temple' }, aliases: ['วัดพระราม 9', 'Wat Praram 9', 'วัดพระราม ๙ กาญจนาภิเษก'], semanticFeature: 'living Buddhist temple documented through stated small-functional design intent and dated municipal activities', sameNameConfusions: ['The temple and Rama IX Road are distinct entities.', 'The reference geometry interior ring is a containment rule, not a sacred, legal or access boundary.'], entityStatus: 'resolved_temple_identity_current_access_unverified', entityEvidence: sources.map((row) => row.sourceId), sources, claims, candidates: [], conflicts: [{ conflictId: 'r9-conflict-intent-outcome', topic: 'stated intent versus measured outcome', positions: [{ sourceIds: ['r9-src-rdpb'], statement: 'The project record states an intended small, simple, functional community role.' }, { sourceIds: ['r9-src-bma-monitor'], statement: 'The activity record documents particular dated events and a programme period.' }], resolution: 'Keep intent attributed and use dated activities only as dated examples; do not generalise community outcomes.', status: 'resolved_for_bounded_wording' }], prewriting: makePrewriting({ prefix: 'r9', truth: story.truthStatement, claims, respect: templeReaderSafety.r9.respect }), outputType: 'source_limited_planning_draft', failedGateCodes: ['CURRENT_TEMPLE_ACCESS_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'WORSHIP_CONDITIONS_UNVERIFIED', 'MEDIA_GAP'], documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no recurring-activity promise', 'no hero'], unresolvedGaps: ['current operator/temple confirmation', 'opening and activity participation', 'crossing and step-free path', 'toilets and seating', 'media exact-file and ring-aware location review'], attempts: [...standardPlatformAttempts('วัดพระราม 9 กาญจนาภิเษก King Rama IX Golden Jubilee Temple'), ...channelCoverageAttempts('วัดพระราม 9 กาญจนาภิเษก King Rama IX Golden Jubilee Temple'), blocked({ query: 'https://www.facebook.com/วัดพระราม-๙-กาญจนาภิเษก-695592723847528/', channel: 'official_social', platform: 'Facebook', accessOutcome: 'network_or_tool_failure', outcome: 'The direct page returned a cache/tool failure; no governance, hours or activity claim was taken from snippets.' }), blocked({ query: 'https://commons.wikimedia.org/wiki/File:วัดพระราม_9_กาญจนาภิเษก_King_Rama_IX_Golden_Jubilee_Temple_(35).jpg', channel: 'media_repository', accessOutcome: 'network_or_tool_failure', outcome: 'Exact file page could not be canonically reopened; rights, pixels, camera point, ring-aware containment, crop, privacy, dignity and story fit therefore did not pass.' })], story, limitationsTh: story.limitations })
}

// Wat Phra Si Mahathat: living worship plus history, architecture and dated transit context.
{
  const id = '5c332d64-049e-442d-b6ab-100f66d84163'
  const sources = [
    source({ id: 'wps-src-sac', url: 'https://seaarts.sac.or.th/artwork/177', title: 'วัดพระศรีมหาธาตุ บางเขน', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'academic_archive', grade: 'B', authority: 'scholarly artwork record of identity, construction, architecture and attributed interpretation', locator: 'history, architecture and academic-information sections; opening 24 June 1942; former Wat Prachathipatai; concrete cruciform plan', geographic: 'Wat Phra Si Mahathat, Bang Khen', temporal: 'record dated 2016-09-15; stable history/architecture, current access unverified', group: 'sac_seaarts_record_177', caps: ['documented_history', 'architectural_description', 'attributed_scholarly_interpretation'], supports: ['construction/opening history', 'former name and rename context', 'concrete cruciform architecture', 'scholarly interpretation'], limitations: ['not current access, worship schedule or consensus on political meaning'] }),
    source({ id: 'wps-src-pridi', url: 'https://pridi.or.th/th/content/2021/01/589', title: 'วัดพระศรีมหาธาตุกับความทรงจำประชาธิปไตย', publisher: 'สถาบันปรีดี พนมยงค์', channel: 'reputable_editorial', grade: 'B', authority: 'movement-affiliated historical interpretation with named author and date', locator: 'author-attributed account of the 1940 cabinet project, Wat Prachathipatai name, relic/Bodhi branch and renaming', geographic: 'Wat Phra Si Mahathat and its historical-political memory', temporal: 'published 30 January 2021, reprinting a 2008 memorial article', group: 'pridi_institute_2021_article', caps: ['attributed_historical_interpretation'], supports: ['attributed naming and civic-memory context'], limitations: ['not a neutral consensus source; sensitive funerary details omitted from reader prose'] }),
    source({ id: 'wps-src-onab', url: 'https://ssc.onab.go.th/th/content/category/detail/id/9/iid/101387', title: 'พิธีมอบประกาศนียบัตรบาลีสนามหลวง ณ วัดพระศรีมหาธาตุ', publisher: 'สำนักงานพระพุทธศาสนาแห่งชาติ', channel: 'official_web', grade: 'A', authority: 'dated organiser schedule for a religious education ceremony', locator: '9 May 2025 notice scheduling the ceremony for 18 May 2025 at the temple', geographic: 'named temple as one ceremony site', temporal: 'dated May 2025 event only', group: 'onab_pali_ceremony_2025', caps: ['dated_religious_activity'], supports: ['dated Pali examination certificate ceremony'], limitations: ['not a daily schedule, general opening or ordinary-day access'] }),
    source({ id: 'wps-src-mrta', url: 'https://www.mrta.co.th/th/news-release/31052', title: 'รฟม. พร้อมให้บริการรถไฟฟ้ามหานคร ปี 2569', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'dated rail-authority service statement and interchange naming', locator: '7 January 2026 release: Pink Line service 06:00–24:00 and Wat Phra Sri Mahathat connection to Green Line', geographic: 'rail system and interchange station, not temple threshold', temporal: 'dated 7 January 2026; live service may change', group: 'mrta_2026_service_release', caps: ['dated_system_hours', 'station_interchange_identity'], supports: ['station connection and dated system hours'], limitations: ['does not establish station exit, temple path, lifts, crossing, temple hours or accessibility'] }),
    source({ id: 'wps-src-chula-catalog', url: 'https://www.car.chula.ac.th/display7.php?bib=1825428', title: 'การเมืองในสถาปัตยกรรม สมัยรัชกาลที่ 1–พ.ศ. 2500', publisher: 'สำนักงานวิทยทรัพยากร จุฬาลงกรณ์มหาวิทยาลัย', channel: 'academic_archive', grade: 'B', authority: 'bibliographic identity and table-of-contents evidence only', locator: 'catalogue record for Chatri Prakitnonthakan, 2009; chapter title naming Wat Phra Si Mahathat as a democracy-symbol temple', geographic: 'bibliographic reference to one scholarly chapter', temporal: '2009 book catalogue record', group: 'chula_library_catalog_1825428', caps: ['bibliographic_locator_only'], supports: ['existence of a named scholarly treatment'], limitations: ['catalogue does not expose the chapter argument and cannot support its detailed claims'] }),
  ]
  const claims = [
    claim({ id: 'wps-claim-history', th: 'ระเบียน ศมส. ระบุว่าวัดสร้างในสมัยรัฐบาลจอมพล ป. พิบูลสงคราม และมีพิธีเปิดกับมอบให้คณะสงฆ์วันที่ 24 มิถุนายน 2485; วันที่นี้เป็นส่วนของประวัติวัด ไม่ได้ทำให้ศาสนสถานวันนี้มีความหมายเพียงมิติการเมือง', type: 'documented_construction_history', risk: 'medium', sources: [support('wps-src-sac', 'history section and 24 June 1942 opening')], grain: 'temple construction/opening history', cap: 'documented history; no politics-only reduction' }),
    claim({ id: 'wps-claim-name', th: 'ระเบียน ศมส. และบทความสถาบันปรีดีอธิบายว่าชื่อแรกคือ “วัดประชาธิปไตย” ก่อนเปลี่ยนเป็นวัดพระศรีมหาธาตุเมื่อมีพระบรมสารีริกธาตุและกิ่งพระศรีมหาโพธิ์จากอินเดีย; บทความสถาบันปรีดีต้องอ่านในฐานะมุมมองที่มีเจ้าของชัดเจน', type: 'name_history_with_attribution', risk: 'medium', sources: [support('wps-src-sac', 'former-name and relic/Bodhi context'), support('wps-src-pridi', 'named-author historical interpretation', 'context_only')], grain: 'temple naming history', cap: 'historical account with publisher attribution' }),
    claim({ id: 'wps-claim-architecture', th: 'ระเบียน ศมส. อธิบายอาคารคอนกรีตผังรูปกากบาทและหลังคาไทยที่ลดรายละเอียดประดับ; รูปทรงนี้เป็นสิ่งที่สังเกตได้จากบันทึกสถาปัตยกรรมโดยไม่ต้องตัดสินความหมายทางการเมืองแทนทุกคน', type: 'architectural_description', sources: [support('wps-src-sac', 'architecture section')], grain: 'temple architecture', cap: 'descriptive architecture only' }),
    claim({ id: 'wps-claim-scholar', th: 'ในส่วนข้อมูลวิชาการ ระเบียน ศมส. บอกว่า “นักวิชาการบางท่าน” อ่านการลดเครื่องประดับเป็นภาษาสถาปัตยกรรมหลัง 2475; นี่จึงเป็นข้อเสนอของนักวิชาการ ไม่ใช่ความหมายเดียวของวัด', type: 'attributed_scholarly_interpretation', risk: 'medium', sources: [support('wps-src-sac', 'academic information: some scholars interpret')], grain: 'scholarly interpretation of architecture', cap: 'attribute; no consensus or exclusive meaning' }),
    claim({ id: 'wps-claim-living', th: 'สำนักงานพระพุทธศาสนาแห่งชาติลงประกาศวันที่ 9 พฤษภาคม 2568 เรื่องพิธีมอบประกาศนียบัตรบาลีสนามหลวงที่จะจัดที่วัดวันที่ 18 พฤษภาคม 2568; ข้อมูลนี้บอกกิจกรรมทางศาสนาตามวันนั้น ไม่ใช่ตารางประจำ', type: 'dated_living_religious_activity', sources: [support('wps-src-onab', '9 May notice for 18 May 2025 ceremony')], grain: 'one dated religious education ceremony', cap: 'dated event only', freshness: 'dated' }),
    claim({ id: 'wps-claim-transit', th: 'ข่าว รฟม. วันที่ 7 มกราคม 2569 ระบุว่าสถานีวัดพระศรีมหาธาตุของสายสีชมพูเชื่อมสายสีเขียว และให้เวลาระบบสายสีชมพู 06.00–24.00 น.; ข้อมูลนี้หยุดที่ระบบราง ไม่ได้บอกทางออก ทางข้าม ลิฟต์ หรือทางเข้าวัด', type: 'dated_transit_cap', risk: 'high', sources: [support('wps-src-mrta', 'service hours and interchange statement')], grain: 'rail system/interchange station', cap: 'dated rail-system context; no temple route', freshness: 'current' }),
    claim({ id: 'wps-claim-bibliography', th: 'บัญชีห้องสมุดจุฬาฯ ระบุว่าหนังสือของชาตรี ประกิตนนทการ พ.ศ. 2552 มีบทที่ตั้งคำถามเรื่องวัดพระศรีมหาธาตุกับสัญลักษณ์ประชาธิปไตย แต่บัญชีหนังสือไม่เปิดเนื้อหาพอจะยืมข้อสรุปละเอียดมาใช้', type: 'bibliographic_locator_with_cap', sources: [support('wps-src-chula-catalog', 'catalogue title and contents')], grain: 'bibliographic record', cap: 'locator only; no chapter-argument claim' }),
  ]
  const story = {
    scopeNote: 'ฉบับนี้วางการสักการะและกิจกรรมทางศาสนาไว้คู่กับประวัติชื่อ สถาปัตยกรรม และความทรงจำสาธารณะ ไม่ลดวัดให้เป็นการเมืองหรือสถานีรถไฟ',
    truthStatement: 'วัดพระศรีมหาธาตุอ่านได้ลึกขึ้นเมื่อวันเปิด อาคารคอนกรีต การเรียนบาลี และสถานีต่อรถยังคงเป็นคนละชั้นของสถานที่เดียวกัน',
    quickAnswer: 'อ่านที่นี่เพื่อเข้าใจศาสนสถานที่มีทั้งชีวิตทางศาสนา ประวัติสาธารณะ และภาษาสถาปัตยกรรม; หากต้องใช้เส้นทางจากสถานีหรือเวลาเข้าวัดที่แน่นอน ควรเช็กกับวัดและผู้ให้บริการก่อนเดินทาง',
    goodFor: 'ผู้อ่านที่สนใจประวัติศาสตร์ สถาปัตยกรรม และศาสนาที่ดำเนินอยู่ โดยแยกคำอธิบายในเอกสารออกจากการตีความ',
    lessIdealFor: 'ผู้ที่ต้องพึ่งทางไร้ขั้น เวลาเข้าวัดแน่นอน ช่วงเงียบแน่นอน หรือทางต่อจากสถานีแบบครบต้นทางถึงปลายทาง',
    friction: 'ก่อนวางแผนจริงยังต้องเช็กทางออก ทางข้าม ลิฟต์ ทางเข้าวัด พิธี เวลา ห้องน้ำ ที่นั่ง การถ่ายภาพ และทางกลับ',
    headline: 'อย่าหยุดที่วันที่ 24 มิถุนายน—ฟังอาคาร เอกสาร และกิจกรรมศาสนาในจังหวะของมันเอง',
    pullLine: 'วัดหนึ่งแห่งไม่ต้องเลือกว่าจะเป็นประวัติศาสตร์หรือศาสนสถาน เมื่อแต่ละชั้นยังมีเจ้าของและจังหวะของตัวเอง',
    paragraphs: [['wps-claim-history', 'wps-claim-name'], ['wps-claim-architecture', 'wps-claim-scholar'], ['wps-claim-living']],
    chapters: [
      { chapterId: 'wps-scene-history', kicker: 'ชื่อและวันที่มีเจ้าของ', title: 'ประวัติสาธารณะไม่ใช่ความหมายทั้งหมด', body: 'วันที่ 24 มิถุนายน 2485 กับชื่อเดิม “วัดประชาธิปไตย” เป็นชั้นประวัติสาธารณะของวัด คงชั้นนั้นไว้ แต่ไม่ปล่อยให้บดบังพระบรมสารีริกธาตุ กิ่งพระศรีมหาโพธิ์ และชีวิตทางศาสนาที่ดำเนินต่อมา', claimIds: ['wps-claim-history', 'wps-claim-name'], respectNote: 'วางมิติการเมืองไว้ข้างมิติศาสนา ไม่ใช้พิธีหรือผู้สักการะเป็นภาพประกอบข้อถกเถียง' },
      { chapterId: 'wps-scene-building', kicker: 'รูปทรงก่อนข้อสรุป', title: 'คอนกรีต ผังกากบาท และการลดเครื่องประดับ', body: 'เริ่มจากรูปทรงที่อธิบายได้: คอนกรีต ผังกากบาท และเครื่องประดับที่ลดลง จากนั้นค่อยแยกคำอธิบายอาคารออกจากข้อเสนอของนักวิชาการ และแยกทั้งสองอย่างออกจากบัญชีหนังสือที่เพียงชี้ไปยังบทหนึ่ง', claimIds: ['wps-claim-architecture', 'wps-claim-scholar', 'wps-claim-bibliography'], respectNote: 'แยกสิ่งที่ระเบียนอธิบาย สิ่งที่นักวิชาการเสนอ และสิ่งที่บัญชีหนังสือเพียงชี้ทาง' },
      { chapterId: 'wps-scene-living', kicker: 'กิจกรรมมีวันที่', title: 'วัดยังทำงานทางศาสนา ขณะที่สถานีทำงานเรื่องการต่อรถ', body: 'พิธีบาลีตามวันที่หนึ่งบอกว่าวัดทำงานด้านการเรียนรู้ศาสนา ส่วนข่าวสถานีบอกว่าระบบรางทำงานด้านการต่อรถ นาฬิกาสองเรือนนี้ไม่ใช่เรือนเดียวกัน จึงใช้เวลาสายสีชมพูตอบเวลาเข้าวัดไม่ได้', claimIds: ['wps-claim-living', 'wps-claim-transit'], respectNote: 'อย่าใช้ชั่วโมงรถไฟเป็นเวลาเข้าวัด และให้พิธีวันจริงกำหนดระยะของผู้มาเยือน' },
    ],
    respect: templeReaderSafety.wps.respect,
    faqs: [['วัดนี้เกี่ยวกับประชาธิปไตยอย่างไร?', 'มีประวัติชื่อเดิมและงานวิชาการที่ตีความเช่นนั้น แต่ต้องระบุเจ้าของมุมมองและไม่ลดวัดที่ยังมีชีวิตให้เหลือความหมายเดียว', ['wps-claim-name', 'wps-claim-scholar']], ['วัดยังมีกิจกรรมทางศาสนาไหม?', 'มีประกาศงานบาลีที่ระบุวันในเดือนพฤษภาคม 2568 ซึ่งบอกกิจกรรมตามวันนั้น ไม่ใช่ตารางประจำ', ['wps-claim-living']], ['สถานีเชื่อมสายสีเขียวจริงไหม?', 'ข่าว รฟม. เดือนมกราคม 2569 ระบุการเชื่อม แต่ไม่ได้บอกทางออก ทางข้าม หรือลิฟต์ถึงประตูวัด', ['wps-claim-transit']], ['เข้าได้กี่โมง?', 'เรื่องนี้ไม่มีเวลาปัจจุบันจากวัดหรือผู้ดูแล จึงควรเช็กก่อนเดินทาง', ['wps-claim-living', 'wps-claim-transit']]],
    fieldClaims: {
      truthStatement: ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living'],
      quickAnswer: ['wps-claim-history', 'wps-claim-name', 'wps-claim-architecture', 'wps-claim-living', 'wps-claim-transit'],
      goodFor: ['wps-claim-history', 'wps-claim-name', 'wps-claim-architecture', 'wps-claim-scholar', 'wps-claim-living'],
      lessIdealFor: ['wps-claim-transit'],
      mainFriction: ['wps-claim-transit'],
      headline: ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living'],
      pullLine: ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living', 'wps-claim-scholar'],
      aftertaste: ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living', 'wps-claim-scholar'],
    },
    limitations: [...templeReaderSafety.wps.limitations, 'ความหมายทางการเมืองเป็นข้อเสนอที่ต้องระบุแหล่ง ไม่ใช่ความหมายเดียวของวัด'],
  }
  specs.push({ cohort: 'C16', locale: { id, rank: 100, slug: 'wat-phra-si-mahathat-bang-khen', nameTh: 'วัดพระศรีมหาธาตุ บางเขน', nameEn: 'Wat Phra Si Mahathat, Bang Khen' }, aliases: ['วัดพระศรี', 'Wat Pra Sri', 'วัดประชาธิปไตย'], semanticFeature: 'living Buddhist temple with documented post-1932 civic history, concrete architecture and dated religious activity', sameNameConfusions: ['Wat Phra Si Mahathat station is a rail interchange, not the temple threshold.', 'Political-historical interpretation is one layer and must not erase living worship.'], entityStatus: 'resolved_living_temple_identity_current_access_unverified', entityEvidence: ['wps-src-sac', 'wps-src-onab'], sources, claims, candidates: [], conflicts: [{ conflictId: 'wps-conflict-meaning', topic: 'living worship versus civic-political interpretation', positions: [{ sourceIds: ['wps-src-onab'], statement: 'A dated organiser notice documents living religious education activity.' }, { sourceIds: ['wps-src-sac', 'wps-src-pridi', 'wps-src-chula-catalog'], statement: 'Historical and scholarly sources document civic-political naming and interpretation.' }], resolution: 'Present both as separately sourced layers; attribute interpretation and never make politics the temple’s only meaning.', status: 'resolved_for_plural_story' }], prewriting: makePrewriting({ prefix: 'wps', truth: story.truthStatement, claims, respect: templeReaderSafety.wps.respect }), outputType: 'source_limited_planning_draft', failedGateCodes: ['CURRENT_TEMPLE_ACCESS_UNVERIFIED', 'STATION_TO_TEMPLE_PATH_UNVERIFIED', 'WORSHIP_CONDITIONS_UNVERIFIED', 'MEDIA_GAP'], documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no temple-hour claim', 'no hero'], unresolvedGaps: ['current temple/operator source', 'opening and worship conditions', 'station exit/lift/crossing to temple', 'toilets and seating', 'media exact-file and dignity review'], attempts: [...standardPlatformAttempts('วัดพระศรีมหาธาตุ บางเขน Wat Phra Si Mahathat'), ...channelCoverageAttempts('วัดพระศรีมหาธาตุ บางเขน Wat Phra Si Mahathat'), blocked({ query: 'site:drt.go.th วัดพระศรีมหาธาตุ N17 PK16 2569 ตรวจสถานี', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'A recent Department of Rail Transport result was discovered but its exact page was not canonically opened; snippet details were excluded.' }), rejected({ query: 'วัดพระศรีมหาธาตุ บางเขน current hours', channel: 'review_platform', platform: 'Trip.com', url: 'https://www.trip.com/travel-guide/attraction/bangkok/wat-phra-si-mahathat-56037358/', disposition: 'rejected_unverifiable_claim', reason: 'Directory/review hours were not corroborated by the temple or operator and were rejected.', outcome: 'Opened only as a volatile access counter-signal; no hour claim retained.' }), blocked({ query: 'วัดพระศรีมหาธาตุ บางเขน Facebook 2569', channel: 'official_social', platform: 'Facebook', accessOutcome: 'no_results', outcome: 'No page with verified temple governance and readable current details was retained.' })], story, limitationsTh: story.limitations })
}

for (const spec of specs) {
  spec.receiptContractVersion = 'citywiki-research-attempt-receipt-contract-v1'
  spec.strictReceiptRecovery = false
  spec.saturation = {
    reached: false,
    status: 'not_claimed_fresh_targeted_research_has_open_gaps',
    allAccessibleChannelsExhausted: false,
    unavailableChannelsDocumented: true,
  }
}

export const c16LocaleIds = Object.freeze(specs.map((row) => row.locale.id))
