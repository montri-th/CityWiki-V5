const h = (hookId, text, className, supportingClaimIds, status, score, decisionRationale) => ({
  hookId,
  text,
  class: className,
  supportingClaimIds,
  status,
  score,
  decisionRationale,
})

const s = (spineId, thesis, supportingClaimIds, status, score, decisionRationale) => ({
  spineId,
  thesis,
  supportingClaimIds,
  status,
  score,
  decisionRationale,
})

const trials = {
  mk: {
    spines: [
      s('mk-spine-scale', 'ตามชื่อมักกะสันจากแขวงสู่ห้าชุมชน แล้วหยุดที่ประตูพื้นที่รถไฟซึ่งยังไม่ใช่หน่วยเดียว', ['mk-claim-khwaeng', 'mk-claim-communities', 'mk-claim-unresolved'], 'selected', 96, 'The scale shifts are the clearest reader decision and keep communities and railway entities plural.'),
      s('mk-spine-exception', 'ใช้การเปิดพิเศษปี 2565 เป็นบทเรียนว่าหนึ่งเหตุการณ์ไม่ใช่สิทธิ์เข้าปัจจุบัน', ['mk-claim-special-opening', 'mk-claim-design'], 'publishable_alternate', 83, 'Strong access caution, but it cannot resolve which Makkasan entity the label intends.'),
      s('mk-spine-labour', 'วางความทรงจำแรงงานที่มีผู้เล่าข้างรายชื่อหน่วยรถไฟที่แยกจากกัน', ['mk-claim-labor-memory', 'mk-claim-railway-entities'], 'publishable_alternate', 87, 'Human and specific, while requiring careful attribution and no worker generalisation.'),
      s('mk-spine-attraction', 'รวมโรงงาน สถานี บ้านพัก และชุมชนเป็นแหล่งเที่ยวเดียว', [], 'rejected_false_entity', 5, 'No source or access evidence supports that merger.'),
    ],
    hooks: [
      h('mk-hook-size', 'คำว่า “มักกะสัน” ขยายจากแขวงแล้วหดลงเป็นโรงงานได้ในคนละหน้า', 'scale_shift', ['mk-claim-khwaeng', 'mk-claim-design'], 'selected_publishable', 97, 'It reveals the entity problem immediately without pretending to solve it.'),
      h('mk-hook-five', 'ห้าชื่อชุมชนใต้คำเดียวกันเตือนว่าแผนที่หนึ่งเส้นไม่ใช่เสียงเดียว', 'community_plurality', ['mk-claim-communities', 'mk-claim-unresolved'], 'publishable_alternate', 91, 'The exact community plurality protects local agency.'),
      h('mk-hook-design', 'อุทยานในบทความออกแบบยังเป็นข้อเสนอ ไม่ใช่ประตูที่เปิดอยู่', 'proposal_reality_gap', ['mk-claim-design'], 'publishable_alternate', 84, 'Separates an attractive design idea from present conditions.'),
      h('mk-hook-112', 'ตัวเลข 112 ปีมีความหมายเฉพาะเมื่ออยู่ข้างวันที่ของงานพิเศษ', 'dated_exception', ['mk-claim-special-opening'], 'publishable_alternate', 89, 'Keeps a memorable number date-bound and access-safe.'),
      h('mk-hook-worker', 'ความทรงจำแรงงานมีน้ำหนักเมื่อยังเห็นว่าใครเล่าและเล่าเมื่อไร', 'attributed_memory', ['mk-claim-labor-memory'], 'publishable_alternate', 86, 'Preserves human history without turning it into a universal resident voice.'),
      h('mk-hook-components', 'สถานี บ้านพัก โรงพยาบาล และโรงงานเรียงอยู่ในชื่อเดียว แต่ไม่ได้ทำหน้าที่เดียวกัน', 'entity_constellation', ['mk-claim-railway-entities'], 'publishable_alternate', 88, 'The named components are place-specific and resist aggregation.'),
      h('mk-hook-line', 'เส้นอ้างอิงช่วยตั้งคำถามว่าอยู่ตรงไหน แต่ไม่ตอบว่าเรื่องนี้เป็นของใคร', 'boundary_humility', ['mk-claim-unresolved'], 'publishable_alternate', 93, 'States the central geometry limitation in human language.'),
      h('mk-hook-door', 'งานปี 2565 ควรทำให้เราช้าลงที่ประตู มากกว่าทำให้เราคิดว่าพื้นที่เปิดแล้ว', 'threshold_caution', ['mk-claim-special-opening', 'mk-claim-unresolved'], 'publishable_alternate', 90, 'Connects exceptional access to the unresolved entity safely.'),
      h('mk-hook-hidden', 'อาณาจักรรถไฟลับกลางกรุงที่รอให้ค้นพบ', 'spectacle_language', [], 'rejected_unsourced_or_transferable', 2, 'Generic discovery language erases work and residence.'),
      h('mk-hook-open', 'โรงงานเก่าเปิดให้เดินชมได้ทุกวัน', 'false_current_access', [], 'rejected_unsourced_or_transferable', 1, 'No current operator evidence supports this.'),
      h('mk-hook-one-community', 'ชุมชนมักกะสันมีเรื่องเดียวและจังหวะเดียว', 'invented_consensus', [], 'rejected_unsourced_or_transferable', 3, 'Five registered communities and multiple railway grains contradict the simplification.'),
      h('mk-hook-route', 'เริ่มสถานี จบโรงงาน เดินได้ครบในบ่ายเดียว', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 4, 'No route, threshold or return has been verified.'),
    ],
  },
  rv: {
    spines: [
      s('rv-spine-grains', 'แยกถนน ช่วงงาน ทางแยก และโรงพยาบาลก่อนถามว่าจะเล่าราชวิถีในขนาดใด', ['rv-claim-project', 'rv-claim-junction', 'rv-claim-hospital'], 'selected', 95, 'This frame protects readers from a false single corridor and makes privacy part of identity.'),
      s('rv-spine-dates', 'วางกำหนดเมษายน 2569 ข้างรายงานงานเดือนกรกฎาคม แล้วไม่ประกาศสถานะที่หลักฐานยังขัดกัน', ['rv-claim-schedule-conflict', 'rv-claim-project'], 'publishable_alternate', 92, 'The date conflict is highly decision-relevant but narrower than the entity issue.'),
      s('rv-spine-directions', 'เทียบคำบอกทางของคลินิกกับช่วงก่อสร้างเพื่อเห็นขอบเขตของคำว่าไปถึง', ['rv-claim-facility-directions', 'rv-claim-project'], 'publishable_alternate', 81, 'It teaches practical source caps without publishing a route.'),
      s('rv-spine-skywalk', 'พาผู้อ่านเดินทางเชื่อมลอยฟ้าตั้งแต่อนุสาวรีย์ชัยฯ ถึงตึกชัย', [], 'rejected_currentness', 6, 'The project’s completion and safe end-to-end use are unverified.'),
    ],
    hooks: [
      h('rv-hook-percent', 'เมื่อหน้าเดียวมีเปอร์เซ็นต์ไม่ตรงกัน วันที่รายงานงานมีประโยชน์กว่าตัวเลขสวย ๆ', 'conflicting_metric', ['rv-claim-project'], 'selected_publishable', 98, 'The exact data conflict protects a high-stakes current-status decision.'),
      h('rv-hook-fourroads', 'ราชวิถีเป็นหนึ่งในสี่ถนนที่มาบรรจบ ไม่ใช่ชื่อของทางแยกทั้งหมด', 'junction_precision', ['rv-claim-junction'], 'publishable_alternate', 87, 'A concise official spatial relationship without boundary inflation.'),
      h('rv-hook-sensitive', 'เมื่อชื่อถนนกลายเป็นชื่อโรงพยาบาล คำว่า “คนในภาพ” ต้องเปลี่ยนเป็นเรื่องความยินยอม', 'privacy_turn', ['rv-claim-hospital'], 'publishable_alternate', 94, 'Makes hospital sensitivity central rather than an afterthought.'),
      h('rv-hook-april-july', 'เมษายนเป็นกำหนดเดิม กรกฎาคมเป็นรายงานงานใหม่กว่า—สองเดือนนี้ห้ามถูกบีบเป็นคำว่าเสร็จ', 'timeline_conflict', ['rv-claim-schedule-conflict'], 'publishable_alternate', 96, 'Specific dates expose stale schedule risk.'),
      h('rv-hook-night', 'การปิดถนนหนึ่งคืนบอกผลกระทบของวันนั้น ไม่ได้ปิดราชวิถีไว้ตลอดไป', 'dated_disruption', ['rv-claim-night-closure'], 'publishable_alternate', 82, 'Prevents a dated disruption from becoming current fear.'),
      h('rv-hook-clinic', 'คำบอกทางถึงคลินิกหนึ่งแห่งจบที่ประตูของคลินิก ไม่ได้จบคำถามของทั้งถนน', 'facility_scope', ['rv-claim-facility-directions'], 'publishable_alternate', 85, 'A human formulation of source-authority scope.'),
      h('rv-hook-corridor', 'ช่วงอนุสาวรีย์ชัยฯ–ตึกชัยเป็นขอบเขตโครงการ ไม่ใช่คำตอบว่าราชวิถีเริ่มและจบตรงไหน', 'project_boundary_cap', ['rv-claim-project', 'rv-claim-junction'], 'publishable_alternate', 90, 'Separates project geometry from place identity.'),
      h('rv-hook-return', 'ถ้าทางไปต้องผ่านงานก่อสร้าง ทางกลับต้องถูกตรวจพร้อมกัน ไม่ใช่เดาแยกครึ่งทาง', 'return_logic', ['rv-claim-project', 'rv-claim-facility-directions'], 'publishable_alternate', 88, 'Keeps practical accessibility honest without inventing instructions.'),
      h('rv-hook-done', 'สกายวอล์กใหม่เปิดครบและไร้รอยต่อแล้ว', 'false_completion', [], 'rejected_unsourced_or_transferable', 1, 'Later works and conflicting figures prevent this claim.'),
      h('rv-hook-patient', 'ชีวิตผู้ป่วยทำให้ย่านนี้น่าค้นหา', 'dignity_violation', [], 'rejected_unsourced_or_transferable', 2, 'It instrumentalises sensitive people.'),
      h('rv-hook-walk', 'เดินตามโรงพยาบาลดังครบทุกแห่งในหนึ่งชั่วโมง', 'fabricated_route', [], 'rejected_unsourced_or_transferable', 3, 'No safe path, duration or invitation exists.'),
      h('rv-hook-allroad', 'ราชวิถีคือย่านการแพทย์เดียวตลอดแนว', 'false_area_identity', [], 'rejected_unsourced_or_transferable', 4, 'The road, project and institutions have distinct grains.'),
    ],
  },
  ls: {
    spines: [
      s('ls-spine-names', 'ตามลาซาลจากถนนและเลขซอยไปโรงเรียน สถานี และภาษาของงานหนึ่ง แล้วรักษาความต่างไว้', ['ls-claim-stretch-2022', 'ls-claim-school', 'ls-claim-station', 'ls-claim-event-district'], 'selected', 94, 'The frame is locally specific and refuses to turn several name owners into one district.'),
      s('ls-spine-footpath', 'อ่านรายงานงานถนนสองวันเพื่อแยกสถานะโครงการออกจากสภาพเดินจริง', ['ls-claim-stretch-2022', 'ls-claim-current-projects'], 'publishable_alternate', 89, 'Highly practical, though insufficient as an identity spine.'),
      s('ls-spine-event', 'ให้คำว่า “ย่านลาซาล-บางนา” อยู่ข้างผู้จัด สถานที่ และปีของงาน', ['ls-claim-event-district', 'ls-claim-commercial'], 'publishable_alternate', 86, 'Preserves charm and local language without inventing consensus.'),
      s('ls-spine-yellowline', 'เริ่มสถานีศรีลาซาลแล้วเดินสำรวจลาซาลทั้งย่าน', [], 'rejected_route', 5, 'Station identity does not establish area extent, path or current access.'),
    ],
    hooks: [
      h('ls-hook-25-51', 'ซอย 25 ถึงซอย 51 คือช่วงที่เขตตรวจในวันหนึ่ง ไม่ใช่คำนิยามของลาซาลทั้งเส้น', 'segment_precision', ['ls-claim-stretch-2022'], 'selected_publishable', 97, 'The numbered-soi span makes the scale cap concrete.'),
      h('ls-hook-contract', 'คำว่า “อยู่ในช่วงสัญญา” ยังอยู่ห่างจากคำว่า “เดินต่อเนื่อง” หลายทางข้าม', 'project_stage_gap', ['ls-claim-current-projects'], 'publishable_alternate', 95, 'Turns municipal stage language into a useful reader caution.'),
      h('ls-hook-school', 'ชื่อโรงเรียนอยู่บนถนนลาซาลได้โดยไม่ทำให้ถนนทั้งเส้นเป็นพื้นที่ของโรงเรียน', 'institution_scope', ['ls-claim-school'], 'publishable_alternate', 84, 'Protects children and institutional boundaries.'),
      h('ls-hook-si', 'คำว่า “ศรี” หน้าลาซาลพาไปสถานีหนึ่ง ไม่ได้แก้ชื่อพื้นที่ทั้งหมด', 'station_name_grain', ['ls-claim-station'], 'publishable_alternate', 88, 'A precise naming distinction readers can remember.'),
      h('ls-hook-event', 'คำว่า “ย่านลาซาล-บางนา” มีผู้จัด มีสถานที่ และมีปี—เสน่ห์จึงอยู่ในบริบทนั้น', 'event_authorship', ['ls-claim-event-district'], 'publishable_alternate', 92, 'Keeps local charm while making authorship visible.'),
      h('ls-hook-listing', 'ชื่อบางนากับลาซาลซ้อนกันในที่อยู่ร้านหนึ่ง แต่ร้านหนึ่งไม่ใช่ประชามติเรื่องย่าน', 'commercial_counterweight', ['ls-claim-commercial'], 'publishable_alternate', 83, 'Uses a volatile listing only as a language lead.'),
      h('ls-hook-hole', 'วงในของเส้นอ้างอิงเป็นพื้นที่ที่ต้องเว้นจากการนับ ไม่ใช่ช่องว่างที่เรื่องเล่าจะเติมเอง', 'ring_awareness', ['ls-claim-current-projects', 'ls-claim-stretch-2022'], 'publishable_alternate', 90, 'Makes the unusual geometry constraint legible without making it official.'),
      h('ls-hook-who', 'ก่อนเรียกว่าลาซาล ลองถามว่าใครกำลังพูด—เขต โรงเรียน รฟม. ผู้จัดงาน หรือหน้าร้าน', 'name_ownership', ['ls-claim-school', 'ls-claim-station', 'ls-claim-event-district', 'ls-claim-commercial'], 'publishable_alternate', 93, 'The owner question integrates four independent naming contexts.'),
      h('ls-hook-walkable', 'ลาซาลเดินง่ายตลอดแนวด้วยทางเท้าใหม่', 'false_walkability', [], 'rejected_unsourced_or_transferable', 1, 'Project stage does not prove continuity.'),
      h('ls-hook-schooltour', 'โรงเรียนเก่าเป็นจุดถ่ายภาพหลักของย่าน', 'child_privacy_spectacle', [], 'rejected_unsourced_or_transferable', 2, 'No access, rights or child-privacy basis exists.'),
      h('ls-hook-weekend', 'ลาซาลมีงานสร้างสรรค์ทุกสุดสัปดาห์', 'invented_recurrence', [], 'rejected_unsourced_or_transferable', 3, 'Only one dated event was verified.'),
      h('ls-hook-stationroute', 'ออกสถานีศรีลาซาลแล้วเดินตามซอยครบในสองชั่วโมง', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 4, 'No station exit, crossing, route or duration was verified.'),
    ],
  },
  lk30: {
    spines: [
      s('lk30-spine-branches', 'อ่านเลข 30, 30/1 และ 30/5 เป็นกิ่งของปัญหาชื่อ ก่อนแยกผลที่หลุดไปสมุทรปราการ', ['lk30-claim-parent-soi', 'lk30-claim-branch-305', 'lk30-claim-samutprakan-collision'], 'selected', 97, 'The branch sequence and jurisdiction collision are the decisive local evidence.'),
      s('lk30-spine-addresses', 'เทียบที่อยู่เจ้าของสองแห่งกับหน้าร้านหนึ่งแห่งโดยไม่เปลี่ยนพิกัดการค้าเป็นจุดแวะ', ['lk30-claim-parent-soi', 'lk30-claim-branch-305', 'lk30-claim-branch-301'], 'publishable_alternate', 86, 'Useful for evidence literacy but does not resolve public paths.'),
      s('lk30-spine-date', 'ให้เหตุการณ์น้ำท่วมมีวันที่และมีเพียงช่วง 30/1 แทนการติดป้ายทั้งซอย', ['lk30-claim-flood-date', 'lk30-claim-unresolved'], 'publishable_alternate', 90, 'Protects residents from a one-event safety stereotype.'),
      s('lk30-spine-food', 'ตามร้านอาหารลับในซอย 30 แล้วต่อไปทุกแขน', [], 'rejected_listing_overreach', 3, 'One volatile listing cannot define or route the area.'),
    ],
    hooks: [
      h('lk30-hook-slashes', 'เครื่องหมายทับใน 30/1 และ 30/5 สำคัญกว่าที่ดู—มันเปลี่ยนแขนซอยที่กำลังพูดถึง', 'address_branching', ['lk30-claim-branch-305', 'lk30-claim-branch-301'], 'selected_publishable', 98, 'A tiny typographic detail carries the entity decision.'),
      h('lk30-hook-date', 'น้ำท่วมวันที่ 3 พฤศจิกายนอยู่ในรายงานหนึ่งวัน ไม่ได้อยู่ในคำจำกัดความของซอย', 'incident_date_cap', ['lk30-claim-flood-date'], 'publishable_alternate', 94, 'Separates a high-impact event from recurring conditions.'),
      h('lk30-hook-parent', 'ที่อยู่ “ลาดกระบัง 30” หนึ่งแห่งยืนยันชื่อซอยแม่ แต่ยังไม่ยืนยันชื่อย่าน', 'parent_soi_scope', ['lk30-claim-parent-soi'], 'publishable_alternate', 85, 'Makes the parent-grain evidence cap explicit.'),
      h('lk30-hook-305', 'เลข 30/5 บนหน้าเจ้าของกิจการบอกสาขาที่อยู่ ไม่ได้บอกประตูสาธารณะ', 'owner_address_cap', ['lk30-claim-branch-305'], 'publishable_alternate', 87, 'Preserves first-party address truth without visitor conversion.'),
      h('lk30-hook-301', 'หน้าร้านเรียก 30/1 ได้ แต่รีวิวของร้านไม่อาจรีวิวทั้งซอยแทนคนอยู่', 'review_scope', ['lk30-claim-branch-301'], 'publishable_alternate', 82, 'Keeps UGC useful only as discovery.'),
      h('lk30-hook-province', 'ชื่อ 30/1 เดียวกันโผล่ข้ามเส้นจังหวัด—ก่อนเชื่อพิกัดต้องเชื่อเขตให้ตรงก่อน', 'jurisdiction_collision', ['lk30-claim-samutprakan-collision'], 'publishable_alternate', 96, 'The cross-jurisdiction collision is concrete and high-stakes.'),
      h('lk30-hook-line', 'เส้นอ้างอิงหนึ่งเส้นเลือกไม่ได้เองว่าจะครอบซอยแม่หรือแขนใด', 'boundary_scope', ['lk30-claim-unresolved'], 'publishable_alternate', 92, 'Keeps geometry in its search-control role.'),
      h('lk30-hook-contacts', 'ที่อยู่ช่วยแก้ชื่อได้โดยไม่ต้องพาเบอร์โทรหรืออีเมลของใครเข้ามาในเรื่อง', 'data_minimisation', ['lk30-claim-parent-soi', 'lk30-claim-branch-305'], 'publishable_alternate', 89, 'Makes privacy discipline specific to owner pages.'),
      h('lk30-hook-flooded', 'ซอยนี้ท่วมประจำและอันตรายเสมอ', 'single_event_stigma', [], 'rejected_unsourced_or_transferable', 1, 'One dated flood report cannot support recurrence.'),
      h('lk30-hook-bestfood', 'แหล่งของกินดีที่สุดที่คนพื้นที่หวง', 'generic_hype', [], 'rejected_unsourced_or_transferable', 2, 'No quality or resident-consensus evidence exists.'),
      h('lk30-hook-shortcut', 'ทางลัดจากกรุงเทพฯ ไปสมุทรปราการผ่าน 30/1', 'jurisdiction_fabrication', [], 'rejected_unsourced_or_transferable', 4, 'The collision may be a directory error; no route exists.'),
      h('lk30-hook-tour', 'เดินเก็บ 30, 30/1 และ 30/5 ให้ครบในหนึ่งรอบ', 'completionism', [], 'rejected_unsourced_or_transferable', 3, 'No public continuity, purpose or duration is verified.'),
    ],
  },
  lpn: {
    spines: [
      s('lpn-spine-grains', 'เดินตามหลักฐานจากหมู่ 6 ถึงหมู่ 10 โดยไม่ทำให้เลขหมู่และสถาบันหลายศาสนากลายเป็น “เหนือ” เอง', ['lpn-claim-health-locations', 'lpn-claim-school-m10', 'lpn-claim-mosque-m8', 'lpn-claim-learning-m6', 'lpn-claim-unresolved-north'], 'selected', 96, 'The village sequence reveals plurality and the absence of the north label.'),
      s('lpn-spine-method', 'วางคำว่า 15 ครอบครัวไว้ข้างทุกข้อสรุปจากงานวิจัย เพื่อไม่ให้ตัวอย่างเล็กพูดแทนทั้งแขวง', ['lpn-claim-study-scope', 'lpn-claim-unresolved-north'], 'publishable_alternate', 93, 'A strong dignity and evidence-literacy spine, though narrower than the full entity issue.'),
      s('lpn-spine-canal', 'ตามชื่อลำผักชีจากแขวงไปคลองและจุดข้าม โดยเก็บเหตุการณ์ของคนออกจากการทำฉาก', ['lpn-claim-canal-feature', 'lpn-claim-unresolved-north'], 'publishable_alternate', 84, 'Place-specific but ethically sensitive, so it remains secondary.'),
      s('lpn-spine-north', 'ประกาศสองชิ้นของแผนที่เป็นย่านเหนืออย่างเป็นทางการ', [], 'rejected_false_officialisation', 2, 'No opened source uses that official or collective name.'),
    ],
    hooks: [
      h('lpn-hook-6-10', 'หลักฐานไล่จากหมู่ 6 ถึงหมู่ 10 แต่ไม่มีหน้าใดตั้งชื่อช่วงนั้นว่า “ลำผักชี-เหนือ”', 'missing_public_name', ['lpn-claim-health-locations', 'lpn-claim-school-m10', 'lpn-claim-learning-m6', 'lpn-claim-unresolved-north'], 'selected_publishable', 99, 'The exact village range and absent label expose the core resolution problem.'),
      h('lpn-hook-health', 'หมู่ 7 กับหมู่ 9 อยู่ในหน้าเดียวกันในฐานะหน่วยบริการคนละตำแหน่ง', 'service_grain', ['lpn-claim-health-locations'], 'publishable_alternate', 88, 'A precise plural-service observation.'),
      h('lpn-hook-school', 'ชื่อโรงเรียนลำผักชีที่หมู่ 10 ยืนยันโรงเรียน ไม่ได้ยืนยันครึ่งเหนือของแขวง', 'school_scope', ['lpn-claim-school-m10'], 'publishable_alternate', 86, 'Protects an institution from area inflation.'),
      h('lpn-hook-mosque', 'วันที่จดทะเบียนมัสยิดบอกประวัติสถาบัน แต่ไม่ได้ให้สิทธิ์ผู้มาเยือนเหนือพิธีวันนี้', 'living_mosque_threshold', ['lpn-claim-mosque-m8'], 'publishable_alternate', 94, 'Links a stable fact to a necessary dignity cap.'),
      h('lpn-hook-15', 'เลข 15 ในบทคัดย่อคือจำนวนครอบครัวที่คัดเลือก ไม่ใช่ใบอนุญาตพูดแทนทั้งแขวง', 'sample_boundary', ['lpn-claim-study-scope'], 'publishable_alternate', 97, 'The sample number is memorable and high-stakes.'),
      h('lpn-hook-learning', 'ปีจัดตั้ง 2558 ช่วยระบุระเบียนศูนย์เรียนรู้ ไม่ได้บอกว่ากิจกรรมวันนี้เป็นอย่างไร', 'record_currentness', ['lpn-claim-learning-m6'], 'publishable_alternate', 82, 'Keeps facility record and current operation separate.'),
      h('lpn-hook-canal', 'ชื่อเดียวไหลจากแขวงไปเป็นคลองที่สะพานข้าม แต่เหตุของคนไม่ควรถูกเอามาแต่งบรรยากาศ', 'feature_dignity', ['lpn-claim-canal-feature'], 'publishable_alternate', 90, 'Uses the feature name while explicitly refusing tragedy-as-scenery.'),
      h('lpn-hook-two', 'สองส่วนที่ไม่ต่อกันบนแผนที่ต้องมีความสัมพันธ์ที่คนยืนยัน ไม่ใช่เพียงชื่อที่เราเติม', 'disconnected_geometry', ['lpn-claim-unresolved-north'], 'publishable_alternate', 95, 'Makes multipart geometry and local agency inseparable.'),
      h('lpn-hook-official', 'ลำผักชี-เหนือเป็นชื่อทางการของชุมชนทั้งหมด', 'invented_official_name', [], 'rejected_unsourced_or_transferable', 1, 'No opened source uses the name.'),
      h('lpn-hook-family', 'ครอบครัวลำผักชีมีวิถีเหมือนกันทุกหมู่', 'sample_overgeneralisation', [], 'rejected_unsourced_or_transferable', 2, 'The study selected only 15 families.'),
      h('lpn-hook-faith', 'ย่านมุสลิมที่มีวัฒนธรรมเดียว', 'religious_reduction', [], 'rejected_unsourced_or_transferable', 3, 'Plural institutions and people cannot be reduced this way.'),
      h('lpn-hook-route', 'เดินเชื่อมสองส่วนของลำผักชีเหนือในครึ่งวัน', 'fabricated_route', [], 'rejected_unsourced_or_transferable', 4, 'The components are disconnected and no path or duration is verified.'),
    ],
  },
}

export function getC15EditorialTrials(prefix) {
  const entry = trials[prefix]
  if (!entry) throw new Error(`Missing C15 editorial trials for ${prefix}`)
  return structuredClone(entry)
}

export const c15EditorialTrialPrefixes = Object.freeze(Object.keys(trials))
