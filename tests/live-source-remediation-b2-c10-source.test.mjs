import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

const projectRoot = path.resolve(import.meta.dirname, '..')
const readSource = (relativePath) => readFile(path.join(projectRoot, relativePath), 'utf8')

test('Banthat Thong replaces the hard-202 MICHELIN page with a dated live Thai PBS counter-frame', async () => {
  const [source, qualityMax, english, { specs }] = await Promise.all([
    readSource('scripts/wave-c6-specs.mjs'),
    readSource('scripts/wave-c6-quality-max-remediation.mjs'),
    readSource('scripts/wave-c6-english-localizations.mjs'),
    import('../scripts/wave-c6-specs.mjs'),
  ])
  const combined = `${source}\n${qualityMax}\n${english}`
  const spec = specs.find((row) => row.locale.slug === 'banthat-thong')
  const claim = spec?.claims.find((row) => row.claimId === 'btt-claim-food-signals')
  assert.ok(spec, 'expected Banthat Thong source spec')
  assert.equal(spec.sources.length, 12)
  assert.ok(spec.sources.some((row) => row.sourceId === 'btt-src-thaipbs-neighbourhood'))
  assert.deepEqual(
    claim?.support.map((row) => row.sourceId),
    ['btt-src-thaipbs-neighbourhood', 'btt-src-wongnai-list'],
  )
  assert.match(
    source,
    /id: 'btt-src-thaipbs-neighbourhood',[\s\S]{0,500}?https:\/\/www\.thaipbs\.or\.th\/program\/Yiamyan\/episodes\/105075/u,
  )
  assert.match(combined, /Thai PBS และ Wongnai|Thai PBS and Wongnai/u)
  assert.doesNotMatch(combined, /btt-src-michelin|my-bangkok-with-chef-ton-thitid-tassanakajohn/u)
})

test('Bon Marche fail-closes the PRD event row and preserves exact TH/EN noticing semantics', async () => {
  const [source, localizations, trials, { specs }, { buildC12EnglishLocalization }] = await Promise.all([
    readSource('scripts/wave-c12-specs.mjs'),
    readSource('scripts/wave-c12-localizations.mjs'),
    readSource('scripts/wave-c12-editorial-trials.mjs'),
    import('../scripts/wave-c12-specs.mjs'),
    import('../scripts/wave-c12-localizations.mjs'),
  ])
  const combined = `${source}\n${localizations}\n${trials}`
  const spec = specs.find((row) => row.locale.slug === 'bon-marche')
  assert.ok(spec, 'expected Bon Marche source spec')
  assert.equal(spec.sources.some((row) => row.sourceId === 'bmc-src-prd-event'), false)
  assert.equal(spec.claims.some((row) => row.claimId === 'bmc-claim-event'), false)
  const english = buildC12EnglishLocalization({
    localeId: spec.locale.id,
    thaiBody: { kind: 'source_limited_planning_draft' },
    mappedClaims: spec.claims,
  })
  const thaiNoticing = spec.claims.map((claim, index) => ({
    title: spec.noticingTitles[index],
    detail: claim.publicWording,
    claimIds: [claim.claimId],
    sourceIds: [...new Set(claim.support.map((row) => row.sourceId))],
  }))
  const englishNoticing = english.supportedModules.noticingDraft
  const englishClaimText = new Map(english.claimTranslations.map((row) => [row.claimId, row.text]))
  const expected = [
    ['bmc-claim-origin', 'ประวัติตลาดเป็นคำเล่าของผู้ดำเนินการ', 'The origin story belongs to the operator', ['bmc-src-about', 'bmc-src-ryt9']],
    ['bmc-claim-directory', 'ผังกับหมวดเปลี่ยนได้', 'The live directory is more useful than a stale list', ['bmc-src-home']],
    ['bmc-claim-hours', 'เวลารวมไม่ใช่เวลาทุกร้าน', 'Complex hours are not every tenant’s hours', ['bmc-src-contact', 'bmc-src-home', 'bmc-src-tripadvisor']],
    ['bmc-claim-service', 'บริการรถเข็นยังต้องตรวจเงื่อนไข', 'A wheelchair service still needs conditions checked', ['bmc-src-home']],
    ['bmc-claim-news', 'ข่าวบนเว็บมีหลายยุค', 'The operator news index contains several periods', ['bmc-src-news']],
    ['bmc-claim-review', 'รีวิวสองวันไม่ใช่คำแทนทั้งตลาด', 'Two visits cannot speak for the whole market', ['bmc-src-tripadvisor', 'bmc-src-wongnai']],
    ['bmc-claim-neighbour-market', 'ตลาดประชานิเวศน์ ๑ เป็นอีกหน่วยหนึ่ง', 'Prachaniwet 1 is a separate market entity', ['bmc-src-prachaniwet', 'bmc-src-prachaniwet-procurement', 'bmc-src-contact']],
    ['bmc-claim-gap', 'ยังขาดทางมาถึงและทางกลับครบช่วง', 'The approach and return remain incomplete', ['bmc-src-contact', 'bmc-src-home', 'bmc-src-tripadvisor']],
  ]
  assert.equal(spec.noticingTitles.length, spec.claims.length)
  assert.equal(thaiNoticing.length, spec.claims.length)
  assert.equal(englishNoticing.length, spec.claims.length)
  expected.forEach(([claimId, titleTh, titleEn, sourceIds], index) => {
    const claim = spec.claims[index]
    const thaiRow = thaiNoticing[index]
    const englishRow = englishNoticing[index]
    assert.equal(claim.claimId, claimId)
    assert.equal(thaiRow.title, titleTh)
    assert.equal(thaiRow.detail, claim.publicWording)
    assert.deepEqual(thaiRow.claimIds, [claimId])
    assert.deepEqual(thaiRow.sourceIds, sourceIds)
    assert.equal(englishRow.title, titleEn)
    assert.deepEqual(englishRow.claimIds, [claimId])
    assert.equal(englishRow.detail, englishClaimText.get(claimId))
    assert.deepEqual(englishRow.sourceIds, sourceIds)
  })
  assert.doesNotMatch(
    combined,
    /bmc-src-prd-event|bmc-claim-event|plan\.prd\.go\.th\/th\/file\/get\/file\/20260427b7f33726edc6f38f70d1b5c1d73573ac113307\.pdf/u,
  )
  assert.doesNotMatch(
    JSON.stringify({ spec, english }),
    /งานสี่วัน|four-day event|year-round programme|26[–-]29 (?:March|มีนาคม)/iu,
  )
})

test('Yaowarat uses the content-bearing dated TAT article and removes the failed MICHELIN row', async () => {
  const [builder, remediation] = await Promise.all([
    readSource('scripts/build-wave-b2-research.mjs'),
    readSource('scripts/wave-b2-core-remediation.mjs'),
  ])
  const combined = `${builder}\n${remediation}`
  assert.match(
    builder,
    /https:\/\/www\.tourismthailand\.org\/Articles\/top-5-street-food-restaurants-in-yaowarat-to-turn-your-hunger-into-happiness/u,
  )
  assert.match(combined, /yao-src-tat-five/u)
  assert.match(combined, /yao-claim-tat-dated/u)
  assert.match(combined, /9 January 2020|9 มกราคม 2563/u)
  assert.doesNotMatch(combined, /yao-src-michelin-five|yao-claim-michelin-dated/u)
  assert.doesNotMatch(combined, /five-incredible-street-food-stalls-in-yaowarat-s-chinatown/u)
})

test('Phran Nok drops the dead DLD registry and narrows the work layer to dated documentary history', async () => {
  const [builder, remediation] = await Promise.all([
    readSource('scripts/build-wave-b2-research.mjs'),
    readSource('scripts/wave-b2-core-remediation.mjs'),
  ])
  const combined = `${builder}\n${remediation}`
  assert.match(
    builder,
    /id: 'pran-src-thaipbs-2016',[\s\S]{0,1200}?title: 'ก\(ล\)างเมือง - ตลาดชำแหละหมู',[\s\S]{0,1200}?publishedDate: '2016-07-12'/u,
  )
  assert.match(combined, /pran-claim-meat-history-dated/u)
  assert.match(combined, /pran-cand-meat-history/u)
  assert.match(combined, /2016_documentary_meat_trade_history|สารคดี Thai PBS ปี 2559/u)
  assert.match(combined, /Thai PBS วันที่ 12 กรกฎาคม 2559/u)
  assert.match(combined, /ไม่ได้บอกโครงสร้างการค้าหรือกิจการปัจจุบัน/u)
  assert.doesNotMatch(combined, /ไม่ใช่หลักฐานโครงสร้างการค้าหรือกิจการปัจจุบัน/u)
  assert.doesNotMatch(combined, /ไม่ใหม่พอสำหรับยืนยันเวลาเปิดหรือผังแผงปัจจุบัน/u)
  assert.doesNotMatch(combined, /กลางเมือง: ตลาดพรานนก/u)
  assert.doesNotMatch(combined, /ทะเบียนกรมปศุสัตว์|ผู้ขายเนื้อโคหนึ่งราย/u)
  assert.doesNotMatch(combined, /pran-src-dld-meat|pran-claim-dld-entry|pran-cand-meat-trade/u)
  assert.doesNotMatch(combined, /pvlo-bkk\.dld\.go\.th|ko1\.pdf/u)
})

test('Suan Luang removes dead foundation and museum rows and keeps buildings fail-closed', async () => {
  const [specs, surfaces, notes, readerAudit] = await Promise.all([
    readSource('scripts/wave-c10-specs.mjs'),
    readSource('scripts/wave-c10-reader-surfaces.mjs'),
    readSource('scripts/wave-c10-source-notes.mjs'),
    readSource('scripts/audit-wave-c10-reader-projection.mjs'),
  ])
  const combined = `${specs}\n${surfaces}\n${notes}\n${readerAudit}`
  assert.match(combined, /sl9-claim-building-access-gap/u)
  assert.match(combined, /specific_building_operation_unverified/u)
  assert.match(readerAudit, /Suan Luang Rama IX station[\s\S]*Seacon Square[\s\S]*Bueng Nong Bon Water Sports Center/u)
  assert.doesNotMatch(combined, /sl9-src-foundation|sl9-src-sac-museum|sl9-claim-museum-cap/u)
  assert.doesNotMatch(combined, /Suan Luang Rama IX Foundation|มูลนิธิสวนหลวง ร\.๙|Ratchamongkhon Hall|หอรัชมงคล/u)
  assert.doesNotMatch(combined, /suanluangrama9\.or\.th|museum-detail\/170/u)
})

test('Wat Somanas removes the stale BMTA route and retains only an exterior dated evidence node', async () => {
  const files = await Promise.all([
    readSource('scripts/wave-c2-specs.mjs'),
    readSource('scripts/wave-c2-source-notes.mjs'),
    readSource('scripts/wave-c1-c2-english-localizations.mjs'),
    readSource('scripts/wave-c1-c2-noticing-respect-bindings.mjs'),
    readSource('scripts/wave-c1-c2-editorial-route-withholding.mjs'),
  ])
  const combined = files.join('\n')
  assert.match(combined, /somanas-cand-exterior-record/u)
  assert.match(combined, /somanas-claim-dated-institution/u)
  assert.match(files[2], /'somanas-claim-dated-institution':/u)
  assert.match(combined, /current operation, ceremonies(?:, opening)? and access (?:are |remain )?unknown|การเปิด พิธี การใช้งาน หรือการเข้าถึงในปัจจุบัน/u)
  assert.match(combined, /No bus route is offered|ไม่เสนอรถสายใด/u)
  assert.doesNotMatch(combined, /somanas-src-bmta-53|somanas-claim-bus-53|somanas-cand-bus-53/u)
  assert.doesNotMatch(combined, /bmta_journal_february2022|สาย 53|Route 53|route 53/u)
  assert.doesNotMatch(
    combined,
    /somanas-claim-working-temple|somanas-cand-working-sangha|working royal Buddhist temple|working royal temple|working_temple_threshold|working_sacred_architecture|working_religious_institution|site is a working religious institution|working religious-institution identity|present religious work visible|resolved_as_working_royal_temple_with_worship_and_access_caps|วัดยังเป็นสถาบันศาสนาที่ทำหน้าที่|วัดที่ยังทำหน้าที่|สถาบันศาสนาที่กำลังทำหน้าที่|วัดกำลังทำหน้าที่/u,
  )
})

test('source spec modules construct without dangling source references after removals', async () => {
  const [{ specs: c2Specs }, { specs: c6Specs }, { specs: c10Specs }] = await Promise.all([
    import('../scripts/wave-c2-specs.mjs'),
    import('../scripts/wave-c6-specs.mjs'),
    import('../scripts/wave-c10-specs.mjs'),
  ])
  const selected = [
    c2Specs.find((row) => row.locale.slug === 'wat-somanas'),
    c6Specs.find((row) => row.locale.slug === 'banthat-thong'),
    c10Specs.find((row) => row.locale.slug === 'suan-luang-rama-ix'),
  ]
  const somanasRuntime = JSON.stringify(selected[0])
  assert.match(somanasRuntime, /somanas-claim-dated-institution/u)
  assert.doesNotMatch(
    somanasRuntime,
    /somanas-claim-working-temple|somanas-cand-working-sangha|working royal Buddhist temple|working royal temple|working_temple_threshold|working_sacred_architecture|working_religious_institution|site is a working religious institution|resolved_as_working_royal_temple_with_worship_and_access_caps|วัดยังเป็นสถาบันศาสนาที่ทำหน้าที่|วัดที่ยังทำหน้าที่|สถาบันศาสนาที่กำลังทำหน้าที่|วัดกำลังทำหน้าที่/u,
  )
  const somanasDatedClaim = selected[0].claims.find(
    (row) => row.claimId === 'somanas-claim-dated-institution',
  )
  const somanasDatedParagraph = selected[0].public.modules.story.paragraphs.find(
    (row) => row.claimIds?.includes('somanas-claim-dated-institution'),
  )
  assert.ok(somanasDatedClaim, 'expected dated Somanas institution claim')
  assert.ok(somanasDatedParagraph, 'expected cited Somanas reader paragraph')
  assert.ok(
    somanasDatedParagraph.text.includes(somanasDatedClaim.publicWording),
    'dated Somanas public wording must appear verbatim in the in-memory projected body',
  )
  assert.doesNotMatch(somanasDatedParagraph.text, /ยืนยัน/u)
  const somanasNameLayer = selected[0].candidates.find(
    (row) => row.candidateId === 'somanas-cand-name-layer',
  )
  assert.equal(somanasNameLayer?.selectedAnchor, false)
  assert.equal(somanasNameLayer?.experiencePrimitive, true)
  assert.match(somanasNameLayer?.visitorUse || '', /not a separate route stop/u)
  assert.equal(selected[0].candidates.filter((row) => row.selectedAnchor).length, 4)
  assert.equal(
    selected[0].candidates.filter(
      (row) => row.selectedAnchor || row.experiencePrimitive === true,
    ).length,
    5,
  )
  const suanBuildingGap = selected[2].claims.find(
    (row) => row.claimId === 'sl9-claim-building-access-gap',
  )
  assert.equal(suanBuildingGap?.freshnessStatus, 'current')
  assert.match(suanBuildingGap?.claimCap || '', /current page-coverage constraint/u)
  assert.doesNotMatch(
    JSON.stringify({
      claimWording: selected[2].claims.map((row) => row.publicWording),
      public: selected[2].public,
    }),
    /หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu,
  )
  for (const spec of selected) {
    assert.ok(spec, 'expected source spec')
    const sourceIds = new Set(spec.sources.map((row) => row.sourceId))
    for (const candidate of spec.candidates) {
      for (const sourceId of candidate.sourceIds) {
        assert.ok(sourceIds.has(sourceId), `${spec.locale.slug}: candidate source ${sourceId}`)
      }
    }
    for (const claim of spec.claims) {
      for (const support of claim.support) {
        assert.ok(sourceIds.has(support.sourceId), `${spec.locale.slug}: claim source ${support.sourceId}`)
      }
    }
    for (const conflict of spec.conflicts || []) {
      for (const position of conflict.positions || []) {
        for (const sourceId of position.sourceIds || []) {
          assert.ok(sourceIds.has(sourceId), `${spec.locale.slug}: conflict source ${sourceId}`)
        }
      }
    }
  }
  assert.ok(selected[0].candidates.length >= 12)
  assert.ok(selected[1].candidates.length >= 12)
  assert.ok(selected[2].candidates.length >= 12)
})
