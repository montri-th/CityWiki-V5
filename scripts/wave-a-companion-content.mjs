const ids = {
  ratchadaWest: '1d671f78-108c-4bcb-9da8-a29a3117e931',
  talatNoi: '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
  siam: '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
  taChang: 'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
  klongTonSaiSouth: 'e3f25f1e-35ab-4225-9cef-785b12612c98',
}

const claim = (th, en) => ({ th, en })

// These notes are rendered on public source cards. Each one tells the reader
// what the specific page adds to the place story and keeps its useful limit in
// ordinary language; research-handling instructions stay out of the reader.
const sourceNotes = {
  'rw-bma-huai-khwang-general': claim(
    'สำนักงานเขตอธิบายถนนรัชดาภิเษกในบริบทพื้นที่ห้วยขวาง แต่ไม่ได้ตั้งพื้นที่สาธารณะชื่อ “รัชดา-ตะวันตก”',
    'The district page describes Ratchadaphisek Road (ถนนรัชดาภิเษก) in the Huai Khwang context, but it does not name a public place called “Ratchada-West.”',
  ),
  'rw-bem-bl19': claim(
    'หน้าสถานี BL19 จัดกลุ่มปลายทางตามทางออก 2, 3 และ 4 จึงช่วยเลือกทิศได้ แต่ไม่ได้กำหนดขอบเขตย่าน “ตะวันตก”',
    'The BL19 station page groups destinations under Exits 2, 3 and 4, which helps with direction but does not define a “West” neighbourhood.',
  ),
  'rw-bma-dindaeng-streets': claim(
    'ทะเบียนเขตดินแดงมีชื่อถนนนาทองและรัชดาภิเษกซอย 3 โดยไม่ได้ระบุว่าช่วงใดคือ “รัชดา-ตะวันตก”',
    'Din Daeng District’s register names Na Thong Road (ถนนนาทอง) and Ratchadaphisek Soi 3 (รัชดาภิเษกซอย 3), without assigning either road segment to “Ratchada-West.”',
  ),

  'tn-src-sac-community': claim(
    'บันทึกชุมชนปี 2566 เชื่อมอัตลักษณ์ตลาดน้อยกับงานโลหะ งานซ่อม และอะไหล่รถยนต์ในช่วงเวลาที่ศึกษา ไม่ใช่ภาพแทนทุกกิจการวันนี้',
    'This 2023 community record connects Talat Noi (ตลาดน้อย) with metalwork, repair and vehicle parts at the time studied, rather than describing every business today.',
  ),
  'tn-src-tourism-directory': claim(
    'ทำเนียบการท่องเที่ยวระบุชื่อตลาดน้อยและตำแหน่งแหล่งท่องเที่ยว ส่วนเวลาและการเข้าชมปัจจุบันขึ้นกับสถานที่แต่ละแห่ง',
    'The tourism directory identifies Talat Noi (ตลาดน้อย) and locates the attraction; current hours and entry belong to each place.',
  ),
  'tn-src-commons-streetart': claim(
    'ภาพถนนตลาดน้อยบันทึกงานศิลปะ ณ วันที่ถ่าย จึงช่วยอ่านชั้นภาพในเวลานั้น ไม่ใช่รายการงานที่ยังอยู่ครบวันนี้',
    'The Talat Noi street image records art on its capture date, offering a dated visual layer rather than a current inventory.',
  ),
  'tn-src-treasury': claim(
    'พิพิธตลาดน้อยอยู่ในโรงกลึงเดิมของกรมธนารักษ์ และหน้าพิพิธภัณฑ์ระบุวันกับเวลาเข้าชมของสถานที่',
    'Talat Noi Museum (พิพิธตลาดน้อย) occupies a former Treasury machine workshop, and its own page lists visiting days and hours.',
  ),
  'tn-src-treasury-arrival-2026': claim(
    'หน้ากิจกรรม Talakkia Friendly Market ปี 2569 บอกทางมาพิพิธตลาดน้อยด้วยขนส่งสาธารณะสำหรับงานนั้น ไม่ใช่คู่มือการเข้าถึงแบบไร้ขั้น',
    'The 2026 Talakkia Friendly Market page gives public-transport directions to Talat Noi Museum (พิพิธตลาดน้อย) for that event, not a step-free access guide.',
  ),
  'tn-src-treasury-cho': claim(
    'บทความพิพิธภัณฑ์ระบุศาลเจ้าโจวซือกงกับชุมชนฮกเกี้ยนในบริบทเทศกาลที่ลงวันที่ โดยไม่ได้บอกเวลาเปิดหรือพิธีปัจจุบัน',
    'The museum article identifies Cho Su Kong Shrine (ศาลเจ้าโจวซือกง) with Hokkien community history in a dated festival context, without current hours or ritual times.',
  ),
  'tn-src-treasury-rong': claim(
    'บันทึกพิพิธภัณฑ์ระบุศาลเจ้าโรงเกือกและความสัมพันธ์กับชุมชนแคะ โดยไม่ได้บอกเวลาเปิดหรือพิธีปัจจุบัน',
    'The museum record identifies Rong Kueak Shrine (ศาลเจ้าโรงเกือก) and its Hakka association, without current hours or ritual times.',
  ),
  'tn-src-rosary-contact': claim(
    'หน้าของวัดแม่พระลูกประคำระบุชื่อและที่อยู่ของโบสถ์กาลหว่าร์ ส่วนเวลาพิธีและการเข้าชมต้องดูประกาศของวัด',
    'The church-owned page gives the identity and address of Holy Rosary Church (โบสถ์กาลหว่าร์); service and visiting times remain with church notices.',
  ),
  'tn-src-commons-cho': claim(
    'ภาพปี 2566 แสดงศาลเจ้าโจวซือกงและพิกัดกล้องในวันถ่าย โดยไม่ได้บอกสภาพทางเข้าหรือเวลาเปิดปัจจุบัน',
    'The 2023 image shows Cho Su Kong Shrine (ศาลเจ้าโจวซือกง) and its camera coordinate on the capture date, not current access or hours.',
  ),
  'tn-src-map-holy-rosary': claim(
    'รายการแผนที่ช่วยระบุตำแหน่งโบสถ์กาลหว่าร์เทียบกับวงอ้างอิง แต่ไม่บอกเวลาเปิด พิธี หรือทางเข้าในวันเดินทาง',
    'The map entry locates Holy Rosary Church (โบสถ์กาลหว่าร์) against the reference ring, but does not supply current hours, services or entry conditions.',
  ),
  'tn-src-gov-walk': claim(
    'เส้นทางทางการของงานปี 2569 เชื่อมสตรีทอาร์ตตลาดน้อยกับทรงวาดในทริปเดียว แต่ยังคงเป็นพื้นที่คนละชื่อ',
    'The official 2026 host itinerary links Talat Noi (ตลาดน้อย) and Song Wat (ทรงวาด) street art in one walk while retaining them as separately named areas.',
  ),
  'tn-src-noise-study': claim(
    'งานชาติพันธุ์วรรณนาฟังเสียงงานโลหะและสุนัขผ่านประสบการณ์ของผู้อยู่อาศัยหนึ่งราย จึงให้รายละเอียดลึกโดยไม่พูดแทนทั้งชุมชน',
    'The ethnographic study hears metalwork and dogs through one resident’s experience, offering depth without speaking for the whole community.',
  ),
  'tn-src-commons-rong': claim(
    'ภาพปี 2566 แสดงศาลเจ้าโรงเกือกใกล้ขอบวงอ้างอิงในวันที่ถ่าย โดยไม่ได้บอกทางเข้า เวลาเปิด หรือพิธีปัจจุบัน',
    'The 2023 image shows Rong Kueak Shrine (ศาลเจ้าโรงเกือก) near the reference-ring edge on its capture date, not current entry, hours or ritual activity.',
  ),
  'tn-src-swu-study': claim(
    'งานสำรวจสะท้อนมุมมองของกลุ่มนักท่องเที่ยวต่อการจัดการสิ่งแวดล้อมในตลาดน้อย ไม่ใช่ความเห็นร่วมของผู้อยู่อาศัยทั้งหมด',
    'The survey reports a visitor sample’s views of environmental management in Talat Noi (ตลาดน้อย), not a consensus of all residents.',
  ),
  'tn-src-cea-2026': claim(
    'ผล Bangkok Design Week 2026 วางตลาดน้อยไว้ในย่านกิจกรรมช่วงเทศกาล ซึ่งมีผู้คนและโปรแกรมต่างจากวันธรรมดา',
    'Bangkok Design Week 2026 places Talat Noi (ตลาดน้อย) in a festival district whose crowds and programmes differ from an ordinary day.',
  ),
  'tn-src-cea-district': claim(
    'ข้อมูลย่านสร้างสรรค์เจริญกรุงอธิบายบริบทที่กว้างกว่าตลาดน้อย จึงไม่ทำให้ทุกพื้นที่บนถนนเจริญกรุงเป็นตลาดน้อย',
    'The Charoenkrung Creative District page describes a wider context than Talat Noi (ตลาดน้อย), so it does not make every Charoen Krung place part of Talat Noi.',
  ),

  'si-src-pmcu-square': claim(
    'PMCU อธิบายสยามสแควร์เป็นถนนการค้าแนวราบแบบเปิดโล่ง และระบุซอย 7 เป็น Walking Street ศุกร์–อาทิตย์ ส่วนกิจกรรมขึ้นกับโปรแกรมของวันนั้น',
    'PMCU describes Siam Square (สยามสแควร์) as a low-rise open-air shopping street and lists Soi 7 as a Friday–Sunday Walking Street; events depend on that day’s programme.',
  ),
  'si-src-bacc-visit': claim(
    'หน้าวางแผนเข้าชมของ BACC ระบุเวลา สิ่งอำนวยความสะดวกระดับอาคาร และทางเชื่อมชั้น 3 กับ BTS สนามกีฬาแห่งชาติ ไม่ได้ครอบคลุมถนนทั่วสยาม',
    'BACC’s visit page lists hours, building-level facilities and its third-floor link to National Stadium BTS Station (สถานี BTS สนามกีฬาแห่งชาติ), not every street connection across Siam.',
  ),
  'si-src-bts': claim(
    'หน้า BTS แยกเวลาเที่ยวสุดท้ายจากสถานีสยามตามทิศทางและระบุเวลาบริการของระบบ; ควรดูตารางล่าสุดใกล้วันเดินทาง',
    'The BTS page separates last trains from Siam Station (สถานีสยาม) by direction and lists network service hours; recheck the latest timetable close to travel.',
  ),
  'si-src-bacc-about': claim(
    'ประวัติ BACC วางสถาบันเป็นพื้นที่ศิลปะและวัฒนธรรมสาธารณะ พร้อมเรื่องการผลักดันทางพลเมืองและโถงกลาง',
    'BACC’s history presents it as a public art and culture space, including its civic campaign and central atrium.',
  ),
  'si-src-bma-publicspace': claim(
    'กทม. ระบุจุดแสดงหน้าสยามพารากอนขนาด 2×4 เมตร สำหรับ 1–3 คน มีสองช่วงจอง และไม่ใช้ไฟฟ้า; โปรแกรมแต่ละวันอาจว่าง',
    'BMA lists a 2×4-metre spot outside Siam Paragon (สยามพารากอน) for one to three performers, with two booking windows and no electricity; a day may still have no programme.',
  ),
  'si-src-chula-paper': claim(
    'บทความสถาปัตยกรรมอธิบายผังตาราง อาคารแนวราบ ร้าน สำนักงาน และโรงภาพยนตร์ของสยามสแควร์บนที่ดินมหาวิทยาลัยใต้ถนนพระรามที่ 1',
    'The architecture paper describes Siam Square’s gridded streets, low-rise shops, offices and cinemas on university land south of Rama I Road (ถนนพระรามที่ 1).',
  ),
  'si-src-lido-about': claim(
    'Lido Connect เล่าการปรับโรงภาพยนตร์เดิมเป็นพื้นที่สร้างสรรค์ที่รองรับภาพยนตร์และการแสดงสด ส่วนรายการเฉพาะวันอยู่ในโปรแกรม',
    'Lido Connect (ลิโด้ คอนเน็คท์) describes adapting the former cinema into a creative venue for film and live use; a particular day still depends on its programme.',
  ),
  'si-src-pmcu-history': claim(
    'ประวัติ PMCU วาง Lido ไว้ในลำดับการพัฒนาสยามสแควร์และการใช้พื้นที่ที่เปลี่ยนมา โดยไม่ได้บอกโปรแกรมวันนี้',
    'PMCU’s history places Lido in Siam Square’s development and changing uses, without describing today’s programme.',
  ),
  'si-src-pmcu-events': claim(
    'หน้า Event Space แยกพื้นที่และเงื่อนไขจองของ PMCU ออกจากตารางของสถานี อาคารศิลปะ และสถานที่อื่นในสยาม',
    'PMCU’s Event Space page keeps its own bookable spaces and conditions separate from station, art-centre and venue schedules elsewhere in Siam.',
  ),
  'si-src-lido-contact': claim(
    'หน้าติดต่อ Lido Connect แนะนำทางมาจาก BTS สยาม ทางออก 2 แต่ไม่ได้อธิบายพื้นหรือทางไร้ขั้นตลอดช่วง',
    'Lido Connect’s contact page directs visitors from Siam BTS Station (สถานี BTS สยาม) Exit 2, without describing surfaces or step-free continuity along the whole approach.',
  ),
  'si-src-siam-piwat-milestones': claim(
    'หน้าหมุดหมายของสยามพิวรรธน์ระบุ Siam Center เปิดในปี 1973 และ Siam Discovery ในปี 1997 พร้อมการปรับโฉมภายหลัง จึงใช้เป็นลำดับเวลาตามคำของผู้ดูแล ไม่ใช่ประวัติสยามทั้งย่าน',
    'Siam Piwat’s milestone page dates Siam Center (สยามเซ็นเตอร์) to 1973 and Siam Discovery (สยามดิสคัฟเวอรี่) to 1997, with later renovations. It is an owner-attributed chronology, not a complete history of Siam.',
  ),
  'si-src-nation-songkran': claim(
    'ข่าวรายงานผู้ร่วมงานสยามสแควร์สงกรานต์ 2026 สะสม 1.53 ล้านคนระหว่าง 10–15 เมษายน ซึ่งเป็นช่วงงานพิเศษ ไม่ใช่จำนวนคนวันปกติ',
    'The report gives 1.53 million cumulative visits to Siam Square (สยามสแควร์) from 10–15 April during Songkran 2026, a special-event total rather than ordinary footfall.',
  ),

  'tc-src-sac': claim(
    'บันทึกชุมชนวางท่าช้างไว้ตรงรอยต่อท่าเรือกับถนนในพื้นที่พระนคร โดยไม่ได้กำหนดเขตปกครองหรือแนวที่ดิน',
    'The community record situates Ta Chang (ท่าช้าง) at a pier–street seam in Phra Nakhon, without defining an administrative or property boundary.',
  ),
  'tc-src-marine-port': claim(
    'บัญชีกรมเจ้าท่าปี 2567 แยกท่าช้างเหนือกับใต้ และเชื่อมท่าใต้กับถนนหน้าพระลานและถนนมหาราช; รายการโครงสร้างไม่บอกจุดขึ้นของทุกบริการ',
    'The Marine Department’s 2024 register separates Tha Chang North and South and links the south structure to Na Phra Lan and Maharat roads; it does not assign every service’s boarding point.',
  ),
  'tc-src-su-library': claim(
    'หอสมุดวังท่าพระอธิบายความสัมพันธ์ทางสายตากับประตูวัง กำแพงวัด และอาคารอนุรักษ์ ส่วนการเห็นจริงต่างกันตามตำแหน่งและพื้นที่ที่เปิด',
    'Wang Tha Phra Library (หอสมุดวังท่าพระ) describes visual relationships with a palace gate, temple wall and conserved buildings; the actual view varies by position and open area.',
  ),
  'tc-src-su-about': claim(
    'ประวัติมหาวิทยาลัยวางวังท่าพระเป็นฐานของคณะยุคแรก แต่ไม่ได้เปิดพื้นที่ภายในทุกส่วนสำหรับผู้มาเยือน',
    'The university history places its early faculties at Wang Tha Phra (วังท่าพระ), without opening every interior to visitors.',
  ),
  'tc-src-su-rattanakosin': claim(
    'คลังรัตนโกสินทร์เชื่อมชื่อท่าช้างกับท่าน้ำหลวงในอดีต และบันทึกแนวอาคารแถวกับการค้าของพื้นที่',
    'The Rattanakosin archive connects the Ta Chang (ท่าช้าง) name with an earlier royal landing and records its rowhouse and commercial frontage.',
  ),
  'tc-src-owner': claim(
    'ผู้ดูแลท่าช้างวังหลวงเล่าที่มาของชื่อจากการใช้ท่าน้ำหลวงในอดีต ไม่ใช่กิจกรรมประจำวันนี้',
    'Tha Chang Wang Luang’s owner account traces the name to an earlier royal-landing use, not a present-day activity.',
  ),
  'tc-src-marine-annual': claim(
    'รายงานกรมเจ้าท่าปี 2567 แยกโครงสร้างท่าช้างเหนือและท่าช้างใต้ โดยไม่ได้ระบุว่าบริการที่เลือกใช้โครงสร้างใดในวันเดินทาง',
    'The Marine Department’s 2024 annual record separates Tha Chang North and South structures, without assigning a chosen service’s boarding point on the travel day.',
  ),
  'tc-src-bma-publicspace': claim(
    'กทม. ระบุลานริมน้ำขนาด 30×10 เมตร ช่วงจองการแสดง และเงื่อนไขไม่กีดขวางทางสำหรับงานถ่ายทำ; โปรแกรมและกติกาแต่ละกิจกรรมยังแยกกัน',
    'BMA lists a 30×10-metre riverside plaza, performance booking windows and a non-obstruction condition for filming; each day’s programme and activity rules remain separate.',
  ),
  'tc-src-su-archaeology': claim(
    'คณะโบราณคดีบันทึกการย้ายมายังวังท่าพระ ทำให้พื้นที่การเรียนรู้เป็นส่วนหนึ่งของเรื่องท่าช้าง ไม่ใช่เพียงฉากอาคารเก่า',
    'The Faculty of Archaeology records its move to Wang Tha Phra (วังท่าพระ), making learning part of Ta Chang’s story rather than an old-building backdrop.',
  ),
  'tc-src-touristboat': claim(
    'ตาราง Chao Phraya Tourist Boat ระบุ N9 ท่าช้าง เวลา และค่าโดยสารของบริการนี้เท่านั้น ไม่ครอบคลุมเรือข้ามฟากหรือผู้ให้บริการอื่น',
    'The Chao Phraya Tourist Boat timetable lists N9 Tha Chang (N9 ท่าช้าง), times and fares for that service only, not ferries or other operators.',
  ),
  'tc-src-expressboat': claim(
    'ข้อมูล Chao Phraya Express Boat เป็นของผู้ให้บริการอีกระบบหนึ่ง เวลา จุดจอด และค่าโดยสารจึงไม่ใช้แทน Tourist Boat',
    'Chao Phraya Express Boat information belongs to a separate operator, so its stops, times and fares do not stand in for the Tourist Boat.',
  ),
  'tc-src-thamaharaj': claim(
    'ผู้ดูแลท่ามหาราชแนะนำทางเดินจาก N9 ท่าช้างถึงพื้นที่ของตน ส่วนพื้น ขั้น และบริการที่เปิดต้องดู ณ วันเดินทาง',
    'Tha Maharaj’s owner directs visitors from N9 Tha Chang (N9 ท่าช้าง) to its property; surfaces, steps and open services still depend on the travel day.',
  ),

  'kts.src.khlongsan_admin': claim(
    'ข้อมูล กทม. ระบุแขวงคลองต้นไทรในเขตคลองสาน ซึ่งเป็นพื้นที่คนละฝั่งแม่น้ำกับวงอ้างอิงบางค้อ–วุฒากาศในหน้านี้',
    'BMA identifies Khlong Ton Sai khwaeng (แขวงคลองต้นไทร) in Khlong San District, across the river from this page’s Bang Kho–Wutthakat reference area.',
  ),
  'kts.src.sac_khlongsan': claim(
    'บันทึกชุมชนกล่าวถึงคลองต้นไทรในเขตคลองสาน จึงช่วยแยกชื่อเดียวกันออกจากที่หยุดรถฝั่งบางค้อ–วุฒากาศ',
    'The community record concerns Khlong Ton Sai in Khlong San District, separating that same-name place from the rail halt near Bang Kho–Wutthakat.',
  ),
  'kts.src.srt_legacy_2022': claim(
    'ตารางการรถไฟฯ ปี 2565 วางที่หยุดรถคลองต้นไทรระหว่างจอมทองกับวุฒากาศบนสายวงเวียนใหญ่–มหาชัย แต่ไม่ใช่เวลาเดินรถวันนี้',
    'The State Railway’s 2022 timetable places Khlong Ton Sai Halt (ที่หยุดรถคลองต้นไทร) between Chom Thong and Wutthakat on the Wongwian Yai–Mahachai line, not today’s service times.',
  ),
  'kts.src.srt_outbound_2026': claim(
    'ตารางขาออกวงเวียนใหญ่–มหาชัยเป็นเมทริกซ์ของผู้ให้บริการที่ระบุ Update: 2026; เวลาในวันเดินทางควรเปิดดูจากตารางนั้นอีกครั้ง',
    'The outbound Wongwian Yai–Mahachai operator matrix is marked “Update: 2026”; reopen it for the travel day’s calling services and times.',
  ),
  'kts.src.srt_inbound_2026': claim(
    'ตารางขาเข้ามหาชัย–วงเวียนใหญ่แยกทิศทางและขบวนจากขาออก; เวลาในวันเดินทางควรเปิดดูจากตารางนั้นอีกครั้ง',
    'The inbound Mahachai–Wongwian Yai matrix keeps its direction and services separate from outbound trains; reopen it for the travel day.',
  ),
  'kts.src.bts_map': claim(
    'แผนที่ BTS แสดงสถานีวุฒากาศ S11 กับ Wutthakat Train Stop เป็นคนละป้ายชื่อ โดยไม่ได้บอกสภาพทางต่อระหว่างสองระบบ',
    'The BTS map labels Wutthakat Station S11 (สถานีวุฒากาศ S11) separately from Wutthakat Train Stop, without describing the transfer path between them.',
  ),
  'kts.src.bts_lift': claim(
    'คำแนะนำสถานีวุฒากาศให้ผู้ใช้ลิฟต์กดปุ่มลูกศรเพื่อติดต่อเจ้าหน้าที่; ขั้นตอนนี้จบภายในสถานี ส่วนทางต่อไปยังที่หยุดรถยังต้องดูสภาพจริง',
    'Wutthakat Station (สถานีวุฒากาศ) guidance tells lift users to press the arrow button to contact staff; that procedure ends at the station, while the onward path still needs observation.',
  ),
  'kts.src.ajnu_corridor': claim(
    'งานปี 2566 อ่านแนวรถไฟวงเวียนใหญ่–มหาชัยร่วมกับคลอง พื้นที่ว่าง และทางจักรยานในระดับทั้งแนว ไม่ใช่สภาพทางวันนี้ในวงอ้างอิง',
    'The 2023 study reads the Wongwian Yai–Mahachai corridor with canals, vacant space and cycling facilities at corridor scale, not today’s path inside this reference area.',
  ),
  'kts.src.bma_youth_story': claim(
    'กิจกรรม กทม. วันที่ 21 มิถุนายน 2568 ให้เยาวชนจากโรงเรียนและชุมชนเล่าเส้นทางคลองผ่านวัด ชุมชน และร้านค้า เป็นเหตุการณ์ครั้งนั้น ไม่ใช่บุคลิกถาวร',
    'The BMA programme on 21 June 2025 involved young people from schools and communities in interpreting a canal route through temples, communities and shops; it was one dated event, not a permanent persona.',
  ),
  'kts.src.bma_tourism_study': claim(
    'งานศึกษา กทม. ระบุว่าแนวย่านท่องเที่ยวฝั่งตะวันตกวาดได้ไม่แม่นยำ วงอ้างอิงนี้จึงไม่ใช่เขตท่องเที่ยว เขตปกครอง หรือความเห็นร่วมของชุมชน',
    'The BMA study says a western-Bangkok tourism-area line cannot be drawn precisely; this reference ring is not a tourism district, administrative boundary or community consensus.',
  ),
}

const ratchadaWestClaims = {
  'rw.claim.corridor_boundary_context': claim(
    'ชื่อ “รัชดา-ตะวันตก” ในหน้านี้กำกับขอบเขตอ้างอิง ไม่ใช่ชื่อเขตหรือแขวง; สำนักงานเขตห้วยขวางอธิบายถนนรัชดาภิเษกว่าเป็นถนนสำคัญที่สัมพันธ์กับเส้นแบ่งเขต แต่ไม่ได้ตั้งพื้นที่สาธารณะชื่อ “รัชดา-ตะวันตก”',
    '“Ratchada-West” (รัชดา-ตะวันตก) is a reference label on this page, not a district or khwaeng name. Huai Khwang District (เขตห้วยขวาง) describes Ratchadaphisek Road (ถนนรัชดาภิเษก) as an important road related to district seams, but it does not define a public place called “Ratchada-West.”',
  ),
  'rw.claim.exit2': claim(
    'หน้าสถานี BL19 ของ BEM วางรัชดาภิเษกซอย 8 อาคารทรูทาวเวอร์ และอาคารจอดแล้วจรไว้กับทางออก 2; รายชื่อนี้บอกทิศของทางออก ไม่ได้บอกว่าสถานที่ทั้งหมดอยู่ในขอบเขตอ้างอิง',
    'BEM’s BL19 page places Ratchada Soi 8 (รัชดาภิเษกซอย 8), True Tower (อาคารทรูทาวเวอร์) and the park-and-ride building at Exit 2. The list orients the exit; it does not place every destination inside this reference boundary.',
  ),
  'rw.claim.exit3': claim(
    'หน้าสถานีเดียวกันวางสถานเอกอัครราชทูตจีน อาคาร AIA เอสพลานาด และตลาดหลักทรัพย์แห่งประเทศไทยไว้กับทางออก 3; นี่คือกลุ่มปลายทางของทางออก ไม่ใช่คำนิยามย่านหนึ่งผืน',
    'The same station page places the Embassy of China (สถานเอกอัครราชทูตจีน), AIA, Esplanade (เอสพลานาด) and the Stock Exchange of Thailand (ตลาดหลักทรัพย์แห่งประเทศไทย) at Exit 3. This is an exit-facing destination group, not one neighbourhood definition.',
  ),
  'rw.claim.exit4': claim(
    'หน้าสถานีเดียวกันวางถนนเทียมร่วมมิตร เดอะสตรีท บิ๊กซีเอ็กซ์ตร้า และโฮมโปรไว้กับทางออก 4; รายชื่อนี้แยกอีกหน้าหนึ่งของเมืองออกจากทางออก 2 และ 3',
    'The same station page places Thiam Ruam Mit Road (ถนนเทียมร่วมมิตร), The Street (เดอะสตรีท), Big C Extra (บิ๊กซีเอ็กซ์ตร้า) and HomePro (โฮมโปร) at Exit 4, separating another city-facing branch from Exits 2 and 3.',
  ),
  'rw.claim.street_names': claim(
    'ทะเบียนถนนของสำนักงานเขตดินแดงมีชื่อถนนนาทองและรัชดาภิเษกซอย 3 แต่ยังไม่บอกว่าช่วงใดของถนนสองสายนี้ตรงกับชื่อ “รัชดา-ตะวันตก” ในหน้านี้',
    'The street register of Din Daeng District (เขตดินแดง) names Na Thong Road (ถนนนาทอง) and Ratchadaphisek Soi 3 (รัชดาภิเษกซอย 3), but it does not say which segments correspond to this page’s “Ratchada-West” label.',
  ),
}

const klongTonSaiClaims = {
  'kts.claim.same_name_resolution': claim(
    'ชื่อ “คลองต้นไทรใต้” ในหน้านี้หมายถึงวงอ้างอิงฝั่งบางค้อ–วุฒากาศ ไม่ใช่แขวงคลองต้นไทร เขตคลองสาน ซึ่งเป็นอีกพื้นที่หนึ่งฝั่งแม่น้ำเจ้าพระยา',
    '“Klong Ton Sai-South” (คลองต้นไทรใต้) on this page refers to a Bang Kho–Wutthakat (บางค้อ–วุฒากาศ) reference area, not Khlong Ton Sai khwaeng (แขวงคลองต้นไทร) in Khlong San District (เขตคลองสาน) across the Chao Phraya River (แม่น้ำเจ้าพระยา).',
  ),
  'kts.claim.halt_identity_sequence': claim(
    'ตารางการรถไฟฯ ฉบับปี 2565 วางที่หยุดรถคลองต้นไทรไว้ระหว่างจอมทองกับวุฒากาศบนสายวงเวียนใหญ่–มหาชัย; ใช้ลำดับนี้แยกตัวสถานีได้ แต่ไม่ใช้แทนเวลาเดินรถวันนี้',
    'The State Railway’s 2022 timetable places Khlong Ton Sai Halt (ที่หยุดรถคลองต้นไทร) between Chom Thong (จอมทอง) and Wutthakat (วุฒากาศ) on the Wongwian Yai–Mahachai line (สายวงเวียนใหญ่–มหาชัย). The sequence distinguishes the halt; it is not today’s timetable.',
  ),
  'kts.claim.live_matrix_shell': claim(
    'หน้าตารางของการรถไฟฯ ใช้ตารางแบบโหลดข้อมูลและระบุ Update: 2026; เวลาและขบวนที่จอดคลองต้นไทรจึงควรดูจากหน้าผู้ให้บริการอีกครั้งในวันเดินทาง',
    'The State Railway timetable uses a dynamically loaded matrix marked “Update: 2026.” Reopen the operator page on the travel day for the services and times that call at Khlong Ton Sai Halt (ที่หยุดรถคลองต้นไทร).',
  ),
  'kts.claim.bts_separate_labels': claim(
    'แผนที่ BTS แสดงสถานีวุฒากาศ S11 และ Wutthakat Train Stop แยกกัน; การอยู่บนแผนที่เดียวกันไม่ได้บอกว่าทางต่อระหว่างสองระบบเดินง่ายหรือไร้ขั้น',
    'The BTS map labels Wutthakat Station S11 (สถานีวุฒากาศ S11) separately from Wutthakat Train Stop. Sharing one network map does not establish an easy or step-free transfer between them.',
  ),
  'kts.claim.bts_lift': claim(
    'คำแนะนำของ BTS สำหรับสถานีวุฒากาศให้ผู้ใช้ลิฟต์กดปุ่มลูกศรเพื่อติดต่อเจ้าหน้าที่; ขั้นตอนนี้จบที่ภายในสถานี ส่วนทางต่อไปยังที่หยุดรถคลองต้นไทรยังต้องดูสภาพจริง',
    'BTS guidance for Wutthakat Station (สถานีวุฒากาศ) tells lift users to press the arrow button to contact staff. That procedure ends at the station; the onward path to Khlong Ton Sai Halt still needs observation.',
  ),
  'kts.claim.corridor_study': claim(
    'งานศึกษาปี 2566 อ่านแนวรถไฟวงเวียนใหญ่–มหาชัยร่วมกับคลอง พื้นที่ว่าง และทางจักรยานในระดับทางเดินรถทั้งแนว; ขนาดการศึกษานี้ช่วยตั้งคำถาม แต่ไม่บอกสภาพทางในวงอ้างอิงวันนี้',
    'A 2023 study reads the Wongwian Yai–Mahachai rail corridor together with canals, vacant space and dispersed cycling facilities. Its corridor scale frames questions; it does not describe today’s path inside this reference area.',
  ),
  'kts.claim.youth_story': claim(
    'กิจกรรม กทม. วันที่ 21 มิถุนายน 2568 ให้เยาวชนจากโรงเรียนและชุมชนเรียนรู้การเล่าเส้นทางคลองผ่านวัด ชุมชน และร้านค้า; นี่เป็นกิจกรรมหนึ่งครั้งที่เห็นบทบาทของคนท้องถิ่น ไม่ใช่บุคลิกถาวรของพื้นที่',
    'A Bangkok activity on 21 June 2025 involved young people from schools and communities in interpreting a canal route through temples, communities and shops. It shows local agency in one dated programme, not a permanent neighbourhood persona.',
  ),
  'kts.claim.tourism_boundary_caution': claim(
    'รายงานศึกษาการท่องเที่ยวของ กทม. ระบุเองว่าแนวย่านท่องเที่ยวกำหนดได้ไม่แม่นยำ; หน้านี้จึงแยกวงอ้างอิงออกจากเขตท่องเที่ยว เขตปกครอง และความรู้สึกร่วมของชุมชน',
    'A Bangkok tourism study says its tourism-area boundary cannot be drawn precisely. This page therefore keeps its reference ring separate from a tourism district, an administrative boundary or community consensus.',
  ),
}

const packConfig = ({
  locale,
  kind,
  mappedClaimIds,
  claims,
  selectedStorySpineId,
  excludedSourceIds = [],
  mediaSelectionReview,
  th,
  en,
  quality,
}) => ({ locale, kind, mappedClaimIds, claims, selectedStorySpineId, excludedSourceIds, mediaSelectionReview, pack: { th, en }, quality })

const configs = {
  [ids.ratchadaWest]: packConfig({
    locale: { id: ids.ratchadaWest, rank: 24, slug: 'ratchada-west', nameTh: 'รัชดา-ตะวันตก', nameEn: 'Ratchada-West' },
    kind: 'entity_resolution_pack',
    mappedClaimIds: Object.keys(ratchadaWestClaims),
    claims: ratchadaWestClaims,
    selectedStorySpineId: 'rw.spine.name_before_story',
    excludedSourceIds: ['rw.src.culture_en_compromised', 'rw.src.citymeter_joined_input_r7'],
    mediaSelectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_no_exact_candidate_for_unresolved_entity',
      priorHeroDisposition: 'not_applicable_no_prior_baseline',
      failedGates: ['no_exact_file_candidate_revalidated', 'entity_identity_unresolved', 'story_fit_unresolved_until_destination_is_named'],
      note: 'Ratchada-West has no prior hero in the 35-image baseline and no exact file candidate in this rebuild. Because the public name still resolves to several exits, roads and destination groups, entity identity and story fit fail before a location, crop or privacy review could approve a hero.',
    },
    th: {
      label: '“รัชดา-ตะวันตก” ยังไม่ใช่ชื่อย่านสาธารณะที่ชี้ปลายทางเดียวได้; หน้าสถานีและทะเบียนถนนกลับแยกพื้นที่ออกเป็นหลายทิศ หลายถนน และหลายกลุ่มปลายทาง',
      labelClaims: ['rw.claim.corridor_boundary_context', 'rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4'],
      reason: 'ทางออก 2, 3 และ 4 หันไปหาคนละหน้าของเมือง การเลือกทางออกจึงมีผลต่อปลายทาง แต่รายชื่อบนป้ายยังไม่ทำให้คำว่า “ตะวันตก” กลายเป็นขอบเขตย่านหรือเส้นเดิน',
      reasonClaims: ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4', 'rw.claim.corridor_boundary_context'],
      knownTitle: 'อ่านชื่อผ่านทางออกและถนนที่มีชื่อจริง',
      questionTitle: 'ระบุปลายทางก่อนเลือกรัชดาฝั่งใด',
      safeTitle: 'ใช้หน้านี้ได้อย่างไรตอนนี้',
      knownRows: [
        ['คำว่า “ตะวันตก” ยังไม่ใช่เขต', ['rw.claim.corridor_boundary_context']],
        ['ทางออก 2 หันไปทางซอย 8 และทรูทาวเวอร์', ['rw.claim.exit2']],
        ['ทางออก 3 หันไปทางสถานทูต AIA เอสพลานาด และ SET', ['rw.claim.exit3']],
        ['ทางออก 4 หันไปทางเทียมร่วมมิตรและกลุ่มค้าปลีก', ['rw.claim.exit4']],
        ['นาทองกับรัชดาซอย 3 เป็นชื่อถนน ไม่ใช่ขอบเขต “West”', ['rw.claim.street_names']],
      ],
      safeRows: [
        ['เลือกชื่อปลายทางเต็ม', 'บอกชื่ออาคาร ถนน หรือสถาบันที่ต้องการไป แทนการบอกเพียง “รัชดาฝั่งตะวันตก”', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['ใช้ขอบเขตเป็นตัวช่วยค้น', 'วงอ้างอิงช่วยคัดคำถามและจุดที่ควรตามต่อ แต่ไม่แทนเขต แขวง หรือชื่อที่คนทั่วไปใช้', ['rw.claim.corridor_boundary_context', 'rw.claim.street_names']],
      ],
      questions: [
        ['ปลายทางเต็มคืออาคาร ถนน หรือสถาบันใด?', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['ต้องใช้ทางออกใด และช่วงต่อจากทางออกมีทางข้าม พื้น และทางกลับแบบใด?', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['ชื่อ “รัชดา-ตะวันตก” มาจากใคร และแบ่งจากอะไร?', ['rw.claim.corridor_boundary_context']],
        ['ช่วงของถนนนาทองหรือรัชดาซอย 3 ที่ต้องการไปอยู่ตรงไหน?', ['rw.claim.street_names']],
      ],
      nextAction: 'ก่อนเดินทาง ให้เปลี่ยนชื่อกว้างเป็นชื่อปลายทางเต็มและทางออกที่ตรงกัน แล้วดูทางข้ามกับทางกลับของช่วงนั้นโดยเฉพาะ',
      nextClaims: ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4', 'rw.claim.street_names'],
    },
    en: {
      label: '“Ratchada-West” (รัชดา-ตะวันตก) is not yet one public neighbourhood destination. The station page and street register divide the area into different exit directions, roads and destination groups.',
      labelClaims: ['rw.claim.corridor_boundary_context', 'rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4'],
      reason: 'Exits 2, 3 and 4 face different pieces of city. The choice matters for the destination, but a station sign does not turn “West” into a neighbourhood boundary or walking route.',
      reasonClaims: ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4', 'rw.claim.corridor_boundary_context'],
      knownTitle: 'Read the label through real exits and street names',
      questionTitle: 'Name the destination before choosing a side of Ratchada',
      safeTitle: 'How this page can help now',
      knownRows: [
        ['“West” is not a district', ['rw.claim.corridor_boundary_context']],
        ['Exit 2 faces Soi 8 and True Tower', ['rw.claim.exit2']],
        ['Exit 3 faces the embassy, AIA, Esplanade and SET', ['rw.claim.exit3']],
        ['Exit 4 faces Thiam Ruam Mit and a retail group', ['rw.claim.exit4']],
        ['Na Thong and Ratchada Soi 3 are street names, not the “West” boundary', ['rw.claim.street_names']],
      ],
      safeRows: [
        ['Use the full destination name', 'Name the building, road or institution instead of saying only “west Ratchada.”', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['Use the ring to focus the search', 'The reference ring narrows follow-up questions; it does not replace a district, khwaeng or commonly used place name.', ['rw.claim.corridor_boundary_context', 'rw.claim.street_names']],
      ],
      questions: [
        ['What is the full building, road or institution name?', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['Which exit fits, and what are the crossings, surface and return after it?', ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4']],
        ['Who uses “Ratchada-West,” and what does it divide?', ['rw.claim.corridor_boundary_context']],
        ['Which part of Na Thong Road or Ratchada Soi 3 is intended?', ['rw.claim.street_names']],
      ],
      nextAction: 'Replace the broad label with the full destination and matching exit, then check that specific crossing and return.',
      nextClaims: ['rw.claim.exit2', 'rw.claim.exit3', 'rw.claim.exit4', 'rw.claim.street_names'],
    },
    quality: {
      assessment: 'entity_resolution_reader_pack',
      strengthsTh: ['แยกชื่อผลิตภัณฑ์ออกจากเขตและถนนทางการ', 'ใช้ทางออกสามทิศช่วยตัดสินใจโดยไม่แต่งเส้นทาง', 'ผูกทุกข้อความกับหน้าสถานีหรือทะเบียนถนน'],
      gapTh: 'ยังไม่รู้เจ้าของความหมายของคำว่า “ตะวันตก” และยังไม่มีทางเข้า–ทางกลับที่สำรวจครบ',
      actionTh: 'ระบุชื่อปลายทางและสำรวจช่วงจากทางออกถึงปลายทางพร้อมทางกลับ',
    },
  }),
  [ids.klongTonSaiSouth]: packConfig({
    locale: { id: ids.klongTonSaiSouth, rank: 65, slug: 'klong-ton-sai-south', nameTh: 'คลองต้นไทรใต้', nameEn: 'Klong Ton Sai-South' },
    kind: 'field_verification_pack',
    mappedClaimIds: Object.keys(klongTonSaiClaims),
    claims: klongTonSaiClaims,
    selectedStorySpineId: 'kts.spine.two_rail_layers',
    excludedSourceIds: ['kts.src.citymeter_joined_input_r7'],
    mediaSelectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_no_exact_candidate_for_unverified_transfer',
      priorHeroDisposition: 'not_applicable_no_prior_baseline',
      failedGates: ['no_exact_file_candidate_revalidated', 'exact_location_and_boundary_relation_unverified', 'story_fit_unresolved_between_two_rail_systems'],
      note: 'Klong Ton Sai-South has no prior hero in the 35-image baseline and no exact file candidate in this rebuild. The halt, BTS station and the transfer between them remain different unverified thresholds, so exact location and transfer-story fit fail and no hero is selected.',
    },
    th: {
      knownTitle: 'ชื่อเดียวกัน แต่คนละฝั่งและคนละระบบราง',
      questionTitle: 'สิ่งที่ต้องดูในพื้นที่จริงก่อนต่อรถ',
      safeTitle: 'ใช้ข้อมูลนี้วางแผนได้แค่ไหน',
      knownRows: [
        ['คลองต้นไทรใต้ไม่ใช่แขวงคลองต้นไทร', ['kts.claim.same_name_resolution']],
        ['ที่หยุดรถอยู่ระหว่างจอมทองกับวุฒากาศในตารางปี 2565', ['kts.claim.halt_identity_sequence']],
        ['ตารางวันนี้ต้องเปิดจากผู้ให้บริการอีกครั้ง', ['kts.claim.live_matrix_shell']],
        ['BTS วุฒากาศกับ Wutthakat Train Stop เป็นคนละป้ายในแผนที่', ['kts.claim.bts_separate_labels']],
        ['การใช้ลิฟต์ที่ BTS มีขั้นตอนติดต่อเจ้าหน้าที่', ['kts.claim.bts_lift']],
        ['งานศึกษาทางเดินรถมองราง คลอง และพื้นที่ว่างในสเกลใหญ่กว่าวงอ้างอิงนี้', ['kts.claim.corridor_study']],
        ['เยาวชนเคยเล่าเส้นทางคลองในกิจกรรมที่มีวันกำกับ', ['kts.claim.youth_story']],
        ['ขอบเขตท่องเที่ยวกับขอบเขตอ้างอิงไม่ใช่สิ่งเดียวกัน', ['kts.claim.tourism_boundary_caution']],
      ],
      safeRows: [
        ['แยกสามสิ่งก่อนออกเดินทาง', 'แยกแขวงคลองต้นไทร ที่หยุดรถคลองต้นไทร และสถานีวุฒากาศออกจากกันทุกครั้ง', ['kts.claim.same_name_resolution', 'kts.claim.halt_identity_sequence', 'kts.claim.bts_separate_labels']],
        ['ใช้ตารางของวันนั้น', 'เลือกขบวนจากหน้าการรถไฟฯ ในวันเดินทาง และเตรียมทางเลือกเมื่อขบวนไม่จอด', ['kts.claim.live_matrix_shell', 'kts.claim.halt_identity_sequence']],
      ],
      questions: [
        ['ป้าย ทางเข้า และชานชาลาของที่หยุดรถอยู่ตรงไหน?', ['kts.claim.halt_identity_sequence']],
        ['ขบวนไปและกลับใดจอดในวันที่เดินทาง?', ['kts.claim.live_matrix_shell']],
        ['ทางระหว่าง BTS วุฒากาศกับที่หยุดรถมีทางข้าม ขั้น พื้นผิว และช่วงที่ไม่ใช่ทางสาธารณะหรือไม่?', ['kts.claim.bts_separate_labels', 'kts.claim.bts_lift']],
        ['ถ้าใช้ลิฟต์ ต้องติดต่อเจ้าหน้าที่ตรงจุดใดและมีทางเลือกเมื่อใช้ไม่ได้?', ['kts.claim.bts_lift']],
        ['จุดคลอง วัด หรือชุมชนใดอยู่ในวงอ้างอิงจริง และจุดใดเป็นเพียงบริบทข้างเคียง?', ['kts.claim.corridor_study', 'kts.claim.youth_story', 'kts.claim.tourism_boundary_caution']],
      ],
      nextAction: 'เริ่มจากการแยกชื่อสามระบบ เปิดตารางการรถไฟฯ ของวันนั้น แล้วสำรวจช่วงต่อ BTS–ที่หยุดรถทั้งขาไปและขากลับก่อนสร้างเส้นเที่ยว',
      nextClaims: ['kts.claim.same_name_resolution', 'kts.claim.live_matrix_shell', 'kts.claim.bts_separate_labels', 'kts.claim.bts_lift'],
    },
    en: {
      knownTitle: 'One similar name, two sides of the river and two rail systems',
      questionTitle: 'What to inspect before attempting the transfer',
      safeTitle: 'How far this information can take you',
      knownRows: [
        ['Klong Ton Sai-South is not Khlong Ton Sai khwaeng', ['kts.claim.same_name_resolution']],
        ['The 2022 timetable places the halt between Chom Thong and Wutthakat', ['kts.claim.halt_identity_sequence']],
        ['Reopen the operator timetable for today’s calls', ['kts.claim.live_matrix_shell']],
        ['BTS Wutthakat and Wutthakat Train Stop have separate map labels', ['kts.claim.bts_separate_labels']],
        ['Lift use at BTS Wutthakat includes a staff-contact step', ['kts.claim.bts_lift']],
        ['A corridor study works at a wider scale than this reference area', ['kts.claim.corridor_study']],
        ['Young people interpreted a canal route in one dated programme', ['kts.claim.youth_story']],
        ['A tourism area and this reference ring are not the same thing', ['kts.claim.tourism_boundary_caution']],
      ],
      safeRows: [
        ['Separate three things first', 'Keep Khlong Ton Sai khwaeng, Khlong Ton Sai Halt and BTS Wutthakat distinct in every instruction.', ['kts.claim.same_name_resolution', 'kts.claim.halt_identity_sequence', 'kts.claim.bts_separate_labels']],
        ['Use the timetable for that day', 'Choose a service on the State Railway page and keep an alternative if it does not call.', ['kts.claim.live_matrix_shell', 'kts.claim.halt_identity_sequence']],
      ],
      questions: [
        ['Where are the halt sign, entrance and platform?', ['kts.claim.halt_identity_sequence']],
        ['Which outbound and return services call on the travel day?', ['kts.claim.live_matrix_shell']],
        ['Does the BTS-to-halt transfer include crossings, steps, difficult surfaces or non-public space?', ['kts.claim.bts_separate_labels', 'kts.claim.bts_lift']],
        ['Where does a lift user contact staff, and what is the alternative if it is unavailable?', ['kts.claim.bts_lift']],
        ['Which canals, temples or communities are inside the ring, and which are only nearby context?', ['kts.claim.corridor_study', 'kts.claim.youth_story', 'kts.claim.tourism_boundary_caution']],
      ],
      nextAction: 'Separate the three names, reopen the State Railway timetable and inspect the BTS-to-halt connection in both directions before drawing a visit line.',
      nextClaims: ['kts.claim.same_name_resolution', 'kts.claim.live_matrix_shell', 'kts.claim.bts_separate_labels', 'kts.claim.bts_lift'],
    },
    quality: {
      assessment: 'field_verification_reader_pack',
      strengthsTh: ['แยกแขวง ที่หยุดรถ และสถานี BTS ออกจากกัน', 'เก็บเวลารถเป็นข้อมูลที่ต้องเปิดตามวัน', 'ใช้เรื่องคลองและชุมชนเป็นคำถาม ไม่ใช่เส้นเที่ยวสำเร็จรูป'],
      gapTh: 'ทางเข้า ชานชาลา ขบวนที่จอด ทางต่อระหว่างระบบ และทางกลับยังไม่สำรวจครบ',
      actionTh: 'สำรวจขาไป–กลับกับผู้ใช้ที่ต้องหลีกเลี่ยงขั้น และบันทึกทางเลือกเมื่อขบวนหรือลิฟต์ใช้ไม่ได้',
    },
  }),
}

const talatNoiClaims = {
  'tn-claim-community-identity': claim(
    'ตลาดน้อยในหน้านี้คือชุมชนริมน้ำและตรอกงานช่างรอบซอยวานิช 2 ภายในวงอ้างอิง ไม่ใช่ชื่อรวมของไชน่าทาวน์ เยาวราช หรือทรงวาดทั้งผืน',
    'Talat Noi (ตลาดน้อย) on this page is the riverside community and working-lane area around Soi Wanit 2 (ซอยวานิช 2) inside a reference ring, not a catch-all name for Chinatown (ไชน่าทาวน์), Yaowarat (เยาวราช) or Song Wat (ทรงวาด).',
  ),
  'tn-claim-machine-shop-museum': claim(
    'พิพิธตลาดน้อยอยู่ในอาคารโรงกลึงเก่าของกรมธนารักษ์และทำหน้าที่เล่าเรื่องชุมชน; ที่นี่จึงเป็นจุดเริ่มที่พางานกับคนกลับมาอยู่หน้ากำแพงถ่ายรูป',
    'Talat Noi Museum (พิพิธตลาดน้อย) occupies a former Treasury machine workshop and presents community stories, making work and people a better beginning than a photo wall.',
  ),
  'tn-claim-museum-hours': claim(
    'ข้อมูลทางการของพิพิธภัณฑ์ ณ วันที่ 9 สิงหาคม 2569 ระบุ อังคาร–ศุกร์ 08:30–16:30, เสาร์–อาทิตย์และวันหยุด 10:00–18:00 และปิดวันจันทร์; วันหยุดพิเศษอาจเปลี่ยนตารางนี้',
    'As of 9 August 2026, the museum’s official information listed Tuesday–Friday 08:30–16:30, weekends and holidays 10:00–18:00, and Monday closure. Special notices can change that schedule.',
  ),
  'tn-claim-museum-arrival-2026': claim(
    'หน้ากิจกรรมพิพิธภัณฑ์วันที่ 28 เมษายน 2569 แนะนำ MRT หัวลำโพง ทางออก 1 แล้วเดินประมาณ 900 เมตร หรือต่อมอเตอร์ไซค์รับจ้างไปท่าน้ำภาณุรังษี; คำแนะนำนี้มีวันกำกับและไม่ได้บอกสภาพทางตลอดช่วง',
    'A museum event page dated 28 April 2026 suggests Hua Lamphong MRT (MRT หัวลำโพง) Exit 1 and roughly 900 metres on foot, or a motorcycle taxi to Bhanurangsi Pier (ท่าน้ำภาณุรังษี). It is dated guidance and does not describe the whole path.',
  ),
  'tn-claim-work-heritage': claim(
    'ฐานข้อมูลชุมชนที่จัดทำและทบทวนในปี 2566 บันทึกงานโลหะ งานซ่อม และอะไหล่เป็นส่วนของมรดกการทำงานตลาดน้อย; ข้อความนี้ไม่แปลว่าทุกร้านยังทำแบบเดิมหรือเปิดให้เข้าไปดู',
    'A community record prepared and reviewed in 2023 treats metalwork, repair and vehicle parts as Talat Noi’s working heritage. It does not mean every workshop still operates in the same way or welcomes entry.',
  ),
  'tn-claim-multifaith-layer': claim(
    'ศาลเจ้าโจวซือกง ศาลเจ้าโรงเกือก และโบสถ์กาลหว่าร์เป็นศาสนสถานสามแห่งคนละชื่อในภูมิทัศน์มรดกของตลาดน้อย ไม่ใช่หมุดสีต่างกันในฉากเดียว',
    'Cho Su Kong Shrine (ศาลเจ้าโจวซือกง), Rong Kueak Shrine (ศาลเจ้าโรงเกือก) and Holy Rosary Church (โบสถ์กาลหว่าร์) are three separately named faith places in Talat Noi’s heritage landscape, not interchangeable pins in one scene.',
  ),
  'tn-claim-soundscape-case': claim(
    'งานชาติพันธุ์วรรณนาปี 2568 ฟังตลาดน้อยผ่านชีวิตของผู้อยู่อาศัยหนึ่งคน โดยเสียงงานโลหะและเสียงสุนัขเป็นทั้งสิ่งแวดล้อมและความสัมพันธ์; หนึ่งกรณีช่วยเปิดหู แต่พูดแทนทั้งชุมชนไม่ได้',
    'A 2025 ethnographic study listens to Talat Noi through one resident, where metalwork and dog sounds are both environment and relationship. One case can sharpen attention but cannot speak for the whole community.',
  ),
  'tn-claim-environment-sample': claim(
    'งานสำรวจนักท่องเที่ยวไทย 404 คนในปี 2567 ให้ภาพหลายด้าน: คะแนนความสะอาดรวมค่อนข้างสูง ขณะที่บางข้อเรื่องแยกขยะ ผนัง และกลิ่นอยู่ระดับปานกลาง; ผลนี้เป็นของกลุ่มตัวอย่างและช่วงเวลานั้น',
    'A 2024 survey of 404 Thai visitors reported a mixed environmental picture: relatively high overall cleanliness alongside moderate ratings on some waste-separation, wall and odour items. The findings belong to that sample and period.',
  ),
  'tn-claim-event-not-normal': claim(
    'Bangkok Design Week 2026 ใช้ตลาดน้อยเป็นส่วนหนึ่งของย่านจัดงาน แต่จำนวนคน โปรแกรม และบรรยากาศเทศกาลไม่ใช่ภาพแทนวันธรรมดา',
    'Bangkok Design Week 2026 used Talat Noi as part of an event district, but its crowds, programmes and festival atmosphere do not describe an ordinary day.',
  ),
  'tn-claim-respect-active-space': claim(
    'ตลาดน้อยยังเป็นพื้นที่ทำงาน อยู่อาศัย และสักการะ: เว้นทางให้รถเข็นกับการส่งของ ขออนุญาตก่อนถ่ายคนหรือภายใน และไม่ยืนขวางประตูบ้านหรือทางเข้าศาลเจ้า',
    'Talat Noi remains a place of work, residence and worship: yield to carts and deliveries, ask before photographing people or interiors, and keep home and shrine entrances clear.',
  ),
  'tn-claim-broader-district-cap': claim(
    'ข้อมูลย่านสร้างสรรค์เจริญกรุงช่วยอ่านบริบทวงกว้าง แต่ไม่ทำให้ทุกสถานที่ในเจริญกรุงกลายเป็นตลาดน้อย',
    'Charoen Krung (เจริญกรุง) Creative District material provides wider context; it does not turn every place along the road into Talat Noi.',
  ),
  'tn-claim-songwat-cap': claim(
    'เส้นทางสาธารณะบางชิ้นพาตลาดน้อยต่อไปทรงวาด หน้านี้แยกสองพื้นที่ก่อน เพื่อไม่ให้จุดของทรงวาดถูกเล่าเป็นส่วนของตลาดน้อยโดยอัตโนมัติ',
    'Some published walks continue from Talat Noi to Song Wat (ทรงวาด). This page separates the two areas so Song Wat places are not automatically narrated as Talat Noi.',
  ),
  'tn-claim-rong-edge': claim(
    'ศาลเจ้าโรงเกือกอยู่ชิดขอบเรื่องของหน้านี้ จึงอ่านเฉพาะตัวศาลเจ้าและทางเข้าที่กล่าวถึง ไม่ขยายความไปเป็นขอบเขตที่ดินหรือพื้นที่ชุมชนรอบข้าง',
    'Rong Kueak Shrine (ศาลเจ้าโรงเกือก) sits at the story’s edge, so this page discusses the shrine and named approach without extending that into a property or community boundary.',
  ),
  'tn-claim-street-art-dated': claim(
    'ภาพ Wikimedia Commons ปี 2020 บันทึกสตรีทอาร์ตบนผนังโรงงานน้ำปลาในเวลานั้น; ผนังเปลี่ยนได้ จึงใช้ภาพเป็นชั้นเวลา ไม่ใช่หมุดที่รับประกันว่ายังอยู่',
    'A 2020 Wikimedia Commons image records street art on a fish-sauce factory wall at that time. Walls change, so the image is a dated layer rather than a guaranteed current stop.',
  ),
}

const siamClaims = {
  'si-claim-locale-identity': claim(
    'สยามในหน้านี้ไม่ได้หมายถึงห้างเดียว แต่รวมถนนสยามสแควร์ สถานี BTS สยาม BACC และอาคารค้าปลีกกับวัฒนธรรมหลายแห่งที่มีผู้ดูแลคนละราย',
    'Siam (สยาม) on this page is not one mall. It includes the Siam Square (สยามสแควร์) streets, Siam BTS Station (สถานี BTS สยาม), Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC), and several retail and cultural properties under different custodians.',
  ),
  'si-claim-open-air-form': claim(
    'PMCU อธิบายสยามสแควร์เป็นย่านร้านแนวราบแบบเปิดโล่ง จึงควรอ่านหัวใจของพื้นที่ในระดับถนน ไม่ใช่เพียงทางเชื่อมเข้าอาคาร',
    'PMCU describes Siam Square (สยามสแควร์) as a low-rise, open-air shopping street, so its core can be read at street level rather than only as an approach to buildings.',
  ),
  'si-claim-gridded-low-rise-form': claim(
    'บทความสถาปัตยกรรมของจุฬาลงกรณ์มหาวิทยาลัยอธิบายสยามสแควร์ด้วยผังถนนตารางและอาคารแนวราบที่เคยรวมร้าน สำนักงาน และโรงภาพยนตร์บนที่ดินมหาวิทยาลัยใต้ถนนพระรามที่ 1',
    'A Chulalongkorn University (จุฬาลงกรณ์มหาวิทยาลัย) architecture paper describes Siam Square (สยามสแควร์) as a gridded, low-rise pattern of shops, offices and cinemas on university land south of Rama I Road (ถนนพระรามที่ 1).',
  ),
  'si-claim-soi7-schedule': claim(
    'หน้า PMCU ระบุสยามสแควร์ซอย 7 เป็น Walking Street วันศุกร์–อาทิตย์; ตารางนี้บอกวันที่ซอยจัดเป็น Walking Street ส่วนกิจกรรมและผู้แสดงขึ้นกับโปรแกรมของวันนั้น',
    'PMCU lists Siam Square Soi 7 (สยามสแควร์ซอย 7) as a Walking Street from Friday to Sunday. That schedule describes the street condition, not a guaranteed event or performance.',
  ),
  'si-claim-bts-current': claim(
    'ข้อมูลของผู้ให้บริการ BTS ณ วันที่ 9 สิงหาคม 2569 ระบุเวลาบริการของระบบ 05:00–01:00 และแยกเวลาเที่ยวสุดท้ายจากสยามตามทิศทาง; เวลาแต่ละทิศจึงไม่ควรถูกรวมเป็นตัวเลขเดียว',
    'As of 9 August 2026, the BTS operator listed network service hours of 05:00–01:00 and direction-specific last-train rows from Siam Station (สถานีสยาม). Those last trains should not be compressed into one time.',
  ),
  'si-claim-bacc-hours': claim(
    'BACC ระบุเวลาเปิดอังคาร–อาทิตย์ 10:00–20:00 ปิดวันจันทร์ ช่วงปีใหม่ และสงกรานต์ และเข้าชมทั่วไปฟรียกเว้นงานพิเศษ; ประกาศเฉพาะงานอาจต่างออกไป',
    'Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) lists Tuesday–Sunday opening from 10:00 to 20:00, closure on Mondays, New Year and Songkran, and free general admission except for special events.',
  ),
  'si-claim-bacc-public-art': claim(
    'BACC อธิบายตนเองเป็นพื้นที่ศิลปะและวัฒนธรรมสาธารณะ และเล่าประวัติการผลักดันทางพลเมืองกับโถงกลางไว้ในประวัติสถาบัน; ข้อความนี้ไม่ได้พูดแทนผลของทุกโปรแกรม',
    'Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) describes itself as a public art and culture space, with a civic campaign and central atrium in its institutional history. That account does not speak for the outcome of every programme.',
  ),
  'si-claim-bacc-accessibility': claim(
    'BACC ระบุรถเข็นให้ยืมเมื่อร้องขอ ห้องน้ำสำหรับรถเข็นทุกชั้น คุณลักษณะของลิฟต์ และลิฟต์จากทางเข้าฝั่ง BTS; รายการระดับอาคารนี้ไม่ครอบคลุมทางต่อเนื่องทั่วสยาม',
    'Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) lists wheelchairs on request, wheelchair toilets on every floor, lift features and a lift at the BTS-side entrance. These are building-level features, not a continuous accessibility statement for wider Siam (สยาม).',
  ),
  'si-claim-bacc-national-stadium-return': claim(
    'BACC ระบุว่าทางเข้าชั้น 3 เชื่อมกับ BTS สนามกีฬาแห่งชาติ; การเชื่อมนี้เป็นข้อมูลของอาคารและสถานี ไม่ได้บอกว่าช่วงถนนจากสยามไร้ขั้นต่อเนื่อง',
    'Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) says its third-floor entrance connects to National Stadium BTS Station (สถานี BTS สนามกีฬาแห่งชาติ). That building–station connection does not make the street section from Siam (สยาม) continuously step-free.',
  ),
  'si-claim-lido-reuse': claim(
    'ผู้ดูแล Lido Connect ระบุว่าโรงภาพยนตร์เดิมถูกปรับเป็นพื้นที่สร้างสรรค์และไลฟ์สไตล์ที่รองรับภาพยนตร์กับการแสดงสด; ความสามารถของสถานที่ไม่ใช่ตารางงานเฉพาะวัน',
    'Lido Connect (ลิโด้ คอนเน็คท์) says the former cinema was adapted into a creative and lifestyle venue with film and live-use halls. The venue’s capability is not a programme for a particular day.',
  ),
  'si-claim-lido-bts-link': claim(
    'หน้าติดต่อของ Lido Connect แนะนำผู้มาเยือนจาก BTS สยาม ทางออก 2; คำแนะนำนี้บอกทิศทาง ไม่ได้บอกว่าสภาพทางตลอดช่วงไร้ขั้น',
    'Lido Connect’s (ลิโด้ คอนเน็คท์) contact page directs visitors from Siam BTS Station (สถานี BTS สยาม) Exit 2. It gives a direction, not a step-free condition for the whole approach.',
  ),
  'si-claim-busking-capability': claim(
    'กทม. ลงรายการจุดแสดงขนาด 2×4 เมตรด้านหน้าสยามพารากอน สำหรับผู้แสดง 1–3 คน มีสองช่วงจองต่อวัน และไม่ให้ใช้ไฟฟ้า; ช่องจองไม่ได้แปลว่าจะมีการแสดงทุกครั้งที่มา',
    'Bangkok Metropolitan Administration (กรุงเทพมหานคร) lists a 2×4-metre performance spot outside Siam Paragon (สยามพารากอน) for one to three performers, with two daily booking windows and no electricity. A bookable spot does not mean a performance will occur on every visit.',
  ),
  'si-claim-retail-layers': claim(
    'หน้าผู้ดูแลระบุ Siam Center เปิดในปี 1973 และ Siam Discovery ในปี 1997 ก่อนการปรับโฉมภายหลัง; วันที่เหล่านี้ชี้ให้เห็นชั้นพัฒนาค้าปลีกหลายรุ่น ไม่ใช่ประวัติสยามทั้งย่าน',
    'The owner page dates Siam Center (สยามเซ็นเตอร์) to 1973 and Siam Discovery (สยามดิสคัฟเวอรี่) to 1997, followed by later renovations. The dates show different retail layers, not a complete history of Siam (สยาม).',
  ),
  'si-claim-event-not-normal': claim(
    'ตัวเลขผู้ร่วมงานสยามสแควร์สงกรานต์ 2026 จำนวน 1.53 ล้านคนที่ Nation รายงานเป็นยอดสะสมระหว่าง 10–15 เมษายน ไม่ใช่จำนวนคนหรือบรรยากาศของวันปกติ',
    'Nation reported 1.53 million cumulative visits to Siam Square (สยามสแควร์) during Songkran 2026 from 10–15 April. That special-event total is not ordinary daily footfall or atmosphere.',
  ),
  'si-claim-live-recheck': claim(
    'เวลา BTS เวลา BACC ตาราง Walking Street ซอย 7 และโปรแกรมที่ตั้งใจดูอยู่คนละหน้าและคนละผู้ดูแล จึงต้องดูข้อมูลล่าสุดแยกกัน',
    'BTS times, Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) hours, the Siam Square Soi 7 (สยามสแควร์ซอย 7) Walking Street schedule and a chosen programme belong to different custodians and need separate current checks.',
  ),
  'si-claim-public-commerce-seam': claim(
    'BACC ถนนเปิดโล่งของ PMCU และจุดแสดงที่ กทม. เปิดให้จองอยู่ใกล้กันแต่ใช้กติกาและผู้ดูแลคนละชุด; ความใกล้กันไม่ได้แปลว่าพื้นที่เหล่านี้มีโปรแกรมหรือการบริหารร่วมกัน',
    'Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC), PMCU’s open-air streets and the BMA bookable performance spot sit near one another but have different rules and custodians. Proximity does not mean shared management or programming.',
  ),
}

const taChangClaims = {
  'tc-claim-locale-identity': claim(
    'ท่าช้างในหน้านี้อ่านเป็นรอยต่อขนาดสั้นระหว่างปลายถนนหน้าพระลาน ถนนมหาราช และแนวท่าเรือเจ้าพระยา',
    'Ta Chang (ท่าช้าง) on this page is read as the compact seam between Na Phra Lan Road (ถนนหน้าพระลาน), Maharat Road (ถนนมหาราช) and the Chao Phraya River (แม่น้ำเจ้าพระยา) piers.',
  ),
  'tc-claim-name-history': claim(
    'แหล่งของมหาวิทยาลัยและผู้ดูแลพื้นที่เชื่อมชื่อท่าช้างกับการใช้ท่าน้ำหลวงในอดีต; เรื่องนี้เป็นประวัติของชื่อ ไม่ใช่กิจกรรมที่ยังเกิดขึ้นในปัจจุบัน',
    'University and place-owner accounts connect the name Ta Chang (ท่าช้าง) with an earlier royal-landing use. It is a history of the name, not a present-day activity.',
  ),
  'tc-claim-pier-street-connection': claim(
    'บัญชีโครงสร้างกรมเจ้าท่าปี 2567 ระบุท่าช้างใต้เชื่อมกับถนนหน้าพระลานและถนนมหาราช ทำให้เห็นจุดต่อระหว่างแม่น้ำกับถนนอย่างเป็นรูปธรรม',
    'A 2024 Marine Department structure record links Tha Chang South Pier (ท่าช้างใต้) with Na Phra Lan Road (ถนนหน้าพระลาน) and Maharat Road (ถนนมหาราช), making the river–street joint explicit.',
  ),
  'tc-claim-two-pier-faces': claim(
    'บัญชีกรมเจ้าท่าปี 2567 แยกท่าช้างเหนือกับท่าช้างใต้ออกจากกัน; ชื่อเดียวบนแผนที่จึงไม่ควรถูกใช้เดาว่าต้องขึ้นเรือที่โครงสร้างใด',
    'The Marine Department’s 2024 records distinguish Tha Chang North Pier (ท่าช้างเหนือ) from Tha Chang South Pier (ท่าช้างใต้). One map label should not be used to guess the boarding structure.',
  ),
  'tc-claim-n9-current': claim(
    'ข้อมูลในตาราง Chao Phraya Tourist Boat ณ วันที่ 9 สิงหาคม 2569 ระบุจุดจอด N9 ท่าช้างและเวลาเที่ยวเรือ; ข้อมูลนี้เป็นของ Tourist Boat ไม่ครอบคลุมเรือข้ามฟากหรือผู้ให้บริการรายอื่น',
    'As of 9 August 2026, the Chao Phraya Tourist Boat (เรือท่องเที่ยวเจ้าพระยา) timetable listed N9 Tha Chang (N9 ท่าช้าง) and service times. It applies to that operator, not ferries or other boat services.',
  ),
  'tc-claim-live-recheck': claim(
    'ชื่อท่า เวลาเที่ยวสุดท้าย และค่าโดยสารเปลี่ยนได้ตามผู้ให้บริการและวันเดินทาง จึงควรดูจากหน้าของบริการที่จะใช้โดยตรง',
    'Pier names, last departures and fares can vary by operator and travel day, so they should be read from the page of the service being used.',
  ),
  'tc-claim-plaza-bookable': claim(
    'กทม. ลงรายการลานริมน้ำท่าช้างขนาด 30×10 เมตรพร้อมช่วงจองการแสดง; ช่องจองบอกความสามารถของพื้นที่ ส่วนโปรแกรมแต่ละวันขึ้นกับรายการกิจกรรม',
    'Bangkok Metropolitan Administration (กรุงเทพมหานคร) lists the Tha Chang (ท่าช้าง) riverside plaza as a 30×10-metre space with performance booking windows. Bookable capacity does not promise a performance every day.',
  ),
  'tc-claim-filming-nonobstruction': claim(
    'ในส่วนขออนุญาตถ่ายทำซึ่งแยกจากตารางจองดนตรี หน้า กทม. กำหนดให้งานถ่ายทำไม่ปิดหรือกีดขวางทางสาธารณะ; เงื่อนไขนี้เป็นของงานถ่ายทำ ไม่ใช่กฎรวมของทุกกิจกรรมในย่าน',
    'In a filming-permit section separate from music booking, the Bangkok Metropolitan Administration (กรุงเทพมหานคร) page requires filming not to close or obstruct public passage. It is a filming condition, not a blanket rule for every activity in Ta Chang (ท่าช้าง).',
  ),
  'tc-claim-campus-history': claim(
    'มหาวิทยาลัยศิลปากรบันทึกว่าวังท่าพระเป็นฐานของคณะยุคแรกและเป็นที่ตั้งที่คณะโบราณคดีย้ายเข้ามา พื้นที่เรียนรู้จึงเป็นส่วนหนึ่งของเรื่องท่าช้าง ไม่ใช่เพียงฉากอาคารเก่า',
    'Silpakorn University (มหาวิทยาลัยศิลปากร) records Wang Tha Phra (วังท่าพระ) as a base for its early faculties and the place to which the Faculty of Archaeology moved. The learning institution is part of Ta Chang’s story, not merely an old-building backdrop.',
  ),
  'tc-claim-campus-visual-seam': claim(
    'หอสมุดวังท่าพระอธิบายอาคารของตนว่าเปิดความสัมพันธ์ทางสายตาไปยังประตูวัง กำแพงวัด และอาคารอนุรักษ์; มุมที่เห็นจริงย่อมต่างกันตามตำแหน่งและพื้นที่ที่เปิด',
    'The Wang Tha Phra Library (หอสมุดวังท่าพระ) describes its building as opening visual relationships to the palace gate, temple wall and conserved buildings. This is the institution’s design account, not a promise of the view from every position.',
  ),
  'tc-claim-rowhouse-seam': claim(
    'คลังรัตนโกสินทร์ของมหาวิทยาลัยศิลปากรบันทึกแนวอาคารแถวเก่าและการค้าในพื้นที่ท่าช้าง ทำให้ทางลงเรืออ่านได้ทั้งเป็นแนวคมนาคมและหน้าถนนของผู้คน',
    'Silpakorn University’s Rattanakosin archive records old rowhouse fabric and commerce in the Tha Chang (ท่าช้าง) area, so the approach to the pier can be read as both transport infrastructure and a lived street frontage.',
  ),
  'tc-claim-walkable-pier-chain': claim(
    'ผู้ดูแลท่ามหาราชแนะนำผู้มาเยือนให้เดินจาก N9 ท่าช้างไปยังพื้นที่ของตน; คำแนะนำนี้บอกทางเชื่อม ส่วนพื้น ขั้น และบริการที่เปิดยังต้องดู ณ จุดนั้น',
    'Tha Maharaj’s (ท่ามหาราช) owner directs visitors to walk from N9 Tha Chang (N9 ท่าช้าง) to its property. The direction establishes a connection, not the path condition or step-free access.',
  ),
  'tc-claim-public-entry-cap': claim(
    'หน้าประวัติและหน้าหอสมุดของมหาวิทยาลัยศิลปากรไม่ได้เปิดสิทธิ์เข้าพื้นที่ภายในทุกส่วนโดยอัตโนมัติ จึงควรอ่านแนววังท่าพระจากพื้นที่สาธารณะก่อนและดูประกาศของมหาวิทยาลัยแยกต่างหาก',
    'Silpakorn University (มหาวิทยาลัยศิลปากร) history and library pages do not automatically grant public entry to every interior campus space. Read the Wang Tha Phra (วังท่าพระ) seam first from public space and treat university notices separately.',
  ),
}

const sourceConfig = ({ locale, mappedClaimIds, claims, selectedStorySpineId, excludedSourceIds = [], sourceReplacements = [], mediaSelectionReview, th, en, quality }) => ({
  locale,
  kind: 'source_limited_planning_draft',
  mappedClaimIds,
  claims,
  selectedStorySpineId,
  excludedSourceIds,
  sourceReplacements,
  mediaSelectionReview,
  reader: { th, en },
  quality,
})

Object.assign(configs, {
  [ids.talatNoi]: sourceConfig({
    locale: { id: ids.talatNoi, rank: 11, slug: 'talat-noi', nameTh: 'ตลาดน้อย', nameEn: 'Talat Noi' },
    mappedClaimIds: Object.keys(talatNoiClaims),
    claims: talatNoiClaims,
    selectedStorySpineId: 'tn-spine-1',
    excludedSourceIds: ['tn-src-culturio'],
    mediaSelectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_after_full_revalidation',
      priorHeroDisposition: 'withheld_after_revalidation',
      failedGates: ['exact_original_health_not_rechecked', 'boundary_containment_unresolved', 'currentness_2009', 'story_fit_generic_neighbourhood_hero'],
      note: 'The exact Sieng_Kong_Zone_(Soi_Wanit_2)_in_Samphanthawong_District,_Bangkok,_Thailand.jpg page supplied creator, CC BY-SA 3.0, 2592×1944 pixels and the 14 July 2009 capture date. The retained pilot row still marked original URL health and boundary relation unresolved, and explicitly limited the file to historical comparison rather than a current generic neighbourhood hero; currentness and story fit therefore fail.',
    },
    th: {
      scopeNote: 'หน้านี้อ่านตลาดน้อยผ่านพิพิธภัณฑ์ ตรอกงาน และพื้นที่ศรัทธารอบซอยวานิช 2 ภายในวงอ้างอิง ไม่ใช่เขตปกครอง แนวที่ดิน หรือชื่อรวมของไชน่าทาวน์กับทรงวาด',
      truthStatement: 'ตลาดน้อยชัดขึ้นเมื่อผู้มาเยือนให้งาน บ้าน และพื้นที่ศรัทธามาก่อนภาพผนัง',
      quickAnswer: 'เหมาะกับคนที่อยากเริ่มจากพิพิธตลาดน้อย แล้วอ่านตรอกงานสั้น ๆ จากพื้นที่สาธารณะ; ไม่เหมาะกับผู้ที่ต้องการให้ทางจากหัวลำโพงไร้ขั้นตลอดช่วง ร้านงานช่างทุกแห่งเปิดรับผู้มาเยือน หรือผนังสตรีทอาร์ตปี 2020 ยังเหมือนเดิม',
      fieldClaims: {
        truthStatement: ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
        quickAnswer: ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-museum-arrival-2026', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
        pullLine: ['tn-claim-machine-shop-museum'],
        goodFor: ['tn-claim-work-heritage', 'tn-claim-machine-shop-museum', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space'],
        lessIdealFor: ['tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
        mainFriction: ['tn-claim-museum-arrival-2026', 'tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
      },
      goodFor: 'คนที่สนใจงานช่าง ความทรงจำของอาคาร และภูมิทัศน์ศรัทธา และพร้อมวางกล้องไว้ทีหลังเมื่อพื้นที่กำลังทำงาน',
      lessIdealFor: 'คนที่ต้องการให้เวลาพิพิธภัณฑ์ไม่เปลี่ยนตามประกาศพิเศษ ต้องการบรรยากาศเทศกาลในวันธรรมดา หรือคาดว่าผนังสตรีทอาร์ตปี 2020 ยังเหมือนเดิม',
      friction: 'คำแนะนำทางจากหัวลำโพงที่มีวันกำกับไม่ได้บอกพื้นและทางไร้ขั้นตลอดช่วง เวลาเปิดพิพิธภัณฑ์ สภาพเทศกาล และผนังที่ถ่ายไว้ในปี 2020 อาจต่างกันในวันที่มา',
      headline: 'ก่อนถ่ายตลาดน้อย ลองฟังว่างานยังเดินอย่างไร',
      pullLine: 'โรงกลึงเก่าที่กลายเป็นพิพิธภัณฑ์ทำให้เรื่องเริ่มจากความทรงจำของงาน ไม่ใช่จากผนังที่คนรู้จัก',
      openingParagraphs: [
        ['เริ่มที่พิพิธตลาดน้อยในโรงกลึงเดิม ไม่ใช่เพื่อเก็บอาคารหนึ่งหลังให้ครบ แต่เพื่อเปลี่ยนคำถามจาก “ผนังไหนถ่ายรูปสวย” เป็น “งานอะไรเคยทำให้ตรอกนี้เดินต่อ” จากจุดนั้น ความทรงจำของงานโลหะ งานซ่อม และอะไหล่จะช่วยให้บ้าน ร้าน และทางผ่านมีน้ำหนักกว่าฉากถ่ายรูป', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-community-identity', 'tn-claim-street-art-dated']],
        ['เมื่อขยับเข้าตรอก ลองฟังเสียงงานเป็นรายละเอียดของชีวิต ไม่ใช่ซาวด์แทร็กของย่าน งานชาติพันธุ์วรรณนามีเพียงประสบการณ์ของผู้อยู่อาศัยหนึ่งคน จึงใช้เพื่อฝึกการสังเกต ไม่ใช่สรุปคนทั้งหมด และเมื่อรถเข็น การส่งของ หรือประตูร้านต้องใช้ทาง ให้การทำงานมาก่อนกล้อง', ['tn-claim-soundscape-case', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['ชั้นสุดท้ายคือศรัทธาและเวลา: ศาลเจ้าโจวซือกง ศาลเจ้าโรงเกือก และโบสถ์กาลหว่าร์เป็นคนละสถานที่ จึงไม่ควรถูกเก็บเป็นชุดหมุดเดียว ขณะเดียวกัน Bangkok Design Week 2026 กับภาพผนังปี 2020 เป็นร่องรอยที่มีวันกำกับ ไม่ใช่ภาพของวันธรรมดาในวันที่คุณมา', ['tn-claim-multifaith-layer', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated']],
      ],
      chapters: [
        ['อาคารที่จำงานได้', 'เริ่มจากโรงกลึง ไม่ใช่กำแพง', ['tn-claim-community-identity', 'tn-claim-machine-shop-museum', 'tn-claim-museum-hours', 'tn-claim-museum-arrival-2026'], 'ใช้เวลาและทางมาของพิพิธภัณฑ์ตามวันที่ และเก็บทางสั้นลงไว้เมื่อพื้นหรืออากาศไม่เหมาะ'],
        ['ตรอกยังมีหน้าที่', 'ฟังงานหนึ่งกรณีโดยไม่พูดแทนทั้งย่าน', ['tn-claim-work-heritage', 'tn-claim-soundscape-case', 'tn-claim-environment-sample', 'tn-claim-respect-active-space'], 'เว้นทางให้การส่งของและขออนุญาตก่อนถ่ายคน บ้าน หรือภายในสถานที่ทำงาน'],
        ['ศรัทธาและชั้นเวลา', 'สามธรณีไม่ใช่ฉากเดียว และเทศกาลไม่ใช่วันธรรมดา', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated', 'tn-claim-broader-district-cap', 'tn-claim-songwat-cap'], 'เลือกพื้นที่ศรัทธาเพียงแห่งที่พร้อมรับผู้มาเยือน และไม่เร่งเก็บภาพครบทุกจุด'],
      ],
      honestNote: 'หน้าผู้ดูแลและงานศึกษาช่วยแยกอาคาร งาน ศรัทธา และชั้นเวลา แต่ยังไม่มีทางเดินที่บอกพื้น ทางข้าม จุดพัก และทางกลับครบช่วง',
      aftertaste: 'เมื่อกลับออกมา ผนังอาจยังอยู่ในภาพ แต่เสียงงานกับประตูที่เราไม่ขวางควรอยู่ในความทรงจำด้วย',
      noticing: [
        ['โรงกลึงเปลี่ยนบทบาท', 'อาคารเดิมเล่าเรื่องชุมชนได้โดยไม่ต้องทำให้เครื่องมือหรือคนทำงานเป็นพร็อพ', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage']],
        ['หนึ่งเสียงไม่ใช่ค่าเฉลี่ย', 'รายละเอียดจากผู้อยู่อาศัยหนึ่งคนช่วยเปิดประสาทสัมผัส แต่ไม่สรุปแทนทั้งชุมชน', ['tn-claim-soundscape-case']],
        ['สามสถานที่ศรัทธาไม่ใช่หมุดเดียวกัน', 'ศาลเจ้าสองแห่งกับโบสถ์เป็นศาสนสถานคนละชื่อในภูมิทัศน์มรดกตลาดน้อย', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
        ['เทศกาลกับภาพผนังมีวันกำกับ', 'ใช้สองชั้นนี้อ่านการเปลี่ยนแปลง ไม่ใช้แทนสภาพวันธรรมดา', ['tn-claim-event-not-normal', 'tn-claim-street-art-dated']],
      ],
      respect: [
        ['งานมาก่อนภาพ', 'หลบรถเข็น การส่งของ และประตูร้านทันทีเมื่อการทำงานเปลี่ยนทางเดิน', ['tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['ขอเมื่อกล้องเข้าใกล้คนหรือภายใน', 'พื้นที่สาธารณะที่มองเห็นไม่ได้ให้สิทธิ์ถ่ายทุกอย่าง', ['tn-claim-respect-active-space', 'tn-claim-soundscape-case']],
        ['ศรัทธาไม่ใช่ชุดหมุด', 'อ่านป้าย ให้ทางผู้สักการะ และยอมตัดจุดแวะ', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
      ],
      localSupport: [
        ['พิพิธตลาดน้อย', 'เริ่มจากเรื่องอาคารและชุมชน แล้วใช้เวลาตามประกาศของผู้ดูแล', ['tn-claim-machine-shop-museum', 'tn-claim-museum-hours']],
        ['งานช่างและร้านที่เปิดอยู่จริง', 'ซื้อหรือถามเมื่อไม่ขวางงาน และยอมรับเมื่อไม่สะดวกให้ชม', ['tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['พื้นที่ศรัทธาที่เลือก', 'ปฏิบัติตามกติกาของสถานที่นั้น แทนการไล่ครบทุกธรณี', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
      ],
      localEconomyNote: 'การซื้อเล็ก ๆ ไม่ให้สิทธิ์จัดฉากคนทำงาน; การสนับสนุนที่ตรงไปตรงมาคือไม่ขวางงาน ถามอย่างสุภาพ และรับคำปฏิเสธได้',
      faqs: [
        ['ควรเริ่มตรงไหน?', 'เริ่มที่พิพิธตลาดน้อยเพื่อรู้ว่าอาคารกับงานสัมพันธ์กันอย่างไร แล้วเลือกตรอกสั้น ๆ เพียงช่วงเดียว', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage']],
        ['เวลาเปิดพิพิธภัณฑ์คืออะไร?', 'ข้อมูลทางการ ณ วันที่ 9 สิงหาคม 2569 ลงตารางแยกวันทำการกับวันหยุดและปิดวันจันทร์; ดูประกาศพิเศษอีกครั้งก่อนมา', ['tn-claim-museum-hours']],
        ['เดินต่อทรงวาดเป็นทริปเดียวกันเลยไหม?', 'ทำได้ในฐานะทริปเชื่อมภายนอก แต่หน้านี้แยกตลาดน้อยกับทรงวาดเพื่อไม่ย้ายเรื่องและจุดแวะข้ามพื้นที่โดยไม่ตั้งใจ', ['tn-claim-songwat-cap', 'tn-claim-broader-district-cap']],
        ['สตรีทอาร์ตปี 2020 ยังอยู่ไหม?', 'ภาพบอกได้ว่าผนังเคยมีงานในปีนั้น ไม่ได้บอกว่ายังอยู่วันนี้', ['tn-claim-street-art-dated']],
      ],
      limitations: ['ไม่มีวงเดินหรือระยะเวลาเผยแพร่', 'เวลา กิจกรรม ทางเข้า และผนังเปลี่ยนแยกกัน', 'พื้น ทางข้าม จุดพัก ทางไร้ขั้น และทางกลับยังไม่สำรวจต่อเนื่อง'],
    },
    en: {
      scopeNote: 'This edition reads Talat Noi (ตลาดน้อย) through the museum, working lanes and faith places around Soi Wanit 2 (ซอยวานิช 2) inside a reference ring. It is not an administrative or property boundary, nor a combined label for Chinatown and Song Wat.',
      truthStatement: 'Talat Noi comes into focus when visitors give working lanes, homes and faith thresholds priority over the photo wall.',
      quickAnswer: 'Good for starting at Talat Noi Museum (พิพิธตลาดน้อย) and reading one short working-lane section from public space; poor if you need the whole approach from Hua Lamphong (หัวลำโพง) to be step-free, every workshop open to visitors, or the 2020 street-art wall unchanged.',
      fieldClaims: {
        truthStatement: ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
        quickAnswer: ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-museum-arrival-2026', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
        pullLine: ['tn-claim-machine-shop-museum'],
        goodFor: ['tn-claim-work-heritage', 'tn-claim-machine-shop-museum', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space'],
        lessIdealFor: ['tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
        mainFriction: ['tn-claim-museum-arrival-2026', 'tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
      },
      goodFor: 'Readers interested in craft work, building memory and distinct faith layers who can put the camera second when the place is working.',
      lessIdealFor: 'Less suitable if you need the museum schedule to remain unchanged through special notices, festival conditions on an ordinary day, or the 2020 street-art wall to remain unchanged.',
      friction: 'The dated approach from Hua Lamphong (หัวลำโพง) leaves surfaces and step-free continuity unknown. Museum hours, festival conditions and the wall photographed in 2020 can each differ on your day.',
      headline: 'Before photographing Talat Noi, listen for how work still moves',
      pullLine: 'A former machine workshop turned museum lets the story begin with working memory, not the familiar wall.',
      openingParagraphs: [
        ['Begin at Talat Noi Museum (พิพิธตลาดน้อย) in its former machine workshop, not to complete one building but to replace “Which wall photographs best?” with “What work once kept this lane moving?” From there, memories of metalwork, repair and vehicle parts give homes, shops and passage more weight than the photo backdrop.', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-community-identity', 'tn-claim-street-art-dated']],
        ['As you enter the lane, hear working sounds as details of life rather than a neighbourhood soundtrack. The ethnographic account follows one resident, so use it to sharpen attention rather than summarise everyone. When carts, deliveries or shop doors need the path, let work come before the camera.', ['tn-claim-soundscape-case', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['The final layer is faith and time: Cho Su Kong Shrine (ศาลเจ้าโจวซือกง), Rong Kueak Shrine (ศาลเจ้าโรงเกือก) and Holy Rosary Church (โบสถ์กาลหว่าร์) are distinct places, not a collectible set of pins. Bangkok Design Week 2026 and the wall photographed in 2020 are dated traces, not ordinary conditions for your day.', ['tn-claim-multifaith-layer', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated']],
      ],
      chapters: [
        ['A building that remembers work', 'Begin with the workshop, not the wall', ['tn-claim-community-identity', 'tn-claim-machine-shop-museum', 'tn-claim-museum-hours', 'tn-claim-museum-arrival-2026'], 'Treat the museum schedule and approach as dated information, and keep a shorter alternative for heat or difficult surfaces.'],
        ['The lane still has a job', 'Listen to one case without making it the whole neighbourhood', ['tn-claim-work-heritage', 'tn-claim-soundscape-case', 'tn-claim-environment-sample', 'tn-claim-respect-active-space'], 'Yield to deliveries and ask before photographing people, homes or work interiors.'],
        ['Faith and dated layers', 'Three thresholds are not one scene, and a festival is not an ordinary day', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated', 'tn-claim-broader-district-cap', 'tn-claim-songwat-cap'], 'Choose one faith place that is ready to receive visitors instead of racing to collect all three.'],
      ],
      honestNote: 'Owner pages and studies separate buildings, work, faith and dated layers, but they do not supply a continuous path with surfaces, crossings, rests and return.',
      aftertaste: 'The wall may remain in the picture, but working sounds and the doorways you kept clear should remain in memory too.',
      noticing: [
        ['A machine workshop changed roles', 'The building can narrate community work without turning tools or workers into props.', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage']],
        ['One sound is not an average', 'One resident’s detail can sharpen attention without speaking for everyone.', ['tn-claim-soundscape-case']],
        ['Three faith places are not interchangeable pins', 'Two shrines and a church are separately named faith places in Talat Noi’s heritage landscape.', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
        ['Festivals and walls have dates', 'Use them to read change, not as today’s ordinary condition.', ['tn-claim-event-not-normal', 'tn-claim-street-art-dated']],
      ],
      respect: [
        ['Work before photographs', 'Move away from carts, deliveries and shop doors as soon as work changes the path.', ['tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['Ask when the camera nears people or interiors', 'Visibility from public space is not blanket permission.', ['tn-claim-respect-active-space', 'tn-claim-soundscape-case']],
        ['Faith is not a pin collection', 'Read signs, yield to worshippers and be willing to skip a stop.', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
      ],
      localSupport: [
        ['Talat Noi Museum', 'Begin with the building and community story, following the custodian’s current notice.', ['tn-claim-machine-shop-museum', 'tn-claim-museum-hours']],
        ['Workshops and shops open that day', 'Buy or ask only when it does not interrupt work, and accept “not convenient.”', ['tn-claim-work-heritage', 'tn-claim-respect-active-space']],
        ['Your chosen faith place', 'Follow that place’s rule instead of collecting every threshold.', ['tn-claim-multifaith-layer', 'tn-claim-rong-edge']],
      ],
      localEconomyNote: 'A small purchase does not grant permission to stage workers; direct support means keeping work clear, asking politely and accepting refusal.',
      faqs: [
        ['Where should I begin?', 'Begin at Talat Noi Museum to understand the building–work relationship, then choose one short lane section.', ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage']],
        ['What are the museum hours?', 'As of 9 August 2026, the official museum information listed separate weekday and weekend hours with Monday closure; recheck special notices before going.', ['tn-claim-museum-hours']],
        ['Should I continue straight into Song Wat?', 'You can plan a separate connecting trip, but this edition separates Talat Noi and Song Wat so stories and stops do not drift across areas.', ['tn-claim-songwat-cap', 'tn-claim-broader-district-cap']],
        ['Is the 2020 street art still there?', 'The image records the wall in that year; it does not describe today’s wall.', ['tn-claim-street-art-dated']],
      ],
      limitations: ['No walking loop or duration is published.', 'Hours, events, entrances and walls change separately.', 'Surfaces, crossings, rests, step-free continuity and return have not been inspected.'],
    },
    quality: {
      assessment: 'source_limited_work_faith_story_route_withheld',
      strengthsTh: ['เริ่มเรื่องจากความทรงจำของงานก่อนภาพสตรีทอาร์ต', 'รักษาขนาดตัวอย่างและวันที่ของงานวิจัย/เทศกาล', 'แยกตลาดน้อยออกจากทรงวาดและเจริญกรุงวงกว้าง'],
      gapTh: 'ทางจากระบบราง พื้น ทางข้าม ทางเข้า และทางกลับยังไม่สำรวจเป็นช่วงเดียวกัน',
      actionTh: 'สำรวจวงสั้นหนึ่งวงร่วมกับผู้ใช้ที่มีข้อจำกัดการเคลื่อนไหวและผู้ดูแลพื้นที่ทำงาน/ศรัทธา',
    },
  }),
  [ids.siam]: sourceConfig({
    locale: { id: ids.siam, rank: 12, slug: 'siam', nameTh: 'สยาม', nameEn: 'Siam' },
    mappedClaimIds: Object.keys(siamClaims),
    claims: siamClaims,
    selectedStorySpineId: 'si-spine-1',
    sourceReplacements: [{
      legacySourceIds: ['si-src-siam-center', 'si-src-siam-discovery'],
      source: {
        sourceId: 'si-src-siam-piwat-milestones',
        canonicalUrl: 'https://www.siampiwat.com/EN/group-milestone.php',
        title: 'Siam Piwat Milestones',
        publisher: 'Siam Piwat',
        channel: 'operator_or_owner',
        grade: 'B',
        retrievedAt: '2026-08-11',
        accessStatus: 'opened',
        authorityScope: 'owner-attributed chronology for Siam Center and Siam Discovery',
        evidenceLocator: '1973 milestone names Siam Center opening; 1997 milestone names Siam Discovery opening; 2013 and 2016 milestones describe later renovations',
        geographicScope: 'Siam Center and Siam Discovery buildings inside the locale',
        temporalScope: 'owner milestone page reopened 2026-08-11; chronology only, not current operation',
        independenceGroup: 'siam_piwat',
        circularityRisk: 'promotional owner account',
        claimCaps: ['owner_attributed_building_chronology'],
        supports: ['si-cand-siam-center', 'si-cand-siam-discovery', 'si-claim-retail-layers'],
        limitations: ['one owner account for two properties; not a comprehensive district history or current-hours source'],
        canonicalPageOpened: true,
        sourceCategory: 'operator_or_owner_page',
        receiptOrigin: 'live_direct_open_2026-08-11',
      },
    }],
    mediaSelectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_after_full_revalidation',
      priorHeroDisposition: 'withheld_after_revalidation',
      failedGates: ['exact_location_unresolved', 'boundary_containment_unresolved', 'currentness_2009', 'story_fit_night_scene_cannot_proxy_present_atmosphere_lighting_safety_or_crowd'],
      note: 'The exact Bangkok_Siam_square_at_night.jpg page and original supplied CC0 rights, 1200×800 pixels and the 11 June 2009 capture date. The pilot review left exact location and boundary relation unresolved and limited it to historical night comparison, never present atmosphere, lighting, safety or crowd conditions; currentness and story fit fail.',
    },
    th: {
      scopeNote: 'หน้านี้อ่านสยามผ่านถนนเปิดโล่งของสยามสแควร์ Lido Connect และ BACC ภายในวงอ้างอิง ไม่ใช่เขตปกครอง แนวที่ดิน หรือชื่อของห้างใดห้างหนึ่ง และแต่ละพื้นที่มีผู้ดูแลกับกติกาของตน',
      truthStatement: 'สยามน่าสนใจขึ้นเมื่อเราเลิกนับจำนวนห้าง แล้วเริ่มเห็นว่าชานชาลา ถนน โรงหนังเดิม และหอศิลป์สาธารณะทำงานคนละสเกล',
      quickAnswer: 'เหมาะกับคนที่อยากเลือกถนนสยามสแควร์หนึ่งช่วง แล้วเลือก BACC หรือ Lido Connect เพียงหนึ่งแห่ง; ไม่เหมาะกับผู้ที่ต้องการให้มีการแสดงแน่นอน ทางไร้ขั้นต่อเนื่องระหว่างสมอ หรือประกาศเดียวที่บอกทุกตาราง',
      fieldClaims: {
        truthStatement: ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art'],
        quickAnswer: ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse', 'si-claim-busking-capability', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link', 'si-claim-live-recheck'],
        pullLine: ['si-claim-lido-reuse', 'si-claim-busking-capability'],
        goodFor: ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art', 'si-claim-public-commerce-seam'],
        lessIdealFor: ['si-claim-event-not-normal', 'si-claim-bacc-accessibility', 'si-claim-lido-bts-link'],
        mainFriction: ['si-claim-bts-current', 'si-claim-bacc-hours', 'si-claim-live-recheck', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link'],
      },
      goodFor: 'คนที่สนใจรูปเมืองแนวราบ การปรับใช้โรงภาพยนตร์ และรอยต่อระหว่างพื้นที่ศิลปะสาธารณะกับการค้า โดยพร้อมเลือกเพียงสิ่งที่ตรงความสนใจ',
      lessIdealFor: 'คนที่คาดว่ายอดสงกรานต์ 10–15 เมษายน 2026 บอกสภาพวันธรรมดา หรือต้องพึ่งทางไร้ขั้นที่อนุมานจากสิ่งอำนวยความสะดวกใน BACC กับคำแนะนำทางจาก BTS สยามของ Lido',
      friction: 'เวลา BTS เวลาเปิด BACC ตาราง Walking Street ซอย 7 และโปรแกรมที่เลือกต้องดูแยกกัน สิ่งอำนวยความสะดวกใน BACC ทางเชื่อม BACC–BTS สนามกีฬาแห่งชาติ และคำแนะนำจาก BTS สยามไป Lido ไม่ได้บอกทางไร้ขั้นต่อเนื่องระหว่างสมอ',
      headline: 'ใต้ชานชาลาสยาม เมืองยังเดินเป็นบล็อก ไม่ได้ไหลเข้าห้างเดียว',
      pullLine: 'โรงหนังเดิมกับจุดแสดง 2×4 เมตรทำให้เรื่องของสยามกลับมามีสเกลของคน—โดยไม่ต้องสมมติว่าจะมีโชว์รออยู่',
      pullLineClaims: ['si-claim-lido-reuse', 'si-claim-busking-capability'],
      openingParagraphs: [
        ['เริ่มอ่านสยามจากระดับถนนของสยามสแควร์ ผังตารางกับอาคารแนวราบทำให้แต่ละบล็อกยังมีจังหวะของตนเอง ชานชาลาจึงเป็นเพียงหนึ่งสเกลของพื้นที่ ไม่ใช่ประตูที่พาทุกเรื่องไหลเข้าสู่อาคารเดียว การเลือกถนนหนึ่งช่วงช่วยให้เห็นเมืองก่อนเริ่มนับห้าง', ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
        ['จากถนน โรงหนังเดิมของ Lido Connect พาเรื่องไปสู่การใช้ใหม่ที่ยังรองรับภาพยนตร์และการแสดง ข้างกันนั้น จุดแสดงขนาด 2×4 เมตรหน้าสยามพารากอนบอกเพียงว่าพื้นที่รองรับอะไรได้ ไม่ได้บอกว่าจะมีผู้แสดงรออยู่ในวันที่คุณมา', ['si-claim-lido-reuse', 'si-claim-busking-capability']],
        ['BACC เติมพื้นที่ศิลปะสาธารณะไว้ข้างระบบการค้าโดยไม่กลายเป็นหน่วยเดียวกัน เวลาเปิด สิ่งอำนวยความสะดวก ทางเชื่อมสถานี และโปรแกรมยังอยู่กับผู้ดูแลแต่ละราย วิธีใช้สยามให้คุ้มจึงไม่ใช่เก็บทุกแห่ง แต่คือเลือกหนึ่งช่วงถนนกับหนึ่งพื้นที่วัฒนธรรมที่ตรงความสนใจ', ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam', 'si-claim-bacc-hours', 'si-claim-bacc-accessibility', 'si-claim-live-recheck']],
      ],
      chapters: [
        ['ถนนที่ไม่ยอมเป็นเพียงทางเข้าห้าง', 'ลงจากสเกลสถานีมาดูผังบล็อก', ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-gridded-low-rise-form', 'si-claim-soi7-schedule'], 'อ่านซอย 7 เป็นถนนที่มีเงื่อนไขตามวัน ไม่ขยายเป็นคำสัญญาว่าทุกซอยเป็น Walking Street หรือมีงานเสมอ'],
        ['โรงหนังเดิมและเวทีขนาดคน', 'พื้นที่รองรับวัฒนธรรมไม่เท่ากับโปรแกรมของวันนี้', ['si-claim-lido-reuse', 'si-claim-lido-bts-link', 'si-claim-busking-capability'], 'เลือก Lido เมื่อโปรแกรมเฉพาะตรงความสนใจ และมองจุดแสดงด้านหน้าพารากอนเป็นความเป็นไปได้ของพื้นที่ ไม่ใช่นัดหมายกับผู้แสดง'],
        ['หอศิลป์ข้างระบบการค้า', 'ความใกล้กันไม่ลบกติกาที่ต่างกัน', ['si-claim-bacc-public-art', 'si-claim-bacc-hours', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-retail-layers', 'si-claim-public-commerce-seam'], 'ให้ BACC เป็นสมอของพื้นที่ศิลปะสาธารณะ และใช้ข้อมูลการเข้าถึงเฉพาะระดับอาคารโดยไม่ขยายไปทั้งย่าน'],
      ],
      honestNote: 'สยามมีสมอชัดหลายแห่ง แต่หน้า BTS, PMCU, Lido และ BACC ดูแลข้อมูลคนละส่วน จึงยังไม่มีตารางเดียวหรือทางต่อเนื่องเส้นเดียวที่พูดแทนทั้งหมดได้',
      aftertaste: 'สิ่งที่ควรติดกลับไปไม่ใช่จำนวนอาคารที่ผ่าน แต่คือจังหวะที่เมืองเปลี่ยนจากชานชาลาเป็นถนน จากโรงหนังเดิมเป็นพื้นที่ใหม่ และจากการค้าเป็นพื้นที่ศิลปะสาธารณะ',
      noticing: [
        ['แนวราบยังอยู่ข้างอาคารใหญ่', 'ผังถนนตารางและร้านแนวราบทำให้สยามสแควร์ยังอ่านได้ทีละบล็อก', ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
        ['โรงหนังเดิมไม่ได้หายไปจากเรื่อง', 'Lido เปลี่ยนบทบาทโดยยังให้ภาพยนตร์และการแสดงอยู่ในความสามารถของพื้นที่', ['si-claim-lido-reuse']],
        ['เวทีเล็กมีขอบเขตชัด', 'ขนาด 2×4 เมตร จำนวนผู้แสดง และข้อห้ามใช้ไฟฟ้าทำให้พื้นที่สาธารณะมีรายละเอียดระดับคน แต่ไม่บอกว่าจะมีโชว์', ['si-claim-busking-capability']],
        ['ศิลปะกับการค้าอยู่ใกล้โดยไม่เป็นหน่วยเดียว', 'BACC ถนนของ PMCU และจุดแสดง กทม. มีผู้ดูแลกับกติกาคนละชุด', ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam', 'si-claim-retail-layers']],
      ],
      respect: [
        ['อย่าจัดผู้แสดงที่ยังไม่มา', 'พื้นที่ที่เปิดให้จองไม่ทำให้คนแสดงหรือคนดูเป็นองค์ประกอบประจำของฉาก', ['si-claim-busking-capability']],
        ['อ่านประกาศของแต่ละบ้าน', 'BACC, Lido, PMCU และ BTS เปลี่ยนข้อมูลคนละจังหวะและไม่ควรถูกแทนด้วยตารางเดียว', ['si-claim-live-recheck', 'si-claim-bacc-hours', 'si-claim-lido-reuse', 'si-claim-bts-current']],
        ['แยกเทศกาลออกจากวันธรรมดา', 'ยอดสะสมสงกรานต์หกวันไม่ควรถูกใช้กำหนดความหนาแน่นหรือบุคลิกของทุกวัน', ['si-claim-event-not-normal']],
      ],
      localSupport: [
        ['BACC', 'เลือกนิทรรศการหรือโปรแกรมที่ตรงความสนใจ และใช้เวลาเปิดกับเงื่อนไขเข้าชมของสถาบันนั้น', ['si-claim-bacc-hours', 'si-claim-bacc-public-art']],
        ['Lido Connect', 'ดูโปรแกรมเฉพาะก่อนตัดสินใจ เพราะความสามารถของพื้นที่ไม่ได้บอกว่าจะมีภาพยนตร์หรือการแสดงใดในวันนั้น', ['si-claim-lido-reuse']],
        ['ถนนสยามสแควร์', 'อ่านร้านและพื้นที่เปิดโล่งตามสภาพวันนั้น โดยแยกตารางซอย 7 ออกจากการคาดหวังงาน', ['si-claim-open-air-form', 'si-claim-soi7-schedule']],
      ],
      localEconomyNote: 'การเลือกเพียงหนึ่งพื้นที่วัฒนธรรมกับหนึ่งช่วงถนนช่วยให้เวลาและค่าใช้จ่ายตามความสนใจจริง แทนความพยายามซื้อให้ครบทุกอย่างในสยาม',
      faqs: [
        ['สยามในหน้านี้คือห้างไหน?', 'ไม่ใช่ห้างเดียว แต่เป็นวงที่รวมถนนสยามสแควร์ สถานี พื้นที่ศิลปะ และอาคารค้าปลีกหลายแห่งซึ่งมีผู้ดูแลต่างกัน', ['si-claim-locale-identity', 'si-claim-public-commerce-seam']],
        ['ซอย 7 เป็น Walking Street ทุกวันไหม?', 'PMCU ระบุวันศุกร์–อาทิตย์ ส่วนงานหรือผู้แสดงต้องดูโปรแกรมของวันนั้น', ['si-claim-soi7-schedule']],
        ['BACC เปิดเมื่อไรและเข้าฟรีไหม?', 'BACC ระบุอังคาร–อาทิตย์ 10:00–20:00 ปิดวันจันทร์/ปีใหม่/สงกรานต์ และเข้าชมทั่วไปฟรียกเว้นงานพิเศษ; ประกาศเฉพาะงานอาจต่างออกไป', ['si-claim-bacc-hours']],
        ['ถ้าต้องใช้ลิฟต์ วางใจได้ตลอดพื้นที่ไหม?', 'BACC ระบุสิ่งอำนวยความสะดวกระดับอาคารและทางเข้าฝั่ง BTS แต่ข้อมูลนี้ไม่ครอบคลุมถนนและทางต่อทั้งหมดของสยาม', ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return']],
        ['ด้านหน้าพารากอนมีดนตรีทุกวันไหม?', 'กทม. เปิดจุดให้จองเป็นช่วง ๆ แต่ช่องจองไม่บอกว่าจะมีผู้แสดงในวันที่มา', ['si-claim-busking-capability']],
      ],
      limitations: ['ไม่มีเส้นเดินหรือระยะเวลาเผยแพร่', 'สภาพพื้น ทางข้าม จุดพัก และทางไร้ขั้นระหว่างสมอยังไม่สำรวจต่อเนื่อง', 'เวลาเดินรถ เวลาอาคาร ถนนคนเดิน และโปรแกรมต้องดูจากผู้ดูแลแต่ละราย'],
    },
    en: {
      scopeNote: 'This edition reads Siam (สยาม) through the open-air streets of Siam Square (สยามสแควร์), Lido Connect (ลิโด้ คอนเน็คท์) and Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) inside a reference ring. It is not an administrative or property boundary, nor the name of one mall, and each place keeps its own custodian and rules.',
      truthStatement: 'Siam becomes more interesting when you stop counting malls and notice the different scales of a platform, a street, a reused cinema and a public art centre.',
      quickAnswer: 'Good for choosing one Siam Square (สยามสแควร์) street section and either Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) or Lido Connect (ลิโด้ คอนเน็คท์); poor if you need a guaranteed performance, a continuous step-free link between these anchors, or one notice covering every schedule.',
      fieldClaims: {
        truthStatement: ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art'],
        quickAnswer: ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse', 'si-claim-busking-capability', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link', 'si-claim-live-recheck'],
        pullLine: ['si-claim-lido-reuse', 'si-claim-busking-capability'],
        goodFor: ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art', 'si-claim-public-commerce-seam'],
        lessIdealFor: ['si-claim-event-not-normal', 'si-claim-bacc-accessibility', 'si-claim-lido-bts-link'],
        mainFriction: ['si-claim-bts-current', 'si-claim-bacc-hours', 'si-claim-live-recheck', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link'],
      },
      goodFor: 'Readers interested in low-rise urban form, cinema reuse and the seam between public art and commerce who are willing to choose only what matters to them.',
      lessIdealFor: 'Less suitable if you expect the 10–15 April 2026 Songkran crowd to describe an ordinary day, or if your trip depends on a step-free connection inferred from BACC’s building facilities or Lido’s direction from Siam BTS Station (สถานี BTS สยาม).',
      friction: 'BTS service times, Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) opening hours, the Siam Square Soi 7 (สยามสแควร์ซอย 7) Walking Street schedule and a chosen programme are separate current checks. BACC’s building facilities and National Stadium connection, together with Lido Connect (ลิโด้ คอนเน็คท์) directions from Siam BTS Station (สถานี BTS สยาม), do not establish continuous step-free travel between the anchors.',
      headline: 'Below Siam’s platforms, the city still moves block by block—not into one mall',
      pullLine: 'A reused cinema and a 2×4-metre performance spot return Siam to human scale without assuming a show is waiting.',
      pullLineClaims: ['si-claim-lido-reuse', 'si-claim-busking-capability'],
      openingParagraphs: [
        ['Begin at street level in Siam Square (สยามสแควร์). Its grid and low-rise buildings let each block keep a rhythm of its own, making the platform only one scale of the place rather than a gateway through which every story must flow into one building. Choosing one street section lets the city appear before the mall count begins.', ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
        ['From the street, Lido Connect (ลิโด้ คอนเน็คท์) carries the story into a reused cinema that can still host film and live work. Nearby, the 2×4-metre performance spot outside Siam Paragon (สยามพารากอน) describes what a small public space can accommodate; it does not say a performer will be waiting on your day.', ['si-claim-lido-reuse', 'si-claim-busking-capability']],
        ['Bangkok Art and Culture Centre (หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC) adds public art beside commercial systems without becoming one unit with them. Opening hours, building facilities, station links and programmes remain with separate custodians. Using Siam well therefore means choosing one street section and one cultural place that fit your interest, not collecting every building.', ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam', 'si-claim-bacc-hours', 'si-claim-bacc-accessibility', 'si-claim-live-recheck']],
      ],
      chapters: [
        ['A street that refuses to be only a mall entrance', 'Shift from station scale to the block', ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-gridded-low-rise-form', 'si-claim-soi7-schedule'], 'Read Soi 7 as a street with a day-specific condition, not a promise that every lane is pedestrianised or programmed.'],
        ['A former cinema and a human-sized stage', 'A place capable of culture is not today’s programme', ['si-claim-lido-reuse', 'si-claim-lido-bts-link', 'si-claim-busking-capability'], 'Choose Lido Connect when a specific programme fits, and read the space outside Siam Paragon as a performance capability rather than an appointment with a performer.'],
        ['A public art centre beside retail systems', 'Proximity does not erase different rules', ['si-claim-bacc-public-art', 'si-claim-bacc-hours', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-retail-layers', 'si-claim-public-commerce-seam'], 'Let BACC anchor public art, and keep its access information at building level rather than extending it across the district.'],
      ],
      honestNote: 'Siam has several clear anchors, but BTS, PMCU, Lido Connect and BACC maintain different parts of the live picture. No single timetable or continuous connection speaks for all of them.',
      aftertaste: 'What should remain is not the number of buildings passed, but the shift from platform to street, former cinema to new use, and commerce to public art.',
      noticing: [
        ['Low-rise form remains beside large buildings', 'The grid and low-rise shops let Siam Square be read one block at a time.', ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
        ['The former cinema has not left the story', 'Lido Connect changes role while keeping film and live use among the venue’s capabilities.', ['si-claim-lido-reuse']],
        ['A small stage has precise limits', 'Its 2×4-metre size, performer count and no-electricity rule make public space tangible without predicting a show.', ['si-claim-busking-capability']],
        ['Public art and commerce are adjacent, not one unit', 'BACC, PMCU’s streets and the BMA space keep different custodians and rules.', ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam', 'si-claim-retail-layers']],
      ],
      respect: [
        ['Do not stage a performer who is not there', 'A bookable space does not make performers or audiences permanent scenery.', ['si-claim-busking-capability']],
        ['Read each house’s notice', 'BACC, Lido Connect, PMCU and BTS update different information on different rhythms.', ['si-claim-live-recheck', 'si-claim-bacc-hours', 'si-claim-lido-reuse', 'si-claim-bts-current']],
        ['Keep festivals separate from ordinary days', 'A six-day Songkran total should not define everyday density or character.', ['si-claim-event-not-normal']],
      ],
      localSupport: [
        ['Bangkok Art and Culture Centre', 'Choose an exhibition or programme that matters to you, using the institution’s own opening and admission conditions.', ['si-claim-bacc-hours', 'si-claim-bacc-public-art']],
        ['Lido Connect', 'Read the specific programme first; venue capability does not identify what will screen or perform that day.', ['si-claim-lido-reuse']],
        ['Siam Square streets', 'Meet the shops and open-air space as they are that day, keeping the Soi 7 schedule separate from an event expectation.', ['si-claim-open-air-form', 'si-claim-soi7-schedule']],
      ],
      localEconomyNote: 'Choosing one cultural place and one street section lets time and spending follow real interest instead of using consumption to prove that Siam has been completed.',
      faqs: [
        ['Which mall is “Siam” on this page?', 'It is not one mall. The ring includes Siam Square streets, a station, public art and several retail buildings under different custodians.', ['si-claim-locale-identity', 'si-claim-public-commerce-seam']],
        ['Is Soi 7 a Walking Street every day?', 'PMCU lists Friday–Sunday, and that condition does not promise an event or performer.', ['si-claim-soi7-schedule']],
        ['When is BACC open, and is it free?', 'BACC lists Tuesday–Sunday 10:00–20:00, closure on Mondays, New Year and Songkran, and free general admission except special events.', ['si-claim-bacc-hours']],
        ['Can a lift user rely on the whole area?', 'BACC lists building-level facilities and a BTS-side entrance lift, but those details do not cover every street and connection in Siam.', ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return']],
        ['Is there music outside Siam Paragon every day?', 'BMA lists a spot that can be booked in time windows; booking availability does not identify a performer for your day.', ['si-claim-busking-capability']],
      ],
      limitations: ['No walking route or duration is published.', 'Surfaces, crossings, rests and step-free continuity between anchors have not been inspected.', 'Train times, building hours, pedestrian-street use and programmes remain separate custodian checks.'],
    },
    quality: {
      assessment: 'source_limited_street_reuse_civic_story_route_withheld',
      strengthsTh: ['แก้ภาพสยามว่าเป็นห้างเดียวด้วยรูปเมืองระดับถนน', 'เชื่อม Lido กับ BACC โดยไม่กล่าวว่าบริหารหรือจัดโปรแกรมร่วมกัน', 'แยกพื้นที่ที่เปิดให้จองออกจากการเกิดการแสดงจริง'],
      gapTh: 'พื้น ทางข้าม จุดพัก การเปลี่ยนระดับ และทางต่อไร้ขั้นระหว่างสถานที่ยังไม่สำรวจต่อเนื่อง',
      actionTh: 'สำรวจการเชื่อมระหว่างสถานีกับสมอวัฒนธรรมทีละช่วง พร้อมผู้ใช้ที่ต้องหลีกเลี่ยงขั้นและวันกิจกรรมกับวันปกติ',
    },
  }),
  [ids.taChang]: sourceConfig({
    locale: { id: ids.taChang, rank: 3, slug: 'ta-chang', nameTh: 'ท่าช้าง', nameEn: 'Ta Chang' },
    mappedClaimIds: Object.keys(taChangClaims),
    claims: taChangClaims,
    selectedStorySpineId: 'tc-spine-1',
    mediaSelectionReview: {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_after_full_revalidation',
      priorHeroDisposition: 'withheld_after_revalidation',
      failedGates: ['exact_original_health_not_rechecked', 'boundary_containment_unresolved', 'currentness_2012', 'story_fit_current_pier_faces_and_boarding_not_proved'],
      note: 'The exact Tha_Chang_Pier,_Chao_Phraya_River,_Bangkok_(6906961094).jpg page supplied David McKelvey, CC BY 2.0, 2478×1394 pixels and the 8 March 2012 capture date. Its retained pilot row left direct-original health and boundary relation unresolved and allowed only dated comparison, not proof of current pier faces, boarding or access; currentness and story fit fail.',
    },
    th: {
      scopeNote: 'หน้านี้อ่านท่าช้างผ่านรอยต่อสั้น ๆ ระหว่างแม่น้ำเจ้าพระยา ถนนหน้าพระลาน ถนนมหาราช แนวอาคารแถว และวังท่าพระภายในวงอ้างอิง ไม่ใช่เขตปกครองหรือแนวที่ดิน',
      truthStatement: 'ท่าช้างดูเหมือนจุดลงเรือ จนเราหันหลังให้แม่น้ำแล้วเห็นว่าท่าพาเมืองต่อเข้าสู่ถนน การค้า และพื้นที่เรียนรู้',
      quickAnswer: 'เหมาะกับคนที่อยากอ่านว่า N9 ของ Tourist Boat โครงสร้างท่าเหนือ–ใต้ และจุดต่อถนนของท่าใต้สัมพันธ์กันอย่างไร; ไม่เหมาะกับผู้ที่ต้องการตารางเดียวสำหรับเรือทุกประเภท สิทธิ์เข้าภายในมหาวิทยาลัยทุกส่วน หรือทางไร้ขั้นไปท่ามหาราชจากข้อมูลหน้านี้',
      fieldClaims: {
        truthStatement: ['tc-claim-locale-identity', 'tc-claim-pier-street-connection', 'tc-claim-rowhouse-seam', 'tc-claim-campus-history'],
        quickAnswer: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-live-recheck', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
        pullLine: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-campus-visual-seam'],
        goodFor: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-rowhouse-seam', 'tc-claim-campus-visual-seam'],
        lessIdealFor: ['tc-claim-n9-current', 'tc-claim-live-recheck', 'tc-claim-plaza-bookable', 'tc-claim-walkable-pier-chain'],
        mainFriction: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
      },
      goodFor: 'คนที่สนใจระบบท่าเรือ หน้าถนนที่ยังมีการค้า และความสัมพันธ์ทางสายตาระหว่างวังท่าพระกับอาคารเรียนรู้',
      lessIdealFor: 'คนที่ต้องการให้ตาราง Tourist Boat ใช้แทนเรือข้ามฟากและผู้ให้บริการอื่น คาดว่าจะมีการแสดงเพราะลานเปิดให้จอง หรือถือว่าคำแนะนำเดินไปท่ามหาราชบอกสภาพพื้นและขั้นแล้ว',
      friction: 'N9 ระบุจุดจอดของ Tourist Boat ส่วนบัญชีปี 2567 แยกโครงสร้างท่าเหนือ–ใต้ หน้ามหาวิทยาลัยไม่ได้เปิดทุกพื้นที่ภายใน และคำแนะนำเดินไปท่ามหาราชไม่ได้บอกพื้น ขั้น หรือทางไร้ขั้น',
      headline: 'ท่าช้างไม่จบตรงโป๊ะ—มันพาแม่น้ำขึ้นมาชนถนนและพื้นที่เรียนรู้',
      pullLine: 'หมุด N9 ซ่อนท่าเหนือ ท่าใต้ และถนนสองสายไว้ใต้ชื่อสั้น ๆ ก่อนแนวสายตาของวังท่าพระจะเปิดเรื่องอีกชั้น',
      pullLineClaims: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-campus-visual-seam'],
      openingParagraphs: [
        ['เริ่มด้วยการแยก N9 ของ Chao Phraya Tourist Boat ออกจากโครงสร้างท่าช้างเหนือและท่าช้างใต้ หมุดบริการหนึ่งหมุดไม่ได้บอกว่าผู้โดยสารของเรือทุกประเภทต้องขึ้นตรงไหน บัญชีโครงสร้างยังชี้ต่อว่าท่าใต้เชื่อมกับถนนหน้าพระลานและถนนมหาราช ทำให้รอยต่อแม่น้ำ–ถนนมีรายละเอียดมากกว่าชื่อสั้นบนแผนที่', ['tc-claim-n9-current', 'tc-claim-live-recheck', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
        ['เมื่อหันจากโป๊ะเข้าหาฝั่ง ลานริมน้ำกับแนวอาคารแถวทำให้ท่าช้างไม่ใช่โครงสร้างคมนาคมล้วน ลานรองรับกิจกรรมได้แต่ไม่ได้มีการแสดงทุกวัน ขณะเดียวกันการค้าและผืนอาคารเก่าทำให้ทางผ่านยังเป็นหน้าถนนของผู้คน จึงควรปล่อยให้การสัญจรจริงทำงานก่อนการตั้งฉากหรือหยุดถ่าย', ['tc-claim-plaza-bookable', 'tc-claim-rowhouse-seam', 'tc-claim-filming-nonobstruction']],
        ['ฝั่งวังท่าพระเพิ่มชั้นของการเรียนรู้ผ่านประวัติมหาวิทยาลัยและความสัมพันธ์ทางสายตาระหว่างหอสมุด ประตูวัง กำแพงวัด และอาคารอนุรักษ์ แต่เรื่องของอาคารไม่เท่ากับสิทธิ์เข้าทุกพื้นที่ เริ่มมองจากพื้นที่สาธารณะ แล้วใช้ประกาศของมหาวิทยาลัยเมื่อต้องการเข้าอาคารหรือพื้นที่ภายใน', ['tc-claim-campus-history', 'tc-claim-campus-visual-seam', 'tc-claim-public-entry-cap']],
      ],
      chapters: [
        ['หนึ่งชื่อ หลายหน้าของท่า', 'แยกบริการเรือออกจากโครงสร้างก่อนอ่านพื้นที่', ['tc-claim-locale-identity', 'tc-claim-name-history', 'tc-claim-pier-street-connection', 'tc-claim-two-pier-faces', 'tc-claim-n9-current', 'tc-claim-live-recheck'], 'ใช้ N9 เฉพาะกับ Tourist Boat และไม่เดาท่าเหนือ–ใต้หรือผู้ให้บริการอื่นจากหมุดเดียว'],
        ['ลานและแนวอาคารแถว', 'ทางผ่านยังเป็นหน้าถนนของผู้คน', ['tc-claim-plaza-bookable', 'tc-claim-filming-nonobstruction', 'tc-claim-rowhouse-seam'], 'มองลานเป็นทั้งพื้นที่ผ่านและพื้นที่ที่รองรับกิจกรรม โดยไม่คาดหวังผู้แสดงและไม่ย้ายเงื่อนไขงานถ่ายทำไปเป็นกฎของทุกคน'],
        ['วังท่าพระในฐานะพื้นที่เรียนรู้', 'มองความสัมพันธ์ของอาคารก่อนสมมติสิทธิ์เข้า', ['tc-claim-campus-history', 'tc-claim-campus-visual-seam', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'], 'อ่านประตูวัง กำแพงวัด และอาคารอนุรักษ์จากพื้นที่สาธารณะ และแยกคำแนะนำทางต่อท่ามหาราชออกจากสภาพทางจริง'],
      ],
      honestNote: 'บัญชีท่า ผู้ให้บริการเรือ กทม. มหาวิทยาลัย และผู้ดูแลท่ามหาราชพูดถึงคนละส่วนของพื้นที่ จึงยังไม่มีหน้าเดียวที่บอกโครงสร้างขึ้นเรือ สภาพทาง ทางเข้า และเวลาใช้บริการครบพร้อมกัน',
      aftertaste: 'เมื่อหันกลับไปหาแม่น้ำ ท่าช้างควรดูเล็กลงบนแผนที่แต่ใหญ่ขึ้นในความเข้าใจ—เพราะหมุดหนึ่งหมุดเชื่อมท่า ถนน หน้าร้าน และการเรียนรู้โดยไม่ทำให้ทั้งหมดเป็นสิ่งเดียวกัน',
      noticing: [
        ['หมุดเดียวมีอย่างน้อยสองหน้าท่า', 'บัญชีปี 2567 แยกท่าช้างเหนือกับใต้ และบันทึกท่าใต้ต่อกับถนนสองสาย', ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
        ['ลานรองรับเสียงได้โดยไม่ต้องมีเสียงเสมอ', 'ขนาด 30×10 เมตรกับช่วงจองบอกความสามารถของพื้นที่ ไม่บอกโปรแกรมของวันนี้', ['tc-claim-plaza-bookable']],
        ['แนวอาคารแถวทำให้ท่ามีหน้าถนน', 'การค้าและผืนอาคารเก่าทำให้ทางลงเรือไม่ใช่โครงสร้างคมนาคมไร้บริบท', ['tc-claim-rowhouse-seam']],
        ['หอสมุดมองออกไปคุยกับของเดิม', 'คำอธิบายอาคารชี้ความสัมพันธ์ทางสายตากับประตูวัง กำแพงวัด และอาคารอนุรักษ์', ['tc-claim-campus-visual-seam', 'tc-claim-campus-history']],
      ],
      respect: [
        ['ให้ทางสาธารณะทำหน้าที่ก่อน', 'เงื่อนไขไม่กีดขวางบนหน้า กทม. เป็นของงานถ่ายทำโดยเฉพาะ แต่หลักคิดของการไม่ตั้งฉากขวางคนยังช่วยให้ลานใช้ร่วมกันได้', ['tc-claim-filming-nonobstruction', 'tc-claim-plaza-bookable']],
        ['อย่าถือว่ามหาวิทยาลัยเปิดทุกประตู', 'เริ่มจากพื้นที่สาธารณะ และใช้ประกาศของมหาวิทยาลัยสำหรับอาคารหรือพื้นที่ภายใน', ['tc-claim-public-entry-cap', 'tc-claim-campus-history']],
        ['ไม่สร้างโชว์จากช่องจอง', 'ลานที่รองรับการแสดงไม่ทำให้ผู้แสดงเป็นองค์ประกอบประจำวัน', ['tc-claim-plaza-bookable']],
      ],
      localSupport: [
        ['บริการเรือที่เลือก', 'ใช้ชื่อท่า เวลา และค่าโดยสารของผู้ให้บริการรายนั้น โดยไม่ย้ายข้อมูลข้ามระบบ', ['tc-claim-n9-current', 'tc-claim-live-recheck']],
        ['ลานริมน้ำท่าช้าง', 'รักษาทางผ่านและใช้พื้นที่ตามกติกาของกิจกรรมที่เกิดขึ้นจริง ไม่ใช่จากความคาดหวังว่าจะมีโชว์', ['tc-claim-plaza-bookable', 'tc-claim-filming-nonobstruction']],
        ['ท่ามหาราชเมื่อเหมาะกับความต้องการ', 'ผู้ดูแลระบุการเชื่อมจาก N9 แต่สภาพทางและบริการภายในควรดูแยกกัน', ['tc-claim-walkable-pier-chain']],
      ],
      localEconomyNote: 'การสนับสนุนพื้นที่ริมน้ำไม่จำเป็นต้องทำให้ทุกช่วงเป็นจุดบริโภค; เลือกบริการที่ต้องใช้จริง รักษาทางผ่าน และให้การเรียนรู้กับการค้าคงบทบาทของตน',
      faqs: [
        ['N9 หมายถึงเรือทุกประเภทที่ท่าช้างไหม?', 'ไม่ใช่ ข้อมูล N9 ในหน้านี้มาจากตาราง Chao Phraya Tourist Boat; เรือข้ามฟากและผู้ให้บริการอื่นต้องดูแยกกัน', ['tc-claim-n9-current', 'tc-claim-live-recheck']],
        ['ท่าช้างมีท่าเดียวไหม?', 'บัญชีกรมเจ้าท่าปี 2567 แยกท่าช้างเหนือกับท่าช้างใต้ แต่บัญชีโครงสร้างไม่บอกโดยลำพังว่าบริการที่เลือกขึ้นตรงไหนในวันนั้น', ['tc-claim-two-pier-faces', 'tc-claim-n9-current']],
        ['เข้าอาคารมหาวิทยาลัยศิลปากรได้ทุกส่วนไหม?', 'หน้าประวัติและหอสมุดไม่ได้ให้สิทธิ์เข้าภายในทุกพื้นที่ เริ่มอ่านแนววังท่าพระจากพื้นที่สาธารณะและดูประกาศมหาวิทยาลัยสำหรับการเข้าอาคาร', ['tc-claim-public-entry-cap', 'tc-claim-campus-history', 'tc-claim-campus-visual-seam']],
        ['ลานริมน้ำมีการแสดงทุกวันหรือเปล่า?', 'กทม. ลงรายการพื้นที่และช่วงจอง แต่ช่องจองไม่ได้บอกว่าจะมีผู้แสดงในวันที่มา', ['tc-claim-plaza-bookable']],
        ['เดินต่อท่ามหาราชได้ไหม?', 'ผู้ดูแลท่ามหาราชแนะนำทางต่อจาก N9 ท่าช้าง แต่ข้อมูลนี้ไม่บอกสภาพพื้น ทางไร้ขั้น หรือบริการที่เปิดในวันนั้น', ['tc-claim-walkable-pier-chain']],
      ],
      limitations: ['ไม่มีเส้นเดินหรือระยะเวลาเผยแพร่', 'ยังไม่ระบุสภาพโป๊ะ พื้น ทางข้าม จุดพัก และทางไร้ขั้นต่อเนื่อง', 'N9 เวลา ค่าโดยสาร ทางเข้าอาคาร และบริการปลายทางต้องดูจากผู้ดูแลแต่ละราย'],
    },
    en: {
      scopeNote: 'This edition reads Ta Chang (ท่าช้าง) through the compact seam between the Chao Phraya River (แม่น้ำเจ้าพระยา), Na Phra Lan Road (ถนนหน้าพระลาน), Maharat Road (ถนนมหาราช), rowhouse frontage and Wang Tha Phra (วังท่าพระ) inside a reference ring. It is not an administrative or property boundary.',
      truthStatement: 'Ta Chang looks like a boat stop until you turn away from the river and see the pier continue into streets, commerce and a place of learning.',
      quickAnswer: 'Good for reading how the N9 Tourist Boat stop, two recorded pier structures and the south pier’s street connection fit together; poor if you need one timetable for every boat service, entry to every university interior, or a step-free onward walk to Tha Maharaj (ท่ามหาราช).',
      fieldClaims: {
        truthStatement: ['tc-claim-locale-identity', 'tc-claim-pier-street-connection', 'tc-claim-rowhouse-seam', 'tc-claim-campus-history'],
        quickAnswer: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-live-recheck', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
        pullLine: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-campus-visual-seam'],
        goodFor: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-rowhouse-seam', 'tc-claim-campus-visual-seam'],
        lessIdealFor: ['tc-claim-n9-current', 'tc-claim-live-recheck', 'tc-claim-plaza-bookable', 'tc-claim-walkable-pier-chain'],
        mainFriction: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
      },
      goodFor: 'Readers interested in pier systems, commercial street frontage and the visual relationship between Wang Tha Phra and its learning buildings.',
      lessIdealFor: 'Less suitable if you need the Tourist Boat timetable to govern ferries or other operators, expect a performance because the riverside plaza can be booked, or assume Tha Maharaj’s walking direction describes surfaces and steps.',
      friction: 'N9 identifies the Tourist Boat stop, while 2024 records distinguish north and south structures. University pages do not open every interior, and Tha Maharaj’s walking direction does not describe surfaces or step-free access.',
      headline: 'Ta Chang does not end at the pontoon—the river meets streets and learning here',
      pullLine: 'The N9 pin hides north and south pier faces and two roads before Wang Tha Phra (วังท่าพระ) opens another visual layer.',
      pullLineClaims: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-campus-visual-seam'],
      openingParagraphs: [
        ['Begin by separating the Chao Phraya Tourist Boat (เรือท่องเที่ยวเจ้าพระยา) N9 Tha Chang (N9 ท่าช้าง) stop from the structures named Tha Chang North Pier (ท่าช้างเหนือ) and Tha Chang South Pier (ท่าช้างใต้). One service pin does not tell every boat passenger where to board. The structure record then links the south pier to Na Phra Lan Road (ถนนหน้าพระลาน) and Maharat Road (ถนนมหาราช), giving the river–street seam more detail than one short map label.', ['tc-claim-n9-current', 'tc-claim-live-recheck', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
        ['Turn from the pontoon towards land and the riverside plaza and rowhouses keep Ta Chang (ท่าช้าง) from becoming transport infrastructure alone. The plaza can host activity without promising a performance every day, while commerce and older fabric make the passage a lived street frontage. Let actual movement use the space before staging a scene or stopping for a photograph.', ['tc-claim-plaza-bookable', 'tc-claim-rowhouse-seam', 'tc-claim-filming-nonobstruction']],
        ['Wang Tha Phra (วังท่าพระ) adds a learning layer through university history and the library’s visual relationship with a palace gate, temple wall and conserved buildings. An account of those buildings is not permission to enter every space. Begin from public ground, then use university notices when you need a building or interior.', ['tc-claim-campus-history', 'tc-claim-campus-visual-seam', 'tc-claim-public-entry-cap']],
      ],
      chapters: [
        ['One name, several pier faces', 'Separate the boat service from the structure first', ['tc-claim-locale-identity', 'tc-claim-name-history', 'tc-claim-pier-street-connection', 'tc-claim-two-pier-faces', 'tc-claim-n9-current', 'tc-claim-live-recheck'], 'Use N9 only for the Tourist Boat, and do not infer north or south boarding structures—or another operator—from one pin.'],
        ['A plaza and rowhouse frontage', 'A passage is still a street used by people', ['tc-claim-plaza-bookable', 'tc-claim-filming-nonobstruction', 'tc-claim-rowhouse-seam'], 'Read the plaza as both passage and activity-capable space without expecting performers or turning a filming condition into a rule for everyone.'],
        ['Wang Tha Phra as a place of learning', 'Notice building relationships before assuming entry', ['tc-claim-campus-history', 'tc-claim-campus-visual-seam', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'], 'Read the palace gate, temple wall and conserved buildings from public space, and keep the Tha Maharaj connection separate from any path-condition promise.'],
      ],
      honestNote: 'Pier records, boat operators, BMA, the university and Tha Maharaj describe different pieces of Ta Chang. No single page covers boarding structure, path condition, entry and service times together.',
      aftertaste: 'On turning back to the river, Ta Chang should look smaller on the map but larger in understanding: one pin joins pier, street, shopfront and learning without making them one institution.',
      noticing: [
        ['One pin has at least two pier faces', 'The 2024 records separate north and south, and link the south structure to two roads.', ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
        ['A plaza can host sound without always having sound', 'Its 30×10-metre size and booking windows describe capacity, not today’s programme.', ['tc-claim-plaza-bookable']],
        ['Rowhouses give the pier a street face', 'Commerce and older fabric keep the approach from becoming context-free transport infrastructure.', ['tc-claim-rowhouse-seam']],
        ['A library looks outward to older fabric', 'The building account points to visual relationships with a palace gate, temple wall and conserved buildings.', ['tc-claim-campus-visual-seam', 'tc-claim-campus-history']],
      ],
      respect: [
        ['Let public passage work first', 'The BMA non-obstruction condition is specific to filming, while the practical courtesy of not staging across a passage helps the plaza remain shared.', ['tc-claim-filming-nonobstruction', 'tc-claim-plaza-bookable']],
        ['Do not assume every university door is open', 'Begin in public space and use university notices for buildings or interiors.', ['tc-claim-public-entry-cap', 'tc-claim-campus-history']],
        ['Do not invent a show from a booking window', 'A performance-capable plaza does not make performers everyday scenery.', ['tc-claim-plaza-bookable']],
      ],
      localSupport: [
        ['Your chosen boat service', 'Use that operator’s pier name, time and fare without moving information across systems.', ['tc-claim-n9-current', 'tc-claim-live-recheck']],
        ['Tha Chang riverside plaza', 'Keep passage clear and follow the rule of the activity actually taking place rather than expecting a show.', ['tc-claim-plaza-bookable', 'tc-claim-filming-nonobstruction']],
        ['Tha Maharaj when it fits', 'Its owner describes a connection from N9, while path conditions and on-site services remain separate questions.', ['tc-claim-walkable-pier-chain']],
      ],
      localEconomyNote: 'Supporting the river edge does not require turning every section into consumption. Use the service you need, keep passage clear, and let learning and commerce retain distinct roles.',
      faqs: [
        ['Does N9 cover every boat at Ta Chang?', 'No. N9 here comes from the Chao Phraya Tourist Boat timetable; ferries and other operators need separate information.', ['tc-claim-n9-current', 'tc-claim-live-recheck']],
        ['Is there only one Tha Chang pier?', 'The Marine Department’s 2024 records separate north and south structures, but a structure record alone does not identify your service’s boarding point that day.', ['tc-claim-two-pier-faces', 'tc-claim-n9-current']],
        ['Can the public enter every Silpakorn University space?', 'The history and library pages do not open every interior. Begin with the Wang Tha Phra seam from public space and read university notices for building entry.', ['tc-claim-public-entry-cap', 'tc-claim-campus-history', 'tc-claim-campus-visual-seam']],
        ['Is there a performance at the riverside plaza every day?', 'BMA lists a space and booking windows, but a booking system does not identify a performer for your day.', ['tc-claim-plaza-bookable']],
        ['Can I continue to Tha Maharaj?', 'Tha Maharaj’s owner directs visitors from N9 Tha Chang, but that does not describe surfaces, step-free access or services open that day.', ['tc-claim-walkable-pier-chain']],
      ],
      limitations: ['No walking route or duration is published.', 'Pontoon condition, surfaces, crossings, rests and step-free continuity are not specified.', 'N9 times, fares, building entry and destination services remain separate custodian checks.'],
    },
    quality: {
      assessment: 'source_limited_river_street_learning_story_route_withheld',
      strengthsTh: ['แยก N9 ของผู้ให้บริการออกจากโครงสร้างท่าเหนือ–ใต้', 'เล่าวังท่าพระเป็นพื้นที่เรียนรู้โดยไม่สัญญาสิทธิ์เข้า', 'ใช้ลานริมน้ำเป็นรายละเอียดระดับคนโดยไม่สร้างการแสดงขึ้นมา'],
      gapTh: 'จุดขึ้นเรือจริง สภาพโป๊ะ พื้น ทางข้าม จุดพัก และทางไร้ขั้นยังไม่สำรวจต่อเนื่อง',
      actionTh: 'สำรวจท่า–ถนน–ขอบมหาวิทยาลัยทั้งขาไปและกลับในวันปกติ พร้อมผู้ใช้ที่ต้องหลีกเลี่ยงขั้นและผู้ดูแลบริการเรือ',
    },
  }),
})

export { ids, configs, sourceNotes }
