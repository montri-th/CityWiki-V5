// Reader-facing TH/EN source-card notes for Wave C4. Research-ledger support
// arrays remain unchanged in JSON. The bounded array join hook lets the shared
// builder project these notes without changing its existing C5 source-note
// import or any shared reader code.

const notes = Object.freeze({
  '3849d312-d297-4d07-b469-6b7a0e926a10': {
    'ban-src-gov': {
      th: 'ชื่อเดิมบ้านบรรทมสินธุ์ รูปแบบตึกใหญ่ บันไดวนที่ระบุว่าไม่มีเสารองรับ ปีที่รัฐซื้อและบูรณะ ผู้ดูแล และขนาดพื้นที่บ้านพิษณุโลก',
      en: 'The former name Ban Banthom Sin (บ้านบรรทมสินธุ์), the main building, a spiral stair described as having no supporting column, state purchase and restoration dates, steward and site area at Ban Pitsanulok (บ้านพิษณุโลก)',
    },
    'ban-src-sac': {
      th: 'ความสัมพันธ์ที่ระเบียนชุมชนวางไว้ระหว่างบ้านพิษณุโลก ตลาดนางเลิ้ง ศาลาเฉลิมธานี นางเลิ้งอาร์ต และตรอกละคร',
      en: 'Recorded relationships among Ban Pitsanulok (บ้านพิษณุโลก), Nang Loeng Market (ตลาดนางเลิ้ง), Sala Chalerm Thani (ศาลาเฉลิมธานี), Nang Loeng Art (นางเลิ้งอาร์ต) and Trok Lakhon (ตรอกละคร)',
    },
    'ban-src-fapot-info': {
      th: 'ปีเริ่มฉาย พ.ศ. 2461 ปีหยุดฉาย พ.ศ. 2536 และบริบทการบูรณะของศาลาเฉลิมธานี',
      en: 'Sala Chalerm Thani (ศาลาเฉลิมธานี) beginning screenings in 1918, ending them in 1993, and its restoration context',
    },
    'ban-src-fapot-2025': {
      th: 'การเปิดศาลาเฉลิมธานีและกิจกรรมชุมชนเฉพาะวันที่ 26 เมษายน 2568 พร้อมคำเตือนเรื่องที่จอดรถของงานนั้น',
      en: 'The one-day opening of Sala Chalerm Thani (ศาลาเฉลิมธานี) and community programme on 26 April 2025, including that event’s parking warning',
    },
    'ban-src-thaipbs-2025': {
      th: 'การเปิดภายในศาลาเฉลิมธานีชั่วคราวหนึ่งครั้งใน พ.ศ. 2568 หลังช่วงที่มองอาคารได้จากภายนอก',
      en: 'A one-off 2025 interior opening of Sala Chalerm Thani (ศาลาเฉลิมธานี) after a period when the building was seen from outside',
    },
    'ban-src-thaipbs-2026': {
      th: 'การฉายภาพยนตร์ภายในศาลาเฉลิมธานีตามกิจกรรมเดือนมกราคม 2569',
      en: 'A dated January 2026 indoor screening at Sala Chalerm Thani (ศาลาเฉลิมธานี)',
    },
    'ban-src-dit': {
      th: 'ตลาดนางเลิ้งบนถนนนครสวรรค์ และเวลาเปิดทำการ 10.00–23.00 น. ที่หน้ากรมการค้าภายในแสดง ณ วันที่ตรวจ',
      en: 'Nang Loeng Market (ตลาดนางเลิ้ง) on Nakhon Sawan Road (ถนนนครสวรรค์), with listed opening hours of 10:00–23:00 as shown on the Department of Internal Trade page when checked',
    },
  },
  '9a33a462-7ec6-427a-b5b4-ffc7517112b8': {
    'lad-src-election': {
      th: 'ชื่อแยกย่อยและสถาบันในโครงข่ายลาดพร้าว 48 ตามข้อมูลหน่วยเลือกตั้งเดือนพฤษภาคม 2569',
      en: 'Named sub-branches and institutions in the Lat Phrao 48 network (โครงข่ายลาดพร้าว 48) in May 2026 polling-unit information',
    },
    'lad-src-motorbike': {
      th: 'จุดรอรับผู้โดยสารรถจักรยานยนต์รับจ้างในซอยสิทธิชนตามข้อมูลครึ่งปีแรก 2568',
      en: 'A motorcycle-taxi waiting point in Soi Sitthichon (ซอยสิทธิชน) in first-half 2025 records',
    },
    'lad-src-pumps': {
      th: 'จุดระบายน้ำและสูบน้ำที่ลาดพร้าว 48 แยก 22 ในระบบติดตามของกรุงเทพมหานคร',
      en: 'A drainage and pump point at Lat Phrao 48 Yaek 22 (ลาดพร้าว 48 แยก 22) in Bangkok’s monitoring system',
    },
    'lad-src-eia': {
      th: 'โครงการ Groove Scape 48 ที่ลาดพร้าว 48 แยก 8-1 พร้อมวันที่เห็นชอบ 30 สิงหาคม 2564',
      en: 'Groove Scape 48 at Lat Phrao 48 Yaek 8-1 (ลาดพร้าว 48 แยก 8-1), with an approval date of 30 August 2021',
    },
    'lad-src-school': {
      th: 'โรงเรียนอนุบาลสามภาษาบ้านต้นไม้และที่อยู่สองแบบที่หน้าโรงเรียนระบุ: ซอยลาดพร้าว 48 และซอยพิบูลย์อุปถัมภ์บนถนนสุทธิสารวินิจฉัย',
      en: 'BAANTONMAI SCHOOL (โรงเรียนอนุบาลสามภาษาบ้านต้นไม้) and the two addresses listed by the school: Soi Lat Phrao 48 (ซอยลาดพร้าว 48) and Soi Pibul Upatham (ซอยพิบูลย์อุปถัมภ์) on Sutthisan Winitchai Road (ถนนสุทธิสารวินิจฉัย)',
    },
    'lad-src-news': {
      th: 'เหตุเสาไฟล้มวันที่ 6 ตุลาคม 2567 ซึ่งทำให้เห็นทางเลือกในโครงข่ายวันนั้น ไม่ใช่สภาพปัจจุบัน',
      en: 'A 6 October 2024 fallen-pole incident showing branch-network alternatives on that date, not current conditions',
    },
    'lad-src-wongnai': {
      th: 'ธุรกิจหนึ่งแห่งที่ใช้ที่อยู่ลาดพร้าว 48 แยก 7 ซึ่งบอกได้เพียงที่อยู่ของร้าน ไม่ใช่สภาพปัจจุบันหรือภาพแทนพื้นที่ทั้งซอย',
      en: 'One business using a Lat Phrao 48 Yaek 7 (ลาดพร้าว 48 แยก 7) address, without establishing current operation or representing the whole road network',
    },
  },
  'c3662aa6-192e-4651-94c3-2b1359e916ca': {
    'tob-src-toat-history': {
      th: 'การซื้อที่ดินคลองเตยราว 641 ไร่โดยพลตรี หลวงชำนาญยุทธศิลป์ใน พ.ศ. 2493 การจัดสรรพื้นที่สวนตามช่วงเวลา และการเปลี่ยนชื่อกับย้ายหน่วยงานใน พ.ศ. 2561',
      en: 'Major General Luang Chamnan Yutthasin (พลตรี หลวงชำนาญยุทธศิลป์) buying about 641 rai in Khlong Toei (คลองเตย) in 1950, followed by dated park allocations and the 2018 organisational renaming and move',
    },
    'tob-src-greener': {
      th: 'สวนเบญจกิติในฐานะสวนสาธารณะ 450 ไร่ พร้อมเวลาและกิจกรรมที่กรุงเทพมหานครระบุ',
      en: 'Benjakitti Park (สวนเบญจกิติ) as a 450-rai public park, with city-listed hours and activities',
    },
    'tob-src-toat-hospital': {
      th: 'โรงพยาบาลสวนเบญจกิติที่ยังสังกัดการยาสูบแห่งประเทศไทย และชื่อเดิมโรงพยาบาลโรงงานยาสูบ ตามข่าววันที่ 20 มีนาคม 2568',
      en: 'Benjakitti Park Hospital (โรงพยาบาลสวนเบญจกิติ), its continuing Tobacco Authority affiliation and former name Tobacco Factory Hospital (โรงพยาบาลโรงงานยาสูบ) in a 20 March 2025 item',
    },
    'tob-src-hep': {
      th: 'การเปลี่ยนพื้นที่โรงงานยาสูบเดิมเป็นสวนป่าเบญจกิติ พร้อมพื้นที่ชุ่มน้ำและระบบจัดการน้ำในฐานะเจตนาการออกแบบ',
      en: 'Transformation of former tobacco-factory land into Benjakitti Forest Park (สวนป่าเบญจกิติ), with wetlands and water-management systems as design intentions',
    },
    'tob-src-jars': {
      th: 'เส้นเวลาจากโรงงานเดิมสู่สวนป่า แนวทางพื้นที่ชุ่มน้ำและป่า และข้อเสนอให้ติดตามผลระยะยาวต่อไป',
      en: 'The former-factory-to-forest-park timeline, wetland and forest approaches, and the stated need for continued long-term monitoring',
    },
  },
  'f94dc953-a4c1-473e-9ca8-874fb2bccbb5': {
    'south-src-sac-watdao': {
      th: 'ชุมชนวัดดาวดึงษารามและความสัมพันธ์กับวัดและถนนสาธารณะที่ระเบียนชุมชนระบุ',
      en: 'The Wat Daowaduengsaram community (ชุมชนวัดดาวดึงษาราม) and its recorded relationship with the temple and public streets',
    },
    'south-src-sac-bangyikhan': {
      th: 'บางยี่ขันในฐานะพื้นที่กว้างกว่าชื่อที่มีคำว่า “ใต้”',
      en: 'Wider Bang Yi Khan (บางยี่ขัน), distinct from the unresolved south-qualified name',
    },
    'south-src-bma': {
      th: 'ชื่อชุมชนวัดดาวดึงษารามในระเบียนกรุงเทพมหานครที่แสดงข้อมูลถึง พ.ศ. 2561',
      en: 'The Wat Daowaduengsaram community name (ชุมชนวัดดาวดึงษาราม) in a Bangkok record whose visible information ends in 2018',
    },
    'south-src-dra': {
      th: 'วัดดาวดึงษารามในฐานะศาสนสถานที่กรมการศาสนาระบุ',
      en: 'Wat Daowaduengsaram (วัดดาวดึงษาราม) as a religious institution recorded by the Department of Religious Affairs',
    },
    'south-src-watdao': {
      th: 'สำนักเรียนวัดดาวดึงษาราม ที่อยู่ในแขวงบางยี่ขัน เขตบางพลัด และหัวข้อเกี่ยวกับวัด สำนักเรียน อาคารเก่า และจิตรกรรม',
      en: 'The Wat Daowaduengsaram monastic school (สำนักเรียนวัดดาวดึงษาราม), its Bang Yi Khan (แขวงบางยี่ขัน), Bang Phlat (เขตบางพลัด) address, and its temple, school, historic-building and mural sections',
    },
    'south-src-cea': {
      th: 'กิจกรรม Hidden Temple เดือนธันวาคม 2565 ในบริบทบางยี่ขันที่กว้างกว่าชื่อ “บางยี่ขัน-ใต้”',
      en: 'The December 2022 Hidden Temple event in a wider Bang Yi Khan (บางยี่ขัน) context than “Bang Yi Kan-South” (บางยี่ขัน-ใต้)',
    },
    'south-src-thaipbs': {
      th: 'เหตุการณ์ตรวจสอบบัญชีที่วัดดาวดึงษารามใน พ.ศ. 2560 ซึ่งไม่บอกสภาพปัจจุบัน',
      en: 'A 2017 accountability event at Wat Daowaduengsaram (วัดดาวดึงษาราม), not a statement of current conditions',
    },
  },
  'd9ab50f5-cb58-404f-b1eb-8c3ee81d04f6': {
    'wat-src-history': {
      th: 'สถานะพระอารามหลวง ที่ตั้ง และประวัติสถาบันของวัดปากน้ำภาษีเจริญ โดยข้อความสถานะปัจจุบันอยู่ในกรอบเวลา พ.ศ. 2551',
      en: 'Royal-monastery status, address and institutional history of Wat Paknam Phasi Charoen (วัดปากน้ำภาษีเจริญ), with present-status wording framed by 2008',
    },
    'wat-src-school-home': {
      th: 'ตัวตน ที่อยู่ และข่าวการศึกษาของสำนักเรียนวัดปากน้ำในฐานะสถาบันที่ยังทำงาน',
      en: 'Identity, address and education news of the active Wat Paknam monastic school (สำนักเรียนวัดปากน้ำ)',
    },
    'wat-src-school-about': {
      th: 'คัมภีร์ใบลานในห้องสมุดมงคลสิริ เส้นเวลาการสอน และประวัติกับการใช้โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์',
      en: 'Palm-leaf manuscripts in Mongkhon Siri Library (ห้องสมุดมงคลสิริ), the teaching timeline, and the history and use of Phra Pariyattidhamma Phawana Nusonthi School (โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์)',
    },
    'wat-src-bma-study': {
      th: 'บริบทคลองสามสาย พระอุโบสถ พระมหาเจดีย์มหารัชมงคล และพระพุทธธรรมกายเทพมงคล พร้อมความสูงที่รายงานระบุ',
      en: 'The three-canal setting, ordination hall (พระอุโบสถ), Maha Ratchamongkhon Chedi (พระมหาเจดีย์มหารัชมงคล) and Phra Buddha Dhammakaya Thep Mongkhon (พระพุทธธรรมกายเทพมงคล), with the report’s stated heights',
    },
    'wat-src-bma-event': {
      th: 'ชื่อพระพุทธธรรมกายเทพมงคลและพิธีที่พระมหาเจดีย์มหารัชมงคลตามประกาศวันที่',
      en: 'The name Phra Buddha Dhammakaya Thep Mongkhon (พระพุทธธรรมกายเทพมงคล) and a dated ceremony at Maha Ratchamongkhon Chedi (พระมหาเจดีย์มหารัชมงคล)',
    },
    'wat-src-bma-water': {
      th: 'จุดบรรจบคลองใกล้วัดปากน้ำและโครงสร้างควบคุมน้ำในเอกสารโครงการตามช่วงเวลา',
      en: 'The canal junction near Wat Paknam (วัดปากน้ำ) and water-control structures in a dated project plan',
    },
    'wat-src-mrta': {
      th: 'สถานีบางไผ่ BL33 และทางออกสี่ทาง โดยไม่มีทางออกใดถูกระบุว่าเป็นทางตรงถึงวัดปากน้ำ',
      en: 'Bang Phai station BL33 (สถานีบางไผ่ BL33) and its four exits, none identified as a direct route to Wat Paknam (วัดปากน้ำ)',
    },
    'wat-src-thonburi-2025': {
      th: 'งานศึกษาการตัดสินใจท่องเที่ยวเชิงศาสนาที่วัดปากน้ำ พ.ศ. 2568 จากกลุ่มตัวอย่างแบบสะดวก 385 คน',
      en: 'A 2025 religious-tourism decision study at Wat Paknam (วัดปากน้ำ) using a 385-person convenience sample',
    },
    'wat-src-wongnai': {
      th: 'ประสบการณ์ของผู้เขียนหนึ่งคนวันที่ 23 เมษายน 2568 เรื่องเวลา 1–2 ชั่วโมงและความยากในการจอดรถ',
      en: 'One writer’s 23 April 2025 account of spending one to two hours and having difficulty parking',
    },
  },
})

// Keep the complete bilingual note inventory available to generation and QA,
// while exposing only the most useful 3–5 notes as end-of-page source cards.
// Citation-only sources remain in evidence.sources so every canonical binding
// can still resolve to a working title and URL.
const readerCardIdsByLocale = Object.freeze({
  '3849d312-d297-4d07-b469-6b7a0e926a10': Object.freeze([
    'ban-src-gov',
    'ban-src-sac',
    'ban-src-fapot-info',
    'ban-src-fapot-2025',
    'ban-src-dit',
  ]),
  '9a33a462-7ec6-427a-b5b4-ffc7517112b8': Object.freeze([
    'lad-src-election',
    'lad-src-motorbike',
    'lad-src-pumps',
    'lad-src-eia',
    'lad-src-school',
  ]),
  'c3662aa6-192e-4651-94c3-2b1359e916ca': Object.freeze([
    'tob-src-toat-history',
    'tob-src-greener',
    'tob-src-toat-hospital',
    'tob-src-hep',
    'tob-src-jars',
  ]),
  'f94dc953-a4c1-473e-9ca8-874fb2bccbb5': Object.freeze([
    'south-src-sac-watdao',
    'south-src-sac-bangyikhan',
    'south-src-bma',
    'south-src-dra',
    'south-src-watdao',
  ]),
  'd9ab50f5-cb58-404f-b1eb-8c3ee81d04f6': Object.freeze([
    'wat-src-history',
    'wat-src-school-home',
    'wat-src-school-about',
    'wat-src-bma-study',
    'wat-src-mrta',
  ]),
})

const flatNotes = new Map(
  Object.values(notes).flatMap((localeNotes) => Object.entries(localeNotes)),
)

if (flatNotes.size !== 35) {
  throw new Error(`C4 source-note inventory must contain 35 definitions, found ${flatNotes.size}`)
}

const readerCardIds = new Set(Object.values(readerCardIdsByLocale).flat())
for (const [localeId, sourceIds] of Object.entries(readerCardIdsByLocale)) {
  if (sourceIds.length < 3 || sourceIds.length > 5) {
    throw new Error(`C4 reader source-card coverage must contain 3–5 sources for ${localeId}`)
  }
  for (const sourceId of sourceIds) {
    if (!notes[localeId]?.[sourceId]) throw new Error(`C4 reader source card is missing its bilingual note: ${sourceId}`)
  }
}

export function localizeC4SourceNote({ sourceId }) {
  return flatNotes.get(sourceId) || null
}

export function bindC4SourceNoteToSupports({ sourceId, supports }) {
  const rows = [...(supports || [])]
  const note = localizeC4SourceNote({ sourceId })
  if (!note) return rows
  Object.defineProperty(rows, 'join', {
    configurable: false,
    enumerable: false,
    writable: false,
    // JSON.stringify omits an undefined object property. This keeps the
    // citation source in the public evidence pool without creating a reader
    // card for every source used by every atomic claim.
    value: () => readerCardIds.has(sourceId) ? ({ ...note }) : undefined,
  })
  return rows
}

export const c4SourceNoteCoverage = Object.freeze(
  Object.fromEntries(
    Object.entries(notes).map(([localeId, localeNotes]) => [localeId, Object.freeze(Object.keys(localeNotes))]),
  ),
)

export const c4SourceNoteCount = flatNotes.size
export const c4ReaderSourceCardCoverage = readerCardIdsByLocale
export const c4ReaderSourceCardCount = readerCardIds.size
