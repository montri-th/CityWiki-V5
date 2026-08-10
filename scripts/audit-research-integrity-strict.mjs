import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const requestedLocaleIds = new Set(
  (process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length) || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
)
const explicitOutput = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = explicitOutput
  ? path.resolve(projectRoot, explicitOutput)
  : path.join(
      releaseRoot,
      'qa',
      requestedLocaleIds.size
        ? `research-integrity-strict-audit-${[...requestedLocaleIds].join('-')}.json`
        : 'research-integrity-strict-audit.json',
    )

const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const normalize = (value) => String(value || '').trim().replace(/\s+/gu, ' ').toLowerCase()
const absoluteHttpUrl = (value) => /^https?:\/\/\S+$/iu.test(String(value || ''))
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, output))
  return output
}
const nonReaderKeys = new Set([
  'schemaVersion', 'language', 'noticingId', 'respectId', 'claimId', 'claimIds', 'sourceIds',
  'claimRefs', 'sourceRefs', 'evidenceStatus', 'guidanceStatus',
])
const collectReaderStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectReaderStrings(item, output))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (!nonReaderKeys.has(key)) collectReaderStrings(item, output)
    }
  }
  return output
}
const resolvePointer = (document, pointer) => {
  if (pointer === '') return document
  if (!String(pointer || '').startsWith('/')) return undefined
  return String(pointer)
    .slice(1)
    .split('/')
    .map((part) => part.replace(/~1/gu, '/').replace(/~0/gu, '~'))
    .reduce((value, part) => (value === undefined || value === null ? undefined : value[part]), document)
}
const equalStringSets = (left, right) => {
  const a = [...new Set(left)].sort()
  const b = [...new Set(right)].sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const thaiSegmenter = new Intl.Segmenter('th', { granularity: 'word' })
const tokens = (value) => new Set(
  [...thaiSegmenter.segment(normalize(value))]
    .filter((segment) => segment.isWordLike && segment.segment.length > 1)
    .map((segment) => segment.segment),
)
const jaccard = (left, right) => {
  const a = tokens(left)
  const b = tokens(right)
  if (!a.size || !b.size) return 0
  const intersection = [...a].filter((token) => b.has(token)).length
  return intersection / (a.size + b.size - intersection)
}

const requiredDossierFiles = [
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
const issues = []
const summaries = []
const storyRows = []
const addIssue = (severity, code, localeId, detail = null) => {
  issues.push({ severity, code, localeId, detail })
}

const researchRoot = path.join(releaseRoot, 'research')
const localesRoot = path.join(releaseRoot, 'locales')
let localeIds = []
try {
  localeIds = (await readdir(researchRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((localeId) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(localeId))
    .sort()
} catch {
  localeIds = []
}

for (const localeId of localeIds) {
  const localeRoot = path.join(researchRoot, localeId)
  const dossier = {}
  const missingFiles = []
  for (const filename of requiredDossierFiles) {
    try {
      dossier[filename] = await loadJson(path.join(localeRoot, filename))
    } catch {
      missingFiles.push(filename)
    }
  }
  if (missingFiles.length) {
    addIssue('P0', 'DOSSIER_INCOMPLETE', localeId, missingFiles)
    summaries.push({ localeId, dossierComplete: false, missingFiles })
    continue
  }

  let page = null
  try {
    page = await loadJson(path.join(localesRoot, `${localeId}.json`))
  } catch {
    addIssue('P0', 'PUBLIC_PROJECTION_MISSING', localeId)
  }

  const log = dossier['research-log.json']
  const sourceLedger = dossier['source-ledger.json']
  const candidateLedger = dossier['candidate-ledger.json']
  const claimLedger = dossier['claim-ledger.json']
  const prewriting = dossier['prewriting.json']
  const qa = dossier['qa-research.json']
  const sources = sourceLedger.sources || []
  const candidates = candidateLedger.candidates || []
  const claims = claimLedger.claims || []
  const rounds = log.rounds || []
  const attempts = rounds.flatMap((round) => round.attempts || [])
  const receiptVersion = log.receiptContractVersion || log.receiptContract?.schemaVersion || null
  const receiptSummaryRecorded =
    log.receiptIntegrity || log.receiptAudit?.canonicalNormalizerSummary || log.receiptAudit || null
  const strictReceipt = receiptVersion === RECEIPT_CONTRACT_VERSION
  let verifiedAttemptCount = 0
  let receiptIssueCount = 0

  if (!strictReceipt) {
    addIssue('P1', 'STRICT_RECEIPT_CONTRACT_MISSING', localeId, {
      declaredVersion: receiptVersion,
      legacyAttemptRows: attempts.length,
      policy: 'Legacy aggregate attempt rows are disclosed but do not count as verified research attempts.',
    })
  } else {
    const receiptResult = normalizeReceiptRounds({ localeId, rounds, sources, candidates, claims })
    verifiedAttemptCount = receiptResult.summary.attemptCount
    receiptIssueCount = receiptResult.issues.length
    for (const issue of receiptResult.issues) {
      addIssue('P1', `RECEIPT_${issue.code}`, localeId, {
        attemptId: issue.attemptId || null,
        detail: issue.detail,
      })
    }
    const fields = [
      'attemptCount',
      'attemptedCount',
      'openedAttemptCount',
      'zeroResultAttemptCount',
      'blockedOrFailedAttemptCount',
      'resultRecordCount',
      'openedResultRecordCount',
      'linkedSourceCount',
      'sourceLedgerCount',
      'linkedCandidateCount',
      'linkedClaimCount',
      'countReconciliationPassed',
    ]
    if (!receiptSummaryRecorded) {
      addIssue('P1', 'RECEIPT_RECOMPUTED_SUMMARY_NOT_RECORDED', localeId)
    } else {
      for (const field of fields) {
        if (receiptSummaryRecorded[field] !== undefined && receiptSummaryRecorded[field] !== receiptResult.summary[field]) {
          addIssue('P1', 'RECEIPT_RECORDED_SUMMARY_MISMATCH', localeId, {
            field,
            recorded: receiptSummaryRecorded[field],
            computed: receiptResult.summary[field],
          })
        }
      }
    }
    const strictRecovery = log.strictReceiptRecovery === true || log.receiptContract?.mode === 'strict_result_linked_recovery'
    if (strictRecovery) {
      const legacyRows = log.legacyAttemptNotes || []
      if (!legacyRows.length) addIssue('P1', 'STRICT_RECOVERY_LEGACY_NOTES_MISSING', localeId)
      for (const [index, row] of legacyRows.entries()) {
        if (
          row.status !== 'legacy_unverifiable_excluded_from_strict_metrics' ||
          typeof row.exclusionReason !== 'string' ||
          !row.exclusionReason.trim()
        ) {
          addIssue('P1', 'STRICT_RECOVERY_LEGACY_NOTE_INVALID', localeId, row.legacyAttemptId || index)
        }
      }
      if (
        log.saturation?.reached !== false ||
        log.saturation?.allAccessibleChannelsExhausted !== false ||
        log.saturation?.status !== 'not_claimed_after_strict_receipt_recovery'
      ) {
        addIssue('P1', 'STRICT_RECOVERY_FALSE_SATURATION_CLAIM', localeId, log.saturation || null)
      }
    }

    const platformNames = ['Google Maps', 'Wongnai', 'Michelin', 'Facebook', 'Instagram', 'TikTok', 'YouTube']
    const receiptSearchText = attempts.map((row) => `${row.query || ''} ${row.platform || ''}`).join('\n').toLowerCase()
    const missingPlatforms = platformNames.filter((name) => !receiptSearchText.includes(name.toLowerCase()))
    if (missingPlatforms.length) {
      addIssue('P1', 'STRICT_RECEIPT_NAMED_PLATFORM_GAP', localeId, missingPlatforms)
    }
  }

  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const sourceById = new Map(sources.map((row) => [row.sourceId, row]))
  const storySpines = prewriting.storySpines || []
  const normalDraft = ['destination_page', 'source_limited_planning_draft'].includes(qa.recommendedOutputType)
  if (normalDraft) {
    if (storySpines.length < 5) addIssue('P1', 'STORY_SPINE_COUNT_BELOW_FIVE', localeId, storySpines.length)
    const spineIds = storySpines.map((row) => row.spineId).filter(Boolean)
    const theses = storySpines.map((row) => String(row.thesis || '').trim()).filter(Boolean)
    if (spineIds.length !== storySpines.length || new Set(spineIds).size !== storySpines.length) {
      addIssue('P1', 'STORY_SPINE_IDS_NOT_UNIQUE', localeId)
    }
    if (theses.length !== storySpines.length || new Set(theses.map(normalize)).size !== storySpines.length) {
      addIssue('P1', 'STORY_SPINE_THESES_NOT_UNIQUE', localeId)
    }
    if (!storySpines.some((row) => row.status === 'selected')) addIssue('P1', 'STORY_SPINE_SELECTED_MISSING', localeId)
    if (!storySpines.some((row) => /reject/iu.test(row.status || ''))) addIssue('P1', 'STORY_SPINE_REJECTION_MISSING', localeId)
    for (const row of storySpines) {
      if (!(row.supportingClaimIds || []).length) {
        addIssue('P1', 'STORY_SPINE_WITHOUT_SUPPORTING_CLAIMS', localeId, row.spineId)
      }
      for (const claimId of row.supportingClaimIds || []) {
        if (!claimById.has(claimId)) addIssue('P1', 'STORY_SPINE_UNKNOWN_CLAIM', localeId, `${row.spineId} -> ${claimId}`)
      }
      storyRows.push({ localeId, spineId: row.spineId, thesis: row.thesis || '' })
    }
    const markerVersion = prewriting.storySpineAuditVersion || qa.storySpineAuditVersion
    const markers = prewriting.storySpineLocalMarkers || qa.storySpineLocalMarkers || []
    if (markerVersion) {
      if (!markers.length) addIssue('P1', 'STORY_SPINE_LOCAL_MARKERS_MISSING', localeId)
      for (const row of storySpines) {
        if (!markers.some((marker) => String(row.thesis || '').includes(marker))) {
          addIssue('P1', 'STORY_SPINE_LOCAL_SPECIFICITY_FAILED', localeId, row.spineId)
        }
      }
    }
  }

  for (const source of sources) {
    if (!source.sourceId || !absoluteHttpUrl(source.canonicalUrl)) {
      addIssue('P1', 'SOURCE_LEDGER_CANONICAL_ID_OR_URL_INVALID', localeId, source.sourceId || null)
    }
    if (source.accessStatus !== 'opened' || source.canonicalPageOpened !== true) {
      addIssue('P1', 'SOURCE_LEDGER_SOURCE_NOT_OPENED', localeId, source.sourceId)
    }
  }
  for (const claim of claims) {
    if (!claim.claimId || !String(claim.publicWording || claim.atomicClaim || '').trim()) {
      addIssue('P1', 'CLAIM_LEDGER_REQUIRED_FIELD_MISSING', localeId, claim.claimId || null)
    }
    if (!(claim.support || []).length) addIssue('P1', 'CLAIM_WITHOUT_SUPPORT', localeId, claim.claimId)
    for (const support of claim.support || []) {
      if (!sourceById.has(support.sourceId)) addIssue('P1', 'CLAIM_SUPPORT_SOURCE_UNKNOWN', localeId, `${claim.claimId} -> ${support.sourceId}`)
    }
  }

  if (page) {
    if (
      page.status?.publicationAuthorized !== false ||
      page.status?.activationStatus !== 'not_active' ||
      page.status?.indexPolicy !== 'noindex' ||
      page.quality?.indexedPublicationBlocked !== true
    ) {
      addIssue('P0', 'PUBLIC_SAFETY_CONSTANTS_FAILED', localeId)
    }
    const forbiddenBoundaryFields = [
      'sourceSystem',
      'sourceReleaseId',
      'sourceReleaseStatus',
      'sourceGeometryClass',
      'boundarySemantics',
      'registryOperationalStatus',
      'coordinateReferenceSystem',
      'crsStatus',
      'topologyPassed',
    ]
    const leakedBoundaryFields = forbiddenBoundaryFields.filter((field) => Object.hasOwn(page.boundary || {}, field))
    if (leakedBoundaryFields.length) {
      addIssue('P0', 'PUBLIC_BOUNDARY_INTERNAL_PROVENANCE_LEAK', localeId, leakedBoundaryFields)
    }
    if (
      page.boundary?.labelTh !== 'ขอบเขตอ้างอิงของเรื่องนี้' ||
      page.boundary?.labelEn !== 'Reference boundary for this story'
    ) {
      addIssue('P1', 'PUBLIC_BOUNDARY_READER_LABEL_INVALID', localeId)
    }
    const internalLanguagePattern = /Locale Insight|\blocale\b|โลเคล|\bpolygon\b|\bsegment\b|\bfield[ -]?audit\b|\bpromotion\b/iu
    const projectedReaderCardNotes = (page.evidence?.sources || [])
      .filter((source) => String(source.sourceType || '').endsWith('__reader_card'))
      .map((source) => source.supports)
    const readerProse = collectReaderStrings({
      body: page.body,
      sourceCardNotes: projectedReaderCardNotes,
    }).join('\n')
    if (internalLanguagePattern.test(readerProse)) addIssue('P0', 'PUBLIC_READER_PROSE_INTERNAL_LANGUAGE', localeId)

    const publicBodyText = JSON.stringify(page.body || {})
    const publicMappings = page.evidence?.claimSourceMap || []
    const mappedIds = publicMappings.map((row) => row.claimId)
    if (new Set(mappedIds).size !== mappedIds.length) addIssue('P1', 'PUBLIC_CLAIM_MAPPING_DUPLICATE', localeId)
    for (const mapping of publicMappings) {
      const claim = claimById.get(mapping.claimId)
      if (!claim) {
        addIssue('P1', 'PUBLIC_MAPPING_PRIVATE_CLAIM_UNKNOWN', localeId, mapping.claimId)
        continue
      }
      const publicWording = claim.publicWording || claim.atomicClaim
      if (mapping.claimText !== publicWording) {
        addIssue('P1', 'PUBLIC_MAPPING_CLAIM_TEXT_MISMATCH', localeId, mapping.claimId)
      }
      if (!publicBodyText.includes(publicWording)) {
        addIssue('P1', 'PUBLIC_MAPPED_CLAIM_NOT_IN_BODY', localeId, mapping.claimId)
      }
      const supportIds = (claim.support || []).map((row) => row.sourceId)
      if (!equalStringSets(mapping.sourceIds || [], supportIds)) {
        addIssue('P1', 'PUBLIC_MAPPING_SOURCE_SET_MISMATCH', localeId, {
          claimId: mapping.claimId,
          mapped: mapping.sourceIds || [],
          privateSupport: supportIds,
        })
      }
      const bodyPointers = (claim.jsonPointers || []).filter((pointer) => String(pointer).startsWith('/body/'))
      if (!bodyPointers.length || !bodyPointers.some((pointer) => JSON.stringify(resolvePointer(page, pointer) ?? '').includes(publicWording))) {
        addIssue('P1', 'PRIVATE_CLAIM_BODY_POINTER_INVALID', localeId, mapping.claimId)
      }
    }
    for (const claim of claims.filter((row) => row.publishable === true)) {
      const wording = claim.publicWording || claim.atomicClaim
      if (publicBodyText.includes(wording) && !mappedIds.includes(claim.claimId)) {
        addIssue('P1', 'PUBLIC_CLAIM_TEXT_WITHOUT_MAPPING', localeId, claim.claimId)
      }
    }
    if (qa.claimProjectionPolicy === 'all_publishable_claims') {
      const publishableIds = claims.filter((row) => row.publishable === true).map((row) => row.claimId)
      if (!equalStringSets(mappedIds, publishableIds)) {
        addIssue('P1', 'ALL_PUBLISHABLE_CLAIMS_PROJECTION_MISMATCH', localeId, {
          mappedIds,
          publishableIds,
        })
      }
    }
    if (page.evidence?.claimMapCount !== publicMappings.length || page.evidence?.sourceCount !== (page.evidence?.sources || []).length) {
      addIssue('P1', 'PUBLIC_EVIDENCE_COUNT_MISMATCH', localeId)
    }
  }

  summaries.push({
    localeId,
    slug: page?.locale?.slug || dossier['entity-boundary.json'].locale?.slug || null,
    dossierComplete: true,
    outputType: qa.recommendedOutputType,
    receiptContractVersion: receiptVersion,
    strictReceipt,
    verifiedAttemptCount,
    legacyAttemptRows: strictReceipt ? (log.legacyAttemptNotes || []).length : attempts.length,
    receiptIssueCount,
    sourceCount: sources.length,
    candidateCount: candidates.length,
    claimCount: claims.length,
    storySpineCount: storySpines.length,
    publicProjectionPresent: Boolean(page),
  })
}

const exactThesisOwner = new Map()
for (const row of storyRows) {
  const key = normalize(row.thesis)
  const first = exactThesisOwner.get(key)
  if (key && first && first.localeId !== row.localeId) {
    addIssue('P1', 'CROSS_LOCALE_STORY_SPINE_DUPLICATE', row.localeId, {
      spineId: row.spineId,
      firstLocaleId: first.localeId,
      firstSpineId: first.spineId,
    })
  } else if (key) {
    exactThesisOwner.set(key, row)
  }
}
for (let leftIndex = 0; leftIndex < storyRows.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < storyRows.length; rightIndex += 1) {
    const left = storyRows[leftIndex]
    const right = storyRows[rightIndex]
    if (left.localeId === right.localeId) continue
    const score = jaccard(left.thesis, right.thesis)
    if (score >= 0.9 && normalize(left.thesis) !== normalize(right.thesis)) {
      addIssue('P2', 'CROSS_LOCALE_STORY_SPINE_NEAR_DUPLICATE', right.localeId, {
        spineId: right.spineId,
        otherLocaleId: left.localeId,
        otherSpineId: left.spineId,
        jaccard: Number(score.toFixed(3)),
      })
    }
  }
}

const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [
  severity,
  issues.filter((issue) => issue.severity === severity).length,
]))
const report = {
  schemaVersion: 'citywiki-research-integrity-strict-audit-v1',
  releaseId: (await loadJson(path.join(releaseRoot, 'release-contract.json'))).releaseId,
  auditedAt: new Date().toISOString(),
  scope: requestedLocaleIds.size ? { type: 'locale_filter', localeIds: [...requestedLocaleIds] } : { type: 'all_complete_dossiers' },
  contractVersion: RECEIPT_CONTRACT_VERSION,
  localeCount: summaries.length,
  dossierCompleteCount: summaries.filter((row) => row.dossierComplete).length,
  strictReceiptLocaleCount: summaries.filter((row) => row.strictReceipt).length,
  legacyReceiptLocaleCount: summaries.filter((row) => row.dossierComplete && !row.strictReceipt).length,
  severityCounts,
  blockingChecksPassed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  allChecksPassed: issues.length === 0,
  policyNotes: [
    'Legacy aggregate attempt rows never count as verified attempts.',
    'Strict receipts are recomputed from resultRecords and must link every source-ledger row.',
    'Strict recovery may support an evidence-bounded draft or downgrade, but it cannot establish saturation or channel exhaustion.',
    'This machine audit does not replace human geography, evidence, editorial or local-dignity sign-off.',
  ],
  summaries,
  issues,
}
await mkdir(path.dirname(reportFile), { recursive: true })
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportFile, localeCount: report.localeCount, strictReceiptLocaleCount: report.strictReceiptLocaleCount, severityCounts, blockingChecksPassed: report.blockingChecksPassed, allChecksPassed: report.allChecksPassed }, null, 2))
if (!report.blockingChecksPassed) process.exitCode = 1
