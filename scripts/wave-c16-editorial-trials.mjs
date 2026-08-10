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
  lks: {
    spines: [
      s('lks-spine-identity', 'ชื่อเดียวปรากฏบนถนน ซอย ที่อยู่ และโครงการหลายขนาด—เรื่องจึงต้องเริ่มจากการแก้ grain', ['lks-claim-road-project', 'lks-claim-section', 'lks-claim-address'], 'selected', 93, 'The conflicting grains are the most decision-relevant and locally specific evidence.'),
      s('lks-spine-project', 'อ่านถนนผ่านสองโครงการที่ขนาดต่างกัน แล้วหยุดก่อนสรุปถึงทั้งแนว', ['lks-claim-road-project', 'lks-claim-section'], 'publishable_alternate', 81, 'Useful for scope discipline but too project-led to carry the whole identity pack.'),
      s('lks-spine-address', 'ตามชื่อจากป้ายที่อยู่เพื่อถามว่าใครใช้ชื่อและใช้ในขนาดใด', ['lks-claim-address', 'lks-claim-commercial', 'lks-claim-unresolved'], 'publishable_alternate', 77, 'The address evidence humanises name use without inventing a shared district.'),
      s('lks-spine-road-trip', 'ทำถนนทั้งเส้นให้เป็นทริปเดียว', ['lks-claim-road-project'], 'rejected_false_completion', 9, 'A project length cannot establish walkability, purpose or return.'),
    ],
    hooks: [
      h('lks-hook-grains', 'ชื่อ “เลียบคลอง 2” โตและหดตามหน้าที่เปิด—3.5 กิโลเมตรในหน้าหนึ่ง 0.13 กิโลเมตรในอีกหน้า', 'scale_tension', ['lks-claim-road-project', 'lks-claim-section'], 'selected_publishable', 91, 'Turns the exact length contrast into the unresolved identity question.'),
      h('lks-hook-soi', 'เลข 10 หลังคำว่า “ซอยเลียบคลองสอง” บอกที่อยู่ได้ แต่ยังบอกไม่ได้ว่าพื้นที่เรื่องนี้เริ่มและจบตรงไหน', 'address_precision', ['lks-claim-address', 'lks-claim-unresolved'], 'publishable_alternate', 84, 'Uses one official address to expose, not conceal, the missing scope.'),
      h('lks-hook-project', 'หน้าโครงการรู้จักช่วงงานของตัวเองดีกว่าที่มันรู้จัก “ย่าน”', 'authority_limit', ['lks-claim-section'], 'publishable_alternate', 79, 'Makes the source-authority cap memorable without adding facts.'),
      h('lks-hook-name', 'ถนน ซอย และหน้าร้านใช้ชื่อคล้ายกัน—ความคล้ายยังไม่ใช่เจ้าของชื่อร่วม', 'name_ownership', ['lks-claim-address', 'lks-claim-commercial'], 'publishable_alternate', 76, 'Separates observed name use from collective identity.'),
      h('lks-hook-report', 'รายงานงานรายเดือนมีประโยชน์ที่สุดเมื่อไม่ถูกเปลี่ยนเป็นคำว่า “เดินได้วันนี้”', 'freshness_caution', ['lks-claim-road-project'], 'publishable_alternate', 72, 'Directly protects readers from converting project reporting into current conditions.'),
      h('lks-hook-commercial', 'ชื่อบนร้านหนึ่งร้านช่วยค้นต่อ ไม่ได้แต่งทั้งถนนให้มีจังหวะเดียว', 'commercial_counterweight', ['lks-claim-commercial', 'lks-claim-unresolved'], 'publishable_alternate', 68, 'Preserves commercial evidence as a lead rather than a lived-pattern claim.'),
      h('lks-hook-question', 'ก่อนวาดเส้น ลองถามให้ได้ก่อนว่า “เลียบ” อะไร และ “คลอง 2” ของใคร', 'resolution_question', ['lks-claim-unresolved'], 'publishable_alternate', 87, 'A useful owner-and-grain question with no visit instruction.'),
      h('lks-hook-sections', 'สองความยาวที่ตรวจได้สอนให้สงสัยการรวม มากกว่าสอนให้เดินครบ', 'anti_completion', ['lks-claim-road-project', 'lks-claim-section', 'lks-claim-unresolved'], 'publishable_alternate', 82, 'Connects exact source details to the safe editorial decision.'),
      h('lks-hook-easy', 'ถนนยาวที่เดินง่ายตลอดแนว', 'false_ease', [], 'rejected_unsourced_or_transferable', 6, 'No end-to-end observation supports ease or continuity.'),
      h('lks-hook-community', 'ชุมชนเลียบคลอง 2 ที่ทุกคนเรียกเหมือนกัน', 'invented_consensus', [], 'rejected_unsourced_or_transferable', 4, 'No collective naming evidence was opened.'),
      h('lks-hook-food', 'เส้นเป็ดย่างที่พาอ่านทั้งคลอง', 'single_listing_overreach', [], 'rejected_unsourced_or_transferable', 3, 'One volatile listing cannot become the corridor’s story spine.'),
      h('lks-hook-hidden', 'โลเคชันลับของคนพื้นที่', 'visitor_centrism', [], 'rejected_unsourced_or_transferable', 1, 'Generic discovery language erases ordinary road use and lacks evidence.'),
    ],
  },
  wch: {
    spines: [
      s('wch-spine-name-roof', 'ตามชื่อวัดจอมทองไปยังวัดราชโอรสาราม แล้วอ่านการเปลี่ยนผ่านจากหลังคาและเครื่องประดับที่มีแหล่ง', ['wch-claim-identity', 'wch-claim-restoration', 'wch-claim-architecture'], 'selected', 94, 'Resolves the entity first, then gives the reader a precise architectural way to notice change.'),
      s('wch-spine-language', 'ให้คำว่า “นักวิชาการบางท่าน” เป็นส่วนของเรื่อง ไม่ใช่เชิงอรรถที่ถูกลืม', ['wch-claim-scholar', 'wch-claim-architecture'], 'publishable_alternate', 85, 'Strong evidence-literacy angle, though narrower than the name-to-present journey.'),
      s('wch-spine-care', 'อ่านการปฏิสังขรณ์และการขึ้นทะเบียนเป็นประวัติการดูแล ไม่ใช่บัตรผ่านเข้าชม', ['wch-claim-restoration', 'wch-claim-conservation'], 'publishable_alternate', 78, 'Protects current worship dignity and separates history from access.'),
      s('wch-spine-two-records', 'เทียบระเบียนกรมศิลปากรกับ ศมส. เพื่อแยกสิ่งที่อาคารแสดงออกจากสิ่งที่นักวิชาการเสนอ', ['wch-claim-architecture', 'wch-claim-scholar', 'wch-claim-conservation'], 'publishable_alternate', 82, 'A source-comparison spine makes attribution visible while staying anchored in this temple’s roof, ceramics and registration record.'),
      s('wch-spine-first', 'ประกาศว่านี่คือวัดจีนแห่งแรกอย่างเด็ดขาด', ['wch-claim-scholar'], 'rejected_certainty_inflation', 7, 'The opened scholarly record explicitly frames the idea as a belief or interpretation.'),
    ],
    hooks: [
      h('wch-hook-name', 'ป้ายในชุดข้อมูลเขียน “วัดจอมทอง” แต่แหล่งปัจจุบันพาไปวัดราชโอรสารามแห่งเดียวกัน', 'identity_reveal', ['wch-claim-identity'], 'selected_publishable', 95, 'Immediately resolves the reader’s most consequential name confusion.'),
      h('wch-hook-roof', 'ลองเริ่มจากสิ่งที่หลังคาไม่ได้ใส่ แล้วค่อยตามเครื่องถ้วยจีนที่แหล่งบันทึกไว้', 'negative_space', ['wch-claim-architecture'], 'publishable_alternate', 88, 'Offers a specific, respectful noticing practice instead of a generic style label.'),
      h('wch-hook-campaign', 'การแวะวัดระหว่างเตรียมทัพกลายเป็นจุดเริ่มของการปฏิสังขรณ์ในบันทึกกรมศิลปากร', 'historical_turn', ['wch-claim-restoration'], 'publishable_alternate', 81, 'Uses a dated turning point from the official narrative without inventing a scene.'),
      h('wch-hook-two-names', 'ชื่อเดิมกับชื่อปัจจุบันไม่ได้แข่งกัน—ชื่อหนึ่งเก็บความทรงจำ อีกชื่อพาคุยกับสถานที่วันนี้', 'name_layers', ['wch-claim-identity', 'wch-claim-restoration'], 'publishable_alternate', 84, 'Keeps both names in their proper temporal roles.'),
      h('wch-hook-scholars', 'คำว่า “scholars believe” เล็กกว่าลายกระเบื้อง แต่สำคัญพอ ๆ กันต่อความซื่อสัตย์ของเรื่อง', 'attribution_language', ['wch-claim-scholar'], 'publishable_alternate', 90, 'Makes the source’s confidence verb visible to the reader.'),
      h('wch-hook-registration', 'วันที่ 22 พฤศจิกายน 2492 บอกประวัติการขึ้นทะเบียน ไม่ได้บอกว่าประตูเปิดกี่โมง', 'date_boundary', ['wch-claim-conservation'], 'publishable_alternate', 77, 'A concrete date carries a practical evidence cap.'),
      h('wch-hook-transition', 'จากชื่อเดิมสู่พระอารามหลวง การเปลี่ยนไม่ได้เกิดในคำเดียว แต่ทิ้งร่องรอยไว้ในอาคาร', 'transition_trace', ['wch-claim-restoration', 'wch-claim-architecture'], 'publishable_alternate', 86, 'Links history to observable architecture without causal overstatement.'),
      h('wch-hook-careful-first', 'ถ้าจะเรียกว่า “หมุดหมายต้น” ต้องพาคำว่า “นักวิชาการบางท่าน” มาด้วยทุกครั้ง', 'claim_discipline', ['wch-claim-architecture', 'wch-claim-scholar', 'wch-claim-conservation'], 'publishable_alternate', 83, 'Combines interpretation, object and record into a disciplined reading.'),
      h('wch-hook-open', 'พระอารามเก่าแก่ที่เปิดรอเสมอ', 'false_access', [], 'rejected_unsourced_or_transferable', 5, 'No current temple/operator access source was verified.'),
      h('wch-hook-hidden', 'วัดลับสไตล์จีนที่นักท่องเที่ยวยังไม่รู้', 'spectacle_language', [], 'rejected_unsourced_or_transferable', 2, 'The phrase is generic, visitor-centred and disrespectful to a living temple.'),
      h('wch-hook-first-absolute', 'ต้นกำเนิดวัดจีนแบบใหม่แห่งแรกของไทย', 'absolute_superlative', [], 'rejected_unsourced_or_transferable', 1, 'The sources support attributed scholarly interpretation, not an absolute national first.'),
      h('wch-hook-photo', 'มุมถ่ายเครื่องถ้วยที่ต้องเก็บให้ครบ', 'completionism', [], 'rejected_unsourced_or_transferable', 3, 'Worship, access and photography permission are unverified.'),
    ],
  },
  wbn: {
    spines: [
      s('wbn-spine-label', 'อ่านภาพประวัติศาสตร์ผ่านความต่างระหว่างชื่อ “สิบสองภาษา” กับสิ่งที่ผู้วิจัยจำแนกได้', ['wbn-claim-study', 'wbn-claim-count', 'wbn-claim-condition'], 'selected', 96, 'The count tension opens a critical story about representation while keeping author and date visible.'),
      s('wbn-spine-probability', 'ทำให้คำว่า “อาจ” และ “น่าจะ” เป็นโครงของเรื่องประวัติศาสตร์วัด', ['wbn-claim-chronology', 'wbn-claim-relation'], 'publishable_alternate', 89, 'Truthful and teachable, but less immediately connected to reader dignity than the representation angle.'),
      s('wbn-spine-condition', 'ใช้สภาพที่บันทึกในปี 2549 ถามหาการอนุรักษ์ปัจจุบันโดยไม่แกล้งตอบ', ['wbn-claim-condition', 'wbn-claim-study'], 'publishable_alternate', 80, 'Turns a dated gap into a responsible next question.'),
      s('wbn-spine-paired-figures', 'เริ่มจากภาพคู่ชาย–หญิงในฐานะวัตถุศึกษาของวิทยานิพนธ์ แล้วรักษาระยะจากการเรียกคนจริงวันนี้ด้วยหมวดเก่า', ['wbn-claim-study', 'wbn-claim-count', 'wbn-claim-relation'], 'publishable_alternate', 87, 'Keeps the thesis method, the paired-panel form and present-day dignity in one place-specific spine.'),
      s('wbn-spine-exotic', 'พาไปดูชนชาติแปลกตาบนหน้าต่าง', ['wbn-claim-count'], 'rejected_spectacle', 3, 'It turns historical representation and real identities into spectacle.'),
    ],
    hooks: [
      h('wbn-hook-count', 'ชื่อเรียกบอกสิบสอง แต่ผู้วิจัยนับได้ยี่สิบสองและเหลือหนึ่งภาพที่ยังไม่ระบุ', 'classification_tension', ['wbn-claim-count'], 'selected_publishable', 97, 'The exact contradiction is memorable and immediately demands attribution.'),
      h('wbn-hook-who-names', 'ก่อนนับคนในภาพ ลองนับก่อนว่ามีใครบ้างที่ตั้งชื่อให้พวกเขา', 'representation_ethics', ['wbn-claim-study', 'wbn-claim-count'], 'publishable_alternate', 92, 'Moves the reader from spectacle to the ethics of classification.'),
      h('wbn-hook-date', 'คำว่า “เสื่อมสภาพมาก” อยู่ในงานปี 2549—มันจึงเปิดคำถามวันนี้ ไม่ได้ตอบแทนวันนี้', 'dated_condition', ['wbn-claim-condition'], 'publishable_alternate', 86, 'Keeps the old condition visible without laundering it into currentness.'),
      h('wbn-hook-method', 'เอกสารกับภาพถ่ายภาคสนามสร้างผลการจำแนก แต่ไม่ได้สร้างเสียงของคนที่ถูกแทนในภาพ', 'method_limit', ['wbn-claim-study'], 'publishable_alternate', 83, 'Clarifies what the thesis method can and cannot authorise.'),
      h('wbn-hook-probable', 'ประวัติวัดไม่ชัด—และความไม่ชัดนั้นควรอยู่ในประโยค ไม่ใช่ถูกลบด้วยปีสร้างสวย ๆ', 'uncertainty_language', ['wbn-claim-chronology'], 'publishable_alternate', 90, 'Protects the thesis’s uncertainty against completionist history.'),
      h('wbn-hook-watpho', 'เส้นเชื่อมไปวัดพระเชตุพนเริ่มด้วยคำว่า “น่าจะ” ไม่ใช่ลูกศรทึบ', 'comparative_caution', ['wbn-claim-relation'], 'publishable_alternate', 79, 'Makes the probabilistic comparison legible without overstating it.'),
      h('wbn-hook-pair', 'ภาพคู่ชาย–หญิงคือวัตถุศึกษาของงานหนึ่ง ไม่ใช่คู่มืออ่านผู้คนในเมืองวันนี้', 'temporal_distance', ['wbn-claim-study', 'wbn-claim-count', 'wbn-claim-relation'], 'publishable_alternate', 88, 'Separates historical imagery, scholarship and present people.'),
      h('wbn-hook-care', 'การมองอย่างเคารพอาจเริ่มจากการยอมรับว่าเราไม่รู้สภาพภาพในวันนี้', 'conservation_gap', ['wbn-claim-condition', 'wbn-claim-chronology'], 'publishable_alternate', 82, 'Converts a real evidence gap into a dignity-preserving reader posture.'),
      h('wbn-hook-nationalities', 'แกลเลอรีชนชาติหายากที่ต้องเห็นให้ครบ', 'completionism', [], 'rejected_unsourced_or_transferable', 4, 'The language commodifies representation and current access is unknown.'),
      h('wbn-hook-restored', 'ภาพได้รับการบูรณะจนสมบูรณ์แล้ว', 'invented_currentness', [], 'rejected_unsourced_or_transferable', 1, 'No current conservation report was opened.'),
      h('wbn-hook-origin', 'วัดปลายอยุธยาที่สร้างแน่นอนในปีเดียว', 'false_precision', [], 'rejected_unsourced_or_transferable', 2, 'The thesis says the history is unclear and offers a probable chronology.'),
      h('wbn-hook-photo', 'มุมถ่ายภาพสิบสองภาษาที่ดีที่สุด', 'visitor_centrism', [], 'rejected_unsourced_or_transferable', 3, 'No photography permission, opening or story-fit media review exists.'),
    ],
  },
  r9: {
    spines: [
      s('r9-spine-intent-activity', 'วางเจตนา “เล็ก เรียบง่าย ใช้ประโยชน์” ข้างกิจกรรมที่มีวันจริง แล้วไม่สรุปเกินสองอย่างนั้น', ['r9-claim-intent', 'r9-claim-activities', 'r9-claim-learning'], 'selected', 95, 'Connects design intent to dated practice while preserving the gap between aspiration and outcome.'),
      s('r9-spine-bowon', 'อ่านบ้าน–วัด–โรงเรียนเป็นความสัมพันธ์ที่โครงการตั้งใจ ไม่ใช่สูตรอธิบายคนทั้งพื้นที่', ['r9-claim-bowon', 'r9-claim-activities'], 'publishable_alternate', 87, 'Strong community-respect angle, though it needs the design detail for a fuller place story.'),
      s('r9-spine-directory', 'ใช้ชื่อในบัญชีเขตยืนยันตัวตน แล้วหยุดก่อนเวลาเปิด', ['r9-claim-directory', 'r9-claim-intent'], 'publishable_alternate', 74, 'Useful practical boundary but too thin for the leading narrative.'),
      s('r9-spine-two-dates', 'ให้กิจกรรมวันที่ 29 และ 31 พฤษภาคมทดสอบเจตนาเรื่องการใช้ประโยชน์ โดยไม่เปลี่ยนสองวันเป็นจังหวะประจำ', ['r9-claim-intent', 'r9-claim-activities', 'r9-claim-learning'], 'publishable_alternate', 84, 'The two documented dates create a precise activity spine while preserving the difference between intention and recurrence.'),
      s('r9-spine-monument', 'เล่าเป็นอนุสรณ์สถานที่ต้องมาถ่ายภาพ', ['r9-claim-intent'], 'rejected_monumentalisation', 5, 'Contradicts the functional intent and erases living worship.'),
    ],
    hooks: [
      h('r9-hook-small', 'คำว่า “เล็ก” ในแหล่งไม่ได้ลดความสำคัญของวัด แต่วางน้ำหนักไว้ที่การใช้งาน', 'design_intent', ['r9-claim-intent'], 'selected_publishable', 96, 'The exact design word gives the place a non-generic, source-bound opening.'),
      h('r9-hook-three-words', 'เล็ก เรียบง่าย ใช้ประโยชน์—สามคำที่ต้องอ่านเป็นเจตนา ไม่ใช่คะแนนประเมินวันนี้', 'claim_verb', ['r9-claim-intent', 'r9-claim-bowon'], 'publishable_alternate', 91, 'Teaches the reader to separate stated intent from measured outcome.'),
      h('r9-hook-two-days', 'วันที่ 29 กับ 31 พฤษภาคมมีงานคนละแบบ และไม่มีวันใดอ้างแทนทุกวันได้', 'dated_activity', ['r9-claim-activities'], 'publishable_alternate', 85, 'Uses two exact dates while resisting everyday generalisation.'),
      h('r9-hook-school', 'โรงเรียนวันอาทิตย์มีช่วงเริ่มและจบในบันทึก—ความสดของกิจกรรมจึงมองเห็นได้', 'programme_window', ['r9-claim-learning'], 'publishable_alternate', 82, 'Makes programme temporality practical and honest.'),
      h('r9-hook-bowon', 'บ้าน–วัด–โรงเรียนเป็นลูกศรของความตั้งใจ ไม่ใช่แผนที่ชีวิตของทุกครัวเรือน', 'community_nonuniversality', ['r9-claim-bowon'], 'publishable_alternate', 89, 'Protects community plurality while retaining the source’s stated model.'),
      h('r9-hook-directory', 'ชื่อในบัญชีเขตพาเรามาถึงตัวตนของวัด แต่ไม่พาผ่านประตู', 'directory_cap', ['r9-claim-directory'], 'publishable_alternate', 76, 'Concisely separates entity confirmation from access.'),
      h('r9-hook-use', 'กิจกรรมทำความสะอาดกับการเวียนเทียนต้นไม้แสดงการใช้พื้นที่สองแบบในสองวันที่ระบุ', 'activity_contrast', ['r9-claim-activities', 'r9-claim-directory'], 'publishable_alternate', 84, 'Specific contrast without freezing an event into an everyday rhythm.'),
      h('r9-hook-intent-proof', 'เรื่องที่รับผิดชอบไม่ถามว่าเจตนาดีไหมอย่างเดียว แต่ถามว่าหลักฐานใดบอกเจตนาและหลักฐานใดบอกการลงมือ', 'evidence_layers', ['r9-claim-intent', 'r9-claim-bowon', 'r9-claim-activities', 'r9-claim-learning'], 'publishable_alternate', 93, 'Builds a distinct evidence relationship across intention and dated practice.'),
      h('r9-hook-open', 'วัดเรียบง่ายที่เปิดทุกวันสำหรับทุกคน', 'false_access', [], 'rejected_unsourced_or_transferable', 3, 'No current temple/operator hours or universal-access evidence was opened.'),
      h('r9-hook-model', 'ต้นแบบชุมชนสมบูรณ์แบบ', 'outcome_inflation', [], 'rejected_unsourced_or_transferable', 2, 'The source states an intended role, not an independently measured outcome.'),
      h('r9-hook-photo', 'แลนด์มาร์กเรียบ ๆ ที่ถ่ายง่าย', 'spectacle_language', [], 'rejected_unsourced_or_transferable', 1, 'Photography permission and worship conditions are unknown.'),
      h('r9-hook-daily', 'กิจกรรมต้นไม้ที่มีทุกสัปดาห์', 'invented_recurrence', [], 'rejected_unsourced_or_transferable', 4, 'The opened record supports dated events, not weekly recurrence.'),
    ],
  },
  wps: {
    spines: [
      s('wps-spine-many-layers', 'ให้วันเปิด ผังคอนกรีต งานบาลี และสถานีต่อรถอยู่คนละชั้นโดยไม่บังคับให้วัดพูดเรื่องเดียว', ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living', 'wps-claim-transit'], 'selected', 97, 'Balances living religion, history, architecture and present infrastructure without reducing any layer.'),
      s('wps-spine-name', 'ตามชื่อวัดประชาธิปไตยไปถึงการเปลี่ยนชื่อ แต่หยุดก่อนประกาศความหมายเดียว', ['wps-claim-name', 'wps-claim-scholar', 'wps-claim-bibliography'], 'publishable_alternate', 90, 'Strong civic-memory thread with explicit attribution and bibliographic limits.'),
      s('wps-spine-concrete', 'อ่านคอนกรีต ผังกากบาท และการลดเครื่องประดับก่อนอ่านคำตีความของนักวิชาการ', ['wps-claim-architecture', 'wps-claim-scholar'], 'publishable_alternate', 88, 'Offers an observation-first architecture story that preserves interpretive ownership.'),
      s('wps-spine-bali-station', 'วางประกาศงานบาลีข้างข่าวสถานีต่อรถ เพื่อแยกกิจกรรมของวัดออกจากเวลาระบบรางอย่างชัดเจน', ['wps-claim-living', 'wps-claim-transit'], 'publishable_alternate', 86, 'A practical place-specific spine prevents the interchange schedule from becoming a temple-hours claim.'),
      s('wps-spine-politics', 'เล่าวัดเป็นอนุสาวรีย์การเมืองและใช้พิธีเป็นฉาก', ['wps-claim-history', 'wps-claim-scholar'], 'rejected_single_meaning', 2, 'Erases living worship and inflates one attributed interpretation into the whole place.'),
    ],
    hooks: [
      h('wps-hook-layers', 'วันเปิดปี 2485 ผังคอนกรีต งานบาลีปี 2568 และสถานีต่อรถปี 2569 ไม่จำเป็นต้องพูดประโยคเดียวกัน', 'layered_time', ['wps-claim-history', 'wps-claim-architecture', 'wps-claim-living', 'wps-claim-transit'], 'selected_publishable', 98, 'The four sourced layers define the editorial promise without reducing the temple.'),
      h('wps-hook-date', 'วันที่ 24 มิถุนายนอยู่ในประวัติวัด แต่ไม่ควรยืนบังคนที่มาสวด เรียน และทำพิธีวันนี้', 'history_living_balance', ['wps-claim-history', 'wps-claim-living'], 'publishable_alternate', 94, 'Keeps a consequential civic date beside evidence of living religion.'),
      h('wps-hook-cross', 'ก่อนตีความ ลองเห็นคอนกรีต ผังกากบาท และรายละเอียดหลังคาที่ระเบียนอธิบายจริง', 'architecture_first', ['wps-claim-architecture'], 'publishable_alternate', 89, 'Gives the reader a precise evidence-based way to notice the building.'),
      h('wps-hook-some-scholars', 'คำว่า “นักวิชาการบางท่าน” ป้องกันไม่ให้การลดเครื่องประดับกลายเป็นความหมายตายตัว', 'attribution_language', ['wps-claim-scholar'], 'publishable_alternate', 92, 'Highlights the confidence verb that controls the interpretive claim.'),
      h('wps-hook-two-names', 'ชื่อ “วัดประชาธิปไตย” เป็นชั้นประวัติ และชื่อวัดพระศรีมหาธาตุพาเรื่องต่อไปถึงพระธาตุกับกิ่งโพธิ์', 'name_transition', ['wps-claim-name'], 'publishable_alternate', 86, 'Uses the documented naming sequence without claiming a single ideological meaning.'),
      h('wps-hook-bali', 'ประกาศงานบาลีมีทั้งวันที่ออกข่าวและวันที่จัด—ความเป็นวัดที่ยังทำงานจึงมีหลักฐานแบบไม่ต้องแต่งจังหวะประจำ', 'dated_worship', ['wps-claim-living'], 'publishable_alternate', 84, 'Shows living religious activity while resisting recurrence claims.'),
      h('wps-hook-station', 'หกโมงถึงเที่ยงคืนเป็นเวลาระบบสายสีชมพู ไม่ใช่เวลาของประตูวัด', 'system_boundary', ['wps-claim-transit'], 'publishable_alternate', 90, 'A practical distinction that prevents a serious access error.'),
      h('wps-hook-catalog', 'ชื่อบทในบัญชีห้องสมุดชี้ทางไปอ่านต่อ แต่ยังไม่อนุญาตให้ยืมข้อสรุปในบทมาเขียน', 'bibliographic_humility', ['wps-claim-bibliography', 'wps-claim-scholar'], 'publishable_alternate', 81, 'Makes the bibliographic evidence cap explicit and useful.'),
      h('wps-hook-politics-only', 'วัดประชาธิปไตยที่มีความหมายทางการเมืองเพียงอย่างเดียว', 'single_meaning', [], 'rejected_unsourced_or_transferable', 1, 'The evidence includes living religion and only attributed political interpretation.'),
      h('wps-hook-easy', 'ลงรถแล้วเดินเข้าวัดได้ง่ายทุกคน', 'false_access', [], 'rejected_unsourced_or_transferable', 3, 'No exit, lift, crossing or temple-threshold path was verified.'),
      h('wps-hook-daily', 'พิธีบาลีที่เกิดขึ้นเป็นประจำทุกเดือน', 'invented_recurrence', [], 'rejected_unsourced_or_transferable', 2, 'The source supports one dated ceremony notice.'),
      h('wps-hook-photo', 'สถาปัตยกรรมหลัง 2475 ที่ควรถ่ายให้ครบทุกมุม', 'visitor_centrism', [], 'rejected_unsourced_or_transferable', 4, 'It turns worship into scenery and lacks current access and photography permission.'),
    ],
  },
}

export const getC16EditorialTrials = (prefix) => {
  const row = trials[prefix]
  if (!row) throw new Error(`Missing manual C16 editorial trials for ${prefix}`)
  return structuredClone(row)
}
