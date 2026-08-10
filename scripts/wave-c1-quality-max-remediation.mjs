import { c1C6ReaderSourceCardIds } from './wave-c1-c6-source-notes.mjs'
import {
  applyEditorialRouteWithholding,
  isEditorialRouteWithheldLocale,
} from './wave-c1-c2-editorial-route-withholding.mjs'

export const waveC1QualityMaxLocaleIds = Object.freeze([
  'ace339cf-74c1-430e-919e-480934a78c6f',
  '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4',
])

const claimCopyTh = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    'wang-claim-museums': 'ณ วันที่ 10 สิงหาคม 2569 หน้าพิพิธภัณฑ์ศิริราชใช้ชื่อพิพิธภัณฑ์ศิริราชพิมุขสถานและพิพิธภัณฑ์การแพทย์ศิริราชกับที่อยู่ถนนวังหลังเดียวกัน',
    'wang-claim-synthesis': 'วังหลังในหน้านี้ทำงานพร้อมกันสามแบบ: ทางตลาด ทางเข้าสถาบันการแพทย์ และพื้นที่ทำงาน แต่บทบาทเหล่านี้เปลี่ยนตามคนและเวลา ไม่ได้เหมือนกันทุกวัน',
  },
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': {
    'yak-claim-current-road-check': 'รฟม. ประกาศปิดเบี่ยงถนนประชาธิปกจากแยกบ้านแขกไปทางวงเวียนใหญ่เมื่อ 9 กรกฎาคม 2569 และรายงานเมื่อ 14 กรกฎาคมว่ายังพิจารณาการเปิดจราจรอีกครั้ง สองประกาศนี้บอกสถานการณ์ตามวันของตน; ก่อนลงพื้นที่ให้ดูทางข้าม การเบี่ยง และทางกลับปัจจุบัน',
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    'sam-claim-access': 'BEM ระบุลิฟต์และทางลาดที่ทางออก 2 รายการนี้ครอบคลุมอุปกรณ์ในสถานีเท่านั้น ไม่ได้บอกสภาพทางเท้า จุดข้าม หรือทางเข้าปลายทางตลอดเส้น',
    'sam-claim-oldsiam': 'หน้าเจ้าของดิ โอลด์ สยาม พลาซ่าแสดงชื่อพื้นที่ค้าแห่งนี้ ขณะที่แผนที่ BEM วางไว้ในทิศทางทางออก 3',
    'sam-claim-park-hours-conflict': 'ณ วันที่ 10 สิงหาคม 2569 สองหน้าของกรุงเทพมหานครให้เวลาเปิดสวนรมณีนาถไม่ตรงกัน: แพลตฟอร์มจองพื้นที่ระบุ 05.00–21.00 น. ส่วน Greener Bangkok ระบุ 04.00–21.00 น. ให้ดูประกาศสวนในวันไป',
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    'ratch-claim-temple': 'หน้าวัดปทุมวนารามและสำนักงานเขตปทุมวันใช้ชื่อวัดปทุมวนารามราชวรวิหารและบอกบริบทสถานที่ ส่วนเวลา พิธี กติกาเข้าชม และทางเข้าให้ดูจากประกาศวัดในวันไป',
    'ratch-claim-synthesis': 'ราชประสงค์ทำงานเป็นสองระดับ: ทางเชื่อมช่วยข้ามบางช่วง ส่วนระดับพื้นมีทั้งงานถวายเครื่องสักการะและการรำแก้บนที่ศาลเอราวัณ ขณะที่วัดปทุมวนารามมีเวลา พิธี และกติกาของตนเอง',
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    'satu-claim-learning': 'ณ วันที่ 10 สิงหาคม 2569 หน้า Bangkok Learning City ใช้ชื่อ ศูนย์นันทนาการวัดดอกไม้ ระบุที่อยู่ถนนสาธุประดิษฐ์ 58 ลานอเนกประสงค์ในร่ม และคอร์ส 11 รายการ',
    'satu-claim-synthesis': 'ข้อมูลวัดดอกไม้มีสามชั้นที่ควรอ่านแยกกัน: คู่มือ BRT ใช้ชื่อสถานีวัดดอกไม้ หน้าเมืองระบุศูนย์นันทนาการที่สาธุประดิษฐ์ 58 และระเบียนสถานที่ใช้ชื่อวัดดอกไม้พร้อมจุดอ้างอิง; แหล่งเหล่านี้ยังไม่ระบุทางเดินเชื่อม เวลา กติกา หรือสิทธิ์เข้า',
  },
})

const paragraphClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': [
    ['wang-claim-routes'],
    ['wang-claim-work', 'wang-claim-friction'],
    ['wang-claim-arrival', 'wang-claim-museums', 'wang-claim-temple'],
  ],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [
    ['sam-claim-station'],
    ['sam-claim-exits', 'sam-claim-access'],
    ['sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'],
  ],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': [
    ['ratch-claim-network', 'ratch-claim-access'],
    ['ratch-claim-erawan'],
    ['ratch-claim-shrine-walk', 'ratch-claim-temple'],
  ],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': [
    ['satu-claim-learning'],
    ['satu-claim-brt-current', 'satu-claim-brt-timetable'],
    ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
  ],
})

const chapterClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': [
    ['wang-claim-routes'],
    ['wang-claim-work', 'wang-claim-friction'],
    ['wang-claim-museums'],
  ],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [
    ['sam-claim-station'],
    ['sam-claim-oldsiam', 'sam-claim-exits'],
    ['sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'],
  ],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': [
    ['ratch-claim-network', 'ratch-claim-access'],
    ['ratch-claim-erawan'],
    ['ratch-claim-shrine-walk', 'ratch-claim-temple'],
  ],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': [
    ['satu-claim-brt-current', 'satu-claim-brt-timetable'],
    ['satu-claim-learning'],
    ['satu-claim-wat'],
  ],
})

const faqClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': [
    ['wang-claim-arrival'],
    ['wang-claim-routes'],
    ['wang-claim-museums'],
    ['wang-claim-friction'],
    ['wang-claim-station'],
  ],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [
    ['sam-claim-station'],
    ['sam-claim-access'],
    ['sam-claim-museum'],
    ['sam-claim-park'],
    ['sam-claim-park-hours-conflict'],
  ],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': [
    ['ratch-claim-network', 'ratch-claim-access'],
    ['ratch-claim-network'],
    ['ratch-claim-shrine-walk'],
    ['ratch-claim-erawan'],
    ['ratch-claim-network', 'ratch-claim-access'],
  ],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': [
    ['satu-claim-brt-current'],
    ['satu-claim-brt-timetable'],
    ['satu-claim-learning'],
    ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
    ['satu-claim-wat', 'satu-claim-synthesis'],
  ],
})

const faqClaimsEn = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': [
    ['wang-claim-arrival'],
    ['wang-claim-museums'],
    ['wang-claim-friction'],
    ['wang-claim-temple'],
  ],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [
    ['sam-claim-station'],
    ['sam-claim-access'],
    ['sam-claim-museum'],
    ['sam-claim-exits', 'sam-claim-access'],
  ],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': [
    ['ratch-claim-network', 'ratch-claim-access'],
    ['ratch-claim-network'],
    ['ratch-claim-shrine-walk'],
    ['ratch-claim-erawan'],
    ['ratch-claim-network', 'ratch-claim-access'],
  ],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': [
    ['satu-claim-brt-current'],
    ['satu-claim-brt-timetable'],
    ['satu-claim-learning'],
    ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
    ['satu-claim-wat', 'satu-claim-synthesis'],
  ],
})

const scopeClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': ['wang-claim-arrival', 'wang-claim-routes', 'wang-claim-station', 'wang-claim-temple'],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': ['sam-claim-station', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan', 'ratch-claim-temple'],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': ['satu-claim-brt-station', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
})

const honestNoteClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': ['wang-claim-arrival', 'wang-claim-friction', 'wang-claim-museums', 'wang-claim-temple'],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': ['sam-claim-access', 'sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-shrine-walk', 'ratch-claim-temple'],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
})

const honestNoteClaimsEn = honestNoteClaims

const quickAnswerClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': [
    'wang-claim-arrival',
    'wang-claim-routes',
    'wang-claim-work',
    'wang-claim-museums',
    'wang-claim-temple',
    'wang-claim-synthesis',
  ],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [
    'sam-claim-station',
    'sam-claim-exits',
    'sam-claim-access',
    'sam-claim-oldsiam',
    'sam-claim-park',
    'sam-claim-museum',
  ],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['ratch-claim-access', 'ratch-claim-wayfinding', 'ratch-claim-erawan', 'ratch-claim-temple'],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': [
    'satu-claim-brt-current',
    'satu-claim-brt-timetable',
    'satu-claim-brt-station',
    'satu-claim-sidewalk',
    'satu-claim-learning',
    'satu-claim-wat',
    'satu-claim-synthesis',
  ],
})

const goodForClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': ['wang-claim-routes', 'wang-claim-work', 'wang-claim-temple', 'wang-claim-synthesis'],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': ['sam-claim-station', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan'],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat'],
})

const routeTitleClaims = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': ['wang-claim-routes', 'wang-claim-arrival', 'wang-claim-museums'],
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': ['sam-claim-exits', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan'],
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat'],
})

const yakQuestionClaims = Object.freeze([
  ['yak-claim-intersection', 'yak-claim-plurality', 'yak-claim-craft', 'yak-claim-article', 'yak-claim-hiranruchi-name'],
  ['yak-claim-intersection', 'yak-claim-university', 'yak-claim-current-road-check'],
  ['yak-claim-university', 'yak-claim-article', 'yak-claim-mosque', 'yak-claim-hiranruchi-name'],
])

const replaceDeepString = (value, from, to) => {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      if (typeof entry === 'string') value[index] = entry.replaceAll(from, to)
      else replaceDeepString(entry, from, to)
    })
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') value[key] = entry.replaceAll(from, to)
    else replaceDeepString(entry, from, to)
  }
}

const readerRewriteTh = (text) => String(text)
  .replaceAll('หลักฐานที่เปิดตรวจแล้ว', 'หน้าต้นทางที่เปิดอ่าน')
  .replaceAll('หลักฐานจาก', 'ข้อมูลจาก')
  .replaceAll('หลักฐานของ', 'ข้อมูลของ')
  .replaceAll('หลักฐานชุดนี้', 'ข้อมูลชุดนี้')
  .replaceAll('หลักฐาน', 'ข้อมูลต้นทาง')
  .replaceAll('เปิดตรวจแล้ว', 'เปิดอ่านแล้ว')
  .replaceAll('ตรวจแล้ว', 'เปิดอ่านแล้ว')
  .replaceAll('ยืนยันได้เพียง', 'ระบุเพียง')
  .replaceAll('ยืนยันได้', 'ระบุ')
  .replaceAll('ยังไม่ยืนยัน', 'ยังไม่ทราบ')
  .replaceAll('ไม่ยืนยัน', 'ไม่ได้บอก')
  .replaceAll('ยืนยัน', 'ระบุ')
  .replaceAll('พิสูจน์', 'แสดง')
  .replaceAll('รับรองล่วงหน้า', 'ที่รู้เงื่อนไขล่วงหน้า')
  .replaceAll('รับรองแล้ว', 'ที่สำรวจตลอดแนวแล้ว')
  .replaceAll('รับรอง', 'บอก')

const rewriteDeepStrings = (value, rewrite) => {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      if (typeof entry === 'string') value[index] = rewrite(entry)
      else rewriteDeepStrings(entry, rewrite)
    })
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') value[key] = rewrite(entry)
    else rewriteDeepStrings(entry, rewrite)
  }
}

const applyC1ReaderCopy = (spec) => {
  const modules = spec.public.modules
  if (spec.id === 'ace339cf-74c1-430e-919e-480934a78c6f') {
    modules.decision.recommendedDuration = 'เผื่อ 2–3 ชั่วโมงสำหรับวงสั้นและพิพิธภัณฑ์หนึ่งแห่ง รวมทางมาและทางกลับ แต่ยังไม่ได้จับเวลาตลอดวง; ย่อวงได้เมื่อเรือ ทาง หรือพิพิธภัณฑ์ไม่เหมาะ',
    modules.decision.lessIdealFor = 'ไม่เหมาะกับคนที่ต้องการรายชื่อร้านครบ เที่ยวเรือที่รู้เงื่อนไขล่วงหน้า หรือพิพิธภัณฑ์ทุกแห่งในครั้งเดียว'
    modules.story.honestNote = 'ตรวจเที่ยวเรือหรือรถสำหรับทางกลับ สภาพตรอกตามวันที่รีวิว เวลาและการเข้าถึงพิพิธภัณฑ์ และกติกาขอบวัดใกล้วันไป'
    modules.routeDraft.friction = 'รีวิววันที่ 18 สิงหาคม 2568 เป็นสัญญาณเรื่องทางแคบในวันหนึ่ง เมื่อทางไม่เอื้อให้ข้ามจุดหรือกลับทางเดิม'
    const pier = modules.routeDraft.stops.find((row) => row.candidateId === 'wang-cand-pier')
    if (pier) pier.detail = 'เริ่มตรงนี้เมื่อเห็นเที่ยวเรือไปและกลับของวันนั้น แล้วรักษาทางขึ้นลงให้โล่ง'
    const museum = modules.routeDraft.stops.find((row) => row.candidateId === 'wang-cand-pimuhk')
    if (museum) {
      museum.detail = 'เลือกแห่งเดียวหลังดูเวลา บัตร เนื้อหา และการเข้าถึงจากหน้าเจ้าของ'
      museum.sourceNote = 'หน้าเจ้าของใช้ชื่อพิพิธภัณฑ์สองแห่งที่ถนนวังหลัง พร้อมช่องทางดูเวลา บัตร เนื้อหา และการเข้าถึง'
    }
  }
  if (spec.id === 'b3221f7e-f41c-43b0-b8b9-24e9ba4884de') {
    modules.decision.recommendedDuration = 'เผื่อ 2–3 ชั่วโมงรวมเวลาเลือกทางออกและพักในสวน แต่ยังไม่จับเวลาตลอดวง; ตัดส่วนสวนออกเมื่อจุดข้ามหรือประตูไม่เหมาะ',
    modules.identity.truthStatement = 'ชื่อ “ลานหน้าประตูคุกเก่า” ยังอยู่ในสวนรมณีนาถ ส่วนวัตถุพิพิธภัณฑ์ราชทัณฑ์ย้ายไปนนทบุรีแล้ว'
    modules.decision.lessIdealFor = 'ไม่เหมาะกับคนที่ต้องการเข้าพิพิธภัณฑ์ราชทัณฑ์ในสวน หรือคาดว่าลิฟต์ในสถานีจะพาไปได้ตลอดวง'
    modules.decision.mainFriction = 'ลิฟต์ทางออก 2 จบหน้าที่ที่สถานี และหน้าเมืองสองหน้าให้เวลาเปิดสวนต่างกัน ดูทางไป–กลับกับประกาศสวนก่อนเลือกทิศ'
    modules.story.honestNote = 'ลิฟต์กับทางลาดจบที่อุปกรณ์สถานี เวลาเปิดสวนในหน้าเมืองยังต่างกัน และวัตถุพิพิธภัณฑ์ราชทัณฑ์ย้ายออกจากสวนแล้ว; ตรวจทางข้าม ประตู และปลายทางจริงแยกกัน'
    modules.routeDraft.friction = 'องค์ประกอบสถานีจบหน้าที่ที่ประตู ส่วนเวลาเปิดสวนในหน้าเมืองสองหน้าไม่ตรงกัน กลับทางเดิมเมื่อทางหรือประตูต่างจากแผน'
    modules.routeDraft.mapNote = ''
    const station = modules.routeDraft.stops.find((row) => row.candidateId === 'sam-cand-station')
    if (station) station.detail = 'อ่านการออกแบบเป็นภาษาร่วมสมัยที่อ้างถึงอดีต ไม่ใช่อาคารเก่าจากสมัยรัชกาลที่ 5'
    const exit2 = modules.routeDraft.stops.find((row) => row.candidateId === 'sam-cand-exit2')
    if (exit2) exit2.sourceNote = 'ลิฟต์กับทางลาดเป็นอุปกรณ์ของสถานี; ทางเท้าและจุดข้ามต้องดูแยกกัน'
    modules.faqDrafts[0].a = 'BEM อธิบายว่าเป็นการออกแบบร่วมสมัยที่อ้างถึงภาษาสถาปัตยกรรมสมัยรัชกาลที่ 5 ไม่ได้หมายความว่าอาคารสถานีสร้างในยุคนั้น'
  }
  if (spec.id === '228edb69-6e1a-42f7-8001-f3eed7ee016d') {
    modules.scopeNote = 'หน้านี้อ่านเครือข่ายทางเชื่อมและระดับพื้นรอบราชประสงค์ โดยเริ่มจากจุดเชื่อมตรงที่ชิดลม แล้วแยกงานสักการะที่ศาลเอราวัณกับขอบวัดปทุมวนารามออกจากกัน'
    modules.decision.recommendedDuration = 'เผื่อ 2–3 ชั่วโมงสำหรับหนึ่งระดับ หนึ่งขอบพื้นที่สักการะ และเวลาย้อนกลับเมื่อประตูหรือลิฟต์ไม่ตรงแผน; ทั้งวงยังไม่จับเวลา'
    modules.decision.lessIdealFor = 'ไม่เหมาะกับคนที่ต้องการทางเชื่อมต่อเนื่องตลอดวง หรือตั้งใจตามเส้นทางแปดศาลจากปี 2560 ให้ครบ'
    modules.story.paragraphs[0] = `${spec.claims.find((row) => row.id === 'ratch-claim-network').text} ${spec.claims.find((row) => row.id === 'ratch-claim-access').text} ตัวเลขบอกขนาดเครือข่าย ส่วนรายละเอียดบนพื้นบอกให้เลือกทางลง ลิฟต์ และจุดข้ามทีละช่วง`
    modules.story.honestNote = 'เครือข่ายทางเชื่อมไม่ได้บอกสภาพลิฟต์กับจุดข้ามทุกช่วง เส้นแปดศาลเป็นข้อมูลปี 2560 และประตูวัดยังต้องตรวจในวันไป'
    modules.routeDraft.friction = 'ทางเชื่อม ลิฟต์ และทางเท้าไม่ได้ต่อกันเป็นคำตอบเดียว เมื่อป้ายหรือประตูไม่ชัดให้กลับจุดเดิม'
    const gaysorn = modules.routeDraft.stops.find((row) => row.candidateId === 'ratch-cand-gaysorn')
    if (gaysorn) gaysorn.detail = 'อ่านป้ายจริงก่อนเลือกทิศ เพราะรีวิวหนึ่งชิ้นเล่าความสับสนระหว่างชื่อเกษรวิลเลจกับเกษรอัมรินทร์'
    const templeRule = modules.comfortRespectDraft.items.find((row) => /ประตูวัด/u.test(row.title))
    if (templeRule) templeRule.title = 'ประตูวัดกำหนดปลายทางของตนเอง'
    modules.routeDraft.mapNote = ''
    const gatewayNotice = modules.noticingDraft.find((row) => row.noticingId === 'ratchprasong-noticing-7')
    if (gatewayNotice) {
      gatewayNotice.title = 'ชิดลมเชื่อมตรงกับเครือข่าย'
      gatewayNotice.detail = 'สมาคมย่านใช้ชิดลมเป็นจุดเชื่อมตรง ผู้อ่านจึงเริ่มตรงนี้เพื่อเลือกระดับและทางกลับ'
    }
  }
  if (spec.id === 'd4b7a040-2175-4948-85ee-7a312e4c43c4') {
    modules.scopeNote = 'หน้านี้ย่อถนนสาธุประดิษฐ์ให้เหลือวงสั้นรอบวัดดอกไม้: สถานี BRT ศูนย์นันทนาการ และขอบวัด โดยให้ผิวทาง จุดข้าม และทางกลับกำหนดว่าจบตรงไหน'
    modules.decision.recommendedDuration = 'เผื่อ 1.5–2 ชั่วโมงสำหรับวงวัดดอกไม้ ซึ่งยังไม่จับเวลาตลอดวง; กลับที่สถานีทันทีเมื่อจุดข้ามหรือทางเข้าไม่เหมาะ'
    modules.identity.truthStatement = 'สถานีวัดดอกไม้ ศูนย์นันทนาการที่สาธุประดิษฐ์ 58 และวัดดอกไม้เป็นสามจุดที่มีหน้าที่ต่างกันในวงสั้นเดียว'
    modules.story.pullLine = 'ลงที่สถานีวัดดอกไม้ แล้วแยกชื่อสถานี ลานในร่มกับคอร์ส 11 รายการ และขอบวัดออกจากกันก่อนเลือกว่าจะหยุดตรงไหน'
    modules.story.paragraphs[2] = `${spec.claims.find((row) => row.id === 'satu-claim-brt-station').text} จากสถานีไปศูนย์และขอบวัดให้ดูพื้น จุดข้าม และประตูทีละช่วง ถ้าทางไม่เอื้อ ให้ย่อวงและกลับสถานีจากทางเดิม`
    modules.story.honestNote = 'ระบบ BRT มีบันทึกว่าเดินรถในปี 2569 แต่ตารางที่แสดงเริ่มใช้ปี 2564; พื้น จุดข้าม ทางเข้าศูนย์ และกติกาขอบวัดต้องตรวจแยกกันใกล้วันไป'
    modules.routeDraft.friction = 'ตารางที่เปิดอยู่เริ่มใช้ในปี 2564 ส่วนพื้น จุดข้าม และประตูสถาบันต้องดูในวันไป จุดที่ไปต่อไม่ได้คือจุดกลับ'
    modules.routeDraft.mapNote = ''
    const marketFaq = modules.faqDrafts.find((row) => /ตลาดรุ่งเจริญ/u.test(row.q))
    if (marketFaq) {
      marketFaq.q = 'วัดดอกไม้ควรเป็นจุดจบของวงไหม?'
      marketFaq.a = 'ใช้ขอบวัดเป็นปลายทางได้เมื่อป้ายและพิธีของวันนั้นเหมาะ หากไม่ชัดให้จบด้านนอกแล้วกลับทางเดิม'
    }
  }
}

export function applyC1QualityMaxSpec(spec) {
  if (!waveC1QualityMaxLocaleIds.includes(spec.id)) return spec
  for (const [claimId, nextText] of Object.entries(claimCopyTh[spec.id] || {})) {
    const claim = spec.claims.find((row) => row.id === claimId)
    if (!claim) throw new Error(`${spec.slug}: missing C1 quality-max claim ${claimId}`)
    const previousText = claim.text
    claim.text = nextText
    replaceDeepString(spec.public, previousText, nextText)
  }
  if (spec.id === 'd4b7a040-2175-4948-85ee-7a312e4c43c4') {
    const synthesisClaim = spec.claims.find((row) => row.id === 'satu-claim-synthesis')
    if (!synthesisClaim) throw new Error(`${spec.slug}: missing Sathu synthesis claim pointer`)
    synthesisClaim.jsonPointers = ['/body/supportedModules/identity/truthStatement']
  }
  spec.public.readerSourceCardIds = [...c1C6ReaderSourceCardIds[spec.id]]
  applyC1ReaderCopy(spec)
  rewriteDeepStrings(spec.public, readerRewriteTh)
  if (spec.public.modules?.routeDraft) {
    spec.public.modules.routeDraft.mapNote = ''
    delete spec.public.modules.routeDraft.mapNoteCitationPlacement
  }
  return spec
}

const sourceIdsForClaims = (claimIds, claimById) => [...new Set(
  claimIds.flatMap((claimId) => claimById.get(claimId)?.support?.map((row) => row.sourceId)
    || claimById.get(claimId)?.sourceIds
    || claimById.get(claimId)?.sources
    || []),
)]

export function buildC1QualityMaxThaiModules({ spec, mappedClaims }) {
  if (!waveC1QualityMaxLocaleIds.includes(spec.id) || spec.recommendedOutputType !== 'destination_page') return null
  const modules = structuredClone(spec.public.modules)
  const claimById = new Map(mappedClaims.map((row) => [row.claimId || row.id, row]))
  const bindRows = (rows, bindings, label) => {
    if (!Array.isArray(rows) || rows.length !== bindings.length) throw new Error(`${spec.slug}: ${label} binding length mismatch`)
    return rows.map((row, index) => {
      const claimIds = bindings[index]
      const sourceIds = sourceIdsForClaims(claimIds, claimById)
      return {
        ...(typeof row === 'string' ? { text: row } : row),
        claimIds,
        sourceIds,
        evidenceStatus: 'reader_copy_from_bound_claims',
      }
    })
  }
  const bindField = (section, field, claimIds, evidenceStatus) => {
    section.claimRefs = { ...(section.claimRefs || {}), [field]: [...claimIds] }
    section.sourceRefs = { ...(section.sourceRefs || {}), [field]: sourceIdsForClaims(claimIds, claimById) }
    section.evidenceStatus = { ...(section.evidenceStatus || {}), [field]: evidenceStatus }
  }
  bindField(modules, 'scopeNote', scopeClaims[spec.id], 'editorial_synthesis_from_bound_claims')
  bindField(modules.identity, 'quickAnswer', quickAnswerClaims[spec.id], 'editorial_synthesis_from_bound_claims')
  bindField(modules.decision, 'goodFor', goodForClaims[spec.id], 'editorial_synthesis_from_bound_claims')
  bindField(modules.story, 'honestNote', honestNoteClaims[spec.id], 'editorial_limit_from_bound_claims')
  if (!isEditorialRouteWithheldLocale(spec.id)) {
    bindField(modules.routeDraft, 'title', routeTitleClaims[spec.id], 'editorial_synthesis_from_bound_claims')
  }
  modules.story.paragraphs = bindRows(modules.story.paragraphs, paragraphClaims[spec.id], 'opening paragraph')
  modules.story.chapters = bindRows(modules.story.chapters, chapterClaims[spec.id], 'chapter')
  modules.faqDrafts = bindRows(modules.faqDrafts, faqClaims[spec.id], 'FAQ')
  if (!isEditorialRouteWithheldLocale(spec.id)) {
    modules.routeDraft.mapNote = ''
    delete modules.routeDraft.mapNoteCitationPlacement
  }
  return applyEditorialRouteWithholding({ localeId: spec.id, language: 'th', modules })
}

export function buildC1QualityMaxPublicSeed({ spec, mappedClaims }) {
  if (!waveC1QualityMaxLocaleIds.includes(spec.id) || spec.recommendedOutputType !== 'field_verification_pack') return null
  const claimById = new Map(mappedClaims.map((row) => [row.claimId || row.id, row]))
  const allClaimIds = [...claimById.keys()]
  const allSourceIds = sourceIdsForClaims(allClaimIds, claimById)
  const bind = (text, claimIds, evidenceStatus = 'reader_guidance_from_bound_claims') => ({
    text,
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, claimById),
    evidenceStatus,
  })
  return {
    knownNowTh: mappedClaims.map((claim) => ({
      text: claim.publicWording || claim.text,
      claimIds: [claim.claimId || claim.id],
      sourceIds: sourceIdsForClaims([claim.claimId || claim.id], claimById),
      evidenceStatus: 'source_bound_with_date_and_scope',
    })),
    needsFieldCheckTh: spec.public.gaps.map((row, index) => bind(
      `${row.descriptionTh}: ${row.neededEvidenceTh}`,
      yakQuestionClaims[index],
    )),
    safeUseNowTh: {
      text: 'แยกบ้านแขกฉบับนี้ช่วยตั้งคำถามเรื่องชื่อ จุดข้าม และขอบสถาบันได้ แต่ยังไม่ใช่เส้นทาง ระยะเวลา หรือคำชวนไปเยือน',
      claimIds: allClaimIds,
      sourceIds: allSourceIds,
      evidenceStatus: 'reader_guidance_from_bound_claims',
    },
    nextActionTh: bind(spec.public.nextActionsTh.join('; '), allClaimIds),
  }
}

const claimCopyEn = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    'wang-claim-museums': 'On 10 August 2026, the Siriraj Museums page named Siriraj Pimukhsthan Museum and Siriraj Medical Museum at the same Wang Lang Road address.',
    'wang-claim-synthesis': 'Wang Lang works in three ways at once: a market route, an approach to a medical institution and a place of work. Those roles change with people and time; they are not identical every day.',
  },
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': {
    'yak-claim-current-road-check': 'MRTA announced a Prajadhipok Road diversion from Ban Kaek intersection toward Wongwian Yai on 9 July 2026 and said on 14 July that reopening was still under consideration. Those notices describe their own dates; check present crossings, diversions and the return before fieldwork.',
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    'sam-claim-access': 'BEM lists a lift and ramp at Exit 2. That list covers station equipment only; it does not describe continuous pavements, crossings or destination entrances.',
    'sam-claim-oldsiam': 'The live owner page names The Old Siam Plaza as a trading place, while BEM’s map places it in the Exit 3 direction.',
    'sam-claim-park-hours-conflict': 'On 10 August 2026, two Bangkok pages gave different opening times for Rommaninat Park: the public-space booking page said 05:00–21:00, while Greener Bangkok said 04:00–21:00. Read the park notice on the day.',
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    'ratch-claim-temple': 'The Wat Pathumwanaram and Pathum Wan District pages use the name Wat Pathumwanaram Ratchaworawihan (วัดปทุมวนารามราชวรวิหาร) and describe its place context. Read the temple’s current notices for hours, ceremonies, visitor rules and entrances.',
    'ratch-claim-synthesis': 'Ratchaprasong works on two levels: walkways bridge some sections, while ground level holds offering and votive-dance work at Erawan Shrine and the separate rhythms and rules of Wat Pathumwanaram.',
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    'satu-claim-learning': 'On 10 August 2026, the Bangkok Learning City page used the name Wat Dokmai Recreation Centre (ศูนย์นันทนาการวัดดอกไม้), gave the address Sathu Pradit 58, and listed an indoor multipurpose hall and 11 courses.',
    'satu-claim-synthesis': 'Wat Dokmai has three separately sourced layers: a BRT guide names Wat Dokmai station, a city page describes the recreation centre on Sathu Pradit 58, and a place record names Wat Dokmai with a reference point. These sources do not establish a connecting path, current hours, rules or permission to enter.',
  },
})

const firstEnglishPlaceStatement = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': 'Wang Lang (วังหลัง) is not just a food lane: it is a market route, a hospital approach and a place of work sharing a tight riverside edge.',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': 'Sam Yot (สามยอด) shows how a city can reuse historic language and a former prison site without pretending that the present is the past.',
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': 'Ratchaprasong (ราชประสงค์) works on two levels: elevated links help with some crossings, while worship and street-level decisions keep their own rules.',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': 'Sathu Pradit (สาธุประดิษฐ์) becomes useful here as a short Wat Dokmai (วัดดอกไม้) circle: a named BRT station, a city recreation centre and a temple threshold.',
})

const readerRewriteEn = (text) => String(text)
  .replace(/\bunverified\b/giu, 'unresolved')
  .replace(/\bverified\b/giu, 'checked')
  .replace(/\bconfirmed\b/giu, 'listed')
  .replace(/\bthis evidence\b/giu, 'these sources')
  .replace(/\bthe evidence\b/giu, 'the source material')
  .replace(/\bevidence set\b/giu, 'source set')
  .replace(/\bevidence\b/giu, 'source material')

export function applyC1QualityMaxEnglishEntries(entries) {
  for (const localeId of waveC1QualityMaxLocaleIds) {
    const definition = entries[localeId]
    if (!definition) throw new Error(`C1 English quality-max entry missing: ${localeId}`)
    Object.assign(definition.claims, claimCopyEn[localeId] || {})
    if (definition.reader) {
      definition.reader.truthStatement = firstEnglishPlaceStatement[localeId]
      definition.reader.route.mapNote = ''
      const bindings = faqClaimsEn[localeId]
      definition.reader.faqs = definition.reader.faqs.map(([question, answer], index) => [question, answer, bindings[index]])
      if (localeId === 'ace339cf-74c1-430e-919e-480934a78c6f') {
        definition.reader.duration = 'Allow 2–3 hours for the short loop and one museum, including the outward and return choices; the whole outing has not been timed end to end, so shorten it when the boat, path or museum does not suit.'
        definition.reader.route.stops['wang-cand-market-lane'][1] = 'A single dated review reports a narrow shared lane; yield whenever people, motorcycles or carts need the space.'
        definition.reader.limitations = [
          'Recheck the return boat or bus close to travel.',
          'One dated 2025 account describes a narrow lane on that day.',
          'Choose a museum only when its current hours, subject matter and access suit.',
          'Let current Wat Rakhang notices and worship conditions decide whether the temple edge is suitable.',
        ]
      }
      if (localeId === 'b3221f7e-f41c-43b0-b8b9-24e9ba4884de') {
        definition.reader.scopeNote = 'This page follows Sam Yot station, the Exit 3 direction toward The Old Siam and Rommaninat Park. The contemporary station, working trading place, park and relocated Corrections Museum keep separate present-day roles.'
        definition.reader.duration = 'Allow 2–3 hours to choose an exit direction and rest in the park; the whole outing has not been timed end to end, so drop the park when a crossing or gate does not suit.'
        definition.reader.paragraphs[1].lead = 'Choose one direction; the lift and ramp belong to the station, while pavements, crossings and entrances need separate decisions.'
        definition.reader.limitations = [
          'The lift and ramp end with station equipment; pavements, crossings and destination entrances require separate decisions.',
          'Read the current park notice because two Bangkok pages list different opening times.',
          'This short outing stays with station access and Rommaninat Park; current crossings, gates and hours decide how far it goes.',
          'The former Corrections Museum objects moved to Nonthaburi; do not plan an interior museum visit in the park.',
        ]
      }
      if (localeId === '228edb69-6e1a-42f7-8001-f3eed7ee016d') {
        definition.reader.duration = 'Allow 2–3 hours for one chosen level, one worship edge and enough time to turn back when a gate or lift differs from the plan; the whole outing has not been timed end to end.'
        definition.reader.paragraphs[2].lead = 'The eight-shrine walk dates to 2017. Let current Wat Pathumwanaram notices decide hours, ceremonies, visitor rules and entrances.'
        definition.reader.route.friction = 'Tactile paving appears on only some documented sections, current lift status can change, and similar Gaysorn names can misdirect.'
        definition.reader.limitations = [
          'The documented network does not establish current lift, tactile-route or crossing continuity on every section.',
          'The eight-shrine route dates to 2017; do not use it as a current itinerary.',
          'Wat Pathumwanaram hours, ceremonies and access remain live checks.',
        ]
        definition.reader.faqs[2][0] = 'What happens at Erawan Shrine beyond passing through?'
        definition.reader.faqs.push([
          'Does this page provide a visit route?',
          'No. Current lift, crossing, tactile-guidance, sign and section-to-section evidence is not complete enough.',
          faqClaimsEn[localeId][4],
        ])
      }
      if (localeId === 'd4b7a040-2175-4948-85ee-7a312e4c43c4') {
        definition.reader.scopeNote = 'This page stays with the short Wat Dokmai loop: the named BRT stop, recreation centre and temple edge. Crossings, surfaces and the return decide where it ends.'
        definition.reader.duration = 'Allow 1.5–2 hours for the Wat Dokmai loop, which has not been timed end to end; return to the station whenever a crossing or entrance does not suit.'
        definition.reader.lessIdealFor = 'Anyone seeking a reliable public entrance for Rung Charoen Market, a continuous walk along all of Sathu Pradit or guaranteed temple access.'
        definition.reader.friction = 'The displayed timetable dates from 2021, while current crossings, surfaces and both institution thresholds remain unknown.'
        definition.reader.pullLine = 'At Wat Dokmai, keep the station, recreation centre and temple threshold distinct, then let current crossings and gates decide where the loop ends.'
        definition.reader.paragraphs[1].lead = 'The system is operating, but the displayed timetable dates to 2021; recheck the journey and return.'
        definition.reader.paragraphs[2].lead = 'The station, centre and temple are named separately, while the path between them is still unknown.'
        definition.reader.route.friction = 'The displayed timetable dates from 2021, while a continuous surface, crossings and institution entrances remain unknown.'
        definition.reader.limitations[1] = 'Current crossings, surfaces, centre entrance and temple threshold may end the loop.'
        definition.reader.limitations[2] = 'The short loop ends at Wat Dokmai; it does not offer a continuous path farther along Sathu Pradit.'
        definition.reader.faqs[3] = [
          'Why can the temple edge end the loop?',
          'Wat Dokmai is a separately named place with its own threshold. End outside whenever current signs, ceremonies or the connecting path do not invite you onward.',
          faqClaimsEn[localeId][3],
        ]
        definition.reader.faqs.push([
          'Does the temple name and point establish permission to enter?',
          'No. The place record supports the name and reference point, not current notices, ceremonies or permission to enter.',
          faqClaimsEn[localeId][4],
        ])
      }
      definition.reader.honestNoteClaimIds = [...honestNoteClaimsEn[localeId]]
    }
    if (definition.pack && localeId === '4d458f6d-4930-4061-a260-e9238c2d6a8a') {
      const claimIds = Object.keys(definition.claims)
      definition.pack.knownTitle = 'What is known now'
      definition.pack.questionTitle = 'Questions that still need local answers'
      definition.pack.safeUse = 'Use this field pack to plan questions about the name, crossings and institutional thresholds; it is not a route, duration or destination recommendation.'
      definition.pack.safeUseClaimIds = claimIds
      definition.pack.questionClaimIds = yakQuestionClaims
      definition.pack.nextActionClaimIds = claimIds
    }
    rewriteDeepStrings(definition, readerRewriteEn)
  }
  return entries
}
