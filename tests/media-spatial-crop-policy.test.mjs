import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import {
  evaluateCameraCoordinate,
  evaluateResponsiveCropReview,
  pointInGeometry,
  validateMediaAssetContracts,
} from '../scripts/media-spatial-crop-policy.mjs'

const projectRoot = path.resolve(import.meta.dirname, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))

test('ring-aware containment respects polygon holes and separate multipolygon parts', () => {
  const geometry = {
    type: 'MultiPolygon',
    coordinates: [
      [[
        [0, 0], [10, 0], [10, 10], [0, 10], [0, 0],
      ], [
        [3, 3], [7, 3], [7, 7], [3, 7], [3, 3],
      ]],
      [[
        [20, 20], [21, 20], [21, 21], [20, 21], [20, 20],
      ]],
    ],
  }
  assert.equal(pointInGeometry([1, 1], geometry), true)
  assert.equal(pointInGeometry([5, 5], geometry), false)
  assert.equal(pointInGeometry([20.5, 20.5], geometry), true)
  assert.equal(pointInGeometry([15, 15], geometry), false)
})

test('Bang Rak exact Commons coordinate is 77.05 m outside the exact packaged boundary', async () => {
  const boundary = await readJson(path.join(
    releaseRoot,
    'boundaries/184a78b7-c0ed-4f47-825a-7689219dc8b9.geojson',
  ))
  const result = evaluateCameraCoordinate({
    cameraCoordinates: { lat: 13.728398, lon: 100.518151 },
    geometry: boundary.geometry,
  })
  assert.deepEqual(result, {
    method: 'ring_aware_point_in_polygon_with_holes_v1',
    coordinateOrder: 'longitude_latitude',
    point: [100.518151, 13.728398],
    contained: false,
    relation: 'outside_reference_boundary_exact_coordinates',
    distanceToBoundaryM: 77.05,
  })
})

test('Wat Mangkon current centred cover retains both revered portrait regions at landscape and tablet slots', () => {
  const crop = evaluateResponsiveCropReview({
    objectFit: 'cover',
    objectPosition: { xPercent: 50, yPercent: 50 },
    sourcePixelDimensions: { width: 4096, height: 3072 },
    representativeSlots: [
      { slotId: 'desktop_1440x470', width: 1440, height: 470 },
      { slotId: 'tablet_1024x470', width: 1024, height: 470 },
      { slotId: 'independent_760x540', width: 760, height: 540 },
      { slotId: 'mobile_390x540', width: 390, height: 540 },
    ],
    sensitiveRegions: [
      { regionId: 'left_revered_portrait_banner', x: 0, y: 850, width: 650, height: 1300 },
      { regionId: 'right_revered_portrait_banner', x: 3400, y: 850, width: 696, height: 1300 },
    ],
  })
  assert.equal(crop.excludesAllSensitiveRegionsAtEverySlot, false)
  assert.deepEqual(
    crop.slots.filter((slot) => !slot.excludesAllSensitiveRegions).map((slot) => slot.slotId),
    ['desktop_1440x470', 'tablet_1024x470', 'independent_760x540'],
  )
  for (const slot of crop.slots.slice(0, 3)) {
    assert.equal(slot.visibleSourceRect.x, 0)
    assert.equal(slot.visibleSourceRect.width, 4096)
    assert.deepEqual(
      slot.visibleSensitiveRegions.map((region) => region.regionId),
      ['left_revered_portrait_banner', 'right_revered_portrait_banner'],
    )
  }
})

test('builder contract rejects either an outside selected hero or a selected crop that exposes a sensitive region', () => {
  const geometry = {
    type: 'Polygon',
    coordinates: [[
      [0, 0], [1, 0], [1, 1], [0, 1], [0, 0],
    ]],
  }
  assert.throws(() => validateMediaAssetContracts({
    localeId: 'negative-spatial',
    geometry,
    assets: [{
      mediaAssetId: 'outside-selected',
      cameraCoordinates: { lat: 2, lon: 2 },
      boundaryRelation: 'outside_reference_boundary_exact_coordinates',
      status: 'selected_hero_internal',
    }],
  }), /selected hero camera point is outside/u)

  assert.throws(() => validateMediaAssetContracts({
    localeId: 'negative-crop',
    geometry,
    assets: [{
      mediaAssetId: 'visible-sensitive-region',
      status: 'selected_hero_internal',
      responsiveCropReview: {
        objectFit: 'cover',
        objectPosition: { xPercent: 50, yPercent: 50 },
        sourcePixelDimensions: { width: 400, height: 300 },
        representativeSlots: [{ slotId: 'landscape', width: 800, height: 300 }],
        sensitiveRegions: [{ regionId: 'edge', x: 0, y: 100, width: 50, height: 100 }],
      },
    }],
  }), /selected hero exposes a dignity-sensitive region/u)
})
