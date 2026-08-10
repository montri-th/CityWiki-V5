import {
  source,
  direct,
  claim,
  candidate,
  makeReceiptBundle,
  platformReceipt,
  rejected,
  standardPlatformReceipts,
  quality,
  sourceGap,
  makeSourceModules,
  makeResearchSpec,
} from './wave-c7-specs.mjs'
import { registerC7EnglishDefinition } from './wave-c7-english-localizations.mjs'
import { c9ReaderSurfaces } from './wave-c9-reader-surfaces.mjs'
import { c9ReaderSourceCardIds } from './wave-c9-source-notes.mjs'

export const specs = []

const ids = {
  tal: 'd57b93f7-daf2-435d-88e5-cec5ddf0de62',
  swt: '4e153a68-4296-4280-8840-9a71a15c116d',
  bor: 'ee4307fb-49b3-4ce2-bba9-41a7ddddca96',
  bpo: '6934fca9-cb88-46c5-b370-3f376e77aa34',
  r3w: 'c403d27a-85e7-44d5-9e40-f26b7063b519',
}

const c9FieldReaderOverrides = Object.freeze({
  [ids.tal]: {
    th: {
      knownNowTh: [
        'ตลาดพลู สถานีรถไฟ สถานี BTS จุดโครงการทางเท้า และแนวขนส่งเป็นคนละประเภทของสถานที่ จึงยังรวมเป็นพื้นที่สาธารณะชื่อ “ตลาดพลู-ใต้” เดียวไม่ได้',
        'โครงการทางเท้าใต้สะพานข้ามคลองบางกอกใหญ่ที่ใช้ชื่อตลาดพลูครอบคลุมเพียงจุดเดียว จึงไม่ได้บอกสภาพทางเดินทั้งหมดหรือตำแหน่งของคำว่า “ใต้”',
        'คำแถลงรัฐบาลวันที่ 9 กรกฎาคม 2569 กล่าวถึงแนวเวียนใหญ่–ตลาดพลู–จอมทองและการลดผลกระทบต่อชุมชน แต่ไม่ได้หมายความว่างานกำลังเกิดทุกจุดในวันนี้',
        'สถานีตลาดพลูอยู่บนสายสีลม แต่ชื่อสถานีไม่ได้กำหนดว่าพื้นที่ด้านใต้เริ่มที่ใด และยังไม่มีคำแนะนำทางไปกลับ',
        'กิจกรรมส่งเสริมผู้ประกอบการของกรุงเทพมหานครในปี 2569 ใช้ชื่อตลาดพลูในวงกว้างและมีวันจัดชัดเจน จึงไม่ใช่กิจกรรมถาวรหรือคำนิยามของฝั่งใต้',
        'ตราบใดที่คำว่า “ใต้” ยังไม่มีจุดอ้างอิงที่คนใช้พื้นที่เข้าใจตรงกัน และยังไม่มีทางไปกลับที่ตรวจครบ อย่าใช้ชื่อนี้เป็นจุดหมายหรือเส้นทาง',
      ],
      questionsTh: ['“ใต้” หมายถึงฝั่งใดของตลาด รางรถไฟ สถานี BTS คลอง หรือถนน', 'จุดข้ามที่ใช้ได้ทั้งขาไปและขากลับอยู่ที่ใด', 'สถานที่สาธารณะใดมีผู้ดูแล ที่อยู่ และสถานะการเปิดที่เชื่อถือได้', 'ทางเท้า ร่มเงา น้ำขัง ห้องน้ำ แสง และทางยุติเป็นอย่างไรในเวลาต่างกัน'],
      safeUseTh: ['อย่าคิดว่าตลาดพลูหรือสถานี BTS คือพื้นที่ด้านใต้ตามชื่อนี้', 'ยังไม่มีเส้นทางสำหรับ “ตลาดพลู-ใต้”; หากจะไปตลาดพลูให้เลือกจุดหมายที่มีชื่อแน่นอน', 'ตรวจสถานะงานเมืองและทางไปกลับใกล้วันเดินทาง', 'หากต้องการทางไร้ขั้นหรือมีเวลาจำกัด อย่าใช้ชื่อนี้วางแผนจนกว่าจะมีจุดหมายและขากลับที่ชัดเจน'],
      nextActionTh: 'ถ้าจะไปตลาดพลู ให้เลือกตลาดหรือสถานีที่ระบุชัด แล้วตรวจจุดข้ามและขากลับก่อนออกเดินทาง',
    },
    en: {
      claims: {
        'tal-claim-multiple-grains': 'Talat Phlu market (ตลาดพลู), Talat Phlu railway station (สถานีรถไฟตลาดพลู), Talat Phlu BTS station (สถานีตลาดพลู), a pavement-project site and the transport corridor are different kinds of place. Together they do not define one public place called “Talad Plu-South.”',
        'tal-claim-sidewalk-project': 'The pavement project under the Bangkok Yai canal (คลองบางกอกใหญ่) bridge covers one site named as Talat Phlu. It does not describe every path or locate “South.”',
        'tal-claim-corridor-change': 'A 9 July 2026 government statement concerns the Wongwian Yai (วงเวียนใหญ่)–Talat Phlu–Chom Thong (จอมทอง) corridor and mitigation for community uses. It does not mean work is under way at every point today.',
        'tal-claim-station-cap': 'Talat Phlu station is on the Silom Line (สายสีลม), but the station name does not define a south-side area. No onward and return path is offered here.',
        'tal-claim-programme-cap': 'Dated 2026 BMA enterprise-support activities used the wider Talat Phlu name. They were not permanent activities and did not define the south side.',
        'tal-claim-synthesis': 'Until “South” has a locally understood threshold and a checked round trip, do not use “Talad Plu-South” as a destination or route.',
      },
      pack: {
        knownTitle: 'What can be said about the name',
        safeUse: ['Do not assume that Talat Phlu market or the BTS station represents the south-side label.', 'No route is offered for “Talad Plu-South”; choose a separately named destination in the wider area.', 'Check current city works and both legs of the journey close to travel.', 'If you need step-free access or have little time, do not plan around this label without a clear destination and return.'],
        nextAction: 'For a visit to wider Talat Phlu, choose a clearly named market or station and check the crossing and return before leaving.',
      },
    },
  },
  [ids.bor]: {
    th: {
      knownNowTh: [
        'ถนนบรมราชชนนี พุทธมณฑลสาย 2 และจุดตัดของถนนทั้งสองเป็นคนละสิ่ง และยังไม่รวมเป็นสถานที่สาธารณะชื่อ “บรม-สาย 2-เหนือ”',
        'โครงสร้างทางคู่ขนานลอยฟ้ามีทางขึ้นลงหลายจุด แต่ไม่ได้บอกว่าคนเดินข้ามด้านใดได้อย่างถูกกฎหมายหรือสะดวกในปัจจุบัน',
        'โครงการกรุงเทพมหานครปี 2569 เอ่ยถึงถนนทั้งสองในบางจุด แต่ไม่ได้อธิบายทางเดินทั้งฝั่งเหนือ',
        'หน้าข้อมูลรถสาย 1-4 ลงวันที่ปี 2567 จึงไม่ใช่ตารางเวลา ราคา ป้าย หรือผู้ให้บริการปัจจุบัน',
        'งานซ่อมทางเท้าและท่อระบายน้ำเกิดเป็นบางจุดตามวันที่ระบุ จึงไม่ได้บอกสภาพทางเท้า ทางลาด หรือการระบายน้ำตลอดพื้นที่ในวันนี้',
        'จุดตัดถนนและโครงสร้างยกระดับไม่ได้หมายความว่าบริเวณนี้เป็นย่านที่เดินได้ และยังไม่มีแผนไปกลับสำหรับ “บรม-สาย 2-เหนือ”',
      ],
      questionsTh: ['คำว่า “เหนือ” อ้างถึงด้านใดของถนนหรือจุดตัด', 'จุดข้ามที่ใช้ได้ทั้งขาไปและขากลับอยู่ที่ใด', 'ป้ายรถและบริการใดทำงานจริงในวันเดินทาง', 'ทางเท้า ทางลาด น้ำขัง ร่มเงา ห้องน้ำ แสง และทางยุติเป็นอย่างไร'],
      safeUseTh: ['อย่าตีความจุดตัดหรือโครงสร้างยกระดับว่าเป็นย่านที่เดินเชื่อมได้', 'อย่าใช้หน้าข้อมูลรถปี 2567 เป็นตารางบริการปัจจุบัน', 'ยังไม่มีเส้นทางสำหรับชื่อนี้; เลือกจุดหมายที่มีที่อยู่แน่นอนและทางข้ามที่ชัดเจนแทน', 'คนที่เดินได้จำกัดไม่ควรอาศัยชื่อ “เหนือ” โดยไม่รู้จุดข้ามและขากลับ'],
      nextActionTh: 'ถ้าจำเป็นต้องไปบริเวณจุดตัด ให้ใช้ที่อยู่จริงของจุดหมาย และตรวจรถ จุดข้าม และขากลับก่อนออกเดินทาง',
    },
    en: {
      claims: {
        'bor-claim-road-grains': 'Borommaratchachonnani Road (ถนนบรมราชชนนี), Phutthamonthon Sai 2 (ถนนพุทธมณฑลสาย 2) and their junction are different things. They do not yet form a public place called “Borom-Sai 2-North.”',
        'bor-claim-elevated-barrier': 'The elevated road has structures and ramps along its alignment, but this does not tell a pedestrian which side can be crossed legally or comfortably today.',
        'bor-claim-current-project': 'A 2026 BMA project names both roads at particular sites. It does not describe paths across the whole north side.',
        'bor-claim-bus-cap': 'The bus route 1-4 (รถประจำทางสาย 1-4) page is dated 2024, so it is not a current timetable for the operator, stop, fare or final mile.',
        'bor-claim-repair-cap': 'Pavement and drainage work took place at dated points. It does not guarantee continuous pavement, ramps or drainage today.',
        'bor-claim-synthesis': 'A junction and elevated road do not make a walkable district, and no outward-and-return plan is offered for “Borom-Sai 2-North.”',
      },
      pack: {
        knownTitle: 'What can be said about the name',
        safeUse: ['Do not infer a walkable district from the junction or elevated road.', 'Do not use the 2024 bus page as current service information.', 'No route is offered for this label; choose a destination with a full address and named crossing instead.', 'Anyone with limited mobility should not rely on “North” without knowing the crossing and return.'],
        nextAction: 'If you must visit the junction area, use a destination’s actual address and confirm transport, crossings and the return before leaving.',
      },
    },
  },
  [ids.r3w]: {
    th: {
      knownNowTh: [
        'ถนนพระรามที่ 3 เป็นแนวยาวที่ผ่านหลายบริบท และยังไม่มีจุดเริ่มหรือจุดสิ้นสุดสาธารณะที่นิยามชื่อ “พระราม 3-ตะวันตก”',
        'งบประมาณระบุโครงการผิวจราจรช่วงถนนตกถึงเชื้อเพลิงในปี 2569–2570 แต่ไม่ได้หมายความว่างานกำลังเกิดทุกจุดในวันนี้',
        'งานไฟบริเวณพระราม 3 ซอย 53 ลงวันที่ปี 2567–2568 ครอบคลุมเฉพาะจุดและช่วงเวลา จึงไม่ได้บอกแสงตลอดแนวหรือความปลอดภัยตอนกลางคืนในปัจจุบัน',
        'งานที่คลองบางโคล่วัดเกิดขึ้นเฉพาะจุดตามวันที่ระบุ จึงไม่ได้บอกสภาพระบายน้ำ น้ำขัง หรือน้ำท่วมทั้งพระราม 3-ตะวันตก',
        'หน้าสถานีที่ให้บริการของผู้ให้บริการระบุสถานีนราราม 3 และสถานีสะพานพระราม 3 ในรายชื่อ BRT แต่ไม่ได้กำหนดว่าสถานีใดเป็นประตูของฝั่ง “ตะวันตก” หรือแสดงทางต่อและขากลับไร้ขั้นตลอดช่วง',
        'ถนน แม่น้ำ คลอง โครงการเฉพาะจุด และ BRT บรรยายคนละส่วนของแนวยาว ยังไม่ได้รวมเป็นสถานที่หรือแผนไปกลับชื่อ “พระราม 3-ตะวันตก”',
      ],
      questionsTh: ['“ตะวันตก” เริ่มและจบที่ช่วงถนนหรือจุดอ้างอิงใด', 'ถนน คลอง ทางด่วน หรือแม่น้ำแบ่งการเดินทางตรงไหน', 'BRT รถหรือเรือใดทำงานจริง และขากลับอยู่ที่ใด', 'ทางข้าม ทางเท้า ทางลาด ร่มเงา น้ำขัง งานถนน ห้องน้ำ แสง และทางยุติเป็นอย่างไร'],
      safeUseTh: ['อย่าใช้โครงการเฉพาะจุดสรุปสภาพทั้งแนวถนน', 'อย่าเหมารวมงานไฟเฉพาะจุดเป็นสภาพความปลอดภัยกลางคืนทั้งแนว', 'หน้าบริการ BRT ไม่ได้บอกทางเท้าต่อเนื่องหรือขากลับจากสถานี', 'ยังไม่มีเส้นทางสำหรับ “พระราม 3-ตะวันตก”; ให้ใช้จุดหมายที่มีที่อยู่แน่นอนและวางขากลับแยกกัน'],
      nextActionTh: 'ถ้าจะไปแนวพระราม 3 ให้เลือกจุดหมายที่ระบุชัด แล้วตรวจสถานะงานถนน จุดข้าม ขนส่ง และขากลับใกล้วันเดินทาง',
    },
    en: {
      claims: {
        'r3w-claim-corridor-grain': 'Rama III Road (ถนนพระรามที่ 3) is a long corridor through several contexts. It has no agreed public start or end that defines a place called “Rama 3-West.”',
        'r3w-claim-roadwork-cap': 'A budget document places road-surface work from Thanon Tok (ถนนตก) to Chuea Phloeng (ถนนเชื้อเพลิง) in 2026–2027. It does not mean work is under way at every point today.',
        'r3w-claim-lighting-cap': 'Lighting work around Rama III Soi 53 (พระราม 3 ซอย 53) is dated 2024–2025. It does not guarantee continuous lighting or night-time safety now.',
        'r3w-claim-canal-cap': 'Dated work at Khlong Bang Khlo Wat (คลองบางโคล่วัด) covers one site. It does not describe drainage, ponding or flooding across Rama 3-West.',
        'r3w-claim-brt-cap': 'The operator’s Bangkok BRT (รถโดยสารด่วนพิเศษ BRT) station page lists Nararam 3 (สถานีนราราม 3) and Rama III Bridge (สถานีสะพานพระราม 3). It does not identify either as the gateway to “West” or document a continuous step-free final mile and return.',
        'r3w-claim-synthesis': 'The road, river, canals, site-specific projects and BRT describe different parts of a long corridor. They do not yet form one place or outward-and-return plan called “Rama 3-West.”',
      },
      pack: {
        knownTitle: 'What can be said about the corridor',
        safeUse: ['Do not generalise one project site to the whole road corridor.', 'Do not treat dated lighting work as a night-safety guarantee.', 'BRT does not establish a continuous pavement or return from a station.', 'No route is offered for “Rama 3-West”; use a destination with a full address and plan the return separately.'],
        nextAction: 'For a trip along Rama III, choose a clearly named destination and recheck roadwork, crossings, transport and the return close to travel.',
      },
    },
  },
})

const c9FieldReaderBindings = Object.freeze({
  [ids.tal]: {
    safeUseClaimIds: [
      ['tal-claim-multiple-grains', 'tal-claim-station-cap'],
      ['tal-claim-synthesis'],
      ['tal-claim-corridor-change', 'tal-claim-synthesis'],
      ['tal-claim-station-cap', 'tal-claim-synthesis'],
    ],
    nextActionClaimIds: ['tal-claim-synthesis'],
  },
  [ids.bor]: {
    safeUseClaimIds: [
      ['bor-claim-road-grains', 'bor-claim-elevated-barrier'],
      ['bor-claim-bus-cap'],
      ['bor-claim-synthesis'],
      ['bor-claim-elevated-barrier', 'bor-claim-synthesis'],
    ],
    nextActionClaimIds: ['bor-claim-bus-cap', 'bor-claim-synthesis'],
  },
  [ids.r3w]: {
    safeUseClaimIds: [
      ['r3w-claim-roadwork-cap', 'r3w-claim-canal-cap'],
      ['r3w-claim-lighting-cap'],
      ['r3w-claim-brt-cap'],
      ['r3w-claim-synthesis'],
    ],
    nextActionClaimIds: ['r3w-claim-roadwork-cap', 'r3w-claim-brt-cap', 'r3w-claim-synthesis'],
  },
})

const bindReaderItem = (text, claimIds, claimById) => ({
  text,
  claimIds: [...new Set(claimIds)],
  sourceIds: [...new Set(claimIds.flatMap((claimId) => {
    const row = claimById.get(claimId)
    if (!row) throw new Error(`C9 reader binding references unknown claim ${claimId}`)
    return row.support.map((support) => support.sourceId)
  }))],
  evidenceStatus: 'editorial_guidance_from_bound_context',
})

const bindFaqRows = (rows, bindingClaimIds, claims) => {
  if (rows.length !== bindingClaimIds.length) throw new Error('C9 FAQ binding count mismatch')
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  return rows.map((row, index) => {
    const { claimIds, sourceIds, evidenceStatus } = bindReaderItem(row.a, bindingClaimIds[index], claimById)
    return { ...row, claimIds, sourceIds, evidenceStatus }
  })
}

const overrideModuleBindings = (modules, claims, overrides) => {
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const bind = (target, field, claimIds) => {
    const normalizedClaimIds = [...new Set(claimIds)]
    const sourceIds = [...new Set(normalizedClaimIds.flatMap((claimId) => {
      const row = claimById.get(claimId)
      if (!row) throw new Error(`C9 decision binding references unknown claim ${claimId}`)
      return row.support.map((support) => support.sourceId)
    }))]
    target.claimRefs[field] = normalizedClaimIds
    target.sourceRefs[field] = sourceIds
    target.evidenceStatus[field] = 'editorial_synthesis_from_bound_claims'
  }
  for (const [moduleName, fields] of Object.entries(overrides)) {
    const target = moduleName === 'root' ? modules : modules[moduleName]
    if (!target?.claimRefs || !target?.sourceRefs || !target?.evidenceStatus) {
      throw new Error(`C9 decision binding target is missing: ${moduleName}`)
    }
    for (const [field, claimIds] of Object.entries(fields)) bind(target, field, claimIds)
  }
}

const prewriting = ({ prefix, truth, counterTruth, localAgency, primaryReader, claims, spines, hooks }) => ({
  placeTruth: {
    oneSentence: truth,
    strongestDetail: claims[0].publicWording,
    counterTruth,
    localAgency,
  },
  readerContract: {
    primaryReader,
    primaryAudience: 'นักเดินทางอิสระที่อยากเข้าใจสถานที่ก่อนตัดสินใจ โดยไม่ใช้ความนิยมแทนหลักฐานหรือสิทธิ์ของคนในพื้นที่',
    secondaryAudience: 'คนไม่ใช้รถ คนมาเอง คนมีเวลาจำกัด และคนที่ต้องรู้ความเสี่ยงเรื่องการเดินหรือการเข้าถึงล่วงหน้า',
    decisionPromise: 'บอกตัวตน เหตุผลที่ควรสนใจ ความเหมาะและไม่เหมาะ พร้อมสิ่งที่ยังต้องตรวจ โดยไม่แต่งเส้นทาง',
    misfit: 'ไม่ใช่เช็กลิสต์ร้านดัง ไม่รับรองเวลา ความสะดวก ความเงียบ หรือทางเดินต่อเนื่อง',
  },
  routeSpine: {
    thesis: 'withheld_until_current_operators_contained_anchors_arrival_crossings_and_return_are_verified_together',
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'not_published',
    returnLogic: 'not_published',
    mainFriction: 'current operation, whole-path access and return remain unverified',
  },
  smallTrueThings: claims.slice(0, 6).map((row, index) => ({
    smallTrueThingId: `${prefix}-truth-${index + 1}`,
    text: row.publicWording,
    claimId: row.claimId,
    class: ['built_form', 'shared_space', 'local_agency', 'dated_change', 'current_counter_signal', 'scope_boundary'][index],
    status: 'publishable_supported',
  })),
  nonTransferableSentences: claims.slice(0, 4).map((row) => row.publicWording),
  storySpines: spines.map((row, index) => ({ spineId: `${prefix}-spine-${index + 1}`, ...row })),
  hookTrials: hooks.map((row, index) => ({ hookId: `${prefix}-hook-${index + 1}`, ...row })),
})

const evidenceCandidates = ({ prefix, point, sources, labels }) => labels.map((row, index) => candidate({
  id: `${prefix}-cand-${index + 1}`,
  name: row.name,
  basket: row.basket,
  sourceIds: row.sourceIds,
  ...point,
  storyUse: row.storyUse || 'Evidence node for a source-bounded story relationship; never an itinerary stop.',
  visitorUse: row.visitorUse || 'Use only to decide what to notice, verify or avoid assuming.',
}))

const spine = (status, thesis, supportingClaimIds, decisionRationale) => ({ status, thesis, supportingClaimIds, decisionRationale })
const hook = (status, text, className, supportingClaimIds, decisionRationale) => ({ status, text, class: className, supportingClaimIds, decisionRationale })

const fieldPrewriting = ({ truth, counterTruth, primaryReader, tasks }) => ({
  placeTruth: { oneSentence: truth, strongestDetail: counterTruth, counterTruth, localAgency: 'ผู้ใช้พื้นที่ คนเดิน คนใช้รถเข็น คนทำงาน และผู้ดูแลบริการต้องเป็นผู้ยืนยันเงื่อนไขจริงก่อนเขียนคำแนะนำ' },
  readerContract: {
    primaryReader,
    primaryAudience: 'ผู้อ่านที่ต้องการรู้ตรง ๆ ว่าชื่อนี้ยังไม่ชัดพอสำหรับวางแผน และทีมสำรวจที่ต้องปิดช่องว่างโดยไม่เดา',
    secondaryAudience: 'ผู้ดูแลเขต ผู้ให้บริการขนส่ง ผู้ใช้รถเข็น และบรรณาธิการความปลอดภัย',
    decisionPromise: 'แยกสิ่งที่เอกสารยืนยันออกจากสิ่งที่ต้องถามและเดินตรวจจริง',
    misfit: 'ไม่ใช่หน้าแนะนำสถานที่ เส้นทาง ระยะเวลา หรือคำชวนไป',
  },
  routeSpine: { thesis: 'withheld_pending_entity_and_end_to_end_field_verification', routeWithheld: true, selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'name grain, thresholds, crossings and return unresolved' },
  smallTrueThings: [],
  nonTransferableSentences: [],
  storySpines: [],
  hookTrials: [],
  resolutionTasks: tasks,
})

const fieldSpec = ({
  locale, aliases, semanticFeature, sameNameConfusions, sources, claims, receipts,
  truth, counterTruth, primaryReader, tasks, failedGateCodes, unresolvedGaps,
  boundaryIssues, knownNowTh, questionsTh, safeUseTh, nextActionTh,
  strengthsTh, sourceGaps, english,
}) => {
  const readerOverride = c9FieldReaderOverrides[locale.id]
  const readerBindings = c9FieldReaderBindings[locale.id]
  const readerTh = readerOverride?.th || { knownNowTh, questionsTh, safeUseTh, nextActionTh }
  const readerEn = {
    claims: { ...english.claims, ...(readerOverride?.en?.claims || {}) },
    pack: { ...english.pack, ...(readerOverride?.en?.pack || {}) },
  }
  if (readerOverride) {
    if (readerTh.knownNowTh.length !== claims.length) throw new Error(`${locale.id}: field reader claim count mismatch`)
    claims = claims.map((row, index) => ({ ...row, publicWording: readerTh.knownNowTh[index] }))
  }
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  if (readerBindings) {
    if (readerBindings.safeUseClaimIds.length !== readerTh.safeUseTh.length) {
      throw new Error(`${locale.id}: field reader safe-use binding count mismatch`)
    }
    readerTh.safeUseTh = readerTh.safeUseTh.map((text, index) => bindReaderItem(
      text,
      readerBindings.safeUseClaimIds[index],
      claimById,
    ))
    readerTh.nextActionTh = bindReaderItem(
      readerTh.nextActionTh,
      readerBindings.nextActionClaimIds,
      claimById,
    )
    readerEn.pack.safeUse = readerEn.pack.safeUse.map((text, index) => ({
      text,
      claimIds: readerBindings.safeUseClaimIds[index],
    }))
    readerEn.pack.nextAction = {
      text: readerEn.pack.nextAction,
      claimIds: readerBindings.nextActionClaimIds,
    }
  }
  const spec = {
    normal: false,
    locale,
    aliases,
    semanticFeature,
    sameNameConfusions,
    entityStatus: 'field_verification_required_product_label_grain_and_continuous_use_unresolved',
    entityEvidence: sources.map((row) => row.sourceId),
    sources,
    ...makeReceiptBundle({ localeId: locale.id, sources, candidates: [], claims, receipts }),
    candidates: [],
    claims,
    claimProjectionPolicy: 'all_publishable_claims',
    conflicts: [{
      conflictId: `${locale.slug}-record-versus-place`,
      topic: 'broader official records versus the unresolved directional product name',
      positions: sources.slice(0, 3).map((row) => ({ sourceIds: [row.sourceId], statement: `${row.publisher} uses its own road, project, station or administrative grain.` })),
      resolution: 'Select no anchor and require naming, threshold, path and return checks before any visitor story.',
      status: 'field_verification_required',
    }],
    media: [],
    prewriting: fieldPrewriting({ truth, counterTruth, primaryReader, tasks }),
    recommendedOutputType: 'field_verification_pack',
    failedGateCodes,
    documentedDowngrades: ['zero candidates', 'zero selected anchors', 'zero route', 'zero duration', 'zero itinerary CTA', 'zero hero', 'no inferred current rhythm'],
    unresolvedGaps,
    saturationReason: 'Exact authority, operator, platform and broader-place records were opened at result level, but documents cannot establish the directional product name, a continuous physical experience or a usable return; research saturation is not claimed.',
    boundaryIssues,
    mediaNote: 'media_gap: no image can define an unresolved directional cell or substitute for entity and access verification.',
    reviewNotes: ['Keep zero public anchors and zero visitor route.', 'Do not turn a project, station, road or district record into proof of the directional name.', 'Require separate field, mobility and authority review.'],
    public: {
      primaryAudienceTh: [primaryReader, 'คนไม่ใช้รถหรือมีข้อจำกัดการเดินที่ไม่ควรถูกชวนไปด้วยเส้นทางที่ยังไม่มีหลักฐาน'],
      mappedClaimIds: claims.map((row) => row.claimId),
      readerSourceCardIds: c9ReaderSourceCardIds[locale.id],
      publicSeed: {
        knownNowTh: readerTh.knownNowTh,
        needsFieldCheckTh: readerTh.questionsTh,
        safeUseNowTh: readerTh.safeUseTh,
        nextActionTh: readerTh.nextActionTh,
      },
      quality: quality({ confidence: 'medium', strengthsTh, gaps: sourceGaps, nextActionsTh: tasks.slice(0, 3) }),
    },
  }
  registerC7EnglishDefinition(locale.id, readerEn, null)
  return spec
}

// Talad Plu-South -----------------------------------------------------------
const talSources = [
  source({ id: 'tal-src-bma-sidewalk', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=3757&r=site%2Fprojectview', title: 'ปรับปรุงทางเท้าถนนรัชดาภิเษก-ท่าพระ บริเวณใต้สะพานข้ามคลองบางกอกใหญ่ (ตลาดพลู)', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal project scope and status', locator: 'project title, named Talat Phlu area, budget and progress history', geographic: 'one named pavement project in the wider Talat Phlu area', temporal: 'dated project record; present surface and completion require a live check', group: 'bma_public_works_project', caps: ['dated_project_scope'], supports: ['one wider Talat Phlu pavement project'], limitations: ['does not define South or prove current continuous access'] }),
  source({ id: 'tal-src-gov-redline', url: 'https://www.thaigov.go.th/th/news/166133', title: 'มาตรการลดผลกระทบก่อสร้างรถไฟฟ้าสายสีแดง ช่วงเวียนใหญ่–ตลาดพลู–จอมทอง', publisher: 'รัฐบาลไทย', channel: 'official_web', grade: 'A', authority: 'dated government statement about a corridor and mitigation agenda', locator: '9 July 2026 statement naming communities, schools, faith spaces, markets and cultural places along the corridor', geographic: 'Wongwian Yai–Talat Phlu–Chom Thong corridor', temporal: 'dated 9 July 2026 policy statement; not proof of impact at every point', group: 'thai_government_transport_statement', caps: ['dated_corridor_change'], supports: ['corridor-level change and mitigation agenda'], limitations: ['does not define Talad Plu-South or current works at the reference frame'] }),
  source({ id: 'tal-src-bts-history', url: 'https://www.bts.co.th/info/info-history.html', title: 'ประวัติรถไฟฟ้าบีทีเอส', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator line and station identity', locator: 'Silom Line history and Talat Phlu station naming', geographic: 'rail network and Talat Phlu station', temporal: 'current operator page; station identity only', group: 'bts_operator', caps: ['station_identity'], supports: ['Talat Phlu station exists on the Silom Line'], limitations: ['station name does not define South or a safe last mile'] }),
  source({ id: 'tal-src-tat-jp', url: 'https://www.thailandtravel.or.jp/talat-phlu/', title: 'タラートプルー（Talat Phlu）', publisher: 'การท่องเที่ยวแห่งประเทศไทย สำนักงานญี่ปุ่น', channel: 'official_web', grade: 'B', authority: 'official tourism framing distinguishing multiple arrival/place grains', locator: 'page separately refers to market, SRT station and BTS arrival', geographic: 'wider Talat Phlu visitor area', temporal: 'dated/undated tourism page; current operations excluded', group: 'tat_japan_tourism', caps: ['place_grain_distinction'], supports: ['market, SRT and BTS are distinct named thresholds'], limitations: ['not a current-hours, accessibility or South-boundary source'] }),
  source({ id: 'tal-src-bma-economic', url: 'https://policy.bangkok.go.th/economic/frontend/web/index.php?ID=57529&r=site%2Fprojectview', title: 'กิจกรรมส่งเสริมย่านต้นแบบของกรุงเทพมหานคร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated programme activity records', locator: '27 February, 12 May and 8 July 2026 Talat Phlu activity rows', geographic: 'programme-defined wider Talat Phlu area', temporal: 'dated 2026 activity records, not a permanent attraction', group: 'bma_social_development_programme', caps: ['dated_programme_activity'], supports: ['municipal activity used the wider Talat Phlu name'], limitations: ['does not define South, community consensus or daily rhythm'] }),
]
const talClaims = [
  claim({ id: 'tal-claim-multiple-grains', wording: 'ตลาดพลู สถานีรถไฟ สถานี BTS จุดโครงการทางเท้า และแนวโครงการขนส่งเป็นคนละประเภทของสถานที่ จึงยังรวมเป็นพื้นที่สาธารณะชื่อ “ตลาดพลู-ใต้” เดียวไม่ได้', type: 'entity_grain_conflict', risk: 'high', support: [direct('tal-src-tat-jp', 'distinct market/SRT/BTS thresholds'), direct('tal-src-bma-sidewalk', 'project-point grain'), direct('tal-src-gov-redline', 'corridor grain')], grain: 'opened evidence set', cap: 'documents the mismatch; does not define a boundary' }),
  claim({ id: 'tal-claim-sidewalk-project', wording: 'กรุงเทพมหานครมีระเบียนโครงการทางเท้าใต้สะพานข้ามคลองบางกอกใหญ่ที่ใส่วงเล็บว่า “ตลาดพลู” แต่โครงการหนึ่งจุดไม่ยืนยันสภาพทางเดินทั้งหมดหรือความหมายของคำว่า “ใต้”', type: 'dated_project_scope', risk: 'high', support: [direct('tal-src-bma-sidewalk', 'project title and status history')], grain: 'one pavement project', cap: 'dated point intervention only' }),
  claim({ id: 'tal-claim-corridor-change', wording: 'คำแถลงรัฐบาลวันที่ 9 กรกฎาคม 2569 กล่าวถึงแนวเวียนใหญ่–ตลาดพลู–จอมทองและการลดผลกระทบต่อชุมชนหลายประเภท จึงเป็นสัญญาณการเปลี่ยนแปลงระดับแนวทาง ไม่ใช่หลักฐานว่างานเกิดตรงทุกจุดแล้ว', type: 'dated_corridor_change', risk: 'high', support: [direct('tal-src-gov-redline', 'dated corridor and mitigation statement')], grain: 'transport corridor', cap: 'dated policy signal; no point-level current condition', freshness: 'current' }),
  claim({ id: 'tal-claim-station-cap', wording: 'หน้าผู้ให้บริการยืนยันชื่อสถานีตลาดพลูบนสายสีลมได้ แต่ชื่อสถานีไม่บอกว่าพื้นที่ด้านใต้เริ่มตรงไหนหรือเดินต่อและกลับอย่างไร', type: 'station_identity_cap', risk: 'high', support: [direct('tal-src-bts-history', 'station identity')], grain: 'station/network', cap: 'identity only; no last mile' }),
  claim({ id: 'tal-claim-programme-cap', wording: 'กิจกรรมกรุงเทพมหานครในปี 2569 ใช้ชื่อย่านตลาดพลูในงานส่งเสริมผู้ประกอบการตามวันที่บันทึก แต่ไม่ทำให้กิจกรรมเป็นของถาวรหรือกำหนดขอบเขตใต้', type: 'dated_programme_activity', support: [direct('tal-src-bma-economic', 'dated 2026 activity rows')], grain: 'programme-defined wider area', cap: 'dated programme only' }),
  claim({ id: 'tal-claim-synthesis', wording: 'ตราบใดที่คำว่า “ใต้” ยังไม่มีจุดอ้างอิงที่คนใช้พื้นที่เข้าใจตรงกัน และยังไม่มีทางไปกลับที่ตรวจครบ อย่าใช้ชื่อ “ตลาดพลู-ใต้” เป็นจุดหมายหรือเส้นทาง', type: 'field_verification_synthesis', risk: 'high', support: [direct('tal-src-bma-sidewalk', 'point project', 'synthesis'), direct('tal-src-gov-redline', 'corridor change', 'synthesis'), direct('tal-src-bts-history', 'station-only cap', 'synthesis'), direct('tal-src-tat-jp', 'multiple thresholds', 'synthesis')], grain: 'opened evidence set', cap: 'verification agenda only' }),
]
specs.push(fieldSpec({
  locale: { id: ids.tal, rank: 43, slug: 'talad-plu-south', nameTh: 'ตลาดพลู-ใต้', nameEn: 'Talad Plu-South' }, aliases: ['ตลาดพลู-ใต้', 'ตลาดพลูฝั่งใต้', 'Talad Plu-South', 'Talat Phlu South'], semanticFeature: 'unresolved south-side product label across market, SRT, BTS, corridor and project grains', sameNameConfusions: ['Talat Phlu market, SRT station, BTS station and the wider neighbourhood are not interchangeable.', 'A corridor project does not define a south-side visitor area.', 'A station name does not establish a safe last mile.'], sources: talSources, claims: talClaims,
  receipts: [...standardPlatformReceipts('ตลาดพลู-ใต้ Talad Plu-South', { google: 'Exact-label search did not resolve a governed public entity or continuous path.', wongnai: 'Food and venue results used broader Talat Phlu grains and were not promoted.', youtube: 'No exact dated observation defined the south-side cell.' }), platformReceipt({ label: 'ตลาดพลู-ใต้ exact authority name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authority source defined the exact directional name or its endpoints.', roundId: 'R1' }), platformReceipt({ label: 'Talat Phlu south local naming', platform: 'community and news search', channel: 'community_web', accessOutcome: 'no_results', outcome: 'No inspectable result established community use of the directional label.', roundId: 'R2' })],
  truth: 'ตลาดพลู-ใต้ยังเป็นชื่อที่ต้องแก้ความหมายก่อนชวนใครไป', counterTruth: 'ชื่อคุ้นเคยของตลาดและสถานีไม่สามารถเติมคำว่า “ใต้” ให้กลายเป็นพื้นที่เดียวได้', primaryReader: 'คนที่อยากสำรวจตลาดพลูโดยไม่หลง grain และต้องรู้ก่อนว่าชื่อด้านใต้ยังไม่ผ่านการยืนยัน', tasks: ['ถามคนใช้พื้นที่ว่าคำว่า “ใต้” อ้างอิงตลาด รางรถไฟ BTS คลอง หรือถนนใด', 'ตรวจว่าพื้นที่ต่อเนื่องหรือถูกแบ่งด้วยราง คลอง ถนนยกระดับ และทางรถเร็ว', 'ตรวจทางข้าม ทางเท้า ทางลาด ร่มเงา น้ำขัง ห้องน้ำ แสง และขากลับทั้งสองทิศ', 'ยืนยันจุดสาธารณะด้วยผู้ดูแล ที่อยู่ พิกัด และการเปิดจริงก่อนเลือก'], failedGateCodes: ['PRODUCT_LABEL_GRAIN_UNRESOLVED', 'ZERO_ITINERARY_READY_ANCHORS', 'END_TO_END_ACCESS_UNVERIFIED', 'CURRENT_OPERATION_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'], unresolvedGaps: ['directional label provenance', 'continuous place relation', 'usable crossings and last mile', 'current contained public anchors', 'comfort and return'], boundaryIssues: ['Reference geometry is a search frame only; it does not establish the public meaning of South.'], knownNowTh: talClaims.map((row) => row.publicWording), questionsTh: ['“ใต้” หมายถึงใต้ตลาด รางรถไฟ สถานี BTS คลอง หรือถนนใด', 'จุดข้ามที่ถูกกฎหมายและใช้ได้ทั้งไปกับกลับอยู่ตรงไหน', 'จุดสาธารณะใดมีผู้ดูแล พิกัด และการเปิดที่ยืนยันได้ในกรอบเรื่อง', 'ทางเท้า ร่มเงา น้ำขัง ห้องน้ำ แสง และทางยุติเป็นอย่างไรในเวลาต่างกัน'], safeUseTh: ['ใช้เป็นบัญชีสิ่งที่รู้และคำถามลงพื้นที่เท่านั้น', 'อย่านำข้อมูลตลาดหรือสถานีที่กว้างกว่ามาแทนคำว่าใต้', 'ตรวจสถานะงานเมืองและการเดินจริงในวันสำรวจ', 'คงศูนย์จุดแวะและศูนย์ภาพจนกว่าชื่อกับทางจะชัด'], nextActionTh: 'เริ่มจากยืนยันความหมายชื่อกับผู้ใช้พื้นที่หลายบทบาท แล้วเดินตรวจจุดข้ามและทางกลับก่อนเก็บจุดแวะ', strengthsTh: ['แยกตลาด SRT BTS โครงการจุด และแนวขนส่งออกจากกัน', 'เก็บเหตุการณ์ปี 2569 ไว้ตามวัน', 'ไม่ฝืนสร้างเส้นทางหรือเลือกภาพแทน'], sourceGaps: [sourceGap('label_grain', 'ยังไม่มีผู้มีอำนาจหรือการใช้สาธารณะที่นิยามคำว่าใต้', 'อาจเล่าคนละพื้นที่', 'คำยืนยันต้นทางและการตรวจชื่อภาคสนาม'), sourceGap('continuous_access', 'ยังไม่มีทางไปกลับต่อเนื่อง', 'อาจชวนข้ามทางหรือเดินช่วงที่ใช้ไม่ได้', 'สำรวจร่วมกับผู้ใช้ที่มีข้อจำกัด'), sourceGap('current_anchors', 'ยังไม่มีจุดสาธารณะที่ยืนยันครบ', 'อาจนำสถานที่นอก grain เข้ามา', 'ผู้ดูแล ที่อยู่ พิกัด และสถานะปัจจุบัน')],
  english: { claims: {
    'tal-claim-multiple-grains': 'The opened authority sources use “Talat Phlu” for a market, railway station, BTS station, pavement project and transport corridor at different grains. They cannot yet be merged into one place called “Talad Plu-South.”',
    'tal-claim-sidewalk-project': 'BMA has a pavement-project record under the Bangkok Yai canal bridge with “Talat Phlu” in the title, but one intervention does not establish every path or the meaning of “South.”',
    'tal-claim-corridor-change': 'A 9 July 2026 government statement names the Wongwian Yai–Talat Phlu–Chom Thong corridor and mitigation for several community uses. It is a corridor-level change signal, not proof of work at every point.',
    'tal-claim-station-cap': 'The operator page establishes Talat Phlu station on the Silom Line, but a station name does not say where the south-side area begins or how to continue and return.',
    'tal-claim-programme-cap': 'BMA activity records used the wider Talat Phlu name for dated 2026 enterprise-support work. They do not make an activity permanent or define the south-side area.',
    'tal-claim-synthesis': 'The current evidence can support a verification agenda for naming, crossings, pavements and city works, but not stops, a route, duration or an image representing Talad Plu-South.',
  }, pack: { label: '“Talad Plu-South” is not yet a resolved public place.', reason: 'Market, rail, station, project and corridor records use different grains.', knownTitle: 'What the opened records safely establish', questionTitle: 'What must be resolved on site', safeTitle: 'Safe use now', questions: ['What physical or locally used threshold does “South” refer to?', 'Which legal crossings work in both directions?', 'Which public places have a current steward, address, coordinate and opening status?', 'How do pavement, shade, ponding, toilets, lighting and an early exit work at different times?'], safeUse: ['Use this only as a verification agenda.', 'Do not substitute broader Talat Phlu market or station facts for the south-side label.', 'Recheck city works and the path on the survey day.', 'Keep zero stops and zero media until the name and path are resolved.'], nextAction: 'Confirm the name with several kinds of regular user, then walk crossings and the return before collecting possible stops.' } },
}))

// Song Wat ------------------------------------------------------------------
const swtPoint = { lat: 13.738404, lon: 100.508932 }
const swtSources = [
  source({ id: 'swt-src-study', url: 'https://so08.tci-thaijo.org/index.php/artssu/article/view/5015', title: 'The Impacts of Historic District Revitalization in the Transition Toward Creative Districts: A Case Study of Song Wat, Bangkok', publisher: 'Journal of Arts and Thai Studies', channel: 'academic_archive', grade: 'A', authority: 'peer-reviewed 2025 study with methods, findings and bounded conclusions', locator: 'volume 47(3), E5015, pages 1–18; abstract and full PDF', geographic: 'study-defined Song Wat historic district', temporal: 'published 30 December 2025; not a live operating directory', group: 'silpakorn_journal_song_wat_study', caps: ['historic_commercial_form', 'adaptive_reuse', 'shared_space_impacts'], supports: ['warehouse and mixed-use form', 'creative-district transition', 'shared-space and resident-quality concerns'], limitations: ['study conclusions are not universal resident consensus or live conditions'], publishedDate: '2025-12-30', language: 'en' }),
  source({ id: 'swt-src-moc', url: 'https://www.moc.go.th/th/gallery/article/detail/id/5/iid/1101', title: 'กระทรวงพาณิชย์ลงพื้นที่ถนนทรงวาด', publisher: 'กระทรวงพาณิชย์', channel: 'official_web', grade: 'A', authority: 'dated ministerial visit and attributed programme statements', locator: '10–11 August 2025 visit, named Made in Song Wat representative, old/new business and infrastructure discussion', geographic: 'Song Wat Road programme/visit grain', temporal: 'dated August 2025 promotional statement', group: 'ministry_of_commerce_song_wat_visit', caps: ['dated_visit', 'attributed_programme_position'], supports: ['official meeting involved old and new operators', 'planned infrastructure discussion'], limitations: ['promotional superlatives and universal welcome are not independent facts'], publishedDate: '2025-08-11' }),
  source({ id: 'swt-src-event', url: 'https://thailand.go.th/event-detail/awakening-song-wat-2025?hl=th', title: 'Awakening Song Wat 2025', publisher: 'THAILAND.GO.TH', channel: 'official_web', grade: 'A', authority: 'government event listing with exact dates and times', locator: '8–17 August 2025, 17:00–23:00, event description and location', geographic: 'event sites along Song Wat Road', temporal: 'ended dated event', group: 'thailand_government_event_listing', caps: ['dated_event_only'], supports: ['event dates and theme'], limitations: ['not an evergreen night attraction or current programme'], publishedDate: '2025-07-14' }),
  source({ id: 'swt-src-tat', url: 'https://thai.tourismthailand.org/Articles/a-day-trip-in-song-wat', title: 'A day trip in Song Wat', publisher: 'การท่องเที่ยวแห่งประเทศไทย', channel: 'official_web', grade: 'B', authority: 'official tourism route and named-place discovery', locator: 'named Ratchawong Pier, Tuk Khaek, Lao Pun Tao Kong shrine and Luang Kocha Itsahak mosque', geographic: 'tourism route broader than the strict story frame', temporal: 'route page; current operators, hours and access require reopening', group: 'tat_song_wat_route', caps: ['named_place_discovery'], supports: ['tourism framing and candidate names'], limitations: ['not proof every stop is contained, open or connected'] }),
  source({ id: 'swt-src-cna', url: 'https://cnaluxury.channelnewsasia.com/experiences/song-wat-bangkok-guide-what-do-eat-shop-294496', title: 'What to do in Song Wat, one of Bangkok’s coolest neighbourhoods near Chinatown', publisher: 'CNA Luxury', channel: 'reputable_editorial', grade: 'B', authority: 'fresh independent reporting and current operator leads', locator: 'published 8 July 2026; opening street observation and named businesses', geographic: 'editorially selected Song Wat Road and nearby stops', temporal: 'reported July 2026; not a permanent directory', group: 'cna_song_wat_2026', caps: ['fresh_street_observation', 'operator_discovery'], supports: ['narrow walking space, motorcycles, working shopfronts and new businesses as reporter observation'], limitations: ['editorial selection cannot prove every venue, whole-area rhythm or community consensus'], publishedDate: '2026-07-08', language: 'en' }),
  source({ id: 'swt-src-koktail', url: 'https://www.koktailmagazine.com/2026/03/10/koktail-kulture-vulture-where-locals-love-to-go-in-song-wat/', title: 'Koktail Kulture Vulture: Where Locals Love to Go in Song Wat', publisher: 'Koktail', channel: 'reputable_editorial', grade: 'B', authority: 'fresh interviews with identified shopkeepers, staff and vendors', locator: '10 March 2026 article and embedded interview framing', geographic: 'selected Song Wat participants and venues', temporal: 'dated March 2026 participant voices', group: 'koktail_song_wat_interviews', caps: ['attributed_participant_voice', 'current_operator_leads'], supports: ['selected participant perspectives on old and new places'], limitations: ['not representative community consensus or proof of current hours'], publishedDate: '2026-03-10', language: 'en' }),
  source({ id: 'swt-src-reddit', url: 'https://www.reddit.com/r/ThailandTourism/comments/1p51zsf/song_wat/', title: 'Song Wat', publisher: 'Reddit / r/ThailandTourism', channel: 'public_social_ugc', grade: 'D', authority: 'dated individual perceptions and counter-signals only', locator: '2025–2026 thread comments on commercialisation, day differences and river conditions', geographic: 'self-described Song Wat experience', temporal: 'individual posts visible in 2026', group: 'reddit_song_wat_thread', caps: ['question_generation', 'individual_perception'], supports: ['conflicting current perceptions exist'], limitations: ['cannot prove flooding, closures, crowding, safety or resident consensus'], language: 'en' }),
  source({ id: 'swt-src-marine', url: 'https://md.go.th/wp-content/uploads/2025/03/%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%B3%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%AB%E0%B8%99%E0%B8%B2%E0%B9%81%E0%B8%99%E0%B9%88%E0%B8%99%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%82%E0%B8%94%E0%B8%A2%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%A3%E0%B8%B7%E0%B8%AD%E0%B9%82%E0%B8%94%E0%B8%A2%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B8%9E%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%84%E0%B8%9F%E0%B8%9F%E0%B9%89%E0%B8%B2-67.pdf?97=', title: 'รายงานการสำรวจความหนาแน่นผู้โดยสารเรือโดยสารพลังงานไฟฟ้า ปี 2567', publisher: 'กรมเจ้าท่า', channel: 'official_web', grade: 'A', authority: 'dated official passenger-survey record', locator: '2024 tables include Ratchawong Pier', geographic: 'surveyed piers including Ratchawong', temporal: '2024 statistical record only', group: 'marine_department_passenger_survey', caps: ['dated_pier_presence'], supports: ['Ratchawong Pier appears in official 2024 data'], limitations: ['not a 2026 timetable, fare, accessibility or last-mile source'] }),
]
const swtClaims = [
  claim({ id: 'swt-claim-trade-form', wording: 'งานวิจัยปี 2568 อธิบายทรงวาดผ่านอาคารพาณิชย์ผสมที่อยู่อาศัย โกดัง และความสัมพันธ์กับแม่น้ำในประวัติการค้า โดยข้อสรุปนั้นอยู่ในกรอบการศึกษาของผู้วิจัย', type: 'academic_historic_form', support: [direct('swt-src-study', 'abstract and study findings')], grain: 'study-defined historic district', cap: 'attribute to the 2025 study; not an official boundary' }),
  claim({ id: 'swt-claim-shared-space', wording: 'งานวิจัยเดียวกันพบว่าการเปลี่ยนสู่ย่านสร้างสรรค์อาจกระทบคุณภาพชีวิตและการใช้พื้นที่ร่วมของผู้มาเยือนกับคนในพื้นที่ จึงเสนอให้บริหารพื้นที่ระยะยาว ไม่ใช่สรุปว่าการฟื้นย่านดีต่อทุกคน', type: 'academic_shared_space_impact', risk: 'high', support: [direct('swt-src-study', 'conclusion on resident quality of life and shared-space use')], grain: 'study findings and recommendations', cap: 'study-bounded; no universal resident consensus' }),
  claim({ id: 'swt-claim-old-new', wording: 'ข่าวกระทรวงพาณิชย์เดือนสิงหาคม 2568 บันทึกการหารือกับผู้ประกอบการเดิม ผู้ประกอบการใหม่ และตัวแทน Made in Song Wat; คำว่าอยู่ร่วมกันอย่างลงตัวเป็นถ้อยคำส่งเสริมของกระทรวง ไม่ใช่ข้อสรุปว่าทุกฝ่ายเห็นตรงกัน', type: 'dated_attributed_programme', risk: 'medium', support: [direct('swt-src-moc', 'dated visit, participants and attributed statements')], grain: 'ministerial visit and programme participants', cap: 'attendance and attributed framing only' }),
  claim({ id: 'swt-claim-event-date', wording: 'Awakening Song Wat 2025 จัดระหว่าง 8–17 สิงหาคม 2568 เวลา 17.00–23.00 น. และสิ้นสุดแล้ว ช่วงเวลานี้ไม่ใช่เวลาเที่ยวกลางคืนในปัจจุบัน', type: 'dated_event', support: [direct('swt-src-event', 'event dates and times')], grain: 'one ended event', cap: 'dated event only; no evergreen night claim' }),
  claim({ id: 'swt-claim-current-view', wording: 'รายงาน CNA วันที่ 8 กรกฎาคม 2569 ยังสังเกตตึกแถว ร้านทำงาน กิจการใหม่ มอเตอร์ไซค์ และทางเดินแคบในคราวเดียวกัน แต่เป็นสายตาผู้เขียนหนึ่งชุด ไม่ใช่สภาพทุกช่วงหรือทุกวัน', type: 'fresh_reporter_observation', support: [direct('swt-src-cna', 'opening observation and selected businesses')], grain: 'one fresh editorial visit', cap: 'reporter observation only; no universal rhythm', freshness: 'current' }),
  claim({ id: 'swt-claim-ugc-conflict', wording: 'สื่ออิสระสองชิ้นในปี 2569 เลือกผู้ให้ข้อมูลและสถานที่ต่างชุด ความต่างนี้แสดงว่าไม่มีมุมมองเดียวของทั้งถนน และไม่ได้บอกว่าร้านใดจะเปิดในวันเดินทาง', type: 'fresh_editorial_perspective_cap', support: [direct('swt-src-cna', 'one reporter-selected set', 'context_only'), direct('swt-src-koktail', 'one participant-selected set', 'context_only')], grain: 'two dated editorial selections', cap: 'perspective and question generation only; no consensus or hours' }),
  claim({ id: 'swt-claim-synthesis', wording: 'ทรงวาดเป็นถนนการค้าที่คนทำงาน ผู้สักการะ ผู้อยู่อาศัย ผู้ส่งของ และผู้มาเยือนใช้ทางแคบร่วมกัน—ไม่ใช่ฉากคาเฟ่ และหน้านี้ยังไม่มีวงเดินครบตั้งแต่ต้นทางถึงขากลับ', type: 'evidence_bound_story_synthesis', risk: 'high', support: [direct('swt-src-study', 'trade form and shared-space findings', 'synthesis'), direct('swt-src-moc', 'old/new operator meeting', 'synthesis'), direct('swt-src-cna', 'fresh street observation', 'synthesis'), direct('swt-src-tat', 'faith and trade place discovery', 'context_only')], grain: 'focused working-road story frame', cap: 'editorial synthesis; no route, hours or universal rhythm' }),
]
const swtCandidates = evidenceCandidates({ prefix: 'swt', point: swtPoint, sources: swtSources, labels: [
  { name: 'warehouse and mixed-use form', basket: 'built_form', sourceIds: ['swt-src-study'] }, { name: 'historic trade relation', basket: 'trade_history', sourceIds: ['swt-src-study'] }, { name: 'shared-space impact finding', basket: 'shared_space', sourceIds: ['swt-src-study'] }, { name: 'resident-quality caution', basket: 'dignity', sourceIds: ['swt-src-study'] }, { name: 'old/new operator meeting', basket: 'local_agency', sourceIds: ['swt-src-moc'] }, { name: 'infrastructure discussion', basket: 'city_change', sourceIds: ['swt-src-moc'] }, { name: 'ended light festival', basket: 'dated_event', sourceIds: ['swt-src-event'] }, { name: 'faith-place discovery', basket: 'faith_context', sourceIds: ['swt-src-tat'] }, { name: '2026 working street observation', basket: 'current_observation', sourceIds: ['swt-src-cna'] }, { name: 'named participant voices', basket: 'local_voice', sourceIds: ['swt-src-koktail'] }, { name: 'conflicting UGC questions', basket: 'counter_signal', sourceIds: ['swt-src-reddit'] }, { name: 'dated pier context', basket: 'arrival_context', sourceIds: ['swt-src-marine'] },
] })
const swtPrewriting = prewriting({ prefix: 'swt', truth: 'ทรงวาดน่าสนใจตรงที่ถนนการค้าเก่ากับกิจการใหม่ต้องแบ่งทางแคบให้ชีวิตหลายแบบ ไม่ใช่ตรงจำนวนคาเฟ่', counterTruth: 'การฟื้นย่านมีทั้งคุณค่าและแรงกดต่อพื้นที่ร่วม ความนิยมจึงไม่ใช่หลักฐานว่าทุกคนได้ประโยชน์', localAgency: 'ผู้ค้าเดิมและใหม่ คนส่งของ ผู้อยู่อาศัย ผู้ดูแลศาสนสถาน และคนเดินกำหนดว่าพื้นที่ใช้ได้อย่างไรในแต่ละขณะ', primaryReader: 'นักอ่านเมืองที่สนใจการค้า การเปลี่ยนย่าน และรายละเอียดชีวิตจริง มากกว่าการเก็บร้านดัง', claims: swtClaims, spines: [
  spine('selected', 'อ่านทรงวาดจากทางแคบที่โกดัง ร้านเดิม กิจการใหม่ งานส่งของ ศรัทธา และผู้มาเยือนต้องแบ่งกันใช้', ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-current-view', 'swt-claim-synthesis'], 'เลือกเพราะรักษางานและสิทธิ์ของคนไว้เป็นแกน พร้อมให้รายละเอียดที่ผู้อ่านสังเกตได้'),
  spine('publishable_alternate', 'โกดังกับตึกแถวช่วยอ่านประวัติการค้าได้ แต่ต้องวางคู่กับข้อค้นพบเรื่องพื้นที่ร่วมในปัจจุบัน', ['swt-claim-trade-form', 'swt-claim-shared-space'], 'เก็บเพราะไม่ทำให้อดีตกลบผลกระทบปัจจุบัน'),
  spine('publishable_alternate', 'การประชุมของผู้ประกอบการเดิมและใหม่เป็นหลักฐานว่ามีผู้ลงมือหลายฝ่าย ไม่ใช่คำยืนยันว่าทุกฝ่ายเห็นตรงกัน', ['swt-claim-old-new', 'swt-claim-ugc-conflict'], 'เก็บการกระทำและความต่าง โดยไม่ผลิตฉันทามติ'),
  spine('rejected_cafe_crawl', 'ทรงวาดคือเส้นคาเฟ่ใหม่ที่เดินได้ง่ายในครึ่งวัน', ['swt-claim-current-view'], 'ปฏิเสธเพราะไม่มีทางต่อเนื่อง เวลา และการเปิดครบ'),
  spine('rejected_nightlife', 'เทศกาลไฟทำให้ทรงวาดเป็นย่านกลางคืนทุกวัน', ['swt-claim-event-date'], 'ปฏิเสธเพราะเหตุการณ์สิ้นสุดแล้ว'),
], hooks: [
  hook('selected_publishable', 'ทรงวาดไม่ได้ขอให้คุณเลือกระหว่าง “เก่า” กับ “ใหม่” แต่ขอให้ดูว่าใครกำลังแบ่งทางแคบเส้นเดียวกัน', 'shared_narrow_road', ['swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'], 'มีทั้งเสน่ห์ ความขัด และกติกาการมองในประโยคเดียว'),
  hook('publishable_alternate', 'โกดังริมถนนไม่ใช่เพียงฉากเก่า แต่เป็นร่องรอยของถนนที่เคยทำงานกับแม่น้ำ', 'warehouse_trade_form', ['swt-claim-trade-form'], 'รายละเอียดรูปเมืองมีแหล่งวิชาการตรง'),
  hook('publishable_alternate', 'ถนนที่ฮิตขึ้นอาจทำให้พื้นที่ร่วมยากขึ้น—นี่เป็นข้อค้นพบ ไม่ใช่คำต่อต้านการเปลี่ยนแปลง', 'revitalisation_tension', ['swt-claim-shared-space'], 'ทำให้ข้อขัดแย้งมีที่มาและขอบเขต'),
  hook('publishable_alternate', 'ข่าวส่งเสริมปี 2568 มีทั้งผู้ประกอบการรุ่นเดิม รุ่นใหม่ และคำโฆษณา; งานบรรณาธิการคืออย่าเขียนทั้งสามอย่างเป็นข้อเท็จจริงชนิดเดียวกัน', 'attribution_literacy', ['swt-claim-old-new'], 'ช่วยผู้อ่านเข้าใจชนิดหลักฐาน'),
  hook('publishable_alternate', 'ไฟ Awakening ดับตามวันที่ 17 สิงหาคม 2568 เรื่องที่เหลือจึงต้องยืนได้โดยไม่พึ่งเทศกาล', 'event_expiry', ['swt-claim-event-date'], 'ใช้วันที่เป็นรายละเอียดจำง่ายและกันข้อมูลเก่า'),
  hook('publishable_alternate', 'รายงานสดปี 2569 เห็นร้านใหม่กับรถส่งของพร้อมกัน—ภาพสองชั้นที่คำว่า “คูล” เล่าไม่หมด', 'fresh_double_view', ['swt-claim-current-view', 'swt-claim-synthesis'], 'ย้ายจากคำชมสู่สิ่งที่เห็นและเคารพ'),
  hook('publishable_alternate', 'เมื่อสื่อสองชิ้นเลือกคนและสถานที่ต่างกัน คำตอบที่ซื่อสัตย์คือถามต่อ ไม่ใช่ยกชุดใดเป็นเสียงของทั้งถนน', 'editorial_selection', ['swt-claim-ugc-conflict'], 'เปลี่ยนความต่างของการคัดเลือกเป็นคำถามโดยไม่ผลิตฉันทามติ'),
  hook('publishable_alternate', 'ท่าเรือในรายงานปี 2567 บอกว่าท่ามีอยู่ในสถิติ แต่ไม่บอกว่าเรือวันนี้พาคุณกลับได้', 'pier_date_cap', ['swt-claim-synthesis'], 'เตือนแยกการมีอยู่จากการใช้งาน'),
  hook('rejected_coolest', 'ทรงวาดคือย่านที่คูลที่สุดและทุกคนควรไปตอนนี้', 'ranking_superlative', ['swt-claim-current-view'], 'ปฏิเสธอันดับและความเหมาะแบบสากล'),
  hook('rejected_quiet', 'วันธรรมดาที่ทรงวาดเงียบเสมอและร้านเปิดครบ', 'universal_daypart', ['swt-claim-ugc-conflict'], 'ปฏิเสธเพราะสื่อที่เลือกคนต่างชุดไม่รองรับจังหวะสากลและไม่มีผู้ดำเนินการครบ'),
  hook('rejected_flood', 'ทรงวาดน้ำท่วมจากแม่น้ำเป็นประจำ', 'hazard_generalisation', ['swt-claim-ugc-conflict'], 'ปฏิเสธเพราะแหล่งที่รองรับข้อนี้ไม่ได้ตรวจความถี่หรือขอบเขตน้ำ'),
  hook('rejected_welcome', 'คนทำงานและศาสนสถานทุกแห่งพร้อมต้อนรับการถ่ายภาพ', 'consent_generalisation', ['swt-claim-old-new'], 'ปฏิเสธเพราะคำส่งเสริมไม่แทนความยินยอมรายพื้นที่'),
] })
const swtChapters = [
  { chapterId: 'swt-scene-form', kicker: 'ถนนที่ทำงานกับแม่น้ำ', title: 'อ่านโกดัง ก่อนอ่านป้ายร้านใหม่', body: `${swtClaims[0].publicWording} ${swtClaims[4].publicWording}`, claimIds: ['swt-claim-trade-form', 'swt-claim-current-view'], sourceIds: ['swt-src-study', 'swt-src-cna'] },
  { chapterId: 'swt-scene-sharing', kicker: 'พื้นที่ร่วมไม่ใช่พื้นที่ว่าง', title: 'ทางแคบมีงานและสิทธิ์หลายชุด', body: `${swtClaims[1].publicWording} ${swtClaims[6].publicWording}`, claimIds: ['swt-claim-shared-space', 'swt-claim-synthesis'], sourceIds: ['swt-src-study', 'swt-src-moc', 'swt-src-cna', 'swt-src-tat'], respectNote: 'หลบทางส่งของ ไม่ขวางประตู และถามก่อนถ่ายบุคคล งาน หรือพิธี' },
  { chapterId: 'swt-scene-change', kicker: 'ความนิยมมีวันที่และผู้พูด', title: 'แยกโครงการ เทศกาล และเสียงคนออกจากกัน', body: `${swtClaims[2].publicWording} ${swtClaims[3].publicWording} ${swtClaims[5].publicWording}`, claimIds: ['swt-claim-old-new', 'swt-claim-event-date', 'swt-claim-ugc-conflict'], sourceIds: ['swt-src-moc', 'swt-src-event', 'swt-src-cna', 'swt-src-koktail'] },
]
const swtModules = makeSourceModules({ prefix: 'swt', surface: c9ReaderSurfaces.swt, scopeNote: 'ฉบับนี้อ่านทรงวาดผ่านรูปเมืองการค้า พื้นที่ร่วม ผู้ประกอบการหลายรุ่น เหตุการณ์ที่มีวันสิ้นสุด และเสียงล่าสุดที่ไม่ตรงกัน โดยยังไม่สร้างวงคาเฟ่หรือเส้นทางจากท่า/MRT', truthStatement: 'ทรงวาดมีน้ำหนักเมื่อเราเห็นว่าถนนการค้าเก่ากับกิจการใหม่ต้องแบ่งทางแคบให้คนหลายกลุ่ม', quickAnswer: 'เหมาะกับคนสนใจการค้าและการเปลี่ยนเมืองที่พร้อมเดินอย่างไม่ขวางงาน; ยังไม่เหมาะกับคนที่ต้องการทางเงียบ เย็น ไร้ขั้น หรือร้านเปิดครบ', goodFor: 'นักอ่านเมือง นักออกแบบ และคนสนใจการค้าเก่ากับการปรับใช้อาคารที่พร้อมดูความขัดของพื้นที่ร่วม', lessIdealFor: 'ผู้ที่ต้องการวงคาเฟ่ตามเวลา ทางเดินกว้าง ความเงียบ หรือเส้นทางต่อเนื่องที่มีรายละเอียดครบ', mainFriction: 'ยังไม่มีรายละเอียดชุดเดียวที่ครอบคลุมผู้ดำเนินการปัจจุบัน จุด contained ทางจาก MRT/ท่า ทางข้าม พื้นที่ส่งของ ความร้อน ห้องน้ำ น้ำริมแม่น้ำ และขากลับ', headline: 'ทรงวาด: ถนนเส้นเดียว ชีวิตหลายจังหวะ', pullLine: 'เสน่ห์ไม่ได้อยู่ที่การตัดสินว่าเก่าหรือใหม่ แต่อยู่ที่การเห็นว่าใครกำลังแบ่งทางและใครควรได้ผ่านก่อน', paragraphs: [{ text: 'ทรงวาดเริ่มจากโกดังและอาคารพาณิชย์ผสมที่อยู่อาศัยซึ่งผูกกับการค้าริมแม่น้ำ; ในรายงานเดือนกรกฎาคม 2569 หน้าร้านที่ยังทำงาน กิจการใหม่ มอเตอร์ไซค์ และทางเดินแคบยังอยู่ในภาพเดียวกัน', claimIds: swtChapters[0].claimIds, sourceIds: swtChapters[0].sourceIds }, { text: 'ทางแคบของทรงวาดไม่ใช่พื้นที่ว่าง แต่เป็นพื้นที่ร่วมของคนทำงาน ผู้สักการะ ผู้อยู่อาศัย คนส่งของ และผู้มาเยือน เรื่องนี้จึงเริ่มที่การหลบทางและถามก่อนถ่าย ไม่ใช่การเก็บร้านให้ครบ', claimIds: swtChapters[1].claimIds, sourceIds: swtChapters[1].sourceIds }, { text: 'ข่าวส่งเสริม เทศกาลที่จบแล้ว และมุมมองจากสื่อแต่ละชุดต้องอ่านแยกตามผู้พูดกับวันที่ ก่อนใช้ตั้งคำถามกับคนที่กำลังใช้ถนนจริง', claimIds: swtChapters[2].claimIds, sourceIds: swtChapters[2].sourceIds }], chapters: swtChapters, honestNote: 'งานวิจัยมีขอบเขตการศึกษา ข่าวกระทรวงเป็นถ้อยคำตามผู้พูด เทศกาลสิ้นสุดแล้ว และเสียงออนไลน์ใช้ตั้งคำถามเท่านั้น', aftertaste: 'ถ้ากลับออกมาแล้วจำได้ว่าโกดัง ร้านใหม่ รถส่งของ และศาสนสถานไม่เคยเป็นฉากชุดเดียวกัน คุณอ่านทรงวาดได้ลึกกว่ารายการร้าน', claims: swtClaims, comfort: ['เลือกเวลาที่รับความร้อนและทางแคบได้ พร้อมยุติเมื่อการส่งของหนาแน่น', 'ตรวจห้องน้ำ จุดพัก และทางกลับจากผู้ให้บริการใกล้วันมา'], etiquette: ['ให้รถเข็นและคนส่งของผ่าน', 'ขออนุญาตก่อนถ่ายคน งาน พิธี หรือพื้นที่ชั้นใน', 'ไม่เรียกความเปลี่ยนแปลงว่าดีต่อทุกคน'], faqs: [{ q: 'ควรไปวันธรรมดาหรือวันหยุด?', a: 'คำบอกล่าสุดให้ภาพไม่ตรงกันและยังไม่มีข้อมูลผู้ดำเนินการครบ จึงควรเช็กร้านหรือกิจกรรมรายแห่งและเตรียมแผนสั้น' }, { q: 'มีเทศกาลไฟตอนกลางคืนไหม?', a: 'งานที่พบจัดระหว่าง 8–17 สิงหาคม 2568 และสิ้นสุดแล้ว' }, { q: 'เดินจาก MRT หรือท่าเรือได้ไหม?', a: 'หน้าผู้ให้บริการตั้งชื่อสถานีและท่าได้ แต่ยังไม่มีรายละเอียดทางต่อเนื่องกับขากลับสำหรับฉบับนี้' }, { q: 'ถ่ายโกดัง ร้าน และศาสนสถานได้ไหม?', a: 'พื้นที่มีผู้ดูแลต่างกัน ต้องอ่านกติกาและขออนุญาตก่อนถ่ายบุคคล งาน พิธี หรือภายใน' }], routeTitle: 'ไม่มีวงเดินจนกว่าจุดปัจจุบัน ทางแคบ จุดข้าม และขากลับจะตรวจพร้อมกัน', routeMapNote: 'จุดอ้างอิงอธิบายความสัมพันธ์ของเรื่อง ไม่ใช่ประตูหรือทางเดินที่อนุญาตให้ใช้', routeArrival: 'จุดขนส่งใกล้เคียงเป็นบริบทการค้นหาเท่านั้น ไม่ใช่คำแนะนำช่วงสุดท้าย', routeTiming: 'ไม่กำหนดระยะเวลาเพราะเวลาร้าน จังหวะส่งของ ความร้อน และทางกลับยังไม่ผ่านการตรวจเดียวกัน' })
swtModules.story.paragraphs[1].text += ' ระหว่างทาง ให้สังเกตประตูที่ยังใช้งาน รถเข็นที่กำลังผ่าน และจังหวะที่ผู้คนต้องหลบกัน เพราะสิ่งเหล่านี้บอกได้ทันทีว่าควรอยู่ต่อหรือจบการเดิน'
swtModules.faqDrafts = bindFaqRows(swtModules.faqDrafts, [
  ['swt-claim-current-view', 'swt-claim-ugc-conflict'],
  ['swt-claim-event-date'],
  ['swt-claim-synthesis'],
  ['swt-claim-shared-space', 'swt-claim-synthesis'],
], swtClaims)
overrideModuleBindings(swtModules, swtClaims, {
  root: {
    scopeNote: ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-event-date', 'swt-claim-current-view', 'swt-claim-ugc-conflict', 'swt-claim-synthesis'],
  },
  identity: {
    truthStatement: ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
    quickAnswer: ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
  },
  decision: {
    goodFor: ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
    lessIdealFor: ['swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
    mainFriction: ['swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
  },
  story: {
    headline: ['swt-claim-trade-form', 'swt-claim-shared-space', 'swt-claim-old-new'],
    pullLine: ['swt-claim-shared-space', 'swt-claim-old-new', 'swt-claim-synthesis'],
    aftertaste: ['swt-claim-trade-form', 'swt-claim-current-view', 'swt-claim-synthesis'],
  },
  routeDraft: {
    title: ['swt-claim-shared-space', 'swt-claim-synthesis'],
    mapNote: ['swt-claim-synthesis'],
    arrival: ['swt-claim-synthesis'],
    timing: ['swt-claim-current-view', 'swt-claim-synthesis'],
    friction: ['swt-claim-shared-space', 'swt-claim-current-view', 'swt-claim-synthesis'],
  },
})
specs.push(makeResearchSpec({ locale: { id: ids.swt, rank: 45, slug: 'song-wat', nameTh: 'ทรงวาด', nameEn: 'Song Wat' }, aliases: ['ทรงวาด', 'ถนนทรงวาด', 'Song Wat', 'Song Wat Road'], semanticFeature: 'working trade road where historic form, adaptive reuse, deliveries, faith and visitor interest share constrained space', sameNameConfusions: ['Song Wat Road is not interchangeable with wider Chinatown or Talat Noi routes.', 'A programme or festival cannot define daily conditions.', 'Ratchawong Pier and Wat Mangkon station do not establish the final mile.'], entityStatus: 'resolved_named_road_story_current_operators_containment_and_end_to_end_path_unverified', entityEvidence: ['swt-src-study', 'swt-src-moc', 'swt-src-tat'], sources: swtSources, candidates: swtCandidates, claims: swtClaims, conflicts: [{ conflictId: 'swt-conflict-promotion-impact', topic: 'promotional revitalisation framing versus study-bounded shared-space impacts', positions: [{ sourceIds: ['swt-src-moc'], statement: 'The ministry visit promotes an old-and-new landmark programme.' }, { sourceIds: ['swt-src-study'], statement: 'The 2025 study records both benefits and possible quality-of-life/shared-space impacts.' }], resolution: 'Attribute promotional language and place the independent study tension beside it.', status: 'resolved_with_attribution' }, { conflictId: 'swt-conflict-current-rhythm', topic: 'different current editorial selections and unresolved daily conditions', positions: [{ sourceIds: ['swt-src-cna'], statement: 'One July 2026 report observes a mixed working/visitor street and selected businesses.' }, { sourceIds: ['swt-src-koktail'], statement: 'A March 2026 feature interviews a different selected set of participants and places.' }], resolution: 'Publish no universal daypart, crowd, closure or flood claim; use the different selections to shape further questions.', status: 'omit_pending_field_check' }], prewriting: swtPrewriting, failedGateCodes: ['CURRENT_OPERATOR_SET_UNVERIFIED', 'ANCHOR_CONTAINMENT_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CURRENT_HOURS_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'], documentedDowngrades: ['zero route anchors', 'no duration', 'no itinerary CTA', 'no café ranking', 'no crowd/flood promise', 'no selected hero'], unresolvedGaps: ['current contained operators and public thresholds', 'MRT/pier arrival and return', 'shared-space conditions by time', 'toilets, shade and mobility access', 'permission-aware current media and additional local voice'], boundaryIssues: ['Tourism routes and articles often combine Song Wat with Chinatown or Talat Noi; every future anchor needs an exact point and contained/spillover decision.'], media: [], mediaSelectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_no_candidate_passed_all_gates', note: 'Old Commons street and riverside files were not selected: one lacked retained exact coordinates and currentness; another lies just outside the search frame and is from 2016. A media gap is more honest.' }, mediaNote: 'media_gap: no exact current image passed rights, coordinates, people/privacy, freshness and working-road story fit together.', reviewNotes: ['Keep the study finding attributed and bounded.', 'Keep ministry superlatives as programme speech, not CityWiki truth.', 'Do not convert 2025 festival dates or individual UGC into evergreen conditions.', 'Keep work, worship and residence ahead of photography.'], receipts: [...standardPlatformReceipts('ทรงวาด Song Wat', { googleAccess: 'opened_results', googleResults: [rejected('https://www.google.com/maps/search/?api=1&query=Song%20Wat%20Road%20Bangkok', 'rejected_wrong_or_unstable_geocoding', 'Search result used for discovery only; no hours, popularity or route claim retained.')], google: 'Map search supported discovery but could not govern a road-scale entity or route.', wongnaiAccess: 'opened_results', wongnaiResults: [rejected('https://www.wongnai.com/restaurants/2852722xg-local-boys-coffee-co-song-wat', 'rejected_unverifiable_claim', 'One venue listing cannot represent the street; live hours and status were not independently governed.')], wongnai: 'One exact venue result was reopened and excluded from the place story.', youtube: 'No exact video added a governed fact.' }), platformReceipt({ label: 'Song Wat recent discussion', platform: 'Reddit', channel: 'public_social_ugc', accessOutcome: 'opened_results', results: [{ url: 'https://www.reddit.com/r/ThailandTourism/comments/1p51zsf/song_wat/', disposition: 'selected_source', sourceId: 'swt-src-reddit', candidateIds: ['swt-cand-11'], claimIds: [] }], outcome: 'Retained only as an individual field-question signal; no public claim depends on it.', roundId: 'R3' }), platformReceipt({ label: 'Song Wat current guide', platform: 'CNA', channel: 'reputable_editorial', accessOutcome: 'opened_results', results: [{ url: 'https://cnaluxury.channelnewsasia.com/experiences/song-wat-bangkok-guide-what-do-eat-shop-294496', disposition: 'selected_source', sourceId: 'swt-src-cna', candidateIds: ['swt-cand-9'], claimIds: ['swt-claim-current-view', 'swt-claim-ugc-conflict', 'swt-claim-synthesis'] }], outcome: 'Fresh reporter observation retained with editorial and spatial caps.', roundId: 'R2' }), platformReceipt({ label: 'Song Wat old street image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File:%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%A7%E0%B8%B2%E0%B8%941.jpg', 'rejected_stale_or_undated', '2020 street image lacked a retained exact current location/privacy/story-fit pass.')], outcome: 'No media selected.', roundId: 'R4.5' })], publicData: { primaryAudienceTh: ['นักอ่านเมืองที่สนใจการค้า การปรับใช้อาคาร และความสัมพันธ์ของคนหลายกลุ่ม', 'คนไม่ใช้รถ คนมาเอง และผู้ที่ต้องรู้ว่าทางแคบ เวลา และขากลับยังไม่ยืนยัน'], mappedClaimIds: swtClaims.map((row) => row.claimId), routeCandidateIds: [], modules: swtModules, limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลา เพราะผู้ดำเนินการ จุด contained ช่วงสุดท้าย และขากลับยังไม่ครบ', 'งานวิจัยเป็นข้อค้นพบตามกรอบศึกษา ข่าวกระทรวงเป็นถ้อยคำตามผู้พูด และสื่ออิสระเป็นการคัดเลือกคนละชุด', 'เทศกาลไฟปี 2568 สิ้นสุดแล้ว ไม่ใช้เป็นเหตุผลชวนไปกลางคืน', 'ไม่มีภาพจนกว่าจะผ่านสิทธิ์ พิกัด บุคคล ความสด และความเหมาะกับเรื่องพร้อมกัน'], quality: quality({ strengthsTh: ['มีงานวิจัยปี 2568 ที่รองรับทั้งรูปเมืองและแรงเสียดทาน', 'มีรายงานสดปี 2569 พร้อมเสียงผู้มีส่วนร่วมและ counter-signal', 'เรื่องตอบ fit/misfit และบอกวิธีมองอย่างเคารพ', 'ไม่ทำถนนทำงานเป็นวงคาเฟ่'], gaps: [sourceGap('current_operator_containment', 'ยังไม่ยืนยันผู้ดำเนินการและพิกัดจุดสาธารณะครบ', 'อาจนำร้านปิดหรือจุดนอกเรื่องมาใช้', 'หน้าเจ้าของ พิกัด และการเปิดล่าสุด'), sourceGap('last_mile_return', 'ทางจาก MRT/ท่าและขากลับยังไม่ตรวจ', 'อาจใช้ไม่ได้กับคนไม่ใช้รถหรือคนเดินช้า', 'สำรวจเส้นต่อเนื่องทั้งสองทิศ'), sourceGap('shared_space_dayparts', 'ยังไม่รู้จังหวะส่งของ ความร้อน และทางแน่นตามเวลา', 'อาจเพิ่มภาระแก่คนทำงานหรือทำให้ผู้อ่านไม่สบาย', 'สำรวจหลายช่วงพร้อมผู้ใช้พื้นที่'), sourceGap('current_media', 'ยังไม่มีภาพปัจจุบันที่ผ่านสิทธิ์และศักดิ์ศรี', 'ภาพเก่าอาจทำให้เข้าใจสภาพผิด', 'ภาพใหม่ที่ยินยอมและมีพิกัด')], nextActionsTh: ['ยืนยันผู้ดำเนินการและพิกัดทีละจุด', 'เดินช่วงสุดท้ายกับขากลับหลายช่วงเวลา', 'ขอเสียงผู้ค้า/ผู้ดูแล/ผู้อยู่อาศัยแบบยินยอมและเลือกภาพใหม่'] }) } }))

{
  const swtPublic = specs.at(-1).public
  const modules = swtPublic.modules
  swtPublic.readerSourceCardIds = c9ReaderSourceCardIds[ids.swt]
  modules.scopeNote = 'ทรงวาดคือถนนการค้าที่รูปเมืองเก่า กิจการหลายรุ่น พื้นที่ร่วม และเหตุการณ์ที่จบแล้วต้องอ่านแยกตามวันที่กับผู้พูด; ยังไม่มีวงคาเฟ่หรือทางจากท่าเรือ/MRT ที่แนะนำได้'
  modules.decision.mainFriction = 'ยังไม่มีคำแนะนำเดินต่อเนื่องจาก MRT หรือท่าเรือถึงถนนพร้อมขากลับ; ทางแคบ จุดข้าม รถส่งของ ความร้อน ห้องน้ำ และทางกลับยังต้องตรวจใกล้วันเดินทาง'
  modules.story.paragraphs[2].text = 'กระทรวงพาณิชย์พบผู้ประกอบการเดิมกับใหม่ในเดือนสิงหาคม 2568 เทศกาลไฟจัดเฉพาะ 8–17 สิงหาคมปีเดียวกัน และสื่อสองชิ้นในปี 2569 เลือกคนกับสถานที่ต่างชุด การเปลี่ยนแปลงจึงมีทั้งวันที่และผู้พูด ไม่ใช่เสียงเดียวของทั้งถนน'
  modules.story.honestNote = 'เทศกาลไฟจบเมื่อ 17 สิงหาคม 2568; คำว่าอยู่ร่วมกันอย่างลงตัวเป็นภาษาส่งเสริมของผู้พูด และสื่อสองชิ้นในปี 2569 มองคนกับสถานที่ต่างชุดกัน'
  modules.routeDraft.mapNoteCitationPlacement = 'route_option'
  modules.routeDraft.mapNote = 'ขอบเขตอ้างอิงด้านล่างไม่ได้หมายความว่าประตูหรือทางเดินใดเปิดให้สาธารณะใช้'
  modules.routeDraft.arrival = 'อย่าถือว่า MRT วัดมังกรหรือท่าราชวงศ์มีทางเดินต่อเนื่องถึงจุดที่ต้องการ; ตรวจทางขาไปและขากลับแยกกันก่อนออกเดินทาง'
  modules.routeDraft.friction = modules.decision.mainFriction
  modules.faqDrafts[0].a = 'รายงานล่าสุดให้ภาพวันธรรมดากับวันหยุดไม่ตรงกัน ให้ตรวจสถานที่ที่ตั้งใจไปเป็นรายแห่ง และเตรียมแผนสั้น'
  modules.faqDrafts[2].a = 'ยังไม่มีคำแนะนำทางเดินต่อเนื่องจาก MRT หรือท่าเรือถึงจุดหมายพร้อมขากลับ; ตรวจสองขาแยกกันก่อนออกเดินทาง'
  swtPublic.limitationsTh = ['ยังไม่มีเส้นทางหรือระยะเวลาที่แนะนำได้', 'ข้อค้นพบของงานศึกษาอยู่ในพื้นที่ที่ศึกษา ข่าวกระทรวงเป็นคำกล่าวตามผู้พูด และสื่ออิสระเป็นมุมมองที่เลือกมา', 'เทศกาลไฟปี 2568 สิ้นสุดแล้ว จึงไม่ใช่เหตุผลให้ไปตอนกลางคืน', 'ยังไม่มีภาพปัจจุบันที่เป็นตัวแทนของถนนทำงานเส้นนี้อย่างเหมาะสม']
}

// Borom-Sai 2-North ---------------------------------------------------------
const borSources = [
  source({ id: 'bor-src-otp', url: 'https://www.otp.go.th/uploads/tiny_uploads/ProjectOTP/2566/Project02/03-final_report.pdf', title: 'รายงานฉบับสมบูรณ์โครงการศึกษาระบบคมนาคม', publisher: 'สำนักงานนโยบายและแผนการขนส่งและจราจร', channel: 'official_web', grade: 'A', authority: 'official transport-study report defining road and intersection context', locator: 'section describing Borommaratchachonnani/Highway 338 at Phutthamonthon Sai 2', geographic: 'road/intersection corridor', temporal: 'study report; present field conditions excluded', group: 'otp_transport_study', caps: ['corridor_intersection_context'], supports: ['the two named roads intersect'], limitations: ['does not define North or a walkable public place'] }),
  source({ id: 'bor-src-rdpb', url: 'https://km.rdpb.go.th/Project/View/6652', title: 'โครงการทางคู่ขนานลอยฟ้าถนนบรมราชชนนี', publisher: 'สำนักงาน กปร.', channel: 'official_web', grade: 'A', authority: 'official infrastructure project history', locator: 'alignment and access-point description reaching Phutthamonthon Sai 2', geographic: 'elevated-road corridor', temporal: 'historical infrastructure context', group: 'rdpb_project_archive', caps: ['infrastructure_history'], supports: ['elevated corridor relation'], limitations: ['not current pedestrian access or neighbourhood identity'] }),
  source({ id: 'bor-src-bma-monitor', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=60553&r=site%2Fprojectview', title: 'ระเบียนติดตามโครงการเขตทวีวัฒนา', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal project monitoring record', locator: 'June 2026 record naming Borommaratchachonnani and Phutthamonthon Sai 2', geographic: 'project/programme points in Thawi Watthana', temporal: 'dated 2026 project status', group: 'bma_thawi_watthana_monitor', caps: ['dated_project_point'], supports: ['both road names occur in current project context'], limitations: ['does not define North or whole-area conditions'] }),
  source({ id: 'bor-src-gcc-bus', url: 'https://gcc.go.th/2024/12/12/%E0%B8%A3%E0%B8%96%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B8%AA%E0%B8%B2%E0%B8%A21-4/', title: 'รถประจำทางสาย 1-4', publisher: 'ศูนย์ต่อต้านข่าวปลอมและศูนย์ข้อมูลภาครัฐเพื่อประชาชน', channel: 'official_web', grade: 'B', authority: 'dated government transport-information lead', locator: '12 December 2024 route information', geographic: 'published bus alignment', temporal: 'dated 2024; current operator, stops, fare and service require recheck', group: 'government_contact_center_bus', caps: ['dated_network_lead'], supports: ['a dated public-transport lead exists'], limitations: ['not current arrival or last-mile proof'] }),
  source({ id: 'bor-src-bma-health', url: 'https://policy.bangkok.go.th/health/frontend/web/index.php?ID=18462&r=site%2Fprojectview', title: 'ระเบียนซ่อมทางเท้าและท่อระบายน้ำ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated point-intervention record', locator: 'named repair locations in the wider road area', geographic: 'project points, not continuous frame', temporal: 'dated intervention; current condition excluded', group: 'bma_health_environment_monitor', caps: ['dated_point_intervention'], supports: ['repairs occurred at named points'], limitations: ['does not establish present quality of all paths'] }),
]
const borClaims = [
  claim({ id: 'bor-claim-road-grains', wording: 'เอกสารทางการยืนยันได้ว่าถนนบรมราชชนนีกับพุทธมณฑลสาย 2 เป็นแนวถนนและจุดตัดในระบบคมนาคม แต่ไม่มีเอกสารใดในชุดนี้นิยามสถานที่สาธารณะชื่อ “บรม-สาย 2-เหนือ”', type: 'entity_grain_gap', risk: 'high', support: [direct('bor-src-otp', 'road/intersection section'), direct('bor-src-rdpb', 'elevated corridor alignment')], grain: 'road and intersection records', cap: 'documents road context; not proof of an entity' }),
  claim({ id: 'bor-claim-elevated-barrier', wording: 'ประวัติโครงการทางคู่ขนานลอยฟ้าระบุโครงสร้างและจุดขึ้นลงตามแนวถนน แต่ไม่ได้บอกว่าคนเดินข้ามด้านใดได้อย่างถูกกฎหมายหรือสะดวกในปัจจุบัน', type: 'infrastructure_context_cap', risk: 'high', support: [direct('bor-src-rdpb', 'alignment and ramps')], grain: 'elevated-road corridor', cap: 'infrastructure history only' }),
  claim({ id: 'bor-claim-current-project', wording: 'ระเบียนกรุงเทพมหานครปี 2569 กล่าวถึงทั้งบรมราชชนนีและพุทธมณฑลสาย 2 ในบริบทโครงการ แต่เป็นหลักฐานระดับจุดหรือโครงการ ไม่ใช่สภาพทางเดินของกรอบเหนือทั้งหมด', type: 'dated_project_context', risk: 'high', support: [direct('bor-src-bma-monitor', 'dated record naming both roads')], grain: 'municipal project record', cap: 'dated point/programme context', freshness: 'current' }),
  claim({ id: 'bor-claim-bus-cap', wording: 'ข้อมูลรถสาย 1-4 ที่พบเป็นหน้าปี 2567 จึงใช้เป็นเบาะแสเครือข่ายได้ แต่ยังไม่ยืนยันผู้ให้บริการ ป้าย ค่าโดยสาร เวลา หรือช่วงสุดท้ายในปี 2569', type: 'dated_transport_lead', support: [direct('bor-src-gcc-bus', 'dated route page')], grain: 'published route lead', cap: 'discovery only; no current service claim' }),
  claim({ id: 'bor-claim-repair-cap', wording: 'ระเบียนซ่อมทางเท้าและท่อระบายน้ำยืนยันการแทรกแซงเฉพาะจุดตามวันที่ ไม่ใช่คำรับรองว่าทางเท้า ทางลาด และการระบายน้ำต่อเนื่องทั้งพื้นที่วันนี้', type: 'dated_repair_cap', risk: 'high', support: [direct('bor-src-bma-health', 'point repairs')], grain: 'project points', cap: 'dated intervention only' }),
  claim({ id: 'bor-claim-synthesis', wording: 'หลักฐานตอนนี้ช่วยระบุความเสี่ยงจากถนนใหญ่ โครงสร้างยกระดับ จุดตัด และข้อมูลขนส่งเก่า แต่ยังไม่พอสร้างตัวตน จุดแวะ ทางข้าม หรือแผนไปกลับของบรม-สาย 2-เหนือ', type: 'field_verification_synthesis', risk: 'high', support: [direct('bor-src-otp', 'intersection context', 'synthesis'), direct('bor-src-rdpb', 'elevated structure', 'synthesis'), direct('bor-src-gcc-bus', 'dated network lead', 'synthesis'), direct('bor-src-bma-health', 'point repairs', 'synthesis')], grain: 'opened evidence set', cap: 'verification agenda only' }),
]
specs.push(fieldSpec({
  locale: { id: ids.bor, rank: 47, slug: 'borom-sai-2-north', nameTh: 'บรม-สาย 2-เหนือ', nameEn: 'Borom-Sai 2-North' }, aliases: ['บรม-สาย 2-เหนือ', 'บรมราชชนนี-สาย 2 เหนือ', 'Borom-Sai 2-North'], semanticFeature: 'unresolved north-side product label over a major road intersection and elevated infrastructure', sameNameConfusions: ['Borommaratchachonnani Road, Highway 338, Phutthamonthon Sai 2 and their junction are different grains.', 'North may mean a road side, quadrant, catchment or internal split.', 'A bus page or repair record does not establish a usable last mile.'], sources: borSources, claims: borClaims, receipts: [...standardPlatformReceipts('บรม-สาย 2-เหนือ Borom-Sai 2-North', { google: 'Exact-label search did not resolve an authority-governed entity or safe crossing.', wongnai: 'Commercial results could not define the directional place.', youtube: 'No exact dated field observation with governed location was retained.' }), platformReceipt({ label: 'บรม-สาย 2-เหนือ exact authority name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authority page defined the north-side label or endpoints.', roundId: 'R1' }), platformReceipt({ label: 'Borom Sai 2 North local naming', platform: 'community and archive search', channel: 'community_web', accessOutcome: 'no_results', outcome: 'No locally governed record established public use of the label.', roundId: 'R2' })], truth: 'บรม-สาย 2-เหนือยังเป็นคำบอกทิศเหนือโครงสร้างถนน มากกว่าจะเป็นสถานที่สาธารณะที่ยืนยันแล้ว', counterTruth: 'การเห็นจุดตัดบนแผนที่ไม่ได้บอกว่าข้ามได้หรือว่าคนสองฝั่งเรียกพื้นที่เหมือนกัน', primaryReader: 'คนไม่ใช้รถหรือคนที่ต้องเข้าใจถนนใหญ่ก่อนตัดสินใจ ซึ่งไม่ควรถูกชวนไปจากชื่อทิศที่ยังไม่มีทางข้ามยืนยัน', tasks: ['สืบว่าคำว่าเหนือหมายถึงฝั่งถนนหรือควอดแรนต์ใดและใครใช้ชื่อนี้', 'ทำแผนที่เฉพาะจุดข้ามที่ถูกกฎหมายและทดสอบทั้งสองทิศ', 'ยืนยันรถโดยสาร ป้าย ค่าโดยสาร เวลา และช่วงสุดท้ายกับผู้ให้บริการปัจจุบัน', 'ตรวจทางเท้า ทางลาด ทางเข้าแปลง น้ำขัง ร่มเงา แสง ห้องน้ำ และทางยุติ'], failedGateCodes: ['PRODUCT_LABEL_GRAIN_UNRESOLVED', 'ZERO_ITINERARY_READY_ANCHORS', 'LEGAL_CROSSINGS_UNVERIFIED', 'CURRENT_TRANSIT_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED'], unresolvedGaps: ['label provenance and endpoints', 'legal crossings and road-side relation', 'current public transport', 'continuous access and return', 'public anchors and comfort'], boundaryIssues: ['Reference geometry cannot make North official or resolve which side of infrastructure people mean.'], knownNowTh: borClaims.map((row) => row.publicWording), questionsTh: ['เหนือของถนนหรือจุดตัดใด และใครใช้ชื่อนี้จริง', 'จุดข้ามที่ถูกกฎหมายและใช้ได้ทั้งไปกลับอยู่ตรงไหน', 'ป้ายรถและบริการใดทำงานจริงในวันตรวจ', 'ทางเท้า ทางลาด น้ำขัง ร่มเงา ห้องน้ำ แสง และทางยุติเป็นอย่างไร'], safeUseTh: ['ใช้เป็นวาระตรวจชื่อ โครงสร้าง และการข้ามเท่านั้น', 'อย่าตีความจุดตัดหรือโครงสร้างยกระดับเป็นย่านเดินได้', 'อย่าใช้หน้ารถปี 2567 เป็นตารางปัจจุบัน', 'ไม่เลือกจุดแวะหรือภาพจนกว่าชื่อและทางจะชัด'], nextActionTh: 'ยืนยันความหมายของชื่อก่อน แล้วตรวจจุดข้ามและขนส่งทั้งขาไปกับขากลับร่วมกับผู้ใช้ที่มีข้อจำกัด', strengthsTh: ['เปิดเอกสารถนน โครงสร้าง โครงการ จุดซ่อม และขนส่งโดยไม่รวม grain', 'เก็บวันที่ของข้อมูลเปลี่ยนแผน', 'ไม่ฝืนสร้างย่านเดินหรือเส้นทาง'], sourceGaps: [sourceGap('label_grain', 'คำว่าเหนือยังไม่มีผู้ยืนยัน', 'อาจสร้างตัวตนผิดฝั่ง', 'ต้นทางชื่อและเสียงผู้ใช้หลายบทบาท'), sourceGap('crossing_access', 'จุดข้ามและทางต่อเนื่องยังไม่ตรวจ', 'อาจไม่ปลอดภัยหรือใช้ไม่ได้', 'สำรวจทั้งสองทิศร่วมกับผู้ใช้ที่มีข้อจำกัด'), sourceGap('current_transit', 'บริการปี 2569 ยังไม่ยืนยัน', 'ผู้อ่านอาจติดค้าง', 'ข้อมูลผู้ให้บริการและการทดลองขากลับ')], english: { claims: {
    'bor-claim-road-grains': 'Authority documents establish Borommaratchachonnani Road and Phutthamonthon Sai 2 as roads and an intersection in the transport system, but none in this set defines a public place called “Borom-Sai 2-North.”',
    'bor-claim-elevated-barrier': 'The elevated-road project history describes structures and ramps, but not which side a pedestrian can cross legally or comfortably today.',
    'bor-claim-current-project': 'A 2026 BMA record names both roads in a project context. It is point- or project-scale evidence, not proof of paths across the whole north-side frame.',
    'bor-claim-bus-cap': 'The bus 1-4 page is dated 2024. It can seed a network check but cannot establish the 2026 operator, stop, fare, service or final mile.',
    'bor-claim-repair-cap': 'Pavement and drainage records establish dated point interventions, not continuous current pavement, ramp or drainage quality.',
    'bor-claim-synthesis': 'The evidence identifies risks from a major road, elevated structure, intersection and old transport information, but cannot yet support an identity, stop, crossing or return plan for Borom-Sai 2-North.',
  }, pack: { label: '“Borom-Sai 2-North” remains an unresolved directional label.', reason: 'Road, junction, structure, repair and bus records operate at different grains.', knownTitle: 'What the opened records safely establish', questionTitle: 'What must be resolved on site', safeTitle: 'Safe use now', questions: ['North of which road or junction, and who uses the name?', 'Which legal crossings work in both directions?', 'Which stops and services operate on the survey day?', 'How do pavements, ramps, ponding, shade, toilets, lighting and an early exit work?'], safeUse: ['Use this as a naming, infrastructure and crossing agenda only.', 'Do not infer a walkable district from a junction or elevated road.', 'Do not use the 2024 bus page as a current timetable.', 'Select no stops or media until name and path are resolved.'], nextAction: 'Resolve the name first, then test crossings and public transport outward and back with a mobility-constrained user.' } },
}))

// Bang Po -------------------------------------------------------------------
const bpoPoint = { lat: 13.807727, lon: 100.519885 }
const bpoSources = [
  source({ id: 'bpo-src-bma-economic', url: 'https://policy.bangkok.go.th/economic/frontend/web/index.php?ID=57529&r=site%2Fprojectview', title: 'กิจกรรมส่งเสริมย่านต้นแบบของกรุงเทพมหานคร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal activity and participant-support record', locator: '13 March and 13 June 2026 Bang Pho wood-street rows, including Bangpho City Walk', geographic: 'programme-defined Bang Pho wood-street area', temporal: 'dated 2026 activity only', group: 'bma_bang_pho_programme', caps: ['dated_programme_activity'], supports: ['2026 municipal/community activity on the wood street'], limitations: ['not a permanent schedule or universal business outcome'], publishedDate: '2026' }),
  source({ id: 'bpo-src-cea', url: 'https://www.cea.or.th/en/news-updates/bangkok-design-week-2026-09', title: 'Bangkok Design Week 2026 — Made in Bangpho', publisher: 'สำนักงานส่งเสริมเศรษฐกิจสร้างสรรค์', channel: 'official_web', grade: 'A', authority: 'programme-owner description of a design intervention and prototype', locator: 'Made in Bangpho challenge and circular sawdust prototype section', geographic: 'named programme participants and wood-street context', temporal: '2026 programme framing', group: 'cea_bang_pho_programme', caps: ['programme_problem_statement', 'prototype_description'], supports: ['imported-furniture challenge as programme framing', 'sawdust prototype'], limitations: ['does not independently prove environmental, commercial or community impact'] }),
  source({ id: 'bpo-src-chula-class', url: 'https://www.chula.ac.th/news/190623/', title: 'หลักสูตรงานไม้สร้างสรรค์ที่ชุมชนถนนสายไม้บางโพ', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'academic_archive', grade: 'A', authority: 'institutional report on a co-developed practical course', locator: '2 October 2024 report: old warehouse teaching space and practitioners as instructors', geographic: 'participating Bang Pho wood-street community and course', temporal: 'dated 2024 institutional account', group: 'chula_wood_course', caps: ['dated_skill_transmission', 'participant_roles'], supports: ['practitioners taught in a practical wood course'], limitations: ['not proof of an open 2026 drop-in class or every promised outcome'], publishedDate: '2024-10-02' }),
  source({ id: 'bpo-src-thaipbs-current', url: 'https://www.thaipbs.or.th/program/SornSilp/episodes/115917', title: 'สอนศิลป์ — เรียนรู้งานไม้บางโพ', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated public-broadcast observation with named programme activity', locator: 'episode dated 5 July 2026 showing material/furniture learning and hands-on table/chair work', geographic: 'episode participants and visited Bang Pho setting', temporal: 'dated 5 July 2026; not an open-class schedule', group: 'thai_pbs_bang_pho_2026', caps: ['dated_observed_learning'], supports: ['one current programme observed wood learning'], limitations: ['does not prove area-wide operation or public participation rights'], publishedDate: '2026-07-05' }),
  source({ id: 'bpo-src-participation-study', url: 'https://so03.tci-thaijo.org/index.php/JMND/article/download/278931/184414/1169262', title: 'การมีส่วนร่วมและเส้นทางวัฒนธรรมชุมชนบางโพ', publisher: 'วารสารมหาจุฬานาครทรรศน์', channel: 'academic_archive', grade: 'A', authority: 'peer-reviewed study with bounded participants and route-selection findings', locator: 'methods, participant/sample description, selected cultural-route points and reported concerns', geographic: 'study-defined Bang Pho community and participants', temporal: 'published 2024; not current operating evidence', group: 'jmnd_bang_pho_participation_study', caps: ['sampled_participation', 'reported_concerns'], supports: ['sampled pollution, parking and craft-preservation concerns'], limitations: ['cannot represent every resident, worker or current condition'] }),
  source({ id: 'bpo-src-change-study', url: 'https://so03.tci-thaijo.org/index.php/JMND/article/download/283228/187277', title: 'พัฒนาการและการเปลี่ยนแปลงย่านบางโพ', publisher: 'วารสารมหาจุฬานาครทรรศน์', channel: 'academic_archive', grade: 'A', authority: 'academic historical-change analysis', locator: 'January 2025 article on riverfront context and timber-district formation', geographic: 'study-defined Bang Pho historical area', temporal: 'published January 2025; current business directory excluded', group: 'jmnd_bang_pho_change_study', caps: ['historical_change_interpretation'], supports: ['riverfront-to-timber-district development interpretation'], limitations: ['not an official boundary, current shop count or opening source'], publishedDate: '2025-01' }),
  source({ id: 'bpo-src-dpu', url: 'https://www.dpu.ac.th/en/news/detail/dpu-nitade-digic-bangpho-destination-branding', title: 'นิเทศศาสตร์ DPU ปั้นแบรนด์บางโพ ตัวจริงเรื่องงานไม้', publisher: 'มหาวิทยาลัยธุรกิจบัณฑิตย์', channel: 'academic_archive', grade: 'B', authority: 'dated university project report and student/teacher activity', locator: '5 May 2026 destination-branding course report', geographic: 'course-defined Bang Pho wood-street study', temporal: 'dated 2026 institutional account', group: 'dpu_bang_pho_brand_course', caps: ['dated_learning_project'], supports: ['one current university project engaged the wood-street context'], limitations: ['student branding output is not community consensus or outcome evaluation'], publishedDate: '2026-05-05' }),
  source({ id: 'bpo-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon', title: 'รถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'rail owner network and station-exit context', locator: 'Bang Pho BL09 and published exit descriptions', geographic: 'station and exits only', temporal: 'current owner page; live exit and last mile require recheck', group: 'mrta_blue_line_owner', caps: ['station_exit_context'], supports: ['Bang Pho station/exit context'], limitations: ['does not establish wood-street path, crossings or step-free return'] }),
  source({ id: 'bpo-src-reddit', url: 'https://www.reddit.com/r/Bangkok/comments/1tsrzy2/cant_find_an_office_desk_in_bkk/', title: 'Can’t find an office desk in BKK', publisher: 'Reddit / r/Bangkok', channel: 'public_social_ugc', grade: 'D', authority: 'fresh information-need and vocabulary signal only', locator: 'May 2026 furniture-search discussion naming Bang Pho wood street', geographic: 'individual recommendation context', temporal: 'dated May 2026 post', group: 'reddit_bang_pho_furniture_question', caps: ['audience_vocabulary', 'question_generation'], supports: ['one current user names the wood street as a furniture-search lead'], limitations: ['not proof of quality, stock, price, opening or fit'], language: 'en' }),
]
const bpoClaims = [
  claim({ id: 'bpo-claim-current-programme', wording: 'กรุงเทพมหานครบันทึกการลงพื้นที่ถนนสายไม้บางโพเดือนมีนาคม 2569 และงาน Bangpho City Walk วันที่ 13 มิถุนายน 2569; กิจกรรมเหล่านี้มีวันที่เฉพาะ ไม่ใช่ตารางถาวรและไม่ได้บอกผลต่อทุกกิจการ', type: 'dated_current_programme', risk: 'medium', support: [direct('bpo-src-bma-economic', 'March and June 2026 rows')], grain: 'dated programme activity', cap: 'event/activity only; no permanence', freshness: 'current' }),
  claim({ id: 'bpo-claim-skill-class', wording: 'รายงานจุฬาฯ ปี 2567 อธิบายหลักสูตรที่ใช้โกดังเก่าเป็นพื้นที่สอนและให้ช่างกับผู้ประกอบการบางโพถ่ายทอดทักษะร่วมกับความรู้การออกแบบ; เป็นโครงการตามวัน ไม่ใช่คลาสเปิดรับทุกวัน', type: 'dated_skill_transmission', support: [direct('bpo-src-chula-class', 'course structure and practitioner roles')], grain: 'one co-developed course and participants', cap: 'dated course; no current drop-in promise' }),
  claim({ id: 'bpo-claim-material-cycle', wording: 'CEA อธิบายต้นแบบจากขี้เลื่อยใน Made in Bangpho 2026 ว่าเป็นการทดลองหมุนเวียนวัสดุ ต้นแบบนี้เปิดคำถามด้านการออกแบบ แต่ยังไม่มีการวัดอิสระว่าลดขยะหรือเพิ่มรายได้จริง', type: 'programme_prototype', risk: 'high', support: [direct('bpo-src-cea', 'programme prototype description')], grain: 'one programme prototype', cap: 'attribute to programme; no impact claim', freshness: 'current' }),
  claim({ id: 'bpo-claim-current-learning', wording: 'รายการ Thai PBS วันที่ 5 กรกฎาคม 2569 ถ่ายทอดการเรียนรู้วัสดุ เฟอร์นิเจอร์ และการลงมือทำโต๊ะเก้าอี้กับผู้ปฏิบัติกลุ่มหนึ่ง เป็นกิจกรรมของผู้ร่วมรายการ ไม่ใช่คลาสที่เปิดสอนทั่วพื้นที่', type: 'dated_observed_learning', support: [direct('bpo-src-thaipbs-current', 'episode and observed activity')], grain: 'one broadcast episode and participants', cap: 'dated observation; no area-wide operation', freshness: 'current' }),
  claim({ id: 'bpo-claim-study-voices', wording: 'ผู้ให้ข้อมูลในงานศึกษาการมีส่วนร่วมปี 2567 กล่าวถึงความกังวลเรื่องมลพิษ ที่จอดรถ และการรักษางานช่าง; ข้อกังวลเหล่านี้เป็นเสียงของกลุ่มตัวอย่าง ไม่ใช่ความเห็นของคนบางโพทั้งหมด', type: 'sampled_concerns', risk: 'high', support: [direct('bpo-src-participation-study', 'methods and reported concerns')], grain: 'study sample', cap: 'sample-bounded; no universal consensus' }),
  claim({ id: 'bpo-claim-change', wording: 'บทความวิชาการปี 2568 วางการเปลี่ยนบางโพจากบริบทริมน้ำสู่ย่านค้าไม้ ขณะที่โครงการมหาวิทยาลัยปี 2569 แสดงว่าคนรุ่นใหม่ยังทดลองภาษาสื่อสารใหม่; ทั้งสองเป็นชั้นเวลา ไม่ใช่ทะเบียนร้านปัจจุบัน', type: 'historical_and_current_change', support: [direct('bpo-src-change-study', 'historical-change analysis'), direct('bpo-src-dpu', '2026 university project')], grain: 'two dated academic/institutional frames', cap: 'interpretation and project only; no current census' }),
  claim({ id: 'bpo-claim-synthesis', wording: 'บางโพเชื่อมวงจรวัสดุ การถ่ายทอดทักษะ และสิทธิ์ของที่ทำงานตั้งแต่ขี้เลื่อยถึงห้องเรียน—ไม่ใช่ถนนแต่งภาพ และหน้านี้ยังไม่มีทางจาก MRT ถึงโรงไม้พร้อมขากลับ', type: 'evidence_bound_material_skill_synthesis', risk: 'high', support: [direct('bpo-src-cea', 'material prototype', 'synthesis'), direct('bpo-src-chula-class', 'skill transmission', 'synthesis'), direct('bpo-src-thaipbs-current', 'current observed learning', 'synthesis'), direct('bpo-src-mrta', 'station-only cap', 'context_only')], grain: 'focused wood-skill story frame', cap: 'editorial synthesis; no route or open-class promise' }),
]
const bpoCandidates = evidenceCandidates({ prefix: 'bpo', point: bpoPoint, sources: bpoSources, labels: [
  { name: '2026 municipal wood-street activity', basket: 'current_programme', sourceIds: ['bpo-src-bma-economic'] }, { name: 'Bangpho City Walk dated event', basket: 'dated_event', sourceIds: ['bpo-src-bma-economic'] }, { name: 'sawdust prototype', basket: 'material_cycle', sourceIds: ['bpo-src-cea'] }, { name: 'programme challenge statement', basket: 'economic_change', sourceIds: ['bpo-src-cea'] }, { name: 'old warehouse classroom', basket: 'learning_space', sourceIds: ['bpo-src-chula-class'] }, { name: 'craft practitioners as instructors', basket: 'skill_transmission', sourceIds: ['bpo-src-chula-class'] }, { name: '2026 observed table/chair making', basket: 'current_learning', sourceIds: ['bpo-src-thaipbs-current'] }, { name: 'sampled pollution concern', basket: 'working_conditions', sourceIds: ['bpo-src-participation-study'] }, { name: 'sampled parking concern', basket: 'access_conflict', sourceIds: ['bpo-src-participation-study'] }, { name: 'riverfront-to-timber interpretation', basket: 'historical_change', sourceIds: ['bpo-src-change-study'] }, { name: '2026 student branding project', basket: 'communication_change', sourceIds: ['bpo-src-dpu'] }, { name: 'Bang Pho station-only context', basket: 'arrival_context', sourceIds: ['bpo-src-mrta'] },
] })
const bpoPrewriting = prewriting({ prefix: 'bpo', truth: 'บางโพยังอ่านได้จากวัสดุและการส่งต่อทักษะ เมื่อเราไม่เปลี่ยนโรงไม้เป็นฉากและไม่เรียกต้นแบบว่าผลลัพธ์', counterTruth: 'การยกย่องงานช่างไม่ให้สิทธิ์เข้าโรงงานหรือสั่งให้ช่างสาธิต และโครงการออกแบบยังไม่ใช่หลักฐานผลกระทบ', localAgency: 'ช่าง ผู้ประกอบการ ผู้เรียน ผู้จัดโครงการ และคนใช้ถนนเป็นผู้กำหนดเงื่อนไขของงาน พื้นที่ และความยินยอม', primaryReader: 'คนสนใจวัสดุ การออกแบบ หรือผู้ซื้อแบบมีจุดหมายที่พร้อมเคารพโรงไม้ในฐานะที่ทำงาน', claims: bpoClaims, spines: [
  spine('selected', 'ตามวัสดุจากขี้เลื่อยถึงห้องเรียน เพื่อเห็นว่าบางโพส่งต่อทักษะอย่างไรโดยไม่ทำช่างเป็นฉาก', ['bpo-claim-material-cycle', 'bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-synthesis'], 'เลือกเพราะมีวัตถุ การกระทำ คน และข้อจำกัดที่เฉพาะบางโพ'),
  spine('publishable_alternate', 'กิจกรรมปี 2569 ยืนยันว่ามีคนจัดการและทดลองสื่อสารย่านต่อ แต่ไม่รับรองว่าทุกร้านเปิดหรือได้ประโยชน์', ['bpo-claim-current-programme', 'bpo-claim-change'], 'เก็บการกระทำตามวันโดยไม่ผลิตผลลัพธ์กว้าง'),
  spine('publishable_alternate', 'ข้อกังวลเรื่องฝุ่น ที่จอด และงานช่างช่วยกันคำโรแมนติกออกจากเรื่องเมื่อรักษาขอบเขตกลุ่มตัวอย่างไว้', ['bpo-claim-study-voices', 'bpo-claim-synthesis'], 'เก็บเสียงวิจัยตาม sample และเปลี่ยนเป็นกติกาเตรียมตัว'),
  spine('rejected_cafe_walk', 'ถนนสายไม้บางโพเป็นย่านคาเฟ่สร้างสรรค์ที่เดินง่ายจาก MRT', ['bpo-claim-current-programme'], 'ปฏิเสธเพราะไม่มีทางต่อเนื่องและเรื่องไม่ได้มีแกนคาเฟ่'),
  spine('rejected_green_success', 'ต้นแบบขี้เลื่อยแก้ปัญหาขยะและสร้างรายได้ให้ชุมชนแล้ว', ['bpo-claim-material-cycle'], 'ปฏิเสธเพราะไม่มีการประเมินผลอิสระ'),
], hooks: [
  hook('selected_publishable', 'ที่บางโพ ขี้เลื่อยไม่ใช่เศษเรื่อง—มันพาไปถึงคำถามว่าใครออกแบบ ใครสอน และใครต้องอยู่กับฝุ่น', 'sawdust_to_skill', ['bpo-claim-material-cycle', 'bpo-claim-skill-class', 'bpo-claim-study-voices'], 'เลือกเพราะจับวัตถุเล็กเชื่อมทักษะกับผลกระทบได้'),
  hook('publishable_alternate', 'โกดังเก่าเคยกลายเป็นห้องเรียน และช่างกลายเป็นครูโดยไม่ต้องหยุดเป็นคนทำงาน', 'warehouse_classroom', ['bpo-claim-skill-class'], 'รายละเอียดเฉพาะและมี agency'),
  hook('publishable_alternate', 'รายการปี 2569 เห็นมือทำโต๊ะกับเก้าอี้ แต่หนึ่งรายการยังไม่ใช่ตารางคลาสของทั้งย่าน', 'current_learning_cap', ['bpo-claim-current-learning'], 'ให้ภาพทำงานพร้อมข้อจำกัด'),
  hook('publishable_alternate', 'Bangpho City Walk เกิดขึ้นวันที่ 13 มิถุนายน 2569—วันที่ทำให้กิจกรรมจริง และทำให้มันไม่ใช่ของทุกวัน', 'event_date_boundary', ['bpo-claim-current-programme'], 'ใช้วันที่กันการเหมารวม'),
  hook('publishable_alternate', 'ต้นแบบขี้เลื่อยเริ่มต้นคำถามสิ่งแวดล้อม ไม่ได้ปิดคำถามนั้น', 'prototype_not_outcome', ['bpo-claim-material-cycle'], 'จำง่ายและซื่อสัตย์ต่อแหล่ง'),
  hook('publishable_alternate', 'เมื่อกลุ่มตัวอย่างพูดถึงฝุ่นกับที่จอด บทความที่ดีต้องเก็บทั้งปัญหาและขนาดเสียงไว้ด้วยกัน', 'sample_boundary', ['bpo-claim-study-voices'], 'แสดงความรับผิดชอบต่อเสียงคน'),
  hook('publishable_alternate', 'บางโพเปลี่ยนจากทางน้ำสู่งานไม้ แล้ววันนี้คนรุ่นใหม่ยังต่อรองว่าจะเล่าทักษะเดิมด้วยภาษาแบบไหน', 'layers_of_change', ['bpo-claim-change'], 'มีชั้นเวลาโดยไม่ทำอดีตคงที่'),
  hook('publishable_alternate', 'สถานีบางโพตั้งชื่อทางออกได้ แต่ยังไม่พาคุณผ่านทางเท้า โรงไม้ และขากลับ', 'station_not_path', ['bpo-claim-synthesis'], 'ช่วยคนไม่ใช้รถตัดสินใจ'),
  hook('rejected_shop_count', 'บางโพมีร้านงานไม้สองร้อยร้านที่เปิดให้เลือกทุกวัน', 'unverified_count_hours', ['bpo-claim-current-programme'], 'ปฏิเสธจำนวนและเวลาที่ไม่มีการยืนยันปัจจุบัน'),
  hook('rejected_best', 'บางโพคือแหล่งเฟอร์นิเจอร์ที่ดีที่สุดและราคาถูกที่สุด', 'ranking_price', ['bpo-claim-change'], 'ปฏิเสธการจัดอันดับและราคา'),
  hook('rejected_drop_in', 'เข้าโรงไม้ไหนก็ได้และขอทดลองทำงานกับช่างได้ทันที', 'consent_access', ['bpo-claim-skill-class'], 'ปฏิเสธเพราะละเมิดงานและผู้ดูแล'),
  hook('rejected_dying_craft', 'ช่างสูงวัยกลุ่มสุดท้ายกำลังหายไปและต้องรีบไปถ่ายภาพ', 'ageing_spectacle', ['bpo-claim-study-voices'], 'ปฏิเสธความเร่งแบบลดทอนคนและไม่มีหลักฐานรองรับ'),
] })
const bpoChapters = [
  { chapterId: 'bpo-scene-material', kicker: 'เศษวัสดุเป็นคำถาม', title: 'ขี้เลื่อยยังไม่ใช่คำตอบสีเขียว', body: `${bpoClaims[2].publicWording} ${bpoClaims[4].publicWording}`, claimIds: ['bpo-claim-material-cycle', 'bpo-claim-study-voices'], sourceIds: ['bpo-src-cea', 'bpo-src-participation-study'] },
  { chapterId: 'bpo-scene-skill', kicker: 'การส่งต่อมีคนลงมือ', title: 'เมื่อโกดังเป็นห้องเรียน และช่างเป็นครู', body: `${bpoClaims[1].publicWording} ${bpoClaims[3].publicWording}`, claimIds: ['bpo-claim-skill-class', 'bpo-claim-current-learning'], sourceIds: ['bpo-src-chula-class', 'bpo-src-thaipbs-current'], respectNote: 'ถามก่อนเข้า ไม่ขวางของ และไม่ขอให้ช่างหยุดงานเพื่อสาธิตหรือถ่ายภาพ' },
  { chapterId: 'bpo-scene-change', kicker: 'ย่านยังต่อรองภาษาของตัวเอง', title: 'กิจกรรมและการสื่อสารมีวันที่', body: `${bpoClaims[0].publicWording} ${bpoClaims[5].publicWording} ${bpoClaims[6].publicWording}`, claimIds: ['bpo-claim-current-programme', 'bpo-claim-change', 'bpo-claim-synthesis'], sourceIds: ['bpo-src-bma-economic', 'bpo-src-change-study', 'bpo-src-dpu', 'bpo-src-cea', 'bpo-src-chula-class', 'bpo-src-thaipbs-current', 'bpo-src-mrta'] },
]
const bpoModules = makeSourceModules({ prefix: 'bpo', surface: c9ReaderSurfaces.bpo, scopeNote: 'ฉบับนี้อ่านบางโพจากวงจรวัสดุ การถ่ายทอดทักษะ งานวิจัยที่มีขอบเขตตัวอย่าง และกิจกรรมปี 2569 โดยไม่ทำโรงไม้เป็นฉากหรือเหมารวมร้าน คลาส และผลกระทบ', truthStatement: 'บางโพมีน้ำหนักเมื่อวัสดุ ทักษะ และคนทำงานอยู่ในเรื่องเดียวกันโดยยังมีสิทธิ์กำหนดการเข้าถึง', quickAnswer: 'เหมาะกับคนสนใจวัสดุและทักษะที่พร้อมถามก่อนเข้าและรับฝุ่น/เสียงตามกติกา; ยังไม่เหมาะกับคนหาเส้นคาเฟ่ ทางไร้ขั้น หรือคลาสเปิดรับทันที', goodFor: 'นักออกแบบ ผู้เรียนวัสดุ หรือผู้ซื้อมีจุดหมายที่พร้อมเคารพที่ทำงานและตรวจผู้ประกอบการเอง', lessIdealFor: 'ผู้ที่ต้องการเดินเล่นเงียบ สะอาดไร้ฝุ่น ถ่ายช่างใกล้ ๆ หรือพึ่งเส้นทางจาก MRT ที่มีรายละเอียดครบ', mainFriction: 'ยังไม่มีรายละเอียดชุดเดียวที่ครอบคลุมผู้ดำเนินการปัจจุบัน สิทธิ์เข้า ฝุ่น เสียง รถส่งของ ทางจาก MRT ทางข้าม ห้องน้ำ จุดพัก และขากลับ', headline: 'บางโพ: จากขี้เลื่อยถึงห้องเรียนงานไม้', pullLine: 'การเห็นวัสดุครบวงจรเริ่มจากการไม่ลืมว่าทุกเศษ ทุกเครื่องมือ และทุกบทเรียนมีคนทำงานอยู่ข้างหลัง', paragraphs: [{ text: 'เริ่มจากขี้เลื่อย: ใน Made in Bangpho 2026 มันถูกทดลองเป็นวัสดุหมุนเวียน ขณะที่เสียงจากงานศึกษาอีกชุดเตือนให้เห็นฝุ่น ที่จอดรถ และการรักษางานช่างไปพร้อมกัน', claimIds: bpoChapters[0].claimIds, sourceIds: bpoChapters[0].sourceIds }, { text: 'จากโกดังเก่าสู่ห้องเรียน ช่างบางโพเคยสอนควบคู่พื้นฐานออกแบบ และรายการเดือนกรกฎาคม 2569 ยังเห็นผู้เรียนหนึ่งกลุ่มลงมือทำโต๊ะกับเก้าอี้ เรื่องของย่านจึงอยู่ที่การส่งต่อทักษะ ไม่ใช่การมองคนทำงานเป็นฉาก', claimIds: bpoChapters[1].claimIds, sourceIds: bpoChapters[1].sourceIds }, { text: 'กิจกรรมของเมือง บทความวิชาการ และการทดลองสื่อสารรุ่นใหม่มีคนทำกับวันที่ต่างกัน จึงช่วยอ่านการเปลี่ยนแปลงได้โดยไม่กลายเป็นทะเบียนร้านวันนี้', claimIds: bpoChapters[2].claimIds, sourceIds: bpoChapters[2].sourceIds }], chapters: bpoChapters, honestNote: 'โครงการขี้เลื่อยเป็นคำอธิบายของผู้จัด งานวิจัยมีขอบเขตตัวอย่าง และคลาส/กิจกรรมที่พบมีวันที่ ไม่ใช่บริการประจำ', aftertaste: 'บางโพอาจติดอยู่ในความจำไม่ใช่เพราะร้านมากแค่ไหน แต่เพราะเราเห็นว่าทักษะเดินทางจากมือหนึ่งไปอีกมืออย่างไร', claims: bpoClaims, comfort: ['เตรียมรับเสียง ฝุ่น ความร้อน และทางส่งของ โดยยุติเมื่อพื้นที่ทำงานหนาแน่น', 'ตรวจอุปกรณ์ป้องกัน กฎพื้นที่ ห้องน้ำ จุดพัก และทางกลับก่อนเข้ากิจกรรมใด'], etiquette: ['ถามก่อนเข้าโรงไม้หรือถ่ายงาน', 'หลบทางส่งของและเครื่องมือ', 'ไม่ขอให้ช่างหยุดหรือจัดสาธิตเพื่อภาพ', 'ไม่เรียกต้นแบบว่าเกิดผลแล้ว'], faqs: [{ q: 'ไปดูช่างทำงานได้เลยไหม?', a: 'ไม่ได้โดยอัตโนมัติ โรงไม้เป็นที่ทำงาน ต้องมีผู้ดูแลและความยินยอมก่อนเข้า ถ่าย หรือทดลอง' }, { q: 'มีคลาสงานไม้ทุกวันไหม?', a: 'หน้าที่พบเป็นโครงการปี 2567 และรายการปี 2569 ไม่ใช่ตารางคลาสปัจจุบัน' }, { q: 'ต้นแบบขี้เลื่อยลดขยะแล้วหรือยัง?', a: 'CEA อธิบายว่าเป็นต้นแบบ แต่ชุดข้อมูลนี้ยังไม่มีการประเมินอิสระ' }, { q: 'เดินจาก MRT บางโพตรงไหม?', a: 'หน้าสถานีให้บริบททางออก แต่ยังไม่มีรายละเอียดทางต่อเนื่อง ทางข้าม และขากลับถึงถนนสายไม้' }], routeTitle: 'ไม่มีเส้นโรงไม้จนกว่าจะรู้ผู้ดูแล สิทธิ์เข้า ทางจาก MRT และขากลับครบ', routeMapNote: 'จุดอ้างอิงใช้เล่าวัสดุและทักษะ ไม่ใช่ประตูโรงงานหรือเส้นที่เปิดสาธารณะ', routeArrival: 'สถานีบางโพเป็นบริบทการค้นหาเท่านั้น ไม่ใช่คำแนะนำช่วงสุดท้าย', routeTiming: 'ไม่กำหนดระยะเวลาเพราะการเปิด สิทธิ์เข้าร่วม ฝุ่น/เสียง และจังหวะส่งของเปลี่ยนได้' })
bpoModules.faqDrafts = bindFaqRows(bpoModules.faqDrafts, [
  ['bpo-claim-skill-class', 'bpo-claim-synthesis'],
  ['bpo-claim-skill-class', 'bpo-claim-current-learning'],
  ['bpo-claim-material-cycle'],
  ['bpo-claim-synthesis'],
], bpoClaims)
overrideModuleBindings(bpoModules, bpoClaims, {
  root: {
    scopeNote: ['bpo-claim-current-programme', 'bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-change', 'bpo-claim-synthesis'],
  },
  identity: {
    truthStatement: ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
    quickAnswer: ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
  },
  decision: {
    goodFor: ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
    lessIdealFor: ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
    mainFriction: ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
  },
  story: {
    headline: ['bpo-claim-skill-class', 'bpo-claim-material-cycle'],
    pullLine: ['bpo-claim-skill-class', 'bpo-claim-material-cycle', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
    aftertaste: ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
  },
  routeDraft: {
    title: ['bpo-claim-skill-class', 'bpo-claim-synthesis'],
    mapNote: ['bpo-claim-synthesis'],
    arrival: ['bpo-claim-synthesis'],
    timing: ['bpo-claim-current-programme', 'bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-synthesis'],
    friction: ['bpo-claim-skill-class', 'bpo-claim-current-learning', 'bpo-claim-study-voices', 'bpo-claim-synthesis'],
  },
})
specs.push(makeResearchSpec({ locale: { id: ids.bpo, rank: 48, slug: 'bang-po', nameTh: 'บางโพ', nameEn: 'Bang Po' }, aliases: ['บางโพ', 'ถนนสายไม้บางโพ', 'Bang Po', 'Bang Pho Wood Street'], semanticFeature: 'wood-working district read through material cycles, skill transmission and workplace rights', sameNameConfusions: ['Bang Pho station, junction, district label and wood street are not one visitor entity.', 'Programme activity does not prove every shop or class operates.', 'A prototype is not an impact evaluation.'], entityStatus: 'resolved_wood_street_story_current_operators_access_and_route_unverified', entityEvidence: ['bpo-src-bma-economic', 'bpo-src-chula-class', 'bpo-src-participation-study'], sources: bpoSources, candidates: bpoCandidates, claims: bpoClaims, conflicts: [{ conflictId: 'bpo-conflict-prototype-outcome', topic: 'programme prototype versus independently measured impact', positions: [{ sourceIds: ['bpo-src-cea'], statement: 'CEA describes a circular sawdust prototype and challenge.' }, { sourceIds: ['bpo-src-participation-study'], statement: 'A separate study records bounded pollution, parking and preservation concerns.' }], resolution: 'Attribute the prototype to the programme and publish no environmental or income outcome.', status: 'resolved_with_cap' }, { conflictId: 'bpo-conflict-visit-access', topic: 'learning evidence versus public access', positions: [{ sourceIds: ['bpo-src-chula-class', 'bpo-src-thaipbs-current'], statement: 'Dated projects show practitioners teaching and learners making.' }, { sourceIds: ['bpo-src-mrta'], statement: 'Station information does not establish a wood-street path or workshop permission.' }], resolution: 'Tell the skill-transmission story but offer no drop-in class, route or workshop access.', status: 'omit_pending_operator_and_field_check' }], prewriting: bpoPrewriting, failedGateCodes: ['CURRENT_OPERATOR_SET_UNVERIFIED', 'WORKSHOP_PERMISSION_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CURRENT_CLASS_SCHEDULE_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'], documentedDowngrades: ['zero route anchors', 'no duration', 'no itinerary CTA', 'no current shop count', 'no price/best claim', 'no selected hero'], unresolvedGaps: ['current operator and workshop permission', 'MRT-to-wood-street path and return', 'dust/noise/PPE and delivery conditions', 'toilets, shade and rest', 'current consent-aware media and worker/community review'], boundaryIssues: ['Station, junction and wider Bang Sue references must not be substituted for the wood-street story; future anchors need exact coordinates and steward confirmation.'], media: [], mediaSelectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_after_prior_seed_contract_failure', priorHeroDisposition: 'withheld_after_revalidation', failedGates: ['exact_source_page_not_retained_in_current_rebuild', 'exact_original_not_reopened_in_current_rebuild', 'camera_location_and_boundary_containment_not_revalidated', 'crop_privacy_currentness_and_story_fit_material_skill_not_revalidated'], note: 'The baseline seed MRT_Bang_Pho_-_Chao_Phraya_river_-_Panoramic_view_from_exit_1.jpg has no matching current ledger or pilot-cache row. The current search opened only a Commons category whose thumbnails were rejected as non-file evidence, so the prior exact source page, original, camera location, crop, privacy and currentness checks fail; an arrival panorama also cannot carry the selected material and skill story.' }, mediaNote: 'media_gap: no exact image passed file-level rights, coordinate, privacy, currentness and material-skill story fit together.', reviewNotes: ['Keep every study voice within its sample.', 'Attribute the sawdust prototype to CEA and publish no outcome.', 'Treat workshops as workplaces with separate permission.', 'No current shop count, universal hours, ranking or drop-in class.'], receipts: [...standardPlatformReceipts('บางโพ ถนนสายไม้ Bang Pho Wood Street', { googleAccess: 'opened_results', googleResults: [rejected('https://www.google.com/maps/search/?api=1&query=Bang%20Pho%20Wood%20Street', 'rejected_wrong_or_unstable_geocoding', 'Discovery only; no governed entrance, shop set or path retained.')], google: 'Map search could not define the wood-street entity or current operators.', wongnai: 'No result added a governed material/skill fact.', youtubeAccess: 'opened_results', youtubeResults: [rejected('https://www.youtube.com/results?search_query=%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%AA%E0%B8%B2%E0%B8%A2%E0%B9%84%E0%B9%89%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B9%82%E0%B8%9E+2569', 'rejected_unverifiable_claim', 'Search results were discovery only; exact governed episode evidence is separately retained from Thai PBS.')], youtube: 'General video search was excluded; the broadcaster page governs the one retained episode.' }), platformReceipt({ label: 'Bang Pho wood learning current episode', platform: 'Thai PBS', channel: 'news', accessOutcome: 'opened_results', results: [{ url: 'https://www.thaipbs.or.th/program/SornSilp/episodes/115917', disposition: 'selected_source', sourceId: 'bpo-src-thaipbs-current', candidateIds: ['bpo-cand-7'], claimIds: ['bpo-claim-current-learning', 'bpo-claim-synthesis'] }], outcome: 'One dated broadcaster observation retained with participant and access caps.', roundId: 'R2' }), platformReceipt({ label: 'Bang Pho furniture question', platform: 'Reddit', channel: 'public_social_ugc', accessOutcome: 'opened_results', results: [{ url: 'https://www.reddit.com/r/Bangkok/comments/1tsrzy2/cant_find_an_office_desk_in_bkk/', disposition: 'selected_source', sourceId: 'bpo-src-reddit', candidateIds: [], claimIds: [] }], outcome: 'Retained only as current audience vocabulary and question generation.', roundId: 'R3' }), platformReceipt({ label: 'Bang Pho wood street category', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/Category:Khet_Bang_Sue', 'rejected_unverifiable_claim', 'A category and thumbnails are not exact file rights, coordinates, privacy or story-fit evidence.')], outcome: 'No hero selected.', roundId: 'R4.5' })], publicData: { primaryAudienceTh: ['คนสนใจวัสดุ งานออกแบบ การถ่ายทอดทักษะ หรือผู้ซื้อมีจุดหมาย', 'คนไม่ใช้รถ คนมาเอง และผู้ที่ต้องรู้ว่าสิทธิ์เข้า ฝุ่น/เสียง และทางกลับยังไม่ยืนยัน'], mappedClaimIds: bpoClaims.map((row) => row.claimId), routeCandidateIds: [], modules: bpoModules, limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลา เพราะผู้ดำเนินการ สิทธิ์เข้า ทางจาก MRT และขากลับยังไม่ครบ', 'ต้นแบบขี้เลื่อยเป็นคำอธิบายของโครงการ ไม่ใช่ผลกระทบอิสระ', 'งานวิจัยปี 2567 ใช้ตามกลุ่มตัวอย่าง และกิจกรรม/คลาสที่พบมีวันที่', 'ไม่มีภาพจนกว่าจะมีไฟล์ตรงเรื่องที่ผ่านสิทธิ์ พิกัด บุคคล ความสด และความยินยอม'], quality: quality({ strengthsTh: ['มีหลักฐานสดปี 2569 จากเมือง ผู้จัด และผู้แพร่ภาพ', 'มีหลักฐานแยกเรื่องวัสดุ การเรียนรู้ และข้อกังวล', 'แกนเรื่องมีวัตถุ การกระทำ และ agency เฉพาะบางโพ', 'ให้กติกาเข้าใกล้ที่ทำงานโดยไม่โรแมนติกแรงงาน'], gaps: [sourceGap('operator_permission', 'ยังไม่ยืนยันผู้ดำเนินการและสิทธิ์เข้า/ถ่าย', 'อาจรบกวนหรือสร้างคำชวนที่ใช้ไม่ได้', 'คำตอบผู้ดูแลรายจุด'), sourceGap('last_mile_return', 'ทางจาก MRT และขากลับยังไม่ตรวจ', 'อาจไม่เหมาะกับคนไม่ใช้รถหรือข้อจำกัดการเดิน', 'สำรวจต่อเนื่องทั้งสองทิศ'), sourceGap('working_conditions', 'ฝุ่น เสียง PPE รถส่งของ ห้องน้ำ และจุดพักยังไม่ตรวจตามเวลา', 'อาจไม่สบายหรือรบกวนงาน', 'ภาคสนามหลายช่วงพร้อมผู้ใช้พื้นที่'), sourceGap('current_media_voice', 'ยังไม่มีภาพและเสียงคนทำงานที่ยินยอมสำหรับเรื่องนี้', 'เรื่องอาจพึ่งมุมสถาบันมากไป', 'ภาพ/สัมภาษณ์แบบมี consent และสิทธิ์ใช้')], nextActionsTh: ['ยืนยันผู้ดูแลและสิทธิ์รายจุด', 'เดินช่วงสุดท้ายและขากลับร่วมกับผู้ใช้มีข้อจำกัด', 'เก็บภาพและเสียงคนทำงานแบบยินยอมพร้อมบรรณาธิการอิสระทบทวน'] }) } }))

{
  const bpoPublic = specs.at(-1).public
  const modules = bpoPublic.modules
  bpoPublic.readerSourceCardIds = c9ReaderSourceCardIds[ids.bpo]
  modules.scopeNote = 'บางโพเชื่อมวงจรวัสดุ การถ่ายทอดทักษะ เสียงจากกลุ่มตัวอย่าง และกิจกรรมตามวันที่เข้าด้วยกัน โดยให้คนทำงานเป็นผู้กำหนดจังหวะและสิทธิ์เข้า; ร้าน คลาส และผลกระทบเปลี่ยนตามผู้ดำเนินการและวันที่ จึงควรเช็กกับเจ้าของก่อนมา'
  modules.story.paragraphs[1].text += ' สิ่งที่ควรสังเกตจึงเป็นการส่งต่อระหว่างผู้เรียนกับช่าง และวันที่ของแต่ละกิจกรรมซึ่งไม่ควรถูกเล่าเป็นคลาสประจำ'
  modules.story.paragraphs[2].text = 'กรุงเทพมหานครบันทึกกิจกรรมบนถนนสายไม้ในเดือนมีนาคมและงาน Bangpho City Walk วันที่ 13 มิถุนายน 2569 ขณะที่บทความวิชาการและโครงการมหาวิทยาลัยอธิบายการเปลี่ยนจากบริบทริมน้ำสู่ย่านไม้และภาษาใหม่ของคนรุ่นใหม่ ทั้งหมดเป็นชั้นเวลา ไม่ใช่รายชื่อร้านที่เปิดวันนี้'
  modules.story.honestNote = 'ต้นแบบขี้เลื่อยเป็นคำอธิบายของผู้จัด ข้อกังวลในงานศึกษามาจากกลุ่มตัวอย่าง และคลาสกับกิจกรรมที่กล่าวถึงมีวันที่เฉพาะ ไม่ใช่บริการรายวัน'
  modules.routeDraft.mapNoteCitationPlacement = 'route_option'
  modules.routeDraft.mapNote = 'ขอบเขตอ้างอิงด้านล่างไม่ได้หมายความว่าโรงไม้หรือประตูใดเปิดให้สาธารณะเข้า'
  modules.routeDraft.arrival = 'อย่าถือว่าสถานีบางโพมีทางเดินต่อเนื่องถึงถนนสายไม้; ตรวจทางขาไป จุดข้าม และขากลับแยกกันก่อนออกเดินทาง'
  modules.faqDrafts[1].a = 'หลักสูตรที่กล่าวถึงเกิดในปี 2567 และรายการอีกชุดออกอากาศในปี 2569; ทั้งสองไม่ใช่ตารางคลาสปัจจุบัน'
  modules.faqDrafts[2].a = 'CEA อธิบายว่างานนี้เป็นต้นแบบ แต่ยังไม่มีการประเมินอิสระว่าลดขยะได้เท่าใด'
  modules.faqDrafts[3].a = 'สถานีบางโพมีทางออกที่ระบุชื่อ แต่ยังไม่มีทางเท้า จุดข้าม และขากลับถึงถนนสายไม้ที่แนะนำได้'
  bpoPublic.limitationsTh = ['ยังไม่มีเส้นทางหรือระยะเวลาที่แนะนำได้', 'ต้นแบบขี้เลื่อยยังไม่มีผลกระทบที่วัดโดยอิสระ', 'ข้อกังวลในงานศึกษาปี 2567 เป็นเสียงของกลุ่มตัวอย่าง และคลาสกับกิจกรรมที่กล่าวถึงมีวันที่เฉพาะ', 'ยังไม่มีภาพปัจจุบันที่เป็นตัวแทนของเรื่องวัสดุ ทักษะ และคนทำงานอย่างเหมาะสม']
}

// Rama 3-West ---------------------------------------------------------------
const r3wSources = [
  source({ id: 'r3w-src-budget', url: 'https://budget.bangkok.go.th/main/upload/2568/10/69014.pdf', title: 'เอกสารงบประมาณโครงการปรับปรุงผิวจราจรถนนพระรามที่ 3', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official FY2026–2027 budget/project scope', locator: 'Rama III road-surface project from Thanon Tok to Chuea Phloeng across named districts', geographic: 'long road-project corridor', temporal: 'budgeted 2026–2027; exact current work status requires reopening', group: 'bma_budget_public_works', caps: ['budgeted_corridor_project'], supports: ['a dynamic road-work clue along a long corridor'], limitations: ['does not define West or current work at every point'] }),
  source({ id: 'r3w-src-yannawa', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=61658&r=site%2Fprojectview', title: 'ระเบียนติดตามโครงการเขตยานนาวา', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated district project monitoring', locator: '2026 maintenance points in the wider Rama III area', geographic: 'project points in Yan Nawa', temporal: 'dated 2026 record', group: 'bma_yannawa_monitor', caps: ['dated_project_point'], supports: ['wider-area maintenance signals'], limitations: ['not whole-frame pavement or identity evidence'] }),
  source({ id: 'r3w-src-lighting', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=12935&r=site%2Fprojectview', title: 'โครงการไฟส่องสว่างบริเวณพระราม 3 ซอย 53', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated lighting project record', locator: '2024–2025 works around Rama III Soi 53', geographic: 'one lighting project area', temporal: 'dated 2024–2025; current function excluded', group: 'bma_lighting_project', caps: ['dated_lighting_work'], supports: ['one area received dated lighting work'], limitations: ['not proof of continuous current lighting or safety'] }),
  source({ id: 'r3w-src-bangkholaem', url: 'https://webportal.bangkok.go.th/bangkholaem/page/sub/15482/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C-%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%95%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%86/6/info/428841/', title: 'การดำเนินงานบริเวณคลองบางโคล่วัด', publisher: 'สำนักงานเขตบางคอแหลม', channel: 'official_web', grade: 'A', authority: 'dated district point-work record', locator: 'named canal intervention and date', geographic: 'one canal/work point', temporal: 'dated action; present drainage and flood conditions excluded', group: 'bang_kho_laem_district', caps: ['dated_point_work'], supports: ['one local intervention clue'], limitations: ['not whole-area drainage or flood proof'] }),
  source({ id: 'r3w-src-brt', url: 'https://btsapp1.bts.co.th/website/brt/routemap.html', title: 'สถานีที่ให้บริการ / BRT Station', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator BRT station-service list', locator: 'station selector lists Nararam 3 (B5) and Rama III Bridge (B11) among B1–B12', geographic: 'named BRT stations only', temporal: 'reopened 2026-08-10; not a same-day service, entrance or accessibility check', group: 'bts_brt_operator', caps: ['named_operator_station_list'], supports: ['operator lists two BRT stations whose names refer to Rama III'], limitations: ['does not define Rama 3-West, document same-day operation, identify exact entrances or establish a continuous step-free final mile and return'] }),
]
const r3wClaims = [
  claim({ id: 'r3w-claim-corridor-grain', wording: 'เอกสารกรุงเทพมหานครใช้ถนนพระรามที่ 3 เป็นแนวโครงการยาวข้ามหลายบริบท แต่ไม่มีชิ้นใดในชุดนี้นิยามสถานที่สาธารณะชื่อ “พระราม 3-ตะวันตก”', type: 'entity_grain_gap', risk: 'high', support: [direct('r3w-src-budget', 'long project scope'), direct('r3w-src-yannawa', 'district project points')], grain: 'corridor and project records', cap: 'documents broader grains; not an entity definition' }),
  claim({ id: 'r3w-claim-roadwork-cap', wording: 'เอกสารงบประมาณวางโครงการผิวจราจรถนนพระรามที่ 3 ช่วงถนนตกถึงเชื้อเพลิงในปี 2569–2570 จึงเป็นเบาะแสความเปลี่ยนแปลง ไม่ใช่คำยืนยันว่างานกำลังเกิดทุกจุดวันนี้', type: 'budgeted_roadwork', risk: 'high', support: [direct('r3w-src-budget', 'budget years and corridor')], grain: 'long road-project scope', cap: 'budget/project clue only' }),
  claim({ id: 'r3w-claim-lighting-cap', wording: 'โครงการไฟบริเวณพระราม 3 ซอย 53 มีวันที่ปี 2567–2568 แต่ไม่รองรับคำว่าแสงต่อเนื่องหรือปลอดภัยในเวลากลางคืนปัจจุบัน', type: 'dated_lighting_cap', risk: 'high', support: [direct('r3w-src-lighting', 'dated project record')], grain: 'one lighting project', cap: 'dated work; no current safety claim' }),
  claim({ id: 'r3w-claim-canal-cap', wording: 'การดำเนินงานของเขตบริเวณคลองบางโคล่วัดเป็นหลักฐานเฉพาะจุดตามวัน ไม่ควรขยายเป็นข้อสรุปเรื่องระบายน้ำ น้ำขัง หรือน้ำท่วมทั้งพระราม 3-ตะวันตก', type: 'dated_drainage_point', risk: 'high', support: [direct('r3w-src-bangkholaem', 'dated local intervention')], grain: 'one local intervention point', cap: 'no area-wide drainage or flood claim' }),
  claim({ id: 'r3w-claim-brt-cap', wording: 'หน้าสถานีที่ให้บริการของผู้ให้บริการระบุสถานีนราราม 3 และสถานีสะพานพระราม 3 ในรายชื่อ BRT แต่ไม่ได้กำหนดว่าสถานีใดเป็นประตูของคำว่า “ตะวันตก” หรือแสดงทางต่อและขากลับไร้ขั้นตลอดช่วง', type: 'station_list_identity_cap', risk: 'high', support: [direct('r3w-src-brt', 'station selector entries B5 and B11')], grain: 'operator station-service list', cap: 'named stations only; no same-day service, final-mile or accessibility guarantee' }),
  claim({ id: 'r3w-claim-synthesis', wording: 'หลักฐานตอนนี้พอชี้ว่าพระราม 3 เป็นแนวยาวที่มีงานถนน โครงการจุด คลอง และ BRT หลาย grain แต่ยังไม่พอเลือกตัวตน จุดแวะ ทางข้าม หรือแผนกลับของพระราม 3-ตะวันตก', type: 'field_verification_synthesis', risk: 'high', support: [direct('r3w-src-budget', 'corridor project', 'synthesis'), direct('r3w-src-yannawa', 'project points', 'synthesis'), direct('r3w-src-bangkholaem', 'canal point', 'synthesis'), direct('r3w-src-brt', 'named BRT station list', 'synthesis')], grain: 'opened evidence set', cap: 'verification agenda only' }),
]
specs.push(fieldSpec({
  locale: { id: ids.r3w, rank: 49, slug: 'rama-3-west', nameTh: 'พระราม 3-ตะวันตก', nameEn: 'Rama 3-West' }, aliases: ['พระราม 3-ตะวันตก', 'พระรามสามฝั่งตะวันตก', 'Rama 3-West', 'Rama III West'], semanticFeature: 'unresolved west-side product label over a long road, district projects, canals and transit stations', sameNameConfusions: ['Rama III Road, roadwork limits, station names, districts and riverside subareas are not one west-side place.', 'A lighting project does not prove current night safety.', 'BRT network context does not establish a final mile or return.'], sources: r3wSources, claims: r3wClaims, receipts: [...standardPlatformReceipts('พระราม 3-ตะวันตก Rama 3-West', { google: 'Exact-label search did not resolve a governed entity, threshold or continuous return.', wongnai: 'Commercial results around towers and malls could not define the directional place.', youtube: 'No exact governed field observation defined the west-side cell.' }), platformReceipt({ label: 'พระราม 3-ตะวันตก exact authority name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authority source defined the west-side label or endpoints.', roundId: 'R1' }), platformReceipt({ label: 'Rama 3 West local naming', platform: 'community and archive search', channel: 'community_web', accessOutcome: 'no_results', outcome: 'No locally governed record established public use of the directional label.', roundId: 'R2' })], truth: 'พระราม 3-ตะวันตกยังเป็นคำตัดแนวยาวที่ไม่มีจุดเริ่ม จุดจบ หรือประตูสาธารณะยืนยัน', counterTruth: 'ถนน แม่น้ำ BRT และอาคารสูงที่มองเห็นร่วมกันไม่ได้แปลว่าเดินเชื่อมกันหรือเป็นประสบการณ์เดียว', primaryReader: 'คนไม่ใช้รถหรือคนที่ต้องตัดสินใจบนแนวถนนยาว ซึ่งต้องรู้ว่าชื่อทิศ สถานี และทางกลับยังไม่ถูกเชื่อมด้วยหลักฐาน', tasks: ['สืบว่าตะวันตกหมายถึงช่วงถนน ฝั่งแม่น้ำ หรือพื้นที่ใดและใครใช้ชื่อนี้', 'แยกเขต แขวง ชุมชน คลอง โครงสร้างทางด่วน และฝั่งถนนที่ไม่ควรรวมกัน', 'ยืนยัน BRT รถ เรือ หรือบริการอื่นพร้อมจุดขึ้นลงและขากลับปัจจุบัน', 'ตรวจทางข้าม ทางเท้า ทางลาด ร่มเงา น้ำขัง งานถนน ห้องน้ำ แสง และทางยุติ'], failedGateCodes: ['PRODUCT_LABEL_GRAIN_UNRESOLVED', 'ZERO_ITINERARY_READY_ANCHORS', 'CURRENT_ROADWORK_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED', 'CURRENT_TRANSIT_AND_RETURN_UNVERIFIED'], unresolvedGaps: ['label endpoints and public use', 'district/road/river-side relations', 'current works and legal crossings', 'transit and return', 'continuous comfort and public anchors'], boundaryIssues: ['Reference geometry cannot choose one identity for a long corridor or make West a public name.'], knownNowTh: r3wClaims.map((row) => row.publicWording), questionsTh: ['ตะวันตกของช่วงถนนหรือจุดอ้างอิงใด และใครใช้ชื่อนี้', 'ถนน คลอง ทางด่วน หรือแม่น้ำแบ่งประสบการณ์ตรงไหน', 'BRT รถ หรือเรือใดทำงานจริง และขากลับอยู่ที่ใด', 'ทางข้าม ทางเท้า ทางลาด ร่มเงา น้ำขัง งานถนน ห้องน้ำ แสง และทางยุติเป็นอย่างไร'], safeUseTh: ['ใช้เป็นวาระตรวจชื่อ แนวถนน และการกลับเท่านั้น', 'อย่าใช้โครงการหนึ่งจุดสรุปสภาพทั้งแนว', 'อย่าเรียกไฟส่องสว่างว่าความปลอดภัยหรือ BRT ว่าทางต่อเนื่อง', 'ไม่เลือกจุดแวะหรือภาพแทนจนกว่าตัวตนและทางจะชัด'], nextActionTh: 'กำหนดปลายทั้งสองของชื่อกับผู้ใช้พื้นที่ก่อน แล้วตรวจจุดข้าม ขนส่ง และขากลับหลายช่วงเวลา', strengthsTh: ['แยกแนวถนน โครงการจุด คลอง และเครือข่ายขนส่งออกจากกัน', 'วางสถานะงานเมืองกับวันที่ข้างความไม่แน่นอน', 'คงศูนย์เส้นทาง ระยะเวลา และภาพ'], sourceGaps: [sourceGap('label_endpoints', 'ชื่อและปลายตะวันตกยังไม่ยืนยัน', 'อาจรวมหลายพื้นที่ที่ไม่ต่อกัน', 'ต้นทางชื่อและการตรวจผู้ใช้หลายบทบาท'), sourceGap('current_works_crossings', 'งานถนนและทางข้ามปัจจุบันยังไม่ตรวจ', 'แผนอาจเปลี่ยนหรือใช้ไม่ได้', 'สำรวจภาคสนามหลายเวลา'), sourceGap('transit_return', 'ขนส่งและขากลับยังไม่ยืนยัน', 'คนไม่ใช้รถอาจติดค้าง', 'ผู้ให้บริการและการทดลองขาไปกลับ')], english: { claims: {
    'r3w-claim-corridor-grain': 'BMA records use Rama III Road as a long project corridor across several contexts, but none in this set defines a public place called “Rama 3-West.”',
    'r3w-claim-roadwork-cap': 'A budget document places a Rama III road-surface project from Thanon Tok to Chuea Phloeng in 2026–2027. It is a change clue, not proof of work at every point today.',
    'r3w-claim-lighting-cap': 'A lighting project around Rama III Soi 53 is dated 2024–2025. It cannot establish continuous current lighting or night-time safety.',
    'r3w-claim-canal-cap': 'The Bang Kho Laem intervention at Khlong Bang Khlo Wat is a dated point record, not proof of drainage, ponding or flood conditions across Rama 3-West.',
    'r3w-claim-brt-cap': 'The operator’s BRT station page lists Nararam 3 and Rama III Bridge, but does not identify either as the gateway to “West” or document a continuously step-free final mile and return.',
    'r3w-claim-synthesis': 'The evidence shows a long corridor with roadwork, point projects, canals and BRT at several grains, but cannot yet support an identity, stop, crossing or return plan for Rama 3-West.',
  }, pack: { label: '“Rama 3-West” remains an unresolved slice of a long corridor.', reason: 'Road, river, district-project and BRT records do not define one public place or connected experience.', knownTitle: 'What the opened records safely establish', questionTitle: 'What must be resolved on site', safeTitle: 'Safe use now', questions: ['West of which road stretch or reference point, and who uses the name?', 'Where do the road, canals, expressway structures or river split the experience?', 'Which BRT, bus or boat services operate, and where is the return?', 'How do crossings, pavements, ramps, shade, ponding, roadwork, toilets, lighting and an early exit work?'], safeUse: ['Use this as a naming, corridor and return agenda only.', 'Do not generalise one project point to the whole corridor.', 'Do not turn lighting work into a safety claim or BRT into a continuous final mile.', 'Select no stops or media until the identity and path are resolved.'], nextAction: 'Define both ends of the name with regular users, then test crossings, transport and return at more than one time.' } },
}))

// English source-limited reader editions ------------------------------------
registerC7EnglishDefinition(ids.swt, {
  claims: {
    'swt-claim-trade-form': 'A 2025 study describes Song Wat Road (ถนนทรงวาด) through mixed residential-commercial buildings, warehouses and its historical river-trade relation. Those findings remain within the study’s frame.',
    'swt-claim-shared-space': 'The same study finds that creative-district transition may affect quality of life and shared-space use between visitors and people in the area. It recommends long-term spatial management rather than claiming that revitalisation benefits everyone.',
    'swt-claim-old-new': 'An August 2025 Ministry of Commerce report records a meeting with older operators, newer operators and a Made in Song Wat representative. “Harmonious” coexistence remains promotional language with a speaker.',
    'swt-claim-event-date': 'Awakening Song Wat 2025 ran from 8–17 August 2025, 17:00–23:00, and has ended. Those hours are not current night-time visiting hours.',
    'swt-claim-current-view': 'A CNA report dated 8 July 2026 observes shophouses, working fronts, newer businesses, motorcycles and narrow walking space together. It is one reporter’s observation, not every stretch or day.',
    'swt-claim-ugc-conflict': 'Two independent 2026 features select different speakers and places. Their contrast shows there is no single street-wide view and says nothing certain about whether a venue will be open.',
    'swt-claim-synthesis': 'Song Wat is a working trade road where workers, worshippers, residents, deliveries and visitors share constrained space—not a café set. This page does not yet offer an end-to-end circuit.',
  },
  reader: {
    scopeNote: 'Song Wat (ทรงวาด) brings together commercial form, shared space, several generations of operators, an ended event and different current voices. No café circuit or pier/MRT route is offered.',
    truthStatement: 'Song Wat (ทรงวาด) gains weight when an old trade road and newer businesses are seen sharing constrained space with several kinds of life.',
    quickAnswer: 'Good for readers interested in trade and urban change who can avoid obstructing work; poor for anyone needing a quiet, cool, step-free path or a complete set of open venues.',
    goodFor: 'Urban readers, designers and trade-history learners willing to look at the tensions of shared space.',
    lessIdealFor: 'Anyone seeking a timed café circuit, wide pavements, quiet conditions or a fully described continuous route.',
    friction: 'No continuous route from MRT or pier to the road and back is offered; crossings, deliveries, heat, toilets and river-edge conditions should be checked close to travel.',
    headline: 'Song Wat: one road, several rhythms',
    pullLine: 'Its charm lies less in choosing old or new than in noticing who shares the road and who should pass first.',
    paragraphs: [
      { text: 'Song Wat Road (ถนนทรงวาด) begins with warehouses and mixed residential-commercial buildings tied to river trade; in a July 2026 report, working shopfronts, newer businesses, motorcycles and narrow walking space still share the frame.', claimIds: ['swt-claim-trade-form', 'swt-claim-current-view'] },
      { text: 'Its narrow road is not empty space but a shared surface for workers, worshippers, residents, deliveries and visitors. The useful first move is to keep passages clear and ask before photographing—not to complete a venue list. Working doors, passing carts and the need to yield are immediate signals for whether to stay or end the walk.', claimIds: ['swt-claim-shared-space', 'swt-claim-synthesis'] },
      { text: 'A promotional visit, an ended light festival and two 2026 features each have their own dates and speakers. Together they describe change without becoming one street-wide voice.', claimIds: ['swt-claim-old-new', 'swt-claim-event-date', 'swt-claim-ugc-conflict'] },
    ],
    chapters: [{ chapterId: 'swt-scene-form', kicker: 'A road that worked with the river', title: 'Read the warehouses before the new shop signs', claimIds: ['swt-claim-trade-form', 'swt-claim-current-view'] }, { chapterId: 'swt-scene-sharing', kicker: 'Shared does not mean empty', title: 'A narrow road carries several rights and jobs', claimIds: ['swt-claim-shared-space', 'swt-claim-synthesis'], respectNote: 'Keep delivery paths and doors clear, and ask before photographing people, work or rites.' }, { chapterId: 'swt-scene-change', kicker: 'Popularity has dates and speakers', title: 'Keep programmes, festivals and user voices separate', claimIds: ['swt-claim-old-new', 'swt-claim-event-date', 'swt-claim-ugc-conflict'] }],
    honestNote: 'The study covers a defined area, the ministry’s campaign language belongs to its speaker, the festival ended on 17 August 2025, and two 2026 features present different selections of people and places.',
    aftertaste: 'If warehouses, newer shops, deliveries and faith spaces no longer look like one backdrop, you have read Song Wat more deeply than a venue list.',
    route: { title: 'No circuit is offered until narrow passages, crossings and the return can be checked together', mapNote: 'The reference boundary does not mean that any door or path is open to the public.', arrival: 'Nearby transit points are discovery context only; no continuous final mile and return is offered.', timing: 'No duration is offered because openings, delivery rhythms, heat and return can change.' },
    faqs: [
      ['Weekday or weekend?', 'Recent accounts do not agree; check each intended venue and keep the plan short.', ['swt-claim-current-view', 'swt-claim-ugc-conflict']],
      ['Is there a night light festival?', 'The event found for this page ran from 8–17 August 2025 and has ended.', ['swt-claim-event-date']],
      ['Can I walk from MRT or the pier?', 'No continuous final mile and return is offered here; check both legs separately.', ['swt-claim-synthesis']],
      ['May I photograph warehouses, shops and faith spaces?', 'Each space has its own steward; read rules and ask before photographing people, work, rites or interiors.', ['swt-claim-shared-space', 'swt-claim-synthesis']],
    ],
    limitations: ['No route or duration is offered.', 'Study findings cover their stated area, ministry wording stays attributed, and the two independent features offer selected views.', 'The 2025 light festival has ended.', 'No representative current image is available.'],
  },
}, c9ReaderSurfaces.swt)

registerC7EnglishDefinition(ids.bpo, {
  claims: {
    'bpo-claim-current-programme': 'BMA records visits to Bang Pho wood street in March 2026 and a Bangpho City Walk event on 13 June 2026. These are dated activities, not a permanent timetable, and they do not describe the effect on every business.',
    'bpo-claim-skill-class': 'A 2024 Chulalongkorn University (จุฬาลงกรณ์มหาวิทยาลัย) report describes a course using an old warehouse and Bang Pho practitioners teaching alongside design fundamentals. It is a dated project, not a daily drop-in class.',
    'bpo-claim-material-cycle': 'CEA describes the Made in Bangpho 2026 programme in Bang Pho (บางโพ) and its sawdust prototype as a circular-material experiment. The prototype raises a design question, but its waste and income effects have not been independently measured.',
    'bpo-claim-current-learning': 'A Thai PBS (ไทยพีบีเอส) programme dated 5 July 2026 records one set of learners exploring material, furniture and hands-on table/chair making with a practitioner. It does not establish area-wide teaching.',
    'bpo-claim-study-voices': 'Participants in a 2024 study raised pollution, parking and craft-preservation concerns. Those concerns belong to the stated sample, not everyone in Bang Pho.',
    'bpo-claim-change': 'A 2025 academic article frames change from riverfront context to a timber district, while a 2026 university project shows a newer generation testing different language for the place. Neither is a current shop register.',
    'bpo-claim-synthesis': 'Bang Pho connects material cycles, skill transmission and workplace rights—from sawdust to a classroom—rather than serving as a decorative street. This page does not offer an MRT-to-woodshop route and return.',
  },
  reader: {
    scopeNote: 'Bang Pho (บางโพ) connects material cycles, skill transmission, a bounded study sample and dated 2026 activities while leaving workers in control of access. Shops, classes and outcomes are not promised.',
    truthStatement: 'Bang Pho (บางโพ) gains weight when material, skill and workers remain in one story while retaining control over access.',
    quickAnswer: 'Good for material learners and purposeful buyers who ask before entering and follow dust/noise rules; poor for a café stroll, a fully described step-free path or an immediate drop-in class.',
    goodFor: 'Designers, material learners and purposeful buyers willing to respect working production space and verify each operator.',
    lessIdealFor: 'Anyone seeking a quiet dust-free stroll, close-up worker photography or a fully described MRT approach.',
    friction: 'No single current description covers operators, entry permission, dust, noise, deliveries, the MRT approach, crossings, toilets, rest and return.',
    headline: 'Bang Pho: from sawdust to a wood-learning room',
    pullLine: 'Following the material cycle begins by remembering that every offcut, tool and lesson has working people behind it.',
    paragraphs: [
      { text: 'Start with sawdust. Made in Bangpho 2026 in Bang Pho (บางโพ) treated it as a circular-material experiment, while a separate study sample kept dust, parking and craft-preservation concerns in view.', claimIds: ['bpo-claim-material-cycle', 'bpo-claim-study-voices'] },
      { text: 'From an old warehouse to a learning room, Bang Pho practitioners have taught alongside design fundamentals; a July 2026 programme follows one group making a table and chair. The story is skill moving between hands, not workers posed as scenery. Notice the exchange between learner and practitioner, and keep each activity tied to its date rather than treating it as a daily class.', claimIds: ['bpo-claim-skill-class', 'bpo-claim-current-learning'] },
      { text: 'Municipal activities, academic interpretation and newer communication projects each belong to a date and an actor. They offer layers of change, not a register of shops open today.', claimIds: ['bpo-claim-current-programme', 'bpo-claim-change', 'bpo-claim-synthesis'] },
    ],
    chapters: [{ chapterId: 'bpo-scene-material', kicker: 'An offcut becomes a question', title: 'Sawdust is not yet a green outcome', claimIds: ['bpo-claim-material-cycle', 'bpo-claim-study-voices'] }, { chapterId: 'bpo-scene-skill', kicker: 'Transmission has actors', title: 'When a warehouse became a classroom and a craftsperson taught', claimIds: ['bpo-claim-skill-class', 'bpo-claim-current-learning'], respectNote: 'Ask before entering, keep deliveries clear and never request that someone stop work to demonstrate or pose.' }, { chapterId: 'bpo-scene-change', kicker: 'The place still negotiates its language', title: 'Activities and communication have dates', claimIds: ['bpo-claim-current-programme', 'bpo-claim-change', 'bpo-claim-synthesis'] }],
    honestNote: 'The sawdust work comes from the programme’s own description, the concerns belong to a bounded study sample, and every class or activity mentioned has a specific date rather than a daily schedule.',
    aftertaste: 'Bang Pho may stay with you not because of how many shops it has, but because you noticed how skill moves from one hand to another.',
    route: { title: 'No woodshop route is offered until stewards, entry rights, the MRT approach and return are known together', mapNote: 'The reference boundary does not mean a workshop or factory door is open to the public.', arrival: 'Do not assume Bang Pho station (สถานีบางโพ) has a continuous path to the wood street; check the outward leg, crossings and return separately.', timing: 'No duration is offered because opening, participation, dust, noise and delivery rhythms change.' },
    faqs: [
      ['Can I simply watch craftspeople work?', 'Not automatically. A workshop is a workplace and needs a steward’s permission for entry, photography or participation.', ['bpo-claim-skill-class', 'bpo-claim-synthesis']],
      ['Are classes offered every day?', 'The course described took place in 2024 and a separate programme aired in 2026; neither is a current daily schedule.', ['bpo-claim-skill-class', 'bpo-claim-current-learning']],
      ['Has the sawdust prototype reduced waste?', 'CEA describes a prototype, but no independent outcome evaluation is available.', ['bpo-claim-material-cycle']],
      ['Is the walk from Bang Pho station (สถานีบางโพ) straightforward?', 'Station information does not establish continuous pavements, crossings and the return to the wood street.', ['bpo-claim-synthesis']],
    ],
    limitations: ['No route or duration is offered.', 'The sawdust prototype has no independently measured impact.', 'The 2024 study covers its stated sample, and all classes and events mentioned are dated.', 'No representative current image is available.'],
  },
}, c9ReaderSurfaces.bpo)
