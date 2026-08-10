#!/usr/bin/env node

import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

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

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const forbiddenTrustState = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const forbiddenSourceHandlingTemplate =
  /\buse\s+[“"].+?[”"]\s+by\s+.+?\s+only\s+for\s+the\s+scope\s+stated\b|\bdo\s+not\s+extend\s+it\s+into\b|ใช้\s+[“"].+?[”"]\s+ของ.+?เฉพาะขอบเขตที่หน้าต้นทางระบุ|ไม่ขยายไปเป็นสภาพปัจจุบันนอกหน้าที่ของแหล่งนี้/iu
const skippedKeys = new Set([
  'sources',
  'sourceRefs',
  'sourceIds',
  'claimRefs',
  'claimIds',
  'heroSourceRefs',
  'heroSourceIds',
  'heroClaimIds',
  // The reader carries internal audit fields under `review`, but the UI renders
  // only scopeNote and limitations. Those two fields are inspected explicitly
  // below so internal claim maps do not create false public-language findings.
  'review',
  'release',
  'boundary',
  'readerProjection',
  'meta',
  'heroMeta',
  'map',
  // Resolution/field-pack questions and next actions are the explicit May 2.0
  // exception: uncertainty the reader or accountable owner must act on.
  'questionItems',
  'nextItems',
  'id',
  'kind',
  'schemaVersion',
  'status',
  'evidenceStatus',
  'url',
  'sourceUrl',
  'licenseUrl',
])

const issues = []
const rows = []

const inspectValue = ({ value, pointer, localeId, language }) => {
  if (typeof value === 'string') {
    if (forbiddenTrustState.test(value)) {
      issues.push({
        severity: 'P1',
        localeId,
        language,
        code: 'reader_visible_epistemic_workflow_language',
        pointer,
        excerpt: value,
      })
    }
    return
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => inspectValue({
      value: entry,
      pointer: `${pointer}/${index}`,
      localeId,
      language,
    }))
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [key, entry] of Object.entries(value)) {
    if (skippedKeys.has(key) || /^(?:source|claim).*(?:Ids?|Refs?)$/iu.test(key)) continue
    inspectValue({
      value: entry,
      pointer: `${pointer}/${key}`,
      localeId,
      language,
    })
  }
}

const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()

for (const name of localeFiles) {
  const localeId = name.slice(0, -5)
  const document = await readJson(path.join(releaseRoot, 'locales', name))
  const entry = {
    localeId,
    rank: document.locale?.rank,
    slug: document.locale?.slug,
    displayTitle: document.locale?.name,
    outputType: document.status?.outputType,
    rendererVariant: document.status?.rendererVariant,
  }
  const before = issues.length
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry, language })
    inspectValue({ value: story, pointer: '', localeId, language })
    inspectValue({
      value: {
        scopeNote: story.review?.scopeNote,
        limitations: story.review?.limitations,
      },
      pointer: '/review',
      localeId,
      language,
    })
    for (const [sourceIndex, source] of (story.sources || []).entries()) {
      const rawNote = source?.note
      const note = rawNote && typeof rawNote === 'object'
        ? rawNote[language] ?? rawNote.th ?? rawNote.en ?? null
        : rawNote
      if (typeof note !== 'string') continue
      if (forbiddenTrustState.test(note)) {
        issues.push({
          severity: 'P1',
          localeId,
          language,
          code: 'reader_visible_epistemic_workflow_language',
          pointer: `/sources/${sourceIndex}/note`,
          excerpt: note,
        })
      } else if (forbiddenSourceHandlingTemplate.test(note)) {
        issues.push({
          severity: 'P1',
          localeId,
          language,
          code: 'reader_visible_source_handling_template',
          pointer: `/sources/${sourceIndex}/note`,
          excerpt: note,
        })
      }
    }
  }
  rows.push({
    localeId,
    name: document.locale?.name || null,
    outputType: document.status?.outputType || null,
    issueCount: issues.length - before,
  })
}

const severityCounts = {
  P0: issues.filter((issue) => issue.severity === 'P0').length,
  P1: issues.filter((issue) => issue.severity === 'P1').length,
  P2: issues.filter((issue) => issue.severity === 'P2').length,
}
const report = {
  schemaVersion: 'citywiki-reader-silent-provenance-audit-v3',
  releaseRoot,
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: localeFiles.length,
  severityCounts,
  passed: issues.length === 0,
  rows,
  issues,
}

if (outputFile) await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
if (!report.passed) process.exitCode = 1
