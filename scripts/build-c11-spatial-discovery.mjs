#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const boundaryRoot = path.join(root, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const output = path.join(release, 'inputs/c11-spatial-discovery.json')
const citymeterFile = path.join(release, 'inputs/citymeter-registry-top100.json')
const nearEdgeMetres = 300
const rows = [
  ['b1d3a414-359c-487c-9ff1-a383ce6e6d75', 'surawong', 'สุรวงศ์', 'Surawong'],
  ['deff5057-ff5e-43fc-bd4f-1c2ae0719719', 'lak-song', 'หลักสอง', 'Lak Song'],
  ['1eba4285-b0f8-4f67-8c1c-13f92c307ac9', 'asoke-north', 'อโศก-เหนือ', 'Asoke-North'],
  ['5d23d51b-af54-4bed-b6bd-5595782155d2', 'uttayan-east', 'อุทยาน-ตะวันออก', 'Uttayan-East'],
  ['f4746f48-02a1-4750-b4b8-c8413e8ac700', 'eakamai-south', 'เอกมัย-ใต้', 'Eakamai-South'],
]
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const citymeter = JSON.parse(await readFile(citymeterFile, 'utf8'))
const citymeterSeeds = citymeter.locales.flatMap((locale) => (locale.restaurantSeeds || []).map((seed) => ({
  ...seed,
  sourceLocaleId: locale.manifest.localeId,
  sourceLocaleSlug: locale.manifest.slug,
})))

const namedFeatureLeads = {
  'b1d3a414-359c-487c-9ff1-a383ce6e6d75': [
    { name: 'Surawong Road', category: 'road_or_path', subtype: 'road', lon: 100.5162444, lat: 13.7254167, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Surawong_Road', sourceLocator: 'Wikimedia category map point 13°43′31.5″N, 100°30′58.48″E' },
    { name: 'British Club Bangkok', category: 'institution', subtype: 'social_club', lon: 100.5236111, lat: 13.7266667, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:British_Club_Bangkok', sourceLocator: 'Wikimedia category map point 13°43′36″N, 100°31′25″E' },
    { name: 'Neilson Hays Library', category: 'institution', subtype: 'library', lon: 100.5229083, lat: 13.7270722, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Neilson_Hays_Library', sourceLocator: 'Wikimedia category map point 13°43′37.46″N, 100°31′22.47″E' },
    { name: 'Montien Hotel camera point', category: 'tourism_or_lodging', subtype: 'hotel_photo', lon: 100.531667, lat: 13.731389, sourceUrl: 'https://commons.wikimedia.org/wiki/File:Montien_Hotel,_BKK,_2018-11-10_(04).jpg', sourceLocator: 'camera location 13.731389, 100.531667' },
  ],
  'deff5057-ff5e-43fc-bd4f-1c2ae0719719': [
    { name: 'Lak Song MRT Station', category: 'station_or_transit', subtype: 'metro_station', lon: 100.4095001, lat: 13.7108002, sourceUrl: 'https://dbpedia.org/page/Lak_Song_MRT_station', sourceLocator: 'geo:geometry POINT(100.40950012207 13.710800170898)' },
    { name: 'Lak Song platform camera point', category: 'station_or_transit', subtype: 'station_photo', lon: 100.409775, lat: 13.7110061, sourceUrl: 'https://commons.wikimedia.org/wiki/File:Platform_2_of_Lak_Song.jpg', sourceLocator: 'camera location 13°42′39.622″N, 100°24′35.190″E' },
  ],
  '1eba4285-b0f8-4f67-8c1c-13f92c307ac9': [
    { name: 'Asok Montri Road', category: 'road_or_path', subtype: 'road', lon: 100.5626694, lat: 13.7425972, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Asok_Montri_Road', sourceLocator: 'Wikimedia category map point 13°44′33.35″N, 100°33′45.61″E' },
    { name: 'Asok Pier', category: 'station_or_transit', subtype: 'pier', lon: 100.5627778, lat: 13.7477778, sourceUrl: 'https://wikimapia.org/2598061/Asok-Pier', sourceLocator: 'displayed point 13°44′52″N, 100°33′46″E' },
    { name: 'Srinakharinwirot University Prasarnmit Campus', category: 'institution', subtype: 'university', lon: 100.56481, lat: 13.745557, sourceUrl: 'https://en.wikipedia.org/wiki/Srinakharinwirot_University', sourceLocator: 'campus coordinate 13°44′44″N, 100°33′53″E' },
    { name: 'Srinakharinwirot University Prasarnmit Demonstration School', category: 'institution', subtype: 'school', lon: 100.565556, lat: 13.742906, sourceUrl: 'https://en.everybodywiki.com/Srinakharinwirot_University_Prasarnmit_Demonstration_School', sourceLocator: 'displayed point 13.742906, 100.565556' },
    { name: 'Phetchaburi MRT Station', category: 'station_or_transit', subtype: 'metro_station', lon: 100.5644444, lat: 13.7519444, sourceUrl: 'https://www.wikidata.org/wiki/Q4921013', sourceLocator: 'displayed point 13°45′7″N, 100°33′52″E' },
  ],
  '5d23d51b-af54-4bed-b6bd-5595782155d2': [
    { name: 'Utthayan Road', category: 'road_or_path', subtype: 'road', lon: 100.3477528, lat: 13.7781917, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Thanon_Utthayan', sourceLocator: 'Wikimedia category map point 13°46′41.49″N, 100°20′51.91″E' },
    { name: 'Thawi Watthana District Office', category: 'institution', subtype: 'townhall', lon: 100.35334, lat: 13.77297, sourceUrl: 'https://mapcarta.com/W1487913453', sourceLocator: 'displayed point 13.77297, 100.35334' },
  ],
  'f4746f48-02a1-4750-b4b8-c8413e8ac700': [
    { name: 'Ekkamai BTS Station', category: 'station_or_transit', subtype: 'railway_stop', lon: 100.585, lat: 13.7194444, sourceUrl: 'https://www.wikidata.org/wiki/Q4919536', sourceLocator: 'displayed point 13°43′10″N, 100°35′6″E' },
    { name: 'Bangkok Eastern Bus Terminal', category: 'station_or_transit', subtype: 'bus_terminal', lon: 100.5841, lat: 13.7201167, sourceUrl: 'https://www.waymarking.com/waymarks/WM7NGR_EkamaiBus_Terminal_Bangkok_Thailand', sourceLocator: 'displayed point N13°43.207′, E100°35.046′' },
    { name: 'Science Centre for Education', category: 'institution', subtype: 'science_museum', lon: 100.576, lat: 13.7193, sourceUrl: 'https://latitude.to/map/th/thailand/cities/bangkok/articles/192994/science-centre-for-education', sourceLocator: 'displayed point 13.7193, 100.5760' },
  ],
}

const onSegment = ([x, y], [ax, ay], [bx, by]) => {
  const cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax)
  if (Math.abs(cross) > 1e-12) return false
  return x >= Math.min(ax, bx) - 1e-12 && x <= Math.max(ax, bx) + 1e-12 && y >= Math.min(ay, by) - 1e-12 && y <= Math.max(ay, by) + 1e-12
}
const pointInRing = (point, ring) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j]
    const b = ring[i]
    if (onSegment(point, a, b)) return true
    const intersects = ((a[1] > point[1]) !== (b[1] > point[1])) &&
      (point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0])
    if (intersects) inside = !inside
  }
  return inside
}
const pointInMultiPolygon = (point, geometry) => geometry.coordinates.some((polygon) =>
  pointInRing(point, polygon[0]) && !polygon.slice(1).some((hole) => pointInRing(point, hole)),
)
const distancePointToSegmentMetres = ([lon, lat], [lon1, lat1], [lon2, lat2]) => {
  const scaleX = 111320 * Math.cos((lat * Math.PI) / 180)
  const scaleY = 110540
  const px = (lon - lon1) * scaleX
  const py = (lat - lat1) * scaleY
  const vx = (lon2 - lon1) * scaleX
  const vy = (lat2 - lat1) * scaleY
  const vv = vx * vx + vy * vy
  const t = vv ? Math.max(0, Math.min(1, (px * vx + py * vy) / vv)) : 0
  return Math.hypot(px - t * vx, py - t * vy)
}
const distanceToBoundaryMetres = (point, geometry) => Math.min(...geometry.coordinates.flatMap((polygon) =>
  polygon.flatMap((ring) => ring.slice(1).map((coord, index) => distancePointToSegmentMetres(point, ring[index], coord))),
))
const bboxFor = (geometry) => {
  const coords = geometry.coordinates.flat(3)
  const lons = coords.filter((_, index) => index % 2 === 0)
  const lats = coords.filter((_, index) => index % 2 === 1)
  const south = Math.min(...lats)
  const north = Math.max(...lats)
  const west = Math.min(...lons)
  const east = Math.max(...lons)
  const padLat = nearEdgeMetres / 110540
  const padLon = nearEdgeMetres / (111320 * Math.cos((((south + north) / 2) * Math.PI) / 180))
  return { south, west, north, east, query: [south - padLat, west - padLon, north + padLat, east + padLon] }
}
const localeRows = []
for (const [localeId, slug, nameTh, nameEn] of rows) {
  const boundaryFile = path.join(boundaryRoot, `${localeId}.geojson`)
  const bytes = await readFile(boundaryFile)
  const feature = JSON.parse(bytes)
  if (feature.geometry?.type !== 'MultiPolygon') throw new Error(`${slug}: expected MultiPolygon`)
  const bbox = bboxFor(feature.geometry)
  const candidates = []
  for (const seed of citymeterSeeds) {
    const point = [seed.lng, seed.lat]
    const inside = pointInMultiPolygon(point, feature.geometry)
    const minDistance = distanceToBoundaryMetres(point, feature.geometry)
    if (!inside && minDistance > nearEdgeMetres) continue
    candidates.push({
      discoveryId: `citymeter-${seed.sourceLocaleId}-${seed.rank}-${seed.name}`,
      name: seed.name,
      nameTh: null,
      nameEn: null,
      category: 'map_or_registry_poi',
      subtype: 'restaurant_or_mixed_place_seed',
      addressText: null,
      representativePoint: { lon: seed.lng, lat: seed.lat, method: 'registry_point_coordinate' },
      geometryPointCountChecked: 1,
      spatialRelation: inside ? 'contained' : 'near_edge',
      distanceToBoundaryMetres: Number(minDistance.toFixed(1)),
      containmentMethod: 'exact_point_in_multipolygon_with_hole_exclusion',
      discoverySource: { type: 'CityMETER structured seed', path: path.relative(root, citymeterFile), sourceLocaleId: seed.sourceLocaleId, sourceLocaleSlug: seed.sourceLocaleSlug, sourceJsonPointer: seed.sourceJsonPointer },
      allowedUse: 'discovery keyword only',
      excludedUses: ['entity proof', 'official boundary', 'history', 'community consensus', 'current operation', 'access or route claim'],
    })
  }
  for (const lead of namedFeatureLeads[localeId] || []) {
    const point = [lead.lon, lead.lat]
    const inside = pointInMultiPolygon(point, feature.geometry)
    const minDistance = distanceToBoundaryMetres(point, feature.geometry)
    const relation = inside ? 'contained' : minDistance <= nearEdgeMetres ? 'near_edge' : 'outside'
    candidates.push({
      discoveryId: `named-feature-${lead.name}`,
      name: lead.name,
      nameTh: null,
      nameEn: null,
      category: lead.category,
      subtype: lead.subtype,
      addressText: null,
      representativePoint: { lon: lead.lon, lat: lead.lat, method: 'public_page_displayed_point' },
      geometryPointCountChecked: 1,
      spatialRelation: relation,
      distanceToBoundaryMetres: Number(minDistance.toFixed(1)),
      containmentMethod: 'exact_point_in_multipolygon_with_hole_exclusion',
      discoverySource: { type: 'opened public discovery page', url: lead.sourceUrl, locator: lead.sourceLocator },
      allowedUse: 'discovery keyword only',
      excludedUses: ['entity proof', 'official boundary', 'history', 'community consensus', 'current operation', 'access or route claim'],
    })
  }
  const relationOrder = { contained: 0, near_edge: 1, outside: 2 }
  candidates.sort((a, b) => relationOrder[a.spatialRelation] - relationOrder[b.spatialRelation] || a.distanceToBoundaryMetres - b.distanceToBoundaryMetres || a.name.localeCompare(b.name))
  const deduped = []
  const seen = new Set()
  for (const candidate of candidates) {
    const key = `${candidate.category}\u0000${candidate.name.toLocaleLowerCase('th-TH')}`
    if (seen.has(key)) continue
    seen.add(key)
    deduped.push(candidate)
  }
  const retained = [...deduped.filter((row) => row.spatialRelation !== 'outside').slice(0, 60), ...deduped.filter((row) => row.spatialRelation === 'outside').slice(0, 10)]
  const keywords = retained
    .filter((row) => row.spatialRelation !== 'outside')
    .filter((row) => ['institution', 'station_or_transit', 'canal_or_waterway', 'road_or_path', 'tourism_or_lodging', 'amenity'].includes(row.category))
    .slice(0, 12)
    .map((row) => ({ name: row.name, category: row.category, spatialRelation: row.spatialRelation, addressText: row.addressText, querySeed: `${row.name} ${row.addressText || ''}`.trim() }))
  localeRows.push({
    localeId,
    slug,
    names: { th: nameTh, en: nameEn },
    boundary: { path: path.relative(root, boundaryFile), sha256: sha256(bytes), geometryType: feature.geometry.type, componentCount: feature.geometry.coordinates.length, holeCount: feature.geometry.coordinates.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0), bboxWSEN: [bbox.west, bbox.south, bbox.east, bbox.north] },
    discoveryQuery: { executedAt: '2026-08-10', method: 'local CityMETER coordinate seeds plus separately opened named-feature coordinate pages; no boundary coordinates sent to an external service', nearEdgeMetres, citymeterSeedCountTested: citymeterSeeds.length, namedFeatureCountTested: (namedFeatureLeads[localeId] || []).length },
    candidateCount: retained.length,
    relationCounts: Object.fromEntries(['contained', 'near_edge', 'outside'].map((relation) => [relation, retained.filter((row) => row.spatialRelation === relation).length])),
    candidates: retained,
    keywordSeeds: keywords,
    entityResolutionChange: 'none_map_discovery_did_not_resolve_label_owner_or_intended_grain',
    policy: 'OSM names, categories, address text and representative geometry are discovery leads only. They do not establish identity, an official or community boundary, history, consensus, current operation, access, route, duration or a public anchor.',
  })
}

const packageJson = {
  schemaVersion: 'citywiki-c11-ring-assisted-spatial-discovery-v1',
  generatedAt: '2026-08-10',
  cohort: 'C11',
  localeCount: localeRows.length,
  method: { exactContainment: true, multiPolygonComponentsHandled: true, interiorRingsExcluded: true, pointSeedsCheckedLocally: true, noBoundaryCoordinatesSentExternally: true, nearEdgeMetres, outsideCandidatesExcludedFromKeywordPromotion: true },
  sourcePolicy: 'Discovery only; no CityMETER, Wikidata, Wikimedia or map-derived point is promoted as proof of locale identity, official boundary, access, history, consensus or current operation.',
  locales: localeRows,
}
await mkdir(path.dirname(output), { recursive: true })
await writeFile(output, serialize(packageJson), 'utf8')
console.log(JSON.stringify({ output, localeCount: localeRows.length, candidateCounts: Object.fromEntries(localeRows.map((row) => [row.slug, row.candidateCount])) }, null, 2))
