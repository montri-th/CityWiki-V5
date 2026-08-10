import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const releaseRoot = join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)

const ids = {
  wang: 'ace339cf-74c1-430e-919e-480934a78c6f',
  yak: '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  sam: 'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  ratchaprasong: '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  sathu: 'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  klong: 'e72716f7-5237-4aa7-aa09-c213fdae78fb',
  somanas: '4799a097-2826-41c1-94c3-3cdd193ed0e6',
  kasetsart: 'b0f6b251-46cc-4704-9b60-d8b318fbd094',
  ratchayothin: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d',
  deves: '8ddb4be2-e46b-464f-8ed9-0c66ab8e0913',
}

const normalIds = [
  ids.wang,
  ids.sam,
  ids.ratchaprasong,
  ids.sathu,
  ids.somanas,
  ids.kasetsart,
  ids.ratchayothin,
]
const packIds = [ids.yak, ids.klong, ids.deves]
const allIds = [...normalIds, ...packIds]
const routeWithheldIds = new Set([ids.ratchaprasong, ids.sathu, ids.somanas])

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const loadPage = (id) => readJson(join(releaseRoot, 'locales', `${id}.json`))
const loadResearch = (id, name) => readJson(join(releaseRoot, 'research', id, name))
const uniqueCount = (values) => new Set(values).size
const asSet = (values) => [...new Set(values)].sort()
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

test('C1+C2 retain type and publication guardrails, including all three withheld packs', async () => {
  const expectedTypes = new Map([
    ...normalIds.map((id) => [id, 'source_limited_planning_draft']),
    [ids.yak, 'field_verification_pack'],
    [ids.klong, 'entity_resolution_pack'],
    [ids.deves, 'field_verification_pack'],
  ])

  for (const id of allIds) {
    const page = await loadPage(id)
    assert.equal(page.status.outputType, expectedTypes.get(id), page.locale.slug)
    assert.equal(page.status.activationStatus, 'not_active', page.locale.slug)
    assert.equal(page.status.publicationAuthorized, false, page.locale.slug)
    assert.equal(page.status.indexPolicy, 'noindex', page.locale.slug)
    assert.equal(page.quality.indexedPublicationBlocked, true, page.locale.slug)
    assert.deepEqual(page.locale.availableLanguages, ['th', 'en'], page.locale.slug)
  }

  for (const id of packIds) {
    const page = await loadPage(id)
    const candidates = await loadResearch(id, 'candidate-ledger.json')
    assert.equal(page.body.supportedModules, undefined, `${page.locale.slug}: no story modules`)
    assert.equal(candidates.candidates.filter((row) => row.selectedAnchor).length, 0, page.locale.slug)
    assert.equal(page.body.localizedContent.en.supportedModules, undefined, page.locale.slug)
    assert.doesNotMatch(JSON.stringify(page.body), /recommendedDuration|visitCta|routeDraft/iu, page.locale.slug)
  }
})

test('all seven planning drafts implement the canonical bilingual evidence-binding contract', async () => {
  const allowedModuleStatuses = new Set([
    'source_bound',
    'source_bound_with_live_check',
    'editorial_synthesis_from_bound_claims',
    'editorial_allowance_from_supported_scope_not_field_timed',
    'withheld',
  ])
  const activeRouteRequired = {
    identity: ['truthStatement', 'quickAnswer'],
    decision: ['goodFor', 'lessIdealFor', 'recommendedDuration', 'mainFriction'],
    story: ['headline', 'pullLine', 'aftertaste'],
    routeDraft: ['arrival', 'timing', 'friction'],
  }
  const withheldRouteRequired = {
    identity: ['truthStatement', 'quickAnswer'],
    decision: ['goodFor', 'lessIdealFor', 'mainFriction'],
    story: ['headline', 'pullLine', 'aftertaste'],
  }

  for (const id of normalIds) {
    const page = await loadPage(id)
    const claimLedger = await loadResearch(id, 'claim-ledger.json')
    const sourceLedger = await loadResearch(id, 'source-ledger.json')
    const candidateLedger = await loadResearch(id, 'candidate-ledger.json')
    const validClaims = new Set(claimLedger.claims.map((row) => row.claimId))
    const validSources = new Set(sourceLedger.sources.map((row) => row.sourceId))
    const publicSources = new Set(page.evidence.sources.map((row) => row.id))
    const th = page.body.supportedModules
    const en = page.body.localizedContent.en.supportedModules
    const routeWithheld = routeWithheldIds.has(id)

    assert.equal(th.evidenceBindingContractVersion, 'citywiki-reader-evidence-binding-v1')
    assert.equal(en.evidenceBindingContractVersion, th.evidenceBindingContractVersion)
    for (const [moduleName, fields] of Object.entries(routeWithheld ? withheldRouteRequired : activeRouteRequired)) {
      for (const field of fields) {
        for (const modules of [th, en]) {
          assert.ok(modules[moduleName].claimRefs[field]?.length, `${page.locale.slug}:${moduleName}.${field}: claims`)
          assert.ok(modules[moduleName].sourceRefs[field]?.length, `${page.locale.slug}:${moduleName}.${field}: sources`)
          assert.ok(allowedModuleStatuses.has(modules[moduleName].evidenceStatus[field]), `${page.locale.slug}:${moduleName}.${field}: status`)
          assert.ok(modules[moduleName].claimRefs[field].every((ref) => validClaims.has(ref)))
          assert.ok(modules[moduleName].sourceRefs[field].every((ref) => validSources.has(ref) && publicSources.has(ref)))
        }
        assert.deepEqual(asSet(en[moduleName].claimRefs[field]), asSet(th[moduleName].claimRefs[field]))
        assert.deepEqual(asSet(en[moduleName].sourceRefs[field]), asSet(th[moduleName].sourceRefs[field]))
      }
    }

    if (routeWithheld) {
      for (const modules of [th, en]) {
        assert.deepEqual(modules.routeDraft, { routeWithheld: true, stops: [] }, `${page.locale.slug}: exact withheld route`)
        assert.equal(modules.decision.recommendedDuration, null, `${page.locale.slug}: null duration`)
        for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
          assert.equal(
            Object.hasOwn(modules.decision[mapName], 'recommendedDuration'),
            false,
            `${page.locale.slug}:${mapName}: no null-duration binding shell`,
          )
        }
      }
    }

    assert.deepEqual(en.routeDraft.stops.map((stop) => stop.candidateId), th.routeDraft.stops.map((stop) => stop.candidateId))
    for (let index = 0; index < th.routeDraft.stops.length; index += 1) {
      const thaiStop = th.routeDraft.stops[index]
      const englishStop = en.routeDraft.stops[index]
      for (const stop of [thaiStop, englishStop]) {
        assert.ok(stop.claimRefs.length > 0)
        assert.ok(stop.sourceRefs.length > 0)
        assert.equal(stop.evidenceStatus, 'source_bound_with_live_conditions')
        assert.deepEqual(asSet(stop.sourceIds), asSet(stop.sourceRefs))
        assert.doesNotMatch(stop.role, /(^|\s)[a-z][a-z0-9]*(?:_[a-z0-9]+)+(?:\s|$)/u)
      }
      assert.deepEqual(asSet(englishStop.claimRefs), asSet(thaiStop.claimRefs))
      assert.deepEqual(asSet(englishStop.sourceRefs), asSet(thaiStop.sourceRefs))
    }
    assert.ok(candidateLedger.candidates.every((row) => row.candidateClass && row.basket), page.locale.slug)
  }
})

test('active-route duration choices preserve scope, caveats and Thai-English numeric parity', async () => {
  const expectations = new Map([
    [ids.wang, { range: /2–3/, th: /พิพิธภัณฑ์หนึ่งแห่ง.*ทางมาและทางกลับ.*ยังไม่ได้จับเวลา/su, en: /one museum.*outward and return.*not been timed end to end/su }],
    [ids.sam, { range: /2–3/, th: /ทางออก.*พักในสวน.*ยังไม่จับเวลา/su, en: /choose an exit.*rest in the park.*not been timed end to end/su }],
    [ids.kasetsart, { range: /3–4/, th: /หอสมุดหรือพิพิธภัณฑ์เพียงหนึ่ง.*ตัดจุดในอาคารออกได้ทั้งหมด/su, en: /library or one museum.*Skip every indoor stop.*not been field-timed/su }],
    [ids.ratchayothin, { range: /2–3/, th: /ตัดจุดสำนักงาน.*ทางข้าม.*สภาพอากาศ.*ไม่เอื้อ/su, en: /drop the office edge.*checked crossing.*weather.*not been field-timed/su }],
  ])

  for (const [id, expected] of expectations) {
    const page = await loadPage(id)
    const th = page.body.supportedModules.decision.recommendedDuration
    const en = page.body.localizedContent.en.supportedModules.decision.recommendedDuration
    assert.match(th, expected.range, page.locale.slug)
    assert.match(en, expected.range, page.locale.slug)
    assert.match(th, expected.th, `${page.locale.slug}:th`)
    assert.match(en, expected.en, `${page.locale.slug}:en`)
  }
})

test('story openings, noticing and respect copy are locale-specific rather than template filler', async () => {
  const signatureDetails = new Map([
    [ids.wang, /สองทางเข้าตลาด|วังหลัง 1/u],
    [ids.sam, /ประตูคุกเก่า|พิพิธภัณฑ์ย้ายแล้ว/u],
    [ids.ratchaprasong, /สิบแปดจุดเชื่อม/u],
    [ids.sathu, /สิบเอ็ดคอร์ส/u],
    [ids.somanas, /จิตรกรรมสิบประเภทระหว่างหน้าต่าง/u],
    [ids.kasetsart, /หนึ่งร้อยสามสิบหกเฮกตาร์/u],
    [ids.ratchayothin, /อุโมงค์ปี 2561.*สถานีปี 2562/u],
  ])
  const headlineSet = new Set()
  const aftertasteSet = new Set()

  for (const [id, signature] of signatureDetails) {
    const page = await loadPage(id)
    const th = page.body.supportedModules
    const en = page.body.localizedContent.en.supportedModules
    assert.match(th.story.headline, signature, page.locale.slug)
    assert.ok(th.story.paragraphs.length >= 3, page.locale.slug)
    assert.ok(en.story.paragraphs.length >= 3, page.locale.slug)
    assert.ok(th.story.aftertaste.length >= 60, page.locale.slug)
    assert.ok(en.story.aftertaste.length >= 60, page.locale.slug)
    assert.equal(th.noticingDraft.length, en.noticingDraft.length, page.locale.slug)
    assert.ok(th.noticingDraft.length >= 6, page.locale.slug)
    assert.equal(th.comfortRespectDraft.items.length, en.comfortRespectDraft.items.length, page.locale.slug)
    assert.ok(en.comfortRespectDraft.items.every((row) => row.title && row.note))
    assert.ok(en.comfortRespectDraft.items.every((row) => !/^Respect cue\b/i.test(row.title)))
    headlineSet.add(th.story.headline)
    aftertasteSet.add(th.story.aftertaste)
  }
  assert.equal(headlineSet.size, normalIds.length)
  assert.equal(aftertasteSet.size, normalIds.length)
})

test('packaged boundary paths and hashes resolve exactly; Sam Yot retains its negative geometry rule', async () => {
  for (const id of allIds) {
    const localeFile = join(releaseRoot, 'locales', `${id}.json`)
    const page = await readJson(localeFile)
    const entityFile = join(releaseRoot, 'research', id, 'entity-boundary.json')
    const entity = await readJson(entityFile)
    const publicBoundaryFile = resolve(dirname(localeFile), page.boundary.geometryPath)
    const entityBoundaryFile = resolve(dirname(entityFile), entity.geometry.geometryPath)
    assert.equal(publicBoundaryFile, entityBoundaryFile, page.locale.slug)
    const boundaryBytes = await readFile(publicBoundaryFile)
    assert.equal(sha256(boundaryBytes), page.boundary.geometrySha256, page.locale.slug)
    assert.equal(sha256(boundaryBytes), entity.geometry.geometrySha256, page.locale.slug)
  }

  const sam = await loadPage(ids.sam)
  const samBoundary = await readJson(join(releaseRoot, 'boundaries', `${ids.sam}.geojson`))
  assert.equal(samBoundary.properties.registry_operational_status, 'REGENERATE_REQUIRED')
  assert.equal(sam.body.supportedModules.routeDraft.mapNote, '')
  assert.equal(sam.body.localizedContent.en.supportedModules.routeDraft.mapNote, '')
})

test('fresh C1 targeted receipts count only explicitly created evidence and do not claim saturation', async () => {
  for (const id of [ids.wang, ids.yak, ids.sam, ids.ratchaprasong, ids.sathu]) {
    const log = await loadResearch(id, 'research-log.json')
    assert.equal(log.saturation.reached, false, id)
    assert.equal(log.saturation.status, 'not_claimed_after_strict_receipt_recovery', id)
    const targeted = log.rounds.flatMap((round) => round.attempts)
      .filter((attempt) => String(attempt.receiptOrigin || '').startsWith('fresh_targeted_research_'))
    assert.equal(targeted.length, 1, id)
    const attempt = targeted[0]
    assert.equal(attempt.attemptedAt, '2026-08-10')
    assert.equal(attempt.executedAt, '2026-08-10')
    const createdCandidates = attempt.resultRecords.flatMap((row) => {
      assert.ok(Array.isArray(row.createdCandidateIds))
      assert.ok(Array.isArray(row.createdClaimIds))
      return row.createdCandidateIds
    })
    const createdClaims = attempt.resultRecords.flatMap((row) => row.createdClaimIds)
    assert.equal(attempt.newCandidateCount, uniqueCount(createdCandidates))
    assert.equal(attempt.newClaimCount, uniqueCount(createdClaims))
  }
})

test('reader bodies do not expose workflow voice or generated-context claims as place fact', async () => {
  const forbidden = /canonical Thai|editorial corridor|editorial allowance|กองบรรณาธิการ|generated persona|likely rhythm|daypart|localization process/iu
  for (const id of allIds) {
    const page = await loadPage(id)
    assert.doesNotMatch(JSON.stringify(page.body), forbidden, page.locale.slug)
  }
})

test('C2 independent-review semantic blockers stay closed in generated public and research bytes', async () => {
  const somanas = await loadPage(ids.somanas)
  const somanasCandidates = await loadResearch(ids.somanas, 'candidate-ledger.json')
  const somanasPrewriting = await loadResearch(ids.somanas, 'prewriting.json')
  const chedi = somanasCandidates.candidates.find((row) => row.candidateId === 'somanas-cand-chedi')
  assert.ok(chedi)
  assert.equal(chedi.selectedAnchor, false)
  assert.equal(chedi.publishable, false)
  assert.equal(chedi.evidenceStatus, 'discovery_only_unconfirmed')
  assert.ok(!somanasPrewriting.routeSpine.selectedCandidateIds.includes('somanas-cand-chedi'))
  assert.doesNotMatch(JSON.stringify(somanas.body.supportedModules), /เจดีย์/u)
  assert.doesNotMatch(JSON.stringify(somanas.body.localizedContent.en.supportedModules), /\bchedi\b/iu)

  const kaset = await loadPage(ids.kasetsart)
  for (const modules of [kaset.body.supportedModules, kaset.body.localizedContent.en.supportedModules]) {
    const arrivalChapter = modules.story.chapters.find((row) => row.chapterId === 'kaset-scene-arrival')
    assert.ok(arrivalChapter.claimIds.includes('kaset-claim-bangkhen-arrival'))
    assert.ok(arrivalChapter.sourceIds.includes('kaset-src-insect'))
  }
  assert.doesNotMatch(JSON.stringify(kaset.body.limitationsTh), /รายการอาหาร|สิทธิ์ใช้ซ้ำ|ยังไม่แสดง|ตัวเลือก/u)
  assert.doesNotMatch(kaset.body.localizedContent.en.supportedModules.identity.quickAnswer, /\bbest\b/iu)
  assert.match(kaset.body.supportedModules.decision.mainFriction, /136\s*เฮกตาร์/u)
  assert.match(kaset.body.localizedContent.en.supportedModules.decision.mainFriction, /136 hectares/iu)
  assert.doesNotMatch(kaset.body.localizedContent.en.supportedModules.decision.mainFriction, /\blarge\b/iu)

  const ratch = await loadPage(ids.ratchayothin)
  const ratchEn = ratch.body.localizedContent.en.supportedModules
  assert.doesNotMatch(ratchEn.identity.quickAnswer, /\bbest\b/iu)
  assert.doesNotMatch(`${ratchEn.decision.recommendedDuration}\n${ratchEn.routeDraft.timing}`, /\bdensity\b/iu)
  assert.doesNotMatch(ratchEn.identity.truthStatement, /leisure|mixed-use|ordinary work/iu)
  assert.deepEqual(ratchEn.identity.claimRefs.truthStatement, ['ratch-claim-bts-open', 'ratch-claim-tunnel'])
  assert.doesNotMatch(ratch.body.supportedModules.story.paragraphs[2].text, /ระยะบนแผนที่|สั้นกว่าความจริง/u)
  assert.doesNotMatch(JSON.stringify(ratch.body.limitationsTh), /ตัดภาพ|ความเป็นส่วนตัว|ยืนยันสิทธิ์|ถูกเก็บเป็นตัวเลือก/u)
})
