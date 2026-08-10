// Reader-first remediation for the four original Wave B2 locales.
// This module keeps the saved evidence ledgers and exact boundary package,
// replaces unverifiable aggregate search counts with relational receipts,
// withholds untested routes, and supplies human-authored TH/EN reader copy.

const ids = Object.freeze({
  bang: '9ec17d9a-fd08-4560-99fd-0821a13d20b2',
  yao: '3f466d2d-9c21-4178-acfc-99ced90f1b03',
  pran: '95bf643e-28dc-478a-9b26-d76137c6d952',
  kao: '573e5a01-6b63-4ef5-970d-2b52964764d4',
})

export const waveB2CoreLocaleIds = Object.freeze(Object.values(ids))
const coreIdSet = new Set(waveB2CoreLocaleIds)
const unique = (values) => [...new Set(values.filter(Boolean))]

const mediaSelectionReviews = Object.freeze({
  [ids.bang]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_full_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'final_crop_and_privacy_review',
      'currentness_2014_exterior',
      'story_fit_monument_led_instead_of_preservation_and_living_shared_space',
    ],
    note: 'The exact Phra_Sumen_Fort,_Bangkok.jpg page was reopened and the 3104×4637 original, creator and CC BY-SA 3.0 rights were recorded. Its 2014 fort exterior still lacks a final people/crop decision and would make one monument lead a story whose selected spine centres community preservation, dated work and living shared space, so the prior hero remains withheld.',
  },
  [ids.yao]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_full_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'crop_and_privacy_people_vehicles',
      'currentness_2007_streetscape',
      'story_fit_generic_road_scene_cannot_carry_care_trade_faith_and_learning_layers',
    ],
    note: 'The exact Yaowarat_Road,_Bangkok.jpg page, 1066×1600 original, rights and geotag were inspected. The 2007 public-street scene contains people and vehicles requiring a crop/privacy decision, is too old for present conditions, and flattens the selected care–trade–faith–learning story into a generic road view; no hero is selected.',
  },
})

const claimEnglish = Object.freeze({
  [ids.bang]: {
    'bang-claim-building': 'Pipit Banglamphu (พิพิธบางลำพู) occupies a building that served the Kurusapa printing works and the Wat Sangwet printing school before it was restored as a museum.',
    'bang-claim-community-save': 'The museum’s account says that between 2541 and 2543 (1998–2000), local people opposed demolition, formed Prachakhom Banglamphu (ประชาคมบางลำพู) and negotiated to preserve the building.',
    'bang-claim-seven': 'A museum learning page describes Banglamphu through seven separately named communities and community-library work; that institutional grouping is not a legal boundary or one voice for everyone.',
    'bang-claim-fort': 'The museum’s learning material places Phra Sumen Fort (ป้อมพระสุเมรุ) within the former capital’s defensive system.',
    'bang-claim-park': 'Bangkok’s public-space page describes Santi Chai Prakan Park (สวนสันติชัยปราการ) as a riverside park and lists 05:00–21:00; recheck the same page close to use.',
    'bang-claim-park-access': 'The same page mentions bus connections and Phra Arthit Pier (ท่าเรือพระอาทิตย์), but it does not establish a continuous step-free path from either arrival point through the park.',
    'bang-claim-phan-thom': 'The anthropology-centre archive describes Ban Phan Thom (บ้านพานถม) from a 2540 (1997) dataset and says most traditional nielloware work had already stopped decades earlier.',
    'bang-claim-music': 'A 2564 (2021) Thai PBS documentary uses Ban Duriyapraneet (บ้านดุริยประณีต) as one point in its account of Banglamphu’s musical lineages; it is not a current performance notice.',
    'bang-claim-events': 'Museum activities and a canal-side market found in official pages were dated programmes. They do not establish something that happens every day.',
    'bang-claim-route-context': 'A Tourism Authority of Thailand article joins the museum, fort and community points in a one-day feature; it does not establish today’s surfaces, access or a route to follow.',
  },
  [ids.yao]: {
    'yao-claim-thianfah-charity': 'Thian Fah Foundation (มูลนิธิเทียนฟ้า) describes itself as a non-profit charity providing both Chinese and modern medical services.',
    'yao-claim-thianfah-dignity': 'The foundation’s own page states that its services are offered without distinction of race, religion or economic status.',
    'yao-claim-museum-location': 'A Bangkok Metropolitan Administration document locates the Yaowarat Chinatown Heritage Center (ศูนย์ประวัติศาสตร์เยาวราช) on the second floor of the Phra Maha Mondop at Wat Traimit (วัดไตรมิตรวิทยาราม).',
    'yao-claim-plaengnam': 'The Plaeng Nam community archive describes the roughly 100-metre Plaeng Nam Road (ถนนแปลงนาม) as linking Charoen Krung Road (ถนนเจริญกรุง) and Yaowarat Road (ถนนเยาวราช), with its own naming and trading history.',
    'yao-claim-performance-space': 'Bangkok lists bookable busking and filming points in Yaowarat, but a bookable point does not mean a performance will occur on a particular day.',
    'yao-claim-wat-mangkon-access': 'Bangkok’s public-space page refers to Wat Mangkon MRT, buses and Ratchawong Pier (ท่าเรือราชวงศ์) as connections; it does not establish a continuous step-free journey.',
    'yao-claim-traimit-arrival': 'BEM’s page suggests Wat Traimit from Hua Lamphong MRT Exit 1 followed by about 170 metres along Thai–Chinese Friendship Road; recheck the exit, crossings and surface close to use.',
    'yao-claim-tat-dated': 'A Tourism Authority of Thailand article dated 9 January 2020 names five Yaowarat street-food stalls, but the dated list does not establish current hours, queues, prices or operating status.',
    'yao-claim-history-frame': 'A 2567 (2024) Thai PBS article frames Yaowarat through the road, Chinese communities, gold and food; it is not a current business register.',
    'yao-claim-nextgen': 'A 2565 (2022) Thai PBS programme profiles adaptation by selected younger operators; those participant stories do not represent every business in the area.',
  },
  [ids.pran]: {
    'pran-claim-intersection': 'A Bangkok traffic study describes the Pran Nok–Itsaraphap intersection (แยกพรานนก–อิสรภาพ) as skewed, with dense shops, markets and housing during the study period.',
    'pran-claim-crossing-conflict': 'The same study recorded motorcycles obstructing crossings and signal violations during its observations, so it does not support calling the crossing easy or safe today.',
    'pran-claim-space-cancelled': 'A Bangkok Noi District notice dated 4 January 2568 (2025) records cancellation of designated trading spaces in front of Pran Nok Market (ตลาดพรานนก) and Saeng Sueksa (แสงศึกษา) in the context of footpath works.',
    'pran-claim-vendors-181': 'A 2567 (2024) Bangkok public-relations report counted 181 registered vendors in the reported programme and said that some were being moved into Pran Nok Market and Bangkok Noi Market (ตลาดบางกอกน้อย).',
    'pran-claim-market-name-conflict': 'A 2559 (2016) Thai PBS documentary uses “Pran Nok Market” for a Bangkok Noi Market story, while the newer Bangkok notice names Pran Nok Market and Bangkok Noi Market separately.',
    'pran-claim-market-both-sides': 'A Siriraj Museum area guide describes market activity on both sides of the intersection, but it is not recent enough to establish current hours or stall layout.',
    'pran-claim-meat-history-dated': 'A 2016 Thai PBS documentary describes a meat wholesale-and-retail system and earlier trader movement in its Pran Nok/Bangkok Noi market story. That dated work history does not establish today’s market identity, vendors or trading structure.',
  },
  [ids.kao]: {
    'kao-claim-history': 'The Zoo Organization of Thailand says Khao Din Wana (เขาดินวนา) began as a private botanical garden in 2438 (1895), before Bangkok municipality opened Dusit Zoo (สวนสัตว์ดุสิต) on 18 March 2481 (1938).',
    'kao-claim-closure': 'Wikimedia Commons category metadata records that the former Dusit Zoo closed on 30 September 2561 (2018); “Kao Din” must not be read as an operating Bangkok zoo.',
    'kao-claim-newzoo-separate': 'Thailand’s Public Relations Department describes the 300-rai Khlong 6 (คลอง 6), Pathum Thani, new-zoo project as a replacement for the former 118-rai Dusit Zoo. The two sites are geographically separate.',
    'kao-claim-forecast': 'A 2568 (2025) progress report put the Khlong 6 project at 46 percent and forecast partial opening in 2570 (2027); a forecast is not an achieved or guaranteed opening date.',
  },
})

const sourceNotes = Object.freeze({
  [ids.bang]: {
    'bang-src-museum-about': ['ประวัติอาคารและการบูรณะตามหน้าผู้ดำเนินการ', 'Owner-published building history and restoration account'],
    'bang-src-community-save': ['บันทึกสถาบันเรื่องการคัดค้านการรื้อและการรวมตัวช่วงปี 2541–2543', 'Institutional account of the 1998–2000 preservation campaign'],
    'bang-src-community-seven': ['การจัดกลุ่มชุมชนเจ็ดชื่อและงานห้องสมุดตามหน้าพิพิธภัณฑ์', 'Museum framing of seven named communities and community-library work'],
    'bang-src-fort-learning': ['บทบาทป้อมพระสุเมรุในระบบป้องกันพระนครตามสื่อเรียนรู้ทางการ', 'Official learning material on Phra Sumen Fort in the old-city defence system'],
    'bang-src-bma-park': ['ตัวตนสวนริมน้ำ เวลาที่ผู้ดูแลระบุ และข้อมูลเชื่อมต่อที่ไม่ได้บอกทางไร้ขั้น', 'Municipal park identity, listed hours and connection notes without step-free assurance'],
    'bang-src-sac-phan-thom': ['ข้อมูลชุมชนบ้านพานถมปี 2540 และข้อจำกัดด้านความร่วมสมัย', '1997 Ban Phan Thom community record with a strong currentness limit'],
    'bang-src-thaipbs-music': ['สารคดีปี 2564 เรื่องสายดนตรี ไม่ใช่ตารางแสดงปัจจุบัน', 'A 2021 music-lineage documentary, not a current performance schedule'],
    'bang-src-event-archive': ['ปฏิทินกิจกรรมที่ต้องอ่านพร้อมวันที่', 'Dated museum event archive'],
    'bang-src-gcc-market': ['ข่าวตลาดริมคลองที่มีช่วงเวลาเฉพาะ', 'A canal-market item with a specific dated period'],
    'bang-src-tat-day': ['บทความเส้นทางวันเดียว ใช้เป็นบริบท ไม่ได้บอกทางเดินปัจจุบัน', 'One-day editorial context, not current route or access information'],
  },
  [ids.yao]: {
    'yao-src-thianfah': ['ตัวตนมูลนิธิ บริการ และหลักการไม่แบ่งแยกตามหน้าผู้ดำเนินการ', 'Foundation identity, services and non-discrimination principle on its owner page'],
    'yao-src-bma-museum-pdf': ['ตำแหน่งศูนย์ประวัติศาสตร์เยาวราชตามเอกสารกรุงเทพมหานคร', 'Municipal document locating the Yaowarat history centre'],
    'yao-src-plaengnam-archive': ['ประวัติชื่อ ถนน และการค้าตามคลังชุมชนแปลงนาม', 'Plaeng Nam community archive on the road name and trading history'],
    'yao-src-bma-publicspace': ['จุดจองกิจกรรมและข้อมูลเชื่อมต่อ ไม่ใช่ตารางแสดงหรือทางไร้ขั้น', 'Bookable activity points and connections, not a performance schedule or step-free route'],
    'yao-src-bem-traimit': ['คำแนะนำจากผู้ให้บริการรถไฟสู่บริเวณวัดไตรมิตร', 'Rail-operator orientation toward Wat Traimit'],
    'yao-src-tat-five': ['รายชื่ออาหารของ ททท. วันที่ 9 มกราคม 2563 ไม่ใช่สถานะร้านวันนี้', 'A Tourism Authority of Thailand food list dated 9 January 2020, not present operating status'],
    'yao-src-thaipbs-124': ['กรอบประวัติศาสตร์ปี 2567 ไม่ใช่ทะเบียนธุรกิจ', 'A 2024 historical frame, not a business register'],
    'yao-src-thaipbs-nextgen': ['เรื่องผู้ประกอบการบางรายในปี 2565 ไม่ใช่ภาพแทนทั้งย่าน', 'Selected operator stories from 2022, not a whole-area pattern'],
  },
  [ids.pran]: {
    'pran-src-bma-traffic': ['สภาพแยกและความขัดแย้งทางข้ามในช่วงที่ศึกษา', 'Intersection form and crossing conflicts during the study period'],
    'pran-src-bangkoknoi-2025': ['ประกาศยกเลิกจุดผ่อนผันและบริบทงานทางเท้าวันที่ 4 มกราคม 2568', 'Dated cancellation of designated trading space in the footpath-work context'],
    'pran-src-prbkk-2024': ['จำนวนผู้ค้าตามโครงการปี 2567 และการย้ายเข้าตลาดที่ระบุชื่อ', '2024 programme count and reported movement into named markets'],
    'pran-src-thaipbs-2016': ['สารคดีปี 2559 ที่เผยความซ้อนของชื่อตลาด', 'A 2016 documentary exposing market-name overlap'],
    'pran-src-siriraj-market': ['คู่มือพื้นที่เก่าที่บอกกิจกรรมสองฝั่ง แต่ไม่ใช่เวลาเปิดปัจจุบัน', 'An older area guide describing both sides, not current hours'],
  },
  [ids.kao]: {
    'kao-src-zpo-history': ['ประวัติจากเขาดินวนาสู่สวนสัตว์ดุสิตตามหน้าผู้ดำเนินการสวนสัตว์', 'Zoo-operator history of Khao Din Wana and the later Dusit Zoo'],
    'kao-src-commons-category': ['ข้อมูลกำกับหมวดภาพเรื่องสถานะอดีตและวันปิด', 'Category metadata on former-zoo status and closure date'],
    'kao-src-prd-newzoo-2024': ['ที่ตั้งและขนาดโครงการสวนสัตว์ใหม่คลอง 6 ตามข่าวทางการปี 2567', 'Official 2024 scope and location for the separate Khlong 6 project'],
    'kao-src-prd-progress-2025': ['ความคืบหน้าและกำหนดคาดการณ์ตามข่าวปี 2568', '2025 progress and forecast, not an achieved opening'],
  },
})

const sourceReaders = Object.freeze({
  [ids.bang]: {
    th: {
      scopeNote: 'หน้านี้อ่านบางลำพูผ่านอาคารที่ถูกรักษา ป้อม สวน และความทรงจำของงานกับดนตรี ขอบเขตบนแผนที่ใช้ช่วยค้นและคุมเรื่อง ไม่ใช่เขตปกครอง เขตที่ดิน หรือเสียงแทนชุมชนทั้งหมด',
      truthStatement: 'บางลำพูน่าจำไม่ใช่เพราะเก่าอย่างเดียว แต่อาคารหนึ่งยังอยู่เพราะคนรวมตัวกันไม่ให้ถูกรื้อ',
      quickAnswer: 'เหมาะกับคนที่อยากเริ่มจากพิพิธภัณฑ์หรือพื้นที่สาธารณะหนึ่งแห่ง แล้วค่อยตัดสินใจจากเวลาเปิด พื้นผิว และความหนาแน่นจริง ไม่เหมาะกับการตามเส้นครบทุกจุดหรือคาดหวังบ้านดนตรีและงานฝีมือที่เปิดให้ชม',
      goodFor: 'คนอ่านเมืองที่สนใจการรักษาอาคาร โครงเมือง และความทรงจำของงาน โดยให้บ้าน คนทำงาน และผู้ใช้สวนมาก่อนกล้อง',
      lessIdealFor: 'ผู้ที่ต้องการเส้นทางไร้ขั้นที่ตรวจครบ ตารางกิจกรรมแน่นอน หรือการเข้าชมบ้านและการแสดงตามสั่ง',
      friction: 'เวลาเปิด ทางข้าม พื้นผิว ความร้อน และสิทธิ์เข้าพื้นที่แต่ละแห่งยังต้องตรวจแยกกัน จึงควรเลือกเพียงหนึ่งจุดที่ผู้ดูแลเปิดชัดเจน',
      headline: 'อาคารที่รอดมาเพราะคนเลือกให้รอด',
      pullLine: 'ป้อมเก็บโครงเมืองไว้ แต่อาคารพิพิธภัณฑ์เก็บร่องรอยของการต่อรองว่าอะไรควรอยู่ต่อ',
      chapters: [
        { kicker: 'อาคารกับการตัดสินใจ', title: 'ของเก่าไม่ได้รอดมาเอง', claimIds: ['bang-claim-building', 'bang-claim-community-save', 'bang-claim-seven'], respectNote: 'เล่าเป็นกระบวนการของคนหลายกลุ่ม ไม่ย่อให้เหลือวีรบุรุษคนเดียว' },
        { kicker: 'โครงเมืองกับพื้นที่สาธารณะ', title: 'ป้อม สวน และทางเชื่อมตอบคนละคำถาม', claimIds: ['bang-claim-fort', 'bang-claim-park', 'bang-claim-park-access'], respectNote: 'ให้ทางคนใช้สวนและอย่าใช้ข้อมูลการเชื่อมต่อแทนการตรวจทางจริง' },
        { kicker: 'ความทรงจำที่มีวันที่', title: 'ชื่อของงานอาจอยู่นานกว่างาน', claimIds: ['bang-claim-music', 'bang-claim-phan-thom', 'bang-claim-events'], respectNote: 'มองบ้านจากพื้นที่สาธารณะ ไม่ขอให้คนเปิดบ้านหรือแสดงงานเพื่อทำซ้ำภาพจากเรื่องเก่า' },
      ],
      honestNote: 'ข้อมูลที่เปิดได้ระบุสถานที่และเหตุการณ์แยกกัน แต่ไม่ได้บอกว่ามีเส้นเดินต่อเนื่อง บ้านเปิดให้เข้า หรือมีกิจกรรมในวันมา เลือกหนึ่งจุดและพร้อมจบที่ขอบสาธารณะ',
      aftertaste: 'บางลำพูจึงไม่ใช่แค่ภาพเมืองเก่า แต่เป็นคำถามว่าใครช่วยรักษาความรู้ อาคาร และพื้นที่ใช้ร่วมกันไว้',
      noticing: [
        ['อาคารเปลี่ยนหน้าที่', 'จากงานพิมพ์สู่พิพิธภัณฑ์ โดยมีการคัดค้านการรื้ออยู่ในเรื่อง', ['bang-claim-building', 'bang-claim-community-save']],
        ['เจ็ดชื่อไม่ใช่ชุมชนเดียว', 'หน้าพิพิธภัณฑ์จัดกลุ่มเจ็ดชุมชน แต่ไม่ใช่เขตหรือเสียงเดียวของทุกคน', ['bang-claim-seven']],
        ['ป้อมกับสวนอยู่คนละชั้นเวลา', 'ป้อมช่วยอ่านโครงป้องกันเมือง ส่วนสวนมีผู้ใช้และเวลาเปิดของวันนี้', ['bang-claim-fort', 'bang-claim-park']],
        ['การมาถึงไม่เท่ากับทางไร้ขั้น', 'รถโดยสารหรือท่าเรือที่ระบุไว้ยังไม่ตอบพื้นผิว ทางข้าม และทางกลับ', ['bang-claim-park-access']],
        ['ปีของฐานข้อมูลเปลี่ยนกาลของประโยค', 'ข้อมูลบ้านพานถมปี 2540 ต้องเล่าเป็นประวัติ ไม่ใช่ภาพอาชีพวันนี้', ['bang-claim-phan-thom']],
        ['รายการมีวันหมดอายุ', 'สารคดี กิจกรรม และบทความเส้นทางไม่ใช่ตารางวันนี้', ['bang-claim-music', 'bang-claim-events', 'bang-claim-route-context']],
      ],
      respect: [
        ['ให้ทางก่อนหยุด', 'เว้นทางผู้ใช้สวน คนทำงาน และคนกลับบ้านก่อนตั้งกล้อง', ['bang-claim-park']],
        ['บ้านยังเป็นบ้าน', 'อยู่ในพื้นที่สาธารณะและขออนุญาตก่อนถ่ายบุคคลหรือกิจกรรม', ['bang-claim-music', 'bang-claim-phan-thom']],
        ['ยอมให้กิจกรรมไม่เกิด', 'ตรวจประกาศใหม่และอย่าขอให้ใครจัดฉากแทนรายการที่หมดอายุ', ['bang-claim-events']],
      ],
      localSupport: [
        ['พิพิธบางลำพู', 'ใช้เวลากับเนื้อหาและปฏิบัติตามกติกาของผู้ดำเนินการ', ['bang-claim-building', 'bang-claim-community-save']],
        ['พื้นที่สาธารณะ', 'ให้ผู้ใช้ประจำมาก่อนและไม่กีดขวางการผ่าน', ['bang-claim-park']],
        ['กิจการที่เปิดจริง', 'ซื้อจากสิ่งที่มีในวันนั้นโดยไม่ขอให้คนหยุดงานเพื่อจัดภาพ', ['bang-claim-events']],
      ],
      localEconomyNote: 'ไม่มีข้อมูลธุรกรรมที่ทำให้ร้านใดแทนทั้งย่าน จึงไม่จัดอันดับและไม่สัญญาว่าร้านจะเปิด',
      faqs: [
        ['ควรเริ่มตรงไหน?', 'เลือกพิพิธบางลำพูหรือสวนสันติชัยปราการเพียงหนึ่งแห่ง แล้วตรวจหน้าผู้ดูแลก่อนมา', ['bang-claim-building', 'bang-claim-park']],
        ['สวนเปิดถึงกี่โมง?', 'หน้ากรุงเทพมหานครระบุ 05.00–21.00 น. แต่ควรเปิดหน้าเดิมอีกครั้งใกล้วันมา', ['bang-claim-park']],
        ['จะเห็นการทำเครื่องถมไหม?', 'อย่าคาดหวังจากข้อมูลนี้ เพราะฐานข้อมูลปี 2540 ระบุว่างานแบบเดิมส่วนใหญ่หยุดไปก่อนหน้านั้นหลายสิบปี', ['bang-claim-phan-thom']],
        ['มีดนตรี ตลาด หรือกิจกรรมทุกวันไหม?', 'ข้อมูลที่พบไม่บอกว่าเกิดทุกวัน สารคดีและกิจกรรมมีวันที่และไม่ใช่ตารางปัจจุบัน', ['bang-claim-music', 'bang-claim-events']],
        ['เดินครบทุกจุดตามบทความได้ไหม?', 'บทความของ ททท. วางพิพิธบางลำพู ป้อม และจุดชุมชนไว้ในเส้นทางวันเดียว แต่ไม่ได้บอกพื้นผิว ทางเข้า หรือทางกลับในวันนี้', ['bang-claim-route-context', 'bang-claim-park-access']],
      ],
      limitations: ['ยังไม่มีเส้นทางที่ตรวจต้นทางถึงปลายทาง', 'บ้านดนตรีและแนวชุมชนไม่ใช่จุดเข้าชมโดยปริยาย', 'กิจกรรมและตลาดที่พบเป็นข้อมูลมีวันที่'],
    },
    en: {
      scopeNote: 'This page reads Bang Lam Poo (บางลำพู) through a preserved building, a fort, a park and dated memories of work and music. The map outline guides discovery and story scope; it is not an administrative, land or community-consensus boundary.',
      truthStatement: 'Bang Lam Poo matters not only because it is old, but because one building remains after people organised against its demolition.',
      quickAnswer: 'Best for a reader willing to choose one museum or public-space destination after checking current hours, surfaces and crowding. It is not a route through every point, nor a promise that a music house or craft practice can be visited.',
      goodFor: 'Readers interested in preservation, city structure and memories of work who let homes, workers and everyday park users come before the camera.',
      lessIdealFor: 'Anyone needing a fully checked step-free route, a guaranteed event or entry to a home or performance on demand.',
      friction: 'Hours, crossings, surfaces, heat and permission differ by place. Choose one clearly governed destination and be ready to finish at its public edge.',
      headline: 'A building that survived because people chose to keep it',
      pullLine: 'The fort holds a city structure; the museum building holds a record of negotiation over what should remain.',
      chapters: [
        { kicker: 'A building and a decision', title: 'Old fabric did not survive by itself', claimIds: ['bang-claim-building', 'bang-claim-community-save', 'bang-claim-seven'], respectNote: 'Keep the collective process visible rather than reducing it to one heroic figure.' },
        { kicker: 'City structure and public space', title: 'Fort, park and connection answer different questions', claimIds: ['bang-claim-fort', 'bang-claim-park', 'bang-claim-park-access'], respectNote: 'Give way to park users and never let a connection note substitute for checking the path.' },
        { kicker: 'Memory with a date', title: 'The name of a practice can outlast the practice', claimIds: ['bang-claim-music', 'bang-claim-phan-thom', 'bang-claim-events'], respectNote: 'Stay in public space; do not ask residents to open a home or perform work to confirm an old account.' },
      ],
      honestNote: 'The sources establish separate places and dated events, not a continuous walk, household access or activity on the day. Choose one destination and be ready to stop at the public edge.',
      aftertaste: 'Bang Lam Poo becomes less an “old town” image than a question of who keeps knowledge, buildings and shared space alive.',
      noticing: [
        ['A building changed jobs', 'Printing work became a museum, with a preservation campaign in between.', ['bang-claim-building', 'bang-claim-community-save']],
        ['Seven names do not make one community', 'The museum groups seven named communities, but that is not a legal boundary or a single voice.', ['bang-claim-seven']],
        ['Fort and park belong to different times', 'The fort helps read a defensive system; the park has present users and owner-listed hours.', ['bang-claim-fort', 'bang-claim-park']],
        ['An arrival option is not a step-free path', 'A bus or pier reference does not answer surfaces, crossings or the return.', ['bang-claim-park-access']],
        ['The date changes the tense', 'A 1997 Ban Phan Thom record belongs in historical wording, not a claim about work today.', ['bang-claim-phan-thom']],
        ['Programmes expire', 'A documentary, event page and one-day article are not today’s timetable.', ['bang-claim-music', 'bang-claim-events', 'bang-claim-route-context']],
      ],
      respect: [
        ['Give way before stopping', 'Leave the path to park users, workers and residents before raising a camera.', ['bang-claim-park']],
        ['A home remains a home', 'Stay in public space and ask before photographing a person or working activity.', ['bang-claim-music', 'bang-claim-phan-thom']],
        ['Let an event be absent', 'Check a new notice and never ask someone to stage an expired programme.', ['bang-claim-events']],
      ],
      localSupport: [
        ['Pipit Banglamphu (พิพิธบางลำพู)', 'Spend time with the interpretation and follow the operator’s rules.', ['bang-claim-building', 'bang-claim-community-save']],
        ['Public space', 'Let everyday users pass and avoid blocking shared movement.', ['bang-claim-park']],
        ['A business that is actually open', 'Buy what is available without asking people to pause work for a picture.', ['bang-claim-events']],
      ],
      localEconomyNote: 'No transaction record makes one business representative of the whole area, so this page ranks none and promises no opening.',
      faqs: [
        ['Where should I begin?', 'Choose either Pipit Banglamphu (พิพิธบางลำพู) or Santi Chai Prakan Park (สวนสันติชัยปราการ), then check the operator page.', ['bang-claim-building', 'bang-claim-park']],
        ['When does the park close?', 'Bangkok lists 05:00–21:00; reopen the same page close to use.', ['bang-claim-park']],
        ['Will I see nielloware being made?', 'The 1997 record says most traditional work had already stopped decades earlier, so do not expect a demonstration.', ['bang-claim-phan-thom']],
        ['Is there music, a market or an event every day?', 'No such claim is supported. The documentary and programme pages are dated, not a current schedule.', ['bang-claim-music', 'bang-claim-events']],
        ['Can I follow the one-day article as a route?', 'A Tourism Authority of Thailand article joins the museum, fort and community points in a one-day feature; it does not establish today’s surfaces, access or a route to follow.', ['bang-claim-route-context', 'bang-claim-park-access']],
      ],
      limitations: ['No end-to-end route has been checked.', 'The music house and community edges are not walk-in destinations by default.', 'Events and markets found here are dated.'],
    },
  },
  [ids.yao]: {
    th: {
      scopeNote: 'หน้านี้อ่านเยาวราชผ่านการดูแลคน ความทรงจำ ศาสนา ถนนค้าขาย และอาหารที่มีวันที่ ไม่ใช่เขตไชน่าทาวน์ทั้งหมดหรือภาพแทนทุกกิจการ',
      truthStatement: 'ก่อนเยาวราชจะเป็นแสงกลางคืน พื้นที่นี้ทำงานกลางวันผ่านการดูแล การเรียนรู้ การค้าขาย และศาสนา',
      quickAnswer: 'เหมาะกับคนที่เลือกสถาบันหรือถนนย่อยหนึ่งแห่งแล้วตรวจเวลาและทางจริง ไม่เหมาะกับการเก็บร้านดังให้ครบหรือเชื่อมโรงพยาบาล วัด ตลาด และสถานีเป็นทางไร้ขั้นโดยยังไม่ได้สำรวจ',
      goodFor: 'คนที่อยากเข้าใจหน้าที่ของการดูแล ความทรงจำ ศาสนา และงานค้าขายก่อนตัดสินใจเรื่องอาหาร',
      lessIdealFor: 'ผู้ที่ต้องการลิสต์ร้านพร้อมเวลาแน่นอน ทางต่อเนื่องที่ตรวจครบ หรือพื้นที่ศาสนาและการรักษาที่ใช้เป็นฉากได้',
      friction: 'การจราจร ทางข้าม ความหนาแน่น เวลาเปิด และมารยาทเปลี่ยนตามสถาบัน จึงควรเลือกหนึ่งจุดและมีทางกลับที่ตรวจเอง',
      headline: 'ก่อนแสงกลางคืน ถนนนี้กำลังดูแลใคร',
      pullLine: 'อาหารพาคนมา แต่สถาบันดูแลคนทำให้เห็นว่าเยาวราชมีหน้าที่ต่อผู้ใช้พื้นที่ก่อนผู้มาเยือน',
      chapters: [
        { kicker: 'การดูแลมาก่อนการชม', title: 'เริ่มจากสถาบันที่ไม่ใช่สถานที่ท่องเที่ยว', claimIds: ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity'], respectNote: 'อยู่ในพื้นที่สาธารณะ ไม่ถ่ายผู้ใช้บริการ และไม่กีดขวางทางเข้าออก' },
        { kicker: 'การเรียนรู้กับทางที่ยังไม่ครบ', title: 'ศูนย์ประวัติศาสตร์มีตำแหน่ง แต่ทางต่อยังต้องตรวจ', claimIds: ['yao-claim-museum-location', 'yao-claim-traimit-arrival', 'yao-claim-wat-mangkon-access'], respectNote: 'ให้พิธี ผู้สักการะ และคนที่กำลังผ่านมาก่อนลำดับของผู้มาเยือน' },
        { kicker: 'ถนนค้าและข้อมูลมีวันที่', title: 'แปลงนามไม่ใช่ประตูสู่ลิสต์ร้านถาวร', claimIds: ['yao-claim-plaengnam', 'yao-claim-history-frame', 'yao-claim-nextgen', 'yao-claim-tat-dated'], respectNote: 'ถามก่อนถ่ายร้านหรือคน ยืนพ้นแนวส่งของ และยอมให้ร้านหรือการแสดงไม่เกิด' },
      ],
      honestNote: 'ข้อมูลที่เปิดได้แยกตัวตนสถาบัน ถนน และข้อมูลอาหาร แต่ไม่ได้บอกเวลาเปิดของทุกแห่ง ทางข้ามต่อเนื่อง หรือร้านที่เปิดในวันมา เลือกหนึ่งจุดและตรวจต้นทางกับทางกลับ',
      aftertaste: 'เยาวราชจึงไม่เหลือเพียงแสงและอาหาร แต่เป็นพื้นที่ที่การรักษา ศรัทธา ความรู้ และงานค้าขายแบ่งเวลาให้กัน',
      noticing: [
        ['สถาบันประกาศหน้าที่ของตนเอง', 'มูลนิธิเทียนฟ้าพูดถึงการรักษาและหลักไม่แบ่งแยก ไม่ใช่ประสบการณ์ท่องเที่ยว', ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity']],
        ['ศูนย์ประวัติศาสตร์อยู่บนชั้นสอง', 'ตำแหน่งในเอกสารเมืองช่วยระบุตัวตน แต่ต้องตรวจเวลาและการเข้าถึงกับผู้ดูแล', ['yao-claim-museum-location']],
        ['หนึ่งร้อยเมตรมีชื่อของตัวเอง', 'ถนนแปลงนามเชื่อมสองถนนใหญ่และมีประวัติการค้าของตน', ['yao-claim-plaengnam']],
        ['สถานีกับท่าเรือไม่ใช่ทางไร้ขั้น', 'ข้อมูลเชื่อมต่อยังไม่ตอบทางข้าม พื้นผิว และทางกลับ', ['yao-claim-wat-mangkon-access', 'yao-claim-traimit-arrival']],
        ['รายชื่อห้าร้านของ ททท. มีวันที่', 'ใช้เป็นจุดค้นจากวันที่ 9 มกราคม 2563 ไม่ใช่ข้อมูลว่าร้านเปิดหรือคิวเหมือนเดิม', ['yao-claim-tat-dated']],
        ['เรื่องคนรุ่นใหม่เป็นเรื่องของผู้ร่วมรายการบางคน', 'อย่าใช้ตัวอย่างปี 2565 แทนผู้ประกอบการทั้งย่าน', ['yao-claim-nextgen']],
      ],
      respect: [
        ['การรักษาไม่ใช่ฉาก', 'งดถ่ายผู้ป่วยและไม่บังทางบริการ', ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity']],
        ['พิธีมีจังหวะของตนเอง', 'ลดเสียง แต่งกายเหมาะสม และอ่านกติกาปัจจุบัน', ['yao-claim-museum-location']],
        ['งานค้าขายต้องไหลได้', 'ยืนพ้นทางส่งของ ถามก่อนถ่าย และไม่ขอให้ร้านจัดภาพ', ['yao-claim-plaengnam', 'yao-claim-tat-dated']],
      ],
      localSupport: [
        ['กิจการที่เปิดจริง', 'ซื้อจากสิ่งที่มีในวันนั้นโดยไม่ให้ร้านรับบทแทนทั้งย่าน', ['yao-claim-tat-dated']],
        ['พื้นที่ศาสนา', 'ปฏิบัติตามกติกาและไม่วางตัวระหว่างผู้สักการะกับสิ่งที่เคารพ', ['yao-claim-museum-location']],
        ['สถาบันดูแลคน', 'การสนับสนุนเริ่มจากการไม่รบกวนผู้ใช้บริการ', ['yao-claim-thianfah-charity']],
      ],
      localEconomyNote: 'บทความอาหารใช้เริ่มค้นได้ แต่ไม่มีข้อมูลธุรกรรมครบพอจัดอันดับร้านหรือบอกสถานะวันนี้',
      faqs: [
        ['ถ้าไม่เริ่มด้วยอาหาร ควรเริ่มตรงไหน?', 'เลือกมูลนิธิเทียนฟ้าจากขอบสาธารณะ หรือศูนย์ประวัติศาสตร์ที่วัดไตรมิตร แล้วตรวจเวลาและกติกาก่อน', ['yao-claim-thianfah-charity', 'yao-claim-museum-location']],
        ['ศูนย์ประวัติศาสตร์อยู่ที่ไหน?', 'เอกสารกรุงเทพมหานครระบุชั้นสองของพระมหามณฑปวัดไตรมิตร', ['yao-claim-museum-location']],
        ['มีการแสดงเปิดหมวกทุกวันไหม?', 'กรุงเทพมหานครระบุจุดสำหรับจองแสดงเปิดหมวกและถ่ายทำในย่าน แต่การมีจุดจองไม่ได้แปลว่าจะมีการแสดงในวันที่ไป', ['yao-claim-performance-space']],
        ['ใช้รายชื่อจากบทความ ททท. ได้ไหม?', 'ใช้เป็นจุดค้นได้ แต่ต้องตรวจสถานะ เวลา คิว และราคาโดยตรง เพราะบทความลงวันที่ 9 มกราคม 2563', ['yao-claim-tat-dated']],
        ['เดินต่อจาก MRT หรือท่าเรือได้ไร้ขั้นไหม?', 'ข้อมูลที่พบไม่บอกว่าทางต่อเนื่อง ต้องดูทางออก ทางข้าม พื้นผิว และทางกลับจริง', ['yao-claim-wat-mangkon-access', 'yao-claim-traimit-arrival']],
      ],
      limitations: ['ไม่มีเส้นทางต้นทางถึงปลายทางที่ตรวจครบ', 'เวลาเปิด ร้าน และการแสดงต้องตรวจใหม่', 'พื้นที่รักษาพยาบาลและศาสนามีผู้ใช้หลักของตน'],
    },
    en: {
      scopeNote: 'This page reads Yaowarat (เยาวราช) through care, memory, worship, a trading street and dated food records. It is not a boundary for all of Chinatown or a portrait of every business.',
      truthStatement: 'Before Yaowarat becomes night-time light, it works through care, learning, trade and worship.',
      quickAnswer: 'Best for a reader willing to choose one institution or short street and check its current hours and approach. It is not a famous-shop sweep or a step-free connection among hospital, temple, market and station.',
      goodFor: 'Readers who want to understand care, memory, worship and trading work before making a food decision.',
      lessIdealFor: 'Anyone needing a guaranteed shop list, a fully checked continuous path or permission to treat medical and religious space as scenery.',
      friction: 'Traffic, crossings, crowding, hours and etiquette differ by institution. Choose one destination and check the return yourself.',
      headline: 'Before the night lights, whom is this street caring for?',
      pullLine: 'Food brings visitors, but institutions of care show that Yaowarat serves people already using the area first.',
      chapters: [
        { kicker: 'Care before looking', title: 'Begin with an institution that is not an attraction', claimIds: ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity'], respectNote: 'Remain in public space, do not photograph service users and keep entrances clear.' },
        { kicker: 'Learning and an incomplete connection', title: 'The history centre has a location; the onward path still needs checking', claimIds: ['yao-claim-museum-location', 'yao-claim-traimit-arrival', 'yao-claim-wat-mangkon-access'], respectNote: 'Let ceremonies, worshippers and people passing come before a visitor sequence.' },
        { kicker: 'Trade and dated records', title: 'Plaeng Nam is not a doorway to a permanent shop list', claimIds: ['yao-claim-plaengnam', 'yao-claim-history-frame', 'yao-claim-nextgen', 'yao-claim-tat-dated'], respectNote: 'Ask before photographing a shop or person, stay out of deliveries and allow a stall or performance to be absent.' },
      ],
      honestNote: 'The sources distinguish institutions, a road and dated food information; they do not establish every opening hour, a continuous crossing or the shops operating on the day. Choose one destination and check both arrival and return.',
      aftertaste: 'Yaowarat becomes more than light and food: care, faith, knowledge and trading work share its time.',
      noticing: [
        ['An institution states its own purpose', 'Thian Fah Foundation (มูลนิธิเทียนฟ้า) describes care and non-discrimination, not a visitor experience.', ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity']],
        ['The history centre is on a second floor', 'The city document identifies the place, while current hours and access still belong to the steward.', ['yao-claim-museum-location']],
        ['A short road has its own name', 'Plaeng Nam Road (ถนนแปลงนาม) connects two larger roads and carries its own trading history.', ['yao-claim-plaengnam']],
        ['A station and pier do not make a step-free path', 'Connection information does not answer crossings, surfaces or the return.', ['yao-claim-wat-mangkon-access', 'yao-claim-traimit-arrival']],
        ['The TAT five-stall list has a date', 'Use the 9 January 2020 list to search, not to promise that a stall is open or unchanged.', ['yao-claim-tat-dated']],
        ['Younger-operator stories belong to selected participants', 'Do not let a 2022 programme represent every operator in the area.', ['yao-claim-nextgen']],
      ],
      respect: [
        ['Care is not scenery', 'Do not photograph patients or block access to services.', ['yao-claim-thianfah-charity', 'yao-claim-thianfah-dignity']],
        ['Ceremony keeps its own time', 'Lower your voice, dress appropriately and read current rules.', ['yao-claim-museum-location']],
        ['Trading work must keep moving', 'Stay clear of deliveries, ask before photographs and never request a staged scene.', ['yao-claim-plaengnam', 'yao-claim-tat-dated']],
      ],
      localSupport: [
        ['A business that is actually open', 'Buy what is present without asking one shop to represent all of Yaowarat.', ['yao-claim-tat-dated']],
        ['Religious space', 'Follow the rules and do not stand between worshippers and what they honour.', ['yao-claim-museum-location']],
        ['An institution of care', 'Support begins by not disrupting service users.', ['yao-claim-thianfah-charity']],
      ],
      localEconomyNote: 'A food article can start a search, but no transaction record here is complete enough to rank shops or establish present operation.',
      faqs: [
        ['Where can I begin without beginning with food?', 'Choose the public edge of Thian Fah Foundation (มูลนิธิเทียนฟ้า) or the history centre at Wat Traimit (วัดไตรมิตร), then check hours and rules.', ['yao-claim-thianfah-charity', 'yao-claim-museum-location']],
        ['Where is the history centre?', 'The Bangkok document places it on the second floor of the Phra Maha Mondop at Wat Traimit (วัดไตรมิตรวิทยาราม).', ['yao-claim-museum-location']],
        ['Is there busking every day?', 'Bangkok lists bookable busking and filming points in Yaowarat, but a bookable point does not mean a performance will occur on a particular day.', ['yao-claim-performance-space']],
        ['Can I use the TAT list?', 'Use the dated 9 January 2020 article as a search lead, then check status, hours, queue and price directly.', ['yao-claim-tat-dated']],
        ['Is the connection from MRT or the pier step-free?', 'The sources do not establish that. Check the exit, crossings, surface and return in person.', ['yao-claim-wat-mangkon-access', 'yao-claim-traimit-arrival']],
      ],
      limitations: ['No end-to-end path has been checked.', 'Hours, stalls and performances need a new check.', 'Medical and religious places have primary users of their own.'],
    },
  },
})

const readerQuality = Object.freeze({
  [ids.bang]: {
    assessment: 'source_limited_reader_page',
    confidence: 'medium',
    strengthsTh: ['มีแกนเรื่องจากการรักษาอาคารโดยคนในพื้นที่', 'แยกอดีต เหตุการณ์ชั่วคราว และข้อมูลที่ผู้ดูแลระบุในปัจจุบัน', 'ไม่เปลี่ยนบ้านหรือความทรงจำของงานให้เป็นจุดเข้าชม'],
    gaps: [
      { code: 'path_unknown', severity: 'high', status: 'open', descriptionTh: 'ทางข้าม พื้นผิว และทางกลับระหว่างสถานที่ยังไม่รู้ครบ', riskTh: 'อาจไม่เหมาะกับคนใช้รถเข็นหรือคนที่เดินได้จำกัด', neededEvidenceTh: 'ข้อมูลทางเข้าและการเดินต่อที่มีวันที่ พร้อมทางกลับ' },
      { code: 'current_activity_unknown', severity: 'medium', status: 'open', descriptionTh: 'บ้านดนตรี งานฝีมือ ตลาด และกิจกรรมไม่ได้มีตารางปัจจุบันร่วมกัน', riskTh: 'อาจไปแล้วไม่พบกิจกรรมหรือรบกวนบ้าน', neededEvidenceTh: 'ประกาศจากผู้ดูแลหรือคำตอบที่เจ้าของยินดีให้ใช้' },
    ],
    nextActionsTh: ['เลือกหนึ่งจุดที่มีผู้ดูแลชัดเจน', 'ดูเวลา ทางเข้า และทางกลับใกล้วันมา', 'จบที่ขอบสาธารณะเมื่อไม่มีคำเชิญให้เข้า'],
    indexedPublicationBlocked: true,
  },
  [ids.yao]: {
    assessment: 'source_limited_reader_page',
    confidence: 'medium',
    strengthsTh: ['เริ่มจากการดูแลคนและความรู้ ไม่ใช่รายชื่อร้าน', 'แยกพื้นที่รักษาพยาบาล ศาสนา และการค้าออกจากกัน', 'เก็บวันที่ของบทความอาหารและเรื่องผู้ประกอบการไว้ชัดเจน'],
    gaps: [
      { code: 'current_operation_unknown', severity: 'high', status: 'open', descriptionTh: 'เวลาเปิด ร้าน คิว และการแสดงเปลี่ยนได้และยังไม่มีข้อมูลวันเดียวกัน', riskTh: 'แผนอาจล้มเหลวหรือทำให้คนไปรวมที่กิจการเดียว', neededEvidenceTh: 'หน้าผู้ดูแลหรือเจ้าของใกล้วันมา' },
      { code: 'path_unknown', severity: 'high', status: 'open', descriptionTh: 'ทางออก ทางข้าม พื้นผิว และทางกลับยังไม่รู้ครบทั้งช่วง', riskTh: 'กระทบคนไม่ใช้รถ คนเดินช้า และผู้ใช้รถเข็น', neededEvidenceTh: 'ข้อมูลเส้นสั้นที่มีทางยุติและทางกลับ' },
    ],
    nextActionsTh: ['เลือกหนึ่งสถาบันหรือถนนย่อย', 'ดูเวลา กติกา ทางข้าม และทางกลับ', 'ใช้รายชื่ออาหารเป็นคำค้น ไม่ใช่คำสัญญา'],
    indexedPublicationBlocked: true,
  },
  [ids.pran]: {
    assessment: 'field_verification_required',
    confidence: 'medium',
    strengthsTh: ['แยกชื่อตลาดที่ซ้อนกันแทนการรวมเป็นจุดเดียว', 'เก็บวันที่ของงานทางเท้าและการย้ายผู้ค้า', 'บอกความเสี่ยงทางข้ามโดยไม่สรุปว่าสภาพวันนี้เหมือนเดิม'],
    gaps: [
      { code: 'market_identity_unknown', severity: 'high', status: 'open', descriptionTh: 'ป้าย ทางเข้า และผู้ดูแลของตลาดหลายชื่อยังไม่ตรงกัน', riskTh: 'อาจไปผิดพื้นที่หรือกีดขวางทางทำงาน', neededEvidenceTh: 'ป้าย ทางเข้า และคำตอบจากผู้ดูแลแต่ละแห่งที่มีวันที่' },
      { code: 'crossing_unknown', severity: 'high', status: 'open', descriptionTh: 'รายงานความขัดแย้งบนทางข้ามเป็นข้อมูลจากช่วงศึกษา', riskTh: 'ยังใช้บอกความง่ายหรือความปลอดภัยวันนี้ไม่ได้', neededEvidenceTh: 'สภาพทางข้าม พื้นผิว ทางลาด และจุดกลับตัวอย่างน้อยสองช่วงเวลา' },
    ],
    nextActionsTh: ['อ่านป้ายและแยกทางเข้าแต่ละตลาด', 'ดูทางข้ามสองช่วงเวลา', 'ถามผู้ดูแลโดยไม่เก็บข้อมูลส่วนบุคคล'],
    indexedPublicationBlocked: true,
  },
  [ids.kao]: {
    assessment: 'entity_resolution_required',
    confidence: 'medium',
    strengthsTh: ['แยกพื้นที่สวนสัตว์ดุสิตเดิมออกจากโครงการคลอง 6', 'ใช้กาลอดีตกับสถานที่ที่ปิดแล้ว', 'เก็บคำว่า “คาดว่า” ไว้กับกำหนดของโครงการใหม่'],
    gaps: [
      { code: 'current_steward_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่รู้ชื่อ การใช้พื้นที่ และเงื่อนไขเข้าถึงที่ผู้ดูแลพื้นที่เดิมใช้ในปัจจุบัน', riskTh: 'อาจเรียกผิดหรือชวนคนไปพื้นที่ที่ไม่เปิด', neededEvidenceTh: 'หน้าหรือคำตอบที่มีวันที่จากผู้ดูแลพื้นที่กรุงเทพฯ' },
      { code: 'public_access_unknown', severity: 'high', status: 'open', descriptionTh: 'ยังไม่รู้ว่าส่วนใดเข้าถึงได้ ทางเข้าอยู่ตรงไหน และมีกติกาใด', riskTh: 'ชื่อในความทรงจำอาจถูกเข้าใจเป็นสถานที่เปิด', neededEvidenceTh: 'ป้าย ทางเข้า และเงื่อนไขปัจจุบันจากผู้ดูแล' },
    ],
    nextActionsTh: ['ขอข้อมูลจากผู้ดูแลพื้นที่เดิม', 'เก็บกรุงเทพฯ กับคลอง 6 เป็นคนละสถานที่เสมอ', 'ยังไม่วางแผนเดินทางจากชื่อเขาดินเพียงอย่างเดียว'],
    indexedPublicationBlocked: true,
  },
})

const primaryAudiences = Object.freeze({
  [ids.bang]: ['นักเดินทางอิสระที่อยากเข้าใจการรักษาอาคารและเมืองเก่าโดยไม่รบกวนบ้าน', 'คนไม่ใช้รถหรือมีข้อจำกัดการเดินที่ต้องรู้ว่าทางต่อยังไม่ครบ'],
  [ids.yao]: ['นักเดินทางอิสระที่อยากเห็นเยาวราชผ่านการดูแล ศรัทธา ความรู้ และงานค้า', 'คนไม่ใช้รถหรือมีข้อจำกัดการเดินที่ต้องเลือกจุดเดียวและตรวจทางกลับ'],
  [ids.pran]: ['ผู้อ่านที่ต้องการแยกตลาดพรานนก ตลาดบางกอกน้อย และแสงศึกษาให้ถูกก่อนตัดสินใจ', 'คนเดิน คนใช้รถเข็น และคนไม่ใช้รถที่ต้องรู้ว่าทางข้ามยังต้องดูจริง'],
  [ids.kao]: ['ผู้อ่านที่ต้องการแยกสวนสัตว์ดุสิตเดิมออกจากโครงการสวนสัตว์ใหม่คลอง 6', 'คนที่ไม่ควรถูกชวนไปพื้นที่เดิมจนกว่าจะรู้ผู้ดูแล ทางเข้า และเงื่อนไขปัจจุบัน'],
})

const evidenceFor = (claimIds, claimById) => ({
  claimIds: unique(claimIds),
  sourceIds: unique(claimIds.flatMap((claimId) => (claimById.get(claimId)?.support || []).map((row) => row.sourceId))),
})

const bindingMaps = (bindings, status) => ({
  claimRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.sourceIds])),
  evidenceStatus: Object.fromEntries(Object.keys(bindings).map((field) => [field, status])),
})

const joinClaimText = (claimIds, claimTextById) => claimIds.map((claimId) => claimTextById.get(claimId)).join(' ')

const buildSourceModules = ({ reader, claims, language }) => {
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const claimTextById = new Map(claims.map((row) => [row.claimId, language === 'en' ? claimEnglish[row.localeId]?.[row.claimId] : row.publicWording]))
  const allIds = claims.map((row) => row.claimId)
  const chapters = reader.chapters.map((chapter, index) => {
    const bound = evidenceFor(chapter.claimIds, claimById)
    return {
      chapterId: `${claims[0].claimId.split('-claim-')[0]}-scene-${index + 1}`,
      kicker: chapter.kicker,
      title: chapter.title,
      body: joinClaimText(chapter.claimIds, claimTextById),
      ...bound,
      respectNote: chapter.respectNote,
    }
  })
  const scopeBound = evidenceFor([allIds[0], allIds.at(-1)], claimById)
  const truthBound = evidenceFor([allIds[0], allIds[1]], claimById)
  const quickBound = evidenceFor([allIds[4], allIds[5], allIds.at(-1)], claimById)
  const goodBound = evidenceFor([allIds[0], allIds[2], allIds[3]], claimById)
  const lessBound = evidenceFor([allIds[4], allIds[5], allIds.at(-1)], claimById)
  const frictionBound = evidenceFor([allIds[4], allIds[5], allIds[8] || allIds.at(-1)], claimById)
  const rowFromTuple = ([title, detail, claimIds], prefix, index) => ({
    [`${prefix}Id`]: `${claims[0].claimId.split('-claim-')[0]}-${prefix}-${index + 1}`,
    title,
    ...(prefix === 'respect' ? { note: detail, guidanceStatus: 'editorial_guidance_from_bound_context' } : { detail, evidenceStatus: 'editorial_synthesis_from_bound_claims' }),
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
      paragraphs: chapters.map((chapter) => chapter.body),
      chapters,
      honestNote: reader.honestNote,
      aftertaste: reader.aftertaste,
      ...bindingMaps({ headline: truthBound, pullLine: goodBound, honestNote: frictionBound, aftertaste: scopeBound }, 'editorial_synthesis_from_bound_claims'),
    },
    routeDraft: {
      routeWithheld: true,
      title: language === 'en' ? 'No route until the full path and return are checked' : 'ยังไม่มีเส้นทางจนกว่าจะตรวจทางต่อเนื่องและทางกลับ',
      mapNote: language === 'en' ? 'Source-linked points are not a walking line.' : 'จุดข้อมูลไม่ใช่เส้นเดิน',
      arrival: language === 'en' ? 'Choose one governed destination and check its current approach.' : 'เลือกหนึ่งจุดที่มีผู้ดูแลและตรวจการมาถึงปัจจุบัน',
      timing: language === 'en' ? 'No duration is stated before access and return are known.' : 'ไม่กำหนดเวลาจนกว่าจะรู้ทางเข้าและทางกลับ',
      friction: reader.friction,
      stops: [],
      steps: [],
      ...bindingMaps({ title: frictionBound, mapNote: scopeBound, arrival: frictionBound, timing: frictionBound, friction: frictionBound }, 'withheld'),
    },
    noticingDraft: reader.noticing.map((row, index) => rowFromTuple(row, 'noticing', index)),
    comfortRespectDraft: { items: reader.respect.map((row, index) => rowFromTuple(row, 'respect', index)) },
    localSupportDraft: {
      items: reader.localSupport.map(([name, note, claimIds]) => ({ name, note, ...evidenceFor(claimIds, claimById) })),
      localEconomyNote: reader.localEconomyNote,
      ...bindingMaps({ localEconomyNote: evidenceFor([allIds[8] || allIds.at(-1)], claimById) }, 'editorial_synthesis_from_bound_claims'),
    },
    faqDrafts: reader.faqs.map(([q, a, claimIds]) => ({ q, a, ...evidenceFor(claimIds, claimById) })),
  }
}

const boundText = (text, claimIds, claimById) => ({ text, ...evidenceFor(claimIds, claimById) })

const resolutionSeeds = Object.freeze({
  [ids.pran]: {
    th: {
      known: [
        ['เอกสารศึกษาจราจรของกรุงเทพมหานครบันทึกว่าจุดตัดพรานนก–อิสรภาพเป็นทางแยกเฉียงและมีร้าน ตลาด กับที่อยู่อาศัยหนาแน่นในช่วงที่ศึกษา', ['pran-claim-intersection']],
        ['ประกาศสำนักงานเขตบางกอกน้อยวันที่ 4 มกราคม 2568 ระบุการยกเลิกจุดผ่อนผันหน้าตลาดพรานนกและแสงศึกษาในบริบทงานปรับปรุงทางเท้า', ['pran-claim-space-cancelled']],
        ['ข่าวประชาสัมพันธ์กรุงเทพมหานครปี 2567 ระบุผู้ค้าที่ขึ้นทะเบียน 181 รายและกล่าวถึงการย้ายบางส่วนเข้าไปในพื้นที่ตลาดพรานนกกับตลาดบางกอกน้อย', ['pran-claim-vendors-181']],
        ['สารคดี Thai PBS ปี 2559 ใช้ชื่อ “ตลาดพรานนก” กับเรื่องของตลาดบางกอกน้อย ขณะที่ประกาศกรุงเทพมหานครรุ่นใหม่กล่าวถึงตลาดพรานนกและตลาดบางกอกน้อยแยกกัน', ['pran-claim-market-name-conflict']],
        ['คู่มือพื้นที่ของพิพิธภัณฑ์ศิริราชอธิบายกิจกรรมตลาดทั้งสองด้านของแยก แต่ข้อมูลนั้นเก่าเกินกว่าจะใช้บอกเวลาเปิดหรือผังแผงปัจจุบัน', ['pran-claim-market-both-sides']],
        ['สารคดี Thai PBS ปี 2559 อธิบายระบบค้าส่งและค้าปลีกเนื้อในเรื่องตลาดพรานนก/บางกอกน้อยตามช่วงเวลานั้น พร้อมกล่าวถึงการย้ายของผู้ค้าบางส่วน จึงใช้ได้เฉพาะเป็นประวัติการทำงาน ไม่ได้บอกโครงสร้างการค้าหรือกิจการปัจจุบัน', ['pran-claim-meat-history-dated']],
      ],
      safeUse: [['รายงานเดียวกันบันทึกการจอดรถจักรยานยนต์กีดขวางทางข้ามและการฝ่าฝืนสัญญาณในช่วงสำรวจ จึงยังไม่ควรเขียนว่าข้ามถนนง่ายหรือปลอดภัย', ['pran-claim-crossing-conflict']]],
      questions: [
        ['อ่านป้ายและแยกทางเข้าตลาดพรานนก ตลาดบางกอกน้อย และแสงศึกษาออกจากกัน', ['pran-claim-market-name-conflict', 'pran-claim-space-cancelled']],
        ['ตรวจทางข้าม สัญญาณ สิ่งกีดขวาง พื้นผิว ทางลาด และจุดกลับตัวอย่างน้อยสองช่วงเวลา', ['pran-claim-intersection', 'pran-claim-crossing-conflict']],
        ['สอบถามผู้ดูแลเรื่องขอบงานทางเท้าและตำแหน่งผู้ค้าหลังการย้าย โดยไม่บันทึกข้อมูลส่วนบุคคล', ['pran-claim-space-cancelled', 'pran-claim-vendors-181']],
        ['ขอความยินยอมก่อนใช้บุคคล งานขาย หรือเด็กนักเรียนเป็นแกนเรื่องหรือภาพ', ['pran-claim-vendors-181']],
      ],
      next: ['สำรวจจุดต่อจุดพร้อมป้าย เวลา พื้นผิว ผู้ดูแล และทางกลับ แล้วจึงตัดสินว่าชื่อใดเป็นแกนและส่วนใดเขียนเป็นคำแนะนำได้', ['pran-claim-intersection', 'pran-claim-crossing-conflict', 'pran-claim-market-name-conflict']],
    },
    en: {
      known: [
        ['A Bangkok traffic study describes the Pran Nok–Itsaraphap intersection (แยกพรานนก–อิสรภาพ) as skewed, with dense shops, markets and housing during the study period.', ['pran-claim-intersection']],
        ['A Bangkok Noi District notice dated 4 January 2025 records cancellation of designated trading spaces in front of Pran Nok Market (ตลาดพรานนก) and Saeng Sueksa (แสงศึกษา) in the context of footpath works.', ['pran-claim-space-cancelled']],
        ['A 2024 Bangkok report counted 181 registered vendors in the reported programme and said some were being moved into Pran Nok Market and Bangkok Noi Market (ตลาดบางกอกน้อย).', ['pran-claim-vendors-181']],
        ['A 2016 Thai PBS documentary uses “Pran Nok Market” for a Bangkok Noi Market story, while the newer Bangkok notice names the two markets separately.', ['pran-claim-market-name-conflict']],
        ['A Siriraj Museum guide describes market activity on both sides of the intersection, but it is too old to establish current hours or stall layout.', ['pran-claim-market-both-sides']],
        ['A 2016 Thai PBS documentary describes a meat wholesale-and-retail system and earlier trader movement in its Pran Nok/Bangkok Noi market story. That dated work history does not establish today’s market identity, vendors or trading structure.', ['pran-claim-meat-history-dated']],
      ],
      safeUse: [['The traffic study recorded motorcycles obstructing crossings and signal violations during its observations, so it does not support calling the crossing easy or safe today.', ['pran-claim-crossing-conflict']]],
      questions: [
        ['Read the signs and keep the entrances to Pran Nok Market, Bangkok Noi Market and Saeng Sueksa distinct.', ['pran-claim-market-name-conflict', 'pran-claim-space-cancelled']],
        ['Check crossings, signals, obstructions, surfaces, ramps and turn-back points at two times.', ['pran-claim-intersection', 'pran-claim-crossing-conflict']],
        ['Ask the relevant stewards about the footpath works and post-move vendor locations without recording personal data.', ['pran-claim-space-cancelled', 'pran-claim-vendors-181']],
        ['Seek consent before making a person, selling activity or schoolchild central to a story or image.', ['pran-claim-vendors-181']],
      ],
      next: ['Survey point by point with signs, time, surface, steward and return path before choosing a market name or writing visitor guidance.', ['pran-claim-intersection', 'pran-claim-crossing-conflict', 'pran-claim-market-name-conflict']],
    },
  },
  [ids.kao]: {
    th: {
      label: ['ข้อมูลกำกับหมวดภาพ Wikimedia Commons ระบุว่าสวนสัตว์ดุสิตเดิมปิดวันที่ 30 กันยายน 2561 ชื่อ “เขาดิน” ในหน้านี้จึงหมายถึงสถานที่ในอดีต ไม่ใช่สวนสัตว์ที่เปิดอยู่ในกรุงเทพฯ', ['kao-claim-closure']],
      reason: ['โครงการสวนสัตว์ใหม่อยู่คลอง 6 จังหวัดปทุมธานี เป็นคนละพื้นที่กับสวนสัตว์ดุสิตเดิมในกรุงเทพฯ', ['kao-claim-newzoo-separate']],
      known: [
        ['องค์การสวนสัตว์ระบุว่าเขาดินวนาเริ่มสร้างเป็นสวนพฤกษชาติส่วนพระองค์ใน พ.ศ. 2438 ก่อนเทศบาลนครกรุงเทพเปิดสวนสัตว์ดุสิตเมื่อ 18 มีนาคม พ.ศ. 2481', ['kao-claim-history']],
        ['กรมประชาสัมพันธ์อธิบายโครงการสวนสัตว์ใหม่ขนาด 300 ไร่ที่คลอง 6 ปทุมธานีว่าเป็นพื้นที่ทดแทนสวนสัตว์ดุสิตเดิมขนาด 118 ไร่ ซึ่งเป็นคนละสถานที่กับพื้นที่ในกรุงเทพฯ', ['kao-claim-newzoo-separate']],
        ['ข่าวความคืบหน้าปี 2568 ระบุว่าโครงการคลอง 6 อยู่ที่ร้อยละ 46 และคาดว่าจะเปิดบางส่วนใน พ.ศ. 2570 จึงยังเป็นเพียงกำหนดคาดการณ์ ไม่ใช่วันเปิดจริง', ['kao-claim-forecast']],
      ],
      questions: [
        ['ผู้ดูแลปัจจุบันใช้ชื่อทางการและนิยามการใช้พื้นที่เดิมว่าอย่างไร', ['kao-claim-closure']],
        ['พื้นที่ใดเปิดให้สาธารณะเข้าถึงภายใต้เงื่อนไขและวันที่ใด', ['kao-claim-closure']],
        ['ป้าย ทางเข้า และกติกาถ่ายภาพปัจจุบันเป็นอย่างไร', ['kao-claim-closure']],
        ['จะเล่าความทรงจำของสวนสัตว์เดิมโดยไม่ปะปนกับโครงการคลอง 6 ได้อย่างไร', ['kao-claim-history', 'kao-claim-newzoo-separate']],
      ],
      next: ['ขอข้อมูลที่มีวันที่จากผู้ดูแลพื้นที่กรุงเทพฯ แล้วตรวจชื่อ การใช้พื้นที่ ทางเข้า และกติกาก่อนพิจารณาคำแนะนำการมา', ['kao-claim-closure', 'kao-claim-newzoo-separate']],
    },
    en: {
      label: ['Here, Kao Din (เขาดิน) means the former Dusit Zoo (สวนสัตว์ดุสิต) site in Bangkok; category metadata records that the zoo closed on 30 September 2018.', ['kao-claim-closure']],
      reason: ['The replacement zoo project is at Khlong 6 (คลอง 6), Pathum Thani, and is geographically separate from the former Bangkok site.', ['kao-claim-newzoo-separate']],
      known: [
        ['The Zoo Organization of Thailand says Khao Din Wana (เขาดินวนา) began as a private botanical garden in 1895 before Bangkok municipality opened Dusit Zoo on 18 March 1938.', ['kao-claim-history']],
        ['Thailand’s Public Relations Department describes the 300-rai Khlong 6 project as a replacement for the former 118-rai Dusit Zoo.', ['kao-claim-newzoo-separate']],
        ['A 2025 report put construction at 46 percent and forecast partial opening in 2027; that remains a forecast.', ['kao-claim-forecast']],
      ],
      questions: [
        ['What official name and use does the current Bangkok-site steward state?', ['kao-claim-closure']],
        ['Which parts, if any, are publicly accessible, under what dated conditions?', ['kao-claim-closure']],
        ['What current signs, entrances and photography rules apply?', ['kao-claim-closure']],
        ['How should the former-zoo memory be told without mixing it with the Khlong 6 project?', ['kao-claim-history', 'kao-claim-newzoo-separate']],
      ],
      next: ['Obtain dated information from the Bangkok-site steward and check the name, use, entrance and rules before considering visitor guidance.', ['kao-claim-closure', 'kao-claim-newzoo-separate']],
    },
  },
})

const buildResolutionSeed = ({ localeId, language, claims }) => {
  const definition = resolutionSeeds[localeId]?.[language]
  if (!definition) throw new Error(`${localeId}: B2 resolution localization missing`)
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  if (localeId === ids.pran) {
    return {
      knownTitle: language === 'en' ? 'What the documents establish' : 'สิ่งที่เอกสารระบุ',
      known: definition.known.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
      safeTitle: language === 'en' ? 'What not to assume' : 'สิ่งที่ยังไม่ควรสรุป',
      safeUse: definition.safeUse.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
      questionTitle: language === 'en' ? 'What to check on site' : 'สิ่งที่ต้องตรวจในพื้นที่',
      questions: definition.questions.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
      nextAction: boundText(definition.next[0], definition.next[1], claimById),
    }
  }
  return {
    label: boundText(definition.label[0], definition.label[1], claimById),
    reason: boundText(definition.reason[0], definition.reason[1], claimById),
    knownTitle: language === 'en' ? 'What is established' : 'สิ่งที่กล่าวได้ตอนนี้',
    known: definition.known.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
    questionTitle: language === 'en' ? 'Questions for the current steward' : 'คำถามสำหรับผู้ดูแลปัจจุบัน',
    questions: definition.questions.map(([text, claimIds]) => boundText(text, claimIds, claimById)),
    nextAction: boundText(definition.next[0], definition.next[1], claimById),
  }
}

export function localizeB2CoreSourceNote({ localeId, sourceId, fallback }) {
  const row = sourceNotes[localeId]?.[sourceId]
  return row ? { th: row[0], en: row[1] } : fallback
}

export function buildB2CoreEnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  if (!coreIdSet.has(localeId)) return null
  const expectedIds = Object.keys(claimEnglish[localeId]).sort()
  const actualIds = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(expectedIds) !== JSON.stringify(actualIds)) {
    throw new Error(`${localeId}: B2 English claim parity mismatch`)
  }
  const localizedClaims = mappedClaims.map((row) => ({ ...row, localeId }))
  const claimTranslations = localizedClaims.map((row) => ({
    claimId: row.claimId,
    text: claimEnglish[localeId][row.claimId],
    sourceIds: unique(row.support.map((support) => support.sourceId)),
  }))
  if (thaiBody.kind === 'source_limited_planning_draft') {
    const reader = sourceReaders[localeId]?.en
    if (!reader) throw new Error(`${localeId}: B2 English source reader missing`)
    return {
      schemaVersion: 'citywiki-reader-localization-v1',
      language: 'en',
      claimTranslations,
      supportedModules: buildSourceModules({ reader, claims: localizedClaims, language: 'en' }),
      limitations: reader.limitations,
    }
  }
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations,
    publicSeed: buildResolutionSeed({ localeId, language: 'en', claims: localizedClaims }),
  }
}

export function remediateB2CoreSpec({
  spec,
  geometryDiscovery,
  makeReceiptBundle,
  standardPlatformReceipts,
  platformReceipt,
}) {
  if (!coreIdSet.has(spec.locale.id)) return spec
  const output = structuredClone(spec)
  output.sources = output.sources.map((row) => ({ ...row, receiptOrigin: 'saved_canonical_opening_2026-08-09' }))
  output.claimProjectionPolicy = 'all_publishable_claims'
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
      rejectionReason: `${row.displayName || row.candidateId} (${row.spatial.containmentRelation}) supplied search keywords only; map presence cannot establish identity, history, operation, access, boundary or consensus.`,
      candidateIds: [],
      claimIds: [],
      receiptOrigin: 'geometry_ring_poi_discovery_2026-08-10',
    })),
    outcome: `Opened ${geometryRows.length} geometry-ring POI records and retained names, categories, operators and addresses as search leads only; zero map rows became claims, sources or route anchors.`,
    roundId: 'R3',
  })
  const platformReceipts = standardPlatformReceipts(`${output.locale.nameTh} ${output.locale.nameEn}`, {
    google: 'Discovery attempt only; no map review, hours, identity, route or boundary statement was promoted.',
    wongnai: 'Review-platform results did not govern current operation or whole-place meaning.',
    michelin: 'Editorial discovery did not establish current operation, route or consensus.',
    facebook: 'Dynamic or login-limited material was not promoted without an opened canonical claim source.',
    instagram: 'Visual search was discovery-only; no post text or image became factual support.',
    tiktok: 'Dynamic video results were not promoted.',
    youtube: 'Video discovery did not replace canonical authority or field evidence.',
  })
  Object.assign(output, makeReceiptBundle({
    localeId: output.locale.id,
    sources: output.sources,
    candidates: output.candidates,
    claims: output.claims,
    receipts: [...platformReceipts, geometryReceipt],
  }))
  output.legacyAttemptNotes[0].outcomeNote = 'Earlier aggregate search notes are disclosed for provenance only; exact saved canonical openings, fresh named-platform outcomes and a geometry-ring discovery receipt are represented separately at result level.'
  if (output.recommendedOutputType === 'destination_page') {
    output.candidates = output.candidates.map((row) => ({
      ...row,
      selectedAnchor: false,
      experiencePrimitive: row.evidenceStatus === 'supported',
    }))
    output.prewriting.routeSpine = {
      ...output.prewriting.routeSpine,
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'current entrances, crossings, surfaces and return are not evidenced end to end',
    }
    output.public.routeCandidateIds = []
    if (output.locale.id === ids.bang) {
      const accessClaim = output.claims.find((row) => row.claimId === 'bang-claim-park-access')
      accessClaim.publicWording = 'หน้าเดียวกันระบุการเชื่อมด้วยรถโดยสารและท่าเรือพระอาทิตย์ แต่ไม่ได้บอกว่าเส้นทางจากจุดลงถึงทุกจุดในสวนต่อเนื่องและไม่มีขั้น'
      accessClaim.atomicClaim = accessClaim.publicWording
      const routeClaim = output.claims.find((row) => row.claimId === 'bang-claim-route-context')
      routeClaim.publicWording = 'บทความของ ททท. วางพิพิธบางลำพู ป้อม และจุดชุมชนไว้ในเส้นทางวันเดียว แต่ไม่ได้บอกพื้นผิว ทางเข้า หรือทางกลับในวันนี้'
      routeClaim.atomicClaim = routeClaim.publicWording
    }
    if (output.locale.id === ids.yao) {
      const accessClaim = output.claims.find((row) => row.claimId === 'yao-claim-wat-mangkon-access')
      accessClaim.publicWording = 'หน้าพื้นที่สาธารณะของกรุงเทพมหานครอ้างถึง MRT วัดมังกร รถโดยสาร และท่าเรือราชวงศ์เป็นทางเชื่อม แต่ไม่ได้บอกว่าการเดินตลอดช่วงต่อเนื่องและไม่มีขั้น'
      accessClaim.atomicClaim = accessClaim.publicWording
      const foodClaim = output.claims.find((row) => row.claimId === 'yao-claim-tat-dated')
      foodClaim.publicWording = 'บทความของการท่องเที่ยวแห่งประเทศไทยวันที่ 9 มกราคม 2563 รวบรวมร้านสตรีทฟู้ดไว้ห้าแห่ง แต่รายการนั้นเป็นข้อมูลตามวันที่และไม่ได้บอกเวลาเปิด คิว ราคา หรือสถานะของร้านในวันนี้'
      foodClaim.atomicClaim = foodClaim.publicWording
    }
    const reader = sourceReaders[output.locale.id].th
    const claims = output.claims.map((row) => ({ ...row, localeId: output.locale.id }))
    output.public.modules = buildSourceModules({ reader, claims, language: 'th' })
    output.public.limitationsTh = reader.limitations
    output.public.media = undefined
    output.media = []
  } else {
    if (output.locale.id === ids.pran) {
      const marketClaim = output.claims.find((row) => row.claimId === 'pran-claim-market-both-sides')
      marketClaim.publicWording = 'คู่มือพื้นที่ของพิพิธภัณฑ์ศิริราชอธิบายกิจกรรมตลาดทั้งสองด้านของแยก แต่ข้อมูลนั้นเก่าเกินกว่าจะใช้บอกเวลาเปิดหรือผังแผงปัจจุบัน'
      marketClaim.atomicClaim = marketClaim.publicWording
      const meatHistoryClaim = output.claims.find((row) => row.claimId === 'pran-claim-meat-history-dated')
      meatHistoryClaim.publicWording = 'สารคดี Thai PBS ปี 2559 อธิบายระบบค้าส่งและค้าปลีกเนื้อในเรื่องตลาดพรานนก/บางกอกน้อยตามช่วงเวลานั้น พร้อมกล่าวถึงการย้ายของผู้ค้าบางส่วน จึงใช้ได้เฉพาะเป็นประวัติการทำงาน ไม่ได้บอกโครงสร้างการค้าหรือกิจการปัจจุบัน'
      meatHistoryClaim.atomicClaim = meatHistoryClaim.publicWording
    }
    if (output.locale.id === ids.kao) {
      const forecastClaim = output.claims.find((row) => row.claimId === 'kao-claim-forecast')
      forecastClaim.publicWording = 'ข่าวความคืบหน้าปี 2568 ระบุว่าโครงการคลอง 6 อยู่ที่ร้อยละ 46 และคาดว่าจะเปิดบางส่วนใน พ.ศ. 2570 จึงยังเป็นเพียงกำหนดคาดการณ์ ไม่ใช่วันเปิดจริง'
      forecastClaim.atomicClaim = forecastClaim.publicWording
    }
    const claims = output.claims.map((row) => ({ ...row, localeId: output.locale.id }))
    if (output.locale.id === ids.kao) {
      const closureClaim = output.claims.find((row) => row.claimId === 'kao-claim-closure')
      closureClaim.publicWording = 'ข้อมูลกำกับหมวดภาพ Wikimedia Commons ระบุว่าสวนสัตว์ดุสิตเดิมปิดวันที่ 30 กันยายน 2561 ชื่อ “เขาดิน” ในหน้านี้จึงหมายถึงสถานที่ในอดีต ไม่ใช่สวนสัตว์ที่เปิดอยู่ในกรุงเทพฯ'
      closureClaim.atomicClaim = closureClaim.publicWording
      claims.find((row) => row.claimId === 'kao-claim-closure').publicWording = closureClaim.publicWording
      claims.find((row) => row.claimId === 'kao-claim-closure').atomicClaim = closureClaim.atomicClaim
    }
    const seed = buildResolutionSeed({ localeId: output.locale.id, language: 'th', claims })
    output.public.publicSeed = output.locale.id === ids.pran
      ? {
          knownNowTh: seed.known,
          needsFieldCheckTh: seed.questions,
          safeUseNowTh: seed.safeUse,
          nextActionTh: seed.nextAction,
        }
      : {
          labelInDatasetTh: seed.label,
          whyResolutionMattersTh: seed.reason,
          safeToSayTh: seed.known,
          questionsToResolveTh: seed.questions,
          nextActionTh: seed.nextAction,
        }
    output.media = []
  }
  output.documentedDowngrades = unique([
    ...(output.documentedDowngrades || []),
    'zero route anchors',
    'zero published route',
    'zero duration',
    'zero itinerary CTA',
    'zero hero',
    'geometry POIs retained as discovery-only search leads',
  ])
  output.public.primaryAudienceTh = primaryAudiences[output.locale.id]
  output.public.quality = readerQuality[output.locale.id]
  output.mediaNote = 'No public image is selected; rights alone cannot replace current location, privacy and story-fit review.'
  output.mediaSelectionReview = mediaSelectionReviews[output.locale.id]
  return output
}
