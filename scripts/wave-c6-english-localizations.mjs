// Human-authored English counterparts for Wave C6. Each translated claim is
// bound to the same canonical claim ID and source IDs as Thai. The four
// source-limited pages deliberately retain zero route stops and null duration;
// Bang Yi Kan-North remains an evidence pack with no trip language.

import { c6NoticingEvidenceStatus, c6ReaderSurfaces } from './wave-c6-reader-surfaces.mjs'
import { applyC6QualityMaxEnglishEntries } from './wave-c6-quality-max-remediation.mjs'

const entries = {
  'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': {
    claims: {
      'tha-claim-exits': 'BEM’s station page divides Tha Phra into five exits: Exits 1, 2A, 2B, 3 and 4 point to different sides of the road and different groups of places.',
      'tha-claim-facilities': 'BEM lists escalators at Exits 1, 2B, 3 and 4, and lifts and ramps at Exits 1, 3 and 4; this evidence ends with station equipment and does not establish a continuous pavement beyond it.',
      'tha-claim-temple-distance': 'BEM’s popular-place page describes Wat Tha Phra as approximately 500 metres from Exit 1, but it does not establish the surface, crossings, current opening or permission to photograph rites.',
      'tha-claim-police-list': 'A Tha Phra Metropolitan Police Station page dates its population context to April 2025 and calls MRT Tha Phra, Wat Tha Phra and Wat Pradu Chimphli important places in its jurisdiction; that is not a tourism-route endorsement.',
      'tha-claim-luangpho-event': 'A Bangkok Yai District Office item dated 15 April 2022 records worship, gold-leaf and a robe procession for Luang Pho Kesorn. That one event is not an everyday ceremony schedule or permission to enter a temple.',
      'tha-claim-decision': 'The opened evidence supports reading Tha Phra as a place to choose a side before descending, rather than an invitation to collect a market, temples, the district office and a shopping centre in one outing.',
    },
    reader: {
      scopeNote: 'This edition reads Tha Phra station and junction through exit signs and named institutions. Its reference line is not a neighbourhood or administrative boundary.',
      truthStatement: 'Tha Phra’s charm begins with choosing the right side, not trying to collect every name on the sign.',
      quickAnswer: 'Best for a no-car reader willing to choose one side after checking the crossing and return. It is not yet suitable for anyone who needs continuous step-free access or a fixed schedule.',
      goodFor: 'Readers interested in station design, junction decisions and the relationship among rail, temples, markets and city services.',
      lessIdealFor: 'Wheelchair users or slower walkers who need a continuous verified path, and anyone expecting every side in one outing.',
      friction: 'Station equipment does not answer the pavement, crossing, shade, seating, toilet, opening or after-dark return questions.',
      headline: 'Before descending at Tha Phra, let the sign ask which side you need',
      pullLine: 'One station does not make the city easy to walk; it can stop us from pretending that every listed place belongs to the same outing.',
      paragraphs: [
        { lead: 'Tha Phra becomes interesting while you are still in front of the wayfinding board.', claimIds: ['tha-claim-exits', 'tha-claim-facilities'] },
        { lead: 'The temple side carries one precise distance and several practical unknowns.', claimIds: ['tha-claim-temple-distance', 'tha-claim-police-list'] },
        { lead: 'One dated ceremony adds context without becoming an everyday programme.', claimIds: ['tha-claim-luangpho-event', 'tha-claim-decision'] },
      ],
      chapters: [
        { chapterId: 'tha-scene-sign', kicker: 'The sign before the street', title: 'Five exits are five decisions', claimIds: ['tha-claim-exits', 'tha-claim-facilities'], respectNote: 'Read without blocking passengers or the lift and stair approaches.' },
        { chapterId: 'tha-scene-temple', kicker: 'Distance is not a path', title: 'Five hundred metres still contains questions', claimIds: ['tha-claim-temple-distance', 'tha-claim-police-list'], respectNote: 'Let current notices, worship and stewards set the visitor’s distance.' },
        { chapterId: 'tha-scene-memory', kicker: 'A ceremony date is not every day', title: 'Keep the event with its date', claimIds: ['tha-claim-luangpho-event', 'tha-claim-decision'] },
      ],
      route: {
        mapNote: 'Map points show relationships only; they do not certify a path or right of entry.',
        arrival: 'No arrival plan is offered until one option is evidenced together with its crossing and return.',
        timing: 'No duration is offered while opening, surface and crossing conditions remain unresolved.',
        friction: 'The missing checks cover crossings, kerbs, shade, seating, toilets, temple and market access, and the return.',
      },
      limitations: ['No route or duration: crossings and onward paths are still unknown.', 'Station equipment does not show a continuous step-free path.', 'A 15 April 2022 ceremony item does not supply today’s temple opening or programme.'],
      respect: ['Keep station circulation clear.', 'Worship takes priority over photographs.', 'A name on a sign is not permission to enter.'],
      faqs: [['Which exits have lifts?', 'BEM lists lifts and ramps at Exits 1, 3 and 4; recheck their status and the onward path.'], ['Can I simply walk from Exit 1 to Wat Tha Phra?', 'BEM gives an approximate 500-metre lead, but the crossings, surface, opening and worship access are unresolved.'], ['Why is there no route?', 'Station evidence does not yet establish a usable path from start to return.'], ['Is there a usable image?', 'The file has creator, licence, date and dimensions, but direct-original, camera location, privacy and story fit are incomplete.']],
    },
  },

  '9d4e1da3-399c-4be3-a49e-60291297a750': {
    claims: {
      'btt-claim-enforcement': 'Pathum Wan District previously instructed shops to stay within building lines, keep walking space clear, manage motorcycles and objects on pavements, and control wastewater; this documents dated management, not a promise that every block is clear today.',
      'btt-claim-branding': 'Chulalongkorn University says that on 9 July 2025 its team and PMCU worked with food-business partners and tenants on place branding; this is the owner and participant view, not proof that benefits were evenly shared.',
      'btt-claim-operators': 'A Ministry of Commerce meeting record from August 2025 records operator concerns about spending power and costs; figures on the page were reported by participants and are not independently audited footfall.',
      'btt-claim-turnover': 'Thai PBS reported business turnover and closures in 2025 together with differing views of the area’s management model; it is a time-bounded report, not a register of businesses open today.',
      'btt-claim-rent': 'Thairath Money interviews retain named accounts of rent and tenant pressure, so they should be read as dated experiences rather than the condition of every operator.',
      'btt-claim-food-signals': 'Thai PBS and Wongnai show that Banthat Thong is often framed through food and restaurant lists, while the dated 2024 Thai PBS programme also points to older community life and non-food businesses. These sources do not establish current hours, current quality, a usable path or a duty to collect every restaurant.',
      'btt-claim-synthesis': 'Read together, the district, owner, operator and newsroom evidence places Banthat Thong’s liveliness beside pavement management, business costs and views that do not speak with one voice.',
    },
    reader: {
      scopeNote: 'This edition reads Banthat Thong through pavement work, owner framing, operator accounts and dated food signals. It does not assume that the whole road shares one condition.',
      truthStatement: 'Banthat Thong is compelling because appetite, city work and business pressure occupy the same road.',
      quickAnswer: 'Best for a food-focused reader willing to hear several voices and choose one purposeful meal after checking the restaurant and return. It is a poor fit for queue-, noise- or scent-averse readers and anyone needing a verified step-free path.',
      goodFor: 'Food readers interested in work, city management and the costs of popularity rather than a trophy list.',
      lessIdealFor: 'Queue-averse, noise- or scent-sensitive readers, slower walkers and anyone seeking a quiet or fully verified evening.',
      friction: 'The evidence does not yet verify current pavements, crossings, queues, odour, noise, toilets, seating, individual openings or a return from each part of the road.',
      headline: 'Liveliness has costs—and diners should learn to read them',
      pullLine: 'Banthat Thong has flavour, but an honest story listens to owners, tenants, workers and pavements.',
      paragraphs: [
        { lead: 'Appetite is an honest doorway, but it should not be the whole story.', claimIds: ['btt-claim-enforcement', 'btt-claim-synthesis'] },
        { lead: 'Development language and cost pressure belong on the same page.', claimIds: ['btt-claim-branding', 'btt-claim-operators', 'btt-claim-turnover'] },
        { lead: 'A purposeful meal is more respectful than a checklist when current venue facts are still missing.', claimIds: ['btt-claim-rent', 'btt-claim-food-signals'] },
      ],
      chapters: [
        { chapterId: 'btt-scene-footpath', kicker: 'Popularity creates work', title: 'The pavement is not spare space for shops or visitors', claimIds: ['btt-claim-enforcement', 'btt-claim-synthesis'], respectNote: 'Do not wait or photograph in shop thresholds, walking space or waste-service points.' },
        { chapterId: 'btt-scene-voices', kicker: 'Owner and tenant views may differ', title: 'Branding has to sit beside costs', claimIds: ['btt-claim-branding', 'btt-claim-operators', 'btt-claim-turnover'] },
        { chapterId: 'btt-scene-choice', kicker: 'One intentional meal', title: 'A restaurant list should not become a trophy cabinet', claimIds: ['btt-claim-rent', 'btt-claim-food-signals'], respectNote: 'Buy with purpose and give workers the route before your queue or camera.' },
      ],
      route: {
        mapNote: 'The road-level evidence shows relationships and competing voices, not a verified walk.',
        arrival: 'No arrival is recommended until one short section has a checked arrival, crossing and return.',
        timing: 'No duration is offered without current restaurants and observed conditions for the chosen time.',
        friction: 'Pavements, crossings, queues, scent, noise and current business status can all change the decision.',
      },
      limitations: ['No route or duration: current street and venue evidence is incomplete.', 'Business and enforcement evidence is time-bounded.', 'Thai PBS, Wongnai and Reddit provide dated framing, discovery or perception signals—not operating or quality guarantees.', 'The 2020 pre-dawn image cannot represent the current evening.'],
      respect: ['Keep pavements, shop entrances and service points clear.', 'Do not photograph workers closely without consent.', 'Choose from current owner information, not an old list.'],
      faqs: [['Which restaurant is best?', 'This evidence does not support a ranking; current owner information, the queue and your actual needs should govern the choice.'], ['Can I walk the entire road?', 'Not responsibly from this evidence; pavement and crossing conditions are not verified along the full length.'], ['Why discuss rent and wastewater on a food page?', 'Popularity affects workers, residents and city services, so a responsible choice has to see those costs.'], ['Is there a current evening image?', 'No. The inspected 2020 file is pre-dawn, has no camera coordinate and is a poor fit for today’s evening story.']],
    },
  },

  'b96bc794-3afb-46fe-aa5c-55e6a6e67be9': {
    claims: {
      'byk-claim-bem-name': 'BEM uses “Bang Yi Khan” for station BL05 and does not include “North” in the station name.',
      'byk-claim-mrta-name': 'MRTA’s station inventory confirms only “Bang Yi Khan (BL05)” and does not authorise “Bang Yi Kan-North.”',
      'byk-claim-khwaeng': 'Bangkok’s planning map uses the name “Khwaeng Bang Yi Khan” and does not show an official unit named “Bang Yi Kan-North.”',
      'byk-claim-community': 'The SAC record uses “Bang Yi Khan community” at its own record grain and contains incomplete sections, so it cannot supply the meaning of “North.”',
      'byk-claim-specific-communities': 'Ban Pun and Wat Dao Duengsaram appear as specifically named communities on separate records; neither name may stand in for the whole “Bang Yi Kan-North” area.',
      'byk-claim-unresolved': 'Across the opened BEM, MRTA, Bangkok planning and community pages, the names found are “Bang Yi Khan” or specific community names; no page in this evidence set confirms “Bang Yi Kan-North” as an official or collectively accepted local name.',
    },
    pack: {
      label: 'The dataset label “Bang Yi Kan-North” still has no opened evidence identifying who created it, what geographic grain it denotes or how local people accept it.',
      reason: 'Authority pages use Bang Yi Khan without the directional suffix, while community records use broader or specific community names.',
      knownTitle: 'What the opened pages actually name',
      questionTitle: 'Questions the name owner must resolve',
      safeTitle: 'Safe use now',
      questions: ['Trace the source and owner of the North suffix.', 'Define its intended grain relative to Khwaeng Bang Yi Khan.', 'Ask how Ban Pun, Wat Dao Duengsaram and other communities relate to the proposed name without being collapsed into it.', 'Regenerate the map data, then validate a readable name with both authority and local evidence.'],
      safeUse: 'Use this pack only to resolve the data label. It contains no arrival, route, duration, visit instruction or hero image.',
      nextAction: 'The data team should recover the suffix provenance, request dated authority and local validation, and correct the name and map data before any other content type is considered.',
    },
  },

  'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': {
    claims: {
      'wat-claim-exits': 'Station information separates Wat Mangkon into three directions: Exit 1 for Charoen Krung Road, Exit 2 for Wat Kanmatuyaram and Exit 3 for Wat Mangkon Kamalawat; those names do not establish a continuous path or a crowd level.',
      'wat-claim-temple-identity': 'Thailand Tourism Directory identifies Wat Mangkon Kamalawat with the Chinese Buddhist order in Thailand, but current opening, ceremonies and photography etiquette require a live temple check.',
      'wat-claim-ritual-goods': 'A SAC article dated 31 March 2022 describes ritual paper and offering-goods work in Charoen Chai and says the conservation group used Ban Kao Lao Rueang for cultural, craft and tradition activities. The article does not state that shops or the activity space are open today.',
      'wat-claim-performance': 'Bangkok exposes bookable music-performance windows in front of Wat Mangkon station under platform conditions; this establishes managed space, not a promise that a performance will be present.',
      'wat-claim-event': 'A Government Public Relations Department item from January 2025 provides dated Chinese New Year and ceremony context, so its festival scene must not stand in for an ordinary day.',
      'wat-claim-crowd': 'The opened reviews and video include both crowd-pressure signals and quieter weekday experiences, but they are dated user experiences rather than current proof that Wat Mangkon is always busy or always quiet.',
      'wat-claim-synthesis': 'The evidence supports reading Wat Mangkon at the seam of station infrastructure, worship, ritual-goods work and managed performance space, without turning them into one food-and-sightseeing route.',
    },
    reader: {
      scopeNote: 'This edition reads the seam among Wat Mangkon station, Wat Mangkon Kamalawat, Charoen Chai and a managed public frontage. It is not a story about all of Yaowarat.',
      truthStatement: 'Wat Mangkon becomes legible when arrival, worship and ritual work are allowed to keep different rhythms and permissions.',
      quickAnswer: 'Best for a reader who wants to understand the station–temple–work seam respectfully. It is not yet suitable for anyone needing fixed hours, low crowds, continuous step-free access or a ready food route.',
      goodFor: 'Readers interested in stations, active religion, ritual-goods work and public-space governance rather than a food list.',
      lessIdealFor: 'Smoke- or crowd-sensitive readers and anyone who needs verified temple opening, toilets, seating or a continuous path.',
      friction: 'Crossings, temple thresholds, ceremonies, incense, crowding, toilets, seating and a quiet return remain live questions.',
      headline: 'Leave the station more slowly, then let worship set the distance',
      pullLine: 'Things that sit close together on a map do not grant visitors the same permissions.',
      paragraphs: [
        { lead: 'The exit board is useful only when it does not pretend to be a route.', claimIds: ['wat-claim-exits', 'wat-claim-synthesis'] },
        { lead: 'The heart of this story is refusing to turn an active religious place into scenery.', claimIds: ['wat-claim-temple-identity', 'wat-claim-ritual-goods'] },
        { lead: 'Time changes the meaning of the frontage, the crowd and the photographs.', claimIds: ['wat-claim-performance', 'wat-claim-event', 'wat-claim-crowd'] },
      ],
      chapters: [
        { chapterId: 'wat-scene-arrival', kicker: 'An exit is not a route', title: 'Three station directions have different jobs', claimIds: ['wat-claim-exits', 'wat-claim-synthesis'] },
        { chapterId: 'wat-scene-worship-work', kicker: 'Rites before photographs', title: 'Ritual goods are also everyday work', claimIds: ['wat-claim-temple-identity', 'wat-claim-ritual-goods'], respectNote: 'Stop outside when current signs or ceremonies do not invite entry, and do not photograph workers or worshippers closely without consent.' },
        { chapterId: 'wat-scene-time', kicker: 'A festival is not every day', title: 'Performance space and crowds need dates', claimIds: ['wat-claim-performance', 'wat-claim-event', 'wat-claim-crowd'] },
      ],
      route: {
        mapNote: 'Station, temple, work and managed frontage are related evidence points, not a certified walk.',
        arrival: 'No arrival plan is offered until a crossing, temple threshold and quiet return are checked together.',
        timing: 'No duration is offered because worship, crowding and access change with the day.',
        friction: 'Crossings, worship conditions, incense, crowding, toilets, seating and the return can all end the visit.',
      },
      limitations: ['No route or duration: crossings, worship and crowd conditions are unverified.', 'The Charoen Chai record is old and place-specific.', 'A bookable frontage does not promise a performance.', 'Festivals and reviews do not describe every day.'],
      respect: ['Worship comes before photography.', 'Do not photograph faces or rites closely without consent.', 'Keep ritual-goods work and managed performance space clear.'],
      faqs: [['Which exit points toward Wat Mangkon Kamalawat?', 'Station information names Exit 3, but this edition does not certify the crossing, step-free path or temple opening.'], ['Will there be music outside the station?', 'The space can be booked under Bangkok’s conditions; that does not mean a performance will be present.'], ['Are weekdays always quiet?', 'No. User signals differ and the 2025 event material is dated; current conditions need checking.'], ['Why is there no food route?', 'The strongest evidence supports a story about arrival, worship, work and managed space—not a current restaurant itinerary.']],
    },
  },

  '7430567c-5878-422e-97ba-2dbad5f0d9fe': {
    claims: {
      'sri-claim-parkride': 'EBM says the Si Iam park-and-ride has seven storeys, approximately 2,828 parking spaces and a level-three station connection; these are operator statements, while current fees, availability and conditions need a live check.',
      'sri-claim-depot': 'EBM’s system page places the maintenance depot near Srinagarindra–Bang Na-Trat, the park-and-ride and Si Iam station, but the depot is not a public visitor place.',
      'sri-claim-transit-cap': 'MRTA provides Yellow Line and Si Iam context while the timetable sits on a changeable operator page, so frequency and operating times should not be frozen into evergreen prose.',
      'sri-claim-temple-name': 'A Bangkok canal study mentions Wat Sri Iam and the older name “Wat Sri Iam Watthanaram” in a wider planning-study context; it does not establish current temple opening or a right of entry.',
      'sri-claim-flood-cap': 'A Bangkok list contains a dated flood-mitigation entry for Srinagarindra Road in front of Wat Sri Iam, but it does not show that the place is flooded today or safe from flooding.',
      'sri-claim-central': 'The owner page establishes Central Bangna’s identity, but the shuttle post found in research has an unresolved year and current status, so it cannot promise a connection on the reader’s day.',
      'sri-claim-synthesis': 'The evidence separates Si Iam into at least three different jobs—rail and park-and-ride transfer, a temple edge and the Central Bangna commercial cluster—but does not establish enough crossings or current transfer evidence to combine them into one walking trip.',
    },
    reader: {
      scopeNote: 'This edition separates the station and park-and-ride, the Wat Sri Iam edge and Central Bangna even though they sit within the same story frame.',
      truthStatement: 'Si Iam is not one walk; rail transfer, worship and commerce each require a different evidence set.',
      quickAnswer: 'Best for a no-car reader deciding on one purpose before verifying a transfer. It is not suitable for anyone expecting a comfortable station–temple–Central walk or relying on an unconfirmed shuttle.',
      goodFor: 'Readers interested in transfer infrastructure and in separating operator facts from hoped-for walking links.',
      lessIdealFor: 'Heat-, rain- or major-road-sensitive readers and anyone needing current crossings, a shuttle or continuous step-free access.',
      friction: 'Major roads, crossings, heat, rain, shuttle status, temple access, toilets, seating and each return remain unresolved.',
      headline: 'Sharing one frame does not make these places one responsible walk',
      pullLine: 'Si Iam becomes clearer when purpose is separated from the connection we hope exists.',
      paragraphs: [
        { lead: 'The useful small facts here describe a transport system, not an invitation to walk onward.', claimIds: ['sri-claim-parkride', 'sri-claim-depot', 'sri-claim-transit-cap'] },
        { lead: 'The temple edge belongs to a different evidentiary and practical decision.', claimIds: ['sri-claim-temple-name', 'sri-claim-flood-cap'] },
        { lead: 'The commercial cluster is real, but the dependable bridge to it is not yet in the evidence.', claimIds: ['sri-claim-central', 'sri-claim-synthesis'] },
      ],
      chapters: [
        { chapterId: 'sri-scene-interchange', kicker: 'Structure versus use', title: 'Park-and-ride infrastructure is not an onward invitation', claimIds: ['sri-claim-parkride', 'sri-claim-depot', 'sri-claim-transit-cap'] },
        { chapterId: 'sri-scene-temple-rain', kicker: 'Old names and risk lists have dates', title: 'Keep the temple edge separate from planning evidence', claimIds: ['sri-claim-temple-name', 'sri-claim-flood-cap'], respectNote: 'Let current temple signs and ceremonies govern entry, and stop when rain or crossings are unsuitable.' },
        { chapterId: 'sri-scene-separate-purpose', kicker: 'Near is not connected', title: 'Choose one purpose before seeking the link', claimIds: ['sri-claim-central', 'sri-claim-synthesis'] },
      ],
      route: {
        mapNote: 'Station and Central points may sit inside the same reference frame without a certified connection.',
        arrival: 'No arrival plan is offered until one purpose has a current transfer or a checked crossing and return.',
        timing: 'No duration is offered while timetable, shuttle, temple and weather conditions remain unresolved.',
        friction: 'Major roads, crossings, heat, rain, shuttle status, temple access, toilets and the return can all change the decision.',
      },
      limitations: ['No route or duration: crossings and transfers are unverified.', 'Train times, parking fees, availability and conditions require live checks.', 'Temple-name and flood records do not establish today’s access or weather condition.', 'The shuttle has no clearly dated current confirmation.'],
      respect: ['The maintenance depot is not a visitor place.', 'Worship takes priority over photography.', 'Do not turn passengers, workers or diners into scenery without consent.'],
      faqs: [['How large is the park-and-ride?', 'EBM states about 2,828 spaces over seven storeys; check current fees, availability and conditions.'], ['Can I walk from the station to Central Bangna?', 'This evidence does not establish the crossings, pavement, shade or return.'], ['Is the free shuttle running?', 'The post’s year and current status remain unresolved, so wait for dated owner confirmation.'], ['Does the flood list describe today?', 'No. It is a dated mitigation record, not a current report or forecast.']],
    },
  },
}

applyC6QualityMaxEnglishEntries(entries)

const unique = (values) => [...new Set(values)]
const sourceIdsForClaims = (claimIds, claimById) => unique(
  claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []),
)

const buildClaimRows = (definition, mappedClaims) => {
  const translatedIds = Object.keys(definition.claims).sort()
  const mappedIds = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(translatedIds) !== JSON.stringify(mappedIds)) {
    throw new Error(`C6 English claim parity mismatch: ${JSON.stringify({ translatedIds, mappedIds })}`)
  }
  return mappedClaims.map((row) => ({
    claimId: row.claimId,
    text: definition.claims[row.claimId],
    sourceIds: row.sourceIds,
  }))
}

const buildNormalLocalization = (definition, thaiBody, claimRows, surface) => {
  const claimById = new Map(claimRows.map((row) => [row.claimId, row]))
  const evidence = (claimIds) => ({
    claimIds: [...new Set(claimIds)],
    sourceIds: sourceIdsForClaims(claimIds, claimById),
  })
  const chapters = definition.reader.chapters.map((row) => ({
    chapterId: row.chapterId,
    kicker: row.kicker,
    title: row.title,
    body: row.claimIds.map((claimId) => definition.claims[claimId]).join(' '),
    claimIds: row.claimIds,
    sourceIds: sourceIdsForClaims(row.claimIds, claimById),
    respectNote: row.respectNote || null,
  }))
  const paragraphs = definition.reader.paragraphs.map((row) => ({
    text: `${row.lead} ${row.claimIds.map((claimId) => definition.claims[claimId]).join(' ')}`,
    claimIds: row.claimIds,
    sourceIds: sourceIdsForClaims(row.claimIds, claimById),
  }))
  if ((thaiBody.supportedModules?.routeDraft?.stops || []).length !== 0) {
    throw new Error('C6 English localization requires the Thai route to remain empty')
  }
  if (thaiBody.supportedModules?.decision?.recommendedDuration !== null) {
    throw new Error('C6 English localization requires a null Thai duration')
  }
  const thaiModules = thaiBody.supportedModules
  const honestNoteClaimIds = definition.reader.honestNoteClaimIds
    || thaiModules.story.claimRefs.honestNote
  const honestNoteSourceIds = sourceIdsForClaims(honestNoteClaimIds, claimById)
  const aftertasteClaimIds = definition.reader.aftertasteClaimIds
  const aftertasteSourceIds = sourceIdsForClaims(aftertasteClaimIds, claimById)
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: claimRows,
    supportedModules: {
      evidenceBindingContractVersion: thaiModules.evidenceBindingContractVersion,
      scopeNote: definition.reader.scopeNote,
      claimRefs: thaiModules.claimRefs,
      sourceRefs: thaiModules.sourceRefs,
      evidenceStatus: thaiModules.evidenceStatus,
      identity: {
        truthStatement: definition.reader.truthStatement,
        quickAnswer: definition.reader.quickAnswer,
        claimRefs: thaiModules.identity.claimRefs,
        sourceRefs: thaiModules.identity.sourceRefs,
        evidenceStatus: thaiModules.identity.evidenceStatus,
      },
      decision: {
        goodFor: definition.reader.goodFor,
        lessIdealFor: definition.reader.lessIdealFor,
        recommendedDuration: null,
        mainFriction: definition.reader.friction,
        claimRefs: thaiModules.decision.claimRefs,
        sourceRefs: thaiModules.decision.sourceRefs,
        evidenceStatus: thaiModules.decision.evidenceStatus,
      },
      story: {
        headline: definition.reader.headline,
        pullLine: definition.reader.pullLine,
        paragraphs,
        chapters,
        honestNote: definition.reader.limitations.join(' '),
        aftertaste: definition.reader.aftertaste,
        claimRefs: {
          ...thaiModules.story.claimRefs,
          honestNote: honestNoteClaimIds,
          aftertaste: aftertasteClaimIds,
        },
        sourceRefs: {
          ...thaiModules.story.sourceRefs,
          honestNote: honestNoteSourceIds,
          aftertaste: aftertasteSourceIds,
        },
        evidenceStatus: {
          ...thaiModules.story.evidenceStatus,
          honestNote: 'editorial_limit_from_bound_claims',
          aftertaste: 'editorial_synthesis_from_bound_claims',
        },
      },
      routeDraft: {
        routeWithheld: true,
        title: 'No route until crossings and a return are known',
        mapNote: definition.reader.route.mapNote,
        arrival: definition.reader.route.arrival,
        timing: definition.reader.route.timing,
        friction: definition.reader.route.friction,
        stops: [],
        claimRefs: thaiModules.routeDraft.claimRefs,
        sourceRefs: thaiModules.routeDraft.sourceRefs,
        evidenceStatus: thaiModules.routeDraft.evidenceStatus,
      },
      noticingDraft: claimRows.map((row) => ({
        noticingId: `${row.claimId.split('-claim-')[0]}-noticing-${row.claimId.split('-claim-')[1]}`,
        title: surface.noticingTitles[row.claimId].en,
        detail: definition.claims[row.claimId],
        claimIds: [row.claimId],
        sourceIds: row.sourceIds,
        evidenceStatus: c6NoticingEvidenceStatus(row.claimId),
      })),
      comfortRespectDraft: {
        items: surface.respect.map((row, index) => ({
          respectId: `${row.claimIds[0].split('-claim-')[0]}-respect-${index + 1}`,
          title: row.titleEn,
          note: row.noteEn,
          ...evidence(row.claimIds),
          guidanceStatus: 'editorial_guidance_from_bound_context',
        })),
      },
      faqDrafts: definition.reader.faqs.map(([q, a, claimIds = []]) => ({
        q,
        a,
        claimIds,
        sourceIds: sourceIdsForClaims(claimIds, claimById),
        evidenceStatus: claimIds.length ? 'reader_guidance_from_bound_claims' : 'reader_guidance',
      })),
    },
    limitations: definition.reader.limitations,
  }
}

const buildPackLocalization = (definition, claimRows) => {
  const claimById = new Map(claimRows.map((row) => [row.claimId, row]))
  const bind = (text, claimIds) => ({
    text,
    claimIds,
    sourceIds: sourceIdsForClaims(claimIds, claimById),
    evidenceStatus: 'reader_copy_from_bound_claims',
  })
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: claimRows,
    publicSeed: {
      label: bind(definition.pack.label, definition.pack.labelClaimIds),
      reason: bind(definition.pack.reason, definition.pack.reasonClaimIds),
      knownTitle: definition.pack.knownTitle,
      questionTitle: definition.pack.questionTitle,
      safeTitle: definition.pack.safeTitle,
      known: claimRows.map((row) => ({ text: row.text, claimIds: [row.claimId], sourceIds: row.sourceIds })),
      questions: definition.pack.questions.map((text, index) => bind(
        text,
        definition.pack.questionClaimIds[index],
      )),
      safeUse: bind(definition.pack.safeUse, definition.pack.safeUseClaimIds),
      nextAction: bind(definition.pack.nextAction, definition.pack.nextActionClaimIds),
    },
  }
}

export function buildC6EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const definition = entries[localeId]
  if (!definition) return null
  const claimRows = buildClaimRows(
    definition,
    mappedClaims.map((row) => ({
      claimId: row.claimId,
      sourceIds: row.sourceIds || row.support?.map((support) => support.sourceId) || [],
    })),
  )
  const surfaceKey = ({
    'd60c3fef-11aa-4fc6-9c30-137ba2493bfe': 'tha',
    '9d4e1da3-399c-4be3-a49e-60291297a750': 'btt',
    'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663': 'wat',
    '7430567c-5878-422e-97ba-2dbad5f0d9fe': 'sri',
  })[localeId]
  const surface = c6ReaderSurfaces[surfaceKey]
  return thaiBody.kind === 'source_limited_planning_draft'
    ? buildNormalLocalization(definition, thaiBody, claimRows, surface)
    : buildPackLocalization(definition, claimRows)
}

export const c6EnglishLocaleIds = Object.freeze(Object.keys(entries))
