// Final reader-facing overlays for the C1/C2 locales whose visit routes were
// rejected in independent editorial review. Keep these transformations at the
// end of each generator so an older route draft cannot leak back during a
// deterministic rebuild.

export const editorialRouteWithheldLocaleIds = Object.freeze([
  '228edb69-6e1a-42f7-8001-f3eed7ee016d',
  'd4b7a040-2175-4948-85ee-7a312e4c43c4',
  '4799a097-2826-41c1-94c3-3cdd193ed0e6',
])

const copy = Object.freeze({
  '228edb69-6e1a-42f7-8001-f3eed7ee016d': Object.freeze({
    th: Object.freeze({
      scopeNote: 'หน้านี้อ่านความต่างระหว่างเครือข่ายทางเชื่อมกับพื้นที่ระดับพื้นรอบราชประสงค์ และแยกงานสักการะที่ศาลเอราวัณออกจากบริบทของวัดปทุมวนาราม',
      quickAnswer: 'ใช้ทำความเข้าใจว่าเครือข่าย 18 จุดเป็นคำอธิบายระดับระบบ แต่ไม่ได้บอกว่าทางเชื่อมต่อเนื่อง และอ่านงานสักการะที่ศาลเอราวัณแยกจากเงื่อนไขของวัดปทุมวนารามได้; หน้านี้ยังไม่ให้เส้นทางเยี่ยมชม',
      goodFor: 'เหมาะกับผู้อ่านที่สนใจความต่างระหว่างคำอธิบายระดับเครือข่าย รายละเอียดการเข้าถึงทีละช่วง และงานสักการะที่ระดับพื้น',
      lessIdealFor: 'ยังไม่เหมาะใช้เป็นเส้นทางสำหรับผู้ที่ต้องการความต่อเนื่องของลิฟต์ จุดข้าม แผ่นนำทาง หรือการตามข้อมูลศาลแปดแห่งจากปี 2560',
      mainFriction: 'หน้านี้ยังไม่แสดงเส้นทาง เพราะข้อมูลปัจจุบันยังไม่ครอบคลุมความต่อเนื่องของลิฟต์ จุดข้าม แผ่นนำทาง และป้ายในทุกช่วง',
      paragraphs: Object.freeze({
        0: 'สมาคมผู้ประกอบการย่านราชประสงค์อธิบายเครือข่ายทางเชื่อม 18 จุดและการเชื่อมกับสถานีชิดลม ส่วนงานศึกษาของกรุงเทพมหานครบันทึกแผ่นนำทางเพียงบางช่วงและแบ่ง R-Walk เป็นสองส่วน ข้อมูลระดับเครือข่ายกับรายละเอียดทีละช่วงจึงเป็นคนละชั้น และยังไม่ยืนยันความต่อเนื่องปัจจุบัน',
        1: 'หน้าเจ้าของพื้นที่ศาลท้าวมหาพรหมเอราวัณอธิบายการถวายเครื่องสักการะและการรำแก้บนเป็นกิจกรรมที่มีระเบียบและผู้ปฏิบัติงานของตน ข้อมูลนี้ทำให้ศาลเป็นพื้นที่สักการะและการทำงาน ไม่ใช่เพียงหมุดใต้ทางเชื่อม',
        2: 'ข่าว ททท. ปี 2560 เสนอเส้นทางศาลแปดแห่งและกล่าวถึงทางเชื่อม 18 จุดในราชประสงค์ ข้อมูลนี้เป็นชั้นเวลาของปี 2560 ไม่ใช่รายการหรือเส้นทางสำหรับวันนี้ ส่วนหน้าวัดและสำนักงานเขตช่วยยืนยันชื่อกับบริบทของวัดปทุมวนาราม แต่เวลา พิธี กติกา และทางเข้ายังต้องดูจากวัด',
      }),
      noticing: Object.freeze({
        6: Object.freeze(['ชิดลมเชื่อมตรงกับเครือข่ายตามคำอธิบายของสมาคมย่าน', 'คำอธิบายนี้ไม่ได้ยืนยันลิฟต์ ทางลง จุดข้าม หรือความต่อเนื่องปัจจุบัน']),
      }),
      respect: Object.freeze({
        2: Object.freeze(['ประตูวัดมีเงื่อนไขของตนเอง', 'ให้ประกาศวัดและพิธีกำหนดว่าควรหยุดอยู่ภายนอกหรือไม่']),
      }),
      faqs: Object.freeze({
        0: Object.freeze(['เครือข่าย 18 จุดบอกการเข้าถึงต่อเนื่องไหม?', 'ยังสรุปไม่ได้ จำนวนมาจากสมาคมย่าน ขณะที่งานศึกษาของเมืองบันทึกแผ่นนำทางเพียงบางช่วงและแยก R-Walk เป็นสองส่วน']),
        1: Object.freeze(['ข้อมูลชิดลมบอกอะไร?', 'สมาคมย่านระบุการเชื่อมตรงกับชิดลม แต่ข้อมูลนี้ไม่ยืนยันสถานะลิฟต์ ทางลง จุดข้าม หรือป้ายในวันนี้']),
        2: Object.freeze(['ข้อมูลศาลแปดแห่งใช้เป็นเส้นทางวันนี้ได้ไหม?', 'ยังไม่ได้ เพราะเป็นข่าวปี 2560 และไม่มีข้อมูลปัจจุบันที่ยืนยันความต่อเนื่อง เวลา หรือเงื่อนไขของทุกแห่ง']),
        4: Object.freeze(['หน้านี้ให้เส้นทางเยี่ยมชมได้หรือยัง?', 'ยังไม่ได้ ต้องมีข้อมูลปัจจุบันหรือการสำรวจที่ครอบคลุมลิฟต์ จุดข้าม แผ่นนำทาง ป้าย และทางต่อในแต่ละช่วงก่อน']),
      }),
      limitations: Object.freeze([
        'สถานะลิฟต์ ประตู ป้าย จุดข้าม และแผ่นนำทางในแต่ละช่วงยังต้องตรวจใหม่',
        'งานศึกษาการเดินเท้ากับข้อมูลศาลแปดแห่งคงวันที่เดิม ไม่ใช้บอกสภาพวันนี้',
        'ข้อมูลสมาคมย่านอธิบายเครือข่าย แต่ไม่ยืนยันเส้นทางต่อเนื่องหรือการเข้าถึงของแต่ละคน',
      ]),
      primaryAudience: Object.freeze([
        'ผู้อ่านที่อยากเข้าใจความต่างระหว่างเครือข่ายทางเชื่อมกับพื้นที่สักการะระดับพื้น',
        'ผู้ที่ยอมแยกข้อเท็จจริงของเครือข่ายออกจากคำถามการเข้าถึงที่ยังต้องตรวจต่อ',
      ]),
    }),
    en: Object.freeze({
      scopeNote: 'This page reads the difference between Ratchaprasong’s walkway network and its ground-level places, keeping Erawan Shrine work separate from Wat Pathumwanaram’s own conditions.',
      quickAnswer: 'Use this page to understand that the 18 links describe a network rather than continuous access, and to read Erawan Shrine work separately from Wat Pathumwanaram’s conditions. It does not provide a visit route.',
      goodFor: 'Readers interested in the difference between network-scale descriptions, section-level access details and worship work at ground level.',
      lessIdealFor: 'Anyone needing a continuous lift, crossing or tactile path, or a current version of the eight-shrine material published in 2017.',
      mainFriction: 'No route is shown because current source coverage does not include continuous lifts, crossings, tactile guidance and signs across every section.',
      paragraphs: Object.freeze({
        0: 'The district association describes an 18-link walkway network and a Chit Lom connection, while the Bangkok study records tactile guidance on only some sections and divides R-Walk into two parts. Network scale and section-level access are different layers; neither establishes present continuity.',
        1: 'The Erawan Shrine owner page describes offerings and hired votive dance as organised activities with their own practitioners. That makes the shrine a place of worship and work, not merely a point beneath the walkway.',
        2: 'The Tourism Authority of Thailand’s eight-shrine material dates to 2017 and is not a present-day list or route. The Wat Pathumwanaram and Pathum Wan District pages support the temple name and place context, while current hours, ceremonies, visitor rules and entrances still require the temple’s own guidance.',
      }),
      noticing: Object.freeze({
        6: Object.freeze(['The district association describes a direct Chit Lom connection', 'That description does not establish current lifts, descents, crossings or continuity.']),
      }),
      respect: Object.freeze({
        2: Object.freeze(['A temple gate keeps its own conditions', 'Let current notices and ceremonies decide whether remaining outside is appropriate.']),
      }),
      faqs: Object.freeze({
        0: Object.freeze(['Do the 18 links establish continuous access?', 'No. The district association describes a network, while the city study records only partial tactile guidance and two R-Walk sections.']),
        1: Object.freeze(['What does the Chit Lom information establish?', 'The district association describes a direct connection, but it does not establish today’s lift, descent, crossing or sign conditions.']),
        2: Object.freeze(['Can the eight-shrine material be used as a route today?', 'Not yet. It dates to 2017 and no current source establishes continuity, hours or conditions across all eight places.']),
        3: Object.freeze(['What should I understand about Erawan Shrine?', 'It is a place of worship and organised offering and votive-dance work. Keep clear of worshippers and workers, and ask before photographing closely.']),
        4: Object.freeze(['Does this page provide a visit route?', 'No. Current source coverage of lifts, crossings, tactile guidance, signs and section-to-section conditions is incomplete.']),
      }),
      limitations: Object.freeze([
        'Lift, gate, sign, crossing and tactile-guidance conditions require a new section-by-section check.',
        'The walking study and eight-shrine material retain their original dates and do not establish today’s conditions.',
        'The district association describes a network, not a continuous route or equal access for every person.',
      ]),
    }),
  }),
  'd4b7a040-2175-4948-85ee-7a312e4c43c4': Object.freeze({
    th: Object.freeze({
      scopeNote: 'หน้านี้อ่านชื่อสถานี BRT ศูนย์นันทนาการวัดดอกไม้ และวัดดอกไม้เป็นข้อมูลสามชุดแยกกัน โดยยังไม่เชื่อมทั้งสามเป็นเส้นทางเยี่ยมชม',
      truthStatement: 'ข้อมูลวัดดอกไม้มีสามชั้นที่ควรอ่านแยกกัน: คู่มือ BRT ใช้ชื่อสถานีวัดดอกไม้ หน้าเมืองระบุศูนย์นันทนาการที่สาธุประดิษฐ์ 58 และระเบียนสถานที่ใช้ชื่อวัดดอกไม้พร้อมจุดอ้างอิง; แหล่งเหล่านี้ยังไม่ระบุทางเดินเชื่อม เวลา กติกา หรือสิทธิ์เข้า',
      quickAnswer: 'ใช้ทำความเข้าใจชื่อสถานี สถานะระบบ BRT และรายละเอียดของศูนย์นันทนาการได้ แต่ยังใช้วางแผนเดินเชื่อมไปวัดไม่ได้จนกว่าจะตรวจจุดข้าม พื้น ทางเข้า และทางกลับ',
      goodFor: 'เหมาะกับผู้อ่านที่สนใจว่าข้อมูลผู้ให้บริการขนส่ง หน้าเมือง และระเบียนสถานที่บอกข้อเท็จจริงคนละชั้นอย่างไร',
      lessIdealFor: 'ยังไม่เหมาะกับผู้ที่ต้องการทางเดินต่อเนื่อง ทางเข้าอาคารที่สำรวจแล้ว หรือกติกาเข้าวัดที่รู้ล่วงหน้า',
      mainFriction: 'หน้านี้ยังไม่แสดงเส้นทาง เพราะตารางที่มองเห็นลงวันที่ปี 2564 และข้อมูลเรื่องจุดข้าม พื้น ทางเข้า และทางกลับระหว่างสถานที่ยังไม่ครบ',
      pullLine: 'คู่มือ BRT ระบุชื่อสถานี หน้าเมืองระบุศูนย์นันทนาการและคอร์ส 11 รายการ ส่วนระเบียนสถานที่ระบุวัดดอกไม้; แหล่งทั้งสามยังไม่ยืนยันทางเดินเชื่อม',
      paragraphs: Object.freeze({
        1: 'หน้าติดตามโครงการของกรุงเทพมหานครอัปเดตวันที่ 21 กรกฎาคม 2569 ว่าระบบ BRT กำลังให้บริการเดินรถตามสัญญา ขณะเดียวกัน หน้าตาราง BRT ของ BTS ระบุชัดว่าตารางที่แสดงเริ่มใช้ตั้งแต่วันที่ 1 พฤศจิกายน 2564 สถานะระดับระบบจึงไม่ทำให้ตารางเก่ากลายเป็นข้อมูลบริการปัจจุบัน',
        2: 'คู่มือ BRT ของผู้ให้บริการระบุชื่อสถานีวัดดอกไม้ หน้าเมืองระบุศูนย์นันทนาการวัดดอกไม้ที่สาธุประดิษฐ์ 58 และระเบียนสถานที่ระบุชื่อวัดดอกไม้ แหล่งเหล่านี้รองรับชื่อของแต่ละแห่งแยกกัน แต่ยังไม่บอกจุดข้าม พื้น ทางเข้า หรือทางกลับที่เชื่อมต่อกัน',
      }),
      chapters: Object.freeze({
        2: Object.freeze({
          title: 'ชื่อและหมุดของวัดไม่เท่ากับสิทธิ์เข้า',
          respectNote: 'ให้ประกาศและพิธีของวัดกำหนดการใช้พื้นที่ โดยไม่อนุมานจากชื่อหรือหมุด',
        }),
      }),
      aftertaste: 'ชื่อสถานีหนึ่งชื่อ ศูนย์นันทนาการหนึ่งแห่ง ลานในร่ม และคอร์ส 11 รายการเป็นรายละเอียดที่มีเจ้าของชัดเจน ส่วนการเชื่อมถึงวัดยังเป็นคำถามที่ถนนและผู้ดูแลต้องตอบ',
      noticing: Object.freeze({
        6: Object.freeze(['คู่มือ BRT ระบุชื่อสถานีวัดดอกไม้', 'ชื่อสถานีช่วยระบุตัวตนของจุดขนส่ง แต่ไม่ยืนยันทางเดินเชื่อมไปยังศูนย์หรือวัด']),
      }),
      respect: Object.freeze({
        2: Object.freeze(['ขอบวัดมีเงื่อนไขของตนเอง', 'ชื่อและหมุดของวัดไม่แทนประกาศ พิธี หรือการอนุญาตให้เข้า']),
      }),
      faqs: Object.freeze({
        3: Object.freeze(['รู้ทางเดินจากสถานีถึงวัดแล้วหรือยัง?', 'ยังไม่ทราบ แหล่งระบุชื่อสถานี ศูนย์ และวัดแยกกัน แต่ไม่ได้บอกจุดข้าม พื้น ทางเข้า หรือทางกลับที่ต่อเนื่อง']),
        4: Object.freeze(['ชื่อและหมุดของวัดบอกว่าเข้าได้ไหม?', 'ไม่ได้บอก ระเบียนสถานที่รองรับชื่อและจุดอ้างอิง แต่ไม่แทนประกาศ พิธี หรือการอนุญาตให้เข้าในวันจริง']),
      }),
      limitations: Object.freeze([
        'ตรวจบริการ ค่าโดยสาร และการขึ้นลง BRT จากช่องทางปัจจุบันก่อนใช้งาน',
        'จุดข้าม พื้น ทางเข้าอาคาร ขอบวัด และทางกลับระหว่างสถานที่ยังไม่ผ่านการสำรวจ',
        'ชื่อสถานี ศูนย์ และวัดมาจากข้อมูลคนละชุดและยังไม่รวมกันเป็นเส้นทางเยี่ยมชม',
      ]),
      primaryAudience: Object.freeze([
        'ผู้อ่านที่อยากแยกข้อมูลของระบบ BRT ศูนย์นันทนาการ และวัดออกจากกันอย่างตรงไปตรงมา',
        'ผู้ที่ต้องการรู้ว่าสิ่งใดมีเจ้าของข้อมูลชัดเจนและสิ่งใดยังต้องสำรวจในพื้นที่',
      ]),
    }),
    en: Object.freeze({
      scopeNote: 'This page treats Wat Dokmai BRT station, Wat Dokmai Recreation Centre and Wat Dokmai as three separately sourced places. It does not join them into a visit route.',
      truthStatement: 'Wat Dokmai station, the recreation centre on Sathu Pradit 58 (สาธุประดิษฐ์ 58) and Wat Dokmai are three separately supported names; the records do not establish a connecting path.',
      quickAnswer: 'Use this page to understand the station name, the BRT system signal and the recreation centre’s details. It cannot yet support a walk to the temple without checked crossings, surfaces, entrances and a return.',
      goodFor: 'Readers interested in how transport-operator, city and place records establish different layers of fact.',
      lessIdealFor: 'Anyone needing a continuous walking path, a checked building entrance or assured temple access.',
      mainFriction: 'No route is shown because the visible timetable dates to 2021 and the crossings, surfaces, entrances and return between the places are not established.',
      pullLine: 'The BRT guide names a station, the city page describes a recreation centre and eleven courses, and the place record names Wat Dokmai; none establishes the path between them.',
      honestNote: 'The BRT system has a dated operating signal, while the visible timetable dates to 2021. Current crossings, surfaces, the centre entrance, the temple threshold and the return between places remain unresolved.',
      chapters: Object.freeze({
        2: Object.freeze({
          title: 'A temple name and point do not grant entry',
          respectNote: 'Let current notices and ceremonies govern use of the space; do not infer permission from a name or point.',
        }),
      }),
      aftertaste: 'One station name, one recreation centre, an indoor hall and eleven listed courses are specific owner-led details. The connection to the temple remains a question for the street and current stewards.',
      noticing: Object.freeze({
        6: Object.freeze(['The BRT guide names Wat Dokmai station', 'The station name identifies a transport point but does not establish a path to the centre or temple.']),
      }),
      respect: Object.freeze({
        2: Object.freeze(['The temple threshold keeps its own conditions', 'A name and point do not replace current notices, ceremonies or permission to enter.']),
      }),
      faqs: Object.freeze({
        3: Object.freeze(['Do we know the path from the station to the temple?', 'No. The records name the station, centre and temple separately but do not establish continuous crossings, surfaces, entrances or a return.']),
        4: Object.freeze(['Does the temple name and point establish permission to enter?', 'No. The place record supports the name and reference point, not current notices, ceremonies or permission to enter.']),
      }),
      limitations: Object.freeze([
        'Recheck BRT service, fare and station access through current operator channels.',
        'Crossings, surfaces, building entrances, the temple threshold and the return between places have not been field-checked.',
        'The station, centre and temple are supported separately and do not yet form a visit route.',
      ]),
    }),
  }),
  '4799a097-2826-41c1-94c3-3cdd193ed0e6': Object.freeze({
    th: Object.freeze({
      scopeNote: 'หน้านี้เชื่อมชั้นข้อมูลเรื่องชื่อ ความทรงจำ สถาปัตยกรรม และจิตรกรรมของวัดโสมนัส โดยไม่เสนอวงหรือเส้นทางเยี่ยมชม',
      quickAnswer: 'ใช้ทำความเข้าใจชื่อที่เป็นอนุสรณ์ สถาปัตยกรรมพระอุโบสถ จิตรกรรมสิบประเภท และแนวคิดของพระวิหารได้ แต่หน้านี้ยังไม่ให้เส้นทางเยี่ยมชม; เวลาเปิด พิธี การถ่ายภาพ พื้น ขั้น และทางเข้าต้องตรวจจากวัดหรือพื้นที่จริง',
      goodFor: 'เหมาะกับผู้อ่านที่สนใจความทรงจำ พุทธศิลป์ และความสัมพันธ์ระหว่างแนวคิด ภาพ และสถาปัตยกรรม',
      lessIdealFor: 'ยังไม่เหมาะกับผู้ที่ต้องรู้เวลาเปิด ถ่ายภาพภายใน หรือใช้ทางไร้ขั้นที่ตรวจแล้วโดยไม่มีข้อมูลปัจจุบันจากวัดและพื้นที่จริง',
      mainFriction: 'หน้านี้ยังไม่แสดงเส้นทาง เพราะเวลาเปิด พิธี การถ่ายภาพ พื้น ขั้น ทางเข้า วิธีมาถึง และขากลับยังไม่มีข้อมูลปัจจุบันที่ครบพอ',
      paragraphs: Object.freeze({
        2: 'วิทยานิพนธ์จุฬาลงกรณ์มหาวิทยาลัยศึกษาพระวิหารหลวงวัดโสมนัสในฐานะการออกแบบที่เชื่อมพระพุทธปฏิมาประธาน สถาปัตยกรรม และแนวคิดธรรมยุต ความสัมพันธ์นี้เป็นการตีความทางวิชาการที่ต้องคงที่มา และไม่ใช่คำพูดแทนความเชื่อของทุกคน',
      }),
      honestNote: 'เวลาเปิด พิธี การถ่ายภาพ พื้น ขั้น ทางเข้า ห้องน้ำ วิธีมาถึง และขากลับยังไม่มีข้อมูลปัจจุบันครบพอ; การตีความศิลปะต้องคงที่มา และหน้านี้จึงไม่เสนอรถสายใด',
      noticing: Object.freeze({
        5: Object.freeze(['จุดอ้างอิงทั้งสี่อยู่ในเส้นอ้างอิง แต่ไม่ให้สิทธิ์เข้า', 'จุดอ้างอิงของสถานที่ที่ศึกษาไว้ทั้งสี่อยู่ด้านในเส้นอ้างอิงที่หน้านี้ใช้ ผลคำนวณระดับจุดนี้ไม่ให้สิทธิ์เข้าพื้นที่ภายใน ป้าย พิธี และผู้ดูแลในวันจริงเป็นผู้กำหนดว่าจะเข้าได้หรือไม่']),
      }),
      respect: Object.freeze({
        0: Object.freeze(['พิธีมาก่อนความสนใจของผู้อ่าน', 'อยู่ภายนอกเมื่อมีพิธี ป้ายไม่ชัด หรือวัดไม่เชิญให้เข้า']),
        2: Object.freeze(['ตรวจการถ่ายภาพจากวัดหรือป้ายปัจจุบัน', 'คำแนะนำในวันจริงมีอำนาจเหนือข้อความในหน้านี้']),
      }),
      faqs: Object.freeze({
        0: Object.freeze(['เข้าอุโบสถและวิหารได้ไหม?', 'ยังสัญญาไม่ได้ ต้องดูป้าย เวลา พิธี และคำแนะนำของวัดในวันนั้น; การอยู่ภายนอกเป็นทางเลือกที่เคารพการใช้พื้นที่']),
        3: Object.freeze(['มีข้อมูลทางไร้ขั้นตลอดช่วงหรือยัง?', 'ยังไม่มี เพราะพื้น ขั้น ทางเข้า ห้องน้ำ วิธีมาถึง และทางกลับยังไม่ได้สำรวจครบ']),
      }),
      limitations: Object.freeze([
        'เวลาเปิด พิธี การถ่ายภาพ และการแต่งกายต้องตรวจจากวัดหรือป้ายปัจจุบัน',
        'พื้น ขั้น ทางลาด ทางเข้า ห้องน้ำ วิธีมาถึง และขากลับยังไม่ได้สำรวจอย่างต่อเนื่อง',
        'การตีความจิตรกรรมและพระวิหารต้องคงการอ้างที่มาและไม่พูดแทนความเชื่อของทุกคน',
        'ไม่มีข้อมูลผู้ให้บริการที่เปิดได้และตรงปลายทางพอให้หน้านี้เสนอรถสาย จุดลง ทางต่อ หรือขากลับ',
      ]),
      primaryAudience: Object.freeze([
        'ผู้อ่านที่สนใจชื่อ ความทรงจำ พุทธศิลป์ และสถาปัตยกรรมโดยไม่ต้องมีเส้นทางเยี่ยมชม',
        'ผู้ที่ยอมให้พิธี ป้าย และคำแนะนำปัจจุบันของวัดมาก่อนความต้องการเข้าอาคาร',
      ]),
    }),
    en: Object.freeze({
      scopeNote: 'This page connects documented layers of name, memory, architecture and murals at Wat Somanas. It does not offer a visit circuit or route.',
      quickAnswer: 'Use it to understand the memorial name, ubosot architecture, ten mural subjects and the viharn’s design idea. It does not provide a visit route; current opening, ceremonies, photography, surfaces, steps and entrances require the temple or an on-site check.',
      goodFor: 'Readers interested in memory, Buddhist art and the relationship between doctrine, image and architecture.',
      lessIdealFor: 'Anyone needing current opening, interior-photography rules or a checked step-free path without current temple and on-site information.',
      mainFriction: 'No route is shown because current opening, ceremonies, photography, surfaces, steps, entrances, arrival and return are not established well enough.',
      paragraphs: Object.freeze({
        2: 'A Chulalongkorn University thesis studies the royal viharn as a design linking the principal Buddha image, architecture and Dhammayut thought. This is an attributed academic interpretation, not a statement on behalf of every believer.',
      }),
      honestNote: 'Current opening, ceremonies, photography, surfaces, steps, entrances, toilets, arrival and return are not established well enough. Art interpretation remains attributed, and this page names no bus route.',
      noticing: Object.freeze({
        5: Object.freeze(['All four reference points are inside the line, but grant no access', 'All four studied place reference points are inside the line used by this page. This point-level calculation grants no interior access; current signs, ceremonies and stewards decide whether entry is appropriate.']),
      }),
      respect: Object.freeze({
        0: Object.freeze(['Ceremony comes before reader curiosity', 'Remain outside when worship is under way, signs are unclear or the temple does not invite entry.']),
        2: Object.freeze(['Check photography with the temple or current signs', 'Guidance on the day overrides this page.']),
      }),
      faqs: Object.freeze({
        0: Object.freeze(['Can I enter the ubosot and viharn?', 'That cannot be promised. Check current signs, ceremonies and temple guidance; remaining outside respects the place’s current use.']),
        3: Object.freeze(['Has a continuous step-free path been checked?', 'No. Surfaces, steps, entrances, toilets, arrival and return have not been checked end to end.']),
      }),
      limitations: Object.freeze([
        'Current opening, ceremonies, dress and photography require a temple or on-site check.',
        'Surfaces, steps, ramps, entrances, toilets, arrival and return have not been checked continuously.',
        'Art interpretation must remain attributed and must not speak for every believer.',
        'No currently opened operator source in this page establishes a bus route, stop, onward path or return.',
      ]),
    }),
  }),
})

const setRowText = (rows, overrides) => {
  if (!overrides) return
  for (const [indexText, value] of Object.entries(overrides)) {
    const index = Number(indexText)
    if (!rows?.[index]) throw new Error(`editorial route-withholding row missing at ${index}`)
    if (typeof rows[index] === 'string') rows[index] = value
    else rows[index].text = value
  }
}

const setPairs = (rows, overrides, fields) => {
  if (!overrides) return
  for (const [indexText, values] of Object.entries(overrides)) {
    const index = Number(indexText)
    const row = rows?.[index]
    if (!row) throw new Error(`editorial route-withholding pair missing at ${index}`)
    row[fields[0]] = values[0]
    row[fields[1]] = values[1]
  }
}

const setObjectFields = (rows, overrides) => {
  if (!overrides) return
  for (const [indexText, values] of Object.entries(overrides)) {
    const index = Number(indexText)
    const row = rows?.[index]
    if (!row) throw new Error(`editorial route-withholding object row missing at ${index}`)
    Object.assign(row, values)
  }
}

const rewriteThaiReaderText = (text) => String(text)
  .replaceAll('หลักฐาน', 'ข้อมูลต้นทาง')
  .replaceAll('ตรวจแล้ว', 'สำรวจแล้ว')
  .replaceAll('ยืนยันได้เพียง', 'ระบุเพียง')
  .replaceAll('ยืนยันได้', 'ระบุ')
  .replaceAll('ยังไม่ยืนยัน', 'ยังไม่ทราบ')
  .replaceAll('ไม่ยืนยัน', 'ไม่ได้บอก')
  .replaceAll('ยืนยัน', 'ระบุ')
  .replaceAll('พิสูจน์', 'แสดง')
  .replaceAll('รับรองล่วงหน้า', 'ที่รู้เงื่อนไขล่วงหน้า')
  .replaceAll('รับรองแล้ว', 'ที่สำรวจตลอดแนวแล้ว')
  .replaceAll('รับรอง', 'บอก')

const rewriteDeepStrings = (value, rewrite) => {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      if (typeof entry === 'string') value[index] = rewrite(entry)
      else rewriteDeepStrings(entry, rewrite)
    })
    return
  }
  if (!value || typeof value !== 'object') return
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') value[key] = rewrite(entry)
    else rewriteDeepStrings(entry, rewrite)
  }
}

export const isEditorialRouteWithheldLocale = (localeId) => (
  editorialRouteWithheldLocaleIds.includes(localeId)
)

export function applyEditorialRouteWithholding({ localeId, language, modules }) {
  const languageCopy = copy[localeId]?.[language]
  if (!languageCopy) return modules
  if (!modules?.identity || !modules?.decision || !modules?.story) {
    throw new Error(`${localeId}:${language}: editorial route-withholding modules incomplete`)
  }

  modules.scopeNote = languageCopy.scopeNote
  if (languageCopy.truthStatement) modules.identity.truthStatement = languageCopy.truthStatement
  modules.identity.quickAnswer = languageCopy.quickAnswer
  modules.decision.goodFor = languageCopy.goodFor
  modules.decision.lessIdealFor = languageCopy.lessIdealFor
  modules.decision.mainFriction = languageCopy.mainFriction
  modules.decision.recommendedDuration = null
  for (const mapName of ['claimRefs', 'sourceRefs', 'evidenceStatus']) {
    if (modules.decision[mapName]) delete modules.decision[mapName].recommendedDuration
  }

  setRowText(modules.story.paragraphs, languageCopy.paragraphs)
  if (languageCopy.pullLine) modules.story.pullLine = languageCopy.pullLine
  if (languageCopy.honestNote) modules.story.honestNote = languageCopy.honestNote
  if (languageCopy.aftertaste) modules.story.aftertaste = languageCopy.aftertaste
  setObjectFields(modules.story.chapters, languageCopy.chapters)
  setPairs(modules.noticingDraft, languageCopy.noticing, ['title', 'detail'])
  setPairs(modules.comfortRespectDraft?.items, languageCopy.respect, ['title', 'note'])
  setPairs(modules.faqDrafts, languageCopy.faqs, ['q', 'a'])

  for (const container of [modules, modules.identity, modules.decision, modules.story]) {
    delete container.visitCta
    delete container.cta
  }
  modules.routeDraft = { routeWithheld: true, stops: [] }
  if (language === 'th') rewriteDeepStrings(modules, rewriteThaiReaderText)
  return modules
}

export function editorialRouteWithholdingLimitations({ localeId, language, fallback }) {
  const limitations = copy[localeId]?.[language]?.limitations
    ? [...copy[localeId][language].limitations]
    : fallback
  return language === 'th' && Array.isArray(limitations)
    ? limitations.map(rewriteThaiReaderText)
    : limitations
}

export function editorialRouteWithholdingPrimaryAudienceTh(localeId, fallback) {
  return copy[localeId]?.th?.primaryAudience
    ? copy[localeId].th.primaryAudience.map(rewriteThaiReaderText)
    : fallback
}
