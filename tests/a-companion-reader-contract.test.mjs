import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  outputDocumentToStory,
  readerLayoutForStory,
} from '../src/reader-data.js'

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const canonicalBoundaryRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const ids = [
  '1d671f78-108c-4bcb-9da8-a29a3117e931',
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
  'e3f25f1e-35ab-4225-9cef-785b12612c98',
]

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const set = (values) => [...new Set(values || [])].sort()
const equalSets = (left, right) => assert.deepEqual(set(left), set(right))
const stringsIn = (value) => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(stringsIn)
  if (value && typeof value === 'object') return Object.values(value).flatMap(stringsIn)
  return []
}
const resolvePointer = (value, pointer) => pointer
  .split('/')
  .slice(1)
  .map((token) => token.replaceAll('~1', '/').replaceAll('~0', '~'))
  .reduce((current, token) => current?.[token], value)

async function localeBundle(localeId) {
  const dossier = path.join(releaseRoot, 'research', localeId)
  return {
    document: await readJson(path.join(releaseRoot, 'locales', `${localeId}.json`)),
    claims: (await readJson(path.join(dossier, 'claim-ledger.json'))).claims,
    sources: (await readJson(path.join(dossier, 'source-ledger.json'))).sources,
    researchLog: await readJson(path.join(dossier, 'research-log.json')),
  }
}

test('Wave A companion keeps exact source unions and release safeguards', async () => {
  const kinds = []
  let readerSourceCardCount = 0
  const readerSourceNotes = new Set()
  for (const localeId of ids) {
    const { document, claims, sources, researchLog } = await localeBundle(localeId)
    if (localeId === 'e3f25f1e-35ab-4225-9cef-785b12612c98') {
      assert.equal(document.locale.rank, 65)
    }
    kinds.push(document.status.outputType)
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.publicationAuthorized, false)
    assert.equal(document.status.indexPolicy, 'noindex')
    assert.equal(document.quality.indexedPublicationBlocked, true)
    assert.equal(document.media, undefined)
    assert.equal(document.boundary.isAdministrativeBoundary, false)
    assert.equal(document.boundary.isCadastralBoundary, false)
    assert.equal(document.boundary.isLegalBoundary, false)

    const packaged = await readFile(path.join(releaseRoot, 'boundaries', `${localeId}.geojson`))
    const canonical = await readFile(path.join(canonicalBoundaryRoot, `${localeId}.geojson`))
    assert.equal(Buffer.compare(packaged, canonical), 0)
    assert.equal(sha256(packaged), document.boundary.geometrySha256)

    const sourceById = new Map(sources.map((row) => [row.sourceId, row]))
    const claimById = new Map(claims.map((row) => [row.claimId, row]))
    assert.equal(document.evidence.claimMapCount, document.evidence.claimSourceMap.length)
    assert.equal(document.evidence.sourceCount, document.evidence.sources.length)
    for (const source of document.evidence.sources) {
      assert.match(source.url, /^https?:\/\//u)
      assert.ok(source.supports.th.trim())
      assert.ok(source.supports.en.trim())
      assert.doesNotMatch(source.supports.th, /^ใช้ “.+” ของ .+ เฉพาะขอบเขตที่หน้าต้นทางระบุ/iu)
      assert.doesNotMatch(source.supports.en, /^Use “.+” by .+ only for the scope stated on the source page/iu)
      assert.doesNotMatch(`${source.supports.th}\n${source.supports.en}`, /research|workflow|downstream|source handling|กระบวนการวิจัย|การจัดการแหล่ง/iu)
      readerSourceCardCount += 1
      readerSourceNotes.add(source.supports.th)
      readerSourceNotes.add(source.supports.en)
    }
    for (const mapping of document.evidence.claimSourceMap) {
      const claim = claimById.get(mapping.claimId)
      assert.ok(claim)
      assert.equal(mapping.claimText, claim.publicWording)
      equalSets(mapping.sourceIds, claim.support.map((row) => row.sourceId))
      assert.ok(claim.jsonPointers.some((pointer) =>
        String(resolvePointer(document, pointer) || '').includes(claim.publicWording),
      ))
      for (const sourceId of mapping.sourceIds) assert.ok(sourceById.has(sourceId))
    }

    const geometryAttempts = researchLog.rounds
      .flatMap((round) => round.attempts)
      .filter((attempt) => /geometry ring POI discovery/iu.test(attempt.query || ''))
    assert.equal(geometryAttempts.length, 1)
    assert.equal(geometryAttempts[0].resultRecords.length, 12)
    assert.ok(geometryAttempts[0].resultRecords.every((row) =>
      row.disposition === 'rejected_unverifiable_claim' &&
      row.sourceId === undefined &&
      row.candidateIds.length === 0 &&
      row.claimIds.length === 0,
    ))
  }
  assert.deepEqual(kinds.sort(), [
    'entity_resolution_pack',
    'field_verification_pack',
    'source_limited_planning_draft',
    'source_limited_planning_draft',
    'source_limited_planning_draft',
  ].sort())
  assert.equal(readerSourceCardCount, 53)
  assert.equal(readerSourceNotes.size, 106)
})

test('Wave A companion first-screen bindings and Talat Noi source cap are semantic', async () => {
  const siam = (await localeBundle('8d8ed740-cd31-4b6a-859f-096f1f3d0b0e')).document
  const taChang = (await localeBundle('acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9')).document
  const talatNoi = (await localeBundle('547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3')).document

  for (const modules of [
    siam.body.supportedModules,
    siam.body.localizedContent.en.supportedModules,
  ]) {
    equalSets(modules.story.claimRefs.pullLine, ['si-claim-lido-reuse', 'si-claim-busking-capability'])
    equalSets(modules.story.sourceRefs.pullLine, ['si-src-lido-about', 'si-src-pmcu-history', 'si-src-bma-publicspace'])
  }
  for (const modules of [
    taChang.body.supportedModules,
    taChang.body.localizedContent.en.supportedModules,
  ]) {
    equalSets(modules.story.claimRefs.pullLine, [
      'tc-claim-n9-current',
      'tc-claim-two-pier-faces',
      'tc-claim-pier-street-connection',
      'tc-claim-campus-visual-seam',
    ])
    equalSets(modules.story.sourceRefs.pullLine, [
      'tc-src-touristboat',
      'tc-src-marine-annual',
      'tc-src-marine-port',
      'tc-src-su-library',
    ])
  }
  const faithClaim = talatNoi.evidence.claimSourceMap.find((row) => row.claimId === 'tn-claim-multifaith-layer')
  assert.ok(faithClaim)
  assert.doesNotMatch(faithClaim.claimText, /จังหวะ|ผู้ดูแล|ทางเข้า|rhythm|custodian|entrance/iu)
  assert.match(talatNoi.body.localizedContent.en.claimTranslations
    .find((row) => row.claimId === 'tn-claim-multifaith-layer').text, /ศาลเจ้าโจวซือกง.+ศาลเจ้าโรงเกือก.+โบสถ์กาลหว่าร์/iu)
})

test('Wave A companion all first-screen fields bind every visible clause to an exact claim-source union', async () => {
  const contracts = {
    '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3': {
      truthStatement: {
        th: [
          [/ผู้มาเยือนให้งาน บ้าน/u, ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
          [/พื้นที่ศรัทธา/u, ['tn-claim-multifaith-layer', 'tn-claim-respect-active-space']],
          [/มาก่อนภาพผนัง/u, ['tn-claim-respect-active-space', 'tn-claim-street-art-dated']],
        ],
        en: [
          [/visitors give working lanes, homes/u, ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
          [/faith thresholds priority/u, ['tn-claim-multifaith-layer', 'tn-claim-respect-active-space']],
          [/over the photo wall/u, ['tn-claim-respect-active-space', 'tn-claim-street-art-dated']],
        ],
      },
      quickAnswer: {
        th: [
          [/พิพิธตลาดน้อย.+ตรอกงาน.+พื้นที่สาธารณะ/u, ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
          [/ทางจากหัวลำโพงไร้ขั้นตลอดช่วง/u, ['tn-claim-museum-arrival-2026']],
          [/ร้านงานช่างทุกแห่งเปิดรับผู้มาเยือน/u, ['tn-claim-work-heritage']],
          [/ผนังสตรีทอาร์ตปี 2020.+เหมือนเดิม/u, ['tn-claim-street-art-dated']],
        ],
        en: [
          [/Talat Noi Museum \(พิพิธตลาดน้อย\).+working-lane.+public space/u, ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']],
          [/Hua Lamphong \(หัวลำโพง\).+step-free/u, ['tn-claim-museum-arrival-2026']],
          [/every workshop open to visitors/u, ['tn-claim-work-heritage']],
          [/2020 street-art wall unchanged/u, ['tn-claim-street-art-dated']],
        ],
      },
      pullLine: {
        th: [[/โรงกลึงเก่าที่กลายเป็นพิพิธภัณฑ์.+ความทรงจำของงาน.+ไม่ใช่จากผนัง/u, ['tn-claim-machine-shop-museum']]],
        en: [[/former machine workshop turned museum.+working memory.+not the familiar wall/u, ['tn-claim-machine-shop-museum']]],
      },
      goodFor: {
        th: [
          [/งานช่าง/u, ['tn-claim-work-heritage']],
          [/ความทรงจำของอาคาร/u, ['tn-claim-machine-shop-museum']],
          [/ภูมิทัศน์ศรัทธา/u, ['tn-claim-multifaith-layer']],
          [/วางกล้องไว้ทีหลัง.+พื้นที่กำลังทำงาน/u, ['tn-claim-respect-active-space']],
        ],
        en: [
          [/craft work/u, ['tn-claim-work-heritage']],
          [/building memory/u, ['tn-claim-machine-shop-museum']],
          [/distinct faith layers/u, ['tn-claim-multifaith-layer']],
          [/put the camera second.+place is working/u, ['tn-claim-respect-active-space']],
        ],
      },
      lessIdealFor: {
        th: [
          [/เวลาพิพิธภัณฑ์.+ประกาศพิเศษ/u, ['tn-claim-museum-hours']],
          [/บรรยากาศเทศกาลในวันธรรมดา/u, ['tn-claim-event-not-normal']],
          [/ผนังสตรีทอาร์ตปี 2020.+เหมือนเดิม/u, ['tn-claim-street-art-dated']],
        ],
        en: [
          [/museum schedule.+special notices/u, ['tn-claim-museum-hours']],
          [/festival conditions on an ordinary day/u, ['tn-claim-event-not-normal']],
          [/2020 street-art wall.+unchanged/u, ['tn-claim-street-art-dated']],
        ],
      },
      mainFriction: {
        th: [
          [/ทางจากหัวลำโพง.+ไม่ได้บอกพื้นและทางไร้ขั้น/u, ['tn-claim-museum-arrival-2026']],
          [/เวลาเปิดพิพิธภัณฑ์/u, ['tn-claim-museum-hours']],
          [/สภาพเทศกาล/u, ['tn-claim-event-not-normal']],
          [/ผนัง.+ปี 2020/u, ['tn-claim-street-art-dated']],
        ],
        en: [
          [/Hua Lamphong \(หัวลำโพง\).+surfaces and step-free continuity unknown/u, ['tn-claim-museum-arrival-2026']],
          [/Museum hours/u, ['tn-claim-museum-hours']],
          [/festival conditions/u, ['tn-claim-event-not-normal']],
          [/wall photographed in 2020/u, ['tn-claim-street-art-dated']],
        ],
      },
    },
    '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e': {
      truthStatement: {
        th: [
          [/ชานชาลา ถนน/u, ['si-claim-locale-identity', 'si-claim-open-air-form']],
          [/โรงหนังเดิม/u, ['si-claim-lido-reuse']],
          [/หอศิลป์สาธารณะ/u, ['si-claim-bacc-public-art']],
        ],
        en: [
          [/platform, a street/u, ['si-claim-locale-identity', 'si-claim-open-air-form']],
          [/reused cinema/u, ['si-claim-lido-reuse']],
          [/public art centre/u, ['si-claim-bacc-public-art']],
        ],
      },
      quickAnswer: {
        th: [
          [/ถนนสยามสแควร์.+BACC.+Lido Connect/u, ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse']],
          [/การแสดงแน่นอน/u, ['si-claim-busking-capability', 'si-claim-lido-reuse']],
          [/ทางไร้ขั้นต่อเนื่องระหว่างสมอ/u, ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link']],
          [/ประกาศเดียวที่บอกทุกตาราง/u, ['si-claim-live-recheck']],
        ],
        en: [
          [/Siam Square \(สยามสแควร์\).+Bangkok Art and Culture Centre \(หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC\).+Lido Connect \(ลิโด้ คอนเน็คท์\)/u, ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse']],
          [/guaranteed performance/u, ['si-claim-busking-capability', 'si-claim-lido-reuse']],
          [/continuous step-free link between these anchors/u, ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link']],
          [/one notice covering every schedule/u, ['si-claim-live-recheck']],
        ],
      },
      pullLine: {
        th: [
          [/โรงหนังเดิม/u, ['si-claim-lido-reuse']],
          [/จุดแสดง 2×4 เมตร.+ไม่ต้องสมมติว่าจะมีโชว์/u, ['si-claim-busking-capability']],
        ],
        en: [
          [/reused cinema/u, ['si-claim-lido-reuse']],
          [/2×4-metre performance spot.+without assuming a show/u, ['si-claim-busking-capability']],
        ],
      },
      goodFor: {
        th: [
          [/รูปเมืองแนวราบ/u, ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
          [/การปรับใช้โรงภาพยนตร์/u, ['si-claim-lido-reuse']],
          [/รอยต่อระหว่างพื้นที่ศิลปะสาธารณะกับการค้า/u, ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam']],
        ],
        en: [
          [/low-rise urban form/u, ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']],
          [/cinema reuse/u, ['si-claim-lido-reuse']],
          [/seam between public art and commerce/u, ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam']],
        ],
      },
      lessIdealFor: {
        th: [
          [/สงกรานต์ 10–15 เมษายน 2026.+วันธรรมดา/u, ['si-claim-event-not-normal']],
          [/ทางไร้ขั้น.+สิ่งอำนวยความสะดวกใน BACC.+คำแนะนำทาง.+Lido/u, ['si-claim-bacc-accessibility', 'si-claim-lido-bts-link']],
        ],
        en: [
          [/10–15 April 2026 Songkran crowd.+ordinary day/u, ['si-claim-event-not-normal']],
          [/step-free connection.+BACC’s building facilities.+Lido’s direction/u, ['si-claim-bacc-accessibility', 'si-claim-lido-bts-link']],
        ],
      },
      mainFriction: {
        th: [
          [/เวลา BTS/u, ['si-claim-bts-current']],
          [/เวลาเปิด BACC/u, ['si-claim-bacc-hours']],
          [/Walking Street ซอย 7.+โปรแกรม.+ดูแยกกัน/u, ['si-claim-live-recheck']],
          [/สิ่งอำนวยความสะดวกใน BACC/u, ['si-claim-bacc-accessibility']],
          [/ทางเชื่อม BACC–BTS สนามกีฬาแห่งชาติ/u, ['si-claim-bacc-national-stadium-return']],
          [/BTS สยามไป Lido.+ไม่ได้บอกทางไร้ขั้นต่อเนื่อง/u, ['si-claim-lido-bts-link']],
        ],
        en: [
          [/BTS service times/u, ['si-claim-bts-current']],
          [/Bangkok Art and Culture Centre \(หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC\) opening hours/u, ['si-claim-bacc-hours']],
          [/Siam Square Soi 7 \(สยามสแควร์ซอย 7\).+chosen programme.+separate current checks/u, ['si-claim-live-recheck']],
          [/BACC’s building facilities/u, ['si-claim-bacc-accessibility']],
          [/National Stadium connection/u, ['si-claim-bacc-national-stadium-return']],
          [/Lido Connect \(ลิโด้ คอนเน็คท์\).+Siam BTS Station \(สถานี BTS สยาม\).+do not establish continuous step-free/u, ['si-claim-lido-bts-link']],
        ],
      },
    },
    'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9': {
      truthStatement: {
        th: [
          [/จุดลงเรือ.+ต่อเข้าสู่ถนน/u, ['tc-claim-locale-identity', 'tc-claim-pier-street-connection']],
          [/การค้า/u, ['tc-claim-rowhouse-seam']],
          [/พื้นที่เรียนรู้/u, ['tc-claim-campus-history']],
        ],
        en: [
          [/boat stop.+pier continue into streets/u, ['tc-claim-locale-identity', 'tc-claim-pier-street-connection']],
          [/commerce/u, ['tc-claim-rowhouse-seam']],
          [/place of learning/u, ['tc-claim-campus-history']],
        ],
      },
      quickAnswer: {
        th: [
          [/N9 ของ Tourist Boat/u, ['tc-claim-n9-current']],
          [/โครงสร้างท่าเหนือ–ใต้.+จุดต่อถนนของท่าใต้/u, ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
          [/ตารางเดียวสำหรับเรือทุกประเภท/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']],
          [/สิทธิ์เข้าภายในมหาวิทยาลัยทุกส่วน/u, ['tc-claim-public-entry-cap']],
          [/ทางไร้ขั้นไปท่ามหาราช/u, ['tc-claim-walkable-pier-chain']],
        ],
        en: [
          [/N9 Tourist Boat stop/u, ['tc-claim-n9-current']],
          [/two recorded pier structures.+south pier’s street connection/u, ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']],
          [/one timetable for every boat service/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']],
          [/entry to every university interior/u, ['tc-claim-public-entry-cap']],
          [/step-free onward walk to Tha Maharaj \(ท่ามหาราช\)/u, ['tc-claim-walkable-pier-chain']],
        ],
      },
      pullLine: {
        th: [
          [/หมุด N9/u, ['tc-claim-n9-current']],
          [/ท่าเหนือ ท่าใต้/u, ['tc-claim-two-pier-faces']],
          [/ถนนสองสาย/u, ['tc-claim-pier-street-connection']],
          [/แนวสายตาของวังท่าพระ/u, ['tc-claim-campus-visual-seam']],
        ],
        en: [
          [/N9 pin/u, ['tc-claim-n9-current']],
          [/north and south pier faces/u, ['tc-claim-two-pier-faces']],
          [/two roads/u, ['tc-claim-pier-street-connection']],
          [/Wang Tha Phra \(วังท่าพระ\).+visual layer/u, ['tc-claim-campus-visual-seam']],
        ],
      },
      goodFor: {
        th: [
          [/ระบบท่าเรือ/u, ['tc-claim-n9-current', 'tc-claim-two-pier-faces']],
          [/หน้าถนนที่ยังมีการค้า/u, ['tc-claim-rowhouse-seam']],
          [/ความสัมพันธ์ทางสายตา.+วังท่าพระ.+อาคารเรียนรู้/u, ['tc-claim-campus-visual-seam']],
        ],
        en: [
          [/pier systems/u, ['tc-claim-n9-current', 'tc-claim-two-pier-faces']],
          [/commercial street frontage/u, ['tc-claim-rowhouse-seam']],
          [/visual relationship between Wang Tha Phra and its learning buildings/u, ['tc-claim-campus-visual-seam']],
        ],
      },
      lessIdealFor: {
        th: [
          [/ตาราง Tourist Boat ใช้แทนเรือข้ามฟากและผู้ให้บริการอื่น/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']],
          [/การแสดงเพราะลานเปิดให้จอง/u, ['tc-claim-plaza-bookable']],
          [/คำแนะนำเดินไปท่ามหาราช.+สภาพพื้นและขั้น/u, ['tc-claim-walkable-pier-chain']],
        ],
        en: [
          [/Tourist Boat timetable to govern ferries or other operators/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']],
          [/performance because the riverside plaza can be booked/u, ['tc-claim-plaza-bookable']],
          [/Tha Maharaj’s walking direction describes surfaces and steps/u, ['tc-claim-walkable-pier-chain']],
        ],
      },
      mainFriction: {
        th: [
          [/N9 ระบุจุดจอดของ Tourist Boat/u, ['tc-claim-n9-current']],
          [/แยกโครงสร้างท่าเหนือ–ใต้/u, ['tc-claim-two-pier-faces']],
          [/มหาวิทยาลัยไม่ได้เปิดทุกพื้นที่ภายใน/u, ['tc-claim-public-entry-cap']],
          [/เดินไปท่ามหาราชไม่ได้บอกพื้น ขั้น หรือทางไร้ขั้น/u, ['tc-claim-walkable-pier-chain']],
        ],
        en: [
          [/N9 identifies the Tourist Boat stop/u, ['tc-claim-n9-current']],
          [/records distinguish north and south structures/u, ['tc-claim-two-pier-faces']],
          [/University pages do not open every interior/u, ['tc-claim-public-entry-cap']],
          [/Tha Maharaj’s walking direction does not describe surfaces or step-free access/u, ['tc-claim-walkable-pier-chain']],
        ],
      },
    },
  }

  const moduleField = (modules, field) => {
    if (field === 'quickAnswer' || field === 'truthStatement') return {
        text: modules.identity[field],
        claimIds: modules.identity.claimRefs[field],
        sourceIds: modules.identity.sourceRefs[field],
      }
    if (field === 'pullLine') return {
      text: modules.story.pullLine,
      claimIds: modules.story.claimRefs.pullLine,
      sourceIds: modules.story.sourceRefs.pullLine,
    }
    return {
        text: modules.decision[field],
        claimIds: modules.decision.claimRefs[field],
        sourceIds: modules.decision.sourceRefs[field],
      }
  }

  for (const [localeId, fields] of Object.entries(contracts)) {
    const { document, claims } = await localeBundle(localeId)
    const claimById = new Map(claims.map((row) => [row.claimId, row]))
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    for (const language of ['th', 'en']) {
      const modules = language === 'th'
        ? document.body.supportedModules
        : document.body.localizedContent.en.supportedModules
      const story = outputDocumentToStory({ document, entry, language })
      for (const [field, contract] of Object.entries(fields)) {
        const row = moduleField(modules, field)
        const clauses = contract[language]
        const exactClaimIds = set(clauses.flatMap(([, claimIds]) => claimIds))
        equalSets(row.claimIds, exactClaimIds)
        for (const [pattern, claimIds] of clauses) {
          assert.match(row.text, pattern, `${document.locale.slug} ${language} ${field}`)
          assert.ok(claimIds.every((claimId) => row.claimIds.includes(claimId)), `${document.locale.slug} ${language} ${field}: ${claimIds.join(', ')}`)
        }
        const exactSourceIds = set(exactClaimIds.flatMap((claimId) =>
          claimById.get(claimId).support.map((support) => support.sourceId),
        ))
        equalSets(row.sourceIds, exactSourceIds)

        const projected = field === 'quickAnswer'
          ? {
              text: story.quickAnswer,
              claimIds: story.quickAnswerClaimIds,
              sourceIds: story.quickAnswerSourceIds,
            }
          : story.facets.find((facet) => facet.body === row.text)
        assert.ok(projected, `${document.locale.slug} ${language} ${field}: projected row`)
        assert.equal(projected.text || projected.body, row.text)
        equalSets(projected.claimIds, exactClaimIds)
        equalSets(projected.sourceIds, exactSourceIds)
      }
    }
  }
})

test('Wave A companion production openings are authored setups rather than chapter copies', async () => {
  const sourceLimitedIds = [
    '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
    '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
    'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
  ]
  const segmenters = {
    th: new Intl.Segmenter('th', { granularity: 'word' }),
    en: new Intl.Segmenter('en', { granularity: 'word' }),
  }
  const tokens = (value, language) => [...segmenters[language].segment(String(value || '').normalize('NFKC').toLocaleLowerCase(language))]
    .filter((row) => row.isWordLike)
    .map((row) => row.segment)
  const longestSharedRun = (left, right) => {
    const previous = new Array(right.length + 1).fill(0)
    let longest = 0
    for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
      const current = new Array(right.length + 1).fill(0)
      for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
        if (left[leftIndex - 1] === right[rightIndex - 1]) {
          current[rightIndex] = previous[rightIndex - 1] + 1
          longest = Math.max(longest, current[rightIndex])
        }
      }
      previous.splice(0, previous.length, ...current)
    }
    return longest
  }

  for (const localeId of sourceLimitedIds) {
    const { document } = await localeBundle(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry, language })
      const openings = story.opening.paragraphs[language]
      assert.equal(openings.length, 3)
      assert.equal(story.chapters.length >= 3, true)
      for (const [openingIndex, opening] of openings.entries()) {
        const openingText = opening.text.trim()
        const openingTokens = tokens(openingText, language)
        assert.ok(openingTokens.length >= 30, `${document.locale.slug} ${language} opening ${openingIndex}: substantive setup`)
        for (const [chapterIndex, chapter] of story.chapters.entries()) {
          const chapterText = chapter.body.trim()
          assert.notEqual(openingText, chapterText, `${document.locale.slug} ${language} ${openingIndex}/${chapterIndex}: exact duplicate`)
          assert.equal(chapterText.startsWith(openingText), false, `${document.locale.slug} ${language} ${openingIndex}/${chapterIndex}: copied prefix`)
          const chapterTokens = tokens(chapterText, language)
          const sharedRatio = longestSharedRun(openingTokens, chapterTokens) / Math.min(openingTokens.length, chapterTokens.length)
          assert.ok(sharedRatio < 0.5, `${document.locale.slug} ${language} ${openingIndex}/${chapterIndex}: shared contiguous ratio ${sharedRatio}`)
        }
      }
    }
  }
})

test('Wave A companion public narrative and source cards use reader dates, not page-opened workflow language', async () => {
  const sourceLimitedIds = [
    '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
    '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
    'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
  ]
  const workflowPattern = /(?:\b(?:page|timetable|operator page) opened (?:on|at)\b|\bon the date opened\b|หน้า(?:ตาราง|ที่|ทางการ|ผู้ให้บริการ|พิพิธภัณฑ์)?[^\n]{0,48}เปิดเมื่อ|(?:ณ )?วันที่เปิดดู)/iu
  for (const localeId of sourceLimitedIds) {
    const { document } = await localeBundle(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    const publicDocumentText = stringsIn({
      body: document.body,
      sourceCards: document.evidence.sources.map((source) => source.supports),
    }).join('\n')
    assert.doesNotMatch(publicDocumentText, workflowPattern, `${document.locale.slug}: raw public bytes`)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry, language })
      assert.doesNotMatch(stringsIn(story).join('\n'), workflowPattern, `${document.locale.slug}: ${language} production projection`)
    }
  }

  const talatNoi = (await localeBundle('547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3')).document
  const siam = (await localeBundle('8d8ed740-cd31-4b6a-859f-096f1f3d0b0e')).document
  const taChang = (await localeBundle('acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9')).document
  assert.match(talatNoi.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'tn-claim-museum-hours').text, /^As of 9 August 2026/u)
  assert.match(siam.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'si-claim-bts-current').text, /^As of 9 August 2026/u)
  assert.match(taChang.body.localizedContent.en.claimTranslations.find((row) => row.claimId === 'tc-claim-n9-current').text, /^As of 9 August 2026/u)
  const btsCard = siam.evidence.sources.find((source) => source.id === 'si-src-bts')
  assert.ok(btsCard)
  assert.doesNotMatch(`${btsCard.supports.th}\n${btsCard.supports.en}`, workflowPattern)
})

test('Wave A companion first substantive English mentions retain Thai originals and Ta Chang collision stays internal', async () => {
  const firstMentionCases = [
    ['1d671f78-108c-4bcb-9da8-a29a3117e931', 'Huai Khwang District', /Huai Khwang District \(เขตห้วยขวาง\)/u],
    ['1d671f78-108c-4bcb-9da8-a29a3117e931', 'Din Daeng District', /Din Daeng District \(เขตดินแดง\)/u],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 'Chinatown', /Chinatown \(ไชน่าทาวน์\)/u],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 'Yaowarat', /Yaowarat \(เยาวราช\)/u],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 'Song Wat', /Song Wat \(ทรงวาด\)/u],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 'Charoen Krung', /Charoen Krung \(เจริญกรุง\)/u],
    ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 'Hua Lamphong', /Hua Lamphong \(หัวลำโพง\)/u],
    ['8d8ed740-cd31-4b6a-859f-096f1f3d0b0e', 'Bangkok Art and Culture Centre', /Bangkok Art and Culture Centre \(หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC\)/u],
    ['8d8ed740-cd31-4b6a-859f-096f1f3d0b0e', 'Lido Connect', /Lido Connect \(ลิโด้ คอนเน็คท์\)/u],
    ['acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9', 'Wang Tha Phra', /Wang Tha Phra \(วังท่าพระ\)/u],
    ['e3f25f1e-35ab-4225-9cef-785b12612c98', 'Chao Phraya River', /Chao Phraya River \(แม่น้ำเจ้าพระยา\)/u],
    ['e3f25f1e-35ab-4225-9cef-785b12612c98', 'Wongwian Yai–Mahachai line', /Wongwian Yai–Mahachai line \(สายวงเวียนใหญ่–มหาชัย\)/u],
  ]
  for (const [localeId, english, expected] of firstMentionCases) {
    const { document } = await localeBundle(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    const story = outputDocumentToStory({ document, entry, language: 'en' })
    const storyReaderOrder = [
      story.eyebrow,
      story.thesis,
      story.quickAnswer,
      ...story.facets.map((row) => row.body),
      ...story.opening.paragraphs.en.map((row) => row.text),
      ...story.chapters.flatMap((row) => [row.kicker, row.title, row.body]),
      ...story.faqs.flatMap((row) => [row.q, row.a]),
    ].filter(Boolean)
    const evidenceReaderOrder = [
      story.eyebrow,
      story.thesis,
      story.quickAnswer,
      ...(story.evidencePack?.knownItems || []).flatMap(stringsIn),
      ...(story.evidencePack?.reasonItems || []).flatMap(stringsIn),
      ...(story.evidencePack?.safeItems || []).flatMap(stringsIn),
      ...(story.evidencePack?.questionItems || []).flatMap(stringsIn),
      ...(story.evidencePack?.nextItems || []).flatMap(stringsIn),
    ].filter(Boolean)
    const readerOrder = document.status.outputType === 'source_limited_planning_draft'
      ? storyReaderOrder
      : evidenceReaderOrder
    const first = readerOrder.find((text) => text.includes(english))
    assert.ok(first, `${document.locale.slug}: ${english} present`)
    assert.match(first, expected, `${document.locale.slug}: ${english} first mention`)
  }

  const { document, claims } = await localeBundle('acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9')
  const publicBody = stringsIn(document.body).join('\n')
  assert.doesNotMatch(publicBody, /Khao San Road|ถนนข้าวสาร|Grand Palace|พระบรมมหาราชวัง/u)
  const collision = claims.find((row) => row.claimId === 'tc-claim-name-collision-reject')
  assert.ok(collision)
  assert.equal(collision.status, 'retained_research_only')
  assert.equal(collision.publishable, false)
  assert.deepEqual(collision.jsonPointers, ['/internal-research-only'])
  assert.ok(!document.evidence.claimSourceMap.some((row) => row.claimId === collision.claimId))
})

test('Wave A companion reader projection exposes citations before technical boundary detail', async () => {
  for (const localeId of ids) {
    const { document } = await localeBundle(localeId)
    const entry = {
      localeId,
      slug: document.locale.slug,
      rank: document.locale.rank,
      rendererVariant: document.status.rendererVariant,
    }
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry, language })
      assert.equal(readerLayoutForStory(story).boundaryAfterContent, true)
      assert.equal(story.meta.recommendedDuration, null)
      assert.equal(story.hero, null)
      assert.equal(story.routeGuide.options.length, 0)
      assert.equal(story.trip.steps[language].length, 0)
      if (document.status.outputType === 'source_limited_planning_draft') {
        assert.ok(story.heroClaimIds.length > 0)
        assert.ok(story.heroSourceRefs.length > 0)
        assert.ok(story.quickAnswerClaimIds.length > 0)
        assert.ok(story.quickAnswerSourceRefs.length > 0)
        assert.ok(story.facets.every((row) => row.claimIds.length > 0 && row.sourceRefs.length > 0))
        assert.equal(story.opening.paragraphs[language].length, 3)
        assert.ok(story.opening.paragraphs[language].every((row) =>
          row.claimIds.length > 0 && row.sourceIds.length > 0 && row.sourceRefs.length > 0,
        ))
        assert.ok(story.faqs.every((row) => row.claimIds.length > 0 && row.sourceRefs.length > 0))
      } else {
        const rows = [
          ...(story.evidencePack?.knownItems || []),
          ...(story.evidencePack?.reasonItems || []),
          ...(story.evidencePack?.safeItems || []),
          ...(story.evidencePack?.questionItems || []),
        ]
        assert.ok(rows.length >= 8)
        assert.ok(rows.every((row) => row.claimIds.length > 0 && row.sourceRefs.length > 0))
      }
    }
    const publicText = stringsIn(document.body)
      .filter((value) => !/^(?:citywiki-|(?:[a-z]{2,4}[.-])?(?:claim|src)[.-]|editorial_|source_bound|reader_guidance|withheld$)/iu.test(value))
      .join('\n')
    assert.doesNotMatch(publicText, /\b(?:un)?confirmed\b|\bverified\b|\bevidence\b|หลักฐาน|ยืนยัน|ตรวจแล้ว|พิสูจน์|รับรอง/iu)
    assert.doesNotMatch(publicText, /Locale Insight|\blocale_id\b|topology|EPSG|release manifest|generator|\bQA\b/iu)
  }
})
