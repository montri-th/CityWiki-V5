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
const normalizeText = (value) => String(value || '')
  .normalize('NFKC')
  .replace(/^\s*\d+\s*[.)-]\s*/, '')
  .replace(/[\s\p{P}\p{S}]+/gu, ' ')
  .trim()
  .toLocaleLowerCase('th-TH')
const supportSignature = (trial) => [...new Set(trial?.supportingClaimIds || [])].sort().join('|')
const hasFixedScoreSequence = (scores) => {
  const fixed = [96, 95, 94, 93, 92, 91, 90, 89, 4, 3, 2, 1]
  return scores.length === fixed.length && scores.every((score, index) => score === fixed[index])
}
const repeatedValues = (values) => {
  const counts = new Map()
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) || 0) + 1)
  return [...counts.entries()].filter(([, count]) => count > 1).map(([value, count]) => ({ value, count }))
}

const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()

const issues = []
const rows = []
const crossLocaleSignatures = new Map()
const addIssue = (severity, localeId, code, detail) => issues.push({ severity, localeId, code, detail })

for (const name of localeFiles) {
  const localeId = name.slice(0, -5)
  const publicLocale = await readJson(path.join(releaseRoot, 'locales', name))
  if (publicLocale.status?.outputType !== 'source_limited_planning_draft') {
    rows.push({ localeId, outputType: publicLocale.status?.outputType || null, status: 'not_applicable' })
    continue
  }

  const researchRoot = path.join(releaseRoot, 'research', localeId)
  const prewriting = await readJson(path.join(researchRoot, 'prewriting.json'))
  const claimLedger = await readJson(path.join(researchRoot, 'claim-ledger.json'))
  const hooks = prewriting.hookTrials || []
  const spines = prewriting.storySpines || []
  const claimTexts = new Set(
    (claimLedger.claims || [])
      .flatMap((claim) => [claim.atomicClaim, claim.publicWording])
      .map(normalizeText)
      .filter(Boolean),
  )
  const normalizedHooks = hooks.map((hook) => normalizeText(hook.text))
  const duplicateHooks = repeatedValues(normalizedHooks)
  const numberedHookCount = hooks.filter((hook) => /^\s*\d+\s*[.)-]\s*/.test(String(hook.text || ''))).length
  const claimCopyCount = normalizedHooks.filter((text) => claimTexts.has(text)).length
  const supportSignatures = hooks.map(supportSignature).filter(Boolean)
  const distinctSupportSignatures = new Set(supportSignatures).size
  const hookRationaleRepeats = repeatedValues(hooks.map((hook) => normalizeText(hook.decisionRationale)))
  const spineRationaleRepeats = repeatedValues(spines.map((spine) => normalizeText(spine.decisionRationale)))
  const scores = hooks.map((hook) => hook.score).filter((score) => Number.isFinite(score))
  const selectedHooks = hooks.filter((hook) => String(hook.status || '').startsWith('selected'))
  const classCount = new Set(hooks.map((hook) => hook.class).filter(Boolean)).size

  if (hooks.length < 12) {
    addIssue('P2', localeId, 'hook_trial_target_shortfall', { actual: hooks.length, target: 12 })
  }
  if (spines.length < 3) {
    addIssue('P2', localeId, 'competing_story_spine_shortfall', { actual: spines.length, minimum: 3 })
  }
  if (duplicateHooks.length > 0) {
    addIssue('P1', localeId, 'duplicate_hook_trials', duplicateHooks)
  }
  if (numberedHookCount > 0) {
    addIssue('P2', localeId, 'numbered_claim_copy_style', { numberedHookCount, hookCount: hooks.length })
  }
  if (hooks.length > 0 && claimCopyCount / hooks.length > 0.5) {
    addIssue('P1', localeId, 'atomic_claims_substituted_for_hook_trials', {
      claimCopyCount,
      hookCount: hooks.length,
    })
  }
  if (hooks.length >= 6 && distinctSupportSignatures < Math.ceil(hooks.length / 2)) {
    addIssue('P1', localeId, 'insufficiently_distinct_hook_evidence_relationships', {
      distinctSupportSignatures,
      hookCount: hooks.length,
    })
  }
  if (hookRationaleRepeats.some((row) => row.count >= Math.ceil(Math.max(1, hooks.length) / 2))) {
    addIssue('P1', localeId, 'template_hook_decision_rationale', hookRationaleRepeats)
  }
  if (spineRationaleRepeats.some((row) => row.count >= Math.ceil(Math.max(1, spines.length) / 2))) {
    addIssue('P1', localeId, 'template_spine_decision_rationale', spineRationaleRepeats)
  }
  if (hasFixedScoreSequence(scores)) {
    addIssue('P1', localeId, 'fixed_mechanical_hook_score_sequence', scores)
  }
  if (selectedHooks.length !== 1) {
    addIssue('P1', localeId, 'selected_hook_count_invalid', { selectedHookCount: selectedHooks.length })
  } else if ((selectedHooks[0].supportingClaimIds || []).length === 0) {
    addIssue('P1', localeId, 'selected_hook_without_evidence_binding', { hookId: selectedHooks[0].hookId })
  }
  if (classCount < Math.min(8, hooks.length)) {
    addIssue('P2', localeId, 'hook_class_diversity_shortfall', {
      classCount,
      target: Math.min(8, hooks.length),
    })
  }

  const signature = JSON.stringify({
    scores,
    statuses: hooks.map((hook) => hook.status || null),
    classes: hooks.map((hook) => hook.class || null),
    rationales: hooks.map((hook) => normalizeText(hook.decisionRationale)),
  })
  const signatureLocales = crossLocaleSignatures.get(signature) || []
  signatureLocales.push(localeId)
  crossLocaleSignatures.set(signature, signatureLocales)

  rows.push({
    localeId,
    outputType: publicLocale.status.outputType,
    status: 'checked',
    hookCount: hooks.length,
    storySpineCount: spines.length,
    duplicateHookCount: duplicateHooks.reduce((sum, row) => sum + row.count - 1, 0),
    numberedHookCount,
    claimCopyCount,
    distinctSupportSignatures,
    hookClassCount: classCount,
    selectedHookCount: selectedHooks.length,
    fixedMechanicalScoreSequence: hasFixedScoreSequence(scores),
  })
}

for (const localeIds of crossLocaleSignatures.values()) {
  if (localeIds.length > 1) {
    for (const localeId of localeIds) {
      addIssue('P1', localeId, 'cross_locale_trial_template_signature', { matchingLocaleIds: localeIds })
    }
  }
}

const severityCounts = { P0: 0, P1: 0, P2: 0 }
for (const finding of issues) severityCounts[finding.severity] += 1
const report = {
  schemaVersion: 'citywiki-editorial-trial-integrity-audit-v1',
  releaseRoot,
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: rows.filter((row) => row.status === 'checked').length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
  rows,
  issues,
}
const serialized = `${JSON.stringify(report, null, 2)}\n`
if (outputFile) await writeFile(outputFile, serialized)
process.stdout.write(serialized)
if (!report.passed) process.exitCode = 1
