// These short notes are the public, end-of-page source descriptions. Research
// handling and claim caps remain in the source ledger; the reader gets a
// place-led explanation in the language they selected.
export const c11SourceSupportNotes = Object.freeze({
  'sw-src-bma-road': 'หน้าสำนักงานเขตบางรักแสดงรูปสะกดภาษาไทยหลายแบบ และอธิบายถนนสุรวงศ์ว่าอยู่ขนานกับสีลมและสี่พระยา',
  'sw-src-chula-thesis': 'วิทยานิพนธ์ปี 2532 ใช้ “สีลม–สุรวงศ์” เป็นกรอบศึกษาหนึ่งกรอบในช่วงเวลานั้น',
  'sw-src-ihg': 'หน้าผู้ประกอบการใช้ชื่อสุรวงศ์กับอาคารหนึ่งแห่งในปัจจุบัน',
  'sw-src-bk-aiden': 'บทความเปิดตัวโรงแรมระบุชื่อและที่อยู่รายอาคารบนถนนสุรวงศ์',
  'sw-src-sai': 'หน้าสถานประกอบการแสดงชื่อถนนสุรวงศ์และแขวงสุริยวงศ์ในที่อยู่เต็มเดียวกัน',
  'ls-src-mrta': 'รฟม. ใช้หลักสองเป็นปลายทางของส่วนต่อขยายรถไฟฟ้าสายสีน้ำเงิน',
  'ls-src-nongkhaem': 'สำนักงานเขตหนองแขมเล่าชื่อหลักหนึ่ง–หลักสองก่อนยุครถไฟฟ้าและการปรับเขตปี 2541',
  'ls-src-police': 'สถานีตำรวจนครบาลหลักสองแสดงชื่อสถาบันหลักสองคู่กับที่อยู่แขวงบางแคเหนือ',
  'ls-src-bangkhae': 'ประกาศเลือกตั้งของเขตบางแคปี 2569 ยังระบุหลักสองเป็นชื่อแขวง',
  'ls-src-bem': 'หน้าผู้ให้บริการระบุสถานีหลักสองด้วยรหัส BL38',
  'an-src-mrta': 'หน้าสถานีของ รฟม. แยกโหนดอโศกที่ BL21 และ BL22 พร้อมรายชื่อปลายทางตามทางออก',
  'an-src-tci': 'บทความวิชาการปี 2566 ใช้พื้นที่โดยรอบสถานีอโศกเป็นกรอบสำรวจและสัมภาษณ์',
  'an-src-nation': 'ข่าววันที่ 17 พฤษภาคม 2569 ระบุเหตุหนึ่งครั้งที่จุดตัดรถไฟอโศก–ดินแดงใกล้มักกะสัน',
  'ue-src-bma-road': 'สำนักงานเขตทวีวัฒนาอธิบายถนนอุทยานหรืออักษะตลอดแนวระหว่างพุทธมณฑลสาย 3 กับสาย 4',
  'ue-src-bma-maintenance': 'ประกาศงานดูแลต้นไม้ใช้ถนนอุทยานเป็นขอบเขตงานและระบุสำนักงานเขตที่ซอยอุทยาน 5',
  'ue-src-chula': 'บทความโครงการภูมิทัศน์กล่าวถึงแนวถนนอุทยานจากสาย 4 ถึงสาย 3 ในช่วงเวลาหนึ่ง',
  'ue-src-policy': 'หน้าโครงการของกรุงเทพมหานครระบุงานหนึ่งจุดที่แยกถนนอุทยานตัดพุทธมณฑลสาย 3',
  'es-src-bma-plan': 'แผนเขตวัฒนาอธิบายซอยเอกมัยหรือสุขุมวิท 63 เป็นถนนสายหลัก และแจกแจงสามแขวงของเขต',
  'es-src-terra': 'บทความอสังหาริมทรัพย์ปี 2567 ใช้ซอย 12 เป็นเส้นแบ่งเอกมัยเหนือ–ใต้ในกรอบตลาดของบทความนั้น',
  'es-src-nation': 'ข่าววันที่ 20 ตุลาคม 2568 ระบุสถานะของสถานีขนส่งเอกมัยหนึ่งแห่งในวันรายงาน',
  'es-src-bk': 'ข่าววันที่ 20 เมษายน 2569 ระบุสถานที่แสดงดนตรีหนึ่งแห่งบนสุขุมวิท 63',
})

// Explicit reader-surface bindings for the compact entity and field packs.
// Keeping these beside the localization prevents prose-only labels from
// bypassing the canonical claim/source unions used by both languages.
export const c11SeedBindings = Object.freeze({
  'b1d3a414-359c-487c-9ff1-a383ce6e6d75': {
    labelClaims: ['sw-claim-road-name', 'sw-claim-study-frame', 'sw-claim-current-address'],
    reasonClaims: ['sw-claim-unresolved'],
    nextActionClaims: ['sw-claim-current-address', 'sw-claim-unresolved'],
  },
  'deff5057-ff5e-43fc-bd4f-1c2ae0719719': {
    labelClaims: ['ls-claim-current-khwaeng', 'ls-claim-station', 'ls-claim-police'],
    reasonClaims: ['ls-claim-unresolved'],
    nextActionClaims: ['ls-claim-station', 'ls-claim-current-khwaeng', 'ls-claim-police', 'ls-claim-unresolved'],
  },
  '1eba4285-b0f8-4f67-8c1c-13f92c307ac9': {
    safeUseClaims: ['an-claim-two-nodes', 'an-claim-exits', 'an-claim-unresolved'],
    nextActionClaims: ['an-claim-two-nodes', 'an-claim-exits', 'an-claim-unresolved'],
  },
  '5d23d51b-af54-4bed-b6bd-5595782155d2': {
    safeUseClaims: ['ue-claim-road', 'ue-claim-policy', 'ue-claim-unresolved'],
    nextActionClaims: ['ue-claim-road', 'ue-claim-unresolved'],
  },
  'f4746f48-02a1-4750-b4b8-c8413e8ac700': {
    safeUseClaims: ['es-claim-bma-road', 'es-claim-commercial-split', 'es-claim-terminal', 'es-claim-venue', 'es-claim-unresolved'],
    nextActionClaims: ['es-claim-bma-road', 'es-claim-unresolved'],
  },
})

const entries = {
  'b1d3a414-359c-487c-9ff1-a383ce6e6d75': {
    claims: {
      'sw-claim-road-name': 'The Bang Rak District page is titled “Suriwong or Suriyawong Road” in Thai, while its body uses “Surawong Road” and explicitly credits a secondary reference. It can show that several spellings circulate, but it cannot certify the boundary of a present-day district.',
      'sw-claim-road-layer': 'The same page places Surawong Road parallel to Silom and Si Phraya roads. That relationship helps explain the street pattern, but it does not turn all three roads into one community.',
      'sw-claim-study-frame': 'A 1989 thesis used “the Silom–Surawong area” as a study frame for environmental identity. It records an academic frame from one period, not a certified neighbourhood boundary for today.',
      'sw-claim-current-address': 'In 2026, operators and hotel coverage still used Surawong in the addresses of individual buildings on the road. Those addresses identify particular buildings; they do not prove that a wider area shares one boundary or character.',
      'sw-claim-unresolved': '“Surawong” may mean the road, a section of it, a Silom–Surawong study frame, or the surroundings of a building that uses the name. A precise meeting point therefore needs the building, street number, road, khwaeng and district rather than one broad name.',
    },
    noticingTitles: ['Three spellings appear on one page', 'Parallel roads are not one neighbourhood', 'Silom–Surawong was once a study frame', 'One building address is not a district boundary', 'A broad name needs a full address'],
    pack: {
      label: 'Surawong appears as a road name, in several spellings, in the phrase “Silom–Surawong,” and in the addresses of individual buildings.',
      labelClaims: ['sw-claim-road-name', 'sw-claim-study-frame', 'sw-claim-current-address'],
      reason: 'Unless the scale is stated, the same meeting name can point to a different road section, building or area frame used differently by each source.',
      reasonClaims: ['sw-claim-unresolved'],
      knownTitle: 'Keep the spellings, street pattern, old study frame and building addresses separate',
      questionTitle: 'Name the exact Surawong destination',
      safeTitle: 'What can be planned now',
      questions: ['Is the destination the whole road, a section between named junctions, or a particular building?', 'What street number, road, khwaeng and district appear in the full address?', 'Does “Surawong” mean the road, the Silom–Surawong frame, or the surroundings of a particular business?', 'Have the entrance, crossing and return for that building been checked for the day of use?'],
      questionClaims: [['sw-claim-road-layer', 'sw-claim-unresolved'], ['sw-claim-current-address', 'sw-claim-unresolved'], ['sw-claim-study-frame', 'sw-claim-current-address', 'sw-claim-unresolved'], ['sw-claim-unresolved']],
      safeUse: 'The spelling variants, relationship between roads, old study frame and individual addresses can be kept separate; no route, stop or duration is provided.',
      nextAction: 'A reliable meeting description uses the full building name, street number, road, khwaeng and district instead of Surawong alone.',
      nextActionClaims: ['sw-claim-current-address', 'sw-claim-unresolved'],
    },
  },
  'deff5057-ff5e-43fc-bd4f-1c2ae0719719': {
    claims: {
      'ls-claim-khwaeng-history': 'Nong Khaem District says that Lak Nueng and Lak Song were place names before the metro station and describes an administrative change in 1998. That history helps explain the name, but it is not a current boundary map or route.',
      'ls-claim-station': 'MRTA uses Lak Song as the terminus of the Blue Line extension, and BEM identifies Lak Song station as BL38. This establishes a rail node, not a khwaeng boundary or a day-of-use onward path.',
      'ls-claim-police': 'Lak Song Metropolitan Police Station gives an address on Phet Kasem 98 Road in Bang Khae Nuea. It is a direct example of an institution named Lak Song whose address uses a different khwaeng name.',
      'ls-claim-current-khwaeng': 'A Bang Khae District election notice for 8 February 2026 still lists Lak Song as one of the district’s khwaeng. It confirms an administrative-unit name; it does not give the station or every same-name institution the same boundary.',
      'ls-claim-unresolved': '“Lak Song” can mean a khwaeng, BL38 station, or an institution named Lak Song in another khwaeng. A meeting point therefore needs the full destination, road, khwaeng and district rather than a guess based on the shared name.',
    },
    noticingTitles: ['Lak Song was a place name before the metro', 'BL38 establishes a station, not a khwaeng', 'Lak Song police station is in Bang Khae Nuea', 'A 2026 notice still lists Lak Song khwaeng', 'One shared name needs a full address'],
    pack: {
      label: 'Lak Song is the name of a khwaeng, BL38 station and institutions whose addresses may use another khwaeng.',
      labelClaims: ['ls-claim-current-khwaeng', 'ls-claim-station', 'ls-claim-police'],
      reason: 'The shared name can lead people to different physical places, especially when a station or institution name is read as if it were the full address.',
      reasonClaims: ['ls-claim-unresolved'],
      knownTitle: 'Separate the history, khwaeng, station and institutional names',
      questionTitle: 'Identify the exact Lak Song destination',
      safeTitle: 'What can be planned now',
      questions: ['Is the destination Lak Song khwaeng, BL38 station, or a named institution?', 'Does the full address say Lak Song or Bang Khae Nuea khwaeng?', 'If the station is the meeting point, which exit or building is the exact place?', 'Have the crossing, step-free connection and return from that point been checked for the day of use?'],
      questionClaims: [['ls-claim-station', 'ls-claim-current-khwaeng', 'ls-claim-police'], ['ls-claim-police', 'ls-claim-unresolved'], ['ls-claim-station', 'ls-claim-unresolved'], ['ls-claim-unresolved']],
      safeUse: 'The historical layer, khwaeng, station and institutional name can be kept separate; no route, stop or duration is provided.',
      nextAction: 'A reliable meeting description includes the full destination, road, khwaeng, district and exact meeting point instead of Lak Song alone.',
      nextActionClaims: ['ls-claim-station', 'ls-claim-current-khwaeng', 'ls-claim-police', 'ls-claim-unresolved'],
    },
  },
  '1eba4285-b0f8-4f67-8c1c-13f92c307ac9': {
    claims: {
      'an-claim-two-nodes': 'MRTA clearly separates Phetchaburi BL21 at Asok–Phetchaburi from Sukhumvit BL22 at Asok–Sukhumvit. The name Asok therefore does not point to just one rail node.',
      'an-claim-exits': 'The BL21 exits listed by MRTA lead toward the Makkasan Airport Rail Link bridge, Asok Pier and Asok–Din Daeng Road. Those names distinguish destinations, but they do not certify a continuous or step-free path between them today.',
      'an-claim-study': 'A 2023 article used “the area around Asok station” as its survey and interview frame for the Green Line station. A research frame is not confirmation of an area officially called “Asoke-North.”',
      'an-claim-incident': 'A report dated 17 May 2026 describes one incident at the Asok–Din Daeng rail crossing near Makkasan. It identifies one event, place and date; it should not become a permanent verdict on the safety of the whole area.',
      'an-claim-unresolved': '“Asoke-North” might mean the Phetchaburi side of Asok Road, the BL21 vicinity, Asok Pier or the Asok–Din Daeng corridor, but the beginning and end of “North” remain unconfirmed. A meeting point needs the road, station, exit and full destination.',
    },
    noticingTitles: ['BL21 and BL22 sit at different junctions', 'Three exits lead to three different thresholds', 'An area around a station is not a place name', 'One incident is not a verdict on a whole district', 'North needs a named node'],
    field: {
      questions: ['Does “North” mean the Phetchaburi side of Asok Road, BL21, the pier, or Asok–Din Daeng?', 'Which station code and exit number define the meeting point?', 'Are the bridge, crossing, surface and step-free connection continuous to the destination on the day of use?', 'After the latest incident or construction change, is there a return path that does not rely on guesswork?'],
      questionClaims: [['an-claim-two-nodes', 'an-claim-exits', 'an-claim-unresolved'], ['an-claim-two-nodes', 'an-claim-exits'], ['an-claim-exits', 'an-claim-unresolved'], ['an-claim-incident', 'an-claim-unresolved']],
      safeUse: 'The similar Asok nodes can be separated by station code, exit, road and full destination; no route, stop or duration is provided.',
      safeUseClaims: ['an-claim-two-nodes', 'an-claim-exits', 'an-claim-unresolved'],
      nextAction: 'A reliable meeting description names BL21 or BL22, the exit number, road, and building or pier in full.',
      nextActionClaims: ['an-claim-two-nodes', 'an-claim-exits', 'an-claim-unresolved'],
    },
  },
  '5d23d51b-af54-4bed-b6bd-5595782155d2': {
    claims: {
      'ue-claim-road': 'Thawi Watthana District describes Utthayan Road—also widely known as Aksa—as the full road linking Phutthamonthon Sai 3 and Sai 4. This establishes the road name and endpoints, but not a unit called “Uttayan-East.”',
      'ue-claim-maintenance': 'A 2023 notice uses Utthayan Road for tree-maintenance work and gives the district office at Soi Utthayan 5. A maintenance notice does not assure that stopping, walking or crossing is possible along the whole road.',
      'ue-claim-landscape': 'A Chulalongkorn University article describes a landscape project from Sai 4 to Sai 3. It concerns the full road and a design intervention from one period, not today’s surface, crossing or shade conditions.',
      'ue-claim-policy': 'A Bangkok project at the Utthayan Road–Phutthamonthon Sai 3 junction records work at one point on the Sai 3 end. Its title does not make that half an officially named “East” area.',
      'ue-claim-unresolved': '“Uttayan-East” might mean the Sai 3 end, one side of the road, or a division made by the label’s owner, while the official pages found still describe the full road. A meeting point needs Sai 3 or Sai 4, the soi, road side and full destination.',
    },
    noticingTitles: ['Utthayan and Aksa name the same road', 'Tree maintenance does not assure a walking path', 'An old landscape project is not today’s condition', 'The Sai 3 junction is one project point', 'East needs an endpoint and road side'],
    field: {
      questions: ['Does “East” mean the Sai 3 end, which side of the road, or which section between sois?', 'What soi, road side and destination appear in the full address?', 'On the day of use, is there a place to stop, cross and return without obstructing traffic?', 'Are photography and roadside use appropriate around ceremonies, road users and residents?'],
      questionClaims: [['ue-claim-road', 'ue-claim-policy', 'ue-claim-unresolved'], ['ue-claim-maintenance', 'ue-claim-unresolved'], ['ue-claim-unresolved'], ['ue-claim-road', 'ue-claim-landscape', 'ue-claim-unresolved']],
      safeUse: 'Utthayan or Aksa Road and its Sai 3–Sai 4 endpoints can be kept distinct from the unconfirmed word East; no route, stop or duration is provided.',
      safeUseClaims: ['ue-claim-road', 'ue-claim-policy', 'ue-claim-unresolved'],
      nextAction: 'A reliable meeting description specifies Sai 3 or Sai 4, the soi, road side and full destination instead of Uttayan-East alone.',
      nextActionClaims: ['ue-claim-road', 'ue-claim-unresolved'],
    },
  },
  'f4746f48-02a1-4750-b4b8-c8413e8ac700': {
    claims: {
      'es-claim-bma-road': 'Watthana District describes Soi Ekkamai as a main road linking commercial activity and lists the district’s three khwaeng, but it does not create an official unit called “Eakamai-South.”',
      'es-claim-commercial-split': 'A 2024 property article divides northern and southern Ekkamai at Soi 12. That frame shows how a property market reads the road; it is not an official boundary or confirmation from a community.',
      'es-claim-terminal': 'A report dated 20 October 2025 relays ministry confirmation that Ekkamai Bus Terminal would remain in place. It establishes the status of one terminal on that date, not a boundary for southern Ekkamai or today’s bus timetable.',
      'es-claim-venue': 'A report dated 20 April 2026 identifies one live-music venue on Sukhumvit 63. This contemporary point helps locate one venue; it should not become a claim about the nightlife rhythm of everyone in the area.',
      'es-claim-unresolved': '“Eakamai-South” might mean south of Soi 12 in a property frame, the Sukhumvit end, the BTS station or the bus terminal, but those uses do not share one scale. A meeting point needs Sukhumvit 63, the soi number, khwaeng and full destination.',
    },
    noticingTitles: ['The district describes a road, not an official South unit', 'Soi 12 is a property-market dividing line', 'The bus terminal is one point', 'One live venue is not the whole district', 'Ekkamai needs a soi and khwaeng'],
    field: {
      questions: ['Does “South” mean south of Soi 12, the Sukhumvit end, or the surroundings of a particular station?', 'Does the full address use Ekkamai or Sukhumvit 63, and which soi, khwaeng and building?', 'From the BTS station or bus terminal, what are the crossing, surface and step-free conditions to that exact destination today?', 'Is a report or review describing one venue, or being stretched into a picture of everyone in the area?'],
      questionClaims: [['es-claim-bma-road', 'es-claim-commercial-split', 'es-claim-unresolved'], ['es-claim-bma-road', 'es-claim-unresolved'], ['es-claim-terminal', 'es-claim-unresolved'], ['es-claim-venue', 'es-claim-unresolved']],
      safeUse: 'The district’s road frame, the property-market split and individual destinations can be kept separate; no route, stop or duration is provided.',
      safeUseClaims: ['es-claim-bma-road', 'es-claim-commercial-split', 'es-claim-terminal', 'es-claim-venue', 'es-claim-unresolved'],
      nextAction: 'A reliable meeting description uses Sukhumvit 63, the soi number, khwaeng and full destination instead of Eakamai-South alone.',
      nextActionClaims: ['es-claim-bma-road', 'es-claim-unresolved'],
    },
  },
}

const unique = (values) => [...new Set(values.filter(Boolean))]
const sourceIdsForClaims = (claimIds, rows) => unique(claimIds.flatMap((claimId) => rows.find((row) => row.claimId === claimId)?.sourceIds || []))
const evidenceStatusFor = (claim) => /dated|current/iu.test(claim.freshnessStatus || '') ? 'source_bound_with_date_limit' : 'source_bound'

export function buildC11EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const entry = entries[localeId]
  if (!entry) throw new Error(`Missing C11 English localization for ${localeId}`)
  const expected = Object.keys(entry.claims).sort()
  const actual = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(expected) !== JSON.stringify(actual)) throw new Error(`C11 English claim parity mismatch for ${localeId}`)

  const claimTranslations = mappedClaims.map((row) => ({
    claimId: row.claimId,
    text: entry.claims[row.claimId],
    sourceIds: unique(row.support.map((supportRow) => supportRow.sourceId)),
  }))
  const boundSeedText = (text, claimIds) => ({
    text,
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
  })
  const known = mappedClaims.map((claim, index) => ({
    noticingId: `${localeId}-noticing-${index + 1}`,
    title: entry.noticingTitles[index],
    text: entry.claims[claim.claimId],
    claimIds: [claim.claimId],
    sourceIds: unique(claim.support.map((row) => row.sourceId)),
    evidenceStatus: evidenceStatusFor(claim),
  }))

  if (thaiBody.kind === 'entity_resolution_pack') {
    const questions = entry.pack.questions.map((text, index) => {
      const claimIds = entry.pack.questionClaims[index]
      return { respectId: `${localeId}-respect-${index + 1}`, text, claimIds, sourceIds: sourceIdsForClaims(claimIds, claimTranslations), guidanceStatus: 'reader_guidance_from_bound_evidence' }
    })
    return {
      schemaVersion: 'citywiki-reader-localization-v1',
      language: 'en',
      claimTranslations,
      publicSeed: {
        label: boundSeedText(entry.pack.label, entry.pack.labelClaims),
        reason: boundSeedText(entry.pack.reason, entry.pack.reasonClaims),
        knownTitle: entry.pack.knownTitle,
        questionTitle: entry.pack.questionTitle,
        safeTitle: entry.pack.safeTitle,
        known,
        questions,
        safeUse: entry.pack.safeUse,
        nextAction: boundSeedText(entry.pack.nextAction, entry.pack.nextActionClaims),
      },
    }
  }

  if (thaiBody.kind === 'field_verification_pack') {
    const needsFieldCheck = entry.field.questions.map((text, index) => {
      const claimIds = entry.field.questionClaims[index]
      return { respectId: `${localeId}-respect-${index + 1}`, text, claimIds, sourceIds: sourceIdsForClaims(claimIds, claimTranslations), guidanceStatus: 'reader_guidance_from_bound_evidence' }
    })
    return {
      schemaVersion: 'citywiki-reader-localization-v1',
      language: 'en',
      claimTranslations,
      publicSeed: {
        known,
        needsFieldCheck,
        safeUseNow: boundSeedText(entry.field.safeUse, entry.field.safeUseClaims),
        nextAction: boundSeedText(entry.field.nextAction, entry.field.nextActionClaims),
      },
    }
  }

  throw new Error(`Unsupported C11 body kind for ${localeId}: ${thaiBody.kind}`)
}

export const c11EnglishLocaleIds = Object.freeze(Object.keys(entries))
