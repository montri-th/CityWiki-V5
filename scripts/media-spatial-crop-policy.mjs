const EPSILON = 1e-10
const EARTH_RADIUS_M = 6371008.8

const finiteNumber = (value, label) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be a finite number`)
  return value
}

const pointOnSegment = (point, start, end) => {
  const cross = (point[1] - start[1]) * (end[0] - start[0])
    - (point[0] - start[0]) * (end[1] - start[1])
  if (Math.abs(cross) > EPSILON) return false
  return point[0] >= Math.min(start[0], end[0]) - EPSILON
    && point[0] <= Math.max(start[0], end[0]) + EPSILON
    && point[1] >= Math.min(start[1], end[1]) - EPSILON
    && point[1] <= Math.max(start[1], end[1]) + EPSILON
}

export const pointInRing = (point, ring) => {
  if (!Array.isArray(ring) || ring.length < 4) return false
  let inside = false
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const start = ring[previous]
    const end = ring[index]
    if (pointOnSegment(point, start, end)) return true
    if (
      start[1] > point[1] !== end[1] > point[1]
      && point[0] < ((end[0] - start[0]) * (point[1] - start[1])) / (end[1] - start[1]) + start[0]
    ) inside = !inside
  }
  return inside
}

export const pointInPolygon = (point, polygon) => (
  Array.isArray(polygon)
  && pointInRing(point, polygon[0])
  && !polygon.slice(1).some((hole) => pointInRing(point, hole))
)

export const pointInGeometry = (point, geometry) => {
  const polygons = geometry?.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry?.type === 'MultiPolygon'
      ? geometry.coordinates
      : null
  if (!Array.isArray(polygons)) throw new Error('Geometry must be Polygon or MultiPolygon')
  return polygons.some((polygon) => pointInPolygon(point, polygon))
}

const radians = (degrees) => (degrees * Math.PI) / 180
const localPoint = ([longitude, latitude], referenceLatitude) => [
  radians(longitude) * EARTH_RADIUS_M * Math.cos(radians(referenceLatitude)),
  radians(latitude) * EARTH_RADIUS_M,
]

const segmentDistanceMeters = (point, start, end) => {
  const [px, py] = localPoint(point, point[1])
  const [x1, y1] = localPoint(start, point[1])
  const [x2, y2] = localPoint(end, point[1])
  const dx = x2 - x1
  const dy = y2 - y1
  const denominator = dx ** 2 + dy ** 2
  const ratio = denominator === 0
    ? 0
    : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / denominator))
  return Math.hypot(px - (x1 + ratio * dx), py - (y1 + ratio * dy))
}

export const distanceToGeometryBoundaryMeters = (point, geometry) => {
  const polygons = geometry?.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry?.type === 'MultiPolygon'
      ? geometry.coordinates
      : null
  if (!Array.isArray(polygons)) throw new Error('Geometry must be Polygon or MultiPolygon')
  let minimum = Number.POSITIVE_INFINITY
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 0; index < ring.length; index += 1) {
        const next = (index + 1) % ring.length
        minimum = Math.min(minimum, segmentDistanceMeters(point, ring[index], ring[next]))
      }
    }
  }
  return minimum
}

export const evaluateCameraCoordinate = ({ cameraCoordinates, geometry }) => {
  const latitude = finiteNumber(cameraCoordinates?.lat, 'cameraCoordinates.lat')
  const longitude = finiteNumber(cameraCoordinates?.lon, 'cameraCoordinates.lon')
  const point = [longitude, latitude]
  const contained = pointInGeometry(point, geometry)
  const distanceToBoundaryM = Math.round(distanceToGeometryBoundaryMeters(point, geometry) * 100) / 100
  return {
    method: 'ring_aware_point_in_polygon_with_holes_v1',
    coordinateOrder: 'longitude_latitude',
    point,
    contained,
    relation: contained ? 'inside_reference_boundary_exact_coordinates' : 'outside_reference_boundary_exact_coordinates',
    distanceToBoundaryM,
  }
}

export const coverVisibleSourceRect = ({
  sourceWidth,
  sourceHeight,
  slotWidth,
  slotHeight,
  objectPositionXPercent = 50,
  objectPositionYPercent = 50,
}) => {
  for (const [label, value] of Object.entries({ sourceWidth, sourceHeight, slotWidth, slotHeight })) {
    finiteNumber(value, label)
    if (value <= 0) throw new Error(`${label} must be greater than zero`)
  }
  const xRatio = finiteNumber(objectPositionXPercent, 'objectPositionXPercent') / 100
  const yRatio = finiteNumber(objectPositionYPercent, 'objectPositionYPercent') / 100
  if (xRatio < 0 || xRatio > 1 || yRatio < 0 || yRatio > 1) {
    throw new Error('Object-position percentages must be between 0 and 100')
  }
  const scale = Math.max(slotWidth / sourceWidth, slotHeight / sourceHeight)
  const width = slotWidth / scale
  const height = slotHeight / scale
  const x = (sourceWidth - width) * xRatio
  const y = (sourceHeight - height) * yRatio
  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
  }
}

const intersectionArea = (left, right) => {
  const width = Math.max(0, Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x))
  const height = Math.max(0, Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y))
  return width * height
}

export const evaluateResponsiveCropReview = (review) => {
  if (review?.objectFit !== 'cover') throw new Error('responsiveCropReview.objectFit must be cover')
  const sourceWidth = finiteNumber(review?.sourcePixelDimensions?.width, 'sourcePixelDimensions.width')
  const sourceHeight = finiteNumber(review?.sourcePixelDimensions?.height, 'sourcePixelDimensions.height')
  const representativeSlots = Array.isArray(review?.representativeSlots) ? review.representativeSlots : []
  const sensitiveRegions = Array.isArray(review?.sensitiveRegions) ? review.sensitiveRegions : []
  if (!representativeSlots.length || !sensitiveRegions.length) {
    throw new Error('responsiveCropReview needs representativeSlots and sensitiveRegions')
  }
  const objectPositionXPercent = review?.objectPosition?.xPercent ?? 50
  const objectPositionYPercent = review?.objectPosition?.yPercent ?? 50
  const slots = representativeSlots.map((slot) => {
    const visibleSourceRect = coverVisibleSourceRect({
      sourceWidth,
      sourceHeight,
      slotWidth: slot.width,
      slotHeight: slot.height,
      objectPositionXPercent,
      objectPositionYPercent,
    })
    const visibleSensitiveRegions = sensitiveRegions
      .map((region) => ({
        regionId: region.regionId,
        intersectionAreaPx2: Math.round(intersectionArea(visibleSourceRect, region)),
      }))
      .filter((row) => row.intersectionAreaPx2 > 0)
    return {
      slotId: slot.slotId,
      width: slot.width,
      height: slot.height,
      visibleSourceRect,
      visibleSensitiveRegions,
      excludesAllSensitiveRegions: visibleSensitiveRegions.length === 0,
    }
  })
  return {
    method: 'css_object_fit_cover_source_rect_v1',
    slots,
    excludesAllSensitiveRegionsAtEverySlot: slots.every((slot) => slot.excludesAllSensitiveRegions),
  }
}

export const validateMediaAssetContracts = ({ assets, geometry, localeId }) => {
  const results = []
  for (const asset of assets || []) {
    let spatial = null
    let crop = null
    if (asset.cameraCoordinates) {
      spatial = evaluateCameraCoordinate({ cameraCoordinates: asset.cameraCoordinates, geometry })
      if (asset.boundaryRelation !== spatial.relation) {
        throw new Error(`${localeId}:${asset.mediaAssetId}: declared ${asset.boundaryRelation} but ring-aware result is ${spatial.relation}`)
      }
      if (asset.spatialVerification) {
        if (asset.spatialVerification.method !== spatial.method) {
          throw new Error(`${localeId}:${asset.mediaAssetId}: spatial verification method mismatch`)
        }
        if (asset.spatialVerification.contained !== spatial.contained) {
          throw new Error(`${localeId}:${asset.mediaAssetId}: spatial contained result mismatch`)
        }
        if (Math.abs(asset.spatialVerification.distanceToBoundaryM - spatial.distanceToBoundaryM) > 0.01) {
          throw new Error(`${localeId}:${asset.mediaAssetId}: spatial boundary distance mismatch`)
        }
      }
      if (asset.status === 'selected_hero_internal' && !spatial.contained) {
        throw new Error(`${localeId}:${asset.mediaAssetId}: selected hero camera point is outside the packaged boundary`)
      }
    }
    if (asset.responsiveCropReview) {
      crop = evaluateResponsiveCropReview(asset.responsiveCropReview)
      if (asset.status === 'selected_hero_internal' && !crop.excludesAllSensitiveRegionsAtEverySlot) {
        throw new Error(`${localeId}:${asset.mediaAssetId}: selected hero exposes a dignity-sensitive region at a governed slot`)
      }
    }
    results.push({ mediaAssetId: asset.mediaAssetId, spatial, crop })
  }
  return results
}
