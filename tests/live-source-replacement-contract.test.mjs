import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

const projectRoot = path.resolve(import.meta.dirname, '..')
const releaseRoot = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const locale = (localeId) => readJson(path.join(releaseRoot, 'locales', `${localeId}.json`))
const ledger = (localeId, name) => readJson(path.join(releaseRoot, 'research', localeId, name))

test('Kao Din uses the live zoo-operator history and its exact 1895/1938 cap', async () => {
  const localeId = '573e5a01-6b63-4ef5-970d-2b52964764d4'
  const [document, sourceLedger, claimLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'kao-src-zpo-history')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'kao-src-zpo-history')
  const claim = claimLedger.claims.find((row) => row.claimId === 'kao-claim-history')
  assert.equal(publicSource?.url, 'https://dusit.zoothailand.org/ewt_news.php?nid=4')
  assert.equal(source?.canonicalPageOpened, true)
  assert.match(source?.evidenceLocator || '', /2438 \(1895\).*18 March 2481 \(1938\)/u)
  assert.match(claim?.publicWording || '', /พ\.ศ\. 2438.*18 มีนาคม พ\.ศ\. 2481/u)
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), ['kao-src-zpo-history'])
  assert.doesNotMatch(JSON.stringify(document), /journal\.lib\.buu\.ac\.th|kao-src-buu-history|2442|1899/u)
})

test('Hua Ta Ke uses the live 62-page BMA report for the named network', async () => {
  const localeId = '78d0cc92-a03b-471e-8dd8-84039ee31f2a'
  const [document, sourceLedger, claimLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'hua-src-bma-annual')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'hua-src-bma-annual')
  const claim = claimLedger.claims.find((row) => row.claimId === 'hua-claim-bma-anchor-network')
  assert.equal(
    publicSource?.url,
    'https://webportal.bangkok.go.th/public/user_files_editor/299/2%20Download/a3.pdf',
  )
  assert.match(source?.evidenceLocator || '', /62-page PDF.*printed page 37 \(PDF page 38\)/u)
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), ['hua-src-bma-annual'])
  assert.doesNotMatch(JSON.stringify(document), /ITA%2067\/O9\.pdf/u)
})

test('Wat Bang Kradi withholds centre access and removes the redirected SAC museum record', async () => {
  const localeId = 'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015'
  const [document, sourceLedger, claimLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
  ])
  const claim = claimLedger.claims.find((row) => row.claimId === 'wat-claim-centre-appointment')
  assert.equal(sourceLedger.sources.some((row) => row.sourceId === 'wat-src-sac-museum'), false)
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), ['wat-src-bma-museum-report'])
  assert.match(claim?.publicWording || '', /ไม่ได้ให้เวลาเปิด.*ช่องทางผู้ดูแล.*งดคำแนะนำให้เข้าศูนย์/u)
  assert.doesNotMatch(JSON.stringify([document, sourceLedger, claimLedger]), /museum\/museum-detail\/129|wat-src-sac-museum/u)
})

test('Bang Son keeps the exact BMA HTML history record despite its legacy .pdf slug', async () => {
  const localeId = '0983ac9a-9c34-4a84-a2c0-24df8fa2c20d'
  const [document, sourceLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'bsn-src-history')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'bsn-src-history')
  assert.equal(publicSource?.url, source?.canonicalUrl)
  assert.match(publicSource?.url || '', /^https:\/\/webportal\.bangkok\.go\.th\/bangsue\/page\/sub\/1862\//u)
  assert.match(publicSource?.url || '', /Bangkok-PORTAL\.pdf$/u)
})

test('Pak Khlong Talat replaces the dead DIT PDF with the dated live Valentine article', async () => {
  const localeId = '5b92c50c-995b-4448-bab5-4c08ee15de84'
  const [document, sourceLedger, claimLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'pak-src-dit-valentine-2026')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'pak-src-dit-valentine-2026')
  const claim = claimLedger.claims.find((row) => row.claimId === 'pak-claim-seasonal-shifts')
  assert.equal(publicSource?.url, source?.canonicalUrl)
  assert.match(publicSource?.url || '', /^https:\/\/www\.dit\.go\.th\/th\/news\/press-releases\/2569\//u)
  assert.equal(source?.publishedDate, '2026-02-14')
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), [
    'pak-src-dit-valentine-2026',
    'pak-src-thaipbs-valentine-2024',
    'pak-src-thaitabloid-valentine-2026',
  ])
  assert.equal(
    claim?.publicWording,
    'รายงานวาเลนไทน์ปี 2567 และ 2569 บันทึกสินค้า ราคา จำนวนคน และเสียงผู้ค้าในวันเฉพาะ จึงใช้แทนวันปกติหรือราคาปัจจุบันไม่ได้',
  )
  assert.doesNotMatch(JSON.stringify([document, sourceLedger, claimLedger]), /256708091608134027284|pak-src-dit-mothersday-2024/u)
})

test('Siam uses one live owner milestone page for the 1973 and 1997 chronology', async () => {
  const localeId = '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e'
  const [document, sourceLedger, claimLedger] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'si-src-siam-piwat-milestones')
  const source = sourceLedger.sources.find((row) => row.sourceId === 'si-src-siam-piwat-milestones')
  const claim = claimLedger.claims.find((row) => row.claimId === 'si-claim-retail-layers')
  assert.equal(publicSource?.url, 'https://www.siampiwat.com/EN/group-milestone.php')
  assert.equal(source?.canonicalUrl, publicSource?.url)
  assert.match(source?.evidenceLocator || '', /1973.*Siam Center.*1997.*Siam Discovery.*2013.*2016/u)
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), ['si-src-siam-piwat-milestones'])
  assert.doesNotMatch(JSON.stringify([document, sourceLedger, claimLedger]), /siamcenter\.co\.th\/about-us|siamdiscovery\.co\.th\/about-us/u)
})

test('Ari uses the Lay Lao operator account without the dead Wongnai corroboration', async () => {
  const localeId = '9fd5ff21-20da-431f-8b24-9528124ea504'
  const [document, sourceLedger, claimLedger, researchLog] = await Promise.all([
    locale(localeId),
    ledger(localeId, 'source-ledger.json'),
    ledger(localeId, 'claim-ledger.json'),
    ledger(localeId, 'research-log.json'),
  ])
  const publicSource = document.evidence.sources.find((row) => row.id === 'ari-src-laylao-line')
  const claim = claimLedger.claims.find((row) => row.claimId === 'ari-claim-laylao')
  assert.equal(publicSource?.url, 'https://page.line.me/gni0437x')
  assert.deepEqual(claim?.support?.map((row) => row.sourceId), ['ari-src-laylao-line'])
  assert.equal(sourceLedger.sources.some((row) => row.sourceId === 'ari-src-wongnai-laylao'), false)
  assert.doesNotMatch(JSON.stringify([document, sourceLedger, claimLedger, researchLog]), /wongnai\.com\/restaurants\/lay-lao-ari|ari-src-wongnai-laylao/u)
})
