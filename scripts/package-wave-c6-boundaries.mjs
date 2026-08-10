import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '..')
const releaseRoot = path.join(repoRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const canonicalPath = path.resolve(repoRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const promotedRoot = path.join(repoRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const defaultLocaleIds = [
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
]
const requestedLocaleIds = process.argv
  .filter((arg) => arg.startsWith('--locale='))
  .flatMap((arg) => arg.slice('--locale='.length).split(','))
  .map((value) => value.trim())
  .filter(Boolean)
const localeIds = requestedLocaleIds.length ? requestedLocaleIds : defaultLocaleIds

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const sameJson = (left, right) => JSON.stringify(left) === JSON.stringify(right)

const canonical = await loadJson(canonicalPath)
if (canonical.type !== 'FeatureCollection' || !Array.isArray(canonical.features)) {
  throw new Error('Canonical boundary source is not a GeoJSON FeatureCollection')
}
const canonicalById = new Map(canonical.features.map((feature) => [feature.properties?.locale_id, feature]))
await mkdir(path.join(releaseRoot, 'boundaries'), { recursive: true })

const results = []
for (const localeId of localeIds) {
  const feature = canonicalById.get(localeId)
  if (!feature) throw new Error(`${localeId}: canonical feature missing`)
  if (feature.type !== 'Feature' || !['Polygon', 'MultiPolygon'].includes(feature.geometry?.type)) {
    throw new Error(`${localeId}: canonical feature is not Polygon/MultiPolygon`)
  }

  // Copy the validated promoted CityWiki boundary bytes exactly. Its geometry
  // must independently equal the matching canonical strict feature, while its
  // public schema deliberately omits internal source-file provenance fields.
  const promotedPath = path.join(promotedRoot, `${localeId}.geojson`)
  const bytes = await readFile(promotedPath)
  const promoted = JSON.parse(bytes.toString('utf8'))
  if (promoted.type !== 'Feature' || promoted.properties?.schema_version !== 'citywiki-locale-boundary-v1') {
    throw new Error(`${localeId}: promoted boundary schema mismatch`)
  }
  if (promoted.properties?.locale_id !== localeId || promoted.properties?.geometry_id !== feature.properties?.geometry_id) {
    throw new Error(`${localeId}: promoted boundary identity mismatch`)
  }
  if (!sameJson(promoted.geometry, feature.geometry)) {
    throw new Error(`${localeId}: promoted geometry differs from canonical strict geometry`)
  }
  for (const internalKey of ['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256']) {
    if (internalKey in promoted.properties) throw new Error(`${localeId}: promoted boundary leaks ${internalKey}`)
  }
  const geometrySha256 = sha256(bytes)
  const boundaryPath = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  await writeFile(boundaryPath, bytes)

  const publicPath = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const publicPage = await loadJson(publicPath)
  publicPage.boundary.geometryPath = `../boundaries/${localeId}.geojson`
  publicPage.boundary.geometrySha256 = geometrySha256
  publicPage.boundary.geometryType = feature.geometry.type
  await writeFile(publicPath, serialize(publicPage), 'utf8')

  const entityPath = path.join(releaseRoot, 'research', localeId, 'entity-boundary.json')
  const entity = await loadJson(entityPath)
  entity.geometry.geometryPath = `../../boundaries/${localeId}.geojson`
  entity.geometry.geometrySha256 = geometrySha256
  entity.geometry.geometryType = feature.geometry.type
  entity.geometry.inventoryCopiedExactly = true
  await writeFile(entityPath, serialize(entity), 'utf8')

  const polygons = promoted.geometry.type === 'Polygon' ? [promoted.geometry.coordinates] : promoted.geometry.coordinates
  results.push({
    localeId,
    boundaryPath,
    geometrySha256,
    promotedSourcePath: promotedPath,
    promotedSourceSha256: sha256(bytes),
    byteIdenticalToPromotedSource: true,
    geometryIdenticalToCanonicalStrictFeature: true,
    geometryType: promoted.geometry.type,
    polygonCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
  })
}

console.log(JSON.stringify({ canonicalPath, promotedRoot, localeCount: results.length, results }, null, 2))
