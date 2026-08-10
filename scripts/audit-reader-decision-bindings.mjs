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
const contractFile = path.join(releaseRoot, 'contracts', 'reader-decision-evidence-binding-v1.json')
const contract = await readJson(contractFile)
const allowedModuleEvidenceStatuses = new Set(contract.moduleMapBinding?.allowedEvidenceStatusValues || [])
const allowedRouteStopEvidenceStatuses = new Set(contract.routeStopBinding?.allowedEvidenceStatusValues || [])
if (allowedModuleEvidenceStatuses.size === 0 || allowedRouteStopEvidenceStatuses.size === 0) {
  throw new Error(`reader decision contract does not enumerate evidence-status values: ${contractFile}`)
}
const asSortedSet = (values) => [...new Set(Array.isArray(values) ? values : [])].sort()
const sameSet = (left, right) => JSON.stringify(asSortedSet(left)) === JSON.stringify(asSortedSet(right))
const snakeCasePattern = /(^|\s)[a-z][a-z0-9]*(?:_[a-z0-9]+)+(?:\s|$)/
const forbiddenAdHocFields = [
  'truthStatementEvidence',
  'quickAnswerEvidence',
  'goodForEvidence',
  'lessIdealForEvidence',
  'recommendedDurationEvidence',
  'mainFrictionEvidence',
]
const requiredKeysByModule = {
  identity: ['truthStatement', 'quickAnswer'],
  decision: ['goodFor', 'lessIdealFor', 'mainFriction'],
  story: ['headline', 'pullLine', 'aftertaste'],
  routeDraft: ['arrival', 'timing', 'friction'],
}
const bindingFieldNames = (module) => new Set(
  ['claimRefs', 'sourceRefs', 'evidenceStatus']
    .flatMap((mapName) => Object.keys(module?.[mapName] || {})),
)
const hasFieldOrBinding = (module, fieldName) => (
  Object.hasOwn(module || {}, fieldName)
  || Object.hasOwn(module?.claimRefs || {}, fieldName)
  || Object.hasOwn(module?.sourceRefs || {}, fieldName)
  || Object.hasOwn(module?.evidenceStatus || {}, fieldName)
)
const hasReaderText = (value) => Boolean(String(value || '').trim())
const normalizedReaderValue = (value, language) => {
  const normalized = String(value || '').trim().replace(/\s+/gu, ' ')
  return language === 'en' ? normalized.toLocaleLowerCase('en') : normalized
}
const unboundNavigationalValues = (fieldName, language) => new Set(
  (contract.unboundPurelyNavigationalValues?.[`routeDraft.${fieldName}`]?.[language] || [])
    .map((value) => normalizedReaderValue(value, language)),
)
const purelyNavigationalValue = (fieldName, value, language) => (
  unboundNavigationalValues(fieldName, language).has(normalizedReaderValue(value, language))
)
const fieldsToAudit = (moduleName, module, requiredKeys, language) => {
  const withheldRoute = moduleName === 'routeDraft' && module?.routeWithheld === true
  const fields = new Set(withheldRoute
    ? requiredKeys.filter((fieldName) => hasFieldOrBinding(module, fieldName))
    : requiredKeys)
  for (const fieldName of bindingFieldNames(module)) fields.add(fieldName)
  if (moduleName === 'decision' && module?.recommendedDuration != null) fields.add('recommendedDuration')
  if (moduleName === 'routeDraft') {
    if (
      hasReaderText(module?.mapNote)
      && (bindingFieldNames(module).has('mapNote') || !purelyNavigationalValue('mapNote', module?.mapNote, language))
    ) fields.add('mapNote')
    if (
      hasReaderText(module?.title)
      && (bindingFieldNames(module).has('title') || !purelyNavigationalValue('title', module?.title, language))
    ) fields.add('title')
  }
  return [...fields]
}

const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()
const issues = []
const rows = []
const addIssue = (severity, localeId, language, code, detail) => {
  issues.push({ severity, localeId, language, code, detail })
}

for (const name of localeFiles) {
  const localeId = name.slice(0, -5)
  const locale = await readJson(path.join(releaseRoot, 'locales', name))
  if (locale.status?.outputType !== 'source_limited_planning_draft') {
    rows.push({ localeId, outputType: locale.status?.outputType || null, status: 'not_applicable' })
    continue
  }
  if (locale.status?.activationStatus !== 'not_active') {
    addIssue('P0', localeId, null, 'source_limited_activation_status_not_inactive', {
      activationStatus: locale.status?.activationStatus ?? null,
    })
  }
  if (locale.status?.publicationAuthorized !== false) {
    addIssue('P0', localeId, null, 'source_limited_publication_authorized', {
      publicationAuthorized: locale.status?.publicationAuthorized ?? null,
    })
  }
  if (locale.status?.indexPolicy !== 'noindex') {
    addIssue('P0', localeId, null, 'source_limited_index_policy_not_noindex', {
      indexPolicy: locale.status?.indexPolicy ?? null,
    })
  }
  const claimLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json'))
  const sourceLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'))
  const validClaimIds = new Set((claimLedger.claims || []).map((claim) => claim.claimId))
  const validSourceIds = new Set((sourceLedger.sources || []).map((source) => source.sourceId))
  const publicSourceIds = new Set((locale.evidence?.sources || []).map((source) => source.id))
  const languageModules = {
    th: locale.body?.supportedModules,
    en: locale.body?.localizedContent?.en?.supportedModules,
  }

  for (const [language, modules] of Object.entries(languageModules)) {
    if (!modules) {
      addIssue('P1', localeId, language, 'localized_supported_modules_missing', null)
      continue
    }
    for (const [moduleName, requiredKeys] of Object.entries(requiredKeysByModule)) {
      const module = modules[moduleName]
      if (!module) {
        addIssue('P1', localeId, language, 'required_reader_module_missing', { moduleName })
        continue
      }
      for (const field of forbiddenAdHocFields) {
        if (field in module) addIssue('P1', localeId, language, 'forbidden_ad_hoc_binding_field', { moduleName, field })
      }
      const fields = fieldsToAudit(moduleName, module, requiredKeys, language)
      if (fields.length) {
        for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
          if (!module[mapName] || typeof module[mapName] !== 'object' || Array.isArray(module[mapName])) {
            addIssue('P1', localeId, language, 'binding_map_missing', { moduleName, mapName })
          }
        }
      }
      for (const fieldName of fields) {
        if (!String(module[fieldName] || '').trim()) {
          addIssue('P1', localeId, language, 'reader_field_value_missing', { moduleName, fieldName })
        }
        const claimRefs = module.claimRefs?.[fieldName]
        const sourceRefs = module.sourceRefs?.[fieldName]
        const evidenceStatus = module.evidenceStatus?.[fieldName]
        if (!Array.isArray(claimRefs) || claimRefs.length === 0) {
          addIssue('P1', localeId, language, 'reader_field_claim_refs_missing', { moduleName, fieldName })
        }
        if (!Array.isArray(sourceRefs) || sourceRefs.length === 0) {
          addIssue('P1', localeId, language, 'reader_field_source_refs_missing', { moduleName, fieldName })
        }
        if (!String(evidenceStatus || '').trim()) {
          addIssue('P1', localeId, language, 'reader_field_evidence_status_missing', { moduleName, fieldName })
        } else if (!allowedModuleEvidenceStatuses.has(evidenceStatus)) {
          addIssue('P1', localeId, language, 'reader_field_evidence_status_invalid', {
            moduleName,
            fieldName,
            evidenceStatus,
          })
        }
        for (const claimId of claimRefs || []) {
          if (!validClaimIds.has(claimId)) {
            addIssue('P1', localeId, language, 'reader_field_claim_ref_unresolved', { moduleName, fieldName, claimId })
          }
        }
        for (const sourceId of sourceRefs || []) {
          if (!validSourceIds.has(sourceId) || !publicSourceIds.has(sourceId)) {
            addIssue('P1', localeId, language, 'reader_field_source_ref_unresolved', { moduleName, fieldName, sourceId })
          }
        }
      }
    }

    const route = modules.routeDraft
    if (route?.routeWithheld === true) {
      const hasExplicitNullDuration = (
        Object.hasOwn(modules.decision || {}, 'recommendedDuration')
        && modules.decision.recommendedDuration === null
      )
      if (!Array.isArray(route.stops) || route.stops.length !== 0 || !hasExplicitNullDuration) {
        addIssue('P1', localeId, language, 'withheld_route_contains_stops_or_duration', {
          stopsIsArray: Array.isArray(route.stops),
          stopCount: Array.isArray(route.stops) ? route.stops.length : null,
          hasRecommendedDurationField: Object.hasOwn(modules.decision || {}, 'recommendedDuration'),
          recommendedDuration: modules.decision?.recommendedDuration ?? null,
        })
      }
      for (const [location, container] of [
        ['supportedModules', modules],
        ['decision', modules.decision],
        ['routeDraft', route],
      ]) {
        for (const fieldName of ['visitCta', 'cta']) {
          if (hasReaderText(container?.[fieldName])) {
            addIssue('P1', localeId, language, 'withheld_route_visit_cta_present', {
              location,
              fieldName,
            })
          }
        }
      }
    }
    for (const stop of route?.stops || []) {
      if (!Array.isArray(stop.claimRefs) || stop.claimRefs.length === 0) {
        addIssue('P1', localeId, language, 'route_stop_claim_refs_missing', { candidateId: stop.candidateId || null })
      }
      if (!Array.isArray(stop.sourceRefs) || stop.sourceRefs.length === 0) {
        addIssue('P1', localeId, language, 'route_stop_source_refs_missing', { candidateId: stop.candidateId || null })
      }
      if (!String(stop.evidenceStatus || '').trim()) {
        addIssue('P1', localeId, language, 'route_stop_evidence_status_missing', { candidateId: stop.candidateId || null })
      } else if (!allowedRouteStopEvidenceStatuses.has(stop.evidenceStatus)) {
        addIssue('P1', localeId, language, 'route_stop_evidence_status_invalid', {
          candidateId: stop.candidateId || null,
          evidenceStatus: stop.evidenceStatus,
        })
      }
      for (const claimId of stop.claimRefs || []) {
        if (!validClaimIds.has(claimId)) {
          addIssue('P1', localeId, language, 'route_stop_claim_ref_unresolved', {
            candidateId: stop.candidateId || null,
            claimId,
          })
        }
      }
      for (const sourceId of stop.sourceRefs || []) {
        if (!validSourceIds.has(sourceId) || !publicSourceIds.has(sourceId)) {
          addIssue('P1', localeId, language, 'route_stop_source_ref_unresolved', {
            candidateId: stop.candidateId || null,
            sourceId,
          })
        }
      }
      if (snakeCasePattern.test(String(stop.role || ''))) {
        addIssue('P1', localeId, language, 'reader_visible_snake_case_route_role', {
          candidateId: stop.candidateId || null,
          role: stop.role,
        })
      }
      if (
        Object.hasOwn(stop, 'sourceIds')
        && (!Array.isArray(stop.sourceIds) || !sameSet(stop.sourceIds, stop.sourceRefs))
      ) {
        addIssue('P1', localeId, language, 'route_stop_source_ids_refs_diverge', {
          candidateId: stop.candidateId || null,
          sourceIds: stop.sourceIds,
          sourceRefs: stop.sourceRefs,
        })
      }
    }
  }

  const th = languageModules.th
  const en = languageModules.en
  if (th && en) {
    for (const [moduleName, requiredKeys] of Object.entries(requiredKeysByModule)) {
      const fields = [...new Set([
        ...fieldsToAudit(moduleName, th[moduleName], requiredKeys, 'th'),
        ...fieldsToAudit(moduleName, en[moduleName], requiredKeys, 'en'),
      ])]
      for (const fieldName of fields) {
        const thHasField = Object.hasOwn(th[moduleName] || {}, fieldName)
        const enHasField = Object.hasOwn(en[moduleName] || {}, fieldName)
        if (thHasField !== enHasField) {
          addIssue('P1', localeId, 'th_en', 'bilingual_reader_field_presence_divergence', { moduleName, fieldName, thHasField, enHasField })
        }
        if (!sameSet(th[moduleName]?.claimRefs?.[fieldName], en[moduleName]?.claimRefs?.[fieldName])) {
          addIssue('P1', localeId, 'th_en', 'bilingual_claim_binding_divergence', { moduleName, fieldName })
        }
        if (!sameSet(th[moduleName]?.sourceRefs?.[fieldName], en[moduleName]?.sourceRefs?.[fieldName])) {
          addIssue('P1', localeId, 'th_en', 'bilingual_source_binding_divergence', { moduleName, fieldName })
        }
        if (th[moduleName]?.evidenceStatus?.[fieldName] !== en[moduleName]?.evidenceStatus?.[fieldName]) {
          addIssue('P1', localeId, 'th_en', 'bilingual_evidence_status_divergence', { moduleName, fieldName })
        }
      }
    }
    const thStops = new Map((th.routeDraft?.stops || []).map((stop) => [stop.candidateId, stop]))
    const enStops = new Map((en.routeDraft?.stops || []).map((stop) => [stop.candidateId, stop]))
    if ((th.routeDraft?.routeWithheld === true) !== (en.routeDraft?.routeWithheld === true)) {
      addIssue('P1', localeId, 'th_en', 'bilingual_route_withheld_divergence', {
        thRouteWithheld: th.routeDraft?.routeWithheld === true,
        enRouteWithheld: en.routeDraft?.routeWithheld === true,
      })
    }
    if (thStops.size !== enStops.size || [...thStops.keys()].some((candidateId) => !enStops.has(candidateId))) {
      addIssue('P1', localeId, 'th_en', 'bilingual_route_stop_identity_divergence', {
        thCandidateIds: [...thStops.keys()],
        enCandidateIds: [...enStops.keys()],
      })
    } else {
      for (const [candidateId, thStop] of thStops) {
        const enStop = enStops.get(candidateId)
        if (
          !sameSet(thStop.claimRefs, enStop.claimRefs)
          || !sameSet(thStop.sourceRefs, enStop.sourceRefs)
          || thStop.evidenceStatus !== enStop.evidenceStatus
        ) {
          addIssue('P1', localeId, 'th_en', 'bilingual_route_stop_binding_divergence', { candidateId })
        }
      }
    }
  }

  rows.push({
    localeId,
    outputType: locale.status.outputType,
    status: 'checked',
    thRouteStopCount: languageModules.th?.routeDraft?.stops?.length ?? null,
    enRouteStopCount: languageModules.en?.routeDraft?.stops?.length ?? null,
    routeWithheld: languageModules.th?.routeDraft?.routeWithheld === true,
  })
}

if (requestedIds.size > 0) {
  const found = new Set(localeFiles.map((name) => name.slice(0, -5)))
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) addIssue('P0', localeId, null, 'requested_locale_json_missing', null)
  }
}

const severityCounts = { P0: 0, P1: 0, P2: 0 }
for (const finding of issues) severityCounts[finding.severity] += 1
const report = {
  schemaVersion: 'citywiki-reader-decision-evidence-binding-audit-v1',
  contract: 'contracts/reader-decision-evidence-binding-v1.json',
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
