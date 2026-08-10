import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const promoted = path.join(root, 'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries')
const strict = JSON.parse(await readFile(path.resolve(root, '../CityWiki/data-internal/working-geometry/strict-boundaries-v1.1.geojson'), 'utf8'))
const strictById = new Map(strict.features.map((feature) => [feature.properties.locale_id, feature]))
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const ids = [
  '87501744-217f-477d-9d1b-a4c5b54d8427',
  'a3984617-1191-4de0-b732-44cc41894887',
  '7fa1b232-c721-4e58-b599-2ca8dac81ca2',
  'b93314b0-fd62-42bd-8dd8-7dad5d19ad7e',
  '12570fc1-b6db-4fb1-b2b1-fa14fb6cf204',
]
const expectedSidecars = ['candidate-ledger.json', 'claim-ledger.json', 'conflict-ledger.json', 'entity-boundary.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json', 'research-log.json', 'source-ledger.json']
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const collectStrings = (value, output = []) => {
  if (typeof value === 'string') output.push(value)
  else if (Array.isArray(value)) value.forEach((row) => collectStrings(row, output))
  else if (value && typeof value === 'object') Object.values(value).forEach((row) => collectStrings(row, output))
  return output
}

test('C15 writes five bilingual fail-closed entity dossiers with exact sidecars', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const files = (await readdir(path.join(release, 'research', id))).filter((name) => name.endsWith('.json')).sort()
    assert.deepEqual(files, expectedSidecars)
    assert.equal(page.status.outputType, 'entity_resolution_pack')
    assert.equal(page.status.sourceStoryReady, false)
    assert.equal(page.status.activationStatus, 'not_active')
    assert.equal(page.status.publicationAuthorized, false)
    assert.equal(page.status.indexPolicy, 'noindex')
    assert.equal(page.quality.indexedPublicationBlocked, true)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'])
    assert.equal(page.media, undefined)
  }
})

test('reader bodies keep route, CTA and backstage language out', async () => {
  const backstage = /not_active|noindex|publicationAuthorized|not authorised|not authorized|\baudit\b|\bP0\b|canonical|source ledger|publication workflow|media clearance|release contract|release workflow|reference geometry|reference shape|received map|received name|drawn reference|inner ring|polygon|\bgrain(s)?\b|\bsegment(s)?\b|what the opened evidence establishes|opened sources|opened evidence|data grouping|before choosing an entity|before deciding what this story is about|before any overview is written|หลักฐานที่เปิด|แหล่งที่เปิด|จัดกลุ่มข้อมูล|ก่อนเลือกหน่วยที่จะเล่า|ก่อนเขียนภาพรวม/iu
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    assert.equal(page.body.supportedModules, undefined)
    assert.equal(page.body.localizedContent.en.supportedModules, undefined)
    assert.equal(candidates.candidates.length, 12)
    assert.equal(candidates.candidates.every((candidate) => candidate.selectedAnchor === false && candidate.coordinates === null && candidate.publishable === false), true)
    const prose = collectStrings(page.body).join('\n')
    assert.doesNotMatch(prose, backstage)
    assert.doesNotMatch(prose, /ไปเลย|ออกเดินตาม|ไปเยือน|come visit|go visit|must-visit|hidden gem/iu)
  }
})

test('Thai and English entity noticing and respect bindings are complete and specific', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const claims = await load(path.join(release, 'research', id, 'claim-ledger.json'))
    const claimIds = new Set(claims.claims.map((row) => row.claimId))
    const thKnown = page.body.publicSeed.safeToSayTh
    const enKnown = page.body.localizedContent.en.publicSeed.known
    const thQuestions = page.body.publicSeed.questionsToResolveTh
    const enQuestions = page.body.localizedContent.en.publicSeed.questions
    assert.equal(thKnown.length, claims.claims.length)
    assert.equal(enKnown.length, claims.claims.length)
    assert.equal(thQuestions.length, 4)
    assert.equal(enQuestions.length, 4)
    for (const rows of [thKnown, enKnown]) {
      assert.equal(new Set(rows.map((row) => row.title)).size, rows.length)
      assert.equal(rows.every((row) => row.text && row.noticingId && row.claimIds.length === 1 && row.claimIds.every((claimId) => claimIds.has(claimId)) && row.sourceIds.length && row.evidenceStatus), true)
      assert.equal(rows.some((row) => /รายละเอียดที่หลักฐาน|detail the evidence/iu.test(row.title)), false)
    }
    for (const rows of [thQuestions, enQuestions]) {
      assert.equal(rows.every((row) => row.text && row.respectId && row.claimIds.length && row.claimIds.every((claimId) => claimIds.has(claimId)) && row.sourceIds.length && row.guidanceStatus), true)
    }
    for (let index = 0; index < thKnown.length; index += 1) {
      assert.equal(thKnown[index].noticingId, enKnown[index].noticingId)
      assert.deepEqual([...thKnown[index].claimIds].sort(), [...enKnown[index].claimIds].sort())
      assert.deepEqual([...thKnown[index].sourceIds].sort(), [...enKnown[index].sourceIds].sort())
    }
    for (let index = 0; index < thQuestions.length; index += 1) {
      assert.equal(thQuestions[index].respectId, enQuestions[index].respectId)
      assert.deepEqual([...thQuestions[index].claimIds].sort(), [...enQuestions[index].claimIds].sort())
      assert.deepEqual([...thQuestions[index].sourceIds].sort(), [...enQuestions[index].sourceIds].sort())
    }
  }
})

test('all C15 media remain empty after explicit inventory and fresh-search review', async () => {
  for (const id of ids) {
    const media = await load(path.join(release, 'research', id, 'media-ledger.json'))
    const page = await load(path.join(release, 'locales', `${id}.json`))
    assert.deepEqual(media.mediaAssets, [])
    assert.equal(media.selectionReview.priorHeroDisposition, 'not_in_35_carryforward_baseline')
    assert.deepEqual(media.selectionReview.failedGates, ['entity_identity', 'exact_camera_coordinate_and_containment', 'story_fit'])
    assert.equal(media.selectionReview.publicProjectionIncludesMedia, false)
    assert.equal(page.media, undefined)
  }
})

test('C15 boundaries are exact promoted bytes and strict geometry, including La Salle hole and Lam Pak Chi components', async () => {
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
  const laSalle = JSON.parse(await readFile(path.join(release, 'boundaries', `${ids[2]}.geojson`)))
  const lamPakChi = JSON.parse(await readFile(path.join(release, 'boundaries', `${ids[4]}.geojson`)))
  assert.equal(laSalle.geometry.coordinates.reduce((sum, polygon) => sum + Math.max(0, polygon.length - 1), 0), 1)
  assert.equal(lamPakChi.geometry.coordinates.length, 2)
})

test('Thai and English claims retain exact source-id parity', async () => {
  for (const id of ids) {
    const page = await load(path.join(release, 'locales', `${id}.json`))
    const claimLedger = await load(path.join(release, 'research', id, 'claim-ledger.json'))
    const thai = new Map(page.evidence.claimSourceMap.map((row) => [row.claimId, [...row.sourceIds].sort()]))
    const english = page.body.localizedContent.en.claimTranslations
    assert.deepEqual([...thai.keys()].sort(), claimLedger.claims.map((row) => row.claimId).sort())
    assert.deepEqual([...thai.keys()].sort(), english.map((row) => row.claimId).sort())
    for (const row of english) assert.deepEqual([...row.sourceIds].sort(), thai.get(row.claimId))
  }
})

test('C15 receipts preserve semantic creation and honest non-saturation', async () => {
  for (const id of ids) {
    const log = await load(path.join(release, 'research', id, 'research-log.json'))
    const claims = await load(path.join(release, 'research', id, 'claim-ledger.json'))
    const candidates = await load(path.join(release, 'research', id, 'candidate-ledger.json'))
    const records = log.rounds.flatMap((round) => round.attempts.flatMap((attempt) => attempt.resultRecords))
    assert.deepEqual([...new Set(records.flatMap((record) => record.createdClaimIds || []))].sort(), claims.claims.map((row) => row.claimId).sort())
    assert.deepEqual([...new Set(records.flatMap((record) => record.createdCandidateIds || []))].sort(), candidates.candidates.map((row) => row.candidateId).sort())
    assert.equal(log.saturation.reached, false)
    assert.equal(log.saturation.allAccessibleChannelsExhausted, false)
    assert.ok(log.metrics.queryAttempts >= 30)
    assert.ok(log.metrics.independentOriginGroups >= 5)
  }
})

test('place-specific safety constraints remain visible without fabricating stories', async () => {
  const makkasan = await load(path.join(release, 'locales', `${ids[0]}.json`))
  const rajavithi = await load(path.join(release, 'locales', `${ids[1]}.json`))
  const laSalle = await load(path.join(release, 'locales', `${ids[2]}.json`))
  const ladkrabang = await load(path.join(release, 'locales', `${ids[3]}.json`))
  const lamPakChi = await load(path.join(release, 'locales', `${ids[4]}.json`))
  assert.match(JSON.stringify(makkasan.body), /112.*2565|2565.*112/u)
  assert.match(JSON.stringify(rajavithi.body), /ผู้ป่วย|ข้อมูลอ่อนไหว/u)
  assert.match(JSON.stringify(laSalle.body), /ศรีลาซาล/u)
  assert.match(JSON.stringify(laSalle.body), /ทางเท้า.*วันจริง|วันเดินทาง.*ทางเท้า/u)
  assert.match(JSON.stringify(ladkrabang.body), /สมุทรปราการ/u)
  assert.match(JSON.stringify(lamPakChi.body), /15 ครอบครัว/u)
  assert.match(JSON.stringify(lamPakChi.body), /สองส่วน/u)
})
