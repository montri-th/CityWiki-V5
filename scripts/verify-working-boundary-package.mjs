#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseArg = process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
const releaseRoot = path.resolve(
  projectRoot,
  releaseArg || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const promotedRoot = path.resolve(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const strictSource = path.resolve(
  projectRoot,
  '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson',
)
const requestedIds = new Set(
  process.argv
    .filter((arg) => arg.startsWith('--locale='))
    .map((arg) => arg.slice('--locale='.length))
    .filter(Boolean),
)

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]))
}
const stableJson = (value) => JSON.stringify(stable(value))
const geometryShape = (geometry) => {
  const polygons = geometry?.type === 'MultiPolygon' ? geometry.coordinates : []
  return {
    type: geometry?.type || null,
    componentCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
    holeCount: polygons.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0),
    coordinateCount: polygons.reduce(
      (sum, polygon) => sum + polygon.reduce((ringSum, ring) => ringSum + ring.length, 0),
      0,
    ),
  }
}
const blockedInternalProperties = new Set([
  'source_file_id',
  'source_raw_sha256',
  'actual_boundary_wkt_sha256',
])

const strictCollection = await readJson(strictSource)
const strictById = new Map(
  (strictCollection.features || []).map((feature) => [feature.properties?.locale_id, feature]),
)
const localeFiles = (await readdir(path.join(releaseRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .filter((name) => requestedIds.size === 0 || requestedIds.has(name.slice(0, -5)))
  .sort()

const issues = []
const rows = []
const issue = (localeId, code, detail) => issues.push({ severity: 'P1', localeId, code, detail })

for (const name of localeFiles) {
  const localeId = name.slice(0, -5)
  const localeFile = path.join(releaseRoot, 'locales', name)
  const publicLocale = await readJson(localeFile)
  const entityFile = path.join(releaseRoot, 'research', localeId, 'entity-boundary.json')
  const entityBoundary = await readJson(entityFile)
  const promotedFile = path.join(promotedRoot, `${localeId}.geojson`)
  const declaredPublicPath = publicLocale.boundary?.geometryPath
  const declaredEntityPath = entityBoundary.geometry?.geometryPath
  const packagedFile = declaredPublicPath
    ? path.resolve(path.dirname(localeFile), declaredPublicPath)
    : path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)
  const expectedPackagedFile = path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)

  if (packagedFile !== expectedPackagedFile) {
    issue(localeId, 'public_boundary_path_not_release_local', {
      declaredPublicPath,
      resolved: packagedFile,
      expected: expectedPackagedFile,
    })
  }

  if (!declaredEntityPath) {
    issue(localeId, 'entity_boundary_path_missing', null)
  } else {
    const resolvedEntityPath = path.resolve(path.dirname(entityFile), declaredEntityPath)
    if (resolvedEntityPath !== expectedPackagedFile) {
      issue(localeId, 'entity_boundary_path_not_release_local', {
        declaredEntityPath,
        resolved: resolvedEntityPath,
        expected: expectedPackagedFile,
      })
    }
  }

  let packagedBytes
  let promotedBytes
  let packagedFeature
  try {
    packagedBytes = await readFile(packagedFile)
    packagedFeature = JSON.parse(packagedBytes.toString('utf8'))
  } catch (error) {
    issue(localeId, 'packaged_boundary_missing_or_invalid', String(error.message || error))
    rows.push({ localeId, status: 'missing_or_invalid' })
    continue
  }
  try {
    promotedBytes = await readFile(promotedFile)
  } catch (error) {
    issue(localeId, 'promoted_boundary_source_missing', String(error.message || error))
    rows.push({ localeId, status: 'promoted_source_missing' })
    continue
  }

  const packagedSha256 = sha256(packagedBytes)
  const promotedSha256 = sha256(promotedBytes)
  const strictFeature = strictById.get(localeId)
  const publicSha256 = publicLocale.boundary?.geometrySha256 || null
  const entitySha256 = entityBoundary.geometry?.geometrySha256 || null
  const properties = packagedFeature.properties || {}
  const leakedProperties = [...blockedInternalProperties].filter((key) => key in properties)

  if (packagedSha256 !== promotedSha256) {
    issue(localeId, 'packaged_bytes_do_not_match_promoted_boundary', { packagedSha256, promotedSha256 })
  }
  if (publicSha256 !== packagedSha256) {
    issue(localeId, 'public_boundary_sha_mismatch', { declared: publicSha256, actual: packagedSha256 })
  }
  if (entitySha256 !== packagedSha256) {
    issue(localeId, 'entity_boundary_sha_mismatch', { declared: entitySha256, actual: packagedSha256 })
  }
  if (!strictFeature) {
    issue(localeId, 'strict_source_feature_missing', null)
  } else if (stableJson(packagedFeature.geometry) !== stableJson(strictFeature.geometry)) {
    issue(localeId, 'promoted_geometry_differs_from_strict_source', {
      packaged: geometryShape(packagedFeature.geometry),
      strict: geometryShape(strictFeature.geometry),
    })
  }
  if (packagedFeature.type !== 'Feature' || packagedFeature.id !== localeId) {
    issue(localeId, 'promoted_feature_identity_mismatch', {
      type: packagedFeature.type,
      id: packagedFeature.id,
    })
  }
  if (
    properties.schema_version !== 'citywiki-locale-boundary-v1' ||
    properties.locale_id !== localeId ||
    properties.geometry_id !== strictFeature?.properties?.geometry_id
  ) {
    issue(localeId, 'promoted_boundary_properties_mismatch', {
      schemaVersion: properties.schema_version,
      localeId: properties.locale_id,
      geometryId: properties.geometry_id,
      strictGeometryId: strictFeature?.properties?.geometry_id || null,
    })
  }
  if (
    properties.is_administrative_boundary !== false ||
    properties.is_cadastral_boundary !== false ||
    properties.is_legal_boundary !== false
  ) {
    issue(localeId, 'boundary_semantics_overclaim', {
      administrative: properties.is_administrative_boundary,
      cadastral: properties.is_cadastral_boundary,
      legal: properties.is_legal_boundary,
    })
  }
  if (leakedProperties.length > 0) {
    issue(localeId, 'raw_internal_provenance_leak', leakedProperties)
  }

  rows.push({
    localeId,
    status: 'checked',
    packagedSha256,
    promotedByteMatch: packagedSha256 === promotedSha256,
    strictGeometryMatch: Boolean(strictFeature) && stableJson(packagedFeature.geometry) === stableJson(strictFeature.geometry),
    shape: geometryShape(packagedFeature.geometry),
    registryOperationalStatus: properties.registry_operational_status || null,
  })
}

if (requestedIds.size > 0) {
  const found = new Set(localeFiles.map((name) => name.slice(0, -5)))
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) issue(localeId, 'requested_locale_json_missing', null)
  }
}

const report = {
  schemaVersion: 'citywiki-working-boundary-package-verification-v1',
  releaseRoot,
  promotedRoot,
  strictSource,
  requestedLocaleCount: requestedIds.size || null,
  checkedLocaleCount: rows.length,
  severityCounts: {
    P0: 0,
    P1: issues.length,
    P2: 0,
  },
  passed: issues.length === 0,
  rows,
  issues,
}

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
if (!report.passed) process.exitCode = 1
