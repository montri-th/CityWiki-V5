import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildB1CoreBody,
  buildB1CoreQuality,
  localizeB1CoreSourceNote,
  waveB1CoreLocaleIds,
} from './wave-b1-core-remediation.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const generatedAt = '2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const researchRoot = path.join(releaseRoot, 'research')
const localesRoot = path.join(releaseRoot, 'locales')

const ids = {
  kadi: 'e2ec0203-c151-4807-9b76-8d14118b4ccd',
  kta: 'b17d05e7-dc90-4d19-8764-66d667308ae4',
  bma2: 'a61a6aad-4356-429b-b88f-f3df5b498a6f',
  talat: '5ddd1186-4a1f-4fa9-bbc3-3dbcbfcb87d7',
}

const purpose = {
  productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
  primaryAudienceTh: [],
  visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
  editorialPrinciplesTh: [
    'เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง',
    'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ',
    'ข้อเท็จจริงที่เปลี่ยนแผนต้องย้อนกลับไปหาแหล่งที่เปิดตรวจแล้วได้',
    'ขอบเขตใช้กำกับเรื่องและจุดแวะ ไม่ใช้แทนเขตปกครองหรือความเห็นร่วมของชุมชน',
    'ให้ความสำคัญกับคนทำงาน ผู้ใช้พื้นที่ และผู้ประกอบพิธีก่อนความสะดวกของผู้มาเยือน',
  ],
}

const statusFor = (outputType) => ({
  outputType,
  rendererVariant: outputType === 'source_limited_planning_draft' ? 'source_limited' : outputType.replace(/_pack$/, ''),
  editorialReadiness: outputType === 'source_limited_planning_draft' ? 'source_limited' : 'resolution_only',
  sourcePageReady: true,
  sourceStoryReady: outputType === 'source_limited_planning_draft',
  sourcePublicReady: false,
  workpackStage: 'adaptive_public_projection',
  activationStatus: 'not_active',
  publicationAuthorized: false,
  indexPolicy: 'noindex',
  promotionRequired: true,
})

const quality = (assessment, strengthsTh, gaps, nextActionsTh) => ({
  assessment,
  confidence: 'medium',
  strengthsTh,
  gaps,
  nextActionsTh,
  indexedPublicationBlocked: true,
})

const specs = {}

specs[ids.kadi] = {
  locale: { rank: 41, slug: 'kadi-chine', name: { th: 'กะดีจีน', en: 'Kadi Chine' } },
  outputType: 'source_limited_planning_draft',
  primaryAudienceTh: [
    'นักเดินทางอิสระที่อยากเข้าใจความสัมพันธ์ของบ้าน ความเชื่อ อาหาร และทางเดิน มากกว่าตามเก็บศาสนสถาน',
    'คนไทยที่มีเวลาครึ่งวันและต้องการแผนไม่ใช้รถซึ่งบอกข้อจำกัดของพื้นผิว จุดพัก และพิธีอย่างตรงไปตรงมา',
  ],
  mappedClaimIds: ['kadi-claim-faith-constellation', 'kadi-claim-name-hypotheses', 'kadi-claim-museum-house', 'kadi-claim-museum-hours', 'kadi-claim-tat-arrival', 'kadi-claim-path-friction', 'kadi-claim-rest-seating', 'kadi-claim-bridge-agency', 'kadi-claim-participation', 'kadi-claim-wat-kalaya-1825', 'kadi-claim-food-route-study', 'kadi-claim-wat-prayoon-award'],
  routeCandidateIds: ['kadi-cand-community-core', 'kadi-cand-museum', 'kadi-cand-santa-cruz', 'kadi-cand-kian-an-keng', 'kadi-cand-riverwalk', 'kadi-cand-wat-kalayanamit'],
  body: {
    kind: 'source_limited_planning_draft',
    supportedModules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้ใช้กำกับเรื่องและจุดแวะรอบกะดีจีน ไม่ใช่เขตปกครอง เขตที่ดิน หรือข้อสรุปแทนคนในชุมชน',
      identity: {
        truthStatement: 'กะดีจีนคือชุมชนริมแม่น้ำที่บ้าน ศาสนสถาน อาหาร และทางเดินอยู่ใกล้กันมาก—แต่ความใกล้ไม่ทำให้ทุกพื้นที่เป็นของผู้มาเยือนหรือเหมาะกับทุกคน',
        quickAnswer: 'เหมาะกับการเดินช้า 2–3 ชั่วโมง เริ่มจากบ้านเล่าเรื่อง แล้วอ่านศรัทธาหลายแบบผ่านทางสาธารณะ; หากต้องการเส้นทางไร้อุปสรรคที่รับรองตลอดช่วง หรืออยากเข้าอาคารทุกแห่งตามเวลาแน่นอน ควรเลือกแผนสั้นและตรวจแต่ละจุดก่อนมา',
        sourceIds: ['kadi-src-sac-community', 'kadi-src-museum-owner', 'kadi-src-sarasatr-access'],
      },
      decision: {
        goodFor: 'เหมาะกับคนที่ยอมเดินน้อยจุดแต่สังเกตความสัมพันธ์ระหว่างบ้านที่เล่าเรื่อง โบสถ์ วัด ศาลเจ้า อาหาร และทางริมน้ำ พร้อมให้การประกอบพิธีและชีวิตประจำวันมาก่อนภาพถ่าย',
        lessIdealFor: 'ไม่เหมาะกับคนที่ต้องการลิสต์ร้านรับรองว่าเปิดครบ ต้องการเข้าอาคารศาสนาทุกแห่ง หรือจำเป็นต้องมีเส้นทางไร้ขั้นที่ตรวจแล้วตั้งแต่ต้นจนจบ',
        recommendedDuration: 'เผื่อ 2–3 ชั่วโมงสำหรับวงสั้น และยอมตัดจุดเมื่อพื้นผิว ความร้อน พิธี หรือการข้ามเรือไม่เหมาะในวันนั้น',
        mainFriction: 'ทางบางช่วงแคบหรือขรุขระ มีสิ่งกีดขวางและจุดพักจำกัด; เวลาเปิด เรือ และการเข้าอาคารเปลี่ยนได้ ส่วนบ้านและศาสนสถานยังมีผู้ใช้จริง',
      },
      story: {
        headline: 'ระยะใกล้ที่ต้องรู้จักถอย',
        pullLine: 'บ้านหนึ่งหลังช่วยเปิดเรื่อง ศรัทธาหลายแบบช่วยขยายพื้นที่ และทางริมน้ำเตือนว่าความสะดวกของคนนอกไม่ใช่มาตรวัดเดียว',
        paragraphs: [
          'ที่กะดีจีน ระยะไม่กี่ช่วงทางพาคุณจากพิพิธภัณฑ์ซึ่งเติบโตจากบ้านของครอบครัว ไปถึงซางตาครู้ส ศาลเจ้าเกียนอันเกง วัดกัลยาณมิตร และทางริมน้ำ ความใกล้นี้น่าตื่นตา แต่ไม่ควรถูกย่อเป็นคำว่า “สามศาสนาในภาพเดียว” เพราะแต่ละแห่งยังมีคนสักการะ ทำงาน กลับบ้าน และดูแลพื้นที่ในจังหวะของตนเอง จุดเริ่มที่ดีจึงไม่ใช่การรีบเก็บชื่อสถานที่ แต่คือการเรียนรู้ว่าควรหยุดตรงไหนและเมื่อใดควรถอย',
          'พิพิธภัณฑ์บ้านกุฎีจีนทำหน้าที่เหมือนกุญแจ: มันเริ่มเรื่องไทย–โปรตุเกสจากบ้าน ไม่ได้วางประวัติศาสตร์ไว้แยกจากชุมชน จากนั้นวงเดินสั้นค่อยพาคุณอ่านภูมิทัศน์ความเชื่อที่มีวัด โบสถ์ ศาลเจ้า และชุมชนมุสลิมอยู่ในบริบทกว้างเดียวกัน โดยไม่สรุปแทนว่าทุกคนคิดเหมือนกันหรือความสัมพันธ์ทุกช่วงเวลาราบรื่นเสมอ',
          'แผนนี้เหมาะกับคนที่รับได้ว่าระยะสั้นบนแผนที่อาจใช้แรงมากกว่าที่คาด งานศึกษาผู้สูงอายุบันทึกทางแคบ พื้นผิวบางช่วง จุดพักที่ไม่พอ และการหลีกเลี่ยงสะพานซึ่งผู้มาเยือนใช้มาก ถ้าการเข้าถึงเป็นเงื่อนไขสำคัญ ให้เลือกเพียงบ้าน–ซางตาครู้ส–ทางริมน้ำช่วงสั้น แล้วตรวจเรือกับเวลาเปิดในวันเดินทาง',
        ],
        chapters: [
          { chapterId: 'kadi-scene-house', kicker: 'บ้านที่เล่าเรื่อง', title: 'เริ่มจากคนในบ้าน ไม่ใช่ภาพรวมสำเร็จรูป', body: 'พิพิธภัณฑ์บ้านกุฎีจีนเชื่อมเรื่องไทย–โปรตุเกสเข้ากับบ้านของครอบครัวในชุมชน และบันทึกชุมชนยังเก็บคำอธิบายที่มาของชื่อไว้มากกว่าหนึ่งแบบ การเริ่มตรงนี้ทำให้ผู้อ่านรับรู้ตั้งแต่ต้นว่าความทรงจำมีผู้เล่าและอาจมีหลายสาย', sourceIds: ['kadi-src-museum-owner', 'kadi-src-sac-community'], respectNote: 'บ้านที่เปิดเป็นพิพิธภัณฑ์ไม่ทำให้ตรอกและบ้านข้างเคียงกลายเป็นพื้นที่สาธารณะทั้งหมด' },
          { chapterId: 'kadi-scene-faith', kicker: 'ศรัทธาหลายแบบ', title: 'อ่านความสัมพันธ์โดยไม่เขียนคำว่า “กลมกลืน” แทนคนอื่น', body: 'ซางตาครู้ส วัดกัลยาณมิตร ศาลเจ้าเกียนอันเกง และชุมชนกุฎีขาวช่วยให้เห็นภูมิทัศน์ความเชื่อหลายแบบในระยะใกล้ แหล่งข้อมูลยืนยันการอยู่ในบริบทเดียวกัน แต่ไม่ได้ยืนยันความรู้สึกของทุกคนหรือความสัมพันธ์ทุกยุค', sourceIds: ['kadi-src-sac-community', 'kadi-src-fad-wat-kalaya'], respectNote: 'พิธี การสักการะ และข้อกำหนดของแต่ละแห่งมีสิทธิ์เหนือแผนถ่ายภาพ' },
          { chapterId: 'kadi-scene-path', kicker: 'ทางที่ไม่เท่ากัน', title: 'เส้นของผู้มาเยือนพาดผ่านทางของคนอื่น', body: 'งานศึกษาการใช้พื้นที่ของผู้สูงอายุช่วยเปลี่ยนการวางทริป: ทางแคบ จุดพัก และสะพานริมน้ำไม่ใช่รายละเอียดท้ายหน้า แต่เป็นตัวกำกับว่าควรเดินแค่ไหน ให้ทางใคร และควรตัดวงตรงไหน', sourceIds: ['kadi-src-sarasatr-access', 'kadi-src-chula-participation'], respectNote: 'อย่าจัดบ้าน ผู้สูงอายุ หรือผู้ประกอบพิธีเป็นฉาก; เมื่อทางแคบให้ผู้ใช้พื้นที่ผ่านก่อน' },
        ],
        honestNote: 'ยังไม่มีการสำรวจสภาพพื้น จุดพัก ทางขึ้นลงเรือ และเส้นทางไร้ขั้นครบทั้งวงในวันเดียวกับที่เผยแพร่ข้อมูลนี้',
        aftertaste: 'เมื่อบ้าน โบสถ์ วัด ศาลเจ้า และสะพานไม่ถูกบีบให้เล่าเรื่องเดียวกัน กะดีจีนจะน่าจดจำขึ้นเพราะความสัมพันธ์ที่ต้องอ่านอย่างระมัดระวัง ไม่ใช่เพราะลิสต์ที่เก็บครบ',
      },
      routeDraft: {
        title: 'วงสั้นจากบ้านเล่าเรื่องไปศรัทธาและทางริมน้ำ',
        mapNote: 'จุดหลักอยู่ในขอบเขตอ้างอิง; วัดประยุรวงศาวาสเป็นบริบทนอกวงหลักและไม่จำเป็นต้องเพิ่มเพื่อให้ทริป “ครบ”',
        arrival: 'ททท. เผยแพร่ทางเลือกจาก MRT สนามไชย ทางออก 5 แล้วข้ามเรือจากฝั่งปากคลองตลาด แต่ควรตรวจเรือ ทางขึ้นลง และแผนกลับในวันเดินทาง',
        timing: 'เริ่มเมื่อพิพิธภัณฑ์และจุดที่ตั้งใจเข้าเปิดตามหน้าทางการ; หากไม่แน่ใจ ให้ใช้ภายนอกและทางสาธารณะเป็นแกนแทนการรอเข้าอาคาร',
        friction: 'วงนี้ไม่ผ่านการรับรองว่าไร้ขั้นตลอดช่วง งานศึกษาพบอุปสรรคบางส่วนและจุดพักไม่พอ จึงควรมีจุดกลับตัวหลังซางตาครู้สหรือพิพิธภัณฑ์',
        stops: [
          { candidateId: 'kadi-cand-community-core', role: 'scope_and_conduct', name: 'ชุมชนรอบซางตาครู้ส', detail: 'ลดเสียง ใช้เฉพาะทางสาธารณะ และมองให้เห็นว่าพื้นที่นี้มีคนอยู่อาศัย', sourceIds: ['kadi-src-sac-community'], respectNote: 'ไม่ชะโงกเข้าบ้าน ไม่กีดขวางประตู และขออนุญาตก่อนถ่ายบุคคล' },
          { candidateId: 'kadi-cand-museum', role: 'community_learning', name: 'พิพิธภัณฑ์บ้านกุฎีจีน', detail: 'ใช้บ้านเล่าเรื่องเป็นจุดตั้งต้น แล้วตรวจเวลาเปิดจากหน้าเจ้าของอีกครั้ง', sourceIds: ['kadi-src-museum-owner'], respectNote: 'การเปิดพิพิธภัณฑ์ไม่ใช่การอนุญาตให้สำรวจบ้านข้างเคียง' },
          { candidateId: 'kadi-cand-santa-cruz', role: 'living_belief', name: 'วัดซางตาครู้ส', detail: 'อ่านบทบาทของโบสถ์ในชุมชนจากภายนอกก่อน และให้พิธีมาก่อนการเข้าเยี่ยม', sourceIds: ['kadi-src-sac-community', 'kadi-src-tat-route-2026'], respectNote: 'ตรวจข้อกำหนดการแต่งกาย ภาพถ่าย และเวลาเข้ากับสถานที่' },
          { candidateId: 'kadi-cand-kian-an-keng', role: 'living_belief', name: 'ศาลเจ้าเกียนอันเกง', detail: 'เปลี่ยนจากการนับศาสนาเป็นการสังเกตวิธีใช้พื้นที่และกติกาของศาลเจ้า', sourceIds: ['kadi-src-sac-community', 'kadi-src-tat-route-2026'], respectNote: 'ไม่ขวางการไหว้และไม่ถ่ายระยะใกล้โดยไม่ตรวจข้อกำหนด' },
          { candidateId: 'kadi-cand-riverwalk', role: 'dignity_and_access', name: 'ทางริมน้ำช่วงสั้น', detail: 'ใช้เป็นจุดทบทวนว่าทางที่ผู้มาเยือนนิยมอาจไม่ใช่ทางที่ผู้ใช้พื้นที่ทุกคนเลือก', sourceIds: ['kadi-src-sarasatr-access'], respectNote: 'ให้ทางผู้สัญจรและไม่ทำการหลีกเลี่ยงของคนอื่นเป็นภาพแปลกตา' },
          { candidateId: 'kadi-cand-wat-kalayanamit', role: 'dated_heritage', name: 'วัดกัลยาณมิตร', detail: 'จบวงด้วยประวัติการสร้างวัดใน พ.ศ. 2368 โดยไม่สัญญาการเข้าชมภายใน', sourceIds: ['kadi-src-fad-wat-kalaya'], respectNote: 'ตรวจพิธีและข้อกำหนดก่อนเข้า; ตัดจบทริปได้หากการเดินต่อไม่เหมาะ' },
        ],
        steps: [
          { text: 'ยืนยันเรือและเวลาเปิดของพิพิธภัณฑ์ก่อนออกเดินทาง', sourceIds: ['kadi-src-tat-route-2026', 'kadi-src-museum-owner'] },
          { text: 'เริ่มจากชุมชนและพิพิธภัณฑ์ แล้วค่อยเชื่อมซางตาครู้สกับศาลเจ้าโดยใช้ทางสาธารณะ', sourceIds: ['kadi-src-sac-community', 'kadi-src-museum-owner'] },
          { text: 'ประเมินพื้นผิวและแรงของตัวเองก่อนเพิ่มทางริมน้ำกับวัดกัลยาณมิตร', sourceIds: ['kadi-src-sarasatr-access', 'kadi-src-fad-wat-kalaya'] },
        ],
      },
      noticingDraft: [
        { title: 'ชื่อที่ไม่ควรถูกฟันธง', detail: 'ชื่อกุฎีจีนมีมากกว่าหนึ่งคำอธิบายในบันทึกชุมชน', sourceIds: ['kadi-src-sac-community'] },
        { title: 'บ้านคือวิธีเล่าเรื่อง', detail: 'พิพิธภัณฑ์เล่าเรื่องจากบ้านของครอบครัวในชุมชน', sourceIds: ['kadi-src-museum-owner'] },
        { title: 'ระยะสั้นไม่เท่ากับพื้นสบาย', detail: 'เส้นทางที่ศึกษาเจอทั้งช่วงแคบ ขรุขระ และมีสิ่งกีดขวาง', sourceIds: ['kadi-src-sarasatr-access'] },
        { title: 'สิทธิในการเลือกทาง', detail: 'ผู้สูงอายุบางคนหลีกเลี่ยงสะพานที่ผู้มาเยือนใช้มาก', sourceIds: ['kadi-src-sarasatr-access'] },
        { title: 'ปีที่วางเรื่องให้ตรง', detail: 'วัดกัลยาณมิตรสร้างขึ้นใน พ.ศ. 2368 ตามกรมศิลปากร', sourceIds: ['kadi-src-fad-wat-kalaya'] },
        { title: 'อาหารเป็นเครื่องมือเรียนรู้', detail: 'มีงานวิจัยที่ใช้อาหารเป็นฐานออกแบบเส้นทางเรียนรู้', sourceIds: ['kadi-src-rmutp-food-route'] },
      ],
      localSupportDraft: { items: [{ name: 'พิพิธภัณฑ์บ้านกุฎีจีน', note: 'ตรวจวันเปิดจากหน้าเจ้าของและใช้เวลาเรียนรู้มากกว่าถ่ายอาคาร' }, { name: 'ผู้ทำอาหารในชุมชน', note: 'ซื้อเมื่อมีขายจริงในวันนั้น ไม่ขอให้บ้านหรือผู้ทำหยุดงานเพื่อจัดภาพ' }, { name: 'ศาสนสถานที่ยังใช้งาน', note: 'สนับสนุนด้วยการเคารพกติกาและไม่รบกวนพิธี' }], localEconomyNote: 'การซื้อเล็กน้อยอย่างสุภาพไม่ควรถูกใช้เป็นใบอนุญาตให้ล้ำพื้นที่บ้านหรือถ่ายคนโดยไม่ขอ' },
      comfortRespectDraft: { items: [{ title: 'เตรียมจุดกลับตัว', note: 'ถ้าพื้นผิวหรือความร้อนไม่เหมาะ ให้จบวงหลังพิพิธภัณฑ์หรือซางตาครู้ส' }, { title: 'ให้ทางก่อน', note: 'ทางแคบเป็นทางใช้ชีวิตและทำงาน ไม่ใช่ช่องถ่ายภาพ' }, { title: 'พิธีมาก่อน', note: 'ลดเสียง ตรวจการแต่งกาย และไม่คาดหวังว่าจะเข้าอาคารได้ทุกเวลา' }] },
      faqDrafts: [
        { q: 'ควรเริ่มจากตรงไหน?', a: 'เริ่มจากชุมชนและพิพิธภัณฑ์บ้านกุฎีจีนเพื่อได้กรอบเรื่องก่อน แล้วค่อยไปซางตาครู้สและศาลเจ้า; ตรวจวันเปิดจากหน้าเจ้าของอีกครั้ง' },
        { q: 'มาโดย MRT ได้อย่างไร?', a: 'ททท. เผยแพร่ทางเลือกจากสนามไชย ทางออก 5 แล้วข้ามเรือ แต่ต้องตรวจเรือ ทางขึ้นลง และแผนกลับในวันเดินทาง' },
        { q: 'เส้นทางเหมาะกับรถเข็นหรือไม่?', a: 'ยังไม่มีการตรวจแบบต้นทางถึงปลายทาง งานศึกษาพบทางแคบ พื้นขรุขระ สิ่งกีดขวาง และจุดพักจำกัด จึงไม่ควรสัญญาว่าเหมาะตลอดวง' },
        { q: 'เข้าโบสถ์ วัด และศาลเจ้าได้ทุกแห่งไหม?', a: 'ไม่ควรคาดหวังเช่นนั้น แต่ละแห่งมีพิธี เวลา และกติกาของตนเอง ใช้ภายนอกกับทางสาธารณะเป็นแผนสำรอง' },
        { q: 'ควรตามหาร้านขนมร้านไหน?', a: 'งานวิจัยยืนยันว่าอาหารใช้เป็นฐานเรียนรู้ได้ แต่หน้านี้ยังไม่ยืนยันร้าน เวลา หรือสินค้าที่มีในวันเดินทาง ให้เลือกซื้อจากสิ่งที่พบจริงอย่างสุภาพ' },
      ],
      evidenceNotesDraft: [
        { text: 'บันทึกชุมชนของ ศมส. วางซางตาครู้ส วัดกัลยาณมิตร ศาลเจ้าเกียนอันเกง และชุมชนมุสลิมกุฎีขาวไว้ในภูมิทัศน์ความเชื่อเดียวกัน', sourceIds: ['kadi-src-sac-community'] },
        { text: 'ที่มาของชื่อกุฎีจีนมีมากกว่าหนึ่งคำอธิบายในบันทึกชุมชน จึงไม่ควรเล่าเรื่องกำเนิดชื่อแบบฟันธงเพียงเรื่องเดียว', sourceIds: ['kadi-src-sac-community'] },
        { text: 'พิพิธภัณฑ์บ้านกุฎีจีนเล่าเรื่องไทย–โปรตุเกสจากบ้านของครอบครัวในชุมชน', sourceIds: ['kadi-src-museum-owner'] },
        { text: 'หน้าเจ้าของพิพิธภัณฑ์ระบุว่าเปิดวันอังคารถึงอาทิตย์และไม่เก็บค่าเข้าชม แต่ควรตรวจหน้าเดิมอีกครั้งในวันเดินทาง', sourceIds: ['kadi-src-museum-owner'] },
        { text: 'เส้นทางปี 2026 ของ ททท. เริ่มจาก MRT สนามไชย ทางออก 5 แล้วข้ามเรือจากฝั่งปากคลองตลาดเข้าสู่กุฎีจีน', sourceIds: ['kadi-src-tat-route-2026'] },
        { text: 'งานศึกษาผู้สูงอายุในพื้นที่บันทึกทั้งทางแคบ พื้นผิวขรุขระ และสิ่งกีดขวางในบางช่วง', sourceIds: ['kadi-src-sarasatr-access'] },
        { text: 'งานศึกษาเดียวกันระบุว่าจุดพักนั่งตามเส้นทางยังไม่เพียงพอสำหรับผู้สูงอายุในกลุ่มที่ศึกษา', sourceIds: ['kadi-src-sarasatr-access'] },
        { text: 'ผู้สูงอายุบางคนในงานศึกษาหลีกเลี่ยงสะพานริมน้ำที่ผู้มาเยือนใช้มาก นี่คือสัญญาณให้จัดเส้นทางโดยไม่ยึดความสะดวกของคนนอกเป็นศูนย์กลาง', sourceIds: ['kadi-src-sarasatr-access'] },
        { text: 'วิทยานิพนธ์ที่สัมภาษณ์ 15 คนพบว่าโครงการบางช่วงไม่ตรงกับความต้องการจริงของชุมชน และการมีส่วนร่วมยังหนักไปทางรับข้อมูลกับรับฟัง', sourceIds: ['kadi-src-chula-participation'] },
        { text: 'เอกสารกรมศิลปากรระบุว่าวัดกัลยาณมิตรสร้างขึ้นใน พ.ศ. 2368', sourceIds: ['kadi-src-fad-wat-kalaya'] },
        { text: 'งานวิจัยของ มทร.พระนครเลือกอาหารในชุมชนเป็นฐานออกแบบเส้นทางเรียนรู้ ไม่ใช่เพียงรายการร้านกิน', sourceIds: ['kadi-src-rmutp-food-route'] },
        { text: 'UNESCO บันทึกว่าวัดประยุรวงศาวาสได้รับ Award of Excellence ใน พ.ศ. 2556 และเชื่อมงานอนุรักษ์กับการพัฒนาชุมชนกะดีจีน', sourceIds: ['kadi-src-unesco-wat-prayoon'] },
      ],
    },
    limitationsTh: ['เวลาเปิด เรือ พิธี และการเข้าอาคารเปลี่ยนได้ ควรตรวจแหล่งเจ้าของหรือหน่วยงานในวันเดินทาง', 'ยังไม่มีการตรวจทางขึ้นลงเรือ พื้นผิว จุดพัก และทางไร้ขั้นครบตลอดวง', 'ผลการศึกษาผู้สูงอายุและการมีส่วนร่วมใช้ได้เฉพาะกลุ่มตัวอย่างและพื้นที่ศึกษาที่ระบุ ไม่ใช่คำแทนคนทั้งชุมชน'],
  },
  quality: quality('needs_editorial_field_and_live_review', ['เรื่องหลักเชื่อมบ้าน ศรัทธา อาหาร ทางเดิน และศักดิ์ศรีด้วยแหล่งต่างกลุ่ม', 'มีวงสั้น จุดกลับตัว และข้อจำกัดการเข้าถึงที่เปลี่ยนแผนได้', 'ข้อเท็จจริงทุกข้อมีแหล่งที่เปิดตรวจแล้วและคำจำกัดขอบเขต'], [{ code: 'live_operations', severity: 'high', status: 'open', descriptionTh: 'เรือ เวลาเปิด และพิธีเปลี่ยนได้', neededEvidenceTh: 'ตรวจแหล่งเจ้าของในวันเดินทาง' }, { code: 'end_to_end_access', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีการสำรวจทางไร้ขั้นตลอดวง', neededEvidenceTh: 'สำรวจพื้น ทางลาด จุดพัก และจุดกลับตัว' }, { code: 'community_review', severity: 'high', status: 'open', descriptionTh: 'เรื่องยังต้องผ่านการทบทวนเรื่องเสียงคนในพื้นที่และการไม่ทำศรัทธาเป็นฉาก', neededEvidenceTh: 'ทบทวนกับผู้รู้พื้นที่และผู้แทนชุมชนโดยสมัครใจ' }], ['ตรวจข้อมูลเปลี่ยนเร็ว', 'สำรวจการเข้าถึง', 'ทบทวนเรื่องและภาพกับคนในพื้นที่ก่อนเปิดเผย']),
}

specs[ids.kta] = {
  locale: { rank: 55, slug: 'krung-thep-aphiwat-central-terminal', name: { th: 'สถานีกลางกรุงเทพอภิวัฒน์', en: 'Krung Thep Aphiwat Central Terminal' } },
  outputType: 'source_limited_planning_draft',
  primaryAudienceTh: [
    'ผู้โดยสารที่ต้องเลือกหรือเปลี่ยนระหว่างรถไฟทางไกล รถไฟสายสีแดง และ MRT โดยไม่อยากเริ่มจากศัพท์เทคนิค',
    'คนที่มารับ–ส่ง นัดพบ หรือเดินทางพร้อมสัมภาระและต้องการจุดตัดสินใจที่ย้อนกลับได้',
  ],
  mappedClaimIds: ['kta-claim-terminal-identity', 'kta-claim-ticket-board', 'kta-claim-mrt-separate', 'kta-claim-red-line-branches', 'kta-claim-multilevel', 'kta-claim-bem-exits', 'kta-claim-bus-endpoint', 'kta-claim-current-staff-layer'],
  routeCandidateIds: ['kta-cand-terminal-core', 'kta-cand-ticket-board', 'kta-cand-red-line', 'kta-cand-mrt-bl11', 'kta-cand-meeting-point', 'kta-cand-return-decision'],
  body: {
    kind: 'source_limited_planning_draft',
    supportedModules: {
      scopeNote: 'ขอบเขตอ้างอิงของหน้านี้ครอบคลุมกลุ่มสถานีและทางเชื่อมที่เกี่ยวข้อง ไม่ได้ทำให้รถไฟทางไกล สายสีแดง MRT หรือชุมทางบางซื่อกลายเป็นระบบเดียวกัน',
      identity: {
        truthStatement: 'กรุงเทพอภิวัฒน์ไม่ได้ยากเพราะไม่มีป้าย แต่เพราะชื่อสถานีเดียวพาคุณเข้าใกล้ระบบที่หน้าที่ ผู้ให้บริการ และข้อมูลสดต่างกัน',
        quickAnswer: 'ก่อนเดินหาชานชาลา ให้ตอบสามข้อ: ตั๋วของคุณเป็นรถไฟระบบใด ข้อมูลสดอยู่บนจอหรือกับเจ้าหน้าที่ตรงไหน และจุดนัดระบุระบบ–ชั้น–จุดสังเกตครบหรือยัง; หน้านี้ไม่ใช่ตารางรถสดและไม่รับรองหมายเลขชานชาลา',
        sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-current', 'kta-src-mrta-blue', 'kta-src-bem-bl11'],
      },
      decision: {
        goodFor: 'เหมาะกับผู้โดยสารที่ต้องแยกรถไฟทางไกล สายสีแดง และ MRT ก่อนเดิน รวมถึงคนมีสัมภาระ คนมารับ–ส่ง และกลุ่มที่ต้องนัดพบให้ตรงจุด',
        lessIdealFor: 'ไม่ใช่คำตอบสำหรับเวลารถ ชานชาลา ประตู หรือสถานะลิฟต์ในนาทีนี้ และยังไม่ใช่เส้นทางไร้ขั้นที่ตรวจครบทุกช่วง',
        recommendedDuration: 'เผื่อเวลาสำหรับการยืนยันระบบ เดินระหว่างชั้น และถามเจ้าหน้าที่ โดยไม่ยึดเวลาเดินตายตัวจากบทความ',
        mainFriction: 'อาคารหลายระดับ ระบบหลายผู้ให้บริการ ป้ายหลายชุด ระยะเดิน สัมภาระ และอุปกรณ์เข้าถึงซึ่งอาจมีสถานะเปลี่ยนได้',
      },
      story: {
        headline: 'ก่อนหาชานชาลา ให้หาระบบของตัวเอง',
        pullLine: 'ตั๋วช่วยบอกว่าคุณกำลังใช้บริการอะไร จอและเจ้าหน้าที่บอกสิ่งที่กำลังเกิดขึ้น ส่วนป้ายพาคุณไปยังจุดที่ถูกต้อง',
        paragraphs: [
          'เมื่อมาถึงสถานีกลางกรุงเทพอภิวัฒน์ ความผิดพลาดหนึ่งที่เพิ่มทั้งระยะเดินและความกังวลได้มากคือการเริ่มเดินโดยยังไม่รู้ว่าตัวเองกำลังใช้รถไฟทางไกล รถไฟสายสีแดง หรือ MRT บางซื่อ BL11 ทั้งสามอยู่ใกล้กันพอให้เรียกว่ากลุ่มสถานีเดียว แต่ไม่ได้ใช้ป้าย ประตู ค่าโดยสาร หรือผู้ให้บริการชุดเดียวกัน การมาถึงอาคารถูกหลังจึงยังไม่เท่ากับมาถึงระบบที่ถูก',
          'ให้ตั๋วหรือแผนการเดินทางช่วยระบุประเภทบริการก่อน จากนั้นใช้ข้อมูลสดของวันนั้น: ดูจอ ฟังประกาศจากเจ้าหน้าที่ และตรวจป้ายทิศทางกับหมายเลขตู้ อย่าจำหมายเลขชานชาลาจากบทความ เมื่อรู้ระบบแล้วจึงตามป้าย—แนวรังสิตหรือแนวตลิ่งชันสำหรับสายสีแดง, BL11 สำหรับ MRT บางซื่อ, หรือโถงรถไฟทางไกลตามข้อมูลบนตั๋วและจอ',
          'ถ้ามีนัดรับ–ส่ง อย่าส่งเพียงคำว่า “เจอที่สถานี” อาคารหลายระดับทำให้จุดนัดที่ดีต้องมีสามส่วน: ระบบ ชั้น และจุดสังเกต หากเดินทางพร้อมสัมภาระหรือพึ่งลิฟต์ ให้ตรวจสถานะอุปกรณ์ก่อนเลือกเส้นทาง และเหลือแผนถอยกลับไปถามเจ้าหน้าที่ของระบบนั้น หน้านี้ช่วยจัดลำดับการตัดสินใจ แต่ไม่แทนข้อมูลขบวนและสภาพอุปกรณ์ในเวลาจริง',
        ],
        chapters: [
          { chapterId: 'kta-scene-system', kicker: 'ระบบก่อนระยะ', title: 'ใกล้กันไม่ได้แปลว่าเป็นบริการเดียวกัน', body: 'รถไฟทางไกล สายสีแดง และ MRT บางซื่อเชื่อมกันในกลุ่มสถานี แต่แต่ละระบบมีหน้าที่และผู้ให้บริการของตนเอง รหัส BL11 จึงเป็นเบาะแสที่ช่วยกันการตามป้ายผิดชุด', sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-current', 'kta-src-mrta-blue', 'kta-src-bem-bl11'] },
          { chapterId: 'kta-scene-live', kicker: 'ข้อมูลสด', title: 'จอและเจ้าหน้าที่มีสิทธิ์เหนือความจำ', body: 'คำแนะนำของการรถไฟฯ เน้นการดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายกับหมายเลขตู้ วิธีนี้สำคัญกว่าการจำชานชาลาจากบทความ เพราะการเคลื่อนไหวจริงอยู่ในวันและเวลาที่คุณเดินทาง', sourceIds: ['kta-src-srt-faq'], respectNote: 'ยืนพ้นทางไหลของผู้โดยสารก่อนหยุดอ่านจอหรือถามทาง' },
          { chapterId: 'kta-scene-meet', kicker: 'การนัดพบ', title: 'ชื่อสถานีหนึ่งคำยังไม่ใช่จุดนัด', body: 'ข้อมูลโครงสร้างหลายระดับทำให้การนัดพบต้องละเอียดขึ้น บอกระบบ ชั้น และสิ่งที่มองหาได้ชัด พร้อมส่งภาพป้ายล่าสุดหากกลุ่มแยกกันเดิน', sourceIds: ['kta-src-srtet-station'], respectNote: 'เลือกจุดที่ไม่ขวางประตู บันไดเลื่อน ลิฟต์ หรือแถวผู้โดยสาร' },
        ],
        honestNote: 'หมายเลขชานชาลา ประตู ขบวน รถโดยสาร และสถานะลิฟต์เปลี่ยนได้ หน้านี้จึงให้วิธีตัดสินใจ ไม่แช่ข้อมูลสดไว้เป็นคำสัญญา',
        aftertaste: 'สถานีใหญ่จะอ่านง่ายขึ้นเมื่อคุณหยุดคิดว่ามันเป็นอาคารเดียว แล้วเริ่มเห็นเป็นชุดการตัดสินใจที่มีผู้ให้บริการและข้อมูลสดของแต่ละระบบ',
      },
      routeDraft: {
        title: 'หกระยะตัดสินใจก่อนผ่านประตู',
        mapNote: 'เส้นนี้เป็นลำดับคิดภายในกลุ่มสถานี ไม่ใช่เส้นเดินเมตรต่อเมตรหรือคำรับรองเวลาเปลี่ยนระบบ',
        arrival: 'อ่านชื่อสถานีและประเภทบริการบนตั๋วหรือแผนการเดินทางก่อนเข้ากลุ่มสถานี; หากมาจาก MRT ให้ยืนยัน BL11 แล้วตามป้ายเชื่อม',
        timing: 'เผื่อเวลาเดิน ถาม และกลับตัว โดยให้จอแสดงผลกับเจ้าหน้าที่ในวันนั้นเป็นผู้กำกับชานชาลาและจังหวะขึ้นรถ',
        friction: 'ระยะเดินระหว่างชั้นและระบบยังไม่ได้จับเวลาภาคสนาม สถานะลิฟต์และทางเชื่อมต้องตรวจสด โดยเฉพาะเมื่อมีสัมภาระหรือข้อจำกัดการเคลื่อนไหว',
        stops: [
          { candidateId: 'kta-cand-terminal-core', role: 'identify_place', name: 'โถงสถานีกลางกรุงเทพอภิวัฒน์', detail: 'หยุดตั้งหลักและระบุว่าคุณใช้บริการอะไร ก่อนตามคำว่าใกล้เคียงบนป้าย', sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-station'] },
          { candidateId: 'kta-cand-ticket-board', role: 'read_live_information', name: 'จอแสดงผลและประกาศเจ้าหน้าที่', detail: 'ตรวจขบวน ทิศทาง และหมายเลขตู้จากข้อมูลสด ไม่จำชานชาลาจากบทความ', sourceIds: ['kta-src-srt-faq'] },
          { candidateId: 'kta-cand-red-line', role: 'choose_branch', name: 'จุดตัดสินใจสายสีแดง', detail: 'แยกแนวรังสิตกับแนวตลิ่งชันก่อนผ่านประตู และตรวจขบวนจริงอีกครั้ง', sourceIds: ['kta-src-srtet-current', 'kta-src-srtet-station'] },
          { candidateId: 'kta-cand-mrt-bl11', role: 'change_system', name: 'ทางเชื่อม MRT บางซื่อ BL11', detail: 'ใช้รหัสสถานีและป้ายของ MRT เพื่อไม่ปะปนกับป้ายรถไฟอีกระบบ', sourceIds: ['kta-src-mrta-blue', 'kta-src-bem-bl11'] },
          { candidateId: 'kta-cand-meeting-point', role: 'coordinate_people', name: 'จุดนัดแบบระบบ–ชั้น–จุดสังเกต', detail: 'ส่งคำอธิบายสามส่วนและเลือกบริเวณที่ไม่กีดขวางทางไหล', sourceIds: ['kta-src-srtet-station'] },
          { candidateId: 'kta-cand-return-decision', role: 'keep_route_reversible', name: 'จุดตัดสินใจขากลับก่อนเข้าประตู', detail: 'ยืนยันระบบ สาขา และข้อมูลสดอีกครั้งก่อนเดินต่อหรือผ่านประตูค่าโดยสาร', sourceIds: ['kta-src-srtet-current', 'kta-src-bem-bl11'] },
        ],
        steps: [
          { text: 'ระบุบริการจากตั๋วหรือแผนการเดินทาง แล้วแยกรถไฟทางไกล สายสีแดง และ MRT ออกจากกัน', sourceIds: ['kta-src-srt-faq', 'kta-src-srtet-current', 'kta-src-bem-bl11'] },
          { text: 'ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายทิศทางกับหมายเลขตู้ก่อนขึ้นรถ', sourceIds: ['kta-src-srt-faq'] },
          { text: 'ถ้าต้องเปลี่ยนระบบหรือนัดพบ ให้ยืนยันระบบ–ชั้น–จุดสังเกต ก่อนเริ่มเดินไกล', sourceIds: ['kta-src-srtet-station', 'kta-src-bem-bl11'] },
        ],
      },
      noticingDraft: [
        { title: 'BL11 แปลว่าเปลี่ยนผู้ให้บริการ', detail: 'MRT บางซื่อมีรหัส BL11 และเป็นอีกระบบจากรถไฟทางไกล', sourceIds: ['kta-src-mrta-blue', 'kta-src-bem-bl11'] },
        { title: 'จอมาก่อนความจำ', detail: 'การรถไฟฯ ให้ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายกับหมายเลขตู้ก่อนขึ้นรถ', sourceIds: ['kta-src-srt-faq'] },
        { title: 'สองแนวของสายสีแดง', detail: 'สายสีแดงแยกแนวรังสิตกับแนวตลิ่งชันที่ศูนย์กลางนี้', sourceIds: ['kta-src-srtet-current'] },
        { title: 'จุดนัดสามส่วน', detail: 'โครงสร้างหลายระดับทำให้จุดนัดต้องมีมากกว่าชื่อสถานี', sourceIds: ['kta-src-srtet-station'] },
        { title: 'มีลิฟต์ไม่เท่ากับใช้ได้เสมอ', detail: 'หน้า BEM ระบุลิฟต์ แต่สถานะวันเดินทางยังต้องตรวจ', sourceIds: ['kta-src-bem-bl11'] },
        { title: 'ประกาศไม่ใช่ตารางสด', detail: 'ชื่อปลายทางในประกาศรถโดยสารไม่ใช่ตารางเดินรถสด', sourceIds: ['kta-src-gazette-bus'] },
      ],
      localSupportDraft: { items: [{ name: 'เจ้าหน้าที่การรถไฟฯ', note: 'ถามเรื่องขบวน ชานชาลา และหมายเลขตู้จากข้อมูลสด' }, { name: 'เจ้าหน้าที่สายสีแดง', note: 'ถามเรื่องสาขาและการเปลี่ยนระดับของระบบสายสีแดง' }, { name: 'เจ้าหน้าที่ MRT', note: 'ถามเรื่อง BL11 ทางออก และสถานะลิฟต์ของ MRT' }], localEconomyNote: 'การถามให้ถูกผู้ให้บริการลดการส่งต่อคำถามและลดการเดินผิดระบบ' },
      comfortRespectDraft: { items: [{ title: 'หยุดอ่านให้พ้นทาง', note: 'ถอยออกจากประตู บันไดเลื่อน และแนวคนเดินก่อนดูจอหรือเปิดโทรศัพท์' }, { title: 'นัดให้ละเอียด', note: 'ระบุระบบ ชั้น และจุดสังเกต และหลีกเลี่ยงจุดที่ขวางแถว' }, { title: 'มีแผนกลับตัว', note: 'ถ้าป้ายไม่ตรงกับสิ่งที่คาด ให้กลับไปจุดข้อมูลสดหรือถามเจ้าหน้าที่ก่อนเดินต่อ' }] },
      faqDrafts: [
        { q: 'สถานีกลางกรุงเทพอภิวัฒน์กับ MRT บางซื่อคือสถานีเดียวกันไหม?', a: 'อยู่ในกลุ่มสถานีที่เชื่อมกัน แต่ MRT บางซื่อคือ BL11 ภายใต้ระบบและผู้ให้บริการของ MRT จึงต้องตามป้ายของระบบให้ถูก' },
        { q: 'ชานชาลาอยู่ตรงไหน?', a: 'อย่าจำหมายเลขจากบทความ ให้ดูจอ ฟังเจ้าหน้าที่ และตรวจป้ายทิศทางกับหมายเลขตู้ในวันเดินทาง' },
        { q: 'สายสีแดงไปทางไหนบ้าง?', a: 'ผู้ให้บริการแสดงแนวรังสิตและแนวตลิ่งชันโดยมีกรุงเทพอภิวัฒน์เป็นจุดตัดสินใจ แต่ขบวนและชานชาลาจริงต้องตรวจสด' },
        { q: 'ควรนัดพบกันอย่างไร?', a: 'ระบุระบบ ชั้น และจุดสังเกต เช่น ป้ายหรือจุดบริการ พร้อมส่งภาพล่าสุด และอย่านัดในทางไหลหลัก' },
        { q: 'มีเส้นทางไร้ขั้นตลอดการเปลี่ยนระบบไหม?', a: 'หน้า BEM ระบุจุดลิฟต์ของ BL11 แต่ยังไม่มีการตรวจเส้นทางต้นทางถึงปลายทางและสถานะอุปกรณ์ในวันเดินทาง' },
      ],
      evidenceNotesDraft: [
        { text: 'การรถไฟฯ ใช้ชื่อสถานีกลางกรุงเทพอภิวัฒน์สำหรับศูนย์รวมรถไฟทางไกลและรถไฟชานเมืองที่ผู้โดยสารต้องแยกจากสถานีหัวลำโพง', sourceIds: ['kta-src-srt-faq'] },
        { text: 'การรถไฟฯ แนะนำให้ดูจอแสดงผล ฟังประกาศจากเจ้าหน้าที่ และตรวจป้ายทิศทางกับหมายเลขตู้ก่อนขึ้นรถ จึงไม่ควรจำหมายเลขชานชาลาจากบทความ', sourceIds: ['kta-src-srt-faq'] },
        { text: 'MRT บางซื่อใช้รหัส BL11 และเป็นอีกระบบหนึ่งจากรถไฟทางไกลกับรถไฟสายสีแดง แม้จะเชื่อมกันในกลุ่มสถานีเดียวกัน', sourceIds: ['kta-src-mrta-blue', 'kta-src-bem-bl11'] },
        { text: 'ผู้ให้บริการสายสีแดงแสดงกรุงเทพอภิวัฒน์เป็นจุดตั้งต้นตัดสินใจระหว่างแนวรังสิตกับแนวตลิ่งชัน', sourceIds: ['kta-src-srtet-current'] },
        { text: 'ข้อมูลผู้ให้บริการอธิบายสถานีเป็นอาคารหลายระดับ การนัดพบจึงควรระบุทั้งระบบ ชั้น และจุดสังเกต ไม่ใช่บอกเพียงว่า “เจอที่สถานี”', sourceIds: ['kta-src-srtet-station'] },
        { text: 'หน้า BEM ของ BL11 ระบุชื่อทางออกและจุดลิฟต์ แต่ควรตรวจสถานะอุปกรณ์ในวันเดินทางหากต้องพึ่งการเข้าถึงแบบไร้ขั้น', sourceIds: ['kta-src-bem-bl11'] },
        { text: 'ประกาศราชกิจจานุเบกษาปี 2568 มีเส้นทางรถโดยสารที่ใช้สถานีกลางกรุงเทพอภิวัฒน์เป็นชื่อปลายทาง แต่เอกสารนั้นไม่ใช่ตารางเดินรถสด', sourceIds: ['kta-src-gazette-bus'] },
        { text: 'ข่าวผู้ให้บริการปี 2569 แสดงว่าการพัฒนางานบริการและการประสานพนักงานยังเป็นงานต่อเนื่อง ไม่ใช่สิ่งที่อาคารขนาดใหญ่แก้ได้เอง', sourceIds: ['kta-src-srtet-townhall'] },
      ],
    },
    limitationsTh: ['ชานชาลา ประตู ขบวน รถโดยสาร และสถานะลิฟต์เปลี่ยนได้ ให้ข้อมูลสดและเจ้าหน้าที่ในวันเดินทางเป็นหลัก', 'ยังไม่มีการจับเวลาและตรวจเส้นทางไร้ขั้นครบทุกการเปลี่ยนระบบ', 'MRT บางซื่อ สายสีแดง รถไฟทางไกล และชุมทางบางซื่อเป็นหน่วยที่เกี่ยวข้องแต่ไม่ควรถูกเขียนรวมเป็นระบบเดียว'],
  },
  quality: quality('needs_live_and_access_review', ['แกนเรื่องแก้ความสับสนที่มีต้นทุนสูงด้วยการแยกระบบก่อนระยะ', 'มีลำดับการตัดสินใจ จุดนัดสามส่วน และแผนกลับตัวสำหรับสัมภาระหรือการเข้าถึง', 'ข้อมูลสดไม่ถูกแช่เป็นหมายเลขชานชาลาหรือเวลาตายตัว'], [{ code: 'live_departures', severity: 'high', status: 'open', descriptionTh: 'ขบวน ชานชาลา และประตูเปลี่ยนได้', neededEvidenceTh: 'ตรวจจอและเจ้าหน้าที่ในวันเดินทาง' }, { code: 'accessible_transfer', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีเส้นทางไร้ขั้นที่ตรวจครบทุกระบบ', neededEvidenceTh: 'สำรวจจริงร่วมกับผู้ใช้หลายความต้องการ' }, { code: 'surface_connection', severity: 'medium', status: 'open', descriptionTh: 'ประกาศรถโดยสารไม่ใช่ข้อมูลป้ายและความถี่สด', neededEvidenceTh: 'ตรวจผู้ให้บริการและจุดจอดในวันเดินทาง' }], ['ทดสอบลำดับตัดสินใจกับผู้โดยสารใหม่', 'สำรวจการเปลี่ยนระบบพร้อมสัมภาระและอุปกรณ์ช่วยเคลื่อนที่', 'ตรวจข้อมูลสดก่อนเปิดเผย']),
}

specs[ids.bma2] = {
  locale: { rank: 64, slug: 'bma-2', name: { th: 'BMA 2', en: 'BMA 2' } },
  outputType: 'entity_resolution_pack',
  primaryAudienceTh: ['ผู้มาติดต่อราชการที่มีคำว่า BMA 2 อยู่ในนัดหมาย', 'เจ้าของข้อมูลที่ต้องระบุหน่วยงาน อาคาร และทางเข้าสำหรับผู้อ่าน'],
  mappedClaimIds: ['bma2-claim-official-name-use', 'bma2-claim-address-conflict', 'bma2-claim-relocation-1989', 'bma2-claim-current-venue', 'bma2-claim-qualifier-unresolved'],
  routeCandidateIds: [],
  body: {
    kind: 'entity_resolution_pack',
    publicSeed: {
      labelInDatasetTh: 'BMA 2 — ชื่อที่ยังต้องยืนยันว่าหมายถึงทั้งศาลาว่าการ 2 อาคารใด หรือหน่วยงานใด',
      whyResolutionMattersTh: 'คำย่อดูเหมือนเฉพาะเจาะจง แต่แหล่งทางการของหน่วยงานในกลุ่มอาคารเดียวกันใช้เลขที่ต่างกัน การเดาอาคารหรือทางเข้าอาจทำให้ผู้มาติดต่อผิดจุด จึงยังไม่ควรทำเป็นหน้าสถานที่หรือเส้นทางเยี่ยมชม',
      safeToSayTh: [
        { text: 'แหล่งทางการใช้ชื่อ “ศาลาว่าการกรุงเทพมหานคร 2” กับกลุ่มอาคารบนถนนมิตรไมตรี เขตดินแดง', sourceIds: ['bma2-src-yota-contact', 'bma2-src-thaigov-2026'] },
        { text: 'หน่วยงาน กทม. ภายในศาลาว่าการ 2 ใช้ทั้งเลขที่ 111 และ 189 ถนนมิตรไมตรี จึงยังระบุทางเข้าสำหรับผู้มาติดต่อจากคำว่า “BMA 2” เพียงคำเดียวไม่ได้', sourceIds: ['bma2-src-yota-contact', 'bma2-src-health-contact'] },
        { text: 'ประวัติสำนักการโยธาระบุว่าย้ายมาศาลาว่าการกรุงเทพมหานคร 2 ใน พ.ศ. 2532', sourceIds: ['bma2-src-yota-history'] },
        { text: 'บันทึกรัฐบาลเดือนกรกฎาคม 2569 ยังใช้ศาลาว่าการกรุงเทพมหานคร 2 เป็นสถานที่ประชุมสภากรุงเทพมหานคร', sourceIds: ['bma2-src-thaigov-2026'] },
        { text: 'ยังไม่พบหน่วยงาน เจ้าของแพลตฟอร์ม หรือแหล่งอิสระที่ใช้ “BMA 2” เป็นชื่อพื้นที่สำหรับผู้อ่านอย่างมีขอบเขตตรงกับรูปหลายเหลี่ยมอ้างอิง', sourceIds: ['bma2-src-yota-contact', 'bma2-src-apple-map', 'bma2-src-standard-2025'] },
      ],
      questionsToResolveTh: ['BMA 2 ในข้อมูลต้นทางหมายถึงทั้งกลุ่มอาคาร อาคารหมายเลขใด หรือหน่วยงานใด?', 'ผู้มาติดต่อมีชื่อหน่วยงาน ชั้น ห้อง และทางเข้าที่เจ้าของนัดหมายยืนยันหรือยัง?', 'เลขที่ 111 หรือ 189 ใช้กับหน่วยงานและทางเข้าที่ต้องไปหรือไม่?', 'มีข้อจำกัดการเข้าถึง การแลกบัตร หรือเวลาติดต่อใดที่หน่วยงานเจ้าของนัดหมายต้องแจ้ง?'],
      nextActionTh: 'ขอคำยืนยันจากเจ้าของข้อมูลหรือผู้นัดหมายให้ครบชื่อหน่วยงาน อาคาร ชั้น ห้อง ทางเข้า และวัตถุประสงค์ ก่อนเขียนการเดินทาง; ระหว่างนี้ใช้ข้อมูลชุดนี้เพื่อกันการเดาผิดเท่านั้น',
    },
  },
  quality: quality('entity_resolution_required', ['ยืนยันชื่อทางการและการใช้งานกลุ่มอาคารจากแหล่งทางการและแหล่งอิสระ', 'เก็บความต่างของเลขที่ 111 กับ 189 ไว้ตามหน่วยงานโดยไม่บังคับให้เหลือคำตอบเดียว', 'ไม่ใช้ภาพอาคารหรือจุดแผนที่แทนคำยืนยันทางเข้า'], [{ code: 'qualified_name', severity: 'high', status: 'open', descriptionTh: 'คำว่า BMA 2 ยังไม่ชี้ไปยังหน่วยงานหรืออาคารเดียว', neededEvidenceTh: 'คำตอบจากเจ้าของข้อมูลหรือผู้นัดหมาย' }, { code: 'visitor_entry', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ทราบทางเข้าและขั้นตอนสำหรับผู้มาติดต่อ', neededEvidenceTh: 'ข้อมูลจากหน่วยงานปลายทาง' }], ['ยืนยันความหมายของชื่อย่อ', 'ผูกเลขที่กับหน่วยงานและทางเข้า', 'เปิดทำหน้าสถานที่ต่อเมื่อผู้อ่านไม่เสี่ยงไปผิดจุด']),
}

specs[ids.talat] = {
  locale: { rank: 68, slug: 'talat-phlu-north', name: { th: 'ตลาดพลูเหนือ', en: 'Talat Phlu North' } },
  outputType: 'field_verification_pack',
  primaryAudienceTh: ['ทีมลงพื้นที่และบรรณาธิการที่ต้องแยกตลาดพลูเหนือจากตลาดพลูในความหมายกว้าง', 'เจ้าของข้อมูลที่ต้องตัดสินใจว่าจะคงหรือเปลี่ยนชื่อพื้นที่นี้'],
  mappedClaimIds: ['tpn-claim-broad-name', 'tpn-claim-sac-point', 'tpn-claim-bma-fieldwork', 'tpn-claim-transport-entities', 'tpn-claim-food-broad', 'tpn-claim-tat-access-limit'],
  routeCandidateIds: [],
  body: {
    kind: 'field_verification_pack',
    publicSeed: {
      knownNowTh: [
        { text: 'แหล่งสถาบันและหน่วยงานใช้ชื่อ “ตลาดพลู” กับชุมชนและย่านในความหมายกว้าง โดยยังไม่พบคำจำกัดความสาธารณะของ “ตลาดพลูเหนือ” ที่ตรงกับพื้นที่อ้างอิง', sourceIds: ['tpn-src-sac', 'tpn-src-bma-education', 'tpn-src-chula'] },
        { text: 'ฐานข้อมูลชุมชน ศมส. ให้จุดอ้างอิงของชุมชนตลาดพลูหนึ่งจุด แต่จุดเดียวไม่สามารถแบ่งเหนือ–ใต้หรือแทนขอบเขตชุมชนได้', sourceIds: ['tpn-src-sac'] },
        { text: 'ในปี 2569 สำนักการวางผังฯ ลงพื้นที่ตลาดพลูเพื่อจัดทำแผนที่ย่านแบบมีส่วนร่วม แสดงว่างานกำหนดความหมายเชิงพื้นที่ยังต้องอาศัยการลงพื้นที่และเสียงคนในย่าน', sourceIds: ['tpn-src-bma-fieldwork'] },
        { text: 'สถานีรถไฟตลาดพลูและ BTS ตลาดพลูเป็นหน่วยขนส่งที่มีชื่อของตนเอง แต่ชื่อสถานีไม่ควรถูกใช้แทนขอบเขตตลาดประวัติศาสตร์หรือพื้นที่ “เหนือ” โดยอัตโนมัติ', sourceIds: ['tpn-src-srt', 'tpn-src-bts-guide'] },
        { text: 'งานวิจัยปี 2568 มองอาหารตลาดพลูผ่านเรื่องพหุวัฒนธรรมในระดับย่านกว้าง จึงไม่ได้ชี้เฉพาะร้านหรือจุดภายใน “ตลาดพลูเหนือ”', sourceIds: ['tpn-src-dru-food'] },
        { text: 'บทความ ททท. ปี 2568 วางสถานีรถไฟและ BTS เป็นคนละแนวทางเข้าถึงตลาดพลู แต่ไม่ยืนยันเส้นทางย่อยหรือร้านที่เปิดอยู่ในพื้นที่เหนือ', sourceIds: ['tpn-src-tat-2025'] },
      ],
      needsFieldCheckTh: ['ถามคนในพื้นที่ว่ามีการใช้คำว่า “ตลาดพลูเหนือ” จริงหรือไม่ ใครใช้ และเริ่ม–จบตรงไหน', 'แยกสถานีรถไฟ BTS ตลาด ทางสาธารณะ และพื้นที่ชุมชนออกจากกันก่อนจัดสรรจุด', 'สัมภาษณ์ผู้ทำงานและผู้ขายด้วยความยินยอม เพื่อดูว่าหลักฐานอาหารในความหมายกว้างใช้กับพื้นที่นี้ได้แค่ไหน', 'เดินตรวจพื้นผิว ทางข้าม จุดพัก เวลาใช้งาน และทางกลับ โดยไม่ใช้จุดกึ่งกลางพื้นที่เป็นจุดเริ่มทริป'],
      safeUseNowTh: 'ใช้ข้อมูลที่มีเพื่อเตรียมคำถามและป้องกันการนำเรื่องตลาดพลูทั้งย่านมายัดไว้ในพื้นที่เหนือเท่านั้น ยังไม่ควรเผยแพร่ร้าน เส้นทาง จังหวะคน หรือคำอธิบายขอบเขตสำหรับผู้อ่าน',
      nextActionTh: 'ลงพื้นที่พร้อมแผนคำถามเรื่องชื่อ ขอบเขต งาน อาหาร การเดิน และการเข้าถึง แล้วให้เจ้าของข้อมูลกับผู้รู้พื้นที่ทบทวนก่อนเลือกว่าจะคงชื่อ “ตลาดพลูเหนือ” หรือเปลี่ยนเป็นชื่อที่มีผู้ใช้จริง',
    },
  },
  quality: quality('field_verification_required', ['เปิดอ่านแหล่งชุมชน งานวิชาการ กรุงเทพมหานคร ผู้ให้บริการขนส่ง ททท. และงานวิจัยอาหารโดยไม่ปะปนขอบเขต', 'แยกสถานีรถไฟ BTS ตลาด และชุมชนออกจากกัน', 'ยอมงดเรื่องเที่ยวและภาพเมื่อคำว่าเหนือยังไม่มีผู้ยืนยัน'], [{ code: 'north_name', severity: 'high', status: 'open', descriptionTh: 'ยังไม่มีแหล่งภายนอกกำหนดพื้นที่เหนือ', neededEvidenceTh: 'การยืนยันจากคนในพื้นที่และเจ้าของข้อมูล' }, { code: 'anchor_allocation', severity: 'high', status: 'open', descriptionTh: 'จุดในตลาดพลูความหมายกว้างยังไม่ถูกจัดสรรให้พื้นที่นี้', neededEvidenceTh: 'การเดินสำรวจและสัมภาษณ์อย่างมีส่วนร่วม' }, { code: 'access_and_current_use', severity: 'high', status: 'open', descriptionTh: 'ยังไม่ทราบพื้นผิว เวลาใช้งาน และงานประจำวันที่เฉพาะพื้นที่', neededEvidenceTh: 'สำรวจหลายช่วงเวลาโดยไม่รบกวนผู้ใช้พื้นที่' }], ['ลงพื้นที่แยกความหมายของชื่อ', 'จัดสรรจุดด้วยเสียงคนในพื้นที่', 'ตรวจการเข้าถึงและการใช้จริงก่อนเขียนเรื่อง']),
}

const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const collectSourceIds = (value, output = []) => {
  if (Array.isArray(value)) for (const item of value) collectSourceIds(item, output)
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'sourceIds' && Array.isArray(item)) output.push(...item)
      else collectSourceIds(item, output)
    }
  }
  return output
}
const escapePointer = (value) => String(value).replaceAll('~', '~0').replaceAll('/', '~1')
const findTextPointers = (value, needle, tokens = [], output = []) => {
  if (typeof value === 'string') {
    if (value.includes(needle)) output.push(`/${tokens.map(escapePointer).join('/')}`)
  } else if (Array.isArray(value)) value.forEach((item, index) => findTextPointers(item, needle, [...tokens, index], output))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => findTextPointers(item, needle, [...tokens, key], output))
  return output
}

const makeBoundary = (entityBoundary) => ({
  geometryPath: `../boundaries/${entityBoundary.localeId}.geojson`,
  geometrySha256: entityBoundary.geometry.geometrySha256,
  geometryType: entityBoundary.geometry.geometryType,
  labelTh: 'ขอบเขตอ้างอิงของเรื่องนี้',
  labelEn: 'Reference boundary for this story',
  isAdministrativeBoundary: false,
  isCadastralBoundary: false,
  isLegalBoundary: false,
  communityPerceptionMayDiffer: true,
})

const projectSource = (source, localeId) => ({
  id: source.sourceId,
  publisher: source.publisher,
  title: source.title,
  url: source.canonicalUrl,
  sourceType: `grade_${source.grade}__${source.channel}__opened_canonical`,
  origin: 'active_public_page',
  accessed: source.retrievedAt,
  supports: localizeB1CoreSourceNote({
    localeId,
    sourceId: source.sourceId,
    fallback: { th: (source.supports || []).join('; '), en: (source.supports || []).join('; ') },
  }),
})

const internalBodyLanguage = /\b(?:json|noindex|p0|p1|p2|qa|sign[- ]?off|workflow|claim[- ]?map|source[- ]?ledger|research[- ]?gate|draft[- ]?gate|public[- ]?gate|locale)\b|หลักฐานยังไม่ครบตามระบบ|รอทีมผลิต|เวิร์กโฟลว์|เลดเจอร์|โลเคล/iu

const buildProjection = async (localeId, spec) => {
  const dossierRoot = path.join(researchRoot, localeId)
  const [entityBoundary, sourceLedger, candidateLedger, claimLedger] = await Promise.all([
    loadJson(path.join(dossierRoot, 'entity-boundary.json')),
    loadJson(path.join(dossierRoot, 'source-ledger.json')),
    loadJson(path.join(dossierRoot, 'candidate-ledger.json')),
    loadJson(path.join(dossierRoot, 'claim-ledger.json')),
  ])
  const sourceById = new Map(sourceLedger.sources.map((row) => [row.sourceId, row]))
  const claimById = new Map(claimLedger.claims.map((row) => [row.claimId, row]))
  const candidateById = new Map(candidateLedger.candidates.map((row) => [row.candidateId, row]))
  const mappedClaims = spec.mappedClaimIds.map((claimId) => {
    const row = claimById.get(claimId)
    if (!row?.publishable) throw new Error(`${localeId}: missing/non-publishable claim ${claimId}`)
    return row
  })
  for (const candidateId of waveB1CoreLocaleIds.includes(localeId) ? [] : (spec.routeCandidateIds || [])) {
    const row = candidateById.get(candidateId)
    if (!row?.selectedAnchor || !row.publishable) throw new Error(`${localeId}: invalid route candidate ${candidateId}`)
    if (!['inside_core', 'edge', 'controlled_spillover'].includes(row.boundary?.relation)) throw new Error(`${localeId}: route candidate outside ${candidateId}`)
  }
  const body = buildB1CoreBody({ localeId, outputType: spec.outputType, mappedClaims }) || spec.body
  for (const row of mappedClaims) {
    if (!JSON.stringify(body).includes(row.publicWording)) throw new Error(`${localeId}: claim text absent from rebuilt body ${row.claimId}`)
  }
  const bodySourceIds = collectSourceIds(body)
  const claimSourceIds = mappedClaims.flatMap((row) => row.support.map((support) => support.sourceId))
  const publicSourceIds = [...new Set([...bodySourceIds, ...claimSourceIds])]
  const sources = publicSourceIds.map((sourceId) => {
    const row = sourceById.get(sourceId)
    if (!row || row.accessStatus !== 'opened' || row.canonicalPageOpened !== true) throw new Error(`${localeId}: source not canonically opened ${sourceId}`)
    return projectSource(row, localeId)
  })
  if (internalBodyLanguage.test(JSON.stringify(body))) throw new Error(`${localeId}: internal language in reader body`)
  const claimSourceMap = mappedClaims.map((row) => ({
    claimId: row.claimId,
    claimText: row.publicWording,
    claimLanguage: 'th',
    sourceIds: row.support.map((support) => support.sourceId),
    mappingBasis: 'source_supports_statement',
  }))
  const projection = {
    schemaVersion: 'citywiki-adaptive-public-locale-v2',
    releaseId,
    generatedAt,
    locale: {
      ...spec.locale,
      localeId,
      ...(waveB1CoreLocaleIds.includes(localeId) ? { availableLanguages: ['th', 'en'] } : {}),
    },
    status: statusFor(spec.outputType),
    purpose: { ...purpose, primaryAudienceTh: spec.primaryAudienceTh },
    boundary: makeBoundary(entityBoundary),
    body,
    evidence: { mappingStatus: 'complete_atomic_claim_projection', sourceCount: sources.length, claimMapCount: claimSourceMap.length, sources, claimSourceMap },
    quality: waveB1CoreLocaleIds.includes(localeId) ? buildB1CoreQuality(localeId) : spec.quality,
  }
  for (const row of mappedClaims) {
    const pointers = findTextPointers(projection, row.publicWording)
    if (!pointers.length) throw new Error(`${localeId}: no pointer ${row.claimId}`)
    row.jsonPointers = pointers
  }
  await writeFile(path.join(dossierRoot, 'claim-ledger.json'), `${JSON.stringify(claimLedger, null, 2)}\n`, 'utf8')
  return projection
}

await mkdir(localesRoot, { recursive: true })
const requestedLocaleId = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
if (requestedLocaleId && !specs[requestedLocaleId]) throw new Error(`Unknown Wave B1 locale: ${requestedLocaleId}`)
const entries = requestedLocaleId ? [[requestedLocaleId, specs[requestedLocaleId]]] : Object.entries(specs)
const summaries = []
for (const [localeId, spec] of entries) {
  const projection = await buildProjection(localeId, spec)
  const file = path.join(localesRoot, `${localeId}.json`)
  await writeFile(file, `${JSON.stringify(projection, null, 2)}\n`, 'utf8')
  summaries.push({ localeId, file, outputType: spec.outputType, sourceCount: projection.evidence.sourceCount, claimMapCount: projection.evidence.claimMapCount, routeStopCount: projection.body.supportedModules?.routeDraft?.stops?.length ?? 0, hasHero: false, safety: { activationStatus: projection.status.activationStatus, publicationAuthorized: projection.status.publicationAuthorized, indexPolicy: projection.status.indexPolicy } })
}
console.log(JSON.stringify({ releaseId, projectionCount: summaries.length, summaries }, null, 2))
