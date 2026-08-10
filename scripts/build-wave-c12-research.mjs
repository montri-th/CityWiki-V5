#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  getC12EntitySeedBindings,
  getC12FaqClaimIds,
  getC12FieldSeedBindings,
  getC12PublicSourceNote,
} from './wave-c12-localizations.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(projectRoot, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const localeIds = [
  '57ccce24-5da4-41c0-8bc3-9762993033c9',
  '6e33e929-aa4e-4a80-84ae-3518a455a198',
  'f7a3d414-68df-4183-9f1a-cadbc938136b',
  '57ffb878-d940-4f19-a80d-8ea42546f2d2',
  'ff834ac5-2cb7-4ca3-be9e-0585de208c9a',
]
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const unique = (values) => [...new Set(values.filter(Boolean))]
const thaiReadinessGap2 = {
  '6e33e929-aa4e-4a80-84ae-3518a455a198': 'เวลาเปิด จุดทางเข้า และผู้ดำเนินการตามกฎหมายที่ผู้รับผิดชอบระบุในปัจจุบัน',
  'f7a3d414-68df-4183-9f1a-cadbc938136b': 'จุดทางเข้า เวลาเปิด และเงื่อนไขพิธีในปัจจุบัน',
  '57ffb878-d940-4f19-a80d-8ea42546f2d2': 'ผู้ดูแลตลาดและจุดทางเข้าที่แน่นอนในปัจจุบัน',
}
const c12QualityTextReplacements = new Map([
  ['แยกสิ่งที่หลักฐานยืนยันออกจากสิ่งที่ยังต้องตรวจสดอย่างชัดเจน', 'แยกสิ่งที่หน้าต้นทางระบุออกจากสิ่งที่ยังต้องถามหรือตรวจสดอย่างชัดเจน'],
  ['คำยืนยันปัจจุบันจากเจ้าของข้อมูลหรือการสำรวจตรงที่มีวันที่และวิธีตรวจ', 'ข้อมูลปัจจุบันจากเจ้าของข้อมูล หรือผลสำรวจตรงที่บอกวันที่และวิธีตรวจ'],
  ['การยืนยันชื่อจากคนพื้นที่หลายกลุ่มโดยไม่รวมทุกเสียงเป็นหนึ่ง', 'คำตอบเรื่องชื่อจากคนพื้นที่หลายกลุ่มโดยไม่รวมทุกเสียงเป็นหนึ่ง'],
  ['ภาพที่ยืนยันจุดถ่าย ความเป็นส่วนตัว และสิทธิ์เข้าถึงพื้นที่', 'ภาพที่มีข้อมูลจุดถ่าย ความเป็นส่วนตัว และสิทธิ์เข้าถึงพื้นที่'],
  ['ภาพที่ยืนยันจุดถ่าย ตรงกับหน่วย และผ่านการคุ้มครองผู้ใช้พื้นที่', 'ภาพที่มีข้อมูลจุดถ่าย ตรงกับหน่วย และผ่านการคุ้มครองผู้ใช้พื้นที่'],
  ['ภาพที่ยืนยันจุดถ่าย คุ้มครองความเป็นส่วนตัวของผู้ค้า และเข้ากับเรื่อง', 'ภาพที่มีข้อมูลจุดถ่าย คุ้มครองความเป็นส่วนตัวของผู้ค้า และเข้ากับเรื่อง'],
  ['ทางไร้ขั้น จุดรับบริการ ห้องน้ำ และที่นั่งที่ยืนยันการใช้ได้', 'ข้อมูลการใช้งานจริงของทางไร้ขั้น จุดรับบริการ ห้องน้ำ และที่นั่ง'],
  ['ภาพปัจจุบันที่ยืนยันจุดถ่าย สิทธิ์ ความเป็นส่วนตัว และเคารพคนทำงาน', 'ภาพปัจจุบันที่มีข้อมูลจุดถ่าย สิทธิ์ ความเป็นส่วนตัว และเคารพคนทำงาน'],
])
const c12GeneratedBodyTextReplacements = new Map([
  ['เวลาเปิด การเข้าถึง และเงื่อนไขของวันจริงอาจเปลี่ยนได้ และยังไม่มีคำยืนยันตรงที่ครอบคลุมทั้งพื้นที่', 'เวลาเปิด การเข้าถึง และเงื่อนไขของวันจริงอาจเปลี่ยนได้ และแหล่งที่มีไม่ได้ครอบคลุมทั้งพื้นที่ในปัจจุบัน'],
])
const localizeC12Quality = (quality) => {
  const rewrite = (value) => {
    if (typeof value === 'string') return c12QualityTextReplacements.get(value) || value
    if (Array.isArray(value)) return value.map(rewrite)
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rewrite(item)]))
    return value
  }
  const localized = rewrite(quality)
  localized.nextActionsTh = (localized.gaps || []).slice(0, 4).map((gap) => `ตรวจต่อ: ${gap.descriptionTh}`)
  if (/ธรณี|ยืนยัน/u.test(JSON.stringify(localized))) throw new Error('C12 quality copy still exposes unclear or trust-state Thai wording')
  return localized
}
const sourceIdsForClaimIds = (claimIds, claimMap) => unique(claimIds.flatMap((claimId) => {
  const claim = claimMap.get(claimId)
  if (!claim) throw new Error(`Missing C12 claim binding: ${claimId}`)
  return claim.sourceIds || []
}))
const rowText = (value) => typeof value === 'string' ? value : value?.text
const escapePointer = (value) => value.replace(/~/g, '~0').replace(/\//g, '~1')
const claimPointers = (body, publicWording) => {
  const pointers = []
  const visit = (value, pointer) => {
    if (typeof value === 'string') {
      if (value.includes(publicWording)) pointers.push(pointer || '/')
      return
    }
    if (Array.isArray(value)) return value.forEach((item, index) => visit(item, `${pointer}/${index}`))
    if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => visit(item, `${pointer}/${escapePointer(key)}`))
  }
  visit(body, '/body')
  return unique(pointers)
}

process.env.CITYWIKI_BUILD_WAVE = 'c12'
await import('./build-wave-c15-research.mjs')

for (const localeId of localeIds) {
  const localeFile = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const claimLedgerFile = path.join(releaseRoot, 'research', localeId, 'claim-ledger.json')
  const page = await load(localeFile)
  const thaiModules = page.body?.supportedModules
  const englishModules = page.body?.localizedContent?.en?.supportedModules
  const faqClaimRows = getC12FaqClaimIds(localeId)
  const claimMap = new Map((page.evidence?.claimSourceMap || []).map((claim) => [claim.claimId, claim]))
  const bindRow = (value, claimIds, status = 'reader_guidance_from_bound_evidence') => ({
    text: rowText(value),
    claimIds: [...claimIds],
    sourceIds: sourceIdsForClaimIds(claimIds, claimMap),
    evidenceStatus: status,
  })

  const entitySeedBindings = getC12EntitySeedBindings(localeId)
  if (entitySeedBindings) {
    const thaiSeed = page.body.publicSeed
    const englishSeed = page.body.localizedContent.en.publicSeed
    thaiSeed.labelInDatasetTh = bindRow(thaiSeed.labelInDatasetTh, entitySeedBindings.labelClaimIds, 'editorial_synthesis_from_bound_claims')
    thaiSeed.whyResolutionMattersTh = bindRow(thaiSeed.whyResolutionMattersTh, entitySeedBindings.reasonClaimIds, 'editorial_synthesis_from_bound_claims')
    englishSeed.label = bindRow(englishSeed.label, entitySeedBindings.labelClaimIds, 'editorial_synthesis_from_bound_claims')
    englishSeed.reason = bindRow(englishSeed.reason, entitySeedBindings.reasonClaimIds, 'editorial_synthesis_from_bound_claims')
  }

  const fieldSeedBindings = getC12FieldSeedBindings(localeId)
  if (fieldSeedBindings) {
    const thaiSeed = page.body.publicSeed
    const englishSeed = page.body.localizedContent.en.publicSeed
    if (thaiSeed.safeUseNowTh.length !== fieldSeedBindings.safeUseClaimIds.length || englishSeed.safeUse.length !== fieldSeedBindings.safeUseClaimIds.length) {
      throw new Error(`${localeId}: safe-use row count mismatch`)
    }
    thaiSeed.safeUseNowTh = thaiSeed.safeUseNowTh.map((row, index) => bindRow(row, fieldSeedBindings.safeUseClaimIds[index]))
    englishSeed.safeUse = englishSeed.safeUse.map((row, index) => bindRow(row, fieldSeedBindings.safeUseClaimIds[index]))
    thaiSeed.nextActionTh = bindRow(thaiSeed.nextActionTh, fieldSeedBindings.nextActionClaimIds)
    englishSeed.nextAction = bindRow(englishSeed.nextAction, fieldSeedBindings.nextActionClaimIds)
  }

  if (faqClaimRows.length) {
    for (const modules of [thaiModules, englishModules]) {
      if ((modules?.faqDrafts || []).length !== faqClaimRows.length) throw new Error(`${localeId}: FAQ row count mismatch`)
      modules.faqDrafts = modules.faqDrafts.map((faq, index) => {
        const claimIds = [...faqClaimRows[index]]
        return { ...faq, claimIds, sourceIds: sourceIdsForClaimIds(claimIds, claimMap) }
      })
      modules.routeDraft = { routeWithheld: true, stops: [], steps: [] }
    }
    for (const modules of [thaiModules, englishModules]) {
      if (modules?.comfortRespectDraft?.items?.[0]) {
        modules.comfortRespectDraft.items[0].title = modules === thaiModules ? 'เมื่อถึงขอบเขตของแต่ละพื้นที่' : 'At each threshold'
      }
    }
  }

  const normalizeBoundRows = (value) => {
    if (Array.isArray(value)) return value.forEach(normalizeBoundRows)
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value.claimIds) && value.claimIds.length) value.sourceIds = sourceIdsForClaimIds(value.claimIds, claimMap)
    Object.values(value).forEach(normalizeBoundRows)
  }
  normalizeBoundRows(page.body)

  if (thaiReadinessGap2[localeId]) {
    const gap = page.quality?.gaps?.find((row) => row.code === 'c12_gap_2')
    if (!gap) throw new Error(`${localeId}: missing c12_gap_2`)
    gap.descriptionTh = thaiReadinessGap2[localeId]
  }
  page.quality = localizeC12Quality(page.quality)
  if (Array.isArray(page.body?.limitationsTh)) {
    page.body.limitationsTh = page.body.limitationsTh.map((text) => c12GeneratedBodyTextReplacements.get(text) || text)
  }

  for (const source of page.evidence?.sources || []) source.supports = getC12PublicSourceNote({ localeId, sourceId: source.id })
  const readerCopy = JSON.stringify({ audience: page.audience, body: page.body, sourceNotes: (page.evidence?.sources || []).map((source) => source.supports), quality: page.quality })
  if (/ยืนยัน/u.test(readerCopy) || /\b(?:verify|verified|verification|unverified|confirm|confirms|confirmed|confirmation)\b/iu.test(readerCopy)) {
    throw new Error(`${localeId}: C12 public reader copy still exposes trust-state wording`)
  }
  await writeFile(localeFile, serialize(page), 'utf8')

  const claimLedger = await load(claimLedgerFile)
  for (const claim of claimLedger.claims || []) {
    claim.jsonPointers = claimPointers(page.body, claim.publicWording)
    if (!claim.jsonPointers.length) throw new Error(`${localeId}: claim missing from public body after C12 projection: ${claim.claimId}`)
  }
  await writeFile(claimLedgerFile, serialize(claimLedger), 'utf8')
}

const manifestFile = path.join(releaseRoot, 'qa/wave-c12-build-manifest.json')
const manifest = await load(manifestFile)
for (const artifact of manifest.artifacts || []) {
  const bytes = await readFile(path.join(releaseRoot, artifact.path))
  artifact.sha256 = sha256(bytes)
  artifact.bytes = bytes.length
}
for (const script of manifest.scripts || []) script.sha256 = sha256(await readFile(path.join(projectRoot, script.path)))
manifest.readerContracts = await Promise.all(['src/reader-data.js', 'src/App.jsx', 'src/styles.css'].map(async (file) => ({ path: file, sha256: sha256(await readFile(path.join(projectRoot, file))) })))
manifest.c12Projection = {
  faqBindingsGenerated: true,
  entitySeedBindingsGenerated: true,
  fieldSeedBindingsGenerated: true,
  withheldRoutesSuppressed: true,
  bilingualPublicSourceNotes: true,
  thaiReadinessTermsClarified: true,
  publicTrustStateLanguageRemoved: true,
}
await writeFile(manifestFile, serialize(manifest), 'utf8')

console.log(JSON.stringify({ c12PostprocessComplete: true, localeCount: localeIds.length, manifestFile }, null, 2))
