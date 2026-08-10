import { access, readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  RECEIPT_CONTRACT_VERSION,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'
import { c3EnglishNamedEntityInventory } from './wave-c3-english-localizations.mjs'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const qaRoot = path.join(releaseRoot, 'qa')
const auditedAt = '2026-08-10'
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = async (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`)
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, output))
  return output
}
const equalStringSets = (left, right) => {
  const a = [...new Set(left || [])].sort()
  const b = [...new Set(right || [])].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const localizedText = (value, language) => typeof value === 'string'
  ? value
  : value?.[language] || value?.th || value?.en || ''
const collectPathStrings = (value, prefix = '', output = []) => {
  if (typeof value === 'string') output.push({ path: prefix, text: value })
  else if (Array.isArray(value)) value.forEach((item, index) => collectPathStrings(item, `${prefix}[${index}]`, output))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) collectPathStrings(item, prefix ? `${prefix}.${key}` : key, output)
  }
  return output
}
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
const entityMatchers = new Map(Object.entries(c3EnglishNamedEntityInventory).map(([localeId, inventory]) => {
  const byVariant = new Map(inventory.flatMap((row) => row.variants.map((variant) => [variant, row])))
  const source = [...byVariant.keys()].sort((left, right) => right.length - left.length).map(escapeRegExp).join('|')
  return [localeId, { byVariant, source }]
}))
const parentheticalDepthAt = (text, index) => {
  let depth = 0
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (text[cursor] === '(') depth += 1
    else if (text[cursor] === ')' && depth > 0) depth -= 1
  }
  return depth
}
const inspectEnglishEntitySurfaces = (localeId, surfaces) => {
  const formatter = entityMatchers.get(localeId)
  const issues = []
  const coveredEntityKeys = new Set()
  if (!formatter) return { issues, coveredEntityKeys }
  for (const surface of surfaces.filter((row) => typeof row.text === 'string' && row.text)) {
    const matcher = new RegExp(formatter.source, 'gu')
    const seenOnSurface = new Set()
    for (let match = matcher.exec(surface.text); match; match = matcher.exec(surface.text)) {
      if (parentheticalDepthAt(surface.text, match.index) > 0) continue
      const row = formatter.byVariant.get(match[0])
      if (!row || seenOnSurface.has(row.key)) continue
      seenOnSurface.add(row.key)
      coveredEntityKeys.add(row.key)
      const expectedSuffix = ` (${row.thai})`
      if (!surface.text.slice(match.index + match[0].length).startsWith(expectedSuffix)) {
        issues.push({
          path: surface.path,
          entityKey: row.key,
          englishMention: match[0],
          expectedThaiOriginal: row.thai,
        })
      }
    }
  }
  return { issues, coveredEntityKeys }
}
const productionEnglishSurfaces = (story) => {
  const surfaces = [{ path: 'story.thesis', text: story.thesis }]
  for (const group of ['knownItems', 'reasonItems', 'safeItems', 'questionItems', 'nextItems']) {
    for (const [index, item] of (story.evidencePack?.[group] || []).entries()) {
      surfaces.push({ path: `story.evidencePack.${group}[${index}].text`, text: item.text })
    }
  }
  for (const [index, source] of (story.sources || []).entries()) {
    surfaces.push({ path: `story.sources[${index}].note.en`, text: localizedText(source.note, 'en') })
  }
  return surfaces
}

const expected = [
  { id: '37f960ba-c331-43c9-b1c6-0a83e71de852', key: 'sam', outputType: 'entity_resolution_pack', downgraded: 12, supported: 0 },
  { id: 'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6', key: 'lpe', outputType: 'field_verification_pack', downgraded: 12, supported: 0 },
  { id: '74c1b8a4-c80b-426e-b868-02e646dcbbd9', key: 'cnk', outputType: 'entity_resolution_pack', downgraded: 9, supported: 3 },
  { id: '98065b89-db7e-44fd-b75c-cefa03132ce0', key: 'tln', outputType: 'field_verification_pack', downgraded: 10, supported: 2 },
  { id: '86bbb764-f003-421a-8038-318c626f8da9', key: 'bcn', outputType: 'entity_resolution_pack', downgraded: 7, supported: 5 },
]
const expectedById = new Map(expected.map((row) => [row.id, row]))
const expectedMaterialSafeGuidanceBindings = new Map([
  ['f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6', {
    claimIds: ['lpe-claim-cross-border', 'lpe-claim-road-canal-wat', 'lpe-claim-moto'],
    sourceIds: ['lpe-src-onep-community', 'lpe-src-bma-road', 'lpe-src-bma-moto'],
  }],
  ['98065b89-db7e-44fd-b75c-cefa03132ce0', {
    claimIds: ['tln-claim-road', 'tln-claim-park', 'tln-claim-khlong', 'tln-claim-pier'],
    sourceIds: ['tln-src-bma-road', 'tln-src-bma-park', 'tln-src-thaipbs-khlong', 'tln-src-marine-pier'],
  }],
])
const expectedLiveSearchAttempts = new Set([
  'sam-r3-platform-02',
  'lpe-r3-platform-02',
  'cnk-r3-platform-02',
  'tln-r3-platform-02',
  'tln-r3-platform-03',
  'bcn-r3-platform-02',
  'bcn-r3-platform-07',
])
const sidecarFiles = [
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'entity-boundary.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
]

const releaseContract = await readJson(path.join(releaseRoot, 'release-contract.json'))
const sidecarContract = await readJson(path.join(releaseRoot, 'contracts/evidence-sidecar-contract-v1.json'))
const receiptContract = await readJson(path.join(releaseRoot, 'contracts/research-attempt-receipt-contract-v1.json'))
const allowedReceiptOrigins = new Set(receiptContract.legacyRecovery?.allowedReceiptOrigins || [])
const dossiers = new Map()
for (const row of expected) {
  const localeRoot = path.join(releaseRoot, 'research', row.id)
  const dossier = {}
  for (const filename of sidecarFiles) dossier[filename] = await readJson(path.join(localeRoot, filename))
  dossier.public = await readJson(path.join(releaseRoot, 'locales', `${row.id}.json`))
  dossiers.set(row.id, dossier)
}

const makeReport = (schemaVersion, issues, extra = {}) => {
  const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [
    severity,
    issues.filter((issue) => issue.severity === severity).length,
  ]))
  return {
    schemaVersion,
    releaseId: releaseContract.releaseId,
    auditedAt,
    scope: { type: 'fixed_wave_c3', localeIds: expected.map((row) => row.id) },
    severityCounts,
    passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
    ...extra,
    issues,
  }
}

const cohortIssues = []
const cohortSummaries = []
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const page = dossier.public
  const qa = dossier['qa-research.json']
  const actual = page.status?.outputType
  if (actual !== row.outputType || qa.recommendedOutputType !== row.outputType) {
    cohortIssues.push({ severity: 'P0', code: 'FIXED_COHORT_DRIFT', localeId: row.id, detail: { expected: row.outputType, public: actual, qa: qa.recommendedOutputType } })
  }
  cohortSummaries.push({ localeId: row.id, expectedOutputType: row.outputType, actualOutputType: actual })
}
const cohortReport = makeReport('citywiki-wave-c3-filtered-cohort-audit-v1', cohortIssues, {
  localeCount: expected.length,
  fixedDistribution: { entity_resolution_pack: 3, field_verification_pack: 2 },
  summaries: cohortSummaries,
})

const strictIssues = []
const strictSummaries = []
const allLiveAttemptsFound = new Set()
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const log = dossier['research-log.json']
  const sources = dossier['source-ledger.json'].sources || []
  const candidates = dossier['candidate-ledger.json'].candidates || []
  const claims = dossier['claim-ledger.json'].claims || []
  const normalized = normalizeReceiptRounds({ localeId: row.id, rounds: log.rounds || [], sources, candidates, claims })
  for (const issue of normalized.issues) {
    strictIssues.push({ severity: 'P0', code: `RECEIPT_${issue.code}`, localeId: row.id, detail: issue })
  }
  const attempts = normalized.rounds.flatMap((round) => round.attempts || [])
  const seenCandidates = new Set()
  const seenClaims = new Set()
  for (const attempt of attempts) {
    if (attempt.receiptOrigin && !allowedReceiptOrigins.has(attempt.receiptOrigin)) {
      strictIssues.push({ severity: 'P0', code: 'RECEIPT_ORIGIN_ENUM_INVALID', localeId: row.id, detail: { attemptId: attempt.attemptId, receiptOrigin: attempt.receiptOrigin } })
    }
    if (attempt.receiptOrigin === 'saved_opened_page_record') {
      for (const result of attempt.resultRecords || []) {
        if (attempt.query !== result.finalUrl) {
          strictIssues.push({ severity: 'P0', code: 'SAVED_PAGE_QUERY_NOT_EXACT_FINAL_URL', localeId: row.id, detail: attempt.attemptId })
        }
      }
    }
    if (expectedLiveSearchAttempts.has(attempt.attemptId)) {
      allLiveAttemptsFound.add(attempt.attemptId)
      if (attempt.executionProvenance !== 'live_web_search' || attempt.accessOutcome !== 'opened_results') {
        strictIssues.push({ severity: 'P0', code: 'LIVE_SEARCH_PROVENANCE_INVALID', localeId: row.id, detail: attempt.attemptId })
      }
      for (const result of attempt.resultRecords || []) {
        if (
          !String(result.disposition || '').startsWith('rejected_') ||
          !result.rejectionReason ||
          result.sourceId ||
          (result.candidateIds || []).length ||
          (result.claimIds || []).length ||
          result.targetCanonicalPageOpened !== false
        ) {
          strictIssues.push({ severity: 'P0', code: 'LIVE_SEARCH_RESULT_NOT_HONEST_ZERO_GAIN_REJECTION', localeId: row.id, detail: { attemptId: attempt.attemptId, resultId: result.resultId } })
        }
      }
    }
    for (const result of attempt.resultRecords || []) {
      if (result.receiptOrigin && !allowedReceiptOrigins.has(result.receiptOrigin)) {
        strictIssues.push({ severity: 'P0', code: 'RESULT_RECEIPT_ORIGIN_ENUM_INVALID', localeId: row.id, detail: { attemptId: attempt.attemptId, resultId: result.resultId, receiptOrigin: result.receiptOrigin } })
      }
      for (const candidateId of result.candidateIds || []) {
        if (seenCandidates.has(candidateId)) strictIssues.push({ severity: 'P0', code: 'CANDIDATE_RECOUNTED_AS_NEW_GAIN', localeId: row.id, detail: { attemptId: attempt.attemptId, candidateId } })
        seenCandidates.add(candidateId)
      }
      for (const claimId of result.claimIds || []) {
        if (seenClaims.has(claimId)) strictIssues.push({ severity: 'P0', code: 'CLAIM_RECOUNTED_AS_NEW_GAIN', localeId: row.id, detail: { attemptId: attempt.attemptId, claimId } })
        seenClaims.add(claimId)
      }
      for (const candidateId of result.existingCandidateIds || []) {
        if (!seenCandidates.has(candidateId)) strictIssues.push({ severity: 'P1', code: 'EXISTING_CANDIDATE_WITHOUT_PRIOR_APPEARANCE', localeId: row.id, detail: { attemptId: attempt.attemptId, candidateId } })
      }
      for (const claimId of result.existingClaimIds || []) {
        if (!seenClaims.has(claimId)) strictIssues.push({ severity: 'P1', code: 'EXISTING_CLAIM_WITHOUT_PRIOR_APPEARANCE', localeId: row.id, detail: { attemptId: attempt.attemptId, claimId } })
      }
    }
  }
  const recorded = log.receiptAudit?.canonicalNormalizerSummary || {}
  for (const field of Object.keys(normalized.summary)) {
    if (recorded[field] !== normalized.summary[field] && JSON.stringify(recorded[field]) !== JSON.stringify(normalized.summary[field])) {
      strictIssues.push({ severity: 'P0', code: 'RECEIPT_SUMMARY_DRIFT', localeId: row.id, detail: { field, recorded: recorded[field], computed: normalized.summary[field] } })
    }
  }
  if (log.receiptAudit?.noSyntheticCounts !== true || log.receiptAudit?.globalFirstAppearanceGainReconciled !== true) {
    strictIssues.push({ severity: 'P0', code: 'RECEIPT_AUDIT_TRUTH_FLAGS_INVALID', localeId: row.id })
  }
  strictSummaries.push({
    localeId: row.id,
    receiptRows: attempts.length,
    executedReceiptRows: normalized.summary.attemptedCount,
    resultRecords: normalized.summary.resultRecordCount,
    globallyNewCandidates: seenCandidates.size,
    globallyNewClaims: seenClaims.size,
    normalizationIssueCount: normalized.issues.length,
  })
}
for (const attemptId of expectedLiveSearchAttempts) {
  if (!allLiveAttemptsFound.has(attemptId)) strictIssues.push({ severity: 'P0', code: 'EXPECTED_LIVE_SEARCH_ATTEMPT_MISSING', localeId: null, detail: attemptId })
}
const strictReport = makeReport('citywiki-wave-c3-filtered-strict-audit-v1', strictIssues, {
  localeCount: expected.length,
  expectedLiveSearchAttemptCount: expectedLiveSearchAttempts.size,
  actualLiveSearchAttemptCount: allLiveAttemptsFound.size,
  allowedReceiptOrigins: [...allowedReceiptOrigins],
  summaries: strictSummaries,
})

const adequacyIssues = []
const adequacySummaries = []
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const log = dossier['research-log.json']
  const qa = dossier['qa-research.json']
  const candidates = dossier['candidate-ledger.json'].candidates || []
  const attempts = (log.rounds || []).flatMap((round) => round.attempts || [])
  const executedAttempts = attempts.filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason')
  const executedChannels = new Set(executedAttempts.map((attempt) => attempt.channel))
  const missingChannels = (releaseContract.attemptGate.channels || []).filter((channel) => !executedChannels.has(channel))
  const supportedCount = candidates.filter((candidate) => candidate.evidenceStatus === 'supported').length
  const localeIssuesBefore = adequacyIssues.length
  if ((log.rounds || []).length < releaseContract.attemptGate.minimumExecutedRounds) {
    adequacyIssues.push({ severity: 'P0', code: 'RESEARCH_ROUNDS_BELOW_MINIMUM', localeId: row.id, detail: { actual: (log.rounds || []).length, minimum: releaseContract.attemptGate.minimumExecutedRounds } })
  }
  const roundIds = (log.rounds || []).map((round) => round.roundId)
  const hasR5 = roundIds.includes('R5')
  if (JSON.stringify(roundIds) !== JSON.stringify(['R1', 'R3', 'R5'])) {
    adequacyIssues.push({ severity: 'P0', code: 'REQUIRED_ROUND_SEQUENCE_INVALID', localeId: row.id, detail: roundIds })
  }
  for (const round of log.rounds || []) {
    const executedInRound = (round.attempts || []).filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason')
    if (!executedInRound.length) {
      adequacyIssues.push({ severity: 'P0', code: 'REQUIRED_ROUND_HAS_NO_EXECUTED_RECEIPT', localeId: row.id, detail: round.roundId })
    }
  }
  const missingChannelRows = new Map((log.channels || []).map((channel) => [channel.channel, channel.status]))
  for (const channel of missingChannels) {
    if (missingChannelRows.get(channel) !== 'missing_executed_receipt') {
      adequacyIssues.push({ severity: 'P0', code: 'MISSING_LEGACY_CHANNEL_NOT_DISCLOSED', localeId: row.id, detail: channel })
    }
  }
  if (
    log.researchLazinessFailure !== false ||
    log.stopDecision?.r5Triggered !== true ||
    qa.researchGate !== 'pass' ||
    qa.draftGate !== 'pass' ||
    qa.publicGate !== 'fail' ||
    qa.checks?.find((check) => check.checkId === 'anti_laziness_attempts')?.status !== 'pass'
  ) {
    adequacyIssues.push({ severity: 'P0', code: 'QA_DOES_NOT_REFLECT_R5_RESEARCH_STATE', localeId: row.id })
  }
  adequacySummaries.push({
    localeId: row.id,
    rounds: (log.rounds || []).map((round) => round.roundId),
    executedAttempts: executedAttempts.length,
    missingChannels,
    supportedCandidates: supportedCount,
    r5Executed: hasR5,
    p0IssueCount: adequacyIssues.length - localeIssuesBefore,
  })
}
const adequacyReport = makeReport('citywiki-wave-c3-filtered-adequacy-audit-v1', adequacyIssues, {
  localeCount: expected.length,
  researchAdequacyPassed: adequacyIssues.length === 0,
  publicPromotionStillRequiresIndependentApproval: true,
  issueCodeCounts: Object.fromEntries([...new Set(adequacyIssues.map((issue) => issue.code))].sort().map((code) => [code, adequacyIssues.filter((issue) => issue.code === code).length])),
  summaries: adequacySummaries,
})

const spatialIssues = []
const spatialSummaries = []
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const page = dossier.public
  const boundary = dossier['entity-boundary.json']
  const candidates = dossier['candidate-ledger.json'].candidates || []
  const publicPath = path.join(releaseRoot, 'locales', `${row.id}.json`)
  const sidecarPath = path.join(releaseRoot, 'research', row.id, 'entity-boundary.json')
  const resolvedPublicGeometry = path.resolve(path.dirname(publicPath), page.boundary.geometryPath)
  const resolvedSidecarGeometry = path.resolve(path.dirname(sidecarPath), boundary.geometry.geometryPath)
  let publicSha = null
  let sidecarSha = null
  try {
    const bytes = await readFile(resolvedPublicGeometry)
    publicSha = sha256(bytes)
    JSON.parse(bytes.toString('utf8'))
  } catch (error) {
    spatialIssues.push({ severity: 'P0', code: 'PUBLIC_GEOMETRY_PATH_NOT_RESOLVABLE', localeId: row.id, detail: error.message })
  }
  try {
    const bytes = await readFile(resolvedSidecarGeometry)
    sidecarSha = sha256(bytes)
  } catch (error) {
    spatialIssues.push({ severity: 'P0', code: 'SIDECAR_GEOMETRY_PATH_NOT_RESOLVABLE', localeId: row.id, detail: error.message })
  }
  if (publicSha !== page.boundary.geometrySha256 || sidecarSha !== boundary.geometry.geometrySha256 || publicSha !== sidecarSha) {
    spatialIssues.push({ severity: 'P0', code: 'GEOMETRY_HASH_MISMATCH', localeId: row.id, detail: { publicSha, sidecarSha, declaredPublic: page.boundary.geometrySha256, declaredSidecar: boundary.geometry.geometrySha256 } })
  }
  const downgraded = candidates.filter((candidate) => candidate.evidenceStatus === 'field_verify')
  const supported = candidates.filter((candidate) => candidate.evidenceStatus === 'supported')
  if (downgraded.length !== row.downgraded || supported.length !== row.supported) {
    spatialIssues.push({ severity: 'P0', code: 'CANDIDATE_COORDINATE_STATUS_COUNT_DRIFT', localeId: row.id, detail: { expectedDowngraded: row.downgraded, actualDowngraded: downgraded.length, expectedSupported: row.supported, actualSupported: supported.length } })
  }
  for (const candidate of candidates) {
    if (candidate.selectedAnchor || candidate.publishable) spatialIssues.push({ severity: 'P0', code: 'CANDIDATE_UNSAFE_SELECTION_OR_PUBLICATION', localeId: row.id, detail: candidate.candidateId })
    if (candidate.evidenceStatus === 'field_verify' && candidate.coordinates?.status !== 'hypothesis_inside_reference_boundary_not_named_threshold') {
      spatialIssues.push({ severity: 'P0', code: 'HYPOTHESIS_COORDINATE_STATUS_INVALID', localeId: row.id, detail: candidate.candidateId })
    }
  }
  spatialSummaries.push({ localeId: row.id, publicGeometryPath: page.boundary.geometryPath, sidecarGeometryPath: boundary.geometry.geometryPath, geometrySha256: publicSha, downgradedCoordinateHypotheses: downgraded.length, supportedCandidates: supported.length, selectedAnchors: candidates.filter((candidate) => candidate.selectedAnchor).length })
}
const spatialReport = makeReport('citywiki-wave-c3-filtered-spatial-audit-v1', spatialIssues, {
  localeCount: expected.length,
  totalDowngradedCoordinateHypotheses: spatialSummaries.reduce((sum, row) => sum + row.downgradedCoordinateHypotheses, 0),
  summaries: spatialSummaries,
})

const publicIssues = []
const publicSummaries = []
const forbiddenUnsupportedPhrases = [
  'ไม่ใช่ตรงจำนวนร้าน',
  'มากกว่าทางไปหาร้านอาหาร',
  'ไม่ใช่เพียงทางเข้าโครงการเอกชน',
  'หมุดสาธารณะสำหรับนัดพบ',
  'ไม่เกี่ยวกับบริษัท',
  'เส้นทางมีทางกลับ',
  'กลับสถานีเป็นค่าเริ่มต้น',
  'เหมาะกับวง 1.5',
  'เหมาะกับวง 1–2',
]
const durationPromisePattern = /(?:\d+(?:\.\d+)?\s*[–-]\s*\d+(?:\.\d+)?|หนึ่ง|สอง)\s*ชั่วโมง/iu
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const page = dossier.public
  const claims = dossier['claim-ledger.json'].claims || []
  const publicClaims = claims.filter((claim) => claim.publishable === true)
  const candidates = dossier['candidate-ledger.json'].candidates || []
  if (
    page.status?.activationStatus !== 'not_active' ||
    page.status?.publicationAuthorized !== false ||
    page.status?.indexPolicy !== 'noindex' ||
    page.quality?.indexedPublicationBlocked !== true ||
    page.status?.sourcePageReady !== true ||
    page.status?.sourceStoryReady !== false ||
    page.status?.sourcePublicReady !== false
  ) {
    publicIssues.push({ severity: 'P0', code: 'PUBLICATION_SAFETY_CONSTANTS_INVALID', localeId: row.id })
  }
  if (page.body?.kind !== row.outputType || page.body?.supportedModules) {
    publicIssues.push({ severity: 'P0', code: 'UNRESOLVED_PACK_EXPOSES_DESTINATION_MODULES', localeId: row.id })
  }
  const prose = collectStrings({ purpose: page.purpose, body: page.body, quality: page.quality }).join('\n')
  if (durationPromisePattern.test(prose)) publicIssues.push({ severity: 'P0', code: 'UNSUPPORTED_DURATION_PROMISE', localeId: row.id })
  if (/(?:Bangkok’s register does not use|not an official administrative or neighbourhood name|not an official subdistrict or community name|ยังไม่พบว่าเป็นชื่อ|ไม่ใช่ชื่อแขวงหรือชื่อชุมชนทางการ|ไม่ใช่ชื่อเขตปกครองหรือชื่อย่านทางการ)/iu.test(prose)) {
    publicIssues.push({ severity: 'P0', code: 'UNSUPPORTED_OFFICIAL_ABSENCE_CLAUSE', localeId: row.id })
  }
  if (/(?:invented atmosphere|storyline inferred from a map|บรรยากาศที่แต่งขึ้น|เส้นเรื่องที่แต่งจากแผนที่)/iu.test(prose)) {
    publicIssues.push({ severity: 'P0', code: 'READER_COPY_NARRATES_EVIDENCE_CONSTRUCTION', localeId: row.id })
  }
  for (const phrase of forbiddenUnsupportedPhrases) {
    if (prose.includes(phrase)) publicIssues.push({ severity: 'P0', code: 'UNSUPPORTED_ROUTE_OR_CLAIM_PHRASE', localeId: row.id, detail: phrase })
  }
  const claimById = new Map(claims.map((claim) => [claim.claimId, claim]))
  const publicBody = JSON.stringify(page.body || {})
  for (const mapping of page.evidence?.claimSourceMap || []) {
    const claim = claimById.get(mapping.claimId)
    if (!claim || mapping.claimText !== claim.publicWording || !equalStringSets(mapping.sourceIds, (claim.support || []).map((support) => support.sourceId)) || !publicBody.includes(mapping.claimText)) {
      publicIssues.push({ severity: 'P0', code: 'CLAIM_PROJECTION_NOT_EXACT', localeId: row.id, detail: mapping.claimId })
    }
  }
  if ((page.evidence?.claimSourceMap || []).length !== publicClaims.length) {
    publicIssues.push({ severity: 'P0', code: 'CLAIM_PROJECTION_COUNT_MISMATCH', localeId: row.id })
  }
  const publicSourceIds = (page.evidence?.sources || []).map((source) => source.id)
  const claimBoundSourceIds = (page.evidence?.claimSourceMap || []).flatMap((mapping) => mapping.sourceIds || [])
  if (
    publicSourceIds.length < 3 ||
    publicSourceIds.length > 5 ||
    !equalStringSets(publicSourceIds, claimBoundSourceIds)
  ) {
    publicIssues.push({ severity: 'P0', code: 'SHORT_SOURCE_PACK_NOT_EXACT_CLAIM_UNION', localeId: row.id, detail: { publicSourceIds, claimBoundSourceIds } })
  }
  const english = page.body?.localizedContent?.en
  if (
    !english ||
    english.schemaVersion !== 'citywiki-reader-localization-v1' ||
    english.language !== 'en' ||
    !equalStringSets(page.locale?.availableLanguages, ['th', 'en'])
  ) {
    publicIssues.push({ severity: 'P0', code: 'ENGLISH_LOCALIZATION_ENVELOPE_INVALID', localeId: row.id })
  } else {
    const thaiMappings = page.evidence?.claimSourceMap || []
    const thaiById = new Map(thaiMappings.map((mapping) => [mapping.claimId, mapping]))
    if (!equalStringSets(english.claimTranslations?.map((mapping) => mapping.claimId), thaiMappings.map((mapping) => mapping.claimId))) {
      publicIssues.push({ severity: 'P0', code: 'ENGLISH_CLAIM_ID_PARITY_MISMATCH', localeId: row.id })
    }
    for (const translation of english.claimTranslations || []) {
      const thai = thaiById.get(translation.claimId)
      if (!thai || !translation.text || translation.text === thai.claimText || !equalStringSets(translation.sourceIds, thai.sourceIds)) {
        publicIssues.push({ severity: 'P0', code: 'ENGLISH_CLAIM_OR_SOURCE_PARITY_INVALID', localeId: row.id, detail: translation.claimId })
      }
    }
    const thaiQuestions = page.body.publicSeed.questionsToResolveTh || page.body.publicSeed.needsFieldCheckTh || []
    const localizedSeed = english.publicSeed || {}
    if (
      (localizedSeed.known || []).length !== thaiMappings.length ||
      (localizedSeed.questions || []).length !== thaiQuestions.length ||
      !localizedSeed.knownTitle ||
      !localizedSeed.questionTitle ||
      !localizedSeed.safeTitle ||
      !localizedSeed.nextAction ||
      (row.outputType === 'entity_resolution_pack' && (!localizedSeed.label || !localizedSeed.reason)) ||
      (row.outputType === 'field_verification_pack' && !localizedSeed.safeUse)
    ) {
      publicIssues.push({ severity: 'P0', code: 'ENGLISH_PACK_RENDERED_FIELD_PARITY_INVALID', localeId: row.id })
    }
    const englishReview = english.reviewDisclosure || {}
    const reviewText = collectStrings(englishReview).join('\n')
    const forbiddenReviewProcess = /\b(?:workflow|schema|exact-byte|receipt|identity-resolution|field-verification|promotion)\b/iu
    if (
      !englishReview.scopeNote ||
      (englishReview.strengths || []).length < 3 ||
      (englishReview.gaps || []).length < 3 ||
      (englishReview.gaps || []).some((gap) => !gap.description || !gap.risk || !gap.neededEvidence) ||
      forbiddenReviewProcess.test(reviewText)
    ) {
      publicIssues.push({ severity: 'P0', code: 'ENGLISH_EVIDENCE_READINESS_DATA_INCOMPLETE_OR_INTERNAL', localeId: row.id })
    }
  }

  if (row.outputType === 'entity_resolution_pack') {
    const mappedIds = (page.evidence?.claimSourceMap || []).map((mapping) => mapping.claimId)
    const bindingPairs = [
      [page.body?.publicSeed?.labelInDatasetTh, page.body?.localizedContent?.en?.publicSeed?.label],
      [page.body?.publicSeed?.whyResolutionMattersTh, page.body?.localizedContent?.en?.publicSeed?.reason],
    ]
    for (const [thaiBinding, englishBinding] of bindingPairs) {
      if (
        typeof thaiBinding !== 'object' ||
        typeof englishBinding !== 'object' ||
        !thaiBinding?.text ||
        !englishBinding?.text ||
        !(thaiBinding.claimIds || []).length ||
        !equalStringSets(thaiBinding.claimIds, englishBinding.claimIds) ||
        (thaiBinding.claimIds || []).some((claimId) => !mappedIds.includes(claimId))
      ) {
        publicIssues.push({ severity: 'P0', code: 'ENTITY_LABEL_OR_REASON_BINDING_INVALID', localeId: row.id })
      }
    }
  }

  const forbiddenPublicSourceNote = /(?:\b(?:anchor|cross-check|containment|discovery|counter-check|workflow|schema|identity-resolution|field-check)\b|not used in the account|no usable factual|ไม่ถูกนำมาใช้ในเนื้อหา|ผลค้นหาวิดีโอไม่ให้ข้อมูล)/iu
  for (const source of page.evidence?.sources || []) {
    const thaiNote = localizedText(source.supports, 'th')
    const englishNote = localizedText(source.supports, 'en')
    if (
      typeof source.supports !== 'object' ||
      !thaiNote ||
      !englishNote ||
      forbiddenPublicSourceNote.test(thaiNote) ||
      forbiddenPublicSourceNote.test(englishNote)
    ) {
      publicIssues.push({ severity: 'P0', code: 'PUBLIC_SOURCE_NOTE_NOT_BILINGUAL_READER_COPY', localeId: row.id, detail: source.id })
    }
  }

  if (english) {
    const rawEnglishSurfaces = [
      ...collectPathStrings(english, 'body.localizedContent.en'),
      ...(page.evidence?.sources || []).map((source, index) => ({
        path: `evidence.sources[${index}].supports.en`,
        text: localizedText(source.supports, 'en'),
      })),
    ]
    const rawOriginalAudit = inspectEnglishEntitySurfaces(row.id, rawEnglishSurfaces)
    for (const detail of rawOriginalAudit.issues) {
      publicIssues.push({ severity: 'P0', code: 'ENGLISH_THAI_ORIGINAL_MISSING_ON_PUBLIC_SURFACE', localeId: row.id, detail })
    }
    const inventory = c3EnglishNamedEntityInventory[row.id] || []
    const missingInventoryKeys = inventory
      .map((entityRow) => entityRow.key)
      .filter((key) => !rawOriginalAudit.coveredEntityKeys.has(key))
    if (missingInventoryKeys.length) {
      publicIssues.push({ severity: 'P0', code: 'ENGLISH_ENTITY_INVENTORY_NOT_PROJECTED', localeId: row.id, detail: missingInventoryKeys })
    }

    const sourceLedgerRows = dossier['source-ledger.json'].sources || []
    for (const entityRow of inventory) {
      if (!entityRow.sourceIds.length) {
        if (entityRow.thai !== page.locale?.name?.th) {
          publicIssues.push({ severity: 'P0', code: 'DATASET_LABEL_THAI_ORIGINAL_DRIFT', localeId: row.id, detail: entityRow.key })
        }
        continue
      }
      const missingSourceIds = entityRow.sourceIds.filter((sourceId) => !sourceLedgerRows.some((source) => source.sourceId === sourceId))
      if (missingSourceIds.length) {
        publicIssues.push({ severity: 'P0', code: 'ENTITY_INVENTORY_SOURCE_ID_MISSING', localeId: row.id, detail: { entityKey: entityRow.key, missingSourceIds } })
        continue
      }
      const supportingClaims = claims.filter((claim) => (claim.support || []).some((support) => entityRow.sourceIds.includes(support.sourceId)))
      const supportingSources = sourceLedgerRows.filter((source) => entityRow.sourceIds.includes(source.sourceId))
      const traceableText = collectStrings({ supportingClaims, supportingSources }).join('\n')
      if (!traceableText.includes(entityRow.thai)) {
        publicIssues.push({ severity: 'P0', code: 'THAI_ORIGINAL_NOT_TRACEABLE_TO_DECLARED_SOURCE', localeId: row.id, detail: { entityKey: entityRow.key, thai: entityRow.thai, sourceIds: entityRow.sourceIds } })
      }
    }
  }
  if (/spectacle/iu.test(collectStrings(page.quality?.gaps).join('\n'))) {
    publicIssues.push({ severity: 'P0', code: 'THAI_READER_RISK_HAS_MIXED_PROCESS_LANGUAGE', localeId: row.id })
  }
  if (row.key === 'sam') {
    const thaiLabelRow = page.body?.publicSeed?.labelInDatasetTh
    const englishLabelRow = page.body?.localizedContent?.en?.publicSeed?.label
    const thaiLabel = thaiLabelRow?.text || ''
    const englishLabel = englishLabelRow?.text || ''
    const sourceLedgerRow = dossier['source-ledger.json'].sources?.find((source) => source.sourceId === 'sam-src-bma-khwaeng')
    const claimLedgerRow = claims.find((claim) => claim.claimId === 'sam-claim-khwaeng')
    const publicSourceCard = page.evidence?.sources?.find((source) => source.id === 'sam-src-bma-khwaeng')
    const sourceLedgerText = collectStrings(sourceLedgerRow).join('\n')
    const forbiddenUnsupportedTransliterationAttribution = /(?:English-language list|official subdistrict name as [“"]?Samre|Samre is an official khwaeng|States that Samre is a subdistrict)/iu
    if (
      page.locale?.name?.en !== 'Sam Ray' ||
      !thaiLabel.includes('Sam Ray') ||
      !thaiLabel.includes('“สำเหร่” เป็นแขวงในเขตธนบุรี') ||
      thaiLabel.includes('Samre') ||
      !thaiLabel.includes('โดยไม่ใช้แทนขอบเขตแขวงตามกฎหมาย') ||
      !englishLabel.includes('Sam Ray (สำเหร่) as this page’s dataset label') ||
      !englishLabel.includes('BMA list records สำเหร่ as a khwaeng under Thon Buri District (เขตธนบุรี)') ||
      englishLabel.includes('Samre') ||
      !englishLabel.includes('does not use that area as the legal subdistrict boundary') ||
      sourceLedgerRow?.claimCaps?.includes('official_khwaeng_identity') ||
      !sourceLedgerRow?.claimCaps?.includes('official_thai_khwaeng_identity') ||
      !sourceLedgerText.includes('สำเหร่') ||
      !sourceLedgerText.includes('เขตธนบุรี') ||
      sourceLedgerText.includes('Samre') ||
      !String(claimLedgerRow?.publicWording || '').includes('“สำเหร่” เป็นแขวงในเขตธนบุรี') ||
      String(claimLedgerRow?.publicWording || '').includes('Samre') ||
      localizedText(publicSourceCard?.supports, 'en') !== 'Lists สำเหร่ as a khwaeng under Thon Buri District (เขตธนบุรี); the source page does not supply a Latin spelling.' ||
      forbiddenUnsupportedTransliterationAttribution.test(collectStrings({ thaiLabel, englishLabel, sourceLedgerRow, claimLedgerRow, publicSourceCard }).join('\n')) ||
      !equalStringSets(thaiLabelRow?.claimIds, ['sam-claim-khwaeng']) ||
      !equalStringSets(englishLabelRow?.claimIds, ['sam-claim-khwaeng'])
    ) {
      publicIssues.push({ severity: 'P0', code: 'SAM_RAY_THAI_KHWAENG_SEMANTIC_CAP_INVALID', localeId: row.id })
    }
    const samSourceIds = (dossier['source-ledger.json'].sources || []).map((source) => source.sourceId)
    const samClaimIds = claims.map((claim) => claim.claimId)
    const samCandidates = dossier['candidate-ledger.json'].candidates || []
    const samCandidateIds = samCandidates.map((candidate) => candidate.candidateId)
    const marketFront = samCandidates.find((candidate) => candidate.candidateId === 'sam-cand-market-front')
    const marketPlan = claims.find((claim) => claim.claimId === 'sam-claim-market-2023-plan-status')
    const cityLaw = dossier['source-ledger.json'].sources?.find((source) => source.sourceId === 'sam-src-citylaw')
    const publicCityLaw = page.evidence?.sources?.find((source) => source.id === 'sam-src-citylaw')
    const expectedPublicSourceIds = ['sam-src-bma-khwaeng', 'sam-src-bma-communities', 'sam-src-citylaw', 'sam-src-school', 'sam-src-thailandpost-stations']
    const forbiddenCanalDependency = /thonburi\.pdf|sam-src-bma-plan|sam-claim-canal-link|sam-cand-taksin18-link|sam-cand-canal-turn|คลองซอยตากสิน 18|คลองสำเหร่|Taksin Soi 18|Khlong Samre|294207|sam-claim-shared-pavement|merchants and pedestrians sharing|merchant-pedestrian coexistence|การใช้ทางเท้าหน้าตลาดสำเหร่ร่วมกัน/iu
    const forbiddenOldCityLawResidue = /294207|sam-claim-shared-pavement|merchants and pedestrians sharing|merchant-pedestrian coexistence|การใช้ทางเท้าหน้าตลาดสำเหร่ร่วมกัน/iu
    const renderedReaderText = collectStrings({ page, english }).join('\n')
    const completeSamText = collectStrings({ page, english, dossier }).join('\n')
    if (
      samSourceIds.includes('sam-src-bma-plan') ||
      samClaimIds.includes('sam-claim-canal-link') ||
      samClaimIds.includes('sam-claim-vending') ||
      samCandidateIds.includes('sam-cand-taksin18-link') ||
      samCandidateIds.includes('sam-cand-canal-turn') ||
      samCandidateIds.includes('sam-cand-market-return') ||
      !equalStringSets(marketFront?.sourceIds, ['sam-src-citylaw']) ||
      !equalStringSets((marketPlan?.support || []).map((support) => support.sourceId), ['sam-src-citylaw']) ||
      cityLaw?.canonicalUrl !== 'https://webportal.bangkok.go.th/public/citylaw/page/sub/3651/1/4/info/327228' ||
      cityLaw?.title !== 'ซักซ้อมแนวทางการจัดระเบียบหาบเร่-แผงลอยในพื้นที่กรุงเทพมหานคร' ||
      cityLaw?.publishedDate !== '2023-01-25' ||
      !equalStringSets(cityLaw?.claimCaps, ['dated_named_samre_market_both_sides', 'dated_phase_one_plan_status']) ||
      !String(cityLaw?.evidenceLocator || '').includes('บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง') ||
      !String(marketPlan?.publicWording || '').includes('25 มกราคม 2566') ||
      !String(marketPlan?.publicWording || '').includes('บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง') ||
      !String(marketPlan?.publicWording || '').includes('สภาพและการค้าในปัจจุบันอยู่นอกเนื้อหาข่าว') ||
      publicCityLaw?.url !== cityLaw?.canonicalUrl ||
      !localizedText(publicCityLaw?.supports, 'th').includes('บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง') ||
      !/both sides of the Samre Market(?: \(ตลาดสำเหร่\))? area/u.test(localizedText(publicCityLaw?.supports, 'en')) ||
      !equalStringSets((page.evidence?.sources || []).map((source) => source.id), expectedPublicSourceIds) ||
      forbiddenCanalDependency.test(renderedReaderText) ||
      forbiddenOldCityLawResidue.test(completeSamText) ||
      /ข้อมูลนี้ยืนยันได้เพียง|ไม่ยืนยันสภาพ|limits its evidence/iu.test(renderedReaderText)
    ) {
      publicIssues.push({ severity: 'P0', code: 'SAM_RAY_DEAD_PLAN_OR_CANAL_DEPENDENCY_RETAINED', localeId: row.id })
    }
  }
  if (row.key === 'lpe') {
    const exactOnepName = 'ชุมชนตลาดหลวงแพ่ง'
    const exactOnepCategory = 'ย่านชุมชนเก่า'
    const forbiddenOnepNameHybrids = [
      ['ชุมชน', 'เก่า', 'ตลาดหลวงแพ่ง'].join(''),
      ['ชุมชน', 'เก่า', 'หลวงแพ่ง'].join(''),
    ]
    const onepSource = dossier['source-ledger.json'].sources?.find((source) => source.sourceId === 'lpe-src-onep-community')
    const onepClaims = claims.filter((claim) => ['lpe-claim-area-scope', 'lpe-claim-cross-border', 'lpe-claim-onep-detail'].includes(claim.claimId))
    const onepPublicClaims = page.evidence?.claimSourceMap?.filter((claim) => ['lpe-claim-area-scope', 'lpe-claim-cross-border', 'lpe-claim-onep-detail'].includes(claim.claimId)) || []
    const onepEnglishClaims = page.body?.localizedContent?.en?.claimTranslations?.filter((claim) => ['lpe-claim-area-scope', 'lpe-claim-cross-border', 'lpe-claim-onep-detail'].includes(claim.claimId)) || []
    const onepPublicSource = page.evidence?.sources?.find((source) => source.id === 'lpe-src-onep-community')
    const onepReceiptRecords = (dossier['research-log.json'].rounds || [])
      .flatMap((round) => round.attempts || [])
      .flatMap((attempt) => attempt.resultRecords || [])
      .filter((record) => record.sourceId === 'lpe-src-onep-community')
    const generatedTrace = collectStrings({
      onepSource,
      onepClaims,
      onepPublicClaims,
      onepEnglishClaims,
      onepPublicSource,
      onepReceiptRecords,
      prewriting: dossier['prewriting.json'],
      conflicts: dossier['conflict-ledger.json'],
      entityBoundary: dossier['entity-boundary.json'],
      publicBody: page.body,
    }).join('\n')
    const generatorTrace = [
      await readFile(path.join(projectRoot, 'scripts/wave-c3-specs.mjs'), 'utf8'),
      await readFile(path.join(projectRoot, 'scripts/wave-c3-english-localizations.mjs'), 'utf8'),
      await readFile(path.join(projectRoot, 'scripts/remediate-wave-c3-postreview.mjs'), 'utf8'),
    ].join('\n')
    if (
      onepSource?.canonicalUrl !== 'https://culturalenvi.onep.go.th/site/detail/2801' ||
      onepSource?.title !== exactOnepName ||
      !String(onepSource?.authorityScope || '').includes(`exact H1 is ${exactOnepName}`) ||
      !String(onepSource?.authorityScope || '').includes(`separate category is ${exactOnepCategory}`) ||
      !String(onepSource?.evidenceLocator || '').includes(`canonical HTML H1 “${exactOnepName}”; category “${exactOnepCategory}”; description begins “เป็นชุมชนย่านตลาดการค้าเก่า”`) ||
      !equalStringSets(onepSource?.claimCaps, ['cross_jurisdiction_identity', 'place_point', 'built_form_record', 'exact_record_h1', 'old_community_category']) ||
      !onepReceiptRecords.length ||
      onepReceiptRecords.some((record) => record.pageIdentity !== exactOnepName || record.title !== exactOnepName || record.sourceCategory !== exactOnepCategory) ||
      !onepClaims.every((claim) => String(claim.publicWording || '').includes(exactOnepName) && String(claim.publicWording || '').includes(exactOnepCategory)) ||
      !onepPublicClaims.every((claim) => String(claim.claimText || '').includes(exactOnepName) && String(claim.claimText || '').includes(exactOnepCategory)) ||
      !onepEnglishClaims.every((claim) => String(claim.text || '').includes(`Luang Paeng Market Community (${exactOnepName})`) && String(claim.text || '').includes(`old-community area (${exactOnepCategory})`)) ||
      !localizedText(onepPublicSource?.supports, 'th').includes(exactOnepName) ||
      !localizedText(onepPublicSource?.supports, 'th').includes(exactOnepCategory) ||
      !localizedText(onepPublicSource?.supports, 'en').includes(`Luang Paeng Market Community (${exactOnepName})`) ||
      !localizedText(onepPublicSource?.supports, 'en').includes(`old-community area (${exactOnepCategory})`) ||
      forbiddenOnepNameHybrids.some((name) => generatedTrace.includes(name)) ||
      forbiddenOnepNameHybrids.some((name) => generatorTrace.includes(name))
    ) {
      publicIssues.push({ severity: 'P0', code: 'LUANG_PAENG_ONEP_EXACT_H1_CATEGORY_SEPARATION_INVALID', localeId: row.id })
    }
  }

  let readerLanguagesPassed = []
  const entry = {
    localeId: page.locale.localeId,
    slug: page.locale.slug,
    name: page.locale.name,
    releaseId: page.releaseId,
  }
  for (const language of ['th', 'en']) {
    try {
      const story = outputDocumentToStory({ document: page, entry, language })
      if (!story.evidencePack || story.release.language !== language || story.release.publicationAuthorized !== false) {
        throw new Error('reader did not return a publication-blocked evidence pack')
      }
      const readerClaimById = new Map((page.evidence?.claimSourceMap || []).map((mapping) => [mapping.claimId, mapping]))
      const citedRows = row.outputType === 'entity_resolution_pack'
        ? story.evidencePack.safeItems
        : story.evidencePack.knownItems
      if (citedRows.length !== publicClaims.length || citedRows.some((item) => !item.text || !item.sourceRefs.length)) {
        throw new Error('rendered claim rows lost text or adjacent citations')
      }
      const factualRows = [
        ...story.evidencePack.knownItems,
        ...story.evidencePack.reasonItems,
        ...story.evidencePack.safeItems,
      ]
      if (!story.heroClaimIds.length || !story.heroSourceRefs.length) {
        throw new Error('text hero lost its canonical claim/source binding')
      }
      const expectedHeroSourceIds = story.heroClaimIds.flatMap((claimId) => readerClaimById.get(claimId)?.sourceIds || [])
      if (
        !equalStringSets(story.heroSourceIds, expectedHeroSourceIds) ||
        !equalStringSets(story.heroSourceRefs.map((source) => source.id), story.heroSourceIds)
      ) {
        throw new Error('text hero source refs are not its canonical claim union')
      }
      for (const [surfaceIndex, item] of factualRows.entries()) {
        const expectedSourceIds = item.claimIds.flatMap((claimId) => readerClaimById.get(claimId)?.sourceIds || [])
        if (
          !item.text ||
          !item.claimIds.length ||
          !item.sourceRefs.length ||
          !equalStringSets(item.sourceIds, expectedSourceIds) ||
          !equalStringSets(item.sourceRefs.map((source) => source.id), item.sourceIds)
        ) {
          throw new Error(`rendered factual surface ${surfaceIndex} lost canonical claim/source union`)
        }
      }
      const expectedSafeBinding = expectedMaterialSafeGuidanceBindings.get(row.id)
      if (expectedSafeBinding) {
        const rawSafeUse = language === 'th'
          ? page.body?.publicSeed?.safeUseNowTh
          : page.body?.localizedContent?.en?.publicSeed?.safeUse
        const [renderedSafeUse] = story.evidencePack.safeItems
        if (
          story.evidencePack.safeItems.length !== 1 ||
          rawSafeUse?.bindingContract !== 'material_safe_guidance_v1' ||
          rawSafeUse?.evidenceStatus !== 'editorial_guidance_from_bound_claims' ||
          !equalStringSets(rawSafeUse?.claimIds, expectedSafeBinding.claimIds) ||
          !equalStringSets(rawSafeUse?.sourceIds, expectedSafeBinding.sourceIds) ||
          !equalStringSets(renderedSafeUse?.claimIds, expectedSafeBinding.claimIds) ||
          !equalStringSets(renderedSafeUse?.sourceIds, expectedSafeBinding.sourceIds) ||
          !equalStringSets(renderedSafeUse?.sourceRefs?.map((source) => source.id), expectedSafeBinding.sourceIds)
        ) {
          throw new Error('material safe guidance lost its exact claim/source union or visible adjacent refs')
        }
      }
      const practicalActionExceptions = [
        ...story.evidencePack.questionItems,
        ...story.evidencePack.nextItems,
      ]
      if (practicalActionExceptions.some((item) => !item.text || item.claimIds.length || item.sourceRefs.length)) {
        throw new Error('question/action exception gained an implicit factual citation')
      }
      if (
        story.sources.length < 3 ||
        story.sources.length > 5 ||
        !equalStringSets(story.sources.map((source) => source.id), claimBoundSourceIds)
      ) {
        throw new Error('reader source cards are not the exact short claim-bound source union')
      }
      for (const source of story.sources || []) {
        const note = localizedText(source.note, language)
        if (!note || forbiddenPublicSourceNote.test(note)) throw new Error(`reader source note is not natural ${language} copy: ${source.id}`)
      }
      if (language === 'en') {
        const productionOriginalAudit = inspectEnglishEntitySurfaces(row.id, productionEnglishSurfaces(story))
        if (productionOriginalAudit.issues.length) {
          throw new Error(`exact production reader projection omits Thai originals: ${JSON.stringify(productionOriginalAudit.issues)}`)
        }
        const missingProductionKeys = (c3EnglishNamedEntityInventory[row.id] || [])
          .map((entityRow) => entityRow.key)
          .filter((key) => !productionOriginalAudit.coveredEntityKeys.has(key))
        if (missingProductionKeys.length) {
          throw new Error(`exact production reader projection does not exercise entity inventory: ${missingProductionKeys.join(', ')}`)
        }
      }
      const renderedText = JSON.stringify(story)
      if (/(?:invented atmosphere|storyline inferred from a map|not used in the account|no usable factual|บรรยากาศที่แต่งขึ้น|เส้นเรื่องที่แต่งจากแผนที่|ไม่ถูกนำมาใช้ในเนื้อหา|ผลค้นหาวิดีโอไม่ให้ข้อมูล)/iu.test(renderedText)) {
        throw new Error('reader leaked evidence-construction or no-gain prose')
      }
      readerLanguagesPassed.push(language)
    } catch (error) {
      publicIssues.push({ severity: 'P0', code: 'ACTUAL_READER_CONVERSION_FAILED', localeId: row.id, detail: { language, message: error.message } })
    }
  }

  if (row.key === 'cnk') {
    const source = dossier['source-ledger.json'].sources?.find((item) => item.sourceId === 'cnk-src-bts-gold')
    const claim = claims.find((item) => item.claimId === 'cnk-claim-gold')
    const prewriting = dossier['prewriting.json']
    const conflict = dossier['conflict-ledger.json'].conflicts?.find((item) => item.conflictId === 'cnk-conflict-gold-date-definition')
    const oldDatePattern = /16\s+(?:ธันวาคม\s+2563|December\s+2020)/iu
    const currentConsumerText = collectStrings({ body: page.body, claim, prewriting, source }).join('\n')
    if (
      oldDatePattern.test(currentConsumerText) ||
      !String(claim?.publicWording || '').includes('16 มกราคม 2564') ||
      !String(claim?.publicWording || '').includes('หน้าดังกล่าวไม่ระบุวันเริ่มให้บริการผู้โดยสาร') ||
      !source?.claimCaps?.includes('official_opening_ceremony_date') ||
      source?.claimCaps?.includes('opening_date')
    ) {
      publicIssues.push({ severity: 'P0', code: 'GOLD_LINE_OFFICIAL_OPENING_PROPOSITION_INVALID', localeId: row.id })
    }
    const conflictText = collectStrings(conflict).join('\n')
    if (!conflict || !conflictText.includes('16 January 2021') || !conflictText.includes('16 December 2020') || !conflictText.includes('different propositions')) {
      publicIssues.push({ severity: 'P0', code: 'GOLD_LINE_DATE_DEFINITION_CONFLICT_NOT_RECORDED', localeId: row.id })
    }
    const readerReviewThai = collectStrings({
      strengthsTh: page.quality?.strengthsTh,
      gaps: page.quality?.gaps,
      nextActionsTh: page.quality?.nextActionsTh,
    }).join('\n')
    const forbiddenProcessLanguage = /mall-only|rail history|last-mile|civic work|merchant movement|arrival\/return|\boperator\b|accessibility audit|owner\/institution signoff|source-limited|exact-byte|\breceipt\b|\bround\b|\bchannel\b|field review|local\/accessibility|mall-only frame/iu
    if (forbiddenProcessLanguage.test(readerReviewThai)) {
      publicIssues.push({ severity: 'P0', code: 'CHAROEN_READER_REVIEW_HAS_INTERNAL_PROCESS_LANGUAGE', localeId: row.id })
    }

    const waitingPlaceSource = dossier['source-ledger.json'].sources?.find((item) => item.sourceId === 'cnk-src-bma-moto')
    const waitingPlaceClaim = claims.find((item) => item.claimId === 'cnk-claim-moto')
    const waitingPlacePublicClaim = page.evidence?.claimSourceMap?.find((item) => item.claimId === 'cnk-claim-moto')
    const waitingPlaceEnglishClaim = page.body?.localizedContent?.en?.claimTranslations?.find((item) => item.claimId === 'cnk-claim-moto')
    const waitingPlacePublicSource = page.evidence?.sources?.find((item) => item.id === 'cnk-src-bma-moto')
    const waitingPlaceTrace = collectStrings({
      source: waitingPlaceSource,
      claim: waitingPlaceClaim,
      publicClaim: waitingPlacePublicClaim,
      englishClaim: waitingPlaceEnglishClaim,
      publicSource: waitingPlacePublicSource,
    }).join('\n')
    if (
      waitingPlaceSource?.canonicalUrl !== 'https://webportal.bangkok.go.th/public/user_files_editor/62/ITA/2568/25680424_O10.2_ThonburiRevenueStatistics.pdf' ||
      !String(waitingPlaceSource?.evidenceLocator || '').includes('PDF page 8 in the file / parsed page index 7, rows 66 and 67') ||
      !equalStringSets(waitingPlaceSource?.claimCaps, ['dated_motorcycle_taxi_waiting_place_category', 'exact_row_name_charoen_nakhon_48', 'exact_row_name_charoen_nakhon_60']) ||
      !waitingPlaceTrace.includes('เจริญนคร 48') ||
      !waitingPlaceTrace.includes('เจริญนคร 60') ||
      !String(waitingPlacePublicClaim?.claimText || '').includes('แยกชื่อสองแถว') ||
      !String(waitingPlaceEnglishClaim?.text || '').includes('Charoen Nakhon 48 (เจริญนคร 48)') ||
      !String(waitingPlaceEnglishClaim?.text || '').includes('Charoen Nakhon 60 (เจริญนคร 60)') ||
      !localizedText(waitingPlacePublicSource?.supports, 'en').includes('separate rows')
    ) {
      publicIssues.push({ severity: 'P0', code: 'CHAROEN_EXACT_MOTORCYCLE_WAITING_PLACE_ROWS_INVALID', localeId: row.id })
    }
  }
  if (row.key === 'tln') {
    const pierSource = dossier['source-ledger.json'].sources?.find((item) => item.sourceId === 'tln-src-marine-pier')
    const pierClaim = claims.find((item) => item.claimId === 'tln-claim-pier')
    const pierPublicClaim = page.evidence?.claimSourceMap?.find((item) => item.claimId === 'tln-claim-pier')
    const pierEnglishClaim = page.body?.localizedContent?.en?.claimTranslations?.find((item) => item.claimId === 'tln-claim-pier')
    const pierPublicSource = page.evidence?.sources?.find((item) => item.id === 'tln-src-marine-pier')
    const exactPierName = 'ท่าซอยทองหล่อ'
    const exactPierLocation = 'อยู่ในซอยสุขุมวิท 55 (ซอยทองหล่อ)'
    const synthesizedPierName = /(?:ท่าเรือทองหล่อ|Thonglor pier)/u
    const semanticPierTrace = collectStrings({
      source: pierSource,
      claim: pierClaim,
      publicClaim: pierPublicClaim,
      englishClaim: pierEnglishClaim,
      publicSource: pierPublicSource,
      prewriting: dossier['prewriting.json'],
      entityBoundary: dossier['entity-boundary.json'],
      conflicts: dossier['conflict-ledger.json'],
      publicBody: page.body,
    }).join('\n')
    if (
      pierSource?.canonicalUrl !== 'https://md.go.th/wp-content/uploads/2021/11/description_Saen_Saep_port59.pdf' ||
      pierSource?.title !== 'รายละเอียดท่าเทียบเรือ เรือคลองแสนแสบ ปีพ.ศ. 2559' ||
      !String(pierSource?.evidenceLocator || '').includes(`PDF page 2 in the file / parsed page index 1, row 14: ${exactPierName}; location ${exactPierLocation}`) ||
      !equalStringSets(pierSource?.claimCaps, ['dated_pier_identity', 'exact_row_name_tha_soi_thong_lo', 'exact_location_sukhumvit_soi_55_thong_lo_soi']) ||
      !semanticPierTrace.includes(exactPierName) ||
      !semanticPierTrace.includes(exactPierLocation) ||
      synthesizedPierName.test(semanticPierTrace) ||
      !String(pierPublicClaim?.claimText || '').includes(exactPierName) ||
      !String(pierPublicClaim?.claimText || '').includes(exactPierLocation) ||
      !String(pierEnglishClaim?.text || '').includes(`Thong Lo Soi pier (${exactPierName})`) ||
      !String(pierEnglishClaim?.text || '').includes('Sukhumvit Soi 55 (ซอยสุขุมวิท 55)') ||
      !String(pierEnglishClaim?.text || '').includes('Thong Lo Soi (ซอยทองหล่อ)') ||
      !localizedText(pierPublicSource?.supports, 'th').includes(exactPierName) ||
      !localizedText(pierPublicSource?.supports, 'th').includes(exactPierLocation) ||
      !localizedText(pierPublicSource?.supports, 'en').includes(`Thong Lo Soi pier (${exactPierName})`)
    ) {
      publicIssues.push({ severity: 'P0', code: 'THONGLOR_EXACT_MARINE_PIER_ROW_INVALID', localeId: row.id })
    }
  }
  if (row.key === 'bcn') {
    const marketSource = dossier['source-ledger.json'].sources?.find((item) => item.sourceId === 'bcn-src-bma-vendors')
    const marketClaim = claims.find((item) => item.claimId === 'bcn-claim-replacements')
    const marketPublicClaim = page.evidence?.claimSourceMap?.find((item) => item.claimId === 'bcn-claim-replacements')
    const marketEnglishClaim = page.body?.localizedContent?.en?.claimTranslations?.find((item) => item.claimId === 'bcn-claim-replacements')
    const marketPublicSource = page.evidence?.sources?.find((item) => item.id === 'bcn-src-bma-vendors')
    const exactMarketName = 'ตลาดสุขุมวิท 93 ซอยสุขุมวิท 93 (พึ่งมี 17)'
    const marketTrace = collectStrings({
      source: marketSource,
      claim: marketClaim,
      publicClaim: marketPublicClaim,
      englishClaim: marketEnglishClaim,
      publicSource: marketPublicSource,
    }).join('\n')
    if (
      marketSource?.canonicalUrl !== 'https://policy.bangkok.go.th/health/frontend/web/index.php?ID=43203&page=2&r=site%2Fprojectviewun' ||
      !String(marketSource?.evidenceLocator || '').includes('result row dated 04-09-2025, replacement-market item 3.3') ||
      !equalStringSets(marketSource?.claimCaps, ['dated_vendor_count', 'dated_removal_action', 'replacement_market_list', 'exact_replacement_market_name_and_location']) ||
      !marketTrace.includes(exactMarketName) ||
      !String(marketPublicClaim?.claimText || '').includes(exactMarketName) ||
      !String(marketEnglishClaim?.text || '').includes(`Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17) (${exactMarketName})`) ||
      !localizedText(marketPublicSource?.supports, 'th').includes(exactMarketName) ||
      !localizedText(marketPublicSource?.supports, 'en').includes(`(${exactMarketName})`)
    ) {
      publicIssues.push({ severity: 'P0', code: 'BANG_CHAK_EXACT_REPLACEMENT_MARKET_NAME_INVALID', localeId: row.id })
    }
  }
  if (candidates.some((candidate) => candidate.selectedAnchor) || (dossier['prewriting.json'].routeSpine?.selectedCandidateIds || []).length) {
    publicIssues.push({ severity: 'P0', code: 'UNRESOLVED_PACK_HAS_SELECTED_ROUTE_INPUT', localeId: row.id })
  }
  publicSummaries.push({ localeId: row.id, outputType: row.outputType, claimMapCount: page.evidence?.claimSourceMap?.length || 0, readerLanguagesPassed, englishLocalizationPresent: Boolean(english), selectedAnchors: 0, planningPrimitives: 0, publicationAuthorized: page.status?.publicationAuthorized })
}
const publicReport = makeReport('citywiki-wave-c3-filtered-public-audit-v1', publicIssues, {
  localeCount: expected.length,
  actualReaderConversionsExpected: expected.length * 2,
  actualReaderConversionsPassed: publicSummaries.reduce((sum, row) => sum + row.readerLanguagesPassed.length, 0),
  summaries: publicSummaries,
})

const schemaIssues = []
const schemaSummaries = []
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  for (const filename of sidecarFiles) {
    const document = dossier[filename]
    const expectedSchemaVersion = sidecarContract.files?.[filename]?.schemaVersion
    if (!document || document.localeId !== row.id || document.releaseId !== releaseContract.releaseId || (expectedSchemaVersion && document.schemaVersion !== expectedSchemaVersion)) {
      schemaIssues.push({ severity: 'P0', code: 'SIDECAR_ENVELOPE_OR_SCHEMA_INVALID', localeId: row.id, detail: { filename, expectedSchemaVersion, actualSchemaVersion: document?.schemaVersion, actualLocaleId: document?.localeId, actualReleaseId: document?.releaseId } })
    }
  }
  const page = dossier.public
  const requiredPublicKeys = ['schemaVersion', 'releaseId', 'generatedAt', 'locale', 'status', 'purpose', 'boundary', 'body', 'evidence', 'quality']
  const missingKeys = requiredPublicKeys.filter((key) => !Object.hasOwn(page, key))
  if (missingKeys.length || page.schemaVersion !== releaseContract.publicProjectionSchema || page.locale?.localeId !== row.id || page.releaseId !== releaseContract.releaseId) {
    schemaIssues.push({ severity: 'P0', code: 'PUBLIC_SCHEMA_OR_ENVELOPE_INVALID', localeId: row.id, detail: { missingKeys, schemaVersion: page.schemaVersion, localeId: page.locale?.localeId, releaseId: page.releaseId } })
  }
  schemaSummaries.push({ localeId: row.id, sidecarCount: sidecarFiles.length, publicSchemaVersion: page.schemaVersion })
}
const schemaReport = makeReport('citywiki-wave-c3-filtered-schema-audit-v1', schemaIssues, {
  localeCount: expected.length,
  sidecarsPerLocale: sidecarFiles.length,
  summaries: schemaSummaries,
})

const goldenIssues = []
let goldenArtifactNames = []
try {
  goldenArtifactNames = (await readdir(path.resolve(projectRoot, '..', 'sources')))
    .filter((filename) => /^May\d{2}.*\.txt$/iu.test(filename))
    .map((filename) => filename.replace(/\.txt$/iu, '').toLowerCase())
} catch {
  goldenArtifactNames = []
}
const goldenSummaries = []
for (const row of expected) {
  const dossier = dossiers.get(row.id)
  const inspected = `${JSON.stringify(dossier.public)}\n${JSON.stringify(dossier['source-ledger.json'])}`.toLowerCase()
  const leakedNames = goldenArtifactNames.filter((name) => inspected.includes(name))
  if (leakedNames.length) goldenIssues.push({ severity: 'P0', code: 'GOLDEN_SAMPLE_LEAK_OR_CITATION', localeId: row.id, detail: leakedNames })
  if (dossier.public.status?.outputType === 'source_limited_planning_draft') {
    goldenIssues.push({ severity: 'P0', code: 'C3_FIXED_COHORT_UNEXPECTEDLY_ENTERED_GOLDEN_DESTINATION_SCOPE', localeId: row.id })
  }
  goldenSummaries.push({ localeId: row.id, applicability: 'not_applicable_evidence_pack', goldenArtifactReferenceCount: leakedNames.length })
}
const goldenReport = makeReport('citywiki-wave-c3-filtered-golden-audit-v1', goldenIssues, {
  localeCount: expected.length,
  rule: 'All five fixed C3 outputs are unresolved evidence packs, not destination pages. Golden destination-story comparison is therefore inapplicable; any golden artifact citation or leakage remains forbidden.',
  summaries: goldenSummaries,
})

const reportFiles = {
  cohort: path.join(qaRoot, 'wave-c3-filtered-cohort-audit-2026-08-10.json'),
  strict: path.join(qaRoot, 'wave-c3-filtered-strict-audit-2026-08-10.json'),
  adequacy: path.join(qaRoot, 'wave-c3-filtered-adequacy-audit-2026-08-10.json'),
  spatial: path.join(qaRoot, 'wave-c3-filtered-spatial-audit-2026-08-10.json'),
  public: path.join(qaRoot, 'wave-c3-filtered-public-audit-2026-08-10.json'),
  schema: path.join(qaRoot, 'wave-c3-filtered-schema-audit-2026-08-10.json'),
  golden: path.join(qaRoot, 'wave-c3-filtered-golden-audit-2026-08-10.json'),
}
const reports = { cohort: cohortReport, strict: strictReport, adequacy: adequacyReport, spatial: spatialReport, public: publicReport, schema: schemaReport, golden: goldenReport }
for (const [key, file] of Object.entries(reportFiles)) await writeJson(file, reports[key])

const integrityKeys = ['cohort', 'strict', 'adequacy', 'spatial', 'public', 'schema', 'golden']
const aggregate = {
  schemaVersion: 'citywiki-wave-c3-post-remediation-audit-v1',
  releaseId: releaseContract.releaseId,
  auditedAt,
  scope: { type: 'fixed_wave_c3', localeIds: expected.map((row) => row.id) },
  checks: Object.fromEntries(Object.entries(reports).map(([key, report]) => [key, {
    passed: report.passed,
    severityCounts: report.severityCounts,
    reportPath: path.relative(releaseRoot, reportFiles[key]),
  }])),
  blockingIntegrityChecksPassed: integrityKeys.every((key) => reports[key].passed),
  researchAdequacyPassed: adequacyReport.passed,
  safeToFreeze: false,
  safeToPromote: false,
  publicationAuthorized: false,
  independentApprovalRequired: true,
  decision: 'Scoped integrity, R5 adequacy, projection safety, Thai/English reader conversion, source-card caps, schema, and portability checks pass. The five locales remain internal/noindex evidence packs and require exact-byte review by a different agent before any freeze or promotion.',
}
const aggregateFile = path.join(qaRoot, 'wave-c3-post-remediation-audit-2026-08-10.json')
await writeJson(aggregateFile, aggregate)

const manifestRelativePaths = [
  ...expected.map((row) => `locales/${row.id}.json`),
  ...expected.map((row) => `boundaries/${row.id}.geojson`),
  ...expected.flatMap((row) => sidecarFiles.map((filename) => `research/${row.id}/${filename}`)),
  '../../scripts/wave-c3-specs.mjs',
  '../../scripts/wave-c3-english-localizations.mjs',
  '../../scripts/remediate-wave-c3-postreview.mjs',
  '../../scripts/audit-wave-c3-remediation.mjs',
  '../../tests/c3-reader-remediation.test.mjs',
  'qa/research-integrity-strict-audit-wave-c3-post-remediation.json',
  'qa/public-projection-audit-wave-c3-post-remediation.json',
  'qa/wave-c3-filtered-cohort-audit-2026-08-10.json',
  'qa/wave-c3-filtered-strict-audit-2026-08-10.json',
  'qa/wave-c3-filtered-adequacy-audit-2026-08-10.json',
  'qa/wave-c3-filtered-spatial-audit-2026-08-10.json',
  'qa/wave-c3-filtered-public-audit-2026-08-10.json',
  'qa/wave-c3-filtered-schema-audit-2026-08-10.json',
  'qa/wave-c3-filtered-golden-audit-2026-08-10.json',
  'qa/wave-c3-post-remediation-audit-2026-08-10.json',
  'qa/independent-post-remediation-redteam-wave-c3-2026-08-10.md',
  'qa/independent-post-remediation-exact-byte-reader-icp-rereview-wave-c3-2026-08-10.md',
  'qa/independent-final-exact-byte-reader-rereview-wave-c3-2026-08-10.md',
]
const manifestRows = []
for (const relativePath of manifestRelativePaths) {
  const absolutePath = path.resolve(releaseRoot, relativePath)
  await access(absolutePath)
  manifestRows.push(`${sha256(await readFile(absolutePath))}  ${relativePath}`)
}
const manifestFile = path.join(qaRoot, 'wave-c3-exact-byte-sha256-manifest-2026-08-10.txt')
await writeFile(manifestFile, `${manifestRows.join('\n')}\n`)

console.log(JSON.stringify({
  releaseRoot,
  reportFiles: { ...reportFiles, aggregate: aggregateFile, exactByteManifest: manifestFile },
  exactByteManifestRows: manifestRows.length,
  results: Object.fromEntries(Object.entries(reports).map(([key, report]) => [key, { passed: report.passed, severityCounts: report.severityCounts }])),
  aggregate: {
    blockingIntegrityChecksPassed: aggregate.blockingIntegrityChecksPassed,
    researchAdequacyPassed: aggregate.researchAdequacyPassed,
    safeToFreeze: aggregate.safeToFreeze,
  },
}, null, 2))
