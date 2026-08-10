const entries = {
  '69a601ac-60e6-4ff4-88b9-6796a44c0245': {
    claims: {
      'bb5-claim-khwaeng': 'Bang Bon District has four khwaeng, including Bang Bon Nuea and Bang Bon Tai, but none is named “Bang Bon 5-South.” The road and the khwaeng remain different levels of place name.',
      'bb5-claim-address': 'A Department of Employment list dated 6 July 2026 uses “Soi Bang Bon 5, Soi 5” in Bang Bon Nuea. One address records a road and khwaeng name, but it does not tell us what “South” was intended to mean.',
      'bb5-claim-project': 'Bangkok has a project named “Improvement of Bang Bon 5 Road, Soi 5” and a report dated 27 May 2026. One project section does not describe today’s path conditions or define a southern area.',
      'bb5-claim-corridor': 'Another Bangkok project describes Ma Charoen–Bang Bon 5 as a north–south road network and names a bridge over Khlong Phasi Charoen. A road orientation and bridge name do not create a neighbourhood called “Bang Bon 5-South.”',
      'bb5-claim-unresolved': '“Bang Bon 5-South” could mean one side of a road, somewhere in Bang Bon Tai khwaeng, or a label coined for the supplied area. Use the full soi, khwaeng and destination for a meeting point, and do not treat the label as a community name yet.',
    },
    noticingTitles: ['Bang Bon Nuea and Bang Bon Tai are khwaeng names', 'One Soi 5 address is in Bang Bon Nuea', 'The 27 May report covers one project section', 'A north–south road is not a neighbourhood name', 'Use the full address instead of South'],
    pack: {
      label: '“Bang Bon 5-South” is not yet a precise destination: Bang Bon 5 is a road name, while Bang Bon Tai and Bang Bon Nuea are khwaeng names.',
      reason: 'The distinction changes the khwaeng, soi and meeting point, while the separate road projects do not tell us how local people use “South.”',
      knownTitle: 'Keep the road, khwaeng and project segments separate',
      questionTitle: 'Check what South means before setting out',
      safeTitle: 'What you can plan for now',
      questions: ['Does “South” mean Bang Bon Tai khwaeng, one side of the road or a particular project section?', 'What is the full soi, khwaeng and destination name?', 'Have the path, crossing and return on that exact stretch been checked for the day?', 'At what scale do residents and the road authority actually use this name?'],
      questionClaims: [['bb5-claim-khwaeng', 'bb5-claim-unresolved'], ['bb5-claim-address', 'bb5-claim-project'], ['bb5-claim-project', 'bb5-claim-corridor'], ['bb5-claim-unresolved']],
      safeUse: 'This page separates the road, khwaeng and project segments, but it offers no route, stop or duration.',
      nextAction: 'Use the full soi, khwaeng and destination every time, and check current path conditions directly with the destination before travelling.',
    },
  },
  'a1d60bff-12fb-4f3d-b2fa-003ed33a8302': {
    claims: {
      'bpw-claim-admin': 'Bang Khae District lists Bang Phai as one of its four khwaeng, but there is no khwaeng named “Bang Phai-West.” The directional suffix still needs an owner and a feature that explains the division.',
      'bpw-claim-school': 'Bang Phai School has an address on Bang Waek Road in Bang Phai, Bang Khae. This identifies one school, not a western neighbourhood; the school is neither a through-route nor a photo stop.',
      'bpw-claim-health': 'Health Center 40’s Bang Phai branch states that it serves Bang Phai Moo 1–2. That is one agency’s service catchment, not the whole khwaeng or proof of a western area.',
      'bpw-claim-nonthaburi': 'MRTA’s Khlong Bang Phai PP01 station is in Bang Rak Phatthana, Bang Bua Thong, Nonthaburi—not Bang Phai khwaeng in Bang Khae. A short-name search can therefore lead to the wrong province.',
      'bpw-claim-phichit': 'There is also a Bang Phai Municipality in Bang Mun Nak, Phichit. “Bang Phai” needs the district, province or full institution name whenever it is used as a destination.',
      'bpw-claim-unresolved': 'For the Bangkok place, the direct records establish Bang Phai khwaeng, particular institutions and a limited service catchment. “West” still does not say whether the dividing feature is a canal, road, service area or local usage.',
    },
    noticingTitles: ['Bang Phai khwaeng has no West suffix', 'One school is not a neighbourhood boundary', 'Moo 1–2 is a service catchment', 'Khlong Bang Phai station is in Nonthaburi', 'Bang Phai Municipality is in Phichit', 'Find out who uses West and what divides it'],
    pack: {
      label: '“Bang Pai-West” is not yet precise enough to travel by: Bang Phai in Bang Khae is a khwaeng, while the same name also leads to a station in Nonthaburi and a municipality in Phichit.',
      reason: '“West” could mean one side of a canal or road, or someone’s service area, and that ambiguity can change both the province and destination.',
      knownTitle: 'Separate the Bangkok khwaeng from same-name places',
      questionTitle: 'Check the full Bang Phai destination',
      safeTitle: 'What you can plan for now',
      questions: ['Is the destination definitely in Bang Phai khwaeng, Bang Khae, Bangkok?', 'Who uses “West,” and is the division a canal, road, moo or service boundary?', 'If it is a school or health centre, have you checked the exact institution, entrance and right of access?', 'Does the full address clearly rule out Khlong Bang Phai station in Nonthaburi and Bang Phai Municipality in Phichit?'],
      questionClaims: [['bpw-claim-admin', 'bpw-claim-nonthaburi', 'bpw-claim-phichit'], ['bpw-claim-unresolved', 'bpw-claim-health'], ['bpw-claim-school', 'bpw-claim-health'], ['bpw-claim-nonthaburi', 'bpw-claim-phichit']],
      safeUse: 'This page rules out same-name places and separates the khwaeng from institutions and service areas, but it offers no route or stops.',
      nextAction: 'Use the full khwaeng, district, province and institution name before travelling, and do not turn a school or health centre into scenery.',
    },
  },
  '480e6366-8541-475f-b870-e921280f6964': {
    claims: {
      'ptn-claim-trade': 'OKMD frames Pratunam as a wholesale-clothing district with layers of faith, origins, food and shops. That frame begins the story with a trading system and local relationships, rather than the short label “cheap goods.”',
      'ptn-claim-history': 'An OKMD article dated 27 February 2025 synthesizes the name Pratunam with a water-control gate, waiting to pass and trading while people waited, before markets and roads transformed the area, and provides references for further reading.',
      'ptn-claim-thesis': 'The DOI record lists a 2007 Chulalongkorn University thesis titled “Development of the Pratunam Commercial District, Bangkok.” The record shows that Pratunam was studied at commercial-district scale; its detailed conclusions still belong to the full thesis.',
      'ptn-claim-tat': 'A Tourism Authority of Thailand article from 2020 described Pratunam at that time as a wholesale-clothing area with small alleys, and mentioned Soi Phetchaburi 21 and a morning market near Baiyoke. This dated layer helps us read the market, while 2026 hours and paths need a fresh check.',
      'ptn-claim-mall': 'The Platinum Fashion Mall operator describes its complex as a wholesale and retail fashion mall on Petchaburi Road. This indoor trade layer belongs beside the lanes and outdoor markets rather than over the top of them.',
      'ptn-claim-orange': 'MRTA says the western Orange Line is under construction, follows Phetchaburi Road to Pratunam intersection and then turns into Ratchaprarop Road, with opening planned for July 2030. It is a future project, not a service available today.',
      'ptn-claim-closure': 'MRTA stated on 21 April 2026 that the Pratunam overpass would close from 24 April 2026 at 22:00 through February 2027, with ground-level traffic controlled by signals. This is the main arrival friction during the works, but the notice does not provide a complete pedestrian route.',
      'ptn-claim-ugc': 'A Reddit thread displayed as about five months old asks whether the 07:00–09:00 morning street market still exists and has only one short “yes” reply. Its value is as a reminder to look for a fresh notice, not as the market’s opening time.',
    },
    noticingTitles: ['The name begins with a water gate and waiting', 'Trade has more than one cultural layer', 'A thesis title is not the full thesis', 'The 2020 alley guide is not a 2026 route', 'One indoor mall is not all of Pratunam', 'The Orange Line is still a future service', 'The overpass closure changes the decision now', 'A fresh question is not a current timetable'],
    reader: {
      scopeNote: 'Pratunam here means a working commercial district spanning outdoor market lanes, indoor trading space and a junction under construction—not one morning market or one mall.',
      truthStatement: 'Pratunam matters for more than inexpensive clothes: its name remembers movement through water, while today’s district still moves through people carrying, choosing, selling and buying goods in different settings.',
      quickAnswer: 'Best for readers who want to understand a working garment district and can give working space priority over sightseeing. It is not yet suitable for anyone needing current hours, a continuous step-free path or a construction-free route.',
      goodFor: 'Readers interested in a trading city, the shift from water management to roads, and the contrast between wholesale lanes and indoor retail—while observing without interrupting work.',
      lessIdealFor: 'Anyone who needs quiet, a consistently clear path, a current morning-market notice or a fixed arrival and return.',
      friction: 'The overpass is closed for the reported period, rail construction continues, and entrances, crossings, surfaces, opening times and the return can change the plan independently.',
      headline: 'Pratunam is more than a place to buy clothes—its name remembers movement, while its lanes still need room for work',
      pullLine: 'Once the water-control name makes sense, the wholesale lanes and indoor mall read as different layers of movement—and the visitor should be the one who gives way to work.',
      paragraphs: [['ptn-claim-history'], ['ptn-claim-trade'], ['ptn-claim-closure']],
      chapters: [
        ['ptn-scene-name', 'A name that once controlled water', 'Pratunam began with waiting to pass before it became a commercial district', ['ptn-claim-history', 'ptn-claim-thesis'], 'Read this as OKMD’s sourced historical synthesis; do not make an old name speak for people today.'],
        ['ptn-scene-trade', 'A market has several layers', 'Wholesale lanes and an indoor mall work differently', ['ptn-claim-trade', 'ptn-claim-tat', 'ptn-claim-mall'], 'Do not block the movement of goods, photograph people closely without consent or let one mall stand for the whole district.'],
        ['ptn-scene-now', 'Construction shapes the present', 'The overpass closure changes how readers enter and cross the junction', ['ptn-claim-orange', 'ptn-claim-closure', 'ptn-claim-ugc'], 'Do not infer a detour, schedule or market opening from news and comments; current conditions and working space come first.'],
      ],
      respect: ['Give the movement of goods and people at work priority over standing, watching or photographing in narrow lanes.', 'Ask before making close photographs of faces, shops or work, and do not turn labour or cultural difference into visitor colour.', 'Keep wholesale lanes, outdoor markets and the indoor mall distinct; one business cannot speak for the district.'],
      respectClaims: [['ptn-claim-trade', 'ptn-claim-tat'], ['ptn-claim-trade', 'ptn-claim-ugc'], ['ptn-claim-tat', 'ptn-claim-mall']],
      faqs: [
        ['Where does the name Pratunam come from?', 'A 2025 OKMD article synthesizes it with a water-control gate, waiting to pass and trade during that wait, and provides references for further reading.', ['ptn-claim-history']],
        ['Is the morning market definitely open from 07:00 to 09:00?', 'Do not rely on that time. The TAT description is from 2020, and the fresh thread contains only a question and one short reply.', ['ptn-claim-tat', 'ptn-claim-ugc']],
        ['Is Platinum the whole of Pratunam?', 'No. Its operator can establish one indoor wholesale-retail complex, while lanes, outdoor markets and people at work have their own boundaries.', ['ptn-claim-mall', 'ptn-claim-trade', 'ptn-claim-tat']],
        ['How does construction affect the junction?', 'An MRTA release dated 21 April 2026 gives the overpass-closure period and ground-level signal operation, but it does not provide a complete pedestrian detour.', ['ptn-claim-closure']],
        ['How long should I allow?', 'This page offers no fixed duration. Choose one destination, then check opening, construction, crossings and the return before setting out.', ['ptn-claim-tat', 'ptn-claim-closure', 'ptn-claim-ugc']],
      ],
      limitations: ['This page does not map a path through wholesale lanes, the mall and Pratunam junction because construction, crossings, entrances and the return can change separately.', 'Morning-market, lane and mall-shop hours must not be collapsed into one timetable; check the chosen destination with its steward on the day.', 'Do not assume one opening time covers every market layer.', 'During construction, plan around one exact destination rather than a fixed circuit: entrances, crossings and the return may change independently.'],
    },
  },
  '1988837c-fea3-40c7-b465-de9c8629ec45': {
    claims: {
      'pps-claim-station': 'The operator document spells the station “Phrom Phong” and gives it the code E5, but the timetable took effect on 3 April 2020. It supports the station name only, not today’s service, exits, lifts or hours.',
      'pps-claim-admin': 'Khlong Toei District lists Khlong Toei, Khlong Tan and Phra Khanong as its three khwaeng and describes its northern edge along Sukhumvit Road. There is no administrative unit named “Phrom Phong-South.”',
      'pps-claim-commercial': 'A property guide and a restaurant search page draw broad, different commercial catchments around Phrom Phong. Boundaries made for property or restaurant discovery do not show that residents recognize “Phrom Phong-South” as one community.',
      'pps-claim-soi-comments': 'In a thread displayed as about three months old, one comment criticizes the Soi 24 footpath while another says Soi 26 has improved. This disagreement can prompt a soi-level check, but it cannot rate the whole side or district.',
      'pps-claim-sidewalk-posts': 'Another thread debates sidewalk posts around Phrom Phong and their effect on wheelchairs and strollers, but the exact locations and current condition remain unclear. Keep it as a point-specific question, not an area-wide assurance or warning.',
      'pps-claim-unresolved': '“Prompong-South” could mean the south side of E5, the even-numbered sois, somewhere in Khlong Toei district or a broader market catchment. Use the exact exit, soi, khwaeng and destination for a meeting point, and find out who owns the word “South” before using it as a story boundary.',
    },
    noticingTitles: ['The operator spells it Phrom Phong E5', 'Khlong Toei’s three khwaeng do not include Phrom Phong-South', 'A commercial catchment is not a community boundary', 'Comments differ between Soi 24 and Soi 26', 'Sidewalk posts remain a mobility question', 'Find out who owns the word South'],
    pack: {
      label: '“Prompong-South” is not one destination: the station is Phrom Phong E5, while South could mean a station side, even-numbered sois, an administrative area or a commercial catchment.',
      reason: 'Each meaning changes the exit, soi, crossing and people being described, and recent comments about walking conditions differ by location.',
      knownTitle: 'Separate the station, khwaeng and commercial catchments',
      questionTitle: 'Check the exact south-side destination',
      safeTitle: 'What you can plan for now',
      questions: ['Does “South” mean a particular E5 exit, which even-numbered sois or which khwaeng?', 'Does the full address use Phrom Phong with the soi, khwaeng and destination?', 'Have the footpath, crossing, obstacles and return been checked on that exact soi today?', 'Did the boundary come from residents, an authority or a commercial page, and how should each be weighted?'],
      questionClaims: [['pps-claim-station', 'pps-claim-admin', 'pps-claim-unresolved'], ['pps-claim-station', 'pps-claim-unresolved'], ['pps-claim-soi-comments', 'pps-claim-sidewalk-posts'], ['pps-claim-commercial', 'pps-claim-unresolved']],
      safeUse: 'This page separates the station, khwaeng and commercial catchments and keeps footpath debates as questions, but it offers no route or duration.',
      nextAction: 'Use the exact exit, soi, khwaeng and destination, and check crossings and obstacles at the point before travelling.',
    },
  },
  '5d7a1552-a57c-4710-90dd-e7c6e259e71c': {
    claims: {
      'npr-claim-history': 'A 2024 Sirindhorn Anthropology Centre essay synthesizes that the 1963 extension from Pratunam to Sukhumvit 71 became New Phetchaburi Road. This is an authored, referenced history—not a definition of one present-day area along the entire road.',
      'npr-claim-oscar': 'The same essay uses the former Oscar cinema and 1970s–1980s youth entertainment as one memory layer of the road. It helps us see the past, but it must not become a 2026 rhythm or a label for people living there now.',
      'npr-claim-huai-segment': 'Huai Khwang District uses New Phetchaburi Road in several addresses and describes the Asok–Din Daeng to Khlong Saen Saep section as a commercial, office and shop corridor. That is one district account, not the whole road or one cross-district neighbourhood.',
      'npr-claim-ratchathewi-address': 'Health Center 2 uses the address 509 New Phetchaburi Road, Makkasan, Ratchathewi. This is another point in a different district from the Huai Khwang section and records the road name at one address.',
      'npr-claim-map': 'A Bangkok city-planning map labels New Phetchaburi Road in several places. A map can record the road name, but it cannot create a neighbourhood, community or story boundary for the people along every section.',
      'npr-claim-station': 'MRTA places Phetchaburi BL21 station at the Asok–Phetchaburi intersection. It is one rail node, not a name for the entire New Phetchaburi Road, and the page does not verify an exit or path into the intended area.',
      'npr-claim-unresolved': '“New Phetchaburi Road” could mean the whole road, one section in the supplied area, a station catchment or a set of addresses that share the road name. Specify the section, khwaeng and full destination rather than turning a long road into one community.',
    },
    noticingTitles: ['1963 is one layer of the road-name history', 'Oscar cinema is a memory with a time period', 'Huai Khwang describes only one section', '509 is one point in Ratchathewi', 'A road label on a map is not a community boundary', 'BL21 is one station node', 'Name the section and khwaeng before using the road'],
    pack: {
      label: 'New Phetchaburi Road is a long road name, not one destination: the records lead to a road history, a Huai Khwang section, a Ratchathewi address, a map line and one Phetchaburi station.',
      reason: 'Without a section, khwaeng or full destination, the same name can lead to different districts and flatten a long road into one stereotype.',
      knownTitle: 'Keep the road, district sections, point addresses and station separate',
      questionTitle: 'Choose the intended section before setting out',
      safeTitle: 'What you can plan for now',
      questions: ['Is the intended place the whole road, which section between junctions, or an area around a station?', 'What is the full destination, khwaeng and district?', 'Is Phetchaburi BL21 only an arrival node, or was it intended to define a particular catchment?', 'Have the entrance, crossing, surface and return on that section been checked recently?'],
      questionClaims: [['npr-claim-history', 'npr-claim-huai-segment', 'npr-claim-unresolved'], ['npr-claim-huai-segment', 'npr-claim-ratchathewi-address'], ['npr-claim-station', 'npr-claim-unresolved'], ['npr-claim-unresolved']],
      safeUse: 'This page separates the road line, district section, point address and station, but it offers no route, stop or duration.',
      nextAction: 'Name the section, khwaeng, district and full destination before travelling, and do not let incident or nightlife pages stand in for everyone along the road.',
    },
  },
}

export const c14SeedBindings = Object.freeze({
  '69a601ac-60e6-4ff4-88b9-6796a44c0245': {
    labelClaims: ['bb5-claim-khwaeng'],
    reasonClaims: ['bb5-claim-project', 'bb5-claim-corridor', 'bb5-claim-unresolved'],
  },
  'a1d60bff-12fb-4f3d-b2fa-003ed33a8302': {
    labelClaims: ['bpw-claim-admin', 'bpw-claim-nonthaburi', 'bpw-claim-phichit'],
    reasonClaims: ['bpw-claim-health', 'bpw-claim-unresolved'],
  },
  '1988837c-fea3-40c7-b465-de9c8629ec45': {
    labelClaims: ['pps-claim-station', 'pps-claim-admin', 'pps-claim-commercial', 'pps-claim-unresolved'],
    reasonClaims: ['pps-claim-soi-comments', 'pps-claim-sidewalk-posts', 'pps-claim-unresolved'],
  },
  '5d7a1552-a57c-4710-90dd-e7c6e259e71c': {
    labelClaims: ['npr-claim-history', 'npr-claim-huai-segment', 'npr-claim-ratchathewi-address', 'npr-claim-map', 'npr-claim-station'],
    reasonClaims: ['npr-claim-huai-segment', 'npr-claim-ratchathewi-address', 'npr-claim-unresolved'],
  },
})

const unique = (values) => [...new Set(values.filter(Boolean))]
const sourceIdsForClaims = (claimIds, claimRows) => unique(
  claimIds.flatMap((claimId) => claimRows.find((row) => row.claimId === claimId)?.sourceIds || []),
)
const evidenceStatusFor = (claim) => /dated|volatile|current|stale|ugc/iu.test(claim.freshnessStatus || '')
  ? 'source_bound_with_date_limit'
  : 'source_bound'

const boundText = (text, claimIds, claimRows) => ({
  text,
  claimIds: [...claimIds],
  sourceIds: sourceIdsForClaims(claimIds, claimRows),
})

export function buildC14EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const entry = entries[localeId]
  if (!entry) throw new Error(`Missing C14 English localization for ${localeId}`)
  const expected = Object.keys(entry.claims).sort()
  const actual = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(`C14 English claim parity mismatch for ${localeId}: ${JSON.stringify({ expected, actual })}`)
  }
  const claimTranslations = mappedClaims.map((row) => ({
    claimId: row.claimId,
    text: entry.claims[row.claimId],
    sourceIds: unique(row.support.map((supportRow) => supportRow.sourceId)),
  }))

  if (thaiBody.kind === 'entity_resolution_pack') {
    const seedBindings = c14SeedBindings[localeId]
    if (!seedBindings) throw new Error(`Missing C14 seed bindings for ${localeId}`)
    const known = mappedClaims.map((claim, index) => ({
      noticingId: `${localeId}-noticing-${index + 1}`,
      title: entry.noticingTitles[index],
      text: entry.claims[claim.claimId],
      claimIds: [claim.claimId],
      sourceIds: unique(claim.support.map((row) => row.sourceId)),
      evidenceStatus: evidenceStatusFor(claim),
    }))
    const questions = entry.pack.questions.map((text, index) => {
      const claimIds = entry.pack.questionClaims[index]
      return {
        respectId: `${localeId}-respect-${index + 1}`,
        text,
        claimIds,
        sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
        guidanceStatus: 'reader_guidance_from_bound_evidence',
      }
    })
    return {
      schemaVersion: 'citywiki-reader-localization-v1',
      language: 'en',
      claimTranslations,
      publicSeed: {
        label: boundText(entry.pack.label, seedBindings.labelClaims, claimTranslations),
        reason: boundText(entry.pack.reason, seedBindings.reasonClaims, claimTranslations),
        knownTitle: entry.pack.knownTitle,
        questionTitle: entry.pack.questionTitle,
        safeTitle: entry.pack.safeTitle,
        known,
        questions,
        safeUse: entry.pack.safeUse,
        nextAction: entry.pack.nextAction,
      },
    }
  }

  const reader = entry.reader
  if (!reader) throw new Error(`Missing C14 reader localization for ${localeId}`)
  const allClaimIds = claimTranslations.map((row) => row.claimId)
  const allSourceIds = unique(claimTranslations.flatMap((row) => row.sourceIds))
  const maps = (fields, status) => ({
    claimRefs: Object.fromEntries(fields.map((field) => [field, allClaimIds])),
    sourceRefs: Object.fromEntries(fields.map((field) => [field, allSourceIds])),
    evidenceStatus: Object.fromEntries(fields.map((field) => [field, status])),
  })
  const bindings = {
    identity: maps(['truthStatement', 'quickAnswer'], 'editorial_synthesis_from_bound_claims'),
    decision: maps(['goodFor', 'lessIdealFor', 'mainFriction'], 'editorial_allowance_from_supported_scope_not_field_timed'),
    story: maps(['headline', 'pullLine', 'aftertaste'], 'editorial_synthesis_from_bound_claims'),
    routeDraft: maps(['arrival', 'timing', 'friction', 'mapNote'], 'withheld'),
  }
  const chapters = reader.chapters.map(([chapterId, kicker, title, claimIds, respectNote]) => ({
    chapterId,
    kicker,
    title,
    body: claimIds.map((claimId) => entry.claims[claimId]).join(' '),
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
    respectNote,
  }))
  const paragraphs = reader.paragraphs.map((claimIds) => ({
    text: claimIds.map((claimId) => entry.claims[claimId]).join(' '),
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
  }))
  const noticingDraft = mappedClaims.map((claim, index) => ({
    noticingId: `${localeId}-noticing-${index + 1}`,
    title: entry.noticingTitles[index],
    detail: entry.claims[claim.claimId],
    claimIds: [claim.claimId],
    sourceIds: unique(claim.support.map((row) => row.sourceId)),
    evidenceStatus: evidenceStatusFor(claim),
  }))
  const respectItems = reader.respect.map((note, index) => {
    const claimIds = reader.respectClaims[index]
    return {
      respectId: `${localeId}-respect-${index + 1}`,
      title: ['Keep working paths clear', 'People before pictures', 'Let each trade layer keep its boundary'][index],
      note,
      claimIds,
      sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
      guidanceStatus: 'editorial_guidance_from_bound_context',
    }
  })
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations,
    supportedModules: {
      scopeNote: reader.scopeNote,
      identity: { truthStatement: reader.truthStatement, quickAnswer: reader.quickAnswer, ...bindings.identity },
      decision: { goodFor: reader.goodFor, lessIdealFor: reader.lessIdealFor, recommendedDuration: null, mainFriction: reader.friction, ...bindings.decision },
      story: { headline: reader.headline, pullLine: reader.pullLine, paragraphs, chapters, honestNote: reader.limitations.join(' '), aftertaste: reader.pullLine, ...bindings.story },
      routeDraft: {
        routeWithheld: true,
        title: 'Do not treat Pratunam as one continuous circuit',
        mapNote: 'Outdoor market lanes, indoor mall space and construction edges should not be assumed to form one continuous public walk.',
        arrival: 'Choose one exact entrance after checking the day’s closures, crossings, market thresholds and a workable return.',
        timing: 'Plan without a fixed duration: opening times, crossings and the return can change how much of the area is practical that day.',
        friction: reader.friction,
        stops: [],
        ...bindings.routeDraft,
      },
      noticingDraft,
      comfortRespectDraft: { items: respectItems },
      faqDrafts: reader.faqs.map(([q, a, claimIds]) => ({
        q,
        a,
        claimIds,
        sourceIds: sourceIdsForClaims(claimIds, claimTranslations),
      })),
    },
    limitations: reader.limitations,
  }
}

export const c14EnglishLocaleIds = Object.freeze(Object.keys(entries))

// Reader-facing Thai notes for the source cards. Research metadata stays in the
// source ledger; these short notes tell a Thai reader what each page contributes.
export const c14SourceSupportNotes = Object.freeze({
  'bb5-src-doe': 'บัญชีกรมการจัดหางานวันที่ 6 กรกฎาคม 2569 ใช้ที่อยู่ซอยบางบอน 5 ซอย 5 ในแขวงบางบอนเหนือ',
  'bb5-src-bma-admin': 'รายชื่อแขวง 4 แขวง รวมบางบอนเหนือและบางบอนใต้',
  'bb5-src-bma-soi5': 'ชื่อบางบอน 5 ซอย 5 ในโครงการ กทม. และรายงานงานลงวันที่',
  'bb5-src-bma-bridge': 'ชื่อถนนบางบอน 5 และสะพานข้ามคลองที่ระบุชื่อ',
  'bb5-src-iconrich-collision': 'ที่อยู่ในสมุทรสาครที่ใช้ชื่อถนนและซอยคล้ายกัน',
  'bb5-src-yellowpages': 'การใช้คำว่าบางบอน 5 ซอย 5 ในที่อยู่ธุรกิจหนึ่งแห่ง',
  'bb5-src-thairath-mwa': 'การใช้ชื่อบางบอน 5 และซอย 5 ในรายงานร่วมสมัยหนึ่งชิ้น',
  'bpw-src-bma-admin': 'แขวงบางไผ่ในรายชื่อ 4 แขวงของเขตบางแค',
  'bpw-src-bma-school': 'โรงเรียนและที่อยู่ที่ใช้ชื่อบางไผ่',
  'bpw-src-bma-health': 'ศูนย์บริการสาขาบางไผ่และพื้นที่หมู่ 1–2 ที่หน่วยงานระบุ',
  'bpw-src-mrta': 'สถานีคลองบางไผ่ที่อยู่ในนนทบุรี',
  'bpw-src-phichit': 'เทศบาลชื่อบางไผ่อีกแห่งในจังหวัดพิจิตร',
  'bpw-src-sac-pdf': 'บริบทบางไผ่ในเอกสารเก่าที่ใช้ตามหาต้นทางต่อได้',
  'bpw-src-commons-sign': 'ป้ายและฉากฝั่งตะวันตกในภาพลงวันที่หนึ่งภาพ',
  'ptn-src-okmd-area': 'การค้าส่งเสื้อผ้าและชั้นอาหาร ร้านค้า และวัฒนธรรมหลายแบบ',
  'ptn-src-okmd-history': 'ที่มาของชื่อประตูน้ำและลำดับการเปลี่ยนแปลงที่ระบุช่วงเวลา',
  'ptn-src-nrct-thesis': 'หัวข้อและขอบเขตของงานศึกษาการพัฒนาย่านการค้าประตูน้ำ',
  'ptn-src-tat-2020': 'คำบรรยายตรอกค้าส่งและตลาดกลางแจ้งในปี 2563',
  'ptn-src-platinum': 'บทบาทห้างแฟชั่นขายส่ง–ปลีกในร่มหนึ่งแห่ง',
  'ptn-src-mrta-orange': 'โครงการรถไฟที่อยู่ระหว่างก่อสร้างบริเวณประตูน้ำ',
  'ptn-src-mrta-closure': 'ช่วงปิดสะพานตามประกาศและการใช้ทางระดับพื้นตามสัญญาณ',
  'ptn-src-khaosod-closure': 'ช่วงเวลาปิดที่รายงานและความต่างระหว่างสะพานกับทางระดับพื้น',
  'ptn-src-pptv-closure': 'คำแถลงเรื่องช่วงปิดที่เผยแพร่ซ้ำพร้อมที่มา',
  'ptn-src-reddit-morning': 'คำถามร่วมสมัยว่าคำแนะนำตลาดเช้าเดิมยังใช้ได้หรือไม่',
  'pps-src-bts': 'การสะกด Phrom Phong และรหัส E5 ของผู้ให้บริการ',
  'pps-src-bma-admin': 'ชื่อแขวง 3 แขวงและคำบรรยายขอบเขตริมสุขุมวิทของเขตคลองเตย',
  'pps-src-propertyscout': 'หน้าคู่มือทำเลของ PropertyScout ใช้ชื่อพร้อมพงษ์กับพื้นที่ตลาดอสังหาริมทรัพย์แบบกว้างหนึ่งแบบ',
  'pps-src-wongnai': 'การใช้ชื่อภูมิภาคพร้อมพงษ์ในหน้าค้นหาร้านค้า',
  'pps-src-reddit-sois': 'ความเห็นต่างเรื่องทางเท้าเฉพาะซอยและข้อกังวลเรื่องการขออนุญาตถ่ายภาพ',
  'pps-src-reddit-posts': 'คำถามเรื่องเสาบนทางเท้าและผลต่อวีลแชร์หรือรถเข็น',
  'npr-src-sac': 'ประวัติชื่อถนนปี 2506 และความทรงจำโรงหนังออสการ์ช่วงทศวรรษ 2510–2520',
  'npr-src-huai': 'ชื่อถนนในช่วงหนึ่งของเขตห้วยขวางและที่อยู่หน่วยงานหลายแห่ง',
  'npr-src-health2': 'ชื่อถนนเพชรบุรีตัดใหม่ในที่อยู่หนึ่งแห่งของเขตราชเทวี',
  'npr-src-cityplan': 'ชื่อถนนเพชรบุรีตัดใหม่บนแผนที่ของกรุงเทพมหานคร',
  'npr-src-mrta': 'สถานีเพชรบุรี BL21 หนึ่งจุดที่แยกอโศก–เพชรบุรี',
})
