import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { specs } from '../scripts/wave-c11-specs.mjs'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const rows = [
  ['b1d3a414-359c-487c-9ff1-a383ce6e6d75', 'entity_resolution_pack', { contained: 17, near_edge: 19, outside: 0 }],
  ['deff5057-ff5e-43fc-bd4f-1c2ae0719719', 'entity_resolution_pack', { contained: 17, near_edge: 1, outside: 0 }],
  ['1eba4285-b0f8-4f67-8c1c-13f92c307ac9', 'field_verification_pack', { contained: 16, near_edge: 11, outside: 1 }],
  ['5d23d51b-af54-4bed-b6bd-5595782155d2', 'field_verification_pack', { contained: 17, near_edge: 0, outside: 0 }],
  ['f4746f48-02a1-4750-b4b8-c8413e8ac700', 'field_verification_pack', { contained: 15, near_edge: 6, outside: 1 }],
]
const specById = new Map(specs.map((spec) => [spec.locale.id, spec]))
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const collect = (value, out = []) => {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collect(row, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collect(row, out))
  return out
}
const hasKey = (value, pattern) => {
  if (Array.isArray(value)) return value.some((row) => hasKey(row, pattern))
  if (!value || typeof value !== 'object') return false
  return Object.entries(value).some(([key, row]) => pattern.test(key) || hasKey(row, pattern))
}
const unique = (values) => [...new Set((values || []).filter(Boolean))]
const sameSet = (left, right) => assert.deepEqual([...unique(left)].sort(), [...unique(right)].sort())

test('C11 keeps its fixed 2 entity + 3 field distribution fail closed', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.status.outputType, type)
    assert.equal(page.body.kind, type)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.status.publicationAuthorized, false)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
  }
})

test('C11 publishes no anchors, route, duration, CTA, media or hero', async () => {
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((row) => row.selectedAnchor === false && row.coordinates == null), true)
    assert.equal(page.route, undefined)
    assert.equal(page.duration, undefined)
    assert.equal(page.cta, undefined)
    assert.equal(page.media, undefined)
    assert.equal(media.mediaAssets.length, 0)
    assert.equal(hasKey(page.body, /^(route|routes|stops|duration|recommendedDuration|cta|hero)$/iu), false)
  }
})

test('C11 geometry-assisted discoveries remain internal leads with exact ring relations', async () => {
  const input = await load(path.join(release, 'inputs/c11-spatial-discovery.json'))
  const inputById = new Map(input.locales.map((row) => [row.localeId, row]))
  for (const [id, , expectedCounts] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const spatial = await load(path.join(release, 'research', id, 'spatial-discovery.json'))
    const inputRow = inputById.get(id)
    assert.ok(inputRow)
    assert.equal(spatial.boundary.sha256, page.boundary.geometrySha256)
    assert.equal(spatial.boundary.geometryType, 'MultiPolygon')
    assert.deepEqual(spatial.relationCounts, expectedCounts)
    assert.equal(Object.values(spatial.relationCounts).reduce((sum, count) => sum + count, 0), spatial.candidateCount)
    assert.equal(spatial.candidates.length, spatial.candidateCount)
    assert.equal(spatial.entityResolutionChange, 'none_map_discovery_did_not_resolve_label_owner_or_intended_grain')
    assert.equal(spatial.safeguards.discoveryLeadOnly, true)
    assert.equal(spatial.safeguards.provesEntityIdentity, false)
    assert.equal(spatial.safeguards.provesOfficialBoundary, false)
    assert.equal(spatial.safeguards.provesCurrentOperation, false)
    assert.equal(spatial.safeguards.provesAccessOrRoute, false)
    assert.equal(spatial.safeguards.selectedPublicAnchorCount, 0)
    assert.equal(spatial.method.exactContainment, true)
    assert.equal(spatial.method.multiPolygonComponentsHandled, true)
    assert.equal(spatial.method.interiorRingsExcluded, true)
    assert.equal(spatial.candidates.every((candidate) => ['contained', 'near_edge', 'outside'].includes(candidate.spatialRelation)), true)
    assert.equal(spatial.candidates.every((candidate) => candidate.containmentMethod === 'exact_point_in_multipolygon_with_hole_exclusion'), true)
    assert.equal(spatial.candidates.every((candidate) => candidate.allowedUse === 'discovery keyword only'), true)
    assert.equal(spatial.keywordSeeds.every((seed) => seed.spatialRelation !== 'outside'), true)
    assert.deepEqual(spatial.relationCounts, inputRow.relationCounts)
  }
})

test('C11 receipts are result-level, broad and honestly non-saturated', async () => {
  for (const [id] of rows) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const attempts = log.rounds.flatMap((round) => round.attempts)
    assert.ok(attempts.length >= 33)
    assert.ok(log.rounds.filter((round) => round.attempts.length).length >= 3)
    assert.equal(attempts.every((attempt) => Array.isArray(attempt.resultRecords)), true)
    assert.equal(attempts.every((attempt) => attempt.accessOutcome && attempt.executedAt && attempt.receiptOrigin), true)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
    assert.equal(log.researchLazinessFailure, false)
  }
})

test('C11 reader prose is bilingual, bound and free of backstage wording', async () => {
  const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.doesNotMatch(collect(page.body).join('\n'), backstage)
    const th = page.body.publicSeed
    const en = page.body.localizedContent.en.publicSeed
    if (type === 'entity_resolution_pack') {
      assert.equal(th.safeToSayTh.length, page.evidence.claimMapCount)
      assert.equal(th.questionsToResolveTh.length, 4)
      assert.equal(en.known.length, page.evidence.claimMapCount)
      assert.equal(en.questions.length, 4)
    } else {
      assert.equal(th.knownNowTh.length, page.evidence.claimMapCount)
      assert.equal(th.needsFieldCheckTh.length, 4)
      assert.equal(en.known.length, page.evidence.claimMapCount)
      assert.equal(en.needsFieldCheck.length, 4)
    }
  }
})

test('C11 exact reader surfaces retain canonical citations and bilingual source notes', async () => {
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.ok(page.evidence.sources.length >= 3 && page.evidence.sources.length <= 5)
    for (const source of page.evidence.sources) {
      assert.equal(typeof source.supports, 'object')
      assert.match(source.supports.th, /\p{Script=Thai}/u)
      assert.match(source.supports.en, /[A-Za-z]/u)
    }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry: { localeId: id, slug: page.locale.slug }, language })
      const claims = language === 'en' ? page.body.localizedContent.en.claimTranslations : page.evidence.claimSourceMap
      const claimById = new Map(claims.map((claim) => [claim.claimId, claim]))
      const boundRows = [
        ...story.evidencePack.knownItems,
        ...story.evidencePack.reasonItems,
        ...story.evidencePack.safeItems,
        ...story.evidencePack.questionItems,
        ...story.evidencePack.nextItems,
      ]
      assert.ok(boundRows.length > 0)
      for (const item of boundRows) {
        assert.ok(item.claimIds.length > 0, `${page.locale.slug} ${language} missing claimIds: ${item.text}`)
        assert.ok(item.sourceIds.length > 0, `${page.locale.slug} ${language} missing sourceIds: ${item.text}`)
        const canonical = unique(item.claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []))
        sameSet(item.sourceIds, canonical)
        sameSet(item.sourceRefs.map((ref) => ref.id), item.sourceIds)
        assert.equal(item.sourceRefs.every((ref) => ref.url.startsWith('https://')), true)
      }
    }
  }
})

test('C11 gap, reader-decision and localization sidecars are complete but do not claim independent review', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const gapLedger = await load(path.join(release, 'research', id, 'gap-ledger.json'))
    const bindings = await load(path.join(release, 'research', id, 'reader-decision-bindings.json'))
    const localization = await load(path.join(release, 'research', id, 'localization-dossier.json'))
    const spec = specById.get(id)
    assert.ok(spec)
    assert.equal(gapLedger.gapCount, spec.unresolvedGaps.length)
    assert.equal(gapLedger.openGapCount, gapLedger.gapCount)
    assert.equal(gapLedger.saturationReached, false)
    assert.equal(gapLedger.gaps.every((gap) => gap.status === 'open' && gap.saturationEffect === 'keeps_saturation_false'), true)
    assert.equal(bindings.outputType, type)
    assert.equal(bindings.knownBindings.length, page.evidence.claimMapCount)
    assert.equal(bindings.questionBindings.length, 4)
    assert.equal(bindings.allBindingsMechanicallyComplete, true)
    assert.deepEqual(bindings.readerDecisionState, {
      exactDestinationResolved: false,
      safeKnownDistinctionsAvailable: true,
      unresolvedQuestionsExposed: true,
      routePublished: false,
      durationPublished: false,
      itineraryCtaPublished: false,
      heroPublished: false,
    })
    assert.equal(bindings.independentReaderReviewCompleted, false)
    assert.equal(localization.claimCount, page.evidence.claimMapCount)
    assert.equal(localization.translationCount, page.evidence.claimMapCount)
    assert.equal(Object.values(localization.checks).every((value) => value === true || value === 0), true)
    assert.equal(localization.independentLanguageReviewCompleted, false)
    assert.equal(localization.publicationAuthorized, false)
  }
})
