import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.join(
  projectRoot,
  'working',
  'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const inventory = JSON.parse(
  await readFile(path.join(releaseRoot, 'inputs', 'locale-inventory.json'), 'utf8'),
)
const byId = new Map(inventory.rows.map((row) => [row.localeId, row]))

const selections = {
  waveA: [
    'a1bc9581-28a1-4724-9b47-a6b57a1fa144',
    'b03c1328-a456-495d-b627-b82b9a605228',
    '5b92c50c-995b-4448-bab5-4c08ee15de84',
    '547b2f5e-c2d7-4fd1-9877-6ba9c06d4db3',
    'acb4b4c3-c5ac-4e77-aeb1-e91f3d81a6d9',
    '8d8ed740-cd31-4b6a-859f-096f1f3d0b0e',
    '1d671f78-108c-4bcb-9da8-a29a3117e931',
    'e3f25f1e-35ab-4225-9cef-785b12612c98',
  ],
  waveB: [
    'e2ec0203-c151-4807-9b76-8d14118b4ccd',
    'b17d05e7-dc90-4d19-8764-66d667308ae4',
    'a61a6aad-4356-429b-b88f-f3df5b498a6f',
    '5ddd1186-4a1f-4fa9-bbc3-3dbcbfcb87d7',
    '9ec17d9a-fd08-4560-99fd-0821a13d20b2',
    '3f466d2d-9c21-4178-acfc-99ced90f1b03',
    '95bf643e-28dc-478a-9b26-d76137c6d952',
    '573e5a01-6b63-4ef5-970d-2b52964764d4',
    'e8e26c3f-03ff-451a-a987-64d3752ff9a0',
    '05a6ee3f-b59d-41f4-865f-261122e86a2d',
    '78d0cc92-a03b-471e-8dd8-84039ee31f2a',
    'b4f15463-2ce0-49b8-8b8a-5f0bba2a2015',
  ],
}

const selected = new Set([...selections.waveA, ...selections.waveB])
for (const id of selected) {
  if (!byId.has(id)) throw new Error(`Unknown selected locale ${id}`)
}
if (selected.size !== 20) throw new Error(`Expected 20 calibration/pilot locales; got ${selected.size}`)

const projectRow = (row) => ({
  rank: row.rank,
  localeId: row.localeId,
  slug: row.slug,
  name: { th: row.names.th, en: row.names.en },
  baselineOutputType: row.current.cohort,
  geometryStatus: row.boundary.status,
  querySeeds: row.querySeeds,
  pilotCacheAvailable: row.pilot.available,
})
const unit = (unitId, phase, rows) => ({
  unitId,
  phase,
  localeCount: rows.length,
  writeScope: rows.map((row) => `research/${row.localeId}/`),
  locales: rows.map(projectRow),
})

const waveARows = selections.waveA.map((id) => byId.get(id))
const waveBRows = selections.waveB.map((id) => byId.get(id))

const remaining = inventory.rows.filter((row) => !selected.has(row.localeId))
const cohortOrder = [
  'source_limited_planning_draft',
  'entity_resolution_pack',
  'field_verification_pack',
]
const buckets = Object.fromEntries(cohortOrder.map((cohort) => [cohort, []]))
for (const row of remaining) buckets[row.current.cohort].push(row)
for (const rows of Object.values(buckets)) rows.sort((a, b) => a.rank - b.rank)

const productionWaves = [[], [], [], []]
let waveCursor = 0
for (const cohort of cohortOrder) {
  for (const row of buckets[cohort]) {
    while (productionWaves[waveCursor].length >= 20) waveCursor = (waveCursor + 1) % 4
    productionWaves[waveCursor].push(row)
    waveCursor = (waveCursor + 1) % 4
  }
}
for (const rows of productionWaves) rows.sort((a, b) => a.rank - b.rank)

const workUnits = [
  unit('A1', 'wave_a_calibration', waveARows.slice(0, 4)),
  unit('A2', 'wave_a_calibration', waveARows.slice(4, 8)),
  unit('B1', 'wave_b_pilot', waveBRows.slice(0, 4)),
  unit('B2', 'wave_b_pilot', waveBRows.slice(4, 8)),
  unit('B3', 'wave_b_pilot', waveBRows.slice(8, 12)),
]
for (let waveIndex = 0; waveIndex < productionWaves.length; waveIndex += 1) {
  const rows = productionWaves[waveIndex]
  if (rows.length !== 20) throw new Error(`Production wave ${waveIndex + 1} has ${rows.length}, expected 20`)
  for (let offset = 0; offset < rows.length; offset += 5) {
    workUnits.push(
      unit(
        `${String.fromCharCode(67 + waveIndex)}${offset / 5 + 1}`,
        `wave_${String.fromCharCode(99 + waveIndex)}_production`,
        rows.slice(offset, offset + 5),
      ),
    )
  }
}

const output = {
  schemaVersion: 'citywiki-research-work-units-v1',
  releaseId: 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
  generatedAt: '2026-08-09',
  policy: {
    waveA: '8 deliberately varied calibration locales; freeze systemic fixes before continuing.',
    waveB: '12 pilot locales; blind-score and cross-locale red-team before production.',
    production: 'Four waves of 20; each contains four locale-scoped five-locale work units.',
    unitOwnership: 'A worker writes only the listed locale research directories; the coordinator owns release manifests and accumulated QA.',
    advancement: 'Do not advance while any P0 remains or a repeated P1 lacks a systemic fix.',
  },
  accounting: {
    waveACount: waveARows.length,
    waveBCount: waveBRows.length,
    productionCounts: productionWaves.map((rows) => rows.length),
    total: workUnits.reduce((sum, item) => sum + item.localeCount, 0),
  },
  workUnits,
}
if (output.accounting.total !== 100) throw new Error(`Work-unit accounting is ${output.accounting.total}`)

const outputPath = path.join(releaseRoot, 'inputs', 'research-work-units.json')
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ outputPath, unitCount: workUnits.length, accounting: output.accounting }))
