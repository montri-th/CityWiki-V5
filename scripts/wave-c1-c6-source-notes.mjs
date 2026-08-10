// Reader-facing source-card selection and TH/EN notes for Waves C1 and C6.
// The complete research source ledgers remain untouched. Only these selected
// sources render as the three-to-five concise cards beneath each reader story.

const cards = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    'wang-src-siriraj-market': [
      'สองทางเข้าตลาดวังหลัง—วังหลัง 1 และซอยอรุณอมรินทร์ 22—พร้อมความสัมพันธ์กับพื้นที่ศิริราช',
      'Wang Lang Market (ตลาดวังหลัง) through its two named approaches, Wang Lang 1 (วังหลัง 1) and Arun Amarin Soi 22 (ซอยอรุณอมรินทร์ 22), beside Siriraj',
    ],
    'wang-src-siriraj-directions': [
      'ทางมาศิริราชด้วยเรือหรือรถโดยสาร พร้อมคำเตือนบนหน้าเจ้าของว่าข้อมูลการเดินทางกำลังปรับปรุง',
      'Boat and bus approaches to Siriraj (ศิริราช), with the owner page warning that its travel information is being revised',
    ],
    'wang-src-thaipbs': [
      'วังหลังผ่านผู้ค้า เจ้าของพื้นที่ทำงาน และผู้ดูแลการจอดรถในรายการปี 2563',
      'Wang Lang (วังหลัง) through vendors, a workspace owner and a parking worker in a 2020 programme',
    ],
    'wang-src-dasta-wat': [
      'วัดระฆังโฆสิตารามในฐานะศาสนสถานริมแม่น้ำที่มีจังหวะต่างจากตลาดและโรงพยาบาล',
      'Wat Rakhang Khositaram (วัดระฆังโฆสิตาราม) as a riverside religious place with a different rhythm from the market and hospital',
    ],
  },
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': {
    'yak-src-sac-community': [
      'แยกบ้านแขกในฐานะจุดตัดถนนประชาธิปก–อิสรภาพ พร้อมชื่อบ้านสมเด็จและบางไส้ไก่ที่สัมพันธ์กันแต่ไม่ใช่ชื่อเดียวกัน',
      'Yaek Ban Kaek (แยกบ้านแขก) at Prajadhipok–Itsaraphap, beside the related but distinct Ban Somdet (บ้านสมเด็จ) and Bang Sai Kai (บางไส้ไก่) names',
    ],
    'yak-src-bma-food': [
      'การตรวจแผงลอยอาหารริมบาทวิถีรอบแยกบ้านแขกตามวันที่ 15 มีนาคม 2567',
      'A dated 15 March 2024 pavement-food inspection around Yaek Ban Kaek (แยกบ้านแขก)',
    ],
    'yak-src-tat-mosque': [
      'คู่มือ Mosque Tour ของ ททท. ปี 2567 เรื่องการแต่งกายสุภาพ ความสงบ และการสอบถามล่วงหน้าเมื่อชนเทศกาลหรือวันสำคัญทางศาสนา',
      'TAT’s 2024 Mosque Tour guide on modest dress, quiet conduct and enquiring ahead when a visit coincides with a festival or religious holiday',
    ],
    'yak-src-bsru-stereotype': [
      'งานศึกษาที่บันทึกผลเสียของการเหมารวมความกลัวต่อคนมุสลิมในชุมชนบ้านสมเด็จ',
      'A study recording the harm of fear-based generalisation toward Muslim people in Ban Somdet (บ้านสมเด็จ)',
    ],
    'yak-src-mrta-closure-2026': [
      'ประกาศปิดเบี่ยงถนนประชาธิปกฝั่งแยกบ้านแขก–วงเวียนใหญ่เมื่อ 9 กรกฎาคม 2569',
      'The dated 9 July 2026 Prajadhipok Road diversion from Yaek Ban Kaek (แยกบ้านแขก) toward Wongwian Yai (วงเวียนใหญ่)',
    ],
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    'sam-src-bem-station': [
      'สถานีสามยอดตรงจุดตัดเจริญกรุง–มหาไชย และภาษาสถาปัตยกรรมร่วมสมัยที่อ้างถึงสมัยรัชกาลที่ 5',
      'Sam Yot station (สถานีสามยอด) at Charoen Krung–Maha Chai, with contemporary architecture referring to the Rama V era',
    ],
    'sam-src-bma-park': [
      'สวนรมณีนาถ ลานหน้าประตูคุกเก่า ลานสังข์สัมฤทธิ์ และเวลาที่หน้าเมืองหนึ่งหน้าระบุ',
      'Rommaninat Park (สวนรมณีนาถ), Lan Na Pratu Khuk Kao (ลานหน้าประตูคุกเก่า), Lan Sang Samrit (ลานสังข์สัมฤทธิ์) and one city-listed time',
    ],
    'sam-src-bma-greener-park': [
      'สวนรมณีนาถและเวลาอีกชุดจาก Greener Bangkok ซึ่งต่างจากหน้าเมืองอีกหน้า',
      'Rommaninat Park (สวนรมณีนาถ) and a Greener Bangkok time that differs from another city page',
    ],
    'sam-src-corrections': [
      'การย้ายวัตถุจากเรือนจำพิเศษกรุงเทพเดิมไปพิพิธภัณฑ์ราชทัณฑ์แห่งใหม่ที่นนทบุรี',
      'Objects moved from the former Bangkok Remand Prison site to the new Corrections Museum in Nonthaburi (นนทบุรี)',
    ],
    'sam-src-oldsiam': [
      'ดิ โอลด์ สยาม พลาซ่าในฐานะพื้นที่การค้าที่หน้าเจ้าของเอ่ยชื่อ',
      'The Old Siam Plaza (ดิ โอลด์ สยาม พลาซ่า) as a trading place named on its owner page',
    ],
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    'ratch-src-rsta': [
      'เครือข่ายทางเชื่อม 18 จุดของราชประสงค์และการต่อกับสถานีชิดลมตามหน้าสมาคมย่าน',
      'Ratchaprasong’s (ราชประสงค์) 18-link walkway network and Chit Lom station connection on the district-association page',
    ],
    'ratch-src-bma-study': [
      'R-Walk สองช่วงและแผ่นนำทางสำหรับผู้พิการทางสายตาที่มีเพียงบางช่วงในงานศึกษาของเมือง',
      'The two R-Walk sections and tactile paving present on only some pavement sections in a city study',
    ],
    'ratch-src-erawan': [
      'การถวายเครื่องสักการะและการรำแก้บนที่ศาลท้าวมหาพรหมเอราวัณในฐานะทั้งพิธีและงาน',
      'Offerings and hired votive dance at Erawan Shrine (ศาลท้าวมหาพรหมเอราวัณ) as both worship and work',
    ],
    'ratch-src-wat': [
      'ชื่อวัดปทุมวนารามราชวรวิหารและบริบทสถานที่จากหน้าวัด',
      'Wat Pathumwanaram Ratchaworawihan (วัดปทุมวนารามราชวรวิหาร) by name and place context on the temple page',
    ],
    'ratch-src-tat': [
      'เส้นทางแปดศาลและทางเชื่อม 18 จุดในข่าวปี 2560',
      'The eight-shrine route and 18 walkway links in a dated 2017 tourism item',
    ],
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    'satu-src-learning': [
      'ศูนย์นันทนาการวัดดอกไม้ ถนนสาธุประดิษฐ์ 58 พร้อมลานในร่มและคอร์ส 11 รายการ',
      'Wat Dokmai Recreation Centre (ศูนย์นันทนาการวัดดอกไม้) on Sathu Pradit 58, with an indoor hall and 11 listed courses',
    ],
    'satu-src-bma-brt-2026': [
      'สถานะการเดินรถ BRT ตามสัญญาบนหน้าติดตามที่อัปเดต 21 กรกฎาคม 2569',
      'BRT contract-operation status on a tracker updated 21 July 2026',
    ],
    'satu-src-brt-booklet': [
      'ชื่อสถานีวัดดอกไม้ในคู่มือเส้นทาง BRT สาทร–ราชพฤกษ์',
      'Wat Dokmai station (สถานีวัดดอกไม้) in the Sathorn–Ratchaphruek BRT guide',
    ],
    'satu-src-sidewalk': [
      'เอกสารงบประมาณกรุงเทพมหานครปี 2567 บันทึกชื่อโครงการทางเท้า ช่วงรัชดาภิเษก–พระราม 3 และวงเงิน 18,846,000 บาทเท่านั้น ไม่ได้บอกการแล้วเสร็จหรือสภาพทางปัจจุบัน',
      'Bangkok’s FY 2567 (2024) budget records the Sathu Pradit Road (ถนนสาธุประดิษฐ์) pavement-project entry, the road stretch from Ratchadaphisek Road to Rama III Road, and the 18,846,000-baht amount only; it does not establish completion or current path conditions',
    ],
    'satu-src-wikidata-wat': [
      'ชื่อวัดดอกไม้ แขวงบางโพงพาง และจุดอ้างอิงจากระเบียนสถานที่',
      'Wat Dokmai (วัดดอกไม้), Bang Phongphang subdistrict (แขวงบางโพงพาง) and its place-record reference point',
    ],
  },
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    'tha-src-bem-station': [
      'ห้าทางออกของสถานีท่าพระและอุปกรณ์ขึ้นลงที่ BEM ระบุแยกตามทางออก',
      'Tha Phra station’s (สถานีท่าพระ) five exits and BEM-listed vertical-access equipment by exit',
    ],
    'tha-src-bem-temple': [
      'วัดท่าพระในทิศทางทางออก 1 พร้อมระยะประมาณ 500 เมตรตามหน้าผู้ให้บริการ',
      'Wat Tha Phra (วัดท่าพระ) in the Exit 1 direction, with an operator-stated distance of about 500 metres',
    ],
    'tha-src-police': [
      'MRT ท่าพระ วัดท่าพระ และวัดประดู่ฉิมพลีในรายชื่อสถานที่สำคัญระดับเขตรับผิดชอบ',
      'MRT Tha Phra (MRT ท่าพระ), Wat Tha Phra (วัดท่าพระ) and Wat Pradu Chimphli (วัดประดู่ฉิมพลี) in a jurisdiction-level place list',
    ],
    'tha-src-bma-luangpho-event': [
      'ข่าวสำนักงานเขตวันที่ 15 เมษายน 2565 เรื่องนมัสการ ปิดทอง และแห่ผ้าไตรถวายหลวงพ่อเกษร',
      'A Bangkok Yai District Office item dated 15 April 2022 on worship, gold leaf and a robe procession for Luang Pho Kesorn',
    ],
  },
  '9d4e1da3-399c-4be3-a49e-60291297a750': {
    'btt-src-bma-footpath': [
      'งานจัดแนวร้าน ทางเดิน รถจักรยานยนต์ สิ่งของ และน้ำเสียบนถนนบรรทัดทองตามวันที่',
      'Dated management of shop lines, walking space, motorcycles, objects and wastewater on Banthat Thong Road (ถนนบรรทัดทอง)',
    ],
    'btt-src-chula-brand': [
      'กิจกรรม place branding วันที่ 9 กรกฎาคม 2568 ระหว่างจุฬาฯ PMCU พันธมิตรอาหาร และผู้เช่า',
      'The dated 9 July 2025 place-branding activity among Chulalongkorn University, PMCU, food partners and tenants',
    ],
    'btt-src-moc': [
      'ข้อกังวลเรื่องกำลังซื้อและต้นทุนที่ผู้ประกอบการนำเข้าสู่การประชุมเดือนสิงหาคม 2568',
      'Operator concerns about spending and costs raised at an August 2025 meeting',
    ],
    'btt-src-thaipbs-turnover': [
      'การหมุนเวียน การปิดร้าน และมุมมองต่างกันต่อการบริหารพื้นที่ในรายงานปี 2568',
      'Turnover, closures and differing views of area management in a dated 2025 report',
    ],
    'btt-src-thairath': [
      'ประสบการณ์ค่าเช่าและแรงกดดันของผู้เช่าบางรายในบทสัมภาษณ์ที่มีชื่อและวันที่',
      'Named, dated accounts of rent and pressure from some tenants',
    ],
  },
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': {
    'byk-src-bem': [
      'ชื่อสถานีบางยี่ขัน BL05 โดยไม่มีคำว่า “เหนือ”',
      'Bang Yi Khan station BL05 (สถานีบางยี่ขัน BL05), without the “North” suffix',
    ],
    'byk-src-mrta': [
      'ชื่อบางยี่ขัน BL05 ในบัญชีสถานีของ รฟม.',
      'Bang Yi Khan BL05 (บางยี่ขัน BL05) in MRTA’s station inventory',
    ],
    'byk-src-bma-map': [
      'ชื่อแขวงบางยี่ขันบนแผนที่ผังเมืองกรุงเทพมหานคร',
      'Khwaeng Bang Yi Khan (แขวงบางยี่ขัน) on Bangkok’s planning map',
    ],
    'byk-src-sac-bang': [
      'ชื่อชุมชนบางยี่ขันตามระดับของระเบียนชุมชน',
      'Bang Yi Khan community (ชุมชนบางยี่ขัน) at the community record’s own scale',
    ],
    'byk-src-sac-banpun': [
      'บ้านปูนในฐานะชุมชนที่มีชื่อเฉพาะของตน',
      'Ban Pun (บ้านปูน) as a community with its own specific name',
    ],
  },
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    'wat-src-bem': [
      'ทางออกสามทิศของสถานีวัดมังกรไปเจริญกรุง วัดกันมาตุยาราม และวัดมังกรกมลาวาส',
      'Wat Mangkon station’s (สถานีวัดมังกร) three exit directions toward Charoen Krung, Wat Kanmatuyaram (วัดกันมาตุยาราม) and Wat Mangkon Kamalawat (วัดมังกรกมลาวาส)',
    ],
    'wat-src-tourism': [
      'วัดมังกรกมลาวาสในคณะสงฆ์จีนนิกายแห่งประเทศไทย',
      'Wat Mangkon Kamalawat (วัดมังกรกมลาวาส) within Thailand’s Chinese Buddhist order',
    ],
    'wat-src-sac': [
      'บทความ ศมส. วันที่ 31 มีนาคม 2565 ว่าด้วยงานเครื่องกระดาษ ของไหว้เจ้า และพื้นที่กิจกรรมของกลุ่มอนุรักษ์ในเจริญไชย',
      'A 31 March 2022 SAC article on ritual paper goods, offerings and the conservation group’s activity space in Charoen Chai (เจริญไชย)',
    ],
    'wat-src-publicspace': [
      'พื้นที่แสดงดนตรีหน้าสถานีวัดมังกรที่เปิดให้จองเป็นช่วงตามกติกาของเมือง',
      'Bookable music-performance windows at the managed frontage outside Wat Mangkon station (สถานีวัดมังกร)',
    ],
    'wat-src-prd': [
      'บริบทตรุษจีนและพิธีในเดือนมกราคม 2568 ซึ่งเป็นวันงาน ไม่ใช่ภาพของทุกวัน',
      'January 2025 Chinese New Year and ceremony context tied to event days, not every day',
    ],
  },
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': {
    'sri-src-ebm-park': [
      'อาคารจอดแล้วจรศรีเอี่ยม 7 ชั้น ราว 2,828 คัน และทางเชื่อมสถานีที่ชั้น 3',
      'Si Iam park-and-ride (อาคารจอดแล้วจรศรีเอี่ยม): seven storeys, about 2,828 spaces and a level-three station link',
    ],
    'sri-src-mrta': [
      'สถานีศรีเอี่ยมในบริบทโครงการรถไฟฟ้าสายสีเหลือง',
      'Si Iam station (สถานีศรีเอี่ยม) in the Yellow Line project context',
    ],
    'sri-src-bma-canal': [
      'วัดศรีเอี่ยมและชื่อเดิม “วัดศรีเอี่ยมวัฒนาราม” ในงานศึกษาคลองระดับพื้นที่กว้าง',
      'Wat Sri Iam (วัดศรีเอี่ยม) and the former name Wat Sri Iam Watthanaram (วัดศรีเอี่ยมวัฒนาราม) in a wider canal study',
    ],
    'sri-src-bma-flood': [
      'มาตรการน้ำท่วมตามช่วงเวลาบริเวณถนนศรีนครินทร์หน้าวัดศรีเอี่ยม',
      'A dated flood-mitigation entry on Srinagarindra Road (ถนนศรีนครินทร์) in front of Wat Sri Iam (วัดศรีเอี่ยม)',
    ],
    'sri-src-central': [
      'Central Bangna ตามหน้าเจ้าของศูนย์การค้า',
      'Central Bangna on the shopping-centre owner’s page',
    ],
  },
})

export const c1C6ReaderSourceCardIds = Object.freeze(
  Object.fromEntries(Object.entries(cards).map(([localeId, rows]) => [localeId, Object.freeze(Object.keys(rows))])),
)

export function localizeC1C6SourceNote({ localeId, sourceId }) {
  const row = cards[localeId]?.[sourceId]
  return row ? {
    th: row[0],
    // English cards stay English-only; Thai originals remain in the reviewed
    // English story/claim copy at first mention rather than mixing UI locales.
    en: row[1].replace(/\s*\([^)]*\p{Script=Thai}[^)]*\)/gu, ''),
  } : null
}

export const c1C6SourceNoteCoverage = c1C6ReaderSourceCardIds
