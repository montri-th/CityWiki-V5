# CityWiki team research data

โฟลเดอร์นี้เปิดให้ทีมทำงานต่อจากงานวิจัย Bangkok Top 100 โดยรวมทั้งหลักฐานที่ใช้จริง ผลค้นหาที่ไม่ได้เลือก และ image/media candidates ที่ผ่านหรือไม่ผ่าน gate ต่าง ๆ

This is a share-safe team export of the Bangkok Top 100 research workspace. It preserves the historical research ledgers and adds a current-release crosswalk. It is not a publication approval.

ชุดที่ตรวจแล้วประกอบด้วย 100 locales, 930 historical ledger JSONs, 941 retained evidence rows, 1,550 historical result records (944 selected-source observations และ 606 rejected/counter-signal observations), 1,070 historical place candidates, 945 evidence candidate groups หลังทำ current crosswalk และ 114 media asset candidate groups

## เริ่มจากไฟล์ไหน

- [`catalog/locale-index.json`](catalog/locale-index.json) — รายชื่อ 100 พื้นที่ พร้อม path ไปยัง ledger และ public JSON ปัจจุบัน
- [`catalog/evidence-candidates.json`](catalog/evidence-candidates.json) — evidence sources และ search attempts ทั้งที่ใช้และไม่ใช้
- [`catalog/media-assets.json`](catalog/media-assets.json) — image/media candidate view ที่รวม occurrence เดียวกันเป็น asset
- [`catalog/media-occurrences.json`](catalog/media-occurrences.json) — ทุกบริบทที่พบหรือประเมินภาพนั้น โดยไม่ทำให้คำว่า `selected_source` กลายเป็น hero
- [`catalog/url-index.json`](catalog/url-index.json) — index กลางของ evidence URL, final URL, image source page, direct image และ license URL พร้อมสถานะ/บริบท
- [`catalog/place-candidates.json`](catalog/place-candidates.json) — place/planning candidates จาก ledger เดิมและ current import-safe specs
- [`catalog/recovery-notes.json`](catalog/recovery-notes.json) — provenance และข้อจำกัดที่ต้องรู้ก่อนแก้ข้อมูล
- [`manifest.json`](manifest.json) และ [`checksums.sha256`](checksums.sha256) — inventory, counts และ checksum ทุกไฟล์
- `media-supplement-ledgers/<localeId>/media-ledger.json` — snapshot เสริมที่มี structured media reviews 47 occurrences; catalog ใช้เพื่อไม่ทำ candidate ภาพที่เคยตรวจหายไป
- [`inputs/media-carryforward-35.json`](inputs/media-carryforward-35.json) — prior-release hero seeds 35 พื้นที่ ซึ่งทุกแถวต้อง revalidate และห้ามแสดงอัตโนมัติ

## Ledgers รายพื้นที่

ไฟล์เดิมอยู่ใต้ `ledgers/<localeId>/` รวม 100 directories และ 930 JSON files:

- `source-ledger.json` — แหล่ง retained/opened พร้อม URL, authority scope, claim caps และ limitations
- `research-log.json` — ทุก search attempt; ดู `rounds[].attempts[].resultRecords[]` สำหรับผลที่เลือก, reject, duplicate, wrong entity, wrong grain, stale หรือเปิดไม่ได้
- `candidate-ledger.json` — place/planning candidates ทั้ง selected และ unselected ในสถานะวางแผน ณ snapshot
- `claim-ledger.json` — atomic claims และ source bindings
- `media-ledger.json` — image asset, rights, spatial/crop/privacy/dignity gates และ disposition
- `conflict-ledger.json` — ความขัดแย้งระหว่างหลักฐานและวิธี resolve/withhold
- `entity-boundary.json` — entity/boundary contract
- `prewriting.json` — story trials, questions, cautions และ editorial scaffolding
- `qa-research.json` — mechanical research QA ของ snapshot
- บาง cohort มี `gap-ledger.json`, `geometry-poi-discovery-receipt.json`, `localization-dossier.json`, `reader-decision-bindings.json` หรือ `spatial-discovery.json` เพิ่มเติม

## วิธีอ่านสถานะ evidence

`catalog/evidence-candidates.json` แยกสถานะออกจากกัน:

- `currentReleaseUse: used_in_current_release` หมายถึง exact `(localeId, sourceId, URL)` ปรากฏใน public release ปัจจุบัน
- `currentReleaseUse: not_used_in_current_release` หมายถึงเป็น historical/current-spec candidate ที่ไม่ได้ถูกฉายใน release ปัจจุบัน
- `revisions[].raw.disposition` คือคำตัดสินระดับ research observation เช่น `selected_source`, `rejected_wrong_entity`, `rejected_wrong_grain` หรือ `rejected_unverifiable`
- URL เดียวอาจถูก reject ในบริบทหนึ่งและใช้ในอีกบริบทหนึ่งได้ จึงต้องอ่านพร้อม `localeId`, observation pointer และเหตุผลเสมอ

Public release ปัจจุบันมี 660 evidence source rows. จำนวน 656 rows ตรงกับ historical snapshot ทั้ง source ID และ URL; อีก 4 rows เป็น replacement/addition ที่ catalog เติมจาก current public/spec bytes. Public JSON เป็น authority สำหรับคำว่า “ใช้ตอนนี้” เสมอ

## วิธีอ่านสถานะ media

คำว่า `selected_source` ในผลค้นหา media หมายถึงเลือกเป็น evidence source เท่านั้น ไม่ได้แปลว่าเลือกเป็นภาพ hero

- `selected_current_hero` — hero ที่ปรากฏใน public release ปัจจุบันจริง มี 5 ภาพ
- `selected_internal_not_projected` — เคยผ่านสถานะ selected ใน working ledger แต่ไม่ได้ฉายใน release ปัจจุบัน
- `prior_hero_seed_not_selected_currently` — hero จาก prior release ที่ต้อง revalidate และห้ามแสดงอัตโนมัติ
- `withheld_or_rejected` — ไม่ผ่านอย่างน้อยหนึ่ง gate เช่น exact file, rights, boundary, crop, privacy, dignity, currentness หรือ story fit
- `retained_as_evidence_source_only` — ใช้ประกอบหลักฐานได้ แต่ไม่มีสิทธิ์ยกระดับเป็น hero
- `discovery_only_not_exact_file` — category/search page ไม่ใช่ exact reusable image

Current release มี hero 5 ภาพ; prior-release seed มี 35 พื้นที่. Catalog เก็บ raw URL, source page, direct image URL, license, attribution, geometry/crop review และทุก occurrence ที่กู้ได้

## Provenance และข้อจำกัด

- `ledgers/` เป็น share-safe derivative ของ deterministic internal snapshot วันที่ 10 สิงหาคม 2026 ซึ่งมาก่อน final promotion
- มีการลบ business phone/email ที่ติดมากับ OSM description 3 occurrences เท่านั้น รายละเอียด redaction อยู่ใน [`inputs/provenance.json`](inputs/provenance.json)
- Snapshot เดิมไม่ใช่ current publication authority; source และ hero ที่ใช้ตอนนี้ยึด public release `citywiki-bangkok-top100-quality-max-v1-2026-08-11`
- Clean clone สร้าง working ledgers เดิม byte-for-byte ไม่ได้ เพราะ bootstrap, pilot cache, geometry discovery, media carryforward และ base dossiers บางส่วนไม่เคย commit
- Search platform บางรายการเก็บได้เพียง aggregate count โดยไม่มี durable result URL; catalog เก็บ observation นั้นไว้และไม่ประดิษฐ์ URL
- ไม่รวม raw Overpass tiles, reviewer/approval artifacts, absolute machine-local paths, tokens หรือ private keys
- Relative `working/...` pointers บางรายการถูกเก็บไว้เป็น historical provenance ตาม ledger เดิม แต่ path เหล่านี้อาจเปิดไม่ได้ใน clean clone และห้ามตีความว่าเป็นไฟล์ current authority
- Candidate coordinates เป็น research/planning points ไม่ใช่คำรับรองทางเข้า เขตทางกฎหมาย หรือเส้นทางสาธารณะ

## ทำงานต่ออย่างปลอดภัย

1. เริ่มจาก `catalog/locale-index.json` และ public locale JSON ปัจจุบัน
2. ใช้ `source-ledger.json` และ `research-log.json` เพื่อดู provenance/ข้อจำกัดก่อนแก้ claim
3. ถ้าจะนำ candidate ที่ไม่ใช้กลับมา ต้องเปิด URL ใหม่ ตรวจวันที่ grain และ source independence ใหม่
4. ถ้าจะใช้ภาพ ต้องผ่าน media gates ใหม่ทั้งหมด; prior/working selection ไม่ใช่สิทธิ์ publish
5. รักษา `publicationAuthorized: false`, `indexPolicy: noindex` จนกว่าจะมี review และ activation แยกต่างหาก
6. อย่าแก้ไฟล์ generated ใต้ `catalog/` โดยตรง ให้แก้ source ledgers, committed specs หรือ public projection ที่เป็นต้นทาง แล้วรัน `npm run research:build` และ `npm run research:verify`
