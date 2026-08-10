import { getC14EditorialTrials } from './wave-c14-editorial-trials.mjs'

const reopenedAt = '2026-08-10'

export const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic,
  temporal, group, caps, supports, limitations, publishedDate = null,
  language = 'th', category = 'place_evidence', receiptDisposition = 'selected_source',
  publicProjectionEligible = true, circularity = 'none',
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
  circularityRisk: circularity,
  claimCaps: caps,
  supports,
  limitations,
  publishedDate,
  language,
  sourceCategory: category,
  receiptOrigin: 'live_direct_open',
  receiptDisposition,
  publicProjectionEligible,
})

export const support = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

export const claim = ({ id, th, type, sources, grain, cap, risk = 'low', freshness = 'stable' }) => ({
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

export const blocked = ({ query, channel, outcome, accessOutcome = 'no_results', platform = null }) => ({
  query,
  channel,
  platform,
  accessOutcome,
  resultRecords: [],
  outcome,
})

export const rejected = ({ query, channel, url, disposition, reason, outcome, platform = null }) => ({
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

export const channelCoverageAttempts = (label) => [
  blocked({ query: `CityMETER structured record "${label}"`, channel: 'citymeter_structured', outcome: 'Structured context was used only to expand search terms and test containment; it supplied no public-provenance civic, historical or behavioural claim.' }),
  blocked({ query: `site:go.th "${label}" exact public entity`, channel: 'official_web', outcome: 'No additional canonical official page resolved the exact label at the intended grain.' }),
  blocked({ query: `site:bangkok.go.th OR site:webportal.bangkok.go.th "${label}"`, channel: 'official_web', outcome: 'No further municipal origin added a distinct claim within its authority scope.' }),
  blocked({ query: `"${label}" operator owner current access`, channel: 'operator_or_owner', outcome: 'No directly governed page confirmed the intended entity together with current threshold, access and return.' }),
  blocked({ query: `"${label}" site:ac.th OR site:tci-thaijo.org OR site:doi.nrct.go.th`, channel: 'academic_archive', outcome: 'No additional opened scholarly origin changed the entity or route decision.' }),
  blocked({ query: `"${label}" long-form local editorial history`, channel: 'reputable_editorial', outcome: 'No additional attributable long-form result survived place-grain, date and claim-cap review.' }),
  blocked({ query: `"${label}" ข่าว 2568 2569 ทางเข้า ทางเท้า`, channel: 'news', outcome: 'No additional dated report was retained for a current entrance, continuous path or recurring-condition claim.' }),
  blocked({ query: `"${label}" Google Maps current listing`, channel: 'map_platform', platform: 'Google Maps', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The dynamic surface did not yield a stable canonical record; hours, reviews, coordinates and routes were not reconstructed from snippets.' }),
  blocked({ query: `"${label}" Google Street View latest`, channel: 'map_platform', platform: 'Google Street View', accessOutcome: 'blocked_dynamic_or_login', outcome: 'No capture with a verifiable date and end-to-end coverage was retained as current path evidence.' }),
  blocked({ query: `"${label}" OpenStreetMap exact place`, channel: 'map_platform', platform: 'OpenStreetMap', outcome: 'No map object was promoted into an entity, entrance, route or accessibility assertion.' }),
  blocked({ query: `"${label}" Apple Maps exact place`, channel: 'map_platform', platform: 'Apple Maps', outcome: 'No map object was promoted into an entity, coordinate, entrance, route or operation claim.' }),
  blocked({ query: `"${label}" Michelin`, channel: 'review_platform', platform: 'Michelin', outcome: 'No exact result suitable for an entity, quality or operation claim was retained.' }),
  blocked({ query: `"${label}" Wongnai`, channel: 'review_platform', platform: 'Wongnai', outcome: 'No additional canonical listing added a claim beyond any explicitly opened result recorded in this dossier.' }),
  blocked({ query: `"${label}" Tripadvisor`, channel: 'review_platform', platform: 'Tripadvisor', outcome: 'No review result was retained for quality, hours, access or shared place character.' }),
  blocked({ query: `"${label}" Facebook official`, channel: 'official_social', platform: 'Facebook', accessOutcome: 'blocked_dynamic_or_login', outcome: 'Page governance and currentness could not be validated through the login/dynamic surface; snippets were excluded.' }),
  blocked({ query: `"${label}" Instagram recent`, channel: 'public_social_ugc', platform: 'Instagram', outcome: 'No canonical dated post with sufficient place scope and consent context was retained.' }),
  blocked({ query: `"${label}" TikTok recent`, channel: 'video_ugc', platform: 'TikTok', outcome: 'No canonical dated video suitable for a factual claim was retained.' }),
  blocked({ query: `"${label}" YouTube recent`, channel: 'video_ugc', platform: 'YouTube', outcome: 'No directly readable dated video with independently verifiable place and claim scope was retained.' }),
  blocked({ query: `"${label}" public post X`, channel: 'public_social_ugc', platform: 'X', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The social surface yielded no stable post with sufficient authorship, date and place grain.' }),
  blocked({ query: `"${label}" Pantip community account`, channel: 'community_web', platform: 'Pantip', outcome: 'No readable first-person account with verifiable date, authorship and exact place grain was retained.' }),
  blocked({ query: `"${label}" local webboard resident worker account`, channel: 'community_web', outcome: 'No dated account could be made to speak for residents or workers at the intended scale.' }),
  blocked({ query: `"${label}" Thai National Library archive`, channel: 'academic_archive', outcome: 'No additional readable catalogue or primary document expanded the retained historical scope.' }),
  blocked({ query: `"${label}" Internet Archive historic page`, channel: 'community_web', platform: 'Internet Archive', outcome: 'No archived page with a stable owner, date and relevant place grain was retained.' }),
  blocked({ query: `"${label}" current entrance crossing toilet seating return`, channel: 'search_engine', outcome: 'No direct current source verified entrance, crossing, surface, toilet, seating and return together.' }),
  blocked({ query: `"${label}" current opening access official`, channel: 'search_engine', outcome: 'No governed current statement covered the intended area rather than one facility or event.' }),
  blocked({ query: `"${label}" Wikimedia Commons exact file`, channel: 'media_repository', platform: 'Wikimedia Commons', outcome: 'No exact file passed rights, original-file health, pixels, capture date, camera coordinate, containment, privacy, crop, currentness and story-fit gates together.' }),
  blocked({ query: `"${label}" official social recent reusable photo`, channel: 'official_social', platform: 'Facebook/Instagram', accessOutcome: 'blocked_dynamic_or_login', outcome: 'No governed post exposed reusable rights, original dimensions and a precise capture location.' }),
  blocked({ query: `"${label}" commercial neighbourhood guide`, channel: 'search_engine', outcome: 'Commercial catchments and promotional personae were not accepted as community boundaries or resident voices.' }),
]

export const commonLimitations = [
  'ยังไม่มีเส้นทางหรือระยะเวลา เพราะทางเข้า ทางข้าม สภาพพื้น และทางกลับยังไม่ได้ตรวจครบจากต้นทางถึงปลายทาง',
  'เวลาเปิด การเข้าถึง และเงื่อนไขของวันจริงอาจเปลี่ยนได้; ควรเช็กแต่ละจุดกับผู้ดูแลก่อนเดินทาง',
]

export const makePrewriting = ({ prefix, truth, respect, sourceLimited = false }) => {
  const editorialTrials = getC14EditorialTrials(prefix)
  const trueThings = editorialTrials.hooks
    .filter((row) => !String(row.status).startsWith('rejected'))
    .slice(0, 6)
    .map((row, index) => ({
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
      counterTruth: sourceLimited
        ? 'ความมีเสน่ห์ไม่ต้องแลกกับการเดาเวลา ทางเดิน หรือชีวิตคนทำงานให้ครบเกินหลักฐาน'
        : 'ชื่อที่ฟังเหมือนจุดเดียวอาจพาไปคนละถนน แขวง สถาบัน หรือจังหวัดได้',
      localAgency: sourceLimited
        ? 'พ่อค้าแม่ค้า คนขนของ ลูกค้า และคนอยู่กำหนดจังหวะของพื้นที่ก่อนความสะดวกและภาพถ่ายของผู้มาเยือน'
        : 'คนอยู่ คนทำงาน ผู้ใช้บริการ และหน่วยงานเจ้าของชื่อควรเป็นผู้ยืนยันขนาดและความหมายของพื้นที่',
    },
    readerContract: {
      primaryAudience: sourceLimited
        ? 'นักเดินทางอิสระที่อยากเข้าใจย่านค้าผ้าที่กำลังทำงาน ก่อนตัดสินใจว่าจะเหมาะกับตนหรือไม่'
        : 'ผู้อ่านที่ต้องการเลือกปลายทางให้ถูกก่อนวางแผนไป',
      secondaryAudience: 'ผู้มีเวลาจำกัดหรือข้อจำกัดด้านการเดินซึ่งต้องรู้สิ่งที่ยังยืนยันไม่ได้อย่างตรงไปตรงมา',
      decisionPromise: sourceLimited
        ? 'ให้ภาพการค้าหลายชั้น ประวัติที่มีที่มา และแรงเสียดทานปัจจุบัน โดยไม่แต่งเส้นทางหรือเวลา'
        : 'แยกชื่อ สเกล และเขตอำนาจที่ชนกัน โดยไม่แต่งพื้นที่ร่วม เส้นทาง หรือจังหวะชีวิต',
      misfit: 'ไม่ใช่เช็กลิสต์จุดเที่ยว และไม่รับรองเวลา ทางเข้า ความสะดวก หรือสิทธิ์ถ่ายภาพ',
    },
    routeSpine: {
      thesis: 'withheld_until_entity_arrival_crossing_return_and_current_access_are_evidenced',
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'entity grain, current threshold, crossing, construction condition and return evidence remain unresolved',
    },
    smallTrueThings: trueThings,
    nonTransferableSentences: trueThings.map((row) => row.text),
    storySpines: editorialTrials.spines,
    hookTrials: editorialTrials.hooks,
    respectChecklist: respect,
  }
}

export const entitySpec = ({
  prefix, locale, aliases, semanticFeature, confusions, sources, claims, conflicts,
  entityEvidence, publicSeed, attempts = [], noticingTitles, respect, unresolvedGaps,
}) => ({
  cohort: 'C14',
  locale,
  aliases,
  semanticFeature,
  sameNameConfusions: confusions,
  entityStatus: 'unresolved_multiple_public_grains_reference_shape_has_no_confirmed_owner',
  entityEvidence,
  sources,
  claims,
  candidates: [],
  conflicts,
  prewriting: makePrewriting({ prefix, truth: publicSeed.reason, respect }),
  outputType: 'entity_resolution_pack',
  failedGateCodes: ['ENTITY_SCOPE_UNRESOLVED', 'LABEL_OWNER_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'MEDIA_GAP'],
  documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no visit instruction', 'no hero'],
  unresolvedGaps,
  attempts: [...channelCoverageAttempts(`${locale.nameTh} ${locale.nameEn}`), ...attempts],
  publicSeed,
  noticingTitles,
  respectBindings: respect,
  limitationsTh: [...commonLimitations, 'ชื่อที่ได้รับมายังไม่ชี้ชัดว่าเป็นถนน แขวง เขตบริการ สถานี หรือพื้นที่เรื่องเดียวกัน', publicSeed.specificLimitation],
  receiptContractVersion: 'citywiki-research-attempt-receipt-contract-v1',
  strictReceiptRecovery: false,
  saturation: {
    reached: false,
    status: 'not_claimed_fresh_targeted_research_has_open_gaps',
    allAccessibleChannelsExhausted: false,
    unavailableChannelsDocumented: true,
  },
})

export const sourceLimitedSpec = ({
  prefix, locale, aliases, semanticFeature, confusions, sources, claims, conflicts,
  entityEvidence, story, attempts = [], respect, unresolvedGaps, noticingTitles,
}) => ({
  cohort: 'C14',
  locale,
  aliases,
  semanticFeature,
  sameNameConfusions: confusions,
  entityStatus: 'resolved_as_named_commercial_district_current_route_and_access_unverified',
  entityEvidence,
  sources,
  claims,
  candidates: [],
  conflicts,
  prewriting: makePrewriting({ prefix, truth: story.truthStatement, respect, sourceLimited: true }),
  outputType: 'source_limited_planning_draft',
  failedGateCodes: ['CURRENT_CONSTRUCTION_ACCESS_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CURRENT_MARKET_HOURS_UNVERIFIED', 'MEDIA_GAP'],
  documentedDowngrades: ['zero anchors', 'no route', 'no duration', 'no visit instruction', 'no hero'],
  unresolvedGaps,
  attempts: [...channelCoverageAttempts(`${locale.nameTh} ${locale.nameEn}`), ...attempts],
  story,
  noticingTitles,
  respectBindings: respect,
  limitationsTh: [...(story.baseLimitationsTh || commonLimitations), ...story.limitations],
  receiptContractVersion: 'citywiki-research-attempt-receipt-contract-v1',
  strictReceiptRecovery: false,
  saturation: {
    reached: false,
    status: 'not_claimed_fresh_targeted_research_has_open_gaps',
    allAccessibleChannelsExhausted: false,
    unavailableChannelsDocumented: true,
  },
})

export const specs = []

// Bang Bon 5-South — official khwaeng names, a road address and project segments do not resolve “South”.
{
  const sources = [
    source({ id: 'bb5-src-doe', url: 'https://www.doe.go.th/prd/download/download_by_pool_file/147120', title: 'รายชื่อบริษัทจัดหางานให้คนหางานเพื่อไปทำงานในต่างประเทศ ณ วันที่ 6 กรกฎาคม 2569', publisher: 'กรมการจัดหางาน', channel: 'official_web', grade: 'A', authority: 'dated official address wording only', locator: 'page 25, row 149: Soi Bang Bon 5, Soi 5; Bang Bon Nuea; Bang Bon District; live 200 application/pdf on 2026-08-10, 508,977 bytes, SHA-256 3c7d6d84dab66a2873eef57d6339849a0eba7d451251b306ad0e743520e23f9d', geographic: 'one address in Bang Bon Nuea; not a public area boundary', temporal: 'list dated 6 July 2026 and reopened 2026-08-10', group: 'doe_ipd_address_record', caps: ['address_grain_only'], supports: ['Soi Bang Bon 5 Soi 5 address in Bang Bon Nuea'], limitations: ['personal, company, phone and licence details excluded; no south-area identity or public access'], publishedDate: '2026-07-06' }),
    source({ id: 'bb5-src-bma-admin', url: 'https://webportal.bangkok.go.th/bangbon/page/sub/25670/พื้นที่การปกครองและประชากร', title: 'พื้นที่การปกครองและประชากร เขตบางบอน', publisher: 'สำนักงานเขตบางบอน กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district list of khwaeng names', locator: 'lines 345–374 list Bang Bon Nuea, Bang Bon Tai, Khlong Bang Bon and Khlong Bang Phran; data date 1 January 2025', geographic: 'Bang Bon district administrative grain', temporal: 'district data dated 2025-01-01; page reopened 2026-08-10', group: 'bma_bangbon', caps: ['khwaeng_names_only'], supports: ['four official khwaeng names including Bang Bon Nuea and Bang Bon Tai'], limitations: ['does not define Bang Bon 5-South or equate a road side with a khwaeng'] }),
    source({ id: 'bb5-src-bma-soi5', url: 'https://dp.bangkok.go.th/plans70/frontend/web/index.php?ID=57220&r=site%2Fprojectviewun', title: 'ปรับปรุงถนนบางบอน 5 ซอย 5', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal civil-works project title and report scope', locator: 'project ID 57220; reports December 2025–May 2026; 27 May 2026 report mentions crushed stone and V-drain preparation', geographic: 'one named Soi 5 civil-works project', temporal: 'dated project reporting reopened 2026-08-10', group: 'bma_bangbon', caps: ['dated_project_segment', 'reported_work_only'], supports: ['municipal use of Bang Bon 5 Soi 5', 'dated work report'], limitations: ['not whole-road completion, current access, visitor entity or south boundary'] }),
    source({ id: 'bb5-src-bma-bridge', url: 'https://dp.bangkok.go.th/mobile/myproject.php?pid=10000000-7154', title: 'โครงการถนนมาเจริญ–บางบอน 5 และสะพานข้ามคลองภาษีเจริญ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal project naming and stated road-network relationship', locator: 'project page names Ma Charoen–Bang Bon 5 as a north–south road network and a bridge at Khlong Phasi Charoen', geographic: 'one corridor-and-bridge project context', temporal: 'project page reopened 2026-08-10; tracker dates and progress excluded', group: 'bma_bangbon', caps: ['corridor_name', 'bridge_name', 'network_orientation'], supports: ['Bang Bon 5 as a road-network name', 'named canal crossing'], limitations: ['inconsistent tracker values excluded; no current access, whole-road condition or south-area definition'] }),
    source({ id: 'bb5-src-iconrich-collision', url: 'https://iconrich.co.th/contact.php', title: 'ICON RICH contact page', publisher: 'ICON RICH', channel: 'operator_or_owner', grade: 'C', authority: 'owner-published address wording as a cross-province counter-signal only', locator: 'lines 23–26 pair Bang Bon 5 Soi 5 with Khae Rai, Krathum Baen, Samut Sakhon', geographic: 'one workplace address in Samut Sakhon, outside the Bangkok target', temporal: 'live owner page reopened 2026-08-10; tax and contact details excluded', group: 'iconrich_owner_address', caps: ['cross_province_address_collision'], supports: ['same road/soi wording appears in a Samut Sakhon address'], limitations: ['wrong jurisdiction; not public access, target identity or a Bangkok address'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'bb5-src-yellowpages', url: 'https://www.yellowpages.co.th/profile/First-Air-93X7Cm4gl', title: 'First Air directory record', publisher: 'Thailand YellowPages', channel: 'review_platform', grade: 'C', authority: 'volatile directory address wording only', locator: 'listing displays Bang Bon 5 Soi 5 in an address field', geographic: 'one directory point of unresolved jurisdiction and currentness', temporal: 'volatile listing reopened 2026-08-10', group: 'yellowpages_firstair_listing', caps: ['directory_address_counter_signal'], supports: ['commercial directory use of Bang Bon 5 Soi 5 wording'], limitations: ['not owner-confirmed current operation, label grain, public access or quality'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'bb5-src-thairath-mwa', url: 'https://www.thairath.co.th/news/society/2932493', title: 'ประกาศงานประปาที่ระบุบางบอน 5 และซอย 5', publisher: 'ไทยรัฐ', channel: 'news', grade: 'C', authority: 'dated report of one attributed water-service disruption scope only', locator: 'May 2026 report names Bang Bon 5 and Soi 5 in one MWA service-disruption notice', geographic: 'one dated utility-work scope; exact relation to target label unresolved', temporal: 'published May 2026; event-bounded and reopened 2026-08-10', group: 'thairath_mwa_notice_2932493', caps: ['dated_disruption_name_usage'], supports: ['Bang Bon 5 and Soi 5 named in one May 2026 utility notice'], limitations: ['not a recurring condition, road boundary, current access or South identity'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
  ]
  const claims = [
    claim({ id: 'bb5-claim-khwaeng', th: 'สำนักงานเขตบางบอนแยกพื้นที่ปกครองเป็นสี่แขวง รวมทั้งบางบอนเหนือและบางบอนใต้ แต่รายชื่อนี้ไม่มีหน่วยชื่อ “บางบอน 5-ใต้” ถนนกับแขวงจึงยังเป็นคนละระดับของชื่อ', type: 'official_khwaeng_grain', sources: [support('bb5-src-bma-admin', 'four-khwaeng list')], grain: 'district and khwaeng', cap: 'official khwaeng names only; no road-side equivalence' }),
    claim({ id: 'bb5-claim-address', th: 'บัญชีกรมการจัดหางานวันที่ 6 กรกฎาคม 2569 ใช้ที่อยู่ “ซอยบางบอน 5 ซอย 5” ในแขวงบางบอนเหนือ ที่อยู่หนึ่งแห่งบอกชื่อถนนและแขวง แต่ยังบอกไม่ได้ว่าคำว่า “ใต้” ตั้งใจหมายถึงช่วงใด', type: 'dated_address_grain', sources: [support('bb5-src-doe', 'page 25 row 149 address wording; personal details excluded')], grain: 'single address', cap: 'address wording only', freshness: 'dated' }),
    claim({ id: 'bb5-claim-project', th: 'กรุงเทพมหานครมีโครงการชื่อ “ปรับปรุงถนนบางบอน 5 ซอย 5” และรายงานงานวันที่ 27 พฤษภาคม 2569 แต่ขอบเขตโครงการหนึ่งช่วงไม่ได้บอกสภาพทางวันนี้หรือกำหนดความหมายของพื้นที่ฝั่งใต้', type: 'dated_project_scope', sources: [support('bb5-src-bma-soi5', 'project title and 27 May 2026 report')], grain: 'one civil-works segment', cap: 'dated project scope only', freshness: 'dated' }),
    claim({ id: 'bb5-claim-corridor', th: 'อีกโครงการของกรุงเทพมหานครเรียกมาเจริญ–บางบอน 5 ว่าเป็นโครงข่ายถนนแนวเหนือ–ใต้และระบุสะพานข้ามคลองภาษีเจริญ คำอธิบายทิศทางของถนนกับชื่อสะพานยังไม่ทำให้ “บางบอน 5-ใต้” เป็นชื่อย่าน', type: 'road_network_grain', sources: [support('bb5-src-bma-bridge', 'corridor and bridge naming')], grain: 'one road-and-bridge project', cap: 'network relationship only' }),
    claim({ id: 'bb5-claim-unresolved', th: '“บางบอน 5-ใต้” อาจหมายถึงช่วงถนนด้านหนึ่ง พื้นที่ในแขวงบางบอนใต้ หรือชื่อที่ผู้สร้างข้อมูลใช้เอง—ก่อนนัดหมายจึงควรระบุเลขซอย แขวง และจุดหมายเต็ม และยังไม่ควรใช้ชื่อนี้แทนชุมชน', type: 'unresolved_directional_label', risk: 'high', sources: [support('bb5-src-bma-admin', 'official khwaeng names'), support('bb5-src-doe', 'Bang Bon 5 Soi 5 address in Bang Bon Nuea'), support('bb5-src-bma-soi5', 'Soi 5 project grain'), support('bb5-src-bma-bridge', 'road-network grain')], grain: 'cross-source synthesis across administrative, address and project grains', cap: 'resolution conclusion; no official-name or community-consensus claim' }),
  ]
  specs.push(entitySpec({
    prefix: 'bb5', locale: { id: '69a601ac-60e6-4ff4-88b9-6796a44c0245', rank: 80, slug: 'bang-bon-5-south', nameTh: 'บางบอน 5-ใต้', nameEn: 'Bang Bon 5-South' },
    aliases: ['Bang Bon 5 South', 'บางบอน 5 ฝั่งใต้', 'ถนนบางบอน 5'], semanticFeature: 'unresolved directional suffix over a road name, official khwaeng names and municipal project segments',
    confusions: ['Bang Bon Tai is an official khwaeng; Bang Bon 5 is a road name; neither proves that the supplied label means the same area.', 'Soi 5 project scopes do not define the whole road, a neighbourhood or current access.'], sources, claims,
    entityEvidence: sources.map((row) => row.sourceId),
    conflicts: [{ conflictId: 'bb5-conflict-south', topic: 'directional suffix versus administrative and address grains', positions: [{ sourceIds: ['bb5-src-bma-admin'], statement: 'Bang Bon Tai and Bang Bon Nuea are official khwaeng names.' }, { sourceIds: ['bb5-src-doe'], statement: 'One Bang Bon 5 Soi 5 address is in Bang Bon Nuea.' }, { sourceIds: ['bb5-src-bma-soi5', 'bb5-src-bma-bridge'], statement: 'Municipal pages use Bang Bon 5 at project and road-network grains without defining Bang Bon 5-South.' }], resolution: 'Unresolved; do not equate the suffix with a khwaeng, road segment or community until its owner and intended grain are confirmed.', status: 'open' }],
    publicSeed: { label: '“บางบอน 5-ใต้” ยังไม่ใช่ปลายทางที่ชัดพอ: บางบอน 5 เป็นชื่อถนน ส่วนบางบอนใต้และบางบอนเหนือเป็นชื่อแขวง', reason: 'ความต่างนี้เปลี่ยนทั้งเขตที่อยู่ เลขซอย และจุดนัดหมาย โดยที่โครงการถนนแต่ละช่วงยังบอกไม่ได้ว่าคนในพื้นที่ใช้คำว่า “ใต้” อย่างไร', questions: ['คำว่า “ใต้” หมายถึงแขวงบางบอนใต้ ฝั่งหนึ่งของถนน หรือช่วงโครงการใด?', 'จุดหมายมีเลขซอย แขวง และชื่อสถานที่เต็มว่าอะไร?', 'สภาพทาง ทางข้าม และทางกลับของช่วงนั้นได้ตรวจสำหรับวันเดินทางแล้วหรือยัง?', 'คนอยู่และหน่วยงานเจ้าของถนนใช้ชื่อนี้จริงในขนาดใด?'], questionClaims: [['bb5-claim-khwaeng', 'bb5-claim-unresolved'], ['bb5-claim-address', 'bb5-claim-project'], ['bb5-claim-project', 'bb5-claim-corridor'], ['bb5-claim-unresolved']], safeUse: 'หน้านี้ช่วยแยกถนน แขวง และช่วงโครงการ แต่ยังไม่มีเส้นทาง จุดแวะ หรือระยะเวลา', nextAction: 'ใช้เลขซอย แขวง และชื่อจุดหมายเต็มทุกครั้ง และเช็กสภาพทางกับปลายทางโดยตรงก่อนออกเดินทาง', specificLimitation: 'ยังไม่มีคำอธิบายจากเจ้าของชื่อหรือคนในพื้นที่ว่าคำว่า “ใต้” แบ่งด้วยอะไร' },
    noticingTitles: ['บางบอนเหนือกับบางบอนใต้เป็นชื่อแขวง', 'ซอย 5 หนึ่งที่อยู่อยู่ในบางบอนเหนือ', 'รายงานงาน 27 พฤษภาคมเป็นโครงการหนึ่งช่วง', 'แนวเหนือ–ใต้ของถนนไม่ใช่ชื่อย่าน', 'ใช้ที่อยู่เต็มแทนคำว่าใต้'],
    respect: ['ไม่ใช้ที่อยู่ในเอกสารเป็นทางเผยชื่อบุคคล บริษัท เบอร์โทร หรือข้อมูลใบอนุญาต', 'ไม่เปลี่ยนโครงการก่อสร้างเป็นคำเชิญให้เข้าไปในพื้นที่ทำงาน', 'ไม่เรียกคนหลายแขวงหรือหลายซอยเป็นชุมชนเดียวจนกว่าคนในพื้นที่ยืนยัน'],
    unresolvedGaps: ['owner and intended grain of Bang Bon 5-South label', 'local validation across road and khwaeng grains', 'current public path crossing and return', 'current construction condition', 'media exact-coordinate entity-fit and privacy review'],
    attempts: [
      rejected({ query: 'retired DOE Bang Bon 5 Soi 5 PDF', channel: 'official_web', url: 'https://www.doe.go.th/prd/assets/upload/files/ipd_th/0a448084e53e69f82d92121076e41b2d.pdf', disposition: 'rejected_other_documented_reason', reason: 'The formerly selected DOE asset now returns 404 and cannot support the address wording.', outcome: 'Retired from selected sources; the current dated DOE download supplies the same address-grain observation.' }),
      blocked({ query: 'Bang Bon 5 Soi 5 Bangkok budget PDF 69076', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'The exact budget PDF returned an internal retrieval error; search snippets were excluded.' }),
      rejected({ query: 'Bang Bon 5 garden address', channel: 'official_web', url: 'https://greener.bangkok.go.th/en/district/khet-bang-bon/', disposition: 'rejected_unverifiable_claim', reason: 'A garden address on Bang Bon 5 Soi 12 does not define the South label, current access or the target entity.', outcome: 'Retained only as an address-language counter-signal; no public claim created.' }),
      blocked({ query: 'site:openverse.org "Bang Bon 5" Bangkok', channel: 'media_repository', platform: 'Openverse', outcome: 'A fresh exact-name repository search returned no image that could be tied to Bang Bon 5-South rather than the road or a same-name address; no asset was created.' }),
    ],
  }))
}

// Bang Pai-West — the Bangkok khwaeng must remain separate from service catchments and same-name places elsewhere.
{
  const sources = [
    source({ id: 'bpw-src-bma-admin', url: 'https://webportal.bangkok.go.th/bangkhae/page/sub/29012/ประวัติความเป็นมาของสำนักงานเขต', title: 'ประวัติความเป็นมาของสำนักงานเขตบางแค', publisher: 'สำนักงานเขตบางแค กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district history and khwaeng list', locator: 'lines 354–356 list four khwaeng including Bang Phai', geographic: 'Bang Khae district administrative grain', temporal: 'live page reopened 2026-08-10', group: 'bma_bangkhae', caps: ['khwaeng_identity_only'], supports: ['Bang Phai as one of four Bang Khae khwaeng'], limitations: ['does not name or define Bang Pai-West'] }),
    source({ id: 'bpw-src-bma-school', url: 'https://saronline.bangkok.go.th/web/portal.htm?id=776&mode=searchschoolDetail', title: 'โรงเรียนบางไผ่', publisher: 'สำนักการศึกษา กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal school identity and address', locator: 'lines 6–14: Bang Waek Road, Bang Phai, Bang Khae; K1–P6 school', geographic: 'one public school address', temporal: 'live record reopened 2026-08-10; staff and contact details excluded', group: 'bma_education_bangphai', caps: ['school_identity', 'public_address'], supports: ['Bang Phai School and its Bang Waek Road address'], limitations: ['not a visitor anchor, west boundary, route or permission to enter'] }),
    source({ id: 'bpw-src-bma-health', url: 'https://webportal.bangkok.go.th/healthcenter40/page/sub/8894/สาขา-บางไผ่', title: 'ศูนย์บริการสาธารณสุข 40 สาขาบางไผ่', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal health-branch identity, address and stated service catchment', locator: 'lines 127–180 identify Bang Phai branch and responsibility for Bang Phai Moo 1–2', geographic: 'one health branch and a stated two-moo service catchment', temporal: 'live page reopened 2026-08-10; population and patient details excluded', group: 'bma_health_bangphai', caps: ['facility_identity', 'service_catchment_only'], supports: ['Bang Phai branch and Moo 1–2 catchment'], limitations: ['not whole-khwaeng identity, west boundary, patient story or visitor access'] }),
    source({ id: 'bpw-src-mrta', url: 'https://www.mrta.co.th/th/mrt-station/11077', title: 'สถานีคลองบางไผ่ PP01', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'rail operator station identity and jurisdiction', locator: 'station page places Khlong Bang Phai in Bang Rak Phatthana, Bang Bua Thong, Nonthaburi', geographic: 'one rail station in Nonthaburi', temporal: 'operator page reopened 2026-08-10; service details excluded', group: 'mrta_station_registry', caps: ['station_identity', 'jurisdiction_collision'], supports: ['Khlong Bang Phai station is in Nonthaburi'], limitations: ['wrong entity for Bang Phai khwaeng in Bangkok; no route transfer'] }),
    source({ id: 'bpw-src-phichit', url: 'https://www.bangphai.go.th/board', title: 'เทศบาลตำบลบางไผ่', publisher: 'เทศบาลตำบลบางไผ่', channel: 'official_web', grade: 'A', authority: 'local-government identity and jurisdiction', locator: 'municipality page identifies Bang Phai Municipality in Bang Mun Nak, Phichit', geographic: 'a separate Bang Phai in Phichit', temporal: 'live page reopened 2026-08-10; personnel details excluded', group: 'bangphai_phichit_municipality', caps: ['jurisdiction_collision_only'], supports: ['same-name municipality in Phichit'], limitations: ['wrong entity for Bangkok; no personal contact details retained'] }),
    source({ id: 'bpw-src-sac-pdf', url: 'https://sac-research.sac.or.th/file_thb/302-ch5.pdf', title: 'เอกสารวิจัยบทที่ 5 ที่กล่าวถึงบางแคและบางไผ่', publisher: 'ฐานข้อมูลงานวิจัย ศูนย์มานุษยวิทยาสิรินธร', channel: 'academic_archive', grade: 'B', authority: 'older secondary administrative/agricultural context only', locator: 'chapter PDF contains historical Bang Khae/Bang Phai administrative and agricultural context', geographic: 'older Bang Khae/Bang Phai context of unresolved relation to the supplied west label', temporal: 'historical secondary material reopened 2026-08-10; no current persona or access inference', group: 'sac_research_302_ch5', caps: ['historical_context_counter_signal'], supports: ['older Bang Phai context for further source tracing'], limitations: ['not current conditions, a West identity, resident consensus or route'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
    source({ id: 'bpw-src-commons-sign', url: 'https://commons.wikimedia.org/wiki/File:Bang_Khae%E2%80%93Thawi_Watthana.jpg', title: 'Bang Khae–Thawi Watthana boundary sign', publisher: 'Wikimedia Commons contributor', channel: 'media_repository', grade: 'C', authority: 'dated user photograph and file metadata as a boundary-question counter-signal only', locator: 'file page shows a sign between Bang Phai/Bang Khae and Thawi Watthana near Bang Waek/Khlong Thawi Watthana', geographic: 'one photographed boundary-sign setting of unresolved exact current relation', temporal: 'dated user image reopened 2026-08-10; current sign and camera relation not revalidated', group: 'commons_bangkhae_thawiwatthana_file', caps: ['media_counter_signal_only'], supports: ['a dated photograph of a sign near the western edge'], limitations: ['not current administrative proof, West-area identity, route or suitable hero'], category: 'research_counter_signal', receiptDisposition: 'retained_counter_signal', publicProjectionEligible: false }),
  ]
  const claims = [
    claim({ id: 'bpw-claim-admin', th: 'สำนักงานเขตบางแคระบุบางไผ่เป็นหนึ่งในสี่แขวงของเขต แต่ไม่มีแขวงชื่อ “บางไผ่-ตะวันตก” ชื่อที่เติมทิศจึงยังต้องหาว่าใครใช้และแบ่งด้วยอะไร', type: 'official_khwaeng_grain', sources: [support('bpw-src-bma-admin', 'four-khwaeng list')], grain: 'khwaeng', cap: 'official khwaeng identity only' }),
    claim({ id: 'bpw-claim-school', th: 'โรงเรียนบางไผ่มีที่อยู่บนถนนบางแวก แขวงบางไผ่ เขตบางแค ที่อยู่นี้บอกตำแหน่งโรงเรียนหนึ่งแห่ง ไม่ได้ทำให้พื้นที่รอบโรงเรียนเป็น “บางไผ่-ตะวันตก” และโรงเรียนไม่ใช่ทางผ่านหรือจุดถ่ายภาพ', type: 'school_address_grain', risk: 'medium', sources: [support('bpw-src-bma-school', 'school identity and address; personnel omitted')], grain: 'single public school', cap: 'identity/address only; no access or area identity' }),
    claim({ id: 'bpw-claim-health', th: 'ศูนย์บริการสาธารณสุข 40 สาขาบางไผ่ระบุพื้นที่รับผิดชอบบางไผ่หมู่ 1–2 นี่เป็นขอบเขตบริการของหน่วยงานหนึ่ง ไม่ใช่ขอบเขตของแขวงทั้งแขวงหรือขอบพื้นที่ฝั่งตะวันตก', type: 'service_catchment_grain', risk: 'medium', sources: [support('bpw-src-bma-health', 'branch and Moo 1–2 service statement')], grain: 'health-service catchment', cap: 'service scope only; no population or patient inference' }),
    claim({ id: 'bpw-claim-nonthaburi', th: 'สถานีคลองบางไผ่ PP01 ของรถไฟฟ้าสายสีม่วงอยู่ที่บางรักพัฒนา อำเภอบางบัวทอง จังหวัดนนทบุรี ไม่ใช่แขวงบางไผ่ เขตบางแค การค้นด้วยชื่อสั้นจึงอาจพาไปผิดจังหวัด', type: 'wrong_entity_station_collision', sources: [support('bpw-src-mrta', 'station jurisdiction')], grain: 'single rail station in Nonthaburi', cap: 'identity and jurisdiction only' }),
    claim({ id: 'bpw-claim-phichit', th: 'ยังมีเทศบาลตำบลบางไผ่อยู่ที่อำเภอบางมูลนาก จังหวัดพิจิตรอีกแห่ง ชื่อ “บางไผ่” จึงต้องมาพร้อมเขต จังหวัด หรือชื่อสถาบันทุกครั้งที่ใช้เป็นจุดหมาย', type: 'wrong_entity_municipality_collision', sources: [support('bpw-src-phichit', 'municipality jurisdiction')], grain: 'separate municipality in Phichit', cap: 'same-name jurisdiction collision only' }),
    claim({ id: 'bpw-claim-unresolved', th: 'สำหรับพื้นที่กรุงเทพฯ ข้อมูลตรงระบุได้เพียงแขวงบางไผ่ สถาบันบางแห่ง และเขตบริการบางช่วง ส่วนคำว่า “ตะวันตก” ยังไม่บอกว่าแบ่งด้วยคลอง ถนน เขตบริการ หรือภาษาของคนในพื้นที่', type: 'unresolved_directional_label', risk: 'high', sources: [support('bpw-src-bma-admin', 'khwaeng grain'), support('bpw-src-bma-school', 'institution grain'), support('bpw-src-bma-health', 'service-catchment grain')], grain: 'cross-source synthesis within Bangkok', cap: 'resolution conclusion; no collective place identity' }),
  ]
  specs.push(entitySpec({
    prefix: 'bpw', locale: { id: 'a1d60bff-12fb-4f3d-b2fa-003ed33a8302', rank: 81, slug: 'bang-pai-west', nameTh: 'บางไผ่-ตะวันตก', nameEn: 'Bang Pai-West' },
    aliases: ['Bang Phai-West', 'บางไผ่ตะวันตก', 'แขวงบางไผ่'], semanticFeature: 'unresolved west suffix over a Bangkok khwaeng, institutional catchments and same-name places in other provinces',
    confusions: ['Khlong Bang Phai station is in Nonthaburi, not Bang Phai khwaeng in Bang Khae.', 'Bang Phai Municipality in Phichit is another same-name public entity.', 'A school address and a health catchment do not define a west-side neighbourhood.'], sources, claims,
    entityEvidence: sources.map((row) => row.sourceId),
    conflicts: [{ conflictId: 'bpw-conflict-west', topic: 'west suffix versus official and service grains', positions: [{ sourceIds: ['bpw-src-bma-admin'], statement: 'Bang Phai is an official khwaeng in Bang Khae.' }, { sourceIds: ['bpw-src-bma-school', 'bpw-src-bma-health'], statement: 'Institution and service pages use smaller, purpose-specific grains.' }, { sourceIds: ['bpw-src-mrta', 'bpw-src-phichit'], statement: 'Same-name results also refer to places in Nonthaburi and Phichit.' }], resolution: 'Unresolved; require the name owner, dividing feature and Bangkok jurisdiction before using West as a public place label.', status: 'open' }],
    publicSeed: { label: '“บางไผ่-ตะวันตก” ยังไม่ใช่ที่อยู่ที่ชัดพอ: บางไผ่ในบางแคเป็นแขวง ขณะที่ชื่อเดียวกันยังพาไปสถานีในนนทบุรีและเทศบาลในพิจิตร', reason: 'คำว่า “ตะวันตก” อาจหมายถึงฝั่งคลอง ฝั่งถนน หรือเขตบริการของใครบางราย และความต่างนี้เปลี่ยนจังหวัดกับปลายทางได้', questions: ['ปลายทางอยู่แขวงบางไผ่ เขตบางแค กรุงเทพมหานครแน่นอนหรือไม่?', 'คำว่า “ตะวันตก” แบ่งด้วยคลอง ถนน หมู่ หรือเขตบริการใด และใครเป็นผู้ใช้ชื่อ?', 'ถ้าเป็นโรงเรียนหรือศูนย์สุขภาพ ได้ตรวจชื่อสถาบัน ทางเข้า และสิทธิ์เข้ากับผู้ดูแลแล้วหรือยัง?', 'ที่อยู่เต็มแยกจากสถานีคลองบางไผ่ในนนทบุรีและเทศบาลบางไผ่ในพิจิตรชัดหรือไม่?'], questionClaims: [['bpw-claim-admin', 'bpw-claim-nonthaburi', 'bpw-claim-phichit'], ['bpw-claim-unresolved', 'bpw-claim-health'], ['bpw-claim-school', 'bpw-claim-health'], ['bpw-claim-nonthaburi', 'bpw-claim-phichit']], safeUse: 'หน้านี้ช่วยกันผลชื่อซ้ำและแยกแขวงออกจากสถาบันหรือเขตบริการ แต่ยังไม่มีเส้นทางหรือจุดแวะ', nextAction: 'ใช้แขวง เขต จังหวัด และชื่อสถาบันเต็มก่อนออกเดินทาง และอย่านำโรงเรียนหรือศูนย์สุขภาพมาเป็นฉาก', specificLimitation: 'ยังไม่มีคำอธิบายจากคนในพื้นที่หรือหน่วยงานเจ้าของชื่อว่าคำว่า “ตะวันตก” ใช้กับพื้นที่ใด' },
    noticingTitles: ['แขวงบางไผ่ไม่มีคำว่าตะวันตก', 'โรงเรียนหนึ่งแห่งไม่ใช่ขอบเขตย่าน', 'หมู่ 1–2 เป็นเขตบริการ', 'สถานีคลองบางไผ่อยู่ในนนทบุรี', 'เทศบาลบางไผ่อยู่ในพิจิตร', 'ต้องรู้ว่าใครแบ่งคำว่าตะวันตก'],
    respect: ['ไม่ใช้โรงเรียนเป็นทางผ่านหรือฉาก และไม่เผยข้อมูลบุคลากรหรือเด็ก', 'ไม่ใช้ข้อมูลบริการสุขภาพเป็นเรื่องของคนไข้หรือภาพแทนชุมชน', 'ให้คนอยู่และหน่วยงานที่เกี่ยวข้องยืนยันชื่อและขนาดพื้นที่ก่อนใช้คำแบ่งทิศ'],
    unresolvedGaps: ['owner and intended grain of Bang Pai-West label', 'local validation of west-side naming', 'current public path crossing and return', 'institution thresholds and privacy', 'media exact-coordinate safeguarding and story-fit review'],
    attempts: [
      rejected({ query: 'คลองบางไผ่ ขุดลอก เขตบางแค 2569 policy tracker', channel: 'official_web', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?DEP=50400000&r=site%2Findexprojkpilist1_2569', disposition: 'rejected_unverifiable_claim', reason: 'The district tracker opened but yielded no exact Khlong Bang Phai match from which a bounded claim could be made.', outcome: 'No claim, route or condition was reconstructed from the dynamic district index.' }),
      rejected({ query: 'Bang Phai purple line transit route', channel: 'operator_or_owner', url: 'https://www.mrta.co.th/en/news-release/19755', disposition: 'rejected_wrong_entity', reason: 'The transit hub is Khlong Bang Phai in Nonthaburi and cannot define the Bangkok target or a route to it.', outcome: 'Retained only as a jurisdiction collision; no route or access claim created.' }),
    ],
  }))
}

// Pratunam — enough evidence for a worker-respecting commercial-district story, but not a route or current market schedule.
{
  const sources = [
    source({ id: 'ptn-src-okmd-area', url: 'https://knowledgeportal.okmd.or.th/kmap/all/pratunam', title: 'ประตูน้ำ', publisher: 'สำนักงานบริหารและพัฒนาองค์ความรู้ (OKMD)', channel: 'reputable_editorial', grade: 'B', authority: 'curated area framing and named thematic categories', locator: 'lines 52–70 frame wholesale clothing alongside faith, origins, tastes and shops', geographic: 'Pratunam area as an editorial knowledge-map subject', temporal: 'live page reopened 2026-08-10; promotional superlatives excluded', group: 'okmd_pratunam_knowledge_map', caps: ['curated_area_frame', 'theme_categories'], supports: ['wholesale clothing and plural cultural/food/shop layers'], limitations: ['“never sleeps,” popularity and superlatives excluded; not current hours or resident consensus'] }),
    source({ id: 'ptn-src-okmd-history', url: 'https://knowledgeportal.okmd.or.th/kmap/67bfd4c539e3c', title: 'ที่มาของย่านประตูน้ำ', publisher: 'สำนักงานบริหารและพัฒนาองค์ความรู้ (OKMD)', channel: 'reputable_editorial', grade: 'B', authority: 'dated attributed secondary synthesis with a visible reference list', locator: 'published 27 February 2025; lines 42–65 discuss the water gate, waiting/trade, 1921 market, 1960 road, 1995 gate removal and 2023 market removal; references at lines 68–72', geographic: 'historical Pratunam area and named transformations', temporal: 'published 2025-02-27; secondary history, not current access', group: 'okmd_pratunam_knowledge_map', caps: ['attributed_secondary_history'], supports: ['water-gate naming and trade relationship', 'dated transformation sequence'], limitations: ['not a primary historical record; every substantive history clause remains attributed'], publishedDate: '2025-02-27' }),
    source({ id: 'ptn-src-nrct-thesis', url: 'https://doi.nrct.go.th/ListDoi/listDetail?Resolve_DOI=10.14457/CU.the.2007.831', title: 'พัฒนาการของย่านการค้าประตูน้ำ กรุงเทพมหานคร', publisher: 'สำนักงานการวิจัยแห่งชาติ / จุฬาลงกรณ์มหาวิทยาลัย', channel: 'academic_archive', grade: 'A', authority: 'thesis title, creator, institution, year and DOI metadata', locator: 'metadata record for Amornrat Karavek, Chulalongkorn University, 2007, DOI 10.14457/CU.the.2007.831', geographic: 'Pratunam commercial district as a thesis subject', temporal: '2007 thesis metadata reopened 2026-08-10; full text unavailable', group: 'nrct_chula_thesis_2007_831', caps: ['bibliographic_metadata_only'], supports: ['title and bibliographic scope of a study on Pratunam commercial-district development'], limitations: ['full text blocked by mixed content; no substantive conclusion borrowed from the title'] }),
    source({ id: 'ptn-src-tat-2020', url: 'https://www.tourismthailand.org/Articles/get-unique-experience-with-5-wallet-friendly-shopping-hubs', title: 'Get unique experience with 5 wallet-friendly shopping hubs', publisher: 'Tourism Authority of Thailand', channel: 'official_web', grade: 'B', authority: 'dated tourism-board description of a shopping-area layer', locator: '9 January 2020, lines 63–72: wholesale clothing, small alleys, Soi Phetchaburi 21, morning-market and named mall references', geographic: 'Pratunam shopping area in a 2020 tourism article', temporal: 'published 2020-01-09; current hours, route, prices and transport excluded', group: 'tat_shopping_article_2020', caps: ['dated_area_description'], supports: ['2020 wholesale-lane and outdoor-market description'], limitations: ['promotional framing; no 2026 operation, hours, route, price or access claim'], publishedDate: '2020-01-09', language: 'en' }),
    source({ id: 'ptn-src-platinum', url: 'https://platinumfashionmall.com/about/', title: 'About The Platinum Fashion Mall', publisher: 'The Platinum Fashion Mall', channel: 'operator_or_owner', grade: 'A', authority: 'operator identity, stated wholesale-retail role and public address', locator: 'lines 42–65 identify a wholesale and retail fashion mall at 222 Petchaburi Road', geographic: 'one indoor commercial complex', temporal: 'operator page reopened 2026-08-10; displayed hours and superlatives excluded', group: 'platinum_fashion_mall_operator', caps: ['operator_identity', 'commercial_role', 'public_address'], supports: ['indoor wholesale-retail fashion layer'], limitations: ['not the whole Pratunam district, comparative quality, shop count, current opening or access'] }),
    source({ id: 'ptn-src-mrta-orange', url: 'https://www.mrta.co.th/th/the-orange-line-Bang%20Khun%20Non', title: 'โครงการรถไฟฟ้าสายสีส้ม ช่วงบางขุนนนท์–ศูนย์วัฒนธรรมแห่งประเทศไทย', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'official project status, alignment and planned schedule', locator: 'lines 138–186: under construction; alignment follows Phetchaburi Road to Pratunam intersection then Ratchaprarop; construction start 31 July 2024; planned opening July 2030', geographic: 'Orange Line project relation at Pratunam intersection', temporal: 'live project page reopened 2026-08-10; future dates are plans', group: 'mrta_orange_line_west', caps: ['official_project_status', 'alignment', 'planned_dates'], supports: ['under-construction project at Pratunam', 'future rail relation'], limitations: ['not an operating service, station exit, pedestrian route or opening guarantee'] }),
    source({ id: 'ptn-src-mrta-closure', url: 'https://www.mrta.co.th/th/news-release/33832', title: 'เตรียมปิดสะพานข้ามแยกประตูน้ำเพื่อก่อสร้างรถไฟฟ้าสายสีส้ม', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'official dated closure notice and ground-level traffic arrangement', locator: '21 April 2026 release: closure begins 24 April 2026 at 22:00 and continues through February 2027; road users remain at ground level under signals; listed diversions are vehicle routes, not a pedestrian path', geographic: 'Pratunam overpass and ground-level intersection', temporal: 'published 2026-04-21; closure is date-bounded and current at the 2026-08-10 review date', group: 'mrta_pratunam_closure_statement_2026', caps: ['official_dated_closure', 'ground_level_traffic_arrangement'], supports: ['official closure period', 'ground-level signal operation'], limitations: ['does not prove a continuous pedestrian detour, market entrance, step-free path or return'], publishedDate: '2026-04-21' }),
    source({ id: 'ptn-src-khaosod-closure', url: 'https://www.khaosod.co.th/economics/news_10203987', title: 'แจ้งปิดสะพานข้ามแยกประตูน้ำเพื่อก่อสร้างรถไฟฟ้าสายสีส้ม', publisher: 'ข่าวสด', channel: 'news', grade: 'B', authority: 'dated newsroom report explicitly attributing closure terms to MRTA', locator: '9 April 2026 report: overpass closed 24 April 2026 22:00 through 11 February 2027; ground-level intersection remains controlled by signals', geographic: 'Pratunam overpass and ground-level intersection', temporal: 'published 2026-04-09; closure period is date-bounded', group: 'mrta_pratunam_closure_statement_2026', circularity: 'shared_underlying_mrta_statement', caps: ['attributed_dated_closure'], supports: ['reported closure window and ground-level distinction'], limitations: ['not the operator page, live traffic feed, detour, pedestrian path or whole-area access'], publishedDate: '2026-04-09' }),
    source({ id: 'ptn-src-pptv-closure', url: 'https://www.pptvhd36.com/news/สังคม/272833', title: 'ปิดสะพานข้ามแยกประตูน้ำ 10 เดือน สร้างรถไฟฟ้าสายสีส้ม', publisher: 'PPTV HD 36', channel: 'news', grade: 'B', authority: 'dated newsroom report explicitly attributing the same closure terms to MRTA', locator: '9 April 2026 report gives 24 April 2026–11 February 2027 closure and ground-level signal operation', geographic: 'Pratunam overpass and ground-level intersection', temporal: 'published 2026-04-09; date-bounded and shares an MRTA origin', group: 'mrta_pratunam_closure_statement_2026', circularity: 'shared_underlying_mrta_statement', caps: ['attributed_dated_closure'], supports: ['9 April 2026 publication of the MRTA-attributed closure dates'], limitations: ['not independent underlying evidence, operator route advice or pedestrian verification'], publishedDate: '2026-04-09' }),
    source({ id: 'ptn-src-reddit-morning', url: 'https://www.reddit.com/r/Bangkok/comments/1r2j8d3/pratunam_morning_street_market/', title: 'Pratunam morning street market?', publisher: 'Reddit r/Bangkok', channel: 'community_web', grade: 'C', authority: 'dated public question as a currentness counter-signal only', locator: 'thread displayed as about five months old; poster asks whether a 07:00–09:00 morning market still exists; one brief reply says yes', geographic: 'Pratunam morning-market label, exact footprint unresolved', temporal: 'relative-date display reopened 2026-08-10; reply unverified', group: 'reddit_rbangkok_pratunam_morning', caps: ['question_signal_only'], supports: ['fresh uncertainty about whether old morning-market guidance remains current'], limitations: ['does not verify existence, hours, exact place, quality or recurrence; usernames and persona excluded'], language: 'en' }),
  ]
  const claims = [
    claim({ id: 'ptn-claim-trade', th: 'OKMD วางประตูน้ำไว้ในฐานะย่านค้าส่งเสื้อผ้าที่มีทั้งเรื่องความเชื่อ ที่มา รสชาติ และร้านค้าเป็นชั้นประกอบ ภาพนี้ทำให้เรื่องของประตูน้ำเริ่มจากระบบการค้าและความสัมพันธ์ในพื้นที่ มากกว่าคำสั้น ๆ ว่า “ของถูก”', type: 'curated_plural_area_frame', sources: [support('ptn-src-okmd-area', 'area frame and theme categories')], grain: 'curated area story', cap: 'theme frame only; no superlative or resident persona' }),
    claim({ id: 'ptn-claim-history', th: 'บทความ OKMD วันที่ 27 กุมภาพันธ์ 2568 สังเคราะห์ว่าชื่อประตูน้ำสัมพันธ์กับประตูควบคุมน้ำ การรอผ่าน และการค้าระหว่างรอ ก่อนพื้นที่จะเปลี่ยนตามตลาดและโครงข่ายถนน โดยวางรายการอ้างอิงไว้ให้ตามอ่านต่อ', type: 'attributed_secondary_history', risk: 'medium', sources: [support('ptn-src-okmd-history', 'history section and reference list')], grain: 'historical area synthesis', cap: 'attributed secondary synthesis only', freshness: 'dated' }),
    claim({ id: 'ptn-claim-thesis', th: 'ฐาน DOI ระบุวิทยานิพนธ์จุฬาฯ ปี 2550 เรื่อง “พัฒนาการของย่านการค้าประตูน้ำ กรุงเทพมหานคร” ระเบียนนี้ทำให้เห็นว่าประตูน้ำถูกศึกษาระดับย่านการค้า ส่วนรายละเอียดและข้อสรุปยังต้องกลับไปอ่านจากฉบับเต็ม', type: 'bibliographic_metadata_cap', sources: [support('ptn-src-nrct-thesis', 'title, creator, institution, year and DOI')], grain: 'thesis metadata', cap: 'existence and study scope only' }),
    claim({ id: 'ptn-claim-tat', th: 'บทความการท่องเที่ยวแห่งประเทศไทยปี 2563 บันทึกภาพประตูน้ำในเวลานั้นว่าเป็นพื้นที่ค้าส่งเสื้อผ้า มีตรอกเล็ก และกล่าวถึงซอยเพชรบุรี 21 กับตลาดเช้าใกล้ใบหยก ภาพเก่านี้ช่วยอ่านชั้นตลาด แต่เวลาเปิดและทางเดินของปี 2569 ต้องดูใหม่', type: 'dated_tourism_description', sources: [support('ptn-src-tat-2020', 'dated Pratunam paragraph')], grain: '2020 tourism-area description', cap: 'dated descriptive layer; no current hours, route or prices', freshness: 'dated' }),
    claim({ id: 'ptn-claim-mall', th: 'ผู้ประกอบการแพลทินัม แฟชั่น มอลล์ระบุบทบาทของตนว่าเป็นห้างแฟชั่นขายส่งและขายปลีกบนถนนเพชรบุรี ชั้นการค้าในร่มนี้จึงควรถูกอ่านวางข้างตรอกและตลาดกลางแจ้ง ไม่ใช่วางทับทั้งหมด', type: 'operator_commercial_layer', sources: [support('ptn-src-platinum', 'operator role and address')], grain: 'single indoor commercial complex', cap: 'operator identity and role only' }),
    claim({ id: 'ptn-claim-orange', th: 'รฟม. ระบุว่าโครงการรถไฟฟ้าสายสีส้มฝั่งตะวันตกยังอยู่ระหว่างก่อสร้าง แนวทางวิ่งตามถนนเพชรบุรีถึงแยกประตูน้ำแล้วเลี้ยวเข้าถนนราชปรารภ และวางแผนเปิดเดือนกรกฎาคม 2573 นี่เป็นโครงการในอนาคต ไม่ใช่บริการที่ใช้เดินทางได้วันนี้', type: 'official_future_infrastructure', sources: [support('ptn-src-mrta-orange', 'project status, alignment and planned opening')], grain: 'rail project at Pratunam intersection', cap: 'project relation and planned schedule; no current operation', freshness: 'current_project_future_plan' }),
    claim({ id: 'ptn-claim-closure', th: 'รฟม. แจ้งเมื่อ 21 เมษายน 2569 ว่าสะพานข้ามแยกประตูน้ำปิดตั้งแต่ 24 เมษายน 2569 เวลา 22.00 น. ต่อเนื่องถึงเดือนกุมภาพันธ์ 2570 และให้การสัญจรระดับพื้นเป็นไปตามสัญญาณจราจร ช่วงก่อสร้างจึงเป็นแรงเสียดทานหลักของการมาถึงในเวลานี้ แต่ประกาศไม่ได้ให้เส้นทางคนเดินแบบครบช่วง', type: 'official_current_closure', risk: 'high', sources: [support('ptn-src-mrta-closure', 'official dated closure and ground-level traffic arrangement'), support('ptn-src-khaosod-closure', 'earlier attributed closure report', 'corroborating'), support('ptn-src-pptv-closure', 'same attributed closure report', 'corroborating')], grain: 'Pratunam overpass and ground-level intersection', cap: 'date-bounded official closure only; no pedestrian detour, market entrance or route', freshness: 'current' }),
    claim({ id: 'ptn-claim-ugc', th: 'กระทู้ Reddit ที่แสดงว่าใหม่ราวห้าเดือนถามตรง ๆ ว่าตลาดเช้าช่วง 07.00–09.00 น. ยังมีอยู่หรือไม่ มีคำตอบสั้นว่า “ยังมี” เพียงหนึ่งความเห็น คำถามนี้มีค่าตรงที่เตือนให้ดูประกาศใหม่ ไม่ใช่ตรงที่แทนเวลาเปิดของตลาด', type: 'fresh_ugc_question_signal', risk: 'medium', sources: [support('ptn-src-reddit-morning', 'question and one brief reply')], grain: 'one public discussion thread', cap: 'currentness question only; no operation claim', freshness: 'fresh_ugc_unverified' }),
  ]
  const respect = ['ให้ทางขนสินค้าและการทำงานมาก่อนการยืนดูหรือถ่ายภาพ และไม่กีดขวางตรอกหรือหน้าร้าน', 'ขออนุญาตก่อนถ่ายใบหน้า ร้าน หรือการทำงานระยะใกล้ และไม่ทำให้แรงงานหรือความต่างทางวัฒนธรรมเป็นสีสันสำหรับผู้มาเยือน', 'แยกตรอกค้าส่ง ตลาดกลางแจ้ง และห้างในร่มออกจากกัน ไม่ให้ธุรกิจหนึ่งพูดแทนคนทั้งย่าน']
  const story = {
    baseLimitationsTh: [
      'หน้านี้ยังไม่วางทางผ่านตรอกค้าส่ง ห้าง และแยกประตูน้ำ เพราะงานก่อสร้าง จุดข้าม ทางเข้า และทางกลับเปลี่ยนได้คนละส่วน',
      'เวลาเปิดของตลาดเช้า ตรอก และร้านในห้างไม่ควรถูกยุบเป็นเวลาเดียว; ตรวจปลายทางที่เลือกกับผู้ดูแลในวันเดินทาง',
    ],
    scopeNote: 'ประตูน้ำในหน้านี้หมายถึงย่านการค้าที่คนยังทำงานอยู่ ทั้งตรอกตลาดกลางแจ้ง พื้นที่ค้าในร่ม และแยกที่กำลังก่อสร้าง ไม่ได้หมายถึงตลาดเช้าหรือห้างใดแห่งหนึ่ง',
    truthStatement: 'ประตูน้ำมีค่ากว่าคำว่าแหล่งของถูก เพราะชื่อของมันจำการเคลื่อนผ่าน ส่วนพื้นที่วันนี้ยังขับเคลื่อนด้วยคนที่ขน เลือก ขาย และซื้อสินค้าในหลายรูปแบบ',
    quickAnswer: 'เหมาะกับผู้อ่านที่อยากเข้าใจย่านค้าผ้าและยอมให้ทางทำงานมาก่อนการเที่ยว แต่ยังไม่เหมาะกับผู้ที่ต้องการเวลาเปิดแน่นอน ทางไร้ขั้น หรือเส้นทางที่ไม่ผ่านผลกระทบงานก่อสร้าง',
    goodFor: 'คนที่สนใจเมืองการค้า การเปลี่ยนจากระบบน้ำสู่ถนน และความต่างระหว่างตรอกค้าส่งกับห้างในร่ม โดยพร้อมสังเกตอย่างไม่รบกวนงาน',
    lessIdealFor: 'ผู้ที่ต้องการความสงบ ทางเดินโล่งต่อเนื่อง ข้อมูลตลาดเช้าปัจจุบัน หรือรายละเอียดการมาถึงและทางกลับที่ครบพอวางแผน',
    friction: 'สะพานข้ามแยกปิดตามช่วงวันที่รายงาน โครงการรถไฟฟ้ายังก่อสร้าง และทางเข้า จุดข้าม พื้นผิว เวลาเปิด กับทางกลับอาจเปลี่ยนแผนคนละจังหวะ',
    headline: 'ประตูน้ำไม่ใช่แค่ที่ซื้อเสื้อ—ชื่อย่านจำการไหลผ่าน ส่วนตรอกวันนี้ยังต้องให้ทางแก่คนทำงาน',
    pullLine: 'เมื่อรู้ว่าชื่อเริ่มจากการควบคุมน้ำ ตรอกค้าส่งกับห้างในร่มจะอ่านได้เป็นคนละชั้นของการเคลื่อนผ่าน—และผู้มาเยือนควรเป็นฝ่ายหลบให้คนทำงาน',
    paragraphs: [['ptn-claim-history'], ['ptn-claim-trade'], ['ptn-claim-closure']],
    chapters: [
      { chapterId: 'ptn-scene-name', kicker: 'ชื่อที่เคยควบคุมน้ำ', title: 'ประตูน้ำเริ่มจากการรอผ่าน ก่อนจะกลายเป็นย่านการค้า', claimIds: ['ptn-claim-history', 'ptn-claim-thesis'], respectNote: 'อ่านเรื่องนี้เป็นประวัติที่ OKMD สังเคราะห์ ไม่ใช้ชื่อเก่าพูดแทนคนวันนี้' },
      { chapterId: 'ptn-scene-trade', kicker: 'ตลาดมีหลายชั้น', title: 'ตรอกค้าส่งกับห้างในร่มทำงานคนละแบบ', claimIds: ['ptn-claim-trade', 'ptn-claim-tat', 'ptn-claim-mall'], respectNote: 'ไม่ยืนขวางทางสินค้า ไม่ถ่ายคนใกล้ ๆ โดยไม่ขอ และไม่ให้ห้างหนึ่งแห่งพูดแทนทั้งย่าน' },
      { chapterId: 'ptn-scene-now', kicker: 'วันนี้มีงานก่อสร้าง', title: 'ช่วงปิดสะพานเปลี่ยนจุดเข้าและการข้ามแยก', claimIds: ['ptn-claim-orange', 'ptn-claim-closure', 'ptn-claim-ugc'], respectNote: 'อย่าเดาทางเบี่ยง เวลา หรือการเปิดตลาดจากข่าวกับความเห็น; ให้สภาพจริงและทางทำงานมาก่อนแผนของผู้มาเยือน' },
    ],
    respect,
    respectClaims: [['ptn-claim-trade', 'ptn-claim-tat'], ['ptn-claim-trade', 'ptn-claim-ugc'], ['ptn-claim-tat', 'ptn-claim-mall']],
    faqs: [
      ['ประตูน้ำมีที่มาจากอะไร?', 'บทความ OKMD ปี 2568 สังเคราะห์ชื่อเข้ากับประตูควบคุมน้ำ การรอผ่าน และการค้าระหว่างรอ โดยมีรายการอ้างอิงที่ควรตามอ่านต่อ', ['ptn-claim-history']],
      ['ตลาดเช้าเปิด 07.00–09.00 น. แน่นอนไหม?', 'อย่าใช้เวลานี้วางแผน บทความ ททท. เป็นข้อมูลปี 2563 และกระทู้ใหม่มีเพียงคำถามกับคำตอบสั้น ไม่ใช่ประกาศปัจจุบัน', ['ptn-claim-tat', 'ptn-claim-ugc']],
      ['แพลทินัมคือประตูน้ำทั้งหมดไหม?', 'ไม่ใช่ หน้าของแพลทินัมบอกบทบาทห้างขายส่ง–ปลีกในร่มหนึ่งแห่ง ขณะที่ตรอก ตลาด และคนทำงานมีขอบเขตของตน', ['ptn-claim-mall', 'ptn-claim-trade', 'ptn-claim-tat']],
      ['งานก่อสร้างกระทบแยกอย่างไร?', 'ประกาศ รฟม. วันที่ 21 เมษายน 2569 ระบุช่วงปิดสะพานและการใช้ทางระดับพื้นตามสัญญาณ แต่ไม่ได้ให้ทางเดินหรือทางเบี่ยงสำหรับคนเดินแบบครบช่วง', ['ptn-claim-closure']],
      ['ควรใช้เวลากี่ชั่วโมง?', 'หน้านี้ไม่เสนอระยะเวลาตายตัว เลือกปลายทางเดียวแล้วเช็กเวลาเปิด งานก่อสร้าง จุดข้าม และทางกลับก่อนออกเดินทาง', ['ptn-claim-tat', 'ptn-claim-closure', 'ptn-claim-ugc']],
    ],
    limitations: ['อย่าสมมติว่าเวลาเปิดเดียวใช้ได้กับตลาดทุกชั้น', 'ระหว่างงานก่อสร้างให้เลือกจุดหมายเดียวก่อน แทนการวางเป็นวงเดินที่ผูกทางเข้า จุดข้าม และทางกลับไว้ด้วยกัน'],
  }
  specs.push(sourceLimitedSpec({
    prefix: 'ptn', locale: { id: '480e6366-8541-475f-b870-e921280f6964', rank: 84, slug: 'pratunam', nameTh: 'ประตูน้ำ', nameEn: 'Pratunam' },
    aliases: ['Pratu Nam', 'ย่านประตูน้ำ', 'ตลาดประตูน้ำ'], semanticFeature: 'working wholesale-fashion district with water-gate naming history, outdoor and indoor trade layers, and current Orange Line construction friction',
    confusions: ['Pratunam district, Pratunam Market, the morning market and Platinum Fashion Mall are related but not interchangeable entities.', 'The future Orange Line project and current overpass closure do not establish an operating station or safe pedestrian route.'], sources, claims,
    entityEvidence: ['ptn-src-okmd-area', 'ptn-src-okmd-history', 'ptn-src-nrct-thesis', 'ptn-src-mrta-orange', 'ptn-src-mrta-closure'],
    conflicts: [{ conflictId: 'ptn-conflict-morning-market', topic: 'dated guide versus fresh unverified discussion', positions: [{ sourceIds: ['ptn-src-tat-2020'], statement: 'A 2020 tourism article described a morning-market layer near Baiyoke.' }, { sourceIds: ['ptn-src-reddit-morning'], statement: 'A recent public thread asked whether that market and time still exist; one reply is not verification.' }], resolution: 'Do not publish current hours, footprint or route until a governed current source and field observation agree.', status: 'open' }, { conflictId: 'ptn-conflict-access', topic: 'future rail alignment versus present construction', positions: [{ sourceIds: ['ptn-src-mrta-orange'], statement: 'The official project is under construction and planned for future opening.' }, { sourceIds: ['ptn-src-mrta-closure'], statement: 'The official dated release confirms the current overpass closure and ground-level traffic arrangement.' }, { sourceIds: ['ptn-src-khaosod-closure', 'ptn-src-pptv-closure'], statement: 'The two news reports repeat the same attributed MRTA origin rather than adding independent underlying evidence.' }], resolution: 'Lead with present construction friction; offer no operating-rail, detour or pedestrian-route claim.', status: 'resolved_for_withholding' }],
    story, respect,
    noticingTitles: ['ชื่อเริ่มจากประตูน้ำและการรอผ่าน', 'การค้ามีมากกว่าหนึ่งชั้นวัฒนธรรม', 'ชื่อวิทยานิพนธ์ยังไม่ใช่เนื้อหาทั้งเล่ม', 'คู่มือปี 2563 ไม่ใช่เส้นทางปี 2569', 'ห้างในร่มหนึ่งแห่งไม่ใช่ประตูน้ำทั้งหมด', 'สายสีส้มยังเป็นบริการในอนาคต', 'ช่วงปิดสะพานเปลี่ยนการตัดสินใจวันนี้', 'คำถามสดยังไม่ใช่ตารางเปิด'],
    unresolvedGaps: ['current market footprint and governed opening confirmation', 'current construction access and crossing observation', 'end-to-end arrival crossing and return', 'step-free path toilets and seating', 'media current exact-coordinate privacy and worker-respecting story-fit review'],
    attempts: [
      rejected({ query: 'Pratunam market official-looking guide hours discounts', channel: 'search_engine', url: 'https://www.pratunam-market-bangkok.com/', disposition: 'rejected_unverifiable_claim', reason: 'Operator identity is unverified and the page uses unsupported visitor, discount, superlative, route and hour claims.', outcome: 'Rejected as an SEO lookalike; no factual claim created.' }),
      rejected({ query: 'Pratu Nam intersection carry-forward hero exact-file revalidation', channel: 'media_repository', platform: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Pratu_Nam_intersection.jpg', disposition: 'rejected_other_documented_reason', reason: 'The exact 2560×1440 CC BY 4.0 file has a camera coordinate but was taken on 13 January 2020. It predates the present Orange Line works and overpass closure, and a junction view does not carry the worker-centred trade story or prove a current route.', outcome: 'Rights, source page, original dimensions, date and coordinate were re-opened; currentness and story-fit gates failed, so the carry-forward candidate remains withheld.' }),
      rejected({ query: 'Pratunam Wikimedia Commons hero', channel: 'media_repository', platform: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Shopping_%40_Pratunam_market.jpg', disposition: 'rejected_rights_or_privacy', reason: 'The 2016 image contains recognizable people and carries privacy, currentness and story-fit risk for a worker-respecting hero.', outcome: 'Rights were readable but the candidate was rejected; no media asset or hero selected.' }),
      rejected({ query: 'Platinum Fashion Mall Wikimedia Commons hero', channel: 'media_repository', platform: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Platinum_Fashion_Mall_%28I%29.jpg', disposition: 'rejected_other_documented_reason', reason: 'The 2018 mall/skyline framing would let one commercial complex dominate the story and is dated for currentness.', outcome: 'Rights and pixels were readable but story fit failed; no media asset or hero selected.' }),
      blocked({ query: 'Pratunam official Facebook current market post', channel: 'official_social', platform: 'Facebook', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The direct post resolved to a cache/login barrier; no governance, hours or access claim was taken.' }),
      blocked({ query: 'Pratunam current walking video YouTube 2s4-9upo324', channel: 'video_ugc', platform: 'YouTube', accessOutcome: 'network_or_tool_failure', outcome: 'The direct video did not open canonically; title and snippets were excluded.' }),
    ],
  }))
}

// Prompong-South — operator spelling, administrative units, commercial catchments and localized UGC do not define South.
{
  const sources = [
    source({ id: 'pps-src-bts', url: 'https://www.bts.co.th/pdf/timetable.pdf', title: 'BTS timetable document naming Phrom Phong E5', publisher: 'Bangkok Mass Transit System Public Company Limited', channel: 'operator_or_owner', grade: 'A', authority: 'operator spelling and station code only', locator: 'lines 106–139 list Phrom Phong E5; document effective 3 April 2020 under curfew conditions', geographic: 'one BTS station identity', temporal: 'stale 2020 timetable reopened 2026-08-10; service, fare, exit and lift details excluded', group: 'bts_operator_station_identity', caps: ['station_name', 'station_code'], supports: ['operator spelling Phrom Phong and code E5'], limitations: ['not current timetable, exit, lift, station-side boundary or South-area identity'], publishedDate: '2020-04-03', language: 'en' }),
    source({ id: 'pps-src-bma-admin', url: 'https://webportal.bangkok.go.th/khlongtoei/page/sub/26402/พื้นที่การปกครอง', title: 'พื้นที่การปกครอง เขตคลองเตย', publisher: 'สำนักงานเขตคลองเตย กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official khwaeng list and district boundary description', locator: 'lines 370–389 list Khlong Toei, Khlong Tan and Phra Khanong; northern edge follows the north side of Sukhumvit Road', geographic: 'Khlong Toei district administrative grain', temporal: 'data dated 27 January 2025; page reopened 2026-08-10', group: 'bma_khlongtoei', caps: ['khwaeng_names', 'district_boundary_description'], supports: ['three official khwaeng names', 'Sukhumvit-edge district description'], limitations: ['does not define Phrom Phong or Prompong-South'] }),
    source({ id: 'pps-src-propertyscout', url: 'https://propertyscout.co.th/คู่มือทำเล/พรอมพงษ/', title: 'รู้จัก พร้อมพงษ์ ย่านที่รวมความเจริญเอาไว้ได้อย่างลงตัว', publisher: 'PropertyScout', channel: 'search_engine', grade: 'C', authority: 'commercial catchment language as a counter-signal only', locator: 'live page spans multiple sois/khwaeng and uses luxury, investment and demographic framing; reopened as 200 HTML on 2026-08-10, 135,813 bytes, SHA-256 369228952ce563f183f45e0a687d31e25447defdfa21235cb9367e5c3be968bf', geographic: 'broad commercial property catchment around Phrom Phong', temporal: 'volatile commercial page reopened 2026-08-10', group: 'propertyscout_phromphong', caps: ['commercial_catchment_counter_signal'], supports: ['one broad market-defined use of the Phrom Phong label'], limitations: ['not community boundary, resident voice, demographic evidence, route or quality authority'] }),
    source({ id: 'pps-src-wongnai', url: 'https://www.wongnai.com/restaurants?regions=244', title: 'ร้านอาหารในพื้นที่พร้อมพงษ์', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'dynamic directory region label as a counter-signal only', locator: 'region-filtered restaurant results for Phrom Phong', geographic: 'commercial directory catchment of unresolved extent', temporal: 'volatile dynamic directory reopened 2026-08-10', group: 'wongnai_phromphong_region', caps: ['directory_region_counter_signal'], supports: ['commercial use of a Phrom Phong region label'], limitations: ['not an official/community boundary, resident character, current operation or route'] }),
    source({ id: 'pps-src-reddit-sois', url: 'https://www.reddit.com/r/Bangkok/comments/1scw5x5/phrom_phong_in_sukhumvit_bangkok/', title: 'Phrom Phong in Sukhumvit Bangkok', publisher: 'Reddit r/Bangkok', channel: 'community_web', grade: 'C', authority: 'fresh localized disagreement and privacy question only', locator: 'thread displayed about three months old; comments differ on Soi 24 versus Soi 26 footpaths and discuss street-photography privacy', geographic: 'localized comments about named sois near Phrom Phong; exact points unverified', temporal: 'relative-date display reopened 2026-08-10; present condition not independently checked', group: 'reddit_phromphong_ugc', caps: ['field_question', 'disagreement_signal', 'privacy_question'], supports: ['localized footpath disagreement', 'street-photography consent concern'], limitations: ['not a survey, route, whole-area condition or resident consensus'], language: 'en' }),
    source({ id: 'pps-src-reddit-posts', url: 'https://www.reddit.com/r/Bangkok/comments/1lpwbrr/sukhumvit_sidewalk_posts/', title: 'Sukhumvit sidewalk posts', publisher: 'Reddit r/Bangkok', channel: 'community_web', grade: 'C', authority: 'dated public disagreement about a mobility issue only', locator: 'thread displayed about one year old; comments disagree about sidewalk posts, wheelchairs/strollers and exact locations around Phrom Phong', geographic: 'unspecified sidewalk points around Phrom Phong', temporal: 'relative-date display reopened 2026-08-10; exact locations and currentness unresolved', group: 'reddit_phromphong_ugc', caps: ['mobility_question_signal'], supports: ['question about sidewalk posts and mobility impacts'], limitations: ['not current field evidence, universal accessibility condition or route'], language: 'en' }),
  ]
  const claims = [
    claim({ id: 'pps-claim-station', th: 'เอกสารผู้ให้บริการใช้ตัวสะกด “Phrom Phong” และรหัสสถานี E5 แต่เป็นตารางเดินรถที่มีผลตั้งแต่ 3 เมษายน 2563 จึงใช้ระบุชื่อสถานีได้เท่านั้น ไม่ใช้บอกเวลา ทางออก ลิฟต์ หรือบริการวันนี้', type: 'stale_operator_station_identity', sources: [support('pps-src-bts', 'station list and effective date')], grain: 'single BTS station', cap: 'operator spelling and code only', freshness: 'stale' }),
    claim({ id: 'pps-claim-admin', th: 'สำนักงานเขตคลองเตยระบุสามแขวงคือคลองเตย คลองตัน และพระโขนง และอธิบายขอบเขตเขตด้านเหนือไว้ตามแนวถนนสุขุมวิท แต่ไม่มีหน่วยปกครองชื่อ “พร้อมพงษ์-ใต้”', type: 'official_admin_grain', sources: [support('pps-src-bma-admin', 'khwaeng list and northern boundary description')], grain: 'district and khwaeng', cap: 'official administrative names only' }),
    claim({ id: 'pps-claim-commercial', th: 'คู่มืออสังหาริมทรัพย์และหน้าค้นร้านใช้คำว่าพร้อมพงษ์กับพื้นที่การค้ากว้างคนละแบบ ขอบเขตเพื่อขายหรือค้นร้านไม่ได้บอกว่าคนอยู่มอง “พร้อมพงษ์-ใต้” เป็นชุมชนเดียวกัน', type: 'commercial_catchment_counter_signal', risk: 'medium', sources: [support('pps-src-propertyscout', 'broad property catchment and persona'), support('pps-src-wongnai', 'dynamic restaurant-region filter', 'corroborating')], grain: 'two volatile commercial catchments', cap: 'commercial language only; no community or demographic inference', freshness: 'volatile' }),
    claim({ id: 'pps-claim-soi-comments', th: 'ในกระทู้ที่แสดงว่าใหม่ราวสามเดือน ความเห็นหนึ่งมองทางเท้าซอย 24 ว่าไม่ดี ขณะที่อีกความเห็นบอกว่าซอย 26 ดีขึ้น ความเห็นที่ไม่ตรงกันนี้ใช้ตั้งคำถามตรวจรายซอยได้ แต่ใช้ตัดสินทางเท้าทั้งฝั่งหรือทั้งย่านไม่ได้', type: 'fresh_localized_ugc_disagreement', risk: 'medium', sources: [support('pps-src-reddit-sois', 'localized Soi 24/26 comments')], grain: 'two unverified soi-level comments', cap: 'field question only; no condition claim', freshness: 'fresh_ugc_unverified' }),
    claim({ id: 'pps-claim-sidewalk-posts', th: 'อีกกระทู้ถกเถียงเรื่องเสาบนทางเท้ารอบพร้อมพงษ์และผลต่อวีลแชร์หรือรถเข็น ตำแหน่งและสภาพวันนี้จึงต้องดูตรงจุด ไม่ควรขยายคำบอกเล่านี้เป็นคำเตือนแทนทางเท้าทั้งพื้นที่', type: 'ugc_mobility_question', risk: 'medium', sources: [support('pps-src-reddit-posts', 'sidewalk-post and mobility discussion')], grain: 'unverified unspecified sidewalk points', cap: 'verification question only', freshness: 'dated_ugc_unverified' }),
    claim({ id: 'pps-claim-unresolved', th: '“Prompong-South” ยังอาจหมายถึงด้านใต้ของสถานี ซอยเลขคู่ พื้นที่ในเขตคลองเตย หรือขอบเขตการตลาดที่กว้างกว่านั้น ก่อนใช้นัดหมายจึงต้องระบุทางออก ซอย แขวง และจุดหมายเต็ม และก่อนใช้เล่าเรื่องต้องรู้ว่าใครเป็นเจ้าของคำว่า “ใต้”', type: 'unresolved_directional_label', risk: 'high', sources: [support('pps-src-bts', 'station identity'), support('pps-src-bma-admin', 'administrative grains'), support('pps-src-propertyscout', 'commercial catchment'), support('pps-src-wongnai', 'directory region')], grain: 'cross-source synthesis over station, administrative and commercial grains', cap: 'resolution conclusion; no community-consensus or station-side equivalence' }),
  ]
  specs.push(entitySpec({
    prefix: 'pps', locale: { id: '1988837c-fea3-40c7-b465-de9c8629ec45', rank: 85, slug: 'prompong-south', nameTh: 'พร้อมพงษ์-ใต้', nameEn: 'Prompong-South' },
    aliases: ['Phrom Phong South', 'Prompong South', 'พร้อมพงษ์ใต้'], semanticFeature: 'unresolved directional suffix across BTS station sides, official khwaeng and broad commercial catchments',
    confusions: ['BTS spells the station Phrom Phong, not Prompong.', 'South could mean a station side, even-numbered sois, Khlong Toei district side or a commercial catchment; none is confirmed.', 'Commercial luxury and nationality personae are not resident evidence.'], sources, claims,
    entityEvidence: ['pps-src-bts', 'pps-src-bma-admin', 'pps-src-propertyscout', 'pps-src-wongnai'],
    conflicts: [{ conflictId: 'pps-conflict-south', topic: 'station side versus administrative and commercial grains', positions: [{ sourceIds: ['pps-src-bts'], statement: 'The operator confirms Phrom Phong E5 as a station identity only.' }, { sourceIds: ['pps-src-bma-admin'], statement: 'The district page provides khwaeng and district boundaries without a Phrom Phong-South unit.' }, { sourceIds: ['pps-src-propertyscout', 'pps-src-wongnai'], statement: 'Commercial pages use broader Phrom Phong catchments of unresolved extent.' }], resolution: 'Unresolved; require label provenance, local naming validation and exact station/soi/admin grain before public use.', status: 'open' }, { conflictId: 'pps-conflict-sidewalk', topic: 'localized UGC about walking conditions', positions: [{ sourceIds: ['pps-src-reddit-sois'], statement: 'Recent comments differ across Soi 24 and Soi 26.' }, { sourceIds: ['pps-src-reddit-posts'], statement: 'Another discussion raises mobility impacts but lacks exact current points.' }], resolution: 'Treat as field-verification prompts only; publish no whole-area walkability or accessibility claim.', status: 'open' }],
    publicSeed: { label: '“พร้อมพงษ์-ใต้” ยังไม่ใช่ปลายทางเดียว: สถานีใช้ชื่อ Phrom Phong E5 ส่วนคำว่าใต้ยังอาจหมายถึงฝั่งสถานี ซอยเลขคู่ เขตปกครอง หรือพื้นที่การค้า', reason: 'แต่ละความหมายเปลี่ยนทางออก ซอย การข้าม และกลุ่มคนที่ถูกพูดถึง และความเห็นสดเรื่องทางเท้ายังต่างกันตามจุด', questions: ['คำว่า “ใต้” หมายถึงทางออกใดของ E5 ซอยเลขคู่ช่วงไหน หรือพื้นที่ในแขวงใด?', 'ที่อยู่เต็มใช้ตัวสะกด Phrom Phong พร้อมเลขซอย แขวง และชื่อจุดหมายหรือไม่?', 'ทางเท้า จุดข้าม สิ่งกีดขวาง และทางกลับได้รับการตรวจตรงซอยในวันเดินทางหรือยัง?', 'ขอบเขตที่พบมาจากคนอยู่ หน่วยงาน หรือหน้าการค้า และควรให้น้ำหนักต่างกันอย่างไร?'], questionClaims: [['pps-claim-station', 'pps-claim-admin', 'pps-claim-unresolved'], ['pps-claim-station', 'pps-claim-unresolved'], ['pps-claim-soi-comments', 'pps-claim-sidewalk-posts'], ['pps-claim-commercial', 'pps-claim-unresolved']], safeUse: 'หน้านี้ช่วยแยกสถานี แขวง และขอบเขตการค้า พร้อมเก็บข้อถกเถียงทางเท้าไว้เป็นคำถาม แต่ยังไม่มีเส้นทางหรือระยะเวลา', nextAction: 'ใช้ทางออก ซอย แขวง และจุดหมายเต็ม และตรวจทางข้ามกับสิ่งกีดขวางตรงจุดก่อนออกเดินทาง', specificLimitation: 'ยังไม่มีคำยืนยันว่าคำว่า “ใต้” เป็นชื่อที่คนพื้นที่ใช้ร่วมกันหรือสัมพันธ์กับขอบเขตใด' },
    noticingTitles: ['ผู้ให้บริการสะกด Phrom Phong E5', 'สามแขวงของคลองเตยไม่มีพร้อมพงษ์ใต้', 'ขอบเขตการค้าไม่ใช่ขอบเขตชุมชน', 'ความเห็นซอย 24 กับ 26 ไม่ตรงกัน', 'เสาทางเท้าเป็นคำถามเรื่องการเคลื่อนที่', 'ต้องรู้ว่าใครเป็นเจ้าของคำว่าใต้'],
    respect: ['ไม่ใช้คำโฆษณาเรื่องความหรู สัญชาติ หรือกำลังซื้อเป็นภาพแทนคนอยู่', 'ขอความยินยอมก่อนถ่ายคนบนถนนระยะใกล้ และไม่ถือว่าพื้นที่สาธารณะลบสิทธิ์ความเป็นส่วนตัว', 'ให้ผู้ใช้วีลแชร์ รถเข็น คนเดิน และคนทำงานยืนยันปัญหาตรงจุดก่อนสรุปสภาพทั้งย่าน'],
    unresolvedGaps: ['owner and intended grain of Prompong-South label', 'local validation of south-side naming', 'current BTS exits lifts and crossings', 'current continuous footpath obstacles and return', 'media exact-coordinate consent and story-fit review'],
    attempts: [
      blocked({ query: 'Khlong Toei Soi 24 pavement works exact page', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'The older district works page did not open canonically; no current pavement claim was taken from snippets.' }),
      rejected({ query: 'retired PropertyScout Phrom Phong guide path', channel: 'search_engine', url: 'https://propertyscout.co.th/คู่มือทำเล/พร้อมพงษ์/', disposition: 'rejected_other_documented_reason', reason: 'The formerly selected path now returns 404 and cannot support the retained commercial counter-signal.', outcome: 'Retired from selected sources; the publisher’s live replacement path now supplies the limited counter-signal.' }),
      rejected({ query: 'Phrom Phong luxury neighbourhood persona', channel: 'search_engine', url: 'https://propertyscout.co.th/คู่มือทำเล/พรอมพงษ/', disposition: 'rejected_unverifiable_claim', reason: 'Luxury, nationality and investment persona cannot characterise residents or define South.', outcome: 'Only commercial catchment language was retained; persona and demographic claims were rejected.' }),
      rejected({ query: 'Phrom Phong Soi 24 Wikimedia Commons current hero', channel: 'media_repository', platform: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:202307_Bilingual_signs_on_Sukhumvit_Soi_24.jpg', disposition: 'rejected_wrong_geographic_grain', reason: 'The open-licensed July 2023 file depicts Soi 24 signage and the station, not a confirmed entity called Prompong-South; one station-side frame cannot resolve or represent the supplied label.', outcome: 'Exact file, date, dimensions, licence and camera coordinate were readable, but entity identity, currentness and story fit failed; no asset or hero selected.' }),
    ],
  }))
}

// New Phetchaburi Road — a long road name across districts, addresses, history and one rail node is not one compact locale.
{
  const sources = [
    source({ id: 'npr-src-sac', url: 'https://www.sac.or.th/portal/th/article/detail/631', title: 'ลิซ่า Rockstar กับการทับซ้อนระหว่างศูนย์กลางและชายขอบ', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'reputable_editorial', grade: 'B', authority: 'dated attributed cultural-history essay with visible references', locator: '11 July 2024 article; line 16 and references 25–27 discuss the 1963 extension/new road name and former Oscar cinema/youth-entertainment memory', geographic: 'New Phetchaburi Road historical corridor and named former cinema layer', temporal: 'published 2024-07-11; historical synthesis, not current road condition', group: 'sac_article_631', caps: ['attributed_secondary_history', 'dated_cultural_memory'], supports: ['1963 road-name history', '1970s–1980s Oscar cinema/youth-entertainment memory'], limitations: ['not primary road record, current identity, access, whole-road community or resident persona'], publishedDate: '2024-07-11' }),
    source({ id: 'npr-src-huai', url: 'https://webportal.bangkok.go.th/huaikhwang/page/sub/869/ข้อมูลทั่วไปในพื้นที่', title: 'ข้อมูลทั่วไปในพื้นที่ เขตห้วยขวาง', publisher: 'สำนักงานเขตห้วยขวาง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district account of road segment and facility addresses', locator: 'lines 584–606 list New Phetchaburi Road addresses; lines 669–670 describe the Asok–Din Daeng to Khlong Saen Saep segment as a commercial/office/shop corridor', geographic: 'New Phetchaburi Road within Huai Khwang district account', temporal: 'live page reopened 2026-08-10; current business operation excluded', group: 'bma_huaikhwang_area_page', caps: ['district_segment_description', 'official_address_usage'], supports: ['road name within one district segment', 'multiple official/facility addresses'], limitations: ['not whole road, target reference shape, current footpath or compact community identity'] }),
    source({ id: 'npr-src-health2', url: 'https://webportal.bangkok.go.th/healthcenter2', title: 'ศูนย์บริการสาธารณสุข 2 วัดมักกะสัน', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal facility identity and public address', locator: 'lines 353–355 give 509 New Phetchaburi Road, Makkasan, Ratchathewi', geographic: 'one facility address in Makkasan, Ratchathewi', temporal: 'live page reopened 2026-08-10; service-user and contact details excluded', group: 'bma_healthcenter2', caps: ['point_address_only'], supports: ['New Phetchaburi Road usage in a Ratchathewi address'], limitations: ['not a visitor anchor, whole-road boundary, service-user story or route'] }),
    source({ id: 'npr-src-cityplan', url: 'https://cityplangis.bangkok.go.th/cpdPortal/wp-content/uploads/2019/08/1039.pdf', title: 'แผนที่กรุงเทพมหานครที่ระบุถนนเพชรบุรีตัดใหม่', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official cartographic road-name usage', locator: 'map text at lines 71, 190 and 445 labels New Phetchaburi Road', geographic: 'mapped road line across multiple locations', temporal: '2019-uploaded map reopened 2026-08-10; not current access evidence', group: 'bma_cityplanning_map_1039', caps: ['cartographic_name_only'], supports: ['official map use of New Phetchaburi Road'], limitations: ['not a neighbourhood, legal/story boundary, route condition or community consensus'] }),
    source({ id: 'npr-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon', title: 'รถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'operator station identity and stated intersection location', locator: 'lines 462–471 identify Phetchaburi BL21 at the Asok–Phetchaburi intersection', geographic: 'one rail station node at a road intersection', temporal: 'operator page reopened 2026-08-10; exits and current path excluded', group: 'mrta_blue_line_station_registry', caps: ['station_identity', 'intersection_relation'], supports: ['Phetchaburi BL21 as one node at Asok–Phetchaburi'], limitations: ['not New Phetchaburi Road as a whole, target locale, exit, crossing or route'] }),
  ]
  const claims = [
    claim({ id: 'npr-claim-history', th: 'บทความศูนย์มานุษยวิทยาสิรินธรปี 2567 สังเคราะห์ว่าการต่อถนนจากประตูน้ำไปสุขุมวิท 71 ในปี 2506 กลายเป็นถนนเพชรบุรีตัดใหม่ นี่เป็นประวัติที่มีผู้เขียนและแหล่งอ้างอิง ไม่ใช่คำนิยามพื้นที่วันนี้ทั้งแนว', type: 'attributed_road_history', risk: 'medium', sources: [support('npr-src-sac', '1963 road extension/name passage and references')], grain: 'historical road corridor', cap: 'attributed secondary history only', freshness: 'dated' }),
    claim({ id: 'npr-claim-oscar', th: 'บทความเดียวกันใช้โรงหนังออสการ์และวัฒนธรรมวัยรุ่นช่วงทศวรรษ 2510–2520 เป็นชั้นความทรงจำของถนน รายละเอียดนี้ช่วยเห็นอดีตได้ แต่ไม่ควรเปลี่ยนเป็นจังหวะชีวิตหรือภาพแทนคนบนถนนในปี 2569', type: 'dated_cultural_memory', sources: [support('npr-src-sac', 'Oscar cinema and youth-entertainment passage')], grain: 'one former venue and historical period', cap: 'author-owned cultural-memory layer only', freshness: 'historical' }),
    claim({ id: 'npr-claim-huai-segment', th: 'สำนักงานเขตห้วยขวางใช้ชื่อถนนเพชรบุรีตัดใหม่กับที่อยู่หลายแห่ง และอธิบายช่วงจากแยกอโศก–ดินแดงถึงคลองแสนแสบว่าเป็นแนวการค้า สำนักงาน และร้านค้า ข้อความนี้ครอบคลุมช่วงในบัญชีของเขต ไม่ใช่ถนนทั้งสายหรือย่านเดียวข้ามเขต', type: 'official_district_segment', sources: [support('npr-src-huai', 'address list and lines 669–670 segment description')], grain: 'one district-account road segment', cap: 'district segment and address use only' }),
    claim({ id: 'npr-claim-ratchathewi-address', th: 'ศูนย์บริการสาธารณสุข 2 ใช้ที่อยู่ 509 ถนนเพชรบุรีตัดใหม่ แขวงมักกะสัน เขตราชเทวี นี่เป็นอีกจุดหนึ่งคนละเขตกับช่วงที่ห้วยขวางอธิบาย และบอกได้เพียงชื่อถนนในที่อยู่หนึ่งแห่ง', type: 'cross_district_point_address', sources: [support('npr-src-health2', 'facility address; service-user details excluded')], grain: 'single point address in Ratchathewi', cap: 'point address only' }),
    claim({ id: 'npr-claim-map', th: 'แผนที่ของสำนักการวางผังและพัฒนาเมืองระบุชื่อถนนเพชรบุรีตัดใหม่หลายตำแหน่ง แผนที่จึงบอกชื่อเส้นถนนได้ แต่ยังไม่ตั้งขอบเขตย่าน ชุมชน หรือเรื่องเล่าแทนคนที่อยู่ตามแต่ละช่วง', type: 'cartographic_name_cap', sources: [support('npr-src-cityplan', 'road labels at multiple map locations')], grain: 'mapped road line', cap: 'cartographic name only' }),
    claim({ id: 'npr-claim-station', th: 'รฟม. ระบุสถานีเพชรบุรี BL21 ไว้ที่แยกอโศก–เพชรบุรี สถานีนี้เป็นโหนดหนึ่งของระบบราง ไม่ใช่ชื่อแทนถนนเพชรบุรีตัดใหม่ทั้งแนว และหน้าสถานีไม่ได้บอกทางออกหรือทางเดินเข้าสู่พื้นที่ที่ตั้งใจเล่า', type: 'station_road_collision', sources: [support('npr-src-mrta', 'Phetchaburi BL21 and intersection')], grain: 'single rail station node', cap: 'station identity and intersection only' }),
    claim({ id: 'npr-claim-unresolved', th: '“ถนนเพชรบุรีตัดใหม่” อาจหมายถึงถนนทั้งแนว ช่วงหนึ่งในรูปอ้างอิง พื้นที่รอบสถานี หรือกลุ่มสถานที่ที่ใช้ชื่อถนนเดียวกัน ก่อนสร้างเรื่องหรือนัดหมายจึงต้องระบุช่วง แขวง และจุดหมายเต็ม ไม่ใช้ชื่อถนนเป็นชุมชนเดียวโดยอัตโนมัติ', type: 'unresolved_long_road_label', risk: 'high', sources: [support('npr-src-huai', 'Huai Khwang segment'), support('npr-src-health2', 'Ratchathewi point address'), support('npr-src-cityplan', 'mapped road line'), support('npr-src-mrta', 'station node')], grain: 'cross-source synthesis over road, segment, point and station grains', cap: 'resolution conclusion; no compact-locale or community-consensus claim' }),
  ]
  specs.push(entitySpec({
    prefix: 'npr', locale: { id: '5d7a1552-a57c-4710-90dd-e7c6e259e71c', rank: 86, slug: 'new-phetchaburi-road', nameTh: 'ถนนเพชรบุรีตัดใหม่', nameEn: 'New Phetchaburi Road' },
    aliases: ['New Petchaburi Road', 'ถนนเพชรบุรีใหม่', 'Phetchaburi Road'], semanticFeature: 'long road name spanning historical, cartographic, address, district-segment and station-node grains',
    confusions: ['Phetchaburi BL21 is one station at Asok–Phetchaburi, not the whole road.', 'A road line, a district segment and a point address cannot be merged into one neighbourhood without a named subject.', 'Sensational nightlife or incident pages do not define residents.'], sources, claims,
    entityEvidence: sources.map((row) => row.sourceId),
    conflicts: [{ conflictId: 'npr-conflict-grain', topic: 'whole-road label versus district segment, point address and station node', positions: [{ sourceIds: ['npr-src-cityplan', 'npr-src-sac'], statement: 'The name belongs to a long road with a historical origin.' }, { sourceIds: ['npr-src-huai'], statement: 'A district page describes one particular segment and its address use.' }, { sourceIds: ['npr-src-health2'], statement: 'A Ratchathewi facility uses the same road name at one point address.' }, { sourceIds: ['npr-src-mrta'], statement: 'Phetchaburi BL21 is one station node at an intersection.' }], resolution: 'Unresolved; require the intended segment and story owner before treating the supplied label as a locale.', status: 'open' }],
    publicSeed: { label: 'ถนนเพชรบุรีตัดใหม่เป็นชื่อเส้นถนนยาว ไม่ใช่ปลายทางเดียว: ชื่อเดียวปรากฏทั้งในประวัติถนน ช่วงในห้วยขวาง ที่อยู่ในราชเทวี แผนที่ และสถานีเพชรบุรีหนึ่งจุด', reason: 'ถ้าไม่ระบุช่วง แขวง หรือจุดหมาย ชื่อเดียวกันอาจพาผู้อ่านไปคนละเขตและทำให้เรื่องของถนนยาวถูกย่อเป็นภาพเหมารวม', questions: ['พื้นที่ที่ตั้งใจหมายถึงคือถนนทั้งแนว ช่วงใดระหว่างจุดตัด หรือพื้นที่รอบสถานี?', 'จุดหมายอยู่แขวงและเขตใด พร้อมเลขที่หรือชื่อสถานที่เต็มว่าอะไร?', 'สถานีเพชรบุรี BL21 เป็นเพียงจุดมาถึงหรือถูกตั้งใจใช้แทนพื้นที่รอบใด?', 'ทางเข้า ทางข้าม สภาพพื้น และทางกลับของช่วงนั้นได้รับการตรวจปัจจุบันหรือยัง?'], questionClaims: [['npr-claim-history', 'npr-claim-huai-segment', 'npr-claim-unresolved'], ['npr-claim-huai-segment', 'npr-claim-ratchathewi-address'], ['npr-claim-station', 'npr-claim-unresolved'], ['npr-claim-unresolved']], safeUse: 'หน้านี้ช่วยแยกเส้นถนน ช่วงเขต ที่อยู่ และสถานี แต่ยังไม่มีเส้นทาง จุดแวะ หรือระยะเวลา', nextAction: 'ระบุช่วง แขวง เขต และจุดหมายเต็มก่อนออกเดินทาง และอย่าใช้ข่าวเหตุการณ์หรือภาพการค้าแทนคนทั้งถนน', specificLimitation: 'ยังไม่มีเจ้าของชื่อที่บอกได้ว่าพื้นที่เรื่องตั้งใจใช้ถนนทั้งแนว ช่วงใด หรือพื้นที่รอบสถานี' },
    noticingTitles: ['ปี 2506 เป็นชั้นประวัติชื่อถนน', 'โรงหนังออสการ์เป็นความทรงจำมีช่วงเวลา', 'ห้วยขวางอธิบายเพียงช่วงหนึ่ง', 'บ้านเลขที่ 509 เป็นจุดในราชเทวี', 'ชื่อบนแผนที่ไม่ใช่ขอบเขตชุมชน', 'BL21 เป็นสถานีหนึ่งโหนด', 'ต้องระบุช่วงและแขวงก่อนใช้ชื่อถนน'],
    respect: ['ไม่ใช้ข่าวอาชญากรรม เหตุการณ์เฉพาะ หรือภาพสถานบันเทิงเป็นตราประจำตัวคนที่อยู่ตามถนน', 'ไม่ใช้ผู้รับบริการสุขภาพหรือสถาบันสาธารณะเป็นฉาก และไม่เผยข้อมูลบุคคลที่ไม่จำเป็น', 'ให้คนอยู่ คนทำงาน และหน่วยงานในแต่ละช่วงยืนยันชื่อกับขนาดเรื่อง แทนการทำให้ถนนยาวเป็นชุมชนเดียว'],
    unresolvedGaps: ['owner and intended grain of New Phetchaburi Road label', 'target road segment and cross-district validation', 'current public path crossing and return', 'station-to-target relationship and step-free access', 'media exact-coordinate segment-fit privacy and story review'],
    attempts: [
      rejected({ query: 'New Phetchaburi Road current closure', channel: 'news', url: 'https://www.bangkokbiznews.com/news/news-update/1166365', disposition: 'rejected_wrong_geographic_grain', reason: 'The article concerns an 8 February–9 April 2025 closure at Khlong Tan, farther east, and cannot describe the current target segment.', outcome: 'Retained only as a rejected counter-signal; no current closure claim created.' }),
      rejected({ query: 'New Phetchaburi Road neighbourhood persona', channel: 'reputable_editorial', url: 'https://thesmartlocal.co.th/bangkok-neigbourhood-guide/', disposition: 'rejected_unverifiable_claim', reason: 'The broad guide spans Pratunam to Ramkhamhaeng and uses commercial/lifestyle persona that cannot define the target or residents.', outcome: 'Rejected for boundary and persona overreach; no public claim created.' }),
      rejected({ query: 'New Phetchaburi Road Wikimedia Commons category and exact-file review', channel: 'media_repository', platform: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/Category:Phetchaburi_Road,_Bangkok', disposition: 'rejected_wrong_geographic_grain', reason: 'The opened category spans at least 35 road images across Pratunam, Ratchathewi, Huai Khwang and farther-east locations; no one frame can represent an unresolved target segment without exact segment ownership and camera containment.', outcome: 'The repository category and file list were opened as a media discovery attempt, then rejected for broad road grain, mixed dates and unresolved story fit; no asset or hero selected.' }),
      blocked({ query: 'Ratchathewi New Phetchaburi Road official planning PDF 002_cpd56', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'The exact planning PDF result was not canonically opened; snippet text was excluded.' }),
    ],
  }))
}

export const c14LocaleIds = Object.freeze(specs.map((row) => row.locale.id))
