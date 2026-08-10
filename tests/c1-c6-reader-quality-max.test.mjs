import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'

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
const routeIntroLocaleIds = Object.freeze([
  'ace339cf-74c1-430e-919e-480934a78c6f',
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
])
const expectedLiveCanonicalSources = Object.freeze({
  '4d458f6d-4930-4061-a260-e9238c2d6a8a': Object.freeze({
    sourceId: 'yak-src-tat-mosque',
    canonicalUrl: 'https://tourismproduct.tourismthailand.org/en/database/ebook/mosque-tour',
    liveDownloadUrl: 'https://api-tourismproduct.tourismthailand.org/uploads/2025/10/ebook/Mosque_Tour_Ebook_EN_Vers_FINA/file/4adf0fed-018f-428e-b5e2-66c9da95b476.pdf',
    title: 'Mosque Tour Bangkok',
    publisher: 'การท่องเที่ยวแห่งประเทศไทย',
    claimId: 'yak-claim-mosque',
    claimCaps: ['dated_mosque_visit_etiquette'],
    claimCap: 'เป็นหลักการเตรียมตัว ไม่ใช่สิทธิ์เข้าอาคารใดในบ้านแขก',
    retiredSourceIds: [],
    retiredUrls: [
      'https://tourismproduct.tourismthailand.org/wp-content/uploads/2024/06/Mosque-Tour-Ebook-TH_Vers_FINAL.pdf',
      'https://tourismproduct.tourismthailand.org/wp-content/uploads/2024/06/Mosque-Tour-Ebook-EN_Vers_FINAL-1.pdf',
    ],
  }),
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': Object.freeze({
    sourceId: 'satu-src-sidewalk',
    canonicalUrl: 'https://budget.bangkok.go.th/main/upload/2566/10/67005.pdf',
    title: 'สาระสำคัญของงบประมาณรายจ่ายประจำปีงบประมาณ พ.ศ. 2567',
    publisher: 'สำนักงบประมาณกรุงเทพมหานคร',
    claimId: 'satu-claim-sidewalk',
    claimCaps: ['dated_budget_project_existence', 'named_project_segment', 'budget_allocation_18846000_baht'],
    claimCap: 'ระบุเฉพาะการมีชื่อโครงการ ช่วงถนน และวงเงิน 18,846,000 บาทในเอกสารงบประมาณปี 2567; ไม่ระบุการแล้วเสร็จหรือสภาพพื้น ทางลาด จุดข้าม และการเข้าถึงปัจจุบัน',
    retiredSourceIds: [],
    retiredUrls: ['https://monitor.bangkok.go.th/plans70/frontend/web/index.php?ID=4136&r=site%2Fprojectviewun'],
    accessed: '2026-08-10',
    liveOpenReceipt: Object.freeze({
      httpStatus: 200,
      finalUrl: 'https://budget.bangkok.go.th/main/upload/2566/10/67005.pdf',
      contentType: 'application/pdf',
      bodyBytes: 7034049,
      bodySha256: 'ba84b651af71b15e953ed638db4e2535e80ccbb2c85bcea3bd8b4ac218d4c83e',
      pageCount: 131,
      pdfMagicPresent: true,
      contentCheckOutcome: 'material_claim_specific_pdf',
      supportingPages: [60, 75],
    }),
  }),
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': Object.freeze({
    sourceId: 'tha-src-bma-luangpho-event',
    canonicalUrl: 'https://webportal.bangkok.go.th/bangkokyai/page/sub/1471/%E0%B9%88%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%8A%E0%B8%B2%E0%B8%AA%E0%B8%B1%E0%B8%A1%E0%B8%9E%E0%B8%B1%E0%B8%99%E0%B8%98%E0%B9%8C-%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%95%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B9%86/0/info/284788/-%E0%B8%9C%E0%B8%AD.%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%AD%E0%B8%81%E0%B9%83%E0%B8%AB%E0%B8%8D%E0%B9%88%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B8%AA%E0%B8%B7%E0%B8%9A%E0%B8%AA%E0%B8%B2%E0%B8%99%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%9E%E0%B8%93%E0%B8%B5%E0%B8%99%E0%B8%A1%E0%B8%B1%E0%B8%AA%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9B%E0%B8%B4%E0%B8%94%E0%B8%97%E0%B8%AD%E0%B8%87%E0%B9%81%E0%B8%AB%E0%B9%88%E0%B8%9C%E0%B9%89%E0%B8%B2%E0%B9%84%E0%B8%95%E0%B8%A3%E0%B8%96%E0%B8%A7%E0%B8%B2%E0%B8%A2%E0%B8%AB%E0%B8%A5%E0%B8%A7%E0%B8%87%E0%B8%9E%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%81%E0%B8%A9%E0%B8%A3',
    title: 'ผอ.เขตบางกอกใหญ่ร่วมสืบสานประเพณีนมัสการปิดทอง แห่ผ้าไตรถวายหลวงพ่อเกษร',
    publisher: 'สำนักงานเขตบางกอกใหญ่ กรุงเทพมหานคร',
    claimId: 'tha-claim-luangpho-event',
    claimCaps: ['dated_event_title_and_date'],
    claimCap: 'event title and date only; no recurrence, opening or access promise',
    retiredSourceIds: ['tha-src-sac-museum'],
    retiredUrls: ['https://db.sac.or.th/museum/museum-detail/16'],
  }),
  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': Object.freeze({
    sourceId: 'wat-src-sac',
    canonicalUrl: 'https://sac.or.th/portal/th/article/detail/322',
    title: '10 พิพิธภัณฑ์ท้องถิ่น ที่สืบต่องานคราฟท์จากมรดกภูมิปัญญา',
    publisher: 'ศูนย์มานุษยวิทยาสิรินธร (องค์การมหาชน)',
    claimId: 'wat-claim-ritual-goods',
    claimCaps: ['dated_attributed_charoen_chai_craft_context'],
    claimCap: 'dated attributed craft and conservation-activity context; no current voice or access',
    retiredSourceIds: [],
    retiredUrls: ['https://db.sac.or.th/museum/museum-detail/38'],
  }),
})
const mandatoryReaderInternalLanguagePattern =
  /Locale Insight|\b(?:json|noindex|p0|p1|p2|qa|sign[- ]?off|workflow|claim[- ]?map|source[- ]?ledger|research[- ]?gate|draft[- ]?gate|public[- ]?gate|locale|polygon|segment|field[- ]?audit|promotion)\b|หลักฐานยังไม่ครบตามระบบ|รอทีมผลิต|เวิร์กโฟลว์|เลดเจอร์|โลเคล/iu
const expectedSathuSidewalkReaderNote = Object.freeze({
  th: 'เอกสารงบประมาณกรุงเทพมหานครปี 2567 บันทึกชื่อโครงการทางเท้า ช่วงรัชดาภิเษก–พระราม 3 และวงเงิน 18,846,000 บาทเท่านั้น ไม่ได้บอกการแล้วเสร็จหรือสภาพทางปัจจุบัน',
  en: 'Bangkok’s FY 2567 (2024) budget records the Sathu Pradit Road pavement-project entry, the road stretch from Ratchadaphisek Road to Rama III Road, and the 18,846,000-baht amount only; it does not establish completion or current path conditions',
})
const expectedSathuSidewalkReaderNoteSha256 = 'b92fdfbc602aa743fed60f562f40e53fef566c6ebf447de32e9b2cb618f40ca7'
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
    'yak-src-tat-mosque': 'dcb943cd23b1a8f035c71df333b0ec55fffd0ba59a44f5706076a154d63b6b82',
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
    'satu-src-sidewalk': 'b92fdfbc602aa743fed60f562f40e53fef566c6ebf447de32e9b2cb618f40ca7',
    'satu-src-wikidata-wat': '45fd6f32b0ad1fa97b107f585a64f67b50303afdf98a3dd40acb2879e52531d9',
  },
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    'tha-src-bem-station': '388dc55ace0d6b02036f866e604d1d9bcfa16f6d92908865c25b17ef3c59ab14',
    'tha-src-bem-temple': '03df8d37fee49956fc531f42a336de8964c3f49244fbd53435f04f328da1373d',
    'tha-src-police': '24098a0c5b2af853d3b2a3298beee91690ad43187b865756867489fb3837f0d5',
    'tha-src-bma-luangpho-event': 'd4999019493f3172130924dc62c3ab7df64046d6c73dcf71e4a97630e082d04d',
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
    'wat-src-sac': '8bb1983972c0d7ac6cc0b9d0812acd8cc499edebb345838b6daa5be25330597f',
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
    honestNoteEn: ['wang-claim-arrival', 'wang-claim-friction', 'wang-claim-museums', 'wang-claim-temple'],
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    quickAnswer: ['sam-claim-station', 'sam-claim-exits', 'sam-claim-access', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
    goodFor: ['sam-claim-station', 'sam-claim-oldsiam', 'sam-claim-park', 'sam-claim-museum'],
    honestNoteEn: ['sam-claim-access', 'sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'],
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    quickAnswer: ['ratch-claim-access', 'ratch-claim-wayfinding', 'ratch-claim-erawan', 'ratch-claim-temple'],
    goodFor: ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-erawan'],
    honestNoteEn: ['ratch-claim-network', 'ratch-claim-access', 'ratch-claim-shrine-walk', 'ratch-claim-temple'],
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    quickAnswer: ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-brt-station', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
    goodFor: ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat'],
    honestNoteEn: ['satu-claim-brt-current', 'satu-claim-brt-timetable', 'satu-claim-sidewalk', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'],
  },
})
const expectedC6AftertasteClaims = Object.freeze({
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
  assert.equal(sha256Json(expectedSathuSidewalkReaderNote), expectedSathuSidewalkReaderNoteSha256)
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
        const visibleNote = card.note[language]
        assert.equal(typeof visibleNote, 'string', `${document.locale.slug}:${language}:${card.id}: visible note`)
        assert.doesNotMatch(
          visibleNote,
          mandatoryReaderInternalLanguagePattern,
          `${document.locale.slug}:${language}:${card.id}: public/internal language`,
        )
        if (card.id === 'satu-src-sidewalk') {
          assert.deepEqual(raw.supports, expectedSathuSidewalkReaderNote)
          assert.deepEqual(card.note, expectedSathuSidewalkReaderNote)
          assert.equal(expectedNotes[card.id], expectedSathuSidewalkReaderNoteSha256)
        }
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

test('the four replacement sources stay on independently frozen live canonical URLs and narrow caps', async () => {
  assert.deepEqual(Object.keys(expectedLiveCanonicalSources).sort(), [
    '4d458f6d-4930-4061-a260-e9238c2d6a8a',
    'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663',
    'd4b7a040-2175-4948-85ee-7a312e4c43c4',
    'd60c3fef-11aa-4fc6-9c30-137ba2493bfe',
  ])
  for (const [localeId, expected] of Object.entries(expectedLiveCanonicalSources)) {
    const document = await loadLocale(localeId)
    const sourceLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'source-ledger.json'))
    const claimLedger = await readJson(path.join(releaseRoot, 'research', localeId, 'claim-ledger.json'))
    const source = sourceLedger.sources.find((row) => row.sourceId === expected.sourceId)
    const publicSource = document.evidence.sources.find((row) => row.id === expected.sourceId)
    const claim = claimLedger.claims.find((row) => row.claimId === expected.claimId)

    assert.ok(source, `${document.locale.slug}:${expected.sourceId}: source ledger row`)
    assert.ok(publicSource, `${document.locale.slug}:${expected.sourceId}: public source row`)
    assert.ok(claim, `${document.locale.slug}:${expected.claimId}: claim ledger row`)
    assert.equal(source.canonicalUrl, expected.canonicalUrl)
    assert.equal(publicSource.url, expected.canonicalUrl)
    assert.equal(source.title, expected.title)
    assert.equal(publicSource.title, expected.title)
    assert.equal(source.publisher, expected.publisher)
    assert.equal(publicSource.publisher, expected.publisher)
    assert.equal(source.accessStatus, 'opened')
    assert.equal(source.canonicalPageOpened, true)
    assert.deepEqual(source.claimCaps, expected.claimCaps)
    assert.equal(claim.claimCap, expected.claimCap)
    assert.deepEqual(claim.support.map((row) => row.sourceId), [expected.sourceId])
    if (expected.accessed) assert.equal(publicSource.accessed, expected.accessed)
    if (expected.liveOpenReceipt) {
      for (const [key, value] of Object.entries(expected.liveOpenReceipt)) {
        assert.deepEqual(source.liveOpenReceipt?.[key], value, `${document.locale.slug}:${expected.sourceId}:receipt:${key}`)
      }
    }
    if (expected.liveDownloadUrl) assert.ok(source.evidenceLocator.includes(expected.liveDownloadUrl))

    const serialized = JSON.stringify({ document, sourceLedger, claimLedger })
    for (const retiredId of expected.retiredSourceIds) assert.doesNotMatch(serialized, new RegExp(retiredId, 'u'))
    for (const retiredUrl of expected.retiredUrls) assert.ok(!serialized.includes(retiredUrl), `${document.locale.slug}: retired URL ${retiredUrl}`)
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

test('production StoryBody renders exact route-intro citations and bounded source-card notes in Thai and English', async () => {
  assert.deepEqual(routeIntroLocaleIds, [
    'ace339cf-74c1-430e-919e-480934a78c6f',
    'b3221f7e-f41c-43b0-b8b9-24e9ba4884de',
  ])
  const vite = await createServer({
    root: projectRoot,
    configFile: false,
    appType: 'custom',
    logLevel: 'silent',
    plugins: [react()],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, host: '127.0.0.1' },
  })
  try {
    const { StoryBody } = await vite.ssrLoadModule('/src/App.jsx')
    assert.equal(typeof StoryBody, 'function')
    for (const localeId of localeIds) {
      const document = await loadLocale(localeId)
      for (const language of ['th', 'en']) {
        const story = outputDocumentToStory({ document, entry: entryFor(document), language })
        const markup = renderToStaticMarkup(React.createElement(StoryBody, {
          story,
          lang: language,
          theme: 'light',
        }))
        const sourceSection = markup.match(/<section class="sources-section">([\s\S]*?)<\/section>/u)?.[1] || ''
        assert.ok(sourceSection, `${document.locale.slug}:${language}: rendered source section`)
        for (const source of story.sources) {
          const note = source.note?.[language] || ''
          const encodedNote = renderToStaticMarkup(React.createElement('span', null, note)).slice(6, -7)
          assert.ok(sourceSection.includes(encodedNote), `${document.locale.slug}:${language}:${source.id}: rendered note`)
          assert.doesNotMatch(
            note,
            mandatoryReaderInternalLanguagePattern,
            `${document.locale.slug}:${language}:${source.id}: rendered public/internal language`,
          )
        }
      }
    }
    for (const localeId of routeIntroLocaleIds) {
      const document = await loadLocale(localeId)
      for (const language of ['th', 'en']) {
        const story = outputDocumentToStory({ document, entry: entryFor(document), language })
        assert.ok(story.routeGuide.intro?.trim(), `${document.locale.slug}:${language}: route intro`)
        assert.ok(story.routeGuide.options.length, `${document.locale.slug}:${language}: route options`)
        assert.ok(story.routeGuide.introSourceRefs.length, `${document.locale.slug}:${language}: intro refs`)
        const markup = renderToStaticMarkup(React.createElement(StoryBody, {
          story,
          lang: language,
          theme: 'light',
        }))
        const introMatch = markup.match(/<p class="route-intro">([\s\S]*?)<\/p>/u)
        assert.ok(introMatch, `${document.locale.slug}:${language}: rendered route intro`)
        assert.ok(introMatch[1].includes(language === 'th' ? 'ตรวจจาก' : 'Sources'))
        const renderedHrefs = [...introMatch[1].matchAll(/<a\s+[^>]*href="([^"]+)"/gu)]
          .map((match) => match[1].replaceAll('&amp;', '&'))
          .sort()
        const expectedHrefs = [...new Set(story.routeGuide.introSourceRefs.map((row) => row.url))].sort()
        assert.deepEqual(renderedHrefs, expectedHrefs, `${document.locale.slug}:${language}: intro href union`)
      }
    }
  } finally {
    await vite.close()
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
    assert.deepEqual(sortedUnique(thai.story.claimRefs.honestNote), sortedUnique(expected.honestNoteEn))
    assert.deepEqual(sortedUnique(english.story.claimRefs.honestNote), sortedUnique(expected.honestNoteEn))
    assert.deepEqual(sortedUnique(thai.story.sourceRefs.honestNote), sortedUnique(english.story.sourceRefs.honestNote))
  }
  for (const [localeId, claimIds] of Object.entries(expectedC6AftertasteClaims)) {
    const document = await loadLocale(localeId)
    const claimSources = new Map(document.evidence.claimSourceMap.map((row) => [row.claimId, row.sourceIds]))
    const expectedSourceIds = sortedUnique(claimIds.flatMap((claimId) => claimSources.get(claimId)))
    for (const [language, modules] of [
      ['th', document.body.supportedModules],
      ['en', document.body.localizedContent.en.supportedModules],
    ]) {
      const story = modules.story
      assert.deepEqual(sortedUnique(story.claimRefs.aftertaste), sortedUnique(claimIds), `${document.locale.slug}:${language}: aftertaste claims`)
      assert.deepEqual(sortedUnique(story.sourceRefs.aftertaste), expectedSourceIds, `${document.locale.slug}:${language}: aftertaste sources`)
      assert.notEqual(story.aftertaste, story.pullLine)
      const projected = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.deepEqual(sortedUnique(projected.aftertasteClaimIds), sortedUnique(claimIds), `${document.locale.slug}:${language}: projected aftertaste claims`)
      assert.deepEqual(sortedUnique(projected.aftertasteSourceIds), expectedSourceIds, `${document.locale.slug}:${language}: projected aftertaste source IDs`)
      assert.deepEqual(sortedUnique(projected.aftertasteSourceRefs.map((row) => row.id)), expectedSourceIds, `${document.locale.slug}:${language}: projected aftertaste links`)
    }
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
  const sathuSidewalkClaim = sathu.body.localizedContent.en.claimTranslations
    .find((row) => row.claimId === 'satu-claim-sidewalk')?.text || ''
  assert.match(sathuSidewalkClaim, /FY 2567 \(2024\)/u)
  assert.match(sathuSidewalkClaim, /Ratchadaphisek Road to Rama III Road/u)
  assert.match(sathuSidewalkClaim, /18,846,000 baht/u)
  assert.match(sathuSidewalkClaim, /named road stretch/u)
  assert.doesNotMatch(sathuSidewalkClaim, /\bsegment\b/iu)
  for (const unsupported of ['completion', 'surfaces', 'ramps', 'crossings', 'access']) {
    assert.match(sathuSidewalkClaim, new RegExp(`does not establish[^.]*\\b${unsupported}\\b`, 'iu'))
  }
  assert.deepEqual(sathuEn.opening.paragraphs.en[2].claimIds, [
    'satu-claim-brt-station',
    'satu-claim-learning',
    'satu-claim-wat',
    'satu-claim-synthesis',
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

test('C6 routes, duration, CTA and media remain fail-closed, including Wat Mangkon crop dignity', async () => {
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
    for (const modules of [thaiModules, englishModules]) {
      assert.equal(modules.routeDraft.mapNote, '')
      for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
        assert.equal(Object.hasOwn(modules.routeDraft[mapName], 'mapNote'), false)
      }
    }
  }

  const wat = await loadLocale('b216747d-9d0c-4e7d-a30f-bcfcaa3b4663')
  assert.equal(wat.media?.hero, undefined)
  const watLedger = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'media-ledger.json'))
  assert.equal(watLedger.mediaAssets.length, 1)
  const [asset] = watLedger.mediaAssets
  assert.equal(asset.mediaAssetId, 'root-wat-mangkon-prior-hero-revalidation')
  assert.equal(asset.creator, 'Deepak-nsk')
  assert.equal(asset.licenseName, 'CC0 1.0')
  assert.equal(asset.licenseUrl, 'https://creativecommons.org/publicdomain/zero/1.0/')
  assert.equal(asset.requiredAttributionText, 'Deepak-nsk, CC0 1.0')
  assert.deepEqual(asset.pixelDimensions, { width: 4096, height: 3072 })
  assert.equal(asset.originalByteLength, 6741598)
  assert.equal(asset.originalSha256, 'e177dc1454d09030e3773a7593a551b7855ab7dd7577ff2554291f00297877bb')
  assert.equal(asset.captureDate, '2025-05-26')
  assert.match(asset.locationEvidence, /13\.743430, 100\.509542/u)
  assert.equal(asset.boundaryRelation, 'inside_reference_boundary_exact_coordinates')
  assert.deepEqual(asset.cameraCoordinates, { lat: 13.74343, lon: 100.509542, source: 'Wikimedia Commons exact-file metadata' })
  assert.equal(asset.spatialVerification.contained, true)
  assert.equal(asset.spatialVerification.distanceToBoundaryM, 74.22)
  assert.equal(asset.privacyRisk, 'pass_no_recognisable_people; religious portraits at frame edges require respectful crop treatment')
  assert.match(asset.cropEditRecord, /keeps the full source width.*both banners remain visible/iu)
  assert.equal(asset.responsiveCropReview.observedOutcome, 'fail_1440x470_1024x470_and_760x540_retain_both_portrait_banners')
  assert.equal(asset.currentnessRisk, 'low_recent_static_exterior_not_used_to_prove_current_hours_ceremony_access_or_crowding')
  assert.equal(asset.storyFit, 'pass_threshold_and_ritual_objects_support_the_story_of_arrival_worship_and_different_spatial_rights')
  assert.equal(asset.displayPermission, 'withheld_crop_and_dignity')
  assert.equal(asset.status, 'withheld_after_revalidation')
  assertSilent({ caption: asset.caption, altText: asset.altText }, '/research/media-ledger/mediaAssets/0')
  assert.equal(watLedger.selectionReview.publicProjectionIncludesMedia, false)
  assert.equal(watLedger.selectionReview.heroStatus, 'withheld_after_revalidation')
  assert.deepEqual(watLedger.selectionReview.failedGates, ['crop', 'dignity'])
  assert.equal(watLedger.selectionReview.requiredPasses.length, 11)

  const watQa = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'qa-research.json'))
  const watLog = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'research-log.json'))
  const watSources = await readJson(path.join(releaseRoot, 'research', wat.locale.localeId, 'source-ledger.json'))
  assert.ok(watQa.failedGateCodes.includes('MEDIA_GAP'))
  assert.ok(watQa.failedGateCodes.includes('MEDIA_CROP_DIGNITY_FAILED'))
  assert.ok(wat.quality.gaps.some((gap) => gap.code === 'media'))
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
    'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': ['root-wat-mangkon-prior-hero-revalidation', 'withheld_after_revalidation', false],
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
    [],
  )
})
