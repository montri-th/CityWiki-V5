import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const promotedBoundaryRoot = path.join(projectRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const canonicalBoundaryPath = path.resolve(projectRoot, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson')
const ids = [
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
]
const sourceDraftIds = ids.filter((id) => id !== 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sorted = (values) => [...new Set(values || [])].sort()
const expectedSidecars = [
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

const expectedMediaByLocale = {
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    assetCount: 0,
    selectedHeroCount: 0,
    publicProjectionIncludesMedia: false,
  },
  '9d4e1da3-399c-4be3-a49e-60291297a750': {
    assetCount: 1,
    selectedHeroCount: 0,
    publicProjectionIncludesMedia: false,
    mediaAssetId: 'root-banthat-prior-hero-revalidation',
    status: 'withheld_after_revalidation',
    displayPermission: 'withheld_location_currentness_and_story_fit',
  },
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': {
    assetCount: 0,
    selectedHeroCount: 0,
    publicProjectionIncludesMedia: false,
  },
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    assetCount: 1,
    selectedHeroCount: 0,
    publicProjectionIncludesMedia: false,
    mediaAssetId: 'root-wat-mangkon-prior-hero-revalidation',
    status: 'withheld_after_revalidation',
    displayPermission: 'withheld_crop_and_dignity',
  },
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': {
    assetCount: 1,
    selectedHeroCount: 0,
    publicProjectionIncludesMedia: false,
    mediaAssetId: 'root-sri-iam-prior-hero-revalidation',
    status: 'withheld_after_revalidation',
    displayPermission: 'withheld_currentness_and_story_fit',
  },
}

const expectedEnglishStoryOverrides = {
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    honestNote: ['tha-claim-facilities', 'tha-claim-temple-distance', 'tha-claim-luangpho-event'],
    aftertaste: ['tha-claim-exits', 'tha-claim-decision'],
  },
  '9d4e1da3-399c-4be3-a49e-60291297a750': {
    honestNote: ['btt-claim-enforcement', 'btt-claim-operators', 'btt-claim-turnover', 'btt-claim-food-signals'],
    aftertaste: ['btt-claim-operators', 'btt-claim-rent', 'btt-claim-synthesis'],
  },
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    honestNote: ['wat-claim-exits', 'wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-performance', 'wat-claim-event', 'wat-claim-crowd'],
    aftertaste: ['wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-synthesis'],
  },
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': {
    honestNote: ['sri-claim-parkride', 'sri-claim-transit-cap', 'sri-claim-temple-name', 'sri-claim-central', 'sri-claim-synthesis'],
    aftertaste: ['sri-claim-parkride', 'sri-claim-temple-name', 'sri-claim-central', 'sri-claim-synthesis'],
  },
}

test('all five C6 dossiers preserve fail-closed safety, exact sidecars and revalidated media projection', async () => {
  for (const id of ids) {
    const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
    const researchRoot = path.join(releaseRoot, 'research', id)
    const filenames = (await readdir(researchRoot)).filter((file) => file.endsWith('.json')).sort()
    const candidates = await load(path.join(researchRoot, 'candidate-ledger.json'))
    const log = await load(path.join(researchRoot, 'research-log.json'))
    const media = await load(path.join(researchRoot, 'media-ledger.json'))
    assert.deepEqual(filenames, expectedSidecars)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.quality.indexedPublicationBlocked, true)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
    assert.equal(candidates.candidates.filter((row) => row.selectedAnchor === true).length, 0)
    assert.equal(log.receiptContractVersion, 'citywiki-research-attempt-receipt-contract-v1')
    assert.equal(log.strictReceiptRecovery, true)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)

    const expectedMedia = expectedMediaByLocale[id]
    const selectedHeroes = media.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal')
    assert.equal(media.mediaAssets.length, expectedMedia.assetCount)
    assert.equal(selectedHeroes.length, expectedMedia.selectedHeroCount)
    assert.equal(media.selectionReview.publicProjectionIncludesMedia, expectedMedia.publicProjectionIncludesMedia)

    if (expectedMedia.assetCount > 0) {
      const [asset] = media.mediaAssets
      assert.equal(asset.mediaAssetId, expectedMedia.mediaAssetId)
      assert.equal(asset.status, expectedMedia.status)
      assert.equal(asset.displayPermission, expectedMedia.displayPermission)
    }

    if (expectedMedia.publicProjectionIncludesMedia) {
      const [asset] = selectedHeroes
      assert.equal(page.status.outputType, 'source_limited_planning_draft')
      assert.deepEqual(page.media?.hero, {
        url: asset.directImageUrl,
        sourceUrl: asset.sourcePageUrl,
        credit: asset.requiredAttributionText,
        licenseUrl: asset.licenseUrl,
        usageRightsStatus: asset.usageRightsStatus,
        alt: {
          th: asset.altText,
          en: 'The front of Wat Mangkon Kamalawat, with a colourful roof, an incense burner in the courtyard and no people visible.',
        },
        caption: {
          th: asset.caption,
          en: 'The threshold and front facade of Wat Mangkon Kamalawat, photographed 26 May 2025; the image does not state current opening, ceremonies, photography permission or crowding.',
        },
      })
      assert.equal(asset.usageRightsStatus, 'confirmed_reusable')
      assert.deepEqual(media.selectionReview.failedGates, [])
    } else {
      assert.equal(page.media?.hero, undefined)
      assert.equal(selectedHeroes.length, 0)
      for (const asset of media.mediaAssets) assert.match(asset.displayPermission, /^withheld_/u)
    }
  }
})

test('four C6 source drafts publish no route stops, duration or invented arrival in either language', async () => {
  for (const id of sourceDraftIds) {
    const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
    const prewriting = await load(path.join(releaseRoot, 'research', id, 'prewriting.json'))
    const thai = page.body.supportedModules
    const english = page.body.localizedContent.en.supportedModules
    assert.equal(page.status.outputType, 'source_limited_planning_draft')
    assert.equal(thai.routeDraft.routeWithheld, true)
    assert.equal(english.routeDraft.routeWithheld, true)
    assert.deepEqual(thai.routeDraft.stops, [])
    assert.deepEqual(english.routeDraft.stops, [])
    assert.equal(thai.routeDraft.mapNote, '')
    assert.equal(english.routeDraft.mapNote, '')
    for (const modules of [thai, english]) {
      for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        assert.equal(Object.hasOwn(modules.routeDraft[mapName], 'mapNote'), false)
      }
    }
    assert.equal(thai.decision.recommendedDuration, null)
    assert.equal(english.decision.recommendedDuration, null)
    assert.equal(prewriting.routeSpine.routeWithheld, true)
    assert.deepEqual(prewriting.routeSpine.selectedCandidateIds, [])
  }
})

test('Bang Yi Kan-North remains an entity-only evidence pack with no trip or hero', async () => {
  const id = 'b96bc794-3afb-46fe-aa5c-55e6a6e67be9'
  const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
  const entity = await load(path.join(releaseRoot, 'research', id, 'entity-boundary.json'))
  const prewriting = await load(path.join(releaseRoot, 'research', id, 'prewriting.json'))
  const bodyText = JSON.stringify(page.body)
  assert.equal(page.status.outputType, 'entity_resolution_pack')
  assert.equal(page.body.supportedModules, undefined)
  assert.equal(page.body.localizedContent.en.supportedModules, undefined)
  assert.equal(prewriting.routeSpine.routeWithheld, true)
  assert.deepEqual(prewriting.routeSpine.selectedCandidateIds, [])
  assert.equal(entity.geometry.registryOperationalStatus, 'REGENERATE_REQUIRED')
  assert.doesNotMatch(bodyText, /เที่ยวตาม|ไปเยือน|ออกเดิน|visit this|go there|come visit/iu)
  assert.equal(page.media?.hero, undefined)
})

test('C6 English claim IDs and source bindings exactly match Thai', async () => {
  for (const id of ids) {
    const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
    const thai = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, [...row.sourceIds].sort()]))
    const english = page.body.localizedContent.en.claimTranslations
    assert.deepEqual([...thai.keys()].sort(), english.map((row) => row.claimId).sort())
    for (const row of english) assert.deepEqual([...row.sourceIds].sort(), thai.get(row.claimId))
  }
})

test('all five C6 packaged boundaries are promoted-byte exact and canonical-geometry exact', async () => {
  const canonical = await load(canonicalBoundaryPath)
  const canonicalById = new Map(canonical.features.map((feature) => [feature.properties.locale_id, feature]))
  for (const id of ids) {
    const packagedPath = path.join(releaseRoot, 'boundaries', `${id}.geojson`)
    const promotedPath = path.join(promotedBoundaryRoot, `${id}.geojson`)
    const pagePath = path.join(releaseRoot, 'locales', `${id}.json`)
    const entityPath = path.join(releaseRoot, 'research', id, 'entity-boundary.json')
    const [packagedBytes, promotedBytes, page, entity] = await Promise.all([
      readFile(packagedPath),
      readFile(promotedPath),
      load(pagePath),
      load(entityPath),
    ])
    const packaged = JSON.parse(packagedBytes.toString('utf8'))
    const canonicalFeature = canonicalById.get(id)
    assert.deepEqual(packagedBytes, promotedBytes)
    assert.equal(packaged.properties.schema_version, 'citywiki-locale-boundary-v1')
    assert.equal(packaged.properties.locale_id, id)
    assert.deepEqual(packaged.geometry, canonicalFeature.geometry)
    assert.equal(path.resolve(path.dirname(pagePath), page.boundary.geometryPath), packagedPath)
    assert.equal(path.resolve(path.dirname(entityPath), entity.geometry.geometryPath), packagedPath)
    for (const key of ['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256']) assert.equal(key in packaged.properties, false)
    const polygons = packaged.geometry.type === 'Polygon' ? [packaged.geometry.coordinates] : packaged.geometry.coordinates
    for (const polygon of polygons) {
      for (const ring of polygon) {
        assert.ok(ring.length >= 4)
        assert.deepEqual(ring[0], ring.at(-1))
      }
    }
  }
})

test('C6 source pages expose natural bilingual noticing, specific respect headings and consumable evidence refs', async () => {
  const snakeCaseHeading = /^[a-z0-9]+(?:_[a-z0-9]+)+$/u
  const genericRespectHeading = /^(?:respect cue|respect item|มารยาท|ข้อควรเคารพ)\s*\d+$/iu
  for (const id of sourceDraftIds) {
    const page = await load(path.join(releaseRoot, 'locales', `${id}.json`))
    const claimSources = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, sorted(row.sourceIds)]))
    const thai = page.body.supportedModules
    const english = page.body.localizedContent.en.supportedModules
    const assertEvidenceRef = (ref) => {
      assert.ok(Array.isArray(ref?.claimIds) && ref.claimIds.length > 0)
      assert.ok(Array.isArray(ref?.sourceIds) && ref.sourceIds.length > 0)
      const expectedSources = sorted(ref.claimIds.flatMap((claimId) => {
        assert.ok(claimSources.has(claimId))
        return claimSources.get(claimId)
      }))
      assert.deepEqual(sorted(ref.sourceIds), expectedSources)
    }
    const assertBinding = (modules, moduleName, fieldName) => {
      const module = moduleName ? modules[moduleName] : modules
      assertEvidenceRef({
        claimIds: module.claimRefs?.[fieldName],
        sourceIds: module.sourceRefs?.[fieldName],
      })
      assert.match(String(module.evidenceStatus?.[fieldName] || ''), /^(?:source_bound|source_bound_with_live_check|editorial_synthesis_from_bound_claims|editorial_allowance_from_supported_scope_not_field_timed|withheld)$/u)
    }
    for (const modules of [thai, english]) {
      assert.equal(modules.evidenceBindingContractVersion, 'citywiki-reader-decision-evidence-binding-v1')
      assert.equal('scopeNoteEvidence' in modules, false)
      assertBinding(modules, null, 'scopeNote')
      for (const field of ['truthStatement', 'quickAnswer']) assertBinding(modules, 'identity', field)
      for (const field of ['goodFor', 'lessIdealFor', 'mainFriction']) assertBinding(modules, 'decision', field)
      for (const field of ['headline', 'pullLine', 'aftertaste']) assertBinding(modules, 'story', field)
      for (const field of ['title', 'arrival', 'timing', 'friction']) assertBinding(modules, 'routeDraft', field)
      for (const moduleName of ['identity', 'decision']) {
        for (const field of ['truthStatementEvidence', 'quickAnswerEvidence', 'goodForEvidence', 'lessIdealForEvidence', 'recommendedDurationEvidence', 'mainFrictionEvidence']) {
          assert.equal(field in modules[moduleName], false)
        }
      }
    }

    assert.deepEqual(sorted(english.claimRefs.scopeNote), sorted(thai.claimRefs.scopeNote))
    assert.deepEqual(sorted(english.sourceRefs.scopeNote), sorted(thai.sourceRefs.scopeNote))
    assert.equal(english.evidenceStatus.scopeNote, thai.evidenceStatus.scopeNote)

    for (const moduleName of ['identity', 'decision', 'story', 'routeDraft']) {
      const thModule = thai[moduleName]
      const enModule = english[moduleName]
      for (const fieldName of Object.keys(thModule.claimRefs)) {
        if (moduleName === 'story' && ['honestNote', 'aftertaste'].includes(fieldName)) continue
        assert.deepEqual(sorted(enModule.claimRefs[fieldName]), sorted(thModule.claimRefs[fieldName]))
        assert.deepEqual(sorted(enModule.sourceRefs[fieldName]), sorted(thModule.sourceRefs[fieldName]))
        assert.equal(enModule.evidenceStatus[fieldName], thModule.evidenceStatus[fieldName])
      }
    }

    for (const [fieldName, claimIds] of Object.entries(expectedEnglishStoryOverrides[id])) {
      assert.deepEqual(sorted(english.story.claimRefs[fieldName]), sorted(claimIds))
      assertEvidenceRef({
        claimIds: english.story.claimRefs[fieldName],
        sourceIds: english.story.sourceRefs[fieldName],
      })
    }

    assert.equal(thai.noticingDraft.length, english.noticingDraft.length)
    const englishNoticing = new Map(english.noticingDraft.map((row) => [row.claimIds[0], row]))
    for (const row of thai.noticingDraft) {
      assert.doesNotMatch(row.title, snakeCaseHeading)
      assertEvidenceRef(row)
      const translated = englishNoticing.get(row.claimIds[0])
      assert.ok(translated)
      assert.doesNotMatch(translated.title, snakeCaseHeading)
      assert.deepEqual(translated.claimIds, row.claimIds)
      assert.deepEqual(sorted(translated.sourceIds), sorted(row.sourceIds))
    }

    assert.equal(thai.comfortRespectDraft.items.length, english.comfortRespectDraft.items.length)
    for (let index = 0; index < thai.comfortRespectDraft.items.length; index += 1) {
      const thRow = thai.comfortRespectDraft.items[index]
      const enRow = english.comfortRespectDraft.items[index]
      assert.doesNotMatch(thRow.title, snakeCaseHeading)
      assert.doesNotMatch(enRow.title, snakeCaseHeading)
      assert.doesNotMatch(thRow.title, genericRespectHeading)
      assert.doesNotMatch(enRow.title, genericRespectHeading)
      assert.equal(thRow.respectId, enRow.respectId)
      assert.deepEqual(enRow.claimIds, thRow.claimIds)
      assert.deepEqual(sorted(enRow.sourceIds), sorted(thRow.sourceIds))
      assertEvidenceRef(thRow)
      assertEvidenceRef(enRow)
    }
  }
})

test('C6 editorial trials are distinct, locally anchored and free of template scoring', async () => {
  const localMarkers = {
    'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': /ท่าพระ|ทางออก|สถานี|วัด|บางกอกใหญ่|ป้าย|ลิฟต์|หลวงพ่อเกษร|พิธี|15 เมษายน 2565|ห้าร้อย/iu,
    '9d4e1da3-399c-4be3-a49e-60291297a750': /บรรทัดทอง|ร้าน|ทางเท้า|ผู้เช่า|place branding|ความคึกคัก|ลิสต์อาหาร|น้ำเสีย|ค่าเช่า/iu,
    'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': /วัดมังกร|เจริญไชย|เครื่องพิธี|สถานี|ตรุษจีน|ทางออก|วัด|พิธี|ลาน/iu,
    '7430567c-5878-422e-97ba-2dbad5f0d9fe': /ศรีเอี่ยม|central|วัด|อาคารจอด|ศูนย์ซ่อม|รถรับส่ง|สถานี|น้ำท่วม|สายสีเหลือง/iu,
  }
  const globalHookTexts = new Set()
  const globalRationales = new Set()
  for (const id of sourceDraftIds) {
    const prewriting = await load(path.join(releaseRoot, 'research', id, 'prewriting.json'))
    const hooks = prewriting.hookTrials
    const spines = prewriting.storySpines
    assert.equal(hooks.length, 12)
    assert.equal(spines.length, 5)
    assert.equal(hooks.filter((row) => String(row.status).startsWith('selected')).length, 1)
    assert.equal(new Set(hooks.map((row) => row.text.trim().toLocaleLowerCase('th-TH'))).size, hooks.length)
    assert.equal(new Set(hooks.map((row) => row.class)).size, hooks.length)
    assert.ok(new Set(hooks.map((row) => sorted(row.supportingClaimIds).join('|'))).size >= 6)
    assert.equal(new Set(hooks.map((row) => row.decisionRationale)).size, hooks.length)
    assert.equal(new Set(spines.map((row) => row.decisionRationale)).size, spines.length)
    assert.ok(hooks.filter((row) => localMarkers[id].test(row.text)).length >= 10)
    for (const row of [...hooks, ...spines]) {
      assert.equal('score' in row, false)
      assert.ok(row.supportingClaimIds.length > 0)
    }
    for (const hook of hooks) {
      assert.doesNotMatch(hook.text, /^\s*\d+\s*[.)-]\s*/u)
      const text = hook.text.trim().toLocaleLowerCase('th-TH')
      assert.equal(globalHookTexts.has(text), false)
      globalHookTexts.add(text)
      const rationale = hook.decisionRationale.trim().toLocaleLowerCase('th-TH')
      assert.equal(globalRationales.has(rationale), false)
      globalRationales.add(rationale)
    }
  }
})
