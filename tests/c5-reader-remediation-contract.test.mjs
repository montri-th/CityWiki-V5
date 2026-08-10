import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'
import { c5SourceNoteCoverage, localizeC5SourceNote } from '../scripts/wave-c5-source-notes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const ids = {
  lan: '9138897c-9b5b-45bb-b704-70496c5ac98d',
  gp: '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  ctk: '889ad91b-bd9e-455e-ba65-8ea51083e427',
  bkp: '03125571-d073-4bb4-9ddf-96cfdc45937e',
  its: '6ed7d283-8de3-4dd3-9301-a2227e3b7159',
}
const allIds = Object.values(ids)
const normalIds = [ids.gp, ids.ctk, ids.bkp, ids.its]

const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const loadLocale = async (id) => loadJson(path.join(release, 'locales', `${id}.json`))
const loadCandidates = async (id) => loadJson(path.join(release, 'research', id, 'candidate-ledger.json'))
const loadResearch = async (id, name) => loadJson(path.join(release, 'research', id, name))
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  displayTitle: document.locale.name,
  outputType: document.status.outputType,
  rendererVariant: document.status.rendererVariant,
})
const unique = (values) => [...new Set(values || [])]
const sameSet = (left, right) => {
  const a = unique(left).sort()
  const b = unique(right).sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const canonicalSourcesFor = (document, claimIds, language = 'th') => {
  const rows = language === 'en'
    ? document.body.localizedContent.en.claimTranslations
    : document.evidence.claimSourceMap
  const byId = new Map(rows.map((row) => [row.claimId, row]))
  return unique((claimIds || []).flatMap((claimId) => byId.get(claimId)?.sourceIds || []))
}
const assertHttpsRefs = (refs, label) => {
  assert.ok(refs.length > 0, `${label}:no-citations`)
  assert.ok(refs.every((source) => source.id && /^https:\/\//u.test(source.url)), `${label}:bad-citation`)
}
const assertBoundRow = ({ document, language, claimIds, sourceIds, label }) => {
  assert.ok(claimIds?.length > 0, `${label}:no-claims`)
  const canonical = canonicalSourcesFor(document, claimIds, language)
  assert.ok(canonical.length > 0, `${label}:no-canonical-sources`)
  assert.ok(sameSet(sourceIds, canonical), `${label}:source-union`)
}

test('C5 exact production projections pass silent provenance in both languages', () => {
  const result = spawnSync(
    process.execPath,
    [
      path.join(root, 'scripts/audit-reader-silent-provenance.mjs'),
      `--release=${release}`,
      `--locale=${allIds.join(',')}`,
    ],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(result.status, 0, result.stdout || result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.passed, true)
  assert.equal(report.checkedLocaleCount, 5)
  assert.deepEqual(report.severityCounts, { P0: 0, P1: 0, P2: 0 })
})

test('C5 projects 3–5 important bilingual source cards and keeps every locale fail closed', async () => {
  for (const id of allIds) {
    const document = await loadLocale(id)
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.publicationAuthorized, false)
    assert.equal(document.status.indexPolicy, 'noindex')
    assert.equal(document.status.sourcePublicReady, false)
    assert.ok(document.evidence.sources.length >= 3 && document.evidence.sources.length <= 5, `${document.locale.slug}:source-card-count`)
    assert.equal(document.evidence.sourceCount, document.evidence.sources.length, `${document.locale.slug}:source-count`)

    const covered = new Set(c5SourceNoteCoverage[id] || [])
    for (const source of document.evidence.sources) {
      assert.ok(covered.has(source.id), `${document.locale.slug}:${source.id}:missing-note-definition`)
      const definition = localizeC5SourceNote({ localeId: id, sourceId: source.id })
      assert.deepEqual(source.supports, definition, `${document.locale.slug}:${source.id}:saved-note`)
      assert.match(definition.th, /[ก-๙]/u, `${document.locale.slug}:${source.id}:thai-note`)
      assert.match(definition.en, /[A-Za-z]/u, `${document.locale.slug}:${source.id}:english-note`)
      assert.notEqual(definition.th, definition.en, `${document.locale.slug}:${source.id}:independent-localization`)
    }

    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.ok(story.sources.length >= 3 && story.sources.length <= 5, `${document.locale.slug}:${language}:source-card-count`)
      const governedSourceById = new Map(document.evidence.sources.map((source) => [source.id, source]))
      story.sources.forEach((source) => {
        assert.equal(source.note[language], governedSourceById.get(source.id)?.supports?.[language], `${document.locale.slug}:${language}:${source.id}:source-note`)
      })
    }
  }
})

test('C5 raw TH/EN reader modules retain exact canonical claim-to-source unions', async () => {
  for (const id of normalIds) {
    const document = await loadLocale(id)
    for (const [language, modules] of [
      ['th', document.body.supportedModules],
      ['en', document.body.localizedContent.en.supportedModules],
    ]) {
      const checkMap = (module, moduleName) => {
        for (const [field, claimIds] of Object.entries(module?.claimRefs || {})) {
          assertBoundRow({
            document,
            language,
            claimIds,
            sourceIds: module.sourceRefs?.[field],
            label: `${document.locale.slug}:${language}:${moduleName}.${field}`,
          })
        }
      }
      checkMap(modules.identity, 'identity')
      checkMap(modules.decision, 'decision')
      checkMap(modules.story, 'story')
      checkMap(modules.routeDraft, 'routeDraft')

      assert.equal(modules.story.paragraphEvidence.length, 3, `${document.locale.slug}:${language}:opening-count`)
      modules.story.paragraphEvidence.forEach((row, index) => assertBoundRow({
        document,
        language,
        claimIds: row.claimIds,
        sourceIds: row.sourceIds,
        label: `${document.locale.slug}:${language}:opening-${index + 1}`,
      }))
      for (const [groupName, rows] of [
        ['chapters', modules.story.chapters],
        ['stops', modules.routeDraft.stops],
        ['noticing', modules.noticingDraft],
        ['respect', modules.comfortRespectDraft.items],
        ['faqs', modules.faqDrafts],
      ]) {
        for (const [index, row] of (rows || []).entries()) {
          const claimIds = row.claimIds || row.claimRefs
          const sourceIds = row.sourceIds || row.sourceRefs
          assertBoundRow({ document, language, claimIds, sourceIds, label: `${document.locale.slug}:${language}:${groupName}-${index + 1}` })
        }
      }
      assert.equal(modules.faqDrafts.length, 4, `${document.locale.slug}:${language}:faq-count`)
    }
  }
})

test('C5 production reader retains citations for openings, FAQs, route rows and map scope', async () => {
  for (const id of normalIds) {
    const document = await loadLocale(id)
    for (const language of ['th', 'en']) {
      const modules = language === 'th' ? document.body.supportedModules : document.body.localizedContent.en.supportedModules
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.opening.paragraphs[language].length, 3, `${document.locale.slug}:${language}:opening-count`)
      story.opening.paragraphs[language].forEach((row, index) => {
        assertBoundRow({ document, language, claimIds: row.claimIds, sourceIds: row.sourceIds, label: `${document.locale.slug}:${language}:projected-opening-${index + 1}` })
        assertHttpsRefs(row.sourceRefs, `${document.locale.slug}:${language}:projected-opening-${index + 1}`)
      })
      assert.equal(story.faqs.length, 4, `${document.locale.slug}:${language}:faq-count`)
      story.faqs.forEach((row, index) => {
        assertBoundRow({ document, language, claimIds: row.claimIds, sourceIds: row.sourceIds, label: `${document.locale.slug}:${language}:projected-faq-${index + 1}` })
        assertHttpsRefs(row.sourceRefs, `${document.locale.slug}:${language}:projected-faq-${index + 1}`)
      })

      if (id === ids.bkp) {
        assert.equal(modules.routeDraft.routeWithheld, true)
        assert.deepEqual(story.trip.steps[language], [])
        assert.deepEqual(story.routeGuide.options, [])
        assert.equal(story.meta.recommendedDuration, null)
        assert.equal(story.hero, null)
      } else {
        const mapScope = story.routeGuide.options.find((row) => row.id === 'map-note')
        assert.ok(mapScope, `${document.locale.slug}:${language}:map-scope`)
        assertBoundRow({ document, language, claimIds: mapScope.claimIds, sourceIds: mapScope.sourceIds, label: `${document.locale.slug}:${language}:map-scope` })
        assertHttpsRefs(mapScope.sourceRefs, `${document.locale.slug}:${language}:map-scope`)
        assert.equal(story.trip.steps[language].length, modules.routeDraft.stops.length)
        assert.ok(story.trip.steps[language].every((row) => row.sourceRefs.length > 0), `${document.locale.slug}:${language}:stop-citations`)
      }
    }
  }
})

test('C5 route truth uses two Grand Palace coordinates, five park places, zero Bang Khun Phrom anchors and four distinct Itsarapab places', async () => {
  const selected = async (id) => (await loadCandidates(id)).candidates.filter((row) => row.selectedAnchor)
  const coordinateKey = (row) => `${row.coordinates.lat.toFixed(6)},${row.coordinates.lon.toFixed(6)}`

  const gp = await selected(ids.gp)
  assert.equal(gp.length, 4)
  assert.equal(new Set(gp.map(coordinateKey)).size, 2)
  assert.ok(gp.every((row) => row.boundary.relation === 'inside_core'))

  const ctk = await selected(ids.ctk)
  assert.deepEqual(ctk.map((row) => row.candidateId).sort(), [
    'ctk-cand-asean',
    'ctk-cand-flower-clock',
    'ctk-cand-literary',
    'ctk-cand-park-point',
    'ctk-cand-pond',
  ])

  assert.deepEqual(await selected(ids.bkp), [])

  const its = await selected(ids.its)
  assert.equal(its.length, 4)
  assert.equal(new Set(its.map(coordinateKey)).size, 4)
  assert.deepEqual(its.map((row) => row.candidateId).sort(), [
    'its-cand-dilfallah',
    'its-cand-station',
    'its-cand-wathong',
    'its-cand-watratch',
  ])
  assert.ok(its.every((row) => row.boundary.relation === 'inside_core'))
})

test('C5 Lan Luang stays a cited evidence pack without route, duration, CTA or hero', async () => {
  const document = await loadLocale(ids.lan)
  assert.equal(document.body.kind, 'field_verification_pack')
  assert.equal(document.media?.hero ?? null, null)
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    assert.ok(story.evidencePack)
    assert.equal(story.hero, null)
    assert.equal(story.quickAnswer, null)
    assert.deepEqual(story.trip.steps[language], [])
    assert.deepEqual(story.routeGuide.options, [])
    assert.equal(story.meta.recommendedDuration, null)
    for (const [groupName, rows] of [
      ['known', story.evidencePack.knownItems],
      ['safe', story.evidencePack.safeItems],
    ]) {
      assert.ok(rows.length > 0, `${language}:${groupName}:empty`)
      rows.forEach((row, index) => {
        assertBoundRow({ document, language, claimIds: row.claimIds, sourceIds: row.sourceIds, label: `${language}:${groupName}-${index + 1}` })
        assertHttpsRefs(row.sourceRefs, `${language}:${groupName}-${index + 1}`)
      })
    }
  }
})

test('C5 Lan Luang keeps the two opening years attached to the correct canonical publishers on every ledger surface', async () => {
  const document = await loadLocale(ids.lan)
  const sourceLedger = await loadResearch(ids.lan, 'source-ledger.json')
  const claimLedger = await loadResearch(ids.lan, 'claim-ledger.json')
  const conflictLedger = await loadResearch(ids.lan, 'conflict-ledger.json')
  const prewriting = await loadResearch(ids.lan, 'prewriting.json')
  const researchLog = await loadResearch(ids.lan, 'research-log.json')
  const qaResearch = await loadResearch(ids.lan, 'qa-research.json')
  const bySource = new Map(sourceLedger.sources.map((row) => [row.sourceId, row]))
  const yearClaim = claimLedger.claims.find((row) => row.claimId === 'lan-claim-year-conflict')
  const conflict = conflictLedger.conflicts.find((row) => row.conflictId === 'lan-conflict-market-year')

  assert.match(bySource.get('lan-src-dit').evidenceLocator, /29 มีนาคม(?: พ\.ศ\.)? 2443/u)
  assert.ok(bySource.get('lan-src-dit').supports.some((row) => /2443/u.test(row)))
  assert.doesNotMatch(JSON.stringify(bySource.get('lan-src-dit')), /publisher-stated 2442 opening year/u)
  assert.match(bySource.get('lan-src-privy').evidenceLocator, /29 มีนาคม 2442/u)
  assert.ok(bySource.get('lan-src-privy').supports.some((row) => /2442/u.test(row)))
  assert.doesNotMatch(JSON.stringify(bySource.get('lan-src-privy')), /publisher-stated 2443 opening year/u)
  assert.match(yearClaim.publicWording, /กรมการค้าภายใน[^\n]*2443[^\n]*สำนักงานพระคลังข้างที่[^\n]*2442/u)
  assert.deepEqual(conflict.positions.map((row) => row.sourceIds[0]), ['lan-src-dit', 'lan-src-privy'])
  assert.match(conflict.positions[0].statement, /2443/u)
  assert.match(conflict.positions[1].statement, /2442/u)
  assert.match(prewriting.placeTruth.strongestDetail, /กรมการค้าภายใน.*2443.*สำนักงานพระคลังข้างที่.*2442/u)
  assert.match(JSON.stringify(researchLog), /กรมการค้าภายใน.*2443.*สำนักงานพระคลังข้างที่.*2442/u)
  assert.match(JSON.stringify(qaResearch), /Department of Internal Trade.*2443.*Privy Purse Bureau.*2442/u)

  const thai = JSON.stringify(document.body.publicSeed)
  const english = JSON.stringify(document.body.localizedContent.en)
  assert.match(thai, /กรมการค้าภายใน[^\n]*2443[^\n]*สำนักงานพระคลังข้างที่[^\n]*2442/u)
  assert.match(english, /Department of Internal Trade[^\n]*2443 BE \(1900\)[^\n]*Privy Purse Bureau[^\n]*2442 BE \(1899\)/u)
  assert.equal(document.evidence.sources.find((row) => row.id === 'lan-src-dit').supports.th.includes('พ.ศ. 2443'), true)
  assert.equal(document.evidence.sources.find((row) => row.id === 'lan-src-privy').supports.th.includes('พ.ศ. 2442'), true)
})

test('C5 Bang Khun Phrom is a place-led adaptive-reuse page with one compact boundary caveat and no visit-plan affordance', async () => {
  const document = await loadLocale(ids.bkp)
  assert.deepEqual(document.evidence.sources.map((row) => row.id), [
    'bkp-src-botlc-museum',
    'bkp-src-commons-vault',
    'bkp-src-botlc-service',
    'bkp-src-bma-inventory',
    'bkp-src-wd-palace',
  ])
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const visible = JSON.stringify({
      thesis: story.thesis,
      quickAnswer: story.quickAnswer,
      facets: story.facets,
      opening: story.opening,
      chapters: story.chapters,
      noticing: story.noticing,
      respect: story.respect,
      faqs: story.faqs,
      aftertaste: story.aftertaste,
    })
    assert.match(visible, language === 'th' ? /ห้องนิรภัย[^\n]*เก็บวารสาร/u : /strong room[^\n]*stores journals/iu)
    assert.match(visible, language === 'th' ? /พ\.ศ\. 2561/u : /2018/u)
    assert.match(visible, language === 'th' ? /พิพิธภัณฑ์[^\n]*ห้องสมุด[^\n]*หอจดหมายเหตุ/u : /museum[^\n]*library[^\n]*archive/iu)
    assert.deepEqual(story.trip.steps[language], [])
    assert.deepEqual(story.routeGuide.options, [])
    assert.equal(story.meta.recommendedDuration, null)
    assert.equal(story.hero, null)
  }
  assert.equal((document.body.supportedModules.scopeNote.match(/เลยขอบด้านเหนือ/gu) || []).length, 1)
  assert.deepEqual(document.body.supportedModules.routeDraft, { routeWithheld: true, stops: [] })
})

test('C5 English first substantive mentions keep Thai originals and public copy avoids the repaired overclaims', async () => {
  const required = new Map([
    [ids.lan, ['Lan Luang Road (ถนนหลานหลวง)', 'Nang Loeng Market (ตลาดนางเลิ้ง)', 'Sala Chalerm Thani (ศาลาเฉลิมธานี)']],
    [ids.gp, ['Grand Palace (พระบรมมหาราชวัง)', 'Mani Noppharat Gate (ประตูมณีนพรัตน์)', 'Chakri Maha Prasat (พระที่นั่งจักรีมหาปราสาท)']],
    [ids.ctk, ['Chatuchak Park (สวนจตุจักร)', 'BTS Mo Chit (BTS หมอชิต)', 'MRT Chatuchak Park (MRT สวนจตุจักร)']],
    [ids.bkp, ['Bang Khun Phrom (บางขุนพรหม)', 'Bank of Thailand Learning Center (ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย)', 'Bang Khun Phrom Palace (วังบางขุนพรหม)']],
    [ids.its, ['Itsaraphap station (สถานีอิสรภาพ)', 'Wat Hong Rattanaram (วัดหงส์รัตนาราม)', 'Dilfallah Mosque (มัสยิดดินฟัลลาห์)', 'Wat Ratchasittharam (วัดราชสิทธาราม)']],
  ])
  const forbidden = /field-timed|supported story scope|reference point|distinct point|strong institutional story|active religious institutions|จุดอ้างอิง|สถาบันใกล้สถานีสี่แห่ง|open daily/iu

  for (const [id, phrases] of required) {
    const document = await loadLocale(id)
    const englishStory = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const english = JSON.stringify(englishStory)
    for (const phrase of phrases) assert.match(english, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u'), `${document.locale.slug}:${phrase}`)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const publicReader = JSON.stringify({
        thesis: story.thesis,
        quickAnswer: story.quickAnswer,
        facets: story.facets,
        opening: story.opening,
        chapters: story.chapters,
        trip: story.trip,
        routeGuide: story.routeGuide,
        evidencePack: story.evidencePack,
        faqs: story.faqs,
        review: story.review,
        sources: story.sources,
      })
      assert.doesNotMatch(publicReader, forbidden, `${document.locale.slug}:${language}`)
    }
  }
})
