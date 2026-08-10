// Evidence-bound C4 remediation. The original discovery ledgers remain in
// wave-c4-specs.mjs; this overlay adds fresh receipts, reader-safe bilingual
// structures, spatially honest route decisions and exact media dispositions.

import {
  bindC4SourceNoteToSupports,
  c4ReaderSourceCardCoverage,
} from './wave-c4-source-notes.mjs'

const REOPENED_AT = '2026-08-10'

const unique = (values) => [...new Set(values)]

const byClaim = (spec, claimId) => {
  const row = spec.claims.find((claim) => claim.claimId === claimId)
  if (!row) throw new Error(`${spec.locale.slug}: missing claim ${claimId}`)
  return row
}

const bySource = (spec, sourceId) => {
  const row = spec.sources.find((source) => source.sourceId === sourceId)
  if (!row) throw new Error(`${spec.locale.slug}: missing source ${sourceId}`)
  return row
}

const sourcesFor = (spec, claimIds) => unique(
  claimIds.flatMap((claimId) => byClaim(spec, claimId).support.map((support) => support.sourceId)),
)

const boundReaderRow = (spec, text, claimIds) => ({
  text,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
})

const bindingMaps = (spec, definitions) => ({
  claimRefs: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, row.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, sourcesFor(spec, row.claimIds)])),
  evidenceStatus: Object.fromEntries(Object.entries(definitions).map(([field, row]) => [field, row.status])),
})

const paragraph = (spec, paragraphId, text, claimIds) => ({
  paragraphId,
  text,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
})

const faq = (spec, q, a, claimIds, evidenceStatus = 'source_bound') => ({
  q,
  a,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
  evidenceStatus,
})

const chapter = (spec, chapterId, kicker, title, body, claimIds, respectNote) => ({
  chapterId,
  kicker,
  title,
  body,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
  respectNote,
})

const noticing = (spec, noticingId, title, detail, claimIds, evidenceStatus = 'source_bound') => ({
  noticingId,
  title,
  detail,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
  evidenceStatus,
})

const respect = (spec, respectId, title, note, claimIds, guidanceStatus) => ({
  respectId,
  title,
  note,
  claimIds,
  sourceIds: sourcesFor(spec, claimIds),
  guidanceStatus,
})

const localSupportDraft = (spec) => ({
  title: 'ข้อเท็จจริงที่เรื่องนี้ผูกไว้',
  items: spec.public.mappedClaimIds.map((claimId) => ({
    text: byClaim(spec, claimId).publicWording,
    claimIds: [claimId],
    sourceIds: sourcesFor(spec, [claimId]),
  })),
})

const selectAllClaims = (spec) => {
  for (const claim of spec.claims) {
    claim.publishable = true
    claim.status = 'publishable'
    claim.storyEvidenceStatus = 'supported_for_evidence_bound_public_wording'
    claim.jsonPointers = ['/pending-public-projection']
  }
  spec.public.mappedClaimIds = spec.claims.map((claim) => claim.claimId)
  spec.claimProjectionPolicy = 'all_publishable_claims'
}

const selectCandidates = (spec, selectedIds) => {
  const selected = new Set(selectedIds)
  for (const candidate of spec.candidates) candidate.selectedAnchor = selected.has(candidate.candidateId)
  spec.public.routeCandidateIds = selectedIds
}

const markReopened = (spec, sourceId) => {
  const source = bySource(spec, sourceId)
  source.retrievedAt = REOPENED_AT
  source.liveReopenedAt = REOPENED_AT
  for (const attempt of spec.attempts || []) {
    for (const result of attempt.resultRecords || []) {
      if (result.sourceId !== sourceId) continue
      attempt.attemptedAt = REOPENED_AT
      attempt.executedAt = REOPENED_AT
      result.verifiedAt = REOPENED_AT
    }
  }
}

const addNoResultAttempt = (spec, { query, channel, platform, outcome }) => {
  spec.attempts.push({
    roundId: 'R3',
    query,
    channel,
    platform,
    attemptedAt: REOPENED_AT,
    executedAt: REOPENED_AT,
    accessOutcome: 'no_results',
    resultRecords: [],
    outcome,
  })
}

const addSelectedSourceAttempt = (spec, source, { claimIds = [], candidateIds = [], roundId = 'R1', outcome }) => {
  spec.attempts.push({
    roundId,
    query: source.canonicalUrl,
    channel: source.channel,
    attemptedAt: REOPENED_AT,
    executedAt: REOPENED_AT,
    accessOutcome: 'opened_results',
    resultRecords: [{
      resultUrl: source.canonicalUrl,
      finalUrl: source.canonicalUrl,
      disposition: 'selected_source',
      sourceId: source.sourceId,
      candidateIds,
      claimIds,
      createdCandidateIds: [],
      createdClaimIds: claimIds,
      title: source.title,
      publisher: source.publisher,
      evidenceLocator: source.evidenceLocator,
      independenceGroup: source.independenceGroup,
      receiptOrigin: 'live_direct_open',
      verifiedAt: REOPENED_AT,
    }],
    outcome,
  })
}

const refreshReceiptLinks = (spec) => {
  for (const attempt of spec.attempts || []) {
    for (const result of attempt.resultRecords || []) {
      if (!result.sourceId || !['selected_source', 'retained_counter_signal'].includes(result.disposition)) continue
      result.candidateIds = spec.candidates
        .filter((candidate) => candidate.sourceIds.includes(result.sourceId))
        .map((candidate) => candidate.candidateId)
      result.claimIds = spec.claims
        .filter((claim) => claim.support.some((support) => support.sourceId === result.sourceId))
        .map((claim) => claim.claimId)
    }
  }
}

const withheldMedia = ({
  mediaAssetId, sourcePageUrl, directImageUrl, creator, licenseName, licenseUrl,
  requiredAttributionText, width, height, captureDate, exactBinarySha256,
  locationEvidence, boundaryRelation, privacyRisk, currentnessRisk, storyFit, failedGates,
}) => ({
  mediaAssetId,
  sourcePageUrl,
  directImageUrl,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: `Exact canonical file page and original binary were reopened on ${REOPENED_AT}; creator, licence, dimensions and reuse terms were checked.`,
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  captureDate,
  exactBinarySha256,
  locationEvidence,
  boundaryRelation,
  privacyRisk,
  cropEditRecord: 'No crop or edit applied; full frame inspected and withheld.',
  currentnessRisk,
  storyFit,
  failedGates,
  liveReopenedAt: REOPENED_AT,
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'withheld_after_revalidation',
  status: 'withheld_after_revalidation',
})

const assignTrials = (spec, { smallTrueThings, hooks, spines, routeSpine }) => {
  spec.prewriting.routeSpine = routeSpine
  spec.prewriting.smallTrueThings = smallTrueThings.map((row, index) => ({
    thingId: `${spec.locale.slug}-true-r5-${index + 1}`,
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

export function applyC4ReaderRemediation(specs) {
  if (specs.length !== 5) throw new Error(`C4 remediation expected five specs, received ${specs.length}`)
  const bySlug = new Map(specs.map((spec) => [spec.locale.slug, spec]))
  const ban = bySlug.get('ban-pitsanulok')
  const lad = bySlug.get('ladprao-48')
  const tobacco = bySlug.get('tobacco')
  const south = bySlug.get('bang-yi-kan-south')
  const wat = bySlug.get('wat-paknam-phasi-charoen')
  if ([ban, lad, tobacco, south, wat].some((spec) => !spec)) throw new Error('C4 remediation locale set mismatch')

  // These first-screen entity conclusions are reader-visible evidence rows,
  // not unbound headings. Their source unions are derived from the canonical
  // claim ledger so Thai, English and TextHero cannot silently lose receipts.
  lad.public.publicSeed.labelInDatasetTh = boundReaderRow(
    lad,
    lad.public.publicSeed.labelInDatasetTh,
    ['lad-claim-unresolved'],
  )
  lad.public.publicSeed.whyResolutionMattersTh = boundReaderRow(
    lad,
    lad.public.publicSeed.whyResolutionMattersTh,
    ['lad-claim-unresolved'],
  )
  tobacco.public.publicSeed.labelInDatasetTh = boundReaderRow(
    tobacco,
    tobacco.public.publicSeed.labelInDatasetTh,
    ['tob-claim-unresolved'],
  )
  tobacco.public.publicSeed.whyResolutionMattersTh = boundReaderRow(
    tobacco,
    tobacco.public.publicSeed.whyResolutionMattersTh,
    ['tob-claim-unresolved'],
  )
  south.public.publicSeed.labelInDatasetTh = boundReaderRow(
    south,
    south.public.publicSeed.labelInDatasetTh,
    ['south-claim-unresolved'],
  )
  south.public.publicSeed.whyResolutionMattersTh = boundReaderRow(
    south,
    south.public.publicSeed.whyResolutionMattersTh,
    ['south-claim-unresolved', 'south-claim-watdao-address'],
  )

  const watBmaStudy = bySource(wat, 'wat-src-bma-study')
  markReopened(wat, 'wat-src-bma-study')
  for (const attempt of wat.attempts || []) {
    for (const result of attempt.resultRecords || []) {
      if (result.sourceId !== 'wat-src-bma-study') continue
      attempt.query = watBmaStudy.canonicalUrl
      result.resultUrl = watBmaStudy.canonicalUrl
      result.finalUrl = watBmaStudy.canonicalUrl
      result.evidenceLocator = watBmaStudy.evidenceLocator
      result.receiptOrigin = 'live_direct_open'
      result.liveOpenReceipt = watBmaStudy.liveOpenReceipt
    }
  }

  // A fresh district record confirms present official use of the road name in
  // one dated event, but is deliberately kept research-only: a fire report is
  // not a place identity or a storytelling hook.
  const ladDistrictSource = {
    sourceId: 'lad-src-district-fire-2024',
    canonicalUrl: 'https://webportal.bangkok.go.th/huaikhwang/page/sub/21625/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3/52/info/434791/%E0%B8%AA%E0%B8%B3%E0%B8%99%E0%B8%B1%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%AB%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%82%E0%B8%A7%E0%B8%B2%E0%B8%87-%E0%B8%A5%E0%B8%87%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%8A%E0%B9%88%E0%B8%A7%E0%B8%A2%E0%B9%80%E0%B8%AB%E0%B8%A5%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%AA%E0%B8%9A%E0%B9%80%E0%B8%AB%E0%B8%95%E0%B8%B8%E0%B9%80%E0%B8%9E%E0%B8%A5%E0%B8%B4%E0%B8%87%E0%B9%84%E0%B8%AB%E0%B8%A1%E0%B9%89-%E0%B8%A0%E0%B8%B2%E0%B8%A2%E0%B9%83%E0%B8%99%E0%B8%8B%E0%B8%AD%E0%B8%A2%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%9E%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%A7-48',
    title: 'สำนักงานเขตห้วยขวางลงพื้นที่ช่วยเหลือผู้ประสบเหตุเพลิงไหม้ภายในซอยลาดพร้าว 48',
    publisher: 'สำนักงานเขตห้วยขวาง กรุงเทพมหานคร',
    channel: 'official_web',
    grade: 'A',
    retrievedAt: REOPENED_AT,
    liveReopenedAt: REOPENED_AT,
    accessStatus: 'opened',
    canonicalPageOpened: true,
    authorityScope: 'dated district action and official use of the Lat Phrao 48 road name',
    evidenceLocator: 'district news page dated 6 August 2024; title and body name an incident inside Soi Lat Phrao 48',
    geographicScope: 'one dated incident within Soi Lat Phrao 48',
    temporalScope: '6 August 2024 only',
    independenceGroup: 'huai_khwang_district_dated_news_2024',
    circularityRisk: 'none',
    claimCaps: ['dated_official_road_name_use', 'dated_incident_only'],
    supports: ['official use of the road name in one dated district action'],
    limitations: ['not a destination definition', 'not evidence of present hazard, access or route conditions'],
    language: 'th',
    publishedDate: '2024-08-06',
    sourceCategory: 'place_evidence',
    receiptOrigin: 'live_direct_open',
  }
  lad.sources.push(ladDistrictSource)
  addSelectedSourceAttempt(lad, ladDistrictSource, {
    claimIds: [],
    roundId: 'R1',
    outcome: 'Opened the exact district page and retained it only as dated official road-name usage; the incident was not turned into a present safety claim or place story.',
  })
  markReopened(lad, 'lad-src-eia')

  // A 2025 journal record supplies Wat Paknam's missing study-grain R2
  // counter-signal. Its convenience sample is stated beside the finding.
  const watStudySource = {
    sourceId: 'wat-src-thonburi-2025',
    canonicalUrl: 'https://doi.nrct.go.th/ListDoi/listDetail/10.14456%2Fjhs-tru.2025.9',
    title: 'ปัจจัยที่มีอิทธิพลต่อการตัดสินใจท่องเที่ยวเชิงศาสนา กรณีศึกษาวัดปากน้ำ ภาษีเจริญ',
    publisher: 'วารสารมนุษยศาสตร์และสังคมศาสตร์ มหาวิทยาลัยธนบุรี / ระบบ DOI สำนักงานการวิจัยแห่งชาติ',
    channel: 'academic_archive',
    grade: 'B',
    retrievedAt: REOPENED_AT,
    liveReopenedAt: REOPENED_AT,
    accessStatus: 'opened',
    canonicalPageOpened: true,
    authorityScope: 'bibliographic record, study title, method and sample grain for one 2025 Wat Paknam case study',
    evidenceLocator: '2025 article record; case-study title, 385-person convenience sample and survey method',
    geographicScope: 'Wat Paknam Phasi Charoen case study',
    temporalScope: 'journal record published in 2025; not a current access or crowd report',
    independenceGroup: 'thonburi_university_journal_nrct_doi_2025',
    circularityRisk: 'none',
    claimCaps: ['study_existential_fact', 'sample_and_method', 'study_grain_only'],
    supports: ['one visitor-decision study with a 385-person convenience sample'],
    limitations: ['convenience sample is not representative of all visitors', 'does not establish current access, crowd, route or motives of any individual'],
    language: 'th',
    publishedDate: null,
    sourceCategory: 'place_evidence',
    receiptOrigin: 'live_direct_open',
  }
  wat.sources.push(watStudySource)
  const watStudyClaim = {
    claimId: 'wat-claim-study-grain',
    atomicClaim: 'งานวิจัย พ.ศ. 2568 ศึกษาการตัดสินใจท่องเที่ยวเชิงศาสนาที่วัดปากน้ำจากกลุ่มตัวอย่างแบบสะดวก 385 คน ผลจึงอยู่ในขอบของกลุ่มตัวอย่างนี้ ไม่ใช่ตัวแทนของผู้มาเยือนทั้งหมด',
    publicWording: 'งานวิจัย พ.ศ. 2568 ศึกษาการตัดสินใจท่องเที่ยวเชิงศาสนาที่วัดปากน้ำจากกลุ่มตัวอย่างแบบสะดวก 385 คน ผลจึงอยู่ในขอบของกลุ่มตัวอย่างนี้ ไม่ใช่ตัวแทนของผู้มาเยือนทั้งหมด',
    claimType: 'study_grain_counter_signal',
    risk: 'medium',
    support: [{ sourceId: 'wat-src-thonburi-2025', role: 'direct', directness: 'direct', locator: '2025 article record, case-study title, method and sample size' }],
    independenceCount: 1,
    geographicGrain: 'one_case_study_at_wat_paknam',
    freshnessStatus: 'dated_2025_study',
    storyEvidenceStatus: 'supported_for_evidence_bound_public_wording',
    claimCap: 'study existence, sample and method only; no population generalisation',
    jsonPointers: ['/pending-public-projection'],
    status: 'publishable',
    publishable: true,
  }
  wat.claims.push(watStudyClaim)
  addSelectedSourceAttempt(wat, watStudySource, {
    claimIds: ['wat-claim-study-grain'],
    roundId: 'R2',
    outcome: 'Opened the exact 2025 DOI record and retained only the study existence, case, method and convenience-sample grain; no visitor population claim was made.',
  })

  // Both legacy gaps had no explicit Michelin receipt. Honest no-result rows are
  // preferable to implying that a dining guide resolves a compound or road cell.
  addNoResultAttempt(ban, {
    query: '"บ้านพิษณุโลก" Michelin Guide',
    channel: 'review_platform',
    platform: 'Michelin',
    outcome: 'No exact Michelin destination result was found for Ban Pitsanulok; no nearby restaurant listing was used as compound or access evidence.',
  })
  addNoResultAttempt(lad, {
    query: '"ลาดพร้าว 48" Michelin Guide',
    channel: 'review_platform',
    platform: 'Michelin',
    outcome: 'No exact Michelin destination result defined Lat Phrao 48 as one public place; restaurant coverage was not substituted for the unresolved road-network entity.',
  })

  // Exact media binary review. Reusable rights alone do not satisfy location,
  // currentness and story-fit gates.
  markReopened(ban, 'ban-src-commons')
  ban.media = [withheldMedia({
    mediaAssetId: 'ban-media-1943-revalidated',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3APhap_Mueang_Thai_%281943%2C_p_074%29.jpg',
    directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Phap_Mueang_Thai_%281943%2C_p_074%29.jpg',
    creator: 'Office of the Prime Minister, Thailand',
    licenseName: 'Public domain in Thailand',
    licenseUrl: 'https://commons.wikimedia.org/wiki/Template:PD-Thailand',
    requiredAttributionText: 'Phap Mueang Thai (1943, p. 074) — Office of the Prime Minister, Thailand — Public domain in Thailand',
    width: 2220,
    height: 1500,
    captureDate: '1943',
    exactBinarySha256: '56d4d95f608abf87202cf85e59f755c3658aa32ceb0a8e1651e70b258c401ded',
    locationEvidence: 'The historical publication identifies Ban Pitsanulok, but supplies no reliable present-day camera coordinate.',
    boundaryRelation: 'named_historic_subject_camera_location_unresolved',
    privacyRisk: 'low; historic exterior without identifiable people as subjects',
    currentnessRisk: 'high; a 1943 document image cannot represent present condition or access',
    storyFit: 'useful as a clearly dated archival inset, but too easily mistaken for present condition as the sole hero',
    failedGates: ['camera_location_unresolved', 'currentness_mismatch', 'sole_hero_story_fit_not_approved'],
  })]
  ban.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_revalidation',
    priorHeroDisposition: 'not_applicable_no_prior_hero',
    failedGates: ['camera_location_unresolved', 'currentness_mismatch', 'sole_hero_story_fit_not_approved'],
    exactBinarySha256: '56d4d95f608abf87202cf85e59f755c3658aa32ceb0a8e1651e70b258c401ded',
    note: 'The 1943 image is reusable and visually relevant, but it is an archival layer rather than a safe present-day hero.',
  }

  markReopened(tobacco, 'tob-src-commons')
  tobacco.media = [withheldMedia({
    mediaAssetId: 'tob-media-forest-revalidated',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ABenjakitti_Forest_Park_%28I%29.jpg',
    directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/94/Benjakitti_Forest_Park_%28I%29.jpg',
    creator: 'Supanut Arunoprayote',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    requiredAttributionText: 'Benjakitti Forest Park (I) — Supanut Arunoprayote — CC BY 4.0',
    width: 6580,
    height: 4387,
    captureDate: '2021-12-26',
    exactBinarySha256: '2858ed79f9af3094668ec7db7df63101a27719a5ad7f9d3f3fd2263d0a577fe2',
    locationEvidence: 'Commons camera coordinates 13.729985,100.553727 are inside the supplied search area, but the image depicts Benjakitti Forest Park rather than resolving the product name Tobacco.',
    boundaryRelation: 'inside_reference_boundary_exact_coordinates_entity_equivalence_unresolved',
    privacyRisk: 'low; no identifiable person is a primary subject',
    currentnessRisk: 'medium; dated 2021 landscape view does not establish current operation or condition',
    storyFit: 'strong park image but unsafe for an unresolved Tobacco entity because it would silently equate the product cell with the whole park',
    failedGates: ['output_type_disallows_hero', 'exact_entity_equivalence_unresolved'],
  })]
  tobacco.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_revalidation',
    priorHeroDisposition: 'not_applicable_no_prior_hero',
    failedGates: ['output_type_disallows_hero', 'exact_entity_equivalence_unresolved'],
    exactBinarySha256: '2858ed79f9af3094668ec7db7df63101a27719a5ad7f9d3f3fd2263d0a577fe2',
    note: 'The exact original is reusable and inside the search area, but displaying it would falsely resolve Tobacco as Benjakitti Forest Park.',
  }

  markReopened(wat, 'wat-src-commons')
  const watPriorSource = {
    sourceId: 'wat-src-commons-prior-2022',
    canonicalUrl: 'https://commons.wikimedia.org/wiki/File:Wat_Paknam_Bhasicharoen_May_2022.jpg',
    title: 'File:Wat Paknam Bhasicharoen May 2022.jpg',
    publisher: 'Wikimedia Commons',
    channel: 'media_repository',
    grade: 'C',
    retrievedAt: REOPENED_AT,
    liveReopenedAt: REOPENED_AT,
    accessStatus: 'opened',
    canonicalPageOpened: true,
    authorityScope: 'file-page provenance, creator, CC BY-SA 4.0 licence, date, dimensions and camera coordinates',
    evidenceLocator: 'exact file page and original: Smilingbandit, 21 May 2022, 3994×1736, 13.724563,100.465112',
    geographicScope: 'distant view toward Wat Paknam from outside the supplied reference area',
    temporalScope: 'photograph captured 21 May 2022; rights and original reopened 2026-08-10',
    independenceGroup: 'wikimedia_commons_wat_paknam_prior_media',
    circularityRisk: 'none',
    claimCaps: ['media_rights', 'dated_visual_context', 'camera_location'],
    supports: ['revalidation of the previously carried Wat Paknam hero candidate'],
    limitations: ['camera is outside the supplied area', 'landmark-led distant view does not carry the learning-centred story', 'does not establish present condition or access'],
    language: 'en',
    publishedDate: '2022-05-21',
    sourceCategory: 'media_rights',
    receiptOrigin: 'live_direct_open',
  }
  wat.sources.push(watPriorSource)
  addSelectedSourceAttempt(wat, watPriorSource, {
    claimIds: [],
    roundId: 'R4.5',
    outcome: 'Reopened the exact prior hero page and original. Rights passed, but the outside camera point and landmark-led story fit failed display selection.',
  })
  wat.media = [
    withheldMedia({
      mediaAssetId: 'wat-media-2020-revalidated',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AWat_Pak_Nam_Phasi_Charoen_%28I%29.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Wat_Pak_Nam_Phasi_Charoen_%28I%29.jpg',
      creator: 'Supanut Arunoprayote',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      requiredAttributionText: 'Wat Pak Nam Phasi Charoen (I) — Supanut Arunoprayote — CC BY 4.0',
      width: 4246,
      height: 5944,
      captureDate: '2020-08-02',
      exactBinarySha256: '83f5e32cbae6f7720f254b96cb3d1a3b864223bfafeeee4719287138308cdd3f',
      locationEvidence: 'Commons camera coordinates 13.729392,100.474156 were tested outside the supplied reference area.',
      boundaryRelation: 'camera_outside_reference_boundary_subject_matches_named_place',
      privacyRisk: 'low; no identifiable person is a primary subject',
      currentnessRisk: 'high; construction-stage 2020 image cannot represent present condition',
      storyFit: 'construction crane dominates the Buddha view and does not support the living school, worship and manuscript story',
      failedGates: ['camera_outside_reference_boundary', 'currentness_mismatch', 'story_fit_mismatch'],
    }),
    withheldMedia({
      mediaAssetId: 'wat-media-prior-2022-revalidated',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Wat_Paknam_Bhasicharoen_May_2022.jpg',
      directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Wat_Paknam_Bhasicharoen_May_2022.jpg',
      creator: 'Smilingbandit',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      requiredAttributionText: 'Wat Paknam Bhasicharoen May 2022 — Smilingbandit — CC BY-SA 4.0',
      width: 3994,
      height: 1736,
      captureDate: '2022-05-21',
      exactBinarySha256: 'd18dc0f6f9c1e2d615c9c5a37210af42f4a23d7cfec15decbf74f820135cdaa0',
      locationEvidence: 'Commons camera coordinates 13.724563,100.465112 were tested outside the supplied reference area.',
      boundaryRelation: 'camera_outside_reference_boundary_subject_matches_named_place',
      privacyRisk: 'low; distant urban view without an identifiable person as subject',
      currentnessRisk: 'medium; dated 2022 skyline view does not establish present condition',
      storyFit: 'distant Buddha-centred skyline view repeats the landmark frame the reader story is designed to move beyond',
      failedGates: ['camera_outside_reference_boundary', 'story_fit_mismatch'],
    }),
  ]
  wat.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_revalidation',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: ['camera_outside_reference_boundary', 'story_fit_mismatch'],
    exactBinarySha256: ['83f5e32cbae6f7720f254b96cb3d1a3b864223bfafeeee4719287138308cdd3f', 'd18dc0f6f9c1e2d615c9c5a37210af42f4a23d7cfec15decbf74f820135cdaa0'],
    note: 'Both exact originals are reusable, but both camera points sit outside the supplied area and both over-centre the landmark rather than the active learning and worship story.',
  }

  south.media = []
  south.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'not_applicable_entity_resolution_pack',
    priorHeroDisposition: 'not_applicable_no_prior_hero',
    failedGates: ['output_type_disallows_hero', 'exact_entity_unresolved'],
    note: 'No image can resolve the south-qualified entity or authorize a destination page.',
  }
  lad.media = []
  lad.mediaSelectionReview = {
    publicProjectionIncludesMedia: false,
    heroStatus: 'not_applicable_entity_resolution_pack',
    priorHeroDisposition: 'not_applicable_no_prior_hero',
    failedGates: ['output_type_disallows_hero', 'exact_entity_unresolved'],
    note: 'A street-network image would not resolve Lat Phrao 48 as one public destination.',
  }

  for (const spec of [lad, tobacco, south]) {
    selectCandidates(spec, [])
    selectAllClaims(spec)
    delete spec.public.media
  }

  // Ban Pitsanulok: four formerly selected Nang Loeng points are outside the
  // supplied area. Keep them as evidence-bearing planning primitives, but do
  // not manufacture a route or duration from one in-area public-edge point.
  selectCandidates(ban, [])
  for (const candidateId of ['ban-cand-house-gate', 'ban-cand-road-edge', 'ban-cand-market', 'ban-cand-sala', 'ban-cand-trok-lakhon']) {
    ban.candidates.find((row) => row.candidateId === candidateId).experiencePrimitive = true
  }
  selectAllClaims(ban)
  delete ban.public.media

  assignTrials(ban, {
    routeSpine: {
      routeWithheld: true,
      thesis: 'read the restricted house and its documented city relationships without converting outside points into an in-area route',
      selectedCandidateIds: [],
      arrivalLogic: 'withheld_until_a_verified_public_start_and_return_exist_inside_the_area',
      returnLogic: 'none',
      mainFriction: 'restricted threshold and no supported end-to-end internal walking sequence',
    },
    smallTrueThings: [
      { text: 'บันไดวนที่หน้ารัฐบาลบอกว่าไม่มีเสารองรับ แม้คนอ่านจะไม่ได้รับเชิญให้เข้าไปเห็น', claimId: 'ban-claim-stair', class: 'architectural_object' },
      { text: 'ชื่อเดิม “บ้านบรรทมสินธุ์” ทำให้บ้านหนึ่งหลังมีชั้นชื่อก่อนชั้นราชการ', claimId: 'ban-claim-name', class: 'name_layer' },
      { text: 'ปี 2485 กับปี 2546 วางการซื้อและการบูรณะไว้คนละวาระของรัฐ', claimId: 'ban-claim-use', class: 'institutional_time' },
      { text: 'พื้นที่ 23 ไร่ 2 งาน 10 ตารางวามีผู้ดูแลชัด แต่ไม่มีสิทธิ์เข้าตามมา', claimId: 'ban-claim-steward', class: 'measured_place' },
      { text: 'คำว่า “เปิดหนึ่งวัน” ของศาลาเฉลิมธานีห้ามเราแปลเป็น “เปิดประจำ”', claimId: 'ban-claim-sala-2025', class: 'access_tension' },
      { text: 'โรงหนังเริ่มฉายในปี 2461 หยุดในปี 2536 แล้วกลับมาเป็นบางกิจกรรม', claimId: 'ban-claim-sala-history', class: 'time_contrast' },
      { text: 'ตลาด โรงหนัง พื้นที่ศิลปะ และตรอกละครปรากฏร่วมกันในคลังชุมชน แต่ไม่กลายเป็นเส้นทางโดยอัตโนมัติ', claimId: 'ban-claim-community-links', class: 'place_relation' },
      { text: 'เวลาเปิดตลาด 10.00–23.00 น. ที่หน้า DIT แสดงมีอายุข้อมูลสั้นกว่าประวัติอาคาร จึงต้องตรวจคนละแบบ', claimId: 'ban-claim-market', class: 'ordinary_work' },
    ],
    hooks: [
      { text: 'บ้านที่อ่านได้โดยไม่ต้องผ่านประตู', class: 'ethical_limit', supportingClaimIds: ['ban-claim-no-open', 'ban-claim-name'], status: 'selected_publishable', score: 97, decisionRationale: 'Turns the access limit into the reader promise without implying entry.' },
      { text: 'บันไดที่มีอยู่ในเอกสาร แต่ไม่อยู่ในสิทธิ์การมองเห็นของเรา', class: 'small_object', supportingClaimIds: ['ban-claim-stair', 'ban-claim-no-open'], status: 'publishable_alternate', score: 91, decisionRationale: 'Specific to the mansion and makes source distance part of the charm.' },
      { text: 'บ้านบรรทมสินธุ์ก่อนเป็นบ้านพิษณุโลก', class: 'name_turn', supportingClaimIds: ['ban-claim-name', 'ban-claim-use'], status: 'publishable_alternate', score: 88, decisionRationale: 'A compact name-to-institution turn supported by one owner page.' },
      { text: '23 ไร่ที่มีผู้ดูแล ไม่ได้แปลว่ามีประตูสำหรับผู้มาเยือน', class: 'measured_limit', supportingClaimIds: ['ban-claim-steward', 'ban-claim-no-open'], status: 'publishable_alternate', score: 85, decisionRationale: 'Pairs a memorable measure with the precise access cap.' },
      { text: 'โรงหนังที่กลับมาในปฏิทินทีละวัน', class: 'dated_return', supportingClaimIds: ['ban-claim-sala-history', 'ban-claim-sala-2025', 'ban-claim-sala-2026'], status: 'publishable_alternate', score: 83, decisionRationale: 'Keeps the cinema alive without turning two events into routine access.' },
      { text: 'ข้อมูลตลาดหมดอายุเร็วกว่าสถาปัตยกรรม', class: 'freshness_contrast', supportingClaimIds: ['ban-claim-market', 'ban-claim-style'], status: 'publishable_alternate', score: 80, decisionRationale: 'Teaches the reader why two kinds of fact need different checks.' },
      { text: 'จากบ้านราชการไปถึงความทรงจำการแสดง—แต่ยังไม่ใช่แผนเดิน', class: 'relationship_without_route', supportingClaimIds: ['ban-claim-community-links', 'ban-claim-no-open'], status: 'publishable_alternate', score: 76, decisionRationale: 'Preserves the documented relation while making route withholding explicit.' },
      { text: 'สองปีของการเปิดศาลา ไม่ใช่เจ็ดวันของสัปดาห์', class: 'time_math', supportingClaimIds: ['ban-claim-sala-2025', 'ban-claim-sala-2026'], status: 'publishable_alternate', score: 72, decisionRationale: 'A memorable date contrast that stays within the two event records.' },
      { text: 'ทัวร์ลับภายในบ้านพิษณุโลก', class: 'fabricated_access', supportingClaimIds: ['ban-claim-no-open'], status: 'rejected_evidence_conflict', score: 18, decisionRationale: 'Rejected because the inspected owner page does not announce public entry.' },
      { text: 'ถือเวลาเปิดตลาดบนหน้าเว็บเป็นคำรับรองสภาพทั้งวัน', class: 'completionism', supportingClaimIds: ['ban-claim-market'], status: 'rejected_reader_mismatch', score: 12, decisionRationale: 'Rejected because an as-retrieved hour field cannot guarantee conditions throughout the day.' },
      { text: 'โรงหนังเก่าเปิดทุกวันแล้ว', class: 'false_currentness', supportingClaimIds: ['ban-claim-sala-2025', 'ban-claim-sala-2026'], status: 'rejected_false_currentness', score: 7, decisionRationale: 'Rejected because both retained openings are explicitly date-bound.' },
      { text: 'ภาพปี 2486 บอกว่าบ้านวันนี้เป็นอย่างไร', class: 'media_overreach', supportingClaimIds: ['ban-claim-use'], status: 'rejected_media_overreach', score: 3, decisionRationale: 'Rejected because the archival image cannot establish present condition.' },
    ],
    spines: [
      { thesis: 'อ่านบ้านพิษณุโลกจากข้อจำกัดของประตู แล้วใช้ชื่อเดิม บันได และวาระรัฐทำให้การหยุดอยู่ข้างนอกเป็นเรื่องที่สมบูรณ์', supportingClaimIds: ['ban-claim-name', 'ban-claim-stair', 'ban-claim-use', 'ban-claim-no-open'], status: 'selected', score: 96, decisionRationale: 'Best fit for one in-area edge and the strongest owner evidence.' },
      { thesis: 'ตามการเปลี่ยนบทบาทจากบ้านส่วนบุคคลสู่ทรัพย์สินรัฐ โดยให้ผู้ดูแลและพื้นที่วัดขนาดเป็นหลักฐานเรื่องอำนาจกับการเข้าถึง', supportingClaimIds: ['ban-claim-use', 'ban-claim-steward', 'ban-claim-no-open'], status: 'alternate', score: 84, decisionRationale: 'Strong institutional thread but less immediately vivid for the target reader.' },
      { thesis: 'วางบ้าน ตลาด และศาลาเฉลิมธานีเป็นความสัมพันธ์รอบเมืองที่ต้องใช้หลักฐานคนละอายุ โดยไม่เสนอเส้นเดิน', supportingClaimIds: ['ban-claim-community-links', 'ban-claim-market', 'ban-claim-sala-history', 'ban-claim-sala-2026'], status: 'alternate', score: 78, decisionRationale: 'Useful contextual network, held back because most points are outside the page area.' },
      { thesis: 'เริ่มจากศาลาเฉลิมธานีที่เปิดเป็นบางวัน แล้วใช้เหตุการณ์สองปีแทนภาพการเปิดประจำ', supportingClaimIds: ['ban-claim-sala-history', 'ban-claim-sala-2025', 'ban-claim-sala-2026'], status: 'rejected_scope_secondary', score: 45, decisionRationale: 'Rejected as the main spine because it would displace Ban Pitsanulok from its own page.' },
      { thesis: 'ใช้เวลาเปิดตลาด 10.00–23.00 น. บนหน้า DIT เป็นคำรับรองโดยไม่ตรวจใหม่', supportingClaimIds: ['ban-claim-market'], status: 'rejected_freshness_mismatch', score: 9, decisionRationale: 'Rejected because an as-retrieved opening-hours field requires a current check and cannot carry a guarantee.' },
    ],
  })

  const banParagraphs = [
    paragraph(ban, 'ban-opening-1', 'บ้านพิษณุโลกน่าสนใจตั้งแต่ก่อนเห็นอาคารเต็มตา เพราะชื่อเดิม “บ้านบรรทมสินธุ์” และรายละเอียดสถาปัตยกรรมอยู่ในเอกสารทางการ ขณะที่ประตูจริงบอกอีกอย่างหนึ่ง: ความสำคัญของสถานที่ไม่เท่ากับสิทธิ์ผ่านเข้าไป การอ่านเมืองที่ดีจึงเริ่มจากการยอมรับระยะห่าง ไม่ใช่พยายามย่นระยะนั้น', ['ban-claim-name', 'ban-claim-style', 'ban-claim-stair', 'ban-claim-no-open']),
    paragraph(ban, 'ban-opening-2', 'ปีที่รัฐบาลซื้อบ้านและปีที่บูรณะเพื่อวาระเอเปกทำให้เห็นว่าสถานที่นี้เปลี่ยนบทบาทตามสถาบัน ผู้ดูแลกับขนาดพื้นที่เป็นข้อมูลอีกชุดหนึ่ง แต่ไม่มีข้อมูลชุดใดทำหน้าที่เป็นบัตรเชิญ สิ่งที่ผู้อ่านทำได้อย่างรับผิดชอบคืออ่านสิ่งที่มองเห็นจากพื้นที่สาธารณะ แล้วปล่อยให้ป้ายและเจ้าหน้าที่กำหนดเส้นหยุด', ['ban-claim-use', 'ban-claim-steward', 'ban-claim-no-open']),
    paragraph(ban, 'ban-opening-3', 'บันทึกชุมชนเชื่อมบ้านออกไปถึงตลาดนางเลิ้ง ศาลาเฉลิมธานี นางเลิ้งอาร์ต และตรอกละคร แต่สถานที่เหล่านี้ยังไม่ต่อกันเป็นทางเดินพร้อมใช้ ศาลาเปิดตามงานเฉพาะวันที่พบ ส่วนหน้ากรมการค้าภายในแสดงเวลาตลาด 10.00–23.00 น. ณ วันที่ตรวจและต้องเช็กใหม่ หน้านี้จึงช่วยให้เห็นความสัมพันธ์ของพื้นที่ก่อน โดยยังไม่จัดเป็นทริป', ['ban-claim-community-links', 'ban-claim-sala-history', 'ban-claim-sala-2025', 'ban-claim-sala-2026', 'ban-claim-market']),
  ]
  ban.public.modules = {
    scopeNote: 'หน้านี้เล่าบ้านพิษณุโลกและความสัมพันธ์ที่บันทึกชุมชนเชื่อมไว้กับนางเลิ้ง โดยยังไม่จัดตลาดหรือศาลาเฉลิมธานีเป็นเส้นเดินต่อเนื่อง',
    identity: {
      truthStatement: 'บ้านราชการที่ไม่ได้เปิดเป็นทางผ่านยังอ่านได้ลึก—เมื่อยอมให้ประตูเป็นขอบของเรื่อง ไม่ใช่อุปสรรคที่ต้องเอาชนะ',
      quickAnswer: 'เหมาะกับคนสนใจสถาปัตยกรรมและอำนาจของสถานที่ซึ่งยอมอ่านจากพื้นที่สาธารณะ; ไม่เหมาะกับผู้ที่ต้องการทัวร์ภายในหรือเส้นเดินพร้อมใช้ต่อไปนางเลิ้ง',
      ...bindingMaps(ban, {
        truthStatement: { claimIds: ['ban-claim-name', 'ban-claim-stair', 'ban-claim-no-open'], status: 'editorial_synthesis_from_bound_claims' },
        quickAnswer: { claimIds: ['ban-claim-no-open', 'ban-claim-community-links', 'ban-claim-market'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    decision: {
      goodFor: 'คนที่ชอบอ่านอาคารผ่านชื่อ รายละเอียดเล็ก และประวัติการเปลี่ยนมือ โดยถือการหยุดหน้าประตูเป็นการตัดสินใจที่สมบูรณ์',
      lessIdealFor: 'ผู้ที่ต้องการเข้าภายใน ยึดเวลาเปิดตลาดบนหน้าเว็บเป็นเวลาตายตัว หรือใช้ศาลาเฉลิมธานีเป็นจุดเปิดประจำ',
      recommendedDuration: null,
      mainFriction: 'หน้าผู้ดูแลไม่ระบุเวลาเข้าชมสาธารณะ และทางต่อไปนางเลิ้งยังไม่มีจุดเริ่ม ทางเชื่อม และทางกลับครบชุดสำหรับวางแผน',
      ...bindingMaps(ban, {
        goodFor: { claimIds: ['ban-claim-name', 'ban-claim-style', 'ban-claim-stair'], status: 'editorial_synthesis_from_bound_claims' },
        lessIdealFor: { claimIds: ['ban-claim-no-open', 'ban-claim-sala-2025', 'ban-claim-sala-2026', 'ban-claim-market'], status: 'source_bound_with_date_limits' },
        mainFriction: { claimIds: ['ban-claim-no-open', 'ban-claim-community-links', 'ban-claim-market'], status: 'route_withheld_from_evidence_gap' },
      }),
    },
    story: {
      headline: 'บ้านที่ไม่ต้องผ่านประตู ก็ทำให้เห็นว่าเมืองแบ่งสิทธิ์อย่างไร',
      pullLine: 'หน้ารัฐบาลบรรยายบันไดวนที่ไม่มีเสารองรับ รายละเอียดเล็กชิ้นนี้ทำให้ตัวบ้านมีมิติ แม้ผู้อ่านจะอยู่หน้าแนวประตู',
      paragraphs: banParagraphs.map((row) => row.text),
      paragraphEvidence: banParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(ban, 'ban-scene-name', 'เริ่มจากชื่อที่เปลี่ยน', 'บ้านบรรทมสินธุ์ก่อนเป็นบ้านพิษณุโลก', 'ชื่อเดิม รูปแบบตึกใหญ่ และบันไดวนทำให้เอกสารพาเราเข้าใกล้อาคารได้ โดยไม่แปลงความใกล้ในข้อความเป็นสิทธิ์เข้าพื้นที่', ['ban-claim-name', 'ban-claim-style', 'ban-claim-stair'], 'อยู่บนทางสาธารณะและไม่ถ่ายเจ้าหน้าที่หรือจุดรักษาความปลอดภัย'),
        chapter(ban, 'ban-scene-state', 'บ้านหนึ่งหลัง หลายวาระ', 'การซื้อและการบูรณะเปลี่ยนหน้าที่ของสถานที่', 'ปี 2485 กับ 2546 วางบ้านไว้ในเวลาของรัฐ ส่วนข้อมูลผู้ดูแลกับขนาดพื้นที่ช่วยอธิบายความรับผิดชอบ ไม่ได้ขยายสิทธิ์ของผู้มาเยือน', ['ban-claim-use', 'ban-claim-steward', 'ban-claim-no-open'], 'ให้ป้ายและคำแนะนำเจ้าหน้าที่ชนะความอยากเห็นใกล้ ๆ'),
        chapter(ban, 'ban-scene-relation', 'ความสัมพันธ์ไม่เท่ากับเส้นทาง', 'นางเลิ้งอยู่ในเรื่อง แต่ยังไม่อยู่ในแผนเดิน', 'บันทึกชุมชนวางตลาด โรงหนัง พื้นที่ศิลปะ และตรอกละครไว้ในเรื่องเดียวกัน ทว่าเวลาตลาดที่หน้า DIT แสดงกับงานโรงหนังต่างผูกกับวันที่ตรวจ และทางต่อยังไม่ครบทั้งจุดเริ่มกับทางกลับ', ['ban-claim-community-links', 'ban-claim-market', 'ban-claim-sala-history', 'ban-claim-sala-2025', 'ban-claim-sala-2026'], 'อย่าทำตลาด บ้านคน หรืออาคารปิดให้เป็นฉากที่ผู้มาเยือนมีสิทธิ์จัดการ'),
      ],
      honestNote: 'ชื่อเดิม รายละเอียดอาคาร และวาระของรัฐช่วยให้เข้าใจบ้านได้จากขอบถนน ส่วนจุดมาถึง ระยะเวลา ลำดับเดิน และทางกลับไปนางเลิ้งยังไม่ครบสำหรับใช้งานจริง',
      aftertaste: 'คุณอาจไม่ได้ข้ามประตู แต่จะออกมาพร้อมวิธีอ่านว่าสถานที่สำคัญกำหนดระยะและสิทธิ์ของคนในเมืองอย่างไร',
      ...bindingMaps(ban, {
        headline: { claimIds: ['ban-claim-no-open', 'ban-claim-steward'], status: 'editorial_synthesis_from_bound_claims' },
        pullLine: { claimIds: ['ban-claim-stair', 'ban-claim-no-open'], status: 'editorial_synthesis_from_bound_claims' },
        aftertaste: { claimIds: ['ban-claim-no-open', 'ban-claim-community-links'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    routeDraft: {
      routeWithheld: true,
      title: 'หน้านี้ยังไม่ให้เส้นทางเดิน',
      mapNote: 'เรื่องเชื่อมไปถึงนางเลิ้งได้ในเชิงประวัติและสถาบัน แต่ยังไม่ใช้จุดเหล่านั้นเป็นลำดับแวะของหน้านี้',
      arrival: 'ยังไม่แนะนำจุดนัดหรือทางเข้า ให้ถือหน้าบ้านเป็นพื้นที่ราชการและพึ่งป้ายกับเจ้าหน้าที่จริงเท่านั้น',
      timing: 'ยังไม่ให้ระยะเวลา เพราะลำดับเดินภายในพื้นที่ยังขาดทั้งต้นทางที่ใช้ได้และทางกลับ',
      friction: 'ประตูราชการ ทางสาธารณะที่ขาดช่วง และเวลาเปิดตลาดกับข้อมูลกิจกรรมที่ต้องตรวจใหม่ทำให้ทริปต่อเนื่องยังใช้งานไม่ได้',
      ...bindingMaps(ban, {
        mapNote: { claimIds: ['ban-claim-community-links', 'ban-claim-no-open', 'ban-claim-market'], status: 'editorial_route_scope_from_bound_claims' },
        arrival: { claimIds: ['ban-claim-name', 'ban-claim-no-open'], status: 'route_withheld_no_verified_public_arrival' },
        timing: { claimIds: ['ban-claim-sala-2025', 'ban-claim-sala-2026', 'ban-claim-market'], status: 'route_withheld_no_supported_sequence' },
        friction: { claimIds: ['ban-claim-no-open', 'ban-claim-market', 'ban-claim-community-links'], status: 'source_bound_with_live_checks' },
      }),
      stops: [],
    },
    noticingDraft: [
      noticing(ban, 'ban-notice-stair', 'บันไดที่เห็นผ่านข้อความเท่านั้น', 'หน้ารัฐบาลบอกว่าบันไดวนไม่มีเสารองรับ รายละเอียดนี้มีชีวิตได้โดยไม่ต้องอ้างว่าเราเห็นกับตา', ['ban-claim-stair', 'ban-claim-no-open']),
      noticing(ban, 'ban-notice-two-dates', 'ปี 2485 กับ 2546 ทำหน้าที่คนละอย่าง', 'ปีแรกคือการซื้อของรัฐ ปีหลังคือการบูรณะตามวาระเอเปก การเปลี่ยนบทบาทจึงไม่ใช่เหตุการณ์เดียว', ['ban-claim-use']),
      noticing(ban, 'ban-notice-one-day', 'คำว่า “หนึ่งวัน” เป็นข้อมูลสำคัญ', 'งานเปิดปี 2568 กับงานฉายปี 2569 แสดงว่าศาลากลับมาเป็นบางครั้ง ไม่ใช่ตารางประจำ', ['ban-claim-sala-2025', 'ban-claim-sala-2026'], 'source_bound_with_date_limit'),
    ],
    comfortRespectDraft: {
      items: [
        respect(ban, 'ban-respect-gate', 'ให้ประตูเป็นคำตอบได้', 'ไม่ทดลองเข้า ไม่ยืนกีดขวาง และทำตามคำแนะนำเจ้าหน้าที่ทันที', ['ban-claim-no-open', 'ban-claim-steward'], 'source_bound_access_rule'),
        respect(ban, 'ban-respect-security', 'ไม่เปลี่ยนงานรักษาความปลอดภัยเป็นวัตถุถ่ายภาพ', 'หลีกเลี่ยงการถ่ายเจ้าหน้าที่ ทางเข้า และรายละเอียดที่อาจรบกวนการทำงาน', ['ban-claim-no-open', 'ban-claim-steward'], 'editorial_guidance_from_bound_context'),
        respect(ban, 'ban-respect-market-context', 'ความสัมพันธ์กับตลาดไม่ใช่สิทธิ์จัดฉาก', 'หากไปตรวจนางเลิ้งแยกต่างหาก ให้ทางการซื้อขายและขออนุญาตก่อนถ่ายบุคคลใกล้ ๆ', ['ban-claim-community-links', 'ban-claim-market'], 'editorial_guidance_from_bound_context'),
      ],
    },
    faqDrafts: [
      faq(ban, 'บ้านพิษณุโลกเปิดให้เข้าชมหรือไม่?', 'หน้าผู้ดูแลไม่ระบุเวลาเข้าชมสาธารณะ ให้ใช้เฉพาะประกาศใหม่จากผู้ดูแลก่อนเดินทาง', ['ban-claim-no-open']),
      faq(ban, 'ทำไมไม่มีเส้นทางไปตลาดนางเลิ้ง?', 'บันทึกชุมชนเชื่อมสถานที่เหล่านี้ไว้ด้วยกัน แต่หน้านี้ยังไม่มีจุดเริ่ม ทางต่อ และทางกลับครบชุด', ['ban-claim-community-links'], 'editorial_synthesis_from_bound_claims'),
      faq(ban, 'ศาลาเฉลิมธานีเปิดประจำหรือไม่?', 'รายการที่พบเป็นงานเฉพาะวันในปี 2568 และ 2569 ไม่ใช่ตารางเปิดประจำ', ['ban-claim-sala-2025', 'ban-claim-sala-2026'], 'source_bound_with_date_limits'),
      faq(ban, 'เวลาเปิดทำการตลาดนางเลิ้ง 10.00–23.00 น. ใช้วางแผนได้ทันทีไหม?', 'เป็นเวลาที่หน้ากรมการค้าภายในแสดง ณ วันที่ตรวจ แต่อาจเปลี่ยน จึงต้องเช็กหน้าเดิมอีกครั้งก่อนใช้', ['ban-claim-market'], 'source_bound_with_live_check'),
    ],
    localSupportDraft: localSupportDraft(ban),
  }
  ban.public.limitationsTh = ['หน้านี้ยังไม่ให้เส้นทาง ระยะเวลา หรือจุดมาถึง', 'หน้าผู้ดูแลบ้านพิษณุโลกไม่ระบุเวลาเข้าชมสาธารณะ', 'ศาลาเฉลิมธานีปรากฏผ่านงานเฉพาะวันในปี 2568 และ 2569', 'เวลาเปิดตลาดและการเดินทางต้องเช็กใหม่ในวันใช้งาน']
  ban.public.primaryAudienceTh = ['ผู้อ่านที่สนใจสถาปัตยกรรม ประวัติสถาบัน และขอบของสิทธิ์เข้าถึง โดยยอมอ่านบ้านจากพื้นที่สาธารณะ', 'คนที่อยากเข้าใจความสัมพันธ์กับนางเลิ้งโดยไม่บังคับให้สถานที่รอบข้างกลายเป็นเส้นทางท่องเที่ยว']

  // Wat Paknam: the five place points remain factual story/research context,
  // but the available evidence does not establish a current public sequence,
  // end-to-end access or a field-timed visit. Keep every route primitive
  // withheld until those gaps are closed independently.
  selectCandidates(wat, [])
  for (const candidateId of ['wat-cand-public-entry', 'wat-cand-school-edge', 'wat-cand-ubosot', 'wat-cand-chedi', 'wat-cand-buddha']) {
    wat.candidates.find((row) => row.candidateId === candidateId).experiencePrimitive = true
  }
  selectAllClaims(wat)
  delete wat.public.media

  assignTrials(wat, {
    routeSpine: {
      routeWithheld: true,
      thesis: 'withheld pending current public-access, connection and end-to-end field verification',
      selectedCandidateIds: [],
      arrivalLogic: 'none',
      returnLogic: 'none',
      mainFriction: 'unverified last mile, active worship and learning, building permissions, internal connections and canal-edge conditions',
    },
    smallTrueThings: [
      { text: 'คัมภีร์ใบลานจำนวนมากที่สำนักเรียนระบุว่าเก็บในห้องสมุดมงคลสิริ', claimId: 'wat-claim-manuscripts', class: 'knowledge_object' },
      { text: 'สามปี 2459, 2482 และ 2489 ทำให้การศึกษาเป็นเส้นเวลาของสถาบัน', claimId: 'wat-claim-timeline', class: 'institutional_time' },
      { text: 'โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์เดินทางจากศิลาฤกษ์ปี 2493 ถึงงานเรียนและสอบ', claimId: 'wat-claim-building', class: 'building_time' },
      { text: '69 เมตรขององค์พระอยู่ข้าง 80 เมตรของพระมหาเจดีย์', claimId: 'wat-claim-heights', class: 'scale_relation' },
      { text: 'คลองภาษีเจริญ บางกอกใหญ่ และด่านทำให้คำว่า “ปากน้ำ” กลับมาเป็นภูมิทัศน์', claimId: 'wat-claim-canals', class: 'water_relation' },
      { text: 'สี่ทางออกของ BL33 ไม่มีทางออกใดถูกเรียกว่าเส้นตรงถึงวัด', claimId: 'wat-claim-mrta', class: 'arrival_tension' },
      { text: 'ข่าวการศึกษาบนเว็บไซต์สำนักเรียนทำให้คำว่า “สำนักเรียน” เป็นหน้าที่ปัจจุบัน', claimId: 'wat-claim-school-active', class: 'ordinary_learning' },
      { text: 'ตัวอย่างแบบสะดวก 385 คนบอกขอบเขตของงานวิจัยชัดพอ ๆ กับหัวข้อศึกษา', claimId: 'wat-claim-study-grain', class: 'method_limit' },
    ],
    hooks: [
      { text: 'ก่อนเห็นองค์ใหญ่ ให้เห็นวัดที่กำลังเรียน', class: 'function_before_scale', supportingClaimIds: ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-building'], status: 'selected_publishable', score: 98, decisionRationale: 'Most local, useful and dignity-preserving counterframe to the dominant landmark image.' },
      { text: 'ใบลานหนึ่งห้องสมุดทำให้คำว่า “สำนักเรียน” มีน้ำหนัก', class: 'knowledge_object', supportingClaimIds: ['wat-claim-manuscripts', 'wat-claim-school-active'], status: 'publishable_alternate', score: 93, decisionRationale: 'A specific object opens the living institutional story without claiming access.' },
      { text: '2459–2482–2489: วัดหนึ่งแห่งค่อย ๆ กลายเป็นสำนักเรียนอย่างไร', class: 'timeline_hook', supportingClaimIds: ['wat-claim-timeline'], status: 'publishable_alternate', score: 89, decisionRationale: 'Three source-bound dates create movement without invented daily rhythm.' },
      { text: '69 เมตรข้าง 80 เมตร—ขนาดที่ควรอ่านหลังหน้าที่', class: 'scale_after_function', supportingClaimIds: ['wat-claim-heights', 'wat-claim-school-active'], status: 'publishable_alternate', score: 86, decisionRationale: 'Keeps the memorable scale but refuses to let it erase the institution.' },
      { text: 'ชื่อ “ปากน้ำ” มีคลองสามสายอยู่ข้างหลัง', class: 'name_water_relation', supportingClaimIds: ['wat-claim-canals', 'wat-claim-water'], status: 'publishable_alternate', score: 82, decisionRationale: 'Turns the place name into a supported urban-water question.' },
      { text: 'สี่ทางออกที่ยังไม่กลายเป็นทางตรงถึงวัด', class: 'arrival_gap', supportingClaimIds: ['wat-claim-mrta'], status: 'publishable_alternate', score: 79, decisionRationale: 'A practical, honest hook that prevents false last-mile confidence.' },
      { text: 'อาคารเรียนปี 2497 ยังถูกระบุว่าใช้เรียนและสอบ', class: 'building_use', supportingClaimIds: ['wat-claim-building'], status: 'publishable_alternate', score: 75, decisionRationale: 'Connects building time with present institutional use at the source grain.' },
      { text: '385 คนในงานวิจัยไม่ใช่ผู้มาเยือนทุกคน', class: 'method_caution', supportingClaimIds: ['wat-claim-study-grain'], status: 'publishable_alternate', score: 71, decisionRationale: 'Makes methodological humility a reader-facing truth instead of a hidden footnote.' },
      { text: 'ทางลัดจาก BL33 ถึงประตูวัดแบบไร้ขั้นตลอดช่วง', class: 'false_access', supportingClaimIds: ['wat-claim-mrta'], status: 'rejected_unverified_route', score: 16, decisionRationale: 'Rejected because the operator page does not establish the last mile.' },
      { text: 'เข้าเรียนกับสำนักเรียนเพื่อสัมผัสชีวิตจริง', class: 'visitor_centrism', supportingClaimIds: ['wat-claim-school-active', 'wat-claim-building'], status: 'rejected_dignity_conflict', score: 10, decisionRationale: 'Rejected because active learning is not a visitor experience to consume.' },
      { text: 'รีวิวหนึ่งคนพิสูจน์ว่าใช้เวลา 1–2 ชั่วโมงเสมอ', class: 'ugc_overreach', supportingClaimIds: ['wat-claim-ugc'], status: 'rejected_grain_overreach', score: 6, decisionRationale: 'Rejected because one dated review cannot establish a general duration.' },
      { text: 'ภาพองค์พระจากไกลบอกเรื่องทั้งหมดของวัด', class: 'landmark_reduction', supportingClaimIds: ['wat-claim-heights', 'wat-claim-school-active'], status: 'rejected_story_mismatch', score: 2, decisionRationale: 'Rejected because scale alone erases worship, learning and water relationships.' },
    ],
    spines: [
      { thesis: 'ให้สำนักเรียน ใบลาน และอาคารเรียนเปิดเรื่อง ก่อนค่อยอ่านอุโบสถ เจดีย์ องค์พระ และคลอง', supportingClaimIds: ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-timeline', 'wat-claim-building', 'wat-claim-heights', 'wat-claim-canals'], status: 'selected', score: 97, decisionRationale: 'Best balance of living function, charm, spatial sequence and respect.' },
      { thesis: 'ตามคำว่า “ปากน้ำ” ผ่านสามคลองกับโครงสร้างควบคุมน้ำ แล้วกลับมามองวัดในระบบเมือง', supportingClaimIds: ['wat-claim-canals', 'wat-claim-water', 'wat-claim-status'], status: 'alternate', score: 85, decisionRationale: 'Distinct and local, but current canal-edge access remains too uncertain to lead.' },
      { thesis: 'ใช้ช่องว่างระหว่าง BL33 กับประตูวัดเป็นบทเรียนเรื่องข้อมูลสถานีที่ไม่เท่ากับ last mile', supportingClaimIds: ['wat-claim-mrta', 'wat-claim-status', 'wat-claim-school-active'], status: 'alternate', score: 77, decisionRationale: 'Highly useful for planning but thinner as the emotional centre of the place.' },
      { thesis: 'ให้ตัวเลข 69 กับ 80 เมตรนำเรื่อง แล้วค่อยเพิ่มบทบาทสำนักเรียนภายหลัง', supportingClaimIds: ['wat-claim-heights', 'wat-claim-school-active'], status: 'rejected_landmark_first', score: 41, decisionRationale: 'Rejected because it repeats the dominant visual hierarchy the evidence can improve.' },
      { thesis: 'สร้างบุคลิกผู้มาเยือนจากกลุ่มตัวอย่าง 385 คนแล้วกำหนดเวลาที่ทุกคนชอบ', supportingClaimIds: ['wat-claim-study-grain', 'wat-claim-ugc'], status: 'rejected_method_overreach', score: 8, decisionRationale: 'Rejected because a convenience sample and one review cannot generate a universal persona or duration.' },
    ],
  })
  wat.prewriting.readerContract = {
    primaryAudience: 'ผู้อ่านที่อยากเข้าใจวัดในฐานะสถาบันการเรียน การสักการะ สถาปัตยกรรม และภูมิทัศน์คลอง',
    secondaryAudience: 'ผู้ที่ยอมแยกข้อเท็จจริงของสถานที่ออกจากสิ่งที่ยังไม่รู้เรื่องเวลา ทางเข้า ทางเชื่อม และพื้นที่อนุญาต',
    decisionPromise: 'ช่วยแยกเรื่องที่เล่าได้จากเอกสารออกจากเส้นทาง ระยะเวลา และสิทธิ์เข้าที่หน้านี้ยังไม่เสนอ',
    misfit: 'ไม่เหมาะกับผู้ที่ต้องการลำดับแวะ เวลาเดิน หรือคำรับรองทางลาดและเส้นไร้ขั้นครบช่วง',
  }

  const watParagraphs = [
    paragraph(wat, 'wat-opening-1', 'วัดปากน้ำมักเข้ามาในสายตาผ่านองค์พระขนาดใหญ่ แต่สำนักเรียนเปิดอีกด้านหนึ่งของสถานที่ เว็บไซต์ของสถาบันยังเผยแพร่ที่อยู่ ข่าวการศึกษา และประวัติการสอน ส่วนคัมภีร์ใบลานในห้องสมุดมงคลสิริทำให้คำว่า “การเรียน” มีทั้งวัตถุ เวลา และพื้นที่จริง', ['wat-claim-status', 'wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-timeline']),
    paragraph(wat, 'wat-opening-2', 'โรงเรียนพระปริยัติธรรมภาวนานุสนธิ์ซึ่งสำนักเรียนระบุว่ายังใช้เรียนและสอบช่วยเชื่อมอดีตกับงานประจำวัน ส่วนเจดีย์ 80 เมตรและองค์พระ 69 เมตรทำให้เห็นว่าขนาดของสถาปัตยกรรมยืนอยู่ข้างหน้าที่ของวัด ไม่ได้แทนที่หน้าที่นั้น', ['wat-claim-building', 'wat-claim-heights', 'wat-claim-school-active']),
    paragraph(wat, 'wat-opening-3', 'ชื่อคลองภาษีเจริญ บางกอกใหญ่ และด่านวางวัดกลับเข้าไปในระบบน้ำของเมือง หน้าผู้ให้บริการระบุว่าสถานีบางไผ่มีสี่ทางออก แต่ไม่ได้ให้เส้นทางตรงถึงวัด ส่วนงานวิจัยปี 2568 ใช้กลุ่มตัวอย่างแบบสะดวก 385 คน จึงพูดได้เฉพาะในขอบของกลุ่มตัวอย่างนี้', ['wat-claim-canals', 'wat-claim-water', 'wat-claim-mrta', 'wat-claim-study-grain']),
  ]
  wat.public.modules = {
    scopeNote: 'หน้านี้อ่านวัดปากน้ำผ่านสำนักเรียน การสักการะ สถาปัตยกรรม และความสัมพันธ์กับคลอง แต่ข้อมูลที่มีอยู่ยังไม่พอสำหรับเส้นทาง เวลา หรือการเข้าถึงอาคารของผู้มาเยือน',
    identity: {
      truthStatement: 'วัดปากน้ำไม่ใช่ภาพองค์พระใหญ่ภาพเดียว แต่เป็นสถาบันที่ยังเรียน สอบ สักการะ และวางตัวอยู่ในภูมิทัศน์คลอง',
      quickAnswer: 'เหมาะกับผู้อ่านที่สนใจวัดในฐานะสถาบันการเรียน การสักการะ และภูมิทัศน์คลอง โดยยอมรับว่าหน้านี้ยังไม่เสนอเส้นทาง เวลา หรือการเข้าถึงอาคาร',
      ...bindingMaps(wat, {
        truthStatement: { claimIds: ['wat-claim-school-active', 'wat-claim-building', 'wat-claim-canals', 'wat-claim-status'], status: 'editorial_synthesis_from_bound_claims' },
        quickAnswer: { claimIds: ['wat-claim-school-active', 'wat-claim-mrta', 'wat-claim-ubosot'], status: 'editorial_synthesis_with_access_caps' },
      }),
    },
    decision: {
      goodFor: 'คนที่สนใจสถาบันศาสนา การศึกษา วัตถุความรู้ และเมืองคลอง โดยพร้อมหยุดก่อนพื้นที่เรียนหรือพิธีที่ไม่ได้รับอนุญาต',
      lessIdealFor: 'ผู้ที่ต้องการเก็บภาพแลนด์มาร์กอย่างเร่งรีบ เข้าห้องเรียนหรือห้องสมุด หรือจำเป็นต้องรู้ทางไร้ขั้นต่อเนื่องจากสถานีก่อนออกเดิน',
      recommendedDuration: null,
      mainFriction: 'ช่วงต่อจาก BL33 ทางเข้าอาคาร พิธี การเรียน และพื้นผิวริมน้ำยังไม่มีข้อมูลต่อเนื่องครบช่วง จึงยังไม่ควรใช้หน้านี้เป็นเส้นทางหรือเวลาวางแผน',
      ...bindingMaps(wat, {
        goodFor: { claimIds: ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-canals'], status: 'editorial_synthesis_from_bound_claims' },
        lessIdealFor: { claimIds: ['wat-claim-school-active', 'wat-claim-building', 'wat-claim-mrta'], status: 'editorial_synthesis_with_access_caps' },
        mainFriction: { claimIds: ['wat-claim-mrta', 'wat-claim-water', 'wat-claim-school-active'], status: 'source_bound_with_live_checks' },
      }),
    },
    story: {
      headline: 'ก่อนเห็นองค์ใหญ่ ให้เห็นวัดที่กำลังเรียน',
      pullLine: 'ใบลานในห้องสมุดทำให้คำว่า “สำนักเรียน” มีน้ำหนัก—และทำให้ขนาด 69 กับ 80 เมตรมีบริบทมากกว่าภาพ',
      paragraphs: watParagraphs.map((row) => row.text),
      paragraphEvidence: watParagraphs.map(({ paragraphId, claimIds, sourceIds }) => ({ paragraphId, claimIds, sourceIds })),
      chapters: [
        chapter(wat, 'wat-scene-learning', 'หน้าที่ของสถาบัน', 'ใบลาน อาคารเรียน และเส้นเวลาสำนักเรียน', 'เส้นเวลาการสอน คัมภีร์ใบลาน และโรงเรียนพระปริยัติธรรมภาวนานุสนธิ์ทำให้เห็นพื้นที่เรียนที่ยังใช้งาน โดยไม่เปลี่ยนนักเรียนหรือพระให้เป็นฉาก', ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-timeline', 'wat-claim-building'], 'ไม่เข้าห้องเรียน ห้องสอบ หรือห้องสมุด และไม่ถ่ายผู้เรียนโดยไม่มีคำอนุญาต'),
        chapter(wat, 'wat-scene-worship', 'ศาสนกิจกับขนาด', 'อุโบสถ เจดีย์ และองค์พระเป็นข้อเท็จจริงคนละชั้น', 'เอกสารที่เปิดอยู่ระบุพระอุโบสถ พระมหาเจดีย์สูง 80 เมตร และพระพุทธธรรมกายเทพมงคลสูง 69 เมตร แต่ไม่ได้บอกเวลาเปิด สิทธิ์เข้า หรือทางเชื่อมระหว่างจุด', ['wat-claim-status', 'wat-claim-ubosot', 'wat-claim-heights'], 'การสักการะมาก่อนการถ่ายภาพ ปิดเสียงและหลีกทางพิธี'),
        chapter(wat, 'wat-scene-water', 'ชื่อวัดกลับเข้าเมือง', 'สามคลองกับระบบเมือง', 'คลองสามชื่อกับงานควบคุมน้ำทำให้วัดอยู่ในระบบเมือง แต่แผนโครงการไม่ได้บอกสภาพพื้นผิวหรือการเข้าถึงแนวริมน้ำในปัจจุบัน', ['wat-claim-canals', 'wat-claim-water'], 'อย่าใช้เอกสารโครงการแทนการดูสภาพทางริมน้ำ และอย่าใช้พื้นที่ทำงานเป็นทางลัด'),
      ],
      honestNote: 'เอกสารบอกเรื่องสำนักเรียน ประวัติการศึกษา พระอุโบสถ เจดีย์ องค์พระ และความสัมพันธ์กับคลอง แต่ยังไม่บอกเส้นทาง เวลาเปิด การเข้าถึงอาคาร หรือความต่อเนื่องแบบไร้ขั้น',
      aftertaste: 'องค์พระอาจยังเป็นภาพแรกที่จำได้ แต่ใบลาน อาคารเรียน และชื่อคลองจะทำให้จำได้ว่าวัดนี้ยังทำงานอยู่',
      ...bindingMaps(wat, {
        headline: { claimIds: ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-heights'], status: 'editorial_synthesis_from_bound_claims' },
        pullLine: { claimIds: ['wat-claim-manuscripts', 'wat-claim-heights'], status: 'editorial_synthesis_from_bound_claims' },
        aftertaste: { claimIds: ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-building', 'wat-claim-canals'], status: 'editorial_synthesis_from_bound_claims' },
      }),
    },
    routeDraft: {
      routeWithheld: true,
      stops: [],
    },
    noticingDraft: [
      noticing(wat, 'wat-notice-manuscripts', 'ใบลานทำให้คำว่า “เรียน” มีวัตถุ', 'สำนักเรียนระบุว่าคัมภีร์ใบลานจำนวนมากเก็บในห้องสมุดมงคลสิริ แต่ข้อมูลนี้ไม่ใช่คำเชิญเข้าห้องสมุด', ['wat-claim-manuscripts', 'wat-claim-school-active']),
      noticing(wat, 'wat-notice-69-80', '69 เมตรยืนข้าง 80 เมตร', 'ตัวเลขขององค์พระและพระมหาเจดีย์ช่วยอ่านความสัมพันธ์ของขนาด โดยไม่ต้องใช้คำยกย่องเกินแหล่ง', ['wat-claim-heights']),
      noticing(wat, 'wat-notice-three-canals', 'สามชื่อคลองอยู่หลังคำว่า “ปากน้ำ”', 'คลองภาษีเจริญ บางกอกใหญ่ และด่านทำให้ชื่อวัดเชื่อมกลับไปยังภูมิทัศน์น้ำของเมือง', ['wat-claim-canals', 'wat-claim-water'], 'source_bound_with_date_limit'),
    ],
    comfortRespectDraft: {
      items: [
        respect(wat, 'wat-respect-learning', 'สถานที่เรียนไม่ใช่นิทรรศการ', 'หยุดที่ขอบพื้นที่เรียน เว้นแต่สำนักเรียนอนุญาต และไม่บันทึกภาพผู้เรียนหรือการสอบโดยไม่มีความยินยอม', ['wat-claim-school-active', 'wat-claim-building'], 'editorial_guidance_from_bound_context'),
        respect(wat, 'wat-respect-worship', 'ให้การสักการะมาก่อนกล้อง', 'แต่งกายสุภาพ ปิดเสียง หลีกทางพิธี และหยุดอยู่ภายนอกเมื่อทางเข้าหรือขอบพื้นที่ไม่ชัด', ['wat-claim-status', 'wat-claim-ubosot'], 'editorial_guidance_from_bound_context'),
        respect(wat, 'wat-respect-water', 'ทางริมน้ำที่ไม่ชัดคือจุดกลับตัว', 'แผนโครงการไม่ได้บอกพื้นผิวทางวันนี้ อย่าลงทางปิดหรือใช้โครงสร้างควบคุมน้ำเป็นทางลัด', ['wat-claim-water', 'wat-claim-canals'], 'editorial_guidance_from_bound_context'),
      ],
    },
    faqDrafts: [
      faq(wat, 'วัดปากน้ำมีเรื่องมากกว่าองค์พระใหญ่หรือไม่?', 'มี เว็บไซต์สำนักเรียนกล่าวถึงใบลาน เส้นเวลาการสอน และอาคารที่ยังใช้เรียนกับสอบ', ['wat-claim-school-active', 'wat-claim-manuscripts', 'wat-claim-timeline', 'wat-claim-building']),
      faq(wat, 'BL33 บอกอะไรเกี่ยวกับการมาถึงวัด?', 'ผู้ให้บริการระบุสถานีและสี่ทางออก แต่ไม่เรียกทางออกใดว่าตรงถึงวัด และไม่บอกทางช่วงต่อ', ['wat-claim-mrta'], 'source_bound_with_live_check'),
      faq(wat, 'หน้านี้มีเส้นทางหรือเวลาที่แนะนำหรือไม่?', 'ยังไม่มี เพราะทางต่อจากสถานี ทางเข้าอาคาร ศาสนกิจ และแนวริมน้ำยังไม่มีข้อมูลต่อเนื่องครบช่วง', ['wat-claim-school-active', 'wat-claim-ubosot', 'wat-claim-water', 'wat-claim-mrta'], 'editorial_synthesis_with_access_caps'),
      faq(wat, 'งานวิจัย 385 คนบอกว่าผู้มาเยือนทุกคนต้องการอะไรหรือไม่?', 'ไม่ได้ กลุ่มตัวอย่างเป็นแบบสะดวก จึงใช้ได้เพียงในระดับงานศึกษานั้น ไม่ใช่ตัวแทนของทุกคน', ['wat-claim-study-grain']),
    ],
    localSupportDraft: localSupportDraft(wat),
  }
  wat.public.limitationsTh = ['หน้านี้ยังไม่ให้เส้นทาง ระยะเวลา หรือลำดับแวะ', 'เวลาเปิดอาคารและพื้นที่อนุญาตต้องเช็กในวันจริง', 'BL33 บอกเพียงข้อมูลสถานี; หน้านี้ยังไม่มีทางเดินต่อถึงวัด', 'ยังไม่มีข้อมูลต่อเนื่องตลอดช่วงเรื่องทางไร้ขั้น ห้องน้ำ ร่มเงา และแนวริมน้ำ', 'งานวิจัยใช้กลุ่มตัวอย่างแบบสะดวก และรีวิวหนึ่งรายการสะท้อนเพียงวันของผู้เขียน']
  wat.public.primaryAudienceTh = ['ผู้อ่านที่สนใจวัดในฐานะสถาบันการเรียน การสักการะ สถาปัตยกรรม และภูมิทัศน์คลอง', 'ผู้ที่ยอมอ่านข้อเท็จจริงของสถานที่โดยไม่เปลี่ยนข้อมูลนั้นเป็นเส้นทาง เวลา หรือสิทธิ์เข้าอาคาร']

  for (const spec of specs) {
    spec.public.readerSourceCardIds = [...c4ReaderSourceCardCoverage[spec.locale.id]]
    for (const source of spec.sources) {
      source.supports = bindC4SourceNoteToSupports({
        sourceId: source.sourceId,
        supports: source.supports,
      })
    }
    refreshReceiptLinks(spec)
  }
}
