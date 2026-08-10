#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = path.resolve(projectRoot, outputArg || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09/qa/wave-c7-c8-reader-quality-candidate.json')
const locales = [
  ['746242dc-d017-4a18-ab79-4e97b74dfab4', 'suan-mali'],
  ['bbe945f8-ca7f-4841-be46-a05dc04a9fc5', 'sang-hee'],
  ['d553ab57-abc8-4b95-a7a1-8b66e60253d5', 'klongtoei-market'],
  ['9d8062bb-f8a9-431d-8b97-06f855e178cf', 'rama-3-east'],
  ['184a78b7-c0ed-4f47-825a-7689219dc8b9', 'bang-rak'],
  ['9fd5ff21-20da-431f-8b24-9528124ea504', 'ari'],
  ['e427d510-3e61-4053-a28b-92b4143e7e0b', 'wat-arun'],
  ['ff64f2e9-8739-47d1-ac1b-9240d70089ed', 'sam-peng'],
  ['97c9edab-8cde-4616-b4a0-5c5b1e3049ca', 'misagavan'],
  ['f2d3acd4-0320-4033-8cb9-f7ec18125db0', 'ratchada-east'],
]
const forbidden = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const issues = []
const rows = []
const uniqueSorted = (values) => [...new Set(values || [])].sort()
const visibleOnly = (value) => {
  if (Array.isArray(value)) return value.map(visibleOnly)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['claimIds', 'sourceIds', 'sourceRefs'].includes(key))
    .map(([key, entry]) => [key, visibleOnly(entry)]))
}

for (const [localeId, slug] of locales) {
  const page = JSON.parse(await readFile(path.join(releaseRoot, 'locales', `${localeId}.json`), 'utf8'))
  const claimSources = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  const before = issues.length
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document: page, entry: { localeId, slug, rank: page.locale.rank }, language })
    if (story.sources.length < 3 || story.sources.length > 5) issues.push({ localeId, language, code: 'reader_source_card_count', detail: story.sources.length })
    for (const source of story.sources) {
      const raw = page.evidence.sources.find((row) => row.id === source.id)
      if (!raw?.supports?.th || !raw?.supports?.en) issues.push({ localeId, language, code: 'source_note_not_bilingual', detail: source.id })
      if (!/^https:\/\//u.test(source.url)) issues.push({ localeId, language, code: 'source_card_not_https', detail: source.id })
    }
    const visible = JSON.stringify(visibleOnly({ thesis: story.thesis, quickAnswer: story.quickAnswer, facets: story.facets, opening: story.opening, chapters: story.chapters, respect: story.respect, noticing: story.noticing, faqs: story.faqs, pack: story.evidencePack, review: { scopeNote: story.review.scopeNote, limitations: story.review.limitations }, sourceNotes: story.sources.map((source) => source.note) }))
    if (forbidden.test(visible)) issues.push({ localeId, language, code: 'reader_visible_workflow_language' })
    const materialRows = page.status.outputType === 'source_limited_planning_draft'
      ? [...story.opening.paragraphs[language], ...story.chapters, ...story.faqs]
      : [...story.evidencePack.knownItems, ...story.evidencePack.reasonItems, ...story.evidencePack.safeItems]
    materialRows.forEach((row, index) => {
      const canonical = uniqueSorted((row.claimIds || []).flatMap((claimId) => claimSources.get(claimId) || []))
      const refs = uniqueSorted((row.sourceRefs || []).map((source) => source.id))
      if (!row.claimIds?.length || !row.sourceIds?.length || !row.sourceRefs?.length) issues.push({ localeId, language, code: 'material_row_unbound', detail: index })
      else if (JSON.stringify(uniqueSorted(row.sourceIds)) !== JSON.stringify(canonical) || JSON.stringify(refs) !== JSON.stringify(canonical)) issues.push({ localeId, language, code: 'material_row_noncanonical', detail: index })
      else if (row.sourceRefs.some((source) => !/^https:\/\//u.test(source.url))) issues.push({ localeId, language, code: 'material_row_ref_not_https', detail: index })
    })
    if (page.status.outputType === 'source_limited_planning_draft') {
      const modules = language === 'th' ? page.body.supportedModules : page.body.localizedContent.en.supportedModules
      const claimIds = modules.routeDraft.claimRefs.mapNote
      const sourceIds = modules.routeDraft.sourceRefs.mapNote
      const canonical = uniqueSorted(claimIds.flatMap((claimId) => claimSources.get(claimId) || []))
      if (modules.routeDraft.mapNoteCitationPlacement !== 'route_option' || JSON.stringify(uniqueSorted(sourceIds)) !== JSON.stringify(canonical)) issues.push({ localeId, language, code: 'map_note_binding_or_placement' })
    }
    if (page.status.publicationAuthorized !== false || page.status.activationStatus !== 'not_active' || page.status.indexPolicy !== 'noindex') issues.push({ localeId, language, code: 'release_safeguard' })
  }
  rows.push({ localeId, slug, issueCount: issues.length - before })
}

const report = {
  schemaVersion: 'citywiki-wave-c7-c8-reader-quality-candidate-v1',
  releaseRoot,
  checkedLocaleCount: locales.length,
  issueCount: issues.length,
  passed: issues.length === 0,
  rows,
  issues,
}
await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify({ output: outputFile, checkedLocaleCount: locales.length, issueCount: issues.length, passed: report.passed }))
if (!report.passed) process.exitCode = 1
