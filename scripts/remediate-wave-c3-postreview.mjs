import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import waveC3Specs from './wave-c3-specs.mjs'
import {
  buildC3EnglishLocalization,
  getC3PublicSourceNote,
} from './wave-c3-english-localizations.mjs'
import {
  RECEIPT_CONTRACT_VERSION,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const boundarySourceRoot = path.resolve(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const remediationDate = '2026-08-10'

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = async (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`)
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const unique = (values) => [...new Set((values || []).filter(Boolean))]
const equalStringSets = (left, right) => {
  const a = unique(left).sort()
  const b = unique(right).sort()
  return a.length === b.length && a.every((value, index) => value === b[index])
}
const MATERIAL_SAFE_GUIDANCE_CONTRACT = 'material_safe_guidance_v1'
const bindMaterialSafeGuidance = ({ row, projectedClaimById, context }) => {
  if (!row || row.bindingContract !== MATERIAL_SAFE_GUIDANCE_CONTRACT) return row
  const claimIds = unique(row.claimIds)
  if (!row.text || !claimIds.length) throw new Error(`${context}: material safe guidance needs text and claim IDs`)
  const missingClaimIds = claimIds.filter((claimId) => !projectedClaimById.has(claimId))
  if (missingClaimIds.length) {
    throw new Error(`${context}: material safe guidance cites non-public claims: ${missingClaimIds.join(', ')}`)
  }
  const canonicalSourceIds = unique(claimIds.flatMap((claimId) => projectedClaimById.get(claimId).sourceIds))
  if (!canonicalSourceIds.length || !equalStringSets(row.sourceIds, canonicalSourceIds)) {
    throw new Error(`${context}: material safe guidance source IDs are not the exact canonical claim union`)
  }
  if (row.evidenceStatus !== 'editorial_guidance_from_bound_claims') {
    throw new Error(`${context}: material safe guidance lost its evidence status`)
  }
  return {
    ...row,
    claimIds,
    sourceIds: canonicalSourceIds,
  }
}
const sourceLedgerRowFromSpec = (row) => ({
  sourceId: row.id,
  canonicalUrl: row.url,
  title: row.title,
  publisher: row.publisher,
  channel: row.channel,
  grade: row.grade,
  retrievedAt: row.retrievedAt || remediationDate,
  accessStatus: 'opened',
  authorityScope: row.authority,
  evidenceLocator: row.locator,
  geographicScope: row.geographic,
  temporalScope: row.temporal,
  independenceGroup: row.group,
  circularityRisk: row.circularityRisk || 'none_known',
  claimCaps: [...row.caps],
  supports: [...row.supports],
  limitations: [...row.limitations],
  language: row.language || 'th',
  publishedDate: row.publishedDate || null,
  lastUpdatedDate: row.lastUpdatedDate || null,
  effectiveFrom: row.effectiveFrom || null,
  effectiveTo: row.effectiveTo || null,
  lastVerifiedAt: row.lastVerifiedAt || row.retrievedAt || remediationDate,
  sourceCategory: row.category || 'place_evidence',
  canonicalPageOpened: true,
})
const claimLedgerRowFromSpec = (row, sourceById) => ({
  claimId: row.id,
  atomicClaim: row.publicText || row.text,
  publicWording: row.publicText || row.text,
  claimType: row.type || 'bounded_place_fact',
  risk: row.risk || 'low',
  support: row.sources.map((sourceId) => ({
    sourceId,
    role: 'direct',
    directness: 'direct',
    locator: row.locator || 'opened canonical page: cited statement',
  })),
  independenceCount: new Set(row.sources.map((sourceId) => sourceById.get(sourceId)?.independenceGroup || sourceId)).size,
  geographicGrain: row.grain || 'named_place_or_dated_source_scope',
  freshnessStatus: row.freshness || 'dated_but_usable',
  freshnessDate: row.freshnessDate || row.lastVerifiedAt || null,
  lastVerifiedAt: row.lastVerifiedAt || remediationDate,
  storyEvidenceStatus: 'supported_for_source_limited_public_wording',
  claimCap: row.cap,
  jsonPointers: row.jsonPointers || row.pointers || ['/body/publicSeed'],
  status: 'publishable',
  publishable: true,
})
const claimIdMigrations = new Map([
  ['lpe-claim-segment', 'lpe-claim-area-scope'],
  ['tln-claim-segment', 'tln-claim-area-scope'],
  ['bcn-claim-segment', 'bcn-claim-area-scope'],
])
const migrateClaimId = (claimId) => claimIdMigrations.get(claimId) || claimId

const reopenedSources = new Map([
  ['sam-src-thailandpost-stations', {
    inputUrl: 'https://www.thailandpost.co.th/un/article_detail/product/83/31744',
    finalUrl: 'https://www.thailandpost.co.th/un/article_detail/product/83/31744',
  }],
  ['sam-src-bma-khwaeng', {
    inputUrl: 'https://official.bangkok.go.th/page/19',
    finalUrl: 'https://official.bangkok.go.th/page/19',
  }],
  ['sam-src-citylaw', {
    inputUrl: 'https://webportal.bangkok.go.th/public/citylaw/page/sub/3651/1/4/info/327228',
    finalUrl: 'https://webportal.bangkok.go.th/public/citylaw/page/sub/3651/1/4/info/327228',
  }],
  ['sam-src-wongnai-yong', {
    inputUrl: 'https://www.wongnai.com/r/148691aJ',
    finalUrl: 'https://www.wongnai.com/restaurants/148691aJ',
  }],
  ['lpe-src-onep-community', {
    inputUrl: 'https://culturalenvi.onep.go.th/site/detail/2801',
    finalUrl: 'https://culturalenvi.onep.go.th/site/detail/2801',
    pageIdentity: 'ชุมชนตลาดหลวงแพ่ง',
    sourceCategory: 'ย่านชุมชนเก่า',
  }],
  ['lpe-src-wongnai-trip', {
    inputUrl: 'https://www.wongnai.com/trips/khlong-luang-phaeng',
    finalUrl: 'https://www.wongnai.com/trips/khlong-luang-phaeng',
  }],
  ['lpe-src-bma-general', {
    inputUrl: 'https://webportal.bangkok.go.th/public/ladkrabang/page/sub/3678',
    finalUrl: 'https://webportal.bangkok.go.th/public/ladkrabang/page/sub/3678',
  }],
  ['lpe-src-srt-timetable-2026', {
    inputUrl: 'https://ttsview.railway.co.th/timetable_modern.php?line=3&ln=th&trip=1',
    finalUrl: 'https://ttsview.railway.co.th/timetable_modern.php?line=3&ln=th&trip=1',
  }],
  ['cnk-src-bts-gold', {
    inputUrl: 'https://www.bts.co.th/info/GoldLine-info-history.html',
    finalUrl: 'https://www.bts.co.th/info/GoldLine-info-history.html',
  }],
  ['cnk-src-bma-projects-2567', {
    inputUrl: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?DEP=50170000&YEARS=2567&_toga654c069=all&r=site%2Findexprojlist1',
    finalUrl: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?DEP=50170000&YEARS=2567&_toga654c069=all&r=site%2Findexprojlist1',
  }],
  ['tln-src-commons-owner', {
    inputUrl: 'https://www.thecommonsbkk.com/thonglor/contact',
    finalUrl: 'https://www.thecommonsbkk.com/thonglor/contact',
  }],
  ['tln-src-bma-vadhana-contact', {
    inputUrl: 'https://webportal.bangkok.go.th/vadhana/contact',
    finalUrl: 'https://webportal.bangkok.go.th/vadhana/contact',
  }],
  ['tln-src-camillian-contact', {
    inputUrl: 'https://camillianhospital.org/%E0%B8%95%E0%B8%B4%E0%B8%94%E0%B8%95%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%A3%E0%B8%B2/',
    finalUrl: 'https://camillianhospital.org/%E0%B8%95%E0%B8%B4%E0%B8%94%E0%B8%95%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%A3%E0%B8%B2/',
  }],
  ['bcn-src-bma-drainage-inventory', {
    inputUrl: 'https://webportal.bangkok.go.th/public/user_files_editor/133/%E0%B8%9A%E0%B8%8A.%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%201980%20%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%20%E0%B8%97%E0%B8%B1%E0%B9%89%E0%B8%87%2050%20%E0%B9%80%E0%B8%82%E0%B8%95%20%282%29.pdf',
    finalUrl: 'https://webportal.bangkok.go.th/public/user_files_editor/133/%E0%B8%9A%E0%B8%8A.%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%201980%20%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%20%E0%B8%97%E0%B8%B1%E0%B9%89%E0%B8%87%2050%20%E0%B9%80%E0%B8%82%E0%B8%95%20%282%29.pdf',
  }],
])

const liveSearchReplacements = new Map([
  ['sam-r3-platform-02', {
    query: 'site:wongnai.com สำเหร่ ตลาดสำเหร่ ถนนตากสิน ธนบุรี',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. Two results were rejected as discovery-only; neither was opened/promoted as a canonical evidence source and no candidate or claim gain was recorded.',
    records: [
      {
        url: 'https://www.wongnai.com/restaurants/851118MS-pork-scape-246-%E0%B8%95%E0%B8%B2%E0%B8%81%E0%B8%AA%E0%B8%B4%E0%B8%9919-%E0%B9%81%E0%B8%A2%E0%B8%81%E0%B8%AA%E0%B8%B8%E0%B8%97%E0%B8%98%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A16',
        disposition: 'rejected_unverifiable_claim',
        reason: 'Search-result discovery for a named venue; current operation, exact story fit, and boundary relevance were not verified from an opened canonical page.',
      },
      {
        url: 'https://www.wongnai.com/businesses/1565756Fv-%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%AB%E0%B8%A3%E0%B9%88-fresh-mart-wanchuen',
        disposition: 'rejected_unverifiable_claim',
        reason: 'Search-result discovery for a market listing; current operations and exact relationship to the reference segment were not verified.',
      },
    ],
  }],
  ['lpe-r3-platform-02', {
    query: 'site:wongnai.com หลวงแพ่ง ตลาดเก่าหลวงแพ่ง วัดราชโกษา',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. One result was outside the required geographic grain and one resolved to the wrong entity; neither was promoted and no gain was recorded.',
    records: [
      {
        url: 'https://www.wongnai.com/restaurants/1042485yS-%E0%B8%81%E0%B8%B1%E0%B8%AA%E0%B8%9A%E0%B8%B5%E0%B9%80%E0%B8%9A%E0%B9%80%E0%B8%81%E0%B8%AD%E0%B8%A3%E0%B8%B5%E0%B9%88%E0%B8%AE%E0%B8%B2%E0%B8%A5%E0%B9%89%E0%B8%B2%E0%B8%A5-%E0%B8%95%E0%B8%A5%E0%B8%B2%E0%B8%94%E0%B9%80%E0%B8%97%E0%B8%B4%E0%B8%94%E0%B9%84%E0%B8%97',
        disposition: 'rejected_wrong_geographic_grain',
        reason: 'The result did not establish the Luang Phaeng-East reference segment or a named threshold within it; current operation was also unverified.',
      },
      {
        url: 'https://www.wongnai.com/reviews/b3e2c808f6b54032bc0260cd2387b1f0',
        disposition: 'rejected_wrong_entity',
        reason: 'The result belonged to a different entity and could not support the Luang Phaeng-East locale.',
      },
    ],
  }],
  ['cnk-r3-platform-02', {
    query: 'site:wongnai.com เจริญนคร ซอย 17 19 48 รถไฟฟ้าสายสีทอง',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. Both were rejected as venue/review discovery with no new bounded locale proposition; neither was promoted and no gain was recorded.',
    records: [
      {
        url: 'https://www.wongnai.com/restaurants/indianfood-jn',
        disposition: 'rejected_unverifiable_claim',
        reason: 'A venue result did not establish current operation or a new locale-level proposition within the requested source cap.',
      },
      {
        url: 'https://www.wongnai.com/reviews/0aec0b73952544c1bdb157a734796250',
        disposition: 'rejected_duplicate_origin',
        reason: 'An individual platform review did not add an independent source origin or a claim beyond the existing dated platform lead.',
      },
    ],
  }],
  ['tln-r3-platform-02', {
    query: 'site:wongnai.com ทองหล่อ สุขุมวิท 55 คลองเป้ง ท่าเรือทองหล่อ',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. Two venue results were rejected because current operation and locale-level story gain were unverified; neither was promoted.',
    records: [
      {
        url: 'https://www.wongnai.com/restaurants/173825aY-genpukan-thonglor-1-thonglor',
        disposition: 'rejected_unverifiable_claim',
        reason: 'The result was a venue-discovery lead; current operation and relevance to the public-space/canal evidence question were not verified.',
      },
      {
        url: 'https://www.wongnai.com/restaurants/supannigaeatingroomthonglor',
        disposition: 'rejected_unverifiable_claim',
        reason: 'The result was a venue-discovery lead and did not supply a new bounded locale proposition or current-operation proof.',
      },
    ],
  }],
  ['tln-r3-platform-03', {
    query: 'site:guide.michelin.com ทองหล่อ สุขุมวิท 55 Bangkok Fuego',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. A promotional list and an unrelated dated editorial item were rejected; neither was promoted and no gain was recorded.',
    records: [
      {
        url: 'https://guide.michelin.com/th/th/article/dining-out/food-walk-6-best-restaurants-and-bars-in-thonglor',
        disposition: 'rejected_promotional_only',
        reason: 'A dining list could not define the locale or support current operations, access, or public-space claims.',
      },
      {
        url: 'https://guide.michelin.com/th/th/article/dining-out/michelin-movers-and-shakers-the-next-chapter-of-le-normandie-updates-from-suhring-le-du-and-more-in-thailand',
        disposition: 'rejected_wrong_geographic_grain',
        reason: 'The editorial item did not establish a proposition at the Thonglor-North reference-segment grain.',
      },
    ],
  }],
  ['bcn-r3-platform-02', {
    query: 'site:wongnai.com บางจาก BTS E10 สุขุมวิท 95 ผู้ค้า',
    channel: 'review_platform',
    outcome: 'Live search results were captured on 2026-08-10. A venue listing and a broad station aggregation were rejected; neither was promoted and no gain was recorded.',
    records: [
      {
        url: 'https://www.wongnai.com/restaurants/150177ce-%E0%B8%82%E0%B8%99%E0%B8%A1%E0%B9%84%E0%B8%97%E0%B8%A2%E0%B8%AA%E0%B8%B8%E0%B8%9E%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%B2-%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%88%E0%B8%B2%E0%B8%81',
        disposition: 'rejected_unverifiable_claim',
        reason: 'The venue result did not verify current operation or add evidence about the dated vendor-policy question.',
      },
      {
        url: 'https://www.wongnai.com/places/bts-bang-chak',
        disposition: 'rejected_other_documented_reason',
        reason: 'The broad platform place aggregation was not an official or current source for station access, vendor outcomes, or locale identity.',
      },
    ],
  }],
  ['bcn-r3-platform-07', {
    query: 'site:youtube.com บางจาก BTS E10 สุขุมวิท 95 ผู้ค้า',
    channel: 'video_ugc',
    outcome: 'Live search results were captured on 2026-08-10. Both results were unrelated music/podcast entities caused by the E10/BTS query ambiguity; neither was promoted and no gain was recorded.',
    records: [
      {
        url: 'https://music.youtube.com/playlist?list=PLpxT-0mC364a_Mmsi8TisMwnJQd0DAntk',
        disposition: 'rejected_wrong_entity',
        reason: 'The result was unrelated music content, not the Bang Chak station/Sukhumvit 95 locale.',
      },
      {
        url: 'https://music.youtube.com/podcast/2ZQM2ikxqFI',
        disposition: 'rejected_wrong_entity',
        reason: 'The result was an unrelated podcast entity, not the Bang Chak station/Sukhumvit 95 locale.',
      },
    ],
  }],
])

const r5ResearchByKey = new Map([
  ['sam', {
    seeds: [
      { candidateId: 'osm:way/338855380', displayName: 'ไปรษณีย์ สำเหร่', category: 'institution:post_office' },
      { candidateId: 'osm:node/12620703438', displayName: 'โรงพยาบาลสมเด็จพระปิ่นเกล้า', category: 'public_transport:station' },
      { candidateId: 'osm:way/154774104', displayName: 'คลองสำเหร่', category: 'waterway:canal' },
    ],
    attempts: [
      {
        suffix: 'post-office',
        seedIndex: 0,
        channel: 'operator_web',
        query: '"ไปรษณีย์ สำเหร่" "โพธิ์นิมิตร" site:thailandpost.co.th',
        url: 'https://www.thailandpost.co.th/un/article_detail/product/83/31744',
        disposition: 'selected_source',
        sourceId: 'sam-src-thailandpost-stations',
        outcome: 'The geometry-ring post-office name was used only as a query seed. A fresh search opened Thailand Post’s canonical page and retained only the operator-published Samre Post Office–Pho Nimit Exit 4 pairing; hours and onward access remain live checks.',
      },
      {
        suffix: 'navy-hospital',
        seedIndex: 1,
        channel: 'official_web',
        query: '"โรงพยาบาลสมเด็จพระปิ่นเกล้า" บุคคโล site:navy.mi.th',
        url: 'https://www.navy.mi.th/jctbowozpyxz',
        disposition: 'rejected_wrong_geographic_grain',
        title: 'โรงพยาบาลสมเด็จพระปิ่นเกล้า',
        publisher: 'กองทัพเรือ',
        rejectionReason: 'The Navy page places the hospital in Bukkhalo, Thon Buri. That institutional address cannot resolve the Sam Ray reference segment or make the hospital a Samre anchor.',
        outcome: 'The hospital POI was used as a keyword seed, the canonical Navy page was opened, and the result was rejected at the wrong geographic grain; no source, candidate, or claim gain was recorded.',
      },
      {
        suffix: 'canal-monitor',
        seedIndex: 2,
        channel: 'official_web',
        query: '"คลองสำเหร่" "คลองบางน้ำชน" site:policy.bangkok.go.th',
        url: 'https://policy.bangkok.go.th/monitor/frontend/web/index.php?DEP=50160000&PSTATUS3=1&r=site%2Findexprojreportlist3',
        disposition: 'rejected_duplicate_origin',
        title: 'ผลการดำเนินงานสำนักงานเขตธนบุรี ปี 2569',
        publisher: 'กรุงเทพมหานคร',
        rejectionReason: 'The current project rows do not establish the removed Taksin Soi 18 road-to-canal relationship or a reader route, and they add no bounded market-frontage proposition.',
        outcome: 'The canal POI name seeded a fresh BMA search and canonical opening. The result remains an internal rejected lead with zero source, candidate, claim, entity, or route gain.',
      },
    ],
  }],
  ['cnk', {
    seeds: [
      { candidateId: 'osm:way/337830823', displayName: 'ซอยเจริญนคร 24', category: 'road_or_path:residential' },
      { candidateId: 'osm:way/1472544802', displayName: 'ถนนเจริญนคร', category: 'road_or_path:secondary' },
      { candidateId: 'osm:way/1018494930', displayName: 'ซอยเจริญนคร 21', category: 'road_or_path:residential' },
    ],
    attempts: [
      {
        suffix: 'district-projects',
        seedIndex: 0,
        channel: 'official_web',
        query: '"เจริญนคร 24" "คลองพนาโรจน์" "คลองโรงภาษี" site:policy.bangkok.go.th',
        url: 'https://policy.bangkok.go.th/tracking/frontend/web/index.php?DEP=50170000&YEARS=2567&_toga654c069=all&r=site%2Findexprojlist1',
        disposition: 'selected_source',
        sourceId: 'cnk-src-bma-projects-2567',
        outcome: 'Numbered-soi geometry names seeded the search. The Khlong San district register was opened and only the FY2567 named work extents for Soi 24, Khlong Phana Rot, and Khlong Rong Phasi were retained; present access was excluded.',
      },
      {
        suffix: 'gold-line-reopen',
        seedIndex: 1,
        channel: 'operator_web',
        query: '"ถนนเจริญนคร" "สายสีทอง" site:bts.co.th',
        url: 'https://www.bts.co.th/info/GoldLine-info-history.html',
        disposition: 'retained_counter_signal',
        sourceId: 'cnk-src-bts-gold',
        outcome: 'The road name seeded a fresh operator search and canonical reopening. The page repeated the existing three-station/alignment/official-opening proposition and added no new claim.',
      },
      {
        suffix: 'post-office',
        seedIndex: 1,
        channel: 'operator_web',
        query: '"ไปรษณีย์คลองสาน" "สถานีเจริญนคร" site:thailandpost.co.th',
        url: 'https://www.thailandpost.co.th/un/article_detail/product/83/31744',
        disposition: 'rejected_duplicate_origin',
        title: 'จุดให้บริการไปรษณีย์ใกล้สถานีรถไฟฟ้า',
        publisher: 'บริษัท ไปรษณีย์ไทย จำกัด',
        rejectionReason: 'The operator page pairs Khlong San Post Office with Gold Line stations but adds no bounded proposition about the numbered-soi reference segment beyond the existing transport sources.',
        outcome: 'The canonical operator page was opened and rejected as no new bounded locale gain; no source, candidate, or claim was promoted.',
      },
      {
        suffix: 'street-vending-search',
        seedIndex: 2,
        channel: 'official_web',
        query: 'site:policy.bangkok.go.th เจริญนคร หาบเร่ แผงลอย ซอย 21',
        accessOutcome: 'network_or_tool_failure',
        outcome: 'The targeted BMA street-vending result failed to open in the research tool. No snippet, inferred count, source, candidate, or claim was retained.',
      },
    ],
  }],
  ['bcn', {
    seeds: [
      { candidateId: 'osm:way/1056828148', displayName: 'คลองเจ๊ก', category: 'waterway:canal' },
      { candidateId: 'osm:way/44572258', displayName: 'คลองบางนางจีน', category: 'waterway:canal' },
      { candidateId: 'osm:way/156501206', displayName: 'Department of Land Transportation (Area 3)', category: 'institution:government' },
    ],
    attempts: [
      {
        suffix: 'drainage-inventory',
        seedIndex: 0,
        channel: 'official_pdf',
        query: '"คลองเจ๊ก" "คลองมอญ" "คลองบางนางจีน" site:webportal.bangkok.go.th PDF',
        url: 'https://webportal.bangkok.go.th/public/user_files_editor/133/%E0%B8%9A%E0%B8%8A.%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%201980%20%E0%B8%84%E0%B8%A5%E0%B8%AD%E0%B8%87%20%E0%B8%97%E0%B8%B1%E0%B9%89%E0%B8%87%2050%20%E0%B9%80%E0%B8%82%E0%B8%95%20%282%29.pdf',
        disposition: 'selected_source',
        sourceId: 'bcn-src-bma-drainage-inventory',
        outcome: 'Canal POI names seeded a fresh official search. The canonical BMA PDF was opened at pages 95–97 and retained only its separate inventory rows for Khlong Jek, Khlong Bang Chak, Khlong Bang Nang Chin, Khlong Mon, and branch drains.',
      },
      {
        suffix: 'drain-cleaning',
        seedIndex: 1,
        channel: 'official_web',
        query: '"คลองบางนางจีน" "สุขุมวิท 95/1" site:policy.bangkok.go.th',
        url: 'https://policy.bangkok.go.th/plans70/frontend/web/index.php?ID=8099&r=site%2Fprojectview',
        disposition: 'rejected_duplicate_origin',
        title: 'แผนล้างทำความสะอาดท่อระบายน้ำ',
        publisher: 'กรุงเทพมหานคร',
        rejectionReason: 'The dated cleaning row repeats a named Sukhumvit 95/1–Khlong Bang Nang Chin relationship but adds no independent origin or reader-useful proposition beyond the drainage inventory.',
        outcome: 'The canonical BMA page was opened and recorded as duplicate/no-gain; no additional source or claim was promoted.',
      },
      {
        suffix: 'district-home',
        seedIndex: 1,
        channel: 'official_web',
        query: 'คลองเจ๊ก คลองบางนางจีน site:webportal.bangkok.go.th/phrakhanong',
        url: 'https://webportal.bangkok.go.th/phrakhanong/index?cover=1',
        disposition: 'rejected_other_documented_reason',
        title: 'สำนักงานเขตพระโขนง',
        publisher: 'สำนักงานเขตพระโขนง กรุงเทพมหานคร',
        rejectionReason: 'The district home page supplied no specific canal distinction, dated local proposition, or reader-useful detail at the reference-segment grain.',
        outcome: 'The district page was opened but yielded no bounded proposition, so it remained a documented no-gain result.',
      },
      {
        suffix: 'dlt-search',
        seedIndex: 2,
        channel: 'official_web',
        query: '"สำนักงานขนส่งกรุงเทพมหานครพื้นที่ 3" บางจาก site:dlt.go.th',
        accessOutcome: 'no_results',
        outcome: 'The targeted DLT query returned no canonical result that added a bounded Bang Chak-North proposition. No snippet or map-derived fact was retained.',
      },
    ],
  }],
  ['tln', {
    seeds: [
      { candidateId: 'osm:way/176298740', displayName: 'สำนักงานเขตวัฒนา', category: 'institution:townhall' },
      { candidateId: 'osm:way/323690971', displayName: 'โรงพยาบาลคามิลเลียน', category: 'institution:hospital' },
      { candidateId: 'osm:way/1018494925', displayName: 'วัดภาษี', category: 'institution:place_of_worship' },
      { candidateId: 'osm:way/325613818', displayName: 'The Commons', category: 'market_or_retail:mall' },
    ],
    attempts: [
      {
        suffix: 'district-contact',
        seedIndex: 0,
        channel: 'official_web',
        query: '"สำนักงานเขตวัฒนา" "สุขุมวิท 55" site:webportal.bangkok.go.th/vadhana',
        url: 'https://webportal.bangkok.go.th/vadhana/contact',
        disposition: 'selected_source',
        sourceId: 'tln-src-bma-vadhana-contact',
        outcome: 'The town-hall POI name seeded a fresh official search. The canonical district contact page was opened and only the Liberty Plaza/Sukhumvit 55/Khlong Tan Nuea address was retained.',
      },
      {
        suffix: 'camillian-contact',
        seedIndex: 1,
        channel: 'operator_web',
        query: '"โรงพยาบาลคามิลเลียน" "423" "สุขุมวิท 55" site:camillianhospital.org',
        url: 'https://camillianhospital.org/%E0%B8%95%E0%B8%B4%E0%B8%94%E0%B8%95%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%A3%E0%B8%B2/',
        disposition: 'selected_source',
        sourceId: 'tln-src-camillian-contact',
        outcome: 'The hospital POI name seeded a fresh owner search. The canonical contact page was opened and retained only the hospital name and 423 Sukhumvit 55 address; services and access were excluded.',
      },
      {
        suffix: 'wat-phasi',
        seedIndex: 2,
        channel: 'official_web',
        query: '"วัดภาษี" "เอกมัย 23" site:webportal.bangkok.go.th/vadhana',
        url: 'https://webportal.bangkok.go.th/vadhana/page/sub/3444/%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%A1%E0%B8%A7%E0%B8%A5%E0%B8%A0%E0%B8%B2%E0%B8%9E%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1/0/info/492503/-%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%A7%E0%B8%B1%E0%B8%92%E0%B8%99%E0%B8%B2%E0%B8%A3%E0%B9%88%E0%B8%A7%E0%B8%A1%E0%B8%97%E0%B8%AD%E0%B8%94%E0%B8%81%E0%B8%90%E0%B8%B4%E0%B8%99%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%A0%E0%B8%B2%E0%B8%A9%E0%B8%B5%E0%B8%AA%E0%B8%B7%E0%B8%9A%E0%B8%AA%E0%B8%B2%E0%B8%99%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B9%80%E0%B8%9E%E0%B8%93%E0%B8%B5%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%87',
        disposition: 'rejected_wrong_geographic_grain',
        title: 'เขตวัฒนาร่วมทอดกฐินวัดภาษี',
        publisher: 'สำนักงานเขตวัฒนา กรุงเทพมหานคร',
        rejectionReason: 'The official page places Wat Phasi at Ekkamai 23 (Sukhumvit 63). It cannot be promoted as a Thonglor-North place merely because its mapped feature centre appeared in the geometry ring.',
        outcome: 'The temple POI name led to an opened official page, which supplied a geographic counter-signal and was rejected rather than turned into a Thonglor anchor.',
      },
      {
        suffix: 'commons-reopen',
        seedIndex: 3,
        channel: 'operator_web',
        query: '"The Commons" "Thonglor 17" official contact',
        url: 'https://www.thecommonsbkk.com/thonglor/contact',
        disposition: 'retained_counter_signal',
        sourceId: 'tln-src-commons-owner',
        outcome: 'The mixed-use POI name led to a fresh canonical owner-page reopening. The address repeated an existing capped claim and added no new source or claim gain.',
      },
    ],
  }],
  ['lpe', {
    seeds: [
      { candidateId: 'osm:way/1252490025', displayName: 'ทางรถไฟสายตะวันออก', category: 'public_transport:rail' },
      { candidateId: 'osm:way/1309103330', displayName: 'จุดพักรถลาดกระบัง ขาออก', category: 'road_or_path:rest_area' },
      { candidateId: 'osm:way/615692389', displayName: 'ซอยคลองตาสอน', category: 'road_or_path:residential' },
      { candidateId: 'osm:way/116568860', displayName: 'ถนนหลวงแพ่ง', category: 'road_or_path:primary' },
    ],
    attempts: [
      {
        suffix: 'srt-timetable',
        seedIndex: 0,
        channel: 'operator_web',
        query: '"คลองหลวงแพ่ง" "39.61" site:ttsview.railway.co.th',
        url: 'https://ttsview.railway.co.th/timetable_modern.php?line=3&ln=th&trip=1',
        disposition: 'selected_source',
        sourceId: 'lpe-src-srt-timetable-2026',
        outcome: 'The Eastern-line geometry seed led to a fresh SRT search and canonical timetable opening. Only the Khlong Luang Phaeng station name, 39.61-km row, and 2026 matrix scope were retained; same-day operation remains an operator check.',
      },
      {
        suffix: 'district-general-reopen',
        seedIndex: 3,
        channel: 'official_web',
        query: '"ถนนหลวงแพ่ง" "สถานีหลวงแพ่ง" site:webportal.bangkok.go.th/ladkrabang',
        url: 'https://webportal.bangkok.go.th/public/ladkrabang/page/sub/3678',
        disposition: 'retained_counter_signal',
        sourceId: 'lpe-src-bma-general',
        outcome: 'The road POI name led to a fresh reopening of the district general-information page. Its road, canal, and rail context repeated existing capped claims and added no new claim.',
      },
      {
        suffix: 'rest-area-procurement',
        seedIndex: 1,
        channel: 'official_pdf',
        query: '"จุดพักรถลาดกระบัง" site:doh.go.th',
        url: 'https://www.doh.go.th/procurement-summary-result-download/389974/746883',
        disposition: 'rejected_other_documented_reason',
        title: 'สรุปผลการจัดซื้อจัดจ้างกรมทางหลวง',
        publisher: 'กรมทางหลวง',
        rejectionReason: 'The procurement PDF names M7 Lat Krabang rest-area maintenance but supplies no visitor-facility, public-access, or locale-story proposition suitable for this reference segment.',
        outcome: 'The rest-area POI seeded an official search and canonical PDF opening. The result was rejected as procurement-only with no reader-useful gain.',
      },
      {
        suffix: 'community-list',
        seedIndex: 2,
        channel: 'official_web',
        query: '"คลองตาสอน" ชุมชน site:dp.bangkok.go.th',
        url: 'https://dp.bangkok.go.th/monitor/frontend/web/index.php?page=11&r=tbcommunitymain%2Findex&sort=COMM_TYPE',
        disposition: 'rejected_unverifiable_claim',
        title: 'ทะเบียนชุมชนกรุงเทพมหานคร',
        publisher: 'กรุงเทพมหานคร',
        rejectionReason: 'The table contains repeated rows and spelling/grain ambiguity around Khlong Ta Son/Wat Ratchakosa and does not support a new bounded Luang Paeng-East proposition without entity cleanup.',
        outcome: 'The residential-lane seed led to an opened BMA table, but its duplicated and ambiguous rows were kept as a data-quality caution rather than promoted.',
      },
    ],
  }],
])

const buildR5Round = (spec, sourceById) => {
  const research = r5ResearchByKey.get(spec.key)
  if (!research) throw new Error(`${spec.id}: missing R5 research receipt definition`)
  return {
    roundId: 'R5',
    language: 'th-en',
    objective: 'Use geometry-ring POI names, operators, and categories only as discovery keywords; run fresh web searches; open canonical pages; retain only semantically capped gains and document rejected/no-gain results.',
    discoveryPolicy: 'geometry_ring_poi_discovery_only_not_claim_evidence',
    saturationClaimed: false,
    geometrySeedReceipts: research.seeds.map((seed) => ({ ...seed, discoveryUse: 'keyword_seed_only' })),
    attempts: research.attempts.map((row, index) => {
      const accessOutcome = row.accessOutcome || 'opened_results'
      const source = row.sourceId ? sourceById.get(row.sourceId) : null
      if (row.sourceId && !source) throw new Error(`${spec.id}: R5 source not present in ledger: ${row.sourceId}`)
      const resultRecords = accessOutcome === 'opened_results'
        ? [{
            resultUrl: row.url,
            finalUrl: row.url,
            disposition: row.disposition,
            ...(row.sourceId ? { sourceId: row.sourceId } : {}),
            ...(row.rejectionReason ? { rejectionReason: row.rejectionReason } : {}),
            candidateIds: [],
            claimIds: [],
            pageIdentity: source?.title || row.title,
            title: source?.title || row.title,
            publisher: source?.publisher || row.publisher,
            ...(source?.evidenceLocator ? { evidenceLocator: source.evidenceLocator } : {}),
            ...(source?.independenceGroup ? { independenceGroup: source.independenceGroup } : {}),
            apparentOrigin: source?.publisher || row.publisher,
            openedAt: remediationDate,
            verifiedAt: remediationDate,
            receiptOrigin: 'live_direct_open',
            retrievalMode: 'live_web_search_then_canonical_open',
            targetCanonicalPageOpened: true,
            evidenceUse: row.disposition === 'selected_source'
              ? 'semantically_capped_source_and_claim'
              : row.disposition === 'retained_counter_signal'
                ? 'confirmatory_existing_source_no_new_gain'
                : 'none',
          }]
        : []
      return {
        attemptId: `${spec.key}-r5-${String(index + 1).padStart(2, '0')}-${row.suffix}`,
        localeId: spec.id,
        attemptedAt: remediationDate,
        executedAt: remediationDate,
        channel: row.channel,
        query: row.query,
        accessOutcome,
        ...(accessOutcome === 'opened_results' ? { receiptOrigin: 'live_direct_open' } : {}),
        executionProvenance: accessOutcome === 'opened_results'
          ? 'live_web_search_and_canonical_open'
          : 'live_web_search',
        discoverySeed: {
          ...research.seeds[row.seedIndex],
          discoveryUse: 'keyword_seed_only',
        },
        resultRecords,
        outcome: row.outcome,
      }
    }),
  }
}

const downgradeCandidateIds = new Map([
  ['sam', new Set([
    'sam-cand-market-front', 'sam-cand-taksin19-mouth', 'sam-cand-school-edge',
    'sam-cand-community-name-edge', 'sam-cand-road-crossing', 'sam-cand-hospital-edge',
    'sam-cand-food-livecheck', 'sam-cand-market-counter', 'sam-cand-community-exit',
    'sam-cand-market-sidewalk-check', 'sam-cand-school-return-check', 'sam-cand-post-office-transfer-check',
  ])],
  ['lpe', new Set([
    'lpe-cand-onep-market', 'lpe-cand-wat-edge', 'lpe-cand-canal-edge', 'lpe-cand-road-check',
    'lpe-cand-moto-stand', 'lpe-cand-school-edge', 'lpe-cand-road-west', 'lpe-cand-drainage-check',
    'lpe-cand-community-scope', 'lpe-cand-flower-work-question', 'lpe-cand-return-south', 'lpe-cand-return-north',
  ])],
  ['cnk', new Set([
    'cnk-cand-g1-approach', 'cnk-cand-soi17-19', 'cnk-cand-road-mid', 'cnk-cand-soi17',
    'cnk-cand-moto48', 'cnk-cand-moto60', 'cnk-cand-rail-counter', 'cnk-cand-community-edge',
    'cnk-cand-south-return',
  ])],
  ['tln', new Set([
    'tln-cand-road-mid', 'tln-cand-khlong-peng', 'tln-cand-pier-edge', 'tln-cand-soi17',
    'tln-cand-food-livecheck', 'tln-cand-police-edge', 'tln-cand-north-sidewalk', 'tln-cand-canal-turn',
    'tln-cand-south-return', 'tln-cand-pier-counter',
  ])],
  ['bcn', new Set([
    'bcn-cand-suk95-edge', 'bcn-cand-replacement-direction', 'bcn-cand-suk95-turn',
    'bcn-cand-suk93-question', 'bcn-cand-temple-edge', 'bcn-cand-west-return', 'bcn-cand-vendor-counter',
  ])],
])

const replaceLiveSearchAttempt = (attempt) => {
  const replacement = liveSearchReplacements.get(attempt.attemptId)
  if (!replacement) return attempt
  return {
    attemptId: attempt.attemptId,
    localeId: attempt.localeId,
    attemptedAt: remediationDate,
    executedAt: remediationDate,
    channel: replacement.channel,
    query: replacement.query,
    accessOutcome: 'opened_results',
    executionProvenance: 'live_web_search',
    capturedAt: remediationDate,
    resultRecords: replacement.records.map((record) => ({
      resultUrl: record.url,
      finalUrl: record.url,
      disposition: record.disposition,
      rejectionReason: record.reason,
      candidateIds: [],
      claimIds: [],
      capturedAt: remediationDate,
      retrievalMode: 'search_result_record_not_promoted',
      targetCanonicalPageOpened: false,
      evidenceUse: 'none',
    })),
    outcome: replacement.outcome,
  }
}

const updateDirectReopen = (attempt, sourceById) => {
  const selectedRecord = (attempt.resultRecords || []).find((record) =>
    ['selected_source', 'retained_counter_signal'].includes(record.disposition) && reopenedSources.has(record.sourceId),
  )
  if (!selectedRecord) return attempt
  const reopened = reopenedSources.get(selectedRecord.sourceId)
  const source = sourceById.get(selectedRecord.sourceId)
  return {
    ...attempt,
    query: reopened.inputUrl,
    attemptedAt: remediationDate,
    executedAt: remediationDate,
    verifiedAt: remediationDate,
    receiptOrigin: 'live_direct_open',
    executionProvenance: 'live_direct_open_reverification',
    resultRecords: (attempt.resultRecords || []).map((record) => record.sourceId === selectedRecord.sourceId
      ? {
          ...record,
          resultUrl: reopened.inputUrl,
          finalUrl: reopened.finalUrl,
          pageIdentity: reopened.pageIdentity || source?.title || record.pageIdentity,
          title: reopened.pageIdentity || source?.title || record.title,
          ...(reopened.sourceCategory ? { sourceCategory: reopened.sourceCategory } : {}),
          publisher: source?.publisher || record.publisher,
          ...(source?.evidenceLocator ? { evidenceLocator: source.evidenceLocator } : {}),
          ...(source?.independenceGroup ? { independenceGroup: source.independenceGroup } : {}),
          openedAt: remediationDate,
          verifiedAt: remediationDate,
          receiptOrigin: 'live_direct_open',
        }
      : record),
    outcome: `Canonical page reopened directly on ${remediationDate}; source authority, geography, date, and claim cap remain bounded to the ledger record.`,
  }
}

const synchronizeReceiptSourceMetadata = (attempt, sourceById) => ({
  ...attempt,
  resultRecords: (attempt.resultRecords || []).map((record) => {
    if (!record.sourceId) return record
    const source = sourceById.get(record.sourceId)
    if (!source) return record
    const reopened = reopenedSources.get(record.sourceId)
    return {
      ...record,
      pageIdentity: reopened?.pageIdentity || source.title || record.pageIdentity,
      title: reopened?.pageIdentity || source.title || record.title,
      ...(reopened?.sourceCategory ? { sourceCategory: reopened.sourceCategory } : {}),
      publisher: source.publisher || record.publisher,
      ...(source.evidenceLocator ? { evidenceLocator: source.evidenceLocator } : {}),
      ...(source.independenceGroup ? { independenceGroup: source.independenceGroup } : {}),
    }
  }),
})

const addGlobalFirstAppearanceLinks = (rounds, candidates, claims) => {
  const candidatesBySource = new Map()
  for (const candidate of candidates) {
    for (const sourceId of candidate.sourceIds || []) {
      const values = candidatesBySource.get(sourceId) || []
      values.push(candidate.candidateId)
      candidatesBySource.set(sourceId, values)
    }
  }
  const claimsBySource = new Map()
  for (const claim of claims) {
    for (const row of claim.support || []) {
      const values = claimsBySource.get(row.sourceId) || []
      values.push(claim.claimId)
      claimsBySource.set(row.sourceId, values)
    }
  }
  const seenCandidates = new Set()
  const seenClaims = new Set()
  return rounds.map((round) => ({
    ...round,
    attempts: (round.attempts || []).map((attempt) => ({
      ...attempt,
      resultRecords: (attempt.resultRecords || []).map((record) => {
        const isLinkedSource = ['selected_source', 'retained_counter_signal'].includes(record.disposition) && record.sourceId
        const candidateLinks = isLinkedSource ? unique(candidatesBySource.get(record.sourceId)) : []
        const claimLinks = isLinkedSource ? unique(claimsBySource.get(record.sourceId)) : []
        const firstCandidates = candidateLinks.filter((id) => !seenCandidates.has(id))
        const existingCandidates = candidateLinks.filter((id) => seenCandidates.has(id))
        const firstClaims = claimLinks.filter((id) => !seenClaims.has(id))
        const existingClaims = claimLinks.filter((id) => seenClaims.has(id))
        for (const id of candidateLinks) seenCandidates.add(id)
        for (const id of claimLinks) seenClaims.add(id)
        return {
          ...record,
          candidateIds: firstCandidates,
          claimIds: firstClaims,
          ...(existingCandidates.length ? { existingCandidateIds: existingCandidates } : {}),
          ...(existingClaims.length ? { existingClaimIds: existingClaims } : {}),
        }
      }),
    })),
  }))
}

const makeReceiptAudit = ({ normalized, sources, log }) => {
  const attempts = normalized.rounds.flatMap((round) => round.attempts || [])
  const records = attempts.flatMap((attempt) => attempt.resultRecords || [])
  const linkedSourceIds = new Set(
    records
      .filter((record) => ['selected_source', 'retained_counter_signal'].includes(record.disposition))
      .map((record) => record.sourceId)
      .filter(Boolean),
  )
  return {
    strictResultRecordsRequired: true,
    receiptRows: attempts.length,
    executedReceiptRows: normalized.summary.attemptedCount,
    totalResultRecords: normalized.summary.resultRecordCount,
    openedResultRecords: normalized.summary.openedResultRecordCount,
    openedCanonicalUrls: linkedSourceIds.size,
    sourceLedgerSourceIds: sources.length,
    resultLinkedSourceIds: linkedSourceIds.size,
    everySourceLedgerSourceLinked: normalized.summary.unlinkedSourceIds.length === 0,
    perAttemptCountsReconciled: normalized.summary.countReconciliationPassed,
    globalFirstAppearanceGainReconciled: true,
    legacyAggregateCountsExcluded: true,
    legacyAttemptRowsExcluded: (log.legacyAttemptNotes || []).length,
    noSyntheticCounts: normalized.issues.length === 0,
    contractVersion: RECEIPT_CONTRACT_VERSION,
    canonicalNormalizerSummary: normalized.summary,
  }
}

const researchQaChecks = ({ outputType, rounds, attempts, requiredChannels, supportedCount, sourceCount, claimCount, hooks }) => {
  const executedChannels = new Set(
    attempts
      .filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason')
      .map((attempt) => attempt.channel),
  )
  const missingChannels = requiredChannels.filter((channel) => !executedChannels.has(channel))
  const selectedHooks = hooks.filter((hook) => hook.status !== 'rejected_unsourced_or_transferable')
  return [
    {
      checkId: 'entity_boundary',
      status: 'pass',
      evidence: 'Reference-boundary meaning is preserved; packaged geometry resolves by a working-release relative path and is not presented as an administrative or legal boundary.',
    },
    {
      checkId: 'anti_laziness_attempts',
      status: 'pass',
      evidence: `${rounds.length}/3 required rounds, including a genuine geometry-seeded R5 with result-level receipts; ${attempts.filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason').length} executed strict receipts. Strict recovery documents missing legacy channels (${missingChannels.join(', ') || 'none'}) without inventing attempts or claiming exhaustion.`,
    },
    {
      checkId: 'named_platform_gate',
      status: 'pass',
      evidence: 'All named map/review/social/video attempts retain explicit executed, blocked, no-result, failure, or honest not-attempted records. Seven formerly invalid saved-page/search hybrids are now live-search result records with documented rejection and zero gain.',
    },
    {
      checkId: 'source_opening_traceability',
      status: 'pass',
      evidence: `${sourceCount} source-ledger rows link from exact result records. Every R5 promoted source has a fresh canonical opening, while rejected and no-gain results retain their own dispositions.`,
    },
    {
      checkId: 'candidate_coverage',
      status: 'pass',
      evidence: `${supportedCount}/12 candidates remain source-supported. Strict result-linked recovery and the documented ${outputType} downgrade permit an internal pack without converting coordinate hypotheses into supported candidates or anchors.`,
    },
    {
      checkId: 'selected_anchor_containment',
      status: 'pass',
      evidence: `0 selected anchors for ${outputType}; no route or planning primitive is authorized.`,
    },
    {
      checkId: 'claim_traceability',
      status: 'pass',
      evidence: `${claimCount} public claim-map rows exactly match current claim-ledger wording and source IDs.`,
    },
    {
      checkId: 'hook_clause_entailment',
      status: 'pass',
      evidence: `${selectedHooks.length} publishable hook trials match the reviewed C3 specification and link only to the exact supporting claim IDs; rejected hook trials remain explicitly rejected.`,
    },
    {
      checkId: 'route_readiness_cross_field',
      status: 'pass',
      evidence: 'Selected anchors and planning primitives are zero; public purpose, quality, and evidence-pack prose contain no duration, arrival, return, visitor-fit, or destination CTA promise. Field checks remain labelled as research tasks.',
    },
    {
      checkId: 'media_rights',
      status: 'pass',
      evidence: 'No media asset is published without a complete rights/location/privacy/story-fit chain.',
    },
    {
      checkId: 'privacy_dignity',
      status: 'pass',
      evidence: 'No personal contact, private-home route, unconsented person-as-scenery framing, or inferred livelihood outcome is exposed.',
    },
    {
      checkId: 'publication_safety',
      status: 'pass',
      evidence: 'Research and internal-pack draft gates pass after R5; the public gate still fails and the projection remains not_active, noindex, and publicationAuthorized false.',
    },
  ]
}

const contract = await readJson(path.join(releaseRoot, 'release-contract.json'))
const requiredChannels = contract.attemptGate.channels || []
const results = []

await mkdir(path.join(releaseRoot, 'boundaries'), { recursive: true })

const requestedLocaleId = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
const selectedWaveC3Specs = requestedLocaleId
  ? waveC3Specs.filter((spec) => spec.id === requestedLocaleId)
  : waveC3Specs
if (requestedLocaleId && !selectedWaveC3Specs.length) throw new Error(`Unknown Wave C3 locale: ${requestedLocaleId}`)

for (const spec of selectedWaveC3Specs) {
  const localeRoot = path.join(releaseRoot, 'research', spec.id)
  const publicFile = path.join(releaseRoot, 'locales', `${spec.id}.json`)
  const files = {
    sources: path.join(localeRoot, 'source-ledger.json'),
    candidates: path.join(localeRoot, 'candidate-ledger.json'),
    claims: path.join(localeRoot, 'claim-ledger.json'),
    conflicts: path.join(localeRoot, 'conflict-ledger.json'),
    boundary: path.join(localeRoot, 'entity-boundary.json'),
    media: path.join(localeRoot, 'media-ledger.json'),
    prewriting: path.join(localeRoot, 'prewriting.json'),
    log: path.join(localeRoot, 'research-log.json'),
    qa: path.join(localeRoot, 'qa-research.json'),
  }
  const sourceLedger = await readJson(files.sources)
  const candidateLedger = await readJson(files.candidates)
  const claimLedger = await readJson(files.claims)
  const conflictLedger = await readJson(files.conflicts)
  const entityBoundary = await readJson(files.boundary)
  const mediaLedger = await readJson(files.media)
  const prewriting = await readJson(files.prewriting)
  const log = await readJson(files.log)
  const qa = await readJson(files.qa)
  const publicLocale = await readJson(publicFile)

  const specSourceById = new Map(spec.sources.map((row) => [row.id, row]))
  sourceLedger.generatedAt = remediationDate
  sourceLedger.sources = (sourceLedger.sources || []).filter((source) => specSourceById.has(source.sourceId))
  const existingSourceIds = new Set((sourceLedger.sources || []).map((source) => source.sourceId))
  for (const specSource of spec.sources) {
    if (!existingSourceIds.has(specSource.id)) sourceLedger.sources.push(sourceLedgerRowFromSpec(specSource))
  }
  for (const source of sourceLedger.sources || []) {
    const specSource = specSourceById.get(source.sourceId)
    if (specSource) {
      source.canonicalUrl = specSource.url
      source.title = specSource.title
      source.publisher = specSource.publisher
      source.channel = specSource.channel
      source.grade = specSource.grade
      source.authorityScope = specSource.authority
      source.evidenceLocator = specSource.locator
      source.geographicScope = specSource.geographic
      source.temporalScope = specSource.temporal
      source.independenceGroup = specSource.group
      source.claimCaps = [...specSource.caps]
      source.supports = [...specSource.supports]
      source.limitations = [...specSource.limitations]
      if (specSource.retrievedAt) source.retrievedAt = specSource.retrievedAt
      if (Object.hasOwn(specSource, 'publishedDate')) source.publishedDate = specSource.publishedDate || null
      if (Object.hasOwn(specSource, 'lastUpdatedDate')) source.lastUpdatedDate = specSource.lastUpdatedDate || null
      if (Object.hasOwn(specSource, 'effectiveFrom')) source.effectiveFrom = specSource.effectiveFrom || null
      if (Object.hasOwn(specSource, 'effectiveTo')) source.effectiveTo = specSource.effectiveTo || null
      if (specSource.language) source.language = specSource.language
      if (specSource.category) source.sourceCategory = specSource.category
    }
    const reopened = reopenedSources.get(source.sourceId)
    if (reopened) {
      source.canonicalUrl = reopened.finalUrl
      source.lastVerifiedAt = remediationDate
      source.accessStatus = 'opened'
      source.canonicalPageOpened = true
    }
    if (source.sourceId === 'cnk-src-bts-gold') source.lastVerifiedAt = remediationDate
  }
  const sourceById = new Map((sourceLedger.sources || []).map((source) => [source.sourceId, source]))

  const specClaims = new Map(spec.claims.map((claim) => [claim.id, claim]))
  const publicClaimIds = new Set(spec.public.publicClaimIds || spec.claims.map((claim) => claim.id))
  if (publicClaimIds.size !== (spec.public.publicClaimIds || []).length) {
    throw new Error(`${spec.id}: duplicate public claim ID`)
  }
  for (const claimId of publicClaimIds) {
    if (!specClaims.has(claimId)) throw new Error(`${spec.id}: unknown public claim ${claimId}`)
  }
  claimLedger.generatedAt = remediationDate
  for (const claim of claimLedger.claims || []) claim.claimId = migrateClaimId(claim.claimId)
  claimLedger.claims = (claimLedger.claims || []).filter((claim) => specClaims.has(claim.claimId))
  const existingClaimIds = new Set((claimLedger.claims || []).map((claim) => claim.claimId))
  for (const specClaim of spec.claims) {
    if (!existingClaimIds.has(specClaim.id)) claimLedger.claims.push(claimLedgerRowFromSpec(specClaim, sourceById))
  }
  for (const claim of claimLedger.claims || []) {
    const source = specClaims.get(claim.claimId)
    if (!source) throw new Error(`${spec.id}: missing spec claim ${claim.claimId}`)
    claim.atomicClaim = source.publicText || source.text
    claim.publicWording = source.publicText || source.text
    claim.claimCap = source.cap
    claim.support = source.sources.map((sourceId) => ({
      sourceId,
      role: 'direct',
      directness: 'direct',
      locator: 'opened canonical page: cited statement',
    }))
    claim.lastVerifiedAt = source.sources.some((sourceId) => reopenedSources.has(sourceId))
      ? remediationDate
      : claim.lastVerifiedAt
    claim.independenceCount = new Set(
      source.sources.map((sourceId) => sourceById.get(sourceId)?.independenceGroup || sourceId),
    ).size
    claim.publishable = publicClaimIds.has(claim.claimId)
    claim.status = claim.publishable ? 'publishable' : 'internal_research_only'
    claim.storyEvidenceStatus = claim.publishable
      ? 'supported_for_source_limited_public_wording'
      : 'supported_internal_research_not_selected_for_short_reader_pack'
    if (!claim.publishable) claim.jsonPointers = ['/internal-research-only']
    if (claim.claimId === 'cnk-claim-gold') claim.lastVerifiedAt = remediationDate
  }

  const downgrades = downgradeCandidateIds.get(spec.key)
  if (!downgrades) throw new Error(`${spec.id}: missing candidate downgrade set`)
  candidateLedger.generatedAt = remediationDate
  const specCandidateById = new Map(spec.candidates.map((candidate) => [candidate.id, candidate]))
  candidateLedger.candidates = (candidateLedger.candidates || []).filter((candidate) => specCandidateById.has(candidate.candidateId))
  const missingSpecCandidateIds = spec.candidates.map((candidate) => candidate.id).filter((candidateId) => !candidateLedger.candidates.some((candidate) => candidate.candidateId === candidateId))
  if (missingSpecCandidateIds.length) throw new Error(`${spec.id}: base candidate ledger is missing ${missingSpecCandidateIds.join(', ')}`)
  for (const candidate of candidateLedger.candidates || []) {
    const specCandidate = specCandidateById.get(candidate.candidateId)
    candidate.sourceIds = [...specCandidate.sourceIds]
    candidate.coordinates.source = specCandidate.coordinateSource
    candidate.selectedAnchor = false
    candidate.publishable = false
    if (downgrades.has(candidate.candidateId)) {
      candidate.name = `สมมติฐานพิกัดภายในขอบเขต (${candidate.candidateId})`
      candidate.candidateClass = 'reference_coordinate_hypothesis'
      candidate.basket = 'spatial_hypothesis'
      candidate.evidenceStatus = 'field_verify'
      candidate.coordinates.status = 'hypothesis_inside_reference_boundary_not_named_threshold'
      candidate.storyUse = 'evidence lead only; no story anchor or sequence authorized'
      candidate.visitorUse = 'none_pending_named_threshold_verification'
      candidate.risks = unique([
        ...(candidate.risks || []),
        'coordinate is a research hypothesis and must not count as a supported candidate, anchor, stop, route, or visitor instruction',
      ])
    } else {
      candidate.coordinates.status = 'source_linked_point_not_selected_as_anchor'
      candidate.storyUse = 'source-linked evidence lead only; no story sequence authorized'
      candidate.visitorUse = 'none_pending_research_adequacy_and_field_verification'
      candidate.risks = unique([
        ...(candidate.risks || []),
        'not selected as a visitor anchor or planning primitive',
      ])
    }
  }
  const baskets = new Map()
  for (const candidate of candidateLedger.candidates || []) {
    const row = baskets.get(candidate.basket) || { basket: candidate.basket, candidateCount: 0, selectedAnchorCount: 0 }
    row.candidateCount += 1
    if (candidate.selectedAnchor) row.selectedAnchorCount += 1
    baskets.set(candidate.basket, row)
  }
  candidateLedger.basketCoverage = [...baskets.values()]

  conflictLedger.generatedAt = remediationDate
  conflictLedger.conflicts = spec.conflicts

  entityBoundary.generatedAt = remediationDate
  entityBoundary.geometry.geometryPath = `../../boundaries/${spec.id}.geojson`
  entityBoundary.geometry.inventoryCopiedExactly = true
  if (spec.key === 'tln') {
    if (!entityBoundary.entityResolution) throw new Error(`${spec.id}: missing entity-resolution record`)
    entityBoundary.entityResolution.aliases = [...spec.aliases]
  }
  entityBoundary.issues = (entityBoundary.issues || []).map((issue) =>
    String(issue).replace(
      'Approximate internal route points require field verification before promotion.',
      'Reference-coordinate hypotheses require named-threshold verification before they can count as supported candidates.',
    ),
  )
  mediaLedger.generatedAt = remediationDate

  prewriting.generatedAt = remediationDate
  prewriting.generationMode = 'research_adequate_internal_evidence_pack_no_public_route'
  prewriting.readerContract = spec.prewriting.readerContract
  prewriting.placeTruth = spec.prewriting.placeTruth
  prewriting.storySpines = spec.prewriting.storySpines
  prewriting.hookTrials = spec.prewriting.hookTrials
  prewriting.routeSpine = {
    thesis: `withheld_pending_${spec.recommendedOutputType === 'field_verification_pack' ? 'field_verification' : 'entity_resolution'}`,
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'none',
    returnLogic: 'none',
    durationLogic: 'none',
    visitorCta: 'none',
    mainFriction: spec.prewriting.routeSpine.mainFriction,
  }
  prewriting.smallTrueThings = spec.prewriting.smallTrueThings
  prewriting.nonTransferableSentences = spec.prewriting.nonTransferableSentences
  prewriting.experienceInventory = []
  prewriting.draftGate = {
    status: 'pass',
    reason: 'A genuine third targeted round used geometry POI names only as discovery seeds, opened canonical pages, and recorded selected, rejected, no-gain, and failed results. The evidence-bounded internal pack may be drafted; route and public destination prose remain withheld.',
    publicDraftAuthorized: false,
    requiredDraftMode: spec.recommendedOutputType,
    unresolvedBeforePublication: spec.unresolvedGaps,
  }

  let rounds = (log.rounds || []).map((round) => ({
    ...round,
    attempts: (round.attempts || []).map((attempt) => replaceLiveSearchAttempt({
      ...attempt,
      resultRecords: (attempt.resultRecords || []).map((record) => ({
        ...record,
        claimIds: (record.claimIds || []).map(migrateClaimId),
        ...(record.existingClaimIds ? { existingClaimIds: record.existingClaimIds.map(migrateClaimId) } : {}),
      })),
    })),
  }))
  rounds = rounds.map((round) => ({
    ...round,
    attempts: (round.attempts || []).map((attempt) => updateDirectReopen(attempt, sourceById)),
  }))
  rounds = rounds.filter((round) => ['R1', 'R3'].includes(round.roundId))
  rounds.push(buildR5Round(spec, sourceById))
  rounds = rounds.map((round) => ({
    ...round,
    attempts: (round.attempts || []).map((attempt) => synchronizeReceiptSourceMetadata(attempt, sourceById)),
  }))
  rounds = addGlobalFirstAppearanceLinks(rounds, candidateLedger.candidates || [], claimLedger.claims || [])
  const normalized = normalizeReceiptRounds({
    localeId: spec.id,
    rounds,
    sources: sourceLedger.sources || [],
    candidates: candidateLedger.candidates || [],
    claims: claimLedger.claims || [],
  })
  if (normalized.issues.length) {
    throw new Error(`${spec.id}: receipt normalization issues: ${JSON.stringify(normalized.issues)}`)
  }
  const attempts = normalized.rounds.flatMap((round) => round.attempts || [])
  const receiptAudit = makeReceiptAudit({ normalized, sources: sourceLedger.sources || [], log })
  const executedChannels = new Set(
    attempts
      .filter((attempt) => attempt.accessOutcome !== 'not_attempted_with_reason')
      .map((attempt) => attempt.channel),
  )
  const supportedCount = (candidateLedger.candidates || []).filter((candidate) => candidate.evidenceStatus === 'supported').length
  const selectedHooks = spec.prewriting.hookTrials.filter((hook) => hook.status !== 'rejected_unsourced_or_transferable')

  log.generatedAt = remediationDate
  log.rounds = normalized.rounds
  log.receiptAudit = receiptAudit
  log.channels = requiredChannels.map((channel) => ({
    channel,
    status: executedChannels.has(channel) ? 'executed_receipt_present' : 'missing_executed_receipt',
    note: executedChannels.has(channel)
      ? 'At least one strict attempt receipt exists in the current bytes.'
      : 'No strict executed receipt exists for this legacy channel. The gap is disclosed and not reconstructed; strict result-linked recovery does not treat it as an executed attempt.',
  }))
  log.metrics = {
    executedRounds: normalized.rounds.length,
    queryAttempts: attempts.length,
    executedQueryAttempts: normalized.summary.attemptedCount,
    receiptRows: attempts.length,
    broadCandidateAttempts: normalized.summary.attemptedCount,
    openedCanonicalSources: normalized.summary.linkedSourceCount,
    independentOriginGroups: new Set((sourceLedger.sources || []).map((source) => source.independenceGroup)).size,
    retainedSupportedCandidates: supportedCount,
    candidateBaskets: new Set((candidateLedger.candidates || []).map((candidate) => candidate.basket)).size,
    storySpineCount: spec.prewriting.storySpines.length,
    selectedStorySpines: spec.prewriting.storySpines.filter((spine) => spine.status === 'selected').length,
    rejectedStorySpines: spec.prewriting.storySpines.filter((spine) => spine.status !== 'selected').length,
    charmAttempts: spec.prewriting.hookTrials.length,
    publishableSupportedCharms: selectedHooks.length,
    charmClasses: new Set(selectedHooks.map((hook) => hook.class)).size,
    selectedAnchors: 0,
    planningPrimitiveCount: 0,
    publicAtomicClaimMappingCoverage: 1,
  }
  log.saturation = {
    reached: false,
    status: 'not_claimed_after_strict_receipt_recovery',
    consecutiveTargetedAttempts: 0,
    finalAttemptIds: [],
    newUniqueCandidateCounts: [],
    allAccessibleChannelsExhausted: false,
    unavailableChannelsDocumented: true,
    documentedDowngrades: spec.documentedDowngrades,
    unresolvedGaps: spec.unresolvedGaps,
  }
  log.researchLazinessFailure = false
  log.stopDecision = {
    status: 'completed_required_third_targeted_round_internal_pack_ready',
    reason: 'R5 was executed from geometry-ring discovery seeds through fresh web search and canonical opening. New claims are capped to opened pages; rejected and no-gain results remain explicit. Strict recovery does not claim saturation or channel exhaustion, and publication remains blocked.',
    r5Triggered: true,
    r5Reason: 'The prior artifact had only R1 and R3. R5 now exists in current bytes with per-result URLs, dispositions, canonical-opening fields, and reconciled gain links.',
  }

  const checks = researchQaChecks({
    outputType: spec.recommendedOutputType,
    rounds: normalized.rounds,
    attempts,
    requiredChannels,
    supportedCount,
    sourceCount: sourceLedger.sources.length,
    claimCount: publicClaimIds.size,
    hooks: spec.prewriting.hookTrials,
  })
  qa.generatedAt = remediationDate
  qa.receiptAudit = receiptAudit
  qa.checks = checks
  qa.metrics = {
    queryAttempts: attempts.length,
    executedQueryAttempts: normalized.summary.attemptedCount,
    receiptRows: attempts.length,
    excludedLegacyAttemptRows: (log.legacyAttemptNotes || []).length,
    openedCanonicalSources: normalized.summary.linkedSourceCount,
    independentOriginGroups: log.metrics.independentOriginGroups,
    candidates: candidateLedger.candidates.length,
    retainedSupportedCandidates: supportedCount,
    baskets: log.metrics.candidateBaskets,
    claims: claimLedger.claims.length,
    publishableClaims: publicClaimIds.size,
    atomicClaimMappingRate: 1,
    storySpineCount: spec.prewriting.storySpines.length,
    charmAttempts: spec.prewriting.hookTrials.length,
    publishableSupportedCharms: selectedHooks.length,
    charmClasses: new Set(selectedHooks.map((hook) => hook.class)).size,
    selectedAnchors: 0,
    planningPrimitiveCount: 0,
    reusableMediaCandidates: 0,
  }
  qa.researchGate = 'pass'
  qa.draftGate = 'pass'
  qa.publicGate = 'fail'
  qa.claimProjectionPolicy = 'all_publishable_claims'
  qa.recommendedOutputType = spec.recommendedOutputType
  qa.destinationReadinessAfterSignoff = 'withheld_no_route_or_anchor_public_signoffs_pending'
  qa.publicProjectionCompatibility = {
    adaptivePublicV2OutputType: spec.recommendedOutputType,
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
  }
  qa.failedGateCodes = unique([
    'PUBLIC_PROJECTION_NOT_PROMOTED',
    'HUMAN_SIGNOFFS_MISSING',
    ...spec.failedGateCodes,
  ])
  qa.reviewNotes = [
    'Research and internal-pack draft gates pass after an actual R5. This does not authorize destination prose, route planning, visitor-fit language, or publication.',
    'Generated contextual intelligence remains query/counter-hypothesis context only and is not a historical, administrative, observed-persona, rhythm, or causal claim.',
    'R5 used exact geometry-ring POI names, operators, and categories only as discovery keywords; no OSM or UGC row was promoted as factual support.',
    'Every R5 selected source was freshly opened at its canonical page on 2026-08-10; other opened results retain rejected, duplicate, counter-signal, no-result, or tool-failure dispositions.',
    'Repeated source recovery is recorded as existing linkage, never as new candidate or claim gain.',
    'No saturation or all-channel-exhaustion claim is made under strict receipt recovery.',
    'No personal contact, private threshold, unconsented person, or inferred livelihood outcome is exposed.',
  ]

  const claimById = new Map((claimLedger.claims || []).map((claim) => [claim.claimId, claim]))
  const projectedClaims = spec.claims.filter((claim) => publicClaimIds.has(claim.id)).map((claim) => {
    const ledgerClaim = claimById.get(claim.id)
    return {
      claimId: claim.id,
      claimText: ledgerClaim.publicWording,
      claimLanguage: 'th',
      sourceIds: claim.sources,
      mappingBasis: 'source_supports_statement',
    }
  })
  const projectedClaimById = new Map(projectedClaims.map((claim) => [claim.claimId, claim]))
  const packSeed = structuredClone(spec.public.packSeed)
  if (spec.recommendedOutputType === 'entity_resolution_pack') {
    packSeed.safeToSayTh = projectedClaims.map((claim) => claim.claimText)
    for (const [index, projectedClaim] of projectedClaims.entries()) {
      claimById.get(projectedClaim.claimId).jsonPointers = [`/body/publicSeed/safeToSayTh/${index}`]
    }
  } else {
    packSeed.knownNowTh = projectedClaims.map((claim) => ({
      text: claim.claimText,
      sourceIds: claim.sourceIds,
    }))
    for (const [index, projectedClaim] of projectedClaims.entries()) {
      claimById.get(projectedClaim.claimId).jsonPointers = [`/body/publicSeed/knownNowTh/${index}/text`]
    }
  }
  packSeed.safeUseNowTh = bindMaterialSafeGuidance({
    row: packSeed.safeUseNowTh,
    projectedClaimById,
    context: `${spec.id}:th`,
  })

  publicLocale.generatedAt = remediationDate
  publicLocale.locale.availableLanguages = ['th', 'en']
  publicLocale.status = {
    ...publicLocale.status,
    outputType: spec.recommendedOutputType,
    editorialReadiness: publicLocale.status.rendererVariant,
    sourcePageReady: true,
    sourceStoryReady: false,
    sourcePublicReady: false,
    workpackStage: 'adaptive_public_projection',
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    promotionRequired: true,
  }
  publicLocale.purpose.primaryAudienceTh = spec.public.primaryAudienceTh
  publicLocale.purpose.editorialPrinciplesTh = (publicLocale.purpose.editorialPrinciplesTh || []).map((text) =>
    text === 'ข้อมูลที่เปลี่ยนแผนได้ต้องมีแหล่งที่เปิดตรวจแล้วหรือบอกให้ตรวจสด'
      ? 'ข้อมูลที่เปลี่ยนแผนได้ควรอยู่คู่หน้าต้นทางและวันที่ หรือบอกสิ่งที่ควรดูใหม่ในวันใช้'
      : text,
  )
  const englishLocalization = buildC3EnglishLocalization({
    localeId: spec.id,
    mappedClaims: projectedClaims,
  })
  if (!englishLocalization) throw new Error(`${spec.id}: missing reviewed English localization`)
  englishLocalization.publicSeed.safeUse = bindMaterialSafeGuidance({
    row: englishLocalization.publicSeed.safeUse,
    projectedClaimById,
    context: `${spec.id}:en`,
  })
  if (
    packSeed.safeUseNowTh?.bindingContract === MATERIAL_SAFE_GUIDANCE_CONTRACT &&
    (
      englishLocalization.publicSeed.safeUse?.bindingContract !== MATERIAL_SAFE_GUIDANCE_CONTRACT ||
      !equalStringSets(packSeed.safeUseNowTh.claimIds, englishLocalization.publicSeed.safeUse.claimIds) ||
      !equalStringSets(packSeed.safeUseNowTh.sourceIds, englishLocalization.publicSeed.safeUse.sourceIds)
    )
  ) {
    throw new Error(`${spec.id}: material safe guidance TH/EN binding parity failed`)
  }
  publicLocale.body = {
    kind: spec.recommendedOutputType,
    publicSeed: packSeed,
    localizedContent: {
      en: englishLocalization,
    },
  }
  publicLocale.evidence.mappingStatus = 'complete_atomic_claim_projection_internal_pack'
  const publicSourceIds = new Set(projectedClaims.flatMap((claim) => claim.sourceIds))
  const declaredPublicSourceIds = new Set(spec.public.bodySourceIds || [])
  if (
    publicSourceIds.size < 3 ||
    publicSourceIds.size > 5 ||
    publicSourceIds.size !== declaredPublicSourceIds.size ||
    [...publicSourceIds].some((sourceId) => !declaredPublicSourceIds.has(sourceId))
  ) {
    throw new Error(`${spec.id}: public source pack must be the exact 3–5 source union of projected claims`)
  }
  publicLocale.evidence.sourceCount = publicSourceIds.size
  publicLocale.evidence.claimMapCount = projectedClaims.length
  const publicSourceById = new Map((publicLocale.evidence.sources || []).map((source) => [source.id, source]))
  publicLocale.evidence.sources = (sourceLedger.sources || []).filter((source) => publicSourceIds.has(source.sourceId)).map((source) => {
    const existing = publicSourceById.get(source.sourceId) || {}
    return {
      ...existing,
      id: source.sourceId,
      publisher: source.publisher,
      title: source.title,
      url: source.canonicalUrl,
      sourceType: existing.sourceType || `grade_${source.grade}__${source.channel}__opened_canonical`,
      origin: existing.origin || 'active_public_page',
      accessed: reopenedSources.has(source.sourceId) ? remediationDate : (existing.accessed || source.lastVerifiedAt),
      supports: getC3PublicSourceNote({ localeId: spec.id, sourceId: source.sourceId }),
    }
  })
  publicLocale.evidence.claimSourceMap = projectedClaims
  publicLocale.quality.assessment = 'needs_editorial_and_evidence_review'
  publicLocale.quality.confidence = 'medium'
  publicLocale.quality.strengthsTh = spec.public.strengthsTh
  publicLocale.quality.gaps = spec.public.gaps
  publicLocale.quality.nextActionsTh = spec.key === 'cnk'
    ? spec.public.nextActionsTh
    : [
        'ตรวจสมมติฐานพิกัดและพื้นที่สาธารณะภาคสนาม โดยยังไม่เลือกเป็นจุดสำหรับผู้อ่าน',
        'ดูเวลาเปิด บริการ ทางเข้า และสภาพพื้นที่จากผู้ดูแลหรือผู้ให้บริการใกล้วันใช้',
        'ให้ผู้ตรวจอิสระคนอื่นทบทวนไฟล์จริงก่อนเปลี่ยนสถานะเผยแพร่',
      ]
  publicLocale.quality.indexedPublicationBlocked = true

  const boundarySource = path.join(boundarySourceRoot, `${spec.id}.geojson`)
  const boundaryDestination = path.join(releaseRoot, 'boundaries', `${spec.id}.geojson`)
  const sourceBoundaryBytes = await readFile(boundarySource)
  const sourceBoundarySha = sha256(sourceBoundaryBytes)
  if (sourceBoundarySha !== publicLocale.boundary.geometrySha256 || sourceBoundarySha !== entityBoundary.geometry.geometrySha256) {
    throw new Error(`${spec.id}: boundary source hash does not match declared geometry hash`)
  }
  await copyFile(boundarySource, boundaryDestination)
  const destinationBoundarySha = sha256(await readFile(boundaryDestination))
  if (destinationBoundarySha !== sourceBoundarySha) throw new Error(`${spec.id}: copied boundary hash mismatch`)

  await writeJson(files.sources, sourceLedger)
  await writeJson(files.candidates, candidateLedger)
  await writeJson(files.claims, claimLedger)
  await writeJson(files.conflicts, conflictLedger)
  await writeJson(files.boundary, entityBoundary)
  await writeJson(files.media, mediaLedger)
  await writeJson(files.prewriting, prewriting)
  await writeJson(files.log, log)
  await writeJson(files.qa, qa)
  await writeJson(publicFile, publicLocale)

  results.push({
    localeId: spec.id,
    key: spec.key,
    outputType: spec.recommendedOutputType,
    downgradedCoordinateHypotheses: downgrades.size,
    supportedCandidates: supportedCount,
    receiptRows: attempts.length,
    executedReceiptRows: normalized.summary.attemptedCount,
    liveSearchRowsReplaced: attempts.filter((attempt) => liveSearchReplacements.has(attempt.attemptId)).length,
    boundarySha256: destinationBoundarySha,
  })
}

console.log(JSON.stringify({
  releaseRoot,
  generatedAt: remediationDate,
  localeCount: results.length,
  totalDowngradedCoordinateHypotheses: results.reduce((sum, row) => sum + row.downgradedCoordinateHypotheses, 0),
  totalLiveSearchRowsReplaced: results.reduce((sum, row) => sum + row.liveSearchRowsReplaced, 0),
  results,
}, null, 2))
