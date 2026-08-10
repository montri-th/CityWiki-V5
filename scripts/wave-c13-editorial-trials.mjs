const spine = (id, thesis, claimIds, status = 'publishable_alternate', score = 94, rationale = 'Evidence-bound alternate that preserves entity and access limits.') => ({
  spineId: id,
  thesis,
  supportingClaimIds: claimIds,
  status,
  score,
  rationale,
})

const hook = (id, text, charmClass, claimIds, status = 'publishable_alternate', score = 95, rationale = 'A place-specific small true thing with an explicit evidence cap.') => ({
  hookId: id,
  text,
  class: charmClass,
  supportingClaimIds: claimIds,
  status,
  score,
  rationale,
})

const rejected = (id, text, charmClass, rationale) => hook(id, text, charmClass, [], 'rejected_unsourced_or_transferable', 1, rationale)

const trials = {
  bkgw: {
    spines: [
      spine('bkgw-spine-water-network', 'อ่านคลองบางขี้แก้งผ่านชื่อปลายคลอง ถนนที่มาชน และลำกระโดงที่แยกออกไป แล้วหยุดตรงคำว่า “ตะวันตก” ซึ่งชุดหลักฐานนี้ยังไม่กำหนด', ['bkgw-claim-canal', 'bkgw-claim-branch', 'bkgw-claim-west-gap'], 'selected', 99, 'The water-network detail is specific, useful and does not invent a west-side neighbourhood.'),
      spine('bkgw-spine-setthakit', 'ให้ถนนหมู่บ้านเศรษฐกิจทำหน้าที่เป็นความสัมพันธ์ทางโครงสร้างพื้นฐาน ไม่ใช่เส้นแบ่งชุมชนหรือทางเดินที่รับรองแล้ว', ['bkgw-claim-setthakit', 'bkgw-claim-plan']),
      spine('bkgw-spine-dated-work', 'วางงานขุดลอกปี 2564 งานลำกระโดงปี 2566 และงานถนนปี 2567 ตามช่วงเวลาของตน ไม่เปลี่ยนเป็นสภาพวันนี้', ['bkgw-claim-canal', 'bkgw-claim-branch', 'bkgw-claim-road']),
      spine('bkgw-spine-canal-life', 'เล่าวิถีชุมชนคลองฝั่งตะวันตกที่สงบและเดินง่าย', [], 'rejected_invented_persona', 1, 'No resident voice, accepted west boundary or end-to-end path supports this persona.'),
    ],
    hooks: [
      hook('bkgw-hook-endpoints', 'หน้าปี 2564 สะกด “บางขี้เก้ง” ส่วนหน้าลำกระโดงสะกด “บางขี้แก้ง”—ความต่างหนึ่งตัวอักษรต้องอยู่กับต้นทาง และยังไม่บอกว่า “ตะวันตก” เริ่มตรงไหน', 'source_spelling', ['bkgw-claim-canal'], 'selected_publishable', 99),
      hook('bkgw-hook-branch', 'คำว่า “ลำกระโดงแยกคลองบางขี้แก้ง” เตือนว่าทางน้ำย่อยไม่ควรถูกยุบเป็นคลองหลักหรือย่านเดียว', 'infrastructure_vocabulary', ['bkgw-claim-branch']),
      hook('bkgw-hook-setthakit', 'ถนนหมู่บ้านเศรษฐกิจปรากฏคู่กับคลองบางขี้แก้งในงานระบายน้ำ แต่ถนนหนึ่งเส้นยังแบ่งตะวันตกให้คนทั้งพื้นที่ไม่ได้', 'road_water_relation', ['bkgw-claim-setthakit']),
      hook('bkgw-hook-soi', 'งานซอยจากถนน 60 พรรษามหาราชินีสิ้นสุดที่คลองบางขี้แก้ง—ปลายโครงการคือจุดสัมพันธ์ ไม่ใช่ทางเข้าของเรื่อง', 'project_endpoint', ['bkgw-claim-road']),
      hook('bkgw-hook-plan', 'แผนงานที่ต่อเนื่องหลายปีบอกว่าคลองมีหลายช่วงให้ดูแล ไม่ได้ยืนยันสภาพน้ำหรือทางเดินตลอดแนว', 'plan_scope', ['bkgw-claim-plan']),
      hook('bkgw-hook-date', 'ตัวเลขความคืบหน้าของงานเก่าต้องอยู่กับวันรายงาน ไม่ใช่กลายเป็นคำรับรองการเข้าถึงวันนี้', 'date_scope', ['bkgw-claim-branch', 'bkgw-claim-road']),
      hook('bkgw-hook-west', 'คำว่า “ตะวันตก” ต้องมีเส้นแบ่งและคนใช้ชื่อที่อธิบายได้ ก่อนกลายเป็นนัดหมายหรือเรื่องเล่า', 'directional_owner', ['bkgw-claim-west-gap']),
      hook('bkgw-hook-field', 'สิ่งที่ยังต้องเห็นจริงคือฝั่งคลอง จุดข้าม พื้นผิว และทางกลับ—ไม่ใช่ภาพกว้างที่เดาจากชื่อคลอง', 'field_question', ['bkgw-claim-west-gap']),
      rejected('bkgw-hook-clean', 'คลองสะอาดและไม่ท่วมหลังขุดลอก', 'false_outcome', 'Dredging projects do not establish present water quality or flood protection.'),
      rejected('bkgw-hook-walk', 'เดินเลียบคลองฝั่งตะวันตกได้ต่อเนื่อง', 'fabricated_route', 'No public right-of-way or return has been checked.'),
      rejected('bkgw-hook-community', 'ชุมชนคลองเก่าใช้ชีวิตเรียบง่ายเหมือนกัน', 'romantic_flattening', 'No plural community evidence supports a shared persona.'),
      rejected('bkgw-hook-hours', 'เหมาะไปช่วงเย็นทุกวัน', 'invented_daypart', 'No opening, daypart or visitor entity is established.'),
    ],
  },
  bkns: {
    spines: [
      spine('bkns-spine-layered-name', 'แยกบางขุนนนท์ในฐานะแขวง คลอง สถานี และกรอบกิจกรรมวัด ก่อนถามว่าคำว่า “ใต้” ตั้งใจแบ่งจากอะไร', ['bkns-claim-admin', 'bkns-claim-canals', 'bkns-claim-station', 'bkns-claim-south-gap'], 'selected', 99, 'The layered name collision is the reader decision.'),
      spine('bkns-spine-temples', 'ใช้รายชื่อวัดในกิจกรรมปี 2568เป็นชั้นวัฒนธรรมตามวัน ไม่ต่อเป็นวงเดินประจำหรือขอบเขตบางขุนนนท์ใต้', ['bkns-claim-temples', 'bkns-claim-south-gap']),
      spine('bkns-spine-construction', 'วางสถานีสีน้ำเงิน ทางเท้าที่กำลังปรับปรุง และรถไฟฟ้าสายสีส้มที่ก่อสร้างอยู่คนละสถานะ', ['bkns-claim-station', 'bkns-claim-footpath', 'bkns-claim-orange']),
      spine('bkns-spine-old-town', 'เล่าย่านวัดเก่าแสนสงบที่เหมาะเดินทั้งวัน', [], 'rejected_stereotype', 1, 'No current route, hours, shared identity or daypart supports this.'),
    ],
    hooks: [
      hook('bkns-hook-khwaeng', 'สำนักงานเขตใช้ “บางขุนนนท์” เป็นชื่อแขวง แต่ไม่ได้มีหน่วยทางปกครองชื่อ “บางขุนนนท์-ใต้”', 'administrative_scale', ['bkns-claim-admin'], 'selected_publishable', 99),
      hook('bkns-hook-two-canals', 'คลองบางขุนนนท์กับคลองมอญอยู่คนละแถวในบัญชีคลอง—เส้นน้ำสองชื่อไม่ควรถูกยุบเป็นขอบเดียว', 'waterway_distinction', ['bkns-claim-canals']),
      hook('bkns-hook-bl04', 'BL04 ยืนยันชื่อสถานีบางขุนนนท์ได้ แต่สถานีหนึ่งจุดไม่ยืนยันด้านใต้ของย่าน', 'station_scale', ['bkns-claim-station']),
      hook('bkns-hook-five-temples', 'กิจกรรมวันที่ 26 เมษายน 2568 เรียงวัดห้าแห่งเป็นครั้งหนึ่ง ไม่ใช่เส้นทางเปิดทุกวัน', 'event_date_cap', ['bkns-claim-temples']),
      hook('bkns-hook-sidewalk', 'รายงานล่าสุดที่เปิดได้วันที่ 21 กรกฎาคม 2569 ระบุทางเท้าหนึ่งช่วง 40% และดำเนินการตามสัญญา—ต้องเห็นหน้างานก่อนบอกทางต่อ', 'construction_friction', ['bkns-claim-footpath']),
      hook('bkns-hook-orange', 'ข่าว รฟม. วันที่ 19 กุมภาพันธ์ 2568 กล่าวถึงการตรวจมาตรการระหว่างก่อสร้าง รวมทางเดินเท้าชั่วคราว ไม่ใช่คำรับรองสภาพวันนี้', 'future_not_present', ['bkns-claim-orange']),
      hook('bkns-hook-south', 'คำว่าใต้ต้องตอบให้ได้ว่าใต้ของแขวง คลอง สถานี ถนน หรือกลุ่มสถานที่', 'directional_owner', ['bkns-claim-south-gap']),
      hook('bkns-hook-threshold', 'วัด สถานี และพื้นที่ก่อสร้างอยู่ใกล้กันได้โดยไม่ใช้ทางเข้า กติกา หรือเวลาชุดเดียวกัน', 'threshold_distinction', ['bkns-claim-station', 'bkns-claim-temples', 'bkns-claim-orange']),
      rejected('bkns-hook-circuit', 'เดินครบห้าวัดจากสถานีได้ในสองชั่วโมง', 'fabricated_itinerary', 'A dated event does not establish a current public circuit or duration.'),
      rejected('bkns-hook-open', 'วัดทุกแห่งเปิดตลอดวัน', 'unverified_hours', 'No current steward statement covers every temple.'),
      rejected('bkns-hook-easy', 'ทางเท้าปรับปรุงแล้วเดินสะดวกตลอด', 'false_assurance', 'A project status is not an end-to-end field check.'),
      rejected('bkns-hook-local', 'เป็นย่านวัดดั้งเดิมของคนท้องถิ่นแท้', 'romantic_flattening', 'No plural current community evidence supports the identity claim.'),
    ],
  },
  bkn: {
    spines: [
      spine('bkn-spine-collision', 'ตามชื่อบางเขนผ่านเขตปัจจุบัน แขวงตลาดบางเขน สถานี โรงเรียน และวิทยาเขต แล้วรักษาขนาดของแต่ละชื่อไว้', ['bkn-claim-district', 'bkn-claim-laksi', 'bkn-claim-station', 'bkn-claim-campus', 'bkn-claim-school'], 'selected', 99, 'The name genuinely crosses current administrative, transport and institutional grains.'),
      spine('bkn-spine-history', 'ใช้ประวัติการแบ่งเขตอธิบายว่าทำไมชื่อบางเขนยังอยู่หลายที่ โดยไม่เลือกหน่วยใดแทนเป้าหมาย', ['bkn-claim-district', 'bkn-claim-laksi', 'bkn-claim-unresolved']),
      spine('bkn-spine-water', 'เก็บคลองบางเขนเป็นชั้นทางน้ำอีกชั้นหนึ่ง ไม่เปลี่ยนชื่อโครงการคลองเป็นขอบเขตของคน', ['bkn-claim-canal', 'bkn-claim-unresolved']),
      spine('bkn-spine-district-life', 'สรุปวิถีคนบางเขนจากชื่อที่ยังค้างอยู่หลายเขต', [], 'rejected_invented_persona', 1, 'Name persistence cannot establish one present community or persona.'),
    ],
    hooks: [
      hook('bkn-hook-two-khwaeng', 'เขตบางเขนปัจจุบันแบ่งเป็นอนุสาวรีย์กับท่าแร้ง—คำว่า “บางเขน” เฉย ๆ จึงยังใหญ่เกินนัดหมาย', 'administrative_scale', ['bkn-claim-district'], 'selected_publishable', 99),
      hook('bkn-hook-talat', 'เขตหลักสี่มีแขวงตลาดบางเขน ชื่อบางเขนจึงอยู่ได้โดยไม่อยู่ในเขตบางเขนปัจจุบัน', 'administrative_collision', ['bkn-claim-laksi']),
      hook('bkn-hook-station', 'สถานีบางเขนอยู่ที่ช่วงกำแพงเพชร 6 ตัดงามวงศ์วาน—เป็นโหนดหนึ่ง ไม่ใช่ทั้งเขต', 'station_node', ['bkn-claim-station']),
      hook('bkn-hook-campus', 'หน้ามหาวิทยาลัยใช้ชื่อ “มหาวิทยาลัยเกษตรศาสตร์ บางเขน” กับที่อยู่ลาดยาว จตุจักร', 'institutional_name', ['bkn-claim-campus']),
      hook('bkn-hook-school', 'โรงเรียนบางเขนอยู่ในแขวงตลาดบางเขน เขตหลักสี่ ชื่อสถาบันจึงช่วยแยกพื้นที่ แต่ไม่เปิดทางผ่าน', 'institution_threshold', ['bkn-claim-school']),
      hook('bkn-hook-canal', 'คลองบางเขนมีช่วงโครงการของตนเอง—ชื่อทางน้ำไม่ควรถูกใช้แทนเขต สถานี หรือวิทยาเขต', 'waterway_grain', ['bkn-claim-canal']),
      hook('bkn-hook-fullname', 'คำต่อท้ายว่าเขต แขวง สถานี โรงเรียน คลอง หรือวิทยาเขตเปลี่ยนปลายทางทันที', 'full_name', ['bkn-claim-unresolved']),
      hook('bkn-hook-arrival', 'ก่อนออกเดินทางต้องได้ชื่อเต็มและเจ้าของสถานที่ ไม่ใช่เดาจากตำแหน่งชื่อที่ใกล้กัน', 'entity_question', ['bkn-claim-unresolved']),
      rejected('bkn-hook-one', 'บางเขนทั้งหมดคือย่านเดียวกัน', 'invented_area', 'Current official and institutional sources show multiple distinct entities.'),
      rejected('bkn-hook-campus-open', 'ใช้วิทยาเขตเป็นทางเดินผ่านได้', 'permission_violation', 'An address does not grant public passage.'),
      rejected('bkn-hook-station-route', 'เริ่มสถานีแล้วเดินครบย่านในครึ่งวัน', 'fabricated_itinerary', 'No target extent, path or duration is verified.'),
      rejected('bkn-hook-people', 'คนบางเขนมีวิถีเดียวกันแม้อยู่หลายเขต', 'collective_voice', 'No plural resident evidence supports a single identity.'),
    ],
  },
  bksrt: {
    spines: [
      spine('bksrt-spine-two-stations', 'เริ่มจากข้อเท็จจริงเล็กแต่ตัดสินใจได้: แผนผังผู้ให้บริการแยกวัดเสมียนนารีกับบางเขนเป็นคนละสถานี', ['bksrt-claim-route', 'bksrt-claim-bangkhen', 'bksrt-claim-wat'], 'selected', 99, 'Two operator-defined nodes prevent catchment conflation.'),
      spine('bksrt-spine-corridor', 'อ่านถนนกำแพงเพชร 6 เป็นแนวที่มีสถานีและสถาบันหลายแห่ง โดยไม่ทำให้แนวถนนเป็นพื้นที่ชื่อ Bang Ken SRT', ['bksrt-claim-bangkhen', 'bksrt-claim-wat', 'bksrt-claim-moca']),
      spine('bksrt-spine-suffix', 'ให้คำต่อท้าย SRT จำกัดคำถามไปที่รถไฟ แต่ยังต้องเลือกระหว่างตัวสถานี พื้นที่รับส่ง และบริเวณรอบสถานี', ['bksrt-claim-route', 'bksrt-claim-gap']),
      spine('bksrt-spine-artwalk', 'จัดเส้นทางรถไฟ–พิพิธภัณฑ์–มหาวิทยาลัยในสองชั่วโมง', [], 'rejected_fabricated_itinerary', 1, 'No thresholds, crossings, current hours or return are verified.'),
    ],
    hooks: [
      hook('bksrt-hook-rn04', 'หน้าสถานีบางเขนยืนยันจุดตัดกำแพงเพชร 6–งามวงศ์วาน แต่ข้อมูลปี 2565ไม่รับรองทางเข้าวันนี้', 'station_date_cap', ['bksrt-claim-bangkhen'], 'selected_publishable', 99),
      hook('bksrt-hook-rn03', 'สถานีวัดเสมียนนารีอยู่คนละจุดในลาดยาว จตุจักร แม้จะอยู่บนแนวเดียวกัน', 'separate_station', ['bksrt-claim-wat']),
      hook('bksrt-hook-route', 'ผังเส้นทางปัจจุบันวางวัดเสมียนนารีก่อนบางเขน—ชื่อทั้งสองจึงไม่ใช่ทางเข้าเดียวกัน', 'operator_sequence', ['bksrt-claim-route']),
      hook('bksrt-hook-moca', 'MOCA ระบุที่อยู่กำแพงเพชร 6 ของตนเอง เป็นสถาบันอีกแห่ง ไม่ใช่ขอบเขตสถานี', 'institution_threshold', ['bksrt-claim-moca']),
      hook('bksrt-hook-campus', 'หน้ามหาวิทยาลัยระบุ “มหาวิทยาลัยเกษตรศาสตร์ บางเขน” ส่วนหน้าสถานีปี 2565 ระบุประตู 7 และ 8 ไปวิทยาเขต—เป็นความสัมพันธ์ที่มีต้นทาง ไม่ใช่ขอบเขตเดียวกัน', 'institution_collision', ['bksrt-claim-campus']),
      hook('bksrt-hook-srt', 'SRT ช่วยชี้ว่ากำลังพูดเรื่องรถไฟ แต่ยังไม่บอกว่าหมายถึงอาคารสถานี ชานชาลา หรือพื้นที่รอบสถานี', 'suffix_scope', ['bksrt-claim-gap']),
      hook('bksrt-hook-spelling', 'Bang Ken ในชุดข้อมูลกับ Bang Khen ของผู้ให้บริการต้องผูกด้วยชื่อสถานีเต็ม ไม่ใช่เดาว่าเป็นพื้นที่เดียวกัน', 'spelling_resolution', ['bksrt-claim-bangkhen', 'bksrt-claim-gap']),
      hook('bksrt-hook-threshold', 'พิพิธภัณฑ์ มหาวิทยาลัย และสถานีมีผู้ดูแลคนละราย แม้ใช้ถนนเส้นเดียวกันหรือมีทางออกสถานีอ้างถึงสถาบัน', 'stewardship', ['bksrt-claim-moca', 'bksrt-claim-campus', 'bksrt-claim-gap']),
      rejected('bksrt-hook-one-station', 'วัดเสมียนนารีกับบางเขนเป็นสถานีเดียวกัน', 'entity_conflation', 'The current operator route lists them separately.'),
      rejected('bksrt-hook-open', 'ข้อมูลปี 2565รับรองลิฟต์และเวลาเปิดปัจจุบัน', 'stale_operation', 'The station detail pages are dated and must not guarantee current operation.'),
      rejected('bksrt-hook-museum', 'เดินจากสถานีถึงพิพิธภัณฑ์ได้สะดวก', 'false_access', 'No crossing, surface or threshold has been checked.'),
      rejected('bksrt-hook-catchment', 'พื้นที่รอบสองสถานีคือชุมชน Bang Ken SRT', 'invented_boundary', 'No operator or community source defines that catchment.'),
    ],
  },
  bsn: {
    spines: [
      spine('bsn-spine-layers', 'แยกบางซ่อนในฐานะชื่อเดิมทางปกครอง ตลาด คลอง และสถานีสองระบบ ก่อนเลือกสิ่งที่จะเล่า', ['bsn-claim-admin', 'bsn-claim-history', 'bsn-claim-market', 'bsn-claim-pp15', 'bsn-claim-rw02'], 'selected', 99, 'The historical/current and two-system distinctions are decisive.'),
      spine('bsn-spine-interchange', 'ให้ PP15 กับ RW02 อธิบายการเชื่อมต่อของสองระบบ โดยไม่เปลี่ยนสถานีเป็นขอบเขตย่าน', ['bsn-claim-pp15', 'bsn-claim-rw02']),
      spine('bsn-spine-water-market', 'วางตลาดกับคลองบางซ่อนไว้เป็นคนละสิ่งที่ใช้ชื่อร่วมกัน และรักษางานคลองไว้กับวันรายงาน', ['bsn-claim-market', 'bsn-claim-canal', 'bsn-claim-unresolved']),
      spine('bsn-spine-authentic', 'พาเดินตลาด ชุมชนริมน้ำ และวัดเก่าแบบบางซ่อนแท้', [], 'rejected_romantic_route', 1, 'No community voice, verified route, hours or collective identity supports this.'),
    ],
    hooks: [
      hook('bsn-hook-current-admin', 'หน้าเลือกตั้งเขตบางซื่อปี 2569 แบ่งรายการใต้หัวข้อ “แขวงบางซื่อ” กับ “แขวงวงศ์สว่าง” โดยใช้ยืนยันเพียงหัวข้อบนหน้าตามวันที่', 'dated_election_headings', ['bsn-claim-admin'], 'selected_publishable', 99),
      hook('bsn-hook-history', 'บางซ่อนเคยเป็นชื่อตำบลในประวัติเขต ชื่อเดิมอธิบายการคงอยู่ของชื่อได้แต่ไม่คืนขอบเขตเดิมมาเป็นปัจจุบัน', 'historical_name', ['bsn-claim-history']),
      hook('bsn-hook-pp15', 'MRTA เรียกสถานีบางซ่อน PP15 และแยกการเชื่อมต่อไป RW02 อย่างชัดเจน', 'interchange_code', ['bsn-claim-pp15']),
      hook('bsn-hook-rw02', 'ผู้ให้บริการรถไฟชานเมืองวาง RW02 ตรงที่หยุดรถไฟบางซ่อนเดิม—เป็นชั้นประวัติของสถานี ไม่ใช่ย่านทั้งหมด', 'former_halt', ['bsn-claim-rw02']),
      hook('bsn-hook-market', 'กทม. เรียก “ตลาดบางซ่อน” เป็นจุดทำการค้าหนึ่งจุด ตัวเลขรวมเจ็ดจุดห้ามยกมาเป็นจำนวนของตลาดนี้', 'market_scope', ['bsn-claim-market']),
      hook('bsn-hook-canal', 'งานปี 2569 เชื่อมคูน้ำวัดเชิงหวายกับคลองแยกคลองบางซ่อน—ความสัมพันธ์ของทางน้ำไม่ใช่เส้นทางสาธารณะ', 'dated_waterwork', ['bsn-claim-canal']),
      hook('bsn-hook-fullname', 'คำว่า PP15, RW02, ตลาด, คลอง หรือชื่อเดิมทางปกครองเปลี่ยนสิ่งที่ “บางซ่อน” หมายถึงทันที', 'full_name', ['bsn-claim-unresolved']),
      hook('bsn-hook-choose', 'ก่อนนัดหมายหรือเขียนเรื่องต้องเลือกให้ได้ว่าหมายถึงสถานีไหน ตลาด คลอง หรือหน่วยที่มีชื่อเต็มใด', 'entity_question', ['bsn-claim-unresolved']),
      rejected('bsn-hook-khwaeng', 'บางซ่อนเป็นแขวงปัจจุบันของเขตบางซื่อ', 'false_administration', 'The 2026 district election page only supports its exact Bang Sue and Wong Sawang headings; it does not prove permanent status or a Bang Son khwaeng.'),
      rejected('bsn-hook-market-hours', 'ตลาดบางซ่อนเปิดทุกวันตามเวลาสถานี', 'hours_transfer', 'Station operation cannot establish market hours.'),
      rejected('bsn-hook-canalwalk', 'เดินจากสถานีเลียบคลองถึงวัดได้ต่อเนื่อง', 'fabricated_route', 'A dredging record does not establish public passage.'),
      rejected('bsn-hook-market-people', 'ตลาดสะท้อนวิถีของคนบางซ่อนทั้งหมด', 'collective_voice', 'One trading-place record cannot speak for all residents, workers or traders.'),
    ],
  },
}

export function getC13EditorialTrials(prefix) {
  const entry = trials[prefix]
  if (!entry) throw new Error(`Missing C13 editorial trials for ${prefix}`)
  return structuredClone(entry)
}

export const c13EditorialTrialPrefixes = Object.freeze(Object.keys(trials))
