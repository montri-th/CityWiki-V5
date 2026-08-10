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
    .flatMap((arg) => arg.slice('--locale='.length).split(','))
    .map((value) => value.trim())
    .filter(Boolean),
)

const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const contractPath = path.join(releaseRoot, 'contracts', 'reader-storytelling-quality-v1.json')
const contract = await loadJson(contractPath)
const localesRoot = path.join(releaseRoot, 'locales')
const researchRoot = path.join(releaseRoot, 'research')
const issues = []
const rows = []
const addIssue = (severity, localeId, code, detail = null) =>
  issues.push({ severity, localeId, code, detail })
const normalize = (value) => String(value || '').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en')
const nonEmpty = (value) => typeof value === 'string' && Boolean(value.trim())
const hasThai = (value) => /[\u0E00-\u0E7F]/u.test(String(value || ''))
const valueText = (value) =>
  typeof value === 'string' ? value : value && typeof value === 'object' && nonEmpty(value.summary) ? value.summary : ''

const nonReaderKeys = new Set([
  'kind',
  'language',
  'schemaVersion',
  'evidenceBindingContractVersion',
  'claimId',
  'claimIds',
  'sourceId',
  'sourceIds',
  'candidateId',
  'chapterId',
  'noticingId',
  'respectId',
  'questionId',
  'status',
  'evidenceStatus',
  'guidanceStatus',
  'code',
  'url',
  'sourceUrl',
  'licenseUrl',
])
const collectReaderStrings = (value, currentPath = 'body', output = []) => {
  if (typeof value === 'string') {
    output.push({ path: currentPath, text: value })
    return output
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectReaderStrings(item, `${currentPath}[${index}]`, output))
    return output
  }
  if (!value || typeof value !== 'object') return output
  for (const [key, item] of Object.entries(value)) {
    if (nonReaderKeys.has(key) || /(?:Id|Ids|Status|Url)$/u.test(key)) continue
    collectReaderStrings(item, `${currentPath}.${key}`, output)
  }
  return output
}

const workflowPatterns = [
  { code: 'RELEASE_STATE_IN_READER_BODY', pattern: /\b(?:not[_ -]?active|noindex|publicationAuthorized)\b/iu },
  {
    code: 'RELEASE_STATE_IN_READER_BODY',
    pattern: /(?:this (?:edition|page|draft) is )?not authori[sz]ed for (?:publication|indexing)(?: or indexing)?/iu,
  },
  {
    code: 'RELEASE_STATE_IN_READER_BODY',
    pattern: /ฉบับนี้[^.。\n]{0,80}(?:ไม่อนุญาตเผยแพร่|ไม่อนุญาตให้เผยแพร่|ทำดัชนี|งานภายใน)/u,
  },
  {
    code: 'QA_WORKFLOW_IN_READER_BODY',
    pattern:
      /\b(?:exact json[- ]pointer|claim mapping|sign[- ]?off matrix|source[- ]ledger|claim[- ]ledger|research[- ]gate|public[- ]gate|draft[- ]gate|canonical projection|schema validation|p[0-3] blocker|qa workflow)\b/iu,
  },
  { code: 'INTERNAL_INTELLIGENCE_LABEL_IN_READER_BODY', pattern: /Locale Insight|\bโลเคล\b/iu },
  {
    code: 'GEOMETRY_IMPLEMENTATION_IN_READER_BODY',
    pattern: /\b(?:polygon|working geometry|reference shape|inner ring|camera point)\b|ขอบเขตอ้างอิงมีวงใน/u,
  },
  {
    code: 'MEDIA_CLEARANCE_WORKFLOW_IN_READER_BODY',
    pattern:
      /\b(?:no hero image|hero image)[^.。\n]{0,180}(?:rights|original|pixels?|camera point|crop|review|pass)|ภาพหลัก[^.。\n]{0,180}(?:สิทธิ์|ไฟล์ต้นฉบับ|พิกเซล|จุดถ่าย|ครอป|ผ่านการทบทวน|ยังไม่แสดงผล)/iu,
  },
]

const checkThaiCollection = (localeId, value, context) => {
  const values = Array.isArray(value) ? value : value == null ? [] : [value]
  for (const [index, item] of values.entries()) {
    if (typeof item === 'string' && item.trim() && !hasThai(item)) {
      addIssue('P1', localeId, 'THAI_FIELD_WITHOUT_THAI_SCRIPT', { path: `${context}[${index}]`, value: item })
    }
  }
}

let localeFiles = []
try {
  localeFiles = (await readdir(localesRoot))
    .filter((name) => name.endsWith('.json'))
    .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
    .sort()
} catch {
  localeFiles = []
}

for (const filename of localeFiles) {
  const localeId = filename.slice(0, -5)
  const page = await loadJson(path.join(localesRoot, filename))
  const rank = page.locale?.rank ?? null
  const name = page.locale?.name?.en || page.locale?.name?.th || localeId
  const outputType = page.status?.outputType || null
  const before = issues.length

  if (page.locale?.localeId !== localeId) addIssue('P0', localeId, 'LOCALE_ID_FILENAME_MISMATCH')
  if (page.status?.activationStatus !== contract.globalRequirements.activationStatus) {
    addIssue('P0', localeId, 'ACTIVATION_SAFEGUARD_MISMATCH', page.status?.activationStatus ?? null)
  }
  if (page.status?.publicationAuthorized !== contract.globalRequirements.publicationAuthorized) {
    addIssue('P0', localeId, 'PUBLICATION_SAFEGUARD_MISMATCH', page.status?.publicationAuthorized ?? null)
  }
  if (page.status?.indexPolicy !== contract.globalRequirements.indexPolicy) {
    addIssue('P0', localeId, 'INDEX_SAFEGUARD_MISMATCH', page.status?.indexPolicy ?? null)
  }

  const languages = new Set(page.locale?.availableLanguages || [])
  for (const language of contract.globalRequirements.requiredLanguages) {
    if (!languages.has(language)) addIssue('P0', localeId, 'REQUIRED_LANGUAGE_NOT_DECLARED', language)
  }
  if (!page.body || typeof page.body !== 'object') {
    addIssue('P0', localeId, 'READER_BODY_MISSING')
  } else if (!page.body?.localizedContent?.en) {
    addIssue('P0', localeId, 'ENGLISH_READER_LOCALIZATION_MISSING')
  }

  for (const entry of collectReaderStrings(page.body)) {
    for (const { code, pattern } of workflowPatterns) {
      if (pattern.test(entry.text)) addIssue('P1', localeId, code, { path: entry.path, excerpt: entry.text.slice(0, 280) })
    }
  }

  if (page.quality && typeof page.quality === 'object') {
    checkThaiCollection(localeId, page.quality.strengthsTh, 'quality.strengthsTh')
    checkThaiCollection(localeId, page.quality.nextActionsTh, 'quality.nextActionsTh')
    for (const [index, gap] of (Array.isArray(page.quality.gaps) ? page.quality.gaps : []).entries()) {
      for (const field of ['descriptionTh', 'riskTh', 'neededEvidenceTh']) {
        if (nonEmpty(gap?.[field]) && !hasThai(gap[field])) {
          addIssue('P1', localeId, 'THAI_FIELD_WITHOUT_THAI_SCRIPT', {
            path: `quality.gaps[${index}].${field}`,
            value: gap[field],
          })
        }
      }
    }
  }

  let selectedHeroCount = 0
  try {
    const mediaLedger = await loadJson(path.join(researchRoot, localeId, 'media-ledger.json'))
    const selected = (mediaLedger.mediaAssets || []).filter((asset) => asset.status === contract.mediaConsistency.selectedStatus)
    selectedHeroCount = selected.length
    for (const asset of selected) {
      if (asset.displayPermission !== contract.mediaConsistency.selectedDisplayPermission) {
        addIssue('P0', localeId, 'SELECTED_HERO_DISPLAY_PERMISSION_MISMATCH', {
          mediaAssetId: asset.mediaAssetId || null,
          displayPermission: asset.displayPermission ?? null,
        })
      }
    }
    if (selected.length > 1) addIssue('P0', localeId, 'MULTIPLE_SELECTED_HEROES', selected.length)
    const hasProjection = Boolean(page.media?.hero)
    if ((selected.length === 1) !== hasProjection) {
      addIssue('P0', localeId, 'SELECTED_HERO_PROJECTION_MISMATCH', {
        selectedCount: selected.length,
        publicHeroPresent: hasProjection,
      })
    }
  } catch {
    addIssue('P0', localeId, 'MEDIA_LEDGER_MISSING_OR_INVALID')
  }

  if (outputType === 'source_limited_planning_draft') {
    const modulesByLanguage = {
      th: page.body?.supportedModules,
      en: page.body?.localizedContent?.en?.supportedModules,
    }
    let prewriting = null
    try {
      prewriting = await loadJson(path.join(researchRoot, localeId, 'prewriting.json'))
    } catch {
      addIssue('P0', localeId, 'PREWRITING_MISSING_OR_INVALID')
    }
    const primaryReader = prewriting?.readerContract?.primaryReader || prewriting?.readerContract?.primaryAudience
    if (contract.sourceLimitedRequirements.primaryReaderRequiredInPrewriting && !nonEmpty(primaryReader)) {
      addIssue('P1', localeId, 'PRIMARY_READER_CONTRACT_MISSING')
    }

    for (const [language, modules] of Object.entries(modulesByLanguage)) {
      if (!modules || typeof modules !== 'object') {
        addIssue('P0', localeId, 'SUPPORTED_READER_MODULES_MISSING', language)
        continue
      }
      for (const module of contract.sourceLimitedRequirements.requiredReaderModules) {
        if (modules[module] == null) addIssue('P1', localeId, 'REQUIRED_READER_MODULE_MISSING', { language, module })
      }
      for (const field of contract.sourceLimitedRequirements.requiredIdentityFields) {
        if (!nonEmpty(valueText(modules.identity?.[field]))) {
          addIssue('P1', localeId, 'IDENTITY_FIELD_MISSING', { language, field })
        }
      }
      for (const field of contract.sourceLimitedRequirements.requiredDecisionFields) {
        if (!nonEmpty(valueText(modules.decision?.[field]))) {
          addIssue('P1', localeId, 'DECISION_FIELD_MISSING', { language, field })
        }
      }
      for (const field of contract.sourceLimitedRequirements.requiredStoryFields) {
        if (!nonEmpty(modules.story?.[field])) addIssue('P1', localeId, 'STORY_FIELD_MISSING', { language, field })
      }

      const story = modules.story || {}
      const paragraphs = Array.isArray(story.paragraphs) ? story.paragraphs : []
      const chapters = Array.isArray(story.chapters) ? story.chapters : []
      const hasSceneSequence =
        chapters.length >= contract.sourceLimitedRequirements.minimumSupportedScenes &&
        chapters.length <= contract.sourceLimitedRequirements.maximumSupportedScenes
      if (!hasSceneSequence && paragraphs.length < contract.sourceLimitedRequirements.minimumStoryParagraphsWhenNoScenes) {
        addIssue('P1', localeId, 'SUPPORTED_STORY_MOVEMENT_MISSING', {
          language,
          paragraphs: paragraphs.length,
          chapters: chapters.length,
        })
      }
      const identityStrings = [
        valueText(modules.identity?.truthStatement),
        valueText(modules.identity?.quickAnswer),
        story.headline,
        story.pullLine,
      ]
        .map(normalize)
        .filter(Boolean)
      if (new Set(identityStrings).size !== identityStrings.length) {
        addIssue('P1', localeId, 'OPENING_COPY_FUNCTIONS_DUPLICATED', language)
      }

      const genericTitles = new Set(
        (contract.sourceLimitedRequirements.genericNoticingTitles?.[language] || []).map(normalize),
      )
      for (const [index, item] of (Array.isArray(modules.noticingDraft) ? modules.noticingDraft : []).entries()) {
        if (genericTitles.has(normalize(item?.title))) {
          addIssue('P1', localeId, 'GENERIC_NOTICING_TITLE', { language, index, title: item?.title || null })
        }
      }
    }
  }

  rows.push({
    localeId,
    rank,
    name,
    outputType,
    selectedHeroCount,
    issueCount: issues.length - before,
  })
}

if (requestedIds.size > 0) {
  const found = new Set(localeFiles.map((name) => name.slice(0, -5)))
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) addIssue('P0', localeId, 'REQUESTED_LOCALE_JSON_MISSING')
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-reader-storytelling-quality-audit-v1',
  releaseRoot,
  contract: path.relative(releaseRoot, contractPath),
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: rows.length,
  outputTypeCounts: Object.fromEntries(
    [...new Set(rows.map((row) => row.outputType || 'missing'))]
      .sort()
      .map((outputType) => [outputType, rows.filter((row) => (row.outputType || 'missing') === outputType).length]),
  ),
  severityCounts,
  passed: Object.values(severityCounts).every((count) => count === 0),
  rows,
  issues,
}
const serialized = `${JSON.stringify(report, null, 2)}\n`
if (outputFile) await writeFile(outputFile, serialized, 'utf8')
process.stdout.write(serialized)
if (!report.passed) process.exitCode = 1
