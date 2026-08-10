const spine = (id, thesis, claimIds, status, score, rationale) => ({
  spineId: id,
  thesis,
  supportingClaimIds: claimIds,
  status,
  score,
  rationale,
})

const hook = (id, text, charmClass, claimIds, status, score, rationale) => ({
  hookId: id,
  text,
  class: charmClass,
  supportingClaimIds: claimIds,
  status,
  score,
  rationale,
})

const trials = {
  kmj: {
    spines: [
      spine('kmj-spine-two-waterways', 'เริ่มจากสิ่งเล็กที่ชื่อบอกตรง ๆ: คลองมอญ คลองเจ๊ก และลำรางแยกคลองเจ๊กปรากฏเป็นคนละงาน คนละช่วง และคนละทางน้ำ จึงยังรวมเป็นจุดหมายเดียวไม่ได้', ['kmj-claim-separate', 'kmj-claim-branch', 'kmj-claim-2026'], 'selected', 99, 'The strongest evidence resolves the dangerous combined-name assumption without inventing a neighbourhood.'),
      spine('kmj-spine-road-between', 'ใช้ถนนทับยาวเป็นเพียงเบาะแสของช่วงระหว่างคลอง ไม่ให้ชื่อปลายทางของโครงการเก่ากลายเป็นขอบเขตชุมชน', ['kmj-claim-road'], 'publishable_alternate', 92, 'A useful spatial counter-signal with a strict date and project cap.'),
      spine('kmj-spine-maintenance', 'อ่านรายงานขุดลอกเป็นบันทึกงานตามวัน ไม่ใช่ใบรับรองน้ำ ทางเดิน หรือความปลอดภัย', ['kmj-claim-2026', 'kmj-claim-branch'], 'publishable_alternate', 96, 'Keeps current municipal evidence useful at the exact maintenance grain.'),
      spine('kmj-spine-canal-life', 'ชุมชนริมน้ำสองคลองที่สงบและเป็นมิตรกับนักเดิน', [], 'rejected_invented_persona', 1, 'No community voice, public-bank survey or continuous path supports this persona.'),
    ],
    hooks: [
      hook('kmj-hook-separate', 'ชื่อสองคลองวางติดกันได้ในช่องข้อมูล แต่หลักฐานของกรุงเทพฯ แยกคลองมอญ คลองเจ๊ก และลำรางแยกคลองเจ๊กออกจากกัน', 'name_collision', ['kmj-claim-separate'], 'selected_publishable', 99, 'A small official distinction changes the entire entity decision.'),
      hook('kmj-hook-2026', 'งานคลองมอญที่รายงานส่งมอบ 2 เมษายน 2569 เป็นงานหนึ่งช่วง ไม่ใช่คำตอบเรื่องทางน้ำทั้งสองคลองวันนี้', 'dated_project_cap', ['kmj-claim-2026'], 'publishable_alternate', 97, 'Precise and current while retaining the project boundary.'),
      hook('kmj-hook-branch', 'คำว่า “ลำรางแยกคลองเจ๊ก” สำคัญตรงคำว่าแยก—มันไม่ควรถูกยุบเป็นคลองเดียวกับคลองมอญ', 'infrastructure_vocabulary', ['kmj-claim-branch'], 'publishable_alternate', 96, 'A distinctive terminology detail with direct entity value.'),
      hook('kmj-hook-endpoints', 'บัญชีทางน้ำบอกต้น–ปลายและขนาดได้ แต่ไม่บอกว่าริมคลองเป็นทางสาธารณะ', 'map_access_cap', ['kmj-claim-inventory'], 'publishable_alternate', 96, 'Prevents blue-line map inference.'),
      hook('kmj-hook-road', 'ถนนทับยาวเคยถูกเล่าด้วยปลายทาง “คลองมอญถึงคลองเจ๊ก” แต่ปลายทางโครงการไม่ใช่ชื่อย่าน', 'project_endpoint', ['kmj-claim-road'], 'publishable_alternate', 93, 'Memorable distinction between corridor endpoints and identity.'),
      hook('kmj-hook-water', 'วัดสุทธาโภชน์ช่วยเปิดคำค้นคลองมอญกับคลองลำปลาทิวให้เฉพาะขึ้น แต่หน้ามรดกของกรุงเทพฯ ยังไม่ได้เรียกพื้นที่นั้นว่า “คลองมอญ–คลองเจ๊ก”', 'poi_to_canonical_resolution', ['kmj-claim-suthaphoch', 'kmj-claim-separate'], 'publishable_alternate', 98, 'Shows how a POI-derived lead improves resolution without turning the map row into authority.'),
      hook('kmj-hook-access', 'ก่อนคิดว่าจะเดินเลียบคลอง ต้องรู้ก่อนว่ากำลังพูดถึงฝั่งไหน สะพานใด และสิทธิ์ผ่านของใคร', 'access_question', ['kmj-claim-inventory', 'kmj-claim-unresolved'], 'publishable_alternate', 97, 'Turns ambiguity into a practical, respectful question.'),
      hook('kmj-hook-owner', 'ชื่อรวมนี้ยังต้องมีเจ้าของคำและเส้นแบ่งที่อธิบายได้ ก่อนใช้เป็นนัดหมายหรือเรื่องเล่า', 'name_ownership', ['kmj-claim-unresolved'], 'publishable_alternate', 98, 'The core unresolved decision in reader language.'),
      hook('kmj-hook-clean', 'คลองทั้งสองสะอาดหลังขุดลอก', 'unsupported_outcome', [], 'rejected_unsourced_or_transferable', 1, 'Maintenance does not measure water quality.'),
      hook('kmj-hook-walk', 'เดินเลียบสองคลองได้ต่อเนื่อง', 'fabricated_route', [], 'rejected_unsourced_or_transferable', 1, 'No right-of-way or end-to-end path check exists.'),
      hook('kmj-hook-safe', 'พื้นที่ปลอดน้ำท่วมแล้ว', 'false_assurance', [], 'rejected_unsourced_or_transferable', 1, 'Project records cannot support a flood guarantee.'),
      hook('kmj-hook-people', 'ชุมชนคลองเก่าใช้ชีวิตเรียบง่ายเหมือนกัน', 'invented_persona', [], 'rejected_unsourced_or_transferable', 1, 'No plural community evidence supports this flattening.'),
    ],
  },
  tlc: {
    spines: [
      spine('tlc-spine-collision', 'แยกตลิ่งชันห้าชั้น—เขต แขวง สถานี ตลาดน้ำ และวัด—ก่อนถามว่าพื้นที่นี้ตั้งใจหมายถึงชั้นใด', ['tlc-claim-district', 'tlc-claim-school', 'tlc-claim-rail'], 'selected', 99, 'The collision itself is the reader decision.'),
      spine('tlc-spine-future', 'ใช้สถานีตลิ่งชันกับสถานีตลาดน้ำตลิ่งชันในสัญญาส่วนต่อขยายเป็นหลักฐานว่าชื่อคล้ายกันยังเป็นคนละโหนด', ['tlc-claim-rail'], 'publishable_alternate', 97, 'Current official project language makes the distinction concrete.'),
      spine('tlc-spine-plans', 'วางโครงการรถไฟสองระบบไว้คนละสถานะ—สัญญาก่อสร้างกับการศึกษา—โดยไม่ทำให้เป็นบริการวันนี้', ['tlc-claim-rail', 'tlc-claim-bts'], 'publishable_alternate', 96, 'A strong future-versus-present correction.'),
      spine('tlc-spine-orchard', 'ตลิ่งชันคือสวนและตลาดน้ำแท้ของคนกรุงเทพฯ', [], 'rejected_stereotype', 1, 'District-scale tourism imagery cannot define the small target or every resident.'),
    ],
    hooks: [
      hook('tlc-hook-many', 'คำว่า “ตลิ่งชัน” พาไปได้ทั้งเขต แขวง สถานี ตลาดน้ำ วัด และโรงเรียน—ชื่อเดียวจึงยังไม่พอสำหรับนัดหมาย', 'name_collision', ['tlc-claim-district', 'tlc-claim-school'], 'selected_publishable', 99, 'Immediately useful and place-specific.'),
      hook('tlc-hook-district', 'ประวัติเขตเล่าได้ในขนาดเขต แต่ไม่ควรย่อมาเป็นชีวิตของพื้นที่เล็กทุกส่วน', 'administrative_grain', ['tlc-claim-district'], 'publishable_alternate', 95, 'Protects against spatial overreach.'),
      hook('tlc-hook-school', 'ชื่อโรงเรียนวัดตลิ่งชันเป็นหลักฐานของสถาบันหนึ่ง ไม่ใช่คำเชิญให้เข้าไปหรือขอบเขตย่าน', 'institution_threshold', ['tlc-claim-school'], 'publishable_alternate', 96, 'Adds safeguarding and threshold clarity.'),
      hook('tlc-hook-two-stations', 'ประกาศ 19 พฤษภาคม 2569 เรียก “ตลิ่งชัน” กับ “ตลาดน้ำตลิ่งชัน” เป็นคนละสถานีในโครงการเดียวกัน', 'transport_distinction', ['tlc-claim-rail'], 'publishable_alternate', 99, 'A precise current small true thing.'),
      hook('tlc-hook-future', 'คำว่าเริ่มก่อสร้างกับกำหนด 36 เดือนยังไม่ใช่รถไฟที่ใช้เดินทางได้วันนี้', 'future_not_present', ['tlc-claim-rail'], 'publishable_alternate', 98, 'Prevents future-service laundering.'),
      hook('tlc-hook-bts', 'สถานีตลิ่งชันในงานศึกษาสายสีลมเป็นอีกโครงการหนึ่ง ไม่ใช่สถานีรถไฟสายสีแดงชื่อเดียวกัน', 'project_collision', ['tlc-claim-bts'], 'publishable_alternate', 97, 'Makes the project collision practical.'),
      hook('tlc-hook-market', 'หน้าพื้นที่สาธารณะของกรุงเทพฯ แยกตลาดน้ำตลิ่งชันเป็นหลายพื้นที่ย่อย จึงต้องถามให้ชัดว่าพื้นที่ใดเปิด ใครรับผิดชอบวันนั้น และเข้าทางไหน', 'governed_subspace_question', ['tlc-claim-market', 'tlc-claim-unresolved'], 'publishable_alternate', 98, 'Turns the ring-found market into a canonical, decision-ready verification question.'),
      hook('tlc-hook-fullname', 'คำว่าเขต แขวง สถานี หรือตลาดหลังชื่อ “ตลิ่งชัน” เปลี่ยนทั้งขนาดและปลายทาง', 'full_name', ['tlc-claim-unresolved'], 'publishable_alternate', 98, 'The resolution rule is memorable.'),
      hook('tlc-hook-market-open', 'ตลาดน้ำเปิดทุกสุดสัปดาห์แน่นอน', 'unverified_hours', [], 'rejected_unsourced_or_transferable', 1, 'No current governed market-hours source was retained.'),
      hook('tlc-hook-train', 'นั่งรถไฟใหม่ไปตลาดน้ำได้แล้ว', 'future_as_present', [], 'rejected_unsourced_or_transferable', 1, 'The extension is not current service.'),
      hook('tlc-hook-route', 'เดินจากสถานีครบตลาดและวัดในสองชั่วโมง', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 1, 'No entity, path, duration or return is verified.'),
      hook('tlc-hook-authentic', 'เป็นวิถีสวนดั้งเดิมแท้ของทั้งเขต', 'romantic_flattening', [], 'rejected_unsourced_or_transferable', 1, 'No plural present-day community evidence supports this.'),
    ],
  },
  twd: {
    spines: [
      spine('twd-spine-coexist', 'อ่านทุ่งวัดดอนผ่านการอยู่ร่วมกันของพื้นที่สุขภาพ สุสานที่ยังมีหลุมฝัง และการใช้พื้นที่ออกกำลัง โดยไม่เล่าเป็นชัยชนะของสวนเหนือความทรงจำ', ['twd-claim-health', 'twd-claim-study', 'twd-claim-feature'], 'selected', 99, 'Keeps living memorial meaning and reader usefulness together.'),
      spine('twd-spine-district', 'วางเรื่องทวาย วัดดอน และชื่อชุมชนปัจจุบันไว้กับแหล่งและช่วงเวลาของตน ไม่เปลี่ยนเป็นอัตลักษณ์เดียวของคนทั้งแขวง', ['twd-claim-district', 'twd-claim-sac', 'twd-claim-community-2026'], 'publishable_alternate', 94, 'Preserves historical attribution while admitting separately named present community units.'),
      spine('twd-spine-current-gap', 'ให้ศูนย์สุขภาพที่มีข้อมูลปัจจุบันยืนยันชื่อและเจ้าของที่ดินบางส่วน ขณะที่เวลาเข้าสวน สุสาน และเงื่อนไขถ่ายภาพยังคงเป็นคำถาม', ['twd-claim-health', 'twd-claim-gap'], 'publishable_alternate', 98, 'Makes the current operator gap visible without wasting the sourced story.'),
      spine('twd-spine-institution-scale', 'แยกขนาดแขวง ศูนย์สุขภาพ ชุมชน มัสยิด และพื้นที่สุสานออกจากกัน เพื่อไม่ให้ชื่อในแนวสำรวจหนึ่งกลายเป็นสิทธิ์เข้าถึงทุกธรณี', ['twd-claim-admin', 'twd-claim-health', 'twd-claim-community-2026', 'twd-claim-cycle-survey', 'twd-claim-gap'], 'publishable_alternate', 95, 'Turns the POI-derived canonical follow-up into a threshold decision without making a route.'),
      spine('twd-spine-transformed', 'สุสานร้างถูกเปลี่ยนเป็นสวนสุขภาพที่สนุกสำหรับทุกคน', ['twd-claim-study', 'twd-claim-health', 'twd-claim-gap'], 'rejected_erasure', 1, 'The cited record contradicts this erasure: graves, ownership and current access questions remain.'),
    ],
    hooks: [
      hook('twd-hook-owner', 'ศูนย์สุขภาพ 63 ระบุว่าสมาคมแต้จิ๋วยังเป็นเจ้าของที่ดินและสิ่งปลูกสร้างบางส่วน—พื้นที่สาธารณสุขจึงไม่ทำให้ทุกธรณีเป็นสวนสาธารณะ', 'ownership_threshold', ['twd-claim-health'], 'selected_publishable', 99, 'A current official detail changes how the reader approaches the place.'),
      hook('twd-hook-1995', 'วันที่ 15 ธันวาคม 2538 เป็นวันเปิดศูนย์สุขภาพเดิม ไม่ใช่เวลาเปิดสุสานหรือสวนวันนี้', 'date_scope', ['twd-claim-health'], 'publishable_alternate', 96, 'A precise date with a strong cap.'),
      hook('twd-hook-graves', 'งานศึกษาพื้นที่ย้ำว่าหลุมฝังไม่ได้หายไปจากเรื่อง แม้จะมีการออกกำลังอยู่ร่วมกัน', 'memorial_coexistence', ['twd-claim-study'], 'publishable_alternate', 98, 'The central dignity-bearing detail.'),
      hook('twd-hook-feature', 'บทความปี 2566 เห็นหลายกลุ่มกิจกรรมในช่วงที่ผู้เขียนสำรวจ แต่มันไม่ใช่ตารางกิจกรรมปี 2569', 'dated_observation', ['twd-claim-feature'], 'publishable_alternate', 95, 'Uses reportage without freezing it.'),
      hook('twd-hook-dawei', 'เรื่องชุมชนทวายควรอยู่กับผู้เล่า แหล่ง และช่วงเวลา ไม่ควรกลายเป็นเชื้อสายเดียวของทั้งแขวง', 'plural_history', ['twd-claim-district', 'twd-claim-sac'], 'publishable_alternate', 95, 'Protects plural identity.'),
      hook('twd-hook-camera', 'หลุมฝัง ผู้ไว้อาลัย และคนออกกำลังไม่ใช่ฉากเดียวกันที่ถ่ายได้โดยไม่ถาม', 'photography_dignity', ['twd-claim-study', 'twd-claim-feature'], 'publishable_alternate', 98, 'Directly guides respectful behaviour.'),
      hook('twd-hook-access', 'ข้อมูลที่พอเล่าอดีตยังไม่พอบอกประตู เวลา และทางกลับของวันนี้', 'currentness_gap', ['twd-claim-gap'], 'publishable_alternate', 97, 'A reader-friendly limit.'),
      hook('twd-hook-fit', 'บันทึกปี 2566 เรียงชุมชนกุศลทอง มัสยิดยะวา และสวนแต้จิ๋วไว้ใกล้กันได้ แต่แนวสำรวจไม่ใช่สิทธิ์ผ่านทุกธรณีในวันนี้', 'threshold_sequence', ['twd-claim-community-2026', 'twd-claim-cycle-survey', 'twd-claim-gap'], 'publishable_alternate', 94, 'A geometry-derived lead becomes a useful current-route warning only after canonical reopening.'),
      hook('twd-hook-open', 'สวนเปิดให้ทุกคนตลอดเวลา', 'unverified_access', [], 'rejected_unsourced_or_transferable', 1, 'No current governed access statement was retained.'),
      hook('twd-hook-ghost', 'สุสานผีดุที่กลายเป็นที่ออกกำลัง', 'sensational_stigma', [], 'rejected_unsourced_or_transferable', 1, 'Sensational framing degrades memorial dignity.'),
      hook('twd-hook-route', 'เดินครบสุสาน วัด และสวนในหนึ่งชั่วโมง', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 1, 'No access, route or duration is verified.'),
      hook('twd-hook-portraits', 'ถ่ายนักวิ่งกับหลุมฝังให้เห็นความต่าง', 'privacy_violation', [], 'rejected_unsourced_or_transferable', 1, 'People and graves require consent and care.'),
    ],
  },
  dvn: {
    spines: [
      spine('dvn-spine-threshold', 'เริ่มจากปากคลองผดุงกรุงเกษมทางเหนือในหนังสือประวัติเทเวศร์ แล้วถามว่าคำว่า “เหนือ” ของจุดหมายนี้แบ่งด้วยคลอง ถนน หรือตลาด', ['dvn-claim-history', 'dvn-claim-unresolved'], 'selected', 99, 'The historical phrase exposes rather than solves the directional ambiguity.'),
      spine('dvn-spine-names', 'แยก Thewet, Theves และ Deves ออกจากชื่อสถาบัน ตลาด และซอย ก่อนเลือกคำสะกดสาธารณะ', ['dvn-claim-history', 'dvn-claim-address'], 'publishable_alternate', 96, 'Orthography is a genuine navigation issue here.'),
      spine('dvn-spine-market', 'ใช้ตลาดเทเวศร์ในข้อมูลชุมชนเป็นเบาะแสสถาบัน แล้วหยุดก่อนแต่งเวลาตลาด ทางเดิน หรือเสียงของผู้ค้า', ['dvn-claim-community', 'dvn-claim-route'], 'publishable_alternate', 94, 'Retains local vocabulary without romanticising vendors.'),
      spine('dvn-spine-oldmarket', 'ตลาดเก่าริมคลองที่ยังคงเสน่ห์ไม่เปลี่ยน', [], 'rejected_romantic_persona', 1, 'No current operator or plural vendor evidence supports this.'),
    ],
    hooks: [
      hook('dvn-hook-mouth', 'หนังสือประวัติใช้ “ปากคลองผดุงกรุงเกษมด้านเหนือ” เป็นจุดอธิบายเทเวศร์—แต่คำว่าเหนือในประโยคนั้นยังไม่รับรองชื่อ “เทเวศร์-เหนือ”', 'historical_threshold', ['dvn-claim-history'], 'selected_publishable', 99, 'A precise phrase prevents false official naming.'),
      hook('dvn-hook-spelling', 'Thewet, Theves และ Deves เป็นรูปสะกดที่อาจพาไปคนละผลค้น แม้จะชี้บริบทใกล้กัน', 'romanisation', ['dvn-claim-history', 'dvn-claim-address'], 'publishable_alternate', 96, 'A practical search insight.'),
      hook('dvn-hook-school', 'ข้อมูลชุมชนของโรงเรียนเอ่ยถึงตลาดและชุมชนเทเวศร์ แต่มุมมองของสถาบันหนึ่งไม่ใช่เสียงของผู้ค้าทั้งตลาด', 'institution_scope', ['dvn-claim-community'], 'publishable_alternate', 95, 'Protects representativeness.'),
      hook('dvn-hook-drain', 'บัญชีเส้นทางระบายน้ำที่มีชื่อซอยเทเวศร์ช่วยยืนยันชื่อโครงสร้าง ไม่ได้ยืนยันว่าทางนั้นเดินได้', 'infrastructure_cap', ['dvn-claim-route'], 'publishable_alternate', 95, 'Prevents route inference.'),
      hook('dvn-hook-event', 'งานสหกรณ์สองวันในเดือนกุมภาพันธ์ 2569 ยืนยันเพียงกิจกรรมตามวัน ไม่ใช่จังหวะตลาดตลอดปี', 'dated_event', ['dvn-claim-event'], 'publishable_alternate', 97, 'Fresh but tightly capped.'),
      hook('dvn-hook-market', 'ก่อนพูดถึงตลาด ต้องรู้ว่าแผงไหนอยู่ในพื้นที่สาธารณะ ใครเป็นผู้ดูแล และเวลาใดใช้กับส่วนไหน', 'market_threshold', ['dvn-claim-unresolved'], 'publishable_alternate', 96, 'Turns the gap into useful preparation.'),
      hook('dvn-hook-canal', 'กรมเจ้าท่าแยกท่าเทเวศร์เป็นด้านเหนือกับด้านใต้ จึงมีคำว่าเหนือในขนาดท่าเรือ—ไม่ใช่หลักฐานให้ขยายเป็นย่านเทเวศร์-เหนือ', 'pier_grain_resolution', ['dvn-claim-piers', 'dvn-claim-unresolved'], 'publishable_alternate', 99, 'A POI-derived official source resolves the directional word at one exact grain.'),
      hook('dvn-hook-ask', 'ถ้าคำว่า “เหนือ” เปลี่ยนฝั่งคลองหรือจุดข้าม มันต้องมีเส้นแบ่งและผู้ใช้ชื่อที่ตอบได้', 'name_ownership', ['dvn-claim-unresolved'], 'publishable_alternate', 98, 'The core decision in natural language.'),
      hook('dvn-hook-open', 'ตลาดเทเวศร์เปิดทุกวันตามเวลาเดียวกัน', 'unverified_hours', [], 'rejected_unsourced_or_transferable', 1, 'No governed whole-market schedule was retained.'),
      hook('dvn-hook-flower', 'เป็นตลาดต้นไม้เก่าแก่ที่คนท้องถิ่นรักเหมือนกัน', 'invented_consensus', [], 'rejected_unsourced_or_transferable', 1, 'No plural vendor or resident evidence supports this.'),
      hook('dvn-hook-route', 'เดินตลาด ริมคลอง และวัดเป็นวงได้ง่าย', 'fabricated_route', [], 'rejected_unsourced_or_transferable', 1, 'No continuous path or return is verified.'),
      hook('dvn-hook-photo', 'ถ่ายพ่อค้าแม่ค้าและสินค้าได้ตามสบาย', 'consent_violation', [], 'rejected_unsourced_or_transferable', 1, 'People and products are not free visual assets.'),
    ],
  },
  bmc: {
    spines: [
      spine('bmc-spine-restart', 'เริ่มจากเรื่องที่ผู้ดำเนินการเล่าว่าตลาดเกิดหลังวิกฤต 2540 เพื่อเปิดพื้นที่ค้าขาย แล้วพากลับมาดูตลาดวันนี้ผ่านผังและหมวดร้านที่เปลี่ยนได้', ['bmc-claim-origin', 'bmc-claim-directory', 'bmc-claim-hours'], 'selected', 99, 'Combines an attributed origin with a genuinely useful current reader move.'),
      spine('bmc-spine-sections', 'แยกตลาดสด อาหารปรุง และพื้นที่ร้าน/บริการตามผังของผู้ดูแล โดยไม่ทำให้เวลาหนึ่งชุดแทนทุกร้าน', ['bmc-claim-directory', 'bmc-claim-hours'], 'publishable_alternate', 97, 'Strong decision utility without freezing tenants.'),
      spine('bmc-spine-ugc', 'แยกตลาดประชานิเวศน์ ๑ ออกจากบอง มาร์เช่ด้วยชื่อเต็มและผู้ดูแล ก่อนใช้ผัง เวลา บริการ หรือรีวิวของตลาดใดตลาดหนึ่ง', ['bmc-claim-neighbour-market', 'bmc-claim-directory', 'bmc-claim-gap'], 'publishable_alternate', 98, 'The boundary-ring search reveals a real entity collision and converts it into a reader decision.'),
      spine('bmc-spine-stale-news', 'ใช้หน้าข่าวของผู้ดำเนินการเป็นคำเตือนว่าเนื้อหาหลายยุคยังอยู่ร่วมกัน จึงต้องกลับไปตรวจหมวด ร้าน เวลา และทางจริงของวันที่จะใช้', ['bmc-claim-news', 'bmc-claim-directory', 'bmc-claim-gap'], 'publishable_alternate', 95, 'The operator archive is useful as a freshness warning, not as a source of current programming or access.'),
      spine('bmc-spine-best', 'รวมร้านเด่นของตลาดพร้อมราคาล่าสุดแบบจัดอันดับ', ['bmc-claim-directory', 'bmc-claim-review', 'bmc-claim-gap'], 'rejected_listicle', 1, 'The cited directory, two individual reviews and access gap cannot support a current comparative ranking.'),
    ],
    hooks: [
      hook('bmc-hook-crisis', 'ผู้ดำเนินการเล่าว่าบอง มาร์เช่เริ่มจากคำถามหลังวิกฤต 2540 ว่าจะเปิดพื้นที่ค้าขายให้คนที่ต้องเริ่มใหม่อย่างไร', 'attributed_origin', ['bmc-claim-origin'], 'selected_publishable', 99, 'Distinctive and clearly attributed.'),
      hook('bmc-hook-1999', 'วันที่ 1 กรกฎาคม 2542 อยู่ในประวัติของผู้ดำเนินการ—มันบอกวันเริ่มกิจการ ไม่ได้พิสูจน์ผลลัพธ์ทางสังคมถึงวันนี้', 'date_and_cap', ['bmc-claim-origin', 'bmc-claim-news'], 'publishable_alternate', 97, 'A precise institutional date stays separate from later announcements.'),
      hook('bmc-hook-directory', 'ไดเรกทอรีที่มีป้ายเปิด–ปิดเตือนว่าตลาดนี้ควรอ่านผ่านหมวดและโซน ไม่ใช่ลิสต์ร้านค้างปี', 'live_directory', ['bmc-claim-directory'], 'publishable_alternate', 99, 'Directly useful for planning.'),
      hook('bmc-hook-hours', 'หน้า contact ให้เวลา 05:00–22:00 สำหรับตลาด แต่หน้าร้านย่อยบางร้านแสดงเวลาไม่เหมือนกัน', 'hours_scope', ['bmc-claim-hours', 'bmc-claim-directory'], 'publishable_alternate', 98, 'Prevents whole-complex hours from swallowing tenants.'),
      hook('bmc-hook-access', 'รถเข็นผู้สูงอายุและรถเข็นสุนัขเป็นบริการที่ผู้ดูแลประกาศเอง จึงควรถามจุดรับ เงื่อนไข และความพร้อมของวันนั้น', 'operator_access_claim', ['bmc-claim-service', 'bmc-claim-gap'], 'publishable_alternate', 96, 'Pairs an operator service claim with the still-open end-to-end path question.'),
      hook('bmc-hook-review', 'รีวิวเดือนพฤษภาคม 2569 เล่าประสบการณ์อาหารและพื้นที่นั่งของคนหนึ่ง ไม่ใช่คำรับรองความสะอาด ราคา ความเงียบ หรือเวลาใช้ได้ทั้งตลาด', 'ugc_cap', ['bmc-claim-review', 'bmc-claim-hours'], 'publishable_alternate', 97, 'Keeps one visitor account separate from operator-stated complex and tenant hours.'),
      hook('bmc-hook-map', 'ตลาดประชานิเวศน์ ๑ กับบอง มาร์เช่เป็นคนละหน่วยที่มีผู้ดูแลของตน ชื่อเต็มจึงต้องมาก่อนการนัด ทางเข้า เวลา และที่จอด', 'nearby_market_collision', ['bmc-claim-neighbour-market', 'bmc-claim-gap'], 'publishable_alternate', 99, 'A ring-found POI becomes a concrete anti-confusion rule only after canonical reopening.'),
      hook('bmc-hook-dignity', 'เรื่อง “โอกาสเริ่มใหม่” เป็นเจตนาของผู้ก่อตั้ง ไม่ใช่ป้ายชีวประวัติที่ผู้มาเยือนติดให้พ่อค้าแม่ค้าแต่ละคน', 'worker_dignity', ['bmc-claim-origin', 'bmc-claim-review'], 'publishable_alternate', 99, 'Keeps operator history and individual perception in their own voices.'),
      hook('bmc-hook-cheap', 'อาหารราคาถูกที่สุดและสะอาดที่สุด', 'superlative', [], 'rejected_unsourced_or_transferable', 1, 'No current comparative study supports this.'),
      hook('bmc-hook-hours-all', 'ทุกร้านเปิด 05:00–22:00', 'false_hours_transfer', [], 'rejected_unsourced_or_transferable', 1, 'Tenant hours vary and the page scope is unclear.'),
      hook('bmc-hook-charity', 'ตลาดของผู้ด้อยโอกาสที่ควรไปอุดหนุน', 'charity_stereotype', [], 'rejected_unsourced_or_transferable', 1, 'It infers personal vulnerability and removes trader agency.'),
      hook('bmc-hook-train', 'นั่งรถไฟแล้วเดินถึงตลาดได้สะดวก', 'fabricated_last_mile', [], 'rejected_unsourced_or_transferable', 1, 'No current end-to-end transit path was verified.'),
    ],
  },
}

export function getC12EditorialTrials(prefix) {
  const entry = trials[prefix]
  if (!entry) throw new Error(`Missing C12 editorial trials for ${prefix}`)
  return structuredClone(entry)
}

export const c12EditorialTrialPrefixes = Object.freeze(Object.keys(trials))
