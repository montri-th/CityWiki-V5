import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { normalizeFaqItems, outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const rows = [
  ['57ccce24-5da4-41c0-8bc3-9762993033c9', 'entity_resolution_pack'],
  ['6e33e929-aa4e-4a80-84ae-3518a455a198', 'entity_resolution_pack'],
  ['f7a3d414-68df-4183-9f1a-cadbc938136b', 'source_limited_planning_draft'],
  ['57ffb878-d940-4f19-a80d-8ea42546f2d2', 'field_verification_pack'],
  ['ff834ac5-2cb7-4ca3-be9e-0585de208c9a', 'source_limited_planning_draft'],
]
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  name: document.locale.name,
  releaseId: document.releaseId,
})
const collect = (value, out = []) => {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collect(row, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collect(row, out))
  return out
}
const canonicalSourceIds = (claimIds, claimMap) => [...new Set(claimIds.flatMap((claimId) => claimMap.get(claimId) || []))]
const assertBoundRow = (row, claimMap, context) => {
  assert.ok(row.claimIds.length > 0, `${context}: claimIds`)
  assert.deepEqual(row.sourceIds, canonicalSourceIds(row.claimIds, claimMap), `${context}: canonical source union`)
  assert.equal(row.sourceRefs.length, row.sourceIds.length, `${context}: rendered citations`)
}
const unique = (values) => [...new Set(values)]
const assertReaderBinding = (binding, expectedClaimIds, expectedSourceIds, context) => {
  assert.deepEqual(binding.claimIds, expectedClaimIds, `${context}: exact claim IDs`)
  assert.deepEqual(binding.sourceIds, expectedSourceIds, `${context}: canonical source union`)
  assert.deepEqual(binding.sourceRefs.map((source) => source.id), expectedSourceIds, `${context}: visible source refs`)
  assert.equal(new Set(binding.sourceRefs.map((source) => source.id)).size, binding.sourceRefs.length, `${context}: no duplicate source IDs`)
  assert.ok(binding.sourceRefs.every((source) => /^https:\/\//u.test(source.url)), `${context}: safe citation links`)
}

test('C12 keeps its fixed distribution and fail-closed policy', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.status.outputType, type)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.status.publicationAuthorized, false)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
  }
})

test('C12 withholds anchors, operational routes, duration, CTA and media', async () => {
  for (const [id, type] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((row) => row.selectedAnchor === false && row.coordinates == null), true)
    assert.equal(page.route, undefined)
    assert.equal(page.duration, undefined)
    assert.equal(page.media, undefined)
    assert.equal(media.mediaAssets.length, 0)
    if (type === 'source_limited_planning_draft') {
      assert.equal(page.body.supportedModules.routeDraft.routeWithheld, true)
      assert.equal(page.body.supportedModules.routeDraft.stops.length, 0)
      assert.equal(page.body.supportedModules.routeDraft.steps.length, 0)
      assert.deepEqual(Object.keys(page.body.supportedModules.routeDraft).sort(), ['routeWithheld', 'steps', 'stops'])
      assert.equal(page.body.supportedModules.decision.recommendedDuration, null)
    }
  }
})

test('C12 source-limited FAQs retain exact bindings and render adjacent source references in both languages', async () => {
  for (const id of ['f7a3d414-68df-4183-9f1a-cadbc938136b', 'ff834ac5-2cb7-4ca3-be9e-0585de208c9a']) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    const claimMap = new Map(document.evidence.claimSourceMap.map((claim) => [claim.claimId, claim.sourceIds]))
    for (const language of ['th', 'en']) {
      const modules = language === 'th' ? document.body.supportedModules : document.body.localizedContent.en.supportedModules
      assert.equal(modules.faqDrafts.length, 5)
      for (const faq of modules.faqDrafts) {
        assert.ok(faq.claimIds.length > 0)
        const expectedSourceIds = [...new Set(faq.claimIds.flatMap((claimId) => claimMap.get(claimId) || []))]
        assert.deepEqual(faq.sourceIds, expectedSourceIds)
      }
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.faqs.length, 5)
      assert.ok(story.faqs.every((faq) => faq.sourceRefs.length > 0))
      assert.deepEqual(story.trip.steps[language], [])
      assert.equal(story.trip.friction, null)
      assert.deepEqual(story.routeGuide.options, [])
      assert.equal(story.routeGuide.intro, null)
      assert.equal(story.routeGuide.mapNote, null)
    }
  }
})

test('all five C12 readers project exact first-surface citations in Thai and English', async () => {
  for (const [id, type] of rows) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    for (const language of ['th', 'en']) {
      const claimRows = language === 'th'
        ? document.evidence.claimSourceMap
        : document.body.localizedContent.en.claimTranslations
      const claimMap = new Map(claimRows.map((claim) => [claim.claimId, claim.sourceIds]))
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })

      if (type !== 'source_limited_planning_draft') {
        const firstIdentityRow = story.evidencePack.knownItems[0]
        assert.ok(firstIdentityRow, `${id}:${language}: first identity row`)
        assertReaderBinding({
          claimIds: story.heroClaimIds,
          sourceIds: story.heroSourceIds,
          sourceRefs: story.heroSourceRefs,
        }, firstIdentityRow.claimIds, firstIdentityRow.sourceIds, `${id}:${language}: TextHero thesis`)
        continue
      }

      const modules = language === 'th'
        ? document.body.supportedModules
        : document.body.localizedContent.en.supportedModules
      const fieldBinding = (container, field) => {
        const claimIds = container.claimRefs[field]
        const sourceIds = canonicalSourceIds(claimIds, claimMap)
        assert.deepEqual(container.sourceRefs[field], sourceIds, `${id}:${language}:${field}: declared/canonical parity`)
        return { claimIds, sourceIds }
      }
      const truth = fieldBinding(modules.identity, 'truthStatement')
      const pullLine = fieldBinding(modules.story, 'pullLine')
      const quickAnswer = fieldBinding(modules.identity, 'quickAnswer')
      const goodFor = fieldBinding(modules.decision, 'goodFor')
      const lessIdealFor = fieldBinding(modules.decision, 'lessIdealFor')
      const mainFriction = fieldBinding(modules.decision, 'mainFriction')
      const heroClaims = unique([...truth.claimIds, ...pullLine.claimIds])
      const heroSources = unique(heroClaims.flatMap((claimId) => claimMap.get(claimId) || []))

      assertReaderBinding({
        claimIds: story.heroClaimIds,
        sourceIds: story.heroSourceIds,
        sourceRefs: story.heroSourceRefs,
      }, heroClaims, heroSources, `${id}:${language}: TextHero identity and thesis`)
      assertReaderBinding({
        claimIds: story.quickAnswerClaimIds,
        sourceIds: story.quickAnswerSourceIds,
        sourceRefs: story.quickAnswerSourceRefs,
      }, quickAnswer.claimIds, quickAnswer.sourceIds, `${id}:${language}: Quick Answer`)

      const facets = new Map(story.facets.map((facet) => [facet.icon, facet]))
      for (const [icon, expected, label] of [
        ['book', truth, 'identity'],
        ['heart', pullLine, 'thesis'],
        ['check', goodFor, 'fit'],
        ['x', lessIdealFor, 'misfit'],
        ['alert', mainFriction, 'friction'],
      ]) {
        const facet = facets.get(icon)
        assert.ok(facet, `${id}:${language}:${label} facet`)
        assertReaderBinding(facet, expected.claimIds, expected.sourceIds, `${id}:${language}:${label} facet`)
      }
    }
  }
})

test('shared reader renders those citations at first mention and keeps the boundary human and later', async () => {
  const appSource = await readFile(path.join(root, 'src/App.jsx'), 'utf8')
  const boundarySource = await readFile(path.join(root, 'src/locale-boundary.jsx'), 'utf8')

  assert.match(appSource, /<CitationLinks refs=\{story\.heroSourceRefs\} lang=\{lang\} \/>/u)
  assert.match(appSource, /<CitationLinks refs=\{story\.quickAnswerSourceRefs\} lang=\{lang\} \/>/u)
  // facet citations moved to the compact ledger-number form in the
  // source-ledger round; the binding beside the facet is what matters here,
  // not whether the source name is spelled out again in the body.
  assert.match(appSource, /<CitationLinks refs=\{facet\.sourceRefs\} lang=\{lang\}/u)
  assert.match(appSource, /seen\.has\(source\.href\)/u)

  const evidenceBody = appSource.indexOf('<EvidenceOnlyBody')
  const evidenceBoundary = appSource.indexOf('{localeBoundary}', evidenceBody)
  const quickAnswer = appSource.indexOf('<QuickAnswer')
  const storyBody = appSource.indexOf('<StoryBody', quickAnswer)
  const storyBoundary = appSource.indexOf('{localeBoundary}', storyBody)
  assert.ok(evidenceBody >= 0 && evidenceBoundary > evidenceBody, 'evidence decision content precedes its boundary')
  assert.ok(quickAnswer >= 0 && storyBody > quickAnswer && storyBoundary > storyBody, 'source-limited decision and story content precede its boundary')
  assert.doesNotMatch(appSource, /boundaryAfterQuickAnswer/u)

  assert.match(boundarySource, /ขอบเขตนี้ใช้กำหนดวงเรื่องของ CityWiki/u)
  assert.match(boundarySource, /This boundary frames the CityWiki story/u)
  assert.doesNotMatch(boundarySource, /locale_id|topology|EPSG|RFC 7946|WGS 84|release owner|generator|QA (?:note|status)|claim mapping/iu)
  assert.doesNotMatch(boundarySource, /<details|<dl|<dt|<dd/u)
})

test('FAQ normalization remains backward-compatible for unbound rows', () => {
  assert.deepEqual(normalizeFaqItems([{ q: 'Question?', a: 'Answer.' }]), [{ q: 'Question?', a: 'Answer.', claimIds: [], sourceIds: [], sourceRefs: [] }])
})

test('all C12 public source notes are bilingual reader copy', async () => {
  const forbidden = /search path|search area|market POI|workflow|schema|canonical followup|คำค้น|ผลค้น/iu
  for (const [id] of rows) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    for (const source of document.evidence.sources) {
      assert.ok(source.supports.th, `${id}:${source.id}:th`)
      assert.ok(source.supports.en, `${id}:${source.id}:en`)
      assert.doesNotMatch(`${source.supports.th}\n${source.supports.en}`, forbidden)
    }
  }
})

test('Khlong Mon–Khlong Jek and Taling Chan render bound identity label and reason rows in Thai and English', async () => {
  const expected = {
    '57ccce24-5da4-41c0-8bc3-9762993033c9': {
      labelClaims: ['kmj-claim-separate'],
      labelSources: ['kmj-src-action-plan', 'kmj-src-canal-inventory'],
      reasonClaims: ['kmj-claim-unresolved'],
      reasonSources: ['kmj-src-action-plan', 'kmj-src-canal-inventory', 'kmj-src-thairath-road'],
    },
    '6e33e929-aa4e-4a80-84ae-3518a455a198': {
      labelClaims: ['tlc-claim-unresolved'],
      labelSources: ['tlc-src-general', 'tlc-src-school', 'tlc-src-rail-2026', 'tlc-src-bts-study'],
      reasonClaims: ['tlc-claim-unresolved'],
      reasonSources: ['tlc-src-general', 'tlc-src-school', 'tlc-src-rail-2026', 'tlc-src-bts-study'],
    },
  }
  for (const [id, binding] of Object.entries(expected)) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const label = story.evidencePack.knownItems[0]
      const reason = story.evidencePack.reasonItems[0]
      assert.deepEqual(label.claimIds, binding.labelClaims, `${id}:${language}:label claims`)
      assert.deepEqual(label.sourceIds, binding.labelSources, `${id}:${language}:label sources`)
      assert.equal(label.sourceRefs.length, binding.labelSources.length, `${id}:${language}:label citations`)
      assert.deepEqual(reason.claimIds, binding.reasonClaims, `${id}:${language}:reason claims`)
      assert.deepEqual(reason.sourceIds, binding.reasonSources, `${id}:${language}:reason sources`)
      assert.equal(reason.sourceRefs.length, binding.reasonSources.length, `${id}:${language}:reason citations`)
    }
  }
})

test('Taling Chan keeps the standalone temple lead discovery-only and out of every public identity row', async () => {
  const id = '6e33e929-aa4e-4a80-84ae-3518a455a198'
  const document = await load(path.join(release, 'locales', `${id}.json`))
  const publicText = collect(document.body).join('\n')
  assert.doesNotMatch(publicText, /ตลาดน้ำ วัด|วัด หรือสถาบัน|floating market, temple|temple or institution/iu)
  const receipt = await load(path.join(release, 'research', id, 'geometry-poi-discovery-receipt.json'))
  const templeLead = receipt.discoveryLeads.find((row) => row.candidateId === 'osm:way/379125932')
  assert.equal(templeLead.discoveryStatus, 'discovery_only_not_claim_evidence')
  assert.equal(templeLead.canonicalSourceReopenRequired, true)
  assert.equal(receipt.canonicalFollowupBindings.some((row) => row.leadCandidateId === templeLead.candidateId), false)
})

test('Deves-North English field-readiness rows use canonical keys, English copy and exact citations', async () => {
  const id = '57ffb878-d940-4f19-a80d-8ea42546f2d2'
  const document = await load(path.join(release, 'locales', `${id}.json`))
  const localizedSeed = document.body.localizedContent.en.publicSeed
  assert.ok(Array.isArray(localizedSeed.known))
  assert.ok(Array.isArray(localizedSeed.safeUse))
  assert.ok(Array.isArray(localizedSeed.questions))
  assert.equal(localizedSeed.safeUseNow, undefined)
  assert.equal(localizedSeed.needsFieldCheck, undefined)
  const claimMap = new Map(document.evidence.claimSourceMap.map((claim) => [claim.claimId, claim.sourceIds]))
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    assert.equal(story.evidencePack.safeItems.length, 4)
    assert.equal(story.evidencePack.questionItems.length, 4)
    story.evidencePack.safeItems.forEach((row, index) => assertBoundRow(row, claimMap, `${language}:safe:${index}`))
    story.evidencePack.questionItems.forEach((row, index) => assertBoundRow(row, claimMap, `${language}:question:${index}`))
    story.evidencePack.nextItems.forEach((row, index) => assertBoundRow(row, claimMap, `${language}:next:${index}`))
    if (language === 'en') {
      assert.match(story.evidencePack.safeItems[0].text, /two-day event hours/iu)
      assert.match(story.evidencePack.questionItems[0].text, /Does North mean/iu)
      assert.doesNotMatch(story.evidencePack.safeItems.map((row) => row.text).join('\n'), /แยกเวลา|ใช้ชื่อไทย|งดเส้นทาง/u)
    }
  }

  const legacy = structuredClone(document)
  const legacySeed = legacy.body.localizedContent.en.publicSeed
  legacySeed.safeUseNow = legacySeed.safeUse
  legacySeed.needsFieldCheck = legacySeed.questions
  delete legacySeed.safeUse
  delete legacySeed.questions
  const legacyStory = outputDocumentToStory({ document: legacy, entry: entryFor(legacy), language: 'en' })
  assert.equal(legacyStory.evidencePack.safeItems.length, 4)
  assert.equal(legacyStory.evidencePack.questionItems.length, 4)
  assert.match(legacyStory.evidencePack.safeItems[0].text, /two-day event hours/iu)
})

test('Bon Marché transport copy preserves the evidence gap without implying rail absence', async () => {
  const id = 'ff834ac5-2cb7-4ca3-be9e-0585de208c9a'
  const document = await load(path.join(release, 'locales', `${id}.json`))
  const thai = document.body.supportedModules.identity.quickAnswer
  const english = document.body.localizedContent.en.supportedModules.identity.quickAnswer
  assert.doesNotMatch(thai, /รถไฟถึงหน้า/u)
  assert.doesNotMatch(thai, /ไม่มี(?:รถไฟ|สถานีรถไฟ)|รถไฟไม่ถึง/u)
  assert.doesNotMatch(english, /rail at the door/iu)
  assert.doesNotMatch(english, /\bno (?:rail|train)|rail is unavailable|train does not reach/iu)
  assert.match(thai, /ระยะและสภาพทางจากรถไฟถึงตลาด/u)
  assert.match(thai, /จุดลง/u)
  assert.match(thai, /ทางข้าม/u)
  assert.match(thai, /ทางเข้า/u)
  assert.match(thai, /ทางกลับ/u)
  assert.match(english, /distance and walking conditions from rail to market/iu)
  assert.match(english, /alighting point/iu)
  assert.match(english, /crossings/iu)
  assert.match(english, /entrance/iu)
  assert.match(english, /return/iu)
  assert.equal(document.body.supportedModules.routeDraft.routeWithheld, true)
  assert.deepEqual(document.body.supportedModules.routeDraft.stops, [])
  assert.deepEqual(document.body.supportedModules.routeDraft.steps, [])
})

test('C12 Thai evidence-readiness gaps and next actions use concrete entrance language', async () => {
  for (const id of ['6e33e929-aa4e-4a80-84ae-3518a455a198', 'f7a3d414-68df-4183-9f1a-cadbc938136b', '57ffb878-d940-4f19-a80d-8ea42546f2d2']) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    const qualityCopy = collect(document.quality).join('\n')
    assert.doesNotMatch(qualityCopy, /ธรณี/u)
    assert.match(document.quality.gaps.find((gap) => gap.code === 'c12_gap_2').descriptionTh, /จุดทางเข้า/u)
    assert.match(document.quality.nextActionsTh[1], /จุดทางเข้า/u)
  }
})

test('C12 public reader copy uses direct source and question language instead of trust-state labels', async () => {
  const forbiddenThai = /ยืนยัน/u
  const forbiddenEnglish = /\b(?:verify|verified|verification|unverified|confirm|confirms|confirmed|confirmation)\b/iu
  for (const [id] of rows) {
    const document = await load(path.join(release, 'locales', `${id}.json`))
    const readerCopy = [
      ...collect(document.audience),
      ...collect(document.body),
      ...collect(document.evidence.sources.map((source) => source.supports)),
      ...collect(document.quality),
    ].join('\n')
    assert.doesNotMatch(readerCopy, forbiddenThai, `${id}: Thai trust-state wording`)
    assert.doesNotMatch(readerCopy, forbiddenEnglish, `${id}: English trust-state wording`)
  }
})

test('C12 exact reader projection passes the silent-provenance gate including visible review copy', () => {
  const result = spawnSync(
    process.execPath,
    [
      path.join(root, 'scripts/audit-reader-silent-provenance.mjs'),
      `--release=${release}`,
      `--locale=${rows.map(([id]) => id).join(',')}`,
    ],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(result.status, 0, result.stdout || result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.passed, true)
  assert.equal(report.checkedLocaleCount, rows.length)
  assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
})

test('C12 reader prose excludes backstage production language', async () => {
  const backstage = /not_active|noindex|publicationAuthorized|\baudit\b|canonical|source ledger|claim ledger|release workflow|media clearance|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|what the opened evidence establishes|opened evidence|opened sources|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
  for (const [id] of rows) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.doesNotMatch(collect(page.body).join('\n'), backstage)
  }
})

test('C12 source-limited pages retain place-specific reader value while route stays withheld', async () => {
  const tung = await load(path.join(release, 'locales', 'f7a3d414-68df-4183-9f1a-cadbc938136b.json'))
  const bon = await load(path.join(release, 'locales', 'ff834ac5-2cb7-4ca3-be9e-0585de208c9a.json'))
  assert.match(collect(tung.body).join('\n'), /สุสาน|หลุมฝัง|cemetery|graves/iu)
  assert.match(collect(tung.body).join('\n'), /ออกกำลัง|exercise/iu)
  assert.match(collect(bon.body).join('\n'), /ผัง|หมวด|directory|categor/iu)
  assert.match(collect(bon.body).join('\n'), /2540|1997/iu)
})

test('C12 receipts show real channel rounds and honest non-saturation', async () => {
  for (const [id] of rows) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const attempts = log.rounds.flatMap((round) => round.attempts)
    assert.ok(attempts.length >= 25)
    assert.ok(log.rounds.filter((round) => round.attempts.length).length >= 3)
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
  }
})
