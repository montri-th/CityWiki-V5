import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'
import { specs as c1Specs } from '../scripts/wave-c1-specs.mjs'
import { specs as c2Specs } from '../scripts/wave-c2-specs.mjs'
import { buildC1QualityMaxThaiModules } from '../scripts/wave-c1-quality-max-remediation.mjs'
import { buildC1C2EnglishLocalization } from '../scripts/wave-c1-c2-english-localizations.mjs'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const localeIds = Object.freeze([
  '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  '4799a097-2826-41c1-94c3-3cdd193ed0e6',
])
const c2LocaleId = '4799a097-2826-41c1-94c3-3cdd193ed0e6'
const specsById = new Map(
  [...c1Specs, ...c2Specs].map((spec) => [spec.id || spec.locale.id, spec]),
)
const sortedSet = (values) => [...new Set(values || [])].sort()
const activeRouteResidue = /1\.5\s*[–-]\s*2|2\s*[–-]\s*3|วงสั้น|วงวัดดอกไม้|วงภายนอก|วงภายใน|แผนจบวง|ย่อวง|learning circuit|short loop|Wat Dokmai loop|exterior circuit|interior circuit|planned anchor points|Allow 1\.5\s*[–-]\s*2|Allow 2\s*[–-]\s*3/iu
const visitCta = /\b(?:book now|start this route|visit now)\b|จองเลย|เริ่มเส้นทาง|ไปเลย/iu
const internalReviewLanguage = /\b(?:verified|confirmed|unverified|evidence)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const internalBindingKeys = new Set([
  'evidenceBindingContractVersion',
  'evidenceStatus',
  'claimRefs',
  'sourceRefs',
  'claimIds',
  'sourceIds',
])
const visibleStringsIn = (value) => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(visibleStringsIn)
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !internalBindingKeys.has(key))
      .flatMap(([, nested]) => visibleStringsIn(nested))
  }
  return []
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  name: document.locale.name,
  releaseId: document.releaseId,
})

async function sourceBuiltDocument(localeId) {
  const spec = specsById.get(localeId)
  assert.ok(spec, `${localeId}: source spec`)
  const scaffold = await readJson(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const mappedClaims = scaffold.evidence.claimSourceMap.map((row) => ({
    claimId: row.claimId,
    sourceIds: row.sourceIds,
  }))
  const thaiModules = localeId === c2LocaleId
    ? structuredClone(spec.public.modules)
    : buildC1QualityMaxThaiModules({ spec, mappedClaims })
  const english = buildC1C2EnglishLocalization({
    localeId,
    thaiBody: { kind: 'source_limited_planning_draft', supportedModules: thaiModules },
    mappedClaims,
  })
  const document = structuredClone(scaffold)
  document.body.supportedModules = thaiModules
  document.body.limitationsTh = [...spec.public.limitationsTh]
  document.body.localizedContent = { en: english }
  const claimTextById = new Map(spec.claims.map((row) => [
    row.id || row.claimId,
    row.publicText || row.publicWording || row.text,
  ]))
  document.evidence.claimSourceMap = document.evidence.claimSourceMap.map((row) => ({
    ...row,
    claimText: claimTextById.get(row.claimId) || row.claimText,
  }))
  document.quality = {
    ...document.quality,
    strengthsTh: structuredClone(spec.public.strengthsTh),
    gaps: structuredClone(spec.public.gaps),
    nextActionsTh: structuredClone(spec.public.nextActionsTh),
  }
  return document
}

function exactBoundField(document, modules, moduleName, fieldName, label) {
  const claimIds = modules[moduleName].claimRefs[fieldName]
  const sourceIds = modules[moduleName].sourceRefs[fieldName]
  assert.ok(claimIds.length, `${label}: claim refs`)
  assert.ok(sourceIds.length, `${label}: source refs`)
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  assert.deepEqual(
    sortedSet(sourceIds),
    sortedSet(claimIds.flatMap((claimId) => canonical.get(claimId) || [])),
    `${label}: canonical source union`,
  )
}

test('three editorially rejected C1/C2 routes are withheld exactly in source-built TH/EN modules', async () => {
  for (const localeId of localeIds) {
    const document = await sourceBuiltDocument(localeId)
    const languageModules = {
      th: document.body.supportedModules,
      en: document.body.localizedContent.en.supportedModules,
    }
    for (const [language, modules] of Object.entries(languageModules)) {
      assert.deepEqual(
        modules.routeDraft,
        { routeWithheld: true, stops: [] },
        `${document.locale.slug}:${language}: exact raw withheld route`,
      )
      assert.equal(modules.decision.recommendedDuration, null)
      assert.equal(Object.hasOwn(modules.decision, 'recommendedDuration'), true)
      for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        assert.equal(
          Object.hasOwn(modules.decision[mapName], 'recommendedDuration'),
          false,
          `${document.locale.slug}:${language}:${mapName}: no null-duration shell`,
        )
      }
      for (const fieldName of ['goodFor', 'lessIdealFor', 'mainFriction']) {
        exactBoundField(document, modules, 'decision', fieldName, `${document.locale.slug}:${language}:${fieldName}`)
      }
      assert.match(
        modules.decision.mainFriction,
        language === 'th' ? /ยังไม่แสดงเส้นทาง/u : /No route is shown/u,
      )
      const readerBytes = JSON.stringify(modules)
      assert.doesNotMatch(readerBytes, activeRouteResidue, `${document.locale.slug}:${language}: route/duration residue`)
      assert.doesNotMatch(readerBytes, visitCta, `${document.locale.slug}:${language}: visit CTA`)
      assert.doesNotMatch(
        visibleStringsIn(modules).join('\n'),
        internalReviewLanguage,
        `${document.locale.slug}:${language}: internal review language`,
      )
    }

    const th = languageModules.th
    const en = languageModules.en
    assert.equal(th.routeDraft.routeWithheld, en.routeDraft.routeWithheld)
    for (const [moduleName, fields] of Object.entries({
      identity: ['truthStatement', 'quickAnswer'],
      decision: ['goodFor', 'lessIdealFor', 'mainFriction'],
      story: ['headline', 'pullLine', 'aftertaste'],
    })) {
      for (const fieldName of fields) {
        assert.deepEqual(
          sortedSet(en[moduleName].claimRefs[fieldName]),
          sortedSet(th[moduleName].claimRefs[fieldName]),
          `${document.locale.slug}:${moduleName}.${fieldName}: claim parity`,
        )
        assert.deepEqual(
          sortedSet(en[moduleName].sourceRefs[fieldName]),
          sortedSet(th[moduleName].sourceRefs[fieldName]),
          `${document.locale.slug}:${moduleName}.${fieldName}: source parity`,
        )
        assert.equal(
          en[moduleName].evidenceStatus[fieldName],
          th[moduleName].evidenceStatus[fieldName],
          `${document.locale.slug}:${moduleName}.${fieldName}: status parity`,
        )
      }
    }
    for (const [surfaceName, thaiRows, englishRows] of [
      ['story.paragraphs', th.story.paragraphs, en.story.paragraphs],
      ['story.chapters', th.story.chapters, en.story.chapters],
      ['faqDrafts', th.faqDrafts, en.faqDrafts],
      ['noticingDraft', th.noticingDraft, en.noticingDraft],
      ['comfortRespectDraft.items', th.comfortRespectDraft.items, en.comfortRespectDraft.items],
    ]) {
      assert.equal(englishRows.length, thaiRows.length, `${document.locale.slug}:${surfaceName}: row parity`)
      for (let index = 0; index < thaiRows.length; index += 1) {
        assert.deepEqual(
          englishRows[index].claimIds,
          thaiRows[index].claimIds,
          `${document.locale.slug}:${surfaceName}[${index}]: claim parity`,
        )
        assert.deepEqual(
          sortedSet(englishRows[index].sourceIds),
          sortedSet(thaiRows[index].sourceIds),
          `${document.locale.slug}:${surfaceName}[${index}]: source parity`,
        )
      }
    }
  }
})

test('production reader projection emits no route, trip, duration or CTA for the exact three locales', async () => {
  for (const localeId of localeIds) {
    const document = await sourceBuiltDocument(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.meta.recommendedDuration, null, `${document.locale.slug}:${language}: duration`)
      assert.deepEqual(story.meta.recommendedDurationClaimIds, [])
      assert.deepEqual(story.meta.recommendedDurationSourceIds, [])
      assert.deepEqual(story.meta.recommendedDurationSourceRefs, [])
      assert.deepEqual(story.trip.steps[language], [], `${document.locale.slug}:${language}: trip steps`)
      assert.equal(story.trip.friction, null, `${document.locale.slug}:${language}: trip friction`)
      assert.equal(story.routeGuide.intro, null, `${document.locale.slug}:${language}: route intro`)
      assert.deepEqual(story.routeGuide.introClaimIds, [])
      assert.deepEqual(story.routeGuide.introSourceIds, [])
      assert.deepEqual(story.routeGuide.introSourceRefs, [])
      assert.deepEqual(story.routeGuide.options, [], `${document.locale.slug}:${language}: route options`)
      assert.equal(story.routeGuide.mapNote, null)
      assert.equal(story.routeGuide.driverText, null)
      assert.equal(story.routeGuide.isDraft, false)
      const visibleReaderBytes = JSON.stringify({
        quickAnswer: story.quickAnswer,
        facets: story.facets,
        opening: story.opening,
        chapters: story.chapters,
        routeGuide: story.routeGuide,
        trip: story.trip,
        respect: story.respect,
        noticing: story.noticing,
        faqs: story.faqs,
        aftertaste: story.aftertaste,
        review: story.review,
      })
      assert.doesNotMatch(visibleReaderBytes, activeRouteResidue, `${document.locale.slug}:${language}: projected residue`)
      assert.doesNotMatch(visibleReaderBytes, visitCta, `${document.locale.slug}:${language}: projected CTA`)
    }
  }
})

test('Somanas keeps the spatial fact on an exact cited noticing surface after route withholding', async () => {
  const document = await sourceBuiltDocument(c2LocaleId)
  const expectedClaims = ['somanas-claim-reference-map-scope']
  const expectedSources = [
    'somanas-src-spatial-provenance',
    'somanas-src-onab',
    'somanas-src-finearts-architecture',
    'somanas-src-sac-murals',
    'somanas-src-chula-viharn',
  ]
  for (const language of ['th', 'en']) {
    const modules = language === 'th'
      ? document.body.supportedModules
      : document.body.localizedContent.en.supportedModules
    const raw = modules.noticingDraft.find((row) => row.noticingId === 'somanas-noticing-6')
    assert.deepEqual(raw.claimIds, expectedClaims)
    assert.deepEqual(sortedSet(raw.sourceIds), sortedSet(expectedSources))
    assert.match(raw.detail, language === 'th' ? /สถานที่ที่ศึกษาไว้ทั้งสี่/u : /four studied place reference points/iu)

    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const projected = story.noticing.find((row) => row.id === 'somanas-noticing-6')
    assert.deepEqual(projected.claimIds, expectedClaims)
    assert.deepEqual(sortedSet(projected.sourceIds), sortedSet(expectedSources))
    assert.deepEqual(sortedSet(projected.sourceRefs.map((row) => row.id)), sortedSet(expectedSources))
    assert.ok(projected.sourceRefs.every((row) => new URL(row.url).protocol === 'https:'))
  }
})

test('Sathu synthesis claim points to its exact reader-visible truth statement', async () => {
  const localeId = 'd4b7a040-2175-4948-85ee-7a312e4c43c4'
  const spec = specsById.get(localeId)
  const document = await sourceBuiltDocument(localeId)
  const claim = spec.claims.find((row) => row.id === 'satu-claim-synthesis')
  assert.ok(claim)
  assert.deepEqual(claim.jsonPointers, ['/body/supportedModules/identity/truthStatement'])
  assert.equal(claim.text, document.body.supportedModules.identity.truthStatement)
})
