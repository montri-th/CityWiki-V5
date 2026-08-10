const editorialSynthesisNoticingClaims = new Set([
  'tha-claim-decision',
  'btt-claim-synthesis',
  'wat-claim-synthesis',
  'sri-claim-synthesis',
])

const stableDirectNoticingClaims = new Set([
  'tha-claim-exits',
  'tha-claim-facilities',
  'tha-claim-temple-distance',
  'wat-claim-temple-identity',
])

export const c6NoticingEvidenceStatus = (claimId) => {
  if (editorialSynthesisNoticingClaims.has(claimId)) return 'editorial_synthesis_from_bound_claims'
  if (stableDirectNoticingClaims.has(claimId)) return 'source_bound'
  return 'source_bound_with_date_limit'
}

export const c6ReaderSurfaces = Object.freeze({
  tha: {
    evidenceRefs: {
      scopeNote: ['tha-claim-exits', 'tha-claim-police-list', 'tha-claim-luangpho-event', 'tha-claim-decision'],
      truthStatement: ['tha-claim-exits', 'tha-claim-decision'],
      quickAnswer: ['tha-claim-facilities', 'tha-claim-temple-distance', 'tha-claim-decision'],
      goodFor: ['tha-claim-exits', 'tha-claim-police-list', 'tha-claim-luangpho-event'],
      lessIdealFor: ['tha-claim-facilities', 'tha-claim-temple-distance', 'tha-claim-decision'],
      mainFriction: ['tha-claim-facilities', 'tha-claim-temple-distance', 'tha-claim-luangpho-event'],
    },
    noticingTitles: {
      'tha-claim-exits': { th: 'ห้าทางออก คนละฝั่งถนน', en: 'Five exits, different sides of the road' },
      'tha-claim-facilities': { th: 'อุปกรณ์สถานีจบตรงไหน', en: 'Where station equipment stops answering' },
      'tha-claim-temple-distance': { th: '500 เมตรที่ยังไม่ใช่ทางเดิน', en: 'Five hundred metres is not yet a walk' },
      'tha-claim-police-list': { th: 'รายชื่อในเขตรับผิดชอบ ไม่ใช่แผนเที่ยว', en: 'A police-area list is not an itinerary' },
      'tha-claim-luangpho-event': { th: 'งานหลวงพ่อเกษรวันที่ 15 เมษายน 2565', en: 'The Luang Pho Kesorn event dated 15 April 2022' },
      'tha-claim-decision': { th: 'เลือกหนึ่งฝั่งก่อนเก็บทุกชื่อ', en: 'Choose one side before collecting names' },
    },
    respect: [
      { titleTh: 'ก่อนเลือกฝั่ง', noteTh: 'ตรวจลิฟต์และทางออกจริงก่อนลง', titleEn: 'Before choosing a side', noteEn: 'Recheck the lift and exit before leaving the station.', claimIds: ['tha-claim-exits', 'tha-claim-facilities'] },
      { titleTh: 'ทางข้ามเป็นจุดยุติได้', noteTh: 'ตัดแผนทันทีเมื่อทางข้ามหรือผิวทางไม่เหมาะ', titleEn: 'A crossing can end the plan', noteEn: 'Stop the plan when the crossing or surface is unsuitable.', claimIds: ['tha-claim-facilities', 'tha-claim-decision'] },
      { titleTh: 'เว้นทางผู้โดยสาร', noteTh: 'ไม่ขวางทางขึ้นลงของผู้โดยสาร', titleEn: 'Keep passenger movement clear', noteEn: 'Do not block passengers at lifts, stairs or gates.', claimIds: ['tha-claim-exits', 'tha-claim-facilities'] },
      { titleTh: 'พิธีก่อนภาพ', noteTh: 'พิธีและผู้สักการะมาก่อนภาพ', titleEn: 'Worship before photographs', noteEn: 'Let worship and current temple signs take priority over photographs.', claimIds: ['tha-claim-temple-distance'] },
      { titleTh: 'ข่าวงานไม่ใช่คำอนุญาต', noteTh: 'งานตามวันที่ไม่เปลี่ยนเป็นสิทธิ์เข้าหรือตารางพิธีประจำวัน', titleEn: 'An event item is not permission', noteEn: 'A dated event does not grant entry or become an everyday ceremony schedule.', claimIds: ['tha-claim-police-list', 'tha-claim-luangpho-event'] },
    ],
  },

  btt: {
    evidenceRefs: {
      scopeNote: ['btt-claim-enforcement', 'btt-claim-branding', 'btt-claim-synthesis'],
      truthStatement: ['btt-claim-enforcement', 'btt-claim-branding', 'btt-claim-operators', 'btt-claim-synthesis'],
      quickAnswer: ['btt-claim-rent', 'btt-claim-food-signals', 'btt-claim-synthesis'],
      goodFor: ['btt-claim-enforcement', 'btt-claim-operators', 'btt-claim-food-signals'],
      lessIdealFor: ['btt-claim-enforcement', 'btt-claim-operators', 'btt-claim-synthesis'],
      mainFriction: ['btt-claim-enforcement', 'btt-claim-operators', 'btt-claim-turnover'],
    },
    noticingTitles: {
      'btt-claim-enforcement': { th: 'ทางเท้าที่ต้องจัดการซ้ำ', en: 'A pavement that needs repeated management' },
      'btt-claim-branding': { th: 'Place branding คือมุมของใคร', en: 'Whose view does place branding carry?' },
      'btt-claim-operators': { th: 'แรงกดดันที่ผู้ประกอบการรายงาน', en: 'Pressure reported by operators' },
      'btt-claim-turnover': { th: 'ร้านหมุนเวียนตามช่วงเวลา', en: 'Business turnover belongs to a date' },
      'btt-claim-rent': { th: 'เสียงผู้เช่าที่ไม่แทนทุกคน', en: 'Tenant voices without universalising them' },
      'btt-claim-food-signals': { th: 'ลิสต์อาหารช่วยค้นหา ไม่ช่วยยืนยันวันนี้', en: 'Food lists discover; they do not verify today' },
      'btt-claim-synthesis': { th: 'ความคึกคักมีงานและต้นทุน', en: 'Popularity brings work and costs' },
    },
    respect: [
      { titleTh: 'คิวต้องมีทางกลับ', noteTh: 'ตรวจคิว ทางข้าม และทางกลับก่อนเลือกช่วงถนน', titleEn: 'A queue still needs a return', noteEn: 'Check the queue, crossing and return before choosing a section of road.', claimIds: ['btt-claim-food-signals', 'btt-claim-synthesis'] },
      { titleTh: 'กลิ่น เสียง และความหนาแน่นเปลี่ยนคำตอบ', noteTh: 'ผู้ไวต่อกลิ่น เสียง หรือความหนาแน่นควรมีทางเลือกอื่น', titleEn: 'Scent, noise and density change the decision', noteEn: 'Keep another option if scent, noise or density is a constraint.', claimIds: ['btt-claim-operators', 'btt-claim-synthesis'] },
      { titleTh: 'ทางเท้าคือพื้นที่ทำงานของเมือง', noteTh: 'ไม่ขวางทางเท้าหรือจุดทิ้งของร้าน', titleEn: 'The pavement is working city space', noteEn: 'Keep pavements, shop entrances and service points clear.', claimIds: ['btt-claim-enforcement'] },
      { titleTh: 'คนทำงานไม่ใช่คอนเทนต์', noteTh: 'ไม่ถ่ายคนทำงานระยะใกล้โดยไม่ขอ', titleEn: 'Workers are not content', noteEn: 'Do not photograph workers closely without consent.', claimIds: ['btt-claim-operators', 'btt-claim-rent'] },
      { titleTh: 'เลือกร้านจากวันนี้', noteTh: 'เลือกร้านจากข้อมูลปัจจุบัน ไม่กดดันให้คนทำงานตามภาพเก่า', titleEn: 'Choose from today’s information', noteEn: 'Use current owner information rather than asking workers to reproduce an old list or image.', claimIds: ['btt-claim-turnover', 'btt-claim-food-signals'] },
    ],
  },

  wat: {
    evidenceRefs: {
      scopeNote: ['wat-claim-exits', 'wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-synthesis'],
      truthStatement: ['wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-synthesis'],
      quickAnswer: ['wat-claim-exits', 'wat-claim-crowd', 'wat-claim-synthesis'],
      goodFor: ['wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-performance'],
      lessIdealFor: ['wat-claim-temple-identity', 'wat-claim-crowd', 'wat-claim-synthesis'],
      mainFriction: ['wat-claim-exits', 'wat-claim-temple-identity', 'wat-claim-crowd'],
    },
    noticingTitles: {
      'wat-claim-exits': { th: 'สามทางออก สามหน้าที่', en: 'Three exits, three different jobs' },
      'wat-claim-temple-identity': { th: 'ตัวตนวัดไม่เท่ากับสิทธิ์เข้าหรือถ่าย', en: 'Temple identity is not entry or photo permission' },
      'wat-claim-ritual-goods': { th: 'เครื่องพิธีคืองาน ไม่ใช่ฉาก', en: 'Ritual goods are work, not scenery' },
      'wat-claim-performance': { th: 'พื้นที่จองได้ ไม่ได้แปลว่ามีการแสดง', en: 'Bookable space does not promise a performance' },
      'wat-claim-event': { th: 'ตรุษจีนมีวันที่', en: 'Chinese New Year has a date' },
      'wat-claim-crowd': { th: 'สัญญาณฝูงชนที่ไม่เป็นคำตอบถาวร', en: 'Crowd signals are not a permanent answer' },
      'wat-claim-synthesis': { th: 'การมาถึง การสักการะ และงานยังไม่ใช่เส้นเดียว', en: 'Arrival, worship and work are not one route' },
    },
    respect: [
      { titleTh: 'ควันและฝูงชนเป็นเงื่อนไขจริง', noteTh: 'ผู้ไวต่อควันหรือความหนาแน่นควรมีแผนยุติและทางออกเงียบ', titleEn: 'Smoke and crowds can end the visit', noteEn: 'Keep a quiet exit and a stopping plan if smoke or density is a constraint.', claimIds: ['wat-claim-event', 'wat-claim-crowd'] },
      { titleTh: 'ตรวจจุดพักก่อนออกจากสถานี', noteTh: 'ตรวจห้องน้ำ ที่นั่ง และทางกลับก่อนออกจากสถานี', titleEn: 'Check rest needs before leaving the station', noteEn: 'Verify toilets, seating and the return before leaving the station.', claimIds: ['wat-claim-exits', 'wat-claim-synthesis'] },
      { titleTh: 'การสักการะมาก่อนกล้อง', noteTh: 'การสักการะมาก่อนการถ่ายภาพ', titleEn: 'Worship before the camera', noteEn: 'Worship takes priority over photography.', claimIds: ['wat-claim-temple-identity', 'wat-claim-event'] },
      { titleTh: 'ใบหน้าและพิธีต้องขอ', noteTh: 'ไม่ถ่ายใบหน้าหรือพิธีระยะใกล้โดยไม่ขอ', titleEn: 'Ask before faces or rites', noteEn: 'Do not photograph faces or rites closely without consent.', claimIds: ['wat-claim-temple-identity', 'wat-claim-crowd'] },
      { titleTh: 'เว้นทางงานเครื่องพิธีและพื้นที่แสดง', noteTh: 'ไม่กีดขวางร้านเครื่องพิธีหรือพื้นที่แสดงที่มีผู้ดูแล', titleEn: 'Keep work and managed performance space clear', noteEn: 'Do not obstruct ritual-goods work or managed performance space.', claimIds: ['wat-claim-ritual-goods', 'wat-claim-performance'] },
    ],
  },

  sri: {
    evidenceRefs: {
      scopeNote: ['sri-claim-parkride', 'sri-claim-temple-name', 'sri-claim-central', 'sri-claim-synthesis'],
      truthStatement: ['sri-claim-parkride', 'sri-claim-temple-name', 'sri-claim-central', 'sri-claim-synthesis'],
      quickAnswer: ['sri-claim-transit-cap', 'sri-claim-central', 'sri-claim-synthesis'],
      goodFor: ['sri-claim-parkride', 'sri-claim-depot', 'sri-claim-transit-cap'],
      lessIdealFor: ['sri-claim-transit-cap', 'sri-claim-flood-cap', 'sri-claim-central', 'sri-claim-synthesis'],
      mainFriction: ['sri-claim-transit-cap', 'sri-claim-flood-cap', 'sri-claim-central', 'sri-claim-synthesis'],
    },
    noticingTitles: {
      'sri-claim-parkride': { th: 'ตัวเลขจอดแล้วจร ไม่ใช่คำตอบการไปต่อ', en: 'Park-and-ride numbers do not answer the onward trip' },
      'sri-claim-depot': { th: 'ศูนย์ซ่อมบำรุงไม่ใช่จุดเข้าชม', en: 'The maintenance depot is not a visitor place' },
      'sri-claim-transit-cap': { th: 'ตารางรถไฟต้องตรวจสด', en: 'Train times require a live check' },
      'sri-claim-temple-name': { th: 'ชื่อเก่าวัดอยู่ในรายงานผัง ไม่ใช่ป้ายเปิดวันนี้', en: 'An old temple name in a study is not today’s open sign' },
      'sri-claim-flood-cap': { th: 'มาตรการน้ำท่วมไม่ใช่สภาพวันนี้', en: 'A flood measure is not today’s condition' },
      'sri-claim-central': { th: 'Central ชัด แต่รถรับส่งยังไม่ชัด', en: 'Central is clear; the shuttle is not' },
      'sri-claim-synthesis': { th: 'สามจุดประสงค์ยังไม่เป็นหนึ่งวงเดิน', en: 'Three purposes are not one walking loop' },
    },
    respect: [
      { titleTh: 'ฝนและทางข้ามเปลี่ยนแผน', noteTh: 'ตรวจฝน แดด ทางข้าม และทางกลับก่อนออกจากสถานี', titleEn: 'Rain and crossings change the plan', noteEn: 'Check rain, heat, crossings and the return before leaving the station.', claimIds: ['sri-claim-flood-cap', 'sri-claim-synthesis'] },
      { titleTh: 'รถรับส่งต้องมีวันที่', noteTh: 'อย่าพึ่งรถรับส่งจนกว่าผู้ให้บริการยืนยันวันและเวลา', titleEn: 'A shuttle needs a date', noteEn: 'Do not rely on the shuttle without dated operator confirmation.', claimIds: ['sri-claim-transit-cap', 'sri-claim-central'] },
      { titleTh: 'ศูนย์ซ่อมบำรุงคือพื้นที่ทำงาน', noteTh: 'ศูนย์ซ่อมบำรุงไม่ใช่จุดเข้าชม', titleEn: 'The depot is working space', noteEn: 'The maintenance depot is not a visitor place.', claimIds: ['sri-claim-depot'] },
      { titleTh: 'พิธีก่อนภาพ', noteTh: 'พิธีและผู้สักการะมาก่อนการถ่ายภาพ', titleEn: 'Worship before photographs', noteEn: 'Let worship and current temple signs take priority over photography.', claimIds: ['sri-claim-temple-name'] },
      { titleTh: 'คนไม่ใช่ฉากการต่อรถ', noteTh: 'ไม่ใช้ร้านหรือผู้โดยสารเป็นฉากโดยไม่ขอ', titleEn: 'People are not transfer scenery', noteEn: 'Do not turn passengers, workers or diners into scenery without consent.', claimIds: ['sri-claim-parkride', 'sri-claim-central', 'sri-claim-synthesis'] },
    ],
  },
})
