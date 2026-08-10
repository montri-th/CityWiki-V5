#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseArg = process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
const releaseRoot = path.resolve(projectRoot, releaseArg || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const requested = process.argv.filter((arg) => arg.startsWith('--locale=')).flatMap((arg) => arg.slice('--locale='.length).split(',')).filter(Boolean)
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = path.resolve(projectRoot, outputArg || path.join(releaseRoot, 'qa/wave-c11-entity-noticing-respect-audit.json'))
const contractFile = path.join(releaseRoot, 'contracts/c11-entity-noticing-respect-evidence-v1.json')
const contract = JSON.parse(await readFile(contractFile, 'utf8'))
const localeIds = requested.length ? requested : contract.localeIds
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const sorted = (values) => [...new Set(values || [])].sort()
const same = (left, right) => JSON.stringify(sorted(left)) === JSON.stringify(sorted(right))
const stringsAt = (value, pointer = '') => {
  if (typeof value === 'string') return [{ pointer: pointer || '/', text: value }]
  if (Array.isArray(value)) return value.flatMap((item, index) => stringsAt(item, `${pointer}/${index}`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => stringsAt(item, `${pointer}/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`))
  return []
}

const genericPatterns = contract.genericTitlePatterns.map((pattern) => new RegExp(pattern, 'iu'))
const backstagePatterns = contract.backstageReaderPatterns.map((pattern) => ({ pattern, regex: new RegExp(pattern, 'iu') }))
const reports = []

for (const localeId of localeIds) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const claimLedger = await load(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json'))
  const sourceLedger = await load(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'))
  const claims = claimLedger.claims || []
  const claimById = new Map(claims.map((claim) => [claim.claimId, claim]))
  const sourceIds = new Set((sourceLedger.sources || []).map((source) => source.sourceId))
  const outputType = contract.outputTypesByLocaleId[localeId]
  const thaiSeed = page.body?.publicSeed
  const englishSeed = page.body?.localizedContent?.en?.publicSeed
  const englishTranslations = page.body?.localizedContent?.en?.claimTranslations || []
  const englishById = new Map(englishTranslations.map((claim) => [claim.claimId, claim]))
  const entity = outputType === 'entity_resolution_pack'
  const thaiKnown = entity ? (thaiSeed?.safeToSayTh || []) : (thaiSeed?.knownNowTh || [])
  const englishKnown = englishSeed?.known || []
  const thaiQuestions = entity ? (thaiSeed?.questionsToResolveTh || []) : (thaiSeed?.needsFieldCheckTh || [])
  const englishQuestions = entity ? (englishSeed?.questions || []) : (englishSeed?.needsFieldCheck || [])
  const checks = []
  const issues = []
  const check = (checkId, passed, evidence) => {
    checks.push({ checkId, passed, evidence })
    if (!passed) issues.push({ checkId, evidence })
  }

  check('identity_type_and_fail_closed_policy',
    page.locale?.localeId === localeId
      && page.status?.outputType === outputType
      && page.body?.kind === outputType
      && page.status?.activationStatus === contract.policy.activationStatus
      && page.status?.indexPolicy === contract.policy.indexPolicy
      && page.status?.publicationAuthorized === contract.policy.publicationAuthorized,
    { expectedOutputType: outputType, locale: page.locale, status: page.status })
  check('bilingual_reader_surfaces_present', Boolean(thaiSeed && englishSeed), { thai: Boolean(thaiSeed), english: Boolean(englishSeed) })
  check('noticing_count_matches_claims', thaiKnown.length === claims.length && englishKnown.length === claims.length,
    { claimCount: claims.length, thaiNoticingCount: thaiKnown.length, englishNoticingCount: englishKnown.length })
  check('question_count_per_language', thaiQuestions.length === contract.expected.questionCountPerLanguage && englishQuestions.length === contract.expected.questionCountPerLanguage,
    { expected: contract.expected.questionCountPerLanguage, thaiQuestionCount: thaiQuestions.length, englishQuestionCount: englishQuestions.length })

  const allTitles = [...thaiKnown.map((row) => row.title), ...englishKnown.map((row) => row.title)]
  const badTitles = allTitles.filter((title) => typeof title !== 'string' || title.trim().length < 8 || genericPatterns.some((pattern) => pattern.test(title)))
  check('specific_non_generic_titles', badTitles.length === 0, { badTitles })
  check('unique_titles_within_each_language',
    new Set(thaiKnown.map((row) => row.title)).size === thaiKnown.length && new Set(englishKnown.map((row) => row.title)).size === englishKnown.length,
    { thaiUnique: new Set(thaiKnown.map((row) => row.title)).size, englishUnique: new Set(englishKnown.map((row) => row.title)).size })

  const noticingIssues = []
  for (const claim of claims) {
    const thaiRow = thaiKnown.find((row) => same(row.claimIds, [claim.claimId]))
    const englishRow = englishKnown.find((row) => same(row.claimIds, [claim.claimId]))
    const translation = englishById.get(claim.claimId)
    const expectedSourceIds = sorted(claim.support?.map((support) => support.sourceId))
    if (!thaiRow || !englishRow || !translation) {
      noticingIssues.push({ claimId: claim.claimId, issue: 'missing_thai_english_or_translation_row' })
      continue
    }
    if (thaiRow.text !== claim.publicWording) noticingIssues.push({ claimId: claim.claimId, issue: 'thai_text_not_claim_text' })
    if (englishRow.text !== translation.text) noticingIssues.push({ claimId: claim.claimId, issue: 'english_text_not_translation_text' })
    if (!same(thaiRow.sourceIds, expectedSourceIds) || !same(englishRow.sourceIds, expectedSourceIds) || !same(translation.sourceIds, expectedSourceIds)) noticingIssues.push({ claimId: claim.claimId, issue: 'source_binding_mismatch' })
    if (thaiRow.noticingId !== englishRow.noticingId) noticingIssues.push({ claimId: claim.claimId, issue: 'cross_language_noticing_id_mismatch' })
    if (!thaiRow.evidenceStatus || thaiRow.evidenceStatus !== englishRow.evidenceStatus) noticingIssues.push({ claimId: claim.claimId, issue: 'cross_language_evidence_status_mismatch' })
  }
  check('noticing_claim_source_and_language_parity', noticingIssues.length === 0, { issues: noticingIssues })

  const questionIssues = []
  for (let index = 0; index < Math.max(thaiQuestions.length, englishQuestions.length); index += 1) {
    const thaiRow = thaiQuestions[index]
    const englishRow = englishQuestions[index]
    if (!thaiRow || !englishRow) {
      questionIssues.push({ index, issue: 'missing_cross_language_question' })
      continue
    }
    const unknownClaimIds = sorted([...(thaiRow.claimIds || []), ...(englishRow.claimIds || [])].filter((claimId) => !claimById.has(claimId)))
    const expectedSourceIds = sorted((thaiRow.claimIds || []).flatMap((claimId) => claimById.get(claimId)?.support?.map((support) => support.sourceId) || []))
    if (thaiRow.respectId !== englishRow.respectId) questionIssues.push({ index, issue: 'respect_id_mismatch' })
    if (!same(thaiRow.claimIds, englishRow.claimIds)) questionIssues.push({ index, issue: 'claim_binding_mismatch' })
    if (!same(thaiRow.sourceIds, englishRow.sourceIds) || !same(thaiRow.sourceIds, expectedSourceIds)) questionIssues.push({ index, issue: 'source_binding_mismatch' })
    if (unknownClaimIds.length) questionIssues.push({ index, issue: 'unknown_claim_ids', unknownClaimIds })
    if ((thaiRow.sourceIds || []).some((sourceId) => !sourceIds.has(sourceId))) questionIssues.push({ index, issue: 'unknown_source_id' })
    if (!thaiRow.guidanceStatus || thaiRow.guidanceStatus !== englishRow.guidanceStatus) questionIssues.push({ index, issue: 'guidance_status_mismatch' })
  }
  check('question_claim_source_and_language_parity', questionIssues.length === 0, { issues: questionIssues })

  const readerStrings = stringsAt({ body: page.body, boundaryLabels: { th: page.boundary?.labelTh, en: page.boundary?.labelEn } })
  const backstageHits = readerStrings.flatMap((row) => backstagePatterns.filter(({ regex }) => regex.test(row.text)).map(({ pattern }) => ({ pointer: row.pointer, pattern, text: row.text })))
  check('reader_surface_excludes_backstage_language', backstageHits.length === 0, { hits: backstageHits })

  reports.push({
    localeId,
    slug: page.locale?.slug,
    outputType,
    passed: issues.length === 0,
    metrics: { claimCount: claims.length, thaiNoticingCount: thaiKnown.length, englishNoticingCount: englishKnown.length, thaiQuestionCount: thaiQuestions.length, englishQuestionCount: englishQuestions.length },
    checks,
    issues,
  })
}

const unknownLocaleIds = localeIds.filter((localeId) => !contract.localeIds.includes(localeId))
const audit = {
  schemaVersion: 'citywiki-c11-entity-field-noticing-respect-audit-v1',
  generatedAt: new Date().toISOString(),
  releaseId: path.basename(releaseRoot),
  cohort: 'C11',
  scope: { requestedLocaleIds: localeIds, expectedLocaleIds: contract.localeIds, unknownLocaleIds },
  contract: { path: path.relative(projectRoot, contractFile), sha256: sha256(await readFile(contractFile)) },
  checkedLocaleCount: reports.length,
  passedLocaleCount: reports.filter((report) => report.passed).length,
  failedLocaleCount: reports.filter((report) => !report.passed).length,
  severityCounts: { P0: 0, P1: reports.reduce((sum, report) => sum + report.issues.length, 0), P2: 0 },
  passed: unknownLocaleIds.length === 0 && reports.length === localeIds.length && reports.every((report) => report.passed),
  publicationAuthorized: false,
  safeToPromote: false,
  reports,
}
await mkdir(path.dirname(outputFile), { recursive: true })
await writeFile(outputFile, serialize(audit), 'utf8')
console.log(JSON.stringify({ outputFile, checkedLocaleCount: audit.checkedLocaleCount, passedLocaleCount: audit.passedLocaleCount, failedLocaleCount: audit.failedLocaleCount, passed: audit.passed }, null, 2))
if (!audit.passed) process.exitCode = 1
