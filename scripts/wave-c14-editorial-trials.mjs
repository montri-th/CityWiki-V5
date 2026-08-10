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
  bb5: {
    spines: [
      s('bb5-spine-name', 'แยกแขวงบางบอนเหนือ–บางบอนใต้ออกจากถนนบางบอน 5 และซอย 5 ก่อนถามว่าคำว่า “ใต้” ชี้ไปที่อะไร', ['bb5-claim-khwaeng', 'bb5-claim-address', 'bb5-claim-unresolved'], 'selected', 98, 'The contrast among official khwaeng names, a road address and the directional suffix is the decisive reader problem.'),
      s('bb5-spine-projects', 'อ่านงานซอย 5 กับสะพานคลองภาษีเจริญเป็นคนละช่วงโครงการ ไม่ใช่แผนที่ย่านสำเร็จรูป', ['bb5-claim-project', 'bb5-claim-corridor'], 'publishable_alternate', 91, 'Makes the segment cap concrete while keeping construction status out of visitor guidance.'),
      s('bb5-spine-address', 'เริ่มจากที่อยู่หนึ่งบรรทัดซึ่งวางซอย 5 ไว้ในบางบอนเหนือ แล้วหยุดก่อนเปลี่ยนที่อยู่เป็นชื่อพื้นที่', ['bb5-claim-address', 'bb5-claim-khwaeng'], 'publishable_alternate', 90, 'A small address detail reveals why south cannot be inferred from the road name.'),
      s('bb5-spine-tour', 'พาเดินบางบอน 5 ฝั่งใต้ตามโครงการใหม่', [], 'rejected_route', 2, 'No public entity, continuous path, opening or return has been verified.'),
    ],
    hooks: [
      h('bb5-hook-north-address', 'คำว่า “ซอยบางบอน 5 ซอย 5” ปรากฏคู่กับแขวงบางบอนเหนือ—ชื่อถนนจึงยังบอก “ฝั่งใต้” ไม่ได้', 'address_direction_tension', ['bb5-claim-address', 'bb5-claim-khwaeng'], 'selected_publishable', 99, 'This exact tension is memorable and materially prevents a wrong destination.'),
      h('bb5-hook-four', 'เขตบางบอนมีทั้งแขวงบางบอนเหนือและบางบอนใต้ แต่ไม่มีรายชื่อใดเปลี่ยนถนนบางบอน 5 ให้เป็นแขวง', 'administrative_grain', ['bb5-claim-khwaeng'], 'publishable_alternate', 95, 'Separates the official administrative layer from the road label.'),
      h('bb5-hook-soi5', 'ชื่อโครงการ “บางบอน 5 ซอย 5” บอกช่วงงาน ไม่ได้บอกว่าคนเรียกพื้นที่รอบนั้นว่าอะไร', 'project_scope', ['bb5-claim-project'], 'publishable_alternate', 93, 'Keeps a current municipal project within its authority.'),
      h('bb5-hook-may', 'รายงานงานวันที่ 27 พฤษภาคมเป็นภาพของโครงการวันหนึ่ง ไม่ใช่คำรับรองทางวันนี้', 'dated_construction', ['bb5-claim-project'], 'publishable_alternate', 91, 'Prevents a dated work report becoming a live-access promise.'),
      h('bb5-hook-canal', 'สะพานข้ามคลองภาษีเจริญช่วยระบุคอขวดของโครงการ แต่ไม่ตั้งขอบเขตชุมชนแทนคนอยู่', 'infrastructure_grain', ['bb5-claim-corridor'], 'publishable_alternate', 89, 'A named crossing is useful without inflating it into an area identity.'),
      h('bb5-hook-road', 'ถนนแนวเหนือ–ใต้เป็นคำอธิบายเครือข่าย ไม่ใช่หลักฐานว่าครึ่งหนึ่งชื่อ “บางบอน 5-ใต้”', 'network_not_name', ['bb5-claim-corridor', 'bb5-claim-unresolved'], 'publishable_alternate', 94, 'Directly checks the tempting but unsupported directional inference.'),
      h('bb5-hook-meeting', 'ก่อนนัดหมายต้องมีเลขซอย แขวง และจุดหมายเต็ม ไม่ใช่เพียงคำว่าใต้', 'address_precision', ['bb5-claim-address', 'bb5-claim-unresolved'], 'publishable_alternate', 92, 'Useful reader guidance without inventing a route.'),
      h('bb5-hook-owner', 'คำถามสำคัญไม่ใช่ว่าเส้นอยู่ตรงไหนอย่างเดียว แต่ใครใช้ชื่อ “ใต้” และใช้กับสิ่งใด', 'name_ownership', ['bb5-claim-unresolved'], 'publishable_alternate', 96, 'Keeps local naming authority visible.'),
      h('bb5-hook-official', 'บางบอน 5-ใต้เป็นชื่อทางการของแขวง', 'invented_official_name', [], 'rejected_unsourced_or_transferable', 1, 'The district page lists four different khwaeng names.'),
      h('bb5-hook-complete', 'งานซอย 5 เสร็จแล้วจึงเดินสะดวกตลอดเส้น', 'false_completion', [], 'rejected_unsourced_or_transferable', 2, 'A project report does not verify end-to-end current access.'),
      h('bb5-hook-shortcut', 'สะพานใหม่ทำให้เป็นทางลัดที่ดีที่สุด', 'fabricated_route', [], 'rejected_unsourced_or_transferable', 3, 'No route, return or comparative travel evidence exists.'),
      h('bb5-hook-local-life', 'ชุมชนฝั่งใต้มีวิถีเดียวกันตลอดถนน', 'invented_persona', [], 'rejected_unsourced_or_transferable', 1, 'No resident evidence establishes a shared identity or rhythm.'),
    ],
  },
  bpw: {
    spines: [
      s('bpw-spine-three-bang-phai', 'เริ่มที่แขวงบางไผ่ แล้วกันสถานีคลองบางไผ่ที่นนทบุรีกับเทศบาลบางไผ่ที่พิจิตรออกจากเรื่อง', ['bpw-claim-admin', 'bpw-claim-nonthaburi', 'bpw-claim-phichit', 'bpw-claim-unresolved'], 'selected', 98, 'The jurisdiction collisions are the clearest protection against a wrong destination.'),
      s('bpw-spine-catchments', 'เทียบที่อยู่โรงเรียนกับพื้นที่รับผิดชอบหมู่ 1–2 เพื่อเห็นว่าสถาบันและเขตบริการไม่ใช่ “บางไผ่-ตะวันตก”', ['bpw-claim-school', 'bpw-claim-health'], 'publishable_alternate', 91, 'Shows two legitimate but non-equivalent grains without using sensitive records.'),
      s('bpw-spine-west', 'ตามหาว่า “ตะวันตก” หมายถึงฝั่งคลอง ฝั่งถนน หรือคำแบ่งใช้งานของใคร', ['bpw-claim-admin', 'bpw-claim-unresolved'], 'publishable_alternate', 94, 'Turns the unresolved suffix into concrete validation questions.'),
      s('bpw-spine-station', 'เริ่มรถไฟฟ้าคลองบางไผ่แล้วเดินเข้าสู่บางไผ่ตะวันตก', [], 'rejected_wrong_geography_route', 1, 'The station is in Nonthaburi and no route to the Bangkok target exists.'),
    ],
    hooks: [
      h('bpw-hook-station', 'สถานีคลองบางไผ่อยู่บางบัวทอง นนทบุรี—ชื่อเดียวกันจึงพาออกนอกกรุงเทพฯ ได้ทันที', 'jurisdiction_collision', ['bpw-claim-nonthaburi'], 'selected_publishable', 99, 'The wrong-province collision is concrete and high-stakes.'),
      h('bpw-hook-four', 'เขตบางแคมีแขวงบางไผ่ แต่ไม่มีแขวงชื่อบางไผ่-ตะวันตก', 'administrative_grain', ['bpw-claim-admin'], 'publishable_alternate', 96, 'States the exact official naming limit.'),
      h('bpw-hook-school', 'โรงเรียนบางไผ่ยืนยันชื่อสถาบันกับที่อยู่ ไม่ได้ตั้งขอบเขตย่านรอบเด็กและครู', 'school_scope', ['bpw-claim-school'], 'publishable_alternate', 90, 'Keeps a child-serving institution out of visitor-centred storytelling.'),
      h('bpw-hook-health', 'พื้นที่รับผิดชอบหมู่ 1–2 เป็นขอบเขตบริการ ไม่ใช่คำแทนแขวงทั้งแขวง', 'service_catchment', ['bpw-claim-health'], 'publishable_alternate', 93, 'Makes service catchment distinct from community identity.'),
      h('bpw-hook-phichit', 'คำว่าเทศบาลบางไผ่ยังพาไปบางมูลนาก พิจิตร—ก่อนเชื่อชื่อ ต้องเชื่อจังหวัดให้ตรง', 'same_name_collision', ['bpw-claim-phichit'], 'publishable_alternate', 97, 'A second distant collision reinforces address discipline.'),
      h('bpw-hook-road', 'ถนนบางแวกในที่อยู่หนึ่งแห่งช่วยบอกจุดหมาย แต่ยังไม่บอกว่าฝั่งตะวันตกเริ่มตรงไหน', 'address_cap', ['bpw-claim-school', 'bpw-claim-unresolved'], 'publishable_alternate', 86, 'Useful address detail that stays within one institution.'),
      h('bpw-hook-two-moos', 'เลขหมู่สองเลขในหน้าศูนย์สุขภาพเตือนว่าพื้นที่บริการกับชื่อย่านเป็นคนละคำถาม', 'grain_contrast', ['bpw-claim-health', 'bpw-claim-unresolved'], 'publishable_alternate', 92, 'A local detail makes the entity problem legible.'),
      h('bpw-hook-who-west', 'ถ้าจะใช้คำว่า “ตะวันตก” ต้องรู้ก่อนว่าใครใช้ และแบ่งด้วยคลอง ถนน หรือชีวิตประจำวันแบบใด', 'name_ownership', ['bpw-claim-unresolved'], 'publishable_alternate', 95, 'Centres local validation without inventing an answer.'),
      h('bpw-hook-official', 'บางไผ่-ตะวันตกเป็นแขวงใหม่ของบางแค', 'invented_official_name', [], 'rejected_unsourced_or_transferable', 1, 'The district page lists Bang Phai, not a west subdivision.'),
      h('bpw-hook-children', 'โรงเรียนเป็นจุดถ่ายภาพชีวิตชุมชน', 'child_privacy_spectacle', [], 'rejected_unsourced_or_transferable', 1, 'There is no access, consent or safeguarding basis.'),
      h('bpw-hook-mrt', 'นั่งสายสีม่วงมาถึงย่านได้ตรง', 'wrong_geography_route', [], 'rejected_unsourced_or_transferable', 2, 'Khlong Bang Phai station is a different place in Nonthaburi.'),
      h('bpw-hook-rhythm', 'ชาวบางไผ่ฝั่งตะวันตกใช้ชีวิตสงบเหมือนกัน', 'invented_persona', [], 'rejected_unsourced_or_transferable', 1, 'No resident evidence supports a collective rhythm or persona.'),
    ],
  },
  ptn: {
    spines: [
      s('ptn-spine-work', 'อ่านประตูน้ำเป็นพื้นที่ที่การค้าทำงานอยู่จริง—จากความทรงจำเรื่องประตูน้ำสู่ตรอกค้าส่ง ห้างในร่ม และทางแยกที่กำลังก่อสร้าง', ['ptn-claim-history', 'ptn-claim-trade', 'ptn-claim-mall', 'ptn-claim-orange', 'ptn-claim-closure'], 'selected', 99, 'This is the richest place-specific spine and keeps workers, trade layers and current friction together.'),
      s('ptn-spine-out-in', 'วางตรอกค้าส่งในบันทึกปี 2563 ข้างห้างที่เจ้าของนิยามเอง โดยไม่ทำให้สองชั้นเป็นตลาดเดียว', ['ptn-claim-tat', 'ptn-claim-mall'], 'publishable_alternate', 93, 'The outside/inside contrast is useful but must preserve datedness and operator ownership.'),
      s('ptn-spine-name', 'ตามชื่อประตูน้ำจากการจัดการน้ำและการรอค้าขายไปถึงงานวิจัยพัฒนาการย่านการค้า', ['ptn-claim-history', 'ptn-claim-thesis'], 'publishable_alternate', 91, 'A strong historical frame, though the present construction and labour context must remain visible.'),
      s('ptn-spine-now', 'ให้ช่วงปิดสะพานกับคำถามสดเรื่องตลาดเช้าทำหน้าที่บอกสิ่งที่ยังเปลี่ยนแผน โดยไม่แต่งคำตอบแทนวันจริง', ['ptn-claim-closure', 'ptn-claim-ugc', 'ptn-claim-orange'], 'publishable_alternate', 95, 'A present-tense decision spine that remains intentionally non-route and preserves uncertainty.'),
      s('ptn-spine-shopping', 'ซื้อของถูกครบทุกตลาดในครึ่งวัน', ['ptn-claim-tat', 'ptn-claim-closure', 'ptn-claim-ugc'], 'rejected_checklist_route', 1, 'The dated market description, current construction friction and unverified-hours question directly contradict this generic, worker-obstructive and falsely timed checklist.'),
    ],
    hooks: [
      h('ptn-hook-gate', 'ก่อนเป็นชื่อย่าน “ประตูน้ำ” เคยเป็นคำในระบบจัดการน้ำ—เรื่องการค้าจึงเริ่มจากการรอและการเคลื่อนผ่าน', 'name_origin', ['ptn-claim-history'], 'selected_publishable', 98, 'The water-gate origin is a distinctive, source-attributed opening.'),
      h('ptn-hook-work', 'ตรอกแคบไม่ใช่แค่บรรยากาศตลาด แต่เป็นทางที่คนกำลังขน เลือก และส่งสินค้า', 'working_market_respect', ['ptn-claim-trade', 'ptn-claim-tat'], 'publishable_alternate', 97, 'Translates the trade evidence into a reader posture without inventing a persona.'),
      h('ptn-hook-old-route', 'ซอยเพชรบุรี 21 อยู่ในคำแนะนำปี 2563—มันช่วยอ่านชั้นตลาด แต่ยังพาใครเดินในปี 2569 ไม่ได้', 'dated_guide_cap', ['ptn-claim-tat'], 'publishable_alternate', 96, 'Makes the stale route limit explicit and practical.'),
      h('ptn-hook-mall', 'ห้างขายส่ง–ปลีกในร่มเป็นอีกชั้นของการค้า ไม่ใช่ตัวแทนประตูน้ำทั้งย่าน', 'operator_layer', ['ptn-claim-mall'], 'publishable_alternate', 92, 'Keeps operator truth useful without allowing mall-centric distortion.'),
      h('ptn-hook-thesis', 'ชื่อวิทยานิพนธ์ยืนยันว่ามีพัฒนาการย่านการค้าให้ตามอ่าน แต่ชื่อเรื่องยังไม่ใช่เนื้อหาทั้งเล่ม', 'metadata_humility', ['ptn-claim-thesis'], 'publishable_alternate', 89, 'Teaches an exact evidence boundary without losing the history lead.'),
      h('ptn-hook-turn', 'รถไฟฟ้าสายสีส้มจะเลี้ยวใต้แยกประตูน้ำในอนาคต แต่วันนี้หลักฐานบอกว่าโครงการยังอยู่ระหว่างก่อสร้าง', 'future_not_present', ['ptn-claim-orange'], 'publishable_alternate', 95, 'Prevents future infrastructure becoming present access.'),
      h('ptn-hook-closure', 'สะพานข้ามแยกมีวันปิดชัด ส่วนพื้นราบยังจัดด้วยสัญญาณ—ความต่างนี้เปลี่ยนแผน แต่ยังไม่สร้างเส้นทางแทนผู้อ่าน', 'construction_friction', ['ptn-claim-closure'], 'publishable_alternate', 99, 'Current, precise and decision-relevant without fabricating a detour.'),
      h('ptn-hook-question', 'คำถามสดว่า “ตลาดเช้ายังมีไหม” มีค่าตรงที่เตือนให้เช็กใหม่ ไม่ใช่ตรงที่ตอบเวลาแทนตลาด', 'ugc_uncertainty', ['ptn-claim-ugc'], 'publishable_alternate', 94, 'Uses fresh UGC only as a question and preserves its evidentiary limit.'),
      h('ptn-hook-cheapest', 'ตลาดเสื้อผ้าที่ถูกที่สุดในกรุงเทพฯ', 'absolute_superlative', [], 'rejected_unsourced_or_transferable', 1, 'No comparable current price study supports the claim.'),
      h('ptn-hook-never-sleeps', 'ย่านที่ไม่เคยหลับและคึกคักตลอดเวลา', 'promotional_persona', [], 'rejected_unsourced_or_transferable', 1, 'Promotional copy cannot stand in for workers, residents or every hour.'),
      h('ptn-hook-morning-route', 'เริ่มตลาดเช้าเจ็ดโมงแล้วเดินครบสามตลาดก่อนเที่ยง', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 2, 'Current hours, entrances, continuity and duration are not verified.'),
      h('ptn-hook-portraits', 'ถ่ายภาพพ่อค้าแม่ค้าใกล้ ๆ เพื่อเก็บสีสัน', 'consent_violation', [], 'rejected_unsourced_or_transferable', 1, 'People at work are not scenery and close portraits require consent.'),
    ],
  },
  pps: {
    spines: [
      s('pps-spine-name', 'เริ่มจากการสะกด Phrom Phong ของสถานี E5 แล้วถามว่าคำว่า “South” หมายถึงฝั่งสถานี ซอยเลขคู่ หรือขอบเขตการค้า', ['pps-claim-station', 'pps-claim-admin', 'pps-claim-commercial', 'pps-claim-unresolved'], 'selected', 98, 'The spelling and three plausible grains define the unresolved reader decision.'),
      s('pps-spine-sidewalks', 'ใช้ความเห็นที่ไม่ตรงกันเรื่องซอย 24, 26 และสิ่งกีดขวางเป็นรายการที่ต้องตรวจตรงจุด ไม่ใช่คะแนนเดินของทั้งย่าน', ['pps-claim-soi-comments', 'pps-claim-sidewalk-posts'], 'publishable_alternate', 94, 'Retains fresh UGC as a field question and avoids spatial over-transfer.'),
      s('pps-spine-catchment', 'เทียบแขวงทางการกับพื้นที่พร้อมพงษ์ในหน้าค้นร้านและอสังหาริมทรัพย์ แล้วไม่ให้การตลาดเลือกชุมชนแทนคนอยู่', ['pps-claim-admin', 'pps-claim-commercial'], 'publishable_alternate', 91, 'Useful counterweight to broad commercial catchments.'),
      s('pps-spine-luxury', 'เดินย่านหรูพร้อมพงษ์ใต้ตามร้านยอดนิยม', [], 'rejected_stereotype_route', 1, 'The luxury persona is commercially constructed and no route or local validation exists.'),
    ],
    hooks: [
      h('pps-hook-spelling', 'ตัวสะกดของผู้ให้บริการคือ Phrom Phong และรหัสสถานีคือ E5—คำว่า Prompong-South ยังต้องคำอธิบายเพิ่ม', 'operator_name', ['pps-claim-station', 'pps-claim-unresolved'], 'selected_publishable', 99, 'A small orthographic fact exposes a larger entity mismatch.'),
      h('pps-hook-service', 'เอกสารตารางเดินรถเก่ายืนยันชื่อสถานีได้ แต่รับรองเวลาเดินรถวันนี้ไม่ได้', 'stale_operator_cap', ['pps-claim-station'], 'publishable_alternate', 95, 'Uses the operator document while refusing stale service details.'),
      h('pps-hook-khwaeng', 'เขตคลองเตยมีแขวงคลองเตย คลองตัน และพระโขนง แต่ไม่มีหน่วยชื่อพร้อมพงษ์ใต้', 'administrative_grain', ['pps-claim-admin'], 'publishable_alternate', 96, 'Keeps the official administrative layer distinct.'),
      h('pps-hook-market', 'หน้าค้นร้านกับหน้าอสังหาริมทรัพย์วาดพร้อมพงษ์กว้างไม่เท่ากัน—ขอบเขตการค้าจึงไม่ใช่คำตอบเรื่องชุมชน', 'commercial_catchment', ['pps-claim-commercial'], 'publishable_alternate', 93, 'Directly addresses a dominant but weak source type.'),
      h('pps-hook-24-26', 'ความเห็นเรื่องซอย 24 กับ 26 ไม่ตรงกันพอที่จะห้ามสรุปว่าทางเท้าทั้งฝั่งดีหรือแย่เหมือนกัน', 'ugc_disagreement', ['pps-claim-soi-comments'], 'publishable_alternate', 97, 'Fresh disagreement becomes a precise verification need.'),
      h('pps-hook-posts', 'ข้อถกเถียงเรื่องเสากั้นทางชี้ถึงผลต่อรถเข็นและวีลแชร์ แต่ยังต้องเห็นตำแหน่งจริงก่อนบอกทาง', 'mobility_question', ['pps-claim-sidewalk-posts'], 'publishable_alternate', 94, 'Surfaces accessibility without laundering anecdotes into facts.'),
      h('pps-hook-photo', 'แม้แต่กระทู้เรื่องถ่ายภาพถนนยังย้อนมาที่ความยินยอม—คนเดินผ่านไม่ใช่องค์ประกอบฟรี', 'privacy_signal', ['pps-claim-soi-comments'], 'publishable_alternate', 89, 'Connects fresh local discussion to respectful reader behaviour.'),
      h('pps-hook-who-south', 'คำว่าใต้ต้องมีเจ้าของและเส้นแบ่งที่อธิบายได้ ก่อนใช้เป็นนัดหมายหรือเรื่องเล่า', 'name_ownership', ['pps-claim-unresolved'], 'publishable_alternate', 98, 'The core resolution question is stated in reader language.'),
      h('pps-hook-official', 'พร้อมพงษ์ใต้เป็นแขวงทางการของคลองเตย', 'invented_official_name', [], 'rejected_unsourced_or_transferable', 1, 'The district page lists three different khwaeng.'),
      h('pps-hook-perfect', 'ทางเท้าฝั่งใต้เดินดีและเรียบตลอด', 'false_walkability', [], 'rejected_unsourced_or_transferable', 1, 'UGC is localized and conflicting; no end-to-end check exists.'),
      h('pps-hook-japanese', 'ย่านคนญี่ปุ่นผู้มีกำลังซื้อสูง', 'demographic_stereotype', [], 'rejected_unsourced_or_transferable', 1, 'Commercial copy cannot define residents or reduce them to nationality and income.'),
      h('pps-hook-crawl', 'ออก E5 แล้วเดินร้านดังครบในสองชั่วโมง', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 2, 'No exit, crossing, route, duration or return was verified.'),
    ],
  },
  npr: {
    spines: [
      s('npr-spine-road', 'ตามชื่อถนนเพชรบุรีตัดใหม่จากประวัติการต่อถนน ไปยังที่อยู่หลายเขต แผนที่ และสถานีหนึ่งจุด แล้วรักษาระดับของแต่ละอย่างไว้', ['npr-claim-history', 'npr-claim-huai-segment', 'npr-claim-ratchathewi-address', 'npr-claim-map', 'npr-claim-station', 'npr-claim-unresolved'], 'selected', 98, 'The cross-grain journey is specific and demonstrates why the road is not one compact locale.'),
      s('npr-spine-oscar', 'เก็บความทรงจำโรงหนังออสการ์ไว้กับผู้เขียนและช่วงเวลา ไม่เปลี่ยนอดีตสถานบันเทิงให้เป็นจังหวะของถนนวันนี้', ['npr-claim-oscar', 'npr-claim-history'], 'publishable_alternate', 90, 'Preserves a charming historical detail with strong temporal discipline.'),
      s('npr-spine-node', 'วางสถานีเพชรบุรี BL21 เป็นเพียงจุดหนึ่งตรงอโศก–เพชรบุรี แล้วถามว่าพื้นที่เป้าหมายตั้งใจเอาช่วงใดของถนน', ['npr-claim-station', 'npr-claim-huai-segment', 'npr-claim-unresolved'], 'publishable_alternate', 95, 'A useful collision that prevents station catchment from swallowing the road.'),
      s('npr-spine-nightlife', 'พาเที่ยวถนนกลางคืนตามข่าวอาชญากรรมและแหล่งบันเทิง', [], 'rejected_stigma_route', 1, 'It is sensational, spatially vague and harmful to residents.'),
    ],
    hooks: [
      h('npr-hook-1963', 'ปี 2506 อยู่กับการต่อถนนจากประตูน้ำไปสุขุมวิท 71 ในบทความหนึ่ง—มันเป็นที่มาชื่อ ไม่ใช่เส้นเรื่องวันนี้ทั้งเส้น', 'dated_history', ['npr-claim-history'], 'selected_publishable', 98, 'A precise historical origin with an explicit attribution cap.'),
      h('npr-hook-oscar', 'โรงหนังออสการ์อยู่ในความทรงจำของยุค 2510–2520 ไม่ได้แปลว่าถนนวันนี้ยังมีจังหวะเดิม', 'memory_date_cap', ['npr-claim-oscar'], 'publishable_alternate', 91, 'Keeps charm without nostalgia laundering.'),
      h('npr-hook-huai', 'ช่วงอโศก–ดินแดงถึงคลองแสนแสบคือช่วงที่เขตห้วยขวางอธิบาย ไม่ใช่ถนนเพชรบุรีตัดใหม่ทั้งหมด', 'district_segment', ['npr-claim-huai-segment'], 'publishable_alternate', 96, 'The named endpoints make the geographic cap concrete.'),
      h('npr-hook-address', 'บ้านเลขที่ 509 ยืนยันชื่อถนนในมักกะสันได้เพียงหนึ่งจุด ไม่ได้ตั้งย่านยาวข้ามเขต', 'point_address', ['npr-claim-ratchathewi-address'], 'publishable_alternate', 92, 'A point address makes the grain distinction memorable.'),
      h('npr-hook-map', 'ชื่อบนแผนที่ยืนยันว่ามีถนน แต่เส้นบนแผนที่ยังไม่ใช่ขอบเขตของเรื่องคน', 'cartographic_cap', ['npr-claim-map'], 'publishable_alternate', 94, 'Separates cartography from lived identity.'),
      h('npr-hook-bl21', 'สถานีเพชรบุรี BL21 อยู่ตรงอโศก–เพชรบุรี เป็นหนึ่งโหนด ไม่ใช่ชื่อแทนถนนทั้งสาย', 'station_collision', ['npr-claim-station'], 'publishable_alternate', 97, 'Prevents a common transit-road conflation.'),
      h('npr-hook-crossdistrict', 'ชื่อถนนเดียวปรากฏทั้งห้วยขวางและราชเทวี—การนัดหมายจึงต้องมีช่วง แขวง หรือจุดหมายเต็ม', 'cross_district_name', ['npr-claim-huai-segment', 'npr-claim-ratchathewi-address'], 'publishable_alternate', 95, 'Directly useful without inventing navigation.'),
      h('npr-hook-which', 'ก่อนเล่า “ถนนเพชรบุรีตัดใหม่” ต้องตอบว่าเอาทั้งแนว ช่วงในรูป หรือพื้นที่รอบสถานี', 'name_ownership', ['npr-claim-unresolved'], 'publishable_alternate', 98, 'Names the competing plausible grains plainly.'),
      h('npr-hook-neighbourhood', 'ถนนเพชรบุรีตัดใหม่เป็นย่านทางการหนึ่งเดียว', 'invented_area', [], 'rejected_unsourced_or_transferable', 1, 'The evidence establishes a road name across multiple grains, not one official neighbourhood.'),
      h('npr-hook-danger', 'ถนนนี้อันตรายและมีอาชญากรรมเป็นเอกลักษณ์', 'incident_stigma', [], 'rejected_unsourced_or_transferable', 1, 'Sensational incident pages cannot define residents or recurring conditions.'),
      h('npr-hook-closure', 'มีการปิดถนนอยู่ตอนนี้ตลอดช่วงเป้าหมาย', 'stale_spatial_transfer', [], 'rejected_unsourced_or_transferable', 1, 'The found closure was dated 2025 and farther east.'),
      h('npr-hook-route', 'เริ่ม BL21 แล้วเดินเก็บประวัติถนนในครึ่งวัน', 'fabricated_itinerary', [], 'rejected_unsourced_or_transferable', 2, 'No target segment, path, access or duration was verified.'),
    ],
  },
}

export function getC14EditorialTrials(prefix) {
  const entry = trials[prefix]
  if (!entry) throw new Error(`Missing C14 editorial trials for ${prefix}`)
  return structuredClone(entry)
}

export const c14EditorialTrialPrefixes = Object.freeze(Object.keys(trials))
