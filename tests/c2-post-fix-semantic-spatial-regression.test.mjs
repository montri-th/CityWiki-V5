import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const releaseRoot = join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const ids = {
  somanas: '4799a097-2826-41c1-94c3-3cdd193ed0e6',
  kasetsart: 'b0f6b251-46cc-4704-9b60-d8b318fbd094',
  ratch: 'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d',
}
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const loadLocale = (id) => readJson(join(releaseRoot, 'locales', `${id}.json`))
const loadResearch = (id, file) => readJson(join(releaseRoot, 'research', id, file))
const entryFor = (document) => ({ localeId: document.locale.localeId, slug: document.locale.slug, name: document.locale.name, releaseId: document.releaseId })
const sortedSet = (values) => [...new Set(values || [])].sort()

function assertExactCitation(row, canonical, label) {
  assert.ok(row, `${label}: missing surface`)
  assert.ok(row.claimIds?.length, `${label}: claim IDs`)
  const expected = sortedSet(row.claimIds.flatMap((claimId) => canonical.get(claimId) || []))
  assert.deepEqual(sortedSet(row.sourceIds), expected, `${label}: source IDs`)
  assert.deepEqual(sortedSet(row.sourceRefs?.map((source) => source.id)), expected, `${label}: source refs`)
  assert.ok(row.sourceRefs.every((source) => new URL(source.url).protocol === 'https:'), `${label}: HTTPS source refs`)
}

test('Somanas exact TH/EN reader preserves ten mural categories or subjects, never ten images', async () => {
  const document = await loadLocale(ids.somanas)
  const ledger = await loadResearch(ids.somanas, 'claim-ledger.json')
  const claim = ledger.claims.find((row) => row.claimId === 'somanas-claim-murals')
  assert.ok(claim)
  assert.match(claim.atomicClaim, /สิบประเภท/u)
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const heading = {
      text: story.opening.heading,
      claimIds: story.opening.headingClaimIds,
      sourceIds: story.opening.headingSourceIds,
      sourceRefs: story.opening.headingSourceRefs,
    }
    const noticing = story.noticing.find((row) => row.id === 'somanas-noticing-2')
    assertExactCitation(heading, canonical, `${language}:headline`)
    assertExactCitation(noticing, canonical, `${language}:noticing`)
    assert.deepEqual(heading.claimIds, ['somanas-claim-murals'])
    assert.deepEqual(noticing.claimIds, ['somanas-claim-murals'])
    const text = `${heading.text}\n${noticing.title}\n${noticing.detail}`
    assert.doesNotMatch(text, /สิบภาพ|ten images|ten-part/iu)
    if (language === 'th') assert.match(text, /สิบประเภท/u)
    else assert.match(text, /ten (?:asubha )?(?:subjects|types|categor(?:y|ies))/iu)
  }
})

test('C2 map-scope surfaces fail closed on exact canonical IDs, HTTPS citations and TH/EN parity', async () => {
  const expected = {
    [ids.somanas]: {
      claimId: 'somanas-claim-reference-map-scope',
      noticingId: 'somanas-noticing-6',
      independenceCount: 5,
      boundarySourceId: 'somanas-src-spatial-provenance',
      sourceIds: ['somanas-src-spatial-provenance', 'somanas-src-onab', 'somanas-src-finearts-architecture', 'somanas-src-sac-murals', 'somanas-src-chula-viharn'],
      boundarySha256: '24674bf249b5506f38fb900895796ab33fe1ebee67228d97245657d0d18eb9ce',
      semanticChecks: {
        th: [/ทั้งสี่.*อยู่ด้านใน/su, /ไม่ให้สิทธิ์เข้าพื้นที่ภายใน/u, /ป้าย.*พิธี.*ผู้ดูแล/su],
        en: [/all four.*inside/isu, /grants no interior access/iu, /signs.*ceremonies.*stewards/isu],
      },
    },
    [ids.kasetsart]: {
      claimId: 'kaset-claim-reference-map-scope',
      independenceCount: 3,
      boundarySourceId: 'kaset-src-spatial-provenance',
      sourceIds: ['kaset-src-spatial-provenance', 'kaset-src-bts-history', 'kaset-src-campus', 'kaset-src-library-office', 'kaset-src-insect'],
      boundarySha256: '8b001661d35ecbfa796fd91ed59189a19a3c97737364a33982ff8a5f56dab571',
      semanticChecks: {
        th: [/ทั้งสี่.*อยู่ด้านใน/su, /สถานีมหาวิทยาลัยเกษตรศาสตร์.*ชิดขอบ.*นับเป็นด้านใน/su, /ไม่ใช่แนวเขตทรัพย์สิน/u, /ทางเดิน.*ทางลาด.*สิทธิ์เข้าอาคาร/su],
        en: [/all four.*inside/isu, /Kasetsart University station.*edge point counted inside/isu, /not a property boundary/iu, /path or ramp conditions nor building access/iu],
      },
    },
    [ids.ratch]: {
      claimId: 'ratch-claim-reference-map-scope',
      independenceCount: 6,
      boundarySourceId: 'ratch-src-spatial-provenance',
      sourceIds: ['ratch-src-spatial-provenance', 'ratch-src-bts-history', 'ratch-src-bts-map', 'ratch-src-bma-tunnel', 'ratch-src-major', 'ratch-src-elephant', 'ratch-src-scb'],
      boundarySha256: '9cef9ae0095e41b3b7f4470d7085c58a0982ca52b47de26c3940a88f519b467d',
      semanticChecks: {
        th: [/สถานีรัชโยธิน.*ส่วนต่อเนื่องที่ควบคุมไว้.*นอกเส้น 60\.5 เมตร/su, /แยกรัชโยธิน.*ชิดขอบ.*นับเป็นด้านใน/su, /เมเจอร์.*Elephant Tower.*SCB Park.*อยู่ด้านใน/su, /ไม่ใช่เขตปกครอง.*เขตที่ดิน.*เขตกฎหมาย/su, /ทางข้าม.*พื้น.*ทางลาด/su],
        en: [/Ratchayothin station.*controlled arrival spillover exactly 60\.5 metres outside/isu, /Ratchayothin intersection.*edge point counted inside/isu, /Major Cineplex Ratchayothin.*Elephant Tower.*SCB Park Plaza edge are inside/isu, /not administrative, cadastral or legal/iu, /crossing, surface nor ramp conditions/iu],
      },
    },
  }

  for (const [localeId, contract] of Object.entries(expected)) {
    const document = await loadLocale(localeId)
    const sourceLedger = await loadResearch(localeId, 'source-ledger.json')
    const claimLedger = await loadResearch(localeId, 'claim-ledger.json')
    const privateSourceById = new Map(sourceLedger.sources.map((source) => [source.sourceId, source]))
    const privateClaim = claimLedger.claims.find((claim) => claim.claimId === contract.claimId)
    assert.ok(privateClaim, `${document.locale.slug}: private map-scope claim`)
    const actualIndependenceCount = new Set(
      privateClaim.support.map((support) => privateSourceById.get(support.sourceId)?.independenceGroup || support.sourceId),
    ).size
    assert.equal(privateClaim.independenceCount, contract.independenceCount, `${document.locale.slug}: pinned independence count`)
    assert.equal(privateClaim.independenceCount, actualIndependenceCount, `${document.locale.slug}: actual independence groups`)
    const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
    assert.deepEqual(sortedSet(canonical.get(contract.claimId)), sortedSet(contract.sourceIds), `${document.locale.slug}: canonical source union`)
    const provenance = document.evidence.sources.find((source) => source.id === contract.boundarySourceId)
    assert.ok(provenance, `${document.locale.slug}: provenance source`)
    assert.match(provenance.sourceType, /__citation_only$/u)
    assert.equal(new URL(provenance.url).protocol, 'https:')
    assert.match(provenance.url, new RegExp(`/public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries/${localeId}\\.geojson$`, 'u'))
    for (const sourceId of contract.sourceIds) {
      const source = privateSourceById.get(sourceId)
      assert.ok(source, `${document.locale.slug}:${sourceId}: source ledger row`)
      assert.equal(source.accessStatus, 'opened', `${document.locale.slug}:${sourceId}: access status`)
      assert.equal(source.canonicalPageOpened, true, `${document.locale.slug}:${sourceId}: canonical open flag`)
      assert.equal(source.liveOpenReceipt?.httpStatus, 200, `${document.locale.slug}:${sourceId}: live HTTP receipt`)
      assert.equal(source.liveOpenReceipt?.canonicalUrlExactMatch, true, `${document.locale.slug}:${sourceId}: exact URL receipt`)
      assert.equal(source.liveOpenReceipt?.finalUrl, source.canonicalUrl, `${document.locale.slug}:${sourceId}: final URL`)
      assert.ok(source.liveOpenReceipt?.contentBytes > 0, `${document.locale.slug}:${sourceId}: content bytes`)
      assert.match(source.liveOpenReceipt?.bodySha256 || '', /^[a-f0-9]{64}$/u, `${document.locale.slug}:${sourceId}: body SHA-256`)
      assert.ok(source.liveOpenReceipt?.contentCheck, `${document.locale.slug}:${sourceId}: content check`)
    }
    assert.equal(privateSourceById.get(contract.boundarySourceId)?.liveOpenReceipt?.bodySha256, contract.boundarySha256)

    const rawBindings = {}
    for (const language of ['th', 'en']) {
      const modules = language === 'th'
        ? document.body.supportedModules
        : document.body.localizedContent.en.supportedModules
      const claimText = language === 'th'
        ? document.evidence.claimSourceMap.find((row) => row.claimId === contract.claimId)?.claimText
        : document.body.localizedContent.en.claimTranslations.find((row) => row.claimId === contract.claimId)?.text
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      let projected
      let semanticText
      if (contract.noticingId) {
        assert.deepEqual(modules.routeDraft, { routeWithheld: true, stops: [] }, `${document.locale.slug}:${language}: route withheld`)
        const raw = modules.noticingDraft.find((row) => row.noticingId === contract.noticingId)
        assert.ok(raw, `${document.locale.slug}:${language}: raw map-scope noticing`)
        assert.equal(raw.detail, claimText, `${document.locale.slug}:${language}: exact canonical wording`)
        assert.deepEqual(raw.claimIds, [contract.claimId], `${document.locale.slug}:${language}: claim IDs`)
        assert.deepEqual(sortedSet(raw.sourceIds), sortedSet(contract.sourceIds), `${document.locale.slug}:${language}: source IDs`)
        assert.ok(raw.evidenceStatus, `${document.locale.slug}:${language}: evidence status`)
        rawBindings[language] = { claimIds: raw.claimIds, sourceIds: raw.sourceIds }
        assert.deepEqual(story.routeGuide.options, [], `${document.locale.slug}:${language}: no route options`)
        assert.deepEqual(story.trip.steps[language], [], `${document.locale.slug}:${language}: no route steps`)
        projected = story.noticing.find((row) => row.id === contract.noticingId)
        semanticText = projected?.detail
      } else {
        assert.equal(modules.routeDraft.mapNoteCitationPlacement, 'route_option', `${document.locale.slug}:${language}: placement`)
        assert.deepEqual(modules.routeDraft.claimRefs.mapNote, [contract.claimId], `${document.locale.slug}:${language}: claim IDs`)
        assert.deepEqual(sortedSet(modules.routeDraft.sourceRefs.mapNote), sortedSet(contract.sourceIds), `${document.locale.slug}:${language}: source IDs`)
        assert.ok(modules.routeDraft.evidenceStatus.mapNote, `${document.locale.slug}:${language}: evidence status`)
        assert.equal(modules.routeDraft.mapNote, claimText, `${document.locale.slug}:${language}: exact canonical wording`)
        rawBindings[language] = {
          claimIds: modules.routeDraft.claimRefs.mapNote,
          sourceIds: modules.routeDraft.sourceRefs.mapNote,
        }
        assert.equal(story.routeGuide.mapNote, null, `${document.locale.slug}:${language}: plain uncited map-note path disabled`)
        projected = story.routeGuide.options.find((row) => row.id === 'map-note')
        semanticText = projected?.note
      }
      assertExactCitation(projected, canonical, `${document.locale.slug}:${language}: projected map scope`)
      assert.deepEqual(projected.claimIds, [contract.claimId])
      assert.deepEqual(sortedSet(projected.sourceIds), sortedSet(contract.sourceIds))
      assert.ok(!story.sources.some((source) => source.id === contract.boundarySourceId), `${document.locale.slug}:${language}: boundary provenance must remain citation-only`)
      for (const pattern of contract.semanticChecks[language]) assert.match(semanticText, pattern, `${document.locale.slug}:${language}:${pattern}`)
    }
    assert.deepEqual(rawBindings.en, rawBindings.th, `${document.locale.slug}: TH/EN map-scope binding parity`)
  }
})

test('Ratchayothin map note matches every selected boundary relation and labels the station spillover', async () => {
  const document = await loadLocale(ids.ratch)
  const ledger = await loadResearch(ids.ratch, 'candidate-ledger.json')
  const byId = new Map(ledger.candidates.map((row) => [row.candidateId, row]))
  const expected = new Map([
    ['ratch-cand-station', ['controlled_spillover', false, 60.5]],
    ['ratch-cand-intersection', ['edge', true, 23.6]],
    ['ratch-cand-major', ['inside_core', true, 71.1]],
    ['ratch-cand-elephant', ['inside_core', true, 224.4]],
    ['ratch-cand-scb', ['inside_core', true, 58.3]],
  ])
  for (const [candidateId, [relation, contained, distance]] of expected) {
    const candidate = byId.get(candidateId)
    assert.ok(candidate, `${candidateId}: missing`)
    assert.equal(candidate.selectedAnchor, true, candidateId)
    assert.equal(candidate.boundary.relation, relation, candidateId)
    assert.equal(candidate.boundary.contained, contained, candidateId)
    assert.equal(candidate.boundary.distanceToBoundaryM, distance, candidateId)
  }

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    assert.equal(story.routeGuide.mapNote, null)
    const mapOption = story.routeGuide.options.find((row) => row.id === 'map-note')
    const note = mapOption?.note || ''
    assert.match(note, /60\.5/u)
    assert.doesNotMatch(note, /จุดหลักอยู่ในขอบเขต|all (?:main )?(?:points|stops|anchors).*(?:inside|within)/iu)
    if (language === 'th') {
      assert.match(note, /สถานีรัชโยธิน.*นอกเส้น 60\.5 เมตร/su)
      assert.match(note, /แยกรัชโยธิน.*ชิดขอบ.*นับเป็นด้านใน/su)
      assert.match(note, /อยู่ด้านใน/u)
    } else {
      assert.match(note, /Ratchayothin station.*controlled arrival spillover exactly 60\.5 metres outside/siu)
      assert.match(note, /intersection.*edge point counted inside/iu)
      assert.match(note, /are inside/iu)
    }
  }
})

test('Ratchayothin exact intersection stop stays tunnel-only with canonical citations', async () => {
  const document = await loadLocale(ids.ratch)
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const stop = story.trip.steps[language].find((row) => row.id === 'ratch-cand-intersection')
    assertExactCitation(stop, canonical, `${language}:intersection`)
    assert.deepEqual(stop.claimIds, ['ratch-claim-tunnel', 'ratch-claim-maintenance'])
    assert.match(stop.text, /อุโมงค์|tunnel/iu)
    assert.doesNotMatch(stop.text, /ราง|รถไฟ|\brail\b|\btrain\b/iu)
  }
})

test('Ratchayothin identity, noticing and prewriting stay within chronology and tunnel caps', async () => {
  const [document, claimLedger, candidateLedger, prewriting] = await Promise.all([
    loadLocale(ids.ratch),
    loadResearch(ids.ratch, 'claim-ledger.json'),
    loadResearch(ids.ratch, 'candidate-ledger.json'),
    loadResearch(ids.ratch, 'prewriting.json'),
  ])
  const claimById = new Map(claimLedger.claims.map((row) => [row.claimId, row]))
  assert.equal(claimById.get('ratch-claim-bts-open')?.claimCap, 'opening date and grouped extension only')
  assert.equal(claimById.get('ratch-claim-tunnel')?.claimCap, 'configuration/date at opening; no current traffic or safety')
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  const bannedSpatialAssertion = /เมืองสามระดับ|สามระดับการเคลื่อนที่|ทางแยกที่เมืองซ้อนกันสามชั้น|รางยกระดับ|รถไฟฟ้าอยู่เหนือถนน|รางอยู่เหนือศีรษะ|เหนือทางแยก|three (?:movement )?levels|elevated rail|above(?: the)? (?:road|intersection)|city[- ]section|movement layers/iu

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const identity = story.facets.find((row) => sortedSet(row.claimIds).join('|') === ['ratch-claim-bts-open', 'ratch-claim-tunnel'].sort().join('|'))
    const noticing = story.noticing.find((row) => row.id === 'ratchayothin-noticing-2')
    assertExactCitation(identity, canonical, `${language}:chronology-identity`)
    assertExactCitation(noticing, canonical, `${language}:chronology-noticing`)
    assert.deepEqual(sortedSet(identity.claimIds), ['ratch-claim-bts-open', 'ratch-claim-tunnel'])
    assert.deepEqual(sortedSet(noticing.claimIds), ['ratch-claim-bts-open', 'ratch-claim-tunnel'])
    const exactReaderProjection = JSON.stringify({
      identity,
      noticing: story.noticing,
      heading: story.opening.heading,
      paragraphs: story.opening.paragraphs[language],
      chapters: story.chapters,
      routeTitle: story.routeGuide.title,
      aftertaste: story.aftertaste,
    })
    assert.doesNotMatch(exactReaderProjection, bannedSpatialAssertion)
    if (language === 'th') {
      assert.match(`${identity.body}\n${noticing.title}\n${noticing.detail}`, /2561.*2562/su)
      assert.match(`${identity.body}\n${noticing.detail}`, /อุโมงค์สี่ช่องจราจร/u)
    } else {
      assert.match(identity.body, /Ratchayothin \(รัชโยธิน\)/u)
      assert.match(`${identity.body}\n${noticing.detail}`, /four-lane tunnel.*2018.*station.*2019/isu)
    }
  }

  const prewritingSurfaces = JSON.stringify({
    placeTruth: prewriting.placeTruth,
    readerContract: prewriting.readerContract,
    routeSpine: prewriting.routeSpine,
    smallTrueThings: prewriting.smallTrueThings,
    nonTransferableSentences: prewriting.nonTransferableSentences,
    storySpines: prewriting.storySpines,
    hookTrials: prewriting.hookTrials,
  })
  assert.doesNotMatch(prewritingSurfaces, bannedSpatialAssertion)
  const tunnelSmallTruth = prewriting.smallTrueThings[1]
  assert.equal(tunnelSmallTruth.claimId, 'ratch-claim-tunnel')
  assert.match(tunnelSmallTruth.text, /สี่ช่องจราจร.*5 พฤศจิกายน 2561/u)
  const tunnelHook = prewriting.hookTrials.find((row) => row.hookId === 'ratch-hook-2')
  assert.equal(tunnelHook.status, 'publishable_alternate')
  assert.deepEqual(tunnelHook.supportingClaimIds, ['ratch-claim-tunnel'])
  assert.equal(tunnelHook.text, tunnelSmallTruth.text)
  const selectedSpine = prewriting.storySpines.find((row) => row.status === 'selected')
  assert.deepEqual(sortedSet(selectedSpine.supportingClaimIds), ['ratch-claim-bts-open', 'ratch-claim-tunnel'])

  const fieldOnlySpatialCandidate = candidateLedger.candidates.find((row) => row.candidateId === 'ratch-cand-rail-view')
  assert.ok(fieldOnlySpatialCandidate)
  assert.equal(fieldOnlySpatialCandidate.publishable, false)
  assert.equal(fieldOnlySpatialCandidate.evidenceStatus, 'supported')
  assert.equal(fieldOnlySpatialCandidate.selectedAnchor, false)
  assert.doesNotMatch(
    [fieldOnlySpatialCandidate.name, fieldOnlySpatialCandidate.storyUse, fieldOnlySpatialCandidate.visitorUse].join('\n'),
    bannedSpatialAssertion,
  )
  assert.equal(document.status.publicationAuthorized, false)
  assert.equal(document.status.indexPolicy, 'noindex')
})

test('Ratchayothin Elephant Tower surfaces stay within the exact specification and broad-use cap', async () => {
  const document = await loadLocale(ids.ratch)
  const claimLedger = await loadResearch(ids.ratch, 'claim-ledger.json')
  const claim = claimLedger.claims.find((row) => row.claimId === 'ratch-claim-elephant')
  assert.ok(claim)
  assert.equal(claim.claimCap, 'database specifications and broad use only')
  const canonical = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  const bannedShape = /รูปช้าง|รูปทรง|รูปร่าง|มวลอาคาร|elephant[- ](?:form|shape|shaped)|\bshape\b|\bsilhouette\b/iu

  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry: entryFor(document), language })
    const surfaces = [
      story.noticing.find((row) => row.id === 'ratchayothin-noticing-4'),
      story.trip.steps[language].find((row) => row.id === 'ratch-cand-elephant'),
      story.chapters.find((row) => row.claimIds?.includes('ratch-claim-elephant')),
      story.opening.paragraphs[language].find((row) => row.claimIds?.includes('ratch-claim-elephant')),
      story.faqs.find((row) => row.claimIds?.includes('ratch-claim-elephant')),
    ]
    assert.equal(surfaces.length, 5)
    for (const [index, row] of surfaces.entries()) {
      assertExactCitation(row, canonical, `${language}:elephant:${index}`)
      assert.ok(row.claimIds.includes('ratch-claim-elephant'))
      assert.ok(!row.sourceIds.includes('ratch-src-commons'))
      const text = [row.text, row.title, row.detail, row.body, row.question, row.answer, row.kicker].filter(Boolean).join('\n')
      assert.doesNotMatch(text, bannedShape)
    }
  }
  assert.equal(document.media?.hero ?? null, null)
  assert.equal(document.status.activationStatus, 'not_active')
  assert.equal(document.status.publicationAuthorized, false)
  assert.equal(document.status.indexPolicy, 'noindex')
})
