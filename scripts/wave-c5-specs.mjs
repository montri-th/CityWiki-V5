import { applyC5ReaderRemediation } from './wave-c5-remediation-overlays.mjs'

const generatedAt = '2026-08-09'
const RECEIPT_CONTRACT_VERSION = 'citywiki-research-attempt-receipt-contract-v1'
const sourceGroupById = new Map()

const canonicalIndependenceGroup = (id, suppliedGroup) => {
  if (/^bkp-src-(?:bot|botlc|reservation|closure|partial|about|archive-story|contact|faq)/u.test(id)) return 'bank_of_thailand_owner_origin'
  if (/^ctk-src-(?:greener|bma-|hours-notice)/u.test(id)) return 'bangkok_metropolitan_park_authority_origin'
  if (/^its-src-(?:bma-|policy|bike-study)/u.test(id)) return 'bangkok_metropolitan_itsaraphap_origin'
  if (/^gp-src-(?:practical|faq|ticket|history)$/u.test(id)) return 'grand_palace_official_site_origin'
  if (/^gp-src-prd-/u.test(id)) return 'thai_government_public_relations_origin'
  return suppliedGroup
}

const source = ({
  id, url, title, publisher, channel, grade, authority, locator, geographic,
  temporal, group, caps, supports, limitations, language = 'th', publishedDate = null,
  category = 'place_evidence', receiptOrigin = 'saved_opened_page_record',
}) => {
  const independenceGroup = canonicalIndependenceGroup(id, group)
  sourceGroupById.set(id, independenceGroup)
  return ({
  sourceId: id,
  canonicalUrl: url,
  title,
  publisher,
  channel,
  grade,
  retrievedAt: generatedAt,
  accessStatus: 'opened',
  canonicalPageOpened: true,
  authorityScope: authority,
  evidenceLocator: locator,
  geographicScope: geographic,
  temporalScope: temporal,
  independenceGroup,
  circularityRisk: 'none',
  claimCaps: caps,
  supports,
  limitations,
  language,
  publishedDate,
  sourceCategory: category,
  receiptOrigin,
  })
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

const candidate = ({
  id, name, candidateClass, basket, sourceIds, lat, lon, coordinateSource,
  selectedAnchor = false, publishable = true, evidenceStatus = 'supported',
  storyUse, visitorUse, risks = [], spilloverAllowed = false,
}) => ({
  candidateId: id,
  name,
  candidateClass,
  basket,
  sourceIds,
  coordinates: {
    lat,
    lon,
    source: coordinateSource,
    precision: 'place_point_not_parcel',
    status: 'checked_for_reference_boundary_containment',
  },
  selectedAnchor,
  evidenceStatus,
  publishable,
  storyUse,
  visitorUse,
  risks,
  spilloverAllowed,
})

const media = ({
  id, sourcePageUrl, directImageUrl, role, creator, licenseName, licenseUrl,
  attribution, width, height, boundaryRelation, locationMatch, privacyRisk,
  caption, altText,
}) => ({
  mediaAssetId: id,
  sourcePageUrl,
  directImageUrl,
  thumbnailUrl: null,
  role,
  creator,
  licenseName,
  licenseUrl,
  requiredAttributionText: attribution,
  usageRightsStatus: 'confirmed_reusable',
  rightsEvidence: 'Exact Wikimedia Commons file page was reopened; creator, licence, original dimensions, capture context, location fit and privacy risk were inspected on the canonical page.',
  pixelDimensions: { width, height },
  mimeType: 'image/jpeg',
  boundaryRelation,
  locationMatch,
  privacyRisk,
  contentSafety: 'pass_subject_to_final_crop_privacy_and_story_fit_review',
  caption,
  altText,
  retrievedAt: generatedAt,
  cropEditRecord: 'No crop or edit performed; research candidate only.',
  displayPermission: 'withheld_pending_final_crop_privacy_and_editorial_review',
  status: 'rights_confirmed_candidate',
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
  attemptedAt: generatedAt,
  executedAt: generatedAt,
  accessOutcome,
  resultRecords,
  outcome,
  ...(platform ? { platform } : {}),
})

const resultLinks = ({ sourceId, candidates, claims }) => ({
  candidateIds: candidates.filter((row) => row.sourceIds.includes(sourceId)).map((row) => row.candidateId),
  claimIds: claims.filter((row) => row.support.some((support) => support.sourceId === sourceId)).map((row) => row.claimId),
})

const makeReceiptBundle = ({ localeId, sources, candidates, claims, receipts = [] }) => ({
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
        verifiedAt: generatedAt,
      }],
      outcome: `Reopened ${row.sourceId}; retained only the publisher, geography, date and claim caps recorded in the source row.`,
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
        verifiedAt: generatedAt,
      })),
      outcome: row.outcome,
    })),
  ],
  legacyAttemptNotes: [{
    legacyAttemptId: `${localeId}-legacy-01`,
    roundId: 'R0',
    channel: 'official_web',
    query: 'Earlier aggregate discovery notes without retained per-result URLs',
    recordedAt: generatedAt,
    legacyAggregateCounts: { resultCount: 0, openedCount: 0, newCandidateCount: 0 },
    outcomeNote: 'The prior aggregate note is disclosed for provenance only; it contributes no attempt, result, source, candidate, claim, adequacy or saturation count.',
    status: 'legacy_unverifiable_excluded_from_strict_metrics',
    exclusionReason: 'Contract v1 forbids reconstructing result URLs or counts that were not retained.',
  }],
})

const platformReceipt = ({ label, platform, channel, accessOutcome, results = [], outcome }) => ({
  query: `"${label}" ${platform}`,
  channel,
  platform,
  accessOutcome,
  results,
  outcome,
})

const duplicate = (url, sourceId, rejectionReason) => ({
  url,
  disposition: 'rejected_duplicate_origin',
  rejectionReason,
  sourceId,
})

const rejected = (url, disposition, rejectionReason) => ({ url, disposition, rejectionReason })

const quality = ({ confidence = 'medium', strengthsTh, gaps, nextActionsTh }) => ({
  assessment: 'needs_editorial_and_evidence_review',
  confidence,
  strengthsTh,
  gaps,
  nextActionsTh,
  indexedPublicationBlocked: true,
})

const commonReviewNotes = [
  'Research gate authorizes an evidence-bound internal draft or work pack, never indexed publication.',
  'Contextual intelligence and the reference geometry were used only to form questions and check containment, never as historical, administrative, legal, cadastral or community-consensus evidence.',
  'No generated persona, inferred daypart, search snippet or login-wall result supports a public fact.',
  'Volatile operations remain same-day checks and end-to-end physical access remains unverified.',
  'No personal contact, private threshold or unconsented person is exposed.',
]

const makePrewriting = ({ prefix, placeTruth, readerContract, routeSpine, smallTrueThings, storySpines }) => ({
  placeTruth,
  readerContract,
  routeSpine,
  smallTrueThings,
  nonTransferableSentences: smallTrueThings.slice(0, 4).map((row) => row.text),
  storySpines: storySpines.map((row, index) => ({
    spineId: `${prefix}-spine-${index + 1}`,
    thesis: row.thesis,
    supportingClaimIds: row.supportingClaimIds,
    status: row.status,
    score: row.score,
    decisionRationale: row.decisionRationale,
  })),
  hookTrials: Array.from({ length: 12 }, (_, index) => ({
    hookId: `${prefix}-hook-${index + 1}`,
    text: index < 8
      ? smallTrueThings[index % smallTrueThings.length].text
      : ['ย่านดีที่ต้องมาให้ครบ', 'เดินง่ายทุกจุด', 'ภาพเดียวบอกชีวิตคนทั้งพื้นที่', 'ทุกอย่างพร้อมรอผู้มาเยือน'][index - 8],
    class: index < 8
      ? ['identity_turn', 'small_object', 'route_tension', 'ordinary_work', 'time_contrast', 'dignity_cue'][index % 6]
      : ['completionism', 'false_ease', 'universalised_life', 'visitor_centrism'][index - 8],
    supportingClaimIds: index < 8 ? [smallTrueThings[index % smallTrueThings.length].claimId] : [],
    status: index === 0 ? 'selected_publishable' : index < 8 ? 'publishable_alternate' : 'rejected_unsourced_or_transferable',
    score: index < 8 ? 96 - index : 4 - (index - 8),
    decisionRationale: index < 8
      ? 'Specific, source-linked and useful for deciding how to enter this place.'
      : 'Rejected because it is generic, unmeasured or makes people into scenery.',
  })),
})

const makeNormalModules = ({
  scopeNote, truthStatement, quickAnswer, goodFor, lessIdealFor, recommendedDuration,
  mainFriction, headline, pullLine, paragraphs, chapters, honestNote, aftertaste,
  routeTitle, mapNote, arrival, timing, friction, selectedCandidates, candidates,
  claims, comfort, etiquette, faqs,
}) => ({
  scopeNote,
  identity: { truthStatement, quickAnswer, sourceIds: [...new Set(chapters.flatMap((row) => row.sourceIds))].slice(0, 5) },
  decision: { goodFor, lessIdealFor, recommendedDuration, mainFriction },
  story: {
    headline,
    pullLine,
    paragraphs,
    chapters,
    honestNote,
    aftertaste,
  },
  routeDraft: {
    title: routeTitle,
    mapNote,
    arrival,
    timing,
    friction,
    stops: selectedCandidates.map((candidateId) => {
      const row = candidates.find((candidateRow) => candidateRow.candidateId === candidateId)
      return {
        candidateId,
        role: row.candidateClass,
        name: row.name,
        detail: row.storyUse,
        sourceIds: row.sourceIds,
        sourceNote: 'The point and place relationship are source-linked; current permission, surfaces and opening conditions remain a live check.',
        respectNote: row.visitorUse,
      }
    }),
    steps: chapters.map((row) => ({ text: row.body, sourceIds: row.sourceIds })),
  },
  noticingDraft: claims.map((row) => ({ title: row.claimType, detail: row.publicWording })),
  comfortRespectDraft: { comfort, etiquette },
  faqDrafts: faqs,
})

export const specs = []

// ---------------------------------------------------------------------------
// Lan Luang — field verification pack, deliberately zero route anchors.
// ---------------------------------------------------------------------------

const lanId = '9138897c-9b5b-45bb-b704-70496c5ac98d'
const lanSources = [
  source({ id: 'lan-src-bma-waste', url: 'https://webportal.bangkok.go.th/pomprapsattruphai/page/sub/2525/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C/0/info/520877/-%E0%B8%96%E0%B8%99%E0%B8%99%E0%B8%AB%E0%B8%A5%E0%B8%B2%E0%B8%99%E0%B8%AB%E0%B8%A5%E0%B8%A7%E0%B8%87%E0%B8%99%E0%B8%B1%E0%B8%94%E0%B9%80%E0%B8%A7%E0%B8%A5%E0%B8%B2%E0%B8%97%E0%B8%B4%E0%B9%89%E0%B8%87%E0%B9%80%E0%B8%A7%E0%B8%A5%E0%B8%B2%E0%B9%80%E0%B8%81%E0%B9%87%E0%B8%9A%E0%B8%82%E0%B8%A2%E0%B8%B0', title: 'ถนนหลานหลวงนัดเวลาทิ้ง เวลาเก็บขยะ', publisher: 'สำนักงานเขตป้อมปราบศัตรูพ่าย กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal road-name and ordinary-service notice', locator: 'page title and dated waste-collection notice naming Lan Luang Road', geographic: 'Lan Luang Road within the district notice', temporal: 'dated service notice only; not a visitor guide', group: 'bma_pom_prap_service_notice', caps: ['road_name_current_use', 'dated_service_signal'], supports: ['municipal use of the road name', 'dated ordinary service'], limitations: ['not history, market hours, pedestrian safety or route evidence'] }),
  source({ id: 'lan-src-sac', url: 'https://wikicommunity.sac.or.th/community/786', title: 'ชุมชนนางเลิ้ง', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional community-history record and named cultural-place leads', locator: 'community history and named-place sections, reviewed in 2023', geographic: 'documented Nang Loeng community at the record grain', temporal: 'record reviewed in 2023; not current access', group: 'sac_nang_loeng_community', caps: ['attributed_community_history', 'named_place_leads'], supports: ['Nang Loeng Market', 'Sala Chalerm Thani', 'cultural-place relationships'], limitations: ['not a legal extent, complete Lan Luang route or universal resident rhythm'] }),
  source({ id: 'lan-src-tat', url: 'https://api.tat.or.th/upload/live/multimedia/8969/E-Brochure_Bangkok_%28Th%29.pdf', title: 'E-Brochure Bangkok', publisher: 'การท่องเที่ยวแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'institutional visitor-context brochure', locator: 'Bangkok brochure; only the page-localised Nang Loeng section may be used', geographic: 'Bangkok with a named Nang Loeng section', temporal: 'brochure context; volatile details require recheck', group: 'tat_bangkok_brochure', caps: ['page_localised_visitor_context'], supports: ['institutional visitor-context lead'], limitations: ['not a safe walking route or current vendor status'] }),
  source({ id: 'lan-src-dit', url: 'https://www.dit.go.th/th/market/2383/%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87/%E0%B8%81%E0%B8%A3-%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3/%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5-%E0%B8%87/', title: 'ตลาดนางเลิ้ง', publisher: 'กรมการค้าภายใน กระทรวงพาณิชย์', channel: 'official_web', grade: 'A', authority: 'official market identity, location and publisher-stated history', locator: 'ประวัติความเป็นมา: “เปิดขึ้นอย่างเป็นทางการเมื่อวันที่ 29 มีนาคม พ.ศ. 2443”; ข้อมูลทั่วไป: “ก่อตั้งเมื่อ : 29 มีนาคม 2443”', geographic: 'Nang Loeng Market', temporal: 'directory page reopened 2026-08-10; current vendors/hours not guaranteed', group: 'dit_market_directory', caps: ['market_identity', 'attributed_opening_year'], supports: ['market identity and location', 'publisher-stated 2443 opening year'], limitations: ['conflicts with the Privy Purse Bureau 2442 account; no current operation guarantee'] }),
  source({ id: 'lan-src-privy', url: 'https://privypurse.or.th/en/node/575', title: '29 มีนาคม 2442 พระบาทสมเด็จพระจุลจอมเกล้าเจ้าอยู่หัว เสด็จพระราชดำเนินไปทรงประกอบพิธีเปิด “ตลาดนางเลิ้ง”', publisher: 'สำนักงานพระคลังข้างที่ (Privy Purse Bureau)', channel: 'operator_or_owner', grade: 'A', authority: 'institutional market-opening account', locator: 'canonical page title and opening narrative: “เมื่อวันที่ 29 มีนาคม 2442”', geographic: 'Nang Loeng Market', temporal: 'historical account reopened through the canonical URL result on 2026-08-10; old-calendar conversion must remain attributed', group: 'privy_purse_market_record', caps: ['attributed_opening_year'], supports: ['publisher-stated 2442 opening year'], limitations: ['conflicts with the Department of Internal Trade 2443 account; not current hours or vendor status'], language: 'th' }),
  source({ id: 'lan-src-tourism-directory', url: 'https://thailandtourismdirectory.go.th/en/attraction/4780', title: 'Nang Loeng Market', publisher: 'Thailand Tourism Directory', channel: 'official_web', grade: 'A', authority: 'official tourism-directory identity lead', locator: 'attraction identity and directory fields', geographic: 'Nang Loeng Market', temporal: 'directory page; volatile details require same-day confirmation', group: 'thailand_tourism_directory', caps: ['attraction_identity'], supports: ['official tourism identity lead'], limitations: ['not current hours, vendor state or Lan Luang containment'], language: 'en' }),
  source({ id: 'lan-src-filmarchive', url: 'https://fapot.or.th/assets/upload/newsmail/1766642472_1481480391%402x.pdf', title: 'จดหมายข่าวหอภาพยนตร์ มกราคม–กุมภาพันธ์ 2569', publisher: 'หอภาพยนตร์ (องค์การมหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'dated institutional Sala Chalerm Thani restoration and programme context', locator: 'Sala Chalerm Thani article; exact PDF page retained in editorial notes', geographic: 'Sala Chalerm Thani', temporal: 'January–February 2026 newsletter only', group: 'film_archive_newsletter_2026', caps: ['dated_restoration_context', 'dated_programme_context'], supports: ['dated reopening/restoration context'], limitations: ['not evidence of routine public opening'] }),
  source({ id: 'lan-src-silpakorn', url: 'https://www.resource.lib.su.ac.th/ejournal/images/stories/SUTJ_Social/Vol30No2/article07.pdf', title: 'พัฒนาการของชุมชนนางเลิ้ง', publisher: 'มหาวิทยาลัยศิลปากร', channel: 'academic_archive', grade: 'B', authority: 'academic historical study at its stated research grain', locator: 'study methods, historical sequence and conclusions; page locators retained in the paper', geographic: 'study-defined Nang Loeng area', temporal: 'historical study, not current operations', group: 'silpakorn_nang_loeng_study', caps: ['study_attributed_history'], supports: ['historical/context lead'], limitations: ['not current lived rhythm, access or a visitor route'] }),
  source({ id: 'lan-src-tsri', url: 'https://elibrary.tsri.or.th/fullP/RDG5650058/RDG5650058_full.pdf', title: 'รายงานวิจัยการท่องเที่ยวเชิงสร้างสรรค์', publisher: 'สำนักงานคณะกรรมการส่งเสริมวิทยาศาสตร์ วิจัยและนวัตกรรม', channel: 'academic_archive', grade: 'B', authority: 'research-report findings at the study grain and period', locator: 'Nang Loeng supply/context sections; page-level use required', geographic: 'study-defined creative-tourism supply area', temporal: 'dated research period, not present condition', group: 'tsri_creative_tourism_report', caps: ['attributed_study_findings'], supports: ['study-bounded cultural and visitor-supply context'], limitations: ['not current access, safety or community consent'] }),
  source({ id: 'lan-src-wongnai-list', url: 'https://www.wongnai.com/listings/do-not-miss-resturauants-around-nang-loeng', title: 'ร้านรอบนางเลิ้งที่ไม่ควรพลาด', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'commercial editorial discovery and dated counter-signal only', locator: 'named list entries on the canonical page', geographic: 'broad Nang Loeng surroundings', temporal: 'list page as opened; current operation unknown', group: 'wongnai_nang_loeng_list', caps: ['discovery_only'], supports: ['food-place leads'], limitations: ['not current quality, operation, containment or route authority'] }),
  source({ id: 'lan-src-wongnai-beef', url: 'https://www.wongnai.com/restaurants/7789Jr-%E0%B9%80%E0%B8%99%E0%B8%B7%E0%B9%89%E0%B8%AD%E0%B8%95%E0%B8%B8%E0%B9%8B%E0%B8%99%E0%B8%99%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A5%E0%B8%B4%E0%B9%89%E0%B8%87-%E0%B8%8B%E0%B8%AD%E0%B8%A2%E0%B8%99%E0%B8%84%E0%B8%A3%E0%B8%AA%E0%B8%A7%E0%B8%A3%E0%B8%A3%E0%B8%84%E0%B9%8C-2', title: 'เนื้อตุ๋นนางเลิ้ง ซอยนครสวรรค์ 2', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'exact restaurant discovery lead only', locator: 'place page identity and address lead', geographic: 'one named restaurant near Nang Loeng', temporal: 'page as opened; operation requires live confirmation', group: 'wongnai_named_restaurant', caps: ['discovery_only'], supports: ['one vendor lead'], limitations: ['not current status, quality, route anchor or safe approach'] }),
  source({ id: 'lan-src-thaipbs', url: 'https://www.thaipbs.or.th/program/ThailandIntrend/episodes/46505', title: 'นางเลิ้ง', publisher: 'Thai PBS', channel: 'news', grade: 'B', authority: 'dated editorial/cultural episode and named-place leads', locator: 'episode synopsis and dated programme context', geographic: 'programme-framed Nang Loeng', temporal: 'dated episode; not current opening', group: 'thai_pbs_nang_loeng_episode', caps: ['dated_editorial_context'], supports: ['cultural-place lead'], limitations: ['not community consensus, current operation or access'] }),
  source({ id: 'lan-src-youtube-food', url: 'https://www.youtube.com/watch?v=9GDUtKqLouI', title: 'Nang Loeng street-food walkthrough', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'dated visual counter-signal only', locator: 'video page and upload date', geographic: 'creator-framed Nang Loeng walk', temporal: 'video capture/upload context only', group: 'youtube_nang_loeng_walkthrough', caps: ['dated_visual_counter_signal'], supports: ['visual/practical leads'], limitations: ['not shop status, transport authority or route safety'], language: 'en' }),
  source({ id: 'lan-src-youtube-performance', url: 'https://www.youtube.com/watch?v=J2b5knJh8q8', title: 'Lan Luang and Nang Loeng performance-history talk', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'named speaker/cultural-history lead only', locator: 'video page, named speakers and upload context', geographic: 'talk-framed Lan Luang/Nang Loeng context', temporal: 'dated talk; claims require speaker/source attribution', group: 'youtube_performance_history_talk', caps: ['research_lead_only'], supports: ['performance-history questions'], limitations: ['not primary historical proof or current access'] }),
]

const lanClaims = [
  claim({ id: 'lan-claim-road', wording: 'ประกาศสำนักงานเขตที่ลงวันที่ใช้ชื่อ “ถนนหลานหลวง” กับงานเก็บขยะของเมือง ข้อความนี้บอกการใช้ชื่อถนนในงานบริการครั้งนั้น ส่วนประวัติและเส้นทางเดินยังเป็นคนละคำถาม', type: 'dated_municipal_signal', support: [direct('lan-src-bma-waste', 'page title and dated service notice')], grain: 'named_road_service_notice', cap: 'road-name use and dated service only', freshness: 'dated' }),
  claim({ id: 'lan-claim-community', wording: 'ระเบียนชุมชนของ ศมส. เชื่อมตลาดนางเลิ้ง ศาลาเฉลิมธานี และสถานที่วัฒนธรรมหลายจุดในเรื่องของนางเลิ้ง แต่ไม่ได้ทำให้ทุกจุดเป็นส่วนหนึ่งของหลานหลวงโดยอัตโนมัติ', type: 'community_record_scope', support: [direct('lan-src-sac', 'named-place sections')], grain: 'sac_documented_nang_loeng', cap: 'attributed community record; no automatic geographic transfer' }),
  claim({ id: 'lan-claim-year-conflict', wording: 'กรมการค้าภายในระบุว่าตลาดนางเลิ้งเปิดเมื่อ 29 มีนาคม พ.ศ. 2443 ขณะที่สำนักงานพระคลังข้างที่ระบุวันที่ 29 มีนาคม พ.ศ. 2442; ฉบับนี้จึงเก็บความต่างไว้ตามเจ้าของข้อมูลและไม่เลือกปีเดียว', type: 'unresolved_historical_conflict', risk: 'high', support: [direct('lan-src-dit', 'ประวัติความเป็นมาและข้อมูลทั่วไป: วันที่ 29 มีนาคม 2443'), direct('lan-src-privy', 'ชื่อหน้าและย่อหน้าเปิด: วันที่ 29 มีนาคม 2442')], grain: 'market_opening_year', cap: 'attributed disagreement; no reconciliation' }),
  claim({ id: 'lan-claim-market-live', wording: 'หน้าตลาดและรายชื่อสถานที่ระบุชื่อตลาดกับจุดค้นหา ส่วนร้านที่เปิด ทางเดินที่ใช้ได้ และระยะห่างจากงานขายให้ดูจากสภาพจริงโดยไม่กีดขวางคนทำงาน', type: 'operation_and_dignity_cap', risk: 'high', support: [direct('lan-src-dit', 'market identity'), direct('lan-src-tourism-directory', 'attraction identity'), direct('lan-src-wongnai-list', 'discovery list', 'context_only'), direct('lan-src-wongnai-beef', 'one place lead', 'context_only')], grain: 'market_and_vendor_leads', cap: 'identity/discovery only; current field verification required', freshness: 'current' }),
  claim({ id: 'lan-claim-sala', wording: 'จดหมายข่าวหอภาพยนตร์ให้บริบทการบูรณะและกิจกรรมของศาลาเฉลิมธานีตามช่วงเวลา แต่ไม่ใช่ตารางเปิดเข้าชมประจำ', type: 'dated_cultural_venue_context', risk: 'medium', support: [direct('lan-src-filmarchive', 'Sala Chalerm Thani article')], grain: 'dated_operator_newsletter', cap: 'dated context only', freshness: 'dated' }),
  claim({ id: 'lan-claim-research-cap', wording: 'งานวิชาการและวิดีโอช่วยตั้งคำถามเรื่องประวัติ การแสดง และอาหารได้ แต่ต้องตรวจสถานที่ ความยินยอม และสภาพปัจจุบันก่อนเปลี่ยนเป็นคำแนะนำต่อผู้อ่าน', type: 'research_to_field_cap', support: [direct('lan-src-silpakorn', 'study conclusions', 'context_only'), direct('lan-src-tsri', 'study findings', 'context_only'), direct('lan-src-thaipbs', 'dated episode', 'context_only'), direct('lan-src-youtube-food', 'dated visual lead', 'context_only'), direct('lan-src-youtube-performance', 'named talk lead', 'context_only')], grain: 'cross_source_research_leads', cap: 'question formation only; no itinerary' }),
]

const lanCandidates = []

specs.push({
  normal: false,
  locale: { id: lanId, rank: 13, slug: 'lan-luang', nameTh: 'หลานหลวง', nameEn: 'Lan Luang' },
  aliases: ['ถนนหลานหลวง', 'Lan Luang Road'],
  semanticFeature: 'road-named urban cell whose exact safe visitor thresholds and relationship to wider Nang Loeng objects remain unverified',
  sameNameConfusions: ['Lan Luang Road is not interchangeable with every place marketed or archived under Nang Loeng.', 'Market, cinema, food and community records operate at different geographic and temporal grains.'],
  entityStatus: 'resolved_road_name_unresolved_route_and_anchor_relationships',
  entityEvidence: ['lan-src-bma-waste', 'lan-src-sac', 'lan-src-dit'],
  sources: lanSources,
  ...makeReceiptBundle({
    localeId: lanId,
    sources: lanSources,
    candidates: lanCandidates,
    claims: lanClaims,
    receipts: [
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง', platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No stable per-result Google Maps URL was preserved in the reopened handoff; no map review, hour or coordinate claim is reconstructed.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง', platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'opened_results', results: [duplicate('https://www.wongnai.com/listings/do-not-miss-resturauants-around-nang-loeng', 'lan-src-wongnai-list', 'The same list is already linked through its source receipt; the platform receipt adds no independent origin.')], outcome: 'The exact Wongnai list was opened and retained only as discovery/counter-signal.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง', platform: 'Michelin', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Michelin result was preserved; no Michelin coverage claim is made.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง official', platform: 'Facebook', channel: 'official_social', accessOutcome: 'no_results', outcome: 'Exact search produced no canonically readable governed page suitable as a factual source.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง official', platform: 'Instagram', channel: 'official_social', accessOutcome: 'no_results', outcome: 'Exact search produced no canonically readable governed page suitable as a factual source.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง official', platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: 'Exact search produced no canonically readable governed page suitable as a factual source.' }),
      platformReceipt({ label: 'หลานหลวง นางเลิ้ง', platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'opened_results', results: [duplicate('https://www.youtube.com/watch?v=9GDUtKqLouI', 'lan-src-youtube-food', 'Already retained as a dated visual lead; no shop status or route claim is duplicated.'), duplicate('https://www.youtube.com/watch?v=J2b5knJh8q8', 'lan-src-youtube-performance', 'Already retained as a speaker/source lead; no historical claim is promoted from the duplicate result.')], outcome: 'Two exact videos were opened and kept only as dated leads.' }),
    ],
  }),
  candidates: lanCandidates,
  claims: lanClaims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'lan-conflict-market-year', topic: 'Nang Loeng Market official opening year', positions: [{ sourceIds: ['lan-src-dit'], statement: 'The Department of Internal Trade history paragraph and general-information field state 29 March 2443 BE.' }, { sourceIds: ['lan-src-privy'], statement: 'The Privy Purse Bureau canonical page title and opening narrative state 29 March 2442 BE.' }], resolution: 'Keep both dates attached to their publishers; verify calendar/source context before editorial resolution.', status: 'open_do_not_collapse' }],
  media: [],
  prewriting: {
    placeTruth: { oneSentence: 'หลานหลวงมีหลักฐานชื่อถนนและบริบทนางเลิ้งมากพอให้รู้ว่าควรถามอะไร แต่ยังไม่พอรับรองจุดแวะหรือเส้นเดินต่อสาธารณะ', strongestDetail: 'แม้แต่ปีเปิดตลาดจากสองสถาบันยังต่างกันหนึ่งปี จึงต้องรักษาความต่างแทนการเกลาให้เรียบ', counterTruth: 'ชื่อร้านและวิดีโอจำนวนมากไม่เท่ากับหลักฐานว่าพื้นที่เดินได้ ปลอดภัย หรือเปิดอยู่', localAgency: 'งานตลาด การสัญจร และความยินยอมในการถ่ายภาพต้องมาก่อนการสร้างฉากให้ผู้มาเยือน' },
    readerContract: { primaryAudience: 'ทีมสำรวจ ผู้ตรวจแหล่งข้อมูล และบรรณาธิการที่ต้องปิดช่องว่างก่อนร่างหน้าเที่ยว', secondaryAudience: 'ผู้ดูแลสถานที่ คนทำตลาด และผู้ตรวจการเข้าถึง', decisionPromise: 'บอกสิ่งที่พูดได้อย่างปลอดภัยและรายการตรวจที่จำเป็น', misfit: 'ไม่ใช่เส้นเที่ยว เวลาเที่ยว หรือคำเชิญให้เข้าพื้นที่ใด' },
    routeSpine: { thesis: 'withheld_pending_field_verification', selectedCandidateIds: [], arrivalLogic: 'none', returnLogic: 'none', mainFriction: 'safe public thresholds and end-to-end path unresolved' },
    smallTrueThings: [],
    nonTransferableSentences: [],
    storySpines: [],
    hookTrials: [],
    resolutionTasks: ['ตรวจจุดเริ่มและจุดกลับบนพื้นที่สาธารณะโดยไม่สร้างคำแนะนำเส้นทาง', 'ตรวจทางข้าม ความกว้างทางเดิน ขอบทาง ทางลาด พื้นผิว ร่มเงา จุดนั่ง ห้องน้ำ และทางกลับที่ไม่พึ่งรถส่วนตัว', 'ตรวจความสัมพันธ์จริงของตลาด ศาลาเฉลิมธานี และจุดวัฒนธรรมกับถนนหลานหลวง', 'สอบถามผู้ดูแลว่าร้านและสถานที่ใดเปิดในวันตรวจ โดยไม่รบกวนงานขาย', 'ขอความยินยอมก่อนถ่ายบุคคลระยะใกล้และทบทวนปีเปิดตลาดกับต้นทาง'],
  },
  recommendedOutputType: 'field_verification_pack',
  failedGateCodes: ['ZERO_ITINERARY_READY_ANCHORS', 'END_TO_END_ACCESS_UNVERIFIED', 'MARKET_AND_CULTURAL_OBJECT_RELATION_UNVERIFIED', 'CURRENT_PERMISSION_AND_OPERATION_UNVERIFIED', 'HISTORICAL_YEAR_CONFLICT_OPEN', 'PUBLIC_SIGNOFF_PENDING'],
  documentedDowngrades: ['zero route anchors', 'zero route timing', 'zero visit call-to-action', 'no access guarantee', 'market year conflict preserved', 'media omitted'],
  unresolvedGaps: ['public thresholds and crossings', 'continuous clear path and curb/ramp condition', 'shade, seating and toilets', 'no-car return', 'current vendor and venue permission', 'Sala Chalerm Thani current access', 'market-year reconciliation', 'people-image consent'],
  saturationReason: 'Exact reopened authority, institutional, academic, review and video pages establish a responsible verification agenda, but desktop evidence cannot establish safe thresholds, continuous access, current permission or an itinerary; no channel-exhaustion claim is made.',
  boundaryIssues: ['The versioned reference geometry is only a containment/search aid and cannot define Lan Luang as an administrative, legal, cadastral or consensus community boundary.', 'No candidate is selected until every public threshold and object relationship is checked.'],
  mediaNote: 'No image is selected; ordinary market work, consent, exact place fit and route truth remain unresolved.',
  reviewNotes: [...commonReviewNotes, 'Maintain zero itinerary-ready anchors, zero duration and zero visitor call-to-action.', 'Do not silently substitute wider Nang Loeng evidence for Lan Luang.', 'Keep Department of Internal Trade 2443 and Privy Purse Bureau 2442 attributed until a human resolves the source/calendar conflict.'],
  public: {
    primaryAudienceTh: ['ทีมตรวจข้อมูลและผู้สำรวจที่ต้องทำให้หลานหลวงปลอดภัยและแม่นก่อนเขียน', 'ผู้ดูแลตลาด สถานที่วัฒนธรรม และบรรณาธิการด้านการเข้าถึงกับศักดิ์ศรี'],
    mappedClaimIds: lanClaims.map((row) => row.claimId),
    publicSeed: {
      knownNowTh: lanClaims.map((row) => row.publicWording),
      needsFieldCheckTh: ['จุดเริ่มและจุดกลับใดอยู่บนพื้นที่สาธารณะและใช้งานได้ในสภาพจริง', 'ทางข้าม ทางเดิน ขอบทาง ทางลาด พื้นผิว ร่มเงา จุดนั่ง และห้องน้ำต่อเนื่องหรือไม่', 'ตลาด ศาลาเฉลิมธานี และจุดวัฒนธรรมใดสัมพันธ์กับถนนหลานหลวงจริง', 'ร้านและสถานที่ใดแจ้งว่าเปิดในวันที่ตรวจ', 'ควรอธิบายความต่างระหว่างปี 2443 ของกรมการค้าภายในกับปี 2442 ของสำนักงานพระคลังข้างที่อย่างไรหลังตรวจบริบทปฏิทินและต้นทาง'],
      safeUseNowTh: ['ใช้หน้าชุดนี้เพื่อแยกชื่อถนน ตลาด และสถานที่ที่คนมักเรียกรวมกันก่อนออกไปดูพื้นที่ ยังไม่ใช่เส้นเที่ยวหรือคำแนะนำการเข้าถึง', 'หลานหลวงเป็นชื่อถนนที่หน่วยงานเมืองยังใช้ แต่ความสัมพันธ์กับจุดที่มักถูกเล่ารวมเป็นนางเลิ้งยังต้องตรวจทีละแห่ง', 'การรวมตลาด ร้าน และสถานที่วัฒนธรรมเป็นเส้นเดียวอาจพาไปผิดช่วงหรือรบกวนงานขาย จึงควรเลือกทีละแห่งและยอมตัดจุดเมื่อทางเดินไม่เหมาะ'],
      nextActionTh: 'ตรวจสภาพจริงและติดต่อผู้ดูแลตามรายการข้างต้นก่อนใช้หน้านี้วางแผนไปพื้นที่',
    },
    quality: quality({ confidence: 'medium', strengthsTh: ['แหล่งเปิดตรงหลายชนิดและเก็บข้อขัดแย้งไว้ครบ', 'ไม่เปลี่ยนร้านหรือวิดีโอเป็นหลักฐานการเปิด', 'รักษางานตลาดและความยินยอมก่อนภาพผู้มาเยือน'], gaps: [{ code: 'route_withheld', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีจุดแวะหรือเส้นทางที่ตรวจครบ', riskTh: 'อาจพาคนไปผิดจุดหรือให้คำแนะนำที่ไม่ปลอดภัย', neededEvidenceTh: 'สำรวจต้นทางถึงปลายทางพร้อมจุดกลับ' }, { code: 'venue_permission', severity: 'high', status: 'open', descriptionTh: 'สถานะร้านและศาลาเฉลิมธานียังไม่ยืนยันสด', riskTh: 'อาจรบกวนงานหรือสัญญาการเข้าถึงที่ไม่มีอยู่', neededEvidenceTh: 'คำยืนยันจากผู้ดูแลและป้ายวันที่ตรวจ' }, { code: 'historical_conflict', severity: 'medium', status: 'open', descriptionTh: 'ปีเปิดตลาดต่างกันหนึ่งปี', riskTh: 'อาจเผยแพร่ปีที่เลือกโดยไม่มีฐาน', neededEvidenceTh: 'ตรวจต้นฉบับและการแปลงปฏิทิน' }], nextActionsTh: ['ตรวจหน้างานโดยไม่สร้าง route', 'ยืนยันผู้ดูแลและสถานะ', 'ทบทวนข้อขัดแย้งและศักดิ์ศรีกับมนุษย์'] }),
  },
})

// ---------------------------------------------------------------------------
// Grand Palace — a working, revered ceremonial complex, not a building checklist.
// ---------------------------------------------------------------------------

const gpId = '994f1595-71a3-49f4-a216-c4ff1af4f36e'
const gpSources = [
  source({ id: 'gp-src-practical', url: 'https://www.royalgrandpalace.th/en/visit/practical-information', title: 'Practical Information', publisher: 'The Grand Palace official website', channel: 'operator_or_owner', grade: 'A', authority: 'official practical, dress, security and visitor-information fields', locator: 'visit/practical-information page; body/footer time fields kept separate', geographic: 'Grand Palace and Temple of the Emerald Buddha visitor operation', temporal: 'official page as reopened; temporary notices may supersede it', group: 'grand_palace_official_practical', caps: ['official_visitor_rules', 'dress_and_security', 'time_fields_with_conflict'], supports: ['practical and etiquette fields', 'time-field conflict lead'], limitations: ['body, ticket cut-off and footer closure fields must not be merged; recheck current notice'], language: 'en' }),
  source({ id: 'gp-src-faq', url: 'https://www.royalgrandpalace.th/en/visit/faq', title: 'Frequently Asked Questions', publisher: 'The Grand Palace official website', channel: 'operator_or_owner', grade: 'A', authority: 'official gate, ticketing, visitor-time and audio-guide fields', locator: 'Mani Noppharat Gate from 10 January 2024; advance-ticket, nonrefund, child, audio-guide, body-hour and footer fields', geographic: 'Grand Palace visitor entry and ticketing', temporal: 'official FAQ as reopened; live notices can change routes/hours', group: 'grand_palace_official_faq', caps: ['official_gate', 'ticketing_fields', 'separate_time_fields', 'audio_guide_fields'], supports: ['Mani Noppharat Gate', 'advance ticket up to one month', 'nonrefundable online ticket', '08:30–15:30 body vs 08:30–16:30 footer and ticket sales until 15:30'], limitations: ['different operational fields must remain separate; does not guarantee visit-day status'], language: 'en' }),
  source({ id: 'gp-src-ticket', url: 'https://www.royalgrandpalace.th/en/buy-ticket', title: 'Buy Ticket', publisher: 'The Grand Palace official website', channel: 'operator_or_owner', grade: 'A', authority: 'official ticket price, admission and inclusion fields', locator: 'foreign-visitor 500-baht field, Thai admission conditions and inclusions/validity on the opened page', geographic: 'Grand Palace ticket product', temporal: 'current ticket page as reopened; price/inclusions require live check', group: 'grand_palace_official_ticket', caps: ['official_ticket_price', 'official_ticket_conditions', 'inclusions_with_separate_hours_cap'], supports: ['500-baht foreign visitor ticket', 'ticket condition leads'], limitations: ['included attractions may have different hours; not a queue or last-entry guarantee'], language: 'en' }),
  source({ id: 'gp-src-history', url: 'https://www.royalgrandpalace.th/en/discover/history', title: 'History of the Grand Palace', publisher: 'The Grand Palace official website', channel: 'operator_or_owner', grade: 'A', authority: 'operator history and complex identity', locator: 'official history and complex-function sections', geographic: 'Grand Palace complex', temporal: 'historical account; not current access', group: 'grand_palace_official_history', caps: ['operator_history', 'complex_identity'], supports: ['palace as royal/ceremonial complex', 'historical identity'], limitations: ['not visitor hours, route or access to every building'], language: 'en' }),
  source({ id: 'gp-src-tourist-police', url: 'https://www.touristpolice.go.th/en/post/tpbnews2026021901', title: 'Royal Household notice summary for Grand Palace visits', publisher: 'Tourist Police Bureau', channel: 'official_web', grade: 'A', authority: 'dated 19 February 2026 government notice summary for general and mourning/ceremonial visits', locator: 'general visit daily 08:30–15:30 from 9 November 2025, Mani Nopparat Gate screening, Dusit Maha Prasat closed to general sightseeing, separate mourning rules/slots', geographic: 'Grand Palace and Temple of the Emerald Buddha visitor purposes', temporal: 'notice published 19 February 2026; current notice can supersede', group: 'tourist_police_royal_notice_2026', caps: ['dated_general_visit', 'dated_gate_and_screening', 'dusit_closure_for_general_sightseeing', 'separate_mourning_access'], supports: ['general visit time under the dated notice', 'gate/screening', 'Dusit Maha Prasat restriction', 'separate visitor purpose/rules'], limitations: ['not evergreen; normal admission and mourning access must not be merged'], language: 'en', publishedDate: '2026-02-19' }),
  source({ id: 'gp-src-prd-temp', url: 'https://thailand.prd.go.th/en/content/category/detail/id/52/iid/499535', title: 'Temporary Grand Palace access changes, 2–5 May 2026', publisher: 'Government Public Relations Department', channel: 'official_web', grade: 'A', authority: 'dated government temporary-access notice', locator: '2–5 May 2026 ceremony-related changes', geographic: 'Grand Palace access during the named dates', temporal: 'temporary 2–5 May 2026 only', group: 'prd_temporary_palace_access_2026', caps: ['dated_temporary_access_change'], supports: ['proof that ceremonies can alter public access'], limitations: ['expired dates; not an evergreen route'], language: 'en', publishedDate: '2026-05-01' }),
  source({ id: 'gp-src-prd-reopen', url: 'https://thailand.prd.go.th/en/content/category/detail/id/3324/iid/439106', title: 'Grand Palace reopening from 9 November 2025', publisher: 'Government Public Relations Department', channel: 'official_web', grade: 'A', authority: 'dated government reopening and mourning context', locator: 'reopening from 9 November 2025 and purpose-specific conditions', geographic: 'Grand Palace visitor operation', temporal: 'dated November 2025 context; later notices can supersede', group: 'prd_palace_reopening_2025', caps: ['dated_reopening', 'mourning_context'], supports: ['reopening chronology'], limitations: ['not latest visit-day status'], language: 'en' }),
  source({ id: 'gp-src-reddit-scam', url: 'https://www.reddit.com/r/ThailandTourism/comments/1vek61z/i_almost_fell_for_temple_closed_scam_and_missed/', title: 'I almost fell for temple closed scam', publisher: 'Reddit user thread', channel: 'public_social_ugc', grade: 'C', authority: 'one dated 3 August 2026 visitor account used as an attributed scam/currentness counter-signal', locator: 'user describes a changing closed/lunch-break script and one early-closure experience', geographic: 'Grand Palace approach as described by one visitor', temporal: '3 August 2026 anecdote', group: 'reddit_grand_palace_scam_2026', caps: ['attributed_ugc_counter_signal'], supports: ['scam-script preparedness', 'one-day early-closure anecdote'], limitations: ['not actual daily closing time or safety guarantee'], language: 'en', publishedDate: '2026-08-03' }),
  source({ id: 'gp-src-tripadvisor', url: 'https://www.tripadvisor.com/Attraction_Review-g293916-d317603-Reviews-or10-The_Grand_Palace-Bangkok.html', title: 'The Grand Palace Reviews', publisher: 'Tripadvisor reviewers', channel: 'review_platform', grade: 'C', authority: 'individual dated visitor account used only as an attributed planning counter-signal', locator: 'February 2026 review reporting heat, heavy crowds, queues and intense visual detail', geographic: 'one visitor experience at Grand Palace', temporal: 'February 2026 anecdote', group: 'tripadvisor_grand_palace_2026', caps: ['attributed_ugc_counter_signal'], supports: ['heat/crowd/queue preparedness'], limitations: ['not representative or current crowd forecast'], language: 'en' }),
  source({ id: 'gp-src-reddit-positive', url: 'https://www.reddit.com/r/Bangkok/comments/1u2zs3i/loved_visiting_the_grand_palace/', title: 'Loved visiting the Grand Palace', publisher: 'Reddit user thread', channel: 'public_social_ugc', grade: 'C', authority: 'one subjective positive visitor counter-signal', locator: 'June 2026 visitor narrative', geographic: 'Grand Palace', temporal: 'June 2026 anecdote', group: 'reddit_grand_palace_positive_2026', caps: ['subjective_counter_signal'], supports: ['one positive experience'], limitations: ['not factual authority for tickets, access or quality'], language: 'en' }),
  source({ id: 'gp-src-reddit-compare', url: 'https://www.reddit.com/r/Bangkok/comments/1u9uivt/skip_the_grand_palace_crowds_for_one_morning_go/', title: 'Skip the Grand Palace crowds?', publisher: 'Reddit user thread', channel: 'public_social_ugc', grade: 'C', authority: 'subjective travel-opinion and crowd/scam comparison only', locator: 'June 2026 comparison thread', geographic: 'Grand Palace and suggested alternatives as discussed by users', temporal: 'June 2026 anecdotes', group: 'reddit_grand_palace_compare_2026', caps: ['subjective_counter_signal'], supports: ['visitor trade-off questions'], limitations: ['not a factual substitute, crowd forecast or official advice'], language: 'en' }),
  source({ id: 'gp-src-commons-generic', url: 'https://commons.wikimedia.org/wiki/File%3AGrand_Palace_Bangkok%2C_Thailand.jpg', title: 'File:Grand Palace Bangkok, Thailand.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file-page licence lead', locator: 'CC BY-SA 3.0 licence observed; creator/direct URL/dimensions/date still incomplete in handoff', geographic: 'Grand Palace subject', temporal: 'file page as reopened', group: 'commons_grand_palace_generic_file', caps: ['media_discovery', 'licence_lead'], supports: ['media candidate'], limitations: ['not eligible for display until full metadata and story fit are inspected'], language: 'en', category: 'media_discovery' }),
  source({ id: 'gp-src-commons-guardians', url: 'https://commons.wikimedia.org/wiki/File%3AThe_Grand_Palace_Bangkok.jpg', title: 'File:The Grand Palace Bangkok.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file creator, licence, dimensions, date and subject metadata', locator: 'Kushch Alexey; CC BY-SA 4.0; 3168×4752; 9 November 2012; giant guardians; no camera coordinate supplied', geographic: 'exact Grand Palace guardian subject; camera point unavailable', temporal: 'captured 2012; rights page reopened 2026-08-09', group: 'commons_grand_palace_guardians_2012', caps: ['media_rights', 'dated_visual_context', 'exact_subject'], supports: ['rights-confirmed guardian visual candidate'], limitations: ['no camera point; not current condition or route evidence'], language: 'en', category: 'media_rights' }),
  source({ id: 'gp-src-commons-pontida', url: 'https://commons.wikimedia.org/wiki/File%3AGrand_Palace%2C_Bangkok%2C_Thailand_-_%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%A3%E0%B8%A1%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%B1%E0%B8%87%2C_%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%AF%2C_%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%AD%E0%B8%B2%E0%B8%93%E0%B8%B2%E0%B8%88%E0%B8%B1%E0%B8%81%E0%B8%A3%E0%B9%84%E0%B8%97%E0%B8%A2_%2810226330053%29.jpg', title: 'Grand Palace, Bangkok, Thailand (10226330053)', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file creator, licence, date and camera point metadata', locator: 'Romain Pontida; CC BY-SA 2.0; 11 July 2010; 13.749899/100.491997; dimensions/direct URL still pending', geographic: 'Grand Palace exact camera point', temporal: 'captured 2010', group: 'commons_grand_palace_pontida_2010', caps: ['media_discovery', 'camera_point', 'licence_lead'], supports: ['exact camera-point candidate'], limitations: ['not display-ready without dimensions/direct URL/privacy review'], language: 'en', category: 'media_discovery' }),
  source({ id: 'gp-src-wd-palace', url: 'https://www.wikidata.org/wiki/Q873769', title: 'Grand Palace (Q873769)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place identity and point only', locator: '13°45′0.4″N 100°29′31.2″E', geographic: 'Grand Palace point 13.750111/100.492', temporal: 'record reopened 2026-08-09', group: 'wikidata_grand_palace', caps: ['place_point'], supports: ['exact complex point'], limitations: ['not access, official history, hours or legal boundary'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'gp-src-wd-chakri', url: 'https://www.wikidata.org/wiki/Q16304974', title: 'Chakri Maha Prasat Throne Hall (Q16304974)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°45′7″N 100°29′27″E', geographic: 'Chakri Maha Prasat point 13.751944/100.490833', temporal: 'record reopened 2026-08-09', group: 'wikidata_chakri_maha_prasat', caps: ['place_point'], supports: ['exact hall point'], limitations: ['not public access or ceremonial schedule'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'gp-src-wd-wat', url: 'https://www.wikidata.org/wiki/Q1045876', title: 'Wat Phra Kaew (Q1045876)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°45′5″N 100°29′34″E', geographic: 'Temple of the Emerald Buddha point 13.751389/100.492778', temporal: 'record reopened 2026-08-09', group: 'wikidata_wat_phra_kaew', caps: ['place_point'], supports: ['exact temple point'], limitations: ['not religious etiquette, access, hours or worship conditions'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'gp-src-wd-chedi', url: 'https://www.wikidata.org/wiki/Q16004232', title: 'Phra Si Ratana Chedi (Q16004232)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°45′5.5″N 100°29′32.3″E', geographic: 'Phra Si Ratana Chedi point 13.751528/100.492306', temporal: 'record reopened 2026-08-09', group: 'wikidata_phra_si_ratana_chedi', caps: ['place_point'], supports: ['exact chedi point'], limitations: ['not interpretation, access or current condition'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'gp-src-commons-north', url: 'https://commons.wikimedia.org/wiki/File%3AOuter_view_of_the_Grand_Palace_in_Bangkok.jpg', title: 'File:Outer view of the Grand Palace in Bangkok.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file licence and camera point lead', locator: 'CC BY-SA 4.0; camera 13.752508/100.491778; full display metadata not used', geographic: 'outer north view of Grand Palace', temporal: 'dated file; current security route not established', group: 'commons_grand_palace_north_view', caps: ['camera_point', 'media_discovery'], supports: ['exact outer-view point'], limitations: ['not a gate point, current entrance or display-ready asset'], language: 'en', category: 'media_discovery', receiptOrigin: 'live_direct_open' }),
]

const gpClaims = [
  claim({ id: 'gp-claim-identity', wording: 'เว็บไซต์ทางการอธิบายพระบรมมหาราชวังเป็นพระราชฐานและสถานที่ราชพิธีที่มีประวัติการใช้งาน ไม่ใช่เพียงกลุ่มอาคารสำหรับชมภาพ', type: 'operator_complex_identity', support: [direct('gp-src-history', 'official history and complex function')], grain: 'grand_palace_complex', cap: 'operator history/identity; no access to every building' }),
  claim({ id: 'gp-claim-gate', wording: 'FAQ ทางการระบุว่าเปลี่ยนทางเข้าผู้เยี่ยมชมเป็นประตูมณีนพรัตน์ตั้งแต่ 10 มกราคม 2567 แต่เส้นรักษาความปลอดภัยอาจเปลี่ยน จึงต้องตามป้ายและเจ้าหน้าที่ในวันจริง', type: 'official_gate_with_live_cap', risk: 'high', support: [direct('gp-src-faq', 'gate change from 10 January 2024'), direct('gp-src-tourist-police', 'dated gate and screening notice')], grain: 'visitor_entry_gate', cap: 'official gate under current notices; live security directions control', freshness: 'current' }),
  claim({ id: 'gp-claim-time-conflict', wording: 'FAQ ทางการมีข้อความ 08:30–15:30 ในเนื้อหา ขณะที่ส่วนท้ายระบุเปิดถึง 16:30 และขายบัตรถึง 15:30; เวลาเข้าชม เวลาขายบัตร และเวลาปิดจึงต้องแยกเป็นคนละข้อมูลและตรวจประกาศล่าสุด', type: 'official_time_field_conflict', risk: 'high', support: [direct('gp-src-faq', 'body, footer and ticket-sales time fields'), direct('gp-src-practical', 'practical time fields')], grain: 'visitor_time_fields', cap: 'preserve separate official fields and conflict; no last-entry promise', freshness: 'current' }),
  claim({ id: 'gp-claim-ticket', wording: 'หน้าบัตรทางการระบุราคา 500 บาทสำหรับผู้เยี่ยมชมต่างชาติ แต่สิ่งที่รวมในบัตรอาจมีเวลาและเงื่อนไขต่างจากพระบรมมหาราชวัง จึงต้องอ่านแยกรายการ', type: 'official_ticket_cap', risk: 'medium', support: [direct('gp-src-ticket', 'foreign visitor price and inclusions')], grain: 'official_ticket_product', cap: 'price/inclusions on opened page; separate operating fields', freshness: 'current' }),
  claim({ id: 'gp-claim-2026-notice', wording: 'ประกาศที่ตำรวจท่องเที่ยวเผยแพร่วันที่ 19 กุมภาพันธ์ 2569 ระบุการเข้าชมทั่วไป 08:30–15:30 ผ่านประตูมณีนพรัตน์พร้อมตรวจคัดกรอง และปิดพระที่นั่งดุสิตมหาปราสาทต่อการชมทั่วไปในบริบทประกาศนั้น', type: 'dated_authority_notice', risk: 'high', support: [direct('gp-src-tourist-police', '19 February 2026 notice summary')], grain: 'dated_general_visit_notice', cap: 'dated notice only; later official notice can supersede', freshness: 'dated_current_context' }),
  claim({ id: 'gp-claim-purposes', wording: 'การเข้าชมทั่วไป การเข้าเขตศาสนา และการเข้าถวายความอาลัยหรือร่วมบริบทพระราชพิธีมีวัตถุประสงค์ เวลา และการแต่งกายคนละชุด จึงห้ามรวมเป็นกติกาเดียว', type: 'visitor_purpose_separation', risk: 'high', support: [direct('gp-src-tourist-police', 'separate general and mourning visit fields'), direct('gp-src-prd-reopen', 'reopening/mourning context'), direct('gp-src-practical', 'general visitor rules')], grain: 'purpose_specific_access', cap: 'separate authority-stated purposes and rules' }),
  claim({ id: 'gp-claim-temporary', wording: 'ประกาศวันที่ 1 พฤษภาคม 2569 เปลี่ยนการเข้าถึงเฉพาะ 2–5 พฤษภาคม แสดงว่าพระราชพิธีทำให้แผนเปลี่ยนได้ แต่ไม่ควรนำกติกาชั่วคราวนั้นมาใช้กับวันอื่น', type: 'dated_temporary_access', risk: 'medium', support: [direct('gp-src-prd-temp', '2–5 May 2026 temporary changes')], grain: 'one_temporary_access_period', cap: 'expired dated example only' }),
  claim({ id: 'gp-claim-scam', wording: 'ผู้ใช้ Reddit วันที่ 3 สิงหาคม 2569 เล่าว่าเกือบเชื่อคำว่า “ปิด” และ “พักเที่ยง” จากคนที่ชวนเปลี่ยนเส้นทาง เรื่องเล่าหนึ่งครั้งนี้ใช้เตือนให้ไปถึงประตูทางการหรือถามเจ้าหน้าที่ ไม่ใช่เวลาจริงของสถานที่', type: 'attributed_scam_counter_signal', risk: 'medium', support: [direct('gp-src-reddit-scam', '3 August 2026 first-person account')], grain: 'one_visitor_anecdote', cap: 'attributed preparedness signal only', freshness: 'dated' }),
  claim({ id: 'gp-claim-heat', wording: 'รีวิวหนึ่งในเดือนกุมภาพันธ์ 2569 รายงานความร้อน คนหนาแน่น และคิวมาก จึงใช้เป็น counter-signal ให้เตรียมน้ำ เวลาเผื่อ และทางออก ไม่ใช่คำทำนายว่าทุกวันจะแน่นเท่ากัน', type: 'attributed_heat_crowd_counter_signal', risk: 'medium', support: [direct('gp-src-tripadvisor', 'one February 2026 review')], grain: 'one_visitor_experience', cap: 'attributed anecdote only' }),
  claim({ id: 'gp-claim-media', wording: 'ภาพยักษ์ทวารบาลของ Kushch Alexey ถ่ายเมื่อ 9 พฤศจิกายน 2555 ใช้ CC BY-SA 4.0 และมีขนาด 3168×4752 แต่ไม่มีจุดกล้อง จึงใช้ได้เพียงภาพหัวข้อเฉพาะหลังตรวจ crop และบริบท ไม่ใช้วางเส้นทาง', type: 'media_rights_and_location_cap', support: [direct('gp-src-commons-guardians', 'creator, licence, date, dimensions and no camera coordinate')], grain: 'one_2012_photo', cap: 'media rights/exact subject; no route geometry' }),
  claim({ id: 'gp-claim-one-question', wording: 'พิกัดตรงของวัดพระศรีรัตนศาสดาราม พระศรีรัตนเจดีย์ และพระที่นั่งจักรีมหาปราสาทช่วยเลือกคำถามทางสายตาเพียงหนึ่งแกนได้ ส่วนการเปิดและระยะที่เข้าใกล้ได้ให้ดูจากป้ายในวันนั้น', type: 'coordinate_to_editorial_cap', risk: 'medium', support: [direct('gp-src-wd-wat', 'exact place point'), direct('gp-src-wd-chedi', 'exact place point'), direct('gp-src-wd-chakri', 'exact place point')], grain: 'three_named_complex_points', cap: 'point selection only; no access or completionist route' }),
]

const gpCandidates = [
  candidate({ id: 'gp-cand-complex', name: 'พระบรมมหาราชวัง', candidateClass: 'official_arrival_orientation', basket: 'orientation', sourceIds: ['gp-src-history', 'gp-src-wd-palace', 'gp-src-faq'], lat: 13.750111, lon: 100.492, coordinateSource: 'Wikidata Q873769 exact complex point cross-checked with official identity; not a gate coordinate', selectedAnchor: true, storyUse: 'เริ่มจากความจริงว่านี่คือพระราชฐานและสถานที่ราชพิธี ก่อนคิดเรื่องอาคารที่อยากเห็น', visitorUse: 'ไปตามประตูมณีนพรัตน์และป้ายจริง; จุดนี้ไม่ใช่พิกัดประตูหรือคำรับรองทางเข้า' }),
  candidate({ id: 'gp-cand-wat', name: 'วัดพระศรีรัตนศาสดาราม', candidateClass: 'active_religious_core', basket: 'worship', sourceIds: ['gp-src-wd-wat', 'gp-src-tourist-police', 'gp-src-practical'], lat: 13.751389, lon: 100.492778, coordinateSource: 'Wikidata Q1045876 exact place point with authority context', selectedAnchor: true, storyUse: 'ให้เขตศาสนาเปลี่ยนจังหวะจากการชมเป็นการเคารพและสังเกตโดยไม่รบกวน', visitorUse: 'การสักการะ พิธี ป้าย และเจ้าหน้าที่มาก่อนภาพ; แต่งกายตามกติกาปัจจุบัน' }),
  candidate({ id: 'gp-cand-chedi', name: 'พระศรีรัตนเจดีย์', candidateClass: 'single_visual_question', basket: 'visual_reading', sourceIds: ['gp-src-wd-chedi', 'gp-src-history'], lat: 13.751528, lon: 100.492306, coordinateSource: 'Wikidata Q16004232 exact place point cross-checked with complex identity', selectedAnchor: true, storyUse: 'เลือกหนึ่งคำถามเรื่องรูปทรงและตำแหน่ง แทนการไล่ชื่ออาคารให้ครบ', visitorUse: 'ดูจากพื้นที่ที่เปิดและไม่ข้ามแนวกั้น; พิธีและการไหลของคนมาก่อนมุมกล้อง' }),
  candidate({ id: 'gp-cand-chakri', name: 'พระที่นั่งจักรีมหาปราสาท', candidateClass: 'ceremonial_architecture', basket: 'ceremonial_state', sourceIds: ['gp-src-wd-chakri', 'gp-src-history'], lat: 13.751944, lon: 100.490833, coordinateSource: 'Wikidata Q16304974 exact place point cross-checked with official complex history', selectedAnchor: true, storyUse: 'เชื่อมสถาปัตยกรรมกับหน้าที่ราชพิธีโดยไม่สมมติการเปิดภายใน', visitorUse: 'พื้นที่และอาคารที่ปิดไม่ใช่ช่องว่างให้ทดลองเข้า' }),
  candidate({ id: 'gp-cand-north-view', name: 'มุมภายนอกด้านเหนือ', candidateClass: 'honest_early_exit', basket: 'exit', sourceIds: ['gp-src-commons-north', 'gp-src-wd-palace'], lat: 13.752508, lon: 100.491778, coordinateSource: 'exact Commons camera point; not an official gate point', selectedAnchor: true, spilloverAllowed: true, storyUse: 'ให้จุดภายนอกเป็นทางจบที่มีศักดิ์ศรีเมื่อความร้อน คน หรือพิธีทำให้ไม่ควรฝืนเดินต่อ', visitorUse: 'ใช้พื้นที่สาธารณะและคำสั่งรักษาความปลอดภัย; ไม่อ้างว่าเป็นทางออกทางการ' }),
  candidate({ id: 'gp-cand-mani-decision', name: 'การตัดสินใจไปประตูมณีนพรัตน์', candidateClass: 'gate_decision', basket: 'access', sourceIds: ['gp-src-faq', 'gp-src-tourist-police', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point used for an official-gate decision; exact gate coordinate deliberately not asserted', storyUse: 'ทำให้ชื่อประตูและการตรวจคัดกรองปรากฏก่อนผู้อ่านเจอคนชวนเปลี่ยนเส้นทาง', visitorUse: 'ตามป้ายและเจ้าหน้าที่วันจริง; อย่าใช้พิกัดนี้แทนประตู' }),
  candidate({ id: 'gp-cand-time-check', name: 'การตรวจเวลาแบบแยกฟิลด์', candidateClass: 'currentness_decision', basket: 'planning', sourceIds: ['gp-src-faq', 'gp-src-practical', 'gp-src-tourist-police', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point used for a pre-arrival planning decision, not an operating checkpoint coordinate', storyUse: 'แยกเวลาเข้าชม ขายบัตร และปิดพื้นที่แทนการเลือกตัวเลขที่สะดวกที่สุด', visitorUse: 'ตรวจประกาศล่าสุดและเผื่อเวลาหน้าประตู; ไม่มีคำรับรอง last admission' }),
  candidate({ id: 'gp-cand-ticket', name: 'บัตรเข้าชมทางการ', candidateClass: 'ticket_decision', basket: 'planning', sourceIds: ['gp-src-ticket', 'gp-src-faq', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point used for the official ticket decision; not a ticket-counter pin', storyUse: 'ให้ราคากับสิ่งรวมในบัตรอยู่ข้างคำเตือนว่าแต่ละแห่งมีเวลาไม่เท่ากัน', visitorUse: 'ซื้อจากช่องทางทางการและอ่านเงื่อนไขคืนเงิน/วันที่ใช้' }),
  candidate({ id: 'gp-cand-screening', name: 'ชั้นการตรวจคัดกรอง', candidateClass: 'security_protocol', basket: 'care', sourceIds: ['gp-src-tourist-police', 'gp-src-practical', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point for authority-stated screening; no checkpoint coordinate asserted', storyUse: 'อธิบายว่าการรอและการตรวจเป็นส่วนของสถานที่ทำงาน ไม่ใช่ความล้มเหลวของทริป', visitorUse: 'เผื่อเวลา ทำตามคำสั่ง และไม่ถ่ายจุดรักษาความปลอดภัยใกล้ ๆ' }),
  candidate({ id: 'gp-cand-temporary', name: 'ชั้นประกาศพระราชพิธีชั่วคราว', candidateClass: 'dated_access_layer', basket: 'time_layer', sourceIds: ['gp-src-prd-temp', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point for a dated 2–5 May 2026 notice, not a present route pin', storyUse: 'ทำให้ผู้อ่านเข้าใจว่าพระราชพิธีเปลี่ยนการเข้าถึงได้โดยไม่ใช้กติกาเก่ากับวันนี้', visitorUse: 'ตรวจประกาศใหม่ทุกครั้ง; อย่าอ้างประกาศ 2–5 พฤษภาคมกับวันอื่น' }),
  candidate({ id: 'gp-cand-guardians', name: 'ยักษ์ทวารบาลในภาพ พ.ศ. 2555', candidateClass: 'media_visual_question', basket: 'visual_reading', sourceIds: ['gp-src-commons-guardians', 'gp-src-wd-wat'], lat: 13.751389, lon: 100.492778, coordinateSource: 'Wat Phra Kaew place point used for subject context; file camera coordinate is unavailable and not reconstructed', storyUse: 'ใช้รายละเอียดผู้เฝ้าประตูเป็นคำถามเรื่องขอบเขตและการคุ้มครอง ไม่ใช่ภาพสวยลอย ๆ', visitorUse: 'สื่อภายในเท่านั้นจนกว่าจะผ่าน crop/privacy/story-fit review; ไม่ใช้วางเส้นทาง' }),
  candidate({ id: 'gp-cand-scam', name: 'จุดตัดสินใจเมื่อมีคนบอกว่าปิด', candidateClass: 'scam_resilience', basket: 'safety', sourceIds: ['gp-src-reddit-scam', 'gp-src-faq', 'gp-src-tourist-police', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point for a reader decision; anecdote does not establish where solicitation occurs', storyUse: 'เปลี่ยนเรื่องหลอกลวงจากความกลัวเป็นขั้นตอนง่าย: ไปประตูทางการหรือถามเจ้าหน้าที่', visitorUse: 'ไม่ตามคนแปลกหน้าไปเส้นใหม่ และไม่เผชิญหน้า; ใช้ช่องทางทางการ' }),
  candidate({ id: 'gp-cand-rest', name: 'จุดตัดทริปเมื่อร้อนหรือแน่น', candidateClass: 'comfort_exit_decision', basket: 'comfort', sourceIds: ['gp-src-tripadvisor', 'gp-src-wd-palace'], lat: 13.750111, lon: 100.492, coordinateSource: 'complex point for a plan decision; one review is not a rest-area coordinate', storyUse: 'ให้การออกก่อนเป็นการตัดสินใจที่เคารพร่างกายและสถานที่ ไม่ใช่ความล้มเหลวในการเก็บครบ', visitorUse: 'ออกเมื่อร้อน เวียนหัว หรือความหนาแน่นทำให้เคลื่อนอย่างไม่เคารพ; ขอความช่วยเหลือเจ้าหน้าที่เมื่อจำเป็น' }),
]

const gpSelected = ['gp-cand-complex', 'gp-cand-wat', 'gp-cand-chedi', 'gp-cand-chakri', 'gp-cand-north-view']
const gpSmallThings = [
  { claimId: 'gp-claim-gate', class: 'threshold', text: 'ชื่อประตูมณีนพรัตน์ควรมาก่อนคำชวนเปลี่ยนเส้นทางจากคนแปลกหน้า' },
  { claimId: 'gp-claim-time-conflict', class: 'currentness', text: 'เวลาเข้าชม ขายบัตร และปิดพื้นที่เป็นคนละฟิลด์ แม้อยู่ในหน้าเดียวกัน' },
  { claimId: 'gp-claim-purposes', class: 'ritual_dignity', text: 'การชมทั่วไป การสักการะ และการถวายความอาลัยมีวัตถุประสงค์คนละชุด' },
  { claimId: 'gp-claim-temporary', class: 'time_layer', text: 'ประกาศสี่วันในเดือนพฤษภาคมพิสูจน์ว่าพระราชพิธีเปลี่ยนเส้นทางได้' },
  { claimId: 'gp-claim-media', class: 'visual_object', text: 'ภาพยักษ์ทวารบาลมีสิทธิ์ครบแต่ไม่มีจุดกล้อง จึงไม่ควรกลายเป็นหมุด' },
  { claimId: 'gp-claim-one-question', class: 'visual_restraint', text: 'สามพิกัดช่วยเลือกหนึ่งคำถามทางสายตา แทนการไล่ชื่อให้ครบ' },
  { claimId: 'gp-claim-scam', class: 'safety_cue', text: 'คำว่า “ปิด” จากคนแปลกหน้าแก้ได้ด้วยการไปประตูทางการ' },
  { claimId: 'gp-claim-heat', class: 'body_cue', text: 'ประสบการณ์คนเดียวเรื่องร้อนและคิวควรเปิดทางให้ออกจากทริปได้' },
]

const gpPrewriting = makePrewriting({
  prefix: 'gp',
  placeTruth: { oneSentence: 'พระบรมมหาราชวังเป็นพระราชฐาน สถานที่ราชพิธี และเขตศาสนาที่เปิดให้เข้าชมภายใต้กติกา ไม่ใช่พิพิธภัณฑ์กลางแจ้งที่ผู้มาเยือนมีสิทธิ์เก็บทุกอาคาร', strongestDetail: 'เวลาใน FAQ เดียวกันมีหน้าที่ต่างกัน จึงบังคับให้ผู้อ่านวางแผนอย่างละเอียดและถ่อมตัว', counterTruth: 'ความยิ่งใหญ่ไม่ทำให้คำแนะนำแบบ “ต้องดูให้ครบ” มีคุณภาพ และความนิยมไม่ทำให้ UGC เป็นประกาศทางการ', localAgency: 'ผู้สักการะ พระราชพิธี เจ้าหน้าที่ และผู้ดูแลความปลอดภัยมาก่อนจังหวะกล้องและความครบของผู้มาเยือน' },
  readerContract: { primaryAudience: 'ผู้มาเยือนที่มี 2.5–3.5 ชั่วโมงและต้องการเข้าใจสถานที่ก่อนชมรายละเอียด', secondaryAudience: 'ผู้ที่ต้องวางแผนเรื่องความร้อน คนหนาแน่น การแต่งกาย และเวลาอย่างระมัดระวัง', decisionPromise: 'แยกประตู เวลา วัตถุประสงค์ และ counter-signal ให้ผู้อ่านตัดสินใจโดยไม่ฝืน', misfit: 'ไม่เหมาะกับคนที่ต้องการเก็บอาคารให้ครบ เชื่อคำบอกปากเปล่าแทนประกาศ หรือไม่พร้อมเคารพเขตศาสนาและพิธี' },
  routeSpine: { thesis: 'เริ่มจากประตูและวัตถุประสงค์ เลือกหนึ่งคำถามทางสายตาผ่านวัดพระศรีรัตนศาสดาราม–พระศรีรัตนเจดีย์–พระที่นั่งจักรีมหาปราสาท แล้วอนุญาตให้ออกจากทริปก่อนเมื่อร่างกายหรือพิธีบอกพอ', selectedCandidateIds: gpSelected, arrivalLogic: 'ไปประตูมณีนพรัตน์ตามประกาศปัจจุบัน เผื่อเวลาตรวจคัดกรอง และไม่ตามคนที่ชวนเปลี่ยนเส้นทาง', returnLogic: 'ออกตามป้าย/เจ้าหน้าที่หรือจบด้วยมุมภายนอกโดยไม่ฝืนเก็บครบ', mainFriction: 'เวลาในหน้าทางการต่างหน้าที่ พระราชพิธีเปลี่ยน access ได้ และความร้อน/คนหนาแน่นแปรตามวัน' },
  smallTrueThings: gpSmallThings,
  storySpines: [
    { thesis: 'เล่าพระบรมมหาราชวังในฐานะพระราชฐาน ราชพิธี และเขตศาสนา โดยใช้หนึ่งคำถามทางสายตาแทนรายการอาคาร', supportingClaimIds: ['gp-claim-identity', 'gp-claim-purposes', 'gp-claim-one-question', 'gp-claim-gate'], status: 'selected', score: 99, decisionRationale: 'รักษาหน้าที่ ศักดิ์ศรี และความอยากรู้อย่างมีขอบเขต พร้อมช่วยตัดสินใจจริง' },
    { thesis: 'ใช้ความขัดกันของเวลาทางการเป็นแกนสอนการวางแผนสถานที่ที่เปลี่ยนตามประกาศและพระราชพิธี', supportingClaimIds: ['gp-claim-time-conflict', 'gp-claim-2026-notice', 'gp-claim-temporary'], status: 'alternate', score: 92, decisionRationale: 'ประโยชน์สูงแต่หากนำจะทำให้เรื่องกลายเป็นคู่มือสถานะมากกว่าความหมายของสถานที่' },
    { thesis: 'ให้ประตูมณีนพรัตน์เป็นเส้นแบ่งระหว่างแหล่งทางการกับคำชวน reroute และเรื่องหลอกลวง', supportingClaimIds: ['gp-claim-gate', 'gp-claim-scam', 'gp-claim-2026-notice'], status: 'alternate', score: 88, decisionRationale: 'แก้ reader problem สำคัญ แต่ควรเป็นชั้นเตรียมตัวไม่ใช่ตัวตนทั้งหมด' },
    { thesis: 'ออกแบบการเยี่ยมชมที่มี early exit เป็นส่วนของความเคารพต่อร่างกาย ผู้สักการะ และการไหลของคน', supportingClaimIds: ['gp-claim-heat', 'gp-claim-purposes', 'gp-claim-one-question'], status: 'alternate', score: 85, decisionRationale: 'มนุษย์และเป็นประโยชน์ แต่ต้องไม่ยกระดับรีวิวหนึ่งคนเป็นสภาพทั่วไป' },
    { thesis: 'เรียงอาคารสำคัญให้ครบและใช้ภาพยิ่งใหญ่เป็นหลักฐานว่าทุกคนต้องมา', supportingClaimIds: ['gp-claim-media', 'gp-claim-one-question', 'gp-claim-identity'], status: 'rejected_completionist', score: 2, decisionRationale: 'เปลี่ยนสถานที่ทำงานและศาสนาเป็นเช็กลิสต์ และใช้ภาพเกินขอบเขตหลักฐาน' },
  ],
})

const gpChapters = [
  { chapterId: 'gp-purpose', kicker: 'ก่อนเข้า ให้รู้ว่าเข้ามาในฐานะใด', title: 'สถานที่เดียวมีวัตถุประสงค์หลายชุด', body: 'แยกการชมทั่วไป เขตศาสนา และบริบทพระราชพิธีก่อน เพราะแต่ละอย่างเปลี่ยนเวลา การแต่งกาย และจังหวะการเคลื่อน', sourceIds: ['gp-src-history', 'gp-src-tourist-police', 'gp-src-practical'], respectNote: 'กติกาของพิธีและผู้สักการะมาก่อนความครบของเส้นเที่ยว' },
  { chapterId: 'gp-one-question', kicker: 'ลดรายการ เพิ่มการสังเกต', title: 'เลือกคำถามเดียวให้สายตา', body: 'ใช้วัดพระศรีรัตนศาสดาราม พระศรีรัตนเจดีย์ และพระที่นั่งจักรีมหาปราสาทช่วยเปรียบเทียบขอบเขต ศาสนา และราชพิธี โดยไม่สมมติว่าต้องเข้าทุกจุด', sourceIds: ['gp-src-wd-wat', 'gp-src-wd-chedi', 'gp-src-wd-chakri', 'gp-src-history'], respectNote: 'ไม่ข้ามแนวกั้น ไม่ถ่ายผู้สักการะระยะใกล้ และลดเสียง' },
  { chapterId: 'gp-exit', kicker: 'ออกก่อนก็เข้าใจได้', title: 'ให้ร่างกายและสถานที่มีสิทธิ์พูดว่าพอ', body: 'ความร้อน คนหนาแน่น หรือประกาศพิธีอาจทำให้การออกก่อนเป็นทางเลือกที่ดี การไม่เก็บครบช่วยรักษาทั้งสุขภาพและความเคารพ', sourceIds: ['gp-src-tripadvisor', 'gp-src-prd-temp', 'gp-src-tourist-police'], respectNote: 'ขอความช่วยเหลือเจ้าหน้าที่เมื่อไม่สบาย และอย่าฝืนพื้นที่ที่เปลี่ยนสถานะ' },
]

const gpModules = makeNormalModules({
  scopeNote: 'หน้านี้แยกการเข้าชมทั่วไป เขตศาสนา และการเข้าถึงที่เปลี่ยนตามพระราชพิธี ไม่รวมทุกอาคารหรือทุกวัตถุประสงค์เป็นเส้นเดียว',
  truthStatement: 'พระบรมมหาราชวังให้คุณค่าเมื่อเรารู้ว่าไม่ได้เข้าพิพิธภัณฑ์กลางแจ้ง แต่กำลังเข้าในพระราชฐาน เขตศาสนา และสถานที่ราชพิธีที่ยังมีกติกาและผู้ดูแล',
  quickAnswer: 'เหมาะกับผู้ที่มี 2.5–3.5 ชั่วโมง แต่งกายตามกติกา เผื่อเวลาตรวจคัดกรอง และยอมเลือกดูเพียงแกนเดียว; ไม่เหมาะกับคนที่ต้องเก็บอาคารครบหรือพึ่งเวลา/คำว่า “ปิด” จากคนที่ไม่ใช่เจ้าหน้าที่',
  goodFor: 'ผู้สนใจสถาปัตยกรรม ศาสนา และรัฐพิธีที่พร้อมดูอย่างช้าและเคารพ',
  lessIdealFor: 'ผู้ที่ไม่พร้อมรับความร้อน คนหนาแน่น การตรวจคัดกรอง การแต่งกาย หรือการเปลี่ยน access ตามประกาศ',
  recommendedDuration: 'เผื่อ 2.5–3.5 ชั่วโมงรวมคิวและการพัก แต่ให้ออกก่อนเมื่อร่างกาย พิธี หรือความหนาแน่นไม่เหมาะ',
  mainFriction: 'เวลาในหน้าทางการมีหน้าที่ต่างกัน ประกาศพิธีเปลี่ยนเส้นทางได้ และ UGC ไม่ใช่สถานะทางการ',
  headline: 'สถานที่ยิ่งใหญ่ไม่จำเป็นต้องดูให้ครบ—แค่เข้าให้ถูกประตูและมองด้วยคำถามที่ถูกก็พอ',
  pullLine: 'ความเคารพเริ่มก่อนแนวกำแพง: แยกเวลา แยกวัตถุประสงค์ และยอมให้คำว่า “พอ” เป็นส่วนหนึ่งของทริป',
  paragraphs: [
    'ก่อนมองยอดเจดีย์หรือแนวหลังคา ลองตั้งต้นว่าพระบรมมหาราชวังยังเป็นพระราชฐาน สถานที่ราชพิธี และมีเขตศาสนาที่ผู้คนมาสักการะ การเข้าชมจึงไม่ใช่สิทธิ์เก็บภาพทุกอาคาร แต่เป็นการเข้ามาภายใต้ประตู กติกา และหน้าที่ซึ่งดำเนินอยู่จริง',
    'เริ่มการวางแผนจากประตูมณีนพรัตน์และประกาศทางการ แล้วแยกเวลาเข้าชม เวลาขายบัตร กับเวลาปิดพื้นที่ออกจากกัน หากมีคนแปลกหน้าบอกว่าปิดหรือชวนเปลี่ยนเส้นทาง ให้ไปถึงประตูหรือถามเจ้าหน้าที่ก่อน เพราะคำบอกปากเปล่าไม่แทนสถานะจากผู้ดูแล',
    'เมื่อเข้าไปแล้ว เลือกเพียงหนึ่งคำถามทางสายตา เช่น ความสัมพันธ์ระหว่างเขตศาสนา เจดีย์ และพระที่นั่ง แทนการไล่ชื่อให้ครบ เผื่อน้ำ เวลาพัก และทางออกไว้ตั้งแต่ต้น หากความร้อน คนหนาแน่น หรือพระราชพิธีทำให้เดินต่ออย่างเคารพไม่ได้ การออกก่อนคือส่วนหนึ่งของทริปที่ดี ไม่ใช่ความล้มเหลว',
  ],
  chapters: gpChapters,
  honestNote: 'จุดภายในใช้พิกัดสถานที่ตรงเพื่อเลือกแกนสังเกต ไม่ใช่คำรับรองว่าเส้นหรืออาคารเปิด การเดินจริงขึ้นกับประตู การตรวจคัดกรอง ป้าย เจ้าหน้าที่ และประกาศวันนั้น',
  aftertaste: 'หากออกมาโดยไม่รู้ชื่อทุกอาคาร แต่รู้ว่าการชม ศาสนา และราชพิธีอยู่ร่วมกันอย่างไร คุณอาจเข้าใจสถานที่มากกว่าคนที่เก็บภาพครบ',
  routeTitle: '2.5–3.5 ชั่วโมงจากประตูทางการ สู่หนึ่งคำถามทางสายตาและทางออกที่ไม่ต้องฝืน',
  mapNote: 'หมุดช่วยเลือกวัตถุคำถามเท่านั้น ประตูและเส้นรักษาความปลอดภัยต้องตามป้ายกับเจ้าหน้าที่',
  arrival: 'ตรวจประกาศล่าสุด ไปประตูมณีนพรัตน์ด้วยเวลาเผื่อ และไม่ตามคำชวนเปลี่ยนเส้นทางจากคนที่ไม่ใช่เจ้าหน้าที่',
  timing: 'แยกเวลาเปิดพื้นที่ ขายบัตร และปิดพื้นที่; อย่าอ้างตัวเลขเดียวเป็น last admission',
  friction: 'การตรวจคัดกรอง ความร้อน คนหนาแน่น การแต่งกาย เขตศาสนา และพระราชพิธีทำให้แผนต้องยืดหยุ่น',
  selectedCandidates: gpSelected,
  candidates: gpCandidates,
  claims: gpClaims,
  comfort: ['พกน้ำ แต่งกายให้เหมาะกับกติกาและอากาศ และพักก่อนเกิดอาการ', 'วางทางออกไว้ตั้งแต่ต้นและไม่ผูกคุณค่าทริปกับจำนวนอาคาร'],
  etiquette: ['ผู้สักการะ พิธี และเจ้าหน้าที่มาก่อนภาพ', 'ไม่ข้ามแนวกั้น ไม่ถ่ายจุดรักษาความปลอดภัยใกล้ และลดเสียง', 'หากมีประกาศเปลี่ยนพื้นที่ ให้ทำตามทันทีโดยไม่โต้แย้งเพื่อเก็บภาพ'],
  faqs: [{ q: 'เวลาปิดที่ถูกต้องคือเท่าไร?', a: 'หน้า FAQ มีฟิลด์ต่างหน้าที่และตัวเลขต่างกัน จึงต้องตรวจประกาศล่าสุดและแยกเวลาเข้าชม ขายบัตร กับปิดพื้นที่' }, { q: 'ถ้ามีคนบอกว่าวังปิดควรทำอย่างไร?', a: 'ไปถึงประตูทางการหรือถามเจ้าหน้าที่/ช่องทางทางการก่อน ไม่ตามคำชวนเปลี่ยนเส้นทาง' }, { q: 'ต้องดูอาคารสำคัญให้ครบไหม?', a: 'ไม่ต้อง หน้านี้เลือกหนึ่งแกนทางสายตาและให้ออกจากทริปได้เมื่อความร้อน คน หรือพิธีไม่เหมาะ' }, { q: 'ภาพยักษ์ทวารบาลพร้อมใช้ไหม?', a: 'สิทธิ์ Creator วันที่ และขนาดครบ แต่ไม่มีจุดกล้อง จึงพักไว้จนผ่าน crop ความเป็นส่วนตัว และการจัดบริบทที่ไม่ใช้วางเส้นทาง' }],
})

specs.push({
  normal: true,
  locale: { id: gpId, rank: 20, slug: 'grand-palace', nameTh: 'แกรนด์พาเลซ', nameEn: 'Grand Palace' },
  aliases: ['พระบรมมหาราชวัง', 'The Grand Palace', 'Temple of the Emerald Buddha'],
  semanticFeature: 'working and revered royal, ceremonial and religious complex with purpose-specific visitor access',
  sameNameConfusions: ['General admission, religious etiquette and mourning/ceremonial access are separate visitor purposes.', 'Visitor hours, ticket-sales cut-off and site closure are separate operational fields.', 'Temporary ceremony notices must not become evergreen rules.'],
  entityStatus: 'resolved_exact_complex_with_purpose_and_currentness_caps',
  entityEvidence: ['gp-src-history', 'gp-src-faq', 'gp-src-tourist-police', 'gp-src-wd-palace'],
  sources: gpSources,
  ...makeReceiptBundle({
    localeId: gpId,
    sources: gpSources,
    candidates: gpCandidates,
    claims: gpClaims,
    receipts: [
      platformReceipt({ label: 'พระบรมมหาราชวัง Grand Palace', platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No stable per-result Google Maps receipt was preserved; official identity and exact structured/media points are used with no map-review claim.' }),
      platformReceipt({ label: 'พระบรมมหาราชวัง Grand Palace', platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Wongnai result was preserved; no Wongnai claim is made.' }),
      platformReceipt({ label: 'Grand Palace Bangkok', platform: 'Michelin', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Michelin result was preserved; no Michelin claim is made.' }),
      platformReceipt({ label: 'Grand Palace official', platform: 'Facebook', channel: 'official_social', accessOutcome: 'opened_results', results: [rejected('https://www.facebook.com/visitbangkok.th', 'rejected_wrong_entity', 'Search surfaced a generic Visit Bangkok account rather than a canonical Grand Palace operator status channel.')], outcome: 'Generic tourism social was rejected; official palace/Royal Household/government notices remain controlling.' }),
      platformReceipt({ label: 'Grand Palace official', platform: 'Instagram', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No clearly canonical operator result added authority beyond the official website and dated government notices.' }),
      platformReceipt({ label: 'Grand Palace official', platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: 'No clearly canonical operator result added authority beyond the official website and dated government notices.' }),
      platformReceipt({ label: 'Grand Palace current visit', platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'not_attempted_with_reason', outcome: 'No exact canonical video page was preserved; no video-derived access or condition claim is reconstructed.' }),
    ],
  }),
  candidates: gpCandidates,
  claims: gpClaims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'gp-conflict-time-fields', topic: 'visitor hours, ticket-sales cut-off and site closure', positions: [{ sourceIds: ['gp-src-faq', 'gp-src-practical'], statement: 'Official body/footer/ticket fields include 08:30–15:30, 08:30–16:30 and ticket sales until 15:30.' }, { sourceIds: ['gp-src-tourist-police'], statement: 'Dated 19 February 2026 notice summary states general visiting 08:30–15:30 under its context.' }], resolution: 'Keep fields and source dates separate, withhold last-entry promise and require current official check.', status: 'open_live_recheck_required' }, { conflictId: 'gp-conflict-visitor-purpose', topic: 'normal admission versus mourning/ceremonial access', positions: [{ sourceIds: ['gp-src-tourist-police', 'gp-src-prd-reopen'], statement: 'Authorities specify separate purpose, time and dress regimes.' }], resolution: 'Never merge the regimes; keep each statement adjacent to its purpose/date.', status: 'resolved_by_purpose_and_date' }, { conflictId: 'gp-conflict-crowd', topic: 'subjective heat/crowd experience versus universal condition', positions: [{ sourceIds: ['gp-src-tripadvisor'], statement: 'One February 2026 visitor reports heat, heavy crowds and queues.' }, { sourceIds: ['gp-src-reddit-positive', 'gp-src-reddit-compare'], statement: 'Other individual opinions differ on value and alternatives.' }], resolution: 'Use only as attributed preparedness/trade-off signals; make no universal crowd or value claim.', status: 'resolved_by_attribution' }],
  media: [media({ id: 'gp-media-guardians', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AThe_Grand_Palace_Bangkok.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/24/The_Grand_Palace_Bangkok.jpg', role: 'single_visual_question_candidate', creator: 'Kushch Alexey', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'The Grand Palace Bangkok — Kushch Alexey — CC BY-SA 4.0', width: 3168, height: 4752, boundaryRelation: 'exact_subject_camera_coordinate_not_supplied', locationMatch: 'exact Grand Palace guardian subject; no camera point, excluded from route geometry', privacyRisk: 'low_people_not_primary_but_final_crop_review_required', caption: 'ยักษ์ทวารบาลในภาพวันที่ 9 พฤศจิกายน 2555; ใช้เป็นคำถามเรื่องขอบเขตได้ แต่ไม่ใช้รับรองเส้นทางหรือสภาพวันนี้', altText: 'ภาพแนวตั้งของยักษ์ทวารบาลภายในพระบรมมหาราชวัง ถ่ายปี 2555' })],
  prewriting: gpPrewriting,
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'OFFICIAL_TIME_FIELDS_REQUIRE_LIVE_RECHECK', 'CEREMONIAL_ACCESS_CAN_CHANGE', 'END_TO_END_ACCESS_AND_COMFORT_NOT_FIELD_VERIFIED', 'MEDIA_FINAL_REVIEW_PENDING'],
  documentedDowngrades: ['no last-entry promise', 'general/religious/mourning purposes separated', 'temporary notices date-bounded', 'UGC attributed only', 'completionist route rejected', 'media withheld'],
  unresolvedGaps: ['visit-day official hours and temporary notices', 'security route and exact gate approach', 'dress/accessibility/comfort supports', 'heat, queue and early-exit conditions', 'current internal closures', 'final media crop/privacy/story-fit approval'],
  saturationReason: 'Official palace, ticket, authority-notice, government, UGC, review, exact structured-point and media pages were reopened and linked; remaining plan-changing gaps require visit-day authority checks and physical observation, and no channel-exhaustion claim is made.',
  boundaryIssues: ['The versioned reference geometry contains the selected complex points but is only a story/containment aid, not an administrative, legal, cadastral or consensus palace boundary.', 'The Mani Noppharat Gate is named from official text but no unsourced gate coordinate is asserted.'],
  mediaNote: 'One exact-subject rights-confirmed guardian image is withheld because the camera point is unavailable and final crop/privacy/story-fit review remains pending.',
  reviewNotes: [...commonReviewNotes, 'Lead with a working/revered ceremonial complex, not a building checklist.', 'Separate general admission, worship etiquette and mourning/ceremonial access.', 'Keep official time-field conflict visible and do not promise last admission.', 'Use UGC only for attributed heat/crowd/scam preparedness.', 'Offer an honest early exit.'],
  public: {
    primaryAudienceTh: ['ผู้มาเยือนที่มี 2.5–3.5 ชั่วโมงและพร้อมเข้าใจพระราชฐาน เขตศาสนา และราชพิธีก่อนชมรายละเอียด', 'ผู้ที่ยอมตรวจประกาศล่าสุด แต่งกายเหมาะสม และออกก่อนเมื่อร่างกายหรือพิธีบอกพอ'],
    mappedClaimIds: gpClaims.map((row) => row.claimId),
    routeCandidateIds: gpSelected,
    modules: gpModules,
    limitationsTh: ['เวลาเข้าชม ขายบัตร และปิดพื้นที่เป็นคนละข้อมูลและต้องตรวจประกาศล่าสุด', 'ประตูและเส้นรักษาความปลอดภัยอาจเปลี่ยนตามคำสั่งวันนั้น', 'การชมทั่วไป เขตศาสนา และบริบทพระราชพิธีมีกติกาคนละชุด', 'UGC เป็นเพียง counter-signal ไม่ใช่เวลาเปิดหรือระดับคนที่รับรอง', 'ภาพยังไม่แสดงผลจนผ่านการทบทวนโดยมนุษย์', 'ฉบับนี้ยังไม่อนุญาตเผยแพร่หรือทำดัชนี'],
    quality: quality({ confidence: 'medium_high', strengthsTh: ['แกนเรื่องปฏิเสธ completionism และให้หน้าที่ ศาสนา กับราชพิธีมาก่อนภาพ', 'แยกฟิลด์เวลาและวัตถุประสงค์อย่างตรวจสอบได้', 'เตรียมรับ heat/crowd/scam โดยไม่ยกระดับ UGC'], gaps: [{ code: 'live_notice', severity: 'high', status: 'open', descriptionTh: 'เวลาและเส้นเข้าถึงเปลี่ยนตามประกาศ', riskTh: 'ผู้อ่านอาจมาถึงผิดเวลา/ประตูหรือเข้าใจ last admission ผิด', neededEvidenceTh: 'ประกาศทางการในวันวางแผนและวันเดินทาง' }, { code: 'comfort_access', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ตรวจเส้นไร้ขั้น จุดพัก ห้องน้ำ และ heat exit', riskTh: 'ผู้เดินช้าหรือไวต่อความร้อนอาจวางแผนเกินร่างกาย', neededEvidenceTh: 'สำรวจจริงและคำยืนยันเจ้าหน้าที่' }, { code: 'media_location', severity: 'medium', status: 'open', descriptionTh: 'ภาพที่เลือกไม่มีจุดกล้อง', riskTh: 'อาจใช้ภาพเป็นหมุดหรือบริบทผิด', neededEvidenceTh: 'human visual framing/crop/privacy review และห้ามใช้ใน route geometry' }], nextActionsTh: ['ตรวจประกาศและฟิลด์เวลาล่าสุด', 'สำรวจทางเข้า การเข้าถึง และ early-exit', 'ทบทวนภาษาศาสนา/ราชพิธีกับมนุษย์', 'ตรวจภาพก่อนยกระดับ'] }),
  },
})

// ---------------------------------------------------------------------------
// Suan Chatuchak — ordinary repeat use, literary planting and shared-space rules.
// ---------------------------------------------------------------------------

const ctkId = '889ad91b-bd9e-455e-ba65-8ea51083e427'
const ctkSources = [
  source({ id: 'ctk-src-greener', url: 'https://greener.bangkok.go.th/park/suan-chatuchak/', title: 'สวนจตุจักร', publisher: 'Greener Bangkok / กรุงเทพมหานคร', channel: 'operator_or_owner', grade: 'A', authority: 'current municipal park identity, hours, admission, permitted uses, listed facilities, named objects, arrival leads and prohibitions', locator: 'park profile: 04:30–22:00, free, walking/running/resting/nature photography, parking/toilets, BTS/MRT, named features and prohibition list', geographic: 'Chatuchak Park specifically', temporal: 'current park profile as reopened; live conditions/events require recheck', group: 'greener_bangkok_chatuchak_park', caps: ['park_identity', 'operator_hours', 'listed_uses', 'listed_facilities', 'named_features', 'prohibitions', 'arrival_leads'], supports: ['daily hours and free admission', 'ordinary repeat uses', 'park rules', 'literary garden, flower clock, park clock tower, ASEAN sculpture, pond and lawn'], limitations: ['does not guarantee universal shade, wildlife, flowers, quiet, toilets in service or step-free continuity'] }),
  source({ id: 'ctk-src-bma-park', url: 'https://webportal.bangkok.go.th/chatuchakmetropark/page/sub/13941/%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B8%88%E0%B8%95%E0%B8%B8%E0%B8%88%E0%B8%B1%E0%B8%81%E0%B8%A3', title: 'สวนจตุจักร', publisher: 'สำนักงานสวนสาธารณะ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal operator identity and park context', locator: 'park identity and operator description', geographic: 'Chatuchak Park', temporal: 'operator page as reopened; current operations controlled by latest notice', group: 'bma_metropolitan_parks', caps: ['park_identity', 'operator_context'], supports: ['exact park identity'], limitations: ['not exact entrance, station exit or accessibility survey'] }),
  source({ id: 'ctk-src-bma-history', url: 'https://webportal.bangkok.go.th/chatuchakmetropark/page/sub/13802/%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%A7%E0%B8%B1%E0%B8%95%E0%B8%B4', title: 'ประวัติสวนจตุจักร', publisher: 'สำนักงานสวนสาธารณะ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official park-history account', locator: 'history page', geographic: 'Chatuchak Park', temporal: 'historical account; not present conditions', group: 'bma_chatuchak_park_history', caps: ['official_history'], supports: ['park historical context'], limitations: ['not current hours, shade, events or access'] }),
  source({ id: 'ctk-src-hours-notice', url: 'https://webportal.bangkok.go.th/environmentbma/page/sub/6671/0/4/info/405895/%E0%B8%82%E0%B8%A2%E0%B8%B2%E0%B8%A2%E0%B9%80%E0%B8%A7%E0%B8%A5%E0%B8%B2-%E0%B8%9B%E0%B8%B4%E0%B8%94-%E2%80%93-%E0%B8%9B%E0%B8%B4%E0%B8%94-%E0%B8%AA%E0%B8%A7%E0%B8%99%E0%B9%80%E0%B8%9A%E0%B8%8D%E0%B8%88%E0%B8%81%E0%B8%B4%E0%B8%95%E0%B8%B4-%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%E0%B9%80%E0%B8%95%E0%B8%A2-%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99%E0%B9%83%E0%B8%AB%E0%B9%89%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%A3%E0%B8%B0%E0%B8%AB%E0%B8%A7%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%A7%E0%B8%A5%E0%B8%B2-0430-%E2%80%93-2200-%E0%B8%99-%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B9%81%E0%B8%95%E0%B9%88%E0%B8%9E%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%99%E0%B8%B5%E0%B9%89-1-%E0%B8%A1%E0%B8%B4%E0%B8%A2-67', title: 'ประกาศขยายเวลาเปิดสวนสาธารณะ', publisher: 'สำนักสิ่งแวดล้อม กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal extended-hours notice', locator: 'notice includes Chatuchak Park among parks extended to 04:30–22:00', geographic: 'named Bangkok parks including Chatuchak Park', temporal: 'dated notice effective 1 June 2024; later operator page still lists same hours', group: 'bma_environment_hours_notice', caps: ['dated_hours_change'], supports: ['historical confirmation of extended hours'], limitations: ['not a guarantee against temporary closure'] }),
  source({ id: 'ctk-src-reddit', url: 'https://www.reddit.com/r/Bangkok/comments/1u6k1r4/chatuchak_park/', title: 'Chatuchak Park', publisher: 'Reddit user thread', channel: 'public_social_ugc', grade: 'C', authority: 'dated 2026 entity/media-confusion counter-signal and attributed subjective comments only', locator: 'commenters correct photos as Queen Sirikit or Wachirabenchathat Park', geographic: 'discussion labelled Chatuchak Park with adjacent-park confusion', temporal: '2026 thread', group: 'reddit_chatuchak_park_2026', caps: ['attributed_entity_confusion', 'subjective_counter_signals'], supports: ['wrong-park photo correction'], limitations: ['not authority for park features, cleanliness, quiet or running conditions'] }),
  source({ id: 'ctk-src-tripadvisor', url: 'https://www.tripadvisor.com/Attraction_Review-g293916-d456164-Reviews-Chatuchak_Park-Bangkok.html', title: 'Chatuchak Park Reviews', publisher: 'Tripadvisor reviewers', channel: 'review_platform', grade: 'C', authority: 'individual dated visitor accounts used only as attributed counter-signals', locator: '2025 reviews include both exposed-sun and shady-spot experiences', geographic: 'reviewer-labelled Chatuchak Park; some older entries conflate adjacent parks', temporal: 'individual 2025 reviews', group: 'tripadvisor_chatuchak_reviewers_2025', caps: ['attributed_ugc_counter_signal'], supports: ['micro-location/time variation in shade experience'], limitations: ['not representative; wrong-park/cycling claims rejected against current operator rules'], language: 'en' }),
  source({ id: 'ctk-src-toilet-news', url: 'https://thethaiger.com/th/news/1348028/', title: 'ข่าวปรับปรุงห้องน้ำสวนจตุจักร', publisher: 'The Thaiger', channel: 'news', grade: 'C', authority: 'dated secondary-news renovation lead only', locator: '2025 toilet-renovation report', geographic: 'Chatuchak Park as reported', temporal: 'dated 2025 lead; completion/current condition not established', group: 'thaiger_toilet_renovation_2025', caps: ['dated_renovation_lead'], supports: ['toilet currentness question'], limitations: ['not completion proof or current facility status'] }),
  source({ id: 'ctk-src-commons-cat', url: 'https://commons.wikimedia.org/wiki/Category%3AChatuchak_Park', title: 'Category:Chatuchak Park', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media discovery category only', locator: 'category page and members', geographic: 'category-labelled Chatuchak Park with exact-file verification still required', temporal: 'category as reopened', group: 'commons_chatuchak_park_category', caps: ['media_discovery'], supports: ['exact-file leads'], limitations: ['category membership cannot resolve adjacent-park confusion or rights/location for each file'], language: 'en', category: 'media_discovery' }),
  source({ id: 'ctk-src-wd-park', url: 'https://www.wikidata.org/wiki/Q1936390', title: 'Chatuchak Park (Q1936390)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured park identity and point only', locator: '13°48′29″N 100°33′20″E', geographic: 'park point 13.808056/100.555556', temporal: 'record reopened 2026-08-09', group: 'wikidata_chatuchak_park', caps: ['place_point'], supports: ['exact park point'], limitations: ['not entrance, hours, rules or park-boundary authority'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'ctk-src-wd-mrt', url: 'https://www.wikidata.org/wiki/Q6633742', title: 'Chatuchak Park MRT station (Q6633742)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured station point only', locator: '13°48′5″N 100°33′2″E', geographic: 'MRT point 13.801389/100.550556', temporal: 'record reopened 2026-08-09', group: 'wikidata_mrt_chatuchak_park', caps: ['place_point'], supports: ['exact MRT station point'], limitations: ['not station exit or step-free route'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'ctk-src-wd-bts', url: 'https://www.wikidata.org/wiki/Q873641', title: 'Mo Chit BTS station (Q873641)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured station point only', locator: '13°48′9.4″N 100°33′13.7″E', geographic: 'BTS point 13.802611/100.553806', temporal: 'record reopened 2026-08-09', group: 'wikidata_mo_chit_bts', caps: ['place_point'], supports: ['exact BTS station point'], limitations: ['not station exit or continuous park access'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'ctk-src-commons-park', url: 'https://commons.wikimedia.org/wiki/File%3AChatuchak_Park_%28I%29.jpg', title: 'File:Chatuchak Park (I).jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file creator, licence, dimensions, capture date and camera point', locator: 'Supanut Arunoprayote; CC BY 4.0; 5922×3948; 27 May 2023; 13.806118/100.554222', geographic: 'exact Chatuchak Park subject and in-area camera point', temporal: 'captured 2023; rights page reopened 2026-08-09', group: 'commons_chatuchak_park_exact_2023', caps: ['media_rights', 'camera_point', 'dated_visual_context'], supports: ['rights-confirmed exact-park image'], limitations: ['does not prove current shade, planting, crowd, access or condition'], language: 'en', category: 'media_rights', receiptOrigin: 'live_direct_open' }),
  source({ id: 'ctk-src-commons-fountain', url: 'https://commons.wikimedia.org/wiki/File%3AFountain_at_Chatuchak_Park.JPG', title: 'File:Fountain at Chatuchak Park.JPG', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file public-domain, dimensions, date and camera point metadata', locator: 'public domain; 1800×1200; 2006; 13.803889/100.553056', geographic: 'Chatuchak Park fountain point', temporal: 'captured 2006; not current condition', group: 'commons_chatuchak_fountain_2006', caps: ['media_rights', 'camera_point', 'dated_visual_context'], supports: ['fountain point and historical image'], limitations: ['not current operation or condition'], language: 'en', category: 'media_rights', receiptOrigin: 'live_direct_open' }),
  source({ id: 'ctk-src-commons-arrival', url: 'https://commons.wikimedia.org/wiki/File%3AChatuchak_Park_and_Mo_Chit_Station.jpg', title: 'File:Chatuchak Park and Mo Chit Station.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file location metadata and visual arrival relationship', locator: 'camera point 13.802803/100.553008; exact file page reopened', geographic: 'south park edge and Mo Chit station relationship', temporal: 'dated image; current crossing/access not established', group: 'commons_chatuchak_mochit_arrival', caps: ['camera_point', 'dated_visual_relationship'], supports: ['arrival-view lead'], limitations: ['not safe crossing, exact entrance or current access'], language: 'en', category: 'media_discovery', receiptOrigin: 'live_direct_open' }),
]

const ctkClaims = [
  claim({ id: 'ctk-claim-practical', wording: 'Greener Bangkok ระบุเวลาสวนจตุจักร 04:30–22:00 ในแต่ละวัน เข้าฟรี และมีห้องน้ำกับที่จอดรถในรายการบริการ แต่การปิดชั่วคราวและสภาพใช้งานต้องตรวจอีกครั้ง', type: 'operator_practical_fields', risk: 'high', support: [direct('ctk-src-greener', 'hours, admission and facility fields'), direct('ctk-src-hours-notice', 'dated extended-hours notice')], grain: 'chatuchak_park_operator_profile', cap: 'operator-listed fields with temporary-change caveat', freshness: 'current' }),
  claim({ id: 'ctk-claim-ordinary-use', wording: 'หน้าผู้ดูแลเรียกการเดิน วิ่ง พักผ่อน และถ่ายภาพธรรมชาติเป็นกิจกรรมของสวน ฉบับนี้จึงเริ่มจากการใช้ซ้ำภายในสวน โดยไม่ดึงแลนด์มาร์กรอบข้างมาเป็นแกน', type: 'operator_listed_ordinary_use', support: [direct('ctk-src-greener', 'activity list')], grain: 'park_operator_profile', cap: 'listed uses, not universal lived rhythm' }),
  claim({ id: 'ctk-claim-rules', wording: 'กติกาที่เผยแพร่ห้ามสัตว์เลี้ยง สูบบุหรี่ แอลกอฮอล์ จักรยาน โดรน การพนัน การซื้อขาย และการทำลายต้นไม้ จึงต้องวางความเพลิดเพลินไว้ภายในเงื่อนไขของพื้นที่ร่วมกัน', type: 'operator_rules', risk: 'medium', support: [direct('ctk-src-greener', 'prohibition list')], grain: 'chatuchak_park_rules', cap: 'operator-published rules; follow current signs' }),
  claim({ id: 'ctk-claim-literary', wording: 'หน้าสวนระบุสวนวรรณคดี นาฬิกาดอกไม้ หอนาฬิกาของสวน ประติมากรรมอาเซียน สระน้ำ และสนามหญ้าเป็นองค์ประกอบภายใน; หอนาฬิกานี้ต้องไม่สับสนกับหอนาฬิกาตลาดจตุจักร', type: 'named_park_features', support: [direct('ctk-src-greener', 'named feature list')], grain: 'named_features_inside_chatuchak_park', cap: 'operator-named features; seasonal/current condition not guaranteed' }),
  claim({ id: 'ctk-claim-arrival', wording: 'Greener Bangkok ระบุ BTS หมอชิตและ MRT สวนจตุจักรเป็นทางมาถึง ส่วนทางออก ทางข้าม และทางไร้ขั้นต่อถึงประตูสวนให้ดูจากข้อมูลปัจจุบันและสภาพจริง', type: 'arrival_access_cap', risk: 'high', support: [direct('ctk-src-greener', 'BTS/MRT arrival list'), direct('ctk-src-wd-bts', 'BTS point'), direct('ctk-src-wd-mrt', 'MRT point')], grain: 'station_to_park_arrival_leads', cap: 'arrival leads and points only; no exit/continuity claim', freshness: 'current' }),
  claim({ id: 'ctk-claim-confusion', wording: 'ในกระทู้ Reddit ปี 2569 ผู้ใช้แก้ภาพที่ถูกเรียกว่าสวนจตุจักรว่าแท้จริงเป็นสวนสมเด็จพระนางเจ้าสิริกิติ์ฯ หรือสวนวชิรเบญจทัศ จึงต้องตรวจชื่อสวนกับจุดภาพทุกครั้ง', type: 'attributed_entity_media_confusion', risk: 'medium', support: [direct('ctk-src-reddit', '2026 photo corrections')], grain: 'one_ugc_thread', cap: 'attributed confusion counter-signal only', freshness: 'dated' }),
  claim({ id: 'ctk-claim-shade', wording: 'รีวิวปี 2568 มีทั้งคนที่รู้สึกว่าสวนโล่งรับแดดและคนที่พบจุดร่ม จึงบอกได้เพียงว่าร่มเงาแปรตามจุดกับเวลา ไม่ใช่สภาพเดียวของสวนทั้งแห่ง', type: 'attributed_ugc_variation', risk: 'medium', support: [direct('ctk-src-tripadvisor', 'contrasting 2025 shade accounts')], grain: 'two_individual_visitor_accounts', cap: 'attributed variation only' }),
  claim({ id: 'ctk-claim-toilet', wording: 'ข่าวปี 2568 กล่าวถึงการปรับปรุงห้องน้ำ และรายการผู้ดูแลบอกว่าสวนมีห้องน้ำ แต่สองหน้านี้ไม่ได้บอกว่าทุกจุดเปิดและใช้งานได้ในวันที่ไป', type: 'facility_currentness_cap', risk: 'high', support: [direct('ctk-src-toilet-news', 'dated renovation lead'), direct('ctk-src-greener', 'toilet listed')], grain: 'park_toilet_service', cap: 'dated lead plus listed facility; current operation requires recheck', freshness: 'current' }),
  claim({ id: 'ctk-claim-image', wording: 'ภาพ Chatuchak Park (I) ของ Supanut Arunoprayote ถ่ายเมื่อ 27 พฤษภาคม 2566 ใช้ CC BY 4.0 และมีจุดกล้อง 13.806118, 100.554222 ภาพบอกมุมหนึ่งในวันนั้น ไม่ได้บอกร่มเงา ดอกไม้ หรือความเงียบในวันนี้', type: 'media_rights_and_date', support: [direct('ctk-src-commons-park', 'creator, licence, date, dimensions and camera point')], grain: 'one_2023_photo', cap: 'rights and dated visual context only' }),
  claim({ id: 'ctk-claim-fountain', wording: 'ภาพน้ำพุปี 2549 เป็นสาธารณสมบัติและมีจุดกล้อง 13.803889, 100.553056 จึงช่วยระบุตำแหน่งทางประวัติของวัตถุได้ แต่ไม่ยืนยันว่าปัจจุบันเปิดน้ำหรืออยู่ในสภาพเดิม', type: 'historic_media_cap', support: [direct('ctk-src-commons-fountain', 'public-domain status, date and point')], grain: 'one_2006_photo', cap: 'historical point/visual only; no current operation' }),
]

const ctkCandidates = [
  candidate({ id: 'ctk-cand-bts', name: 'สถานี BTS หมอชิต', candidateClass: 'arrival_lead', basket: 'arrival', sourceIds: ['ctk-src-greener', 'ctk-src-wd-bts'], lat: 13.802611, lon: 100.553806, coordinateSource: 'Wikidata Q873641 exact station point plus operator-listed arrival', selectedAnchor: true, spilloverAllowed: true, storyUse: 'เริ่มจากการรู้ว่าสถานีเป็นเพียงต้นทาง แล้วให้ทางข้ามจริงเป็นผู้เลือกประตูสวน', visitorUse: 'ตรวจทางออก ลิฟต์ ทางข้าม และประตู; ไม่มีคำรับรองทางไร้ขั้นต่อเนื่อง' }),
  candidate({ id: 'ctk-cand-mrt', name: 'สถานี MRT สวนจตุจักร', candidateClass: 'return_lead', basket: 'arrival', sourceIds: ['ctk-src-greener', 'ctk-src-wd-mrt'], lat: 13.801389, lon: 100.550556, coordinateSource: 'Wikidata Q6633742 exact station point plus operator-listed arrival', selectedAnchor: true, spilloverAllowed: true, storyUse: 'ใช้เป็นทางกลับทางเลือกเพื่อไม่บังคับย้อนเส้นเดิมเมื่ออากาศหรือทางเดินไม่เหมาะ', visitorUse: 'ตรวจทางออก ลิฟต์ ทางข้าม และบริการวันเดินทาง' }),
  candidate({ id: 'ctk-cand-park-point', name: 'สวนจตุจักร', candidateClass: 'ordinary_public_park', basket: 'ordinary_use', sourceIds: ['ctk-src-greener', 'ctk-src-bma-park', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'Wikidata Q1936390 exact park point cross-checked with municipal identity', selectedAnchor: true, storyUse: 'ตั้งแกนที่การเดิน วิ่ง พัก และใช้พื้นที่ซ้ำ ไม่ใช่การไล่เก็บจุดข้างสวน', visitorUse: 'ทำตามกติกาและป้ายล่าสุด; ไม่สมมติร่มเงา ที่นั่ง หรือห้องน้ำทุกช่วง' }),
  candidate({ id: 'ctk-cand-interior-photo', name: 'จุดภาพ Chatuchak Park (I)', candidateClass: 'dated_visual_pause', basket: 'visual_question', sourceIds: ['ctk-src-commons-park'], lat: 13.806118, lon: 100.554222, coordinateSource: 'exact Commons camera point', selectedAnchor: true, storyUse: 'ใช้ภาพมีวันที่เป็นคำถามว่าพื้นที่สาธารณะเปลี่ยนตามฤดูและการดูแลอย่างไร', visitorUse: 'ภาพยังไม่แสดง; จุดกล้องไม่รับรองพื้นผิวหรือสภาพวันนี้' }),
  candidate({ id: 'ctk-cand-fountain', name: 'น้ำพุในภาพ พ.ศ. 2549', candidateClass: 'historic_park_object', basket: 'time_layer', sourceIds: ['ctk-src-commons-fountain'], lat: 13.803889, lon: 100.553056, coordinateSource: 'exact Commons camera point', selectedAnchor: true, storyUse: 'ให้วัตถุธรรมดามีเวลา และยอมรับว่าการทำงานปัจจุบันยังไม่ยืนยัน', visitorUse: 'อย่าพึ่งว่าน้ำพุเปิด; ใช้เป็นจุดสังเกตเมื่อเห็นจริงเท่านั้น' }),
  candidate({ id: 'ctk-cand-arrival-view', name: 'มุมสวนกับสถานีหมอชิต', candidateClass: 'arrival_visual_relation', basket: 'city_relation', sourceIds: ['ctk-src-commons-arrival', 'ctk-src-wd-bts'], lat: 13.802803, lon: 100.553008, coordinateSource: 'exact Commons camera point', storyUse: 'ทำให้เห็นระยะใกล้ทางภาพโดยไม่แปลงเป็นคำรับรองทางข้าม', visitorUse: 'ตรวจสัญญาณจราจร ทางลาด และประตูจริง' }),
  candidate({ id: 'ctk-cand-literary', name: 'สวนวรรณคดี', candidateClass: 'literary_planting', basket: 'cultural_planting', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'operator-named feature placed at park-level point; exact feature pin not asserted', storyUse: 'เชื่อมการปลูกพรรณไม้กับการอ่านวรรณคดีโดยไม่แต่งว่าดอกอะไรบานวันนี้', visitorUse: 'มองจากป้าย/สิ่งที่พบจริง; ไม่รับรองฤดูกาลหรือความสมบูรณ์' }),
  candidate({ id: 'ctk-cand-flower-clock', name: 'นาฬิกาดอกไม้', candidateClass: 'seasonal_named_feature', basket: 'cultural_planting', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'operator-named feature placed at park-level point; exact feature pin not asserted', storyUse: 'ใช้เป็นคำถามเรื่องการดูแลพืชและฤดูกาล ไม่ใช่ภาพรับรอง', visitorUse: 'ตรวจของจริงและไม่เหยียบแปลงปลูกเพื่อถ่ายภาพ' }),
  candidate({ id: 'ctk-cand-clocktower', name: 'หอนาฬิกาของสวนจตุจักร', candidateClass: 'entity_disambiguated_feature', basket: 'orientation', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'operator-named park feature at park-level point; not the market clock-tower coordinate', storyUse: 'สอนให้ตรวจ entity ก่อนใช้ภาพหอนาฬิกาจากผลค้นหา', visitorUse: 'อย่าใช้ภาพหอนาฬิกาตลาดจตุจักรแทนสวน' }),
  candidate({ id: 'ctk-cand-asean', name: 'ประติมากรรมอาเซียน', candidateClass: 'named_public_art', basket: 'public_art', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'operator-named feature placed at park-level point; exact sculpture pin not asserted', storyUse: 'เพิ่มชั้นศิลปะสาธารณะโดยไม่สร้างคำอธิบายความหมายที่ไม่มีแหล่ง', visitorUse: 'ไม่ปีนหรือจัดฉากรบกวนผู้ใช้พื้นที่' }),
  candidate({ id: 'ctk-cand-pond', name: 'สระน้ำและสนามหญ้า', candidateClass: 'rest_and_water_feature', basket: 'rest', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'operator-named features at park-level point; no bank/surface pin asserted', storyUse: 'ใช้พื้นที่พักเป็นส่วนของชีวิตประจำวัน ไม่ใช่ฉากกิจกรรมที่ต้องแน่น', visitorUse: 'ตรวจป้าย ขอบน้ำ พื้นผิว และจุดนั่ง; ไม่รับรองความปลอดภัยริมสระ' }),
  candidate({ id: 'ctk-cand-rules', name: 'กติกาพื้นที่ร่วมกัน', candidateClass: 'shared_space_protocol', basket: 'care', sourceIds: ['ctk-src-greener', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'park-level point used for an operator-rule decision, not a signboard coordinate', storyUse: 'ทำให้ข้อห้ามเป็นส่วนของคุณภาพสวน: พื้นที่ร่วมกันอยู่ได้เพราะทุกคนลดบางอย่าง', visitorUse: 'ทำตามป้ายล่าสุด โดยเฉพาะสัตว์เลี้ยง จักรยาน โดรน การขาย และควัน' }),
  candidate({ id: 'ctk-cand-toilet', name: 'จุดตรวจห้องน้ำ', candidateClass: 'facility_verification', basket: 'comfort', sourceIds: ['ctk-src-greener', 'ctk-src-toilet-news', 'ctk-src-wd-park'], lat: 13.808056, lon: 100.555556, coordinateSource: 'park-level facility lead; exact toilet entrance is deliberately not pinned', storyUse: 'วางความต่างระหว่าง “มีในรายการ” กับ “เปิดใช้ได้วันนี้” ไว้ข้างกัน', visitorUse: 'ตรวจป้ายและสภาพจริงก่อนพึ่งเป็นจุดหลักของทริป' }),
]

const ctkSelected = ['ctk-cand-bts', 'ctk-cand-park-point', 'ctk-cand-interior-photo', 'ctk-cand-fountain', 'ctk-cand-mrt']
const ctkSmallThings = [
  { claimId: 'ctk-claim-ordinary-use', class: 'ordinary_use', text: 'คำกริยาหลักของสวนคือเดิน วิ่ง พัก และถ่ายธรรมชาติ' },
  { claimId: 'ctk-claim-literary', class: 'cultural_planting', text: 'สวนวรรณคดีทำให้การปลูกต้นไม้สัมพันธ์กับการอ่าน' },
  { claimId: 'ctk-claim-rules', class: 'shared_space_rule', text: 'การห้ามซื้อขาย จักรยาน และโดรนบอกว่าสวนเลือกวิธีอยู่ร่วมกันแบบใด' },
  { claimId: 'ctk-claim-confusion', class: 'entity_cue', text: 'ภาพสวนข้างกันถูกเรียกผิดได้แม้ในกระทู้ชื่อสวนจตุจักร' },
  { claimId: 'ctk-claim-fountain', class: 'time_layer', text: 'น้ำพุมีภาพจากปี 2549 แต่การเปิดน้ำวันนี้ยังเป็นคำถาม' },
  { claimId: 'ctk-claim-shade', class: 'microclimate_tension', text: 'คนหนึ่งเจอแดด อีกคนเจอร่ม—ประสบการณ์ขึ้นกับจุดและเวลา' },
  { claimId: 'ctk-claim-toilet', class: 'facility_currentness', text: 'มีห้องน้ำในรายการไม่เท่ากับทุกจุดเปิดใช้งาน' },
  { claimId: 'ctk-claim-image', class: 'dated_visual', text: 'ภาพปี 2566 มีจุดกล้อง แต่ไม่รับรองต้นไม้หรือความเงียบวันนี้' },
]

const ctkPrewriting = makePrewriting({
  prefix: 'ctk',
  placeTruth: { oneSentence: 'สวนจตุจักรมีคุณค่าจากการใช้ซ้ำธรรมดา การปลูกที่มีชั้นวรรณคดี และกติกาที่ช่วยให้พื้นที่ร่วมกันทำงาน', strongestDetail: 'รายการห้ามซื้อขาย จักรยาน และโดรนทำให้เห็นว่าสวนไม่ได้เป็นพื้นที่ว่างที่ทำอะไรก็ได้', counterTruth: 'ความใกล้ตลาดและสวนข้างเคียงทำให้ภาพกับเรื่องสับสนง่ายกว่าที่คิด', localAgency: 'คนที่วิ่ง พัก ดูแลต้นไม้ ทำความสะอาด และใช้สวนประจำมาก่อนการจัดฉากให้ผู้มาเยือน' },
  readerContract: { primaryAudience: 'คนที่มี 60–120 นาทีและอยากพักหรือเดินโดยเข้าใจว่าสวนนี้ต่างจากสวนข้างเคียงอย่างไร', secondaryAudience: 'คนวิ่ง ผู้เดินช้า และผู้ดูแลเด็ก/ผู้สูงอายุที่ต้องตรวจแดด ห้องน้ำ และทางกลับ', decisionPromise: 'บอกตัวตน กติกา แกนสังเกต และทางตัดทริปโดยไม่สัญญาร่มเงาหรือความเงียบ', misfit: 'ไม่เหมาะกับคนที่ต้องการขี่จักรยาน พาสัตว์เลี้ยง บินโดรน หรือเก็บสามสวนเป็นที่เดียว' },
  routeSpine: { thesis: 'เข้าจากด้านสถานี เลือกดูการใช้สวนซ้ำและพรรณไม้ผ่านคำถามวรรณคดี แล้วจบด้วยวัตถุมีเวลาอย่างน้ำพุก่อนกลับทางรถไฟฟ้าที่เหมาะกว่า', selectedCandidateIds: ctkSelected, arrivalLogic: 'ตรวจทางออกและทางข้ามจาก BTS หรือ MRT จริง ไม่ใช้ระยะใกล้บนแผนที่เป็นคำรับรอง', returnLogic: 'ใช้สถานีอีกระบบเป็นทางกลับทางเลือกหรือออกประตูเดิมเมื่ออากาศและพื้นผิวไม่เหมาะ', mainFriction: 'ทางข้าม ความร้อน ฝน ห้องน้ำ และความสับสนกับสวนข้างเคียงยังต้องตรวจหน้างาน' },
  smallTrueThings: ctkSmallThings,
  storySpines: [
    { thesis: 'เล่าสวนจตุจักรผ่านการใช้ซ้ำธรรมดา สวนวรรณคดี และกติกาที่ทำให้พื้นที่ร่วมกันอยู่ได้', supportingClaimIds: ['ctk-claim-ordinary-use', 'ctk-claim-literary', 'ctk-claim-rules', 'ctk-claim-practical'], status: 'selected', score: 98, decisionRationale: 'เฉพาะสวน มีประโยชน์ต่อการตัดสินใจ และไม่พึ่งรายการสถานที่ข้างเคียง' },
    { thesis: 'ตามเวลาของสวนจากภาพน้ำพุปี 2549 ถึงภาพภายในปี 2566 แล้วถามว่าสิ่งใดเปลี่ยนตามการดูแล', supportingClaimIds: ['ctk-claim-fountain', 'ctk-claim-image', 'ctk-claim-toilet'], status: 'alternate', score: 90, decisionRationale: 'มีเสน่ห์และเวลา แต่เสี่ยงให้สื่อภาพนำเกินประสบการณ์สวนปัจจุบัน' },
    { thesis: 'ใช้ความสับสนของสามสวนเป็นบทเรียนว่าชื่อ รูป และกิจกรรมต้องตรวจถึงระดับสถานที่', supportingClaimIds: ['ctk-claim-confusion', 'ctk-claim-literary', 'ctk-claim-rules'], status: 'alternate', score: 87, decisionRationale: 'มีประโยชน์ต่อ entity truth แต่ควรเป็นชั้นประกอบ ไม่ใช่บุคลิกทั้งหน้า' },
    { thesis: 'สร้างแผนตามสภาพอากาศโดยยอมรับว่าความร่มกับแดดแปรตามจุดและเวลา', supportingClaimIds: ['ctk-claim-shade', 'ctk-claim-arrival', 'ctk-claim-toilet'], status: 'alternate', score: 82, decisionRationale: 'ช่วยวางแผน แต่ต้องใช้ UGC อย่างมีขอบเขตและสำรวจเพิ่ม' },
    { thesis: 'รวมตลาดจตุจักร สวนวชิรเบญจทัศ และสวนสมเด็จพระนางเจ้าสิริกิติ์ฯ เป็นทริปสวนจตุจักรหนึ่งหน้า', supportingClaimIds: ['ctk-claim-confusion', 'ctk-claim-rules'], status: 'rejected_wrong_entity', score: 4, decisionRationale: 'ทำลายตัวตน กติกา และความจริงทางภาพของสวนแต่ละแห่ง' },
  ],
})

const ctkChapters = [
  { chapterId: 'ctk-repeat', kicker: 'สวนที่ไม่ต้องมีอีเวนต์', title: 'เริ่มจากคำกริยาธรรมดา', body: 'เดิน วิ่ง พัก และถ่ายธรรมชาติทำให้สวนมีความหมายได้โดยไม่ต้องเติมร้านหรือแลนด์มาร์กจากรอบข้าง', sourceIds: ['ctk-src-greener', 'ctk-src-bma-park'], respectNote: 'หลีกทางคนออกกำลังและไม่จัดฉากกีดขวางทาง' },
  { chapterId: 'ctk-literary', kicker: 'การปลูกที่มีชั้นภาษา', title: 'สวนวรรณคดีเป็นคำถาม ไม่ใช่คำรับรองดอกไม้', body: 'ใช้ชื่อพรรณไม้ ป้าย และสิ่งที่เห็นจริงเชื่อมกับวรรณคดี แต่อย่าแต่งว่าดอกไม้บานหรือสัตว์ปรากฏในวันที่มา', sourceIds: ['ctk-src-greener'], respectNote: 'ไม่ลงแปลงปลูกและไม่จับหรือให้อาหารสัตว์' },
  { chapterId: 'ctk-rules', kicker: 'ความสงบมีผู้ช่วยสร้าง', title: 'อ่านกติกาเป็นโครงสร้างของพื้นที่ร่วมกัน', body: 'การงดจักรยาน สัตว์เลี้ยง โดรน ควัน แอลกอฮอล์ และการขายทำให้เห็นว่าประสบการณ์สวนเกิดจากการลดกิจกรรมบางอย่าง', sourceIds: ['ctk-src-greener'], respectNote: 'ป้ายล่าสุดมาก่อนบทความ และกติกาใช้กับผู้มาเยือนทุกคน' },
]

const ctkModules = makeNormalModules({
  scopeNote: 'หน้านี้พูดถึงสวนจตุจักรเท่านั้น ไม่รวมตลาดจตุจักร สวนสมเด็จพระนางเจ้าสิริกิติ์ฯ หรือสวนวชิรเบญจทัศ แม้จะอยู่ใกล้กัน',
  truthStatement: 'สวนจตุจักรไม่ต้องแข่งขันด้วยรายการจุดเที่ยว; การเดิน วิ่ง พัก สวนวรรณคดี และกติกาเข้มพอจะเล่าว่าพื้นที่สาธารณะธรรมดาทำงานอย่างไร',
  quickAnswer: 'เหมาะกับคนมี 60–120 นาทีที่อยากเดินหรือพักและพร้อมทำตามกติกา; ไม่เหมาะกับผู้ต้องการขี่จักรยาน พาสัตว์เลี้ยง บินโดรน หรือคาดหวังร่มเงาและความเงียบทั่วสวน',
  goodFor: 'คนเดิน คนวิ่ง ผู้พักระหว่างทาง และคนที่สนใจพรรณไม้กับศิลปะสาธารณะโดยไม่ต้องเก็บจุดให้ครบ',
  lessIdealFor: 'ผู้ต้องการกิจกรรมที่กติกาห้าม หรือผู้ที่ต้องการคำรับรองทางไร้ขั้น ห้องน้ำ ร่มเงา และสภาพอากาศทุกช่วง',
  recommendedDuration: 'เผื่อ 60–120 นาที และพร้อมตัดสั้นเมื่อแดด ฝน พื้นผิว หรือห้องน้ำไม่เหมาะ',
  mainFriction: 'สถานีอยู่ใกล้แต่ทางออกและทางข้ามยังไม่รับรอง; ร่มเงา ห้องน้ำ และความหนาแน่นแปรตามจุดกับเวลา',
  headline: 'สวนที่น่าจำจากสิ่งที่คนทำซ้ำ ไม่ใช่สิ่งที่ต้องเก็บให้ครบ',
  pullLine: 'สวนวรรณคดีหนึ่งชื่อและรายการข้อห้ามหนึ่งชุด บอกเรื่องเมืองได้มากกว่าการยืมตลาดหรือสวนข้าง ๆ มาเติม',
  paragraphs: [
    'สวนจตุจักรไม่จำเป็นต้องยืมความคึกคักจากตลาดหรือสวนข้างเคียงมาสร้างตัวตน คำกริยาธรรมดาอย่างเดิน วิ่ง พัก และถ่ายธรรมชาติบอกพอแล้วว่าพื้นที่นี้มีคุณค่าอย่างไรสำหรับคนที่กลับมาใช้ซ้ำ และทำไมจังหวะของผู้ใช้ประจำควรมาก่อนการจัดฉากของผู้มาเยือน',
    'ลองอ่านสวนวรรณคดี นาฬิกาดอกไม้ ประติมากรรม และสนามหญ้าเป็นองค์ประกอบที่ต้องดูจากของจริง ไม่ใช่คำสัญญาว่าดอกไม้บานหรือมีร่มเงาทั่วแห่ง กติกาเรื่องจักรยาน สัตว์เลี้ยง โดรน ควัน แอลกอฮอล์ และการขายก็ช่วยอธิบายว่าความสงบของพื้นที่ร่วมกันเกิดจากการลดกิจกรรมบางอย่าง',
    'สถานีรถไฟฟ้าอยู่ใกล้ แต่ระยะบนแผนที่ยังไม่ตอบว่าทางออก ทางข้าม และทางไร้ขั้นต่อถึงประตูใด ห้องน้ำที่อยู่ในรายการก็ต้องตรวจว่าจุดไหนใช้งานได้ในวันนั้น วางแผนให้ตัดสั้นเมื่อแดด ฝน หรือพื้นผิวไม่เหมาะ และตรวจชื่อสวนกับภาพทุกครั้งเพื่อไม่ยืมสวนข้างเคียงมาเล่าผิดแห่ง',
  ],
  chapters: ctkChapters,
  honestNote: 'ลำดับเดินยึดจุดสวนและสถานีที่มีพิกัดตรง แต่ยังไม่มีการตรวจประตู ทางข้าม พื้นผิว แสง ฝนร้อน ห้องน้ำ และทางไร้ขั้นครบช่วง',
  aftertaste: 'หากออกจากสวนแล้วรู้ว่าความธรรมดาที่ดีต้องอาศัยทั้งคนใช้ คนดูแล และกติกา คุณก็เข้าใจสวนนี้มากกว่าภาพถ่ายหนึ่งใบแล้ว',
  routeTitle: '60–120 นาทีจากสถานี สู่การใช้ซ้ำ สวนวรรณคดี และกติกา',
  mapNote: 'สถานีกับจุดภาพมีพิกัดตรง แต่ประตูและทางข้ามต้องยืนยันจากป้ายและสภาพจริง',
  arrival: 'เลือก BTS หมอชิตหรือ MRT สวนจตุจักรตามเส้นกลับ แล้วตรวจทางออก ลิฟต์ ทางข้าม และประตู',
  timing: 'หลีกช่วงแดดหรือฝนที่ร่างกายรับไม่ไหว และไม่ผูกแผนกับดอกไม้ สัตว์ หรืออีเวนต์ที่ยังไม่ยืนยัน',
  friction: 'แดด ฝน พื้นผิว ห้องน้ำ และความสับสนกับสวนข้างเคียงทำให้แผนต้องเรียบและตัดได้',
  selectedCandidates: ctkSelected,
  candidates: ctkCandidates,
  claims: ctkClaims,
  comfort: ['พกน้ำและวางทางกลับก่อนเดินลึกเข้าไป', 'ตรวจห้องน้ำ จุดพัก ร่มเงา พื้นผิว และทางไร้ขั้นจากของจริง'],
  etiquette: ['ทำตามข้อห้ามเรื่องสัตว์เลี้ยง จักรยาน โดรน ควัน แอลกอฮอล์ และการขาย', 'หลีกทางคนวิ่งและคนใช้สวนประจำ', 'ไม่ถ่ายบุคคลระยะใกล้โดยไม่มีความยินยอม'],
  faqs: [{ q: 'สวนนี้ขี่จักรยานได้ไหม?', a: 'หน้าผู้ดูแลระบุจักรยานในรายการห้าม ให้ตรวจป้ายล่าสุดและอย่ายืมข้อมูลจากสวนวชิรเบญจทัศ' }, { q: 'สวนร่มไหม?', a: 'รีวิวสองคนให้ประสบการณ์ต่างกัน จึงควรวางแผนตามแดดจริงและไม่คาดหวังร่มเงาทั่วสวน' }, { q: 'หอนาฬิกาในภาพค้นหาคือของสวนหรือของตลาด?', a: 'หน้าผู้ดูแลระบุหอนาฬิกาของสวน แต่ผลค้นหามักปนกับตลาด ต้องตรวจแหล่งและจุดภาพทุกครั้ง' }, { q: 'ภาพนำพร้อมหรือยัง?', a: 'มีภาพชื่อสวนตรง สิทธิ์ CC BY 4.0 และจุดกล้องชัด แต่ยังพักไว้จนผ่าน crop ความเป็นส่วนตัว และการตรวจว่าไม่ทำให้เข้าใจผิดเรื่องฤดูหรือสภาพปัจจุบัน' }],
})

specs.push({
  normal: true,
  locale: { id: ctkId, rank: 16, slug: 'suan-chatuchak', nameTh: 'สวนจตุจักร', nameEn: 'Suan Chatuchak' },
  aliases: ['Chatuchak Park', 'สวนจตุจักร'],
  semanticFeature: 'Chatuchak Park as a distinct municipal public park centred on ordinary repeat use, literary planting and shared-space rules',
  sameNameConfusions: ['Chatuchak Park is not Chatuchak Market.', 'Chatuchak Park is distinct from Queen Sirikit Park and Wachirabenchathat Park.', 'A park clock tower result must not be substituted with the market clock tower.'],
  entityStatus: 'resolved_exact_park_with_adjacent_park_and_media_confusion_caps',
  entityEvidence: ['ctk-src-greener', 'ctk-src-bma-park', 'ctk-src-wd-park'],
  sources: ctkSources,
  ...makeReceiptBundle({
    localeId: ctkId,
    sources: ctkSources,
    candidates: ctkCandidates,
    claims: ctkClaims,
    receipts: [
      platformReceipt({ label: 'สวนจตุจักร Chatuchak Park', platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No stable per-result Google Maps receipt was preserved; exact park/station points and operator identity are used, with no map-review claim.' }),
      platformReceipt({ label: 'สวนจตุจักร Chatuchak Park', platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Wongnai result was preserved; no restaurant or park-rating claim is made.' }),
      platformReceipt({ label: 'Chatuchak Park', platform: 'Michelin', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Michelin result was preserved; no Michelin claim is made.' }),
      platformReceipt({ label: 'สวนจตุจักร official', platform: 'Facebook', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No clearly governed park-specific page added authority beyond municipal/operator pages.' }),
      platformReceipt({ label: 'สวนจตุจักร official', platform: 'Instagram', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No clearly governed park-specific page added authority beyond municipal/operator pages.' }),
      platformReceipt({ label: 'สวนจตุจักร official', platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: 'No clearly governed park-specific page added authority beyond municipal/operator pages.' }),
      platformReceipt({ label: 'สวนจตุจักร Chatuchak Park', platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'not_attempted_with_reason', outcome: 'No exact canonical video page was preserved; no video-derived park condition is reconstructed.' }),
    ],
  }),
  candidates: ctkCandidates,
  claims: ctkClaims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'ctk-conflict-park-identity', topic: 'photos and activities conflated with adjacent parks', positions: [{ sourceIds: ['ctk-src-reddit'], statement: '2026 commenters identify some posted photos as Queen Sirikit or Wachirabenchathat Park.' }, { sourceIds: ['ctk-src-greener', 'ctk-src-commons-park'], statement: 'Operator page and exact geotagged file support Chatuchak Park-specific content.' }], resolution: 'Use only exact park sources/files; reject adjacent-park imagery and cycling claims.', status: 'resolved_by_exact_entity' }, { conflictId: 'ctk-conflict-shade', topic: 'shade as a universal condition', positions: [{ sourceIds: ['ctk-src-tripadvisor'], statement: 'One 2025 reviewer reports exposure; another reports finding shade.' }], resolution: 'Attribute the variation and withhold any universal shade/heat promise.', status: 'resolved_by_attribution_and_variability' }],
  media: [media({ id: 'ctk-media-park', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AChatuchak_Park_%28I%29.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Chatuchak_Park_%28I%29.jpg?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org', role: 'ordinary_park_use_visual_candidate', creator: 'Supanut Arunoprayote', licenseName: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', attribution: 'Chatuchak Park (I) — Supanut Arunoprayote — CC BY 4.0', width: 5922, height: 3948, boundaryRelation: 'camera_inside_reference_geometry', locationMatch: 'exact Chatuchak Park file and in-area camera point', privacyRisk: 'low_people_not_primary_but_final_crop_review_required', caption: 'สวนจตุจักรในภาพวันที่ 27 พฤษภาคม 2566; ภาพไม่รับรองร่มเงา พรรณไม้ ความเงียบ หรือสภาพวันนี้', altText: 'ภาพแนวนอนภายในสวนจตุจักร ถ่ายเดือนพฤษภาคม 2566' })],
  prewriting: ctkPrewriting,
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'ENTRANCE_AND_STATION_EXIT_NOT_FIELD_VERIFIED', 'TOILET_AND_STEP_FREE_CURRENTNESS_PENDING', 'MICROCLIMATE_NOT_UNIVERSAL', 'MEDIA_FINAL_REVIEW_PENDING'],
  documentedDowngrades: ['adjacent parks excluded', 'no cycling/pet/drone permission', 'no universal shade, wildlife, flowers or quiet promise', 'toilet currentness open', 'media withheld'],
  unresolvedGaps: ['exact entrances and station exits', 'crossings and step-free continuity', 'toilet operation and accessible stall', 'lighting, heat/rain shelter and seating', 'seasonal planting/current events', 'final media crop/privacy/story-fit approval'],
  saturationReason: 'Municipal operator/history/hours, dated news, UGC, review, structured-point and exact media pages were reopened and linked; remaining plan-changing gaps require live operator checks and physical observation, and no channel-exhaustion claim is made.',
  boundaryIssues: ['The versioned reference geometry contains the park story and exact points but has no administrative, legal, cadastral or consensus meaning.', 'Adjacent parks and the market are excluded even when search results or photos conflate them.'],
  mediaNote: 'One exact rights-confirmed Chatuchak Park image is withheld; category-only and wrong-park imagery are excluded.',
  reviewNotes: [...commonReviewNotes, 'Keep ordinary repeat use and park rules ahead of nearby attractions.', 'Never merge adjacent parks or market imagery.', 'Do not promise shade, wildlife, flowers, quiet, toilets or universal access.', 'Treat the park clock tower and market clock tower as separate entities.'],
  public: {
    primaryAudienceTh: ['คนไทยและนักเดินทางอิสระที่มี 60–120 นาทีและอยากใช้สวนธรรมดาอย่างเข้าใจ', 'คนเดิน คนวิ่ง ผู้เดินช้า และผู้ดูแลผู้สูงอายุที่พร้อมตรวจแดด ห้องน้ำ และทางกลับ'],
    mappedClaimIds: ctkClaims.map((row) => row.claimId),
    routeCandidateIds: ctkSelected,
    modules: ctkModules,
    limitationsTh: ['หน้านี้ไม่รวมตลาดจตุจักร สวนสมเด็จพระนางเจ้าสิริกิติ์ฯ หรือสวนวชิรเบญจทัศ', 'ยังไม่รับรองทางออกสถานี ทางข้าม ทางไร้ขั้น หรือห้องน้ำที่เปิดใช้งาน', 'ร่มเงา พรรณไม้ สัตว์ ความเงียบ และความหนาแน่นแปรตามจุดกับเวลา', 'ทำตามกติกาปัจจุบันของผู้ดูแล', 'ภาพยังไม่แสดงผลจนผ่านการทบทวนโดยมนุษย์', 'ฉบับนี้ยังไม่อนุญาตเผยแพร่หรือทำดัชนี'],
    quality: quality({ confidence: 'medium_high', strengthsTh: ['ตัวตนสวนแยกจากตลาดและสวนข้างเคียงชัด', 'แกนเรื่อง grounded ในการใช้ซ้ำ สวนวรรณคดี และกติกา', 'UGC ใช้เป็น counter-signal ไม่เป็นความจริงทั่วไป'], gaps: [{ code: 'arrival_path', severity: 'high', status: 'open', descriptionTh: 'ทางออกสถานี ประตู และทางข้ามยังไม่ตรวจ', riskTh: 'ระยะใกล้บนแผนที่อาจไม่ใช่ทางปลอดภัยหรือไร้ขั้น', neededEvidenceTh: 'สำรวจจากชานชาลาถึงประตูสวนและทางกลับ' }, { code: 'comfort_facilities', severity: 'high', status: 'open', descriptionTh: 'ห้องน้ำ ร่มเงา ที่นั่ง แสง และพื้นผิวเปลี่ยนได้', riskTh: 'ผู้เดินช้าหรือผู้ใช้รถเข็นอาจวางแผนผิด', neededEvidenceTh: 'ตรวจหน้างานสองช่วงเวลาและยืนยันผู้ดูแล' }, { code: 'media_entity_fit', severity: 'medium', status: 'open', descriptionTh: 'พื้นที่ข้างเคียงถูกเรียกปนบ่อย', riskTh: 'ภาพผิดสวนทำลายความน่าเชื่อถือทั้งหน้า', neededEvidenceTh: 'exact-file location review และ human visual signoff' }], nextActionsTh: ['สำรวจสถานีถึงประตูและทางกลับ', 'ยืนยันสิ่งอำนวยความสะดวกกับผู้ดูแล', 'ตรวจภาพระดับไฟล์และทบทวนเรื่องกับมนุษย์'] }),
  },
})

// ---------------------------------------------------------------------------
// Bang Khun Prom — public learning, central-bank work and a separately gated palace.
// ---------------------------------------------------------------------------

const bkpId = '03125571-d073-4bb4-9ddf-96cfdc45937e'
const bkpSources = [
  source({ id: 'bkp-src-bot-overview', url: 'https://www.bot.or.th/th/our-services/bank-of-thailand-learning-center.html', title: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', publisher: 'ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'owner overview of the public learning centre, reused printing works, museum, library, archives and arrival leads', locator: 'overview sections naming the former first banknote-printing building, BOT Museum, Prince Vivadhanajaya Library, archives and recreation space', geographic: 'Bank of Thailand Learning Center beside the Chao Phraya; palace named separately', temporal: 'current owner overview as reopened; operations require same-day check', group: 'bank_of_thailand_owner', caps: ['institution_identity', 'building_reuse', 'named_public_functions', 'arrival_leads'], supports: ['former first banknote-printing building reused as learning centre', 'museum/library/archive functions'], limitations: ['does not make the palace a walk-in extension of the centre'] }),
  source({ id: 'bkp-src-botlc-service', url: 'https://www.botlc.or.th/museum/service', title: 'บริการพิพิธภัณฑ์และการเข้าชมวังบางขุนพรหม', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'operator service fields, accessibility statements and palace reservation rules', locator: 'museum service, guided-tour, accessibility and palace sections including stale suspension note', geographic: 'Learning Center museum and separately controlled Bang Khun Phrom Palace', temporal: 'page contains current fields and a stale closure sentence; newer July 2026 news controls reopening', group: 'botlc_operator_service', caps: ['service_fields_with_live_check', 'accessibility_by_facility', 'palace_rules', 'stale_conflict_record'], supports: ['museum supports', 'palace reservation/dress/photo rules', 'palace no-lift/wheelchair limitation', 'stale suspension note'], limitations: ['conflicting currentness must be resolved with dated news; museum and palace access must not be merged'] }),
  source({ id: 'bkp-src-botlc-news', url: 'https://www.botlc.or.th/news', title: 'ข่าวและกิจกรรม ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'dated operator news index for reopening and temporary changes', locator: '4 July 2026 palace reopening entry and 16 July 2026 temporary registration-point entry for 18–19 July', geographic: 'Bang Khun Phrom Palace guided visits', temporal: 'dated July 2026 entries; temporary instruction not evergreen', group: 'botlc_dated_news_2026', caps: ['dated_reopening', 'dated_temporary_change'], supports: ['guided visits resumed from July 2026', 'one weekend registration-point move'], limitations: ['not a guarantee of space or future schedule'] }),
  source({ id: 'bkp-src-botlc-museum', url: 'https://www.botlc.or.th/museum', title: 'พิพิธภัณฑ์ธนาคารแห่งประเทศไทย', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'operator museum landing and reuse/move context', locator: 'museum introduction and 2018 move into converted first banknote-printing building', geographic: 'BOT Museum at the Learning Center', temporal: 'current landing page with historical 2018 move', group: 'botlc_museum_editorial', caps: ['museum_identity', 'dated_move_and_reuse'], supports: ['museum moved in 2018', 'converted printing-works building'], limitations: ['not palace walk-in access or live hours guarantee'] }),
  source({ id: 'bkp-src-reservation', url: 'https://services.botlc.or.th/PhysicalDistancing/Register/BangKhunphromPalace', title: 'ลงทะเบียนเข้าชมวังบางขุนพรหม', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'live reservation interface presence and displayed rule links only', locator: 'date/time/capacity fields and dress/photography rule links; form not submitted', geographic: 'Bang Khun Phrom Palace tour registration', temporal: 'live form as reopened; slot availability changes', group: 'botlc_reservation_system', caps: ['reservation_required_signal', 'form_presence'], supports: ['active registration interface'], limitations: ['presence does not guarantee a desired slot; no personal data submitted or scraped'] }),
  source({ id: 'bkp-src-closure-2025', url: 'https://www.botlc.or.th/item/news/00000000470', title: 'ประกาศปิดเข้าชมวังบางขุนพรหมชั่วคราว', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'dated operator closure chronology', locator: '20 October 2025 notice and closure-through-April-2026 wording', geographic: 'Bang Khun Phrom Palace', temporal: 'dated 20 October 2025; superseded by July 2026 reopening', group: 'botlc_closure_notice_2025', caps: ['dated_closure_history'], supports: ['2025–April 2026 closure chronology'], limitations: ['not current closure authority after July 2026'] }),
  source({ id: 'bkp-src-partial-2025', url: 'https://www.botlc.or.th/item/news/00000000443', title: 'ประกาศปิดบางส่วนเพื่อซ่อมแซม', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'dated repair/partial-closure chronology', locator: '1 May 2025 notice', geographic: 'BOTLC/Bang Khun Phrom Palace service area', temporal: 'single dated 2025 notice', group: 'botlc_partial_closure_2025', caps: ['dated_repair_chronology'], supports: ['one partial-closure phase'], limitations: ['not present condition'] }),
  source({ id: 'bkp-src-bot-history', url: 'https://www.bot.or.th/th/about-us/history.html', title: 'ประวัติธนาคารแห่งประเทศไทย', publisher: 'ธนาคารแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'institutional central-bank chronology', locator: 'institutional history sections', geographic: 'Bank of Thailand institution and named premises', temporal: 'institutional history; not visitor access', group: 'bot_institutional_history', caps: ['institutional_chronology'], supports: ['central-bank work/history context'], limitations: ['not museum or palace operations'] }),
  source({ id: 'bkp-src-about', url: 'https://www.botlc.or.th/museum/about', title: 'ความเป็นมาพิพิธภัณฑ์และวังบางขุนพรหม', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'owner-attributed museum/palace history and named spaces', locator: 'museum background and named-space sections', geographic: 'BOT museum and Bang Khun Phrom Palace', temporal: 'historical account; not current opening', group: 'botlc_museum_history', caps: ['owner_attributed_history', 'named_spaces'], supports: ['museum/palace historical relationship'], limitations: ['not current access or an invitation to enter all spaces'] }),
  source({ id: 'bkp-src-sac', url: 'https://archaeology.sac.or.th/archaeology/781', title: 'วังบางขุนพรหม', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'academic_archive', grade: 'B', authority: 'archaeology/heritage record at the site-record grain', locator: 'site identity, coordinates and heritage-description fields', geographic: 'Bang Khun Phrom Palace', temporal: 'heritage record; current access governed by BOTLC', group: 'sac_bang_khun_phrom_archaeology', caps: ['heritage_context', 'site_identity'], supports: ['palace heritage context'], limitations: ['not current opening, reservation or accessibility'] }),
  source({ id: 'bkp-src-archive-story', url: 'https://www.botlc.or.th/archives/story/00000000006', title: 'กว่าจะได้วังบางขุนพรหม', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'owner-archive narrative of institutional site history', locator: 'archive story sections and cited institutional sequence', geographic: 'Bang Khun Phrom Palace and Bank of Thailand site', temporal: 'historical narrative; not current access', group: 'botlc_archive_story', caps: ['owner_archive_history'], supports: ['site-history narrative lead'], limitations: ['must remain attributed and separate from current visitor rules'] }),
  source({ id: 'bkp-src-contact', url: 'https://www.botlc.or.th/contact', title: 'ติดต่อศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', publisher: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'operator contact and arrival fields', locator: 'contact and arrival sections', geographic: 'BOT Learning Center', temporal: 'page reopened 2026-08-09; live recheck required', group: 'botlc_current_contact', caps: ['official_contact_channel', 'arrival_leads'], supports: ['current official recheck channel'], limitations: ['not a guarantee that all listed services operate'] , receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-faq', url: 'https://www.bot.or.th/th/faqs/faqs-06.html', title: 'คำถามที่พบบ่อย ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', publisher: 'ธนาคารแห่งประเทศไทย', channel: 'official_web', grade: 'A', authority: 'owner FAQ fields for general service and palace booking', locator: 'Tuesday–Sunday service wording; weekend palace slots; reserve seven days ahead fields', geographic: 'Learning Center and palace services', temporal: 'FAQ reopened 2026-08-09; volatile schedule requires same-day confirmation', group: 'bot_current_faq', caps: ['operator_faq_with_live_check'], supports: ['separate service/booking lead'], limitations: ['may conflict with other operator pages; no evergreen hour/slot promise'], receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-bma-inventory', url: 'https://webportal.bangkok.go.th/upload/user/00000354/plan/report/09.pdf', title: 'บัญชีพิพิธภัณฑ์ในกรุงเทพมหานคร', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'municipal museum inventory and published point', locator: 'BOT Learning Center entry with 13.767813/100.498438', geographic: 'BOT Learning Center museum point', temporal: 'inventory date as published; not live operations', group: 'bma_museum_inventory', caps: ['museum_identity', 'published_point'], supports: ['exact museum point cross-check'], limitations: ['point falls just beyond the selected story geometry; not legal extent or access'], category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-wd-palace', url: 'https://www.wikidata.org/wiki/Q16140705', title: 'Bang Khun Phrom Palace (Q16140705)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°46′6″N 100°30′0″E', geographic: 'palace point 13.768333/100.5', temporal: 'structured record reopened 2026-08-09', group: 'wikidata_bang_khun_phrom_palace', caps: ['place_point'], supports: ['exact palace point'], limitations: ['not history, access, opening or reservation'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-reddit', url: 'https://www.reddit.com/r/ThailandTourism/comments/1q25xux/bkk_bang_khun_phrom_palace/', title: 'BKK Bang Khun Phrom Palace?', publisher: 'Reddit user thread', channel: 'public_social_ugc', grade: 'C', authority: 'dated visitor-question counter-signal only', locator: 'question about current opening', geographic: 'Bang Khun Phrom Palace', temporal: 'dated thread; official July 2026 material controls status', group: 'reddit_palace_question', caps: ['attributed_question_only'], supports: ['confusion/currentness counter-signal'], limitations: ['not authority for opening, quality or booking'], language: 'en' }),
  source({ id: 'bkp-src-museumth', url: 'https://www.museumthailand.com/th/museum/Bank-of-Thailand-Learning-Center', title: 'Bank of Thailand Learning Center', publisher: 'Museum Thailand', channel: 'reputable_editorial', grade: 'B', authority: 'secondary museum discovery and practical lead', locator: 'museum listing fields', geographic: 'BOT Learning Center', temporal: 'listing as opened; current details controlled by BOT/BOTLC', group: 'museum_thailand_listing', caps: ['secondary_identity_lead'], supports: ['museum discovery/context'], limitations: ['not current hours, reservation or accessibility authority'] }),
  source({ id: 'bkp-src-commons-front', url: 'https://commons.wikimedia.org/wiki/File%3ABang_Khun_Phrom_Palace_2017-09-26_main_residence_front.jpg', title: 'Bang Khun Phrom Palace main residence front', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file page and camera point; full rights block still incomplete in the handoff', locator: '3264×1846; 26 September 2017; Paul_012; camera 13.768189/100.499957', geographic: 'palace facade; camera point just outside the selected story geometry', temporal: 'captured 2017', group: 'commons_palace_front_file', caps: ['dated_visual_lead', 'camera_point'], supports: ['palace facade media lead'], limitations: ['license/direct URL review incomplete; cannot be a displayed hero'], language: 'en', category: 'media_discovery' }),
  source({ id: 'bkp-src-commons-interior', url: 'https://commons.wikimedia.org/wiki/File%3ABang_Khun_Phrom_Palace_interior_%281%29.jpg', title: 'Bang Khun Phrom Palace interior (1)', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file rights and date metadata', locator: 'Kriengsak Jirasirirojanakorn; CC BY-SA 4.0; 6000×4000; 18 February 2023', geographic: 'palace interior subject; camera point not used as route evidence', temporal: 'captured 2023', group: 'commons_palace_interior_file', caps: ['media_rights', 'dated_visual_context'], supports: ['interior media lead'], limitations: ['image can falsely imply walk-in access; rejected from display'], language: 'en', category: 'media_rights' }),
  source({ id: 'bkp-src-commons-vault', url: 'https://commons.wikimedia.org/wiki/File%3AKnowledge_Vault%2C_Bank_of_Thailand_Learning_Center%2C_December_2024.jpg', title: 'Knowledge Vault, Bank of Thailand Learning Center, December 2024', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file creator, licence, dimensions, date, description and camera point', locator: 'Paul_012; CC BY-SA 4.0; 4032×3024; 21 December 2024; 13.7679/100.4979; former strong room now journal collection', geographic: 'Knowledge Vault at BOT Learning Center', temporal: 'captured 2024; rights page reopened 2026-08-09', group: 'commons_knowledge_vault_exact', caps: ['media_rights', 'camera_point', 'creator_description'], supports: ['rights-confirmed exact-place media', 'creator-described strong-room reuse'], limitations: ['description does not establish current public access'], language: 'en', category: 'media_rights', receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-commons-phra', url: 'https://commons.wikimedia.org/wiki/File%3APhra_Siam_Devadhiraj%2C_Bank_of_Thailand_Learning_Center%2C_December_2024.jpg', title: 'Phra Siam Devadhiraj, BOT Learning Center, December 2024', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file rights, dimensions and camera point', locator: 'CC BY-SA 4.0; 1920×1920; 13.767869/100.4986', geographic: 'BOT Learning Center-side exact camera point', temporal: 'captured December 2024', group: 'commons_phra_siam_exact', caps: ['media_rights', 'camera_point'], supports: ['exact camera-point visual lead'], limitations: ['not access, ritual or institutional-history authority'], language: 'en', category: 'media_rights', receiptOrigin: 'live_direct_open' }),
  source({ id: 'bkp-src-commons-rama8', url: 'https://commons.wikimedia.org/wiki/File%3ARama_VIII_Bridge_from_the_Bank_of_Thailand_Learning_Center%2C_December_2024.jpg', title: 'Rama VIII Bridge from BOT Learning Center, December 2024', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file rights, dimensions and camera point', locator: 'CC BY-SA 4.0; 3788×2526; 13.768/100.4982', geographic: 'view from BOT Learning Center-side point', temporal: 'captured December 2024', group: 'commons_rama8_view_exact', caps: ['media_rights', 'camera_point'], supports: ['river-view media/point lead'], limitations: ['not proof of public terrace access or present view condition'], language: 'en', category: 'media_rights', receiptOrigin: 'live_direct_open' }),
]

const bkpClaims = [
  claim({ id: 'bkp-claim-reuse', wording: 'ธนาคารแห่งประเทศไทยระบุว่าศูนย์การเรียนรู้ใช้ตึกโรงพิมพ์ธนบัตรแห่งแรกเดิมริมเจ้าพระยา และรวมพิพิธภัณฑ์ ห้องสมุด หอจดหมายเหตุ กับพื้นที่เรียนรู้ไว้ด้วยกัน', type: 'owner_building_reuse', support: [direct('bkp-src-bot-overview', 'building and public-functions overview'), direct('bkp-src-botlc-museum', '2018 museum move')], grain: 'bot_learning_center', cap: 'owner-stated building reuse and named functions' }),
  claim({ id: 'bkp-claim-separate', wording: 'พื้นที่สาธารณะของศูนย์การเรียนรู้กับการเข้าชมวังบางขุนพรหมเป็นคนละเงื่อนไข; การเดินเข้าอาคารหนึ่งไม่ได้ให้สิทธิ์ผ่านไปยังอีกอาคาร', type: 'access_zone_separation', risk: 'high', support: [direct('bkp-src-bot-overview', 'centre and palace named separately'), direct('bkp-src-botlc-service', 'separate palace rules'), direct('bkp-src-reservation', 'reservation interface')], grain: 'centre_vs_palace_access', cap: 'separate owner-governed access zones', freshness: 'current' }),
  claim({ id: 'bkp-claim-reopen', wording: 'ข่าวผู้ดูแลวันที่ 4 กรกฎาคม 2569 ระบุว่าการนำชมวังบางขุนพรหมกลับมาในเดือนกรกฎาคม 2569 แต่ต้องตรวจรอบและลงทะเบียนใหม่ทุกครั้ง', type: 'dated_reopening', risk: 'high', support: [direct('bkp-src-botlc-news', '4 July 2026 reopening entry'), direct('bkp-src-reservation', 'live reservation form')], grain: 'dated_palace_guided_visits', cap: 'dated reopening plus live reservation requirement; no slot guarantee', freshness: 'live_check_required' }),
  claim({ id: 'bkp-claim-conflict', wording: 'หน้าบริการยังมีข้อความเก่าว่าระงับเข้าชมเพื่อปรับปรุง ขณะที่ข่าวเดือนกรกฎาคม 2569 และแบบลงทะเบียนชี้ว่ากลับมาเปิดนำชมแล้ว; ฉบับนี้จึงยึดข่าวมีวันที่และยังเตือนให้ตรวจสด', type: 'currentness_conflict_resolution', risk: 'high', support: [direct('bkp-src-botlc-service', 'stale suspension note'), direct('bkp-src-botlc-news', '4 July 2026 dated reopening'), direct('bkp-src-reservation', 'active form')], grain: 'palace_visit_status', cap: 'dated resolution; future status remains volatile', freshness: 'current' }),
  claim({ id: 'bkp-claim-form', wording: 'การมีแบบลงทะเบียนออนไลน์แปลว่ามีช่องทางขอรอบ ไม่ได้แปลว่าวันที่ต้องการยังมีที่ และไม่ควรกรอกหรือเก็บข้อมูลบุคคลแทนผู้อ่าน', type: 'reservation_privacy_cap', risk: 'high', support: [direct('bkp-src-reservation', 'form fields and privacy-sensitive inputs')], grain: 'reservation_interface', cap: 'form presence and privacy handling only', freshness: 'live_check_required' }),
  claim({ id: 'bkp-claim-accessibility', wording: 'หน้าบริการแยกสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากวัง ซึ่งระบุว่าไม่มีลิฟต์และไม่มีบริการรถเข็น จึงห้ามรวมเป็นคำว่าเข้าถึงได้ทั้งพื้นที่', type: 'facility_specific_accessibility', risk: 'high', support: [direct('bkp-src-botlc-service', 'museum supports and palace no-lift/no-wheelchair fields')], grain: 'facility_by_facility', cap: 'operator-stated facility differences; live check required', freshness: 'current' }),
  claim({ id: 'bkp-claim-2018', wording: 'หน้าพิพิธภัณฑ์ระบุว่านิทรรศการย้ายมาอยู่ในตึกโรงพิมพ์ธนบัตรเดิมที่ปรับใช้ใหม่ใน พ.ศ. 2561 ทำให้ประวัติการเงินอ่านได้ผ่านอาคารทำงานจริง', type: 'dated_museum_reuse', support: [direct('bkp-src-botlc-museum', '2018 move and converted building')], grain: 'bot_museum_move', cap: 'operator-stated 2018 move/reuse' }),
  claim({ id: 'bkp-claim-vault', wording: 'ภาพ Knowledge Vault ของ Paul_012 ถ่ายเมื่อ 21 ธันวาคม 2567 ใช้ CC BY-SA 4.0 และคำบรรยายผู้สร้างระบุว่าห้องนิรภัยเดิมถูกใช้เก็บวารสาร แต่ภาพไม่รับรองว่านักท่องเที่ยวเข้าได้ทุกเวลา', type: 'media_small_true_thing', support: [direct('bkp-src-commons-vault', 'creator, licence, date, point and description')], grain: 'one_2024_photo_and_creator_description', cap: 'media rights and attributed reuse description; no access promise' }),
  claim({ id: 'bkp-claim-edge', wording: 'จุดอาคารและภาพที่ตรวจได้อยู่ชิดขอบเหนือของช่วงที่หน้านี้เล่า จึงต้องใช้ทางเข้าที่ผู้ดูแลประกาศและไม่ตัดผ่านพื้นที่สถาบันตามเส้นบนแผนที่', type: 'edge_access_restraint', risk: 'high', support: [direct('bkp-src-bma-inventory', 'published museum point'), direct('bkp-src-wd-palace', 'palace point'), direct('bkp-src-contact', 'official arrival/contact')], grain: 'institution_edge_relationship', cap: 'point/official-arrival synthesis; no legal extent or shortcut', freshness: 'current' }),
  claim({ id: 'bkp-claim-ugc', wording: 'คำถามใน Reddit สะท้อนว่าคนยังสับสนเรื่องการเปิดวัง แต่สถานะปัจจุบันต้องให้ข่าวและระบบของผู้ดูแลเป็นผู้ตัดสิน', type: 'attributed_ugc_counter_signal', support: [direct('bkp-src-reddit', 'visitor question', 'context_only'), direct('bkp-src-botlc-news', 'dated reopening'), direct('bkp-src-reservation', 'active form')], grain: 'one_public_question_vs_operator_status', cap: 'UGC confusion signal only; operator controls status', freshness: 'dated' }),
]

const bkpCandidates = [
  candidate({ id: 'bkp-cand-centre', name: 'ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย', candidateClass: 'public_learning_arrival', basket: 'orientation', sourceIds: ['bkp-src-bot-overview', 'bkp-src-bma-inventory', 'bkp-src-contact'], lat: 13.767813, lon: 100.498438, coordinateSource: 'BMA museum inventory published point cross-checked with owner identity', selectedAnchor: true, spilloverAllowed: true, storyUse: 'เริ่มที่ตึกทำงานเดิมซึ่งถูกเปลี่ยนให้คนทั่วไปเรียนรู้ แทนการเริ่มด้วยวังในฐานะของสวยงาม', visitorUse: 'ใช้ทางเข้าที่ผู้ดูแลระบุและตรวจวันเปิด; จุดอยู่ชิดขอบเรื่อง ไม่ใช่คำอนุญาตให้ตัดผ่านสถาบัน' }),
  candidate({ id: 'bkp-cand-vault', name: 'Knowledge Vault', candidateClass: 'reused_working_object', basket: 'material_memory', sourceIds: ['bkp-src-commons-vault', 'bkp-src-bot-overview'], lat: 13.7679, lon: 100.4979, coordinateSource: 'exact Commons camera point and creator description', selectedAnchor: true, spilloverAllowed: true, storyUse: 'ใช้ห้องนิรภัยที่กลายเป็นที่เก็บวารสารเป็นวัตถุเล็กซึ่งเชื่อมความมั่นคงทางการเงินกับการเปิดความรู้', visitorUse: 'เข้าเฉพาะพื้นที่ที่ป้ายและเจ้าหน้าที่อนุญาต; ภาพไม่รับรองเวลาเปิด' }),
  candidate({ id: 'bkp-cand-palace', name: 'วังบางขุนพรหม', candidateClass: 'reservation_only_heritage', basket: 'palace_history', sourceIds: ['bkp-src-botlc-news', 'bkp-src-reservation', 'bkp-src-wd-palace', 'bkp-src-sac'], lat: 13.768333, lon: 100.5, coordinateSource: 'Wikidata Q16140705 exact place point cross-checked with operator and SAC identity', selectedAnchor: true, spilloverAllowed: true, storyUse: 'วางวังเป็นชั้นประวัติที่เข้าถึงผ่านรอบนำชม ไม่ใช่ส่วนต่อแบบเดินเข้าเอง', visitorUse: 'มีรอบและลงทะเบียนเท่านั้น; ตรวจข่าวล่าสุด บัตรประจำตัว การแต่งกาย และกฎภาพ' }),
  candidate({ id: 'bkp-cand-phra', name: 'จุดภาพพระสยามเทวาธิราชฝั่งศูนย์การเรียนรู้', candidateClass: 'institutional_visual_pause', basket: 'ritual_symbol', sourceIds: ['bkp-src-commons-phra'], lat: 13.767869, lon: 100.4986, coordinateSource: 'exact Commons camera point', selectedAnchor: true, spilloverAllowed: true, storyUse: 'ชะลอจากประวัติเงินมาสู่สัญลักษณ์ที่อยู่ในพื้นที่สถาบัน โดยไม่คาดเดาพิธีหรือสิทธิ์เข้า', visitorUse: 'ปฏิบัติตามป้ายและไม่ใช้ภาพเป็นหลักฐานการเข้าถึง' }),
  candidate({ id: 'bkp-cand-river-view', name: 'มุมเจ้าพระยาและสะพานพระราม 8', candidateClass: 'river_relation', basket: 'city_relation', sourceIds: ['bkp-src-commons-rama8', 'bkp-src-bot-overview'], lat: 13.768, lon: 100.4982, coordinateSource: 'exact Commons camera point plus owner riverfront description', selectedAnchor: true, spilloverAllowed: true, storyUse: 'คืนตึกสถาบันเข้าสู่ภูมิทัศน์เจ้าพระยาโดยไม่ทำให้วิวเป็นเรื่องทั้งหมด', visitorUse: 'ตรวจว่ามุมมองและพื้นที่พักเปิดจริง; ไม่รับรองระเบียงหรือเส้นริมแม่น้ำ' }),
  candidate({ id: 'bkp-cand-museum', name: 'พิพิธภัณฑ์ธนาคารแห่งประเทศไทย', candidateClass: 'public_museum', basket: 'learning', sourceIds: ['bkp-src-botlc-museum', 'bkp-src-bma-inventory'], lat: 13.767813, lon: 100.498438, coordinateSource: 'BMA inventory point for the Learning Center museum', spilloverAllowed: true, storyUse: 'อ่านการย้ายพิพิธภัณฑ์ปี 2561 เป็นการเปลี่ยนอาคารทำงานให้เป็นพื้นที่สาธารณะ', visitorUse: 'ตรวจเวลาและนิทรรศการปัจจุบัน; อย่านำเงื่อนไขพิพิธภัณฑ์ไปใช้กับวัง' }),
  candidate({ id: 'bkp-cand-library', name: 'ห้องสมุดพระองค์เจ้าวิวัฒนไชย', candidateClass: 'public_learning_function', basket: 'learning', sourceIds: ['bkp-src-bot-overview', 'bkp-src-botlc-service'], lat: 13.767813, lon: 100.498438, coordinateSource: 'owner-named function at the BMA-published centre point; not a room-door coordinate', spilloverAllowed: true, storyUse: 'ทำให้สถานที่ไม่จบที่พิพิธภัณฑ์ แต่เห็นการใช้งานเพื่ออ่านและค้นคว้า', visitorUse: 'ตรวจเวลาห้องสมุดแยกจากพิพิธภัณฑ์และวัง' }),
  candidate({ id: 'bkp-cand-archive', name: 'หอจดหมายเหตุธนาคารแห่งประเทศไทย', candidateClass: 'institutional_archive', basket: 'institutional_memory', sourceIds: ['bkp-src-bot-overview', 'bkp-src-archive-story'], lat: 13.767813, lon: 100.498438, coordinateSource: 'owner-named function at centre point; no public threshold coordinate asserted', spilloverAllowed: true, storyUse: 'ชี้ว่าประวัติสถาบันเกิดจากการเก็บเอกสาร ไม่ใช่คำเล่าลอย ๆ', visitorUse: 'ไม่รับรองการเข้าคลังหรือเอกสารเฉพาะ; ใช้เฉพาะบริการสาธารณะที่ประกาศ' }),
  candidate({ id: 'bkp-cand-reservation', name: 'จุดตัดสินใจก่อนจองวัง', candidateClass: 'reservation_decision', basket: 'access', sourceIds: ['bkp-src-reservation', 'bkp-src-botlc-news'], lat: 13.768333, lon: 100.5, coordinateSource: 'palace place point used for a booking decision, not a queue/gate coordinate', spilloverAllowed: true, storyUse: 'ทำให้การจองเป็นส่วนหนึ่งของเรื่อง: วังยังมีผู้ดูแลและความจุ ไม่ใช่ของที่เปิดรอเสมอ', visitorUse: 'ผู้อ่านกรอกข้อมูลของตนเองบนระบบทางการ; ห้ามตัวแทนเก็บข้อมูลส่วนบุคคล' }),
  candidate({ id: 'bkp-cand-access-split', name: 'ชั้นข้อมูลการเข้าถึงแยกตามอาคาร', candidateClass: 'accessibility_decision', basket: 'access', sourceIds: ['bkp-src-botlc-service'], lat: 13.767813, lon: 100.498438, coordinateSource: 'centre point used for facility-by-facility planning; not a ramp coordinate', spilloverAllowed: true, storyUse: 'หยุดคำว่าเข้าถึงได้ทั้งพื้นที่ แล้วแยกพิพิธภัณฑ์ออกจากวัง', visitorUse: 'ผู้ใช้รถเข็นหรือผู้ขึ้นบันไดยากต้องยืนยันแต่ละอาคารก่อนมา' }),
  candidate({ id: 'bkp-cand-front-photo', name: 'จุดกล้องภาพหน้าวัง พ.ศ. 2560', candidateClass: 'rejected_media_view', basket: 'media_caution', sourceIds: ['bkp-src-commons-front'], lat: 13.768189, lon: 100.499957, coordinateSource: 'exact Commons camera point', spilloverAllowed: true, storyUse: 'ใช้เป็นบทเรียนว่าภาพหน้าวังอาจบดบังเงื่อนไขการจองและอยู่ถัดจากช่วงเรื่อง', visitorUse: 'ไม่แสดงจนสิทธิ์ direct URL บริบท และการจัดวางผ่านครบ' }),
  candidate({ id: 'bkp-cand-interior-photo', name: 'ภาพภายในวัง พ.ศ. 2566', candidateClass: 'access_misleading_media', basket: 'media_caution', sourceIds: ['bkp-src-commons-interior', 'bkp-src-wd-palace'], lat: 13.768333, lon: 100.5, coordinateSource: 'palace subject point only; camera coordinate not used', spilloverAllowed: true, storyUse: 'ทดสอบว่าภาพภายในทำให้คนเข้าใจผิดว่าเดินเข้าได้หรือไม่', visitorUse: 'ไม่แสดงเป็นภาพนำ; รอบนำชมและข้อห้ามต้องอยู่ติดภาพหากใช้ภายหลัง' }),
]

const bkpSelected = ['bkp-cand-centre', 'bkp-cand-vault', 'bkp-cand-palace', 'bkp-cand-phra', 'bkp-cand-river-view']
const bkpSmallThings = [
  { claimId: 'bkp-claim-reuse', class: 'building_reuse', text: 'โรงพิมพ์ธนบัตรแห่งแรกเดิมถูกใช้เป็นศูนย์การเรียนรู้' },
  { claimId: 'bkp-claim-vault', class: 'small_object', text: 'ห้องนิรภัยเดิมกลายเป็นที่เก็บวารสารในคำบรรยายภาพปี 2567' },
  { claimId: 'bkp-claim-2018', class: 'time_layer', text: 'พิพิธภัณฑ์ย้ายเข้าอาคารปรับใช้ใหม่ในปี 2561' },
  { claimId: 'bkp-claim-separate', class: 'threshold', text: 'ประตูศูนย์การเรียนรู้ไม่ใช่สิทธิ์ผ่านต่อไปยังวัง' },
  { claimId: 'bkp-claim-conflict', class: 'currentness', text: 'ข้อความระงับเก่ายังอยู่ข้างข่าวเปิดใหม่ที่มีวันที่' },
  { claimId: 'bkp-claim-accessibility', class: 'access_tension', text: 'สิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ไม่โอนไปเป็นคุณสมบัติของวัง' },
  { claimId: 'bkp-claim-form', class: 'privacy_cue', text: 'แบบจองมีข้อมูลส่วนบุคคล จึงไม่ควรถูกเก็บแทนผู้อ่าน' },
  { claimId: 'bkp-claim-edge', class: 'city_relation', text: 'จุดอาคารอยู่ชิดขอบเรื่องและต้องเข้าจากทางที่ผู้ดูแลประกาศ' },
]

const bkpPrewriting = makePrewriting({
  prefix: 'bkp',
  placeTruth: { oneSentence: 'บางขุนพรหมเปิดให้เห็นว่าพื้นที่ของธนาคารกลางสามารถเปลี่ยนจากวังและอาคารพิมพ์เงินเป็นพื้นที่เรียนรู้ได้ โดยยังรักษาประตูและเงื่อนไขของแต่ละอาคาร', strongestDetail: 'ห้องนิรภัยเดิมที่ถูกอธิบายว่าใช้เก็บวารสารทำให้การเปลี่ยนหน้าที่จับต้องได้', counterTruth: 'การเปิดศูนย์การเรียนรู้ไม่ได้ทำให้วังเป็นพื้นที่เดินเข้า และภาพภายในไม่ได้พิสูจน์สิทธิ์เข้าถึง', localAgency: 'คนทำงาน ผู้ดูแลเอกสาร ผู้เข้าร่วมรอบ และระบบความปลอดภัยมาก่อนความสะดวกของผู้มาเยือน' },
  readerContract: { primaryAudience: 'คนสนใจเมือง สถาปัตยกรรม และประวัติการเงินที่มี 2–3 ชั่วโมงและพร้อมจองวังแยกหากต้องการ', secondaryAudience: 'ผู้ใช้รถเข็นหรือผู้เดินช้าที่ต้องวางแผนแต่ละอาคาร', decisionPromise: 'แยกสิ่งที่เข้าได้ทั่วไป สิ่งที่ต้องจอง และสิ่งที่ยังต้องตรวจสด', misfit: 'ไม่เหมาะกับผู้คาดหวังเดินเข้าวังทันทีหรือใช้คำว่าเข้าถึงได้กับทั้งพื้นที่' },
  routeSpine: { thesis: 'เริ่มที่ตึกโรงพิมพ์ธนบัตรเดิม อ่านห้องนิรภัยที่กลายเป็นที่เก็บความรู้ แล้วมองวังผ่านเงื่อนไขการจองแทนการพยายามผ่านประตู', selectedCandidateIds: bkpSelected, arrivalLogic: 'เข้าจากทางที่ศูนย์การเรียนรู้ประกาศและตรวจบริการวันนั้น; วังเป็นตัวเลือกแยกที่ต้องมีรอบยืนยัน', returnLogic: 'จบที่ศูนย์การเรียนรู้หรือริมพื้นที่สาธารณะที่เปิด; หากไม่มีรอบวังให้เรื่องจบได้โดยไม่เสียแกน', mainFriction: 'ข้อมูลปัจจุบันขัดกันบางหน้า รอบวังจำกัด และการเข้าถึงต่างกันระหว่างอาคาร' },
  smallTrueThings: bkpSmallThings,
  storySpines: [
    { thesis: 'ตามการเปลี่ยนหน้าที่จากวังและตึกโรงพิมพ์ธนบัตรสู่ศูนย์การเรียนรู้ โดยให้ Knowledge Vault เป็นวัตถุที่เชื่อมงานรักษาความมั่นคงกับการเปิดความรู้', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-2018', 'bkp-claim-vault', 'bkp-claim-separate'], status: 'selected', score: 98, decisionRationale: 'เฉพาะสถานที่ มีวัตถุจริง และอธิบายทั้งความหมายกับการตัดสินใจเรื่องประตู' },
    { thesis: 'เล่าวังบางขุนพรหมผ่านลำดับปิด ซ่อม และเปิดรอบใหม่ เพื่อให้วันที่ทำงานแทนคำว่าเปิดอยู่', supportingClaimIds: ['bkp-claim-reopen', 'bkp-claim-conflict', 'bkp-claim-form'], status: 'alternate', score: 91, decisionRationale: 'มีประโยชน์ต่อการวางแผนสูง แต่หากนำอาจทำให้เรื่องกลายเป็นบันทึกสถานะ' },
    { thesis: 'ใช้ความต่างของสิ่งช่วยการเข้าถึงระหว่างพิพิธภัณฑ์กับวังเป็นแกนของความรับผิดชอบในการวางแผน', supportingClaimIds: ['bkp-claim-accessibility', 'bkp-claim-separate'], status: 'alternate', score: 86, decisionRationale: 'สำคัญต่อ ICP บางกลุ่ม แต่ต้องอยู่ในเรื่องใหญ่เรื่องประตูและหน้าที่' },
    { thesis: 'อ่านริมเจ้าพระยาเป็นฉากหลังของสถาบันการเงินที่เปลี่ยนอาคารทำงานให้เป็นพื้นที่สาธารณะ', supportingClaimIds: ['bkp-claim-reuse', 'bkp-claim-edge'], status: 'alternate', score: 80, decisionRationale: 'ช่วยวางเมือง แต่หลักฐานทางเข้าริมน้ำและพื้นที่พักยังไม่พอเป็นแกนหลัก' },
    { thesis: 'ใช้ภาพภายในวังสวย ๆ นำ แล้วค่อยใส่เงื่อนไขการจองไว้ท้ายหน้า', supportingClaimIds: ['bkp-claim-separate', 'bkp-claim-reopen', 'bkp-claim-form'], status: 'rejected_access_misleading', score: 8, decisionRationale: 'ภาพจะสร้างความคาดหวังเดินเข้าและทำให้ข้อจำกัดสำคัญมาช้าเกินไป' },
  ],
})

const bkpChapters = [
  { chapterId: 'bkp-print', kicker: 'อาคารทำงานที่เปิดความรู้', title: 'เริ่มจากสิ่งที่ตึกเคยทำ', body: 'โรงพิมพ์ธนบัตรเดิมทำให้ประวัติการเงินไม่ใช่แค่สิ่งในตู้ แต่ผูกกับสถาปัตยกรรมของงานที่เคยเกิดขึ้นจริง', sourceIds: ['bkp-src-bot-overview', 'bkp-src-botlc-museum'], respectNote: 'พื้นที่สถาบันยังมีการทำงานและความปลอดภัย; ใช้เฉพาะทางสาธารณะที่ประกาศ' },
  { chapterId: 'bkp-vault', kicker: 'วัตถุเล็กที่เปลี่ยนความหมาย', title: 'ห้องนิรภัยเก็บวารสาร', body: 'ห้องที่เคยปกป้องของมีค่ากลายเป็นที่เก็บสิ่งพิมพ์ ความเปลี่ยนหน้าที่นี้คือเสน่ห์ที่เฉพาะกว่าคำว่าอาคารเก่า', sourceIds: ['bkp-src-commons-vault', 'bkp-src-bot-overview'], respectNote: 'ภาพและคำบรรยายไม่ใช่คำรับรองว่าเข้าห้องได้; ทำตามป้าย' },
  { chapterId: 'bkp-palace', kicker: 'ประตูอีกชุดหนึ่ง', title: 'วังกลับมาเปิดเป็นรอบ ไม่ใช่เดินเข้าได้เสมอ', body: 'ข่าวมีวันที่และระบบจองควบคุมสถานะปัจจุบัน ถ้าไม่มีรอบ เรื่องยังสมบูรณ์ได้ที่ศูนย์การเรียนรู้โดยไม่ทดลองผ่านพื้นที่ปิด', sourceIds: ['bkp-src-botlc-news', 'bkp-src-reservation', 'bkp-src-botlc-service'], respectNote: 'ไม่เก็บข้อมูลจองแทนผู้อ่านและไม่ถ่ายในพื้นที่ที่ห้าม' },
]

const bkpModules = makeNormalModules({
  scopeNote: 'หน้านี้แยกศูนย์การเรียนรู้ พิพิธภัณฑ์ และวังบางขุนพรหมตามผู้ดูแลกับเงื่อนไขเข้าถึง แม้ทั้งหมดจะสัมพันธ์กันทางประวัติศาสตร์',
  truthStatement: 'บางขุนพรหมน่าจดจำไม่ใช่เพราะมีวังกับพิพิธภัณฑ์อยู่ข้างกัน แต่เพราะอาคารทำงานด้านเงินถูกเปิดให้เรียนรู้—ขณะที่ประตูวังยังเตือนว่าความรู้สาธารณะไม่เท่ากับสิทธิ์เข้าทุกพื้นที่',
  quickAnswer: 'เหมาะกับคนมี 2–3 ชั่วโมงที่สนใจสถาปัตยกรรม ประวัติการเงิน และการปรับใช้อาคาร; ถ้าต้องการเข้าวังต้องมีรอบจองยืนยัน และผู้ที่ต้องการทางไร้ขั้นควรตรวจแต่ละอาคารแยก',
  goodFor: 'คนที่อยากเห็นความสัมพันธ์ระหว่างวัง งานธนาคารกลาง อาคารพิมพ์เงิน และพื้นที่เรียนรู้',
  lessIdealFor: 'ผู้ที่คาดหวังเข้าวังแบบ walk-in หรือสมมติว่าสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ครอบคลุมวัง',
  recommendedDuration: 'เผื่อ 2–3 ชั่วโมงสำหรับศูนย์การเรียนรู้; รอบวังเป็นส่วนเพิ่มเฉพาะเมื่อระบบทางการยืนยัน',
  mainFriction: 'สถานะวังมีข้อความเก่าค้างในบางหน้า รอบต้องจอง และการเข้าถึงต่างกันตามอาคาร',
  headline: 'เมื่อห้องนิรภัยกลายเป็นที่เก็บวารสาร ประวัติการเงินก็ไม่จำเป็นต้องอยู่หลังกำแพงทึบ',
  pullLine: 'เสน่ห์ของบางขุนพรหมอยู่ที่การเปลี่ยนหน้าที่—และการรู้ว่าประตูไหนเปิดเพื่อเรียนรู้ ประตูไหนยังต้องขอรอบ',
  paragraphs: [
    'บางขุนพรหมไม่ควรเริ่มด้วยภาพวังสวย ๆ แต่ควรเริ่มที่อาคารโรงพิมพ์ธนบัตรแห่งแรกเดิมซึ่งถูกปรับเป็นศูนย์การเรียนรู้ พิพิธภัณฑ์ ห้องสมุด และหอจดหมายเหตุ การเปลี่ยนหน้าที่นี้ทำให้ประวัติการเงินอยู่ในสถาปัตยกรรมของงานจริง ไม่ใช่เพียงข้อความในตู้จัดแสดง',
    'Knowledge Vault ทำให้เรื่องนั้นจับต้องได้ยิ่งขึ้น เพราะคำบรรยายภาพระบุว่าห้องนิรภัยเดิมกลายเป็นที่เก็บวารสาร แต่การเห็นภาพหรือเข้าศูนย์การเรียนรู้ไม่ได้ให้สิทธิ์ผ่านต่อไปยังวัง วังบางขุนพรหมมีรอบ กฎ และระบบลงทะเบียนแยก ซึ่งผู้อ่านต้องตรวจและกรอกข้อมูลของตนเอง',
    'บางหน้าของผู้ดูแลยังมีข้อความระงับเก่าค้างอยู่ ขณะที่ข่าวมีวันที่และแบบจองชี้ว่ากลับมาเปิดรอบแล้ว จึงควรให้ข่าวล่าสุดนำและเก็บความขัดกันไว้ข้างคำแนะนำ แผนที่ดีต้องจบได้ที่ศูนย์การเรียนรู้ แม้ไม่มีรอบวัง และต้องแยกสิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ออกจากข้อจำกัดของวังทุกครั้ง',
  ],
  chapters: bkpChapters,
  honestNote: 'เส้นนี้ยึดจุดสถาบันและจุดภาพที่ตรวจได้ แต่หลายจุดอยู่ชิดขอบช่วงเรื่อง การมาถึงและการเดินระหว่างอาคารต้องยึดทางที่ผู้ดูแลประกาศ ไม่ตัดตามเส้นตรงบนแผนที่',
  aftertaste: 'สิ่งที่ติดกลับไปอาจไม่ใช่ภาพวัง แต่เป็นความคิดว่าอาคารของอำนาจสามารถเปลี่ยนให้คนเรียนรู้ได้โดยไม่ต้องลบขอบเขตของผู้ดูแล',
  routeTitle: '2–3 ชั่วโมงจากตึกพิมพ์เงินเดิม สู่ห้องนิรภัยและประตูวังที่ต้องจอง',
  mapNote: 'จุดหลักมาจากบัญชีเมือง แหล่งโครงสร้าง และภาพที่มีพิกัด; ใช้ทางเข้าทางการเท่านั้นและไม่ตีความระยะเส้นตรงเป็นทางเดิน',
  arrival: 'เริ่มที่ศูนย์การเรียนรู้ตามช่องทางทางการ ตรวจเวลาเฉพาะบริการ แล้วใช้รอบวังเป็นตัวเลือกแยก',
  timing: 'ให้เวลาศูนย์การเรียนรู้เป็นแกน; อย่าจัดแผนให้พังหากรอบวังเต็มหรือเปลี่ยน',
  friction: 'การจอง บัตรประจำตัว การแต่งกาย การถ่ายภาพ บันได และพื้นที่สถาบันทำให้แผนต้องแยกเป็นส่วน',
  selectedCandidates: bkpSelected,
  candidates: bkpCandidates,
  claims: bkpClaims,
  comfort: ['ตรวจเวลา พื้นที่นั่ง ห้องน้ำ และสิ่งช่วยการเข้าถึงแยกตามอาคาร', 'วางแผนให้จบได้ที่ศูนย์การเรียนรู้โดยไม่พึ่งรอบวัง'],
  etiquette: ['ทำตามข้อกำหนดความปลอดภัยและการถ่ายภาพของแต่ละอาคาร', 'ไม่เก็บหรือส่งต่อข้อมูลส่วนบุคคลจากแบบจอง', 'ไม่ใช้พื้นที่ทำงานหรือทางรักษาความปลอดภัยเป็นทางลัด'],
  faqs: [{ q: 'เข้าศูนย์การเรียนรู้แล้วเดินต่อเข้าวังได้ไหม?', a: 'ไม่ได้โดยอัตโนมัติ วังเป็นรอบนำชมที่ต้องตรวจและลงทะเบียนแยก' }, { q: 'วังเปิดแล้วหรือยัง?', a: 'ข่าวผู้ดูแลวันที่ 4 กรกฎาคม 2569 ระบุว่ากลับมาเปิดรอบนำชม แต่บางหน้ายังมีข้อความเก่า จึงต้องตรวจข่าวและระบบจองล่าสุด' }, { q: 'ใช้รถเข็นได้ทั้งพื้นที่ไหม?', a: 'ไม่ควรรวมกัน หน้าบริการแยกสิ่งช่วยในพิพิธภัณฑ์ออกจากวังซึ่งระบุข้อจำกัดเรื่องลิฟต์และรถเข็น' }, { q: 'ภาพห้องนิรภัยพร้อมเป็นภาพนำไหม?', a: 'สิทธิ์และจุดถ่ายชัด แต่ยังพักไว้จนผ่านการทบทวน crop ความเป็นส่วนตัว และความเข้าใจผิดเรื่องการเข้าถึง' }],
})

specs.push({
  normal: true,
  locale: { id: bkpId, rank: 15, slug: 'bang-kun-prom', nameTh: 'บางขุนพรหม', nameEn: 'Bang Kun Prom' },
  aliases: ['บางขุนพรหม', 'Bang Khun Phrom', 'วังบางขุนพรหม', 'Bank of Thailand Learning Center'],
  semanticFeature: 'institution-centred relationship among the public learning centre, reused first banknote-printing works and separately reservation-controlled palace',
  sameNameConfusions: ['The Learning Center, BOT Museum, library, archives and palace are related but have separate service and access conditions.', 'A palace interior image must not imply walk-in access.', 'Points just north of the reference geometry are controlled edge/spillover, not grounds for redrawing it.'],
  entityStatus: 'resolved_institution_cluster_with_separate_access_zones',
  entityEvidence: ['bkp-src-bot-overview', 'bkp-src-botlc-news', 'bkp-src-bma-inventory', 'bkp-src-wd-palace'],
  sources: bkpSources,
  ...makeReceiptBundle({
    localeId: bkpId,
    sources: bkpSources,
    candidates: bkpCandidates,
    claims: bkpClaims,
    receipts: [
      platformReceipt({ label: 'บางขุนพรหม ศูนย์การเรียนรู้ ธปท.', platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No stable per-result Google Maps receipt was preserved; municipal/Wikidata/Commons points are used and no map-review claim is reconstructed.' }),
      platformReceipt({ label: 'บางขุนพรหม ศูนย์การเรียนรู้ ธปท.', platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Wongnai result was preserved; no review-platform coverage claim is made.' }),
      platformReceipt({ label: 'Bang Khun Phrom Palace', platform: 'Michelin', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Michelin result was preserved; no Michelin claim is made.' }),
      platformReceipt({ label: 'BOT Learning Center official', platform: 'Facebook', channel: 'official_social', accessOutcome: 'not_attempted_with_reason', outcome: 'The official site exposes a Facebook link, but no post was opened or needed to override the canonical 4 July 2026 news; no social-post claim is made.' }),
      platformReceipt({ label: 'BOT Learning Center official', platform: 'Instagram', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No exact canonically opened governed Instagram page added evidence beyond owner pages.' }),
      platformReceipt({ label: 'BOT Learning Center official', platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: 'No exact canonically opened governed TikTok page added evidence beyond owner pages.' }),
      platformReceipt({ label: 'BOT Learning Center official', platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'not_attempted_with_reason', outcome: 'The official site exposes a YouTube link, but no exact video page was opened or used; no video claim is reconstructed.' }),
    ],
  }),
  candidates: bkpCandidates,
  claims: bkpClaims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'bkp-conflict-palace-status', topic: 'palace suspension text versus July 2026 reopening', positions: [{ sourceIds: ['bkp-src-botlc-service'], statement: 'Service page retains a suspension-for-renovation note.' }, { sourceIds: ['bkp-src-botlc-news', 'bkp-src-reservation'], statement: 'Dated 4 July 2026 news and an active reservation form indicate resumed guided visits.' }], resolution: 'Use dated July 2026 reopening as later authority, preserve the stale conflict and require live recheck.', status: 'resolved_by_later_dated_operator_source' }, { conflictId: 'bkp-conflict-accessibility', topic: 'museum accessibility versus palace limitations', positions: [{ sourceIds: ['bkp-src-botlc-service'], statement: 'Museum support fields and palace no-lift/no-wheelchair statements refer to different facilities.' }], resolution: 'Present facility-specific facts only; never summarise the whole site as accessible.', status: 'resolved_by_facility_grain' }],
  media: [media({ id: 'bkp-media-vault', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AKnowledge_Vault%2C_Bank_of_Thailand_Learning_Center%2C_December_2024.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Knowledge_Vault%2C_Bank_of_Thailand_Learning_Center%2C_December_2024.jpg', role: 'small_true_thing_visual_candidate', creator: 'Paul_012', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Knowledge Vault, Bank of Thailand Learning Center, December 2024 — Paul_012 — CC BY-SA 4.0', width: 4032, height: 3024, boundaryRelation: 'camera_controlled_edge_spillover', locationMatch: 'exact named room at the Learning Center with geotag', privacyRisk: 'low_people_not_primary_but_final_crop_review_required', caption: 'ห้องนิรภัยเดิมในภาพเดือนธันวาคม 2567; คำบรรยายผู้สร้างระบุว่าใช้เก็บวารสาร แต่ภาพไม่รับรองการเข้าถึงวันนี้', altText: 'ภาพภายใน Knowledge Vault ของศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย เดือนธันวาคม 2567' })],
  prewriting: bkpPrewriting,
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'PALACE_LIVE_RESERVATION_REQUIRED', 'FACILITY_SPECIFIC_ACCESSIBILITY_CHECK', 'EDGE_ARRIVAL_PATH_NOT_FIELD_VERIFIED', 'MEDIA_FINAL_REVIEW_PENDING'],
  documentedDowngrades: ['no palace walk-in promise', 'stale closure conflict preserved', 'museum and palace accessibility separated', 'edge/spillover explicit', 'interior palace image rejected', 'media withheld'],
  unresolvedGaps: ['same-day service status', 'palace slot availability and rules', 'exact public arrival/return path', 'facility-by-facility step-free access, seating and toilets', 'current river-view access', 'final media crop/privacy/story-fit approval'],
  saturationReason: 'Owner, reservation, dated news, heritage, municipal inventory, structured-point, UGC, museum-directory and exact media pages were reopened and linked; remaining plan-changing gaps require live operator confirmation and physical observation, and no channel-exhaustion claim is made.',
  boundaryIssues: ['Several institution points are controlled spillover just north of the versioned reference geometry; this is disclosed and does not alter or officialise the geometry.', 'Arrival must follow operator-published public access, never a straight map line or institutional shortcut.'],
  mediaNote: 'Knowledge Vault is a rights-confirmed exact-place candidate; palace facade/interior images are not selected because of incomplete rights review or access-misleading story fit.',
  reviewNotes: [...commonReviewNotes, 'Lead with public learning and building reuse, not a palace checklist.', 'Keep the center and palace as separate access zones.', 'Put the stale/current conflict beside the reopening claim.', 'No handling of reader reservation data.'],
  public: {
    primaryAudienceTh: ['คนไทยและนักเดินทางอิสระที่มี 2–3 ชั่วโมงและสนใจสถาปัตยกรรม ประวัติการเงิน และการปรับใช้อาคาร', 'ผู้ที่พร้อมจองวังแยกและตรวจการเข้าถึงรายอาคาร'],
    mappedClaimIds: bkpClaims.map((row) => row.claimId),
    routeCandidateIds: bkpSelected,
    modules: bkpModules,
    limitationsTh: ['ศูนย์การเรียนรู้กับวังมีเงื่อนไขเข้าถึงคนละชุด', 'รอบวังและสถานะบริการต้องตรวจจากข่าวกับระบบทางการล่าสุด', 'สิ่งช่วยการเข้าถึงของพิพิธภัณฑ์ไม่รับรองวัง', 'จุดสถาบันหลายจุดอยู่ชิดขอบช่วงเรื่อง ต้องเข้าตามทางทางการ', 'ภาพยังไม่แสดงผลจนผ่านการทบทวนโดยมนุษย์', 'ฉบับนี้ยังไม่อนุญาตเผยแพร่หรือทำดัชนี'],
    quality: quality({ confidence: 'medium_high', strengthsTh: ['แกนเรื่องเชื่อมวัง งานธนาคารกลาง ตึกพิมพ์เงิน และพื้นที่เรียนรู้ด้วยวัตถุเฉพาะ', 'แก้ข้อความปิดเก่าด้วยข่าวใหม่ที่มีวันที่โดยไม่ลบข้อขัดแย้ง', 'แยกการจอง ความเป็นส่วนตัว และการเข้าถึงรายอาคาร'], gaps: [{ code: 'palace_live_status', severity: 'high', status: 'open', descriptionTh: 'รอบและกฎวังเปลี่ยนได้', riskTh: 'อาจเดินทางมาโดยไม่มีรอบหรือข้อมูลเก่า', neededEvidenceTh: 'ข่าวและระบบจองในวันวางแผน' }, { code: 'facility_access', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ตรวจเส้นไร้ขั้นและจุดพักรายอาคารครบ', riskTh: 'อาจใช้คำว่ารองรับการเข้าถึงกว้างเกินจริง', neededEvidenceTh: 'คำยืนยันผู้ดูแลและสำรวจจริงรายอาคาร' }, { code: 'edge_arrival', severity: 'medium', status: 'open', descriptionTh: 'จุดหลักอยู่ชิดขอบช่วงเรื่อง', riskTh: 'เส้นตรงบนแผนที่อาจตัดผ่านพื้นที่สถาบัน', neededEvidenceTh: 'ทางเข้าทางการและการสำรวจจุดกลับ' }], nextActionsTh: ['ตรวจข่าวและรอบทางการ', 'สำรวจทางเข้ากับการเข้าถึงรายอาคาร', 'ทบทวนภาพและภาษากับมนุษย์ก่อนยกระดับ'] }),
  },
})

// ---------------------------------------------------------------------------
// Itsarapab — station as a seam between active institutions, not a Wat Arun add-on.
// ---------------------------------------------------------------------------

const itsId = '6ed7d283-8de3-4dd3-9301-a2227e3b7159'
const itsSources = [
  source({ id: 'its-src-bem', url: 'https://metro.bemplc.co.th/Line-Maps?Line=1&Station=32', title: 'สถานีอิสรภาพ BL32', publisher: 'บริษัท ทางด่วนและรถไฟฟ้ากรุงเทพ จำกัด (มหาชน)', channel: 'operator_or_owner', grade: 'A', authority: 'station identity, exit destinations and facilities stated by the rail operator', locator: 'BL32 page: Exit 1/2 destination lists, escalator, lift, ramp and boat-connection fields', geographic: 'Itsaraphap station and its exit interfaces', temporal: 'operator page as reopened; service and exit conditions require a live check', group: 'bem_blue_line_operator', caps: ['station_identity', 'operator_exit_destinations', 'station_facilities'], supports: ['Exit 1/2 destinations', 'station escalators/lifts/ramps', 'Exit 1 boat-connection lead'], limitations: ['does not certify sidewalks, crossings, pier operation or worship-site accessibility beyond the station'] }),
  source({ id: 'its-src-mrta', url: 'https://www.mrta.co.th/th/mrt-chaloem-ratchamongkhon/11050', title: 'รถไฟฟ้ามหานคร สายเฉลิมรัชมงคล', publisher: 'การรถไฟฟ้าขนส่งมวลชนแห่งประเทศไทย', channel: 'operator_or_owner', grade: 'A', authority: 'rail authority station inventory and exit relationship', locator: 'BL32 Itsaraphap entry: Exit 1 Soi 34 and Exit 2 Wat Ratchasittharam/Soi 23', geographic: 'Itsaraphap station', temporal: 'authority page as reopened; current disruption requires live check', group: 'mrta_blue_line_authority', caps: ['station_code', 'exit_relationship'], supports: ['BL32 identity', 'Exit 1 and Exit 2 relationship'], limitations: ['not current local-place opening or an end-to-end route'] }),
  source({ id: 'its-src-sac-banmon', url: 'https://wikicommunity.sac.or.th/community/519', title: 'ชุมชนวัดประดิษฐาราม (บ้านมอญ)', publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)', channel: 'community_web', grade: 'B', authority: 'institutional community record, local name, address, coordinates and attributed history', locator: 'Ban Mon name, Itsaraphap Road address, point 13.7341/100.4876 and 2023 authorship/review fields', geographic: 'documented Ban Mon/Wat Pradittharam community south-east of the selected in-area seam', temporal: 'record researched/reviewed in 2023; not current access', group: 'sac_ban_mon_record', caps: ['attributed_community_identity', 'dated_history', 'published_point'], supports: ['Ban Mon name and point', 'community-history lead'], limitations: ['point is outside the selected story area; contextual spillover only', 'not a legal extent or current rhythm'] }),
  source({ id: 'its-src-bma-history', url: 'https://webportal.bangkok.go.th/bangkokyai/page/sub/5453/%25E0%25B8%259B%25E0%25B8%25A3%25E0%25B8%25B0%25E0%25B8%25A7%25E0%25B8%25B1%25E0%25B8%2595%25E0%25B8%25B4%25E0%25B8%2584%25E0%25B8%25A7%25E0%25B8%25B2%25E0%25B8%25A1%25E0%25B9%2580%25E0%25B8%259B%25E0%25B9%2587%25E0%25B8%2599%25E0%25B8%25A1%25E0%25B8%25B2', title: 'ประวัติความเป็นมาเขตบางกอกใหญ่', publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'district-wide official history', locator: 'district history page', geographic: 'Bangkok Yai district, wider than the selected road seam', temporal: 'institutional history; not current access', group: 'bma_bangkok_yai_history', caps: ['district_history_context'], supports: ['wider district context'], limitations: ['district grain cannot be transferred automatically to every point'] }),
  source({ id: 'its-src-bma-places', url: 'https://webportal.bangkok.go.th/bangkokyai/page/sub/1460/%25E0%25B8%25AA%25E0%25B8%2596%25E0%25B8%25B2%25E0%25B8%2599%25E0%25B8%2597%25E0%25B8%25B5%25E0%25B9%2588-%25E0%25B8%25AB%25E0%25B8%2599%25E0%25B9%2588%25E0%25B8%25A7%25E0%25B8%2587%25E0%25B8%25B2%25E0%25B8%2599%25E0%25B8%2597%25E0%25B8%25B5%25E0%25B9%2588%25E0%25B8%25AA%25E0%25B8%25B3%25E0%25B8%2584%25E0%25B8%25B1%25E0%25B8%258D', title: 'สถานที่และหน่วยงานสำคัญ เขตบางกอกใหญ่', publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'district list of named institutions', locator: 'important-place index', geographic: 'Bangkok Yai district', temporal: 'district page as reopened; current entry conditions not included', group: 'bma_bangkok_yai_places', caps: ['named_institution_context'], supports: ['district institution leads'], limitations: ['not a route, opening schedule or fine-grained place relationship'] }),
  source({ id: 'its-src-bma-watratch', url: 'https://webportal.bangkok.go.th/bangkokyai/page/sub/1498/%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%AA%E0%B8%B4%E0%B8%97%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A1', title: 'วัดราชสิทธาราม', publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'official district attribution for temple identity and bounded history', locator: 'temple identity/history page', geographic: 'Wat Ratchasittharam', temporal: 'historical/institutional page; current worship access not included', group: 'bma_wat_ratchasittharam', caps: ['temple_identity', 'bounded_history'], supports: ['temple identity and history lead'], limitations: ['not current worship access, hours or photography permission'] }),
  source({ id: 'its-src-tat-wathong', url: 'https://www.thailandtravel.or.jp/wat-hong-rattanaram/', title: 'Wat Hong Rattanaram', publisher: 'Tourism Authority of Thailand, Japan Office', channel: 'official_web', grade: 'A', authority: 'official-tourism temple identity and address lead', locator: 'temple identity/address section', geographic: 'Wat Hong Rattanaram', temporal: 'page as reopened; volatile hours and phone require temple confirmation', group: 'tat_japan_wat_hong', caps: ['temple_identity', 'address_lead'], supports: ['Wat Hong identity/address'], limitations: ['not current access, ceremony schedule or end-to-end path'], language: 'ja' }),
  source({ id: 'its-src-policy', url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?ID=50520&r=site%2Fprojectview', title: 'โครงการบริการเดินทางกลับอย่างปลอดภัยบริเวณ MRT อิสรภาพ', publisher: 'กรุงเทพมหานคร', channel: 'official_web', grade: 'A', authority: 'dated municipal project-tracker signal', locator: 'project identity, location and project period fields', geographic: 'project-framed area around MRT Itsaraphap', temporal: 'dated project only; not an evergreen service', group: 'bma_policy_tracker_itsaraphap', caps: ['dated_project_signal'], supports: ['one safe-return project signal'], limitations: ['not permanent transport availability or route guarantee'] }),
  source({ id: 'its-src-bike-study', url: 'https://traffic.bangkok.go.th/project/Bike/006.pdf', title: 'การศึกษาเส้นทางเดินและจักรยานบริเวณท่าพระ–อิสรภาพ', publisher: 'สำนักการจราจรและขนส่ง กรุงเทพมหานคร', channel: 'academic_archive', grade: 'B', authority: 'municipal study recommendations and study-date conditions', locator: 'Itsaraphap corridor recommendations and mapped study conditions', geographic: 'study-defined Tha Phra/Itsaraphap corridor', temporal: 'study period only; implementation not established', group: 'bma_walk_cycle_study', caps: ['study_recommendations', 'dated_conditions'], supports: ['walking/cycling planning questions'], limitations: ['not proof proposed facilities exist today'] }),
  source({ id: 'its-src-wongnai', url: 'https://www.wongnai.com/places/mrt-itsaraphap', title: 'MRT อิสรภาพ', publisher: 'Wongnai', channel: 'review_platform', grade: 'C', authority: 'commercial discovery page and geographically broad counter-signal', locator: 'station place page and surrounding results', geographic: 'broad station surroundings', temporal: 'page as opened; listings/hours volatile', group: 'wongnai_mrt_itsaraphap', caps: ['discovery_only'], supports: ['nearby-place leads'], limitations: ['ads and broad results do not establish anchors, operation or ranking'] }),
  source({ id: 'its-src-youtube', url: 'https://www.youtube.com/watch?v=C-fHBDq0YzA', title: 'สำรวจทางออกสถานีอิสรภาพ', publisher: 'YouTube creator page', channel: 'video_ugc', grade: 'C', authority: 'older visual station-exit lead', locator: 'video page and upload context', geographic: 'creator-framed Itsaraphap station exits', temporal: 'older video; not current access evidence', group: 'youtube_itsaraphap_exit_survey', caps: ['dated_visual_lead'], supports: ['visual questions for exit verification'], limitations: ['not current facilities, sidewalks or safety'] }),
  source({ id: 'its-src-commons-station', url: 'https://commons.wikimedia.org/wiki/Category%3AItsaraphap_Station', title: 'Category:Itsaraphap Station', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media discovery category only', locator: 'category members and category description', geographic: 'Itsaraphap station', temporal: 'category as reopened; individual file metadata varies', group: 'commons_itsaraphap_station_category', caps: ['media_discovery'], supports: ['station media candidates'], limitations: ['category membership does not establish rights/location for each image'], language: 'en', category: 'media_discovery' }),
  source({ id: 'its-src-commons-road', url: 'https://commons.wikimedia.org/wiki/Category%3AThanon_Itsaraphap', title: 'Category:Thanon Itsaraphap', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'road-wide media discovery category only', locator: 'category scope and members', geographic: 'Itsaraphap Road across multiple districts', temporal: 'category as reopened', group: 'commons_itsaraphap_road_category', caps: ['media_discovery'], supports: ['road-image leads'], limitations: ['road-wide category cannot prove the selected story area'], language: 'en', category: 'media_discovery' }),
  source({ id: 'its-src-commons-wathong', url: 'https://commons.wikimedia.org/wiki/File%3AWat_Hong_Rattanaram_%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AB%E0%B8%87%E0%B8%A9%E0%B9%8C%E0%B8%A3%E0%B8%B1%E0%B8%95%E0%B8%99%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A1_%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%AF_04.jpg', title: 'File:Wat Hong Rattanaram ... 04.jpg', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'exact file creator, licence, dimensions, date and camera point', locator: 'Chainwit.; CC BY-SA 4.0; 3024×4032; 29 July 2019; 13.739228/100.488311', geographic: 'Wat Hong Rattanaram exact subject and in-area camera point', temporal: 'captured 2019; rights page reopened 2026-08-09', group: 'commons_wat_hong_exact_file', caps: ['media_rights', 'camera_point', 'dated_visual_context'], supports: ['rights-confirmed exact-place media candidate'], limitations: ['does not prove current access, condition or ceremony state'], language: 'en', category: 'media_rights' }),
  source({ id: 'its-src-commons-watratch-cat', url: 'https://commons.wikimedia.org/wiki/Category%3AWat_Ratchasittharam', title: 'Category:Wat Ratchasittharam', publisher: 'Wikimedia Commons', channel: 'media_repository', grade: 'C', authority: 'media category and approximate category point', locator: 'category coordinate approximately 13.736944/100.484514', geographic: 'Wat Ratchasittharam', temporal: 'category as reopened; exact file still required', group: 'commons_wat_ratch_category', caps: ['media_discovery', 'category_point'], supports: ['temple media lead and point cross-check'], limitations: ['not an exact reusable image or access source'], language: 'en', category: 'media_discovery' }),
  source({ id: 'its-src-wd-station', url: 'https://www.wikidata.org/wiki/Q25537502', title: 'Itsaraphap MRT station (Q25537502)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured station identity and point only', locator: '13°44′18″N 100°29′9″E; BL32; Itsaraphap Road', geographic: 'station point 13.738333/100.485833', temporal: 'structured record reopened 2026-08-09; not operations', group: 'wikidata_itsaraphap_station', caps: ['place_point', 'station_code'], supports: ['exact station point'], limitations: ['not access, history, hours or safety'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'its-src-wd-wathong', url: 'https://www.wikidata.org/wiki/Q13020879', title: 'Wat Hong Rattanaram (Q13020879)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°44′22.2″N 100°29′17.2″E', geographic: 'Wat Hong point 13.7395/100.488111', temporal: 'structured record reopened 2026-08-09', group: 'wikidata_wat_hong', caps: ['place_point'], supports: ['exact temple point'], limitations: ['not history, access, hours or worship etiquette'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
  source({ id: 'its-src-wd-watratch', url: 'https://www.wikidata.org/wiki/Q23777322', title: 'Wat Ratchasittharam (Q23777322)', publisher: 'Wikidata', channel: 'community_web', grade: 'C', authority: 'CC0 structured place point only', locator: '13°44′13″N 100°29′4″E', geographic: 'Wat Ratchasittharam point 13.736944/100.484444', temporal: 'structured record reopened 2026-08-09', group: 'wikidata_wat_ratch', caps: ['place_point'], supports: ['exact temple point'], limitations: ['not history, access, hours or worship etiquette'], language: 'en', category: 'coordinate_evidence', receiptOrigin: 'live_direct_open' }),
]

const itsClaims = [
  claim({ id: 'its-claim-exits', wording: 'BEM ระบุว่าทางออก 1 เชื่อมการค้นหาซอยอิสรภาพ 34 วัดหงส์รัตนาราม สถานีตำรวจบางกอกใหญ่ มัสยิดผดุงธรรมอิสลาม และท่าเรือเจริญพาศน์ ส่วนทางออก 2 เชื่อมซอยอิสรภาพ 23 วัดราชสิทธาราม วัดใหม่พิเรนทร์ และมัสยิดดิลฟัลลาห์', type: 'operator_exit_destinations', risk: 'medium', support: [direct('its-src-bem', 'Exit 1 and Exit 2 destination lists')], grain: 'station_exit_destination_list', cap: 'operator-listed destinations, not route continuity', freshness: 'current_live_check_required' }),
  claim({ id: 'its-claim-station-access', wording: 'BEM แสดงบันไดเลื่อน ลิฟต์ และทางลาดที่ทางออกทั้งสอง แต่ข้อมูลนี้รับรองเฉพาะสถานี ไม่ได้ยืนยันทางเท้าต่อเนื่องหรือการเข้าถึงวัดและมัสยิด', type: 'accessibility_cap', risk: 'high', support: [direct('its-src-bem', 'station facility icons and fields')], grain: 'station_facilities_only', cap: 'station only; no end-to-end step-free claim', freshness: 'current' }),
  claim({ id: 'its-claim-mrta', wording: 'รฟม. ยืนยันสถานีอิสรภาพเป็น BL32 และวางทางออก 1 ที่ซอย 34 กับทางออก 2 ใกล้วัดราชสิทธารามและซอย 23', type: 'authority_station_crosscheck', support: [direct('its-src-mrta', 'BL32 and exit list')], grain: 'station_exit_interface', cap: 'authority station/exit relationship only' }),
  claim({ id: 'its-claim-banmon', wording: 'ระเบียน ศมส. ระบุบ้านมอญที่วัดประดิษฐารามบนถนนอิสรภาพพร้อมจุดอ้างอิง แต่สถานที่นี้อยู่ถัดจากช่วงที่หน้านี้เล่า จึงใช้เป็นบริบท ไม่ใช้เป็นจุดแวะ', type: 'contextual_spillover_cap', risk: 'medium', support: [direct('its-src-sac-banmon', 'local name, address, 2023 record and published point')], grain: 'one_documented_community_point', cap: 'attributed 2023 record and contextual spillover only' }),
  claim({ id: 'its-claim-watratch', wording: 'สำนักงานเขตบางกอกใหญ่มีหน้าวัดราชสิทธารามที่ยืนยันชื่อและประวัติในกรอบของวัด แต่การเข้า พิธี และการถ่ายภาพวันนี้ยังต้องเคารพป้ายกับผู้ดูแล', type: 'temple_identity_access_cap', risk: 'medium', support: [direct('its-src-bma-watratch', 'temple identity/history page')], grain: 'wat_ratchasittharam', cap: 'identity/history only; current worship access not established' }),
  claim({ id: 'its-claim-wathong', wording: 'หน้าการท่องเที่ยวแห่งประเทศไทยยืนยันตัวตนวัดหงส์รัตนารามได้ แต่เวลาและช่องทางติดต่อที่เปลี่ยนได้ต้องตรวจจากวัดอีกครั้ง', type: 'temple_identity_freshness_cap', risk: 'medium', support: [direct('its-src-tat-wathong', 'temple identity/address')], grain: 'wat_hong_rattanaram', cap: 'identity/address lead only', freshness: 'live_check_required' }),
  claim({ id: 'its-claim-project', wording: 'โครงการเดินทางกลับอย่างปลอดภัยรอบ MRT อิสรภาพเป็นสัญญาณงานเมืองตามช่วงเวลา ไม่ใช่บริการรับส่งถาวรที่ผู้อ่านควรพึ่งโดยไม่ตรวจใหม่', type: 'dated_project_cap', risk: 'high', support: [direct('its-src-policy', 'project identity and period')], grain: 'one_municipal_project', cap: 'dated project only', freshness: 'dated' }),
  claim({ id: 'its-claim-study', wording: 'รายงานเดินและจักรยานของกรุงเทพมหานครช่วยเห็นโจทย์ทางสัญจรในแนวท่าพระ–อิสรภาพ แต่ข้อเสนอในรายงานไม่ใช่หลักฐานว่าสิ่งอำนวยความสะดวกสร้างเสร็จแล้ว', type: 'study_implementation_cap', risk: 'medium', support: [direct('its-src-bike-study', 'study recommendations')], grain: 'study_corridor', cap: 'study recommendations, not present implementation' }),
  claim({ id: 'its-claim-image', wording: 'ภาพวัดหงส์รัตนารามของ Chainwit. ถ่ายเมื่อ 29 กรกฎาคม 2562 ใช้สัญญาอนุญาต CC BY-SA 4.0 และมีจุดกล้องตรวจย้อนกลับได้ แต่ภาพยังไม่ยืนยันสภาพหรือสิทธิ์เข้าในปัจจุบัน', type: 'media_rights_and_date', support: [direct('its-src-commons-wathong', 'creator, licence, date, dimensions and camera point')], grain: 'one_2019_photo', cap: 'media rights and dated visual context only' }),
]

const itsCandidates = [
  candidate({ id: 'its-cand-station', name: 'สถานีอิสรภาพ BL32', candidateClass: 'arrival_orientation', basket: 'arrival', sourceIds: ['its-src-bem', 'its-src-mrta', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'Wikidata Q25537502 exact station point cross-checked against BEM/MRTA identity', selectedAnchor: true, storyUse: 'เริ่มจากสถานีในฐานะเครื่องมืออ่านถนนสองฝั่ง ไม่ใช่เพียงทางผ่านไปแลนด์มาร์กอื่น', visitorUse: 'ตรวจสถานะบริการและป้ายวันเดินทาง; ลิฟต์ของสถานีไม่รับรองทางต่อทั้งหมด' }),
  candidate({ id: 'its-cand-exit1', name: 'จุดตัดสินใจทางออก 1', candidateClass: 'exit_decision', basket: 'station_interface', sourceIds: ['its-src-bem', 'its-src-mrta', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'station place point; this is an in-station decision primitive, not a surveyed doorway coordinate', selectedAnchor: true, storyUse: 'อ่านรายชื่อวัด มัสยิด ตำรวจ และท่าเรือเป็นสถาบันคนละแบบก่อนเลือกว่าจะออกฝั่งใด', visitorUse: 'ใช้ป้ายจริง; ไม่รับรองทางเท้า ทางเรือ หรือทางไร้ขั้นหลังพ้นสถานี' }),
  candidate({ id: 'its-cand-exit2', name: 'จุดตัดสินใจทางออก 2', candidateClass: 'exit_decision', basket: 'station_interface', sourceIds: ['its-src-bem', 'its-src-mrta', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'station place point; this is an in-station decision primitive, not a surveyed doorway coordinate', selectedAnchor: true, storyUse: 'ใช้รายชื่อวัดราชสิทธาราม วัดใหม่พิเรนทร์ และมัสยิดดิลฟัลลาห์ตั้งคำถามเรื่องสถาบันเก่ารอบถนน', visitorUse: 'ใช้ป้ายจริงและตรวจทางข้าม; ไม่สัญญาทางเดินต่อเนื่อง' }),
  candidate({ id: 'its-cand-boat-lead', name: 'เบาะแสทางเรือจากทางออก 1', candidateClass: 'transfer_lead', basket: 'mobility', sourceIds: ['its-src-bem', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'station place point for the operator-listed transfer lead; pier threshold is not pinned', storyUse: 'ทำให้ถนนสัมพันธ์กับทางน้ำโดยไม่สมมติว่าเรือเปิดหรือทางเดินถึงท่าปลอดภัย', visitorUse: 'ตรวจผู้ให้บริการเรือ ทางถึงท่า และเที่ยวกลับแยกต่างหาก' }),
  candidate({ id: 'its-cand-wathong', name: 'วัดหงส์รัตนาราม', candidateClass: 'active_worship_institution', basket: 'worship', sourceIds: ['its-src-tat-wathong', 'its-src-wd-wathong', 'its-src-commons-wathong'], lat: 13.7395, lon: 100.488111, coordinateSource: 'Wikidata Q13020879 exact place point cross-checked with TAT identity', selectedAnchor: true, storyUse: 'ให้สถาบันศาสนาเป็นสถานที่ที่มีพิธีและผู้ดูแล ไม่ใช่ฉากประกอบสถานี', visitorUse: 'พิธีและผู้สักการะมาก่อนภาพ; ตรวจทางเข้า เวลา และการถ่ายภาพกับวัด' }),
  candidate({ id: 'its-cand-wathong-camera', name: 'จุดกล้องภาพวัดหงส์ พ.ศ. 2562', candidateClass: 'dated_media_view', basket: 'visual_question', sourceIds: ['its-src-commons-wathong'], lat: 13.739228, lon: 100.488311, coordinateSource: 'exact Commons file EXIF camera point', storyUse: 'ใช้เปรียบเทียบมุมภาพที่มีวันที่กับสิ่งที่เห็นจริง โดยไม่อ้างสภาพปัจจุบัน', visitorUse: 'งานสื่อภายในเท่านั้นจนกว่าจะผ่าน crop/privacy/story-fit review' }),
  candidate({ id: 'its-cand-watratch', name: 'วัดราชสิทธาราม', candidateClass: 'active_worship_institution', basket: 'worship', sourceIds: ['its-src-bma-watratch', 'its-src-wd-watratch', 'its-src-commons-watratch-cat'], lat: 13.736944, lon: 100.484444, coordinateSource: 'Wikidata Q23777322 exact place point cross-checked with BMA identity', selectedAnchor: true, storyUse: 'จบแกนเรื่องที่วัดอีกฝั่งเพื่อเห็นว่าถนนเชื่อมสถาบันเก่าโดยไม่ทำให้ทุกแห่งเป็นเส้นเดียวอัตโนมัติ', visitorUse: 'เคารพพิธี ป้าย และพื้นที่ปิด; ทางข้ามและทางกลับต้องตรวจจริง' }),
  candidate({ id: 'its-cand-watratch-media', name: 'จุดหมวดภาพวัดราชสิทธาราม', candidateClass: 'media_discovery_point', basket: 'visual_question', sourceIds: ['its-src-commons-watratch-cat'], lat: 13.736944, lon: 100.484514, coordinateSource: 'Commons category point; exact reusable file not yet selected', storyUse: 'ชี้ว่าภาพต้องลงถึงระดับไฟล์ ไม่ใช่ใช้หมวดภาพแทนหลักฐาน', visitorUse: 'ไม่ใช้แสดงผลจนกว่าจะเลือกไฟล์และตรวจสิทธิ์ครบ' }),
  candidate({ id: 'its-cand-banmon', name: 'บ้านมอญ/วัดประดิษฐารามในระเบียน ศมส.', candidateClass: 'contextual_community_spillover', basket: 'community_context', sourceIds: ['its-src-sac-banmon'], lat: 13.7341, lon: 100.4876, coordinateSource: 'SAC published community point', spilloverAllowed: true, storyUse: 'ใช้ทดสอบว่าถนนอิสรภาพยาวกว่าช่วงที่กำลังเล่า และไม่ควรยืมเรื่องชุมชนมาปิดช่องว่าง', visitorUse: 'บริบทเท่านั้น ไม่เป็นจุดแวะ; ความเป็นส่วนตัวและขอบเขตปัจจุบันต้องยืนยัน' }),
  candidate({ id: 'its-cand-road-seam', name: 'ถนนอิสรภาพที่จุดสถานี', candidateClass: 'urban_seam', basket: 'city_relation', sourceIds: ['its-src-wd-station', 'its-src-commons-road'], lat: 13.738333, lon: 100.485833, coordinateSource: 'exact station point on Itsaraphap Road; road-wide category is context only', storyUse: 'อ่านถนนเป็นรอยต่อของวัด มัสยิด ตำรวจ และทางน้ำ แทนการเรียงสถานที่เที่ยว', visitorUse: 'ถนนเป็นโครงข่ายสัญจรจริง; ไม่ยืนกีดขวางและตรวจทางข้าม' }),
  candidate({ id: 'its-cand-safe-return', name: 'ชั้นข้อมูลโครงการเดินทางกลับปลอดภัย', candidateClass: 'dated_project_layer', basket: 'time_layer', sourceIds: ['its-src-policy', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'project-framed station area placed at the exact station point, not a service-stop coordinate', storyUse: 'แยกโครงการตามช่วงเวลาออกจากคำรับรองบริการถาวร', visitorUse: 'อย่าพึ่งบริการโดยไม่ตรวจประกาศและผู้ให้บริการปัจจุบัน' }),
  candidate({ id: 'its-cand-bike-study', name: 'ชั้นข้อเสนอเดินและจักรยาน', candidateClass: 'study_layer', basket: 'planning_history', sourceIds: ['its-src-bike-study', 'its-src-wd-station'], lat: 13.738333, lon: 100.485833, coordinateSource: 'study corridor referenced at exact station point; not an as-built facility coordinate', storyUse: 'ชวนมองความต่างระหว่างข้อเสนอเมืองกับสิ่งที่สร้างและดูแลจริง', visitorUse: 'ไม่ใช้เป็นหลักฐานว่ามีเลน ทางลาด หรือทางเดินแล้ว' }),
]

const itsSelected = ['its-cand-station', 'its-cand-exit1', 'its-cand-exit2', 'its-cand-wathong', 'its-cand-watratch']
const itsSmallThings = [
  { claimId: 'its-claim-exits', class: 'station_sign', text: 'ป้ายทางออกหนึ่งชุดวางวัด มัสยิด ตำรวจ และท่าเรือไว้ข้างกัน' },
  { claimId: 'its-claim-station-access', class: 'access_tension', text: 'ลิฟต์ถึงทางออกไม่ได้แปลว่าทางเท้าหลังจากนั้นไร้ขั้น' },
  { claimId: 'its-claim-banmon', class: 'geographic_restraint', text: 'พิกัดบ้านมอญช่วยบอกว่าถนนยาวกว่าเรื่องที่หน้านี้ควรเล่า' },
  { claimId: 'its-claim-project', class: 'time_layer', text: 'โครงการเดินทางกลับปลอดภัยมีอายุของโครงการ ไม่ใช่สัญญาถาวร' },
  { claimId: 'its-claim-image', class: 'dated_visual', text: 'ภาพวัดหงส์มีวันและจุดกล้อง จึงไม่ควรแกล้งเป็นภาพวันนี้' },
  { claimId: 'its-claim-study', class: 'city_work', text: 'รายงานทางเดินคือข้อเสนอเมือง ไม่ใช่หลักฐานว่างานสร้างเสร็จ' },
  { claimId: 'its-claim-watratch', class: 'dignity_cue', text: 'วัดราชสิทธารามเป็นพื้นที่พิธีก่อนเป็นจุดถ่ายภาพ' },
  { claimId: 'its-claim-wathong', class: 'freshness_cue', text: 'ตัวตนวัดคงทนกว่าเวลาเปิดและช่องทางติดต่อ' },
]

const itsPrewriting = makePrewriting({
  prefix: 'its',
  placeTruth: { oneSentence: 'อิสรภาพน่าสนใจเมื่ออ่านสถานีเป็นรอยต่อระหว่างวัด มัสยิด ตำรวจ และทางน้ำ ไม่ใช่ทางต่อไปยังแลนด์มาร์กอื่น', strongestDetail: 'รายชื่อทางออกของ BEM ทำให้สถาบันคนละหน้าที่ปรากฏอยู่ในประโยคเดียว', counterTruth: 'ลิฟต์ในสถานีและข้อเสนอทางเดินไม่ได้รับรองการเดินต่อถึงทุกสถาบัน', localAgency: 'ผู้สักการะ เจ้าหน้าที่ ผู้ใช้ทาง และคนในชุมชนมาก่อนการทำ route ให้ผู้มาเยือน' },
  readerContract: { primaryAudience: 'คนที่มีราว 2–3 ชั่วโมงและอยากเข้าใจถนนเก่าฝั่งธนผ่านสถาบันที่ยังใช้งาน', secondaryAudience: 'ผู้วางแผนที่ต้องการรู้ข้อจำกัดการเดินและการเข้าพื้นที่ศาสนา', decisionPromise: 'ให้แกนเรื่อง จุดเริ่ม และจุดหยุดที่มีหลักฐาน พร้อมบอกสิ่งที่ยังต้องตรวจ', misfit: 'ไม่เหมาะกับคนที่ต้องการคำรับรองทางไร้ขั้นตลอดเส้นหรือเก็บหลายวัดให้ครบ' },
  routeSpine: { thesis: 'เริ่มจากป้ายสองทางออกของ BL32 เลือกอ่านฝั่งวัดหงส์ แล้วกลับมาข้ามเรื่องสู่ฝั่งวัดราชสิทธารามโดยให้ทางข้ามจริงเป็นผู้ตัดสิน', selectedCandidateIds: itsSelected, arrivalLogic: 'เริ่มในสถานี ใช้ป้ายปัจจุบันและเลือกเพียงหนึ่งฝั่งก่อน ไม่สัญญาว่าทางเรือหรือทางเท้าพร้อม', returnLogic: 'กลับที่สถานีหรือหยุดก่อนข้ามถ้าพื้นผิว การจราจร พิธี หรืออากาศไม่เหมาะ', mainFriction: 'ทางข้าม ทางเดินต่อจากสถานี และสิทธิ์เข้าพื้นที่ศาสนายังไม่ตรวจครบช่วง' },
  smallTrueThings: itsSmallThings,
  storySpines: [
    { thesis: 'ใช้ป้าย BL32 เป็นแผนที่ย่อของอิสรภาพ: วัด มัสยิด ตำรวจ และท่าเรือทำให้ถนนเป็นรอยต่อของสถาบันที่ยังมีหน้าที่', supportingClaimIds: ['its-claim-exits', 'its-claim-station-access', 'its-claim-watratch', 'its-claim-wathong'], status: 'selected', score: 97, decisionRationale: 'เฉพาะพื้นที่ มีหลักฐานผู้ให้บริการ และทำให้ผู้อ่านเลือกฝั่งได้โดยไม่ลดทอนสถาบันเป็นฉาก' },
    { thesis: 'เล่าอิสรภาพผ่านความต่างระหว่างลิฟต์ในสถานีกับทางเดินที่ยังไม่มีใครรับรอง', supportingClaimIds: ['its-claim-station-access', 'its-claim-study', 'its-claim-project'], status: 'alternate', score: 90, decisionRationale: 'มีประโยชน์สูงแต่แคบเกินไปเป็นแกนเดียวของสถานที่' },
    { thesis: 'ติดตามรอยต่อระหว่างถนนกับน้ำจากทางออก 1 โดยให้ท่าเรือเป็นคำถาม ไม่ใช่คำสัญญาการเดินทาง', supportingClaimIds: ['its-claim-exits', 'its-claim-project'], status: 'alternate', score: 84, decisionRationale: 'ให้ความสัมพันธ์เมืองดี แต่ยังขาดหลักฐานผู้ให้บริการเรือและทางถึงท่า' },
    { thesis: 'ใช้ภาพวัดหงส์ปี 2562 เป็นคำถามว่าภาพมีอายุอย่างไรเมื่อพิธีและทางเข้าเปลี่ยนได้', supportingClaimIds: ['its-claim-image', 'its-claim-wathong'], status: 'alternate', score: 81, decisionRationale: 'มีเสน่ห์จากวัตถุจริงและวันที่ แต่ไม่ครอบคลุมถนนทั้งช่วง' },
    { thesis: 'ยืมเรื่องบ้านมอญมาทำให้อิสรภาพดูเป็นชุมชนเดียวต่อเนื่อง', supportingClaimIds: ['its-claim-banmon', 'its-claim-exits'], status: 'rejected_scope_transfer', score: 18, decisionRationale: 'จุดบ้านมอญอยู่นอกช่วงที่เล่าและไม่ควรถูกใช้แทนสถาบันในพื้นที่' },
  ],
})

const itsChapters = [
  { chapterId: 'its-sign', kicker: 'สถานีเป็นดัชนีของถนน', title: 'อ่านรายชื่อก่อนเลือกทางออก', body: 'ป้ายของผู้ให้บริการไม่ใช่แค่คำสั่งเลี้ยว แต่เผยว่าสถาบันคนละหน้าที่อยู่รอบสถานี การเลือกหนึ่งฝั่งก่อนช่วยไม่ให้ทริปกลายเป็นรายการเก็บวัด', sourceIds: ['its-src-bem', 'its-src-mrta'], respectNote: 'อย่าตีความชื่อบนป้ายว่าเป็นคำรับรองทางเดินหรือสิทธิ์เข้า' },
  { chapterId: 'its-wathong', kicker: 'ฝั่งของการสักการะและทางน้ำ', title: 'ให้พิธีกำหนดระยะของกล้อง', body: 'ที่วัดหงส์ ให้ป้ายและผู้ดูแลกำหนดพื้นที่เข้าถึง แล้วเก็บคำถามเรื่องท่าเรือไว้จนกว่าจะตรวจผู้ให้บริการกับทางถึงท่า', sourceIds: ['its-src-tat-wathong', 'its-src-commons-wathong', 'its-src-bem'], respectNote: 'ผู้สักการะมาก่อนภาพและไม่ถ่ายบุคคลใกล้โดยไม่มีความยินยอม' },
  { chapterId: 'its-watratch', kicker: 'อีกฝั่งของถนน', title: 'ข้ามเมื่อถนนอนุญาต ไม่ใช่เมื่อแผนที่สวย', body: 'วัดราชสิทธารามทำให้เห็นว่าสถานีเปิดสู่สถาบันเก่าทั้งสองฝั่ง แต่ทางข้ามจริง พื้นผิว และพิธีควรเป็นผู้ตัดสินว่าจะเดินต่อหรือกลับ', sourceIds: ['its-src-bma-watratch', 'its-src-wd-watratch', 'its-src-bike-study'], respectNote: 'หยุดทริปได้เสมอเมื่อทางข้ามหรือพิธีไม่เหมาะ' },
]

const itsModules = makeNormalModules({
  scopeNote: 'หน้านี้เล่าเฉพาะรอยต่อรอบสถานีอิสรภาพ วัดหงส์รัตนาราม และวัดราชสิทธาราม ไม่ยืมเรื่องจากถนนอิสรภาพทั้งเส้นมาทำเป็นทริปเดียว',
  truthStatement: 'สถานีอิสรภาพมีเสน่ห์เมื่อป้ายทางออกทำให้เราเห็นถนนเป็นรอยต่อของวัด มัสยิด ตำรวจ และทางน้ำ—แต่การเดินต่อยังต้องให้ทางจริงกับพิธีเป็นผู้อนุญาต',
  quickAnswer: 'เหมาะกับคนมี 2–3 ชั่วโมงที่อยากอ่านสถาบันเก่าฝั่งธนบุรีจากสถานีเดียวและยอมเลือกเพียงบางจุด; ไม่เหมาะกับผู้ที่ต้องการทางไร้ขั้นต่อเนื่องหรือเส้นเก็บวัดหลายแห่งแบบรับรองแล้ว',
  goodFor: 'คนสนใจเมืองฝั่งธน สถาบันศาสนา และความสัมพันธ์ระหว่างราง ถนน และน้ำ',
  lessIdealFor: 'ผู้ที่ต้องการเส้นไร้ขั้นครบช่วง ทางเรือที่ยืนยันแล้ว หรือคำรับรองการเข้าวัดทุกแห่ง',
  recommendedDuration: 'เผื่อ 2–3 ชั่วโมงแบบเลือกหนึ่งฝั่งก่อน และพร้อมกลับที่สถานีหากทางข้ามหรือพิธีไม่เหมาะ',
  mainFriction: 'สถานีมีอุปกรณ์ช่วยเข้าถึง แต่ทางเท้า ทางข้าม ทางเรือ และทางเข้าพื้นที่ศาสนายังไม่รับรองต่อเนื่อง',
  headline: 'ป้ายสองทางออก เล่าเมืองได้มากกว่ารายชื่อสถานที่เที่ยว',
  pullLine: 'อิสรภาพไม่ต้องเป็นทางต่อไปวัดอรุณ; แค่หยุดอ่านว่าถนนเส้นนี้วางสถาบันอะไรไว้ข้างกันก็เริ่มเห็นเมืองอีกแบบ',
  paragraphs: [
    'อิสรภาพน่าสนใจตั้งแต่ยังไม่ออกจากสถานี เพราะป้ายสองฝั่งวางวัด มัสยิด ตำรวจ ซอย และท่าเรือไว้ข้างกัน รายชื่อนี้ทำให้สถานีเป็นภาพย่อของถนนที่มีสถาบันหลายหน้าที่ ไม่ใช่เพียงทางผ่านไปยังแลนด์มาร์กอื่น และช่วยให้ผู้อ่านเลือกเพียงหนึ่งฝั่งก่อนแทนการเก็บทุกจุด',
    'ลิฟต์ บันไดเลื่อน และทางลาดที่ผู้ให้บริการระบุจบความหมายที่สถานี ทางเท้า ทางข้าม ทางถึงท่าเรือ และทางเข้าวัดยังต้องตรวจทีละช่วง ที่วัดหงส์รัตนารามให้พิธีกับผู้ดูแลกำหนดระยะของกล้อง ส่วนวัดราชสิทธารามควรเป็นตัวเลือกอีกฝั่งเมื่อการข้ามถนนจริงเหมาะเท่านั้น',
    'เรื่องบ้านมอญช่วยเตือนว่าถนนอิสรภาพยาวกว่าช่วงที่หน้านี้เล่า จึงเก็บไว้เป็นบริบท ไม่ดึงมาเป็นจุดแวะ ภาพวัดหงส์ที่มีวันที่และจุดกล้องตรวจย้อนกลับได้ก็ยังเป็นภาพอดีต ไม่รับรองสภาพวันนี้ แผนที่ดีจึงใช้สถานีเป็นทั้งจุดเริ่มและทางกลับ และยอมตัดทริปเมื่อทาง พิธี หรืออากาศไม่เหมาะ',
  ],
  chapters: itsChapters,
  honestNote: 'ลำดับนี้เป็นร่างที่ยึดสถานีและจุดสถานที่ซึ่งมีพิกัดตรง แต่ยังไม่มีการตรวจทางเดิน ทางข้าม ทางเรือ และสิทธิ์เข้าต้นทางถึงปลายทาง',
  aftertaste: 'หากกลับออกมาพร้อมความเข้าใจว่าป้ายสถานีคือภาพย่อของสถาบันเมือง—และรู้ว่าบางระยะไม่ควรเดินต่อ—ทริปก็ทำหน้าที่แล้ว',
  routeTitle: '2–3 ชั่วโมงจากป้าย BL32 สู่สองฝั่งของอิสรภาพ',
  mapNote: 'จุดวางจากหน้าผู้ให้บริการและพิกัดสถานที่ตรง; ไม่ใช่คำรับรองพื้นผิว ทางข้าม หรือทางไร้ขั้นตลอดช่วง',
  arrival: 'เริ่มในสถานี BL32 ตรวจป้ายและสถานะลิฟต์ แล้วเลือกทางออก 1 เพื่ออ่านวัดหงส์ก่อน',
  timing: 'หลีกเลี่ยงการผูกกับช่วงพิธีหรือเวลาเปิดที่ยังไม่ยืนยัน และเก็บเวลาพอสำหรับการกลับที่สถานี',
  friction: 'ทางข้าม การจราจร พื้นผิว และพื้นที่ศาสนาทำให้แผนต้องตัดได้',
  selectedCandidates: itsSelected,
  candidates: itsCandidates,
  claims: itsClaims,
  comfort: ['พกน้ำและใช้สถานีเป็นจุดพัก/กลับ ไม่คาดหวังว่าร่มเงาหรือที่นั่งจะต่อเนื่อง', 'ผู้ใช้รถเข็นหรือเดินช้าควรตรวจลิฟต์ ทางลาด ทางข้าม และทางเข้าวัดรายช่วง'],
  etiquette: ['พิธีและผู้สักการะมาก่อนภาพ', 'มัสยิด วัด ตำรวจ และชุมชนมีหน้าที่ของตน ไม่ใช่จุดประกอบทริป', 'ไม่ใช้กล้องหรือการยืนรวมกลุ่มกีดขวางทางแคบ'],
  faqs: [{ q: 'ลิฟต์สถานีทำให้เส้นนี้เหมาะกับรถเข็นหรือไม่?', a: 'ยืนยันได้เฉพาะสิ่งอำนวยความสะดวกในสถานี ทางเท้า ทางข้าม และทางเข้าวัดยังต้องตรวจแยก' }, { q: 'ควรต่อเรือจากทางออก 1 ไหม?', a: 'BEM ระบุการเชื่อมทางเรือเป็นเบาะแส แต่ต้องตรวจผู้ให้บริการ ท่า ทางเดิน และเที่ยวกลับในวันเดินทาง' }, { q: 'บ้านมอญเป็นจุดหนึ่งในทริปนี้ไหม?', a: 'ไม่ใช่ จุดในระเบียนอยู่ถัดจากช่วงที่หน้านี้เล่าและเก็บไว้เป็นบริบทเท่านั้น' }, { q: 'มีภาพพร้อมใช้หรือยัง?', a: 'ภาพวัดหงส์มีสิทธิ์และจุดกล้องชัด แต่ยังพักไว้จนผ่านการทบทวนมุมตัด ความเป็นส่วนตัว และความเข้ากับเรื่อง' }],
})

specs.push({
  normal: true,
  locale: { id: itsId, rank: 14, slug: 'itsarapab', nameTh: 'อิสรภาพ', nameEn: 'Itsarapab' },
  aliases: ['อิสรภาพ BL32', 'Itsaraphap', 'Itsaraphap Road'],
  semanticFeature: 'station-centred seam among active religious, civic and water-linked institutions within the supplied reference geometry',
  sameNameConfusions: ['The road continues far beyond the selected station-centred story area.', 'Ban Mon/Wat Pradittharam is contextual spillover and cannot substitute for the in-area Wat Hong–Wat Ratch seam.', 'Station accessibility is not end-to-end accessibility.'],
  entityStatus: 'resolved_station_centred_story_with_route_and_worship_caps',
  entityEvidence: ['its-src-bem', 'its-src-mrta', 'its-src-wd-station', 'its-src-wd-wathong', 'its-src-wd-watratch'],
  sources: itsSources,
  ...makeReceiptBundle({
    localeId: itsId,
    sources: itsSources,
    candidates: itsCandidates,
    claims: itsClaims,
    receipts: [
      platformReceipt({ label: 'อิสรภาพ MRT', platform: 'Google Maps', channel: 'map_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No stable per-result Google Maps URL was preserved; exact Wikidata points and operator identity are used instead, with no map-review claim.' }),
      platformReceipt({ label: 'MRT อิสรภาพ', platform: 'Wongnai', channel: 'review_platform', accessOutcome: 'opened_results', results: [duplicate('https://www.wongnai.com/places/mrt-itsaraphap', 'its-src-wongnai', 'The broad station page is already retained for discovery only and contributes no second origin.')], outcome: 'The exact Wongnai place page was opened and capped to discovery/counter-signal.' }),
      platformReceipt({ label: 'อิสรภาพ วัดหงส์ วัดราชสิทธาราม', platform: 'Michelin', channel: 'review_platform', accessOutcome: 'not_attempted_with_reason', outcome: 'No canonically opened Michelin result was preserved; no Michelin claim is made.' }),
      platformReceipt({ label: 'อิสรภาพ วัดหงส์ วัดราชสิทธาราม official', platform: 'Facebook', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No canonically readable, clearly governed exact page was found.' }),
      platformReceipt({ label: 'อิสรภาพ วัดหงส์ วัดราชสิทธาราม official', platform: 'Instagram', channel: 'official_social', accessOutcome: 'no_results', outcome: 'No canonically readable, clearly governed exact page was found.' }),
      platformReceipt({ label: 'อิสรภาพ วัดหงส์ วัดราชสิทธาราม official', platform: 'TikTok', channel: 'video_ugc', accessOutcome: 'no_results', outcome: 'No canonically readable, clearly governed exact page was found.' }),
      platformReceipt({ label: 'สถานีอิสรภาพ ทางออก', platform: 'YouTube', channel: 'video_ugc', accessOutcome: 'opened_results', results: [duplicate('https://www.youtube.com/watch?v=C-fHBDq0YzA', 'its-src-youtube', 'The older exit survey is already retained as a visual lead and does not support present access.')], outcome: 'The exact station survey video was reopened and kept only as an older visual lead.' }),
    ],
  }),
  candidates: itsCandidates,
  claims: itsClaims,
  claimProjectionPolicy: 'all_publishable_claims',
  conflicts: [{ conflictId: 'its-conflict-station-vs-route-access', topic: 'station facilities versus end-to-end accessibility', positions: [{ sourceIds: ['its-src-bem'], statement: 'BEM lists escalators, lifts and ramps at both station exits.' }, { sourceIds: ['its-src-bike-study'], statement: 'The corridor evidence is a study/recommendation, not an as-built continuity record.' }], resolution: 'State station support only; withhold continuous step-free and crossing claims.', status: 'resolved_by_geographic_grain_cap' }, { conflictId: 'its-conflict-road-grain', topic: 'road-wide community context versus station-centred story', positions: [{ sourceIds: ['its-src-sac-banmon'], statement: 'Ban Mon point lies beyond the selected story area.' }, { sourceIds: ['its-src-bem', 'its-src-wd-wathong', 'its-src-wd-watratch'], statement: 'Station, Wat Hong and Wat Ratch points define the in-area seam.' }], resolution: 'Use Ban Mon as attributed contextual spillover only.', status: 'resolved_by_spatial_scope' }],
  media: [media({ id: 'its-media-wathong', sourcePageUrl: 'https://commons.wikimedia.org/wiki/File%3AWat_Hong_Rattanaram_%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AB%E0%B8%87%E0%B8%A9%E0%B9%8C%E0%B8%A3%E0%B8%B1%E0%B8%95%E0%B8%99%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A1_%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%AF_04.jpg', directImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Wat_Hong_Rattanaram_%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AB%E0%B8%87%E0%B8%A9%E0%B9%8C%E0%B8%A3%E0%B8%B1%E0%B8%95%E0%B8%99%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A1_%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%AF_04.jpg', role: 'dated_worship_place_visual_candidate', creator: 'Chainwit.', licenseName: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'Wat Hong Rattanaram ... 04.jpg — Chainwit. — CC BY-SA 4.0', width: 3024, height: 4032, boundaryRelation: 'camera_inside_reference_geometry', locationMatch: 'exact named temple subject and exact camera point', privacyRisk: 'low_people_not_primary_but_final_crop_review_required', caption: 'วัดหงส์รัตนารามในภาพปี 2562; ภาพไม่รับรองสภาพ พิธี หรือการเข้าถึงวันนี้', altText: 'ภาพแนวตั้งของวัดหงส์รัตนาราม ถ่ายเมื่อปี 2562' })],
  prewriting: itsPrewriting,
  recommendedOutputType: 'destination_page',
  failedGateCodes: ['PUBLIC_SIGNOFF_PENDING', 'END_TO_END_ACCESS_NOT_FIELD_VERIFIED', 'WORSHIP_PERMISSION_AND_ETIQUETTE_LIVE_CHECK', 'BOAT_TRANSFER_NOT_VERIFIED', 'MEDIA_FINAL_REVIEW_PENDING'],
  documentedDowngrades: ['no continuous step-free claim', 'no guaranteed boat transfer', 'Ban Mon contextual only', 'no current worship access promise', 'media withheld'],
  unresolvedGaps: ['exact exit thresholds and crossings', 'continuous clear path and ramps after station', 'current worship access and ceremony timing', 'pier operator and return service', 'shade, seating and toilets along the route', 'final media crop/privacy/story-fit approval'],
  saturationReason: 'Operator, authority, district, community, study, review, video, media and structured-point pages were reopened and linked; remaining plan-changing gaps require live operators and physical observation, and no channel-exhaustion claim is made.',
  boundaryIssues: ['The versioned reference geometry is used only to contain the station-centred story and test points; it has no administrative, legal, cadastral or consensus meaning.', 'The SAC Ban Mon point is explicit contextual spillover and not a selected anchor.'],
  mediaNote: 'One exact rights-confirmed Wat Hong image is withheld pending final crop, privacy, currentness and story-fit review; categories alone are not media authorization.',
  reviewNotes: [...commonReviewNotes, 'Do not frame this as a Wat Arun extension.', 'Keep station facilities separate from the last mile.', 'Keep Ban Mon outside the route and attribute its 2023 SAC record.', 'Put worship and local institutions before visitor convenience.'],
  public: {
    primaryAudienceTh: ['คนไทยและนักเดินทางอิสระที่มี 2–3 ชั่วโมงและสนใจเมืองฝั่งธนผ่านสถาบันที่ยังใช้งาน', 'ผู้ที่ยอมให้ทางข้าม พิธี และป้ายจริงกำหนดว่าจะเดินต่อหรือกลับ'],
    mappedClaimIds: itsClaims.map((row) => row.claimId),
    routeCandidateIds: itsSelected,
    modules: itsModules,
    limitationsTh: ['ยังไม่รับรองทางไร้ขั้นต่อเนื่อง ทางข้าม หรือทางเดินจากสถานีถึงวัด', 'ทางเรือเป็นเพียงเบาะแสจากผู้ให้บริการสถานี ต้องตรวจท่า ผู้ให้บริการ และเที่ยวกลับ', 'บ้านมอญเก็บเป็นบริบท ไม่ใช่จุดแวะ', 'ภาพยังไม่แสดงผลจนผ่านการทบทวนโดยมนุษย์', 'ฉบับนี้ยังไม่อนุญาตเผยแพร่หรือทำดัชนี'],
    quality: quality({ confidence: 'medium_high', strengthsTh: ['แกนเรื่องเริ่มจากป้ายผู้ให้บริการและพ้นจากการเป็นส่วนต่อของวัดอรุณ', 'แยกสถานี ถนน วัด ชุมชน และทางน้ำตาม grain', 'มีจุดจริงและ claim-to-source mapping ครบ'], gaps: [{ code: 'last_mile', severity: 'high', status: 'open', descriptionTh: 'ทางเท้า ทางข้าม และทางไร้ขั้นหลังสถานียังไม่ตรวจ', riskTh: 'อาจให้คำแนะนำที่ใช้ไม่ได้หรือไม่ปลอดภัย', neededEvidenceTh: 'สำรวจต้นทางถึงปลายทางพร้อมทางกลับ' }, { code: 'worship_access', severity: 'high', status: 'open', descriptionTh: 'เวลา พิธี และพื้นที่อนุญาตของวัดเปลี่ยนได้', riskTh: 'อาจรบกวนการสักการะหรือสัญญาการเข้าถึงเกินจริง', neededEvidenceTh: 'ป้ายวันเดินทางและคำยืนยันผู้ดูแล' }, { code: 'boat_transfer', severity: 'medium', status: 'open', descriptionTh: 'ยังไม่ยืนยันผู้ให้บริการและทางถึงท่า', riskTh: 'อาจทำให้แผนกลับขาดช่วง', neededEvidenceTh: 'ข้อมูลผู้ให้บริการและการสำรวจทางถึงท่า' }], nextActionsTh: ['สำรวจทางออกและทางข้าม', 'ยืนยันการเข้าวัดกับผู้ดูแล', 'ตรวจเรือและทางกลับ', 'ให้มนุษย์ทบทวนเรื่องกับภาพก่อนยกระดับ'] }),
  },
})

applyC5ReaderRemediation(specs)
