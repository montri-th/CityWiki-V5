// Cohort-owned reader policy for Waves C7 and C8. Provenance stays in the
// bindings; the visible copy says what a reader can use without narrating QA.

const policies = Object.freeze({
  '746242dc-d017-4a18-ab79-4e97b74dfab4': {
    readerSourceCardIds: ['sum-src-klang-hospital', 'sum-src-wongnai-editorial', 'sum-src-cpud-parking', 'sum-src-motorcycle-inventory', 'sum-src-religious-directory'],
    faqClaimIds: [['sum-claim-parking-study'], ['sum-claim-bowl'], ['sum-claim-motorcycle-inventory'], ['sum-claim-synthesis']],
  },
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5': {
    readerSourceCardIds: ['sgh-src-operator-directory', 'sgh-src-operator-schedule', 'sgh-src-otp-reopen', 'sgh-src-marine-survey'],
    faqClaimIds: [['sgh-claim-two-names'], ['sgh-claim-operator-directory'], ['sgh-claim-schedule-cap'], ['sgh-claim-reopening-history']],
  },
  'd553ab57-abc8-4b95-a7a1-8b66e60253d5': {
    readerSourceCardIds: ['ktm-src-gov-lease', 'ktm-src-waste-worker', 'ktm-src-district-cleanup', 'ktm-src-dit-catalog', 'ktm-src-reddit-ingredients'],
    faqClaimIds: [['ktm-claim-catalog-conflict'], ['ktm-claim-synthesis'], ['ktm-claim-ugc-work', 'ktm-claim-synthesis'], ['ktm-claim-sidewalk-change']],
  },
  '9d8062bb-f8a9-431d-8b97-06f855e178cf': {
    readerSourceCardIds: ['r3e-src-footpath-4136', 'r3e-src-yannawa-sidewalk', 'r3e-src-bma-brt-plan', 'r3e-src-bts-route', 'r3e-src-bts-timetable'],
    packSafeClaimIds: [['r3e-claim-synthesis'], ['r3e-claim-footpath-kpi', 'r3e-claim-yannawa-project', 'r3e-claim-synthesis'], ['r3e-claim-brt-plan', 'r3e-claim-synthesis'], ['r3e-claim-timetable-stale']],
  },
  '184a78b7-c0ed-4f47-825a-7689219dc8b9': {
    readerSourceCardIds: ['brk-src-learning', 'brk-src-district', 'brk-src-museum-study', 'brk-src-tcdc-postal', 'brk-src-cea-vendor'],
    faqClaimIds: [['brk-claim-hours-cap'], ['brk-claim-hours-cap', 'brk-claim-synthesis'], ['brk-claim-postal-contrast', 'brk-claim-synthesis'], ['brk-claim-hours-cap']],
  },
  '97c9edab-8cde-4616-b4a0-5c5b1e3049ca': {
    readerSourceCardIds: ['mis-src-prd-traffic', 'mis-src-prd-history', 'mis-src-gazette-route', 'mis-src-onesqa-school'],
    packLabelClaimIds: ['mis-claim-resolution'],
    packReasonClaimIds: ['mis-claim-junction', 'mis-claim-history', 'mis-claim-name-collision', 'mis-claim-resolution'],
  },
  'f2d3acd4-0320-4033-8cb9-f7ec18125db0': {
    readerSourceCardIds: ['rce-src-dindaeng-roads', 'rce-src-huaikhwang-info', 'rce-src-mrta-stations', 'rce-src-bem-huai-khwang'],
    packSafeClaimIds: [['rce-claim-roads', 'rce-claim-district', 'rce-claim-station-sequence', 'rce-claim-two-districts'], ['rce-claim-station-sequence', 'rce-claim-resolution'], ['rce-claim-roads', 'rce-claim-district', 'rce-claim-two-districts', 'rce-claim-resolution']],
  },
  'e427d510-3e61-4053-a28b-92b4143e7e0b': {
    readerSourceCardIds: ['war-src-gov-guide', 'war-src-info-site', 'war-src-gcc-boat', 'war-src-standard-photo', 'war-src-commons-portrait'],
    faqClaimIds: [['war-claim-fee-conflict'], ['war-claim-boat'], ['war-claim-boat', 'war-claim-synthesis'], ['war-claim-worship', 'war-claim-photography']],
  },
  'ff64f2e9-8739-47d1-ac1b-9240d70089ed': {
    readerSourceCardIds: ['smp-src-district-plan', 'smp-src-bem-watmangkon', 'smp-src-reddit-need', 'smp-src-tripadvisor', 'smp-src-blog-2026'],
    faqClaimIds: [['smp-claim-current-need'], ['smp-claim-station-cap'], ['smp-claim-district-plan', 'smp-claim-synthesis'], ['smp-claim-crowd-perception', 'smp-claim-synthesis']],
  },
  '9fd5ff21-20da-431f-8b24-9528124ea504': {
    readerSourceCardIds: ['ari-src-bma-study', 'ari-src-laylao-line', 'ari-src-timeout-amazon', 'ari-src-thaipublica-release'],
    faqClaimIds: [['ari-claim-study-area'], ['ari-claim-laylao'], ['ari-claim-timeout', 'ari-claim-new-flagship'], ['ari-claim-study-area', 'ari-claim-synthesis']],
  },
})

const englishThaiNames = Object.freeze({
  '746242dc-d017-4a18-ab79-4e97b74dfab4': [['Suan Mali', 'Suan Mali (สวนมะลิ)'], ['Klang Hospital', 'Klang Hospital (โรงพยาบาลกลาง)'], ['Wat Thepsirin', 'Wat Thepsirin (วัดเทพศิรินทราวาส)'], ['Wat Disanukaram', 'Wat Disanukaram (วัดดิสานุการาม)']],
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5': [['Krung Thon Bridge', 'Krung Thon Bridge (สะพานกรุงธน)'], ['Sang Hee', 'Sang Hee (ซังฮี้)']],
  'd553ab57-abc8-4b95-a7a1-8b66e60253d5': [['Khlong Toei Market', 'Khlong Toei Market (ตลาดคลองเตย)'], ['MRT Khlong Toei', 'MRT Khlong Toei (สถานีคลองเตย)']],
  '9d8062bb-f8a9-431d-8b97-06f855e178cf': [['Rama 3-East', 'Rama 3-East (พระราม 3-ตะวันออก)'], ['Rama III', 'Rama III (พระราม 3)'], ['Wat Chong Lom', 'Wat Chong Lom (วัดช่องลม)'], ['Wat Dan', 'Wat Dan (วัดด่าน)'], ['Wat Pariwat', 'Wat Pariwat (วัดปริวาส)']],
  '184a78b7-c0ed-4f47-825a-7689219dc8b9': [['Bangkokian Museum', 'Bangkokian Museum (พิพิธภัณฑ์ชาวบางกอก)'], ['Bang Rak', 'Bang Rak (บางรัก)'], ['Grand Postal Building', 'Grand Postal Building (อาคารไปรษณีย์กลาง)']],
  '97c9edab-8cde-4616-b4a0-5c5b1e3049ca': [['Suan Misakawan', 'Suan Misakawan (สวนมิสกวัน)'], ['Misagavan', 'Misagavan (มิสกวัน)'], ['Parusakawan Palace', 'Parusakawan Palace (วังปารุสกวัน)']],
  'f2d3acd4-0320-4033-8cb9-f7ec18125db0': [['Ratchada-East', 'Ratchada-East (รัชดา-ตะวันออก)'], ['Ratchadaphisek', 'Ratchadaphisek (รัชดาภิเษก)'], ['Sutthisan', 'Sutthisan (สุทธิสาร)'], ['Huai Khwang', 'Huai Khwang (ห้วยขวาง)'], ['Thailand Cultural Centre', 'Thailand Cultural Centre (ศูนย์วัฒนธรรมแห่งประเทศไทย)'], ['Rama 9', 'Rama 9 (พระราม 9)']],
  'e427d510-3e61-4053-a28b-92b4143e7e0b': [['Wat Arun', 'Wat Arun (วัดอรุณ)'], ['Tha Tien', 'Tha Tien (ท่าเตียน)']],
  'ff64f2e9-8739-47d1-ac1b-9240d70089ed': [['Sampheng', 'Sampheng (สำเพ็ง)'], ['Saphan Han', 'Saphan Han (สะพานหัน)'], ['Hua Met', 'Hua Met (หัวเม็ด)'], ['Wat Mangkon', 'Wat Mangkon (วัดมังกร)']],
  '9fd5ff21-20da-431f-8b24-9528124ea504': [['Phahonyothin 7', 'Phahonyothin 7 (พหลโยธิน 7)'], ['Ari', 'Ari (อารีย์)'], ['Lay Lao', 'Lay Lao (เลลาว)']],
})

const sanitizeThai = (text) => text
  .replaceAll('หลักฐานที่เปิดตรวจแล้ว', 'แหล่งที่เปิดอ่าน')
  .replaceAll('หลักฐานที่เปิดอ่าน', 'แหล่งที่เปิดอ่าน')
  .replaceAll('หลักฐานสองชิ้นนี้', 'เอกสารสองชิ้นนี้')
  .replaceAll('หลักฐานชุดนี้', 'ข้อมูลชุดนี้')
  .replaceAll('หลักฐานปี', 'ข้อมูลปี')
  .replaceAll('หลักฐานครบ', 'ข้อมูลครบ')
  .replaceAll('หลักฐานฝั่ง', 'ข้อมูลเรื่องฝั่ง')
  .replaceAll('หลักฐาน', 'ข้อมูลต้นทาง')
  .replaceAll('ยังไม่ยืนยัน', 'ยังตอบไม่ได้')
  .replaceAll('ไม่ยืนยัน', 'ไม่ได้บอก')
  .replaceAll('ยืนยันได้เพียง', 'บอกได้เพียง')
  .replaceAll('ยืนยันตัวตน', 'ระบุตัวตน')
  .replaceAll('ยืนยันว่า', 'บอกว่า')
  .replaceAll('ยืนยันแล้ว', 'ที่รู้สภาพชัด')
  .replaceAll('ยืนยัน', 'ระบุ')
  .replaceAll('คำรับรอง', 'คำบอก')
  .replaceAll('รับรองแล้ว', 'ที่รู้สภาพชัด')
  .replaceAll('รับรอง', 'บอก')
  .replaceAll('ตรวจแล้ว', 'ที่สำรวจครบ')
  .replaceAll('พิสูจน์', 'บอก')
  .replaceAll('ที่ที่รู้สภาพชัด', 'ที่รู้ว่าใช้ได้')
  .replaceAll('ที่ที่สำรวจครบ', 'ที่รู้สภาพตลอดทาง')
  .replaceAll('ที่จอดบอก', 'ที่จอดที่รู้ว่าใช้ได้')
  .replaceAll('การระบุฝั่ง', 'การรู้ว่าต้องขึ้นฝั่งไหน')
  .replaceAll('ไม่ใช่คำบอกว่า', 'ไม่ได้หมายความว่า')
  .replaceAll('คำบอกว่าจอดรถได้วันนี้', 'ประกาศว่าจอดรถได้วันนี้')
  .replaceAll('สัมพันธ์กันในข้อมูลต้นทางผู้ให้บริการโดยตรง', 'เป็นชื่อคู่กันตามทำเนียบผู้ให้บริการ')
  .replaceAll('ข้อมูลต้นทางทำให้ซังฮี้อ่านได้', 'ซังฮี้จึงอ่านได้')
  .replaceAll('แหล่งที่เปิดอ่านทำให้สวนมะลิเป็นเรื่องของ', 'สวนมะลิจึงเล่าได้ผ่าน')
  .replaceAll('ข้อมูลต้นทางที่เปิดตรวจทำให้ตลาดคลองเตยเป็น', 'ตลาดคลองเตยจึงอ่านได้เป็น')
  .replaceAll('ข้อมูลต้นทางพาเราไปเห็น', 'เมื่อมองลึกลงไปจะเห็น')
  .replaceAll('ไม่มีข้อมูลต้นทางเวลาชม', 'ยังไม่มีเวลาชมจากผู้ดูแล')
  .replaceAll('ข้อมูลต้นทางแสดงความสัมพันธ์เชิงเรื่อง', 'จุดที่กล่าวถึงช่วยให้เห็นความสัมพันธ์')
  .replaceAll('ข้อมูลต้นทางใช้วางความสัมพันธ์', 'จุดที่กล่าวถึงใช้วางความสัมพันธ์')
  .replaceAll('ไม่มีข้อมูลต้นทางบอกสต็อก', 'ยังไม่มีข้อมูลร้านปัจจุบันเรื่องสต็อก')
  .replaceAll('เมื่อเมื่อมองลึกลงไป', 'เมื่อมองลึกลงไป')
  .replaceAll('เวลาเปิดบอก', 'เวลาเปิดที่เชื่อถือได้')
  .replaceAll('เวลาเปิดและสินค้าที่บอก', 'เวลาเปิดและสต็อกที่เชื่อถือได้')
  .replaceAll('หมวดที่บันทึกไว้ไม่ใช่คำบอกราคา', 'หมวดที่บันทึกไว้ไม่ได้บอกราคา')
  .replaceAll('ใบบอกสุขาภิบาล', 'ใบประเมินสุขาภิบาล')
  .replaceAll('สำนักงานบอกมาตรฐานและประเมินคุณภาพการศึกษา', 'สำนักงานประเมินคุณภาพการศึกษา (สมศ.)')
  .replaceAll('(สมศ.)มีชื่อ', '(สมศ.) มีชื่อ')
  .replaceAll('จนกว่าช่องทางของวัดจะระบุ', 'จนกว่าวัดจะแจ้งข้อมูลปัจจุบัน')
  .replaceAll('ข้อมูลต้นทางแผนและงานจัดซื้อ', 'ข้อมูลเรื่องแผนและงานจัดซื้อ')
  .replaceAll('ข้อมูลต้นทางว่าเสร็จ เปิด หรือเชื่อมทางเท้าถึงกันแล้ว', 'ข้อมูลว่างานเสร็จ เปิด หรือเชื่อมทางเท้าถึงกันแล้ว')
  .replaceAll('ข้อมูลต้นทางมีโครงการทางเท้า แผนสถานี งานจัดซื้อ และโครงข่าย BRT', 'เอกสารระบุโครงการทางเท้า แผนสถานี งานจัดซื้อ และโครงข่าย BRT')
  .replaceAll('นี่เป็นข้อมูลต้นทางเรื่องชื่อแยก ไม่ใช่ชื่อย่านสำหรับผู้มาเยือน', 'ข้อความนี้ใช้ชื่อแยก ไม่ได้ตั้งชื่อย่านสำหรับผู้มาเยือน')
  .replaceAll('แหล่งที่เปิดอ่านระบุถนน สถานี และเขตหลายชุด', 'เอกสารเหล่านี้ระบุถนน สถานี และเขตหลายชุด')

const sanitizeEnglish = (text) => text
  .replace(/\bopened evidence\b/giu, 'opened records')
  .replace(/\bevidence set\b/giu, 'source set')
  .replace(/\bevidence points\b/giu, 'source-linked points')
  .replace(/\bevidence\b/giu, 'records')
  .replace(/\bremain unverified\b/giu, 'are still unknown')
  .replace(/\bremains unverified\b/giu, 'is still unknown')
  .replace(/\bunverified\b/giu, 'still unknown')
  .replace(/\bnot confirmed\b/giu, 'still unknown')
  .replace(/\bconfirmed\b/giu, 'known')
  .replace(/\bhave not been verified\b/giu, 'are still unknown')
  .replace(/\bhas not been verified\b/giu, 'is still unknown')
  .replace(/\bare not yet verified\b/giu, 'are still unknown')
  .replace(/\bis not yet verified\b/giu, 'is still unknown')
  .replace(/\bare yet verified\b/giu, 'are yet known')
  .replace(/\bis yet verified\b/giu, 'is yet known')
  .replace(/\bverified\b/giu, 'known')
  .replace(/\bdoes not establish\b/giu, 'does not show')
  .replace(/\bdo not establish\b/giu, 'do not show')
  .replace(/\bdid not establish\b/giu, 'did not show')
  .replace(/\bnot establish\b/giu, 'not show')
  .replace(/\bestablishes\b/giu, 'shows')
  .replace(/\bestablish\b/giu, 'show')
  .replace(/\bnot proof that\b/giu, 'does not mean that')
  .replace(/\bproof\b/giu, 'basis')
  .replace(/\bproves\b/giu, 'shows')
  .replace(/\bprove\b/giu, 'show')
  .replaceAll('The opened records frames', 'The opened records frame')
  .replaceAll('The opened records makes Suan Mali a story of', 'Suan Mali reads as')
  .replaceAll('The opened records frame Khlong Toei Market as', 'Khlong Toei Market works first as')
  .replaceAll('The opened records shows several roads, stations and districts, but not', 'Several roads, stations and districts are named, but there is still no')
  .replaceAll('The opened records show a junction name, historical uses and name collisions, but not one visitor-facing place.', 'The records name a junction, preserve historical uses and reveal name collisions—but not one visitor-facing place.')
  .replaceAll('The opened records contain pavement projects, station plans, procurement and a BRT network, but do not yet show', 'The records name pavement projects, station plans, procurement and a BRT network, but still do not show')
  .replaceAll('No records shows', 'No source gives')
  .replaceAll('are yet known', 'are still unknown')
  .replaceAll('a known rail connection', 'a rail connection whose last mile is known')
  .replaceAll('known continuous access inside an old house', 'a continuous accessible path through an old house')
  .replaceAll('a known rail walk', 'a rail-to-market walk with known crossings')
  .replaceAll('The records lets Sang Hee', 'Together, these records let Sang Hee')
  .replaceAll('It is records of past volatility', 'It records past volatility')
  .replaceAll('once the records reveals', 'once the records reveal')
  .replaceAll('Khlong Toei Market works first as work', 'Khlong Toei Market is first a place of work')
  .replaceAll('No hours, route or continuous access are still unknown.', 'Current hours and continuous access are still unknown, so no route is offered.')
  .replaceAll('That confirms formal junction usage, not', 'That is formal junction usage, not')
  .replaceAll('can show one station only. It cannot certify a continuous path', 'describes one station only. It does not cover a continuous path')
  .replaceAll('there is still no a resident- or steward-used meaning', 'there is still no resident- or steward-used meaning')
  .replaceAll('until a current temple channel confirms it', 'until the temple publishes current information')
  .replaceAll('it does not confirm a vehicle, fare or boarding point', 'it does not say a vehicle, fare or boarding point will be available')
  .replaceAll('a known price, boat, step-free path or finish time', 'a settled price, boat plan, step-free path or finish time')
  .replaceAll('known step-free access', 'a step-free path they can rely on')
  .replaceAll('a known step-free path', 'a step-free path they can rely on')

export const sanitizeC7C8ReaderText = (text, language) => language === 'th'
  ? sanitizeThai(text)
  : sanitizeEnglish(text)

const internalStringKey = (key) => (
  /(?:Id|Ids|Ref|Refs|Status|Version)$/u.test(key)
  || ['kind', 'language', 'status', 'type'].includes(key)
)

const mapStrings = (value, transform, key = '') => {
  if (typeof value === 'string') return internalStringKey(key) ? value : transform(value)
  if (Array.isArray(value)) return value.map((entry) => mapStrings(entry, transform, key))
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value).map(([entryKey, entry]) => [entryKey, mapStrings(entry, transform, entryKey)]))
}

const bindingFor = (claimById, claimIds) => ({
  claimIds: [...new Set(claimIds)],
  sourceIds: [...new Set(claimIds.flatMap((claimId) => {
    const row = claimById.get(claimId)
    if (!row) throw new Error(`C7/C8 reader policy references missing claim ${claimId}`)
    return row.support.map((support) => support.sourceId)
  }))],
})

const bindText = (text, claimIds, claimById) => ({ text, ...bindingFor(claimById, claimIds) })

export function applyC7C8SpecReaderRemediation(spec) {
  const policy = policies[spec.locale.id]
  if (!policy) return spec
  const claimById = new Map(spec.claims.map((row) => [row.claimId, row]))
  spec.public.readerSourceCardIds = [...policy.readerSourceCardIds]

  if (spec.recommendedOutputType === 'source_limited_planning_draft') {
    const faqs = spec.public.modules.faqDrafts
    if (faqs.length !== policy.faqClaimIds.length) throw new Error(`${spec.locale.slug}: FAQ policy count mismatch`)
    spec.public.modules.faqDrafts = faqs.map((row, index) => ({ ...row, ...bindingFor(claimById, policy.faqClaimIds[index]) }))
    spec.public.modules.routeDraft.mapNoteCitationPlacement = 'route_option'
  } else {
    const seed = spec.public.publicSeed
    const knownKey = spec.recommendedOutputType === 'entity_resolution_pack' ? 'safeToSayTh' : 'knownNowTh'
    if (Array.isArray(seed[knownKey])) {
      if (seed[knownKey].length !== spec.claims.length) throw new Error(`${spec.locale.slug}: pack known-item count mismatch`)
      seed[knownKey] = seed[knownKey].map((text, index) => bindText(text, [spec.claims[index].claimId], claimById))
    }
    if (policy.packLabelClaimIds) seed.labelInDatasetTh = bindText(seed.labelInDatasetTh, policy.packLabelClaimIds, claimById)
    if (policy.packReasonClaimIds) seed.whyResolutionMattersTh = bindText(seed.whyResolutionMattersTh, policy.packReasonClaimIds, claimById)
    if (policy.packSafeClaimIds) {
      if (!Array.isArray(seed.safeUseNowTh) || seed.safeUseNowTh.length !== policy.packSafeClaimIds.length) throw new Error(`${spec.locale.slug}: pack safe-use count mismatch`)
      seed.safeUseNowTh = seed.safeUseNowTh.map((text, index) => bindText(text, policy.packSafeClaimIds[index], claimById))
    }
  }

  spec.claims = spec.claims.map((row) => ({ ...row, publicWording: sanitizeThai(row.publicWording) }))
  spec.public = mapStrings(spec.public, sanitizeThai)
  spec.media = spec.media.map((row) => ({
    ...row,
    ...(row.caption ? { caption: sanitizeThai(row.caption) } : {}),
    ...(row.altText ? { altText: sanitizeThai(row.altText) } : {}),
  }))
  return spec
}

export function remediateC7C8EnglishDefinition(localeId, definition) {
  const policy = policies[localeId]
  if (!policy) return definition
  const edited = structuredClone(definition)
  if (edited.reader && policy.faqClaimIds) {
    if (edited.reader.faqs.length !== policy.faqClaimIds.length) throw new Error(`${localeId}: English FAQ policy count mismatch`)
    edited.reader.faqs = edited.reader.faqs.map(([q, a], index) => [q, a, policy.faqClaimIds[index]])
  }
  if (edited.pack) {
    if (policy.packLabelClaimIds) edited.pack.labelClaimIds = [...policy.packLabelClaimIds]
    if (policy.packReasonClaimIds) edited.pack.reasonClaimIds = [...policy.packReasonClaimIds]
    if (policy.packSafeClaimIds) {
      if (edited.pack.safeUse.length !== policy.packSafeClaimIds.length) throw new Error(`${localeId}: English pack safe-use count mismatch`)
      edited.pack.safeUse = edited.pack.safeUse.map((text, index) => ({ text, claimIds: policy.packSafeClaimIds[index] }))
    }
  }
  return edited
}

export function remediateC7C8EnglishLocalization(localeId, localization) {
  let output = mapStrings(localization, sanitizeEnglish)
  const replacements = englishThaiNames[localeId] || []
  output = mapStrings(output, (text) => replacements.reduce((result, [english, bilingual]) => {
    if (result.includes(bilingual)) return result
    return result.replace(english, bilingual)
  }, text))
  output = mapStrings(output, (text) => text
    .replaceAll('Klang Hospital (โรงพยาบาลกลาง)’s official pages', 'The official pages of Klang Hospital (โรงพยาบาลกลาง)')
    .replaceAll('The opened records shows', 'The opened records show')
    .replaceAll('The opened records makes', 'The opened records make'))
  if (output.supportedModules?.routeDraft) output.supportedModules.routeDraft.mapNoteCitationPlacement = 'route_option'
  return output
}

export const c7C8ReaderPolicies = policies
