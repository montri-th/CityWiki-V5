import { createHash } from 'node:crypto'
import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const exists = async (file) => access(file).then(() => true).catch(() => false)
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const requiredSidecars = [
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

const workUnits = await loadJson(path.join(releaseRoot, 'inputs', 'research-work-units.json'))
let reviewArtifact = { reviews: [] }
try {
  reviewArtifact = await loadJson(path.join(releaseRoot, 'qa', 'editorial-cross-review.json'))
} catch {
  // The progress report remains useful before the first cross-review artifact exists.
}
const reviewByLocaleId = new Map((reviewArtifact.reviews || []).map((review) => [review.localeId, review]))

const phases = []
const totals = {
  localeCount: 0,
  completeDossierCount: 0,
  publicProjectionCount: 0,
  currentIndependentReviewCount: 0,
  normalPageReviewPassCount: 0,
  unresolvedPackReviewPassCount: 0,
}

for (const unit of workUnits.workUnits || []) {
  const localeRows = []
  for (const locale of unit.locales || []) {
    totals.localeCount += 1
    const researchRoot = path.join(releaseRoot, 'research', locale.localeId)
    const sidecarsPresent = []
    for (const filename of requiredSidecars) {
      if (await exists(path.join(researchRoot, filename))) sidecarsPresent.push(filename)
    }
    const dossierComplete = sidecarsPresent.length === requiredSidecars.length
    if (dossierComplete) totals.completeDossierCount += 1

    const projectionFile = path.join(releaseRoot, 'locales', `${locale.localeId}.json`)
    const projectionPresent = await exists(projectionFile)
    if (projectionPresent) totals.publicProjectionCount += 1
    let projectionSha256 = null
    let outputType = null
    if (projectionPresent) {
      const projectionText = await readFile(projectionFile, 'utf8')
      projectionSha256 = sha256(projectionText)
      outputType = JSON.parse(projectionText).status?.outputType || null
    }

    const review = reviewByLocaleId.get(locale.localeId)
    const reviewCurrent = Boolean(
      review && projectionSha256 && review.reviewedProjectionSha256 === projectionSha256,
    )
    if (reviewCurrent) totals.currentIndependentReviewCount += 1
    if (reviewCurrent && review.charmingScore?.total >= 90 && review.verdict === 'pass') {
      totals.normalPageReviewPassCount += 1
    }
    if (
      reviewCurrent &&
      review.charmingScore === null &&
      review.verdict === 'pass' &&
      review.utilityHonestyChecks &&
      Object.values(review.utilityHonestyChecks).every((value) => value === true)
    ) {
      totals.unresolvedPackReviewPassCount += 1
    }

    localeRows.push({
      rank: locale.rank,
      localeId: locale.localeId,
      slug: locale.slug,
      baselineOutputType: locale.baselineOutputType,
      dossierComplete,
      sidecarCount: sidecarsPresent.length,
      projectionPresent,
      outputType,
      projectionSha256,
      reviewCurrent,
      reviewVerdict: review?.verdict || null,
      charmingTotal: review?.charmingScore?.total ?? null,
    })
  }
  phases.push({
    unitId: unit.unitId,
    phase: unit.phase,
    completeDossierCount: localeRows.filter((row) => row.dossierComplete).length,
    projectionCount: localeRows.filter((row) => row.projectionPresent).length,
    currentReviewCount: localeRows.filter((row) => row.reviewCurrent).length,
    localeRows,
  })
}

console.log(
  JSON.stringify(
    {
      schemaVersion: 'citywiki-research-progress-v1',
      releaseId: workUnits.releaseId,
      generatedAt: new Date().toISOString(),
      totals,
      units: phases,
    },
    null,
    2,
  ),
)
