// Evidence-bound C5 remediation applied after the five original research specs
// are assembled. This keeps the underlying discovery ledgers intact while
// making the reader projection, selected anchors and media decisions explicit.

const LIVE_REOPENED_AT = '2026-08-10'

const unique = (values) => [...new Set(values)]

const claimById = (spec, claimId) => {
  const row = spec.claims.find((claim) => claim.claimId === claimId)
  if (!row) throw new Error(`${spec.locale.slug}: missing claim ${claimId}`)
  return row
}

const sourceById = (spec, sourceId) => {
  const row = spec.sources.find((source) => source.sourceId === sourceId)
  if (!row) throw new Error(`${spec.locale.slug}: missing source ${sourceId}`)
  return row
}

const sourceIdsForClaims = (spec, claimIds) => unique(
  claimIds.flatMap((claimId) => claimById(spec, claimId).support.map((support) => support.sourceId)),
)

const bindingMaps = (spec, definitions) => ({
  claimRefs: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, row.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, sourceIdsForClaims(spec, row.claimIds)])),
  evidenceStatus: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, row.status])),
})

const paragraph = (spec, paragraphId, lead, claimIds) => ({
  paragraphId,
  text: lead,
  claimIds,
  sourceIds: sourceIdsForClaims(spec, claimIds),
})

const chapter = (spec, chapterId, kicker, title, body, claimIds, respectNote) => ({
  chapterId,
  kicker,
  title,
  body,
  claimIds,
  sourceIds: sourceIdsForClaims(spec, claimIds),
  ...(respectNote ? { respectNote } : {}),
})

const noticing = (spec, noticingId, title, detail, claimIds, evidenceStatus = 'source_bound') => ({
  noticingId,
  title,
  detail,
  claimIds,
  sourceIds: sourceIdsForClaims(spec, claimIds),
  evidenceStatus,
})

const respect = (spec, respectId, title, note, claimIds, guidanceStatus) => ({
  respectId,
  title,
  note,
  claimIds,
  sourceIds: sourceIdsForClaims(spec, claimIds),
  guidanceStatus,
})

const faq = (spec, q, a, claimIds) => ({
  q,
  a,
  claimIds,
  sourceIds: sourceIdsForClaims(spec, claimIds),
})

const stop = (spec, candidateId, role, name, detail, claimIds, respectNote) => {
  const candidate = spec.candidates.find((row) => row.candidateId === candidateId)
  if (!candidate) throw new Error(`${spec.locale.slug}: missing candidate ${candidateId}`)
  const sourceIds = sourceIdsForClaims(spec, claimIds)
  return {
    candidateId,
    role,
    name,
    detail,
    sourceIds,
    claimRefs: claimIds,
    sourceRefs: sourceIds,
    evidenceStatus: 'source_bound_with_live_conditions',
    sourceNote: 'ดูป้าย เวลา สภาพทาง และเงื่อนไขเข้าจริงในวันเดินทาง',
    respectNote,
  }
}

const selectClaims = (spec, selectedClaimIds) => {
  const selected = new Set(selectedClaimIds)
  for (const row of spec.claims) {
    row.publishable = selected.has(row.claimId)
    row.status = row.publishable ? 'publishable' : 'research_only_not_projected'
    if (!row.publishable) {
      row.storyEvidenceStatus = 'research_only_not_projected'
      row.jsonPointers = []
    }
  }
  spec.public.mappedClaimIds = selectedClaimIds
  spec.claimProjectionPolicy = 'all_publishable_claims'
}

const selectCandidates = (spec, selectedCandidateIds) => {
  const selected = new Set(selectedCandidateIds)
  for (const row of spec.candidates) row.selectedAnchor = selected.has(row.candidateId)
  spec.public.routeCandidateIds = selectedCandidateIds
}

const applyPrewriting = (spec, { routeSpine, smallTrueThings, hooks, spines }) => {
  spec.prewriting.routeSpine = routeSpine
  spec.prewriting.smallTrueThings = smallTrueThings.map((row, index) => ({
    thingId: `${spec.locale.slug}-true-${index + 1}`,
    ...row,
  }))
  spec.prewriting.nonTransferableSentences = smallTrueThings.slice(0, 4).map((row) => row.text)
  spec.prewriting.hookTrials = hooks.map((row, index) => ({
    hookId: `${spec.locale.slug}-hook-r5-${index + 1}`,
    ...row,
  }))
  spec.prewriting.storySpines = spines.map((row, index) => ({
    spineId: `${spec.locale.slug}-spine-r5-${index + 1}`,
    ...row,
  }))
}

const refreshReceiptLinks = (spec) => {
  for (const attempt of spec.attempts || []) {
    for (const result of attempt.resultRecords || []) {
      if (result.disposition !== 'selected_source' || !result.sourceId) continue
      result.candidateIds = spec.candidates
        .filter((candidate) => candidate.sourceIds.includes(result.sourceId))
        .map((candidate) => candidate.candidateId)
      result.claimIds = spec.claims
        .filter((claim) => claim.support.some((support) => support.sourceId === result.sourceId))
        .map((claim) => claim.claimId)
    }
  }
}

const markReopened = (spec, sourceId) => {
  const source = sourceById(spec, sourceId)
  source.retrievedAt = LIVE_REOPENED_AT
  source.liveReopenedAt = LIVE_REOPENED_AT
  for (const attempt of spec.attempts || []) {
    for (const result of attempt.resultRecords || []) {
      if (result.sourceId !== sourceId) continue
      attempt.attemptedAt = LIVE_REOPENED_AT
      attempt.executedAt = LIVE_REOPENED_AT
      result.verifiedAt = LIVE_REOPENED_AT
    }
  }
}

const selectedHero = ({
  mediaAssetId, sourcePageUrl, directImageUrl, creator, licenseName, licenseUrl,
  requiredAttributionText, width, height, captureDate, locationEvidence,
  boundaryRelation, locationMatch, privacyRisk, contentSafety, caption, altText,
  currentnessRisk, storyFit,
}) => ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: `Exact canonical file page and exact original were reopened on ${LIVE_REOPENED_AT}; creator, licence, dimensions and reuse terms were checked on the file page.`,
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  captureDate,
  locationEvidence,
  boundaryRelation,
  locationMatch,
  privacyRisk,
  contentSafety,
  caption,
  altText,
  cropEditRecord: 'No crop or edit applied; full frame inspected and retained for the internal prototype.',
  currentnessRisk,
  storyFit,
  liveReopenedAt: LIVE_REOPENED_AT,
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'approved_internal_prototype_display',
  status: 'selected_hero_internal',
})

const withheldHero = ({
  mediaAssetId, sourcePageUrl, directImageUrl, creator, licenseName, licenseUrl,
  requiredAttributionText, width, height, captureDate, locationEvidence,
  boundaryRelation, privacyRisk, currentnessRisk, storyFit, failedGates,
}) => ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: `Exact canonical file page and exact original were reopened on ${LIVE_REOPENED_AT}; reuse rights passed but display suitability did not.`,
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  captureDate,
  locationEvidence,
  boundaryRelation,
  privacyRisk,
  cropEditRecord: 'No crop or edit applied; image withheld after full-frame review.',
  currentnessRisk,
  storyFit,
  failedGates,
  liveReopenedAt: LIVE_REOPENED_AT,
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'withheld_after_revalidation',
  status: 'withheld_after_revalidation',
})

export function applyC5ReaderRemediation(specs) {
  if (specs.length !== 5) throw new Error(`C5 remediation expected five specs, received ${specs.length}`)
  const bySlug = new Map(specs.map((spec) => [spec.locale.slug, spec]))
  const lan = bySlug.get('lan-luang')
  const gp = bySlug.get('grand-palace')
  const ctk = bySlug.get('suan-chatuchak')
  const bkp = bySlug.get('bang-kun-prom')
  const its = bySlug.get('itsarapab')
  if ([lan, gp, ctk, bkp, its].some((spec) => !spec)) throw new Error('C5 remediation locale set mismatch')

  // Exact reopened official source: the national mosque directory identifies
  // Dilfallah and its embedded map link provides a distinct in-area point.
  const dilfallahSourceUrl = 'https://www.cicot.or.th/th/mosque/detail/235/2/%E0%B8%A1%E0%B8%B1%E0%B8%AA%E0%B8%A2%E0%B8%B4%E0%B8%94%E0%B8%94%E0%B8%B4%E0%B8%99%E0%B8%9F%E0%B8%B1%E0%B8%A5%E0%B8%A5%E0%B8%B2%E0%B8%AB%E0%B9%8C'
  its.sources.push({
    sourceId: 'its-src-cicot-dilfallah',
    canonicalUrl: dilfallahSourceUrl,
    title: 'ทำเนียบมัสยิด: มัสยิดดินฟัลลาห์',
    publisher: 'สำนักงานคณะกรรมการกลางอิสลามแห่งประเทศไทย',
    channel: 'official_web',
    grade: 'A',
    retrievedAt: LIVE_REOPENED_AT,
    liveReopenedAt: LIVE_REOPENED_AT,
    accessStatus: 'opened',
    canonicalPageOpened: true,
    authorityScope: 'official national mosque-directory identity and embedded map destination point',
    evidenceLocator: 'page title and Wat Arun subdistrict at lines 101–105; embedded Google Maps destination resolves to 13.737182,100.485420',
    geographicScope: 'Masjid Dilfallah in Wat Arun subdistrict, Bangkok Yai',
    temporalScope: 'directory identity and point reopened 2026-08-10; not visitor access, opening hours or permission',
    independenceGroup: 'central_islamic_council_mosque_directory',
    circularityRisk: 'none',
    claimCaps: ['official_mosque_identity', 'embedded_map_destination_point'],
    supports: ['mosque identity and distinct reference point'],
    limitations: ['does not invite visits or establish public access, worship schedule, photography or step-free approach'],
    language: 'th',
    publishedDate: null,
    sourceCategory: 'place_evidence',
    receiptOrigin: 'live_direct_open',
  })
  its.claims.push({
    claimId: 'its-claim-dilfallah',
    atomicClaim: 'ทำเนียบทางการระบุชื่อและที่ตั้งของมัสยิดดินฟัลลาห์',
    publicWording: 'ทำเนียบทางการระบุชื่อและที่ตั้งของมัสยิดดินฟัลลาห์',
    claimType: 'official_mosque_identity_and_point_cap',
    risk: 'medium',
    support: [{ sourceId: 'its-src-cicot-dilfallah', role: 'direct', directness: 'direct', locator: 'directory title, subdistrict and embedded map destination' }],
    independenceCount: 1,
    geographicGrain: 'exact_named_mosque_and_embedded_reference_point',
    freshnessStatus: 'stable_identity_live_access_unverified',
    storyEvidenceStatus: 'supported_for_evidence_bound_public_wording',
    claimCap: 'identity and point only; no public-access, worship-time, photography or route promise',
    jsonPointers: ['/pending-public-projection'],
    status: 'publishable',
    publishable: true,
  })
  its.candidates.push({
    candidateId: 'its-cand-dilfallah',
    name: 'มัสยิดดินฟัลลาห์ (สะกดตามทำเนียบทางการ)',
    candidateClass: 'active_worship_institution',
    basket: 'faith',
    sourceIds: ['its-src-cicot-dilfallah', 'its-src-bem'],
    coordinates: {
      lat: 13.737182,
      lon: 100.48542,
      source: 'exact destination point embedded by the official mosque-directory page',
      precision: 'place_point_not_parcel',
      status: 'checked_for_reference_boundary_containment',
    },
    selectedAnchor: true,
    evidenceStatus: 'supported',
    publishable: true,
    storyUse: 'ทำให้รายชื่อสถาบันบนป้ายสถานีมีจุดอ้างอิงจริงอีกชนิดหนึ่ง โดยไม่เปลี่ยนศาสนสถานเป็นจุดแวะที่รับประกันการเข้า',
    visitorUse: 'อ่านความสัมพันธ์จากพื้นที่สาธารณะและป้าย หากไม่มีคำเชิญหรือคำแนะนำจากผู้ดูแล ให้หยุดนอกเขตศาสนสถาน',
    risks: ['active worship', 'no public-access evidence', 'name spelling differs across operator and directory'],
    spilloverAllowed: false,
  })
  its.entityEvidence = unique([...its.entityEvidence, 'its-src-cicot-dilfallah'])
  its.attempts.push({
    roundId: 'R1',
    query: dilfallahSourceUrl,
    channel: 'official_web',
    attemptedAt: LIVE_REOPENED_AT,
    executedAt: LIVE_REOPENED_AT,
    accessOutcome: 'opened_results',
    resultRecords: [{
      resultUrl: dilfallahSourceUrl,
      finalUrl: dilfallahSourceUrl,
      disposition: 'selected_source',
      sourceId: 'its-src-cicot-dilfallah',
      candidateIds: ['its-cand-dilfallah'],
      claimIds: ['its-claim-dilfallah'],
      title: 'ทำเนียบมัสยิด: มัสยิดดินฟัลลาห์',
      publisher: 'สำนักงานคณะกรรมการกลางอิสลามแห่งประเทศไทย',
      evidenceLocator: 'title, Wat Arun subdistrict and embedded map destination',
      independenceGroup: 'central_islamic_council_mosque_directory',
      receiptOrigin: 'live_direct_open',
      verifiedAt: LIVE_REOPENED_AT,
    }],
    outcome: 'Opened the exact official directory page and retained only its identity, subdistrict and embedded reference point; no visit permission was inferred.',
  })

  // Reopened owner/media records and corrections to public wording.
  markReopened(ctk, 'ctk-src-greener')
  markReopened(ctk, 'ctk-src-commons-park')
  markReopened(ctk, 'ctk-src-commons-fountain')
  markReopened(gp, 'gp-src-commons-generic')
  markReopened(lan, 'lan-src-dit')
  markReopened(lan, 'lan-src-privy')
  markReopened(bkp, 'bkp-src-commons-front')
  markReopened(bkp, 'bkp-src-commons-vault')

  const ctkLiterary = claimById(ctk, 'ctk-claim-literary')
  ctkLiterary.atomicClaim = ctkLiterary.publicWording = 'ประดู่ อัญชัน และเล็บมือนางถูกผูกกับงานวรรณคดีสามเรื่องบนหน้าผู้ดูแล'
  const ctkPractical = claimById(ctk, 'ctk-claim-practical')
  ctkPractical.atomicClaim = ctkPractical.publicWording = 'เวลาสวน ห้องน้ำ และสภาพทางเปลี่ยนได้'
  const ctkOrdinaryUse = claimById(ctk, 'ctk-claim-ordinary-use')
  ctkOrdinaryUse.atomicClaim = ctkOrdinaryUse.publicWording = 'ผู้ดูแลระบุการเดิน วิ่ง พัก และถ่ายภาพธรรมชาติ'
  const ctkRules = claimById(ctk, 'ctk-claim-rules')
  ctkRules.atomicClaim = ctkRules.publicWording = 'กติกาเรื่องจักรยาน โดรน การซื้อขาย และการทำลายต้นไม้'
  const ctkArrival = claimById(ctk, 'ctk-claim-arrival')
  ctkArrival.atomicClaim = ctkArrival.publicWording = 'เลือก BTS หมอชิตหรือ MRT สวนจตุจักรหลังตรวจทางออกกับทางข้ามจริง'
  ctkArrival.support = [{ sourceId: 'ctk-src-greener', role: 'direct', directness: 'direct', locator: 'owner page BTS/MRT arrival list' }]
  ctkArrival.independenceCount = 1
  const ctkShade = claimById(ctk, 'ctk-claim-shade')
  ctkShade.atomicClaim = ctkShade.publicWording = 'ร่มเงาเปลี่ยนตามจุดกับเวลา'
  const ctkToilet = claimById(ctk, 'ctk-claim-toilet')
  ctkToilet.atomicClaim = ctkToilet.publicWording = 'สภาพห้องน้ำต้องดูจากป้ายปัจจุบัน'
  const ctkImage = claimById(ctk, 'ctk-claim-image')
  ctkImage.atomicClaim = ctkImage.publicWording = 'ภาพปี 2566 บอกเพียงมุมหนึ่งในอดีต ไม่ได้บอกว่าดอกไม้ ร่มเงา หรือบรรยากาศวันนี้เหมือนเดิม'

  const gpGate = claimById(gp, 'gp-claim-gate')
  const gpIdentity = claimById(gp, 'gp-claim-identity')
  gpIdentity.atomicClaim = gpIdentity.publicWording = 'พระบรมมหาราชวังไม่ใช่รายการอาคารให้เก็บครบ แต่เป็นพระราชฐาน พื้นที่ราชพิธี และเขตศาสนาที่ผู้เยี่ยมชมต้องอ่านหน้าที่ก่อนอ่านลวดลาย'
  gpGate.atomicClaim = gpGate.publicWording = 'ทางเข้าที่เว็บไซต์ทางการระบุจึงควรเป็นจุดตั้งต้น'
  const gpTimes = claimById(gp, 'gp-claim-time-conflict')
  gpTimes.atomicClaim = gpTimes.publicWording = 'หน้าเดียวกันอาจมีทั้งเวลารับผู้เข้าชม เวลาขายบัตร และเวลาปิด'
  gpTimes.support = [{ sourceId: 'gp-src-faq', role: 'direct', directness: 'direct', locator: 'body, footer and ticket-sale time fields on the same official FAQ' }]
  gpTimes.independenceCount = 1
  const gpPurposes = claimById(gp, 'gp-claim-purposes')
  gpPurposes.atomicClaim = gpPurposes.publicWording = 'การชมทั่วไปและบริบทพิธีใช้กติกาไม่เหมือนกัน'
  gpPurposes.support = [{ sourceId: 'gp-src-tourist-police', role: 'direct', directness: 'direct', locator: 'dated notice separates general sightseeing and mourning or ceremonial visit conditions' }]
  gpPurposes.independenceCount = 1
  const gpMediaClaim = claimById(gp, 'gp-claim-media')
  gpMediaClaim.atomicClaim = gpMediaClaim.publicWording = 'ภาพถ่ายปี 2556 ช่วยตั้งคำถามแต่ไม่บอกสภาพวันนี้'
  gpMediaClaim.support = [{ sourceId: 'gp-src-commons-generic', role: 'direct', directness: 'direct', locator: 'exact file page, creator, licence, original, date and coordinates' }]
  gpMediaClaim.independenceCount = 1
  const gpOneQuestion = claimById(gp, 'gp-claim-one-question')
  gpOneQuestion.atomicClaim = gpOneQuestion.publicWording = 'พระที่นั่งจักรีมหาปราสาทสื่อหน้าที่ผ่านรูปทรงอย่างไร'
  gpOneQuestion.support = [{ sourceId: 'gp-src-commons-generic', role: 'direct', directness: 'direct', locator: 'dated exact image and depicted Chakri Maha Prasat' }]
  gpOneQuestion.independenceCount = 1
  const gpNotice2026 = claimById(gp, 'gp-claim-2026-notice')
  gpNotice2026.atomicClaim = gpNotice2026.publicWording = 'ป้ายและเจ้าหน้าที่ในวันจริงเป็นผู้บอกว่าเส้นใดใช้ได้'
  const gpScam = claimById(gp, 'gp-claim-scam')
  gpScam.atomicClaim = gpScam.publicWording = 'หากมีคนชวนเปลี่ยนทางหรือบอกว่าสถานที่ปิด ให้กลับไปเช็กช่องทางทางการและถามเจ้าหน้าที่'

  const bkpReuse = claimById(bkp, 'bkp-claim-reuse')
  bkpReuse.atomicClaim = bkpReuse.publicWording = 'ธนาคารแห่งประเทศไทยเล่าว่าโรงพิมพ์ธนบัตรเดิมกลายเป็นที่ตั้งของพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้'
  bkpReuse.support = [{ sourceId: 'bkp-src-botlc-museum', role: 'direct', directness: 'direct', locator: 'owner museum page on the adapted former banknote-printing building and its public functions' }]
  bkpReuse.independenceCount = 1
  const bkpSeparate = claimById(bkp, 'bkp-claim-separate')
  bkpSeparate.atomicClaim = bkpSeparate.publicWording = 'ความใกล้ทางกายภาพไม่ทำให้เงื่อนไขการเข้าเป็นชุดเดียวกัน'
  bkpSeparate.support = [{ sourceId: 'bkp-src-botlc-service', role: 'direct', directness: 'direct', locator: 'owner service page distinguishes museum services from separately governed palace conditions' }]
  bkpSeparate.independenceCount = 1
  const bkp2018 = claimById(bkp, 'bkp-claim-2018')
  bkp2018.atomicClaim = bkp2018.publicWording = 'หน้าพิพิธภัณฑ์ระบุว่านิทรรศการย้ายเข้าอาคารโรงพิมพ์ธนบัตรเดิมที่ปรับใช้ใหม่ใน พ.ศ. 2561'
  const bkpVault = claimById(bkp, 'bkp-claim-vault')
  bkpVault.atomicClaim = bkpVault.publicWording = 'คำบรรยายภาพ Knowledge Vault วันที่ 21 ธันวาคม 2567 ระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร แต่ภาพไม่บอกเงื่อนไขการเข้าในปัจจุบัน'
  const bkpAccessibility = claimById(bkp, 'bkp-claim-accessibility')
  bkpAccessibility.atomicClaim = bkpAccessibility.publicWording = 'หน้าบริการแยกสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากวัง ซึ่งระบุว่าไม่มีลิฟต์และไม่มีบริการรถเข็น'
  const bkpEdge = claimById(bkp, 'bkp-claim-edge')
  bkpEdge.atomicClaim = bkpEdge.publicWording = 'ศูนย์การเรียนรู้กับวังอยู่เลยขอบด้านเหนือของพื้นที่ที่แสดงในหน้านี้'
  bkpEdge.support = [
    { sourceId: 'bkp-src-bma-inventory', role: 'direct', directness: 'direct', locator: 'Bangkok museum-inventory point for the Learning Center used in the containment check' },
    { sourceId: 'bkp-src-wd-palace', role: 'direct', directness: 'direct', locator: 'palace reference point used in the containment check' },
  ]
  bkpEdge.independenceCount = 2

  const itsExits = claimById(its, 'its-claim-exits')
  itsExits.atomicClaim = itsExits.publicWording = 'รายชื่อทางออกวางวัด มัสยิด ตำรวจ ซอย และทางน้ำไว้ในประโยคเดียว'
  const itsAccess = claimById(its, 'its-claim-station-access')
  itsAccess.atomicClaim = itsAccess.publicWording = 'ข้อมูลในสถานีจึงไม่ได้บอกสภาพทางทั้งช่วง'
  const itsMrta = claimById(its, 'its-claim-mrta')
  itsMrta.atomicClaim = itsMrta.publicWording = 'สถานี BL32 จึงเป็นจุดอ่านความสัมพันธ์ของสถาบันหลายหน้าที่'
  const itsWatratch = claimById(its, 'its-claim-watratch')
  itsWatratch.atomicClaim = itsWatratch.publicWording = 'ใช้เป็นทางเลือก ไม่ใช่จุดที่ต้องเก็บเพิ่ม'
  const itsWathong = claimById(its, 'its-claim-wathong')
  itsWathong.atomicClaim = itsWathong.publicWording = 'หน้าของการท่องเที่ยวแห่งประเทศไทยบอกชื่อกับที่ตั้ง'
  const itsStudy = claimById(its, 'its-claim-study')
  itsStudy.atomicClaim = itsStudy.publicWording = 'รายงานเดินและจักรยานของกรุงเทพมหานครช่วยเห็นโจทย์ทางสัญจรในแนวท่าพระ–อิสรภาพ แต่เป็นข้อเสนอ ไม่ได้บอกว่าสิ่งอำนวยความสะดวกสร้างเสร็จหรือใช้งานได้วันนี้'

  // Route truth: four source-bound decision stages at two exact in-area point
  // positions at Grand Palace; five owner-named
  // in-area park features; zero anchors for Bang Khun Prom; four distinct
  // in-area coordinates for Itsarapab.
  selectCandidates(gp, ['gp-cand-complex', 'gp-cand-mani-decision', 'gp-cand-time-check', 'gp-cand-chakri'])
  selectCandidates(ctk, ['ctk-cand-park-point', 'ctk-cand-literary', 'ctk-cand-flower-clock', 'ctk-cand-asean', 'ctk-cand-pond'])
  selectCandidates(bkp, [])
  selectCandidates(its, ['its-cand-station', 'its-cand-wathong', 'its-cand-dilfallah', 'its-cand-watratch'])

  // These non-route rows remain explicitly unselected. They are retained as
  // planning primitives so the prewriting inventory can examine gates,
  // thresholds and surrounding relationships without inflating route strength.
  for (const candidateId of ['gp-cand-wat', 'gp-cand-chedi', 'gp-cand-ticket', 'gp-cand-screening']) {
    gp.candidates.find((row) => row.candidateId === candidateId).experiencePrimitive = true
  }
  for (const candidateId of ['its-cand-exit1']) {
    its.candidates.find((row) => row.candidateId === candidateId).experiencePrimitive = true
  }
  for (const candidateId of ['bkp-cand-centre', 'bkp-cand-vault', 'bkp-cand-palace', 'bkp-cand-access-split', 'bkp-cand-reservation']) {
    bkp.candidates.find((row) => row.candidateId === candidateId).experiencePrimitive = true
  }

  selectClaims(gp, ['gp-claim-identity', 'gp-claim-gate', 'gp-claim-time-conflict', 'gp-claim-2026-notice', 'gp-claim-purposes', 'gp-claim-temporary', 'gp-claim-scam', 'gp-claim-media', 'gp-claim-one-question'])
  selectClaims(ctk, ['ctk-claim-practical', 'ctk-claim-ordinary-use', 'ctk-claim-rules', 'ctk-claim-literary', 'ctk-claim-arrival', 'ctk-claim-shade', 'ctk-claim-toilet', 'ctk-claim-image'])
  selectClaims(bkp, ['bkp-claim-reuse', 'bkp-claim-2018', 'bkp-claim-vault', 'bkp-claim-separate', 'bkp-claim-accessibility', 'bkp-claim-edge'])
  selectClaims(its, ['its-claim-exits', 'its-claim-station-access', 'its-claim-mrta', 'its-claim-watratch', 'its-claim-wathong', 'its-claim-dilfallah'])

  // The reader-facing field pack needs only the claims that define the road,
  // distinguish the wider Nang Loeng frame, preserve the unresolved market
  // year and explain how to check the market today. The richer academic,
  // cultural and UGC discovery ledgers remain intact for the field team.
  selectClaims(lan, ['lan-claim-road', 'lan-claim-community', 'lan-claim-year-conflict', 'lan-claim-market-live'])
  const lanMarketLive = claimById(lan, 'lan-claim-market-live')
  lanMarketLive.atomicClaim = lanMarketLive.publicWording = 'หน้าตลาดของกรมการค้าภายในระบุชื่อตลาดนางเลิ้งกับที่ตั้ง ส่วนร้านที่เปิด ทางเดินที่ใช้ได้ และระยะห่างจากงานขายให้ดูจากสภาพจริงโดยไม่กีดขวางคนทำงาน'
  lanMarketLive.support = [{ sourceId: 'lan-src-dit', role: 'direct', directness: 'direct', locator: 'official market identity and location' }]
  lanMarketLive.independenceCount = 1
  lan.prewriting.placeTruth.strongestDetail = 'กรมการค้าภายในระบุ 29 มีนาคม พ.ศ. 2443 ส่วนสำนักงานพระคลังข้างที่ระบุ 29 มีนาคม พ.ศ. 2442 จึงต้องรักษาปีไว้กับเจ้าของข้อมูลแต่ละรายแทนการเลือกปีเดียว'
  lan.prewriting.resolutionTasks = lan.prewriting.resolutionTasks.map((task) =>
    task.includes('ทบทวนปีเปิดตลาด')
      ? 'ทบทวนความต่างระหว่างกรมการค้าภายใน 29 มีนาคม พ.ศ. 2443 กับสำนักงานพระคลังข้างที่ 29 มีนาคม พ.ศ. 2442 โดยรักษา locator ของแต่ละต้นทาง'
      : task,
  )
  lan.public.publicSeed.knownNowTh = lan.public.mappedClaimIds.map((claimId) => ({
    text: claimById(lan, claimId).publicWording,
    claimIds: [claimId],
    sourceIds: sourceIdsForClaims(lan, [claimId]),
  }))
  lan.public.publicSeed.safeUseNowTh = [
    { text: 'ใช้หน้านี้แยกชื่อถนน ตลาด และสถานที่ที่คนมักเรียกรวมกันก่อนออกไปดูพื้นที่ ยังไม่ใช่เส้นเที่ยวหรือคำแนะนำการเข้าถึง', claimIds: ['lan-claim-road', 'lan-claim-community'], sourceIds: sourceIdsForClaims(lan, ['lan-claim-road', 'lan-claim-community']) },
    { text: 'หลานหลวงเป็นชื่อถนนที่สำนักงานเขตใช้ในประกาศบริการ ส่วนความสัมพันธ์กับจุดที่มักเล่ารวมเป็นนางเลิ้งต้องดูทีละแห่ง', claimIds: ['lan-claim-road', 'lan-claim-community'], sourceIds: sourceIdsForClaims(lan, ['lan-claim-road', 'lan-claim-community']) },
    { text: 'ตลาดมีชื่อกับตำแหน่งในหน้าทางการ แต่ร้านที่เปิด ทางเดิน และระยะจากงานขายต้องดูจากสภาพจริงโดยไม่กีดขวางคนทำงาน', claimIds: ['lan-claim-market-live'], sourceIds: sourceIdsForClaims(lan, ['lan-claim-market-live']) },
  ]

  // Lan Luang remains a strict field-verification pack with no route, duration,
  // CTA or hero. Its evidence pack preserves four reader-relevant claims;
  // broader research remains in the internal ledgers.
  lan.media = []
  lan.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'not_applicable_field_verification_pack',
    priorHeroDisposition: 'not_applicable_no_prior_hero',
    failedGates: ['output_type_disallows_hero'],
    note: 'Field verification is required before any story image can be selected.',
  }

  gp.media = [selectedHero({
    mediaAssetId: 'gp-media-chakri-revalidated',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AGrand_Palace_Bangkok%2C_Thailand.jpg',
    directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Grand_Palace_Bangkok%2C_Thailand.jpg?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org',
    creator: 'Andy Marchand',
    licenseName: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    requiredAttributionText: 'Grand Palace Bangkok, Thailand — Andy Marchand — CC BY-SA 3.0',
    width: 6158,
    height: 3464,
    captureDate: '2013-04-10',
    locationEvidence: 'Commons camera coordinates 13.750556,100.491111 were tested inside the supplied reference boundary; image depicts Chakri Maha Prasat.',
    boundaryRelation: 'inside_reference_boundary_exact_coordinates',
    locationMatch: 'pass; exact camera coordinates are inside the supplied reference boundary and the depicted Chakri Maha Prasat matches the selected visual-question spine',
    privacyRisk: 'low; only tiny distant public-space figures, no identifiable face or child is a subject',
    contentSafety: 'pass; no sensitive, graphic or exploitative content observed in the full frame',
    caption: 'พระที่นั่งจักรีมหาปราสาทในภาพถ่าย พ.ศ. 2556 ภาพนี้ไม่ยืนยันสภาพ ทางเข้า หรือการเปิดในวันนี้',
    altText: 'ภาพมุมกว้างของพระที่นั่งจักรีมหาปราสาทภายในพระบรมมหาราชวัง มีลานและผู้คนขนาดเล็กอยู่ไกลๆ',
    currentnessRisk: 'Historic 2013 architecture view; must not support current access, security, opening or condition.',
    storyFit: 'Strong fit for the selected single-visual-question spine around Chakri Maha Prasat rather than a generic completion checklist.',
  })]
  gp.mediaSelectionReview = {
    publicProjectionIncludesMedia: true,
    heroStatus: 'selected_after_exact_revalidation',
    priorHeroDisposition: 'selected_after_revalidation',
    failedGates: [],
    note: 'Exact file page and original reopened; rights, exact coordinates, privacy, currentness cap and story fit passed for internal prototype display.',
  }
  gp.mediaNote = 'One exact revalidated 2013 Chakri Maha Prasat image is selected for internal prototype display only; it does not evidence current operations.'
  gp.public.media = {
    hero: {
      url: gp.media[0].directImageUrl,
      sourceUrl: gp.media[0].sourcePageUrl,
      credit: gp.media[0].requiredAttributionText,
      licenseUrl: gp.media[0].licenseUrl,
      usageRightsStatus: gp.media[0].usageRightsStatus,
    },
  }

  ctk.media = [
    withheldHero({
      mediaAssetId: 'ctk-media-fountain-prior-revalidated',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AFountain_at_Chatuchak_Park.JPG',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Fountain_at_Chatuchak_Park.JPG?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org',
      creator: 'TheMadBaron',
      licenseName: 'Public domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      requiredAttributionText: 'Chatuchak Park fountain — TheMadBaron — Public domain',
      width: 1800,
      height: 1200,
      captureDate: '2006-08-28',
      locationEvidence: 'Commons camera coordinates are inside the supplied reference boundary.',
      boundaryRelation: 'inside_reference_boundary_exact_coordinates',
      privacyRisk: 'low; people are tiny background figures',
      currentnessRisk: 'The 2006 fountain state is too old to represent present operation or maintenance.',
      storyFit: 'Fails the rebuilt literary-planting and ordinary-repeat-use spine by pulling attention toward an unverified historic fountain state.',
      failedGates: ['currentness_failed_2006_physical_state', 'story_fit_failed_rebuilt_spine'],
    }),
    selectedHero({
      mediaAssetId: 'ctk-media-park-2023-revalidated',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AChatuchak_Park_%28I%29.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Chatuchak_Park_%28I%29.jpg?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org',
      creator: 'Supanut Arunoprayote',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      requiredAttributionText: 'Chatuchak Park (I) — Supanut Arunoprayote — CC BY 4.0',
      width: 5922,
      height: 3948,
      captureDate: '2023-05-27',
      locationEvidence: 'Commons camera coordinates 13.806118,100.554222 were tested inside the supplied reference boundary.',
      boundaryRelation: 'inside_reference_boundary_exact_coordinates',
      locationMatch: 'pass; exact camera coordinates are inside the supplied reference boundary and the park-wide scene matches the ordinary-use story spine',
      privacyRisk: 'low; no recognisable person or child is a subject',
      contentSafety: 'pass; no sensitive, graphic or exploitative content observed in the full frame',
      caption: 'ภาพสวนจตุจักร พ.ศ. 2566 ใช้เป็นภาพบันทึกของสวนในเมือง ไม่รับรองร่มเงา พรรณไม้ หรือสภาพทางวันนี้',
      altText: 'ภาพมุมกว้างของสวนจตุจักรในวันท้องฟ้าโปร่ง เห็นแนวต้นไม้ สนาม และอาคารเมืองด้านหลัง',
      currentnessRisk: 'Dated 2023 park-and-city view; cannot support current planting, construction, shade, crowd or access conditions.',
      storyFit: 'Fits the rebuilt ordinary-use and park-within-city relationship without substituting a famous object for the park itself.',
    }),
  ]
  ctk.mediaSelectionReview = {
    publicProjectionIncludesMedia: true,
    heroStatus: 'replacement_selected_after_exact_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    replacementDisposition: 'selected_revalidated_replacement',
    failedGates: ['prior_fountain_currentness_failed', 'prior_fountain_story_fit_failed'],
    note: 'The 2006 fountain was withheld. The exact 2023 park image passed rights, containment, privacy and rebuilt-story fit for internal prototype display.',
  }
  ctk.mediaNote = 'The prior 2006 fountain hero is withheld; one exact 2023 park image is selected after independent currentness and story-fit review for internal prototype display only.'
  const ctkImageCandidate = ctk.candidates.find((row) => row.candidateId === 'ctk-cand-interior-photo')
  ctkImageCandidate.visitorUse = 'ภาพปี 2566 ใช้เป็นภาพประกอบที่มีวันที่ ไม่ใช่จุดแวะและไม่รับรองพื้นผิวหรือสภาพวันนี้'
  const ctkSelectedHero = ctk.media.find((asset) => asset.status === 'selected_hero_internal')
  ctk.public.media = {
    hero: {
      url: ctkSelectedHero.directImageUrl,
      sourceUrl: ctkSelectedHero.sourcePageUrl,
      credit: ctkSelectedHero.requiredAttributionText,
      licenseUrl: ctkSelectedHero.licenseUrl,
      usageRightsStatus: ctkSelectedHero.usageRightsStatus,
    },
  }

  bkp.media = [withheldHero({
    mediaAssetId: 'bkp-media-palace-front-prior-revalidated',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ABang_Khun_Phrom_Palace_2017-09-26_main_residence_front.jpg',
    directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Bang_Khun_Phrom_Palace_2017-09-26_main_residence_front.jpg?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org',
    creator: 'Paul_012',
    licenseName: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    requiredAttributionText: 'Bang Khun Phrom Palace main residence front — Paul_012 — CC BY-SA 3.0',
    width: 3264,
    height: 1846,
    captureDate: '2017-09-26',
    locationEvidence: 'Commons camera coordinates 13.768189,100.499957 fall outside the supplied reference boundary.',
    boundaryRelation: 'outside_reference_boundary_exact_coordinates',
    privacyRisk: 'low; no identifiable person is a primary subject',
    currentnessRisk: 'Historic 2017 facade cannot evidence current access or condition.',
    storyFit: 'Fails because the rebuilt page withholds an in-area route and must not visually recenter the story on an outside palace facade.',
    failedGates: ['outside_reference_boundary_exact_camera_point', 'story_fit_failed_after_core_route_withheld'],
  })]
  bkp.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_exact_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: ['outside_reference_boundary_exact_camera_point', 'story_fit_failed_after_core_route_withheld'],
    note: 'The exact file and original reopened and rights passed, but containment and rebuilt-story fit failed. No public hero is projected.',
  }
  delete bkp.public.media
  bkp.mediaNote = 'The prior palace image is withheld after exact containment and story-fit review; no hero is projected.'

  // Exact hero review is complete for these two locales. Remove stale
  // discovery-stage metadata that would contradict the selected media record.
  for (const spec of [gp, ctk]) {
    spec.failedGateCodes = spec.failedGateCodes.filter((code) => code !== 'MEDIA_FINAL_REVIEW_PENDING')
    spec.documentedDowngrades = spec.documentedDowngrades.filter((note) => note !== 'media withheld')
    spec.unresolvedGaps = spec.unresolvedGaps.filter((gap) => gap !== 'final media crop/privacy/story-fit approval')
  }
  gp.documentedDowngrades.push('selected 2013 hero is date-capped and does not evidence current operations')
  ctk.documentedDowngrades.push('prior 2006 fountain hero withheld; exact 2023 replacement selected with a currentness cap')

  // -----------------------------------------------------------------------
  // Thai reader modules: first-screen fields, paragraphs, scenes, decisions,
  // noticing and respect all carry canonical claim/source bindings.
  // -----------------------------------------------------------------------
  selectClaims(gp, ['gp-claim-identity', 'gp-claim-gate', 'gp-claim-time-conflict', 'gp-claim-2026-notice', 'gp-claim-purposes', 'gp-claim-scam', 'gp-claim-media', 'gp-claim-one-question'])
  const gpParagraphs = [
    paragraph(gp, 'gp-opening-1', 'เริ่มที่สถานะของสถานที่ก่อนรายชื่ออาคาร เพราะพระบรมมหาราชวังยังทำหน้าที่เป็นทั้งพระราชฐาน พื้นที่ราชพิธี และเขตศาสนา หน้าที่เหล่านี้เปลี่ยนจังหวะการมองกับมารยาทตั้งแต่นาทีแรก ทางเข้าที่เว็บไซต์ทางการระบุจึงควรเป็นจุดตั้งต้น ส่วนป้ายและเจ้าหน้าที่ในวันจริงเป็นผู้บอกว่าเส้นใดใช้ได้ ไม่ใช่รายการในโทรศัพท์ของเรา', ['gp-claim-identity', 'gp-claim-gate', 'gp-claim-2026-notice']),
    paragraph(gp, 'gp-opening-2', 'ก่อนไปให้แยกว่ากำลังมาเพื่อเข้าชม ซื้อบัตร หรือผ่านขั้นตอนใด เพราะข้อความเวลาแต่ละบรรทัดอาจทำหน้าที่ต่างกัน หน้าเดียวกันอาจมีทั้งเวลารับผู้เข้าชม เวลาขายบัตร และเวลาปิด ให้ดูประกาศล่าสุดแล้วเลือกแผนของวันนั้น', ['gp-claim-purposes', 'gp-claim-time-conflict']),
    paragraph(gp, 'gp-opening-3', 'เมื่อเข้าใจกรอบนั้น เรื่องจะเบาลงเหลือคำถามทางสายตาเพียงหนึ่งข้อ เช่น พระที่นั่งจักรีมหาปราสาทสื่อหน้าที่ผ่านรูปทรงอย่างไร ภาพถ่ายปี 2556 ช่วยตั้งคำถามแต่ไม่บอกสภาพวันนี้ หากมีคนชวนเปลี่ยนทางหรือบอกว่าสถานที่ปิด ให้กลับไปเช็กช่องทางทางการและถามเจ้าหน้าที่ แทนการปล่อยให้ความกังวลยึดทั้งการเดิน', ['gp-claim-one-question', 'gp-claim-media', 'gp-claim-scam']),
  ]
  const gpIdentityBindings = bindingMaps(gp, {
    truthStatement: { claimIds: ['gp-claim-identity'], status: 'source_bound' },
    quickAnswer: { claimIds: ['gp-claim-gate', 'gp-claim-purposes', 'gp-claim-one-question'], status: 'editorial_synthesis_from_bound_claims' },
  })
  const gpDecisionBindings = bindingMaps(gp, {
    goodFor: { claimIds: ['gp-claim-identity', 'gp-claim-one-question'], status: 'editorial_synthesis_from_bound_claims' },
    lessIdealFor: { claimIds: ['gp-claim-time-conflict', 'gp-claim-purposes'], status: 'editorial_synthesis_from_bound_claims' },
    recommendedDuration: { claimIds: ['gp-claim-gate', 'gp-claim-purposes', 'gp-claim-one-question'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
    mainFriction: { claimIds: ['gp-claim-time-conflict', 'gp-claim-2026-notice'], status: 'source_bound_with_live_check' },
  })
  const gpStoryBindings = bindingMaps(gp, {
    headline: { claimIds: ['gp-claim-identity', 'gp-claim-one-question'], status: 'editorial_synthesis_from_bound_claims' },
    pullLine: { claimIds: ['gp-claim-purposes', 'gp-claim-one-question'], status: 'editorial_synthesis_from_bound_claims' },
    aftertaste: { claimIds: ['gp-claim-identity', 'gp-claim-one-question'], status: 'editorial_synthesis_from_bound_claims' },
  })
  const gpRouteBindings = bindingMaps(gp, {
    title: { claimIds: ['gp-claim-identity', 'gp-claim-one-question'], status: 'editorial_route_structure_from_bound_claims' },
    mapNote: { claimIds: ['gp-claim-identity', 'gp-claim-gate', 'gp-claim-time-conflict', 'gp-claim-purposes', 'gp-claim-one-question'], status: 'editorial_route_structure_from_bound_claims' },
    arrival: { claimIds: ['gp-claim-gate', 'gp-claim-2026-notice'], status: 'source_bound_with_live_check' },
    timing: { claimIds: ['gp-claim-time-conflict', 'gp-claim-purposes'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
    friction: { claimIds: ['gp-claim-time-conflict', 'gp-claim-2026-notice', 'gp-claim-scam'], status: 'source_bound_with_live_check' },
  })
  gp.public.modules = {
    scopeNote: 'ฉบับนี้อ่านพระบรมมหาราชวังในฐานะพระราชฐาน พื้นที่ราชพิธี และเขตศาสนาที่ยังทำงาน โดยใช้สองสถานที่เป็นแกนตั้งคำถาม พื้นที่ที่แสดงในหน้านี้ไม่ใช่เขตทางกฎหมาย',
    identity: {
      truthStatement: 'พระบรมมหาราชวังไม่ใช่รายการอาคารให้เก็บครบ แต่เป็นพระราชฐาน พื้นที่ราชพิธี และเขตศาสนาที่ผู้เยี่ยมชมต้องอ่านหน้าที่ก่อนอ่านลวดลาย',
      quickAnswer: 'เหมาะกับคนที่ยอมเริ่มจากประตูทางการ เลือกคำถามทางสายตาเพียงหนึ่งแกน และให้ป้ายกับเจ้าหน้าที่กำหนดว่าจะไปต่อแค่ไหน',
      ...gpIdentityBindings,
    },
    decision: {
      goodFor: 'คนที่สนใจสถาปัตยกรรมผ่านหน้าที่ของสถานที่ และสบายใจกับการดูอย่างช้า ๆ มากกว่าการเก็บครบ',
      lessIdealFor: 'ผู้ที่ต้องการเวลาเดียวตายตัว เส้นไร้ขั้นที่มีข้อมูลครบทุกช่วง หรือการเข้าถึงทุกอาคารโดยไม่มีข้อยกเว้น',
      recommendedDuration: 'เผื่อ 2.5–3.5 ชั่วโมงสำหรับตรวจทางเข้า พัก และดูเพียงหนึ่งแกน ตัดช่วงได้เมื่อป้าย พิธี ความร้อน หรือความล้าบอกให้พอ',
      mainFriction: 'ข้อมูลเวลาบนเว็บทางการทำหน้าที่ต่างกัน และประกาศด้านพิธีหรือความปลอดภัยอาจเปลี่ยนเส้นทางในวันจริง',
      ...gpDecisionBindings,
    },
    story: {
      headline: 'หนึ่งคำถามทางสายตา ไม่ใช่รายชื่อที่ต้องทำให้ครบ',
      pullLine: 'เมื่อรู้ว่าสถานที่ยังทำงานอยู่ ลวดลายจะไม่ใช่ฉาก แต่เป็นภาษาของหน้าที่ พิธี และการดูอย่างมีระยะ',
      paragraphs: gpParagraphs.map((row) => row.text),
      paragraphEvidence: gpParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(gp, 'gp-scene-arrival', 'ก่อนก้าวเข้า', 'ประตูเป็นข้อมูลชิ้นแรก', 'ไปถึงจุดตรวจทางการ อ่านป้ายปัจจุบัน และถามเจ้าหน้าที่ก่อนตามคำชวนเปลี่ยนทางจากคนข้างนอก', ['gp-claim-gate', 'gp-claim-2026-notice', 'gp-claim-scam'], 'ให้เจ้าหน้าที่และการรักษาความปลอดภัยเป็นผู้กำหนดจังหวะ'),
        chapter(gp, 'gp-scene-purpose', 'ระหว่างเขตใช้งาน', 'แยกวัตถุประสงค์ก่อนแยกอาคาร', 'การชมทั่วไปและบริบทพิธีใช้กติกาไม่เหมือนกัน ส่วนเขตศาสนาให้ตามกติกา ป้าย และผู้ดูแลของพื้นที่นั้น', ['gp-claim-identity', 'gp-claim-purposes'], 'ผู้สักการะและงานพิธีมาก่อนมุมภาพ'),
        chapter(gp, 'gp-scene-question', 'คำถามเดียว', 'มองรูปทรงผ่านหน้าที่', 'ใช้พระที่นั่งจักรีมหาปราสาทเป็นคำถามหนึ่งแกนว่ารูปทรงสื่อหน้าที่อย่างไร แล้วจบได้ทันทีเมื่อร่างกาย ป้าย หรือพื้นที่พิธีบอกพอ', ['gp-claim-one-question', 'gp-claim-media'], 'ไม่กีดขวางทางเดินและไม่ใช้กล้องฝืนระยะที่สถานที่กำหนด'),
      ],
      honestNote: 'ยังไม่มีข้อมูลครบตลอดช่วงเรื่องพื้นผิว ทางไร้ขั้น คิว หรือการเปิดแต่ละอาคาร จึงต้องตามประกาศล่าสุดในวันเดินทาง',
      aftertaste: 'สิ่งที่ควรเหลือไม่ใช่จำนวนอาคารที่เห็น แต่เป็นความเข้าใจว่าความงามแต่ละชั้นอยู่ในสถานที่ที่ยังมีหน้าที่จริง',
      ...gpStoryBindings,
    },
    routeDraft: {
      title: 'จากสถานะของสถานที่ สู่คำถามทางสายตาหนึ่งข้อ',
      mapNote: 'สี่ช่วงตัดสินใจนี้ใช้สถานที่จริงสองแห่งในพื้นที่ที่แสดงบนหน้านี้ การตัดสินใจที่ประตูจึงไม่ถูกนับเป็นสถานที่เพิ่ม ก่อนเดินต่อให้ดูทางเชื่อม พื้นผิว และอาคารที่เปิดจากป้ายกับสภาพจริง',
      mapNoteCitationPlacement: 'route_option',
      arrival: 'ไปยังประตูมณีนพรัตน์ตามข้อมูลทางการ แล้วทำตามป้ายและเจ้าหน้าที่หากชั้นตรวจคัดกรองเปลี่ยน',
      timing: 'ใช้ 2.5–3.5 ชั่วโมงเป็นเวลาเผื่อสำหรับตรวจทางเข้า พัก และดูหนึ่งแกน แล้วตัดช่วงตามป้าย พิธี อากาศ และกำลังของตนเอง',
      friction: 'ตรวจเวลาแต่ละหน้าที่แยกกัน เตรียมน้ำ และกลับไปถามเจ้าหน้าที่ทางการเมื่อมีคนภายนอกบอกว่าปิดหรือชวนเปลี่ยนเส้นทาง',
      ...gpRouteBindings,
      stops: [
        stop(gp, 'gp-cand-complex', 'จุดตั้งคำถามเรื่องหน้าที่', 'พระบรมมหาราชวัง', 'ตั้งต้นด้วยคำถามว่าสถานที่นี้ทำหน้าที่อะไรในวันนี้ ก่อนเลือกว่าจะดูองค์ประกอบใด', ['gp-claim-identity', 'gp-claim-gate'], 'รักษาทางสัญจรและทำตามชั้นตรวจคัดกรอง'),
        stop(gp, 'gp-cand-mani-decision', 'ช่วงตัดสินใจที่ประตู', 'ประตูมณีนพรัตน์', 'อ่านป้ายและการตรวจคัดกรองที่ประตูจริงก่อนยึดข้อมูลใดเป็นเส้นทางของวันนั้น', ['gp-claim-gate', 'gp-claim-2026-notice'], 'ให้เจ้าหน้าที่และผู้มาก่อนผ่านได้สะดวก'),
        stop(gp, 'gp-cand-time-check', 'ช่วงแยกความหมายของเวลา', 'จุดตรวจข้อมูลก่อนเดินต่อ', 'แยกเวลาเข้าชม เวลาขายบัตร และเวลาปิด แล้วเลือกแผนที่ตัดสั้นได้แทนการเร่งเก็บอาคาร', ['gp-claim-time-conflict', 'gp-claim-purposes'], 'อย่าหยุดอ่านข้อมูลกลางทางสัญจร'),
        stop(gp, 'gp-cand-chakri', 'จุดจบของแกนสังเกต', 'พระที่นั่งจักรีมหาปราสาท', 'สังเกตความสัมพันธ์ระหว่างสถาปัตยกรรมกับหน้าที่พิธี แล้วจบเรื่องโดยไม่ต้องฝืนต่อ', ['gp-claim-one-question', 'gp-claim-media'], 'ภาพปี 2556 เป็นคำชวนมอง ไม่ใช่ภาพสภาพวันนี้'),
      ],
    },
    noticingDraft: [
      noticing(gp, 'gp-notice-time-fields', 'เวลาแต่ละบรรทัดอาจตอบคนละคำถาม', 'แยกเวลาเข้าชม เวลาขายบัตร และเวลาปิดก่อนวางแผน เพราะหน้าเดียวกันมีหลายหน้าที่', ['gp-claim-time-conflict'], 'source_bound_with_date_limit'),
      noticing(gp, 'gp-notice-three-elements', 'หนึ่งอาคาร หนึ่งคำถาม', 'พระที่นั่งจักรีมหาปราสาทช่วยตั้งแกนการมองเรื่องรูปทรงกับหน้าที่ โดยไม่แปลว่าเปิดหรือเข้าใกล้ได้ทุกส่วน', ['gp-claim-one-question']),
      noticing(gp, 'gp-notice-image-date', 'ภาพพระที่นั่งมีวันที่ของมัน', 'ภาพปี 2556 ช่วยเตรียมคำถามเรื่องพระที่นั่งจักรีมหาปราสาท แต่ไม่บอกเงื่อนไขวันนี้', ['gp-claim-media'], 'source_bound_with_date_limit'),
    ],
    comfortRespectDraft: {
      items: [
        respect(gp, 'gp-respect-purpose', 'แยกวัตถุประสงค์ก่อนเข้า', 'การชมทั่วไป เขตศาสนา และบริบทพิธีไม่ใช้กติกาชุดเดียวกัน ให้ป้ายปัจจุบันเป็นผู้ชี้ทาง', ['gp-claim-identity', 'gp-claim-purposes'], 'source_bound_access_rule'),
        respect(gp, 'gp-respect-security', 'ให้ชั้นตรวจคัดกรองทำงาน', 'เผื่อเวลาและทำตามเจ้าหน้าที่โดยไม่เร่ง ไม่ย้อนทาง และไม่รวมกลุ่มขวางทางเข้า', ['gp-claim-gate', 'gp-claim-2026-notice'], 'editorial_guidance_from_bound_context'),
        respect(gp, 'gp-respect-camera', 'กล้องไม่มาก่อนพิธี', 'ใช้ภาพเก่าเป็นเพียงคำถามทางสายตา และหยุดถ่ายเมื่อป้าย เจ้าหน้าที่ หรือการสักการะต้องการพื้นที่', ['gp-claim-purposes', 'gp-claim-media'], 'editorial_guidance_from_bound_context'),
      ],
    },
    faqDrafts: [
      faq(gp, 'ควรยึดเวลาใดจากเว็บไซต์ทางการ?', 'แยกเวลาเข้าชม เวลาขายบัตร และเวลาปิด แล้วตรวจประกาศล่าสุดใกล้วันเดินทาง', ['gp-claim-time-conflict']),
      faq(gp, 'ทางเข้าหลักอยู่ที่ไหน?', 'หน้าทางการระบุประตูมณีนพรัตน์ แต่ให้ตามป้ายและเจ้าหน้าที่หากชั้นรักษาความปลอดภัยเปลี่ยน', ['gp-claim-gate', 'gp-claim-2026-notice']),
      faq(gp, 'ต้องดูทุกอาคารหรือไม่?', 'ไม่ต้อง เลือกคำถามทางสายตาเพียงหนึ่งแกนและจบได้เมื่อร่างกาย พิธี หรือป้ายบอกพอ', ['gp-claim-one-question', 'gp-claim-purposes']),
      faq(gp, 'ถ้ามีคนข้างนอกบอกว่าปิดควรทำอย่างไร?', 'ไปถึงประตูทางการหรือถามเจ้าหน้าที่ก่อนเปลี่ยนแผน เพราะบัญชีผู้ใช้หนึ่งรายเป็นเพียงสัญญาณเตือน ไม่ใช่เวลาเปิดจริง', ['gp-claim-gate', 'gp-claim-scam']),
    ],
  }
  gp.public.limitationsTh = ['เวลา ทางเข้า และอาคารที่เปิดต้องตรวจจากประกาศล่าสุด', 'ยังไม่มีข้อมูลทางไร้ขั้นและพื้นผิวครบตลอดช่วง', 'ภาพปี 2556 ไม่บอกสภาพหรือการเข้าถึงวันนี้', 'ความหนาแน่น จุดพัก และทางกลับต้องตัดสินจากสภาพจริงในวันเดินทาง']

  const ctkParagraphs = [
    paragraph(ctk, 'ctk-opening-1', 'เรื่องสวนจตุจักรเริ่มได้ดีจากสิ่งที่ผู้ดูแลบอกว่าคนมาทำจริง ทั้งเดิน วิ่ง พัก และมองธรรมชาติ กิจกรรมธรรมดาเหล่านี้ทำให้สวนเป็นพื้นที่ใช้ซ้ำ ไม่ใช่ฉากที่ต้องเก็บครั้งเดียว กติกาเรื่องจักรยาน โดรน การค้า และการดูแลต้นไม้จึงช่วยให้เห็นว่าคนหลายจังหวะแบ่งทางและพื้นที่พักกันอย่างไร', ['ctk-claim-ordinary-use', 'ctk-claim-rules', 'ctk-claim-practical']),
    paragraph(ctk, 'ctk-opening-2', 'เสน่ห์ไม่จำเป็นต้องอยู่ที่วัตถุใหญ่ รายชื่อประดู่ อัญชัน และเล็บมือนางที่ผูกกับวรรณคดีทำให้ป้ายต้นไม้กลายเป็นคำชวนอ่านช้า ๆ จากนั้นนาฬิกาดอกไม้ ประติมากรรมอาเซียน และสระน้ำเป็นรายละเอียดรองที่เลือกมองได้ ภาพปี 2566 บอกเพียงมุมหนึ่งในอดีต ไม่ได้บอกว่าดอกไม้ ร่มเงา หรือบรรยากาศวันนี้เหมือนเดิม', ['ctk-claim-literary', 'ctk-claim-image']),
    paragraph(ctk, 'ctk-opening-3', 'การเดินทางมาถึงยังต้องแยกจากประสบการณ์ภายในสวน สถานีที่อยู่ใกล้ไม่ได้บอกว่าทางข้าม ทางลาด หรือพื้นต่อเนื่องถึงทุกจุด เลือกทางเข้าจากป้ายและสภาพจริงแล้วจำทางกลับไว้ ส่วนความร่ม ห้องน้ำ พื้นเปียก และที่นั่งควรดูจากป้ายกับสภาพจริง หากแดดหรือฝนเปลี่ยน การพักหรือจบเร็วก็ยังเป็นวิธีใช้สวนที่สมบูรณ์', ['ctk-claim-arrival', 'ctk-claim-shade', 'ctk-claim-toilet']),
  ]
  ctk.public.modules = {
    scopeNote: 'ฉบับนี้อยู่กับสวนจตุจักร ไม่รวมตลาดจตุจักร สวนสมเด็จพระนางเจ้าสิริกิติ์ฯ หรือสวนวชิรเบญจทัศ ชื่อองค์ประกอบมาจากหน้าผู้ดูแล ส่วนตำแหน่งจริงให้ตามป้ายในสวน',
    identity: {
      truthStatement: 'สวนจตุจักรเล่าได้จากความธรรมดา: การเดิน วิ่ง พัก มองต้นไม้ และใช้พื้นที่ร่วมกันซ้ำ ๆ โดยไม่ต้องยืมชื่อดังรอบข้าง',
      quickAnswer: 'เหมาะกับคนที่มีเวลาเผื่อหนึ่งช่วงสั้นและอยากสังเกตพรรณไม้กับวัตถุเล็ก ๆ; เลือกทางเข้าเดียว ดูป้ายจริง และไม่คาดหวังว่าทุกสิ่งจะอยู่ในสภาพตามภาพเก่า',
      ...bindingMaps(ctk, {
        truthStatement: { claimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary'], status: 'editorial_synthesis_from_bound_claims' },
        quickAnswer: { claimIds: ['ctk-claim-practical', 'ctk-claim-arrival', 'ctk-claim-literary'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    decision: {
      goodFor: 'คนที่ชอบสวนสาธารณะในฐานะพื้นที่ใช้ซ้ำ สนใจพรรณไม้ วรรณคดี และรายละเอียดเล็กมากกว่าการสะสมจุดถ่ายภาพ',
      lessIdealFor: 'ผู้ที่ต้องการเห็นดอกไม้ตรงฤดูกาลแน่นอน ทางไร้ขั้นตลอดช่วง หรือห้องน้ำทุกจุดโดยไม่ดูป้าย',
      recommendedDuration: 'เผื่อ 60–120 นาทีสำหรับเลือกทางเข้า เดินช้า และพัก ตัดช่วงได้เมื่อแดด ฝน หรือพื้นผิวทำให้ไปต่อไม่สบาย',
      mainFriction: 'ทางข้ามจากสถานีต้องดูจริง ร่มเงาเปลี่ยนตามจุดกับเวลา และสภาพห้องน้ำต้องดูจากป้ายปัจจุบัน จึงควรเลือกแผนที่ตัดสั้นได้',
      ...bindingMaps(ctk, {
        goodFor: { claimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary'], status: 'editorial_synthesis_from_bound_claims' },
        lessIdealFor: { claimIds: ['ctk-claim-arrival', 'ctk-claim-shade', 'ctk-claim-toilet'], status: 'editorial_synthesis_from_bound_claims' },
        recommendedDuration: { claimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary', 'ctk-claim-practical'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
        mainFriction: { claimIds: ['ctk-claim-arrival', 'ctk-claim-shade', 'ctk-claim-toilet'], status: 'source_bound_with_live_check' },
      }),
    },
    story: {
      headline: 'สวนที่ชวนอ่านต้นไม้ก่อนอ่านรายชื่อจุดเที่ยว',
      pullLine: 'ประดู่ อัญชัน และเล็บมือนางทำให้การเดินธรรมดามีคำถามเฉพาะที่นี่—โดยไม่ต้องสรุปว่าดอกใดกำลังบาน',
      paragraphs: ctkParagraphs.map((row) => row.text),
      paragraphEvidence: ctkParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(ctk, 'ctk-scene-rhythm', 'เริ่มจากคนใช้สวน', 'ความธรรมดาเป็นแกนหลัก', 'ตั้งจังหวะด้วยการเดิน วิ่ง พัก และมองธรรมชาติ ซึ่งผู้ดูแลระบุไว้เอง แล้วเว้นทางให้ผู้ใช้ประจำ', ['ctk-claim-ordinary-use', 'ctk-claim-rules'], 'ไม่ยืนขวางทางวิ่งและไม่ทำให้ผู้ใช้สวนเป็นฉาก'),
        chapter(ctk, 'ctk-scene-literary', 'อ่านชื่อแล้วมองของจริง', 'สามพรรณไม้จากสามเรื่อง', 'มองหาประดู่ อัญชัน และเล็บมือนางจากป้ายหรือสิ่งที่พบจริง จากนั้นจึงสังเกตนาฬิกาดอกไม้กับประติมากรรมโดยไม่แต่งความหมายเพิ่ม', ['ctk-claim-literary'], 'ไม่เหยียบแปลง ไม่เด็ดพืช และไม่ปีนวัตถุ'),
        chapter(ctk, 'ctk-scene-rest', 'จบอย่างเบา', 'สระน้ำกับสนามหญ้าไม่ใช่ทางบังคับ', 'พักเมื่อพบพื้นที่ที่เหมาะ ตรวจขอบน้ำ พื้นผิว และห้องน้ำจากป้ายจริง แล้วกลับทางเดิมหากทางเชื่อมสถานีไม่ชัด', ['ctk-claim-practical', 'ctk-claim-arrival', 'ctk-claim-toilet'], 'พื้นที่พักเป็นของผู้ใช้ทุกคน ไม่ใช่ฉากส่วนตัว'),
      ],
      honestNote: 'แผนที่แสดงสวนทั้งแห่ง ไม่ได้แสดงตำแหน่งย่อยของทุกองค์ประกอบ และยังไม่มีข้อมูลทางไร้ขั้น ทางข้าม ร่มเงา หรือห้องน้ำครบต้นทางถึงปลายทาง',
      aftertaste: 'ถ้ากลับออกมาจำได้ว่าพรรณไม้หนึ่งต้นเชื่อมกับเรื่องใด และใช้สวนโดยไม่รบกวนจังหวะของคนอื่น การเดินสั้น ๆ ก็ครบแล้ว',
      ...bindingMaps(ctk, {
        headline: { claimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary'], status: 'editorial_synthesis_from_bound_claims' },
        pullLine: { claimIds: ['ctk-claim-literary'], status: 'source_bound' },
        aftertaste: { claimIds: ['ctk-claim-literary', 'ctk-claim-rules'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    routeDraft: {
      title: 'หนึ่งทางเข้า สามรายละเอียด และจุดพักที่เลือกได้',
      mapNote: 'แผนที่แสดงสวนทั้งแห่ง ไม่ได้แสดงตำแหน่งย่อยของทุกองค์ประกอบ ให้ตามป้ายในสวน',
      mapNoteCitationPlacement: 'route_option',
      arrival: 'เลือก BTS หมอชิตหรือ MRT สวนจตุจักรหลังตรวจทางออกกับทางข้ามจริง แล้วเข้าทางเดียวที่กลับได้โดยไม่ต้องข้ามใหม่',
      timing: 'ใช้ 60–120 นาทีเป็นเวลาเผื่อสำหรับเดินช้าและพัก แล้วตัดช่วงตามแดด ฝน พื้นผิว และกำลังของตนเอง',
      friction: 'ร่มเงา ห้องน้ำ และทางเชื่อมสถานีไม่สม่ำเสมอ ให้ป้ายปัจจุบันกับสภาพพื้นเป็นผู้ตัดสินว่าจะไปต่อหรือย้อนกลับ',
      ...bindingMaps(ctk, {
        title: { claimIds: ['ctk-claim-arrival', 'ctk-claim-ordinary-use', 'ctk-claim-literary', 'ctk-claim-practical'], status: 'editorial_route_structure_from_bound_claims' },
        mapNote: { claimIds: ['ctk-claim-literary'], status: 'reader_map_scope_from_bound_feature_list' },
        arrival: { claimIds: ['ctk-claim-arrival'], status: 'source_bound_with_live_check' },
        timing: { claimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary', 'ctk-claim-shade'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
        friction: { claimIds: ['ctk-claim-arrival', 'ctk-claim-shade', 'ctk-claim-toilet'], status: 'source_bound_with_live_check' },
      }),
      stops: [
        stop(ctk, 'ctk-cand-park-point', 'จุดตั้งจังหวะการใช้สวน', 'สวนจตุจักร', 'เริ่มจากการเดิน วิ่ง พัก และมองธรรมชาติ ก่อนตัดสินใจว่าจะตามหารายละเอียดใด', ['ctk-claim-ordinary-use', 'ctk-claim-rules'], 'ให้ทางผู้ใช้ประจำและทำตามกติกาพื้นที่ร่วมกัน'),
        stop(ctk, 'ctk-cand-literary', 'คำถามเรื่องพรรณไม้กับวรรณคดี', 'สวนวรรณคดี', 'มองหาประดู่ อัญชัน และเล็บมือนางจากป้ายหรือของจริง โดยไม่อ้างว่าดอกกำลังบาน', ['ctk-claim-literary'], 'ไม่เด็ดพืชและไม่ก้าวเข้าแปลง'),
        stop(ctk, 'ctk-cand-flower-clock', 'รายละเอียดเรื่องเวลาและการดูแล', 'นาฬิกาดอกไม้', 'ใช้ชื่อที่ผู้ดูแลระบุเป็นคำชวนมองฤดูกาลกับการดูแล ไม่ใช้แทนสภาพวันนี้', ['ctk-claim-literary'], 'ดูจากทางเดินและไม่เหยียบพื้นที่ปลูก'),
        stop(ctk, 'ctk-cand-asean', 'วัตถุสาธารณะที่ไม่ต้องแต่งความหมาย', 'ประติมากรรมอาเซียน', 'สังเกตตำแหน่ง รูปทรง และความสัมพันธ์กับสวนเท่าที่เห็น โดยไม่เติมคำอธิบายที่ไม่มีแหล่ง', ['ctk-claim-literary'], 'ไม่ปีนและไม่จัดฉากกีดขวางผู้ใช้สวน'),
        stop(ctk, 'ctk-cand-pond', 'จุดพักที่เลือกตามสภาพจริง', 'สระน้ำและสนามหญ้า', 'จบเมื่อพบพื้นที่พักที่เหมาะ ตรวจขอบน้ำ พื้นผิว และป้ายก่อนนั่งหรือเดินต่อ', ['ctk-claim-literary', 'ctk-claim-practical'], 'แบ่งพื้นที่พักและไม่รบกวนผู้ใช้คนอื่น'),
      ],
    },
    noticingDraft: [
      noticing(ctk, 'ctk-notice-literary-trees', 'สามพรรณไม้มีหนังสืออยู่ข้างหลัง', 'ประดู่ อัญชัน และเล็บมือนางถูกผูกกับงานวรรณคดีสามเรื่องบนหน้าผู้ดูแล', ['ctk-claim-literary']),
      noticing(ctk, 'ctk-notice-ordinary-use', 'กิจกรรมธรรมดาคือเรื่องหลัก', 'ผู้ดูแลระบุการเดิน วิ่ง พัก และถ่ายภาพธรรมชาติ ฉบับนี้จึงตามกิจกรรมที่เกิดซ้ำภายในสวน แทนรายชื่อสถานที่รอบข้าง', ['ctk-claim-ordinary-use']),
      noticing(ctk, 'ctk-notice-rules', 'ข้อห้ามบอกวิธีแบ่งพื้นที่', 'กติกาเรื่องจักรยาน โดรน การซื้อขาย และการทำลายต้นไม้ช่วยอ่านว่าสวนจัดสมดุลผู้ใช้หลายแบบอย่างไร', ['ctk-claim-rules'], 'source_bound_with_date_limit'),
    ],
    comfortRespectDraft: {
      items: [
        respect(ctk, 'ctk-respect-shared-path', 'เว้นทางให้จังหวะเดิมของสวน', 'เดินเป็นกลุ่มเล็กและหลบออกจากทางวิ่งเมื่อหยุดอ่านป้ายหรือถ่ายภาพ', ['ctk-claim-ordinary-use', 'ctk-claim-rules'], 'editorial_guidance_from_bound_context'),
        respect(ctk, 'ctk-respect-planting', 'มองพรรณไม้โดยไม่แตะต้อง', 'ไม่เด็ด ไม่เหยียบแปลง และไม่จัดฉากกับพืชหรือวัตถุ แม้กำลังตามหารายละเอียดจากวรรณคดี', ['ctk-claim-literary', 'ctk-claim-rules'], 'operator_rule_recheck_current'),
        respect(ctk, 'ctk-respect-current-signs', 'ให้ป้ายวันนี้ชนะภาพเก่า', 'เวลาสวน ห้องน้ำ และสภาพทางเปลี่ยนได้ ตรวจป้ายจริงก่อนพึ่งข้อมูลในหน้าเว็บหรือภาพปี 2566', ['ctk-claim-practical', 'ctk-claim-toilet', 'ctk-claim-image'], 'operator_rule_recheck_current'),
      ],
    },
    faqDrafts: [
      faq(ctk, 'ควรเผื่อเวลากี่นาที?', 'เผื่อ 60–120 นาที แล้วตัดช่วงตามแดด ฝน พื้นผิว และกำลังของตนเอง', ['ctk-claim-practical', 'ctk-claim-shade']),
      faq(ctk, 'สวนวรรณคดีอยู่ตรงไหน?', 'หน้าผู้ดูแลมีชื่อองค์ประกอบ ส่วนตำแหน่งจริงให้ตามป้ายในสวน', ['ctk-claim-literary']),
      faq(ctk, 'เข้าจาก BTS หรือ MRT ดีกว่า?', 'ทั้งสองเป็นทางมาถึงที่ผู้ดูแลระบุ แต่ต้องเลือกหลังตรวจทางออก ทางข้าม และทางกลับจริง', ['ctk-claim-arrival']),
      faq(ctk, 'ภาพปี 2566 บอกว่าวันนี้ร่มไหม?', 'ไม่บอก ภาพมีวันที่และจุดกล้องของมัน แต่ไม่ได้บอกร่มเงา ดอกไม้ ความเงียบ หรือสภาพปัจจุบัน', ['ctk-claim-image', 'ctk-claim-shade']),
    ],
  }
  ctk.public.limitationsTh = ['แผนที่แสดงสวนทั้งแห่ง ให้ตามป้ายสำหรับองค์ประกอบแต่ละจุด', 'ทางข้าม ทางไร้ขั้น ร่มเงา และห้องน้ำต้องดูจากสภาพจริง', 'ภาพปี 2566 ไม่บอกสภาพวันนี้', 'ฤดูกาล อากาศ และจำนวนผู้ใช้สวนเปลี่ยนจังหวะของสวน จึงควรเหลือแผนให้ตัดหรือพักได้']

  const bkpParagraphs = [
    paragraph(bkp, 'bkp-opening-1', 'เรื่องบางขุนพรหมเริ่มจากอาคารทำงาน ไม่ใช่ฉากวัง: โรงพิมพ์ธนบัตรเดิมถูกปรับให้รวมพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้ไว้ด้วยกัน การเปลี่ยนหน้าที่เช่นนี้ทำให้ประวัติการเงินอ่านผ่านตัวอาคารได้ ไม่ได้อยู่เพียงในตู้จัดแสดง', ['bkp-claim-reuse', 'bkp-claim-2018']),
    paragraph(bkp, 'bkp-opening-2', 'หน้าพิพิธภัณฑ์วางหมุดเวลาไว้ที่ พ.ศ. 2561 เมื่อนิทรรศการย้ายเข้าอาคารโรงพิมพ์ธนบัตรเดิมที่ปรับใช้ใหม่ ส่วนภาพ Knowledge Vault วันที่ 21 ธันวาคม 2567 เก็บรายละเอียดเล็กกว่านั้นไว้: คำบรรยายผู้สร้างระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร ภาพหนึ่งใบจึงเชื่อมงานรักษาความมั่นคงแบบเดิมกับการเปิดความรู้', ['bkp-claim-2018', 'bkp-claim-vault']),
    paragraph(bkp, 'bkp-opening-3', 'ศูนย์การเรียนรู้กับวังบางขุนพรหมยังต้องอ่านเป็นคนละธรณี ความใกล้ทางกายภาพไม่ได้รวมกติกาเข้าด้วยกัน และหน้าบริการก็แยกสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากข้อจำกัดของวัง จุดสำคัญจึงไม่ใช่การเก็บสองอาคารให้ครบ แต่คือการไม่โอนสิทธิ์ผ่านหรือคุณสมบัติการเข้าถึงจากแห่งหนึ่งไปยังอีกแห่ง', ['bkp-claim-separate', 'bkp-claim-accessibility']),
  ]
  bkp.public.modules = {
    scopeNote: 'ฉบับนี้ใช้ชื่อ “บางขุนพรหม” กับเรื่องสถาบันที่ผูกกับโรงพิมพ์ธนบัตรเดิม ศูนย์การเรียนรู้ และวัง ศูนย์การเรียนรู้กับวังอยู่เลยขอบด้านเหนือของพื้นที่ที่แสดงในหน้านี้ จึงเป็นบริบทความรู้ ไม่ใช่เส้นทางภายในฉบับนี้',
    identity: {
      truthStatement: 'โรงพิมพ์ธนบัตรเดิมของบางขุนพรหมถูกปรับเป็นพื้นที่เรียนรู้ที่รวมพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้ไว้ด้วยกัน',
      quickAnswer: 'อ่านการเปลี่ยนอาคารทำงานผ่านสามชั้น: การปรับใช้โรงพิมพ์ธนบัตรเดิม การย้ายนิทรรศการใน พ.ศ. 2561 และห้องนิรภัยเดิมที่คำบรรยายภาพปี 2567 ระบุว่าใช้เก็บวารสาร',
      ...bindingMaps(bkp, {
        truthStatement: { claimIds: ['bkp-claim-reuse'], status: 'source_bound' },
        quickAnswer: { claimIds: ['bkp-claim-reuse', 'bkp-claim-2018', 'bkp-claim-vault'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    decision: {
      goodFor: 'ผู้อ่านที่สนใจการปรับใช้อาคาร ประวัติการเงินผ่านพื้นที่ทำงานจริง และความต่างของธรณีระหว่างพิพิธภัณฑ์กับวัง',
      lessIdealFor: 'ผู้อ่านที่ต้องการเก็บพิพิธภัณฑ์กับวังเป็นลำดับจุดแวะเดียว หรือคาดว่าเงื่อนไขของอาคารหนึ่งใช้กับอีกอาคารได้',
      recommendedDuration: null,
      mainFriction: 'พิพิธภัณฑ์กับวังอยู่ใกล้กัน แต่กติกาและข้อมูลการเข้าถึงเป็นคนละชุด จึงต้องอ่านแต่ละธรณีแยกกัน',
      ...bindingMaps(bkp, {
        goodFor: { claimIds: ['bkp-claim-reuse', 'bkp-claim-2018', 'bkp-claim-separate'], status: 'editorial_synthesis_from_bound_claims' },
        lessIdealFor: { claimIds: ['bkp-claim-separate'], status: 'editorial_synthesis_from_bound_claims' },
        mainFriction: { claimIds: ['bkp-claim-separate', 'bkp-claim-accessibility'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    story: {
      headline: 'จากโรงพิมพ์ธนบัตร สู่ห้องเรียนที่ยังเก็บร่องรอยงานเดิม',
      pullLine: 'ห้องนิรภัยที่เคยปกป้องของมีค่ากลายเป็นที่เก็บวารสาร—รายละเอียดเล็กที่ทำให้การปรับใช้อาคารบางขุนพรหมมองเห็นได้',
      paragraphs: bkpParagraphs.map((row) => row.text),
      paragraphEvidence: bkpParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(bkp, 'bkp-scene-reuse', 'งานเดิมในอาคารใหม่', 'โรงพิมพ์ธนบัตรกลายเป็นพื้นที่เรียนรู้', 'พิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้ถูกวางไว้ในอาคารทำงานเดิม ทำให้อาคารเป็นส่วนหนึ่งของเนื้อหา ไม่ใช่เพียงภาชนะของนิทรรศการ', ['bkp-claim-reuse', 'bkp-claim-2018'], 'ใช้หน้าพิพิธภัณฑ์ของผู้ดูแลเป็นกุญแจอ่านหน้าที่ของอาคาร'),
        chapter(bkp, 'bkp-scene-separation', 'วัตถุชิ้นเล็ก', 'ห้องนิรภัยจำหน้าที่เดิมไว้', 'คำบรรยายภาพ Knowledge Vault วันที่ 21 ธันวาคม 2567 ระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร การเปลี่ยนของที่ถูกปกป้อง—จากทรัพย์สินเป็นความรู้—คือรายละเอียดที่ทำให้อาคารนี้จำเพาะกับบางขุนพรหม', ['bkp-claim-vault'], 'อ่านคำบรรยายภาพพร้อมวันที่เพื่อวางวัตถุไว้ในช่วงเวลาของมัน'),
        chapter(bkp, 'bkp-scene-boundary', 'สองธรณี', 'พิพิธภัณฑ์กับวังไม่ยืมกติกากัน', 'หน้าบริการแยกเงื่อนไขและสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากวังบางขุนพรหม ความใกล้จึงไม่เปลี่ยนเป็นสิทธิ์ผ่าน และคำว่ารองรับการเข้าถึงก็ต้องอยู่กับอาคารที่แหล่งข้อมูลกล่าวถึงเท่านั้น', ['bkp-claim-separate', 'bkp-claim-accessibility'], 'เคารพประตู พื้นที่ทำงาน และเงื่อนไขของแต่ละสถาบันแยกกัน'),
      ],
      honestNote: null,
      aftertaste: 'เมื่อรู้ว่าห้องนิรภัยเดิมเก็บวารสาร ชื่อบางขุนพรหมจึงไม่ได้เหลือเพียงภาพวัง แต่มีเรื่องของอาคารทำงานที่เปลี่ยนวิธีเก็บความรู้ไว้ด้วย',
      ...bindingMaps(bkp, {
        headline: { claimIds: ['bkp-claim-reuse', 'bkp-claim-2018'], status: 'editorial_synthesis_from_bound_claims' },
        pullLine: { claimIds: ['bkp-claim-vault'], status: 'source_bound_image_description' },
        aftertaste: { claimIds: ['bkp-claim-reuse', 'bkp-claim-vault'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    routeDraft: {
      routeWithheld: true,
      stops: [],
    },
    noticingDraft: [
      noticing(bkp, 'bkp-notice-reused-printworks', 'อาคารทำงานเป็นส่วนหนึ่งของนิทรรศการ', 'ธนาคารแห่งประเทศไทยเล่าว่าโรงพิมพ์ธนบัตรเดิมกลายเป็นที่ตั้งของพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้ หน้าพิพิธภัณฑ์ระบุว่านิทรรศการย้ายเข้าอาคารโรงพิมพ์ธนบัตรเดิมที่ปรับใช้ใหม่ใน พ.ศ. 2561', ['bkp-claim-reuse', 'bkp-claim-2018']),
      noticing(bkp, 'bkp-notice-separate-thresholds', 'ของที่ห้องนิรภัยเก็บเปลี่ยนไป', 'คำบรรยายภาพ Knowledge Vault วันที่ 21 ธันวาคม 2567 ระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร แต่ภาพไม่บอกเงื่อนไขการเข้าในปัจจุบัน', ['bkp-claim-vault']),
      noticing(bkp, 'bkp-notice-outside-points', 'คำว่าเข้าถึงได้ต้องมีเจ้าของอาคาร', 'หน้าบริการแยกสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากวัง ซึ่งระบุว่าไม่มีลิฟต์และไม่มีบริการรถเข็น ความใกล้ทางกายภาพไม่ทำให้เงื่อนไขการเข้าเป็นชุดเดียวกัน', ['bkp-claim-accessibility', 'bkp-claim-separate']),
    ],
    comfortRespectDraft: {
      items: [
        respect(bkp, 'bkp-respect-thresholds', 'ไม่ถือความใกล้เป็นสิทธิ์ผ่าน', 'ศูนย์การเรียนรู้และวังมีธรณีกับเงื่อนไขต่างกัน ไม่ใช้การเข้าอาคารหนึ่งเป็นทางลัดสู่อีกอาคาร', ['bkp-claim-separate'], 'editorial_guidance_from_bound_context'),
        respect(bkp, 'bkp-respect-working-site', 'แยกการเข้าถึงรายอาคาร', 'ใช้ข้อมูลสิ่งช่วยการเข้าถึงกับพิพิธภัณฑ์เท่านั้น วังระบุข้อจำกัดเรื่องลิฟต์และรถเข็นแยกอีกชุด', ['bkp-claim-accessibility'], 'source_bound_access_rule'),
      ],
    },
    faqDrafts: [
      faq(bkp, 'โรงพิมพ์ธนบัตรเดิมมีบทบาทใหม่อย่างไร?', 'หน้าพิพิธภัณฑ์อธิบายว่าอาคารเดิมถูกปรับให้รวมพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้', ['bkp-claim-reuse']),
      faq(bkp, 'พ.ศ. 2561 สำคัญอย่างไรกับเรื่องนี้?', 'หน้าพิพิธภัณฑ์ระบุว่านิทรรศการย้ายเข้าอาคารโรงพิมพ์ธนบัตรเดิมที่ปรับใช้ใหม่ในปีนั้น', ['bkp-claim-2018']),
      faq(bkp, 'Knowledge Vault บอกอะไรเกี่ยวกับการเปลี่ยนหน้าที่?', 'คำบรรยายภาพวันที่ 21 ธันวาคม 2567 ระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร จึงเป็นวัตถุชิ้นเล็กที่เชื่อมงานเดิมกับการเปิดความรู้', ['bkp-claim-vault']),
      faq(bkp, 'ข้อมูลของพิพิธภัณฑ์ใช้แทนเงื่อนไขของวังได้ไหม?', 'ไม่ได้ หน้าบริการแยกเงื่อนไขและสิ่งช่วยการเข้าถึงของสองส่วนไว้คนละชุด', ['bkp-claim-separate', 'bkp-claim-accessibility']),
    ],
  }
  // The scope note already carries the one necessary boundary caveat.  Do not
  // repeat it in the limitations module and let it dominate this thin page.
  bkp.public.limitationsTh = []
  bkp.prewriting.routeSpine = {
    routeWithheld: true,
    thesis: 'เล่าเรื่องการปรับใช้โรงพิมพ์ธนบัตรผ่านการย้ายพิพิธภัณฑ์และ Knowledge Vault โดยไม่สร้างเส้นทาง',
    selectedCandidateIds: [],
    arrivalLogic: 'withheld_no_verified_in_area_public_arrival',
    returnLogic: 'withheld_no_route',
    mainFriction: 'all previously selected controlled-spillover points are outside the supplied reference boundary',
  }

  const itsParagraphs = [
    paragraph(its, 'its-opening-1', 'อิสรภาพเริ่มน่าสนใจตั้งแต่ยังอยู่หน้าป้าย เพราะรายชื่อทางออกวางวัด มัสยิด ตำรวจ ซอย และทางน้ำไว้ในประโยคเดียว สถานี BL32 จึงเป็นจุดอ่านความสัมพันธ์ของสถาบันหลายหน้าที่ มากกว่าจะเป็นทางผ่านไปหาแลนด์มาร์กหนึ่งแห่ง อ่านทั้งสองฝั่งก่อน แล้วเลือกเพียงฝั่งที่ทางจริงกับเวลาของเรารองรับ', ['its-claim-exits', 'its-claim-mrta']),
    paragraph(its, 'its-opening-2', 'ลิฟต์ บันไดเลื่อน และทางลาดช่วยตัดสินใจเลือกทางออกได้เฉพาะในสถานี ส่วนทางเท้า ทางข้าม และทางเข้าเขตศาสนสถานต้องดูจากสภาพจริง ข้อมูลในสถานีจึงไม่ได้บอกสภาพทางทั้งช่วง', ['its-claim-station-access']),
    paragraph(its, 'its-opening-3', 'เมื่อแยกทางออกซึ่งเป็นการตัดสินใจในสถานีออกจากจุดสถานที่ เหลือสี่จุดที่ใช้ตั้งเรื่องได้: สถานี วัดหงส์รัตนาราม มัสยิดดินฟัลลาห์ และวัดราชสิทธาราม หน้าของผู้ดูแลแต่ละแห่งบอกข้อมูลคนละส่วน แต่ไม่มีหน้าใดเป็นคำเชิญเข้าพิธีหรืออนุญาตการถ่ายภาพ การหยุดอ่านจากพื้นที่สาธารณะแล้วกลับสถานีจึงเป็นตอนจบที่ครบได้', ['its-claim-wathong', 'its-claim-dilfallah', 'its-claim-watratch']),
  ]
  its.public.modules = {
    scopeNote: 'ชื่อ “อิสรภาพ” ในหน้านี้หมายถึงสถานีอิสรภาพกับศาสนสถานสามแห่งใกล้สถานีภายในพื้นที่ที่แสดง ไม่ดึงบ้านมอญหรือปลายถนนส่วนอื่นเข้ามา และไม่ถือว่าความสะดวกในสถานีต่อเนื่องถึงทางเข้าทุกแห่ง',
    identity: {
      truthStatement: 'อิสรภาพเป็นรอยต่อที่ป้ายสถานีวางวัด มัสยิด ตำรวจ ซอย และทางน้ำไว้ข้างกัน จึงอ่านได้จากหน้าที่ของสถาบัน ไม่ใช่จากแลนด์มาร์กเดียว',
      quickAnswer: 'เหมาะกับคนที่ยอมเริ่มจากป้าย เลือกเพียงฝั่งเดียวก่อน และหยุดที่พื้นที่สาธารณะหากทางข้าม พิธี หรือทางเข้าไม่ชัด',
      ...bindingMaps(its, {
        truthStatement: { claimIds: ['its-claim-exits', 'its-claim-dilfallah'], status: 'editorial_synthesis_from_bound_claims' },
        quickAnswer: { claimIds: ['its-claim-station-access', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    decision: {
      goodFor: 'คนที่สนใจเมืองฝั่งธนผ่านความสัมพันธ์ของสถานี ถนน และศาสนสถาน โดยไม่ต้องเข้าไปทุกแห่ง',
      lessIdealFor: 'ผู้ที่ต้องการทางไร้ขั้นต่อเนื่อง รู้เงื่อนไขเข้าศาสนสถานล่วงหน้า หรือเดินเก็บหลายจุดโดยไม่ย้อนกลับ',
      recommendedDuration: 'เผื่อ 2–3 ชั่วโมงสำหรับอ่านป้าย เลือกหนึ่งฝั่ง และกลับมาที่สถานี ไม่ต้องเพิ่มอีกฝั่งหากทางข้าม พิธี หรือกำลังของตนเองบอกให้พอ',
      mainFriction: 'ข้อมูลลิฟต์จบที่สถานี ส่วนทางเท้า ทางข้าม และทางเข้าเขตศาสนสถานต้องดูจากสภาพจริง จึงควรจำทางกลับและพร้อมตัดอีกฝั่ง',
      ...bindingMaps(its, {
        goodFor: { claimIds: ['its-claim-exits', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'editorial_synthesis_from_bound_claims' },
        lessIdealFor: { claimIds: ['its-claim-station-access'], status: 'editorial_synthesis_from_bound_claims' },
        recommendedDuration: { claimIds: ['its-claim-exits', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
        mainFriction: { claimIds: ['its-claim-station-access'], status: 'source_bound_with_live_check' },
      }),
    },
    story: {
      headline: 'ป้ายสถานีหนึ่งแผ่น วางหน้าที่ของเมืองไว้ข้างกัน',
      pullLine: 'เรื่องของอิสรภาพไม่ใช่การเก็บวัดกับมัสยิด แต่คือการรู้ว่าควรอ่านจากพื้นที่สาธารณะตรงไหน และหยุดก่อนทางเข้าใด',
      paragraphs: itsParagraphs.map((row) => row.text),
      paragraphEvidence: itsParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(its, 'its-scene-sign', 'ในสถานี', 'รายชื่อคือภาพตัดของถนน', 'อ่านชื่อสถาบันของทางออกทั้งสอง แล้วเลือกเพียงฝั่งเดียวจากทางจริง ไม่ใช้ป้ายเป็นคำสัญญาว่าจะเข้าถึงทุกชื่อ', ['its-claim-exits', 'its-claim-mrta', 'its-claim-station-access'], 'อย่าหยุดกลุ่มใหญ่หน้าป้ายหรือทางขึ้นลง'),
        chapter(its, 'its-scene-east', 'ฝั่งวัดหงส์', 'หยุดด้านนอกได้', 'ใช้วัดหงส์รัตนารามเป็นจุดอ่านสถาบันศาสนาจากภายนอก และให้ป้าย ผู้ดูแล หรือพิธีเป็นผู้บอกว่าควรก้าวต่อหรือไม่', ['its-claim-wathong'], 'ผู้สักการะและพิธีมาก่อนการถ่ายภาพ'),
        chapter(its, 'its-scene-west', 'อีกฝั่งเป็นทางเลือก', 'มัสยิดกับวัดไม่ใช่จุดสะสม', 'หากทางข้ามจริงเหมาะ จึงเลือกอ่านมัสยิดดินฟัลลาห์หรือวัดราชสิทธารามจากพื้นที่สาธารณะ ไม่จำเป็นต้องเข้าทั้งสองหรือข้ามเมื่อไม่มั่นใจ', ['its-claim-dilfallah', 'its-claim-watratch', 'its-claim-station-access'], 'ไม่เปลี่ยนการประกอบศาสนกิจเป็นฉากของทริป'),
      ],
      honestNote: 'ยังไม่มีข้อมูลทางเท้า ทางข้าม ทางไร้ขั้น และทางเข้าแบบต่อเนื่องตลอดช่วง จุดทั้งสี่ช่วยวางความสัมพันธ์ของสถานที่ แต่ไม่ได้บอกว่าสามารถเดินเชื่อมกันได้ทุกช่วง',
      aftertaste: 'สิ่งที่ควรติดกลับไปคือความเข้าใจว่าป้ายสถานีเผยให้เห็นสถาบันหลายหน้าที่ และการรู้จังหวะหยุดก็เป็นส่วนหนึ่งของการอ่านเมือง',
      ...bindingMaps(its, {
        headline: { claimIds: ['its-claim-exits', 'its-claim-dilfallah'], status: 'editorial_synthesis_from_bound_claims' },
        pullLine: { claimIds: ['its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'editorial_synthesis_from_bound_claims' },
        aftertaste: { claimIds: ['its-claim-exits', 'its-claim-station-access'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    routeDraft: {
      title: 'อ่านป้ายหนึ่งครั้ง แล้วเลือกฝั่งเดียวก่อน',
      mapNote: 'แผนนี้ใช้สถานีหนึ่งแห่งกับศาสนสถานสามแห่งเป็นสถานที่คนละแห่งกัน ส่วนทางเท้า ทางข้าม และทางเข้าระหว่างจุดต้องดูจากสภาพจริง',
      mapNoteCitationPlacement: 'route_option',
      arrival: 'เริ่มที่สถานี BL32 อ่านป้ายทั้งสองฝั่ง ตรวจลิฟต์และทางลาดที่ใช้งานจริง แล้วเลือกวัดหงส์หรือฝั่งวัดราชสิทธารามเพียงทางเดียวก่อน',
      timing: 'เผื่อ 2–3 ชั่วโมงสำหรับเลือกหนึ่งฝั่งและกลับสถานี ไม่ต้องเพิ่มอีกฝั่งหากทางข้าม พิธี หรือกำลังของตนเองบอกให้พอ',
      friction: 'สิ่งอำนวยความสะดวกในสถานีไม่ได้บอกสภาพทางต่อ ให้ย้อนกลับจุดเดิมแทนการฝืนทางข้ามหรือทางเข้าที่ไม่ชัด',
      ...bindingMaps(its, {
        title: { claimIds: ['its-claim-exits', 'its-claim-mrta', 'its-claim-station-access'], status: 'editorial_route_structure_from_bound_claims' },
        mapNote: { claimIds: ['its-claim-exits', 'its-claim-station-access', 'its-claim-mrta', 'its-claim-watratch', 'its-claim-wathong', 'its-claim-dilfallah'], status: 'editorial_route_structure_from_bound_claims' },
        arrival: { claimIds: ['its-claim-exits', 'its-claim-mrta', 'its-claim-station-access'], status: 'source_bound_with_live_check' },
        timing: { claimIds: ['its-claim-exits', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'editorial_allowance_from_supported_scope_not_field_timed' },
        friction: { claimIds: ['its-claim-station-access'], status: 'source_bound_with_live_check' },
      }),
      stops: [
        stop(its, 'its-cand-station', 'จุดอ่านความสัมพันธ์ก่อนเลือกทาง', 'สถานีอิสรภาพ BL32', 'อ่านรายชื่อทางออก ตรวจอุปกรณ์ที่ใช้งานจริง และเลือกหนึ่งฝั่งโดยไม่ถือว่าทางต่อพร้อม', ['its-claim-exits', 'its-claim-mrta', 'its-claim-station-access'], 'ยืนพ้นทางขึ้นลงและให้ผู้โดยสารผ่าน'),
        stop(its, 'its-cand-wathong', 'ศาสนสถานฝั่งแรกที่หยุดภายนอกได้', 'วัดหงส์รัตนาราม', 'หน้าของการท่องเที่ยวแห่งประเทศไทยบอกชื่อกับที่ตั้ง ส่วนเวลา พิธี และทางเข้าให้วัดเป็นผู้บอกในวันจริง', ['its-claim-wathong'], 'ผู้สักการะและพิธีมาก่อนกล้อง'),
        stop(its, 'its-cand-dilfallah', 'ศาสนสถานอีกชนิดบนป้ายสถานี', 'มัสยิดดินฟัลลาห์', 'ทำเนียบทางการระบุชื่อและที่ตั้งของมัสยิดดินฟัลลาห์ แต่ไม่ใช่คำเชิญเข้า ให้การอ่านจากภายนอกเป็นคำตอบที่สมบูรณ์ได้', ['its-claim-dilfallah', 'its-claim-exits'], 'หยุดภายนอกเมื่อไม่มีคำอนุญาตชัดเจนและไม่ถ่ายการประกอบศาสนกิจ'),
        stop(its, 'its-cand-watratch', 'ตัวเลือกอีกฝั่งเมื่อทางข้ามเหมาะ', 'วัดราชสิทธาราม', 'ใช้เป็นทางเลือก ไม่ใช่จุดที่ต้องเก็บเพิ่ม และทำตามป้ายกับผู้ดูแลเรื่องพิธีและภาพ', ['its-claim-watratch', 'its-claim-mrta'], 'ไม่เข้าแทรกพิธีและไม่ยืนรวมกลุ่มที่ทางเข้า'),
      ],
    },
    noticingDraft: [
      noticing(its, 'its-notice-two-exit-lists', 'สองทางออกเหมือนสารบัญสถาบัน', 'รายชื่อทางออกวางวัด มัสยิด ตำรวจ ซอย และท่าเรือไว้ข้างกันโดยไม่บอกว่าต้องไปครบ', ['its-claim-exits', 'its-claim-mrta']),
      noticing(its, 'its-notice-access-limit', 'ลิฟต์พาเราได้ถึงแค่ไหน', 'ผู้ให้บริการบอกสิ่งอำนวยความสะดวกในสถานี แต่ไม่ได้บอกสภาพทางเท้า ทางข้าม หรือทางเข้าเขตศาสนสถาน', ['its-claim-station-access']),
      noticing(its, 'its-notice-name-spelling', 'ชื่อมัสยิดสะกดต่างกันเล็กน้อย', 'ป้ายสถานีกับทำเนียบทางการใช้รูปสะกดต่างกัน จึงเก็บชื่อจากแต่ละแหล่งไว้และผูกกับจุดเดียวกันอย่างระมัดระวัง', ['its-claim-exits', 'its-claim-dilfallah'], 'editorial_synthesis_from_bound_claims'),
    ],
    comfortRespectDraft: {
      items: [
        respect(its, 'its-respect-threshold', 'ทางเข้าไม่ใช่สิทธิ์ผ่านอัตโนมัติ', 'วัดและมัสยิดยังทำหน้าที่ของตน การหยุดในพื้นที่สาธารณะเป็นคำตอบที่สมบูรณ์เมื่อไม่มีคำแนะนำให้เข้า', ['its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], 'editorial_guidance_from_bound_context'),
        respect(its, 'its-respect-station-flow', 'ให้ทางผู้โดยสารก่อนอ่านป้าย', 'ยืนพ้นบันได ลิฟต์ และทางลาดเมื่อเลือกทาง เพื่อไม่เปลี่ยนพื้นที่เดินทางเป็นจุดรวมกลุ่ม', ['its-claim-exits', 'its-claim-station-access'], 'editorial_guidance_from_bound_context'),
        respect(its, 'its-respect-live-crossing', 'ดูทางข้ามจริงก่อนตัดสินใจ', 'ลิฟต์และทางลาดที่สถานีไม่ได้บอกสภาพทางข้างนอก ให้ป้าย พื้นผิว และการจราจรวันนี้กำหนดว่าจะข้ามหรือกลับ', ['its-claim-station-access'], 'editorial_guidance_from_bound_context'),
      ],
    },
    faqDrafts: [
      faq(its, 'ทำไมไม่ใช้ทางออก 1 และ 2 เป็นสองจุดแวะ?', 'ทั้งสองรายการใช้ตำแหน่งสถานีเดียวกัน จึงเก็บเป็นการตัดสินใจในสถานี ไม่ใช้เพิ่มจำนวนจุดเชิงพื้นที่', ['its-claim-exits', 'its-claim-mrta']),
      faq(its, 'ลิฟต์สถานีทำให้เส้นนี้ไร้ขั้นหรือไม่?', 'ไม่ ข้อมูลของผู้ให้บริการครอบคลุมเฉพาะสถานี ทางเท้า ทางข้าม และทางเข้าของแต่ละสถาบันต้องดูแยก', ['its-claim-station-access']),
      faq(its, 'ต้องเข้าวัดหรือมัสยิดเพื่อให้เรื่องครบไหม?', 'ไม่ต้อง การอ่านจากพื้นที่สาธารณะและหยุดก่อนทางเข้าเมื่อไม่มีคำแนะนำชัดเป็นตอนจบที่สมบูรณ์', ['its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah']),
      faq(its, 'ควรใช้กรอบ 2–3 ชั่วโมงอย่างไร?', 'ใช้เป็นเวลาเผื่อสำหรับเลือกหนึ่งฝั่งและกลับสถานี ตัดช่วงได้เมื่อทางข้าม พิธี อากาศ หรือกำลังของตนเองบอกให้พอ', ['its-claim-exits', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah']),
    ],
  }
  its.public.limitationsTh = ['ทางเท้า ทางข้าม และทางไร้ขั้นอาจไม่ต่อเนื่องตลอดช่วง', 'เวลา พิธี และทางเข้าต้องดูจากป้ายหรือถามผู้ดูแล', 'ใช้ 2–3 ชั่วโมงเป็นเวลาเผื่อที่ตัดช่วงได้ตามสภาพจริง', 'การอ่านจากพื้นที่สาธารณะแล้วกลับสถานีเป็นแผนที่สมบูรณ์ได้ ไม่จำเป็นต้องเข้าทุกแห่ง']

  applyPrewriting(gp, {
    routeSpine: {
      thesis: 'เริ่มจากสถานะของสถานที่ เลือกคำถามทางสายตาหนึ่งแกน แล้วจบได้โดยไม่ฝืนพิธีหรือร่างกาย',
      selectedCandidateIds: ['gp-cand-complex', 'gp-cand-mani-decision', 'gp-cand-time-check', 'gp-cand-chakri'],
      arrivalLogic: 'official Mani Noppharat Gate information plus live signs and screening',
      returnLogic: 'follow official exit signs and allow an early ending at any point',
      mainFriction: 'time fields have different meanings and live ceremonial/security conditions can change movement',
    },
    smallTrueThings: [
      { text: 'เวลาเข้าชม เวลาขายบัตร และเวลาปิดต้องอ่านแยกกัน', claimId: 'gp-claim-time-conflict', class: 'time_field_distinction' },
      { text: 'ประตูมณีนพรัตน์เป็นข้อมูลทางเข้าที่ต้องยืนยันกับป้ายวันนี้', claimId: 'gp-claim-gate', class: 'arrival_decision' },
      { text: 'การชมทั่วไปกับเขตศาสนาไม่ได้ใช้กติกาชุดเดียวกัน', claimId: 'gp-claim-purposes', class: 'purpose_boundary' },
      { text: 'พระที่นั่งจักรีมหาปราสาทช่วยสร้างคำถามเดียวได้โดยไม่ต้องเก็บอาคารให้ครบ', claimId: 'gp-claim-one-question', class: 'visual_relationship' },
      { text: 'ภาพพระที่นั่งมีวันที่ 10 เมษายน 2556 และไม่รับรองวันนี้', claimId: 'gp-claim-media', class: 'dated_visual' },
      { text: 'คำบอกว่าปิดจากคนนอกประตูควรพากลับไปหาแหล่งทางการ', claimId: 'gp-claim-scam', class: 'decision_guardrail' },
    ],
    hooks: [
      { text: 'ก่อนดูยอดพระเจดีย์ ลองถามว่าสถานที่นี้ยังทำหน้าที่อะไรอยู่', class: 'identity_reversal', supportingClaimIds: ['gp-claim-identity'], status: 'selected_publishable', score: 94, decisionRationale: 'เปิดด้วยสถานะที่เปลี่ยนวิธีมองทุกฉาก และผูกกับคำอธิบายของผู้ดูแลโดยตรง' },
      { text: 'หนึ่งประตูทางการมีค่ากว่าคำชวนเปลี่ยนทางสิบประโยค', class: 'arrival_tension', supportingClaimIds: ['gp-claim-gate', 'gp-claim-scam'], status: 'publishable_alternate', score: 88, decisionRationale: 'ให้เครื่องมือรับมือการหลอกลวงโดยไม่ทำให้ความกลัวเป็นพระเอกของเรื่อง' },
      { text: 'เวลาเดียวบนหน้าจออาจกำลังตอบสามคำถามต่างกัน', class: 'time_paradox', supportingClaimIds: ['gp-claim-time-conflict'], status: 'publishable_alternate', score: 86, decisionRationale: 'เปลี่ยนความขัดกันของข้อมูลให้เป็นทักษะวางแผนที่ใช้ได้ทันที' },
      { text: 'คำถามเรื่องพระที่นั่งหนึ่งหลังไม่จำเป็นต้องกลายเป็นรายการอาคารที่ต้องดูครบ', class: 'anti_completion', supportingClaimIds: ['gp-claim-one-question', 'gp-claim-purposes'], status: 'publishable_alternate', score: 91, decisionRationale: 'รักษาความอยากรู้พร้อมตัดแรงกดดันให้สะสมอาคาร' },
      { text: 'ภาพปี 2556 ช่วยตั้งคำถามได้ แต่ตอบแทนป้ายวันนี้ไม่ได้', class: 'dated_image_turn', supportingClaimIds: ['gp-claim-media', 'gp-claim-gate'], status: 'publishable_alternate', score: 84, decisionRationale: 'ผูกภาพเข้ากับเรื่องโดยวางขอบเขตความจริงไว้ในประโยคเดียว' },
      { text: 'ประตูที่ถูกต้องยังไม่แปลว่าทุกพื้นที่ใช้กติกาเดียวกัน', class: 'threshold_distinction', supportingClaimIds: ['gp-claim-gate', 'gp-claim-purposes'], status: 'publishable_alternate', score: 89, decisionRationale: 'พาผู้อ่านจากการมาถึงสู่ความแตกต่างของวัตถุประสงค์อย่างเป็นธรรมชาติ' },
      { text: 'ความสง่างามของพระที่นั่งอ่านได้ชัดขึ้นเมื่อรู้ว่าพิธียังมีสิทธิ์เปลี่ยนแผน', class: 'function_before_form', supportingClaimIds: ['gp-claim-identity', 'gp-claim-2026-notice'], status: 'publishable_alternate', score: 87, decisionRationale: 'เชื่อมสถาปัตยกรรมกับหน้าที่โดยไม่ทำนายตารางพิธี' },
      { text: 'บางวัน การออกเร็วคือวิธีเคารพสถานที่ ไม่ใช่การพลาด', class: 'early_exit_permission', supportingClaimIds: ['gp-claim-purposes', 'gp-claim-2026-notice'], status: 'publishable_alternate', score: 82, decisionRationale: 'ให้สิทธิ์ผู้อ่านตัดแผนจากบริบททางการโดยไม่สร้างความรู้สึกล้มเหลว' },
      { text: 'พระบรมมหาราชวังคือสิ่งสวยที่สุดที่คุณจะเห็นในกรุงเทพฯ', class: 'superlative_trap', supportingClaimIds: ['gp-claim-identity'], status: 'rejected_promotional_overclaim', score: 23, decisionRationale: 'ปฏิเสธเพราะความเห็นสุดโต่งไม่ช่วยตัดสินใจและไม่ตามมาจากแหล่ง' },
      { text: 'มาเช้าแล้วจะไม่มีคิวแน่นอน', class: 'queue_promise_trap', supportingClaimIds: ['gp-claim-time-conflict'], status: 'rejected_unsourced_promise', score: 11, decisionRationale: 'ปฏิเสธเพราะเวลาเปิดไม่ใช่หลักฐานความหนาแน่นหรือคิว' },
      { text: 'ถ่ายทุกมุมให้ครบก่อนคนอื่นมา', class: 'dignity_trap', supportingClaimIds: ['gp-claim-purposes', 'gp-claim-media'], status: 'rejected_disrespectful', score: 8, decisionRationale: 'ปฏิเสธเพราะวางกล้องเหนือพิธี ผู้สักการะ และการสัญจร' },
      { text: 'แผนเดียวใช้ได้ทุกวันเพราะอาคารไม่เคลื่อนที่', class: 'currentness_trap', supportingClaimIds: ['gp-claim-gate', 'gp-claim-2026-notice', 'gp-claim-time-conflict'], status: 'rejected_volatile_assumption', score: 14, decisionRationale: 'ปฏิเสธเพราะสถานะทางกายภาพไม่ทำให้กติกาเวลาและความปลอดภัยคงที่' },
    ],
    spines: [
      { thesis: 'เริ่มจากหน้าที่ เลือกคำถามทางสายตาหนึ่งแกน และอนุญาตให้จบเร็ว', supportingClaimIds: ['gp-claim-identity', 'gp-claim-one-question', 'gp-claim-purposes'], status: 'selected', score: 93, decisionRationale: 'รวมความอยากรู้ การตัดสินใจ และความเคารพโดยไม่ทำให้สถานที่เป็นรายการ' },
      { thesis: 'ตามความขัดกันของเวลาเพื่อสอนการอ่านข้อมูลทางการ', supportingClaimIds: ['gp-claim-time-conflict', 'gp-claim-gate'], status: 'alternate', score: 77, decisionRationale: 'มีประโยชน์สูงแต่แคบเกินไปถ้าใช้เป็นเรื่องหลักทั้งหน้า' },
      { thesis: 'ใช้ภาพพระที่นั่งเป็นประตูสู่คำถามเรื่องสถาปัตยกรรมพิธี', supportingClaimIds: ['gp-claim-media', 'gp-claim-identity'], status: 'alternate', score: 81, decisionRationale: 'ภาพเข้ากับเรื่องแต่ต้องอยู่ใต้สถานะและกติกาของสถานที่' },
      { thesis: 'สร้างคู่มือหลบการหลอกลวงรอบทางเข้า', supportingClaimIds: ['gp-claim-scam', 'gp-claim-gate'], status: 'alternate_not_selected', score: 62, decisionRationale: 'เป็นเครื่องมือรองที่ดีแต่จะทำให้ความระแวงครองประสบการณ์หากเป็นแกนหลัก' },
      { thesis: 'พาชมอาคารสำคัญทุกหลังตามลำดับ', supportingClaimIds: ['gp-claim-one-question'], status: 'rejected_completionist', score: 29, decisionRationale: 'ขัดกับหลักฐานการเข้าถึงที่เปลี่ยนได้และเปลี่ยนหน้าที่เป็นรายการสะสม' },
    ],
  })

  applyPrewriting(ctk, {
    routeSpine: {
      thesis: 'เริ่มจากการใช้สวนซ้ำ อ่านพรรณไม้จากวรรณคดี แล้วจบด้วยพื้นที่พักที่เหมาะในวันนั้น',
      selectedCandidateIds: ['ctk-cand-park-point', 'ctk-cand-literary', 'ctk-cand-flower-clock', 'ctk-cand-asean', 'ctk-cand-pond'],
      arrivalLogic: 'choose one rail arrival after live exit and crossing check',
      returnLogic: 'return by the checked entrance rather than forcing a second station connection',
      mainFriction: 'feature pins are park-level; crossing, shade, wet surfaces and toilets vary',
    },
    smallTrueThings: [
      { text: 'ประดู่ในสวนถูกผูกกับขุนช้างขุนแผน', claimId: 'ctk-claim-literary', class: 'literary_tree' },
      { text: 'อัญชันถูกผูกกับกาพย์ห่อโคลงนิราศธารโศก', claimId: 'ctk-claim-literary', class: 'literary_flower' },
      { text: 'เล็บมือนางถูกผูกกับอิเหนา', claimId: 'ctk-claim-literary', class: 'literary_vine' },
      { text: 'ผู้ดูแลนับการเดิน วิ่ง พัก และถ่ายภาพธรรมชาติเป็นกิจกรรมของสวน', claimId: 'ctk-claim-ordinary-use', class: 'ordinary_use' },
      { text: 'จักรยานและโดรนอยู่ในรายการข้อห้ามที่ต้องตรวจล่าสุด', claimId: 'ctk-claim-rules', class: 'shared_space_rule' },
      { text: 'ภาพปี 2566 มีจุดกล้องในเส้นอ้างอิงแต่ไม่รับรองร่มเงาวันนี้', claimId: 'ctk-claim-image', class: 'dated_visual' },
    ],
    hooks: [
      { text: 'ในสวนนี้ ประดู่หนึ่งต้นพกขุนช้างขุนแผนมาด้วย', class: 'literary_object', supportingClaimIds: ['ctk-claim-literary'], status: 'selected_publishable', score: 95, decisionRationale: 'เฉพาะกับสวน เชื่อมวัตถุจริงกับข้อความผู้ดูแล และสร้างความอยากมองโดยไม่สัญญาฤดูกาล' },
      { text: 'เรื่องของสวนจตุจักรเริ่มจากคนที่กลับมาเดินซ้ำ ไม่ใช่จุดที่มาเก็บครั้งเดียว', class: 'ordinary_rhythm', supportingClaimIds: ['ctk-claim-ordinary-use'], status: 'publishable_alternate', score: 90, decisionRationale: 'ย้ายศูนย์กลางจากผู้มาเยือนสู่หน้าที่สาธารณะตามกิจกรรมที่ผู้ดูแลระบุ' },
      { text: 'อัญชันในกาพย์ห่อโคลงทำให้ป้ายต้นไม้กลายเป็นหน้าหนังสือ', class: 'text_to_place', supportingClaimIds: ['ctk-claim-literary'], status: 'publishable_alternate', score: 87, decisionRationale: 'เพิ่มเสน่ห์ผ่านความสัมพันธ์เฉพาะโดยไม่แต่งว่าสิ่งใดกำลังออกดอก' },
      { text: 'ข้อห้ามเรื่องโดรนกับจักรยานเผยว่าสวนกำลังแบ่งพื้นที่ให้ใครบ้าง', class: 'rule_as_story', supportingClaimIds: ['ctk-claim-rules', 'ctk-claim-ordinary-use'], status: 'publishable_alternate', score: 86, decisionRationale: 'เปลี่ยนกติกาให้เป็นคำถามเรื่องพื้นที่ร่วมกัน ไม่ใช่กองคำเตือน' },
      { text: 'นาฬิกาดอกไม้มีชื่อแน่ แต่ฤดูกาลวันนี้ยังต้องมองของจริง', class: 'seasonal_uncertainty', supportingClaimIds: ['ctk-claim-literary', 'ctk-claim-shade'], status: 'publishable_alternate', score: 83, decisionRationale: 'รักษาชื่อวัตถุพร้อมวางความแปรตามเวลาไว้ชิดกัน' },
      { text: 'ภาพปี 2566 บอกตำแหน่งได้มากกว่าบอกอากาศวันนี้', class: 'image_limit', supportingClaimIds: ['ctk-claim-image', 'ctk-claim-shade'], status: 'publishable_alternate', score: 81, decisionRationale: 'ทำให้ภาพมีบทบาทชัดโดยไม่ขยายไปสู่สภาพปัจจุบัน' },
      { text: 'สระน้ำเป็นจุดพักได้โดยไม่ต้องกลายเป็นจุดถ่ายภาพหลัก', class: 'rest_permission', supportingClaimIds: ['ctk-claim-literary', 'ctk-claim-practical'], status: 'publishable_alternate', score: 84, decisionRationale: 'ให้คุณค่ากับการพักซึ่งตรงกับหน้าที่สวนและลดแรงสะสมภาพ' },
      { text: 'การกลับประตูเดิมอาจเป็นแผนที่ดีกว่าการฝืนต่ออีกสถานี', class: 'return_choice', supportingClaimIds: ['ctk-claim-arrival', 'ctk-claim-shade'], status: 'publishable_alternate', score: 78, decisionRationale: 'ตอบความเสี่ยงทางข้ามและอากาศด้วยทางเลือกที่ไม่อวดความแน่นอน' },
      { text: 'ที่นี่ร่มเย็นตลอดวันทุกฤดู', class: 'climate_promise_trap', supportingClaimIds: ['ctk-claim-shade'], status: 'rejected_unsourced_promise', score: 9, decisionRationale: 'ปฏิเสธเพราะหลักฐานรีวิวสะท้อนความต่างตามจุดและเวลาเท่านั้น' },
      { text: 'ดอกไม้ทุกชนิดจากวรรณคดีกำลังบานรอคุณ', class: 'seasonal_promise_trap', supportingClaimIds: ['ctk-claim-literary'], status: 'rejected_false_currentness', score: 6, decisionRationale: 'ปฏิเสธเพราะหน้าผู้ดูแลระบุรายชื่อ ไม่ได้ยืนยันการบานวันนี้' },
      { text: 'เดินตัดสนามไปถ่ายนาฬิกาดอกไม้ให้ใกล้ที่สุด', class: 'care_violation_trap', supportingClaimIds: ['ctk-claim-rules', 'ctk-claim-literary'], status: 'rejected_disrespectful', score: 12, decisionRationale: 'ปฏิเสธเพราะให้ภาพอยู่เหนือการดูแลพืชและพื้นที่ร่วมกัน' },
      { text: 'ห้องน้ำมีในรายการจึงเปิดพร้อมทุกจุดแน่นอน', class: 'facility_promise_trap', supportingClaimIds: ['ctk-claim-toilet', 'ctk-claim-practical'], status: 'rejected_operational_overclaim', score: 15, decisionRationale: 'ปฏิเสธเพราะรายการบริการไม่ยืนยันสถานะแต่ละจุดในวันเดินทาง' },
    ],
    spines: [
      { thesis: 'อ่านสวนผ่านพรรณไม้จากวรรณคดีและจังหวะใช้ซ้ำ', supportingClaimIds: ['ctk-claim-literary', 'ctk-claim-ordinary-use', 'ctk-claim-rules'], status: 'selected', score: 94, decisionRationale: 'มีทั้งเสน่ห์เฉพาะสถานที่ หน้าที่สาธารณะ และวิธีเข้าไปอย่างดูแลกัน' },
      { thesis: 'ติดตามข้อห้ามเพื่ออ่านการแบ่งพื้นที่ของสวน', supportingClaimIds: ['ctk-claim-rules', 'ctk-claim-ordinary-use'], status: 'alternate', score: 76, decisionRationale: 'ให้มุมเมืองที่ดีแต่ต้องมีพรรณไม้ช่วยไม่ให้เรื่องกลายเป็นระเบียบล้วน' },
      { thesis: 'ใช้ภาพปี 2566 เปรียบกับสิ่งที่พบวันนี้', supportingClaimIds: ['ctk-claim-image', 'ctk-claim-shade'], status: 'alternate', score: 72, decisionRationale: 'เหมาะเป็นฉากรองเมื่อผู้อ่านเข้าใจว่าภาพไม่รับรองสภาพปัจจุบัน' },
      { thesis: 'วางแผนสวนจากสองสถานีและสิ่งอำนวยความสะดวก', supportingClaimIds: ['ctk-claim-arrival', 'ctk-claim-practical', 'ctk-claim-toilet'], status: 'alternate_not_selected', score: 67, decisionRationale: 'มีประโยชน์เชิงตัดสินใจแต่ยังขาดการตรวจทางเชื่อมและจะกลบเสน่ห์ของสวน' },
      { thesis: 'ตามหาน้ำพุในภาพปี 2549 เป็นเป้าหมายหลัก', supportingClaimIds: ['ctk-claim-image'], status: 'rejected_stale_object_chase', score: 24, decisionRationale: 'ภาพเดิมเก่าเกินไปและไม่สอดคล้องกับแกนพรรณไม้กับการใช้ซ้ำที่แข็งแรงกว่า' },
    ],
  })

  applyPrewriting(bkp, {
    routeSpine: {
      routeWithheld: true,
      thesis: 'เล่าโรงพิมพ์ธนบัตรเดิมผ่านการย้ายพิพิธภัณฑ์และ Knowledge Vault โดยไม่สร้างเส้นทาง',
      selectedCandidateIds: [],
      arrivalLogic: 'withheld_no_verified_in_area_public_arrival',
      returnLogic: 'withheld_no_route',
      mainFriction: 'all formerly selected points are outside the supplied reference boundary',
    },
    smallTrueThings: [
      { text: 'ตึกโรงพิมพ์ธนบัตรเดิมถูกรวมเข้ากับพื้นที่เรียนรู้', claimId: 'bkp-claim-reuse', class: 'adaptive_reuse' },
      { text: 'พิพิธภัณฑ์ย้ายเข้าสู่อาคารปรับใช้ใหม่ใน พ.ศ. 2561', claimId: 'bkp-claim-2018', class: 'dated_transition' },
      { text: 'คำบรรยายภาพปี 2567 ระบุว่าห้องนิรภัยเดิมใช้เก็บวารสาร', claimId: 'bkp-claim-vault', class: 'object_story' },
      { text: 'ศูนย์การเรียนรู้กับวังใช้เงื่อนไขการเข้าคนละชุด', claimId: 'bkp-claim-separate', class: 'threshold_distinction' },
      { text: 'สิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ไม่โอนไปเป็นคุณสมบัติของวัง', claimId: 'bkp-claim-accessibility', class: 'facility_specific_access' },
      { text: 'จุดศูนย์การเรียนรู้กับวังอยู่เลยขอบด้านเหนือของพื้นที่ที่แสดง', claimId: 'bkp-claim-edge', class: 'containment_result' },
    ],
    hooks: [
      { text: 'ห้องนิรภัยที่เคยปกป้องของมีค่า กลายเป็นที่เก็บวารสาร', class: 'object_role_reversal', supportingClaimIds: ['bkp-claim-vault'], status: 'selected_publishable', score: 97, decisionRationale: 'เป็นวัตถุจำเพาะที่บีบอัดการเปลี่ยนหน้าที่ของอาคารโดยไม่แต่งบรรยากาศหรือสิทธิ์เข้า' },
      { text: 'โรงพิมพ์ธนบัตรเดิมไม่ได้หายไปเมื่อกลายเป็นพิพิธภัณฑ์—ตัวอาคารยังเล่างานเดิมอยู่', class: 'adaptive_reuse', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-2018'], status: 'publishable_alternate', score: 94, decisionRationale: 'เชื่อมประวัติการเงินกับภาชนะจริงของนิทรรศการ' },
      { text: 'พ.ศ. 2561 คือปีที่นิทรรศการย้ายเข้าอาคารทำงานเดิม', class: 'dated_transition', supportingClaimIds: ['bkp-claim-2018'], status: 'publishable_alternate', score: 88, decisionRationale: 'ให้หมุดเวลาที่แหล่งผู้ดูแลระบุโดยไม่สร้างลำดับประวัติเกินหลักฐาน' },
      { text: 'ประตูสองแห่งอยู่ใกล้กัน แต่สิทธิ์ผ่านไม่ไหลหากัน', class: 'threshold_paradox', supportingClaimIds: ['bkp-claim-separate'], status: 'publishable_alternate', score: 91, decisionRationale: 'ทำให้ความต่างของเงื่อนไขเข้าใจง่ายโดยไม่สร้างทางลัด' },
      { text: 'ลิฟต์ของพิพิธภัณฑ์ไม่ใช่ลิฟต์ของวัง', class: 'access_grain', supportingClaimIds: ['bkp-claim-accessibility'], status: 'publishable_alternate', score: 90, decisionRationale: 'ทำให้การแยกสิ่งช่วยการเข้าถึงรายอาคารจำง่ายและตรงแหล่งผู้ดูแล' },
      { text: 'พิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ และพื้นที่เรียนรู้มาอยู่ในเรื่องอาคารเดียวกัน', class: 'institutional_functions', supportingClaimIds: ['bkp-claim-reuse'], status: 'publishable_alternate', score: 87, decisionRationale: 'ให้รายชื่อหน้าที่จริงแทนคำชมกว้างและแสดงว่าการปรับใช้อาคารมีหลายชั้น' },
      { text: 'ประวัติการเงินไม่ได้อยู่แค่ในตู้จัดแสดง แต่อยู่ในอดีตของตึกที่ห่อนิทรรศการไว้', class: 'building_as_evidence', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-2018'], status: 'publishable_alternate', score: 92, decisionRationale: 'อธิบายความสัมพันธ์ระหว่างเนื้อหากับอาคารโดยไม่เติมประวัติที่แหล่งไม่ได้ให้' },
      { text: 'การแยกศูนย์การเรียนรู้กับวังช่วยปกป้องทั้งผู้อ่านและพื้นที่ทำงาน', class: 'institutional_respect', supportingClaimIds: ['bkp-claim-separate', 'bkp-claim-reuse'], status: 'publishable_alternate', score: 89, decisionRationale: 'ผูกความถูกต้องของข้อมูลเข้ากับความเคารพสถาบันอย่างเป็นรูปธรรม' },
      { text: 'เดินจากศูนย์การเรียนรู้เข้าวังได้เลยเพราะอยู่ติดกัน', class: 'access_inference_trap', supportingClaimIds: ['bkp-claim-separate'], status: 'rejected_false_access', score: 5, decisionRationale: 'ปฏิเสธเพราะหลักฐานระบุเงื่อนไขแยกกันและไม่ให้สิทธิ์ทางผ่าน' },
      { text: 'จุดที่อยู่นอกขอบนิดเดียวถือว่าอยู่ในได้', class: 'geometry_relaxation_trap', supportingClaimIds: ['bkp-claim-edge'], status: 'rejected_boundary_fiction', score: 2, decisionRationale: 'ปฏิเสธเพราะเปลี่ยนผลตรวจที่ชัดให้เป็นข้อยกเว้นตามความสะดวก' },
      { text: 'เผื่อสองชั่วโมงแล้วทำทุกจุดให้ครบ', class: 'invented_itinerary_trap', supportingClaimIds: ['bkp-claim-edge', 'bkp-claim-separate'], status: 'rejected_invented_route', score: 3, decisionRationale: 'ปฏิเสธเพราะไม่มีจุดภายใน ลำดับเดิน หรือเวลาอ้างอิง' },
      { text: 'ใช้ภาพวังเป็นภาพนำเพื่อให้หน้าดูน่าไป', class: 'media_recenter_trap', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-edge'], status: 'rejected_story_fit', score: 7, decisionRationale: 'ปฏิเสธเพราะภาพอยู่นอกขอบและดึงเรื่องกลับสู่ปลายทางที่ฉบับนี้พักไว้' },
    ],
    spines: [
      { thesis: 'เล่าการเปลี่ยนหน้าที่ของโรงพิมพ์ธนบัตรผ่านการย้ายพิพิธภัณฑ์และห้องนิรภัยที่เก็บวารสาร', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-2018', 'bkp-claim-vault'], status: 'selected', score: 98, decisionRationale: 'วางอาคารและวัตถุเฉพาะเป็นแกน ทำให้หน้าเป็นความรู้เรื่องสถานที่แทนบันทึกสิ่งที่ขาด' },
      { thesis: 'อธิบายความต่างของธรณีศูนย์การเรียนรู้กับวัง', supportingClaimIds: ['bkp-claim-separate', 'bkp-claim-reuse'], status: 'alternate', score: 78, decisionRationale: 'ให้หลักตัดสินใจที่ชัดแต่ยังไม่อธิบายผลตรวจทุกจุดได้ครบ' },
      { thesis: 'ใช้ความต่างของสิ่งช่วยการเข้าถึงระหว่างพิพิธภัณฑ์กับวังเป็นบทเรียนเรื่องข้อมูลรายอาคาร', supportingClaimIds: ['bkp-claim-accessibility', 'bkp-claim-separate'], status: 'alternate', score: 84, decisionRationale: 'มีประโยชน์ต่อการตัดสินใจและไม่เหมารวมทั้งสถาบัน' },
      { thesis: 'ทำรายงานผลตรวจจุดทั้งห้าโดยไม่มีเรื่อง', supportingClaimIds: ['bkp-claim-edge'], status: 'alternate_not_selected', score: 61, decisionRationale: 'ถูกต้องแต่ให้คุณค่าต่อผู้อ่านน้อยเกินไปเมื่อยังมีเรื่องสถาบันที่ผูกหลักฐานได้' },
      { thesis: 'คงเส้นทางเดิมและเรียกทุกจุดว่าชิดขอบ', supportingClaimIds: ['bkp-claim-edge'], status: 'rejected_false_route', score: 1, decisionRationale: 'ขัดกับผลตรวจตำแหน่งตรง ๆ และจะทำให้สถานที่นอกช่วงกลายเป็นแกนภายในโดยเท็จ' },
    ],
  })

  applyPrewriting(its, {
    routeSpine: {
      thesis: 'อ่านป้ายสถานี เลือกหนึ่งฝั่ง และใช้อีกฝั่งเป็นทางเลือกเมื่อทางข้ามจริงเหมาะ',
      selectedCandidateIds: ['its-cand-station', 'its-cand-wathong', 'its-cand-dilfallah', 'its-cand-watratch'],
      arrivalLogic: 'start at BL32, inspect live lift/ramp and choose one side',
      returnLogic: 'return to BL32 rather than force a crossing or worship threshold',
      mainFriction: 'station facilities do not prove the pavement, crossing or worship thresholds',
    },
    smallTrueThings: [
      { text: 'ทางออก 1 และ 2 เป็นรายชื่อการตัดสินใจ ไม่ใช่สองพิกัดแยก', claimId: 'its-claim-exits', class: 'station_decision' },
      { text: 'ลิฟต์กับทางลาดที่ยืนยันได้จบขอบเขตหลักฐานที่สถานี', claimId: 'its-claim-station-access', class: 'access_cap' },
      { text: 'วัดหงส์รัตนารามมีแหล่งยืนยันตัวตนแต่เวลาเปลี่ยนได้', claimId: 'its-claim-wathong', class: 'worship_identity' },
      { text: 'วัดราชสิทธารามเป็นอีกฝั่งที่ต้องให้ทางข้ามจริงตัดสิน', claimId: 'its-claim-watratch', class: 'crossing_choice' },
      { text: 'ทำเนียบมัสยิดให้จุดมัสยิดดินฟัลลาห์ที่แยกจากสถานี', claimId: 'its-claim-dilfallah', class: 'distinct_anchor' },
      { text: 'รหัส BL32 ช่วยแยกสถานีออกจากชื่อถนนและพื้นที่ที่กว้างกว่า', claimId: 'its-claim-mrta', class: 'station_identity' },
    ],
    hooks: [
      { text: 'ป้ายสถานีหนึ่งแผ่นวางวัด มัสยิด ตำรวจ และทางน้ำไว้ในประโยคเดียว', class: 'institutional_collage', supportingClaimIds: ['its-claim-exits'], status: 'selected_publishable', score: 95, decisionRationale: 'เฉพาะกับสถานีนี้และเปิดคำถามเรื่องหน้าที่โดยไม่ทำให้สถาบันเป็นจุดสะสม' },
      { text: 'ทางออกสองฝั่งไม่ได้แปลว่าต้องเดินให้ครบสองฝั่ง', class: 'choice_release', supportingClaimIds: ['its-claim-exits', 'its-claim-station-access'], status: 'publishable_alternate', score: 90, decisionRationale: 'เปลี่ยนข้อมูลป้ายเป็นสิทธิ์เลือกและตัดความกดดันจากเส้นทางเดิม' },
      { text: 'ลิฟต์พาออกจากสถานี แต่หลักฐานไม่ได้เดินต่อแทนเรา', class: 'access_boundary', supportingClaimIds: ['its-claim-station-access', 'its-claim-study'], status: 'publishable_alternate', score: 92, decisionRationale: 'สรุปขอบเขตความจริงของสิ่งอำนวยความสะดวกอย่างจำง่าย' },
      { text: 'ชื่อมัสยิดที่สะกดต่างกันนิดเดียวทำให้ต้องกลับไปดูแหล่งทั้งสอง', class: 'name_resolution', supportingClaimIds: ['its-claim-exits', 'its-claim-dilfallah'], status: 'publishable_alternate', score: 85, decisionRationale: 'แสดงงานตรวจตัวตนที่ผู้อ่านเห็นประโยชน์ได้โดยไม่ทำให้ศัพท์วิจัยหลุดออกมา' },
      { text: 'วัดหงส์เป็นจุดอ่านได้ แม้คำตอบวันนี้จะอยู่ที่ธรณีภายนอก', class: 'threshold_permission', supportingClaimIds: ['its-claim-wathong'], status: 'publishable_alternate', score: 87, decisionRationale: 'รักษาความอยากรู้และวางการหยุดภายนอกเป็นตอนจบที่มีศักดิ์ศรี' },
      { text: 'อีกฝั่งของถนนเป็นทางเลือก ไม่ใช่ภารกิจต่อเนื่อง', class: 'crossing_optional', supportingClaimIds: ['its-claim-watratch', 'its-claim-study'], status: 'publishable_alternate', score: 84, decisionRationale: 'ตอบความเสี่ยงทางข้ามโดยไม่ตัดความสัมพันธ์ของสถาบันอีกฝั่งออกจากเรื่อง' },
      { text: 'จุดมัสยิดที่แยกจากสถานีช่วยให้ป้ายกลายเป็นแผนที่ที่ตรวจได้จริง', class: 'point_correction', supportingClaimIds: ['its-claim-dilfallah', 'its-claim-mrta'], status: 'publishable_alternate', score: 89, decisionRationale: 'แก้การนับพิกัดซ้ำและเพิ่มชนิดสถาบันด้วยแหล่งทางการ' },
      { text: 'การกลับสถานีเดิมอาจอ่านเมืองได้ดีกว่าการฝืนข้าม', class: 'return_wisdom', supportingClaimIds: ['its-claim-station-access', 'its-claim-exits', 'its-claim-study'], status: 'publishable_alternate', score: 81, decisionRationale: 'ให้ทางกลับเป็นส่วนของเรื่องแทนการยกย่องความอึดของผู้มาเยือน' },
      { text: 'ลิฟต์สถานียืนยันว่าเส้นทั้งหมดใช้รถเข็นได้', class: 'access_promise_trap', supportingClaimIds: ['its-claim-station-access'], status: 'rejected_false_continuity', score: 4, decisionRationale: 'ปฏิเสธเพราะขยายหลักฐานในสถานีเกินทางเท้า ทางข้าม และธรณี' },
      { text: 'เข้าไปดูทุกศาสนสถานเพื่อเข้าใจชุมชนให้ครบ', class: 'visitor_centrism_trap', supportingClaimIds: ['its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'rejected_disrespectful', score: 7, decisionRationale: 'ปฏิเสธเพราะให้ความต้องการของผู้มาเยือนอยู่เหนือพิธีและคำอนุญาต' },
      { text: 'ข้อเสนอทางจักรยานในรายงานสร้างเสร็จแล้วแน่นอน', class: 'implementation_trap', supportingClaimIds: ['its-claim-study'], status: 'rejected_implementation_fiction', score: 10, decisionRationale: 'ปฏิเสธเพราะรายงานข้อเสนอไม่ใช่หลักฐานงานก่อสร้างที่แล้วเสร็จ' },
      { text: 'สองทางออกกับสองวัดรวมเป็นห้าจุดแยกโดยอัตโนมัติ', class: 'duplicate_coordinate_trap', supportingClaimIds: ['its-claim-exits', 'its-claim-mrta'], status: 'rejected_spatial_double_count', score: 2, decisionRationale: 'ปฏิเสธเพราะการตัดสินใจในสถานีที่ใช้จุดเดียวกันไม่ใช่หลายสมอเชิงพื้นที่' },
    ],
    spines: [
      { thesis: 'อ่านป้ายเป็นภาพตัดของสถาบัน แล้วเลือกฝั่งเดียวก่อน', supportingClaimIds: ['its-claim-exits', 'its-claim-station-access', 'its-claim-dilfallah'], status: 'selected', score: 95, decisionRationale: 'รวมเสน่ห์เฉพาะสถานี ทางเลือกที่ใช้ได้ และความเคารพต่อธรณี' },
      { thesis: 'เล่าเรื่องขอบเขตของลิฟต์และหลักฐานการเข้าถึง', supportingClaimIds: ['its-claim-station-access', 'its-claim-study'], status: 'alternate', score: 79, decisionRationale: 'ให้บทเรียนสำคัญแต่แคบเกินไปหากไม่มีสถาบันรอบสถานีเป็นหัวใจ' },
      { thesis: 'ตามรูปสะกดและจุดของมัสยิดดินฟัลลาห์', supportingClaimIds: ['its-claim-exits', 'its-claim-dilfallah'], status: 'alternate', score: 76, decisionRationale: 'แสดงความละเอียดของการตรวจชื่อแต่ไม่ควรทำให้ศาสนสถานหนึ่งแห่งกลบความสัมพันธ์ทั้งหมด' },
      { thesis: 'เปรียบสองวัดคนละฝั่งผ่านทางเลือกการข้าม', supportingClaimIds: ['its-claim-wathong', 'its-claim-watratch', 'its-claim-study'], status: 'alternate_not_selected', score: 68, decisionRationale: 'มีโครงเปรียบเทียบแต่เสี่ยงผลักให้ผู้อ่านข้ามถนนและเข้าธรณีเกินหลักฐาน' },
      { thesis: 'ทำเส้นทางเก็บทางออกสองจุด วัดสองแห่ง และมัสยิดหนึ่งแห่ง', supportingClaimIds: ['its-claim-exits', 'its-claim-wathong', 'its-claim-watratch', 'its-claim-dilfallah'], status: 'rejected_completionist', score: 21, decisionRationale: 'นับการตัดสินใจในสถานีซ้ำและวางการเก็บจุดเหนือทางข้ามกับการประกอบศาสนกิจ' },
    ],
  })

  // Align receipt result links with the final claim/candidate ledgers after all
  // source, claim and selection changes. This is exact relational provenance,
  // not reconstructed search volume.
  for (const spec of specs) refreshReceiptLinks(spec)
}
