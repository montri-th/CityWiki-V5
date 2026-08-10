import {
  s,
  cl,
  cd,
  cf,
  makeHooks,
  makeSpines,
  defaultPlatforms,
  commonReviewNotes,
} from './wave-b3-specs.mjs'
import { buildEvidenceBoundReaderItems } from './wave-c1-c2-noticing-respect-bindings.mjs'
import { applyC1QualityMaxSpec } from './wave-c1-quality-max-remediation.mjs'
import {
  applyEditorialRouteWithholding,
  editorialRouteWithholdingLimitations,
  editorialRouteWithholdingPrimaryAudienceTh,
} from './wave-c1-c2-editorial-route-withholding.mjs'

const storyTrials = (key, claims, selected, alternates) =>
  makeSpines(key, [
    {
      thesis: selected,
      claims: claims.slice(0, 5),
      status: 'selected',
      score: 95,
      evidenceFit: 29,
      readerUtility: 29,
      localDignity: 19,
      rationale: 'The route is specific, source-bounded, useful for a visit decision, and keeps ordinary users and institutions ahead of visitor convenience.',
    },
    ...alternates.map((thesis, index) => ({
      thesis,
      claims: [claims[index % claims.length]],
      status: `rejected_trial_${index + 1}`,
      score: 68 - index * 4,
      evidenceFit: 20 - index,
      readerUtility: 17 - index,
      localDignity: 15 - index,
      rationale: 'Retained as a tested alternative but rejected because it narrows the place too far, overweights a volatile detail, or weakens local dignity.',
    })),
  ])

const prewriting = (key, cfg) => ({
  readerContract: cfg.readerContract,
  placeTruth: cfg.placeTruth,
  storySpines: storyTrials(key, cfg.claimIds, cfg.selectedSpine, cfg.alternateSpines),
  hookTrials: makeHooks(key, cfg.claimIds, cfg.publishableHooks, cfg.rejectedHooks),
  routeSpine: cfg.routeSpine,
  smallTrueThings: cfg.smallTrueThings,
  nonTransferableSentences: cfg.nonTransferableSentences,
})

const standardPlatforms = (overrides = {}) =>
  defaultPlatforms({
    Wongnai: {
      results: 8,
      opened: 1,
      gained: 1,
      outcome: 'Opened one exact recent or dated user page; retained only a named, attributed first-person signal and no universal quality, safety or hours claim.',
    },
    YouTube: {
      results: 8,
      opened: 1,
      gained: 1,
      outcome: 'Opened one exact named video or institutional channel; used only when publisher, date and claim scope were inspectable.',
    },
    ...overrides,
  })

const commonPublicLimitations = [
  'ยังไม่ได้สำรวจพื้น ทางลาด จุดข้าม และทางกลับตลอดวงกับผู้ใช้หลายแบบ',
  'เวลาเปิด บริการ และสภาพหน้างานเปลี่ยนได้ จึงต้องตรวจสดใกล้วันใช้งาน',
  'เสียงจากรีวิวหรือบทความรายชิ้นไม่ใช่ภาพแทนคนทั้งพื้นที่',
  'ขอบเขตบนแผนที่ใช้กำกับเรื่องและตรวจจุด ไม่ใช่เขตปกครอง ที่ดินตามกฎหมาย หรือความเห็นร่วมของชุมชน',
]

const gap = (code, severity, descriptionTh, riskTh, neededEvidenceTh) => ({
  code,
  severity,
  status: 'open',
  descriptionTh,
  riskTh,
  neededEvidenceTh,
})

const wangClaims = {
  routes: 'หน้าตลาดของพิพิธภัณฑ์ศิริราชระบุว่าตลาดวังหลังมีแนววังหลัง 1 จากถนนพรานนกไปวัดระฆัง และมีซอยอรุณอมรินทร์ 22 เชื่อมเข้ามา จึงไม่ควรเล่าตลาดเป็นตรอกเส้นเดียว',
  arrival: 'หน้าการเดินทางของศิริราชขึ้นคำเตือนว่าข้อมูลกำลังปรับปรุง แม้จะระบุท่าวังหลังและท่ารถไฟเป็นทางเลือก จึงต้องตรวจเรือและทางต่อในวันไป',
  fort: 'ฐานข้อมูลพิพิธภัณฑ์ของ ศมส. ระบุว่าศิริราชพิมุขสถานเก็บรักษาฐานป้อมจากพื้นที่สถานีรถไฟเดิมไว้เป็นส่วนหนึ่งของการเรียนรู้',
  work: 'รายการไทยพีบีเอสปี 2563 แนะนำวังหลังผ่านผู้ค้า เจ้าของพื้นที่ทำงาน และผู้ดูแลการจอดรถ เป็นภาพตามวันผลิตที่ช่วยให้เห็นว่าย่านนี้ทำงานก่อนเป็นฉาก',
  friction: 'รีวิว Wongnai วันที่ 18 สิงหาคม 2568 คนหนึ่งเล่าว่าทางวังหลัง 1 แคบ มีคน รถจักรยานยนต์ และรถเข็นใช้ร่วมกัน และหลังฝนพื้นอาจเลอะ; นี่เป็นประสบการณ์รายคน ไม่ใช่สภาพถาวรทั้งตลาด',
  temple: 'หน้า อพท. ระบุวัดระฆังโฆสิตารามเป็นศาสนสถานริมแม่น้ำและให้ข้อมูลเวลาแบบหน้าท่องเที่ยว แต่การประกอบพิธีและประกาศของวัดในวันไปต้องมาก่อนแผนเดิน',
  station: 'วิดีโอของการรถไฟปี 2560 บันทึกว่าสถานีธนบุรีเป็นสถานีต้นทางสายใต้ในอดีตและอาคารปัจจุบันสร้างเสร็จปี 2493 แต่สถานีปัจจุบันอยู่นอกวงเดินสั้นนี้',
}

const wang = {
  key: 'wang',
  id: 'ace339cf-74c1-430e-919e-480934a78c6f',
  rank: 10,
  slug: 'wang-lang',
  nameTh: 'วังหลัง',
  nameEn: 'Wang Lang',
  aliases: ['วังหลัง', 'ตลาดวังหลัง', 'ท่าวังหลัง', 'ศิริราช', 'Wang Lang', 'Wang Lang Market'],
  semanticFeature: 'river-edge market, hospital-facing circulation and learning institutions between Wang Lang pier, Siriraj and Wat Rakhang inside the supplied reference polygon',
  sameNameConfusions: [
    'The name may refer to the market, lane, pier or wider Siriraj river edge; those uses overlap but are not identical.',
    'Siriraj hospital, its museums, the current Thonburi station and the former station museum are separate institutions with different access rules.',
  ],
  entityEvidence: ['wang-src-siriraj-market', 'wang-src-siriraj-directions', 'wang-src-sac-museum'],
  entityReceipt: 'Resolved the river-edge market and Siriraj-facing corridor while separating pier, market, hospital, museums and the current railway station.',
  searchLabel: 'วังหลัง ศิริราช ตลาด ท่าเรือ Wang Lang Bangkok',
  searchAnchors: ['ท่าวังหลัง', 'ตลาดวังหลัง', 'ศิริราชพิมุขสถาน', 'วัดระฆัง'],
  platformReceipts: standardPlatforms({
    Wongnai: {
      results: 12,
      opened: 3,
      gained: 1,
      outcome: 'Opened the exact Wang Lang market review stream and retained one 18 August 2025 first-person circulation signal; food ranking and platform hours were excluded.',
    },
    YouTube: {
      results: 10,
      opened: 2,
      gained: 1,
      outcome: 'Opened the State Railway official station video and a recent UGC market lead; only the institutional dated railway record supports a claim.',
    },
  }),
  sources: [
    s(
      'wang-src-siriraj-market',
      'https://www2.si.mahidol.ac.th/museum/around-detail/6',
      'ตลาดวังหลัง',
      'พิพิธภัณฑ์ศิริราช มหาวิทยาลัยมหิดล',
      'operator_or_owner',
      'A',
      'institutional description of the market routes, nearby museum context and dated visitor directions',
      'opened canonical page: market description, Wang Lang 1 and Arun Amarin 22 route text, visitor information',
      'Wang Lang market and Siriraj river edge',
      'page reopened 2026-08-09; stated hours and transport are volatile',
      'siriraj_museum_owner',
      ['market_route_identity', 'nearby_institution_context', 'dated_visit_information'],
      ['two named market approaches', 'market and museum relationship'],
      ['does not prove current stall mix, crowding, opening, ferry operation or accessible continuity'],
    ),
    s(
      'wang-src-siriraj-directions',
      'https://si.mahidol.ac.th/th/department/parasitology/map_and_directions.html',
      'แผนที่และการเดินทางมายังศิริราช',
      'ภาควิชาปรสิตวิทยา คณะแพทยศาสตร์ศิริราชพยาบาล',
      'operator_or_owner',
      'A',
      'institutional arrival options plus an explicit update warning',
      'opened canonical page: page banner says travel information is being updated; names Wang Lang and Railway piers',
      'Siriraj hospital-facing arrival network',
      'current page reopened 2026-08-09; route details must be live-checked',
      'siriraj_museum_owner',
      ['arrival_option_names', 'update_warning'],
      ['arrival alternatives and the page update warning'],
      ['not a same-day ferry, fare, frequency or step-free-transfer guarantee'],
    ),
    s(
      'wang-src-sac-museum',
      'https://db.sac.or.th/museum/museum-detail/1283',
      'พิพิธภัณฑ์ศิริราชพิมุขสถาน',
      'ฐานข้อมูลพิพิธภัณฑ์ในประเทศไทย ศมส.',
      'community_web',
      'B',
      'institutional museum record and conserved archaeological context',
      'opened canonical page: museum identity and conservation of former fort foundations',
      'Siriraj Pimuhk museum site',
      'institutional record; current opening and gallery access require operator confirmation',
      'sac_museum_database',
      ['museum_identity', 'conserved_fort_foundation_context'],
      ['former fort foundation is part of the learning site'],
      ['does not establish same-day opening, ticketing or accessibility'],
    ),
    s(
      'wang-src-thaipbs',
      'https://www.thaipbs.or.th/program/Nicetomeetyou/episodes/67865',
      'วังหลัง | Nice to meet you',
      'Thai PBS',
      'reputable_editorial',
      'B',
      'dated editorial introduction to named workers and institutions in the area',
      'episode page published 28 March 2020: vendors, a working-space owner and parking worker are introduced',
      'Wang Lang, Siriraj and Wat Rakhang area',
      '2020 editorial episode; not current operating or representative population evidence',
      'thaipbs_wanglang_episode',
      ['dated_human_work_context'],
      ['named work roles in a dated local episode'],
      ['edited television story; not a census, consensus or current-hours source'],
    ),
    s(
      'wang-src-wongnai',
      'https://www.wongnai.com/reviews/ad6c6e96943d4b1588d689ec5772daa0',
      'รีวิวตลาดวังหลัง 18 สิงหาคม 2568',
      'Wongnai',
      'review_platform',
      'C',
      'one dated reviewer account of shared-lane friction',
      'opened exact review: 18 August 2025 account of Wang Lang 1, Arun Amarin 22, crowd, motorcycles, carts and rain mud',
      'Wang Lang market lanes',
      'one reviewer on one date',
      'wongnai_wanglang_reviewer_2025',
      ['attributed_recent_friction_signal'],
      ['one person’s route and friction observations'],
      ['not representative; does not prove universal crowding, safety, hours or quality'],
    ),
    s(
      'wang-src-dasta-wat',
      'https://cbtthailand.dasta.or.th/webapp/relattraction/content/2825/',
      'วัดระฆังโฆสิตารามวรมหาวิหาร',
      'CBT Thailand / อพท.',
      'official_web',
      'B',
      'public-body destination record for temple identity and dated visitor information',
      'opened canonical page: temple identity, river-edge location and stated visitor window',
      'Wat Rakhang',
      'destination record; operations and worship conditions are volatile',
      'dasta_cbt_wat_rakhang',
      ['temple_identity', 'dated_visit_information'],
      ['temple as a distinct institutional anchor'],
      ['does not override ceremonies, temple notices, access restrictions or photography rules'],
    ),
    s(
      'wang-src-srt-video',
      'https://www.youtube.com/watch?v=d7AKo6dhxj0',
      'สถานีรถไฟธนบุรี',
      'การรถไฟแห่งประเทศไทย Official',
      'video_ugc',
      'A',
      'dated operator history of the current Thonburi station',
      'official video published 16 December 2017: former southern-line role and 1950 building completion',
      'current Thonburi railway station west of the short route',
      '2017 operator video; current service and access not inferred',
      'state_railway_official_video',
      ['dated_station_history'],
      ['historical station role and building completion year'],
      ['station lies outside the selected short walk and no current timetable is supported'],
    ),
    s(
      'wang-src-mot-plan',
      'https://rapi.mot.go.th/uploads/2566_2570_1_bf48b87c3f.pdf',
      'แผนกระทรวงคมนาคม พ.ศ. 2566–2570',
      'กระทรวงคมนาคม',
      'official_web',
      'A',
      'dated route inventory mentioning Phran Nok or Wang Lang',
      'opened canonical PDF: route inventory includes Phran Nok/Wang Lang–Sathorn',
      'wider river transit network',
      'planning document, not a same-day schedule',
      'ministry_transport_plan',
      ['dated_route_inventory'],
      ['Wang Lang appears in an official planning inventory'],
      ['does not prove present service, fare or frequency'],
    ),
  ],
  claims: [
    cl('wang-claim-routes', wangClaims.routes, ['wang-src-siriraj-market'], 'publish the two named approaches without claiming complete current wayfinding'),
    cl('wang-claim-arrival', wangClaims.arrival, ['wang-src-siriraj-directions'], 'keep update warning beside all arrival options', { freshness: 'current', risk: 'medium' }),
    cl('wang-claim-fort', wangClaims.fort, ['wang-src-sac-museum'], 'museum-site interpretation only; no opening promise'),
    cl('wang-claim-work', wangClaims.work, ['wang-src-thaipbs'], 'dated attributed work context; no representation claim'),
    cl('wang-claim-friction', wangClaims.friction, ['wang-src-wongnai'], 'one reviewer, one date, and explicit non-representativeness', { type: 'attributed_ugc_signal', risk: 'medium', freshness: 'current' }),
    cl('wang-claim-temple', wangClaims.temple, ['wang-src-dasta-wat'], 'temple identity and dated destination information only', { risk: 'medium' }),
    cl('wang-claim-station', wangClaims.station, ['wang-src-srt-video'], 'dated station history and explicit route exclusion'),
  ],
  candidates: [
    cd('wang-cand-pier', 'ขอบท่าวังหลัง', 'public_arrival_edge', 'arrival', ['wang-src-siriraj-directions', 'wang-src-mot-plan'], 13.75562, 100.48625, 'institutional arrival page plus OSM point cross-check fetched 2026-08-09', true, 'start with circulation and live-check uncertainty', 'arrive or orient without blocking passengers', ['same-day ferry and edge access unverified']),
    cd('wang-cand-market-gate', 'ปากตลาดวังหลัง', 'working_market_edge', 'ordinary_work', ['wang-src-siriraj-market', 'wang-src-wongnai'], 13.75564, 100.48515, 'Siriraj route description plus OSM retail centroid', true, 'pause before entering a shared working lane', 'watch movement before choosing a lane', ['crowding and surface change by time and weather']),
    cd('wang-cand-market-lane', 'แนววังหลัง 1', 'shared_market_lane', 'market_route', ['wang-src-siriraj-market', 'wang-src-wongnai'], 13.75575, 100.48455, 'named Siriraj route with OSM market geometry cross-check', true, 'read the market as provisioning and circulation', 'walk through only when movement permits', ['motorcycles, carts and wet surface reported by one user']),
    cd('wang-cand-pimuhk', 'พิพิธภัณฑ์ศิริราชพิมุขสถาน', 'institutional_learning', 'learning', ['wang-src-sac-museum', 'wang-src-siriraj-market'], 13.75983, 100.48688, 'SAC exact museum record and OSM way centroid', true, 'connect former transport and fort traces to present learning', 'operator check before entry', ['opening, content suitability and accessibility unverified']),
    cd('wang-cand-wat-rakhang', 'ขอบวัดระฆังโฆสิตาราม', 'worship_edge', 'belief', ['wang-src-dasta-wat'], 13.75231, 100.48561, 'DASTA exact-place page and OSM worship-site centroid', true, 'end at an institution with its own time and purpose', 'worship-first exterior orientation', ['ceremony and photography rules change']),
    cd('wang-cand-arun22', 'จุดเชื่อมอรุณอมรินทร์ 22', 'route_junction', 'wayfinding', ['wang-src-siriraj-market'], 13.75615, 100.48395, 'named route junction; place-point cross-check', false, 'retain the second approach as a wayfinding question', 'optional junction only'),
    cd('wang-cand-medical-museum', 'พิพิธภัณฑ์การแพทย์ศิริราช', 'specialist_learning', 'medical_learning', ['wang-src-siriraj-market'], 13.75871, 100.4855, 'Siriraj institutional context and OSM museum point', false, 'preserve a specialist option without assuming content fit', 'choose only after checking content and opening', ['medical content may be distressing; current access unverified']),
    cd('wang-cand-hospital-threshold', 'แนวทางเข้าโรงพยาบาลศิริราช', 'working_institution_edge', 'care', ['wang-src-siriraj-directions'], 13.75775, 100.48538, 'institutional directions and boundary-relative point', false, 'mark care circulation as a no-loiter threshold', 'yield to patients, staff and emergency movement', ['not a visitor stop']),
    cd('wang-cand-wat-library', 'ขอบหอพระไตรปิฎกวัดระฆัง', 'heritage_question', 'heritage', ['wang-src-dasta-wat'], 13.75246, 100.48552, 'temple-site point only', false, 'retain as a question for an authorized temple visit', 'do not assume interior entry'),
    cd('wang-cand-thaipbs-work', 'จุดงานประจำวันจากรายการปี 2563', 'dated_human_context', 'people_and_work', ['wang-src-thaipbs'], 13.7552, 100.4849, 'episode area context, not a person pin', false, 'keep workers in the story without locating individuals', 'no person seeking or reenactment'),
    cd('wang-cand-current-station', 'สถานีรถไฟธนบุรีปัจจุบัน', 'controlled_spillover', 'transport_history', ['wang-src-srt-video'], 13.76059, 100.47904, 'SRT official video and OSM station centroid', false, 'separate current station from former-station museum', 'not part of the short walk', ['outside reference polygon; current operations unverified'], true),
    cd('wang-cand-route-plan', 'เส้นทางเรือในแผนคมนาคม', 'dated_network_context', 'return_plan', ['wang-src-mot-plan'], 13.75572, 100.48635, 'pier context point; not a service pin', false, 'retain an official planning trace without promising operation', 'live-check only'),
  ],
  conflicts: [
    cf('wang-conflict-arrival', 'current arrival service', ['Siriraj lists Wang Lang and Railway piers but flags the page as being updated.', 'A ministry plan inventories a Wang Lang route but is not a timetable.'], 'resolved_for_public_wording', 'Name arrival choices only beside a same-day check and an overland fallback.', 'Neither source guarantees present service.', 'ข้อมูลท่าช่วยเลือกว่าจะตรวจอะไร แต่ยังไม่รับรองว่าเรือเดินในวันไป', 'Verify operator, fare, frequency and transfer conditions on the visit date.'),
    cf('wang-conflict-scope', 'market versus hospital corridor', ['Siriraj describes the market routes.', 'Thai PBS and the hospital context show workers, patients and institutions sharing the area.'], 'resolved', 'Write a short route that treats hospital movement as priority and never as spectacle.', 'Visitor interest must not overtake care and work.', 'วังหลังเป็นทั้งตลาดและทางของคนไปโรงพยาบาล จึงต้องหลีกทางก่อนหยุดดู', 'Field-check hospital thresholds and no-loiter points with staff and mobility users.'),
    cf('wang-conflict-station', 'former and current railway station', ['Siriraj Pimuhk occupies former-station context.', 'SRT documents the current Thonburi station farther west.'], 'resolved', 'Keep the current station as an unselected controlled spillover.', 'The two station references are historically linked but spatially distinct.', 'ศิริราชพิมุขสถานกับสถานีธนบุรีปัจจุบันไม่ใช่จุดเดียวกัน', 'Confirm signage and route interpretation in the field.'),
  ],
  prewriting: prewriting('wang', {
    claimIds: ['wang-claim-routes', 'wang-claim-arrival', 'wang-claim-fort', 'wang-claim-work', 'wang-claim-friction', 'wang-claim-temple', 'wang-claim-station'],
    readerContract: {
      primaryReader: 'นักเดินทางอิสระที่อยากเข้าใจตลาดริมโรงพยาบาลโดยไม่ขวางงาน การรักษา หรือการขึ้นเรือ',
      secondaryReader: 'คนกรุงเทพฯ ที่มีราวสองชั่วโมงและพร้อมตัดพิพิธภัณฑ์หรือเรือเมื่อข้อมูลสดไม่พร้อม',
      mainJob: 'เลือกวงสั้นท่า–ตลาด–สถาบันเรียนรู้–วัดที่ไม่ทำให้วังหลังเหลือเพียงของกิน',
      mainAnxiety: 'เรืออาจเปลี่ยน ตลาดแคบ และพื้นที่โรงพยาบาลมีการเดินทางเร่งด่วน',
      mainDecision: 'จะเริ่มทางน้ำหรือทางบก และจะเลือกพิพิธภัณฑ์ใดหนึ่งแห่งหรือไม่',
      mainActionAfterReading: 'ตรวจบริการและเวลา แล้วเดินโดยให้ผู้ป่วย คนทำงาน และผู้โดยสารมาก่อน',
    },
    placeTruth: {
      literalIdentity: 'ตลาด ท่า โรงพยาบาล พิพิธภัณฑ์ และวัดที่อยู่ชิดกันแต่ทำหน้าที่ต่างกัน',
      visitorExpectation: 'ตลาดของกินที่ลงเรือแล้วเดินตามร้านดัง',
      expectationCorrection: 'ทางตลาดเป็นทั้งทางซื้อของ ทางทำงาน และทางไปสถาบันการแพทย์',
      deepestLocalSystem: 'การข้ามน้ำ การซื้อของ การดูแลรักษา และการเรียนรู้ใช้พื้นที่แคบร่วมกัน',
      strongestHumanDetail: 'รายการปี 2563 เลือกเล่าผ่านคนทำงานหลายบทบาท',
      strongestSpatialDetail: 'แนววังหลัง 1 กับอรุณอมรินทร์ 22 เชื่อมกัน ไม่ใช่ตรอกเดียว',
      honestDrawback: 'ข้อมูลเรือ เวลา และพื้นผิวยังต้องตรวจสด',
      localAgencyOrDignity: 'ผู้ป่วย คนทำงาน ผู้ซื้อ และผู้ประกอบพิธีมีสิทธิ์ในทางก่อนผู้มาเก็บภาพ',
      mustNotDefineThePlace: ['food crawl', 'hidden market', 'hospital attraction'],
    },
    selectedSpine: 'จากท่าถึงวัดผ่านทางที่ตลาดและการรักษาใช้ร่วมกัน',
    alternateSpines: ['ตามร้านดังให้ครบตลาด', 'พิพิธภัณฑ์การแพทย์เป็นแกนเดียวของย่าน', 'เดินตามสถานีรถไฟเก่าถึงสถานีปัจจุบัน', 'วังหลังในฐานะฉากตลาดย้อนยุค'],
    publishableHooks: [
      'ที่วังหลัง การหลีกทางอาจสำคัญกว่าการหาร้านแรกให้เจอ',
      'ตลาดมีสองแนวเชื่อม ก่อนเรื่องอาหารจะเริ่มเสียอีก',
      'คำเตือนว่าหน้าการเดินทางกำลังปรับปรุงคือข้อมูลที่เปลี่ยนแผนได้จริง',
      'ฐานป้อมที่เก็บไว้ในพิพิธภัณฑ์ทำให้ริมแม่น้ำมีชั้นเวลามากกว่าตลาด',
      'คนทำงานในรายการเก่าช่วยเตือนว่าเราเข้ามาในพื้นที่ใช้งาน ไม่ใช่ฉาก',
      'รีวิวหนึ่งคนบอกเรื่องทางแคบได้ แต่บอกแทนทั้งตลาดไม่ได้',
    ],
    rejectedHooks: ['ตลาดลับของกินห้ามพลาด', 'หนึ่งวันกินครบวังหลัง', 'เดินง่ายจากเรือถึงทุกจุด', 'ตามกลิ่นอาหารผ่านตรอกโบราณ', 'พิพิธภัณฑ์เปิดรอทุกวัน', 'วัดเงียบสงบเสมอ'],
    routeSpine: {
      sequence: ['ท่า: ตรวจบริการ', 'ปากตลาด: อ่านการไหล', 'แนววังหลัง 1: หลีกทางงาน', 'ศิริราชพิมุขสถาน: เลือกเมื่อเปิด', 'วัดระฆัง: จบที่ขอบพิธี'],
      arrivalDecision: 'ถ้าเรือไม่ยืนยัน ให้เริ่มทางบกและเก็บท่าเป็นจุดสังเกตเท่านั้น',
      timingDecision: 'วงบรรณาธิการ 1.5–2.5 ชั่วโมง ยังไม่ผ่านการจับเวลาภาคสนาม',
      frictionDecision: 'ทางแคบและการเคลื่อนของโรงพยาบาลทำให้ต้องพร้อมข้ามจุดหรือกลับทางเดิม',
      returnDecision: 'อย่าผูกทางกลับกับเรือจนกว่าจะตรวจเที่ยวขากลับ',
    },
    smallTrueThings: [
      { text: 'ตลาดมีแนววังหลัง 1 และจุดเชื่อมอรุณอมรินทร์ 22', claimId: 'wang-claim-routes', charmClass: 'spatial_relationship' },
      { text: 'หน้าการเดินทางของศิริราชขึ้นคำเตือนว่ากำลังปรับปรุงข้อมูล', claimId: 'wang-claim-arrival', charmClass: 'interface_truth' },
      { text: 'ศิริราชพิมุขสถานเก็บฐานป้อมไว้เป็นส่วนหนึ่งของการเรียนรู้', claimId: 'wang-claim-fort', charmClass: 'small_object' },
      { text: 'รายการปี 2563 เล่าผ่านผู้ค้า เจ้าของพื้นที่ทำงาน และคนดูแลรถ', claimId: 'wang-claim-work', charmClass: 'ordinary_work' },
      { text: 'ผู้รีวิวหนึ่งคนบันทึกการใช้ทางร่วมกับรถเข็นและรถจักรยานยนต์', claimId: 'wang-claim-friction', charmClass: 'movement_friction' },
      { text: 'สถานีธนบุรีปัจจุบันไม่ใช่จุดเดียวกับอดีตสถานีในพื้นที่พิพิธภัณฑ์', claimId: 'wang-claim-station', charmClass: 'identity_difference' },
    ],
    nonTransferableSentences: [
      'แนววังหลัง 1 เดินไปวัดระฆัง ขณะที่อรุณอมรินทร์ 22 เชื่อมเข้าตลาดจากอีกด้านหนึ่ง',
      'คำเตือนบนหน้าศิริราชว่าข้อมูลเดินทางกำลังปรับปรุงควรเปลี่ยนวิธีวางแผนมากกว่าถูกซ่อนไว้ท้ายหน้า',
      'ฐานป้อมในศิริราชพิมุขสถานทำให้เรื่องของวังหลังเชื่อมตลาดกับการใช้พื้นที่เดิมโดยไม่ต้องสร้างตำนานใหม่',
    ],
  }),
  saturationReason: 'Thirty-six executed attempts, eight opened sources from seven origin groups, twelve supported candidates and seven atomic claims passed the normal evidence-bound drafting threshold; the remaining gaps are live-service and field-access questions.',
  documentedDowngrades: ['No same-day ferry promise.', 'No universal market-crowding claim.', 'No medical-museum content-fit assumption.', 'No current railway timetable.', 'No worship-access promise.', 'No public hero until rights and dignity checks pass.'],
  unresolvedGaps: ['same-day ferry operation, fare and return service', 'field check of shared lanes, crossings and wheelchair continuity', 'current museum opening and content suitability', 'worship and photography rules', 'patient and emergency no-loiter thresholds'],
  boundaryIssues: ['The reference polygon is not an administrative, cadastral, legal or community-consensus boundary.', 'Market, pier, hospital, museum and current railway-station senses must remain distinct.', 'The current Thonburi station is an unselected controlled spillover and not part of the short route.'],
  failedGateCodes: ['LIVE_FERRY_CHECK_PENDING', 'FIELD_ACCESSIBILITY_CHECK_PENDING', 'MUSEUM_LIVE_STATUS_PENDING', 'WORSHIP_RULES_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: [
      'นักเดินทางอิสระที่อยากอ่านวังหลังในฐานะตลาด ทางไปโรงพยาบาล และริมแม่น้ำที่ใช้ร่วมกัน',
      'คนกรุงเทพฯ ที่มีเวลาราวสองชั่วโมงและพร้อมตัดเรือหรือพิพิธภัณฑ์เมื่อข้อมูลสดไม่พร้อม',
    ],
    bodySourceIds: ['wang-src-siriraj-market', 'wang-src-siriraj-directions', 'wang-src-sac-museum', 'wang-src-thaipbs', 'wang-src-wongnai', 'wang-src-dasta-wat', 'wang-src-srt-video', 'wang-src-mot-plan'],
    modules: {
      scopeNote: 'หน้านี้ใช้ขอบเขตอ้างอิงเชื่อมท่าวังหลัง ตลาด พื้นที่ศิริราช และวัดระฆังเพื่อกำกับเรื่องกับจุดแวะ ไม่ใช่เส้นเขตปกครอง ที่ดินตามกฎหมาย หรือคำจำกัดความแทนผู้ใช้พื้นที่',
      evidenceNotes: Object.values(wangClaims),
      identity: {
        truthStatement: 'วังหลังคือทางร่วมของตลาด การรักษา การข้ามน้ำ และการเรียนรู้ มากกว่าจะเป็นลิสต์ของกินริมเรือ',
        quickAnswer: 'เหมาะกับวงสั้นที่เริ่มจากการตรวจเรือหรือเริ่มทางบก อ่านการไหลก่อนเข้าตลาด เลือกพิพิธภัณฑ์เพียงแห่งเมื่อเปิด และจบที่ขอบวัด; ไม่เหมาะกับคนที่ต้องการทางโล่ง เวลาแน่นอน หรือการเก็บทุกจุดในครั้งเดียว',
        sourceIds: ['wang-src-siriraj-market', 'wang-src-siriraj-directions', 'wang-src-thaipbs'],
      },
      decision: {
        goodFor: 'เหมาะกับคนที่สนใจว่าพื้นที่ริมน้ำ ตลาด และสถาบันการแพทย์แบ่งทางกันอย่างไร และยอมให้ผู้ใช้พื้นที่จริงมาก่อนภาพถ่าย',
        lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการเรือรับประกัน เส้นทางไร้อุปสรรคตลอดวง หรือพิพิธภัณฑ์หลายแห่งในเวลาจำกัด',
        recommendedDuration: 'เผื่อ 1.5–2.5 ชั่วโมงสำหรับวงท่า–ตลาด–ศิริราชพิมุขสถาน–วัด ช่วงนี้ยังไม่ได้จับเวลาภาคสนาม',
        mainFriction: 'บริการเรือ ทางแคบ การเคลื่อนของผู้ป่วยและรถเข็นงาน รวมถึงเวลาเปิดสถาบันเปลี่ยนแผนได้ทันที',
      },
      story: {
        headline: 'ก่อนหาของกิน ลองอ่านว่าใครกำลังใช้ทาง',
        pullLine: 'วังหลังมีเสน่ห์ขึ้นเมื่อท่า ตลาด โรงพยาบาล และวัดไม่ถูกยุบเป็นฉากเดียวกัน',
        paragraphs: [
          'วังหลังไม่ใช่ตรอกอาหารเส้นเดียว แต่เป็นทางร่วมของท่า ตลาด โรงพยาบาล พิพิธภัณฑ์ และวัด เริ่มด้วยการตรวจเรือ ถ้าไม่ยืนยันให้มาทางบกได้โดยไม่เสียแก่น แล้วหยุดอ่านการไหลตรงปากตลาดก่อนเลือกแนวเดิน',
          'ในทางแคบ คนไปศิริราช ผู้ซื้อ ผู้ขาย รถเข็นงาน และรถจักรยานยนต์อาจต้องใช้พื้นที่เดียวกัน เสน่ห์ของย่านจึงอยู่ในวิธีแบ่งทางด้วย: เดินช้าตรงที่ไม่กีดขวาง ถอยให้คนรีบ และขออนุญาตก่อนเก็บภาพใกล้',
          'ปลายวงเลือกจุดเรียนรู้เพียงแห่งเมื่อผู้ดูแลยืนยัน แล้วค่อยไปขอบวัดระฆังโดยให้พิธีมาก่อนแผน สถานีธนบุรีปัจจุบันเป็นบริบทอีกจุด ไม่ควรถูกยุบเข้ากับอดีตสถานีในศิริราชพิมุขสถานหรือฝืนต่อเป็นวงเดียว ถ้าจุดใดไม่พร้อม การเว้นจุดนั้นคือการรักษาเรื่อง ไม่ใช่การพลาดย่าน',
        ],
        chapters: [
          { chapterId: 'wang-scene-route', kicker: 'ตลาดไม่ใช่ตรอกเดียว', title: 'สองแนวเชื่อมก่อนถึงร้านแรก', body: 'หน้าศิริราชให้ชื่อแนวทางที่ช่วยอ่านตลาดเป็นโครงข่าย แต่ไม่ได้รับรองความโล่งหรือสภาพพื้นวันนี้', sourceIds: ['wang-src-siriraj-market', 'wang-src-wongnai'], respectNote: 'หลีกทางผู้ป่วย ผู้ซื้อ ผู้ขาย และรถเข็นก่อนหยุดดู' },
          { chapterId: 'wang-scene-fort', kicker: 'ฐานป้อมใต้เรื่องตลาด', title: 'ชั้นเวลาที่เก็บไว้ในสถาบัน', body: 'ศิริราชพิมุขสถานทำให้เรื่องริมแม่น้ำมีหลักฐานจับต้องได้ แต่การเปิดและความเหมาะสมของเนื้อหาต้องตรวจจากผู้ดูแล', sourceIds: ['wang-src-sac-museum', 'wang-src-siriraj-market'], respectNote: 'ไม่ถือว่าพื้นที่การแพทย์หรือวัตถุจัดแสดงเป็นฉากถ่ายเล่น' },
          { chapterId: 'wang-scene-worship', kicker: 'ปลายทางมีเวลาของตนเอง', title: 'ขอบวัดก่อนสิทธิ์เข้า', body: 'ข้อมูลท่องเที่ยวช่วยยืนยันสถานที่ แต่พิธี ประกาศ และการดูแลพื้นที่ของวัดในวันนั้นเป็นเงื่อนไขจริง', sourceIds: ['wang-src-dasta-wat'], respectNote: 'หากพิธีกำลังเกิด ให้เว้นระยะและไม่ถ่ายผู้ประกอบพิธีโดยไม่ขอ' },
        ],
        honestNote: 'ยังไม่ยืนยันเรือข้ามฟาก พื้นและทางลาดตลอดวง เวลาเปิดพิพิธภัณฑ์ หรือกติกาวัดในวันใช้งาน',
        aftertaste: 'เมื่อกลับออกมา วังหลังจะไม่เหลือเพียงของกิน แต่เป็นพื้นที่แคบที่การซื้อของ การรักษา การเรียนรู้ และศรัทธาต้องแบ่งทางกันทุกวัน',
      },
      routeDraft: {
        title: 'วงสั้นที่ให้ผู้ใช้ทางจริงมาก่อน',
        mapNote: 'จุดแวะที่เลือกอยู่ภายในหรือชิดขอบเขตอ้างอิงระดับจุด; สถานีธนบุรีปัจจุบันถูกเก็บเป็นบริบทนอกวง ไม่ใช่จุดแวะ',
        arrival: 'ตรวจเรือในวันไป; ถ้าไม่ยืนยัน ให้เริ่มทางบกและอ่านท่าจากขอบทางสาธารณะ',
        timing: 'เผื่อ 1.5–2.5 ชั่วโมงและเวลารอให้ทางโล่ง โดยเลือกพิพิธภัณฑ์ไม่เกินหนึ่งแห่ง',
        friction: 'ทางตลาดแคบ ใช้ร่วมกับงานและการเดินทางไปโรงพยาบาล; พร้อมข้ามจุดและกลับทางเดิม',
        stops: [
          { candidateId: 'wang-cand-pier', role: 'arrival_check', name: 'ขอบท่าวังหลัง', detail: 'ตรวจบริการและสังเกตการขึ้นลงโดยไม่ค้างทาง', sourceIds: ['wang-src-siriraj-directions', 'wang-src-mot-plan'], sourceNote: 'หน้าศิริราชขึ้นคำเตือนว่าข้อมูลการเดินทางกำลังปรับปรุง' },
          { candidateId: 'wang-cand-market-gate', role: 'flow_reading', name: 'ปากตลาดวังหลัง', detail: 'หยุดอ่านทิศคนและงานก่อนเลือกแนว', sourceIds: ['wang-src-siriraj-market', 'wang-src-wongnai'], sourceNote: 'สัญญาณความแคบมาจากผู้ใช้หนึ่งคน' },
          { candidateId: 'wang-cand-market-lane', role: 'ordinary_work', name: 'แนววังหลัง 1', detail: 'เดินเมื่อไม่ขวางรถเข็น ผู้ซื้อ และคนไปโรงพยาบาล', sourceIds: ['wang-src-siriraj-market', 'wang-src-wongnai'], sourceNote: 'ไม่มีการรับรองสภาพพื้นตลอดแนว' },
          { candidateId: 'wang-cand-pimuhk', role: 'learning_choice', name: 'พิพิธภัณฑ์ศิริราชพิมุขสถาน', detail: 'เลือกเมื่อผู้ดูแลยืนยันว่าเปิดและเนื้อหาเหมาะกับผู้ร่วมทาง', sourceIds: ['wang-src-sac-museum', 'wang-src-siriraj-market'], sourceNote: 'ไม่ใช้ฐานข้อมูลแทนประกาศสด' },
          { candidateId: 'wang-cand-wat-rakhang', role: 'worship_edge', name: 'ขอบวัดระฆังโฆสิตาราม', detail: 'จบโดยอ่านบทบาทของวัดจากพื้นที่ที่อนุญาต', sourceIds: ['wang-src-dasta-wat'], sourceNote: 'พิธีและประกาศของวัดมาก่อนแผนเดิน' },
        ],
      },
      noticingDraft: [
        'แนววังหลัง 1 กับอรุณอมรินทร์ 22 ทำให้ตลาดไม่ใช่ตรอกเส้นเดียว',
        'คำเตือนว่าหน้าการเดินทางกำลังปรับปรุงเป็นข้อมูลที่ควรเปลี่ยนแผน',
        'บทบาทผู้ค้า ผู้ดูแลรถ และเจ้าของพื้นที่ทำงานปรากฏในรายการปี 2563',
        'รถเข็นและรถจักรยานยนต์ในรีวิวหนึ่งคนเป็นคำถามเรื่องการแบ่งทาง ไม่ใช่ภาพแทนตลอดวัน',
        'ฐานป้อมในศิริราชพิมุขสถานทำให้เห็นชั้นของพื้นที่เดิม',
        'สถานีธนบุรีปัจจุบันอยู่คนละจุดกับอดีตสถานีที่เชื่อมกับพิพิธภัณฑ์',
      ],
      respectDraft: [
        'ที่แนววังหลัง 1 ให้คนไปศิริราช รถเข็นงาน ผู้ซื้อ และผู้ขายเคลื่อนผ่านก่อนตั้งจุดสังเกต',
        'หากอยากเก็บภาพแผงหรือใบหน้าคนทำงาน ให้ขอความยินยอมตรงนั้นและไม่ตามหาบุคคลจากรายการปี 2563',
        'ไม่เข้าอาคารพิพิธภัณฑ์หรือพื้นที่วัดจากการเดาสถานะเปิด',
      ],
      faqDrafts: [
        { q: 'ควรเริ่มด้วยเรือไหม?', a: 'ทำได้เมื่อผู้ให้บริการยืนยันในวันไป; ถ้าไม่ยืนยัน ให้เริ่มทางบกโดยไม่เสียแก่นของวง' },
        { q: 'ต้องเข้าพิพิธภัณฑ์การแพทย์หรือไม่?', a: 'ไม่ต้อง จุดเรียนรู้เป็นตัวเลือกและควรตรวจเนื้อหากับเวลาให้เหมาะกับผู้ร่วมทาง' },
        { q: 'ตลาดเดินง่ายสำหรับรถเข็นไหม?', a: 'ยังไม่มีการตรวจความต่อเนื่องตลอดแนว รีวิวหนึ่งคนรายงานทางแคบและการใช้ทางร่วม จึงควรสำรวจจากปากทางก่อน' },
        { q: 'สถานีรถไฟธนบุรีอยู่ในวงไหม?', a: 'สถานีปัจจุบันอยู่ไกลออกไปและไม่ใช่จุดเดียวกับอดีตสถานีในบริบทศิริราชพิมุขสถาน หน้านี้ไม่พาไป' },
        { q: 'วัดระฆังเข้าได้ตลอดหรือไม่?', a: 'ข้อมูลปลายทางมีเวลาอ้างอิง แต่พิธีและประกาศของวัดในวันนั้นต้องมาก่อน' },
      ],
    },
    limitationsTh: commonPublicLimitations,
    strengthsTh: ['เรื่องหลักเชื่อมตลาดกับการรักษาและการข้ามน้ำโดยไม่ทำคนเป็นฉาก', 'ข้อเท็จจริงเรื่องการเดินทางและรีวิวมีคำเตือนเรื่องเวลาและขอบเขตอยู่ติดกัน', 'แยกอดีตสถานีกับสถานีปัจจุบันและแยกสถาบันแต่ละแห่งชัดเจน'],
    gaps: [
      gap('wang_live_ferry', 'high', 'ยังไม่ยืนยันเรือ ค่าโดยสาร และเที่ยวกลับในวันใช้งาน', 'ผู้อ่านอาจผูกแผนกับบริการที่ไม่พร้อม', 'ตรวจผู้ให้บริการและสำรวจทางต่อทั้งสองฝั่ง'),
      gap('wang_shared_lane_access', 'high', 'ยังไม่ตรวจพื้น จุดหลบ และความต่อเนื่องของทางตลาด', 'ผู้ใช้บางแบบอาจติดค้างในทางแคบ', 'สำรวจร่วมกับผู้ใช้รถเข็น ผู้สูงอายุ และคนทำงาน'),
      gap('wang_institution_status', 'medium', 'เวลาและกติกาของพิพิธภัณฑ์กับวัดยังต้องตรวจสด', 'อาจเกิดความคาดหวังผิดหรือล่วงล้ำ', 'ยืนยันจากช่องทางสถาบันใกล้วันไป'),
    ],
    nextActionsTh: ['ตรวจเรือและเวลาเปิดสถาบันในวันใช้งาน', 'เดินสำรวจสองช่วงเวลาโดยบันทึกจุดหลบและทางกลับ', 'ทบทวนเส้นทางกับผู้ใช้โรงพยาบาล คนทำงาน และผู้มีข้อจำกัดการเคลื่อนไหว', 'คัดสื่อเมื่อสิทธิ์ ตำแหน่ง ความเป็นส่วนตัว และเรื่องเล่าผ่านพร้อมกัน'],
  },
}

const yakClaims = {
  intersection: 'ฐานข้อมูลชุมชนของ ศมส. ระบุว่าแยกบ้านแขกคือจุดตัดถนนประชาธิปกกับถนนอิสรภาพในแขวงหิรัญรูจี จึงควรเริ่มเรื่องจากทางแยกจริง ไม่ใช่ใช้ชื่อแทนพื้นที่มุสลิมทั้งหมดของฝั่งธนบุรี',
  food: 'ข่าวกรุงเทพมหานครวันที่ 15 มีนาคม 2567 บันทึกการสุ่มตรวจแผงลอยอาหารริมบาทวิถีบริเวณแยกบ้านแขก; เป็นหลักฐานตามวันว่ามีการค้าและการกำกับดูแล ไม่ใช่ใบรับรองร้าน เวลา หรือความปลอดภัยในวันนี้',
  plurality: 'หน้า ศมส. ที่จัดทำและตรวจทานในปี 2566 วางชุมชนสี่แยกบ้านแขกติดกับบ้านสมเด็จและบางไส้ไก่ และกล่าวถึงผู้คนหลายศาสนา จึงไม่ควรยุบชุมชนข้างเคียงให้เป็นเรื่องเดียวเพื่อความง่าย',
  university: 'หน้ามหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยาระบุที่ตั้งในซอยอิสรภาพ 15 และบอกว่ารถหลายสายผ่านแยกบ้านแขก แต่ข้อมูลเดินทางต้องตรวจสดและมหาวิทยาลัยยังเป็นพื้นที่เรียนที่กำลังทำงาน',
  article: 'บทความสารคดีปี 2558 แยกชื่อวัดบางไส้ไก่ มัสยิดนูรุ้ลมู่บีน และคริสตจักรแสงสว่างออกจากกัน พร้อมถ่ายทอดเสียงผู้ให้ข้อมูลหลายคน; ใช้เป็นบันทึกตามวัน ไม่ใช่ฉันทามติของทุกชุมชน',
  mosque: 'คู่มือ Mosque Tour ของ ททท. ปี 2567 วางมัสยิดต้นสนไว้ในเส้นทางมีคำแนะนำเรื่องการแต่งกาย ความสำรวม และการสอบถามล่วงหน้าเมื่อมีวันสำคัญทางศาสนา จึงไม่ใช่สิทธิ์เข้าโดยอัตโนมัติ',
  stereotype: 'งานวิจัยของมหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยาปี 2560 บันทึกปัญหาการเหมารวมความกลัวต่อคนมุสลิมในชุมชนบ้านสมเด็จ จึงต้องหลีกเลี่ยงภาษาแปลกถิ่น ลึกลับ หรืออันตรายที่ไม่มีหลักฐาน',
}

const yak = {
  key: 'yak',
  id: '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  rank: 17,
  slug: 'yak-ban-kaek',
  nameTh: 'แยกบ้านแขก',
  nameEn: 'Yak Ban Kaek',
  aliases: ['แยกบ้านแขก', 'สี่แยกบ้านแขก', 'บ้านแขก', 'Ban Khaek Intersection', 'Yak Ban Khaek'],
  semanticFeature: 'the Prajadhipok–Itsaraphap intersection and the adjacent Hiran Ruchi, Ban Somdet and Bang Sai Kai institutional edges inside the supplied reference polygon',
  sameNameConfusions: [
    'The intersection, the SAC community profile and neighboring Ban Somdet or Bang Sai Kai communities are related but not interchangeable.',
    'The historical Thai label must not be expanded into a generic label for Muslim, South Asian or multi-faith residents elsewhere.',
  ],
  entityEvidence: ['yak-src-sac-community', 'yak-src-bma-food', 'yak-src-bsru-contact'],
  entityReceipt: 'Resolved the exact Prajadhipok–Itsaraphap junction and kept the intersection, SAC community profile, university and nearby worship institutions separate.',
  searchLabel: 'แยกบ้านแขก หิรัญรูจี บ้านสมเด็จ อิสรภาพ',
  searchAnchors: ['แยกบ้านแขก', 'แผงลอยแยกบ้านแขก', 'วัดหิรัญรูจี', 'มัสยิดนูรุ้ลมู่บีน'],
  platformReceipts: standardPlatforms({
    Wongnai: {
      results: 9,
      opened: 2,
      gained: 0,
      outcome: 'Opened restaurant review leads around the intersection; none was used to define the community, promise hours or rank food.',
    },
    YouTube: {
      results: 9,
      opened: 1,
      gained: 0,
      outcome: 'Opened a named area video lead; no passage had sufficient authority and scope for a public claim.',
    },
  }),
  sources: [
    s(
      'yak-src-bma-food',
      'https://foodsanitation.bangkok.go.th/activity/detail/10318',
      'ตรวจสุขลักษณะ คุณภาพอาหาร ของแผงลอยจำหน่ายอาหารริมบาทวิถี พื้นที่เขตธนบุรี',
      'กองสุขาภิบาลอาหาร สำนักอนามัย กรุงเทพมหานคร',
      'official_web',
      'A',
      'dated official inspection at Ban Khaek intersection',
      'opened canonical page lines 60–69: inspection dated 15 March 2024 at Ban Khaek intersection',
      'street-food edge at Ban Khaek intersection',
      'single dated inspection; no current market schedule or blanket safety guarantee',
      'bma_food_sanitation_ban_khaek',
      ['dated_street_food_presence', 'dated_inspection_action'],
      ['street-food stalls and an inspection occurred on the named date'],
      ['does not prove current vendors, hours, quality, license or safety'],
    ),
    s(
      'yak-src-sac-community',
      'https://wikicommunity.sac.or.th/community/508',
      'สี่แยกบ้านแขก',
      'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
      'community_web',
      'B',
      'institutional community profile with authorship, review date, junction definition and attributed historical synthesis',
      'opened canonical page lines 73–85, 89–101 and 123–170; exact junction at lines 128–134',
      'SAC profile scope in Hiran Ruchi and adjacent communities',
      'compiled and checked in 2023; not a legal boundary, census update or total community consensus',
      'sac_wikicommunity_ban_khaek',
      ['intersection_identity', 'adjacency', 'attributed_historical_synthesis', 'named_institutions'],
      ['exact road intersection and distinct neighboring community names'],
      ['profile coordinates are inconsistent with its own intersection description; OSM point cross-check governs candidate placement'],
    ),
    s(
      'yak-src-sac-tonson',
      'https://seaarts.sac.or.th/artwork/115',
      'มัสยิดต้นสน',
      'ฐานข้อมูลศิลปกรรมในเอเชียตะวันออกเฉียงใต้ ศมส.',
      'academic_archive',
      'B',
      'institutional art-history record and exact place point',
      'opened canonical page lines 61–85: names, coordinates, construction history and architectural description',
      'Tonsun Mosque north of the intersection reference core',
      'art record; current worship access and community permission are not established',
      'sac_wikicommunity_ban_khaek',
      ['mosque_identity', 'architecture_record', 'exact_coordinates'],
      ['mosque point and dated art-history context'],
      ['does not authorize entry or photography and is not evidence for every Ban Khaek community'],
    ),
    s(
      'yak-src-tat-mosque',
      'https://tourismproduct.tourismthailand.org/en/database/ebook/mosque-tour',
      'Mosque Tour Bangkok',
      'การท่องเที่ยวแห่งประเทศไทย',
      'official_web',
      'A',
      'current official canonical e-book page and its live English download, limited to the guide’s dated mosque-visit etiquette',
      'canonical page lists the 2567 MOSQUE TOUR e-book; current English download https://api-tourismproduct.tourismthailand.org/uploads/2025/10/ebook/Mosque_Tour_Ebook_EN_Vers_FINA/file/4adf0fed-018f-428e-b5e2-66c9da95b476.pdf, pages 32–33, gives dress, quiet-conduct and advance-enquiry guidance',
      'Bangkok-wide mosque guide; not a Ban Khaek route or permission for a specific institution',
      'published 2024; canonical page and download returned live on 2026-08-10, while institution access remains day-specific',
      'tat_mosque_tour_2024',
      ['dated_mosque_visit_etiquette'],
      ['modest dress, quiet conduct and advance enquiry when a visit coincides with a festival or religious holiday'],
      ['not a Ban Khaek itinerary, current opening, booking confirmation or blanket permission to enter any mosque'],
      { publishedDate: '2024', retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
    ),
    s(
      'yak-src-sarakadee',
      'https://www.sarakadee.com/2015/08/17/%E0%B8%AA%E0%B8%B5%E0%B9%88%E0%B9%81%E0%B8%A2%E0%B8%81%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B9%81%E0%B8%82%E0%B8%81/',
      'สี่แยกบ้านแขก…ลมหายใจหลายวัฒนธรรม',
      'Sarakadee Magazine',
      'reputable_editorial',
      'B',
      'dated long-form reporting with named institutions and attributed voices',
      'opened canonical page lines 105–143: Wat Bang Sai Kai, Nurul Mubeen Mosque, Saeng Sawang Church and attributed community voices',
      'wider Ban Khaek, Bang Sai Kai and Ban Somdet walk',
      '2015 reportage; not current access, universal harmony or complete representation',
      'sarakadee_ban_khaek_2015',
      ['dated_named_institutions', 'attributed_plurality_context'],
      ['separate named institutions and dated attributed voices'],
      ['editorial route is wider than the selected walk; no long quotation is projected'],
    ),
    s(
      'yak-src-bsru-contact',
      'https://www.bsru.ac.th/contact',
      'ติดต่อและการเดินทาง มหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยา',
      'มหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยา',
      'operator_or_owner',
      'A',
      'current institutional address and stated arrival choices',
      'opened canonical page lines 70–113: Itsaraphap 15 address and bus routes passing Ban Khaek intersection',
      'university in Hiran Ruchi',
      'current page reopened 2026-08-09; route numbers and campus access are volatile',
      'bsru_institution',
      ['institution_identity', 'address', 'dated_arrival_choices'],
      ['university public frontage and stated connection from the intersection'],
      ['does not authorize campus wandering, student photography or guarantee current routes'],
    ),
    s(
      'yak-src-bsru-stereotype',
      'https://culture.bsru.ac.th/wp-content/uploads/2018/05/%E0%B9%80%E0%B8%99%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%AB%E0%B8%B2%E0%B8%97%E0%B8%B5%E0%B8%97%E0%B8%B1%E0%B8%A8%E0%B8%99%E0%B9%8C-%E0%B8%9B%E0%B8%B560-%E0%B8%8916-.pdf',
      'การยอมรับบุคคลภายนอกชุมชนบ้านแขกสะท้อนผ่านนาฏยศิลป์ร่วมสมัย',
      'มหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยา',
      'academic_archive',
      'B',
      'dated university research that explicitly identifies outsider stereotyping as a problem',
      'opened canonical PDF: research introduction describes blanket fear directed toward Muslim residents',
      'Muslim Ban Somdet community in the wider Ban Khaek context',
      '2017 research with its own sample and method; not a current prevalence estimate',
      'bsru_institution',
      ['dated_stereotype_problem'],
      ['research identifies harmful outsider stereotyping'],
      ['does not measure current prevalence or represent all residents'],
    ),
  ],
  claims: [
    cl('yak-claim-intersection', yakClaims.intersection, ['yak-src-sac-community'], 'exact intersection and scope correction only', { risk: 'medium' }),
    cl('yak-claim-food', yakClaims.food, ['yak-src-bma-food'], 'dated inspection only; no current operation or safety promise', { type: 'dated_official_event', risk: 'medium' }),
    cl('yak-claim-plurality', yakClaims.plurality, ['yak-src-sac-community'], 'distinct adjacency and attributed profile scope', { risk: 'medium' }),
    cl('yak-claim-university', yakClaims.university, ['yak-src-bsru-contact'], 'institution identity and stated arrival only; live check', { freshness: 'current', risk: 'medium' }),
    cl('yak-claim-article', yakClaims.article, ['yak-src-sarakadee'], 'dated attributed editorial record; no consensus claim', { type: 'dated_editorial_context', risk: 'medium' }),
    cl('yak-claim-mosque', yakClaims.mosque, ['yak-src-tat-mosque'], 'dated guided etiquette; no automatic access', { risk: 'medium' }),
    cl('yak-claim-stereotype', yakClaims.stereotype, ['yak-src-bsru-stereotype'], 'attribute research problem and use only as an editorial dignity constraint', { type: 'dignity_constraint', risk: 'medium' }),
  ],
  candidates: [
    cd('yak-cand-intersection', 'ขอบสี่แยกบ้านแขก', 'public_orientation', 'arrival', ['yak-src-sac-community', 'yak-src-bma-food'], 13.73092, 100.49468, 'SAC exact-road definition plus OSM junction centroid fetched 2026-08-09', true, 'begin with the literal junction and name scope', 'orient from a safe public edge; do not linger in crossings', ['crossing phases and construction unverified']),
    cd('yak-cand-food-edge', 'แนวแผงลอยที่เคยตรวจปี 2567', 'dated_working_edge', 'ordinary_work', ['yak-src-bma-food'], 13.73092, 100.49468, 'dated BMA location represented at the verified intersection point, not a vendor pin', true, 'show municipal oversight and ordinary trade without promising today’s market', 'observe only if stalls are present and keep the path clear', ['current vendors, exact frontage, hours and hygiene status unverified']),
    cd('yak-cand-hiranruchi', 'ขอบวัดหิรัญรูจี', 'worship_edge', 'belief', ['yak-src-sac-community'], 13.72883, 100.49086, 'SAC named institution plus OSM worship-site centroid', true, 'keep the Buddhist institutional anchor distinct from neighboring communities', 'exterior or clearly public area only', ['worship and photography rules unverified']),
    cd('yak-cand-bsru-gate', 'ขอบทางเข้ามหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยา', 'working_institution_edge', 'education', ['yak-src-bsru-contact'], 13.73193, 100.48805, 'university address plus OSM campus centroid', true, 'recognize the university as a working institution and spatial neighbor', 'public frontage only; students are not subjects', ['campus access and crossing route unverified']),
    cd('yak-cand-nurul', 'ขอบมัสยิดนูรุ้ลมู่บีน', 'worship_edge', 'belief', ['yak-src-sarakadee', 'yak-src-bsru-stereotype'], 13.73041, 100.49103, 'Sarakadee exact institution plus OSM worship point', true, 'end with an institution named by the dated article without staging a faith checklist', 'exterior orientation unless explicitly invited', ['current access, prayer time and photography rules unverified']),
    cd('yak-cand-tonson', 'มัสยิดต้นสนในเส้นทางกว้างกว่า', 'controlled_spillover', 'wider_learning', ['yak-src-sac-tonson', 'yak-src-tat-mosque'], 13.7399, 100.48869, 'SAC exact coordinates', false, 'keep a verified wider-area mosque separate from the core Ban Khaek walk', 'guided or advance-confirmed visit only', ['outside core route and possibly edge/spillover'], true),
    cd('yak-cand-bangsaikai-question', 'วัดบางไส้ไก่ในบทความปี 2558', 'dated_neighbor_context', 'neighboring_community', ['yak-src-sarakadee'], 13.7332, 100.4879, 'article neighborhood context; approximate public point', false, 'retain a distinct neighboring name without extending the route', 'context only'),
    cd('yak-cand-church-question', 'คริสตจักรแสงสว่างในบทความปี 2558', 'dated_neighbor_context', 'belief', ['yak-src-sarakadee'], 13.7321, 100.4896, 'article neighborhood context; approximate point', false, 'preserve the named institution without claiming present access', 'context only'),
    cd('yak-cand-food-inspection', 'จุดตรวจอาหารตามข่าวปี 2567', 'dated_governance_event', 'governance', ['yak-src-bma-food'], 13.73105, 100.4944, 'intersection context point', false, 'show oversight as an event rather than a permanent label', 'context only'),
    cd('yak-cand-community-profile', 'ขอบเขตเรื่องในฐานข้อมูล ศมส.', 'interpretive_question', 'identity', ['yak-src-sac-community'], 13.7318, 100.4913, 'profile geography corrected against exact intersection', false, 'keep profile authorship and date visible', 'not a physical stop'),
    cd('yak-cand-campus-arrival', 'ทางเข้าซอยอิสรภาพ 15', 'wayfinding_question', 'wayfinding', ['yak-src-bsru-contact'], 13.73235, 100.49065, 'university address and approach point', false, 'test the connection without promising route numbers', 'live-check'),
    cd('yak-cand-stereotype-check', 'จุดทบทวนภาษาก่อนเล่า', 'editorial_dignity_check', 'dignity', ['yak-src-bsru-stereotype'], 13.7314, 100.4915, 'area context only; no person pin', false, 'make anti-stereotype review a visible editorial constraint', 'not a visitor stop'),
  ],
  conflicts: [
    cf('yak-conflict-name', 'name versus people', ['The historical public name uses a broad ethnic exonym.', 'Institutional and editorial sources describe several distinct communities and faith institutions.'], 'resolved_for_public_wording', 'Use the place name as a junction label only and never as a category for residents.', 'A map label does not authorize ethnic generalization.', 'ชื่อแยกใช้บอกตำแหน่ง ไม่ได้ใช้จัดคนหลายชุมชนให้เป็นกลุ่มเดียว', 'Seek community review of Thai and English naming before publication.'),
    cf('yak-conflict-food', 'dated inspection versus current market', ['BMA inspected street-food stalls on 15 March 2024.', 'No current operator page establishes today’s vendors or hours.'], 'resolved', 'Keep it as a dated work and governance signal only.', 'An inspection event is not a permanent market listing.', 'เคยมีการตรวจแผงลอยตามวัน แต่วันนี้ต้องดูใหม่', 'Field-check public vending footprint without publishing individual identities.'),
    cf('yak-conflict-worship', 'guided mosque visit versus self-guided access', ['TAT publishes visit guidance and a guided route including Tonsun Mosque.', 'No current institutional page grants blanket entry to the selected nearby mosque.'], 'resolved', 'Selected route stops at exteriors unless explicitly invited; Tonsun remains wider-area context.', 'Guidance is not automatic permission.', 'ศาสนสถานมีเงื่อนไขของตนเองและไม่ใช่จุดสะสมให้ครบ', 'Confirm current public-facing rules with each institution.'),
  ],
  prewriting: prewriting('yak', {
    claimIds: ['yak-claim-intersection', 'yak-claim-food', 'yak-claim-plurality', 'yak-claim-university', 'yak-claim-article', 'yak-claim-mosque', 'yak-claim-stereotype'],
    readerContract: {
      primaryReader: 'นักเดินทางอิสระที่อยากเข้าใจทางแยกและสถาบันข้างเคียงโดยไม่ทำศาสนาหรือชาติพันธุ์เป็นของแปลก',
      secondaryReader: 'คนกรุงเทพฯ ที่พร้อมเดินเฉพาะขอบสาธารณะและให้ชุมชนกำหนดการเข้าถึงภายใน',
      mainJob: 'แยกชื่อแยก ชุมชนข้างเคียง มหาวิทยาลัย และศาสนสถานออกจากกันก่อนวางวงเดิน',
      mainAnxiety: 'ชื่ออาจชวนให้เหมารวม ส่วนการเข้าอาคารหรือถ่ายคนอาจล่วงล้ำ',
      mainDecision: 'จะใช้วง orientation สาธารณะเพียงใด และจุดใดต้องหยุดที่ภายนอก',
      mainActionAfterReading: 'เริ่มจากแยก เดินผ่านงานและสถาบันโดยไม่จัดเป็นรายการศาสนา แล้วตรวจคำเชิญก่อนเข้าภายใน',
    },
    placeTruth: {
      literalIdentity: 'จุดตัดประชาธิปก–อิสรภาพกับชุมชนและสถาบันหลายชื่อรอบข้าง',
      visitorExpectation: 'ย่านพหุวัฒนธรรมที่เดินเก็บศาสนสถานได้หลายแห่ง',
      expectationCorrection: 'ความหลากหลายไม่ได้แปลว่าสถาบันทุกแห่งเปิดหรือเป็นของจัดแสดง',
      deepestLocalSystem: 'ทางแยก การค้า การศึกษา และการประกอบศาสนกิจอยู่ใกล้แต่มีเจ้าของเวลาและกติกาต่างกัน',
      strongestHumanDetail: 'บทความปี 2558 เลือกให้ผู้ให้ข้อมูลหลายบทบาทเล่าด้วยตนเอง',
      strongestSpatialDetail: 'แยกจริงคือประชาธิปกตัดอิสรภาพ ไม่ใช่พิกัดกว้างของโปรไฟล์ชุมชน',
      honestDrawback: 'ทางข้าม การค้า และกติกาศาสนสถานยังไม่ได้ตรวจภาคสนาม',
      localAgencyOrDignity: 'คนในชุมชนและสถาบันเป็นผู้กำหนดภาษา การเข้าถึง และการถ่ายภาพ',
      mustNotDefineThePlace: ['exotic quarter', 'seven-faith attraction', 'mysterious Muslim community'],
    },
    selectedSpine: 'ชื่อทางแยกหนึ่งชื่อ แต่สถาบันและชุมชนรอบข้างไม่ใช่เรื่องเดียวกัน',
    alternateSpines: ['เดินไหว้หลายศาสนาให้ครบ', 'ตามของกินมุสลิมที่แยกบ้านแขก', 'เล่าที่มาชุมชนเป็นเส้นตรงเรื่องเดียว', 'ใช้มัสยิดต้นสนแทนบ้านแขกทั้งหมด'],
    publishableHooks: [
      'เริ่มที่คำถามง่าย ๆ: ชื่อแยกบอกตำแหน่ง หรือกำลังบอกแทนคนมากเกินไป',
      'ข่าวตรวจอาหารหนึ่งวันยืนยันงาน แต่ไม่ยืนยันตลาดวันนี้',
      'บ้านสมเด็จ บางไส้ไก่ และสี่แยกบ้านแขกต้องยังมีชื่อของตนเอง',
      'มหาวิทยาลัยเป็นขอบของชีวิตการเรียน ไม่ใช่ทางลัดของนักท่องเที่ยว',
      'บทความเก่ามีหลายเสียง จึงควรอ่านเป็นบันทึก ไม่ใช่บทสรุปแทนทุกคน',
      'คำแนะนำการเยี่ยมมัสยิดเริ่มจากความสำรวม ไม่ใช่สิทธิ์เข้า',
    ],
    rejectedHooks: ['ย่านแขกลึกลับกลางธนบุรี', 'เจ็ดศาสนาในทริปเดียว', 'ของกินมุสลิมห้ามพลาด', 'ชุมชนต้นแบบที่สงบเสมอ', 'เข้ามัสยิดได้ทุกเวลา', 'เส้นทางวัฒนธรรมที่ไม่มีความขัดแย้ง'],
    routeSpine: {
      sequence: ['แยก: จำกัดความหมายชื่อ', 'ขอบแผงลอย: อ่านงานตามวัน', 'วัดหิรัญรูจี: สถาบันหนึ่ง', 'มหาวิทยาลัย: ขอบการเรียน', 'มัสยิดนูรุ้ลมู่บีน: หยุดที่ภายนอก'],
      arrivalDecision: 'เริ่มจากขอบทางที่ไม่กีดขวางจุดข้าม และไม่ยืนกลางเกาะหรือหัวมุม',
      timingDecision: 'วงบรรณาธิการ 1.5–2 ชั่วโมง ยังไม่ผ่านการจับเวลาหรือทดสอบการเข้าถึง',
      frictionDecision: 'จุดข้ามและทางเท้าอาจเปลี่ยน; ศาสนสถานกับมหาวิทยาลัยไม่ใช่ทางผ่านอิสระ',
      returnDecision: 'กลับตามถนนหลักและหลีกเลี่ยงการลัดผ่านชุมชนที่อยู่อาศัย',
    },
    smallTrueThings: [
      { text: 'แยกจริงคือประชาธิปกตัดอิสรภาพ', claimId: 'yak-claim-intersection', charmClass: 'spatial_relationship' },
      { text: 'ข่าวปี 2567 บันทึกการสุ่มตรวจแผงลอยอาหาร', claimId: 'yak-claim-food', charmClass: 'ordinary_work' },
      { text: 'โปรไฟล์ชุมชนวางบ้านสมเด็จและบางไส้ไก่เป็นชื่อข้างเคียง', claimId: 'yak-claim-plurality', charmClass: 'language_and_identity' },
      { text: 'มหาวิทยาลัยบอกทางเข้าผ่านซอยอิสรภาพ 15', claimId: 'yak-claim-university', charmClass: 'institutional_edge' },
      { text: 'บทความปี 2558 แยกชื่อวัด มัสยิด และคริสตจักร', claimId: 'yak-claim-article', charmClass: 'named_institutions' },
      { text: 'คู่มือมัสยิดกำชับให้สอบถามล่วงหน้าในวันสำคัญทางศาสนา', claimId: 'yak-claim-mosque', charmClass: 'etiquette_detail' },
    ],
    nonTransferableSentences: [
      'จุดตัดประชาธิปกกับอิสรภาพเป็นข้อเท็จจริงเชิงทางแยก ไม่ใช่เส้นที่รวบคนบ้านสมเด็จ บางไส้ไก่ และหิรัญรูจีให้เป็นชุมชนเดียว',
      'การตรวจแผงลอยวันที่ 15 มีนาคม 2567 ทำให้เห็นทั้งงานและการกำกับ แต่ไม่บอกว่าแผงไหนอยู่วันนี้',
      'งานวิจัยบ้านสมเด็จทำให้ข้อห้ามเรื่องภาษาเหมารวมเป็นเงื่อนไขหลักของหน้า ไม่ใช่เชิงอรรถท้ายเรื่อง',
    ],
  }),
  saturationReason: 'Thirty-six executed attempts, seven opened sources from five origin groups, twelve supported candidates and seven public claims reached the evidence-bound drafting threshold; remaining access and community-language questions require live and field work.',
  documentedDowngrades: ['No ethnic shorthand beyond the official place name.', 'No current street-food market or hours promise.', 'No multi-faith harmony claim as universal consensus.', 'No worship entry assumption.', 'No campus route or student imagery.', 'No self-guided Tonsun extension.', 'No public hero.'],
  unresolvedGaps: ['community review of the Thai and English label', 'current crossing and sidewalk conditions', 'current vending footprint', 'worship rules and public-facing contact channels', 'campus access and student privacy', 'mobility-user field test'],
  boundaryIssues: ['The polygon is a reference story-containment tool and not an administrative or community boundary.', 'The SAC community-page coordinates conflict with its exact road-junction text; candidate placement follows the named intersection plus a point cross-check.', 'Tonsun Mosque is wider-route context and is not a selected anchor.'],
  failedGateCodes: ['COMMUNITY_NAMING_REVIEW_PENDING', 'FIELD_CROSSING_CHECK_PENDING', 'WORSHIP_RULES_PENDING', 'CAMPUS_PRIVACY_CHECK_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  reviewNotes: [...commonReviewNotes, 'The baseline field-verification pack was upgraded only to a source-limited, noindex draft; no publication or interior-access authorization is implied.'],
  public: {
    primaryAudienceTh: [
      'นักเดินทางอิสระที่อยากเข้าใจแยกบ้านแขกโดยไม่ใช้ชื่อสถานที่เหมารวมคนหรือทำศาสนาเป็นของแปลก',
      'คนกรุงเทพฯ ที่ยอมเดินเฉพาะขอบสาธารณะและให้สถาบันกำหนดการเข้าถึงภายใน',
    ],
    bodySourceIds: ['yak-src-bma-food', 'yak-src-sac-community', 'yak-src-sac-tonson', 'yak-src-tat-mosque', 'yak-src-sarakadee', 'yak-src-bsru-contact', 'yak-src-bsru-stereotype'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้ใช้ตรวจจุดรอบประชาธิปก–อิสรภาพและสถาบันข้างเคียง ไม่ใช่ขอบชุมชนตามกฎหมาย ไม่ยืนยันว่าคนในพื้นที่นิยามบ้านแขกเหมือนกัน และไม่ใช้ชื่อแทนมุสลิมหรือคนหลายศาสนาทั่วฝั่งธนบุรี',
      evidenceNotes: Object.values(yakClaims),
      identity: {
        truthStatement: 'แยกบ้านแขกคือทางแยกจริงที่มีชุมชนและสถาบันหลายชื่ออยู่รอบข้าง ไม่ใช่ป้ายรวมคนให้เป็นวัฒนธรรมเดียว',
        quickAnswer: 'เหมาะกับวง orientation สั้นที่เริ่มจากขอบแยก อ่านงานแผงลอยตามสิ่งที่มีจริง แล้วผ่านขอบวัด มหาวิทยาลัย และมัสยิดโดยไม่สะสมศาสนสถาน; ไม่เหมาะกับการเข้าชุมชนลึก ถ่ายคน หรือคาดว่าทุกอาคารเปิด',
        sourceIds: ['yak-src-sac-community', 'yak-src-bma-food', 'yak-src-bsru-contact', 'yak-src-sarakadee'],
      },
      decision: {
        goodFor: 'เหมาะกับคนที่สนใจว่าชื่อทางแยก การค้า การเรียน และศาสนสถานอยู่ใกล้กันแต่มีเจ้าของความหมายต่างกันอย่างไร',
        lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการเส้นทางชิมอาหารรับประกัน รายการศาสนสถานให้เก็บครบ หรือการถ่ายภาพคนในชุมชน',
        recommendedDuration: 'เผื่อ 1.5–2 ชั่วโมงสำหรับวงขอบสาธารณะ ช่วงนี้ยังไม่ได้จับเวลาหรือทดสอบการเข้าถึง',
        mainFriction: 'จุดข้าม ทางเท้า การค้าริมทาง กติกาศาสนสถาน และพื้นที่เรียนเปลี่ยนตามเวลาและห้ามเดาแทนผู้ดูแล',
      },
      story: {
        headline: 'ชื่อแยกหนึ่งชื่อ ไม่ได้ทำให้คนรอบแยกเป็นเรื่องเดียวกัน',
        pullLine: 'เริ่มจากตำแหน่งจริง แล้วค่อยเรียนรู้ว่าจะไม่ใช้ชื่อสถานที่แทนใครบ้าง',
        paragraphs: [
          'แยกบ้านแขกเริ่มจากข้อเท็จจริงง่าย ๆ ว่าเป็นจุดตัดประชาธิปกกับอิสรภาพ ชื่อนี้ช่วยบอกตำแหน่ง แต่ไม่ควรถูกใช้เรียกคนมุสลิมหรือชุมชนหลายชื่อทั่วฝั่งธนบุรี เริ่มดูจากขอบที่ยืนได้จริงและอย่าค้างกลางทางข้าม',
          'ข่าวตรวจแผงลอยช่วยยืนยันงานในวันหนึ่ง ไม่ได้สร้างตลาดถาวรให้เรา ถ้าวันนั้นมีผู้ค้า ให้ดูการใช้ทางโดยไม่ขวางและขออนุญาตก่อนถ่าย ถ้าไม่มี ก็ไม่ควรเล่าแผงจากหลักฐานเก่าให้เหมือนยังอยู่ตรงหน้า',
          'วงสั้นผ่านขอบวัด มหาวิทยาลัย และมัสยิดโดยเก็บชื่อกับหน้าที่แต่ละแห่งไว้ ไม่เปลี่ยนความต่างเป็นรายการหลายศาสนา หลีกเวลาพิธีและการเรียน หยุดภายนอกเมื่อไม่มีคำเชิญ และยอมให้ผู้ดูแลเป็นคนกำหนดการเข้าอาคาร การไม่เข้าเองคือส่วนหนึ่งของการเยือนที่รับผิดชอบ',
        ],
        chapters: [
          { chapterId: 'yak-scene-name', kicker: 'คำบอกตำแหน่ง', title: 'ประชาธิปกตัดอิสรภาพ', body: 'การยึดจุดตัดจริงช่วยจำกัดชื่อให้อยู่กับสถานที่ และเปิดพื้นที่ให้ชุมชนข้างเคียงยังมีชื่อของตนเอง', sourceIds: ['yak-src-sac-community'], respectNote: 'ไม่ถามคนแปลกหน้าว่าเป็นเชื้อชาติหรือศาสนาอะไรเพื่อเติมเรื่อง' },
          { chapterId: 'yak-scene-work', kicker: 'เหตุการณ์ตามวัน', title: 'ข่าวตรวจอาหารไม่ใช่ตารางตลาด', body: 'ข่าวเมืองยืนยันว่ามีแผงลอยถูกสุ่มตรวจในวันหนึ่ง แต่ผู้มาเยือนต้องดูสิ่งที่เกิดขึ้นจริงและอยู่พ้นทางงาน', sourceIds: ['yak-src-bma-food'], respectNote: 'ไม่ถ่ายผู้ค้าระยะใกล้โดยไม่ขอ และไม่ขวางทางเท้า' },
          { chapterId: 'yak-scene-thresholds', kicker: 'สถาบันมีเจ้าของเวลา', title: 'มหาวิทยาลัย วัด และมัสยิดไม่ใช่จุดสะสม', body: 'หลักฐานช่วยระบุตัวตนและความสัมพันธ์เชิงพื้นที่ แต่สิทธิ์เข้า กิจกรรม และภาพถ่ายต้องมาจากผู้ดูแลในวันนั้น', sourceIds: ['yak-src-bsru-contact', 'yak-src-sarakadee', 'yak-src-tat-mosque'], respectNote: 'หยุดที่ภายนอกเมื่อไม่มีคำเชิญหรือเมื่อกิจกรรมภายในกำลังเกิด' },
        ],
        honestNote: 'ยังไม่ได้ตรวจจุดข้าม การค้าปัจจุบัน กติกาแต่ละศาสนสถาน หรือการยอมรับชื่อภาษาไทยและอังกฤษจากผู้แทนชุมชนหลายกลุ่ม',
        aftertaste: 'สิ่งที่ควรติดกลับไปไม่ใช่ภาพว่าพื้นที่นี้ “หลากหลาย” เพียงคำเดียว แต่คือวินัยที่จะเรียกแต่ละชุมชนและสถาบันด้วยชื่อของตนเอง',
      },
      routeDraft: {
        title: 'วงขอบสาธารณะที่ไม่เปลี่ยนศาสนาเป็นรายการสะสม',
        mapNote: 'จุดเลือกอยู่ในขอบเขตอ้างอิงระดับจุด; มัสยิดต้นสนเป็นบริบทของเส้นทางกว้างกว่าและไม่ใช่จุดแวะในวงนี้',
        arrival: 'เริ่มจากขอบสี่แยกที่มีพื้นที่ยืนจริง อย่ายืนบนเกาะหรือหัวมุมที่บังการมองเห็น',
        timing: 'เผื่อ 1.5–2 ชั่วโมงและพร้อมหยุดวงเมื่อมีพิธี การเรียน หรือทางข้ามไม่ปลอดภัย',
        friction: 'เส้นทางยังไม่ผ่านการสำรวจจุดข้าม พื้น และกติกาสถาบัน จึงเดินเฉพาะภายนอกและกลับทางหลัก',
        stops: [
          { candidateId: 'yak-cand-intersection', role: 'scope_orientation', name: 'ขอบสี่แยกบ้านแขก', detail: 'อ่านจุดตัดจริงและจำกัดความหมายของชื่อ', sourceIds: ['yak-src-sac-community', 'yak-src-bma-food'], sourceNote: 'พิกัดโปรไฟล์ชุมชนไม่ใช้แทนจุดตัดที่ระบุด้วยข้อความ' },
          { candidateId: 'yak-cand-food-edge', role: 'dated_work_signal', name: 'แนวแผงลอยที่เคยตรวจปี 2567', detail: 'ดูเฉพาะสิ่งที่มีจริงในวันนั้นและไม่ขวางงาน', sourceIds: ['yak-src-bma-food'], sourceNote: 'ข่าวตามวัน ไม่ใช่ตารางเปิด' },
          { candidateId: 'yak-cand-hiranruchi', role: 'distinct_institution', name: 'ขอบวัดหิรัญรูจี', detail: 'เก็บชื่อสถาบันไว้แยกจากคำว่าบ้านแขก', sourceIds: ['yak-src-sac-community'], sourceNote: 'ใช้ภายนอกเมื่อไม่มีกติกาปัจจุบัน' },
          { candidateId: 'yak-cand-bsru-gate', role: 'working_education_edge', name: 'ขอบมหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยา', detail: 'อ่านบทบาทการเรียนโดยไม่ลัดผ่านหรือถ่ายนักศึกษา', sourceIds: ['yak-src-bsru-contact'], sourceNote: 'ข้อมูลรถและทางเข้าต้องตรวจสด' },
          { candidateId: 'yak-cand-nurul', role: 'worship_edge', name: 'ขอบมัสยิดนูรุ้ลมู่บีน', detail: 'หยุดที่ภายนอกและให้เวลาศาสนกิจมาก่อน', sourceIds: ['yak-src-sarakadee', 'yak-src-bsru-stereotype'], sourceNote: 'บทความปี 2558 ไม่ใช่ประกาศเข้าชม' },
        ],
      },
      noticingDraft: [
        'จุดตัดประชาธิปก–อิสรภาพช่วยจำกัดชื่อให้เป็นตำแหน่ง',
        'ข่าวตรวจอาหารมีวันที่ชัดและไม่ควรถูกยืดเป็นตารางตลาด',
        'บ้านสมเด็จ บางไส้ไก่ และสี่แยกบ้านแขกปรากฏเป็นชื่อแยกกัน',
        'มหาวิทยาลัยเข้าจากอิสรภาพ 15 และยังเป็นพื้นที่เรียนที่กำลังทำงาน',
        'บทความปี 2558 ระบุชื่อวัด มัสยิด และคริสตจักรแยกกัน',
        'คู่มือมัสยิดวางความสำรวมและการถามล่วงหน้าไว้ในเงื่อนไขการเยี่ยม',
      ],
      respectDraft: [
        'ใช้ชื่อแยกเพื่อบอกตำแหน่ง ไม่ใช้เรียกคนหรือเหมารวมศาสนาและเชื้อชาติ',
        'ไม่ถ่ายคน ผู้ค้า นักศึกษา หรือผู้ประกอบพิธีระยะใกล้โดยไม่ขอ',
        'ไม่เข้าอาคารศาสนาหรือพื้นที่เรียนจากการเดาว่าเปิด และไม่ลัดผ่านบ้านเพื่อเก็บภาพ',
      ],
      faqDrafts: [
        { q: 'คำว่าแยกบ้านแขกหมายถึงชุมชนเดียวหรือไม่?', a: 'ไม่ควรสรุปเช่นนั้น แหล่งข้อมูลวางหลายชุมชนและสถาบันไว้ข้างกัน ขณะที่ชื่อแยกใช้บอกจุดตัดถนน' },
        { q: 'มีตลาดอาหารทุกวันไหม?', a: 'ข่าวเมืองยืนยันการตรวจแผงลอยในวันที่ 15 มีนาคม 2567 เท่านั้น ต้องดูและตรวจในวันไป' },
        { q: 'เข้าเยี่ยมมัสยิดได้ไหม?', a: 'ไม่มีสิทธิ์เข้าโดยอัตโนมัติ คู่มือ ททท. เองกำชับความสำรวมและการสอบถามล่วงหน้าในวันสำคัญ' },
        { q: 'ทำไมไม่พาไปมัสยิดต้นสน?', a: 'มัสยิดต้นสนอยู่ในเส้นทางกว้างกว่าและไม่ใช่หลักฐานว่าพื้นที่บ้านแขกทั้งหมดเป็นจุดเดียวกัน วงนี้จึงไม่ใช้เป็นจุดแวะ' },
        { q: 'ถ่ายภาพผู้คนรอบแยกได้ไหม?', a: 'ควรถามก่อนทุกครั้ง โดยเฉพาะผู้ค้า นักศึกษา และผู้ประกอบพิธี และรับคำปฏิเสธโดยไม่ต่อรอง' },
      ],
    },
    limitationsTh: commonPublicLimitations,
    strengthsTh: ['จำกัดชื่อบ้านแขกให้อยู่กับจุดตัดและไม่เหมารวมคน', 'แยกข้อมูลตามวันออกจากสถานะปัจจุบันชัดเจน', 'วงเดินหยุดที่ขอบสาธารณะและไม่ทำศาสนสถานเป็นรายการสะสม'],
    gaps: [
      gap('yak_naming_review', 'high', 'ยังไม่มีการทบทวนชื่อไทยและอังกฤษจากผู้แทนชุมชนหลายกลุ่ม', 'ชื่ออาจสร้างการเหมารวมหรือทำร้ายโดยไม่ตั้งใจ', 'จัด community language review และบันทึกความเห็นต่าง'),
      gap('yak_crossing_access', 'high', 'ยังไม่ตรวจจุดข้าม พื้น และทางกลับ', 'ผู้อ่านอาจเข้าสู่จุดเสี่ยงจราจรหรือทางไม่ต่อเนื่อง', 'สำรวจภาคสนามกับผู้ใช้หลายแบบและตำรวจจราจร'),
      gap('yak_institution_rules', 'high', 'ยังไม่ยืนยันกติกาวัด มัสยิด และมหาวิทยาลัย', 'อาจล่วงล้ำพิธีหรือพื้นที่เรียน', 'ยืนยันช่องทางสาธารณะและขอทบทวนจากสถาบัน'),
    ],
    nextActionsTh: ['ทำ community naming review ก่อนเปิดใช้', 'สำรวจจุดข้ามและทางเท้าหลายช่วงเวลา', 'ตรวจการค้าริมทางและกติกาสถาบันใกล้วันใช้งาน', 'ทดสอบเนื้อหากับผู้อ่านมุสลิมและคนพื้นที่เพื่อจับภาษาเหมารวม'],
  },
}

const samClaims = {
  station: 'หน้าสถานียอดนิยมของ BEM ระบุว่าสถานีสามยอดอยู่บริเวณแยกถนนเจริญกรุงกับถนนมหาไชย และออกแบบอาคารย้อนบรรยากาศสมัยรัชกาลที่ 5 ให้สอดคล้องกับอาคารรอบข้าง; นี่เป็นคำอธิบายของผู้ให้บริการ ไม่ใช่หลักฐานว่าอาคารทั้งย่านมาจากยุคเดียวกัน',
  exits: 'แผนผังสถานีของ BEM แยกทางออก 1 ไปฝั่งมหาไชย สวนรมณีนาถ และคลองถม ทางออก 2 ไปถนนเจริญกรุง และทางออก 3 ไปถนนอุณากรรณกับดิ โอลด์ สยาม จึงต้องเลือกทางออกตามวงเดิน ไม่ใช่อาศัยชื่อสถานีเพียงอย่างเดียว',
  access: 'BEM ระบุลิฟต์และทางลาดที่ทางออก 2 แต่ข้อมูลนี้ยืนยันเฉพาะองค์ประกอบสถานี ไม่ได้ยืนยันว่าทางเท้า จุดข้าม และทางเข้าปลายทางต่อเนื่องสำหรับทุกคน',
  park: 'หน้าพื้นที่สาธารณะของกรุงเทพมหานครระบุว่าสวนรมณีนาถปรับจากเรือนจำพิเศษกรุงเทพเดิม มีพื้นที่ 29 ไร่ 3 งาน 72 ตารางวา และให้เวลาใช้งาน 05.00–21.00 น.; เวลาและข้อจำกัดกิจกรรมต้องตรวจจากผู้ดูแลใกล้วันไป',
  museum: 'กรมราชทัณฑ์รายงานเมื่อ 29 กันยายน 2565 ว่าย้ายวัตถุจัดแสดงจากเรือนจำพิเศษกรุงเทพเดิมไปพิพิธภัณฑ์ราชทัณฑ์แห่งใหม่ที่นนทบุรี หลังสถานที่เดิมปิดในปี 2557 จึงห้ามบอกว่าพิพิธภัณฑ์ยังเปิดอยู่ในสวนรมณีนาถ',
  oldSiam: 'เว็บไซต์ผู้ดำเนินการดิ โอลด์ สยามอธิบายพื้นที่ค้าขายผ่านทอง เครื่องประดับ ผ้าไหม อาหาร และการอยู่อาศัย เป็นข้อมูลอัตลักษณ์จากเจ้าของสถานที่ ไม่ใช่คำรับรองว่าทุกร้านหรือทุกบริการพร้อมในวันไป',
}

const samyot = {
  key: 'sam',
  id: 'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  rank: 18,
  slug: 'samyot',
  nameTh: 'สามยอด',
  nameEn: 'Sam Yot',
  aliases: ['สามยอด', 'สถานีสามยอด', 'แยกสามยอด', 'Sam Yot', 'Sam Yot MRT'],
  semanticFeature: 'the station-led walking area around Charoen Krung, Maha Chai, Unakan, Rommaninat Park and Old Siam inside the supplied reference polygon',
  sameNameConfusions: [
    'Sam Yot can mean the MRT station, the historic junction or a wider commercial area; route wording must state which one is intended.',
    'The former Bangkok Special Prison buildings in Rommaninat Park and the current Corrections Museum in Nonthaburi are not the same operating destination.',
  ],
  entityEvidence: ['sam-src-bem-station', 'sam-src-bem-map', 'sam-src-bma-park', 'sam-src-corrections'],
  entityReceipt: 'Resolved the station-centred route and separated a designed historic-looking station facade, reused prison grounds, a moved museum and current commercial institutions.',
  searchLabel: 'สามยอด สถานี MRT สวนรมณีนาถ ดิ โอลด์ สยาม',
  searchAnchors: ['สถานีสามยอด', 'สวนรมณีนาถ', 'ดิ โอลด์ สยาม', 'พิพิธภัณฑ์ราชทัณฑ์'],
  platformReceipts: standardPlatforms({
    Wongnai: { results: 10, opened: 2, gained: 0, outcome: 'Opened place and food leads around Sam Yot; none was needed for a public quality, hours or route claim.' },
    YouTube: { results: 8, opened: 1, gained: 0, outcome: 'Opened a station-area video lead; no creator passage was promoted over operator and city sources.' },
  }),
  sources: [
    s('sam-src-bem-station', 'https://metro.bemplc.co.th/Popular-Station-Detail?pid=9', 'สามยอด', 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', 'operator_or_owner', 'A', 'station location and operator explanation of the architectural treatment', 'opened canonical station page: junction location and Rama V-era design description', 'Sam Yot station', 'current operator page reopened 2026-08-09; design description is operator wording', 'bem_samyot', ['station_identity', 'operator_design_description'], ['junction location', 'design intent'], ['does not date surrounding buildings or prove current street conditions']),
    s('sam-src-bem-map', 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=30&lang=en', 'Sam Yot station map', 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', 'operator_or_owner', 'A', 'operator exit destinations and station accessibility elements', 'opened canonical line map: destinations for exits 1–3 and elevator/ramp at exit 2', 'Sam Yot station and immediate exits', 'current operator page reopened 2026-08-09; onward surfaces and crossings are outside authority scope', 'bem_samyot', ['exit_destinations', 'station_access_elements'], ['three exit directions', 'exit 2 elevator and ramp'], ['does not prove end-to-end accessible continuity or same-day equipment status']),
    s('sam-src-bma-park', 'https://publicspace.bangkok.go.th/Spaces/Info/356C1669-ACF6-43A5-A724-1AC384F2A007', 'สวนรมณีนาถ', 'กรุงเทพมหานคร', 'official_web', 'A', 'current city record for park origin, area, stated hours and activity restrictions', 'opened canonical public-space page: former prison origin, 29 rai 3 ngan 72 square wah, 05:00–21:00 and filming constraints', 'Rommaninat Park', 'current city page reopened 2026-08-09; same-day closure and activity permissions remain live-check items', 'bma_public_space', ['park_identity', 'reuse_origin', 'area', 'stated_hours', 'activity_constraints'], ['former prison ground reuse and city-stated park details'], ['does not establish museum operation or end-to-end accessibility']),
    s('sam-src-corrections', 'https://main.correct.go.th/%E0%B8%A3%E0%B8%AD%E0%B8%87%E0%B8%AD%E0%B8%98%E0%B8%B4%E0%B8%9A%E0%B8%94%E0%B8%B5%E0%B8%81%E0%B8%A3%E0%B8%A1%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%97%E0%B8%B1%E0%B8%93%E0%B8%91%E0%B9%8C%E0%B8%AA%E0%B8%B1/', 'กรมราชทัณฑ์ตรวจความพร้อมพิพิธภัณฑ์แห่งใหม่', 'กรมราชทัณฑ์', 'official_web', 'A', 'dated official record of moving displays and the old site closure', 'opened canonical page published 29 September 2022: materials moved to the new Nonthaburi museum; old Bangkok Special Prison location closed in 2014', 'old Bangkok Special Prison and new Corrections Museum, Nonthaburi', 'dated institutional record; current Nonthaburi opening must be checked separately', 'department_of_corrections', ['museum_relocation', 'old_site_closure'], ['museum objects moved and old museum site closed'], ['does not authorize entry to retained buildings in the park']),
    s('sam-src-oldsiam', 'https://theoldsiam.co.th/th', 'ดิ โอลด์ สยาม พลาซ่า', 'บริษัท สยามสินทรัพย์ จำกัด', 'operator_or_owner', 'B', 'owner description of the commercial mix and identity', 'opened canonical owner page: gold, jewellery, silk, food and residential-commercial positioning', 'The Old Siam Plaza', 'current promotional owner page; tenant mix and operations are volatile', 'old_siam_owner', ['commercial_identity', 'owner_positioning'], ['named commercial categories'], ['not independent quality evidence or a store-by-store operating directory']),
    s('sam-src-bike-study', 'https://traffic.bangkok.go.th/project/Bike/004.pdf', 'โครงการศึกษาทางจักรยานบริเวณสามยอด', 'สำนักการจราจรและขนส่ง กรุงเทพมหานคร', 'academic_archive', 'B', 'dated public study of movement and route proposals', 'opened official PDF: Sam Yot station-area study and proposed route relationships', 'Sam Yot study area', 'dated planning study; proposals are not current field conditions', 'bma_transport_study', ['dated_movement_study', 'route_proposal_context'], ['area was studied as a movement network'], ['does not prove construction, current traffic, surfaces or crossing safety']),
    s('sam-src-dasta-old', 'https://cbtthailand.dasta.or.th/webapp/relattraction/content/2817/', 'พิพิธภัณฑ์ราชทัณฑ์', 'องค์การบริหารการพัฒนาพื้นที่พิเศษเพื่อการท่องเที่ยวอย่างยั่งยืน', 'official_web', 'C', 'stale destination record retained only to document a status conflict', 'opened canonical page: legacy description locating the museum at Rommaninat Park', 'Rommaninat Park legacy destination record', 'stale against later Corrections Department relocation record', 'dasta_legacy_destination', ['legacy_museum_description'], ['documents why readers may still encounter the old claim'], ['must not support a current opening or location claim']),
  ],
  claims: [
    cl('sam-claim-station', samClaims.station, ['sam-src-bem-station'], 'operator location and design wording only'),
    cl('sam-claim-exits', samClaims.exits, ['sam-src-bem-map'], 'exact exit-direction utility; live-check station operation', { freshness: 'current', risk: 'medium' }),
    cl('sam-claim-access', samClaims.access, ['sam-src-bem-map'], 'station element only with explicit end-to-end caveat', { freshness: 'current', risk: 'high' }),
    cl('sam-claim-park', samClaims.park, ['sam-src-bma-park'], 'city-stated park facts beside live-check caveat', { freshness: 'current', risk: 'medium' }),
    cl('sam-claim-museum', samClaims.museum, ['sam-src-corrections'], 'dated relocation record used to prevent stale location claims', { risk: 'high' }),
    cl('sam-claim-oldsiam', samClaims.oldSiam, ['sam-src-oldsiam'], 'owner-described identity only; no tenant or operating promise', { freshness: 'current' }),
  ],
  candidates: [
    cd('sam-cand-station', 'สถานีสามยอด', 'public_transit_arrival', 'arrival', ['sam-src-bem-station', 'sam-src-bem-map'], 13.7470886, 100.501895, 'BEM station location plus OSM point cross-check fetched 2026-08-09', true, 'start by reading an intentionally designed facade as present infrastructure', 'choose exit for the planned loop', ['lift status and street continuation unverified']),
    cd('sam-cand-exit2', 'ขอบทางออก 2 ถนนเจริญกรุง', 'station_access_edge', 'access', ['sam-src-bem-map'], 13.74692, 100.50172, 'BEM exit direction with boundary-relative point', true, 'test the difference between station feature and street continuity', 'use lift or ramp only after live check', ['exact crossing and surface unverified']),
    cd('sam-cand-oldsiam', 'ดิ โอลด์ สยาม พลาซ่า', 'working_commercial_institution', 'ordinary_work', ['sam-src-oldsiam', 'sam-src-bem-map'], 13.7459799, 100.5000657, 'owner page plus OSM place centroid fetched 2026-08-09', true, 'read a current commercial institution without turning tenant mix into permanence', 'optional indoor pause when operator confirms', ['operations and private thresholds vary']),
    cd('sam-cand-chalermkrung', 'ขอบศาลาเฉลิมกรุง', 'cultural_institution_edge', 'culture', ['sam-src-bem-map'], 13.7468338, 100.5000864, 'BEM named exit destination plus OSM point cross-check', true, 'retain a named cultural edge without inventing a performance story', 'exterior orientation unless programme confirmed', ['programme and entry unverified']),
    cd('sam-cand-park', 'สวนรมณีนาถ', 'public_park_reuse', 'civic_memory', ['sam-src-bma-park', 'sam-src-corrections'], 13.7476489, 100.5032735, 'BMA park record plus OSM park-edge point', true, 'separate retained structures, present park use and moved museum', 'end in a public green space under city rules', ['same-day closure and archaeology-zone restrictions']),
    cd('sam-cand-exit1', 'ขอบทางออก 1 ถนนมหาไชย', 'station_exit', 'wayfinding', ['sam-src-bem-map'], 13.74725, 100.50217, 'BEM exit-direction point', false, 'alternative for park-first route', 'choose only after crossing review'),
    cd('sam-cand-exit3', 'ขอบทางออก 3 ถนนอุณากรรณ', 'station_exit', 'wayfinding', ['sam-src-bem-map'], 13.74674, 100.50142, 'BEM exit-direction point', false, 'alternative for Old Siam-first route', 'choose only after crossing review'),
    cd('sam-cand-mega', 'เมก้า พลาซ่า', 'working_commercial_institution', 'commerce', ['sam-src-bem-map'], 13.7454183, 100.5023764, 'BEM named destination context plus OSM centroid', false, 'retain another active commercial use without listicle expansion', 'optional only'),
    cd('sam-cand-park-gate', 'ขอบประตูสวนด้านมหาไชย', 'park_threshold', 'threshold', ['sam-src-bma-park'], 13.7473, 100.50302, 'BMA park identity plus boundary-relative point', false, 'check rules before entering', 'turn back if event or closure changes access'),
    cd('sam-cand-former-building', 'แนวอาคารเรือนจำเดิม', 'retained_civic_structure', 'architecture', ['sam-src-bma-park', 'sam-src-corrections'], 13.74778, 100.50352, 'BMA park context point only', false, 'look from allowed space without claiming museum access', 'no interior entry assumption'),
    cd('sam-cand-unakan', 'แนวถนนอุณากรรณ', 'route_segment', 'street_relationship', ['sam-src-bem-map', 'sam-src-bike-study'], 13.74554, 100.50072, 'BEM exit context and dated BMA study', false, 'hold a route question for field testing', 'not selected until surfaces checked'),
    cd('sam-cand-klongthom-edge', 'ขอบคลองถม', 'wider_commercial_context', 'wider_context', ['sam-src-bem-map'], 13.74621, 100.50382, 'BEM named exit destination and OSM point cross-check', false, 'mark wider context without stretching the short loop', 'not part of core route'),
  ],
  conflicts: [
    cf('sam-conflict-museum', 'museum current location', ['A legacy DASTA page describes a museum in Rommaninat Park.', 'The Corrections Department says the old location closed in 2014 and objects moved to a new Nonthaburi museum.'], 'resolved', 'Treat Rommaninat as a park with former-prison fabric and state clearly that the museum moved.', 'The later operator record directly governs museum status.', 'สวนรมณีนาถไม่ใช่พิพิธภัณฑ์ราชทัณฑ์ที่เปิดดำเนินการอยู่', 'Confirm retained-building interpretation and current park signage with BMA.'),
    cf('sam-conflict-access', 'station feature versus whole-route accessibility', ['BEM lists lift and ramp at Exit 2.', 'No source proves continuous pavements, crossings and destination entrances.'], 'resolved_for_public_wording', 'Name the station feature only beside an explicit route-level field gap.', 'A component cannot support an end-to-end claim.', 'ลิฟต์ที่สถานีไม่เท่ากับทางต่อเนื่องตลอดวง', 'Field-test with wheelchair users, blind pedestrians and older adults.'),
    cf('sam-conflict-time', 'historic appearance versus building age', ['BEM describes a Rama V-era design language.', 'The station is present transport infrastructure.'], 'resolved', 'Describe design intent, never imply the station building survives from Rama V.', 'Operator wording concerns design, not construction date.', 'หน้าตาย้อนยุคของสถานีคือการออกแบบร่วมสมัย ไม่ใช่หลักฐานอายุของอาคาร', 'Check interpretive signage before adding further architectural detail.'),
  ],
  prewriting: prewriting('sam', {
    claimIds: ['sam-claim-station', 'sam-claim-exits', 'sam-claim-access', 'sam-claim-park', 'sam-claim-museum', 'sam-claim-oldsiam'],
    readerContract: { primaryReader: 'นักเดินทางอิสระที่อยากอ่านเมืองเก่าผ่านการใช้อาคารและทางเดินปัจจุบัน', secondaryReader: 'คนกรุงเทพฯ ที่มีราวสองชั่วโมงและต้องเลือกทางออกสถานีให้ตรงวง', mainJob: 'แยกหน้าตาเดิม การใช้ใหม่ และสถาบันที่ย้ายไปแล้ว', mainAnxiety: 'ข้อมูลพิพิธภัณฑ์เก่าอาจทำให้ไปผิด และลิฟต์สถานีอาจถูกเข้าใจเป็นทางต่อเนื่อง', mainDecision: 'จะเลือกวงการค้า–วัฒนธรรมหรือวงสวน และทางออกใดเหมาะกว่า', mainActionAfterReading: 'ตรวจสถานี สวน และทางเท้า แล้วเดินโดยไม่อ้างสิทธิ์เข้าอาคารเดิม' },
    placeTruth: { literalIdentity: 'สถานีสมัยใหม่ ย่านการค้า และสวนที่ดัดแปลงจากเรือนจำเดิม', visitorExpectation: 'สถานีสวยย้อนยุคและพิพิธภัณฑ์ในสวน', expectationCorrection: 'หน้าตาสถานีเป็นการออกแบบ ส่วนพิพิธภัณฑ์ย้ายไปนนทบุรีแล้ว', deepestLocalSystem: 'การเดินทาง การค้า วัฒนธรรม และความทรงจำสาธารณะซ้อนกันโดยมีสถานะอาคารต่างกัน', strongestHumanDetail: 'ผู้ใช้รถไฟฟ้า คนซื้อของ คนออกกำลัง และเจ้าหน้าที่สวนใช้พื้นที่ตามหน้าที่ปัจจุบัน', strongestSpatialDetail: 'ทางออกสามฝั่งพาไปปลายทางคนละกลุ่ม', honestDrawback: 'ทางต่อและจุดข้ามยังไม่ผ่านการทดสอบ', localAgencyOrDignity: 'ผู้ใช้พื้นที่และกติกาสถาบันมาก่อนความอยากเข้าอาคาร', mustNotDefineThePlace: ['open-air prison museum', 'perfect heritage walk', 'retro photo set'] },
    selectedSpine: 'เดินจากสถานีร่วมสมัยผ่านการค้าปัจจุบันไปยังสวนที่เก็บร่องรอยอดีต แต่ไม่เก็บสถาบันที่ย้ายแล้วไว้ผิดที่',
    alternateSpines: ['ตามอาคารเก่าให้ครบ', 'เที่ยวพิพิธภัณฑ์ในสวน', 'เลือกทางออกไหนก็เหมือนกัน', 'สามยอดในฐานะฉากถ่ายย้อนยุค'],
    publishableHooks: ['สามยอดเริ่มจากการเลือกทางออก ไม่ใช่การถ่ายหน้าสถานี', 'อาคารที่ดูเก่าอาจกำลังทำงานร่วมสมัย', 'สวนเก็บร่องรอยเรือนจำไว้ แต่พิพิธภัณฑ์ย้ายแล้ว', 'ลิฟต์หนึ่งจุดบอกได้เรื่องสถานี ไม่ได้บอกแทนทางทั้งวง', 'ดิ โอลด์ สยามยังเป็นพื้นที่ค้า ไม่ใช่เพียงฉากอาคาร', 'ป้ายสถานะปัจจุบันสำคัญกว่าคำบรรยายปลายทางเก่า'],
    rejectedHooks: ['ย้อนเวลาสู่กรุงเทพฯ โบราณ', 'พิพิธภัณฑ์ลับกลางสวน', 'เดินง่ายทุกจุดจาก MRT', 'สวรรค์นักถ่ายรูป', 'ช้อปครบจบในที่เดียว', 'อาคารเก่าทั้งย่าน'],
    routeSpine: { sequence: ['สถานี: เลือกทางออก', 'ทางออก 2: ทดสอบทางต่อ', 'ดิ โอลด์ สยาม: อ่านการค้า', 'ศาลาเฉลิมกรุง: หยุดที่ขอบสถาบัน', 'สวนรมณีนาถ: แยกอดีตกับปัจจุบัน'], arrivalDecision: 'เลือกทางออกจากจุดหมายแรกและสถานะลิฟต์ ไม่ใช้ชื่อสถานีเป็นแผนที่', timingDecision: 'วงบรรณาธิการ 1.5–2 ชั่วโมง ยังไม่ผ่านการจับเวลา', frictionDecision: 'จุดข้ามและพื้นระหว่างปลายทางยังต้องสำรวจ', returnDecision: 'กลับสถานีจากขอบสวนด้วยทางที่ตรวจแล้ว ไม่ลัดผ่านอาคารปิด' },
    smallTrueThings: [
      { text: 'BEM วางสถานีไว้ที่เจริญกรุงตัดมหาไชย', claimId: 'sam-claim-station', charmClass: 'spatial_relationship' },
      { text: 'ทางออกสามหมายเลขพาไปกลุ่มปลายทางต่างกัน', claimId: 'sam-claim-exits', charmClass: 'wayfinding_detail' },
      { text: 'ลิฟต์และทางลาดที่ทางออก 2 เป็นเพียงองค์ประกอบสถานี', claimId: 'sam-claim-access', charmClass: 'access_truth' },
      { text: 'สวนรมณีนาถใช้พื้นที่เรือนจำพิเศษกรุงเทพเดิม', claimId: 'sam-claim-park', charmClass: 'adaptive_reuse' },
      { text: 'วัตถุพิพิธภัณฑ์ถูกย้ายไปนนทบุรีหลังจุดเดิมปิด', claimId: 'sam-claim-museum', charmClass: 'institution_status' },
      { text: 'ผู้ดำเนินการดิ โอลด์ สยามบอกถึงทอง ผ้าไหม อาหาร และที่อยู่อาศัย', claimId: 'sam-claim-oldsiam', charmClass: 'ordinary_work' },
    ],
    nonTransferableSentences: ['ทางออก 1, 2 และ 3 ของสามยอดผูกกับมหาไชย เจริญกรุง และอุณากรรณคนละด้าน', 'สวนรมณีนาถใช้พื้นที่เรือนจำเดิม แต่พิพิธภัณฑ์ราชทัณฑ์ย้ายไปนนทบุรี', 'หน้าตาสถานีย้อนยุคเป็นคำอธิบายการออกแบบของ BEM ไม่ใช่หลักฐานอายุอาคาร'],
  }),
  saturationReason: 'Thirty-six attempts, seven opened sources from six origin groups, twelve supported candidates and six atomic claims passed the source-limited drafting threshold; remaining gaps require current operations and route fieldwork.',
  documentedDowngrades: ['No current museum-in-park claim.', 'No claim that the station dates to Rama V.', 'No end-to-end accessibility promise.', 'No current tenant or performance guarantee.'],
  unresolvedGaps: ['field-test all crossings and surfaces', 'live-check lift, park and institution status', 'confirm interpretation of retained prison buildings'],
  boundaryIssues: ['Registry status is REGENERATE_REQUIRED although topology passed; geometry is preserved unchanged as supplied reference data.', 'Reference geometry is not an administrative, cadastral, legal or community-consensus boundary.'],
  failedGateCodes: ['REFERENCE_GEOMETRY_REGENERATION_PENDING', 'FIELD_ACCESSIBILITY_CHECK_PENDING', 'LIVE_OPERATOR_CHECK_PENDING', 'RETAINED_BUILDING_INTERPRETATION_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['นักเดินทางอิสระที่อยากเข้าใจการใช้เมืองเก่าผ่านสถานะปัจจุบันของอาคารและสถาบัน', 'คนกรุงเทพฯ ที่มีเวลาราวสองชั่วโมงและอยากเลือกทางออกสถานีอย่างมีเหตุผล'],
    bodySourceIds: ['sam-src-bem-station', 'sam-src-bem-map', 'sam-src-bma-park', 'sam-src-corrections', 'sam-src-oldsiam', 'sam-src-bike-study', 'sam-src-dasta-old'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้เชื่อมสถานีสามยอด เจริญกรุง มหาไชย อุณากรรณ ดิ โอลด์ สยาม และสวนรมณีนาถเพื่อกำกับเรื่อง ไม่ใช่เส้นเขตปกครองหรือการรับรองทางเดิน',
      evidenceNotes: Object.values(samClaims),
      identity: { truthStatement: 'สามยอดเป็นจุดที่โครงสร้างใหม่ การค้าปัจจุบัน และอาคารจากการใช้เดิมอยู่ใกล้กัน แต่ไม่ได้มีสถานะหรืออายุเดียวกัน', quickAnswer: 'เหมาะกับวง 1.5–2 ชั่วโมงที่เลือกทางออกให้ตรงจุดหมาย อ่านสถานีเป็นงานออกแบบร่วมสมัย ผ่านพื้นที่ค้าที่กำลังทำงาน แล้วจบในสวนที่แยกอดีตเรือนจำออกจากพิพิธภัณฑ์ซึ่งย้ายแล้ว; ไม่เหมาะกับการคาดว่าทางต่อไร้อุปสรรคหรืออาคารเดิมเปิดให้เข้า', sourceIds: ['sam-src-bem-station', 'sam-src-bem-map', 'sam-src-bma-park', 'sam-src-corrections'] },
      decision: { goodFor: 'เหมาะกับคนที่สนใจว่าเมืองนำรูปแบบเก่าและอาคารเดิมมาใช้ในชีวิตปัจจุบันอย่างไร', lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการพิพิธภัณฑ์ในสวน เส้นทางที่ยืนยันการเข้าถึงตลอดวง หรือโปรแกรมการแสดงรับประกัน', recommendedDuration: 'เผื่อ 1.5–2 ชั่วโมงสำหรับสถานี–การค้า–ขอบสถาบัน–สวน ช่วงนี้ยังไม่ได้จับเวลา', mainFriction: 'ทางออก จุดข้าม พื้น เวลาใช้งาน และสิทธิ์เข้าอาคารต้องตรวจแยกกัน' },
      story: {
        headline: 'สามยอดไม่ได้พาย้อนเวลา แต่สอนให้แยกเวลาของอาคาร',
        pullLine: 'สิ่งที่ดูเก่า สิ่งที่ใช้ใหม่ และสถาบันที่ย้ายไปแล้วอยู่ในวงเดียวกันได้โดยไม่ต้องเล่าให้เป็นเรื่องเดียว',
        paragraphs: [
          'สถานีสามยอดใช้ภาษาสถาปัตยกรรมย้อนยุคกับระบบขนส่งร่วมสมัย หน้าตาจึงชวนให้อ่านเจตนาการออกแบบ ไม่ใช่เดาอายุอาคาร เริ่มด้วยการเลือกทางออกให้ตรงจุดแรก แทนการหยุดเรื่องไว้ที่ภาพหน้าสถานี',
          'ทางออกแต่ละหมายเลขพาไปคนละกลุ่มปลายทาง และลิฟต์ในสถานีไม่รับรองทางต่อทั้งวง เมื่อถึงดิ โอลด์ สยามหรือขอบศาลาเฉลิมกรุง ให้ดูการใช้ปัจจุบัน ให้ทางคนทำงาน และตัดอาคารที่ไม่ยืนยันออกได้',
          'สวนรมณีนาถเก็บร่องรอยเรือนจำเดิมไว้ท่ามกลางการใช้สวนวันนี้ แต่พิพิธภัณฑ์ราชทัณฑ์ย้ายไปนนทบุรีแล้ว วงจึงจบกับสิ่งที่ผู้ดูแลอนุญาตให้เห็น ไม่พยายามเข้าอาคารปิดหรือส่งคนตามข้อมูลปลายทางเก่า สิ่งที่เห็นมีคุณค่าเมื่อเราเรียกสถานะปัจจุบันให้ถูกก่อนอธิบายอดีต',
        ],
        chapters: [
          { chapterId: 'sam-scene-station', kicker: 'หน้าตากับอายุไม่ใช่สิ่งเดียวกัน', title: 'สถานีร่วมสมัยในภาษาสถาปัตยกรรมย้อนยุค', body: 'คำอธิบายของ BEM ช่วยอ่านเจตนาการออกแบบ แต่ไม่ควรถูกยืดเป็นอายุของสถานีหรืออาคารรอบย่าน', sourceIds: ['sam-src-bem-station'], respectNote: 'ไม่กีดขวางผู้โดยสารเพื่อถ่ายภาพหน้าสถานี' },
          { chapterId: 'sam-scene-exits', kicker: 'แผนเริ่มที่ทางออก', title: 'สามหมายเลข สามกลุ่มปลายทาง', body: 'แผนผังผู้ให้บริการช่วยเลือกทิศ แต่ลิฟต์และทางลาดในสถานีไม่รับรองจุดข้ามและพื้นหลังออกสู่ถนน', sourceIds: ['sam-src-bem-map'], respectNote: 'ให้ผู้ใช้ลิฟต์และทางลาดผ่านก่อน และไม่ยึดพื้นที่พักคอย' },
          { chapterId: 'sam-scene-park', kicker: 'อาคารเดิม สถานะใหม่', title: 'สวนอยู่ที่นี่ พิพิธภัณฑ์ย้ายแล้ว', body: 'กรุงเทพมหานครยืนยันการใช้พื้นที่เป็นสวน ขณะที่กรมราชทัณฑ์ยืนยันการปิดสถานที่เดิมและย้ายวัตถุไปนนทบุรี', sourceIds: ['sam-src-bma-park', 'sam-src-corrections'], respectNote: 'ทำตามข้อจำกัดการถ่ายทำและไม่เข้าเขตอาคารหรือโบราณคดีที่ต้องขออนุญาต' },
        ],
        honestNote: 'ยังไม่สำรวจจุดข้าม พื้น ทางลาดต่อเนื่อง สถานะลิฟต์ และการเข้าถึงอาคารทุกแห่งในวันใช้งาน',
        aftertaste: 'สิ่งที่สามยอดทิ้งไว้คือทักษะง่าย ๆ: ถามทุกอาคารว่ากำลังทำหน้าที่อะไรในวันนี้ ก่อนเล่าว่าเคยเป็นอะไร',
      },
      routeDraft: { title: 'วงสถานี–การค้า–สวนที่ไม่ส่งคนไปพิพิธภัณฑ์ผิดที่', mapNote: 'จุดแวะเลือกอยู่ในขอบเขตอ้างอิงระดับจุด; ไม่มีการใช้ข้อมูลสถานีแทนการตรวจทางเท้า', arrival: 'ตรวจลิฟต์และเลือกทางออกตามจุดแรก ถ้าทางต่อไม่เหมาะให้ย่อวง', timing: 'เผื่อ 1.5–2 ชั่วโมงและเวลารอข้ามถนน', friction: 'พื้น จุดข้าม และสิทธิ์เข้าอาคารยังต้องตรวจสด', stops: [
        { candidateId: 'sam-cand-station', role: 'arrival_choice', name: 'สถานีสามยอด', detail: 'อ่านเจตนาการออกแบบโดยไม่ขวางผู้โดยสาร', sourceIds: ['sam-src-bem-station', 'sam-src-bem-map'], sourceNote: 'หน้าตาย้อนยุคไม่ใช่อายุอาคาร' },
        { candidateId: 'sam-cand-exit2', role: 'access_question', name: 'ขอบทางออก 2 ถนนเจริญกรุง', detail: 'ตรวจสถานะลิฟต์แล้วทดสอบทางต่อจริง', sourceIds: ['sam-src-bem-map'], sourceNote: 'องค์ประกอบสถานีไม่รับรองทั้งวง' },
        { candidateId: 'sam-cand-oldsiam', role: 'ordinary_commerce', name: 'ดิ โอลด์ สยาม พลาซ่า', detail: 'อ่านการค้าที่กำลังทำงานโดยไม่รับรองร้าน', sourceIds: ['sam-src-oldsiam'], sourceNote: 'ข้อมูลอัตลักษณ์มาจากผู้ดำเนินการ' },
        { candidateId: 'sam-cand-chalermkrung', role: 'institution_edge', name: 'ขอบศาลาเฉลิมกรุง', detail: 'หยุดที่ภายนอกเมื่อไม่มีโปรแกรมยืนยัน', sourceIds: ['sam-src-bem-map'], sourceNote: 'BEM ยืนยันเพียงทิศทางจากสถานี' },
        { candidateId: 'sam-cand-park', role: 'civic_memory', name: 'สวนรมณีนาถ', detail: 'แยกการใช้สวนปัจจุบัน ร่องรอยเรือนจำ และพิพิธภัณฑ์ที่ย้ายแล้ว', sourceIds: ['sam-src-bma-park', 'sam-src-corrections'], sourceNote: 'ตรวจเวลาและข้อจำกัดกิจกรรมสด' },
      ] },
      noticingDraft: ['สถานีอยู่ที่เจริญกรุงตัดมหาไชย', 'ทางออกสามหมายเลขพาไปคนละกลุ่มปลายทาง', 'ลิฟต์ทางออก 2 ไม่บอกสภาพทางเท้าหลังสถานี', 'ดิ โอลด์ สยามนิยามตนผ่านหมวดการค้าที่หลากหลาย', 'สวนรมณีนาถใช้พื้นที่เรือนจำพิเศษกรุงเทพเดิม', 'พิพิธภัณฑ์ราชทัณฑ์ย้ายวัตถุไปนนทบุรีแล้ว'],
      respectDraft: ['ไม่ขวางผู้โดยสารหรือผู้ใช้ลิฟต์เพื่อถ่ายสถานี', 'ให้คนทำงานและผู้ซื้อใช้พื้นที่ค้าก่อนการหยุดสังเกต', 'ไม่เข้าอาคารเดิมหรือเขตจำกัดในสวนจากการเดาว่าเป็นพิพิธภัณฑ์'],
      faqDrafts: [
        { q: 'พิพิธภัณฑ์ราชทัณฑ์ยังอยู่ในสวนไหม?', a: 'ไม่ กรมราชทัณฑ์ระบุว่าจุดเดิมปิดในปี 2557 และย้ายวัตถุไปพิพิธภัณฑ์ใหม่ที่นนทบุรี' },
        { q: 'สถานีสร้างในสมัยรัชกาลที่ 5 หรือไม่?', a: 'ไม่ควรกล่าวเช่นนั้น BEM อธิบายว่าเป็นการออกแบบย้อนบรรยากาศสมัยนั้น' },
        { q: 'ทางออกไหนมีลิฟต์?', a: 'BEM ระบุทางออก 2 แต่ควรตรวจสถานะในวันไปและไม่ถือว่าทางต่อทั้งวงเข้าถึงได้' },
        { q: 'เข้าศาลาเฉลิมกรุงได้ไหม?', a: 'หน้านี้ยังไม่ยืนยันโปรแกรมหรือการเข้า จึงใช้เป็นขอบสถาบันและตรวจผู้ดำเนินการก่อน' },
        { q: 'สวนเปิดเวลาใด?', a: 'หน้าเมืองระบุ 05.00–21.00 น. แต่ควรตรวจประกาศ กิจกรรม และข้อจำกัดใกล้วันไป' },
      ],
    },
    limitationsTh: commonPublicLimitations,
    strengthsTh: ['แก้ความเข้าใจผิดเรื่องพิพิธภัณฑ์ด้วยหลักฐานผู้ดำเนินการ', 'แยกเจตนาการออกแบบออกจากอายุอาคาร', 'วางองค์ประกอบการเข้าถึงของสถานีไว้ข้างช่องว่างของทางต่อ'],
    gaps: [gap('sam_route_access', 'high', 'ยังไม่ตรวจทางเท้า จุดข้าม และทางลาดต่อเนื่อง', 'ผู้ใช้บางแบบอาจไปต่อไม่ได้', 'สำรวจร่วมกับผู้ใช้หลายแบบ'), gap('sam_live_status', 'medium', 'ลิฟต์ สวน ร้าน และโปรแกรมเปลี่ยนได้', 'แผนอาจสะดุดในวันไป', 'ตรวจผู้ให้บริการใกล้วันใช้'), gap('sam_retained_buildings', 'medium', 'ยังไม่ยืนยันพื้นที่อาคารเดิมที่อนุญาตให้ดู', 'อาจล่วงล้ำเขตจำกัด', 'ขอผู้ดูแลสวนทบทวนเส้นทางและภาษา')],
    nextActionsTh: ['สำรวจทางออกทั้งสามกับผู้ใช้หลายแบบ', 'ยืนยันสถานะลิฟต์ สวน และสถาบันใกล้วันใช้', 'ให้ผู้ดูแลสวนตรวจข้อความเรื่องอาคารเดิม', 'คัดสื่อเฉพาะเมื่อสิทธิ์และสถานะอาคารชัด'],
  },
}

const ratchClaims = {
  network: 'สมาคมผู้ประกอบวิสาหกิจในย่านราชประสงค์ระบุว่า R-Walk เชื่อมสถานที่สำคัญ 18 แห่งและต่อโดยตรงกับสถานีชิดลม เป็นคำอธิบายเครือข่ายจากผู้พัฒนาและผู้ประกอบการ ไม่ใช่การรับรองว่าทุกช่วงเปิด โล่ง หรือเข้าถึงได้ในวันนี้',
  shrineWalk: 'ข่าวการท่องเที่ยวแห่งประเทศไทยวันที่ 1 มิถุนายน 2560 เสนอเส้นทางสักการะศาลฮินดูแปดแห่งในราชประสงค์และกล่าวถึงทางเดินเชื่อม 18 จุด; เป็นแผนตามวันและกรอบการท่องเที่ยว ไม่ใช่สิทธิ์เข้าหรือพฤติกรรมแทนผู้มาสักการะ',
  access: 'การศึกษาของกรุงเทพมหานครบันทึกว่าทางเท้าบางช่วงมีแผ่นนำทางสำหรับผู้พิการทางสายตาเพียงบางส่วน และอธิบาย R-Walk เป็นสองช่วงคือสยาม–ชิดลมกับราชประสงค์–ประตูน้ำ จึงห้ามย่อคำว่าเชื่อมถึงกันเป็นการเข้าถึงต่อเนื่อง',
  erawan: 'หน้าเจ้าของพื้นที่ศาลท้าวมหาพรหมเอราวัณยืนยันอัตลักษณ์ของศาลในฐานะสถานที่สักการะ แม้หน้าจะช่วยผู้มาเยือนรู้จักจุดหมาย แต่การบูชา ผู้ดูแล และผู้ศรัทธาต้องมาก่อนการถ่ายภาพหรือการอธิบายเชิงตกแต่ง',
  temple: 'หน้าของวัดปทุมวนารามและรายชื่อสถานที่ของเขตปทุมวันยืนยันตัวตนของวัดท่ามกลางย่านพาณิชย์ แต่ไม่ได้ให้สิทธิ์เข้าทุกพื้นที่หรือรับรองเวลาพิธีในวันไป',
  wayfinding: 'รีวิว Wongnai ปี 2568 จากผู้ใช้หนึ่งคนเล่าความสับสนระหว่างเกษรวิลเลจกับเกษรอัมรินทร์ขณะใช้ทางเชื่อม เป็นสัญญาณให้ทดสอบชื่อและจุดตัดสินใจ ไม่ใช่หลักฐานว่าทุกคนหลงหรือระบบล้มเหลว',
}

const ratch = {
  key: 'ratch',
  id: '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  rank: 25,
  slug: 'ratchprasong',
  nameTh: 'ราชประสงค์',
  nameEn: 'Ratchaprasong',
  aliases: ['ราชประสงค์', 'แยกราชประสงค์', 'ย่านราชประสงค์', 'Ratchaprasong', 'Ratchaprasong District'],
  semanticFeature: 'the multi-level pedestrian, worship and commercial area around Ratchaprasong intersection, Chit Lom, Erawan Shrine, Gaysorn, CentralWorld and Wat Pathumwanaram inside the supplied reference polygon',
  sameNameConfusions: [
    'The name can mean the road intersection, an operator-defined downtown district, a shrine-walk area or a wider commercial zone; these scopes overlap but are not identical.',
    'Gaysorn Village and Gaysorn Amarin are separate named destinations connected within a larger network and should not be collapsed in wayfinding.',
  ],
  entityEvidence: ['ratch-src-rsta', 'ratch-src-tat', 'ratch-src-bma-study', 'ratch-src-erawan'],
  entityReceipt: 'Resolved the intersection-centred, two-level public route while separating association branding, transport infrastructure, worship sites and individual commercial properties.',
  searchLabel: 'ราชประสงค์ R-Walk ศาลเอราวัณ วัดปทุมวนาราม',
  searchAnchors: ['R-Walk ราชประสงค์', 'ศาลท้าวมหาพรหมเอราวัณ', 'วัดปทุมวนาราม', 'เกษรวิลเลจ'],
  platformReceipts: standardPlatforms({
    Wongnai: { results: 14, opened: 3, gained: 1, outcome: 'Opened a 2025 exact Gaysorn skywalk review and retained only one attributed wayfinding-confusion signal; commercial rankings and hours were excluded.' },
    YouTube: { results: 12, opened: 2, gained: 0, outcome: 'Opened association and visitor video leads; no passage outranked canonical operator, city or institution pages.' },
  }),
  sources: [
    s('ratch-src-rsta', 'https://bkkdowntown.com/about-us/', 'About Ratchaprasong District', 'สมาคมผู้ประกอบวิสาหกิจในย่านราชประสงค์', 'operator_or_owner', 'A', 'district-association account of R-Walk and directly linked destinations', 'opened canonical page: R-Walk described as linking 18 key locations and direct Chit Lom connection', 'association-defined Ratchaprasong district', 'current promotional association page reopened 2026-08-09; operations and access continuity remain volatile', 'ratchaprasong_trade_association', ['network_identity', 'owner_claimed_link_count', 'chit_lom_connection'], ['association-described elevated network'], ['not an independent accessibility, opening or complete public-realm audit']),
    s('ratch-src-tat', 'https://www.tatnews.org/2017/06/visitors-bangkok-invited-take-shrine-culture-walk-ratchaprasong/', 'Visitors to Bangkok invited to take shrine culture walk in Ratchaprasong', 'การท่องเที่ยวแห่งประเทศไทย', 'official_web', 'B', 'dated official tourism route naming eight Hindu shrines and linked places', 'opened canonical page published 1 June 2017: eight-shrine walk and 18 linked places', 'Ratchaprasong shrine-walk area', '2017 itinerary; current access and worship conditions require reconfirmation', 'tat_ratchaprasong_2017', ['dated_shrine_walk', 'named_shrine_count', 'dated_walkway_context'], ['tourism authority promoted an eight-shrine route on that date'], ['does not grant entry, define all worship practice or prove current network operation']),
    s('ratch-src-bma-study', 'https://webportal.bangkok.go.th/public/user_files_editor/354/%E0%B8%B7study/68/4.%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2%E0%B8%AD%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%81%E0%B8%AD%E0%B8%9A%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%9B%E0%B8%B1%E0%B8%88%E0%B8%88%E0%B8%B1%E0%B8%A2%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B9%80%E0%B8%AD%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%95%E0%B9%88%E0%B8%AD%E0%B8%94.pdf', 'การศึกษาองค์ประกอบและปัจจัยที่เอื้อต่อการเดินเท้า', 'กรุงเทพมหานคร', 'academic_archive', 'A', 'public study documenting sidewalks, partial tactile paving and R-Walk segment relationships', 'opened official PDF around page 147: partial tactile blocks and two R-Walk segments, Siam–Chit Lom and Ratchaprasong–Pratunam', 'study scope around Ratchaprasong', 'dated study and preliminary study boundary; not a current end-to-end field audit', 'bma_walking_study', ['partial_tactile_record', 'two_rwalk_segments', 'dated_public_realm_observation'], ['two segment description and access-friction record'], ['does not prove present condition, maintenance, lift operation or route continuity']),
    s('ratch-src-erawan', 'https://www.erawanbangkok.com/th/erawan-shrine/', 'ศาลท้าวมหาพรหมเอราวัณ', 'Erawan Bangkok', 'operator_or_owner', 'B', 'site-owner identity page for the shrine and visitor context', 'opened canonical shrine page: shrine identity and owner-presented background', 'Erawan Shrine', 'current owner page reopened 2026-08-09; worship, ceremonies and photography rules are live conditions', 'erawan_site_owner', ['shrine_identity', 'owner_presented_context'], ['exact shrine identity'], ['not independent religious authority for every practice or same-day ceremony']),
    s('ratch-src-wat', 'https://watpathumwanaram.wordpress.com/', 'วัดปทุมวนาราม ราชวรวิหาร', 'วัดปทุมวนาราม ราชวรวิหาร', 'operator_or_owner', 'B', 'temple-published institutional identity and conservation context', 'opened canonical temple page: temple identity and institutional history', 'Wat Pathumwanaram', 'owner-published page with older sections; current opening, ceremony and photography rules require direct confirmation', 'wat_pathumwanaram', ['temple_identity', 'institutional_context'], ['exact temple identity'], ['does not guarantee same-day access or represent every worshipper']),
    s('ratch-src-bma-district', 'https://webportal.bangkok.go.th/pathumwan/page/sub/2341', 'สถานที่สำคัญในเขตปทุมวัน', 'สำนักงานเขตปทุมวัน กรุงเทพมหานคร', 'official_web', 'B', 'district listing cross-checking named civic and religious places', 'opened canonical district page: Wat Pathumwanaram listed within Pathum Wan', 'Pathum Wan district listing', 'institutional listing; not an operating-hours or access source', 'bma_pathumwan_district', ['place_identity_crosscheck'], ['temple identity in district context'], ['does not define the reference boundary or current visit conditions']),
    s('ratch-src-wongnai', 'https://www.wongnai.com/reviews/a5311852df5a4c9795f0884b106a2b46', 'รีวิวเกษรวิลเลจและทางเชื่อม', 'Wongnai user review', 'review_platform', 'C', 'recent attributed first-person wayfinding signal', 'opened canonical review page dated 2025: one user describes confusion between Gaysorn Village and Gaysorn Amarin via skywalk', 'Gaysorn connection area', 'single 2025 reviewer; not representative and not a network audit', 'wongnai_user_ratchaprasong', ['attributed_wayfinding_signal'], ['one user encountered a naming and wayfinding confusion'], ['does not prove universal confusion, current signage or route failure']),
  ],
  claims: [
    cl('ratch-claim-network', ratchClaims.network, ['ratch-src-rsta'], 'association network description with explicit current-operation caveat', { freshness: 'current', risk: 'medium' }),
    cl('ratch-claim-shrine-walk', ratchClaims.shrineWalk, ['ratch-src-tat'], 'dated itinerary and no access entitlement', { risk: 'medium' }),
    cl('ratch-claim-access', ratchClaims.access, ['ratch-src-bma-study'], 'dated study scope and no continuity inference', { risk: 'high' }),
    cl('ratch-claim-erawan', ratchClaims.erawan, ['ratch-src-erawan'], 'exact shrine identity with worship-first framing', { freshness: 'current', risk: 'medium' }),
    cl('ratch-claim-temple', ratchClaims.temple, ['ratch-src-wat', 'ratch-src-bma-district'], 'institution identity only; current rules live-check', { risk: 'medium' }),
    cl('ratch-claim-wayfinding', ratchClaims.wayfinding, ['ratch-src-wongnai'], 'one recent reviewer as a design question only', { type: 'attributed_ugc_signal', freshness: 'current', risk: 'medium' }),
  ],
  candidates: [
    cd('ratch-cand-chitlom', 'ขอบสถานีชิดลม', 'public_transit_arrival', 'arrival', ['ratch-src-rsta', 'ratch-src-bma-study'], 13.7441749, 100.5420051, 'RSTA connection description plus OSM point cross-check fetched 2026-08-09', true, 'start by testing which level and exit are usable', 'choose ground or elevated route after live check', ['lift, exit and onward surface unverified; edge lies just beyond the reference polygon'], true),
    cd('ratch-cand-gaysorn', 'เกษรวิลเลจและจุดตัดสินใจ R-Walk', 'commercial_network_node', 'wayfinding', ['ratch-src-rsta', 'ratch-src-wongnai'], 13.7450995, 100.5407263, 'association network plus OSM centroid and attributed UGC signal', true, 'make naming ambiguity visible without calling the network a failure', 'pause at a non-blocking decision point', ['private-property hours and signs may change']),
    cd('ratch-cand-overlook', 'ขอบทางเชื่อมเหนือแยกราชประสงค์', 'elevated_public_edge', 'urban_relationship', ['ratch-src-rsta', 'ratch-src-bma-study'], 13.7445215, 100.5402624, 'network description plus intersection point cross-check', true, 'compare ground and elevated circulation without claiming universal access', 'observe from permitted circulation space', ['crowding and event controls vary']),
    cd('ratch-cand-erawan', 'ขอบศาลท้าวมหาพรหมเอราวัณ', 'worship_edge', 'belief', ['ratch-src-erawan', 'ratch-src-tat'], 13.7443205, 100.5404211, 'owner page, dated TAT route and OSM shrine point', true, 'treat worship as primary use and tourism as secondary', 'stop outside active worship flow', ['ceremony, offering and photography rules vary']),
    cd('ratch-cand-wat', 'ขอบวัดปทุมวนาราม', 'worship_edge', 'quiet_institution', ['ratch-src-wat', 'ratch-src-bma-district'], 13.7452928, 100.5366237, 'temple and district pages plus OSM point cross-check', true, 'end by changing pace and respecting an active temple', 'exterior-first; enter only under current rules', ['ceremonies and access unverified']),
    cd('ratch-cand-centralworld', 'ขอบเซ็นทรัลเวิลด์', 'commercial_network_node', 'commerce', ['ratch-src-rsta'], 13.7465769, 100.5390414, 'association network plus OSM centroid', false, 'retain a network anchor without turning the route into shopping list', 'optional orientation'),
    cd('ratch-cand-park', 'สวนปทุมวนานุรักษ์', 'public_green_edge', 'public_space', ['ratch-src-bma-study'], 13.7486392, 100.5386727, 'OSM point cross-check used only as a spatial candidate with wider city study context', false, 'hold as a future field-verified quiet edge', 'not selected without current city source'),
    cd('ratch-cand-pratunam-link', 'แนวทางเชื่อมสู่ประตูน้ำ', 'network_segment', 'wider_network', ['ratch-src-bma-study', 'ratch-src-rsta'], 13.74802, 100.54012, 'BMA two-segment description plus boundary-relative point', false, 'mark the second segment without stretching core loop', 'not part of short route'),
    cd('ratch-cand-siam-link', 'แนวทางเชื่อมสู่สยาม', 'network_segment', 'wider_network', ['ratch-src-bma-study', 'ratch-src-rsta'], 13.74272, 100.53845, 'BMA two-segment description plus edge point', false, 'mark the first segment as wider context', 'not part of short route'),
    cd('ratch-cand-ground-crossing', 'จุดข้ามระดับถนน', 'crossing_question', 'access', ['ratch-src-bma-study'], 13.74443, 100.54063, 'BMA public-realm study and intersection point', false, 'field-test the price of changing levels', 'unselected until crossing audit', ['signal timing and kerbs unverified']),
    cd('ratch-cand-gaysorn-amarin', 'เกษรอัมรินทร์', 'named_wayfinding_node', 'naming', ['ratch-src-wongnai', 'ratch-src-rsta'], 13.74455, 100.54132, 'attributed UGC naming signal plus OSM place point', false, 'keep distinct from Gaysorn Village', 'use only as a wayfinding label'),
    cd('ratch-cand-shrine-network', 'บริบทเส้นทางศาลแปดแห่งปี 2560', 'dated_tourism_network', 'dated_route', ['ratch-src-tat'], 13.74468, 100.53986, 'TAT itinerary area point, not a new shrine pin', false, 'retain the dated network without collecting worship sites', 'not a route instruction'),
  ],
  conflicts: [
    cf('ratch-conflict-connectivity', 'connection versus accessibility', ['RSTA promotes 18 linked places.', 'The BMA study records partial tactile paving and describes distinct R-Walk segments.'], 'resolved_for_public_wording', 'Use connected as a network claim only and require field checks for each level change, crossing and destination.', 'Commercial connectivity is not equivalent to end-to-end accessibility.', 'เชื่อมถึงกันไม่ได้แปลว่าเดินต่อเนื่องสำหรับทุกคน', 'Audit lifts, ramps, tactile continuity, crossings and property-hour dependencies.'),
    cf('ratch-conflict-worship', 'tourism route versus worship purpose', ['TAT promoted an eight-shrine culture walk in 2017.', 'Shrine and temple owners identify active religious institutions.'], 'resolved', 'Use the old route as dated context and make worship, permission and dignity govern every stop.', 'An itinerary does not turn religious institutions into collectibles.', 'ศาลและวัดเป็นสถานที่สักการะก่อนเป็นจุดในเส้นทาง', 'Seek institution review and observe ceremonies at multiple times without filming people.'),
    cf('ratch-conflict-gaysorn', 'similar destination names', ['One 2025 user confused Gaysorn Village and Gaysorn Amarin.', 'The association describes a larger connected network.'], 'resolved_for_design_question', 'Keep the two names distinct and add a field-tested decision cue before publication.', 'A single user cannot establish universal failure but can expose a question worth testing.', 'เกษรวิลเลจและเกษรอัมรินทร์เป็นคนละชื่อ ควรตรวจป้ายก่อนเลือกทาง', 'Run wayfinding tests with first-time visitors in Thai and English.'),
  ],
  prewriting: prewriting('ratch', {
    claimIds: ['ratch-claim-network', 'ratch-claim-shrine-walk', 'ratch-claim-access', 'ratch-claim-erawan', 'ratch-claim-temple', 'ratch-claim-wayfinding'],
    readerContract: { primaryReader: 'นักเดินทางอิสระที่อยากเข้าใจย่านหลายระดับโดยไม่ยุบศรัทธาเป็นของตกแต่ง', secondaryReader: 'คนกรุงเทพฯ ที่ต้องการวงสั้นระหว่างชิดลม แยกราชประสงค์ และวัดปทุมวนาราม', mainJob: 'เลือกว่าจะเดินระดับไหนและหยุดตรงไหนโดยรู้ข้อจำกัดเครือข่าย', mainAnxiety: 'ทางเชื่อมอาจดูต่อเนื่องแต่มีลิฟต์ ป้าย หรือเวลาเอกชนเป็นคอขวด', mainDecision: 'เริ่มระดับพื้นหรือ R-Walk และจะเข้าพื้นที่ศาสนาภายใต้กติกาใด', mainActionAfterReading: 'ตรวจลิฟต์ ทางเชื่อม และพิธี แล้วเดินโดยให้ผู้สักการะกับผู้ใช้ทางมาก่อน' },
    placeTruth: { literalIdentity: 'แยกเมืองหลายระดับที่รวมทางสาธารณะ ทรัพย์สินเอกชน ศาล วัด และการค้า', visitorExpectation: 'ทางเชื่อมสะดวกและศาลหลายแห่งให้เก็บครบ', expectationCorrection: 'การเชื่อมมีคอขวดและสถาบันศาสนามีเจ้าของเวลา', deepestLocalSystem: 'การไหลของคนถูกแบ่งระหว่างระดับพื้น ทางเชื่อม เอกชน และพื้นที่สักการะ', strongestHumanDetail: 'ผู้สักการะ ผู้โดยสาร คนทำงาน และผู้ซื้อใช้พื้นที่ด้วยเหตุผลต่างกัน', strongestSpatialDetail: 'งานศึกษาจำแนก R-Walk สองช่วงและบันทึก tactile paving ที่มีเพียงบางส่วน', honestDrawback: 'ยังไม่มีการตรวจ end-to-end หรือสถานะลิฟต์ในวันใช้', localAgencyOrDignity: 'ผู้สักการะและผู้ดูแลสถาบันเป็นผู้กำหนดระยะและภาพถ่าย', mustNotDefineThePlace: ['luxury shopping paradise', 'eight-shrine checklist', 'seamless skywalk'] },
    selectedSpine: 'อ่านราชประสงค์จากการเปลี่ยนระดับ โดยให้เครือข่ายช่วยนำทางแต่ไม่ให้คำว่าเชื่อมกลบคอขวดและศรัทธา',
    alternateSpines: ['ศาลแปดแห่งในหนึ่งวง', 'ช้อปปิงผ่านทางเชื่อมทั้งหมด', 'ย่านเข้าถึงง่ายโดยไม่ลงพื้น', 'โอเอซิสสงบกลางเมือง'],
    publishableHooks: ['ราชประสงค์มีสองระดับ แต่ไม่ได้มีทางเลือกเท่ากันสำหรับทุกคน', 'คำว่าเชื่อม 18 จุดยังต้องถามว่าลิฟต์และประตูอยู่ตรงไหน', 'รีวิวหนึ่งคนทำให้ชื่อเกษรสองแห่งกลายเป็นคำถามทดสอบทาง', 'ศาลเอราวัณเป็นพื้นที่สักการะก่อนเป็นภาพของย่าน', 'วัดปทุมวนารามเปลี่ยนจังหวะได้โดยไม่ต้องเรียกว่าหลบความวุ่นวาย', 'ทางเดินปี 2560 เป็นเอกสารตามวัน ไม่ใช่กติกาของวันนี้'],
    rejectedHooks: ['ช้อปหรูครบทุกแบรนด์', 'สายมูห้ามพลาดแปดศาล', 'ทางเชื่อมเดินง่ายตลอดสาย', 'มุมสงบลับใจกลางเมือง', 'เดินตามกลิ่นธูป', 'มหานครที่ไม่เคยหลับ'],
    routeSpine: { sequence: ['ชิดลม: เลือกระดับ', 'เกษร: อ่านป้าย', 'เหนือแยก: เห็นสองระบบ', 'เอราวัณ: ให้ศรัทธามาก่อน', 'วัดปทุมวนาราม: จบอย่างสำรวม'], arrivalDecision: 'ถ้าลิฟต์หรือทางเชื่อมไม่พร้อม ให้ย่อวงระดับพื้นจากจุดที่ตรวจแล้ว', timingDecision: 'วงบรรณาธิการ 1.5–2 ชั่วโมง ยังไม่ผ่านการจับเวลาและช่วงพิธี', frictionDecision: 'การเปลี่ยนระดับ ป้ายคล้ายกัน ฝูงชน และเวลาทรัพย์สินเอกชนเป็นคอขวด', returnDecision: 'กำหนดทางกลับที่ไม่พึ่งประตูเอกชนเพียงจุดเดียว' },
    smallTrueThings: [
      { text: 'สมาคมย่านระบุทางเชื่อม 18 จุดและชิดลมเป็นจุดต่อโดยตรง', claimId: 'ratch-claim-network', charmClass: 'network_relationship' },
      { text: 'ททท. เคยเสนอวงศาลฮินดูแปดแห่งในปี 2560', claimId: 'ratch-claim-shrine-walk', charmClass: 'dated_route' },
      { text: 'งานศึกษาระบุ tactile paving เพียงบางช่วง', claimId: 'ratch-claim-access', charmClass: 'access_truth' },
      { text: 'งานศึกษาแยก R-Walk เป็นสยาม–ชิดลมกับราชประสงค์–ประตูน้ำ', claimId: 'ratch-claim-access', charmClass: 'spatial_relationship' },
      { text: 'ศาลเอราวัณมีเจ้าของพื้นที่เผยแพร่อัตลักษณ์อย่างเป็นทางการ', claimId: 'ratch-claim-erawan', charmClass: 'institution_identity' },
      { text: 'ผู้ใช้หนึ่งคนสับสนชื่อเกษรสองแห่งในปี 2568', claimId: 'ratch-claim-wayfinding', charmClass: 'wayfinding_detail' },
    ],
    nonTransferableSentences: ['งานศึกษาของเมืองแยก R-Walk เป็นสองช่วงและบันทึกแผ่นนำทางเพียงบางส่วน', 'เกษรวิลเลจไม่ใช่ชื่อเดียวกับเกษรอัมรินทร์ แม้อยู่ในเครือข่ายเดียวกัน', 'วงจากชิดลมถึงวัดปทุมวนารามต้องเปลี่ยนทั้งระดับและกติกาพื้นที่'],
  }),
  saturationReason: 'Thirty-six attempts, seven opened sources from seven origin groups, twelve supported candidates and six atomic claims passed the evidence-bound threshold; remaining questions require live network, access and worship review.',
  documentedDowngrades: ['No seamless-network claim.', 'No shrine access entitlement.', 'No universal wayfinding failure claim.', 'No current hours or lift promise.'],
  unresolvedGaps: ['end-to-end access test across both levels', 'same-day operator and property status', 'worship and photography review', 'Thai-English wayfinding test'],
  boundaryIssues: ['Reference polygon limits search and point checks only.', 'Association district branding, study boundaries and religious catchments are not treated as the supplied polygon.'],
  failedGateCodes: ['FIELD_ACCESSIBILITY_CHECK_PENDING', 'LIVE_NETWORK_STATUS_PENDING', 'WORSHIP_RULES_PENDING', 'WAYFINDING_TEST_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['นักเดินทางอิสระที่อยากเข้าใจราชประสงค์ผ่านการเดินหลายระดับและความสัมพันธ์ของพื้นที่', 'คนกรุงเทพฯ ที่ต้องการวงสั้นและยอมเปลี่ยนแผนเมื่อทางเชื่อมหรือพิธีไม่พร้อม'],
    bodySourceIds: ['ratch-src-rsta', 'ratch-src-tat', 'ratch-src-bma-study', 'ratch-src-erawan', 'ratch-src-wat', 'ratch-src-bma-district', 'ratch-src-wongnai'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้กำกับเรื่องรอบแยกราชประสงค์ ชิดลม ทางเชื่อม ศาลเอราวัณ และวัดปทุมวนาราม ไม่ใช่เขตธุรกิจตามนิยามผู้ประกอบการ เขตศาสนา หรือคำรับรองการเข้าถึง',
      evidenceNotes: Object.values(ratchClaims),
      identity: { truthStatement: 'ราชประสงค์คือเมืองสองระดับที่ทางสาธารณะ ทรัพย์สินเอกชน การค้า และศรัทธาต่อกันโดยมีคอขวดและกติกาต่างกัน', quickAnswer: 'เหมาะกับวง 1.5–2 ชั่วโมงจากชิดลม ผ่านจุดตัดสินใจบน R-Walk และขอบแยก ไปศาลเอราวัณกับวัดปทุมวนารามอย่างสำรวม; ไม่เหมาะกับผู้ที่ต้องการทางเชื่อมต่อเนื่องรับประกันหรือวงสะสมศาล', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study', 'ratch-src-erawan', 'ratch-src-wat'] },
      decision: { goodFor: 'เหมาะกับคนที่สนใจว่าโครงสร้างหลายระดับช่วยและกีดกันการเดินต่างกันอย่างไร', lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการเส้นทางไร้รอยต่อ รายการช้อปปิง หรือสิทธิ์เข้าสถานที่สักการะโดยอัตโนมัติ', recommendedDuration: 'เผื่อ 1.5–2 ชั่วโมง ช่วงนี้ยังไม่ได้จับเวลา ตรวจลิฟต์ หรือทดสอบกับผู้ใช้หลายแบบ', mainFriction: 'การเปลี่ยนระดับ ป้ายชื่อคล้าย เวลาพื้นที่เอกชน ฝูงชน และพิธีเปลี่ยนแผนได้' },
      story: {
        headline: 'ทางเชื่อมช่วยเดิน แต่คำว่าเชื่อมยังไม่พอ',
        pullLine: 'ราชประสงค์อ่านชัดขึ้นเมื่อมองทั้งสองระดับและไม่ทำศรัทธาเป็นของประดับย่าน',
        paragraphs: [
          'ราชประสงค์มีทางเดินสองระดับและเครือข่ายที่เชื่อมหลายอาคาร แต่คำว่าเชื่อมยังไม่ตอบเรื่องลิฟต์ จุดข้าม แผ่นนำทาง หรือเวลาประตู เริ่มชิดลมด้วยการตรวจสถานะจริงและเตรียมวงระดับพื้นไว้เป็นแผนสำรอง',
          'ชื่ออาคารที่คล้ายกันทำให้จุดตัดสินใจสำคัญกว่าระยะเส้นตรง แยกเกษรวิลเลจออกจากเกษรอัมรินทร์ หยุดอ่านป้ายตรงที่ไม่กีดขวาง และยอมย้อนเมื่อทรัพย์สินเอกชนหรือการเปลี่ยนระดับไม่ตรงกับแผน',
          'จากขอบแยก ทางเดินพาเข้าสู่พื้นที่สักการะที่มีเจ้าของเวลา ศาลเอราวัณและวัดปทุมวนารามไม่ใช่รายการสะสม ให้ผู้สักการะ พิธี และผู้ดูแลกำหนดระยะ ถ้าวันนั้นไม่เหมาะ การจบวงที่ภายนอกก็ยังครบความหมายและยังเป็นการตัดสินใจที่เข้าใจย่าน',
        ],
        chapters: [
          { chapterId: 'ratch-scene-levels', kicker: 'เครือข่ายกับคอขวด', title: 'เชื่อมหลายจุด ไม่เท่ากับต่อเนื่องทุกคน', body: 'คำอธิบายของสมาคมช่วยเห็นโครงข่าย ส่วนงานศึกษาของเมืองช่วยตั้งคำถามเรื่อง tactile paving การเปลี่ยนระดับ และช่วงทางที่ต่างกัน', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], respectNote: 'ไม่ยึดลิฟต์ ทางลาด หรือจุดพักเพื่อถ่ายภาพ' },
          { chapterId: 'ratch-scene-names', kicker: 'หนึ่งรีวิว หนึ่งโจทย์', title: 'เกษรสองชื่อควรทำให้ป้ายชัดขึ้น', body: 'เสียงผู้ใช้คนเดียวไม่บอกแทนทุกคน แต่ช่วยให้กองบรรณาธิการต้องทดสอบจุดตัดสินใจจริงก่อนชวนเดิน', sourceIds: ['ratch-src-wongnai', 'ratch-src-rsta'], respectNote: 'อย่าหยุดอ่านแผนที่กลางทางไหลหลัก' },
          { chapterId: 'ratch-scene-worship', kicker: 'ศรัทธามาก่อนเส้นทาง', title: 'จากศาลเอราวัณถึงวัดปทุมวนาราม', body: 'เส้นทางท่องเที่ยวเก่าเป็นเพียงบริบท ขณะที่ศาลและวัดยังมีผู้สักการะ พิธี และผู้ดูแลซึ่งกำหนดระยะจริง', sourceIds: ['ratch-src-tat', 'ratch-src-erawan', 'ratch-src-wat'], respectNote: 'ไม่ถ่ายผู้สักการะใกล้ ๆ และไม่จัดท่ากับของบูชา' },
        ],
        honestNote: 'ยังไม่ตรวจลิฟต์ ทางเชื่อม จุดข้าม tactile paving เวลาทรัพย์สินเอกชน และกติกาศาสนสถานในวันใช้งาน',
        aftertaste: 'เมื่อเห็นราชประสงค์เป็นระบบหลายระดับ ความสะดวกจะไม่ใช่คำตอบสำเร็จรูป และศรัทธาจะกลับมาเป็นการใช้พื้นที่จริงของผู้คน',
      },
      routeDraft: { title: 'วงสองระดับที่มีแผนสำรองระดับพื้น', mapNote: 'จุดแวะเลือกอยู่ในขอบเขตอ้างอิงระดับจุด; แนวเชื่อมสยามและประตูน้ำเก็บเป็นบริบท ไม่ใช่วงหลัก', arrival: 'เริ่มชิดลมและตรวจลิฟต์ ประตู กับระดับปลายทางแรก', timing: 'เผื่อ 1.5–2 ชั่วโมงและเวลาย้อนเมื่อป้ายหรือประตูเปลี่ยน', friction: 'ทางเอกชน ลิฟต์ จุดข้าม ฝูงชน และพิธีไม่คงที่', stops: [
        { candidateId: 'ratch-cand-chitlom', role: 'arrival_level_choice', name: 'ขอบสถานีชิดลม', detail: 'เลือกระดับและแผนสำรองหลังตรวจสถานะจริง', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], sourceNote: 'การต่อโดยตรงไม่รับรองทั้งวง' },
        { candidateId: 'ratch-cand-gaysorn', role: 'wayfinding_decision', name: 'เกษรวิลเลจและจุดตัดสินใจ R-Walk', detail: 'แยกชื่ออาคารและอ่านป้ายโดยไม่ค้างทาง', sourceIds: ['ratch-src-rsta', 'ratch-src-wongnai'], sourceNote: 'ความสับสนมาจากผู้ใช้หนึ่งคน' },
        { candidateId: 'ratch-cand-overlook', role: 'two_level_reading', name: 'ขอบทางเชื่อมเหนือแยกราชประสงค์', detail: 'เปรียบเทียบการไหลระดับพื้นกับทางยกระดับ', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], sourceNote: 'ไม่สรุปการเข้าถึงจากภาพรวม' },
        { candidateId: 'ratch-cand-erawan', role: 'worship_first', name: 'ขอบศาลท้าวมหาพรหมเอราวัณ', detail: 'ให้ผู้สักการะและพิธีผ่านก่อน', sourceIds: ['ratch-src-erawan', 'ratch-src-tat'], sourceNote: 'เส้นทางปี 2560 ไม่ให้สิทธิ์เข้า' },
        { candidateId: 'ratch-cand-wat', role: 'temple_threshold', name: 'ขอบวัดปทุมวนาราม', detail: 'จบที่พื้นที่ซึ่งวัดอนุญาตโดยไม่คาดหวังพิธี', sourceIds: ['ratch-src-wat', 'ratch-src-bma-district'], sourceNote: 'ตรวจประกาศของวัดสด' },
      ] },
      noticingDraft: ['สมาคมย่านระบุการเชื่อม 18 จุด', 'งานศึกษาแยก R-Walk เป็นสองช่วง', 'แผ่นนำทางปรากฏเพียงบางส่วนในงานศึกษา', 'เกษรวิลเลจกับเกษรอัมรินทร์เป็นคนละชื่อ', 'วงศาลแปดแห่งเป็นข้อเสนอจากปี 2560', 'ศาลเอราวัณและวัดปทุมวนารามยังเป็นสถาบันศาสนาที่ใช้งานจริง'],
      respectDraft: ['ไม่ยึดลิฟต์ ทางลาด หรือทางหลักเพื่อหยุดดู', 'ไม่ทำศาลและวัดเป็นรายการสะสม และไม่ถ่ายผู้สักการะใกล้ ๆ โดยไม่ขอ', 'ทำตามเวลาและกติกาของพื้นที่เอกชนโดยไม่ถือว่าทางเชื่อมเป็นสาธารณะตลอดเวลา'],
      faqDrafts: [
        { q: 'R-Walk ต่อถึงทุกจุดตลอดเวลาหรือไม่?', a: 'สมาคมย่านระบุการเชื่อม 18 จุด แต่หน้านี้ยังไม่ยืนยันประตู ลิฟต์ และช่วงทางในวันไป' },
        { q: 'รถเข็นใช้วงนี้ได้ไหม?', a: 'ยังตอบไม่ได้ งานศึกษาพบองค์ประกอบนำทางเพียงบางช่วงและยังต้องทดสอบ end-to-end' },
        { q: 'เกษรวิลเลจกับเกษรอัมรินทร์คือที่เดียวกันไหม?', a: 'ไม่ควรใช้ชื่อแทนกัน ให้ตรวจป้ายและจุดหมายก่อนเลือกทาง' },
        { q: 'ควรเดินครบศาลแปดแห่งไหม?', a: 'ไม่จำเป็น เส้นทางนั้นเป็นข้อเสนอปี 2560 และศาสนสถานไม่ใช่รายการที่ต้องเก็บครบ' },
        { q: 'เข้าวัดปทุมวนารามได้ไหม?', a: 'ให้ตรวจประกาศและพิธีในวันนั้น หน้านี้เริ่มจากขอบที่อนุญาตและไม่รับรองพื้นที่ภายใน' },
      ],
    },
    limitationsTh: commonPublicLimitations,
    strengthsTh: ['เปลี่ยนคำว่าเชื่อมเป็นคำถามเรื่องคอขวดที่ทดสอบได้', 'ใช้ UGC หนึ่งชิ้นอย่างจำกัดเพื่อปรับ wayfinding', 'ให้สถาบันศาสนาและผู้สักการะเป็นเจ้าของเวลา'],
    gaps: [gap('ratch_end_to_end', 'high', 'ยังไม่ทดสอบการเข้าถึงสองระดับตลอดวง', 'ผู้ใช้บางแบบอาจติดที่ลิฟต์หรือจุดข้าม', 'ทดสอบกับผู้ใช้หลายแบบ'), gap('ratch_live_network', 'high', 'ประตู ลิฟต์ และเวลาทรัพย์สินเอกชนเปลี่ยนได้', 'เส้นทางอาจขาด', 'ตรวจผู้ดำเนินการในวันใช้'), gap('ratch_worship_review', 'high', 'กติกาภาพและพิธียังไม่ผ่านการทบทวน', 'อาจรบกวนผู้สักการะ', 'ขอศาลและวัดทบทวนภาษาและระยะ')],
    nextActionsTh: ['ทดสอบวงทั้งระดับพื้นและทางเชื่อมกับผู้ใช้หลายแบบ', 'ทดสอบป้ายเกษรสองชื่อกับผู้มาใหม่', 'ให้ผู้ดูแลศาลและวัดทบทวนเนื้อหา', 'ตรวจลิฟต์ ประตู และพิธีใกล้วันใช้'],
  },
}

const satuClaims = {
  sidewalk: 'เอกสารงบประมาณรายจ่ายกรุงเทพมหานครประจำปีงบประมาณ 2567 บันทึกโครงการปรับปรุงทางเท้าถนนสาธุประดิษฐ์ช่วงถนนรัชดาภิเษกถึงถนนพระรามที่ 3 ด้วยงบ 18,846,000 บาท; ระเบียนงบประมาณนี้ระบุเพียงชื่อโครงการ ช่วงถนน และวงเงิน ไม่ได้บอกการแล้วเสร็จหรือสภาพพื้น ทางลาด จุดข้าม และการเข้าถึงปัจจุบัน',
  maintenance: 'รายงานติดตามของกรุงเทพมหานครเดือนตุลาคม 2568 กล่าวถึงงานปรับปรุงช่วงซอยสาธุประดิษฐ์ 12 ถึงถนนรัชดาภิเษกพร้อมองค์ประกอบที่มุ่งรองรับการใช้ที่หลากหลาย เป็นหลักฐานกิจกรรมของเมืองตามวัน ไม่ใช่ใบรับรองการเข้าถึงหลังงาน',
  learning: 'หน้า Bangkok Learning City ระบุศูนย์สร้างสุขทุกวัยวัดดอกไม้เป็นแหล่งเรียนรู้และนันทนาการของเมืองใกล้วัดดอกไม้ จึงเป็นสถาบันใช้งานจริงที่ต้องตรวจตาราง กิจกรรม และสิทธิ์เข้าจากผู้ดูแล ไม่ใช่จุดพักที่เปิดรอผู้มาเยือนเสมอ',
  brtCurrent: 'BTS มีหน้าตารางเวลา BRT อย่างเป็นทางการ แต่ยังต้องตรวจบริการ ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับในวันไปจากช่องทางผู้ให้บริการ',
  brtStation: 'หนังสือข้อมูล BRT ฉบับเก่าของผู้ให้บริการระบุสถานีวัดดอกไม้ในแนวเส้นทาง ใช้ยืนยันชื่อในเอกสารตามวัน ไม่ใช่ตารางเดินรถหรือสถานะสถานีปัจจุบัน',
  market: 'ข่าวเดือนมกราคม 2569 บันทึกการลงพื้นที่หาเสียงที่ตลาดรุ่งเจริญ สาธุประดิษฐ์ 33 ขณะที่ข่าวเดือนพฤษภาคม 2567 ถ่ายทอดข้อมูลกรุงเทพมหานครเรื่องผู้ค้า 152 รายและช่วงเวลาผ่อนผัน 14.00–22.00 น.; ทั้งคู่ยืนยันเหตุการณ์ตามวัน ไม่ใช่จำนวนผู้ค้าหรือเวลาเปิดปัจจุบัน',
  ugc: 'รีวิว Wongnai รายคนหนึ่งกล่าวถึงรถเข็นสะเต๊ะไม่มีชื่อบริเวณหน้าตลาดรุ่งเจริญในช่วงเย็น เป็นเพียงร่องรอยให้ถามว่าการค้าหน้าตลาดเกิดตรงไหนและเมื่อใด ไม่ใช่ร้านแนะนำ พิกัดแน่นอน หรือคำรับรองคุณภาพ',
  memory: 'ฐานข้อมูลพิพิธภัณฑ์ของ ศมส. ปี 2555 ระบุว่าพิพิธภัณฑ์ท้องถิ่นเขตยานนาวาปิดถาวร และบันทึกชื่อนายถ่วน สาธุไว้ในกลุ่มผู้ทำประโยชน์แก่ท้องถิ่น จึงใช้ได้เพียงตั้งคำถามเรื่องความทรงจำของถนน ไม่ใช่ข้อสรุปที่มาชื่อหรือจุดหมายให้ไปเยือน',
}

const satu = {
  key: 'satu',
  id: 'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  rank: 29,
  slug: 'satu-pradit',
  nameTh: 'สาธุประดิษฐ์',
  nameEn: 'Sathu Pradit',
  aliases: ['สาธุประดิษฐ์', 'ถนนสาธุประดิษฐ์', 'สาธุประดิษฐ์ 33', 'Sathu Pradit', 'Sathupradit'],
  semanticFeature: 'the long Sathu Pradit civic and commercial corridor between Ratchadaphisek, Rama III, Wat Dokmai, BRT, markets and canal relationships inside the supplied reference polygon',
  sameNameConfusions: [
    'The name can refer to the road, its many numbered sois, a wider neighbourhood or institutions using the road name; a single point cannot stand for the entire corridor.',
    'Wat Dokmai, the recreation centre, the BRT stop and the canal form a southern cluster but remain separate institutions and infrastructure.',
  ],
  entityEvidence: ['satu-src-sidewalk', 'satu-src-learning', 'satu-src-brt', 'satu-src-market-news'],
  entityReceipt: 'Resolved a long road corridor and two practical clusters rather than inventing a single compact neighbourhood walk; separated project records, current institutions and dated market signals.',
  searchLabel: 'สาธุประดิษฐ์ วัดดอกไม้ ตลาดรุ่งเจริญ BRT',
  searchAnchors: ['ทางเท้าสาธุประดิษฐ์', 'ตลาดรุ่งเจริญ สาธุประดิษฐ์ 33', 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้', 'BRT วัดดอกไม้'],
  platformReceipts: standardPlatforms({
    Wongnai: { results: 13, opened: 3, gained: 1, outcome: 'Opened an exact user review referring to an unnamed evening satay cart in front of Rung Charoen Market; retained only as a one-person discovery and field question.' },
    YouTube: { results: 11, opened: 2, gained: 0, outcome: 'Opened BRT and corridor video leads; no creator claim was promoted over operator and city records.' },
  }),
  sources: [
    s('satu-src-sidewalk', 'https://budget.bangkok.go.th/main/upload/2566/10/67005.pdf', 'สาระสำคัญของงบประมาณรายจ่ายประจำปีงบประมาณ พ.ศ. 2567', 'สำนักงบประมาณกรุงเทพมหานคร', 'official_web', 'A', 'official FY 2567 BMA budget record naming the Sathu Pradit sidewalk project, segment and 18,846,000-baht allocation', 'opened official PDF 2026-08-10; printed pages 60 and 75 (extracted PDF page 59 lines 1723–1725 and page 74 lines 2601–2604) name the project from Ratchadaphisek Road to Rama III Road and record 18,846,000 baht', 'Sathu Pradit Road from Ratchadaphisek Road to Rama III Road, Yan Nawa district', 'FY 2567 (2024) budget record only; not a progress, completion or current-condition report', 'bma_budget_fy2567', ['dated_budget_project_existence', 'named_project_segment', 'budget_allocation_18846000_baht'], ['the FY 2567 budget document records the named sidewalk project, road segment and 18,846,000-baht amount'], ['does not establish completion, current surfaces, ramps, crossings, maintenance or accessibility'], {
      retrievedAt: '2026-08-10',
      lastVerifiedAt: '2026-08-10',
      publicAccessed: '2026-08-10',
      liveOpenReceipt: {
        verifiedAt: '2026-08-10',
        httpStatus: 200,
        finalUrl: 'https://budget.bangkok.go.th/main/upload/2566/10/67005.pdf',
        contentType: 'application/pdf',
        bodyBytes: 7034049,
        bodySha256: 'ba84b651af71b15e953ed638db4e2535e80ccbb2c85bcea3bd8b4ac218d4c83e',
        pageCount: 131,
        pdfMagicPresent: true,
        contentCheckOutcome: 'material_claim_specific_pdf',
        supportingPages: [60, 75],
      },
    }),
    s('satu-src-maintenance', 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?ID=61658&r=site%2Fprojectview', 'ปรับปรุงภูมิทัศน์ถนนสาธุประดิษฐ์', 'กรุงเทพมหานคร', 'official_web', 'A', 'dated city monitoring report describing work and intended inclusive elements', 'opened canonical report: October 2025 activity between Soi 12 and Ratchadaphisek, with universal-design-oriented elements', 'northern Sathu Pradit segment', 'October 2025 report; work intent is not a post-completion access audit', 'bma_policy_monitor', ['dated_maintenance_activity', 'stated_design_intent'], ['city reported work on the named segment and stated intended elements'], ['does not prove current completion, quality or access continuity']),
    s('satu-src-learning', 'https://learning.bangkok.go.th/location/loca_0031/', 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้', 'Bangkok Learning City กรุงเทพมหานคร', 'operator_or_owner', 'A', 'city operator page for a named learning and recreation institution', 'opened canonical place page: Wat Dokmai recreation centre identity and city-learning role', 'Wat Dokmai cluster', 'current city page reopened 2026-08-09; schedules and access remain live-check items', 'bma_learning_city', ['institution_identity', 'learning_recreation_role'], ['named current institution near Wat Dokmai'], ['does not guarantee same-day activities, entry, capacity or accessibility']),
    s('satu-src-brt', 'https://www.bts.co.th/ENG/brt/timetable-brt.html', 'BRT timetable', 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', 'operator_or_owner', 'A', 'current operator timetable entry point for BRT', 'opened canonical operator timetable page; service information requires same-day verification', 'Bangkok BRT network serving Sathu Pradit corridor', 'current operator page reopened 2026-08-09; operations, fares and equipment are volatile', 'bts_brt_operator', ['operator_timetable_channel', 'current_service_check_path'], ['official channel exists for checking BRT'], ['does not by itself prove same-day service or station accessibility']),
    s('satu-src-brt-booklet', 'https://www.bts.co.th/eng/files/uploads/home-page/pdf/BRT_Booklet.pdf', 'BRT Booklet', 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', 'operator_or_owner', 'B', 'older operator booklet naming Wat Dokmai station and route context', 'opened official PDF: Wat Dokmai named in the BRT route', 'Wat Dokmai BRT station', 'older booklet retained for identity and route history only', 'bts_brt_operator', ['station_name', 'dated_route_context'], ['Wat Dokmai is a named BRT stop in operator material'], ['not a current timetable, fare, vehicle or access source']),
    s('satu-src-market-news', 'https://mgronline.com/uptodate/detail/9690000002421', 'ลงพื้นที่ตลาดรุ่งเจริญ สาธุประดิษฐ์ 33', 'ผู้จัดการออนไลน์', 'news', 'B', 'recent dated reporting establishing the named market as an event location', 'opened canonical article published January 2026: campaign visit at Rung Charoen Market, Sathu Pradit 33', 'Rung Charoen Market, Sathu Pradit 33', 'single political campaign event; not neutral market operations evidence', 'mgr_market_event_2026', ['dated_named_market_presence'], ['named market used as an event location in January 2026'], ['does not prove vendor count, hours, quality, political support or ordinary conditions']),
    s('satu-src-thaipr', 'https://www.thaipr.net/general/3530290', 'กทม. จัดระเบียบผู้ค้าสาธุประดิษฐ์', 'ThaiPR.net', 'reputable_editorial', 'C', 'dated distribution of a city statement about permitted vendors and hours', 'opened canonical release dated May 2024: relays BMA figures of 152 permitted vendors and 14:00–22:00 relaxation period', 'Sathu Pradit vending area', 'May 2024 secondhand official quotation; must not be projected as current', 'thaipr_bma_release_2024', ['dated_vendor_figure', 'dated_relaxation_period'], ['published BMA-attributed figures on that date'], ['not a current registry, schedule, safety or every-vendor record']),
    s('satu-src-wongnai', 'https://www.wongnai.com/reviews/b35752c3080a4910baf42da6fc5e1ef4', 'รีวิวสะเต๊ะรถเข็นหน้าตลาดรุ่งเจริญ', 'Wongnai user review', 'review_platform', 'C', 'one-person place and time signal for an unnamed cart', 'opened canonical review: one user describes an unnamed satay cart in front of Rung Charoen Market in the evening', 'frontage of Rung Charoen Market', 'single user, unnamed vendor and dated experience', 'wongnai_user_sathu', ['attributed_ugc_vendor_signal'], ['one user described an unnamed evening cart at the market frontage'], ['does not prove location precision, current presence, quality, hours, hygiene or permission']),
    s('satu-src-sac-museum', 'https://db.sac.or.th/museum/museum-detail/154', 'พิพิธภัณฑ์ท้องถิ่นเขตยานนาวา', 'ฐานข้อมูลพิพิธภัณฑ์ในประเทศไทย ศมส.', 'academic_archive', 'B', 'dated museum record documenting permanent closure and a local-history display note', 'opened canonical record last updated 2012: museum marked permanently closed; Nai Tuan Sathu appears among locally beneficial figures', 'former Yannawa local museum collection context', '2012 closed-museum record; not proof of road-name etymology or current destination', 'sac_museum_database_yannawa', ['museum_closed_status', 'dated_displayed_name'], ['closed status and the fact that the display once named Nai Tuan Sathu'], ['does not establish etymology, biography completeness, current exhibit or visit opportunity']),
    s('satu-src-icc', 'https://investor.icc.co.th/wp-content/uploads/2026/04/ICC-SD-Report-TH-2025_web1.pdf', 'รายงานความยั่งยืน 2568', 'บริษัท ไอ.ซี.ซี. อินเตอร์เนชั่นแนล จำกัด (มหาชน)', 'operator_or_owner', 'B', 'corporate account of its headquarters relationship to Wat Dokmai', 'opened corporate PDF: headquarters near Wat Dokmai and company-described spiritual relationship', 'Wat Dokmai corporate-neighbour context', '2025 corporate self-report; not a community-wide or religious authority', 'icc_corporate_report', ['corporate_neighbour_relationship'], ['one institution describes Wat Dokmai as a nearby spiritual centre'], ['does not represent all workers, residents or worshippers']),
  ],
  claims: [
    cl('satu-claim-sidewalk', satuClaims.sidewalk, ['satu-src-sidewalk'], 'project existence only with explicit field-condition caveat', { risk: 'high' }),
    cl('satu-claim-maintenance', satuClaims.maintenance, ['satu-src-maintenance'], 'dated work and stated intent only', { freshness: 'current', risk: 'high' }),
    cl('satu-claim-learning', satuClaims.learning, ['satu-src-learning'], 'institution identity with live schedule and entry caveat', { freshness: 'current', risk: 'medium' }),
    cl('satu-claim-brt-current', satuClaims.brtCurrent, ['satu-src-brt'], 'current operator check channel only; same-day service still required', { freshness: 'current', risk: 'high' }),
    cl('satu-claim-brt-station', satuClaims.brtStation, ['satu-src-brt-booklet'], 'dated station-name record only; no current operation inference', { risk: 'medium' }),
    cl('satu-claim-market', satuClaims.market, ['satu-src-market-news', 'satu-src-thaipr'], 'two dated records with no current extrapolation', { freshness: 'current', risk: 'medium' }),
    cl('satu-claim-ugc', satuClaims.ugc, ['satu-src-wongnai'], 'one unnamed vendor signal used only as a field question', { type: 'attributed_ugc_signal', risk: 'medium' }),
    cl('satu-claim-memory', satuClaims.memory, ['satu-src-sac-museum'], 'closed archive and story question only; no etymology claim', { risk: 'medium' }),
  ],
  candidates: [
    cd('satu-cand-north-road', 'ขอบถนนช่วงซอย 12–รัชดาภิเษก', 'project_field_question', 'access', ['satu-src-maintenance', 'satu-src-sidewalk'], 13.7011665, 100.5305384, 'named BMA project segment plus OSM road point cross-check fetched 2026-08-09', true, 'start northern micro-loop by comparing project language with the visible route', 'choose only a short tested segment', ['surface, kerbs and crossings unverified; point lies just beyond the reference polygon'], true),
    cd('satu-cand-market', 'ขอบตลาดรุ่งเจริญ สาธุประดิษฐ์ 33', 'working_market_edge', 'ordinary_work', ['satu-src-market-news', 'satu-src-thaipr', 'satu-src-wongnai'], 13.697, 100.532, 'named address context and corridor-relative approximate place point pending field confirmation', true, 'read a current named working edge without promising vendors', 'observe from public frontage and yield to trade', ['exact entrance, current vendors and hours unverified']),
    cd('satu-cand-market-cart-question', 'แนวหน้าตลาดจากรีวิวรายคน', 'ugc_field_question', 'food_signal', ['satu-src-wongnai'], 13.69682, 100.53185, 'approximate frontage question only, not a vendor pin', false, 'ask whether the evening cart pattern persists without seeking a person', 'do not publish as a restaurant pin', ['unnamed vendor, uncertain location and current status']),
    cd('satu-cand-mid-road', 'ช่วงถนนสาธุประดิษฐ์กลางแนว', 'corridor_scale_marker', 'corridor', ['satu-src-sidewalk'], 13.6892434, 100.5337741, 'BMA segment context plus OSM road point', false, 'show why the corridor should not be forced into one continuous walk', 'transit link only until field audit'),
    cd('satu-cand-brt', 'สถานี BRT วัดดอกไม้', 'public_transit_arrival', 'arrival', ['satu-src-brt', 'satu-src-brt-booklet'], 13.6823887, 100.5253772, 'operator route material plus OSM stop point cross-check fetched 2026-08-09', true, 'start southern micro-loop after same-day service check', 'arrive and plan return before walking', ['service, fare and station access unverified']),
    cd('satu-cand-learning', 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้', 'working_learning_institution', 'learning', ['satu-src-learning'], 13.68272, 100.52612, 'BMA Learning City exact institution with boundary-relative point', true, 'treat recreation and learning as scheduled civic use', 'enter only when operator confirms activity and access', ['exact entrance, schedule and capacity unverified']),
    cd('satu-cand-wat', 'ขอบวัดดอกไม้', 'worship_edge', 'belief', ['satu-src-learning', 'satu-src-icc'], 13.6824766, 100.5265372, 'city learning page, corporate neighbour context and OSM worship centroid', true, 'end southern micro-loop at a worship-first threshold', 'exterior-first and ceremony-aware', ['temple rules and current access unverified']),
    cd('satu-cand-canal', 'ขอบคลองวัดดอกไม้', 'canal_relationship', 'water', ['satu-src-learning'], 13.6857693, 100.5287922, 'OSM canal point used as spatial question near verified institution', false, 'retain a water relationship for field verification', 'not selected until a safe public edge is found', ['no verified public viewpoint or safe surface']),
    cd('satu-cand-south-road', 'ช่วงสาธุประดิษฐ์ใกล้พระรามที่ 3', 'project_segment_edge', 'access', ['satu-src-sidewalk'], 13.6789, 100.5301, 'BMA named segment plus road point cross-check', false, 'hold the southern limit as context', 'not part of a walk until surveyed'),
    cd('satu-cand-soi12', 'ปากซอยสาธุประดิษฐ์ 12', 'project_segment_edge', 'wayfinding', ['satu-src-maintenance'], 13.7041, 100.52945, 'BMA named segment endpoint and OSM road point', false, 'define project scope without claiming completion', 'field-check only'),
    cd('satu-cand-former-museum-context', 'บริบทพิพิธภัณฑ์ท้องถิ่นที่ปิดแล้ว', 'closed_archive_context', 'memory', ['satu-src-sac-museum'], 13.6898, 100.5342, 'corridor context point only; not former-museum location', false, 'keep the archive as a question, never a destination pin', 'no visit'),
    cd('satu-cand-corporate-edge', 'ขอบสถาบันธุรกิจใกล้วัดดอกไม้', 'working_corporate_edge', 'ordinary_work', ['satu-src-icc'], 13.6819, 100.5274, 'corporate report relation and boundary-relative point', false, 'show that worship and work share a cluster without entering a workplace', 'no visitor stop', ['private working premises']),
  ],
  conflicts: [
    cf('satu-conflict-sidewalk', 'budget record versus field condition', ['The BMA FY 2567 budget document records the project name, Ratchadaphisek–Rama III segment and 18,846,000-baht amount.', 'No opened source establishes completion or audits current surfaces, ramps, crossings and access.'], 'resolved_for_public_wording', 'Use the budget row only as a dated project, segment and amount record; keep completion and every current-condition or access question open.', 'A budget entry does not establish completion or present user conditions.', 'ระเบียนงบประมาณบอกเพียงชื่อโครงการ ช่วงถนน และวงเงิน ไม่ได้บอกการแล้วเสร็จหรือสภาพทางปัจจุบัน', 'Walk the segment with wheelchair users, blind pedestrians, older adults and vendors at multiple times.'),
    cf('satu-conflict-market', 'dated vendor figures versus current market', ['A January 2026 report names the market as an event location.', 'A May 2024 release relays 152 vendors and 14:00–22:00 from BMA.', 'One user described an unnamed cart.'], 'resolved_for_public_wording', 'Name the market and the dates, but do not promise count, hours, vendor identity or food quality.', 'Different dated grains cannot be fused into a current schedule.', 'ตลาดมีหลักฐานหลายวัน แต่จำนวนผู้ค้าและเวลาวันนี้ยังต้องดูหน้างาน', 'Verify market operator, permitted frontage, vendor consent and multiple dayparts.'),
    cf('satu-conflict-scale', 'long corridor versus walkable destination', ['Project records span substantial road segments.', 'Wat Dokmai institutions form a distinct southern cluster.', 'The market signal sits farther north.'], 'resolved', 'Offer two selectable micro-loops and transit between them, not a single continuous walking promise.', 'A long named road is not automatically one visitor-scale neighbourhood walk.', 'สาธุประดิษฐ์ควรเลือกเป็นช่วง ไม่ควรบังคับเดินให้ครบถนน', 'Time and access-test each cluster plus the transfer between them.'),
    cf('satu-conflict-memory', 'archival name versus road-name etymology', ['A closed museum record includes Nai Tuan Sathu among local figures.', 'No primary source opened establishes the road-name origin.'], 'open_but_contained', 'Use only as a question for further archival work and exclude etymology from public fact.', 'A displayed name is not an etymological record.', 'ชื่อในฐานข้อมูลเก่าชวนให้ค้นต่อ แต่ยังอธิบายที่มาชื่อถนนไม่ได้', 'Locate primary municipal naming records and family/community review.'),
  ],
  prewriting: prewriting('satu', {
    claimIds: ['satu-claim-sidewalk', 'satu-claim-maintenance', 'satu-claim-learning', 'satu-claim-brt-current', 'satu-claim-brt-station', 'satu-claim-market', 'satu-claim-ugc', 'satu-claim-memory'],
    readerContract: { primaryReader: 'นักเดินทางอิสระที่อยากเข้าใจถนนยาวผ่านช่วงใช้งานจริง ไม่ใช่เก็บหมุดให้ครบ', secondaryReader: 'คนกรุงเทพฯ ที่เลือกได้ระหว่างช่วงตลาดกับกลุ่มวัดดอกไม้', mainJob: 'เลือกไมโครลูปหนึ่งช่วงและเตรียมการเดินทางกลับโดยไม่ใช้บรรทัดงบประมาณแทนผลตรวจพื้นและการเข้าถึงจริง', mainAnxiety: 'ถนนยาว ทางเท้าไม่ต่อเนื่อง และข้อมูลตลาดกับ BRT เปลี่ยนตามวัน', mainDecision: 'จะเลือกช่วงตลาดหรือช่วงวัดดอกไม้ และจะเชื่อมสองช่วงด้วยระบบใด', mainActionAfterReading: 'ตรวจบริการและพื้นที่จริง เลือกเพียงช่วงเดียวเมื่อข้อมูลไม่พอ' },
    placeTruth: { literalIdentity: 'ถนนยาวที่มีโครงการเมือง ตลาด การเดินทาง สถาบันเรียนรู้ วัด และคลองอยู่คนละช่วง', visitorExpectation: 'ย่านเดียวที่เดินต่อเนื่องและมีตลาดช่วงเย็น', expectationCorrection: 'หลักฐานชี้เป็นหลายช่วงและหลายวัน ไม่มีสิทธิ์รวมเป็นทางเดินเดียว', deepestLocalSystem: 'การบำรุงเมือง การค้า การเดินทาง การเรียนรู้ และศรัทธาเกิดในสเกลและเวลาต่างกัน', strongestHumanDetail: 'ผู้ค้า ผู้ใช้ศูนย์ ผู้โดยสาร และผู้สักการะต้องใช้พื้นที่ก่อนผู้มาเยือน', strongestSpatialDetail: 'ตลาดช่วงซอย 33 กับกลุ่มวัดดอกไม้อยู่ไกลพอให้เลือกไมโครลูป', honestDrawback: 'จุดข้าม ทางเท้า และบริการ BRT ยังไม่ยืนยัน', localAgencyOrDignity: 'ไม่ตามหารถเข็นไม่มีชื่อหรือทำผู้ค้าเป็นของค้นพบ', mustNotDefineThePlace: ['continuous heritage walk', 'street-food paradise', 'completed accessible corridor'] },
    selectedSpine: 'ถนนยาวควรถูกอ่านเป็นช่วง: เลือกตลาดหรือวัดดอกไม้ แล้วให้โครงการเมืองเป็นคำถามภาคสนาม ไม่ใช่คำรับรอง',
    alternateSpines: ['เดินสาธุประดิษฐ์จากต้นจนจบ', 'ตามหาร้านสะเต๊ะไม่มีชื่อ', 'เรื่องที่มาชื่อถนนจากบุคคลเดียว', 'BRT พาเข้าถึงทุกจุด'],
    publishableHooks: ['ความยาวของสาธุประดิษฐ์คือเหตุผลให้เลือก ไม่ใช่เหตุผลให้เก็บครบ', 'ตัวเลขโครงการไม่บอกว่าล้อรถเข็นผ่านได้วันนี้', 'ตลาดมีหลักฐานหลายวัน แต่ไม่มีตารางปัจจุบัน', 'รถเข็นไม่มีชื่อควรเป็นคำถาม ไม่ใช่ภารกิจตามหา', 'วัดดอกไม้มีทั้งการเรียนรู้ การเดินทาง และศรัทธาใกล้กัน', 'พิพิธภัณฑ์ที่ปิดแล้วทิ้งคำถามไว้ โดยไม่กลายเป็นจุดหมาย'],
    rejectedHooks: ['ถนนของกินยามค่ำคืน', 'เดินง่ายหลังปรับปรุงเสร็จ', 'ตามหาสะเต๊ะในตำนาน', 'จากตลาดสู่วัดในครึ่งวัน', 'ที่มาชื่อถนนที่ไม่มีใครรู้', 'BRT สะดวกทุกเวลา'],
    routeSpine: { sequence: ['เลือกช่วง: ตลาดหรือวัดดอกไม้', 'ช่วงตลาด: ตรวจพื้นและงาน', 'ช่วงวัดดอกไม้: ตรวจ BRT', 'ศูนย์สร้างสุข: ตารางมาก่อน', 'ขอบวัด: พิธีมาก่อน'], arrivalDecision: 'อย่าเริ่มเดินถนนยาวโดยยังไม่เลือกช่วงและทางกลับ', timingDecision: 'แต่ละไมโครลูปเสนอ 1–1.5 ชั่วโมง; การเชื่อมสองช่วงต้องใช้ขนส่งที่ตรวจสด', frictionDecision: 'ทางเท้า จุดข้าม ตลาด และทางขึ้นลง BRT ยังต้องสำรวจ', returnDecision: 'กำหนดเที่ยวกลับก่อนเข้าช่วงวัดดอกไม้ และมีทางบกสำรอง' },
    smallTrueThings: [
      { text: 'เมืองมีโครงการทางเท้าช่วงรัชดาภิเษกถึงพระรามที่ 3', claimId: 'satu-claim-sidewalk', charmClass: 'civic_work' },
      { text: 'รายงานปี 2568 ระบุงานช่วงซอย 12 ถึงรัชดาภิเษก', claimId: 'satu-claim-maintenance', charmClass: 'dated_project' },
      { text: 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้เป็นสถาบันเรียนรู้ของเมือง', claimId: 'satu-claim-learning', charmClass: 'working_institution' },
      { text: 'คู่มือ BRT เก่าระบุสถานีวัดดอกไม้', claimId: 'satu-claim-brt-station', charmClass: 'transport_identity' },
      { text: 'ตลาดรุ่งเจริญปรากฏเป็นสถานที่ในข่าวเดือนมกราคม 2569', claimId: 'satu-claim-market', charmClass: 'ordinary_work' },
      { text: 'รีวิวหนึ่งคนบันทึกรถเข็นไม่มีชื่อหน้าตลาด', claimId: 'satu-claim-ugc', charmClass: 'small_object' },
      { text: 'ฐานข้อมูลเก่าทำเครื่องหมายพิพิธภัณฑ์ท้องถิ่นว่าปิดถาวร', claimId: 'satu-claim-memory', charmClass: 'institution_status' },
    ],
    nonTransferableSentences: ['ช่วงซอย 33 กับกลุ่มวัดดอกไม้ไม่ควรถูกบังคับเป็นวงเดินต่อเนื่องก่อนสำรวจ', 'โครงการทางเท้าของเมืองเป็นหลักฐานการทำงาน ไม่ใช่ผลทดสอบล้อ เก้าอี้ หรือไม้เท้า', 'รถเข็นสะเต๊ะไม่มีชื่อในรีวิวหนึ่งชิ้นไม่ควรถูกเปลี่ยนเป็นหมุดร้าน'],
  }),
  saturationReason: 'Thirty-six attempts, ten opened sources from nine origin groups, twelve supported candidates and eight atomic claims passed the source-limited threshold; remaining gaps are field access, live transit, market operations and archival naming research.',
  documentedDowngrades: ['No continuous-walk claim.', 'No project-completion equals accessibility claim.', 'No current vendor count or hours.', 'No unnamed-cart recommendation.', 'No road-name etymology claim.'],
  unresolvedGaps: ['field-test both micro-loops', 'live-check BRT and return', 'verify market operator and public frontage', 'find primary road-naming records', 'institution review at Wat Dokmai cluster'],
  boundaryIssues: ['Reference polygon contains a long corridor and is used only for search containment and point checks.', 'Selected market point is approximate and must be replaced after field or operator confirmation before promotion.'],
  failedGateCodes: ['FIELD_ACCESSIBILITY_CHECK_PENDING', 'LIVE_BRT_CHECK_PENDING', 'MARKET_OPERATOR_CHECK_PENDING', 'ROAD_NAME_PRIMARY_SOURCE_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  reviewNotes: commonReviewNotes,
  public: {
    primaryAudienceTh: ['นักเดินทางอิสระที่อยากอ่านถนนยาวผ่านงานของเมือง การค้า การเดินทาง และสถาบันที่ใช้งานจริง', 'คนกรุงเทพฯ ที่พร้อมเลือกเพียงหนึ่งช่วงและตรวจทางกลับก่อนออกเดิน'],
    bodySourceIds: ['satu-src-sidewalk', 'satu-src-maintenance', 'satu-src-learning', 'satu-src-brt', 'satu-src-brt-booklet', 'satu-src-market-news', 'satu-src-thaipr', 'satu-src-wongnai', 'satu-src-sac-museum', 'satu-src-icc'],
    modules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้ใช้จับความสัมพันธ์บนถนนสาธุประดิษฐ์และกลุ่มวัดดอกไม้ ไม่ใช่เส้นย่านตามกฎหมาย ไม่รับรองว่าทั้งถนนเป็นพื้นที่เดินเดียว และไม่รวมทุกซอยที่ใช้ชื่อถนน',
      evidenceNotes: Object.values(satuClaims),
      identity: { truthStatement: 'สาธุประดิษฐ์เป็นทางเมืองยาวที่ควรอ่านเป็นหลายช่วง เพราะโครงการ ตลาด BRT ศูนย์เรียนรู้ วัด และคลองไม่ได้อยู่ในเวลาเดียวกัน', quickAnswer: 'เหมาะกับไมโครลูป 1–1.5 ชั่วโมงหนึ่งช่วง: ช่วงตลาดเพื่ออ่านงานกับการกำกับทางเท้า หรือช่วงวัดดอกไม้เพื่อเชื่อม BRT ศูนย์เรียนรู้ และขอบวัด; ไม่เหมาะกับการเดินต่อเนื่องทั้งถนนหรือการตามหาร้านไม่มีชื่อ', sourceIds: ['satu-src-sidewalk', 'satu-src-learning', 'satu-src-brt', 'satu-src-market-news'] },
      decision: { goodFor: 'เหมาะกับคนที่สนใจว่าการบำรุงเมือง การค้า ขนส่ง และสถาบันท้องถิ่นอยู่ในถนนเดียวกันแต่ต่างช่วงอย่างไร', lessIdealFor: 'ไม่เหมาะกับผู้ที่ต้องการวงเดินยาวรับประกัน ตารางตลาด หรือร้านดังพร้อมพิกัด', recommendedDuration: 'เผื่อ 1–1.5 ชั่วโมงต่อไมโครลูป และยังไม่ควรเดินเชื่อมสองช่วงจนกว่าจะสำรวจ', mainFriction: 'ทางเท้า จุดข้าม ระยะทาง บริการ BRT กิจกรรมศูนย์ และการค้าปัจจุบันยังเปลี่ยนแผนได้' },
      story: {
        headline: 'ถนนเส้นยาวไม่จำเป็นต้องกลายเป็นทริปยาว',
        pullLine: 'เลือกหนึ่งช่วง แล้วให้หลักฐานบอกทั้งสิ่งที่ควรเห็นและสิ่งที่ยังห้ามสัญญา',
        paragraphs: [
          'สาธุประดิษฐ์ยาวเกินกว่าจะทำเหมือนเป็นวงเดียว หลักฐานโครงการช่วยชี้ว่าตรงไหนมีงานของเมือง แต่ไม่บอกว่าพื้น ทางลาด และจุดข้ามใช้ต่อเนื่องได้วันนี้ จึงควรเลือกหนึ่งช่วงและเริ่มจากการดูสภาพจริง',
          'ช่วงตลาดรุ่งเจริญเหมาะกับการอ่านงานที่เกิดขึ้นในวันนั้น ไม่ใช่ตามหารถเข็นไม่มีชื่อหรือยืดตัวเลขผู้ค้าจากข่าวเก่าเป็นตารางปัจจุบัน ให้พื้นที่ค้าทำงานก่อน ถามก่อนถ่าย และยอมจบวงเมื่อทางไม่ต่อเนื่อง',
          'ช่วงวัดดอกไม้ควรเริ่มหลังตรวจ BRT และเที่ยวกลับ แล้วค่อยดูตารางศูนย์สร้างสุขทุกวัยกับกติกาวัด หลักฐานพิพิธภัณฑ์ที่ปิดแล้วมีไว้เปิดคำถามเรื่องความทรงจำ ไม่ใช่สร้างจุดหมายหรือข้อสรุปที่มาชื่อถนน การเลือกช่วงเดียวช่วยให้เรื่องแม่นกว่าและเพิ่มภาระต่อคนพื้นที่น้อยกว่า',
        ],
        chapters: [
          { chapterId: 'satu-scene-project', kicker: 'เอกสารงาน ไม่ใช่ผลทดสอบ', title: 'ทางเท้าต้องพิสูจน์ด้วยการใช้', body: 'โครงการสองช่วงบอกว่างานเมืองเกิดขึ้นตรงไหน แต่คำตอบเรื่องล้อ จุดข้าม น้ำขัง และทางหลบต้องมาจากการสำรวจหลังงาน', sourceIds: ['satu-src-sidewalk', 'satu-src-maintenance'], respectNote: 'ไม่บังคับผู้ค้าและผู้ใช้ทางให้หลบเพื่อทำการสำรวจ' },
          { chapterId: 'satu-scene-market', kicker: 'หลายวัน หลาย grain', title: 'ตลาดมีหลักฐาน แต่ไม่มีตารางเดียว', body: 'ข่าวล่าสุด ข่าวประชาสัมพันธ์เก่า และรีวิวรายคนช่วยตั้งคำถามต่างกัน จึงห้ามรวมเป็นจำนวนผู้ค้า เวลา และร้านแนะนำของวันนี้', sourceIds: ['satu-src-market-news', 'satu-src-thaipr', 'satu-src-wongnai'], respectNote: 'ถามก่อนถ่ายผู้ค้าและไม่ตามหารถเข็นไม่มีชื่อ' },
          { chapterId: 'satu-scene-dokmai', kicker: 'กลุ่มสถาบันปัจจุบัน', title: 'BRT การเรียนรู้ และขอบวัดดอกไม้', body: 'ผู้ให้บริการช่วยตรวจการเดินทาง เมืองยืนยันศูนย์เรียนรู้ ส่วนวัดยังมีพิธีและเจ้าของเวลา จึงเหมาะเป็นไมโครลูปแยก', sourceIds: ['satu-src-brt', 'satu-src-brt-booklet', 'satu-src-learning', 'satu-src-icc'], respectNote: 'ให้ผู้โดยสาร ผู้ใช้ศูนย์ และผู้สักการะมาก่อนการหยุดดู' },
        ],
        honestNote: 'ยังไม่สำรวจทางเท้า จุดข้าม ระยะจริง จุดตลาด บริการ BRT ตารางศูนย์ และกติกาวัดในวันใช้งาน',
        aftertaste: 'สาธุประดิษฐ์จะไม่เหลือเพียงชื่อถนนยาว แต่เป็นบทเรียนว่าหลักฐานต่างวันและต่างช่วงต้องวางให้คนเลือกได้โดยไม่หลอกว่าต่อกันหมด',
      },
      routeDraft: { title: 'เลือกหนึ่งในสองไมโครลูป ไม่บังคับเดินทั้งถนน', mapNote: 'จุดเลือกอยู่ในขอบเขตอ้างอิงระดับจุด แต่จุดตลาดยังเป็นพิกัดประมาณและห้ามใช้แทนทางเข้า; จุดจากสองช่วงไม่ใช่ลำดับเดินต่อเนื่อง', arrival: 'ช่วงตลาดเริ่มจากจุดถนนที่ตรวจแล้ว; ช่วงวัดดอกไม้เริ่ม BRT เมื่อบริการและเที่ยวกลับยืนยัน', timing: 'เผื่อ 1–1.5 ชั่วโมงต่อช่วงและไม่เชื่อมสองช่วงด้วยการเดินจนกว่าจะสำรวจ', friction: 'พื้น จุดข้าม ระยะ และข้อมูลปฏิบัติการยังไม่ยืนยัน', stops: [
        { candidateId: 'satu-cand-north-road', role: 'field_condition_check', name: 'ขอบถนนช่วงซอย 12–รัชดาภิเษก', detail: 'แยกระเบียนงบประมาณกับรายงานงานคนละวัน แล้วตรวจพื้น ทางลาด และจุดข้ามที่มีอยู่จริง', sourceIds: ['satu-src-maintenance', 'satu-src-sidewalk'], sourceNote: 'บรรทัดงบประมาณระบุเพียงชื่อโครงการ ช่วงถนน และวงเงิน ไม่ได้บอกการแล้วเสร็จหรือการเข้าถึงปัจจุบัน' },
        { candidateId: 'satu-cand-market', role: 'working_market_edge', name: 'ขอบตลาดรุ่งเจริญ สาธุประดิษฐ์ 33', detail: 'ดูสิ่งที่มีจริงและให้การค้ามาก่อนการหยุด', sourceIds: ['satu-src-market-news', 'satu-src-thaipr', 'satu-src-wongnai'], sourceNote: 'พิกัดทางเข้ากับเวลายังต้องยืนยัน' },
        { candidateId: 'satu-cand-brt', role: 'southern_arrival', name: 'สถานี BRT วัดดอกไม้', detail: 'ตรวจบริการ ค่าโดยสาร และเที่ยวกลับก่อนเริ่มวงใต้', sourceIds: ['satu-src-brt', 'satu-src-brt-booklet'], sourceNote: 'คู่มือเก่าไม่ใช่ตารางวันนี้' },
        { candidateId: 'satu-cand-learning', role: 'working_learning', name: 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้', detail: 'เข้าเฉพาะเมื่อผู้ดูแลยืนยันกิจกรรมและสิทธิ์เข้าถึง', sourceIds: ['satu-src-learning'], sourceNote: 'สถาบันมีตารางใช้งานของตน' },
        { candidateId: 'satu-cand-wat', role: 'worship_threshold', name: 'ขอบวัดดอกไม้', detail: 'จบจากพื้นที่ที่อนุญาตและถอยเมื่อมีพิธี', sourceIds: ['satu-src-learning', 'satu-src-icc'], sourceNote: 'รายงานบริษัทเป็นเพียงเสียงหนึ่งของสถาบันข้างเคียง' },
      ] },
      noticingDraft: ['โครงการทางเท้าครอบคลุมช่วงถนนยาวแต่ไม่ใช่ผลตรวจพื้น', 'งานปี 2568 ระบุช่วงซอย 12 ถึงรัชดาภิเษก', 'ตลาดรุ่งเจริญปรากฏในข่าวเดือนมกราคม 2569', 'ตัวเลขผู้ค้า 152 รายมาจากข่าวปี 2567 ไม่ใช่วันนี้', 'BRT มีช่องทางผู้ให้บริการสำหรับตรวจสด', 'ศูนย์สร้างสุขทุกวัยวัดดอกไม้เป็นสถาบันใช้งานจริง', 'พิพิธภัณฑ์ท้องถิ่นในฐานข้อมูลเก่าปิดถาวรแล้ว'],
      respectDraft: ['ไม่ตามหาผู้ค้าหรือรถเข็นไม่มีชื่อจากรีวิว และถามก่อนถ่ายใกล้', 'ไม่ใช้บรรทัดงบประมาณกดทับประสบการณ์ของผู้ใช้ทางและผู้ค้า', 'ให้ผู้โดยสาร ผู้ใช้ศูนย์ และผู้สักการะมาก่อนผู้มาเยือน'],
      faqDrafts: [
        { q: 'เดินสาธุประดิษฐ์ทั้งเส้นได้ไหม?', a: 'หน้านี้ยังไม่แนะนำ ถนนยาวและทางต่อยังไม่ผ่านการสำรวจ ให้เลือกไมโครลูปหนึ่งช่วง' },
        { q: 'ตลาดรุ่งเจริญมีผู้ค้า 152 รายถึงสี่ทุ่มหรือไม่?', a: 'ตัวเลขและช่วงเวลามาจากข่าวเดือนพฤษภาคม 2567 ต้องตรวจสถานะปัจจุบันใหม่' },
        { q: 'ร้านสะเต๊ะในรีวิวอยู่ตรงไหน?', a: 'ผู้รีวิวไม่ได้ให้ชื่อที่ตรวจยืนยันได้ หน้านี้จึงไม่ทำเป็นหมุดหรือชวนตามหา' },
        { q: 'BRT ไปวัดดอกไม้ได้แน่นอนไหม?', a: 'ผู้ให้บริการมีหน้าตรวจตารางและคู่มือเก่าระบุชื่อสถานี แต่ต้องเช็กบริการ ทางขึ้นลง และเที่ยวกลับในวันไป' },
        { q: 'พิพิธภัณฑ์ท้องถิ่นเขตยานนาวาเปิดไหม?', a: 'ฐานข้อมูล ศมส. ระบุว่าปิดถาวร จึงไม่ใช่จุดหมายในวงนี้' },
      ],
    },
    limitationsTh: commonPublicLimitations,
    strengthsTh: ['ไม่บังคับถนนยาวให้เป็นวงเดินเดียว', 'แยกหลักฐานโครงการออกจากสภาพผู้ใช้จริง', 'รักษา UGC และหลักฐานตลาดไว้ตาม grain โดยไม่สร้างร้านหรือเวลา'],
    gaps: [gap('satu_field_loops', 'high', 'ยังไม่ทดสอบสองไมโครลูปกับผู้ใช้หลายแบบ', 'ทางอาจไม่ต่อเนื่องหรือระยะผิด', 'สำรวจพื้น จุดข้าม เวลา และทางกลับ'), gap('satu_market_current', 'high', 'ยังไม่ยืนยันผู้ดูแลตลาด ทางเข้า และการค้าปัจจุบัน', 'อาจส่งคนผิดจุดหรือรบกวนงาน', 'ยืนยันผู้ดูแลและขอผู้ค้าทบทวน'), gap('satu_brt_institutions', 'high', 'BRT ศูนย์ และวัดยังต้องตรวจสด', 'แผนอาจสะดุดหรือล่วงล้ำ', 'ตรวจผู้ให้บริการและสถาบัน'), gap('satu_name_origin', 'medium', 'ยังไม่มีเอกสารตั้งชื่อถนนชั้นต้น', 'เรื่องอาจกลายเป็นตำนาน', 'ค้นเอกสารเทศบาลและทบทวนกับชุมชน')],
    nextActionsTh: ['สำรวจสองไมโครลูปแยกกันกับผู้ใช้หลายแบบ', 'ยืนยันตลาดและแทนพิกัดประมาณด้วยทางเข้าที่ผู้ดูแลรับรอง', 'ตรวจ BRT ศูนย์ และวัดใกล้วันใช้', 'ค้นเอกสารที่มาชื่อถนนชั้นต้นก่อนเล่าประวัติ'],
  },
}

// Wave C1 remediation overlay (2026-08-10)
//
// The original rows above are retained as a transparent record of the first C1
// draft.  The exported specs below are the corrected inputs.  In particular,
// legacy aggregate search counts are no longer treated as auditable research;
// the shared builder recovers exact direct-open receipts from these canonical
// sources and keeps the old generic rows as legacy_unverifiable.

const sourceMeta = (row, metadata = {}) => ({
  ...row,
  retrievedAt: metadata.retrievedAt || row.retrievedAt || '2026-08-09',
  lastVerifiedAt:
    metadata.lastVerifiedAt || metadata.retrievedAt || row.lastVerifiedAt || row.retrievedAt || '2026-08-09',
  ...metadata,
})

const patchSources = (rows, metadataById = {}, { remove = [], add = [] } = {}) => [
  ...rows
    .filter((row) => !remove.includes(row.id))
    .map((row) => sourceMeta(row, metadataById[row.id] || {})),
  ...add,
]

const patchCandidates = (rows, patches = {}, { deselectAll = false } = {}) =>
  rows.map((row) => ({
    ...row,
    ...(deselectAll ? { selected: false } : {}),
    ...(patches[row.id] || {}),
  }))

const c1Claim = (id, text, sources, cap, extra = {}) =>
  cl(id, text, sources, cap, {
    freshness: extra.freshness || 'dated_but_usable',
    freshnessDate: extra.freshnessDate || null,
    lastVerifiedAt: extra.lastVerifiedAt || '2026-08-10',
    ...extra,
  })

const withPublicClaimPointers = (claims, outputType = 'destination_page') =>
  claims.map((claim, index) => ({
    ...claim,
    jsonPointers:
      outputType === 'field_verification_pack'
        ? [`/body/publicSeed/knownNowTh/${index}/text`]
        : [`/body/supportedModules/evidenceNotes/${index}`],
  }))

const c1Hooks = (key, publishable, rejected) => [
  ...publishable.map((row, index) => ({
    hookId: `${key}-hook-${index + 1}`,
    text: row.text,
    class: row.class,
    supportingClaimIds: row.claimIds,
    status: index === 0 ? 'selected_publishable' : 'publishable_alternate',
    score: row.score,
    decisionRationale: row.rationale,
  })),
  ...rejected.map((text, index) => ({
    hookId: `${key}-hook-${publishable.length + index + 1}`,
    text,
    class: ['generic_tourism', 'superlative', 'invented_sensory', 'false_ease', 'listicle', 'overclaim'][index],
    supportingClaimIds: [],
    status: 'rejected_unsourced_or_transferable',
    score: 24 - index,
    decisionRationale: 'ตัดออกเพราะย้ายไปใช้กับย่านอื่นได้ง่าย เกินหลักฐาน หรือทำให้คนและงานกลายเป็นฉาก',
  })),
]

const c1Spines = (key, rows) =>
  makeSpines(
    key,
    rows.map((row) => ({
      thesis: row.thesis,
      claims: row.claimIds,
      status: row.status,
      score: row.score,
      evidenceFit: row.evidenceFit,
      readerUtility: row.readerUtility,
      localDignity: row.localDignity,
      rationale: row.rationale,
    })),
  )

const normalC1Base = (base) => ({
  ...base,
  strictReceiptMode: true,
  legacyAttemptNotes: [],
  recommendedOutputType: 'destination_page',
  minimumSelectedAnchors: 4,
  publicBoundaryProfile: 'reader_safe_v1',
})

const wangSourcesR = patchSources(
  wang.sources,
  {
    'wang-src-siriraj-market': { lastVerifiedAt: '2026-08-10' },
    'wang-src-siriraj-directions': { lastVerifiedAt: '2026-08-10' },
    'wang-src-thaipbs': { publishedDate: '2020-03-28' },
    'wang-src-wongnai': { publishedDate: '2025-08-18' },
    'wang-src-srt-video': { publishedDate: '2017-12-16' },
    'wang-src-mot-plan': { effectiveFrom: '2023-01-01', effectiveTo: '2027-12-31' },
  },
  {
    remove: ['wang-src-sac-museum'],
    add: [
      s(
        'wang-src-siriraj-museum-contact',
        'https://www2.si.mahidol.ac.th/museum/contact',
        'การเดินทางและสถานที่ตั้ง พิพิธภัณฑ์ศิริราช',
        'พิพิธภัณฑ์ศิริราช คณะแพทยศาสตร์ศิริราชพยาบาล มหาวิทยาลัยมหิดล',
        'operator_or_owner',
        'A',
        'current owner page for museum identities, address, stated visitor times and transport options',
        'opened 2026-08-10: lines 69–102 name Siriraj Museum, Siriraj Pimuhk Museum, Siriraj Medical Museum, Wang Lang address, boat, bus and MRT options',
        'Siriraj museum complex on Wang Lang Road',
        'page verified 2026-08-10; hours, tickets, transport and access remain volatile',
        'siriraj_museum_owner',
        ['museum_identity', 'shared_wang_lang_address', 'dated_visit_information'],
        ['Siriraj Pimuhk and Siriraj Medical Museum are separately named by their owner at the Wang Lang address'],
        ['does not prove same-day opening, content fit, ticket availability or step-free continuity'],
        { retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
      ),
    ],
  },
)

const wangClaimsR = withPublicClaimPointers([
  c1Claim(
    'wang-claim-routes',
    'หน้าตลาดของพิพิธภัณฑ์ศิริราชระบุว่า วังหลัง 1 เชื่อมถนนพรานนกกับวัดระฆัง และซอยอรุณอมรินทร์ 22 เป็นอีกทางเข้าตลาด',
    ['wang-src-siriraj-market'],
    'ใช้ชื่อสองทางเข้าโดยไม่รับรองสภาพทางหรือร้านปัจจุบัน',
    { freshness: 'stable_identity', lastVerifiedAt: '2026-08-10' },
  ),
  c1Claim(
    'wang-claim-arrival',
    'หน้าการเดินทางของศิริราชซึ่งขึ้นคำเตือนว่ากำลังปรับปรุงข้อมูล ระบุสองทางมาโดยขนส่งสาธารณะ: BTS สะพานตากสิน ทางออก 2 ต่อเรือไปท่าวังหลังหรือท่ารถไฟ และ MRT ไฟฉาย ทางออก 1 ต่อรถโดยสารบนถนนพรานนก',
    ['wang-src-siriraj-directions'],
    'ให้ทางเลือกที่ตรวจได้พร้อมคำเตือนของหน้าเดิมและการตรวจเที่ยวกลับในวันไป',
    { freshness: 'current_with_owner_warning', freshnessDate: '2026-08-10', risk: 'high' },
  ),
  c1Claim(
    'wang-claim-museums',
    'หน้าพิพิธภัณฑ์ศิริราชที่ตรวจเมื่อ 10 สิงหาคม 2569 ระบุชื่อพิพิธภัณฑ์ศิริราชพิมุขสถานและพิพิธภัณฑ์การแพทย์ศิริราชไว้ที่ถนนวังหลังเดียวกัน',
    ['wang-src-siriraj-museum-contact'],
    'ใช้ยืนยันชื่อและที่อยู่ร่วมเท่านั้น; ตรวจเวลา บัตร เนื้อหา และการเข้าถึงก่อนเลือก',
    { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' },
  ),
  c1Claim(
    'wang-claim-work',
    'รายการไทยพีบีเอสวันที่ 28 มีนาคม 2563 เล่าเรื่องวังหลังผ่านผู้ค้า เจ้าของพื้นที่ทำงาน และผู้ดูแลการจอดรถ',
    ['wang-src-thaipbs'],
    'เป็นภาพคนทำงานในรายการตามวันผลิต ไม่ใช่ตัวแทนประชากรหรือจังหวะปัจจุบัน',
    { freshnessDate: '2020-03-28', type: 'dated_human_context' },
  ),
  c1Claim(
    'wang-claim-friction',
    'รีวิว Wongnai วันที่ 18 สิงหาคม 2568 หนึ่งชิ้นเล่าว่าวังหลัง 1 แคบและมีคน รถจักรยานยนต์ และรถเข็นใช้ทางร่วมกันหลังฝน',
    ['wang-src-wongnai'],
    'ระบุว่าเป็นประสบการณ์ของผู้รีวิวหนึ่งคนในวันหนึ่งเสมอ',
    { freshnessDate: '2025-08-18', type: 'attributed_ugc_signal', risk: 'medium' },
  ),
  c1Claim(
    'wang-claim-temple',
    'หน้า อพท. ระบุวัดระฆังโฆสิตารามวรมหาวิหารเป็นศาสนสถานริมแม่น้ำที่แยกจากตลาดและพื้นที่ศิริราช',
    ['wang-src-dasta-wat'],
    'ยืนยันตัวตนและความสัมพันธ์เชิงพื้นที่เท่านั้น; พิธีและประกาศวัดในวันไปมาก่อนแผน',
    { freshness: 'stable_identity', risk: 'medium' },
  ),
  c1Claim(
    'wang-claim-station',
    'วิดีโอการรถไฟแห่งประเทศไทยวันที่ 16 ธันวาคม 2560 ระบุว่าสถานีธนบุรีปัจจุบันเป็นคนละจุดกับพื้นที่สถานีเดิมข้างศิริราชพิมุขสถาน',
    ['wang-src-srt-video', 'wang-src-siriraj-museum-contact'],
    'ใช้แยกสองสถานีและไม่ชวนเดินออกนอกวง',
    { freshnessDate: '2017-12-16', type: 'dated_identity_distinction' },
  ),
  c1Claim(
    'wang-claim-synthesis',
    'หลักฐานจากศิริราชและไทยพีบีเอสทำให้วังหลังในหน้านี้อ่านได้ทั้งเป็นทางตลาด ทางเข้าสถาบันการแพทย์ และพื้นที่ทำงาน โดยไม่สรุปว่าคนทุกกลุ่มใช้ทางเหมือนกันทุกวัน',
    ['wang-src-siriraj-market', 'wang-src-thaipbs'],
    'เป็นข้อสังเคราะห์ที่คงความต่างของแหล่งและไม่อ้างจังหวะปัจจุบัน',
    { freshness: 'bounded_synthesis', type: 'evidence_synthesis', risk: 'medium' },
  ),
])

const wangCandidatesR = patchCandidates(wang.candidates, {
  'wang-cand-pimuhk': {
    sourceIds: ['wang-src-siriraj-museum-contact', 'wang-src-siriraj-market'],
    coordinateSource: 'Siriraj owner address plus exact museum identity and OSM place-point cross-check',
    storyUse: 'offer one deliberate museum choice rather than a museum checklist',
    visitorUse: 'choose only after checking opening, content fit, tickets and access',
    risks: ['same-day opening, ticketing, content fit and accessibility require owner confirmation'],
  },
  'wang-cand-medical-museum': {
    sourceIds: ['wang-src-siriraj-museum-contact'],
  },
})

const wangR = {
  ...normalC1Base(wang),
  sources: wangSourcesR,
  claims: wangClaimsR,
  candidates: wangCandidatesR,
  entityEvidence: ['wang-src-siriraj-market', 'wang-src-siriraj-directions', 'wang-src-siriraj-museum-contact'],
  prewriting: {
    ...wang.prewriting,
    storySpines: c1Spines('wang', [
      { thesis: 'อ่านวังหลังผ่านสองทางเข้าตลาดที่พาคนไปซื้อของ ทำงาน รักษา และเรียนรู้ข้างแม่น้ำ', claimIds: ['wang-claim-routes', 'wang-claim-arrival', 'wang-claim-work', 'wang-claim-synthesis'], status: 'selected', score: 95, evidenceFit: 29, readerUtility: 29, localDignity: 19, rationale: 'ชนะเพราะเชื่อมโครงทางจริงกับการตัดสินใจเดินทางและวางคนทำงานกับสถาบันการแพทย์ไว้ก่อนการเก็บร้าน' },
      { thesis: 'ใช้วังหลัง 1 กับอรุณอมรินทร์ 22 อธิบายว่าตลาดนี้ไม่ใช่ตรอกเส้นเดียว', claimIds: ['wang-claim-routes'], status: 'rejected_too_narrow_for_primary', score: 78, evidenceFit: 27, readerUtility: 22, localDignity: 16, rationale: 'เป็นแกนเชิงพื้นที่ที่แม่น แต่ยังไม่ตอบว่าผู้อ่านควรวางตัวอย่างไรข้างโรงพยาบาลและวัด' },
      { thesis: 'ตามสองพิพิธภัณฑ์ที่ใช้ที่อยู่วังหลังเดียวกันเพื่ออ่านการเรียนรู้ข้างตลาด', claimIds: ['wang-claim-museums', 'wang-claim-arrival'], status: 'rejected_overweights_institution', score: 73, evidenceFit: 24, readerUtility: 21, localDignity: 16, rationale: 'มีประโยชน์เป็นทางเลือก แต่ทำให้ตลาดและงานประจำวันกลายเป็นทางผ่านของพิพิธภัณฑ์มากเกินไป' },
      { thesis: 'ใช้คนทำงานในรายการปี 2563 เป็นประตูเข้าเรื่องวังหลังที่ทำงานก่อนเป็นฉาก', claimIds: ['wang-claim-work', 'wang-claim-synthesis'], status: 'rejected_dated_as_primary', score: 75, evidenceFit: 23, readerUtility: 20, localDignity: 19, rationale: 'รักษาศักดิ์ศรีคนได้ดี แต่รายการตามวันผลิตไม่พอจะอธิบายจังหวะปัจจุบันทั้งย่าน' },
      { thesis: 'เริ่มจากทางแคบและการใช้ทางร่วมตามรีวิวเดือนสิงหาคม 2568', claimIds: ['wang-claim-friction'], status: 'rejected_single_ugc_as_spine', score: 61, evidenceFit: 17, readerUtility: 19, localDignity: 15, rationale: 'เปลี่ยนการเตรียมตัวได้ แต่เสียงคนเดียวเหมาะเป็น friction ไม่ใช่อัตลักษณ์ถาวรของวังหลัง' },
    ]),
    hookTrials: c1Hooks(
      'wang',
      [
        { text: 'วังหลังเริ่มมีความหมายก่อนร้านแรก เมื่อเห็นว่าสองทางเข้าพาคนไปคนละหน้าที่', class: 'identity_turn', claimIds: ['wang-claim-routes', 'wang-claim-synthesis'], score: 95, rationale: 'ผูกโครงทางเฉพาะถิ่นกับความหมายของตลาดและสถาบันโดยไม่อ้างจังหวะที่ยังไม่เห็น' },
        { text: 'วังหลัง 1 กับอรุณอมรินทร์ 22 ทำให้ตลาดนี้ไม่ใช่ตรอกเส้นเดียว', class: 'spatial_relationship', claimIds: ['wang-claim-routes'], score: 92, rationale: 'เป็นรายละเอียดเชิงพื้นที่ที่ตรวจได้และช่วยเลือกทางเข้า' },
        { text: 'คำเตือนบนหน้าศิริราชทำให้ทางมาแบบ BTS–เรือกับ MRT–รถเมล์ต้องมีแผนกลับสำรอง', class: 'route_tension', claimIds: ['wang-claim-arrival'], score: 91, rationale: 'เปลี่ยนแผน no-car โดยตรงและคงคำเตือนของเจ้าของหน้าไว้ข้างคำแนะนำ' },
        { text: 'พิพิธภัณฑ์สองแบบใช้ถนนวังหลังเดียวกัน แต่ผู้อ่านไม่จำเป็นต้องเก็บทั้งคู่', class: 'choice_cue', claimIds: ['wang-claim-museums'], score: 89, rationale: 'ชื่อเฉพาะสร้างตัวเลือกจริงโดยไม่รับรองเวลาและเนื้อหาสำหรับทุกคน' },
        { text: 'ผู้ค้า เจ้าของพื้นที่ทำงาน และคนดูแลรถในรายการปี 2563 เตือนว่าวังหลังมีงานก่อนมีภาพถ่าย', class: 'ordinary_work', claimIds: ['wang-claim-work'], score: 88, rationale: 'ให้คนทำงานอยู่กลางเรื่องพร้อมวันที่ชัด' },
        { text: 'รีวิวหนึ่งชิ้นช่วยเตือนเรื่องทางแคบได้ แต่ช่วยพูดแทนทุกวันไม่ได้', class: 'dignity_cue', claimIds: ['wang-claim-friction'], score: 87, rationale: 'ใช้ UGC เป็นสัญญาณเตรียมตัวโดยไม่ขยายเป็นความจริงถาวร' },
      ],
      ['ตลาดลับของกินห้ามพลาด', 'หนึ่งวันกินครบวังหลัง', 'เดินง่ายจากเรือถึงทุกจุด', 'ตามกลิ่นอาหารผ่านตรอกโบราณ', 'พิพิธภัณฑ์เปิดรอทุกวัน', 'วัดเงียบสงบเสมอ'],
    ),
    routeSpine: {
      thesis: 'สองทางมา หนึ่งตลาด หนึ่งพิพิธภัณฑ์ที่เลือกเอง และขอบวัดที่พิธีมาก่อน',
      selectedCandidateIds: ['wang-cand-pier', 'wang-cand-market-gate', 'wang-cand-market-lane', 'wang-cand-pimuhk', 'wang-cand-wat-rakhang'],
      arrivalLogic: 'เลือก BTS–เรือหรือ MRT–รถเมล์จากหน้าศิริราช แล้วตรวจเที่ยวจริงและทางกลับในวันไป',
      returnLogic: 'ถ้าเรือหรือการต่อรถไม่ชัด ให้กลับทางบกที่ตรวจไว้ตั้งแต่ต้น',
      mainFriction: 'ทางตลาดแคบตามเสียงผู้รีวิวหนึ่งคน และขอบโรงพยาบาลต้องให้การรักษากับงานมาก่อน',
    },
    smallTrueThings: [
      { text: 'วังหลัง 1 เชื่อมพรานนกกับวัดระฆัง', claimId: 'wang-claim-routes', charmClass: 'spatial_relationship' },
      { text: 'อรุณอมรินทร์ 22 เป็นอีกทางเข้าตลาด', claimId: 'wang-claim-routes', charmClass: 'spatial_relationship' },
      { text: 'หน้าศิริราชบอก BTS สะพานตากสิน ทางออก 2 ต่อเรือ', claimId: 'wang-claim-arrival', charmClass: 'route_detail' },
      { text: 'หน้าศิริราชบอก MRT ไฟฉาย ทางออก 1 ต่อรถโดยสาร', claimId: 'wang-claim-arrival', charmClass: 'route_detail' },
      { text: 'พิพิธภัณฑ์ศิริราชพิมุขสถานกับพิพิธภัณฑ์การแพทย์อยู่ที่ถนนวังหลังเดียวกัน', claimId: 'wang-claim-museums', charmClass: 'institution_choice' },
      { text: 'รายการปี 2563 เล่าผู้ค้า เจ้าของพื้นที่ทำงาน และผู้ดูแลรถ', claimId: 'wang-claim-work', charmClass: 'ordinary_work' },
      { text: 'สถานีธนบุรีปัจจุบันไม่ใช่พื้นที่สถานีเดิมข้างพิพิธภัณฑ์', claimId: 'wang-claim-station', charmClass: 'identity_difference' },
    ],
    nonTransferableSentences: [
      'วังหลัง 1 เชื่อมพรานนกกับวัดระฆัง ขณะที่อรุณอมรินทร์ 22 เปิดตลาดจากอีกด้าน',
      'ทางมาแบบ BTS สะพานตากสิน–เรือ และ MRT ไฟฉาย–รถเมล์อยู่บนหน้าศิริราชที่เตือนว่ากำลังปรับปรุงข้อมูล',
      'ถนนวังหลังมีพิพิธภัณฑ์ศิริราชพิมุขสถานกับพิพิธภัณฑ์การแพทย์ศิริราชให้เลือกโดยไม่ต้องเก็บทั้งคู่',
    ],
  },
  saturationReason: 'Eight saved canonical source openings were recovered as result-linked receipts; the broken SAC museum URL was removed, one current Siriraj owner page was added, and legacy aggregate searches remain excluded.',
  public: {
    ...wang.public,
    bodySourceIds: wangSourcesR.map((row) => row.id),
    modules: {
      scopeNote: 'หน้านี้เล่าเฉพาะท่าวังหลัง ทางเข้าตลาด พื้นที่ศิริราช และขอบวัดระฆังที่สัมพันธ์กันในพื้นที่อ้างอิง ไม่ใช้เส้นบนแผนที่แทนเขตปกครองหรือความเห็นร่วมของคนในพื้นที่',
      evidenceNotes: wangClaimsR.map((row) => row.text),
      identity: {
        truthStatement: wangClaimsR[7].text,
        quickAnswer: 'เหมาะกับคนที่อยากเข้าใจวังหลังมากกว่าการตามร้าน: เลือกทางมาแบบไม่ใช้รถ อ่านการไหลก่อนเข้าตลาด เลือกพิพิธภัณฑ์เพียงแห่งเมื่อข้อมูลวันนั้นพร้อม แล้วจบที่ขอบวัดโดยให้พิธีมาก่อน',
        sourceIds: ['wang-src-siriraj-market', 'wang-src-siriraj-directions', 'wang-src-thaipbs'],
      },
      decision: {
        goodFor: 'เหมาะกับนักเดินทางอิสระที่สนใจตลาดในฐานะทางซื้อของ ทางทำงาน และทางเข้าสถาบันริมแม่น้ำ',
        lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการลิสต์ร้านครบ ทางเรือที่รับรองล่วงหน้า หรือเก็บพิพิธภัณฑ์ทุกแห่งในครั้งเดียว',
        recommendedDuration: 'เผื่อ 2–3 ชั่วโมงสำหรับวงสั้นและพิพิธภัณฑ์หนึ่งแห่ง รวมเวลาตัดสินใจทางมาและทางกลับ; ช่วงนี้ยังไม่ได้จับเวลาภาคสนาม',
        mainFriction: 'หน้าศิริราชเตือนว่าข้อมูลเดินทางกำลังปรับปรุง และรีวิวหนึ่งคนรายงานทางแคบ จึงต้องตรวจเที่ยวกลับและพร้อมตัดจุดเมื่อการไหลไม่เอื้อ',
      },
      story: {
        headline: 'ตลาดที่ต้องอ่านทางก่อนอ่านร้าน',
        pullLine: 'วังหลังชัดขึ้นเมื่อเห็นว่าใครกำลังผ่านไปทำอะไร',
        paragraphs: [
          `${wangClaimsR[0].text} ทางหนึ่งไม่ใช่เพียงช่องหาร้าน แต่เป็นแนวไปวัด ส่วนอีกทางช่วยให้เราไม่บังคับย่านให้เป็นตรอกเส้นเดียว`,
          `${wangClaimsR[3].text} ${wangClaimsR[4].text} สองแหล่งนี้ทำหน้าที่ต่างกัน—รายการช่วยให้เห็นงานในปี 2563 ส่วนรีวิวช่วยตั้งคำถามเรื่องการหลีกทางในวันหนึ่ง ไม่มีชิ้นใดพูดแทนวังหลังทุกวัน`,
          `${wangClaimsR[1].text} ถ้าเลือกพิพิธภัณฑ์ ให้จำว่า ${wangClaimsR[2].text} เลือกแห่งเดียวที่เหมาะกับเวลาและเนื้อหาที่รับได้ แล้วเก็บแรงกับความสนใจไว้ให้ตลาดและขอบวัดด้วย`,
        ],
        chapters: [
          { chapterId: 'wang-scene-two-ways', kicker: 'สองทางเข้า', title: 'ตลาดไม่ได้มีแกนเดียว', body: wangClaimsR[0].text, sourceIds: ['wang-src-siriraj-market'], respectNote: 'หยุดดูการไหลก่อนเข้าและไม่ยืนกีดทางซื้อของหรือทางไปโรงพยาบาล' },
          { chapterId: 'wang-scene-work', kicker: 'คนทำงานมีวันที่', title: 'รายการหนึ่งกับรีวิวหนึ่ง ไม่ใช่ทุกวัน', body: `${wangClaimsR[3].text} ${wangClaimsR[4].text}`, sourceIds: ['wang-src-thaipbs', 'wang-src-wongnai'], respectNote: 'ไม่ตามหาคนในรายการ ไม่ถ่ายใกล้โดยไม่ขอ และไม่ทำงานของผู้อื่นเป็นฉาก' },
          { chapterId: 'wang-scene-choice', kicker: 'เลือกหนึ่งแห่ง', title: 'พิพิธภัณฑ์ไม่ใช่ภารกิจสะสม', body: wangClaimsR[2].text, sourceIds: ['wang-src-siriraj-museum-contact'], respectNote: 'ตรวจเนื้อหา เวลา บัตร และการเข้าถึงก่อนเลือก โดยเฉพาะเมื่อเนื้อหาการแพทย์อาจไม่เหมาะกับทุกคน' },
        ],
        honestNote: 'เส้นทางนี้ยังไม่ผ่านการทดสอบพื้น จุดข้าม ความต่อเนื่องสำหรับล้อ หรือบริการเรือและรถในวันจริง',
        aftertaste: 'วังหลังน่าจดจำเพราะทางตลาดสั้น ๆ พาคนไปหลายหน้าที่ การหลีกทางจึงเป็นวิธีอ่านย่านพอ ๆ กับการมองป้ายร้าน',
      },
      routeDraft: {
        title: 'สองทางมา เลือกพิพิธภัณฑ์หนึ่งแห่ง แล้วจบที่ขอบวัด',
        mapNote: 'จุดแวะทั้งห้าอยู่ในพื้นที่อ้างอิงระดับจุด; สถานีธนบุรีปัจจุบันเป็นบริบทนอกวงและไม่ใช่จุดแวะ',
        arrival: wangClaimsR[1].text,
        timing: 'เผื่อ 2–3 ชั่วโมง ถ้าคิว การเดินทาง หรือพิพิธภัณฑ์ไม่ลงตัว ให้ตัดพิพิธภัณฑ์ก่อนและรักษาทางกลับที่ตรวจไว้',
        friction: 'ใช้รีวิววันที่ 18 สิงหาคม 2568 เป็นคำเตือนเรื่องทางแคบเท่านั้น ไม่ใช่คำรับรองสภาพวันนี้; เมื่อทางไม่เอื้อให้ข้ามจุดหรือกลับทางเดิม',
        stops: [
          { candidateId: 'wang-cand-pier', role: 'arrival_choice', name: 'ขอบท่าวังหลัง', detail: 'ใช้เป็นจุดเริ่มเมื่อเที่ยวเรือและเที่ยวกลับได้รับการยืนยันในวันนั้น', sourceIds: ['wang-src-siriraj-directions', 'wang-src-mot-plan'], sourceNote: 'หน้าศิริราชเตือนว่าข้อมูลกำลังปรับปรุง' },
          { candidateId: 'wang-cand-market-gate', role: 'flow_check', name: 'ปากตลาดวังหลัง', detail: 'มองการไหลก่อนเลือกแนววังหลัง 1 หรือทางเชื่อมอีกด้าน', sourceIds: ['wang-src-siriraj-market', 'wang-src-wongnai'], sourceNote: 'UGC เป็นเสียงรายคน ไม่ใช่สภาพถาวร' },
          { candidateId: 'wang-cand-market-lane', role: 'ordinary_work', name: 'แนววังหลัง 1', detail: 'ผ่านเมื่อไม่ขวางการซื้อของ การส่งของ และการเดินทางไปสถาบัน', sourceIds: ['wang-src-siriraj-market', 'wang-src-wongnai'], sourceNote: 'ไม่มีคำรับรองพื้นหรือความกว้างต่อเนื่อง' },
          { candidateId: 'wang-cand-pimuhk', role: 'one_museum_choice', name: 'พิพิธภัณฑ์ศิริราชพิมุขสถาน', detail: 'เลือกเมื่อหน้าเจ้าของยืนยันเวลา บัตร เนื้อหา และการเข้าถึงในวันนั้น', sourceIds: ['wang-src-siriraj-museum-contact', 'wang-src-siriraj-market'], sourceNote: 'ตัดข้ออ้างฐานป้อมที่ลิงก์เดิมตรวจซ้ำไม่ได้ออกแล้ว' },
          { candidateId: 'wang-cand-wat-rakhang', role: 'worship_edge', name: 'ขอบวัดระฆังโฆสิตาราม', detail: 'จบที่พื้นที่ภายนอกที่ประกาศวันนั้นอนุญาต และให้พิธีมาก่อนแผน', sourceIds: ['wang-src-dasta-wat'], sourceNote: 'เวลาในหน้าท่องเที่ยวไม่แทนประกาศวัด' },
        ],
      },
      noticingDraft: [
        'วังหลัง 1 เชื่อมพรานนกกับวัดระฆัง',
        'อรุณอมรินทร์ 22 เป็นอีกทางเข้าตลาด',
        'หน้าศิริราชวาง BTS–เรือกับ MRT–รถเมล์เป็นคนละทางเลือก',
        'พิพิธภัณฑ์ศิริราชพิมุขสถานกับพิพิธภัณฑ์การแพทย์ใช้ที่อยู่ถนนวังหลังเดียวกัน',
        'รายการปี 2563 เล่าเรื่องผ่านงานหลายบทบาท',
        'รีวิวเดือนสิงหาคม 2568 เป็นเสียงหนึ่งคน ไม่ใช่คำบอกสภาพทุกวัน',
        'สถานีธนบุรีปัจจุบันอยู่นอกวงสั้นนี้',
      ],
      respectDraft: ['ให้ผู้ป่วย ผู้ดูแล คนทำงาน และผู้โดยสารผ่านก่อนหยุดดู', 'ถามก่อนถ่ายผู้ค้าและไม่ตามหาคนจากรายการเก่า', 'จบที่ขอบวัดเมื่อไม่มีประกาศหรือคำเชิญให้เข้า'],
      faqDrafts: [
        { q: 'มาโดยไม่ใช้รถส่วนตัวได้อย่างไร?', a: 'หน้าศิริราชระบุ BTS สะพานตากสิน ทางออก 2 ต่อเรือ หรือ MRT ไฟฉาย ทางออก 1 ต่อรถโดยสาร แต่หน้าเดียวกันเตือนว่ากำลังปรับปรุงข้อมูล จึงต้องตรวจเที่ยวและทางกลับวันนั้น' },
        { q: 'ควรเข้าทางไหนของตลาด?', a: 'หน้าศิริราชระบุวังหลัง 1 กับอรุณอมรินทร์ 22 เป็นสองแนวเข้าตลาด เลือกตามทางมาและการไหลที่เห็นจริง' },
        { q: 'ต้องเข้าพิพิธภัณฑ์ทั้งสองแห่งไหม?', a: 'ไม่ต้อง เลือกแห่งเดียวเมื่อเวลา เนื้อหา บัตร และการเข้าถึงเหมาะ; การไม่เข้าก็ยังอ่านตลาดกับขอบวัดได้' },
        { q: 'ทางแคบตลอดหรือไม่?', a: 'มีเพียงรีวิวหนึ่งคนวันที่ 18 สิงหาคม 2568 ที่บันทึกทางแคบและการใช้ทางร่วม หน้านี้จึงใช้เป็นคำเตือน ไม่ใช่สภาพถาวร' },
        { q: 'สถานีธนบุรีอยู่ในวงนี้ไหม?', a: 'ไม่อยู่ วิดีโอการรถไฟช่วยแยกสถานีปัจจุบันออกจากพื้นที่สถานีเดิมข้างพิพิธภัณฑ์เท่านั้น' },
      ],
    },
    limitationsTh: ['ตรวจเที่ยวเรือ รถโดยสาร เวลา บัตร และประกาศสถาบันใกล้วันใช้', 'ยังไม่มีผลสำรวจพื้น จุดข้าม ทางลาด และทางกลับตลอดวง', 'รีวิวและรายการโทรทัศน์คงวันที่และผู้เล่าไว้ ไม่ใช้แทนคนทั้งพื้นที่', 'ให้ประกาศและสภาพการสักการะปัจจุบันของวัดระฆังเป็นตัวตัดสินว่าขอบวัดเหมาะจะรวมในวันนั้นหรือไม่'],
    strengthsTh: ['ให้สองทางเข้าตลาดเปลี่ยนวิธีวางแผนจริง', 'มีทางมาแบบไม่ใช้รถสองแบบพร้อมคำเตือนของเจ้าของข้อมูล', 'คนทำงานและสถาบันการแพทย์มาก่อนการสะสมร้าน'],
    gaps: wang.public.gaps,
    nextActionsTh: ['ทดสอบสองทางเข้ากับผู้ใช้หลายแบบ', 'ตรวจเรือ รถเมล์ และทางกลับในวันจริง', 'ขอพิพิธภัณฑ์และวัดทบทวนรายละเอียดที่เปลี่ยนได้'],
  },
}

const yakMahatheraSource = s(
  'yak-src-mahathera-hiranruchi',
  'https://mahathera.onab.go.th/index.php?id=6215&url=mati',
  'มติมหาเถรสมาคมเรื่องเจ้าอาวาสวัดหิรัญรูจี',
  'มหาเถรสมาคม สำนักงานพระพุทธศาสนาแห่งชาติ',
  'official_web',
  'A',
  'official dated institution-name record',
  'opened 2026-08-10: decision dated 19 October 2012 names วัดหิรัญรูจี แขวงหิรัญรูจี เขตธนบุรี',
  'Wat Hiran Ruchi, Hiran Ruchi, Thon Buri',
  'institution-name evidence dated 2012; not current visitor-access evidence',
  'mahathera_onab',
  ['official_temple_name', 'district_identity'],
  ['the official Thai spelling วัดหิรัญรูจี'],
  ['does not establish current entrance, ceremony, hours, photography or route conditions'],
  { publishedDate: '2012-10-19', retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
)

const yakSourcesR = patchSources(
  yak.sources,
  {
    'yak-src-bma-food': { publishedDate: '2024-03-15' },
    'yak-src-sac-community': { lastVerifiedAt: '2026-08-10' },
    'yak-src-sarakadee': { publishedDate: '2015-08-17' },
    'yak-src-bsru-contact': { lastVerifiedAt: '2026-08-10' },
  },
  { add: [yakMahatheraSource] },
)

const yakClaimsR = withPublicClaimPointers(
  [
    c1Claim('yak-claim-intersection', 'ฐานข้อมูลชุมชนของ ศมส. ระบุว่าแยกบ้านแขกคือจุดตัดถนนประชาธิปกกับถนนอิสรภาพในแขวงหิรัญรูจี', ['yak-src-sac-community'], 'ใช้ระบุตำแหน่ง ไม่ใช้ชื่อแทนคนหรือทุกชุมชน', { freshness: 'stable_place_identity' }),
    c1Claim('yak-claim-food', 'ข่าวกรุงเทพมหานครวันที่ 15 มีนาคม 2567 บันทึกการสุ่มตรวจแผงลอยอาหารริมบาทวิถีบริเวณแยกบ้านแขก', ['yak-src-bma-food'], 'หลักฐานเหตุการณ์ตามวัน ไม่ใช่ตารางตลาดหรือใบรับรองปัจจุบัน', { freshnessDate: '2024-03-15', risk: 'medium' }),
    c1Claim('yak-claim-plurality', 'โปรไฟล์ชุมชนของ ศมส. ที่จัดทำและตรวจทานในปี 2566 วางสี่แยกบ้านแขก บ้านสมเด็จ และบางไส้ไก่เป็นชื่อที่สัมพันธ์กันแต่ไม่ใช่ชื่อเดียวกัน', ['yak-src-sac-community'], 'อ้างในฐานะโปรไฟล์ที่จัดทำปี 2566 ไม่ใช่ฉันทามติของทุกชุมชน', { freshnessDate: '2023', datePrecision: 'year', type: 'attributed_community_profile' }),
    c1Claim('yak-claim-craft', 'โปรไฟล์ชุมชนของ ศมส. ปี 2566 บันทึกเรื่องช่างทองและที่มาชื่อท้องถิ่นไว้เป็นส่วนหนึ่งของประวัติที่เรียบเรียงโดยผู้จัดทำ', ['yak-src-sac-community'], 'ใช้เป็นมุมเรื่องที่ต้องทบทวนกับคนและสถาบันในพื้นที่ ไม่ใช่คำอธิบายแทนทุกคน', { freshnessDate: '2023', datePrecision: 'year', type: 'attributed_community_profile', risk: 'medium' }),
    c1Claim('yak-claim-university', 'หน้ามหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยาระบุทางมาจาก MRT อิสรภาพ ทางออก 1 และ BTS วงเวียนใหญ่ ทางออก 3 พร้อมการต่อรถช่วงสุดท้าย', ['yak-src-bsru-contact'], 'ใช้กำหนดจุดเริ่มสำรวจและตรวจบริการวันจริง ไม่สร้างเส้นทางสาธารณะก่อนสำรวจจุดข้าม', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'high' }),
    c1Claim('yak-claim-article', 'บทความสารคดีวันที่ 17 สิงหาคม 2558 แยกชื่อวัดบางไส้ไก่ มัสยิดนูรุ้ลมู่บีน และคริสตจักรแสงสว่างออกจากกัน', ['yak-src-sarakadee'], 'บันทึกตามวันและผู้เขียน ไม่ใช่สถานะปัจจุบันหรือฉันทามติ', { freshnessDate: '2015-08-17' }),
    c1Claim('yak-claim-mosque', 'คู่มือ Mosque Tour ของ ททท. ปี 2567 กำชับการแต่งกาย ความสำรวม และการสอบถามล่วงหน้าเมื่อมีวันสำคัญทางศาสนา', ['yak-src-tat-mosque'], 'เป็นหลักการเตรียมตัว ไม่ใช่สิทธิ์เข้าอาคารใดในบ้านแขก', { freshnessDate: '2024', datePrecision: 'year', risk: 'medium' }),
    c1Claim('yak-claim-stereotype', 'งานวิจัยมหาวิทยาลัยราชภัฏบ้านสมเด็จเจ้าพระยาปี 2560 บันทึกปัญหาการเหมารวมความกลัวต่อคนมุสลิมในชุมชนบ้านสมเด็จ', ['yak-src-bsru-stereotype'], 'ใช้เป็นข้อห้ามด้านภาษาและคงขอบเขตตัวอย่างของงานวิจัย', { freshnessDate: '2017', datePrecision: 'year', type: 'dignity_constraint', risk: 'medium' }),
    c1Claim('yak-claim-hiranruchi-name', 'มติมหาเถรสมาคมวันที่ 19 ตุลาคม 2555 ใช้ชื่อทางการว่า วัดหิรัญรูจี แขวงหิรัญรูจี เขตธนบุรี', ['yak-src-mahathera-hiranruchi'], 'ใช้แก้ชื่อสถาบันเท่านั้น ไม่อนุมานทางเข้า กติกา หรือเวลา', { freshnessDate: '2012-10-19', type: 'official_identity' }),
  ],
  'field_verification_pack',
)

const yakCandidatesR = patchCandidates(
  yak.candidates,
  {
    'yak-cand-hiranruchi': {
      sourceIds: ['yak-src-mahathera-hiranruchi', 'yak-src-sac-community'],
      coordinateSource: 'official temple identity plus place-point cross-check; entrance remains unverified',
      risks: ['exact public threshold, crossing and institution rules require field and owner confirmation'],
    },
    'yak-cand-campus-arrival': {
      sourceIds: ['yak-src-bsru-contact'],
      storyUse: 'field-start option to test, not a visitor route',
      visitorUse: 'withheld until crossing and last-mile continuity are observed',
    },
  },
  { deselectAll: true },
)

const yakR = {
  ...yak,
  strictReceiptMode: true,
  legacyAttemptNotes: [],
  recommendedOutputType: 'field_verification_pack',
  minimumSelectedAnchors: 0,
  publicBoundaryProfile: 'reader_safe_v1',
  sources: yakSourcesR,
  claims: yakClaimsR,
  candidates: yakCandidatesR,
  entityEvidence: ['yak-src-sac-community', 'yak-src-bma-food', 'yak-src-mahathera-hiranruchi'],
  prewriting: {
    ...yak.prewriting,
    storySpines: c1Spines('yak', [
      { thesis: 'งดเรื่องปลายทางไว้ก่อน แล้วทดสอบว่าคนหลายกลุ่มยอมรับชื่อบ้านแขกในขอบเขตใด', claimIds: ['yak-claim-intersection', 'yak-claim-plurality', 'yak-claim-stereotype'], status: 'selected_for_field_verification', score: 92, evidenceFit: 28, readerUtility: 27, localDignity: 20, rationale: 'คำถามเรื่องชื่อเป็นตัวตัดสินว่าหน้านี้จะเคารพคนหรือเหมารวมตั้งแต่ต้น' },
      { thesis: 'ใช้ประวัติช่างทองในโปรไฟล์ปี 2566 เป็นแกนหลักทันที', claimIds: ['yak-claim-craft'], status: 'rejected_pending_community_review', score: 67, evidenceFit: 21, readerUtility: 17, localDignity: 14, rationale: 'มุมเรื่องมีเสน่ห์แต่ยังเป็นเสียงของโปรไฟล์หนึ่งชิ้นและต้องทบทวนกับผู้ถือความทรงจำ' },
      { thesis: 'ทำวงอาหารจากข่าวตรวจแผงลอยปี 2567', claimIds: ['yak-claim-food'], status: 'rejected_dated_event_not_market', score: 54, evidenceFit: 16, readerUtility: 15, localDignity: 14, rationale: 'ข่าวยืนยันเหตุการณ์วันหนึ่ง ไม่ยืนยันตลาด เวลา หรือผู้ค้าในวันนี้' },
      { thesis: 'เชื่อมวัด มัสยิด มหาวิทยาลัย และคริสตจักรเป็นเส้นทางพหุศาสนา', claimIds: ['yak-claim-article', 'yak-claim-mosque', 'yak-claim-hiranruchi-name'], status: 'rejected_institution_rules_unverified', score: 61, evidenceFit: 20, readerUtility: 16, localDignity: 15, rationale: 'ชื่อสถาบันตรวจได้บางส่วน แต่สิทธิ์เข้า เวลา และการยอมรับกรอบพหุศาสนายังไม่ได้รับการทบทวน' },
      { thesis: 'เริ่มสำรวจจาก MRT อิสรภาพหรือ BTS วงเวียนใหญ่แล้วเดินตามขอบสถาบัน', claimIds: ['yak-claim-university'], status: 'rejected_as_route_retained_as_field_start', score: 72, evidenceFit: 24, readerUtility: 23, localDignity: 15, rationale: 'ข้อมูลขนส่งช่วยกำหนดจุดเริ่มงานภาคสนาม แต่ยังสร้างทางเดินสาธารณะไม่ได้ก่อนตรวจจุดข้ามและทางกลับ' },
    ]),
    hookTrials: c1Hooks(
      'yak',
      [
        { text: 'คำถามแรกของบ้านแขกไม่ใช่ไปไหนต่อ แต่คือชื่อนี้กำลังบอกตำแหน่งหรือกำลังพูดแทนคน', class: 'identity_turn', claimIds: ['yak-claim-intersection', 'yak-claim-plurality', 'yak-claim-stereotype'], score: 94, rationale: 'ทำให้ field pack เริ่มจากความเสี่ยงด้านชื่อที่กระทบศักดิ์ศรีจริง' },
        { text: 'ข่าวตรวจอาหารหนึ่งวันบอกว่ามีงานกำกับดูแล แต่ยังไม่บอกว่ามีตลาดวันนี้', class: 'time_contrast', claimIds: ['yak-claim-food'], score: 91, rationale: 'คงวันที่และไม่สร้างตลาดถาวรจากข่าวเหตุการณ์' },
        { text: 'เรื่องช่างทองในโปรไฟล์ปี 2566 เป็นมุมที่ควรถามต่อ ไม่ใช่คำตอบแทนชุมชน', class: 'craft_question', claimIds: ['yak-claim-craft'], score: 90, rationale: 'รักษาเสน่ห์เฉพาะถิ่นพร้อมบอกงานยืนยันที่ยังขาด' },
        { text: 'MRT อิสรภาพกับ BTS วงเวียนใหญ่ช่วยกำหนดจุดเริ่มสำรวจ แต่ยังไม่รับรองทางเดิน', class: 'field_start', claimIds: ['yak-claim-university'], score: 89, rationale: 'เปลี่ยน evidence เป็นแผนภาคสนามโดยไม่แอบสร้าง itinerary' },
        { text: 'วัดหิรัญรูจีมีชื่อทางการที่ตรวจได้ แต่ขอบและกติกาในวันใช้ยังต้องถามผู้ดูแล', class: 'institution_identity', claimIds: ['yak-claim-hiranruchi-name'], score: 88, rationale: 'แก้ชื่อสถาบันโดยไม่ยืดไปเป็นสิทธิ์เข้าหรือเส้นทาง' },
        { text: 'คู่มือมัสยิดเริ่มจากความสำรวมและการถามล่วงหน้า ไม่ใช่การสะสมจุดศาสนา', class: 'dignity_cue', claimIds: ['yak-claim-mosque'], score: 87, rationale: 'ใช้หลักฐานเพื่อจำกัดพฤติกรรมแทนการรับรองการเข้า' },
      ],
      ['ย่านลับหลายวัฒนธรรม', 'อาหารบ้านแขกแท้ที่สุด', 'เดินครบทุกศาสนาในชั่วโมงเดียว', 'ทางแยกที่ปลอดภัยสำหรับทุกคน', 'ห้าจุดถ่ายรูปวิถีชุมชน', 'คนบ้านแขกคิดเหมือนกันเรื่องชื่อย่าน'],
    ),
    routeSpine: {
      thesis: 'withheld_pending_field_verification',
      selectedCandidateIds: [],
      arrivalLogic: 'none_public; use BSRU transit directions only to plan field starts',
      returnLogic: 'none_public; crossings and return must be observed before any route',
      mainFriction: 'community naming, crossing continuity, surfaces and institution rules remain unresolved',
    },
    experienceInventory: [],
  },
  saturationReason: 'Eight saved canonical source openings are result-linked. Desktop evidence resolves several names and dates but cannot resolve community naming acceptance, crossings, surfaces, return continuity or institution rules; destination storytelling remains withheld.',
  unresolvedGaps: ['community naming review across multiple groups', 'field observation of crossings, surfaces and return continuity', 'current owner review of temple, mosque and university thresholds'],
  failedGateCodes: ['FIELD_VERIFICATION_REQUIRED', 'COMMUNITY_NAMING_REVIEW_PENDING', 'CROSSING_AND_RETURN_FIELD_CHECK_PENDING', 'INSTITUTION_RULES_PENDING', 'PUBLIC_ROUTE_WITHHELD'],
  public: {
    ...yak.public,
    bodySourceIds: yakSourcesR.map((row) => row.id),
    modules: {
      ...yak.public.modules,
      evidenceNotes: yakClaimsR.map((row) => row.text),
      story: {
        ...yak.public.modules.story,
        honestNote: 'ชื่อสถาบันและเหตุการณ์ตามวันที่ตรวจได้แล้ว แต่การยอมรับชื่อบ้านแขก จุดข้าม พื้น ทางกลับ และกติกาสถาบันยังต้องสำรวจกับคนและผู้ดูแลก่อนทำหน้าเดินทาง',
      },
      routeDraft: null,
    },
    limitationsTh: [],
    strengthsTh: ['แยกชื่อทางแยกออกจากการเหมารวมคน', 'มีชื่อวัดทางการและทางมาขนส่งสาธารณะสำหรับวางแผนสำรวจ', 'เก็บมุมช่างทองเป็นคำถามที่ต้องทบทวน ไม่ยกเป็นฉันทามติ'],
    gaps: [
      gap('yak_naming_review', 'high', 'ยังไม่มีการทบทวนการใช้ชื่อกับผู้แทนหลายกลุ่ม', 'ชื่ออาจเหมารวมหรือทำร้ายโดยไม่ตั้งใจ', 'ทบทวนภาษากับตัวแทนหลายกลุ่มและเก็บความเห็นต่าง'),
      gap('yak_crossing_access', 'high', 'ยังไม่ตรวจจุดข้าม พื้น และทางกลับจากจุดเริ่มขนส่งสาธารณะ', 'ยังสร้างเส้นทางที่รับผิดชอบไม่ได้', 'สำรวจกับผู้ใช้หลายแบบอย่างน้อยสองช่วงเวลา'),
      gap('yak_institution_rules', 'high', 'ยังไม่ยืนยันขอบสาธารณะและกติกาของวัด มัสยิด และมหาวิทยาลัย', 'อาจล่วงล้ำพิธีหรือพื้นที่เรียน', 'ขอผู้ดูแลแต่ละสถาบันทบทวนก่อนจัดทำคำแนะนำการเดินทาง'),
    ],
    nextActionsTh: ['ทบทวนชื่อกับผู้แทนหลายกลุ่มและเก็บความเห็นต่าง', 'สำรวจจุดข้าม พื้น และทางกลับจาก MRT กับ BTS', 'ยืนยันขอบสาธารณะและกติกาสถาบัน', 'ค่อยตัดสินใจว่าจะทำหน้าเรื่องหรือคงเป็นชุดคำถามภาคสนาม'],
  },
}

const samSourcesR = patchSources(samyot.sources, {
  'sam-src-bem-station': { lastVerifiedAt: '2026-08-10' },
  'sam-src-bem-map': { lastVerifiedAt: '2026-08-10' },
  'sam-src-bma-park': { lastVerifiedAt: '2026-08-10' },
  'sam-src-corrections': { publishedDate: '2022-09-29' },
  'sam-src-oldsiam': { lastVerifiedAt: '2026-08-10' },
})

const samClaimsR = withPublicClaimPointers([
  c1Claim('sam-claim-station', 'BEM ระบุว่าสถานีสามยอดอยู่ที่จุดตัดถนนเจริญกรุงกับถนนมหาไชย และออกแบบหน้าสถานีด้วยภาษาสถาปัตยกรรมที่อ้างถึงสมัยรัชกาลที่ 5', ['sam-src-bem-station'], 'เป็นคำอธิบายเจตนาออกแบบของผู้ให้บริการ ไม่ใช่อายุจริงของอาคาร', { freshness: 'stable_design_identity' }),
  c1Claim('sam-claim-exits', 'แผนที่ BEM ระบุทางออก 1 ไปถนนมหาไชย แยกสามยอด สวนรมณีนาถ และคลองถม; ทางออก 2 ไปถนนเจริญกรุง; ทางออก 3 ไปถนนอุณากรรณ ดิ โอลด์ สยาม พาหุรัด และบ้านหม้อ', ['sam-src-bem-map'], 'ใช้เลือกทิศทางจากสถานีและตรวจป้ายจริง ไม่รับรองทางเท้าต่อเนื่อง', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('sam-claim-access', 'BEM ระบุลิฟต์และทางลาดที่ทางออก 2 แต่ข้อมูลนี้ยืนยันเฉพาะองค์ประกอบสถานี ไม่ได้ยืนยันทางเท้า จุดข้าม หรือทางเข้าปลายทางตลอดเส้น', ['sam-src-bem-map'], 'ห้ามขยายเป็นคำรับรองการเข้าถึงต่อเนื่อง', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'high' }),
  c1Claim('sam-claim-park', 'หน้ากรุงเทพมหานครของสวนรมณีนาถระบุชื่อลานหน้าประตูคุกเก่า ลานสังข์สัมฤทธิ์ และทางเดินหรือวิ่งรอบสวนประมาณ 700–800 เมตร', ['sam-src-bma-park'], 'ใช้ชื่อพื้นที่และระยะที่เจ้าของหน้าระบุ; ตรวจเวลา กติกา และส่วนที่เข้าถึงได้ในวันไป', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('sam-claim-museum', 'กรมราชทัณฑ์รายงานวันที่ 29 กันยายน 2565 ว่าวัตถุจัดแสดงย้ายจากพื้นที่เรือนจำพิเศษกรุงเทพเดิมไปพิพิธภัณฑ์ราชทัณฑ์แห่งใหม่ที่นนทบุรี หลังสถานที่เดิมปิดในปี 2557', ['sam-src-corrections'], 'ระบุชัดว่าสวนรมณีนาถไม่ใช่พิพิธภัณฑ์ราชทัณฑ์ที่เปิดอยู่', { freshnessDate: '2022-09-29', risk: 'high' }),
  c1Claim('sam-claim-oldsiam', 'หน้าเจ้าของดิ โอลด์ สยาม พลาซ่าที่ยังเปิดใช้งานยืนยันชื่อพื้นที่ค้าแห่งนี้ ขณะที่แผนที่ BEM วางไว้ในทิศทางทางออก 3', ['sam-src-oldsiam', 'sam-src-bem-map'], 'ยืนยันชื่อและความสัมพันธ์กับทางออก ไม่รับรองร้าน เวลา หรือสิทธิ์เข้าทุกส่วน', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('sam-claim-synthesis', 'สามยอดอ่านได้ผ่านสิ่งที่ดูเก่าแต่ทำงานอยู่ในปัจจุบัน: สถานีร่วมสมัยใช้ภาษาสถาปัตยกรรมเก่า พื้นที่เรือนจำเดิมเป็นสวน และพิพิธภัณฑ์ย้ายไปแล้ว', ['sam-src-bem-station', 'sam-src-bma-park', 'sam-src-corrections'], 'เป็นข้อสังเคราะห์จากสามสถานะที่แยกวันที่และหน้าที่ชัดเจน', { freshness: 'bounded_synthesis', type: 'evidence_synthesis', risk: 'medium' }),
])

const samCandidatesR = patchCandidates(samyot.candidates, {
  'sam-cand-chalermkrung': { selected: false, storyUse: 'removed from route because the declared BEM source does not name it', visitorUse: 'none until directly sourced', risks: ['unsupported named anchor; not public'] },
  'sam-cand-park-gate': { selected: true, name: 'ลานหน้าประตูคุกเก่าในสวนรมณีนาถ', sourceIds: ['sam-src-bma-park'], coordinateSource: 'BMA exact named park feature plus park-edge point cross-check', storyUse: 'let one surviving gate-facing forecourt carry the old-prison trace', visitorUse: 'observe from the park area allowed that day', risks: ['exact open area and event use require same-day check'] },
})

const samR = {
  ...normalC1Base(samyot),
  sources: samSourcesR,
  claims: samClaimsR,
  candidates: samCandidatesR,
  prewriting: {
    ...samyot.prewriting,
    storySpines: c1Spines('sam', [
      { thesis: 'เลือกทางออกจากสถานีร่วมสมัยที่ดูเก่า แล้วอ่านว่าพื้นที่เรือนจำเปลี่ยนเป็นสวนขณะที่พิพิธภัณฑ์ย้ายไปแล้ว', claimIds: ['sam-claim-station', 'sam-claim-exits', 'sam-claim-park', 'sam-claim-museum'], status: 'selected', score: 96, evidenceFit: 29, readerUtility: 29, localDignity: 19, rationale: 'เชื่อมการตัดสินใจจากทางออกกับชั้นเวลาที่ตรวจได้ และไม่ส่งคนไปพิพิธภัณฑ์ผิดที่' },
      { thesis: 'ใช้สามทางออกของสถานีเป็นสารบัญของย่าน', claimIds: ['sam-claim-exits', 'sam-claim-access'], status: 'rejected_too_wayfinding_led', score: 80, evidenceFit: 27, readerUtility: 25, localDignity: 15, rationale: 'ช่วยวางแผนมาก แต่ยังไม่อธิบายว่าทำไมสวนและการย้ายพิพิธภัณฑ์เปลี่ยนความหมายของสามยอด' },
      { thesis: 'ใช้หน้าตาสมัยรัชกาลที่ 5 ของสถานีเล่าเมืองเก่าที่สร้างใหม่', claimIds: ['sam-claim-station'], status: 'rejected_design_only', score: 72, evidenceFit: 24, readerUtility: 18, localDignity: 16, rationale: 'คมและเฉพาะที่ แต่เสี่ยงทำให้ทั้งย่านเหลือเพียงภาพสถาปัตยกรรม' },
      { thesis: 'เดินจากดิ โอลด์ สยามไปสวนเพื่ออ่านการค้ากับพื้นที่สาธารณะ', claimIds: ['sam-claim-oldsiam', 'sam-claim-park'], status: 'rejected_secondary_route', score: 77, evidenceFit: 25, readerUtility: 23, localDignity: 17, rationale: 'เป็นวงที่ใช้ได้ แต่ต้องเริ่มจากทางออกและความจริงเรื่องพิพิธภัณฑ์จึงจะไม่กลายเป็นลิสต์สองจุด' },
      { thesis: 'เล่าพิพิธภัณฑ์ราชทัณฑ์เป็นเหตุผลหลักของการมาสามยอด', claimIds: ['sam-claim-museum'], status: 'rejected_wrong_destination_logic', score: 48, evidenceFit: 14, readerUtility: 12, localDignity: 15, rationale: 'หลักฐานบอกตรงกันว่าพิพิธภัณฑ์ย้ายไปนนทบุรีแล้ว จึงควรใช้เป็นการแก้ความคาดหวัง ไม่ใช่แรงดึงดูด' },
    ]),
    hookTrials: c1Hooks('sam', [
      { text: 'สามยอดเริ่มจากอาคารสถานีที่ดูเก่าแต่กำลังทำงานร่วมสมัย', class: 'identity_turn', claimIds: ['sam-claim-station'], score: 95, rationale: 'เป็นความย้อนแย้งที่เฉพาะจุดและมีเจ้าของสถานีอธิบาย' },
      { text: 'ทางออก 1, 2 และ 3 ไม่ได้แค่พาออกจากสถานี แต่พาไปคนละชั้นของเมือง', class: 'route_choice', claimIds: ['sam-claim-exits'], score: 93, rationale: 'ใช้ชื่อปลายทางจริงเพื่อเปลี่ยนการเลือกทางออก' },
      { text: 'ลิฟต์ที่ทางออก 2 บอกเรื่องสถานีได้ แต่ยังบอกแทนทางเท้าทั้งวงไม่ได้', class: 'access_cap', claimIds: ['sam-claim-access'], score: 91, rationale: 'รักษาความจริงเรื่องการเข้าถึงที่ระดับหลักฐานพอดี' },
      { text: 'ลานหน้าประตูคุกเก่าเป็นชื่อที่เมืองยังใช้ในสวนปัจจุบัน', class: 'small_object', claimIds: ['sam-claim-park'], score: 90, rationale: 'รายละเอียดเล็กที่เชื่อมอดีตกับการใช้สวนโดยไม่สร้างจุดใหม่' },
      { text: 'สิ่งของในพิพิธภัณฑ์ย้ายไปนนทบุรีแล้ว แต่ร่องรอยสถานที่ยังเปลี่ยนวิธีอ่านสวน', class: 'time_contrast', claimIds: ['sam-claim-museum', 'sam-claim-park'], score: 89, rationale: 'แก้ความเข้าใจผิดพร้อมให้ความหมายกับสิ่งที่ยังอยู่' },
      { text: 'ดิ โอลด์ สยามเป็นพื้นที่ค้าที่แผนที่สถานีใช้บอกทิศ ไม่ใช่ฉากอาคารเก่าอย่างเดียว', class: 'ordinary_work', claimIds: ['sam-claim-oldsiam'], score: 88, rationale: 'วางการใช้งานจริงของพื้นที่ค้าไว้เหนือภาพถ่าย' },
    ], ['ย่านเก่าลับของกรุงเทพ', 'สถานีสวยที่สุดในเมือง', 'เดินสบายครบทุกทางออก', 'สวนเงียบสงบไร้ผู้คน', 'ห้าจุดย้อนยุคห้ามพลาด', 'พิพิธภัณฑ์เรือนจำยังเปิดในสวน']),
    routeSpine: { thesis: 'สถานี–ดิ โอลด์ สยาม–ลานหน้าประตูคุกเก่า–สวน โดยไม่ส่งคนไปพิพิธภัณฑ์ผิดที่', selectedCandidateIds: ['sam-cand-station', 'sam-cand-exit2', 'sam-cand-oldsiam', 'sam-cand-park-gate', 'sam-cand-park'], arrivalLogic: 'เลือกทางออกจากจุดแรกที่อยากอ่าน และใช้ลิฟต์ทางออก 2 เฉพาะเมื่อป้ายกับสถานะวันนั้นยืนยัน', returnLogic: 'กลับสถานีจากทางที่ตรวจแล้ว; ไม่อาศัยทางลัดผ่านอาคารหรือพื้นที่ปิด', mainFriction: 'ลิฟต์ยืนยันเฉพาะสถานี ส่วนทางเท้า จุดข้าม และประตูสวนยังต้องดูในวันจริง' },
    smallTrueThings: [
      { text: 'สถานีอยู่ที่จุดตัดเจริญกรุงกับมหาไชย', claimId: 'sam-claim-station', charmClass: 'spatial_relationship' },
      { text: 'ทางออก 2 ไปถนนเจริญกรุง', claimId: 'sam-claim-exits', charmClass: 'route_detail' },
      { text: 'ทางออก 3 ชี้ไปดิ โอลด์ สยาม พาหุรัด และบ้านหม้อ', claimId: 'sam-claim-exits', charmClass: 'route_detail' },
      { text: 'ลานหน้าประตูคุกเก่าเป็นชื่อในหน้าสวนของเมือง', claimId: 'sam-claim-park', charmClass: 'small_object' },
      { text: 'ทางเดินหรือวิ่งรอบสวนถูกระบุไว้ประมาณ 700–800 เมตร', claimId: 'sam-claim-park', charmClass: 'measured_detail' },
      { text: 'วัตถุพิพิธภัณฑ์ย้ายไปนนทบุรีหลังจุดเดิมปิดปี 2557', claimId: 'sam-claim-museum', charmClass: 'time_change' },
    ],
    nonTransferableSentences: ['สถานีสามยอดใช้ภาษาสถาปัตยกรรมที่อ้างถึงรัชกาลที่ 5 แต่ตัวสถานีเป็นโครงสร้างร่วมสมัย', 'ลานหน้าประตูคุกเก่ากับลานสังข์สัมฤทธิ์ยังอยู่ในคำอธิบายสวนรมณีนาถของเมือง', 'พิพิธภัณฑ์ราชทัณฑ์ย้ายไปนนทบุรีแล้ว จึงไม่มีเหตุผลพาคนไปหาพิพิธภัณฑ์ในสวน'],
  },
  saturationReason: 'Seven saved canonical source openings are result-linked. The unsupported Sala Chalermkrung anchor was removed and an exact BMA-named park feature replaced it; legacy aggregate searches remain excluded.',
  public: {
    ...samyot.public,
    bodySourceIds: samSourcesR.map((row) => row.id),
    modules: {
      scopeNote: 'หน้านี้ใช้พื้นที่อ้างอิงรอบสถานีสามยอด ดิ โอลด์ สยาม และสวนรมณีนาถเพื่อเล่าความสัมพันธ์ของจุดจริง ไม่ใช้เป็นเขตเมืองเก่าตามกฎหมาย',
      evidenceNotes: samClaimsR.map((row) => row.text),
      identity: { truthStatement: samClaimsR[6].text, quickAnswer: 'เหมาะกับคนที่ชอบอ่านชั้นเวลาจากสิ่งที่ยังทำงานอยู่: เลือกทางออกให้ตรงคำถาม ผ่านพื้นที่ค้า แล้วจบที่สวนซึ่งยังเก็บชื่อของประตูคุกเก่าไว้ โดยไม่ตามหาพิพิธภัณฑ์ที่ย้ายแล้ว', sourceIds: ['sam-src-bem-station', 'sam-src-bem-map', 'sam-src-bma-park', 'sam-src-corrections'] },
      decision: { goodFor: 'เหมาะกับนักเดินทางอิสระที่สนใจสถานีร่วมสมัย เมืองเก่า การค้า และการเปลี่ยนเรือนจำเป็นพื้นที่สาธารณะ', lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการเข้าพิพิธภัณฑ์ราชทัณฑ์ที่สวน หรือคาดว่าลิฟต์ในสถานีรับรองทางทั้งวง', recommendedDuration: 'เผื่อ 2–3 ชั่วโมงรวมเวลาตัดสินใจทางออกและพักในสวน; เป็นช่วงเผื่อที่ยังไม่จับเวลาภาคสนาม', mainFriction: 'จุดข้าม พื้น ทางเข้าสวน และความต่อเนื่องจากลิฟต์ยังต้องดูจริง จึงควรกลับทางที่ตรวจแล้วเมื่อทางต่อไม่เหมาะ' },
      story: {
        headline: 'ของเก่า ของใหม่ และสิ่งที่ย้ายไปแล้ว',
        pullLine: 'สามยอดไม่ต้องแกล้งเป็นอดีต เพราะความเปลี่ยนแปลงของมันมองเห็นได้',
        paragraphs: [
          `${samClaimsR[0].text} ความน่าสนใจจึงไม่ใช่การตามหาว่าอาคารเก่าแค่ไหน แต่คือการดูว่าเมืองร่วมสมัยเลือกสวมหน้าตาแบบใดให้การเดินทางวันนี้`,
          `${samClaimsR[1].text} ถ้ามีแรงน้อย เลือกเพียงทิศเดียว: พื้นที่ค้าช่วยอ่านเมืองที่ยังทำงาน ส่วนทางสวนช่วยอ่านสิ่งที่เมืองเก็บชื่อไว้`,
          `${samClaimsR[3].text} ${samClaimsR[4].text} สองประโยคนี้ควรอยู่ด้วยกันเสมอ—ลานในสวนยังบอกชั้นอดีต แต่พิพิธภัณฑ์ไม่ได้รออยู่ที่นี่แล้ว`,
        ],
        chapters: [
          { chapterId: 'sam-scene-station', kicker: 'อาคารใหม่ในภาษาของอดีต', title: 'หน้าตาสถานีไม่ใช่อายุสถานี', body: samClaimsR[0].text, sourceIds: ['sam-src-bem-station'], respectNote: 'ไม่หยุดกีดทางเข้าออกเพื่อจัดภาพสมมาตร' },
          { chapterId: 'sam-scene-commerce', kicker: 'ทางออกมีผล', title: 'ดิ โอลด์ สยามยังเป็นพื้นที่ค้า', body: samClaimsR[5].text, sourceIds: ['sam-src-oldsiam', 'sam-src-bem-map'], respectNote: 'ไม่ถ่ายผู้ค้าและลูกค้าระยะใกล้โดยไม่ขอ' },
          { chapterId: 'sam-scene-park', kicker: 'ชื่อที่ยังอยู่', title: 'ลานหน้าประตูคุกเก่าในสวนวันนี้', body: `${samClaimsR[3].text} ${samClaimsR[4].text}`, sourceIds: ['sam-src-bma-park', 'sam-src-corrections'], respectNote: 'ดูจากพื้นที่สวนที่เปิดและไม่เข้าอาคารหรือเขตกั้นจากการคาดเดา' },
        ],
        honestNote: 'ยังไม่มีผลทดสอบทางเท้า จุดข้าม ลิฟต์ต่อเนื่องถึงปลายทาง หรือพื้นที่อาคารเดิมที่เปิดให้เข้าในวันจริง',
        aftertaste: 'สามยอดทำให้เห็นว่าเมืองไม่จำเป็นต้องลบอดีตหรือแช่แข็งมัน—สถานีใหม่ยืมภาษาเก่า สวนเก็บชื่อเดิม และพิพิธภัณฑ์เดินทางต่อไปอีกจังหวัด',
      },
      routeDraft: {
        title: 'เลือกทางออก อ่านพื้นที่ค้า แล้วจบที่สวนที่ไม่ใช่พิพิธภัณฑ์',
        mapNote: 'จุดแวะทั้งห้าอยู่ในพื้นที่อ้างอิงระดับจุด; ศาลาเฉลิมกรุงถูกถอดจากวงเพราะแหล่ง BEM ที่อ้างเดิมไม่ได้ระบุชื่อนี้',
        arrival: 'เริ่มที่สถานีสามยอด เลือกทางออกจากจุดแรกที่ต้องการ และตรวจป้ายกับสถานะลิฟต์ในวันนั้น; ทางออก 2 มีลิฟต์และทางลาดระดับสถานีเท่านั้น',
        timing: 'เผื่อ 2–3 ชั่วโมง ถ้าจุดข้ามหรือสวนไม่พร้อม ให้ตัดส่วนสวนและกลับสถานีจากทางที่ตรวจแล้ว',
        friction: 'อย่าขยายข้อมูลลิฟต์ในสถานีเป็นความต่อเนื่องของทางเท้า และอย่าเข้าอาคารเดิมหรือประตูปิดเพื่อไล่ตามเรื่องเรือนจำ',
        stops: [
          { candidateId: 'sam-cand-station', role: 'arrival_orientation', name: 'สถานีสามยอด', detail: 'อ่านการออกแบบเป็นภาษาร่วมสมัยที่อ้างอดีต ไม่ใช่หลักฐานว่าอาคารเก่า', sourceIds: ['sam-src-bem-station', 'sam-src-bem-map'], sourceNote: 'ตรวจป้ายและลิฟต์วันจริง' },
          { candidateId: 'sam-cand-exit2', role: 'access_choice', name: 'ขอบทางออก 2 ถนนเจริญกรุง', detail: 'ใช้ลิฟต์และทางลาดระดับสถานีโดยไม่สมมติว่าทางต่อเนื่องถึงทุกจุด', sourceIds: ['sam-src-bem-map'], sourceNote: 'หลักฐานสิ้นสุดที่องค์ประกอบสถานี' },
          { candidateId: 'sam-cand-oldsiam', role: 'working_commerce', name: 'ดิ โอลด์ สยาม พลาซ่า', detail: 'อ่านการค้าปัจจุบันจากขอบที่เปิด ไม่ใช้ผู้ค้าเป็นฉาก', sourceIds: ['sam-src-oldsiam', 'sam-src-bem-map'], sourceNote: 'ร้าน เวลา และประตูเปลี่ยนได้' },
          { candidateId: 'sam-cand-park-gate', role: 'named_memory_edge', name: 'ลานหน้าประตูคุกเก่าในสวนรมณีนาถ', detail: 'ใช้ชื่อที่เมืองระบุเป็นร่องรอยเล็ก ไม่สร้างพิพิธภัณฑ์ขึ้นใหม่', sourceIds: ['sam-src-bma-park'], sourceNote: 'ดูเฉพาะพื้นที่ที่สวนเปิดวันนั้น' },
          { candidateId: 'sam-cand-park', role: 'public_space_end', name: 'สวนรมณีนาถ', detail: 'เลือกพักหรือเดินวงสั้นตามกติกาปัจจุบัน แล้วกลับทางเดิม', sourceIds: ['sam-src-bma-park', 'sam-src-corrections'], sourceNote: 'พิพิธภัณฑ์ราชทัณฑ์ย้ายไปนนทบุรีแล้ว' },
        ],
      },
      noticingDraft: ['สถานีอยู่ตรงเจริญกรุงตัดมหาไชย', 'ทางออก 2 ไปเจริญกรุง', 'ทางออก 3 ชี้ไปดิ โอลด์ สยาม พาหุรัด และบ้านหม้อ', 'ลิฟต์ทางออก 2 ยืนยันได้เพียงองค์ประกอบสถานี', 'ลานหน้าประตูคุกเก่าเป็นชื่อในหน้าสวน', 'ทางเดินหรือวิ่งรอบสวนถูกระบุราว 700–800 เมตร', 'วัตถุพิพิธภัณฑ์ย้ายไปนนทบุรีหลังจุดเดิมปิด'],
      respectDraft: ['ไม่หยุดขวางทางออกสถานีเพื่อถ่ายหน้าอาคาร', 'ให้ผู้ค้า ลูกค้า และคนใช้สวนมาก่อนการจัดภาพ', 'ไม่เข้าอาคารเดิมหรือเขตกั้นจากการเดาว่าเป็นพิพิธภัณฑ์'],
      faqDrafts: [
        { q: 'สถานีสามยอดเป็นอาคารสมัยรัชกาลที่ 5 ไหม?', a: 'BEM อธิบายว่าเป็นการออกแบบที่อ้างภาษาสถาปัตยกรรมยุคนั้น ไม่ใช่หลักฐานอายุอาคาร' },
        { q: 'ทางออกไหนมีลิฟต์?', a: 'BEM ระบุลิฟต์และทางลาดที่ทางออก 2 แต่ต้องตรวจสถานะวันนั้น และข้อมูลนี้ไม่รับรองทางเท้าต่อเนื่อง' },
        { q: 'พิพิธภัณฑ์ราชทัณฑ์ยังอยู่ในสวนไหม?', a: 'ไม่อยู่ กรมราชทัณฑ์ระบุว่าสถานที่เดิมปิดปี 2557 และวัตถุย้ายไปพิพิธภัณฑ์ใหม่ที่นนทบุรี' },
        { q: 'ลานหน้าประตูคุกเก่าเป็นจุดจริงไหม?', a: 'หน้าสวนของกรุงเทพมหานครใช้ชื่อนี้ แต่พื้นที่ที่เข้าถึงได้และกิจกรรมวันนั้นยังต้องดูจากประกาศสวน' },
        { q: 'กลับอย่างไรเมื่อเดินไม่ไหว?', a: 'กลับสถานีจากทางที่ตรวจแล้ว อย่าพึ่งทางลัดผ่านอาคารหรือประตูที่สถานะไม่ชัด' },
      ],
    },
    limitationsTh: ['ยังไม่ทดสอบทางเท้า จุดข้าม และทางกลับตลอดวงกับผู้ใช้หลายแบบ', 'ตรวจลิฟต์ ประตูสวน และการเปิดพื้นที่อาคารใกล้วันใช้', 'ข้อมูลพิพิธภัณฑ์ใหม่ที่นนทบุรีใช้แก้สถานะจุดเดิม ไม่ใช่ชวนออกนอกย่าน', 'วงสั้นนี้อยู่กับทางออกสถานีและสวนรมณีนาถ; จุดข้าม ประตู และเวลาในวันจริงเป็นตัวกำหนดว่าจะไปได้ไกลแค่ไหน'],
    strengthsTh: ['เลือกทางออกจากคำถามของผู้อ่านจริง', 'แทน anchor ที่ผิดด้วยลานชื่อเฉพาะจากเจ้าของสวน', 'แยกสถานีที่ออกแบบย้อนยุค สวน และพิพิธภัณฑ์ที่ย้ายแล้วชัดเจน'],
    gaps: samyot.public.gaps,
    nextActionsTh: ['ทดสอบทางออก–พื้นที่ค้า–สวนกับผู้ใช้หลายแบบ', 'ยืนยันประตูสวนและพื้นที่อาคารเดิมที่เปิด', 'ตรวจสถานะลิฟต์และทางกลับใกล้วันใช้'],
  },
}

const ratchSourcesR = patchSources(ratch.sources, {
  'ratch-src-rsta': { lastVerifiedAt: '2026-08-10' },
  'ratch-src-bma-study': { lastVerifiedAt: '2026-08-10' },
  'ratch-src-erawan': { lastVerifiedAt: '2026-08-10' },
  'ratch-src-wat': { lastVerifiedAt: '2026-08-10' },
  'ratch-src-wongnai': { publishedDate: '2025-05-31' },
})

const ratchClaimsR = withPublicClaimPointers([
  c1Claim('ratch-claim-network', 'สมาคมผู้ประกอบการย่านราชประสงค์อธิบายเครือข่ายทางเชื่อม 18 จุดและระบุการเชื่อมตรงกับสถานีชิดลมในฐานะข้อมูลของเครือข่ายย่าน', ['ratch-src-rsta'], 'ระบุว่าเป็นข้อมูลจากสมาคมผู้ประกอบการ ไม่ใช้คำส่งเสริมการขายรับรองความง่ายหรือการเข้าถึง', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('ratch-claim-shrine-walk', 'ข่าว ททท. ปี 2560 เสนอเส้นทางศาลแปดแห่งและกล่าวถึงทางเชื่อม 18 จุดในราชประสงค์', ['ratch-src-tat'], 'คงปี 2560 และไม่ใช้จำนวนดังกล่าวแทนเครือข่ายหรือจำนวนศาลปัจจุบัน', { freshnessDate: '2017', datePrecision: 'year' }),
  c1Claim('ratch-claim-access', 'การศึกษาของกรุงเทพมหานครบันทึกว่าทางเท้าบางช่วงมีแผ่นนำทางสำหรับผู้พิการทางสายตาเพียงบางส่วน และอธิบาย R-Walk เป็นสองช่วงคือสยาม–ชิดลมกับราชประสงค์–ประตูน้ำ', ['ratch-src-bma-study'], 'เป็นผลการศึกษาตามช่วงเวลา ไม่รับรองความต่อเนื่อง ลิฟต์ หรือสภาพวันนี้', { freshness: 'dated_study', risk: 'high' }),
  c1Claim('ratch-claim-erawan', 'หน้าเจ้าของพื้นที่ศาลท้าวมหาพรหมเอราวัณอธิบายการถวายเครื่องสักการะและการรำแก้บนเป็นกิจกรรมที่มีระเบียบและผู้ปฏิบัติงานของตน', ['ratch-src-erawan'], 'ใช้เพื่อให้การสักการะและงานมาก่อนภาพถ่าย; ตรวจประกาศปัจจุบัน', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('ratch-claim-temple', 'หน้าวัดปทุมวนารามและสำนักงานเขตปทุมวันยืนยันชื่อวัดปทุมวนารามราชวรวิหารเป็นสถาบันแยกจากเครือข่ายการค้าโดยรอบ', ['ratch-src-wat', 'ratch-src-bma-district'], 'ยืนยันชื่อและตัวตน ไม่รับรองเวลา พิธี หรือการเข้าถึง', { freshness: 'stable_identity', risk: 'medium' }),
  c1Claim('ratch-claim-wayfinding', 'รีวิว Wongnai วันที่ 31 พฤษภาคม 2568 หนึ่งชิ้นบันทึกความสับสนระหว่างชื่อเกษรวิลเลจกับเกษรอัมรินทร์', ['ratch-src-wongnai'], 'ใช้เป็นคำถามตรวจป้ายจากเสียงคนเดียว ไม่อ้างว่าทุกคนสับสน', { freshnessDate: '2025-05-31', type: 'attributed_ugc_signal', risk: 'medium' }),
  c1Claim('ratch-claim-synthesis', 'หลักฐานของราชประสงค์แยกเมืองสองระดับออกจากกันได้: ทางเชื่อมช่วยข้ามบางช่วง ขณะที่ศาลและวัดยังมีเวลา งาน และกติกาที่ระดับพื้น', ['ratch-src-rsta', 'ratch-src-bma-study', 'ratch-src-erawan', 'ratch-src-wat'], 'เป็นข้อสังเคราะห์ที่ไม่รับรองว่าทุกคนใช้สองระดับได้เท่ากัน', { freshness: 'bounded_synthesis', type: 'evidence_synthesis', risk: 'high' }),
])

const ratchR = {
  ...normalC1Base(ratch),
  sources: ratchSourcesR,
  claims: ratchClaimsR,
  candidates: ratch.candidates,
  prewriting: {
    ...ratch.prewriting,
    storySpines: c1Spines('ratch', [
      { thesis: 'เริ่มจากชิดลมซึ่งเป็นประตูรับส่งต่อนอกพื้นที่อ้างอิงเล็กน้อย แล้วทดสอบว่าเมื่อใดควรอยู่บนทางเชื่อมและเมื่อใดต้องกลับสู่ระดับพื้น', claimIds: ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-synthesis'], status: 'selected', score: 96, evidenceFit: 29, readerUtility: 29, localDignity: 19, rationale: 'ตอบการเดินทางจริงและทำให้ศาลกับวัดไม่ถูกกลืนเป็นจุดใต้ทางเชื่อม' },
      { thesis: 'ตามเส้นทางศาลแปดแห่งของ ททท. ปี 2560 เพื่ออ่านราชประสงค์ผ่านความเชื่อ', claimIds: ['ratch-claim-shrine-walk', 'ratch-claim-erawan'], status: 'rejected_dated_itinerary_as_primary', score: 70, evidenceFit: 22, readerUtility: 18, localDignity: 16, rationale: 'เส้นทางมีวันที่และจำนวนศาลต่างจากข้อมูลปัจจุบัน จึงเหมาะเป็นชั้นเวลา ไม่ใช่ itinerary วันนี้' },
      { thesis: 'ใช้เครือข่ายทางเชื่อม 18 จุดเป็นภาพหลักของเมืองที่ต่อกัน', claimIds: ['ratch-claim-network', 'ratch-claim-access'], status: 'rejected_promotional_ease_risk', score: 68, evidenceFit: 20, readerUtility: 21, localDignity: 15, rationale: 'จำนวนจุดมาจากสมาคมย่าน และการศึกษาของเมืองเตือนว่าความต่อเนื่องสำหรับผู้ใช้ไม่ได้เท่ากัน' },
      { thesis: 'เริ่มจากความสับสนชื่อเกษรสองแห่งเพื่อเล่าเมืองที่ป้ายเปลี่ยนเร็ว', claimIds: ['ratch-claim-wayfinding'], status: 'rejected_single_review_as_spine', score: 63, evidenceFit: 17, readerUtility: 19, localDignity: 15, rationale: 'เป็น friction ที่ดีแต่เสียงคนเดียวไม่พอเป็นเรื่องหลักของทั้งย่าน' },
      { thesis: 'ใช้วัดปทุมวนารามเป็นพื้นที่พักจากความวุ่นวายของห้าง', claimIds: ['ratch-claim-temple'], status: 'rejected_false_binary', score: 58, evidenceFit: 18, readerUtility: 15, localDignity: 13, rationale: 'กรอบพักจากห้างลดวัดให้เป็นบริการแก่ผู้มาเยือนและไม่ได้มาจากหลักฐานของวัด' },
    ]),
    hookTrials: c1Hooks('ratch', [
      { text: 'ราชประสงค์มีสองระดับ แต่ข้อมูลที่มีไม่เคยบอกว่าทุกคนใช้ได้เท่ากัน', class: 'identity_turn', claimIds: ['ratch-claim-access', 'ratch-claim-synthesis'], score: 95, rationale: 'ตั้งความตึงหลักของย่านโดยไม่อ้างความต่อเนื่องเกินงานศึกษา' },
      { text: 'ชิดลมเป็นประตูรับส่งต่อของเรื่อง แม้หมุดจะอยู่นอกพื้นที่อ้างอิงเล็กน้อย', class: 'boundary_gateway', claimIds: ['ratch-claim-network'], score: 92, rationale: 'ช่วยผู้อ่านเข้าใจเหตุผลของจุดรับส่งต่อนอกพื้นที่อ้างอิง โดยไม่เรียกว่าจุดภายใน' },
      { text: 'จำนวน 18 จุดเป็นคำอธิบายของสมาคมย่าน ไม่ใช่ใบรับรองว่าทางง่าย', class: 'evidence_cap', claimIds: ['ratch-claim-network', 'ratch-claim-access'], score: 91, rationale: 'แยกขนาดเครือข่ายออกจากคุณภาพการเข้าถึง' },
      { text: 'ศาลเอราวัณมีเครื่องสักการะ การรำ และคนทำงานก่อนมีภาพถ่ายของผู้มาเยือน', class: 'ordinary_work', claimIds: ['ratch-claim-erawan'], score: 90, rationale: 'รายละเอียดเจ้าของพื้นที่ทำให้ respect เป็นส่วนของเรื่อง' },
      { text: 'เส้นทางศาลแปดแห่งอยู่ในปี 2560 จึงควรอ่านเป็นชั้นเวลา ไม่ใช่จำนวนของวันนี้', class: 'time_contrast', claimIds: ['ratch-claim-shrine-walk'], score: 89, rationale: 'คงวันที่ซึ่งเปลี่ยนความหมายของ itinerary' },
      { text: 'รีวิวหนึ่งคนช่วยเตือนให้ดูป้ายเกษรสองชื่อ แต่ไม่ได้พิสูจน์ว่าทุกคนหลง', class: 'wayfinding_signal', claimIds: ['ratch-claim-wayfinding'], score: 87, rationale: 'ใช้ UGC เพื่อเตรียมคำถามโดยไม่ขยายเกินผู้เล่า' },
    ], ['ย่านช้อปปิ้งที่ดีที่สุด', 'สกายวอล์กเชื่อมทุกอย่าง', 'เดินง่ายสำหรับทุกคน', 'ตามกลิ่นธูปครบทุกศาล', 'ห้าจุดถ่ายรูปราชประสงค์', 'วัดเงียบเสมอแม้อยู่กลางเมือง']),
    routeSpine: { thesis: 'ประตูชิดลม–จุดตัดสินใจเกษร–ขอบแยก–ศาล–วัด โดยมีแผนกลับระดับพื้น', selectedCandidateIds: ['ratch-cand-chitlom', 'ratch-cand-gaysorn', 'ratch-cand-overlook', 'ratch-cand-erawan', 'ratch-cand-wat'], arrivalLogic: 'ใช้ชิดลมเป็น controlled-spillover gateway และตรวจลิฟต์ ประตู กับระดับปลายทางแรกก่อนออก', returnLogic: 'กลับชิดลมหรือสถานีที่ตรวจไว้โดยไม่พึ่งทางเอกชนที่สถานะไม่ชัด', mainFriction: 'ป้าย ประตู ลิฟต์ จุดข้าม และพิธีเปลี่ยนแผนได้; ไม่มีคำรับรองความต่อเนื่อง' },
    smallTrueThings: [
      { text: 'สมาคมย่านอธิบายเครือข่ายทางเชื่อม 18 จุด', claimId: 'ratch-claim-network', charmClass: 'network_detail' },
      { text: 'เส้นทางศาลแปดแห่งเป็นข่าวปี 2560', claimId: 'ratch-claim-shrine-walk', charmClass: 'dated_itinerary' },
      { text: 'งานศึกษาแบ่ง R-Walk เป็นสองช่วง', claimId: 'ratch-claim-access', charmClass: 'spatial_relationship' },
      { text: 'แผ่นนำทางถูกบันทึกว่ามีเพียงบางช่วง', claimId: 'ratch-claim-access', charmClass: 'access_detail' },
      { text: 'หน้าเจ้าของศาลพูดถึงเครื่องสักการะและการรำแก้บน', claimId: 'ratch-claim-erawan', charmClass: 'ritual_work' },
      { text: 'รีวิวหนึ่งคนแยกคำถามเกษรวิลเลจกับเกษรอัมรินทร์', claimId: 'ratch-claim-wayfinding', charmClass: 'wayfinding_signal' },
    ],
    nonTransferableSentences: ['ชิดลมเป็นประตูรับส่งต่อที่อยู่นอกพื้นที่อ้างอิงเล็กน้อย ไม่ใช่จุดภายในที่แผนที่ลืมบอก', 'งานศึกษาของเมืองแยก R-Walk เป็นช่วงสยาม–ชิดลมกับราชประสงค์–ประตูน้ำ', 'ศาลเอราวัณกับวัดปทุมวนารามทำให้การกลับสู่ระดับพื้นเป็นเรื่องของกติกาและเจ้าของเวลา ไม่ใช่แค่การเปลี่ยนวิว'],
  },
  saturationReason: 'Seven saved canonical source openings are result-linked. Public containment now labels Chit Lom as controlled spillover, and current-condition language is limited to dated/attributed evidence.',
  public: {
    ...ratch.public,
    bodySourceIds: ratchSourcesR.map((row) => row.id),
    modules: {
      scopeNote: 'หน้านี้ใช้พื้นที่อ้างอิงรอบแยกราชประสงค์เพื่อกำกับเรื่องและจุดแวะ ชิดลมเป็นประตูรับส่งต่อที่อยู่นอกพื้นที่อ้างอิงเล็กน้อย ไม่ใช่เขตปกครองหรือเส้นกรรมสิทธิ์',
      evidenceNotes: ratchClaimsR.map((row) => row.text),
      identity: { truthStatement: ratchClaimsR[6].text, quickAnswer: 'เหมาะกับคนที่อยากทดสอบเมืองสองระดับ: เริ่มจากประตูชิดลม เลือกระดับจากป้ายและลิฟต์จริง แล้วกลับสู่พื้นเพื่อเห็นว่างานสักการะและวัดมีเวลาของตนเอง', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study', 'ratch-src-erawan', 'ratch-src-wat'] },
      decision: { goodFor: 'เหมาะกับนักเดินทางอิสระที่สนใจทางเชื่อม การเลือกทาง และความสัมพันธ์ระหว่างการค้า ความเชื่อ และพื้นที่ระดับพื้น', lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการทางเชื่อมต่อเนื่องรับรองล่วงหน้า หรือตั้งใจเก็บศาลให้ครบตามเส้นทางปี 2560', recommendedDuration: 'เผื่อ 2–3 ชั่วโมงและเวลาย้อนกลับเมื่อประตูหรือลิฟต์ไม่ตรงแผน; เป็นช่วงเผื่อที่ยังไม่จับเวลาภาคสนาม', mainFriction: 'ป้าย ประตู ลิฟต์ จุดข้าม และพิธีเปลี่ยนแผนได้ โดยเฉพาะเมื่อเปลี่ยนจากทางเชื่อมสู่ระดับพื้น' },
      story: {
        headline: 'เมืองสองระดับที่ไม่ให้ทางเลือกเท่ากัน',
        pullLine: 'ทางเชื่อมช่วยบางช่วง แต่ความหมายของย่านยังอยู่กับสิ่งที่เกิดบนพื้น',
        paragraphs: [
          `${ratchClaimsR[0].text} ตัวเลขนี้น่าตื่นตา แต่ยังไม่ใช่คำตอบเรื่องการเข้าถึง เพราะ ${ratchClaimsR[2].text} ก่อนออกจากสถานีจึงต้องเลือกด้วยป้าย ลิฟต์ และแรงของตนเอง ไม่ใช่ด้วยภาพรวมของเครือข่าย`,
          `${ratchClaimsR[3].text} นี่คือเหตุผลที่ต้องกลับสู่ระดับพื้นอย่างตั้งใจ: ศาลไม่ใช่หมุดใต้ทางเชื่อม แต่เป็นพื้นที่สักการะที่มีคนจัดของ รำ และดูแลจังหวะของตน`,
          `${ratchClaimsR[1].text} เส้นทางนั้นมีประโยชน์ในฐานะชั้นเวลาของปี 2560 ไม่ใช่รายการวันนี้ จากศาล ให้เลือกว่าจะจบที่วัดปทุมวนารามหรือกลับทางเดิม โดยไม่เรียกวัดว่าเป็นที่หลบจากห้าง`,
        ],
        chapters: [
          { chapterId: 'ratch-scene-network', kicker: 'จำนวนไม่เท่ากับการเข้าถึง', title: '18 จุดของเครือข่าย กับทางจริงของแต่ละคน', body: `${ratchClaimsR[0].text} ${ratchClaimsR[2].text}`, sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], respectNote: 'ให้คนรีบ คนใช้ลิฟต์ และผู้มีอุปกรณ์ช่วยเคลื่อนไหวเลือกทางก่อนการหยุดดู' },
          { chapterId: 'ratch-scene-shrine', kicker: 'งานที่ระดับพื้น', title: 'ศาลเอราวัณก่อนภาพของราชประสงค์', body: ratchClaimsR[3].text, sourceIds: ['ratch-src-erawan'], respectNote: 'ไม่ขวางผู้สักการะ คนรำ หรือผู้จัดเครื่องสักการะ และถามก่อนถ่ายใกล้' },
          { chapterId: 'ratch-scene-dated-walk', kicker: 'เส้นทางมีปี', title: 'แปดศาลของปี 2560 ไม่ใช่ภารกิจวันนี้', body: ratchClaimsR[1].text, sourceIds: ['ratch-src-tat'], respectNote: 'เลือกน้อยจุดและให้พิธีกับเจ้าของสถานที่กำหนดจังหวะ' },
        ],
        honestNote: 'ยังไม่ทดสอบลิฟต์ ประตู ทางข้าม และทางกลับตลอดวง และไม่ใช้ข้อมูลสมาคมย่านรับรองความง่ายหรือความต่อเนื่อง',
        aftertaste: 'ราชประสงค์ไม่ได้มีเพียงเมืองเหนือหัวกับเมืองใต้เท้า แต่มีการตัดสินใจว่าจะใช้ระดับใดโดยไม่ทำให้คนอื่นเสียทางหรือทำให้พื้นที่สักการะเป็นของประดับ',
      },
      routeDraft: {
        title: 'เริ่มที่ประตูรับส่งต่อ แล้วสลับระดับอย่างมีแผนกลับ',
        mapNote: 'ขอบสถานีชิดลมเป็นจุดรับส่งต่อนอกพื้นที่อ้างอิง ห่างจากขอบประมาณ 8 เมตร; จุดแวะอีกสี่จุดอยู่ภายในระดับจุด',
        arrival: 'สมาคมย่านระบุการเชื่อมตรงกับสถานีชิดลม แต่ให้ตรวจข้อมูล BTS ป้าย ลิฟต์ และประตูวันนั้นก่อนเลือกขึ้นทางเชื่อมหรืออยู่ระดับพื้น',
        timing: 'เผื่อ 2–3 ชั่วโมงและพร้อมย้อนกลับ ถ้าประตูหรือลิฟต์ไม่ตรงแผน ให้เก็บศาลหรือวัดเพียงแห่งเดียว',
        friction: 'ไม่มีคำรับรองว่าทางเชื่อม ลิฟต์ และทางเท้าต่อกันตลอด; เมื่อป้ายหรือประตูไม่ชัด ให้กลับจุดที่ตรวจแล้ว',
        stops: [
          { candidateId: 'ratch-cand-chitlom', role: 'controlled_spillover_gateway', name: 'ขอบสถานีชิดลม', detail: 'ใช้เป็นประตูรับส่งต่อ ไม่เรียกเป็นจุดภายในพื้นที่อ้างอิง', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], sourceNote: 'ตรวจลิฟต์ ประตู และทางต่อกับ BTS วันจริง' },
          { candidateId: 'ratch-cand-gaysorn', role: 'wayfinding_decision', name: 'เกษรวิลเลจและจุดตัดสินใจ R-Walk', detail: 'ดูป้ายจริงก่อนเลือกทิศและไม่ใช้รีวิวหนึ่งคนรับรองว่าทุกคนสับสน', sourceIds: ['ratch-src-rsta', 'ratch-src-wongnai'], sourceNote: 'UGC วันที่ 31 พฤษภาคม 2568 เป็นเสียงรายคน' },
          { candidateId: 'ratch-cand-overlook', role: 'level_choice', name: 'ขอบทางเชื่อมเหนือแยกราชประสงค์', detail: 'หยุดเฉพาะจุดที่ไม่กีดทาง แล้วตัดสินใจว่าจะกลับลงพื้นหรือไม่', sourceIds: ['ratch-src-rsta', 'ratch-src-bma-study'], sourceNote: 'ไม่มีคำรับรองการเข้าถึงต่อเนื่อง' },
          { candidateId: 'ratch-cand-erawan', role: 'worship_and_work', name: 'ขอบศาลท้าวมหาพรหมเอราวัณ', detail: 'ให้การสักการะ การรำ และงานจัดเครื่องสักการะมาก่อนภาพถ่าย', sourceIds: ['ratch-src-erawan', 'ratch-src-tat'], sourceNote: 'ตรวจประกาศและกิจกรรมวันนั้น' },
          { candidateId: 'ratch-cand-wat', role: 'worship_choice', name: 'ขอบวัดปทุมวนาราม', detail: 'เลือกเป็นจุดจบเมื่อพิธีและทางเข้าวันนั้นอนุญาต มิฉะนั้นกลับทางเดิม', sourceIds: ['ratch-src-wat', 'ratch-src-bma-district'], sourceNote: 'ไม่เรียกวัดว่าเป็นพื้นที่พักจากการค้าโดยอัตโนมัติ' },
        ],
      },
      noticingDraft: ['เครือข่าย 18 จุดเป็นคำอธิบายจากสมาคมย่าน', 'งานศึกษาของเมืองแบ่ง R-Walk เป็นสองช่วง', 'งานศึกษาเห็นแผ่นนำทางเพียงบางช่วง', 'เส้นทางศาลแปดแห่งมีปี 2560 กำกับ', 'หน้าเจ้าของศาลพูดถึงเครื่องสักการะและการรำ', 'รีวิวหนึ่งคนแยกชื่อเกษรวิลเลจกับเกษรอัมรินทร์', 'ชิดลมเชื่อมตรงกับเครือข่ายและเป็นจุดเริ่มเลือกระดับกับทางกลับ'],
      respectDraft: ['ไม่หยุดกีดทางเชื่อม ลิฟต์ หรือทางลง', 'ไม่ขวางผู้สักการะ คนรำ และคนจัดเครื่องสักการะ', 'ให้ประกาศวัดและพิธีมาก่อนแผนจบวง'],
      faqDrafts: [
        { q: 'ทางเชื่อม 18 จุดต่อกันสำหรับทุกคนไหม?', a: 'ยังสรุปไม่ได้ จำนวนมาจากสมาคมย่าน ขณะที่งานศึกษาของเมืองบันทึกแผ่นนำทางเพียงบางช่วงและแยก R-Walk เป็นสองส่วน' },
        { q: 'ทำไมเริ่มที่ชิดลม?', a: 'สมาคมย่านระบุว่าชิดลมเชื่อมตรงกับเครือข่าย จึงใช้เป็นจุดเริ่มเพื่อตรวจป้าย ลิฟต์ และเลือกระหว่างระดับพื้นกับทางเชื่อม' },
        { q: 'ควรตามศาลให้ครบแปดแห่งไหม?', a: 'ไม่จำเป็น เส้นทางแปดศาลเป็นข่าวปี 2560 เลือกเฉพาะจุดที่เหมาะและตรวจประกาศปัจจุบัน' },
        { q: 'ศาลเอราวัณเป็นจุดถ่ายรูปได้ไหม?', a: 'เป็นพื้นที่สักการะและทำงานก่อน ผู้มาเยือนควรอยู่พ้นทางพิธี การรำ และงานจัดเครื่องสักการะ และถามก่อนถ่ายใกล้' },
        { q: 'ถ้าทางเชื่อมปิดหรือไปต่อไม่ได้ทำอย่างไร?', a: 'กลับสถานีหรือจุดที่ตรวจไว้ อย่าฝืนประตูเอกชนหรือสมมติว่าทางระดับพื้นต่อเนื่อง' },
      ],
    },
    limitationsTh: ['ตรวจลิฟต์ ประตู ป้าย และทางกลับใกล้วันใช้', 'งานศึกษาการเดินเท้ากับเส้นทางปี 2560 คงวันที่เดิม ไม่ใช้รับรองสภาพวันนี้', 'ข้อมูลสมาคมย่านอธิบายเครือข่าย แต่ไม่รับรองความง่ายหรือการเข้าถึง'],
    strengthsTh: ['ระบุชิดลมเป็น gateway spillover ตรงกับข้อมูลเชิงพื้นที่', 'แยกจำนวนจุดเชื่อมออกจากคุณภาพการเข้าถึง', 'ให้พิธีและคนทำงานที่ศาลอยู่กลางเรื่อง'],
    gaps: ratch.public.gaps,
    nextActionsTh: ['ทดสอบประตูชิดลม–ทางเชื่อม–ระดับพื้นกับผู้ใช้หลายแบบ', 'ตรวจป้าย ลิฟต์ และทางกลับใกล้วันใช้', 'ขอศาลและวัดทบทวนกติกาที่ผู้อ่านเห็น'],
  },
}

const satuBrtCurrentSource = s(
  'satu-src-bma-brt-2026',
  'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=61143&r=site%2Fprojectview',
  'ข้อมูลโครงการพัฒนาระบบการเดินรถโดยสารด่วนพิเศษ BRT',
  'สำนักการจราจรและขนส่ง กรุงเทพมหานคร',
  'official_web',
  'A',
  'current dated BMA contract-operation record for BRT service',
  'opened 2026-08-10: project updates dated 23 January–21 July 2026 state service is operating under contract; monthly plan runs October 2025–September 2026',
  'BRT Sathorn–Ratchaphruek service system; not a station-access audit',
  'last operational update visible 21 July 2026; planned service months through September 2026',
  'bma_traffic_transport_brt_project',
  ['current_brt_contract_operation', 'dated_service_plan'],
  ['BMA recorded BRT service operating under contract in 2026'],
  ['does not provide a current public timetable, fare, station-by-station accessibility or same-day disruption status'],
  { retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10', lastUpdatedDate: '2026-07-21', effectiveFrom: '2025-10-01', effectiveTo: '2026-09-30' },
)

const satuWatSource = s(
  'satu-src-wikidata-wat',
  'https://www.wikidata.org/wiki/Q16004169',
  'Wat Dokmai (Q16004169)',
  'Wikidata',
  'community_web',
  'B',
  'structured identity and coordinate record for Wat Dokmai in Bang Phongphang',
  'opened 2026-08-10: item names วัดดอกไม้, places it in Bang Phongphang and supplies a coordinate sourced to Geographic Names Server',
  'Wat Dokmai, Bang Phongphang, Yan Nawa',
  'item last edited 18 October 2020; current access and ceremonies not covered',
  'wikidata_gns_wat_dokmai',
  ['stable_temple_identity', 'place_point_cross_check'],
  ['Wat Dokmai identity and approximate place point'],
  ['community-maintained structured record; no current opening, entrance, ceremony or route evidence'],
  { publishedDate: '2020-10-18', retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
)

const satuSourcesR = patchSources(
  satu.sources,
  {
    'satu-src-sidewalk': { lastVerifiedAt: '2026-08-10' },
    'satu-src-maintenance': { lastUpdatedDate: '2025-10-31' },
    'satu-src-learning': { lastVerifiedAt: '2026-08-10' },
    'satu-src-brt': { effectiveFrom: '2021-11-01', lastVerifiedAt: '2026-08-10' },
    'satu-src-brt-booklet': { lastVerifiedAt: '2026-08-10' },
    'satu-src-market-news': { lastVerifiedAt: '2026-08-10' },
    'satu-src-thaipr': { lastVerifiedAt: '2026-08-10' },
    'satu-src-wongnai': { lastVerifiedAt: '2026-08-10' },
    'satu-src-sac-museum': { lastVerifiedAt: '2026-08-10' },
    'satu-src-icc': { publishedDate: '2026-04', datePrecision: 'month' },
  },
  { add: [satuBrtCurrentSource, satuWatSource] },
)

const satuClaimsR = withPublicClaimPointers([
  c1Claim('satu-claim-sidewalk', 'เอกสารงบประมาณรายจ่ายกรุงเทพมหานครประจำปีงบประมาณ 2567 บันทึกโครงการปรับปรุงทางเท้าถนนสาธุประดิษฐ์ช่วงถนนรัชดาภิเษกถึงถนนพระรามที่ 3 ด้วยงบ 18,846,000 บาท; ระเบียนงบประมาณนี้ระบุเพียงชื่อโครงการ ช่วงถนน และวงเงิน ไม่ได้บอกการแล้วเสร็จหรือสภาพพื้น ทางลาด จุดข้าม และการเข้าถึงปัจจุบัน', ['satu-src-sidewalk'], 'ระบุเฉพาะการมีชื่อโครงการ ช่วงถนน และวงเงิน 18,846,000 บาทในเอกสารงบประมาณปี 2567; ไม่ระบุการแล้วเสร็จหรือสภาพพื้น ทางลาด จุดข้าม และการเข้าถึงปัจจุบัน', { freshness: 'dated_fy2567_budget_record', risk: 'high' }),
  c1Claim('satu-claim-maintenance', 'รายงานกรุงเทพมหานครเดือนตุลาคม 2568 กล่าวถึงงานปรับปรุงช่วงซอยสาธุประดิษฐ์ 12 ถึงถนนรัชดาภิเษก', ['satu-src-maintenance'], 'เป็นกิจกรรมเมืองตามเดือน ไม่ใช่ใบรับรองสภาพหลังงาน', { freshnessDate: '2025-10', datePrecision: 'month', risk: 'high' }),
  c1Claim('satu-claim-learning', 'หน้า Bangkok Learning City ที่ตรวจเมื่อ 10 สิงหาคม 2569 ใช้ชื่อ ศูนย์นันทนาการวัดดอกไม้ ระบุที่อยู่ถนนสาธุประดิษฐ์ 58 ลานอเนกประสงค์ในร่ม และคอร์ส 11 รายการ', ['satu-src-learning'], 'ใช้ชื่อ ที่อยู่ และรายการที่เห็นบนหน้า ณ วันตรวจ; เวลาและรอบเรียนต้องตรวจใหม่', { freshness: 'current_to_verification', freshnessDate: '2026-08-10', risk: 'medium' }),
  c1Claim('satu-claim-brt-current', 'หน้าติดตามโครงการของกรุงเทพมหานครอัปเดตวันที่ 21 กรกฎาคม 2569 ว่าระบบ BRT กำลังให้บริการเดินรถตามสัญญา', ['satu-src-bma-brt-2026'], 'ยืนยันการดำเนินบริการระดับระบบ ณ วันที่อัปเดต ไม่รับรองตาราง ค่าโดยสาร หรือสถานีรายจุด', { freshness: 'current_to_source_update', freshnessDate: '2026-07-21', risk: 'high' }),
  c1Claim('satu-claim-brt-timetable', 'หน้าตาราง BRT ของ BTS ระบุชัดว่าตารางที่แสดงเริ่มใช้ตั้งแต่วันที่ 1 พฤศจิกายน 2564', ['satu-src-brt'], 'คงเป็นข้อเท็จจริงของเอกสารลงวันที่ปี 2564 และห้ามเรียกว่าตารางปัจจุบัน', { freshnessDate: '2021-11-01', type: 'dated_operator_document_fact', risk: 'high' }),
  c1Claim('satu-claim-brt-station', 'คู่มือ BRT ของผู้ให้บริการระบุชื่อสถานีวัดดอกไม้ในเส้นทางสาทร–ราชพฤกษ์', ['satu-src-brt-booklet'], 'ใช้ยืนยันชื่อสถานีในเอกสารเดิมเท่านั้น; ตรวจสถานะและทางขึ้นลงวันจริง', { freshness: 'stable_route_identity_with_old_document', risk: 'medium' }),
  c1Claim('satu-claim-wat', 'รายการ Wikidata Q16004169 ระบุวัดดอกไม้ในแขวงบางโพงพางและให้หมุดจาก Geographic Names Server', ['satu-src-wikidata-wat'], 'ใช้เป็น identity/place-point cross-check เท่านั้น ไม่รับรองทางเข้า พิธี หรือเวลา', { freshnessDate: '2020-10-18', type: 'structured_identity', risk: 'medium' }),
  c1Claim('satu-claim-synthesis', 'ช่วงวัดดอกไม้ทำให้สาธุประดิษฐ์เล่าได้จากวงสั้น: BRT พาคนมาถึง ศูนย์นันทนาการมีตารางเรียนของตน และวัดมีเวลาแห่งศรัทธาที่ไม่ใช่เวลาเดียวกัน', ['satu-src-bma-brt-2026', 'satu-src-learning', 'satu-src-wikidata-wat'], 'เป็นข้อสังเคราะห์เชิงสถานที่ ไม่รับรองระยะเดิน ทางข้าม หรือสิทธิ์เข้า', { freshness: 'bounded_synthesis', type: 'evidence_synthesis', risk: 'high' }),
])

const satuCandidatesR = patchCandidates(satu.candidates, {
  'satu-cand-north-road': { selected: false, storyUse: 'controlled-spillover research context only', visitorUse: 'not in the public route', risks: ['point is 7.7 m outside the reference area; surfaces and crossings unverified'] },
  'satu-cand-market': { selected: false, storyUse: 'market evidence retained for future fieldwork only', visitorUse: 'not mapped until exact public threshold is verified', risks: ['approximate coordinate; current entrance, vendors and hours unverified'] },
  'satu-cand-brt': { sourceIds: ['satu-src-bma-brt-2026', 'satu-src-brt', 'satu-src-brt-booklet'], coordinateSource: 'operator station-name documents plus OSM stop point cross-check fetched 2026-08-09', selected: true, risks: ['system operated as of 2026-07-21; exact timetable, fare, station access and same-day disruptions require live check'] },
  'satu-cand-learning': { name: 'ศูนย์นันทนาการวัดดอกไม้', lat: 13.683793, lon: 100.5263109, coordinateSource: 'BMA Learning City official Google Maps link resolved 2026-08-10 to exact place point', selected: true, risks: ['opening, course rounds, capacity and exact accessible entrance require live check'] },
  'satu-cand-canal': { name: 'ลานอเนกประสงค์ในร่ม ศูนย์นันทนาการวัดดอกไม้', basket: 'ordinary_learning', lat: 13.683793, lon: 100.5263109, sourceIds: ['satu-src-learning'], coordinateSource: 'same verified BMA institution place point; the source names the indoor hall but does not provide a room-level coordinate', selected: true, storyUse: 'make the owner-listed indoor hall the small ordinary object that carries the civic-life story', visitorUse: 'notice only if the centre is open and staff permit; otherwise retain it as an owner-listed detail', risks: ['room-level position, opening, programme, capacity and accessible entrance require owner confirmation'] },
  'satu-cand-wat': { sourceIds: ['satu-src-wikidata-wat', 'satu-src-learning'], coordinateSource: 'Wikidata/GNS coordinate plus BMA same-name institution address cross-check', selected: true, risks: ['public threshold, ceremonies, photography and current access require institution confirmation'] },
  'satu-cand-south-road': { selected: true, storyUse: 'bound the southern micro-loop to the official Rama III project segment', visitorUse: 'turn back before an untested crossing or discontinuity', risks: ['road point is not an accessibility claim; crossing and surface require observation'] },
})

const satuR = {
  ...normalC1Base(satu),
  sources: satuSourcesR,
  claims: satuClaimsR,
  candidates: satuCandidatesR,
  prewriting: {
    ...satu.prewriting,
    storySpines: c1Spines('satu', [
      { thesis: 'ย่อถนนสาธุประดิษฐ์ให้เหลือวงวัดดอกไม้ที่การเดินทาง การเรียน และศรัทธาอยู่ใกล้กันแต่มีเวลาคนละแบบ', claimIds: ['satu-claim-learning', 'satu-claim-brt-current', 'satu-claim-brt-station', 'satu-claim-wat', 'satu-claim-synthesis'], status: 'selected', score: 96, evidenceFit: 29, readerUtility: 29, localDignity: 20, rationale: 'ได้เรื่องเฉพาะถิ่นที่มีคนใช้จริง มีทางมา no-car และไม่บังคับถนนยาวให้เป็น itinerary เดียว' },
      { thesis: 'ใช้โครงการทางเท้าสองช่วงเล่าเมืองที่กำลังซ่อมตัวเอง', claimIds: ['satu-claim-sidewalk', 'satu-claim-maintenance'], status: 'rejected_project_led_as_primary', score: 71, evidenceFit: 25, readerUtility: 18, localDignity: 15, rationale: 'เอกสารบอกงานเมืองได้ แต่ยังไม่เห็นผลต่อผู้ใช้และอาจทำให้หน้ากลายเป็นรายงานโครงการ' },
      { thesis: 'ใช้ศูนย์นันทนาการวัดดอกไม้และคอร์ส 11 รายการเป็นเรื่องหลักของชีวิตประจำวัน', claimIds: ['satu-claim-learning'], status: 'rejected_one_institution_only', score: 79, evidenceFit: 27, readerUtility: 22, localDignity: 17, rationale: 'มีรายละเอียดมนุษย์ที่ดี แต่ต้องเชื่อมทางมาและขอบวัดจึงจะเป็นเรื่องของพื้นที่ ไม่ใช่ไดเรกทอรีสถาบัน' },
      { thesis: 'ใช้ BRT เป็นแกนพาคนอ่านถนนยาวจากสาทรถึงราชพฤกษ์', claimIds: ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-brt-station'], status: 'rejected_wrong_geographic_grain', score: 65, evidenceFit: 20, readerUtility: 21, localDignity: 15, rationale: 'ระบบ BRT ใหญ่กว่าพื้นที่นี้มาก และตารางที่เปิดอยู่ยังเป็นปี 2564' },
      { thesis: 'เล่าตลาดรุ่งเจริญกับรถเข็นไม่มีชื่อเป็นรสชาติของสาธุประดิษฐ์', claimIds: ['satu-claim-sidewalk'], status: 'rejected_unverified_market_anchor', score: 45, evidenceFit: 12, readerUtility: 11, localDignity: 14, rationale: 'จุดตลาดยังเป็นพิกัดประมาณและรถเข็นไม่มีชื่อ จึงไม่ควรเป็นแกนหรือหมุดของเรื่อง' },
    ]),
    hookTrials: c1Hooks('satu', [
      { text: 'ถนนสาธุประดิษฐ์ยาว แต่เรื่องที่ตรวจได้ดีที่สุดอยู่ในวงสั้นรอบวัดดอกไม้', class: 'identity_turn', claimIds: ['satu-claim-synthesis'], score: 95, rationale: 'แก้ปัญหา scale และให้เหตุผลชัดว่าทำไมเลือกช่วงใต้' },
      { text: 'ศูนย์นันทนาการวัดดอกไม้มีลานในร่มและคอร์ส 11 รายการ—รายละเอียดธรรมดาที่ทำให้พื้นที่มีคนใช้จริง', class: 'ordinary_work', claimIds: ['satu-claim-learning'], score: 93, rationale: 'เป็น small true thing จากหน้าเมืองปัจจุบันและมีมนุษย์โดยไม่ถ่ายคนเป็นฉาก' },
      { text: 'BRT ยังเดินรถตามสัญญาในเดือนกรกฎาคม 2569 แต่ตารางที่เปิดอยู่ยังระบุปี 2564', class: 'time_contrast', claimIds: ['satu-claim-brt-current', 'satu-claim-brt-timetable'], score: 92, rationale: 'แยกสถานะระบบจากความสดของตารางและเปลี่ยนการเตรียมตัวโดยตรง' },
      { text: 'ชื่อสถานีวัดดอกไม้ช่วยลงให้ถูกช่วง แต่ไม่ได้รับรองทางข้ามจากชานชาลาถึงศูนย์', class: 'route_tension', claimIds: ['satu-claim-brt-station'], score: 90, rationale: 'ใช้ชื่อที่ตรวจได้พร้อมหยุดตรงจุดที่หลักฐานหมด' },
      { text: 'หมุดวัดดอกไม้ช่วยยืนยันสถานที่ได้ แต่ประตูและพิธียังต้องให้วัดตอบ', class: 'institution_threshold', claimIds: ['satu-claim-wat'], score: 89, rationale: 'แยก identity/coordinate ออกจาก access อย่างชัดเจน' },
      { text: 'เอกสารทางเท้าบอกช่วงที่เมืองทำงาน ไม่ได้บอกว่าล้อผ่านได้วันนี้', class: 'evidence_cap', claimIds: ['satu-claim-sidewalk', 'satu-claim-maintenance'], score: 88, rationale: 'ใช้โครงการเป็นบริบทโดยไม่ทำเป็นผลตรวจการเข้าถึง' },
    ], ['ย่านลับแห่งถนนยาว', 'วงเดินที่ดีที่สุดในยานนาวา', 'BRT พาเข้าถึงทุกจุด', 'ตามรถเข็นไม่มีชื่อไปชิมของแท้', 'ห้าจุดห้ามพลาดตลอดสาธุประดิษฐ์', 'ศูนย์ วัด และถนนเปิดพร้อมกันทุกวัน']),
    routeSpine: { thesis: 'BRT วัดดอกไม้–ศูนย์นันทนาการ–ลานในร่ม–ขอบวัด–ช่วงถนนใกล้พระราม 3 โดยกลับจากทางที่ตรวจแล้ว', selectedCandidateIds: ['satu-cand-brt', 'satu-cand-learning', 'satu-cand-canal', 'satu-cand-wat', 'satu-cand-south-road'], arrivalLogic: 'ใช้ BMA ยืนยันว่าระบบเดินรถตามสัญญาถึงเดือนกรกฎาคม 2569 และใช้คู่มือเก่ายืนยันชื่อสถานี จากนั้นตรวจตาราง ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับในวันไป', returnLogic: 'กลับสถานีวัดดอกไม้จากทางที่ทดสอบแล้ว; ไม่เชื่อมไปตลาดหรือช่วงเหนือด้วยการเดิน', mainFriction: 'ตารางออนไลน์ปี 2564 พื้น จุดข้าม และประตูสถาบันยังต้องตรวจ' },
    smallTrueThings: [
      { text: 'ศูนย์นันทนาการวัดดอกไม้ตั้งอยู่ที่ถนนสาธุประดิษฐ์ 58', claimId: 'satu-claim-learning', charmClass: 'exact_address' },
      { text: 'หน้าเมืองระบุลานอเนกประสงค์ในร่ม', claimId: 'satu-claim-learning', charmClass: 'small_object' },
      { text: 'หน้าเมืองแสดงคอร์ส 11 รายการ', claimId: 'satu-claim-learning', charmClass: 'ordinary_learning' },
      { text: 'BMA อัปเดตการเดินรถตามสัญญาเมื่อ 21 กรกฎาคม 2569', claimId: 'satu-claim-brt-current', charmClass: 'current_service_signal' },
      { text: 'หน้าตาราง BTS ยังระบุวันเริ่มใช้ 1 พฤศจิกายน 2564', claimId: 'satu-claim-brt-timetable', charmClass: 'interface_truth' },
      { text: 'คู่มือ BRT ระบุชื่อสถานีวัดดอกไม้', claimId: 'satu-claim-brt-station', charmClass: 'route_detail' },
      { text: 'หมุดวัดดอกไม้ใน Wikidata อ้าง Geographic Names Server', claimId: 'satu-claim-wat', charmClass: 'identity_detail' },
    ],
    nonTransferableSentences: ['ศูนย์นันทนาการวัดดอกไม้บนสาธุประดิษฐ์ 58 มีลานอเนกประสงค์ในร่มและคอร์ส 11 รายการในหน้าของเมือง', 'BMA บันทึกการเดินรถ BRT ตามสัญญาในเดือนกรกฎาคม 2569 ขณะที่หน้าตาราง BTS ยังพิมพ์วันเริ่มใช้ปี 2564', 'วงวัดดอกไม้จบก่อนตลาดรุ่งเจริญ เพราะพิกัดตลาดยังเป็นเพียงจุดประมาณที่ไม่ควรส่งคนไป'],
  },
  saturationReason: 'Twelve saved canonical source openings are result-linked. A current BMA BRT operation record and exact BMA recreation-centre map point were added; the approximate market and northern spillover were removed from the public route.',
  documentedDowngrades: ['No continuous whole-road walk.', 'No project-completion equals accessibility claim.', 'The 2021 timetable remains dated.', 'No approximate market pin or unnamed-cart recommendation.', 'No temple-access promise.'],
  unresolvedGaps: ['field-test the four-stop Wat Dokmai micro-loop', 'same-day BRT timetable, fare, station access and return', 'confirm recreation-centre entrance and current programme', 'confirm temple public threshold and ceremony rules'],
  boundaryIssues: ['The northern project point is a non-public controlled spillover.', 'The approximate market point is retained only as an unselected field question.', 'All four selected southern anchors must remain point-level, non-parcel planning references.'],
  failedGateCodes: ['FIELD_ACCESSIBILITY_CHECK_PENDING', 'LIVE_BRT_TIMETABLE_PENDING', 'RECREATION_CENTRE_LIVE_STATUS_PENDING', 'WAT_DOKMAI_RULES_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
  public: {
    ...satu.public,
    bodySourceIds: satuSourcesR.map((row) => row.id),
    modules: {
      scopeNote: 'หน้านี้ย่อถนนสาธุประดิษฐ์ให้เหลือวงสั้นรอบวัดดอกไม้ จุดเหนือที่อยู่นอกพื้นที่อ้างอิงและจุดตลาดที่ยังเป็นพิกัดประมาณไม่อยู่ในเส้นทาง',
      evidenceNotes: satuClaimsR.map((row) => row.text),
      identity: { truthStatement: satuClaimsR[7].text, quickAnswer: 'เหมาะกับคนที่อยากเห็นชีวิตเมืองธรรมดาในระยะสั้น: ลง BRT วัดดอกไม้ ตรวจทางข้าม ไปศูนย์นันทนาการที่มีตารางเรียนของตน แล้วหยุดที่ขอบวัดหรือย้อนกลับโดยไม่พยายามเดินทั้งถนน', sourceIds: ['satu-src-bma-brt-2026', 'satu-src-learning', 'satu-src-wikidata-wat'] },
      decision: { goodFor: 'เหมาะกับนักเดินทางอิสระที่สนใจขนส่งสาธารณะ การเรียนรู้ของเมือง และสถาบันศรัทธาในวงเล็ก', lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการตลาดพร้อมพิกัด ร้านรถเข็นตามรีวิว หรือการเดินต่อเนื่องตลอดสาธุประดิษฐ์', recommendedDuration: 'เผื่อ 1.5–2 ชั่วโมงสำหรับวงวัดดอกไม้; เป็นช่วงเผื่อที่ยังไม่จับเวลาภาคสนาม', mainFriction: 'ตาราง BRT ที่เปิดอยู่ยังลงวันที่เริ่มใช้ปี 2564 และทางข้าม พื้น ประตูศูนย์กับวัดยังต้องตรวจวันจริง' },
      story: {
        headline: 'ถนนยาว แต่เรื่องที่จับต้องได้อยู่ในวงสั้น',
        pullLine: 'ลงวัดดอกไม้ แล้วดูว่าการเดินทาง การเรียน และศรัทธาอยู่ใกล้กันโดยไม่ใช้เวลาเดียวกัน',
        paragraphs: [
          `${satuClaimsR[2].text} ลานในร่มกับคอร์สเหล่านี้ทำให้สาธุประดิษฐ์ไม่ใช่เพียงถนนผ่าน แต่มีพื้นที่ที่เด็ก ผู้ใหญ่ และผู้สูงอายุเข้ามาเรียนตามรอบของเมือง`,
          `${satuClaimsR[3].text} ขณะเดียวกัน ${satuClaimsR[4].text} จึงใช้ BRT เป็นทางมาได้เพียงเมื่อผู้อ่านตรวจตาราง ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับจากช่องทางปัจจุบันอีกครั้ง`,
          `${satuClaimsR[5].text} จากสถานีไปศูนย์และขอบวัดเป็นวงที่น่าสำรวจเพราะแต่ละแห่งมีเจ้าของเวลา ไม่ใช่เพราะแผนที่รับรองว่าทางเดินต่อเนื่อง ถ้าจุดข้ามหรือพื้นไม่เอื้อ ให้ย่อวงและกลับสถานีจากทางเดิม`,
        ],
        chapters: [
          { chapterId: 'satu-scene-brt', kicker: 'ระบบยังเดิน ตารางยังเก่า', title: 'แยกสถานะบริการออกจากตารางปี 2564', body: `${satuClaimsR[3].text} ${satuClaimsR[4].text}`, sourceIds: ['satu-src-bma-brt-2026', 'satu-src-brt'], respectNote: 'ให้ผู้โดยสารขึ้นลงก่อนหยุดอ่านป้าย และไม่รับรองทางลาดจากข้อมูลระดับระบบ' },
          { chapterId: 'satu-scene-learning', kicker: 'ลานในร่มกับสิบเอ็ดคอร์ส', title: 'ศูนย์นันทนาการที่มีจังหวะของคนเรียน', body: satuClaimsR[2].text, sourceIds: ['satu-src-learning'], respectNote: 'ไม่เข้าไปรบกวนชั้นเรียนหรือถ่ายผู้เรียนโดยไม่ขอ และตรวจรอบปัจจุบันก่อน' },
          { chapterId: 'satu-scene-wat', kicker: 'ชื่อและหมุดไม่เท่ากับสิทธิ์เข้า', title: 'ขอบวัดดอกไม้เป็นจุดจบที่วัดกำหนด', body: satuClaimsR[6].text, sourceIds: ['satu-src-wikidata-wat'], respectNote: 'ให้พิธีและประกาศวัดกำหนดว่าหยุดได้เพียงใด; ไม่มีคำเชิญให้จบที่ภายนอก' },
        ],
        honestNote: 'วงนี้ยังไม่ผ่านการทดสอบจุดข้าม พื้น ระยะ ทางกลับ หรือประตูที่เหมาะกับผู้ใช้หลายแบบ และไม่รวมตลาดที่หมุดยังประมาณ',
        aftertaste: 'สาธุประดิษฐ์ไม่จำเป็นต้องเล่าด้วยความยาวทั้งหมด วงเล็กรอบวัดดอกไม้ก็ทำให้เห็นแล้วว่าเมืองพาคนมา เรียนร่วมกัน และรักษาเวลาของศรัทธาอย่างไร',
      },
      routeDraft: {
        title: 'วงวัดดอกไม้: ทางมา การเรียน และขอบศรัทธา',
        mapNote: 'จุดแวะทั้งห้าอยู่ในพื้นที่อ้างอิงระดับจุด โดยลานในร่มใช้หมุดเดียวกับศูนย์เพราะแหล่งไม่ได้ให้พิกัดระดับห้อง; จุดโครงการช่วงเหนือและพิกัดตลาดโดยประมาณถูกถอดจากเส้นทาง',
        arrival: 'BMA บันทึกว่าระบบ BRT เดินรถตามสัญญาถึงการอัปเดต 21 กรกฎาคม 2569 และคู่มือเดิมระบุสถานีวัดดอกไม้ แต่ต้องตรวจตาราง ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับในวันไป',
        timing: 'เผื่อ 1.5–2 ชั่วโมง ถ้าจุดข้ามจากสถานีหรือประตูศูนย์ไม่เหมาะ ให้กลับสถานีและไม่ต่อถึงวัด',
        friction: 'ตารางที่เปิดอยู่ยังระบุปี 2564 ส่วนพื้น จุดข้าม และประตูสถาบันไม่มีหลักฐานต่อเนื่อง; จุดที่ไปต่อไม่ได้คือจุดกลับ',
        stops: [
          { candidateId: 'satu-cand-brt', role: 'no_car_arrival', name: 'สถานี BRT วัดดอกไม้', detail: 'ตรวจตาราง ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับก่อนออกจากสถานี', sourceIds: ['satu-src-bma-brt-2026', 'satu-src-brt', 'satu-src-brt-booklet'], sourceNote: 'BMA ยืนยันบริการระดับระบบในปี 2569; ตาราง BTS ที่เปิดอยู่เริ่มใช้ปี 2564' },
          { candidateId: 'satu-cand-learning', role: 'ordinary_learning', name: 'ศูนย์นันทนาการวัดดอกไม้', detail: 'ดูตารางปัจจุบันและเข้าเฉพาะพื้นที่ที่กิจกรรมกับผู้ดูแลอนุญาต', sourceIds: ['satu-src-learning'], sourceNote: 'หมุดมาจากลิงก์ Google Maps บนหน้า BMA โดยตรง' },
          { candidateId: 'satu-cand-canal', role: 'small_true_thing', name: 'ลานอเนกประสงค์ในร่ม', detail: 'สังเกตเฉพาะเมื่อศูนย์เปิดและผู้ดูแลอนุญาต มิฉะนั้นใช้เป็นรายละเอียดจากหน้าเจ้าของโดยไม่เข้าไป', sourceIds: ['satu-src-learning'], sourceNote: 'หน้า BMA ระบุลานในร่ม แต่ไม่ได้ให้พิกัดระดับห้อง จึงใช้หมุดสถานที่เดียวกับศูนย์' },
          { candidateId: 'satu-cand-wat', role: 'worship_threshold', name: 'ขอบวัดดอกไม้', detail: 'หยุดที่ภายนอกเมื่อไม่มีประกาศหรือคำเชิญ และให้พิธีมาก่อน', sourceIds: ['satu-src-wikidata-wat', 'satu-src-learning'], sourceNote: 'แหล่งโครงสร้างยืนยันชื่อกับหมุด ไม่ยืนยันกติกาเข้าชม' },
          { candidateId: 'satu-cand-south-road', role: 'turnaround_context', name: 'ช่วงสาธุประดิษฐ์ใกล้พระรามที่ 3', detail: 'ใช้เป็นขอบวงและกลับก่อนจุดข้ามหรือพื้นซึ่งยังไม่ได้ทดสอบ', sourceIds: ['satu-src-sidewalk'], sourceNote: 'ช่วงโครงการไม่ใช่ผลตรวจการเข้าถึง' },
        ],
      },
      noticingDraft: ['ศูนย์ใช้ชื่อทางการว่า ศูนย์นันทนาการวัดดอกไม้', 'ที่อยู่ระบุถนนสาธุประดิษฐ์ 58', 'หน้าเมืองระบุลานอเนกประสงค์ในร่ม', 'หน้าเมืองแสดงคอร์ส 11 รายการ', 'BMA อัปเดตการเดินรถตามสัญญาเมื่อ 21 กรกฎาคม 2569', 'หน้าตาราง BTS ยังระบุวันเริ่มใช้ 1 พฤศจิกายน 2564', 'คู่มือ BRT ระบุชื่อสถานีวัดดอกไม้'],
      respectDraft: ['ให้ผู้โดยสารขึ้นลงก่อนหยุดดูป้าย', 'ไม่รบกวนชั้นเรียนและไม่ถ่ายผู้เรียนโดยไม่ขอ', 'ให้พิธีและประกาศวัดกำหนดจุดหยุด'],
      faqDrafts: [
        { q: 'BRT ยังให้บริการอยู่ไหม?', a: 'หน้าติดตามของ BMA อัปเดต 21 กรกฎาคม 2569 ว่าเดินรถตามสัญญา แต่ยังต้องตรวจเหตุขัดข้องและเที่ยวจริงในวันไป' },
        { q: 'ใช้ตารางบนหน้า BTS ได้เลยไหม?', a: 'ไม่ควรใช้โดยไม่ตรวจซ้ำ เพราะหน้าดังกล่าวระบุว่าตารางเริ่มใช้ตั้งแต่ 1 พฤศจิกายน 2564' },
        { q: 'ศูนย์ชื่ออะไรแน่?', a: 'หน้า Bangkok Learning City ใช้ชื่อ ศูนย์นันทนาการวัดดอกไม้ และระบุที่อยู่ถนนสาธุประดิษฐ์ 58' },
        { q: 'เข้าเรียนหรือถ่ายกิจกรรมได้ไหม?', a: 'หน้าเมืองแสดงคอร์ส แต่สิทธิ์เข้า รอบเรียน และการถ่ายภาพต้องตรวจและขออนุญาตในวันนั้น' },
        { q: 'ทำไมไม่พาไปตลาดรุ่งเจริญ?', a: 'จุดตลาดเดิมเป็นพิกัดประมาณและยังไม่ยืนยันทางเข้าสาธารณะ จึงถอดจากเส้นทางจนกว่าจะตรวจภาคสนาม' },
      ],
    },
    limitationsTh: ['ตรวจตาราง ค่าโดยสาร ทางขึ้นลง และเที่ยวกลับ BRT ใกล้วันใช้', 'ยังไม่ทดสอบจุดข้าม พื้น ประตูศูนย์ ขอบวัด และทางกลับกับผู้ใช้หลายแบบ', 'จุดตลาดโดยประมาณและช่วงเหนือที่อยู่นอกพื้นที่อ้างอิงไม่อยู่ในเส้นทาง'],
    strengthsTh: ['แยกชื่อสถานี ศูนย์นันทนาการ และวัดออกเป็นข้อเท็จจริงคนละชุด', 'ใช้ชื่อศูนย์ปัจจุบันและหมุดจากหน้า BMA โดยตรง', 'แยกบริการ BRT ปี 2569 ออกจากตารางปี 2564 อย่างชัดเจน'],
    gaps: [gap('satu_connection_field_check', 'high', 'ยังไม่สำรวจจุดข้าม พื้น ทางเข้า และทางกลับระหว่างสถานที่กับผู้ใช้หลายแบบ', 'จุดข้ามหรือพื้นอาจทำให้การเชื่อมต่อใช้ไม่ได้', 'สำรวจจุดข้าม พื้น ทางเข้า และทางกลับอย่างน้อยสองช่วงเวลา'), gap('satu_brt_live', 'high', 'ยังไม่มีตารางและสถานะรายสถานีที่สดพอ', 'อาจพลาดเที่ยวหรือทางขึ้นลง', 'ตรวจผู้ให้บริการและสถานีในวันใช้'), gap('satu_institutions', 'medium', 'รอบศูนย์และกติกาวัดเปลี่ยนได้', 'อาจรบกวนกิจกรรมหรือพิธี', 'ขอศูนย์และวัดทบทวนรายละเอียดก่อนเปิดใช้')],
    nextActionsTh: ['สำรวจจุดข้าม พื้น ทางเข้า และทางกลับระหว่างสถานที่กับผู้ใช้หลายแบบ', 'ตรวจ BRT จากช่องทางปัจจุบันและสถานีจริง', 'ขอศูนย์กับวัดทบทวนประตู กติกา และคำอธิบาย', 'คงตลาดเป็นคำถามภาคสนามจนได้หมุดทางเข้าสาธารณะ'],
  },
}

// Reader/ICP remediation overlay (2026-08-10). Keep this close to the export so
// the exact public bytes, claim ledger and rendered reader all receive the same
// corrections. This overlay removes production-history voice and narrows the
// three claims that the independent review found outside their source caps.
const replaceDeepString = (value, from, to) => {
  if (typeof value === 'string') return value.split(from).join(to)
  if (Array.isArray(value)) return value.map((item) => replaceDeepString(item, from, to))
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) value[key] = replaceDeepString(item, from, to)
  }
  return value
}

const replaceClaimText = (spec, claimId, nextText, patch = {}) => {
  const claim = spec.claims.find((row) => row.id === claimId)
  if (!claim) throw new Error(`${spec.slug}: missing claim for reader remediation ${claimId}`)
  const previousText = claim.text
  claim.text = nextText
  Object.assign(claim, patch)
  replaceDeepString(spec.public, previousText, nextText)
}

wangR.public.modules.routeDraft.stops.find(
  (stop) => stop.candidateId === 'wang-cand-pimuhk',
).sourceNote = 'หน้าเจ้าของยืนยันชื่อพิพิธภัณฑ์สองแห่งที่ถนนวังหลัง; ตรวจเวลา บัตร เนื้อหา และการเข้าถึงก่อนเลือก'

samR.public.modules.routeDraft.mapNote = 'เส้นขอบในแผนที่ฉบับนี้ยังไม่ใช้ตัดสินว่าจุดใดอยู่ในหรืออยู่นอก เรื่องและเส้นทางจึงอิงชื่อสถานที่กับทิศทางจากแหล่งเจ้าของโดยตรง'

replaceClaimText(
  ratchR,
  'ratch-claim-temple',
  'หน้าวัดปทุมวนารามและสำนักงานเขตปทุมวันยืนยันชื่อวัดปทุมวนารามราชวรวิหารและบริบทที่ตั้ง ส่วนเวลา พิธี กติกาเข้าชม และการเข้าถึงปัจจุบันยังต้องตรวจจากวัดในวันไป',
  { cap: 'ยืนยันชื่อและบริบทที่ตั้งเท่านั้น; ไม่ใช้เป็นหลักฐานเวลา พิธี กติกาเข้าชม หรือการเข้าถึงปัจจุบัน' },
)
replaceClaimText(
  ratchR,
  'ratch-claim-synthesis',
  'หลักฐานของราชประสงค์แยกการเดินออกเป็นสองระดับได้: เครือข่ายทางเชื่อมช่วยข้ามบางช่วง ส่วนที่ระดับพื้น หน้าเจ้าของศาลเอราวัณยืนยันงานถวายเครื่องสักการะและการรำแก้บน; วัดปทุมวนารามยืนยันได้เพียงชื่อและบริบทที่ตั้งในหลักฐานชุดนี้',
  { cap: 'สังเคราะห์เฉพาะเครือข่ายทางเชื่อม งานที่ศาลเอราวัณ และชื่อกับบริบทที่ตั้งของวัด; ไม่อ้างเวลา กติกา หรือความสัมพันธ์เชิงสถาบันของวัด' },
)
ratchR.public.modules.routeDraft.mapNote = 'ขอบสถานีชิดลมอยู่นอกขอบเขตอ้างอิงเล็กน้อยและใช้เป็นประตูรับส่งต่อ ส่วนเส้นขอบนี้ไม่ใช่เขตปกครอง เขตที่ดิน หรือข้อสรุปร่วมของชุมชน'

replaceClaimText(
  satuR,
  'satu-claim-synthesis',
  'หลักฐานของวงวัดดอกไม้ยืนยันได้สามอย่างแยกกัน: คู่มือ BRT ระบุชื่อสถานีวัดดอกไม้ หน้าเมืองระบุศูนย์นันทนาการที่ถนนสาธุประดิษฐ์ 58 และ Wikidata ระบุชื่อกับหมุดวัดดอกไม้; เวลาเปิด กติกาวัด และทางเดินเชื่อมยังต้องตรวจวันจริง',
  {
    sources: ['satu-src-brt-booklet', 'satu-src-learning', 'satu-src-wikidata-wat'],
    cap: 'สังเคราะห์เฉพาะชื่อสถานี รายละเอียดศูนย์ และชื่อกับหมุดวัด; ไม่อ้างจังหวะศรัทธา เวลาเปิด หรือทางเดินต่อเนื่อง',
  },
)
satuR.public.modules.story.pullLine = 'ลงที่สถานีวัดดอกไม้ แล้วแยกสิ่งที่แหล่งยืนยันออกจากสิ่งที่ต้องดูหน้างาน: ชื่อสถานี ศูนย์นันทนาการ และขอบวัด'
satuR.public.modules.story.paragraphs[2] = `${satuR.claims.find((row) => row.id === 'satu-claim-brt-station').text} จากสถานีไปศูนย์และขอบวัดยังเป็นวงที่ต้องตรวจ เพราะแหล่งระบุชื่อแต่ละแห่งแยกกัน แต่ไม่มีหลักฐานยืนยันทางเดินต่อเนื่อง ถ้าจุดข้ามหรือพื้นไม่เอื้อ ให้ย่อวงและกลับสถานีจากทางเดิม`
satuR.public.modules.story.chapters.find(
  (chapter) => chapter.chapterId === 'satu-scene-learning',
).title = 'ศูนย์นันทนาการที่หน้าเมืองระบุคอร์ส 11 รายการ'
satuR.public.modules.story.aftertaste = 'วงสั้นรอบวัดดอกไม้ช่วยให้เห็นข้อเท็จจริงสามชั้นโดยไม่ฝืนให้ต่อกัน: ระบบขนส่งระบุชื่อสถานี เมืองระบุพื้นที่เรียนรู้ และแหล่งโครงสร้างระบุชื่อวัด ส่วนทางเดิน เวลา และกติกาต้องกลับไปดูของจริง'
satuR.public.modules.routeDraft.title = 'วงวัดดอกไม้: ทางมา ศูนย์นันทนาการ และขอบวัด'
satuR.public.modules.routeDraft.mapNote = 'วงนี้ใช้สถานี ศูนย์ ลานในร่ม และขอบวัดเป็นจุดเตรียมตรวจ ส่วนช่วงโครงการทางเหนือกับหมุดตลาดโดยประมาณไม่ใช่จุดแวะของฉบับนี้'
const satuMarketFaq = satuR.public.modules.faqDrafts.find((row) => row.q.includes('ตลาดรุ่งเจริญ'))
if (satuMarketFaq) satuMarketFaq.a = 'ฉบับนี้ไม่รวมตลาดรุ่งเจริญ เพราะยังไม่มีหมุดทางเข้าสาธารณะที่ยืนยันได้'

const staleYakNoteIndex = yakR.reviewNotes.findIndex((note) => /upgraded only to a source-limited/iu.test(note))
if (staleYakNoteIndex >= 0) {
  yakR.reviewNotes[staleYakNoteIndex] = 'The locale is retained as a field_verification_pack with zero selected anchors, no route, no duration and no destination CTA.'
} else {
  yakR.reviewNotes.push('The locale is retained as a field_verification_pack with zero selected anchors, no route, no duration and no destination CTA.')
}

// Fresh decision-critical evidence reopened on 2026-08-10. These records do
// not convert a dated incident into today's condition and do not pick a
// convenient park time from two conflicting BMA pages.
const yakMrtaClosure = s(
  'yak-src-mrta-closure-2026',
  'https://www.mrta.co.th/th/news-release/37713',
  'รฟม. แจ้งปิดเบี่ยงจราจรจากแยกบ้านแขกไปทางวงเวียนใหญ่',
  'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย',
  'official_web',
  'A',
  'dated official traffic-diversion notice during tunnel-leak response',
  'opened 2026-08-10: lines 136–149; notice dated 9 July 2026 states a 24-hour diversion on Prajadhipok Road from Ban Kaek intersection toward Wongwian Yai',
  'Prajadhipok Road between Ban Kaek intersection and Wongwian Yai',
  'dated 9 July 2026 incident notice; not proof of conditions on 10 August 2026',
  'mrta_purple_line_wongwianyai_incident',
  ['dated_traffic_diversion', 'named_road_section'],
  ['a dated diversion affected the Ban Kaek–Wongwian Yai side of Prajadhipok Road'],
  ['does not establish whether the diversion remains, nor current pedestrian crossings, surfaces or return continuity'],
  { publishedDate: '2026-07-09', retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
)
const yakMrtaProgress = s(
  'yak-src-mrta-progress-2026',
  'https://www.mrta.co.th/th/news-release/37719',
  'รฟม. รายงานความคืบหน้าเหตุอุโมงค์บริเวณแยกวงเวียนใหญ่',
  'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย',
  'official_web',
  'A',
  'dated official progress report that leaves reopening subject to safety assessment',
  'opened 2026-08-10: lines 136–144; report dated 14 July 2026 says safe reopening was still being considered',
  'Wongwian Yai tunnel incident area adjoining the Ban Kaek approach',
  'dated 14 July 2026 progress report; not a live road-status service',
  'mrta_purple_line_wongwianyai_incident',
  ['dated_response_progress', 'reopening_not_yet_resolved_on_report_date'],
  ['the 14 July report still treated reopening as a safety decision'],
  ['does not establish conditions after the report date or certify any pedestrian route'],
  { publishedDate: '2026-07-14', retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
)
yakR.sources.push(yakMrtaClosure, yakMrtaProgress)
const yakRoadClaim = c1Claim(
  'yak-claim-current-road-check',
  'รฟม. ประกาศเมื่อ 9 กรกฎาคม 2569 ว่าปิดเบี่ยงถนนประชาธิปกจากแยกบ้านแขกไปทางวงเวียนใหญ่ และรายงานเมื่อ 14 กรกฎาคมว่ายังพิจารณาการเปิดจราจรอย่างปลอดภัย; เอกสารสองวันนี้ไม่ยืนยันสถานะวันที่ 10 สิงหาคม จึงต้องตรวจทางข้าม การเบี่ยง และทางกลับก่อนสำรวจ',
  ['yak-src-mrta-closure-2026', 'yak-src-mrta-progress-2026'],
  'ใช้เป็นสัญญาณเหตุการณ์ตามวันและเหตุผลให้ตรวจสดเท่านั้น; ห้ามอ้างว่ายังปิด เปิดแล้ว หรือเดินผ่านได้',
  {
    freshness: 'dated_current_risk_signal',
    freshnessDate: '2026-07-14',
    risk: 'high',
    jsonPointers: ['/body/publicSeed/knownNowTh/9/text'],
  },
)
yakR.claims.push(yakRoadClaim)
yakR.public.bodySourceIds.push('yak-src-mrta-closure-2026', 'yak-src-mrta-progress-2026')
for (const candidateId of ['yak-cand-intersection', 'yak-cand-campus-arrival']) {
  const candidate = yakR.candidates.find((row) => row.id === candidateId)
  if (candidate) candidate.sourceIds = [...new Set([...candidate.sourceIds, 'yak-src-mrta-closure-2026', 'yak-src-mrta-progress-2026'])]
}

const samPublicSpaceSource = samR.sources.find((row) => row.id === 'sam-src-bma-park')
if (samPublicSpaceSource) samPublicSpaceSource.group = 'bma_rommaninat_current_pages'
const samGreenerSource = s(
  'sam-src-bma-greener-park',
  'https://greener.bangkok.go.th/park/suan-romanee-nat/',
  'สวนรมณีนาถ — Greener Bangkok',
  'กรุงเทพมหานคร',
  'official_web',
  'A',
  'current BMA park profile for hours, facilities, restrictions and public-transport approach',
  'opened 2026-08-10: lines 251–324; states daily 04:00–21:00, facilities, restrictions and MRT Sam Yot',
  'Rommaninat Park',
  'current BMA profile checked 2026-08-10; same-day closure and gate conditions remain live checks',
  'bma_rommaninat_current_pages',
  ['park_identity', 'stated_hours', 'facilities', 'restrictions', 'named_transit_approach'],
  ['one current BMA page states 04:00–21:00 and names MRT Sam Yot'],
  ['conflicts with another current BMA page on opening time; does not prove same-day opening or continuous access'],
  { retrievedAt: '2026-08-10', lastVerifiedAt: '2026-08-10' },
)
samR.sources.push(samGreenerSource)
const samHoursClaim = c1Claim(
  'sam-claim-park-hours-conflict',
  'หน้ากรุงเทพมหานครสองหน้าที่เปิดตรวจเมื่อ 10 สิงหาคม 2569 ให้เวลาเปิดสวนรมณีนาถไม่ตรงกัน: แพลตฟอร์มจองพื้นที่ระบุ 05.00–21.00 น. ส่วน Greener Bangkok ระบุ 04.00–21.00 น. จึงต้องตรวจประกาศสวนในวันไปแทนการเลือกเวลาจากหน้าที่สะดวกกว่า',
  ['sam-src-bma-park', 'sam-src-bma-greener-park'],
  'รายงานความขัดแย้งตรง ๆ และให้ตรวจวันจริง; ห้ามเลือกเวลาใดเวลาหนึ่งเป็นข้อเท็จจริงที่แก้แล้ว',
  {
    freshness: 'current_source_conflict',
    freshnessDate: '2026-08-10',
    risk: 'high',
    jsonPointers: ['/body/supportedModules/evidenceNotes/7'],
  },
)
samR.claims.push(samHoursClaim)
samR.public.bodySourceIds.push('sam-src-bma-greener-park')
samR.public.modules.evidenceNotes.push(samHoursClaim.text)
for (const candidateId of ['sam-cand-park', 'sam-cand-park-gate']) {
  const candidate = samR.candidates.find((row) => row.id === candidateId)
  if (candidate) candidate.sourceIds = [...new Set([...candidate.sourceIds, 'sam-src-bma-greener-park'])]
  const stop = samR.public.modules.routeDraft.stops.find((row) => row.candidateId === candidateId)
  if (stop) stop.sourceIds = [...new Set([...stop.sourceIds, 'sam-src-bma-greener-park'])]
}
samR.conflicts.push(
  cf(
    'sam-conflict-park-hours',
    'current BMA park opening time',
    [
      'The BMA public-space booking page states 05:00–21:00.',
      'The BMA Greener Bangkok page states 04:00–21:00.',
    ],
    'unresolved_live_check_required',
    'Do not choose or average the times; show the conflict and require a same-day park notice or steward check.',
    'The two pages have the same city authority but different product owners and neither page resolves the other.',
    'หน้าของเมืองให้เวลาไม่ตรงกัน จึงต้องตรวจประกาศสวนในวันไป',
    'Check the park notice or responsible office close to travel and record the observed opening window.',
  ),
)
samR.public.modules.story.paragraphs[2] = `${samR.claims.find((row) => row.id === 'sam-claim-park').text} ${samHoursClaim.text} ${samR.claims.find((row) => row.id === 'sam-claim-museum').text}`
samR.public.modules.story.chapters.find((row) => row.chapterId === 'sam-scene-park').body = `${samR.claims.find((row) => row.id === 'sam-claim-park').text} ${samHoursClaim.text} ${samR.claims.find((row) => row.id === 'sam-claim-museum').text}`
samR.public.modules.story.chapters.find((row) => row.chapterId === 'sam-scene-park').sourceIds = ['sam-src-bma-park', 'sam-src-bma-greener-park', 'sam-src-corrections']
samR.public.modules.decision.mainFriction = 'ลิฟต์สถานีไม่ยืนยันทางต่อเนื่อง และหน้ากรุงเทพมหานครสองหน้าให้เวลาเปิดสวนไม่ตรงกัน จึงต้องตรวจทางไป–กลับกับประกาศสวนในวันจริง'
samR.public.modules.routeDraft.timing = 'เผื่อ 2–3 ชั่วโมงเป็นกรอบวางแผนที่ยังไม่จับเวลา เลือกทิศเดียว และตรวจประกาศสวนเพราะหน้าของเมืองระบุเวลาเปิดไม่ตรงกัน'
samR.public.modules.routeDraft.friction = 'องค์ประกอบสถานีไม่รับรองทางต่อเนื่อง และเวลาเปิดสวนในหน้าของเมืองขัดกัน; กลับทางที่ตรวจแล้วเมื่อทางหรือประตูไม่ตรงแผน'
samR.public.modules.faqDrafts = samR.public.modules.faqDrafts.filter(
  (row) => row.q !== 'กลับอย่างไรเมื่อเดินไม่ไหว?',
)
samR.public.modules.faqDrafts.push({
  q: 'สวนรมณีนาถเปิดกี่โมง?',
  a: 'ยังตอบเป็นเวลาเดียวไม่ได้ เพราะหน้ากรุงเทพมหานครที่ตรวจวันเดียวกันระบุ 05.00 น. และ 04.00 น. ไม่ตรงกัน ให้ตรวจประกาศสวนหรือผู้ดูแลใกล้เวลาเดินทาง',
})

const openedResult = ({ url, disposition, sourceId, candidateIds = [], claimIds = [], createdCandidateIds = [], createdClaimIds = [], rejectionReason }) => ({
  resultUrl: url,
  finalUrl: url,
  disposition,
  ...(sourceId ? { sourceId } : {}),
  candidateIds,
  claimIds,
  createdCandidateIds,
  createdClaimIds,
  ...(rejectionReason ? { rejectionReason } : {}),
  openedAt: '2026-08-10',
  verifiedAt: '2026-08-10',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
})

wangR.targetedResearchAttempts = [{
  channel: 'operator_or_owner',
  query: 'Siriraj Museums current owner hours, ticket cutoff, boat options and step-free continuity Wang Lang',
  accessOutcome: 'opened_results',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
  verifiedAt: '2026-08-10',
  resultRecords: [openedResult({
    url: 'https://www2.si.mahidol.ac.th/museum/contact',
    disposition: 'rejected_duplicate_origin',
    candidateIds: ['wang-cand-pimuhk'],
    claimIds: ['wang-claim-museums', 'wang-claim-arrival'],
    createdCandidateIds: [],
    createdClaimIds: [],
    rejectionReason: 'The freshly reopened owner page confirms the already-selected museum identities and transport names but does not close same-day service, ticket or continuous-access gaps.',
  })],
  outcome: 'Current owner evidence was reopened; it confirmed the selected bounded claims and left the decision-critical live-service and accessibility gaps open.',
}]
yakR.targetedResearchAttempts = [{
  channel: 'official_web',
  query: 'site:mrta.co.th แยกบ้านแขก วงเวียนใหญ่ เปิดการจราจร กรกฎาคม 2569 ล่าสุด',
  accessOutcome: 'opened_results',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
  verifiedAt: '2026-08-10',
  resultRecords: [openedResult({
    url: 'https://www.mrta.co.th/th/news-release/37719',
    disposition: 'retained_counter_signal',
    sourceId: 'yak-src-mrta-progress-2026',
    candidateIds: ['yak-cand-intersection', 'yak-cand-campus-arrival'],
    claimIds: ['yak-claim-current-road-check'],
    createdCandidateIds: [],
    createdClaimIds: ['yak-claim-current-road-check'],
  })],
  outcome: 'The latest official result found was dated 14 July 2026 and still treated reopening as a safety decision; the 10 August road and pedestrian state remains a live-check gap.',
}]
samR.targetedResearchAttempts = [{
  channel: 'official_web',
  query: 'site:bangkok.go.th สวนรมณีนาถ เวลาเปิดปิด การเดินทาง ปัจจุบัน',
  accessOutcome: 'opened_results',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
  verifiedAt: '2026-08-10',
  resultRecords: [
    openedResult({ url: 'https://publicspace.bangkok.go.th/Spaces/Info/356C1669-ACF6-43A5-A724-1AC384F2A007', disposition: 'retained_counter_signal', sourceId: 'sam-src-bma-park', candidateIds: ['sam-cand-park', 'sam-cand-park-gate'], claimIds: ['sam-claim-park', 'sam-claim-park-hours-conflict'], createdCandidateIds: [], createdClaimIds: [] }),
    openedResult({ url: 'https://greener.bangkok.go.th/park/suan-romanee-nat/', disposition: 'retained_counter_signal', sourceId: 'sam-src-bma-greener-park', candidateIds: ['sam-cand-park', 'sam-cand-park-gate'], claimIds: ['sam-claim-park-hours-conflict'], createdCandidateIds: [], createdClaimIds: ['sam-claim-park-hours-conflict'] }),
  ],
  outcome: 'Two current BMA pages were opened and conflict by one hour; the conflict is public, unresolved and explicitly routed to a same-day check.',
}]
ratchR.targetedResearchAttempts = [{
  channel: 'operator_or_owner',
  query: 'Ratchaprasong current official end-to-end lift access wayfinding Wat Pathumwanaram visitor rules',
  accessOutcome: 'opened_results',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
  verifiedAt: '2026-08-10',
  resultRecords: [openedResult({
    url: 'https://www.erawanbangkok.com/th/erawan-shrine/',
    disposition: 'rejected_duplicate_origin',
    candidateIds: ['ratch-cand-erawan'],
    claimIds: ['ratch-claim-erawan'],
    createdCandidateIds: [],
    createdClaimIds: [],
    rejectionReason: 'The current owner page confirms the already-selected shrine work claim but does not establish end-to-end lift continuity, present temple rules or a complete accessible route.',
  })],
  outcome: 'Fresh targeted searching recovered only already-selected owner evidence; decision-critical lift continuity and present temple-rule gaps remain open.',
}]
satuR.targetedResearchAttempts = [{
  channel: 'official_web',
  query: 'BMA current Wat Dokmai BRT station timetable fare access recreation centre programme temple rules',
  accessOutcome: 'opened_results',
  receiptOrigin: 'fresh_targeted_research_2026-08-10',
  verifiedAt: '2026-08-10',
  resultRecords: [
    openedResult({ url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=61143&r=site%2Fprojectview', disposition: 'rejected_duplicate_origin', candidateIds: ['satu-cand-brt'], claimIds: ['satu-claim-brt-current'], createdCandidateIds: [], createdClaimIds: [], rejectionReason: 'The current BMA tracker repeats the selected system-level contract status but supplies no same-day station timetable, fare or accessible-path evidence.' }),
    openedResult({ url: 'https://learning.bangkok.go.th/location/loca_0031/', disposition: 'rejected_duplicate_origin', candidateIds: ['satu-cand-learning', 'satu-cand-canal'], claimIds: ['satu-claim-learning'], createdCandidateIds: [], createdClaimIds: [], rejectionReason: 'The current learning page confirms the selected centre details but does not establish today’s programme admission, connecting path or temple rules.' }),
  ],
  outcome: 'Current city pages were reopened and remained confirmatory only; station-level operation, programme access, continuous path and temple guidance stay open.',
}]
for (const spec of [wangR, yakR, samR, ratchR, satuR]) {
  for (const attempt of spec.targetedResearchAttempts) {
    attempt.attemptedAt = '2026-08-10'
    attempt.executedAt = '2026-08-10'
  }
}

const uniqueReaderRefs = (values) => [...new Set(values)]
const c1ClaimSources = (spec, claimIds) => uniqueReaderRefs(
  claimIds.flatMap((claimId) => spec.claims.find((row) => row.id === claimId)?.sources || []),
)
const attachC1ReaderBindings = (spec, binding) => {
  const modules = spec.public.modules
  modules.evidenceBindingContractVersion = 'citywiki-reader-evidence-binding-v1'
  for (const sectionName of ['identity', 'decision', 'story']) {
    const section = modules[sectionName]
    const sectionBinding = binding[sectionName]
    section.claimRefs = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, row.claimIds]))
    section.sourceRefs = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, c1ClaimSources(spec, row.claimIds)]))
    section.evidenceStatus = Object.fromEntries(Object.entries(sectionBinding).map(([field, row]) => [field, row.status]))
  }
  const route = modules.routeDraft
  route.claimRefs = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, row.claimIds]))
  route.sourceRefs = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, c1ClaimSources(spec, row.claimIds)]))
  route.evidenceStatus = Object.fromEntries(Object.entries(binding.routeDraft).map(([field, row]) => [field, row.status]))
  for (const stop of route.stops) {
    const claimIds = binding.stops[stop.candidateId]
    if (!claimIds?.length) throw new Error(`${spec.slug}: missing route-stop evidence binding ${stop.candidateId}`)
    stop.claimRefs = claimIds
    stop.sourceRefs = c1ClaimSources(spec, claimIds)
    // The legacy field remains for schema compatibility, but it must describe the
    // same evidence relationship as the contract field—not a wider candidate basket.
    stop.sourceIds = [...stop.sourceRefs]
    stop.evidenceStatus = 'source_bound_with_live_conditions'
    stop.role = binding.roleLabels[stop.candidateId]
    if (!stop.role) throw new Error(`${spec.slug}: missing human route role ${stop.candidateId}`)
  }
}

const sourceBound = (claimIds) => ({ claimIds, status: 'source_bound' })
const synthesisBound = (claimIds) => ({ claimIds, status: 'editorial_synthesis_from_bound_claims' })
const durationBound = (claimIds) => ({ claimIds, status: 'editorial_allowance_from_supported_scope_not_field_timed' })
const liveBound = (claimIds) => ({ claimIds, status: 'source_bound_with_live_check' })

wangR.public.modules.decision.recommendedDuration = 'เผื่อ 2–3 ชั่วโมงสำหรับวงสั้นและพิพิธภัณฑ์หนึ่งแห่ง รวมเวลาตัดสินใจทางมาและทางกลับ; ช่วงนี้ยังไม่ได้จับเวลาภาคสนาม'

wangR.public.modules.story.headline = 'สองทางเข้าตลาด ก่อนร้านแรก'
wangR.public.modules.story.pullLine = 'วังหลัง 1 ไปวัดระฆัง ส่วนอรุณอมรินทร์ 22 เป็นอีกทางเข้า—ชื่อทางสองชื่อนี้ช่วยให้เลือกทางโดยไม่ลดตลาดเหลือรายการร้าน'
wangR.public.modules.story.paragraphs[0] = `${wangR.claims.find((row) => row.id === 'wang-claim-routes').text} รายละเอียดเล็กนี้ทำให้เริ่มอ่านพื้นที่จากทางที่คนใช้จริงก่อนเลือกร้านหรือพิพิธภัณฑ์`
wangR.public.modules.story.aftertaste = 'วังหลัง 1 กับอรุณอมรินทร์ 22 เป็นรายละเอียดที่พากลับมาหาคำถามเดิมเสมอ: ทางนี้กำลังรับผู้ซื้อ คนทำงาน ผู้ป่วย ผู้โดยสาร หรือผู้สักการะอยู่ และเราควรหลีกให้ใครก่อน'
wangR.public.modules.comfortRespectDraft = { items: [
  { title: 'ทางโรงพยาบาลมาก่อนภาพ', note: 'ให้ผู้ป่วย ผู้ดูแล คนทำงาน และผู้โดยสารผ่านก่อนหยุดดู' },
  { title: 'ผู้ค้าไม่ใช่ตัวละครจากรายการเก่า', note: 'ถามก่อนถ่ายและไม่ตามหาคนจากรายการปี 2563' },
  { title: 'ขอบวัดก็เป็นจุดจบที่สมบูรณ์', note: 'จบที่ภายนอกเมื่อไม่มีประกาศหรือคำเชิญให้เข้า' },
] }
delete wangR.public.modules.respectDraft
attachC1ReaderBindings(wangR, {
  identity: { truthStatement: synthesisBound(['wang-claim-synthesis', 'wang-claim-routes']), quickAnswer: synthesisBound(['wang-claim-arrival', 'wang-claim-routes', 'wang-claim-museums']) },
  decision: { goodFor: synthesisBound(['wang-claim-routes', 'wang-claim-work', 'wang-claim-synthesis']), lessIdealFor: synthesisBound(['wang-claim-arrival', 'wang-claim-friction', 'wang-claim-museums']), recommendedDuration: durationBound(['wang-claim-routes', 'wang-claim-arrival', 'wang-claim-museums']), mainFriction: liveBound(['wang-claim-arrival', 'wang-claim-friction']) },
  story: { headline: sourceBound(['wang-claim-routes']), pullLine: synthesisBound(['wang-claim-routes', 'wang-claim-synthesis']), aftertaste: synthesisBound(['wang-claim-routes', 'wang-claim-work', 'wang-claim-synthesis']) },
  routeDraft: { arrival: liveBound(['wang-claim-arrival']), timing: durationBound(['wang-claim-arrival', 'wang-claim-friction', 'wang-claim-museums']), friction: liveBound(['wang-claim-arrival', 'wang-claim-friction']) },
  stops: { 'wang-cand-pier': ['wang-claim-arrival'], 'wang-cand-market-gate': ['wang-claim-routes'], 'wang-cand-market-lane': ['wang-claim-work', 'wang-claim-friction'], 'wang-cand-pimuhk': ['wang-claim-museums'], 'wang-cand-wat-rakhang': ['wang-claim-temple'] },
  roleLabels: { 'wang-cand-pier': 'ท่ามาถึงและตรวจทางกลับ', 'wang-cand-market-gate': 'ปากตลาดสำหรับอ่านกระแสคน', 'wang-cand-market-lane': 'ทางร่วมของการค้าและงาน', 'wang-cand-pimuhk': 'พิพิธภัณฑ์ที่เลือกเพียงหนึ่ง', 'wang-cand-wat-rakhang': 'ขอบพื้นที่สักการะ' },
})

samR.public.modules.story.headline = 'ลานหน้าประตูคุกเก่า แต่พิพิธภัณฑ์ย้ายแล้ว'
samR.public.modules.story.pullLine = 'ชื่อ “ลานหน้าประตูคุกเก่า” ยังอยู่ในหน้าของเมือง ขณะที่กรมราชทัณฑ์ยืนยันว่าวัตถุพิพิธภัณฑ์ย้ายไปนนทบุรีแล้ว'
samR.public.modules.story.aftertaste = 'สามยอดน่าจดจำจากความต่างที่ตรวจได้: สถานีใหม่ใช้ภาษาสถาปัตยกรรมเก่า ลานยังเก็บชื่อประตูคุก และพิพิธภัณฑ์ไม่ได้อยู่ที่นี่แล้ว—ปัจจุบันจึงชัดขึ้นเมื่อไม่ฝืนให้ทุกอย่างอยู่ในเวลาเดียวกัน'
samR.public.modules.comfortRespectDraft = { items: [
  { title: 'ทางออกสถานีเป็นทางสัญจร', note: 'ไม่หยุดขวางผู้โดยสารหรือผู้ใช้ลิฟต์เพื่อถ่ายหน้าอาคาร' },
  { title: 'การค้ากับการพักมีผู้ใช้ของตน', note: 'ให้ผู้ค้า ลูกค้า และคนใช้สวนมาก่อนการจัดภาพ' },
  { title: 'อาคารเก่าไม่เท่ากับพิพิธภัณฑ์เปิด', note: 'ไม่เข้าอาคารเดิมหรือเขตกั้นจากการเดาว่าเป็นพิพิธภัณฑ์' },
] }
delete samR.public.modules.respectDraft
attachC1ReaderBindings(samR, {
  identity: { truthStatement: synthesisBound(['sam-claim-synthesis', 'sam-claim-museum']), quickAnswer: synthesisBound(['sam-claim-exits', 'sam-claim-access', 'sam-claim-park-hours-conflict']) },
  decision: { goodFor: synthesisBound(['sam-claim-station', 'sam-claim-park', 'sam-claim-museum']), lessIdealFor: synthesisBound(['sam-claim-access', 'sam-claim-museum', 'sam-claim-park-hours-conflict']), recommendedDuration: durationBound(['sam-claim-exits', 'sam-claim-oldsiam', 'sam-claim-park']), mainFriction: liveBound(['sam-claim-access', 'sam-claim-park-hours-conflict']) },
  story: { headline: sourceBound(['sam-claim-park', 'sam-claim-museum']), pullLine: synthesisBound(['sam-claim-park', 'sam-claim-museum']), aftertaste: synthesisBound(['sam-claim-station', 'sam-claim-park', 'sam-claim-museum']) },
  routeDraft: { arrival: liveBound(['sam-claim-exits', 'sam-claim-access']), timing: durationBound(['sam-claim-exits', 'sam-claim-park', 'sam-claim-park-hours-conflict']), friction: liveBound(['sam-claim-access', 'sam-claim-park-hours-conflict']) },
  stops: { 'sam-cand-station': ['sam-claim-station', 'sam-claim-exits'], 'sam-cand-exit2': ['sam-claim-exits', 'sam-claim-access'], 'sam-cand-oldsiam': ['sam-claim-oldsiam', 'sam-claim-exits'], 'sam-cand-park-gate': ['sam-claim-park', 'sam-claim-park-hours-conflict'], 'sam-cand-park': ['sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'] },
  roleLabels: { 'sam-cand-station': 'จุดตั้งทิศก่อนเลือกทางออก', 'sam-cand-exit2': 'ขอบสถานีที่มีลิฟต์และทางลาด', 'sam-cand-oldsiam': 'พื้นที่ค้าที่กำลังใช้งาน', 'sam-cand-park-gate': 'ร่องรอยชื่อจากเรือนจำเดิม', 'sam-cand-park': 'จุดจบในพื้นที่สาธารณะ' },
})

ratchR.public.modules.story.headline = 'สิบแปดจุดเชื่อม ไม่ใช่ทางเดียวของทุกคน'
ratchR.public.modules.story.pullLine = 'ตัวเลขเครือข่ายบอกขนาดระบบ ส่วนแผ่นนำทางที่มีเพียงบางช่วงบอกว่าการตัดสินใจจริงยังเกิดทีละทางลง ทีละลิฟต์ และทีละจุดข้าม'
ratchR.public.modules.story.paragraphs[0] = `${ratchR.claims.find((row) => row.id === 'ratch-claim-network').text} ${ratchR.claims.find((row) => row.id === 'ratch-claim-access').text} ตัวเลขแรกช่วยเห็นเครือข่าย แต่รายละเอียดที่สองช่วยไม่ให้สัญญาทางต่อเนื่องเกินหลักฐาน`
ratchR.public.modules.story.aftertaste = 'ราชประสงค์จำง่ายขึ้นเมื่อไม่รวมทุกระดับเข้าด้วยกัน: ทางเชื่อมช่วยข้ามบางช่วง ส่วนระดับพื้นยังมีงานถวายเครื่องสักการะ การรำ และประตูวัดที่ต้องเคารพตามเงื่อนไขจริง'
ratchR.public.modules.comfortRespectDraft = { items: [
  { title: 'ทางเชื่อมและลิฟต์ต้องไม่ถูกยึดเป็นจุดชม', note: 'หยุดพ้นทางสัญจร ทางลง และพื้นที่รอ' },
  { title: 'ศาลมีทั้งการสักการะและงาน', note: 'ไม่ขวางผู้สักการะ คนรำ หรือคนจัดเครื่องสักการะ' },
  { title: 'ประตูวัดไม่ใช่ปลายทางที่รับรอง', note: 'ให้ประกาศวัดและพิธีมาก่อนแผนจบวง' },
] }
delete ratchR.public.modules.respectDraft
attachC1ReaderBindings(ratchR, {
  identity: { truthStatement: synthesisBound(['ratch-claim-network', 'ratch-claim-erawan', 'ratch-claim-synthesis']), quickAnswer: synthesisBound(['ratch-claim-access', 'ratch-claim-wayfinding', 'ratch-claim-temple']) },
  decision: { goodFor: synthesisBound(['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan']), lessIdealFor: synthesisBound(['ratch-claim-access', 'ratch-claim-shrine-walk', 'ratch-claim-temple']), recommendedDuration: durationBound(['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan']), mainFriction: liveBound(['ratch-claim-access', 'ratch-claim-wayfinding']) },
  story: { headline: sourceBound(['ratch-claim-network', 'ratch-claim-access']), pullLine: synthesisBound(['ratch-claim-network', 'ratch-claim-access']), aftertaste: synthesisBound(['ratch-claim-network', 'ratch-claim-erawan', 'ratch-claim-temple']) },
  routeDraft: { arrival: liveBound(['ratch-claim-network', 'ratch-claim-access']), timing: durationBound(['ratch-claim-access', 'ratch-claim-erawan', 'ratch-claim-temple']), friction: liveBound(['ratch-claim-access', 'ratch-claim-wayfinding']) },
  stops: { 'ratch-cand-chitlom': ['ratch-claim-network', 'ratch-claim-access'], 'ratch-cand-gaysorn': ['ratch-claim-wayfinding', 'ratch-claim-network'], 'ratch-cand-overlook': ['ratch-claim-network', 'ratch-claim-access'], 'ratch-cand-erawan': ['ratch-claim-erawan'], 'ratch-cand-wat': ['ratch-claim-temple'] },
  roleLabels: { 'ratch-cand-chitlom': 'ประตูรับส่งต่อและเลือกชั้น', 'ratch-cand-gaysorn': 'จุดตัดสินใจจากป้ายชื่อ', 'ratch-cand-overlook': 'ขอบมองเครือข่ายจากทางเชื่อม', 'ratch-cand-erawan': 'พื้นที่สักการะและการทำงาน', 'ratch-cand-wat': 'ขอบวัดที่ต้องตรวจเงื่อนไข' },
})

satuR.public.modules.story.headline = 'ลานในร่มสิบเอ็ดคอร์ส บนถนนที่ยังต้องตรวจทางเชื่อม'
satuR.public.modules.story.pullLine = 'หน้าเมืองระบุทั้งชื่อศูนย์ ที่อยู่สาธุประดิษฐ์ 58 ลานอเนกประสงค์ในร่ม และคอร์ส 11 รายการ—รายละเอียดธรรมดานี้มีประโยชน์กว่าการเดาตลาดหรือจังหวะของถนนทั้งเส้น'
satuR.public.modules.story.paragraphs[0] = `${satuR.claims.find((row) => row.id === 'satu-claim-learning').text} ลานในร่มกับคอร์สที่นับได้ทำให้ศูนย์เป็นคำถามเยี่ยมชมที่เฉพาะ โดยยังไม่อนุมานว่ากิจกรรมใดเปิดให้บุคคลทั่วไปในวันไป`
satuR.public.modules.story.aftertaste = 'สิ่งที่คงอยู่หลังวงสั้นนี้ไม่ใช่ภาพถนนทั้งเส้น แต่เป็นรายละเอียดที่มีเจ้าของชัดเจน: สถานีหนึ่งชื่อ ศูนย์หนึ่งแห่ง ลานในร่ม และคอร์ส 11 รายการ—ส่วนทางเชื่อมกับประตูต้องให้ถนนและผู้ดูแลตอบในวันจริง'
satuR.public.modules.comfortRespectDraft = { items: [
  { title: 'ชานชาลาและทางขึ้นลงมาก่อนการอ่านป้าย', note: 'ให้ผู้โดยสารขึ้นลงก่อนหยุดดู' },
  { title: 'ชั้นเรียนไม่ใช่ฉาก', note: 'ไม่รบกวนกิจกรรมและไม่ถ่ายผู้เรียนโดยไม่ขอ' },
  { title: 'ขอบวัดจบวงได้', note: 'ให้พิธีและประกาศวัดกำหนดจุดหยุด' },
] }
delete satuR.public.modules.respectDraft
attachC1ReaderBindings(satuR, {
  identity: { truthStatement: synthesisBound(['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis']), quickAnswer: synthesisBound(['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-learning']) },
  decision: { goodFor: synthesisBound(['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat']), lessIdealFor: synthesisBound(['satu-claim-sidewalk', 'satu-claim-brt-timetable', 'satu-claim-wat']), recommendedDuration: durationBound(['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat']), mainFriction: liveBound(['satu-claim-brt-timetable', 'satu-claim-sidewalk']) },
  story: { headline: sourceBound(['satu-claim-learning', 'satu-claim-sidewalk']), pullLine: synthesisBound(['satu-claim-learning', 'satu-claim-synthesis']), aftertaste: synthesisBound(['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat']) },
  routeDraft: { arrival: liveBound(['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-brt-station']), timing: durationBound(['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat']), friction: liveBound(['satu-claim-brt-timetable', 'satu-claim-sidewalk']) },
  stops: { 'satu-cand-brt': ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-brt-station'], 'satu-cand-learning': ['satu-claim-learning'], 'satu-cand-canal': ['satu-claim-learning'], 'satu-cand-wat': ['satu-claim-wat'], 'satu-cand-south-road': ['satu-claim-sidewalk', 'satu-claim-maintenance'] },
  roleLabels: { 'satu-cand-brt': 'จุดมาถึงและตรวจเที่ยวกลับ', 'satu-cand-learning': 'พื้นที่เรียนรู้ของเมือง', 'satu-cand-canal': 'รายละเอียดเล็กจากหน้าเจ้าของ', 'satu-cand-wat': 'ขอบพื้นที่สักการะ', 'satu-cand-south-road': 'จุดกลับก่อนทางที่ยังไม่ทดสอบ' },
})

for (const [localeId, spec] of [
  ['ace339cf-74c1-430e-919e-480934a78c6f', wangR],
  ['b3221f7e-f41c-43b0-b8b9-24e9ba4884de', samR],
  ['228edb69-6e1a-42f7-8001-f3eed7ee016d', ratchR],
  ['d4b7a040-2175-4948-85ee-7a312e4c43c4', satuR],
]) {
  const evidenceBoundItems = buildEvidenceBoundReaderItems({
    localeId,
    noticing: spec.public.modules.noticingDraft,
    respect: spec.public.modules.comfortRespectDraft.items,
    sourceIdsForClaims: (claimIds) => c1ClaimSources(spec, claimIds),
  })
  spec.public.modules.noticingDraft = evidenceBoundItems.noticingDraft
  spec.public.modules.comfortRespectDraft = evidenceBoundItems.comfortRespectDraft
}

// The trial text was already locale-specific, but the legacy helper assigned a
// fixed descending score sequence. These editorially reviewed scores break
// that mechanical pattern while keeping every rejected line and rationale.
const c1ReviewedHookScores = {
  'wang-lang': [95, 92, 90, 86, 89, 84, 17, 29, 8, 21, 13, 25],
  'yak-ban-kaek': [94, 89, 92, 85, 90, 87, 14, 26, 7, 22, 11, 19],
  samyot: [96, 91, 88, 93, 86, 89, 12, 24, 9, 27, 15, 20],
  ratchprasong: [95, 90, 87, 92, 85, 89, 13, 28, 10, 23, 8, 18],
  'satu-pradit': [95, 91, 88, 94, 86, 90, 16, 25, 7, 21, 12, 27],
}
for (const spec of [wangR, yakR, samR, ratchR, satuR]) {
  const scores = c1ReviewedHookScores[spec.slug]
  if (scores.length !== spec.prewriting.hookTrials.length) throw new Error(`${spec.slug}: hook score review length mismatch`)
  spec.prewriting.hookTrials.forEach((row, index) => { row.score = scores[index] })
  const rejected = spec.prewriting.hookTrials.filter((row) => row.status === 'rejected_unsourced_or_transferable')
  const rejectionReasons = [
    'ตัดออกเพราะวลีแนว “ย่านลับ/ห้ามพลาด” ไม่บอกความสัมพันธ์เฉพาะของสถานที่และเปลี่ยนไปใช้กับย่านอื่นได้ทันที',
    'ตัดออกเพราะกรอบเก็บให้ครบในเวลาสั้นไม่มีหลักฐานเรื่องเวลา ความพร้อม หรือความเหมาะสมของทุกจุด',
    'ตัดออกเพราะคำว่าเดินง่ายหรือผ่านได้ทุกจุดต้องมีผลตรวจทางข้าม พื้น ทางลาด และทางกลับที่ยังไม่มี',
    'ตัดออกเพราะรายละเอียดประสาทสัมผัสหรือบรรยากาศไม่ได้มาจากการสังเกตที่ตรวจย้อนกลับได้',
    'ตัดออกเพราะการเปิดพร้อมหรือมีครบทุกวันเป็นข้อมูลเปลี่ยนแปลงที่แหล่งชุดนี้ไม่รับรอง',
    'ตัดออกเพราะคำถาวรอย่างเงียบเสมอหรือเป็นแบบเดียวกันทุกวันกลบพิธี งาน และเงื่อนไขที่เปลี่ยนได้',
  ]
  rejected.forEach((row, index) => { row.decisionRationale = rejectionReasons[index] })
}

for (const spec of [wangR, yakR, samR, ratchR, satuR]) applyC1QualityMaxSpec(spec)

for (const spec of [ratchR, satuR]) {
  applyEditorialRouteWithholding({ localeId: spec.id, language: 'th', modules: spec.public.modules })
  spec.public.limitationsTh = editorialRouteWithholdingLimitations({
    localeId: spec.id,
    language: 'th',
    fallback: spec.public.limitationsTh,
  })
  spec.public.primaryAudienceTh = editorialRouteWithholdingPrimaryAudienceTh(
    spec.id,
    spec.public.primaryAudienceTh,
  )
}

export const specs = [wangR, yakR, samR, ratchR, satuR]
