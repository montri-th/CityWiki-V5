import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { outputDocumentToStory } from '../src/reader-data.js'

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const releaseRoot = join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)

const expected = {
  '37f960ba-c331-43c9-b1c6-0a83e71de852': {
    key: 'sam',
    kind: 'entity_resolution_pack',
    publicClaimIds: ['sam-claim-khwaeng', 'sam-claim-community', 'sam-claim-market-2023-plan-status', 'sam-claim-school', 'sam-claim-post-office-station'],
    publicSourceIds: ['sam-src-bma-khwaeng', 'sam-src-bma-communities', 'sam-src-citylaw', 'sam-src-school', 'sam-src-thailandpost-stations'],
  },
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': {
    key: 'lpe',
    kind: 'field_verification_pack',
    publicClaimIds: ['lpe-claim-area-scope', 'lpe-claim-road-network', 'lpe-claim-cross-border', 'lpe-claim-road-canal-wat', 'lpe-claim-2024-works', 'lpe-claim-onep-detail', 'lpe-claim-moto', 'lpe-claim-srt-station'],
    publicSourceIds: ['lpe-src-bma-general', 'lpe-src-bma-road', 'lpe-src-onep-community', 'lpe-src-bma-moto', 'lpe-src-srt-timetable-2026'],
  },
  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': {
    key: 'cnk',
    kind: 'entity_resolution_pack',
    publicClaimIds: ['cnk-claim-gold', 'cnk-claim-moto', 'cnk-claim-soi48', 'cnk-claim-senafest', 'cnk-claim-road-not-whole', 'cnk-claim-canal-projects'],
    publicSourceIds: ['cnk-src-bts-gold', 'cnk-src-bma-moto', 'cnk-src-bma-soi48', 'cnk-src-senafest', 'cnk-src-bma-projects-2567'],
  },
  '98065b89-db7e-44fd-b75c-cefa03132ce0': {
    key: 'tln',
    kind: 'field_verification_pack',
    publicClaimIds: ['tln-claim-area-scope', 'tln-claim-road', 'tln-claim-park', 'tln-claim-khlong', 'tln-claim-commons', 'tln-claim-pier'],
    publicSourceIds: ['tln-src-bma-road', 'tln-src-bma-park', 'tln-src-thaipbs-khlong', 'tln-src-commons-owner', 'tln-src-marine-pier'],
  },
  '86bbb764-f003-421a-8038-318c626f8da9': {
    key: 'bcn',
    kind: 'entity_resolution_pack',
    publicClaimIds: ['bcn-claim-area-scope', 'bcn-claim-vendors', 'bcn-claim-replacements', 'bcn-claim-station', 'bcn-claim-shop', 'bcn-claim-temple', 'bcn-claim-distinct-waterways'],
    publicSourceIds: ['bcn-src-bma-vendors', 'bcn-src-bma-station', 'bcn-src-greener-shop', 'bcn-src-onab-temple', 'bcn-src-bma-drainage-inventory'],
  },
}
const localeIds = Object.keys(expected)
const materialSafeGuidanceBindings = {
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': {
    claimIds: ['lpe-claim-cross-border', 'lpe-claim-road-canal-wat', 'lpe-claim-moto'],
    sourceIds: ['lpe-src-onep-community', 'lpe-src-bma-road', 'lpe-src-bma-moto'],
  },
  '98065b89-db7e-44fd-b75c-cefa03132ce0': {
    claimIds: ['tln-claim-road', 'tln-claim-park', 'tln-claim-khlong', 'tln-claim-pier'],
    sourceIds: ['tln-src-bma-road', 'tln-src-bma-park', 'tln-src-thaipbs-khlong', 'tln-src-marine-pier'],
  },
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const loadLocale = (localeId) => readJson(join(releaseRoot, 'locales', `${localeId}.json`))
const loadSidecar = (localeId, filename) => readJson(join(releaseRoot, 'research', localeId, filename))
const entryFor = (document) => ({
  localeId: document.locale.localeId,
  slug: document.locale.slug,
  name: document.locale.name,
  releaseId: document.releaseId,
})
const localizedText = (value, language) => typeof value === 'string'
  ? value
  : value?.[language] || value?.th || value?.en || ''
const sorted = (values) => [...new Set(values || [])].sort()
const sourceUnion = (claimIds, claimById) => sorted(claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []))
const namedEntity = (key, thai, ...variants) => ({ key, thai, variants })
const forbiddenOnepNameHybrids = [
  ['ชุมชน', 'เก่า', 'ตลาดหลวงแพ่ง'].join(''),
  ['ชุมชน', 'เก่า', 'หลวงแพ่ง'].join(''),
]
const englishNamedEntityExpectations = {
  '37f960ba-c331-43c9-b1c6-0a83e71de852': [
    namedEntity('sam_dataset_label', 'สำเหร่', 'Sam Ray'),
    namedEntity('sam_thon_buri_district_office', 'สำนักงานเขตธนบุรี', 'Thon Buri District Office'),
    namedEntity('sam_thon_buri_district', 'เขตธนบุรี', 'Thon Buri District', 'Thon Buri district'),
    namedEntity('sam_named_community', 'ชุมชนหลังไปรษณีย์สำเหร่', 'Community behind Samre Post Office'),
    namedEntity('sam_post_office', 'ไปรษณีย์สำเหร่', 'Samre Post Office'),
    namedEntity('sam_taksin_soi_19', 'ซอยตากสิน 19', 'Taksin Soi 19', 'Soi 19'),
    namedEntity('sam_market', 'ตลาดสำเหร่', 'Samre Market'),
    namedEntity('sam_pho_nimit_station', 'สถานีโพธิ์นิมิตร', 'Pho Nimit station'),
  ],
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': [
    namedEntity('lpe_dataset_label', 'หลวงแพ่ง-ตะวันออก', 'Luang Paeng-East'),
    namedEntity('lpe_lat_krabang_district', 'เขตลาดกระบัง', 'Lat Krabang District'),
    namedEntity('lpe_road', 'ถนนหลวงแพ่ง', 'Luang Paeng Road', 'Luang Phaeng Road'),
    namedEntity('lpe_canal', 'คลองหลวงแพ่ง', 'Khlong Luang Paeng', 'Khlong Luang Phaeng'),
    namedEntity('lpe_onep_community', 'ชุมชนตลาดหลวงแพ่ง', 'Luang Paeng Market Community', 'Luang Phaeng Market Community'),
    namedEntity('lpe_onep_category', 'ย่านชุมชนเก่า', 'old-community area', 'old-community category'),
    namedEntity('lpe_chachoengsao', 'ฉะเชิงเทรา', 'Chachoengsao'),
    namedEntity('lpe_khum_thong', 'คุ้มทอง', 'Khum Thong'),
    namedEntity('lpe_bangkok', 'กรุงเทพมหานคร', 'Bangkok'),
    namedEntity('lpe_wat_ratchakosa', 'วัดราชโกษา', 'Wat Ratchakosa'),
    namedEntity('lpe_khlong_prawet_burirom', 'คลองประเวศบุรีรมย์', 'Khlong Prawet Burirom'),
    namedEntity('lpe_station', 'สถานีคลองหลวงแพ่ง', 'Khlong Luang Phaeng station'),
  ],
  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': [
    namedEntity('cnk_dataset_label', 'เจริญนคร', 'Charoen Nakorn'),
    namedEntity('cnk_gold_line', 'รถไฟฟ้าสายสีทอง', 'Gold Line'),
    namedEntity('cnk_road', 'ถนนเจริญนคร', 'Charoen Nakhon Road'),
    namedEntity('cnk_waiting_place_48', 'เจริญนคร 48', 'Charoen Nakhon 48'),
    namedEntity('cnk_waiting_place_60', 'เจริญนคร 60', 'Charoen Nakhon 60'),
    namedEntity('cnk_soi_48', 'ซอยเจริญนคร 48', 'Charoen Nakhon Soi 48', 'Soi 48'),
    namedEntity('cnk_soi_46', 'ซอยเจริญนคร 46', 'Charoen Nakhon Soi 46'),
    namedEntity('cnk_soi_24', 'ซอยเจริญนคร 24', 'Charoen Nakhon Soi 24'),
    namedEntity('cnk_17_19', 'เจริญนคร 17/19', 'Charoen Nakhon 17/19', 'Soi 17/19'),
    namedEntity('cnk_khlong_san_district', 'เขตคลองสาน', 'Khlong San District', 'Khlong San district'),
    namedEntity('cnk_khlong_phana_rot', 'คลองพนาโรจน์', 'Khlong Phana Rot'),
    namedEntity('cnk_chao_phraya', 'แม่น้ำเจ้าพระยา', 'Chao Phraya River', 'Chao Phraya'),
    namedEntity('cnk_khlong_rong_phasi', 'คลองโรงภาษี', 'Khlong Rong Phasi'),
    namedEntity('cnk_five_bai_thao', 'ร้าน 5 ใบเถา', '5 Bai Thao restaurant', '5 Bai Thao'),
    namedEntity('cnk_charoen_nakhon', 'เจริญนคร', 'Charoen Nakhon'),
  ],
  '98065b89-db7e-44fd-b75c-cefa03132ce0': [
    namedEntity('tln_dataset_label', 'ทองหล่อ-เหนือ', 'Thonglor-North'),
    namedEntity('tln_watthana_district', 'เขตวัฒนา', 'Watthana District'),
    namedEntity('tln_sukhumvit_55', 'ถนนสุขุมวิท 55', 'Sukhumvit 55'),
    namedEntity('tln_sukhumvit_soi_55', 'ซอยสุขุมวิท 55', 'Sukhumvit Soi 55'),
    namedEntity('tln_thong_lo_soi', 'ซอยทองหล่อ', 'Thong Lo Soi'),
    namedEntity('tln_sukhumvit_road', 'ถนนสุขุมวิท', 'Sukhumvit Road'),
    namedEntity('tln_khlong_saen_saep', 'คลองแสนแสบ', 'Khlong Saen Saep'),
    namedEntity('tln_pocket_park', 'สวน Vadhana Pocket Park ซอยทองหล่อ 10', 'Vadhana Pocket Park'),
    namedEntity('tln_soi_10', 'ซอยทองหล่อ 10', 'Thonglor Soi 10', 'Soi 10'),
    namedEntity('tln_soi_17', 'ซอยทองหล่อ 17', 'Thonglor Soi 17', 'Soi 17'),
    namedEntity('tln_khlong_peng', 'คลองเป้ง', 'Khlong Peng'),
    namedEntity('tln_thonglor_ekkamai', 'ทองหล่อ–เอกมัย', 'Thonglor–Ekkamai'),
    namedEntity('tln_pier', 'ท่าซอยทองหล่อ', 'Thong Lo Soi pier'),
  ],
  '86bbb764-f003-421a-8038-318c626f8da9': [
    namedEntity('bcn_dataset_label', 'บางจาก-เหนือ', 'Bang Chak-North'),
    namedEntity('bcn_station_e10', 'BTS บางจาก E10', 'BTS Bang Chak E10'),
    namedEntity('bcn_station', 'BTS บางจาก', 'BTS Bang Chak'),
    namedEntity('bcn_bang_chak', 'บางจาก', 'Bang Chak'),
    namedEntity('bcn_sukhumvit_95', 'สุขุมวิท 95', 'Sukhumvit 95'),
    namedEntity('bcn_sukhumvit_93', 'สุขุมวิท 93', 'Sukhumvit 93'),
    namedEntity('bcn_replacement_market', 'ตลาดสุขุมวิท 93 ซอยสุขุมวิท 93 (พึ่งมี 17)', 'Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17)'),
    namedEntity('bcn_temple', 'วัดราษฎร์ศรัทธาธรรม', 'Wat Rat Satthatham'),
    namedEntity('bcn_named_shop', 'ก๋วยเตี๋ยวเป็ดย่าง ข้าวหมูแดง บางจาก', 'roast-duck-noodle and red-pork-rice shop'),
    namedEntity('bcn_khlong_bang_chak_phra_khanong', 'คลองบางจาก (พระโขนง)', 'Khlong Bang Chak (Phra Khanong)'),
    namedEntity('bcn_khlong_mon_phra_khanong', 'คลองมอญ (พระโขนง)', 'Khlong Mon (Phra Khanong)'),
    namedEntity('bcn_khlong_mon_jek', 'คลองมอญ–คลองเจ๊ก', 'Khlong Mon–Khlong Jek'),
    namedEntity('bcn_khlong_jek', 'คลองเจ๊ก', 'Khlong Jek'),
    namedEntity('bcn_khlong_bang_chak', 'คลองบางจาก', 'Khlong Bang Chak'),
    namedEntity('bcn_khlong_bang_nang_chin', 'คลองบางนางจีน', 'Khlong Bang Nang Chin'),
    namedEntity('bcn_khlong_mon', 'คลองมอญ', 'Khlong Mon'),
  ],
}
const exactCanonicalNameFixtures = {
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': {
    sourceId: 'lpe-src-onep-community',
    claimId: 'lpe-claim-cross-border',
    canonicalUrl: 'https://culturalenvi.onep.go.th/site/detail/2801',
    canonicalLocator: 'canonical HTML H1 “ชุมชนตลาดหลวงแพ่ง”; category “ย่านชุมชนเก่า”; description begins “เป็นชุมชนย่านตลาดการค้าเก่า”',
    exactSourceTitle: 'ชุมชนตลาดหลวงแพ่ง',
    exactReceiptPageIdentity: 'ชุมชนตลาดหลวงแพ่ง',
    exactReceiptSourceCategory: 'ย่านชุมชนเก่า',
    exactThaiNames: ['ชุมชนตลาดหลวงแพ่ง', 'ย่านชุมชนเก่า'],
    exactEnglishFirstMention: 'Luang Paeng Market Community (ชุมชนตลาดหลวงแพ่ง)',
    forbiddenSynthesizedNames: forbiddenOnepNameHybrids,
    requiredClaimCaps: ['cross_jurisdiction_identity', 'place_point', 'built_form_record', 'exact_record_h1', 'old_community_category'],
  },
  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': {
    sourceId: 'cnk-src-bma-moto',
    claimId: 'cnk-claim-moto',
    canonicalUrl: 'https://webportal.bangkok.go.th/public/user_files_editor/62/ITA/2568/25680424_O10.2_ThonburiRevenueStatistics.pdf',
    canonicalLocator: 'December 2567 table, PDF page 8 in the file / parsed page index 7, rows 66 and 67',
    exactThaiNames: ['เจริญนคร 48', 'เจริญนคร 60'],
    requiredClaimCaps: ['dated_motorcycle_taxi_waiting_place_category', 'exact_row_name_charoen_nakhon_48', 'exact_row_name_charoen_nakhon_60'],
  },
  '98065b89-db7e-44fd-b75c-cefa03132ce0': {
    sourceId: 'tln-src-marine-pier',
    claimId: 'tln-claim-pier',
    canonicalUrl: 'https://md.go.th/wp-content/uploads/2021/11/description_Saen_Saep_port59.pdf',
    canonicalLocator: 'PDF page 2 in the file / parsed page index 1, row 14: ท่าซอยทองหล่อ; location อยู่ในซอยสุขุมวิท 55 (ซอยทองหล่อ)',
    exactThaiNames: ['ท่าซอยทองหล่อ'],
    exactLocationText: 'อยู่ในซอยสุขุมวิท 55 (ซอยทองหล่อ)',
    exactEnglishFirstMention: 'Thong Lo Soi pier (ท่าซอยทองหล่อ)',
    forbiddenSynthesizedNames: ['ท่าเรือทองหล่อ', 'Thonglor pier'],
    requiredClaimCaps: ['dated_pier_identity', 'exact_row_name_tha_soi_thong_lo', 'exact_location_sukhumvit_soi_55_thong_lo_soi'],
  },
  '86bbb764-f003-421a-8038-318c626f8da9': {
    sourceId: 'bcn-src-bma-vendors',
    claimId: 'bcn-claim-replacements',
    canonicalUrl: 'https://policy.bangkok.go.th/health/frontend/web/index.php?ID=43203&page=2&r=site%2Fprojectviewun',
    canonicalLocator: 'result row dated 04-09-2025, replacement-market item 3.3',
    exactThaiNames: ['ตลาดสุขุมวิท 93 ซอยสุขุมวิท 93 (พึ่งมี 17)'],
    requiredClaimCaps: ['dated_vendor_count', 'dated_removal_action', 'replacement_market_list', 'exact_replacement_market_name_and_location'],
  },
}
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
const parentheticalDepthAt = (text, index) => {
  let depth = 0
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (text[cursor] === '(') depth += 1
    else if (text[cursor] === ')' && depth > 0) depth -= 1
  }
  return depth
}
const exactEnglishReaderSurfaces = (story) => {
  const rows = [{ path: 'thesis', text: story.thesis }]
  for (const group of ['knownItems', 'reasonItems', 'safeItems', 'questionItems', 'nextItems']) {
    for (const [index, item] of (story.evidencePack?.[group] || []).entries()) {
      rows.push({ path: `evidencePack.${group}[${index}]`, text: item.text })
    }
  }
  for (const [index, source] of story.sources.entries()) {
    rows.push({ path: `sources[${index}].note`, text: localizedText(source.note, 'en') })
  }
  return rows
}
const assertThaiOriginalsOnEveryEnglishSurface = (localeId, surfaces) => {
  const expectations = englishNamedEntityExpectations[localeId]
  const byVariant = new Map(expectations.flatMap((row) => row.variants.map((variant) => [variant, row])))
  const matcherSource = [...byVariant.keys()].sort((left, right) => right.length - left.length).map(escapeRegExp).join('|')
  const covered = new Set()
  for (const surface of surfaces) {
    const matcher = new RegExp(matcherSource, 'gu')
    const seen = new Set()
    for (let match = matcher.exec(surface.text || ''); match; match = matcher.exec(surface.text || '')) {
      if (parentheticalDepthAt(surface.text, match.index) > 0) continue
      const row = byVariant.get(match[0])
      if (seen.has(row.key)) continue
      seen.add(row.key)
      covered.add(row.key)
      assert.ok(
        surface.text.slice(match.index + match[0].length).startsWith(` (${row.thai})`),
        `${expected[localeId].key}:${surface.path}:${match[0]} must carry first-mention Thai original ${row.thai}`,
      )
    }
  }
  assert.deepEqual(sorted(covered), sorted(expectations.map((row) => row.key)), `${expected[localeId].key}: exact reader entity-inventory coverage`)
}

const assertCanonicalBinding = (row, claimById, context) => {
  assert.ok(row.text, `${context}: text`)
  assert.ok(row.claimIds.length, `${context}: claim IDs`)
  assert.deepEqual(sorted(row.sourceIds), sourceUnion(row.claimIds, claimById), `${context}: canonical source union`)
  assert.deepEqual(sorted(row.sourceRefs.map((source) => source.id)), sorted(row.sourceIds), `${context}: adjacent source refs`)
}

test('C3 short reader packs preserve full research inventories but render only 3–5 claim-bound sources', async () => {
  for (const localeId of localeIds) {
    const contract = expected[localeId]
    const document = await loadLocale(localeId)
    const sourceLedger = await loadSidecar(localeId, 'source-ledger.json')
    const claimLedger = await loadSidecar(localeId, 'claim-ledger.json')
    const mappings = document.evidence.claimSourceMap
    const english = document.body.localizedContent?.en

    assert.equal(document.body.kind, contract.kind)
    assert.deepEqual(sorted(mappings.map((row) => row.claimId)), sorted(contract.publicClaimIds))
    assert.deepEqual(sorted(document.evidence.sources.map((row) => row.id)), sorted(contract.publicSourceIds))
    assert.equal(document.evidence.sourceCount, document.evidence.sources.length)
    assert.ok(document.evidence.sourceCount >= 3 && document.evidence.sourceCount <= 5)
    assert.ok(sourceLedger.sources.length > document.evidence.sources.length, `${contract.key}: research receipts retained`)
    assert.ok(claimLedger.claims.length >= mappings.length, `${contract.key}: research claims retained`)
    assert.deepEqual(
      sorted(claimLedger.claims.filter((row) => row.publishable).map((row) => row.claimId)),
      sorted(contract.publicClaimIds),
    )

    const usedSourceIds = sorted(mappings.flatMap((row) => row.sourceIds))
    assert.deepEqual(usedSourceIds, sorted(contract.publicSourceIds), `${contract.key}: no unused source card`)
    assert.deepEqual(english.claimTranslations.map((row) => row.claimId), mappings.map((row) => row.claimId))
    for (const translation of english.claimTranslations) {
      const thai = mappings.find((row) => row.claimId === translation.claimId)
      assert.notEqual(translation.text, thai.claimText)
      assert.deepEqual(sorted(translation.sourceIds), sorted(thai.sourceIds))
    }
  }
})

test('C3 source-name fixtures preserve exact canonical Thai rows and their semantic caps', async () => {
  for (const [localeId, fixture] of Object.entries(exactCanonicalNameFixtures)) {
    const document = await loadLocale(localeId)
    const sourceLedger = await loadSidecar(localeId, 'source-ledger.json')
    const claimLedger = await loadSidecar(localeId, 'claim-ledger.json')
    const researchLog = await loadSidecar(localeId, 'research-log.json')
    const source = sourceLedger.sources.find((row) => row.sourceId === fixture.sourceId)
    const claim = claimLedger.claims.find((row) => row.claimId === fixture.claimId)
    const publicClaim = document.evidence.claimSourceMap.find((row) => row.claimId === fixture.claimId)
    const publicSource = document.evidence.sources.find((row) => row.id === fixture.sourceId)
    const receiptRecords = researchLog.rounds.flatMap((round) => round.attempts || [])
      .flatMap((attempt) => attempt.resultRecords || [])
      .filter((row) => row.sourceId === fixture.sourceId)

    assert.ok(source, `${expected[localeId].key}: canonical source row`)
    assert.ok(claim, `${expected[localeId].key}: canonical claim row`)
    assert.ok(publicClaim, `${expected[localeId].key}: public claim row`)
    assert.ok(publicSource, `${expected[localeId].key}: public source card`)
    assert.equal(source.canonicalUrl, fixture.canonicalUrl)
    assert.match(source.evidenceLocator, new RegExp(escapeRegExp(fixture.canonicalLocator), 'u'))
    assert.deepEqual(source.claimCaps, fixture.requiredClaimCaps)
    if (fixture.exactSourceTitle) assert.equal(source.title, fixture.exactSourceTitle)
    if (fixture.exactReceiptPageIdentity) {
      assert.ok(receiptRecords.length, `${expected[localeId].key}: canonical reopen receipt`)
      for (const receipt of receiptRecords) {
        assert.equal(receipt.pageIdentity, fixture.exactReceiptPageIdentity)
        assert.equal(receipt.title, fixture.exactReceiptPageIdentity)
        if (fixture.exactReceiptSourceCategory) {
          assert.equal(receipt.sourceCategory, fixture.exactReceiptSourceCategory)
        }
      }
    }

    const exactSourceRecord = JSON.stringify({
      authorityScope: source.authorityScope,
      evidenceLocator: source.evidenceLocator,
      supports: source.supports,
    })
    const exactPublicProjection = JSON.stringify({
      claim: publicClaim.claimText,
      source: publicSource.supports,
      english: document.body.localizedContent.en,
    })
    for (const thaiName of fixture.exactThaiNames) {
      assert.match(exactSourceRecord, new RegExp(escapeRegExp(thaiName), 'u'), `${expected[localeId].key}: exact source row ${thaiName}`)
      assert.match(claim.publicWording, new RegExp(escapeRegExp(thaiName), 'u'), `${expected[localeId].key}: exact claim row ${thaiName}`)
      assert.match(exactPublicProjection, new RegExp(escapeRegExp(thaiName), 'u'), `${expected[localeId].key}: exact public name ${thaiName}`)
    }
    if (fixture.exactLocationText) {
      assert.match(exactSourceRecord, new RegExp(escapeRegExp(fixture.exactLocationText), 'u'), `${expected[localeId].key}: exact source location`)
      assert.match(claim.publicWording, new RegExp(escapeRegExp(fixture.exactLocationText), 'u'), `${expected[localeId].key}: exact claim location`)
      assert.match(exactPublicProjection, new RegExp(escapeRegExp(fixture.exactLocationText), 'u'), `${expected[localeId].key}: exact public location`)
    }
    if (fixture.exactEnglishFirstMention) {
      assert.match(exactPublicProjection, new RegExp(escapeRegExp(fixture.exactEnglishFirstMention), 'u'), `${expected[localeId].key}: exact English first mention`)
    }
    for (const synthesizedName of fixture.forbiddenSynthesizedNames || []) {
      assert.doesNotMatch(
        `${exactSourceRecord}\n${claim.publicWording}\n${exactPublicProjection}`,
        new RegExp(escapeRegExp(synthesizedName), 'u'),
        `${expected[localeId].key}: synthesized canonical name ${synthesizedName}`,
      )
    }
  }
})

test('Luang Paeng keeps the exact ONEP H1 separate from its old-community category across generated bytes', async () => {
  const localeId = 'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6'
  const generated = {
    public: await loadLocale(localeId),
    sources: await loadSidecar(localeId, 'source-ledger.json'),
    claims: await loadSidecar(localeId, 'claim-ledger.json'),
    log: await loadSidecar(localeId, 'research-log.json'),
    prewriting: await loadSidecar(localeId, 'prewriting.json'),
    conflicts: await loadSidecar(localeId, 'conflict-ledger.json'),
    entityBoundary: await loadSidecar(localeId, 'entity-boundary.json'),
  }
  const trace = JSON.stringify(generated)
  assert.match(trace, /ชุมชนตลาดหลวงแพ่ง/u)
  assert.match(trace, /ย่านชุมชนเก่า/u)
  for (const forbiddenName of forbiddenOnepNameHybrids) {
    assert.ok(!trace.includes(forbiddenName), `forbidden synthesized ONEP name remains: ${forbiddenName}`)
  }
})

test('exact Thai and English reader projections bind hero, known, reason, and factual safe rows to canonical source unions', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      const localizedClaims = language === 'th'
        ? document.evidence.claimSourceMap
        : document.body.localizedContent.en.claimTranslations
      const claimById = new Map(localizedClaims.map((row) => [row.claimId, row]))

      assert.equal(story.release.publicationAuthorized, false)
      assert.equal(story.release.indexPolicy, 'noindex')
      assert.ok(story.heroClaimIds.length, `${expected[localeId].key}:${language}: hero claims`)
      assert.deepEqual(sorted(story.heroSourceIds), sourceUnion(story.heroClaimIds, claimById))
      assert.deepEqual(sorted(story.heroSourceRefs.map((row) => row.id)), sorted(story.heroSourceIds))

      for (const [index, row] of story.evidencePack.knownItems.entries()) {
        assertCanonicalBinding(row, claimById, `${expected[localeId].key}:${language}:known:${index}`)
      }
      for (const [index, row] of story.evidencePack.reasonItems.entries()) {
        assertCanonicalBinding(row, claimById, `${expected[localeId].key}:${language}:reason:${index}`)
      }
      for (const [index, row] of story.evidencePack.safeItems.entries()) {
        assertCanonicalBinding(row, claimById, `${expected[localeId].key}:${language}:safe:${index}`)
      }

      const practicalActionExceptions = [
        ...story.evidencePack.questionItems,
        ...story.evidencePack.nextItems,
      ]
      assert.ok(practicalActionExceptions.length)
      for (const row of practicalActionExceptions) {
        assert.ok(row.text)
        assert.deepEqual(row.claimIds, [], `${expected[localeId].key}:${language}: practical action must not masquerade as a sourced fact`)
        assert.deepEqual(row.sourceRefs, [])
      }
    }
  }
})

test('the four Luang Paeng and Thonglor TH/EN material-safe projections keep exact visible adjacent citations', async () => {
  let checkedProjectionCount = 0
  for (const [localeId, binding] of Object.entries(materialSafeGuidanceBindings)) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const rawSafeUse = language === 'th'
        ? document.body.publicSeed.safeUseNowTh
        : document.body.localizedContent.en.publicSeed.safeUse
      assert.equal(rawSafeUse.bindingContract, 'material_safe_guidance_v1', `${expected[localeId].key}:${language}: binding contract`)
      assert.equal(rawSafeUse.evidenceStatus, 'editorial_guidance_from_bound_claims', `${expected[localeId].key}:${language}: evidence status`)
      assert.deepEqual(sorted(rawSafeUse.claimIds), sorted(binding.claimIds), `${expected[localeId].key}:${language}: raw claim union`)
      assert.deepEqual(sorted(rawSafeUse.sourceIds), sorted(binding.sourceIds), `${expected[localeId].key}:${language}: raw source union`)

      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.evidencePack.safeItems.length, 1, `${expected[localeId].key}:${language}: one material safe row`)
      const [safeUse] = story.evidencePack.safeItems
      assert.deepEqual(sorted(safeUse.claimIds), sorted(binding.claimIds), `${expected[localeId].key}:${language}: rendered claim union`)
      assert.deepEqual(sorted(safeUse.sourceIds), sorted(binding.sourceIds), `${expected[localeId].key}:${language}: rendered source union`)
      assert.deepEqual(sorted(safeUse.sourceRefs.map((source) => source.id)), sorted(binding.sourceIds), `${expected[localeId].key}:${language}: adjacent source refs`)
      assert.ok(safeUse.sourceRefs.every((source) => /^https:\/\//u.test(source.url)), `${expected[localeId].key}:${language}: visible refs use canonical HTTPS URLs`)
      checkedProjectionCount += 1
    }
  }
  assert.equal(checkedProjectionCount, 4)
})

test('production evidence-only UI renders safe-item sourceRefs immediately beside each material clause', async () => {
  const appSource = await readFile(join(projectRoot, 'src/App.jsx'), 'utf8')
  const itemListStart = appSource.indexOf('function EvidenceItemList')
  const evidenceBodyStart = appSource.indexOf('function EvidenceOnlyBody')
  const storyBodyStart = appSource.indexOf('export function StoryBody')
  assert.ok(itemListStart >= 0 && evidenceBodyStart > itemListStart && storyBodyStart > evidenceBodyStart)
  const itemListSource = appSource.slice(itemListStart, evidenceBodyStart)
  const evidenceBodySource = appSource.slice(evidenceBodyStart, storyBodyStart)
  // The citation still sits beside each clause; since the source-ledger round
  // it renders as the ledger number rather than repeating the outbound link,
  // so match the refs binding instead of the whole element.
  assert.match(itemListSource, /<CitationLinks refs=\{item\.sourceRefs\} lang=\{lang\}/)
  assert.ok(evidenceBodySource.includes('<EvidenceItemList items={pack.safeItems} lang={lang} />'))
})

test('exact production English reader projection carries source-given Thai originals on every first named-entity mention', async () => {
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const story = outputDocumentToStory({ document, entry: entryFor(document), language: 'en' })
    assertThaiOriginalsOnEveryEnglishSurface(localeId, exactEnglishReaderSurfaces(story))
  }
})

test('entity label and reason rows declare exact TH/EN claim unions before reader conversion', async () => {
  for (const localeId of localeIds.filter((id) => expected[id].kind === 'entity_resolution_pack')) {
    const document = await loadLocale(localeId)
    const pairs = [
      [document.body.publicSeed.labelInDatasetTh, document.body.localizedContent.en.publicSeed.label],
      [document.body.publicSeed.whyResolutionMattersTh, document.body.localizedContent.en.publicSeed.reason],
    ]
    for (const [thai, english] of pairs) {
      assert.equal(typeof thai, 'object')
      assert.equal(typeof english, 'object')
      assert.ok(thai.text && english.text)
      assert.ok(thai.claimIds.length && english.claimIds.length)
      assert.deepEqual(english.claimIds, thai.claimIds)
      assert.ok(thai.claimIds.every((claimId) => expected[localeId].publicClaimIds.includes(claimId)))
    }
  }
})

test('reader copy contains neither unsupported official-absence claims nor evidence-construction narration or no-gain leakage', async () => {
  const forbidden = /(?:Bangkok’s register does not use|not an official administrative or neighbourhood name|not an official subdistrict or community name|ยังไม่พบว่าเป็นชื่อ|ไม่ใช่ชื่อแขวงหรือชื่อชุมชนทางการ|ไม่ใช่ชื่อเขตปกครองหรือชื่อย่านทางการ|invented atmosphere|storyline inferred from a map|not used in the account|no usable factual|บรรยากาศที่แต่งขึ้น|เส้นเรื่องที่แต่งจากแผนที่|ไม่ถูกนำมาใช้ในเนื้อหา|ผลค้นหาวิดีโอไม่ให้ข้อมูล)/iu
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.doesNotMatch(JSON.stringify(story), forbidden, `${expected[localeId].key}:${language}`)
    }
  }
})

test('Charoen Nakorn keeps the official-opening proposition and date-definition conflict precise', async () => {
  const localeId = '74c1b8a4-c80b-426e-b868-02e646dcbbd9'
  const document = await loadLocale(localeId)
  const gold = document.evidence.claimSourceMap.find((row) => row.claimId === 'cnk-claim-gold')
  assert.match(gold.claimText, /พิธีเปิดอย่างเป็นทางการ.*16 มกราคม 2564/u)
  assert.match(gold.claimText, /หน้าดังกล่าวไม่ระบุวันเริ่มให้บริการผู้โดยสาร/u)
  assert.doesNotMatch(JSON.stringify(document.body), /16 ธันวาคม 2563|16 December 2020/u)

  const conflictLedger = await loadSidecar(localeId, 'conflict-ledger.json')
  const conflict = conflictLedger.conflicts.find((row) => row.conflictId === 'cnk-conflict-gold-date-definition')
  assert.ok(conflict)
  assert.match(JSON.stringify(conflict), /16 January 2021/u)
  assert.match(JSON.stringify(conflict), /16 December 2020/u)
})

test('R1, R3, and genuine geometry-seeded R5 receipts pass while publication safeguards remain closed', async () => {
  const receiptContract = await readJson(join(releaseRoot, 'contracts/research-attempt-receipt-contract-v1.json'))
  const allowed = new Set(receiptContract.legacyRecovery.allowedReceiptOrigins)
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const log = await loadSidecar(localeId, 'research-log.json')
    const qa = await loadSidecar(localeId, 'qa-research.json')
    assert.deepEqual(log.rounds.map((round) => round.roundId), ['R1', 'R3', 'R5'])
    assert.equal(log.researchLazinessFailure, false)
    assert.equal(log.stopDecision.r5Triggered, true)
    assert.equal(qa.researchGate, 'pass')
    assert.equal(qa.draftGate, 'pass')
    assert.equal(qa.publicGate, 'fail')
    assert.equal(qa.claimProjectionPolicy, 'all_publishable_claims')
    assert.equal(document.status.activationStatus, 'not_active')
    assert.equal(document.status.indexPolicy, 'noindex')
    assert.equal(document.status.publicationAuthorized, false)
    for (const attempt of log.rounds.flatMap((round) => round.attempts || [])) {
      if (attempt.receiptOrigin) assert.ok(allowed.has(attempt.receiptOrigin), `${attempt.attemptId}:${attempt.receiptOrigin}`)
      for (const result of attempt.resultRecords || []) {
        if (result.receiptOrigin) assert.ok(allowed.has(result.receiptOrigin), `${attempt.attemptId}:${result.receiptOrigin}`)
      }
    }
  }
})

test('Sam Ray keeps the BMA source at its Thai-only semantic cap while Bang Chak waterways stay distinct', async () => {
  const samId = '37f960ba-c331-43c9-b1c6-0a83e71de852'
  const sam = await loadLocale(samId)
  assert.equal(sam.locale.name.en, 'Sam Ray')
  assert.match(sam.body.publicSeed.labelInDatasetTh.text, /Sam Ray/u)
  assert.match(sam.body.publicSeed.labelInDatasetTh.text, /“สำเหร่” เป็นแขวงในเขตธนบุรี/u)
  assert.doesNotMatch(sam.body.publicSeed.labelInDatasetTh.text, /Samre/u)
  assert.match(sam.body.publicSeed.labelInDatasetTh.text, /โดยไม่ใช้แทนขอบเขตแขวงตามกฎหมาย/u)
  const samEnglish = outputDocumentToStory({ document: sam, entry: entryFor(sam), language: 'en' })
  assert.match(samEnglish.evidencePack.knownItems[0].text, /Sam Ray \(สำเหร่\) as this page’s dataset label/u)
  assert.match(samEnglish.evidencePack.knownItems[0].text, /BMA list records สำเหร่ as a khwaeng under Thon Buri District \(เขตธนบุรี\)/u)

  const sourceLedger = await loadSidecar(samId, 'source-ledger.json')
  const claimLedger = await loadSidecar(samId, 'claim-ledger.json')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'sam-src-bma-khwaeng')
  const claim = claimLedger.claims.find((row) => row.claimId === 'sam-claim-khwaeng')
  const sourceCard = sam.evidence.sources.find((row) => row.id === 'sam-src-bma-khwaeng')
  assert.deepEqual(source.claimCaps, ['official_thai_khwaeng_identity'])
  assert.deepEqual(source.supports, ['the BMA list records สำเหร่ as a khwaeng under เขตธนบุรี'])
  assert.match(source.evidenceLocator, /สำเหร่.*เขตธนบุรี/u)
  assert.match(source.evidenceLocator, /does not supply a Latin spelling/u)
  assert.equal(sourceCard.supports.en, 'Lists สำเหร่ as a khwaeng under Thon Buri District (เขตธนบุรี); the source page does not supply a Latin spelling.')
  assert.match(claim.publicWording, /“สำเหร่” เป็นแขวงในเขตธนบุรี/u)
  const unsupportedSamreAttribution = /(?:English-language list|official subdistrict name as [“"]?Samre|Samre is an official khwaeng|States that Samre is a subdistrict)/iu
  assert.doesNotMatch(JSON.stringify({ source, claim, sourceCard, hero: samEnglish.evidencePack.knownItems[0] }), unsupportedSamreAttribution)

  const bangChak = await loadLocale('86bbb764-f003-421a-8038-318c626f8da9')
  const waterways = bangChak.evidence.claimSourceMap.find((row) => row.claimId === 'bcn-claim-distinct-waterways')
  assert.match(waterways.claimText, /คลองเจ๊ก.*คลองบางจาก.*คลองบางนางจีน.*คลองมอญ.*ลำรางสาขา/u)
  assert.doesNotMatch(waterways.claimText, /เป็นคลองเดียว/u)
})

test('Sam Ray withholds the dead district plan and canal link while pinning the bounded live City Law article', async () => {
  const samId = '37f960ba-c331-43c9-b1c6-0a83e71de852'
  const sam = await loadLocale(samId)
  const sourceLedger = await loadSidecar(samId, 'source-ledger.json')
  const claimLedger = await loadSidecar(samId, 'claim-ledger.json')
  const candidateLedger = await loadSidecar(samId, 'candidate-ledger.json')
  const sourceIds = sourceLedger.sources.map((row) => row.sourceId)
  const claimIds = claimLedger.claims.map((row) => row.claimId)
  const candidateIds = candidateLedger.candidates.map((row) => row.candidateId)
  assert.ok(!sourceIds.includes('sam-src-bma-plan'))
  assert.ok(!claimIds.includes('sam-claim-canal-link'))
  assert.ok(!claimIds.includes('sam-claim-vending'))
  assert.ok(!candidateIds.includes('sam-cand-taksin18-link'))
  assert.ok(!candidateIds.includes('sam-cand-canal-turn'))
  assert.ok(!candidateIds.includes('sam-cand-market-return'))

  const marketFront = candidateLedger.candidates.find((row) => row.candidateId === 'sam-cand-market-front')
  const marketPlan = claimLedger.claims.find((row) => row.claimId === 'sam-claim-market-2023-plan-status')
  const cityLaw = sourceLedger.sources.find((row) => row.sourceId === 'sam-src-citylaw')
  const publicCityLaw = sam.evidence.sources.find((row) => row.id === 'sam-src-citylaw')
  assert.deepEqual(marketFront.sourceIds, ['sam-src-citylaw'])
  assert.deepEqual(marketPlan.support.map((row) => row.sourceId), ['sam-src-citylaw'])
  assert.equal(cityLaw.canonicalUrl, 'https://webportal.bangkok.go.th/public/citylaw/page/sub/3651/1/4/info/327228')
  assert.equal(cityLaw.title, 'ซักซ้อมแนวทางการจัดระเบียบหาบเร่-แผงลอยในพื้นที่กรุงเทพมหานคร')
  assert.equal(cityLaw.publishedDate, '2023-01-25')
  assert.deepEqual(cityLaw.claimCaps, ['dated_named_samre_market_both_sides', 'dated_phase_one_plan_status'])
  assert.match(cityLaw.evidenceLocator, /บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง/u)
  assert.match(marketPlan.publicWording, /25 มกราคม 2566.*บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง/u)
  assert.match(marketPlan.publicWording, /สภาพและการค้าในปัจจุบันอยู่นอกเนื้อหาข่าว/u)
  assert.equal(publicCityLaw.url, cityLaw.canonicalUrl)
  assert.match(publicCityLaw.supports.th, /25 มกราคม 2566.*บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง/u)
  assert.match(publicCityLaw.supports.en, /25 January 2023.*both sides of the Samre Market(?: \(ตลาดสำเหร่\))? area/u)
  assert.deepEqual(sorted(sam.evidence.sources.map((row) => row.id)), sorted(expected[samId].publicSourceIds))

  const thaiStory = outputDocumentToStory({ document: sam, entry: entryFor(sam), language: 'th' })
  const englishStory = outputDocumentToStory({ document: sam, entry: entryFor(sam), language: 'en' })
  assert.doesNotMatch(JSON.stringify({ thaiStory, englishStory }), /ข้อมูลนี้ยืนยันได้เพียง|ไม่ยืนยันสภาพ|limits its evidence/iu)
  assert.match(JSON.stringify(thaiStory), /สภาพและการค้าในปัจจุบันอยู่นอกเนื้อหาข่าว/u)
  assert.match(JSON.stringify(englishStory), /without describing present conditions/iu)
  const forbiddenReaderResidue = /thonburi\.pdf|sam-src-bma-plan|sam-claim-canal-link|sam-cand-taksin18-link|sam-cand-canal-turn|คลองซอยตากสิน 18|คลองสำเหร่|Taksin Soi 18|Khlong Samre|294207|sam-claim-shared-pavement|merchants and pedestrians sharing|merchant-pedestrian coexistence|การใช้ทางเท้าหน้าตลาดสำเหร่ร่วมกัน/iu
  const forbiddenOldCityLawResidue = /294207|sam-claim-shared-pavement|merchants and pedestrians sharing|merchant-pedestrian coexistence|การใช้ทางเท้าหน้าตลาดสำเหร่ร่วมกัน/iu
  assert.doesNotMatch(JSON.stringify({ sam, thaiStory, englishStory }), forbiddenReaderResidue)
  assert.doesNotMatch(JSON.stringify({ sam, sourceLedger, claimLedger, candidateLedger }), forbiddenOldCityLawResidue)
})

test('all rendered source notes and English review disclosures remain bilingual, plain-language reader copy', async () => {
  const forbidden = /\b(?:anchor|cross-check|containment|discovery|counter-check|workflow|schema|identity-resolution|field-check|exact-byte|receipt|promotion)\b/iu
  for (const localeId of localeIds) {
    const document = await loadLocale(localeId)
    const review = document.body.localizedContent?.en?.reviewDisclosure
    assert.ok(review?.scopeNote)
    assert.ok(review.strengths?.length >= 3)
    assert.ok(review.gaps?.length >= 3)
    assert.doesNotMatch(JSON.stringify(review), forbidden)
    for (const gap of review.gaps) assert.ok(gap.description && gap.risk && gap.neededEvidence)
    for (const language of ['th', 'en']) {
      const story = outputDocumentToStory({ document, entry: entryFor(document), language })
      assert.equal(story.sources.length, 5)
      for (const source of story.sources) {
        const note = localizedText(source.note, language)
        assert.ok(note, `${expected[localeId].key}:${language}:${source.id}`)
        assert.doesNotMatch(note, forbidden, `${expected[localeId].key}:${language}:${source.id}`)
      }
    }
  }
})
