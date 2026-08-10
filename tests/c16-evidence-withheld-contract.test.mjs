import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const promoted = path.join(root, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const strict = JSON.parse(await readFile(path.resolve(root, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson'), 'utf8'))
const strictById = new Map(strict.features.map((feature) => [feature.properties.locale_id, feature]))
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const ids = ['2f3840f8-045a-4d5f-8b3d-98ab677597f7', '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a', 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c', '6431f89b-07b9-4c5b-b5a1-e850a49174d6', '5c332d64-049e-442d-b6ab-100f66d84163']
const sourceIds = ids.slice(1)
const selectedHeroId = '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a'
const expectedSidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const sortedUnique = (values) => [...new Set(values)].sort()
const shingles = (value, language, size = 14) => {
  const segmenter = new Intl.Segmenter(language, { granularity: 'word' })
  const words = [...segmenter.segment(String(value || '').normalize('NFKC').toLowerCase())]
    .filter((segment) => segment.isWordLike)
    .map((segment) => segment.segment)
  return new Set(Array.from(
    { length: Math.max(0, words.length - size + 1) },
    (_, index) => words.slice(index, index + size).join(' '),
  ))
}
const canonicalSourcesFor = (claimIds, claimMap) => sortedUnique(
  claimIds.flatMap((claimId) => claimMap.get(claimId) || []),
)
const assertBoundReaderRow = ({ row, claimMap, label }) => {
  assert.ok(row, `${label}: row missing`)
  assert.ok(Array.isArray(row.claimIds) && row.claimIds.length, `${label}: claim IDs missing`)
  assert.deepEqual(sortedUnique(row.sourceIds || []), canonicalSourcesFor(row.claimIds, claimMap), `${label}: canonical source union`)
  assert.deepEqual(sortedUnique((row.sourceRefs || []).map((ref) => ref.id)), sortedUnique(row.sourceIds || []), `${label}: visible source refs`)
  assert.equal((row.sourceRefs || []).every((ref) => /^https:\/\//u.test(ref.url || '')), true, `${label}: HTTPS citations`)
}

test('C16 writes five fail-closed bilingual dossiers with exact sidecars', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const files = (await readdir(path.join(release, 'research', id))).filter((name) => name.endsWith('.json')).sort()
    assert.deepEqual(files, expectedSidecars)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.quality.indexedPublicationBlocked, true)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
    assert.equal(Boolean(page.media?.hero), id === selectedHeroId)
  }
})

test('four temple drafts keep route, duration, CTA and anchors withheld while media follows live revalidation', async () => {
  for (const id of sourceIds) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    const th = page.body.supportedModules
    const en = page.body.localizedContent.en.supportedModules
    assert.equal(page.status.outputType, 'source_limited_planning_draft')
    assert.equal(th.routeDraft.routeWithheld, true)
    assert.equal(en.routeDraft.routeWithheld, true)
    assert.deepEqual(th.routeDraft.stops, [])
    assert.deepEqual(en.routeDraft.stops, [])
    assert.equal(th.decision.recommendedDuration, null)
    assert.equal(en.decision.recommendedDuration, null)
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((candidate) => candidate.selectedAnchor === false && candidate.coordinates === null && candidate.publishable === false && candidate.experiencePrimitive === true), true)
    const selected = media.mediaAssets.filter((asset) => asset.status === 'selected_hero_internal')
    assert.equal(selected.length, id === selectedHeroId ? 1 : 0)
    assert.equal(Boolean(page.media?.hero), selected.length === 1)
    if (id === '6431f89b-07b9-4c5b-b5a1-e850a49174d6' || id === '5c332d64-049e-442d-b6ab-100f66d84163') {
      assert.equal(media.selectionReview.priorHeroDisposition, 'withheld_after_revalidation')
      assert.ok(media.selectionReview.failedGates.length > 0)
    }
    assert.doesNotMatch(JSON.stringify(page.body), /ไปเลย|ออกเดินตาม|come visit|go visit|must-visit|hidden gem/iu)
  }
})

test('Liap Klong Song remains entity-only with zero visitor plan', async () => {
  const id = ids[0]
  const page = await load(path.join(release, 'locales', `${id}.json`))
  const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
  assert.equal(page.status.outputType, 'entity_resolution_pack')
  assert.equal(page.body.supportedModules, undefined)
  assert.equal(page.body.localizedContent.en.supportedModules, undefined)
  assert.equal(candidates.candidates.length, 12)
  assert.equal(candidates.candidates.every((candidate) => candidate.selectedAnchor === false && candidate.coordinates === null && candidate.publishable === false), true)
  assert.match(page.body.publicSeed.labelInDatasetTh.text, /ถนน/u)
  assert.match(page.body.publicSeed.labelInDatasetTh.text, /ซอย/u)
  assert.match(page.body.publicSeed.labelInDatasetTh.text, /โครงการ/u)
  assert.match(page.body.publicSeed.whyResolutionMattersTh.text, /ที่อยู่/u)
  assert.deepEqual(page.body.publicSeed.whyResolutionMattersTh.claimIds, ['lks-claim-unresolved'])
  assert.ok(page.body.publicSeed.whyResolutionMattersTh.sourceIds.length >= 4)
  assert.doesNotMatch(JSON.stringify(page.body), /ไปเยือน|ออกเดิน|come visit|go there/iu)
})

test('C16 promoted boundary bytes and raw geometries match exactly, including Rama IX hole', async () => {
  for (const id of ids) {
    const packagedBytes = await readFile(path.join(release, 'boundaries', `${id}.geojson`))
    const promotedBytes = await readFile(path.join(promoted, `${id}.geojson`))
    const packaged = JSON.parse(packagedBytes)
    const raw = strictById.get(id)
    assert.equal(packagedBytes.equals(promotedBytes), true)
    assert.deepEqual(packaged.geometry, raw.geometry)
    assert.equal(packaged.properties.geometry_id, raw.properties.geometry_id)
    assert.equal(['source_file_id', 'source_raw_sha256', 'actual_boundary_wkt_sha256'].some((key) => key in packaged.properties), false)
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.equal(page.boundary.geometrySha256, sha256(packagedBytes))
  }
  const rama = JSON.parse(await readFile(path.join(release, 'boundaries', '6431f89b-07b9-4c5b-b5a1-e850a49174d6.geojson')))
  assert.equal(rama.geometry.coordinates.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0), 1)
})

test('Thai and English claims and decision evidence bindings are exactly parallel', async () => {
  for (const id of sourceIds) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const claimLedger = await load(path.join(release, 'research', id, 'claim-ledger.json'))
    const thai = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, [...row.sourceIds].sort()]))
    const english = page.body.localizedContent.en.claimTranslations
    assert.deepEqual([...thai.keys()].sort(), claimLedger.claims.map((row) => row.claimId).sort())
    assert.deepEqual([...thai.keys()].sort(), english.map((row) => row.claimId).sort())
    for (const row of english) assert.deepEqual([...row.sourceIds].sort(), thai.get(row.claimId))
    for (const moduleName of ['identity', 'decision', 'story', 'routeDraft']) {
      for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        assert.deepEqual(page.body.supportedModules[moduleName][mapName], page.body.localizedContent.en.supportedModules[moduleName][mapName])
      }
    }
  }
})

test('C16 receipts preserve semantic creation counts and false saturation', async () => {
  for (const id of ids) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const claims = await load(path.join(release, 'research', id, 'claim-ledger.json'))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const records = log.rounds.flatMap((round) => round.attempts.flatMap((attempt) => attempt.resultRecords))
    const created = [...new Set(records.flatMap((record) => record.createdClaimIds || []))].sort()
    assert.deepEqual(created, claims.claims.map((row) => row.claimId).sort())
    const createdCandidates = [...new Set(records.flatMap((record) => record.createdCandidateIds || []))].sort()
    assert.deepEqual(createdCandidates, candidates.candidates.map((row) => row.candidateId).sort())
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
    for (const round of log.rounds) for (const attempt of round.attempts) {
      const semanticClaims = new Set(attempt.resultRecords.flatMap((record) => record.createdClaimIds || [])).size
      assert.equal(attempt.newClaimCount, semanticClaims)
      const semanticCandidates = new Set(attempt.resultRecords.flatMap((record) => record.createdCandidateIds || [])).size
      assert.equal(attempt.newCandidateCount, semanticCandidates)
    }
  }
})

test('Wat Bang Khun Thian Nok uses the live SURE record and fulltext with honest NRCT retirement receipts', async () => {
  const id = 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c'
  const researchDir = path.join(release, 'research', id)
  const sourceLedger = await load(path.join(researchDir, 'source-ledger.json'))
  const log = await load(path.join(researchDir, 'research-log.json'))
  const records = log.rounds.flatMap((round) => round.attempts.flatMap((attempt) => attempt.resultRecords || []))
  const byId = new Map(sourceLedger.sources.map((source) => [source.sourceId, source]))
  const abstractUrl = 'https://sure.su.ac.th/xmlui/handle/123456789/1521'
  const fulltextUrl = 'https://sure.su.ac.th/xmlui/bitstream/handle/123456789/1521/Fulltext.pdf?isAllowed=y&sequence=1'
  const retiredUrls = [
    'https://doi.nrct.go.th/ListDoi/Download/329446?Resolve_DOI=10.14457%2FSU.the.2006.178',
    'https://doi.nrct.go.th/ListDoi/Download/329450?Resolve_DOI=10.14457%2FSU.the.2006.178',
  ]
  assert.equal(byId.get('wbn-src-thesis-abstract').canonicalUrl, abstractUrl)
  assert.equal(byId.get('wbn-src-thesis-ch2').canonicalUrl, fulltextUrl)
  assert.match(byId.get('wbn-src-thesis-ch2').evidenceLocator, /f1dbd28056ea3afcb25900b7116483be9fe660e9c56e80ff55605424b434b6de/u)
  assert.equal([abstractUrl, fulltextUrl].every((url) => records.some((record) => record.resultUrl === url && record.disposition === 'selected_source')), true)
  assert.equal(retiredUrls.every((url) => records.some((record) => record.resultUrl === url && record.disposition === 'rejected_other_documented_reason' && /404/iu.test(record.rejectionReason || ''))), true)
  assert.equal(log.rounds.flatMap((round) => round.attempts).some((attempt) => attempt.query === abstractUrl && attempt.accessOutcome === 'network_or_tool_failure'), false)
})

test('place-specific integrity constraints are preserved', async () => {
  const chom = await load(path.join(release, 'locales', '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a.json'))
  const nok = await load(path.join(release, 'locales', 'fe0b749e-bab6-45c7-9b19-607c6cddcd7c.json'))
  const rama = await load(path.join(release, 'locales', '6431f89b-07b9-4c5b-b5a1-e850a49174d6.json'))
  const phra = await load(path.join(release, 'locales', '5c332d64-049e-442d-b6ab-100f66d84163.json'))
  assert.match(JSON.stringify(chom.body), /วัดราชโอรสาราม/u)
  assert.match(JSON.stringify(nok.body), /ผู้วิจัย/u)
  assert.match(JSON.stringify(nok.body), /คนปัจจุบัน/u)
  assert.match(JSON.stringify(rama.body), /เจตนา/u)
  assert.match(JSON.stringify(rama.body), /ไม่ใช่ผลประเมิน/u)
  assert.match(JSON.stringify(phra.body), /กิจกรรมทางศาสนา/u)
  assert.match(JSON.stringify(phra.body), /ไม่.*ความหมาย.*เพียงมิติการเมือง/u)
})

test('every substantive C16 reader surface keeps its canonical citations in Thai and English', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: id, slug: page.locale.slug },
        language,
      })
      const claimRows = language === 'en'
        ? page.body.localizedContent.en.claimTranslations
        : page.evidence.claimSourceMap
      const claimMap = new Map(claimRows.map((row) => [row.claimId, row.sourceIds]))
      if (id === ids[0]) {
        const pack = story.evidencePack
        assertBoundReaderRow({ row: { claimIds: story.heroClaimIds, sourceIds: story.heroSourceIds, sourceRefs: story.heroSourceRefs }, claimMap, label: `${id}:${language}:hero` })
        for (const [groupName, rows] of Object.entries({
          known: pack.knownItems,
          reason: pack.reasonItems,
          safe: pack.safeItems,
          next: pack.nextItems,
        })) rows.forEach((row, index) => assertBoundReaderRow({ row, claimMap, label: `${id}:${language}:${groupName}:${index}` }))
        continue
      }
      const surfaces = [
        { label: 'hero', row: { claimIds: story.heroClaimIds, sourceIds: story.heroSourceIds, sourceRefs: story.heroSourceRefs } },
        { label: 'quick', row: { claimIds: story.quickAnswerClaimIds, sourceIds: story.quickAnswerSourceIds, sourceRefs: story.quickAnswerSourceRefs } },
        { label: 'opening-heading', row: { claimIds: story.opening.headingClaimIds, sourceIds: story.opening.headingSourceIds, sourceRefs: story.opening.headingSourceRefs } },
        { label: 'aftertaste', row: { claimIds: story.aftertasteClaimIds, sourceIds: story.aftertasteSourceIds, sourceRefs: story.aftertasteSourceRefs } },
        ...story.facets.map((row, index) => ({ label: `facet-${index}`, row })),
        ...story.opening.paragraphs[language].map((row, index) => ({ label: `opening-${index}`, row })),
        ...story.chapters.map((row, index) => ({ label: `chapter-${index}`, row })),
        ...story.noticing.map((row, index) => ({ label: `noticing-${index}`, row })),
        ...story.respect.map((row, index) => ({ label: `respect-${index}`, row })),
        ...story.faqs.map((row, index) => ({ label: `faq-${index}`, row })),
      ]
      for (const surface of surfaces) assertBoundReaderRow({ row: surface.row, claimMap, label: `${id}:${language}:${surface.label}` })
    }
  }
})

test('C16 source cards are place-led and independently localized', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    for (const source of page.evidence.sources) {
      assert.equal(typeof source.supports?.th, 'string', `${id}:${source.id}: Thai note`)
      assert.equal(typeof source.supports?.en, 'string', `${id}:${source.id}: English note`)
      assert.match(source.supports.th, /[ก-๙]/u, `${id}:${source.id}: Thai note language`)
      assert.match(source.supports.en, /[A-Za-z]/u, `${id}:${source.id}: English note language`)
      assert.notEqual(source.supports.th, source.supports.en, `${id}:${source.id}: localized notes must differ`)
      assert.doesNotMatch(`${source.supports.th}\n${source.supports.en}`, /workflow|search path|canonical|ใช้แหล่ง|หลักฐาน|ยืนยัน|verified|confirmed|evidence/iu)
    }
  }
})

test('English first substantive mentions retain source-given Thai originals', async () => {
  const expectedPairs = new Map([
    [ids[0], ['Liap Khlong Song Road (ถนนเลียบคลองสอง)', 'Khlong Sam Wa (เขตคลองสามวา)', 'Bang Chan (แขวงบางชัน)']],
    [ids[1], ['Wat Chom Thong (วัดจอมทอง)', 'Wat Ratcha Orasaram (วัดราชโอรสารามราชวรวิหาร)']],
    [ids[2], ['Wat Bang Khun Thian Nok (วัดบางขุนเทียนนอก)', 'Wat Pho (วัดพระเชตุพน)']],
    [ids[3], ['King Rama IX Golden Jubilee Temple (วัดพระราม 9 กาญจนาภิเษก)', 'Huai Khwang District (เขตห้วยขวาง)']],
    [ids[4], ['Wat Phra Si Mahathat, Bang Khen (วัดพระศรีมหาธาตุ บางเขน)', 'Wat Prachathipatai (วัดประชาธิปไตย)', 'Wat Phra Si Mahathat station (สถานีวัดพระศรีมหาธาตุ)']],
  ])
  for (const [id, pairs] of expectedPairs) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const publicEnglish = JSON.stringify(page.body.localizedContent.en)
    for (const pair of pairs) assert.ok(publicEnglish.includes(pair), `${id}: missing ${pair}`)
  }
})

test('opening and chapter prose are complementary rather than duplicated', async () => {
  for (const id of sourceIds) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    for (const modules of [page.body.supportedModules, page.body.localizedContent.en.supportedModules]) {
      const openings = modules.story.paragraphs.map((row) => row.text.trim())
      const chapters = modules.story.chapters.map((row) => row.body.trim())
      for (const opening of openings) for (const chapter of chapters) assert.notEqual(opening, chapter, `${id}: duplicate opening/chapter prose`)
    }
  }
})

test('C16 reader caveats and respect notes do not reuse fourteen-word boilerplate', async () => {
  for (const language of ['th', 'en']) {
    const pages = []
    for (const id of sourceIds) {
      const page = await load(path.join(release, 'locales', `${id}.json`))
      const story = outputDocumentToStory({
        document: page,
        entry: { localeId: id, slug: page.locale.slug },
        language,
      })
      pages.push({
        id,
        strings: [
          story.opening.honestNote,
          ...story.respect.flatMap((row) => [row.title, row.body]),
        ].filter(Boolean),
      })
    }
    for (let leftIndex = 0; leftIndex < pages.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < pages.length; rightIndex += 1) {
        const left = pages[leftIndex]
        const right = pages[rightIndex]
        const leftShingles = new Set(left.strings.flatMap((text) => [...shingles(text, language)]))
        const overlap = right.strings
          .flatMap((text) => [...shingles(text, language)])
          .find((phrase) => leftShingles.has(phrase))
        assert.equal(overlap, undefined, `${language}: ${left.id} and ${right.id} repeat: ${overlap}`)
      }
    }
  }
})

test('C16 exact reader projection passes the silent-provenance gate', () => {
  const result = spawnSync(process.execPath, [
    path.join(root, 'scripts/audit-reader-silent-provenance.mjs'),
    `--release=${release}`,
    `--locale=${ids.join(',')}`,
  ], { cwd: root, encoding: 'utf8' })
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
})
