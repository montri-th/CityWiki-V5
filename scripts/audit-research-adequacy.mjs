import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const requestedLocaleIds = new Set(
  (process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length) || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
)
const explicitReportFile = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = explicitReportFile
  ? path.resolve(projectRoot, explicitReportFile)
  : path.join(
      releaseRoot,
      'qa',
      requestedLocaleIds.size ? `research-adequacy-audit-${[...requestedLocaleIds].join('-')}.json` : 'research-adequacy-audit.json',
    )
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))

const contract = await loadJson(path.join(releaseRoot, 'release-contract.json'))
const thresholds = contract.normalMicroLocaleAdequacy
const researchRoot = path.join(releaseRoot, 'research')
let localeIds = []
try {
  localeIds = (await readdir(researchRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((localeId) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(localeId))
} catch {
  localeIds = []
}

const requiredFiles = [
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
]
const issues = []
const summaries = []
const addIssue = (severity, code, localeId, detail = null) =>
  issues.push({ severity, code, localeId, detail })

for (const localeId of localeIds) {
  const localeRoot = path.join(researchRoot, localeId)
  const parsed = {}
  let complete = true
  for (const filename of requiredFiles) {
    try {
      parsed[filename] = await loadJson(path.join(localeRoot, filename))
    } catch {
      complete = false
    }
  }
  if (!complete) continue

  const log = parsed['research-log.json']
  const sourceLedger = parsed['source-ledger.json']
  const candidateLedger = parsed['candidate-ledger.json']
  const claimLedger = parsed['claim-ledger.json']
  const conflictLedger = parsed['conflict-ledger.json']
  const mediaLedger = parsed['media-ledger.json']
  const prewriting = parsed['prewriting.json']
  const qa = parsed['qa-research.json']
  const metrics = { ...(qa.metrics || {}), ...(log.metrics || {}) }
  const metric = (...names) => names.map((name) => metrics[name]).find((value) => value !== undefined)
  const sources = sourceLedger.sources || []
  const sourceById = new Map(sources.map((source) => [source.sourceId, source]))
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const outputType = qa.recommendedOutputType
  const normalDraft = ['destination_page', 'source_limited_planning_draft'].includes(outputType)
  const documentedDowngrade =
    ['entity_resolution_pack', 'field_verification_pack', 'source_limited_planning_draft'].includes(outputType) &&
    Array.isArray(qa.failedGateCodes) &&
    qa.failedGateCodes.length > 0
  const receiptVersion = log.receiptContractVersion || log.receiptContract?.schemaVersion || null
  const strictReceipt = receiptVersion === RECEIPT_CONTRACT_VERSION
  const strictReceiptRecovery = log.strictReceiptRecovery === true || log.receiptContract?.mode === 'strict_result_linked_recovery'
  if (!strictReceipt) {
    addIssue('P1', 'STRICT_RECEIPT_CONTRACT_MISSING', localeId, {
      declaredVersion: receiptVersion,
      legacyAttemptRows: attempts.length,
    })
  } else {
    const receiptResult = normalizeReceiptRounds({
      localeId,
      rounds: log.rounds || [],
      sources,
      candidates: candidateLedger.candidates || [],
      claims: claimLedger.claims || [],
    })
    for (const issue of receiptResult.issues) {
      addIssue('P0', `STRICT_RECEIPT_${issue.code}`, localeId, {
        attemptId: issue.attemptId || null,
        detail: issue.detail,
      })
    }
    if (strictReceiptRecovery && (
      log.saturation?.reached !== false ||
      log.saturation?.allAccessibleChannelsExhausted !== false
    )) {
      addIssue('P0', 'STRICT_RECEIPT_RECOVERY_FALSE_SATURATION', localeId, log.saturation || null)
    }
  }

  if ((log.rounds || []).length < contract.attemptGate.minimumExecutedRounds) {
    addIssue('P0', 'RESEARCH_ROUNDS_BELOW_MINIMUM', localeId, (log.rounds || []).length)
  }
  const attemptIds = attempts.map((attempt) => attempt.attemptId).filter(Boolean)
  if (attemptIds.length !== attempts.length || new Set(attemptIds).size !== attemptIds.length) {
    addIssue('P0', 'RESEARCH_ATTEMPT_IDS_NOT_UNIQUE', localeId)
  }
  const exactTimestampCounts = new Map()
  for (const [attemptIndex, attemptRow] of attempts.entries()) {
    for (const field of contract.attemptGate.attemptReceiptFields || []) {
      const value = attemptRow[field]
      if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) {
        addIssue('P0', 'RESEARCH_ATTEMPT_RECEIPT_INCOMPLETE', localeId, `${attemptRow.attemptId || attemptIndex}: ${field}`)
      }
    }
    for (const countField of ['resultCount', 'openedCount', 'newCandidateCount']) {
      if (!Number.isFinite(attemptRow[countField]) || attemptRow[countField] < 0) {
        addIssue('P0', 'RESEARCH_ATTEMPT_COUNT_INVALID', localeId, `${attemptRow.attemptId || attemptIndex}: ${countField}`)
      }
    }
    const executedAt = String(attemptRow.executedAt || '')
    if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(executedAt)) {
      addIssue('P0', 'RESEARCH_ATTEMPT_EXECUTION_TIME_INVALID', localeId, `${attemptRow.attemptId || attemptIndex}: ${executedAt}`)
    }
    if (executedAt.includes('T')) {
      exactTimestampCounts.set(executedAt, (exactTimestampCounts.get(executedAt) || 0) + 1)
    }
  }
  for (const [timestamp, count] of exactTimestampCounts.entries()) {
    if (count > 4) {
      addIssue('P0', 'SUSPICIOUS_REUSED_EXECUTION_TIMESTAMP', localeId, {
        timestamp,
        count,
        policy: contract.attemptGate.executionTimePrecisionPolicy,
      })
    }
  }
  if (!(log.rounds || []).some((round) => String(round.language || '').toLowerCase().includes('th'))) {
    addIssue('P0', 'THAI_RESEARCH_ROUND_MISSING', localeId)
  }
  const declaredChannels = new Set(
    Array.isArray(log.channels)
      ? log.channels.map((item) => item.channel).filter(Boolean)
      : Array.isArray(log.channels?.attempted)
        ? log.channels.attempted
        : [],
  )
  const executedChannels = new Set(attempts.map((attempt) => attempt.channel).filter(Boolean))
  for (const requiredChannel of contract.attemptGate.channels || []) {
    if (!declaredChannels.has(requiredChannel)) {
      addIssue('P0', 'REQUIRED_RESEARCH_CHANNEL_NOT_ATTEMPTED', localeId, requiredChannel)
    }
    if (!strictReceiptRecovery && !executedChannels.has(requiredChannel)) {
      addIssue('P0', 'REQUIRED_RESEARCH_CHANNEL_WITHOUT_EXECUTED_ATTEMPT', localeId, requiredChannel)
    }
  }
  const namedPlatforms = contract.attemptGate.namedDiscoveryPlatforms || {}
  for (const [platform, acceptedMentions] of Object.entries(namedPlatforms.requiredQueryPlatformGroups || {})) {
    if (
      !attempts.some((attempt) =>
        acceptedMentions.some((mention) => String(attempt.query || '').toLowerCase().includes(mention.toLowerCase())),
      )
    ) {
      addIssue('P0', 'REQUIRED_NAMED_PLATFORM_WITHOUT_ATTEMPT', localeId, platform)
    }
  }
  const socialVideoMentions = (namedPlatforms.socialVideoAcceptedMentions || []).filter((platform) =>
    attempts.some((attempt) => String(attempt.query || '').toLowerCase().includes(platform.toLowerCase())),
  )
  if (socialVideoMentions.length < (namedPlatforms.socialVideoMinimumDistinctMentions || 0)) {
    addIssue('P0', 'SOCIAL_VIDEO_PLATFORM_BREADTH_BELOW_MINIMUM', localeId, {
      found: socialVideoMentions,
      minimum: namedPlatforms.socialVideoMinimumDistinctMentions || 0,
    })
  }
  if (!attempts.some((attempt) => /^R3/i.test(attempt.attemptId || '') || /anchor/i.test(attempt.outcome || ''))) {
    const hasAnchorRound = (log.rounds || []).some((round) => /^R3/i.test(round.roundId || ''))
    if (!hasAnchorRound) addIssue('P1', 'ANCHOR_GRAPH_ROUND_MISSING', localeId)
  }

  const broadAttempts = metric('broadCandidateAttempts') ?? attempts.length
  if (broadAttempts < thresholds.broadCandidateAttemptsMin && !strictReceiptRecovery && !(log.saturation?.reached && documentedDowngrade)) {
    addIssue('P0', 'BROAD_ATTEMPTS_BELOW_MINIMUM', localeId, broadAttempts)
  }
  if (log.researchLazinessFailure !== false) {
    addIssue('P0', 'RESEARCH_LAZINESS_NOT_CLEARED', localeId, log.researchLazinessFailure)
  }
  if (!log.stopDecision || !log.saturation) addIssue('P0', 'STOP_DECISION_NOT_DOCUMENTED', localeId)

  const retainedCandidates =
    metric('retainedSupportedCandidateCount', 'retainedSupportedCandidates') ??
    candidateLedger.basketCoverage?.retainedSupportedCount ??
    (candidateLedger.candidates || []).filter((candidate) => candidate.evidenceStatus === 'supported').length
  if (retainedCandidates < thresholds.retainedSupportedCandidatesMin && !((log.saturation?.reached || strictReceiptRecovery) && documentedDowngrade)) {
    addIssue('P0', 'RETAINED_CANDIDATES_BELOW_MINIMUM', localeId, retainedCandidates)
  }
  const rawBasketCoverage = candidateLedger.basketCoverage
  const basketCount =
    metric('coveredBasketCount', 'candidateBaskets', 'baskets') ??
    (Array.isArray(rawBasketCoverage)
      ? rawBasketCoverage.length
      : rawBasketCoverage?.coveredBasketCount ?? rawBasketCoverage?.count ?? rawBasketCoverage?.baskets?.length ?? 0)
  if (basketCount < thresholds.candidateBasketsMin && !((log.saturation?.reached || strictReceiptRecovery) && documentedDowngrade)) {
    addIssue('P0', 'CANDIDATE_BASKETS_BELOW_MINIMUM', localeId, basketCount)
  }
  const selectedAnchors = (candidateLedger.candidates || []).filter((candidate) => candidate.selectedAnchor === true)
  const evidenceWithheldRoute = Boolean(
    prewriting.routeSpine?.routeWithheld === true &&
    selectedAnchors.length === 0,
  )
  if (normalDraft && !evidenceWithheldRoute && selectedAnchors.length < thresholds.selectedAnchorsMin) {
    addIssue('P0', 'SELECTED_ANCHORS_BELOW_MINIMUM', localeId, selectedAnchors.length)
  }
  if (selectedAnchors.length > thresholds.selectedAnchorsMax) {
    addIssue('P1', 'SELECTED_ANCHORS_ABOVE_MAXIMUM', localeId, selectedAnchors.length)
  }

  for (const candidate of candidateLedger.candidates || []) {
    for (const sourceId of candidate.sourceIds || []) {
      if (!sourceById.has(sourceId)) {
        addIssue('P0', 'CANDIDATE_SOURCE_MISSING', localeId, `${candidate.candidateId} -> ${sourceId}`)
      }
    }
  }

  const charmAttempts = metric('charmAttemptCount', 'charmAttempts') ?? 0
  const smallTrueThings =
    metric(
      'publishableSmallTrueThingCount',
      'smallTrueThingCount',
      'publishableSupportedCharms',
      'publishableCharmAtoms',
    ) ??
    (prewriting.smallTrueThings || []).length
  const rawCharmClasses = metric('charmClassCount', 'charmClasses', 'charmClassesAttempted')
  const charmClasses = Array.isArray(rawCharmClasses) ? rawCharmClasses.length : rawCharmClasses ?? 0
  if (normalDraft && charmAttempts < thresholds.charmAttemptsMin) {
    addIssue('P0', 'CHARM_ATTEMPTS_BELOW_MINIMUM', localeId, charmAttempts)
  }
  if (normalDraft && smallTrueThings < thresholds.publishableCharmAtomsMin) {
    addIssue('P0', 'PUBLISHABLE_CHARM_ATOMS_BELOW_MINIMUM', localeId, smallTrueThings)
  }
  if (normalDraft) {
    const charmAtoms = prewriting.smallTrueThings || []
    const charmTexts = charmAtoms.map((item) => String(item.text || '').trim()).filter(Boolean)
    if (charmAtoms.length < thresholds.publishableCharmAtomsMin) {
      addIssue('P0', 'PREWRITING_SMALL_TRUE_THINGS_BELOW_MINIMUM', localeId, charmAtoms.length)
    }
    if (charmTexts.length !== charmAtoms.length || new Set(charmTexts).size !== charmTexts.length) {
      addIssue('P0', 'PREWRITING_SMALL_TRUE_THINGS_NOT_DISTINCT', localeId)
    }
    for (const atom of charmAtoms) {
      const linkedClaim = (claimLedger.claims || []).find((item) => item.claimId === atom.claimId)
      if (!linkedClaim) {
        addIssue('P0', 'SMALL_TRUE_THING_CLAIM_MISSING', localeId, atom.claimId || atom.text)
      } else if (linkedClaim.publishable !== true) {
        addIssue('P0', 'SMALL_TRUE_THING_CLAIM_NOT_PUBLISHABLE', localeId, atom.claimId)
      }
    }

    const nonTransferable = prewriting.nonTransferableSentences || []
    const nonTransferableTexts = nonTransferable.map((item) => String(item || '').trim()).filter(Boolean)
    if (nonTransferableTexts.length < contract.readerReadyContract.nonTransferableSentencesMin) {
      addIssue('P0', 'NON_TRANSFERABLE_SENTENCES_BELOW_MINIMUM', localeId, nonTransferableTexts.length)
    }
    if (
      nonTransferableTexts.length !== nonTransferable.length ||
      new Set(nonTransferableTexts).size !== nonTransferableTexts.length
    ) {
      addIssue('P0', 'NON_TRANSFERABLE_SENTENCES_NOT_DISTINCT', localeId)
    }
  }
  if (normalDraft && charmClasses < thresholds.charmClassesMin) {
    addIssue('P0', 'CHARM_CLASSES_BELOW_MINIMUM', localeId, charmClasses)
  }
  const independentSourceGroups =
    metric('independentSourceGroupCount', 'independentOriginGroups', 'independenceGroups') ?? 0
  if (independentSourceGroups < thresholds.independentOriginGroupsMin) {
    addIssue('P0', 'INDEPENDENT_SOURCE_GROUPS_BELOW_MINIMUM', localeId, independentSourceGroups)
  }

  const planningPrimitives =
    metric('planningPrimitiveCount') ??
    (Array.isArray(prewriting.experienceInventory)
      ? prewriting.experienceInventory.length
      : prewriting.experienceInventory?.planningPrimitives?.length ??
        prewriting.experienceInventory?.experiencePrimitives?.length ??
        0)
  if (normalDraft && planningPrimitives < thresholds.usableExperiencePrimitivesMin) {
    addIssue('P0', 'PLANNING_PRIMITIVES_BELOW_MINIMUM', localeId, planningPrimitives)
  }
  if (normalDraft && (prewriting.storySpines || []).length < thresholds.competingStorySpinesMin) {
    addIssue('P0', 'STORY_SPINES_BELOW_MINIMUM', localeId, (prewriting.storySpines || []).length)
  }
  if (normalDraft && (prewriting.hookTrials || []).length < thresholds.hookTrialsMin) {
    addIssue('P0', 'HOOK_TRIALS_BELOW_MINIMUM', localeId, (prewriting.hookTrials || []).length)
  }
  if (normalDraft) {
    const storySpines = prewriting.storySpines || []
    const hookTrials = prewriting.hookTrials || []
    const spineIds = storySpines.map((item) => item.spineId).filter(Boolean)
    const spineTheses = storySpines.map((item) => String(item.thesis || item.premise || item.title || '').trim()).filter(Boolean)
    const hookIds = hookTrials.map((item) => item.hookId).filter(Boolean)
    const hookTexts = hookTrials.map((item) => String(item.text || '').trim()).filter(Boolean)
    if (spineIds.length !== storySpines.length || new Set(spineIds).size !== spineIds.length) {
      addIssue('P0', 'STORY_SPINE_IDS_NOT_UNIQUE', localeId)
    }
    if (spineTheses.length !== storySpines.length || new Set(spineTheses).size !== spineTheses.length) {
      addIssue('P0', 'STORY_SPINES_NOT_DISTINCT', localeId)
    }
    if (!storySpines.some((item) => item.status === 'selected' || item.selected === true || item.rank === 1)) {
      addIssue('P0', 'SELECTED_STORY_SPINE_MISSING', localeId)
    }
    if (!storySpines.some((item) => /reject/i.test(`${item.status || ''} ${item.trialStatus || ''}`))) {
      addIssue('P0', 'REJECTED_STORY_SPINE_MISSING', localeId)
    }
    for (const spine of storySpines) {
      const sourceRefs = spine.sourceIds || []
      const claimRefs = spine.supportingClaimIds || spine.claimIds || []
      if (sourceRefs.length === 0 && claimRefs.length === 0) {
        addIssue('P0', 'STORY_SPINE_WITHOUT_EVIDENCE_REFS', localeId, spine.spineId)
      }
      for (const sourceId of sourceRefs) {
        if (!sourceById.has(sourceId)) addIssue('P0', 'STORY_SPINE_SOURCE_MISSING', localeId, `${spine.spineId} -> ${sourceId}`)
      }
      for (const claimId of claimRefs) {
        if (!(claimLedger.claims || []).some((claim) => claim.claimId === claimId)) {
          addIssue('P0', 'STORY_SPINE_CLAIM_MISSING', localeId, `${spine.spineId} -> ${claimId}`)
        }
      }
    }
    if (hookIds.length !== hookTrials.length || new Set(hookIds).size !== hookIds.length) {
      addIssue('P0', 'HOOK_TRIAL_IDS_NOT_UNIQUE', localeId)
    }
    if (hookTexts.length !== hookTrials.length || new Set(hookTexts).size !== hookTexts.length) {
      addIssue('P0', 'HOOK_TRIALS_NOT_DISTINCT', localeId)
    }
    if (!hookTrials.some((item) => /selected|publishable/i.test(item.status || ''))) {
      addIssue('P0', 'SELECTED_HOOK_TRIAL_MISSING', localeId)
    }
    if (!hookTrials.some((item) => /reject/i.test(item.status || ''))) {
      addIssue('P0', 'REJECTED_HOOK_TRIAL_MISSING', localeId)
    }
    for (const hook of hookTrials.filter((item) => !/reject/i.test(item.status || ''))) {
      const sourceRefs = hook.sourceIds || []
      const claimRefs = hook.supportingClaimIds || hook.claimIds || []
      if (sourceRefs.length === 0 && claimRefs.length === 0) {
        addIssue('P0', 'HOOK_TRIAL_WITHOUT_EVIDENCE_REFS', localeId, hook.hookId)
      }
      for (const sourceId of sourceRefs) {
        if (!sourceById.has(sourceId)) addIssue('P0', 'HOOK_TRIAL_SOURCE_MISSING', localeId, `${hook.hookId} -> ${sourceId}`)
      }
      for (const claimId of claimRefs) {
        if (!(claimLedger.claims || []).some((claim) => claim.claimId === claimId)) {
          addIssue('P0', 'HOOK_TRIAL_CLAIM_MISSING', localeId, `${hook.hookId} -> ${claimId}`)
        }
      }
    }
  }

  const publishableClaims = (claimLedger.claims || []).filter((claim) => claim.publishable === true)
  const actualMetrics = {
    queryAttempts: attempts.length,
    openedCanonicalSources: sources.length,
    openedSources: sources.length,
    independentOriginGroups: new Set(sources.map((source) => source.independenceGroup).filter(Boolean)).size,
    independenceGroups: new Set(sources.map((source) => source.independenceGroup).filter(Boolean)).size,
    candidates: (candidateLedger.candidates || []).length,
    claims: (claimLedger.claims || []).length,
    reusableMediaCandidates: (mediaLedger.mediaAssets || []).length,
    mediaCandidates: (mediaLedger.mediaAssets || []).length,
    ...(normalDraft
      ? {
          retainedSupportedCandidates: (candidateLedger.candidates || []).filter(
            (candidate) => candidate.evidenceStatus === 'supported',
          ).length,
          baskets: new Set((candidateLedger.candidates || []).map((candidate) => candidate.basket).filter(Boolean)).size,
          candidateBaskets: new Set(
            (candidateLedger.candidates || []).map((candidate) => candidate.basket).filter(Boolean),
          ).size,
          publishableClaims: publishableClaims.length,
          storySpineCount: (prewriting.storySpines || []).length,
          charmAttempts: (prewriting.hookTrials || []).length,
          hookTrialCount: (prewriting.hookTrials || []).length,
          smallTrueThingCount: (prewriting.smallTrueThings || []).length,
          selectedAnchors: selectedAnchors.length,
        }
      : {}),
  }
  for (const [metricName, actualValue] of Object.entries(actualMetrics)) {
    if (metrics[metricName] !== undefined && metrics[metricName] !== actualValue) {
      addIssue('P0', 'RESEARCH_METRIC_ARRAY_MISMATCH', localeId, {
        metricName,
        recorded: metrics[metricName],
        actual: actualValue,
      })
    }
  }
  for (const claim of publishableClaims) {
    const supports = claim.support || []
    const supportingSources = supports.map((support) => sourceById.get(support.sourceId)).filter(Boolean)
    const actualIndependenceCount = new Set(
      supportingSources.map((source) => source.independenceGroup).filter(Boolean),
    ).size
    if (supports.length === 0) {
      addIssue('P0', 'PUBLISHABLE_CLAIM_WITHOUT_SUPPORT', localeId, claim.claimId)
    }
    for (const support of supports) {
      if (!sourceById.has(support.sourceId)) {
        addIssue('P0', 'PUBLISHABLE_CLAIM_SOURCE_MISSING', localeId, `${claim.claimId} -> ${support.sourceId}`)
      }
    }
    if (supports.some((support) => support.role === 'discovery_only')) {
      addIssue('P0', 'PUBLISHABLE_CLAIM_USES_DISCOVERY_SUPPORT', localeId, claim.claimId)
    }
    if (supportingSources.some((source) => source.grade === 'D')) {
      addIssue('P0', 'PUBLISHABLE_CLAIM_USES_GRADE_D_SOURCE', localeId, claim.claimId)
    }
    if (claim.independenceCount !== actualIndependenceCount) {
      addIssue('P0', 'CLAIM_INDEPENDENCE_COUNT_MISMATCH', localeId, {
        claimId: claim.claimId,
        recorded: claim.independenceCount,
        actual: actualIndependenceCount,
      })
    }
    if (['high', 'critical'].includes(claim.risk)) {
      const currentSensitive =
        /current|access|operation|hours|price|schedule|closure|business|event|transit|transport/i.test(
          claim.claimType || '',
        )
      if (!supportingSources.some((source) => source.grade === 'A')) {
        addIssue('P0', 'HIGH_RISK_CLAIM_WITHOUT_GRADE_A', localeId, claim.claimId)
      }
      if (currentSensitive && claim.freshnessStatus !== 'current') {
        addIssue('P0', 'HIGH_RISK_CLAIM_NOT_CURRENT', localeId, claim.claimId)
      }
    }
  }
  const mappingRate =
    metric('atomicClaimMappingRate', 'publicAtomicClaimMappingCoverage', 'atomicClaimMappingCoverage') ??
    (publishableClaims.length
      ? publishableClaims.filter((claim) => Array.isArray(claim.jsonPointers) && claim.jsonPointers.length > 0)
          .length / publishableClaims.length
      : 1)
  if (mappingRate !== thresholds.atomicClaimMappingCoverage) {
    addIssue('P0', 'ATOMIC_CLAIM_MAPPING_INCOMPLETE', localeId, mappingRate ?? null)
  }

  for (const conflict of conflictLedger.conflicts || []) {
    if (conflict.status === 'omit_pending' && !conflict.resolution) {
      addIssue('P1', 'CONFLICT_OMISSION_WITHOUT_RESOLUTION_NOTE', localeId, conflict.conflictId)
    }
  }
  for (const media of mediaLedger.mediaAssets || []) {
    const selected = /usable|selected|approved/i.test(media.status || '')
    if (selected && media.usageRightsStatus !== 'confirmed_reusable') {
      addIssue('P0', 'SELECTED_MEDIA_RIGHTS_NOT_CONFIRMED', localeId, media.mediaAssetId)
    }
  }

  if (qa.researchGate !== 'pass' || qa.draftGate !== 'pass') {
    addIssue('P1', 'DOSSIER_NOT_DRAFT_READY', localeId, {
      researchGate: qa.researchGate,
      draftGate: qa.draftGate,
    })
  }
  if (qa.publicGate !== 'fail') {
    addIssue('P0', 'WORKING_RELEASE_PUBLIC_GATE_MUST_FAIL', localeId, qa.publicGate)
  }

  summaries.push({
    localeId,
    outputType,
    receiptContractVersion: receiptVersion,
    strictReceipt,
    strictReceiptRecovery,
    legacyAttemptRowsExcluded: strictReceiptRecovery ? (log.legacyAttemptNotes || []).length : 0,
    researchAttemptCount: broadAttempts,
    sourceCount: sources.length,
    independentSourceGroupCount: independentSourceGroups,
    retainedSupportedCandidateCount: retainedCandidates,
    basketCount,
    selectedAnchorCount: selectedAnchors.length,
    charmAttemptCount: charmAttempts,
    publishableCharmAtomCount: smallTrueThings,
    charmClassCount: charmClasses,
    planningPrimitiveCount: planningPrimitives,
    storySpineCount: (prewriting.storySpines || []).length,
    hookTrialCount: (prewriting.hookTrials || []).length,
    publishableClaimCount: publishableClaims.length,
    atomicClaimMappingRate: mappingRate ?? null,
  })
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-research-adequacy-audit-v1',
  releaseId: contract.releaseId,
  generatedAt: new Date().toISOString(),
  completeDossierCount: summaries.length,
  severityCounts,
  passed: severityCounts.P0 === 0,
  summaries,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportFile, completeDossierCount: summaries.length, severityCounts, passed: report.passed }))

if (severityCounts.P0 > 0) process.exitCode = 1
