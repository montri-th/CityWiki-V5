export const RECEIPT_CONTRACT_VERSION = 'citywiki-research-attempt-receipt-contract-v1'

export const ALLOWED_ACCESS_OUTCOMES = new Set([
  'opened_results',
  'no_results',
  'blocked_dynamic_or_login',
  'blocked_robots_or_rate_limit',
  'network_or_tool_failure',
  'not_attempted_with_reason',
])

export const ALLOWED_DISPOSITIONS = new Set([
  'selected_source',
  'retained_counter_signal',
  'rejected_duplicate_origin',
  'rejected_wrong_entity',
  'rejected_wrong_geographic_grain',
  'rejected_stale_or_undated',
  'rejected_unverifiable_claim',
  'rejected_promotional_only',
  'rejected_rights_or_privacy',
  'rejected_other_documented_reason',
])

const absoluteHttpUrlPattern = /^https?:\/\/\S+$/iu
const rejectedDispositionPattern = /^rejected_/u

const uniqueStrings = (values) => [
  ...new Set((Array.isArray(values) ? values : []).filter((value) => typeof value === 'string' && value.trim())),
]

export const computeReceiptCounts = (resultRecords = []) => {
  const hasExplicitNewCandidateSemantics = resultRecords.some((record) => Array.isArray(record.createdCandidateIds))
  const hasExplicitNewClaimSemantics = resultRecords.some((record) => Array.isArray(record.createdClaimIds))
  const sourceIds = uniqueStrings(
    resultRecords
      .filter((record) => record.disposition === 'selected_source')
      .map((record) => record.sourceId),
  )
  const candidateIds = uniqueStrings(resultRecords.flatMap((record) =>
    hasExplicitNewCandidateSemantics ? record.createdCandidateIds || [] : record.candidateIds || [],
  ))
  const claimIds = uniqueStrings(resultRecords.flatMap((record) =>
    hasExplicitNewClaimSemantics ? record.createdClaimIds || [] : record.claimIds || [],
  ))
  return {
    resultCount: resultRecords.length,
    openedCount: resultRecords.filter((record) => absoluteHttpUrlPattern.test(record.finalUrl || '')).length,
    selectedSourceCount: sourceIds.length,
    newCandidateCount: candidateIds.length,
    newClaimCount: claimIds.length,
  }
}

export const normalizeAttemptReceipt = ({
  localeId,
  attemptId,
  attempt,
  sourceIds = new Set(),
  candidateIds = new Set(),
  claimIds = new Set(),
}) => {
  const issues = []
  const resultRecords = Array.isArray(attempt.resultRecords)
    ? attempt.resultRecords.map((record, index) => ({
        ...record,
        resultId: record.resultId || `${attemptId}-result-${String(index + 1).padStart(2, '0')}`,
        candidateIds: uniqueStrings(record.candidateIds),
        claimIds: uniqueStrings(record.claimIds),
        ...(Array.isArray(record.createdCandidateIds) ? { createdCandidateIds: uniqueStrings(record.createdCandidateIds) } : {}),
        ...(Array.isArray(record.createdClaimIds) ? { createdClaimIds: uniqueStrings(record.createdClaimIds) } : {}),
      }))
    : []
  const normalized = {
    ...attempt,
    attemptId,
    localeId,
    attemptedAt: attempt.attemptedAt || attempt.executedAt,
    executedAt: attempt.executedAt || attempt.attemptedAt,
    resultRecords,
  }

  for (const field of ['attemptId', 'localeId', 'attemptedAt', 'channel', 'query', 'accessOutcome']) {
    if (typeof normalized[field] !== 'string' || !normalized[field].trim()) {
      issues.push({ code: 'ATTEMPT_REQUIRED_FIELD_MISSING', detail: field })
    }
  }
  if (!ALLOWED_ACCESS_OUTCOMES.has(normalized.accessOutcome)) {
    issues.push({ code: 'ATTEMPT_ACCESS_OUTCOME_INVALID', detail: normalized.accessOutcome || null })
  }
  if (!Array.isArray(attempt.resultRecords)) {
    issues.push({ code: 'ATTEMPT_RESULT_RECORDS_MISSING', detail: null })
  }

  const resultIds = new Set()
  for (const [index, record] of resultRecords.entries()) {
    const context = record.resultId || index
    if (resultIds.has(record.resultId)) issues.push({ code: 'RESULT_ID_DUPLICATE', detail: context })
    resultIds.add(record.resultId)
    for (const field of ['resultUrl', 'finalUrl', 'disposition']) {
      if (typeof record[field] !== 'string' || !record[field].trim()) {
        issues.push({ code: 'RESULT_REQUIRED_FIELD_MISSING', detail: `${context}: ${field}` })
      }
    }
    if (!ALLOWED_DISPOSITIONS.has(record.disposition)) {
      issues.push({ code: 'RESULT_DISPOSITION_INVALID', detail: `${context}: ${record.disposition || ''}` })
    }
    if (['selected_source', 'retained_counter_signal'].includes(record.disposition)) {
      if (typeof record.sourceId !== 'string' || !record.sourceId.trim()) {
        issues.push({ code: 'RESULT_SOURCE_ID_REQUIRED', detail: context })
      } else if (!sourceIds.has(record.sourceId)) {
        issues.push({ code: 'RESULT_SOURCE_ID_UNKNOWN', detail: `${context}: ${record.sourceId}` })
      }
      if (!absoluteHttpUrlPattern.test(record.finalUrl || '')) {
        issues.push({ code: 'SELECTED_RESULT_FINAL_URL_NOT_HTTP', detail: context })
      }
    }
    if (rejectedDispositionPattern.test(record.disposition || '') &&
        (typeof record.rejectionReason !== 'string' || !record.rejectionReason.trim())) {
      issues.push({ code: 'REJECTED_RESULT_REASON_REQUIRED', detail: context })
    }
    for (const candidateId of record.candidateIds || []) {
      if (!candidateIds.has(candidateId)) issues.push({ code: 'RESULT_CANDIDATE_ID_UNKNOWN', detail: `${context}: ${candidateId}` })
    }
    for (const claimId of record.claimIds || []) {
      if (!claimIds.has(claimId)) issues.push({ code: 'RESULT_CLAIM_ID_UNKNOWN', detail: `${context}: ${claimId}` })
    }
  }

  if (normalized.accessOutcome === 'opened_results' && resultRecords.length === 0) {
    issues.push({ code: 'OPENED_ATTEMPT_WITHOUT_RESULT_RECORD', detail: null })
  }
  if (
    ['no_results', 'blocked_dynamic_or_login', 'blocked_robots_or_rate_limit', 'network_or_tool_failure', 'not_attempted_with_reason'].includes(normalized.accessOutcome) &&
    resultRecords.length > 0
  ) {
    issues.push({ code: 'NON_OPENED_ATTEMPT_HAS_RESULT_RECORDS', detail: normalized.accessOutcome })
  }

  const computed = computeReceiptCounts(resultRecords)
  const recorded = Object.fromEntries(
    ['resultCount', 'openedCount', 'selectedSourceCount', 'newCandidateCount', 'newClaimCount'].map((field) => [
      field,
      Number.isFinite(attempt[field]) ? attempt[field] : null,
    ]),
  )
  Object.assign(normalized, computed)
  normalized.informationGain = computed.newCandidateCount > 0 || computed.newClaimCount > 0
    ? 'material'
    : computed.selectedSourceCount > 0 || (attempt.informationGain === 'confirmatory' && computed.openedCount > 0)
      ? 'confirmatory'
      : 'none'
  normalized.countReconciliation = {
    recorded,
    computed,
    matchedBeforeNormalization: Object.entries(computed).every(
      ([field, value]) => recorded[field] === null || recorded[field] === value,
    ),
    authoritativeBasis: 'resultRecords',
  }
  return { attempt: normalized, issues }
}

export const normalizeReceiptRounds = ({ localeId, rounds, sources = [], candidates = [], claims = [] }) => {
  const sourceIds = new Set(sources.map((row) => row.sourceId))
  const candidateIds = new Set(candidates.map((row) => row.candidateId))
  const claimIds = new Set(claims.map((row) => row.claimId))
  const issues = []
  const normalizedRounds = rounds.map((round) => ({
    ...round,
    attempts: (round.attempts || []).map((attempt, index) => {
      const attemptId = attempt.attemptId || `${localeId}-${round.roundId}-${String(index + 1).padStart(2, '0')}`
      const normalized = normalizeAttemptReceipt({ localeId, attemptId, attempt, sourceIds, candidateIds, claimIds })
      issues.push(...normalized.issues.map((issue) => ({ ...issue, attemptId })))
      return normalized.attempt
    }),
  }))
  const attempts = normalizedRounds.flatMap((round) => round.attempts || [])
  const records = attempts.flatMap((attempt) => attempt.resultRecords || [])
  const linkedSourceIds = new Set(
    records
      .filter((record) => ['selected_source', 'retained_counter_signal'].includes(record.disposition))
      .map((record) => record.sourceId)
      .filter(Boolean),
  )
  const unlinkedSourceIds = [...sourceIds].filter((sourceId) => !linkedSourceIds.has(sourceId)).sort()
  if (unlinkedSourceIds.length) issues.push({ code: 'SOURCE_LEDGER_ROWS_WITHOUT_ATTEMPT_RECEIPT', detail: unlinkedSourceIds })
  const countReconciliationPassed = attempts.every((attempt) => {
    const computed = computeReceiptCounts(attempt.resultRecords || [])
    return Object.entries(computed).every(([field, value]) => attempt[field] === value)
  })
  if (!countReconciliationPassed) issues.push({ code: 'ATTEMPT_COUNT_RECONCILIATION_FAILED', detail: null })

  return {
    rounds: normalizedRounds,
    issues,
    summary: {
      receiptContractVersion: RECEIPT_CONTRACT_VERSION,
      attemptCount: attempts.length,
      attemptedCount: attempts.filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason').length,
      openedAttemptCount: attempts.filter((attempt) => attempt.accessOutcome === 'opened_results').length,
      zeroResultAttemptCount: attempts.filter((attempt) => attempt.accessOutcome === 'no_results').length,
      blockedOrFailedAttemptCount: attempts.filter((attempt) =>
        ['blocked_dynamic_or_login', 'blocked_robots_or_rate_limit', 'network_or_tool_failure'].includes(attempt.accessOutcome),
      ).length,
      resultRecordCount: records.length,
      openedResultRecordCount: records.filter((record) => absoluteHttpUrlPattern.test(record.finalUrl || '')).length,
      linkedSourceCount: linkedSourceIds.size,
      sourceLedgerCount: sourceIds.size,
      unlinkedSourceIds,
      linkedCandidateCount: new Set(records.flatMap((record) => record.candidateIds || [])).size,
      linkedClaimCount: new Set(records.flatMap((record) => record.claimIds || [])).size,
      countReconciliationPassed,
    },
  }
}

export const assertReceiptIntegrity = (result, context = 'receipt set') => {
  if (!result.issues.length) return result
  throw new Error(`${context}: ${JSON.stringify(result.issues)}`)
}
