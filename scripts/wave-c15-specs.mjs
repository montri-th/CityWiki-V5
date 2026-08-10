import { getC15EditorialTrials } from './wave-c15-editorial-trials.mjs'

const reopenedAt = '2026-08-10'

const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic,
  temporal, group, caps, supports, limitations, publishedDate = null,
  language = 'th', category = 'place_evidence', receiptDisposition = 'selected_source',
  publicProjectionEligible = true,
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
  receiptOrigin: 'live_direct_open',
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

const blocked = ({ query, channel, outcome, accessOutcome = 'no_results', platform = null }) => ({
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

const channelCoverageAttempts = (label) => [
  blocked({ query: `CityMETER structured record "${label}"`, channel: 'citymeter_structured', outcome: 'The structured context yielded no public-provenance fact beyond a search label and reference geometry; neither was used as historical or civic proof.' }),
  blocked({ query: `site:go.th "${label}" additional official record`, channel: 'official_web', outcome: 'No additional canonical official page added a distinct claim within its authority scope.' }),
  blocked({ query: `"${label}" operator owner current access`, channel: 'operator_or_owner', outcome: 'No directly governed page resolved the intended entity, current threshold, hours or end-to-end access.' }),
  blocked({ query: `"${label}" site:ac.th OR site:tci-thaijo.org`, channel: 'academic_archive', outcome: 'No additional opened academic origin changed the entity decision.' }),
  blocked({ query: `"${label}" long-form local editorial`, channel: 'reputable_editorial', outcome: 'No additional attributable long-form page survived entity-grain and claim-cap review.' }),
  blocked({ query: `"${label}" ข่าว 2568 2569`, channel: 'news', outcome: 'No additional dated report was retained for a current access, route or recurring-pattern claim.' }),
  blocked({ query: `"${label}" Google Maps current listing`, channel: 'map_platform', platform: 'Google Maps', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The dynamic surface did not provide a stable canonical record; hours, reviews, coordinates and routes were not reconstructed from snippets.' }),
  blocked({ query: `"${label}" OpenStreetMap exact place`, channel: 'map_platform', platform: 'OpenStreetMap', outcome: 'No map object was promoted into an entity, entrance, route or accessibility assertion.' }),
  blocked({ query: `"${label}" Tripadvisor`, channel: 'review_platform', platform: 'Tripadvisor', outcome: 'No review result was retained for quality, hours or access.' }),
  blocked({ query: `"${label}" Michelin`, channel: 'review_platform', platform: 'Michelin', outcome: 'No exact result suitable for an entity, quality or operation claim was retained.' }),
  blocked({ query: `"${label}" Wongnai`, channel: 'review_platform', platform: 'Wongnai', outcome: 'No additional canonical Wongnai result added a claim beyond any explicitly opened listing already recorded for this place.' }),
  blocked({ query: `"${label}" Facebook official`, channel: 'official_social', platform: 'Facebook', accessOutcome: 'blocked_dynamic_or_login', outcome: 'Governance and currentness could not be validated through the login/dynamic surface; snippets were excluded.' }),
  blocked({ query: `"${label}" Instagram recent`, channel: 'public_social_ugc', platform: 'Instagram', outcome: 'No canonical, dated post with sufficient entity scope and consent context was retained.' }),
  blocked({ query: `"${label}" TikTok recent`, channel: 'video_ugc', platform: 'TikTok', outcome: 'No canonical, dated video suitable for a factual claim was retained.' }),
  blocked({ query: `"${label}" YouTube recent`, channel: 'video_ugc', platform: 'YouTube', outcome: 'No dated video with independently verifiable place grain and claim scope was retained.' }),
  blocked({ query: `"${label}" public post X`, channel: 'public_social_ugc', platform: 'X', accessOutcome: 'blocked_dynamic_or_login', outcome: 'The dynamic social surface did not yield a stable canonical post with sufficient authorship, date and entity scope.' }),
  blocked({ query: `"${label}" Apple Maps exact place`, channel: 'map_platform', platform: 'Apple Maps', outcome: 'No map object was promoted into an entity, entrance, coordinate, route or accessibility assertion.' }),
  blocked({ query: `"${label}" local webboard account`, channel: 'community_web', outcome: 'No dated first-person account with verifiable authorship and place grain was retained.' }),
  blocked({ query: `"${label}" Pantip community account`, channel: 'community_web', platform: 'Pantip', outcome: 'No readable community account with verifiable date, authorship and scope was retained.' }),
  blocked({ query: `"${label}" current entrance crossing toilet seating`, channel: 'search_engine', outcome: 'No direct current source verified an arrival, threshold, crossing, toilet, seating and return together.' }),
  blocked({ query: `"${label}" Wikimedia Commons exact file`, channel: 'media_repository', platform: 'Wikimedia Commons', outcome: 'No exact file passed rights, original-file health, pixels, capture date, camera coordinate, containment, privacy, crop, currentness and story-fit gates together.' }),
]

const mediaAttempts = (label) => [
  blocked({ query: `"${label}" Wikimedia Commons fresh media search`, channel: 'media_repository', platform: 'Wikimedia Commons', outcome: 'No exact reusable original could be tied to the still-unresolved entity and verified camera point inside the reference geometry.' }),
  blocked({ query: `"${label}" official social recent photo`, channel: 'official_social', platform: 'Facebook/Instagram', accessOutcome: 'blocked_dynamic_or_login', outcome: 'No governed post exposed reusable rights, original dimensions and a precise capture location; no image was carried forward.' }),
]

const commonLimitations = [
  'ยังไม่มีเส้นทางหรือระยะเวลา เพราะทางเข้า ทางข้าม สภาพพื้น และทางกลับยังไม่ได้ตรวจครบจากต้นทางถึงปลายทาง',
  'เวลาเปิด การเข้าถึง และเงื่อนไขของวันจริงอาจเปลี่ยนได้ และยังไม่มีคำยืนยันตรงที่ครอบคลุมทั้งพื้นที่',
  'ชื่อที่ได้รับมายังไม่ชี้ชัดว่าเป็นถนน ชุมชน สถาบัน หรือพื้นที่เรื่องเดียวกัน',
]

const makePrewriting = ({ prefix, truth, respect }) => {
  const editorialTrials = getC15EditorialTrials(prefix)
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
      counterTruth: 'ความซื่อสัตย์ในตอนนี้คือการแยกสิ่งที่ใช้ชื่อร่วมกันออกจากกัน ก่อนทำให้มันเป็นสถานที่เดียวในสายตาผู้อ่าน',
      localAgency: 'คนทำงาน ผู้อยู่อาศัย ผู้ใช้บริการ ผู้สักการะ และเจ้าของชื่อในแต่ละบริบทควรเป็นผู้ยืนยันขนาดและความหมายของพื้นที่',
    },
    readerContract: {
      primaryAudience: 'ผู้อ่านที่อยากเข้าใจว่าชื่อหนึ่งชื่ออาจหมายถึงสถานที่หลายแบบก่อนวางแผนไป',
      secondaryAudience: 'ผู้ที่ต้องพึ่งข้อมูลทางเข้า ทางข้าม ความเป็นส่วนตัว หรือความไวต่อสถานที่ซึ่งต้องการคำเตือนที่ตรงไปตรงมา',
      decisionPromise: 'บอกสิ่งที่แหล่งตรงยืนยัน แยก grain ที่ชนกัน และไม่แต่งเส้นทางหรือจังหวะชีวิตร่วมเมื่อยังไม่มีหลักฐาน',
      misfit: 'ไม่ใช่เช็กลิสต์จุดเที่ยว และไม่รับรองเวลา ทางเข้า หรือความสะดวก',
    },
    routeSpine: {
      thesis: 'withheld_until_entity_arrival_crossing_return_and_current_access_are_evidenced',
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'entity owner, reference grain, current threshold, crossing and return evidence remain unresolved',
    },
    smallTrueThings: trueThings,
    nonTransferableSentences: trueThings.map((row) => row.text),
    storySpines: editorialTrials.spines,
    hookTrials: editorialTrials.hooks,
    respectChecklist: respect,
  }
}

const entitySpec = ({
  prefix, locale, aliases, semanticFeature, confusions, sources, claims, conflicts,
  entityEvidence, publicSeed, attempts = [], noticingTitles, respect, unresolvedGaps,
}) => ({
  cohort: 'C15',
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
  attempts: [...channelCoverageAttempts(`${locale.nameTh} ${locale.nameEn}`), ...mediaAttempts(`${locale.nameTh} ${locale.nameEn}`), ...attempts],
  publicSeed,
  noticingTitles,
  respectBindings: respect,
  limitationsTh: [...commonLimitations, publicSeed.specificLimitation],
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

// Makkasan — khwaeng, registered communities and multiple railway-related grains remain distinct.
{
  const sources = [
    source({ id: 'mk-src-bma-admin', url: 'https://webportal.bangkok.go.th/ratchathewi/page/sub/3295/%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%81%E0%B8%84%E0%B8%A3%E0%B8%AD%E0%B8%87', title: 'พื้นที่การปกครองเขตราชเทวี', publisher: 'สำนักงานเขตราชเทวี กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district list of khwaeng names', locator: 'administrative-area section listing Makkasan among four khwaeng', geographic: 'Makkasan khwaeng in Ratchathewi; not the supplied reference geometry', temporal: 'live district page reopened 2026-08-10', group: 'bma_ratchathewi', caps: ['khwaeng_identity_only'], supports: ['Makkasan listed as one of Ratchathewi district’s four khwaeng'], limitations: ['does not define the reference shape, railway estate or visitor area'] }),
    source({ id: 'mk-src-bma-community', url: 'https://webportal.bangkok.go.th/ratchathewi/page/sub/3300/%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%8A%E0%B8%B8%E0%B8%A1%E0%B8%8A%E0%B8%99', title: 'ข้อมูลชุมชนเขตราชเทวี', publisher: 'สำนักงานเขตราชเทวี กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official list of registered community names by khwaeng', locator: 'Makkasan rows naming Rim Khlong Samsen, Rim Thang Rotfai Makkasan, Lang Wat Makkasan, Nikhom Makkasan and Rong Je Makkasan', geographic: 'five named registered-community records under Makkasan', temporal: 'live district page reopened 2026-08-10', group: 'bma_ratchathewi', caps: ['registered_community_names_only'], supports: ['five separately named communities under Makkasan khwaeng'], limitations: ['does not merge them into one lived identity or expose household details'] }),
    source({ id: 'mk-src-rmutp', url: 'https://so08.tci-thaijo.org/index.php/JFAD/article/view/4177', title: 'โครงการออกแบบแหล่งเรียนรู้และอุทยานสร้างสรรค์ในพื้นที่มรดกโรงงานมักกะสัน', publisher: 'วารสารคณะสถาปัตยกรรมศาสตร์และการออกแบบ มทร.พระนคร', channel: 'academic_archive', grade: 'B', authority: 'published architectural design study and stated project site', locator: 'title, abstract and publication date: design project at Makkasan Factory heritage site related to SRT', geographic: 'Makkasan Factory heritage site as a design-study subject', temporal: 'published 2024-12-30; not evidence of present construction or access', group: 'rmutp_jfad_4177', caps: ['design_study_scope_only'], supports: ['Makkasan Factory heritage site as the subject of a 2024 design study'], limitations: ['design proposal is not a built outcome, operator promise or opening notice'], publishedDate: '2024-12-30' }),
    source({ id: 'mk-src-thaipbs-2022', url: 'https://theactive.thaipbs.or.th/news/economy-202205028', title: 'เปิดโรงงานมักกะสันผ่านเทศกาลพิเศษ', publisher: 'The Active, Thai PBS', channel: 'news', grade: 'B', authority: 'dated public-interest report and attributed SRT interview about one event', locator: '28 May 2022 report: special festival described as first public event in 112 years and workshop normally staff-only', geographic: 'Makkasan railway workshop/event site', temporal: 'dated 2022 event and access description only', group: 'thaipbs_theactive_202205028', caps: ['dated_event_access_only'], supports: ['one exceptional public-opening context', 'workshop identity'], limitations: ['does not establish current access, hours or a recurring event'], publishedDate: '2022-05-28' }),
    source({ id: 'mk-src-labor-archive', url: 'https://www.thailabordatabase.org/th/article.php?id=235', title: 'เรื่องเล่าแรงงานรถไฟโรงงานมักกะสัน', publisher: 'พิพิธภัณฑ์แรงงานไทย / ฐานข้อมูลพิพิธภัณฑ์แรงงานไทย', channel: 'community_web', grade: 'B', authority: 'dated attributed archival account of railway-worker memory', locator: '4 June 2013 article and attributed museum-source account linking the factory to railway labour history', geographic: 'Makkasan railway workshop and workers in an archival account', temporal: '2013 account; not current condition or a voice of all residents', group: 'thai_labor_database_235', caps: ['attributed_labor_memory'], supports: ['railway labour-memory layer'], limitations: ['cannot represent every worker or present-day resident and must retain attribution'], publishedDate: '2013-06-04' }),
    source({ id: 'mk-src-bangkokbiz-2026', url: 'https://www.bangkokbiznews.com/lifestyle/travel/1133259', title: 'สำรวจชั้นพื้นที่รถไฟมักกะสัน', publisher: 'กรุงเทพธุรกิจ', channel: 'reputable_editorial', grade: 'B', authority: 'dated editorial inventory of named railway-related components', locator: '9 August 2026 article distinguishing station, worker housing estate, Burachat Chaiyakorn hospital and workshop buildings', geographic: 'several railway-related Makkasan entities; not an official boundary definition', temporal: 'published 2026-08-09; current operational claims remain attributable and unverified by operator', group: 'bangkokbiznews_1133259', caps: ['named_entity_contrast', 'attributed_current_editorial'], supports: ['station, worker estate, hospital and workshop separated under the Makkasan name'], limitations: ['not the operator and not authority for current access, legal status or the reference shape'], publishedDate: '2026-08-09' }),
  ]
  const claims = [
    claim({ id: 'mk-claim-khwaeng', th: 'สำนักงานเขตราชเทวีจัด “มักกะสัน” เป็นหนึ่งในสี่แขวงของเขต แต่คำนี้ยังใช้กับสถานที่รถไฟและชุมชนหลายแห่งด้วย—บอกแค่ว่าไปมักกะสันจึงยังไม่พอสำหรับนัดหมายหรือวางทาง', type: 'official_khwaeng_grain', sources: [support('mk-src-bma-admin', 'administrative-area list')], grain: 'khwaeng', cap: 'khwaeng identity; no reference-shape equivalence' }),
    claim({ id: 'mk-claim-communities', th: 'ในแขวงมักกะสันมีชื่อชุมชนแยกกันอย่างน้อยห้าแห่ง รวมถึงริมทางรถไฟมักกะสัน นิคมมักกะสัน และหลังวัดมักกะสัน แต่ละชุมชนจึงควรถูกเรียกด้วยชื่อของตน ไม่ถูกเหมารวมเป็นเสียงเดียว', type: 'registered_community_plurality', sources: [support('mk-src-bma-community', 'five Makkasan community rows')], grain: 'registered community records', cap: 'names only; no consensus or resident generalisation' }),
    claim({ id: 'mk-claim-design', th: 'บทความวิชาการปี 2567 กล่าวถึงโครงการออกแบบแหล่งเรียนรู้และอุทยานสร้างสรรค์ในพื้นที่มรดกโรงงานมักกะสัน โครงการออกแบบนี้ไม่ใช่ประกาศว่าสถานที่สร้างเสร็จหรือเปิดให้เข้าในวันนี้', type: 'academic_design_scope', sources: [support('mk-src-rmutp', 'title and abstract')], grain: 'factory heritage design-study site', cap: 'design study; no built or access claim', freshness: 'dated' }),
    claim({ id: 'mk-claim-special-opening', th: 'Thai PBS รายงานเทศกาลวันที่ 28 พฤษภาคม 2565 ว่าเป็นการเปิดพื้นที่โรงงานต่อสาธารณะครั้งแรกใน 112 ปี และว่าปกติเป็นพื้นที่ทำงานของเจ้าหน้าที่ จึงอย่าถือว่าการเปิดครั้งพิเศษนั้นยังใช้แทนเงื่อนไขเข้าพื้นที่วันนี้', type: 'dated_exceptional_access', risk: 'medium', sources: [support('mk-src-thaipbs-2022', 'dated festival and ordinary access description')], grain: 'one workshop event', cap: '2022 event only', freshness: 'dated' }),
    claim({ id: 'mk-claim-labor-memory', th: 'บันทึกของฐานข้อมูลพิพิธภัณฑ์แรงงานไทยปี 2556 พาไปเห็นความทรงจำของแรงงานรถไฟที่โรงงานมักกะสันผ่านผู้เล่าในเวลานั้น เรื่องนี้มีคุณค่าเมื่อคงชื่อผู้เล่าและวันที่ไว้ ไม่ใช้แทนคนทำงานหรือคนอยู่มักกะสันทุกคนในปัจจุบัน', type: 'attributed_labor_memory', risk: 'medium', sources: [support('mk-src-labor-archive', 'dated attributed archival account')], grain: 'archival railway-worker memory', cap: 'attributed 2013 account' }),
    claim({ id: 'mk-claim-railway-entities', th: 'บทความกรุงเทพธุรกิจวันที่ 9 สิงหาคม 2569 กล่าวถึงสถานี บ้านพักคนงาน โรงพยาบาลบุรฉัตรไชยากร และอาคารโรงงานเป็นคนละส่วนกัน แม้อยู่ใต้ชื่อมักกะสันเหมือนกัน จุดนัดหมายจึงควรระบุชื่อเต็มของสถานที่', type: 'editorial_named_entity_contrast', sources: [support('mk-src-bangkokbiz-2026', 'named railway-related components')], grain: 'multiple named railway entities', cap: 'dated editorial inventory; no official boundary or access claim', freshness: 'current' }),
    claim({ id: 'mk-claim-unresolved', th: '“มักกะสัน” อาจพาไปถึงแขวง ชุมชนที่มีชื่อเฉพาะ สถานี โรงงาน หรือหน่วยงานรถไฟคนละแห่ง ก่อนเดินทางควรระบุปลายทางให้ครบ และอย่าถือว่าพื้นที่โรงงานเปิดให้บุคคลทั่วไป', type: 'entity_resolution_synthesis', risk: 'high', sources: [support('mk-src-bma-admin', 'khwaeng grain'), support('mk-src-bma-community', 'registered community grains'), support('mk-src-rmutp', 'factory-study grain'), support('mk-src-bangkokbiz-2026', 'named railway grains')], grain: 'cross-source synthesis', cap: 'resolution conclusion only; no place or route claim' }),
  ]
  specs.push(entitySpec({
    prefix: 'mk', locale: { id: '87501744-217f-477d-9d1b-a4c5b54d8427', rank: 87, slug: 'makkasan', nameTh: 'มักกะสัน', nameEn: 'Makkasan' },
    aliases: ['Makkasan', 'โรงงานมักกะสัน', 'นิคมมักกะสัน'], semanticFeature: 'unresolved overlap among khwaeng, registered communities and multiple railway-related entities',
    confusions: ['Makkasan khwaeng is not automatically the railway workshop.', 'The station, workshop, worker estate, hospital and named communities are distinct grains.'],
    sources, claims, entityEvidence: ['mk-src-bma-admin', 'mk-src-bma-community', 'mk-src-rmutp', 'mk-src-bangkokbiz-2026'],
    conflicts: [{ conflictId: 'mk-conflict-grain', topic: 'which Makkasan entity the supplied name intends', positions: [{ sourceIds: ['mk-src-bma-admin', 'mk-src-bma-community'], statement: 'Official district pages use Makkasan at khwaeng and registered-community grains.' }, { sourceIds: ['mk-src-rmutp', 'mk-src-thaipbs-2022', 'mk-src-labor-archive', 'mk-src-bangkokbiz-2026'], statement: 'Academic, public-broadcast, labour-memory and editorial sources use Makkasan for railway-site and related grains.' }], resolution: 'Unresolved; do not merge or select a visitor entity without label provenance and direct validation.', status: 'open' }],
    publicSeed: { label: 'มักกะสันไม่ใช่ปลายทางเดียว—ชื่อนี้ใช้กับแขวง ชุมชน และพื้นที่รถไฟหลายแห่ง', reason: 'ความต่างนี้เปลี่ยนทั้งจุดนัดหมาย สิทธิ์เข้า และวิธีเคารพพื้นที่ทำงานกับบ้านของผู้คน', questions: ['ปลายทางของคุณคือทั้งแขวง ชุมชนที่มีชื่อเฉพาะ สถานี หรือโรงงานมักกะสัน?', 'ถ้าไปพื้นที่รถไฟ ผู้ดูแลสถานที่ยืนยันว่าเปิดรับบุคคลทั่วไปในวันนั้นหรือไม่?', 'กิจกรรมปี 2565 เป็นเพียงวันเปิดพิเศษหรือมีกิจกรรมปัจจุบันที่ประกาศโดยผู้ดูแล?', 'จุดนัดหมายและทางกลับระบุชื่อสถานที่เต็ม โดยไม่พาเข้าเขตทำงานหรือบ้านของชุมชนแล้วหรือยัง?'], questionClaims: [['mk-claim-khwaeng', 'mk-claim-communities', 'mk-claim-unresolved'], ['mk-claim-special-opening', 'mk-claim-railway-entities'], ['mk-claim-special-opening'], ['mk-claim-communities', 'mk-claim-railway-entities', 'mk-claim-unresolved']], safeUse: 'หน้านี้ช่วยแยกปลายทางที่ใช้ชื่อมักกะสันเหมือนกัน แต่ยังไม่มีทางเดินหรือเวลาที่รับรองได้', nextAction: 'ระบุชื่อปลายทางให้ครบ และเช็กสิทธิ์เข้ากับผู้ดูแลสถานที่โดยตรง—อย่าถือว่าโรงงานเปิดเพราะเคยมีเทศกาลปี 2565', specificLimitation: 'พื้นที่รถไฟยังเป็นสถานที่ทำงาน และการเปิดพิเศษในปี 2565 ไม่ได้ให้สิทธิ์เข้าหรือเวลาปัจจุบัน' },
    noticingTitles: ['ชื่อมักกะสันมีขนาดถึงระดับแขวง', 'ห้าชุมชนมีชื่อและเสียงของตนเอง', 'โครงการออกแบบยังไม่ใช่สถานที่เปิด', '112 ปีเป็นเรื่องของวันพิเศษปี 2565', 'ความทรงจำแรงงานมีผู้เล่าและวันที่', 'สถานี บ้านพัก โรงพยาบาล และโรงงานเป็นคนละจุด', 'นัดหมายด้วยชื่อเต็ม ไม่ใช่คำว่ามักกะสันอย่างเดียว'],
    respect: ['ไม่เปลี่ยนพื้นที่ทำงานรถไฟหรือบ้านของชุมชนเป็นทางเที่ยวโดยยังไม่ได้รับอนุญาต', 'ไม่ใช้เรื่องเล่าของแรงงานปี 2556 แทนเสียงของคนทำงานและคนอยู่วันนี้', 'รักษาความต่างของห้าชุมชนและหลายหน่วยรถไฟ แทนการเรียกรวมว่าเป็นบรรยากาศเดียว'],
    unresolvedGaps: ['provenance and owner of the dataset label', 'current SRT/workshop access', 'community validation of intended grain', 'end-to-end crossing and return', 'media exact-file and entity-fit review'],
    attempts: [blocked({ query: 'SRT Makkasan exact 2024 PDF current access', channel: 'operator_or_owner', accessOutcome: 'network_or_tool_failure', outcome: 'An exact operator PDF could not be canonically opened; no current operation, access or future-plan claim was taken from snippets.' }), rejected({ query: 'Makkasan Google Maps attractions', channel: 'map_platform', platform: 'Google Maps', url: 'https://www.google.com/maps/search/Makkasan', disposition: 'rejected_wrong_entity', reason: 'Mixed station, district, workshop and business results could not resolve the intended entity or reference grain.', outcome: 'The platform result was retained only as an ambiguity receipt; no route or anchor was created.' })],
  }))
}

// Rajavithi — road, project corridor, hospitals and institutional addresses overlap.
{
  const sources = [
    source({ id: 'rv-src-bma-skywalk', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=57306&r=site%2Fprojectview', title: 'โครงการทางเชื่อมลอยฟ้าถนนราชวิถี อนุสาวรีย์ชัยสมรภูมิ–ตึกชัย', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal project scope, period and monthly work reports', locator: 'project ID 57306; corridor title, 1 Oct 2025–31 Aug 2026 period and 20 Jul 2026 work report', geographic: 'one Rajavithi Road project corridor', temporal: 'report dated 2026-07-20; project page reopened 2026-08-10', group: 'bma_rajavithi_corridor', caps: ['dated_project_corridor', 'work_report_without_percent'], supports: ['Victory Monument–Tuek Chai project corridor and 20 July 2026 work report'], limitations: ['page displays inconsistent progress figures; no percentage or completion claim is retained'] }),
    source({ id: 'rv-src-bma-monument', url: 'https://webportal.bangkok.go.th/ratchathewi/page/sub/27562/%E0%B8%AD%E0%B8%99%E0%B8%B8%E0%B8%AA%E0%B8%B2%E0%B8%A7%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B8%8A%E0%B8%B1%E0%B8%A2%E0%B8%AA%E0%B8%A1%E0%B8%A3%E0%B8%A0%E0%B8%B9%E0%B8%A1%E0%B8%B4', title: 'อนุสาวรีย์ชัยสมรภูมิ', publisher: 'สำนักงานเขตราชเทวี กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district description of the road junction', locator: 'location section naming Din Daeng, Phahonyothin, Rajavithi and Phaya Thai roads', geographic: 'Victory Monument junction only', temporal: 'live district page reopened 2026-08-10', group: 'bma_rajavithi_corridor', caps: ['junction_relation_only'], supports: ['Rajavithi Road as one arm of the junction'], limitations: ['does not define all of Rajavithi or the supplied reference shape'] }),
    source({ id: 'rv-src-hospital-privacy', url: 'https://rjconnect.rajavithi.go.th/privacy.html', title: 'นโยบายคุ้มครองข้อมูลส่วนบุคคล โรงพยาบาลราชวิถี', publisher: 'โรงพยาบาลราชวิถี กรมการแพทย์', channel: 'operator_or_owner', grade: 'A', authority: 'hospital identity and first-party privacy categories', locator: 'institution identity and sensitive-data categories including health and disability information', geographic: 'Rajavithi Hospital as one institution', temporal: 'live policy reopened 2026-08-10', group: 'rajavithi_hospital_dms', caps: ['institution_identity', 'privacy_dignity_guidance'], supports: ['Rajavithi Hospital identity and the sensitivity of health and disability data'], limitations: ['not a medical claim, visitor route, service-hour source or permission to depict patients'] }),
    source({ id: 'rv-src-nation-2025', url: 'https://www.nationthailand.com/thailand/bangkok/40052371', title: 'BMA progresses Rajavithi Road skywalk', publisher: 'Nation Thailand', channel: 'news', grade: 'B', authority: 'dated report of BMA spokesman statement and then-planned schedule', locator: '9 July 2025 report: 1.341 km skywalk and planned April 2026 finish', geographic: 'Victory Monument–Tuek Chai corridor', temporal: 'published 2025-07-09; schedule superseded by later work reporting', group: 'nationthailand_40052371', caps: ['dated_earlier_schedule'], supports: ['9 July 2025 report of a planned April 2026 finish'], limitations: ['not current completion, opening or accessibility evidence'], publishedDate: '2025-07-09' }),
    source({ id: 'rv-src-thairath-2025', url: 'https://www.thairath.co.th/newspaper/2880495', title: 'แจ้งปิดการจราจรกลางคืนเพื่อย้ายสาธารณูปโภคถนนราชวิถี', publisher: 'ไทยรัฐ', channel: 'news', grade: 'B', authority: 'dated traffic-disruption report tied to skywalk construction', locator: '3 September 2025 notice of night closure for utility relocation', geographic: 'one Rajavithi construction segment', temporal: 'published 2025-09-03; not a current closure notice', group: 'thairath_2880495', caps: ['dated_disruption_only'], supports: ['one dated construction disruption'], limitations: ['must not be presented as a closure today'], publishedDate: '2025-09-03' }),
    source({ id: 'rv-src-mahidol-clinic', url: 'https://www.thaitravelclinic.com/th/location-of-our-clinic/', title: 'ที่ตั้งคลินิกเวชศาสตร์การเดินทางและท่องเที่ยว', publisher: 'Thai Travel Clinic, มหาวิทยาลัยมหิดล', channel: 'operator_or_owner', grade: 'A', authority: 'first-party facility address and directions to that facility', locator: '420/6 Rajavithi Road address and directions from Victory Monument past named hospitals', geographic: 'one Mahidol facility and its own directions', temporal: 'live page reopened 2026-08-10; construction interaction unverified', group: 'mahidol_thai_travel_clinic', caps: ['facility_address', 'facility_specific_directions_only'], supports: ['institutional use of Rajavithi Road and a facility-specific corridor description'], limitations: ['not a whole-corridor CityWiki route and not current construction/access validation'] }),
  ]
  const claims = [
    claim({ id: 'rv-claim-project', th: 'กรุงเทพมหานครกำหนดช่วงงานทางเชื่อมลอยฟ้าตามถนนราชวิถีจากอนุสาวรีย์ชัยสมรภูมิถึงตึกชัย และยังบันทึกงานวันที่ 20 กรกฎาคม 2569 ก่อนพึ่งทางเชื่อมหรือทางข้ามช่วงนี้จึงควรเช็กสถานะวันเดินทางอีกครั้ง', type: 'current_project_corridor_with_conflict', risk: 'high', sources: [support('rv-src-bma-skywalk', 'project title, period and 20 Jul 2026 report')], grain: 'one construction corridor', cap: 'dated work signal; no percentage, completion or access promise', freshness: 'current' }),
    claim({ id: 'rv-claim-junction', th: 'ที่อนุสาวรีย์ชัยสมรภูมิ ถนนดินแดง พหลโยธิน ราชวิถี และพญาไทมาบรรจบกัน คำว่า “ราชวิถี” ในจุดนัดหมายจึงควรมีฝั่งถนน อาคาร หรือสถาบันกำกับเสมอ', type: 'official_junction_relation', sources: [support('rv-src-bma-monument', 'junction road list')], grain: 'single junction', cap: 'junction relation only' }),
    claim({ id: 'rv-claim-hospital', th: 'ราชวิถียังเป็นชื่อของโรงพยาบาล และนโยบายของโรงพยาบาลจัดข้อมูลสุขภาพกับความพิการเป็นข้อมูลอ่อนไหว เมื่อผ่านพื้นที่ดูแลสุขภาพควรเว้นทางเข้า ไม่ถ่ายผู้ป่วยหรือผู้รับบริการโดยไม่มีความยินยอม', type: 'hospital_identity_and_privacy', risk: 'high', sources: [support('rv-src-hospital-privacy', 'institution identity and sensitive data categories')], grain: 'single hospital institution', cap: 'identity and privacy guidance; no patient or medical claim' }),
    claim({ id: 'rv-claim-schedule-conflict', th: 'เมื่อ 9 กรกฎาคม 2568 Nation รายงานเป้าหมายจบงานเดือนเมษายน 2569 แต่กรุงเทพมหานครยังบันทึกงานในเดือนกรกฎาคม 2569 จึงไม่ควรวางแผนโดยสมมติว่าทางเชื่อมเปิดครบแล้ว', type: 'dated_schedule_conflict', risk: 'high', sources: [support('rv-src-nation-2025', 'earlier April 2026 finish plan'), support('rv-src-bma-skywalk', 'later 20 Jul 2026 work report')], grain: 'same project across two dates', cap: 'schedule comparison only; no current completion claim', freshness: 'current' }),
    claim({ id: 'rv-claim-night-closure', th: 'ประกาศปิดจราจรกลางคืนเพื่อย้ายสาธารณูปโภคที่ไทยรัฐรายงานมีวันที่ 3 กันยายน 2568 โดยเฉพาะ ประกาศเก่านี้ไม่บอกว่าวันนี้ปิดหรือเปิด—ควรตรวจประกาศจราจรล่าสุดแทน', type: 'dated_construction_disruption', sources: [support('rv-src-thairath-2025', '3 Sep 2025 night-closure report')], grain: 'one dated road segment disruption', cap: 'dated incident only', freshness: 'dated' }),
    claim({ id: 'rv-claim-facility-directions', th: 'Thai Travel Clinic ของมหาวิทยาลัยมหิดลมีที่อยู่บนถนนราชวิถีและคำบอกทางไปยังคลินิกของตนผ่านโรงพยาบาลหลายแห่ง คำบอกทางนี้ใช้กับปลายทางเดียว ไม่ได้บอกทางเดินสาธารณะตลอดถนนช่วงที่มีงานก่อสร้าง', type: 'facility_specific_directions_cap', risk: 'medium', sources: [support('rv-src-mahidol-clinic', 'facility address and directions')], grain: 'single facility route description', cap: 'facility-specific directions; no public route' }),
  ]
  specs.push(entitySpec({
    prefix: 'rv', locale: { id: 'a3984617-1191-4de0-b732-44cc41894887', rank: 89, slug: 'rajavithi', nameTh: 'ราชวิถี', nameEn: 'Rajavithi' },
    aliases: ['Rajavithi Road', 'ถนนราชวิถี', 'โรงพยาบาลราชวิถี'], semanticFeature: 'unresolved overlap among road, construction corridor, junction and medical-institution grains',
    confusions: ['Rajavithi Road, Rajavithi Hospital and the skywalk project are not the same entity.', 'Facility directions do not establish a public route through active works.'], sources, claims,
    entityEvidence: ['rv-src-bma-skywalk', 'rv-src-bma-monument', 'rv-src-hospital-privacy', 'rv-src-mahidol-clinic'],
    conflicts: [{ conflictId: 'rv-conflict-project-status', topic: 'earlier planned finish versus later work report', positions: [{ sourceIds: ['rv-src-nation-2025'], statement: 'A July 2025 report relayed an April 2026 planned finish.' }, { sourceIds: ['rv-src-bma-skywalk'], statement: 'The municipal tracker still records works in July 2026 and displays inconsistent percentages.' }], resolution: 'Do not publish a completion percentage, opening statement or route; retain both dates.', status: 'open_current_status' }],
    publicSeed: { label: 'ราชวิถีไม่ใช่ปลายทางเดียว—อาจหมายถึงถนน ช่วงก่อสร้าง หรือสถาบันการแพทย์', reason: 'ความต่างนี้สำคัญต่อทั้งจุดนัดหมาย ทางข้ามในวันเดินทาง และความเป็นส่วนตัวของผู้มารับบริการ', questions: ['ปลายทางคือถนนราชวิถีช่วงใด อนุสาวรีย์ชัยสมรภูมิ ตึกชัย หรือสถาบันการแพทย์แห่งใด?', 'ทางเชื่อม ทางข้าม และทางไร้ขั้นในช่วงที่จะใช้เปิดจริงในวันเดินทางหรือไม่?', 'จุดรอหรือจุดถ่ายภาพเว้นทางเข้าและความเป็นส่วนตัวของผู้ป่วยกับผู้รับบริการแล้วหรือยัง?', 'คำบอกทางของสถานพยาบาลตรงกับปลายทางและมีทางกลับที่ไม่ต้องผ่านเขตก่อสร้างหรือไม่?'], questionClaims: [['rv-claim-project', 'rv-claim-junction', 'rv-claim-hospital'], ['rv-claim-project', 'rv-claim-schedule-conflict', 'rv-claim-night-closure'], ['rv-claim-hospital'], ['rv-claim-facility-directions', 'rv-claim-project']], safeUse: 'หน้านี้ช่วยแยกถนน ช่วงโครงการ และสถาบัน แต่ยังไม่มีเส้นทางหรือเวลาที่ควรพึ่งพา', nextAction: 'ระบุปลายทางเต็ม เช็กสถานะทางข้ามล่าสุดก่อนออกเดินทาง และอย่ากีดขวางทางเข้าหรือถ่ายผู้รับบริการโดยไม่มีความยินยอม', specificLimitation: 'พื้นที่สาธารณสุขมีข้อมูลและบุคคลอ่อนไหว และรายงานโครงการล่าสุดยังไม่พอรับรองทางเดินต่อเนื่อง' },
    noticingTitles: ['กรุงเทพมหานครยังบันทึกงานเมื่อ 20 กรกฎาคม 2569', 'ราชวิถีเป็นหนึ่งในสี่แขนของทางแยก', 'พื้นที่โรงพยาบาลต้องเริ่มจากความเป็นส่วนตัว', 'เป้าจบเดิมไม่ใช่สถานะเปิดวันนี้', 'ประกาศปิดคืนหนึ่งมีวันที่เฉพาะ', 'คำบอกทางของคลินิกใช้กับปลายทางเดียว'],
    respect: ['ไม่บันทึกหรือเผยใบหน้า อาการ หรือข้อมูลของผู้ป่วยและผู้รับบริการ', 'ไม่ชวนเดินผ่านทางก่อสร้างจนกว่าจะตรวจทางข้าม ทางลาด และทางกลับจริง', 'แยกหน้าที่ของโรงพยาบาล คลินิก ถนน และโครงการ แทนการใช้ชื่อร่วมแล้วรวมทั้งหมดเป็นฉากเมือง'],
    unresolvedGaps: ['owner and intended grain of Rajavithi label', 'current skywalk construction status', 'continuous accessible crossing and return', 'health-service privacy and threshold', 'media exact-coordinate privacy and story-fit review'],
    attempts: [blocked({ query: 'Rajavithi current Google Maps route during skywalk works', channel: 'map_platform', platform: 'Google Maps', accessOutcome: 'blocked_dynamic_or_login', outcome: 'A current end-to-end route could not be inspected through the dynamic surface; no walking or accessibility instruction was retained.' }), blocked({ query: 'Rajavithi corridor MDPI exact article', channel: 'academic_archive', accessOutcome: 'network_or_tool_failure', outcome: 'The exact article page could not be canonically opened; search snippets did not become evidence.' })],
  }))
}

// La Salle — road, numbered sois, school, station and event-framed district remain separate.
{
  const sources = [
    source({ id: 'ls-src-bma-2022', url: 'https://webportal.bangkok.go.th/bangna/page/sub/18716/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99_Bangkok-PORTAL.pdf/6/info/296899/%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B8%B2%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%A5%E0%B8%B2%E0%B8%8B%E0%B8%B2%E0%B8%A5-%E0%B8%9E%E0%B8%A3%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99-quot%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%87%E0%B8%99%E0%B9%88%E0%B8%B2%E0%B8%AD%E0%B8%A2%E0%B8%B9%E0%B9%88quot', title: 'เขตบางนาตรวจพื้นที่ถนนลาซาล', publisher: 'สำนักงานเขตบางนา กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal inspection segment and actions', locator: '6 July 2022 inspection from La Salle Soi 25 to Soi 51 and maintenance notes', geographic: 'one road segment between numbered sois', temporal: 'dated 2022 inspection only', group: 'bma_bangna_lasalle', caps: ['dated_segment_activity'], supports: ['municipal road name and numbered-soi segment'], limitations: ['not current road condition, whole-area identity or safe route'], publishedDate: '2022-07-06' }),
    source({ id: 'ls-src-bma-2026', url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?DEP=50470000&PSTATUS3=1&r=site%2Findexprojreportlist3', title: 'รายการติดตามงานเขตบางนา', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal activity and contract-stage records', locator: '25 June 2026 La Salle Road activity and 25 April 2026 footpath project under contract', geographic: 'named La Salle Road municipal work records', temporal: 'April–June 2026 records reopened 2026-08-10', group: 'bma_bangna_lasalle', caps: ['dated_municipal_activity', 'project_stage_only'], supports: ['current municipal use of La Salle Road name'], limitations: ['does not certify whole-road surface, continuity or completion'] }),
    source({ id: 'ls-src-school', url: 'https://www.lasalleschool.ac.th/', title: 'โรงเรียนลาซาล', publisher: 'โรงเรียนลาซาล', channel: 'operator_or_owner', grade: 'A', authority: 'first-party school identity and address wording', locator: 'homepage/footer address: 752 La Salle Road, Bang Na Tai, Bang Na', geographic: 'one school institution and address', temporal: 'live homepage reopened 2026-08-10; operations not inferred', group: 'lasalle_school_owner', caps: ['institution_identity', 'address_wording'], supports: ['La Salle School and its La Salle Road address'], limitations: ['not school history, hours, visitor access or district boundary'] }),
    source({ id: 'ls-src-mrta', url: 'https://www.mrta.co.th/th/news-release/13552', title: 'เปิดทดลองเดินรถไฟฟ้ามหานคร สายสีเหลือง', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'dated rail-authority station naming and trial-service context', locator: '2 June 2023 release listing Si La Salle station among trial stations', geographic: 'Si La Salle station on the Yellow Line', temporal: 'dated 2023 trial; not current timetable or station-to-target route', group: 'mrta_yellow_line_13552', caps: ['station_name', 'dated_trial_context'], supports: ['Si La Salle as a separately named Yellow Line station'], limitations: ['not current service, entrance, lift, crossing or area definition'], publishedDate: '2023-06-02' }),
    source({ id: 'ls-src-guru-2024', url: 'https://gurugurubangna.com/laesoi-lasalle/', title: 'แลซอยลาซาล | ลาน ลอง เล่น', publisher: 'GuruGuru Bangna', channel: 'community_web', grade: 'B', authority: 'dated local event page and organiser framing', locator: '2024 event at La Salle Avenue using the phrase “ย่านลาซาล-บางนา” and describing one event programme', geographic: 'one venue/event framed as La Salle–Bang Na', temporal: '2024 event only', group: 'guruguru_bangna_laesoi', caps: ['dated_event_framing'], supports: ['one organiser use of a district-style label'], limitations: ['not recurring rhythm, resident consensus or official boundary'], publishedDate: '2024' }),
    source({ id: 'ls-src-wongnai', url: 'https://www.wongnai.com/businesses/429381Yu-salongold-hair-nail', title: 'SALONGOLD Hair & Nail', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'commercial address-language discovery only', locator: 'listing address and tags using La Salle/Bang Na and a numbered soi', geographic: 'one commercial listing', temporal: 'volatile listing reopened 2026-08-10; operation and reviews unverified', group: 'wongnai_429381', caps: ['address_discovery_only'], supports: ['commercial use of La Salle and numbered-soi language'], limitations: ['not quality, current operation, accepted district or route'] }),
  ]
  const claims = [
    claim({ id: 'ls-claim-stretch-2022', th: 'สำนักงานเขตบางนาเคยตรวจถนนลาซาลช่วงซอย 25 ถึงซอย 51 เมื่อ 6 กรกฎาคม 2565 วันที่นี้บอกเพียงว่าพูดถึงช่วงใด หากจะใช้ทางวันนี้ยังต้องเช็กสภาพตั้งแต่จุดลงรถถึงทางกลับ', type: 'dated_municipal_segment', sources: [support('ls-src-bma-2022', 'inspection segment and date')], grain: 'road segment between numbered sois', cap: '2022 segment only', freshness: 'dated' }),
    claim({ id: 'ls-claim-current-projects', th: 'กรุงเทพมหานครมีบันทึกกิจกรรมบนถนนลาซาลวันที่ 25 มิถุนายน 2569 และโครงการทางเท้าที่ยังอยู่ช่วงสัญญาเมื่อ 25 เมษายน 2569 จึงควรเช็กทางเท้า ทางข้าม และทางกลับของช่วงที่จะใช้ในวันจริง', type: 'dated_current_municipal_work', risk: 'high', sources: [support('ls-src-bma-2026', '25 Jun activity and 25 Apr contract-stage record')], grain: 'municipal road work records', cap: 'dated stage only; no completion or walkability', freshness: 'current' }),
    claim({ id: 'ls-claim-school', th: 'โรงเรียนลาซาลเป็นสถาบันหนึ่งที่ใช้ชื่อและที่อยู่บนถนนลาซาล พื้นที่โรงเรียนไม่ใช่ทางลัดหรือฉากถ่ายภาพ และชื่อโรงเรียนไม่ได้ทำให้พื้นที่รอบข้างเป็นย่านเดียวกันทั้งหมด', type: 'institution_identity', sources: [support('ls-src-school', 'homepage identity and address')], grain: 'single school institution', cap: 'identity and address only' }),
    claim({ id: 'ls-claim-station', th: 'รฟม. ใช้ชื่อ “สถานีศรีลาซาล” ในประกาศทดลองเดินรถสายสีเหลืองวันที่ 2 มิถุนายน 2566 ชื่อสถานีนี้ต่างจากถนนและโรงเรียน และข้อมูลทางออก ลิฟต์ หรือเวลาเดินรถควรเช็กจากผู้ให้บริการสำหรับวันที่จะไป', type: 'dated_station_identity', sources: [support('ls-src-mrta', 'trial station list')], grain: 'single rail station', cap: 'station name and 2023 trial only', freshness: 'dated' }),
    claim({ id: 'ls-claim-event-district', th: 'ผู้จัดงาน “แลซอยลาซาล” ปี 2567 เรียกบริบทของกิจกรรมที่ลาซาลอเวนิวว่า “ย่านลาซาล-บางนา” คำเรียกนี้เป็นภาพของงานครั้งนั้น ไม่ใช่สัญญาว่ามีกิจกรรมเดิมซ้ำหรือว่าทุกคนใช้ขอบเขตเดียวกัน', type: 'dated_event_framing', sources: [support('ls-src-guru-2024', 'event title, venue and organiser framing')], grain: 'one event and venue', cap: 'organiser framing only', freshness: 'dated' }),
    claim({ id: 'ls-claim-commercial', th: 'ที่อยู่ของธุรกิจหนึ่งบน Wongnai ใช้ทั้ง “ลาซาล” “บางนา” และเลขซอยร่วมกัน ภาษาที่อยู่แบบนี้ช่วยให้รู้ว่าต้องระบุซอยให้ชัด แต่ร้านหนึ่งร้านไม่อาจบอกคุณภาพหรือจังหวะชีวิตของทั้งพื้นที่', type: 'volatile_address_counter_signal', sources: [support('ls-src-wongnai', 'listing address and tags')], grain: 'single commercial listing', cap: 'address language only', freshness: 'current' }),
  ]
  specs.push(entitySpec({
    prefix: 'ls', locale: { id: '7fa1b232-c721-4e58-b599-2ca8dac81ca2', rank: 90, slug: 'la-salle', nameTh: 'ลาซาล', nameEn: 'La Salle' },
    aliases: ['Lasalle', 'La Salle Road', 'สถานีศรีลาซาล', 'ย่านลาซาล-บางนา'], semanticFeature: 'unresolved overlap among road, numbered sois, school, rail station and event-framed district',
    confusions: ['La Salle Road, La Salle School and Si La Salle station are distinct entities.', 'One event’s “La Salle–Bang Na” framing is not an official or collectively accepted boundary.'], sources, claims,
    entityEvidence: ['ls-src-bma-2022', 'ls-src-school', 'ls-src-mrta', 'ls-src-guru-2024'],
    conflicts: [{ conflictId: 'ls-conflict-grain', topic: 'road, institution, station or event-framed district', positions: [{ sourceIds: ['ls-src-bma-2022', 'ls-src-bma-2026'], statement: 'Municipal pages use La Salle for a road and specific road segments/projects.' }, { sourceIds: ['ls-src-school', 'ls-src-mrta', 'ls-src-guru-2024', 'ls-src-wongnai'], statement: 'Other sources use it for an institution, station, event-framed district and addresses.' }], resolution: 'Unresolved; preserve each grain and withhold a single-area narrative.', status: 'open' }],
    publicSeed: { label: 'ลาซาลไม่ใช่จุดเดียว—ชื่อนี้ใช้กับถนน ซอย โรงเรียน สถานี และกิจกรรมคนละแบบ', reason: 'การแยกชื่อให้ชัดช่วยไม่ให้ลงผิดสถานี เข้าพื้นที่โรงเรียน หรือคาดว่าทางเท้าต่อเนื่องตลอดถนน', questions: ['ปลายทางคือถนนช่วงใด โรงเรียนลาซาล สถานีศรีลาซาล หรือสถานที่ในซอยหมายเลขใด?', 'ที่อยู่ระบุ “ลาซาล” “บางนา” และเลขซอยครบพอสำหรับคนขับหรือจุดนัดหมายหรือยัง?', 'ทางเท้า ทางข้าม ทางไร้ขั้น และทางกลับของช่วงที่จะใช้เปิดจริงในวันเดินทางหรือไม่?', 'ถ้าไปตามกิจกรรม ผู้จัดประกาศวัน เวลา และสถานที่ปัจจุบันโดยตรงหรือยัง?'], questionClaims: [['ls-claim-stretch-2022', 'ls-claim-school', 'ls-claim-station'], ['ls-claim-commercial', 'ls-claim-event-district'], ['ls-claim-current-projects', 'ls-claim-stretch-2022'], ['ls-claim-event-district']], safeUse: 'หน้านี้ช่วยแยกถนน โรงเรียน สถานี และกิจกรรม แต่ยังไม่มีทางเดินต่อเนื่องที่ควรพึ่งพา', nextAction: 'ระบุปลายทางและเลขซอยให้ครบ เช็กทางข้ามกับทางกลับวันจริง และอย่าใช้พื้นที่โรงเรียนเป็นทางผ่านหรือจุดถ่ายภาพ', specificLimitation: 'ขอบเขตบนแผนที่เว้นพื้นที่ด้านในหนึ่งส่วน และข้อมูลโครงการทางเท้ายังไม่เท่ากับสภาพเดินจริงตลอดแนว' },
    noticingTitles: ['ซอย 25 ถึง 51 เป็นเพียงช่วงที่เคยตรวจ', 'สภาพทางเท้าต้องเช็กตามช่วงและวัน', 'โรงเรียนลาซาลเป็นพื้นที่ของสถาบัน', 'สถานีศรีลาซาลเป็นอีกปลายทางหนึ่ง', 'ภาพย่านของกิจกรรมมีผู้จัดและวันที่', 'เลขซอยทำให้ที่อยู่ลาซาลชัดขึ้น'],
    respect: ['ไม่ใช้เด็ก นักเรียน หรือพื้นที่โรงเรียนเป็นภาพประกอบโดยไม่มีสิทธิ์และความยินยอม', 'ไม่ทำกิจกรรมครั้งเดียวให้กลายเป็นจังหวะประจำของคนทั้งพื้นที่', 'ไม่ชวนเดินบนทางเท้าที่ยังไม่มีหลักฐานต่อเนื่อง และต้องคำนวณตำแหน่งโดยไม่กลบวงในของเส้น'],
    unresolvedGaps: ['owner and intended grain of La Salle label', 'current continuous footpath and crossings', 'local validation of La Salle–Bang Na naming', 'ring-aware containment for any future anchor', 'media exact-file school/privacy and story-fit review'],
    attempts: [blocked({ query: 'BrandBuffet La Salle Avenue exact event article', channel: 'reputable_editorial', accessOutcome: 'blocked_robots_or_rate_limit', outcome: 'The exact article returned 403 and was not used; snippets did not become evidence.' }), rejected({ query: 'OPEC La Salle school exact record', channel: 'official_web', url: 'https://opec.go.th/', disposition: 'rejected_wrong_entity', reason: 'The candidate URL resolved to an unrelated page and did not verify the school record.', outcome: 'The drifted page was rejected; only the school-owned homepage supports identity.' })],
  }))
}

// Ladkrabang 30 — parent soi, numbered branches and a cross-jurisdiction collision.
{
  const sources = [
    source({ id: 'lk30-src-bma-flood', url: 'https://dds.bangkok.go.th/flood_report_search_result.php?floodid=2030', title: 'รายงานสถานการณ์น้ำท่วมถนน 3 พฤศจิกายน 2568', publisher: 'สำนักการระบายน้ำ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal incident row and named road segment', locator: '3 November 2025 row: Lat Krabang Road around Soi Lat Krabang 30/1, Lat Krabang district', geographic: 'one dated segment around Soi 30/1', temporal: 'dated 2025 incident only', group: 'bma_dds_flood_2030', caps: ['dated_incident_location'], supports: ['official use of Soi 30/1 at a road segment'], limitations: ['not a recurring flood, current safety condition or area boundary'], publishedDate: '2025-11-03' }),
    source({ id: 'lk30-src-premier', url: 'https://www.premier-ac.co.th/contact/', title: 'ติดต่อ Premier Automation Center', publisher: 'Premier Automation Center', channel: 'operator_or_owner', grade: 'B', authority: 'owner-published office address wording', locator: 'address: 87 Soi Lat Krabang 30, Lat Krabang khwaeng and district, Bangkok', geographic: 'one company address at parent Soi 30', temporal: 'live contact page reopened 2026-08-10; operation not inferred', group: 'premier_automation_owner', caps: ['self_reported_address_only'], supports: ['parent Soi 30 address usage'], limitations: ['not public access, hours, neighbourhood identity or route; contact details omitted'] }),
    source({ id: 'lk30-src-toolsoutlet', url: 'https://www.toolsoutlet.co.th/contact-us/', title: 'ติดต่อบริษัท ทูลส์เอาท์เล็ท จำกัด', publisher: 'ToolsOutlet', channel: 'operator_or_owner', grade: 'B', authority: 'owner-published company address wording', locator: 'location block: 850/16 Soi Lat Krabang 30/5, Lat Krabang Road, Lat Krabang, Bangkok', geographic: 'one company address at branch Soi 30/5', temporal: 'live page reopened 2026-08-10; operation not inferred', group: 'toolsoutlet_owner', caps: ['self_reported_address_only'], supports: ['branch Soi 30/5 address usage'], limitations: ['not public access, hours or wider place identity; phone and email omitted'] }),
    source({ id: 'lk30-src-wongnai', url: 'https://www.wongnai.com/restaurants/3268582Qt-angthong-restaurant', title: 'Angthong Restaurant', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'volatile commercial address-language discovery only', locator: 'listing address using Lat Krabang Soi 30/1', geographic: 'one commercial listing address', temporal: 'volatile listing reopened 2026-08-10; operation unverified', group: 'wongnai_3268582', caps: ['address_discovery_only'], supports: ['commercial use of branch Soi 30/1'], limitations: ['not current operation, quality, hours, coordinate or route'] }),
    source({ id: 'lk30-src-yellowpages', url: 'https://www.yellowpages.co.th/profile/%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%A9%E0%B8%B1%E0%B8%97-%E0%B9%84%E0%B8%9F%E0%B9%80%E0%B8%9A%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B9%80%E0%B8%97%E0%B8%84-%E0%B8%88%E0%B8%B3%E0%B8%81%E0%B8%B1%E0%B8%94-ulLAcX38', title: 'บริษัท ไฟเบอร์เทค จำกัด', publisher: 'Thailand YellowPages', channel: 'review_platform', grade: 'C', authority: 'directory address-language counter-signal', locator: 'displayed address uses Soi Lat Krabang 30/1 with Racha Thewa, Bang Phli, Samut Prakan', geographic: 'a same-name address record in Samut Prakan context', temporal: 'volatile directory reopened 2026-08-10; entity and operation unverified', group: 'yellowpages_fibertech', caps: ['wrong_geography_address_counter_signal'], supports: ['cross-jurisdiction same-label collision'], limitations: ['not coordinate truth, current operation, Bangkok target or route'] }),
  ]
  const claims = [
    claim({ id: 'lk30-claim-flood-date', th: 'สำนักการระบายน้ำบันทึกเหตุวันที่ 3 พฤศจิกายน 2568 ที่ “ถนนลาดกระบัง ช่วง ซ.ลาดกระบัง 30/1” เหตุหนึ่งวันไม่บอกว่าน้ำท่วมซ้ำหรือสภาพวันนี้ หากฝนหนักควรเช็กประกาศปัจจุบันก่อนเดินทาง', type: 'dated_incident_segment', risk: 'high', sources: [support('lk30-src-bma-flood', 'dated Soi 30/1 row')], grain: 'one dated road segment', cap: 'single incident only', freshness: 'dated' }),
    claim({ id: 'lk30-claim-parent-soi', th: 'Premier Automation ใช้ที่อยู่ “ซอยลาดกระบัง 30” ในแขวงและเขตลาดกระบัง นี่เป็นที่อยู่ของสถานประกอบการหนึ่งแห่ง ไม่ใช่ชื่อชุมชนหรือคำอนุญาตให้เข้า', type: 'owner_address_parent_soi', sources: [support('lk30-src-premier', 'owner-published address')], grain: 'single company address', cap: 'address wording only' }),
    claim({ id: 'lk30-claim-branch-305', th: 'ToolsOutlet ใช้ที่อยู่ “ซอยลาดกระบัง 30/5” บนถนนลาดกระบัง เครื่องหมาย /5 หมายถึงแขนย่อยที่ต่างจากซอย 30 และข้อมูลติดต่อของพนักงานไม่จำเป็นต่อการหาปลายทาง', type: 'owner_address_branch_soi', sources: [support('lk30-src-toolsoutlet', 'location block')], grain: 'single company address at branch 30/5', cap: 'address wording only; omit contacts' }),
    claim({ id: 'lk30-claim-branch-301', th: 'ที่อยู่ของร้านหนึ่งบน Wongnai ใช้ “ลาดกระบัง ซอย 30/1” จึงควรอ่านเลข /1 เป็นแขนย่อย ไม่ใช้รีวิวหรือสถานะของร้านเดียวตัดสินคุณภาพและจังหวะของทั้งซอย', type: 'volatile_branch_address', sources: [support('lk30-src-wongnai', 'listing address')], grain: 'single commercial listing', cap: 'address discovery only', freshness: 'current' }),
    claim({ id: 'lk30-claim-samutprakan-collision', th: 'Thailand YellowPages ยังแสดง “ซอยลาดกระบัง 30/1” คู่กับราชาเทวะ บางพลี สมุทรปราการ ถ้าที่อยู่มีเพียงเลขซอยเดียวกัน ควรเช็กแขวง เขต และจังหวัดให้ครบก่อนออกเดินทาง', type: 'cross_jurisdiction_name_collision', risk: 'medium', sources: [support('lk30-src-yellowpages', 'displayed address')], grain: 'directory address in different jurisdiction', cap: 'name-collision warning only' }),
    claim({ id: 'lk30-claim-unresolved', th: 'ซอย 30, 30/1 และ 30/5 เป็นเลขที่อยู่คนละระดับ และชื่อ 30/1 ยังปรากฏในสมุทรปราการด้วย “ลาดกระบัง 30” อย่างเดียวจึงยังไม่พอ—ขอเลขแขน แขวง เขต และจังหวัดเต็มก่อนเดินทาง', type: 'entity_resolution_synthesis', risk: 'high', sources: [support('lk30-src-premier', 'parent Soi 30'), support('lk30-src-toolsoutlet', 'branch 30/5'), support('lk30-src-bma-flood', 'branch 30/1'), support('lk30-src-yellowpages', 'cross-jurisdiction collision')], grain: 'cross-source address synthesis', cap: 'resolution conclusion only' }),
  ]
  specs.push(entitySpec({
    prefix: 'lk30', locale: { id: 'b93314b0-fd62-42bd-8dd8-7dad5d19ad7e', rank: 91, slug: 'ladkrabang-30', nameTh: 'ลาดกระบัง 30', nameEn: 'Ladkrabang 30' },
    aliases: ['Lat Krabang 30', 'ซอยลาดกระบัง 30', 'ลาดกระบัง 30/1', 'ลาดกระบัง 30/5'], semanticFeature: 'unresolved parent-soi and branch-soi label with a cross-jurisdiction same-name collision',
    confusions: ['Soi 30, 30/1 and 30/5 are distinct address grains.', 'A directory result places the same 30/1 wording in Racha Thewa, Samut Prakan; it must not be merged with the Bangkok target.'], sources, claims,
    entityEvidence: ['lk30-src-bma-flood', 'lk30-src-premier', 'lk30-src-toolsoutlet', 'lk30-src-yellowpages'],
    conflicts: [{ conflictId: 'lk30-conflict-jurisdiction', topic: 'Bangkok branches versus same-name Samut Prakan result', positions: [{ sourceIds: ['lk30-src-bma-flood', 'lk30-src-premier', 'lk30-src-toolsoutlet', 'lk30-src-wongnai'], statement: 'Opened sources use Soi 30, 30/1 and 30/5 in Lat Krabang, Bangkok address contexts.' }, { sourceIds: ['lk30-src-yellowpages'], statement: 'One directory record uses Soi 30/1 in Racha Thewa, Bang Phli, Samut Prakan.' }], resolution: 'Treat as unresolved cross-jurisdiction collision; no coordinate or entity is promoted.', status: 'open' }],
    publicSeed: { label: 'ลาดกระบัง 30 ยังไม่ใช่ที่อยู่ครบ—ซอย 30, 30/1 และ 30/5 เป็นคนละระดับ', reason: 'เลขแขนซอยเปลี่ยนปลายทาง และชื่อ 30/1 ยังปรากฏกับที่อยู่ในสมุทรปราการด้วย', questions: ['ปลายทางอยู่ซอย 30 โดยตรง หรือแขน 30/1, 30/5 หรือเลขอื่น?', 'ที่อยู่มีแขวงลาดกระบัง เขตลาดกระบัง กรุงเทพมหานครครบหรือยัง?', 'ถ้าพบ 30/1 ที่ราชาเทวะ บางพลี นั่นเป็นปลายทางสมุทรปราการที่ต่างออกไปใช่หรือไม่?', 'จุดลงรถ ทางสาธารณะ และทางกลับของแขนซอยที่ถูกต้องได้รับการยืนยันจากปลายทางหรือยัง?'], questionClaims: [['lk30-claim-parent-soi', 'lk30-claim-branch-305', 'lk30-claim-branch-301', 'lk30-claim-unresolved'], ['lk30-claim-parent-soi', 'lk30-claim-unresolved'], ['lk30-claim-samutprakan-collision'], ['lk30-claim-flood-date', 'lk30-claim-unresolved']], safeUse: 'หน้านี้ช่วยแยกซอยแม่ แขนซอย และจังหวัด แต่ยังไม่มีจุดแวะหรือทางเดินที่รับรองได้', nextAction: 'ขอเลขแขน แขวง เขต และจังหวัดให้ครบจากปลายทางก่อนออกเดินทาง—เลขซอยอย่างเดียวอาจพาไปคนละแขนหรือคนละจังหวัด', specificLimitation: 'เหตุการณ์น้ำท่วมหนึ่งวันไม่ยืนยันรูปแบบซ้ำ และหน้าที่อยู่ของกิจการไม่ยืนยันทางสาธารณะหรือพิกัดของเรื่อง' },
    noticingTitles: ['เหตุการณ์ 3 พฤศจิกายน 2568 อยู่ที่แขน 30/1', 'ซอย 30 เป็นที่อยู่ของสถานประกอบการหนึ่ง', 'เครื่องหมาย /5 เปลี่ยนแขนซอย', 'ร้านหนึ่งที่ 30/1 ไม่ใช่ภาพของทั้งซอย', '30/1 ยังปรากฏในสมุทรปราการ', 'ขอที่อยู่เต็มก่อนออกเดินทาง'],
    respect: ['ไม่เผยโทรศัพท์ อีเมล หรือข้อมูลติดต่อของสถานประกอบการเมื่อไม่จำเป็นต่อเรื่อง', 'ไม่แปลงเหตุการณ์น้ำท่วมครั้งเดียวเป็นตราบาปด้านความปลอดภัยของคนในซอย', 'ไม่ส่งผู้อ่านไปยังพิกัดจากไดเรกทอรีหรือหน้าร้านจนกว่าจะตรวจเขตจังหวัดและทางสาธารณะตรงกัน'],
    unresolvedGaps: ['owner and intended branch of the label', 'official branch geometry and jurisdiction', 'current public path and drainage condition', 'local naming validation', 'media exact-coordinate and entity-fit review'],
    attempts: [blocked({ query: 'Traveloka Lat Krabang 30 exact place page', channel: 'review_platform', platform: 'Traveloka', accessOutcome: 'network_or_tool_failure', outcome: 'The exact page did not open canonically; snippets were excluded.' }), blocked({ query: 'JSR Lat Krabang 30/5 exact owner page', channel: 'operator_or_owner', accessOutcome: 'no_results', outcome: 'The optional owner candidate did not add a distinct canonically verified claim beyond the opened owner pages.' })],
  }))
}

// Lam Pak Chi-North — “North” is absent from opened public names; village/facility grains remain plural.
{
  const sources = [
    source({ id: 'lpn-src-bma-health', url: 'https://webportal.bangkok.go.th/public/healthcenter44/page/sub/13600', title: 'ศูนย์ฯ สาขาลำพะอง', publisher: 'ศูนย์บริการสาธารณสุข 44 กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal branch identity, address and stated service-area grain', locator: 'lines naming Lam Pha Ong branch at Moo 7 and responsibility for Lam Pak Chi Moo 7; Health Center 44 address at Moo 9', geographic: 'specific public-health facilities at Moo 7 and Moo 9', temporal: 'live page reopened 2026-08-10; population and travel claims excluded', group: 'bma_lam_pak_chi_services', caps: ['facility_identity', 'village_number_grain'], supports: ['Moo 7 branch/service area and Moo 9 main centre address'], limitations: ['not current population, route, whole-khwaeng identity or a “north” boundary'] }),
    source({ id: 'lpn-src-bma-school', url: 'https://saronline.bangkok.go.th/web/portal.htm?id=830&mode=searchschoolDetail', title: 'โรงเรียนลำผักชี', publisher: 'สำนักการศึกษา กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal school identity and address', locator: 'school detail: 52/4 Moo 10, Suwinthawong Road, Lam Pak Chi, Nong Chok', geographic: 'one public school at Moo 10', temporal: 'live record reopened 2026-08-10; personnel/contact data omitted', group: 'bma_lam_pak_chi_services', caps: ['school_identity', 'village_number_grain'], supports: ['Lam Pak Chi School and its Moo 10 address'], limitations: ['not student experience, current route, school access or a “north” boundary'] }),
    source({ id: 'lpn-src-mosque', url: 'https://masjid.islamicbangkok.or.th/masjid/id/15318', title: 'มัสยิดดารุ้นนาซีฮะห์ (ลำแขก)', publisher: 'สำนักงานคณะกรรมการอิสลามประจำกรุงเทพมหานคร', channel: 'operator_or_owner', grade: 'A', authority: 'registered mosque identity, registration date and public address', locator: 'registration 97 dated 4 March 1959; address 97 Moo 8, Suwinthawong Road, Lam Pak Chi', geographic: 'one living mosque at Moo 8', temporal: 'registration/history page reopened 2026-08-10; current personnel and household counts omitted', group: 'islamic_bangkok_masjid_15318', caps: ['registered_mosque_identity', 'public_address', 'registration_date'], supports: ['Darun Nasihah Mosque (Lam Khaek) and its Moo 8 address'], limitations: ['not worship access, present schedule, private household data, land-title detail or whole-area identity'] }),
    source({ id: 'lpn-src-tci-study', url: 'https://so03.tci-thaijo.org/index.php/journal-peace/article/view/264570', title: 'การพัฒนากระบวนการสร้างความสุขในครอบครัวตามหลักพุทธสันติ', publisher: 'วารสารสันติศึกษาปริทรรศน์ มจร', channel: 'academic_archive', grade: 'B', authority: 'published study scope, date and sampling method', locator: 'abstract: Lam Pak Chi khwaeng, Nong Chok; purposively selected 15 families; published 31 Oct 2023', geographic: 'study framed at whole-khwaeng level with 15 selected families', temporal: 'published 2023-10-31; findings are sample-bound', group: 'tci_mcu_264570', caps: ['study_scope', 'sampling_method_only'], supports: ['a khwaeng-level study with a purposive sample of 15 families'], limitations: ['cannot generalise family conditions to all residents or create a “north” identity'], publishedDate: '2023-10-31' }),
    source({ id: 'lpn-src-rdpb', url: 'https://projects.rdpb.go.th/studyCenter/4651693320962048', title: 'สกร.แขวงลำผักชี', publisher: 'สำนักงาน กปร.', channel: 'official_web', grade: 'A', authority: 'public learning-centre record, name and address', locator: 'record names สกร.แขวงลำผักชี, established 2558, address 51 Moo 6, Lam Pak Chi, Nong Chok', geographic: 'one learning-centre record at Moo 6', temporal: 'live record reopened 2026-08-10; programme outcomes not inferred', group: 'rdpb_studycenter_4651693320962048', caps: ['facility_record', 'village_number_grain'], supports: ['Lam Pak Chi learning centre and its Moo 6 address'], limitations: ['not current opening, programme quality, personnel contact or “north” boundary'] }),
    source({ id: 'lpn-src-fm91', url: 'https://www.fm91bkk.com/newsarticle/50072', title: 'รายงานเหตุบนสะพานข้ามคลองลำผักชี ถนนสุวินทวงศ์', publisher: 'สวพ.FM91', channel: 'news', grade: 'C', authority: 'dated traffic report and named geographic feature only', locator: '14 May 2025 report naming Suwinthawong Road bridge over Khlong Lam Pak Chi in Nong Chok; personal incident details deliberately excluded', geographic: 'one bridge over Khlong Lam Pak Chi on Suwinthawong Road', temporal: 'incident on 13 May 2025; no recurring-safety inference', group: 'fm91_50072', caps: ['named_bridge_and_canal_only'], supports: ['Lam Pak Chi as a canal/bridge feature name'], limitations: ['not a recurring danger, route, victim story or “north” area'], publishedDate: '2025-05-14' }),
  ]
  const claims = [
    claim({ id: 'lpn-claim-health-locations', th: 'ศูนย์บริการสาธารณสุข 44 แยกสาขาลำพะองที่หมู่ 7 ซึ่งรับผิดชอบลำผักชีหมู่ 7 ออกจากศูนย์หลักที่มีที่อยู่หมู่ 9 หากไปใช้บริการควรระบุชื่อสาขาและเลขหมู่ ไม่ใช้คำว่า “ลำผักชี-เหนือ” อย่างเดียว', type: 'public_service_village_grains', sources: [support('lpn-src-bma-health', 'Moo 7 branch/responsibility and Moo 9 centre address')], grain: 'two public-health facility/village records', cap: 'facility and village-number grains only' }),
    claim({ id: 'lpn-claim-school-m10', th: 'โรงเรียนลำผักชีอยู่ที่หมู่ 10 ถนนสุวินทวงศ์ เป็นสถาบันหนึ่งในแขวง ไม่ใช่ทางผ่านหรือจุดแทนพื้นที่ทั้งหมด และการเข้าเขตโรงเรียนต้องยึดเงื่อนไขของโรงเรียน', type: 'school_village_grain', sources: [support('lpn-src-bma-school', 'school identity and Moo 10 address')], grain: 'single public school at Moo 10', cap: 'school/address identity only' }),
    claim({ id: 'lpn-claim-mosque-m8', th: 'มัสยิดดารุ้นนาซีฮะห์ (ลำแขก) อยู่ที่หมู่ 8 ถนนสุวินทวงศ์ และจดทะเบียนเมื่อ 4 มีนาคม 2502 ที่นี่เป็นศาสนสถานที่มีชีวิต—ควรถามเรื่องเวลา การแต่งกาย และการถ่ายภาพกับผู้ดูแล ไม่ใช้ข้อมูลส่วนบุคคลเป็นทางเข้าถึง', type: 'living_mosque_identity', risk: 'high', sources: [support('lpn-src-mosque', 'registration and address block')], grain: 'single registered mosque at Moo 8', cap: 'identity, public address and registration date only' }),
    claim({ id: 'lpn-claim-study-scope', th: 'งานวิจัยปี 2566 ที่ใช้คำว่า “ชุมชนแขวงลำผักชี” ศึกษาครอบครัวแบบเจาะจง 15 ครอบครัว เรื่องราวของกลุ่มตัวอย่างนี้จึงไม่ควรถูกใช้แทนครอบครัวทุกศาสนา ทุกหมู่ หรือคนทั้งแขวง', type: 'sample_bound_academic_scope', risk: 'medium', sources: [support('lpn-src-tci-study', 'abstract scope and purposive sample')], grain: 'whole-khwaeng study with 15 selected families', cap: 'method and scope only; no population generalisation', freshness: 'dated' }),
    claim({ id: 'lpn-claim-learning-m6', th: 'ระเบียนของสำนักงาน กปร. ระบุ “สกร.แขวงลำผักชี” ที่หมู่ 6 และปีจัดตั้ง 2558 ที่อยู่นี้ช่วยแยกอีกปลายทางหนึ่ง แต่เวลาเปิดและกิจกรรมปัจจุบันยังต้องถามหน่วยงานโดยตรง', type: 'learning_centre_village_grain', sources: [support('lpn-src-rdpb', 'name, establishment year and Moo 6 address')], grain: 'single learning-centre record at Moo 6', cap: 'facility record only' }),
    claim({ id: 'lpn-claim-canal-feature', th: 'FM91 ใช้ชื่อ “สะพานข้ามคลองลำผักชี” บนถนนสุวินทวงศ์ในรายงานวันที่ 14 พฤษภาคม 2568 ลำผักชีจึงเป็นทั้งชื่อแขวงและชื่อคลอง ส่วนสภาพการข้ามหรือความปลอดภัยวันนี้ต้องเช็กใหม่ ไม่ควรเหมารวมจากเหตุครั้งเดียว', type: 'dated_canal_bridge_name', risk: 'medium', sources: [support('lpn-src-fm91', 'headline and location line; personal details excluded')], grain: 'one named canal crossing', cap: 'feature name only; no incident pattern', freshness: 'dated' }),
    claim({ id: 'lpn-claim-unresolved-north', th: 'ชื่อที่ใช้จริงในที่อยู่เหล่านี้คือแขวงลำผักชี คลองลำผักชี และหมู่ 6–10 ส่วน “ลำผักชี-เหนือ” ยังไม่ใช่ชื่อร่วมที่ควรใช้พาคนเดินทาง ให้ระบุสถาบัน เลขหมู่ และถนนแทน', type: 'unresolved_north_label_synthesis', risk: 'high', sources: [support('lpn-src-bma-health', 'Moo 7 and 9 grains'), support('lpn-src-bma-school', 'Moo 10 grain'), support('lpn-src-mosque', 'Moo 8 institution'), support('lpn-src-rdpb', 'Moo 6 institution'), support('lpn-src-tci-study', 'whole-khwaeng wording')], grain: 'cross-source synthesis over multiple villages and institutions', cap: 'resolution conclusion; no official-name or community-consensus claim' }),
  ]
  specs.push(entitySpec({
    prefix: 'lpn', locale: { id: '12570fc1-b6db-4fb1-b2b1-fa14fb6cf204', rank: 93, slug: 'lam-pak-chi-north', nameTh: 'ลำผักชี-เหนือ', nameEn: 'Lam Pak Chi-North' },
    aliases: ['Lam Pak Chi North', 'ลำผักชีเหนือ', 'แขวงลำผักชี'], semanticFeature: 'unresolved north label over two disconnected reference components and plural village/institution grains',
    confusions: ['Opened public sources use Lam Pak Chi for a khwaeng, canal and institutions across Moo 6–10, not an official “North” area.', 'Two geometry components are a reference-search shape, not proof of a shared public entity.'], sources, claims,
    entityEvidence: ['lpn-src-bma-health', 'lpn-src-bma-school', 'lpn-src-mosque', 'lpn-src-rdpb', 'lpn-src-tci-study'],
    conflicts: [{ conflictId: 'lpn-conflict-north-name', topic: 'dataset north label versus opened public names', positions: [{ sourceIds: ['lpn-src-bma-health', 'lpn-src-bma-school', 'lpn-src-mosque', 'lpn-src-rdpb', 'lpn-src-tci-study', 'lpn-src-fm91'], statement: 'Opened pages use Lam Pak Chi at khwaeng, canal, village-number and institution grains.' }, { sourceIds: [], statement: 'No opened source in this research set names a public or official entity “Lam Pak Chi-North”.' }], resolution: 'Unresolved; retain the supplied label only as a question and do not promote it as an official or community name.', status: 'open' }],
    publicSeed: { label: 'อย่าใช้ “ลำผักชี-เหนือ” เป็นที่อยู่—ปลายทางจริงกระจายอยู่ตามหมู่ 6–10 และสถาบันคนละแห่ง', reason: 'เลขหมู่ ชื่อสถาบัน ถนนสุวินทวงศ์ และชื่อคลองเปลี่ยนปลายทางอย่างมีนัยสำคัญ ขณะที่ข้อมูลที่เปิดอ่านไม่ได้บอกทางเชื่อมสำหรับผู้มาเยือนระหว่างพื้นที่สองส่วน', questions: ['ปลายทางอยู่หมู่ 6, 7, 8, 9 หรือ 10 และมีชื่อสถาบันอะไร?', 'ถ้าต้องไปมากกว่าหนึ่งจุด มีพาหนะ ทางข้าม และทางกลับสำหรับระยะห่างระหว่างจุดแล้วหรือยัง?', 'ถ้าไปโรงเรียน ศูนย์สุขภาพ หรือมัสยิด ได้เช็กสิทธิ์เข้า ความเป็นส่วนตัว และเงื่อนไขการถ่ายภาพกับผู้ดูแลหรือยัง?', 'ที่อยู่ใช้คำว่าแขวงลำผักชี คลองลำผักชี หรือชื่อหมู่บ้านใด เพื่อไม่ให้คนละสถานที่ถูกเหมารวม?'], questionClaims: [['lpn-claim-unresolved-north', 'lpn-claim-health-locations', 'lpn-claim-school-m10'], ['lpn-claim-unresolved-north', 'lpn-claim-canal-feature'], ['lpn-claim-mosque-m8', 'lpn-claim-health-locations', 'lpn-claim-school-m10'], ['lpn-claim-canal-feature', 'lpn-claim-unresolved-north']], safeUse: 'หน้านี้ช่วยแยกเลขหมู่ คลอง และสถาบัน แต่ยังไม่มีเส้นทางต่อเนื่องสำหรับพื้นที่สองส่วน', nextAction: 'ใช้ชื่อสถาบัน เลขหมู่ ถนน และแขวงให้ครบทุกครั้ง และเช็กเงื่อนไขกับผู้ดูแลปลายทาง—อย่าตามคำว่า “เหนือ” เพียงคำเดียว', specificLimitation: 'พื้นที่บนแผนที่มีสองส่วนที่ไม่ต่อกัน และงานวิจัย 15 ครอบครัวไม่อาจใช้แทนคนทั้งแขวงหรือทุกศาสนา' },
    noticingTitles: ['หมู่ 7 กับหมู่ 9 เป็นหน่วยบริการคนละแห่ง', 'โรงเรียนลำผักชีอยู่ที่หมู่ 10', 'มัสยิดหมู่ 8 เป็นศาสนสถานที่มีชีวิต', 'สิบห้าครอบครัวไม่ใช่คนทั้งแขวง', 'ศูนย์เรียนรู้หมู่ 6 เป็นอีกปลายทาง', 'ลำผักชียังเป็นชื่อคลองและจุดข้าม', 'ใช้ชื่อสถาบันกับเลขหมู่แทนคำว่าเหนือ'],
    respect: ['ไม่เผยชื่อบุคลากร เบอร์ติดต่อ ข้อมูลครัวเรือน หรือข้อมูลสัปปุรุษที่ไม่จำเป็นต่อเรื่อง', 'ไม่ใช้ผลจาก 15 ครอบครัวแทนคนทั้งแขวงหรือยกศาสนาใดเป็นภาพรวมของชุมชน', 'ให้มัสยิด โรงเรียน ศูนย์สุขภาพ และศูนย์เรียนรู้กำหนดสิทธิ์เข้า การถ่ายภาพ และระยะของผู้มาเยือนเอง'],
    unresolvedGaps: ['provenance and owner of the north label', 'validation across two disconnected components', 'plural community and institution naming', 'current access and inter-component route', 'media exact-coordinate privacy dignity and story-fit review'],
    attempts: [blocked({ query: 'Land Development Department Lam Pak Chi land-use PDF exact open', channel: 'official_web', accessOutcome: 'network_or_tool_failure', outcome: 'The exact PDF returned an internal error; search snippets were not used as evidence.' }), blocked({ query: 'Cultural Map Thailand Wat U-Taphao Lam Pak Chi exact page', channel: 'community_web', accessOutcome: 'network_or_tool_failure', outcome: 'The exact cultural-map page returned an internal error and was not selected.' }), rejected({ query: 'Lam Pak Chi family study general neighbourhood character', channel: 'academic_archive', url: 'https://so03.tci-thaijo.org/index.php/journal-peace/article/view/264570', disposition: 'rejected_unverifiable_claim', reason: 'The study used a purposive sample of 15 families; its family findings cannot characterise the whole khwaeng or the supplied north label.', outcome: 'Only method, sample and study grain were retained; substantive family generalisations were rejected.' })],
  }))
}

export const c15LocaleIds = Object.freeze(specs.map((row) => row.locale.id))
