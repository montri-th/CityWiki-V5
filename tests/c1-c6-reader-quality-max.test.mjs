import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const localeIds = Object.freeze([
  'ace339cf-74c1-430e-919e-480934a78c6f',
  '4d458f6d-4930-4061-a260-e9238c2d6a8a',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
])
const expectedReaderCardNoteSha256 = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    'wang-src-siriraj-market': 'f8daa6437206aa6ad66d5e12486e1020fea7a4f4891c3bc8bc8a6cf474b6f7c5',
    'wang-src-siriraj-directions': 'f737eade4457d99503b8b771105958f531febc408ba6d8de318cb4025352f4a8',
    'wang-src-thaipbs': 'e70f26a26e1d52fc91dd0288019408abc2cd954d9361f2d61e692f5bf87cea30',
    'wang-src-dasta-wat': '76af1b3db14ff066f0f0158ded84d1b7378edfb8ebe04252e32db01c757f411b',
  },
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': {
    'yak-src-sac-community': 'bf022277bf0f42db2270896cf3c8f60e46cc3e9522d81a81ec48f8465f1ad805',
    'yak-src-bma-food': '6e16a5f4992544f14e99edd2e36111e056a48611c464bf11e666397256c16b8b',
    'yak-src-tat-mosque': '3e22c96af579ec3de30f3b7a2128d5d163f8e8d96da14ad9c3f91df880f2d7fe',
    'yak-src-bsru-stereotype': 'a775754254a62f6a47ea030d1a431f8a609d1badf85ad79145bd6b4323e50b6e',
    'yak-src-mrta-closure-2026': 'd20fff6c24dfed56b3c8c3b601dfd8a1401496aa88b1ebd1d68d37893e523763',
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    'sam-src-bem-station': 'e69d53f6fe38ef9cfcc8caf86c2bf9cfcd5b9692fb2541dbb7f543f24acd968f',
    'sam-src-bma-park': 'a998877147345dfa12fb4fab237b920dbf7365e9a681453112914c617b0702ec',
    'sam-src-bma-greener-park': '1660577cbd84200fd22009b6d66a3dd7a766e57f9a21467555e4f31ef9cb1e01',
    'sam-src-corrections': 'c808a9ec52c21e353cd3ab04920282588e907fd25248527f69242aca59f0f25a',
    'sam-src-oldsiam': 'e3a6eef92e1a49aa5c5dce71413ecb3d41f4439ed6a9166dc072e561ae0fefb1',
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    'ratch-src-rsta': '11a751e60dd87e452087122340c98631f9b3d439f8b645392d371a2a38191c10',
    'ratch-src-bma-study': 'fd8f6dc352f268d0fb2f01b2bbd396b219f9c175ee27ccadd7433d53f9f738c5',
    'ratch-src-erawan': '0a34f5e0c461a91aa4203f08bd89cd18d3da10513048eb8f2d500806a537658d',
    'ratch-src-wat': '5a7fa495c371a3b6f226653451061461b7cf06d22b216d6c42e59971b3e443c8',
    'ratch-src-tat': '37fdd327ff90eabc09432c4c08f91b117373e1ccc78f1d2245b60d747034beac',
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    'satu-src-learning': '983721482bd237b0eb664b5857d22f6babe39db9e1e135cc2b435f6ddfbd6db2',
    'satu-src-bma-brt-2026': 'ca1a30818b972d6f8f21a48a52448224ee8a60d3dc897b87c45cb62c4760d0f1',
    'satu-src-brt-booklet': 'd20c2b3b959339db1b7f7a3f771a06ed3febb078b9b51290fe21360323f4dfce',
    'satu-src-sidewalk': 'a99b4c3ed40bd7a63a2b29c4aa85fa3aba76aeefae8008967a5bc04f635e26ae',
    'satu-src-wikidata-wat': '45fd6f32b0ad1fa97b107f585a64f67b50303afdf98a3dd40acb2879e52531d9',
  },
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    'tha-src-bem-station': '388dc55ace0d6b02036f866e604d1d9bcfa16f6d92908865c25b17ef3c59ab14',
    'tha-src-bem-temple': '03df8d37fee49956fc531f42a336de8964c3f49244fbd53435f04f328da1373d',
    'tha-src-police': '24098a0c5b2af853d3b2a3298beee91690ad43187b865756867489fb3837f0d5',
    'tha-src-sac-museum': 'e83a5b0984fa23d7ba884ac2b7a47453680fe9bd7d4b590883b420c41377a9c1',
  },
  '9d4e1da3-399c-4be3-a49e-60291297a750': {
    'btt-src-bma-footpath': '5342fae3fa00827cde2cc7e40ba6268dce6a737761bf216ccfadffa9d6eaff5b',
    'btt-src-chula-brand': 'b0b36584f8a6cb5cebb79f4b169d38a40440c18a4bde7ea6709f4f98a82a9bf8',
    'btt-src-moc': '48faa75f806245f57eeab523ce5b15a083583c134114ee2bf670e88aef1b20cd',
    'btt-src-thaipbs-turnover': 'ca0b56392f2f4b7ceed927721adf11bb81a0387f17bb2f08ad08a734b18a9390',
    'btt-src-thairath': 'b85bc486b122da26d1a217907772948ef92745b24c3937c5d3b7262b0c10ac95',
  },
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': {
    'byk-src-bem': '0b7b04e9915cb7ef7340dba9aa95f8bb8692806c901e0cf4a44bc115b7acdebf',
    'byk-src-mrta': '691c583ebb09f50a61ab5117b5bc44452a0d0c42138044ed58e5c3c2f7046227',
    'byk-src-bma-map': 'c6c189576a145a3d8eb562318043af01b1833214f01799afa05e99b5a0cdc192',
    'byk-src-sac-bang': '3120742ebafabe3432987bcaa79a1c334eebad4c3e1a95c9edb02f6600959ce4',
    'byk-src-sac-banpun': '49128113cd6e9991b4c7838211694b83aaf1b7df2ac735e1a6d4dc1c57cd5e01',
  },
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    'wat-src-bem': '78f020613cb466e3e0e8f280b6779418bece4ba3a5b8f63fc33bc94a80d3ddef',
    'wat-src-tourism': '2ff2685a8cbb723ab8ad3d85653a00b37d8d7a67621a2029758903e9c0c93273',
    'wat-src-sac': 'abb6ba853b2c71ed271f73024338d3aded5a282b975335368b3c583b85a48608',
    'wat-src-publicspace': '99b67001eed439f65731dc2fb5b745ea65b039887be6486db0431532228f63c2',
    'wat-src-prd': 'e4b042459dc5d3f89803c64e97a2491bf9bb6ca2210bb8f5b58b4b6077ec306a',
  },
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': {
    'sri-src-ebm-park': 'a7f5db244f326a0a36710b4c317c169b479244d28ac0efb145ae470769ee6b62',
    'sri-src-mrta': '6f875899d07857d2de737eadc12038deb3440d999e807ae460cd2889547f19ab',
    'sri-src-bma-canal': '36dec58bbdd12c44b6496823a888350549d0f33816921d33d51de99a1fb25a76',
    'sri-src-bma-flood': '0e78756e21e6450ca0408661edcd6e04eba83941e90aa8076bd4526cd3853399',
    'sri-src-central': 'e2dc798738a6b9cdf954d7cc43618ab5403da232ca05b99ec870df582565aaa6',
  },
})
const c6SourceDraftIds = new Set([
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  '9d4e1da3-399c-4be3-a49e-60291297a750',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe',
])
const expectedResearchFiles = Object.freeze([
  'candidate-ledger.json',
  'claim-ledger.json',
  'conflict-ledger.json',
  'entity-boundary.json',
  'media-ledger.json',
  'prewriting.json',
  'qa-research.json',
  'research-log.json',
  'source-ledger.json',
])
const packOutputTypes = new Map([
  ['4d458f6d-4930-4061-a260-e9238c2d6a8a', 'field_verification_pack'],
  ['b96bc794-3afb-46fe-aa5c-55e6a6e67be9', 'entity_resolution_pack'],
])
const forbiddenReaderWorkflow = /\b(?:verified|confirmed|unverified|evidence|evidentiary)\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu
const backstageReaderNarration = /\b(?:source material|source set|station evidence|the evidence|field[- ](?:timed|verified|verification)|found during research|proof)\b|ข้อมูลต้นทาง|ข้อมูลชุดนี้|หน้าต้นทาง|เปิดเปิด/iu
const expectedFirstThaiOriginal = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': 'วังหลัง',
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': 'แยกบ้านแขก',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': 'สามยอด',
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': 'ราชประสงค์',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': 'สาธุประดิษฐ์',
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': 'ท่าพระ',
  '9d4e1da3-399c-4be3-a49e-60291297a750': 'บรรทัดทอง',
  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': 'บางยี่ขัน-เหนือ',
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': 'วัดมังกร',
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': 'ศรีเอี่ยม',
})
const expectedC1SemanticBindings = Object.freeze({
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    quickAnswer: ['wang-claim-arrival', 'wang-claim-routes', 'wang-claim-work', 'wang-claim-museums', 'wang-claim-temple', 'wang-claim-synthesis'],
    goodFor: ['wang-claim-routes', 'wang-claim-work', 'wang-claim-temple', 'wang-claim-synthesis'],
    honestNoteEn: ['wang-claim-arrival', 'wang-claim-friction', 'wang-claim-museums'],
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    quickAnswer: ['sam-claim-station', 'sam-claim-exits', 'sam-claim-access', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
    goodFor: ['sam-claim-station', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
    honestNoteEn: ['sam-claim-access', 'sam-claim-park', 'sam-claim-park-hours-conflict'],
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    quickAnswer: ['ratch-claim-access', 'ratch-claim-wayfinding', 'ratch-claim-erawan', 'ratch-claim-temple'],
    goodFor: ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan'],
    honestNoteEn: ['ratch-claim-access', 'ratch-claim-shrine-walk', 'ratch-claim-temple'],
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    quickAnswer: ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-brt-station', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
    goodFor: ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat'],
    honestNoteEn: ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
  },
})
const expectedC6AftertasteClaimsEn = Object.freeze({
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': ['tha-claim-exits', 'tha-claim-decision'],
  '9d4e1da3-399c-4be3-a49e-60291297a750': ['btt-claim-operators', 'btt-claim-rent', 'btt-claim-synthesis'],
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': ['wat-claim-temple-identity', 'wat-claim-ritual-goods', 'wat-claim-synthesis'],
  '7430567c-5878-422e-97ba-2dbad5f0d9fe': ['sri-claim-parkride', 'sri-claim-temple-name', 'sri-claim-central', 'sri-claim-synthesis'],
})
const skippedSilentKeys = new Set([
  'sources', 'sourceRefs', 'sourceIds', 'claimRefs', 'claimIds',
  'heroSourceRefs', 'heroSourceIds', 'heroClaimIds', 'review', 'release',
  'boundary', 'readerProjection', 'meta', 'heroMeta', 'map', 'questionItems',
  'nextItems', 'id', 'kind', 'schemaVersion', 'status', 'evidenceStatus',
  'url', 'sourceUrl', 'licenseUrl',
])

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256Json = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const loadLocale = (localeId) => readJson(path.join(releaseRoot, 'locales', `${localeId}.json`))
const sortedUnique = (values) => [...new Set(values || [])].sort()
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  rank: document.locale.rank,
})
const isHttps = (value) => new URL(value).protocol === 'https:'

const collectSourceIds = (value, output = [], seen = new WeakSet()) => {
  if (Array.isArray(value)) {
    value.forEach((entry) => collectSourceIds(entry, output, seen))
    return output
  }
  if (!value || typeof value !== 'object') return output
  if (seen.has(value)) return output
  seen.add(value)
  for (const [key, entry] of Object.entries(value)) {
    if (key === 'sources' || key === 'release') continue
    if (key === 'sourceIds' && Array.isArray(entry)) output.push(...entry)
    else collectSourceIds(entry, output, seen)
  }
  return output
}

const assertSilent = (value, pointer = '') => {
  if (typeof value === 'string') {
    assert.doesNotMatch(value, forbiddenReaderWorkflow, pointer)
    return
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertSilent(entry, `${pointer}/${index}`))
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [key, entry] of Object.entries(value)) {
    if (skippedSilentKeys.has(key) || /^(?:source|claim).*(?:Ids?|Refs?)$/iu.test(key)) continue
    assertSilent(entry, `${pointer}/${key}`)
  }
}

const materialRows = (story, language, outputType) => {
  if (outputType !== 'source_limited_planning_draft') {
    return [
      ...(story.evidencePack?.knownItems || []),
      ...(story.evidencePack?.reasonItems || []),
      ...(story.evidencePack?.safeItems || []),
      ...(story.evidencePack?.questionItems || []),
      ...(story.evidencePack?.nextItems || []),
    ]
  }
  return [
    {
      text: story.thesis,
      claimIds: story.heroClaimIds,
      sourceIds: story.heroSourceIds,
      sourceRefs: story.heroSourceRefs,
    },
    ...(story.quickAnswer ? [{
      text: story.quickAnswer,
      claimIds: story.quickAnswerClaimIds,
      sourceIds: story.quickAnswerSourceIds,
      sourceRefs: story.quickAnswerSourceRefs,
    }] : []),
    ...(story.facets || []),
    {
      text: story.opening?.heading,
      claimIds: story.opening?.headingClaimIds,
      sourceIds: story.opening?.headingSourceIds,
      sourceRefs: story.opening?.headingSourceRefs,
    },
    ...(story.opening?.paragraphs?.[language] || []),
    ...(story.chapters || []),
    ...((story.routeGuide?.intro && story.routeGuide?.options?.length) ? [{
      text: story.routeGuide.intro,
      claimIds: story.routeGuide.introClaimIds,
      sourceIds: story.routeGuide.introSourceIds,
      sourceRefs: story.routeGuide.introSourceRefs,
    }] : []),
    ...(story.routeGuide?.options || []),
    ...(story.trip?.steps?.[language] || []),
    ...(story.trip?.friction ? [{
      text: story.trip.friction,
      claimIds: story.trip.frictionClaimIds,
      sourceIds: story.trip.frictionSourceIds,
      sourceRefs: story.trip.frictionSourceRefs,
    }] : []),
    ...(story.respect || []),
    ...(story.noticing || []),
    ...(story.faqs || []),
    ...(story.aftertaste ? [{
      text: story.aftertaste,
      claimIds: story.aftertasteClaimIds,
      sourceIds: story.aftertasteSourceIds,
      sourceRefs: story.aftertasteSourceRefs,
    }] : []),
  ].filter((row) => row && (row.text || row.body || row.summary || row.note || row.a || row.title))
}

test('the exact ten C1+C6 locale projections exist with reviewed Thai and English', async () => {
  assert.deepEqual(Object.keys(expectedReaderCardNoteSha256).sort(), [...localeIds].sort())
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    assert.equal(document.locale.localeId, localeId)
    assert.deepEqual(document.locale.availableLanguages, ['th', 'en'])
    assert.equal(document.status.outputType, packOutputTypes.get(localeId) || 'source_limited_planning_draft')
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.publicationAuthorized, false)
    assert.equal(document.status.indexPolicy, 'noindex')
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.slug, document.locale.slug)
      assert.ok(story.thesis || story.evidencePack?.knownItems?.length, `${document.locale.slug}:${language}`)
    }
  }
})

test('reader source cards are exactly the selected three-to-five bilingual place-led cards', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const sourceById = new Map(document.evidence.sources.map((source) => [source.id, source]))
    const expectedNotes = expectedReaderCardNoteSha256[localeId]
    const expectedIds = Object.keys(expectedNotes).sort()
    assert.ok(expectedIds.length >= 3 && expectedIds.length <= 5)
    assert.deepEqual(
      document.evidence.sources.filter((source) => source.sourceType.endsWith('__reader_card')).map((source) => source.id).sort(),
      expectedIds,
      `${document.locale.slug}: reader-card declaration`,
    )
    assert.ok(document.evidence.sources
      .filter((source) => !expectedIds.includes(source.id))
      .every((source) => source.sourceType.endsWith('__citation_only')))
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.deepEqual(story.sources.map((source) => source.id).sort(), expectedIds)
      const used = new Set(collectSourceIds(story))
      for (const card of story.sources) {
        const raw = sourceById.get(card.id)
        assert.ok(raw && typeof raw.supports === 'object' && !Array.isArray(raw.supports))
        assert.deepEqual(raw.supports, card.note)
        assert.deepEqual(Object.keys(card.note).sort(), ['en', 'th'])
        assert.equal(sha256Json(raw.supports), expectedNotes[card.id])
        assert.equal(sha256Json(card.note), expectedNotes[card.id])
        assert.ok(isHttps(card.url))
        assert.equal(card.url, raw.url)
        assert.equal(card.title, raw.title)
        assert.equal(card.publisher, raw.publisher)
        assert.ok(used.has(card.id), `${document.locale.slug}:${language}:${card.id} is unused`)
      }
    }
    const sourceLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'))
    assert.ok(sourceLedger.sources.length >= document.evidence.sources.length)
    for (const sourceId of expectedIds) assert.ok(sourceLedger.sources.some((row) => row.sourceId === sourceId))
  }
})

test('all visible C1+C6 material rows use the exact canonical claim/source union and HTTPS refs', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const sourceIds = new Set(document.evidence.sources.map((row) => row.id))
    for (const language of ['th', 'en']) {
      const claimRows = language === 'th'
        ? document.evidence.claimSourceMap
        : document.body.localizedContent.en.claimTranslations
      const claimById = new Map(claimRows.map((row) => [row.claimId, row]))
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      for (const row of materialRows(story, language, document.status.outputType)) {
        assert.ok(row.claimIds?.length, `${document.locale.slug}:${language}: missing claim IDs`)
        assert.ok(row.sourceIds?.length, `${document.locale.slug}:${language}: missing source IDs`)
        assert.ok(row.sourceRefs?.length, `${document.locale.slug}:${language}: missing source refs`)
        const canonical = sortedUnique(row.claimIds.flatMap((claimId) => {
          assert.ok(claimById.has(claimId), `${document.locale.slug}:${language}:${claimId}`)
          return claimById.get(claimId).sourceIds
        }))
        assert.deepEqual(sortedUnique(row.sourceIds), canonical)
        assert.deepEqual(sortedUnique(row.sourceRefs.map((ref) => ref.id)), canonical)
        assert.ok(row.sourceRefs.every((ref) => {
          const source = document.evidence.sources.find((candidate) => candidate.id === ref.id)
          return sourceIds.has(ref.id)
            && source
            && isHttps(ref.url)
            && ref.url === source.url
            && ref.title === source.title
            && ref.publisher === source.publisher
        }))
      }
      if (document.status.outputType === 'source_limited_planning_draft') {
        const modules = language === 'th'
          ? document.body.supportedModules
          : document.body.localizedContent.en.supportedModules
        for (const [container, field, pointer] of [
          [modules, 'scopeNote', '/supportedModules/scopeNote'],
          [modules.story, 'honestNote', '/supportedModules/story/honestNote'],
        ]) {
          const claimIds = container.claimRefs?.[field]
          const boundSourceIds = container.sourceRefs?.[field]
          assert.ok(claimIds?.length, `${document.locale.slug}:${language}:${pointer}: missing claim refs`)
          assert.ok(boundSourceIds?.length, `${document.locale.slug}:${language}:${pointer}: missing source refs`)
          const canonical = sortedUnique(claimIds.flatMap((claimId) => {
            assert.ok(claimById.has(claimId), `${document.locale.slug}:${language}:${pointer}:${claimId}`)
            return claimById.get(claimId).sourceIds
          }))
          assert.deepEqual(sortedUnique(boundSourceIds), canonical)
          assert.ok(boundSourceIds.every((sourceId) => {
            const source = document.evidence.sources.find((row) => row.id === sourceId)
            return source && isHttps(source.url)
          }))
        }
      }
    }
  }
})

test('high-risk reader statements retain their exact language-specific semantic bindings', async () => {
  for (const [localeId, expected] of Object.entries(expectedC1SemanticBindings)) {
    const document = await loadLocale(localeId)
    const thai = document.body.supportedModules
    const english = document.body.localizedContent.en.supportedModules
    for (const modules of [thai, english]) {
      assert.deepEqual(sortedUnique(modules.identity.claimRefs.quickAnswer), sortedUnique(expected.quickAnswer))
      assert.deepEqual(sortedUnique(modules.decision.claimRefs.goodFor), sortedUnique(expected.goodFor))
    }
    assert.deepEqual(sortedUnique(english.story.claimRefs.honestNote), sortedUnique(expected.honestNoteEn))
  }
  for (const [localeId, claimIds] of Object.entries(expectedC6AftertasteClaimsEn)) {
    const document = await loadLocale(localeId)
    const story = document.body.localizedContent.en.supportedModules.story
    assert.deepEqual(sortedUnique(story.claimRefs.aftertaste), sortedUnique(claimIds))
    assert.notEqual(story.aftertaste, story.pullLine)
  }
})

test('review-fixed C1+C6 semantic surfaces keep their exact claim unions', async () => {
  const yak = await loadLocale('4d458f6d-4930-4061-a260-e9238c2d6a8a')
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document: yak, entry: entryFor(yak), language })
    assert.deepEqual(story.evidencePack.questionItems[1].claimIds, [
      'yak-claim-intersection',
      'yak-claim-university',
      'yak-claim-current-road-check',
    ])
    assert.deepEqual(story.evidencePack.questionItems[2].claimIds, [
      'yak-claim-university',
      'yak-claim-article',
      'yak-claim-mosque',
      'yak-claim-hiranruchi-name',
    ])
  }

  const wang = await loadLocale('ace339cf-74c1-430e-919e-480934a78c6f')
  const wangEn = outputDocumentToStory({ document: wang, entry: entryFor(wang), language: 'en' })
  assert.deepEqual(wangEn.opening.paragraphs.en[2].claimIds, [
    'wang-claim-arrival',
    'wang-claim-museums',
    'wang-claim-temple',
  ])

  const sathu = await loadLocale('d4b7a040-2175-4948-85ee-7a312e4c43c4')
  const sathuEn = outputDocumentToStory({ document: sathu, entry: entryFor(sathu), language: 'en' })
  assert.deepEqual(sathuEn.opening.paragraphs.en[2].claimIds, [
    'satu-claim-brt-station',
    'satu-claim-learning',
    'satu-claim-wat',
  ])

  const btt = await loadLocale('9d4e1da3-399c-4be3-a49e-60291297a750')
  const expectedBttScope = [
    'btt-claim-enforcement',
    'btt-claim-branding',
    'btt-claim-food-signals',
    'btt-claim-synthesis',
  ]
  for (const modules of [btt.body.supportedModules, btt.body.localizedContent.en.supportedModules]) {
    assert.deepEqual(modules.claimRefs.scopeNote, expectedBttScope)
    const claimSources = new Map(btt.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
    assert.deepEqual(
      sortedUnique(modules.sourceRefs.scopeNote),
      sortedUnique(expectedBttScope.flatMap((claimId) => claimSources.get(claimId))),
    )
  }

  const wat = await loadLocale('b216747d-9d0c-4e7d-a30f-bcfcaa3b4663')
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language })
    assert.deepEqual(story.faqs[0].claimIds, ['wat-claim-exits', 'wat-claim-temple-identity'])
  }
})

test('determinism report covers the exact 110 C1+C6 artifacts with no stale sidecars', async () => {
  const report = await readJson(path.join(releaseRoot, 'qa/wave-c1-c6-determinism.json'))
  const expectedPaths = localeIds.flatMap((localeId) => [
    `boundaries/${localeId}.geojson`,
    `locales/${localeId}.json`,
    ...expectedResearchFiles.map((name) => `research/${localeId}/${name}`),
  ]).sort()
  assert.equal(expectedPaths.length, 110)
  assert.equal(report.identical, true)
  assert.equal(report.rounds.length, 2)
  for (const round of report.rounds) {
    assert.equal(round.artifactCount, 110)
    assert.deepEqual(round.entries.map((row) => row.path), expectedPaths)
  }
})

test('reader projections use direct bounded language and no visible map note', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assertSilent(story)
      assert.doesNotMatch(JSON.stringify(story), backstageReaderNarration, `${document.locale.slug}:${language}`)
      assertSilent({ scopeNote: story.review?.scopeNote, limitations: story.review?.limitations }, '/review')
      for (const source of story.sources) assertSilent(source.note?.[language] || source.note, `/sources/${source.id}/note`)
      assert.ok(!story.routeGuide?.mapNote, `${document.locale.slug}:${language}: map note must be absent`)
    }
  }
})

test('the first English place statement retains the reviewed Thai original', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    const firstPlaceStatement = document.status.outputType === 'source_limited_planning_draft'
      ? story.eyebrow
      : story.thesis
    assert.ok(
      firstPlaceStatement.includes(expectedFirstThaiOriginal[localeId]),
      `${document.locale.slug}: first English place statement must contain ${expectedFirstThaiOriginal[localeId]}`,
    )
  }
})

test('C6 routes, duration, CTA and media remain fail-closed except the exact Wat Mangkon hero', async () => {
  for (const localeId of c6SourceDraftIds) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.meta.recommendedDuration, null)
      assert.deepEqual(story.trip.steps[language], [])
      assert.deepEqual(story.routeGuide.options, [])
      assert.doesNotMatch(JSON.stringify(story), /\b(?:book now|start this route|visit now)\b|จองเลย|เริ่มเส้นทาง|ไปเลย/iu)
    }
    const thaiModules = document.body.supportedModules
    const englishModules = document.body.localizedContent.en.supportedModules
    assert.equal(thaiModules.routeDraft.routeWithheld, true)
    assert.equal(englishModules.routeDraft.routeWithheld, true)
    assert.equal(thaiModules.decision.recommendedDuration, null)
    assert.equal(englishModules.decision.recommendedDuration, null)
  }

  const wat = await loadLocale('b216747d-9d0c-4e7d-a30f-bcfcaa3b4663')
  assert.deepEqual(wat.media.hero, {
    url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Facade_of_Wat_Mangkon_Kamalawat.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Facade_of_Wat_Mangkon_Kamalawat.jpg',
    credit: 'Deepak-nsk, CC0 1.0; centred responsive crop only',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    usageRightsStatus: 'confirmed_reusable',
    alt: {
      th: 'ด้านหน้าวัดมังกรกมลาวาส มีหลังคาประดับสีสัน กระถางธูปกลางลาน และไม่มีบุคคลในภาพ',
      en: 'The front of Wat Mangkon Kamalawat, with a colourful roof, an incense burner in the courtyard and no people visible.',
    },
    caption: {
      th: 'ธรณีและอาคารด้านหน้าวัดมังกรกมลาวาสในภาพวันที่ 26 พฤษภาคม 2025; ภาพนี้ไม่ได้บอกเวลาเปิด พิธี การอนุญาตถ่ายภาพ หรือความหนาแน่นปัจจุบัน',
      en: 'The threshold and front facade of Wat Mangkon Kamalawat, photographed 26 May 2025; the image does not state current opening, ceremonies, photography permission or crowding.',
    },
  })
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document: wat, entry: entryFor(wat), language })
    assert.deepEqual(story.hero.alt, wat.media.hero.alt)
    assert.deepEqual(story.hero.caption, wat.media.hero.caption)
  }
  const watLedger = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'media-ledger.json'))
  assert.equal(watLedger.mediaAssets.length, 1)
  const [asset] = watLedger.mediaAssets
  assert.equal(asset.mediaAssetId, 'root-wat-mangkon-prior-hero-revalidation')
  assert.equal(asset.creator, 'Deepak-nsk')
  assert.equal(asset.licenseName, 'CC0 1.0')
  assert.equal(asset.licenseUrl, 'https://creativecommons.org/publicdomain/zero/1.0/')
  assert.equal(asset.requiredAttributionText, 'Deepak-nsk, CC0 1.0; centred responsive crop only')
  assert.deepEqual(asset.pixelDimensions, { width: 4096, height: 3072 })
  assert.equal(asset.originalByteLength, 6741598)
  assert.equal(asset.originalSha256, 'e177dc1454d09030e3773a7593a551b7855ab7dd7577ff2554291f00297877bb')
  assert.equal(asset.captureDate, '2025-05-26')
  assert.match(asset.locationEvidence, /13\.743430, 100\.509542/u)
  assert.equal(asset.boundaryRelation, 'inside_reference_boundary_exact_coordinates')
  assert.equal(asset.locationMatch, 'inside_reference_boundary_exact_coordinates_checked')
  assert.equal(asset.privacyRisk, 'pass_no_recognisable_people; religious portraits at frame edges require respectful crop treatment')
  assert.match(asset.cropEditRecord, /centred responsive crop/u)
  assert.equal(asset.currentnessRisk, 'low_recent_static_exterior_not_used_to_prove_current_hours_ceremony_access_or_crowding')
  assert.equal(asset.storyFit, 'pass_threshold_and_ritual_objects_support_the_story_of_arrival_worship_and_different_spatial_rights')
  assert.equal(asset.displayPermission, 'approved_internal_prototype_display')
  assert.equal(asset.status, 'selected_hero_internal')
  assertSilent({ caption: asset.caption, altText: asset.altText }, '/research/media-ledger/mediaAssets/0')
  assert.equal(watLedger.selectionReview.publicProjectionIncludesMedia, true)
  assert.equal(watLedger.selectionReview.heroStatus, 'selected_after_live_revalidation')
  assert.deepEqual(watLedger.selectionReview.failedGates, [])
  assert.equal(watLedger.selectionReview.requiredPasses.length, 11)

  const watQa = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'qa-research.json'))
  const watLog = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'research-log.json'))
  const watSources = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'source-ledger.json'))
  assert.ok(!watQa.failedGateCodes.includes('MEDIA_GAP'))
  assert.ok(!wat.quality.gaps.some((gap) => gap.code === 'media'))
  assert.ok(watSources.sources.some((source) => source.sourceId === 'wat-src-commons-facade-hero' && source.canonicalUrl === asset.sourcePageUrl))
  assert.ok(watLog.rounds.flatMap((round) => round.attempts).flatMap((attempt) => attempt.resultRecords)
    .some((row) => row.sourceId === 'wat-src-commons-facade-hero' && row.disposition === 'selected_source'))

  const expectedMedia = {
    'ace339cf-74c1-430e-919e-480934a78c6f': ['root-wang-prior-hero-revalidation', 'withheld_after_revalidation', false],
    '4d458f6d-4930-4061-a260-e9238c2d6a8a': [null, null, false],
    'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': [null, null, false],
    '228edb69-6e1a-42f7-8001-f3eed7ee016d': ['root-ratchaprasong-prior-hero-revalidation', 'withheld_after_revalidation', false],
    'd4b7a040-2175-4948-85ee-7a312e4c43c4': [null, null, false],
    'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': [null, null, false],
    '9d4e1da3-399c-4be3-a49e-60291297a750': ['root-banthat-prior-hero-revalidation', 'withheld_after_revalidation', false],
    'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': [null, null, false],
    'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': ['root-wat-mangkon-prior-hero-revalidation', 'selected_hero_internal', true],
    '7430567c-5878-422e-97ba-2dbad5f0d9fe': ['root-sri-iam-prior-hero-revalidation', 'withheld_after_revalidation', false],
  }
  for (const [localeId, [mediaAssetId, status, publicHero]] of Object.entries(expectedMedia)) {
    const document = await loadLocale(localeId)
    const ledger = await readJson(path.join(releaseRoot, 'research', localeId, 'media-ledger.json'))
    assert.equal(Boolean(document.media?.hero), publicHero, document.locale.slug)
    assert.equal(ledger.selectionReview.publicProjectionIncludesMedia, publicHero, document.locale.slug)
    assert.equal(ledger.mediaAssets.length, mediaAssetId ? 1 : 0, document.locale.slug)
    if (mediaAssetId) {
      assert.equal(ledger.mediaAssets[0].mediaAssetId, mediaAssetId)
      assert.equal(ledger.mediaAssets[0].status, status)
    }
    if (!publicHero) {
      assert.ok(ledger.mediaAssets.every((row) => row.status !== 'selected_hero_internal'))
      if (ledger.mediaAssets.length) assert.ok(ledger.selectionReview.failedGates.length > 0)
    }
  }
  assert.deepEqual(
    Object.entries(expectedMedia).filter(([, row]) => row[2]).map(([localeId]) => localeId),
    ['b216747d-9d0c-4e7d-a30f-bcfcaa3b4663'],
  )
})
