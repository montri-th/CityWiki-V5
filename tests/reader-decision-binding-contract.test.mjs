import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const auditScript = path.join(projectRoot, 'scripts', 'audit-reader-decision-bindings.mjs')
const contractFile = path.join(
  projectRoot,
  'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09/contracts/reader-decision-evidence-binding-v1.json',
)
const localeId = 'reader-decision-fixture'
const claimId = 'fixture-claim'
const sourceId = 'fixture-source'

const bindingMaps = (fieldNames) => ({
  claimRefs: Object.fromEntries(fieldNames.map((field) => [field, [claimId]])),
  sourceRefs: Object.fromEntries(fieldNames.map((field) => [field, [sourceId]])),
  evidenceStatus: Object.fromEntries(fieldNames.map((field) => [field, 'source_bound'])),
})

const makeModules = ({ routeWithheld = true } = {}) => {
  const identityFields = ['truthStatement', 'quickAnswer']
  const decisionFields = ['goodFor', 'lessIdealFor', 'mainFriction']
  const storyFields = ['headline', 'pullLine', 'aftertaste']
  const routeFields = ['arrival', 'timing', 'friction']
  return {
    identity: {
      truthStatement: 'Bound truth',
      quickAnswer: 'Bound answer',
      ...bindingMaps(identityFields),
    },
    decision: {
      goodFor: 'Bound audience',
      lessIdealFor: 'Bound misfit',
      mainFriction: 'The route is withheld until access and return are checked.',
      recommendedDuration: null,
      ...bindingMaps(decisionFields),
    },
    story: {
      headline: 'Bound headline',
      pullLine: 'Bound pull line',
      aftertaste: 'Bound aftertaste',
      ...bindingMaps(storyFields),
    },
    routeDraft: routeWithheld
      ? { routeWithheld: true, stops: [] }
      : {
          routeWithheld: false,
          stops: [],
          arrival: 'Bound arrival',
          timing: 'Bound timing',
          friction: 'Bound route friction',
          ...bindingMaps(routeFields),
        },
  }
}

const makePage = ({ th, en }) => ({
  schemaVersion: 'citywiki-adaptive-public-locale-v2',
  locale: { localeId, slug: 'reader-decision-fixture' },
  status: {
    outputType: 'source_limited_planning_draft',
    activationStatus: 'not_active',
    publicationAuthorized: false,
    indexPolicy: 'noindex',
  },
  body: {
    supportedModules: th,
    localizedContent: { en: { supportedModules: en } },
  },
  evidence: {
    sources: [{ id: sourceId }],
  },
})

const runFixture = async (page) => {
  const releaseRoot = await mkdtemp(path.join(os.tmpdir(), 'citywiki-reader-decision-'))
  const researchRoot = path.join(releaseRoot, 'research', localeId)
  await mkdir(path.join(releaseRoot, 'locales'), { recursive: true })
  await mkdir(path.join(releaseRoot, 'contracts'), { recursive: true })
  await mkdir(researchRoot, { recursive: true })
  await writeFile(
    path.join(releaseRoot, 'contracts', 'reader-decision-evidence-binding-v1.json'),
    await readFile(contractFile),
  )
  await writeFile(path.join(releaseRoot, 'locales', `${localeId}.json`), `${JSON.stringify(page)}\n`)
  await writeFile(path.join(researchRoot, 'claim-ledger.json'), `${JSON.stringify({ claims: [{ claimId }] })}\n`)
  await writeFile(path.join(researchRoot, 'source-ledger.json'), `${JSON.stringify({ sources: [{ sourceId }] })}\n`)
  const outputFile = path.join(releaseRoot, 'audit.json')
  const run = spawnSync(process.execPath, [auditScript, `--release=${releaseRoot}`, `--output=${outputFile}`], {
    cwd: projectRoot,
    encoding: 'utf8',
  })
  const report = JSON.parse(await readFile(outputFile, 'utf8'))
  return { releaseRoot, run, report }
}

test('contract makes route utility fields conditional when the route is withheld', async () => {
  const contract = JSON.parse(await readFile(contractFile, 'utf8'))
  assert.equal('routeDraft' in contract.requiredModuleKeys, false)
  for (const field of ['arrival', 'timing', 'friction']) {
    assert.match(contract.conditionalModuleKeys[`routeDraft.${field}`], /may be absent when routeWithheld is true/u)
  }
  assert.match(contract.conditionalModuleKeys['routeDraft.mapNote'], /unboundPurelyNavigationalValues\.routeDraft\.mapNote/u)
  assert.match(contract.conditionalModuleKeys['routeDraft.title'], /whether the route is active or withheld/u)
  assert.deepEqual(contract.unboundPurelyNavigationalValues['routeDraft.mapNote'], {
    th: ['หน้านี้ยังไม่แสดงแผนที่เส้นทาง'],
    en: ['This page does not show a route map'],
  })
  assert.equal(contract.moduleMapBinding.allowedEvidenceStatusValues.includes('source_bound'), true)
  assert.equal(contract.moduleMapBinding.allowedEvidenceStatusValues.includes('editorial_route_scope_from_bound_claims'), true)
  assert.equal(contract.moduleMapBinding.allowedEvidenceStatusValues.includes('invented_status'), false)
  assert.deepEqual(contract.routeStopBinding.allowedEvidenceStatusValues, [
    'source_bound',
    'source_bound_with_live_conditions',
    'controlled_spillover_source_bound',
  ])
})

test('minimal bilingual withheld route passes without empty citation shells', async () => {
  const modules = makeModules()
  const fixture = await runFixture(makePage({ th: structuredClone(modules), en: structuredClone(modules) }))
  try {
    assert.equal(fixture.run.status, 0, fixture.run.stderr || fixture.run.stdout)
    assert.deepEqual(fixture.report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a surfaced withheld-route utility field still requires complete bindings', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.arrival = 'This optional arrival is reader-visible.'
  en.routeDraft.arrival = 'This optional arrival is reader-visible.'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_claim_refs_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'arrival'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('an active route fails when a required utility value is missing', async () => {
  const th = makeModules({ routeWithheld: false })
  const en = makeModules({ routeWithheld: false })
  delete th.routeDraft.timing
  delete en.routeDraft.timing
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_value_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'timing'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('Thai and English withheld routes must expose the same optional utility fields', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.arrival = 'Bound optional arrival.'
  Object.assign(th.routeDraft, bindingMaps(['arrival']))
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'bilingual_reader_field_presence_divergence'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'arrival'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a surfaced factual map note requires complete bindings even when the route is withheld', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.mapNote = 'จุดที่กล่าวถึงอยู่ข้ามขอบเขตอ้างอิงและยังไม่มีทางเข้าที่ตรวจครบ'
  en.routeDraft.mapNote = 'The named point sits beyond the reference boundary and lacks a verified approach.'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_claim_refs_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'mapNote'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a purely navigational map-note status may remain unbound', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.mapNote = 'หน้านี้ยังไม่แสดงแผนที่เส้นทาง'
  en.routeDraft.mapNote = 'This page does not show a route map'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 0, fixture.run.stderr || fixture.run.stdout)
    assert.deepEqual(fixture.report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a factual route title is bound while a purely navigational title may remain unbound', async () => {
  const factualTh = makeModules()
  const factualEn = makeModules()
  factualTh.routeDraft.title = 'สถานีอยู่ภายนอกเส้นอ้างอิงของพื้นที่นี้'
  factualEn.routeDraft.title = 'The station is outside this page boundary'
  const failedFixture = await runFixture(makePage({ th: factualTh, en: factualEn }))
  try {
    assert.equal(failedFixture.run.status, 1)
    assert.equal(failedFixture.report.issues.some((issue) => (
      issue.code === 'reader_field_source_refs_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'title'
    )), true)
  } finally {
    await rm(failedFixture.releaseRoot, { recursive: true, force: true })
  }

  const navigationalTh = makeModules()
  const navigationalEn = makeModules()
  navigationalTh.routeDraft.title = 'หน้านี้ยังไม่ให้เส้นทางเดิน'
  navigationalEn.routeDraft.title = 'This page does not yet offer a walking route'
  const passedFixture = await runFixture(makePage({ th: navigationalTh, en: navigationalEn }))
  try {
    assert.equal(passedFixture.run.status, 0, passedFixture.run.stderr || passedFixture.run.stdout)
    assert.deepEqual(passedFixture.report.severityCounts, { P0: 0, P1: 0, P2: 0 })
  } finally {
    await rm(passedFixture.releaseRoot, { recursive: true, force: true })
  }
})

test('route vocabulary cannot hide an unbound factual boundary title', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.title = 'เส้นทางนี้ข้ามออกนอกขอบเขตอ้างอิง'
  en.routeDraft.title = 'This route crosses outside the reference boundary'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_claim_refs_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'title'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a factual boundary or private-access claim cannot hide inside a navigational title frame', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.title = 'ยังไม่ประกอบสถานีที่อยู่นอกขอบเขตและทางเข้าที่ปิดเป็นเส้นทางเดียว'
  en.routeDraft.title = 'Do not join the station outside the boundary and the private gate into one route yet'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_claim_refs_missing'
      && issue.detail?.moduleName === 'routeDraft'
      && issue.detail?.fieldName === 'title'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('an orphan optional binding key cannot survive without a reader value and sibling maps', async () => {
  const th = makeModules()
  const en = makeModules()
  th.routeDraft.claimRefs = { mapNote: ['claim-1'] }
  en.routeDraft.claimRefs = { mapNote: ['claim-1'] }
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    for (const code of [
      'reader_field_value_missing',
      'reader_field_source_refs_missing',
      'reader_field_evidence_status_missing',
    ]) {
      assert.equal(fixture.report.issues.some((issue) => (
        issue.code === code
        && issue.detail?.moduleName === 'routeDraft'
        && issue.detail?.fieldName === 'mapNote'
      )), true, code)
    }
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('module evidence status must be one of the contract-enumerated values', async () => {
  const th = makeModules()
  const en = makeModules()
  th.identity.evidenceStatus.truthStatement = 'invented_status'
  en.identity.evidenceStatus.truthStatement = 'invented_status'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'reader_field_evidence_status_invalid'
      && issue.detail?.moduleName === 'identity'
      && issue.detail?.fieldName === 'truthStatement'
      && issue.detail?.evidenceStatus === 'invented_status'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('route-stop bindings resolve and use only the route-stop status enum', async () => {
  const th = makeModules({ routeWithheld: false })
  const en = makeModules({ routeWithheld: false })
  const invalidStop = {
    candidateId: 'fixture-stop',
    role: 'Named place',
    claimRefs: ['missing-claim'],
    sourceRefs: ['missing-source'],
    evidenceStatus: 'invented_route_status',
  }
  th.routeDraft.stops = [structuredClone(invalidStop)]
  en.routeDraft.stops = [structuredClone(invalidStop)]
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    for (const code of [
      'route_stop_evidence_status_invalid',
      'route_stop_claim_ref_unresolved',
      'route_stop_source_ref_unresolved',
    ]) {
      assert.equal(fixture.report.issues.some((issue) => (
        issue.code === code && issue.detail?.candidateId === 'fixture-stop'
      )), true, code)
    }
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('legacy route-stop sourceIds must remain an array matching sourceRefs', async () => {
  const th = makeModules({ routeWithheld: false })
  const en = makeModules({ routeWithheld: false })
  const stop = {
    candidateId: 'fixture-stop',
    role: 'Named place',
    claimRefs: [claimId],
    sourceRefs: [sourceId],
    sourceIds: sourceId,
    evidenceStatus: 'source_bound',
  }
  th.routeDraft.stops = [structuredClone(stop)]
  en.routeDraft.stops = [structuredClone(stop)]
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'route_stop_source_ids_refs_diverge'
      && issue.detail?.candidateId === 'fixture-stop'
      && issue.detail?.sourceIds === sourceId
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a withheld route rejects visit CTA fields wherever legacy modules may place them', async () => {
  const th = makeModules()
  const en = makeModules()
  th.decision.visitCta = 'Visit now and follow this page.'
  en.decision.visitCta = 'Visit now and follow this page.'
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'withheld_route_visit_cta_present'
      && issue.detail?.location === 'decision'
      && issue.detail?.fieldName === 'visitCta'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('a withheld route requires an explicit empty stops array and explicit null duration', async () => {
  const th = makeModules()
  const en = makeModules()
  delete th.routeDraft.stops
  delete en.routeDraft.stops
  delete th.decision.recommendedDuration
  delete en.decision.recommendedDuration
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'withheld_route_contains_stops_or_duration'
      && issue.detail?.stopsIsArray === false
      && issue.detail?.hasRecommendedDurationField === false
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('Thai and English must agree on whether the route is withheld', async () => {
  const th = makeModules({ routeWithheld: true })
  const en = makeModules({ routeWithheld: false })
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'bilingual_route_withheld_divergence'
      && issue.detail?.thRouteWithheld === true
      && issue.detail?.enRouteWithheld === false
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('bilingual route stops must use the same evidence status', async () => {
  const th = makeModules({ routeWithheld: false })
  const en = makeModules({ routeWithheld: false })
  const stop = {
    candidateId: 'fixture-stop',
    role: 'Named place',
    claimRefs: [claimId],
    sourceRefs: [sourceId],
    evidenceStatus: 'source_bound',
  }
  th.routeDraft.stops = [structuredClone(stop)]
  en.routeDraft.stops = [{ ...structuredClone(stop), evidenceStatus: 'controlled_spillover_source_bound' }]
  const fixture = await runFixture(makePage({ th, en }))
  try {
    assert.equal(fixture.run.status, 1)
    assert.equal(fixture.report.issues.some((issue) => (
      issue.code === 'bilingual_route_stop_binding_divergence'
      && issue.detail?.candidateId === 'fixture-stop'
    )), true)
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})

test('source-limited pages remain inactive, unauthorized and noindex', async () => {
  const modules = makeModules()
  const page = makePage({ th: structuredClone(modules), en: structuredClone(modules) })
  page.status.activationStatus = 'active'
  page.status.publicationAuthorized = true
  page.status.indexPolicy = 'index'
  const fixture = await runFixture(page)
  try {
    assert.equal(fixture.run.status, 1)
    for (const code of [
      'source_limited_activation_status_not_inactive',
      'source_limited_publication_authorized',
      'source_limited_index_policy_not_noindex',
    ]) {
      assert.equal(fixture.report.issues.some((issue) => issue.code === code), true, code)
    }
  } finally {
    await rm(fixture.releaseRoot, { recursive: true, force: true })
  }
})
