import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '..')
const releaseRoot = path.join(repoRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const canonicalPath = path.resolve(repoRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const promotedRoot = path.join(repoRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const reportPath = path.join(releaseRoot, 'qa/wave-c6-spatial-audit.json')
const localeIds = [
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
]

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const sameJson = (left, right) => JSON.stringify(left) === JSON.stringify(right)

const canonicalBytes = await readFile(canonicalPath)
const canonical = JSON.parse(canonicalBytes.toString('utf8'))
const canonicalById = new Map(canonical.features.map((feature) => [feature.properties?.locale_id, feature]))
const issues = []
const summaries = []
const add = (code, localeId, detail = null, severity = 'P0') => issues.push({ severity, code, localeId, detail })

const geometryShape = (geometry) => {
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.coordinates
  if (!Array.isArray(polygons)) return null
  return {
    geometryType: geometry.type,
    polygonCount: polygons.length,
    ringCounts: polygons.map((polygon) => polygon.length),
    pointCounts: polygons.map((polygon) => polygon.map((ring) => ring.length)),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
  }
}

const validateRing = (ring) => {
  if (!Array.isArray(ring) || ring.length < 4) return false
  if (ring.some((position) => !Array.isArray(position) || position.length < 2 || !Number.isFinite(position[0]) || !Number.isFinite(position[1]))) return false
  const first = ring[0]
  const last = ring[ring.length - 1]
  return first[0] === last[0] && first[1] === last[1]
}

for (const localeId of localeIds) {
  const canonicalFeature = canonicalById.get(localeId)
  if (!canonicalFeature) {
    add('CANONICAL_FEATURE_MISSING', localeId)
    continue
  }
  const expectedPath = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  const promotedPath = path.join(promotedRoot, `${localeId}.geojson`)
  const publicPath = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const entityPath = path.join(releaseRoot, 'research', localeId, 'entity-boundary.json')
  let packagedBytes
  let promotedBytes
  let packaged
  let promoted
  let publicPage
  let entity
  try {
    packagedBytes = await readFile(expectedPath)
    promotedBytes = await readFile(promotedPath)
    packaged = JSON.parse(packagedBytes.toString('utf8'))
    promoted = JSON.parse(promotedBytes.toString('utf8'))
    publicPage = await loadJson(publicPath)
    entity = await loadJson(entityPath)
  } catch (error) {
    add('PACKAGED_BOUNDARY_OR_DECLARATION_MISSING', localeId, error.message)
    continue
  }

  const packagedSha = sha256(packagedBytes)
  const promotedSha = sha256(promotedBytes)
  const publicResolved = path.resolve(path.dirname(publicPath), publicPage.boundary?.geometryPath || '')
  const entityResolved = path.resolve(path.dirname(entityPath), entity.geometry?.geometryPath || '')
  if (publicResolved !== expectedPath) add('PUBLIC_PACKAGED_PATH_MISMATCH', localeId, { declared: publicPage.boundary?.geometryPath, resolved: publicResolved, expectedPath })
  if (entityResolved !== expectedPath) add('ENTITY_PACKAGED_PATH_MISMATCH', localeId, { declared: entity.geometry?.geometryPath, resolved: entityResolved, expectedPath })
  if (publicPage.boundary?.geometrySha256 !== packagedSha) add('PUBLIC_PACKAGED_SHA_MISMATCH', localeId, { declared: publicPage.boundary?.geometrySha256, actual: packagedSha })
  if (entity.geometry?.geometrySha256 !== packagedSha) add('ENTITY_PACKAGED_SHA_MISMATCH', localeId, { declared: entity.geometry?.geometrySha256, actual: packagedSha })
  if (packagedSha !== promotedSha || !packagedBytes.equals(promotedBytes)) add('PROMOTED_BOUNDARY_BYTE_IDENTITY_MISMATCH', localeId, { packagedSha, promotedSha })
  if (!sameJson(packaged, promoted)) add('PROMOTED_BOUNDARY_FEATURE_IDENTITY_MISMATCH', localeId)
  if (!sameJson(packaged.geometry, canonicalFeature.geometry)) add('FULL_GEOMETRY_IDENTITY_MISMATCH', localeId)
  if (packaged.properties?.locale_id !== localeId || packaged.properties?.geometry_id !== entity.geometry?.geometryId) add('FEATURE_IDENTITY_PROPERTY_MISMATCH', localeId)
  if (packaged.properties?.schema_version !== 'citywiki-locale-boundary-v1') add('PROMOTED_PUBLIC_BOUNDARY_SCHEMA_MISMATCH', localeId, packaged.properties?.schema_version)
  for (const internalKey of ['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256']) {
    if (internalKey in (packaged.properties || {})) add('INTERNAL_PROVENANCE_LEAK', localeId, internalKey)
  }
  if (packaged.geometry?.type !== publicPage.boundary?.geometryType || packaged.geometry?.type !== entity.geometry?.geometryType) add('GEOMETRY_TYPE_DECLARATION_MISMATCH', localeId)
  if (packaged.properties?.registry_operational_status !== entity.geometry?.registryOperationalStatus) add('REGISTRY_STATUS_MISMATCH', localeId)
  if (packaged.properties?.topology_passed !== true || entity.geometry?.topologyPassed !== true) add('TOPOLOGY_STATUS_NOT_PASSED', localeId)
  if (publicPage.boundary?.isAdministrativeBoundary !== false || publicPage.boundary?.isCadastralBoundary !== false || publicPage.boundary?.isLegalBoundary !== false) add('REFERENCE_BOUNDARY_SEMANTICS_LOST', localeId)

  const shape = geometryShape(packaged.geometry)
  const canonicalShape = geometryShape(canonicalFeature.geometry)
  if (!sameJson(shape, canonicalShape)) add('POLYGON_RING_HOLE_SHAPE_MISMATCH', localeId, { shape, canonicalShape })
  const polygons = packaged.geometry?.type === 'Polygon' ? [packaged.geometry.coordinates] : packaged.geometry?.coordinates || []
  for (const [polygonIndex, polygon] of polygons.entries()) {
    for (const [ringIndex, ring] of polygon.entries()) {
      if (!validateRing(ring)) add('INVALID_OR_OPEN_RING', localeId, { polygonIndex, ringIndex })
    }
  }

  summaries.push({
    localeId,
    packagedPath: path.relative(releaseRoot, expectedPath),
    publicDeclaredPath: publicPage.boundary?.geometryPath,
    entityDeclaredPath: entity.geometry?.geometryPath,
    packagedSha256: packagedSha,
    promotedSourceSha256: promotedSha,
    byteIdentityToPromotedPublicBoundary: packagedSha === promotedSha && packagedBytes.equals(promotedBytes),
    featureIdentity: sameJson(packaged, promoted),
    geometryIdentity: sameJson(packaged.geometry, canonicalFeature.geometry),
    ...shape,
    registryOperationalStatus: packaged.properties?.registry_operational_status,
    topologyPassed: packaged.properties?.topology_passed,
  })
}

const severityCounts = Object.fromEntries(['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((issue) => issue.severity === severity).length]))
const report = {
  schemaVersion: 'citywiki-wave-c6-packaged-spatial-audit-v1',
  releaseId: path.basename(releaseRoot),
  generatedAt: new Date().toISOString(),
  canonicalGeometryFile: canonicalPath,
  canonicalGeometryFileSha256: sha256(canonicalBytes),
  promotedBoundarySourceRoot: promotedRoot,
  checkedLocaleCount: summaries.length,
  packagedBoundaryCount: summaries.length,
  fullFeatureIdentityCount: summaries.filter((row) => row.featureIdentity).length,
  fullGeometryIdentityCount: summaries.filter((row) => row.geometryIdentity).length,
  polygonCount: summaries.reduce((sum, row) => sum + row.polygonCount, 0),
  ringCount: summaries.reduce((sum, row) => sum + row.ringCounts.reduce((subtotal, count) => subtotal + count, 0), 0),
  holeCount: summaries.reduce((sum, row) => sum + row.holeCount, 0),
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0,
  policy: 'Resolve both working public and entity declarations to packaged bytes, require byte/feature identity to the validated promoted CityWiki boundary, and independently require full geometry equality to the canonical strict feature without dropping polygons, rings or holes or leaking internal source provenance.',
  summaries,
  issues,
}

await writeFile(reportPath, serialize(report), 'utf8')
console.log(JSON.stringify({ reportPath, checkedLocaleCount: report.checkedLocaleCount, packagedBoundaryCount: report.packagedBoundaryCount, polygonCount: report.polygonCount, ringCount: report.ringCount, holeCount: report.holeCount, severityCounts, passed: report.passed }))
if (!report.passed) process.exitCode = 1
