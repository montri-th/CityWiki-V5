#!/usr/bin/env node

import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = outputArg ? path.resolve(projectRoot, outputArg) : null
const requestedIds = new Set(
  process.argv
    .filter((arg) => arg.startsWith('--locale='))
    .map((arg) => arg.slice('--locale='.length))
    .filter(Boolean),
)

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const uniqueCount = (values) => new Set(values.filter(Boolean)).size
const isAbsoluteHttpUrl = (value) => /^https?:\/\/[^\s]+$/i.test(String(value || ''))
const isRejected = (value) => String(value || '').startsWith('rejected_')
const targetedOriginPattern = /^fresh_targeted_research_(\d{4}-\d{2}-\d{2})$/

const researchEntries = (await readdir(path.join(releaseRoot, 'research'), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((localeId) => requestedIds.size === 0 || requestedIds.has(localeId))
  .sort()

const issues = []
const rows = []
const addIssue = (severity, localeId, attemptId, code, detail) => {
  issues.push({ severity, localeId, attemptId, code, detail })
}

for (const localeId of researchEntries) {
  let log
  try {
    log = await readJson(path.join(releaseRoot, 'research', localeId, 'research-log.json'))
  } catch (error) {
    addIssue('P0', localeId, null, 'research_log_missing_or_invalid', String(error.message || error))
    continue
  }
  let attemptCount = 0
  let targetedAttemptCount = 0
  for (const round of log.rounds || []) {
    for (const attempt of round.attempts || []) {
      attemptCount += 1
      const attemptId = attempt.attemptId || null
      const records = attempt.resultRecords || []
      const computed = {
        resultCount: records.length,
        openedCount: records.filter((record) => isAbsoluteHttpUrl(record.finalUrl)).length,
        selectedSourceCount: uniqueCount(
          records.filter((record) => record.disposition === 'selected_source').map((record) => record.sourceId),
        ),
      }
      for (const field of Object.keys(computed)) {
        if (attempt[field] !== computed[field]) {
          addIssue('P1', localeId, attemptId, 'attempt_count_mismatch', {
            field,
            recorded: attempt[field],
            computed: computed[field],
          })
        }
      }

      if (['no_results', 'blocked_dynamic_or_login', 'blocked_robots_or_rate_limit', 'network_or_tool_failure', 'not_attempted_with_reason'].includes(attempt.accessOutcome)) {
        if (records.length > 0 || attempt.openedCount !== 0 || attempt.selectedSourceCount !== 0 || attempt.newCandidateCount !== 0 || attempt.newClaimCount !== 0) {
          addIssue('P1', localeId, attemptId, 'blocked_or_empty_attempt_claims_gain', {
            accessOutcome: attempt.accessOutcome,
            resultCount: records.length,
            openedCount: attempt.openedCount,
            selectedSourceCount: attempt.selectedSourceCount,
            newCandidateCount: attempt.newCandidateCount,
            newClaimCount: attempt.newClaimCount,
          })
        }
      }

      for (const record of records) {
        if (isRejected(record.disposition) && !String(record.rejectionReason || '').trim()) {
          addIssue('P1', localeId, attemptId, 'rejected_result_without_reason', { resultId: record.resultId || null })
        }
        if (['selected_source', 'retained_counter_signal'].includes(record.disposition) && !record.sourceId) {
          addIssue('P1', localeId, attemptId, 'retained_result_without_source_id', {
            resultId: record.resultId || null,
            disposition: record.disposition,
          })
        }
      }

      const targetedMatch = targetedOriginPattern.exec(String(attempt.receiptOrigin || ''))
      if (!targetedMatch) continue
      targetedAttemptCount += 1
      const actualDate = targetedMatch[1]
      if (attempt.attemptedAt !== actualDate || attempt.executedAt !== actualDate) {
        addIssue('P1', localeId, attemptId, 'fresh_targeted_execution_date_mismatch', {
          receiptOrigin: attempt.receiptOrigin,
          attemptedAt: attempt.attemptedAt,
          executedAt: attempt.executedAt,
          expected: actualDate,
        })
      }

      const createdCandidateIds = []
      const createdClaimIds = []
      for (const record of records) {
        if (!Array.isArray(record.createdCandidateIds) || !Array.isArray(record.createdClaimIds)) {
          addIssue('P1', localeId, attemptId, 'fresh_targeted_result_missing_explicit_created_ids', {
            resultId: record.resultId || null,
          })
          continue
        }
        createdCandidateIds.push(...record.createdCandidateIds)
        createdClaimIds.push(...record.createdClaimIds)
        if (record.disposition === 'rejected_duplicate_origin' && (record.createdCandidateIds.length > 0 || record.createdClaimIds.length > 0)) {
          addIssue('P1', localeId, attemptId, 'duplicate_result_claims_new_objects', {
            resultId: record.resultId || null,
            createdCandidateIds: record.createdCandidateIds,
            createdClaimIds: record.createdClaimIds,
          })
        }
      }
      const semanticNewCandidateCount = uniqueCount(createdCandidateIds)
      const semanticNewClaimCount = uniqueCount(createdClaimIds)
      if (attempt.newCandidateCount !== semanticNewCandidateCount || attempt.newClaimCount !== semanticNewClaimCount) {
        addIssue('P1', localeId, attemptId, 'fresh_targeted_new_count_semantic_mismatch', {
          recorded: {
            newCandidateCount: attempt.newCandidateCount,
            newClaimCount: attempt.newClaimCount,
          },
          computedFromExplicitCreatedIds: {
            newCandidateCount: semanticNewCandidateCount,
            newClaimCount: semanticNewClaimCount,
          },
          note: 'candidateIds and claimIds are linkage; only explicit created IDs count as new',
        })
      }
      if (records.length > 0 && records.every((record) => record.disposition === 'rejected_duplicate_origin')) {
        if (!['none', 'confirmatory'].includes(attempt.informationGain)) {
          addIssue('P1', localeId, attemptId, 'duplicate_only_attempt_overstates_information_gain', {
            informationGain: attempt.informationGain,
          })
        }
      }
    }
  }
  rows.push({ localeId, attemptCount, targetedAttemptCount })
}

if (requestedIds.size > 0) {
  const found = new Set(researchEntries)
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) addIssue('P0', localeId, null, 'requested_research_directory_missing', null)
  }
}

const severityCounts = { P0: 0, P1: 0, P2: 0 }
for (const finding of issues) severityCounts[finding.severity] += 1
const report = {
  schemaVersion: 'citywiki-research-attempt-semantic-audit-v1',
  releaseRoot,
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: rows.length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
  rows,
  issues,
}
const serialized = `${JSON.stringify(report, null, 2)}\n`
if (outputFile) await writeFile(outputFile, serialized)
process.stdout.write(serialized)
if (!report.passed) process.exitCode = 1
