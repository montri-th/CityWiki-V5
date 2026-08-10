import { createHash } from 'node:crypto'
import { lstat, readFile, readdir, realpath, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const resolveArgumentPath = (prefix, fallback) => {
  const value = process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length)
  return value ? path.resolve(projectRoot, value) : fallback
}
const reviewFile = resolveArgumentPath(
  '--review=',
  path.join(releaseRoot, 'qa', 'editorial-cross-review.json'),
)
const reportFile = resolveArgumentPath(
  '--output=',
  path.join(releaseRoot, 'qa', 'editorial-cross-review-audit.json'),
)
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')

const issues = []
const summaries = []
const addIssue = (severity, code, localeId = null, detail = null) =>
  issues.push({ severity, code, localeId, detail })

const contract = await loadJson(
  path.join(releaseRoot, 'contracts', 'editorial-cross-review-contract-v1.json'),
)
const workUnits = await loadJson(path.join(releaseRoot, 'inputs', 'research-work-units.json'))
const workUnitByLocaleId = new Map()
const expectedLocaleIdsRaw = []
for (const unit of workUnits.workUnits || []) {
  for (const locale of unit.locales || []) {
    expectedLocaleIdsRaw.push(locale.localeId)
    workUnitByLocaleId.set(locale.localeId, {
      unitId: unit.unitId,
      phase: unit.phase,
      primaryDrafter: `citywiki_${String(unit.unitId).toLowerCase()}_production_pipeline`,
    })
  }
}
const expectedLocaleIds = [...new Set(expectedLocaleIdsRaw)].sort()
if (expectedLocaleIdsRaw.length !== 100 || expectedLocaleIds.length !== 100) {
  addIssue('P0', 'EDITORIAL_WORK_UNIT_TOP100_INVENTORY_INVALID', null, {
    rows: expectedLocaleIdsRaw.length,
    unique: expectedLocaleIds.length,
  })
}
let reviewArtifact
try {
  reviewArtifact = await loadJson(reviewFile)
} catch (error) {
  addIssue('P0', 'EDITORIAL_REVIEW_ARTIFACT_MISSING_OR_INVALID', null, error.message)
  reviewArtifact = { reviews: [] }
}

if (reviewArtifact.schemaVersion !== 'citywiki-editorial-cross-review-v1') {
  addIssue('P0', 'EDITORIAL_REVIEW_SCHEMA_VERSION', null, reviewArtifact.schemaVersion || null)
}
if (reviewArtifact.releaseId !== contract.releaseId) {
  addIssue('P0', 'EDITORIAL_REVIEW_RELEASE_ID', null, reviewArtifact.releaseId || null)
}
if (reviewArtifact.publicationAuthorized !== false || reviewArtifact.humanSignoffGranted !== false) {
  addIssue('P0', 'EDITORIAL_REVIEW_SAFETY_CONSTANTS')
}

const dimensions = contract.dimensions || []
const dimensionWeights = new Map(dimensions.map((dimension) => [dimension.id, dimension.weight]))
const expectedWeightTotal = dimensions.reduce((sum, dimension) => sum + dimension.weight, 0)
if (expectedWeightTotal !== 100) addIssue('P0', 'EDITORIAL_RUBRIC_WEIGHT_TOTAL', null, expectedWeightTotal)

const reviewRows = Array.isArray(reviewArtifact.reviews) ? reviewArtifact.reviews : []
if (!Array.isArray(reviewArtifact.reviews)) addIssue('P0', 'EDITORIAL_REVIEWS_ARRAY_REQUIRED')
const reviewByLocaleId = new Map()
for (const row of reviewRows) {
  if (!row?.localeId || reviewByLocaleId.has(row.localeId)) {
    addIssue('P0', 'EDITORIAL_REVIEW_LOCALE_ID_MISSING_OR_DUPLICATE', row?.localeId || null)
    continue
  }
  reviewByLocaleId.set(row.localeId, row)
}

const sourceArtifacts = Array.isArray(reviewArtifact.sourceArtifacts)
  ? reviewArtifact.sourceArtifacts
  : []
const sourceRowsByOrder = new Map()
const qaRealRoot = await realpath(path.join(releaseRoot, 'qa'))
const sourceRealPaths = new Set()
const sourceFileIdentities = new Set()
if (!sourceArtifacts.length) addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_ARTIFACTS_REQUIRED')
const sourceIndexRows = []
for (const source of sourceArtifacts) {
  if (!Number.isInteger(source?.order) || source.order < 1 || sourceRowsByOrder.has(source.order)) {
    addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_ORDER_INVALID', null, source?.order ?? null)
    continue
  }
  if (!source.path?.trim() || path.isAbsolute(source.path)) {
    addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_PATH_INVALID', null, source.path || null)
    continue
  }
  const resolved = path.resolve(projectRoot, source.path)
  try {
    const info = await lstat(resolved)
    if (!info.isFile() || info.isSymbolicLink()) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_NOT_ORDINARY_FILE', null, source.path)
      continue
    }
    const sourceRealPath = await realpath(resolved)
    const sourceIdentity = `${info.dev}:${info.ino}`
    if (sourceRealPaths.has(sourceRealPath) || sourceFileIdentities.has(sourceIdentity)) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_FILE_DUPLICATE', null, source.path)
      continue
    }
    sourceRealPaths.add(sourceRealPath)
    sourceFileIdentities.add(sourceIdentity)
    const relativeToQa = path.relative(qaRealRoot, sourceRealPath)
    if (relativeToQa.startsWith('..') || path.isAbsolute(relativeToQa)) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_OUTSIDE_RELEASE_QA', null, source.path)
      continue
    }
    const bytes = await readFile(resolved)
    const digest = sha256(bytes)
    if (digest !== source.sha256 || bytes.length !== source.bytes) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_BYTE_PIN_MISMATCH', null, {
        path: source.path,
        expectedSha256: source.sha256 || null,
        actualSha256: digest,
        expectedBytes: source.bytes ?? null,
        actualBytes: bytes.length,
      })
    }
    const artifact = JSON.parse(bytes.toString('utf8'))
    if (JSON.stringify(source.reviewer ?? null) !== JSON.stringify(artifact.reviewer ?? null)) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_REVIEWER_METADATA_MISMATCH', null, source.path)
    }
    if (JSON.stringify(source.batch ?? null) !== JSON.stringify(artifact.batch ?? null)) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_BATCH_METADATA_MISMATCH', null, source.path)
    }
    const rows = Array.isArray(artifact.rows) ? artifact.rows : artifact.reviews
    if (!Array.isArray(rows) || rows.length !== source.rowCount) {
      addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_ROW_COUNT_MISMATCH', null, {
        path: source.path,
        expected: source.rowCount ?? null,
        actual: Array.isArray(rows) ? rows.length : null,
      })
    } else {
      const rowMap = new Map()
      for (const row of rows) {
        if (!row?.localeId || rowMap.has(row.localeId)) {
          addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_LOCALE_MISSING_OR_DUPLICATE', row?.localeId || null, source.path)
          continue
        }
        if (!expectedLocaleIds.includes(row.localeId)) {
          addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_UNKNOWN_LOCALE', row.localeId, source.path)
          continue
        }
        rowMap.set(row.localeId, row)
      }
      sourceRowsByOrder.set(source.order, rowMap)
    }
    sourceIndexRows.push(`${source.order}\t${source.path}\t${source.sha256}\t${source.bytes}\t${source.rowCount}`)
  } catch (error) {
    addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_UNREADABLE', null, { path: source.path, error: error.message })
  }
}
const sourceOrders = [...sourceRowsByOrder.keys()].sort((left, right) => left - right)
const expectedSourceOrders = Array.from({ length: sourceArtifacts.length }, (_, index) => index + 1)
if (JSON.stringify(sourceOrders) !== JSON.stringify(expectedSourceOrders)) {
  addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_ORDER_SEQUENCE_INVALID', null, {
    actual: sourceOrders,
    expected: expectedSourceOrders,
  })
}
sourceIndexRows.sort((left, right) => Number(left.split('\t', 1)[0]) - Number(right.split('\t', 1)[0]))
const inputIndexSha256 = sha256(`${sourceIndexRows.join('\n')}\n`)
if (reviewArtifact.inputIndexSha256 !== inputIndexSha256) {
  addIssue('P0', 'EDITORIAL_REVIEW_INPUT_INDEX_SHA_MISMATCH', null, {
    expected: reviewArtifact.inputIndexSha256 || null,
    actual: inputIndexSha256,
  })
}
const expectedReviewSources = [...sourceArtifacts]
  .sort((left, right) => left.order - right.order)
  .map((source) => `${source.path}#sha256=${source.sha256}`)
if (JSON.stringify(reviewArtifact.reviewSources) !== JSON.stringify(expectedReviewSources)) {
  addIssue('P0', 'EDITORIAL_REVIEW_SOURCE_LIST_MISMATCH')
}
const selectedSourceOrderByLocaleId = reviewArtifact.selectedSourceOrderByLocaleId
if (!selectedSourceOrderByLocaleId || typeof selectedSourceOrderByLocaleId !== 'object') {
  addIssue('P0', 'EDITORIAL_REVIEW_SELECTED_SOURCE_MAP_REQUIRED')
} else {
  for (const [localeId, review] of reviewByLocaleId) {
    const order = selectedSourceOrderByLocaleId[localeId]
    const highestSourceOrder = [...sourceRowsByOrder.entries()]
      .filter(([, rows]) => rows.has(localeId))
      .map(([sourceOrder]) => sourceOrder)
      .sort((left, right) => right - left)[0]
    if (order !== highestSourceOrder) {
      addIssue('P0', 'EDITORIAL_REVIEW_SELECTED_SOURCE_NOT_LATEST', localeId, {
        selected: order ?? null,
        expected: highestSourceOrder ?? null,
      })
    }
    const sourceReview = sourceRowsByOrder.get(order)?.get(localeId)
    if (!sourceReview || JSON.stringify(sourceReview) !== JSON.stringify(review)) {
      addIssue('P0', 'EDITORIAL_REVIEW_SELECTED_SOURCE_ROW_MISMATCH', localeId, order ?? null)
    }
  }
  const selectedLocaleIds = Object.keys(selectedSourceOrderByLocaleId).sort()
  const reviewedLocaleIds = [...reviewByLocaleId.keys()].sort()
  if (JSON.stringify(selectedLocaleIds) !== JSON.stringify(reviewedLocaleIds)) {
    addIssue('P0', 'EDITORIAL_REVIEW_SELECTED_SOURCE_MAP_SCOPE_MISMATCH')
  }
}

let localeFiles = []
try {
  localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
    .filter((file) => file.endsWith('.json'))
    .sort()
} catch {
  localeFiles = []
}
const actualLocaleIds = localeFiles.map((name) => name.replace(/\.json$/u, '')).sort()
if (localeFiles.length !== 100 || JSON.stringify(actualLocaleIds) !== JSON.stringify(expectedLocaleIds)) {
  addIssue('P0', 'EDITORIAL_PUBLIC_PROJECTION_TOP100_INVENTORY_MISMATCH', null, {
    count: localeFiles.length,
  })
}
const reviewedLocaleIds = [...reviewByLocaleId.keys()].sort()
if (reviewRows.length !== 100 || JSON.stringify(reviewedLocaleIds) !== JSON.stringify(expectedLocaleIds)) {
  addIssue('P0', 'EDITORIAL_REVIEW_TOP100_INVENTORY_MISMATCH', null, {
    rows: reviewRows.length,
    unique: reviewedLocaleIds.length,
  })
}

for (const filename of localeFiles) {
  const localeId = filename.replace(/\.json$/, '')
  const projectionFile = path.join(releaseRoot, 'locales', filename)
  const projectionText = await readFile(projectionFile, 'utf8')
  const page = JSON.parse(projectionText)
  const outputType = page.status?.outputType
  const review = reviewByLocaleId.get(localeId)
  if (!review) {
    addIssue('P0', 'EDITORIAL_REVIEW_MISSING_FOR_PUBLIC_PROJECTION', localeId)
    continue
  }

  if (!review.primaryDrafter?.trim() || !review.independentReviewer?.trim()) {
    addIssue('P0', 'EDITORIAL_REVIEWER_IDENTITY_MISSING', localeId)
  } else if (review.primaryDrafter.trim().toLowerCase() === review.independentReviewer.trim().toLowerCase()) {
    addIssue('P0', 'EDITORIAL_REVIEWER_NOT_INDEPENDENT', localeId)
  }
  const expectedPrimaryDrafter = workUnitByLocaleId.get(localeId)?.primaryDrafter
  if (!expectedPrimaryDrafter || review.primaryDrafter !== expectedPrimaryDrafter) {
    addIssue('P0', 'EDITORIAL_PRIMARY_DRAFTER_MISMATCH', localeId, {
      reviewed: review.primaryDrafter || null,
      expected: expectedPrimaryDrafter || null,
    })
  }
  if (review.reviewMethod !== 'independent_ai_editorial_review') {
    addIssue('P0', 'EDITORIAL_REVIEW_METHOD_INVALID', localeId, review.reviewMethod || null)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt || '')) {
    addIssue('P0', 'EDITORIAL_REVIEW_DATE_INVALID', localeId, review.reviewedAt || null)
  }
  const actualProjectionSha256 = sha256(projectionText)
  if (review.reviewedProjectionSha256 !== actualProjectionSha256) {
    addIssue('P0', 'EDITORIAL_REVIEW_STALE_PROJECTION_SHA', localeId, {
      reviewed: review.reviewedProjectionSha256 || null,
      actual: actualProjectionSha256,
    })
  }
  if (review.outputType !== outputType) {
    addIssue('P0', 'EDITORIAL_REVIEW_OUTPUT_TYPE_MISMATCH', localeId, {
      reviewed: review.outputType || null,
      actual: outputType || null,
    })
  }
  if (review.humanSignoffGranted !== false || review.publicationAuthorized !== false) {
    addIssue('P0', 'EDITORIAL_REVIEW_ROW_SAFETY_CONSTANTS', localeId)
  }
  if (!Array.isArray(review.nonCompensableFailures)) {
    addIssue('P0', 'EDITORIAL_NON_COMPENSABLE_FAILURES_ARRAY_REQUIRED', localeId)
  } else {
    for (const failure of review.nonCompensableFailures) {
      if (!contract.nonCompensableFailures.includes(failure)) {
        addIssue('P0', 'EDITORIAL_NON_COMPENSABLE_FAILURE_INVALID', localeId, failure)
      }
    }
    if (review.nonCompensableFailures.length) {
      addIssue('P0', 'EDITORIAL_NON_COMPENSABLE_FAILURE', localeId, review.nonCompensableFailures)
    }
  }

  const normalPage = contract.appliesTo.includes(outputType)
  if (normalPage) {
    const score = review.charmingScore
    if (!score || typeof score !== 'object') {
      addIssue('P0', 'CHARMING_SCORE_REQUIRED', localeId)
    } else {
      let calculatedTotal = 0
      for (const [dimensionId, weight] of dimensionWeights) {
        const value = score.dimensions?.[dimensionId]
        if (!Number.isFinite(value) || value < 0 || value > weight) {
          addIssue('P0', 'CHARMING_DIMENSION_SCORE_INVALID', localeId, {
            dimensionId,
            value: value ?? null,
            weight,
          })
        } else {
          calculatedTotal += value
        }
      }
      if (score.total !== calculatedTotal) {
        addIssue('P0', 'CHARMING_SCORE_TOTAL_MISMATCH', localeId, {
          recorded: score.total ?? null,
          calculated: calculatedTotal,
        })
      }
      if (calculatedTotal < contract.normalPagePassScore || review.verdict !== 'pass') {
        addIssue('P0', 'CHARMING_REVIEW_BELOW_PASS_GATE', localeId, {
          total: calculatedTotal,
          required: contract.normalPagePassScore,
          verdict: review.verdict || null,
        })
      }
      if (calculatedTotal < 100 && !(review.deductions || []).length) {
        addIssue('P0', 'CHARMING_DEDUCTIONS_REQUIRED', localeId)
      }
      const deductionPointsByDimension = new Map()
      for (const deduction of review.deductions || []) {
        if (
          !dimensionWeights.has(deduction.dimension) ||
          !Number.isFinite(deduction.points) ||
          deduction.points <= 0 ||
          !deduction.detail?.trim()
        ) {
          addIssue('P0', 'CHARMING_DEDUCTION_INVALID', localeId, deduction)
        } else {
          deductionPointsByDimension.set(
            deduction.dimension,
            (deductionPointsByDimension.get(deduction.dimension) || 0) + deduction.points,
          )
        }
      }
      for (const [dimensionId, weight] of dimensionWeights) {
        const expectedDeduction = weight - (score.dimensions?.[dimensionId] || 0)
        const recordedDeduction = deductionPointsByDimension.get(dimensionId) || 0
        if (recordedDeduction !== expectedDeduction) {
          addIssue('P0', 'CHARMING_DEDUCTION_SCORE_MISMATCH', localeId, {
            dimensionId,
            expectedDeduction,
            recordedDeduction,
          })
        }
      }
    }
  } else if (['entity_resolution_pack', 'field_verification_pack'].includes(outputType)) {
    const requiredChecks = [
      'identityClarity',
      'readerUtility',
      'evidenceCaps',
      'actionableNextVerification',
      'noFakeRouteOrCta',
    ]
    for (const check of requiredChecks) {
      if (review.utilityHonestyChecks?.[check] !== true) {
        addIssue('P0', 'UNRESOLVED_PACK_REVIEW_CHECK_FAILED', localeId, check)
      }
    }
    if (review.charmingScore !== null || review.verdict !== 'pass') {
      addIssue('P0', 'UNRESOLVED_PACK_REVIEW_MODE_INVALID', localeId)
    }
  } else {
    addIssue('P0', 'EDITORIAL_REVIEW_UNKNOWN_OUTPUT_TYPE', localeId, outputType || null)
  }

  summaries.push({
    localeId,
    unitId: workUnitByLocaleId.get(localeId)?.unitId || null,
    phase: workUnitByLocaleId.get(localeId)?.phase || null,
    outputType,
    verdict: review.verdict || null,
    charmingTotal: review.charmingScore?.total ?? null,
    reviewedProjectionSha256: review.reviewedProjectionSha256 || null,
  })
}

const phaseSummaries = []
for (const phase of [...new Set((workUnits.workUnits || []).map((unit) => unit.phase))]) {
  const expectedLocaleIds = (workUnits.workUnits || [])
    .filter((unit) => unit.phase === phase)
    .flatMap((unit) => (unit.locales || []).map((locale) => locale.localeId))
  const projectedRows = summaries.filter((row) => row.phase === phase)
  const normalScores = projectedRows
    .map((row) => row.charmingTotal)
    .filter((score) => Number.isFinite(score))
    .sort((left, right) => left - right)
  let medianNormalScore = null
  if (normalScores.length) {
    const middle = Math.floor(normalScores.length / 2)
    medianNormalScore = normalScores.length % 2
      ? normalScores[middle]
      : (normalScores[middle - 1] + normalScores[middle]) / 2
  }
  const phaseComplete = projectedRows.length === expectedLocaleIds.length
  if (phaseComplete && phase === 'wave_b_pilot' && medianNormalScore < contract.normalPagePassScore) {
    addIssue('P0', 'WAVE_B_MEDIAN_CHARMING_BELOW_GATE', null, {
      medianNormalScore,
      required: contract.normalPagePassScore,
    })
  }
  phaseSummaries.push({
    phase,
    expectedLocaleCount: expectedLocaleIds.length,
    projectedLocaleCount: projectedRows.length,
    phaseComplete,
    reviewedNormalPageCount: normalScores.length,
    medianNormalScore,
  })
}

for (const localeId of reviewByLocaleId.keys()) {
  if (!localeFiles.includes(`${localeId}.json`)) {
    addIssue('P1', 'EDITORIAL_REVIEW_WITHOUT_PUBLIC_PROJECTION', localeId)
  }
}

const severityCounts = { P0: 0, P1: 0, P2: 0 }
for (const issue of issues) severityCounts[issue.severity] += 1
const report = {
  schemaVersion: 'citywiki-editorial-cross-review-audit-v1',
  releaseId: contract.releaseId,
  generatedAt: new Date().toISOString(),
  reviewFile,
  publicProjectionCount: localeFiles.length,
  reviewedProjectionCount: summaries.length,
  normalPagePassScore: contract.normalPagePassScore,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  phaseSummaries,
  summaries,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`)
console.log(
  JSON.stringify({
    reportFile,
    publicProjectionCount: report.publicProjectionCount,
    reviewedProjectionCount: report.reviewedProjectionCount,
    severityCounts,
    passed: report.passed,
  }),
)
if (!report.passed) process.exitCode = 1
