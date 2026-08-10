const ids = Object.freeze({
  sao: 'a1bc9581-28a1-4724-9b47-a6b57a1fa144',
  chula: 'b03c1328-a456-495d-b627-b82b9a605228',
  pak: '5b92c50c-995b-4448-bab5-4c08ee15de84',
})

export const waveACoreLocaleIds = Object.freeze(Object.values(ids))
const localeIdSet = new Set(waveACoreLocaleIds)
const unique = (values) => [...new Set(values.filter(Boolean))]

const mediaSelectionReviews = Object.freeze({
  [ids.sao]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'exact_source_page_not_retained_in_current_rebuild',
      'exact_original_not_reopened_in_current_rebuild',
      'camera_location_and_boundary_containment_not_revalidated',
      'crop_privacy_currentness_and_story_fit_not_revalidated',
    ],
    note: 'The baseline seed Big_swing_bangkok.JPG has no matching current ledger or pilot-cache row, so its exact page, original, camera location, crop, privacy and currentness cannot pass this rebuild. The separately inspected daylight candidate remains only a morning-first preference and cannot substitute for revalidating the prior file; no hero is selected.',
  },
  [ids.chula]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'exact_source_page_not_retained_in_current_rebuild',
      'exact_original_not_reopened_in_current_rebuild',
      'camera_location_and_boundary_containment_not_revalidated',
      'crop_privacy_currentness_and_story_fit_not_revalidated',
    ],
    note: 'The baseline seed Bangkok_-_Chulalongkorn_University.jpg has no matching current ledger or pilot-cache row, so the exact source page, original, camera location, crop, privacy and currentness checks are absent. Current story work prefers a public-learning scene over institutional prestige; that editorial preference cannot approve or replace the unreviewed prior file.',
  },
  [ids.pak]: {
    publicProjectionIncludesMedia: false,
    heroStatus: 'withheld_after_prior_seed_contract_failure',
    priorHeroDisposition: 'withheld_after_revalidation',
    failedGates: [
      'exact_source_page_not_retained_in_current_rebuild',
      'exact_original_not_reopened_in_current_rebuild',
      'camera_location_and_boundary_containment_not_revalidated',
      'crop_privacy_currentness_and_story_fit_not_revalidated',
    ],
    note: 'The baseline seed Bangkok_Pak_Khlong_Talat_1.jpg has no matching current media-ledger row and therefore lacks exact-page, exact-original, camera-location, crop, privacy and currentness evidence in this rebuild. The reviewed access-sign and flower alternatives do not carry the selected logistics-and-work story, so they cannot substitute and no hero is selected.',
  },
})

const claimTh = Object.freeze({
  [ids.sao]: {
    'sao-claim-swing-heritage': 'กรมศิลปากรอธิบายว่าเสาชิงช้าสร้างขึ้นเพื่อพิธีพราหมณ์ของเมือง จึงมีความหมายมากกว่าการเป็นจุดถ่ายภาพ',
    'sao-claim-swing-restoration': 'เสาไม้ที่เห็นผ่านการเปลี่ยนและบูรณะหลายครั้ง ทำให้เรื่องของเสาชิงช้าเป็นเรื่องการดูแลมรดกต่อเนื่อง ไม่ใช่วัตถุที่หยุดอยู่ในอดีต',
    'sao-claim-exit3': 'หน้าผู้ให้บริการ MRT ระบุทางออก 3 ของสถานีสามยอดสำหรับวัดสุทัศน์และเสาชิงช้า',
    'sao-claim-accessible-exit': 'หน้าผู้ให้บริการระบุลิฟต์และทางลาดที่ทางออก 2 ขณะที่ปลายทางวัดสุทัศน์และเสาชิงช้าอยู่ในคำอธิบายของทางออก 3 จึงต้องแยกการเลือกทางออกจากการเลือกสิ่งอำนวยความสะดวก',
    'sao-claim-trok-mor-morning': 'Bangkok Learning City วางตรอกหม้อไว้ในบริบทตลาดเช้า ส่วนรีวิวปี 2568 หนึ่งชิ้นเล่าจังหวะซื้อขายในวันหนึ่ง จึงไม่ควรคาดว่าทุกเช้าจะเหมือนกัน',
    'sao-claim-three-phraeng': 'แหล่งชุมชนและเมืองเรียนรู้แยกสามแพร่งเป็นแพร่งนรา แพร่งภูธร และแพร่งสรรพศาสตร์',
    'sao-claim-shade-pattern': 'งานศึกษาที่แพร่งภูธรพบความสัมพันธ์ระหว่างร่มเงากับจุดที่ผู้คนหยุดและใช้พื้นที่ในช่วงเวลาที่ศึกษา ไม่ใช่กฎตายตัวของทุกวัน',
    'sao-claim-built-form': 'บันทึกชุมชนสามแพร่งอธิบายการเปลี่ยนจากวังสู่ตึกแถวและการประกบเทคนิคอาคารตะวันตก ไทย และจีน',
    'sao-claim-community-not-tourism-only': 'บันทึกชุมชนและงานศึกษาหลายชิ้นวางสามแพร่งไว้ในฐานะพื้นที่อยู่อาศัยและการอนุรักษ์ ไม่ใช่ฉากท่องเที่ยวเพียงอย่างเดียว',
    'sao-claim-city-museum-not-open': 'หน้าโครงการพิพิธภัณฑ์เมืองและข่าวการจัดทำเนื้อหาปี 2567 บอกสถานะการพัฒนา แต่ไม่ได้ให้วันและเงื่อนไขเข้าชมแก่ผู้อ่าน',
    'sao-claim-wat-suthat-anchor': 'หน้าของ ททท. และ Bangkok Learning City วางวัดสุทัศน์เป็นพื้นที่ศรัทธาที่เชื่อมกับเสาชิงช้าและบริบทเมืองรอบข้าง',
    'sao-claim-route-not-listicle': 'แหล่งมรดก เมืองเรียนรู้ และชุมชนช่วยให้เห็นเสาชิงช้า วัด ตลาดเช้า และสามแพร่งเป็นคนละชั้นของพื้นที่เดียวกัน',
  },
  [ids.chula]: {
    'chula-claim-gateways': 'แผนที่มหาวิทยาลัยระบุทางเข้าถึงจาก BTS สยาม สนามกีฬาแห่งชาติ และ MRT สามย่านทางออก 2 แต่ไม่ได้บอกเส้นทางไร้ขั้นต่อเนื่องถึงทุกอาคาร',
    'chula-claim-open-campus-limited-buildings': 'มหาวิทยาลัยเชิญคนทั่วไปมาดูสถาปัตยกรรมและพิพิธภัณฑ์ ขณะที่เอกสารเยี่ยมชมและหน้าห้องสมุดบอกว่าการเข้าอาคารขึ้นกับกติกาของแต่ละแห่ง',
    'chula-claim-natural-hours': 'หน้าผู้ดูแลพิพิธภัณฑสถานธรรมชาติวิทยาระบุการเข้าชมฟรีในวันทำการและควรเปิดดูวันหยุดหรือการเปลี่ยนแปลงอีกครั้งใกล้วันมา',
    'chula-claim-cu-museum-hours': 'หน้าผู้ดูแลพิพิธภัณฑ์จุฬาฯ ระบุการเข้าชมฟรีในวันทำการ ส่วนวันหยุด เวลา และนิทรรศการอาจเปลี่ยนได้',
    'chula-claim-park-hours': 'หน้าผู้ดูแลอุทยาน 100 ปีระบุช่วงเวลาให้บริการครบเจ็ดวัน แต่กิจกรรมหรือการปิดชั่วคราวยังอาจเปลี่ยนแผน',
    'chula-claim-venue-specific-libraries': 'หอสมุดกลางมีขั้นตอนสำหรับผู้ใช้ภายนอก ขณะที่ห้องสมุดคณะแพทยศาสตร์ระบุว่าไม่เปิดที่นั่งแก่บุคคลภายนอก จึงใช้กติกาเดียวแทนทุกห้องสมุดไม่ได้',
    'chula-claim-booking-path': 'การเยี่ยมชมหอสมุดแบบกลุ่มมีช่องทางจองแยกต่างหาก คำว่าเปิดจึงไม่ได้หมายถึงการเข้าใช้แบบเดียวกันสำหรับทุกคน',
    'chula-claim-museum-constellation': 'หน้ามหาวิทยาลัยรวบรวมพิพิธภัณฑ์ 16 แห่งไว้หลายโซน ทำให้การเลือกตามความสนใจสำคัญกว่าการพยายามเก็บทุกแห่ง',
    'chula-claim-natural-content': 'พิพิธภัณฑสถานธรรมชาติวิทยาใช้โครงกระดูก ตัวอย่างสตัฟฟ์ และการเก็บรักษาหลายแบบเป็นสื่อเรียนรู้เรื่องชีวิต',
    'chula-claim-thai-house': 'เรือนไทยจุฬาฯ เชื่อมเรือนภาคกลางกับดนตรี นาฏศิลป์ และวัตถุทางวัฒนธรรมตามหน้าผู้ดูแล',
    'chula-claim-memorial-hall': 'หอประวัติในอาคารจักรพงษ์เป็นพื้นที่ที่มหาวิทยาลัยใช้เล่าประวัติและเก็บเอกสารของสถาบัน',
    'chula-claim-family-fit': 'บทความสำหรับครอบครัวและรีวิวหนึ่งชิ้นเสนอพิพิธภัณฑสถานธรรมชาติวิทยาแก่เด็กที่สนใจสัตว์และวิทยาศาสตร์ โดยเป็นสัญญาณความเหมาะจากกลุ่มผู้อ่าน ไม่ใช่คำแทนครอบครัวทุกกลุ่ม',
    'chula-claim-public-learning-not-prestige': 'หน้ามหาวิทยาลัยและหน้าผู้ดูแลสถานที่ทำให้การมาเยือนมีประโยชน์เมื่อเลือกพื้นที่เรียนรู้ไม่กี่แห่งให้ตรงความสนใจ มากกว่ามาเพียงเพื่อชื่อสถาบัน',
    'chula-claim-exterior-architecture': 'อาคารมหาจุฬาลงกรณ์และหอประชุมสามารถเป็นจุดสังเกตจากพื้นที่ภายนอกได้โดยไม่สมมติว่าเข้าอาคารได้',
  },
  [ids.pak]: {
    'pak-claim-three-markets': 'สำนักงานเขตพระนครอธิบายปากคลองตลาดเป็นระบบอย่างน้อยสามส่วนที่มีชื่อแยกกัน ไม่ใช่ตลาดอาคารเดียว',
    'pak-claim-branch-logistics': 'หน้าองค์การตลาดแสดงโครงสร้างรับส่งสินค้า อาคาร แผงค้า ท่าเทียบ และรถเข็น ซึ่งอยู่เบื้องหลังภาพดอกไม้ที่ผู้มาเยือนเห็น',
    'pak-claim-exit4-route': 'BEM และ รฟม. ระบุสถานีสนามไชยทางออก 4 สำหรับปากคลองตลาด โดย BEM อธิบายแนวถนนราชินีถึงถนนจักรเพชรราว 250 เมตร แต่ไม่ได้บอกสภาพทางเดินตลอดช่วง',
    'pak-claim-pre-dawn-rhythm': 'คู่มือทางการสำหรับปี 2569 อธิบายว่าปากคลองตลาดเคลื่อนไหวตลอดวันและเสนอช่วงเช้ามืดสำหรับการมองเห็นงานค้าส่งและรับส่งสินค้า',
    'pak-claim-seller-hours-vary': 'คำว่าเปิดตลอดวันอธิบายระบบตลาด ไม่ได้หมายความว่าผู้ขายทุกแผงเปิดพร้อมกัน',
    'pak-claim-retail-bouquets': 'งานศึกษาเชิงคุณภาพปี 2568 จากผู้ให้ข้อมูล 7 คนรายงานการเพิ่มช่อขนาดเล็ก คาเฟ่ และกิจกรรมที่เชื่อมกับสื่อสังคม โดยข้อค้นพบอยู่ในขนาดกลุ่มตัวอย่างนั้น',
    'pak-claim-purchase-survey': 'งานสำรวจผู้ซื้อ 153 คนพบว่าราคา สินค้า และความสะดวกสัมพันธ์กับการเลือกซื้อดอกไม้สดในกลุ่มตัวอย่าง ไม่ใช่ความสวยเพียงอย่างเดียว',
    'pak-claim-seasonal-shifts': 'รายงานวาเลนไทน์ปี 2567 และ 2569 บันทึกสินค้า ราคา จำนวนคน และเสียงผู้ค้าในวันเฉพาะ จึงใช้แทนวันปกติหรือราคาปัจจุบันไม่ได้',
    'pak-claim-crowd-not-sales': 'รายงานวาเลนไทน์ปี 2569 บันทึกว่าคนแน่นไม่ได้ทำให้ยอดขายของผู้ค้าที่ให้ข้อมูลเพิ่มตามไปด้วย',
    'pak-claim-marigold-adaptation': 'ข่าวเดือนกรกฎาคม 2568 เล่าการลดลงของยอดดาวเรืองและการปรับตัวผ่านเสียงผู้ค้าหนึ่งราย จึงเป็นเหตุการณ์ตามวันที่และผู้ให้ข้อมูลนั้น',
    'pak-claim-office-hours-not-market': 'เวลา 08:30–16:30 บนหน้าติดต่อเป็นเวลาสำนักงานองค์การตลาด ไม่ใช่เวลาปิดของระบบตลาดปากคลองตลาด',
    'pak-claim-public-way-history': 'เอกสารกรุงเทพมหานครปี 2559 บันทึกการจัดระเบียบพื้นที่ในช่วงนั้น ไม่ได้บอกสภาพทางสาธารณะในวันนี้',
    'pak-claim-work-before-photo': 'ข้อมูลจากสำนักงานเขต องค์การตลาด และงานศึกษาช่วยให้มองรถเข็น ท่ารับส่ง และการจัดดอกไม้เป็นงานก่อนมองเป็นฉากถ่ายภาพ',
  },
})

const claimEn = Object.freeze({
  [ids.sao]: {
    'sao-claim-swing-heritage': 'The Fine Arts Department explains that the Giant Swing (เสาชิงช้า) was created for a Brahmanical city ceremony, giving it meaning beyond a photograph.',
    'sao-claim-swing-restoration': 'The timber posts have been replaced and restored more than once, making this a continuing-care story rather than a monument frozen in the past.',
    'sao-claim-exit3': 'The MRT operator lists Sam Yot Exit 3 (ทางออก 3 สถานีสามยอด) for Wat Suthat and the Giant Swing.',
    'sao-claim-accessible-exit': 'The operator lists a lift and ramp at Exit 2 while Wat Suthat and the Giant Swing appear under Exit 3, so destination orientation and facility choice are separate decisions.',
    'sao-claim-trok-mor-morning': 'Bangkok Learning City places Trok Mor (ตรอกหม้อ) in a morning-market context, while one 2025 review describes only one morning; not every day should be assumed to match it.',
    'sao-claim-three-phraeng': 'Community and learning-city sources separate Sam Phraeng (สามแพร่ง) into Phraeng Nara, Phraeng Phuthon and Phraeng Sapphasat.',
    'sao-claim-shade-pattern': 'A Phraeng Phuthon study found a relationship between shade and where people stopped during the observed periods, not a fixed rule for every day.',
    'sao-claim-built-form': 'The community record describes a change from palace grounds to shophouses that combine Western, Thai and Chinese building techniques.',
    'sao-claim-community-not-tourism-only': 'Community records and several studies treat Sam Phraeng as a residential and conservation setting, not only a tourism backdrop.',
    'sao-claim-city-museum-not-open': 'The city-museum project page and a 2024 interpretation-work update describe development activity but provide no visitor date or entry conditions.',
    'sao-claim-wat-suthat-anchor': 'TAT and Bangkok Learning City place Wat Suthat (วัดสุทัศนเทพวราราม) as a living faith setting connected with the Giant Swing and the surrounding city.',
    'sao-claim-route-not-listicle': 'Heritage, learning-city and community sources reveal the swing, temple, morning market and Sam Phraeng as different layers of the same area.',
  },
  [ids.chula]: {
    'chula-claim-gateways': 'The university map lists BTS Siam (สยาม), National Stadium (สนามกีฬาแห่งชาติ) and MRT Sam Yan Exit 2 (สามย่าน ทางออก 2), but it does not supply a continuous step-free path to every building.',
    'chula-claim-open-campus-limited-buildings': 'The university invites the public to see architecture and museums, while its visit document and library pages show that entry rules remain venue-specific.',
    'chula-claim-natural-hours': 'The owner page for the Natural History Museum (พิพิธภัณฑสถานธรรมชาติวิทยา) lists free weekday visits and should be reopened for holidays or changes close to use.',
    'chula-claim-cu-museum-hours': 'The Chula Museum (พิพิธภัณฑ์จุฬาลงกรณ์มหาวิทยาลัย) owner page lists free weekday visits, while holidays, times and exhibitions may change.',
    'chula-claim-park-hours': 'The CU Centenary Park (อุทยาน 100 ปี จุฬาฯ) owner page lists daily hours, but events or temporary closures may still alter a plan.',
    'chula-claim-venue-specific-libraries': 'The Central Library has an external-user process, while the Faculty of Medicine library says outside visitors cannot use its seats; one library rule cannot stand for all.',
    'chula-claim-booking-path': 'Organised library visits have a separate reservation channel, so “open” does not mean identical entry for every visitor.',
    'chula-claim-museum-constellation': 'A university page groups 16 museums across several zones, making selection by interest more useful than trying to collect them all.',
    'chula-claim-natural-content': 'The Natural History Museum uses skeletons, taxidermy and several preservation methods as ways to learn about life.',
    'chula-claim-thai-house': 'The Chula Thai House (เรือนไทยจุฬาลงกรณ์มหาวิทยาลัย) connects a central-Thai house with music, dance and cultural objects on its owner page.',
    'chula-claim-memorial-hall': 'The Chula Memorial Hall (หอประวัติจุฬาลงกรณ์มหาวิทยาลัย) in the Chakrabongse Building presents institutional history and archives.',
    'chula-claim-family-fit': 'A family-oriented article and one review suggest the Natural History Museum for children interested in animals and science; this is an audience signal, not a verdict for every family.',
    'chula-claim-public-learning-not-prestige': 'University and venue pages make a visit useful when a reader chooses a few public-learning spaces by interest rather than visiting only for institutional prestige.',
    'chula-claim-exterior-architecture': 'Maha Chulalongkorn Building and the auditorium can be noticed from outside without assuming indoor entry.',
  },
  [ids.pak]: {
    'pak-claim-three-markets': 'The Phra Nakhon District Office describes Pak Khlong Talat (ปากคลองตลาด) as at least three separately named market parts, not one market building.',
    'pak-claim-branch-logistics': 'The Market Organization page shows receiving structures, buildings, stalls, a landing and carts behind the flower image seen by visitors.',
    'pak-claim-exit4-route': 'BEM and MRTA list Sanam Chai Exit 4 (สถานีสนามไชย ทางออก 4) for Pak Khlong Talat; BEM describes about 250 metres along Rajini Road (ถนนราชินี) to Chak Phet Road (ถนนจักรเพชร), without describing the whole walking surface.',
    'pak-claim-pre-dawn-rhythm': 'An official 2026 guide describes round-the-clock activity and suggests pre-dawn for seeing wholesale and delivery work.',
    'pak-claim-seller-hours-vary': 'Round-the-clock activity describes the market system, not a promise that every seller opens at the same time.',
    'pak-claim-retail-bouquets': 'A 2025 qualitative study with seven participants reports small bouquets, cafés and social-media-linked activity; its finding stays within that sample.',
    'pak-claim-purchase-survey': 'A survey of 153 buyers relates price, product and convenience to fresh-flower choices in its sample, not beauty alone.',
    'pak-claim-seasonal-shifts': 'Valentine reports from 2024 and 2026 record products, prices, crowds and trader accounts on specific dates; they cannot stand for an ordinary day or current prices.',
    'pak-claim-crowd-not-sales': 'A Valentine 2026 report records that a visible crowd did not bring matching sales growth for the traders interviewed.',
    'pak-claim-marigold-adaptation': 'A July 2025 report describes lower marigold sales and adaptation through one trader’s account, making it a dated individual event.',
    'pak-claim-office-hours-not-market': '08:30–16:30 on the contact page is the Market Organization office schedule, not the closing time of Pak Khlong Talat.',
    'pak-claim-public-way-history': 'A 2016 Bangkok record describes street-ordering action in that period, not the present condition of the public way.',
    'pak-claim-work-before-photo': 'District, market-operator and study sources make carts, receiving points and flower preparation visible as work before scenery.',
  },
})

const sourceNotes = Object.freeze({
  [ids.sao]: {
    'sao-src-fad-swing': ['ประวัติ หน้าที่พิธี และการบูรณะเสาชิงช้าตามขอบเขตของกรมศิลปากร', 'Fine Arts Department scope for the swing’s history, ceremonial role and restoration'],
    'sao-src-bem-sam-yot': ['ทางออกและสิ่งอำนวยความสะดวกของสถานีสามยอดตามหน้าผู้ให้บริการ', 'Operator page for Sam Yot exits and facilities'],
    'sao-src-bma-learning': ['บริบทตลาดเช้า ตรอกหม้อ และสามแพร่งในฐานะพื้นที่เรียนรู้ของเมือง', 'Learning-city context for the morning market, Trok Mor and Sam Phraeng'],
    'sao-src-bma-repair-2023': ['การสำรวจสภาพเสาชิงช้าในข่าวกรุงเทพมหานครปี 2566', 'A 2023 Bangkok update on inspection of the swing'],
    'sao-src-bma-city-museum-policy': ['หน้าโครงการเปลี่ยนศาลาว่าการเก่าเป็นพิพิธภัณฑ์เมือง ไม่ใช่หน้าข้อมูลเข้าชม', 'A city-museum project page, not a visitor-operations page'],
    'sao-src-bma-history-room-2024': ['ข่าวการจัดทำเนื้อหาห้องประวัติศาสตร์ในปี 2567', 'A 2024 update on developing historical interpretation'],
    'sao-src-tat-wat-suthat': ['บริบทวัดสุทัศน์ในฐานะศาสนสถานจาก ททท.', 'TAT context for Wat Suthat as a faith site'],
    'sao-src-academic-shade-2025': ['ผลศึกษาร่มเงาและการใช้พื้นที่แพร่งภูธรตามช่วงที่สังเกต', 'Observed-period study of shade and space use at Phraeng Phuthon'],
    'sao-src-chula-thesis-sam-phraeng': ['งานวิทยานิพนธ์เรื่องการอนุรักษ์ชุมชนสามแพร่ง', 'Thesis on conservation of the Sam Phraeng community'],
    'sao-src-sac-sam-phraeng': ['ประวัติชุมชน รูปอาคาร และชื่อสามแพร่งจากฐานข้อมูลชุมชน', 'Community record for Sam Phraeng history, built form and names'],
    'sao-src-sarasatr-2019': ['งานศึกษาที่อยู่อาศัยผู้สูงอายุในแพร่งภูธร ไม่ใช่ข้อสรุปแทนทั้งย่าน', 'Study of older residents’ housing at Phraeng Phuthon, not a whole-area verdict'],
    'sao-src-lek-prapai-2011': ['บทความที่วางสามแพร่งเป็นย่านอยู่อาศัย ไม่ใช่พื้นที่ท่องเที่ยวอย่างเดียว', 'Article framing Sam Phraeng as a lived district, not tourism alone'],
    'sao-src-wongnai-trok-mor-2025': ['รีวิวหนึ่งครั้งในปี 2568 ใช้เป็นสัญญาณจังหวะเช้าเท่านั้น', 'One 2025 review used only as a morning-time signal'],
  },
  [ids.chula]: {
    'chula-src-map': ['แผนที่และทางเข้าระบบรางที่มหาวิทยาลัยระบุ โดยไม่ครอบคลุมทางไร้ขั้นตลอดช่วง', 'University map and named rail gateways, not an end-to-end step-free path'],
    'chula-src-natural-history': ['ข้อมูลผู้ดูแลพิพิธภัณฑสถานธรรมชาติวิทยาและเวลา ณ วันที่เปิดอ่าน', 'Natural History Museum owner information and crawl-time operation'],
    'chula-src-cu-museum': ['ข้อมูลผู้ดูแลพิพิธภัณฑ์จุฬาฯ และเวลา ณ วันที่เปิดอ่าน', 'Chula Museum owner information and crawl-time operation'],
    'chula-src-park': ['ข้อมูลผู้ดูแลอุทยาน 100 ปีและเวลา ณ วันที่เปิดอ่าน', 'CU Centenary Park owner information and crawl-time operation'],
    'chula-src-visit-policy': ['เอกสารเยี่ยมชมปี 2568 ที่แยกการเดินในมหาวิทยาลัยออกจากสิทธิ์เข้าอาคาร', '2025 visit document separating campus walking from building entry'],
    'chula-src-library-booking': ['ช่องทางจองการเยี่ยมชมหอสมุดแบบกลุ่ม', 'Reservation channel for organised library visits'],
    'chula-src-central-library-faq': ['กติกาผู้ใช้ภายนอกของหอสมุดกลาง', 'Central Library rules for external users'],
    'chula-src-med-library-faq': ['กติกาบุคคลภายนอกของห้องสมุดคณะแพทยศาสตร์', 'Faculty of Medicine library rule for outside visitors'],
    'chula-src-highlight': ['หน้ามหาวิทยาลัยที่รวบรวมพิพิธภัณฑ์และสถาปัตยกรรมสำหรับการเรียนรู้', 'University feature grouping museums and architecture for public learning'],
    'chula-src-amarin-natural': ['บทความสำหรับครอบครัวเกี่ยวกับการเรียนรู้ในพิพิธภัณฑ์ธรรมชาติวิทยา', 'Family-oriented editorial account of learning at the Natural History Museum'],
    'chula-src-wongnai-natural': ['รีวิวหนึ่งชิ้นใช้เป็นสัญญาณความเหมาะกับครอบครัวเท่านั้น', 'One review used only as a family-fit signal'],
    'chula-src-thai-house': ['ข้อมูลผู้ดูแลเรือนไทยจุฬาฯ และเนื้อหาทางวัฒนธรรม', 'Owner information for the Chula Thai House and its cultural content'],
    'chula-src-memorial-hall': ['ข้อมูลผู้ดูแลหอประวัติในอาคารจักรพงษ์', 'Owner information for the Memorial Hall in Chakrabongse Building'],
  },
  [ids.pak]: {
    'pak-src-bma-district': ['คำอธิบายสามส่วนตลาดจากสำนักงานเขตพระนคร', 'Phra Nakhon District description of the three market parts'],
    'pak-src-market-organization': ['โครงสร้างสาขา งานรับส่ง และเวลาสำนักงานจากองค์การตลาด', 'Market Organization information on the branch, logistics and office hours'],
    'pak-src-bem': ['แนวทางออก 4 และระยะโดยประมาณจากผู้ให้บริการ MRT', 'MRT operator guidance for Exit 4 and an approximate distance'],
    'pak-src-mrta': ['ข้อมูล รฟม. ที่ระบุสถานีสนามไชยทางออก 4 สำหรับปากคลองตลาด', 'MRTA information listing Sanam Chai Exit 4 for Pak Khlong Talat'],
    'pak-src-am2026': ['คู่มือทางการปี 2569 เรื่องจังหวะตลาดและการมาเช้ามืด', 'Official 2026 guide to market timing and pre-dawn context'],
    'pak-src-academic-media-2025': ['งานศึกษาเชิงคุณภาพปี 2568 จากผู้ให้ข้อมูล 7 คน', '2025 qualitative study with seven participants'],
    'pak-src-academic-purchase-2025': ['งานสำรวจผู้ซื้อดอกไม้สด 153 คนตามกลุ่มตัวอย่าง', 'Survey of 153 fresh-flower buyers within its sample'],
    'pak-src-dit-valentine-2026': ['รายงานทางการวันที่ 14 กุมภาพันธ์ 2569 เรื่องสินค้าและราคาในตลาดดอกไม้ปากคลอง', 'Official 14 February 2026 report on products and prices in the Pak Khlong flower market'],
    'pak-src-thaipbs-valentine-2024': ['รายงานบรรยากาศตลาดในวันวาเลนไทน์ปี 2567', 'Report on the market during Valentine’s Day 2024'],
    'pak-src-thaitabloid-valentine-2026': ['รายงานปี 2569 ที่แยกจำนวนคนออกจากยอดขายของผู้ค้าที่ให้ข้อมูล', '2026 report separating visible crowds from interviewed traders’ sales'],
    'pak-src-thaipbs-marigold-2025': ['ข่าวปี 2568 จากเสียงผู้ค้าดาวเรืองหนึ่งราย', '2025 report based on one marigold trader’s account'],
    'pak-src-bma-reorg-2016': ['บันทึกการจัดระเบียบพื้นที่ในปี 2559 ไม่ใช่สภาพปัจจุบัน', '2016 public-way action, not a present-condition source'],
  },
})

const readers = Object.freeze({
  [ids.sao]: {
    th: {
      scopeNote: 'หน้านี้อ่าน “เสาชิงช้า” ผ่านตัวโบราณสถาน วัดสุทัศน์ ตรอกหม้อ และสามแพร่งภายในขอบเขตอ้างอิงของเรื่อง ไม่ใช่เส้นเขต แขวง หรือความเห็นร่วมแทนคนในพื้นที่',
      truthStatement: 'เสาชิงช้าชัดขึ้นเมื่อมองสิ่งที่ต้องดูแล สิ่งที่ยังประกอบศรัทธา ตลาดเช้า และบ้านคนรอบอนุสาวรีย์พร้อมกัน',
      quickAnswer: 'เหมาะกับคนที่อยากอ่านเมืองเก่าผ่านหลายชั้นและพร้อมตรวจการมาถึงทีละจุด; ยังไม่เหมาะกับคนที่ต้องการวงเดินไร้ขั้น เวลาแน่นอน หรือรายชื่อร้านที่เปิดแน่',
      goodFor: 'ผู้อ่านที่ชอบประวัติเมือง สถาปัตยกรรม ศรัทธา และการสังเกตชีวิตประจำวันโดยไม่ทำตลาดหรือบ้านเป็นฉาก',
      lessIdealFor: 'ผู้ที่ต้องพึ่งทางไร้ขั้นต่อเนื่อง ต้องการเข้าอาคารพิพิธภัณฑ์เมือง หรืออยากเดินตามลิสต์ร้านแบบไม่ตรวจวันและเวลา',
      friction: 'ทางออกที่ชี้ปลายทางกับทางออกที่มีลิฟต์ไม่ใช่ทางเดียวกัน และยังไม่มีการสำรวจทางข้าม พื้นผิว จุดพัก และทางกลับตลอดช่วง',
      headline: 'เสาแดงเป็นเพียงจุดเริ่มของเรื่อง',
      pullLine: 'เมื่อวัด ตลาดเช้า และบ้านเข้ามาอยู่ในภาพเดียวกัน เมืองเก่าก็ไม่ใช่ฉากที่หยุดนิ่ง',
      chapters: [
        { kicker: 'มรดกที่ต้องดูแล', title: 'เสาชิงช้ากับวัดที่ยังมีชีวิต', claimIds: ['sao-claim-swing-heritage', 'sao-claim-swing-restoration', 'sao-claim-wat-suthat-anchor'], respectNote: 'ให้การสักการะและการใช้พื้นที่ของผู้คนมาก่อนมุมถ่ายภาพ' },
        { kicker: 'เช้าของตลาด', title: 'ตรอกหม้อไม่เกิดขึ้นเพื่อผู้มาเยือน', claimIds: ['sao-claim-trok-mor-morning', 'sao-claim-exit3', 'sao-claim-accessible-exit'], respectNote: 'ยืนพ้นทางซื้อขาย รถส่งของ และทางเข้าบ้าน' },
        { kicker: 'สามแขนของพื้นที่อยู่อาศัย', title: 'ร่มเงา ตึกแถว และสิทธิ์ของคนในบ้าน', claimIds: ['sao-claim-three-phraeng', 'sao-claim-shade-pattern', 'sao-claim-built-form', 'sao-claim-community-not-tourism-only', 'sao-claim-city-museum-not-open', 'sao-claim-route-not-listicle'], respectNote: 'ใช้ทางสาธารณะ ไม่ชะโงกเข้าบ้าน และอย่าคาดว่าอาคารโครงการเปิดให้เข้าชม' },
      ],
      honestNote: 'แหล่งที่เปิดอ่านพอให้แยกชั้นของพื้นที่ แต่ยังไม่พอสร้างวงเดินต่อเนื่องหรือบอกสภาพเข้าถึงในวันมา',
      aftertaste: 'เสาชิงช้าจำง่ายขึ้นเมื่อสิ่งที่อยู่รอบเสาไม่ถูกลดเหลือเพียงฉากประกอบ',
      noticing: [
        ['ทางออกคนละหน้าที่', 'ทางออก 3 ชี้ปลายทาง ส่วนทางออก 2 มีลิฟต์และทางลาดตามหน้าผู้ให้บริการ', ['sao-claim-exit3', 'sao-claim-accessible-exit']],
        ['ร่มเงามีผลต่อการหยุด', 'งานศึกษาพบรูปแบบนี้เฉพาะช่วงที่สังเกตในแพร่งภูธร', ['sao-claim-shade-pattern']],
        ['สามแพร่งไม่ใช่ชื่อก้อนเดียว', 'แพร่งนรา แพร่งภูธร และแพร่งสรรพศาสตร์มีความสัมพันธ์แต่ไม่ใช่จุดเดียวกัน', ['sao-claim-three-phraeng']],
        ['พิพิธภัณฑ์เมืองยังไม่ใช่จุดเข้าชม', 'หน้าโครงการและข่าวจัดทำเนื้อหาไม่ได้ให้วันหรือเงื่อนไขเข้าชม', ['sao-claim-city-museum-not-open']],
      ],
      respect: [
        ['ตลาดมาก่อนภาพ', 'ถอยจากทางซื้อขายและรถส่งของก่อนหยุดดู', ['sao-claim-trok-mor-morning']],
        ['บ้านไม่ใช่ฉาก', 'ใช้ทางสาธารณะและขออนุญาตก่อนถ่ายคนหรือพื้นที่กึ่งส่วนตัว', ['sao-claim-community-not-tourism-only']],
        ['พิธีมาก่อนแผน', 'ลดเสียงและยอมเปลี่ยนจังหวะเมื่อวัดมีการสักการะหรือพิธี', ['sao-claim-wat-suthat-anchor']],
      ],
      localSupport: [
        ['ผู้ค้าในตรอกหม้อ', 'ซื้อจากสิ่งที่มีจริงและไม่ขอให้หยุดงานเพื่อจัดภาพ', ['sao-claim-trok-mor-morning']],
        ['พื้นที่ศรัทธา', 'เคารพกติกาและให้การสักการะมาก่อนการเยี่ยมชม', ['sao-claim-wat-suthat-anchor']],
        ['ชุมชนสามแพร่ง', 'อ่านพื้นที่ในฐานะบ้านและงานอนุรักษ์ ไม่ใช่สินค้าเมืองเก่า', ['sao-claim-community-not-tourism-only']],
      ],
      localEconomyNote: 'การซื้อเล็กน้อยไม่ใช่สิทธิ์กีดขวางงาน ถ่ายคน หรือเข้าใกล้บ้านโดยไม่ขอ',
      faqs: [
        ['ทางออก MRT ไหนใกล้เสาชิงช้า?', 'ผู้ให้บริการระบุทางออก 3 สำหรับวัดสุทัศน์และเสาชิงช้า แต่ลิฟต์กับทางลาดอยู่ทางออก 2 จึงต้องเลือกตามความต้องการการเคลื่อนไหวและตรวจทางต่อเอง', ['sao-claim-exit3', 'sao-claim-accessible-exit']],
        ['ตรอกหม้อควรมาเวลาใด?', 'แหล่งเมืองเรียนรู้วางไว้ในบริบทตลาดเช้า และรีวิวหนึ่งชิ้นเล่าเพียงเช้าหนึ่งวัน จึงควรเปิดรับความต่างและไม่สัญญาร้าน', ['sao-claim-trok-mor-morning']],
        ['สามแพร่งคือจุดเดียวหรือไม่?', 'ไม่ใช่ แหล่งชุมชนแยกแพร่งนรา แพร่งภูธร และแพร่งสรรพศาสตร์', ['sao-claim-three-phraeng']],
        ['เข้าพิพิธภัณฑ์เมืองได้หรือยัง?', 'สองหน้าที่ใช้อ้างถึงพูดถึงโครงการและการจัดทำเนื้อหา แต่ไม่ได้ให้ข้อมูลเข้าชม', ['sao-claim-city-museum-not-open']],
      ],
      limitations: ['ไม่มีเส้นเดินหรือระยะเวลาเผยแพร่', 'สภาพทางข้าม พื้นผิว จุดพัก และทางกลับยังไม่สำรวจต่อเนื่อง', 'ตลาด พิธี และการเข้าอาคารเปลี่ยนได้'],
    },
    en: {
      scopeNote: 'This edition reads Sao Chingcha (เสาชิงช้า) through the monument, Wat Suthat (วัดสุทัศนเทพวราราม), Trok Mor (ตรอกหม้อ) and Sam Phraeng (สามแพร่ง) inside a story-reference boundary. It is not a legal district line or community consensus.',
      truthStatement: 'The Giant Swing becomes clearer when continuing care, living faith, a morning market and nearby homes share the frame.',
      quickAnswer: 'Good for readers who want several layers of the old city and can recheck each approach; poor for anyone needing a continuous step-free loop, fixed hours or guaranteed shops.',
      goodFor: 'Readers interested in urban history, architecture, faith and ordinary life without turning a market or homes into scenery.',
      lessIdealFor: 'Anyone dependent on a continuous step-free path, expecting entry to the city-museum project or following a shop list without same-day checks.',
      friction: 'The exit named for the destination and the exit with a lift are different, and crossings, surfaces, rests and the return have not been checked end to end.',
      headline: 'The red posts are only the beginning',
      pullLine: 'When a temple, morning market and homes enter the same frame, the old city stops looking frozen.',
      chapters: [
        { kicker: 'Heritage under care', title: 'The swing beside a living temple', claimIds: ['sao-claim-swing-heritage', 'sao-claim-swing-restoration', 'sao-claim-wat-suthat-anchor'], respectNote: 'Let worship and ordinary use outrank a camera position.' },
        { kicker: 'A market morning', title: 'Trok Mor does not perform for visitors', claimIds: ['sao-claim-trok-mor-morning', 'sao-claim-exit3', 'sao-claim-accessible-exit'], respectNote: 'Stand clear of buying, deliveries and home entrances.' },
        { kicker: 'Three residential lanes', title: 'Shade, shophouses and the rights of residents', claimIds: ['sao-claim-three-phraeng', 'sao-claim-shade-pattern', 'sao-claim-built-form', 'sao-claim-community-not-tourism-only', 'sao-claim-city-museum-not-open', 'sao-claim-route-not-listicle'], respectNote: 'Stay on public paths, do not peer into homes and do not assume project buildings admit visitors.' },
      ],
      honestNote: 'The opened sources separate the area’s layers, but they do not support a continuous walk or same-day access conditions.',
      aftertaste: 'The Giant Swing is easier to remember when everything around it is allowed to be more than a backdrop.',
      noticing: [
        ['Different exits, different jobs', 'Exit 3 names the destinations; Exit 2 has a lift and ramp on the operator page.', ['sao-claim-exit3', 'sao-claim-accessible-exit']],
        ['Shade changes stopping', 'The study observed this pattern only in its Phraeng Phuthon periods.', ['sao-claim-shade-pattern']],
        ['Sam Phraeng is not one point', 'Phraeng Nara, Phraeng Phuthon and Phraeng Sapphasat relate without becoming one place.', ['sao-claim-three-phraeng']],
        ['The city museum is not a visitor stop yet', 'The project and content-development pages provide no entry date or conditions.', ['sao-claim-city-museum-not-open']],
      ],
      respect: [
        ['Work before photographs', 'Step away from buying and delivery movement before stopping.', ['sao-claim-trok-mor-morning']],
        ['Homes are not scenery', 'Remain on public paths and ask before photographing people or semi-private space.', ['sao-claim-community-not-tourism-only']],
        ['Ritual before itinerary', 'Lower your voice and change pace when worship is taking place.', ['sao-claim-wat-suthat-anchor']],
      ],
      localSupport: [
        ['Trok Mor traders', 'Buy what is actually available without asking work to stop for a photograph.', ['sao-claim-trok-mor-morning']],
        ['Living faith sites', 'Follow local rules and put worship before visiting.', ['sao-claim-wat-suthat-anchor']],
        ['Sam Phraeng residents', 'Read the area as homes and conservation work, not an old-town product.', ['sao-claim-community-not-tourism-only']],
      ],
      localEconomyNote: 'A small purchase does not grant permission to block work, photograph people or approach homes.',
      faqs: [
        ['Which MRT exit points to the Giant Swing?', 'The operator lists Exit 3 for Wat Suthat and the Giant Swing, while the lift and ramp are at Exit 2; choose for mobility needs and recheck the onward path.', ['sao-claim-exit3', 'sao-claim-accessible-exit']],
        ['When should I see Trok Mor?', 'A learning-city page places it in a morning-market context and one review covers only one morning, so expect variation and no guaranteed shop.', ['sao-claim-trok-mor-morning']],
        ['Is Sam Phraeng one point?', 'No. Community sources distinguish Phraeng Nara, Phraeng Phuthon and Phraeng Sapphasat.', ['sao-claim-three-phraeng']],
        ['Can I enter the city museum?', 'The two cited pages concern a project and content development, not visitor operations.', ['sao-claim-city-museum-not-open']],
      ],
      limitations: ['No walking line or duration is published.', 'Crossings, surfaces, rests and return have not been checked continuously.', 'Markets, worship and building access can change.'],
    },
  },
  [ids.chula]: {
    th: {
      scopeNote: 'หน้านี้อ่านพื้นที่จุฬาลงกรณ์มหาวิทยาลัยผ่านพิพิธภัณฑ์ ห้องสมุด เรือนไทย อาคาร และอุทยาน 100 ปีภายในขอบเขตอ้างอิง ไม่เหมารวมพื้นที่พาณิชย์รอบข้างหรือถือว่าทุกอาคารเปิดเหมือนกัน',
      truthStatement: 'จุฬาฯ เป็นพื้นที่เรียนรู้ที่เลือกได้ แต่คำว่าเปิดมหาวิทยาลัยไม่ได้เปิดทุกประตูด้วยกติกาเดียวกัน',
      quickAnswer: 'เหมาะกับคนที่เลือกพิพิธภัณฑ์หรือพื้นที่เรียนรู้หนึ่งถึงสองแห่งตามความสนใจ แล้วเช็กเงื่อนไขกับผู้ดูแลก่อนออกเดินทาง; หน้านี้ไม่ได้จัดเป็นวงเดินครบทุกอาคารหรือระบุทางไร้ขั้นตลอดเส้น',
      goodFor: 'ผู้อ่านที่สนใจธรรมชาติวิทยา ประวัติสถาบัน ศิลปวัฒนธรรม หรือพื้นที่พัก และยอมเลือกน้อยแห่งให้ตรงความสนใจ',
      lessIdealFor: 'ผู้ที่คาดว่าจะเดินเข้าทุกอาคาร ใช้ห้องสมุดทุกแห่งแบบเดียวกัน หรือจำเป็นต้องมีทางไร้ขั้นต่อเนื่องโดยไม่ตรวจจุดหมาย',
      friction: 'กติกา เวลา วันหยุด ทางเข้า และการจองต่างกันตามสถานที่ ขณะที่ทางจากระบบรางถึงอาคารยังไม่ถูกตรวจต่อเนื่อง',
      headline: 'มหาวิทยาลัยหนึ่งแห่ง มีประตูหลายแบบ',
      pullLine: 'การเลือกห้องเรียนสาธารณะที่ตรงใจสำคัญกว่าการเก็บชื่ออาคารให้ครบ',
      chapters: [
        { kicker: 'เข้าถึงพื้นที่ ไม่ได้แปลว่าเข้าทุกอาคาร', title: 'เริ่มจากกติกาของปลายทาง', claimIds: ['chula-claim-gateways', 'chula-claim-open-campus-limited-buildings', 'chula-claim-venue-specific-libraries', 'chula-claim-booking-path'], respectNote: 'มหาวิทยาลัยเป็นพื้นที่เรียนและทำงาน ให้ทางนักศึกษา บุคลากร และผู้ใช้บริการก่อน' },
        { kicker: 'เลือกจากความสนใจ', title: 'จากธรรมชาติวิทยาถึงประวัติสถาบัน', claimIds: ['chula-claim-museum-constellation', 'chula-claim-natural-content', 'chula-claim-thai-house', 'chula-claim-memorial-hall', 'chula-claim-family-fit'], respectNote: 'ไม่ใช้ห้องเรียน โถง หรือผู้เรียนเป็นฉากถ่ายภาพโดยไม่ขอ' },
        { kicker: 'ข้อมูลเปลี่ยนตามสถานที่', title: 'เวลาและพื้นที่พักต้องเปิดดูทีละหน้า', claimIds: ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours', 'chula-claim-park-hours', 'chula-claim-public-learning-not-prestige', 'chula-claim-exterior-architecture'], respectNote: 'เมื่อเข้าอาคารไม่ได้ ให้ใช้ภายนอกเป็นแผนที่สมบูรณ์ได้ในตัวเอง' },
      ],
      honestNote: 'หน้าผู้ดูแลช่วยเลือกสถานที่และกติกา แต่ไม่มีเส้นเดิน เวลาเที่ยว หรือการตรวจทางไร้ขั้นต้นทางถึงปลายทาง',
      aftertaste: 'มหาวิทยาลัยดูเล็กลงเมื่อไม่พยายามเก็บทุกอย่าง และดูน่าสนใจขึ้นเมื่อเลือกคำถามหนึ่งข้อไปเรียนรู้',
      noticing: [
        ['ห้องสมุดไม่ใช้กติกาเดียว', 'กติกาหอสมุดกลางและห้องสมุดแพทย์ให้คำตอบคนละแบบแก่บุคคลภายนอก', ['chula-claim-venue-specific-libraries']],
        ['พิพิธภัณฑ์มีหลายโซน', 'หน้ามหาวิทยาลัยรวบรวม 16 แห่ง จึงควรเลือกตามเนื้อหา', ['chula-claim-museum-constellation']],
        ['เวลาเป็นของแต่ละสถานที่', 'พิพิธภัณฑ์และสวนมีหน้าผู้ดูแลคนละหน้าและอาจเปลี่ยนต่างกัน', ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours', 'chula-claim-park-hours']],
        ['ภายนอกก็เป็นจุดเรียนรู้', 'สถาปัตยกรรมช่วยอ่านสถาบันได้โดยไม่สมมติสิทธิ์เข้าอาคาร', ['chula-claim-exterior-architecture']],
      ],
      respect: [
        ['ให้ทางคนเรียนและทำงาน', 'อย่าหยุดหน้าประตู ทางลาด บันได หรือแนวสัญจรหลัก', ['chula-claim-open-campus-limited-buildings']],
        ['ถามก่อนเข้าหรือถ่าย', 'กติกาของแต่ละอาคารและห้องสมุดต่างกัน', ['chula-claim-venue-specific-libraries', 'chula-claim-booking-path']],
        ['เลือกจุดพักอย่างไม่รบกวน', 'ใช้สวนหรือพื้นที่ภายนอกโดยให้กิจกรรมของมหาวิทยาลัยมาก่อน', ['chula-claim-park-hours']],
      ],
      localSupport: [
        ['พิพิธภัณฑ์ที่เลือก', 'เปิดหน้าผู้ดูแลและใช้เวลาเรียนรู้แทนการรีบเก็บหลายจุด', ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours']],
        ['หอสมุดและพื้นที่เรียนรู้', 'ทำตามขั้นตอนผู้ใช้ภายนอกหรือการจองของสถานที่นั้น', ['chula-claim-venue-specific-libraries', 'chula-claim-booking-path']],
        ['เจ้าหน้าที่อาคาร', 'ถามกติกา ทางเข้า และทางเลือกที่เหมาะกับการเคลื่อนไหวก่อนเข้า', ['chula-claim-open-campus-limited-buildings']],
      ],
      localEconomyNote: 'การมาเยือนที่ดีลดภาระแก่คนทำงานด้วยการเลือกปลายทาง อ่านกติกา และไม่ถือว่าทั้งมหาวิทยาลัยเป็นพื้นที่บริการนักท่องเที่ยว',
      faqs: [
        ['คนทั่วไปเข้าได้ไหม?', 'เดินและดูพื้นที่ภายนอกได้ตามขอบเขตที่มหาวิทยาลัยเชิญ แต่การเข้าอาคารขึ้นกับหน้าผู้ดูแลของแต่ละแห่ง', ['chula-claim-open-campus-limited-buildings', 'chula-claim-exterior-architecture']],
        ['ควรเริ่มพิพิธภัณฑ์ไหน?', 'เลือกจากความสนใจ เช่น ธรรมชาติวิทยา ประวัติมหาวิทยาลัย หรือเรือนไทย แล้วเปิดดูเวลาและวันหยุดของจุดนั้น', ['chula-claim-museum-constellation', 'chula-claim-natural-content', 'chula-claim-thai-house', 'chula-claim-memorial-hall']],
        ['ใช้ห้องสมุดได้ทุกแห่งไหม?', 'ไม่ได้ใช้กติกาเดียวกัน หอสมุดกลางมีกระบวนการผู้ใช้ภายนอก ส่วนห้องสมุดแพทย์ระบุข้อจำกัดอีกแบบ', ['chula-claim-venue-specific-libraries']],
        ['เส้นทางเหมาะกับรถเข็นหรือไม่?', 'แผนที่ระบุประตูระบบราง แต่ยังไม่มีการตรวจทางไร้ขั้นต่อเนื่องถึงอาคาร จึงต้องถามจุดหมายและเตรียมทางกลับ', ['chula-claim-gateways', 'chula-claim-open-campus-limited-buildings']],
      ],
      limitations: ['ไม่มีวงเดินหรือระยะเวลาเผยแพร่', 'เวลา วันหยุด นิทรรศการ และกติกาอาคารเปลี่ยนได้', 'ทางไร้ขั้นจากระบบรางถึงจุดหมายยังไม่ตรวจต่อเนื่อง'],
    },
    en: {
      scopeNote: 'This edition reads Chulalongkorn University (จุฬาลงกรณ์มหาวิทยาลัย) through museums, libraries, the Chula Thai House (เรือนไทยจุฬาลงกรณ์มหาวิทยาลัย), architecture and CU Centenary Park (อุทยาน 100 ปี จุฬาฯ) inside a reference boundary. It does not absorb every surrounding commercial area or treat every building as equally open.',
      truthStatement: 'Chula offers public learning choices, but an open campus does not open every door under one rule.',
      quickAnswer: 'Good for choosing one or two museums or learning spaces by interest and reopening the owner page; not a complete campus walk or a guaranteed step-free path.',
      goodFor: 'Readers interested in natural history, institutional memory, culture or a public pause who are willing to choose fewer, more relevant places.',
      lessIdealFor: 'Anyone expecting entry to every building, identical library rules or a continuous step-free path without checking the destination.',
      friction: 'Rules, hours, holidays, entrances and reservations vary by venue, while the path from rail to each building has not been checked continuously.',
      headline: 'One university, several kinds of door',
      pullLine: 'Choosing the public classroom that fits matters more than collecting building names.',
      chapters: [
        { kicker: 'Campus access is not every-building access', title: 'Start with the destination’s own rule', claimIds: ['chula-claim-gateways', 'chula-claim-open-campus-limited-buildings', 'chula-claim-venue-specific-libraries', 'chula-claim-booking-path'], respectNote: 'This is a place of study and work; give students, staff and service users the right of way.' },
        { kicker: 'Choose by curiosity', title: 'From natural history to institutional memory', claimIds: ['chula-claim-museum-constellation', 'chula-claim-natural-content', 'chula-claim-thai-house', 'chula-claim-memorial-hall', 'chula-claim-family-fit'], respectNote: 'Do not use classrooms, halls or learners as a photographic backdrop without permission.' },
        { kicker: 'Each venue changes separately', title: 'Hours and pauses live on different owner pages', claimIds: ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours', 'chula-claim-park-hours', 'chula-claim-public-learning-not-prestige', 'chula-claim-exterior-architecture'], respectNote: 'When entry is unavailable, an exterior visit can be a complete alternative.' },
      ],
      honestNote: 'Owner pages help choose venues and rules, but no walking line, visit duration or end-to-end step-free path is supplied.',
      aftertaste: 'The university feels smaller when you stop trying to collect it and more interesting when you carry one question into it.',
      noticing: [
        ['Libraries do not share one rule', 'Central Library and the medical library answer outside access differently.', ['chula-claim-venue-specific-libraries']],
        ['Museums occupy several zones', 'The university groups 16 venues, making content-based choice useful.', ['chula-claim-museum-constellation']],
        ['Hours belong to each venue', 'Museums and the park have different owner pages and can change separately.', ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours', 'chula-claim-park-hours']],
        ['An exterior can still teach', 'Architecture can be read without assuming indoor entry.', ['chula-claim-exterior-architecture']],
      ],
      respect: [
        ['Give learners and workers the flow', 'Do not stop at doors, ramps, stairs or main circulation lines.', ['chula-claim-open-campus-limited-buildings']],
        ['Ask before entering or photographing', 'Each building and library has its own rule.', ['chula-claim-venue-specific-libraries', 'chula-claim-booking-path']],
        ['Pause without displacing activity', 'Use the park or exterior space with university activity taking priority.', ['chula-claim-park-hours']],
      ],
      localSupport: [
        ['Your chosen museum', 'Reopen its owner page and spend time learning instead of racing through several places.', ['chula-claim-natural-hours', 'chula-claim-cu-museum-hours']],
        ['Libraries and learning spaces', 'Follow that venue’s outside-user or reservation process.', ['chula-claim-venue-specific-libraries', 'chula-claim-booking-path']],
        ['Building staff', 'Ask about rules, entrances and a mobility-appropriate alternative before entering.', ['chula-claim-open-campus-limited-buildings']],
      ],
      localEconomyNote: 'A considerate visit reduces work for others by choosing a destination, reading its rule and not treating the whole university as a tourist service.',
      faqs: [
        ['Can the public enter?', 'The university invites public walking and exterior viewing, while indoor entry follows each venue’s owner page.', ['chula-claim-open-campus-limited-buildings', 'chula-claim-exterior-architecture']],
        ['Which museum should I start with?', 'Choose by interest—natural history, university history or the Thai House—then reopen that venue’s hours and holidays.', ['chula-claim-museum-constellation', 'chula-claim-natural-content', 'chula-claim-thai-house', 'chula-claim-memorial-hall']],
        ['Can I use every library?', 'No single rule applies. Central Library has an outside-user process while the medical library states a different restriction.', ['chula-claim-venue-specific-libraries']],
        ['Is the campus route wheelchair-suitable?', 'The map names rail gateways, but no continuous step-free path to the buildings has been checked; ask the destination and keep a return option.', ['chula-claim-gateways', 'chula-claim-open-campus-limited-buildings']],
      ],
      limitations: ['No campus loop or duration is published.', 'Hours, holidays, exhibitions and building rules can change.', 'A continuous step-free path from rail to the destination has not been checked.'],
    },
  },
  [ids.pak]: {
    th: {
      scopeNote: 'หน้านี้อ่านปากคลองตลาดผ่านระบบตลาด งานรับส่ง ผู้ซื้อ และความต่างระหว่างวันปกติกับเทศกาลภายในขอบเขตอ้างอิง ไม่ใช้เส้นนี้แทนเขตตลาดตามกฎหมายหรือสิทธิ์ของผู้ค้า',
      truthStatement: 'ภาพดอกไม้สวยขึ้นเมื่อผู้อ่านมองเห็นงาน รถเข็น ท่ารับส่ง และการตัดสินใจของผู้ค้าที่ทำให้ภาพนั้นเกิดขึ้น',
      quickAnswer: 'เหมาะกับคนที่อยากเข้าใจตลาดในฐานะระบบงานและพร้อมหลบทางขนส่ง; ยังไม่เหมาะกับคนที่ต้องการวงเดินไร้ขั้น ร้านที่เปิดแน่ หรือสภาพเทศกาลเหมือนวันปกติ',
      goodFor: 'ผู้อ่านที่สนใจตลาดเมือง งานค้าส่ง การเปลี่ยนรูปแบบการขาย และอยากซื้ออย่างสุภาพโดยไม่กีดขวางงาน',
      lessIdealFor: 'ผู้ที่ต้องการพื้นแห้ง ทางโล่ง เวลาเปิดรายร้าน หรือเส้นทางไร้ขั้นต่อเนื่องโดยไม่ตรวจสภาพวันนั้น',
      friction: 'ตลาดมีหลายส่วน ผู้ขายต่างเวลา งานรับส่งเปลี่ยนแนวเดิน และทางจาก MRT ถึงตลาดยังไม่มีข้อมูลพื้นผิวตลอดช่วง',
      headline: 'ก่อนเห็นดอกไม้ ให้เห็นงานที่พามันมาถึง',
      pullLine: 'ปากคลองตลาดไม่ใช่ฉากหนึ่งภาพ แต่เป็นระบบที่เปลี่ยนตามสินค้า เวลา และคนทำงาน',
      chapters: [
        { kicker: 'ตลาดหลายส่วน', title: 'ชื่อเดียวครอบระบบที่ไม่ใช่อาคารเดียว', claimIds: ['pak-claim-three-markets', 'pak-claim-branch-logistics', 'pak-claim-exit4-route', 'pak-claim-office-hours-not-market'], respectNote: 'ใช้ข้อมูลทางเข้าเป็นการตั้งหลัก ไม่ใช่สิทธิ์เดินขวางงานหรือสัญญาสภาพทาง' },
        { kicker: 'เวลาเป็นของงาน', title: 'ตลอดวันไม่ได้แปลว่าทุกแผงพร้อมกัน', claimIds: ['pak-claim-pre-dawn-rhythm', 'pak-claim-seller-hours-vary', 'pak-claim-public-way-history'], respectNote: 'เมื่อรถเข็นและงานรับส่งเปลี่ยนแนว ให้ตัดจุดแวะและถอยก่อน' },
        { kicker: 'ตลาดเปลี่ยนตามสินค้าและวัน', title: 'ช่อเล็ก เทศกาล และเสียงผู้ค้าอยู่คนละขนาดข้อมูล', claimIds: ['pak-claim-retail-bouquets', 'pak-claim-purchase-survey', 'pak-claim-seasonal-shifts', 'pak-claim-crowd-not-sales', 'pak-claim-marigold-adaptation', 'pak-claim-work-before-photo'], respectNote: 'อย่าใช้ภาพคนแน่นหรือสินค้าสวยแทนรายได้ ความยินยอม หรือชีวิตของผู้ค้าทั้งตลาด' },
      ],
      honestNote: 'แหล่งที่เปิดอ่านช่วยแยกระบบตลาด วันเทศกาล และกลุ่มตัวอย่าง แต่ไม่บอกสถานะร้าน พื้น ทางข้าม หรือวงเดินในวันมา',
      aftertaste: 'ดอกไม้ไม่ได้หายจากเรื่อง เพียงแต่คนและงานที่พามันมาถึงกลับมาอยู่ข้างหน้า',
      noticing: [
        ['ตลาดไม่ใช่อาคารเดียว', 'สำนักงานเขตแยกอย่างน้อยสามส่วนที่มีชื่อของตนเอง', ['pak-claim-three-markets']],
        ['เวลาสำนักงานไม่ใช่เวลาตลาด', '08:30–16:30 เป็นเวลาติดต่อสำนักงานองค์การตลาด', ['pak-claim-office-hours-not-market']],
        ['คนแน่นไม่เท่ากับขายดี', 'รายงานปี 2569 บันทึกความต่างนี้จากผู้ค้าที่ให้ข้อมูล', ['pak-claim-crowd-not-sales']],
        ['เทศกาลเป็นอีกสภาพหนึ่ง', 'รายงานวาเลนไทน์สองปีบอกวันเฉพาะ ไม่ใช่วันปกติหรือราคาปัจจุบัน', ['pak-claim-seasonal-shifts']],
      ],
      respect: [
        ['งานมาก่อนภาพ', 'ยืนพ้นรถเข็น มัดสินค้า ท่ารับส่ง และประตู', ['pak-claim-branch-logistics', 'pak-claim-work-before-photo']],
        ['ถามก่อนถ่ายใกล้', 'โดยเฉพาะใบหน้า ธุรกรรม และขั้นตอนทำงาน', ['pak-claim-work-before-photo']],
        ['ซื้อจากของที่มีจริง', 'ไม่ใช้รายงานเทศกาลหรือบทความเก่าแทนราคาและสินค้าในวันนั้น', ['pak-claim-seasonal-shifts', 'pak-claim-seller-hours-vary']],
      ],
      localSupport: [
        ['ผู้ค้าตลาดแต่ละส่วน', 'ถามราคาและสินค้าโดยตรง แล้วรับคำตอบว่าไม่มีหรือไม่สะดวกได้', ['pak-claim-three-markets', 'pak-claim-seller-hours-vary']],
        ['คนทำงานรับส่ง', 'ให้ทางก่อนและไม่ขอให้หยุดงานเพื่อภาพ', ['pak-claim-branch-logistics', 'pak-claim-work-before-photo']],
        ['ร้านช่อเล็ก', 'มองเป็นรูปแบบหนึ่งในงานศึกษาขนาดเล็ก ไม่ใช่ตัวแทนทั้งตลาด', ['pak-claim-retail-bouquets']],
      ],
      localEconomyNote: 'จำนวนคนในภาพไม่บอกผลทางเศรษฐกิจของตลาด วิธีสนับสนุนที่ตรงไปตรงมาคือซื้ออย่างสุภาพและฟังผู้ค้าตรงหน้า',
      faqs: [
        ['ปากคลองตลาดเปิดตลอดวันไหม?', 'ระบบตลาดมีกิจกรรมตลอดวันตามแหล่งที่ใช้ แต่ผู้ขายแต่ละแผงไม่จำเป็นต้องเปิดพร้อมกัน', ['pak-claim-pre-dawn-rhythm', 'pak-claim-seller-hours-vary']],
        ['มา MRT ทางไหน?', 'BEM และ รฟม. ระบุสนามไชยทางออก 4 โดย BEM อธิบายระยะราว 250 เมตร แต่พื้น ทางข้าม และทางไร้ขั้นตลอดช่วงยังไม่อยู่ในข้อมูลนั้น', ['pak-claim-exit4-route']],
        ['ช่วงเทศกาลเหมือนวันปกติไหม?', 'ไม่ควรสมมติ รายงานที่ใช้บันทึกสินค้า ราคา และคนในวันเฉพาะเท่านั้น', ['pak-claim-seasonal-shifts']],
        ['เวลา 08:30–16:30 คือเวลาปิดตลาดหรือไม่?', 'ไม่ใช่ เป็นเวลาสำนักงานองค์การตลาดบนหน้าติดต่อ', ['pak-claim-office-hours-not-market']],
      ],
      limitations: ['ไม่มีวงเดินหรือระยะเวลาเผยแพร่', 'เวลา สินค้า ราคา และแนวงานเปลี่ยนตามผู้ขายและวัน', 'พื้น ทางข้าม ทางไร้ขั้น และทางกลับยังไม่สำรวจต่อเนื่อง'],
    },
    en: {
      scopeNote: 'This edition reads Pak Khlong Talat (ปากคลองตลาด) through its market system, receiving work, buyers and the difference between ordinary and festival days inside a reference boundary. The line is not a legal market limit or a claim over traders’ space.',
      truthStatement: 'The flowers become more meaningful when carts, receiving points and traders’ decisions are visible as the work that brings them here.',
      quickAnswer: 'Good for readers who want to understand a working market and can yield to logistics; poor for anyone needing a continuous step-free loop, guaranteed sellers or a festival atmosphere on an ordinary day.',
      goodFor: 'Readers interested in urban markets, wholesale work and changing sales forms who want to buy without obstructing work.',
      lessIdealFor: 'Anyone requiring a dry surface, clear passage, seller-specific hours or a continuous step-free route without checking the day.',
      friction: 'The market has several parts, sellers keep different times, receiving work changes movement and the MRT-to-market surface is not described end to end.',
      headline: 'Before the flowers, notice the work that brought them here',
      pullLine: 'Pak Khlong Talat is not one photographic scene but a system that changes with products, time and labour.',
      chapters: [
        { kicker: 'Several market parts', title: 'One name covers more than one building', claimIds: ['pak-claim-three-markets', 'pak-claim-branch-logistics', 'pak-claim-exit4-route', 'pak-claim-office-hours-not-market'], respectNote: 'Use arrival information to orient yourself, not as permission to block work or a promise about the surface.' },
        { kicker: 'Work owns the clock', title: 'Round the clock does not mean every stall at once', claimIds: ['pak-claim-pre-dawn-rhythm', 'pak-claim-seller-hours-vary', 'pak-claim-public-way-history'], respectNote: 'When carts and receiving work change the path, shorten the visit and step away.' },
        { kicker: 'Products and dates change the market', title: 'Small bouquets, festival calendars and trader voices reveal different layers of the market', claimIds: ['pak-claim-retail-bouquets', 'pak-claim-purchase-survey', 'pak-claim-seasonal-shifts', 'pak-claim-crowd-not-sales', 'pak-claim-marigold-adaptation', 'pak-claim-work-before-photo'], respectNote: 'Do not use a crowd or attractive products as a proxy for income, consent or every trader’s life.' },
      ],
      honestNote: 'The opened sources separate the market system, festival dates and study samples, but not today’s sellers, surfaces, crossings or walking loop.',
      aftertaste: 'Flowers remain in the story, but the people and work that bring them here return to the foreground.',
      noticing: [
        ['The market is not one building', 'The district office separates at least three named parts.', ['pak-claim-three-markets']],
        ['Office hours are not market hours', '08:30–16:30 belongs to the Market Organization contact office.', ['pak-claim-office-hours-not-market']],
        ['A crowd is not sales', 'A 2026 report records this difference for its interviewed traders.', ['pak-claim-crowd-not-sales']],
        ['A festival is another condition', 'Valentine reports from two years describe specific dates, not an ordinary day or current prices.', ['pak-claim-seasonal-shifts']],
      ],
      respect: [
        ['Work before photographs', 'Stand clear of carts, bundles, receiving points and doors.', ['pak-claim-branch-logistics', 'pak-claim-work-before-photo']],
        ['Ask before close photography', 'Especially around faces, transactions and work processes.', ['pak-claim-work-before-photo']],
        ['Buy what exists today', 'Do not use a festival report or old article as today’s product and price list.', ['pak-claim-seasonal-shifts', 'pak-claim-seller-hours-vary']],
      ],
      localSupport: [
        ['Traders in each market part', 'Ask about price and stock directly, and accept “not available” or “not convenient”.', ['pak-claim-three-markets', 'pak-claim-seller-hours-vary']],
        ['Receiving workers', 'Yield the path and do not ask work to stop for a photograph.', ['pak-claim-branch-logistics', 'pak-claim-work-before-photo']],
        ['Small-bouquet sellers', 'Treat them as one pattern in a small study, not the whole market.', ['pak-claim-retail-bouquets']],
      ],
      localEconomyNote: 'A visible crowd does not describe market outcomes; the most direct support is a respectful purchase and attention to the trader in front of you.',
      faqs: [
        ['Is Pak Khlong Talat open all day?', 'Sources describe round-the-clock market activity, but individual sellers do not necessarily open together.', ['pak-claim-pre-dawn-rhythm', 'pak-claim-seller-hours-vary']],
        ['Which MRT exit should I use?', 'BEM and MRTA list Sanam Chai Exit 4; BEM describes about 250 metres, but that information does not cover the full surface, crossings or step-free continuity.', ['pak-claim-exit4-route']],
        ['Is a festival day like an ordinary day?', 'Do not assume so. The reports cover products, prices and crowds on specific dates.', ['pak-claim-seasonal-shifts']],
        ['Does 08:30–16:30 mean the market closes then?', 'No. It is the contact-office schedule on the Market Organization page.', ['pak-claim-office-hours-not-market']],
      ],
      limitations: ['No walking loop or duration is published.', 'Hours, stock, prices and work paths vary by seller and date.', 'Surfaces, crossings, step-free continuity and return have not been checked.'],
    },
  },
})

const evidenceFor = (claimIds, claimById) => ({
  claimIds: unique(claimIds),
  sourceIds: unique(claimIds.flatMap((claimId) => (claimById.get(claimId)?.support || []).map((row) => row.sourceId))),
})

const bindingMaps = (bindings, status) => ({
  claimRefs: Object.fromEntries(Object.entries(bindings).map(([field, value]) => [field, value.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(bindings).map(([field, value]) => [field, value.sourceIds])),
  evidenceStatus: Object.fromEntries(Object.keys(bindings).map((field) => [field, status])),
})

const buildModules = ({ localeId, language, mappedClaims }) => {
  const reader = readers[localeId][language]
  const claimById = new Map(mappedClaims.map((row) => [row.claimId, row]))
  const allIds = mappedClaims.map((row) => row.claimId)
  const textFor = (claimId) => language === 'en' ? claimEn[localeId][claimId] : claimById.get(claimId).publicWording
  const chapters = reader.chapters.map((chapter, index) => ({
    chapterId: `${localeId.slice(0, 4)}-scene-${index + 1}`,
    kicker: chapter.kicker,
    title: chapter.title,
    body: chapter.claimIds.map(textFor).join(' '),
    ...evidenceFor(chapter.claimIds, claimById),
    respectNote: chapter.respectNote,
  }))
  const openingParagraphs = reader.chapters.map((chapter) => {
    const claimIds = chapter.claimIds.slice(0, 2)
    return {
      text: claimIds.map(textFor).join(' '),
      ...evidenceFor(claimIds, claimById),
    }
  })
  const scopeBound = evidenceFor([allIds[0], allIds.at(-1)], claimById)
  const truthBound = evidenceFor([allIds[0], allIds[1]], claimById)
  const quickBound = evidenceFor([allIds[2], allIds[3], allIds[4]], claimById)
  const goodBound = evidenceFor([allIds[0], allIds[Math.floor(allIds.length / 2)], allIds.at(-1)], claimById)
  const frictionBound = evidenceFor([allIds[2], allIds[3], allIds[4]], claimById)
  const tuple = ([title, detail, claimIds], kind, index) => ({
    [`${kind}Id`]: `${localeId.slice(0, 4)}-${kind}-${index + 1}`,
    title,
    ...(kind === 'respect' ? { note: detail, guidanceStatus: 'editorial_guidance_from_bound_context' } : { detail, evidenceStatus: 'editorial_synthesis_from_bound_claims' }),
    ...evidenceFor(claimIds, claimById),
  })
  return {
    evidenceBindingContractVersion: 'citywiki-reader-decision-evidence-binding-v1',
    scopeNote: reader.scopeNote,
    ...bindingMaps({ scopeNote: scopeBound }, 'editorial_scope_from_bound_claims'),
    identity: {
      truthStatement: reader.truthStatement,
      quickAnswer: reader.quickAnswer,
      ...bindingMaps({ truthStatement: truthBound, quickAnswer: quickBound }, 'editorial_synthesis_from_bound_claims'),
    },
    decision: {
      goodFor: reader.goodFor,
      lessIdealFor: reader.lessIdealFor,
      recommendedDuration: null,
      mainFriction: reader.friction,
      ...bindingMaps({ goodFor: goodBound, lessIdealFor: frictionBound, mainFriction: frictionBound }, 'editorial_allowance_from_supported_scope_not_field_timed'),
    },
    story: {
      headline: reader.headline,
      pullLine: reader.pullLine,
      paragraphs: openingParagraphs,
      chapters,
      honestNote: reader.honestNote,
      aftertaste: reader.aftertaste,
      ...bindingMaps({ headline: truthBound, pullLine: goodBound, honestNote: frictionBound, aftertaste: scopeBound }, 'editorial_synthesis_from_bound_claims'),
    },
    routeDraft: {
      routeWithheld: true,
      title: language === 'en' ? 'No route until the whole approach and return are checked' : 'ยังไม่มีเส้นทางจนกว่าจะตรวจทางเข้าและทางกลับตลอดช่วง',
      mapNote: language === 'en' ? 'Source-linked places are not a walking line.' : 'จุดที่มีข้อมูลไม่ใช่เส้นเดิน',
      arrival: language === 'en' ? 'Choose one governed destination and reopen its current information.' : 'เลือกหนึ่งจุดที่มีผู้ดูแลและเปิดดูข้อมูลปัจจุบันของจุดนั้น',
      timing: language === 'en' ? 'No duration is stated before access and return are known.' : 'ไม่กำหนดเวลาจนกว่าจะรู้ทางเข้าและทางกลับ',
      friction: reader.friction,
      stops: [],
      steps: [],
      ...bindingMaps({ title: frictionBound, mapNote: scopeBound, arrival: quickBound, timing: frictionBound, friction: frictionBound }, 'withheld'),
    },
    noticingDraft: reader.noticing.map((row, index) => tuple(row, 'noticing', index)),
    comfortRespectDraft: { items: reader.respect.map((row, index) => tuple(row, 'respect', index)) },
    localSupportDraft: {
      items: reader.localSupport.map(([name, note, claimIds]) => ({ name, note, ...evidenceFor(claimIds, claimById) })),
      localEconomyNote: reader.localEconomyNote,
      ...bindingMaps({ localEconomyNote: goodBound }, 'editorial_synthesis_from_bound_claims'),
    },
    faqDrafts: reader.faqs.map(([q, a, claimIds]) => ({ q, a, ...evidenceFor(claimIds, claimById) })),
  }
}

export function buildACoreBody({ localeId, mappedClaims }) {
  if (!localeIdSet.has(localeId)) return null
  const expected = Object.keys(claimTh[localeId]).sort()
  const actual = mappedClaims.map((row) => row.claimId).sort()
  if (JSON.stringify(expected) !== JSON.stringify(actual)) throw new Error(`${localeId}: Wave A public claim parity mismatch`)
  const thai = readers[localeId].th
  const english = readers[localeId].en
  return {
    kind: 'source_limited_planning_draft',
    supportedModules: buildModules({ localeId, language: 'th', mappedClaims }),
    limitationsTh: thai.limitations,
    localizedContent: {
      en: {
        schemaVersion: 'citywiki-reader-localization-v1',
        language: 'en',
        claimTranslations: mappedClaims.map((row) => ({ claimId: row.claimId, text: claimEn[localeId][row.claimId], sourceIds: unique(row.support.map((support) => support.sourceId)) })),
        supportedModules: buildModules({ localeId, language: 'en', mappedClaims }),
        limitations: english.limitations,
      },
    },
  }
}

export function localizeACoreSourceNote({ localeId, sourceId, fallback }) {
  const row = sourceNotes[localeId]?.[sourceId]
  return row ? { th: row[0], en: row[1] } : fallback
}

export function buildACoreQuality(localeId) {
  const rows = {
    [ids.sao]: ['source_limited_story_route_withheld', ['มีแกนมรดก–ศรัทธา–ตลาด–บ้านที่ผูกกับแหล่งคนละกลุ่ม', 'แยกทางออกที่ชี้ปลายทางออกจากทางออกที่มีลิฟต์', 'ไม่วางพิพิธภัณฑ์เมืองเป็นจุดเข้าชม'], 'ยังไม่มีการสำรวจทางข้าม พื้นผิว จุดพัก และทางกลับต่อเนื่อง', 'สำรวจจากสถานีถึงหนึ่งจุดและทางกลับร่วมกับผู้ใช้ที่มีข้อจำกัดการเคลื่อนไหว'],
    [ids.chula]: ['source_limited_learning_guide_route_withheld', ['แยกการเดินในมหาวิทยาลัยออกจากสิทธิ์เข้าอาคาร', 'เทียบกติกาห้องสมุดและหน้าผู้ดูแลทีละแห่ง', 'เลือกพื้นที่เรียนรู้ตามความสนใจแทนการเก็บทุกจุด'], 'ทางไร้ขั้น กติกาอาคาร และการเปลี่ยนแปลงวันใช้งานยังไม่ตรวจต่อเนื่อง', 'ตรวจหนึ่งจุดหมายตั้งแต่ระบบราง ทางเข้า การใช้อาคาร และทางกลับ'],
    [ids.pak]: ['source_limited_working_market_story_route_withheld', ['เริ่มจากระบบงานและโลจิสติกส์ก่อนภาพดอกไม้', 'รักษาขนาดกลุ่มตัวอย่างและวันที่ของข่าวเทศกาล', 'แยกเวลาสำนักงานออกจากกิจกรรมตลาด'], 'พื้น ทางข้าม แนวรถเข็น สถานะผู้ขาย และทางกลับยังเปลี่ยนตามวัน', 'สำรวจช่วงใช้งานจริงโดยให้คนทำงานนำทางและมีทางถอย'],
  }
  const [assessment, strengthsTh, descriptionTh, neededEvidenceTh] = rows[localeId]
  return {
    assessment,
    confidence: 'medium',
    strengthsTh,
    gaps: [{ code: 'continuous_reader_path', severity: 'high', status: 'open', descriptionTh, neededEvidenceTh }],
    nextActionsTh: ['ตรวจหนึ่งจุดหมายและทางกลับก่อนสร้างเส้น', 'ให้ผู้ใช้พื้นที่หรือผู้ดูแลทบทวนภาษาที่กระทบงาน ศรัทธา และสิทธิ์การเข้าถึง'],
    indexedPublicationBlocked: true,
  }
}

export function remediateACoreSpec({ spec, geometryDiscovery, makeReceiptBundle, standardPlatformReceipts, platformReceipt }) {
  if (!localeIdSet.has(spec.locale.id)) return spec
  const output = structuredClone(spec)
  output.sources = output.sources.map((row) => ({ ...row, receiptOrigin: 'saved_canonical_opening_2026-08-09' }))
  output.claims = output.claims.map((row) => claimTh[output.locale.id][row.claimId]
    ? { ...row, atomicClaim: claimTh[output.locale.id][row.claimId], publicWording: claimTh[output.locale.id][row.claimId] }
    : row)
  const claimsForSources = (sourceIds, fallbackIndex = 0) => {
    const sourceSet = new Set(sourceIds || [])
    const matched = output.claims
      .filter((claim) => (claim.support || []).some((support) => sourceSet.has(support.sourceId)))
      .map((claim) => claim.claimId)
    return matched.length ? matched : [output.claims[fallbackIndex % output.claims.length].claimId]
  }
  output.prewriting.storySpines = (output.prewriting.storySpines || []).map((row, index) => ({
    ...row,
    supportingClaimIds: claimsForSources(row.sourceIds, index),
  }))
  output.prewriting.hookTrials = (output.prewriting.hookTrials || []).map((row, index) => ({
    ...row,
    status: index === 0 ? 'selected_evidence_bound' : String(row.status || 'retained').replace(/^selected/iu, 'retained'),
    supportingClaimIds: claimsForSources(row.sourceIds, index),
    decisionRationale: row.decisionRationale || (index === 0
      ? 'Selected because it opens the locale-specific tension without promising a route or present operation.'
      : `Retained as trial ${index + 1}; its evidence supports a narrower angle than the selected opening.`),
  }))
  output.candidates = output.candidates.map((row) => ({ ...row, selectedAnchor: false, publishable: false, experiencePrimitive: row.evidenceStatus === 'supported' }))
  output.prewriting.routeSpine = {
    ...(output.prewriting.routeSpine || {}),
    routeWithheld: true,
    selectedCandidateIds: [],
    arrivalLogic: 'not_published_until_current_thresholds_are_checked',
    returnLogic: 'not_published_until_end_to_end_return_is_checked',
    mainFriction: 'current entrances, crossings, surfaces and return are not evidenced end to end',
  }
  output.media = []
  output.mediaNote = 'No public image is selected; rights alone cannot replace current location, privacy, dignity and story-fit review.'
  output.mediaSelectionReview = mediaSelectionReviews[output.locale.id]
  const geometryRows = [
    ...(geometryDiscovery.containedCandidates || []),
    ...(geometryDiscovery.nearEdgeSpillovers || []),
  ].sort((left, right) => Number(right.discoveryPriorityScore || 0) - Number(left.discoveryPriorityScore || 0)).slice(0, 12)
  const geometryReceipt = platformReceipt({
    label: `${output.locale.nameTh} exact geometry ring POI discovery`,
    platform: 'OpenStreetMap / Overpass',
    channel: 'map_platform',
    accessOutcome: 'opened_results',
    results: geometryRows.map((row) => ({
      url: row.provenance.elementUrl,
      disposition: 'rejected_unverifiable_claim',
      rejectionReason: `${row.displayName || row.candidateId} (${row.spatial.containmentRelation}) supplied search words only; map presence cannot establish identity, history, operation, access, boundary or consensus.`,
      candidateIds: [],
      claimIds: [],
      receiptOrigin: 'geometry_ring_poi_discovery_2026-08-10',
    })),
    outcome: `Opened ${geometryRows.length} geometry-ring POI records; names, categories, operators and addresses remain discovery leads only, with zero claim, source, route or boundary promotion.`,
    roundId: 'R3',
  })
  const platformReceipts = standardPlatformReceipts(`${output.locale.nameTh} ${output.locale.nameEn}`, {
    google: 'Discovery only; no review, hour, entrance, route, identity or boundary statement was promoted.',
    wongnai: 'Review discovery did not govern present operation or whole-place meaning.',
    michelin: 'Editorial discovery did not establish present operation, route or consensus.',
    facebook: 'Dynamic or login-limited material was not promoted without an opened canonical source.',
    instagram: 'Visual discovery was not factual support.',
    tiktok: 'Dynamic video discovery was not factual support.',
    youtube: 'Video discovery did not replace an authority page or field observation.',
  })
  Object.assign(output, makeReceiptBundle({ localeId: output.locale.id, sources: output.sources, candidates: output.candidates, claims: output.claims, receipts: [...platformReceipts, geometryReceipt] }))
  output.documentedDowngrades = unique([...(output.documentedDowngrades || []), 'zero route anchors', 'zero published route', 'zero duration', 'zero itinerary CTA', 'zero hero', 'geometry POIs retained as discovery-only search leads'])
  output.unresolvedGaps = unique([...(output.unresolvedGaps || []), 'independent exact reader review'])
  output.saturationReason = 'Exact saved source openings and named-platform outcomes are represented at result level, but saturation is not claimed; current physical conditions, owner responses and field questions remain unresolved.'
  return output
}
