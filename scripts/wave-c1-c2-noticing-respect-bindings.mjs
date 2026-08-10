const sourceBound = 'source_bound'
const dated = 'source_bound_with_date_limit'
const synthesis = 'editorial_synthesis_from_bound_claims'

const bindings = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    prefix: 'wang',
    thaiTitles: [
      'วังหลัง 1 มีทิศที่ตรวจได้',
      'อรุณอมรินทร์ 22 เป็นทางเข้าอีกด้าน',
      'สองทางมาแบบไม่ใช้รถไม่เหมือนกัน',
      'สองพิพิธภัณฑ์ใช้ที่อยู่วังหลังเดียวกัน',
      'รายการปี 2563 บอกบทบาทงานหลายแบบ',
      'สัญญาณทางแคบมาจากรีวิวหนึ่งเสียง',
      'สถานีธนบุรีปัจจุบันอยู่นอกวงสั้น',
    ],
    noticing: [
      { claimIds: ['wang-claim-routes'], status: sourceBound },
      { claimIds: ['wang-claim-routes'], status: sourceBound },
      { claimIds: ['wang-claim-arrival'], status: dated },
      { claimIds: ['wang-claim-museums'], status: sourceBound },
      { claimIds: ['wang-claim-work'], status: dated },
      { claimIds: ['wang-claim-friction'], status: dated },
      { claimIds: ['wang-claim-station'], status: dated },
    ],
    respect: [
      ['wang-claim-arrival', 'wang-claim-work'],
      ['wang-claim-work'],
      ['wang-claim-temple'],
    ],
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    prefix: 'sam',
    thaiTitles: [
      'สถานีอยู่ตรงเจริญกรุงตัดมหาไชย',
      'ทางออก 2 ชี้ไปเจริญกรุง',
      'ทางออก 3 ชี้ไปสามกลุ่มปลายทาง',
      'ลิฟต์ยืนยันได้เพียงองค์ประกอบสถานี',
      'ลานหน้าประตูคุกเก่าเป็นชื่อปัจจุบัน',
      'เวลาเปิดจากเมืองขัดกันหนึ่งชั่วโมง',
      'วัตถุพิพิธภัณฑ์ย้ายไปนนทบุรีแล้ว',
    ],
    noticing: [
      { claimIds: ['sam-claim-station'], status: sourceBound },
      { claimIds: ['sam-claim-exits'], status: sourceBound },
      { claimIds: ['sam-claim-exits'], status: sourceBound },
      { claimIds: ['sam-claim-access'], status: sourceBound },
      { claimIds: ['sam-claim-park'], status: sourceBound },
      { claimIds: ['sam-claim-park-hours-conflict'], status: dated },
      { claimIds: ['sam-claim-museum'], status: dated },
    ],
    respect: [
      ['sam-claim-exits', 'sam-claim-access'],
      ['sam-claim-oldsiam', 'sam-claim-park'],
      ['sam-claim-museum', 'sam-claim-park'],
    ],
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    prefix: 'ratchprasong',
    thaiTitles: [
      'เครือข่าย 18 จุดเป็นคำอธิบายของสมาคมย่าน',
      'R-Walk ถูกแบ่งเป็นสองช่วง',
      'แผ่นนำทางปรากฏเพียงบางช่วง',
      'เส้นทางศาลแปดแห่งมีปี 2560 กำกับ',
      'ศาลเอราวัณมีทั้งการสักการะและงาน',
      'ความสับสนชื่อมาจากรีวิวหนึ่งเสียง',
      'ชิดลมเป็นประตูรับส่งต่อ',
    ],
    noticing: [
      { claimIds: ['ratch-claim-network'], status: dated },
      { claimIds: ['ratch-claim-access'], status: dated },
      { claimIds: ['ratch-claim-access'], status: dated },
      { claimIds: ['ratch-claim-shrine-walk'], status: dated },
      { claimIds: ['ratch-claim-erawan'], status: sourceBound },
      { claimIds: ['ratch-claim-wayfinding'], status: dated },
      { claimIds: ['ratch-claim-network', 'ratch-claim-access'], status: synthesis },
    ],
    respect: [
      ['ratch-claim-network', 'ratch-claim-access'],
      ['ratch-claim-erawan'],
      ['ratch-claim-temple'],
    ],
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    prefix: 'satu',
    thaiTitles: [
      'ชื่อทางการคือศูนย์นันทนาการวัดดอกไม้',
      'ที่อยู่ระบุสาธุประดิษฐ์ 58',
      'หน้าเมืองระบุลานอเนกประสงค์ในร่ม',
      'หน้าเมืองนับคอร์สไว้ 11 รายการ',
      'สัญญาณเดินรถปี 2569 อยู่ระดับระบบ',
      'ตารางที่มองเห็นยังมีวันที่ปี 2564',
      'คู่มือ BRT ระบุชื่อสถานีวัดดอกไม้',
    ],
    noticing: [
      { claimIds: ['satu-claim-learning'], status: dated },
      { claimIds: ['satu-claim-learning'], status: dated },
      { claimIds: ['satu-claim-learning'], status: dated },
      { claimIds: ['satu-claim-learning'], status: dated },
      { claimIds: ['satu-claim-brt-current'], status: dated },
      { claimIds: ['satu-claim-brt-timetable'], status: dated },
      { claimIds: ['satu-claim-brt-station'], status: dated },
    ],
    respect: [
      ['satu-claim-brt-current', 'satu-claim-brt-station'],
      ['satu-claim-learning'],
      ['satu-claim-wat'],
    ],
  },
  '4799a097-2826-41c1-94c3-3cdd193ed0e6': {
    prefix: 'somanas',
    noticing: [
      { claimIds: ['somanas-claim-memory'], status: sourceBound },
      { claimIds: ['somanas-claim-murals'], status: sourceBound },
      { claimIds: ['somanas-claim-mural-method'], status: sourceBound },
      { claimIds: ['somanas-claim-viharn'], status: sourceBound },
      { claimIds: ['somanas-claim-dated-institution'], status: dated },
      { claimIds: ['somanas-claim-reference-map-scope'], status: sourceBound },
    ],
    respect: [
      ['somanas-claim-dated-institution'],
      ['somanas-claim-murals', 'somanas-claim-mural-method'],
      ['somanas-claim-dated-institution', 'somanas-claim-murals'],
      ['somanas-claim-dated-institution'],
    ],
  },
  'b0f6b251-46cc-4704-9b60-d8b318fbd094': {
    prefix: 'kaset',
    noticing: [
      { claimIds: ['kaset-claim-campus'], status: sourceBound },
      { claimIds: ['kaset-claim-campus', 'kaset-claim-station'], status: synthesis },
      { claimIds: ['kaset-claim-library'], status: dated },
      { claimIds: ['kaset-claim-library-building'], status: sourceBound },
      { claimIds: ['kaset-claim-museum-network'], status: dated },
      { claimIds: ['kaset-claim-insect'], status: dated },
      { claimIds: ['kaset-claim-fair'], status: dated },
    ],
    respect: [
      ['kaset-claim-campus', 'kaset-claim-bangkhen-arrival'],
      ['kaset-claim-library', 'kaset-claim-insect'],
      ['kaset-claim-museum-network', 'kaset-claim-insect'],
      ['kaset-claim-bangkhen-arrival', 'kaset-claim-campus'],
    ],
  },
  'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d': {
    prefix: 'ratchayothin',
    noticing: [
      { claimIds: ['ratch-claim-tunnel', 'ratch-claim-bts-open'], status: synthesis },
      { claimIds: ['ratch-claim-tunnel', 'ratch-claim-bts-open'], status: synthesis },
      { claimIds: ['ratch-claim-major'], status: dated },
      { claimIds: ['ratch-claim-elephant'], status: sourceBound },
      { claimIds: ['ratch-claim-scb-work'], status: dated },
      { claimIds: ['ratch-claim-maintenance'], status: dated },
    ],
    respect: [
      ['ratch-claim-tunnel', 'ratch-claim-maintenance'],
      ['ratch-claim-bts-open'],
      ['ratch-claim-elephant', 'ratch-claim-scb-work', 'ratch-claim-major'],
      ['ratch-claim-major', 'ratch-claim-maintenance'],
    ],
  },
})

const unique = (values) => [...new Set(values)]

export const buildEvidenceBoundReaderItems = ({
  localeId,
  noticing,
  respect,
  sourceIdsForClaims,
}) => {
  const config = bindings[localeId]
  if (!config) throw new Error(`${localeId}: noticing/respect binding config missing`)
  if (!Array.isArray(noticing) || noticing.length !== config.noticing.length) {
    throw new Error(`${localeId}: noticing binding length mismatch`)
  }
  if (!Array.isArray(respect) || respect.length !== config.respect.length) {
    throw new Error(`${localeId}: respect binding length mismatch`)
  }
  const sourceIds = (claimIds) => {
    const resolved = unique(sourceIdsForClaims(claimIds))
    if (!resolved.length) throw new Error(`${localeId}: reader item source binding missing for ${claimIds.join(',')}`)
    return resolved
  }
  return {
    noticingDraft: noticing.map((item, index) => {
      const row = config.noticing[index]
      const value = typeof item === 'string'
        ? { title: config.thaiTitles?.[index], detail: item }
        : item
      if (!value?.title || !value?.detail) throw new Error(`${localeId}: noticing text missing at ${index}`)
      return {
        noticingId: `${config.prefix}-noticing-${index + 1}`,
        title: value.title,
        detail: value.detail,
        claimIds: row.claimIds,
        sourceIds: sourceIds(row.claimIds),
        evidenceStatus: row.status,
      }
    }),
    comfortRespectDraft: {
      items: respect.map((item, index) => {
        if (!item?.title || !item?.note) throw new Error(`${localeId}: respect text missing at ${index}`)
        const claimIds = config.respect[index]
        return {
          respectId: `${config.prefix}-respect-${index + 1}`,
          title: item.title,
          note: item.note,
          claimIds,
          sourceIds: sourceIds(claimIds),
          guidanceStatus: 'editorial_guidance_from_bound_context',
        }
      }),
    },
  }
}
