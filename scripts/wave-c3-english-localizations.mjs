// Human-authored English localizations for the exact Wave C3 evidence-pack
// claims. The builder refuses claim-ID drift and always copies source IDs from
// the Thai claim projection, so English cannot silently gain a new assertion or
// lose an adjacent citation.

const entity = (key, thai, variants, sourceIds = []) => Object.freeze({
  key,
  thai,
  variants: Object.freeze(variants),
  sourceIds: Object.freeze(sourceIds),
})

// This inventory is intentionally source-bounded. Dataset labels are the only
// rows without source IDs; every other Thai original is present in the cited
// C3 source/Thai claim material. The formatter applies the convention per
// independent reader surface, rather than treating one occurrence elsewhere in
// the document as sufficient.
export const c3EnglishNamedEntityInventory = Object.freeze({
  '37f960ba-c331-43c9-b1c6-0a83e71de852': Object.freeze([
    entity('sam_dataset_label', 'สำเหร่', ['Sam Ray']),
    entity('sam_thon_buri_district_office', 'สำนักงานเขตธนบุรี', ['Thon Buri District Office'], ['sam-src-bma-communities']),
    entity('sam_thon_buri_district', 'เขตธนบุรี', ['Thon Buri District', 'Thon Buri district'], ['sam-src-bma-khwaeng']),
    entity('sam_named_community', 'ชุมชนหลังไปรษณีย์สำเหร่', ['Community behind Samre Post Office'], ['sam-src-bma-communities']),
    entity('sam_post_office', 'ไปรษณีย์สำเหร่', ['Samre Post Office'], ['sam-src-thailandpost-stations']),
    entity('sam_taksin_soi_19', 'ซอยตากสิน 19', ['Taksin Soi 19', 'Soi 19'], ['sam-src-school']),
    entity('sam_market', 'ตลาดสำเหร่', ['Samre Market'], ['sam-src-citylaw']),
    entity('sam_pho_nimit_station', 'สถานีโพธิ์นิมิตร', ['Pho Nimit station'], ['sam-src-thailandpost-stations']),
  ]),
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': Object.freeze([
    entity('lpe_dataset_label', 'หลวงแพ่ง-ตะวันออก', ['Luang Paeng-East']),
    entity('lpe_lat_krabang_district', 'เขตลาดกระบัง', ['Lat Krabang District'], ['lpe-src-bma-general', 'lpe-src-bma-road']),
    entity('lpe_road', 'ถนนหลวงแพ่ง', ['Luang Paeng Road', 'Luang Phaeng Road'], ['lpe-src-bma-general', 'lpe-src-bma-road']),
    entity('lpe_canal', 'คลองหลวงแพ่ง', ['Khlong Luang Paeng', 'Khlong Luang Phaeng'], ['lpe-src-bma-general', 'lpe-src-onep-community']),
    entity('lpe_onep_community', 'ชุมชนตลาดหลวงแพ่ง', ['Luang Paeng Market Community', 'Luang Phaeng Market Community'], ['lpe-src-onep-community']),
    entity('lpe_onep_category', 'ย่านชุมชนเก่า', ['old-community area', 'old-community category'], ['lpe-src-onep-community']),
    entity('lpe_chachoengsao', 'ฉะเชิงเทรา', ['Chachoengsao'], ['lpe-src-onep-community']),
    entity('lpe_khum_thong', 'คุ้มทอง', ['Khum Thong'], ['lpe-src-onep-community']),
    entity('lpe_bangkok', 'กรุงเทพมหานคร', ['Bangkok'], ['lpe-src-onep-community']),
    entity('lpe_wat_ratchakosa', 'วัดราชโกษา', ['Wat Ratchakosa'], ['lpe-src-bma-road', 'lpe-src-bma-moto']),
    entity('lpe_khlong_prawet_burirom', 'คลองประเวศบุรีรมย์', ['Khlong Prawet Burirom'], ['lpe-src-bma-road']),
    entity('lpe_station', 'สถานีคลองหลวงแพ่ง', ['Khlong Luang Phaeng station'], ['lpe-src-srt-timetable-2026']),
  ]),
  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': Object.freeze([
    entity('cnk_dataset_label', 'เจริญนคร', ['Charoen Nakorn']),
    entity('cnk_gold_line', 'รถไฟฟ้าสายสีทอง', ['Gold Line'], ['cnk-src-bts-gold']),
    entity('cnk_road', 'ถนนเจริญนคร', ['Charoen Nakhon Road'], ['cnk-src-bts-gold', 'cnk-src-senafest']),
    entity('cnk_waiting_place_48', 'เจริญนคร 48', ['Charoen Nakhon 48'], ['cnk-src-bma-moto']),
    entity('cnk_waiting_place_60', 'เจริญนคร 60', ['Charoen Nakhon 60'], ['cnk-src-bma-moto']),
    entity('cnk_soi_48', 'ซอยเจริญนคร 48', ['Charoen Nakhon Soi 48', 'Soi 48'], ['cnk-src-bma-soi48']),
    entity('cnk_soi_46', 'ซอยเจริญนคร 46', ['Charoen Nakhon Soi 46'], ['cnk-src-bma-projects-2567']),
    entity('cnk_soi_24', 'ซอยเจริญนคร 24', ['Charoen Nakhon Soi 24'], ['cnk-src-bma-projects-2567']),
    entity('cnk_17_19', 'เจริญนคร 17/19', ['Charoen Nakhon 17/19', 'Soi 17/19'], ['cnk-src-wongnai-fivebai']),
    entity('cnk_khlong_san_district', 'เขตคลองสาน', ['Khlong San District', 'Khlong San district'], ['cnk-src-bma-projects-2567']),
    entity('cnk_khlong_phana_rot', 'คลองพนาโรจน์', ['Khlong Phana Rot'], ['cnk-src-bma-projects-2567']),
    entity('cnk_chao_phraya', 'แม่น้ำเจ้าพระยา', ['Chao Phraya River', 'Chao Phraya'], ['cnk-src-bma-projects-2567']),
    entity('cnk_khlong_rong_phasi', 'คลองโรงภาษี', ['Khlong Rong Phasi'], ['cnk-src-bma-projects-2567']),
    entity('cnk_five_bai_thao', 'ร้าน 5 ใบเถา', ['5 Bai Thao restaurant', '5 Bai Thao'], ['cnk-src-wongnai-fivebai']),
    entity('cnk_charoen_nakhon', 'เจริญนคร', ['Charoen Nakhon'], ['cnk-src-bts-gold', 'cnk-src-bma-moto', 'cnk-src-bma-soi48', 'cnk-src-senafest', 'cnk-src-bma-projects-2567']),
  ]),
  '98065b89-db7e-44fd-b75c-cefa03132ce0': Object.freeze([
    entity('tln_dataset_label', 'ทองหล่อ-เหนือ', ['Thonglor-North']),
    entity('tln_watthana_district', 'เขตวัฒนา', ['Watthana District'], ['tln-src-bma-road']),
    entity('tln_sukhumvit_55', 'ถนนสุขุมวิท 55', ['Sukhumvit 55'], ['tln-src-bma-road']),
    entity('tln_sukhumvit_soi_55', 'ซอยสุขุมวิท 55', ['Sukhumvit Soi 55'], ['tln-src-marine-pier']),
    entity('tln_thong_lo_soi', 'ซอยทองหล่อ', ['Thong Lo Soi'], ['tln-src-marine-pier']),
    entity('tln_sukhumvit_road', 'ถนนสุขุมวิท', ['Sukhumvit Road'], ['tln-src-bma-road']),
    entity('tln_khlong_saen_saep', 'คลองแสนแสบ', ['Khlong Saen Saep'], ['tln-src-bma-road', 'tln-src-marine-pier']),
    entity('tln_pocket_park', 'สวน Vadhana Pocket Park ซอยทองหล่อ 10', ['Vadhana Pocket Park'], ['tln-src-bma-park']),
    entity('tln_soi_10', 'ซอยทองหล่อ 10', ['Thonglor Soi 10', 'Soi 10'], ['tln-src-bma-park']),
    entity('tln_soi_17', 'ซอยทองหล่อ 17', ['Thonglor Soi 17', 'Soi 17'], ['tln-src-commons-owner']),
    entity('tln_khlong_peng', 'คลองเป้ง', ['Khlong Peng'], ['tln-src-thaipbs-khlong']),
    entity('tln_thonglor_ekkamai', 'ทองหล่อ–เอกมัย', ['Thonglor–Ekkamai'], ['tln-src-thaipbs-khlong']),
    entity('tln_pier', 'ท่าซอยทองหล่อ', ['Thong Lo Soi pier'], ['tln-src-marine-pier']),
  ]),
  '86bbb764-f003-421a-8038-318c626f8da9': Object.freeze([
    entity('bcn_dataset_label', 'บางจาก-เหนือ', ['Bang Chak-North']),
    entity('bcn_station_e10', 'BTS บางจาก E10', ['BTS Bang Chak E10'], ['bcn-src-bma-station']),
    entity('bcn_station', 'BTS บางจาก', ['BTS Bang Chak'], ['bcn-src-bma-station']),
    entity('bcn_bang_chak', 'บางจาก', ['Bang Chak'], ['bcn-src-bma-station', 'bcn-src-onab-temple']),
    entity('bcn_sukhumvit_95', 'สุขุมวิท 95', ['Sukhumvit 95'], ['bcn-src-bma-vendors', 'bcn-src-greener-shop']),
    entity('bcn_sukhumvit_93', 'สุขุมวิท 93', ['Sukhumvit 93'], ['bcn-src-onab-temple']),
    entity('bcn_replacement_market', 'ตลาดสุขุมวิท 93 ซอยสุขุมวิท 93 (พึ่งมี 17)', ['Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17)'], ['bcn-src-bma-vendors']),
    entity('bcn_temple', 'วัดราษฎร์ศรัทธาธรรม', ['Wat Rat Satthatham'], ['bcn-src-bma-vendors', 'bcn-src-onab-temple']),
    entity('bcn_named_shop', 'ก๋วยเตี๋ยวเป็ดย่าง ข้าวหมูแดง บางจาก', ['roast-duck-noodle and red-pork-rice shop'], ['bcn-src-greener-shop']),
    entity('bcn_khlong_bang_chak_phra_khanong', 'คลองบางจาก (พระโขนง)', ['Khlong Bang Chak (Phra Khanong)'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_mon_phra_khanong', 'คลองมอญ (พระโขนง)', ['Khlong Mon (Phra Khanong)'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_mon_jek', 'คลองมอญ–คลองเจ๊ก', ['Khlong Mon–Khlong Jek'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_jek', 'คลองเจ๊ก', ['Khlong Jek'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_bang_chak', 'คลองบางจาก', ['Khlong Bang Chak'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_bang_nang_chin', 'คลองบางนางจีน', ['Khlong Bang Nang Chin'], ['bcn-src-bma-drainage-inventory']),
    entity('bcn_khlong_mon', 'คลองมอญ', ['Khlong Mon'], ['bcn-src-bma-drainage-inventory']),
  ]),
})

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
const entityFormatters = new Map(Object.entries(c3EnglishNamedEntityInventory).map(([localeId, inventory]) => {
  const byVariant = new Map()
  for (const row of inventory) {
    for (const variant of row.variants) {
      if (byVariant.has(variant)) throw new Error(`Duplicate C3 English entity variant: ${localeId}:${variant}`)
      byVariant.set(variant, row)
    }
  }
  const matcher = new RegExp([...byVariant.keys()].sort((left, right) => right.length - left.length).map(escapeRegExp).join('|'), 'gu')
  return [localeId, { byVariant, matcher }]
}))

export function addC3ThaiOriginals(localeId, text) {
  if (typeof text !== 'string' || !text) return text
  const formatter = entityFormatters.get(localeId)
  if (!formatter) return text
  const seen = new Set()
  return text.replace(formatter.matcher, (match, offset, sourceText) => {
    const row = formatter.byVariant.get(match)
    if (!row || seen.has(row.key)) return match
    seen.add(row.key)
    const suffix = ` (${row.thai})`
    return sourceText.slice(offset + match.length).startsWith(suffix) ? match : `${match}${suffix}`
  })
}

const annotateTextValues = (localeId, value) => {
  if (typeof value === 'string') return addC3ThaiOriginals(localeId, value)
  if (Array.isArray(value)) return value.map((item) => annotateTextValues(localeId, item))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, annotateTextValues(localeId, item)]))
  }
  return value
}

const entries = {
  '37f960ba-c331-43c9-b1c6-0a83e71de852': {
    claims: {
      'sam-claim-khwaeng': 'CityWiki stores Sam Ray as this page’s dataset label. The BMA list records สำเหร่ as a khwaeng under Thon Buri District. This page uses a reference area limited to the named market area, Taksin Road and Taksin Soi 19; it does not use that area as the legal subdistrict boundary.',
      'sam-claim-community': 'The Thon Buri District Office lists “Community behind Samre Post Office” as a distinct community name, so the wider area bearing the Thai name สำเหร่ should not be collapsed into a single community.',
      'sam-claim-market-2023-plan-status': 'A City Law Department article dated 25 January 2023 names “both sides of the Samre Market area” in the phase-one trading-area list and reports that the Samre and Dao Khanong market locations could not proceed then because MRTA had designated them for Purple Line construction. The article describes the named area and plan status on that date; it does not describe present market, construction, trading, pavement or route conditions.',
      'sam-claim-school': 'The district school list places Ruedee Sueksa School in Taksin Soi 19, Samre subdistrict.',
      'sam-claim-ugc': 'A Wongnai page uses the name Nai Yong Chao Kao Samre and contains one dated user report. Recheck the storefront, hours and quality, and do not treat one report as the voice of the whole area.',
      'sam-claim-post-office-station': 'Thailand Post pairs Samre Post Office with Pho Nimit station Exit 4 on its rail-adjacent service-point page; check opening hours, crossings and the onward connection on the day.',
    },
    pack: {
      label: {
        text: 'CityWiki stores Sam Ray as this page’s dataset label. The BMA list records สำเหร่ as a khwaeng under Thon Buri District. This page uses a reference area limited to the named market area, Taksin Road and Taksin Soi 19; it does not use that area as the legal subdistrict boundary.',
        claimIds: ['sam-claim-khwaeng'],
      },
      reason: {
        text: 'The BMA list records the Thai name สำเหร่ for a khwaeng. A district list separately names “Community behind Samre Post Office”; a 25 January 2023 municipal report names both sides of the Samre Market area and describes the plan status on that date without describing present conditions; and Thailand Post uses the Samre Post Office name. Saying which one this page means keeps one name from swallowing places at different scales.',
        claimIds: ['sam-claim-khwaeng', 'sam-claim-community', 'sam-claim-market-2023-plan-status', 'sam-claim-post-office-station'],
      },
      knownTitle: 'What can be said safely now',
      questionTitle: 'Questions that must be resolved',
      safeTitle: 'Safe use now',
      questions: [
        'Which name and Latin spelling do people around the market use, where does that area begin and end, and how does it differ from the official subdistrict?',
        'At what times are the market entrance, crossings and pavement frontage usable?',
        'Which edges near the school or homes should not be used as through-routes or photography points?',
        'Which shops and stalls can their owners confirm as open close to the intended visit date?',
      ],
      nextAction: 'Ask local people to review the name, spelling and reference extent, then inspect the market frontage and Taksin Soi 19 at two times. Record crossings, public-space edges and places that should not be entered. Offer a public place guide only if those questions are resolved; otherwise keep this page unpublished.',
    },
    review: {
      scopeNote: 'This edition separates the dataset title from official and locally used place names. It does not yet offer a route or recommend a visit.',
      strengths: [
        'It distinguishes the subdistrict, the market area named in the 2023 report, the post office and the named community rather than treating them as one place.',
        'Official records support the exact dated Samre Market-area plan-status wording, school location and post-office/station pairing.',
        'Map points without an opened place page are not presented as places to visit.',
      ],
      gaps: [
        { code: 'field_access', severity: 'high', status: 'open', description: 'Public surfaces, crossings and usable edges have not been checked in person.', risk: 'A reader could misunderstand current access conditions.', neededEvidence: 'Inspect at two times and record surfaces, widths, crossings and public-space edges.' },
        { code: 'market_live_state', severity: 'high', status: 'open', description: 'Shop and stall activity can change.', risk: 'A reader could expect a business based on an old record.', neededEvidence: 'Check operators and the market frontage close to the intended date.' },
        { code: 'community_safeguarding', severity: 'medium', status: 'open', description: 'Local and school-adjacent safeguarding has not been reviewed.', risk: 'A future account could cross private or sensitive boundaries.', neededEvidence: 'Ask local people and relevant stewards to review the respectful limits.' },
      ],
    },
  },

  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': {
    claims: {
      'lpe-claim-area-scope': 'CityWiki uses Luang Paeng-East only as the reference label for the stretch defined on this page; it does not use the label as an official subdistrict, community or boundary. The district page describes Luang Paeng Road and canal, while the ONEP register names Luang Paeng Market Community and separately classifies it as an old-community area at a different geographic extent.',
      'lpe-claim-road-network': 'The general information page for Lat Krabang District identifies Luang Paeng Road and Khlong Luang Paeng as parts of the district’s road-and-canal network; check present travel conditions on site and with operators.',
      'lpe-claim-cross-border': 'ONEP’s cultural-environment register names Luang Paeng Market Community, classifies it as an old-community area, and describes its area as spanning the Chachoengsao side of Khlong Luang Paeng and the Khum Thong side in Bangkok, so the reference jurisdiction must be stated each time.',
      'lpe-claim-road-canal-wat': 'A Lat Krabang District road-improvement page names Wat Ratchakosa in the work section linking Luang Paeng Road with Khlong Prawet Burirom.',
      'lpe-claim-2024-works': 'A 2567 (2024) project cites road surface, pavement, drainage and flooding problems as reasons for improvement work; read today’s condition separately from that dated work list.',
      'lpe-claim-onep-detail': 'ONEP records rows of timber houses and dried-flower work as details of Luang Paeng Market Community, which it classifies as an old-community area. Ask current stewards about any activity without entering homes or work areas.',
      'lpe-claim-moto': 'A March 2568 (2025) motorcycle-taxi list names a Wat Ratchakosa stand; check vehicles, fares, the queue point and service on the day.',
      'lpe-claim-community-scope': 'The SAC community page describes an area broader than this page’s reference area. This page speaks only for the stated reference stretch, not the whole community.',
      'lpe-claim-srt-station': 'The State Railway of Thailand’s 2026 Eastern-line matrix lists Khlong Luang Phaeng station at kilometre 39.61. Times and train patterns can change, so check the operator’s timetable again for the day of travel.',
    },
    pack: {
      label: null,
      reason: null,
      knownTitle: 'What is known now',
      questionTitle: 'What must be checked in the field',
      safeTitle: 'Safe use now',
      questions: [
        'Establish which stretches lie on the Bangkok side and which points are context from the broader ONEP community record.',
        'Inspect the road, pavement, crossings and standing water after rain while ordinary traffic is using the road.',
        'Check the public entrances to the temple, market and canal edge without treating homes or work areas as through-routes.',
        'Confirm motorcycle-taxi service, queue location, fare and operating period from current sources.',
      ],
      safeUse: {
        text: 'Keep the ONEP market point, temple point and dated motorcycle-taxi stand in their separate geographic contexts. Do not combine them into a circuit until public access and current conditions have been checked.',
        claimIds: ['lpe-claim-cross-border', 'lpe-claim-road-canal-wat', 'lpe-claim-moto'],
        sourceIds: ['lpe-src-onep-community', 'lpe-src-bma-road', 'lpe-src-bma-moto'],
        evidenceStatus: 'editorial_guidance_from_bound_claims',
        bindingContract: 'material_safe_guidance_v1',
      },
      nextAction: 'Inspect only public space after rain, then ask people who know both the Bangkok and Chachoengsao sides to review the names, seam and respectful distance before suggesting any visit.',
    },
    review: {
      scopeNote: 'This edition separates several overlapping place names and jurisdictions. It does not yet connect the road, canal, temple or transport records into a visit.',
      strengths: [
        'It puts the Bangkok–Chachoengsao geographic seam before any place suggestion.',
        'Official sources establish the road, canal, named ONEP community, old-community classification and improvement-work context.',
        'Dated transport and craft records are not presented as current services or visitor access.',
      ],
      gaps: [
        { code: 'road_field_audit', severity: 'high', status: 'open', description: 'Road, pavement and standing-water conditions have not been checked in person.', risk: 'A completed project record may not describe present conditions.', neededEvidence: 'Inspect after rain and while ordinary traffic is active.' },
        { code: 'last_mile', severity: 'high', status: 'open', description: 'The motorcycle-taxi queue, fare and current service are unconfirmed.', risk: 'A dated list could be mistaken for a service promise.', neededEvidence: 'Confirm the operator, queue location, fare and operating period from current sources.' },
        { code: 'community_scope', severity: 'medium', status: 'open', description: 'The source geographies do not share one boundary.', risk: 'A future account could speak for a wider community than these source geographies cover.', neededEvidence: 'Ask people familiar with both provincial sides to review the name and extent.' },
      ],
    },
  },

  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': {
    claims: {
      'cnk-claim-gold': 'BTS says the Gold Line has three stations along Charoen Nakhon Road and had its official opening ceremony on 16 January 2564 (2021). The page does not give the first passenger-service date; use the operator for the timetable and service on the day.',
      'cnk-claim-change': 'Thai PBS describes the Khlong San–Charoen Nakhon area through a shift from orchards and residences to layers of road, rail, condominiums and shopping centres. This is dated programme context, not a substitute for the experiences of every group.',
      'cnk-claim-moto': 'A December 2567 (2024) motorcycle-taxi waiting-place table has two separate rows named Charoen Nakhon 48 and Charoen Nakhon 60. Check today’s queue locations, vehicles, fares and service separately.',
      'cnk-claim-soi48': 'The district office has a dated news page about improvement work in Charoen Nakhon Soi 48.',
      'cnk-claim-food-ugc': 'One review from 2568 (2025) reports that the 5 Bai Thao restaurant moved to the Charoen Nakhon 17/19 area. It is a dated merchant signal and requires owner confirmation before any recommendation.',
      'cnk-claim-senafest': 'Sena Fest’s owner page identifies its location on Charoen Nakhon Road; individual shop hours and operations must be checked with their operators.',
      'cnk-claim-road-not-whole': 'CityWiki uses Charoen Nakorn only for the stretch with numbered sois and interchange points described on this page; it does not use the name for the whole road or all of Khlong San district.',
      'cnk-claim-canal-projects': 'The 2567 (2024) project list for Khlong San District names Khlong Phana Rot from Charoen Nakhon Road to the Chao Phraya River and Khlong Rong Phasi from Charoen Nakhon Soi 46 to the river. These two dated work extents do not describe today’s waterside access.',
    },
    pack: {
      label: {
        text: 'CityWiki uses Charoen Nakorn only for the road stretch around the Gold Line approach, Sena Fest and Soi 48; it does not use the name for the whole road or all of Khlong San district.',
        claimIds: ['cnk-claim-road-not-whole'],
      },
      reason: {
        text: 'The source pages describe different units: a three-station rail line, two separately named dated motorcycle-taxi waiting-place rows—Charoen Nakhon 48 and Charoen Nakhon 60—Sena Fest’s address, and canal-work sections starting from different sois. Naming the soi or interchange reduces the chance of sending a reader to the wrong stretch.',
        claimIds: ['cnk-claim-gold', 'cnk-claim-moto', 'cnk-claim-senafest', 'cnk-claim-canal-projects'],
      },
      knownTitle: 'What can be said safely now',
      questionTitle: 'Questions that must be resolved',
      safeTitle: 'Safe use now',
      questions: [
        'What name should this stretch of road use so it is not confused with the whole of Charoen Nakhon Road?',
        'Which G1 exit, if any, is suitable for this reference area, and is the public connection to Sena Fest and Soi 48 continuous?',
        'Is 5 Bai Thao in the Charoen Nakhon 17/19 area, and does the owner confirm that it is operating?',
        'Which temple and community edges should remain context rather than stops?',
      ],
      nextAction: 'Ask local people what they call this stretch, check each dated item separately, and ask the business owner about the reported Soi 17/19 location before suggesting any place to go or any walking sequence.',
    },
    review: {
      scopeNote: 'This edition separates a short road stretch from the whole of Charoen Nakhon Road and Khlong San district. It does not yet offer a route or confirm same-day transport and business status.',
      strengths: [
        'It uses numbered sois and dated civic records to avoid reducing the area to one shopping centre.',
        'Rail history, interchange records, street work and a reported business move remain separate, dated facts.',
        'No business, temple edge or transport point is recommended as a stop.',
      ],
      gaps: [
        { code: 'rail_last_mile', severity: 'high', status: 'open', description: 'Current rail service, the relevant G1 exit and motorcycle-taxi queues are unconfirmed.', risk: 'A reader could be sent to an unsuitable exit or an inactive interchange point.', neededEvidence: 'Confirm current operator information and inspect the public approach.' },
        { code: 'walkability', severity: 'high', status: 'open', description: 'Surfaces, crossings and ramps have not been checked along the stated stretch.', risk: 'Some readers may find the connection discontinuous or unsafe.', neededEvidence: 'Inspect pavements, crossings, ramps, shade and wet-weather surfaces.' },
        { code: 'merchant_worship', severity: 'medium', status: 'open', description: 'The business and public edges of temple space remain unconfirmed.', risk: 'A future suggestion could create false expectations or cross a respectful boundary.', neededEvidence: 'Ask business and temple stewards, together with local people, to review access and limits.' },
      ],
    },
  },

  '98065b89-db7e-44fd-b75c-cefa03132ce0': {
    claims: {
      'tln-claim-area-scope': 'CityWiki uses Thonglor-North as a reference label for the middle section of Sukhumvit 55 toward Khlong Saen Saep; it does not use the label as an administrative area, official neighbourhood name or community boundary.',
      'tln-claim-road': 'The inventory for Watthana District records Sukhumvit 55 as 2,248 metres long and mentions a footway from Sukhumvit Road to Khlong Saen Saep; check today’s continuity and clear passage on site.',
      'tln-claim-park': 'Greener Bangkok has a page for Vadhana Pocket Park in Thonglor Soi 10. Check opening, shade, seating and access on the day.',
      'tln-claim-khlong': 'A 2566 (2023) report by The Active describes Khlong Peng as a trial or proposed Thonglor–Ekkamai connection and raises questions about entrances, safety and lighting; check present entrance and path conditions on site.',
      'tln-claim-commons': 'The owner page for theCOMMONS gives the address 335 Thonglor Soi 17. Check individual merchant hours and pavement conditions on the day.',
      'tln-claim-pier': 'A dated Marine Department pier register lists Thong Lo Soi pier, located in Sukhumvit Soi 55, also called Thong Lo Soi; check boats, fares, the entrance, steps and service with the operator on the day.',
      'tln-claim-food': 'Wongnai and Michelin provide discoverable restaurant listings in Thonglor. Treat them as a same-day status list, not as a reason to define the whole area by upscale dining or quality rankings.',
      'tln-claim-fuego': 'The MICHELIN Guide has a Fuego page that places the venue in the Thonglor 11 area. The page gives only the published name and area; check opening and suitability on the day.',
      'tln-claim-district-office': 'Watthana District’s contact page gives its address as 1000/29–34 Liberty Plaza, Sukhumvit 55 (Thonglor), Khlong Tan Nuea. Use it only to distinguish the civic office from the wider neighbourhood name.',
      'tln-claim-camillian': 'Camillian Hospital’s page gives the address 423 Sukhumvit 55, Khlong Tan Nuea. The address adds a care institution to the street’s picture without turning the hospital into a place to visit.',
    },
    pack: {
      label: null,
      reason: null,
      knownTitle: 'What is known now',
      questionTitle: 'What must be checked in the field',
      safeTitle: 'Safe use now',
      questions: [
        'Inspect pavements on both sides, crossings and places to pause in daylight and early evening.',
        'Check whether the public entrance to Khlong Peng is open, adequately lit and does not lead into private space.',
        'Confirm the pier, steps, boat timetable, fare and current service with the operator or responsible authority.',
        'Check park and business entrances close to use without allowing one venue to define the story.',
      ],
      safeUse: {
        text: 'Keep the road, park, canal and pier as four separate live checks. Do not combine them into a circuit until continuity, access and present service have been checked on site.',
        claimIds: ['tln-claim-road', 'tln-claim-park', 'tln-claim-khlong', 'tln-claim-pier'],
        sourceIds: ['tln-src-bma-road', 'tln-src-bma-park', 'tln-src-thaipbs-khlong', 'tln-src-marine-pier'],
        evidenceStatus: 'editorial_guidance_from_bound_claims',
        bindingContract: 'material_safe_guidance_v1',
      },
      nextAction: 'Inspect public space from Soi 10 through Soi 17 to the canal at two times and confirm the pier with the responsible authority or operator, without assembling the points into a route.',
    },
    review: {
      scopeNote: 'This edition keeps the road, park, canal and pier separate. It does not yet claim that they connect into a safe or accessible circuit.',
      strengths: [
        'Each source is kept within its own place and date rather than being merged into a route.',
        'The account distinguishes a proposed canal connection from a currently guaranteed public path.',
        'Restaurant pages are treated as dated leads, not as a definition of the area.',
      ],
      gaps: [
        { code: 'footpath', severity: 'high', status: 'open', description: 'The pavements and crossings have not been checked along the stated stretch.', risk: 'A reader could misunderstand continuity or accessibility.', neededEvidence: 'Inspect both sides of the road and the crossings at two times.' },
        { code: 'canal_pier', severity: 'high', status: 'open', description: 'Public canal access and current pier service are unconfirmed.', risk: 'Separate records could be mistaken for an already connected journey.', neededEvidence: 'Check the public entrance, lighting, pier steps and current operator information.' },
        { code: 'live_venues', severity: 'medium', status: 'open', description: 'Park and business conditions can change.', risk: 'Opening and access details may be out of date.', neededEvidence: 'Confirm the park and individual operators close to the intended date.' },
      ],
    },
  },

  '86bbb764-f003-421a-8038-318c626f8da9': {
    claims: {
      'bcn-claim-area-scope': 'CityWiki uses Bang Chak-North only as the reference label for the stretch around BTS Bang Chak E10, Sukhumvit 95 and Sukhumvit 93; it does not use the label as an official subdistrict or boundary.',
      'bcn-claim-vendors': 'A BMA project page says that 58 vendors had their Sukhumvit 95 vending locations cancelled on 7 January 2568 (2025); the number and event must always remain attached to that date.',
      'bcn-claim-replacements': 'The same page lists ten replacement markets, including Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17) and a market at Wat Rat Satthatham, but does not say which vendors moved or whether they still trade there.',
      'bcn-claim-station': 'A BMA activity report from August 2568 (2025) identifies the area under BTS Bang Chak as a public-space management site, so the station entrance also has a civic-management role rather than being only a transport interchange.',
      'bcn-claim-shop': 'Greener Bangkok lists a roast-duck-noodle and red-pork-rice shop at 22 Sukhumvit 95 and records its waste practices, but hours and opening must be checked with the shop.',
      'bcn-claim-square': 'Mapcarta identifies Bang Chak Square as a point near the station. Use it only for orientation and check shop, market and activity status on the day.',
      'bcn-claim-temple': 'The National Office of Buddhism register places Wat Rat Satthatham on Sukhumvit 93; check its public entrance and temple practices before considering it as a stop.',
      'bcn-claim-distinct-waterways': 'The BMA drainage inventory lists Khlong Jek, Khlong Bang Chak (Phra Khanong), Khlong Bang Nang Chin and Khlong Mon (Phra Khanong) as separate waterways, with several branch drains in separate rows. Keep each canal and branch-drain name distinct rather than merging them into one “Khlong Mon–Khlong Jek” waterway.',
    },
    pack: {
      label: {
        text: 'CityWiki uses Bang Chak-North only as the reference label for the stretch around BTS Bang Chak E10, Sukhumvit 95 and Sukhumvit 93; it does not use the label as an official subdistrict or boundary.',
        claimIds: ['bcn-claim-area-scope'],
      },
      reason: {
        text: 'Within this reference stretch, city documents discuss the space below the station, the cancellation of vending locations on Sukhumvit 95 and replacement markets. The drainage inventory separately lists Khlong Jek, Khlong Bang Chak, Khlong Bang Nang Chin, Khlong Mon and branch drains. Naming the road, station, market or waterway is more useful than leaving “Bang Chak” on its own.',
        claimIds: ['bcn-claim-area-scope', 'bcn-claim-vendors', 'bcn-claim-replacements', 'bcn-claim-station', 'bcn-claim-distinct-waterways'],
      },
      knownTitle: 'What can be said safely now',
      questionTitle: 'Questions that must be resolved',
      safeTitle: 'Safe use now',
      questions: [
        'What do people around E10, Sukhumvit 95 and Sukhumvit 93 call this area, and does the “North” qualifier clarify or confuse it?',
        'Where are the active entrances to Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17) and the temple market, and how do they actually receive vendors?',
        'How usable are the station exit, crossings and surfaces along Sukhumvit 95 for people with limited mobility?',
        'How can the change in vending space be explained without tracing, identifying or guessing individual vendors’ outcomes?',
      ],
      nextAction: 'Confirm the area name with local people, then check the station exit, crossings and market entrances with their stewards without tracing individual vendors. Offer a public place guide only if those questions are resolved; otherwise keep this page unpublished.',
    },
    review: {
      scopeNote: 'This edition separates dated public-space decisions from the unknown outcomes of individual vendors. It does not trace people or offer a route.',
      strengths: [
        'The vendor figure remains attached to its date and official decision.',
        'Replacement-market records are not treated as proof that any individual moved or continues to trade.',
        'The account refuses to identify, follow or guess the outcomes of individual vendors.',
      ],
      gaps: [
        { code: 'livelihood_outcomes', severity: 'high', status: 'open', description: 'Individual vendors’ outcomes are unknown.', risk: 'A future account could claim that relocation succeeded or turn people’s circumstances into something to watch.', neededEvidence: 'Seek a dignity review and do not identify anyone without informed consent.' },
        { code: 'market_live', severity: 'high', status: 'open', description: 'Replacement markets and named businesses are unconfirmed.', risk: 'A reader could be sent to a closed place or the wrong entrance.', neededEvidence: 'Confirm current stewards and entrances close to the intended date.' },
        { code: 'station_access', severity: 'medium', status: 'open', description: 'Station exits, surfaces and crossings have not been inspected.', risk: 'The current information may not suit readers with limited mobility.', neededEvidence: 'Inspect exits, surfaces and crossings with accessibility in mind.' },
      ],
    },
  },
}

// Public source notes are deliberately separate from the internal source-ledger
// `supports` field. These are plain-language explanations rendered beside each
// source in the Thai and English readers.
const sourceNotes = {
  '37f960ba-c331-43c9-b1c6-0a83e71de852': {
    'sam-src-bma-khwaeng': { th: 'ระบุ “สำเหร่” เป็นแขวงภายใต้เขตธนบุรี โดยหน้าแหล่งข้อมูลไม่ได้ให้รูปสะกดอักษรละติน', en: 'Lists สำเหร่ as a khwaeng under Thon Buri District; the source page does not supply a Latin spelling.' },
    'sam-src-bma-communities': { th: 'ยืนยันว่าชุมชนหลังไปรษณีย์สำเหร่เป็นชื่อชุมชนที่แยกไว้ต่างหาก', en: 'Lists Community behind Samre Post Office as a distinct community name.' },
    'sam-src-citylaw': { th: 'ข่าววันที่ 25 มกราคม 2566 ระบุ “บริเวณตลาดสำเหร่ทั้ง 2 ฝั่ง” และสถานะแผนนำร่องในวันนั้น; ไม่ยืนยันสภาพปัจจุบัน', en: 'The 25 January 2023 article names “both sides of the Samre Market area” and records the pilot-plan status on that date; it does not establish present conditions.' },
    'sam-src-school': { th: 'ยืนยันว่าโรงเรียนฤดีศึกษาอยู่ในซอยตากสิน 19', en: 'Places Ruedee Sueksa School in Taksin Soi 19.' },
    'sam-src-wongnai-yong': { th: 'ยืนยันชื่อกิจการและให้ข้อมูลผู้ใช้ตามวันที่หนึ่งรายการ แต่ไม่ยืนยันสถานะปัจจุบัน', en: 'Confirms a business name and one dated user report, not its current status.' },
    'sam-src-mapcarta-hospital': { th: 'ใช้ตรวจตำแหน่งสถานพยาบาลเท่านั้น ไม่ยืนยันทางเข้าหรือบริการปัจจุบัน', en: 'Provides only a facility location; it does not establish current access or service.' },
    'sam-src-thailandpost-stations': { th: 'ไปรษณีย์ไทยจับคู่ไปรษณีย์สำเหร่กับสถานีโพธิ์นิมิตร ทางออก 4; เวลาเปิดและทางต่อควรดูในวันใช้', en: 'Thailand Post pairs Samre Post Office with Pho Nimit station Exit 4; check hours and the onward connection on the day.' },
  },
  'f18b769a-d6e4-48f5-91b9-ffb5f7f2bdc6': {
    'lpe-src-bma-general': { th: 'ยืนยันชื่อถนนหลวงแพ่ง คลองหลวงแพ่ง และความสัมพันธ์ในโครงข่ายของเขตลาดกระบัง', en: 'Confirms Luang Paeng Road, Khlong Luang Paeng and their district-network context.' },
    'lpe-src-bma-road': { th: 'วางวัดราชโกษาไว้ตรงความสัมพันธ์ของถนน คลอง และเหตุผลของงานปรับปรุงปี 2567', en: 'Places Wat Ratchakosa at the road–canal relationship and gives the 2024 improvement rationale.' },
    'lpe-src-bma-monitor': { th: 'รายงานการแล้วเสร็จของงานในช่วงที่ระบุ ไม่รับรองสภาพถนนทุกช่วงในปัจจุบัน', en: 'Reports completion for a named section, not the present condition of every stretch.' },
    'lpe-src-onep-community': { th: 'ใช้ชื่อ “ชุมชนตลาดหลวงแพ่ง” จัดประเภทเป็น “ย่านชุมชนเก่า” และบันทึกพื้นที่คาบสองจังหวัด เรือนไม้แถว และงานดอกไม้แห้งตามวันที่สำรวจ', en: 'Names Luang Paeng Market Community, classifies it as an old-community area, and records its cross-provincial extent, timber shophouses and dried-flower work.' },
    'lpe-src-sac-community': { th: 'แสดงว่าภูมิศาสตร์ของชุมชนกว้างกว่าขอบเขตอ้างอิงของหน้านี้', en: 'Shows that the community geography is wider than this page’s reference area.' },
    'lpe-src-mapcarta-wat': { th: 'ใช้ตรวจตำแหน่งวัดเท่านั้น ไม่ยืนยันทางเข้าสาธารณะหรือเวลาเปิด', en: 'Provides only a temple location; it does not establish public entry or opening hours.' },
    'lpe-src-bma-moto': { th: 'ระบุวินวัดราชโกษาในบัญชีเดือนมีนาคม 2568 โดยไม่รับรองบริการปัจจุบัน', en: 'Lists a Wat Ratchakosa stand in March 2025 without guaranteeing current service.' },
    'lpe-src-wongnai-trip': { th: 'ให้ชื่อคลองและตลาดจากบทความตามวันที่ แต่ไม่ยืนยันสภาพหรือการเปิดในปัจจุบัน', en: 'Provides canal and market names from a dated article, not their current condition or operation.' },
    'lpe-src-srt-timetable-2026': { th: 'ตารางสายตะวันออกปี 2026 มีชื่อสถานีคลองหลวงแพ่งที่กิโลเมตร 39.61; เวลาเดินรถควรดูใหม่ในวันใช้', en: 'The 2026 Eastern-line matrix lists Khlong Luang Phaeng station at kilometre 39.61; recheck times for the day of use.' },
  },
  '74c1b8a4-c80b-426e-b868-02e646dcbbd9': {
    'cnk-src-bts-gold': { th: 'ยืนยันแนวถนนเจริญนคร สามสถานี และการเปิดอย่างเป็นทางการวันที่ 16 มกราคม 2564', en: 'Confirms the Charoen Nakhon alignment, three stations and the official opening of the Gold Line on 16 January 2021.' },
    'cnk-src-thaipbs': { th: 'ให้บริบทตามวันที่เรื่องการเปลี่ยนจากสวนและที่อยู่อาศัยไปสู่ถนน ราง คอนโด และศูนย์การค้า', en: 'Provides dated context on change from orchards and homes to road, rail, condominiums and shopping centres.' },
    'cnk-src-thanakom-gold': { th: 'ยืนยันโครงการรถไฟฟ้าสายสีทองในแนวพื้นที่นี้', en: 'Confirms the Gold Line project in this corridor.' },
    'cnk-src-bma-moto': { th: 'ตารางจุดรอรถจักรยานยนต์แยกชื่อสองแถวเป็น “เจริญนคร 48” และ “เจริญนคร 60”', en: 'Lists Charoen Nakhon 48 and Charoen Nakhon 60 as separate rows in a dated motorcycle-taxi waiting-place table.' },
    'cnk-src-bma-soi48': { th: 'บันทึกงานปรับปรุงซอยเจริญนคร 48 ตามวันที่เผยแพร่', en: 'Records dated improvement work in Charoen Nakhon Soi 48.' },
    'cnk-src-wongnai-fivebai': { th: 'ผู้รีวิวหนึ่งคนรายงานการย้ายร้านไปแถวซอย 17/19 จึงต้องยืนยันกับเจ้าของอีกครั้ง', en: 'One reviewer reports a move to the Soi 17/19 area; owner confirmation is still required.' },
    'cnk-src-senafest': { th: 'หน้าเจ้าของยืนยันที่ตั้ง Sena Fest บนถนนเจริญนคร แต่ไม่ยืนยันเวลาของร้านย่อย', en: 'The owner page confirms Sena Fest’s location on Charoen Nakhon Road, not each merchant’s hours.' },
    'cnk-src-mapcarta-wat': { th: 'ใช้ตรวจตำแหน่งขอบวัดเท่านั้น ไม่ยืนยันสิทธิ์เข้าหรือการใช้เป็นจุดแวะ', en: 'Provides only a temple-edge location; it does not establish entry or suitability as a stop.' },
    'cnk-src-bma-projects-2567': { th: 'บัญชีโครงการปี 2567 ระบุช่วงงานของคลองพนาโรจน์ คลองโรงภาษี และซอยเจริญนคร 24; สภาพปัจจุบันควรดูแยกต่างหาก', en: 'The 2024 district list names work extents for Khlong Phana Rot, Khlong Rong Phasi and Charoen Nakhon Soi 24; check present conditions separately.' },
  },
  '98065b89-db7e-44fd-b75c-cefa03132ce0': {
    'tln-src-bma-road': { th: 'ระบุความยาวถนนและแนวบาทวิถีไปทางคลอง แต่ไม่ยืนยันความต่อเนื่องในปัจจุบัน', en: 'States the road length and footway extent toward the canal, not present continuity.' },
    'tln-src-bma-park': { th: 'ยืนยันชื่อสวนในซอยทองหล่อ 10 โดยยังต้องตรวจเวลาและทางเข้า', en: 'Confirms Vadhana Pocket Park in Thonglor Soi 10; hours and access still require checking.' },
    'tln-src-thaipbs-khlong': { th: 'อธิบายคลองเป้งในฐานะแนวทดลองหรือข้อเสนอ พร้อมเงื่อนไขที่ยังไม่คลี่คลาย', en: 'Describes Khlong Peng as a trial or proposal with unresolved access conditions.' },
    'tln-src-commons-owner': { th: 'หน้าเจ้าของยืนยันที่อยู่ theCOMMONS ที่ซอยทองหล่อ 17', en: 'The owner page confirms theCOMMONS address in Thonglor Soi 17.' },
    'tln-src-mapcarta-commons': { th: 'ใช้ตรวจตำแหน่งเท่านั้น ไม่ยืนยันทางเข้าหรือสภาพทางเท้า', en: 'Provides only a location; it does not establish the entrance or pavement condition.' },
    'tln-src-marine-pier': { th: 'ทะเบียนตามวันที่ระบุ “ท่าซอยทองหล่อ” และให้ตำแหน่งว่า “อยู่ในซอยสุขุมวิท 55 (ซอยทองหล่อ)” โดยไม่บอกบริการปัจจุบัน', en: 'The dated register lists Thong Lo Soi pier, located in Sukhumvit Soi 55, also called Thong Lo Soi; it does not establish current service.' },
    'tln-src-wongnai-list': { th: 'ให้รายชื่อกิจการเพื่อยืนยันใกล้วันใช้ ไม่ใช่คำรับรองคุณภาพหรือการเปิด', en: 'Provides business names to verify close to use, not a quality or opening guarantee.' },
    'tln-src-michelin-fuego': { th: 'ยืนยันชื่อและบริเวณของ Fuego ตามหน้าเผยแพร่ ไม่รับรองการเปิดในวันไป', en: 'Confirms Fuego’s published name and area, not that it will be open on the day.' },
    'tln-src-bma-vadhana-contact': { th: 'หน้าติดต่อระบุสำนักงานเขตวัฒนาอยู่ที่อาคารลิเบอร์ตี้พลาซ่า ซอยสุขุมวิท 55 แขวงคลองตันเหนือ', en: 'The contact page places Watthana District Office at Liberty Plaza on Sukhumvit 55 in Khlong Tan Nuea.' },
    'tln-src-camillian-contact': { th: 'หน้าโรงพยาบาลคามิลเลียนให้ที่อยู่ 423 ซอยสุขุมวิท 55 แขวงคลองตันเหนือ', en: 'Camillian Hospital’s page gives the address 423 Sukhumvit 55 in Khlong Tan Nuea.' },
  },
  '86bbb764-f003-421a-8038-318c626f8da9': {
    'bcn-src-bma-vendors': { th: 'ระบุการยกเลิกจุดค้าขายของผู้ค้า 58 รายและให้ชื่อเต็ม “ตลาดสุขุมวิท 93 ซอยสุขุมวิท 93 (พึ่งมี 17)” ในรายชื่อตลาดทดแทนตามวันที่', en: 'Records the cancellation affecting 58 vendors and lists Sukhumvit 93 Market at Sukhumvit Soi 93 (Phueng Mi 17) among the dated replacement-market options.' },
    'bcn-src-bma-station': { th: 'ระบุพื้นที่ใต้ BTS บางจากเป็นจุดจัดการพื้นที่สาธารณะตามวันที่', en: 'Identifies the area under BTS Bang Chak as a dated public-space management site.' },
    'bcn-src-greener-shop': { th: 'ยืนยันชื่อกิจการบนสุขุมวิท 95 และแนวปฏิบัติเรื่องขยะตามหน้าเผยแพร่', en: 'Confirms a named Sukhumvit 95 business and its stated waste practices.' },
    'bcn-src-onab-temple': { th: 'ยืนยันชื่อวัดราษฎร์ศรัทธาธรรมบนสุขุมวิท 93', en: 'Places Wat Rat Satthatham on Sukhumvit 93.' },
    'bcn-src-wikidata-station': { th: 'ใช้ตรวจตำแหน่งสถานี E10 เท่านั้น ไม่ยืนยันทางออกหรือการเข้าถึง', en: 'Provides only the E10 station location; it does not establish exits or accessibility.' },
    'bcn-src-mapcarta-square': { th: 'ใช้ตรวจตำแหน่ง Bang Chak Square เท่านั้น ไม่ยืนยันการเปิดของร้านหรือตลาด', en: 'Provides only the Bang Chak Square location; it does not establish that a shop or market is open.' },
    'bcn-src-wongnai-merchant': { th: 'ให้ชื่อกิจการเพื่อยืนยันกับเจ้าของใกล้วันใช้ ไม่รับรองการเปิดปัจจุบัน', en: 'Provides a business name to confirm with its owner close to use; current opening is not established.' },
    'bcn-src-youtube-e10': { th: 'ผลค้นหาวิดีโอไม่ให้ข้อมูลที่ใช้ยืนยันข้อเท็จจริง จึงไม่ถูกนำมาใช้ในเนื้อหา', en: 'The video search supplied no usable factual evidence and is not used in the account.' },
    'bcn-src-bma-drainage-inventory': { th: 'บัญชีสำนักการระบายน้ำแยกคลองเจ๊ก คลองบางจาก คลองบางนางจีน คลองมอญ และลำรางสาขาเป็นคนละรายการ', en: 'The BMA drainage inventory lists Khlong Jek, Khlong Bang Chak, Khlong Bang Nang Chin, Khlong Mon and branch drains in separate rows.' },
  },
}

const toSilentSourceNote = (text) => String(text)
  .replace(/ต้องยืนยันกับเจ้าของอีกครั้ง/gu, 'ควรถามเจ้าของอีกครั้ง')
  .replace(/เพื่อยืนยันใกล้วันใช้/gu, 'เพื่อดูสถานะใกล้วันใช้')
  .replace(/เพื่อยืนยันกับเจ้าของใกล้วันใช้/gu, 'เพื่อสอบถามเจ้าของใกล้วันใช้')
  .replace(/ไม่ยืนยัน/gu, 'ไม่บอก')
  .replace(/ไม่รับรอง/gu, 'ไม่บอก')
  .replace(/รับรอง/gu, 'บอก')
  .replace(/ตรวจแล้ว/gu, 'ล่าสุด')
  .replace(/ยืนยันว่า/gu, 'ระบุว่า')
  .replace(/ยืนยัน/gu, 'ระบุ')
  .replace(/หลักฐาน/gu, 'ข้อมูล')
  .replace(/\bConfirms that\b/gu, 'States that')
  .replace(/\bConfirms\b/gu, 'Lists')
  .replace(/\bconfirms\b/gu, 'lists')
  .replace(/\bconfirmed\b/gu, 'listed')
  .replace(/\bunverified\b/gu, 'unchecked')
  .replace(/\bevidence\b/gu, 'place detail')

export function getC3PublicSourceNote({ localeId, sourceId }) {
  const note = sourceNotes[localeId]?.[sourceId]
  if (!note?.th || !note?.en) throw new Error(`Missing C3 public source note: ${localeId}:${sourceId}`)
  return {
    th: toSilentSourceNote(note.th),
    en: addC3ThaiOriginals(localeId, toSilentSourceNote(note.en)),
  }
}

const buildClaimRows = (localeId, definition, mappedClaims) => {
  const missingIds = mappedClaims
    .map((row) => row.claimId)
    .filter((claimId) => !definition.claims[claimId])
  if (missingIds.length) {
    throw new Error(`C3 English claim parity mismatch: ${JSON.stringify({ missingIds })}`)
  }
  return mappedClaims.map((row) => ({
    claimId: row.claimId,
    text: addC3ThaiOriginals(localeId, definition.claims[row.claimId]),
    sourceIds: [...row.sourceIds],
  }))
}

export function buildC3EnglishLocalization({ localeId, mappedClaims }) {
  const definition = entries[localeId]
  if (!definition) return null
  const claimRows = buildClaimRows(localeId, definition, mappedClaims)
  const localizedPack = annotateTextValues(localeId, definition.pack)
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: claimRows,
    publicSeed: {
      label: localizedPack.label,
      reason: localizedPack.reason,
      knownTitle: localizedPack.knownTitle,
      questionTitle: localizedPack.questionTitle,
      safeTitle: localizedPack.safeTitle,
      known: claimRows.map((row) => ({ text: row.text, sourceIds: [...row.sourceIds] })),
      questions: [...localizedPack.questions],
      safeUse: localizedPack.safeUse || null,
      nextAction: localizedPack.nextAction,
    },
    reviewDisclosure: annotateTextValues(localeId, definition.review),
  }
}

export const c3EnglishLocaleIds = Object.freeze(Object.keys(entries))
