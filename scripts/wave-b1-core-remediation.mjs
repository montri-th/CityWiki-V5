// Reader-first remediation for the four original Wave B1 dossiers.
// Geometry-ring POIs remain discovery leads only. No route, duration, CTA,
// media or publication permission is created by this module.

const ids = Object.freeze({
  kadi: 'e2ec0203-c151-4807-9b76-8d14118b4ccd',
  kta: 'b17d05e7-dc90-4d19-8764-66d667308ae4',
  bma2: 'a61a6aad-4356-429b-b88f-f3df5b498a6f',
  talat: '5ddd1186-4a1f-4fa9-bbc3-3dbcbfcb87d7',
})

export const waveB1CoreLocaleIds = Object.freeze(Object.values(ids))
const localeIdSet = new Set(waveB1CoreLocaleIds)
const unique = (values) => [...new Set((values || []).filter(Boolean))]

const mediaSelectionReviews = Object.freeze({
  [ids.kadi]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_full_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'final_crop_and_architectural_context',
      'worship_context_and_permission',
      'story_fit_community_route_and_dignity_not_monument_only',
    ],
    note: 'The exact Santa Cruz Church prior file page and 4000×6000 original passed creator, CC BY-SA 4.0, named-anchor and low-privacy checks. It remains withheld because the final crop and worship context are unresolved and a church exterior alone would reduce the selected community, route and dignity story to a monument.',
  },
  [ids.kta]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'exact_source_page_not_retained_in_current_rebuild',
      'exact_original_not_reopened_in_current_rebuild',
      'currentness_and_former_name_2021',
      'crop_privacy_and_story_fit_system_decision_not_revalidated',
    ],
    note: 'The baseline seed Bang_Sue_Grand_Station_Feb_2021.jpg has no matching current ledger or pilot-cache row, so its exact page, original, crop and privacy checks are absent and its former-name 2021 framing is not current evidence. The separately reopened 2024 concourse and MRT-interface files are different candidates and still do not carry the selected system-choice and wayfinding story; no hero is selected.',
  },
})

const claimEnglish = Object.freeze({
  [ids.kadi]: {
    'kadi-claim-faith-constellation': 'The anthropology-centre community record places Santa Cruz Church (วัดซางตาครู้ส), Wat Kalayanamit (วัดกัลยาณมิตร), Kian Un Keng Shrine (ศาลเจ้าเกียนอันเกง) and the Kudi Khao Muslim community (ชุมชนกุฎีขาว) within the same wider faith landscape.',
    'kadi-claim-name-hypotheses': 'The same community record preserves more than one explanation for the name Kudi Chin (กุฎีจีน), so its origin should not be reduced to one certain story.',
    'kadi-claim-museum-house': 'Baan Kudichin Museum (พิพิธภัณฑ์บ้านกุฎีจีน) tells a Thai–Portuguese story through a family house in the community.',
    'kadi-claim-museum-hours': 'The museum owner page lists Tuesday–Sunday opening and free admission; recheck that same page close to use.',
    'kadi-claim-tat-arrival': 'A 2026 Tourism Authority of Thailand article starts its published approach at Sanam Chai MRT Exit 5 and crosses the river by ferry from the Pak Khlong Talat side; ferry and threshold conditions still need a same-day check.',
    'kadi-claim-path-friction': 'A study of older residents in the area recorded narrow paths, rough surfaces and obstructions in parts of its study route.',
    'kadi-claim-rest-seating': 'The same study found too few resting seats for the older participants along the route it examined.',
    'kadi-claim-bridge-agency': 'Some older participants avoided a riverside bridge popular with visitors, a reminder that an outsider’s convenient line is not everyone’s preferred path.',
    'kadi-claim-participation': 'A thesis based on 15 interviews found that some projects did not match community needs and that participation often remained limited to receiving information or being heard; the finding stays bounded to that study.',
    'kadi-claim-wat-kalaya-1825': 'The Fine Arts Department dates the founding of Wat Kalayanamit (วัดกัลยาณมิตร) to 1825.',
    'kadi-claim-food-route-study': 'A Rajamangala University of Technology Phra Nakhon study used community food as material for a cultural learning route, not merely as a list of shops.',
    'kadi-claim-wat-prayoon-award': 'UNESCO records an Award of Excellence for Wat Prayurawongsawat (วัดประยุรวงศาวาส) in 2013 and links the conservation work to development in the Kudi Chin community.',
  },
  [ids.kta]: {
    'kta-claim-terminal-identity': 'The State Railway of Thailand uses Krung Thep Aphiwat Central Terminal (สถานีกลางกรุงเทพอภิวัฒน์) for the long-distance and suburban rail hub that passengers must distinguish from Hua Lamphong (หัวลำโพง).',
    'kta-claim-ticket-board': 'The railway advises passengers to read the displays, listen to staff announcements and check direction signs and carriage numbers before boarding; an article should not freeze a platform number.',
    'kta-claim-mrt-separate': 'Bang Sue MRT (สถานีบางซื่อ) is BL11 on a separate system from long-distance rail and the Red Line, even though the systems connect within the station complex.',
    'kta-claim-red-line-branches': 'The Red Line operator shows Krung Thep Aphiwat as the decision point between the Rangsit (รังสิต) and Taling Chan (ตลิ่งชัน) branches.',
    'kta-claim-multilevel': 'Operator information describes a multi-level building, so a useful meeting point needs the system, floor and a visible landmark—not only “at the station”.',
    'kta-claim-bem-exits': 'BEM’s BL11 page names exits and lift locations, but anyone dependent on step-free access should check equipment status on the day.',
    'kta-claim-bus-endpoint': 'A 2025 Royal Gazette notice names Krung Thep Aphiwat Central Terminal as an endpoint on regulated bus routes; it is not a live bus timetable.',
    'kta-claim-current-staff-layer': 'A 2026 operator report shows staff coordination and service development as continuing work rather than something a large building solves by itself.',
  },
  [ids.bma2]: {
    'bma2-claim-official-name-use': 'Official pages use Bangkok City Hall 2 (ศาลาว่าการกรุงเทพมหานคร 2) for the municipal complex on Mit Maitri Road (ถนนมิตรไมตรี), Din Daeng.',
    'bma2-claim-address-conflict': 'Bangkok units within City Hall 2 publish both 111 and 189 Mit Maitri Road, so “BMA 2” alone does not identify the office or visitor entrance.',
    'bma2-claim-relocation-1989': 'The Public Works Department history says that the department moved to Bangkok City Hall 2 in 1989.',
    'bma2-claim-current-venue': 'A Thai Government record dated July 2026 still names Bangkok City Hall 2 as the venue for a Bangkok Metropolitan Council meeting.',
    'bma2-claim-qualifier-unresolved': 'For a reader, the shorthand “BMA 2” remains too broad to choose one office or entrance: the opened pages use the formal complex name while publishing different functions and addresses.',
  },
  [ids.talat]: {
    'tpn-claim-broad-name': 'The institutional and municipal pages opened for this edition use Talat Phlu (ตลาดพลู) for a wider community or district context; “Talat Phlu North” remains a CityWiki reference label rather than a separately defined public place in those pages.',
    'tpn-claim-sac-point': 'The anthropology-centre database supplies one reference point for the Talat Phlu community, but one point cannot divide north from south or stand in for a community boundary.',
    'tpn-claim-bma-fieldwork': 'In 2026 Bangkok’s planning department conducted participatory neighbourhood-mapping fieldwork in Talat Phlu, showing why spatial meaning still needs on-site work and local voices.',
    'tpn-claim-transport-entities': 'Talat Phlu railway station (สถานีรถไฟตลาดพลู) and BTS Talat Phlu (BTS ตลาดพลู) are separately named transport entities; neither station name automatically defines the historic market or a northern sector.',
    'tpn-claim-food-broad': 'A 2025 study treats Talat Phlu food as material for multicultural storytelling but does not allocate its findings to “Talat Phlu North”.',
    'tpn-claim-tat-access-limit': 'A 2025 Tourism Authority of Thailand article presents the railway station and BTS as distinct approaches to wider Talat Phlu but does not establish a side-street route or current business operation within the northern reference area.',
  },
})

const sourceNotes = Object.freeze({
  [ids.kadi]: {
    'kadi-src-sac-community': ['ชื่อชุมชน ภูมิทัศน์ศรัทธา และคำอธิบายชื่อหลายสายตามคลังชุมชนสถาบัน', 'Institutional community record for names, faith landscape and multiple name-origin accounts'],
    'kadi-src-museum-owner': ['เรื่องบ้านพิพิธภัณฑ์และข้อมูลผู้มาเยือนตามหน้าผู้ดูแล', 'Owner page for the museum house story and stated visitor information'],
    'kadi-src-tat-route-2026': ['ลำดับการมาถึงที่เผยแพร่ปี 2569 ซึ่งยังต้องตรวจเรือและทางขึ้นลงสด', 'A 2026 published approach whose ferry and thresholds still require a live check'],
    'kadi-src-chula-participation': ['ผลสัมภาษณ์ 15 คนเรื่องการมีส่วนร่วม จำกัดตามขนาดและช่วงเวลาของงานศึกษา', 'Fifteen-interview participation findings, bounded to the study sample and period'],
    'kadi-src-sarasatr-access': ['ข้อสังเกตเรื่องทาง พื้นผิว จุดพัก และการเลือกทางของผู้สูงอายุในกลุ่มศึกษา', 'Study-bounded observations on paths, surfaces, rest and route choice among older residents'],
    'kadi-src-fad-wat-kalaya': ['ประวัติการก่อตั้งวัดกัลยาณมิตรตามหน่วยงานมรดก', 'Heritage-authority history for the founding of Wat Kalayanamit'],
    'kadi-src-rmutp-food-route': ['งานวิจัยที่ใช้อาหารเป็นฐานของการเรียนรู้ ไม่ใช่ทะเบียนร้านปัจจุบัน', 'Research using food as learning-route material, not a current business register'],
    'kadi-src-unesco-wat-prayoon': ['รางวัลอนุรักษ์ปี 2556 และความเชื่อมโยงกับการพัฒนาชุมชนตาม UNESCO', 'UNESCO record of the 2013 conservation award and community-development link'],
  },
  [ids.kta]: {
    'kta-src-srt-faq': ['ตัวตนสถานีและวิธีอ่านข้อมูลขบวนจากหน้าการรถไฟฯ', 'Railway page for terminal identity and live boarding-information practice'],
    'kta-src-mrta-blue': ['สถานีบางซื่อในโครงข่ายสายสีน้ำเงินตามหน่วยงานเจ้าของโครงการ', 'MRTA record placing Bang Sue on the Blue Line'],
    'kta-src-bem-bl11': ['รหัส BL11 ทางออก และตำแหน่งลิฟต์ตามผู้ให้บริการ MRT', 'MRT operator page for BL11, named exits and lift locations'],
    'kta-src-srtet-station': ['โครงสร้างหลายระดับและการเชื่อมสายสีแดงตามผู้ให้บริการ', 'Operator description of the multi-level terminal and Red Line interface'],
    'kta-src-srtet-current': ['แนวรังสิตและตลิ่งชันตามหน้าเส้นทางผู้ให้บริการ', 'Operator route page for the Rangsit and Taling Chan branches'],
    'kta-src-srtet-townhall': ['ข่าวผู้ให้บริการปี 2569 เรื่องงานบริการและการประสานพนักงาน', 'A 2026 operator item on service work and staff coordination'],
    'kta-src-gazette-bus': ['ประกาศเส้นทางรถโดยสารปี 2568 ไม่ใช่ตารางเดินรถสด', 'A 2025 regulated bus-route notice, not a live timetable'],
  },
  [ids.bma2]: {
    'bma2-src-yota-contact': ['ชื่อศาลาว่าการ 2 และที่อยู่ 111 ตามหน้าติดต่อสำนักการโยธา', 'Formal complex name and 111 address on the Public Works contact page'],
    'bma2-src-yota-history': ['ประวัติการย้ายสำนักการโยธาใน พ.ศ. 2532', 'Public Works history of its 1989 move'],
    'bma2-src-health-contact': ['ที่อยู่ 189 ของอีกหน่วยงานหนึ่งภายในศาลาว่าการ 2', 'A 189 address published by another unit within City Hall 2'],
    'bma2-src-standard-2025': ['บันทึกข่าวการใช้สถานที่ประชุมปี 2568 จำกัดตามเหตุการณ์', 'Dated 2025 reporting on use of the meeting venue'],
    'bma2-src-thaigov-2026': ['บันทึกรัฐบาลเดือนกรกฎาคม 2569 ที่ใช้ชื่อสถานที่ทางการ', 'July 2026 government record using the formal venue name'],
    'bma2-src-apple-map': ['ชื่อสถานที่บนแพลตฟอร์มแผนที่ ใช้ประกอบการแยกชื่อเท่านั้น', 'Map-platform place name used only as an identity cross-check'],
  },
  [ids.talat]: {
    'tpn-src-sac': ['ข้อมูลชุมชนตลาดพลูในระดับกว้างและจุดอ้างอิงหนึ่งจุด', 'Broad Talat Phlu community record with one reference point'],
    'tpn-src-chula': ['งานวิชาการเรื่องโครงเมืองตลาดพลูในระดับย่านกว้าง', 'Academic work on wider Talat Phlu urban form'],
    'tpn-src-bma-education': ['การใช้ชื่อตลาดพลูในเนื้อหาหน่วยงานกรุงเทพมหานคร', 'Municipal use of the wider Talat Phlu name'],
    'tpn-src-bma-fieldwork': ['ข่าวลงพื้นที่ทำแผนที่ย่านแบบมีส่วนร่วมปี 2569', 'A 2026 municipal record of participatory neighbourhood mapping'],
    'tpn-src-srt': ['เครื่องมือตารางเดินรถของการรถไฟฯ ซึ่งไม่กำหนดขอบเขตย่าน', 'Railway timetable tool that does not define a neighbourhood boundary'],
    'tpn-src-tat-2025': ['บทความปี 2568 เรื่องตลาดพลูในความหมายกว้างและทางมาสองระบบ', 'A 2025 wider-area article describing two transport approaches'],
    'tpn-src-dru-food': ['งานวิจัยอาหารปี 2568 ในระดับตลาดพลูกว้าง', 'A 2025 food study at the wider Talat Phlu grain'],
    'tpn-src-bts-guide': ['สถานี BTS ตลาดพลูในฐานะหน่วยขนส่งที่ผู้ให้บริการตั้งชื่อ', 'BTS Talat Phlu as an operator-defined transport entity'],
  },
})

const sourceReaders = Object.freeze({
  [ids.kadi]: {
    th: {
      scopeNote: 'หน้านี้อ่านกะดีจีนผ่านบ้านที่เล่าเรื่อง ภูมิทัศน์ศรัทธา และสิทธิของคนในพื้นที่ที่จะเลือกทางของตนเอง เส้นบนแผนที่ช่วยคุมการค้นและการเล่า ไม่ใช่เขตปกครอง เขตที่ดิน หรือเสียงแทนทุกคนในชุมชน',
      truthStatement: 'สิ่งน่าจดจำของกะดีจีนไม่ใช่การนับศาสนสถานให้ครบ แต่คือการเห็นว่าบ้าน ความเชื่อ อาหาร และทางเดินอยู่ใกล้กันโดยยังมีเจ้าของจังหวะของตนเอง',
      quickAnswer: 'เหมาะกับคนที่อยากเริ่มจากบ้านเล่าเรื่องหนึ่งหลังและสังเกตพื้นที่ศรัทธาจากทางสาธารณะ ไม่เหมาะกับผู้ที่ต้องการเส้นทางไร้ขั้นครบวง เวลาเปิดคงที่ หรือสิทธิ์เข้าอาคารทุกแห่ง',
      goodFor: 'นักอ่านเมืองที่ยอมเดินน้อยจุด ให้พิธี บ้าน และผู้ใช้ทางมาก่อนภาพถ่าย และพร้อมเปลี่ยนแผนตามพื้นผิวจริง',
      lessIdealFor: 'ผู้ที่ต้องพึ่งเส้นทางไร้ขั้นต่อเนื่อง ต้องมีจุดพักแน่นอน หรือต้องการเก็บทุกศาสนสถานในครั้งเดียว',
      friction: 'งานศึกษาพบทางแคบ พื้นขรุขระ สิ่งกีดขวาง และจุดพักไม่พอในบางช่วง ส่วนเรือ เวลาเปิด และทางขึ้นลงยังต้องตรวจในวันมา',
      headline: 'ระยะใกล้ที่สอนให้รู้ว่าเมื่อใดควรถอย',
      pullLine: 'บ้านเปิดเรื่องได้ แต่ไม่ได้เปิดสิทธิ์ให้คนนอกใช้ทุกตรอก ทุกพิธี และทุกทางเป็นฉากของตนเอง',
      chapters: [
        { kicker: 'บ้านและชื่อ', title: 'เริ่มจากผู้เล่า ไม่ใช่คำกำเนิดเพียงคำเดียว', claimIds: ['kadi-claim-museum-house', 'kadi-claim-name-hypotheses', 'kadi-claim-faith-constellation'], respectNote: 'การเปิดพิพิธภัณฑ์ไม่ทำให้บ้านข้างเคียงหรือผู้ประกอบพิธีกลายเป็นพื้นที่สาธารณะ' },
        { kicker: 'ทางที่คนเลือกไม่เหมือนกัน', title: 'ระยะสั้นบนแผนที่อาจใช้แรงมากกว่าที่เห็น', claimIds: ['kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-bridge-agency'], respectNote: 'เมื่อทางแคบ ให้คนกลับบ้าน ผู้สูงอายุ และผู้สัญจรผ่านก่อน' },
        { kicker: 'การมาเยือนกับการมีส่วนร่วม', title: 'เส้นทางอาหารไม่ควรดังกลบเสียงคนในพื้นที่', claimIds: ['kadi-claim-participation', 'kadi-claim-food-route-study', 'kadi-claim-museum-hours'], respectNote: 'ซื้ออย่างสุภาพและขออนุญาตก่อนใช้คนทำงานหรืออาหารในมือของใครเป็นภาพ' },
        { kicker: 'หมุดที่มีวันที่และขอบเขต', title: 'ประวัติศาสตร์แต่ละชิ้นตอบคำถามคนละอย่าง', claimIds: ['kadi-claim-wat-kalaya-1825', 'kadi-claim-wat-prayoon-award', 'kadi-claim-tat-arrival'], respectNote: 'วันสร้าง รางวัล และบทความเส้นทางบอกที่มาและบริบท แต่ไม่ได้บอกว่าเข้าพิธีได้หรือสภาพทางเป็นอย่างไรในวันนี้' },
      ],
      honestNote: 'ข้อมูลช่วยเลือกจุดเริ่มและรู้ข้อจำกัด แต่ยังไม่มีการตรวจพื้นผิว จุดพัก เรือ ทางเข้า และทางกลับครบต่อเนื่อง จึงไม่เผยแพร่เส้นเดินหรือระยะเวลา',
      aftertaste: 'กะดีจีนน่าจำขึ้นเมื่อความใกล้ทำให้เราสังเกตความต่าง ไม่ใช่รีบทำให้ทุกความเชื่อเล่าเรื่องเดียวกัน',
      noticing: [
        ['ชื่อมีผู้เล่าหลายสาย', 'ที่มาของชื่อกุฎีจีนมีมากกว่าหนึ่งคำอธิบาย', ['kadi-claim-name-hypotheses']],
        ['บ้านเป็นวิธีเก็บความทรงจำ', 'พิพิธภัณฑ์ใช้บ้านครอบครัวเป็นจุดเล่าเรื่องไทย–โปรตุเกส', ['kadi-claim-museum-house']],
        ['พื้นผิวเปลี่ยนความหมายของระยะ', 'ทางบางช่วงในงานศึกษาแคบ ขรุขระ หรือมีสิ่งกีดขวาง', ['kadi-claim-path-friction']],
        ['ที่นั่งคือโครงสร้างการเข้าถึง', 'ผู้สูงอายุในกลุ่มศึกษาพบจุดพักไม่เพียงพอ', ['kadi-claim-rest-seating']],
        ['ทางนิยมไม่ใช่ทางของทุกคน', 'ผู้สูงอายุบางคนเลือกหลีกเลี่ยงสะพานที่ผู้มาเยือนใช้มาก', ['kadi-claim-bridge-agency']],
        ['อาหารช่วยเรียนรู้ได้', 'งานวิจัยใช้อาหารเป็นฐานออกแบบการเรียนรู้ ไม่ใช่เพียงรายชื่อร้าน', ['kadi-claim-food-route-study']],
      ],
      respect: [
        ['พิธีมาก่อนภาพ', 'หยุดถ่ายเมื่อมีพิธีหรือเมื่อกติกาของสถานที่ไม่ชัดเจน', ['kadi-claim-faith-constellation']],
        ['ให้สิทธิ์คนเลือกทาง', 'อย่าทำการหลีกเลี่ยงหรือข้อจำกัดการเคลื่อนไหวของใครเป็นภาพแปลกตา', ['kadi-claim-bridge-agency']],
        ['อย่าเหมารวมเสียงชุมชน', 'อ้างผลสัมภาษณ์ตามขนาดงานศึกษาและไม่ขยายเป็นความเห็นของทุกคน', ['kadi-claim-participation']],
      ],
      localSupport: [
        ['พิพิธภัณฑ์บ้านกุฎีจีน', 'ตรวจข้อมูลผู้มาเยือนจากหน้าผู้ดูแลและเคารพพื้นที่บ้านรอบข้าง', ['kadi-claim-museum-house', 'kadi-claim-museum-hours']],
        ['ผู้ดูแลศาสนสถาน', 'ถามกติกาในวันที่มาและยอมใช้เฉพาะภายนอกเมื่อไม่ชัดเจน', ['kadi-claim-faith-constellation']],
      ],
      localEconomyNote: 'เลือกซื้อจากสิ่งที่เปิดและมีอยู่จริงโดยไม่ให้ร้านหรือครอบครัวหนึ่งแทนทั้งชุมชน',
      faqs: [
        ['ชื่อกะดีจีนมีที่มาแบบเดียวหรือไม่?', 'บันทึกชุมชนเก็บคำอธิบายไว้มากกว่าหนึ่งสาย จึงควรรักษาความไม่แน่นอนนี้ไว้', ['kadi-claim-name-hypotheses']],
        ['พิพิธภัณฑ์เปิดวันไหน?', 'หน้าผู้ดูแลระบุอังคาร–อาทิตย์และไม่เก็บค่าเข้า แต่ควรเปิดตรวจหน้าเดิมอีกครั้งก่อนมา', ['kadi-claim-museum-hours']],
        ['เดินเป็นวงไร้ขั้นได้ไหม?', 'งานศึกษาพบอุปสรรคและจุดพักไม่พอในบางช่วง และยังไม่มีการตรวจต่อเนื่องทั้งวง', ['kadi-claim-path-friction', 'kadi-claim-rest-seating']],
        ['เริ่มจาก MRT สนามไชยได้หรือไม่?', 'บทความ ททท. ปี 2569 เสนอทางออก 5 และเรือข้ามฝั่ง แต่ต้องตรวจเรือและทางขึ้นลงในวันมา', ['kadi-claim-tat-arrival']],
        ['ทำไมไม่มีเส้นทางแนะนำ?', 'เพราะพื้นผิว ทางเข้า เรือ จุดพัก และทางกลับยังไม่ถูกตรวจร่วมกันตั้งแต่ต้นจนจบ', ['kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-tat-arrival']],
      ],
      limitations: ['ไม่มีเส้นทางหรือระยะเวลาเผยแพร่', 'เวลาเปิดและเรือต้องตรวจใกล้วันใช้', 'ผลเรื่องการเข้าถึงและการมีส่วนร่วมจำกัดตามกลุ่มและช่วงเวลาของงานศึกษา', 'ศาสนสถานและบ้านมีผู้ใช้จริงและไม่ใช่ฉากสาธารณะทั้งหมด'],
    },
    en: {
      scopeNote: 'This edition reads Kadi Chine (กะดีจีน) through a house that tells a story, a faith landscape and residents’ right to choose their own paths. The map line guides search and editorial scope; it is not an administrative, land or community-consensus boundary.',
      truthStatement: 'Kadi Chine is memorable not because a visitor can count many shrines, but because homes, faith, food and paths sit close together while keeping their own rhythms and stewards.',
      quickAnswer: 'Best for a reader starting with one house museum and noticing living faith from public paths; poor for anyone needing a continuous step-free route, fixed opening or entry to every building.',
      goodFor: 'Urban readers willing to see fewer places, give worshippers and residents priority and change plans when the surface says so.',
      lessIdealFor: 'Anyone dependent on a continuous step-free line, guaranteed resting places or a checklist of every place of worship.',
      friction: 'A study recorded narrow paths, rough surfaces, obstructions and too little seating in parts of its route; ferry, opening and threshold conditions still need a same-day check.',
      headline: 'Close distances that teach a visitor when to step back',
      pullLine: 'A house can open a story without opening every lane, ceremony or neighbour’s threshold to an outsider.',
      chapters: [
        { kicker: 'A house and a name', title: 'Begin with named tellers, not one certain origin', claimIds: ['kadi-claim-museum-house', 'kadi-claim-name-hypotheses', 'kadi-claim-faith-constellation'], respectNote: 'An open museum does not make neighbouring homes or worshippers public exhibits.' },
        { kicker: 'Different people choose different paths', title: 'A short line on a map may demand more than it appears', claimIds: ['kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-bridge-agency'], respectNote: 'On narrow paths, let residents, older people and through traffic pass first.' },
        { kicker: 'Visits and participation', title: 'A food route must not drown out local agency', claimIds: ['kadi-claim-participation', 'kadi-claim-food-route-study', 'kadi-claim-museum-hours'], respectNote: 'Buy considerately and ask before centring workers, customers or food held by another person in a photograph.' },
        { kicker: 'Anchors with dates and limits', title: 'Each historical record answers a different question', claimIds: ['kadi-claim-wat-kalaya-1825', 'kadi-claim-wat-prayoon-award', 'kadi-claim-tat-arrival'], respectNote: 'A founding date, award or tourism article is not permission to enter a ceremony or assurance about today’s path.' },
      ],
      honestNote: 'The sources help a reader choose what to ask, but surfaces, seats, ferry, thresholds and return have not been checked as one continuous journey. No route or duration is published.',
      aftertaste: 'Kadi Chine becomes more memorable when closeness helps us notice difference instead of making every faith tell one tidy story.',
      noticing: [
        ['A name with several tellers', 'The community record preserves more than one account of the Kudi Chin name.', ['kadi-claim-name-hypotheses']],
        ['A house as a vessel for memory', 'The museum tells a Thai–Portuguese story through a family house.', ['kadi-claim-museum-house']],
        ['Surface changes distance', 'Parts of the studied paths were narrow, rough or obstructed.', ['kadi-claim-path-friction']],
        ['Seats are access infrastructure', 'Older participants found too few resting places on the studied route.', ['kadi-claim-rest-seating']],
        ['A popular route is not everyone’s route', 'Some older participants avoided the bridge popular with visitors.', ['kadi-claim-bridge-agency']],
        ['Food can carry learning', 'One study uses community food for a learning route rather than a shop list.', ['kadi-claim-food-route-study']],
      ],
      respect: [
        ['Ceremony before image', 'Stop photographing when worship is under way or a site’s rules are unclear.', ['kadi-claim-faith-constellation']],
        ['Respect route choice', 'Do not make another person’s avoidance or mobility constraint into a spectacle.', ['kadi-claim-bridge-agency']],
        ['Do not generalise a community voice', 'Keep the participation finding attached to its 15-interview study.', ['kadi-claim-participation']],
      ],
      localSupport: [
        ['Baan Kudichin Museum (พิพิธภัณฑ์บ้านกุฎีจีน)', 'Recheck the steward’s visitor page and respect the surrounding residential thresholds.', ['kadi-claim-museum-house', 'kadi-claim-museum-hours']],
        ['Stewards of living faith sites', 'Ask about day-specific rules and remain outside when access is unclear.', ['kadi-claim-faith-constellation']],
      ],
      localEconomyNote: 'Buy from what is actually open without asking one shop or family to stand for the whole community.',
      faqs: [
        ['Does Kudi Chin have one certain name origin?', 'No single account should erase the several explanations preserved in the community record.', ['kadi-claim-name-hypotheses']],
        ['When is Baan Kudichin Museum open?', 'The owner page lists Tuesday–Sunday and free admission; recheck it close to use.', ['kadi-claim-museum-hours']],
        ['Is there a continuous step-free loop?', 'The study found obstacles and too little seating in places, and no full route has been checked end to end.', ['kadi-claim-path-friction', 'kadi-claim-rest-seating']],
        ['Can I approach from Sanam Chai MRT?', 'A 2026 TAT article proposes Exit 5 and a ferry crossing, but ferry and thresholds need a same-day check.', ['kadi-claim-tat-arrival']],
        ['Why is there no recommended route?', 'Surfaces, entrances, ferry, seating and return have not been checked together from start to finish.', ['kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-tat-arrival']],
      ],
      limitations: ['No route or duration is published.', 'Opening and ferry information must be rechecked close to use.', 'Access and participation findings stay bounded to their studies.', 'Homes and living faith sites are not wholly public scenery.'],
    },
  },
  [ids.kta]: {
    th: {
      scopeNote: 'หน้านี้อ่านสถานีกลางกรุงเทพอภิวัฒน์ผ่านการตัดสินใจระหว่างรถไฟทางไกล สายสีแดง และ MRT บางซื่อ; ขอบเขตบนแผนที่ช่วยกำกับเรื่องเท่านั้น ไม่ได้บอกเขตสถานี สิทธิ์เข้า หรือความต่อเนื่องของทางเชื่อม',
      truthStatement: 'สถานีใหญ่จะใช้ง่ายขึ้นเมื่อเลิกมองเป็นอาคารเดียว แล้วแยกระบบ ผู้ให้บริการ ชั้น และข้อมูลสดออกจากกัน',
      quickAnswer: 'เหมาะกับคนที่อยากรู้จุดตั้งต้นก่อนขึ้นรถหรือเปลี่ยนระบบ; รายละเอียดชานชาลา เวลาเดิน และทางไร้ขั้นควรดูจากผู้ให้บริการในวันเดินทาง',
      goodFor: 'ผู้โดยสารที่พร้อมอ่านตั๋ว จอ ป้าย และถามเจ้าหน้าที่ของระบบที่ตนใช้ รวมถึงกลุ่มที่ต้องนัดกันอย่างละเอียด',
      lessIdealFor: 'ผู้ที่ต้องการหมายเลขชานชาลาคงที่ เวลาเปลี่ยนระบบแน่นอน หรือต้องพึ่งลิฟต์โดยไม่มีแผนสำรอง',
      friction: 'ชานชาลา ขบวน สถานะลิฟต์ ระยะระหว่างชั้น และทางเชื่อมเปลี่ยนได้ จึงต้องใช้ข้อมูลสดและเผื่อทางกลับตัว',
      headline: 'ก่อนเดินไกล ให้ตอบก่อนว่ากำลังใช้ระบบไหน',
      pullLine: 'ขนาดของอาคารทำให้ป้ายดูเหมือนคำตอบ แต่ระบบ ชั้น และข้อมูลสดต่างหากที่ทำให้ตัดสินใจได้',
      chapters: [
        { kicker: 'สามระบบที่ไม่ควรถูกรวม', title: 'ชื่อใกล้กันไม่ได้แปลว่าเป็นบริการเดียวกัน', claimIds: ['kta-claim-terminal-identity', 'kta-claim-mrt-separate', 'kta-claim-red-line-branches'], respectNote: 'หยุดอ่านข้อมูลให้พ้นประตู บันไดเลื่อน ลิฟต์ และแนวคนรีบต่อรถ' },
        { kicker: 'ข้อมูลสดมาก่อนความจำ', title: 'จอ ป้าย และเจ้าหน้าที่มีสิทธิ์เหนือบทความ', claimIds: ['kta-claim-ticket-board', 'kta-claim-bem-exits'], respectNote: 'ถามเจ้าหน้าที่ของระบบที่ใช้และอย่ากีดขวางแถวระหว่างเปิดโทรศัพท์' },
        { kicker: 'อาคารหลายระดับ', title: 'จุดนัดที่ดีต้องมีระบบ ชั้น และจุดสังเกต', claimIds: ['kta-claim-multilevel', 'kta-claim-bus-endpoint', 'kta-claim-current-staff-layer'], respectNote: 'เลือกจุดนัดที่ไม่ขวางทางไหลและส่งภาพป้ายล่าสุดเมื่อสมาชิกแยกกันเดิน' },
      ],
      honestNote: 'ข้อมูลช่วยแยกระบบและตั้งคำถาม แต่ยังไม่มีการจับเวลาหรือตรวจเส้นไร้ขั้นครบทุกการเปลี่ยนระบบ จึงไม่เผยแพร่เส้นเดินหรือระยะเวลา',
      aftertaste: 'สถานีใหญ่น่ากลัวน้อยลงเมื่อเราไม่จำแผนที่ทั้งอาคาร แต่รู้ว่าจะหาข้อมูลสดของระบบตนเองที่ไหน',
      noticing: [
        ['BL11 คือรหัสของอีกระบบ', 'MRT บางซื่อเป็น BL11 และไม่ใช่บริการเดียวกับรถไฟทางไกลหรือสายสีแดง', ['kta-claim-mrt-separate']],
        ['จอมาก่อนความจำ', 'การรถไฟฯ ให้ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายกับหมายเลขตู้', ['kta-claim-ticket-board']],
        ['สายสีแดงมีจุดตัดสินใจสองแนว', 'ผู้ให้บริการแสดงแนวรังสิตและตลิ่งชันจากกรุงเทพอภิวัฒน์', ['kta-claim-red-line-branches']],
        ['จุดนัดต้องละเอียดกว่าชื่อสถานี', 'อาคารหลายระดับทำให้ต้องระบุระบบ ชั้น และจุดสังเกต', ['kta-claim-multilevel']],
        ['ตำแหน่งลิฟต์ไม่ใช่สถานะลิฟต์', 'หน้า BEM บอกตำแหน่ง แต่การใช้งานจริงต้องตรวจวันเดินทาง', ['kta-claim-bem-exits']],
        ['ชื่อปลายทางไม่ใช่ตารางสด', 'ประกาศรถโดยสารบอกกรอบเส้นทาง ไม่ได้บอกเที่ยวปัจจุบัน', ['kta-claim-bus-endpoint']],
      ],
      respect: [
        ['ถอยจากทางไหลก่อนอ่าน', 'อย่าหยุดหน้าประตู บันไดเลื่อน ลิฟต์ หรือปลายแถว', ['kta-claim-multilevel']],
        ['ให้ข้อมูลสดแก้ความจำ', 'เมื่อจอและตั๋วไม่ตรงกับสิ่งที่จำ ให้ถามเจ้าหน้าที่ก่อนเดินต่อ', ['kta-claim-ticket-board']],
        ['นัดให้คนทุกคนตามได้', 'ระบุระบบ ชั้น และจุดสังเกตโดยคำนึงถึงคนมีสัมภาระหรือเดินช้า', ['kta-claim-multilevel', 'kta-claim-bem-exits']],
      ],
      localSupport: [
        ['เจ้าหน้าที่การรถไฟฯ', 'ถามเรื่องรถไฟทางไกล ขบวน ชานชาลา และหมายเลขตู้จากข้อมูลสด', ['kta-claim-terminal-identity', 'kta-claim-ticket-board']],
        ['เจ้าหน้าที่สายสีแดง', 'ถามเรื่องแนวรังสิตหรือตลิ่งชันและการเปลี่ยนระดับ', ['kta-claim-red-line-branches', 'kta-claim-multilevel']],
        ['เจ้าหน้าที่ MRT', 'ถามเรื่อง BL11 ทางออก และสถานะลิฟต์', ['kta-claim-mrt-separate', 'kta-claim-bem-exits']],
      ],
      localEconomyNote: 'การถามผู้ให้บริการที่ถูกระบบช่วยลดการเดินผิดและไม่ผลักภาระไปให้ร้านหรือผู้โดยสารคนอื่น',
      faqs: [
        ['สถานีกลางกรุงเทพอภิวัฒน์กับ MRT บางซื่อคือระบบเดียวกันไหม?', 'ไม่ใช่ MRT บางซื่อคือ BL11 ภายใต้ระบบอีกชุด แม้จะเชื่อมกันในกลุ่มสถานี', ['kta-claim-mrt-separate']],
        ['ชานชาลาอยู่ตรงไหน?', 'ใช้จอ ป้าย และเจ้าหน้าที่ในวันเดินทาง อย่าจำหมายเลขจากบทความ', ['kta-claim-ticket-board']],
        ['สายสีแดงแยกไปทางใด?', 'ผู้ให้บริการแสดงแนวรังสิตและแนวตลิ่งชันโดยมีกรุงเทพอภิวัฒน์เป็นจุดตัดสินใจ', ['kta-claim-red-line-branches']],
        ['ควรนัดพบกันอย่างไร?', 'ระบุระบบ ชั้น และจุดสังเกต แทนการบอกเพียงชื่อสถานี', ['kta-claim-multilevel']],
        ['มีทางไร้ขั้นตลอดการเปลี่ยนระบบหรือไม่?', 'หน้า BEM ระบุตำแหน่งลิฟต์ แต่ยังไม่มีการตรวจต่อเนื่องทุกช่วงและสถานะอุปกรณ์ในวันมา', ['kta-claim-bem-exits', 'kta-claim-multilevel']],
      ],
      limitations: ['ไม่มีเส้นเดินหรือระยะเวลาเผยแพร่', 'ชานชาลา ขบวน และสถานะอุปกรณ์ต้องตรวจสด', 'ประกาศรถโดยสารไม่ใช่ตารางเดินรถ', 'ระบบที่เชื่อมกันยังมีผู้ให้บริการและป้ายคนละชุด'],
    },
    en: {
      scopeNote: 'This edition reads Krung Thep Aphiwat Central Terminal (สถานีกลางกรุงเทพอภิวัฒน์) through decisions among long-distance rail, the Red Line and Bang Sue MRT (สถานีบางซื่อ). The map boundary guides the story only; it does not describe station property, permission or transfer continuity.',
      truthStatement: 'A large station becomes easier when you stop treating it as one building and separate the systems, operators, floors and live information.',
      quickAnswer: 'Useful for getting oriented before boarding or changing systems; not a fixed platform guide, transfer time or guaranteed step-free route.',
      goodFor: 'Passengers ready to read their ticket, displays and signs, ask the relevant operator and describe meeting points precisely.',
      lessIdealFor: 'Anyone needing a fixed platform, guaranteed transfer time or a lift-dependent journey without a fallback.',
      friction: 'Platforms, trains, lift status, vertical distance and connections can change, so live information and a turn-back plan matter.',
      headline: 'Before walking far, name the system you are actually using',
      pullLine: 'The building’s size makes signs feel like the answer, but the system, floor and live information make a decision possible.',
      chapters: [
        { kicker: 'Three systems, not one service', title: 'Connected names do not erase operator boundaries', claimIds: ['kta-claim-terminal-identity', 'kta-claim-mrt-separate', 'kta-claim-red-line-branches'], respectNote: 'Step away from doors, escalators, lifts and hurried transfer flows before stopping to read.' },
        { kicker: 'Live information before memory', title: 'Displays, signs and staff outrank an article', claimIds: ['kta-claim-ticket-board', 'kta-claim-bem-exits'], respectNote: 'Ask the operator you are using and do not block a queue while opening your phone.' },
        { kicker: 'A multi-level building', title: 'A meeting point needs a system, floor and landmark', claimIds: ['kta-claim-multilevel', 'kta-claim-bus-endpoint', 'kta-claim-current-staff-layer'], respectNote: 'Choose a meeting point outside the main flow and share a recent sign image if the group separates.' },
      ],
      honestNote: 'The sources separate systems and decisions, but no full transfer has been timed or checked for continuous step-free access. No walking line or duration is published.',
      aftertaste: 'A large station becomes less intimidating when you know where to seek your system’s live information instead of memorising the whole building.',
      noticing: [
        ['BL11 marks another system', 'Bang Sue MRT is BL11, separate from long-distance rail and the Red Line.', ['kta-claim-mrt-separate']],
        ['Displays before memory', 'The railway tells passengers to use displays, staff, signs and carriage numbers.', ['kta-claim-ticket-board']],
        ['Two Red Line branches', 'The operator shows Rangsit and Taling Chan branches from the hub.', ['kta-claim-red-line-branches']],
        ['Meeting points need three parts', 'A multi-level building calls for a system, floor and landmark.', ['kta-claim-multilevel']],
        ['Lift location is not lift status', 'BEM lists locations, but same-day operation still needs checking.', ['kta-claim-bem-exits']],
        ['An endpoint name is not a live timetable', 'The bus notice defines regulated routes, not current departures.', ['kta-claim-bus-endpoint']],
      ],
      respect: [
        ['Read outside the flow', 'Do not stop at a door, escalator, lift or the end of a queue.', ['kta-claim-multilevel']],
        ['Let live information correct memory', 'If a display and your memory disagree, ask staff before continuing.', ['kta-claim-ticket-board']],
        ['Make the meeting point usable for everyone', 'Name the system, floor and landmark with luggage and slower walkers in mind.', ['kta-claim-multilevel', 'kta-claim-bem-exits']],
      ],
      localSupport: [
        ['State Railway staff', 'Ask about long-distance trains, platforms and carriage numbers using live information.', ['kta-claim-terminal-identity', 'kta-claim-ticket-board']],
        ['Red Line staff', 'Ask about the Rangsit or Taling Chan branch and level changes.', ['kta-claim-red-line-branches', 'kta-claim-multilevel']],
        ['MRT staff', 'Ask about BL11, exits and lift status.', ['kta-claim-mrt-separate', 'kta-claim-bem-exits']],
      ],
      localEconomyNote: 'Asking the correct operator reduces wrong turns without shifting the burden to shops or other passengers.',
      faqs: [
        ['Are Krung Thep Aphiwat and Bang Sue MRT one system?', 'No. Bang Sue is BL11 on a separate system, even though the station complex connects them.', ['kta-claim-mrt-separate']],
        ['Which platform should I use?', 'Use the displays, signs and staff on the day rather than a platform number in an article.', ['kta-claim-ticket-board']],
        ['Where does the Red Line split?', 'The operator presents Krung Thep Aphiwat as the decision point for the Rangsit and Taling Chan branches.', ['kta-claim-red-line-branches']],
        ['How should we arrange a meeting point?', 'State the system, floor and a visible landmark instead of only the station name.', ['kta-claim-multilevel']],
        ['Is every transfer step-free?', 'BEM lists lift locations, but a continuous path and same-day equipment status have not been checked.', ['kta-claim-bem-exits', 'kta-claim-multilevel']],
      ],
      limitations: ['No walking line or duration is published.', 'Platforms, trains and equipment status require live checks.', 'A bus-route notice is not a live timetable.', 'Connected systems retain different operators and signs.'],
    },
  },
})

const resolutionSeeds = Object.freeze({
  [ids.bma2]: {
    th: {
      label: ['ในหน้านี้ “BMA 2” หมายถึงกลุ่มอาคารศาลาว่าการกรุงเทพมหานคร 2 บนถนนมิตรไมตรี ไม่ใช่ชื่อย่านหรือจุดเข้าประตูเดียว', ['bma2-claim-official-name-use', 'bma2-claim-qualifier-unresolved']],
      reason: ['หน่วยงานภายในกลุ่มอาคารเผยแพร่ทั้งเลขที่ 111 และ 189 การมีชื่อสถานที่เดียวจึงยังไม่พอให้ผู้อ่านเลือกอาคารหรือทางเข้า', ['bma2-claim-address-conflict']],
      known: [
        ['หน้าทางการใช้ชื่อศาลาว่าการกรุงเทพมหานคร 2 กับกลุ่มอาคารบนถนนมิตรไมตรี เขตดินแดง', ['bma2-claim-official-name-use']],
        ['ประวัติสำนักการโยธาระบุว่าย้ายมาศาลาว่าการกรุงเทพมหานคร 2 ใน พ.ศ. 2532', ['bma2-claim-relocation-1989']],
        ['บันทึกรัฐบาลเดือนกรกฎาคม 2569 ยังใช้สถานที่นี้เป็นที่ประชุมสภากรุงเทพมหานคร', ['bma2-claim-current-venue']],
      ],
      questions: [
        ['นัดหมายกับหน่วยงานใด และหน่วยงานนั้นระบุเลขที่ 111 หรือ 189?', ['bma2-claim-address-conflict']],
        ['ชื่ออาคาร ชั้น ห้อง และทางเข้าที่ผู้นัดหมายส่งมาครบหรือยัง?', ['bma2-claim-qualifier-unresolved']],
        ['ต้องแลกบัตร ติดต่อเจ้าหน้าที่ หรือใช้ทางเข้าที่มีเงื่อนไขใด?', ['bma2-claim-current-venue']],
        ['ผู้ใช้รถเข็นหรือคนเดินช้าได้รับคำแนะนำทางเข้าจากหน่วยงานปลายทางหรือยัง?', ['bma2-claim-address-conflict']],
      ],
      next: ['ขอชื่อหน่วยงาน อาคาร ชั้น ห้อง เลขที่ และทางเข้าจากผู้นัดหมายก่อนออกเดินทาง อย่าใช้หมุด “BMA 2” เพียงหมุดเดียวเป็นคำสั่งนำทาง', ['bma2-claim-address-conflict', 'bma2-claim-qualifier-unresolved']],
    },
    en: {
      label: ['Here, “BMA 2” means the Bangkok City Hall 2 complex (ศาลาว่าการกรุงเทพมหานคร 2) on Mit Maitri Road (ถนนมิตรไมตรี), not a neighbourhood or one visitor entrance.', ['bma2-claim-official-name-use', 'bma2-claim-qualifier-unresolved']],
      reason: ['Units in the complex publish both 111 and 189, so one place name is not enough to choose a building or entrance.', ['bma2-claim-address-conflict']],
      known: [
        ['Official pages use Bangkok City Hall 2 for the municipal complex on Mit Maitri Road, Din Daeng.', ['bma2-claim-official-name-use']],
        ['The Public Works history says that the department moved to City Hall 2 in 1989.', ['bma2-claim-relocation-1989']],
        ['A July 2026 government record still names the complex as a Bangkok Metropolitan Council meeting venue.', ['bma2-claim-current-venue']],
      ],
      questions: [
        ['Which agency is expecting you, and does its page use 111 or 189?', ['bma2-claim-address-conflict']],
        ['Do you have the building, floor, room and entrance from the host?', ['bma2-claim-qualifier-unresolved']],
        ['Does the visit require an ID exchange, staff contact or a controlled entrance?', ['bma2-claim-current-venue']],
        ['Has the destination agency supplied an accessible entrance for a wheelchair user or slower walker?', ['bma2-claim-address-conflict']],
      ],
      next: ['Obtain the agency, building, floor, room, street number and entrance from the host before travelling; do not use one “BMA 2” pin as the whole instruction.', ['bma2-claim-address-conflict', 'bma2-claim-qualifier-unresolved']],
    },
  },
  [ids.talat]: {
    th: {
      known: [
        ['คำว่า “ตลาดพลูเหนือ” ยังเป็นป้ายอ้างอิงของ CityWiki ขณะที่หน้าสถาบันและหน่วยงานที่เปิดอ่านใช้ “ตลาดพลู” กับพื้นที่กว้างกว่า', ['tpn-claim-broad-name']],
        ['ฐานข้อมูลชุมชนให้จุดอ้างอิงตลาดพลูหนึ่งจุด แต่จุดเดียวแบ่งเหนือ–ใต้หรือแทนขอบเขตชุมชนไม่ได้', ['tpn-claim-sac-point']],
        ['กรุงเทพมหานครลงพื้นที่ทำแผนที่ย่านแบบมีส่วนร่วมในปี 2569 ซึ่งชี้ว่าความหมายเชิงพื้นที่ยังต้องฟังคนในย่าน', ['tpn-claim-bma-fieldwork']],
        ['สถานีรถไฟตลาดพลูและ BTS ตลาดพลูเป็นหน่วยขนส่งคนละแบบ และไม่ควรถูกใช้แทนขอบเขตตลาดหรือพื้นที่เหนือโดยอัตโนมัติ', ['tpn-claim-transport-entities']],
        ['งานวิจัยอาหารปี 2568 เล่าในระดับตลาดพลูกว้าง ไม่ได้จัดสรรข้อค้นพบให้ “ตลาดพลูเหนือ”', ['tpn-claim-food-broad']],
        ['บทความ ททท. ปี 2568 แยกทางมาด้วยรถไฟกับ BTS แต่ไม่ได้บอกเส้นย่อยหรือสถานะร้านในพื้นที่เหนือ', ['tpn-claim-tat-access-limit']],
      ],
      safe: [
        ['แยกชื่อสถานี พื้นที่ชุมชน และย่านกว้างไว้คนละชั้น; คำว่า “เหนือ” ไม่ได้กำหนดขอบเขตหรือชุดร้านที่จะพบ', ['tpn-claim-broad-name', 'tpn-claim-transport-entities']],
      ],
      questions: [
        ['คนในพื้นที่ใช้คำว่า “ตลาดพลูเหนือ” หรือไม่ ใครใช้ และหมายถึงช่วงใด?', ['tpn-claim-broad-name', 'tpn-claim-bma-fieldwork']],
        ['สถานีรถไฟ BTS ตลาด ทางสาธารณะ และพื้นที่ชุมชนสัมพันธ์กันอย่างไรโดยไม่ให้จุดหนึ่งแทนทั้งหมด?', ['tpn-claim-sac-point', 'tpn-claim-transport-entities']],
        ['เรื่องอาหารใดอยู่ในพื้นที่นี้จริง และผู้ทำงานยินยอมให้เล่าในบริบทใด?', ['tpn-claim-food-broad']],
        ['ทางข้าม พื้นผิว จุดพัก ทางเข้า และทางกลับใช้ได้จริงในแต่ละช่วงเวลาหรือไม่?', ['tpn-claim-tat-access-limit']],
      ],
      next: ['ลงพื้นที่พร้อมแผนคำถามเรื่องชื่อ ขอบเขตการใช้จริง งาน อาหาร การเดิน และทางกลับ แล้วให้ผู้รู้พื้นที่กับเจ้าของข้อมูลทบทวนก่อนเลือกชื่อหน้าสาธารณะ', ['tpn-claim-bma-fieldwork', 'tpn-claim-broad-name', 'tpn-claim-tat-access-limit']],
    },
    en: {
      known: [
        ['“Talat Phlu North” remains a CityWiki reference label, while the institutional and municipal pages opened here use Talat Phlu (ตลาดพลู) for a wider area.', ['tpn-claim-broad-name']],
        ['The community database supplies one Talat Phlu point, but one point cannot divide north from south or stand for a community boundary.', ['tpn-claim-sac-point']],
        ['Bangkok conducted participatory neighbourhood-mapping fieldwork in 2026, showing why spatial meaning still requires local voices.', ['tpn-claim-bma-fieldwork']],
        ['Talat Phlu railway station (สถานีรถไฟตลาดพลู) and BTS Talat Phlu (BTS ตลาดพลู) are distinct transport entities and do not automatically define the market or a northern sector.', ['tpn-claim-transport-entities']],
        ['A 2025 food study works at the wider Talat Phlu grain and does not allocate its findings to “Talat Phlu North”.', ['tpn-claim-food-broad']],
        ['A 2025 TAT article distinguishes railway and BTS approaches but does not establish side-street routes or current business operation inside the northern reference area.', ['tpn-claim-tat-access-limit']],
      ],
      safe: [
        ['Use this material to keep stations, community records and the wider district distinct; do not use “North” to certify a boundary or shop set.', ['tpn-claim-broad-name', 'tpn-claim-transport-entities']],
      ],
      questions: [
        ['Do people in the area use “Talat Phlu North”, who uses it and for what span?', ['tpn-claim-broad-name', 'tpn-claim-bma-fieldwork']],
        ['How do the railway station, BTS, market, public paths and community area relate without one point standing for all of them?', ['tpn-claim-sac-point', 'tpn-claim-transport-entities']],
        ['Which food stories actually belong within this area, and in what context do workers consent to being represented?', ['tpn-claim-food-broad']],
        ['Are crossings, surfaces, resting places, entrances and return usable at the relevant times?', ['tpn-claim-tat-access-limit']],
      ],
      next: ['Conduct fieldwork on name use, lived extent, work, food, walking and return, then ask local knowledge holders and the data owner to review the public label.', ['tpn-claim-bma-fieldwork', 'tpn-claim-broad-name', 'tpn-claim-tat-access-limit']],
    },
  },
})

const evidenceFor = (claimIds, claimById) => ({
  claimIds: unique(claimIds),
  sourceIds: unique(claimIds.flatMap((claimId) => (claimById.get(claimId)?.support || []).map((row) => row.sourceId))),
})

const bindingMaps = (bindings, status) => ({
  claimRefs: Object.fromEntries(Object.entries(bindings).map(([field, value]) => [field, value.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(bindings).map(([field, value]) => [field, value.sourceIds])),
  evidenceStatus: Object.fromEntries(Object.keys(bindings).map((field) => [field, status])),
})

const textFor = (claimId, claimById, language, localeId) => language === 'en'
  ? claimEnglish[localeId][claimId]
  : claimById.get(claimId).publicWording

const boundText = (text, claimIds, claimById) => ({ text, ...evidenceFor(claimIds, claimById) })

const buildSourceModules = ({ localeId, reader, claims, language }) => {
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const allIds = claims.map((row) => row.claimId)
  const chapters = reader.chapters.map((chapter, index) => {
    const bound = evidenceFor(chapter.claimIds, claimById)
    return {
      chapterId: `${localeId.slice(0, 4)}-scene-${index + 1}`,
      kicker: chapter.kicker,
      title: chapter.title,
      body: chapter.claimIds.map((claimId) => textFor(claimId, claimById, language, localeId)).join(' '),
      ...bound,
      respectNote: chapter.respectNote,
    }
  })
  const scopeBound = evidenceFor([allIds[0], allIds.at(-1)], claimById)
  const truthBound = evidenceFor([allIds[0], allIds[1]], claimById)
  const quickBound = evidenceFor([allIds[3] || allIds[0], allIds[5] || allIds.at(-1)], claimById)
  const goodBound = evidenceFor([allIds[0], allIds[2], allIds.at(-1)], claimById)
  const lessBound = evidenceFor([allIds[5] || allIds[0], allIds[6] || allIds.at(-1)], claimById)
  const frictionBound = evidenceFor([allIds[5] || allIds[0], allIds[6] || allIds.at(-1), allIds[7] || allIds.at(-1)], claimById)
  const tupleRow = ([title, detail, claimIds], kind, index) => ({
    [`${kind}Id`]: `${localeId.slice(0, 4)}-${kind}-${index + 1}`,
    title,
    ...(kind === 'respect' ? { note: detail, guidanceStatus: 'editorial_guidance_from_bound_context' } : { detail, evidenceStatus: 'editorial_synthesis_from_bound_claims' }),
    ...evidenceFor(claimIds, claimById),
  })
  return {
    evidenceBindingContractVersion: 'citywiki-reader-decision-evidence-binding-v1',
    scopeNote: reader.scopeNote,
    ...bindingMaps({ scopeNote: scopeBound }, 'editorial_scope_from_bound_claims'),
    identity: {
      truthStatement: reader.truthStatement,
      quickAnswer: reader.quickAnswer,
      ...bindingMaps({ truthStatement: truthBound, quickAnswer: quickBound }, 'editorial_synthesis_from_bound_claims'),
    },
    decision: {
      goodFor: reader.goodFor,
      lessIdealFor: reader.lessIdealFor,
      recommendedDuration: null,
      mainFriction: reader.friction,
      ...bindingMaps({ goodFor: goodBound, lessIdealFor: lessBound, mainFriction: frictionBound }, 'editorial_allowance_from_supported_scope_not_field_timed'),
    },
    story: {
      headline: reader.headline,
      pullLine: reader.pullLine,
      paragraphs: chapters.slice(0, 3).map((chapter) => chapter.body),
      chapters,
      honestNote: reader.honestNote,
      aftertaste: reader.aftertaste,
      ...bindingMaps({ headline: truthBound, pullLine: goodBound, honestNote: frictionBound, aftertaste: scopeBound }, 'editorial_synthesis_from_bound_claims'),
    },
    routeDraft: {
      routeWithheld: true,
      title: language === 'en' ? 'No route until the full transfer and return are checked' : 'ยังไม่มีเส้นทางจนกว่าจะตรวจทางต่อเนื่องและทางกลับ',
      mapNote: language === 'en' ? 'Source-linked places are not a walking line.' : 'จุดข้อมูลไม่ใช่เส้นเดิน',
      arrival: language === 'en' ? 'Choose one governed destination and recheck its current approach.' : 'เลือกหนึ่งจุดที่มีผู้ดูแลและตรวจการมาถึงปัจจุบัน',
      timing: language === 'en' ? 'No duration is stated before access and return are known.' : 'ไม่กำหนดเวลาจนกว่าจะรู้ทางเข้าและทางกลับ',
      friction: reader.friction,
      stops: [],
      steps: [],
      ...bindingMaps({ title: frictionBound, mapNote: scopeBound, arrival: quickBound, timing: frictionBound, friction: frictionBound }, 'withheld'),
    },
    noticingDraft: reader.noticing.map((row, index) => tupleRow(row, 'noticing', index)),
    comfortRespectDraft: { items: reader.respect.map((row, index) => tupleRow(row, 'respect', index)) },
    localSupportDraft: {
      items: reader.localSupport.map(([name, note, claimIds]) => ({ name, note, ...evidenceFor(claimIds, claimById) })),
      localEconomyNote: reader.localEconomyNote,
      ...bindingMaps({ localEconomyNote: goodBound }, 'editorial_synthesis_from_bound_claims'),
    },
    faqDrafts: reader.faqs.map(([q, a, claimIds]) => ({ q, a, ...evidenceFor(claimIds, claimById) })),
  }
}

const claimTranslations = ({ localeId, claims }) => claims.map((row) => ({
  claimId: row.claimId,
  text: claimEnglish[localeId][row.claimId],
  sourceIds: unique(row.support.map((support) => support.sourceId)),
}))

const buildResolutionSeed = ({ localeId, language, claims }) => {
  const definition = resolutionSeeds[localeId][language]
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const exactKnown = claims.map((row) => boundText(
    language === 'en' ? claimEnglish[localeId][row.claimId] : row.publicWording,
    [row.claimId],
    claimById,
  ))
  if (localeId === ids.bma2) return {
    label: boundText(definition.label[0], definition.label[1], claimById),
    reason: boundText(definition.reason[0], definition.reason[1], claimById),
    knownTitle: language === 'en' ? 'What the official pages establish' : 'สิ่งที่หน้าทางการระบุ',
    known: exactKnown,
    questionTitle: language === 'en' ? 'What the host must clarify' : 'สิ่งที่ผู้นัดหมายต้องระบุ',
    questions: definition.questions.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
    nextAction: boundText(definition.next[0], definition.next[1], claimById),
  }
  return {
    knownTitle: language === 'en' ? 'What can be separated now' : 'สิ่งที่แยกออกจากกันได้ตอนนี้',
    known: exactKnown,
    safeTitle: language === 'en' ? 'Safe use now' : 'ใช้ข้อมูลนี้อย่างปลอดภัยได้อย่างไร',
    safeUse: definition.safe.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
    questionTitle: language === 'en' ? 'What to check with people and on site' : 'สิ่งที่ต้องถามและตรวจในพื้นที่',
    questions: definition.questions.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
    nextAction: boundText(definition.next[0], definition.next[1], claimById),
  }
}

export function localizeB1CoreSourceNote({ localeId, sourceId, fallback }) {
  const row = sourceNotes[localeId]?.[sourceId]
  return row ? { th: row[0], en: row[1] } : fallback
}

export function buildB1CoreBody({ localeId, outputType, mappedClaims }) {
  if (!localeIdSet.has(localeId)) return null
  const expected = Object.keys(claimEnglish[localeId]).sort()
  const actual = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(`${localeId}: Wave B1 public claim parity mismatch`)
  }
  if (outputType === 'source_limited_planning_draft') {
    const thai = sourceReaders[localeId].th
    const english = sourceReaders[localeId].en
    return {
      kind: outputType,
      supportedModules: buildSourceModules({ localeId, reader: thai, claims: mappedClaims, language: 'th' }),
      limitationsTh: thai.limitations,
      localizedContent: {
        en: {
          schemaVersion: 'citywiki-reader-localization-v1',
          language: 'en',
          claimTranslations: claimTranslations({ localeId, claims: mappedClaims }),
          supportedModules: buildSourceModules({ localeId, reader: english, claims: mappedClaims, language: 'en' }),
          limitations: english.limitations,
        },
      },
    }
  }
  const thai = buildResolutionSeed({ localeId, language: 'th', claims: mappedClaims })
  const english = buildResolutionSeed({ localeId, language: 'en', claims: mappedClaims })
  return {
    kind: outputType,
    publicSeed: outputType === 'entity_resolution_pack'
      ? {
          labelInDatasetTh: thai.label,
          whyResolutionMattersTh: thai.reason,
          safeToSayTh: thai.known,
          questionsToResolveTh: thai.questions,
          nextActionTh: thai.nextAction,
        }
      : {
          knownNowTh: thai.known,
          safeUseNowTh: thai.safeUse,
          needsFieldCheckTh: thai.questions,
          nextActionTh: thai.nextAction,
        },
    localizedContent: {
      en: {
        schemaVersion: 'citywiki-reader-localization-v1',
        language: 'en',
        claimTranslations: claimTranslations({ localeId, claims: mappedClaims }),
        publicSeed: english,
      },
    },
  }
}

export function buildB1CoreQuality(localeId) {
  const common = {
    confidence: 'medium',
    indexedPublicationBlocked: true,
  }
  if (localeId === ids.kadi) return {
    ...common,
    assessment: 'source_limited_reader_story_route_withheld',
    strengthsTh: ['มีแกนบ้าน–ศรัทธา–สิทธิ์เลือกทางที่โยงกับแหล่งเปิดอ่าน', 'วางผลการศึกษาไว้ตามขนาดและช่วงเวลา', 'ให้พิธี บ้าน และผู้ใช้ทางมาก่อนการถ่ายภาพ'],
    gaps: [{ code: 'continuous_access', severity: 'high', status: 'open', descriptionTh: 'พื้นผิว จุดพัก ทางเข้า เรือ และทางกลับยังไม่ตรวจต่อเนื่อง', neededEvidenceTh: 'สำรวจต้นทางถึงทางกลับร่วมกับผู้ใช้ที่มีข้อจำกัดการเคลื่อนไหว' }],
    nextActionsTh: ['ตรวจหนึ่งจุดและทางกลับก่อนสร้างเส้น', 'เปิดดูเวลาและถามกติกากับผู้ดูแลใกล้วันใช้'],
  }
  if (localeId === ids.kta) return {
    ...common,
    assessment: 'source_limited_decision_guide_route_withheld',
    strengthsTh: ['แยกระบบ ผู้ให้บริการ และข้อมูลสดออกจากกัน', 'ให้วิธีตั้งหลักโดยไม่แช่ชานชาลาหรือเวลาสด', 'คำนึงถึงผู้ใช้ลิฟต์ สัมภาระ และจุดนัด'],
    gaps: [{ code: 'continuous_transfer', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการจับเวลาและตรวจทางไร้ขั้นครบทุกการเปลี่ยนระบบ', neededEvidenceTh: 'สำรวจแต่ละคู่ระบบพร้อมสถานะอุปกรณ์และทางกลับ' }],
    nextActionsTh: ['ตรวจการเปลี่ยนระบบทีละคู่', 'ขอผู้ใช้ที่พึ่งลิฟต์ทบทวนก่อนให้คำแนะนำ'],
  }
  if (localeId === ids.bma2) return {
    ...common,
    assessment: 'entity_resolution_required',
    strengthsTh: ['แยกชื่อกลุ่มอาคารออกจากหน่วยงานและทางเข้า', 'เก็บเลขที่ 111 กับ 189 ตามหน้าของแต่ละหน่วยงาน', 'ไม่ใช้หมุดแผนที่แทนคำตอบจากผู้นัดหมาย'],
    gaps: [{ code: 'visitor_destination', severity: 'high', status: 'open', descriptionTh: 'คำว่า BMA 2 ยังไม่บอกอาคาร ชั้น ห้อง หรือทางเข้า', neededEvidenceTh: 'รายละเอียดจากหน่วยงานปลายทางหรือผู้นัดหมาย' }],
    nextActionsTh: ['ขอรายละเอียดปลายทางครบก่อนเดินทาง', 'ตรวจทางเข้าที่เหมาะกับความต้องการการเคลื่อนไหว'],
  }
  return {
    ...common,
    assessment: 'field_verification_required',
    strengthsTh: ['แยกย่านกว้าง สถานี และป้ายเหนือออกจากกัน', 'ใช้การทำแผนที่แบบมีส่วนร่วมเป็นเหตุผลให้ฟังคนในพื้นที่', 'ไม่ย้ายเรื่องอาหารทั้งตลาดพลูเข้าพื้นที่เหนือ'],
    gaps: [{ code: 'north_label_and_extent', severity: 'high', status: 'open', descriptionTh: 'การใช้ชื่อเหนือและขอบเขตการใช้จริงยังไม่ชัด', neededEvidenceTh: 'การลงพื้นที่ สัมภาษณ์โดยยินยอม และการทบทวนจากเจ้าของข้อมูล' }],
    nextActionsTh: ['ตรวจชื่อและการใช้จริงหลายช่วงเวลา', 'ให้คนในพื้นที่และเจ้าของข้อมูลทบทวนก่อนตั้งชื่อสาธารณะ'],
  }
}

export function remediateB1CoreSpec({
  spec,
  geometryDiscovery,
  makeReceiptBundle,
  standardPlatformReceipts,
  platformReceipt,
}) {
  if (!localeIdSet.has(spec.locale.id)) return spec
  const output = structuredClone(spec)
  output.sources = output.sources.map((row) => ({ ...row, receiptOrigin: 'saved_canonical_opening_2026-08-09' }))
  if (output.locale.id === ids.bma2) {
    const row = output.claims.find((claim) => claim.claimId === 'bma2-claim-qualifier-unresolved')
    row.publicWording = 'สำหรับผู้อ่าน คำย่อ “BMA 2” ยังกว้างเกินกว่าจะเลือกหน่วยงานหรือทางเข้า เพราะหน้าที่เปิดอ่านใช้ชื่อกลุ่มอาคารทางการแต่แสดงหน้าที่และเลขที่ต่างกัน'
    row.atomicClaim = row.publicWording
  }
  if (output.locale.id === ids.talat) {
    const row = output.claims.find((claim) => claim.claimId === 'tpn-claim-broad-name')
    row.publicWording = 'หน้าสถาบันและหน่วยงานที่เปิดอ่านสำหรับฉบับนี้ใช้ชื่อ “ตลาดพลู” กับชุมชนหรือย่านในความหมายกว้าง ส่วน “ตลาดพลูเหนือ” ยังคงเป็นป้ายอ้างอิงของ CityWiki ไม่ใช่ชื่อพื้นที่สาธารณะที่หน้าเหล่านั้นกำหนดไว้แยกต่างหาก'
    row.atomicClaim = row.publicWording
    const accessRow = output.claims.find((claim) => claim.claimId === 'tpn-claim-tat-access-limit')
    accessRow.publicWording = 'บทความ ททท. ปี 2568 วางสถานีรถไฟและ BTS เป็นคนละแนวทางเข้าถึงตลาดพลู แต่ไม่ได้ให้เส้นทางย่อยหรือสถานะร้านที่เปิดอยู่ในพื้นที่เหนือ'
    accessRow.atomicClaim = accessRow.publicWording
  }
  output.candidates = output.candidates.map((row) => ({
    ...row,
    selectedAnchor: false,
    publishable: false,
    experiencePrimitive: row.evidenceStatus === 'supported',
  }))
  output.prewriting.routeSpine = {
    ...output.prewriting.routeSpine,
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'not_published_until_current_thresholds_are_checked',
    returnLogic: 'not_published_until_end_to_end_return_is_checked',
    mainFriction: 'current entrances, crossings, surfaces, equipment and return are not evidenced end to end',
  }
  output.media = []
  output.mediaNote = 'No public image is selected; rights alone cannot replace current location, privacy, dignity and story-fit review.'
  output.mediaSelectionReview = mediaSelectionReviews[output.locale.id]
  const geometryRows = [
    ...(geometryDiscovery.containedCandidates || []),
    ...(geometryDiscovery.nearEdgeSpillovers || []),
  ].sort((left, right) => Number(right.discoveryPriorityScore || 0) - Number(left.discoveryPriorityScore || 0)).slice(0, 12)
  const geometryReceipt = platformReceipt({
    label: `${output.locale.nameTh} exact geometry ring POI discovery`,
    platform: 'OpenStreetMap / Overpass',
    channel: 'map_platform',
    accessOutcome: 'opened_results',
    results: geometryRows.map((row) => ({
      url: row.provenance.elementUrl,
      disposition: 'rejected_unverifiable_claim',
      rejectionReason: `${row.displayName || row.candidateId} (${row.spatial.containmentRelation}) supplied search words only; map presence cannot establish identity, history, operation, access, boundary or consensus.`,
      candidateIds: [],
      claimIds: [],
      receiptOrigin: 'geometry_ring_poi_discovery_2026-08-10',
    })),
    outcome: `Opened ${geometryRows.length} geometry-ring POI records; names, categories, operators and addresses remain discovery leads only, with zero claim, source, route or boundary promotion.`,
    roundId: 'R3',
  })
  const platformReceipts = standardPlatformReceipts(`${output.locale.nameTh} ${output.locale.nameEn}`, {
    google: 'Discovery only; no review, hour, entrance, route, identity or boundary statement was promoted.',
    wongnai: 'Review discovery did not govern present operation or whole-place meaning.',
    michelin: 'Editorial discovery did not establish present operation, route or consensus.',
    facebook: 'Dynamic or login-limited material was not promoted without an opened canonical source.',
    instagram: 'Visual discovery was not factual support.',
    tiktok: 'Dynamic video discovery was not factual support.',
    youtube: 'Video discovery did not replace an authority page or field observation.',
  })
  Object.assign(output, makeReceiptBundle({
    localeId: output.locale.id,
    sources: output.sources,
    candidates: output.candidates,
    claims: output.claims,
    receipts: [...platformReceipts, geometryReceipt],
  }))
  output.documentedDowngrades = unique([
    ...(output.documentedDowngrades || []),
    'zero route anchors',
    'zero published route',
    'zero duration',
    'zero itinerary CTA',
    'zero hero',
    'geometry POIs retained as discovery-only search leads',
  ])
  output.unresolvedGaps = unique([
    ...(output.unresolvedGaps || []),
    'independent exact reader review',
  ])
  output.saturationReason = 'Exact saved source openings and named-platform outcomes are represented at result level, but saturation is not claimed; current physical conditions, owner responses and field questions remain unresolved.'
  return output
}
