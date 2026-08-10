import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { publicContainmentPolicyIssue } from './spatial-publication-policy.mjs'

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
const geometryFile = path.resolve(
  projectRoot,
  '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson',
)
const explicitOutput = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const reportFile = explicitOutput
  ? path.resolve(projectRoot, explicitOutput)
  : path.join(releaseRoot, 'qa', requestedLocaleIds.size ? 'spatial-audit-filtered.json' : 'spatial-audit.json')

const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const radians = (degrees) => (degrees * Math.PI) / 180

const pointOnSegment = (point, start, end, toleranceDegrees = 1e-9) => {
  const [x, y] = point
  const [x1, y1] = start
  const [x2, y2] = end
  const dx = x2 - x1
  const dy = y2 - y1
  const length = Math.hypot(dx, dy)
  if (length === 0) return Math.hypot(x - x1, y - y1) <= toleranceDegrees
  const cross = (x - x1) * dy - (y - y1) * dx
  if (Math.abs(cross) / length > toleranceDegrees) return false
  const dot = (x - x1) * dx + (y - y1) * dy
  const dotTolerance = toleranceDegrees * length
  return dot >= -dotTolerance && dot <= length ** 2 + dotTolerance
}

const pointInRing = (point, ring) => {
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const start = ring[previous]
    const end = ring[index]
    if (pointOnSegment(point, start, end)) return true
    const intersects =
      start[1] > point[1] !== end[1] > point[1] &&
      point[0] < ((end[0] - start[0]) * (point[1] - start[1])) / (end[1] - start[1]) + start[0]
    if (intersects) inside = !inside
  }
  return inside
}

const pointInPolygon = (point, polygon) => {
  if (!pointInRing(point, polygon[0])) return false
  return !polygon.slice(1).some((hole) => pointInRing(point, hole))
}

const pointInGeometry = (point, geometry) => {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polygons.some((polygon) => pointInPolygon(point, polygon))
}

const localPoint = ([lon, lat], latitude) => {
  const earthRadiusM = 6371008.8
  return [radians(lon) * earthRadiusM * Math.cos(radians(latitude)), radians(lat) * earthRadiusM]
}

const pointSegmentDistanceM = (point, start, end) => {
  const latitude = point[1]
  const [px, py] = localPoint(point, latitude)
  const [x1, y1] = localPoint(start, latitude)
  const [x2, y2] = localPoint(end, latitude)
  const dx = x2 - x1
  const dy = y2 - y1
  if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1)
  const ratio = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx ** 2 + dy ** 2)))
  return Math.hypot(px - (x1 + ratio * dx), py - (y1 + ratio * dy))
}

const distanceToBoundaryM = (point, geometry) => {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  let minimum = Number.POSITIVE_INFINITY
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 1; index < ring.length; index += 1) {
        minimum = Math.min(minimum, pointSegmentDistanceM(point, ring[index - 1], ring[index]))
      }
    }
  }
  return minimum
}

const geometryCollection = await loadJson(geometryFile)
const inventory = await loadJson(path.join(releaseRoot, 'inputs', 'locale-inventory.json'))
const inventoryByLocaleId = new Map((inventory.rows || []).map((row) => [row.localeId, row]))
const geometryByLocaleId = new Map(
  geometryCollection.features.map((feature) => [feature.properties.locale_id, feature]),
)
const researchRoot = path.join(releaseRoot, 'research')
let localeIds = []
try {
  localeIds = (await readdir(researchRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((localeId) => requestedLocaleIds.size === 0 || requestedLocaleIds.has(localeId))
} catch {
  localeIds = []
}

const issues = []
const localeSummaries = []
for (const localeId of localeIds) {
  const localeRoot = path.join(researchRoot, localeId)
  const entityFile = path.join(localeRoot, 'entity-boundary.json')
  const publicFile = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const packagedBoundaryFile = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  let entity
  let candidateLedger
  let publicPage = null
  try {
    entity = await loadJson(entityFile)
    candidateLedger = await loadJson(path.join(localeRoot, 'candidate-ledger.json'))
    publicPage = await loadJson(publicFile)
  } catch {
    continue
  }
  const feature = geometryByLocaleId.get(localeId)
  const inventoryRow = inventoryByLocaleId.get(localeId)
  if (!feature) {
    issues.push({ severity: 'P0', code: 'GEOMETRY_FEATURE_MISSING', localeId })
    continue
  }
  if (entity.geometry?.geometrySha256 !== inventoryRow?.boundary?.sha256) {
    issues.push({ severity: 'P0', code: 'GEOMETRY_SHA_MISMATCH', localeId })
  }
  const declaredEntityPath = entity.geometry?.geometryPath
  const resolvedEntityPath = declaredEntityPath
    ? path.resolve(path.dirname(entityFile), declaredEntityPath)
    : null
  if (resolvedEntityPath !== packagedBoundaryFile) {
    issues.push({
      severity: 'P0',
      code: 'GEOMETRY_PATH_MISMATCH',
      localeId,
      detail: {
        declaredPath: declaredEntityPath || null,
        resolvedPath: resolvedEntityPath,
        expectedReleaseLocalPath: packagedBoundaryFile,
      },
    })
  }
  const declaredPublicPath = publicPage?.boundary?.geometryPath
  const resolvedPublicPath = declaredPublicPath
    ? path.resolve(path.dirname(publicFile), declaredPublicPath)
    : null
  if (resolvedPublicPath !== packagedBoundaryFile) {
    issues.push({
      severity: 'P0',
      code: 'PUBLIC_GEOMETRY_PATH_MISMATCH',
      localeId,
      detail: {
        declaredPath: declaredPublicPath || null,
        resolvedPath: resolvedPublicPath,
        expectedReleaseLocalPath: packagedBoundaryFile,
      },
    })
  }
  try {
    await readFile(packagedBoundaryFile)
  } catch {
    issues.push({ severity: 'P0', code: 'PACKAGED_GEOMETRY_MISSING', localeId })
  }
  if (publicPage?.boundary?.geometrySha256 !== inventoryRow?.boundary?.sha256) {
    issues.push({ severity: 'P0', code: 'PUBLIC_GEOMETRY_SHA_MISMATCH', localeId })
  }
  if (entity.geometry?.geometryId !== feature.properties.geometry_id) {
    issues.push({ severity: 'P0', code: 'GEOMETRY_ID_MISMATCH', localeId })
  }
  if (entity.geometry?.geometryType !== feature.geometry.type) {
    issues.push({ severity: 'P0', code: 'GEOMETRY_TYPE_MISMATCH', localeId })
  }
  const declaredBbox = entity.geometry?.bbox
  if (
    !Array.isArray(declaredBbox) ||
    declaredBbox.length !== 4 ||
    declaredBbox.some((value) => !Number.isFinite(value)) ||
    declaredBbox.some((value, index) => Math.abs(value - inventoryRow.boundary.bboxWSEN[index]) > 0.000001)
  ) {
    issues.push({ severity: 'P0', code: 'GEOMETRY_BBOX_MISMATCH', localeId })
  }

  const anchors = (candidateLedger.candidates || []).filter((candidate) => candidate.selectedAnchor === true)
  const containmentIssue = publicContainmentPolicyIssue(
    feature.properties.registry_operational_status,
    publicPage?.body,
  )
  if (containmentIssue) issues.push({ ...containmentIssue, localeId })
  const anchorResults = []
  for (const anchor of anchors) {
    const lat = anchor.coordinates?.lat
    const lon = anchor.coordinates?.lon
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue
    const point = [lon, lat]
    const computedInside = pointInGeometry(point, feature.geometry)
    const computedDistanceM = distanceToBoundaryM(point, feature.geometry)
    const declaredRelation = anchor.boundary?.relation
    const declaredDistanceM = anchor.boundary?.distanceToBoundaryM
    const relationRequiresInside = ['inside_core', 'edge'].includes(declaredRelation)
    const relationDisallowsSelection = ['leakage', 'outside_do_not_include', 'unknown'].includes(
      declaredRelation,
    )
    if ((relationRequiresInside && !computedInside) || relationDisallowsSelection) {
      issues.push({
        severity: 'P0',
        code: 'ANCHOR_RELATION_MISMATCH',
        localeId,
        candidateId: anchor.candidateId,
        declaredRelation,
        computedInside,
      })
    }
    if (
      Number.isFinite(declaredDistanceM) &&
      Math.abs(declaredDistanceM - computedDistanceM) > Math.max(15, computedDistanceM * 0.35)
    ) {
      issues.push({
        severity: 'P1',
        code: 'ANCHOR_DISTANCE_MISMATCH',
        localeId,
        candidateId: anchor.candidateId,
        declaredDistanceM,
        computedDistanceM: Number(computedDistanceM.toFixed(1)),
      })
    }
    anchorResults.push({
      candidateId: anchor.candidateId,
      declaredRelation,
      computedInside,
      declaredDistanceM: Number.isFinite(declaredDistanceM) ? declaredDistanceM : null,
      computedDistanceM: Number(computedDistanceM.toFixed(1)),
    })
  }
  localeSummaries.push({
    localeId,
    geometryOperationalStatus: feature.properties.registry_operational_status,
    selectedAnchorCount: anchors.length,
    checkedAnchorCount: anchorResults.length,
    anchorResults,
  })
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-spatial-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  geometryFile,
  geometryFeatureCount: geometryCollection.features.length,
  checkedLocaleCount: localeSummaries.length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  localeSummaries,
  issues,
}
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportFile, checkedLocaleCount: localeSummaries.length, severityCounts, passed: report.passed }))

if (severityCounts.P0 > 0 || severityCounts.P1 > 0) process.exitCode = 1
