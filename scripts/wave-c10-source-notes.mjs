// Reader-facing source notes for Wave C10. Research-ledger support arrays stay
// unchanged; only the public projection receives these concise TH/EN labels.

const notes = Object.freeze({
  'e4a1b501-c96d-4bf1-9cd6-1d60b81c7eb4': {
    'rgn-src-publicspace': ['สวนเชื่อมถนนสองด้านและมีกติกาพื้นที่ถ่ายทำ', 'Park links two street edges and has filming-area rules'],
    'rgn-src-greener': ['ตัวตนสวนและเวลาเปิดที่กรุงเทพมหานครระบุในหน้าปัจจุบัน', 'Park identity and current city-listed opening hours'],
    'rgn-src-event-prep': ['วันที่จัดงานและหัวข้อการเตรียมงาน', 'Event dates and planning topics'],
    'rgn-src-chula-thesis': ['การศึกษาการใช้สวนและคำถามเรื่องอสังหาริมทรัพย์รอบสวนภายในกลุ่มตัวอย่าง', 'Sample-bounded study of park use and surrounding-property questions'],
    'rgn-src-wiego': ['ความสัมพันธ์เชิงนโยบายระหว่างผู้ค้าริมทางกับการใช้ทางร่วมกัน', 'Policy framing of street vending and shared passage'],
    'rgn-src-bts': ['บริบทสถานีอนุสาวรีย์ชัยสมรภูมิ ไม่ใช่ทางถึงประตูสวน', 'Victory Monument station context, not a route to a park gate'],
  },
  '8f734935-c733-45b7-98c5-821f02cb059c': {
    'raj-src-bma-map': ['ชื่อถนนราชมนตรีบนแผนที่ทางการ', 'Ratchamontri Road name on an official map'],
    'raj-src-canal': ['คลองราชมนตรีและบริบทท้องถิ่นหลายแห่งที่มีชื่อแยกกัน', 'Khlong Ratchamontri and several separately named local contexts'],
    'raj-src-project': ['โครงการปัจจุบันหนึ่งแนวที่ใช้ชื่อถนนราชมนตรี', 'One current project using the Ratchamontri Road name'],
    'raj-src-railing': ['การติดตั้งราวริมคลองหนึ่งจุดตามวันที่และการใช้ชื่อพื้นที่', 'One dated canal-side railing intervention and local name use'],
    'raj-src-mwa': ['ความสัมพันธ์ของแนวถนนกับคลองในประกาศบริการตามวันที่', 'One dated water-service notice linking the road corridor and canal'],
  },
  'a15f763a-1b41-411a-83c6-fafd2e485d33': {
    'lat-src-dit': ['ตลาดน้ำคลองลัดมะยมในฐานะตลาดที่มีชื่อเฉพาะ', 'Khlong Lat Mayom Floating Market as a distinct named market'],
    'lat-src-sac': ['ชุมชน คลอง และตลาดที่เกี่ยวข้องกันแต่เป็นคนละหน่วย', 'Community, canal and market as related but distinct place types'],
    'lat-src-nrct': ['งานศึกษากระบวนการชุมชนภายในกลุ่มตัวอย่างขนาดเล็ก', 'Small-sample study of a community process'],
    'lat-src-tat': ['ตลาดน้ำในฐานะจุดหมายตามเอกสารท่องเที่ยว', 'Floating market as a tourism referent'],
    'lat-src-bma-monitor': ['การใช้ชื่อชุมชนและตลาดแยกกันในระเบียนกรุงเทพมหานคร', 'Separate community and market name use in a Bangkok record'],
  },
  '72f4cc35-4296-467b-9bee-f48df4f886f3': {
    'wac-src-plan': ['การใช้ชื่อวชิรธรรมสาธิตกับถนนในแผนทางการ', 'Wachira Dhammasatit used as a road name in an official plan'],
    'wac-src-library': ['การใช้ชื่อวชิรธรรมสาธิตในที่อยู่ของสถาบัน', 'Wachira Dhammasatit in an institutional address'],
    'wac-src-onab': ['วัดในฐานะสถาบันที่มีชื่อและผู้ดูแลแยกต่างหาก', 'Temple as a separately named institutional referent'],
    'wac-src-temple-project': ['กิจกรรมตามวันที่ซึ่งใช้ชื่อวัดเป็นจุดอ้างอิง', 'Dated activity using the temple as its referent'],
    'wac-src-procurement': ['การใช้ชื่อถนนกับงานปรับปรุงซอยแยกในระเบียนปัจจุบัน', 'Current works record reusing the road name for branch sois'],
    'wac-src-market-monitor': ['การใช้ชื่อถนนในที่อยู่ตลาดหลายแห่งที่แยกจากกัน', 'Road name appearing across separate market addresses'],
  },
  '71432a68-7978-4d55-9306-049d6109276e': {
    'sl9-src-mrta': ['ทางออก 1 เชื่อมสถานีกับซีคอนสแควร์ ไม่ใช่ประตูสวน', 'Exit 1 connects the station to Seacon Square, not a park gate'],
    'sl9-src-greener': ['ตัวตนสวน เวลาเปิด และองค์ประกอบพืชกับน้ำตามหน้ากรุงเทพมหานคร', 'Park identity, listed hours, and owner-described plant and water features'],
    'sl9-src-nongbon': ['ศูนย์กีฬาทางน้ำบึงหนองบอนในฐานะสถานที่แยก', 'Bueng Nong Bon Water Sports Center as a separate facility'],
    'sl9-src-learning': ['สวนในฐานะพื้นที่เรียนรู้และกิจกรรมสาธารณะ', 'Park as a public learning and activity place'],
  },
})

export function localizeC10SourceNote({ localeId, sourceId }) {
  const row = notes[localeId]?.[sourceId]
  return row ? { th: row[0], en: row[1] } : null
}
