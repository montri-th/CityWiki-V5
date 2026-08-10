#!/usr/bin/env node

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const RELEASE_ID = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const PROMOTED_RELEASE_ID = 'citywiki-bangkok-top100-adaptive-v2-2026-08-09'
const WORK_ROOT = path.join(REPO_ROOT, 'working', RELEASE_ID)
const INVENTORY_PATH = path.join(WORK_ROOT, 'inputs', 'locale-inventory.json')
const BOUNDARY_ROOT = path.join(
  REPO_ROOT,
  'public',
  'data',
  'releases',
  PROMOTED_RELEASE_ID,
  'boundaries',
)
const OUTPUT_ROOT = path.join(WORK_ROOT, 'discovery', 'geometry-ring-poi-osm-v1')
const RAW_ROOT = path.join(OUTPUT_ROOT, 'raw')
const LOCALE_ROOT = path.join(OUTPUT_ROOT, 'locales')
const QA_ROOT = path.join(OUTPUT_ROOT, 'qa')

const GENERATED_DATE = '2026-08-10'
const NEAR_EDGE_METRES = 300
const MAX_REFRESHED_OSM_BASE_AGE_DAYS = 14
const GLOBAL_QUERY_PADDING_DEGREES = 0.005
const GRID_COLUMNS = 4
const GRID_ROWS = 3
const SOURCE_MARKER = 'discovery_only_not_claim_evidence'
const OSM_LICENSE = 'Open Database License (ODbL) 1.0'
const OSM_ATTRIBUTION_URL = 'https://www.openstreetmap.org/copyright'
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.nchc.org.tw/api/interpreter',
]

const RELEVANT_KEY_REGEX = [
  'amenity',
  'tourism',
  'historic',
  'leisure',
  'shop',
  'craft',
  'office',
  'healthcare',
  'public_transport',
  'railway',
  'highway',
  'waterway',
  'man_made',
  'natural',
  'place',
  'building',
  'landuse',
  'club',
  'sport',
  'emergency',
].join('|')

const RETAINED_TAG_KEYS = new Set([
  'name',
  'name:th',
  'name:en',
  'official_name',
  'official_name:th',
  'official_name:en',
  'alt_name',
  'alt_name:th',
  'alt_name:en',
  'old_name',
  'old_name:th',
  'old_name:en',
  'short_name',
  'short_name:th',
  'short_name:en',
  'operator',
  'operator:th',
  'operator:en',
  'operator:type',
  'brand',
  'brand:th',
  'brand:en',
  'amenity',
  'tourism',
  'historic',
  'leisure',
  'shop',
  'craft',
  'office',
  'healthcare',
  'public_transport',
  'railway',
  'highway',
  'waterway',
  'man_made',
  'natural',
  'place',
  'building',
  'landuse',
  'club',
  'sport',
  'emergency',
  'religion',
  'denomination',
  'cuisine',
  'description',
  'description:th',
  'description:en',
  'opening_hours',
  'access',
  'fee',
  'wheelchair',
  'wikidata',
  'wikipedia',
  'website',
  'contact:website',
  'addr:housenumber',
  'addr:street',
  'addr:subdistrict',
  'addr:district',
  'addr:city',
  'addr:postcode',
  'ref',
  'network',
  'route',
  'service',
])

const NAME_TAG_KEYS = [
  'name',
  'name:th',
  'name:en',
  'official_name',
  'official_name:th',
  'official_name:en',
  'alt_name',
  'alt_name:th',
  'alt_name:en',
  'old_name',
  'old_name:th',
  'old_name:en',
  'short_name',
  'short_name:th',
  'short_name:en',
]

const PRIORITY_COHORTS = new Map([
  ['b1d3a414-359c-487c-9ff1-a383ce6e6d75', 'C11'],
  ['deff5057-ff5e-43fc-bd4f-1c2ae0719719', 'C11'],
  ['1eba4285-b0f8-4f67-8c1c-13f92c307ac9', 'C11'],
  ['5d23d51b-af54-4bed-b6bd-5595782155d2', 'C11'],
  ['f4746f48-02a1-4750-b4b8-c8413e8ac700', 'C11'],
  ['57ccce24-5da4-41c0-8bc3-9762993033c9', 'C12'],
  ['6e33e929-aa4e-4a80-84ae-3518a455a198', 'C12'],
  ['f7a3d414-68df-4183-9f1a-cadbc938136b', 'C12'],
  ['57ffb878-d940-4f19-a80d-8ea42546f2d2', 'C12'],
  ['ff834ac5-2cb7-4ca3-be9e-0585de208c9a', 'C12'],
  ['c76ad659-64bb-4525-bb00-016ea1e0855a', 'C13'],
  ['bad402f0-c927-4ce6-89f9-7d44ea1b4ba3', 'C13'],
  ['f26ef073-2efb-4447-a6bf-7314e273ee71', 'C13'],
  ['3b120005-eb97-4244-b635-579c3abdfaa6', 'C13'],
  ['0983ac9a-9c34-4a84-a2c0-24df8fa2c20d', 'C13'],
])

function parseArgs(argv) {
  const args = new Set(argv.slice(2))
  const tileArgument = argv.slice(2).find((value) => value.startsWith('--tiles='))
  return {
    prepareOnly: args.has('--prepare-only'),
    fetch: args.has('--fetch'),
    refresh: args.has('--refresh'),
    build: args.has('--build') || (!args.has('--prepare-only') && !args.has('--fetch')),
    selectedTileIds: new Set(
      (tileArgument?.slice('--tiles='.length) ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`)
}

function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex')
}

function sha256File(filePath) {
  return sha256Bytes(fs.readFileSync(filePath))
}

function relativeToRepo(filePath) {
  return path.relative(REPO_ROOT, filePath).split(path.sep).join('/')
}

function round(value, digits = 6) {
  return Number(value.toFixed(digits))
}

function flattenCoordinates(value, accumulator = []) {
  if (!Array.isArray(value)) return accumulator
  if (value.length >= 2 && Number.isFinite(value[0]) && Number.isFinite(value[1])) {
    accumulator.push(value)
    return accumulator
  }
  for (const child of value) flattenCoordinates(child, accumulator)
  return accumulator
}

function bboxForGeometry(geometry) {
  const coordinates = flattenCoordinates(geometry.coordinates)
  if (!coordinates.length) throw new Error('Geometry has no coordinate pairs')
  const bbox = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [lon, lat] of coordinates) {
    bbox[0] = Math.min(bbox[0], lon)
    bbox[1] = Math.min(bbox[1], lat)
    bbox[2] = Math.max(bbox[2], lon)
    bbox[3] = Math.max(bbox[3], lat)
  }
  return bbox
}

function geometryShape(geometry) {
  if (geometry.type !== 'MultiPolygon') {
    throw new Error(`Expected MultiPolygon, received ${geometry.type}`)
  }
  const componentCount = geometry.coordinates.length
  const ringCount = geometry.coordinates.reduce((total, polygon) => total + polygon.length, 0)
  const holeCount = geometry.coordinates.reduce((total, polygon) => total + Math.max(0, polygon.length - 1), 0)
  const coordinateCount = flattenCoordinates(geometry.coordinates).length
  return { componentCount, ringCount, holeCount, coordinateCount }
}

function pointOnSegment([px, py], [ax, ay], [bx, by], epsilon = 1e-11) {
  const cross = (px - ax) * (by - ay) - (py - ay) * (bx - ax)
  if (Math.abs(cross) > epsilon) return false
  const dot = (px - ax) * (px - bx) + (py - ay) * (py - by)
  return dot <= epsilon
}

function pointInRing(point, ring) {
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const currentPoint = ring[index]
    const previousPoint = ring[previous]
    if (pointOnSegment(point, previousPoint, currentPoint)) return 'edge'
    const [x, y] = point
    const [xi, yi] = currentPoint
    const [xj, yj] = previousPoint
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside ? 'inside' : 'outside'
}

function classifyPointInMultiPolygon(point, geometry) {
  const holeMatches = []
  const shellEdgeMatches = []
  const holeEdgeMatches = []

  for (let componentIndex = 0; componentIndex < geometry.coordinates.length; componentIndex += 1) {
    const polygon = geometry.coordinates[componentIndex]
    const shellRelation = pointInRing(point, polygon[0])
    if (shellRelation === 'outside') continue
    if (shellRelation === 'edge') {
      shellEdgeMatches.push(componentIndex)
      continue
    }

    let excludedByHole = false
    for (let ringIndex = 1; ringIndex < polygon.length; ringIndex += 1) {
      const holeRelation = pointInRing(point, polygon[ringIndex])
      if (holeRelation === 'edge') {
        holeEdgeMatches.push({ componentIndex, ringIndex })
        excludedByHole = true
        break
      }
      if (holeRelation === 'inside') {
        holeMatches.push({ componentIndex, ringIndex })
        excludedByHole = true
        break
      }
    }
    if (!excludedByHole) {
      return { relation: 'inside_polygon', componentIndex, ringIndex: 0 }
    }
  }

  if (shellEdgeMatches.length) {
    return { relation: 'on_outer_boundary_edge', componentIndex: shellEdgeMatches[0], ringIndex: 0 }
  }
  if (holeEdgeMatches.length) {
    return { relation: 'on_hole_boundary_edge_excluded', ...holeEdgeMatches[0] }
  }
  if (holeMatches.length) {
    return { relation: 'inside_hole_excluded', ...holeMatches[0] }
  }
  return { relation: 'outside_polygon', componentIndex: null, ringIndex: null }
}

function pointToSegmentMetres([lon, lat], [lonA, latA], [lonB, latB]) {
  const radians = Math.PI / 180
  const earthRadius = 6371008.8
  const referenceLat = lat * radians
  const xScale = earthRadius * Math.cos(referenceLat) * radians
  const yScale = earthRadius * radians
  const ax = (lonA - lon) * xScale
  const ay = (latA - lat) * yScale
  const bx = (lonB - lon) * xScale
  const by = (latB - lat) * yScale
  const dx = bx - ax
  const dy = by - ay
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared))
  const closestX = ax + t * dx
  const closestY = ay + t * dy
  return Math.sqrt(closestX * closestX + closestY * closestY)
}

function nearestEdge(point, geometry) {
  let nearest = {
    distanceMetres: Infinity,
    componentIndex: null,
    ringIndex: null,
    ringRole: null,
  }
  for (let componentIndex = 0; componentIndex < geometry.coordinates.length; componentIndex += 1) {
    const polygon = geometry.coordinates[componentIndex]
    for (let ringIndex = 0; ringIndex < polygon.length; ringIndex += 1) {
      const ring = polygon[ringIndex]
      for (let index = 1; index < ring.length; index += 1) {
        const distanceMetres = pointToSegmentMetres(point, ring[index - 1], ring[index])
        if (distanceMetres < nearest.distanceMetres) {
          nearest = {
            distanceMetres,
            componentIndex,
            ringIndex,
            ringRole: ringIndex === 0 ? 'outer' : 'hole',
          }
        }
      }
    }
  }
  return { ...nearest, distanceMetres: round(nearest.distanceMetres, 1) }
}

function expandedBbox(bbox, metres) {
  const middleLat = (bbox[1] + bbox[3]) / 2
  const latitudeDelta = metres / 111_320
  const longitudeDelta = metres / (111_320 * Math.cos((middleLat * Math.PI) / 180))
  return [bbox[0] - longitudeDelta, bbox[1] - latitudeDelta, bbox[2] + longitudeDelta, bbox[3] + latitudeDelta]
}

function coordinateInBbox([lon, lat], bbox) {
  return lon >= bbox[0] && lon <= bbox[2] && lat >= bbox[1] && lat <= bbox[3]
}

function makeQuery(bbox) {
  const [west, south, east, north] = bbox
  return [
    '[out:json][timeout:180];',
    `nwr[~"^(name|name:th|name:en)$"~"."][~"^(${RELEVANT_KEY_REGEX})$"~"."](${south.toFixed(6)},${west.toFixed(6)},${north.toFixed(6)},${east.toFixed(6)});`,
    'out center tags;',
  ].join('\n')
}

function buildQueryPlan(inventory) {
  let globalBbox = [Infinity, Infinity, -Infinity, -Infinity]
  for (const row of inventory.rows) {
    const bbox = row.boundary.bboxWSEN
    globalBbox[0] = Math.min(globalBbox[0], bbox[0])
    globalBbox[1] = Math.min(globalBbox[1], bbox[1])
    globalBbox[2] = Math.max(globalBbox[2], bbox[2])
    globalBbox[3] = Math.max(globalBbox[3], bbox[3])
  }
  globalBbox = [
    globalBbox[0] - GLOBAL_QUERY_PADDING_DEGREES,
    globalBbox[1] - GLOBAL_QUERY_PADDING_DEGREES,
    globalBbox[2] + GLOBAL_QUERY_PADDING_DEGREES,
    globalBbox[3] + GLOBAL_QUERY_PADDING_DEGREES,
  ]

  const width = (globalBbox[2] - globalBbox[0]) / GRID_COLUMNS
  const height = (globalBbox[3] - globalBbox[1]) / GRID_ROWS
  const tiles = []
  for (let rowIndex = 0; rowIndex < GRID_ROWS; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < GRID_COLUMNS; columnIndex += 1) {
      const tileNumber = rowIndex * GRID_COLUMNS + columnIndex + 1
      const bbox = [
        globalBbox[0] + columnIndex * width,
        globalBbox[1] + rowIndex * height,
        globalBbox[0] + (columnIndex + 1) * width,
        globalBbox[1] + (rowIndex + 1) * height,
      ]
      const query = makeQuery(bbox)
      tiles.push({
        tileId: `tile-${String(tileNumber).padStart(2, '0')}`,
        bboxWSEN: bbox.map((value) => round(value, 6)),
        query,
        querySha256: sha256Bytes(query),
        rawPath: relativeToRepo(path.join(RAW_ROOT, `tile-${String(tileNumber).padStart(2, '0')}.json`)),
      })
    }
  }

  return {
    schemaVersion: 'citywiki-geometry-poi-overpass-query-plan-v1',
    releaseId: RELEASE_ID,
    generatedAt: GENERATED_DATE,
    sourceMarker: SOURCE_MARKER,
    usePolicy: {
      purpose: 'Named map-feature discovery and keyword expansion only.',
      maySupportPublicClaimDirectly: false,
      canonicalReopenRequired: true,
      boundaryAuthorityInferenceAllowed: false,
    },
    source: {
      dataset: 'OpenStreetMap',
      provider: 'OpenStreetMap contributors',
      retrievalInterface: 'Overpass API',
      endpoints: OVERPASS_ENDPOINTS,
      license: OSM_LICENSE,
      attributionUrl: OSM_ATTRIBUTION_URL,
    },
    inventoryPath: relativeToRepo(INVENTORY_PATH),
    promotedBoundaryRoot: relativeToRepo(BOUNDARY_ROOT),
    globalBboxWSEN: globalBbox.map((value) => round(value, 6)),
    globalPaddingDegrees: GLOBAL_QUERY_PADDING_DEGREES,
    nearEdgeThresholdMetres: NEAR_EDGE_METRES,
    grid: { columns: GRID_COLUMNS, rows: GRID_ROWS, tileCount: tiles.length },
    selectorPolicy: {
      namedFeaturesOnly: true,
      relevantTagKeys: RELEVANT_KEY_REGEX.split('|'),
      outputMode: 'center_and_tags',
      warning: 'Way/relation coordinates are Overpass-computed centres, not whole-feature containment.',
    },
    tiles,
  }
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function fetchTiles(queryPlan, refresh, selectedTileIds) {
  fs.mkdirSync(RAW_ROOT, { recursive: true })
  const retrievalRows = []
  for (const tile of queryPlan.tiles) {
    const rawPath = path.join(REPO_ROOT, tile.rawPath)
    const shouldRefresh = refresh && (selectedTileIds.size === 0 || selectedTileIds.has(tile.tileId))
    if (!shouldRefresh && fs.existsSync(rawPath)) {
      const cached = readJson(rawPath)
      retrievalRows.push({
        tileId: tile.tileId,
        status: 'reused_existing_snapshot',
        rawPath: tile.rawPath,
        elementCount: Array.isArray(cached.elements) ? cached.elements.length : null,
        sha256: sha256File(rawPath),
        osmBaseTimestamp: cached.osm3s?.timestamp_osm_base ?? null,
        endpoint: cached._citywikiRetrieval?.endpoint ?? null,
        retrievedAt: cached._citywikiRetrieval?.retrievedAt ?? null,
      })
      continue
    }

    let lastError = null
    let saved = false
    for (let attempt = 1; attempt <= 2 && !saved; attempt += 1) {
      for (const endpoint of OVERPASS_ENDPOINTS) {
        try {
          const response = await fetchWithTimeout(
            endpoint,
            {
              method: 'POST',
              headers: {
                'content-type': 'application/x-www-form-urlencoded;charset=UTF-8',
                'user-agent': 'CityWiki-evidence-discovery/1.0 (internal research; OSM attribution retained)',
              },
              body: new URLSearchParams({ data: tile.query }),
            },
            240_000,
          )
          if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 500)}`)
          const payload = await response.json()
          const osmBaseTimestamp = payload.osm3s?.timestamp_osm_base ?? null
          const osmBaseAgeDays = Number.isFinite(Date.parse(osmBaseTimestamp ?? ''))
            ? (Date.now() - Date.parse(osmBaseTimestamp)) / 86_400_000
            : Infinity
          if (osmBaseAgeDays > MAX_REFRESHED_OSM_BASE_AGE_DAYS) {
            throw new Error(
              `OSM base timestamp ${osmBaseTimestamp ?? 'missing'} is ${round(osmBaseAgeDays, 1)} days old; refreshed snapshots must be <= ${MAX_REFRESHED_OSM_BASE_AGE_DAYS} days old`,
            )
          }
          payload._citywikiRetrieval = {
            sourceMarker: SOURCE_MARKER,
            endpoint,
            retrievedAt: new Date().toISOString(),
            tileId: tile.tileId,
            querySha256: tile.querySha256,
            attempt,
            osmBaseAgeDaysAtRetrieval: round(osmBaseAgeDays, 3),
            rawSnapshotMaySupportPublicClaimDirectly: false,
          }
          writeJson(rawPath, payload)
          retrievalRows.push({
            tileId: tile.tileId,
            status: 'fetched',
            rawPath: tile.rawPath,
            elementCount: Array.isArray(payload.elements) ? payload.elements.length : null,
            sha256: sha256File(rawPath),
            osmBaseTimestamp: payload.osm3s?.timestamp_osm_base ?? null,
            endpoint,
            attempt,
            retrievedAt: payload._citywikiRetrieval.retrievedAt,
          })
          saved = true
          break
        } catch (error) {
          lastError = `${error.name}: ${error.message}`
        }
      }
    }
    if (!saved) throw new Error(`Unable to fetch ${tile.tileId}: ${lastError}`)
  }

  writeJson(path.join(OUTPUT_ROOT, 'retrieval-report.json'), {
    schemaVersion: 'citywiki-geometry-poi-retrieval-report-v1',
    releaseId: RELEASE_ID,
    generatedAt: new Date().toISOString(),
    sourceMarker: SOURCE_MARKER,
    tiles: retrievalRows,
  })
}

function retainTags(tags = {}) {
  return Object.fromEntries(
    Object.entries(tags)
      .filter(([key, value]) => RETAINED_TAG_KEYS.has(key) && typeof value === 'string' && value.trim())
      .sort(([left], [right]) => left.localeCompare(right)),
  )
}

function splitTagValues(value) {
  if (typeof value !== 'string') return []
  return value
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
}

function uniqueStrings(values) {
  const seen = new Set()
  const output = []
  for (const value of values) {
    if (typeof value !== 'string') continue
    const normalized = value.trim().replace(/\s+/g, ' ')
    if (!normalized) continue
    const key = normalized.toLocaleLowerCase('th')
    if (seen.has(key)) continue
    seen.add(key)
    output.push(normalized)
  }
  return output
}

function categoryForTags(tags) {
  const amenity = tags.amenity
  const tourism = tags.tourism
  const shop = tags.shop
  if (tags.waterway) return { group: 'waterway', detail: tags.waterway }
  if (tags.highway) return { group: 'road_or_path', detail: tags.highway }
  if (tags.railway || tags.public_transport) {
    return { group: 'public_transport', detail: tags.railway ?? tags.public_transport }
  }
  if (['marketplace'].includes(amenity) || ['mall', 'department_store', 'supermarket', 'convenience'].includes(shop)) {
    return { group: 'market_or_retail', detail: amenity ?? shop }
  }
  if (['restaurant', 'cafe', 'food_court', 'fast_food', 'bar', 'pub', 'ice_cream'].includes(amenity)) {
    return { group: 'food_and_drink', detail: amenity }
  }
  if (
    ['school', 'college', 'university', 'library', 'hospital', 'clinic', 'place_of_worship', 'community_centre', 'townhall', 'police', 'fire_station', 'post_office', 'courthouse', 'social_facility'].includes(amenity) ||
    ['government', 'diplomatic', 'educational_institution', 'research', 'ngo', 'association', 'foundation', 'religion'].includes(tags.office) ||
    tags.healthcare
  ) {
    return { group: 'institution', detail: amenity ?? tags.office ?? tags.healthcare }
  }
  if (tags.historic || ['museum', 'gallery', 'artwork', 'attraction'].includes(tourism)) {
    return { group: 'culture_or_heritage', detail: tags.historic ?? tourism }
  }
  if (['hotel', 'hostel', 'guest_house', 'motel', 'apartment'].includes(tourism)) {
    return { group: 'accommodation', detail: tourism }
  }
  if (tags.leisure || tags.sport || ['park', 'garden', 'nature_reserve'].includes(tags.leisure)) {
    return { group: 'park_or_recreation', detail: tags.leisure ?? tags.sport }
  }
  if (shop) return { group: 'shop_or_service', detail: shop }
  if (tags.office) return { group: 'office_or_business', detail: tags.office }
  if (tourism) return { group: 'tourism', detail: tourism }
  if (tags.place) return { group: 'named_place', detail: tags.place }
  if (tags.natural) return { group: 'natural_feature', detail: tags.natural }
  if (tags.man_made) return { group: 'infrastructure', detail: tags.man_made }
  if (tags.building) return { group: 'named_building', detail: tags.building }
  if (tags.landuse) return { group: 'landuse', detail: tags.landuse }
  return { group: 'other_named_feature', detail: null }
}

function keywordSeedsForTags(tags, category) {
  const names = NAME_TAG_KEYS.flatMap((key) => splitTagValues(tags[key]))
  const operators = ['operator', 'operator:th', 'operator:en', 'brand', 'brand:th', 'brand:en'].flatMap((key) =>
    splitTagValues(tags[key]),
  )
  const addressParts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:subdistrict'],
    tags['addr:district'],
    tags['addr:city'],
    tags['addr:postcode'],
  ].filter(Boolean)
  const categoryTerms = [
    category.group,
    category.detail,
    tags.cuisine,
    tags.religion,
    tags.denomination,
    tags.network,
    tags.ref,
  ].flatMap(splitTagValues)
  const descriptionTerms = [tags.description, tags['description:th'], tags['description:en']].filter(Boolean)
  return uniqueStrings([
    ...names,
    ...operators,
    addressParts.join(' '),
    ...addressParts,
    ...categoryTerms,
    ...descriptionTerms,
  ]).slice(0, 30)
}

function candidateCoordinate(element) {
  if (Number.isFinite(element.lon) && Number.isFinite(element.lat)) {
    return { lon: element.lon, lat: element.lat, semantics: 'osm_node_coordinate' }
  }
  if (Number.isFinite(element.center?.lon) && Number.isFinite(element.center?.lat)) {
    return { lon: element.center.lon, lat: element.center.lat, semantics: 'overpass_computed_feature_centre' }
  }
  return null
}

function candidateScore(candidate, locale) {
  const groupScores = {
    waterway: 95,
    institution: 92,
    public_transport: 90,
    market_or_retail: 88,
    culture_or_heritage: 86,
    road_or_path: 82,
    park_or_recreation: 80,
    named_place: 78,
    infrastructure: 72,
    tourism: 68,
    accommodation: 62,
    natural_feature: 60,
    food_and_drink: 58,
    shop_or_service: 52,
    named_building: 50,
    office_or_business: 44,
    landuse: 48,
    other_named_feature: 40,
  }
  let score = groupScores[candidate.category.group] ?? 40
  if (candidate.tags.operator || candidate.tags['operator:th'] || candidate.tags['operator:en']) score += 6
  if (candidate.tags.wikidata || candidate.tags.wikipedia) score += 5
  if (candidate.tags.website || candidate.tags['contact:website']) score += 4
  if (candidate.tags['addr:street'] || candidate.tags['addr:subdistrict']) score += 3
  if (candidate.spatial.containmentRelation === 'inside_polygon') score += 8
  if (candidate.spatial.containmentRelation === 'on_outer_boundary_edge') score += 5
  if (candidate.spatial.containmentRelation === 'outside_near_edge') score -= Math.min(12, candidate.spatial.nearestEdge.distanceMetres / 25)

  const localeTerms = uniqueStrings([
    locale.names.th,
    locale.names.en,
    ...(locale.names.aliases ?? []).map((alias) => alias.value),
  ]).map((value) => value.toLocaleLowerCase('th').replace(/[\s\-–—_]/g, ''))
  const candidateTerms = candidate.keywordSeeds.map((value) =>
    value.toLocaleLowerCase('th').replace(/[\s\-–—_]/g, ''),
  )
  if (localeTerms.some((localeTerm) => localeTerm.length >= 4 && candidateTerms.some((candidateTerm) => candidateTerm.includes(localeTerm)))) {
    score += 20
  }
  return round(score, 1)
}

function normalizeElement(element, rawSource) {
  const coordinate = candidateCoordinate(element)
  if (!coordinate) return null
  const tags = retainTags(element.tags)
  const category = categoryForTags(tags)
  const keywordSeeds = keywordSeedsForTags(tags, category)
  const displayName = tags['name:th'] ?? tags.name ?? tags['name:en'] ?? keywordSeeds[0] ?? null
  if (!displayName) return null
  return {
    candidateId: `osm:${element.type}/${element.id}`,
    osmElement: { type: element.type, id: element.id },
    displayName,
    names: Object.fromEntries(
      NAME_TAG_KEYS.filter((key) => tags[key]).map((key) => [key, tags[key]]),
    ),
    category,
    coordinates: { lon: round(coordinate.lon, 7), lat: round(coordinate.lat, 7) },
    positionSemantics: coordinate.semantics,
    tags,
    keywordSeeds,
    discoveryStatus: SOURCE_MARKER,
    claimUse: {
      maySupportPublicClaimDirectly: false,
      canonicalSourceReopenRequired: true,
      mapPresenceDoesNotEstablishCurrentOperationAccessIdentityOrBoundary: true,
    },
    provenance: {
      mapSource: 'OpenStreetMap',
      provider: 'OpenStreetMap contributors',
      elementUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
      retrievalInterface: 'Overpass API',
      rawSnapshotPaths: [rawSource.rawPath],
      querySha256s: [rawSource.querySha256],
      endpoints: [rawSource.endpoint].filter(Boolean),
      osmBaseTimestamps: [rawSource.osmBaseTimestamp].filter(Boolean),
      retrievedAts: [rawSource.retrievedAt].filter(Boolean),
      selectedSnapshot: {
        rawPath: rawSource.rawPath,
        querySha256: rawSource.querySha256,
        endpoint: rawSource.endpoint,
        osmBaseTimestamp: rawSource.osmBaseTimestamp,
        retrievedAt: rawSource.retrievedAt,
      },
      license: OSM_LICENSE,
      attributionUrl: OSM_ATTRIBUTION_URL,
    },
  }
}

function mergeCandidate(existing, incoming, resolvedConflicts, unresolvedConflicts) {
  const coordinateDifference = Math.max(
    Math.abs(existing.coordinates.lon - incoming.coordinates.lon),
    Math.abs(existing.coordinates.lat - incoming.coordinates.lat),
  )
  const existingTimestamp = Date.parse(existing.provenance.selectedSnapshot.osmBaseTimestamp ?? '')
  const incomingTimestamp = Date.parse(incoming.provenance.selectedSnapshot.osmBaseTimestamp ?? '')
  const timestampsComparable = Number.isFinite(existingTimestamp) && Number.isFinite(incomingTimestamp)
  if (coordinateDifference > 1e-7) {
    const conflict = {
      candidateId: existing.candidateId,
      issue: 'coordinate_difference_across_temporal_snapshots',
      coordinates: [existing.coordinates, incoming.coordinates],
      osmBaseTimestamps: [
        existing.provenance.selectedSnapshot.osmBaseTimestamp,
        incoming.provenance.selectedSnapshot.osmBaseTimestamp,
      ],
    }
    if (timestampsComparable && existingTimestamp !== incomingTimestamp) {
      resolvedConflicts.push({
        ...conflict,
        resolution: 'select_newest_osm_base_timestamp',
        selectedOsmBaseTimestamp: new Date(Math.max(existingTimestamp, incomingTimestamp)).toISOString(),
      })
    } else {
      unresolvedConflicts.push({
        ...conflict,
        resolution: 'unresolved_equal_or_missing_base_timestamp',
      })
    }
  }
  let preferred
  if (timestampsComparable && existingTimestamp !== incomingTimestamp) {
    preferred = incomingTimestamp > existingTimestamp ? incoming : existing
  } else {
    preferred = Object.keys(incoming.tags).length > Object.keys(existing.tags).length ? incoming : existing
  }
  const other = preferred === incoming ? existing : incoming
  preferred.provenance.rawSnapshotPaths = uniqueStrings([
    ...preferred.provenance.rawSnapshotPaths,
    ...other.provenance.rawSnapshotPaths,
  ])
  preferred.provenance.querySha256s = uniqueStrings([
    ...preferred.provenance.querySha256s,
    ...other.provenance.querySha256s,
  ])
  preferred.provenance.endpoints = uniqueStrings([
    ...preferred.provenance.endpoints,
    ...other.provenance.endpoints,
  ])
  preferred.provenance.osmBaseTimestamps = uniqueStrings([
    ...preferred.provenance.osmBaseTimestamps,
    ...other.provenance.osmBaseTimestamps,
  ])
  preferred.provenance.retrievedAts = uniqueStrings([
    ...preferred.provenance.retrievedAts,
    ...other.provenance.retrievedAts,
  ])
  return preferred
}

function loadCandidatePool(queryPlan) {
  const candidatesById = new Map()
  const resolvedConflicts = []
  const unresolvedConflicts = []
  const rawStats = []
  for (const tile of queryPlan.tiles) {
    const rawPath = path.join(REPO_ROOT, tile.rawPath)
    if (!fs.existsSync(rawPath)) throw new Error(`Missing raw snapshot: ${tile.rawPath}`)
    const raw = readJson(rawPath)
    if (raw._citywikiRetrieval?.querySha256 !== tile.querySha256) {
      throw new Error(`Query checksum mismatch for ${tile.tileId}`)
    }
    const rawSource = {
      rawPath: tile.rawPath,
      querySha256: tile.querySha256,
      endpoint: raw._citywikiRetrieval?.endpoint ?? null,
      retrievedAt: raw._citywikiRetrieval?.retrievedAt ?? null,
      osmBaseTimestamp: raw.osm3s?.timestamp_osm_base ?? null,
    }
    let usable = 0
    for (const element of raw.elements ?? []) {
      const candidate = normalizeElement(element, rawSource)
      if (!candidate) continue
      usable += 1
      const existing = candidatesById.get(candidate.candidateId)
      candidatesById.set(
        candidate.candidateId,
        existing ? mergeCandidate(existing, candidate, resolvedConflicts, unresolvedConflicts) : candidate,
      )
    }
    rawStats.push({
      tileId: tile.tileId,
      rawPath: tile.rawPath,
      rawElementCount: raw.elements?.length ?? 0,
      usableElementCount: usable,
      osmBaseTimestamp: rawSource.osmBaseTimestamp,
      retrievedAt: rawSource.retrievedAt,
      sha256: sha256File(rawPath),
    })
  }
  return { candidates: [...candidatesById.values()], resolvedConflicts, unresolvedConflicts, rawStats }
}

function boundaryDescriptor(row, feature, filePath) {
  const shape = geometryShape(feature.geometry)
  return {
    path: relativeToRepo(filePath),
    sha256: sha256File(filePath),
    inventorySha256: row.boundary.sha256,
    sourceReleaseId: feature.properties?.source_release_id ?? null,
    geometryId: feature.properties?.geometry_id ?? null,
    geometryType: feature.geometry.type,
    bboxWSEN: bboxForGeometry(feature.geometry).map((value) => round(value, 6)),
    components: shape.componentCount,
    rings: shape.ringCount,
    holes: shape.holeCount,
    coordinateCount: shape.coordinateCount,
    registryStatus: row.boundary.status,
    topologyPassed: row.boundary.topologyPassed,
    allowedUses: ['discovery_candidate_filtering', 'containment_relation_for_discovery'],
    disallowedMeanings: [
      'administrative_boundary',
      'cadastral_boundary',
      'legal_boundary',
      'community_consensus_boundary',
      'proof_of_place_identity_or_public_access',
    ],
    authorityInferenceAllowed: false,
  }
}

function attachSpatial(candidate, classification, nearest) {
  const containmentRelation =
    classification.relation === 'outside_polygon' ? 'outside_near_edge' : classification.relation
  return {
    ...candidate,
    spatial: {
      containmentRelation,
      componentIndex: classification.componentIndex,
      ringIndex: classification.ringIndex,
      nearestEdge: nearest,
      relationAppliesTo: candidate.positionSemantics,
      wholeFeatureContainmentEstablished: candidate.positionSemantics === 'osm_node_coordinate',
    },
  }
}

function countBy(values, accessor) {
  const counts = {}
  for (const value of values) {
    const key = accessor(value)
    counts[key] = (counts[key] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([left], [right]) => left.localeCompare(right)))
}

function topCandidates(candidates, limit = 12) {
  const sorted = [...candidates].sort(
    (left, right) => right.discoveryPriorityScore - left.discoveryPriorityScore || left.displayName.localeCompare(right.displayName, 'th'),
  )
  const groups = new Map()
  for (const candidate of sorted) {
    const normalizedName = candidate.displayName.toLocaleLowerCase('th').replace(/[\s\-–—_]/g, '')
    const key = `${normalizedName}|${candidate.category.group}`
    const group = groups.get(key) ?? []
    group.push(candidate)
    groups.set(key, group)
  }
  const selected = []
  const seen = new Set()
  for (const candidate of sorted) {
    const normalizedName = candidate.displayName.toLocaleLowerCase('th').replace(/[\s\-–—_]/g, '')
    const key = `${normalizedName}|${candidate.category.group}`
    if (seen.has(key)) continue
    seen.add(key)
    selected.push({ candidate, sameNameCandidates: groups.get(key) })
    if (selected.length >= limit) break
  }
  return selected.map(({ candidate, sameNameCandidates }) => ({
      candidateId: candidate.candidateId,
      sameNameCandidateCount: sameNameCandidates.length,
      sameNameCandidateIds: sameNameCandidates.slice(0, 20).map((row) => row.candidateId),
      displayName: candidate.displayName,
      category: candidate.category,
      coordinates: candidate.coordinates,
      containmentRelation: candidate.spatial.containmentRelation,
      nearestEdgeMetres: candidate.spatial.nearestEdge.distanceMetres,
      discoveryPriorityScore: candidate.discoveryPriorityScore,
      keywordSeeds: candidate.keywordSeeds.slice(0, 12),
      elementUrl: candidate.provenance.elementUrl,
      discoveryStatus: SOURCE_MARKER,
    }))
}

function c12ReceiptAttempt(localeSummary, localeIndex) {
  const retained = [
    ...localeIndex.containedCandidates,
    ...localeIndex.nearEdgeSpillovers,
    ...localeIndex.holeExcludedCandidates,
  ]
  const leadIds = localeSummary.topDiscoveryLeads.map((row) => row.candidateId)
  const mandatoryRelationRows = [
    localeIndex.containedCandidates[0],
    [...localeIndex.nearEdgeSpillovers].sort(
      (left, right) => left.spatial.nearestEdge.distanceMetres - right.spatial.nearestEdge.distanceMetres,
    )[0],
    localeIndex.holeExcludedCandidates[0],
  ].filter(Boolean)
  const selectedIds = uniqueStrings([...leadIds, ...mandatoryRelationRows.map((row) => row.candidateId)]).slice(0, 15)
  const byId = new Map(retained.map((row) => [row.candidateId, row]))
  const selected = selectedIds.map((candidateId) => byId.get(candidateId)).filter(Boolean)
  const indexSha256 = localeSummary.localeIndexSha256
  return {
    localeId: localeSummary.localeId,
    localeIndexPath: localeSummary.localeIndexPath,
    localeIndexSha256: indexSha256,
    attempt: {
      attemptedAt: GENERATED_DATE,
      executedAt: GENERATED_DATE,
      query: `OpenStreetMap Overpass geometry-ring POI discovery for ${localeSummary.names.th} / ${localeSummary.names.en}; exact MultiPolygon containment, holes/components and 300m near-edge spillover; locale-index SHA-256 ${indexSha256}`,
      channel: 'map_platform',
      platform: 'OpenStreetMap via Overpass API',
      accessOutcome: 'opened_results',
      receiptOrigin: `fresh_targeted_research_${GENERATED_DATE}`,
      resultRecords: selected.map((candidate, index) => ({
        resultId: `${localeSummary.slug}-geometry-poi-result-${String(index + 1).padStart(2, '0')}`,
        resultUrl: candidate.provenance.elementUrl,
        finalUrl: candidate.provenance.elementUrl,
        disposition: 'rejected_unverifiable_claim',
        rejectionReason: 'OpenStreetMap presence, tags and representative-point relation are discovery-only and cannot establish entity identity, current operation, access, route, safety, hours, community consensus or a public CityWiki claim.',
        candidateIds: [],
        claimIds: [],
        createdCandidateIds: [],
        createdClaimIds: [],
        title: candidate.displayName,
        publisher: 'OpenStreetMap contributors',
        evidenceLocator: `${candidate.candidateId}; representative coordinate ${candidate.coordinates.lat},${candidate.coordinates.lon}; relation ${candidate.spatial.containmentRelation}; nearest edge ${candidate.spatial.nearestEdge.distanceMetres} m; full row in ${localeSummary.localeIndexPath}`,
        discoveryCandidateId: candidate.candidateId,
        keywordSeeds: candidate.keywordSeeds.slice(0, 15),
        spatial: candidate.spatial,
        discoveryStatus: SOURCE_MARKER,
        receiptOrigin: `fresh_targeted_research_${GENERATED_DATE}`,
        verifiedAt: GENERATED_DATE,
      })),
      outcome: `Geometry-ring POI discovery opened ${selected.length} exact OSM element records after bbox enumeration and exact representative-point MultiPolygon classification. Names, operators, addresses and categories were retained only as follow-up keyword seeds; zero source, claim, public anchor, route, hour or access fact was promoted. Full locale index: ${localeSummary.localeIndexPath}`,
    },
  }
}

function buildLocaleIndex(row, feature, boundary, candidatePool) {
  const localBbox = expandedBbox(boundary.bboxWSEN, NEAR_EDGE_METRES + 5)
  const containedCandidates = []
  const nearEdgeSpillovers = []
  const holeExcludedCandidates = []
  for (const candidate of candidatePool) {
    const point = [candidate.coordinates.lon, candidate.coordinates.lat]
    if (!coordinateInBbox(point, localBbox)) continue
    const classification = classifyPointInMultiPolygon(point, feature.geometry)
    const nearest = nearestEdge(point, feature.geometry)
    if (classification.relation === 'inside_polygon' || classification.relation === 'on_outer_boundary_edge') {
      const attached = attachSpatial(candidate, classification, nearest)
      attached.discoveryPriorityScore = candidateScore(attached, row)
      containedCandidates.push(attached)
      continue
    }
    if (
      classification.relation === 'inside_hole_excluded' ||
      classification.relation === 'on_hole_boundary_edge_excluded'
    ) {
      const attached = attachSpatial(candidate, classification, nearest)
      attached.discoveryPriorityScore = candidateScore(attached, row)
      holeExcludedCandidates.push(attached)
      continue
    }
    if (nearest.distanceMetres <= NEAR_EDGE_METRES) {
      const attached = attachSpatial(candidate, classification, nearest)
      attached.discoveryPriorityScore = candidateScore(attached, row)
      nearEdgeSpillovers.push(attached)
    }
  }

  const sortCandidates = (values) => values.sort(
    (left, right) => right.discoveryPriorityScore - left.discoveryPriorityScore || left.candidateId.localeCompare(right.candidateId),
  )
  sortCandidates(containedCandidates)
  sortCandidates(nearEdgeSpillovers)
  sortCandidates(holeExcludedCandidates)

  const allRetained = [...containedCandidates, ...nearEdgeSpillovers, ...holeExcludedCandidates]
  const aggregateKeywords = uniqueStrings(allRetained.flatMap((candidate) => candidate.keywordSeeds)).slice(0, 80)
  return {
    schemaVersion: 'citywiki-geometry-ring-poi-discovery-locale-v1',
    releaseId: RELEASE_ID,
    generatedAt: GENERATED_DATE,
    locale: {
      rank: row.rank,
      localeId: row.localeId,
      slug: row.slug,
      names: row.names,
      priorityCohort: PRIORITY_COHORTS.get(row.localeId) ?? null,
    },
    status: {
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      discoveryStatus: SOURCE_MARKER,
      mapRowsMaySupportPublicClaimsDirectly: false,
      canonicalSourceReopenRequired: true,
    },
    boundaryUse: boundary,
    method: {
      candidateEnumeration: 'Named OSM elements carrying at least one relevant map tag, queried by tiled bbox.',
      pointClassification: 'Exact ray-cast point-in-MultiPolygon with explicit outer rings, holes and components.',
      distanceMethod: 'Local equirectangular point-to-segment distance across every outer and hole ring.',
      nearEdgeThresholdMetres: NEAR_EDGE_METRES,
      representativeCoordinateWarning: 'Way/relation rows use Overpass-computed centres; whole-feature intersection or containment is not established.',
    },
    counts: {
      contained: containedCandidates.length,
      nearEdgeSpillovers: nearEdgeSpillovers.length,
      holeExcluded: holeExcludedCandidates.length,
      retainedTotal: allRetained.length,
      byCategory: countBy(allRetained, (candidate) => candidate.category.group),
      byPositionSemantics: countBy(allRetained, (candidate) => candidate.positionSemantics),
    },
    keywordSeeds: aggregateKeywords,
    containedCandidates,
    nearEdgeSpillovers,
    holeExcludedCandidates,
  }
}

function qaLocale(localeIndex, boundaryFeature) {
  const issues = []
  const candidateArrays = [
    ['containedCandidates', localeIndex.containedCandidates],
    ['nearEdgeSpillovers', localeIndex.nearEdgeSpillovers],
    ['holeExcludedCandidates', localeIndex.holeExcludedCandidates],
  ]
  const allIds = []
  for (const [arrayName, candidates] of candidateArrays) {
    for (const candidate of candidates) {
      allIds.push(candidate.candidateId)
      if (candidate.discoveryStatus !== SOURCE_MARKER) {
        issues.push({ severity: 'P0', issue: 'missing_discovery_only_marker', arrayName, candidateId: candidate.candidateId })
      }
      const point = [candidate.coordinates.lon, candidate.coordinates.lat]
      const recomputed = classifyPointInMultiPolygon(point, boundaryFeature.geometry)
      const relation = candidate.spatial.containmentRelation
      if (arrayName === 'containedCandidates' && !['inside_polygon', 'on_outer_boundary_edge'].includes(recomputed.relation)) {
        issues.push({ severity: 'P0', issue: 'contained_candidate_leakage', candidateId: candidate.candidateId, recomputed })
      }
      if (arrayName === 'nearEdgeSpillovers') {
        if (recomputed.relation !== 'outside_polygon') {
          issues.push({ severity: 'P0', issue: 'spillover_is_not_outside', candidateId: candidate.candidateId, recomputed })
        }
        if (candidate.spatial.nearestEdge.distanceMetres > NEAR_EDGE_METRES) {
          issues.push({ severity: 'P0', issue: 'spillover_exceeds_threshold', candidateId: candidate.candidateId })
        }
        if (relation !== 'outside_near_edge') {
          issues.push({ severity: 'P0', issue: 'spillover_relation_mismatch', candidateId: candidate.candidateId, relation })
        }
      }
      if (
        arrayName === 'holeExcludedCandidates' &&
        !['inside_hole_excluded', 'on_hole_boundary_edge_excluded'].includes(recomputed.relation)
      ) {
        issues.push({ severity: 'P0', issue: 'hole_exclusion_mismatch', candidateId: candidate.candidateId, recomputed })
      }
      if (candidate.positionSemantics === 'overpass_computed_feature_centre' && candidate.spatial.wholeFeatureContainmentEstablished) {
        issues.push({ severity: 'P0', issue: 'whole_feature_containment_overclaim', candidateId: candidate.candidateId })
      }
    }
  }
  const duplicateIds = [...new Set(allIds.filter((id, index) => allIds.indexOf(id) !== index))]
  if (duplicateIds.length) issues.push({ severity: 'P0', issue: 'duplicate_candidate_ids_within_locale', duplicateIds })
  if (localeIndex.boundaryUse.authorityInferenceAllowed !== false) {
    issues.push({ severity: 'P0', issue: 'boundary_authority_inference_not_disabled' })
  }
  return { issues, duplicateIds }
}

function syntheticGeometryTests() {
  const geometry = {
    type: 'MultiPolygon',
    coordinates: [
      [
        [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]],
        [[1, 1], [2, 1], [2, 2], [1, 2], [1, 1]],
      ],
      [[[10, 10], [11, 10], [11, 11], [10, 11], [10, 10]]],
    ],
  }
  const cases = [
    { point: [3, 3], expected: 'inside_polygon' },
    { point: [1.5, 1.5], expected: 'inside_hole_excluded' },
    { point: [1, 1.5], expected: 'on_hole_boundary_edge_excluded' },
    { point: [0, 2], expected: 'on_outer_boundary_edge' },
    { point: [10.5, 10.5], expected: 'inside_polygon' },
    { point: [8, 8], expected: 'outside_polygon' },
  ]
  return cases.map((testCase) => {
    const actual = classifyPointInMultiPolygon(testCase.point, geometry).relation
    return { ...testCase, actual, passed: actual === testCase.expected }
  })
}

function buildOutputs(inventory, queryPlan) {
  const { candidates, resolvedConflicts, unresolvedConflicts, rawStats } = loadCandidatePool(queryPlan)
  const boundaryRows = []
  const localeSummaries = []
  const priorityRows = []
  const allIssues = []
  let totalComponents = 0
  let totalHoles = 0
  let totalRings = 0

  fs.mkdirSync(LOCALE_ROOT, { recursive: true })
  fs.mkdirSync(QA_ROOT, { recursive: true })
  for (const row of inventory.rows) {
    const boundaryPath = path.join(BOUNDARY_ROOT, `${row.localeId}.geojson`)
    if (!fs.existsSync(boundaryPath)) {
      allIssues.push({ severity: 'P0', localeId: row.localeId, issue: 'missing_promoted_boundary' })
      continue
    }
    const boundaryFeature = readJson(boundaryPath)
    if (boundaryFeature.type !== 'Feature' || boundaryFeature.geometry?.type !== 'MultiPolygon') {
      allIssues.push({ severity: 'P0', localeId: row.localeId, issue: 'invalid_boundary_geojson_type' })
      continue
    }
    const boundary = boundaryDescriptor(row, boundaryFeature, boundaryPath)
    totalComponents += boundary.components
    totalHoles += boundary.holes
    totalRings += boundary.rings
    if (boundary.sha256 !== row.boundary.sha256) {
      allIssues.push({
        severity: 'P0',
        localeId: row.localeId,
        issue: 'promoted_boundary_checksum_differs_from_inventory',
        expected: row.boundary.sha256,
        actual: boundary.sha256,
      })
    }
    const localeIndex = buildLocaleIndex(row, boundaryFeature, boundary, candidates)
    const localeQa = qaLocale(localeIndex, boundaryFeature)
    allIssues.push(...localeQa.issues.map((issue) => ({ localeId: row.localeId, ...issue })))
    const outputPath = path.join(LOCALE_ROOT, `${row.localeId}.json`)
    writeJson(outputPath, localeIndex)

    const retained = [
      ...localeIndex.containedCandidates,
      ...localeIndex.nearEdgeSpillovers,
      ...localeIndex.holeExcludedCandidates,
    ]
    const localeSummary = {
      rank: row.rank,
      localeId: row.localeId,
      slug: row.slug,
      names: { th: row.names.th, en: row.names.en },
      priorityCohort: PRIORITY_COHORTS.get(row.localeId) ?? null,
      boundary: {
        sha256: boundary.sha256,
        components: boundary.components,
        rings: boundary.rings,
        holes: boundary.holes,
        registryStatus: boundary.registryStatus,
      },
      counts: localeIndex.counts,
      topDiscoveryLeads: topCandidates(retained),
      keywordSeeds: localeIndex.keywordSeeds.slice(0, 40),
      localeIndexPath: relativeToRepo(outputPath),
      localeIndexSha256: sha256File(outputPath),
      discoveryStatus: SOURCE_MARKER,
    }
    localeSummaries.push(localeSummary)
    boundaryRows.push({
      rank: row.rank,
      localeId: row.localeId,
      path: boundary.path,
      sha256: boundary.sha256,
      components: boundary.components,
      holes: boundary.holes,
      inventoryMatch: boundary.sha256 === row.boundary.sha256,
    })
    if (localeSummary.priorityCohort) {
      priorityRows.push({
        cohort: localeSummary.priorityCohort,
        ...localeSummary,
        researchUse: {
          nextStep: 'Use the mapped names/operators/addresses/categories as new search terms, then reopen canonical or first-party sources.',
          prohibitedShortcut: 'Do not convert OSM presence, tags, coordinates, proximity or polygon containment into a CityWiki factual claim.',
        },
      })
    }
  }

  localeSummaries.sort((left, right) => left.rank - right.rank)
  priorityRows.sort((left, right) => left.rank - right.rank)
  const summary = {
    schemaVersion: 'citywiki-geometry-ring-poi-discovery-top100-summary-v1',
    releaseId: RELEASE_ID,
    generatedAt: GENERATED_DATE,
    status: {
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      discoveryStatus: SOURCE_MARKER,
      mapRowsMaySupportPublicClaimsDirectly: false,
      canonicalSourceReopenRequired: true,
    },
    source: queryPlan.source,
    method: {
      inventoryPath: queryPlan.inventoryPath,
      promotedBoundaryRoot: queryPlan.promotedBoundaryRoot,
      queryPlanPath: relativeToRepo(path.join(OUTPUT_ROOT, 'query-plan.json')),
      nearEdgeThresholdMetres: NEAR_EDGE_METRES,
      wholeFeatureWarning: 'Way/relation containment applies only to the Overpass-computed representative centre.',
      boundaryAuthorityInferenceAllowed: false,
    },
    counts: {
      locales: localeSummaries.length,
      uniqueOsmCandidatesInQueryPool: candidates.length,
      retainedLocaleCandidateRows: localeSummaries.reduce((total, locale) => total + locale.counts.retainedTotal, 0),
      containedRows: localeSummaries.reduce((total, locale) => total + locale.counts.contained, 0),
      nearEdgeSpilloverRows: localeSummaries.reduce((total, locale) => total + locale.counts.nearEdgeSpillovers, 0),
      holeExcludedRows: localeSummaries.reduce((total, locale) => total + locale.counts.holeExcluded, 0),
      boundaryComponents: totalComponents,
      boundaryRings: totalRings,
      boundaryHoles: totalHoles,
    },
    locales: localeSummaries,
  }
  writeJson(path.join(OUTPUT_ROOT, 'top100-summary.json'), summary)
  writeJson(path.join(OUTPUT_ROOT, 'priority-c11-c13-leads.json'), {
    schemaVersion: 'citywiki-geometry-ring-poi-priority-leads-v1',
    releaseId: RELEASE_ID,
    generatedAt: GENERATED_DATE,
    status: {
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      discoveryStatus: SOURCE_MARKER,
      directClaimEvidence: false,
    },
    cohorts: { C11: 5, C12: 5, C13: 5 },
    locales: priorityRows,
  })
  const c12ReceiptRows = priorityRows
    .filter((row) => row.cohort === 'C12')
    .map((row) => {
      const localeIndex = readJson(path.join(REPO_ROOT, row.localeIndexPath))
      return c12ReceiptAttempt(row, localeIndex)
    })
  writeJson(path.join(OUTPUT_ROOT, 'c12-geometry-poi-attempt-receipts.json'), {
    schemaVersion: 'citywiki-c12-geometry-ring-poi-attempt-receipts-v1',
    releaseId: RELEASE_ID,
    generatedAt: GENERATED_DATE,
    receiptContractVersion: 'citywiki-research-attempt-receipt-contract-v1',
    status: {
      publicationAuthorized: false,
      indexPolicy: 'noindex',
      discoveryStatus: SOURCE_MARKER,
      directClaimEvidence: false,
    },
    integrationNote: 'Each `attempt` object is ready to append to the matching C12 spec attempts array. Result rows intentionally create zero source, candidate-ledger or claim-ledger IDs.',
    locales: c12ReceiptRows,
  })

  const syntheticTests = syntheticGeometryTests()
  if (syntheticTests.some((test) => !test.passed)) {
    allIssues.push({ severity: 'P0', issue: 'synthetic_multi_polygon_classifier_failure', syntheticTests })
  }
  for (const conflict of unresolvedConflicts) allIssues.push({ severity: 'P1', ...conflict })
  const currentTime = Date.now()
  const osmBaseTimes = rawStats
    .map((row) => Date.parse(row.osmBaseTimestamp ?? ''))
    .filter(Number.isFinite)
  const staleRawSnapshots = rawStats.filter((row) => {
    const baseTime = Date.parse(row.osmBaseTimestamp ?? '')
    return !Number.isFinite(baseTime) || (currentTime - baseTime) / 86_400_000 > MAX_REFRESHED_OSM_BASE_AGE_DAYS
  })
  for (const row of staleRawSnapshots) {
    allIssues.push({
      severity: 'P1',
      issue: 'raw_snapshot_outside_freshness_window',
      tileId: row.tileId,
      osmBaseTimestamp: row.osmBaseTimestamp,
      maximumAgeDays: MAX_REFRESHED_OSM_BASE_AGE_DAYS,
    })
  }
  const p0 = allIssues.filter((issue) => issue.severity === 'P0')
  const p1 = allIssues.filter((issue) => issue.severity === 'P1')
  const report = {
    schemaVersion: 'citywiki-geometry-ring-poi-discovery-validation-v1',
    releaseId: RELEASE_ID,
    generatedAt: new Date().toISOString(),
    datasetAndGrain: {
      localeGrain: 'One index per fixed Top 100 locale ID.',
      candidateGrain: 'One OSM element representative point per locale containment relation.',
      discoveryOnly: true,
    },
    checks: {
      boundaryCoverage100: localeSummaries.length === 100 && boundaryRows.length === 100,
      uniqueLocaleIds100: new Set(localeSummaries.map((row) => row.localeId)).size === 100,
      exactInventoryBoundaryChecksums100: boundaryRows.every((row) => row.inventoryMatch),
      multiPolygonComponentsExercised: totalComponents >= 100,
      holesExercised: totalHoles > 0,
      syntheticComponentsAndHolesPassed: syntheticTests.every((test) => test.passed),
      duplicateCandidateIdsWithinLocaleZero: !allIssues.some((issue) => issue.issue === 'duplicate_candidate_ids_within_locale'),
      containmentLeakageZero: !allIssues.some((issue) =>
        ['contained_candidate_leakage', 'spillover_is_not_outside', 'spillover_exceeds_threshold', 'hole_exclusion_mismatch'].includes(issue.issue),
      ),
      allRowsDiscoveryOnlyMarked: !allIssues.some((issue) => issue.issue === 'missing_discovery_only_marker'),
      noWholeFeatureContainmentOverclaim: !allIssues.some((issue) => issue.issue === 'whole_feature_containment_overclaim'),
      noBoundaryAuthorityInference: !allIssues.some((issue) => issue.issue === 'boundary_authority_inference_not_disabled'),
      rawTileQueryChecksumsValid: true,
      rawSnapshotsWithinFreshnessWindow: staleRawSnapshots.length === 0,
      unresolvedRawElementIdentityConflictsZero: unresolvedConflicts.length === 0,
    },
    metrics: {
      localeCount: localeSummaries.length,
      boundaryFileCount: boundaryRows.length,
      boundaryComponents: totalComponents,
      boundaryRings: totalRings,
      boundaryHoles: totalHoles,
      rawTileCount: rawStats.length,
      oldestOsmBaseTimestamp: osmBaseTimes.length ? new Date(Math.min(...osmBaseTimes)).toISOString() : null,
      newestOsmBaseTimestamp: osmBaseTimes.length ? new Date(Math.max(...osmBaseTimes)).toISOString() : null,
      maximumAllowedOsmBaseAgeDays: MAX_REFRESHED_OSM_BASE_AGE_DAYS,
      staleRawSnapshotCount: staleRawSnapshots.length,
      rawElementRows: rawStats.reduce((total, row) => total + row.rawElementCount, 0),
      uniqueCandidatePool: candidates.length,
      retainedLocaleCandidateRows: summary.counts.retainedLocaleCandidateRows,
      containedRows: summary.counts.containedRows,
      nearEdgeSpilloverRows: summary.counts.nearEdgeSpilloverRows,
      holeExcludedRows: summary.counts.holeExcludedRows,
      resolvedTemporalSnapshotConflictCount: resolvedConflicts.length,
      unresolvedRawElementIdentityConflictCount: unresolvedConflicts.length,
      p0IssueCount: p0.length,
      p1IssueCount: p1.length,
    },
    rawSnapshots: rawStats,
    resolvedTemporalSnapshotConflicts: resolvedConflicts,
    boundaryCoverage: boundaryRows,
    syntheticGeometryTests: syntheticTests,
    issues: allIssues,
    allChecksPassed: Object.values({
      boundaryCoverage100: localeSummaries.length === 100 && boundaryRows.length === 100,
      uniqueLocaleIds100: new Set(localeSummaries.map((row) => row.localeId)).size === 100,
      exactInventoryBoundaryChecksums100: boundaryRows.every((row) => row.inventoryMatch),
      syntheticComponentsAndHolesPassed: syntheticTests.every((test) => test.passed),
      rawSnapshotsWithinFreshnessWindow: staleRawSnapshots.length === 0,
      p0Zero: p0.length === 0,
      p1Zero: p1.length === 0,
    }).every(Boolean),
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    conclusion: 'This dataset is suitable for discovery expansion only. Every factual use requires a reopened canonical or first-party source at the correct entity, time and spatial grain.',
  }
  writeJson(path.join(QA_ROOT, 'validation-report.json'), report)
  return { summary, report }
}

function writeChecksums() {
  const outputFiles = []
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filePath = path.join(directory, entry.name)
      if (entry.isDirectory()) walk(filePath)
      else if (entry.isFile() && entry.name !== 'checksums.sha256') outputFiles.push(filePath)
    }
  }
  walk(OUTPUT_ROOT)
  const rows = outputFiles
    .sort((left, right) => relativeToRepo(left).localeCompare(relativeToRepo(right)))
    .map((filePath) => `${sha256File(filePath)}  ${relativeToRepo(filePath)}`)
  fs.writeFileSync(path.join(OUTPUT_ROOT, 'checksums.sha256'), `${rows.join('\n')}\n`)
}

async function main() {
  const options = parseArgs(process.argv)
  const inventory = readJson(INVENTORY_PATH)
  if (inventory.rowCount !== 100 || inventory.rows?.length !== 100) {
    throw new Error(`Expected 100 inventory rows, found ${inventory.rows?.length ?? 0}`)
  }
  fs.mkdirSync(OUTPUT_ROOT, { recursive: true })
  const queryPlan = buildQueryPlan(inventory)
  writeJson(path.join(OUTPUT_ROOT, 'query-plan.json'), queryPlan)
  if (options.prepareOnly) {
    console.log(JSON.stringify({ status: 'query_plan_written', path: relativeToRepo(path.join(OUTPUT_ROOT, 'query-plan.json')) }, null, 2))
    return
  }
  if (options.fetch) await fetchTiles(queryPlan, options.refresh, options.selectedTileIds)
  if (options.build || options.fetch) {
    const result = buildOutputs(inventory, queryPlan)
    writeChecksums()
    console.log(
      JSON.stringify(
        {
          status: result.report.allChecksPassed ? 'PASS' : 'FAIL',
          outputRoot: relativeToRepo(OUTPUT_ROOT),
          counts: result.summary.counts,
          qa: result.report.metrics,
        },
        null,
        2,
      ),
    )
    if (!result.report.allChecksPassed) process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message)
  process.exitCode = 1
})
