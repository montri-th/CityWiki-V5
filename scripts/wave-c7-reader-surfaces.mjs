export const c7NoticingEvidenceStatus = (claimId) =>
  /parking|inventory|bowl|survey|reopen|event|policy|ugc|cleanup|lease|catalog|museum|vendor|study|programme/iu.test(claimId)
    ? 'source_bound_with_date_limit'
    : 'source_bound'

export const c7ReaderSurfaces = Object.freeze({
  sum: {
    noticingTitles: {
      'sum-claim-hospital': { th: 'ย่านนี้มีงานดูแลคนอยู่จริง', en: 'Care work is part of the place' },
      'sum-claim-parking-study': { th: 'อาคารจอดรถยังเป็นคำถามเชิงนโยบาย', en: 'The parking building is still a policy question' },
      'sum-claim-motorcycle-inventory': { th: 'รายชื่อวินมีวันที่ ไม่ใช่คำรับรองวันนี้', en: 'A dated stand inventory is not today’s guarantee' },
      'sum-claim-worship-context': { th: 'ชื่อวัดบอกบริบท ไม่ได้ให้สิทธิ์เข้า', en: 'Temple names give context, not permission' },
      'sum-claim-bowl': { th: 'กระทะถ่านคือรายละเอียดที่มีที่มา', en: 'The charcoal wok is a sourced detail' },
      'sum-claim-synthesis': { th: 'หนึ่งชามอยู่ท่ามกลางงานบริการเมือง', en: 'One bowl sits inside a service district' },
    },
    respect: [
      { titleTh: 'ให้ทางแก่ผู้ป่วยและคนทำงาน', noteTh: 'คำแนะนำเชิงบรรณาธิการ: อย่าขวางทางเข้าโรงพยาบาล รถรับส่ง หรือผู้ที่กำลังทำงาน แม้จะกำลังตามหาร้านอาหาร', titleEn: 'Give care and work the right of way', noteEn: 'Editorial guidance: do not block hospital approaches, service vehicles or people at work while looking for food.', claimIds: ['sum-claim-hospital', 'sum-claim-synthesis'] },
      { titleTh: 'อย่าใช้การสักการะเป็นฉาก', noteTh: 'คำแนะนำเชิงบรรณาธิการ: อ่านป้ายและขออนุญาตก่อนถ่ายบุคคล พิธี หรือพื้นที่ใกล้ศาสนสถาน', titleEn: 'Do not turn worship into scenery', noteEn: 'Editorial guidance: read current notices and ask before photographing people, rites or worship space.', claimIds: ['sum-claim-worship-context', 'sum-claim-synthesis'] },
      { titleTh: 'คิวเก่าไม่ใช่สิทธิ์แซงคิวใหม่', noteTh: 'บทความปี 2564 ใช้ได้เพียงเป็นบริบทของร้าน ไม่ใช่คำยืนยันว่าคิวยาวหรือบริการแบบเดิมวันนี้', titleEn: 'An old queue is not a present entitlement', noteEn: 'The 2021 article is shop context, not proof of today’s queue or service pattern.', claimIds: ['sum-claim-bowl'] },
    ],
  },
  sgh: {
    noticingTitles: {
      'sgh-claim-two-names': { th: 'ชื่อสะพานกับชื่อท่าอยู่ในหลักฐานเดียวกัน', en: 'Bridge and pier names meet in the evidence' },
      'sgh-claim-operator-directory': { th: 'รายชื่อท่าไม่บอกฝั่งขึ้นเรือ', en: 'A pier listing does not tell you the boarding bank' },
      'sgh-claim-schedule-cap': { th: 'ตารางเรือมีวันที่มีผล', en: 'The boat timetable has an effective date' },
      'sgh-claim-reopening-history': { th: 'การเปิดซ้ำปี 2565 คือประวัติความผันผวน', en: 'The 2022 reopening records volatility' },
      'sgh-claim-survey': { th: 'แบบสำรวจมีเพียงสองคำตอบที่ท่านี้', en: 'This pier had only two survey responses' },
      'sgh-claim-synthesis': { th: 'ชื่ออ่านได้ แต่ทางไปกลับยังอ่านไม่ครบ', en: 'The name is legible; the return path is not' },
    },
    respect: [
      { titleTh: 'อย่าหยุดบนทางขึ้นลง', noteTh: 'คำแนะนำเชิงบรรณาธิการ: เว้นพื้นที่ให้ผู้โดยสารขึ้นลงและให้พนักงานปฏิบัติงานก่อนการดูป้ายหรือถ่ายภาพ', titleEn: 'Keep boarding space clear', noteEn: 'Editorial guidance: let passengers and staff use the landing before stopping to read or photograph.', claimIds: ['sgh-claim-operator-directory', 'sgh-claim-synthesis'] },
      { titleTh: 'ถามฝั่งกลับก่อนแตะน้ำ', noteTh: 'รายชื่อท่าและตารางเดินเรือยังไม่ยืนยันฝั่งขึ้น ฝั่งกลับ หรือทางไร้ขั้น จึงควรถามเจ้าหน้าที่ปัจจุบันก่อนเดินทาง', titleEn: 'Confirm the return bank before boarding', noteEn: 'The directory and timetable do not establish the boarding bank, return bank or step-free path; ask current staff first.', claimIds: ['sgh-claim-operator-directory', 'sgh-claim-schedule-cap'] },
      { titleTh: 'อย่าขยายคำตอบสองคนเป็นเสียงทั้งท่า', noteTh: 'ผลสำรวจท่านี้มีผู้ตอบเพียงสองราย จึงใช้ตั้งคำถามได้ แต่ไม่ใช้สรุปประสบการณ์ของผู้โดยสารทุกคน', titleEn: 'Do not turn two answers into the whole pier', noteEn: 'With only two responses at this pier, the survey can prompt questions but cannot represent every passenger.', claimIds: ['sgh-claim-survey'] },
    ],
  },
  ktm: {
    noticingTitles: {
      'ktm-claim-lease': { th: 'ตลาดมีสัญญาเช่าที่มีวันสิ้นสุด', en: 'The market lease has an end date' },
      'ktm-claim-waste-work': { th: 'เศษผักผลไม้เป็นส่วนหนึ่งของงานหลังตลาด', en: 'Produce waste is part of the market’s work' },
      'ktm-claim-sidewalk-change': { th: 'แนวหน้าตลาดเปลี่ยนตามงานจัดระเบียบ', en: 'The market frontage changed through management work' },
      'ktm-claim-ugc-work': { th: 'ผู้ใช้ล่าสุดอ่านตลาดผ่านวัตถุดิบ ไม่ใช่เช็กลิสต์', en: 'A recent user reads the market through ingredients' },
      'ktm-claim-catalog-conflict': { th: 'คำว่า 24 ชั่วโมงมาพร้อมข้อมูลที่ขัดกันเอง', en: 'The 24-hour claim comes with conflicting metadata' },
      'ktm-claim-synthesis': { th: 'ตลาดทำงานก่อนจะต้อนรับสายตา', en: 'The market works before it welcomes a gaze' },
    },
    respect: [
      { titleTh: 'รถเข็นและคนทำงานมาก่อน', noteTh: 'คำแนะนำเชิงบรรณาธิการ: ชิดข้างเมื่อมีรถเข็น อย่ายืนกลางทาง และอย่าจัดสินค้าเป็นฉากถ่ายภาพ', titleEn: 'Carts and work come first', noteEn: 'Editorial guidance: step aside for carts, avoid blocking aisles, and do not rearrange goods for a photograph.', claimIds: ['ktm-claim-waste-work', 'ktm-claim-ugc-work', 'ktm-claim-synthesis'] },
      { titleTh: 'ถามก่อนถ่ายใบหน้าและงานขาย', noteTh: 'ตลาดมีคนทำงาน ลูกค้า และอาจมีเด็กอยู่ในภาพเดียวกัน การถ่ายใกล้ควรมีความยินยอมที่ชัดเจน', titleEn: 'Ask before photographing faces or trade', noteEn: 'Workers, customers and children may share the frame; close photography needs clear consent.', claimIds: ['ktm-claim-ugc-work', 'ktm-claim-synthesis'] },
      { titleTh: 'อย่าวัดตลาดด้วยความสะอาดแบบโรงแรม', noteTh: 'หลักฐานบอกว่ามีงานสุขาภิบาลและทางเท้าที่เปลี่ยนแปลง ไม่ได้อนุญาตให้เหมารวมผู้ค้าเป็นปัญหาหรือความแปลกใหม่', titleEn: 'Do not judge a working market by hotel standards', noteEn: 'Evidence of sanitation and pavement work does not license stereotyping traders as a problem or an attraction.', claimIds: ['ktm-claim-waste-work', 'ktm-claim-sidewalk-change'] },
    ],
  },
  brk: {
    noticingTitles: {
      'brk-claim-house-museum': { th: 'พิพิธภัณฑ์เริ่มจากบ้านที่มีเจ้าของเรื่อง', en: 'The museum begins as a lived house' },
      'brk-claim-hours-cap': { th: 'เวลาเปิดมาจากหน้าปัจจุบัน แต่ยังต้องตรวจวันจริง', en: 'Current-page hours still need a day-of check' },
      'brk-claim-district-history': { th: 'หน้าของเขตเก็บชั้นอาคารไว้ แต่มีวันที่เก่า', en: 'The district page preserves building context with an old date' },
      'brk-claim-postal-contrast': { th: 'ตึกไปรษณีย์ช่วยให้บ้านหลังเล็กเด่นขึ้น', en: 'The postal building makes the small house clearer' },
      'brk-claim-vendor-programme': { th: 'ทางเท้าเคยเป็นพื้นที่ทดลองการอยู่ร่วมกัน', en: 'The pavement became a test of coexistence' },
      'brk-claim-synthesis': { th: 'บางรักไม่ได้มีแต่สิ่งใหญ่ที่มองจากไกล', en: 'Bang Rak is not only what can be seen from afar' },
    },
    respect: [
      { titleTh: 'บ้านเล็กไม่ใช่ทางลัดสู่ความเป็นส่วนตัว', noteTh: 'คำแนะนำเชิงบรรณาธิการ: ดูสิ่งจัดแสดงตามขอบเขตที่พิพิธภัณฑ์กำหนด และไม่ตีความชีวิตครอบครัวเกินกว่าป้ายกับหลักฐาน', titleEn: 'A small house is not access to private life', noteEn: 'Editorial guidance: follow the museum’s boundaries and do not infer family life beyond the displays and evidence.', claimIds: ['brk-claim-house-museum', 'brk-claim-synthesis'] },
      { titleTh: 'ผู้สักการะและคนทำงานไม่ใช่ฉากต่อเนื่อง', noteTh: 'บริบทของอาสนวิหาร ศูนย์สร้างสรรค์ และผู้ค้าริมทางช่วยให้เห็นพื้นที่มีชีวิต แต่ไม่ใช่สิทธิ์ถ่ายบุคคลหรือพิธี', titleEn: 'Worshippers and workers are not a continuous backdrop', noteEn: 'Cathedral, creative-centre and vendor context shows a living area, not a right to photograph people or rites.', claimIds: ['brk-claim-vendor-programme', 'brk-claim-synthesis'] },
      { titleTh: 'เช็กเวลาและข้อจำกัดกับผู้ดูแลวันนี้', noteTh: 'หน้าเปิดให้ข้อมูลเวลา แต่การปิดพิเศษ การถ่ายภาพ และการเข้าถึงภายในยังเป็นเงื่อนไขที่เปลี่ยนได้', titleEn: 'Recheck hours and house rules today', noteEn: 'The page gives hours, while special closure, photography and interior access can still change.', claimIds: ['brk-claim-hours-cap'] },
    ],
  },
})
