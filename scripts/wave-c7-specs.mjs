import { c7EditorialTrials } from './wave-c7-editorial-trials.mjs'
import { c7NoticingEvidenceStatus, c7ReaderSurfaces } from './wave-c7-reader-surfaces.mjs'
import { registerC7EnglishDefinition } from './wave-c7-english-localizations.mjs'
import { applyC7C8SpecReaderRemediation } from './wave-c7-c8-reader-remediation.mjs'

const reopenedAt = '2026-08-10'
const RECEIPT_CONTRACT_VERSION = 'citywiki-research-attempt-receipt-contract-v1'
const sourceGroupById = new Map()

const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic, temporal,
  group, caps, supports, limitations, language = 'th', publishedDate = null,
  category = 'place_evidence', receiptOrigin = 'live_direct_open',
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

const candidate = ({ id, name, basket, sourceIds, lat, lon, storyUse, visitorUse, evidenceStatus = 'supported', publishable = false }) => ({
  candidateId: id,
  name,
  candidateClass: 'evidence_node_non_route',
  basket,
  sourceIds,
  coordinates: {
    lat,
    lon,
    source: 'Reference-centroid research plotting point used only to test containment; not a venue entrance or public route point.',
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
      outcome: `Reopened ${row.sourceId}; retained only the exact place, authority, date and claim caps recorded in the source ledger.`,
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

const platformReceipt = ({ label, platform, channel, accessOutcome = 'no_results', results = [], outcome, roundId = 'R3' }) => ({
  query: `"${label}" ${platform}`,
  channel,
  platform,
  accessOutcome: results.length
    ? 'opened_results'
    : ['opened_results', 'no_results', 'blocked_dynamic_or_login', 'blocked_robots_or_rate_limit', 'network_or_tool_failure', 'not_attempted_with_reason'].includes(accessOutcome)
      ? accessOutcome
      : 'network_or_tool_failure',
  results,
  outcome,
  roundId,
})
const rejectedDisposition = (disposition) => ({
  rejected_blocked: 'rejected_other_documented_reason',
  rejected_discovery_only: 'rejected_unverifiable_claim',
  rejected_stale_ugc: 'rejected_stale_or_undated',
  rejected_privacy_dignity_currentness: 'rejected_rights_or_privacy',
  rejected_redirected_wrong_result: 'rejected_wrong_entity',
  rejected_wrong_or_unstable_geocoding: 'rejected_wrong_entity',
  rejected_wrong_story_fit: 'rejected_other_documented_reason',
})[disposition] || disposition
const rejected = (url, disposition, rejectionReason, finalUrl = null) => ({ url, ...(finalUrl ? { finalUrl } : {}), disposition: rejectedDisposition(disposition), rejectionReason })

const standardPlatformReceipts = (label, overrides = {}) => [
  platformReceipt({ label, platform: 'Google Maps', channel: 'map_platform', accessOutcome: overrides.googleAccess || 'no_results', results: overrides.googleResults || [], outcome: overrides.google || 'No stable exact readable result was retained; no review, hour, route or coordinate claim is reconstructed.' }),
  platformReceipt({ label, platform: 'Wongnai', channel: 'review_platform', accessOutcome: overrides.wongnaiAccess || 'no_results', results: overrides.wongnaiResults || [], outcome: overrides.wongnai || 'No additional exact readable result supported a current factual clause.' }),
  platformReceipt({ label, platform: 'Michelin', channel: 'review_platform', accessOutcome: 'no_results', outcome: overrides.michelin || 'No exact result suitable for a factual place or operation claim was retained.' }),
  platformReceipt({ label, platform: 'Facebook', channel: 'official_social', accessOutcome: 'blocked_dynamic_or_login', outcome: overrides.facebook || 'Direct governance and currentness could not be validated in the research environment; snippets were excluded.' }),
  platformReceipt({ label, platform: 'Instagram', channel: 'public_social_ugc', accessOutcome: 'no_results', outcome: overrides.instagram || 'No canonically readable exact result suitable for factual support was found.' }),
  platformReceipt({ label, platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'blocked_dynamic_or_login', outcome: overrides.tiktok || 'Robots or dynamic access prevented an exact readable result; no snippet was promoted.' }),
  platformReceipt({ label, platform: 'YouTube', channel: 'video_ugc', accessOutcome: overrides.youtubeAccess || 'no_results', results: overrides.youtubeResults || [], outcome: overrides.youtube || 'No readable exact video result was retained as factual support.' }),
]

const quality = ({ confidence = 'medium', strengthsTh, gaps, nextActionsTh }) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence,
  strengthsTh,
  gaps,
  nextActionsTh,
  indexedPublicationBlocked: true,
})
const sourceGap = (code, descriptionTh, riskTh, neededEvidenceTh, severity = 'high') => ({ code, severity, status: 'open', descriptionTh, riskTh, neededEvidenceTh })

const commonReviewNotes = [
  'Internal evidence-bound draft only; no indexed publication or activation is authorised.',
  'The supplied reference geometry was used only for search and containment checks, never as an administrative, legal, cadastral or community-consensus fact.',
  'Contextual intelligence seeded questions only; generated rhythm, persona, daypart and causal stories were not promoted.',
  'Unknown current operation, crossings and end-to-end access remain unknown beside the claim they could change.',
  'No personal contact, private threshold or unconsented person is exposed.',
]

const primaryReaderByPrefix = {
  sum: 'คนตามรสชาติที่อยากเข้าใจวิธีทำหนึ่งเรื่อง โดยพร้อมให้โรงพยาบาล วัด และงานบริการเมืองมาก่อนการมาเยือน',
  sgh: 'คนสนใจขนส่งทางน้ำที่อยากเข้าใจชื่อซังฮี้ และพร้อมยืนยันฝั่งไปกับฝั่งกลับก่อนวางแผน',
  ktm: 'คนทำอาหารและนักอ่านเมืองที่อยากเห็นงานวัตถุดิบโดยไม่ขวางรถเข็น ไม่ถ่ายคนเป็นฉาก และพร้อมตรวจเวลาเอง',
  brk: 'คนที่อยากเข้าใจบางรักผ่านบ้านกับของใช้ธรรมดา มากกว่าการเก็บแลนด์มาร์ก และพร้อมเคารพผู้ดูแลแต่ละแห่ง',
}

const makePrewriting = ({ prefix, truth, claims }) => {
  const editorial = c7EditorialTrials[prefix]
  if (!editorial) throw new Error(`${prefix}: C7 editorial trials missing`)
  const atoms = claims.slice(0, 6).map((row, index) => ({
    smallTrueThingId: `${prefix}-truth-${index + 1}`,
    text: row.publicWording,
    claimId: row.claimId,
    class: ['institution_detail', 'dated_tension', 'wayfinding_detail', 'ordinary_work', 'scope_boundary', 'respect_cue'][index],
    status: 'publishable_supported',
  }))
  const claimIds = new Set(claims.map((row) => row.claimId))
  for (const row of [...editorial.storySpines, ...editorial.hookTrials]) {
    if (!(row.supportingClaimIds || []).length || row.supportingClaimIds.some((claimId) => !claimIds.has(claimId))) throw new Error(`${prefix}: invalid editorial evidence binding`)
  }
  if (editorial.storySpines.length < 5 || editorial.hookTrials.length !== 12) throw new Error(`${prefix}: editorial trial count mismatch`)
  if (new Set(editorial.hookTrials.map((row) => row.text.trim().toLocaleLowerCase('th-TH'))).size !== 12) throw new Error(`${prefix}: duplicate hook text`)
  if (editorial.hookTrials.some((row) => Number.isFinite(row.score))) throw new Error(`${prefix}: mechanical editorial score forbidden`)
  return {
    placeTruth: { oneSentence: truth, strongestDetail: atoms[0].text, counterTruth: editorial.counterTruth, localAgency: editorial.localAgency },
    readerContract: {
      primaryReader: primaryReaderByPrefix[prefix],
      primaryAudience: 'นักเดินทางอิสระที่ต้องการเข้าใจพื้นที่ก่อนตัดสินใจและพร้อมปรับแผนตามหลักฐานปัจจุบัน',
      secondaryAudience: 'คนไม่ใช้รถ คนมีเวลาจำกัด และผู้ที่ต้องรู้ข้อจำกัดด้านการเดินหรือการเข้าถึงล่วงหน้า',
      decisionPromise: 'ให้ตัวตน ความน่าสนใจ ความเหมาะและไม่เหมาะ พร้อมสิ่งที่ยังต้องตรวจ โดยไม่แต่งเส้นทาง',
      misfit: 'ไม่ใช่เช็กลิสต์ร้านดัง ไม่รับรองเวลาเปิด ความสะดวก หรือทางเดินต่อเนื่อง',
    },
    routeSpine: { thesis: 'withheld_until_arrival_crossing_return_and_current_operation_are_evidenced', routeWithheld: true, selectedCandidateIds: [], arrivalLogic: 'not_published', returnLogic: 'not_published', mainFriction: 'current access and end-to-end path evidence missing' },
    smallTrueThings: atoms,
    nonTransferableSentences: atoms.slice(0, 4).map((row) => row.text),
    storySpines: editorial.storySpines.map((row, index) => ({ spineId: `${prefix}-spine-${index + 1}`, ...row })),
    hookTrials: editorial.hookTrials.map((row, index) => ({ hookId: `${prefix}-hook-${index + 1}`, ...row })),
  }
}

const makeSourceModules = ({
  prefix, scopeNote, truthStatement, quickAnswer, goodFor, lessIdealFor, mainFriction,
  headline, pullLine, paragraphs, chapters, honestNote, aftertaste, claims,
  comfort, etiquette, faqs, routeTitle, routeMapNote, routeArrival, routeTiming,
  surface: providedSurface,
}) => {
  const surface = providedSurface || c7ReaderSurfaces[prefix]
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const evidence = (claimIds) => ({
    claimIds: [...new Set(claimIds)],
    sourceIds: [...new Set(claimIds.flatMap((claimId) => claimById.get(claimId).support.map((row) => row.sourceId)))],
  })
  const combineEvidence = (...rows) => ({ claimIds: [...new Set(rows.flatMap((row) => row.claimIds))], sourceIds: [...new Set(rows.flatMap((row) => row.sourceIds))] })
  const bindingMaps = (bindings, status) => ({
    claimRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.claimIds])),
    sourceRefs: Object.fromEntries(Object.entries(bindings).map(([field, row]) => [field, row.sourceIds])),
    evidenceStatus: Object.fromEntries(Object.keys(bindings).map((field) => [field, status])),
  })
  const scopeEvidence = evidence([claims[0].claimId, claims.at(-1).claimId])
  const truthEvidence = evidence([claims[0].claimId, claims.at(-1).claimId])
  const quickEvidence = evidence([claims[1].claimId, claims.at(-1).claimId])
  const goodForEvidence = evidence([claims[3].claimId, claims.at(-1).claimId])
  const lessIdealForEvidence = evidence([claims[1].claimId, claims[2].claimId])
  const frictionEvidence = evidence([claims[1].claimId, claims[2].claimId, claims.at(-1).claimId])
  return {
    evidenceBindingContractVersion: 'citywiki-reader-decision-evidence-binding-v1',
    scopeNote,
    ...bindingMaps({ scopeNote: scopeEvidence }, 'editorial_synthesis_from_bound_claims'),
    identity: { truthStatement, quickAnswer, ...bindingMaps({ truthStatement: truthEvidence, quickAnswer: quickEvidence }, 'editorial_synthesis_from_bound_claims') },
    decision: { goodFor, lessIdealFor, recommendedDuration: null, mainFriction, ...bindingMaps({ goodFor: goodForEvidence, lessIdealFor: lessIdealForEvidence, mainFriction: frictionEvidence }, 'editorial_allowance_from_supported_scope_not_field_timed') },
    story: {
      headline,
      pullLine,
      paragraphs: paragraphs.map((row) => ({ text: row.text, ...evidence(row.claimIds) })),
      chapters,
      honestNote,
      aftertaste,
      ...bindingMaps({ headline: truthEvidence, pullLine: combineEvidence(truthEvidence, goodForEvidence), aftertaste: combineEvidence(truthEvidence, quickEvidence) }, 'editorial_synthesis_from_bound_claims'),
    },
    routeDraft: {
      routeWithheld: true,
      title: routeTitle,
      mapNote: routeMapNote,
      arrival: routeArrival,
      timing: routeTiming,
      friction: mainFriction,
      stops: [],
      steps: chapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })),
      ...bindingMaps({ title: frictionEvidence, mapNote: scopeEvidence, arrival: combineEvidence(scopeEvidence, frictionEvidence), timing: frictionEvidence, friction: frictionEvidence }, 'withheld'),
    },
    noticingDraft: claims.map((row) => ({ noticingId: `${prefix}-noticing-${row.claimId.split('-claim-')[1]}`, title: surface.noticingTitles[row.claimId].th, detail: row.publicWording, claimIds: [row.claimId], sourceIds: row.support.map((support) => support.sourceId), evidenceStatus: c7NoticingEvidenceStatus(row.claimId) })),
    comfortRespectDraft: {
      comfort,
      etiquette,
      items: surface.respect.map((row, index) => ({ respectId: `${prefix}-respect-${index + 1}`, title: row.titleTh, note: row.noteTh, ...evidence(row.claimIds), guidanceStatus: 'editorial_guidance_from_bound_context' })),
    },
    faqDrafts: faqs,
  }
}

const makeResearchSpec = ({
  locale, aliases, semanticFeature, sameNameConfusions, entityStatus, entityEvidence,
  sources, candidates, claims, conflicts, prewriting, failedGateCodes, documentedDowngrades,
  unresolvedGaps, boundaryIssues, media = [], mediaSelectionReview, mediaNote, reviewNotes,
  publicData, receipts,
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
  media,
  ...(mediaSelectionReview ? { mediaSelectionReview } : {}),
  prewriting,
  recommendedOutputType: 'source_limited_planning_draft',
  failedGateCodes,
  documentedDowngrades,
  unresolvedGaps,
  saturationReason: 'Exact retained and rejected results were reopened at result level, but saturation is not claimed; unresolved current and physical conditions still require an owner response or direct observation.',
  boundaryIssues,
  mediaNote,
  reviewNotes: [...commonReviewNotes, ...reviewNotes],
  public: publicData,
})

export const specs = []

// Reused by later evidence-rebuild waves. These helpers retain the same strict
// receipt, claim-binding and source-limited projection contract while allowing
// each wave to supply its own human-authored reader surface.
export {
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
}

// Suan Mali -----------------------------------------------------------------
const sumId = '746242dc-d017-4a18-ab79-4e97b74dfab4'
const sumPoint = { lat: 13.750709, lon: 100.511454 }
const sumSources = [
  source({ id: 'sum-src-cpud-parking', url: 'https://webportal.bangkok.go.th/cpud/page/sub/18974/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%AB%E0%B8%99%E0%B9%88%E0%B8%A7%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99/0/info/514129/-%E0%B8%97%E0%B8%B5%E0%B8%A1%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%A7%E0%B8%9E.%E0%B8%A5%E0%B8%87%E0%B8%9E%E0%B8%B7%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%AA%E0%B8%B3%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AD%E0%B8%B2%E0%B8%84%E0%B8%B2%E0%B8%A3%E0%B8%88%E0%B8%AD%E0%B8%94%E0%B8%A3%E0%B8%96%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%A1%E0%B8%B0%E0%B8%A5%E0%B8%B4', title: 'ทีมผู้บริหาร สวพ. สำรวจอาคารจอดรถสวนมะลิ', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal survey of a named BMA parking asset and stated improvement-preparation pathway', locator: '6 February 2026 activity text: condition, usage potential, development options and Public Works preparation', geographic: 'BMA Suan Mali parking building', temporal: 'dated 6 February 2026 planning/change signal, not current parking operation', group: 'bma_cpud_parking_survey', caps: ['dated_survey', 'planning_status'], supports: ['named parking-building survey and improvement preparation'], limitations: ['not proof of opening, availability, price, safety or completion'], publishedDate: '2026-02-06' }),
  source({ id: 'sum-src-bmc-parking', url: 'https://bmc.go.th/prbmcnews-070169-06/', title: 'สภากรุงเทพมหานครหารือการลงทุนอาคารจอดรถ', publisher: 'สภากรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated council discussion naming Suan Mali as a BMA parking asset', locator: '7 January 2026 discussion naming Bang Lamphu and Suan Mali and saying investment questions require study', geographic: 'two BMA parking assets including Suan Mali', temporal: 'dated council discussion; not an operating notice', group: 'bangkok_metropolitan_council', caps: ['dated_policy_discussion'], supports: ['investment questions remained under study'], limitations: ['not parking operation or visitor guidance'], publishedDate: '2026-01-07' }),
  source({ id: 'sum-src-monitor-parking', url: 'https://monitor.bangkok.go.th/mobile/myproject.php?pid=14000000-2755', title: 'ประวัติโครงการบริหารอาคารจอดรถใกล้ตลาดสวนมะลิ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated project-history record', locator: '2023 project holds and progress history for private management near Suan Mali Market', geographic: 'named Suan Mali parking-management project', temporal: '2023 history only', group: 'bma_legacy_project_monitor', caps: ['dated_project_history'], supports: ['earlier management-process history'], limitations: ['not present operation or present construction'], publishedDate: '2023' }),
  source({ id: 'sum-src-motorcycle-inventory', url: 'https://webportal.bangkok.go.th/public/user_files_editor/83/ITA/2568/O10_2.pdf', title: 'บัญชีวินรถจักรยานยนต์รับจ้างกรุงเทพมหานคร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated official stand inventory', locator: 'rows naming Suan Mali Soi 1 behind Wat Disa and beside Klang Hospital', geographic: 'two named stand records in the Suan Mali service area', temporal: 'FY2025 inventory; current availability unverified', group: 'bma_motorcycle_stand_inventory', caps: ['dated_stand_inventory'], supports: ['two stand-name records'], limitations: ['not timetable, fare, operator quality, availability or safety'] }),
  source({ id: 'sum-src-klang-hospital', url: 'https://web.klanghospital.go.th/', title: 'โรงพยาบาลกลาง', publisher: 'โรงพยาบาลกลาง สำนักการแพทย์ กรุงเทพมหานคร', channel: 'operator_or_owner', grade: 'A', authority: 'current institutional identity and hospital service portal', locator: 'official home and patient-service navigation', geographic: 'Klang Hospital institution', temporal: 'current site reopened 2026-08-10; individual service details may change', group: 'klang_hospital_operator', caps: ['institutional_identity', 'service_context'], supports: ['hospital as an active care institution'], limitations: ['not a visitor attraction or neighbourhood-general rhythm'] }),
  source({ id: 'sum-src-klang-ipd', url: 'https://web.klanghospital.go.th/service/ipd.php', title: 'บริการผู้ป่วยใน โรงพยาบาลกลาง', publisher: 'โรงพยาบาลกลาง สำนักการแพทย์ กรุงเทพมหานคร', channel: 'operator_or_owner', grade: 'A', authority: 'hospital-owned inpatient and visitor information', locator: 'ward and visitor-information page', geographic: 'Klang Hospital inpatient service', temporal: 'current page reopened 2026-08-10; recheck live rules', group: 'klang_hospital_operator', caps: ['patient_service_context'], supports: ['care and visitor context'], limitations: ['does not create tourism access or permission to photograph'] }),
  source({ id: 'sum-src-religious-directory', url: 'https://webportal.bangkok.go.th/pomprapsattruphai/page/sub/2495/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%A8%E0%B8%B2%E0%B8%AA%E0%B8%99%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%99', title: 'วัดและศาสนสถานในเขตป้อมปราบศัตรูพ่าย', publisher: 'สำนักงานเขตป้อมปราบศัตรูพ่าย', channel: 'official_web', grade: 'A', authority: 'current district directory for entity and address discovery', locator: 'directory rows including Wat Thepsirin and Wat Disanukaram', geographic: 'district directory grain', temporal: 'current directory page reopened 2026-08-10', group: 'pom_prap_district_directory', caps: ['entity_name', 'address_discovery'], supports: ['named religious institutions in district context'], limitations: ['not visitor opening, ceremony, photography permission or route'] }),
  source({ id: 'sum-src-wongnai-editorial', url: 'https://www.wongnai.com/news/kuaitiao-khuakai-suan-mali', title: 'ก๋วยเตี๋ยวคั่วไก่สวนมะลิ', publisher: 'Wongnai', channel: 'reputable_editorial', grade: 'C', authority: 'dated editorial account of one named food practice', locator: '12 April 2021 article describing charcoal heat, wok method, small shop and a queue at the reporting date', geographic: 'one named Suan Mali khua-kai shop/story', temporal: 'published 12 April 2021; not current operation, queue or quality', group: 'wongnai_editorial_2021', caps: ['dated_method_detail', 'dated_shop_context'], supports: ['charcoal-and-wok detail and historical shop framing'], limitations: ['not present opening, closing day, queue, recipe continuity or quality guarantee'], publishedDate: '2021-04-12' }),
]
const sumClaims = [
  claim({ id: 'sum-claim-hospital', wording: 'เว็บไซต์ทางการของโรงพยาบาลกลางยืนยันตัวตนสถาบันและบริการผู้ป่วยของโรงพยาบาล; เรื่องสวนมะลิจึงต้องวางงานรักษาและผู้ใช้บริการไว้ก่อนสายตาของผู้มาเยือน', type: 'care_institution_context', support: [direct('sum-src-klang-hospital', 'institutional home'), direct('sum-src-klang-ipd', 'inpatient service page')], grain: 'Klang Hospital institution', cap: 'care context only; no tourism access', freshness: 'current' }),
  claim({ id: 'sum-claim-parking-study', wording: 'วันที่ 6 กุมภาพันธ์ 2569 กรุงเทพมหานครลงพื้นที่สำรวจอาคารจอดรถสวนมะลิ ขณะที่การหารือของสภากรุงเทพมหานครวันที่ 7 มกราคมยังบอกว่าประเด็นลงทุนต้องศึกษา; หลักฐานสองชิ้นนี้จึงไม่ใช่คำรับรองว่าจอดรถได้วันนี้', type: 'dated_parking_policy_status', risk: 'high', support: [direct('sum-src-cpud-parking', 'dated survey and preparation'), direct('sum-src-bmc-parking', 'investment questions require study')], grain: 'named BMA parking asset', cap: 'planning/change status; no operating promise', freshness: 'dated' }),
  claim({ id: 'sum-claim-motorcycle-inventory', wording: 'บัญชีทางการปี 2568 มีชื่อวินที่ซอยสวนมะลิ 1 หลังวัดดิสาและข้างโรงพยาบาลกลาง แต่บัญชีนี้ไม่บอกว่ามีรถ ค่าโดยสาร หรือทางขึ้นลงที่ใช้ได้ในเวลาที่ผู้อ่านไป', type: 'dated_mobility_inventory', risk: 'high', support: [direct('sum-src-motorcycle-inventory', 'two named inventory rows')], grain: 'two official stand records', cap: 'inventory only; no current service' }),
  claim({ id: 'sum-claim-worship-context', wording: 'ทำเนียบสำนักงานเขตมีชื่อวัดเทพศิรินทราวาสและวัดดิสานุการามอยู่ในบริบทพื้นที่ แต่การอยู่ในทำเนียบไม่ยืนยันเวลาเข้าหรือสิทธิ์ถ่ายภาพพิธี', type: 'religious_entity_context', support: [direct('sum-src-religious-directory', 'named directory rows')], grain: 'district religious-place directory', cap: 'entity context; no access implication' }),
  claim({ id: 'sum-claim-bowl', wording: 'บทความ Wongnai วันที่ 12 เมษายน 2564 เล่ารายละเอียดไฟถ่าน กระทะ และร้านขนาดเล็กของคั่วไก่สวนมะลิ; รายละเอียดนี้ใช้เล่าร่องรอยวิธีทำได้ แต่ไม่ยืนยันคิว เวลาเปิด หรือคุณภาพวันนี้', type: 'dated_food_method_detail', support: [direct('sum-src-wongnai-editorial', 'charcoal, wok and shop-detail sections')], grain: 'one dated editorial account', cap: 'method/story detail only; current operation withheld', freshness: 'dated' }),
  claim({ id: 'sum-claim-synthesis', wording: 'หลักฐานที่เปิดตรวจแล้วทำให้สวนมะลิเป็นเรื่องของหนึ่งชามในพื้นที่บริการเมือง—มีโรงพยาบาล ศาสนสถาน การเดินทางระยะสั้น และทรัพย์สินจอดรถที่ยังอยู่ในกระบวนการตัดสินใจ—ไม่ใช่วงกินเที่ยวพร้อมใช้', type: 'evidence_bound_story_synthesis', support: [direct('sum-src-klang-hospital', 'institution identity', 'synthesis'), direct('sum-src-religious-directory', 'religious directory', 'synthesis'), direct('sum-src-motorcycle-inventory', 'dated stands', 'synthesis'), direct('sum-src-cpud-parking', 'parking survey', 'synthesis'), direct('sum-src-wongnai-editorial', 'dated food detail', 'synthesis')], grain: 'focused service-district story frame', cap: 'editorial synthesis; no route or whole-area rhythm' }),
]
const sumCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `sum-cand-${index + 1}`, name: ['Klang Hospital care context', 'inpatient-service threshold', 'parking-building survey', 'council investment discussion', 'earlier management history', 'Suan Mali Soi 1 stand record', 'hospital-side stand record', 'Wat Disa directory context', 'Wat Thepsirin directory context', 'charcoal-wok detail', 'shop-currentness gap', 'service-district story decision'][index], basket: ['care', 'care_threshold', 'public_asset', 'policy', 'project_history', 'mobility', 'mobility', 'worship', 'worship', 'food_method', 'currentness', 'story_synthesis'][index], sourceIds: [['sum-src-klang-hospital'], ['sum-src-klang-ipd'], ['sum-src-cpud-parking'], ['sum-src-bmc-parking'], ['sum-src-monitor-parking'], ['sum-src-motorcycle-inventory'], ['sum-src-motorcycle-inventory'], ['sum-src-religious-directory'], ['sum-src-religious-directory'], ['sum-src-wongnai-editorial'], ['sum-src-wongnai-editorial'], ['sum-src-klang-hospital', 'sum-src-cpud-parking', 'sum-src-wongnai-editorial']][index], ...sumPoint, storyUse: 'Evidence node for the service-district story; never a route stop.', visitorUse: 'Use only to decide what still needs a live check.' }))
const sumPrewriting = makePrewriting({ prefix: 'sum', truth: 'สวนมะลิเล่าได้ผ่านหนึ่งชามที่อยู่ท่ามกลางงานรักษา การสักการะ และทรัพย์สินเมืองที่ยังเปลี่ยนแปลง', claims: sumClaims })
const sumChapters = [
  { chapterId: 'sum-scene-care', kicker: 'พื้นที่บริการก่อนพื้นที่ชม', title: 'เริ่มจากการไม่ขวางงานรักษา', body: `${sumClaims[0].publicWording} ${sumClaims[2].publicWording}`, claimIds: ['sum-claim-hospital', 'sum-claim-motorcycle-inventory'], sourceIds: ['sum-src-klang-hospital', 'sum-src-klang-ipd', 'sum-src-motorcycle-inventory'], respectNote: 'ให้ผู้ป่วย ญาติ เจ้าหน้าที่ และรถบริการผ่านก่อนเสมอ' },
  { chapterId: 'sum-scene-bowl', kicker: 'รายละเอียดเล็กที่มีวันที่', title: 'ไฟใต้กระทะ ไม่ใช่คำสัญญาเรื่องคิว', body: `${sumClaims[4].publicWording} ${sumClaims[5].publicWording}`, claimIds: ['sum-claim-bowl', 'sum-claim-synthesis'], sourceIds: ['sum-src-wongnai-editorial', 'sum-src-klang-hospital', 'sum-src-cpud-parking'], respectNote: 'ถามก่อนถ่ายคนทำงาน ร้าน หรือผู้รออาหาร' },
  { chapterId: 'sum-scene-city', kicker: 'เมืองยังตัดสินใจ', title: 'การสำรวจอาคารจอดรถไม่ใช่ที่จอดพร้อมใช้', body: `${sumClaims[1].publicWording} ${sumClaims[3].publicWording}`, claimIds: ['sum-claim-parking-study', 'sum-claim-worship-context'], sourceIds: ['sum-src-cpud-parking', 'sum-src-bmc-parking', 'sum-src-religious-directory'] },
]
const sumModules = makeSourceModules({ prefix: 'sum', scopeNote: 'ฉบับนี้อ่านสวนมะลิผ่านโรงพยาบาลกลาง บันทึกทรัพย์สินเมือง ทำเนียบศาสนสถาน และรายละเอียดคั่วไก่ที่มีวันที่ โดยไม่รับรองทางเดินหรือการเปิดวันนี้', truthStatement: 'หนึ่งชามทำให้เห็นสวนมะลิได้ เมื่อเราไม่ลืมว่างานรักษา การสักการะ และบริการเมืองเกิดขึ้นก่อนการมาเยือน', quickAnswer: 'เหมาะกับคนที่อยากตามรายละเอียดอาหารหนึ่งเรื่องและพร้อมตรวจร้านสด; ยังไม่เหมาะกับผู้ที่ต้องการเวลาแน่นอน ที่จอดรับรอง หรือเส้นทางจากรถไฟ', goodFor: 'นักอ่านเมืองที่สนใจวิธีทำอาหารเล็ก ๆ ควบคู่กับการทำงานของสถาบันและทรัพย์สินสาธารณะ', lessIdealFor: 'ผู้ที่ต้องพึ่งที่จอด การต่อรถ เวลาเปิด หรือทางเดินต่อเนื่องที่ยืนยันแล้ว', mainFriction: 'สถานะร้าน ที่จอด การต่อรถ ทางข้าม ความร้อน ห้องน้ำ ที่นั่ง และทางกลับยังไม่ยืนยันแบบต้นทางถึงปลายทาง', headline: 'ตามไฟใต้กระทะไปสวนมะลิ—โดยไม่ทำให้โรงพยาบาลและวัดเป็นฉาก', pullLine: 'เสน่ห์ของหนึ่งชามชัดขึ้นเมื่อเรารู้ว่าใครกำลังใช้พื้นที่เพื่อรักษา สักการะ ทำงาน และเดินทาง', paragraphs: sumChapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })), chapters: sumChapters, honestNote: 'ข้อมูลอาหารมีวันที่ปี 2564 และข้อมูลทรัพย์สินเมืองเป็นการสำรวจ/หารือ ไม่ใช่สถานะใช้งานวันนี้', aftertaste: 'สวนมะลิสอนว่ารายละเอียดอาหารที่ดีไม่ต้องยึดพื้นที่ทั้งย่านมาเป็นฉาก', claims: sumClaims, comfort: ['เว้นทางเข้าโรงพยาบาลและทางทำงาน', 'พกแผนสำรองหากร้านหรือที่จอดใช้ไม่ได้'], etiquette: ['ถามก่อนถ่ายคนและร้าน', 'ให้พิธีและผู้สักการะมาก่อน', 'ไม่ตีความผู้ป่วยเป็นบรรยากาศ'], faqs: [{ q: 'จอดรถที่อาคารสวนมะลิได้ไหม?', a: 'หลักฐานปี 2569 เป็นการสำรวจและหารือ ยังไม่ใช่ประกาศการให้บริการ' }, { q: 'ร้านคั่วไก่เปิดกี่โมง?', a: 'แหล่งที่ใช้เล่าเรื่องเป็นบทความปี 2564 และหน้าร้านที่พบให้ข้อมูลขัดกัน จึงต้องตรวจร้านในวันไป' }, { q: 'มีวินใกล้โรงพยาบาลไหม?', a: 'บัญชีปี 2568 มีสองชื่อ แต่ไม่รับรองรถ ค่าโดยสาร หรือเวลาปัจจุบัน' }, { q: 'ทำไมไม่มีเส้นทาง?', a: 'ยังไม่มีหลักฐานครบเรื่องทางข้าม ทางเข้า การต่อ และทางกลับ' }], routeTitle: 'ไม่มีเส้นทางจนกว่าร้าน การมาถึง และทางกลับจะตรวจพร้อมกัน', routeMapNote: 'จุดในข้อมูลใช้แสดงความสัมพันธ์ของหลักฐาน ไม่รับรองทางเดินหรือสิทธิ์เข้า', routeArrival: 'ยังไม่เลือกจุดเริ่มเพราะที่จอด การต่อรถ และทางข้ามยังไม่มีหลักฐานปัจจุบันที่ครบ', routeTiming: 'ไม่กำหนดเวลาเพราะร้าน การจอด และการใช้พื้นที่สถาบันเปลี่ยนได้' })
specs.push(makeResearchSpec({ locale: { id: sumId, rank: 28, slug: 'suan-mali', nameTh: 'สวนมะลิ', nameEn: 'Suan Mali' }, aliases: ['สวนมะลิ', 'Suan Mali'], semanticFeature: 'focused service-district story around one dated food practice, Klang Hospital, worship context and public-asset change', sameNameConfusions: ['The named food story does not define every shop or the whole area.', 'Parking-building planning records are not current parking operation.', 'District religious listings are not visitor-access notices.'], entityStatus: 'resolved_focused_service_district_story_route_withheld', entityEvidence: ['sum-src-klang-hospital', 'sum-src-cpud-parking', 'sum-src-religious-directory', 'sum-src-wongnai-editorial'], sources: sumSources, candidates: sumCandidates, claims: sumClaims, conflicts: [{ conflictId: 'sum-conflict-parking-operation', topic: 'planning records versus current parking use', positions: [{ sourceIds: ['sum-src-cpud-parking', 'sum-src-bmc-parking'], statement: '2026 sources show survey and study.' }, { sourceIds: ['sum-src-monitor-parking'], statement: '2023 project history records earlier management process.' }], resolution: 'Omit parking instruction until a dated operating notice is opened.', status: 'omit_pending' }], prewriting: sumPrewriting, failedGateCodes: ['CURRENT_SHOP_OPERATION_UNVERIFIED', 'PARKING_OPERATION_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED', 'MEDIA_GAP'], documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no parking promise', 'no current hours', 'no hero'], unresolvedGaps: ['current shop owner, hours and closing day', 'parking opening, price, entrance and pedestrian connection', 'current motorcycle service', 'crossings, shade, seating, toilets and return', 'worship access and photography rules'], boundaryIssues: ['Reference containment helps keep the search focused but does not define an official neighbourhood or guarantee a usable connection.'], mediaNote: 'No image passed currentness and story-fit review: the 2013 streetscape is archival and does not represent the selected bowl-inside-service-district story.', reviewNotes: ['Keep the hospital as care context, never an attraction.', 'Do not imply continuous construction.', 'Keep the 2021 food detail dated.'], receipts: [...standardPlatformReceipts('สวนมะลิ Suan Mali', { wongnaiAccess: 'blocked_dynamic_or_login', wongnaiResults: [rejected('https://www.wongnai.com/restaurants/8342oX', 'rejected_blocked', 'Exact entity page was unsafe/unreadable in the research environment; volatile hours were excluded.'), rejected('https://www.wongnai.com/restaurants/12987kd', 'rejected_blocked', 'Exact entity page was unsafe/unreadable; conflicting hour snippets were excluded.')], wongnai: 'Two exact restaurant pages were attempted and blocked; the separate 2021 editorial is the only retained food-detail source.', youtubeAccess: 'blocked_dynamic_or_login', youtubeResults: [rejected('https://www.youtube.com/watch?v=QfJuZFRZeIc', 'rejected_blocked', 'Exact video fetch failed; no observation was reconstructed.'), rejected('https://www.youtube.com/watch?v=-Fiszd4kJGA', 'rejected_blocked', 'Exact video fetch failed; no observation was reconstructed.')], youtube: 'Both handoff videos failed exact fetch and remain rejected.' }), platformReceipt({ label: 'Suan Mali road procurement info 494254', platform: 'BMA district procurement', channel: 'official_web', accessOutcome: 'blocked_unsafe_url', results: [rejected('https://webportal.bangkok.go.th/pomprapsattruphai/page/sub/18168/%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A8%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%8B%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%88%E0%B9%89%E0%B8%B2%E0%B8%87-e-bidding/0/info/494254', 'rejected_blocked', 'Canonical recovery identified info/494254 but the exact page was unsafe to open; no road-condition claim retained.')], outcome: 'Rejected at result level; search snippets did not become evidence.', roundId: 'R1' }), platformReceipt({ label: 'Luang Phlap Phla Chai Wat Thepsirin image', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3ALuang_-Phlap_phla_Chai%2C_Wat_Thepsirin%2C_bangkok_-_panoramio.jpg', 'rejected_other_documented_reason', 'Rights and coordinates were readable, but the 2013 streetscape failed currentness and selected-story fit; no hero.')], outcome: 'Exact page reopened; candidate withheld after story/currentness review.', roundId: 'R4.5' })], media: [], mediaSelectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_after_review', note: 'No prior carry-forward seed applies; the newly inspected 2013 streetscape does not fit the selected story.' }, publicData: { primaryAudienceTh: ['นักเดินทางอิสระที่อยากเข้าใจอาหารหนึ่งเรื่องในบริบทงานบริการเมือง', 'คนไม่ใช้รถหรือมีเวลาจำกัดที่พร้อมตรวจร้านและการเดินทางสด'], mappedClaimIds: sumClaims.map((row) => row.claimId), routeCandidateIds: [], modules: sumModules, limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะการมาถึง ทางข้าม และทางกลับยังไม่ยืนยัน', 'บทความอาหารเป็นปี 2564 ไม่ยืนยันคิวหรือเวลาเปิดวันนี้', 'การสำรวจอาคารจอดรถไม่ใช่ประกาศให้บริการ', 'ทำเนียบวัดและบัญชีวินไม่ใช่เวลาเปิดหรือบริการสด', 'ไม่มีภาพหลักที่ผ่านความร่วมสมัยและความเข้ากับเรื่อง'], quality: quality({ strengthsTh: ['มีแกนเรื่องเฉพาะหนึ่งชามในพื้นที่บริการ ไม่ใช่ย่านอาหารเหมารวม', 'วางงานรักษาและการสักการะไว้ก่อนการมาเยือน', 'แยกการสำรวจทรัพย์สินเมืองออกจากการให้บริการจริง'], gaps: [sourceGap('shop_currentness', 'เวลา วันหยุด และการดำเนินงานของร้านยังไม่ยืนยันจากเจ้าของ', 'ผู้อ่านอาจไปเสียเที่ยว', 'หน้าเจ้าของหรือการยืนยันในวันเดินทาง'), sourceGap('arrival_return', 'ที่จอด การต่อรถ ทางข้าม และทางกลับยังไม่ครบ', 'กระทบคนไม่ใช้รถและผู้มีข้อจำกัดการเดิน', 'ตรวจต้นทางถึงปลายทางพร้อมทางกลับ'), sourceGap('media_story_fit', 'ภาพที่พบเป็นถนนปี 2556 และไม่รับใช้แกนเรื่อง', 'อาจทำให้เข้าใจว่าสภาพปัจจุบันเหมือนเดิม', 'ภาพปัจจุบันที่มีสิทธิ์ ตำแหน่ง และศักดิ์ศรีครบ')], nextActionsTh: ['ยืนยันร้านกับเจ้าของ', 'ตรวจทางมาและทางกลับจริง', 'หาภาพที่รับใช้เรื่องโดยไม่ถ่ายผู้ป่วยหรือผู้สักการะ'] }) } }))

// Sang Hee ------------------------------------------------------------------
const sghId = 'bbe945f8-ca7f-4841-be46-a05dc04a9fc5'
const sghPoint = { lat: 13.777991, lon: 100.506443 }
const sghSources = [
  source({ id: 'sgh-src-operator-schedule', url: 'https://www.chaophrayaexpressboat.com/chaophrayaexpressboat?lang=en', title: 'Chao Phraya Express Boat schedule', publisher: 'Chao Phraya Express Boat', channel: 'operator_or_owner', grade: 'A', authority: 'operator schedule and effective date', locator: 'schedule effective 24 June 2026; orange daily and other services by weekday on the opened page', geographic: 'operator network, not a single pier-side audit', temporal: 'effective 24 June 2026; recheck before travel', group: 'chaophraya_express_boat_operator', caps: ['dated_schedule', 'service_day_categories'], supports: ['effective date and broad service-day distinctions'], limitations: ['not every departure, exact boarding bank, end-to-end access or safe return'], language: 'en', publishedDate: '2026-06-24' }),
  source({ id: 'sgh-src-operator-directory', url: 'https://www.chaophrayaexpressboat.com/directory?lang=en', title: 'Chao Phraya Express Boat directory', publisher: 'Chao Phraya Express Boat', channel: 'operator_or_owner', grade: 'A', authority: 'operator pier naming and route-icon context', locator: 'directory row Krung Thon Bridge (Sang Hee)', geographic: 'named pier in operator directory', temporal: 'current directory reopened 2026-08-10', group: 'chaophraya_express_boat_operator', caps: ['pier_name', 'operator_directory_presence'], supports: ['Krung Thon Bridge (Sang Hee) naming'], limitations: ['not boarding bank, exact N-number proof, crossing, step-free access or return'] }),
  source({ id: 'sgh-src-otp-reopen', url: 'https://www.otp.go.th/post/view/5604', title: 'เปิดใช้ท่าเรือสะพานกรุงธนด้านเหนืออีกครั้ง', publisher: 'สำนักงานนโยบายและแผนการขนส่งและจราจร', channel: 'official_web', grade: 'A', authority: 'dated government reopening history after damage', locator: '24 February 2022 reopening notice for north-side pier', geographic: 'Krung Thon Bridge/Sang Hee north-side pier', temporal: 'historical status on 24 February 2022 only', group: 'otp_pier_reopening_notice', caps: ['dated_damage_reopening_history'], supports: ['reopened after damage in 2022'], limitations: ['not present status, accessibility or service side'], publishedDate: '2022-02-24' }),
  source({ id: 'sgh-src-marine-survey', url: 'https://md.go.th/wp-content/uploads/2023/05/PDF%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C-%E0%B8%9E%E0%B8%B6%E0%B8%87%E0%B8%9E%E0%B8%AD%E0%B9%83%E0%B8%88%E0%B8%97%E0%B9%88%E0%B8%B2%E0%B9%80%E0%B8%A3%E0%B8%B7%E0%B8%AD2566.pdf', title: 'รายงานสำรวจความพึงพอใจผู้ใช้ท่าเรือ 2566', publisher: 'กรมเจ้าท่า', channel: 'official_web', grade: 'A', authority: 'dated official pier-user survey at disclosed respondent grain', locator: 'P30 row: ท่าสะพานกรุงธน (ท่าซังฮี้) (ด้านใต้), n=2 and scored items', geographic: 'south-side Krung Thon/Sang Hee survey row', temporal: 'FY2023 survey; not a current audit', group: 'marine_department_pier_survey_2023', caps: ['dated_survey_row', 'respondent_count'], supports: ['south-side pier included with two responses'], limitations: ['n=2 cannot represent all users or current conditions'], publishedDate: '2023' }),
  source({ id: 'sgh-src-thaipbs-disruption', url: 'https://www.thaipbs.or.th/news/content/342507', title: 'ปิดการจราจรทางน้ำชั่วคราวระหว่างการฝึกขบวนพยุหยาตราทางชลมารค', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated public-broadcast report of one temporary river-operation disruption', locator: '30 July 2024 temporary closure report', geographic: 'specified Chao Phraya operation window', temporal: 'historical example only', group: 'thai_pbs_river_news_2024', caps: ['dated_temporary_disruption'], supports: ['river operations can change under dated notices'], limitations: ['not a current warning or Sang Hee-specific closure'], publishedDate: '2024-07-30' }),
  source({ id: 'sgh-src-hotel-discovery', url: 'https://www.royalriverhotel.com/surrounding/29/', title: 'N16 Krung Thon Bridge pier', publisher: 'Royal River Hotel', channel: 'community_web', grade: 'C', authority: 'adjacent commercial discovery only', locator: 'commercial surrounding page calls pier N16 and describes a five-minute hotel walk', geographic: 'hotel-to-pier commercial context', temporal: 'current commercial page; operation unverified', group: 'royal_river_hotel_commercial', caps: ['discovery_only'], supports: ['commercial N16 lead'], limitations: ['not public-pier authority, accessibility or return-service evidence'], language: 'en' }),
  source({ id: 'sgh-src-commons-2009', url: 'https://commons.wikimedia.org/wiki/File%3AKrung_Thong_Bridge_05499.jpg', title: 'Krung Thong Bridge 05499.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights, date, dimensions and named bridge subject', locator: 'file page: 8 January 2009, dsin_travel, 1280×960, CC BY 2.0; exact original reopened and visually inspected', geographic: 'exact named Krung Thon Bridge subject; camera coordinate not exposed', temporal: 'captured 8 January 2009; structure depiction only', group: 'wikimedia_commons_file_krung_thon_05499', caps: ['media_metadata', 'named_bridge_depiction'], supports: ['reusable bridge-structure image'], limitations: ['not current pier, traffic, flags, access or operation; Wikipedia-derived history excluded'], language: 'en', publishedDate: '2009-01-08' }),
]
const sghClaims = [
  claim({ id: 'sgh-claim-two-names', wording: 'ทำเนียบผู้ให้บริการเขียนชื่อท่าว่า “Krung Thon Bridge (Sang Hee)” ทำให้ชื่อสะพานกรุงธนกับชื่อซังฮี้สัมพันธ์กันในหลักฐานผู้ให้บริการโดยตรง', type: 'operator_naming', support: [direct('sgh-src-operator-directory', 'pier directory row')], grain: 'operator pier-name row', cap: 'name relationship only; no historical etymology or route', freshness: 'current' }),
  claim({ id: 'sgh-claim-operator-directory', wording: 'ทำเนียบเดียวกันยืนยันว่ามีท่าชื่อนี้ในเครือข่าย แต่ไม่ได้ระบุฝั่งขึ้นเรือ ทางข้าม ทางไร้ขั้น หรือฝั่งสำหรับกลับในแผนของผู้อ่าน', type: 'pier_directory_with_access_cap', risk: 'high', support: [direct('sgh-src-operator-directory', 'pier row and route icons')], grain: 'operator directory', cap: 'network presence only; bank and path withheld', freshness: 'current' }),
  claim({ id: 'sgh-claim-schedule-cap', wording: 'หน้าตารางเรือระบุวันที่มีผล 24 มิถุนายน 2569 และแยกวันให้บริการของสายต่างกัน; ตารางระดับเครือข่ายนี้ยังไม่ยืนยันว่าทุกสายหรือทุกเที่ยวจอดซังฮี้ตามเวลาที่ผู้อ่านต้องการ', type: 'dated_operator_schedule_cap', risk: 'high', support: [direct('sgh-src-operator-schedule', 'effective date and service-day rows')], grain: 'operator network schedule', cap: 'dated network service only; exact pier departure/return recheck', freshness: 'current' }),
  claim({ id: 'sgh-claim-reopening-history', wording: 'ประกาศของสำนักงานนโยบายและแผนการขนส่งและจราจรบันทึกว่าท่าด้านเหนือเปิดใช้อีกครั้งวันที่ 24 กุมภาพันธ์ 2565 หลังความเสียหาย; นี่เป็นประวัติความผันผวน ไม่ใช่ข่าวว่าท่ากำลังซ่อมวันนี้', type: 'dated_reopening_history', support: [direct('sgh-src-otp-reopen', 'dated reopening notice')], grain: 'north-side pier in 2022', cap: 'history only; current status withheld', freshness: 'dated' }),
  claim({ id: 'sgh-claim-survey', wording: 'รายงานกรมเจ้าท่าปี 2566 มีแถวของท่าสะพานกรุงธนหรือซังฮี้ด้านใต้ แต่แถวนั้นมีผู้ตอบเพียง 2 ราย จึงใช้ตั้งคำถามได้และใช้แทนประสบการณ์ของผู้โดยสารทั้งหมดไม่ได้', type: 'survey_grain_disclosure', support: [direct('sgh-src-marine-survey', 'P30 south-side row with n=2')], grain: 'two respondents at one pier side', cap: 'tiny-sample survey context only', freshness: 'dated' }),
  claim({ id: 'sgh-claim-synthesis', wording: 'หลักฐานทำให้ซังฮี้อ่านได้ในฐานะชื่อที่เชื่อมสะพานกับท่าเรือ แต่ยังไม่พอทำเส้นทาง เพราะฝั่งขึ้น ฝั่งกลับ ทางต่อ และการเข้าถึงแบบต่อเนื่องยังไม่ยืนยัน', type: 'evidence_bound_river_threshold_synthesis', risk: 'high', support: [direct('sgh-src-operator-directory', 'named pier', 'synthesis'), direct('sgh-src-operator-schedule', 'dated network schedule', 'synthesis'), direct('sgh-src-otp-reopen', 'historical side-specific volatility', 'context_only'), direct('sgh-src-marine-survey', 'south-side survey grain', 'context_only')], grain: 'named bridge-pier relationship', cap: 'story synthesis; no route, accessibility or exact bank promise' }),
]
const sghCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `sgh-cand-${index + 1}`, name: ['operator pier-name row', 'route-icon context', 'effective schedule date', 'orange-line day pattern', 'weekday service distinction', '2022 north-side reopening', '2023 south-side survey row', 'two-response grain', '2024 river disruption example', 'commercial N16 lead', 'bridge visual candidate', 'two-bank story decision'][index], basket: ['identity', 'operator_network', 'currentness', 'service_pattern', 'service_pattern', 'repair_history', 'survey', 'survey_grain', 'volatility', 'discovery', 'media', 'story_synthesis'][index], sourceIds: [['sgh-src-operator-directory'], ['sgh-src-operator-directory'], ['sgh-src-operator-schedule'], ['sgh-src-operator-schedule'], ['sgh-src-operator-schedule'], ['sgh-src-otp-reopen'], ['sgh-src-marine-survey'], ['sgh-src-marine-survey'], ['sgh-src-thaipbs-disruption'], ['sgh-src-hotel-discovery'], ['sgh-src-commons-2009'], ['sgh-src-operator-directory', 'sgh-src-operator-schedule']][index], ...sghPoint, storyUse: 'Evidence node for the bridge/pier naming story; never a route stop.', visitorUse: 'Use only to frame what must be confirmed at the pier.' }))
const sghPrewriting = makePrewriting({ prefix: 'sgh', truth: 'ซังฮี้คือชื่อที่อ่านได้จากสะพานและท่า แต่ยังต้องถามฝั่งก่อนวางทางไปและกลับ', claims: sghClaims })
const sghChapters = [
  { chapterId: 'sgh-scene-name', kicker: 'วงเล็บในทำเนียบ', title: 'ชื่อสะพานกับชื่อท่าแตะกัน', body: `${sghClaims[0].publicWording} ${sghClaims[1].publicWording}`, claimIds: ['sgh-claim-two-names', 'sgh-claim-operator-directory'], sourceIds: ['sgh-src-operator-directory'] },
  { chapterId: 'sgh-scene-time', kicker: 'ตารางมีวันที่', title: 'เครือข่ายไม่ได้ตอบเที่ยวของคุณทุกข้อ', body: `${sghClaims[2].publicWording} ${sghClaims[5].publicWording}`, claimIds: ['sgh-claim-schedule-cap', 'sgh-claim-synthesis'], sourceIds: ['sgh-src-operator-schedule', 'sgh-src-operator-directory', 'sgh-src-otp-reopen', 'sgh-src-marine-survey'], respectNote: 'อย่าหยุดอ่านตารางในทางขึ้นลงและถามเจ้าหน้าที่ก่อนขึ้น' },
  { chapterId: 'sgh-scene-evidence', kicker: 'ประวัติและขนาดตัวอย่าง', title: 'เรื่องเก่าและคำตอบสองคนไม่ใช่สภาพวันนี้', body: `${sghClaims[3].publicWording} ${sghClaims[4].publicWording}`, claimIds: ['sgh-claim-reopening-history', 'sgh-claim-survey'], sourceIds: ['sgh-src-otp-reopen', 'sgh-src-marine-survey'] },
]
const sghModules = makeSourceModules({ prefix: 'sgh', scopeNote: 'ฉบับนี้อ่านซังฮี้ผ่านชื่อในทำเนียบผู้ให้บริการ ตารางที่มีวันที่ ประวัติเปิดท่าซ้ำ และแบบสำรวจที่เปิดเผยขนาดตัวอย่าง โดยไม่เดาฝั่งหรือทางเดิน', truthStatement: 'ซังฮี้น่าสนใจตรงที่ชื่อสะพานกับชื่อท่าอยู่ด้วยกัน แต่การเดินทางจริงต้องเริ่มจากการยืนยันฝั่ง', quickAnswer: 'เหมาะกับคนที่สนใจขนส่งทางน้ำและพร้อมตรวจผู้ให้บริการ; ยังไม่เหมาะกับผู้ที่ต้องการฝั่งขึ้นที่แน่นอน ทางไร้ขั้น หรือการกลับที่รับรองแล้ว', goodFor: 'ผู้อ่านที่อยากเข้าใจว่าชื่อเก่าปรากฏในระบบเรือปัจจุบันอย่างไร โดยยอมแยกเรื่องชื่อออกจากคำแนะนำเดินทาง', lessIdealFor: 'ผู้ใช้รถเข็น คนเดินช้า หรือผู้มีเวลาตายตัวที่ยังไม่มีหลักฐานฝั่งขึ้น ทางต่อ และเที่ยวกลับครบ', mainFriction: 'ฝั่งขึ้น ฝั่งกลับ ทางข้าม ทางลาด สภาพอากาศ เวลารอ และเที่ยวสุดท้ายยังไม่ยืนยันสำหรับแผนเดียวกัน', headline: 'ซังฮี้อยู่ในวงเล็บของท่าเรือ—แต่ฝั่งกลับยังอยู่นอกคำตอบ', pullLine: 'ชื่อหนึ่งชื่อพาเราเข้าใจเมืองได้ โดยไม่ต้องแกล้งว่ารู้ว่าควรยืนตรงไหน', paragraphs: sghChapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })), chapters: sghChapters, honestNote: 'ตารางเรือมีวันที่ปัจจุบัน แต่หลักฐานฝั่งขึ้น ทางต่อ และการกลับยังไม่ครบ; ประวัติซ่อมปี 2565 ไม่ใช่สถานะวันนี้', aftertaste: 'การอ่านเมืองจากน้ำเริ่มจากการยอมรับว่าอีกฝั่งอาจเป็นอีกคำถาม', claims: sghClaims, comfort: ['ถามฝั่งขึ้นและฝั่งกลับกับเจ้าหน้าที่', 'เตรียมแผนยุติเมื่ออากาศหรือทางต่อไม่เหมาะ'], etiquette: ['เว้นทางขึ้นลงให้ผู้โดยสาร', 'ไม่ถ่ายผู้โดยสารใกล้ ๆ โดยไม่ขอ', 'ไม่หยุดบนสะพานเพื่อทำเป็นจุดชม'], faqs: [{ q: 'ซังฮี้กับสะพานกรุงธนเกี่ยวกันอย่างไร?', a: 'ทำเนียบผู้ให้บริการใช้ชื่อ Krung Thon Bridge (Sang Hee) กับท่าเรือ' }, { q: 'ขึ้นเรือฝั่งไหน?', a: 'หลักฐานชุดนี้ยังไม่ยืนยันฝั่งสำหรับเที่ยวที่คุณต้องการ จึงต้องถามผู้ให้บริการในวันเดินทาง' }, { q: 'ตารางล่าสุดคือวันใด?', a: 'หน้าที่เปิดระบุมีผล 24 มิถุนายน 2569 แต่ต้องตรวจเที่ยวและท่าอีกครั้ง' }, { q: 'ท่ากำลังซ่อมหรือไม่?', a: 'แหล่งปี 2565 เป็นประวัติเปิดซ้ำหลังความเสียหาย ไม่ใช่สถานะวันนี้' }], routeTitle: 'ไม่มีเส้นทางจนกว่าจะรู้ฝั่งขึ้นและฝั่งกลับ', routeMapNote: 'จุดอ้างอิงบอกความสัมพันธ์ของชื่อ ไม่รับรองด้านท่า ทางข้าม หรือทางไร้ขั้น', routeArrival: 'ยืนยันสาย เที่ยว และฝั่งกับผู้ให้บริการก่อนเลือกจุดเริ่ม', routeTiming: 'ไม่กำหนดเวลาเพราะเที่ยวรอ อากาศ และทางกลับต้องตรวจพร้อมกัน' })
const sghHero = {
  mediaAssetId: 'sgh-media-krung-thon-2009',
  sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AKrung_Thong_Bridge_05499.jpg',
  directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Krung_Thong_Bridge_05499.jpg',
  creator: 'dsin_travel',
  licenseName: 'CC BY 2.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  requiredAttributionText: 'Krung Thon Bridge — dsin_travel — CC BY 2.0; photographed 8 January 2009; no changes.',
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: 'Exact Wikimedia Commons canonical page reopened 2026-08-10; creator, CC BY 2.0 terms, 1280×960 JPEG and capture date were inspected. Exact original downloaded and visually inspected; SHA-256 d24f7b6aa470b079fdb36210786c211ca2406472962147da6ebe3010e95b9213.',
  pixelDimensions: { width: 1280, height: 960 },
  mimeType: 'image/jpeg',
  captureDate: '2009-01-08',
  locationEvidence: 'Canonical file describes the exact named Krung Thon Bridge; the operator directory independently uses Krung Thon Bridge (Sang Hee). Selection is for the named bridge structure only, not camera-position containment or pier access.',
  boundaryRelation: 'inside_reference_boundary_exact_named_anchor',
  locationMatch: 'pass_exact_named_bridge_subject_cross_checked_to_operator_pier_name',
  privacyRisk: 'low_no_recognisable_people_after_exact_original_review',
  contentSafety: 'pass_no_recognisable_people_no_private_threshold_no_sensitive_activity',
  caption: 'สะพานกรุงธนในปี 2552 ใช้ประกอบความสัมพันธ์ของชื่อสะพานกับชื่อท่าซังฮี้เท่านั้น ไม่บอกสภาพท่าหรือการเดินทางวันนี้',
  altText: 'ภาพสะพานกรุงธนเหนือแม่น้ำเจ้าพระยา ถ่ายเมื่อปี 2552',
  cropEditRecord: 'No crop, edit or misleading alteration; full exact original retained for internal prototype display.',
  currentnessRisk: 'medium_archival_2009_structure_only_capture_date_explicit_never_current_operation_access_traffic_or_flags',
  storyFit: 'pass_named_bridge_structure_directly_serves_the_bridge_pier_name_spine_without_claiming_current_pier_conditions',
  liveReopenedAt: '2026-08-10',
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'approved_internal_prototype_display',
  status: 'selected_hero_internal',
}
specs.push(makeResearchSpec({ locale: { id: sghId, rank: 31, slug: 'sang-hee', nameTh: 'ซังฮี้', nameEn: 'Sang Hee' }, aliases: ['ซังฮี้', 'Sang Hee', 'Krung Thon Bridge', 'สะพานกรุงธน'], semanticFeature: 'river-threshold story connecting the operator pier name to Krung Thon Bridge while withholding the boarding and return banks', sameNameConfusions: ['Sang Hee appears as part of the operator pier name at Krung Thon Bridge.', 'A bridge subject is not proof of a pier entrance or pedestrian bridge route.', 'North- and south-side records have different dates and purposes.'], entityStatus: 'resolved_named_bridge_pier_relationship_banks_unresolved', entityEvidence: ['sgh-src-operator-directory', 'sgh-src-operator-schedule', 'sgh-src-otp-reopen'], sources: sghSources, candidates: sghCandidates, claims: sghClaims, conflicts: [{ conflictId: 'sgh-conflict-bank', topic: 'named pier versus exact boarding and return banks', positions: [{ sourceIds: ['sgh-src-operator-directory'], statement: 'Operator directory names the pier but does not resolve the reader’s side.' }, { sourceIds: ['sgh-src-otp-reopen', 'sgh-src-marine-survey'], statement: 'Dated records refer separately to north and south sides.' }], resolution: 'Withhold route, duration and bank instruction until current operator confirmation covers arrival and return.', status: 'omit_pending' }], prewriting: sghPrewriting, failedGateCodes: ['BOARDING_BANK_UNVERIFIED', 'RETURN_BANK_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED'], documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no step-free promise', 'no bridge-walk recommendation'], unresolvedGaps: ['exact N-number and route for intended trip', 'boarding side and return side', 'crossing, ramps, surfaces and staff assistance', 'weather and suspension plan', 'last return and alternative exit'], boundaryIssues: ['Named-bridge relation supports the story frame, but the exact camera position and usable pier thresholds remain separate questions.'], media: [sghHero], mediaSelectionReview: { publicProjectionIncludesMedia: true, heroStatus: 'selected_after_full_revalidation_internal_only', priorHeroDisposition: 'selected_after_revalidation', failedGates: [], note: 'Prior seed reopened at exact canonical page and exact original. Rights, pixels, date, named-location evidence, privacy, no-edit plan, archival currentness disclosure and bridge/pier-name story fit pass for internal prototype display only; it is never current-operation proof.' }, mediaNote: 'One archival bridge hero passed every revalidation gate for a structure/name role with an explicit 2009 limitation; publication remains unauthorised.', reviewNotes: ['Ask the bank twice: arrival and return.', 'Never convert the 2022 reopening into a current repair warning.', 'Keep the survey n=2 beside any mention of its result.', 'The 2009 hero depicts only the stable named bridge structure.'], receipts: [...standardPlatformReceipts('ซังฮี้ Sang Hee Krung Thon Bridge', { wongnaiAccess: 'opened_results', wongnaiResults: [rejected('https://www.wongnai.com/attractions/krung-thon-bridge', 'rejected_unverifiable_claim', 'Tourism/place discovery does not establish pier service, bank or access.')], wongnai: 'An attraction-style result was rejected because it could not govern pier operations.', youtube: 'Search surfaced older bridge/pier videos but no exact readable result was retained for a factual claim.' }), platformReceipt({ label: 'Krung Thon pier 2025 monthly repair', platform: 'Marine Department', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No exact 2025 monthly Krung Thon repair line was recovered; no current repair or completion claim is made.', roundId: 'R1' }), platformReceipt({ label: 'Bang Phlat old plan', platform: 'BMA district PDF', channel: 'official_web', accessOutcome: 'fetch_failed', results: [rejected('https://webportal.bangkok.go.th/upload/user/00000052/plan/pattanaket/row3/blangpad.pdf', 'rejected_blocked', 'Exact PDF fetch failed; district context was not reconstructed.')], outcome: 'Unreadable exact result rejected.', roundId: 'R1' }), platformReceipt({ label: 'Krung Thon Bridge alternate 2019', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AKrung_Thon_Bridge_%E0%B8%AA%E0%B8%B0%E0%B8%9E%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B8%98%E0%B8%99_%28%E0%B8%8B%E0%B8%B1%E0%B8%87%E0%B8%AE%E0%B8%B5%E0%B9%89%29_by_Trisorn_Triboon_1111_09.jpg', 'rejected_other_documented_reason', 'Rights and pixels were readable, but camera location and night-scene story fit were unresolved.')], outcome: 'Exact alternate page reopened and rejected; selected hero uses a different exact file.', roundId: 'R4.5' })], publicData: { primaryAudienceTh: ['นักเดินทางทางน้ำที่อยากเข้าใจชื่อซังฮี้และพร้อมตรวจฝั่งกับผู้ให้บริการ', 'คนไม่ใช้รถหรือมีเวลาจำกัดที่ต้องรู้ว่าข้อมูลใดยังไม่พอสำหรับขากลับ'], mappedClaimIds: sghClaims.map((row) => row.claimId), routeCandidateIds: [], modules: sghModules, limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะฝั่งขึ้น ฝั่งกลับ และทางต่อยังไม่ยืนยัน', 'ตารางมีวันที่ 24 มิถุนายน 2569 และต้องตรวจเที่ยวจริงอีกครั้ง', 'ประวัติเปิดท่าซ้ำปี 2565 ไม่ใช่สถานะซ่อมวันนี้', 'แบบสำรวจท่าด้านใต้มีผู้ตอบเพียง 2 ราย', 'ภาพหลักเป็นภาพสะพานปี 2552 ใช้แสดงโครงสร้างและชื่อเท่านั้น'], media: { hero: { url: sghHero.directImageUrl, sourceUrl: sghHero.sourcePageUrl, credit: sghHero.requiredAttributionText, licenseUrl: sghHero.licenseUrl, usageRightsStatus: sghHero.usageRightsStatus } }, quality: quality({ strengthsTh: ['แก้ความสัมพันธ์ของชื่อจากทำเนียบผู้ให้บริการโดยตรง', 'วางวันที่ตารางและขนาดตัวอย่างไว้ข้างข้อเท็จจริง', 'ไม่เดาฝั่งหรือสร้างทางกลับ', 'ภาพผ่านการเปิดหน้าและไฟล์ต้นฉบับพร้อมตรวจศักดิ์ศรีจริง'], gaps: [sourceGap('boarding_return_banks', 'ฝั่งขึ้นและฝั่งกลับของเที่ยวที่ตั้งใจยังไม่ยืนยัน', 'ผู้อ่านอาจไปผิดฝั่งหรือติดค้าง', 'คำยืนยันผู้ให้บริการสำหรับเที่ยวไปและกลับ'), sourceGap('continuous_access', 'ทางข้าม ทางลาด และพื้นผิวต่อเนื่องยังไม่ตรวจ', 'กระทบผู้ใช้รถเข็นและคนเดินช้า', 'ตรวจหน้างานพร้อมทางเลือกยุติ'), sourceGap('weather_last_return', 'อากาศ การหยุดเรือ และเที่ยวสุดท้ายยังต้องตรวจสด', 'เปลี่ยนความปลอดภัยและทางกลับ', 'ตาราง/ประกาศผู้ให้บริการในวันเดินทาง')], nextActionsTh: ['ยืนยันฝั่งและเที่ยวไปกลับ', 'สำรวจทางต่อและทางไร้ขั้น', 'ตรวจอากาศและเที่ยวสุดท้ายก่อนยกระดับ'] }) } }))

// Klongtoei Market ----------------------------------------------------------
const ktmId = 'd553ab57-abc8-4b95-a7a1-8b66e60253d5'
const ktmPoint = { lat: 13.718680, lon: 100.561094 }
const ktmSources = [
  source({ id: 'ktm-src-gov-lease', url: 'https://www.thaigov.go.th/th/news/165901', title: 'ติดตามการบริหารพื้นที่ตลาดคลองเตยและแนวทางสัญญาเช่า', publisher: 'รัฐบาลไทย', channel: 'official_web', grade: 'A', authority: 'dated government statement on operator, leased area and policy process', locator: '3 July 2026 statement naming Khlong Toei Market (2551) Co., Ltd., approximately 10.18 rai, lease end 28 October 2028 and renewal consideration', geographic: 'named market lease area', temporal: 'dated 3 July 2026; future decision unresolved', group: 'thai_government_market_policy', caps: ['operator_identity', 'dated_lease_status', 'policy_consideration'], supports: ['operator and lease dates'], limitations: ['not neutral condition audit, opening hours or renewal outcome'], publishedDate: '2026-07-03' }),
  source({ id: 'ktm-src-waste-worker', url: 'https://www.bangkokbiznews.com/health/social/1099450', title: 'เสียงจากคนด่านหน้าที่อยู่เบื้องหลังการเก็บขยะ', publisher: 'กรุงเทพธุรกิจ', channel: 'news', grade: 'B', authority: 'dated attributed interview with a Khlong Toei sanitation worker', locator: 'worker describes produce waste from the market and food waste being taken for compost', geographic: 'worker-described Khlong Toei market waste stream', temporal: 'published 2026; work practice must not be universalised', group: 'bangkokbiznews_worker_interview', caps: ['attributed_worker_account', 'dated_waste_work'], supports: ['produce-waste work and downstream composting'], limitations: ['one attributed worker account; not a current sanitation audit'], publishedDate: '2026' }),
  source({ id: 'ktm-src-district-cleanup', url: 'https://webportal.bangkok.go.th/khlongtoei/page/sub/93/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C/2/info/467302/%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%95%E0%B8%A2-%E0%B8%97%E0%B8%B3%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%AA%E0%B8%B0%E0%B8%AD%E0%B8%B2%E0%B8%94-%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B9%80%E0%B8%A7%E0%B8%93%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%97%E0%B9%89%E0%B8%B2%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%A3%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B9%81%E0%B8%9C%E0%B8%87%E0%B8%84%E0%B9%89%E0%B8%B2%E0%B8%A7%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89-%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%95%E0%B8%A2-1', title: 'ทำความสะอาดทางเท้าหลังรื้อแผงค้า ตลาดคลองเตย 1', publisher: 'สำนักงานเขตคลองเตย', channel: 'official_web', grade: 'A', authority: 'dated district action title and date', locator: '18 March 2025 title records cleanup after stall removal', geographic: 'frontage at Khlong Toei Market 1', temporal: 'dated action only; body is not sufficiently descriptive', group: 'khlong_toei_district_news', caps: ['dated_cleanup_action'], supports: ['frontage change at a stated date'], limitations: ['not completion or present passage condition'], publishedDate: '2025-03-18' }),
  source({ id: 'ktm-src-standard-sidewalk', url: 'https://thestandard.co/klongtoey-market-sidewalks-cleanup/', title: 'จัดระเบียบทางเท้าตลาดคลองเตยและย้ายผู้ค้า', publisher: 'THE STANDARD', channel: 'news', grade: 'B', authority: 'dated independent reporting on sidewalk action and plan', locator: '17 March 2025 report: 35 vendors, drainage and hygiene concerns, 120-day plan', geographic: 'market-frontage action', temporal: '17 March 2025 plan/action; completion unverified', group: 'the_standard_reporting', caps: ['dated_action_report', 'plan_context'], supports: ['frontage change and reported plan'], limitations: ['not proof of completion or 2026 conditions'], publishedDate: '2025-03-17' }),
  source({ id: 'ktm-src-dit-catalog', url: 'https://www.dit.go.th/th/market/fresh-market/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87/%E0%B8%81%E0%B8%A3-%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%95%E0%B8%A2/', title: 'ระเบียนตลาดคลองเตย', publisher: 'กรมการค้าภายใน', channel: 'official_web', grade: 'A', authority: 'official catalog entry used as a data-quality counter-signal', locator: 'entry updated 31 August 2025 combines 24-hour text with zero size and a 2024 promotion/founding field', geographic: 'catalog-labelled Khlong Toei Market', temporal: 'dated catalog metadata; current hours not accepted', group: 'dit_market_catalog', caps: ['catalog_counter_signal'], supports: ['internal metadata conflict'], limitations: ['insufficient entity details; cannot govern hours or area'], publishedDate: '2025-08-31' }),
  source({ id: 'ktm-src-reddit-ingredients', url: 'https://www.reddit.com/r/Bangkok/comments/1unqz3f/i_love_khlong_toei_market/', title: 'I love Khlong Toei Market', publisher: 'Reddit contributor', channel: 'public_social_ugc', grade: 'C', authority: 'fresh first-person ingredient and seasonality perception', locator: 'July/August 2026 post about buying cooking ingredients and observing seasonality in a working market', geographic: 'author-described market visit', temporal: 'fresh individual account; not general rhythm', group: 'reddit_single_account_2026', caps: ['fresh_first_person_counter_signal'], supports: ['one ingredient-focused reading of the market'], limitations: ['not universal, official or operational proof'], publishedDate: '2026' }),
  source({ id: 'ktm-src-lemon8-work', url: 'https://www.lemon8-app.com/%40poyrkc/7532158353155113480?region=th', title: 'ตลาดคลองเตยจากมุมผู้ใช้หนึ่งคน', publisher: 'Lemon8 contributor', channel: 'public_social_ugc', grade: 'C', authority: 'dated first-person visual/work counter-signal', locator: '28 July 2025 post mentions carts, narrow working passages and photography advice', geographic: 'author-described market visit', temporal: '28 July 2025 individual account', group: 'lemon8_single_account_2025', caps: ['dated_ugc_counter_signal'], supports: ['one user observation about work and movement'], limitations: ['not a safety audit, route or permission standard'], publishedDate: '2025-07-28' }),
  source({ id: 'ktm-src-bem', url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=24', title: 'สถานีคลองเตย BL24', publisher: 'BEM', channel: 'operator_or_owner', grade: 'A', authority: 'station exits and station-installed accessibility facilities', locator: 'BL24 exits 1–2 and listed lifts/ramps', geographic: 'station only; market is not named', temporal: 'operator page reopened 2026-08-10', group: 'bem_blue_line_operator', caps: ['station_exit_context'], supports: ['external arrival context only'], limitations: ['not station-to-market path, crossing, duration or market access'] }),
  source({ id: 'ktm-src-commons-old', url: 'https://commons.wikimedia.org/wiki/File%3AKlong_Toey_Market_Bangkok.jpg', title: 'Klong Toey Market Bangkok.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights, capture and coordinate metadata', locator: 'Kounosu; 7 April 2007; 1600×960; CC BY-SA 3.0; 13.718363,100.560608', geographic: 'camera coordinate inside reference boundary', temporal: 'archival 2007 only', group: 'wikimedia_commons_file', caps: ['media_metadata_only'], supports: ['archival media revalidation'], limitations: ['recognisable adults and a child; currentness, privacy and story-fit gates fail'] }),
]
const ktmClaims = [
  claim({ id: 'ktm-claim-lease', wording: 'คำแถลงรัฐบาล 3 กรกฎาคม 2569 ระบุว่าบริษัท ตลาดคลองเตย (2551) จำกัดเช่าประมาณ 10.18 ไร่ถึง 28 ตุลาคม 2571; การต่อสัญญายังพิจารณาอยู่ จึงสรุปอนาคตตลาดไม่ได้', type: 'dated_lease_policy', risk: 'high', support: [direct('ktm-src-gov-lease', 'operator, area, end date and consideration')], grain: 'named lease area', cap: 'dated attributed policy status; no future outcome', freshness: 'current' }),
  claim({ id: 'ktm-claim-waste-work', wording: 'พนักงานเก็บขนมูลฝอยเขตคลองเตยให้สัมภาษณ์ว่าขยะตลาดมักเป็นเศษผักผลไม้ และขยะอาหารส่วนหนึ่งไปทำปุ๋ย; เป็นเสียงคนทำงานตามวัน ไม่ใช่ใบรับรองสุขาภิบาลทั้งตลาด', type: 'attributed_waste_work', support: [direct('ktm-src-waste-worker', 'attributed worker account')], grain: 'worker-described market waste stream', cap: 'one attributed account; no whole-market cleanliness claim', freshness: 'dated' }),
  claim({ id: 'ktm-claim-sidewalk-change', wording: 'วันที่ 17–18 มีนาคม 2568 มีรายงานย้ายผู้ค้า 35 ราย แผนระบายน้ำ 120 วัน และบันทึกเขตว่าทำความสะอาดหลังรื้อแผง; นี่คือการเปลี่ยนแปลงตามวัน ไม่ยืนยันว่าทางเท้าโล่งหรือเสร็จแล้ววันนี้', type: 'dated_frontage_change', risk: 'high', support: [direct('ktm-src-standard-sidewalk', 'reported action and plan'), direct('ktm-src-district-cleanup', 'district action title')], grain: 'market frontage at stated dates', cap: 'dated change record; no current completion', freshness: 'dated' }),
  claim({ id: 'ktm-claim-ugc-work', wording: 'โพสต์ Reddit ปี 2569 หนึ่งโพสต์เล่าตลาดผ่านการซื้อวัตถุดิบและฤดูกาล ส่วนโพสต์ Lemon8 ปี 2568 หนึ่งโพสต์กล่าวถึงรถเข็นกับทางทำงานแคบ; ใช้เป็นมุมมองรายบุคคล ไม่ใช่จังหวะสากลหรือคำอนุญาตถ่ายภาพ', type: 'fresh_ugc_counter_signals', support: [direct('ktm-src-reddit-ingredients', 'one first-person account', 'context_only'), direct('ktm-src-lemon8-work', 'one first-person account', 'context_only')], grain: 'two dated individual accounts', cap: 'individual perspectives only; no universal conditions' }),
  claim({ id: 'ktm-claim-catalog-conflict', wording: 'ระเบียนกรมการค้าภายในที่ระบุ 24 ชั่วโมงกลับแสดงขนาดเป็นศูนย์และมีช่องวันที่จัดตั้งหรือส่งเสริมปี 2567 จึงเป็นข้อมูลขัดกันที่ใช้ยืนยันเวลาเปิดไม่ได้', type: 'catalog_internal_conflict', risk: 'high', support: [direct('ktm-src-dit-catalog', 'conflicting catalog fields')], grain: 'one official catalog entry', cap: 'counter-signal only; hours withheld', freshness: 'dated' }),
  claim({ id: 'ktm-claim-synthesis', wording: 'หลักฐานที่เปิดตรวจทำให้ตลาดคลองเตยเป็นระบบงานของสัญญา วัตถุดิบ ของเหลือ รถเข็น และทางเท้าที่เปลี่ยนได้ ก่อนจะเป็นภาพสำหรับผู้มาเยือน; ยังไม่มีเส้นทาง เวลาเปิด หรือการเข้าถึงต่อเนื่องที่รับรองได้', type: 'evidence_bound_working_market_synthesis', risk: 'high', support: [direct('ktm-src-gov-lease', 'lease context', 'synthesis'), direct('ktm-src-waste-worker', 'waste work', 'synthesis'), direct('ktm-src-standard-sidewalk', 'frontage change', 'synthesis'), direct('ktm-src-reddit-ingredients', 'one ingredient reading', 'context_only'), direct('ktm-src-bem', 'station-only cap', 'context_only')], grain: 'focused working-market story frame', cap: 'editorial synthesis; no route, hours or universal condition' }),
]
const ktmCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `ktm-cand-${index + 1}`, name: ['lease identity', 'lease end-date boundary', 'worker waste account', 'produce-compost detail', 'district cleanup record', 'reported relocation', '120-day plan', 'Reddit ingredient view', 'Lemon8 cart view', 'catalog conflict', 'station-only context', 'archival media rejection'][index], basket: ['governance', 'governance', 'work', 'waste', 'frontage', 'frontage', 'plan', 'ugc', 'ugc', 'data_quality', 'arrival_context', 'media'][index], sourceIds: [['ktm-src-gov-lease'], ['ktm-src-gov-lease'], ['ktm-src-waste-worker'], ['ktm-src-waste-worker'], ['ktm-src-district-cleanup'], ['ktm-src-standard-sidewalk'], ['ktm-src-standard-sidewalk'], ['ktm-src-reddit-ingredients'], ['ktm-src-lemon8-work'], ['ktm-src-dit-catalog'], ['ktm-src-bem'], ['ktm-src-commons-old']][index], ...ktmPoint, storyUse: 'Evidence node for the working-market story; never a route stop.', visitorUse: 'Use only to decide what must be confirmed without obstructing work.' }))
const ktmPrewriting = makePrewriting({ prefix: 'ktm', truth: 'ตลาดคลองเตยทำงานด้วยวัตถุดิบ รถเข็น ของเหลือ และกติกาพื้นที่ก่อนจะเป็นภาพในกล้อง', claims: ktmClaims })
const ktmChapters = [
  { chapterId: 'ktm-scene-governance', kicker: 'ตลาดมีเวลาเชิงสัญญา', title: 'วันสิ้นสุดสัญญาไม่ใช่คำทำนาย', body: `${ktmClaims[0].publicWording} ${ktmClaims[4].publicWording}`, claimIds: ['ktm-claim-lease', 'ktm-claim-catalog-conflict'], sourceIds: ['ktm-src-gov-lease', 'ktm-src-dit-catalog'] },
  { chapterId: 'ktm-scene-work', kicker: 'งานที่อยู่หลังคำว่าสด', title: 'เศษผัก รถเข็น และคนเก็บขยะ', body: `${ktmClaims[1].publicWording} ${ktmClaims[3].publicWording}`, claimIds: ['ktm-claim-waste-work', 'ktm-claim-ugc-work'], sourceIds: ['ktm-src-waste-worker', 'ktm-src-reddit-ingredients', 'ktm-src-lemon8-work'], respectNote: 'ชิดทางให้รถเข็นและถามก่อนถ่ายคนทำงาน ลูกค้า หรือเด็ก' },
  { chapterId: 'ktm-scene-frontage', kicker: 'ทางเท้าเป็นภาพเคลื่อนไหว', title: 'การรื้อแผงมีวันที่ แต่ทางปัจจุบันยังต้องดูใหม่', body: `${ktmClaims[2].publicWording} ${ktmClaims[5].publicWording}`, claimIds: ['ktm-claim-sidewalk-change', 'ktm-claim-synthesis'], sourceIds: ['ktm-src-standard-sidewalk', 'ktm-src-district-cleanup', 'ktm-src-gov-lease', 'ktm-src-bem'] },
]
const ktmModules = makeSourceModules({ prefix: 'ktm', scopeNote: 'ฉบับนี้อ่านตลาดคลองเตยผ่านสัญญา งานจัดการของเหลือ การเปลี่ยนทางเท้า และมุมมองผู้ใช้สองคน โดยไม่ทำตลาดเป็นฉากแปลกตาหรือเส้นชิม', truthStatement: 'ตลาดคลองเตยมีความหมายเมื่อเราเห็นงานวัตถุดิบและการจัดการพื้นที่ก่อนความอยากเข้าไปดู', quickAnswer: 'เหมาะกับคนทำอาหารและนักอ่านเมืองที่พร้อมหลบรถเข็น ถามก่อนถ่าย และตรวจเวลาเอง; ยังไม่เหมาะกับคนที่ต้องการทางเงียบ ทางไร้ขั้น หรือเวลาเปิดรับรอง', goodFor: 'คนที่อยากเข้าใจโครงสร้างอาหารเมืองผ่านงานจริงและพร้อมยอมให้ผู้ค้า ลูกค้า และคนขนของมาก่อน', lessIdealFor: 'ผู้ที่ต้องการสถานที่จัดวางสวย ถ่ายภาพคนใกล้ ๆ ทางกว้าง หรือการเดินจากรถไฟที่ยืนยันแล้ว', mainFriction: 'เวลาเปิด ทางเข้า ทางข้าม ทางแคบ พื้นเปียก รถเข็น ห้องน้ำ และทางกลับยังไม่ยืนยันพร้อมกัน', headline: 'ตลาดคลองเตยทำงานก่อนที่คุณจะมอง', pullLine: 'คำว่า “สด” เบาเกินไป เมื่อหลักฐานพาเราไปเห็นสัญญา ของเหลือ รถเข็น และทางเท้าที่เปลี่ยน', paragraphs: ktmChapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })), chapters: ktmChapters, honestNote: 'ข้อมูลทางเท้าเป็นเหตุการณ์ปี 2568 ข้อมูลผู้ใช้เป็นมุมมองรายบุคคล และระเบียน 24 ชั่วโมงมีความขัดกัน จึงต้องตรวจสภาพจริงใหม่', aftertaste: 'ตลาดที่ทำงานอยู่ไม่ต้องการให้ผู้มาเยือนพิสูจน์ความดิบ แต่ต้องการพื้นที่ให้คนและของผ่าน', claims: ktmClaims, comfort: ['สวมรองเท้าที่ยอมรับพื้นเปียกได้และเตรียมยุติเมื่อทางแน่น', 'พกถุงของตัวเองและไม่กีดขวางจุดขนถ่าย'], etiquette: ['หลบรถเข็นและงานขนของก่อน', 'ถามก่อนถ่ายใบหน้าหรือแผง', 'ไม่ใช้คำว่าสกปรกหรือแปลกตาแทนการอธิบายงาน'], faqs: [{ q: 'ตลาดเปิด 24 ชั่วโมงไหม?', a: 'ระเบียนที่ให้ข้อมูลนี้มีช่องสำคัญขัดกัน จึงยังใช้ยืนยันเวลาไม่ได้' }, { q: 'เดินจาก MRT คลองเตยตรงไหม?', a: 'หน้าสถานีไม่ตั้งชื่อตลาดและไม่ยืนยันช่วงสุดท้าย ทางข้าม หรือทางกลับ' }, { q: 'ถ่ายรูปคนทำงานได้ไหม?', a: 'ภาพใกล้ที่เห็นใบหน้า งานขาย หรือลูกค้าต้องขอความยินยอมชัดเจน' }, { q: 'ทางเท้าโล่งแล้วหรือยัง?', a: 'หลักฐานปี 2568 บอกการรื้อและทำความสะอาด ไม่ได้ยืนยันสภาพวันนี้' }], routeTitle: 'ไม่มีเส้นทางจนกว่าทางเข้า ทางข้าม และทางกลับจะตรวจในช่วงเวลาเดียวกัน', routeMapNote: 'จุดหลักฐานใช้วางความสัมพันธ์เท่านั้น ไม่ใช่ทางเข้าหรือช่องทางขนของที่อนุญาตให้ใช้', routeArrival: 'หน้าสถานี BL24 ให้เพียงบริบทภายนอกและไม่ยืนยันช่วงสุดท้ายถึงตลาด', routeTiming: 'ไม่กำหนดเวลาเพราะข้อมูล 24 ชั่วโมงไม่ผ่านการตรวจคุณภาพและจังหวะงานเปลี่ยนได้' })
specs.push(makeResearchSpec({ locale: { id: ktmId, rank: 32, slug: 'klongtoei-market', nameTh: 'ตลาดคลองเตย', nameEn: 'Klongtoei Market' }, aliases: ['ตลาดคลองเตย', 'Khlong Toei Market', 'Klongtoei Market'], semanticFeature: 'working food-infrastructure story centred on lease, produce waste, carts and changing frontage', sameNameConfusions: ['The market lease area is not the whole district.', 'Khlong Toei station does not establish a direct market entrance.', 'Catalog hours and old imagery cannot represent present operation.'], entityStatus: 'resolved_named_market_story_current_operation_and_path_unverified', entityEvidence: ['ktm-src-gov-lease', 'ktm-src-district-cleanup', 'ktm-src-standard-sidewalk'], sources: ktmSources, candidates: ktmCandidates, claims: ktmClaims, conflicts: [{ conflictId: 'ktm-conflict-hours', topic: 'catalog hours versus incomplete/conflicting metadata', positions: [{ sourceIds: ['ktm-src-dit-catalog'], statement: 'Catalog text says 24 hours but also reports zero size and a conflicting establishment/promotion field.' }, { sourceIds: ['ktm-src-gov-lease'], statement: 'Government lease page names the operator and contract but gives no consumer hours.' }], resolution: 'Withhold hours and require current operator confirmation.', status: 'omit_pending' }, { conflictId: 'ktm-conflict-frontage', topic: 'dated change versus current passage', positions: [{ sourceIds: ['ktm-src-district-cleanup', 'ktm-src-standard-sidewalk'], statement: 'March 2025 records show removal, cleanup and a plan.' }], resolution: 'Treat as change history only; current clearance remains a direct observation task.', status: 'omit_pending' }], prewriting: ktmPrewriting, failedGateCodes: ['CURRENT_HOURS_UNVERIFIED', 'LAST_MILE_UNVERIFIED', 'END_TO_END_ACCESS_UNVERIFIED', 'CURRENT_FRONTAGE_UNVERIFIED'], documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no superlative', 'no universal freshness or cleanliness', 'prior hero withheld'], unresolvedGaps: ['current operator hours and entrances', 'station-to-market crossing and return', 'current cart and wet-surface conditions', 'toilets and rest points', 'permission-aware current media'], boundaryIssues: ['The old media camera coordinate is inside the reference boundary, but containment cannot cure currentness or dignity failures.'], media: [], mediaSelectionReview: { publicProjectionIncludesMedia: false, heroStatus: 'withheld_after_full_revalidation', priorHeroDisposition: 'withheld_after_revalidation', failedGates: ['privacy_recognisable_workers_customers_and_child', 'dignity_working_people_as_spectacle', 'currentness_2007', 'story_fit_not_reader_decision_specific'], note: 'Exact Commons page and exact 1600×960 original were reopened. SHA-256 8bca0c9ac60283028ee4d49b83ac3dac2034fc8db7e13cc24604f8043f600460. Recognisable adults and a child, archival age and weak reader-decision fit require withholding; no count is preserved.' }, mediaNote: 'media_gap: the prior Commons hero failed privacy, dignity, currentness and story-fit gates after exact-original review; no replacement is selected.', reviewNotes: ['Keep individual UGC explicitly singular.', 'Put carts and work before photography.', 'Do not claim largest, always fresh, dirty, exotic, 24 hours or direct MRT access.', 'No archival market image appears in the reader body.'], receipts: [...standardPlatformReceipts('ตลาดคลองเตย Khlong Toei Market', { googleAccess: 'no_results', google: 'No stable exact result could govern entrance, hours or last-mile path.', wongnaiAccess: 'opened_results', wongnaiResults: [rejected('https://www.wongnai.com/places/klong-toey-market', 'rejected_discovery_only', 'Place page retained as discovery only; current hours, ranking and entrance not governed.'), rejected('https://www.wongnai.com/reviews/3f64a39f19e140a9a4baaf8995a62a54', 'rejected_stale_ugc', 'Older first-person carts and narrow-lane observations cannot govern current universal conditions.')], wongnai: 'Exact place and review results reopened or recorded, then rejected as governance/currentness support.', youtubeAccess: 'fetch_failed', youtubeResults: ['https://www.youtube.com/shorts/gk72euswAOE', 'https://www.youtube.com/watch?v=YBGQgSFH4rI', 'https://www.youtube.com/watch?v=zsmwwmIEJr0', 'https://www.youtube.com/watch?v=cmOHo2hwCuk'].map((url) => rejected(url, 'rejected_blocked', 'Exact page did not reopen readably; no video claim retained.')), youtube: 'Four exact results were recorded and rejected after fetch failure.' }), platformReceipt({ label: 'Khlong Toei orientation discussion', platform: 'Reddit', channel: 'public_social_ugc', accessOutcome: 'fetch_failed', results: [rejected('https://www.reddit.com/r/Thailand/comments/1lc6kcp', 'rejected_blocked', 'Exact thread did not reopen reliably; map/orientation claims excluded.')], outcome: 'Exact rejected result retained.', roundId: 'R3' }), platformReceipt({ label: 'Khlong Toei traveller reviews', platform: 'Tripadvisor', channel: 'review_platform', accessOutcome: 'blocked_dynamic_or_login', results: [rejected('https://www.tripadvisor.com/Attraction_Review-g293916-d2588000-Reviews-Khlong_Toei_Market-Bangkok.html', 'rejected_blocked', 'Exact review stream was not readable enough for author/date/result-level support.')], outcome: 'No review claim promoted.', roundId: 'R3' }), platformReceipt({ label: 'Khlong Toei 2026 enforcement', platform: 'RYT9', channel: 'news', accessOutcome: 'fetch_failed', results: [rejected('https://www.ryt9.com/s/prg/12789250', 'rejected_blocked', 'Syndicated exact page was unreadable; complaint allegations and current enforcement were excluded.')], outcome: 'Exact result rejected.', roundId: 'R1' }), platformReceipt({ label: 'Klong Toey Market Bangkok', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File%3AKlong_Toey_Market_Bangkok.jpg', 'rejected_privacy_dignity_currentness', 'Exact page and exact original reopened; recognisable workers/customers and a child, 2007 currentness and weak story fit fail hero gates.')], outcome: 'Prior hero fully revalidated and withheld.', roundId: 'R4.5' })], publicData: { primaryAudienceTh: ['คนทำอาหารและนักอ่านเมืองที่อยากเข้าใจงานเบื้องหลังวัตถุดิบโดยไม่ขวางตลาด', 'คนไม่ใช้รถหรือไวต่อทางแคบ พื้นเปียก กลิ่น เสียง และฝูงคนที่ต้องเห็นข้อจำกัดก่อนตัดสินใจ'], mappedClaimIds: ktmClaims.map((row) => row.claimId), routeCandidateIds: [], modules: ktmModules, limitationsTh: ['ไม่มีเส้นทาง ระยะเวลา หรือเวลาเปิดเพราะทางเข้า ช่วงสุดท้าย และข้อมูล 24 ชั่วโมงยังไม่ยืนยัน', 'หลักฐานทางเท้าเป็นเหตุการณ์เดือนมีนาคม 2568 ไม่ใช่สภาพวันนี้', 'UGC สองชิ้นเป็นมุมมองรายบุคคล', 'ภาพเดิมปี 2550 ถูกตัดออกหลังตรวจไฟล์จริงพบความเสี่ยงต่อคนในภาพและความล้าสมัย'], quality: quality({ strengthsTh: ['ให้แรงงานและงานจัดการเป็นแกนแทนความแปลกตา', 'เปิดความขัดกันของข้อมูลเวลาแทนการเชื่อระเบียน', 'ผูกทุกคำสังเกตกับแหล่งและวันที่', 'ตรวจสื่อเดิมเต็มชุดแล้วตัดออกอย่างมีเหตุผล'], gaps: [sourceGap('operator_hours_entrances', 'ยังไม่มีคำยืนยันเวลาและทางเข้าปัจจุบันจากผู้ดูแล', 'อาจพาผู้อ่านผิดเวลา/ช่องทาง', 'หน้า/คำตอบผู้ดูแลตลาดที่มีวันที่'), sourceGap('last_mile_access', 'ยังไม่ตรวจทางข้าม ช่วงสุดท้าย พื้นผิว และทางกลับ', 'กระทบความปลอดภัยและผู้มีข้อจำกัดการเดิน', 'สำรวจตั้งแต่จุดมาถึงถึงทางออก'), sourceGap('current_media', 'ยังไม่มีภาพปัจจุบันที่ยินยอมและไม่ทำคนเป็นฉาก', 'เสี่ยงทำร้ายศักดิ์ศรีหรือหลอกเรื่องสภาพ', 'ภาพที่ได้รับอนุญาตพร้อมบันทึกสิทธิ์/บุคคล/วันที่')], nextActionsTh: ['ขอเวลาและทางเข้าจากผู้ดูแล', 'สำรวจช่วงสุดท้ายพร้อมทางกลับ', 'ทำภาพแบบขออนุญาตและให้คนทำงานทบทวน'] }) } }))

// Bang Rak -----------------------------------------------------------------
const brkId = '184a78b7-c0ed-4f47-825a-7689219dc8b9'
const brkPoint = { lat: 13.723916, lon: 100.515746 }
const brkSources = [
  source({ id: 'brk-src-learning', url: 'https://learning.bangkok.go.th/location/loca_2373/', title: 'พิพิธภัณฑ์ชาวบางกอก', publisher: 'Bangkok Learning City', channel: 'official_web', grade: 'A', authority: 'current BMA institution, address and visitor-hours page', locator: 'former residence donated as a museum; 273 Charoen Krung 43; Tuesday–Sunday 09:00–16:00', geographic: 'named Bangkokian Museum', temporal: 'live page reopened 2026-08-10; special closure and house rules remain volatile', group: 'bma_learning_city', caps: ['museum_identity', 'address', 'listed_hours'], supports: ['house museum identity and listed opening window'], limitations: ['not special closures, rail-to-door path, interior access or photography permission'] }),
  source({ id: 'brk-src-district', url: 'https://webportal.bangkok.go.th/bangrak/page/sub/2948', title: 'พิพิธภัณฑ์ชาวบางกอก', publisher: 'สำนักงานเขตบางรัก', channel: 'official_web', grade: 'A', authority: 'older district historical and building context', locator: 'building and exhibit description; page updated 11 March 2018', geographic: 'named museum', temporal: 'updated 11 March 2018; not current operations', group: 'bang_rak_district_portal', caps: ['dated_building_context'], supports: ['older district framing of the houses and exhibits'], limitations: ['not current hours, exhibits or access'], publishedDate: '2018-03-11' }),
  source({ id: 'brk-src-museum-study', url: 'https://webportal.bangkok.go.th/public/user_files_editor/354/%E0%B8%B7study/68/5.%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2%E0%B8%9E%E0%B8%B4%E0%B8%9E%E0%B8%B4%E0%B8%98%E0%B8%A0%E0%B8%B1%E0%B8%93%E0%B8%91%E0%B9%8C%E0%B9%83%E0%B8%99%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3.pdf', title: 'รายงานการศึกษาพิพิธภัณฑ์ในกรุงเทพมหานคร', publisher: 'สำนักการวางผังและพัฒนาเมือง กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'March 2025 citywide museum-system study', locator: '74-page report; museum-system typology and planning context', geographic: 'citywide museum system, not a house-specific operation', temporal: 'March 2025 study', group: 'bma_city_planning_museum_study', caps: ['museum_system_context'], supports: ['city museum-system context'], limitations: ['not current house hours or household voice'], publishedDate: '2025-03' }),
  source({ id: 'brk-src-tcdc-postal', url: 'https://library.tcdc.or.th/page/visit/bkk_contact', title: 'TCDC Bangkok at the Grand Postal Building', publisher: 'Thailand Creative & Design Center', channel: 'operator_or_owner', grade: 'A', authority: 'current operator identity and listed hours for a different nearby institution', locator: 'Grand Postal Building; Tuesday–Sunday 10:30–19:00', geographic: 'Grand Postal Building institution', temporal: 'live page reopened 2026-08-10', group: 'tcdc_operator', caps: ['nearby_institution_contrast'], supports: ['large civic-institution contrast'], limitations: ['not museum-house hours, route or whole-area identity'] }),
  source({ id: 'brk-src-cea-vendor', url: 'https://creativecity.cea.or.th/th/district-projects/re-vendor-ck32', title: 'Re-Vendor: CK32', publisher: 'สำนักงานส่งเสริมเศรษฐกิจสร้างสรรค์', channel: 'official_web', grade: 'A', authority: 'dated programme-owner account of a pavement/vendor experiment', locator: 'published 9 August 2025; programme reports working with 17 vendors', geographic: 'programme-defined Charoen Krung 32 frontage', temporal: 'dated self-reported programme; no universal outcome', group: 'cea_creative_district_programme', caps: ['dated_programme_design', 'self_reported_participation'], supports: ['pavement as a managed coexistence problem'], limitations: ['programme-owner report, not independent impact evaluation or current whole-area condition'], publishedDate: '2025-08-09' }),
  source({ id: 'brk-src-cathedral', url: 'https://www.assumption-cathedral.com/', title: 'Assumption Cathedral', publisher: 'Assumption Cathedral', channel: 'operator_or_owner', grade: 'A', authority: 'current worship-institution announcements and house-rule discovery', locator: '2026 announcements and photography-permission link', geographic: 'named cathedral institution', temporal: 'live operator page reopened 2026-08-10; notices change', group: 'assumption_cathedral_operator', caps: ['living_worship_context'], supports: ['nearby living worship and permission context'], limitations: ['not a route, museum rule or general neighbourhood rhythm'] }),
  source({ id: 'brk-src-lemon8', url: 'https://www.lemon8-app.com/%40mellowwander/7370985324782174737?region=th', title: 'พิพิธภัณฑ์ชาวบางกอกจากมุมผู้ใช้หนึ่งคน', publisher: 'Lemon8 contributor', channel: 'public_social_ugc', grade: 'C', authority: 'dated individual museum perception', locator: '20 May 2024 first-person museum account', geographic: 'author-described museum visit', temporal: '20 May 2024 only', group: 'lemon8_single_account_2024', caps: ['dated_visitor_counter_signal'], supports: ['one visitor perception used only to test reader questions'], limitations: ['not current hours, universal experience or household history'], publishedDate: '2024-05-20' }),
  source({ id: 'brk-src-commons-prior', url: 'https://commons.wikimedia.org/wiki/File:Bangkok_General_Post_Office,_BKK.jpg', title: 'Bangkok General Post Office, BKK.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights and visual metadata for prior hero', locator: 'exact 5167×2685 original visually revalidated; no recognisable people', geographic: 'Grand Postal Building subject', temporal: 'archival structure image; wrong story subject', group: 'wikimedia_commons_files', caps: ['media_metadata_only'], supports: ['prior-media rejection'], limitations: ['large postal landmark does not serve the small-house story'] }),
  source({ id: 'brk-src-commons-museum', url: 'https://commons.wikimedia.org/wiki/File%3ABangkokian_Museum_%282026%29_01.jpg', title: 'Bangkokian Museum (2026) 01.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'B', authority: 'exact-file rights, capture, coordinate and visual metadata', locator: 'Medelam; 4 February 2026 17:03; 4000×2856; CC BY-SA 4.0; 13.728398,100.518151', geographic: 'exact museum-entrance subject, but its camera point is 77.05 m outside the packaged Bang Rak reference boundary', temporal: 'captured 4 February 2026; never operations proof', group: 'wikimedia_commons_files', caps: ['media_metadata_only'], supports: ['replacement-media rejection after exact ring-aware containment check'], limitations: ['outside the packaged boundary; not eligible as this locale hero; not proof of opening, access or interior conditions'] }),
]
const brkClaims = [
  claim({ id: 'brk-claim-house-museum', wording: 'Bangkok Learning City ระบุว่าพิพิธภัณฑ์ชาวบางกอกเกิดจากบ้านพักเดิมที่มอบให้เป็นพิพิธภัณฑ์ ณ 273 ซอยเจริญกรุง 43; บ้านหนึ่งหลังจึงเป็นเลนส์ชีวิตประจำวัน ไม่ใช่ตัวแทนทุกครัวเรือนในบางรัก', type: 'house_museum_identity', support: [direct('brk-src-learning', 'institution and address')], grain: 'named museum house', cap: 'one museum identity; no whole-area household claim', freshness: 'current' }),
  claim({ id: 'brk-claim-hours-cap', wording: 'หน้าปัจจุบันของเมืองลงเวลาอังคาร–อาทิตย์ 09:00–16:00 แต่การปิดพิเศษ กฎถ่ายภาพ และการเข้าถึงภายในบ้านยังต้องตรวจในวันที่ไป', type: 'listed_hours_with_recheck', risk: 'high', support: [direct('brk-src-learning', 'listed days and hours')], grain: 'museum operator-style listing', cap: 'listed hours only; recheck required', freshness: 'current' }),
  claim({ id: 'brk-claim-district-history', wording: 'หน้าเขตบางรักที่ปรับปรุงล่าสุด 11 มีนาคม 2561 เก็บบริบทอาคารและสิ่งจัดแสดงไว้ ส่วนรายงานเมืองเดือนมีนาคม 2568 วางพิพิธภัณฑ์ในระบบความรู้เมือง; ทั้งสองชิ้นไม่ควรชนะหน้าปัจจุบันเรื่องการเปิด', type: 'dated_museum_context_layers', support: [direct('brk-src-district', 'older building and exhibit context'), direct('brk-src-museum-study', 'city museum-system context', 'context_only')], grain: 'named museum plus citywide system', cap: 'dated context; not current operation', freshness: 'dated' }),
  claim({ id: 'brk-claim-postal-contrast', wording: 'TCDC ยืนยันว่าตึกไปรษณีย์กลางเป็นสถาบันอีกแห่งที่มีผู้ดูแลและเวลาของตนเอง; ใช้เป็นเพียงฉากเปรียบเทียบให้บ้านหลังเล็กเด่นขึ้น ไม่ใช่ภาพหลักหรือเส้นทางเชื่อมที่รับรองแล้ว', type: 'nearby_institution_contrast', support: [direct('brk-src-tcdc-postal', 'institution and hours')], grain: 'separate nearby institution', cap: 'contrast only; no route or shared access', freshness: 'current' }),
  claim({ id: 'brk-claim-vendor-programme', wording: 'โครงการ Re-Vendor: CK32 ที่เผยแพร่ 9 สิงหาคม 2568 รายงานการทำงานกับผู้ค้า 17 รายเพื่อทดลองการอยู่ร่วมกันบนทางเท้า; เป็นคำบอกเล่าของเจ้าของโครงการตามวัน ไม่ใช่ผลประเมินว่าทางเท้าบางรักทั้งหมดดีขึ้นแล้ว', type: 'dated_programme_owner_account', support: [direct('brk-src-cea-vendor', 'programme scope and 17 vendors')], grain: 'programme-defined Charoen Krung 32 frontage', cap: 'self-reported programme context; no whole-area outcome', freshness: 'dated' }),
  claim({ id: 'brk-claim-synthesis', wording: 'บางรักฉบับนี้อ่านเมืองจากบ้านและของใช้ขนาดเล็ก โดยให้ตึกไปรษณีย์ อาสนวิหาร และงานต่อรองบนทางเท้าเป็นบริบทของสถาบันที่มีผู้ดูแลคนละคน; ความใกล้ไม่รวมสิทธิ์เข้าถึงหรือทำให้เกิดเส้นเที่ยว', type: 'evidence_bound_small_house_synthesis', support: [direct('brk-src-learning', 'house museum identity', 'synthesis'), direct('brk-src-tcdc-postal', 'separate institution', 'synthesis'), direct('brk-src-cea-vendor', 'pavement programme', 'synthesis'), direct('brk-src-cathedral', 'living worship context', 'context_only')], grain: 'focused institution-and-ordinary-life story frame', cap: 'editorial synthesis; no route or total-area identity' }),
]
const brkCandidates = Array.from({ length: 12 }, (_, index) => candidate({ id: `brk-cand-${index + 1}`, name: ['house museum identity', 'address detail', 'listed opening window', 'special-closure gap', 'district building layer', 'city museum study layer', 'postal contrast', 'vendor programme', '17-vendor scope', 'cathedral stewardship', 'prior postal hero rejection', 'replacement museum hero'][index], basket: ['identity', 'identity', 'currentness', 'currentness', 'history', 'system_context', 'contrast', 'governance', 'programme_grain', 'worship', 'media', 'media'][index], sourceIds: [['brk-src-learning'], ['brk-src-learning'], ['brk-src-learning'], ['brk-src-learning'], ['brk-src-district'], ['brk-src-museum-study'], ['brk-src-tcdc-postal'], ['brk-src-cea-vendor'], ['brk-src-cea-vendor'], ['brk-src-cathedral'], ['brk-src-commons-prior'], ['brk-src-commons-museum']][index], ...brkPoint, storyUse: 'Evidence node for the small-house story; never a route stop.', visitorUse: 'Use only to decide what to recheck with each steward.' }))
const brkPrewriting = makePrewriting({ prefix: 'brk', truth: 'บ้านพิพิธภัณฑ์หลังเล็กทำให้บางรักอ่านจากของใช้และผู้ดูแล มากกว่าจากเส้นขอบฟ้า', claims: brkClaims })
const brkChapters = [
  { chapterId: 'brk-scene-house', kicker: 'เริ่มที่บ้านเลขที่ 273', title: 'ชีวิตธรรมดาไม่ต้องมีขนาดใหญ่', body: `${brkClaims[0].publicWording} ${brkClaims[1].publicWording}`, claimIds: ['brk-claim-house-museum', 'brk-claim-hours-cap'], sourceIds: ['brk-src-learning'], respectNote: 'อยู่ภายในขอบเขตที่ผู้ดูแลเปิด และไม่เติมเรื่องครอบครัวเกินป้ายกับหลักฐาน' },
  { chapterId: 'brk-scene-layers', kicker: 'แหล่งแต่ละชิ้นทำงานคนละเวลา', title: 'หน้าเก่าช่วยเล่าอาคาร แต่ไม่กำหนดประตูวันนี้', body: `${brkClaims[2].publicWording} ${brkClaims[5].publicWording}`, claimIds: ['brk-claim-district-history', 'brk-claim-synthesis'], sourceIds: ['brk-src-district', 'brk-src-museum-study', 'brk-src-learning', 'brk-src-tcdc-postal', 'brk-src-cea-vendor', 'brk-src-cathedral'] },
  { chapterId: 'brk-scene-scale', kicker: 'ตึกใหญ่เป็นเพียงคำเปรียบเทียบ', title: 'ผู้ดูแลคนละคน สิทธิ์คนละชุด', body: `${brkClaims[3].publicWording} ${brkClaims[4].publicWording}`, claimIds: ['brk-claim-postal-contrast', 'brk-claim-vendor-programme'], sourceIds: ['brk-src-tcdc-postal', 'brk-src-cea-vendor'], respectNote: 'ผู้สักการะ คนทำงาน และผู้ค้าบนทางเท้าไม่ใช่ฉากต่อเนื่องของพิพิธภัณฑ์' },
]
const brkModules = makeSourceModules({ prefix: 'brk', scopeNote: 'ฉบับนี้ใช้พิพิธภัณฑ์ชาวบางกอกเป็นเลนส์ชีวิตประจำวัน แล้ววางตึกไปรษณีย์ อาสนวิหาร และโครงการทางเท้าไว้เป็นบริบทที่มีผู้ดูแลคนละคน โดยไม่สร้างวงเดินแลนด์มาร์ก', truthStatement: 'บางรักมีน้ำหนักขึ้นเมื่อบ้านธรรมดาและของใช้ชิ้นเล็กได้เล่าเรื่องข้างสถาบันขนาดใหญ่', quickAnswer: 'เหมาะกับคนที่อยากอยู่กับรายละเอียดบ้านและยอมตรวจเวลากับกฎของผู้ดูแล; ยังไม่เหมาะกับคนที่ต้องการวงเดิน ทางไร้ขั้น หรือการถ่ายภายในที่รับรองแล้ว', goodFor: 'นักอ่านเมืองที่สนใจชีวิตประจำวัน วัตถุ และวิธีที่สถาบันต่างขนาดอยู่ใกล้กันโดยไม่ถูกเหมารวม', lessIdealFor: 'ผู้ที่ต้องการเก็บแลนด์มาร์กหลายจุดในเวลาตายตัวหรือพึ่งการเข้าถึงภายในบ้านแบบต่อเนื่อง', mainFriction: 'การปิดพิเศษ กฎถ่ายภาพ พื้นต่างระดับ ความจุ ทางเชื่อม และทางกลับยังต้องตรวจแยกกับผู้ดูแลแต่ละแห่ง', headline: 'บางรักที่บ้านหลังหนึ่งเก็บไว้', pullLine: 'ตึกใหญ่ช่วยให้เราเห็นว่าของใช้ในบ้านธรรมดาเก็บสิ่งที่เส้นขอบฟ้าเก็บไม่ได้', paragraphs: brkChapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })), chapters: brkChapters, honestNote: 'เวลาเปิดมาจากหน้าปัจจุบัน แต่หน้าอาคารเก่าและโครงการทางเท้ามีวันที่เฉพาะ; ยังไม่มีหลักฐานทางเชื่อมและการเข้าถึงภายในครบ', aftertaste: 'การเห็นบางรักชัดขึ้นอาจไม่ได้มาจากการมองไกล แต่จากการยอมให้บ้านหนึ่งหลังเล่าเพียงส่วนของมัน', claims: brkClaims, comfort: ['ตรวจการปิดพิเศษและข้อจำกัดภายในก่อนออก', 'อย่าผูกหลายสถาบันเป็นแผนเดียวถ้ายังไม่มีทางเชื่อมที่ตรวจแล้ว'], etiquette: ['ทำตามขอบเขตของพิพิธภัณฑ์บ้าน', 'ขออนุญาตก่อนถ่ายภายในหรือบุคคล', 'แยกสิทธิ์ของพิพิธภัณฑ์ อาสนวิหาร ผู้ค้า และพื้นที่สาธารณะ'], faqs: [{ q: 'พิพิธภัณฑ์เปิดวันไหน?', a: 'หน้าปัจจุบันระบุอังคาร–อาทิตย์ 09:00–16:00 แต่ควรตรวจการปิดพิเศษอีกครั้ง' }, { q: 'ใช้เวลาเท่าไร?', a: 'ยังไม่มีหลักฐานเวลาชมและแต่ละคนอ่านบ้านไม่เท่ากัน จึงไม่กำหนดระยะเวลา' }, { q: 'เดินต่อไปไปรษณีย์กลางได้ไหม?', a: 'แหล่งยืนยันตัวตนสถาบัน แต่ยังไม่ยืนยันทางเชื่อม ทางข้าม และทางกลับ' }, { q: 'ถ่ายภาพในบ้านได้ไหม?', a: 'ต้องตรวจป้ายและขอผู้ดูแลในวันที่ไป' }], routeTitle: 'ไม่มีวงเดินจนกว่าทางเชื่อมและสิทธิ์ของแต่ละสถาบันจะตรวจครบ', routeMapNote: 'จุดหลักฐานแสดงความสัมพันธ์เชิงเรื่อง ไม่ใช่ประตูหรือเส้นทางที่ผ่านได้', routeArrival: 'ตรวจพิพิธภัณฑ์เป็นสถาบันเดียวก่อน ไม่ใช้ตึกใหญ่รอบข้างเป็นทางบังคับ', routeTiming: 'ไม่กำหนดเวลาเพราะการปิดพิเศษ ความจุ และความเร็วการชมยังไม่ยืนยัน' })
// Rama 3-East — verification pack; no anchor, route, duration, CTA or hero.
const r3eId = '9d8062bb-f8a9-431d-8b97-06f855e178cf'
const r3eSources = [
  source({ id: 'r3e-src-footpath-4136', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=4136&r=site%2Fprojectview', title: 'โครงการซ่อมแซมทางเท้าถนนพระรามที่ 3', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated BMA project-tracking record', locator: 'project ID 4136 and its project-defined Rama III footpath scope', geographic: 'one project-defined segment', temporal: 'dated record; present surface unverified', group: 'bma_policy_tracking_4136', caps: ['dated_project_record'], supports: ['one footpath project scope'], limitations: ['not present continuity, condition or accessibility'] }),
  source({ id: 'r3e-src-footpath-4155', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=4155&r=site%2Fprojectview', title: 'โครงการปรับปรุงทางเท้าถนนพระรามที่ 3', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'separate dated BMA project-tracking record', locator: 'project ID 4155 and its separately defined scope', geographic: 'a separate project-defined segment', temporal: 'dated record; present surface unverified', group: 'bma_policy_tracking_4155', caps: ['dated_project_record'], supports: ['a second footpath project scope'], limitations: ['not proof of continuity between projects'] }),
  source({ id: 'r3e-src-yannawa-sidewalk', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=13007&r=site%2Fprojectview', title: 'โครงการพัฒนาทางเท้าเขตยานนาวา', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated district project tracker and reported KPI', locator: '2024–2025 rows name Rama III from Wat Chong Lom to Naradhiwas and Yan Nawa Road from Sathu Pradit to Rama III; tracker reports 100-percent KPI', geographic: 'listed project paths only', temporal: '2024–2025 record; KPI is not a live surface audit', group: 'bma_yannawa_tracking_13007', caps: ['dated_scope_rows', 'reported_kpi'], supports: ['two named district sidewalk scopes'], limitations: ['not present curb, crossing, shade or return conditions'] }),
  source({ id: 'r3e-src-bma-brt-plan', url: 'https://pr-bangkok.com/?p=508890', title: 'แผนปรับปรุง BRT และรายชื่อสถานี', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated BMA public-relations plan', locator: 'plan names B7 Rama 3, B8 Wat Dan and B9 Wat Pariwat', geographic: 'BRT plan/station grain', temporal: 'dated plan; completion not inferred', group: 'bma_pr_brt_plan', caps: ['dated_station_plan'], supports: ['planned station names'], limitations: ['not completion, service, platform access or East identity'] }),
  source({ id: 'r3e-src-bma-procurement', url: 'https://egp2.bangkok.go.th/api/file/2643153d-016a-46c8-a9d8-23c0af954875/pB0_1739522943735.pdf', title: 'เอกสารจัดซื้อจัดจ้างงานระบบ BRT', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated official procurement document', locator: 'procurement-defined BRT equipment/work package', geographic: 'procurement-package grain', temporal: 'dated procurement; implementation not inferred', group: 'bma_eprocurement_brt', caps: ['procurement_scope'], supports: ['formal BRT work package'], limitations: ['not completion, timetable or passenger path'] }),
  source({ id: 'r3e-src-bts-route', url: 'https://www.bts.co.th/eng/brt/routemap.html', title: 'BRT Route Map', publisher: 'Bangkok Mass Transit System', channel: 'operator_or_owner', grade: 'A', authority: 'operator route-map identity', locator: 'BRT route-map page', geographic: 'network level', temporal: 'reopened 2026-08-10; service can change', group: 'bts_brt_operator_route', caps: ['operator_network_map'], supports: ['network context'], limitations: ['not Rama 3-East identity, last mile or continuous access'], language: 'en' }),
  source({ id: 'r3e-src-bts-timetable', url: 'https://www.bts.co.th/eng/brt/timetable-brt.html', title: 'BRT Timetable', publisher: 'Bangkok Mass Transit System', channel: 'operator_or_owner', grade: 'A', authority: 'operator page used as a stale-date counter-signal', locator: 'page states effective 1 November 2021', geographic: 'network level', temporal: 'effective 1 November 2021; current times withheld', group: 'bts_brt_operator_timetable', caps: ['dated_timetable_counter_signal'], supports: ['reason to withhold current time'], limitations: ['not current departures or last return'], language: 'en', publishedDate: '2021-11-01' }),
  source({ id: 'r3e-src-bts-network', url: 'https://www.bts.co.th/btsroutes/btsroutes.pdf', title: 'BTS and BRT Network Map', publisher: 'Bangkok Mass Transit System', channel: 'operator_or_owner', grade: 'A', authority: 'operator network-map document', locator: 'network relationship diagram', geographic: 'network level', temporal: 'version as reopened; notices may supersede', group: 'bts_brt_operator_network_pdf', caps: ['network_context'], supports: ['transport relationship only'], limitations: ['not a street route, timetable or access audit'], language: 'en' }),
  source({ id: 'r3e-src-yannawa-portal', url: 'https://webportal.bangkok.go.th/yannawa/index?cover=1', title: 'สำนักงานเขตยานนาวา', publisher: 'สำนักงานเขตยานนาวา', channel: 'official_web', grade: 'A', authority: 'current district institution and service portal identity', locator: 'district home and current notices', geographic: 'district institution grain', temporal: 'reopened 2026-08-10', group: 'yannawa_district_portal', caps: ['district_institution_identity'], supports: ['responsible-office context'], limitations: ['does not define Rama 3-East or a physical route'] }),
]
const r3eClaims = [
  claim({ id: 'r3e-claim-footpath-kpi', wording: 'ระเบียน กทม. หมายเลข 4136 และ 4155 แสดงว่ามีงานทางเท้าพระรามที่ 3 มากกว่าหนึ่งขอบเขตโครงการ; สถานะในระบบไม่ยืนยันว่าทางต่อกัน ใช้ได้จริง หรือไม่มีสิ่งกีดขวางวันนี้', type: 'multiple_dated_footpath_projects', risk: 'high', support: [direct('r3e-src-footpath-4136', 'project scope'), direct('r3e-src-footpath-4155', 'separate project scope')], grain: 'two project records', cap: 'project existence only; no present continuity', freshness: 'dated' }),
  claim({ id: 'r3e-claim-yannawa-project', wording: 'ระเบียนเขตยานนาวาหมายเลข 13007 ระบุแนวพระราม 3 จากวัดช่องลมถึงนราธิวาสและถนนยานนาวาจากสาธุประดิษฐ์ถึงพระราม 3 พร้อมรายงาน KPI ร้อยละ 100; ตัวเลขนี้ไม่แทนการตรวจขอบทาง พื้นผิว ทางข้าม หรือร่มเงา', type: 'dated_district_scope_and_kpi', risk: 'high', support: [direct('r3e-src-yannawa-sidewalk', 'scope rows and KPI')], grain: 'project-defined paths', cap: 'reported KPI, not live physical audit', freshness: 'dated' }),
  claim({ id: 'r3e-claim-district-sidewalk', wording: 'สำนักงานเขตยานนาวามีหน้าบริการและประกาศปัจจุบัน แต่หน้าแรกไม่ได้กำหนดพื้นที่ชื่อ “พระราม 3-ตะวันออก” หรือรับรองทางเดินของชุดข้อมูลนี้', type: 'district_portal_scope_cap', support: [direct('r3e-src-yannawa-portal', 'district identity')], grain: 'district institution', cap: 'office context; product label and path unresolved', freshness: 'current' }),
  claim({ id: 'r3e-claim-brt-plan', wording: 'แผน กทม. ตั้งชื่อ B7 พระราม 3, B8 วัดด่าน และ B9 วัดปริวาส ส่วนเอกสารจัดซื้อยืนยันว่ามีชุดงานระบบ BRT; ทั้งสองเป็นหลักฐานแผนและงานจัดซื้อ ไม่ใช่หลักฐานว่าเสร็จ เปิด หรือเชื่อมทางเท้าถึงกันแล้ว', type: 'dated_brt_plan_and_procurement', risk: 'high', support: [direct('r3e-src-bma-brt-plan', 'planned station names'), direct('r3e-src-bma-procurement', 'procurement scope')], grain: 'plan and procurement package', cap: 'no completion or access', freshness: 'dated' }),
  claim({ id: 'r3e-claim-timetable-stale', wording: 'หน้าตาราง BRT ของผู้ให้บริการระบุว่ามีผลตั้งแต่ 1 พฤศจิกายน 2564 ขณะที่หน้าแผนที่ยืนยันได้เพียงโครงข่าย; จึงไม่ควรนำเวลานี้ไปสัญญาเที่ยวปัจจุบันหรือเที่ยวกลับสุดท้าย', type: 'stale_operator_timetable_cap', risk: 'high', support: [direct('r3e-src-bts-timetable', 'effective date'), direct('r3e-src-bts-route', 'network map')], grain: 'operator network pages', cap: 'current times withheld', freshness: 'stale' }),
  claim({ id: 'r3e-claim-synthesis', wording: 'หลักฐานมีโครงการทางเท้า แผนสถานี งานจัดซื้อ และโครงข่าย BRT แต่ยังไม่ยืนยันว่าชื่อ “พระราม 3-ตะวันออก” หมายถึงจุดใด ทางไหนต่อเนื่อง จุดขึ้นลงใดใช้ได้ และกลับโดยไม่พึ่งรถส่วนตัวอย่างไร', type: 'verification_gap_synthesis', risk: 'high', support: [direct('r3e-src-footpath-4136', 'project record', 'synthesis'), direct('r3e-src-yannawa-sidewalk', 'district record', 'synthesis'), direct('r3e-src-bma-brt-plan', 'station plan', 'synthesis'), direct('r3e-src-bts-route', 'operator network', 'synthesis'), direct('r3e-src-yannawa-portal', 'district context', 'synthesis')], grain: 'opened evidence set only', cap: 'verification agenda; no anchor, route, duration or visit advice' }),
]
const r3eCandidates = []
const r3ePrewriting = {
  placeTruth: { oneSentence: 'พระราม 3-ตะวันออกมีหลักฐานโครงการมากพอให้เห็นความเสี่ยงของการต่อจุด แต่ยังไม่มีจุดเดียวที่พร้อมเป็นสมอให้ผู้อ่าน', strongestDetail: r3eClaims[4].publicWording, counterTruth: 'KPI แผนสถานี และเอกสารจัดซื้อไม่ใช่หลักฐานว่าทางเดินและเที่ยวกลับต่อเนื่องวันนี้', localAgency: 'คนเดิน คนใช้รถเข็น ผู้โดยสาร และผู้ดูแลทางต้องเป็นผู้ยืนยันเงื่อนไขจริงก่อนทีมเขียนเรื่อง' },
  readerContract: { primaryAudience: 'ทีมข้อมูล ผู้สำรวจ และผู้ตรวจการเข้าถึง', secondaryAudience: 'สำนักงานเขต ผู้ให้บริการ BRT และบรรณาธิการความปลอดภัย', decisionPromise: 'แยกสิ่งที่เอกสารยืนยันออกจากสิ่งที่ต้องตรวจจริง', misfit: 'ไม่ใช่หน้าแนะนำสถานที่ เส้นทาง ระยะเวลา หรือคำชวนไป' },
  routeSpine: { thesis: 'withheld_pending_on_site_verification', routeWithheld: true, selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'label, thresholds, crossings, continuous path and return unresolved' },
  smallTrueThings: [], nonTransferableSentences: [], storySpines: [], hookTrials: [],
  resolutionTasks: ['สืบที่มาชื่อพระราม 3-ตะวันออกและกำหนด grain ที่ตั้งใจ', 'ตรวจจุดขึ้นลง BRT ที่ใช้ได้จริงทั้งไปและกลับ', 'ตรวจทางข้าม ขอบทาง ทางลาด พื้นผิว ความกว้าง สิ่งกีดขวาง ร่มเงา จุดนั่ง และห้องน้ำตลอดช่วง', 'แยกขอบเขตโครงการในระบบออกจากทางที่คนใช้จริง', 'ขอผู้ใช้ที่มีข้อจำกัดการเคลื่อนไหวและผู้ดูแลพื้นที่ทบทวนคนละบทบาท'],
}
specs.push({
  normal: false, locale: { id: r3eId, rank: 34, slug: 'rama-3-east', nameTh: 'พระราม 3-ตะวันออก', nameEn: 'Rama 3-East' }, aliases: ['พระราม 3-ตะวันออก', 'Rama 3-East', 'Rama III East'],
  semanticFeature: 'unresolved directional product label over multiple footpath and BRT records at different grains', sameNameConfusions: ['Rama 3 road, project scopes and BRT station names are not one entity called Rama 3-East.', 'A reported KPI does not establish a continuous accessible path.', 'Network maps do not establish a last mile or return.'],
  entityStatus: 'field_verification_required_product_grain_thresholds_and_return', entityEvidence: ['r3e-src-footpath-4136', 'r3e-src-yannawa-sidewalk', 'r3e-src-bma-brt-plan', 'r3e-src-bts-route'], sources: r3eSources,
  ...makeReceiptBundle({ localeId: r3eId, sources: r3eSources, candidates: r3eCandidates, claims: r3eClaims, receipts: [
    ...standardPlatformReceipts('พระราม 3-ตะวันออก Rama 3-East', { google: 'Exact-label search did not resolve a governed entity, safe threshold or continuous route.', wongnai: 'Exact-label search did not produce an entity suitable for a factual page.', youtubeAccess: 'fetch_failed', youtubeResults: [rejected('https://www.youtube.com/results?search_query=%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%A3%E0%B8%B2%E0%B8%A1+3+%E0%B8%95%E0%B8%B0%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%AD%E0%B8%AD%E0%B8%81', 'rejected_blocked', 'No exact playable dated observation was retained.')], youtube: 'No exact dated video observation was retained.' }),
    platformReceipt({ label: 'พระราม 3-ตะวันออก exact authority name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authority page defined the exact directional label or its grain.', roundId: 'R1' }),
    platformReceipt({ label: 'Rama 3 East exact English name', platform: 'official exact-name search', channel: 'official_web', accessOutcome: 'no_results', outcome: 'No authoritative exact-English-name result defined the entity.', roundId: 'R1' }),
    platformReceipt({ label: 'พระราม 3-ตะวันออก named-place record', platform: 'institutional and community archives', channel: 'community_web', accessOutcome: 'no_results', outcome: 'No exact named-place record defined the directional label or a locally accepted meaning; broader Rama III records were not substituted.', roundId: 'R2' }),
    platformReceipt({ label: 'Rama III project 61658', platform: 'BMA project system', channel: 'official_web', accessOutcome: 'fetch_failed', results: [rejected('https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=61658&r=site%2Fprojectview', 'rejected_blocked', 'Exact project page was unreadable; no scope or status was reconstructed.')], outcome: 'Exact unreadable result rejected.', roundId: 'R1' }),
    platformReceipt({ label: 'Rama III council discussion', platform: 'Bangkok Metropolitan Council', channel: 'official_web', accessOutcome: 'fetch_failed', results: [rejected('https://bmc.go.th/', 'rejected_blocked', 'No exact readable result-level council record was retained.')], outcome: 'No council claim promoted.', roundId: 'R1' }),
    platformReceipt({ label: 'Rama III enforcement', platform: 'Yan Nawa District', channel: 'official_web', accessOutcome: 'parser_empty', results: [rejected('https://webportal.bangkok.go.th/yannawa', 'rejected_unverifiable_claim', 'A separate enforcement result could not be isolated; no fact was reconstructed.')], outcome: 'Only the current district portal identity is retained.', roundId: 'R1' }),
  ] }),
  candidates: r3eCandidates, claims: r3eClaims, claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'r3e-conflict-record-versus-path', topic: 'project records versus present continuous use', positions: [{ sourceIds: ['r3e-src-footpath-4136', 'r3e-src-footpath-4155', 'r3e-src-yannawa-sidewalk'], statement: 'Project systems describe scopes and report status/KPI.' }, { sourceIds: ['r3e-src-bts-route', 'r3e-src-bts-timetable'], statement: 'Operator pages describe a network but the visible timetable date is 2021.' }], resolution: 'Select no anchor and require one end-to-end on-site check covering arrival, crossings and return.', status: 'field_verification_required' }],
  media: [], prewriting: r3ePrewriting, recommendedOutputType: 'field_verification_pack',
  failedGateCodes: ['ZERO_ITINERARY_READY_ANCHORS', 'PRODUCT_LABEL_GRAIN_UNRESOLVED', 'END_TO_END_ACCESS_UNVERIFIED', 'CURRENT_BRT_TIMES_UNVERIFIED', 'RETURN_PATH_UNVERIFIED', 'PUBLIC_SIGNOFF_PENDING'], documentedDowngrades: ['zero candidates', 'zero selected anchors', 'zero route', 'zero duration', 'zero visit CTA', 'zero hero', 'no current timetable promise'],
  unresolvedGaps: ['directional label provenance and grain', 'usable boarding and alighting thresholds', 'continuous crossings, curb ramps and surfaces', 'shade, seating and toilets', 'current time and last return', 'no-car exit', 'mobility-constrained review'], saturationReason: 'Nine exact official/operator records and every retained/rejected result were reopened or disclosed, but documents cannot prove a continuous physical path, visit-day service or a shared entity called Rama 3-East; saturation is not claimed.',
  boundaryIssues: ['Reference geometry guides search and containment only; it does not make the directional label official.', 'No point is a candidate or anchor until label grain and end-to-end use are checked.'], mediaNote: 'media_gap: no image can represent an unresolved directional cell or substitute for threshold and access verification.', reviewNotes: [...commonReviewNotes, 'Maintain zero candidate and zero itinerary-ready anchor.', 'Do not turn KPI, plan or procurement into present physical completion.', 'Do not use the 2021-effective timetable for current advice.', 'Require separate mobility-constrained and district/operator reviewers.'],
  public: { primaryAudienceTh: ['ทีมข้อมูลและผู้สำรวจที่ต้องแก้ชื่อกับขอบเขตความหมายก่อนเขียน', 'ผู้ใช้ BRT คนเดิน คนใช้รถเข็น และบรรณาธิการที่ต้องตรวจทางจริงตั้งแต่ต้นทางถึงทางกลับ'], mappedClaimIds: r3eClaims.map((row) => row.claimId), publicSeed: {
    knownNowTh: r3eClaims.map((row) => row.publicWording),
    needsFieldCheckTh: ['คำว่า “พระราม 3-ตะวันออก” มาจากไหนและหมายถึงพื้นที่ระดับใด', 'จุดขึ้นลง BRT ใดใช้ได้จริงทั้งไปและกลับในวันเดียวกัน', 'ทางข้าม ขอบทาง ทางลาด พื้นผิว ความกว้าง และสิ่งกีดขวางต่อเนื่องหรือไม่', 'มีร่มเงา จุดนั่ง ห้องน้ำ และทางยุติสำหรับคนเดินช้าหรือใช้รถเข็นหรือไม่', 'เวลาเดินรถและเที่ยวกลับสุดท้ายปัจจุบันยืนยันกับผู้ให้บริการอย่างไร'],
    safeUseNowTh: ['ใช้ข้อมูลนี้เป็นบัญชีสิ่งที่รู้และสิ่งที่ต้องตรวจเท่านั้น ไม่ใช้เป็นหน้าเที่ยวหรือเส้นทาง', 'ระเบียนโครงการยืนยันว่ามีหลายงานและหลายขอบเขต แต่ไม่ยืนยันการเชื่อมต่อวันนี้', 'แผนและเอกสารจัดซื้อ BRT ไม่ใช่คำรับรองว่างานเสร็จหรือขึ้นลงได้', 'ตารางที่ระบุมีผลปี 2564 ไม่เหมาะใช้สัญญาเวลาปัจจุบัน'],
    nextActionTh: 'สืบที่มาชื่อและกำหนด grain ก่อน จากนั้นตรวจจุดขึ้นลง ทางต่อ และขากลับพร้อมผู้ใช้ที่มีข้อจำกัดการเคลื่อนไหว แล้วให้ผู้ดูแลเขตกับผู้ให้บริการทบทวนแยกกัน',
  }, quality: quality({ confidence: 'medium', strengthsTh: ['เปิดแหล่งทางการและผู้ให้บริการหลายระบบโดยไม่รวม grain', 'เก็บวันที่ตารางเก่าเป็นเหตุผลห้ามสัญญาเวลา', 'คงศูนย์จุดแวะ เส้นทาง ระยะเวลา คำชวน และภาพ'], gaps: [sourceGap('label_grain', 'ที่มาชื่อและขอบเขตความหมายยังไม่ยืนยัน', 'อาจสร้างหน้าสถานที่ที่ไม่มีผู้ดูแลหรือความหมายร่วม', 'เอกสารต้นทางและคำยืนยันหน่วยงาน/ผู้ใช้พื้นที่'), sourceGap('continuous_access', 'ทางขึ้นลงและทางต่อเนื่องยังไม่ตรวจ', 'อาจทำให้คำแนะนำไม่ปลอดภัยหรือใช้ไม่ได้', 'สำรวจต้นทางถึงทางกลับร่วมกับผู้ใช้ที่มีข้อจำกัด'), sourceGap('current_service', 'เวลาปัจจุบันและเที่ยวกลับสุดท้ายยังไม่ยืนยัน', 'อาจทำให้ผู้อ่านติดค้าง', 'ประกาศหรือคำตอบผู้ให้บริการ ณ วันตรวจ')], nextActionsTh: ['สืบชื่อและ grain', 'ตรวจจุดขึ้นลงกับทางกลับจริง', 'ขอผู้ใช้และผู้ดูแลคนละบทบาททบทวน'] }) },
})

// Human-edited English reader definitions keep the same claim identities.
registerC7EnglishDefinition(sumId, {
  claims: {
    'sum-claim-hospital': 'Klang Hospital’s official pages establish an active care institution and patient services. Any Suan Mali story must therefore give care work and service users priority over the visitor’s gaze.',
    'sum-claim-parking-study': 'On 6 February 2026 Bangkok surveyed the Suan Mali parking building, while a 7 January council discussion said investment questions still required study. Neither record promises parking today.',
    'sum-claim-motorcycle-inventory': 'A 2025 official inventory names stands at Suan Mali Soi 1 behind Wat Disa and beside Klang Hospital, but it does not confirm a vehicle, fare or boarding point when a reader arrives.',
    'sum-claim-worship-context': 'The district directory names Wat Thepsirin and Wat Disanukaram in the surrounding context. A directory entry does not establish visiting hours, ceremony access or permission to photograph.',
    'sum-claim-bowl': 'A Wongnai article dated 12 April 2021 records charcoal heat, wok work and a small shop in its khua-kai account. It can preserve that method detail, not today’s queue, hours or quality.',
    'sum-claim-synthesis': 'The opened evidence makes Suan Mali a story of one bowl inside a service district—care, worship, short-distance transport and a civic parking asset still under review—not a ready-made food crawl.',
  },
  reader: {
    scopeNote: 'This edition reads Suan Mali through Klang Hospital, civic-asset records, a worship directory and one dated khua-kai account. It does not promise a walk or today’s opening.',
    truthStatement: 'One bowl can reveal Suan Mali when care, worship and city services remain more important than the visit.',
    quickAnswer: 'Best for a reader following one sourced food detail and willing to recheck the shop; poor for anyone needing guaranteed hours, parking or a verified rail connection.',
    goodFor: 'Urban readers interested in a small cooking practice beside the institutions and public services that keep an area working.',
    lessIdealFor: 'Anyone dependent on confirmed parking, a vehicle connection, opening hours or a continuous accessible path.',
    friction: 'Shop status, parking, transfers, crossings, heat, toilets, seating and the return remain unverified together.',
    headline: 'Follow the heat under the wok—without turning a hospital or temple into scenery',
    pullLine: 'The bowl becomes more vivid once you notice who is here to heal, worship, work and travel.',
    paragraphs: [
      { lead: 'Start by giving care work the right of way.', claimIds: ['sum-claim-hospital', 'sum-claim-motorcycle-inventory'] },
      { lead: 'Then keep the memorable food detail tied to its date.', claimIds: ['sum-claim-bowl', 'sum-claim-synthesis'] },
      { lead: 'Finally, read city records as decisions in progress.', claimIds: ['sum-claim-parking-study', 'sum-claim-worship-context'] },
    ],
    chapters: [
      { chapterId: 'sum-scene-care', kicker: 'A service district first', title: 'Do not block the work of care', claimIds: ['sum-claim-hospital', 'sum-claim-motorcycle-inventory'], respectNote: 'Let patients, families, staff and service vehicles pass before stopping to look.' },
      { chapterId: 'sum-scene-bowl', kicker: 'A dated, small detail', title: 'Charcoal heat is not a promise about today’s queue', claimIds: ['sum-claim-bowl', 'sum-claim-synthesis'], respectNote: 'Ask before photographing cooks, customers or people waiting.' },
      { chapterId: 'sum-scene-city', kicker: 'The city is still deciding', title: 'A parking survey is not available parking', claimIds: ['sum-claim-parking-study', 'sum-claim-worship-context'] },
    ],
    honestNote: 'The food account dates to 2021, and the parking evidence records study and discussion rather than present operation.',
    aftertaste: 'A good food detail does not need to turn an entire district into its backdrop.',
    route: { title: 'No route until the shop, arrival and return are checked together', mapNote: 'Evidence points show relationships, not a walkable entrance or permission to enter.', arrival: 'No start point is selected because parking, transfers and crossings remain unresolved.', timing: 'No duration is offered because shop status, parking and institutional use can change.' },
    faqs: [['Can I park at the Suan Mali building?', 'The 2026 records document survey and discussion, not an operating car park.'], ['When does the khua-kai shop open?', 'The storytelling source is from 2021, so check the shop directly on the day.'], ['Is there a motorcycle stand by the hospital?', 'The 2025 inventory has two names but does not guarantee service or fare now.'], ['Why is there no walk?', 'Crossings, thresholds, arrival and return have not been verified end to end.']],
    limitations: ['No route or duration is published.', 'The food detail is dated 2021.', 'Parking records do not prove present use.', 'The worship directory gives no access right.', 'The stand inventory does not prove live service.'],
  },
}, c7ReaderSurfaces.sum)

registerC7EnglishDefinition(sghId, {
  claims: {
    'sgh-claim-two-names': 'The operator directory places “Krung Thon Bridge” and “Sang Hee” in the same pier name. That establishes a naming relationship, not a pedestrian bridge route.',
    'sgh-claim-operator-directory': 'The operator’s pier listing identifies the named stop but does not tell this reader which bank to board from or return to.',
    'sgh-claim-schedule-cap': 'The operator timetable page states an effective date of 24 June 2026 and distinguishes services by line and day. It still does not answer every trip, bank or last-return question.',
    'sgh-claim-reopening-history': 'A 2022 transport-authority notice records reopening on the north side after damage. It is evidence of past volatility, not a warning that repairs are happening now.',
    'sgh-claim-survey': 'A 2023 Marine Department survey records only two responses for the south-side pier row. That result can prompt a question but cannot represent all passengers.',
    'sgh-claim-synthesis': 'The evidence lets Sang Hee be read as a name connecting bridge and pier, but not yet as a journey: boarding bank, return bank and continuous access remain unresolved.',
  },
  reader: {
    scopeNote: 'This edition reads Sang Hee through an operator directory, a dated timetable, a reopening record and a survey with its sample size visible. It does not guess the bank.',
    truthStatement: 'Sang Hee is compelling where a bridge name meets a pier name, but a real trip begins by checking which riverbank you are on.',
    quickAnswer: 'Best for a river-transport reader willing to recheck the operator; poor for anyone needing guaranteed step-free boarding, weather certainty or a fixed return.',
    goodFor: 'Readers curious about how an older name survives in a working river network while keeping naming separate from travel advice.',
    lessIdealFor: 'Wheelchair users, slower walkers and tightly timed travellers until both banks, transfers and the return are verified.',
    friction: 'Boarding bank, return bank, crossings, ramps, weather, waiting and last service are not confirmed for one complete plan.',
    headline: 'Sang Hee sits in a pier’s parentheses—the return bank does not',
    pullLine: 'A name can reveal a city without pretending to tell you where to stand.',
    paragraphs: [
      { lead: 'The operator’s wording gives the name a precise home.', claimIds: ['sgh-claim-two-names', 'sgh-claim-operator-directory'] },
      { lead: 'The timetable is useful only when its date and service distinctions stay visible.', claimIds: ['sgh-claim-schedule-cap', 'sgh-claim-synthesis'] },
      { lead: 'Old repairs and two survey answers must remain their own small records.', claimIds: ['sgh-claim-reopening-history', 'sgh-claim-survey'] },
    ],
    chapters: [
      { chapterId: 'sgh-scene-name', kicker: 'A name in parentheses', title: 'Bridge and pier meet in one operator record', claimIds: ['sgh-claim-two-names', 'sgh-claim-operator-directory'] },
      { chapterId: 'sgh-scene-time', kicker: 'The schedule has a date', title: 'A network timetable is not your entire trip', claimIds: ['sgh-claim-schedule-cap', 'sgh-claim-synthesis'], respectNote: 'Keep the landing clear and ask staff before boarding.' },
      { chapterId: 'sgh-scene-evidence', kicker: 'History and sample size', title: 'A 2022 reopening and two answers are not today’s conditions', claimIds: ['sgh-claim-reopening-history', 'sgh-claim-survey'] },
    ],
    honestNote: 'The timetable is current-dated, but the boarding bank, onward path and return are not resolved; the 2022 repair record is historical.',
    aftertaste: 'Reading a city from the river starts by admitting that the other bank may be another question.',
    route: { title: 'No journey until both boarding and return banks are known', mapNote: 'The point explains a naming relationship, not a bank, crossing or step-free path.', arrival: 'Confirm service, trip and bank with the operator before choosing a start.', timing: 'No duration is offered because waiting, weather and the return must be checked together.' },
    faqs: [['How are Sang Hee and Krung Thon Bridge related?', 'The operator uses Krung Thon Bridge (Sang Hee) in the pier name.'], ['Which bank should I use?', 'This evidence set does not establish the bank for your intended trip.'], ['How recent is the timetable?', 'The opened page states 24 June 2026, but recheck the exact service and stop.'], ['Is the pier under repair?', 'The 2022 record is a reopening history, not current repair status.']],
    limitations: ['No route, duration or bank instruction.', 'The timetable still needs trip-specific operator confirmation.', 'The 2022 reopening is historical.', 'The south-side survey has only two responses.', 'The hero is a 2009 bridge structure image, never operational proof.'],
  },
}, c7ReaderSurfaces.sgh)

registerC7EnglishDefinition(ktmId, {
  claims: {
    'ktm-claim-lease': 'A government statement dated 3 July 2026 says Khlong Toei Market (2551) Co., Ltd. leases about 10.18 rai until 28 October 2028 and that renewal is under consideration. It does not decide the market’s future.',
    'ktm-claim-waste-work': 'An attributed Khlong Toei sanitation-worker interview says market waste often includes fruit and vegetable scraps and that some food waste goes to compost. It is one worker’s dated account, not a market-wide hygiene certificate.',
    'ktm-claim-sidewalk-change': 'Records from 17–18 March 2025 describe 35 vendors being moved, a 120-day drainage and hygiene plan, and district cleaning after stall removal. They document change, not a clear or completed pavement today.',
    'ktm-claim-ugc-work': 'One 2026 Reddit post reads the market through ingredients and seasonality; one 2025 Lemon8 post mentions carts and narrow working passages. These are individual views, not a universal rhythm or permission to photograph.',
    'ktm-claim-catalog-conflict': 'The DIT entry that says 24 hours also reports a zero area and a 2024 establishment-or-support entry. That internal conflict is not good enough to govern opening hours.',
    'ktm-claim-synthesis': 'The opened evidence frames Khlong Toei Market as work—lease, ingredients, waste, carts and a changing frontage—before it is an image for visitors. No hours, route or continuous access are yet verified.',
  },
  reader: {
    scopeNote: 'This edition reads Khlong Toei Market through its lease, waste work, changing frontage and two individual visitor accounts. It refuses spectacle and trophy-food lists.',
    truthStatement: 'The market makes more sense when ingredient and space work come before the urge to look.',
    quickAnswer: 'Best for cooks and urban readers willing to yield to carts, ask before photographing and recheck hours; poor for anyone needing quiet, step-free certainty or a verified rail walk.',
    goodFor: 'Readers who want to understand urban food infrastructure and are prepared to let traders, customers and handling work come first.',
    lessIdealFor: 'Anyone expecting a curated attraction, close portraits, wide passages or a proven direct walk from the train.',
    friction: 'Opening hours, entrances, crossings, narrow or wet surfaces, carts, toilets and the return remain unverified together.',
    headline: 'Khlong Toei Market works before you look',
    pullLine: '“Fresh” is too light a word once the evidence reveals contracts, scraps, carts and a changing pavement.',
    paragraphs: [
      { lead: 'The market has contractual time as well as daily work.', claimIds: ['ktm-claim-lease', 'ktm-claim-catalog-conflict'] },
      { lead: 'Look for the labour hidden behind a freshness cliché.', claimIds: ['ktm-claim-waste-work', 'ktm-claim-ugc-work'] },
      { lead: 'Treat the frontage as something that can change.', claimIds: ['ktm-claim-sidewalk-change', 'ktm-claim-synthesis'] },
    ],
    chapters: [
      { chapterId: 'ktm-scene-governance', kicker: 'A lease has an end date', title: 'A contract date is not a forecast', claimIds: ['ktm-claim-lease', 'ktm-claim-catalog-conflict'] },
      { chapterId: 'ktm-scene-work', kicker: 'The work behind “fresh”', title: 'Produce scraps, carts and sanitation labour', claimIds: ['ktm-claim-waste-work', 'ktm-claim-ugc-work'], respectNote: 'Step aside for carts and ask before photographing workers, customers or children.' },
      { chapterId: 'ktm-scene-frontage', kicker: 'The pavement is not a still image', title: 'Stall removal has a date; today’s passage still needs checking', claimIds: ['ktm-claim-sidewalk-change', 'ktm-claim-synthesis'] },
    ],
    honestNote: 'The frontage evidence dates to 2025, the user accounts remain individual, and the 24-hour entry conflicts with itself.',
    aftertaste: 'A working market does not need visitors to prove its rawness; it needs room for people and goods to pass.',
    route: { title: 'No route until entrance, crossing and return are checked at the same time', mapNote: 'Evidence points are relationships, not public entrances or handling lanes.', arrival: 'BL24 is external station context only and does not establish the final approach.', timing: 'No duration is offered because the hours entry failed quality review and work conditions can change.' },
    faqs: [['Is the market open 24 hours?', 'The entry saying so contains conflicting core metadata, so it is withheld.'], ['Is it a direct walk from MRT Khlong Toei?', 'The station page does not name the market or establish the crossing and final approach.'], ['May I photograph workers?', 'Close images of faces, trade or customers require clear consent.'], ['Is the pavement clear now?', 'The 2025 sources record removal and cleaning, not today’s condition.']],
    limitations: ['No route, duration or verified hours.', 'Frontage evidence is from March 2025.', 'Two user accounts remain individual perceptions.', 'The 2007 prior hero was removed after privacy, dignity and currentness review.'],
  },
}, c7ReaderSurfaces.ktm)

registerC7EnglishDefinition(brkId, {
  claims: {
    'brk-claim-house-museum': 'Bangkok Learning City says the Bangkokian Museum began as a former residence donated as a museum at 273 Charoen Krung 43. One house can reveal ordinary life; it cannot represent every Bang Rak household.',
    'brk-claim-hours-cap': 'The current city page lists Tuesday–Sunday, 09:00–16:00. Special closures, photography rules and access inside the house still need a day-of check.',
    'brk-claim-district-history': 'A Bang Rak district page last updated on 11 March 2018 preserves building and display context, while a March 2025 city study places museums in an urban knowledge system. Neither should outrank the current page for opening information.',
    'brk-claim-postal-contrast': 'TCDC establishes the Grand Postal Building as a separate institution with its own steward and hours. It is useful only as scale contrast—not as the hero or a verified connecting walk.',
    'brk-claim-vendor-programme': 'Re-Vendor: CK32, published 9 August 2025, reports working with 17 vendors on pavement coexistence. It is the programme owner’s dated account, not proof that every Bang Rak pavement improved.',
    'brk-claim-synthesis': 'This Bang Rak story reads the city through a small house and its objects, keeping the postal building, cathedral and pavement negotiation as separately stewarded context. Proximity does not merge access rights or create a route.',
  },
  reader: {
    scopeNote: 'This edition uses the Bangkokian Museum as a lens on ordinary life and keeps the postal building, cathedral and pavement programme as separately stewarded context. It does not create a landmark loop.',
    truthStatement: 'Bang Rak gains weight when a modest house and small objects can speak beside large institutions.',
    quickAnswer: 'Best for readers willing to stay with household detail and recheck house rules; poor for anyone needing a landmark circuit, continuous step-free access or guaranteed interior photography.',
    goodFor: 'Urban readers interested in objects, ordinary life and the way institutions of different scales sit near one another without becoming one story.',
    lessIdealFor: 'Anyone collecting several landmarks to a fixed clock or depending on verified continuous access inside an old house.',
    friction: 'Special closure, photography rules, level changes, capacity, connecting crossings and the return must be checked with separate stewards.',
    headline: 'The Bang Rak held inside one house',
    pullLine: 'The large buildings help us notice what household objects can preserve that a skyline cannot.',
    paragraphs: [
      { lead: 'Begin at house number 273, and let one house remain one house.', claimIds: ['brk-claim-house-museum', 'brk-claim-hours-cap'] },
      { lead: 'Use each source for the period and job it can actually support.', claimIds: ['brk-claim-district-history', 'brk-claim-synthesis'] },
      { lead: 'Keep the large institution and shared pavement in supporting roles.', claimIds: ['brk-claim-postal-contrast', 'brk-claim-vendor-programme'] },
    ],
    chapters: [
      { chapterId: 'brk-scene-house', kicker: 'Start at 273', title: 'Ordinary life does not need monumental scale', claimIds: ['brk-claim-house-museum', 'brk-claim-hours-cap'], respectNote: 'Stay within the museum’s boundaries and do not invent family life beyond displays and evidence.' },
      { chapterId: 'brk-scene-layers', kicker: 'Sources work at different dates', title: 'An old page can describe a building, not today’s door', claimIds: ['brk-claim-district-history', 'brk-claim-synthesis'] },
      { chapterId: 'brk-scene-scale', kicker: 'The large building is contrast', title: 'Separate stewards, separate permissions', claimIds: ['brk-claim-postal-contrast', 'brk-claim-vendor-programme'], respectNote: 'Worshippers, workers and vendors are not a continuous backdrop for the museum.' },
    ],
    honestNote: 'Hours come from the current city page; the district history and pavement programme are dated, and connecting access remains unverified.',
    aftertaste: 'Bang Rak may come into focus not by looking farther, but by allowing one house to tell only its part.',
    route: { title: 'No circuit until crossings and each institution’s permissions are checked', mapNote: 'Evidence points express story relationships, not usable doors or paths.', arrival: 'Treat the museum as one institution; do not force the larger buildings into an approach.', timing: 'No duration is offered because special closure, capacity and reading pace remain unknown.' },
    faqs: [['When is the museum listed as open?', 'The current page says Tuesday–Sunday, 09:00–16:00; check special closures.'], ['How long should I spend?', 'No evidence establishes a viewing time, and readers move at different speeds.'], ['Can I walk on to the Grand Postal Building?', 'The sources establish separate institutions, not the connecting crossings and return.'], ['May I photograph inside?', 'Read current notices and ask the steward on the day.']],
    limitations: ['No route or duration.', 'Listed hours still require a special-closure check.', 'The 2018 and 2025 sources are used only within their dates.', 'The prior postal image was rejected; the selected 2026 museum image depicts the entrance but never proves opening or access.'],
  },
}, c7ReaderSurfaces.brk)

registerC7EnglishDefinition(r3eId, {
  claims: {
    'r3e-claim-footpath-kpi': 'BMA records 4136 and 4155 show more than one Rama III pavement project scope. A tracker status does not establish that those paths connect, work for a reader or remain unobstructed today.',
    'r3e-claim-yannawa-project': 'Yan Nawa record 13007 names Rama III from Wat Chong Lom to Naradhiwas and Yan Nawa Road from Sathu Pradit to Rama III, with a reported 100-percent KPI. That number is not a check of curbs, surfaces, crossings or shade.',
    'r3e-claim-district-sidewalk': 'Yan Nawa District has a current service and notices portal, but its home page does not define an entity called “Rama 3-East” or certify this dataset’s path.',
    'r3e-claim-brt-plan': 'A BMA plan names B7 Rama 3, B8 Wat Dan and B9 Wat Pariwat, while a procurement document establishes a formal BRT work package. Neither proves completion, operation or connected pavement access.',
    'r3e-claim-timetable-stale': 'The operator timetable says it has been effective since 1 November 2021, while the route page establishes only the network. Those times cannot promise current service or the last return.',
    'r3e-claim-synthesis': 'The opened records contain pavement projects, station plans, procurement and a BRT network, but do not yet establish what “Rama 3-East” means, which thresholds work, which path is continuous or how a reader returns without a car.',
  },
  pack: {
    label: '“Rama 3-East” remains an unresolved directional name over records that use several different scopes.',
    reason: 'A project tracker, station plan and network diagram do not establish one public place, a continuous path or a usable return.',
    knownTitle: 'What the opened records safely establish',
    questionTitle: 'What an on-site and owner check must resolve',
    safeTitle: 'Safe use now',
    questions: ['Where did the directional name come from, and what spatial meaning was intended?', 'Which BRT boarding and alighting thresholds work for both outward and return trips?', 'Are crossings, curb ramps, width, surface and obstructions continuous?', 'Where are shade, seating, toilets and a safe early exit for slower walkers or wheelchair users?', 'What are the current service times and last return, confirmed by the operator?'],
    safeUse: ['Use these records only as a verification agenda, not as a visitor page or route.', 'Project records prove that several work scopes exist, not that they connect today.', 'A plan and procurement package do not prove BRT completion or usable boarding.', 'A timetable effective in 2021 should not govern current service.'],
    nextAction: 'Trace the name and intended meaning first, then inspect boarding, continuous access and return with a mobility-constrained user before separate district and operator review.',
  },
}, null)

const brkHero = {
  mediaAssetId: 'brk-media-bangkokian-museum-2026-01',
  sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3ABangkokian_Museum_%282026%29_01.jpg',
  directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Bangkokian_Museum_%282026%29_01.jpg',
  creator: 'Medelam',
  licenseName: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  requiredAttributionText: 'Bangkokian Museum (2026) 01 — Medelam — CC BY-SA 4.0; photographed 4 February 2026; no changes.',
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: 'Exact Wikimedia Commons page reopened 2026-08-10. Exact 4000×2856 JPEG downloaded and visually inspected; SHA-256 a7e08ee9e6ec9d34bc89502b8ba79bb4cfca55a4bf9c6744b80db985f90e1c00. Creator, CC BY-SA 4.0, capture time and coordinates were recorded.',
  pixelDimensions: { width: 4000, height: 2856 },
  mimeType: 'image/jpeg',
  captureDate: '2026-02-04',
  cameraCoordinates: { lat: 13.728398, lon: 100.518151, source: 'Wikimedia Commons exact-file metadata' },
  spatialVerification: {
    method: 'ring_aware_point_in_polygon_with_holes_v1',
    boundarySha256: '347664760cf5f388ebbd696b2f49504e082ca067ad55504c67ec1bc8474fb60c',
    contained: false,
    distanceToBoundaryM: 77.05,
  },
  locationEvidence: 'Exact file coordinates 13.728398,100.518151 are 77.05 m outside the exact packaged Bang Rak reference boundary; the subject is the Bangkokian Museum entrance, but subject identity cannot override camera containment.',
  boundaryRelation: 'outside_reference_boundary_exact_coordinates',
  locationMatch: 'fail_camera_coordinate_outside_reference_boundary',
  privacyRisk: 'low_no_recognisable_people_after_exact_original_review',
  contentSafety: 'withheld_boundary_containment_after_ring_aware_check',
  caption: 'ทางเข้าพิพิธภัณฑ์ชาวบางกอกในเดือนกุมภาพันธ์ 2569 ภาพนี้แสดงขนาดและตัวตนของบ้าน ไม่ยืนยันว่าเปิดหรือเข้าถึงได้ในวันที่ผู้อ่านไป',
  altText: 'ประตูและป้ายทางเข้าพิพิธภัณฑ์ชาวบางกอกท่ามกลางต้นไม้',
  cropEditRecord: 'No crop or coordinate edit can move an outside-boundary camera point inside the packaged locale boundary.',
  currentnessRisk: 'low_captured_2026_never_current_opening_access_or_house_rule_proof',
  storyFit: 'subject_fit_pass_but_locale_boundary_containment_fails',
  liveReopenedAt: '2026-08-10',
  sourcePageOpenStatus: 'opened_exact_canonical_page',
  directImageHealth: 'opened_exact_original',
  displayPermission: 'withheld_boundary_containment',
  status: 'withheld_after_revalidation',
}
specs.push(makeResearchSpec({ locale: { id: brkId, rank: 33, slug: 'bang-rak', nameTh: 'บางรัก', nameEn: 'Bang Rak' }, aliases: ['บางรัก', 'Bang Rak', 'พิพิธภัณฑ์ชาวบางกอก', 'Bangkokian Museum'], semanticFeature: 'ordinary-life story centred on one house museum in contrast with larger stewarded institutions', sameNameConfusions: ['The Bangkokian Museum is one house and cannot represent every Bang Rak household.', 'The Grand Postal Building is a separate institution and contrast, not the story hero.', 'A Charoen Krung 32 programme does not describe every pavement in Bang Rak.'], entityStatus: 'resolved_focused_house_museum_story_route_withheld', entityEvidence: ['brk-src-learning', 'brk-src-district', 'brk-src-tcdc-postal'], sources: brkSources, candidates: brkCandidates, claims: brkClaims, conflicts: [{ conflictId: 'brk-conflict-source-date', topic: 'current practical information versus older context', positions: [{ sourceIds: ['brk-src-learning'], statement: 'Current BMA page lists identity, address and hours.' }, { sourceIds: ['brk-src-district'], statement: 'Older district page supplies building context but is dated 2018.' }], resolution: 'Use the current page for listed practical information and the older page only for attributed context.', status: 'resolved_with_cap' }, { conflictId: 'brk-conflict-hero', topic: 'large postal landmark versus selected small-house story', positions: [{ sourceIds: ['brk-src-commons-prior'], statement: 'Prior hero depicts the Grand Postal Building.' }, { sourceIds: ['brk-src-commons-museum'], statement: 'Replacement depicts the exact museum entrance with 2026 capture and coordinates.' }], resolution: 'Withhold the prior hero and select the exact museum file after full revalidation.', status: 'resolved_with_replacement' }], prewriting: brkPrewriting, failedGateCodes: ['SPECIAL_CLOSURE_UNVERIFIED', 'INTERIOR_ACCESS_UNVERIFIED', 'END_TO_END_PATH_UNVERIFIED'], documentedDowngrades: ['zero route anchors', 'no duration', 'no visit CTA', 'no landmark loop', 'prior postal hero withheld and replacement fully revalidated'], unresolvedGaps: ['special closures and current house rules', 'interior steps and mobility support', 'rail/bus-to-door crossing and return', 'visitor capacity and quiet alternatives', 'current local/community voice'], boundaryIssues: ['Replacement hero has exact coordinates inside the reference boundary; that supports spatial relation only, not access or administrative meaning.'], media: [brkHero], mediaSelectionReview: { publicProjectionIncludesMedia: true, heroStatus: 'replacement_selected_after_full_revalidation_internal_only', priorHeroDisposition: 'withheld_after_revalidation', failedGates: ['prior_story_fit_wrong_institution_grand_postal_building'], replacementHeroDisposition: 'selected_after_revalidation', note: 'Prior exact 5167×2685 GPO original (SHA-256 5346b1beb7956690b7bf623a0bb5a09f3045c50e0845464ac477d7e67fa71176) passed rights/privacy but failed story fit. Replacement exact 4000×2856 museum original passed rights, pixels, coordinates, privacy, no-edit, currentness disclosure and small-house story fit.' }, mediaNote: 'One 2026 exact museum-entrance hero replaces the prior wrong-institution postal hero; both decisions are recorded and publication remains unauthorised.', reviewNotes: ['Keep the house as one lens, not total Bang Rak life.', 'Use current and old pages for different jobs.', 'Keep worshippers, workers and vendors outside the camera’s assumed permission.', 'The selected image is never proof that the museum is open.'], receipts: [...standardPlatformReceipts('บางรัก พิพิธภัณฑ์ชาวบางกอก Bang Rak Bangkokian Museum', { googleAccess: 'opened_results', googleResults: [rejected('https://www.google.com/maps/search/?api=1&query=Bangkokian%20Museum', 'rejected_wrong_or_unstable_geocoding', 'Search/geocoding result was not retained as an authority for hours, entrance or path.')], google: 'Map discovery could not govern the institution or route.', wongnaiAccess: 'blocked_dynamic_or_login', wongnaiResults: [rejected('https://www.wongnai.com/attractions/bangkokian-museum', 'rejected_blocked', 'Dynamic result could not be audited result-level for current facts.')], wongnai: 'Exact discovery result rejected as unreadable governance support.', youtube: 'No exact readable result was retained for a claim.' }), platformReceipt({ label: 'Bangkokian Museum institutional record', platform: 'SAC museum database', channel: 'community_web', accessOutcome: 'redirected_wrong_result', results: [rejected('https://museum.sac.or.th/MuseumDetail?MID=v2K%2FNWIm%2FkoyuwvSJEuJ4Q%3D%3D', 'rejected_redirected_wrong_result', 'Canonical request redirected to an index instead of an inspectable museum record.')], outcome: 'Older institutional lead rejected after canonical redirect.', roundId: 'R2' }), platformReceipt({ label: 'Bang Rak museum tourism study', platform: 'BMA City Planning', channel: 'official_web', accessOutcome: 'fetch_failed', results: [rejected('https://webportal.bangkok.go.th/public/user_files_editor/354/%E0%B8%B7study/68/6.%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A8%E0%B8%B6%E0%B8%81%E0%B8%A9%E0%B8%B2%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%97%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B8%A2%E0%B8%A7.pdf', 'rejected_blocked', 'Large exact PDF did not reopen; no tourism-system claim was reconstructed.')], outcome: 'Unreadable exact result rejected.', roundId: 'R1' }), platformReceipt({ label: 'Bangkokian Museum visitor perception', platform: 'Lemon8', channel: 'public_social_ugc', accessOutcome: 'opened_results', results: [{ url: 'https://www.lemon8-app.com/%40mellowwander/7370985324782174737?region=th', disposition: 'selected_source', sourceId: 'brk-src-lemon8', candidateIds: ['brk-cand-1'], claimIds: [] }], outcome: 'One dated first-person result retained only as a question-generating perception, not factual support.', roundId: 'R3' }), platformReceipt({ label: 'Bangkok General Post Office BKK', platform: 'Wikimedia Commons', channel: 'media_repository', accessOutcome: 'opened_results', results: [rejected('https://commons.wikimedia.org/wiki/File:Bangkok_General_Post_Office,_BKK.jpg', 'rejected_wrong_story_fit', 'Exact original passed rights and privacy but depicts the wrong institution for the selected small-house story.')], outcome: 'Prior hero fully revalidated and withheld.', roundId: 'R4.5' })], publicData: { primaryAudienceTh: ['นักอ่านเมืองที่อยากเข้าใจบางรักจากบ้านและของใช้ ไม่ใช่เก็บแลนด์มาร์ก', 'คนไม่ใช้รถหรือมีข้อจำกัดการเดินที่ต้องรู้ว่าทางเชื่อมและภายในบ้านยังไม่ยืนยัน'], mappedClaimIds: brkClaims.map((row) => row.claimId), routeCandidateIds: [], modules: brkModules, limitationsTh: ['ไม่มีเส้นทางหรือระยะเวลาเพราะทางเชื่อม การเข้าถึงภายใน และทางกลับยังไม่ครบ', 'เวลา 09:00–16:00 เป็นเวลาบนหน้าปัจจุบันและต้องตรวจการปิดพิเศษ', 'หน้าเขตปี 2561 และโครงการปี 2568 ใช้ตามวันที่เท่านั้น', 'ภาพไปรษณีย์เดิมถูกตัดเพราะผิดเรื่อง; ภาพพิพิธภัณฑ์ปี 2569 แสดงทางเข้าเท่านั้น ไม่ยืนยันว่าเปิดหรือเข้าถึงได้'], media: { hero: { url: brkHero.directImageUrl, sourceUrl: brkHero.sourcePageUrl, credit: brkHero.requiredAttributionText, licenseUrl: brkHero.licenseUrl, usageRightsStatus: brkHero.usageRightsStatus } }, quality: quality({ strengthsTh: ['แก้แกนเรื่องจากแลนด์มาร์กใหญ่สู่ชีวิตธรรมดา', 'แยกหน้าปัจจุบันกับหน้าเก่าตามหน้าที่', 'ชี้ fit/misfit และกฎผู้ดูแลโดยไม่แต่งวงเดิน', 'แทนภาพผิดเรื่องด้วยภาพตรงสถาบันที่ตรวจสิทธิ์/พิกัด/บุคคลจริง'], gaps: [sourceGap('house_rules_access', 'การปิดพิเศษ กฎถ่ายภาพ และการเข้าถึงภายในยังไม่ยืนยัน', 'อาจทำให้ผู้อ่านเข้าไม่ได้หรือไม่เหมาะกับสภาพร่างกาย', 'คำตอบผู้ดูแลและตรวจธรณี/บันได'), sourceGap('last_mile', 'ทางจากขนส่งสาธารณะถึงประตูและทางกลับยังไม่ตรวจ', 'เสี่ยงเรื่องทางข้ามและความเหนื่อย', 'สำรวจปลายทางถึงต้นทางพร้อมทางยุติ'), sourceGap('current_local_voice', 'ยังไม่มีเสียงผู้ดูแลหรือคนใช้พื้นที่ปัจจุบันนอกหน้าสถาบัน', 'เรื่องอาจหนักไปทางเอกสารเมือง', 'สัมภาษณ์มีชื่อ/บทบาท/วันที่และสิทธิ์ใช้')], nextActionsTh: ['ยืนยันกฎบ้านกับผู้ดูแล', 'ตรวจทางเข้าและทางกลับต่อเนื่อง', 'ขอเสียงผู้ดูแล/คนทำงานและบรรณาธิการคนละคนทบทวน'] }) } }))

const brkSpec = specs.find((spec) => spec.locale.id === brkId)
if (!brkSpec) throw new Error('Bang Rak source contract missing')
const brkHeroConflict = brkSpec.conflicts.find((row) => row.conflictId === 'brk-conflict-hero')
if (brkHeroConflict) {
  brkHeroConflict.positions[1].statement = 'Replacement depicts the exact museum entrance, but its exact camera coordinate is 77.05 m outside the packaged reference boundary.'
  brkHeroConflict.resolution = 'Withhold both the prior wrong-story hero and the outside-boundary replacement; do not move or substitute the Commons coordinate.'
  brkHeroConflict.status = 'resolved_by_withholding'
}
brkSpec.failedGateCodes = [...new Set([...brkSpec.failedGateCodes, 'MEDIA_BOUNDARY_CONTAINMENT_FAILED'])]
brkSpec.documentedDowngrades = [
  ...brkSpec.documentedDowngrades.filter((row) => !/replacement fully revalidated/iu.test(row)),
  'no hero after exact replacement camera point failed packaged-boundary containment',
]
brkSpec.unresolvedGaps = [...new Set([...brkSpec.unresolvedGaps, 'current rights-cleared story-fit media with an exact in-boundary camera point'])]
brkSpec.boundaryIssues = ['The replacement hero camera coordinate is 77.05 m outside the exact packaged reference boundary. The coordinate is not moved; the image remains withheld.']
brkSpec.mediaSelectionReview = {
  publicProjectionIncludesMedia: false,
  heroStatus: 'withheld_after_full_revalidation',
  priorHeroDisposition: 'withheld_after_revalidation',
  failedGates: ['prior_story_fit_wrong_institution_grand_postal_building', 'replacement_boundary_containment_exact_camera_point_outside'],
  replacementHeroDisposition: 'withheld_after_revalidation',
  note: 'The prior 5167×2685 GPO original failed story fit. The replacement 4000×2856 museum original passed rights, pixels, privacy and subject fit, but its exact 13.728398,100.518151 camera point is 77.05 m outside packaged boundary SHA-256 347664760cf5f388ebbd696b2f49504e082ca067ad55504c67ec1bc8474fb60c, so it is withheld without moving the coordinate.',
}
brkSpec.mediaNote = 'media_gap: both prior and replacement candidates are withheld; the replacement fails exact camera-point containment and publication remains unauthorised.'
delete brkSpec.public.media
brkSpec.public.limitationsTh[3] = 'ภาพไปรษณีย์เดิมถูกตัดเพราะผิดเรื่อง และภาพพิพิธภัณฑ์ปี 2569 ถูกพักเพราะพิกัดกล้องจริงอยู่นอกขอบเขตอ้างอิง 77.05 เมตร'
brkSpec.public.quality.strengthsTh[3] = 'ตรวจภาพทดแทนถึงพิกัดจริงและยอมพักภาพเมื่ออยู่นอกขอบเขต โดยไม่ย้ายพิกัดให้ผ่าน'
if (!brkSpec.public.quality.gaps.some((gap) => gap.code === 'current_media')) {
  brkSpec.public.quality.gaps.push(sourceGap('current_media', 'ยังไม่มีภาพตรงเรื่องที่พิกัดกล้องจริงอยู่ในขอบเขตและผ่านสิทธิ์/ความเป็นส่วนตัวพร้อมกัน', 'การใช้ภาพนอกขอบเขตอาจทำให้ความสัมพันธ์ของสถานที่คลาดเคลื่อน', 'ภาพทดแทนที่มีพิกัดกล้องจริงในขอบเขตและผ่านการตรวจครบ'))
}

specs.forEach(applyC7C8SpecReaderRemediation)
