#!/usr/bin/env node

import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory, readerLayoutForStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
    || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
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

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const values = (value) => Array.isArray(value) ? value.filter(Boolean) : []
const unique = (value) => [...new Set(values(value))]
const sameSet = (left, right) => {
  const a = unique(left).sort()
  const b = unique(right).sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const hasText = (value) => typeof value === 'string' && Boolean(value.trim())
const localizedText = (value, language) => {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ''
  return value[language] || value.th || value.en || ''
}
const isHttps = (value) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const issues = []
const rows = []
const addIssue = (severity, code, localeId, language, pointer, detail = null) => {
  issues.push({ severity, code, localeId, language, pointer, detail })
}

const collectSourceIds = (value, output = [], seen = new WeakSet()) => {
  if (Array.isArray(value)) {
    value.forEach((entry) => collectSourceIds(entry, output, seen))
    return output
  }
  if (!value || typeof value !== 'object') return output
  if (seen.has(value)) return output
  seen.add(value)
  for (const [key, entry] of Object.entries(value)) {
    if (key === 'sources' || key === 'release') continue
    if (key === 'sourceIds' && Array.isArray(entry)) output.push(...entry)
    else collectSourceIds(entry, output, seen)
  }
  return output
}

const checkBinding = ({
  row,
  pointer,
  localeId,
  language,
  claimById,
  sourceById,
  required = true,
}) => {
  if (!row || typeof row !== 'object') return
  const text = row.text || row.body || row.summary || row.note || row.a || row.title
  if (!hasText(text)) return
  const claimIds = unique(row.claimIds)
  const sourceIds = unique(row.sourceIds)
  const refs = values(row.sourceRefs)
  if (required && (!claimIds.length || !sourceIds.length || !refs.length)) {
    addIssue('P1', 'VISIBLE_FACT_WITHOUT_CITATION_BINDING', localeId, language, pointer, {
      text,
      claimIds,
      sourceIds,
      refCount: refs.length,
    })
    return
  }
  if (!claimIds.length && !sourceIds.length && !refs.length) return
  const missingClaims = claimIds.filter((claimId) => !claimById.has(claimId))
  if (missingClaims.length) {
    addIssue('P0', 'DANGLING_READER_CLAIM_ID', localeId, language, pointer, missingClaims)
    return
  }
  const canonicalSourceIds = [...new Set(claimIds.flatMap((claimId) => values(claimById.get(claimId)?.sourceIds)))]
  if (!sameSet(sourceIds, canonicalSourceIds)) {
    addIssue('P1', 'READER_SOURCE_UNION_NOT_CANONICAL', localeId, language, pointer, {
      claimIds,
      sourceIds,
      canonicalSourceIds,
    })
  }
  const refIds = refs.map((ref) => ref?.id).filter(Boolean)
  if (!sameSet(refIds, sourceIds)) {
    addIssue('P1', 'READER_REFERENCE_SET_MISMATCH', localeId, language, pointer, { sourceIds, refIds })
  }
  refs.forEach((ref, index) => {
    if (!sourceById.has(ref?.id)) {
      addIssue('P0', 'DANGLING_READER_SOURCE_REFERENCE', localeId, language, `${pointer}/sourceRefs/${index}`, ref?.id)
    }
    if (!isHttps(ref?.url)) {
      addIssue('P1', 'VISIBLE_CITATION_NOT_HTTPS', localeId, language, `${pointer}/sourceRefs/${index}`, ref?.url)
    }
  })
}

const checkBoundRows = (items, basePointer, context, required = true) => {
  values(items).forEach((row, index) => checkBinding({
    row,
    pointer: `${basePointer}/${index}`,
    required,
    ...context,
  }))
}

const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()

for (const filename of localeFiles) {
  const localeId = filename.slice(0, -5)
  const document = await readJson(path.join(releaseRoot, 'locales', filename))
  const entry = {
    localeId,
    slug: document.locale?.slug,
    rank: document.locale?.rank,
  }
  const before = issues.length
  if (
    document.status?.publicationAuthorized !== false
    || document.status?.activationStatus !== 'not_active'
    || document.status?.indexPolicy !== 'noindex'
    || document.status?.promotionRequired !== true
  ) {
    addIssue('P0', 'RELEASE_SAFEGUARD_MISMATCH', localeId, null, '/status', document.status)
  }

  for (const language of ['th', 'en']) {
    let story
    try {
      story = outputDocumentToStory({ document, entry, language })
    } catch (error) {
      addIssue('P0', 'READER_PROJECTION_THROW', localeId, language, '/', error.message)
      continue
    }
    const claims = language === 'en'
      ? values(document.body?.localizedContent?.en?.claimTranslations)
      : values(document.evidence?.claimSourceMap)
    const sources = values(document.evidence?.sources)
    const claimById = new Map(claims.map((claim) => [claim.claimId, claim]))
    const sourceById = new Map(sources.map((source) => [source.id, source]))
    const context = { localeId, language, claimById, sourceById }

    const cards = values(story.sources)
    if (cards.length < 3 || cards.length > 5) {
      addIssue('P1', 'SOURCE_CARD_COUNT_OUTSIDE_THREE_TO_FIVE', localeId, language, '/sources', cards.length)
    }
    const publiclyUsedSourceIds = new Set(collectSourceIds(story))
    cards.forEach((card, index) => {
      const raw = sourceById.get(card.id)
      if (!raw) {
        addIssue('P0', 'SOURCE_CARD_NOT_IN_LEDGER', localeId, language, `/sources/${index}`, card.id)
        return
      }
      if (!isHttps(card.url)) {
        addIssue('P1', 'SOURCE_CARD_URL_NOT_HTTPS', localeId, language, `/sources/${index}/url`, card.url)
      }
      if (!publiclyUsedSourceIds.has(card.id)) {
        addIssue('P1', 'SOURCE_CARD_UNUSED_BY_READER_SURFACES', localeId, language, `/sources/${index}`, card.id)
      }
      const rawNote = raw.supports
      if (
        !rawNote
        || typeof rawNote !== 'object'
        || Array.isArray(rawNote)
        || !hasText(rawNote.th)
        || !hasText(rawNote.en)
      ) {
        addIssue('P1', 'SOURCE_CARD_NOTE_NOT_BILINGUAL', localeId, language, `/sources/${index}/note`, rawNote)
        return
      }
      const renderedNote = localizedText(card.note, language)
      if (language === 'th' && !/\p{Script=Thai}/u.test(renderedNote)) {
        addIssue('P1', 'THAI_SOURCE_CARD_NOTE_HAS_NO_THAI', localeId, language, `/sources/${index}/note`, renderedNote)
      }
      if (language === 'en' && !/[A-Za-z]/u.test(renderedNote)) {
        addIssue('P1', 'ENGLISH_SOURCE_CARD_NOTE_HAS_NO_ENGLISH', localeId, language, `/sources/${index}/note`, renderedNote)
      }
    })

    if (readerLayoutForStory(story).boundaryAfterContent !== true) {
      addIssue('P1', 'BOUNDARY_NOT_AFTER_READER_CONTENT', localeId, language, '/readerProjection', story.readerProjection)
    }

    if (document.body?.kind === 'source_limited_planning_draft') {
      checkBinding({
        row: {
          text: story.thesis,
          claimIds: story.heroClaimIds,
          sourceIds: story.heroSourceIds,
          sourceRefs: story.heroSourceRefs,
        },
        pointer: '/thesis',
        ...context,
      })
      if (hasText(story.quickAnswer)) {
        checkBinding({
          row: {
            text: story.quickAnswer,
            claimIds: story.quickAnswerClaimIds,
            sourceIds: story.quickAnswerSourceIds,
            sourceRefs: story.quickAnswerSourceRefs,
          },
          pointer: '/quickAnswer',
          ...context,
        })
      }
      checkBoundRows(story.facets, '/facets', context)
      checkBinding({
        row: {
          text: story.opening?.heading,
          claimIds: story.opening?.headingClaimIds,
          sourceIds: story.opening?.headingSourceIds,
          sourceRefs: story.opening?.headingSourceRefs,
        },
        pointer: '/opening/heading',
        ...context,
      })
      checkBoundRows(story.opening?.paragraphs?.[language], `/opening/paragraphs/${language}`, context)
      checkBoundRows(story.chapters, '/chapters', context)
      if (hasText(story.routeGuide?.intro)) {
        checkBinding({
          row: {
            text: story.routeGuide.intro,
            claimIds: story.routeGuide.introClaimIds,
            sourceIds: story.routeGuide.introSourceIds,
            sourceRefs: story.routeGuide.introSourceRefs,
          },
          pointer: '/routeGuide/intro',
          ...context,
        })
      }
      checkBoundRows(story.routeGuide?.options, '/routeGuide/options', context)
      checkBoundRows(story.trip?.steps?.[language], `/trip/steps/${language}`, context)
      if (hasText(story.trip?.friction)) {
        checkBinding({
          row: {
            text: story.trip.friction,
            claimIds: story.trip.frictionClaimIds,
            sourceIds: story.trip.frictionSourceIds,
            sourceRefs: story.trip.frictionSourceRefs,
          },
          pointer: '/trip/friction',
          ...context,
        })
      }
      checkBoundRows(story.respect, '/respect', context)
      checkBoundRows(story.noticing, '/noticing', context)
      checkBoundRows(story.faqs, '/faqs', context)
      if (hasText(story.aftertaste)) {
        checkBinding({
          row: {
            text: story.aftertaste,
            claimIds: story.aftertasteClaimIds,
            sourceIds: story.aftertasteSourceIds,
            sourceRefs: story.aftertasteSourceRefs,
          },
          pointer: '/aftertaste',
          ...context,
        })
      }
      if (hasText(story.routeGuide?.mapNote)) {
        addIssue('P1', 'VISIBLE_MAP_NOTE_WITHOUT_ADJACENT_CITATIONS', localeId, language, '/routeGuide/mapNote', story.routeGuide.mapNote)
      }

      const rawModules = language === 'en'
        ? document.body?.localizedContent?.en?.supportedModules
        : document.body?.supportedModules
      const routeWithheld = rawModules?.routeDraft?.routeWithheld === true
      if (routeWithheld) {
        const nonMapOptions = values(story.routeGuide?.options).filter((item) => item.id !== 'map-note')
        if (
          values(story.trip?.steps?.[language]).length
          || nonMapOptions.length
          || hasText(story.meta?.duration)
        ) {
          addIssue('P0', 'WITHHELD_ROUTE_RENDERED', localeId, language, '/routeGuide', {
            stepCount: values(story.trip?.steps?.[language]).length,
            optionCount: nonMapOptions.length,
            duration: story.meta?.duration,
          })
        }
      }
    } else {
      checkBoundRows(story.evidencePack?.knownItems, '/evidencePack/knownItems', context)
      checkBoundRows(story.evidencePack?.reasonItems, '/evidencePack/reasonItems', context)
      checkBoundRows(story.evidencePack?.safeItems, '/evidencePack/safeItems', context)
    }
  }

  rows.push({
    localeId,
    slug: document.locale?.slug,
    outputType: document.status?.outputType,
    issueCount: issues.length - before,
  })
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const issueCodeCounts = Object.fromEntries(
  [...new Set(issues.map((issue) => issue.code))]
    .sort()
    .map((code) => [code, issues.filter((issue) => issue.code === code).length]),
)
const report = {
  schemaVersion: 'citywiki-global-reader-quality-max-audit-v1',
  releaseRoot,
  checkedLocaleCount: localeFiles.length,
  passedLocaleCount: rows.filter((row) => row.issueCount === 0).length,
  failedLocaleCount: rows.filter((row) => row.issueCount > 0).length,
  severityCounts,
  issueCodeCounts,
  passed: issues.length === 0 && localeFiles.length === (requestedIds.size || 100),
  rows,
  issues,
}

if (outputFile) await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
if (!report.passed) process.exitCode = 1
