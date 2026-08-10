import { c6EditorialTrials } from './wave-c6-editorial-trials.mjs'
import { c6NoticingEvidenceStatus, c6ReaderSurfaces } from './wave-c6-reader-surfaces.mjs'
import { applyC6QualityMaxSpec } from './wave-c6-quality-max-remediation.mjs'

const reopenedAt = '2026-08-10'
const RECEIPT_CONTRACT_VERSION = 'citywiki-research-attempt-receipt-contract-v1'
const sourceGroupById = new Map()

const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic,
  temporal, group, caps, supports, limitations, language = 'th', publishedDate = null,
  category = 'place_evidence', receiptOrigin = 'saved_opened_page_record',
}) => {
  sourceGroupById.set(id, group)
  return {
    sourceId: id,
    canonicalUrl: url,
    title,
    publisher,
    channel,
    grade,
    retrievedAt: reopenedAt,
    accessStatus: 'opened',
    canonicalPageOpened: true,
    authorityScope: authority,
    evidenceLocator: locator,
    geographicScope: geographic,
    temporalScope: temporal,
    independenceGroup: group,
    circularityRisk: 'none',
    claimCaps: caps,
    supports,
    limitations,
    language,
    publishedDate,
    sourceCategory: category,
    receiptOrigin,
  }
}

const direct = (sourceId, locator, role = 'direct') => ({
  sourceId,
  role,
  directness: role === 'context_only' ? 'indirect' : 'direct',
  locator,
})

const claim = ({ id, wording, type, support, grain, cap, risk = 'low', freshness = 'stable' }) => ({
  claimId: id,
  atomicClaim: wording,
  publicWording: wording,
  claimType: type,
  risk,
  support,
  independenceCount: new Set(support.map((row) => sourceGroupById.get(row.sourceId) || row.sourceId)).size,
  geographicGrain: grain,
  freshnessStatus: freshness,
  storyEvidenceStatus: 'supported_for_evidence_bound_public_wording',
  claimCap: cap,
  jsonPointers: ['/pending-public-projection'],
  status: 'publishable',
  publishable: true,
})

const candidate = ({ id, name, basket, sourceIds, lat, lon, storyUse, visitorUse, publishable = false, evidenceStatus = 'supported' }) => ({
  candidateId: id,
  name,
  candidateClass: 'evidence_node_non_route',
  basket,
  sourceIds,
  coordinates: {
    lat,
    lon,
    source: 'Research plotting point disclosed in the C6 reopen handoff; not a venue entrance, route stop, or public containment claim.',
    precision: 'research_evidence_node_not_venue_pin',
    status: 'checked_for_reference_boundary_containment',
  },
  selectedAnchor: false,
  experiencePrimitive: true,
  evidenceStatus,
  publishable,
  storyUse,
  visitorUse,
  risks: ['not_an_itinerary_anchor', 'current_conditions_unverified'],
  spilloverAllowed: false,
})

const sourceRound = (channel) => {
  if (['official_web', 'official_social', 'operator_or_owner', 'news'].includes(channel)) return 'R1'
  if (['academic_archive', 'community_web', 'reputable_editorial'].includes(channel)) return 'R2'
  if (channel === 'media_repository') return 'R4.5'
  return 'R3'
}

const strictAttempt = ({ roundId, query, channel, accessOutcome, resultRecords = [], outcome, platform }) => ({
  roundId,
  query,
  channel,
  attemptedAt: reopenedAt,
  executedAt: reopenedAt,
  accessOutcome,
  resultRecords,
  outcome,
  ...(platform ? { platform } : {}),
})

const resultLinks = ({ sourceId, candidates, claims }) => ({
  candidateIds: candidates.filter((row) => row.sourceIds.includes(sourceId)).map((row) => row.candidateId),
  claimIds: claims.filter((row) => row.support.some((support) => support.sourceId === sourceId)).map((row) => row.claimId),
})

const makeReceiptBundle = ({ localeId, sources, candidates, claims, receipts }) => ({
  receiptContractVersion: RECEIPT_CONTRACT_VERSION,
  strictReceiptRecovery: true,
  attempts: [
    ...sources.map((row) => strictAttempt({
      roundId: sourceRound(row.channel),
      query: row.canonicalUrl,
      channel: row.channel,
      accessOutcome: 'opened_results',
      resultRecords: [{
        resultUrl: row.canonicalUrl,
        finalUrl: row.canonicalUrl,
        disposition: 'selected_source',
        sourceId: row.sourceId,
        ...resultLinks({ sourceId: row.sourceId, candidates, claims }),
        title: row.title,
        publisher: row.publisher,
        evidenceLocator: row.evidenceLocator,
        independenceGroup: row.independenceGroup,
        receiptOrigin: row.receiptOrigin,
        verifiedAt: reopenedAt,
      }],
      outcome: `Reopened ${row.sourceId}; retained only the exact authority, place, date and claim caps recorded in its source row.`,
    })),
    ...receipts.map((row, receiptIndex) => strictAttempt({
      roundId: row.roundId || 'R3',
      query: row.query,
      channel: row.channel,
      platform: row.platform,
      accessOutcome: row.accessOutcome,
      resultRecords: (row.results || []).map((result, resultIndex) => ({
        resultId: `${localeId}-receipt-${String(receiptIndex + 1).padStart(2, '0')}-${String(resultIndex + 1).padStart(2, '0')}`,
        resultUrl: result.url,
        finalUrl: result.finalUrl || result.url,
        disposition: result.disposition,
        ...(result.sourceId ? { sourceId: result.sourceId } : {}),
        ...(result.rejectionReason ? { rejectionReason: result.rejectionReason } : {}),
        candidateIds: result.candidateIds || [],
        claimIds: result.claimIds || [],
        receiptOrigin: result.receiptOrigin || 'live_direct_open',
        verifiedAt: reopenedAt,
      })),
      outcome: row.outcome,
    })),
  ],
  legacyAttemptNotes: [{
    legacyAttemptId: `${localeId}-legacy-01`,
    roundId: 'R0',
    channel: 'official_web',
    query: 'Earlier aggregate discovery notes without retained per-result URLs',
    recordedAt: '2026-08-09',
    legacyAggregateCounts: { resultCount: 0, openedCount: 0, newCandidateCount: 0 },
    outcomeNote: 'Disclosed for provenance only; excluded from attempt, result, source, candidate, claim, adequacy and saturation counts.',
    status: 'legacy_unverifiable_excluded_from_strict_metrics',
    exclusionReason: 'Contract v1 forbids reconstructing result URLs or counts that were not retained.',
  }],
})

const platformReceipt = ({ label, platform, channel, accessOutcome = 'no_results', results = [], outcome }) => ({
  query: `"${label}" ${platform}`,
  channel,
  platform,
  accessOutcome,
  results,
  outcome,
})

const rejected = (url, disposition, rejectionReason) => ({ url, disposition, rejectionReason })

const standardPlatformReceipts = (label, overrides = {}) => [
  platformReceipt({ label, platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: overrides.google || 'No stable exact result URL was retained; no review, hour, route or coordinate claim is reconstructed.' }),
  platformReceipt({ label, platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'no_results', outcome: overrides.wongnai || 'No additional canonically opened exact result was retained beyond disclosed source rows; no ranking or operating claim is made.' }),
  platformReceipt({ label, platform: 'Michelin', channel: 'review_platform', accessOutcome: 'no_results', outcome: overrides.michelin || 'No exact result suitable for a factual place or operation claim was retained.' }),
  platformReceipt({ label, platform: 'Facebook', channel: 'official_social', accessOutcome: 'blocked_dynamic_or_login', outcome: overrides.facebook || 'Direct governance and currentness could not be validated in the research environment; snippets were excluded.' }),
  platformReceipt({ label, platform: 'Instagram', channel: 'public_social_ugc', accessOutcome: 'no_results', outcome: overrides.instagram || 'No canonically readable exact result suitable for factual support was found.' }),
  platformReceipt({ label, platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: overrides.tiktok || 'No canonically readable exact result suitable for factual support was found.' }),
  platformReceipt({ label, platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'no_results', outcome: overrides.youtube || 'No additional result was retained as factual support; video remains discovery or dated counter-signal only.' }),
]

const quality = ({ confidence = 'medium', strengthsTh, gaps, nextActionsTh }) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence,
  strengthsTh,
  gaps,
  nextActionsTh,
  indexedPublicationBlocked: true,
})

const commonReviewNotes = [
  'Internal evidence-bound draft only; no indexed publication or activation is authorised.',
  'The supplied reference geometry was used only for search and containment checks, never as an administrative, legal, cadastral or community-consensus fact.',
  'Contextual intelligence seeded questions only; generated rhythm, persona, daypart and causal stories were not promoted.',
  'Unknown current operation, crossings and end-to-end access remain unknown beside the claim they could change.',
  'No personal contact, private threshold or unconsented person is exposed.',
]

const makePrewriting = ({ prefix, truth, claims }) => {
  const editorial = c6EditorialTrials[prefix]
  if (!editorial) throw new Error(`${prefix}: C6 editorial trials missing`)
  const atoms = claims.slice(0, 6).map((row, index) => ({
    smallTrueThingId: `${prefix}-truth-${index + 1}`,
    text: row.publicWording,
    claimId: row.claimId,
    class: ['wayfinding_detail', 'institution_detail', 'dated_tension', 'ordinary_work', 'scope_boundary', 'respect_cue'][index],
    status: 'publishable_supported',
  }))
  const claimIds = new Set(claims.map((row) => row.claimId))
  if (editorial.storySpines.length < 3 || editorial.hookTrials.length !== 12) throw new Error(`${prefix}: editorial trial count mismatch`)
  for (const row of [...editorial.storySpines, ...editorial.hookTrials]) {
    if (!(row.supportingClaimIds || []).length || row.supportingClaimIds.some((claimId) => !claimIds.has(claimId))) throw new Error(`${prefix}: editorial trial has invalid evidence binding`)
  }
  if (new Set(editorial.hookTrials.map((row) => row.text.trim().toLocaleLowerCase('th-TH'))).size !== editorial.hookTrials.length) throw new Error(`${prefix}: duplicate editorial hook text`)
  if (editorial.hookTrials.some((row) => Number.isFinite(row.score))) throw new Error(`${prefix}: mechanical editorial score is forbidden`)
  return {
    placeTruth: {
      oneSentence: truth,
      strongestDetail: atoms[0].text,
      counterTruth: editorial.counterTruth,
      localAgency: editorial.localAgency,
    },
    readerContract: {
      primaryAudience: 'นักเดินทางอิสระแบบไม่ใช้รถที่ต้องการเข้าใจพื้นที่ก่อนตัดสินใจ',
      secondaryAudience: 'คนมีเวลาจำกัดหรือข้อจำกัดด้านการเดินที่ต้องรู้จุดเสี่ยงก่อนออกจากบ้าน',
      decisionPromise: 'ให้ตัวตน เหตุผลที่น่าสนใจ ความเหมาะและไม่เหมาะ พร้อมสิ่งที่ยังต้องตรวจ โดยไม่แต่งเส้นทาง',
      misfit: 'ไม่ใช่เช็กลิสต์ร้านดัง ไม่รับรองเวลาเปิด ความสะดวก หรือทางเดินต่อเนื่อง',
    },
    routeSpine: {
      thesis: 'withheld_until_arrival_crossing_return_and_current_operation_are_evidenced',
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'current access and end-to-end path evidence missing',
    },
    smallTrueThings: atoms,
    nonTransferableSentences: atoms.slice(0, 4).map((row) => row.text),
    storySpines: editorial.storySpines.map((row, index) => ({
      spineId: `${prefix}-spine-${index + 1}`,
      ...row,
    })),
    hookTrials: editorial.hookTrials.map((row, index) => ({ hookId: `${prefix}-hook-${index + 1}`, ...row })),
  }
}

const makeSourceModules = ({
  prefix, scopeNote, truthStatement, quickAnswer, goodFor, lessIdealFor, mainFriction,
  headline, pullLine, paragraphs, chapters, honestNote, aftertaste, claims,
  comfort, etiquette, faqs, routeTitle, routeMapNote, routeArrival, routeTiming,
}) => {
  const surface = c6ReaderSurfaces[prefix]
  if (!surface) throw new Error(`${prefix}: reader surface missing`)
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  if (claims.some((row) => !surface.noticingTitles[row.claimId]?.th || !surface.noticingTitles[row.claimId]?.en)) throw new Error(`${prefix}: natural noticing title missing`)
  const evidence = (claimIds) => {
    if (!Array.isArray(claimIds) || !claimIds.length || claimIds.some((claimId) => !claimById.has(claimId))) throw new Error(`${prefix}: invalid reader evidence refs`)
    return {
      claimIds: [...new Set(claimIds)],
      sourceIds: [...new Set(claimIds.flatMap((claimId) => claimById.get(claimId).support.map((row) => row.sourceId)))],
    }
  }
  const combineEvidence = (...rows) => ({
    claimIds: [...new Set(rows.flatMap((row) => row.claimIds))],
    sourceIds: [...new Set(rows.flatMap((row) => row.sourceIds))],
  })
  const bindingMaps = (bindings, status) => ({
    claimRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.claimIds])),
    sourceRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.sourceIds])),
    evidenceStatus: Object.fromEntries(Object.keys(bindings).map((field) => [field, status])),
  })
  const scopeEvidence = evidence(surface.evidenceRefs.scopeNote)
  const truthEvidence = evidence(surface.evidenceRefs.truthStatement)
  const quickEvidence = evidence(surface.evidenceRefs.quickAnswer)
  const goodForEvidence = evidence(surface.evidenceRefs.goodFor)
  const lessIdealForEvidence = evidence(surface.evidenceRefs.lessIdealFor)
  const mainFrictionEvidence = evidence(surface.evidenceRefs.mainFriction)
  const scopeBinding = bindingMaps({ scopeNote: scopeEvidence }, 'editorial_synthesis_from_bound_claims')
  const identityBinding = bindingMaps({
    truthStatement: truthEvidence,
    quickAnswer: quickEvidence,
  }, 'editorial_synthesis_from_bound_claims')
  const decisionBinding = bindingMaps({
    goodFor: goodForEvidence,
    lessIdealFor: lessIdealForEvidence,
    mainFriction: mainFrictionEvidence,
  }, 'editorial_allowance_from_supported_scope_not_field_timed')
  const storyBinding = bindingMaps({
    headline: truthEvidence,
    pullLine: combineEvidence(truthEvidence, goodForEvidence),
    honestNote: mainFrictionEvidence,
    aftertaste: combineEvidence(truthEvidence, quickEvidence),
  }, 'editorial_synthesis_from_bound_claims')
  const routeBinding = bindingMaps({
    title: mainFrictionEvidence,
    mapNote: scopeEvidence,
    arrival: combineEvidence(scopeEvidence, mainFrictionEvidence),
    timing: mainFrictionEvidence,
    friction: mainFrictionEvidence,
  }, 'withheld')
  return {
  evidenceBindingContractVersion: 'citywiki-reader-decision-evidence-binding-v1',
  scopeNote,
  ...scopeBinding,
  identity: {
    truthStatement,
    quickAnswer,
    ...identityBinding,
  },
  decision: {
    goodFor,
    lessIdealFor,
    recommendedDuration: null,
    mainFriction,
    ...decisionBinding,
  },
  story: { headline, pullLine, paragraphs, chapters, honestNote, aftertaste, ...storyBinding },
  routeDraft: {
    routeWithheld: true,
    title: routeTitle,
    mapNote: routeMapNote,
    arrival: routeArrival,
    timing: routeTiming,
    friction: mainFriction,
    stops: [],
    steps: chapters.map((row) => ({ text: row.body, sourceIds: row.sourceIds })),
    ...routeBinding,
  },
  noticingDraft: claims.map((row) => ({
    noticingId: `${prefix}-noticing-${row.claimId.split('-claim-')[1]}`,
    title: surface.noticingTitles[row.claimId]?.th,
    detail: row.publicWording,
    claimIds: [row.claimId],
    sourceIds: row.support.map((support) => support.sourceId),
    evidenceStatus: c6NoticingEvidenceStatus(row.claimId),
  })),
  comfortRespectDraft: {
    comfort,
    etiquette,
    items: surface.respect.map((row, index) => ({
      respectId: `${prefix}-respect-${index + 1}`,
      title: row.titleTh,
      note: row.noteTh,
      ...evidence(row.claimIds),
      guidanceStatus: 'editorial_guidance_from_bound_context',
    })),
  },
  faqDrafts: faqs,
  }
}

const sourceGap = (code, descriptionTh, riskTh, neededEvidenceTh, severity = 'high') => ({
  code,
  severity,
  status: 'open',
  descriptionTh,
  riskTh,
  neededEvidenceTh,
})

const makeResearchSpec = ({
  locale, aliases, semanticFeature, sameNameConfusions, entityStatus, entityEvidence,
  sources, candidates, claims, conflicts, prewriting, failedGateCodes, documentedDowngrades,
  unresolvedGaps, boundaryIssues, mediaNote, reviewNotes, publicData, receipts,
}) => ({
  normal: true,
  locale,
  aliases,
  semanticFeature,
  sameNameConfusions,
  entityStatus,
  entityEvidence,
  sources,
  ...makeReceiptBundle({ localeId: locale.id, sources, candidates, claims, receipts }),
  candidates,
  claims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts,
  media: [],
  prewriting,
  recommendedOutputType: 'source_limited_planning_draft',
  failedGateCodes,
  documentedDowngrades,
  unresolvedGaps,
  saturationReason: 'Exact canonical results were reopened and linked at result level, but saturation is not claimed; unresolved current and physical conditions require operator confirmation and direct observation.',
  boundaryIssues,
  mediaNote,
  reviewNotes: [...commonReviewNotes, ...reviewNotes],
  public: publicData,
})

export const specs = []

// ---------------------------------------------------------------------------
// Tha Pra — source-limited story, with route and duration deliberately withheld.
// ---------------------------------------------------------------------------

const thaId = 'd60c3fef-11aa-4fc6-9c30-137ba2493bfe'
const thaSources = [
  source({ id: 'tha-src-bem-station', url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&lang=th', title: 'ข้อมูลสถานีรถไฟฟ้าสายสีน้ำเงิน — ท่าพระ BL01', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'station identity, exit orientation and station-installed facilities', locator: 'BL01 panel: exits 1, 2A, 2B, 3 and 4; escalator/lift/ramp rows', geographic: 'Tha Phra BL01 station access points only', temporal: 'live operator page reopened 2026-08-10; onward conditions remain volatile', group: 'bem_blue_line_operator', caps: ['station_identity', 'exit_orientation', 'station_facilities'], supports: ['named exit sides', 'station-installed escalators, lifts and ramps'], limitations: ['not end-to-end pavement, crossing, market or temple access'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'tha-src-bem-temple', url: 'https://metro.bemplc.co.th/Popular-Place-Detail?pid=128', title: 'วัดท่าพระ', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'operator-stated distance lead and attributed place account', locator: 'distance paragraph from exit 1 and attributed temple narrative', geographic: 'Wat Tha Phra as described from BL01 exit 1', temporal: 'live page reopened 2026-08-10; worship access and path continuity unverified', group: 'bem_blue_line_operator', caps: ['operator_stated_approximate_distance', 'attributed_temple_account'], supports: ['approximately 500-metre lead from exit 1'], limitations: ['not current worship hours, continuous accessible path or photography permission'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'tha-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon/11050', title: 'โครงการรถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'rail authority line and station inventory', locator: 'Blue Line station list including BL01 Tha Phra', geographic: 'Blue Line system and named station', temporal: 'authority page reopened 2026-08-10', group: 'mrta_blue_line_authority', caps: ['station_inventory'], supports: ['BL01 station identity'], limitations: ['not a last-mile route or accessibility audit'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'tha-src-bma-factsheet', url: 'https://webportal.bangkok.go.th/public/user_files_editor/67/ita/2568/oit/O2/phanarea68.pdf', title: 'ข้อมูลพื้นที่เขตบางกอกใหญ่ ประจำปี 2568', publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated district and khwaeng factsheet', locator: 'district/khwaeng tables in the 2025 factsheet', geographic: 'Bangkok Yai district grain', temporal: '2025 administrative factsheet', group: 'bma_bangkok_yai_district', caps: ['dated_district_context'], supports: ['district-grain context'], limitations: ['does not define the reader-facing story area or a route'] }),
  source({ id: 'tha-src-police', url: 'https://www.thaprapolice.org/?catid=32%3Aita68&id=244%3A9-1-02-%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3-%E0%B8%AD%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%B2%E0%B8%81%E0%B8%B3%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%9C%E0%B8%B4%E0%B8%94%E0%B8%8A%E0%B8%AD%E0%B8%9A&view=article', title: 'ข้อมูลพื้นที่รับผิดชอบ สน.ท่าพระ', publisher: 'สถานีตำรวจนครบาลท่าพระ', channel: 'official_web', grade: 'A', authority: 'dated jurisdiction page and important-place list', locator: 'important-place list and April 2025 population context', geographic: 'police jurisdiction, not the CityWiki story area', temporal: 'April 2025 context', group: 'tha_phra_metropolitan_police', caps: ['dated_named_place_context'], supports: ['MRT Tha Phra, Wat Tha Phra and Wat Pradu Chimphli named as important places'], limitations: ['not a tourism endorsement or present route condition'] }),
  source({ id: 'tha-src-bma-luangpho-event', url: 'https://webportal.bangkok.go.th/bangkokyai/page/sub/1471/%E0%B9%88%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C-%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%95%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%86/0/info/284788/-%E0%B8%9C%E0%B8%AD.%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%AD%E0%B8%81%E0%B9%83%E0%B8%AB%E0%B8%8D%E0%B9%88%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B8%AA%E0%B8%B7%E0%B8%9A%E0%B8%AA%E0%B8%B2%E0%B8%99%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%9E%E0%B8%93%E0%B8%B5%E0%B8%99%E0%B8%A1%E0%B8%B1%E0%B8%AA%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%B4%E0%B8%94%E0%B8%97%E0%B8%AD%E0%B8%87%E0%B9%81%E0%B8%AB%E0%B9%88%E0%B8%9C%E0%B9%89%E0%B8%B2%E0%B9%84%E0%B8%95%E0%B8%A3%E0%B8%96%E0%B8%A7%E0%B8%B2%E0%B8%A2%E0%B8%AB%E0%B8%A5%E0%B8%A7%E0%B8%87%E0%B8%9E%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%81%E0%B8%A9%E0%B8%A3', title: 'ผอ.เขตบางกอกใหญ่ร่วมสืบสานประเพณีนมัสการปิดทอง แห่ผ้าไตรถวายหลวงพ่อเกษร', publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official dated event title and publication date', locator: 'page heading and publication date: Friday 15 April 2022; worship, gold-leaf and robe-procession event for Luang Pho Kesorn', geographic: 'Bangkok Yai district event associated with Luang Pho Kesorn; no route or site-boundary claim', temporal: 'single event dated 15 April 2022; page reopened live 2026-08-10', group: 'bma_bangkok_yai_district', caps: ['dated_event_title_and_date'], supports: ['one dated worship, gold-leaf and robe-procession event for Luang Pho Kesorn'], limitations: ['not a recurring programme, current ceremony schedule, temple opening, route, access permission or broad Bangkok Yai tradition claim'], publishedDate: '2022-04-15', receiptOrigin: 'live_direct_open' }),
  source({ id: 'tha-src-bma-monitor', url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?ID=60583&r=site%2Fprojectview', title: 'กิจกรรมสิ่งแวดล้อมและศาสนาในเขตบางกอกใหญ่', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal activity record', locator: 'project/activity page ID 60583', geographic: 'district activity grain', temporal: '2026 activity record only', group: 'bma_policy_monitor', caps: ['dated_activity_only'], supports: ['dated municipal activity context'], limitations: ['not a recurring visitor programme or everyday rhythm'] }),
  source({ id: 'tha-src-wongnai-index', url: 'https://www.wongnai.com/restaurants?domain=1&page.number=1&page.size=10&regions=84&rerank=false', title: 'ร้านอาหารในย่านท่าพระ', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'commercial discovery pool and dated counter-signal only', locator: 'region 84 result index', geographic: 'broad platform-defined Tha Phra area', temporal: 'page as opened; ranking and operation volatile', group: 'wongnai_tha_phra_discovery', caps: ['discovery_only'], supports: ['candidate discovery'], limitations: ['not quality, current operation, route or exact containment'] }),
  source({ id: 'tha-src-wongnai-mall', url: 'https://www.wongnai.com/places/the-mall-thapra', title: 'The Mall Tha Phra', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'broad commercial-cluster discovery only', locator: 'canonical place index', geographic: 'one commercial cluster', temporal: 'page as opened; current services unverified', group: 'wongnai_the_mall_tha_phra', caps: ['discovery_only'], supports: ['commercial cluster lead'], limitations: ['cannot substitute for the station/intersection story'] }),
  source({ id: 'tha-src-commons-file', url: 'https://commons.wikimedia.org/wiki/File%3AMRT_Blue_Line_Thaphra_Station_%281%29.jpg', title: 'MRT Blue Line Thaphra Station (1).jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights and capture metadata only', locator: 'file metadata: creator, 13 April 2022, 6000×4000, CC BY-SA 4.0', geographic: 'station subject; no usable camera coordinate', temporal: 'captured 13 April 2022', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['rights-review candidate'], limitations: ['direct original, exact camera location, privacy and story fit incomplete'] }),
]
const thaClaims = [
  claim({ id: 'tha-claim-exits', wording: 'หน้าสถานีของ BEM แยกท่าพระเป็นห้าทางออก โดยทางออก 1, 2A, 2B, 3 และ 4 ชี้ไปคนละฝั่งของถนนและคนละกลุ่มสถานที่', type: 'station_wayfinding', support: [direct('tha-src-bem-station', 'BL01 exit list')], grain: 'BL01_station_exits', cap: 'named exit orientation only' }),
  claim({ id: 'tha-claim-facilities', wording: 'BEM ระบุบันไดเลื่อนที่ทางออก 1, 2B, 3 และ 4 และระบุลิฟต์กับทางลาดที่ทางออก 1, 3 และ 4; ข้อมูลนี้จบที่อุปกรณ์ของสถานี ไม่ได้ยืนยันทางเท้าต่อเนื่อง', type: 'station_access_cap', risk: 'high', support: [direct('tha-src-bem-station', 'BL01 facilities rows')], grain: 'station_installed_facilities', cap: 'station only; no end-to-end accessibility', freshness: 'current' }),
  claim({ id: 'tha-claim-temple-distance', wording: 'หน้าสถานที่ยอดนิยมของ BEM อธิบายว่าวัดท่าพระอยู่ห่างทางออก 1 ประมาณ 500 เมตร แต่ไม่ได้รับรองผิวทาง ทางข้าม เวลาเปิด หรือสิทธิ์ถ่ายภาพพิธี', type: 'operator_distance_with_cap', risk: 'high', support: [direct('tha-src-bem-temple', 'approximately 500 m from exit 1')], grain: 'operator_described_station_to_temple_lead', cap: 'distance lead only; practical and worship conditions unknown', freshness: 'current' }),
  claim({ id: 'tha-claim-police-list', wording: 'หน้าของสถานีตำรวจนครบาลท่าพระลงวันที่บริบทประชากรเดือนเมษายน 2568 และเรียก MRT ท่าพระ วัดท่าพระ และวัดประดู่ฉิมพลีว่าเป็นสถานที่สำคัญในเขตรับผิดชอบ ไม่ใช่คำรับรองเส้นทางท่องเที่ยว', type: 'dated_official_place_context', support: [direct('tha-src-police', 'important-place list and April 2025 context')], grain: 'police_jurisdiction', cap: 'dated place naming; no route endorsement', freshness: 'dated' }),
  claim({ id: 'tha-claim-luangpho-event', wording: 'ข่าวสำนักงานเขตบางกอกใหญ่วันที่ 15 เมษายน 2565 บันทึกงานนมัสการ ปิดทอง และแห่ผ้าไตรถวายหลวงพ่อเกษรตามวันนั้น เหตุการณ์ชิ้นนี้ไม่ใช่ตารางพิธีประจำวันหรือสิทธิ์เข้าวัด', type: 'dated_official_event', support: [direct('tha-src-bma-luangpho-event', 'page heading and publication date')], grain: 'single_bangkok_yai_district_event', cap: 'event title and date only; no recurrence, opening or access promise', freshness: 'dated' }),
  claim({ id: 'tha-claim-decision', wording: 'หลักฐานที่เปิดตรวจแล้วทำให้ท่าพระอ่านได้ในฐานะจุดเลือกฝั่งก่อนลง มากกว่าจะเป็นคำเชิญให้เดินเก็บตลาด วัด สำนักงานเขต และศูนย์การค้าในคราวเดียว', type: 'evidence_bound_story_synthesis', support: [direct('tha-src-bem-station', 'exit list', 'synthesis'), direct('tha-src-mrta', 'BL01 station inventory', 'context_only'), direct('tha-src-wongnai-mall', 'commercial-cluster discovery', 'context_only')], grain: 'station_decision_frame', cap: 'editorial synthesis; no itinerary' }),
]
const thaCandidates = Array.from({ length: 12 }, (_, index) => {
  const sourceIds = [["tha-src-bem-station"], ["tha-src-bem-station"], ["tha-src-bem-temple"], ["tha-src-mrta"], ["tha-src-police"], ["tha-src-bma-luangpho-event"], ["tha-src-bma-factsheet"], ["tha-src-bma-monitor"], ["tha-src-wongnai-index"], ["tha-src-wongnai-mall"], ["tha-src-commons-file"], ["tha-src-bem-station", "tha-src-mrta"]][index]
  return candidate({ id: `tha-cand-${index + 1}`, name: ['BL01 orientation panel', 'station-facility boundary', 'Wat Tha Phra distance lead', 'authority station identity', 'dated important-place list', 'dated Luang Pho Kesorn event', 'district-grain context', 'dated activity layer', 'restaurant discovery pool', 'commercial-cluster counterweight', 'unresolved station image', 'choose-side story decision'][index], basket: ['orientation', 'access', 'worship', 'authority', 'civic', 'dated_event', 'administration', 'dated_activity', 'food_discovery', 'commerce', 'media', 'story_synthesis'][index], sourceIds, lat: 13.729381, lon: 100.474211, storyUse: 'Evidence node for source-bounded storytelling; not a stop.', visitorUse: 'No visit recommendation until crossings and current operation are checked.' })
})
const thaPrewriting = makePrewriting({ prefix: 'tha', truth: 'ท่าพระเป็นจุดที่ต้องเลือกฝั่งก่อนลง', claims: thaClaims })
const thaChapters = [
  { chapterId: 'tha-scene-sign', kicker: 'ป้ายก่อนพื้นถนน', title: 'ห้าทางออกคือห้าการตัดสินใจ', body: `${thaClaims[0].publicWording} ${thaClaims[1].publicWording}`, sourceIds: ['tha-src-bem-station'], respectNote: 'อย่าหยุดขวางการขึ้นลงเพื่ออ่านป้ายหรือถ่ายภาพ' },
  { chapterId: 'tha-scene-temple', kicker: 'ระยะไม่เท่ากับทาง', title: 'ห้าร้อยเมตรยังมีคำถาม', body: `${thaClaims[2].publicWording} ${thaClaims[3].publicWording}`, sourceIds: ['tha-src-bem-temple', 'tha-src-police'], respectNote: 'ให้พิธี ผู้สักการะ และป้ายปัจจุบันกำหนดระยะของผู้มาเยือน' },
  { chapterId: 'tha-scene-memory', kicker: 'วันพิธีไม่ใช่ทุกวัน', title: 'เก็บงานตามวันไว้กับวันที่', body: `${thaClaims[4].publicWording} ${thaClaims[5].publicWording}`, sourceIds: ['tha-src-bma-luangpho-event', 'tha-src-bem-station', 'tha-src-mrta', 'tha-src-wongnai-mall'] },
]
const thaModules = makeSourceModules({
  prefix: 'tha',
  scopeNote: 'ฉบับนี้อ่านสถานีและจุดตัดท่าพระจากป้ายทางออกกับสถาบันที่แหล่งตรงเอ่ยชื่อ ไม่ถือว่าเส้นบนแผนที่เป็นเขตชุมชน',
  truthStatement: 'เสน่ห์ของท่าพระเริ่มจากการเลือกฝั่งให้ถูก ไม่ใช่จากการพยายามเก็บทุกชื่อบนป้าย',
  quickAnswer: 'เหมาะกับคนไม่ใช้รถที่ยอมเลือกเพียงหนึ่งฝั่งหลังตรวจทางข้ามและทางกลับ; ยังไม่เหมาะกับผู้ที่ต้องการทางไร้ขั้นต่อเนื่องหรือกำหนดเวลาแน่นอน',
  goodFor: 'ผู้อ่านที่สนใจการออกแบบสถานี การตัดสินใจที่จุดตัด และความสัมพันธ์ระหว่างราง วัด ตลาด และบริการเมือง',
  lessIdealFor: 'ผู้ใช้รถเข็นหรือเดินช้าที่ต้องการทางต่อเนื่อง คนที่ไม่สะดวกตรวจสภาพจริง และผู้ที่หวังเดินครบทุกฝั่งในครั้งเดียว',
  mainFriction: 'อุปกรณ์ในสถานีไม่ตอบเรื่องทางเท้า ทางข้าม ร่มเงา ที่นั่ง ห้องน้ำ เวลาเปิด และทางกลับหลังออกจากสถานี',
  headline: 'ก่อนลงท่าพระ ให้ป้ายถามเราก่อนว่าจะไปฝั่งไหน',
  pullLine: 'สถานีหนึ่งแห่งไม่ได้ย่อเมืองให้เดินง่าย แต่มันช่วยให้เราไม่หลงคิดว่าทุกชื่ออยู่ในทริปเดียวกัน',
  paragraphs: [
    'ท่าพระชวนให้ชะลออยู่หน้าป้าย ห้าทางออกทำให้คำถามแรกไม่ใช่จะเก็บอะไร แต่คือวันนี้ควรเลือกฝั่งไหน อุปกรณ์ที่สถานีมีช่วยตัดสินใจได้เพียงถึงประตู ไม่ได้ต่อทางให้เสร็จนอกสถานี',
    'ฝั่งวัดมีระยะประมาณห้าร้อยเมตรเป็นเบาะแส ไม่ใช่คำสัญญาเรื่องผิวทาง ทางเข้า หรือพิธี คนมีเวลาน้อยควรเลือกหนึ่งคำถาม ส่วนคนที่ต้องพึ่งทางเรียบควรรอผลสำรวจทางข้ามและทางกลับ',
    'ข่าวงานหลวงพ่อเกษรวันที่ 15 เมษายน 2565 เติมจังหวะพิธีหนึ่งวัน แต่ไม่เปลี่ยนเป็นตารางสำหรับวันนี้ หน้านี้จึงเล่าตัวตน ความเหมาะ และสิ่งที่ยังไม่ทราบ โดยไม่กำหนดเวลา ไม่เรียงจุดแวะ และไม่ชวนออกเดินก่อนรู้ทางข้าม ผู้อ่านยังได้เห็นว่าการหยุดเลือกหนึ่งฝั่งก็เป็นวิธีอ่านเมืองที่ลึกพอได้',
  ],
  chapters: thaChapters,
  honestNote: 'ยังไม่มีการสำรวจทางข้าม ผิวทาง ทางลาดนอกสถานี ที่นั่ง ร่มเงา ห้องน้ำ เวลาเปิด และการกลับหลังมืดแบบต้นทางถึงปลายทาง',
  aftertaste: 'ท่าพระน่าจดจำได้ด้วยการเลือกให้พอดี—ไม่ใช่ด้วยการฝืนทำทุกฝั่งให้เป็นทริปเดียว',
  claims: thaClaims,
  comfort: ['ตรวจลิฟต์และทางออกจริงก่อนลง', 'ตัดแผนทันทีเมื่อทางข้ามหรือผิวทางไม่เหมาะ'],
  etiquette: ['ไม่ขวางทางขึ้นลงของผู้โดยสาร', 'พิธีและผู้สักการะมาก่อนภาพ', 'ไม่ใช้รายชื่อบนป้ายแทนคำอนุญาตเข้า'],
  faqs: [
    { q: 'ทางออกไหนมีลิฟต์?', a: 'BEM ระบุลิฟต์และทางลาดที่ทางออก 1, 3 และ 4 แต่ต้องตรวจสถานะจริงและทางต่อหลังสถานี' },
    { q: 'เดินจากทางออก 1 ไปวัดท่าพระได้เลยไหม?', a: 'ผู้ให้บริการระบุระยะประมาณ 500 เมตร แต่ฉบับนี้ยังไม่มีหลักฐานครบเรื่องทางข้าม ผิวทาง เวลา และการเข้าวัด' },
    { q: 'ทำไมไม่มีเส้นทาง?', a: 'เพราะข้อมูลสถานียังไม่ยืนยันทางจริงจากต้นทางถึงปลายทาง การเว้นเส้นทางจึงซื่อสัตย์กว่าการวาดให้ครบ' },
    { q: 'มีภาพใช้ได้หรือยัง?', a: 'พบไฟล์ที่ระบุผู้สร้าง สัญญาอนุญาต วันที่และขนาด แต่ยังขาด direct original จุดกล้อง และการทบทวนภาพกับเรื่อง จึงคงเป็นช่องว่างสื่อ' },
  ],
  routeTitle: 'ท่าพระยังไม่เป็นเส้น—ให้การเลือกฝั่งมาก่อน',
  routeMapNote: 'ป้าย BL01 ช่วยแยกทิศ แต่จุดที่วางไว้ไม่ยืนยันทางเท้าหรือสิทธิ์เข้าตามชื่อบนป้าย',
  routeArrival: 'ยังไม่เลือกทางมาถึงจนกว่าจะตรวจทางออกหนึ่งฝั่งพร้อมทางข้ามและทางกลับจริง',
  routeTiming: 'ยังไม่ให้เวลาเที่ยว เพราะวัด ตลาด พิธี และสภาพทางเปลี่ยนคนละจังหวะ',
})
specs.push(makeResearchSpec({
  locale: { id: thaId, rank: 21, slug: 'tha-pra', nameTh: 'ท่าพระ', nameEn: 'Tha Pra' },
  aliases: ['ท่าพระ', 'Tha Phra', 'Tha Pra BL01'],
  semanticFeature: 'station-and-intersection decision point whose reader value lies in choosing a side before descending',
  sameNameConfusions: ['The station, road junction, district grain, temple and mall are different entities.', 'Station-installed access equipment is not end-to-end access.'],
  entityStatus: 'resolved_station_intersection_story_route_withheld',
  entityEvidence: ['tha-src-bem-station', 'tha-src-mrta', 'tha-src-police'],
  sources: thaSources, candidates: thaCandidates, claims: thaClaims,
  conflicts: [{ conflictId: 'tha-conflict-station-vs-last-mile', topic: 'station facilities versus onward access', positions: [{ sourceIds: ['tha-src-bem-station'], statement: 'BEM lists equipment at named exits.' }, { sourceIds: ['tha-src-bem-temple'], statement: 'BEM gives an approximate distance but no continuous-path proof.' }], resolution: 'Publish station facts and withhold the route.', status: 'resolved_by_geographic_grain_cap' }],
  prewriting: thaPrewriting,
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'END_TO_END_PATH_UNVERIFIED', 'CROSSINGS_UNVERIFIED', 'CURRENT_OPENING_UNVERIFIED', 'MEDIA_GAP'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no end-to-end access claim', 'no hero'],
  unresolvedGaps: ['crosswalk phase and refuge', 'continuous clear path and curb ramps', 'shade, seating and toilets', 'temple threshold and current hours', 'market hours and safe return after dark', 'exact reusable hero with direct original and location proof'],
  boundaryIssues: ['The supplied line contains the station research point but does not define an administrative or lived neighbourhood boundary.'],
  mediaNote: 'media_gap: the station file has creator, licence, capture date and dimensions, but direct-original verification, camera location, privacy and story fit are incomplete; no hero is selected.',
  reviewNotes: ['Preserve the choose-a-side story.', 'Do not turn named exits into one walk.', 'Keep worship and station facts at their own grains.'],
  receipts: [
    ...standardPlatformReceipts('ท่าพระ Tha Phra', { wongnai: 'The exact area and mall pages are already retained as discovery-only sources; no ranking, operation or route is promoted.', facebook: 'Exact Facebook searches did not expose a canonically readable, clearly governed current community/operator page.' }),
    platformReceipt({ label: 'ท่าพระ station image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AMRT_Blue_Line_Thaphra_Station_%281%29.jpg', 'rejected_rights_or_privacy', 'Exact file rights metadata was inspected, but direct-original verification, camera location, privacy and story fit are incomplete.')], outcome: 'Media diligence retained the gap rather than selecting a weak hero.' }),
  ],
  publicData: {
    primaryAudienceTh: ['นักเดินทางอิสระแบบไม่ใช้รถที่อยากเข้าใจจุดตัดท่าพระก่อนเลือกฝั่ง', 'คนมีเวลาจำกัดหรือข้อจำกัดการเดินที่ต้องรู้ว่าสถานีพิสูจน์อะไรและไม่พิสูจน์อะไร'],
    mappedClaimIds: thaClaims.map((row) => row.claimId),
    routeCandidateIds: [],
    modules: thaModules,
    limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะทางข้ามและทางต่อยังไม่ทราบ', 'อุปกรณ์ของสถานีไม่ได้บอกทางไร้ขั้นต่อเนื่อง', 'ข่าวพิธีวันที่ 15 เมษายน 2565 ไม่ได้บอกเวลาเปิดวัดหรือตารางวันนี้'],
    quality: quality({ confidence: 'medium', strengthsTh: ['ตัวตนเริ่มจากป้ายทางออกที่เปิดย้อนดูได้', 'แยกสถานี วัด เขตตำรวจ ข่าวงานตามวัน และศูนย์การค้าตามหน้าที่ของแต่ละแหล่ง', 'บอก fit และ misfit โดยไม่แต่งเส้นทาง'], gaps: [sourceGap('crossings', 'ยังไม่ทราบทางข้ามและผิวทางแต่ละฝั่ง', 'อาจทำให้คำแนะนำใช้ไม่ได้กับคนเดินช้าหรือใช้รถเข็น', 'สำรวจทางออกถึงจุดกลับพร้อมภาพป้ายและผิวทาง'), sourceGap('current_access', 'เวลาเปิด สิทธิ์เข้าวัด ตลาด และพิธีปัจจุบันยังไม่ทราบ', 'อาจพาคนไปผิดเวลาและรบกวนการใช้งานจริง', 'หน้าผู้ดูแลปัจจุบันและการทบทวนวันสำรวจ'), sourceGap('media', 'ยังไม่มีภาพที่ผ่านสิทธิ์ ตำแหน่ง ความเป็นส่วนตัว และเรื่องพร้อมกัน', 'ภาพอาจบอกสถานที่ผิดหรือสัญญาสภาพปัจจุบันเกินจริง', 'ไฟล์ตรงพร้อม direct original และจุดกล้อง')], nextActionsTh: ['สำรวจทางข้ามและทางกลับแต่ละฝั่ง', 'ทบทวนเวลาและทางเข้ากับผู้ดูแล', 'ทบทวนภาพกับบรรณาธิการคนละคนก่อนยกระดับ'] }),
  },
}))

// ---------------------------------------------------------------------------
// Banthat Thong — source-limited story about appetite, work and city costs.
// ---------------------------------------------------------------------------

const bttId = '9d4e1da3-399c-4be3-a49e-60291297a750'
const bttSources = [
  source({ id: 'btt-src-bma-footpath', url: 'https://webportal.bangkok.go.th/pathumwan/page/sub/2371/%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1/10/info/447387/%E0%B8%A5%E0%B8%87%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%9A%E0%B8%B5%E0%B8%A2%E0%B8%9A%E0%B8%9F%E0%B8%B8%E0%B8%95%E0%B8%9A%E0%B8%B2%E0%B8%97-%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%97%E0%B9%89%E0%B8%B2-%E0%B8%96%E0%B8%99%E0%B8%9A%E0%B8%A3%E0%B8%A3%E0%B8%97%E0%B8%B1%E0%B8%94%E0%B8%97%E0%B8%AD%E0%B8%87%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%96%E0%B8%99%E0%B8%88%E0%B8%A3%E0%B8%B1%E0%B8%AA%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%87', title: 'จัดระเบียบฟุตบาทถนนบรรทัดทองและถนนจรัสเมือง', publisher: 'สำนักงานเขตปทุมวัน กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal enforcement and pedestrian/environmental management', locator: 'instructions on building lines, walking obstruction, motorcycles/objects and wastewater', geographic: 'named Banthat Thong and Charat Mueang road sections', temporal: 'dated enforcement record; not current block-by-block condition', group: 'bma_pathum_wan_district', caps: ['dated_enforcement'], supports: ['documented pedestrian and wastewater management work'], limitations: ['does not prove every block is currently clear'] }),
  source({ id: 'btt-src-bma-reorder', url: 'https://webportal.bangkok.go.th/pathumwan/page/sub/2371/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%9A%E0%B9%89%E0%B8%B2%E0%B8%99_Bangkok-PORTAL.pdf/5/info/454484/%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%9A%E0%B8%B5%E0%B8%A2%E0%B8%9A%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%9A%E0%B8%A3%E0%B8%A3%E0%B8%97%E0%B8%B1%E0%B8%94%E0%B8%97%E0%B8%AD%E0%B8%87-D-DAY-%E0%B9%80%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B9%8C%E0%B8%97%E0%B8%B5%E0%B9%88-15-%E0%B8%A1%E0%B8%B5%E0%B8%99%E0%B8%B2%E0%B8%84%E0%B8%A1-2568-%E0%B8%82%E0%B8%AD%E0%B8%82%E0%B8%AD%E0%B8%9A%E0%B8%84%E0%B8%B8%E0%B8%93%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%81%E0%B8%AD%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%97%E0%B8%B8%E0%B8%81%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B9%89%E0%B8%B2%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B9%83%E0%B8%AB%E0%B9%89%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B8%A1%E0%B8%B7%E0%B8%AD', title: 'จัดระเบียบถนนบรรทัดทอง D-DAY 15 มีนาคม 2568', publisher: 'สำนักงานเขตปทุมวัน กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated enforcement milestone', locator: 'page title and cooperation notice', geographic: 'Banthat Thong Road', temporal: '15 March 2025 only', group: 'bma_pathum_wan_district', caps: ['dated_enforcement_milestone'], supports: ['dated reordering action'], limitations: ['not present-day continuous access'] }),
  source({ id: 'btt-src-chula-brand', url: 'https://www.chula.ac.th/news/248680/', title: 'กิจกรรมพัฒนา Place Branding ย่านบรรทัดทอง', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'dated owner/institution programme and participant names', locator: '9 July 2025 workshop description', geographic: 'PMCU/Chula-framed Banthat Thong area', temporal: '9 July 2025 event', group: 'chula_pmcu_owner_origin', caps: ['dated_owner_programme'], supports: ['work with food-business partners and tenants on place branding'], limitations: ['not independent evidence of evenly shared benefits'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'btt-src-chula-living', url: 'https://www.chula.ac.th/news/260122/', title: 'PMCU Living Legend', publisher: 'จุฬาลงกรณ์มหาวิทยาลัย', channel: 'operator_or_owner', grade: 'A', authority: 'dated owner programme and named-tenant participation', locator: '12 September 2025 programme page', geographic: 'owner-framed Banthat Thong programme', temporal: '12 September 2025 only', group: 'chula_pmcu_owner_origin', caps: ['dated_owner_programme'], supports: ['named-tenant participation'], limitations: ['not current operation or community consensus'] }),
  source({ id: 'btt-src-moc', url: 'https://www.moc.go.th/th/content/category/detail/id/4/iid/9145', title: 'หารือผู้ประกอบการย่านบรรทัดทอง', publisher: 'กระทรวงพาณิชย์', channel: 'official_web', grade: 'A', authority: 'dated official meeting record and attributed operator concerns', locator: 'August 2025 meeting narrative and participant-reported figures', geographic: 'meeting-defined Banthat Thong operators', temporal: 'August 2025 meeting only', group: 'ministry_of_commerce', caps: ['attributed_operator_concerns', 'participant_reported_figures'], supports: ['weaker-demand and cost-pressure concerns'], limitations: ['not audited footfall or universal operator experience'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'btt-src-thaipbs-turnover', url: 'https://www.thaipbs.or.th/news/content/350540', title: 'จับตาธุรกิจร้านอาหารบรรทัดทอง', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated independent reporting with differing views', locator: '2025 reporting on turnover, closures and management perspectives', geographic: 'reported Banthat Thong businesses and stakeholders', temporal: '2025 reporting', group: 'thai_pbs_newsroom', caps: ['dated_reported_turnover', 'attributed_views'], supports: ['turnover/closures and differing owner-management views'], limitations: ['not a complete business census or present status'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'btt-src-thaipbs-operator', url: 'https://www.thaipbs.or.th/news/content/352797', title: 'ผู้ประกอบการบรรทัดทองปรับตัวช่วง Pride Month 2025', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated named-operator reporting', locator: 'named operator experience and adaptation', geographic: 'named businesses in the report', temporal: 'Pride Month 2025 context', group: 'thai_pbs_newsroom', caps: ['dated_named_operator_experience'], supports: ['operator adaptation lead'], limitations: ['not everyday demand or all businesses'] }),
  source({ id: 'btt-src-thairath', url: 'https://www.thairath.co.th/money/business_marketing/trends/2851298', title: 'แรงกดดันค่าเช่าและผู้เช่าบรรทัดทอง', publisher: 'Thairath Money', channel: 'news', grade: 'B', authority: 'dated named interviews and attributed commercial claims', locator: 'named interview passages', geographic: 'interview-defined Banthat Thong businesses', temporal: '2025 reporting', group: 'thairath_money_newsroom', caps: ['attributed_interviews'], supports: ['rent and tenant-pressure accounts'], limitations: ['not an audited rent series or universal condition'] }),
  source({ id: 'btt-src-thaipbs-neighbourhood', url: 'https://www.thaipbs.or.th/program/Yiamyan/episodes/105075', title: 'บรรทัดทองที่ทุกคนอาจจะยังไม่รู้จัก', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated independent neighbourhood framing and discovery only', locator: 'episode page dated 16 November 2024 frames food as the familiar image, then names older community life and non-food businesses as a counter-frame', geographic: 'programme-framed Banthat Thong road, community and businesses', temporal: 'episode dated 2024-11-16; current operation unverified', group: 'thai_pbs_newsroom', caps: ['dated_neighbourhood_framing'], supports: ['food reputation and a dated counter-frame beyond food'], limitations: ['not a business census, current hours, representative community voice or route authority'], publishedDate: '2024-11-16' }),
  source({ id: 'btt-src-wongnai-list', url: 'https://www.wongnai.com/listings/recommended-restaurants-bantatthong', title: 'ร้านแนะนำบรรทัดทอง 2025', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'commercial editorial/UGC candidate pool only', locator: '2025 list entries', geographic: 'platform-defined Banthat Thong area', temporal: '2025 list; current status volatile', group: 'wongnai_banthat_thong_list', caps: ['discovery_only'], supports: ['candidate pool'], limitations: ['do not copy ranking, listicle structure or current status'] }),
  source({ id: 'btt-src-reddit', url: 'https://www.reddit.com/r/Bangkok/comments/1tb1kmf/what_are_some_really_good_places_to_eat_open_past/', title: 'Late-night food discussion, May 2026', publisher: 'Reddit r/Bangkok', channel: 'public_social_ugc', grade: 'C', authority: 'dated user counter-signal only', locator: 'May 2026 discussion thread', geographic: 'user-framed Bangkok late-night food, including Banthat Thong leads', temporal: 'May 2026 user discussion', group: 'reddit_user_thread', caps: ['dated_ugc_counter_signal'], supports: ['late-evening discovery questions'], limitations: ['not proof that any venue remains open'] }),
  source({ id: 'btt-src-commons-file', url: 'https://commons.wikimedia.org/wiki/File%3ABanthat_Thong_Road.jpg', title: 'Banthat Thong Road.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights, capture and caption metadata', locator: 'Phoebus 28; 16 June 2020; 2048×1536; CC BY-SA 4.0; near Saphan Lueang around 04:00', geographic: 'captioned near Saphan Lueang; no camera coordinate', temporal: 'captured 16 June 2020 around 04:00', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['rights-review candidate'], limitations: ['poor fit for present evening story; exact block and privacy review incomplete'] }),
]
const bttClaims = [
  claim({ id: 'btt-claim-enforcement', wording: 'สำนักงานเขตปทุมวันเคยสั่งให้ร้านอยู่ในแนวอาคาร ไม่กีดขวางการเดิน และจัดการรถจักรยานยนต์ สิ่งของบนทางเท้า รวมถึงน้ำเสีย; นี่เป็นหลักฐานการจัดการตามวันที่ ไม่ใช่คำยืนยันว่าทุกช่วงถนนโล่งในวันนี้', type: 'dated_pedestrian_environmental_management', risk: 'high', support: [direct('btt-src-bma-footpath', 'enforcement instructions'), direct('btt-src-bma-reorder', '15 March 2025 milestone')], grain: 'named_road_enforcement', cap: 'dated management only; no present block condition', freshness: 'current' }),
  claim({ id: 'btt-claim-branding', wording: 'จุฬาฯ ระบุว่าเมื่อ 9 กรกฎาคม 2568 ทีมจุฬาฯ และ PMCU ทำงานกับพันธมิตรธุรกิจอาหารและผู้เช่าเรื่อง place branding; ข้อนี้สะท้อนมุมของเจ้าของโครงการและผู้ร่วมกิจกรรม ไม่ได้พิสูจน์ว่าผลประโยชน์กระจายเท่ากัน', type: 'dated_owner_programme', support: [direct('btt-src-chula-brand', '9 July 2025 workshop')], grain: 'owner_programme_participants', cap: 'dated owner narrative with distribution caveat', freshness: 'dated' }),
  claim({ id: 'btt-claim-operators', wording: 'บันทึกการประชุมของกระทรวงพาณิชย์เดือนสิงหาคม 2568 ระบุข้อกังวลของผู้ประกอบการเรื่องกำลังซื้อและต้นทุน โดยตัวเลขในหน้าเป็นข้อมูลที่ผู้เข้าร่วมรายงาน ไม่ใช่ยอดคนเดินที่ตรวจสอบอิสระ', type: 'attributed_operator_pressure', support: [direct('btt-src-moc', 'August 2025 meeting and participant-reported figures')], grain: 'meeting_participant_accounts', cap: 'attributed concerns only; figures not audited' }),
  claim({ id: 'btt-claim-turnover', wording: 'Thai PBS รายงานในปี 2568 ถึงการหมุนเวียนและการปิดร้าน พร้อมความเห็นที่ต่างกันต่อรูปแบบการบริหารพื้นที่; รายงานนี้เป็นภาพตามช่วงเวลา ไม่ใช่ทะเบียนร้านที่เปิดอยู่วันนี้', type: 'dated_business_turnover', support: [direct('btt-src-thaipbs-turnover', '2025 turnover and differing views')], grain: 'reported_businesses_and_stakeholders', cap: 'dated reporting; no present census', freshness: 'dated' }),
  claim({ id: 'btt-claim-rent', wording: 'บทสัมภาษณ์ของ Thairath Money เก็บเสียงเรื่องค่าเช่าและแรงกดดันของผู้เช่าบางราย จึงควรอ่านเป็นประสบการณ์ที่มีชื่อและวันที่ ไม่ใช่สภาพของผู้ประกอบการทุกคน', type: 'attributed_tenant_pressure', support: [direct('btt-src-thairath', 'named interview passages')], grain: 'named_interviewees', cap: 'attributed accounts only', freshness: 'dated' }),
  claim({ id: 'btt-claim-food-signals', wording: 'Thai PBS และ Wongnai ช่วยชี้ว่าบรรทัดทองมักถูกมองผ่านอาหารและรายชื่อร้าน ขณะที่รายการ Thai PBS ปี 2567 ย้ำว่ายังมีชุมชนเก่าและกิจการอื่นอยู่ด้วย แหล่งเหล่านี้ไม่ยืนยันเวลาเปิด คุณภาพปัจจุบัน ทางเดิน หรือว่าผู้อ่านควรตามเก็บทุกร้าน', type: 'editorial_discovery_cap', support: [direct('btt-src-thaipbs-neighbourhood', 'dated food reputation and beyond-food counter-frame', 'context_only'), direct('btt-src-wongnai-list', '2025 list entries', 'context_only')], grain: 'dated_editorial_and_platform_selection', cap: 'discovery and counter-frame only; no current recommendation' }),
  claim({ id: 'btt-claim-synthesis', wording: 'เมื่ออ่านหลักฐานของเขต เจ้าของพื้นที่ ผู้ประกอบการ และสำนักข่าวร่วมกัน ความคึกคักของบรรทัดทองจึงมาพร้อมงานจัดทางเท้า ต้นทุนธุรกิจ และความเห็นที่ไม่เป็นเสียงเดียว', type: 'multi_voice_story_synthesis', support: [direct('btt-src-bma-footpath', 'management work', 'synthesis'), direct('btt-src-chula-brand', 'owner programme', 'synthesis'), direct('btt-src-moc', 'operator concerns', 'synthesis'), direct('btt-src-thaipbs-turnover', 'differing views', 'synthesis')], grain: 'cross_source_named_stakeholder_frame', cap: 'evidence synthesis; no causal or universal claim' }),
]
const bttCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `btt-cand-${index + 1}`, name: ['footpath management record', '15 March reordering milestone', 'place-branding workshop', 'Living Legend programme', 'operator meeting', 'reported turnover', 'named operator adaptation', 'tenant-pressure interviews', 'Thai PBS neighbourhood counter-frame', 'Wongnai candidate pool', 'late-night UGC counter-signal', 'pre-dawn image mismatch'][index], basket: ['pedestrian', 'dated_enforcement', 'owner_voice', 'programme', 'operator_voice', 'business_change', 'adaptation', 'rent', 'editorial_food', 'review_discovery', 'ugc', 'media'][index], sourceIds: [["btt-src-bma-footpath"], ["btt-src-bma-reorder"], ["btt-src-chula-brand"], ["btt-src-chula-living"], ["btt-src-moc"], ["btt-src-thaipbs-turnover"], ["btt-src-thaipbs-operator"], ["btt-src-thairath"], ["btt-src-thaipbs-neighbourhood"], ["btt-src-wongnai-list"], ["btt-src-reddit"], ["btt-src-commons-file"]][index], lat: 13.743901, lon: 100.521791, storyUse: 'Road-grain evidence node; not a venue or route pin.', visitorUse: 'Use to understand competing voices, not to choose a stop.' }))
const bttPrewriting = makePrewriting({ prefix: 'btt', truth: 'ความคึกคักของบรรทัดทองมีต้นทุนและมีหลายเสียง', claims: bttClaims })
const bttChapters = [
  { chapterId: 'btt-scene-footpath', kicker: 'ความนิยมมีงานตามมา', title: 'ทางเท้าไม่ใช่พื้นที่ว่างของร้านหรือผู้มาเยือน', body: `${bttClaims[0].publicWording} ${bttClaims[6].publicWording}`, sourceIds: ['btt-src-bma-footpath', 'btt-src-bma-reorder', 'btt-src-chula-brand', 'btt-src-moc', 'btt-src-thaipbs-turnover'], respectNote: 'ไม่ยืนรอหรือถ่ายภาพขวางหน้าร้าน ทางเท้า หรือทางเก็บขยะ' },
  { chapterId: 'btt-scene-voices', kicker: 'เจ้าของกับผู้เช่าอาจมองไม่เหมือนกัน', title: 'คำว่าแบรนด์ต้องนั่งข้างต้นทุน', body: `${bttClaims[1].publicWording} ${bttClaims[2].publicWording} ${bttClaims[3].publicWording}`, sourceIds: ['btt-src-chula-brand', 'btt-src-moc', 'btt-src-thaipbs-turnover'] },
  { chapterId: 'btt-scene-choice', kicker: 'หนึ่งมื้อที่ตั้งใจ', title: 'รายชื่อร้านไม่ควรกลายเป็นถ้วยรางวัล', body: `${bttClaims[4].publicWording} ${bttClaims[5].publicWording}`, sourceIds: ['btt-src-thairath', 'btt-src-thaipbs-neighbourhood', 'btt-src-wongnai-list'], respectNote: 'เลือกซื้ออย่างพอดีและให้ทางคนทำงานก่อนภาพหรือคิวของเรา' },
]
const bttModules = makeSourceModules({
  prefix: 'btt',
  scopeNote: 'ฉบับนี้อ่านถนนบรรทัดทองผ่านงานทางเท้า เสียงเจ้าของพื้นที่ เสียงผู้ประกอบการ และหลักฐานอาหารที่มีวันที่ ไม่ถือว่าร้านทั้งถนนอยู่ในสภาพเดียวกัน',
  truthStatement: 'บรรทัดทองน่าสนใจเพราะความอยากกิน งานเมือง และแรงกดดันธุรกิจเกิดบนถนนเดียวกัน',
  quickAnswer: 'เหมาะกับคนที่อยากเข้าใจย่านอาหารผ่านหลายเสียงและยอมเลือกเพียงหนึ่งมื้อหลังตรวจร้านกับทางกลับ; ไม่เหมาะกับคนเลี่ยงคิว กลิ่น เสียง ทางแคบ หรือผู้ที่ต้องการเส้นไร้ขั้นรับรองแล้ว',
  goodFor: 'ผู้อ่านสายอาหารที่สนใจคนทำงาน การจัดการเมือง และผลของกระแสความนิยมมากกว่าการสะสมร้านดัง',
  lessIdealFor: 'ผู้แพ้กลิ่นหรือเสียง คนไม่สะดวกรอ ผู้มีข้อจำกัดการเดิน และผู้ที่ต้องการความเงียบหรือเวลาเปิดที่รับรองแล้ว',
  mainFriction: 'หลักฐานปัจจุบันยังไม่ยืนยันทางเท้า ทางข้าม คิว กลิ่น เสียง ห้องน้ำ จุดพัก ร้านที่เปิดจริง และการกลับจากแต่ละช่วงถนน',
  headline: 'ความคึกคักมีต้นทุน—และคนกินก็ควรอ่านมันออก',
  pullLine: 'บรรทัดทองมีรสชาติ แต่เรื่องที่ซื่อสัตย์ต้องได้ยินทั้งเจ้าของ ผู้เช่า คนทำงาน และทางเท้า',
  paragraphs: [
    'ความอยากกินเป็นประตูที่จริงใจ แต่ไม่ควรเป็นเรื่องทั้งหมด ทางเท้า คิว และจุดถ่ายภาพของเราล้วนทับกับพื้นที่ทำงาน การเลือกหนึ่งมื้อจึงมีความหมายกว่าเช็กลิสต์เมื่อเรายอมสังเกตว่าใครต้องใช้ทางก่อน',
    'เสียงเรื่องการพัฒนากับเสียงเรื่องต้นทุนควรอยู่หน้าเดียวกัน เจ้าของพื้นที่ ผู้ประกอบการ และสำนักข่าวบอกคนละด้าน คนที่ชอบอ่านเมืองผ่านธุรกิจจะเห็นความเปลี่ยนแปลง ส่วนคนที่ต้องการความเงียบหรือทางกว้างควรรอข้อมูลปัจจุบัน',
    'ฉบับนี้ไม่มีรายชื่อ “ต้องกิน” และไม่ชวนเดินตลอดถนน เป้าหมายคือช่วยให้เลือกอย่างพอดี ตรวจร้านตรง ไม่ขวางงาน และยอมเปลี่ยนใจเมื่อคิว ทางเท้า กลิ่น เสียง หรือทางกลับไม่เหมาะ ความอยากอาหารจึงเดินข้างความรับผิดชอบได้โดยไม่ทำให้ถนนหมดเสน่ห์',
  ],
  chapters: bttChapters,
  honestNote: 'หลักฐานมีหลายเสียงและสดถึงปี 2568–2569 บางส่วน แต่ยังไม่มีการตรวจทางจริงและร้านปัจจุบันครบพอสำหรับเส้นทาง',
  aftertaste: 'มื้อที่ดีในบรรทัดทองอาจเริ่มจากการสั่งน้อยลง แต่สังเกตมากขึ้นว่าใครกำลังทำงานรอบโต๊ะเรา',
  claims: bttClaims,
  comfort: ['ตรวจคิว ทางข้าม และทางกลับก่อนเลือกช่วงถนน', 'ผู้ไวต่อกลิ่น เสียง หรือความหนาแน่นควรมีทางเลือกอื่น'],
  etiquette: ['ไม่ขวางทางเท้าหรือจุดทิ้งของร้าน', 'ไม่ถ่ายคนทำงานระยะใกล้โดยไม่ขอ', 'เลือกร้านจากข้อมูลปัจจุบัน ไม่กดดันให้คนทำงานตามภาพเก่า'],
  faqs: [
    { q: 'ควรเลือกร้านอย่างไร?', a: 'หลักฐานชุดนี้ไม่รองรับการจัดอันดับและสถานะร้านเปลี่ยนได้ เลือกจากเจ้าของร้านปัจจุบัน ความเหมาะของคิว และความต้องการจริง' },
    { q: 'เดินได้ตลอดถนนไหม?', a: 'ยังไม่มีการสำรวจทางเท้า ทางข้าม และสิ่งกีดขวางครบทั้งแนว จึงไม่ควรรับรอง' },
    { q: 'ทำไมเล่าเรื่องค่าเช่าและขยะในหน้าของกิน?', a: 'เพราะความนิยมมีผลต่อคนทำงาน ผู้อยู่อาศัย และบริการเมือง การเลือกกินอย่างรับผิดชอบต้องเห็นต้นทุนเหล่านี้ด้วย' },
    { q: 'มีภาพบรรยากาศกลางคืนหรือยัง?', a: 'ไฟล์ที่ตรวจได้ถ่ายใกล้สะพานเหลืองราวตีสี่ในปี 2563 และไม่มีจุดกล้อง จึงไม่เหมาะใช้แทนบรรยากาศค่ำวันนี้' },
  ],
  routeTitle: 'บรรทัดทองยังไม่มีช่วงถนนที่พร้อมแนะนำ',
  routeMapNote: 'เสียงจากเขต เจ้าของ ผู้ประกอบการ และสำนักข่าวอยู่บนถนนเดียวกัน แต่ไม่ทำให้ทุกบล็อกมีสภาพเหมือนกัน',
  routeArrival: 'ยังไม่เลือกจุดลงจนกว่าจะมีร้านตรงหนึ่งแห่ง ทางข้าม และทางกลับของช่วงสั้นที่เปิดตรวจแล้ว',
  routeTiming: 'ยังไม่ให้เวลาอาหาร เพราะคิว ร้านที่เปิด กลิ่น เสียง และงานบริการเมืองเปลี่ยนตามช่วง',
})
specs.push(makeResearchSpec({
  locale: { id: bttId, rank: 22, slug: 'banthat-thong', nameTh: 'บรรทัดทอง', nameEn: 'Banthat Thong' }, aliases: ['บรรทัดทอง', 'ถนนบรรทัดทอง', 'Banthat Thong', 'Bantad Thong'],
  semanticFeature: 'food-street corridor whose appeal must be read beside pedestrian management, operator pressure and resident/environmental costs',
  sameNameConfusions: ['Owner-branded district, named road, platform restaurant region and individual venue are different grains.', 'A dated event or list does not define everyday conditions.'],
  entityStatus: 'resolved_named_road_multi_voice_story_route_withheld', entityEvidence: ['btt-src-bma-footpath', 'btt-src-chula-brand', 'btt-src-moc', 'btt-src-thaipbs-turnover'],
  sources: bttSources, candidates: bttCandidates, claims: bttClaims,
  conflicts: [{ conflictId: 'btt-conflict-development-cost', topic: 'place-branding benefit versus operator and city-management costs', positions: [{ sourceIds: ['btt-src-chula-brand'], statement: 'Owner programme frames collaborative place branding.' }, { sourceIds: ['btt-src-moc', 'btt-src-thaipbs-turnover', 'btt-src-bma-footpath'], statement: 'Operators and district records document pressure, turnover and management work.' }], resolution: 'Keep all voices attributed and avoid a single success-or-decline verdict.', status: 'resolved_by_multi_voice_attribution' }],
  prewriting: bttPrewriting,
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'CURRENT_VENUES_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CROWD_NOISE_SCENT_FIELD_CHECK', 'MEDIA_GAP'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no restaurant ranking', 'no current crowd generalisation', 'no hero'],
  unresolvedGaps: ['verified arrival and return for one short section', 'current shop/operator pages and closures', 'footpath/crossing/queue conditions at chosen time', 'noise, scent, waste and resident counter-signals after 2025', 'toilets, seating and step-free continuity', 'current story-fit media'],
  boundaryIssues: ['The supplied line was used to focus searches; it does not turn the whole road into one walk or one stakeholder community.'],
  mediaNote: 'media_gap: the exact 2020 CC BY-SA file is rights-identified but has no camera coordinate and depicts a pre-dawn near-empty road, so it is rejected as an evening-story hero.',
  reviewNotes: ['Preserve owner, operator, district and independent voices.', 'No trophy crawl or “best” list.', 'Do not infer the whole road is comfortable or continuously accessible.'],
  receipts: [
    ...standardPlatformReceipts('บรรทัดทอง Banthat Thong', { wongnai: 'The exact 2025 list is retained as discovery only; a fresh venue review stream is a taste/service counter-signal, not a factual current-status source.', michelin: 'Exact editorial pages were opened as selection signals only.', youtube: 'The named-operator interview lead is dated and speaker-bound; no unquoted factual claim is promoted.' }),
    platformReceipt({ label: 'บรรทัดทอง food waste', platform: 'Thai PBS video', channel: 'news', accessOutcome: 'network_or_tool_failure', outcome: 'The exact video page did not reopen reliably in the current environment; the dated environmental lead is preserved as a gap and supports no public claim.' }),
    platformReceipt({ label: 'Banthat Thong Road image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3ABanthat_Thong_Road.jpg', 'rejected_wrong_geographic_grain', 'No camera coordinate and the near-Saphan-Lueang pre-dawn scene cannot represent normal evening conditions across the road.')], outcome: 'Exact rights metadata was inspected; story-fit and spatial uncertainty require rejection as hero.' }),
  ],
  publicData: {
    primaryAudienceTh: ['นักเดินทางอิสระสายอาหารที่อยากเข้าใจคนทำงานและผลของความนิยมก่อนเลือกร้าน', 'คนมีเวลาจำกัดหรือไวต่อคิว กลิ่น เสียง และทางแคบที่ต้องการตัดสินใจอย่างตรงไปตรงมา'],
    mappedClaimIds: bttClaims.map((row) => row.claimId), routeCandidateIds: [], modules: bttModules,
    limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะทางจริงและร้านปัจจุบันยังไม่ครบ', 'ข้อมูลธุรกิจและการจัดระเบียบเป็นภาพตามวันที่ ไม่ใช่สภาพทุกวัน', 'Thai PBS, Wongnai และ Reddit ให้กรอบเรื่อง/สัญญาณค้นหา/มุมมองตามวันที่ ไม่ใช่การรับรองคุณภาพหรือเวลาเปิด', 'ภาพปี 2563 ไม่เหมาะแทนบรรยากาศค่ำปัจจุบัน'],
    quality: quality({ strengthsTh: ['วางเสน่ห์อาหารข้างต้นทุนจริงของเมืองและธุรกิจ', 'รักษาหลายเสียงโดยไม่ตัดสินแทน', 'ให้ fit/misfit ชัดโดยไม่สร้างร้านแนะนำปลอม'], gaps: [sourceGap('current_venues', 'ยังไม่เปิดหน้าผู้ดูแลของร้านที่คัดไว้แบบปัจจุบัน', 'อาจกล่าวถึงร้านที่ย้าย ปิด หรือเปลี่ยนเงื่อนไข', 'เปิดหน้าร้านตรงและโทร/ข้อความช่องทางธุรกิจที่เผยแพร่สาธารณะ'), sourceGap('street_conditions', 'ยังไม่ตรวจทางเท้า ทางข้าม คิว กลิ่น เสียง และขยะในช่วงเวลาที่จะเล่า', 'อาจทำให้คำแนะนำไม่เหมาะกับคนไวต่อสภาพแวดล้อมหรือข้อจำกัดการเดิน', 'สำรวจหนึ่งช่วงสั้นอย่างน้อยสองเวลา'), sourceGap('resident_environment', 'หลักฐานผลกระทบหลังปี 2568 ยังบาง', 'เรื่องอาจให้น้ำหนักการตลาดมากเกินไป', 'ข้อมูลร้องเรียน/สิ่งแวดล้อมและเสียงผู้ได้รับผลกระทบที่มีวันที่')], nextActionsTh: ['คัดเพียงหนึ่งร้านหรือหนึ่งคำถามแล้วเปิดแหล่งเจ้าของตรง', 'สำรวจช่วงสั้นพร้อมทางกลับ', 'ขอคนละคน red-team เรื่อง dignity และหลายเสียง'] }),
  },
}))

// ---------------------------------------------------------------------------
// Bang Yi Kan-North — unresolved product name, zero anchors/route/duration/CTA/hero.
// ---------------------------------------------------------------------------

const bykId = 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9'
const bykSources = [
  source({ id: 'byk-src-bem', url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=5', title: 'สถานีบางยี่ขัน BL05', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'station identity, exits and station facilities', locator: 'BL05 name and exit list', geographic: 'Bang Yi Khan station', temporal: 'live operator page reopened 2026-08-10', group: 'bem_blue_line_operator', caps: ['station_name', 'station_exit_orientation'], supports: ['บางยี่ขัน / Bang Yi Khan'], limitations: ['does not define a North entity'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'byk-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon/11050', title: 'โครงการรถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'authority station inventory', locator: 'BL05 Bang Yi Khan station row', geographic: 'Blue Line station inventory', temporal: 'authority page reopened 2026-08-10', group: 'mrta_blue_line_authority', caps: ['station_inventory'], supports: ['บางยี่ขัน BL05'], limitations: ['does not define Bang Yi Kan-North'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'byk-src-bma-map', url: 'https://cityplangis.bangkok.go.th/cpdPortal/wp-content/uploads/2019/08/1001.pdf', title: 'แผนที่แขวงบางยี่ขัน', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official planning map and khwaeng name', locator: 'map title and khwaeng label', geographic: 'official khwaeng Bang Yi Khan map', temporal: 'planning map as published', group: 'bma_city_planning', caps: ['official_khwaeng_name'], supports: ['แขวงบางยี่ขัน'], limitations: ['no North sub-entity; does not validate product geometry'] }),
  source({ id: 'byk-src-sac-bang', url: 'https://wikicommunity.sac.or.th/community/2677', title: 'ชุมชนบางยี่ขัน', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional community record', locator: 'name, administrative fields and imported record date', geographic: 'record-defined Bang Yi Khan community context', temporal: 'record imported 16 June 2025; incomplete sections remain', group: 'sac_wikicommunity_bang_yi_khan', caps: ['attributed_community_record'], supports: ['Bang Yi Khan name and record geography'], limitations: ['cannot resolve North suffix or whole supplied area'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'byk-src-sac-banpun', url: 'https://wikicommunity.sac.or.th/community/784', title: 'ชุมชนบ้านปูน', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional named-community record', locator: 'community name and record sections', geographic: 'record-defined Ban Pun community', temporal: 'institutional record; current voice/access unverified', group: 'sac_wikicommunity_ban_pun', caps: ['specific_community_identity'], supports: ['Ban Pun as a specific named community'], limitations: ['must not be equated with the whole area or North suffix'] }),
  source({ id: 'byk-src-sac-watdao', url: 'https://wikicommunity.sac.or.th/community/127', title: 'ชุมชนวัดดาวดึงษาราม', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional named-community record', locator: 'community identity page', geographic: 'record-defined Wat Dao Duengsaram community', temporal: 'institutional record; current voice/access unverified', group: 'sac_wikicommunity_wat_dao_dueng', caps: ['specific_community_identity'], supports: ['one specific community lead'], limitations: ['does not define a North entity'] }),
  source({ id: 'byk-src-youtube-walk', url: 'https://www.youtube.com/watch?v=WgF-tLaHQHQ', title: 'Walk from MRT Bang Yi Khan toward Pinklao Bridge', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'dated visual route lead only', locator: 'July 2025 upload/capture context', geographic: 'creator-framed route from station toward Pinklao Bridge', temporal: 'July 2025 visual context', group: 'youtube_bang_yi_khan_walk', caps: ['dated_visual_counter_signal'], supports: ['field questions'], limitations: ['not entity resolution or present safety/access'] }),
  source({ id: 'byk-src-youtube-vehicle', url: 'https://www.youtube.com/watch?v=9VvHWUpkHYQ', title: 'Local vehicle connection to MRT Bang Yi Khan', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'dated mobility counter-signal only', locator: 'October 2025 video context', geographic: 'creator-framed connection to station', temporal: 'October 2025 only', group: 'youtube_bang_yi_khan_vehicle', caps: ['dated_mobility_counter_signal'], supports: ['mobility verification question'], limitations: ['operator, exact route and currentness unverified'] }),
  source({ id: 'byk-src-commons-file', url: 'https://commons.wikimedia.org/wiki/File%3AMRT_Bang_Yi_Khan_%E2%80%93_Station_3.jpg', title: 'MRT Bang Yi Khan – Station 3.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights and capture metadata', locator: 'Rachasak Ragkamnerd; 28 December 2019; 6000×4000; CC BY-SA 4.0', geographic: 'station subject, outside the supplied line by approximately 151 m at the tested point', temporal: 'captured 28 December 2019', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['station image metadata'], limitations: ['cannot represent an unresolved North entity'] }),
]
const bykClaims = [
  claim({ id: 'byk-claim-bem-name', wording: 'BEM ใช้ชื่อสถานีว่า “บางยี่ขัน / Bang Yi Khan” สำหรับ BL05 และไม่ใช้คำว่า “เหนือ” ในชื่อสถานี', type: 'operator_entity_name', support: [direct('byk-src-bem', 'BL05 station name')], grain: 'station_entity', cap: 'station name only' }),
  claim({ id: 'byk-claim-mrta-name', wording: 'บัญชีสถานีของ รฟม. ยืนยันชื่อ “บางยี่ขัน (BL05)” เท่านั้น และไม่ได้รับรองชื่อ “บางยี่ขัน-เหนือ”', type: 'authority_station_name', support: [direct('byk-src-mrta', 'BL05 station row')], grain: 'authority_station_inventory', cap: 'station name only' }),
  claim({ id: 'byk-claim-khwaeng', wording: 'แผนที่ผังเมืองของกรุงเทพมหานครใช้ชื่อ “แขวงบางยี่ขัน” แต่ไม่แสดงหน่วยทางการชื่อ “บางยี่ขัน-เหนือ”', type: 'official_administrative_name_cap', risk: 'high', support: [direct('byk-src-bma-map', 'map title and khwaeng label')], grain: 'official_khwaeng_map', cap: 'official khwaeng name; no universal absence claim', freshness: 'current' }),
  claim({ id: 'byk-claim-community', wording: 'ระเบียนของ ศมส. ใช้ชื่อ “ชุมชนบางยี่ขัน” ที่ขอบเขตของระเบียนเอง และมีข้อมูลบางส่วนไม่สมบูรณ์ จึงไม่สามารถเติมความหมายคำว่า “เหนือ” ให้ชุดนี้ได้', type: 'community_record_scope', support: [direct('byk-src-sac-bang', 'name and incomplete record sections')], grain: 'sac_record_defined_community', cap: 'attributed record only; North unresolved' }),
  claim({ id: 'byk-claim-specific-communities', wording: 'บ้านปูนและชุมชนวัดดาวดึงษารามปรากฏเป็นชุมชนที่มีชื่อเฉพาะในระเบียนคนละหน้า จึงห้ามใช้ชื่อใดชื่อหนึ่งแทนพื้นที่ “บางยี่ขัน-เหนือ” ทั้งหมด', type: 'specific_community_non_equivalence', support: [direct('byk-src-sac-banpun', 'community identity'), direct('byk-src-sac-watdao', 'community identity')], grain: 'two_specific_community_records', cap: 'named communities are not a whole-area substitute' }),
  claim({ id: 'byk-claim-unresolved', wording: 'ในบรรดาหน้า BEM, รฟม., ผังเมืองกรุงเทพฯ และระเบียนชุมชนที่เปิดตรวจ ชื่อที่พบคือ “บางยี่ขัน” หรือชื่อชุมชนเฉพาะ ยังไม่มีหน้าใดในชุดนี้ยืนยัน “บางยี่ขัน-เหนือ” เป็นชื่อทางการหรือชื่อที่คนในพื้นที่ยอมรับร่วมกัน', type: 'bounded_research_set_finding', risk: 'high', support: [direct('byk-src-bem', 'BL05 name', 'synthesis'), direct('byk-src-mrta', 'BL05 row', 'synthesis'), direct('byk-src-bma-map', 'khwaeng label', 'synthesis'), direct('byk-src-sac-bang', 'community name', 'synthesis'), direct('byk-src-sac-banpun', 'specific community name', 'synthesis'), direct('byk-src-sac-watdao', 'specific community name', 'synthesis')], grain: 'opened_source_set_only', cap: 'absence within opened set; not universal proof', freshness: 'current' }),
]
const bykCandidates = Array.from({ length: 8 }, (_, index) => candidate({ id: `byk-cand-${index + 1}`, name: ['BL05 name evidence', 'MRTA station inventory', 'khwaeng map', 'Bang Yi Khan community record', 'Ban Pun record', 'Wat Dao Duengsaram record', 'dated walk counter-signal', 'station image non-fit'][index], basket: ['station_name', 'authority', 'administration', 'community', 'specific_community', 'specific_community', 'video_counter_signal', 'media'][index], sourceIds: [["byk-src-bem"], ["byk-src-mrta"], ["byk-src-bma-map"], ["byk-src-sac-bang"], ["byk-src-sac-banpun"], ["byk-src-sac-watdao"], ["byk-src-youtube-walk", "byk-src-youtube-vehicle"], ["byk-src-commons-file"]][index], lat: 13.7770, lon: 100.4857, storyUse: 'Entity-resolution evidence only.', visitorUse: 'No visit recommendation.' }))
const bykPrewriting = {
  placeTruth: { oneSentence: 'คำว่าเหนือยังไม่มีเจ้าของหลักฐาน', strongestDetail: bykClaims[0].publicWording, counterTruth: bykClaims[5].publicWording, localAgency: 'ชื่อที่คนในพื้นที่ใช้ต้องมาจากหลักฐานท้องถิ่นและผู้ดูแลที่ระบุได้ ไม่ใช่จากการเติมทิศในชุดข้อมูล' },
  readerContract: { primaryAudience: 'ทีมชื่อสถานที่และบรรณาธิการ', secondaryAudience: 'ผู้ดูแลแผนที่และข้อมูลชุมชน', decisionPromise: 'แยกสิ่งที่รู้จากสิ่งที่ยังไม่มีสิทธิ์เรียก', misfit: 'ยังไม่ใช่หน้าเดินทางหรือหน้าแนะนำสถานที่' },
  routeSpine: { thesis: 'withheld_pending_entity_resolution', routeWithheld: true, selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'North suffix provenance and intended grain unresolved' },
  smallTrueThings: [], nonTransferableSentences: [], storySpines: [], hookTrials: [],
  resolutionTasks: ['identify provenance and owner of the North suffix', 'define intended grain relative to khwaeng and named communities', 'regenerate and revalidate the boundary package', 'validate a human-readable name with authoritative and local sources'],
}
specs.push({
  normal: false,
  locale: { id: bykId, rank: 23, slug: 'bang-yi-kan-north', nameTh: 'บางยี่ขัน-เหนือ', nameEn: 'Bang Yi Kan-North' },
  aliases: ['บางยี่ขัน-เหนือ', 'Bang Yi Kan-North', 'Bang Yi Khan North'],
  semanticFeature: 'unresolved directional product label over a broader officially named Bang Yi Khan and several specific community records',
  sameNameConfusions: ['Bang Yi Khan station and khwaeng are not an entity named North.', 'Ban Pun and Wat Dao Duengsaram are specific community records, not substitutes for the whole product cell.'],
  entityStatus: 'entity_resolution_required_north_suffix_and_boundary_regeneration',
  entityEvidence: ['byk-src-bem', 'byk-src-mrta', 'byk-src-bma-map', 'byk-src-sac-bang'],
  sources: bykSources,
  ...makeReceiptBundle({ localeId: bykId, sources: bykSources, candidates: bykCandidates, claims: bykClaims, receipts: [
    ...standardPlatformReceipts('บางยี่ขัน-เหนือ Bang Yi Kan-North', { google: 'Exact searches returned broader Bang Yi Khan references or false positives, not an authoritative North entity.', wongnai: 'Fresh exact searches produced broad Bang Yi Khan references, not an entity named North.', youtube: 'Two dated Bang Yi Khan mobility videos were retained as discovery/counter-signals only; neither resolves the North label.' }),
    platformReceipt({ label: 'บางยี่ขัน-เหนือ exact authority', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'Queries for the exact Thai and English qualified names found no authoritative entity; a directional phrase about the north bank of a canal was rejected as a false positive.' }),
    platformReceipt({ label: 'MRT Bang Yi Khan station image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AMRT_Bang_Yi_Khan_%E2%80%93_Station_3.jpg', 'rejected_wrong_entity', 'The file depicts Bang Yi Khan station, not an independently resolved North entity, and the tested station point is outside the supplied line.')], outcome: 'Exact rights metadata was inspected; hero use is rejected.' }),
  ] }),
  candidates: bykCandidates, claims: bykClaims, claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'byk-conflict-north-suffix', topic: 'product suffix versus opened official/community names', positions: [{ sourceIds: ['byk-src-bem', 'byk-src-mrta', 'byk-src-bma-map'], statement: 'Opened authority pages use Bang Yi Khan without North.' }, { sourceIds: ['byk-src-sac-bang', 'byk-src-sac-banpun', 'byk-src-sac-watdao'], statement: 'Community records use broader or specific community names, not North.' }], resolution: 'Keep entity unresolved; request provenance and local validation.', status: 'omit_pending' }],
  media: [], prewriting: bykPrewriting, recommendedOutputType: 'entity_resolution_pack',
  failedGateCodes: ['ENTITY_RESOLUTION_REQUIRED', 'NORTH_SUFFIX_PROVENANCE_MISSING', 'INTENDED_GRAIN_UNRESOLVED', 'BOUNDARY_REGENERATE_REQUIRED', 'PUBLIC_SIGNOFF_PENDING'],
  documentedDowngrades: ['zero selected anchors', 'zero route', 'zero duration', 'zero visit CTA', 'zero hero', 'no official/local acceptance claim'],
  unresolvedGaps: ['North suffix provenance and owner', 'intended spatial grain', 'relationship to khwaeng Bang Yi Khan and specific communities', 'boundary regeneration and validation', 'human-readable name confirmed by authority and local sources'],
  saturationReason: 'Exact authority, station, planning, community, video, review and media results were linked, but saturation is not claimed and no broad search can substitute for product provenance plus authoritative/local name validation.',
  boundaryIssues: ['Registry status is REGENERATE_REQUIRED.', 'The tested station point is outside the supplied line by approximately 151 m and is not an anchor.'],
  mediaNote: 'media_gap: the rights-confirmed station image depicts the broader station, not the unresolved North entity; no hero is selected.',
  reviewNotes: [...commonReviewNotes, 'Do not normalise the North suffix.', 'No arrival, route, timing, duration, visit language or media hero.', 'A future name decision requires a different reviewer and authoritative/local evidence.'],
  public: {
    primaryAudienceTh: ['ทีมแก้ชื่อสถานที่และบรรณาธิการที่ต้องแยกชื่อสถานี แขวง และชุมชนออกจากคำว่าเหนือ', 'ผู้ดูแลข้อมูลและแผนที่ที่ต้องตัดสินขอบเขตความหมายก่อนเขียนเรื่อง'],
    mappedClaimIds: bykClaims.map((row) => row.claimId),
    publicSeed: {
      labelInDatasetTh: 'ชื่อ “บางยี่ขัน-เหนือ” ในชุดนี้ยังไม่มีหลักฐานเปิดตรวจที่บอกว่าใครเป็นผู้ตั้ง ใช้กับพื้นที่ระดับใด หรือคนในพื้นที่ยอมรับอย่างไร',
      whyResolutionMattersTh: bykClaims[5].publicWording,
      safeToSayTh: bykClaims.slice(0, 5).map((row) => row.publicWording),
      questionsToResolveTh: ['คำว่า “เหนือ” มาจากชุดข้อมูลหรือหน่วยงานใด และมีเอกสารต้นทางหรือไม่', 'ชื่อดังกล่าวตั้งใจหมายถึงส่วนใดเมื่อเทียบกับแขวงบางยี่ขัน', 'บ้านปูน ชุมชนวัดดาวดึงษาราม และชุมชนอื่นสัมพันธ์กับชื่อที่เสนออย่างไรโดยไม่ถูกเหมารวม', 'เมื่อแก้ข้อมูลแผนที่แล้ว ชื่อใดอ่านเข้าใจได้และมีแหล่งทางการกับเสียงท้องถิ่นรองรับ'],
      nextActionTh: 'ให้ทีมข้อมูลสืบที่มาของคำว่า “เหนือ” ขอคำยืนยันจากหน่วยงานและผู้รู้ท้องถิ่น แล้วแก้ชื่อกับข้อมูลแผนที่ก่อนพิจารณาเนื้อหาชนิดอื่น',
    },
    quality: quality({ confidence: 'medium_high', strengthsTh: ['แยกสถานี แขวง และชุมชนเฉพาะชัดเจน', 'บันทึกการไม่พบชื่อแบบมีขอบเขต ไม่อ้างว่าพิสูจน์การไม่มีอยู่', 'คงศูนย์เส้นทาง ระยะเวลา คำชวน และภาพหลัก'], gaps: [sourceGap('suffix_provenance', 'ไม่ทราบที่มาและเจ้าของคำว่าเหนือ', 'อาจสร้างชื่อที่ไม่เป็นทางการและไม่ใช่ชื่อที่คนพื้นที่ใช้', 'เอกสารต้นทางและผู้รับผิดชอบชุดข้อมูล'), sourceGap('local_validation', 'ยังไม่มีเสียงท้องถิ่นหรือหน่วยงานที่ยืนยันความหมาย', 'อาจรวมชุมชนเฉพาะอย่างไม่เหมาะสม', 'สัมภาษณ์/เอกสารที่ระบุผู้ให้ข้อมูลและ grain'), sourceGap('boundary_regeneration', 'ข้อมูลแผนที่มีสถานะต้องสร้างใหม่', 'ความสัมพันธ์ระหว่างชื่อกับพื้นที่ยังตรวจไม่ได้', 'ชุดข้อมูลที่สร้างใหม่พร้อม checksum และการทบทวนคนละคน')], nextActionsTh: ['สืบที่มาคำว่าเหนือ', 'ยืนยัน grain กับหน่วยงานและผู้รู้ท้องถิ่น', 'สร้างและตรวจข้อมูลแผนที่ใหม่ก่อนตัดสินชื่อ'] }),
  },
})

// ---------------------------------------------------------------------------
// Wat Mangkorn — source-limited seam of arrival, worship and ritual-goods work.
// ---------------------------------------------------------------------------

const watId = 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663'
const watSources = [
  source({ id: 'wat-src-bem', url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=29', title: 'สถานีวัดมังกร BL29', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'station identity, exits and station-installed facilities', locator: 'BL29 exit and facilities rows', geographic: 'Wat Mangkon BL29 station only', temporal: 'live operator page reopened 2026-08-10', group: 'bem_blue_line_operator', caps: ['station_identity', 'exit_orientation', 'station_facilities'], supports: ['named exits and station equipment'], limitations: ['not temple hours, crowd or onward path'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'wat-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon/11050', title: 'โครงการรถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'authority station inventory and exit directions', locator: 'BL29 station and exits 1–3', geographic: 'station inventory', temporal: 'authority page reopened 2026-08-10', group: 'mrta_blue_line_authority', caps: ['station_inventory', 'exit_directions'], supports: ['exit 1 Charoen Krung, exit 2 Wat Kanmatuyaram, exit 3 Wat Mangkon Kamalawat'], limitations: ['not continuous accessible or low-crowd route'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'wat-src-tourism', url: 'https://thailandtourismdirectory.go.th/attraction/99838', title: 'วัดมังกรกมลาวาส', publisher: 'Thailand Tourism Directory', channel: 'official_web', grade: 'A', authority: 'official tourism-directory institution identity', locator: 'temple identity and Chinese Buddhist order description', geographic: 'Wat Mangkon Kamalawat', temporal: 'directory page reopened 2026-08-10; hours/protocol volatile', group: 'thailand_tourism_directory', caps: ['temple_identity', 'institutional_affiliation'], supports: ['Chinese Buddhist order identity'], limitations: ['not current hours, ceremony or photography protocol'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'wat-src-fad-book', url: 'https://digitalcenter.finearts.go.th/ebook/645327e1d370a', title: 'หนังสือที่ระลึกวัดมังกรกมลาวาส', publisher: 'กรมศิลปากร', channel: 'academic_archive', grade: 'A', authority: 'historical bibliography and page-level research lead', locator: 'ebook record; page-level quotation required', geographic: 'temple publication', temporal: 'historical publication', group: 'fine_arts_digital_center', caps: ['bibliographic_lead_only'], supports: ['historical research lead'], limitations: ['no unlocated historical claim or current operation'] }),
  source({ id: 'wat-src-sac', url: 'https://sac.or.th/portal/th/article/detail/322', title: '10 พิพิธภัณฑ์ท้องถิ่น ที่สืบต่องานคราฟท์จากมรดกภูมิปัญญา', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'academic_archive', grade: 'B', authority: 'dated SAC article with a specific Charoen Chai section on ritual paper goods, craft and conservation activity', locator: 'article dated 31 March 2022, section 8 “เครื่องกระดาษ และของใช้ไหว้เจ้า — บ้านเก่าเล่าเรื่อง ชุมชนเมืองเจริญไชย”', geographic: 'specific Charoen Chai section, not all Yaowarat or every shop', temporal: 'article dated 31 March 2022; canonical page reopened live 2026-08-10', group: 'sac_portal_craft_article_2022', caps: ['dated_attributed_charoen_chai_craft_context'], supports: ['ritual paper and offering-goods work, craft examples, and the conservation group’s use of Ban Kao Lao Rueang as an activity space in the article’s dated account'], limitations: ['not current shop operation, museum opening, present community voice, cross-district coordination or whole-area identity'], publishedDate: '2022-03-31', receiptOrigin: 'live_direct_open' }),
  source({ id: 'wat-src-publicspace', url: 'https://publicspace.bangkok.go.th/Spaces/Info/AEA44777-4385-4321-BD8A-17F96F4764DF', title: 'พื้นที่แสดงดนตรีบริเวณหน้าสถานีวัดมังกร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'current public-space governance and bookable performance-window existence', locator: 'space identity, booking interface and conditions', geographic: 'frontage in front of MRT Wat Mangkon', temporal: 'live page reopened 2026-08-10; actual performance not guaranteed', group: 'bma_public_space_platform', caps: ['managed_public_space', 'bookable_windows'], supports: ['bookable street-performance frontage'], limitations: ['not a guarantee that a performance is present'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'wat-src-prd', url: 'https://www.prd.go.th/th/content/category/detail/id/39/iid/358004', title: 'ตรุษจีนและพิธีอัญเชิญพระบรมสารีริกธาตุ มกราคม 2568', publisher: 'กรมประชาสัมพันธ์', channel: 'official_web', grade: 'A', authority: 'dated official event and attributed cultural explanation', locator: 'January 2025 event details', geographic: 'event-defined Yaowarat/Wat Mangkon context', temporal: 'January 2025 event only', group: 'thai_government_public_relations', caps: ['dated_event_only'], supports: ['festival-period context'], limitations: ['not everyday conditions or current crowd'] }),
  source({ id: 'wat-src-tripadvisor', url: 'https://th.tripadvisor.com/Attraction_Review-g293916-d2513887-Reviews-Wat_Mangkon_Kamalawat-Bangkok.html', title: 'Wat Mangkon Kamalawat reviews', publisher: 'Tripadvisor', channel: 'review_platform', grade: 'C', authority: 'dated individual perception counter-signals only', locator: 'reviews reporting both crowd pressure and quieter weekday experiences', geographic: 'reviewer-framed temple visits', temporal: 'mixed review dates; currentness varies', group: 'tripadvisor_user_reviews', caps: ['dated_ugc_counter_signal'], supports: ['conflicting crowd perceptions'], limitations: ['not current construction, universal crowd or operator policy'] }),
  source({ id: 'wat-src-wongnai', url: 'https://www.wongnai.com/reviews/9515525f7ade4bd48b017be7ce5443c4', title: 'รีวิววัดมังกรกมลาวาส', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'dated worship/crowd perception only', locator: 'canonical review page', geographic: 'one user-described temple visit', temporal: 'review date only', group: 'wongnai_single_review', caps: ['dated_ugc_counter_signal'], supports: ['visitor-perception lead'], limitations: ['not current crowd, hours or protocol'] }),
  source({ id: 'wat-src-youtube', url: 'https://www.youtube.com/watch?v=fIZEROKtHK4', title: 'Wat Mangkon crowd observation, January 2025', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'dated visual crowd counter-signal only', locator: 'January 2025 video context', geographic: 'creator-framed Wat Mangkon/Yaowarat scene', temporal: 'January 2025 only', group: 'youtube_wat_mangkon_crowd', caps: ['dated_visual_counter_signal'], supports: ['festival/crowd field questions'], limitations: ['not current occupancy or universal weekday condition'] }),
  source({ id: 'wat-src-commons-exterior', url: 'https://commons.wikimedia.org/wiki/File%3AA_3_storeys_building_at_Wat_Mangkon_Station.jpg', title: 'A 3 storeys building at Wat Mangkon Station.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights, capture and camera metadata', locator: 'Mopza; 30 July 2019; 4032×3024; CC BY-SA 4.0; camera 13.742581,100.509431; exit 2 description', geographic: 'exit 2 / Soi Charoen Krung 16–Itsaranuphap', temporal: 'captured 30 July 2019', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['location-specific media candidate'], limitations: ['direct-original URL and final privacy/story-fit review incomplete'] }),
]
const watClaims = [
  claim({ id: 'wat-claim-exits', wording: 'ข้อมูลสถานีแยกทางออกวัดมังกรเป็นสามทิศ: ทางออก 1 ไปถนนเจริญกรุง ทางออก 2 ไปวัดกันมาตุยาราม และทางออก 3 ไปวัดมังกรกมลาวาส; รายชื่อนี้ไม่รับรองทางเดินต่อเนื่องหรือความหนาแน่น', type: 'station_exit_orientation', support: [direct('wat-src-bem', 'BL29 exit rows'), direct('wat-src-mrta', 'exits 1–3')], grain: 'BL29_station_exits', cap: 'exit orientation only' }),
  claim({ id: 'wat-claim-temple-identity', wording: 'Thailand Tourism Directory ระบุว่าวัดมังกรกมลาวาสสังกัดคณะสงฆ์จีนนิกายในประเทศไทย แต่เวลาเปิด พิธี และมารยาทถ่ายภาพต้องตรวจจากวัดในวันที่ไป', type: 'temple_institution_identity', risk: 'high', support: [direct('wat-src-tourism', 'institution identity')], grain: 'named_temple', cap: 'identity only; current worship protocol unknown', freshness: 'current' }),
  claim({ id: 'wat-claim-ritual-goods', wording: 'บทความ ศมส. วันที่ 31 มีนาคม 2565 เล่าชุมชนเจริญไชยผ่านงานเครื่องกระดาษและของไหว้เจ้า และเล่าว่ากลุ่มอนุรักษ์ใช้บ้านเก่าเล่าเรื่องเป็นพื้นที่ทำกิจกรรมฟื้นฟูวัฒนธรรม งานช่างฝีมือ และประเพณี เนื้อหาตามวันนี้ไม่บอกว่าร้านหรือพื้นที่กิจกรรมเปิดอยู่ในปัจจุบัน', type: 'dated_sac_craft_article', support: [direct('wat-src-sac', '31 March 2022 article, section 8 on Charoen Chai')], grain: 'specific_charoen_chai_article_section', cap: 'dated attributed craft and conservation-activity context; no current voice or access' }),
  claim({ id: 'wat-claim-performance', wording: 'กรุงเทพมหานครเปิดพื้นที่หน้าสถานีวัดมังกรให้จองช่วงแสดงดนตรีตามเงื่อนไขของแพลตฟอร์ม จึงยืนยันได้ว่ามีการจัดการพื้นที่ ไม่ได้ยืนยันว่าจะมีการแสดงเมื่อผู้อ่านไปถึง', type: 'managed_public_space', risk: 'high', support: [direct('wat-src-publicspace', 'space identity, booking interface and conditions')], grain: 'station_frontage_booking_space', cap: 'governance and bookability only; no performance promise', freshness: 'current' }),
  claim({ id: 'wat-claim-event', wording: 'ข่าวกรมประชาสัมพันธ์เดือนมกราคม 2568 ให้บริบทงานตรุษจีนและพิธีตามวันที่ จึงห้ามนำภาพงานเทศกาลไปแทนสภาพวันธรรมดา', type: 'dated_festival_context', support: [direct('wat-src-prd', 'January 2025 event details')], grain: 'dated_event', cap: 'event context only', freshness: 'dated' }),
  claim({ id: 'wat-claim-crowd', wording: 'รีวิวและวิดีโอที่เปิดพบทั้งสัญญาณคนหนาแน่นและช่วงวันธรรมดาที่เงียบกว่า แต่เป็นประสบการณ์ตามวันของผู้ใช้ ไม่ใช่หลักฐานระดับปัจจุบันว่าวัดมังกรคนแน่นหรือเงียบเสมอ', type: 'dated_crowd_counter_signals', support: [direct('wat-src-tripadvisor', 'mixed dated reviews', 'context_only'), direct('wat-src-wongnai', 'one dated review', 'context_only'), direct('wat-src-youtube', 'January 2025 visual', 'context_only')], grain: 'dated_individual_experiences', cap: 'counter-signal only; no universal/current crowd claim' }),
  claim({ id: 'wat-claim-synthesis', wording: 'หลักฐานที่มีทำให้วัดมังกรอ่านได้ตรงรอยต่อของสถานี สถานที่สักการะ งานเครื่องประกอบพิธี และพื้นที่แสดงที่มีผู้ดูแล โดยยังไม่ทำให้ทั้งหมดกลายเป็นเส้นกินเที่ยวเดียวกัน', type: 'institution_work_arrival_synthesis', support: [direct('wat-src-bem', 'station identity', 'synthesis'), direct('wat-src-tourism', 'temple identity', 'synthesis'), direct('wat-src-sac', 'ritual-goods work', 'synthesis'), direct('wat-src-publicspace', 'managed frontage', 'synthesis')], grain: 'cross_source_institutional_seam', cap: 'story synthesis; no itinerary' }),
]
const watCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `wat-cand-${index + 1}`, name: ['BL29 arrival edge', 'exit 1 direction', 'exit 2 direction', 'exit 3 direction', 'temple identity', 'Fine Arts bibliography lead', 'Charoen Chai ritual-goods record', 'managed performance frontage', 'January 2025 event layer', 'mixed crowd reviews', 'dated video counter-signal', 'exterior image awaiting direct original'][index], basket: ['arrival', 'wayfinding', 'wayfinding', 'worship', 'institution', 'history', 'work', 'public_space', 'event', 'ugc', 'video', 'media'][index], sourceIds: [["wat-src-bem", "wat-src-mrta"], ["wat-src-mrta"], ["wat-src-mrta"], ["wat-src-mrta"], ["wat-src-tourism"], ["wat-src-fad-book"], ["wat-src-sac"], ["wat-src-publicspace"], ["wat-src-prd"], ["wat-src-tripadvisor", "wat-src-wongnai"], ["wat-src-youtube"], ["wat-src-commons-exterior"]][index], lat: 13.744598, lon: 100.509684, storyUse: 'Evidence node for the arrival–worship–work seam; not a route stop.', visitorUse: 'No visit recommendation until worship access, crossings and current conditions are confirmed.' }))
const watPrewriting = makePrewriting({ prefix: 'wat', truth: 'วัดมังกรเป็นรอยต่อของการมาถึง การสักการะ และงานพิธี', claims: watClaims })
const watChapters = [
  { chapterId: 'wat-scene-arrival', kicker: 'ทางออกไม่ใช่เส้นทาง', title: 'สามทิศของสถานีมีหน้าที่ต่างกัน', body: `${watClaims[0].publicWording} ${watClaims[6].publicWording}`, sourceIds: ['wat-src-bem', 'wat-src-mrta', 'wat-src-tourism', 'wat-src-sac', 'wat-src-publicspace'] },
  { chapterId: 'wat-scene-worship-work', kicker: 'พิธีก่อนภาพ', title: 'งานเครื่องพิธีก็เป็นชีวิตการทำงาน', body: `${watClaims[1].publicWording} ${watClaims[2].publicWording}`, sourceIds: ['wat-src-tourism', 'wat-src-sac'], respectNote: 'หยุดนอกธรณีเมื่อป้ายหรือพิธีไม่เปิดพื้นที่ให้ผู้มาเยือน และไม่ถ่ายคนทำงานหรือผู้สักการะใกล้ ๆ โดยไม่ขอ' },
  { chapterId: 'wat-scene-time', kicker: 'เทศกาลไม่ใช่ทุกวัน', title: 'พื้นที่แสดงกับฝูงชนต้องมีวันที่', body: `${watClaims[3].publicWording} ${watClaims[4].publicWording} ${watClaims[5].publicWording}`, sourceIds: ['wat-src-publicspace', 'wat-src-prd', 'wat-src-tripadvisor', 'wat-src-wongnai', 'wat-src-youtube'] },
]
const watModules = makeSourceModules({
  prefix: 'wat',
  scopeNote: 'ฉบับนี้อ่านรอยต่อระหว่างสถานีวัดมังกร วัดมังกรกมลาวาส ชุมชนเจริญไชย และพื้นที่สาธารณะที่มีผู้ดูแล โดยไม่เหมารวมเป็นเยาวราชทั้งย่าน',
  truthStatement: 'วัดมังกรน่าสนใจเมื่อเห็นว่าการมาถึง การสักการะ และงานพิธีใช้พื้นที่ใกล้กันแต่มีสิทธิ์และจังหวะต่างกัน',
  quickAnswer: 'เหมาะกับคนที่อยากเข้าใจรอยต่อของสถานีกับศาสนสถานและงานพิธีอย่างเคารพ; ยังไม่เหมาะกับผู้ที่ต้องการเวลาแน่นอน ทางเงียบ ทางไร้ขั้นต่อเนื่อง หรือเส้นอาหารพร้อมใช้',
  goodFor: 'ผู้อ่านที่สนใจสถานี สถาบันศาสนา งานเครื่องประกอบพิธี และการจัดพื้นที่สาธารณะมากกว่ารายชื่ออาหาร',
  lessIdealFor: 'ผู้ไวต่อควันธูป ความหนาแน่น หรือเสียง และผู้ที่ต้องการรับรองทางเดิน ห้องน้ำ ที่นั่ง หรือเวลาเข้าวัด',
  mainFriction: 'ยังไม่ยืนยันทางข้าม ธรณีวัด เวลาและพิธี ควันธูป ความหนาแน่น ห้องน้ำ ที่นั่ง และทางออกเงียบในวันจริง',
  headline: 'ออกจากสถานีช้าลงนิดหนึ่ง แล้วให้พิธีกำหนดระยะ',
  pullLine: 'สิ่งที่อยู่ใกล้กันในแผนที่ไม่ได้มีไว้ให้ผู้มาเยือนใช้เหมือนกัน',
  paragraphs: [
    'วัดมังกรเริ่มเล่าเรื่องตั้งแต่ป้ายทางออก แต่ป้ายไม่ใช่เส้นทาง คนที่สนใจรอยต่อของสถานี วัด และงานจะเห็นตัวตนชัดกว่ารายชื่อร้าน ส่วนคนที่ต้องการทางแน่นอนควรรอผลตรวจทางข้าม',
    'หัวใจของเรื่องคือไม่ทำให้ศาสนสถานเป็นฉาก บทความวันที่ 31 มีนาคม 2565 ทำให้เห็นงานเครื่องกระดาษและของไหว้เจ้าข้างการสักการะ แต่ไม่อนุญาตให้ตามหาคนหรือร้านจากบทความ และไม่บอกว่าวันนี้พื้นที่ใดเปิดหรือพร้อมให้ถ่ายภาพ',
    'พื้นที่แสดง รีวิว และภาพเทศกาลต่างมีวันที่ ฉบับนี้จึงไม่กำหนดช่วงเวลา ไม่สร้างเส้นกินเที่ยว และไม่สัญญาว่าจะพบฝูงชนหรือการแสดง การไปต่อควรเกิดหลังป้าย ผู้ดูแล และสภาพจริงอนุญาต ความเคารพตรงนี้ไม่ลดความน่าสนใจ แต่ทำให้รายละเอียดของงานและพิธีมีความหมายขึ้น',
  ],
  chapters: watChapters,
  honestNote: 'ตัวตนและรอยต่อมีหลักฐานพอเล่าอย่างสั้น แต่เวลา พิธี ฝูงชน ควัน ทางข้าม ทางนั่ง และทางกลับยังต้องตรวจสด',
  aftertaste: 'หากมองเห็นงานและพิธีโดยไม่แทรกตัวเข้าไป เรื่องของวัดมังกรก็มีน้ำหนักกว่าการเก็บภาพหรือร้านครบ',
  claims: watClaims,
  comfort: ['ผู้ไวต่อควันหรือความหนาแน่นควรมีแผนยุติและทางออกเงียบ', 'ตรวจห้องน้ำ ที่นั่ง และทางกลับก่อนออกจากสถานี'],
  etiquette: ['การสักการะมาก่อนการถ่ายภาพ', 'ไม่ถ่ายใบหน้าหรือพิธีระยะใกล้โดยไม่ขอ', 'ไม่กีดขวางร้านเครื่องพิธีหรือพื้นที่แสดงที่มีผู้ดูแล'],
  faqs: [
    { q: 'ทางออกไหนไปวัดมังกรกมลาวาส?', a: 'ข้อมูลสถานีระบุทางออก 3 แต่ฉบับนี้ยังไม่รับรองทางข้าม ทางไร้ขั้น หรือเวลาเข้าวัด' },
    { q: 'จะมีดนตรีหน้าสถานีไหม?', a: 'กรุงเทพมหานครมีระบบจองพื้นที่ตามช่วง แต่ไม่ได้แปลว่าจะมีการแสดงเมื่อไปถึง' },
    { q: 'วันธรรมดาเงียบกว่าเทศกาลแน่นอนหรือไม่?', a: 'ไม่แน่นอน รีวิวให้สัญญาณต่างกันและงานปี 2568 เป็นเหตุการณ์ตามวันที่ ต้องตรวจสภาพวันจริง' },
    { q: 'ทำไมไม่มีเส้นอาหาร?', a: 'แกนเรื่องที่หลักฐานรองรับคือรอยต่อของสถานี พิธี งาน และการจัดพื้นที่ ไม่ใช่รายชื่อร้านที่ยังไม่เปิดตรวจตรง' },
  ],
  routeTitle: 'วัดมังกรหยุดอยู่ที่รอยต่อ ไม่ข้ามพิธีเป็นทางลัด',
  routeMapNote: 'สามทางออกชี้คนละหน้าที่ของพื้นที่ และไม่มีจุดใดให้สิทธิ์ข้ามธรณีหรือฝูงชนโดยอัตโนมัติ',
  routeArrival: 'ยังไม่กำหนดจุดเริ่มจนกว่าจะตรวจทางข้าม ธรณีวัด และทางออกเงียบในวันเดียวกัน',
  routeTiming: 'ยังไม่กำหนดเวลา เพราะพิธี การแสดง ควัน และความหนาแน่นต้องอ่านจากวันจริง',
})
specs.push(makeResearchSpec({
  locale: { id: watId, rank: 26, slug: 'wat-mangkorn', nameTh: 'วัดมังกร', nameEn: 'Wat Mangkorn' }, aliases: ['วัดมังกร', 'วัดมังกรกมลาวาส', 'Wat Mangkon', 'Wat Mangkorn'],
  semanticFeature: 'edge arrival where rail infrastructure, active worship, ritual-goods work and managed public performance meet',
  sameNameConfusions: ['Wat Mangkon station and Wat Mangkon Kamalawat are distinct entities.', 'Yaowarat-wide food framing is broader than this evidence-bound seam.', 'Festival scenes do not describe ordinary days.'],
  entityStatus: 'resolved_station_temple_seam_route_withheld', entityEvidence: ['wat-src-bem', 'wat-src-mrta', 'wat-src-tourism', 'wat-src-sac'],
  sources: watSources, candidates: watCandidates, claims: watClaims,
  conflicts: [{ conflictId: 'wat-conflict-crowd-time', topic: 'festival/crowd signals versus ordinary-day conditions', positions: [{ sourceIds: ['wat-src-prd', 'wat-src-youtube'], statement: 'Dated event and video show a specific period.' }, { sourceIds: ['wat-src-tripadvisor'], statement: 'Dated reviews include both crowded and quieter experiences.' }], resolution: 'Keep every signal dated; make no evergreen crowd claim.', status: 'resolved_by_temporal_cap' }],
  prewriting: watPrewriting,
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'WORSHIP_PROTOCOL_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'CROWD_SMOKE_COMFORT_UNVERIFIED', 'MEDIA_GAP'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no food list', 'no crowd promise', 'no hero'],
  unresolvedGaps: ['temple hours, ceremony and photography protocol', 'station-to-threshold crossings and step-free path', 'weekday versus festival crowd conditions', 'incense/smoke sensitivity, toilets, seating and quiet exit', 'current community voice, shop operation and activity-space access', 'direct-original and final review for exterior image'],
  boundaryIssues: ['The station category point sits at the story edge and is treated as arrival context, not a hidden inside anchor.'],
  mediaNote: 'media_gap: the exterior file has creator, licence, date, dimensions and camera point, but the direct-original URL and final privacy/story-fit review are incomplete; the conflicting CC0 interior file is rejected.',
  reviewNotes: ['Worship before photography.', 'Separate station hours from temple access.', 'Keep Charoen Chai at the specific 31 March 2022 SAC article grain.', 'Never use festival imagery as everyday atmosphere.'],
  receipts: [
    ...standardPlatformReceipts('วัดมังกร Wat Mangkon', { wongnai: 'Exact temple/station reviews were opened only as dated perception counter-signals.', facebook: 'Two temple-related Facebook pages could not be canonically read or governance-verified.', youtube: 'The January 2025 video is retained only as a dated visual crowd counter-signal.' }),
    platformReceipt({ label: 'Wat Mangkon Station interior image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AMRT_Wat_Mangkon_Station_01.jpg', 'rejected_wrong_geographic_grain', 'EXIF point lies about 688 m outside the supplied line and conflicts with the file/category identity; no undisclosed inside-area hero use.')], outcome: 'Exact CC0 metadata and the spatial conflict were retained; image rejected.' }),
    platformReceipt({ label: 'Wat Mangkon Station exterior image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AA_3_storeys_building_at_Wat_Mangkon_Station.jpg', 'rejected_other_documented_reason', 'Creator, licence, date, dimensions and camera point are known, but direct-original and final privacy/story-fit review remain incomplete.')], outcome: 'Exact file inspected; media gap remains instead of premature selection.' }),
  ],
  publicData: {
    primaryAudienceTh: ['นักเดินทางอิสระที่อยากเข้าใจสถานี ศาสนสถาน และงานพิธีโดยไม่ทำให้เยาวราชเป็นรายการอาหาร', 'คนมีเวลาจำกัดหรือไวต่อควันและความหนาแน่นที่ต้องรู้ข้อจำกัดก่อนตัดสินใจ'],
    mappedClaimIds: watClaims.map((row) => row.claimId), routeCandidateIds: [], modules: watModules,
    limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะทางข้าม พิธี และฝูงชนยังไม่ทราบ', 'เรื่องเจริญไชยอยู่ในบทความ ศมส. วันที่ 31 มีนาคม 2565 และไม่บอกสถานะร้านวันนี้', 'พื้นที่จองการแสดงไม่รับรองว่าจะมีการแสดง', 'เทศกาลและรีวิวไม่ใช่สภาพทุกวัน'],
    quality: quality({ strengthsTh: ['เรื่องเริ่มจากความต่างของสิทธิ์และหน้าที่ ไม่ใช่เช็กลิสต์อาหาร', 'เชื่อมสถานี วัด งานเครื่องพิธี และพื้นที่สาธารณะด้วยหลักฐานตรง', 'วางความไม่แน่นอนเรื่องพิธีและฝูงชนไว้ติดกับคำกล่าว'], gaps: [sourceGap('worship', 'เวลา พิธี และการถ่ายภาพยังไม่มีหน้าวัดปัจจุบัน', 'อาจรบกวนการสักการะหรือให้สิทธิ์เข้าที่ไม่มีจริง', 'ป้ายวันสำรวจและคำยืนยันผู้ดูแลวัด'), sourceGap('last_mile', 'ทางข้าม ทางไร้ขั้น และทางออกเงียบยังไม่สำรวจ', 'อาจไม่เหมาะกับผู้ใช้รถเข็นหรือผู้ไวต่อฝูงชน', 'สำรวจสถานีถึงธรณีพร้อมทางกลับ'), sourceGap('media', 'ไฟล์ภายนอกยังขาด direct original และ final review', 'อาจเผยแพร่ภาพที่ตำแหน่งหรือบริบทผิด', 'ตรวจ URL ต้นฉบับ crop privacy และ story fit')], nextActionsTh: ['ยืนยันพิธีและเวลาเข้ากับวัด', 'สำรวจทางข้ามและทางออกเงียบ', 'ให้ผู้ตรวจคนละคนทบทวนชุมชนกับภาพ'] }),
  },
}))

// ---------------------------------------------------------------------------
// Sri Iam — same broad area, not one assumed walking trip.
// ---------------------------------------------------------------------------

const sriId = '7430567c-5878-422e-97ba-2dbad5f0d9fe'
const sriSources = [
  source({ id: 'sri-src-ebm-park', url: 'https://ebm.co.th/th/parkandride/', title: 'อาคารจอดแล้วจรศรีเอี่ยม', publisher: 'บริษัท อีสเทิร์น บางกอกโมโนเรล จำกัด', channel: 'operator_or_owner', grade: 'A', authority: 'operator facility identity, structure and internal connection', locator: 'Si Iam YL17 section: seven storeys, approximately 2,828 spaces, facilities and level-3 station link', geographic: 'Si Iam park-and-ride facility', temporal: 'live operator page reopened 2026-08-10; fees/capacity/conditions volatile', group: 'ebm_yellow_line_operator', caps: ['facility_identity', 'operator_stated_capacity', 'internal_connection'], supports: ['seven-storey facility, approximately 2,828 spaces and level-3 link'], limitations: ['not current fee, availability or onward pedestrian route'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'sri-src-ebm-system', url: 'https://www.ebm.co.th/th/system-structuer/', title: 'โครงสร้างระบบรถไฟฟ้าสายสีเหลือง', publisher: 'บริษัท อีสเทิร์น บางกอกโมโนเรล จำกัด', channel: 'operator_or_owner', grade: 'A', authority: 'operator infrastructure identity', locator: 'depot description near Srinagarindra/Bang Na-Trat, park-and-ride and Si Iam station', geographic: 'Yellow Line infrastructure near Si Iam', temporal: 'operator system page reopened 2026-08-10', group: 'ebm_yellow_line_operator', caps: ['infrastructure_identity'], supports: ['maintenance depot proximity'], limitations: ['depot is not a public visitor anchor'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'sri-src-ebm-time', url: 'https://www.ebm.co.th/th/traintime-frequency/', title: 'เวลาและความถี่รถไฟฟ้าสายสีเหลือง', publisher: 'บริษัท อีสเทิร์น บางกอกโมโนเรล จำกัด', channel: 'operator_or_owner', grade: 'A', authority: 'volatile live operator timetable source', locator: 'train time/frequency interface', geographic: 'Yellow Line system', temporal: 'must be checked close to travel/publication', group: 'ebm_yellow_line_operator', caps: ['volatile_timetable_source'], supports: ['live-check pathway'], limitations: ['no frozen timetable in evergreen prose'] }),
  source({ id: 'sri-src-mrta', url: 'https://www.mrta.co.th/th/the-yellow-line', title: 'โครงการรถไฟฟ้าสายสีเหลือง', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'rail authority line and station context', locator: 'Yellow Line overview and station context', geographic: 'Yellow Line system', temporal: 'authority page reopened 2026-08-10', group: 'mrta_yellow_line_authority', caps: ['line_and_station_context'], supports: ['Si Iam station/Yellow Line context'], limitations: ['not live timetable, transfer or walking route'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'sri-src-mrta-maintenance', url: 'https://www.mrta.co.th/th/news-release/19756', title: 'กลับมาให้บริการตามปกติหลังเหตุซ่อมบำรุงปี 2567', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'dated operational incident/update', locator: '2024 return-to-normal notice', geographic: 'Yellow Line system', temporal: '2024 event only', group: 'mrta_yellow_line_authority', caps: ['dated_operational_history'], supports: ['dated maintenance history'], limitations: ['not future reliability or present service guarantee'] }),
  source({ id: 'sri-src-bma-canal', url: 'https://webportal.bangkok.go.th/public/user_files_editor/354/%E0%B8%B7study/69/NewFolder/6.%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%28%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%84%E0%B8%A5%E0%B9%87%E0%B8%94%20%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B8%B2%20%E0%B8%84%E0%B8%A5.pdf', title: 'รายงานการศึกษาคลองฝั่งตะวันออก 2569', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'academic_archive', grade: 'A', authority: 'dated official planning study at page-located wider-area grain', locator: 'pages mentioning Wat Sri Iam and older Wat Sri Iam Watthanaram name', geographic: 'wider canal study area', temporal: '2026 planning study', group: 'bma_city_planning_study', caps: ['page_located_planning_study'], supports: ['temple-name context at wider study grain'], limitations: ['not temple operator authority or visitor access'] }),
  source({ id: 'sri-src-bma-flood', url: 'https://webportal.bangkok.go.th/public/user_files_editor/133/%E0%B8%9A%E0%B8%B1%E0%B8%8D%E0%B8%8A%E0%B8%B5%E0%B8%88%E0%B8%B8%E0%B8%94%E0%B9%80%E0%B8%AA%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%87%E0%B8%99%E0%B9%89%E0%B8%B3%E0%B8%97%E0%B9%88%E0%B8%A7%E0%B8%A1%20%E0%B8%A3%E0%B8%A7%E0%B8%A1%20%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%99%E0%B8%B0%20%E0%B8%A1%E0%B8%B2%E0%B8%95%E0%B8%A3%E0%B8%81%E0%B8%B2%E0%B8%A3%2015%20%E0%B8%95.pdf', title: 'บัญชีจุดเสี่ยงน้ำท่วมและมาตรการ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal risk/mitigation entry', locator: 'Srinagarindra in front of Wat Sri Iam entry', geographic: 'named road point in dated list', temporal: 'historical mitigation list', group: 'bma_flood_mitigation', caps: ['dated_mitigation_record'], supports: ['dated mitigation context'], limitations: ['not current flooding, safety or forecast'] }),
  source({ id: 'sri-src-central', url: 'https://www.central.co.th/th/store/central-bangna', title: 'Central Bangna store page', publisher: 'Central', channel: 'operator_or_owner', grade: 'A', authority: 'operator store identity and live-check pathway', locator: 'canonical store page', geographic: 'Central Bangna', temporal: 'page as opened; hours and transport volatile', group: 'central_store_operator', caps: ['store_identity'], supports: ['commercial cluster identity'], limitations: ['not current hours, shuttle or station transfer'] }),
  source({ id: 'sri-src-facebook-shuttle', url: 'https://www.facebook.com/CentralBangnaFanpage/posts/%E0%B8%AD%E0%B8%B1%E0%B8%9B%E0%B9%80%E0%B8%94%E0%B8%95-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%94%E0%B8%B4%E0%B8%99%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B8%A1%E0%B8%B2%E0%B9%80%E0%B8%8B%E0%B9%87%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%B1%E0%B8%A5-%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%99%E0%B8%B2-%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%A3%E0%B8%96%E0%B8%AA%E0%B8%B2%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B8%B0-%E0%B8%AD%E0%B8%B5%E0%B8%81%E0%B8%AB%E0%B8%99%E0%B8%B6%E0%B9%88%E0%B8%87%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B8%B7%E0%B8%AD%E0%B8%81%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%87%E0%B9%88%E0%B8%B2%E0%B8%A2-%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%AA%E0%B8%B0%E0%B8%94%E0%B8%A7%E0%B8%81/1052321987009966/', title: 'Central Bangna public-transport update', publisher: 'Central Bangna Facebook page', channel: 'official_social', grade: 'C', authority: 'dated operator-social shuttle lead and counter-signal only', locator: '20 June post; year/current operation unresolved; comments ask whether service remains current', geographic: 'Udom Suk–Central Bangna claimed shuttle', temporal: 'post date/year and present operation unresolved', group: 'central_bangna_social', caps: ['shuttle_reverification_lead'], supports: ['operator confirmation question'], limitations: ['not current service, timetable or transfer proof'] }),
  source({ id: 'sri-src-wongnai', url: 'https://www.wongnai.com/restaurants/435215hE-%E0%B9%80%E0%B8%99%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%95%E0%B8%B8%E0%B9%8B%E0%B8%99-%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%A8%E0%B8%A3%E0%B8%B5%E0%B9%80%E0%B8%AD%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%A1', title: 'เนื้อตุ๋นวัดศรีเอี่ยม', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'restaurant/entity discovery and user-perception lead only', locator: 'canonical place page', geographic: 'one named venue lead', temporal: 'page as opened; operation unverified', group: 'wongnai_named_restaurant', caps: ['discovery_only'], supports: ['food-place question'], limitations: ['not current operation, ownership or route'] }),
  source({ id: 'sri-src-youtube-park', url: 'https://www.youtube.com/watch?v=QadH-MJ7YZI', title: 'Si Iam park-and-ride walkthrough', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'older visual infrastructure lead only', locator: 'walkthrough video page', geographic: 'creator-framed park-and-ride', temporal: 'dated video; current conditions unverified', group: 'youtube_si_iam_parkride', caps: ['dated_visual_counter_signal'], supports: ['field questions'], limitations: ['not current fee, capacity or access'] }),
  source({ id: 'sri-src-commons-file', url: 'https://commons.wikimedia.org/wiki/File%3AMRT_Si_Iam_Station.jpg', title: 'MRT Si Iam Station.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights and capture metadata', locator: 'Magnamonkun; 3 June 2023; 4032×3024; CC BY-SA 4.0', geographic: 'station subject; no camera coordinate in opened metadata', temporal: 'captured 3 June 2023', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['rights-review candidate'], limitations: ['direct original, camera location, privacy and story fit incomplete'] }),
]
const sriClaims = [
  claim({ id: 'sri-claim-parkride', wording: 'EBM ระบุว่าอาคารจอดแล้วจรศรีเอี่ยมมี 7 ชั้น รองรับรถประมาณ 2,828 คัน และเชื่อมสถานีที่ชั้น 3; ตัวเลขและการเชื่อมนี้เป็นข้อมูลของผู้ให้บริการ ส่วนค่าบริการ ที่ว่าง และเงื่อนไขต้องตรวจสด', type: 'operator_park_and_ride', risk: 'high', support: [direct('sri-src-ebm-park', 'Si Iam facility section')], grain: 'named_park_and_ride_facility', cap: 'operator-stated structure/capacity/link; volatile conditions live-check', freshness: 'current' }),
  claim({ id: 'sri-claim-depot', wording: 'หน้าโครงสร้างระบบของ EBM ระบุศูนย์ซ่อมบำรุงใกล้ถนนศรีนครินทร์–บางนา-ตราด อาคารจอดแล้วจร และสถานีศรีเอี่ยม แต่ศูนย์ซ่อมบำรุงไม่ใช่จุดเข้าชมสาธารณะ', type: 'infrastructure_non_visitor', support: [direct('sri-src-ebm-system', 'depot description')], grain: 'yellow_line_infrastructure', cap: 'infrastructure identity; no public access' }),
  claim({ id: 'sri-claim-transit-cap', wording: 'รฟม. ให้บริบทสถานีศรีเอี่ยมในสายสีเหลือง ขณะที่ตารางเวลาอยู่บนหน้าผู้ให้บริการที่เปลี่ยนได้ จึงไม่ควรตรึงความถี่หรือเวลาเดินรถไว้ในเนื้อหาถาวร', type: 'volatile_transit_cap', risk: 'high', support: [direct('sri-src-mrta', 'Yellow Line overview'), direct('sri-src-ebm-time', 'live timetable interface')], grain: 'line_and_live_timetable', cap: 'line context plus live-check instruction; no frozen schedule', freshness: 'current' }),
  claim({ id: 'sri-claim-temple-name', wording: 'รายงานศึกษาคลองของกรุงเทพมหานครกล่าวถึงวัดศรีเอี่ยมและชื่อเก่า “วัดศรีเอี่ยมวัฒนาราม” ในบริบทพื้นที่ศึกษาที่กว้างกว่า จึงไม่ใช่คำยืนยันเวลาเปิดหรือสิทธิ์เข้าวัด', type: 'planning_study_temple_context', support: [direct('sri-src-bma-canal', 'page-located Wat Sri Iam name context')], grain: 'wider_canal_planning_study', cap: 'attributed name context only; no operator/access authority' }),
  claim({ id: 'sri-claim-flood-cap', wording: 'บัญชีของกรุงเทพมหานครมีรายการมาตรการน้ำท่วมบริเวณถนนศรีนครินทร์หน้าวัดศรีเอี่ยมตามช่วงเวลาของเอกสาร แต่ไม่ยืนยันว่าวันนี้น้ำท่วมหรือปลอดภัยจากน้ำท่วม', type: 'dated_flood_mitigation_cap', risk: 'high', support: [direct('sri-src-bma-flood', 'named mitigation entry')], grain: 'dated_named_road_point', cap: 'historical mitigation context only', freshness: 'current' }),
  claim({ id: 'sri-claim-central', wording: 'หน้าผู้ดูแลยืนยันตัวตนของ Central Bangna ได้ แต่โพสต์รถรับส่งที่พบยังไม่ชัดทั้งปีและสถานะปัจจุบัน จึงห้ามใช้เป็นคำสัญญาว่ามีรถเชื่อมในวันที่ผู้อ่านไป', type: 'commercial_identity_shuttle_cap', risk: 'high', support: [direct('sri-src-central', 'canonical store identity'), direct('sri-src-facebook-shuttle', 'dated unresolved shuttle post', 'context_only')], grain: 'named_store_and_unresolved_social_post', cap: 'identity only; shuttle not current-confirmed', freshness: 'current' }),
  claim({ id: 'sri-claim-synthesis', wording: 'หลักฐานแยกศรีเอี่ยมออกเป็นอย่างน้อยสามงานคนละแบบ—การต่อรถและจอดแล้วจร ขอบวัด และกลุ่มการค้า Central Bangna—แต่ยังไม่มีหลักฐานทางข้ามหรือรถรับส่งครบพอจะรวมเป็นทริปเดินเดียว', type: 'separate_purposes_no_route_synthesis', support: [direct('sri-src-ebm-park', 'station/park-and-ride facility', 'synthesis'), direct('sri-src-bma-canal', 'temple name context', 'synthesis'), direct('sri-src-central', 'store identity', 'synthesis'), direct('sri-src-facebook-shuttle', 'unresolved shuttle lead', 'context_only')], grain: 'three_named_functional_clusters', cap: 'decision synthesis; no walking route' }),
]
const sriCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `sri-cand-${index + 1}`, name: ['Si Iam station context', 'seven-storey park-and-ride', 'level-3 internal link', 'maintenance depot non-visit', 'live timetable pathway', '2024 maintenance layer', 'Wat Sri Iam name context', 'dated flood mitigation', 'Central Bangna identity', 'unresolved shuttle lead', 'food discovery lead', 'station image gap'][index], basket: ['transit', 'park_and_ride', 'internal_connection', 'infrastructure', 'live_check', 'dated_event', 'worship', 'rain_risk', 'commerce', 'transfer', 'food_discovery', 'media'][index], sourceIds: [["sri-src-mrta"], ["sri-src-ebm-park"], ["sri-src-ebm-park"], ["sri-src-ebm-system"], ["sri-src-ebm-time"], ["sri-src-mrta-maintenance"], ["sri-src-bma-canal"], ["sri-src-bma-flood"], ["sri-src-central"], ["sri-src-facebook-shuttle"], ["sri-src-wongnai"], ["sri-src-commons-file"]][index], lat: index === 8 || index === 9 ? 13.6683 : 13.667689, lon: index === 8 || index === 9 ? 100.6345 : 100.645081, storyUse: 'Evidence node separating rail, worship and commerce; not a route stop.', visitorUse: 'Choose no trip until a current transfer or safe path is independently verified.' }))
const sriPrewriting = makePrewriting({ prefix: 'sri', truth: 'ศรีเอี่ยมอยู่ในเรื่องเดียวกันได้ แต่ยังไม่ใช่ทริปเดินเดียวกัน', claims: sriClaims })
const sriChapters = [
  { chapterId: 'sri-scene-interchange', kicker: 'โครงสร้างกับการใช้งาน', title: 'อาคารจอดแล้วจรคือระบบ ไม่ใช่คำเชิญเดินต่อ', body: `${sriClaims[0].publicWording} ${sriClaims[1].publicWording} ${sriClaims[2].publicWording}`, sourceIds: ['sri-src-ebm-park', 'sri-src-ebm-system', 'sri-src-mrta', 'sri-src-ebm-time'] },
  { chapterId: 'sri-scene-temple-rain', kicker: 'ชื่อเก่ากับความเสี่ยงมีวันที่', title: 'ขอบวัดต้องแยกจากรายงานผังเมือง', body: `${sriClaims[3].publicWording} ${sriClaims[4].publicWording}`, sourceIds: ['sri-src-bma-canal', 'sri-src-bma-flood'], respectNote: 'ให้ป้ายและพิธีปัจจุบันกำหนดสิทธิ์เข้า และมีแผนยุติเมื่อฝนหรือทางข้ามไม่เหมาะ' },
  { chapterId: 'sri-scene-separate-purpose', kicker: 'อยู่ใกล้ไม่เท่ากับต่อกัน', title: 'เลือกหนึ่งจุดประสงค์ก่อนหาเส้นเชื่อม', body: `${sriClaims[5].publicWording} ${sriClaims[6].publicWording}`, sourceIds: ['sri-src-central', 'sri-src-facebook-shuttle', 'sri-src-ebm-park', 'sri-src-bma-canal'] },
]
const sriModules = makeSourceModules({
  prefix: 'sri',
  scopeNote: 'ฉบับนี้แยกงานของสถานีและอาคารจอดแล้วจร ขอบวัดศรีเอี่ยม และ Central Bangna ออกจากกัน แม้ทั้งหมดอยู่ในกรอบเรื่องเดียวกัน',
  truthStatement: 'ศรีเอี่ยมไม่ใช่ทางเดินเดียว แต่เป็นจุดที่การต่อรถ ศาสนสถาน และการค้าต้องการข้อมูลคนละชุด',
  quickAnswer: 'เหมาะกับคนไม่ใช้รถที่ต้องการเข้าใจว่าจะเลือกจุดประสงค์ใดก่อนตรวจการต่อจริง; ยังไม่เหมาะกับผู้ที่คาดหวังเดินเชื่อมสถานี วัด และ Central อย่างสบายหรือพึ่งรถรับส่งที่ยังไม่ยืนยัน',
  goodFor: 'ผู้อ่านที่สนใจโครงสร้างการต่อรถและอยากแยกสิ่งที่ผู้ให้บริการยืนยันออกจากทางเดินที่ยังไม่รู้',
  lessIdealFor: 'ผู้ไวต่อแดด ฝน ถนนใหญ่ หรือผู้มีข้อจำกัดการเดินที่ยังไม่มีข้อมูลทางข้ามและรถรับส่งปัจจุบัน',
  mainFriction: 'ถนนใหญ่ ทางข้าม แดด ฝน รถรับส่ง ทางเข้าและเวลาเข้าวัด ห้องน้ำ ที่นั่ง และทางกลับยังไม่ยืนยันแบบต่อเนื่อง',
  headline: 'อยู่ในภาพเดียวกัน ไม่ได้แปลว่าเดินถึงกันอย่างรับผิดชอบ',
  pullLine: 'ศรีเอี่ยมชัดขึ้นเมื่อเราแยก “จุดประสงค์” ออกจาก “เส้นที่หวังว่าจะมี”',
  paragraphs: [
    'ศรีเอี่ยมมีรายละเอียดโครงสร้างที่ตรวจย้อนกลับได้ แต่อาคารจอดแล้วจรและศูนย์ซ่อมบำรุงอธิบายระบบ ไม่ได้เชื่อมทุกจุดรอบสถานีให้เดินง่าย คนที่มาด้วยรางจึงต้องเลือกก่อนว่าจะต่อรถ ทำธุระ หรือหยุดที่สถานี',
    'ขอบวัดเป็นอีกเรื่องหนึ่ง ชื่อเก่าและบัญชีมาตรการน้ำท่วมช่วยตั้งคำถาม แต่ไม่บอกสภาพวันนี้ ผู้ที่ไวต่อแดด ฝน ถนนใหญ่ หรือใช้รถเข็นควรรอข้อมูลทางข้าม ทางเข้า และแผนยุติที่สำรวจจริง',
    'Central Bangna อยู่ในเรื่องด้วยแต่ยังไม่มีสะพานเชื่อมที่ไว้ใจได้ ฉบับนี้จึงไม่มีเส้นเดิน ไม่มีระยะเวลา และไม่มีคำชวนให้เสี่ยงข้ามถนน สามจุดประสงค์อาจต้องเป็นสามแผนคนละวัน การแยกแบบนี้ช่วยให้ผู้อ่านใช้พลัง เวลา และความเสี่ยงกับสิ่งที่ตั้งใจจริง',
  ],
  chapters: sriChapters,
  honestNote: 'มีหลักฐานระบบและตัวตนของสามกลุ่ม แต่ยังไม่มี current transfer กับทางเท้า/ทางข้ามต้นทางถึงปลายทาง',
  aftertaste: 'บางครั้งการเข้าใจเมืองคือการเห็นว่าของที่อยู่ใกล้กันต้องใช้ความระมัดระวังคนละแบบ',
  claims: sriClaims,
  comfort: ['ตรวจฝน แดด ทางข้าม และทางกลับก่อนออกจากสถานี', 'อย่าพึ่งรถรับส่งจนกว่าผู้ให้บริการยืนยันวันและเวลา'],
  etiquette: ['ศูนย์ซ่อมบำรุงไม่ใช่จุดเข้าชม', 'พิธีและผู้สักการะมาก่อนการถ่ายภาพ', 'ไม่ใช้ร้านหรือผู้โดยสารเป็นฉากโดยไม่ขอ'],
  faqs: [
    { q: 'อาคารจอดแล้วจรจุรถเท่าไร?', a: 'EBM ระบุประมาณ 2,828 คันในอาคาร 7 ชั้น แต่ที่ว่าง ค่าบริการ และเงื่อนไขต้องตรวจสด' },
    { q: 'เดินจากสถานีไป Central Bangna ได้ไหม?', a: 'ฉบับนี้ยังไม่มีหลักฐานครบเรื่องทางข้าม ทางเท้า ร่มเงา และทางกลับ จึงไม่รับรอง' },
    { q: 'มีรถรับส่งฟรีหรือไม่?', a: 'พบโพสต์วันที่ 20 มิถุนายน แต่ปีและสถานะปัจจุบันยังไม่ชัด ความเห็นใต้โพสต์ก็ถามเรื่องนี้ จึงต้องรอผู้ให้บริการยืนยัน' },
    { q: 'รายการน้ำท่วมหมายความว่าวันนี้อันตรายหรือไม่?', a: 'ไม่ รายการเป็นบันทึกตามช่วงเวลาของเอกสาร ไม่ใช่รายงานหรือพยากรณ์วันนี้' },
  ],
  routeTitle: 'ศรีเอี่ยมยังเป็นสามจุดประสงค์ ไม่ใช่หนึ่งทางเดิน',
  routeMapNote: 'สถานี อาคารจอดแล้วจร ขอบวัด และ Central อาจอยู่ในกรอบเดียวกัน แต่จุดวางไม่พิสูจน์ทางเชื่อม',
  routeArrival: 'ยังไม่เลือกจุดเริ่มจนกว่าจะมีการต่อหรือทางข้ามที่ยืนยันพร้อมทางกลับสำหรับจุดประสงค์เดียว',
  routeTiming: 'ยังไม่กำหนดเวลา เพราะตารางรถ รถรับส่ง พิธี ฝน และความร้อนเปลี่ยนการตัดสินใจคนละแบบ',
})
specs.push(makeResearchSpec({
  locale: { id: sriId, rank: 27, slug: 'sri-iam', nameTh: 'ศรีเอี่ยม', nameEn: 'Sri Iam' }, aliases: ['ศรีเอี่ยม', 'Si Iam', 'Sri Iam', 'YL17'],
  semanticFeature: 'road-scale area containing distinct rail/park-and-ride, worship and commercial purposes without an evidenced continuous walking connection',
  sameNameConfusions: ['Si Iam station, Wat Sri Iam and Central Bangna are distinct entities.', 'The maintenance depot is infrastructure, not a visitor attraction.', 'A wider canal study does not govern temple access.'],
  entityStatus: 'resolved_three_purpose_frame_route_withheld', entityEvidence: ['sri-src-ebm-park', 'sri-src-mrta', 'sri-src-bma-canal', 'sri-src-central'],
  sources: sriSources, candidates: sriCandidates, claims: sriClaims,
  conflicts: [{ conflictId: 'sri-conflict-shuttle-currentness', topic: 'operator-social shuttle lead versus current operation', positions: [{ sourceIds: ['sri-src-facebook-shuttle'], statement: 'A 20 June post describes a shuttle but the year/current status remains unresolved.' }, { sourceIds: ['sri-src-central'], statement: 'The current store identity page does not establish that shuttle in this source set.' }], resolution: 'Withhold shuttle and route claims until dated operator confirmation.', status: 'omit_pending' }],
  prewriting: sriPrewriting,
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'TRANSFER_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'TEMPLE_ACCESS_UNVERIFIED', 'RAIN_HEAT_COMFORT_UNVERIFIED', 'MEDIA_GAP'],
  documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no shuttle promise', 'no continuous walking claim', 'no hero'],
  unresolvedGaps: ['exact station exits/lifts and current train conditions', 'road crossings and continuous clear path', 'dated shuttle operator confirmation', 'temple threshold, hours and ceremony', 'rain/flood contingency, shade, seating and toilets', 'safe return for each purpose', 'exact media direct original and location'],
  boundaryIssues: ['The tested station and Central points are both inside the supplied line, but containment does not prove a safe or comfortable connection.'],
  mediaNote: 'media_gap: the exact station file has creator, licence, capture date and dimensions, but direct-original verification, camera location, privacy and story fit remain incomplete; no hero is selected.',
  reviewNotes: ['Keep the three purposes separate.', 'Do not infer a comfortable walk from point containment.', 'The depot is never a visitor anchor.', 'The shuttle remains unresolved until dated operator confirmation.'],
  receipts: [
    ...standardPlatformReceipts('ศรีเอี่ยม Si Iam', { wongnai: 'One named food place page is retained for discovery only; current operation, ownership and coordinates require direct verification.', facebook: 'The Central Bangna post is retained only as an unresolved dated shuttle lead with currentness counter-signals.', youtube: 'The park-and-ride walkthrough is dated visual context only; depot content does not create a public anchor.' }),
    platformReceipt({ label: 'วัดศรีเอี่ยม Bang Na District', platform: 'Bangkok web portal', channel: 'official_web', accessOutcome: 'opened_results', results: [rejected('https://webportal.bangkok.go.th/bangna/page/sub/2002/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%A8%E0%B8%A3%E0%B8%B5%E0%B9%80%E0%B8%AD%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%A1', 'rejected_unverifiable_claim', 'The page contains placeholder Lorem Ipsum text and is unusable for factual claims.')], outcome: 'Source-quality failure preserved as a rejected result; it contributes no source or claim.' }),
    platformReceipt({ label: 'MRT Si Iam Station image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AMRT_Si_Iam_Station.jpg', 'rejected_other_documented_reason', 'Exact rights metadata is known, but direct original, camera location, privacy and story fit remain incomplete.')], outcome: 'Exact file inspected; media gap retained.' }),
  ],
  publicData: {
    primaryAudienceTh: ['นักเดินทางอิสระแบบไม่ใช้รถที่ต้องแยกการต่อรถ วัด และ Central ออกจากกันก่อนวางแผน', 'คนมีเวลาจำกัดหรือไวต่อแดด ฝน และถนนใหญ่ที่ต้องการรู้ว่าเส้นเชื่อมใดยังไม่ยืนยัน'],
    mappedClaimIds: sriClaims.map((row) => row.claimId), routeCandidateIds: [], modules: sriModules,
    limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะทางข้ามและการต่อยังไม่ยืนยัน', 'ตารางรถ ค่าจอด ที่ว่าง และเงื่อนไขต้องตรวจสด', 'รายงานวัดและน้ำท่วมอยู่คนละ grain กับการเข้าถึงวันนี้', 'รถรับส่งยังไม่มีคำยืนยันที่มีวันที่ชัด'],
    quality: quality({ strengthsTh: ['แยกสามจุดประสงค์แทนการวาดเส้นเดินปลอม', 'ใช้รายละเอียดอาคารจอดแล้วจรแบบมีผู้ให้บริการและคำเตือนความสด', 'เก็บหน้าราชการที่เป็น Lorem Ipsum เป็น rejected receipt ไม่ใช่หลักฐาน'], gaps: [sourceGap('transfer', 'รถรับส่งและทางต่อปัจจุบันยังไม่ยืนยัน', 'อาจทำให้คนติดอยู่ผิดจุดหรือข้ามถนนเสี่ยง', 'คำยืนยันผู้ให้บริการที่มีวันที่และแผนทางกลับ'), sourceGap('crossings_weather', 'ทางข้าม ร่มเงา และแผนฝนยังไม่สำรวจ', 'กระทบคนเดินช้า ผู้ใช้รถเข็น และผู้ไวต่อความร้อน', 'สำรวจสองสภาพอากาศพร้อมจุดพักและห้องน้ำ'), sourceGap('temple', 'เวลา พิธี และทางเข้าวัดยังไม่มีแหล่งเจ้าของตรง', 'อาจให้คำแนะนำที่รบกวนหรือใช้ไม่ได้', 'ป้ายและคำยืนยันจากวัดปัจจุบัน')], nextActionsTh: ['ยืนยันรถรับส่งและทางกลับ', 'สำรวจทางข้าม แดด ฝน ห้องน้ำ และที่นั่ง', 'ยืนยันธรณีวัดกับผู้ดูแล', 'ให้คนละคนตรวจเรื่องกับหลักฐานก่อนยกระดับ'] }),
  },
}))

for (const spec of specs) applyC6QualityMaxSpec(spec)
