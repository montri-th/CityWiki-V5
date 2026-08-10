// Human-written source-card notes for the five C7 and five C8 locales.
// The full source ledger remains internal; these notes explain only why a
// selected public card matters to the story or decision.

const notes = new Map(Object.entries({
  'sum-src-klang-hospital': { th: 'หน้าของโรงพยาบาลกลางช่วยวางงานรักษาและผู้ใช้บริการไว้ก่อนสายตาของผู้มาเยือน', en: 'Klang Hospital’s own page keeps care work and service users ahead of the visitor’s gaze.' },
  'sum-src-wongnai-editorial': { th: 'บทความวันที่ 12 เมษายน 2564 เก็บรายละเอียดไฟถ่าน กระทะ และร้านเล็กไว้ตามวันเผยแพร่', en: 'The 12 April 2021 article preserves the charcoal, wok and small-shop detail within its date.' },
  'sum-src-cpud-parking': { th: 'บันทึก กทม. วันที่ 6 กุมภาพันธ์ 2569 บอกว่ายังเป็นการสำรวจอาคารจอดรถ ไม่ใช่ข้อมูลเปิดใช้', en: 'Bangkok’s 6 February 2026 record describes a parking-building survey, not public operation.' },
  'sum-src-motorcycle-inventory': { th: 'บัญชีปี 2568 ระบุชื่อวินสองจุด แต่ไม่บอกว่ามีรถหรือค่าโดยสารในเวลาที่ไป', en: 'The 2025 inventory names two stands without promising a vehicle or fare at visit time.' },
  'sum-src-religious-directory': { th: 'ทำเนียบสำนักงานเขตช่วยแยกชื่อศาสนสถานออกจากเวลาเข้าและกติกาการถ่ายภาพ', en: 'The district directory supplies worship-place names, not visiting hours or photography rules.' },

  'sgh-src-operator-directory': { th: 'ทำเนียบผู้ให้บริการเขียนชื่อ Krung Thon Bridge (Sang Hee) ไว้ด้วยกัน แต่ไม่เลือกฝั่งให้ผู้อ่าน', en: 'The operator pairs Krung Thon Bridge with Sang Hee in the pier name without choosing a bank.' },
  'sgh-src-operator-schedule': { th: 'ตารางผู้ให้บริการระบุวันที่มีผล 24 มิถุนายน 2569 และต้องอ่านร่วมกับเที่ยวกับฝั่งที่ตั้งใจใช้', en: 'The operator timetable is dated 24 June 2026 and still needs a trip- and bank-specific check.' },
  'sgh-src-otp-reopen': { th: 'ประกาศปี 2565 เก็บประวัติการเปิดท่าด้านเหนืออีกครั้ง ไม่ใช่สถานะซ่อมวันนี้', en: 'The 2022 notice records a north-bank reopening history, not today’s repair status.' },
  'sgh-src-marine-survey': { th: 'รายงานกรมเจ้าท่ามีผู้ตอบเพียงสองรายในแถวท่าด้านใต้ จึงไม่แทนผู้โดยสารทั้งหมด', en: 'The Marine Department row has only two south-bank respondents and cannot represent all passengers.' },

  'ktm-src-gov-lease': { th: 'คำแถลงรัฐบาลให้ชื่อผู้เช่า ขนาดโดยประมาณ และวันสิ้นสุดสัญญา โดยไม่ทำนายอนาคตตลาด', en: 'The government statement gives the lessee, approximate area and lease end date without forecasting the market.' },
  'ktm-src-waste-worker': { th: 'เสียงคนทำความสะอาดที่มีชื่อบทบาทพาเรื่องไปสู่งานเศษผักผลไม้และปุ๋ยหมัก', en: 'A named sanitation worker’s account brings produce scraps and compost work into the story.' },
  'ktm-src-district-cleanup': { th: 'บันทึกเขตวันที่ 18 มีนาคม 2568 บอกการทำความสะอาดหลังรื้อแผง ไม่ใช่สภาพทางเดินวันนี้', en: 'The district’s 18 March 2025 record covers cleanup after stall removal, not today’s passage.' },
  'ktm-src-dit-catalog': { th: 'รายการที่เขียนว่า 24 ชั่วโมงมีช่องสำคัญขัดกัน จึงใช้เป็นเหตุผลให้ถามเวลาใหม่', en: 'The entry saying 24 hours conflicts with its own core fields, making current hours a live question.' },
  'ktm-src-reddit-ingredients': { th: 'โพสต์ผู้ใช้ปี 2569 อ่านตลาดผ่านวัตถุดิบและฤดูกาล เป็นเสียงหนึ่งคนไม่ใช่จังหวะสากล', en: 'One 2026 user reads the market through ingredients and seasonality, not a universal rhythm.' },

  'r3e-src-footpath-4136': { th: 'ระเบียนโครงการหนึ่งช่วยแยกขอบงานทางเท้าออกจากทางต่อเนื่องที่คนใช้จริง', en: 'One project record separates a pavement work scope from a continuous path people can use.' },
  'r3e-src-yannawa-sidewalk': { th: 'ระเบียนเขตให้ชื่อช่วงงานและค่า KPI แต่ไม่ได้บอกขอบทาง ทางข้าม หรือร่มเงาปัจจุบัน', en: 'The district record gives work segments and a KPI, not present curbs, crossings or shade.' },
  'r3e-src-bma-brt-plan': { th: 'แผน กทม. แยกชื่อ B7 พระราม 3, B8 วัดด่าน และ B9 วัดปริวาส โดยยังไม่บอกจุดขึ้นลงวันนี้', en: 'The Bangkok plan separates B7 Rama 3, B8 Wat Dan and B9 Wat Pariwat without describing today’s thresholds.' },
  'r3e-src-bts-route': { th: 'หน้าผู้ให้บริการช่วยเห็นความสัมพันธ์ระดับโครงข่าย ไม่ใช่ทางเท้าหรือขากลับช่วงสุดท้าย', en: 'The operator page shows the network relationship, not the pavement or final return leg.' },
  'r3e-src-bts-timetable': { th: 'วันที่มีผล 1 พฤศจิกายน 2564 ทำให้ตารางนี้เป็นบริบทเก่า ไม่ใช่เวลาที่ใช้วางแผนวันนี้', en: 'Its 1 November 2021 effective date makes this timetable historical context, not current planning time.' },

  'brk-src-learning': { th: 'หน้าของเมืองระบุตัวบ้านเลขที่ 273 และเวลาเปิดที่แสดงอยู่บนหน้าปัจจุบัน', en: 'The city page identifies the house at 273 and lists the hours shown on its current page.' },
  'brk-src-district': { th: 'หน้าเขตที่อัปเดตปี 2561 ใช้เล่าชั้นอาคารตามวันที่ ไม่ใช้แทนข้อมูลเปิดวันนี้', en: 'The district page last updated in 2018 supplies dated building context, not today’s opening.' },
  'brk-src-museum-study': { th: 'งานศึกษาปี 2568 วางพิพิธภัณฑ์ไว้ในระบบความรู้เมืองโดยไม่กำหนดกฎของบ้านหลังนี้', en: 'The 2025 study places museums in an urban knowledge system without setting this house’s rules.' },
  'brk-src-tcdc-postal': { th: 'หน้าของ TCDC แยกอาคารไปรษณีย์กลางเป็นอีกสถาบันหนึ่ง ใช้เทียบขนาด ไม่ใช่ต่อเป็นเส้นทาง', en: 'TCDC’s page keeps the Grand Postal Building separate: scale contrast, not a connecting route.' },
  'brk-src-cea-vendor': { th: 'โครงการวันที่ 9 สิงหาคม 2568 บอกงานกับผู้ค้า 17 ราย ไม่ใช่คำเหมารวมทางเท้าทั้งบางรัก', en: 'The 9 August 2025 programme covers work with 17 vendors, not every Bang Rak pavement.' },

  'mis-src-prd-traffic': { th: 'ประกาศวันที่ 25 พฤศจิกายน 2567 ใช้ชื่อแยกสวนมิสกวันในบริบทถนนและการปิดทางชั่วคราว', en: 'The 25 November 2024 notice uses Suan Misakawan as a junction name in a temporary road closure.' },
  'mis-src-prd-history': { th: 'บทความกรมประชาสัมพันธ์แยกสวนมิสกวันออกจากวังปารุสกวันและบอกชั้นประวัติศาสตร์ตามวันที่', en: 'The Public Relations Department separates Suan Misakawan from Parusakawan Palace and supplies dated history.' },
  'mis-src-gazette-route': { th: 'ราชกิจจานุเบกษาใช้แยกสวนมิสกวันเป็นจุดเลี้ยว ไม่ได้ให้ป้ายหยุดหรือทางเดิน', en: 'The Royal Gazette uses Suan Misakawan junction as a turn point, not a stop or walking route.' },
  'mis-src-onesqa-school': { th: 'เอกสารสถานศึกษาแสดงชื่อซ้ำของโรงเรียนในราชเทวี ซึ่งต้องแยกจากแยกและพื้นที่ราชการ', en: 'The education record reveals a same-name school in Ratchathewi that must stay separate from the junction and government precinct.' },

  'rce-src-dindaeng-roads': { th: 'ทำเนียบเขตดินแดงแยกถนนแต่ละสายและช่วงรับผิดชอบ แทนการรวมเป็นย่านเดียว', en: 'The Din Daeng directory separates named roads and responsibility segments instead of merging one area.' },
  'rce-src-huaikhwang-info': { th: 'ข้อมูลเขตห้วยขวางให้บริบทระดับเขต ซึ่งกว้างกว่าชื่อบอกทิศ Ratchada-East', en: 'Huai Khwang’s district context is broader than the directional label Ratchada-East.' },
  'rce-src-mrta-stations': { th: 'หน้าการรถไฟฟ้าแยกหลายสถานีและทางออก จึงยังไม่มีสถานีเดียวแทนพื้นที่ยาวนี้', en: 'MRTA separates several stations and exits, so no single station can stand for this long area.' },
  'rce-src-bem-huai-khwang': { th: 'หน้าผู้เดินรถระบุตัวสถานีห้วยขวางเพียงแห่งเดียว ไม่ได้บอกทางต่อเนื่องตลอดแนว', en: 'The operator page identifies Huai Khwang station alone, not a continuous path across the corridor.' },

  'war-src-gov-guide': { th: 'หน้ารัฐบาลพาไปดูชิ้นกระเบื้อง เปลือกหอย และถ้วยชาม พร้อมวางเรื่องการแต่งกายไว้ข้างกัน', en: 'The government page pairs ceramic, shell and porcelain detail with dress guidance.' },
  'war-src-info-site': { th: 'เว็บไซต์ข้อมูลวัดช่วยย้ำว่าพื้นที่ยังมีการสักการะ และทำให้เห็นตัวเลขค่าเข้าที่ไม่ตรงกัน', en: 'The temple information site keeps active worship visible and reveals the admission-price conflict.' },
  'war-src-gcc-boat': { th: 'ประกาศวันที่ 6 เมษายน 2567 บันทึกการย้ายจุดจอดเรือด่วน โดยไม่ทำหน้าที่เป็นตารางวันนี้', en: 'The 6 April 2024 notice records an express-boat stop change, not today’s timetable.' },
  'war-src-standard-photo': { th: 'ข่าววันที่ 5 มกราคม 2569 อธิบายเหตุจัดระเบียบพื้นที่ถ่ายภาพโดยไม่เหมารวมผู้ถ่ายภาพทุกคน', en: 'The 5 January 2026 report explains one managed photography issue without stereotyping every photographer.' },
  'war-src-commons-portrait': { th: 'ไฟล์ปี 2568 มีสิทธิ์ใช้และพิกัดตรงวัด เหมาะกับรายละเอียดผิวปรางค์ ไม่ใช่ข้อมูลเปิดหรือความหนาแน่น', en: 'The licensed 2025 file is located at the temple and serves prang detail, not opening or crowd conditions.' },

  'smp-src-district-plan': { th: 'แผนเขตเอ่ยชื่อสำเพ็ง สะพานหัน และหัวเม็ดร่วมกับหมวดการค้า โดยไม่ทำเป็นตลาดก้อนเดียว', en: 'The district plan names Sampheng, Saphan Han and Hua Met with trade categories rather than one market block.' },
  'smp-src-bem-watmangkon': { th: 'หน้าผู้เดินรถระบุตัวสถานีวัดมังกรและทางออก แต่ไม่บอกทางถึงร้านหรือทางกลับ', en: 'The operator identifies Wat Mangkon station and exits without supplying the path to a seller or return.' },
  'smp-src-reddit-need': { th: 'คำถามผู้ใช้ปี 2569 เรื่องพวงมาลัยพลาสติกให้ภาษาความต้องการเฉพาะ ไม่ได้บอกสต็อก', en: 'A 2026 question about artificial garlands supplies a specific need, not stock information.' },
  'smp-src-tripadvisor': { th: 'รีวิวเดือนพฤษภาคม 2568 เป็นมุมมองของคนหนึ่งเรื่องทางแคบและแน่นตามวันที่', en: 'A May 2025 review is one person’s dated account of narrow and dense passages.' },
  'smp-src-blog-2026': { th: 'บล็อกเดือนเมษายน 2569 บอกเพียงประสบการณ์เดินทางของผู้เขียน ไม่แทนสภาพทุกวัน', en: 'The April 2026 blog supplies one author’s trip experience, not conditions for every day.' },

  'ari-src-bma-study': { th: 'รายงาน กทม. ปี 2567 ให้ขอบศึกษาและชั้นบ้าน–สำนักงาน–อาหาร โดยไม่ทำเป็นขอบทางการ', en: 'The 2024 Bangkok study supplies its own study area and home-office-food layers, not an official boundary.' },
  'ari-src-laylao-line': { th: 'บัญชี LINE ของผู้ดำเนินการให้ชื่อร้านเลลาวและที่อยู่ โดยไม่ใช้แทนเวลาเปิดหรือคิววันนี้', en: 'The operator’s LINE account supplies Lay Lao’s name and address, not today’s hours or queue.' },
  'ari-src-timeout-amazon': { th: 'บทความวันที่ 24 เมษายน 2569 วางอาคารใหม่ไว้ในเวลา ไม่ใช้แทนบุคลิกของอารีย์', en: 'The 24 April 2026 article places a new building in time without making it Ari’s personality.' },
  'ari-src-thaipublica-release': { th: 'ข่าวประชาสัมพันธ์ให้วันเปิดตัวและขนาดอาคารในฐานะคำของบริษัท ไม่ใช่เสียงของทั้งพื้นที่', en: 'The press release supplies a company-attributed launch date and scale, not the voice of the whole area.' },
}))

export function localizeC7C8SourceNote({ sourceId }) {
  return notes.get(sourceId) || null
}

export const c7C8LocalizedSourceNoteIds = Object.freeze([...notes.keys()].sort())
