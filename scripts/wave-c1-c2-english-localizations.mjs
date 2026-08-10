// Human-authored English reader localizations for the exact Wave C1+C2 claim
// sets. These are not automatic translations. The builders bind every English
// claim to the same canonical claim ID and source IDs as Thai, then preserve the
// Thai route candidate IDs and source bindings.

import { buildEvidenceBoundReaderItems } from './wave-c1-c2-noticing-respect-bindings.mjs'
import { applyC1QualityMaxEnglishEntries } from './wave-c1-quality-max-remediation.mjs'
import {
  applyEditorialRouteWithholding,
  editorialRouteWithholdingLimitations,
} from './wave-c1-c2-editorial-route-withholding.mjs'

const entries = {
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    claims: {
      'wang-claim-routes': 'The Siriraj Museum market page says Wang Lang 1 links Phran Nok Road with Wat Rakhang, while Arun Amarin Soi 22 is another market entrance.',
      'wang-claim-arrival': 'Siriraj’s directions page, which warns that its information is being revised, gives two public-transport approaches: BTS Saphan Taksin Exit 2 followed by a boat to Wang Lang or Thonburi Railway pier, and MRT Fai Chai Exit 1 followed by a bus on Phran Nok Road.',
      'wang-claim-museums': 'The Siriraj Museums page checked on 10 August 2569 (2026) names Siriraj Pimukhsthan Museum and Siriraj Medical Museum at the same Wang Lang Road address.',
      'wang-claim-work': 'A Thai PBS programme dated 28 March 2563 (2020) told its Wang Lang story through vendors, a workspace owner and a parking worker.',
      'wang-claim-friction': 'One Wongnai review dated 18 August 2568 (2025) described Wang Lang 1 as narrow, with people, motorcycles and carts sharing the lane after rain.',
      'wang-claim-temple': 'A DASTA page identifies Wat Rakhang Khositaram Woramahawihan (วัดระฆังโฆสิตารามวรมหาวิหาร) as a riverside religious institution distinct from the market and Siriraj grounds.',
      'wang-claim-station': 'A State Railway of Thailand video dated 16 December 2560 (2017) distinguishes the present Thonburi station from the former-station site beside Siriraj Pimukhsthan Museum.',
      'wang-claim-synthesis': 'The Siriraj and Thai PBS evidence lets this edition read Wang Lang as a market route, an approach to a medical institution and a place of work, without claiming that every group uses it in the same way every day.',
    },
    reader: {
      scopeNote: 'This edition stays with Wang Lang pier, the market entrances, the Siriraj edge and Wat Rakhang. Its reference line is not an administrative or community boundary.',
      truthStatement: 'Wang Lang is not just a food lane: it is a market route, a hospital approach and a place of work sharing a tight riverside edge.',
      quickAnswer: 'Best for an independent visitor willing to choose one arrival, read the flow before entering the market, and visit at most one museum. Recheck the return boat or bus and let hospital, work and worship movements take priority.',
      goodFor: 'Independent depth-seekers interested in how a market route also serves work, care and worship.',
      lessIdealFor: 'Anyone expecting a complete food list, a guaranteed boat service or every museum in one visit.',
      duration: 'Allow 2–3 hours for the short loop and one museum, including time to decide the outward and return legs; this range has not been field-timed.',
      friction: 'Siriraj warns that its directions are under revision, and one dated reviewer reports a narrow shared lane. Confirm the return and be ready to cut a stop.',
      headline: 'Read the route before you read the stalls',
      pullLine: 'Wang Lang becomes clearer when you notice who is moving through it, and why.',
      paragraphs: [
        { claimIds: ['wang-claim-routes'], lead: 'Two named entrances prevent the market from becoming a single generic alley.' },
        { claimIds: ['wang-claim-work', 'wang-claim-friction'], lead: 'Keep the dates attached: one edited programme shows named work roles in 2020; one review supplies a 2025 friction signal, not a verdict on every day.' },
        { claimIds: ['wang-claim-arrival', 'wang-claim-museums', 'wang-claim-temple'], lead: 'Choose the arrival and one museum deliberately, then keep attention and energy for the market flow and the temple threshold.' },
      ],
      chapters: [
        { chapterId: 'wang-scene-two-ways', title: 'The market has more than one axis', kicker: 'Two entrances', claimIds: ['wang-claim-routes'], respectNote: 'Pause outside the flow; do not block shopping, hospital or temple movements.' },
        { chapterId: 'wang-scene-work', title: 'One programme and one review are not every day', kicker: 'Work has a date', claimIds: ['wang-claim-work', 'wang-claim-friction'], respectNote: 'Do not seek out people from an old programme or turn someone’s work into a close-up backdrop.' },
        { chapterId: 'wang-scene-choice', title: 'A museum is a choice, not a collection task', kicker: 'Choose one', claimIds: ['wang-claim-museums'], respectNote: 'Check content, tickets, opening and access with the owner before committing.' },
      ],
      route: {
        title: 'A short river-edge loop with one museum choice',
        mapNote: 'Use the reference line only to keep this story compact; it is not a legal, land or community boundary.',
        arrival: 'Recheck Siriraj’s live directions, the outward leg and a return fallback before choosing the BTS–boat or MRT–bus approach.',
        timing: 'Allow 2–3 hours and omit the museum or temple edge if the return or shared-lane flow is uncertain.',
        friction: 'Boat and bus conditions change; the market lane also carries work and hospital-related movement.',
        stops: {
          'wang-cand-pier': ['Wang Lang pier edge', 'Confirm the return before leaving the pier and keep passenger circulation clear.'],
          'wang-cand-market-gate': ['Wang Lang market mouth', 'Watch the flow before entering; step aside rather than stopping in the working threshold.'],
          'wang-cand-market-lane': ['Wang Lang 1 lane', 'Treat the dated review as a prompt to yield, not proof of permanent crowding.'],
          'wang-cand-pimuhk': ['Siriraj Pimukhsthan Museum', 'Choose it only after the owner confirms opening, tickets, content fit and access.'],
          'wang-cand-wat-rakhang': ['Wat Rakhang threshold', 'Stop outside when worship, notices or the temple’s current guidance make entry inappropriate.'],
        },
      },
      limitations: ['Recheck the return boat or bus close to travel.', 'The 2025 Wongnai account is one person’s dated observation.', 'Museum opening, content fit and access remain live checks.'],
      respect: ['Give way to work and hospital movement.', 'Ask before photographing people or shop interiors.', 'Let worship and temple notices override the loop.'],
      faqs: [
        ['Which public-transport approach should I use?', 'Siriraj lists a BTS–boat and an MRT–bus approach, but warns that its directions are being revised. Check both the outward and return legs.'],
        ['Should I visit both museums?', 'No. The owner names two museums at the Wang Lang address; choose one after checking content, opening and tickets.'],
        ['Does one review prove the lane is always crowded?', 'No. It is one dated 2025 account used only as a friction signal.'],
        ['May I end at Wat Rakhang?', 'Only when current temple notices and worship conditions allow it; stopping outside is a complete ending.'],
      ],
    },
  },

  '4d458f6d-4930-4061-a260-e9238c2d6a8a': {
    claims: {
      'yak-claim-intersection': 'The SAC community database identifies Yaek Ban Kaek (แยกบ้านแขก) as the junction of Prajadhipok and Itsaraphap roads in Hiran Ruchi subdistrict.',
      'yak-claim-food': 'A Bangkok Metropolitan Administration report dated 15 March 2567 (2024) records a spot inspection of pavement food stalls around Yaek Ban Kaek.',
      'yak-claim-plurality': 'The SAC profile prepared and reviewed in 2566 (2023) treats Yaek Ban Kaek, Ban Somdet and Bang Sai Kai as related but distinct names.',
      'yak-claim-craft': 'The 2566 (2023) SAC profile records goldsmithing and a local name-origin account as history compiled by its authors.',
      'yak-claim-university': 'Ban Somdet Chaopraya Rajabhat University gives approaches from MRT Itsaraphap Exit 1 and BTS Wongwian Yai Exit 3, each with a last-mile transfer.',
      'yak-claim-article': 'A feature dated 17 August 2558 (2015) separately names Wat Bang Sai Kai, Nurul Mubeen Mosque and Saeng Sawang Church.',
      'yak-claim-mosque': 'The Tourism Authority of Thailand’s 2567 (2024) Mosque Tour guide asks visitors to dress modestly, behave respectfully and enquire in advance around important religious dates.',
      'yak-claim-stereotype': 'A 2560 (2017) Ban Somdet Chaopraya Rajabhat University study records the harm of generalising fear toward Muslim people in the Ban Somdet community.',
      'yak-claim-hiranruchi-name': 'A Sangha Supreme Council resolution dated 19 October 2555 (2012) uses the official name Wat Hiran Ruchi (วัดหิรัญรูจี), Hiran Ruchi subdistrict, Thon Buri district.',
      'yak-claim-current-road-check': 'MRTA announced on 9 July 2569 (2026) that Prajadhipok Road was diverted from Ban Kaek intersection toward Wongwian Yai, and on 14 July said safe reopening was still under consideration. Those dated notices do not establish the 10 August condition, so crossings, diversions and the return must be checked before fieldwork.',
    },
    pack: {
      knownTitle: 'What the opened sources establish',
      questionTitle: 'What field verification must settle',
      safeTitle: 'Safe use now',
      questions: ['Review the name and language with representatives of more than one local group.', 'Test crossings, surfaces and a return path from both MRT and BTS approaches at two times.', 'Ask each temple, mosque and university steward to confirm public thresholds and present rules.'],
      safeUse: 'Use these records to prepare questions, not to publish a route, duration or destination recommendation. Name acceptance, continuous access and institution rules remain unverified.',
      nextAction: 'Conduct a steward-reviewed name, crossing, surface, return and institution-threshold survey, then decide whether the page can become a story or must remain a field pack.',
    },
  },

  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    claims: {
      'sam-claim-station': 'BEM places Sam Yot station at the junction of Charoen Krung and Maha Chai roads and says its façade language refers to the reign of King Rama V.',
      'sam-claim-exits': 'BEM’s map sends Exit 1 toward Maha Chai Road, Yaek Sam Yot, Rommaninat Park and Khlong Thom; Exit 2 toward Charoen Krung Road; and Exit 3 toward Unakan Road, The Old Siam, Phahurat and Ban Mo.',
      'sam-claim-access': 'BEM lists a lift and ramp at Exit 2, but this proves only station elements, not continuous pavements, crossings or destination entrances.',
      'sam-claim-park': 'Bangkok’s Rommaninat Park page names Lan Na Pratu Khuk Kao, Lan Sang Samrit and an approximately 700–800 metre walking or running circuit.',
      'sam-claim-museum': 'The Department of Corrections reported on 29 September 2565 (2022) that objects had moved from the former Bangkok Remand Prison site to the new Corrections Museum in Nonthaburi after the old site closed in 2557 (2014).',
      'sam-claim-oldsiam': 'The live owner page confirms The Old Siam Plaza as a trading place, while BEM’s map places it in the Exit 3 direction.',
      'sam-claim-synthesis': 'Sam Yot can be read through things that look old but work in the present: a modern station uses historic architectural language, the former prison ground is a park, and the museum has moved away.',
      'sam-claim-park-hours-conflict': 'Two Bangkok pages opened on 10 August 2569 (2026) disagree on Rommaninat Park’s opening time: the public-space booking page says 05:00–21:00, while Greener Bangkok says 04:00–21:00. Check the park notice on the day instead of choosing the more convenient page.',
    },
    reader: {
      scopeNote: 'This edition uses the station, The Old Siam and Rommaninat Park as a compact relationship. The map line is not used to assert point containment while its registry record is under repair.',
      truthStatement: 'Sam Yot shows how a city can reuse historic language and a former prison site without pretending that the present is the past.',
      quickAnswer: 'Best for a 2–3 hour, one-direction reading from the station toward either working commerce or the park. Choose the exit by today’s lift, crossing and return conditions.',
      goodFor: 'Readers interested in adaptive reuse, station design and a short no-car city reading.',
      lessIdealFor: 'Anyone expecting a guaranteed step-free loop or the Corrections Museum to remain in the park.',
      duration: 'Allow 2–3 hours to choose an exit, follow one outward direction and rest in the park; this range has not been field-timed.',
      friction: 'A station lift does not prove the pavement and crossings beyond it. Check the outward and return path before committing.',
      headline: 'Ask what each old-looking thing does today',
      pullLine: 'Sam Yot does not need to impersonate the past; its changes are visible.',
      paragraphs: [
        { claimIds: ['sam-claim-station'], lead: 'The façade is a contemporary design choice, not evidence that the station building dates from Rama V.' },
        { claimIds: ['sam-claim-exits', 'sam-claim-access'], lead: 'Choose one direction and remember where the station evidence ends.' },
        { claimIds: ['sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'], lead: 'The named old-prison forecourt, the two conflicting city times and the museum’s move belong in the same decision.' },
      ],
      chapters: [
        { chapterId: 'sam-scene-station', title: 'Historic language, contemporary station', kicker: 'Appearance is not age', claimIds: ['sam-claim-station'] },
        { chapterId: 'sam-scene-commerce', title: 'The Old Siam is still a trading place', kicker: 'A working present', claimIds: ['sam-claim-oldsiam', 'sam-claim-exits'], respectNote: 'Give workers and shoppers the route; do not use a working entrance as a photo set.' },
        { chapterId: 'sam-scene-park', title: 'The old-prison gate forecourt is a named trace', kicker: 'Memory without a false museum', claimIds: ['sam-claim-park', 'sam-claim-park-hours-conflict', 'sam-claim-museum'] },
      ],
      route: {
        title: 'One station exit, one working edge, one park ending',
        mapNote: 'The current map line is not used to decide whether a point is inside or outside; the route relies on owner-named places and directions.',
        arrival: 'Use BEM’s exit map, then confirm the lift, crossing and a return path on the day.',
        timing: 'Allow 2–3 hours to choose an exit, follow one outward direction and rest in the park. Recheck the park notice because two city pages disagree on opening time.',
        friction: 'Station facilities do not guarantee the whole route, and the two city park pages disagree on opening time; return by the checked path rather than an uncertain shortcut.',
        stops: {
          'sam-cand-station': ['Sam Yot station', 'Read the façade as a modern reference to historic architecture, not as the age of the building.'],
          'sam-cand-exit2': ['Exit 2 edge on Charoen Krung Road', 'Use the station lift and ramp without assuming the onward pavement is continuous.'],
          'sam-cand-oldsiam': ['The Old Siam Plaza', 'Read current commerce from the public edge and keep entrances clear.'],
          'sam-cand-park-gate': ['Lan Na Pratu Khuk Kao in Rommaninat Park', 'Use the city’s exact name as a small historic trace; do not reconstruct a museum that has moved.'],
          'sam-cand-park': ['Rommaninat Park', 'Rest or take a short circuit under the park’s current rules, then return by the checked route.'],
        },
      },
      limitations: ['The map registry record still needs regeneration, so no public containment claim is made.', 'Exit 2 facilities do not prove continuous access beyond the station.', 'Park access and conditions require a live check.'],
      respect: ['Keep station and shop entrances clear.', 'Do not present the former prison as a current museum.', 'Use only paths and park areas open on the day.'],
      faqs: [['Is the station from the Rama V era?', 'No. BEM says the contemporary design refers to that period.'], ['Which exit has a lift?', 'BEM lists a lift and ramp at Exit 2; confirm status and do not infer the whole onward route.'], ['Is the Corrections Museum still here?', 'No. The Department of Corrections says the objects moved to the new museum in Nonthaburi.'], ['What if I cannot complete the loop?', 'Return by the route already checked; do not depend on an uncertain gate or shortcut.']],
    },
  },

  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    claims: {
      'ratch-claim-network': 'The Ratchaprasong Square Trade Association describes an 18-link walkway network and a direct connection with Chit Lom station as information about its district network.',
      'ratch-claim-shrine-walk': 'A Tourism Authority of Thailand item from 2560 (2017) proposed an eight-shrine route and mentioned 18 walkway links in Ratchaprasong.',
      'ratch-claim-access': 'A Bangkok study records tactile paving on only some pavement sections and describes R-Walk in two sections: Siam–Chit Lom and Ratchaprasong–Pratunam.',
      'ratch-claim-erawan': 'The Erawan Shrine owner page describes offerings and hired votive dance as organised activities with their own practitioners.',
      'ratch-claim-temple': 'The Wat Pathumwanaram and Pathum Wan District pages confirm the name Wat Pathumwanaram Ratchaworawihan (วัดปทุมวนารามราชวรวิหาร) and its place context; present hours, ceremonies, visitor rules and access still require a live temple check.',
      'ratch-claim-wayfinding': 'One Wongnai review dated 31 May 2568 (2025) records confusion between the names Gaysorn Village and Gaysorn Amarin.',
      'ratch-claim-synthesis': 'The evidence separates movement into two levels: the walkway network bridges some sections; at ground level, the Erawan owner confirms offering and votive-dance work, while this source set confirms only Wat Pathumwanaram’s name and place context.',
    },
    reader: {
      scopeNote: 'This is a reference frame for a two-level reading of Ratchaprasong, not an administrative, legal, land or community boundary.',
      truthStatement: 'Ratchaprasong is easiest to understand by separating the elevated network from the worship and work that take place at ground level.',
      quickAnswer: 'Best for an independent reader who can choose a level, recheck lifts and signs, and visit one worship edge without treating it as an ornament to shopping.',
      goodFor: 'No-car readers interested in wayfinding, access decisions and the work around a living shrine.',
      lessIdealFor: 'Anyone expecting the 18 links to guarantee an accessible end-to-end route or a current eight-shrine itinerary.',
      duration: 'Allow 2–3 hours for one chosen level, one worship edge and time to turn back when a gate or lift differs from the plan; this range has not been field-timed.',
      friction: 'Network-scale claims do not guarantee each pavement, lift or crossing, and similar commercial names can confuse wayfinding.',
      headline: 'Choose the level before the destination',
      pullLine: 'A walkway solves some crossings; it does not replace what happens on the ground.',
      paragraphs: [
        { claimIds: ['ratch-claim-network', 'ratch-claim-access'], lead: 'Eighteen links sound complete, but the city study keeps the access decision local and section by section.' },
        { claimIds: ['ratch-claim-erawan'], lead: 'Returning to ground level matters because offering and dance are organised work as well as worship.' },
        { claimIds: ['ratch-claim-shrine-walk', 'ratch-claim-temple'], lead: 'Keep the 2017 shrine route dated, and treat Wat Pathumwanaram only at the identity and live-check level this evidence supports.' },
      ],
      chapters: [
        { chapterId: 'ratch-scene-network', title: 'Eighteen links are not one person’s whole route', kicker: 'Network versus path', claimIds: ['ratch-claim-network', 'ratch-claim-access'] },
        { chapterId: 'ratch-scene-shrine', title: 'See the Erawan Shrine before the skyline', kicker: 'Worship and work', claimIds: ['ratch-claim-erawan'], respectNote: 'Do not block worshippers, offering work or dancers for a photograph.' },
        { chapterId: 'ratch-scene-dated-walk', title: 'Eight shrines in 2017 are not today’s checklist', kicker: 'Keep the date', claimIds: ['ratch-claim-shrine-walk', 'ratch-claim-temple'] },
      ],
      route: {
        title: 'A two-level decision with one ground-level worship stop',
        mapNote: 'Chit Lom station sits just outside the story reference edge and acts as a transfer gateway; no metre-level authority is implied.',
        arrival: 'At Chit Lom, choose ground or elevated movement only after checking signs, lifts and the intended return.',
        timing: 'Allow 2–3 hours, including time to turn back when a gate or lift differs from the plan, and finish after one worship edge rather than collecting every shrine.',
        friction: 'Tactile paving and vertical access are not continuous in the evidence; similar Gaysorn names can also misdirect.',
        stops: {
          'ratch-cand-chitlom': ['Chit Lom station edge', 'Choose the usable level and return before treating the network diagram as a route.'],
          'ratch-cand-gaysorn': ['Gaysorn Village and the R-Walk decision point', 'Read current signs carefully because a dated reviewer confused two Gaysorn names.'],
          'ratch-cand-overlook': ['Walkway edge above Ratchaprasong', 'Use the elevated view to understand the network, not to claim equal access for everyone.'],
          'ratch-cand-erawan': ['Erawan Shrine threshold', 'Yield to worship, offerings and dance work; do not make the shrine a decorative stop.'],
          'ratch-cand-wat': ['Wat Pathumwanaram threshold', 'Confirm present temple rules and access; its name and context do not promise an open visit.'],
        },
      },
      limitations: ['Check lifts, tactile routes and crossings on the day.', 'The eight-shrine route is a 2017 source layer, not a current itinerary.', 'Wat Pathumwanaram hours, ceremonies and access remain live checks.'],
      respect: ['Do not block shrine work or worship.', 'Treat tactile paving and lifts as access infrastructure, not photo details.', 'A temple threshold is complete when current access is unclear.'],
      faqs: [['Do the 18 links form a fully accessible route?', 'No. The network description and city study do not establish continuous access for each section.'], ['Is the eight-shrine walk current?', 'It is a Tourism Authority of Thailand route from 2017, kept only as a dated layer.'], ['What does the Erawan source prove?', 'It supports organised offerings and votive dance work, not every current rule or hour.'], ['May I continue to Wat Pathumwanaram?', 'Only after checking the temple’s present notices, ceremonies and access.']],
    },
  },

  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    claims: {
      'satu-claim-sidewalk': 'Bangkok’s FY 2567 (2024) expenditure-budget document records a Sathu Pradit Road pavement project from Ratchadaphisek Road to Rama III Road with a budget of 18,846,000 baht. This budget record establishes only the project entry, named road stretch and amount; it does not establish completion or current surfaces, ramps, crossings or access.',
      'satu-claim-maintenance': 'A Bangkok report from October 2568 (2025) mentions improvement work from Sathu Pradit Soi 12 to Ratchadaphisek Road.',
      'satu-claim-learning': 'The Bangkok Learning City page checked on 10 August 2569 (2026) uses the name Wat Dokmai Recreation Centre (ศูนย์นันทนาการวัดดอกไม้), gives the address Sathu Pradit 58, and lists an indoor multipurpose hall and 11 courses.',
      'satu-claim-brt-current': 'Bangkok’s project tracker, updated 21 July 2569 (2026), says the BRT system is operating under contract.',
      'satu-claim-brt-timetable': 'The BTS BRT timetable page explicitly says the displayed timetable took effect on 1 November 2564 (2021).',
      'satu-claim-brt-station': 'The operator’s BRT guide names Wat Dokmai station on the Sathorn–Ratchaphruek route.',
      'satu-claim-wat': 'Wikidata item Q16004169 places Wat Dokmai (วัดดอกไม้) in Bang Phongphang and provides a point sourced from the Geographic Names Server.',
      'satu-claim-synthesis': 'Wat Dokmai has three separately sourced layers: a BRT guide names Wat Dokmai station, a city page describes the recreation centre on Sathu Pradit 58, and a place record names Wat Dokmai with a reference point. These sources do not establish a connecting path, current hours, rules or permission to enter.',
    },
    reader: {
      scopeNote: 'This edition narrows long Sathu Pradit Road to a short Wat Dokmai verification loop. A northern project section and an approximate market pin are not stops.',
      truthStatement: 'The useful story here is not a whole-road rhythm but three separately supported anchors: a named BRT station, a city recreation centre and Wat Dokmai.',
      quickAnswer: 'Best for a short no-car check of transport and an ordinary city learning place. Verify the crossing, centre entrance, temple threshold and return before extending the loop.',
      goodFor: 'Independent readers interested in public transport, city learning and a modest institution-led loop.',
      lessIdealFor: 'Anyone seeking a verified market pin, a continuous walk along all of Sathu Pradit or guaranteed temple access.',
      duration: 'Allow 1.5–2 hours for the Wat Dokmai loop; this range has not been field-timed.',
      friction: 'The open timetable is dated 2021, while crossings, surfaces and both institution thresholds need same-day or field verification.',
      headline: 'A long road, a small set of facts',
      pullLine: 'At Wat Dokmai, separate what the sources name from what the street must still prove.',
      paragraphs: [
        { claimIds: ['satu-claim-learning'], lead: 'The indoor hall and 11 listed courses make the centre a concrete, ordinary learning anchor rather than a generic stop.' },
        { claimIds: ['satu-claim-brt-current', 'satu-claim-brt-timetable'], lead: 'System operation and a dated timetable are different kinds of evidence; recheck the live journey and return.' },
        { claimIds: ['satu-claim-brt-station', 'satu-claim-learning', 'satu-claim-wat', 'satu-claim-synthesis'], lead: 'The station, centre and temple are named separately. No source here proves a continuous path between them.' },
      ],
      chapters: [
        { chapterId: 'satu-scene-brt', title: 'Separate system operation from a 2021 timetable', kicker: 'Current signal, dated interface', claimIds: ['satu-claim-brt-current', 'satu-claim-brt-timetable'] },
        { chapterId: 'satu-scene-learning', title: 'A city page lists an indoor hall and 11 courses', kicker: 'Ordinary learning', claimIds: ['satu-claim-learning'], respectNote: 'Do not interrupt classes or photograph learners without consent.' },
        { chapterId: 'satu-scene-wat', title: 'A name and point do not grant entry', kicker: 'Temple threshold', claimIds: ['satu-claim-wat'], respectNote: 'Let current notices and ceremonies decide whether the visit ends outside.' },
      ],
      route: {
        title: 'Wat Dokmai: arrival, recreation centre and temple threshold',
        mapNote: 'This edition uses the station, centre, indoor hall and temple edge as verification points; the northern project section and approximate market pin are outside its visit scope.',
        arrival: 'The BMA tracker supports system-level operation in July 2026 and the older guide names Wat Dokmai station; check the timetable, fare, station access and return on the day.',
        timing: 'Allow 1.5–2 hours. If the station crossing or centre entrance is unsuitable, return without continuing to the temple.',
        friction: 'The displayed timetable dates from 2021, and there is no continuous surface, crossing or institution-entry evidence.',
        stops: {
          'satu-cand-brt': ['Wat Dokmai BRT station', 'Confirm the timetable, fare, access and return before leaving the station.'],
          'satu-cand-learning': ['Wat Dokmai Recreation Centre', 'Enter only areas and activities currently open with steward approval.'],
          'satu-cand-canal': ['Indoor multipurpose hall', 'Treat it as an owner-listed detail unless the centre is open and permits entry.'],
          'satu-cand-wat': ['Wat Dokmai threshold', 'Stop outside when there is no current invitation or clear public guidance.'],
          'satu-cand-south-road': ['Sathu Pradit near Rama III', 'Use this only as a turnaround context before an untested crossing or surface.'],
        },
      },
      limitations: ['Recheck BRT service, fare, station access and return close to travel.', 'Crossings, surfaces, centre entrance and temple threshold are not field-verified.', 'This edition does not include the approximate market pin or northern project point.'],
      respect: ['Let passengers board and alight before reading signs.', 'Do not disrupt or photograph classes without consent.', 'Let temple notices and ceremonies determine the stopping point.'],
      faqs: [['Is the BRT operating?', 'The BMA tracker said the system was operating under contract in July 2026, but check live conditions and the actual trip.'], ['Can I rely on the displayed BTS timetable?', 'Not without rechecking; the page says it took effect on 1 November 2021.'], ['What is the centre called?', 'Bangkok Learning City uses Wat Dokmai Recreation Centre and gives Sathu Pradit 58.'], ['Why is Rung Charoen Market not included?', 'This edition has no verified public-entrance pin for it.']],
    },
  },

  'e72716f7-5237-4aa7-aa09-c213fdae78fb': {
    claims: {
      'klong-claim-official-canal': 'Bangkok Noi District (เขตบางกอกน้อย) records a waterway named Khlong Khanom Chin (คลองขนมจีน). The inventory gives the canal name only; it does not decide whether this page should mean the canal, a mouth-of-canal community or a wider area.',
      'klong-claim-endpoints': 'A Bangkok budget document describes dredging Khlong Khanom Chin from the Chao Phraya River (แม่น้ำเจ้าพระยา) to Khlong Bangkok Noi (คลองบางกอกน้อย), but that is a fiscal-year work scope, not a report of present conditions.',
      'klong-claim-water-gate': 'A Department of Drainage and Sewerage plan records the Khlong Khanom Chin water gate near Khlong Bangkok Noi and gives a past commissioning date.',
      'klong-claim-historic-network': 'A Wat Dusidaram (วัดดุสิดาราม) community study places Khlong Khanom Chin in a small-canal network associated with the area’s former orchard landscape.',
      'klong-claim-same-name': 'Khlong Khanom Chin in Sena district (อำเภอเสนา), Phra Nakhon Si Ayutthaya (จังหวัดพระนครศรีอยุธยา), is a different waterway from the one in Bangkok Noi.',
    },
    pack: {
      label: 'Khlong Khanom Chin (คลองขนมจีน) appears as a named waterway in Bangkok Noi District (เขตบางกอกน้อย). Before treating it as a neighbourhood or walk, ask the current steward and inspect the public edge.',
      labelClaimIds: ['klong-claim-official-canal'],
      reason: 'The Bangkok Noi District (เขตบางกอกน้อย) inventory records one canal name; that alone does not decide whether this page means the canal, a mouth-of-canal community or a wider area.',
      reasonClaimIds: ['klong-claim-official-canal'],
      knownTitle: 'What is distinct here',
      knownClaimIds: ['klong-claim-endpoints', 'klong-claim-water-gate', 'klong-claim-historic-network', 'klong-claim-same-name'],
      questionTitle: 'Questions that must be resolved',
      safeTitle: 'Safe use now',
      questions: ['Ask the present canal authority to define the name and waterway stretch in a dated response.', 'Identify only public viewing edges that do not cross homes or work areas.', 'Ask whether a mouth-of-canal community name remains in local use and how residents want it represented.', 'Reconcile length and width figures by waterway stretch, year and measurement method.'],
      safeUse: 'Until the intended feature and public edge are clear, treat this as a waterway question rather than a promenade or neighbourhood boundary.',
      nextAction: 'Obtain a dated authority response and inspect signs, public entrances, barriers and turnaround points before choosing the correct content type.',
    },
  },

  '4799a097-2826-41c1-94c3-3cdd193ed0e6': {
    claims: {
      'somanas-claim-memory': 'The Fine Arts Department says Wat Somanas Ratchaworawihan (วัดโสมนัสราชวรวิหาร) was founded as a memorial to Queen Somanass Waddhanawathy (สมเด็จพระนางเจ้าโสมนัสวัฒนาวดี).',
      'somanas-claim-ubosot-architecture': 'The Fine Arts Department publishes a study of the ubosot at Wat Somanas Wihan (วัดโสมนัสวิหาร), describing the building as a work of religious architecture.',
      'somanas-claim-murals': 'The SAC art database records ten types of asubha meditation murals on the walls between the windows inside the ubosot.',
      'somanas-claim-mural-method': 'The same database says the murals use anatomical realism and Western-influenced technique to communicate monastic practice amid new ideas in the reign of King Rama IV (รัชกาลที่ 4).',
      'somanas-claim-viharn': 'A Chulalongkorn University thesis studies the royal viharn at Wat Somanas (วัดโสมนัส) as a design linking the principal Buddha image, architecture and Dhammayut (ธรรมยุต) thought.',
      'somanas-claim-dated-institution': 'A Sangha Supreme Council resolution uses the name Wat Somanas Wihan (วัดโสมนัสวิหาร), locates it in Pom Prap Sattru Phai (เขตป้อมปราบศัตรูพ่าย) and provides Dhammayut (ธรรมยุต) context; current operation, ceremonies, opening and access remain unknown.',
      'somanas-claim-reference-map-scope': 'All four studied place reference points are inside the line used by this page. This point-level calculation grants no interior access; current signs, ceremonies and stewards decide whether entry is appropriate.',
    },
    reader: {
      scopeNote: 'This is a learning circuit around Wat Somanas, not a legal land or subdistrict boundary; being within the reference line never means a building is open.',
      truthStatement: 'The temple’s name holds one memory, while the ubosot and viharn show how religious thought was made visible through image and proportion.',
      quickAnswer: 'Allow 2–3 hours, beginning at the gate. Enter the ubosot or viharn only when open and free of ceremonies; otherwise use the exterior circuit as a complete visit.',
      goodFor: 'Readers interested in memory, Buddhist art and the relationship between doctrine, image and architecture.',
      lessIdealFor: 'Anyone needing guaranteed opening, interior photography or a step-free route without a field check.',
      duration: 'Allow 2–3 hours, with a shorter exterior-only option; this range has not been field-timed, and there is no reason to wait for a ceremony to end just to obtain a view.',
      friction: 'Ceremonies, opening, dress, photography, surfaces and steps can change access; worshippers and monastics come before the route.',
      headline: 'A name becomes a space of memory',
      pullLine: 'Here remembrance is not only written: it is organised through buildings, images and the conduct they ask of a visitor.',
      paragraphs: [
        { claimIds: ['somanas-claim-memory', 'somanas-claim-dated-institution'], lead: 'Begin with the memorial name. The dated sangha record adds the temple name, address and Dhammayut context; current operation, ceremonies, opening and access remain unknown.' },
        { claimIds: ['somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-mural-method'], lead: 'If the ubosot is open and no ceremony is under way, read the building and what the images are for rather than treating them as shock material.' },
        { claimIds: ['somanas-claim-viharn'], lead: 'The royal viharn shifts attention from collecting objects to the relationship between image, canopy, proportion and doctrine.' },
      ],
      chapters: [
        { chapterId: 'somanas-scene-name', title: 'Before the buildings, hear whom the name remembers', kicker: 'Name and memorial', claimIds: ['somanas-claim-memory'] },
        { chapterId: 'somanas-scene-ubosot', title: 'Murals to read without turning them into horror', kicker: 'Image and practice', claimIds: ['somanas-claim-ubosot-architecture', 'somanas-claim-murals', 'somanas-claim-mural-method'], respectNote: 'Enter and photograph only when permitted; never record nearby worshippers without consent.' },
        { chapterId: 'somanas-scene-viharn', title: 'The principal image is not separate from the building', kicker: 'Doctrine in proportion', claimIds: ['somanas-claim-viharn'], respectNote: 'Worship takes priority over measuring a view or finding a photograph.' },
      ],
      route: {
        title: 'From the name and gate to buildings that make an idea visible',
        mapNote: 'All four planned anchor points are inside the reference line used by this page. This point-level calculation grants no interior access; current signs, ceremonies and stewards decide whether entry is appropriate.',
        arrival: 'The reference points on this page do not establish arrival, an alighting point, the onward connection or return. No bus route is offered; check a current operator source and the path to the gate.',
        timing: 'Check current temple guidance before departure and choose the exterior circuit whenever a ceremony or closure makes entry inappropriate.',
        friction: 'Surfaces, steps, entrances, ceremonies, dress, photography, arrival and return have not been continuously field-checked.',
        stops: {
          'somanas-cand-main-gate': ['Wat Somanas Ratchaworawihan gate edge', 'Read the name and current notices before choosing an interior or exterior circuit.'],
          'somanas-cand-ubosot': ['Ubosot', 'Read the architecture and mural cycle only when the space is open and not in ceremonial use.'],
          'somanas-cand-mural-cycle': ['Ten-category asubha mural cycle', 'When the space is open, notice the position between the windows and read the subjects as a method of practice rather than spectacle.'],
          'somanas-cand-viharn': ['Royal viharn', 'Look at the principal image, canopy and proportions as one relationship.'],
        },
      },
      limitations: ['Current opening, ceremonies, dress and photography require a temple or on-site check.', 'Surfaces, steps, ramps, entrances and toilets have not been checked continuously on site.', 'Art interpretation must remain attributed and must not speak for every believer.', 'No current operator source retained here establishes a bus route, alighting point, onward path or return.'],
      respect: ['Ceremonies override the route.', 'Keep sensitive mural content in its Buddhist-practice context.', 'Do not use monastic space as a shortcut.'],
      faqs: [
        ['Can I enter the ubosot and viharn?', 'That is not established here. Check current signs and temple guidance; remaining outside is the supported fallback.', ['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-viharn']],
        ['May I photograph the murals?', 'Only when current rules allow it, never during worship or when signs are unclear.', ['somanas-claim-murals']],
        ['How should I approach the asubha murals?', 'Read them as religious-practice and art-historical material, not as horror imagery.', ['somanas-claim-murals', 'somanas-claim-mural-method']],
        ['Is the whole circuit step-free?', 'No continuous path is established; remain at the supported exterior context unless current temple and transport information covers every surface, entrance and return.', ['somanas-claim-dated-institution', 'somanas-claim-murals', 'somanas-claim-reference-map-scope']],
      ],
    },
  },

  'b0f6b251-46cc-4704-9b60-d8b318fbd094': {
    claims: {
      'kaset-claim-campus': 'Kasetsart University identifies its Bangkhen campus (มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตบางเขน) on Ngam Wong Wan Road (ถนนงามวงศ์วาน), gives an area of 136 hectares, and dates its founding to 2 February 2486 (1943).',
      'kaset-claim-station': 'BTS says Kasetsart University station (สถานีมหาวิทยาลัยเกษตรศาสตร์) opened on 4 December 2562 (2019) with three neighbouring stations.',
      'kaset-claim-library': 'The Office of the University Library publishes outside-membership conditions, providing a rule-based service path for non-university users; current rules and fees should be checked again.',
      'kaset-claim-library-building': 'The library page calls its traditional-style building “Chuang Kasetsilpakan Building” (อาคารช่วงเกษตรศิลปการ), making that name a useful landmark but not proof of access on the day.',
      'kaset-claim-museum-network': 'The university says its museum list came from a 2557 (2014) survey and the project page carries 2560 (2017) context; it supports only a network snapshot from that period, not present opening.',
      'kaset-claim-insect': 'A unit page names the 60th Anniversary Kasetsart University Insect Museum building (อาคารพิพิธภัณฑ์แมลง 60 ปี มหาวิทยาลัยเกษตรศาสตร์) at Bangkhen; ask the unit about visiting before coming.',
      'kaset-claim-bangkhen-arrival': 'A university unit page gives BTS Kasetsart University Exit 1 toward the Phahonyothin gate (ประตูพหลโยธิน) and mentions a free internal welfare shuttle; route and operating rounds must be rechecked on the day.',
      'kaset-claim-fair': 'The 2569 (2026) Kaset Fair (งานเกษตรแฟร์) notice gives 30 January–7 February 2569, making it a dated event layer rather than the campus’s everyday condition.',
      'kaset-claim-reference-map-scope': 'All four reference points are inside the line used by this page: Kasetsart University station (สถานีมหาวิทยาลัยเกษตรศาสตร์) is an edge point counted inside, while the Phahonyothin gate (ประตูพหลโยธิน), library and insect-museum building are inside. This line is not a property boundary and establishes neither path or ramp conditions nor building access.',
    },
    reader: {
      scopeNote: 'This edition is limited to a Bangkhen learning route; the reference line is not the university’s legal land boundary.',
      truthStatement: 'Bangkhen is an old institution with a newer rail threshold; the useful visit is one learning question, not a building checklist.',
      quickAnswer: 'Choose this no-car visit when you can focus on either the library or one insect-museum question, verify entry and shuttle details, and leave working campus life undisturbed.',
      goodFor: 'Readers interested in how a working university opens selected knowledge services to outsiders.',
      lessIdealFor: 'Anyone expecting every listed museum to be open or a campus-wide visitor circuit.',
      duration: 'Allow 3–4 hours and choose either the library or one museum question. Skip every indoor stop when rules, teaching or access do not suit; this range has not been field-timed.',
      friction: 'The campus covers 136 hectares, the museum inventory is dated, and library, museum and shuttle rules must be checked live.',
      headline: 'Choose one question inside a working campus',
      pullLine: '“Chuang Kasetsilpakan Building” (อาคารช่วงเกษตรศิลปการ) leads to a real library; the station does not turn the university into a sightseeing checklist.',
      paragraphs: [
        { claimIds: ['kaset-claim-campus', 'kaset-claim-station'], lead: 'The 1943 institution and 2019 station create two distinct time layers at the campus threshold.' },
        { claimIds: ['kaset-claim-library', 'kaset-claim-museum-network'], lead: 'Outside membership is a real service path; the museum list is only a dated network snapshot.' },
        { claimIds: ['kaset-claim-insect', 'kaset-claim-fair'], lead: 'The insect museum is a precise question to ask, while Kaset Fair belongs to its announced 2026 dates only.' },
      ],
      chapters: [
        { chapterId: 'kaset-scene-arrival', title: '1943 meets a station opened in 2019', kicker: 'Two institutional dates', claimIds: ['kaset-claim-campus', 'kaset-claim-station', 'kaset-claim-bangkhen-arrival'] },
        { chapterId: 'kaset-scene-library', title: 'Curiosity does not replace library conditions', kicker: 'A service with rules', claimIds: ['kaset-claim-library', 'kaset-claim-library-building'], respectNote: 'Use visitor channels and do not treat study spaces or students as scenery.' },
        { chapterId: 'kaset-scene-one-question', title: 'The insect museum is a question, not a trophy', kicker: 'One subject trail', claimIds: ['kaset-claim-insect', 'kaset-claim-museum-network'] },
      ],
      route: {
        title: 'From the station, through the campus threshold, to one knowledge service',
        mapNote: 'All four reference points are inside the line used by this page: Kasetsart University station (สถานีมหาวิทยาลัยเกษตรศาสตร์) is an edge point counted inside, while the Phahonyothin gate (ประตูพหลโยธิน), library and insect-museum building are inside. This line is not a property boundary and establishes neither path or ramp conditions nor building access.',
        arrival: 'Use BTS Kasetsart University Exit 1 toward the Phahonyothin gate (ประตูพหลโยธิน) only after checking current signs and the internal shuttle route and rounds.',
        timing: 'Allow 3–4 hours and choose either the library or one museum question after live confirmation; skip every indoor stop when rules, teaching or access do not suit.',
        friction: 'Distances are campus-scale; entry rules, museum status and shuttle service are changeable.',
        stops: {
          'kaset-cand-station': ['BTS Kasetsart University station', 'Follow current signs from Exit 1 toward the Phahonyothin gate (ประตูพหลโยธิน).'],
          'kaset-cand-main-gate': ['Bangkhen campus threshold', 'Shift from station movement to a working and learning institution.'],
          'kaset-cand-library': ['Office of the University Library at Chuang Kasetsilpakan Building', 'Check outside membership, fees, opening and appropriate study-space conduct.'],
          'kaset-cand-insect': ['60th Anniversary Insect Museum building', 'Visit only after the responsible unit confirms current access.'],
        },
      },
      limitations: ['Recheck gate, library, museum and shuttle conditions with the responsible units.', 'The museum network comes from a 2014 survey and is not a current opening list.', 'The full exit, crossing, ramp, surface and accessible-toilet route has not been field-checked.', 'The announced 2026 Kaset Fair dates do not describe ordinary campus conditions.'],
      respect: ['Use designated visitor channels.', 'Do not photograph students, classes or work without consent.', 'One confirmed learning question is enough.'],
      faqs: [
        ['Can the public use the library?', 'The library publishes an outside-membership path, but check current rules, fees and opening.', ['kaset-claim-library']],
        ['Are all university museums open?', 'The museum list comes from a 2014 survey in a 2017 project context; ask each responsible unit about present opening.', ['kaset-claim-insect', 'kaset-claim-museum-network']],
        ['Is Kaset Fair always part of the visit?', 'No. The 2026 notice covers 30 January–7 February only.', ['kaset-claim-fair']],
        ['Is the route step-free throughout?', 'Plan a turn-back option; current exits, crossings, ramps, surfaces and internal distances need a live check.', ['kaset-claim-campus', 'kaset-claim-bangkhen-arrival']],
        ['What if the indoor stop is closed?', 'Keep the visit to the station, campus threshold and one exterior building name, then return without entering teaching or work space.', ['kaset-claim-campus', 'kaset-claim-library', 'kaset-claim-insect']],
      ],
    },
  },

  'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d': {
    claims: {
      'ratch-claim-bts-open': 'BTS says Ratchayothin station (สถานีรัชโยธิน) opened with Phahonyothin 24 (สถานีพหลโยธิน 24), Sena Nikhom (สถานีเสนานิคม) and Kasetsart University (สถานีมหาวิทยาลัยเกษตรศาสตร์) stations on 4 December 2562 (2019).',
      'ratch-claim-major': 'The Major Cineplex Ratchayothin (เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน) owner page describes this branch as a purpose-built cinema complex with 15 screens; showtimes and services require a live check.',
      'ratch-claim-elephant': 'The CTBUH building database records Elephant Tower (ตึกช้าง) at 102.1 metres, 32 storeys, completed in 1997, with office and residential uses.',
      'ratch-claim-tunnel': 'Thai PBS reported that the Ratchayothin intersection (แยกรัชโยธิน) tunnel opened for its first day on 5 November 2561 (2018) with four traffic lanes.',
      'ratch-claim-maintenance': 'A Department of Drainage and Sewerage temporary-closure notice for cleaning shows that Ratchayothin tunnel receives scheduled maintenance, but that notice applies only to its stated dates.',
      'ratch-claim-scb-work': 'A Siam Commercial Bank recruitment page gives SCB Park Plaza, Ratchayothin (SCB Park Plaza รัชโยธิน), near Phahonyothin 24 station, as a work location; that address is not an invitation into offices.',
      'ratch-claim-reference-map-scope': 'The point-to-line check places Ratchayothin station (สถานีรัชโยธิน) as a controlled arrival spillover exactly 60.5 metres outside the reference line. Ratchayothin intersection (แยกรัชโยธิน) is an edge point counted inside, while Major Cineplex Ratchayothin (เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน), Elephant Tower (ตึกช้าง) and the SCB Park Plaza edge are inside. The line is not administrative, cadastral or legal, and the point calculation establishes neither crossing, surface nor ramp conditions.',
    },
    reader: {
      scopeNote: 'This edition follows the station–intersection–cinema–building–workplace corridor; its reference line is not a recognised administrative neighbourhood boundary.',
      truthStatement: 'At Ratchayothin (รัชโยธิน), a four-lane tunnel opened in 2018, and the station opened with three neighbouring stations in 2019; neither date describes today’s crossing conditions.',
      quickAnswer: 'Choose this 2–3 hour no-car exterior reading when you can check the cinema and crossings live and keep office and residential thresholds private.',
      goodFor: 'Readers interested in infrastructure, building specifications and the difference between public frontage and working property.',
      lessIdealFor: 'Anyone expecting office access, a guaranteed cinema programme or a step-free crossing circuit throughout.',
      duration: 'Allow 2–3 hours for the exterior corridor, and drop the office edge when the checked crossing or weather does not suit; this range has not been field-timed.',
      friction: 'Intersection conditions, maintenance closures, showtimes and public thresholds change and need live or field checks.',
      headline: 'A 2018 tunnel, a 2019 station and different permissions',
      pullLine: 'A station, tunnel, cinema, mixed-use tower and workplace describe different permissions as well as different uses.',
      paragraphs: [
        { claimIds: ['ratch-claim-bts-open', 'ratch-claim-tunnel'], lead: 'The station and tunnel carry separate opening dates; those records do not establish today’s crossing conditions.' },
        { claimIds: ['ratch-claim-major', 'ratch-claim-elephant'], lead: 'A 15-screen cinema claim and a 102.1-metre mixed-use tower are precise, but neither promises current entry beyond its public-facing edge.' },
        { claimIds: ['ratch-claim-maintenance', 'ratch-claim-scb-work'], lead: 'A dated tunnel closure records one maintenance event, while SCB Park Plaza appears as a work address; neither promises present safety or office entry.' },
      ],
      chapters: [
        { chapterId: 'ratch-scene-layers', title: 'A 2019 station follows a 2018 tunnel', kicker: 'Two opening records', claimIds: ['ratch-claim-bts-open', 'ratch-claim-tunnel'] },
        { chapterId: 'ratch-scene-cinema', title: 'Fifteen screens still require a live programme', kicker: 'Working leisure', claimIds: ['ratch-claim-major'], respectNote: 'Keep ticketing and entrances clear; do not infer current showtimes from the page structure.' },
        { chapterId: 'ratch-scene-building-work', title: 'A mixed-use tower is not a public interior', kicker: 'Specifications and permission', claimIds: ['ratch-claim-elephant', 'ratch-claim-scb-work'], respectNote: 'Stay on public-facing edges and do not use offices or homes as scenery.' },
      ],
      route: {
        title: 'From station and intersection to public leisure and a work edge',
        mapNote: 'The point-to-line check places Ratchayothin station (สถานีรัชโยธิน) as a controlled arrival spillover exactly 60.5 metres outside the reference line. Ratchayothin intersection (แยกรัชโยธิน) is an edge point counted inside, while Major Cineplex Ratchayothin (เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน), Elephant Tower (ตึกช้าง) and the SCB Park Plaza edge are inside. The line is not administrative, cadastral or legal, and the point calculation establishes neither crossing, surface nor ramp conditions.',
        arrival: 'Use Ratchayothin station as the start, then confirm current crossings and the return before approaching the intersection edge.',
        timing: 'Allow 2–3 hours, drop the office edge when the checked crossing or weather does not suit, and add a film only after checking the live programme and return.',
        friction: 'Traffic, crossing signals, maintenance, cinema operation and property thresholds are changeable.',
        stops: {
          'ratch-cand-station': ['Ratchayothin station', 'Use the 2019 opening date as a chronology marker, then check current wayfinding.'],
          'ratch-cand-intersection': ['Ratchayothin intersection', 'Read the tunnel as vehicle infrastructure from public, signal-approved edges only.'],
          'ratch-cand-major': ['Major Cineplex Ratchayothin', 'Check showtimes and services live; keep the working entrance clear.'],
          'ratch-cand-elephant': ['Elephant Tower (ตึกช้าง)', 'Read the recorded name, 1997 completion, 102.1-metre height, 32 storeys and broad mixed use without implying public interior access.'],
          'ratch-cand-scb': ['SCB Park Plaza edge', 'This is a working address, not a public invitation into office space.'],
        },
      },
      limitations: ['Current crossings and signals need field verification.', 'Cinema showtimes and services require a live owner check.', 'Maintenance notices apply only to their stated dates.', 'Office and residential interiors are outside the visit.'],
      respect: ['Cross only where current signals allow.', 'Keep cinema, office and residential thresholds clear.', 'Do not photograph workers or residents without consent.'],
      faqs: [
        ['How long should I allow?', 'Use 2–3 hours as a planning range and shorten the visit to the station, intersection and one building when conditions do not suit.', ['ratch-claim-bts-open', 'ratch-claim-major', 'ratch-claim-elephant']],
        ['Where should I view Elephant Tower (ตึกช้าง)?', 'Stay on public-facing exterior edges and follow current property signs.', ['ratch-claim-elephant']],
        ['Is the tunnel open now?', 'The 2018 report gives the historic opening, while the cleaning notice applies only to its dated closure; check current status.', ['ratch-claim-tunnel', 'ratch-claim-maintenance']],
        ['Does Major still list 15 screens?', 'The owner page lists 15 screens; check the live branch page for today’s programme and services.', ['ratch-claim-major']],
        ['Is the whole circuit step-free?', 'Do not assume that it is; check the station exit, crossings, ramps and surfaces before committing to the full circuit.', ['ratch-claim-bts-open', 'ratch-claim-maintenance']],
      ],
    },
  },

  '8ddb4be2-e46b-464f-8ed9-0c66ab8e0913': {
    claims: {
      'deves-claim-broad-profile': 'The SAC community database describes Thewet (เทเวศร์) broadly through market, water, religious, institutional and residential relationships, without defining a “South” section.',
      'deves-claim-market-history': 'A Fine Arts Department publication traces the development of Thewet Market (ตลาดเทเวศร์) together with Samsen Road (ถนนสามเสน), bridges and the historic water network.',
      'deves-claim-thesis-scope': 'A Chulalongkorn University thesis studies development factors at the broad Thewet (เทเวศร์) area grain; it does not establish a north–south division.',
      'deves-claim-current-institution': 'Rajamangala University of Technology Phra Nakhon (มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร) records a dated learning-exchange activity with the Thewet community; it is not a recurring tour service.',
      'deves-claim-traffic': 'Bangkok has a traffic count for Yaek Thewet (แยกเทเวศร์) from September 2565 (2022), describing conditions only during that survey period.',
    },
    pack: {
      knownTitle: 'What is known at the broad Thewet level',
      knownClaimIds: ['deves-claim-broad-profile', 'deves-claim-market-history', 'deves-claim-thesis-scope', 'deves-claim-current-institution', 'deves-claim-traffic'],
      questionTitle: 'Questions before using the South qualifier',
      safeTitle: 'How to read this page now',
      questions: ['Read signs and ask stewards at four approaches whether a south qualifier is actually used.', 'Identify a locally understood division or remove the qualifier when none is supported.', 'Inspect crossings, surfaces, barriers and turnaround options at two times.', 'Check which market, institution, religious and waterside edges are genuinely public.'],
      safeUse: 'For now, read Thewet at the broad-area grain. The “South” qualifier and any route wait for a locally used division and an observed public path.',
      safeUseClaimIds: ['deves-claim-broad-profile', 'deves-claim-market-history', 'deves-claim-thesis-scope', 'deves-claim-current-institution', 'deves-claim-traffic'],
      nextAction: 'Survey names, signs, entrances, crossings, surfaces and turnaround points, then review the product name with market, university and local stewards.',
    },
  },
}

const englishReaderOverlays = {
  'ace339cf-74c1-430e-919e-480934a78c6f': {
    headline: 'Two market entrances, before the first stall',
    pullLine: 'Wang Lang 1 runs toward Wat Rakhang, while Arun Amarin Soi 22 is another entrance: two small names that keep the market from becoming a food list.',
    paragraphLead: 'Two named approaches let the reader begin with a route people use, before choosing a stall or museum.',
    aftertaste: 'Wang Lang 1 and Arun Amarin Soi 22 return the reader to one useful question: is this path serving a shopper, worker, patient, passenger or worshipper, and who should pass first?',
    noticing: [
      { title: 'Wang Lang 1 has a named direction', detail: 'The Siriraj page links it from Phran Nok Road toward Wat Rakhang.' },
      { title: 'Arun Amarin Soi 22 is another entrance', detail: 'The second name prevents the market from being reduced to one generic alley.' },
      { title: 'The two no-car approaches are different', detail: 'Siriraj lists BTS–boat and MRT–bus options and warns that its directions are being revised.' },
      { title: 'Two museums share the Wang Lang address', detail: 'Their owner names Siriraj Pimukhsthan Museum and Siriraj Medical Museum separately.' },
      { title: 'The 2020 programme names work roles', detail: 'Its date stays attached; it is not a claim about everyone working here now.' },
      { title: 'The narrow-lane signal is one 2025 review', detail: 'Use it to yield and plan, not to label every day.' },
      { title: 'The current Thonburi station is outside this short loop', detail: 'The dated railway record distinguishes it from the former-station museum site.' },
    ],
    respect: [
      { title: 'Hospital movement comes before the photograph', note: 'Give patients, carers, staff and passengers the route before stopping.' },
      { title: 'Vendors are not characters from an old programme', note: 'Ask before photographing and do not seek out people named in the 2020 episode.' },
      { title: 'The temple edge is a complete ending', note: 'Stay outside when there is no current notice or invitation to enter.' },
    ],
    roles: { 'wang-cand-pier': 'Arrival pier and return check', 'wang-cand-market-gate': 'Market mouth for reading the flow', 'wang-cand-market-lane': 'Shared route for commerce and work', 'wang-cand-pimuhk': 'One deliberately chosen museum', 'wang-cand-wat-rakhang': 'Worship threshold' },
  },
  'b3221f7e-f41c-43b0-b8b9-24e9ba4884de': {
    headline: 'The old-prison gate forecourt remains; the museum has moved',
    pullLine: 'Bangkok still names Lan Na Pratu Khuk Kao, while the Corrections Department says the museum objects moved to Nonthaburi.',
    paragraphLead: 'The exact park name and the relocated museum make the present clearer without reconstructing a museum that is no longer here.',
    aftertaste: 'A contemporary station uses historic design language, a forecourt keeps the old-prison name, and the museum is elsewhere: Sam Yot becomes clearer when those times are not forced into one.',
    noticing: [
      { title: 'The station sits at Charoen Krung and Maha Chai', detail: 'BEM gives the junction, not a vague old-town location.' },
      { title: 'Exit 2 points to Charoen Krung Road', detail: 'It names a direction from the station; pavements, crossings and entrances remain separate decisions.' },
      { title: 'Exit 3 points toward The Old Siam, Phahurat and Ban Mo', detail: 'The named direction supports one deliberate outward choice.' },
      { title: 'A lift at Exit 2 is only a station element', detail: 'It does not certify pavements, crossings or destination entrances.' },
      { title: 'Lan Na Pratu Khuk Kao is the city’s current name', detail: 'The small name preserves a trace without inventing a museum visit.' },
      { title: 'The city pages disagree by one hour', detail: 'One says 05:00–21:00 and the other 04:00–21:00; check the park notice.' },
      { title: 'The museum objects moved to Nonthaburi', detail: 'The Corrections Department’s dated record overrides a stale destination page.' },
    ],
    respect: [
      { title: 'A station exit is circulation space', note: 'Do not block passengers or lift users for a photograph.' },
      { title: 'Commerce and rest have their own users', note: 'Give shoppers, workers and park users priority over composing a view.' },
      { title: 'An old building is not an open museum', note: 'Do not enter retained fabric or fenced areas on that assumption.' },
    ],
    roles: { 'sam-cand-station': 'Orientation before choosing an exit', 'sam-cand-exit2': 'Station edge with lift and ramp', 'sam-cand-oldsiam': 'Working commercial place', 'sam-cand-park-gate': 'Named trace of the former prison', 'sam-cand-park': 'Public-space ending' },
  },
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': {
    headline: 'Eighteen links are not one route for everyone',
    pullLine: 'The network number describes scale; tactile paving on only some sections keeps the real decision at each lift, descent and crossing.',
    paragraphLead: 'The network claim and the section-level access study must be read together, not collapsed into a seamless route.',
    aftertaste: 'The elevated network bridges some sections, while ground level still holds offering work, votive dance and a temple threshold whose current conditions must lead.',
    noticing: [
      { title: 'Eighteen links are the district association’s network claim', detail: 'It describes the network, not one person’s complete accessible path.' },
      { title: 'The city study divides R-Walk into two sections', detail: 'The two named sections should not be read as one continuous accessible path.' },
      { title: 'Tactile paving appears only on some sections', detail: 'A local access detail is more useful than assuming continuity.' },
      { title: 'The eight-shrine route is dated 2017', detail: 'It remains context, not today’s collection task.' },
      { title: 'The Erawan owner names offering and dance work', detail: 'The shrine is a working worship place, not a decorative foreground.' },
      { title: 'One 2025 reviewer confused two Gaysorn names', detail: 'Use the account as a wayfinding prompt, not a universal failure claim.' },
      { title: 'Chit Lom connects directly with the network', detail: 'The district association uses it as a direct connection, so it is a useful place to choose a level and return.' },
    ],
    respect: [
      { title: 'Walkways and lifts are not viewpoints to occupy', note: 'Pause clear of circulation, descents and waiting areas.' },
      { title: 'The shrine contains worship and work', note: 'Do not block worshippers, dancers or people preparing offerings.' },
      { title: 'A temple gate is not a guaranteed destination', note: 'Let current temple notices and ceremonies override the ending.' },
    ],
    roles: { 'ratch-cand-chitlom': 'Transfer gateway and level choice', 'ratch-cand-gaysorn': 'Sign-led wayfinding decision', 'ratch-cand-overlook': 'Network-reading edge on the walkway', 'ratch-cand-erawan': 'Worship and work threshold', 'ratch-cand-wat': 'Temple edge requiring a live check' },
  },
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': {
    headline: 'An indoor hall, eleven courses and a budget line that is not a path test',
    pullLine: 'The city names the centre, Sathu Pradit 58, an indoor multipurpose hall and eleven courses—ordinary detail that is more useful than inventing a whole-road rhythm.',
    paragraphLead: 'An indoor hall and a count of eleven courses make the recreation centre specific without promising that a particular class is open to a visitor.',
    aftertaste: 'One named station, one recreation centre, an indoor hall and eleven listed courses are enough to hold the short story; the connecting path and institution thresholds still belong to the day itself.',
    noticing: [
      { title: 'The city uses the name Wat Dokmai Recreation Centre', detail: 'The exact institution name is more useful than a generic community stop.' },
      { title: 'The address is Sathu Pradit 58', detail: 'A street number keeps the anchor specific without implying a route.' },
      { title: 'The city page names an indoor multipurpose hall', detail: 'It remains an owner-listed detail unless the centre is open and permits entry.' },
      { title: 'The same page lists eleven courses', detail: 'The count is concrete; admission and present schedules remain live checks.' },
      { title: 'BMA updated contract operation in July 2026', detail: 'This is a system-level signal, not a station timetable.' },
      { title: 'The visible BTS timetable still says November 2021', detail: 'Its date is the reason to recheck the actual trip.' },
      { title: 'The BRT guide names Wat Dokmai station', detail: 'The name supports arrival planning, not a continuous walking path.' },
    ],
    respect: [
      { title: 'Boarding and alighting come before reading the sign', note: 'Let passengers move before stopping.' },
      { title: 'A class is not a backdrop', note: 'Do not interrupt activities or photograph learners without consent.' },
      { title: 'The temple edge can end the loop', note: 'Let current ceremonies and notices determine the stopping point.' },
    ],
    roles: { 'satu-cand-brt': 'Arrival and return-service check', 'satu-cand-learning': 'City learning place', 'satu-cand-canal': 'Small owner-listed detail', 'satu-cand-wat': 'Worship threshold', 'satu-cand-south-road': 'Turnaround before the untested path' },
  },
  '4799a097-2826-41c1-94c3-3cdd193ed0e6': {
    headline: 'Ten asubha subjects between the windows, not horror to collect',
    pullLine: 'The temple name leads to memorial; ten asubha subjects lead to practice. Both need context, not spectacle.',
    paragraphLead: 'The exact memorial in the temple’s name is the right first detail, before the buildings.',
    aftertaste: 'A memorial name, ten mural subjects between the windows, and the proportions of principal image and building are specific enough; an exterior ending remains complete whenever ceremony or signage limits entry.',
    noticing: [
      { title: 'The name is a memorial', detail: 'The Fine Arts Department links it to Queen Somanass Waddhanawathy.' },
      { title: 'Ten subjects occupy a precise position', detail: 'The art database places the asubha cycle between the ubosot windows.' },
      { title: 'Anatomical realism has a purpose', detail: 'The source connects technique to monastic practice and new artistic ideas.' },
      { title: 'Principal image and building are read together', detail: 'The academic interpretation joins canopy, proportion and image.' },
      { title: 'The official sangha record has a date', detail: 'It gives the name, address and Dhammayut context; current opening still comes from the temple.' },
      { title: 'An exterior circuit still has meaning', detail: 'Not entering during a ceremony or unclear signage is part of understanding the place.' },
    ],
    respect: [
      { title: 'Ceremony comes before the route', note: 'Shorten or cancel the interior circuit whenever worship is underway.' },
      { title: 'Sensitive imagery needs its practice context', note: 'Do not use graphic detail to attract attention.' },
      { title: 'Photography needs a current check', note: 'On-site signs and guidance have authority over this draft.' },
      { title: 'Monastic space is not a shortcut', note: 'Stay on open paths and do not seek angles behind buildings.' },
    ],
    roles: { 'somanas-cand-main-gate': 'Temple edge for reading the name and notices', 'somanas-cand-ubosot': 'Art in the context of practice', 'somanas-cand-mural-cycle': 'Mural detail in its practice context', 'somanas-cand-viharn': 'Building proportion and doctrine' },
  },
  'b0f6b251-46cc-4704-9b60-d8b318fbd094': {
    headline: 'A 136-hectare campus makes one question better than a building list',
    pullLine: '“Chuang Kasetsilpakan Building” (อาคารช่วงเกษตรศิลปการ) leads to a real library, while outside-membership conditions show that curiosity still passes through rules.',
    paragraphLead: 'The campus size and the two dates make a one-question visit more honest than a sweep of buildings.',
    aftertaste: 'The Chuang Kasetsilpakan name and a museum inventory dated to a 2014 survey separate what can still be asked from what must be rechecked; choosing one knowledge service is enough inside a working campus.',
    noticing: [
      { title: '136 hectares means choosing', detail: 'The official scale supports one question, not a claim that the whole campus is easy to cover.' },
      { title: '1943 and 2019 are different thresholds', detail: 'The institution and station belong to different layers of arrival.' },
      { title: 'Outside membership is a rule-based service', detail: 'It is a real path for non-university users, not unrestricted access.' },
      { title: 'Chuang Kasetsilpakan Building is an exact name', detail: 'The library page makes the name useful as a landmark, subject to live access.' },
      { title: 'The museum inventory carries a 2014 survey date', detail: 'A 2017 project context does not make the list a current opening board.' },
      { title: 'The insect museum has a 60th-anniversary building name', detail: 'The unit names the building; ask about visiting before coming.' },
      { title: 'Kaset Fair has an end date', detail: 'The 2026 notice prevents a dated event from becoming everyday campus life.' },
    ],
    respect: [
      { title: 'The campus is working', note: 'Give students, staff, service vehicles and classes their routes.' },
      { title: 'Buildings have conditions', note: 'Check documents, fees, hours and appointments before entry.' },
      { title: 'One planned stop is enough', note: 'Missing a museum is not a failed visit.' },
      { title: 'Keep a return plan', note: 'Use the checked gate rather than cutting through an unknown area.' },
    ],
    roles: { 'kaset-cand-station': 'Arrival as a time layer', 'kaset-cand-main-gate': 'Working campus threshold', 'kaset-cand-library': 'Knowledge service with conditions', 'kaset-cand-insect': 'One subject question' },
  },
  'bba521fb-ecc2-4b8c-a4cd-eeb3e159ae4d': {
    headline: 'A 2018 tunnel, a 2019 station and different permissions',
    pullLine: 'A 15-screen cinema and a 32-storey tower are specific numbers; neither makes offices or homes public interiors.',
    paragraphLead: 'The tunnel and station opening dates form a sequence; today’s crossing still depends on current signals and surfaces.',
    aftertaste: 'The 2018 tunnel, 2019 station, 15 cinema screens and 32 Elephant Tower storeys are enough detail; the practical line remains the current sign that says where to pause and where to pass.',
    noticing: [
      { title: 'The tunnel and station did not open together', detail: '2018 and 2019 form a sequence, not a permanent condition claim.' },
      { title: 'Two opening dates, not a current crossing claim', detail: 'The four-lane tunnel opened in 2018 and the station in 2019; current crossings still require a live check.' },
      { title: 'The cinema owner says 15 screens', detail: 'The precise branch description still needs a live programme.' },
      { title: 'Elephant Tower is 32 storeys', detail: 'The building database also records mixed office and residential use.' },
      { title: 'SCB Park Plaza appears as a workplace', detail: 'A recruitment address supports work location, not office access.' },
      { title: 'A maintenance notice expires', detail: 'The notice applies to its stated cleaning closure, not present safety or closure.' },
    ],
    respect: [
      { title: 'Read the crossing in the present', note: 'Use current signals and turn back when surfaces or ramps are unsuitable.' },
      { title: 'Read signs without blocking circulation', note: 'Choose a stopping place clear of stairs, doors and walkways.' },
      { title: 'Buildings have users', note: 'Stay outside and keep entrances, security points and queues clear.' },
      { title: 'Services change', note: 'Check showtimes, exits and closure notices close to travel.' },
    ],
    roles: { 'ratch-cand-station': 'Arrival and chronology marker', 'ratch-cand-intersection': 'Tunnel chronology check', 'ratch-cand-major': 'Working leisure venue', 'ratch-cand-elephant': 'Mixed-use building record', 'ratch-cand-scb': 'Workplace edge, not an interior stop' },
  },
}

for (const [localeId, overlay] of Object.entries(englishReaderOverlays)) {
  const reader = entries[localeId]?.reader
  if (!reader) throw new Error(`English reader overlay has no entry: ${localeId}`)
  reader.headline = overlay.headline
  reader.pullLine = overlay.pullLine
  reader.aftertaste = overlay.aftertaste
  reader.noticing = overlay.noticing
  reader.respect = overlay.respect
  reader.route.roles = overlay.roles
  reader.paragraphs[0].lead = overlay.paragraphLead
}

applyC1QualityMaxEnglishEntries(entries)

const unique = (values) => [...new Set(values)]

const sourceIdsForClaims = (claimIds, claimById) => unique(
  claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || []),
)

const buildClaimRows = (definition, mappedClaims) => {
  const translatedIds = Object.keys(definition.claims).sort()
  const mappedIds = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(translatedIds) !== JSON.stringify(mappedIds)) {
    throw new Error(`English claim parity mismatch: ${JSON.stringify({ translatedIds, mappedIds })}`)
  }
  return mappedClaims.map((row) => ({
    claimId: row.claimId,
    text: definition.claims[row.claimId],
    sourceIds: row.sourceIds,
  }))
}

const buildNormalLocalization = (localeId, definition, thaiBody, claimRows) => {
  const thaiModules = thaiBody.supportedModules
  const claimById = new Map(claimRows.map((row) => [row.claimId, row]))
  const paragraphRows = definition.reader.paragraphs.map((row) => ({
    text: `${row.lead} ${row.claimIds.map((claimId) => definition.claims[claimId]).join(' ')}`,
    claimIds: row.claimIds,
    sourceIds: sourceIdsForClaims(row.claimIds, claimById),
  }))
  const chapterRows = definition.reader.chapters.map((row) => ({
    chapterId: row.chapterId,
    kicker: row.kicker || null,
    title: row.title,
    body: row.claimIds.map((claimId) => definition.claims[claimId]).join(' '),
    claimIds: row.claimIds,
    sourceIds: sourceIdsForClaims(row.claimIds, claimById),
    respectNote: row.respectNote || null,
  }))
  const thaiStops = thaiModules.routeDraft?.stops || []
  const translatedStopIds = thaiModules.routeDraft?.routeWithheld === true
    ? []
    : Object.keys(definition.reader.route.stops).sort()
  const thaiStopIds = thaiStops.map((stop) => stop.candidateId).sort()
  if (JSON.stringify(translatedStopIds) !== JSON.stringify(thaiStopIds)) {
    throw new Error(`English route-stop parity mismatch: ${JSON.stringify({ translatedStopIds, thaiStopIds })}`)
  }
  const stops = thaiStops.map((stop) => {
    const [name, detail] = definition.reader.route.stops[stop.candidateId]
    return {
      candidateId: stop.candidateId,
      role: definition.reader.route.roles[stop.candidateId],
      name,
      detail,
      sourceIds: stop.sourceIds,
      claimRefs: stop.claimRefs,
      sourceRefs: stop.sourceRefs,
      evidenceStatus: stop.evidenceStatus,
      sourceNote: 'Open the linked sources and recheck changeable conditions before relying on this stop.',
    }
  })
  const evidenceBoundItems = buildEvidenceBoundReaderItems({
    localeId,
    noticing: definition.reader.noticing,
    respect: definition.reader.respect,
    sourceIdsForClaims: (claimIds) => sourceIdsForClaims(claimIds, claimById),
  })
  const honestNoteClaimIds = definition.reader.honestNoteClaimIds
    || thaiModules.story.claimRefs.honestNote
    || []
  const honestNoteSourceIds = sourceIdsForClaims(honestNoteClaimIds, claimById)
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
        recommendedDuration: definition.reader.duration,
        mainFriction: definition.reader.friction,
        claimRefs: thaiModules.decision.claimRefs,
        sourceRefs: thaiModules.decision.sourceRefs,
        evidenceStatus: thaiModules.decision.evidenceStatus,
      },
      story: {
        headline: definition.reader.headline,
        pullLine: definition.reader.pullLine,
        paragraphs: paragraphRows,
        chapters: chapterRows,
        honestNote: definition.reader.limitations.join(' '),
        aftertaste: definition.reader.aftertaste,
        claimRefs: {
          ...thaiModules.story.claimRefs,
          ...(honestNoteClaimIds.length ? { honestNote: honestNoteClaimIds } : {}),
        },
        sourceRefs: {
          ...thaiModules.story.sourceRefs,
          ...(honestNoteClaimIds.length ? { honestNote: honestNoteSourceIds } : {}),
        },
        evidenceStatus: {
          ...thaiModules.story.evidenceStatus,
          ...(honestNoteClaimIds.length ? { honestNote: 'editorial_limit_from_bound_claims' } : {}),
        },
      },
      routeDraft: {
        ...(thaiModules.routeDraft.mapNoteCitationPlacement
          ? { mapNoteCitationPlacement: thaiModules.routeDraft.mapNoteCitationPlacement }
          : {}),
        title: definition.reader.route.title,
        mapNote: definition.reader.route.mapNote,
        arrival: definition.reader.route.arrival,
        timing: definition.reader.route.timing,
        friction: definition.reader.route.friction,
        claimRefs: thaiModules.routeDraft.claimRefs,
        sourceRefs: thaiModules.routeDraft.sourceRefs,
        evidenceStatus: thaiModules.routeDraft.evidenceStatus,
        stops,
      },
      noticingDraft: evidenceBoundItems.noticingDraft,
      comfortRespectDraft: evidenceBoundItems.comfortRespectDraft,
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
  const boundPackText = (text, claimIds) => claimIds?.length
    ? {
        text,
        claimIds,
        sourceIds: sourceIdsForClaims(claimIds, claimById),
        evidenceStatus: 'reader_guidance_from_bound_claims',
      }
    : text || null
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: claimRows,
    publicSeed: {
      label: boundPackText(definition.pack.label, definition.pack.labelClaimIds),
      reason: boundPackText(definition.pack.reason, definition.pack.reasonClaimIds),
      knownTitle: definition.pack.knownTitle,
      questionTitle: definition.pack.questionTitle,
      safeTitle: definition.pack.safeTitle,
      known: claimRows
        .filter((row) => !definition.pack.knownClaimIds || definition.pack.knownClaimIds.includes(row.claimId))
        .map((row) => ({ text: row.text, claimIds: [row.claimId], sourceIds: row.sourceIds })),
      questions: definition.pack.questionClaimIds
        ? definition.pack.questions.map((question, index) => boundPackText(question, definition.pack.questionClaimIds[index]))
        : definition.pack.questions,
      safeUse: boundPackText(definition.pack.safeUse, definition.pack.safeUseClaimIds),
      nextAction: boundPackText(definition.pack.nextAction, definition.pack.nextActionClaimIds),
    },
  }
}

export function buildC1C2EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const definition = entries[localeId]
  if (!definition) return null
  const claimRows = buildClaimRows(
    definition,
    mappedClaims.map((row) => ({
      claimId: row.claimId,
      sourceIds: row.sourceIds || row.support?.map((support) => support.sourceId) || [],
    })),
  )
  if (thaiBody.kind !== 'source_limited_planning_draft') {
    return buildPackLocalization(definition, claimRows)
  }
  const localization = buildNormalLocalization(localeId, definition, thaiBody, claimRows)
  applyEditorialRouteWithholding({
    localeId,
    language: 'en',
    modules: localization.supportedModules,
  })
  localization.limitations = editorialRouteWithholdingLimitations({
    localeId,
    language: 'en',
    fallback: localization.limitations,
  })
  return localization
}

export const c1C2EnglishLocaleIds = Object.freeze(Object.keys(entries))
