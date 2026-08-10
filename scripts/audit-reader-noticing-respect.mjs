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
const contract = await readJson(
  path.join(releaseRoot, 'contracts', 'reader-noticing-respect-evidence-v1.json'),
)
const asSet = (values) => [...new Set(Array.isArray(values) ? values : [])].sort()
const sameSet = (left, right) => JSON.stringify(asSet(left)) === JSON.stringify(asSet(right))
const internalPattern = /Locale Insight|locale insight|\bโลเคล\b/iu
const issues = []
const rows = []
const addIssue = (severity, localeId, language, code, detail = null) =>
  issues.push({ severity, localeId, language, code, detail })

const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()

for (const name of localeFiles) {
  const localeId = name.slice(0, -5)
  const locale = await readJson(path.join(releaseRoot, 'locales', name))
  if (locale.status?.outputType !== 'source_limited_planning_draft') {
    rows.push({ localeId, outputType: locale.status?.outputType || null, status: 'not_applicable' })
    continue
  }
  const claimLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json'))
  const sourceLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'))
  const validClaims = new Set((claimLedger.claims || []).map((claim) => claim.claimId))
  const validSources = new Set((sourceLedger.sources || []).map((source) => source.sourceId))
  const publicSources = new Set((locale.evidence?.sources || []).map((source) => source.id))
  const localized = {
    th: locale.body?.supportedModules,
    en: locale.body?.localizedContent?.en?.supportedModules,
  }
  const languageRows = {}

  for (const [language, modules] of Object.entries(localized)) {
    if (!modules) {
      addIssue('P1', localeId, language, 'localized_supported_modules_missing')
      continue
    }
    const noticing = modules.noticingDraft
    const respect = modules.comfortRespectDraft?.items
    if (!Array.isArray(noticing) || noticing.length < contract.noticingDraft.minimumItems) {
      addIssue('P1', localeId, language, 'noticing_items_below_minimum', {
        actual: Array.isArray(noticing) ? noticing.length : null,
        minimum: contract.noticingDraft.minimumItems,
      })
    }
    if (!Array.isArray(respect) || respect.length < contract.comfortRespectDraft.minimumItems) {
      addIssue('P1', localeId, language, 'respect_items_below_minimum', {
        actual: Array.isArray(respect) ? respect.length : null,
        minimum: contract.comfortRespectDraft.minimumItems,
      })
    }

    const inspectItems = ({ items, idField, textFields, requiredFields, statusField, allowedStatuses, kind }) => {
      const ids = []
      for (const [index, item] of (Array.isArray(items) ? items : []).entries()) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          addIssue('P1', localeId, language, `${kind}_item_not_object`, { index })
          continue
        }
        const missing = requiredFields.filter((field) => {
          const value = item[field]
          return value === undefined || value === null || (typeof value === 'string' && !value.trim())
        })
        if (missing.length > 0) addIssue('P1', localeId, language, `${kind}_required_fields_missing`, { index, missing })
        const itemId = String(item[idField] || '').trim()
        if (itemId) ids.push(itemId)
        if (!Array.isArray(item.claimIds) || item.claimIds.length === 0) {
          addIssue('P1', localeId, language, `${kind}_claim_ids_missing`, { itemId: itemId || null, index })
        }
        if (!Array.isArray(item.sourceIds) || item.sourceIds.length === 0) {
          addIssue('P1', localeId, language, `${kind}_source_ids_missing`, { itemId: itemId || null, index })
        }
        for (const claimId of item.claimIds || []) {
          if (!validClaims.has(claimId)) addIssue('P1', localeId, language, `${kind}_claim_unresolved`, { itemId, claimId })
        }
        for (const sourceId of item.sourceIds || []) {
          if (!validSources.has(sourceId) || !publicSources.has(sourceId)) {
            addIssue('P1', localeId, language, `${kind}_source_unresolved`, { itemId, sourceId })
          }
        }
        if (!allowedStatuses.includes(item[statusField])) {
          addIssue('P1', localeId, language, `${kind}_status_invalid`, {
            itemId,
            actual: item[statusField] ?? null,
            allowed: allowedStatuses,
          })
        }
        for (const field of textFields) {
          if (internalPattern.test(String(item[field] || ''))) {
            addIssue('P0', localeId, language, `${kind}_internal_language`, { itemId, field })
          }
        }
      }
      if (ids.length !== new Set(ids).size) addIssue('P1', localeId, language, `${kind}_ids_not_unique`)
      return new Map(
        (Array.isArray(items) ? items : [])
          .filter((item) => item && typeof item === 'object' && !Array.isArray(item) && item[idField])
          .map((item) => [item[idField], item]),
      )
    }

    languageRows[language] = {
      noticing: inspectItems({
        items: noticing,
        idField: 'noticingId',
        textFields: ['title', 'detail'],
        requiredFields: contract.noticingDraft.requiredFields,
        statusField: 'evidenceStatus',
        allowedStatuses: contract.noticingDraft.allowedEvidenceStatus,
        kind: 'noticing',
      }),
      respect: inspectItems({
        items: respect,
        idField: 'respectId',
        textFields: ['title', 'note'],
        requiredFields: contract.comfortRespectDraft.requiredFields,
        statusField: 'guidanceStatus',
        allowedStatuses: contract.comfortRespectDraft.allowedGuidanceStatus,
        kind: 'respect',
      }),
    }
  }

  for (const kind of ['noticing', 'respect']) {
    const th = languageRows.th?.[kind]
    const en = languageRows.en?.[kind]
    if (!th || !en) continue
    const thIds = [...th.keys()].sort()
    const enIds = [...en.keys()].sort()
    if (JSON.stringify(thIds) !== JSON.stringify(enIds)) {
      addIssue('P1', localeId, 'th_en', `${kind}_identity_divergence`, { thIds, enIds })
      continue
    }
    const statusField = kind === 'noticing' ? 'evidenceStatus' : 'guidanceStatus'
    for (const itemId of thIds) {
      const thItem = th.get(itemId)
      const enItem = en.get(itemId)
      if (
        !sameSet(thItem.claimIds, enItem.claimIds) ||
        !sameSet(thItem.sourceIds, enItem.sourceIds) ||
        thItem[statusField] !== enItem[statusField]
      ) {
        addIssue('P1', localeId, 'th_en', `${kind}_binding_divergence`, { itemId })
      }
    }
  }

  rows.push({
    localeId,
    outputType: locale.status.outputType,
    status: 'checked',
    thNoticingCount: localized.th?.noticingDraft?.length ?? null,
    enNoticingCount: localized.en?.noticingDraft?.length ?? null,
    thRespectCount: localized.th?.comfortRespectDraft?.items?.length ?? null,
    enRespectCount: localized.en?.comfortRespectDraft?.items?.length ?? null,
  })
}

if (requestedIds.size > 0) {
  const found = new Set(localeFiles.map((name) => name.slice(0, -5)))
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) addIssue('P0', localeId, null, 'requested_locale_json_missing')
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((row) => row.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-reader-noticing-respect-audit-v1',
  releaseRoot,
  contract: 'contracts/reader-noticing-respect-evidence-v1.json',
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: rows.filter((row) => row.status === 'checked').length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
  rows,
  issues,
}
const serialized = `${JSON.stringify(report, null, 2)}\n`
if (outputFile) await writeFile(outputFile, serialized, 'utf8')
process.stdout.write(serialized)
if (!report.passed) process.exitCode = 1
