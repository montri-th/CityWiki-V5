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
import { c10ReaderSurfaces } from './wave-c10-reader-surfaces.mjs'

export const specs = []

const ids = {
  rgn: 'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4',
  raj: '8f734935-c733-45b7-98c5-821f02cb059c',
  lat: 'a15f763a-1b41-411a-83c6-fafd2e485d33',
  wac: '72f4cc35-4296-467b-9bee-f48df4f886f3',
  sl9: '71432a68-7978-4d55-9306-049d6109276e',
}

const spine = (status, thesis, supportingClaimIds, decisionRationale) => ({ status, thesis, supportingClaimIds, decisionRationale })
const hook = (status, text, className, supportingClaimIds, decisionRationale) => ({ status, text, class: className, supportingClaimIds, decisionRationale })

const sourcePrewriting = ({ prefix, truth, counterTruth, localAgency, primaryReader, claims, spines, hooks }) => ({
  placeTruth: { oneSentence: truth, strongestDetail: claims[0].publicWording, counterTruth, localAgency },
  readerContract: {
    primaryReader,
    primaryAudience: 'นักเดินทางอิสระที่อยากเข้าใจสถานที่ก่อนตัดสินใจ โดยไม่ใช้ชื่อคุ้นหรือความนิยมแทนหลักฐาน',
    secondaryAudience: 'คนไม่ใช้รถ คนมาเอง คนมีเวลาจำกัด และคนที่ต้องรู้ความเสี่ยงเรื่องทางเดินหรือทางกลับล่วงหน้า',
    decisionPromise: 'บอกตัวตน เหตุผลที่ควรสนใจ ความเหมาะและไม่เหมาะ พร้อมสิ่งที่ยังต้องตรวจ โดยไม่แต่งเส้นทาง',
    misfit: 'ไม่ใช่เช็กลิสต์ร้านดัง ไม่รับรองเวลา ความสะดวก ความเงียบ หรือทางเดินต่อเนื่อง',
  },
  routeSpine: {
    thesis: 'withheld_until_current_gate_arrival_crossings_and_return_are_verified_together',
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'not_published',
    returnLogic: 'not_published',
    mainFriction: 'current operation, full-path access and return remain unverified',
  },
  smallTrueThings: claims.slice(0, 6).map((row, index) => ({
    smallTrueThingId: `${prefix}-truth-${index + 1}`,
    text: row.publicWording,
    claimId: row.claimId,
    class: ['public_space', 'rules', 'dated_change', 'scope_boundary', 'reader_decision', 'counter_signal'][index],
    status: 'publishable_supported',
  })),
  nonTransferableSentences: claims.slice(0, 4).map((row) => row.publicWording),
  storySpines: spines.map((row, index) => ({ spineId: `${prefix}-spine-${index + 1}`, ...row })),
  hookTrials: hooks.map((row, index) => ({ hookId: `${prefix}-hook-${index + 1}`, ...row })),
})

const evidenceCandidates = ({ prefix, point, labels }) => labels.map((row, index) => candidate({
  id: `${prefix}-cand-${index + 1}`,
  name: row.name,
  basket: row.basket,
  sourceIds: row.sourceIds,
  ...point,
  storyUse: row.storyUse || 'Evidence node for a source-bounded relationship; never an itinerary stop.',
  visitorUse: row.visitorUse || 'Use only to decide what to notice, verify or avoid assuming.',
}))

const resolutionPrewriting = ({ truth, counterTruth, primaryReader, tasks, kind }) => ({
  placeTruth: {
    oneSentence: truth,
    strongestDetail: counterTruth,
    counterTruth,
    localAgency: kind === 'entity'
      ? 'ผู้ใช้ชื่อ ผู้ดูแลสถาบัน คนทำงาน ผู้อยู่อาศัย และเจ้าของกิจการต้องช่วยยืนยันว่าชื่อนี้หมายถึงอะไร'
      : 'ผู้ใช้พื้นที่ คนเดิน คนใช้รถเข็น คนทำงาน และผู้ดูแลบริการต้องเป็นผู้ยืนยันเงื่อนไขจริงก่อนเขียนคำแนะนำ',
  },
  readerContract: {
    primaryReader,
    primaryAudience: 'ผู้อ่านที่ต้องการรู้ตรง ๆ ว่าชื่อนี้ยังไม่ชัดพอสำหรับวางแผน และทีมสำรวจที่ต้องปิดช่องว่างโดยไม่เดา',
    secondaryAudience: 'ผู้ดูแลพื้นที่ ผู้ให้บริการขนส่ง ผู้ใช้รถเข็น และบรรณาธิการความปลอดภัย',
    decisionPromise: 'แยกสิ่งที่เอกสารยืนยันออกจากสิ่งที่ต้องถามและเดินตรวจจริง',
    misfit: 'ไม่ใช่หน้าแนะนำสถานที่ เส้นทาง ระยะเวลา หรือคำชวนไป',
  },
  routeSpine: {
    thesis: kind === 'entity' ? 'withheld_pending_entity_resolution' : 'withheld_pending_entity_and_end_to_end_field_verification',
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'none',
    returnLogic: 'none',
    mainFriction: 'name grain, thresholds, crossings and return remain unresolved',
  },
  smallTrueThings: [],
  nonTransferableSentences: [],
  storySpines: [],
  hookTrials: [],
  resolutionTasks: tasks,
})

const resolutionSpec = ({
  kind, locale, aliases, semanticFeature, sameNameConfusions, sources, claims, receipts,
  truth, counterTruth, primaryReader, tasks, failedGateCodes, unresolvedGaps,
  boundaryIssues, knownNowTh, questionsTh, safeUseTh, nextActionTh,
  strengthsTh, sourceGaps, english, labelClaimIds = [], reasonClaimIds = [], safeUseClaimIds = [],
}) => {
  const outputType = kind === 'entity' ? 'entity_resolution_pack' : 'field_verification_pack'
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const boundReaderRow = (text, claimIds) => ({
    text,
    claimIds: [...claimIds],
    sourceIds: [...new Set(claimIds.flatMap((claimId) => {
      const row = claimById.get(claimId)
      if (!row) throw new Error(`${locale.slug}: missing bound reader claim ${claimId}`)
      return row.support.map((support) => support.sourceId)
    }))],
    evidenceStatus: 'editorial_synthesis_from_bound_claims',
  })
  const boundKnownNowTh = knownNowTh.map((text) => {
    const matchingClaim = claims.find((row) => row.publicWording === text)
    if (!matchingClaim) throw new Error(`${locale.slug}: known reader row has no exact canonical claim`)
    return boundReaderRow(text, [matchingClaim.claimId])
  })
  const boundSafeUseTh = safeUseTh.map((text, index) => {
    const claimIds = safeUseClaimIds[index] || []
    return claimIds.length ? boundReaderRow(text, claimIds) : text
  })
  if (kind === 'entity' && (!labelClaimIds.length || !reasonClaimIds.length)) {
    throw new Error(`${locale.slug}: entity label and reason require canonical claim bindings`)
  }
  const spec = {
    normal: false,
    locale,
    aliases,
    semanticFeature,
    sameNameConfusions,
    entityStatus: kind === 'entity'
      ? 'entity_resolution_required_multiple_non_equivalent_public_grains'
      : 'field_verification_required_product_label_grain_and_continuous_use_unresolved',
    entityEvidence: sources.map((row) => row.sourceId),
    sources,
    ...makeReceiptBundle({ localeId: locale.id, sources, candidates: [], claims, receipts }),
    candidates: [],
    claims,
    claimProjectionPolicy: 'all_publishable_claims',
    conflicts: [{
      conflictId: `${locale.slug}-grain-conflict`,
      topic: 'one supplied name versus several non-equivalent public records',
      positions: sources.slice(0, 3).map((row) => ({ sourceIds: [row.sourceId], statement: `${row.publisher} uses a specific road, waterway, institution, market, project or community grain.` })),
      resolution: 'Select no anchor and require naming, threshold, path and return checks before any visitor story.',
      status: kind === 'entity' ? 'entity_resolution_required' : 'field_verification_required',
    }],
    media: [],
    prewriting: resolutionPrewriting({ truth, counterTruth, primaryReader, tasks, kind }),
    recommendedOutputType: outputType,
    failedGateCodes,
    documentedDowngrades: ['zero candidates', 'zero selected anchors', 'zero route', 'zero duration', 'zero itinerary CTA', 'zero hero', 'no inferred current rhythm'],
    unresolvedGaps,
    saturationReason: 'Exact authority, operator, platform and broader-place records were opened at result level, but documents cannot establish the intended referent, a continuous physical experience or a usable return; research saturation is not claimed.',
    boundaryIssues,
    mediaNote: 'media_gap: no image can define an unresolved place name or substitute for entity and access verification.',
    reviewNotes: ['Keep zero public anchors and zero visitor route.', 'Do not turn one road, market, institution, project or community record into the whole named place.', 'Require separate field, mobility and authority review.'],
    public: {
      primaryAudienceTh: [primaryReader, 'คนไม่ใช้รถหรือมีข้อจำกัดการเดินที่ไม่ควรถูกชวนไปด้วยเส้นทางที่ยังไม่มีหลักฐาน'],
      mappedClaimIds: claims.map((row) => row.claimId),
      publicSeed: kind === 'entity'
        ? {
            labelInDatasetTh: boundReaderRow(truth, labelClaimIds),
            whyResolutionMattersTh: boundReaderRow(counterTruth, reasonClaimIds),
            safeToSayTh: boundKnownNowTh,
            questionsToResolveTh: questionsTh,
            nextActionTh,
          }
        : { knownNowTh: boundKnownNowTh, needsFieldCheckTh: questionsTh, safeUseNowTh: boundSafeUseTh, nextActionTh },
      quality: quality({ confidence: 'medium', strengthsTh, gaps: sourceGaps, nextActionsTh: tasks.slice(0, 3) }),
    },
  }
  registerC7EnglishDefinition(locale.id, {
    claims: english.claims,
    pack: {
      ...english.pack,
      labelClaimIds,
      reasonClaimIds,
      safeUse: english.pack.safeUse.map((text, index) => ({ text, claimIds: safeUseClaimIds[index] || [] })),
    },
  }, null)
  return spec
}

// Rang Nam -----------------------------------------------------------------
const rgnPoint = { lat: 13.760536, lon: 100.538311 }
const rgnSources = [
  source({ id: 'rgn-src-greener', url: 'https://greener.bangkok.go.th/park/suan-santipap/', title: 'สวนสันติภาพ', publisher: 'Greener Bangkok / กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'current municipal park identity, address, listed hours and facilities', locator: 'park information: Ratchawithi Road address, daily 05:00–21:00 and published facilities/rules', geographic: 'Santiphap Park only', temporal: 'current page reopened 2026-08-10; live operation still requires day-of check', group: 'bma_greener_santiphap', caps: ['park_identity', 'owner_listed_hours', 'owner_listed_rules'], supports: ['park identity and current listed operation'], limitations: ['does not establish whole-street rhythm, every gate or a final mile'], publishedDate: '2026-08-10' }),
  source({ id: 'rgn-src-publicspace', url: 'https://publicspace.bangkok.go.th/Spaces/Info/50B67A02-6CAE-4ED5-9071-3DB15360DC0E', title: 'พื้นที่สาธารณะสวนสันติภาพ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal space-use and booking record', locator: 'page connects Ratchawithi and Rang Nam sides and limits filming to the multipurpose yard', geographic: 'Santiphap Park public-space record', temporal: 'current page reopened 2026-08-10; gate status excluded', group: 'bma_public_space_registry', caps: ['two_street_edges', 'filming_rule'], supports: ['park links two street edges', 'filming restrictions'], limitations: ['does not prove every gate, step-free entry or ease of finding'] }),
  source({ id: 'rgn-src-event-prep', url: 'https://webportal.bangkok.go.th/ratchathewi/page/sub/3304/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B9%80%E0%B8%82%E0%B8%95/0/info/522791/-%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B9%80%E0%B8%97%E0%B8%A7%E0%B8%B5%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B8%E0%B8%A1%E0%B9%80%E0%B8%95%E0%B8%A3%E0%B8%B5%E0%B8%A2%E0%B8%A1%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%9E%E0%B8%A3%E0%B9%89%E0%B8%AD%E0%B8%A1%E2%80%9C%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%AA%E0%B8%B2%E0%B8%A2%E0%B8%AD%E0%B8%B2%E0%B8%AB%E0%B8%B2%E0%B8%A3RangnamStreetFood%E2%80%9D%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%95%E0%B8%B8%E0%B9%89%E0%B8%99%E0%B9%80%E0%B8%A8%E0%B8%A3%E0%B8%A9%E0%B8%90%E0%B8%81%E0%B8%B4%E0%B8%88-%E0%B8%97%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%A7%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%B0%E0%B8%94%E0%B8%B1%E0%B8%9A%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B9%89%E0%B8%B3', title: 'ประชุมเตรียมความพร้อมถนนสายอาหาร Rangnam Street Food', publisher: 'สำนักงานเขตราชเทวี', channel: 'official_web', grade: 'A', authority: 'dated district planning record with explicit operational frictions and participants', locator: '5 May 2026 article: event dates 11–19 May and discussion of waste, cleanliness, resident noise, traffic, schools, communities and operators', geographic: 'one dated Rang Nam Road event plan', temporal: 'published 5 May 2026; event ended 19 May 2026', group: 'ratchathewi_district_event', caps: ['dated_event_plan', 'named_planning_friction'], supports: ['event dates and planning topics'], limitations: ['not a permanent street identity, consensus or outcome evaluation'], publishedDate: '2026-05-05' }),
  source({ id: 'rgn-src-chula-thesis', url: 'https://digital.car.chula.ac.th/chulaetd/9073/', title: 'ผลกระทบของสวนสาธารณะที่ส่งผลต่ออสังหาริมทรัพย์ในพื้นที่โดยรอบ: กรณีศึกษาสวนสันติภาพ', publisher: 'คลังปัญญาจุฬาลงกรณ์มหาวิทยาลัย', channel: 'academic_archive', grade: 'A', authority: 'thesis metadata, method and bounded sample findings', locator: 'abstract: 286 park users and 13 surrounding-property managers; park-use and property relationship questions', geographic: 'study-defined Santiphap Park and surrounding property sample', temporal: 'dated study; not current operation or universal user rhythm', group: 'chula_santiphap_thesis', caps: ['sampled_park_use', 'study_interpretation'], supports: ['bounded evidence that park use and surrounding-property questions were studied'], limitations: ['cannot represent current users or all residents'] }),
  source({ id: 'rgn-src-wiego', url: 'https://www.wiego.org/sites/default/files/resources/files/Policy%20Brief%20%E2%80%93%20Street%20Vending%20in%20Bangkok.pdf', title: 'Street Vending for Sustainable Urban Development in Bangkok', publisher: 'WIEGO', channel: 'academic_archive', grade: 'B', authority: 'policy brief synthesising earlier street-vending research', locator: 'Rang Nam example in discussion of vendors, street use and public-space policy', geographic: 'Rang Nam example within Bangkok street-vending policy', temporal: 'published 2024; relies partly on earlier research and is not a 2026 field report', group: 'wiego_street_vending_policy', caps: ['policy_interpretation', 'earlier_research_context'], supports: ['street vending and passage as a policy relationship'], limitations: ['not current vendor operation, consensus, safety or exact locations'], publishedDate: '2024' }),
  source({ id: 'rgn-src-bts', url: 'https://www.bts.co.th/areamap/', title: 'แผนที่พื้นที่รอบสถานีรถไฟฟ้าบีทีเอส', publisher: 'บริษัท ระบบขนส่งมวลชนกรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'rail-operator station-area discovery context', locator: 'Victory Monument station and exit-map entry point', geographic: 'station and operator map only', temporal: 'current operator page reopened 2026-08-10; exact exit and last mile still unresolved', group: 'bts_operator', caps: ['station_identity', 'exit_research_context'], supports: ['Victory Monument station context'], limitations: ['not a verified park gate, road crossing or return path'] }),
  source({ id: 'rgn-src-commons', url: 'https://commons.wikimedia.org/wiki/File%3ASantiphap_Park_1.jpg', title: 'File:Santiphap Park 1.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact creator, licence, dimensions, capture date and camera coordinates', locator: 'file page: Mx. Granger, 6 February 2020, CC0, 4096×3072, camera 13.760313/100.539865', geographic: 'one camera point in Santiphap Park', temporal: 'photographed 2020; old supporting view only', group: 'wikimedia_santiphap_media', caps: ['media_rights', 'dated_visual_context'], supports: ['rights-confirmed old park image candidate'], limitations: ['not evidence of the 2026 street, current conditions or an automatic hero'], language: 'en', category: 'media_rights' }),
]

const rgnClaims = [
  claim({ id: 'rgn-claim-two-edges', wording: 'ทะเบียนพื้นที่สาธารณะของกรุงเทพมหานครอธิบายสวนสันติภาพว่าเชื่อมด้านถนนราชวิถีกับด้านถนนรางน้ำ จึงอ่านสวนได้ในฐานะทางผ่านของชีวิตประจำวัน ไม่ใช่ปลายทางท่องเที่ยวอย่างเดียว', type: 'public_space_two_edges', support: [direct('rgn-src-publicspace', 'two-street-edge description')], grain: 'Santiphap Park edges', cap: 'space relationship only; no gate or accessibility promise' }),
  claim({ id: 'rgn-claim-park-rules', wording: 'หน้าของกรุงเทพมหานครระบุเวลาเปิดสวน 05.00–21.00 น. และกำหนดพื้นที่ถ่ายทำไว้ที่ลานอเนกประสงค์ ไม่รวมสนามหญ้า สนามเด็กเล่น หรือทางเดินวิ่ง; ข้อมูลปฏิบัติการยังต้องตรวจใกล้วันใช้', type: 'current_park_operation_and_rules', risk: 'high', support: [direct('rgn-src-greener', 'current listed hours'), direct('rgn-src-publicspace', 'filming-area rule')], grain: 'Santiphap Park', cap: 'owner-listed operation and rule; day-of recheck required', freshness: 'current' }),
  claim({ id: 'rgn-claim-event-friction', wording: 'การประชุมเตรียมงาน Rangnam Street Food วันที่ 5 พฤษภาคม 2569 พูดถึงขยะ ความสะอาด เสียงที่กระทบผู้อยู่อาศัย การจราจร โรงเรียน ชุมชน และผู้ประกอบการพร้อมกัน แสดงว่างานชั่วคราวต้องเจรจากับการอยู่และการผ่าน', type: 'dated_event_planning_friction', risk: 'medium', support: [direct('rgn-src-event-prep', 'dated planning topics and named participants')], grain: 'one district event-planning meeting', cap: 'dated planning agenda; no outcome or consensus claim', freshness: 'dated' }),
  claim({ id: 'rgn-claim-event-expired', wording: 'งานดังกล่าวกำหนดจัด 11–19 พฤษภาคม 2569 และจบแล้ว จึงไม่ใช่ตลาดอาหารรูปแบบเดียวกันทุกวัน', type: 'ended_event', support: [direct('rgn-src-event-prep', '11–19 May 2026 event dates')], grain: 'one ended event', cap: 'event dates only; no evergreen identity' }),
  claim({ id: 'rgn-claim-study-cap', wording: 'วิทยานิพนธ์กรณีสวนสันติภาพใช้ผู้ใช้สวน 286 คนและผู้จัดการโครงการรอบสวน 13 คนเพื่อศึกษาการใช้สวนกับอสังหาริมทรัพย์ จึงเป็นมุมวิจัยตามกลุ่มตัวอย่าง ไม่ใช่จังหวะของคนรางน้ำวันนี้', type: 'sample_bounded_study', risk: 'high', support: [direct('rgn-src-chula-thesis', 'abstract, sample and method')], grain: 'study sample', cap: 'study-bounded interpretation; no current rhythm' }),
  claim({ id: 'rgn-claim-street-vending-cap', wording: 'ข้อเสนอเชิงนโยบายของ WIEGO ใช้ซอยรางน้ำเป็นตัวอย่างความสัมพันธ์ระหว่างผู้ค้าริมทางกับพื้นที่สาธารณะ แต่เป็นการสังเคราะห์งานก่อนหน้า ไม่ใช่ทะเบียนผู้ค้าหรือสภาพทางเท้าปี 2569', type: 'policy_brief_context', support: [direct('rgn-src-wiego', 'Rang Nam street-vending example')], grain: 'policy example', cap: 'policy context only; no current vendor or path claim' }),
  claim({ id: 'rgn-claim-synthesis', wording: 'รางน้ำแบ่งเวลาให้คนผ่าน คนอยู่ คนใช้สวน คนขาย และคนมางาน เหตุการณ์เก้าวันไม่ใช่ตัวตนถาวรของถนน และชื่อสถานีก็ยังไม่บอกทางถึงประตูสวนหรือขากลับ', type: 'evidence_bound_shared_time_synthesis', risk: 'high', support: [direct('rgn-src-publicspace', 'two edges', 'synthesis'), direct('rgn-src-event-prep', 'planning friction and dates', 'synthesis'), direct('rgn-src-wiego', 'street-vending policy relation', 'context_only'), direct('rgn-src-bts', 'station-only cap', 'context_only')], grain: 'focused street-and-park story frame', cap: 'editorial synthesis; no route, schedule or universal rhythm' }),
]

const rgnCandidates = evidenceCandidates({ prefix: 'rgn', point: rgnPoint, labels: [
  { name: 'Ratchawithi-side park edge', basket: 'public_space_edge', sourceIds: ['rgn-src-publicspace'] },
  { name: 'Rang Nam-side park edge', basket: 'everyday_passage', sourceIds: ['rgn-src-publicspace'] },
  { name: 'park hours and live-check rule', basket: 'current_operation', sourceIds: ['rgn-src-greener'] },
  { name: 'multipurpose-yard filming rule', basket: 'dignity_rule', sourceIds: ['rgn-src-publicspace'] },
  { name: 'waste-management planning question', basket: 'event_operations', sourceIds: ['rgn-src-event-prep'] },
  { name: 'resident-noise planning question', basket: 'resident_friction', sourceIds: ['rgn-src-event-prep'] },
  { name: 'traffic and passage planning question', basket: 'shared_mobility', sourceIds: ['rgn-src-event-prep'] },
  { name: 'ended nine-day event', basket: 'dated_event', sourceIds: ['rgn-src-event-prep'] },
  { name: 'bounded park-user sample', basket: 'study_method', sourceIds: ['rgn-src-chula-thesis'] },
  { name: 'street-vending policy relation', basket: 'ordinary_work', sourceIds: ['rgn-src-wiego'] },
  { name: 'Victory Monument station-only context', basket: 'arrival_context', sourceIds: ['rgn-src-bts'] },
  { name: 'old rights-confirmed park image', basket: 'media_gap', sourceIds: ['rgn-src-commons'] },
] })

const rgnPrewriting = sourcePrewriting({ prefix: 'rgn', truth: 'รางน้ำมีน้ำหนักเมื่อเราเห็นว่าสวน ถนน ร้านค้า และงานชั่วคราวต้องแบ่งเวลาให้คนหลายกลุ่ม', counterTruth: 'คำว่า street food ไม่ลบสิทธิ์ของผู้อยู่อาศัย คนผ่าน นักเรียน หรือผู้ใช้สวน และเหตุการณ์เก้าวันไม่ใช่จังหวะถาวร', localAgency: 'ผู้อยู่อาศัย คนทำงาน ผู้ค้า โรงเรียน ผู้ใช้สวน และเจ้าหน้าที่เป็นผู้กำหนดว่าสิ่งใดผ่านได้ หยุดได้ หรือจัดได้ในแต่ละขณะ', primaryReader: 'คนที่อยากอ่านเมืองผ่านพื้นที่สาธารณะกับเศรษฐกิจริมถนน มากกว่าการตามรายการร้าน', claims: rgnClaims, spines: [
  spine('selected', 'อ่านรางน้ำจากสวนที่เชื่อมถนนสองด้าน แล้วดูว่างานอาหารชั่วคราวต้องเจรจากับขยะ เสียง การจราจร และชีวิตประจำวันอย่างไร', ['rgn-claim-two-edges', 'rgn-claim-event-friction', 'rgn-claim-event-expired', 'rgn-claim-synthesis'], 'เลือกเพราะเชื่อมสิ่งที่มองเห็นได้กับแรงเสียดทานที่มีเอกสารและวันชัดเจน'),
  spine('publishable_alternate', 'สวนสันติภาพทำหน้าที่เป็นทางผ่านธรรมดาและพื้นที่พักพร้อมกัน โดยมีกติกาการใช้ภาพที่ชัดกว่าคำว่าโอเอซิส', ['rgn-claim-two-edges', 'rgn-claim-park-rules'], 'เก็บเพราะเห็นพื้นที่สาธารณะเป็นโครงสร้างชีวิต ไม่ใช่ฉากสีเขียว'),
  spine('publishable_alternate', 'เรื่องผู้ค้าริมทางควรอยู่คู่กับสิทธิ์การผ่านและขอบเขตของข้อเสนอเชิงนโยบาย', ['rgn-claim-street-vending-cap', 'rgn-claim-synthesis'], 'เก็บงานธรรมดาไว้โดยไม่ทำเอกสารเก่าเป็นภาพวันนี้'),
  spine('rejected_food_street', 'รางน้ำเป็นถนนอาหารที่มีร้านพร้อมทุกวัน', ['rgn-claim-event-expired'], 'ปฏิเสธเพราะงานที่ยืนยันได้จบแล้วและไม่มีทะเบียนผู้ประกอบการปัจจุบัน'),
  spine('rejected_quiet_park', 'สวนสันติภาพรับรองความเงียบ เย็น และเดินสบายตลอดวัน', ['rgn-claim-study-cap'], 'ปฏิเสธเพราะงานวิจัยมีตัวอย่างและเวลา ไม่รองรับคำสัญญาสากล'),
], hooks: [
  hook('selected_publishable', 'รางน้ำไม่ได้มีเวลาเดียว: ประตูสวน ทางผ่าน ร้านค้า และงานชั่วคราวต้องผลัดกันให้คนหลายกลุ่มใช้ถนน', 'shared_time', ['rgn-claim-two-edges', 'rgn-claim-event-friction', 'rgn-claim-synthesis'], 'เชื่อมตัวตน ความขัด และวิธีมองไว้ในประโยคเดียว'),
  hook('publishable_alternate', 'สวนสันติภาพมีสองขอบถนน—รายละเอียดเล็กที่เปลี่ยนสวนจากปลายทางเป็นส่วนหนึ่งของการเดินชีวิตประจำวัน', 'two_edges', ['rgn-claim-two-edges'], 'จำง่ายและเฉพาะพื้นที่'),
  hook('publishable_alternate', 'ลานที่ถ่ายทำได้มีชื่อชัด และสนามหญ้ากับทางวิ่งไม่ได้อยู่ในสิทธิ์เดียวกัน', 'camera_rule', ['rgn-claim-park-rules'], 'เปลี่ยนกติกาเป็นรายละเอียดที่ช่วยรักษาศักดิ์ศรี'),
  hook('publishable_alternate', 'ก่อนงานอาหารเริ่ม เอกสารของเขตต้องพูดถึงขยะ เสียง รถ โรงเรียน และบ้านแล้ว', 'event_friction_list', ['rgn-claim-event-friction'], 'รายการแรงเสียดทานทำให้เรื่องไม่กลายเป็นโฆษณา'),
  hook('publishable_alternate', 'วันที่ 19 พฤษภาคม 2569 ทำให้งานอาหารจริง และทำให้มันไม่ใช่ของทุกวัน', 'event_expiry', ['rgn-claim-event-expired'], 'วันสิ้นสุดกันข้อมูลเก่า'),
  hook('publishable_alternate', 'ผู้ใช้สวน 286 คนคือกลุ่มตัวอย่าง ไม่ใช่เสียงของรางน้ำทุกคน', 'sample_boundary', ['rgn-claim-study-cap'], 'ช่วยอ่านงานวิจัยอย่างมีขอบเขต'),
  hook('publishable_alternate', 'คำว่า street vending พาเราไปดูสิทธิ์บนทางเท้าได้ แต่ยังบอกไม่ได้ว่าใครขายตรงไหนวันนี้', 'policy_not_inventory', ['rgn-claim-street-vending-cap'], 'เก็บความหมายโดยไม่ปลอมความสด'),
  hook('publishable_alternate', 'ชื่อสถานีช่วยเริ่มค้นหา แต่ยังไม่พาข้ามทุกทางม้าลายหรือกลับบ้านแทนคุณ', 'station_not_route', ['rgn-claim-synthesis'], 'เตือนคนไม่ใช้รถด้วยข้อจำกัดที่ตรง'),
  hook('rejected_best_food', 'รางน้ำคือถนนอาหารดีที่สุดของกรุงเทพฯ', 'ranking_superlative', ['rgn-claim-event-expired'], 'ปฏิเสธอันดับที่ไม่มีหลักฐาน'),
  hook('rejected_daily_event', 'บรรยากาศงานอาหารเกิดขึ้นทุกคืน', 'evergreen_event', ['rgn-claim-event-expired'], 'ปฏิเสธเพราะเหตุการณ์สิ้นสุด'),
  hook('rejected_universal_welcome', 'ร้านและผู้ใช้สวนทุกคนยินดีให้ถ่ายภาพ', 'consent_generalisation', ['rgn-claim-park-rules'], 'กติกาพื้นที่ไม่แทนความยินยอมของบุคคล'),
  hook('rejected_easy_walk', 'จากสถานีถึงสวนเดินง่ายและไร้ขั้น', 'accessibility_promise', ['rgn-claim-synthesis'], 'ไม่มีการตรวจทางต่อเนื่องและขากลับ'),
] })

const rgnChapters = [
  { chapterId: 'rgn-scene-passage', kicker: 'สวนที่มีสองขอบถนน', title: 'เริ่มจากคนที่กำลังผ่าน ไม่ใช่คนที่กำลังมาเที่ยว', body: `${rgnClaims[0].publicWording} ${rgnClaims[1].publicWording}`, claimIds: ['rgn-claim-two-edges', 'rgn-claim-park-rules'], sourceIds: ['rgn-src-publicspace', 'rgn-src-greener'], respectNote: 'หยุดเฉพาะจุดที่ไม่ขวางคนเดิน คนวิ่ง หรือทางทำงาน และอ่านกติกาการถ่ายทำก่อนตั้งกล้อง' },
  { chapterId: 'rgn-scene-event', kicker: 'เทศกาลมีแรงเสียดทาน', title: 'ขยะ เสียง และรถอยู่ในเรื่องก่อนป้ายงาน', body: `${rgnClaims[2].publicWording} ${rgnClaims[3].publicWording}`, claimIds: ['rgn-claim-event-friction', 'rgn-claim-event-expired'], sourceIds: ['rgn-src-event-prep'], respectNote: 'อย่าใช้คำส่งเสริมงานแทนเสียงของบ้าน โรงเรียน ผู้ค้า หรือคนผ่านทั้งหมด' },
  { chapterId: 'rgn-scene-evidence', kicker: 'ตัวอย่างมีขอบเขต', title: 'แยกงานศึกษา นโยบาย และสภาพวันนี้', body: `${rgnClaims[4].publicWording} ${rgnClaims[5].publicWording} ${rgnClaims[6].publicWording}`, claimIds: ['rgn-claim-study-cap', 'rgn-claim-street-vending-cap', 'rgn-claim-synthesis'], sourceIds: ['rgn-src-chula-thesis', 'rgn-src-wiego', 'rgn-src-publicspace', 'rgn-src-event-prep', 'rgn-src-bts'] },
]

const rgnModules = makeSourceModules({ prefix: 'rgn', surface: c10ReaderSurfaces.rgn, scopeNote: 'ฉบับนี้อ่านรางน้ำผ่านสวนที่เชื่อมถนนสองด้าน กติกาพื้นที่สาธารณะ และการเจรจาเบื้องหลังงานอาหารที่จบแล้ว โดยไม่ทำถนนทั้งเส้นเป็นเทศกาลถาวร', truthStatement: 'รางน้ำมีน้ำหนักเมื่อสวน ถนน ร้านค้า และงานชั่วคราวถูกมองว่าแบ่งเวลาให้คนหลายกลุ่ม', quickAnswer: 'เหมาะกับคนสนใจพื้นที่สาธารณะและเศรษฐกิจริมถนนที่พร้อมให้คนผ่านก่อน; ยังไม่เหมาะกับคนหาเส้นกินตามเวลา ทางเงียบ หรือคนที่ต้องใช้ทางไร้ขั้นจากสถานี', goodFor: 'นักอ่านเมือง คนสนใจสวนละแวกและผู้ค้าริมทางที่พร้อมแยกงานชั่วคราวออกจากชีวิตประจำวัน', lessIdealFor: 'ผู้ที่ต้องการร้านเปิดครบ ตลาดกลางคืนถาวร ความเงียบ หรือทางจากสถานีที่พร้อมใช้ทันที', mainFriction: 'ก่อนออกควรเช็กผู้ประกอบการปัจจุบัน ประตูสวน ทางข้าม ความร้อน ห้องน้ำ ทางจากสถานี และขากลับพร้อมกัน', headline: 'รางน้ำ: ถนนที่ต้องแบ่งเวลา', pullLine: 'รายละเอียดสำคัญไม่ใช่จำนวนร้าน แต่คือใครต้องผ่าน ใครต้องพัก และงานชั่วคราวต้องเจรจากับใครบ้าง', paragraphs: [
  { text: `เริ่มจากจังหวะของคนที่กำลังผ่าน ${rgnClaims[0].publicWording}`, claimIds: ['rgn-claim-two-edges'], sourceIds: ['rgn-src-publicspace'] },
  { text: `ให้งานชั่วคราวเผยแรงเสียดทานก่อนป้ายเทศกาล ${rgnClaims[2].publicWording} ${rgnClaims[3].publicWording}`, claimIds: ['rgn-claim-event-friction', 'rgn-claim-event-expired'], sourceIds: ['rgn-src-event-prep'] },
  { text: `แยกงานศึกษา นโยบาย และสภาพวันที่จะไป ${rgnClaims[4].publicWording} ${rgnClaims[5].publicWording} ${rgnClaims[6].publicWording}`, claimIds: ['rgn-claim-study-cap', 'rgn-claim-street-vending-cap', 'rgn-claim-synthesis'], sourceIds: ['rgn-src-chula-thesis', 'rgn-src-wiego', 'rgn-src-publicspace', 'rgn-src-event-prep', 'rgn-src-bts'] },
], chapters: rgnChapters, honestNote: 'งานอาหารปี 2569 จบแล้ว วิทยานิพนธ์มีขอบเขตตัวอย่าง และข้อเสนอเชิงนโยบายไม่ใช่ทะเบียนผู้ค้าปัจจุบัน', aftertaste: 'ถ้ากลับออกมาแล้วมองประตูสวนกับทางเท้าเป็นพื้นที่ทำงานร่วมกัน ไม่ใช่ฉากคั่นระหว่างร้าน คุณอ่านรางน้ำได้ลึกขึ้น', claims: rgnClaims, comfort: ['เตรียมรับความร้อน เสียง และทางที่ใช้ร่วมกัน พร้อมยุติเมื่อการผ่านหนาแน่น', 'ตรวจเวลา ประตู ห้องน้ำ จุดพัก และทางกลับใกล้วันมา'], etiquette: ['ให้คนเดิน คนวิ่ง รถเข็น และคนทำงานผ่านก่อน', 'อ่านกติกาสวนและขออนุญาตก่อนถ่ายบุคคลหรือกิจการ', 'ไม่ใช้เหตุการณ์ชั่วคราวพูดแทนคนทั้งถนน'], faqs: [{ q: 'มี Rangnam Street Food ทุกวันไหม?', a: 'สำนักงานเขตราชเทวีกำหนดงานไว้วันที่ 11–19 พฤษภาคม 2569 ซึ่งผ่านไปแล้ว', claimIds: ['rgn-claim-event-expired'], sourceIds: ['rgn-src-event-prep'] }, { q: 'สวนเปิดกี่โมง?', a: 'หน้ากรุงเทพมหานครระบุ 05.00–21.00 น.; เช็กการปิดพิเศษและเลือกประตูใกล้วันไป', claimIds: ['rgn-claim-park-rules'], sourceIds: ['rgn-src-greener', 'rgn-src-publicspace'] }, { q: 'เดินจาก BTS ได้ตรงไหม?', a: 'แผนที่สถานีของ BTS ระบุสถานีอนุสาวรีย์ชัยสมรภูมิ ส่วนทางข้าม ประตูสวน และขากลับยังต้องเดินเช็กให้ครบ', claimIds: ['rgn-claim-synthesis'], sourceIds: ['rgn-src-publicspace', 'rgn-src-event-prep', 'rgn-src-wiego', 'rgn-src-bts'] }, { q: 'ถ่ายภาพในสวนได้ทุกจุดไหม?', a: 'ไม่ได้ กรุงเทพมหานครกำหนดพื้นที่ถ่ายทำไว้ที่ลานอเนกประสงค์; อ่านกติกาปัจจุบันและขออนุญาตบุคคลก่อนถ่าย', claimIds: ['rgn-claim-park-rules'], sourceIds: ['rgn-src-greener', 'rgn-src-publicspace'] }], routeTitle: 'ไม่มีเส้นจากสถานีจนกว่าประตู ทางข้าม จุดพัก และขากลับจะตรวจพร้อมกัน', routeMapNote: 'จุดบนแผนที่ใช้เล่าความสัมพันธ์ของสวน ถนน และงาน อย่าใช้แทนประตูหรือเส้นเดิน', routeArrival: 'สถานีอนุสาวรีย์ชัยสมรภูมิเป็นจุดอ้างอิงเท่านั้น ไม่ใช่คำแนะนำช่วงสุดท้าย', routeTiming: 'ไม่กำหนดระยะเวลาเพราะผู้ประกอบการ ความร้อน ทางร่วม และทางกลับยังเปลี่ยนได้' })

rgnModules.scopeNote = 'อ่านรางน้ำผ่านสวนที่เชื่อมถนนสองด้าน กติกาพื้นที่สาธารณะ และแรงเสียดทานเบื้องหลังงานอาหารที่จบแล้ว—โดยไม่ทำถนนทั้งเส้นเป็นเทศกาลถาวร'
rgnModules.faqDrafts[1].a = 'หน้ากรุงเทพมหานครระบุ 05.00–21.00 น.; เช็กการปิดพิเศษและเลือกประตูใกล้วันไป'
rgnModules.faqDrafts[2].a = 'แผนที่สถานีของ BTS ระบุสถานีอนุสาวรีย์ชัยสมรภูมิ ส่วนทางข้าม ประตูสวน และขากลับยังต้องเดินเช็กให้ครบ'
rgnModules.faqDrafts[3].a = 'ไม่ได้ กรุงเทพมหานครกำหนดพื้นที่ถ่ายทำไว้ที่ลานอเนกประสงค์; อ่านกติกาปัจจุบันและขออนุญาตบุคคลก่อนถ่าย'

specs.push(makeResearchSpec({
  locale: { id: ids.rgn, rank: 50, slug: 'rang-nam', nameTh: 'รางน้ำ', nameEn: 'Rang Nam' },
  aliases: ['รางน้ำ', 'ถนนรางน้ำ', 'Rang Nam', 'Rangnam Road'],
  semanticFeature: 'street-and-neighbourhood frame around Rang Nam Road and Santiphap Park, with an everyday-passage story and a dated event-planning tension',
  sameNameConfusions: ['Rang Nam Road is not identical to Victory Monument or the wider Ratchathewi district.', 'A temporary food event does not define daily operation.', 'Santiphap Park and its gates do not make a verified BTS route.'],
  entityStatus: 'resolved_named_road_and_park_relationship_current_operators_and_end_to_end_access_unverified',
  entityEvidence: ['rgn-src-greener', 'rgn-src-publicspace', 'rgn-src-event-prep'],
  sources: rgnSources,
  candidates: rgnCandidates,
  claims: rgnClaims,
  conflicts: [{ conflictId: 'rgn-conflict-event-versus-everyday', topic: 'temporary food-event framing versus everyday passage and residence', positions: [{ sourceIds: ['rgn-src-event-prep'], statement: 'The district planned a nine-day food event and listed operational frictions.' }, { sourceIds: ['rgn-src-publicspace', 'rgn-src-wiego'], statement: 'The park and street also carry ordinary passage, public-space rules and work.' }], resolution: 'Keep the event dated and make shared passage, not a permanent food identity, the story frame.', status: 'resolved_with_date_and_scope' }],
  prewriting: rgnPrewriting,
  failedGateCodes: ['CURRENT_OPERATOR_SET_UNVERIFIED', 'PARK_GATE_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no itinerary CTA', 'no food ranking', 'no universal daypart', 'no selected hero'],
  unresolvedGaps: ['current individual operators and public thresholds', 'Victory Monument exit, park gate and crossings', 'shared-space conditions by time', 'toilets, shade and step-free return', 'fresh permission-aware media and additional local voices'],
  boundaryIssues: ['Road, park, station and district evidence operate at different spatial grains; every future anchor needs a verified point and explicit in-frame or spillover treatment.'],
  media: [],
  mediaSelectionReview: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: ['exact_source_page_not_retained_in_current_rebuild', 'exact_original_not_reopened_in_current_rebuild', 'currentness_not_revalidated_for_prior_file', 'story_fit_park_only_not_street_and_event_friction'],
    note: 'The baseline seed Santiphap_Park_2.jpg has no matching current media-ledger or pilot-cache row, so its exact source page, original, capture/location, crop and privacy checks are absent in this rebuild. The separately reviewed 2020 CC0 park candidate is a different file and is too old and too park-only for the selected street-and-event-friction story; it cannot substitute for the prior seed.',
  },
  mediaNote: 'media_gap: no current image passed rights, camera location, privacy, freshness and shared-time story fit together.',
  reviewNotes: ['Keep the nine-day event in the past tense.', 'Do not turn study participants into all residents or users.', 'Do not publish a BTS-to-park route without a gate and full return check.'],
  receipts: [
    ...standardPlatformReceipts('รางน้ำ Rang Nam', { google: 'Map discovery did not govern current operators, a complete path or live crossings.', wongnaiAccess: 'opened_results', wongnaiResults: [rejected('https://www.wongnai.com/businesses?domain=1&page.number=1&page.size=10&regions=3878', 'rejected_unverifiable_claim', 'Venue and review results could not represent the road or support current whole-place operation.')], wongnai: 'Venue results were excluded from whole-place claims.', youtube: 'No dated video added an independently governed current clause.' }),
    platformReceipt({ label: 'Rang Nam Street Food May 2026', platform: 'BMA district', channel: 'official_web', accessOutcome: 'opened_results', results: [{ url: rgnSources[2].canonicalUrl, disposition: 'selected_source', sourceId: 'rgn-src-event-prep', candidateIds: ['rgn-cand-5', 'rgn-cand-6', 'rgn-cand-7', 'rgn-cand-8'], claimIds: ['rgn-claim-event-friction', 'rgn-claim-event-expired', 'rgn-claim-synthesis'] }], outcome: 'Retained the dated event plan and friction list; excluded all promised outcomes.', roundId: 'R1' }),
    platformReceipt({ label: 'Santiphap Park study', platform: 'Chulalongkorn repository', channel: 'academic_archive', accessOutcome: 'opened_results', results: [{ url: rgnSources[3].canonicalUrl, disposition: 'selected_source', sourceId: 'rgn-src-chula-thesis', candidateIds: ['rgn-cand-9'], claimIds: ['rgn-claim-study-cap'] }], outcome: 'Retained method and sample size only with study-bounded wording.', roundId: 'R2' }),
    platformReceipt({ label: 'Santiphap Park current image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected(rgnSources[6].canonicalUrl, 'rejected_stale_or_undated', 'The 2020 image is rights-confirmed but not fresh or street-specific enough for the selected story.')], outcome: 'No hero selected.', roundId: 'R4.5' }),
  ],
  publicData: {
    primaryAudienceTh: ['นักอ่านเมืองที่สนใจพื้นที่สาธารณะ ผู้ค้าริมทาง และการจัดงานโดยไม่กลบคนอยู่', 'คนไม่ใช้รถ คนมาเอง และผู้ที่ต้องรู้ว่าประตู ทางข้าม เวลา และขากลับยังไม่ยืนยัน'],
    mappedClaimIds: rgnClaims.map((row) => row.claimId),
    routeCandidateIds: [],
    modules: rgnModules,
    limitationsTh: ['ยังไม่มีเส้นทางหรือระยะเวลาที่ใช้วางแผนได้ เพราะประตูสวน ทางข้าม ผู้ประกอบการ และขากลับยังไม่ครบ', 'งานอาหารจัด 11–19 พฤษภาคม 2569 และจบแล้ว', 'วิทยานิพนธ์มีขอบเขตตัวอย่าง ส่วนข้อเสนอเชิงนโยบายไม่ใช่ภาพถนนปัจจุบัน', 'สภาพทางร่วม ประตู และความร้อนของวันใช้งานยังต้องตรวจตรงจุด'],
    quality: quality({ strengthsTh: ['มีข้อมูลเมืองปัจจุบันเรื่องสวนและกติกาการใช้พื้นที่', 'มีรายการแรงเสียดทานจากการเตรียมงานที่มีวันที่ชัด', 'เรื่องตอบ fit/misfit และทำให้คนผ่านมาก่อนการถ่าย', 'ไม่เปลี่ยนงานชั่วคราวเป็นตัวตนถาวร'], gaps: [sourceGap('current_operators', 'ยังไม่ยืนยันผู้ประกอบการปัจจุบันทีละราย', 'อาจทำให้ผู้อ่านคาดหวังร้านหรือเวลาผิด', 'หน้าเจ้าของและการยืนยันสด'), sourceGap('last_mile_return', 'ทางจากสถานี ประตู และขากลับยังไม่ตรวจ', 'คนไม่ใช้รถหรือคนเดินช้าอาจใช้ไม่ได้', 'สำรวจทั้งสองทิศและหลายช่วงเวลา'), sourceGap('street_dayparts', 'ยังไม่รู้จังหวะส่งของ นักเรียน และทางแน่นตามเวลา', 'อาจเพิ่มภาระให้ผู้ใช้ถนน', 'สำรวจโดยเคารพคนหลายบทบาท'), sourceGap('current_media', 'ยังไม่มีภาพปัจจุบันที่เล่าสวนกับถนนพร้อมกัน', 'ภาพเก่าอาจทำให้เข้าใจสภาพผิด', 'ภาพใหม่ที่ยินยอม มีพิกัด และผ่าน privacy review')], nextActionsTh: ['ยืนยันผู้ประกอบการและกติกาทีละจุด', 'เดินจากทางออกสถานีถึงประตูและกลับ', 'เก็บเสียงคนผ่าน คนอยู่ ผู้ค้า และผู้ใช้สวนแบบยินยอม'] }),
  },
}))

// Rajmontri-South ----------------------------------------------------------
const rajSources = [
  source({ id: 'raj-src-bma-map', url: 'https://webportal.bangkok.go.th/public/user_files_editor/354/DISTRICT_CPD/2556/1040.pdf', title: 'แผนผังเขตบางแค', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official dated district-planning map and road-name evidence', locator: 'map and legend showing Ratchamontri Road', geographic: 'road and district map at document date', temporal: 'dated planning map; current condition excluded', group: 'bma_city_planning_map', caps: ['road_name', 'dated_map_context'], supports: ['Ratchamontri Road name appears on an official map'], limitations: ['does not define Rajmontri-South or current access'] }),
  source({ id: 'raj-src-project', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=56385&r=site%2Fprojectview', title: 'ปรับปรุงซอยแยกถนนราชมนตรี จากถนนราชมนตรีถึงสุดทางสาธารณะ และซอยแยก', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'current municipal project record with named work scope and reported progress', locator: 'project ID 56385: Bang Khae public-works branch-soi project and current reporting table', geographic: 'one branch-soi project from Ratchamontri Road', temporal: '2026 dynamic project record; status can change', group: 'bma_bangkhae_project_monitor', caps: ['dated_project_scope', 'reported_progress'], supports: ['current project uses Ratchamontri Road name'], limitations: ['not proof of completion, whole-road condition or the South label'], publishedDate: '2026' }),
  source({ id: 'raj-src-railing', url: 'https://webportal.bangkok.go.th/bangkhae/page/sub/16138/0/8/info/474692/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99_Bangkok-PORTAL.pdf', title: 'ติดตั้งราวกันตกริมคลองราชมนตรี บริเวณตลาดบางแค', publisher: 'สำนักงานเขตบางแค', channel: 'official_web', grade: 'A', authority: 'dated district intervention record at a named canal-side point', locator: '5 June 2025 record of railing after stall removal near Bang Khae Market', geographic: 'one point by Khlong Ratchamontri and Bang Khae Market', temporal: 'dated 5 June 2025; present continuity and safety excluded', group: 'bangkhae_district_point_work', caps: ['dated_point_intervention'], supports: ['one canal-side intervention and name usage'], limitations: ['not continuous access, present safety, market status or the whole target'], publishedDate: '2025-06-05' }),
  source({ id: 'raj-src-canal', url: 'https://webportal.bangkok.go.th/bangkhae/page/sub/1812/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1/0/info/500042/-', title: 'รณรงค์อนุรักษ์คลองราชมนตรีและปรับภูมิทัศน์ริมคลอง', publisher: 'สำนักงานเขตบางแค', channel: 'official_web', grade: 'A', authority: 'dated district activity record naming canal and community contexts', locator: '17 November 2025 activity with Nimanoradee and named canal-side community contexts, bridge painting and boat survey', geographic: 'programme points along Khlong Ratchamontri', temporal: 'dated 17 November 2025; outcome and present cleanliness excluded', group: 'bangkhae_district_canal_programme', caps: ['dated_programme_activity', 'named_community_context'], supports: ['Khlong Ratchamontri and several named local contexts'], limitations: ['not community consensus, public access or current environmental condition'], publishedDate: '2025-11-17' }),
  source({ id: 'raj-src-mwa', url: 'https://www.mwa.co.th/wp-content/uploads/2026/05/Upload-from-mobile-177978748928052569.pdf', title: 'ประกาศงานประปาบริเวณถนนบางแวกและคลองราชมนตรี', publisher: 'การประปานครหลวง', channel: 'operator_or_owner', grade: 'A', authority: 'dated utility work/disruption notice', locator: 'May 2026 notice naming Bang Waek Road from Khlong Ratchamontri toward Phutthamonthon Sai 3', geographic: 'one utility corridor', temporal: 'dated May 2026; disruption does not persist indefinitely', group: 'mwa_utility_notice', caps: ['dated_corridor_disruption'], supports: ['one dated corridor relation'], limitations: ['does not define South or current access'] }),
]
const rajClaims = [
  claim({ id: 'raj-claim-name-gap', wording: 'กรุงเทพมหานครใช้ชื่อถนนราชมนตรีและคลองราชมนตรีกับคนละสิ่ง แต่ยังไม่พบชื่อสถานที่สาธารณะ “ราชมนตรี-ใต้” หรือจุดเริ่มและจุดจบของคำว่าใต้', type: 'directional_name_gap', risk: 'high', support: [direct('raj-src-bma-map', 'road name'), direct('raj-src-canal', 'canal and community contexts')], grain: 'road, canal and programme records', cap: 'documents name mismatch; no target definition' }),
  claim({ id: 'raj-claim-project-cap', wording: 'ระเบียนปี 2569 ระบุโครงการปรับปรุงซอยแยกจากถนนราชมนตรีถึงสุดทางสาธารณะ แต่โครงการหนึ่งแนวไม่บอกว่าส่วน “ใต้” คือที่ใดหรือสภาพทางทั้งหมดเสร็จพร้อมใช้แล้ว', type: 'current_project_scope', risk: 'high', support: [direct('raj-src-project', 'project title and dynamic progress')], grain: 'one branch-soi project', cap: 'project scope and reported status only', freshness: 'current' }),
  claim({ id: 'raj-claim-railing-cap', wording: 'สำนักงานเขตบันทึกการติดตั้งราวกันตกริมคลองราชมนตรีใกล้ตลาดบางแคเมื่อ 5 มิถุนายน 2568 ราวที่ติดตั้ง ณ จุดนั้นไม่ได้แปลว่าทางริมคลองต่อเนื่องหรือปลอดภัยในวันนี้', type: 'dated_point_intervention', risk: 'high', support: [direct('raj-src-railing', 'dated railing installation')], grain: 'one canal-side point', cap: 'dated intervention only' }),
  claim({ id: 'raj-claim-communities', wording: 'กิจกรรมริมคลองเดือนพฤศจิกายน 2568 กล่าวถึงคลองราชมนตรี ตลาดบางแค และชุมชนที่มีชื่อแยกกัน จึงห้ามรวมคลอง ตลาด และทุกชุมชนเป็นพื้นที่หรือเสียงเดียวกัน', type: 'named_grain_plurality', risk: 'high', support: [direct('raj-src-canal', 'named canal, market and community contexts')], grain: 'several named local contexts', cap: 'name plurality only; no consensus or boundary' }),
  claim({ id: 'raj-claim-utility-cap', wording: 'ประกาศการประปาเดือนพฤษภาคม 2569 ใช้คลองราชมนตรีเป็นจุดอ้างอิงบนแนวถนนบางแวก แต่เป็นความเปลี่ยนแปลงตามวัน ไม่ใช่สภาพถาวรหรือคำจำกัดความของราชมนตรี-ใต้', type: 'dated_utility_disruption', risk: 'high', support: [direct('raj-src-mwa', 'dated corridor notice')], grain: 'one utility corridor', cap: 'dated disruption only' }),
  claim({ id: 'raj-claim-synthesis', wording: 'ก่อนใช้ชื่อราชมนตรี-ใต้วางแผน ต้องระบุให้ได้ว่าหมายถึงฝั่งถนน ฝั่งคลอง ตลาด หรือชุมชนใด และจุดข้าม งานก่อสร้าง กับทางกลับทำงานอย่างไร; ตอนนี้ชื่อนี้ยังไม่พอให้เลือกจุดนัด จุดยุติ ระยะที่เดินไหว หรือทางกลับ', type: 'field_verification_synthesis', risk: 'high', support: [direct('raj-src-bma-map', 'road grain', 'synthesis'), direct('raj-src-project', 'project grain', 'synthesis'), direct('raj-src-canal', 'canal and communities', 'synthesis'), direct('raj-src-mwa', 'dated disruption', 'synthesis')], grain: 'opened evidence set', cap: 'verification agenda only' }),
]
specs.push(resolutionSpec({
  kind: 'field',
  locale: { id: ids.raj, rank: 51, slug: 'rajmontri-south', nameTh: 'ราชมนตรี-ใต้', nameEn: 'Rajmontri-South' },
  aliases: ['ราชมนตรี-ใต้', 'ถนนราชมนตรีใต้', 'Rajmontri-South', 'Ratchamontri South'],
  semanticFeature: 'unresolved directional product label across a road, canal, branch-soi projects, market point and separately named communities',
  sameNameConfusions: ['Ratchamontri Road and Khlong Ratchamontri are not interchangeable.', 'Khlong Phraya Ratchamontri is a separate name and grain.', 'Bang Khae Market and named canal-side communities cannot define South by themselves.'],
  sources: rajSources,
  claims: rajClaims,
  receipts: [...standardPlatformReceipts('ราชมนตรี-ใต้ Rajmontri-South', { google: 'Exact-label search did not resolve a governed public entity, endpoints or continuous path.', wongnai: 'Market and venue results used different grains and were not promoted.', youtube: 'No exact dated observation defined the directional name.' }), platformReceipt({ label: 'ราชมนตรี-ใต้ exact authority name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authority source defined the exact directional name or endpoints.', roundId: 'R1' }), platformReceipt({ label: 'ราชมนตรี-ใต้ local name use', platform: 'community and news search', channel: 'community_web', accessOutcome: 'no_results', outcome: 'No attributable local or community record established public use of the directional label.', roundId: 'R2' }), platformReceipt({ label: 'Ratchamontri current road works', platform: 'BMA project monitor', channel: 'official_web', accessOutcome: 'opened_results', results: [{ url: rajSources[1].canonicalUrl, disposition: 'selected_source', sourceId: 'raj-src-project', candidateIds: [], claimIds: ['raj-claim-project-cap', 'raj-claim-synthesis'] }], outcome: 'Retained one current project scope and status with point/corridor limits.', roundId: 'R1' })],
  truth: 'ราชมนตรี-ใต้ยังเป็นชื่อที่ไม่บอกว่าใต้ของถนน คลอง ตลาด หรือชุมชนใด',
  counterTruth: 'การพบชื่อราชมนตรีในแผนที่และโครงการหลายชิ้นยืนยันว่าชื่อนี้ถูกใช้ แต่ไม่ทำให้ทุก grain เป็นสถานที่เดียวกัน',
  primaryReader: 'คนที่ต้องการรู้ว่าชื่อทิศนี้ยังไม่พร้อมใช้วางแผน โดยเฉพาะคนไม่ใช้รถและคนที่ต้องพึ่งทางข้ามต่อเนื่อง',
  tasks: ['ถามผู้ใช้ถนน คนริมคลอง ผู้ค้า และหน่วยงานว่าคำว่าใต้หมายถึงอะไร', 'แยกถนน คลอง ตลาด ชุมชน และโครงการที่ชื่อใกล้กัน', 'ตรวจทางข้าม ทางเท้า ทางลาด ร่มเงา น้ำขัง แสง และทางยุติทั้งสองทิศ', 'ยืนยันงานก่อสร้าง การประปา ขนส่งสาธารณะ และขากลับในวันสำรวจ'],
  failedGateCodes: ['PRODUCT_LABEL_GRAIN_UNRESOLVED', 'ZERO_ITINERARY_READY_ANCHORS', 'CURRENT_WORKS_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'],
  unresolvedGaps: ['meaning and endpoints of South', 'road/canal/market/community relations', 'legal crossings and continuous path', 'current works and utility disruption', 'public transport and return'],
  boundaryIssues: ['The reference shape cannot make South an official public name or decide whether the intended subject is a road side, canal side, market catchment or several pieces.'],
  knownNowTh: rajClaims.map((row) => row.publicWording),
  questionsTh: ['คำว่าใต้หมายถึงฝั่งหรือช่วงใด และใครใช้ชื่อนี้จริง', 'ถนน คลอง ตลาด และชุมชนใดต้องแยกจากกัน', 'จุดข้ามถูกกฎหมายและทางต่อเนื่องทั้งไปกลับอยู่ตรงไหน', 'งานถนน การประปา ทางลาด น้ำขัง ร่มเงา ห้องน้ำ แสง และทางยุติเป็นอย่างไร'],
  safeUseTh: ['ถ้าต้องใช้ชื่อนี้ ให้ระบุฝั่ง ช่วงถนนหรือคลอง และจุดข้ามให้ครบ', 'อย่าขยายโครงการหนึ่งจุดเป็นสภาพทั้งพื้นที่', 'อย่ารวมถนนราชมนตรีกับคลองราชมนตรี', 'อย่าวางจุดแวะหรือเส้นทางจนกว่าจะรู้ว่าชื่อนี้หมายถึงที่ใดและกลับอย่างไร'],
  safeUseClaimIds: [['raj-claim-synthesis'], ['raj-claim-project-cap'], ['raj-claim-name-gap'], ['raj-claim-synthesis']],
  nextActionTh: 'ถามคนที่ใช้พื้นที่และหน่วยงานให้ตรงกันก่อนว่า “ใต้” คือฝั่งหรือช่วงใด แล้วเช็กจุดข้าม งานก่อสร้าง และทางกลับในเวลาที่จะไป',
  strengthsTh: ['แยกถนน คลอง ตลาด ชุมชน และโครงการตาม grain', 'เก็บวันที่ของงานเมืองและการรบกวนบริการ', 'ไม่สร้างปลายทางหรือเส้นทางจากชื่อภายใน'],
  sourceGaps: [sourceGap('label_owner', 'ยังไม่มีผู้ยืนยันความหมายของใต้', 'อาจพาคนไปผิดฝั่งหรือรวมหลายชุมชน', 'ต้นทางชื่อและเสียงผู้ใช้หลายบทบาท'), sourceGap('crossing_access', 'ยังไม่ตรวจจุดข้ามและทางต่อเนื่อง', 'อาจไม่ปลอดภัยหรือใช้ไม่ได้', 'สำรวจทั้งไปและกลับร่วมกับผู้ใช้ที่มีข้อจำกัด'), sourceGap('current_change', 'สถานะงานถนนและบริการเปลี่ยนได้', 'คำแนะนำอาจหมดอายุทันที', 'ตรวจหน่วยงานและภาคสนามในวันเดียวกัน')],
  english: { claims: {
    'raj-claim-name-gap': 'Authority records use Ratchamontri Road (ถนนราชมนตรี) and Khlong Ratchamontri (คลองราชมนตรี), but none defines a public place called “Rajmontri-South” or its endpoints.',
    'raj-claim-project-cap': 'A 2026 record describes one branch-soi project from Ratchamontri Road to a public endpoint. That project is not a definition of South or a description of every path today.',
    'raj-claim-railing-cap': 'The district recorded a railing installation at one canal-side point near Bang Khae Market (ตลาดบางแค) on 5 June 2025. The record describes one point, not a continuous path or its current safety.',
    'raj-claim-communities': 'A November 2025 activity record names the canal, Bang Khae Market and separate communities. They must not be merged into one place or one voice.',
    'raj-claim-utility-cap': 'A May 2026 waterworks notice uses Khlong Ratchamontri as a corridor reference. It is a dated disruption, not a permanent condition or a definition of Rajmontri-South.',
    'raj-claim-synthesis': 'Before planning around Rajmontri-South, identify whether South means a road side, canal side, market or community, and check crossings, current works and the return. The name alone cannot identify a workable meeting point, early exit, walking effort or return.',
  }, pack: { label: '“Rajmontri-South” remains an unresolved directional name.', reason: 'The road, canal, market, project and named communities are related but not interchangeable.', knownTitle: 'What the name tells you now', questionTitle: 'What to confirm before going', safeTitle: 'How to refer to it for now', questions: ['What does South refer to, and who uses this name?', 'Which road, canal, market and community places must remain separate?', 'Where are legal crossings and continuous outward and return paths?', 'What works, ramps, ponding, shade, toilets, lighting and early exits exist when you plan to go?'], safeUse: ['Use the name only with the exact side, stretch or canal and the intended crossing.', 'Do not generalise one project point to the whole area.', 'Do not merge Ratchamontri Road with Khlong Ratchamontri (คลองราชมนตรี).', 'Do not plan stops or a route until the exact place, crossing and return are clear.'], nextAction: 'Confirm what South means with regular users and authorities, then check crossings, current works and the return at more than one time.' } },
}))

// Lat Mayom ----------------------------------------------------------------
const latSources = [
  source({ id: 'lat-src-dit', url: 'https://www.dit.go.th/th/market/2383/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87/%E0%B8%81%E0%B8%A3-%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99-%E0%B8%B3%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%A5-%E0%B8%94%E0%B8%A1%E0%B8%B0%E0%B8%A2%E0%B8%A1/', title: 'ตลาดน้ำคลองลัดมะยม', publisher: 'กรมการค้าภายใน', channel: 'official_web', grade: 'A', authority: 'official market profile and named market entity', locator: '31 August 2025 page: market beside Khlong Lat Mayom, Bang Ramat Road through it, stated founding date and promotional market description', geographic: 'Khlong Lat Mayom Floating Market', temporal: 'page dated 31 August 2025; hours and operation require operator confirmation', group: 'dit_market_profile', caps: ['market_entity', 'dated_market_profile'], supports: ['a distinct named floating-market entity'], limitations: ['promotional prose is not community consensus or proof that Lat Mayom always means the market'], publishedDate: '2025-08-31' }),
  source({ id: 'lat-src-bma-monitor', url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?ID=57491&r=site%2Fprojectview', title: 'ระเบียนโครงการชุมชนและตลาดน้ำคลองลัดมะยม', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal project registry using named community and market grains', locator: 'project title and activity rows naming community and floating market separately', geographic: 'project-defined community and market contexts', temporal: 'dated project record; current visitor operation excluded', group: 'bma_talingchan_project', caps: ['official_name_usage', 'project_scope'], supports: ['separate community and market name usage'], limitations: ['does not resolve the intended product entity or public route'] }),
  source({ id: 'lat-src-tat', url: 'https://api.tat.or.th/upload/live/multimedia/8969/E-Brochure_Bangkok_%28Th%29.pdf', title: 'E-Brochure Bangkok', publisher: 'การท่องเที่ยวแห่งประเทศไทย', channel: 'official_web', grade: 'B', authority: 'official tourism framing for the floating market', locator: 'Bangkok guide pages referring to Khlong Lat Mayom Floating Market', geographic: 'visitor-oriented market entity', temporal: 'brochure date and operations require exact page check', group: 'tat_bangkok_brochure', caps: ['attributed_tourism_framing'], supports: ['floating market as a tourism referent'], limitations: ['not a legal boundary, current operator or live route'] }),
  source({ id: 'lat-src-sac', url: 'https://wikicommunity.sac.or.th/community/675', title: 'คลองลัดมะยม', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน) — วิกิชุมชน', channel: 'community_web', grade: 'B', authority: 'dated authored community profile with named sources and attributed oral/local-history material', locator: 'profile by Phatthira Sonchan, prepared 26 May 2023; separates community, canal, market and Bang Ramat contexts', geographic: 'profile-defined Khlong Lat Mayom community', temporal: 'prepared 26 May 2023; current consensus and operations excluded', group: 'sac_wikicommunity_675', caps: ['community_profile', 'attributed_local_history', 'entity_distinction'], supports: ['community, canal and market as related but distinct grains'], limitations: ['not legal boundary or current community-wide consensus'], publishedDate: '2023-05-26' }),
  source({ id: 'lat-src-nrct', url: 'https://doi.nrct.go.th/ListDoi/listDetail/10.14456%2Fgjl.2014.3', title: 'งานศึกษาชุมชนคลองลัดมะยม', publisher: 'ฐานข้อมูล DOI สำนักงานการวิจัยแห่งชาติ', channel: 'academic_archive', grade: 'A', authority: 'research metadata and bounded qualitative method', locator: '2014 record: qualitative study with seven role-selected interviewees', geographic: 'study-defined Khlong Lat Mayom community', temporal: '2014 study; not current resident consensus or operation', group: 'nrct_gjl_2014_3', caps: ['study_metadata', 'small_sample_method'], supports: ['a bounded community-process study exists'], limitations: ['seven role-selected interviewees cannot represent current residents'], publishedDate: '2014' }),
  source({ id: 'lat-src-wongnai', url: 'https://www.wongnai.com/attractions/330650PX', title: 'ตลาดน้ำคลองลัดมะยม', publisher: 'Wongnai', channel: 'review_platform', grade: 'D', authority: 'recent individual perception and field-question signal only', locator: '2025 reviews mentioning heat, road crossing, weekend use, boats and toilets', geographic: 'individual visits to the floating market', temporal: 'individual 2025 accounts; current conditions not governed', group: 'wongnai_latmayom_reviewers', caps: ['question_generation', 'individual_perception'], supports: ['field questions about heat, crossings and facilities'], limitations: ['not universal, not authority for hours, fees, safety or operation'] }),
]
const latClaims = [
  claim({ id: 'lat-claim-collision', wording: 'คำว่า “ลัดมะยม” อยู่ในชื่อคลอง ชุมชน และตลาดน้ำคนละหน่วย ทั้งสามเกี่ยวข้องกันแต่ไม่มีผู้ดูแล ทางเข้า หรือขอบเขตเดียวกัน', type: 'entity_collision', risk: 'high', support: [direct('lat-src-dit', 'market entity'), direct('lat-src-sac', 'community, canal and market distinction')], grain: 'three related public grains', cap: 'entity distinction; no merged target' }),
  claim({ id: 'lat-claim-market-road', wording: 'กรมการค้าภายในระบุว่าตลาดน้ำคลองลัดมะยมอยู่ริมคลองและมีถนนบางระมาดตัดผ่านกลางตลาด รายละเอียดนี้อธิบายเฉพาะโครงสร้างของตลาด ไม่ได้ทำให้ชื่อ “ลัดมะยม” ทั้งหมดหมายถึงตลาด', type: 'market_form', risk: 'high', support: [direct('lat-src-dit', 'market, canal and road relationship')], grain: 'floating market', cap: 'market form only; no whole-place equivalence' }),
  claim({ id: 'lat-claim-community-author', wording: 'วิกิชุมชนฉบับวันที่ 26 พฤษภาคม 2566 แยกชุมชน คลอง ตลาด และบางระมาดไว้คนละบริบท จึงช่วยเห็นความสัมพันธ์ของชื่อได้ แต่เป็นประวัติที่มีผู้เขียนและวันที่ ไม่ใช่ขอบเขตทางกฎหมายหรือความเห็นร่วมของคนปัจจุบัน', type: 'attributed_community_profile', risk: 'medium', support: [direct('lat-src-sac', 'authorship, date and named grains')], grain: 'authored community profile', cap: 'attributed profile; no current consensus' }),
  claim({ id: 'lat-claim-study-cap', wording: 'งานวิจัยปี 2557 สัมภาษณ์เชิงคุณภาพเจ็ดคนที่คัดตามบทบาท ข้อค้นพบจึงอยู่ในกลุ่มและช่วงเวลานั้น ไม่ใช่เสียงของคนลัดมะยมปัจจุบันทั้งหมด', type: 'small_sample_study_cap', risk: 'high', support: [direct('lat-src-nrct', 'year, method and seven interviewees')], grain: 'seven interviewees in one study', cap: 'small-sample interpretation only' }),
  claim({ id: 'lat-claim-tourism-cap', wording: 'เอกสารการท่องเที่ยวใช้ตลาดน้ำเป็นจุดหมาย ส่วนกรุงเทพมหานครใช้ทั้งชื่อชุมชนและตลาด ก่อนไปจึงต้องระบุให้ชัดว่าจะไปตลาด ศึกษาชุมชน หรือตามคลอง จึงจะเช็กผู้ดูแล ทางเข้า เวลา และทางกลับได้ตรงสถานที่', type: 'tourism_and_registry_grain_conflict', risk: 'high', support: [direct('lat-src-tat', 'market tourism referent'), direct('lat-src-bma-monitor', 'community and market registry grains')], grain: 'tourism market versus municipal project grains', cap: 'resolution task only; no route or opening' }),
  claim({ id: 'lat-claim-synthesis', wording: 'คลอง ชุมชน ตลาดน้ำ และบางระมาดเกี่ยวข้องกันแต่ไม่ใช่สถานที่เดียวกัน หากยังไม่ระบุว่าจะไปตลาด เรียนรู้เรื่องชุมชน หรือตามคลอง ก็ยังเลือกจุดนัด ทางเข้า พื้นที่ส่วนตัว หรือทางกลับไม่ได้', type: 'entity_resolution_synthesis', risk: 'high', support: [direct('lat-src-dit', 'market grain', 'synthesis'), direct('lat-src-sac', 'community and canal grains', 'synthesis'), direct('lat-src-bma-monitor', 'registry distinction', 'synthesis')], grain: 'opened evidence set', cap: 'resolution agenda only' }),
]
specs.push(resolutionSpec({
  kind: 'entity',
  locale: { id: ids.lat, rank: 52, slug: 'lat-mayom', nameTh: 'ลัดมะยม', nameEn: 'Lat Mayom' },
  aliases: ['ลัดมะยม', 'คลองลัดมะยม', 'ตลาดน้ำคลองลัดมะยม', 'Lat Mayom', 'Khlong Lat Mayom'],
  semanticFeature: 'unresolved name shared by a canal, community, floating market and wider Bang Ramat reference',
  sameNameConfusions: ['Khlong Lat Mayom, Khlong Lat Mayom community and Khlong Lat Mayom Floating Market are related but distinct.', 'Tourism usage cannot silently make the market the whole target.', 'A community profile does not create a legal boundary or current consensus.'],
  sources: latSources,
  claims: latClaims,
  receipts: [...standardPlatformReceipts('ลัดมะยม Lat Mayom', { google: 'Map results prioritised the floating market and could not resolve the intended entity.', wongnaiAccess: 'opened_results', wongnaiResults: [{ url: latSources[5].canonicalUrl, disposition: 'selected_source', sourceId: 'lat-src-wongnai', candidateIds: [], claimIds: [] }], wongnai: 'Recent reviews were retained only to generate field questions about heat, crossings and facilities.', youtubeAccess: 'opened_results', youtubeResults: [rejected('https://www.youtube.com/watch?v=dOmaGkCMgQI', 'rejected_unverifiable_claim', 'Lifestyle narration could not govern history, hours, community consensus or access.')], youtube: 'Video used only as a vocabulary and observation lead.' }), platformReceipt({ label: 'Khlong Lat Mayom community', platform: 'SAC WikiCommunity', channel: 'community_web', accessOutcome: 'opened_results', results: [{ url: latSources[3].canonicalUrl, disposition: 'selected_source', sourceId: 'lat-src-sac', candidateIds: [], claimIds: ['lat-claim-collision', 'lat-claim-community-author', 'lat-claim-synthesis'] }], outcome: 'Retained the authored, dated profile with attribution and grain caps.', roundId: 'R2' }), platformReceipt({ label: 'Khlong Lat Mayom media', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3A%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B9%89%E0%B8%B3%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%A5%E0%B8%B1%E0%B8%94%E0%B8%A1%E0%B8%B0%E0%B8%A2%E0%B8%A1_01.jpg', 'rejected_wrong_entity', 'The 2021 market image would prematurely choose the market while the intended entity remains unresolved.')], outcome: 'No media selected.', roundId: 'R4.5' })],
  truth: 'คลอง ชุมชน ตลาดน้ำ และบางระมาดเกี่ยวข้องกันแต่ไม่ใช่สถานที่เดียวกัน หากยังไม่ระบุว่าจะไปตลาด เรียนรู้เรื่องชุมชน หรือตามคลอง ก็ยังเลือกจุดนัด ทางเข้า พื้นที่ส่วนตัว หรือทางกลับไม่ได้',
  counterTruth: 'ความคุ้นของตลาดน้ำในสื่อท่องเที่ยวไม่ให้สิทธิ์ย่อคลองกับชุมชนทั้งหมดเหลือเพียงตลาด',
  labelClaimIds: ['lat-claim-synthesis'],
  reasonClaimIds: ['lat-claim-tourism-cap', 'lat-claim-collision'],
  primaryReader: 'คนที่กำลังตัดสินใจว่าจะไปตลาด ศึกษาชุมชน หรือเข้าใจโครงข่ายคลอง และต้องรู้ว่าชื่อเดียวกันยังพาไปคนละเรื่อง',
  tasks: ['ให้เจ้าของผลิตภัณฑ์ระบุว่าต้องการตลาด คลอง ชุมชน หรือกรอบรวมแบบใด', 'ยืนยันชื่อไทย อังกฤษ ผู้ดูแล และขอบเขตที่เหมาะกับหน่วยนั้น', 'ถ้าเลือกตลาด ให้ตรวจผู้ดำเนินการ เวลา ทางเข้า ห้องน้ำ เรือ จุดข้าม และทางกลับปัจจุบัน', 'ขอเสียงผู้อยู่อาศัยและผู้ค้าด้วยความยินยอมโดยไม่ทำวิถีชีวิตเป็นฉาก'],
  failedGateCodes: ['ENTITY_SCOPE_UNRESOLVED', 'MARKET_COMMUNITY_CANAL_COLLISION', 'ZERO_ITINERARY_READY_ANCHORS', 'CURRENT_OPERATOR_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED'],
  unresolvedGaps: ['intended entity and owner', 'accepted Thai and English names', 'current market operation if selected', 'public/private thresholds and waterways', 'arrival, crossing and return'],
  boundaryIssues: ['The reference shape may intersect several named grains but cannot choose the market, canal, community or a combined public identity.'],
  knownNowTh: latClaims.map((row) => row.publicWording),
  questionsTh: ['ชื่อนี้ตั้งใจหมายถึงตลาด คลอง ชุมชน หรือกรอบรวมแบบใด', 'ใครมีอำนาจและความชอบธรรมในการยืนยันชื่อกับขอบเขต', 'ถ้าเป็นตลาด ใครยืนยันเวลา ทางเข้า ห้องน้ำ เรือ และจุดข้ามปี 2569', 'พื้นที่ริมน้ำใดเป็นสาธารณะ ส่วนใดเป็นบ้านหรือพื้นที่ทำงาน'],
  safeUseTh: ['แยกตลาด คลอง ชุมชน และบางระมาดทุกครั้งที่อ้าง', 'อย่าใช้ประวัติปี 2566 เป็นคำแทนความเห็นหรือขอบเขตของชุมชนปัจจุบัน', 'ความร้อน ความปลอดภัย และบริการเปลี่ยนได้ จึงเช็กกับสถานที่ที่เลือกโดยตรงใกล้วันไป', 'อย่าใช้ทางเข้าตลาดแทนทางเข้าชุมชนหรือทางริมคลอง'],
  safeUseClaimIds: [['lat-claim-collision', 'lat-claim-synthesis'], ['lat-claim-community-author'], ['lat-claim-tourism-cap', 'lat-claim-synthesis'], ['lat-claim-collision', 'lat-claim-synthesis']],
  nextActionTh: 'ระบุปลายทางให้ชัดกับผู้ดูแลและคนที่ใช้ชื่อลัดมะยม จากนั้นเช็กการเปิดใช้งาน ความร้อน ความปลอดภัย ทางเข้า พื้นที่ส่วนตัว และทางกลับกับสถานที่นั้นโดยตรงใกล้วันไป',
  strengthsTh: ['แยกตลาด คลอง ชุมชน และกรอบท่องเที่ยวออกจากกัน', 'รักษาขอบเขตผู้เขียนและกลุ่มตัวอย่าง', 'ไม่เลือกตลาดเพียงเพราะผลค้นหามากกว่า'],
  sourceGaps: [sourceGap('entity_choice', 'ยังไม่มีการตัดสินหน่วยที่จะเล่า', 'อาจใช้หลักฐานและภาพผิด entity', 'การตัดสินร่วมของเจ้าของผลิตภัณฑ์ ผู้ดูแล และผู้ใช้ชื่อ'), sourceGap('current_operator', 'ถ้าเลือกตลาดยังไม่มีผู้ดำเนินการปี 2569 ที่ยืนยันครบ', 'เวลา ทางเข้า และบริการอาจผิด', 'คำยืนยันตรงจากผู้ดำเนินการ'), sourceGap('community_consent', 'เสียงชุมชนปัจจุบันยังไม่พอและงานเดิมมีตัวอย่างเล็ก', 'อาจทำคนเป็นภาพอดีตคงที่', 'เสียงยินยอมหลายบทบาทและการตรวจกลับ')],
  english: { claims: {
    'lat-claim-collision': '“Lat Mayom” appears in Khlong Lat Mayom (คลองลัดมะยม), a community name and Khlong Lat Mayom Floating Market (ตลาดน้ำคลองลัดมะยม). Official market and community sources show their relationship without making them interchangeable.',
    'lat-claim-market-road': 'The Department of Internal Trade says the floating market sits by Khlong Lat Mayom and is crossed by Bang Ramat Road (ถนนบางระมาด). This describes the market, not every use of the name Lat Mayom.',
    'lat-claim-community-author': 'The 26 May 2023 community profile distinguishes community, canal, market and Bang Ramat contexts. It is a dated, authored profile rather than a legal boundary or a current community-wide view.',
    'lat-claim-study-cap': 'A 2014 study interviewed seven role-selected participants. Its findings belong to that small sample and period, not all current residents.',
    'lat-claim-tourism-cap': 'Tourism material treats the floating market as a destination, while Bangkok uses both community and market names. Decide whether you are going to the market, learning about the community or following the canal before checking its steward, entrance and return.',
    'lat-claim-synthesis': 'The canal, community, floating market and Bang Ramat are related but not the same place. Until the purpose is clear—visiting the market, learning about the community or following the canal—the name cannot identify a meeting point, entrance, private threshold or return.',
  }, pack: { label: 'Lat Mayom (ลัดมะยม) names several related but different places.', reason: 'Tourism material foregrounds the floating market, but the canal and community remain distinct place types.', knownTitle: 'What the shared name covers', questionTitle: 'Which Lat Mayom do you mean?', safeTitle: 'How to refer to it clearly', questions: ['Do you mean the market, canal, community or a deliberate combined visit?', 'Who can legitimately confirm the Thai and English names and scope?', 'If the market is selected, who verifies 2026 hours, entrances, toilets, boats and crossings?', 'Which waterside spaces are public, and which are homes or workplaces?'], safeUse: ['Name the market, canal, community and Bang Ramat separately.', 'Do not treat the 2023 profile as a present community boundary or shared view.', 'Heat, safety and current operation can change; check them directly with the exact place close to your visit.', 'Do not use the market entrance as an entrance to the community or canal-side spaces.'], nextAction: 'Choose the exact place with its steward and people who use the name, then check current operation, heat, safety, the outward path and the return directly with that place close to your visit.' } },
}))

// Wachira Dhammasatit ------------------------------------------------------
const wacSources = [
  source({ id: 'wac-src-library', url: 'https://publicspace.bangkok.go.th/Spaces/Info/7D1C38A2-A8F2-45CD-947F-6B537A567A07', title: 'ห้องสมุดเพื่อการเรียนรู้บ้านจิรายุ-พูนทรัพย์', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal public-space record for one named learning institution and its address', locator: 'address at Wachira Dhammasatit/Sukhumvit 101/1 context and public-space entry', geographic: 'one library/museum point', temporal: 'current page reopened 2026-08-10; hours and access require live confirmation', group: 'bma_public_space_library', caps: ['institution_identity', 'address_usage'], supports: ['Wachira Dhammasatit appears in an institutional address'], limitations: ['one point cannot define the wider place or continuous access'] }),
  source({ id: 'wac-src-plan', url: 'https://webportal.bangkok.go.th/public/user_files_editor/88/ITA%2069/O4/%E0%B9%81%E0%B8%9C%E0%B8%99%E0%B8%9B%E0%B8%8F%E0%B8%B4%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%B4%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%81%E0%B8%B2%E0%B8%A3%20%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%9B%E0%B8%B5%20%E0%B8%9E.%E0%B8%A8.%202569%20%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%80%E0%B8%82%E0%B8%95.pdf?_t=1778570492', title: 'แผนปฏิบัติราชการประจำปี พ.ศ. 2569 สำนักงานเขตพระโขนง', publisher: 'สำนักงานเขตพระโขนง', channel: 'official_web', grade: 'A', authority: 'dated district plan and road/boundary context', locator: 'district context naming Sukhumvit 101/1 (Wachira Dhammasatit) among road and boundary references', geographic: 'district road context', temporal: 'FY2026 plan; not a neighbourhood definition or present street condition', group: 'phrakhanong_district_plan', caps: ['road_name_context', 'dated_administrative_context'], supports: ['Wachira Dhammasatit used as a road name'], limitations: ['does not define one community or visitor area'], publishedDate: '2026' }),
  source({ id: 'wac-src-temple-project', url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?ID=63881&r=site%2Fprojectview', title: 'กิจกรรมที่วัดวชิรธรรมสาธิตวรวิหาร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal activity record at one temple referent', locator: '2026 summer-ordination activity and earlier dated event rows', geographic: 'Wat Wachiratham Sathit Worawihan event context', temporal: 'dated 2025–2026 activity; public opening and recurrence excluded', group: 'bma_temple_activity_monitor', caps: ['dated_temple_activity', 'temple_referent'], supports: ['an active temple referent uses the name'], limitations: ['does not define the road, community or permanent visitor access'], publishedDate: '2026' }),
  source({ id: 'wac-src-procurement', url: 'https://webportal.bangkok.go.th/phrakhanong/index?cover=1', title: 'ข่าวและประกาศสำนักงานเขตพระโขนง', publisher: 'สำนักงานเขตพระโขนง', channel: 'official_web', grade: 'A', authority: 'current district index with a named branch-soi improvement item', locator: 'contract/index item for branches of Wachira Dhammasatit Soi 21', geographic: 'one or more named branch-soi work limits', temporal: 'current index lead; exact contract dates and locations require project-page confirmation', group: 'phrakhanong_procurement_index', caps: ['current_project_lead'], supports: ['road name reused in current works'], limitations: ['not whole-road condition, completion or an entity definition'] }),
  source({ id: 'wac-src-market-monitor', url: 'https://policy.bangkok.go.th/udhr/frontend/web/index.php?DEP=50100000&PSTATUS3=1&_tog1149016d=all&r=site%2Findexprojreportlist3', title: 'ระเบียนตลาดในเขตพระโขนง', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal registry distinguishing separately named market records by address', locator: 'market rows at Wachira Dhammasatit 70 and 76 near the temple context', geographic: 'separate market records along a long address corridor', temporal: 'dynamic 2026 registry; operation and visitor suitability excluded', group: 'bma_market_registry', caps: ['separate_market_names', 'address_reuse'], supports: ['the road/name occurs across distinct market addresses'], limitations: ['sensitive policy context cannot become a safety or resident-character claim'] }),
  source({ id: 'wac-src-onab', url: 'https://mahathera.onab.go.th/index.php?id=8681&url=mati', title: 'มติมหาเถรสมาคมเกี่ยวกับวัดวชิรธรรมสาธิตวรวิหาร', publisher: 'สำนักงานพระพุทธศาสนาแห่งชาติ', channel: 'official_web', grade: 'A', authority: 'official ecclesiastical record for temple identity at its date', locator: 'record naming Wat Wachiratham Sathit Worawihan', geographic: 'temple institution', temporal: 'older institutional record; current access and etiquette excluded', group: 'onab_temple_record', caps: ['temple_identity'], supports: ['temple is a distinct institutional referent'], limitations: ['not public opening, neighbourhood identity or visitor route'] }),
]
const wacClaims = [
  claim({ id: 'wac-claim-road-grain', wording: 'แผนของสำนักงานเขตใช้วชิรธรรมสาธิตเป็นชื่อถนนสุขุมวิท 101/1 ขณะที่ระเบียนอื่นใช้ชื่อนี้ในที่อยู่สถาบันและซอยย่อย จึงยังไม่ใช่ชื่อพื้นที่เดียวที่มีขอบเขตชัด', type: 'road_and_address_grain', risk: 'high', support: [direct('wac-src-plan', 'road-name context'), direct('wac-src-library', 'institutional address')], grain: 'road and address records', cap: 'name usage only; no unified entity' }),
  claim({ id: 'wac-claim-institutions', wording: 'ชื่อเดียวกันสัมพันธ์กับห้องสมุดเพื่อการเรียนรู้และวัดวชิรธรรมสาธิตวรวิหารซึ่งเป็นคนละสถาบัน การอยู่บนแนวถนนเดียวกันไม่ได้ทำให้เป็นสถานที่เดียวกัน', type: 'institution_collision', risk: 'high', support: [direct('wac-src-library', 'library entity'), direct('wac-src-onab', 'temple entity')], grain: 'two institutions', cap: 'entity distinction; no access implication' }),
  claim({ id: 'wac-claim-temple-event', wording: 'ระเบียนปี 2569 บันทึกกิจกรรมตามวันที่ที่วัดวชิรธรรมสาธิตวรวิหาร ข้อมูลนี้กล่าวถึงวัดและเหตุการณ์นั้น ไม่ใช่เวลาเปิดถาวรหรือจังหวะของพื้นที่โดยรอบ', type: 'dated_temple_activity', risk: 'high', support: [direct('wac-src-temple-project', 'dated activity rows')], grain: 'one temple event', cap: 'dated activity only; no permanent access', freshness: 'dated' }),
  claim({ id: 'wac-claim-roadwork-cap', wording: 'สำนักงานเขตมีรายการปรับปรุงซอยแยกวชิรธรรมสาธิต 21 แต่ชื่อรายการยังไม่บอกว่างานอยู่ตรงใด เสร็จแล้วหรือยัง หรือว่าทางเท้า การระบายน้ำ และการผ่านในวันนี้เป็นอย่างไร', type: 'current_project_lead', risk: 'high', support: [direct('wac-src-procurement', 'named contract/index item')], grain: 'branch-soi project lead', cap: 'project discovery only; no condition claim', freshness: 'current' }),
  claim({ id: 'wac-claim-market-plurality', wording: 'ระเบียนกรุงเทพมหานครแยกชื่อตลาดตามที่อยู่วชิรธรรมสาธิต 70 และ 76 แสดงว่าชื่อถนนถูกใช้กับกิจการหลายจุด แต่ข้อมูลตลาดไม่ควรถูกนำไปนิยามคนทั้งพื้นที่หรือความปลอดภัย', type: 'market_address_plurality', risk: 'high', support: [direct('wac-src-market-monitor', 'separate market records')], grain: 'separate market/address points', cap: 'address plurality only; no operation, safety or identity claim' }),
  claim({ id: 'wac-claim-synthesis', wording: 'วชิรธรรมสาธิตใช้เป็นทั้งชื่อถนนและส่วนหนึ่งของชื่อสถาบัน วัด ห้องสมุด และที่อยู่ตลาดหลายแห่ง จึงต้องระบุปลายทางให้เต็มก่อนเลือกจุดนัด ทางเข้า ทางไปกลับ หรือกติกาของสถานที่นั้น', type: 'entity_resolution_synthesis', risk: 'high', support: [direct('wac-src-plan', 'road grain', 'synthesis'), direct('wac-src-library', 'library point', 'synthesis'), direct('wac-src-temple-project', 'temple referent', 'synthesis'), direct('wac-src-market-monitor', 'market points', 'synthesis')], grain: 'opened evidence set', cap: 'resolution agenda only' }),
]
specs.push(resolutionSpec({
  kind: 'entity',
  locale: { id: ids.wac, rank: 53, slug: 'wachira-dhammasatit', nameTh: 'วชิรธรรมสาธิต', nameEn: 'Wachira Dhammasatit' },
  aliases: ['วชิรธรรมสาธิต', 'วชิรธรรมสาธิต 101/1', 'Wachira Dhammasatit', 'Wachiratham Sathit'],
  semanticFeature: 'unresolved name shared across a long road, branch sois, a temple, learning institution, markets and possible community references',
  sameNameConfusions: ['Sukhumvit 101/1/Wachira Dhammasatit Road is not the same entity as the temple.', 'A library, school, market or branch-soi address cannot define the whole area.', 'Station proximity cannot establish the intended referent or a continuous route.'],
  sources: wacSources,
  claims: wacClaims,
  receipts: [...standardPlatformReceipts('วชิรธรรมสาธิต Wachira Dhammasatit', { google: 'Map results mixed road, temple, school, market and venue points without resolving the intended subject.', wongnaiAccess: 'opened_results', wongnaiResults: [rejected('https://www.wongnai.com/restaurants/2964487pI', 'rejected_wrong_entity', 'A 2026 café/address listing could show name reuse but could not define the place or govern current operation.')], wongnai: 'One commercial address lead was excluded from entity and operation claims.', youtubeAccess: 'opened_results', youtubeResults: [rejected('https://www.youtube.com/watch?v=AKDLot6U7aA', 'rejected_unverifiable_claim', 'A secondary sidewalk-work video could not replace the original project record or a current field check.')], youtube: 'Video retained only as a lead to the original works record.' }), platformReceipt({ label: 'วชิรธรรมสาธิต exact public entity', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'opened_results', results: [{ url: wacSources[0].canonicalUrl, disposition: 'selected_source', sourceId: 'wac-src-library', candidateIds: [], claimIds: ['wac-claim-road-grain', 'wac-claim-institutions', 'wac-claim-synthesis'] }, { url: wacSources[2].canonicalUrl, disposition: 'selected_source', sourceId: 'wac-src-temple-project', candidateIds: [], claimIds: ['wac-claim-temple-event', 'wac-claim-synthesis'] }], outcome: 'Found distinct point institutions, not one governed neighbourhood entity.', roundId: 'R1' }), platformReceipt({ label: 'Wachira Dhammasatit current media', platform: 'Wikimedia Commons and official social', channel: 'media_repository', accessOutcome: 'no_results', outcome: 'No exact reusable image could represent an unresolved road/institution/community entity without exposing worshippers, students or residents.', roundId: 'R4.5' })],
  truth: 'วชิรธรรมสาธิตเป็นชื่อร่วมของถนน ซอย และหลายสถาบัน จึงยังไม่บอกว่าจุดหมายหรือขอบเขตใดตั้งใจหมายถึง',
  counterTruth: 'ถนน วัด ห้องสมุด และตลาดใช้ชื่อวชิรธรรมสาธิตในคนละระเบียน จึงต้องระบุปลายทางเต็มก่อนเลือกทางเข้า จุดนัด หรือทางกลับ',
  labelClaimIds: ['wac-claim-road-grain', 'wac-claim-synthesis'],
  reasonClaimIds: ['wac-claim-synthesis'],
  primaryReader: 'คนที่กำลังแยกว่าจะตามถนน ไปสถาบัน หรือสำรวจชุมชน และต้องรู้ว่าชื่อเดียวกันยังไม่พอสร้างแผน',
  tasks: ['ตัดสินว่าหน้านี้หมายถึงแนวถนน วัด สถาบัน ชุมชน หรือตลาดกลุ่มใด', 'ยืนยันการสะกด ชื่ออังกฤษ ผู้ดูแล และ thresholds ของหน่วยที่เลือก', 'ตรวจซอยแยก ทางข้าม ทางเท้า ทางลาด ความร้อน น้ำขัง ห้องน้ำ แสง และทางกลับ', 'แยกพื้นที่ศรัทธา โรงเรียน บ้าน และที่ทำงาน พร้อมกติกาการเข้าถึงและภาพ'],
  failedGateCodes: ['ENTITY_SCOPE_UNRESOLVED', 'ROAD_INSTITUTION_MARKET_COLLISION', 'ZERO_ITINERARY_READY_ANCHORS', 'CURRENT_THRESHOLDS_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED'],
  unresolvedGaps: ['intended road/institution/community grain', 'accepted name and owner', 'current public thresholds', 'transport, crossings and return', 'privacy and consent around worship, schools and homes'],
  boundaryIssues: ['The reference shape spans portions of a long road and several point entities but cannot turn them into one community or visitor experience.'],
  knownNowTh: wacClaims.map((row) => row.publicWording),
  questionsTh: ['ชื่อนี้ตั้งใจหมายถึงถนน วัด สถาบัน ชุมชน หรือตลาดกลุ่มใด', 'ใครยืนยันการสะกด ชื่ออังกฤษ และขอบเขตของสถานที่นั้น', 'จุดเข้า ทางข้าม ขนส่ง และขากลับใช้ได้จริงหรือไม่ในวันที่จะไป', 'พื้นที่ศรัทธา โรงเรียน บ้าน และที่ทำงานอนุญาตให้เข้าหรือถ่ายแบบใด'],
  safeUseTh: ['ระบุ road, soi, temple, library หรือ market ให้ชัดทุกครั้ง', 'อย่าใช้ที่อยู่หนึ่งจุดกำหนดตัวตนทั้งแนว', 'อย่าใช้กิจกรรมวัดตามวันเป็นเวลาเปิดถาวร', 'ไม่เลือกจุดนัดหรือเส้นทางจนกว่าหน่วย ทางเข้า และสิทธิ์ผ่านจะชัด'],
  safeUseClaimIds: [['wac-claim-synthesis'], ['wac-claim-road-grain'], ['wac-claim-temple-event'], ['wac-claim-synthesis']],
  nextActionTh: 'ระบุชื่อปลายทางให้เต็มกับผู้ดูแลและคนที่ใช้ชื่อนั้น แล้วเช็กทางเข้า ทางข้าม การเดินทางไปกลับ และกติกาเรื่องการเข้ากับการถ่ายภาพของสถานที่นั้นโดยเฉพาะ',
  strengthsTh: ['แยกถนน สถาบัน ตลาด และโครงการออกจากกัน', 'รักษากิจกรรมและงานก่อสร้างไว้กับวันที่', 'ไม่ใช้ชื่อที่อยู่สร้างชุมชนสมมุติ'],
  sourceGaps: [sourceGap('entity_choice', 'ยังไม่เลือกหน่วยที่จะเล่า', 'อาจพาคนไปผิดสถาบันหรือทำถนนยาวเป็นย่านเดียว', 'การตัดสินร่วมของเจ้าของผลิตภัณฑ์และผู้ดูแล'), sourceGap('thresholds_access', 'ยังไม่มีทางเข้าและการเข้าถึงปัจจุบันของหน่วยที่เลือก', 'อาจรุกล้ำพื้นที่ศรัทธา โรงเรียน บ้าน หรือที่ทำงาน', 'คำยืนยันผู้ดูแลและสำรวจภาคสนาม'), sourceGap('transport_return', 'ยังไม่รู้สถานี รถ ทางข้าม และขากลับที่เหมาะกับหน่วยนั้น', 'คนไม่ใช้รถอาจติดค้าง', 'ข้อมูลผู้ให้บริการและการทดลองทั้งสองทิศ')],
  english: { claims: {
    'wac-claim-road-grain': 'A district plan uses Wachira Dhammasatit for Sukhumvit 101/1 Road (ถนนสุขุมวิท 101/1), while other records use it in institutional and branch-soi addresses. The records describe a road and specific addresses, not one bounded place.',
    'wac-claim-institutions': 'The name is associated with both a learning library and Wat Wachiratham Sathit Worawihan (วัดวชิรธรรมสาธิตวรวิหาร). They are separate institutions, not one destination.',
    'wac-claim-temple-event': 'A 2026 registry records a dated activity at the temple. The record covers that temple event, not permanent opening or the rhythm of the surrounding area.',
    'wac-claim-roadwork-cap': 'A district index names improvement work on branches of Wachira Dhammasatit Soi 21 (ซอยวชิรธรรมสาธิต 21). The listing alone does not say exactly where the work is, whether it is complete, or how today’s footpath, drainage and passage work.',
    'wac-claim-market-plurality': 'Municipal records distinguish markets at Wachira Dhammasatit 70 and 76. This shows address reuse, not the identity, safety or character of everyone along the road.',
    'wac-claim-synthesis': 'Wachira Dhammasatit names a road and also appears in the names or addresses of a temple, library and several markets. Specify the full destination before choosing a meeting point, entrance, outward and return path, or the rules of that place.',
  }, pack: { label: 'Wachira Dhammasatit (วชิรธรรมสาธิต) can mean a road or one of several institutions along it.', reason: 'Official records use the name for a road, temple, library and markets, so specify the full destination before choosing an entrance, meeting point or return.', knownTitle: 'What the shared name covers', questionTitle: 'Which destination do you mean?', safeTitle: 'How to refer to it clearly', questions: ['Do you mean the road, temple, institution, community or a group of markets?', 'Who confirms the spelling, English name and scope?', 'Will the entrance, crossing, transport and return work on the day you plan to go?', 'What access and photography rules apply around worship, schools, homes and workplaces?'], safeUse: ['Name the road, soi, temple, library or market explicitly.', 'Do not use one address to define the whole corridor.', 'Do not convert a dated temple event into permanent opening.', 'Do not choose a meeting point or route until the destination, entrance and permission to pass are clear.'], nextAction: 'Confirm the full destination with its steward and people who use the name, then check its entrance, outward and return travel, and privacy conditions.' } },
}))

// Suan Luang Rama IX -------------------------------------------------------
const sl9Point = { lat: 13.692062, lon: 100.660481 }
const sl9Sources = [
  source({ id: 'sl9-src-greener', url: 'https://greener.bangkok.go.th/park/suan-luang-r-9/', title: 'สวนหลวง ร.๙', publisher: 'Greener Bangkok / กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'current municipal park identity, address, listed hours, fees, activities, facilities and rules', locator: 'park page: Nong Bon, Prawet address; 05:00–19:00; listed admission/activity fees, toilets and rules', geographic: 'Suan Luang Rama IX Park', temporal: 'current page reopened 2026-08-10; all operation requires day-of recheck', group: 'bma_greener_suanluang', caps: ['park_identity', 'owner_listed_hours', 'owner_listed_fees', 'owner_listed_rules', 'botanical_water_description'], supports: ['park identity and current listed operation', 'plant and water features as owner-described'], limitations: ['does not prove every gate, present flowers, ecosystem outcomes or a rail final mile', 'does not establish current opening, entrance or visiting conditions for any specific building inside the park'], publishedDate: '2026-08-10' }),
  source({ id: 'sl9-src-learning', url: 'https://learning.bangkok.go.th/location/loca_0276/', title: 'สวนหลวง ร.9', publisher: 'Bangkok Learning City', channel: 'official_web', grade: 'A', authority: 'current municipal learning-place record', locator: 'location record listing 05:00–19:00, walking/running, exercise and playground facilities', geographic: 'Suan Luang Rama IX Park learning-place entry', temporal: 'current page reopened 2026-08-10; course and operation can change', group: 'bma_learning_city', caps: ['current_place_listing', 'facility_context'], supports: ['park functions as a public learning and activity place'], limitations: ['not a gate, route, accessibility or whole-park condition source', 'does not establish current opening, entrance or visiting conditions for any specific building inside the park'] }),
  source({ id: 'sl9-src-nongbon', url: 'https://publicspace.bangkok.go.th/Spaces/Info/A0CFB11E-7CA5-41F5-B252-EAD29AB99D08', title: 'ศูนย์กีฬาทางน้ำบึงหนองบอน', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal identity for a separately named public facility', locator: 'public-space record naming Bueng Nong Bon Water Sports Center and its management context', geographic: 'Bueng Nong Bon, adjacent but distinct from Suan Luang Rama IX Park', temporal: 'current record reopened 2026-08-10; operation excluded from park claims', group: 'bma_public_space_nongbon', caps: ['separate_facility_identity'], supports: ['Nong Bon is a separately named facility'], limitations: ['its activities, hours, prices and access cannot be assigned to the park'] }),
  source({ id: 'sl9-src-mrta', url: 'https://www.mrta.co.th/th/news-release/22946', title: 'เปิดทางเชื่อมสถานีสวนหลวง ร.9 กับซีคอนสแควร์', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'rail owner statement about one exact station-to-mall connection', locator: '21 February 2025: YL15 Exit 1, station level 2 to Seacon Square level 3', geographic: 'station and mall connection only', temporal: 'opened 21 February 2025; current link should be rechecked', group: 'mrta_yellow_line', caps: ['station_exit_to_mall_link'], supports: ['Exit 1 connects the station to Seacon Square'], limitations: ['does not connect the station to a park gate or establish the return'], publishedDate: '2025-02-21' }),
  source({ id: 'sl9-src-wongnai', url: 'https://www.wongnai.com/attractions/324235ix', title: 'สวนหลวง ร. 9', publisher: 'Wongnai', channel: 'review_platform', grade: 'D', authority: 'individual recent perception and wayfinding-question signal only', locator: '2025 review signals about large scale, heat and difficulty finding an exit', geographic: 'individual visitor experience in the park', temporal: 'individual 2025 reviews; not current or representative', group: 'wongnai_suanluang_reviewers', caps: ['question_generation', 'individual_perception'], supports: ['questions about scale, heat and exit choice'], limitations: ['not authority for hours, fees, accessibility or universal conditions'] }),
  source({ id: 'sl9-src-commons', url: 'https://commons.wikimedia.org/wiki/File%3ASuan_Luang_Rama_IX_01.jpg', title: 'File:Suan Luang Rama IX 01.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact creator, licence, dimensions, capture date and camera coordinates', locator: 'file page: Boonlert, 7 December 2022, CC0, 4000×2250, camera 13.687619/100.667647', geographic: 'one garden camera point in Suan Luang Rama IX Park', temporal: 'December 2022 seasonal view; not current flowers or crowd conditions', group: 'wikimedia_suanluang_media', caps: ['media_rights', 'dated_seasonal_visual_context'], supports: ['rights-confirmed seasonal garden candidate'], limitations: ['old and seasonal; not an automatic hero'], language: 'en', category: 'media_rights' }),
]
const sl9Claims = [
  claim({ id: 'sl9-claim-park-identity', wording: 'หน้าปัจจุบันของกรุงเทพมหานครระบุชื่อและที่อยู่ของสวน พร้อมองค์ประกอบด้านพฤกษศาสตร์ พื้นที่น้ำ และกิจกรรมสาธารณะ จึงควรอ่านสวนผ่านพืช น้ำ การเรียนรู้ และงานดูแล มากกว่าคำชมว่าเขียวหรือใหญ่', type: 'park_identity_and_functions', support: [direct('sl9-src-greener', 'park identity and owner-described plant/water features'), direct('sl9-src-learning', 'public learning/activity listing')], grain: 'Suan Luang Rama IX Park and municipality-listed functions', cap: 'current municipal park-level functions; no specific-building opening, universal experience or outcome' }),
  claim({ id: 'sl9-claim-hours-fees', wording: 'กรุงเทพมหานครระบุเวลา 05.00–19.00 น. ค่าเข้าสวน 10 บาท และค่ากิจกรรมหรือยานพาหนะบางรายการ พร้อมข้อห้ามเรื่องโดรน สัตว์เลี้ยง บุหรี่ และแอลกอฮอล์; เวลา ค่าบริการ และกติกาเหล่านี้เปลี่ยนได้ จึงควรเช็กกับผู้ดูแลอีกครั้งในวันไป', type: 'current_operation_and_rules', risk: 'high', support: [direct('sl9-src-greener', 'hours, fee table and published rules')], grain: 'park operation', cap: 'current municipal park listing; day-of confirmation required', freshness: 'current' }),
  claim({ id: 'sl9-claim-nongbon-separate', wording: 'ทะเบียนกรุงเทพมหานครตั้งชื่อศูนย์กีฬาทางน้ำบึงหนองบอนเป็นสถานที่แยกต่างหาก แม้อยู่ใกล้และมีบริบทผู้ดูแลเกี่ยวเนื่องกัน จึงห้ามย้ายกิจกรรมทางน้ำ เวลา หรือค่าบริการของบึงมาใส่สวน', type: 'adjacent_entity_distinction', risk: 'high', support: [direct('sl9-src-nongbon', 'separately named facility')], grain: 'two adjacent public facilities', cap: 'identity distinction; no transferred operation' }),
  claim({ id: 'sl9-claim-station-mall', wording: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทยระบุว่าทางออก 1 ของสถานีสวนหลวง ร.9 เชื่อมชั้น 2 ของสถานีกับชั้น 3 ของซีคอนสแควร์ รายละเอียดนี้จบที่ห้างและไม่ได้บอกประตูสวนหรือทางกลับ', type: 'station_to_mall_not_park', risk: 'high', support: [direct('sl9-src-mrta', 'Exit 1 station-to-mall connection')], grain: 'station-to-mall link', cap: 'exact link only; no park final mile', freshness: 'dated' }),
  claim({ id: 'sl9-claim-plant-water', wording: 'หน้าสวนของกรุงเทพมหานครอธิบายสวนพฤกษศาสตร์ แปลงพืช และพื้นที่น้ำเป็นองค์ประกอบที่จัดการเพื่อการเรียนรู้ จึงชวนสังเกตว่าพืช น้ำ และงานดูแลเชื่อมกันเป็นระบบอย่างไร', type: 'owner_described_plant_water_systems', support: [direct('sl9-src-greener', 'botanical and water-feature descriptions')], grain: 'municipality-described park systems', cap: 'observation frame only; no measured ecosystem outcome or species count' }),
  claim({ id: 'sl9-claim-building-access-gap', wording: 'อาคารเรียนรู้แต่ละหลังยังไม่มีเวลาเปิด ทางเข้า หรือเงื่อนไขที่หน้านี้นำไปใช้วางแผนได้ จึงไม่เสนออาคารใดเป็นจุดแวะ', type: 'specific_building_operation_unverified', risk: 'high', support: [direct('sl9-src-greener', 'park-level operation and explicit source limitation', 'context_only'), direct('sl9-src-learning', 'park-level learning/activity listing and explicit source limitation', 'context_only')], grain: 'specific buildings inside the park', cap: 'current page-coverage constraint only; no museum, library, building identity, opening or access claim', freshness: 'current' }),
  claim({ id: 'sl9-claim-synthesis', wording: 'ก่อนมองพืชกับน้ำภายในสวน ต้องแยกสถานี ห้าง สวน และบึงออกจากกันก่อน ส่วนเส้นทางที่ใช้ได้จริงยังขึ้นกับประตู การมาถึง ทางข้าม และขากลับที่ตรงกัน', type: 'evidence_bound_gate_and_systems_synthesis', risk: 'high', support: [direct('sl9-src-mrta', 'station-to-mall cap', 'synthesis'), direct('sl9-src-greener', 'park systems and operation', 'synthesis'), direct('sl9-src-nongbon', 'adjacent entity distinction', 'synthesis')], grain: 'focused park-gate and systems story frame', cap: 'editorial synthesis; no route or universal experience' }),
]
const sl9Candidates = evidenceCandidates({ prefix: 'sl9', point: sl9Point, labels: [
  { name: 'park identity and municipal steward context', basket: 'park_identity', sourceIds: ['sl9-src-greener', 'sl9-src-learning'] },
  { name: 'botanical learning function', basket: 'botanical_learning', sourceIds: ['sl9-src-greener', 'sl9-src-learning'] },
  { name: 'public learning-place context with building operation withheld', basket: 'cultural_learning', sourceIds: ['sl9-src-learning', 'sl9-src-greener'] },
  { name: 'municipality-listed hours and live-check rule', basket: 'current_operation', sourceIds: ['sl9-src-greener'] },
  { name: 'admission and activity fee distinction', basket: 'fee_literacy', sourceIds: ['sl9-src-greener'] },
  { name: 'published park-use rules', basket: 'shared_space_rules', sourceIds: ['sl9-src-greener'] },
  { name: 'plant-system observation', basket: 'plant_system', sourceIds: ['sl9-src-greener'] },
  { name: 'water-system observation', basket: 'water_system', sourceIds: ['sl9-src-greener'] },
  { name: 'Nong Bon separate-facility check', basket: 'entity_boundary', sourceIds: ['sl9-src-nongbon'] },
  { name: 'YL15 Exit 1 to Seacon link', basket: 'arrival_contradiction', sourceIds: ['sl9-src-mrta'] },
  { name: 'individual exit-finding question', basket: 'wayfinding_question', sourceIds: ['sl9-src-wongnai'] },
  { name: 'December 2022 seasonal media gap', basket: 'media_gap', sourceIds: ['sl9-src-commons'] },
] })
const sl9Prewriting = sourcePrewriting({ prefix: 'sl9', truth: 'สวนหลวง ร.9 อ่านได้ดีที่สุดเมื่อชื่อสถานีไม่กลบประตูจริง และเมื่อพืชกับน้ำถูกมองเป็นระบบที่มีผู้ดูแล', counterTruth: 'สถานีชื่อเดียวกันเชื่อมตรงเข้าห้าง ไม่ได้เชื่อมเข้าประตูสวน และบึงหนองบอนไม่ใช่ชุดกิจกรรมเดียวกับสวน', localAgency: 'ผู้ดูแลสวน นักพฤกษศาสตร์ เจ้าหน้าที่ ผู้ใช้สวน และผู้ดูแลบึงกำหนดกติกา เวลา และสิทธิ์ของแต่ละพื้นที่', primaryReader: 'คนสนใจพืช ระบบน้ำ หรือการเดินระยะยาวที่พร้อมเลือกประตูก่อนออกเดิน และไม่ใช้ชื่อสถานีแทนเส้นทาง', claims: sl9Claims, spines: [
  spine('selected', 'เริ่มจากความขัดของชื่อสถานีที่เชื่อมเข้าห้าง แล้วกลับมาอ่านสวนผ่านพืช น้ำ ผู้ดูแล และประตูที่ยังต้องตรวจจริง', ['sl9-claim-station-mall', 'sl9-claim-park-identity', 'sl9-claim-plant-water', 'sl9-claim-synthesis'], 'เลือกเพราะแก้ความเข้าใจผิดที่เปลี่ยนแผนและยังให้แกนเรื่องเฉพาะสวน'),
  spine('publishable_alternate', 'แยกสวนออกจากบึงหนองบอนก่อน เพื่อไม่ย้ายกิจกรรม เวลา และกติกาข้ามผู้ดูแล', ['sl9-claim-nongbon-separate', 'sl9-claim-synthesis'], 'เก็บเพราะลดความสับสนที่มีผลต่อการเตรียมตัว'),
  spine('publishable_alternate', 'อ่านเวลา ค่าเข้า และข้อห้ามเป็นข้อมูลปฏิบัติการที่ต้องเช็กซ้ำ ไม่ใช่ส่วนประดับของบทความ', ['sl9-claim-hours-fees', 'sl9-claim-synthesis'], 'เก็บเพราะช่วยตัดสินใจโดยไม่ทำข้อมูลเปลี่ยนได้เป็นคำสัญญา'),
  spine('rejected_station_walk', 'ลงสถานีสวนหลวง ร.9 แล้วเดินเข้าสวนได้ตรงและง่าย', ['sl9-claim-station-mall'], 'ปฏิเสธเพราะหลักฐานยืนยันเพียงทางเชื่อมสถานีกับห้าง'),
  spine('rejected_green_oasis', 'สวนคือโอเอซิสใหญ่ เงียบ เย็น และเหมาะกับทุกคน', ['sl9-claim-park-identity'], 'ปฏิเสธคำชมทั่วไปและประสบการณ์สากลที่ไม่มีหลักฐาน'),
], hooks: [
  hook('selected_publishable', 'ชื่อสถานีสวนหลวง ร.9 พาคุณเข้าห้างได้แน่กว่าพาเข้าประตูสวน—จึงควรเลือกประตูก่อนเลือกขบวนรถ', 'station_name_trap', ['sl9-claim-station-mall', 'sl9-claim-synthesis'], 'เป็นข้อมูลตัดสินใจที่เฉพาะและจำง่าย'),
  hook('publishable_alternate', 'ทางออก 1 เชื่อมสถานีกับซีคอนสแควร์ รายละเอียดที่ชัดนี้สำคัญเพราะมันไม่ได้พูดถึงสวนเลย', 'link_endpoint', ['sl9-claim-station-mall'], 'ใช้ endpoint ที่ยืนยันเพื่อกัน route inference'),
  hook('publishable_alternate', 'สวนกับบึงอยู่ใกล้กัน แต่เรือและกติกาไม่ควรถูกย้ายข้ามชื่อ', 'adjacent_not_same', ['sl9-claim-nongbon-separate'], 'แก้ entity confusion แบบกระชับ'),
  hook('publishable_alternate', 'ค่าเข้าสวน 10 บาทเป็นข้อมูลปัจจุบันที่ต้องเช็ก ไม่ใช่ความจริงอมตะบนป้ายบทความ', 'volatile_fee', ['sl9-claim-hours-fees'], 'ย้ำ freshness ตรงข้างตัวเลข'),
  hook('publishable_alternate', 'แปลงพืชกับพื้นที่น้ำทำให้สวนเป็นระบบเรียนรู้ ไม่ใช่พื้นสีเขียวว่าง ๆ', 'plant_water_system', ['sl9-claim-plant-water', 'sl9-claim-park-identity'], 'เฉพาะเรื่องและให้ผู้อ่านรู้ว่าจะมองอะไร'),
  hook('publishable_alternate', 'พืช น้ำ และกิจกรรมสาธารณะทำให้การเดินมีชั้นการเรียนรู้ โดยไม่ต้องอ้างอาคารที่ยังไม่ยืนยันการเปิด', 'learning_layers', ['sl9-claim-park-identity'], 'รักษาชั้นการเรียนรู้ไว้ที่ระดับที่หน้าปัจจุบันรองรับ'),
  hook('publishable_alternate', 'อาคารเรียนรู้แต่ละหลังยังต้องมีแหล่งปัจจุบันของตัวเองก่อนเสนอเป็นจุดแวะ', 'building_operation_gap', ['sl9-claim-building-access-gap'], 'เก็บช่องว่างการเปิดอาคารเป็นข้อจำกัดแทนการใช้ระเบียนเก่า'),
  hook('publishable_alternate', 'ภาพดอกไม้เดือนธันวาคมบอกฤดูกาลของภาพ ไม่ได้บอกว่าวันนี้ดอกกำลังบาน', 'seasonal_image_cap', ['sl9-claim-synthesis'], 'กันภาพเก่ากลายเป็นคำสัญญา'),
  hook('rejected_biggest', 'สวนหลวง ร.9 คือสวนที่ใหญ่ที่สุดและดีที่สุดในกรุงเทพฯ', 'ranking_superlative', ['sl9-claim-park-identity'], 'ปฏิเสธอันดับและคำว่าดีที่สุด'),
  hook('rejected_free', 'เข้าฟรีและใช้ทุกกิจกรรมได้โดยไม่เสียค่าใช้จ่าย', 'fee_falsehood', ['sl9-claim-hours-fees'], 'ขัดข้อมูลเจ้าของพื้นที่ที่เปิดตรวจ'),
  hook('rejected_stepfree', 'ทางจากสถานีถึงทุกส่วนของสวนไร้ขั้น', 'accessibility_promise', ['sl9-claim-station-mall'], 'ไม่มีการตรวจประตูและทางต่อเนื่อง'),
  hook('rejected_nongbon_transfer', 'ลงสถานีแล้วไปเล่นกีฬาทางน้ำในสวนได้เลย', 'entity_transfer', ['sl9-claim-nongbon-separate', 'sl9-claim-station-mall'], 'ย้ายทั้งสถานที่ กิจกรรม และเส้นทางโดยไม่มีหลักฐาน'),
] })
const sl9Chapters = [
  { chapterId: 'sl9-scene-arrival', kicker: 'ชื่อเดียว จุดจบคนละแห่ง', title: 'อ่านปลายทางของทางเชื่อมก่อนอ่านชื่อสถานี', body: `${sl9Claims[3].publicWording} ${sl9Claims[6].publicWording}`, claimIds: ['sl9-claim-station-mall', 'sl9-claim-synthesis'], sourceIds: ['sl9-src-mrta', 'sl9-src-greener', 'sl9-src-nongbon'] },
  { chapterId: 'sl9-scene-systems', kicker: 'สวนไม่ใช่พื้นสีเขียวว่าง', title: 'ตามพืช น้ำ และงานดูแล', body: `${sl9Claims[0].publicWording} ${sl9Claims[4].publicWording}`, claimIds: ['sl9-claim-park-identity', 'sl9-claim-plant-water'], sourceIds: ['sl9-src-greener', 'sl9-src-learning'], respectNote: 'อยู่บนทางที่อนุญาต ไม่เหยียบแปลง และไม่ทำผู้ใช้สวนเป็นฉาก' },
  { chapterId: 'sl9-scene-separation', kicker: 'ข้างกันไม่ใช่ที่เดียวกัน', title: 'แยกสวน บึง และข้อมูลเปลี่ยนได้', body: `${sl9Claims[2].publicWording} ${sl9Claims[1].publicWording} ${sl9Claims[5].publicWording}`, claimIds: ['sl9-claim-nongbon-separate', 'sl9-claim-hours-fees', 'sl9-claim-building-access-gap'], sourceIds: ['sl9-src-nongbon', 'sl9-src-greener', 'sl9-src-learning'] },
]
const sl9Modules = makeSourceModules({ prefix: 'sl9', surface: c10ReaderSurfaces.sl9, scopeNote: 'ฉบับนี้ช่วยแยกสถานี ห้าง สวน และบึงออกจากกัน ก่อนอ่านสวนผ่านพืช น้ำ และงานดูแล โดยยังไม่สร้างเส้นทางจากชื่อสถานี', truthStatement: 'สวนหลวง ร.9 ชัดขึ้นเมื่อเลือกประตูให้ถูกและมองพืชกับน้ำเป็นระบบที่มีผู้ดูแล', quickAnswer: 'เหมาะกับคนสนใจพฤกษศาสตร์ ระบบน้ำ และงานดูแลสวนที่พร้อมเลือกประตูกับเช็กขากลับ; ยังไม่เหมาะกับคนที่พึ่งชื่อสถานีหรือคนที่ต้องใช้ทางสั้นไร้ขั้น', goodFor: 'คนเรียนรู้พืช นักออกแบบภูมิทัศน์ และนักเดินที่พร้อมเช็กเวลา ค่าเข้า กติกา ประตู และความร้อน', lessIdealFor: 'ผู้ที่ต้องการลงรถไฟแล้วถึงสวนทันที กิจกรรมบึงหนองบอน หรือทางสั้นไร้ขั้นที่พร้อมใช้', mainFriction: 'ก่อนออกควรเช็กประตูสวน การต่อจากสถานีหรือรถอื่น ทางข้าม น้ำดื่ม จุดพัก ความร้อน การเข้าถึง และขากลับพร้อมกัน', headline: 'สวนหลวง ร.9: อย่าให้ชื่อสถานีเลือกประตูแทนคุณ', pullLine: 'เมื่อแยกสวนออกจากห้างและบึงได้ พืช น้ำ และงานดูแลจึงกลับมาเป็นเรื่องหลัก', paragraphs: [
  { text: `อ่านปลายทางของทางเชื่อมก่อนเชื่อชื่อสถานี ${sl9Claims[3].publicWording} ${sl9Claims[6].publicWording}`, claimIds: ['sl9-claim-station-mall', 'sl9-claim-synthesis'], sourceIds: ['sl9-src-mrta', 'sl9-src-greener', 'sl9-src-nongbon'] },
  { text: `ตามพืช น้ำ และงานดูแลเข้าไปในสวน ${sl9Claims[0].publicWording} ${sl9Claims[4].publicWording}`, claimIds: ['sl9-claim-park-identity', 'sl9-claim-plant-water'], sourceIds: ['sl9-src-greener', 'sl9-src-learning'] },
  { text: `แยกสถานที่ข้างกันออกจากกัน ${sl9Claims[2].publicWording}`, claimIds: ['sl9-claim-nongbon-separate'], sourceIds: ['sl9-src-nongbon'] },
], chapters: sl9Chapters, honestNote: 'เวลา ค่าบริการ และกติกาเปลี่ยนได้; หน้านี้ไม่มีเวลาเปิดหรือทางเข้าของอาคารเรียนรู้แต่ละหลัง และทางออก 1 ตามหน้า MRTA จบที่ห้าง ไม่ใช่สวน', aftertaste: 'สวนอาจติดอยู่ในความจำไม่ใช่เพราะขนาด แต่เพราะคุณเห็นว่าแปลงพืช น้ำ ประตู และคนดูแลทำงานร่วมกันอย่างไร', claims: sl9Claims, comfort: ['วางน้ำ กันแดด จุดพัก และทางยุติก่อนเริ่มเดิน', 'ตรวจเวลา ค่าเข้า กติกา ประตู และขากลับจากผู้ดูแลใกล้วันมา'], etiquette: ['อยู่บนทางที่อนุญาตและไม่เหยียบแปลง', 'ไม่จัดผู้ใช้สวนเป็นฉากและเคารพข้อห้ามปัจจุบัน', 'ไม่ย้ายกิจกรรมหรือกติกาของบึงมาไว้ในสวน'], faqs: [{ q: 'ลงสถานีสวนหลวง ร.9 แล้วเข้าสวนได้เลยไหม?', a: 'MRTA ระบุว่าทางออก 1 เชื่อมกับซีคอนสแควร์; เลือกประตูสวนและเช็กทางไปกลับแยกต่างหาก', claimIds: ['sl9-claim-station-mall'], sourceIds: ['sl9-src-mrta'] }, { q: 'สวนกับบึงหนองบอนเป็นที่เดียวกันไหม?', a: 'ไม่ใช่ กรุงเทพมหานครมีทะเบียนศูนย์กีฬาทางน้ำบึงหนองบอนแยกจากสวน จึงต้องเช็กกิจกรรมและทางเข้าคนละแห่ง', claimIds: ['sl9-claim-nongbon-separate'], sourceIds: ['sl9-src-nongbon'] }, { q: 'สวนเปิดและคิดค่าเข้าอย่างไร?', a: 'หน้ากรุงเทพมหานครระบุ 05.00–19.00 น. ค่าเข้า 10 บาท และค่าบางกิจกรรม; เช็กซ้ำใกล้วันไป', claimIds: ['sl9-claim-hours-fees'], sourceIds: ['sl9-src-greener'] }, { q: 'ควรดูอะไรนอกจากดอกไม้?', a: 'ดูว่าพืช พื้นที่น้ำ กิจกรรมสาธารณะ และงานดูแลเชื่อมกันเป็นระบบอย่างไร โดยยังไม่ถือว่าอาคารใดเปิดให้แวะ', claimIds: ['sl9-claim-park-identity', 'sl9-claim-plant-water', 'sl9-claim-building-access-gap'], sourceIds: ['sl9-src-greener', 'sl9-src-learning'] }], routeTitle: 'ไม่มีเส้นจากสถานีจนกว่าประตู ทางข้าม จุดพัก และขากลับจะตรวจพร้อมกัน', routeMapNote: 'จุดบนแผนที่แยกสถานี ห้าง สวน และบึงตามหน้าที่ อย่าใช้เป็นคำแนะนำการเดิน', routeArrival: 'ทางออก 1 ถึงซีคอนสแควร์เป็นข้อเท็จจริงเฉพาะทางเชื่อม ไม่ใช่ช่วงสุดท้ายถึงสวน', routeTiming: 'ไม่กำหนดระยะเวลา; เลือกประตูแล้วเช็กความร้อน จุดพัก เวลาอาคาร และขากลับใกล้วันไป' })

const sl9SourcesForClaims = (claimIds) => [...new Set(claimIds.flatMap((claimId) =>
  sl9Claims.find((row) => row.claimId === claimId).support.map((row) => row.sourceId),
))]
const setSl9DecisionBinding = (module, field, claimIds) => {
  module.claimRefs[field] = claimIds
  module.sourceRefs[field] = sl9SourcesForClaims(claimIds)
}
setSl9DecisionBinding(sl9Modules.identity, 'quickAnswer', ['sl9-claim-park-identity', 'sl9-claim-plant-water', 'sl9-claim-station-mall', 'sl9-claim-synthesis'])
setSl9DecisionBinding(sl9Modules.decision, 'goodFor', ['sl9-claim-park-identity', 'sl9-claim-plant-water', 'sl9-claim-hours-fees', 'sl9-claim-synthesis'])
setSl9DecisionBinding(sl9Modules.decision, 'lessIdealFor', ['sl9-claim-station-mall', 'sl9-claim-nongbon-separate', 'sl9-claim-synthesis'])

specs.push(makeResearchSpec({
  locale: { id: ids.sl9, rank: 56, slug: 'suan-luang-rama-ix', nameTh: 'สวนหลวง ร.9', nameEn: 'Suan Luang Rama IX' },
  aliases: ['สวนหลวง ร.9', 'สวนหลวง ร.๙', 'Suan Luang Rama IX', 'King Rama IX Park'],
  semanticFeature: 'Suan Luang Rama IX Park, distinguished from the same-name Yellow Line station, Seacon Square connection and adjacent Bueng Nong Bon facility',
  sameNameConfusions: ['Suan Luang Rama IX station Exit 1 connects to Seacon Square, not automatically to a park gate.', 'Bueng Nong Bon Water Sports Center is a separately named facility.', 'Seasonal images and old BTS directions cannot govern current arrival or garden condition.'],
  entityStatus: 'resolved_named_park_adjacent_entities_and_end_to_end_arrival_unverified',
  entityEvidence: ['sl9-src-greener', 'sl9-src-learning', 'sl9-src-nongbon', 'sl9-src-mrta'],
  sources: sl9Sources,
  candidates: sl9Candidates,
  claims: sl9Claims,
  conflicts: [{ conflictId: 'sl9-conflict-station-name', topic: 'same-name station versus actual park gate', positions: [{ sourceIds: ['sl9-src-mrta'], statement: 'The confirmed Exit 1 link ends at Seacon Square.' }, { sourceIds: ['sl9-src-greener', 'sl9-src-learning'], statement: 'Current Bangkok pages establish the separately named park and park-level functions.' }], resolution: 'Publish no station-to-park route until one gate, every crossing and the return are checked.', status: 'omit_pending_field_check' }, { conflictId: 'sl9-conflict-nongbon', topic: 'adjacent park and water-sports facility', positions: [{ sourceIds: ['sl9-src-nongbon'], statement: 'BMA records Bueng Nong Bon as a separately named facility.' }, { sourceIds: ['sl9-src-greener'], statement: 'The park page lists its own activities, fees and rules.' }], resolution: 'Keep identities and operations separate; transfer no activity or fee.', status: 'resolved_with_entity_separation' }],
  prewriting: sl9Prewriting,
  failedGateCodes: ['PARK_GATE_UNVERIFIED', 'STATION_TO_PARK_LAST_MILE_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED', 'RETURN_PATH_UNVERIFIED'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no itinerary CTA', 'no ecological outcome claim', 'no present flower promise', 'no selected hero'],
  unresolvedGaps: ['one current park gate and exact threshold', 'station/bus/taxi approach and every crossing', 'heat, water, toilets, rest and step-free conditions', 'building hours and return', 'fresh permission-aware non-seasonal media'],
  boundaryIssues: ['The reference search frame contains park area, while the station-to-mall link and adjacent facility operate at separate points and must never become route anchors by name similarity.'],
  media: [],
  mediaSelectionReview: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: ['exact_source_page_not_retained_in_current_rebuild', 'exact_original_not_reopened_in_current_rebuild', 'currentness_not_revalidated_for_prior_file', 'story_fit_seasonal_garden_not_gate_and_systems_story'],
    note: 'The baseline seed Suan_Luang_Rama_IX_-_Chai_Chon_building_with_the_flower_garden_and_the_lake.jpg has no matching current media-ledger or pilot-cache row, so its exact page, original, camera/crop and privacy checks are not retained. The separately reopened December 2022 CC0 seasonal garden file is a different candidate and cannot represent current flowers, conditions or the selected gate-and-systems story; no hero is selected.',
  },
  mediaNote: 'media_gap: no current image passed rights, camera location, privacy, freshness and gate-and-systems story fit together.',
  reviewNotes: ['Keep station-to-mall and station-to-park statements separate.', 'Keep Bueng Nong Bon activities out of the park.', 'Put a live-check caveat beside hours, fees and rules.', 'Do not select the December 2022 image as an evergreen hero.'],
  receipts: [...standardPlatformReceipts('สวนหลวง ร.9 Suan Luang Rama IX', { google: 'Map discovery could not establish a verified station-to-gate path or return.', wongnaiAccess: 'opened_results', wongnaiResults: [{ url: sl9Sources.find((row) => row.sourceId === 'sl9-src-wongnai').canonicalUrl, disposition: 'selected_source', sourceId: 'sl9-src-wongnai', candidateIds: ['sl9-cand-11'], claimIds: [] }], wongnai: 'Recent reviews were retained only as individual wayfinding and heat questions; no public claim depends on them.', youtubeAccess: 'opened_results', youtubeResults: [rejected('https://www.youtube.com/watch?v=NUxYKDT-L7M', 'rejected_stale_or_undated', 'A 2023 seasonal event video cannot govern 2026 flowers, opening, gates or transit.')], youtube: 'Seasonal video excluded from current operation and arrival claims.' }), platformReceipt({ label: 'Suan Luang Rama IX station Exit 1', platform: 'MRTA', channel: 'operator_or_owner', accessOutcome: 'opened_results', results: [{ url: sl9Sources.find((row) => row.sourceId === 'sl9-src-mrta').canonicalUrl, disposition: 'selected_source', sourceId: 'sl9-src-mrta', candidateIds: ['sl9-cand-10'], claimIds: ['sl9-claim-station-mall', 'sl9-claim-synthesis'] }], outcome: 'Retained the exact station-to-mall endpoint; rejected any inferred park route.', roundId: 'R1' }), platformReceipt({ label: 'Suan Luang Rama IX garden image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected(sl9Sources.find((row) => row.sourceId === 'sl9-src-commons').canonicalUrl, 'rejected_stale_or_undated', 'The December 2022 garden view is seasonal and cannot represent current flowers, crowding, access or operation.')], outcome: 'No hero selected.', roundId: 'R4.5' })],
  publicData: {
    primaryAudienceTh: ['คนสนใจพืช ระบบน้ำ และการเรียนรู้ในสวนที่พร้อมเลือกประตูกับผู้ดูแลก่อนออกเดิน', 'คนไม่ใช้รถ คนมาเอง และผู้ที่ต้องรู้ว่าทางออก 1 ตามหน้า MRTA จบที่ห้าง ไม่ใช่ประตูสวน'],
    mappedClaimIds: sl9Claims.map((row) => row.claimId),
    routeCandidateIds: [],
    modules: sl9Modules,
    limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลา เพราะยังต้องเช็กประตู ทางข้าม การต่อรถ จุดพัก และขากลับพร้อมกัน', 'ทางออก 1 ของสถานีเชื่อมซีคอนสแควร์และจบที่ห้าง; เลือกประตูสวนแยกต่างหาก', 'บึงหนองบอนเป็นสถานที่แยก และหน้านี้ไม่มีเวลาเปิดหรือทางเข้าของอาคารเรียนรู้แต่ละหลัง', 'ดอกไม้ ความร้อน และสภาพทางในวันใช้ยังต้องเช็กใกล้วันไป'],
    quality: quality({ strengthsTh: ['แยกสถานี ห้าง สวน และบึงด้วยแหล่งเจ้าของ', 'มีข้อมูลปฏิบัติการปัจจุบันพร้อม caveat ติดข้ออ้าง', 'เรื่องให้ผู้อ่านเห็นพืช น้ำ และงานดูแลแทนคำชมทั่วไป', 'ตอบ fit/misfit และป้องกัน route inference จากชื่อ'], gaps: [sourceGap('park_gate', 'ยังไม่รู้ว่าประตูสวนใดเหมาะกับการมาถึงแต่ละแบบ', 'อาจพาไปผิดด้านหรือข้ามทางที่ใช้ไม่ได้', 'ผู้ดูแลประตู พิกัด และสำรวจ threshold'), sourceGap('last_mile_return', 'ยังไม่ตรวจจากสถานีหรือรถอื่นถึงสวนและกลับ', 'คนไม่ใช้รถอาจติดค้าง', 'สำรวจทั้งสองทิศพร้อมทางข้าม'), sourceGap('comfort_access', 'น้ำ จุดพัก ความร้อน ห้องน้ำ และทางไร้ขั้นยังไม่ตรวจครบ', 'ผู้อ่านอาจประเมินแรงผิด', 'สำรวจหลายช่วงกับผู้ใช้ที่มีข้อจำกัด'), sourceGap('current_media', 'ยังไม่มีภาพใหม่ที่เล่าระบบสวนโดยไม่สัญญาฤดูกาล', 'ภาพเก่าอาจทำให้เข้าใจดอกไม้และสภาพผิด', 'ภาพใหม่ที่มีสิทธิ์ พิกัด และ privacy review')], nextActionsTh: ['ระบุประตูและผู้ดูแลปัจจุบัน', 'เดินการมาถึงกับขากลับทุกช่วง', 'สำรวจพืช น้ำ ความร้อน และจุดพักอย่างเคารพผู้ใช้สวน'] }),
  },
}))

sl9Modules.story.honestNote = 'เวลา ค่าบริการ และกติกาเปลี่ยนได้ หน้านี้ไม่มีเวลาเปิดหรือทางเข้าของอาคารเรียนรู้แต่ละหลัง และทางเชื่อมที่ระบุไว้จบที่ห้าง ไม่ใช่สวน'
sl9Modules.scopeNote = 'แยกสถานี ห้าง สวน และบึงออกจากกันก่อน แล้วจึงอ่านสวนผ่านพืช น้ำ และงานดูแล—ชื่อสถานีเดียวกันไม่ใช่เส้นทางเดิน'

// English reader editions --------------------------------------------------
registerC7EnglishDefinition(ids.rgn, {
  claims: {
    'rgn-claim-two-edges': 'Bangkok’s public-space record describes Santiphap Park (สวนสันติภาพ) as joining Ratchawithi Road (ถนนราชวิถี) and Rang Nam Road (ถนนรางน้ำ). The park can therefore be read as everyday passage as well as a destination.',
    'rgn-claim-park-rules': 'Current city pages list the park at 05:00–21:00 and limit filming to the multipurpose yard rather than lawns, the playground or the walk-run track. Operations still need a day-of check.',
    'rgn-claim-event-friction': 'The 5 May 2026 Rangnam Street Food planning meeting addressed waste, cleanliness, resident noise, traffic, schools, communities and operators together. A temporary event had to negotiate everyday residence and passage.',
    'rgn-claim-event-expired': 'The event was scheduled for 11–19 May 2026 and has ended. Do not expect Rang Nam to operate as the same food street every day.',
    'rgn-claim-study-cap': 'A Santiphap Park thesis sampled 286 park users and 13 surrounding-property managers. Its findings belong to that study, not to everyone using Rang Nam today.',
    'rgn-claim-street-vending-cap': 'A WIEGO policy brief uses Soi Rang Nam (ซอยรางน้ำ) to discuss street vending and public space. It synthesises earlier work rather than providing a 2026 vendor register or pavement report.',
    'rgn-claim-synthesis': 'Rang Nam shares time among passers-by, residents, park users, traders and event visitors. A nine-day event is not a permanent street identity, and Victory Monument station (สถานีอนุสาวรีย์ชัยสมรภูมิ) does not tell you which park gate to use or how to return.',
  },
  reader: {
    scopeNote: 'Read Rang Nam through a park joining two street edges, public-space rules and the negotiations behind an ended food event—without turning the whole road into a permanent festival.',
    truthStatement: 'Rang Nam gains weight when park, street, trade and temporary events are seen sharing time among several groups.',
    quickAnswer: 'Good for readers of public space and street economy who can keep passage clear; poor for a timed food crawl or anyone who needs a quiet, step-free route from the station.',
    goodFor: 'Urban readers interested in neighbourhood parks and street trade who can separate a temporary event from everyday life.',
    lessIdealFor: 'Anyone needing all venues open, a permanent night market, quiet conditions or a station approach ready to follow.',
    friction: 'Before you go, check the current operators, chosen park gate, crossings, heat, toilets, station approach and return together.',
    headline: 'Rang Nam: a street that shares time',
    pullLine: 'The useful detail is not a venue count, but who must pass, who must rest and whom a temporary event must negotiate with.',
    paragraphs: [{ lead: 'Begin with everyday passage.', claimIds: ['rgn-claim-two-edges'] }, { lead: 'Put operational friction before event branding.', claimIds: ['rgn-claim-event-friction', 'rgn-claim-event-expired'] }, { lead: 'Keep studies, policy and today distinct.', claimIds: ['rgn-claim-study-cap', 'rgn-claim-street-vending-cap', 'rgn-claim-synthesis'] }],
    chapters: [{ chapterId: 'rgn-scene-passage', kicker: 'A park with two street edges', title: 'Begin with people passing through', claimIds: ['rgn-claim-two-edges', 'rgn-claim-park-rules'], respectNote: 'Stop only where you do not obstruct walkers, runners or work, and read current filming rules before setting up a camera.' }, { chapterId: 'rgn-scene-event', kicker: 'A festival has frictions', title: 'Waste, noise and traffic appear before the banner', claimIds: ['rgn-claim-event-friction', 'rgn-claim-event-expired'], respectNote: 'Do not use event language to speak for every home, school, trader or passer-by.' }, { chapterId: 'rgn-scene-evidence', kicker: 'Samples have boundaries', title: 'Separate study, policy and present conditions', claimIds: ['rgn-claim-study-cap', 'rgn-claim-street-vending-cap', 'rgn-claim-synthesis'] }],
    honestNote: 'The 2026 food event has ended, the thesis has a bounded sample and the policy brief is not a current vendor register.',
    aftertaste: 'If the park gate and pavement now look like shared working space rather than scenery between shops, you have read Rang Nam more deeply.',
    route: { title: 'No station route until one gate, every crossing, rest point and the return are checked together', mapNote: 'The mapped points explain relationships among park, street and event; do not follow them as walking instructions.', arrival: 'Use Victory Monument station only to orient yourself; choose and check the park gate, crossings and return separately.', timing: 'No duration is offered because operators, heat, shared passage and return can change.' },
    faqs: [['Is Rangnam Street Food open every day?', 'Ratchathewi District Office (สำนักงานเขตราชเทวี) scheduled the event for 11–19 May 2026; those dates have passed.', ['rgn-claim-event-expired']], ['When does the park open?', 'Bangkok’s park page lists 05:00–21:00; check for special closures and choose the gate close to your visit.', ['rgn-claim-park-rules']], ['Is the BTS walk straightforward?', 'BTS’s station map names Victory Monument station (สถานีอนุสาวรีย์ชัยสมรภูมิ), while the crossings, park gate and return still need an on-foot check.', ['rgn-claim-synthesis']], ['May I film anywhere in the park?', 'No. Bangkok limits the designated filming area to the multipurpose yard; read the current rule and ask people before filming them.', ['rgn-claim-park-rules']]],
    limitations: ['No route or duration.', 'The May 2026 event has ended.', 'Study findings and policy interpretation remain bounded.', 'Shared-passage, gate and heat conditions still need a day-of check.'],
  },
}, c10ReaderSurfaces.rgn)

registerC7EnglishDefinition(ids.sl9, {
  claims: {
    'sl9-claim-park-identity': 'Current Bangkok pages identify the park and its address, botanical and water features, and public activities. Read the park through plants, water, learning and stewardship rather than generic praise.',
    'sl9-claim-hours-fees': 'Bangkok’s current park page lists 05:00–19:00, a 10-baht admission fee, some separate activity or vehicle fees, and rules on drones, pets, smoking and alcohol. All remain day-of operating facts.',
    'sl9-claim-nongbon-separate': 'Bangkok records Bueng Nong Bon Water Sports Center (ศูนย์กีฬาทางน้ำบึงหนองบอน) as a separately named facility. Its activities, hours, prices and access must not be transferred to the park.',
    'sl9-claim-station-mall': 'MRTA says Exit 1 of Suan Luang Rama IX station (สถานีสวนหลวง ร.9) connects station level 2 to Seacon Square (ซีคอนสแควร์) level 3. That connection ends at the mall and does not name a park gate or return path.',
    'sl9-claim-plant-water': 'Bangkok’s park page describes botanical collections, planting areas and water features as managed learning elements. Notice how planting, water and stewardship connect as one system.',
    'sl9-claim-building-access-gap': 'No current opening, entrance or visiting conditions are available here for any specific learning building, so this page offers no building as a stop.',
    'sl9-claim-synthesis': 'Separate station, mall, park and reservoir first, then read plants and water inside the park. To turn that into a route, choose one park gate and check the whole arrival, every crossing and the return close to use.',
  },
  reader: {
    scopeNote: 'Separate station, mall, park and reservoir before reading the park through plants, water and stewardship; a shared name is not a walking route.',
    truthStatement: 'Suan Luang Rama IX becomes clearer when the correct gate is chosen and plants and water are read as stewarded systems.',
    quickAnswer: 'Good for readers interested in botany, water systems and park stewardship who are prepared to choose a gate and check the return; poor for anyone relying on the station name or needing a short step-free route ready to follow.',
    goodFor: 'Plant learners, landscape designers and walkers willing to recheck hours, fees, rules, gate and heat.',
    lessIdealFor: 'Anyone expecting the train to arrive at the park, activities at Bueng Nong Bon Water Sports Center (ศูนย์กีฬาทางน้ำบึงหนองบอน) or a short step-free route ready to follow.',
    friction: 'Before you go, check a park gate, the station or other approach, crossings, drinking water, rest, heat, accessibility and return together.',
    headline: 'Suan Luang Rama IX: do not let the station name choose your gate',
    pullLine: 'Once park, mall and reservoir are separated, plants, water and stewardship can become the main story again.',
    paragraphs: [{ lead: 'Read the endpoint before the station name.', claimIds: ['sl9-claim-station-mall', 'sl9-claim-synthesis'] }, { lead: 'Follow plants, water and care.', claimIds: ['sl9-claim-park-identity', 'sl9-claim-plant-water'] }, { lead: 'Keep adjacent facilities separate.', claimIds: ['sl9-claim-nongbon-separate'] }],
    chapters: [{ chapterId: 'sl9-scene-arrival', kicker: 'One name, different endpoints', title: 'Read where the link ends', claimIds: ['sl9-claim-station-mall', 'sl9-claim-synthesis'] }, { chapterId: 'sl9-scene-systems', kicker: 'A park is not blank green space', title: 'Follow plants, water and care', claimIds: ['sl9-claim-park-identity', 'sl9-claim-plant-water'], respectNote: 'Stay on permitted paths, keep out of planting beds and do not stage other park users.' }, { chapterId: 'sl9-scene-separation', kicker: 'Adjacent is not identical', title: 'Separate park, reservoir and changing operations', claimIds: ['sl9-claim-nongbon-separate', 'sl9-claim-hours-fees', 'sl9-claim-building-access-gap'] }],
    honestNote: 'Hours, fees and rules can change; this page has no current opening or entrance information for any specific learning building, and MRTA’s Exit 1 connection ends at the mall rather than the park.',
    aftertaste: 'The park may stay with you not for its scale, but for how planting, water, gates and stewardship work together.',
    route: { title: 'No station route until one gate, every crossing, rest point and the return are checked together', mapNote: 'The mapped points distinguish station, mall, park and reservoir; do not follow them as walking instructions.', arrival: 'MRTA says Exit 1 connects to Seacon Square; choose the park gate and check the remaining approach separately.', timing: 'No duration is offered; choose a gate and check heat, building hours, rest and return close to use.' },
    faqs: [['Does Suan Luang Rama IX station lead directly into the park?', 'MRTA says Exit 1 connects to Seacon Square; choose the park gate and check the outward and return paths separately.', ['sl9-claim-station-mall']], ['Are the park and Bueng Nong Bon the same place?', 'No. Bangkok records Bueng Nong Bon Water Sports Center separately, so check activities and entrances for each place.', ['sl9-claim-nongbon-separate']], ['What are the hours and admission?', 'Bangkok’s current park page lists 05:00–19:00, 10-baht admission and some separate fees; check again close to your visit.', ['sl9-claim-hours-fees']], ['What should I notice beyond flowers?', 'Look at how planting, water, public activity and stewardship connect, without assuming any specific building is open.', ['sl9-claim-park-identity', 'sl9-claim-plant-water', 'sl9-claim-building-access-gap']]],
    limitations: ['No route or duration.', 'MRTA’s Exit 1 connection ends at Seacon Square; choose the park gate separately.', 'Bueng Nong Bon is a separate facility, and this page has no current opening or entrance information for any specific learning building.', 'Check flowers, heat and path conditions close to your visit.'],
  },
}, c10ReaderSurfaces.sl9)
