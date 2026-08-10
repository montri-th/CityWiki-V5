#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = path.resolve(
  projectRoot,
  outputArg || `working/${releaseId}/qa/wave-a-companion-remediation-mechanical-audit.json`,
)
const localeIds = [
  '1d671f78-108c-4bcb-9da8-a29a3117e931',
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
  'e3f25f1e-35ab-4225-9cef-785b12612c98',
]
const expectedSourceCardCounts = new Map([
  ['1d671f78-108c-4bcb-9da8-a29a3117e931', 3],
  ['547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3', 16],
  ['8d8ed740-cd31-4b6a-859f-096f1f3d0b0e', 12],
  ['acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9', 12],
  ['e3f25f1e-35ab-4225-9cef-785b12612c98', 10],
])
const expectedSourceCardCount = [...expectedSourceCardCounts.values()]
  .reduce((sum, count) => sum + count, 0)
const expectedUniqueLocalizedNoteCount = expectedSourceCardCount * 2

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const sortedSet = (values) => [...new Set(values || [])].sort()
const sameSet = (left, right) => JSON.stringify(sortedSet(left)) === JSON.stringify(sortedSet(right))
const stringsIn = (value) => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(stringsIn)
  if (value && typeof value === 'object') return Object.values(value).flatMap(stringsIn)
  return []
}
const moduleField = (modules, field) => {
  if (field === 'truthStatement' || field === 'quickAnswer') return {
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
const projectedField = (story, field, text) => field === 'quickAnswer'
  ? {
      text: story.quickAnswer,
      claimIds: story.quickAnswerClaimIds,
      sourceIds: story.quickAnswerSourceIds,
    }
  : story.facets.find((facet) => facet.body === text)
const issues = []
const check = (condition, code, detail) => {
  if (!condition) issues.push({ severity: 'P1', code, detail })
}

const documents = new Map()
for (const localeId of localeIds) {
  documents.set(localeId, await readJson(path.join(releaseRoot, 'locales', `${localeId}.json`)))
}

const sourceCards = [...documents.values()].flatMap((document) => document.evidence?.sources || [])
const noteValues = sourceCards.flatMap((source) => [source.supports?.th, source.supports?.en])
for (const [localeId, expected] of expectedSourceCardCounts) {
  const actual = documents.get(localeId).evidence?.sources?.length || 0
  check(actual === expected, 'SOURCE_CARD_COUNT_BY_LOCALE', { localeId, expected, actual })
}
check(sourceCards.length === expectedSourceCardCount, 'SOURCE_CARD_COUNT', {
  expected: expectedSourceCardCount,
  actual: sourceCards.length,
})
check(noteValues.every((value) => typeof value === 'string' && value.trim()), 'SOURCE_NOTE_EMPTY', null)
check(new Set(noteValues).size === expectedUniqueLocalizedNoteCount, 'SOURCE_NOTE_NOT_SOURCE_SPECIFIC', {
  expectedUniqueLocalizedNotes: expectedUniqueLocalizedNoteCount,
  actual: new Set(noteValues).size,
})
const backstagePattern = /^ใช้ “.+” ของ .+ เฉพาะขอบเขตที่หน้าต้นทางระบุ|^Use “.+” by .+ only for the scope stated on the source page|research workflow|source handling|downstream use/iu
check(noteValues.every((value) => !backstagePattern.test(value)), 'SOURCE_NOTE_BACKSTAGE_TEMPLATE', null)

const siam = documents.get('8d8ed740-cd31-4b6a-859f-096f1f3d0b0e')
const taChang = documents.get('acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9')
const talatNoi = documents.get('547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3')
const siamSourceIds = (siam.evidence?.sources || []).map((source) => source.id)
check(
  siamSourceIds.filter((sourceId) => sourceId === 'si-src-siam-piwat-milestones').length === 1 &&
    !siamSourceIds.includes('si-src-siam-center') &&
    !siamSourceIds.includes('si-src-siam-discovery'),
  'SIAM_OWNER_MILESTONE_SOURCE_CARD',
  siamSourceIds,
)
for (const modules of [siam.body.supportedModules, siam.body.localizedContent.en.supportedModules]) {
  check(sameSet(modules.story.claimRefs.pullLine, [
    'si-claim-lido-reuse',
    'si-claim-busking-capability',
  ]), 'SIAM_PULL_LINE_CLAIM_UNION', modules.story.claimRefs.pullLine)
  check(sameSet(modules.story.sourceRefs.pullLine, [
    'si-src-lido-about',
    'si-src-pmcu-history',
    'si-src-bma-publicspace',
  ]), 'SIAM_PULL_LINE_SOURCE_UNION', modules.story.sourceRefs.pullLine)
}
for (const modules of [taChang.body.supportedModules, taChang.body.localizedContent.en.supportedModules]) {
  check(sameSet(modules.story.claimRefs.pullLine, [
    'tc-claim-n9-current',
    'tc-claim-two-pier-faces',
    'tc-claim-pier-street-connection',
    'tc-claim-campus-visual-seam',
  ]), 'TA_CHANG_PULL_LINE_CLAIM_UNION', modules.story.claimRefs.pullLine)
  check(sameSet(modules.story.sourceRefs.pullLine, [
    'tc-src-touristboat',
    'tc-src-marine-annual',
    'tc-src-marine-port',
    'tc-src-su-library',
  ]), 'TA_CHANG_PULL_LINE_SOURCE_UNION', modules.story.sourceRefs.pullLine)
}

const faithClaim = talatNoi.evidence.claimSourceMap
  .find((row) => row.claimId === 'tn-claim-multifaith-layer')
const faithTranslation = talatNoi.body.localizedContent.en.claimTranslations
  .find((row) => row.claimId === 'tn-claim-multifaith-layer')?.text || ''
check(Boolean(faithClaim), 'TALAT_NOI_FAITH_CLAIM_MISSING', null)
check(!/จังหวะ|ผู้ดูแล|ทางเข้า|rhythm|custodian|entrance/iu.test(faithClaim?.claimText || ''), 'TALAT_NOI_RHYTHM_EXCEEDS_CAP', faithClaim?.claimText)
check(/ศาลเจ้าโจวซือกง.+ศาลเจ้าโรงเกือก.+โบสถ์กาลหว่าร์/iu.test(faithTranslation), 'TALAT_NOI_ENGLISH_THAI_ORIGINALS', faithTranslation)

const semanticFieldContracts = {
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3': {
    truthStatement: {
      claimIds: ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
      clauses: {
        th: [[/ผู้มาเยือนให้งาน บ้าน/u, ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']], [/พื้นที่ศรัทธา/u, ['tn-claim-multifaith-layer', 'tn-claim-respect-active-space']], [/มาก่อนภาพผนัง/u, ['tn-claim-respect-active-space', 'tn-claim-street-art-dated']]],
        en: [[/visitors give working lanes, homes/u, ['tn-claim-community-identity', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']], [/faith thresholds priority/u, ['tn-claim-multifaith-layer', 'tn-claim-respect-active-space']], [/over the photo wall/u, ['tn-claim-respect-active-space', 'tn-claim-street-art-dated']]],
      },
    },
    quickAnswer: {
      claimIds: ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-museum-arrival-2026', 'tn-claim-respect-active-space', 'tn-claim-street-art-dated'],
      clauses: {
        th: [[/พิพิธตลาดน้อย.+ตรอกงาน.+พื้นที่สาธารณะ/u, ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']], [/ทางจากหัวลำโพงไร้ขั้นตลอดช่วง/u, ['tn-claim-museum-arrival-2026']], [/ร้านงานช่างทุกแห่งเปิดรับผู้มาเยือน/u, ['tn-claim-work-heritage']], [/ผนังสตรีทอาร์ตปี 2020.+เหมือนเดิม/u, ['tn-claim-street-art-dated']]],
        en: [[/Talat Noi Museum \(พิพิธตลาดน้อย\).+working-lane.+public space/u, ['tn-claim-machine-shop-museum', 'tn-claim-work-heritage', 'tn-claim-respect-active-space']], [/Hua Lamphong \(หัวลำโพง\).+step-free/u, ['tn-claim-museum-arrival-2026']], [/every workshop open to visitors/u, ['tn-claim-work-heritage']], [/2020 street-art wall unchanged/u, ['tn-claim-street-art-dated']]],
      },
    },
    pullLine: {
      claimIds: ['tn-claim-machine-shop-museum'],
      clauses: {
        th: [[/โรงกลึงเก่าที่กลายเป็นพิพิธภัณฑ์.+ความทรงจำของงาน.+ไม่ใช่จากผนัง/u, ['tn-claim-machine-shop-museum']]],
        en: [[/former machine workshop turned museum.+working memory.+not the familiar wall/u, ['tn-claim-machine-shop-museum']]],
      },
    },
    goodFor: {
      claimIds: ['tn-claim-work-heritage', 'tn-claim-machine-shop-museum', 'tn-claim-multifaith-layer', 'tn-claim-respect-active-space'],
      clauses: {
        th: [[/งานช่าง/u, ['tn-claim-work-heritage']], [/ความทรงจำของอาคาร/u, ['tn-claim-machine-shop-museum']], [/ภูมิทัศน์ศรัทธา/u, ['tn-claim-multifaith-layer']], [/วางกล้องไว้ทีหลัง.+พื้นที่กำลังทำงาน/u, ['tn-claim-respect-active-space']]],
        en: [[/craft work/u, ['tn-claim-work-heritage']], [/building memory/u, ['tn-claim-machine-shop-museum']], [/distinct faith layers/u, ['tn-claim-multifaith-layer']], [/put the camera second.+place is working/u, ['tn-claim-respect-active-space']]],
      },
    },
    lessIdealFor: {
      claimIds: ['tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
      clauses: {
        th: [[/เวลาพิพิธภัณฑ์.+ประกาศพิเศษ/u, ['tn-claim-museum-hours']], [/บรรยากาศเทศกาลในวันธรรมดา/u, ['tn-claim-event-not-normal']], [/ผนังสตรีทอาร์ตปี 2020.+เหมือนเดิม/u, ['tn-claim-street-art-dated']]],
        en: [[/museum schedule.+special notices/u, ['tn-claim-museum-hours']], [/festival conditions on an ordinary day/u, ['tn-claim-event-not-normal']], [/2020 street-art wall.+unchanged/u, ['tn-claim-street-art-dated']]],
      },
    },
    mainFriction: {
      claimIds: ['tn-claim-museum-arrival-2026', 'tn-claim-museum-hours', 'tn-claim-event-not-normal', 'tn-claim-street-art-dated'],
      clauses: {
        th: [[/ทางจากหัวลำโพง.+ไม่ได้บอกพื้นและทางไร้ขั้น/u, ['tn-claim-museum-arrival-2026']], [/เวลาเปิดพิพิธภัณฑ์/u, ['tn-claim-museum-hours']], [/สภาพเทศกาล/u, ['tn-claim-event-not-normal']], [/ผนัง.+ปี 2020/u, ['tn-claim-street-art-dated']]],
        en: [[/Hua Lamphong \(หัวลำโพง\).+surfaces and step-free continuity unknown/u, ['tn-claim-museum-arrival-2026']], [/Museum hours/u, ['tn-claim-museum-hours']], [/festival conditions/u, ['tn-claim-event-not-normal']], [/wall photographed in 2020/u, ['tn-claim-street-art-dated']]],
      },
    },
  },
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e': {
    truthStatement: {
      claimIds: ['si-claim-locale-identity', 'si-claim-open-air-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art'],
      clauses: {
        th: [[/ชานชาลา ถนน/u, ['si-claim-locale-identity', 'si-claim-open-air-form']], [/โรงหนังเดิม/u, ['si-claim-lido-reuse']], [/หอศิลป์สาธารณะ/u, ['si-claim-bacc-public-art']]],
        en: [[/platform, a street/u, ['si-claim-locale-identity', 'si-claim-open-air-form']], [/reused cinema/u, ['si-claim-lido-reuse']], [/public art centre/u, ['si-claim-bacc-public-art']]],
      },
    },
    quickAnswer: {
      claimIds: ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse', 'si-claim-busking-capability', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link', 'si-claim-live-recheck'],
      clauses: {
        th: [[/ถนนสยามสแควร์.+BACC.+Lido Connect/u, ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse']], [/การแสดงแน่นอน/u, ['si-claim-busking-capability', 'si-claim-lido-reuse']], [/ทางไร้ขั้นต่อเนื่องระหว่างสมอ/u, ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link']], [/ประกาศเดียวที่บอกทุกตาราง/u, ['si-claim-live-recheck']]],
        en: [[/Siam Square \(สยามสแควร์\).+Bangkok Art and Culture Centre \(หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC\).+Lido Connect \(ลิโด้ คอนเน็คท์\)/u, ['si-claim-open-air-form', 'si-claim-bacc-public-art', 'si-claim-lido-reuse']], [/guaranteed performance/u, ['si-claim-busking-capability', 'si-claim-lido-reuse']], [/continuous step-free link between these anchors/u, ['si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link']], [/one notice covering every schedule/u, ['si-claim-live-recheck']]],
      },
    },
    pullLine: {
      claimIds: ['si-claim-lido-reuse', 'si-claim-busking-capability'],
      clauses: {
        th: [[/โรงหนังเดิม/u, ['si-claim-lido-reuse']], [/จุดแสดง 2×4 เมตร.+ไม่ต้องสมมติว่าจะมีโชว์/u, ['si-claim-busking-capability']]],
        en: [[/reused cinema/u, ['si-claim-lido-reuse']], [/2×4-metre performance spot.+without assuming a show/u, ['si-claim-busking-capability']]],
      },
    },
    goodFor: {
      claimIds: ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form', 'si-claim-lido-reuse', 'si-claim-bacc-public-art', 'si-claim-public-commerce-seam'],
      clauses: {
        th: [[/รูปเมืองแนวราบ/u, ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']], [/การปรับใช้โรงภาพยนตร์/u, ['si-claim-lido-reuse']], [/รอยต่อระหว่างพื้นที่ศิลปะสาธารณะกับการค้า/u, ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam']]],
        en: [[/low-rise urban form/u, ['si-claim-open-air-form', 'si-claim-gridded-low-rise-form']], [/cinema reuse/u, ['si-claim-lido-reuse']], [/seam between public art and commerce/u, ['si-claim-bacc-public-art', 'si-claim-public-commerce-seam']]],
      },
    },
    lessIdealFor: {
      claimIds: ['si-claim-event-not-normal', 'si-claim-bacc-accessibility', 'si-claim-lido-bts-link'],
      clauses: {
        th: [[/สงกรานต์ 10–15 เมษายน 2026.+วันธรรมดา/u, ['si-claim-event-not-normal']], [/ทางไร้ขั้น.+สิ่งอำนวยความสะดวกใน BACC.+คำแนะนำทาง.+Lido/u, ['si-claim-bacc-accessibility', 'si-claim-lido-bts-link']]],
        en: [[/10–15 April 2026 Songkran crowd.+ordinary day/u, ['si-claim-event-not-normal']], [/step-free connection.+BACC’s building facilities.+Lido’s direction/u, ['si-claim-bacc-accessibility', 'si-claim-lido-bts-link']]],
      },
    },
    mainFriction: {
      claimIds: ['si-claim-bts-current', 'si-claim-bacc-hours', 'si-claim-live-recheck', 'si-claim-bacc-accessibility', 'si-claim-bacc-national-stadium-return', 'si-claim-lido-bts-link'],
      clauses: {
        th: [[/เวลา BTS/u, ['si-claim-bts-current']], [/เวลาเปิด BACC/u, ['si-claim-bacc-hours']], [/Walking Street ซอย 7.+โปรแกรม.+ดูแยกกัน/u, ['si-claim-live-recheck']], [/สิ่งอำนวยความสะดวกใน BACC/u, ['si-claim-bacc-accessibility']], [/ทางเชื่อม BACC–BTS สนามกีฬาแห่งชาติ/u, ['si-claim-bacc-national-stadium-return']], [/BTS สยามไป Lido.+ไม่ได้บอกทางไร้ขั้นต่อเนื่อง/u, ['si-claim-lido-bts-link']]],
        en: [[/BTS service times/u, ['si-claim-bts-current']], [/Bangkok Art and Culture Centre \(หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร; BACC\) opening hours/u, ['si-claim-bacc-hours']], [/Siam Square Soi 7 \(สยามสแควร์ซอย 7\).+chosen programme.+separate current checks/u, ['si-claim-live-recheck']], [/BACC’s building facilities/u, ['si-claim-bacc-accessibility']], [/National Stadium connection/u, ['si-claim-bacc-national-stadium-return']], [/Lido Connect \(ลิโด้ คอนเน็คท์\).+Siam BTS Station \(สถานี BTS สยาม\).+do not establish continuous step-free/u, ['si-claim-lido-bts-link']]],
      },
    },
  },
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9': {
    truthStatement: {
      claimIds: ['tc-claim-locale-identity', 'tc-claim-pier-street-connection', 'tc-claim-rowhouse-seam', 'tc-claim-campus-history'],
      clauses: {
        th: [[/จุดลงเรือ.+ต่อเข้าสู่ถนน/u, ['tc-claim-locale-identity', 'tc-claim-pier-street-connection']], [/การค้า/u, ['tc-claim-rowhouse-seam']], [/พื้นที่เรียนรู้/u, ['tc-claim-campus-history']]],
        en: [[/boat stop.+pier continue into streets/u, ['tc-claim-locale-identity', 'tc-claim-pier-street-connection']], [/commerce/u, ['tc-claim-rowhouse-seam']], [/place of learning/u, ['tc-claim-campus-history']]],
      },
    },
    quickAnswer: {
      claimIds: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-live-recheck', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
      clauses: {
        th: [[/N9 ของ Tourist Boat/u, ['tc-claim-n9-current']], [/โครงสร้างท่าเหนือ–ใต้.+จุดต่อถนนของท่าใต้/u, ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']], [/ตารางเดียวสำหรับเรือทุกประเภท/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']], [/สิทธิ์เข้าภายในมหาวิทยาลัยทุกส่วน/u, ['tc-claim-public-entry-cap']], [/ทางไร้ขั้นไปท่ามหาราช/u, ['tc-claim-walkable-pier-chain']]],
        en: [[/N9 Tourist Boat stop/u, ['tc-claim-n9-current']], [/two recorded pier structures.+south pier’s street connection/u, ['tc-claim-two-pier-faces', 'tc-claim-pier-street-connection']], [/one timetable for every boat service/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']], [/entry to every university interior/u, ['tc-claim-public-entry-cap']], [/step-free onward walk to Tha Maharaj \(ท่ามหาราช\)/u, ['tc-claim-walkable-pier-chain']]],
      },
    },
    pullLine: {
      claimIds: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-pier-street-connection', 'tc-claim-campus-visual-seam'],
      clauses: {
        th: [[/หมุด N9/u, ['tc-claim-n9-current']], [/ท่าเหนือ ท่าใต้/u, ['tc-claim-two-pier-faces']], [/ถนนสองสาย/u, ['tc-claim-pier-street-connection']], [/แนวสายตาของวังท่าพระ/u, ['tc-claim-campus-visual-seam']]],
        en: [[/N9 pin/u, ['tc-claim-n9-current']], [/north and south pier faces/u, ['tc-claim-two-pier-faces']], [/two roads/u, ['tc-claim-pier-street-connection']], [/Wang Tha Phra \(วังท่าพระ\).+visual layer/u, ['tc-claim-campus-visual-seam']]],
      },
    },
    goodFor: {
      claimIds: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-rowhouse-seam', 'tc-claim-campus-visual-seam'],
      clauses: {
        th: [[/ระบบท่าเรือ/u, ['tc-claim-n9-current', 'tc-claim-two-pier-faces']], [/หน้าถนนที่ยังมีการค้า/u, ['tc-claim-rowhouse-seam']], [/ความสัมพันธ์ทางสายตา.+วังท่าพระ.+อาคารเรียนรู้/u, ['tc-claim-campus-visual-seam']]],
        en: [[/pier systems/u, ['tc-claim-n9-current', 'tc-claim-two-pier-faces']], [/commercial street frontage/u, ['tc-claim-rowhouse-seam']], [/visual relationship between Wang Tha Phra and its learning buildings/u, ['tc-claim-campus-visual-seam']]],
      },
    },
    lessIdealFor: {
      claimIds: ['tc-claim-n9-current', 'tc-claim-live-recheck', 'tc-claim-plaza-bookable', 'tc-claim-walkable-pier-chain'],
      clauses: {
        th: [[/ตาราง Tourist Boat ใช้แทนเรือข้ามฟากและผู้ให้บริการอื่น/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']], [/การแสดงเพราะลานเปิดให้จอง/u, ['tc-claim-plaza-bookable']], [/คำแนะนำเดินไปท่ามหาราช.+สภาพพื้นและขั้น/u, ['tc-claim-walkable-pier-chain']]],
        en: [[/Tourist Boat timetable to govern ferries or other operators/u, ['tc-claim-n9-current', 'tc-claim-live-recheck']], [/performance because the riverside plaza can be booked/u, ['tc-claim-plaza-bookable']], [/Tha Maharaj’s walking direction describes surfaces and steps/u, ['tc-claim-walkable-pier-chain']]],
      },
    },
    mainFriction: {
      claimIds: ['tc-claim-n9-current', 'tc-claim-two-pier-faces', 'tc-claim-public-entry-cap', 'tc-claim-walkable-pier-chain'],
      clauses: {
        th: [[/N9 ระบุจุดจอดของ Tourist Boat/u, ['tc-claim-n9-current']], [/แยกโครงสร้างท่าเหนือ–ใต้/u, ['tc-claim-two-pier-faces']], [/มหาวิทยาลัยไม่ได้เปิดทุกพื้นที่ภายใน/u, ['tc-claim-public-entry-cap']], [/เดินไปท่ามหาราชไม่ได้บอกพื้น ขั้น หรือทางไร้ขั้น/u, ['tc-claim-walkable-pier-chain']]],
        en: [[/N9 identifies the Tourist Boat stop/u, ['tc-claim-n9-current']], [/records distinguish north and south structures/u, ['tc-claim-two-pier-faces']], [/University pages do not open every interior/u, ['tc-claim-public-entry-cap']], [/Tha Maharaj’s walking direction does not describe surfaces or step-free access/u, ['tc-claim-walkable-pier-chain']]],
      },
    },
  },
}
let semanticFieldCheckCount = 0
let semanticClauseCheckCount = 0
let productionSemanticFieldCheckCount = 0
for (const [localeId, fields] of Object.entries(semanticFieldContracts)) {
  const document = documents.get(localeId)
  const sourceIdsByClaim = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
  const entry = {
    localeId,
    slug: document.locale.slug,
    rank: document.locale.rank,
    rendererVariant: document.status.rendererVariant,
  }
  for (const [language, modules] of [
    ['th', document.body.supportedModules],
    ['en', document.body.localizedContent.en.supportedModules],
  ]) {
    const story = outputDocumentToStory({ document, entry, language })
    for (const [field, contract] of Object.entries(fields)) {
      const row = moduleField(modules, field)
      const expectedSourceIds = contract.claimIds.flatMap((claimId) => sourceIdsByClaim.get(claimId) || [])
      check(sameSet(row.claimIds, contract.claimIds), 'SEMANTIC_FIELD_CLAIM_UNION', {
        localeId,
        language,
        field,
        expected: contract.claimIds,
        actual: row.claimIds,
      })
      check(sameSet(row.sourceIds, expectedSourceIds), 'SEMANTIC_FIELD_SOURCE_UNION', {
        localeId,
        language,
        field,
        expected: sortedSet(expectedSourceIds),
        actual: sortedSet(row.sourceIds),
      })
      for (const [pattern, requiredClaimIds] of contract.clauses[language]) {
        check(pattern.test(row.text), 'SEMANTIC_CLAUSE_TEXT', {
          localeId,
          language,
          field,
          pattern: String(pattern),
          text: row.text,
        })
        check(requiredClaimIds.every((claimId) => row.claimIds.includes(claimId)), 'SEMANTIC_CLAUSE_CLAIM_SUPPORT', {
          localeId,
          language,
          field,
          requiredClaimIds,
          actual: row.claimIds,
        })
        semanticClauseCheckCount += 1
      }
      const projected = projectedField(story, field, row.text)
      check(Boolean(projected), 'SEMANTIC_PRODUCTION_FIELD_MISSING', { localeId, language, field })
      check(projected?.text === row.text || projected?.body === row.text, 'SEMANTIC_PRODUCTION_TEXT_MISMATCH', {
        localeId,
        language,
        field,
      })
      check(sameSet(projected?.claimIds, contract.claimIds), 'SEMANTIC_PRODUCTION_CLAIM_UNION', {
        localeId,
        language,
        field,
        expected: contract.claimIds,
        actual: projected?.claimIds,
      })
      check(sameSet(projected?.sourceIds, expectedSourceIds), 'SEMANTIC_PRODUCTION_SOURCE_UNION', {
        localeId,
        language,
        field,
        expected: sortedSet(expectedSourceIds),
        actual: sortedSet(projected?.sourceIds),
      })
      semanticFieldCheckCount += 1
      productionSemanticFieldCheckCount += 1
    }
  }
}

const firstMentionChecks = [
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
for (const [localeId, english, pattern] of firstMentionChecks) {
  const document = documents.get(localeId)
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
    ...(story.opening?.paragraphs?.en || []).map((row) => row.text),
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
  const first = readerOrder.find((text) => text.includes(english)) || ''
  check(Boolean(first), 'FIRST_ENGLISH_MENTION_NAMED_ENTITY_MISSING', { localeId, english })
  check(pattern.test(first), 'FIRST_ENGLISH_MENTION_THAI_ORIGINAL', {
    localeId,
    english,
    pattern: String(pattern),
    first,
  })
}
const taChangPublicText = stringsIn(taChang.body).join('\n')
const taChangCollisionReferenceAbsent = !/Khao San Road|ถนนข้าวสาร/u.test(taChangPublicText)
const taChangGrandPalaceReferenceAbsent = !/Grand Palace|พระบรมมหาราชวัง/u.test(taChangPublicText)
check(taChangCollisionReferenceAbsent, 'TA_CHANG_RESEARCH_ONLY_COLLISION_PUBLIC', null)
check(taChangGrandPalaceReferenceAbsent, 'TA_CHANG_REMOVED_GRAND_PALACE_REFERENCE', null)
const taChangClaims = (await readJson(path.join(
  releaseRoot,
  'research/acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9/claim-ledger.json',
))).claims
const collisionClaim = taChangClaims.find((row) => row.claimId === 'tc-claim-name-collision-reject')
check(collisionClaim?.status === 'retained_research_only' && collisionClaim?.publishable === false, 'TA_CHANG_COLLISION_NOT_RETAINED_INTERNAL', collisionClaim)
check(sameSet(collisionClaim?.jsonPointers, ['/internal-research-only']), 'TA_CHANG_COLLISION_POINTER', collisionClaim?.jsonPointers)

const sourceLimitedIds = [
  '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
  '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
  'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
]
const segmenters = {
  th: new Intl.Segmenter('th', { granularity: 'word' }),
  en: new Intl.Segmenter('en', { granularity: 'word' }),
}
const tokens = (value, language) => [...segmenters[language]
  .segment(String(value || '').normalize('NFKC').toLocaleLowerCase(language))]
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
let productionOpeningCount = 0
let sameIndexOpeningChapterPairCount = 0
let allOpeningChapterPairCount = 0
let exactOpeningChapterDuplicateCount = 0
let openingChapterPrefixDuplicateCount = 0
let substantialOpeningChapterOverlapCount = 0
let maximumOpeningChapterSharedRatio = 0
for (const localeId of sourceLimitedIds) {
  const document = documents.get(localeId)
  const entry = {
    localeId,
    slug: document.locale.slug,
    rank: document.locale.rank,
    rendererVariant: document.status.rendererVariant,
  }
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry, language })
    const openings = story.opening.paragraphs[language]
    check(openings.length === 3, 'PRODUCTION_OPENING_COUNT', {
      localeId,
      language,
      expected: 3,
      actual: openings.length,
    })
    productionOpeningCount += openings.length
    for (const [openingIndex, opening] of openings.entries()) {
      const openingText = opening.text.trim()
      const openingTokens = tokens(openingText, language)
      check(openingTokens.length >= 30, 'PRODUCTION_OPENING_NOT_SUBSTANTIVE', {
        localeId,
        language,
        openingIndex,
        tokenCount: openingTokens.length,
      })
      for (const [chapterIndex, chapter] of story.chapters.entries()) {
        const chapterText = chapter.body.trim()
        const chapterTokens = tokens(chapterText, language)
        const denominator = Math.min(openingTokens.length, chapterTokens.length)
        const sharedRatio = denominator > 0
          ? longestSharedRun(openingTokens, chapterTokens) / denominator
          : 0
        if (openingText === chapterText) exactOpeningChapterDuplicateCount += 1
        if (chapterText.startsWith(openingText)) openingChapterPrefixDuplicateCount += 1
        if (sharedRatio >= 0.5) substantialOpeningChapterOverlapCount += 1
        maximumOpeningChapterSharedRatio = Math.max(maximumOpeningChapterSharedRatio, sharedRatio)
        check(openingText !== chapterText, 'PRODUCTION_OPENING_EXACT_CHAPTER_DUPLICATE', {
          localeId,
          language,
          openingIndex,
          chapterIndex,
        })
        check(!chapterText.startsWith(openingText), 'PRODUCTION_OPENING_CHAPTER_PREFIX_DUPLICATE', {
          localeId,
          language,
          openingIndex,
          chapterIndex,
        })
        check(sharedRatio < 0.5, 'PRODUCTION_OPENING_SUBSTANTIAL_CHAPTER_OVERLAP', {
          localeId,
          language,
          openingIndex,
          chapterIndex,
          sharedRatio,
        })
        allOpeningChapterPairCount += 1
        if (openingIndex === chapterIndex) sameIndexOpeningChapterPairCount += 1
      }
    }
  }
}
check(sameIndexOpeningChapterPairCount === 18, 'OPENING_CHAPTER_REPAIR_SCOPE', {
  expected: 18,
  actual: sameIndexOpeningChapterPairCount,
})

const workflowPattern = /(?:\b(?:page|timetable|operator page) opened (?:on|at)\b|\bon the date opened\b|หน้า(?:ตาราง|ที่|ทางการ|ผู้ให้บริการ|พิพิธภัณฑ์)?[^\n]{0,48}เปิดเมื่อ|(?:ณ )?วันที่เปิดดู)/giu
const countWorkflowMatches = (value) => String(value || '').match(workflowPattern)?.length || 0
let rawPublicWorkflowOccurrenceCount = 0
let sourceCardWorkflowOccurrenceCount = 0
let productionWorkflowOccurrenceCount = 0
for (const [localeId, document] of documents) {
  const documentBody = stringsIn(document.body).join('\n')
  const sourceCardText = stringsIn(document.evidence.sources.map((source) => source.supports)).join('\n')
  const bodyCount = countWorkflowMatches(documentBody)
  const cardCount = countWorkflowMatches(sourceCardText)
  rawPublicWorkflowOccurrenceCount += bodyCount + cardCount
  sourceCardWorkflowOccurrenceCount += cardCount
  check(bodyCount === 0, 'PUBLIC_BODY_RESEARCH_WORKFLOW_LANGUAGE', { localeId, count: bodyCount })
  check(cardCount === 0, 'PUBLIC_SOURCE_CARD_RESEARCH_WORKFLOW_LANGUAGE', { localeId, count: cardCount })
  const entry = {
    localeId,
    slug: document.locale.slug,
    rank: document.locale.rank,
    rendererVariant: document.status.rendererVariant,
  }
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry, language })
    const count = countWorkflowMatches(stringsIn(story).join('\n'))
    productionWorkflowOccurrenceCount += count
    check(count === 0, 'PRODUCTION_RESEARCH_WORKFLOW_LANGUAGE', { localeId, language, count })
  }
}
const btsSourceCard = siam.evidence.sources.find((source) => source.id === 'si-src-bts')
check(Boolean(btsSourceCard), 'SIAM_BTS_SOURCE_CARD_MISSING', null)
check(countWorkflowMatches(stringsIn(btsSourceCard?.supports).join('\n')) === 0, 'SIAM_BTS_SOURCE_CARD_WORKFLOW_LANGUAGE', btsSourceCard?.supports)
const temporalTranslationChecks = [
  [talatNoi, 'tn-claim-museum-hours'],
  [siam, 'si-claim-bts-current'],
  [taChang, 'tc-claim-n9-current'],
]
for (const [document, claimId] of temporalTranslationChecks) {
  const translation = document.body.localizedContent.en.claimTranslations
    .find((row) => row.claimId === claimId)?.text || ''
  check(/^As of 9 August 2026/u.test(translation), 'READER_TEMPORAL_WORDING', {
    localeId: document.locale.localeId,
    claimId,
    translation,
  })
}

for (const [localeId, document] of documents) {
  check(document.status?.activationStatus === 'not_active', 'ACTIVATION_STATUS', localeId)
  check(document.status?.publicationAuthorized === false, 'PUBLICATION_AUTHORIZATION', localeId)
  check(document.status?.indexPolicy === 'noindex', 'INDEX_POLICY', localeId)
  check(document.body?.supportedModules?.routeDraft?.routeWithheld !== false, 'ROUTE_NOT_WITHHELD', localeId)
  check((document.body?.supportedModules?.routeDraft?.stops || []).length === 0, 'ROUTE_STOPS_PRESENT', localeId)
  check(document.body?.supportedModules?.decision?.recommendedDuration == null, 'DURATION_PRESENT', localeId)
  check(document.media == null, 'MEDIA_PRESENT', localeId)
}

const silentReport = await readJson(path.join(releaseRoot, 'qa/wave-a-companion-silent-provenance.json'))
check(silentReport.checkedLocaleCount === 5, 'SILENT_GATE_SCOPE', silentReport.checkedLocaleCount)
check(silentReport.passed === true && silentReport.severityCounts?.P1 === 0, 'SILENT_GATE_FAILED', silentReport.severityCounts)

const manifestPath = path.join(releaseRoot, 'qa/wave-a-companion-build-manifest.json')
const manifestText = await readFile(manifestPath)
const manifest = JSON.parse(manifestText)
let artifactHashMismatchCount = 0
for (const artifact of [...manifest.artifacts, ...manifest.scripts]) {
  const bytes = await readFile(path.join(projectRoot, artifact.path))
  if (sha256(bytes) !== artifact.sha256) artifactHashMismatchCount += 1
}
check(artifactHashMismatchCount === 0, 'BUILD_MANIFEST_HASH_MISMATCH', artifactHashMismatchCount)

const localeSha256 = Object.fromEntries(await Promise.all(localeIds.map(async (localeId) => {
  const bytes = await readFile(path.join(releaseRoot, 'locales', `${localeId}.json`))
  return [localeId, sha256(bytes)]
})))
const report = {
  schemaVersion: 'citywiki-wave-a-companion-remediation-mechanical-audit-v3',
  releaseId,
  localeIds,
  localeCount: localeIds.length,
  sourceCardCount: sourceCards.length,
  localizedSourceNoteCount: noteValues.length,
  uniqueLocalizedSourceNoteCount: new Set(noteValues).size,
  semanticDistinctFieldCount: Object.values(semanticFieldContracts).reduce((sum, fields) => sum + Object.keys(fields).length, 0),
  semanticFieldCheckCount,
  semanticClauseCheckCount,
  productionSemanticFieldCheckCount,
  productionOpeningCount,
  sameIndexOpeningChapterPairCount,
  allOpeningChapterPairCount,
  exactOpeningChapterDuplicateCount,
  openingChapterPrefixDuplicateCount,
  substantialOpeningChapterOverlapCount,
  maximumOpeningChapterSharedRatio,
  priorReaderWorkflowOccurrenceCount: 12,
  rawPublicWorkflowOccurrenceCount,
  sourceCardWorkflowOccurrenceCount,
  productionWorkflowOccurrenceCount,
  firstEnglishParentheticalCheckCount: firstMentionChecks.length,
  firstEnglishMentionResolutionCount: firstMentionChecks.length +
    (taChangCollisionReferenceAbsent ? 1 : 0) +
    (taChangGrandPalaceReferenceAbsent ? 1 : 0),
  removedGrandPalaceNamedReferenceCount: taChangGrandPalaceReferenceAbsent ? 1 : 0,
  removedResearchOnlyNamedReferenceCount: taChangCollisionReferenceAbsent ? 1 : 0,
  researchOnlyCollisionPublicMentionCount: taChangCollisionReferenceAbsent ? 0 : 1,
  silentProvenanceIssueCount: silentReport.severityCounts?.P1 ?? null,
  buildManifestSha256: sha256(manifestText),
  buildManifestEntryCount: manifest.artifacts.length + manifest.scripts.length,
  artifactHashMismatchCount,
  localeSha256,
  mechanicalChecksPassed: issues.length === 0,
  independentPassClaim: false,
  editorialReviewStatus: 'pending_different_independent_reviewer',
  publicationAuthorized: false,
  issues,
}

await writeFile(outputFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ outputFile, ...report }, null, 2))
if (!report.mechanicalChecksPassed) process.exitCode = 1
