// Human-authored English localization for the five remediated C5 locale files.
// Evidence identities, claim/source bindings, chapter IDs and route-stop IDs are
// copied exactly from Thai; only reader wording is localized.

const entries = {
  '9138897c-9b5b-45bb-b704-70496c5ac98d': {
    claims: {
      'lan-claim-road': 'A dated district-office waste notice uses the name Lan Luang Road (ถนนหลานหลวง). It establishes municipal use of the road name in that service notice, not its history or a walkable route.',
      'lan-claim-community': 'The SAC community record connects Nang Loeng Market (ตลาดนางเลิ้ง), Sala Chalerm Thani (ศาลาเฉลิมธานี) and several cultural places within its account of Nang Loeng (นางเลิ้ง); it does not automatically place every site inside Lan Luang.',
      'lan-claim-year-conflict': 'The Department of Internal Trade says Nang Loeng Market (ตลาดนางเลิ้ง) opened on 29 March 2443 BE (1900), while the Privy Purse Bureau gives 29 March 2442 BE (1899). This edition keeps each year attached to its publisher instead of choosing one.',
      'lan-claim-market-live': 'The Department of Internal Trade market page gives Nang Loeng Market (ตลาดนางเลิ้ง) a name and location. Check open stalls, usable approaches and working-space clearance from current conditions without obstructing sellers.',
      'lan-claim-sala': 'A Thai Film Archive newsletter supplies dated restoration and activity context for Sala Chalerm Thani; it is not a regular public-opening schedule.',
      'lan-claim-research-cap': 'Academic work and video can frame questions about history, performance and food, but location, consent and present condition must be checked before any reader recommendation is made.',
    },
    pack: {
      questions: ['Which public-space start and return points work in current conditions?', 'Are crossings, kerbs, ramps, surfaces, shade, seating and toilets continuous?', 'Which market, cinema and cultural places are actually related to Lan Luang Road?', 'Which businesses and stewards say they are open on the inspection date?', 'How should the Department of Internal Trade’s 1900 date and the Privy Purse Bureau’s 1899 date be explained after checking calendar context and original records?'],
      safeUse: [
        { text: 'Use this page to separate the road, market and places often grouped under Nang Loeng before going into the area. It is not a visit route or access guide.', claimIds: ['lan-claim-road', 'lan-claim-community'] },
        { text: 'Lan Luang is a road name used in a district service notice. Its relationship to places commonly grouped under Nang Loeng still needs to be read one place at a time.', claimIds: ['lan-claim-road', 'lan-claim-community'] },
        { text: 'The official directory gives Nang Loeng Market a name and location; open stalls, usable approaches and working-space clearance still depend on current conditions.', claimIds: ['lan-claim-market-live'] },
      ],
      nextAction: 'Check public space, crossings, surfaces, the return and current steward information before using this page to plan a visit.',
    },
  },
  '994f1595-71a3-49f4-a216-c4ff1af4f36e': {
    claims: {
      'gp-claim-identity': 'The Grand Palace is not a building checklist. It is a royal, ceremonial and religious place whose functions should be read before its ornament.',
      'gp-claim-gate': 'The official FAQ says visitor entry moved to Mani Noppharat Gate (ประตูมณีนพรัตน์) on 10 January 2024. Security routing can still change, so follow the signs and officers on the day.',
      'gp-claim-time-conflict': 'The official FAQ says 08:30–15:30 in its body, while the footer says open until 16:30 and ticket sales until 15:30. Visiting, ticket-sale and closing times must be treated as separate fields and rechecked.',
      'gp-claim-2026-notice': 'A Tourist Police notice published on 19 February 2026 described general visits from 08:30–15:30 through Mani Noppharat Gate (ประตูมณีนพรัตน์) with screening, and Dusit Maha Prasat (พระที่นั่งดุสิตมหาปราสาท) closed to general sightseeing in that notice’s context.',
      'gp-claim-purposes': 'The Tourist Police notice separates general sightseeing from mourning and ceremonial visits, with different conditions. Identify the purpose of the visit and follow the latest notice.',
      'gp-claim-scam': 'A Reddit user on 3 August 2026 said they nearly believed a “closed” or “lunch break” story from someone proposing another route. This one account is a prompt to reach the official gate or ask an officer, not a statement of actual opening hours.',
      'gp-claim-media': 'Andy Marchand’s Grand Palace Bangkok, Thailand photograph was made on 10 April 2013, is licensed CC BY-SA 3.0 and was made from within the area this page covers. It suits a visual question about Chakri Maha Prasat but does not describe present condition, opening or access.',
      'gp-claim-one-question': 'A dated image of Chakri Maha Prasat (พระที่นั่งจักรีมหาปราสาท) can support one visual question about form and function; it does not say which parts are open or approachable that day.',
    },
    reader: {
      scopeNote: 'This edition reads the Grand Palace (พระบรมมหาราชวัง) as a royal, ceremonial and religious place still at work. Two places structure one visual question; the area shown on this page is not a legal boundary.',
      identity: ['The Grand Palace is not a building checklist. It is a royal, ceremonial and religious place whose functions should be read before its ornament.', 'Begin at the official gate, follow one visual question and let signs or officers decide how far the visit goes.'],
      decision: ['Readers who want to understand architecture through the place’s living functions and are comfortable looking slowly.', 'Anyone needing one fixed time, end-to-end step-free information or access to every building without exception.', 'Allow 2.5–3.5 hours for the gate check, rests and one visual line; shorten it when signs, ceremony, heat or fatigue call for it.', 'Official time fields have different meanings, and ceremonial or security notices may change movement on the day.'],
      story: {
        headline: 'One visual question, not a checklist',
        pullLine: 'Once you know the place is still at work, ornament becomes a language of function, ceremony and attentive distance rather than a backdrop.',
        paragraphs: [
          'Begin with what the place is before naming buildings. The official account keeps royal and ceremonial functions in view; current gate and screening information then changes how you arrive.',
          'Good preparation means separating your purpose and the meaning of each time field. General sightseeing and religious or ceremonial contexts do not share one rule set.',
          'After that, let the visit become lighter: one visual question, one dated image and a quick check with an officer before changing course when someone outside says the Palace is closed.',
        ],
        chapters: {
          'gp-scene-arrival': ['Before entry', 'The gate is the first orientation point', 'Reach the official checkpoint, read today’s signs and check any outside rerouting pitch with an officer.', 'Let officers and screening set the pace.'],
          'gp-scene-purpose': ['Across working zones', 'Separate purposes before buildings', 'Sightseeing, religious space and ceremonial contexts have different requirements. Read dress, movement and permitted areas as part of the place.', 'Worship and ceremonial work take priority over a camera position.'],
          'gp-scene-question': ['One question', 'Read form through function', 'Use Chakri Maha Prasat as one question about how form expresses function, and end whenever your body, current signs or ceremonial space says enough.', 'Keep circulation clear and respect every photography limit.'],
        },
        honestNote: 'No current information covers surfaces, a continuous step-free path, queues and building-by-building access end to end. Check the latest notice on the day.',
        aftertaste: 'What should remain is not a building count, but an understanding that each layer of beauty belongs to a place with real functions.',
      },
      route: {
        title: 'From the place’s function to one visual question',
        mapNote: 'The four decision stages use two actual places within the area shown here, so gate decisions do not add another place. Check current signs and conditions for connections, surfaces and open buildings before continuing.',
        arrival: 'Go to Mani Noppharat Gate (ประตูมณีนพรัตน์) under the official information, then follow signs and officers if screening changes.',
        timing: 'Allow 2.5–3.5 hours for entry checks, rests and one visual line, then shorten the visit for signs, ceremony, weather or fatigue.',
        friction: 'Check visiting, ticket-sale and closing fields separately, carry water, and return to an official officer if someone outside says the Palace is closed.',
        stops: {
          'gp-cand-complex': ['Place-function question', 'Grand Palace', 'Ask what the place is doing today before choosing an architectural detail.', 'Keep circulation clear and follow screening.'],
          'gp-cand-mani-decision': ['Gate decision stage', 'Mani Noppharat Gate (ประตูมณีนพรัตน์)', 'Read current signs and screening at the real gate before treating any information as the route for that day.', 'Let officers and people already moving through the gate pass freely.'],
          'gp-cand-time-check': ['Separate the meanings of time', 'Information check before moving on', 'Separate visiting, ticket-sale and closing times, then keep a plan that can end early instead of rushing through buildings.', 'Read away from the circulation line.'],
          'gp-cand-chakri': ['End point for the visual line', 'Chakri Maha Prasat', 'Notice the relationship between architecture and ceremonial function, then let the story finish without forcing another stop.', 'The 2013 image is a prompt to look, not a view of today’s conditions.'],
        },
      },
      noticing: {
        'gp-notice-time-fields': ['One page can contain times for different decisions', 'Separate visiting, ticket-sale and closing times before planning.'],
        'gp-notice-three-elements': ['One building, one question', 'Chakri Maha Prasat supports a question about form and function without implying that every part is open or approachable.'],
        'gp-notice-image-date': ['The palace-hall image has its own date', 'The 2013 photograph prepares a question about Chakri Maha Prasat; it does not describe today’s access.'],
      },
      respect: {
        'gp-respect-purpose': ['Separate your purpose before entry', 'General sightseeing, religious space and ceremonial contexts do not share one rule set; let current signs guide you.'],
        'gp-respect-security': ['Let screening do its job', 'Allow time and follow officers without rushing, reversing through controlled movement or gathering in the entrance.'],
        'gp-respect-camera': ['The camera does not outrank ceremony', 'Use the dated image only as a visual question and stop photographing when signs, officers or worship require space.'],
      },
      faqs: [['Which official time should I use?', 'Separate visiting, ticket-sale and closing fields, then check the latest notice.'], ['Where is visitor entry?', 'The official page names Mani Noppharat Gate; follow current signs and officers if security routing changes.'], ['Must I see every building?', 'No. Follow one visual question and finish when your body, ceremony or signs say enough.'], ['What if someone outside says it is closed?', 'Reach the official gate or ask an officer before changing course; one user account is a warning signal, not an opening-hour statement.']],
      limitations: ['Recheck current times, entry and open buildings.', 'Treat continuous step-free access and surfaces as unknown until current information covers the full route.', 'The 2013 photograph does not establish present condition or access.', 'Crowding, rest opportunities and the return path require live judgement.'],
    },
  },
  '889ad91b-bd9e-455e-ba65-8ea51083e427': {
    claims: {
      'ctk-claim-practical': 'The Greener Bangkok page lists 04:30–22:00, free entry, toilets and parking for Chatuchak Park (สวนจตุจักร). Check current notices and actual facility conditions before relying on those fields.',
      'ctk-claim-ordinary-use': 'The park-owner page names walking, running, relaxing and nature photography as park activities. This edition therefore begins with repeated use inside the park rather than nearby landmarks.',
      'ctk-claim-rules': 'Published rules prohibit pets, smoking, alcohol, bicycles, drones, gambling, trading and damaging trees. Enjoyment has to sit inside the conditions of a shared public space.',
      'ctk-claim-literary': 'Bangkok’s park page names a literary garden with pradu from Khun Chang Khun Phaen, butterfly pea from Kap Ho Khlong Nirat Than Sok and Rangoon creeper from Inao, as well as a flower clock, ASEAN sculpture, pond and lawn. The list invites close looking without claiming that flowers are in bloom or every object is unchanged today.',
      'ctk-claim-arrival': 'Greener Bangkok names BTS Mo Chit (BTS หมอชิต) and MRT Chatuchak Park (MRT สวนจตุจักร) as approaches. Use current signs and conditions to choose an exit, crossing and any step-free connection to a park gate.',
      'ctk-claim-shade': 'Dated 2025 reviews disagree: one person found the park exposed to sun while another found shaded spots. They only show that shade varies by place and time, not that the whole park is hot or shaded.',
      'ctk-claim-toilet': 'A dated 2025 toilet-improvement story is only a lead. A toilet in the owner’s service list does not prove that every facility is open and usable on the visit day.',
      'ctk-claim-image': 'Supanut Arunoprayote’s Chatuchak Park (I), made on 27 May 2023, is licensed CC BY 4.0 and was made from within the area this page covers. It records one dated view, not today’s shade, flowers, construction or quietness.',
    },
    reader: {
      scopeNote: 'This edition stays within Chatuchak Park (สวนจตุจักร), not Chatuchak Market (ตลาดนัดจตุจักร), Queen Sirikit Park (สวนสมเด็จพระนางเจ้าสิริกิติ์ฯ) or Wachirabenchathat Park (สวนวชิรเบญจทัศ). The operator names the features; follow signs in the park for their exact locations.',
      identity: ['Chatuchak Park can be read through ordinary use: walking, running, resting, noticing plants and repeatedly sharing public space without borrowing fame from its neighbours.', 'Choose one entrance for a short, unhurried visit centred on plants and small park objects. Use current signs and do not expect every feature to match an old image.'],
      decision: ['Readers who value a working public park, literary planting and small details more than a photo checklist.', 'Anyone who needs seasonal flowers to be in bloom, a documented end-to-end step-free route or current toilet information for every point.', 'Allow 60–120 minutes to choose an entrance, walk slowly and rest; shorten it for sun, rain, surfaces or fatigue.', 'The station crossing, shade, wet surfaces and toilet condition vary; keep the plan easy to shorten.'],
      story: {
        headline: 'Read the plants before the landmark list',
        pullLine: 'Pradu, butterfly pea and Rangoon creeper give an ordinary walk a question specific to this park—without promising that any flower is in bloom.',
        paragraphs: ['Begin with what the owner says people actually do: walk, run, rest and look at nature. Shared-space rules then reveal how those uses are balanced.', 'Charm lives in small, named relationships. Three plants tied to three literary works make the walk slower without turning a season or an old photograph into a promise.', 'Keep arrival separate from the interior experience. Read shade, crossings and toilets from current signs and conditions rather than treating them as uniform across the park.'],
        chapters: {
          'ctk-scene-rhythm': ['Begin with park users', 'Ordinary use is the main story', 'Set the pace with walking, running, rest and nature observation, then leave the route to regular park users.', 'Do not stop in the running line or turn park users into scenery.'],
          'ctk-scene-literary': ['Read the name, then look', 'Three plants from three works', 'Look for pradu, butterfly pea and Rangoon creeper through signs or what is actually present, then notice the flower clock and sculpture without inventing meaning.', 'Do not step into planting beds, pick plants or climb objects.'],
          'ctk-scene-rest': ['End lightly', 'The pond and lawn are optional', 'Rest where conditions are suitable, check water edges, surfaces and current toilet signs, then return by the known entrance if the station connection is unclear.', 'The resting space belongs to every park user.'],
        },
        honestNote: 'The map shows the park as a whole rather than every named object. Current information does not cover crossings, a continuous step-free path, shade and toilets end to end.',
        aftertaste: 'If you leave remembering which literary work sits behind one plant—and have used the park without interrupting someone else’s rhythm—the short walk is complete.',
      },
      route: {
        title: 'One entrance, three details and an optional rest',
        mapNote: 'The map shows the park as a whole rather than every named object. Follow signs inside the park.',
        arrival: 'Choose BTS Mo Chit (BTS หมอชิต) or MRT Chatuchak Park (MRT สวนจตุจักร) only after checking the actual exit and crossing, then use one entrance you can return to.',
        timing: 'Allow 60–120 minutes for a slow walk and rest; shorten it for sun, rain, surfaces or fatigue.',
        friction: 'Shade, toilets and station connections are uneven. Let current signs and surfaces decide whether to continue or turn back.',
        stops: {
          'ctk-cand-park-point': ['Set the public-park rhythm', 'Chatuchak Park', 'Begin with walking, running, rest and nature observation before choosing a detail.', 'Give regular users the path and follow shared-space rules.'],
          'ctk-cand-literary': ['Plants-and-literature question', 'Literary garden', 'Look for pradu, butterfly pea and Rangoon creeper through signs or what is present, without claiming that flowers are in bloom.', 'Do not pick plants or enter beds.'],
          'ctk-cand-flower-clock': ['Time and care detail', 'Flower clock', 'Use the owner-listed name to consider season and maintenance, not as proof of today’s appearance.', 'View it from the path and keep out of planting.'],
          'ctk-cand-asean': ['Public object without invented symbolism', 'ASEAN sculpture', 'Notice form, placement and its relationship to the park without adding an unsupported interpretation.', 'Do not climb it or stage a scene that blocks others.'],
          'ctk-cand-pond': ['Rest chosen by present conditions', 'Pond and lawn', 'Finish where a suitable rest is actually available; check the water edge, surface and signs first.', 'Share the resting area and keep other users’ space intact.'],
        },
      },
      noticing: {
        'ctk-notice-literary-trees': ['Three plants have books behind them', 'Pradu, butterfly pea and Rangoon creeper are tied to three named literary works on the owner page.'],
        'ctk-notice-ordinary-use': ['Ordinary activity is the main event', 'The owner names walking, running, rest and nature photography, so this edition follows repeated use rather than neighbouring attractions.'],
        'ctk-notice-rules': ['Rules show how space is shared', 'The bicycle, drone, trading and tree-damage rules help reveal how the park balances different users.'],
      },
      respect: {
        'ctk-respect-shared-path': ['Leave the park’s existing rhythm intact', 'Move in a small group and step out of the running line before reading a sign or taking a photograph.'],
        'ctk-respect-planting': ['Look without touching the planting', 'Do not pick, enter beds or stage plants and objects, even while following the literary details.'],
        'ctk-respect-current-signs': ['Today’s sign outranks an old image', 'Hours, toilets and surfaces change; check current signs before relying on a webpage or the 2023 photograph.'],
      },
      faqs: [['How long should I allow?', 'Allow 60–120 minutes and shorten it for sun, rain, surfaces or fatigue.'], ['Where exactly is the literary garden?', 'The operator lists the feature name, but this edition has only a park-level point. Follow signs inside the park.'], ['Should I arrive by BTS or MRT?', 'Both are operator-listed approaches; choose only after checking the real exit, crossing and return.'], ['Does the 2023 image show today’s shade?', 'No. It records a dated view and shooting location, not present shade, flowers, quietness or construction.']],
      limitations: ['The map shows the park as a whole; follow park signs for each named feature.', 'Crossings, step-free continuity, shade and toilets require live checks.', 'The 2023 image does not establish current conditions.', 'Season, weather and crowding change the park rhythm, so the plan must stay easy to shorten or pause.'],
    },
  },
  '03125571-d073-4bb4-9ddf-96cfdc45937e': {
    claims: {
      'bkp-claim-reuse': 'The Bank of Thailand museum page says the former banknote-printing works became the home of a museum, library, archive and learning spaces.',
      'bkp-claim-2018': 'The museum page says the exhibition moved into the adapted former banknote-printing building in 2018.',
      'bkp-claim-vault': 'The caption for a Knowledge Vault photograph dated 21 December 2024 says the former strong room stores journals; the image does not establish current entry conditions.',
      'bkp-claim-separate': 'Physical proximity does not merge the Learning Center’s and Bang Khun Phrom Palace’s entry conditions.',
      'bkp-claim-accessibility': 'The operator service page separates museum accessibility support from the palace, which it describes as having no lift and no wheelchair service.',
      'bkp-claim-edge': 'The Learning Center and palace lie beyond the northern edge of the area shown on this page.',
    },
    reader: {
      scopeNote: '“Bang Khun Phrom” (บางขุนพรหม) here means the institutional story tying the former banknote works to the Bank of Thailand Learning Center (ศูนย์การเรียนรู้ธนาคารแห่งประเทศไทย) and Bang Khun Phrom Palace (วังบางขุนพรหม). The Learning Center and palace points sit beyond the northern edge of the area shown, so they are knowledge context rather than an internal visit route.',
      identity: ['The former Bang Khun Phrom (บางขุนพรหม) banknote works became a learning place that brings a museum, library, archive and learning spaces together.', 'Read the building’s change of role through three layers: the adapted banknote works, the exhibition’s 2018 move and a former strong room whose 2024 image caption says it stores journals.'],
      decision: ['Readers interested in adaptive reuse, financial history inside a former workplace and the different thresholds of a museum and palace.', 'Readers seeking to collect the museum and palace as one sequence of stops, or expecting one building’s conditions to transfer to the other.', null, 'The museum and palace are close, but their rules and accessibility information are separate; read each threshold on its own terms.'],
      story: {
        headline: 'From banknote works to a learning place that still remembers its old job',
        pullLine: 'A strong room that once protected valuables now stores journals—a small detail that makes Bang Khun Phrom’s adaptive-reuse story visible.',
        paragraphs: ['This Bang Khun Phrom story begins with a working building rather than a palace view: the former banknote works was adapted to bring a museum, library, archive and learning spaces together. That change lets financial history be read through the building itself, not only through display cases.', 'The museum page marks 2018 as the year the exhibition moved into the adapted former banknote works. A Knowledge Vault photograph dated 21 December 2024 gives the change a smaller object: its creator caption says the former strong room stores journals. One image links an old security function to the opening of knowledge.', 'The Bank of Thailand Learning Center and Bang Khun Phrom Palace must still be read as separate thresholds. Physical proximity does not merge their conditions, and the service page separates museum accessibility support from palace limitations. The useful lesson is not to collect both buildings, but to keep permission and accessibility attached to the institution that states them.'],
        chapters: {
          'bkp-scene-reuse': ['Old work inside a new role', 'The banknote works became a learning place', 'The museum, library, archive and learning spaces occupy a former workplace, making the building part of the subject rather than merely a container for exhibitions.', 'Use the operator’s museum page as the key to reading the building’s role.'],
          'bkp-scene-separation': ['One small object', 'The strong room remembers its old function', 'The caption for a Knowledge Vault photograph dated 21 December 2024 says the former strong room stores journals. The protected object changed from valuables to knowledge.', 'Read the caption with its date to keep the object in its documented moment.'],
          'bkp-scene-boundary': ['Two thresholds', 'The museum and palace do not borrow each other’s rules', 'The service page separates museum conditions and accessibility support from Bang Khun Phrom Palace, whose limitations include no lift and no wheelchair service.', 'Respect each door, workplace and institution on its own terms.'],
        },
        honestNote: null,
        aftertaste: 'Once you know that the former strong room stores journals, Bang Khun Phrom becomes more than a palace image: it also holds a working building’s change in how knowledge is kept.',
      },
      route: {
        routeWithheld: true,
        stops: {},
      },
      noticing: {
        'bkp-notice-reused-printworks': ['The workplace is part of the exhibition', 'The museum’s 2018 move into the former banknote works lets financial history and the building’s old function be read together.'],
        'bkp-notice-separate-thresholds': ['What the strong room protects has changed', 'The 2024 photograph caption says the former strong room stores journals, linking asset security with access to knowledge.'],
        'bkp-notice-outside-points': ['Accessibility statements belong to a building', 'Museum support does not transfer to the palace, whose operator-listed limitations are separate.'],
      },
      respect: {
        'bkp-respect-thresholds': ['Do not treat proximity as permission', 'The Learning Center and palace have different thresholds; entry to one is not a shortcut into the other.'],
        'bkp-respect-working-site': ['Keep accessibility information facility-specific', 'Use museum support information for the museum only; the palace lists its lift and wheelchair limitations separately.'],
      },
      faqs: [['What happened to the former banknote works?', 'The museum page describes an adapted building that brings the museum, library, archive and learning spaces together.'], ['Why does 2018 matter?', 'The museum page says the exhibition moved into the adapted former banknote works that year.'], ['What does the Knowledge Vault reveal about the building’s new role?', 'Its 21 December 2024 photograph caption says the former strong room stores journals, making it a small object that connects old work with access to knowledge.'], ['Can museum information be applied to the palace?', 'No. The service page keeps conditions and accessibility information facility-specific.']],
      limitations: [],
    },
  },
  '6ed7d283-8de3-4dd3-9301-a2227e3b7159': {
    claims: {
      'its-claim-exits': 'The station-operator page says Exit 1 points toward Itsaraphap Soi 34 (ซอยอิสรภาพ 34), Wat Hong Rattanaram (วัดหงส์รัตนาราม), Bangkok Yai police station, Phadung Tham Islam Mosque and Charoen Phat pier, while Exit 2 points toward Soi 23, Wat Ratchasittharam (วัดราชสิทธาราม), Wat Mai Phiren and Dilfallah Mosque (มัสยิดดิลฟัลลาห์).',
      'its-claim-station-access': 'The operator shows escalators, lifts and ramps at both exits. That information covers the station only; it does not describe a continuous pavement or the entrances to temples and mosques.',
      'its-claim-mrta': 'MRTA lists Itsaraphap station (สถานีอิสรภาพ) as BL32, with Exit 1 at Soi 34 and Exit 2 near Wat Ratchasittharam and Soi 23.',
      'its-claim-watratch': 'Bangkok Yai District (เขตบางกอกใหญ่) has a history page for Wat Ratchasittharam. Present entry, ceremonies and photography still follow signs and stewards.',
      'its-claim-wathong': 'The Tourism Authority of Thailand lists the name and location of Wat Hong Rattanaram; changeable hours and contact details should be checked with the temple.',
      'its-claim-study': 'Bangkok’s walking-and-cycling report helps frame movement questions along the Tha Phra–Itsaraphap corridor; it is a proposal, not a record that infrastructure was built.',
      'its-claim-dilfallah': 'The official mosque directory names Dilfallah Mosque (มัสยิดดินฟัลลาห์) and locates it in Wat Arun subdistrict (แขวงวัดอรุณ). It does not provide visitor hours or permission.',
    },
    reader: {
      scopeNote: '“Itsarapab” here means the area around Itsaraphap station (สถานีอิสรภาพ), using the operator spelling for the station. The page follows that station and three nearby religious institutions; it does not import Ban Mon (บ้านมอญ) or extend station facilities across every threshold.',
      identity: ['At Itsaraphap station (สถานีอิสรภาพ), one exit sign places temples, mosques, police, lanes and water transport beside one another. Read the area through those institutional functions, not one landmark.', 'This suits someone willing to read the sign, choose one side first and stop in public space when a crossing, ceremony or entrance is unclear.'],
      decision: ['Readers interested in Thonburi through the relationship among station, road and religious institutions, without needing to enter each one.', 'Anyone who needs a continuous step-free route, advance certainty about religious entry or a multi-stop walk without returning.', 'Allow 2–3 hours to read the sign, choose one side and return to the station; omit the other side when crossings, ceremony, weather or fatigue call for it.', 'The station lift says nothing about the pavement, crossings or religious entrances beyond it; remember the return and be ready to omit the other side.'],
      story: {
        headline: 'One station sign places several city functions side by side',
        pullLine: 'Itsaraphap is not about collecting temples and a mosque; it is about knowing where public-space reading ends and another institution’s threshold begins.',
        paragraphs: ['Itsaraphap becomes interesting before you leave the station. The exit list places institutions with very different functions in one sentence and turns BL32 into an orientation point rather than a passage to another landmark.', 'Lifts and ramps can inform an exit choice inside the station, while pavements, crossings and religious entrances beyond it must be read from current conditions.', 'Exit 1 and Exit 2 are choices at one station, not two separate destinations. Around that station sit Wat Hong Rattanaram (วัดหงส์รัตนาราม), Dilfallah Mosque (มัสยิดดินฟัลลาห์) and Wat Ratchasittharam (วัดราชสิทธาราม); none of those names is an automatic invitation to enter.'],
        chapters: {
          'its-scene-sign': ['Inside the station', 'The list is a cross-section of the road', 'Read both exit lists, then choose one side from actual conditions rather than treating every name as a promised destination.', 'Do not gather in front of stairs, lifts or the sign.'],
          'its-scene-east': ['Wat Hong side', 'Stopping before the threshold is complete', 'Use Wat Hong Rattanaram as a point for reading a religious institution from outside, then let signs, stewards or ceremony decide any next step.', 'Worship and ceremony take priority over photography.'],
          'its-scene-west': ['The other side is optional', 'Mosque and temple are not collection stops', 'Only if the real crossing works should you read Dilfallah Mosque or Wat Ratchasittharam from public space. There is no need to enter both—or cross at all.', 'Do not turn worship into a travel backdrop.'],
        },
        honestNote: 'Pavements, crossings, step-free continuity and entrances may differ from one section to the next. The four points show place relationships, not a continuous connecting path.',
        aftertaste: 'Let the station sign reveal several institutional functions—and let knowing when to stop become part of reading the city.',
      },
      route: {
        title: 'Read the sign once, then choose one side first',
        mapNote: 'The plan uses one station and three religious institutions as four separate places. Pavements, crossings and entrances between them must be read from current conditions.',
        arrival: 'Begin at BL32, inspect the working lift and ramp, then choose the Wat Hong side or the Wat Ratchasittharam side—not both by default.',
        timing: 'Allow 2–3 hours for one side and a station return; the other side is optional and should be omitted when current conditions call for it.',
        friction: 'Station facilities do not establish the onward path. Return to the station instead of forcing an unclear crossing or threshold.',
        stops: {
          'its-cand-station': ['Relationship-reading point', 'Itsaraphap station BL32', 'Read both exit lists, check the working facilities and choose one side without assuming the onward route is ready.', 'Stand clear of stairs, lifts and passenger flow.'],
          'its-cand-wathong': ['Religious institution where an outside stop is complete', 'Wat Hong Rattanaram', 'The Tourism Authority page gives the name and location; hours, ceremony and entry remain with the temple.', 'Worship and ceremony come before a camera.'],
          'its-cand-dilfallah': ['Another institutional type on the station sign', 'Dilfallah Mosque', 'The official directory gives the mosque’s name and location but not an invitation. Reading from public space can be a complete stop.', 'Remain outside without clear permission and never photograph worship.'],
          'its-cand-watratch': ['Other-side option when the crossing works', 'Wat Ratchasittharam', 'Use it as an option rather than an extra item, and follow current signs and stewards for ceremony or photography.', 'Do not interrupt ceremony or gather at the threshold.'],
        },
      },
      noticing: {
        'its-notice-two-exit-lists': ['Two exit lists form an institutional index', 'Temples, mosques, police, lanes and a pier appear together without implying that every place must be visited.'],
        'its-notice-access-limit': ['How far does the lift take you?', 'Operator-listed facilities describe the station, not the pavement, crossing or religious entrances beyond it.'],
        'its-notice-name-spelling': ['The mosque name varies slightly by source', 'The station page and official directory use slightly different spellings, so both forms remain attached to the same carefully resolved place.'],
      },
      respect: {
        'its-respect-threshold': ['A threshold is not automatic passage', 'The temple and mosque have their own purposes. Remaining in public space is a complete answer without clear permission.'],
        'its-respect-station-flow': ['Give passenger movement priority', 'Choose your side away from stairs, lifts and ramps so orientation does not become an obstruction.'],
        'its-respect-live-crossing': ['Read the real crossing before deciding', 'Station lifts and ramps do not describe the street beyond; let current signs, traffic and surfaces decide whether to cross or return.'],
      },
      faqs: [['Why are Exit 1 and Exit 2 not counted as two stops?', 'Both exits belong to one station decision, so they are not two separate destinations.'], ['Does the station lift make the route step-free?', 'No. It establishes station facilities only; the pavement, crossing and each institutional threshold need separate checks.'], ['Must I enter a temple or mosque for the story to be complete?', 'No. Reading from public space and stopping before an unclear threshold is a complete ending.'], ['How should I use the 2–3 hour range?', 'Treat it as flexible time for one side and a station return; shorten it for crossings, ceremony, weather or fatigue.']],
      limitations: ['Pavements, crossings and step-free continuity may differ by section.', 'Ceremony, hours and entry follow current signs and stewards.', 'Treat 2–3 hours as flexible time that can be shortened for current conditions.', 'Reading from public space and returning to the station is a complete plan; entering every place is unnecessary.'],
    },
  },
}

const unique = (values) => [...new Set(values)]
const sameSet = (left, right) => JSON.stringify(unique(left).sort()) === JSON.stringify(unique(right).sort())

const claimRows = (definition, mappedClaims) => mappedClaims.map((claim) => {
  const text = definition.claims[claim.claimId]
  if (!text) throw new Error(`C5 English claim missing: ${claim.claimId}`)
  return {
    claimId: claim.claimId,
    text,
    sourceIds: claim.sourceIds || claim.support?.map((support) => support.sourceId) || [],
  }
})

const buildPack = (definition, rows) => {
  const rowById = new Map(rows.map((row) => [row.claimId, row]))
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: rows,
    publicSeed: {
      known: rows.map((row) => ({ text: row.text, claimIds: [row.claimId], sourceIds: row.sourceIds })),
      questions: definition.pack.questions,
      safeUse: definition.pack.safeUse.map(({ text, claimIds }) => ({
        text,
        claimIds,
        sourceIds: unique(claimIds.flatMap((claimId) => rowById.get(claimId)?.sourceIds || [])),
      })),
      nextAction: definition.pack.nextAction,
    },
  }
}

const buildNormal = (definition, thaiBody, rows) => {
  const th = thaiBody.supportedModules
  const reader = definition.reader
  const translatedChapterIds = Object.keys(reader.story.chapters).sort()
  const thaiChapterIds = (th.story.chapters || []).map((chapter) => chapter.chapterId).sort()
  if (!sameSet(translatedChapterIds, thaiChapterIds)) throw new Error('C5 English chapter parity mismatch')
  const englishChapters = th.story.chapters.map((chapter) => {
    const [kicker, title, body, respectNote] = reader.story.chapters[chapter.chapterId]
    return { ...chapter, kicker, title, body, respectNote }
  })

  const thaiStops = th.routeDraft.stops || []
  const translatedStopIds = Object.keys(reader.route.stops).sort()
  const thaiStopIds = thaiStops.map((stop) => stop.candidateId).sort()
  if (!sameSet(translatedStopIds, thaiStopIds)) throw new Error('C5 English stop parity mismatch')
  const englishStops = thaiStops.map((stop) => {
    const [role, name, detail, respectNote] = reader.route.stops[stop.candidateId]
    return {
      candidateId: stop.candidateId,
      role,
      name,
      detail,
      sourceIds: stop.sourceIds,
      claimRefs: stop.claimRefs,
      sourceRefs: stop.sourceRefs,
      evidenceStatus: stop.evidenceStatus,
      sourceNote: 'Check current signs, surfaces, opening conditions and thresholds before continuing.',
      respectNote,
    }
  })

  const englishNoticing = th.noticingDraft.map((item) => {
    const translated = reader.noticing[item.noticingId]
    if (!translated) throw new Error(`C5 English noticing missing: ${item.noticingId}`)
    return { ...item, title: translated[0], detail: translated[1] }
  })
  const englishRespect = th.comfortRespectDraft.items.map((item) => {
    const translated = reader.respect[item.respectId]
    if (!translated) throw new Error(`C5 English respect missing: ${item.respectId}`)
    return { ...item, title: translated[0], note: translated[1] }
  })

  const decision = {
    goodFor: reader.decision[0],
    lessIdealFor: reader.decision[1],
    recommendedDuration: reader.decision[2],
    mainFriction: reader.decision[3],
    claimRefs: th.decision.claimRefs,
    sourceRefs: th.decision.sourceRefs,
    evidenceStatus: th.decision.evidenceStatus,
  }
  const routeDraft = {
    ...(reader.route.routeWithheld ? { routeWithheld: true } : {}),
    ...(th.routeDraft.mapNoteCitationPlacement ? { mapNoteCitationPlacement: th.routeDraft.mapNoteCitationPlacement } : {}),
    title: reader.route.title,
    mapNote: reader.route.mapNote,
    arrival: reader.route.arrival,
    timing: reader.route.timing,
    friction: reader.route.friction,
    claimRefs: th.routeDraft.claimRefs,
    sourceRefs: th.routeDraft.sourceRefs,
    evidenceStatus: th.routeDraft.evidenceStatus,
    stops: englishStops,
  }
  return {
    schemaVersion: 'citywiki-reader-localization-v1',
    language: 'en',
    claimTranslations: rows,
    supportedModules: {
      scopeNote: reader.scopeNote,
      identity: {
        truthStatement: reader.identity[0],
        quickAnswer: reader.identity[1],
        claimRefs: th.identity.claimRefs,
        sourceRefs: th.identity.sourceRefs,
        evidenceStatus: th.identity.evidenceStatus,
      },
      decision,
      story: {
        headline: reader.story.headline,
        pullLine: reader.story.pullLine,
        paragraphs: reader.story.paragraphs,
        paragraphEvidence: th.story.paragraphEvidence,
        chapters: englishChapters,
        honestNote: reader.story.honestNote,
        aftertaste: reader.story.aftertaste,
        claimRefs: th.story.claimRefs,
        sourceRefs: th.story.sourceRefs,
        evidenceStatus: th.story.evidenceStatus,
      },
      routeDraft,
      noticingDraft: englishNoticing,
      comfortRespectDraft: { items: englishRespect },
      faqDrafts: reader.faqs.map(([q, a], index) => ({ ...th.faqDrafts[index], q, a })),
    },
    limitations: reader.limitations,
  }
}

export function buildC5EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const definition = entries[localeId]
  if (!definition) return null
  const rows = claimRows(definition, mappedClaims)
  const mappedIds = mappedClaims.map((claim) => claim.claimId)
  if (!mappedIds.every((claimId) => definition.claims[claimId])) throw new Error(`C5 English claim parity failed for ${localeId}`)
  return thaiBody.kind === 'source_limited_planning_draft'
    ? buildNormal(definition, thaiBody, rows)
    : buildPack(definition, rows)
}

export const c5EnglishLocaleIds = Object.freeze(Object.keys(entries))
