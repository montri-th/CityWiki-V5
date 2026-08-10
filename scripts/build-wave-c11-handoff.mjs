#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const release = path.join(root, 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const qa = path.join(release, 'qa')
const rows = [
  ['b1d3a414-359c-487c-9ff1-a383ce6e6d75', 'entity_resolution_pack'],
  ['deff5057-ff5e-43fc-bd4f-1c2ae0719719', 'entity_resolution_pack'],
  ['1eba4285-b0f8-4f67-8c1c-13f92c307ac9', 'field_verification_pack'],
  ['5d23d51b-af54-4bed-b6bd-5595782155d2', 'field_verification_pack'],
  ['f4746f48-02a1-4750-b4b8-c8413e8ac700', 'field_verification_pack'],
]
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`

const testRun = spawnSync(process.execPath, ['--test', path.join(root, 'tests/c11-entity-resolution-contract.test.mjs')], { cwd: root, encoding: 'utf8' })
if (testRun.status !== 0) throw new Error(`C11 tests failed: ${testRun.stderr || testRun.stdout}`)
const auditFile = path.join(qa, 'wave-c11-audit-summary.json')
const audit = await load(auditFile)
if (audit.mechanicalChecksPassed !== true || audit.independentPassClaim !== false || audit.publicationAuthorized !== false || audit.safeToPromote !== false) {
  throw new Error('C11 audit is not in the required mechanical-PASS, no-independent-claim, fail-closed state')
}
const manifestFile = path.join(qa, 'wave-c11-build-manifest.json')
const manifest = await load(manifestFile)
if (manifest.policy?.independentPassClaim !== false || manifest.policy?.publicationAuthorized !== false || manifest.localeCount !== 5) throw new Error('C11 manifest policy or locale count mismatch')

const locales = await Promise.all(rows.map(async ([localeId, expectedOutputType]) => {
  const localeFile = path.join(release, 'locales', `${localeId}.json`)
  const boundaryFile = path.join(release, 'boundaries', `${localeId}.geojson`)
  const spatialFile = path.join(release, 'research', localeId, 'spatial-discovery.json')
  const supplementalFiles = {
    gapLedger: path.join(release, 'research', localeId, 'gap-ledger.json'),
    readerDecisionBindings: path.join(release, 'research', localeId, 'reader-decision-bindings.json'),
    localizationDossier: path.join(release, 'research', localeId, 'localization-dossier.json'),
  }
  const localeBytes = await readFile(localeFile)
  const boundaryBytes = await readFile(boundaryFile)
  const spatialBytes = await readFile(spatialFile)
  const supplemental = Object.fromEntries(await Promise.all(Object.entries(supplementalFiles).map(async ([key, file]) => {
    const bytes = await readFile(file)
    return [key, { path: path.relative(release, file), sha256: sha256(bytes), bytes: bytes.length }]
  })))
  const page = JSON.parse(localeBytes)
  const spatial = JSON.parse(spatialBytes)
  if (page.status?.outputType !== expectedOutputType) throw new Error(`${localeId}: output type mismatch`)
  return {
    localeId,
    slug: page.locale.slug,
    outputType: page.status.outputType,
    locale: { path: path.relative(release, localeFile), sha256: sha256(localeBytes), bytes: localeBytes.length },
    boundary: { path: path.relative(release, boundaryFile), sha256: sha256(boundaryBytes), bytes: boundaryBytes.length },
    spatialDiscovery: { path: path.relative(release, spatialFile), sha256: sha256(spatialBytes), bytes: spatialBytes.length, candidateCount: spatial.candidateCount, relationCounts: spatial.relationCounts, entityResolutionChange: spatial.entityResolutionChange },
    supplementalSidecars: supplemental,
    selectedAnchorCount: 0,
    routeStopCount: 0,
    recommendedDuration: null,
    selectedHeroCount: 0,
  }
}))

const contractFile = path.join(release, 'contracts/c11-entity-noticing-respect-evidence-v1.json')
const spatialInputFile = path.join(release, 'inputs/c11-spatial-discovery.json')
const handoff = {
  schemaVersion: 'citywiki-wave-c11-checksummed-handoff-v1',
  releaseId: path.basename(release),
  generatedAt: new Date().toISOString(),
  cohort: 'C11',
  localeCount: 5,
  distribution: { entity_resolution_pack: 2, field_verification_pack: 3 },
  reviewState: {
    mechanicalChecksPassed: true,
    independentPassClaim: false,
    independentReviewCompleted: false,
    publicationAuthorized: false,
    safeToPromote: false,
  },
  policy: {
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    publicationAuthorized: false,
    selectedAnchorCount: 0,
    routeStopCount: 0,
    recommendedDuration: null,
    selectedHeroCount: 0,
  },
  promptAndContractBindings: {
    mayV2Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    cityWikiV24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
    buildManifestSha256: sha256(await readFile(manifestFile)),
    auditSummarySha256: sha256(await readFile(auditFile)),
    c11EntityFieldNoticingRespectContractSha256: sha256(await readFile(contractFile)),
    c11RingAssistedSpatialDiscoveryInputSha256: sha256(await readFile(spatialInputFile)),
  },
  geometryDiscoveryPolicy: 'Exact MultiPolygon containment, including components and holes, was used locally to classify point leads as contained, near-edge or outside. Names, categories, address text and map points remain discovery leads only and do not establish identity, boundary status, history, consensus, current operation, access, route or duration.',
  blockers: [
    { code: 'INDEPENDENT_REVIEW_NOT_COMPLETED', locales: rows.map(([localeId]) => localeId), effect: 'No independent exact-prose PASS is claimed.' },
    { code: 'ENTITY_OWNER_AND_GRAIN_UNRESOLVED', locales: rows.filter(([, type]) => type === 'entity_resolution_pack').map(([localeId]) => localeId), effect: 'The intended owner and scale of the supplied name remain unresolved.' },
    { code: 'FIELD_PATH_AND_RETURN_UNVERIFIED', locales: rows.filter(([, type]) => type === 'field_verification_pack').map(([localeId]) => localeId), effect: 'Thresholds, crossings, surfaces, step-free continuity and return remain unverified end to end.' },
    { code: 'MEDIA_CLEARANCE_NOT_COMPLETED', locales: rows.map(([localeId]) => localeId), effect: 'No exact original passed rights, camera-location, containment, currentness, dignity and story-fit review.' },
    { code: 'PUBLICATION_FAIL_CLOSED', locales: rows.map(([localeId]) => localeId), effect: 'All files remain not_active, noindex and publicationAuthorized false.' },
  ],
  locales,
}
const output = path.join(qa, 'wave-c11-sha256-handoff.json')
await writeFile(output, serialize(handoff), 'utf8')
const outputSha256 = sha256(await readFile(output))
const checksumFile = path.join(qa, 'wave-c11-sha256-handoff.sha256')
await writeFile(checksumFile, `${outputSha256}  ${path.basename(output)}\n`, 'utf8')
console.log(JSON.stringify({ output, checksumFile, sha256: outputSha256, localeCount: locales.length, independentPassClaim: false, publicationAuthorized: false }, null, 2))
