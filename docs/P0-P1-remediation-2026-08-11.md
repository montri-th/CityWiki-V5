# P0 + renderer P1 remediation — 11 ส.ค. 2026

รอบนี้แก้ P0 ทั้งสามข้อ และงาน P1 ฝั่ง renderer ที่ทำได้โดยไม่ต้องเพิ่มข้อเท็จจริงใหม่
สิ่งที่ต้องใช้หลักฐานใหม่ — route stops, เวลาเดินทาง, alt text, ชื่อทางการของ BMA 2 — ไม่ได้แต่งขึ้น
แต่ถูกประกาศเป็นหนี้ที่มีเจ้าของและวันทบทวน

Branch: `fix/p0-renderer-hardening` · ฐาน: `8592b88`

## สรุปที่วัดได้

| รายการ | ก่อน | หลัง |
|---|---|---|
| Test suite (`npm test`) | 51 ผ่าน | 78 ผ่าน |
| Payload ที่ผ่าน published schema | 0 / 100 | 100 / 100 (รอบสองปิด exception ครบ) |
| Verifier ที่เปิดไฟล์ schema จริง | ไม่มี | บล็อกทั้ง `build` และ `test` |
| React tree เมื่อกด TH/EN บนเบราว์เซอร์ที่ไม่มี WebGL2 | หายทั้งหน้า | อยู่ครบ, 0 page error |
| ลิงก์ภายนอกในหน้าตลาดคลองเตย | 120 จุด (13 แหล่ง, ซ้ำสุด 21 ครั้ง) | 21 จุด (ซ้ำสุด 3 ครั้ง) |
| หน้าบอกจำนวนแหล่งทั้งหมด | ไม่บอก แสดง 5 แถวเหมือนครบ | "แหล่งหลัก 5 จาก 13" + ดูทั้งหมด + CSV |
| Pack ปนใน gallery เดียว | 100 รายการเท่ากันหมด | แยก 49 / 31 / 20 พร้อมคำอธิบายแต่ละชนิด |

`npm run test:research` ล้มเหลว 204 รายการทั้งก่อนและหลัง ตัวเลขเท่ากันพอดี
สาเหตุเดิมคือชุดทดสอบอ่านไฟล์ใน `working/` ซึ่งไม่ได้ commit ไว้ ไม่ใช่ผลจากรอบนี้

## P0-1 · MapLibre crash

ทำซ้ำได้จริงก่อนแก้ ด้วย Chromium ปิด 3D API:

```
initial load     rootChildren=1
after TH -> EN   rootChildren=0     <- ทั้ง React tree หาย
GPUInitializationError: WebGL2 is required to display this map
TypeError: Cannot read properties of undefined (reading 'destroy')
```

กลไกคือ MapLibre คืนอ็อบเจ็กต์ Map ที่ไม่มี painter เมื่อไม่มี WebGL2 พอ effect cleanup เรียก
`map.remove()` มันจึง throw อยู่ข้างใน React แล้ว React ก็ unmount ทั้งต้นไม้

แก้สี่จุด:

- preflight WebGL2 ก่อนเรียก MapLibre เลย (`src/webgl-support.js`) ถ้าไม่มีก็ใช้เส้น outline แบบ static ที่มีอยู่แล้ว พร้อมข้อความบอกผู้อ่านว่าเบราว์เซอร์นี้แสดงแผนที่เลื่อนซูมไม่ได้
- ครอบ `map.remove()` ด้วย try/catch — teardown ต้องไม่ throw ออกจาก cleanup เด็ดขาด
- `ErrorBoundary` ที่ root และครอบ boundary map แยกอีกชั้น ความผิดพลาดจึงเสียเฉพาะส่วน
- ย้าย `copy.alt` ออกจาก dependency ของ effect ไปไว้ใน ref เดิมสตริงนี้สร้างใหม่ทุก render ทำให้สลับภาษาทีไรก็สร้างแผนที่ใหม่ทุกครั้งโดยไม่จำเป็น

ตรวจซ้ำหลังแก้: `npm run verify:webgl` — tree อยู่ครบทุกขั้น, page error เป็นศูนย์
และรันแบบเปิด WebGL ด้วยเพื่อยืนยันว่าทางปกติไม่พัง

`tests/webgl-teardown-resilience.test.mjs` ถือสัญญาสามข้อนี้ไว้ ยืนยันแล้วว่าเทสต์ล้ม 5 รายการบนโค้ดก่อนแก้

## P0-2 · Published schema

ไม่มีไฟล์ไหนใน `scripts/` `tests/` `src/` เปิด `citywiki-adaptive-public-locale-v2.schema.json` เลย
`verify-public-release.mjs` เทียบแค่สตริง `schemaVersion` ผลคือ release ล่าสุดผิด schema 100/100 ไฟล์
ขณะที่ suite รายงานเขียว 51/51

แก้ schema ให้ตรงกับรูปทรงที่ ship ไปแล้วจริง — `locale.availableLanguages`, `body.localizedContent`,
`body.publicSeed`, `evidenceBindingContractVersion`, `claimRefs` / `sourceRefs` / `evidenceStatus`
ระดับ module และเปลี่ยน `body` จาก `oneOf` เป็น discriminate ตาม `kind` เพื่อให้ error ชี้กติกาจริง
ไม่ใช่ error ของสามสาขารวมกัน

สองค่าที่ schema เข้มเกินจริง แก้ที่ schema:

- `gap.status` เคยเป็น const `open` ทั้งที่ `controlled` เป็นสถานะจริง (รับความเสี่ยงแล้วคุมด้วยการไม่เผยแพร่ route)
- `editorialReadiness` เคย `$ref` ไปที่ enum ของ `rendererVariant` ซึ่งคนละแกนกัน `resolution_only` เป็นสถานะจริง

แปดไฟล์ที่เหลือเป็นช่องว่างของข้อมูลจริง ไม่ใช่ schema ผิด จึงไม่กลบ:

- เจ็ดหน้าเก็บ gap ไว้แต่ไม่บอก `riskTh` ว่าผู้อ่านเสี่ยงอะไรถ้าทำตามหน้านี้ (322 จาก 329 gap ในรุ่นนี้มี riskTh — เจ็ดอันนี้คือตกหล่น) — sao-chingcha, kadi-chine, bma-2, talat-phlu-north, chula, pak-klong-talat, krung-thep-aphiwat-central-terminal
- bang-kun-prom มี `limitationsTh` ว่างเปล่า ทั้งที่ `quality.gaps` บันทึกไว้สามข้อ สองข้อ severity สูง ผู้อ่านจึงไม่เห็นข้อจำกัดอะไรเลย

ทั้งแปดอยู่ใน `public/data/schema/schema-exceptions.json` พร้อมเหตุผล เจ้าของ และวันทบทวน 30 ก.ย. 2026
กลไก exception ผูกกับ "กติกาข้อไหนที่ล้ม" ไม่ใช่แค่ชื่อไฟล์ ถ้าไฟล์เดิมล้มด้วยกติกาใหม่ build ก็ยังแดง
และถ้าแก้ปัญหาแล้ว exception จะกลายเป็น stale ซึ่งทำให้ build แดงเช่นกัน รายการนี้จึงลดได้อย่างเดียว

## P0-3 · แยกชนิดของหน้า

`status.outputType` แยก 49 / 31 / 20 อยู่แล้ว และ renderer ก็แตกสาขาตาม kind อยู่แล้ว
ที่ขาดคือชั้นการนำเสนอ

- drawer แยกเป็นสามกลุ่มพร้อมจำนวนและคำอธิบายว่าแต่ละชนิดคืออะไร
- pack ได้ header แบบ workbench ที่บอกคำถามที่ยังติดอยู่ แทน hero แบบ destination ที่ทำให้ชื่อซึ่งยังไม่รู้ว่าหมายถึงที่ไหนดูเหมือนที่ที่ไปได้
- เพิ่ม CTA รับเรื่องแก้ไขทุกหน้า (`src/review-intake.js`) — pack ได้ CTA เฉพาะทางของตัวเอง

กลุ่มแรกยังไม่เรียกว่า Destination stories เพราะ release นี้ยังไม่มี destination page สักหน้า
ใช้คำว่า "เรื่องของพื้นที่ — ฉบับร่างที่เขียนได้เท่าที่หลักฐานรองรับ"

## P1 ฝั่ง renderer

**Source ledger** — `slice(0, 5)` เงียบ ๆ อยู่สองที่ใน `reader-data.js` ตอนนี้หน้าเว็บบอก
"แหล่งหลัก 5 จาก 13 รายการที่หน้านี้อ้างอิง" มีปุ่มดูทั้งหมด และดาวน์โหลด ledger เป็น CSV

**Citation density** — ทุกแหล่งได้เลข ledger ประจำตัว citation ในเนื้อหาพิมพ์เลขนั้นแล้วกระโดดไปยังแถวท้ายหน้า
แทนที่จะพิมพ์ชื่อและลิงก์ออกนอกซ้ำทุกย่อหน้า hero กับ quick answer ยังคงลิงก์เต็มไว้ที่ first mention
ถ้าเลขชี้ไปแถวที่ยังไม่แสดง หน้าเว็บจะกางรายการให้เองก่อน

**Caveat** — ย้าย banner caveat ระดับหน้าไปไว้ใต้ quick answer สถานที่มาก่อน และ caveat อยู่ติดกับการตัดสินใจที่มันกำกับ
banner ระดับ release ด้านบนบอกอยู่แล้วว่านี่คือต้นแบบ

**Media** — พบสาเหตุที่หน้าที่ audit ตรวจไม่มีภาพ: release `adaptive-v2` มี hero ที่เคลียร์สิทธิ์แล้ว 35 ภาพ
`quality-max` เหลือ 5 ภาพ อีก 30 พื้นที่ที่ยังอยู่ในชุดถูกทิ้ง hero ไป รวมถึง sao-chingcha, kadi-chine
และ klongtoei-market สคริปต์ `audit-media-carryforward.mjs` อ่าน input จาก `working/` ซึ่งไม่ได้ commit
ขั้นตอน carry-forward จึงล้มแบบเงียบ

`scripts/restore-hero-carryforward.mjs` เอากลับมาได้ทั้ง 30 (เป็นการกู้หลักฐานของโปรเจกต์เอง ไม่ใช่ภาพใหม่)
ค่าเริ่มต้นเป็น dry run เพราะมันแก้ payload — รอพี่อนุมัติ

## สิ่งที่ยังไม่ได้ทำ และเหตุผล

| รายการ | ทำไมยังไม่ทำ |
|---|---|
| Route stops 93 หน้า | payload มี stops จริงแค่ 7 หน้า เขียนเพิ่มคือแต่ง |
| `recommendedDuration` ที่เหลือ | มีเนื้อหาจริง 7 หน้าเท่ากัน |
| Alt text 70 ภาพ | ต้องมีคนดูภาพจริงถึงเขียนได้ เขียนจากชื่อไฟล์ไม่ได้ |
| ชื่อทางการแทน BMA 2 | ต้อง verify จากแหล่งราชการ แล้วให้พี่ยืนยันก่อนเขียนลง payload |
| ตรวจเวลาเปิด / เวลาเดินทาง ตาม May benchmark | ต้องค้นรายหน้า ต้องกำหนดจำนวนหน้าก่อน |
| Pre-render / SSG, hreflang, JSON-LD, sitemap | routing เป็น query param `?area=` ล้วน ต้องเปลี่ยนเป็น path-based ก่อน เป็นงานคนละก้อน |
| Self-host ภาพ | ยัง hotlink Commons อยู่ ต้องรันบนเครื่องที่ออกเน็ตได้ |

## รอบสอง — สามเรื่องที่อนุมัติแล้วและทำเสร็จ

อนุมัติ 11 ส.ค. 2026 · branch `fix/p1-media-and-evidence-gaps` · test 79 ผ่าน

1. **กู้ hero 30 ภาพ** — `restore-hero-carryforward.mjs --apply` เอา hero ที่เคลียร์สิทธิ์แล้วกลับมาครบ coverage จาก 5/100 เป็น 35/100 รวม sao-chingcha, kadi-chine, klongtoei-market สามหน้าที่ audit บอกว่าไม่มีภาพ · loss baseline ลงเป็น 0 ทิ้ง hero อีกไม่ได้แล้ว build จะแดง · แลกกับ alt backlog โตจาก 40 เป็น 70 บันทึกเหตุผลไว้ใน `media-policy.json` · `release-manifest.json` ต้องอัปตามด้วย ซึ่ง `verify-public-release.mjs` ของเดิมจับได้เอง
2. **CTA แจ้งแก้ไข** — ยืนยันปลายทางเป็น GitHub issue และเพิ่ม issue form สี่แบบใน `.github/ISSUE_TEMPLATE/` ให้ label ตรงกับที่ `review-intake.js` ส่ง คนที่เข้ามาทาง New issue โดยไม่ผ่าน CTA ก็ยังกรอกได้ถูกรูป · ต้องสร้าง label สี่ตัวใน repo หนึ่งครั้ง: `reader-correction`, `reader-source`, `entity-resolution`, `field-verification`
3. **แปดหน้าที่ติด exception** — ปิดครบ ไม่เหลือ exception เลย เจ็ดหน้าเติม `riskTh` โดยอนุมานจาก `descriptionTh` และ `neededEvidenceTh` ของ gap นั้นเอง ไม่เพิ่มข้อเท็จจริงจากภายนอก · bang-kun-prom ฉาย gap สามข้อที่มีอยู่ออกมาเป็น `limitationsTh` และ limitations ฝั่ง EN

แปดบรรทัดในข้อ 3 เป็นการอนุมานเชิงบรรณาธิการ ควรให้คนอ่านตรวจก่อน promote release

## คำสั่งที่ใช้ตรวจ

```
npm test                 # 78 ผ่าน รวม schema gate และ media gate
npm run build            # gate รันก่อน build ทุกครั้ง
npm run verify:webgl     # ทำซ้ำเคส WebGL แล้วยืนยันว่าไม่เกิดอีก (ต้องมี playwright + chromium)
node scripts/verify-published-schema.mjs
node scripts/verify-media-rights.mjs
node scripts/restore-hero-carryforward.mjs --dry-run
node scripts/capture-review-shots.mjs review-shots
```

## รอบสาม — เนื้อหา 5 พื้นที่ calibration (11 ส.ค. 2026)

เขียนใหม่ทั้งเรื่อง: เสาชิงช้า กะดีจีน ตลาดคลองเตย วังหลัง สวนจตุจักร — ไทยและอังกฤษ

**หลักที่ใช้:** เสียงตาม May benchmark (อบอุ่น เฉพาะเจาะจง ไม่เล่า methodology ใส่ผู้อ่าน) ทุก claim ผูก source เดิมใน ledger — จุด evidence ใหม่ทั้งหมดมาจากการเปิดอ่าน source ที่มีอยู่แล้วให้ลึกขึ้นวันที่ 11 ส.ค. (ไม้สักเลียวโนเวนส์ 2463, พิธีตรียัมปวาย, ซ่อมใหญ่ 4 ครั้ง, ตลาดตรอกหม้อเก่าแก่ที่สุดบนเกาะฯ, เส้น 5 ศรัทธาของ ททท., ขนมฝรั่งสูตร 200 ปี, "สวนกระรอก" เปิด 04:30) ไม่มี source ใหม่ ไม่มีตัวเลขแต่ง

**Route:** เสาชิงช้า 5 จุด กะดีจีน 6 จุด (ตามเส้น ททท.) พร้อมป้าย "ยังไม่ยืนยัน step-free ต่อเนื่อง" และ recommendedDuration แบบประเมิน-พร้อม-บอกว่ายังไม่จับเวลา (ตามแบบ wang-lang เดิม) คลองเตยยังคง route withheld อย่างซื่อสัตย์ แต่ arrival บอกได้แล้ว: MRT สองทางออกมีลิฟต์ทั้งคู่ แต่ไม่มีป้ายชี้ตลาด

**Media workaround ที่ใช้ได้จริง:** sandbox ต่อ Wikimedia ไม่ได้ จึงใช้ Chrome ของผู้ใช้ผ่าน Claude in Chrome เปิดหน้าไฟล์ Commons จริง — ได้ทั้ง license/ผู้ถ่ายจากหน้าไฟล์ และเห็นภาพจริงเพื่อเขียน alt ตรงเฟรม hero ทั้ง 5 ได้ alt/caption ไทย-อังกฤษ และเพิ่ม in-body figure 2 ภาพ (วัดสุทัศน์ — Marcin Konsek CC BY-SA 4.0, ขนมฝรั่ง — แอนเดอร์สัน CC BY-SA 4.0) renderer มี StoryFigure ใหม่พร้อม credit+license+alt, schema บังคับ alt สำหรับ figure (ไม่มี backlog — ไม่มี alt คือไม่แสดง), media gate ตรวจ figure ด้วย, alt backlog ลด 70→65

**ตรวจแล้ว:** 79 test ผ่าน, schema gate 100/100, media gate ผ่าน, DOM probe 7 หน้า (TH 5 + EN 2) chapters/figures/trip steps ครบ, WebGL regression ยังเขียว หมายเหตุ: screenshot จาก sandbox ภาพ Commons ขึ้นเป็นข้อความ alt เพราะ container ต่อ Wikimedia ไม่ได้ — บนเบราว์เซอร์จริงโหลดปกติ

**ควรให้คนอ่านก่อน promote:** เนื้อไทย-อังกฤษทั้งห้าหน้าเป็นงานเรียบเรียงรอบเดียว ควรผ่าน editorial signoff ตามกติกา two-signoff ของ brief

