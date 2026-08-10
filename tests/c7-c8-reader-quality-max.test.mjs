import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const promotedBoundaryRoot = path.join(projectRoot, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const locales = Object.freeze([
  ['746242dc-d017-4a18-ab79-4e97b74dfab4', 'suan-mali', 'source_limited_planning_draft', 'Suan Mali (สวนมะลิ)'],
  ['bbe945f8-ca7f-4841-be46-a05dc04a9fc5', 'sang-hee', 'source_limited_planning_draft', 'Sang Hee (ซังฮี้)'],
  ['d553ab57-abc8-4b95-a7a1-8b66e60253d5', 'klongtoei-market', 'source_limited_planning_draft', 'Khlong Toei Market (ตลาดคลองเตย)'],
  ['9d8062bb-f8a9-431d-8b97-06f855e178cf', 'rama-3-east', 'field_verification_pack', 'Rama 3-East (พระราม 3-ตะวันออก)'],
  ['184a78b7-c0ed-4f47-825a-7689219dc8b9', 'bang-rak', 'source_limited_planning_draft', 'Bang Rak (บางรัก)'],
  ['9fd5ff21-20da-431f-8b24-9528124ea504', 'ari', 'source_limited_planning_draft', 'Ari (อารีย์)'],
  ['e427d510-3e61-4053-a28b-92b4143e7e0b', 'wat-arun', 'source_limited_planning_draft', 'Wat Arun (วัดอรุณ)'],
  ['ff64f2e9-8739-47d1-ac1b-9240d70089ed', 'sam-peng', 'source_limited_planning_draft', 'Sampheng (สำเพ็ง)'],
  ['97c9edab-8cde-4616-b4a0-5c5b1e3049ca', 'misagavan', 'entity_resolution_pack', 'Misagavan (มิสกวัน)'],
  ['f2d3acd4-0320-4033-8cb9-f7ec18125db0', 'ratchada-east', 'field_verification_pack', 'Ratchada-East (รัชดา-ตะวันออก)'],
])
const expectedSidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']
const forbiddenPublicWorkflow = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const visibleOnly = (value) => {
  if (Array.isArray(value)) return value.map(visibleOnly)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['claimIds', 'sourceIds', 'sourceRefs'].includes(key))
    .map(([key, entry]) => [key, visibleOnly(entry)]))
}

const loadLocale = async (localeId) => JSON.parse(await readFile(path.join(releaseRoot, 'locales', `${localeId}.json`), 'utf8'))
const uniqueSorted = (values) => [...new Set(values || [])].sort()

function canonicalSources(page, claimIds) {
  const byClaim = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  return uniqueSorted(claimIds.flatMap((claimId) => {
    assert.ok(byClaim.has(claimId), `${page.locale.slug}: missing canonical claim ${claimId}`)
    return byClaim.get(claimId)
  }))
}

function assertBound(page, row, message) {
  assert.ok(row?.claimIds?.length, `${message}: claimIds`)
  assert.ok(row?.sourceIds?.length, `${message}: sourceIds`)
  assert.ok(row?.sourceRefs?.length, `${message}: sourceRefs`)
  const expected = canonicalSources(page, row.claimIds)
  assert.deepEqual(uniqueSorted(row.sourceIds), expected, `${message}: canonical source union`)
  assert.deepEqual(uniqueSorted(row.sourceRefs.map((ref) => ref.id)), expected, `${message}: adjacent references`)
  assert.ok(row.sourceRefs.every((ref) => /^https:\/\//u.test(ref.url)), `${message}: HTTPS references`)
}

test('C7/C8 exact reader projection has bounded bilingual sources and silent provenance', async () => {
  for (const [localeId, slug, , englishName] of locales) {
    const page = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry: { localeId, slug, rank: page.locale.rank }, language })
      assert.ok(story.sources.length >= 3 && story.sources.length <= 5, `${slug}/${language}: three-to-five source cards`)
      for (const source of story.sources) {
        const raw = page.evidence.sources.find((row) => row.id === source.id)
        assert.equal(typeof raw?.supports, 'object', `${slug}/${language}/${source.id}: localized note object`)
        assert.match(raw.supports.th, /\p{Script=Thai}/u, `${slug}/${source.id}: Thai note`)
        assert.match(raw.supports.en, /[A-Za-z]/u, `${slug}/${source.id}: English note`)
        assert.match(source.url, /^https:\/\//u, `${slug}/${source.id}: HTTPS card`)
      }
      const visible = JSON.stringify(visibleOnly({
        thesis: story.thesis,
        quickAnswer: story.quickAnswer,
        facets: story.facets,
        opening: story.opening,
        chapters: story.chapters,
        respect: story.respect,
        noticing: story.noticing,
        faqs: story.faqs,
        pack: story.evidencePack,
        review: { scopeNote: story.review.scopeNote, limitations: story.review.limitations },
        sources: story.sources.map((source) => source.note),
      }))
      assert.doesNotMatch(visible, forbiddenPublicWorkflow, `${slug}/${language}: no reader-visible QA narration`)
      if (language === 'en') assert.ok(visible.includes(englishName), `${slug}: first English place use retains Thai original`)
    }
  }
})

test('C7/C8 material rows use exact canonical claim/source unions and adjacent HTTPS citations', async () => {
  for (const [localeId, slug, outputType] of locales) {
    const page = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry: { localeId, slug, rank: page.locale.rank }, language })
      if (outputType === 'source_limited_planning_draft') {
        story.opening.paragraphs[language].forEach((row, index) => assertBound(page, row, `${slug}/${language}/opening/${index}`))
        story.chapters.forEach((row, index) => assertBound(page, row, `${slug}/${language}/chapter/${index}`))
        story.faqs.forEach((row, index) => assertBound(page, row, `${slug}/${language}/faq/${index}`))
        assert.equal(story.routeGuide.mapNote, null, `${slug}/${language}: no uncited loose map note`)
        const modules = language === 'th' ? page.body.supportedModules : page.body.localizedContent.en.supportedModules
        assert.equal(modules.routeDraft.mapNoteCitationPlacement, 'route_option', `${slug}/${language}: governed map-note placement`)
        const mapClaimIds = modules.routeDraft.claimRefs.mapNote
        const mapSourceIds = modules.routeDraft.sourceRefs.mapNote
        assert.ok(mapClaimIds.length && mapSourceIds.length, `${slug}/${language}: raw map-note binding`)
        assert.deepEqual(uniqueSorted(mapSourceIds), canonicalSources(page, mapClaimIds), `${slug}/${language}: canonical raw map-note union`)
        assert.ok(mapSourceIds.every((sourceId) => /^https:\/\//u.test(page.evidence.sources.find((source) => source.id === sourceId)?.url)), `${slug}/${language}: raw map-note HTTPS refs`)
      } else {
        for (const key of ['knownItems', 'reasonItems', 'safeItems']) {
          story.evidencePack[key].forEach((row, index) => assertBound(page, row, `${slug}/${language}/${key}/${index}`))
        }
      }
    }
  }
})

test('C7/C8 keep fail-closed release, route, media and exact boundary safeguards', async () => {
  const heroIds = new Set([
    'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
    'e427d510-3e61-4053-a28b-92b4143e7e0b',
  ])
  for (const [localeId, slug, outputType] of locales) {
    const page = await loadLocale(localeId)
    assert.equal(page.status.outputType, outputType)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.status.promotionRequired, true)
    assert.equal(Boolean(page.media?.hero), heroIds.has(localeId), `${slug}: governed hero disposition`)
    const [packagedBoundary, promotedBoundary] = await Promise.all([
      readFile(path.join(releaseRoot, 'boundaries', `${localeId}.geojson`)),
      readFile(path.join(promotedBoundaryRoot, `${localeId}.geojson`)),
    ])
    assert.deepEqual(packagedBoundary, promotedBoundary, `${slug}: promoted boundary exact bytes`)
    const sidecars = (await readdir(path.join(releaseRoot, 'research', localeId))).filter((name) => name.endsWith('.json')).sort()
    assert.deepEqual(sidecars, expectedSidecars, `${slug}: exact sidecars`)

    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document: page, entry: { localeId, slug, rank: page.locale.rank }, language })
      assert.equal(story.meta.recommendedDuration, null, `${slug}/${language}: no duration`)
      assert.deepEqual(story.trip.steps[language] || [], [], `${slug}/${language}: no route steps`)
      const visitorOptions = story.routeGuide.options.filter((row) => row.id !== 'map-note')
      assert.deepEqual(visitorOptions, [], `${slug}/${language}: no route instruction options`)
    }
  }
})
