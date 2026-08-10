#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '..')
const releaseRoot = path.join(repoRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const output = path.resolve(repoRoot, process.argv.find((arg) => arg.startsWith('--output='))?.slice(9) || path.join(releaseRoot, 'qa/c8-exact-prose-review.json'))
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const equalSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const collectProse = (value, key = '', outputRows = []) => {
  if (['claimRefs', 'sourceRefs', 'evidenceStatus', 'claimIds', 'sourceIds'].includes(key)) return outputRows
  if (typeof value === 'string') outputRows.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectProse(item, key, outputRows))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([childKey, item]) => collectProse(item, childKey, outputRows))
  return outputRows
}

const rows = [
  { id: '97c9edab-8cde-4616-b4a0-5c5b1e3049ca', name: 'Misagavan', outputType: 'entity_resolution_pack', hero: false },
  { id: 'f2d3acd4-0320-4033-8cb9-f7ec18125db0', name: 'Ratchada-East', outputType: 'field_verification_pack', hero: false },
  { id: 'e427d510-3e61-4053-a28b-92b4143e7e0b', name: 'Wat Arun', outputType: 'source_limited_planning_draft', hero: true },
  { id: 'ff64f2e9-8739-47d1-ac1b-9240d70089ed', name: 'Sam Peng', outputType: 'source_limited_planning_draft', hero: false },
  { id: '9fd5ff21-20da-431f-8b24-9528124ea504', name: 'Ari', outputType: 'source_limited_planning_draft', hero: false },
]

const bindings = {
  'e427d510-3e61-4053-a28b-92b4143e7e0b': {
    identity: {
      truthStatement: ['war-claim-detail', 'war-claim-synthesis'],
      quickAnswer: ['war-claim-detail', 'war-claim-worship', 'war-claim-fee-conflict', 'war-claim-boat', 'war-claim-synthesis'],
    },
    decision: {
      goodFor: ['war-claim-detail', 'war-claim-worship', 'war-claim-synthesis'],
      lessIdealFor: ['war-claim-fee-conflict', 'war-claim-boat', 'war-claim-synthesis'],
      mainFriction: ['war-claim-fee-conflict', 'war-claim-boat', 'war-claim-synthesis'],
    },
    story: {
      headline: ['war-claim-detail', 'war-claim-synthesis'],
      pullLine: ['war-claim-detail', 'war-claim-worship', 'war-claim-synthesis'],
      aftertaste: ['war-claim-detail', 'war-claim-synthesis'],
    },
  },
  'ff64f2e9-8739-47d1-ac1b-9240d70089ed': {
    identity: {
      truthStatement: ['smp-claim-trade-mix', 'smp-claim-current-need', 'smp-claim-synthesis'],
      quickAnswer: ['smp-claim-trade-mix', 'smp-claim-station-cap', 'smp-claim-current-need', 'smp-claim-crowd-perception', 'smp-claim-synthesis'],
    },
    decision: {
      goodFor: ['smp-claim-district-plan', 'smp-claim-trade-mix', 'smp-claim-current-need', 'smp-claim-synthesis'],
      lessIdealFor: ['smp-claim-station-cap', 'smp-claim-crowd-perception', 'smp-claim-synthesis'],
      mainFriction: ['smp-claim-station-cap', 'smp-claim-crowd-perception', 'smp-claim-synthesis'],
    },
    story: {
      headline: ['smp-claim-current-need', 'smp-claim-synthesis'],
      pullLine: ['smp-claim-trade-mix', 'smp-claim-current-need', 'smp-claim-synthesis'],
      aftertaste: ['smp-claim-trade-mix', 'smp-claim-synthesis'],
    },
  },
  '9fd5ff21-20da-431f-8b24-9528124ea504': {
    identity: {
      truthStatement: ['ari-claim-study-mix', 'ari-claim-synthesis'],
      quickAnswer: ['ari-claim-study-mix', 'ari-claim-laylao', 'ari-claim-timeout', 'ari-claim-synthesis'],
    },
    decision: {
      goodFor: ['ari-claim-study-mix', 'ari-claim-laylao', 'ari-claim-timeout', 'ari-claim-synthesis'],
      lessIdealFor: ['ari-claim-study-area', 'ari-claim-study-mix', 'ari-claim-new-flagship', 'ari-claim-synthesis'],
      mainFriction: ['ari-claim-study-area', 'ari-claim-synthesis'],
    },
    story: {
      headline: ['ari-claim-study-mix', 'ari-claim-synthesis'],
      pullLine: ['ari-claim-study-mix', 'ari-claim-laylao', 'ari-claim-new-flagship', 'ari-claim-synthesis'],
      aftertaste: ['ari-claim-study-mix', 'ari-claim-new-flagship', 'ari-claim-synthesis'],
    },
  },
}

const forbidden = [
  /product owner/iu,
  /top 100 selection/iu,
  /builder handoff/iu,
  /media clearance/iu,
  /release workflow/iu,
  /ผู้รับผิดชอบการคัดเลือก/iu,
  /เวิร์กโฟลว์/iu,
  /สคีมา/iu,
]
const cta = [/จองเลย/iu, /ไปกันเลย/iu, /ต้องไป/iu, /book now/iu, /visit now/iu, /must[- ]visit/iu]
const issues = []
const reviewRows = []
const add = (localeId, code, detail, severity = 'P1') => issues.push({ severity, localeId, code, detail })

for (const expected of rows) {
  const file = path.join(releaseRoot, 'locales', `${expected.id}.json`)
  const bytes = await readFile(file)
  const page = JSON.parse(bytes)
  if (page.status?.outputType !== expected.outputType) add(expected.id, 'OUTPUT_TYPE_CHANGED', page.status?.outputType, 'P0')
  if (Boolean(page.media?.hero) !== expected.hero) add(expected.id, 'HERO_DECISION_CHANGED', Boolean(page.media?.hero), 'P0')
  if (page.status?.activationStatus !== 'not_active' || page.status?.publicationAuthorized !== false || page.status?.indexPolicy !== 'noindex') add(expected.id, 'PUBLIC_SAFETY_CHANGED', page.status, 'P0')

  const thaiReader = page.body?.supportedModules || page.body?.publicSeed
  const englishReader = page.body?.localizedContent?.en?.supportedModules || page.body?.localizedContent?.en?.publicSeed
  const prose = collectProse([thaiReader, englishReader]).join('\n')
  for (const pattern of forbidden) if (pattern.test(prose)) add(expected.id, 'BACKSTAGE_JARGON_IN_READER_PROSE', pattern.source, 'P2')
  for (const pattern of cta) if (pattern.test(prose)) add(expected.id, 'UNSUPPORTED_VISIT_CTA_IN_READER_PROSE', pattern.source, 'P1')

  if (expected.outputType === 'source_limited_planning_draft') {
    const th = page.body.supportedModules
    const en = page.body.localizedContent.en.supportedModules
    for (const [language, modules] of [['th', th], ['en', en]]) {
      if (modules.routeDraft?.routeWithheld !== true || modules.routeDraft?.stops?.length !== 0 || modules.decision?.recommendedDuration !== null) add(expected.id, 'ROUTE_DURATION_CONTRADICTION', language, 'P0')
      if (!modules.decision?.mainFriction || !modules.story?.honestNote || modules.noticingDraft?.length !== 6 || modules.comfortRespectDraft?.items?.length !== 3) add(expected.id, 'READER_DECISION_OR_RESPECT_SURFACE_INCOMPLETE', language, 'P1')
      for (const [sectionName, expectedFields] of Object.entries(bindings[expected.id])) {
        for (const [field, expectedClaimIds] of Object.entries(expectedFields)) {
          if (!equalSets(modules[sectionName]?.claimRefs?.[field], expectedClaimIds)) add(expected.id, 'SEMANTIC_CLAIM_BINDING_MISMATCH', { language, sectionName, field }, 'P1')
        }
      }
    }
  } else {
    if (page.body?.supportedModules || page.body?.localizedContent?.en?.supportedModules) add(expected.id, 'PACK_CONTAINS_TRIP_MODULES', null, 'P0')
    if ((page.body?.localizedContent?.en?.claimTranslations || []).length !== 6) add(expected.id, 'PACK_ENGLISH_CLAIM_PARITY', null, 'P1')
  }

  reviewRows.push({
    localeId: expected.id,
    name: expected.name,
    outputType: expected.outputType,
    sha256: sha256(bytes),
    thaiEnglishReviewed: true,
    semanticBindingReviewed: expected.outputType === 'source_limited_planning_draft',
    routeDurationCtaMediaConsistencyReviewed: true,
    readerDignityAndBackstageLanguageReviewed: true,
    issueCount: issues.filter((issue) => issue.localeId === expected.id).length,
  })
}

const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]))
const report = {
  schemaVersion: 'citywiki-wave-c8-exact-prose-review-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  reviewerAgent: '/root/remediate_c1_c2_reader_quality',
  reviewBasis: ["May's CityWiki prompt v2.0", 'Project Source CityWiki Prompt Attachment v2.4 SHA-256 3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4'],
  reviewedLocaleCount: reviewRows.length,
  severityCounts,
  passed: Object.values(severityCounts).every((count) => count === 0),
  reviewRows,
  issues,
}
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ output, reviewedLocaleCount: reviewRows.length, severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
