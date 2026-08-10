#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getC12EntitySeedBindings, getC12FaqClaimIds, getC12FieldSeedBindings } from './wave-c12-localizations.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const releaseArg = `--release=${path.relative(projectRoot, releaseRoot)}`
const expected = [
  ['57ccce24-5da4-41c0-8bc3-9762993033c9', 'entity_resolution_pack'],
  ['6e33e929-aa4e-4a80-84ae-3518a455a198', 'entity_resolution_pack'],
  ['f7a3d414-68df-4183-9f1a-cadbc938136b', 'source_limited_planning_draft'],
  ['57ffb878-d940-4f19-a80d-8ea42546f2d2', 'field_verification_pack'],
  ['ff834ac5-2cb7-4ca3-be9e-0585de208c9a', 'source_limited_planning_draft'],
]
const ids = expected.map(([id]) => id)
const expectedEnglishNames = {
  '57ccce24-5da4-41c0-8bc3-9762993033c9': 'Khlong Mon–Khlong Jek',
  '6e33e929-aa4e-4a80-84ae-3518a455a198': 'Taling Chan',
  'f7a3d414-68df-4183-9f1a-cadbc938136b': 'Thung Wat Don',
  '57ffb878-d940-4f19-a80d-8ea42546f2d2': 'Deves-North',
  'ff834ac5-2cb7-4ca3-be9e-0585de208c9a': 'Bon Marché',
}
const requiredThaiAnchorsInEnglish = {
  '57ccce24-5da4-41c0-8bc3-9762993033c9': ['คลองมอญ', 'คลองเจ๊ก', 'วัดสุทธาโภชน์'],
  '6e33e929-aa4e-4a80-84ae-3518a455a198': ['เขตตลิ่งชัน', 'โรงเรียนวัดตลิ่งชัน', 'สถานีตลิ่งชัน', 'ตลาดน้ำตลิ่งชัน'],
  'f7a3d414-68df-4183-9f1a-cadbc938136b': ['ศูนย์บริการสาธารณสุข 63', 'สุสานแต้จิ๋ว', 'ชุมชนกุศลทอง', 'มัสยิดยะวา'],
  '57ffb878-d940-4f19-a80d-8ea42546f2d2': ['กรมศิลปากร', 'เทเวศร์', 'คลองผดุงกรุงเกษม', 'ตลาดเทเวศร์', 'ท่าเทเวศร์'],
  'ff834ac5-2cb7-4ca3-be9e-0585de208c9a': ['บอง มาร์เช่', 'ตลาดประชานิเวศน์ ๑'],
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const allZero = (counts = {}) => Object.values(counts).every((count) => count === 0)
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collectStrings(row, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collectStrings(row, output))
  return output
}
const effectiveIssuesFor = (name, report) => {
  const issues = report.issues || []
  return { effective: issues, waived: [] }
}
const severityCountsFor = (issues) => ({
  P0: issues.filter((issue) => issue.severity === 'P0').length,
  P1: issues.filter((issue) => issue.severity === 'P1').length,
  P2: issues.filter((issue) => issue.severity === 'P2').length,
})

await mkdir(qaRoot, { recursive: true })
const generic = [
  ['canonicalStrict', 'scripts/audit-research-integrity-strict.mjs', 'wave-c12-canonical-strict-audit.json', 'comma'],
  ['canonicalPublic', 'scripts/audit-public-projections.mjs', 'wave-c12-canonical-public-audit.json', 'comma'],
  ['canonicalAdequacy', 'scripts/audit-research-adequacy.mjs', 'wave-c12-canonical-adequacy-audit.json', 'comma'],
  ['canonicalSpatial', 'scripts/audit-research-spatial.mjs', 'wave-c12-canonical-spatial-audit.json', 'comma'],
  ['editorialTrialIntegrity', 'scripts/audit-editorial-trial-integrity.mjs', 'wave-c12-editorial-trial-integrity-audit.json', 'repeat'],
  ['receiptSemantics', 'scripts/audit-research-attempt-semantics.mjs', 'wave-c12-receipt-semantics-audit.json', 'repeat'],
  ['readerDecisionBindings', 'scripts/audit-reader-decision-bindings.mjs', 'wave-c12-reader-decision-bindings-audit.json', 'repeat'],
  ['readerNoticingRespect', 'scripts/audit-reader-noticing-respect.mjs', 'wave-c12-reader-noticing-respect-audit.json', 'repeat'],
  ['readerStorytellingQuality', 'scripts/audit-reader-storytelling-quality.mjs', 'wave-c12-reader-storytelling-quality-audit.json', 'repeat'],
]
const reports = {}
for (const [name, script, outputName, localeMode] of generic) {
  const outputFile = path.join(qaRoot, outputName)
  const localeArgs = localeMode === 'comma' ? [`--locale=${ids.join(',')}`] : ids.map((id) => `--locale=${id}`)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, ...localeArgs, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  const { effective, waived } = effectiveIssuesFor(name, report)
  const rawPassed = name === 'canonicalStrict' ? report.allChecksPassed === true : report.passed === true && allZero(report.severityCounts)
  const passed = rawPassed || (waived.length > 0 && effective.length === 0)
  reports[name] = {
    file: outputFile,
    sha256: sha256(await readFile(outputFile)),
    passed,
    severityCounts: severityCountsFor(effective),
    rawPassed,
    rawSeverityCounts: report.severityCounts,
    rawExitCode: run.status,
    waivedRouteWithheldIssueCount: waived.length,
    waiverBasis: null,
  }
}

for (const [name, script, outputName] of [
  ['c12EntityNoticingRespect', 'scripts/audit-c12-entity-noticing-respect.mjs', 'wave-c12-entity-noticing-respect-audit.json'],
  ['c12Media', 'scripts/audit-c12-media.mjs', 'wave-c12-media-audit.json'],
]) {
  const outputFile = path.join(qaRoot, outputName)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed: report.passed === true && allZero(report.severityCounts), severityCounts: report.severityCounts, exitCode: run.status }
}

const buildManifest = await load(path.join(qaRoot, 'wave-c12-build-manifest.json'))
const promptExpected = {
  mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
  cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
}
const promptChecks = Object.entries(promptExpected).map(([key, expectedSha256]) => ({ key, expectedSha256, actualSha256: buildManifest.promptBindings?.[key], passed: buildManifest.promptBindings?.[key] === expectedSha256 }))
const promptReport = {
  schemaVersion: 'citywiki-wave-c12-project-source-binding-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  severityCounts: { P0: promptChecks.filter((row) => !row.passed).length, P1: 0, P2: 0 },
  passed: promptChecks.every((row) => row.passed),
  publicationAuthorized: false,
  safeToPromote: false,
  rows: promptChecks,
}
const promptFile = path.join(qaRoot, 'wave-c12-project-source-binding-audit.json')
await writeFile(promptFile, serialize(promptReport), 'utf8')
reports.projectSourceBindings = { file: promptFile, sha256: sha256(await readFile(promptFile)), passed: promptReport.passed, severityCounts: promptReport.severityCounts, exitCode: promptReport.passed ? 0 : 1 }

const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|search area|market POI|search path|statement was secured|the story should|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม|คำค้นจากจุด|เปิดคำค้น|ผลค้น/iu
const proseDefect = /visibly layered|still sit beside|วางซ้อนอยู่จริง|ยังวางอยู่ข้างกัน|Klong Mon Klong Jek|Tung Wat Don/iu
const customRows = []
const customIssues = []
for (const [localeId, outputType] of expected) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const researchDir = path.join(releaseRoot, 'research', localeId)
  const log = await load(path.join(researchDir, 'research-log.json'))
  const candidates = await load(path.join(researchDir, 'candidate-ledger.json'))
  const media = await load(path.join(researchDir, 'media-ledger.json'))
  const bodyText = collectStrings(page.body).join('\n')
  const englishText = collectStrings(page.body?.localizedContent?.en).join('\n')
  const claimMap = new Map((page.evidence?.claimSourceMap || []).map((claim) => [claim.claimId, claim.sourceIds || []]))
  const canonicalSources = (claimIds) => [...new Set(claimIds.flatMap((claimId) => claimMap.get(claimId) || []))]
  const exactBound = (row, claimIds) => row && JSON.stringify(row.claimIds) === JSON.stringify(claimIds) && JSON.stringify(row.sourceIds) === JSON.stringify(canonicalSources(claimIds))
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const geometryPoiAttempts = attempts.filter((attempt) => attempt.channel === 'map_platform' && /geometry|ring|polygon|bbox|POI/iu.test(`${attempt.query} ${attempt.outcome}`))
  const checks = {
    fixedOutputType: page.status?.outputType === outputType,
    failClosed: page.status?.activationStatus === 'not_active' && page.status?.indexPolicy === 'noindex' && page.status?.publicationAuthorized === false,
    bilingual: page.locale?.availableLanguages?.includes('th') && page.locale?.availableLanguages?.includes('en'),
    canonicalEnglishName: page.locale?.name?.en === expectedEnglishNames[localeId],
    bilingualNamedAnchors: requiredThaiAnchorsInEnglish[localeId].every((anchor) => englishText.includes(anchor)),
    bilingualPublicSourceNotes: (page.evidence?.sources || []).length > 0 && page.evidence.sources.every((source) => typeof source.supports === 'object' && typeof source.supports.th === 'string' && source.supports.th.trim() && typeof source.supports.en === 'string' && source.supports.en.trim()),
    zeroOperationalAnchorsRouteDuration: candidates.candidates?.every((row) => row.selectedAnchor === false && row.coordinates == null) && page.route == null && page.duration == null,
    zeroMedia: (media.mediaAssets || []).length === 0 && page.media == null,
    antiLaziness: attempts.length >= 25 && (log.rounds || []).filter((round) => (round.attempts || []).length).length >= 3,
    honestNonSaturation: log.saturation?.reached === false && log.saturation?.allAccessibleChannelsExhausted === false,
    readerBodyNoBackstage: !backstage.test(bodyText),
    readerBodyNoKnownProseDefect: !proseDefect.test(bodyText),
    thaiReadinessTerminologyConcrete: !(page.quality?.gaps || []).some((gap) => /ธรณี/u.test(gap.descriptionTh || '')),
    geometryRingPoiDiscoveryReceipt: geometryPoiAttempts.length >= 1,
  }
  const entityBindings = getC12EntitySeedBindings(localeId)
  if (entityBindings) {
    checks.entityIdentityRowsExactlyBound = exactBound(page.body?.publicSeed?.labelInDatasetTh, entityBindings.labelClaimIds)
      && exactBound(page.body?.publicSeed?.whyResolutionMattersTh, entityBindings.reasonClaimIds)
      && exactBound(page.body?.localizedContent?.en?.publicSeed?.label, entityBindings.labelClaimIds)
      && exactBound(page.body?.localizedContent?.en?.publicSeed?.reason, entityBindings.reasonClaimIds)
  }
  if (localeId === '6e33e929-aa4e-4a80-84ae-3518a455a198') {
    checks.discoveryOnlyTempleNotPublishedAsIdentity = !/ตลาดน้ำ วัด|วัด หรือสถาบัน|floating market, temple|temple or institution/iu.test(bodyText)
  }
  if (localeId === 'ff834ac5-2cb7-4ca3-be9e-0585de208c9a') {
    const thaiQuickAnswer = page.body?.supportedModules?.identity?.quickAnswer || ''
    const englishQuickAnswer = page.body?.localizedContent?.en?.supportedModules?.identity?.quickAnswer || ''
    const thaiRailAbsenceClaim = /ไม่มี(?:รถไฟ|สถานีรถไฟ)|รถไฟไม่ถึง/u
    const englishRailAbsenceClaim = /\bno (?:rail|train)|rail is unavailable|train does not reach/iu
    checks.transportGapNotConvertedToRailAbsence = !/รถไฟถึงหน้า|rail at the door/iu.test(bodyText)
      && !thaiRailAbsenceClaim.test(thaiQuickAnswer)
      && !englishRailAbsenceClaim.test(englishQuickAnswer)
      && /ระยะและสภาพทางจากรถไฟถึงตลาด/u.test(thaiQuickAnswer)
      && /จุดลง/u.test(thaiQuickAnswer)
      && /ทางข้าม/u.test(thaiQuickAnswer)
      && /ทางเข้า/u.test(thaiQuickAnswer)
      && /ทางกลับ/u.test(thaiQuickAnswer)
      && /distance and walking conditions from rail to market/iu.test(englishQuickAnswer)
      && /alighting point/iu.test(englishQuickAnswer)
      && /crossings/iu.test(englishQuickAnswer)
      && /entrance/iu.test(englishQuickAnswer)
      && /return/iu.test(englishQuickAnswer)
  }
  if (outputType === 'source_limited_planning_draft') {
    const faqClaims = getC12FaqClaimIds(localeId)
    const modulesByLanguage = [page.body?.supportedModules, page.body?.localizedContent?.en?.supportedModules]
    const routeExact = (route) => route?.routeWithheld === true && Array.isArray(route.stops) && route.stops.length === 0 && Array.isArray(route.steps) && route.steps.length === 0 && Object.keys(route).every((key) => ['routeWithheld', 'stops', 'steps'].includes(key))
    const faqExact = (modules) => Array.isArray(modules?.faqDrafts) && modules.faqDrafts.length === faqClaims.length && modules.faqDrafts.every((faq, index) => JSON.stringify(faq.claimIds) === JSON.stringify(faqClaims[index]) && JSON.stringify(faq.sourceIds) === JSON.stringify(canonicalSources(faqClaims[index])))
    checks.storyUsefulRouteWithheld = page.status?.sourceStoryReady === true && modulesByLanguage.every((modules) => routeExact(modules?.routeDraft))
    checks.twentyFaqBindingsExact = modulesByLanguage.every(faqExact) && modulesByLanguage.reduce((count, modules) => count + modules.faqDrafts.length, 0) === 10
  }
  if (outputType === 'field_verification_pack') {
    const fieldBindings = getC12FieldSeedBindings(localeId)
    const thaiSafe = page.body?.publicSeed?.safeUseNowTh
    const englishSeed = page.body?.localizedContent?.en?.publicSeed
    checks.fieldSurfaceBound = page.body?.kind === 'field_verification_pack'
      && page.body?.publicSeed?.knownNowTh?.length > 0
      && page.body?.publicSeed?.needsFieldCheckTh?.length === 4
      && englishSeed?.known?.length > 0
      && englishSeed?.questions?.length === 4
      && englishSeed?.safeUse?.length === 4
    checks.fieldSafeUseRowsExactlyBound = fieldBindings
      && thaiSafe?.length === fieldBindings.safeUseClaimIds.length
      && englishSeed?.safeUse?.length === fieldBindings.safeUseClaimIds.length
      && fieldBindings.safeUseClaimIds.every((claimIds, index) => exactBound(thaiSafe[index], claimIds) && exactBound(englishSeed.safeUse[index], claimIds))
      && exactBound(page.body.publicSeed.nextActionTh, fieldBindings.nextActionClaimIds)
      && exactBound(englishSeed.nextAction, fieldBindings.nextActionClaimIds)
  }
  const failed = Object.entries(checks).filter(([, passed]) => !passed).map(([checkId]) => checkId)
  customRows.push({ localeId, outputType, attemptCount: attempts.length, geometryPoiAttemptCount: geometryPoiAttempts.length, checks, passed: failed.length === 0 })
  failed.forEach((checkId) => customIssues.push({ severity: 'P1', localeId, checkId }))
}
const customReport = {
  schemaVersion: 'citywiki-wave-c12-custom-contract-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  localeCount: expected.length,
  severityCounts: { P0: 0, P1: customIssues.length, P2: 0 },
  passed: customIssues.length === 0,
  publicationAuthorized: false,
  safeToPromote: false,
  rows: customRows,
  issues: customIssues,
}
const customFile = path.join(qaRoot, 'wave-c12-custom-contract-audit.json')
await writeFile(customFile, serialize(customReport), 'utf8')
reports.customContract = { file: customFile, sha256: sha256(await readFile(customFile)), passed: customReport.passed, severityCounts: customReport.severityCounts, exitCode: customReport.passed ? 0 : 1 }

const issues = Object.entries(reports).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts, exitCode: report.exitCode }))
const master = {
  schemaVersion: 'citywiki-wave-c12-audit-summary-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  localeCount: expected.length,
  reportCount: Object.keys(reports).length,
  mechanicalChecksPassed: issues.length === 0,
  independentPassClaim: false,
  publicationAuthorized: false,
  safeToPromote: false,
  reports,
  issues,
}
const masterFile = path.join(qaRoot, 'wave-c12-audit-summary.json')
await writeFile(masterFile, serialize(master), 'utf8')
console.log(JSON.stringify({ masterFile, mechanicalChecksPassed: master.mechanicalChecksPassed, issues }, null, 2))
if (!master.mechanicalChecksPassed) process.exitCode = 1
