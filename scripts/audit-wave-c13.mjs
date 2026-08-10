#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qaRoot = path.join(releaseRoot, 'qa')
const releaseArg = `--release=${path.relative(projectRoot, releaseRoot)}`
const expected = [
  ['c76ad659-64bb-4525-bb00-016ea1e0855a', 'field_verification_pack'],
  ['bad402f0-c927-4ce6-89f9-7d44ea1b4ba3', 'field_verification_pack'],
  ['f26ef073-2efb-4447-a6bf-7314e273ee71', 'entity_resolution_pack'],
  ['3b120005-eb97-4244-b635-579c3abdfaa6', 'entity_resolution_pack'],
  ['0983ac9a-9c34-4a84-a2c0-24df8fa2c20d', 'entity_resolution_pack'],
]
const ids = expected.map(([id]) => id)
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
const unique = (values) => [...new Set(values.filter(Boolean))]
const sameSet = (left, right) => {
  const a = [...new Set(left)].sort()
  const b = [...new Set(right)].sort()
  return JSON.stringify(a) === JSON.stringify(b)
}
const bindingIsCanonical = (row, claimMappings = []) => {
  if (!row || !row.claimIds?.length) return false
  const claimById = new Map(claimMappings.map((claim) => [claim.claimId, claim]))
  const expectedSourceIds = unique(row.claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []))
  return expectedSourceIds.length > 0
    && sameSet(row.sourceIds || [], expectedSourceIds)
    && sameSet((row.sourceRefs || []).map((source) => source.id), expectedSourceIds)
    && (row.sourceRefs || []).every((source) => /^https:\/\//u.test(source.url || ''))
}

await mkdir(qaRoot, { recursive: true })
const generic = [
  ['canonicalStrict', 'scripts/audit-research-integrity-strict.mjs', 'wave-c13-canonical-strict-audit.json', 'comma'],
  ['canonicalPublic', 'scripts/audit-public-projections.mjs', 'wave-c13-canonical-public-audit.json', 'comma'],
  ['canonicalAdequacy', 'scripts/audit-research-adequacy.mjs', 'wave-c13-canonical-adequacy-audit.json', 'comma'],
  ['canonicalSpatial', 'scripts/audit-research-spatial.mjs', 'wave-c13-canonical-spatial-audit.json', 'comma'],
  ['editorialTrialIntegrity', 'scripts/audit-editorial-trial-integrity.mjs', 'wave-c13-editorial-trial-integrity-audit.json', 'repeat'],
  ['receiptSemantics', 'scripts/audit-research-attempt-semantics.mjs', 'wave-c13-receipt-semantics-audit.json', 'repeat'],
  ['readerDecisionBindings', 'scripts/audit-reader-decision-bindings.mjs', 'wave-c13-reader-decision-bindings-audit.json', 'repeat'],
  ['readerNoticingRespect', 'scripts/audit-reader-noticing-respect.mjs', 'wave-c13-reader-noticing-respect-audit.json', 'repeat'],
  ['readerStorytellingQuality', 'scripts/audit-reader-storytelling-quality.mjs', 'wave-c13-reader-storytelling-quality-audit.json', 'repeat'],
  ['readerSilentProvenance', 'scripts/audit-reader-silent-provenance.mjs', 'wave-c13-reader-silent-provenance-audit.json', 'comma'],
]
const reports = {}
for (const [name, script, outputName, localeMode] of generic) {
  const outputFile = path.join(qaRoot, outputName)
  const localeArgs = localeMode === 'comma' ? [`--locale=${ids.join(',')}`] : ids.map((id) => `--locale=${id}`)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, ...localeArgs, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  const passed = name === 'canonicalStrict' ? report.allChecksPassed === true : report.passed === true && allZero(report.severityCounts)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed, severityCounts: report.severityCounts, exitCode: run.status }
}

for (const [name, script, outputName] of [
  ['c13EntityNoticingRespect', 'scripts/audit-c13-entity-noticing-respect.mjs', 'wave-c13-entity-noticing-respect-audit.json'],
  ['c13Media', 'scripts/audit-c13-media.mjs', 'wave-c13-media-audit.json'],
]) {
  const outputFile = path.join(qaRoot, outputName)
  const run = spawnSync(process.execPath, [path.join(projectRoot, script), releaseArg, `--output=${path.relative(projectRoot, outputFile)}`], { cwd: projectRoot, encoding: 'utf8' })
  const report = await load(outputFile)
  reports[name] = { file: outputFile, sha256: sha256(await readFile(outputFile)), passed: report.passed === true && allZero(report.severityCounts), severityCounts: report.severityCounts, exitCode: run.status }
}

const buildManifest = await load(path.join(qaRoot, 'wave-c13-build-manifest.json'))
const promptExpected = {
  mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
  cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
}
const promptRows = Object.entries(promptExpected).map(([key, expectedSha256]) => ({ key, expectedSha256, actualSha256: buildManifest.promptBindings?.[key], passed: buildManifest.promptBindings?.[key] === expectedSha256 }))
const promptReport = {
  schemaVersion: 'citywiki-wave-c13-project-source-binding-audit-v1', releaseId: path.basename(releaseRoot), generatedAt: new Date().toISOString(),
  severityCounts: { P0: promptRows.filter((row) => !row.passed).length, P1: 0, P2: 0 }, passed: promptRows.every((row) => row.passed),
  publicationAuthorized: false, safeToPromote: false, rows: promptRows,
}
const promptFile = path.join(qaRoot, 'wave-c13-project-source-binding-audit.json')
await writeFile(promptFile, serialize(promptReport), 'utf8')
reports.projectSourceBindings = { file: promptFile, sha256: sha256(await readFile(promptFile)), passed: promptReport.passed, severityCounts: promptReport.severityCounts, exitCode: promptReport.passed ? 0 : 1 }

const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|dataset label|internal romanization|before choosing an entity|before deciding what this story is about|before any overview is written|validated interior search point|interior search point|sharpens the search|organize fieldwork|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม|ช่วยแยกคำค้น/iu
const unsupportedAbsence = /no steward or local user defines|no name user defines|still lacks a named divider|ยังไม่มีผู้ดูแลหรือคนพื้นที่นิยาม|ยังไม่มีผู้ใช้ชื่อกำหนด/iu
const colloquialSynthesis = /wider colloquial area|colloquial use|พื้นที่กว้างกว่านั้น/iu
const thaiOriginalsByLocale = {
  'c76ad659-64bb-4525-bb00-016ea1e0855a': ['คลองบางขี้เก้ง', 'คลองบางขี้แก้ง', 'คลองบางด้วน', 'คลองทวีวัฒนา', 'ถนนหมู่บ้านเศรษฐกิจ', 'คลองบางจาก', 'หมู่บ้านเอเวอร์กรีนซิตี้'],
  'bad402f0-c927-4ce6-89f9-7d44ea1b4ba3': ['บางขุนนนท์', 'คลองบางขุนนนท์', 'คลองมอญ', 'สถานีบางขุนนนท์', 'วัดใหม่ยายแป้น', 'วัดศรีสุดาราม', 'ถนนบางขุนนนท์', 'คลองชักพระ'],
  'f26ef073-2efb-4447-a6bf-7314e273ee71': ['เขตบางเขน', 'แขวงอนุสาวรีย์', 'แขวงท่าแร้ง', 'เขตหลักสี่', 'แขวงตลาดบางเขน', 'สถานีบางเขน', 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน', 'โรงเรียนบางเขน (ไว้สาลีอนุสรณ์)', 'คลองบางเขน'],
  '3b120005-eb97-4244-b635-579c3abdfaa6': ['สถานีบางเขน', 'สถานีวัดเสมียนนารี', 'ถนนกำแพงเพชร 6', 'แขวงลาดยาว', 'เขตจตุจักร', 'พิพิธภัณฑ์ศิลปะไทยร่วมสมัย', 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน'],
  '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d': ['เขตบางซื่อ', 'แขวงบางซื่อ', 'แขวงวงศ์สว่าง', 'ตำบลบางซ่อน', 'สถานีบางซ่อน', 'ตลาดบางซ่อน', 'วัดเชิงหวาย', 'คลองบางซ่อน'],
}
const gapIdentityTokenByLocale = {
  'c76ad659-64bb-4525-bb00-016ea1e0855a': 'บางขี้แก้ง-ตะวันตก',
  'bad402f0-c927-4ce6-89f9-7d44ea1b4ba3': 'บางขุนนนท์',
  'f26ef073-2efb-4447-a6bf-7314e273ee71': 'บางเขน',
  '3b120005-eb97-4244-b635-579c3abdfaa6': 'สถานี',
  '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d': 'บางซ่อน',
}
const customRows = []
const customIssues = []
for (const [localeId, outputType] of expected) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const researchDir = path.join(releaseRoot, 'research', localeId)
  const log = await load(path.join(researchDir, 'research-log.json'))
  const candidates = await load(path.join(researchDir, 'candidate-ledger.json'))
  const media = await load(path.join(researchDir, 'media-ledger.json'))
  const geometry = await load(path.join(researchDir, 'geometry-poi-discovery-receipt.json'))
  const claimLedger = await load(path.join(researchDir, 'claim-ledger.json'))
  const sourceLedger = await load(path.join(researchDir, 'source-ledger.json'))
  const entityBoundary = await load(path.join(researchDir, 'entity-boundary.json'))
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const geometryPoiAttempts = attempts.filter((attempt) => attempt.channel === 'map_platform' && /geometry|ring|polygon|bbox|POI/iu.test(`${attempt.query} ${attempt.outcome}`))
  const englishText = collectStrings(page.body?.localizedContent?.en).join('\n')
  const publicBodyText = collectStrings(page.body).join('\n')
  const entityText = collectStrings(entityBoundary.entityResolution).join('\n')
  const sourceById = new Map((sourceLedger.sources || []).map((source) => [source.sourceId, source]))
  const claimById = new Map((claimLedger.claims || []).map((claim) => [claim.claimId, claim]))
  const storyEntry = { localeId, slug: page.locale.slug }
  const thaiStory = outputDocumentToStory({ document: page, entry: storyEntry, language: 'th' })
  const englishStory = outputDocumentToStory({ document: page, entry: storyEntry, language: 'en' })
  const gapDescriptions = (page.quality?.gaps || []).map((gap) => gap.descriptionTh || '')
  const checks = {
    fixedOutputType: page.status?.outputType === outputType,
    failClosed: page.status?.activationStatus === 'not_active' && page.status?.indexPolicy === 'noindex' && page.status?.publicationAuthorized === false,
    bilingual: page.locale?.availableLanguages?.includes('th') && page.locale?.availableLanguages?.includes('en'),
    zeroOperationalAnchorsRouteDuration: candidates.candidates?.every((row) => row.selectedAnchor === false && row.coordinates == null) && page.route == null && page.duration == null && page.cta == null,
    zeroMediaHero: (media.mediaAssets || []).length === 0 && page.media == null && media.hero == null,
    antiLaziness: attempts.length >= 25 && (log.rounds || []).filter((round) => (round.attempts || []).length).length >= 3,
    honestNonSaturation: log.saturation?.reached === false && log.saturation?.allAccessibleChannelsExhausted === false,
    readerBodyNoBackstage: !backstage.test(publicBodyText),
    absenceClaimsScopedToSelectedEvidence: !unsupportedAbsence.test(publicBodyText),
    noUnsupportedColloquialAreaSynthesis: !colloquialSynthesis.test(`${publicBodyText}\n${entityText}`),
    sourceNotesLocalizedThEn: (page.evidence?.sources || []).length > 0 && page.evidence.sources.every((source) => typeof source.supports === 'object' && typeof source.supports.th === 'string' && /[\u0E00-\u0E7F]/u.test(source.supports.th) && typeof source.supports.en === 'string' && source.supports.en.trim()),
    englishFirstMentionsKeepThaiOriginals: (thaiOriginalsByLocale[localeId] || []).every((name) => englishText.includes(name)),
    readerProseKeepsWorkflowSilent: !/(dataset label|internal romanization|which this edition romanizes|rendered here|source-specific forms)/iu.test(englishText),
    thaiQualityGapsAreLocaleSpecific: gapDescriptions.length === 5 && gapDescriptions.every((description) => /[\u0E00-\u0E7F]/u.test(description)) && gapDescriptions.join('\n').includes(gapIdentityTokenByLocale[localeId]),
    geometryDiscoveryOnly: geometryPoiAttempts.length >= 1 && geometry.safeguards?.discoveryLeadOnly === true && geometry.safeguards?.provesEntityIdentity === false && geometry.safeguards?.provesOfficialBoundary === false && geometry.safeguards?.provesAccessOrRoute === false && geometry.safeguards?.selectedPublicAnchorCount === 0,
    canonicalPoiFollowups: geometry.canonicalFollowupBindings?.length > 0,
  }
  if (localeId === 'bad402f0-c927-4ce6-89f9-7d44ea1b4ba3') {
    const footpath = sourceById.get('bkns-src-footpath')
    const orange = sourceById.get('bkns-src-orange')
    checks.bangKunnonExactDates = footpath?.publishedDate === '2026-07-21' && /21 July 2026.*40%/u.test(footpath?.evidenceLocator || '') && orange?.publishedDate === '2025-02-19' && /19 February 2025/u.test(orange?.evidenceLocator || '') && /21 July 2026/u.test(englishText) && /19 February 2025/u.test(englishText)
  }
  if (localeId === '3b120005-eb97-4244-b635-579c3abdfaa6') {
    const campusSources = new Set((claimById.get('bksrt-claim-campus')?.support || []).map((row) => row.sourceId))
    checks.bangKhenSrtCampusCanonicalUnion = campusSources.size === 2 && campusSources.has('bksrt-src-campus') && campusSources.has('bksrt-src-bangkhen')
  }
  if (localeId === '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d') {
    const admin = sourceById.get('bsn-src-admin')
    checks.bangSonElection2569Scope = /\/bangsue\/page\/sub\/23863\//u.test(admin?.canonicalUrl || '') && /2569/u.test(admin?.title || '') && /แขวงบางซื่อ/u.test(admin?.evidenceLocator || '') && /แขวงวงศ์สว่าง/u.test(admin?.evidenceLocator || '') && /2026 election page/u.test(englishText) && !/FY2025 plan|PDF page 4/iu.test(englishText)
  }
  if (outputType === 'field_verification_pack') {
    checks.fieldSurfaceBound = page.body?.kind === 'field_verification_pack' && page.body?.publicSeed?.knownNowTh?.length > 0 && page.body?.publicSeed?.needsFieldCheckTh?.length === 4 && page.body?.localizedContent?.en?.publicSeed?.known?.length > 0 && page.body?.localizedContent?.en?.publicSeed?.needsFieldCheck?.length === 4
  } else {
    checks.entityFailClosed = page.status?.sourceStoryReady === false && page.body?.kind === 'entity_resolution_pack'
    const languageRows = [
      [thaiStory, page.evidence?.claimSourceMap || []],
      [englishStory, page.body?.localizedContent?.en?.claimTranslations || []],
    ]
    checks.entityIdentityRowsAndHeroesCanonicallyBound = languageRows.every(([story, claimMappings]) => {
      const label = story.evidencePack?.knownItems?.[0]
      const reason = story.evidencePack?.reasonItems?.[0]
      return bindingIsCanonical(label, claimMappings)
        && bindingIsCanonical(reason, claimMappings)
        && sameSet(story.heroClaimIds || [], label.claimIds || [])
        && sameSet(story.heroSourceIds || [], label.sourceIds || [])
        && sameSet((story.heroSourceRefs || []).map((source) => source.id), (label.sourceRefs || []).map((source) => source.id))
    })
    if (localeId === 'f26ef073-2efb-4447-a6bf-7314e273ee71') {
      checks.bangKenFirstEnglishHeroAnchor = /Kasetsart University \[มหาวิทยาลัยเกษตรศาสตร์\]/u.test(englishStory.thesis || '')
        && !/English styling.*Bangkhen|Bangkhen.*English styling/iu.test(englishText)
    }
    if (localeId === '3b120005-eb97-4244-b635-579c3abdfaa6') {
      checks.bangKhenSrtFirstEnglishHeroAnchors = [
        /Bang Khen station \[สถานีบางเขน\]/u,
        /Wat Samian Nari station \[สถานีวัดเสมียนนารี\]/u,
        /MOCA Bangkok \[พิพิธภัณฑ์ศิลปะไทยร่วมสมัย\]/u,
        /Kasetsart University Bangkhen Campus \[มหาวิทยาลัยเกษตรศาสตร์ บางเขน\]/u,
      ].every((pattern) => pattern.test(englishStory.thesis || ''))
        && !/not a second official station name/iu.test(englishText)
    }
  }
  const failed = Object.entries(checks).filter(([, passed]) => !passed).map(([checkId]) => checkId)
  customRows.push({ localeId, outputType, attemptCount: attempts.length, geometryPoiAttemptCount: geometryPoiAttempts.length, canonicalFollowupCount: geometry.canonicalFollowupBindings?.length || 0, checks, passed: failed.length === 0 })
  failed.forEach((checkId) => customIssues.push({ severity: 'P1', localeId, checkId }))
}
const customReport = {
  schemaVersion: 'citywiki-wave-c13-custom-contract-audit-v1', releaseId: path.basename(releaseRoot), generatedAt: new Date().toISOString(), localeCount: expected.length,
  severityCounts: { P0: 0, P1: customIssues.length, P2: 0 }, passed: customIssues.length === 0, publicationAuthorized: false, safeToPromote: false,
  rows: customRows, issues: customIssues,
}
const customFile = path.join(qaRoot, 'wave-c13-custom-contract-audit.json')
await writeFile(customFile, serialize(customReport), 'utf8')
reports.customContract = { file: customFile, sha256: sha256(await readFile(customFile)), passed: customReport.passed, severityCounts: customReport.severityCounts, exitCode: customReport.passed ? 0 : 1 }

const issues = Object.entries(reports).filter(([, report]) => !report.passed).map(([name, report]) => ({ name, severityCounts: report.severityCounts, exitCode: report.exitCode }))
const master = {
  schemaVersion: 'citywiki-wave-c13-audit-summary-v1', releaseId: path.basename(releaseRoot), generatedAt: new Date().toISOString(), localeCount: expected.length,
  reportCount: Object.keys(reports).length, mechanicalChecksPassed: issues.length === 0, independentPassClaim: false, publicationAuthorized: false, safeToPromote: false,
  reports, issues,
}
const masterFile = path.join(qaRoot, 'wave-c13-audit-summary.json')
await writeFile(masterFile, serialize(master), 'utf8')
console.log(JSON.stringify({ masterFile, mechanicalChecksPassed: master.mechanicalChecksPassed, issues }, null, 2))
if (!master.mechanicalChecksPassed) process.exitCode = 1
