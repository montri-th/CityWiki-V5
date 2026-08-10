#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const releaseArg = `--release=${path.relative(projectRoot, releaseRoot)}`
const expected = [
  ['69a601ac-60e6-4ff4-88b9-6796a44c0245', 'entity_resolution_pack'],
  ['a1d60bff-12fb-4f3d-b2fa-003ed33a8302', 'entity_resolution_pack'],
  ['480e6366-8541-475f-b870-e921280f6964', 'source_limited_planning_draft'],
  ['1988837c-fea3-40c7-b465-de9c8629ec45', 'entity_resolution_pack'],
  ['5d7a1552-a57c-4710-90dd-e7c6e259e71c', 'entity_resolution_pack'],
]
const ids = expected.map(([id]) => id)
const projectSourceBindings = {
  mayV2: {
    file: path.resolve(projectRoot, "../sources/May's CityWiki prompt v2.0.md"),
    manifestKey: 'mayV2Sha256',
    expectedSha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
  },
  cityWikiV24: {
    file: path.resolve(projectRoot, '../sources/CityWiki_Prompt_Attachment_v2_4_Integrated_Research_Charm_Citations_Media(3).md'),
    manifestKey: 'cityWikiV24Sha256',
    expectedSha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
  },
  productBriefV03: {
    file: path.resolve(projectRoot, '../sources/Product_Brief_CityWiki_v0_3.md'),
    manifestKey: 'productBriefV03Sha256',
    expectedSha256: '8a1348be6a24091a24a2f67a27ae9a5c9e28ef72254d25b663434c007e941df0',
  },
  jsonImplementationPlan: {
    file: path.resolve(projectRoot, '../sources/CityWiki_JSON_Implementation_Plan.md'),
    manifestKey: 'jsonImplementationPlanSha256',
    expectedSha256: '023f8547b965164f148931d66de579c367e90c383aac7a74750cee7286aee5b4',
  },
  cityWikiDesignSystemV10: {
    file: path.resolve(projectRoot, '../sources/landometer_citywiki_design_system_v1_0_charming_voice_integrated(1).md'),
    manifestKey: 'cityWikiDesignSystemV10Sha256',
    expectedSha256: '19288fb8b68c57d69eefc85984ade84f8bdd350fa544504bad067e314483889a',
  },
  jsonOutputAddendumV1: {
    file: path.resolve(projectRoot, '../sources/CityWiki_JSON_Output_Addendum_v1.md'),
    manifestKey: 'jsonOutputAddendumV1Sha256',
    expectedSha256: '65ee194d5a6615c5bc940f2d1171ee362623c931997c404d6eb4375b9077cc96',
  },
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

await mkdir(qaRoot, { recursive: true })
const generic = [
  ['canonicalStrict', 'scripts/audit-research-integrity-strict.mjs', 'wave-c14-canonical-strict-audit.json', 'comma'],
  ['canonicalPublic', 'scripts/audit-public-projections.mjs', 'wave-c14-canonical-public-audit.json', 'comma'],
  ['canonicalAdequacy', 'scripts/audit-research-adequacy.mjs', 'wave-c14-canonical-adequacy-audit.json', 'comma'],
  ['canonicalSpatial', 'scripts/audit-research-spatial.mjs', 'wave-c14-canonical-spatial-audit.json', 'comma'],
  ['editorialTrialIntegrity', 'scripts/audit-editorial-trial-integrity.mjs', 'wave-c14-editorial-trial-integrity-audit.json', 'repeat'],
  ['receiptSemantics', 'scripts/audit-research-attempt-semantics.mjs', 'wave-c14-receipt-semantics-audit.json', 'repeat'],
  ['readerDecisionBindings', 'scripts/audit-reader-decision-bindings.mjs', 'wave-c14-reader-decision-bindings-audit.json', 'repeat'],
  ['readerNoticingRespect', 'scripts/audit-reader-noticing-respect.mjs', 'wave-c14-reader-noticing-respect-audit.json', 'repeat'],
  ['readerStorytellingQuality', 'scripts/audit-reader-storytelling-quality.mjs', 'wave-c14-reader-storytelling-quality-audit.json', 'repeat'],
]
const reports = {}
for (const [name, script, outputName, localeMode] of generic) {
  const outputFile = path.join(qaRoot, outputName)
  const localeArgs = localeMode === 'comma' ? [`--locale=${ids.join(',')}`] : ids.map((id) => `--locale=${id}`)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, ...localeArgs, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  const passed = name === 'canonicalStrict'
    ? report.allChecksPassed === true
    : (report.passed === true && allZero(report.severityCounts))
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed, severityCounts: report.severityCounts, exitCode: run.status }
}

for (const [name, script, outputName] of [
  ['c14EntityNoticingRespect', 'scripts/audit-c14-entity-noticing-respect.mjs', 'wave-c14-entity-noticing-respect-audit.json'],
  ['c14Media', 'scripts/audit-c14-media.mjs', 'wave-c14-media-audit.json'],
]) {
  const outputFile = path.join(qaRoot, outputName)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed: report.passed === true && allZero(report.severityCounts), severityCounts: report.severityCounts, exitCode: run.status }
}

const buildManifestFile = path.join(qaRoot, 'wave-c14-build-manifest.json')
const buildManifest = await load(buildManifestFile)
const projectSourceRows = await Promise.all(Object.entries(projectSourceBindings).map(async ([bindingId, binding]) => {
  const actualSha256 = sha256(await readFile(binding.file))
  const manifestDirectSha256 = buildManifest.promptBindings?.[binding.manifestKey] || null
  const manifestSourceFile = buildManifest.promptBindings?.sourceFiles?.[bindingId] || null
  const expectedPath = path.relative(projectRoot, binding.file)
  const checks = {
    exactProjectSourceSha: actualSha256 === binding.expectedSha256,
    manifestDirectSha: manifestDirectSha256 === actualSha256,
    manifestSourceFileSha: manifestSourceFile?.sha256 === actualSha256,
    manifestSourceFilePath: manifestSourceFile?.path === expectedPath,
  }
  return { bindingId, path: expectedPath, expectedSha256: binding.expectedSha256, actualSha256, manifestDirectSha256, manifestSourceFile, checks, passed: Object.values(checks).every(Boolean) }
}))
const projectSourceIssues = projectSourceRows.filter((row) => !row.passed).map((row) => ({ severity: 'P0', bindingId: row.bindingId, failedChecks: Object.entries(row.checks).filter(([, passed]) => !passed).map(([checkId]) => checkId) }))
const projectSourceReport = {
  schemaVersion: 'citywiki-wave-c14-project-source-binding-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  purpose: 'Bind C14 generation to the read-only Project Source truth and editorial operating contracts instead of relying on unverified hard-coded labels.',
  operatingRules: [
    'May v2.0 governs reader usefulness, evidence-matched confidence and human prose.',
    'CityWiki Prompt Attachment v2.4 governs anti-laziness, boundary-aware research, source/claim traceability, charm trials, media restraint and output-type switching.',
    'Product Brief v0.3 and the JSON Implementation Plan govern product purpose, internal benchmark privacy and deterministic release gates.',
    'CityWiki Design System v1.0 governs the Charming public voice; JSON Output Addendum v1 governs the compatible structured-content shape.',
    'Locale Insight and supplied geometry guide contextual search and containment; they do not independently prove administrative, legal, historical or community-consensus facts.',
  ],
  severityCounts: { P0: projectSourceIssues.length, P1: 0, P2: 0 },
  passed: projectSourceIssues.length === 0,
  publicationAuthorized: false,
  safeToPromote: false,
  rows: projectSourceRows,
  issues: projectSourceIssues,
}
const projectSourceReportFile = path.join(qaRoot, 'wave-c14-project-source-binding-audit.json')
await writeFile(projectSourceReportFile, serialize(projectSourceReport), 'utf8')
reports.projectSourceBindings = { file: projectSourceReportFile, sha256: sha256(await readFile(projectSourceReportFile)), passed: projectSourceReport.passed, severityCounts: projectSourceReport.severityCounts, exitCode: projectSourceReport.passed ? 0 : 1 }

const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
const customRows = []
const customIssues = []
for (const [localeId, outputType] of expected) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const researchDir = path.join(releaseRoot, 'research', localeId)
  const log = await load(path.join(researchDir, 'research-log.json'))
  const sourceLedger = await load(path.join(researchDir, 'source-ledger.json'))
  const candidates = await load(path.join(researchDir, 'candidate-ledger.json'))
  const media = await load(path.join(researchDir, 'media-ledger.json'))
  const bodyText = collectStrings(page.body).join('\n')
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const resultRecords = attempts.flatMap((attempt) => attempt.resultRecords || [])
  const sourceById = new Map((sourceLedger.sources || []).map((source) => [source.sourceId, source]))
  const checks = {
    fixedOutputType: page.status?.outputType === outputType,
    failClosed: page.status?.activationStatus === 'not_active' && page.status?.indexPolicy === 'noindex' && page.status?.publicationAuthorized === false,
    bilingual: page.locale?.availableLanguages?.includes('th') && page.locale?.availableLanguages?.includes('en'),
    zeroAnchorsRoutesDuration: candidates.candidates?.every((row) => row.selectedAnchor === false && row.coordinates == null)
      && page.route == null
      && page.duration == null
      && (outputType === 'entity_resolution_pack' || (page.body?.supportedModules?.routeDraft?.routeWithheld === true && page.body.supportedModules.routeDraft.stops?.length === 0)),
    zeroMedia: (media.mediaAssets || []).length === 0 && page.media == null,
    antiLaziness: attempts.length >= 25 && (log.rounds || []).filter((round) => (round.attempts || []).length).length >= 3,
    honestNonSaturation: log.saturation?.reached === false && log.saturation?.allAccessibleChannelsExhausted === false,
    readerBodyNoBackstage: !backstage.test(bodyText),
  }
  if (localeId === '480e6366-8541-475f-b870-e921280f6964') {
    checks.pratunamReaderValue = /ค้าส่ง|แฟชั่น|wholesale|fashion/iu.test(bodyText) && /ก่อสร้าง|construction/iu.test(bodyText) && /คนทำงาน|worker/iu.test(bodyText)
    checks.pratunamStoryReadyButRouteWithheld = page.status?.sourceStoryReady === true && page.body?.supportedModules?.routeDraft?.routeWithheld === true
  } else {
    checks.entityFailClosed = page.status?.sourceStoryReady === false && page.body?.kind === 'entity_resolution_pack'
  }
  if (localeId === '69a601ac-60e6-4ff4-88b9-6796a44c0245') {
    const doe = sourceById.get('bb5-src-doe')
    const currentUrl = 'https://www.doe.go.th/prd/download/download_by_pool_file/147120'
    const retiredUrl = 'https://www.doe.go.th/prd/assets/upload/files/ipd_th/0a448084e53e69f82d92121076e41b2d.pdf'
    checks.doeLiveReplacement = doe?.canonicalUrl === currentUrl
      && doe?.publishedDate === '2026-07-06'
      && /page 25, row 149/iu.test(doe?.evidenceLocator || '')
      && /3c7d6d84dab66a2873eef57d6339849a0eba7d451251b306ad0e743520e23f9d/u.test(doe?.evidenceLocator || '')
    checks.doeSelectedReceipt = resultRecords.some((record) => record.sourceId === 'bb5-src-doe' && record.resultUrl === currentUrl && record.disposition === 'selected_source')
    checks.doeRetiredReceipt = resultRecords.some((record) => record.resultUrl === retiredUrl && record.disposition === 'rejected_other_documented_reason' && /404/iu.test(record.rejectionReason || ''))
    checks.doeReaderDateUpdated = /6 กรกฎาคม 2569/u.test(bodyText) && /6 July 2026/iu.test(bodyText)
  }
  if (localeId === '1988837c-fea3-40c7-b465-de9c8629ec45') {
    const propertyScout = sourceById.get('pps-src-propertyscout')
    const currentUrl = 'https://propertyscout.co.th/คู่มือทำเล/พรอมพงษ/'
    const retiredUrl = 'https://propertyscout.co.th/คู่มือทำเล/พร้อมพงษ์/'
    checks.propertyScoutLiveReplacement = propertyScout?.canonicalUrl === currentUrl
      && /369228952ce563f183f45e0a687d31e25447defdfa21235cb9367e5c3be968bf/u.test(propertyScout?.evidenceLocator || '')
    checks.propertyScoutSelectedReceipt = resultRecords.some((record) => record.sourceId === 'pps-src-propertyscout' && record.resultUrl === currentUrl && record.disposition === 'selected_source')
    checks.propertyScoutRetiredReceipt = resultRecords.some((record) => record.resultUrl === retiredUrl && record.disposition === 'rejected_other_documented_reason' && /404/iu.test(record.rejectionReason || ''))
    checks.propertyScoutPersonaRejected = resultRecords.some((record) => record.resultUrl === currentUrl && record.disposition === 'rejected_unverifiable_claim' && /Luxury, nationality and investment persona/iu.test(record.rejectionReason || ''))
  }
  const failed = Object.entries(checks).filter(([, passed]) => !passed).map(([checkId]) => checkId)
  customRows.push({ localeId, outputType, attemptCount: attempts.length, roundCount: (log.rounds || []).length, checks, passed: failed.length === 0 })
  failed.forEach((checkId) => customIssues.push({ severity: 'P1', localeId, checkId }))
}

const customReport = {
  schemaVersion: 'citywiki-wave-c14-custom-contract-audit-v1',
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
const customFile = path.join(qaRoot, 'wave-c14-custom-contract-audit.json')
await writeFile(customFile, serialize(customReport), 'utf8')
reports.customContract = { file: customFile, sha256: sha256(await readFile(customFile)), passed: customReport.passed, severityCounts: customReport.severityCounts, exitCode: customReport.passed ? 0 : 1 }

const issues = Object.entries(reports).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts, exitCode: report.exitCode }))
const master = {
  schemaVersion: 'citywiki-wave-c14-audit-summary-v1',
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
const masterFile = path.join(qaRoot, 'wave-c14-audit-summary.json')
await writeFile(masterFile, serialize(master), 'utf8')
console.log(JSON.stringify({ masterFile, mechanicalChecksPassed: master.mechanicalChecksPassed, issues }, null, 2))
if (!master.mechanicalChecksPassed) process.exitCode = 1
