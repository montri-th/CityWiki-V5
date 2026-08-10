import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import {
  cp,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import test, { after, before } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  copyApprovedFile,
  writeAtomicUnique,
  writeExclusive,
} from '../scripts/publication-file-safety.mjs'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const syncScript = path.join(projectRoot, 'scripts', 'sync-working-release-to-public.mjs')
const auditScript = path.join(projectRoot, 'scripts', 'audit-live-reader-links.mjs')
const promoteScript = path.join(projectRoot, 'scripts', 'promote-public-candidate.mjs')
const readerDataFile = path.join(projectRoot, 'src', 'reader-data.js')
const appFile = path.join(projectRoot, 'src', 'App.jsx')
const currentReleaseId = 'citywiki-bangkok-top100-pipeline-current-2026-08-09'
const candidateReleaseId = 'citywiki-bangkok-top100-pipeline-candidate-2026-08-10'
const governedSelectedLocaleIds = Object.freeze([
  '889ad91b-bd9e-455e-ba65-8ea51083e427',
  '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a',
  '994f1595-71a3-49f4-a216-c4ff1af4f36e',
  'bbe945f8-ca7f-4841-be46-a05dc04a9fc5',
  'e427d510-3e61-4053-a28b-92b4143e7e0b',
].sort())
const governedSelectedLocaleIdSet = new Set(governedSelectedLocaleIds)
const bangRakLocaleId = '184a78b7-c0ed-4f47-825a-7689219dc8b9'
const watMangkonLocaleId = 'b216747d-9d0c-4e7d-a30f-bcfcaa3b4663'
const fixtureLocaleIdByRank = new Map([
  [16, '889ad91b-bd9e-455e-ba65-8ea51083e427'],
  [20, '994f1595-71a3-49f4-a216-c4ff1af4f36e'],
  [26, watMangkonLocaleId],
  [31, 'bbe945f8-ca7f-4841-be46-a05dc04a9fc5'],
  [33, bangRakLocaleId],
  [38, 'e427d510-3e61-4053-a28b-92b4143e7e0b'],
  [95, '8d0a4500-e5fc-40aa-b3f3-b4b2f034e57a'],
])
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const jsonBytes = (value) => Buffer.from(`${JSON.stringify(value, null, 2)}\n`)
const writeJson = (file, value) => writeFile(file, jsonBytes(value))
const readJson = async (file) => JSON.parse(await readFile(file))
const localeId = (rank) => fixtureLocaleIdByRank.get(rank)
  || `00000000-0000-4000-8000-${rank.toString(16).padStart(12, '0')}`
const fixtureBaselinePriorHeroLocaleIds = new Set([
  ...governedSelectedLocaleIds,
  ...Array.from({ length: 100 }, (_, index) => localeId(index + 1))
    .filter((id) => !governedSelectedLocaleIdSet.has(id))
    .slice(0, 30),
])
const run = (script, args) => execFileAsync(process.execPath, [script, ...args], {
  cwd: projectRoot,
  maxBuffer: 8 * 1024 * 1024,
})
const failureText = (error) => `${error?.message || ''}\n${error?.stdout || ''}\n${error?.stderr || ''}`
const rejectsWith = async (promise, pattern) => {
  await assert.rejects(promise, (error) => {
    assert.match(failureText(error), pattern)
    return true
  })
}

const createSourceFixture = async (root) => {
  const workingRoot = path.join(root, 'working')
  const publicDataRoot = path.join(root, 'public', 'data')
  const stageDataRoot = path.join(workingRoot, 'promotion', 'public-data')
  const reportFile = path.join(workingRoot, 'qa', 'candidate-report.json')
  await Promise.all([
    mkdir(path.join(workingRoot, 'locales'), { recursive: true }),
    mkdir(path.join(workingRoot, 'boundaries'), { recursive: true }),
    mkdir(path.join(workingRoot, 'inputs'), { recursive: true }),
    mkdir(path.join(workingRoot, 'qa'), { recursive: true }),
    mkdir(path.join(publicDataRoot, 'releases', currentReleaseId), { recursive: true }),
  ])

  const locales = []
  for (let rank = 1; rank <= 100; rank += 1) {
    const id = localeId(rank)
    const slug = `pipeline-locale-${String(rank).padStart(3, '0')}`
    const selected = governedSelectedLocaleIdSet.has(id)
    const baselinePriorHero = fixtureBaselinePriorHeroLocaleIds.has(id)
    const entry = {
      localeId: id,
      rank,
      slug,
      contentPath: `locales/${id}.json`,
      boundaryPath: `boundaries/${id}.geojson`,
      outputType: 'source_limited_planning_draft',
      rendererVariant: 'adaptive_story',
    }
    locales.push(entry)
    const selectedAsset = {
      status: 'selected_hero_internal',
      directImageUrl: `https://example.com/${id}.jpg`,
      sourcePageUrl: `https://example.com/source/${id}`,
      requiredAttributionText: `Example ${rank}`,
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      usageRightsStatus: 'reviewed_reusable',
      altText: `พื้นที่ทดสอบ ${rank}`,
      caption: `ภาพทดสอบ ${rank}`,
    }
    const document = {
      schemaVersion: 'citywiki-adaptive-public-locale-v2',
      releaseId: currentReleaseId,
      locale: {
        localeId: id,
        rank,
        slug,
        name: { th: `พื้นที่ทดสอบ ${rank}`, en: `Pipeline Locale ${rank}` },
        availableLanguages: ['th', 'en'],
      },
      status: {
        publicationAuthorized: false,
        indexPolicy: 'noindex',
        activationStatus: 'not_active',
        sourcePublicReady: false,
        promotionRequired: true,
        outputType: entry.outputType,
        rendererVariant: entry.rendererVariant,
      },
      body: {
        kind: entry.outputType,
        supportedModules: {},
        localizedContent: {
          en: { schemaVersion: 'citywiki-reader-localization-v1', supportedModules: {} },
        },
      },
      boundary: { geometrySha256: '0'.repeat(64) },
      ...(selected ? {
        media: {
          hero: {
            url: selectedAsset.directImageUrl,
            sourceUrl: selectedAsset.sourcePageUrl,
            credit: selectedAsset.requiredAttributionText,
            licenseUrl: selectedAsset.licenseUrl,
            usageRightsStatus: selectedAsset.usageRightsStatus,
            alt: { th: selectedAsset.altText },
            caption: { th: selectedAsset.caption },
          },
        },
      } : {}),
    }
    const boundary = {
      type: 'Feature',
      id,
      properties: { locale_id: id, rank },
      geometry: {
        type: 'MultiPolygon',
        coordinates: [[[[100, 13], [100.001, 13], [100.001, 13.001], [100, 13]]]],
      },
    }
    const selectionReview = selected
      ? { publicProjectionIncludesMedia: true, heroStatus: 'selected', note: 'Exact reviewed fixture hero.' }
      : {
          publicProjectionIncludesMedia: false,
          note: 'No image is projected by this exact fixture review.',
          ...(baselinePriorHero ? {
            priorHeroDisposition: 'withheld_after_revalidation',
            failedGates: ['exact_original_not_reopened'],
          } : {}),
        }
    const mediaLedger = {
      localeId: id,
      mediaAssets: selected ? [selectedAsset] : [],
      selectionReview,
    }
    const researchRoot = path.join(workingRoot, 'research', id)
    await mkdir(researchRoot, { recursive: true })
    await Promise.all([
      writeJson(path.join(workingRoot, entry.contentPath), document),
      writeJson(path.join(workingRoot, entry.boundaryPath), boundary),
      writeJson(path.join(researchRoot, 'media-ledger.json'), mediaLedger),
    ])
  }

  const manifest = {
    schemaVersion: 'citywiki-adaptive-public-manifest-v2',
    releaseId: currentReleaseId,
    generatedAt: '2026-08-09',
    localeCount: 100,
    publicationAuthorized: false,
    indexPolicy: 'noindex',
    locales,
  }
  await Promise.all([
    writeJson(path.join(publicDataRoot, 'release-manifest.json'), manifest),
    writeFile(path.join(publicDataRoot, 'releases', currentReleaseId, 'preserved.txt'), 'old release\n'),
    writeJson(path.join(workingRoot, 'inputs', 'media-carryforward-35.json'), {
      rows: locales
        .filter((entry) => fixtureBaselinePriorHeroLocaleIds.has(entry.localeId))
        .map((entry) => ({ localeId: entry.localeId })),
    }),
  ])
  return { root, workingRoot, publicDataRoot, stageDataRoot, reportFile }
}

const syncArgs = (fixture) => [
  `--working=${fixture.workingRoot}`,
  `--manifest=${path.join(fixture.publicDataRoot, 'release-manifest.json')}`,
  `--release-id=${candidateReleaseId}`,
  '--generated-at=2026-08-10',
  `--stage-data-root=${fixture.stageDataRoot}`,
  `--report=${fixture.reportFile}`,
]

const createPromotionEvidence = async (fixture, { browserEvidence = null } = {}) => {
  const evidenceRoot = path.join(fixture.root, 'evidence')
  await mkdir(evidenceRoot, { recursive: true })
  const candidateManifestFile = path.join(fixture.stageDataRoot, 'release-manifest.json')
  const candidateManifestBytes = await readFile(candidateManifestFile)
  const candidateManifest = JSON.parse(candidateManifestBytes)
  const candidateManifestSha256 = sha256(candidateManifestBytes)
  const candidateReportBytes = await readFile(fixture.reportFile)
  const candidateReport = JSON.parse(candidateReportBytes)
  const candidateReportSha256 = sha256(candidateReportBytes)
  const readerDataSha256 = sha256(await readFile(readerDataFile))
  const appSha256 = sha256(await readFile(appFile))
  const localeArtifacts = candidateReport.artifacts
    .filter((row) => row.kind === 'locale')
    .map((row) => ({ ...row }))
    .sort((left, right) => left.targetPath.localeCompare(right.targetPath))
  const localeArtifactAggregateSha256 = sha256(localeArtifacts
    .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
    .join(''))

  let browserEvidenceFile = null
  let browserEvidenceSha256 = null
  if (browserEvidence) {
    browserEvidenceFile = path.join(evidenceRoot, 'browser-evidence.json')
    await writeJson(browserEvidenceFile, browserEvidence)
    browserEvidenceSha256 = sha256(await readFile(browserEvidenceFile))
  }
  const auditedAt = new Date().toISOString()
  const liveLinkAudit = {
    schemaVersion: 'citywiki-live-reader-link-audit-v2',
    auditedAt,
    fullCandidateAudit: true,
    manifestSha256: candidateManifestSha256,
    candidateBuildReportSha256: candidateReportSha256,
    candidateArtifactAggregateSha256: candidateReport.artifactAggregateSha256,
    readerDataSha256,
    appSha256,
    localeCount: 100,
    projectedLanguageCount: 200,
    scope: 'all',
    liveProbePerformed: true,
    passed: true,
    uniqueVisibleUrlCount: 0,
    passedUrlCount: 0,
    failedUrlCount: 0,
    issues: [],
    results: [],
    localeArtifacts,
    localeArtifactAggregateSha256,
    browserEvidenceSha256,
    browserEvidenceManifestSha256: browserEvidence?.candidateManifestSha256 || null,
    browserEvidenceCheckedAt: browserEvidence?.checkedAt || null,
    browserEvidenceExpiresAt: browserEvidence?.expiresAt || null,
    browserEvidenceRowCount: browserEvidence?.rows?.length || 0,
    browserEvidenceAppliedCount: browserEvidence ? 1 : 0,
  }
  const liveLinkAuditFile = path.join(evidenceRoot, 'live-link-audit.json')
  await writeJson(liveLinkAuditFile, liveLinkAudit)

  const selectedLocaleIds = candidateManifest.locales
    .filter((entry) => governedSelectedLocaleIdSet.has(entry.localeId))
    .map((entry) => entry.localeId)
    .sort()
  const mediaDispositionReport = {
    schemaVersion: 'citywiki-global-media-disposition-remediation-audit-v1',
    snapshotRecipe: { rowCount: 200, sha256: 'd'.repeat(64) },
    counts: {
      localeCount: 100,
      mediaLedgerCount: 100,
      baselinePriorHeroCount: 35,
      selectedHeroCount: 5,
      nonHeroCount: 95,
      nonHeroSelectionReviewCount: 95,
    },
    expectedSelectedLocaleIds: selectedLocaleIds,
    selectedLocaleIds,
    severityCounts: { P0: 0, P1: 0, P2: 0 },
    passed: true,
    issues: [],
    rows: candidateManifest.locales.map((entry) => ({
      localeId: entry.localeId,
      rank: entry.rank,
      slug: entry.slug,
      baselinePriorHero: fixtureBaselinePriorHeroLocaleIds.has(entry.localeId),
      selectedHeroCount: governedSelectedLocaleIdSet.has(entry.localeId) ? 1 : 0,
      publicHeroPresent: governedSelectedLocaleIdSet.has(entry.localeId),
      selectionReviewPresent: true,
      ...(fixtureBaselinePriorHeroLocaleIds.has(entry.localeId) && !governedSelectedLocaleIdSet.has(entry.localeId) ? {
        priorHeroDisposition: 'withheld_after_revalidation',
        failedGates: ['exact_original_not_reopened'],
      } : {}),
    })),
  }
  const mediaDispositionReportFile = path.join(evidenceRoot, 'media-disposition.json')
  await writeJson(mediaDispositionReportFile, mediaDispositionReport)

  const liveLinkAuditSha256 = sha256(await readFile(liveLinkAuditFile))
  const mediaDispositionReportSha256 = sha256(await readFile(mediaDispositionReportFile))
  const approval = {
    schemaVersion: 'citywiki-public-candidate-independent-approval-v2',
    decision: 'PASS',
    approvedForPublicManifestPromotion: true,
    publicationMutationPerformed: false,
    candidateReleaseId: candidateReleaseId,
    candidateManifestSha256,
    candidateBuildReportSha256: candidateReportSha256,
    artifactAggregateSha256: candidateReport.artifactAggregateSha256,
    artifactCount: 200,
    liveLinkAuditSha256,
    mediaDispositionReportSha256,
    readerDataSha256,
    appSha256,
    browserEvidenceSha256,
    gates: Object.fromEntries([
      'candidateArtifactsExact',
      'readerProjectionPassed',
      'liveVisibleLinksPassed',
      'mediaGovernancePassed',
      'boundaryPackagesExact',
      'fullCandidateTestsPassed',
      'productionBuildPassed',
      'builtSiteVerificationPassed',
    ].map((gate) => [gate, true])),
  }
  const approvalFile = path.join(evidenceRoot, 'approval.json')
  await writeJson(approvalFile, approval)
  return {
    approval,
    approvalFile,
    browserEvidenceFile,
    candidateManifest,
    candidateManifestFile,
    candidateReport,
    evidenceRoot,
    liveLinkAudit,
    liveLinkAuditFile,
    mediaDispositionReport,
    mediaDispositionReportFile,
  }
}

const promotionArgs = async (fixture, evidence, { apply = false } = {}) => {
  const approvalSha256 = sha256(await readFile(evidence.approvalFile))
  const currentManifestSha256 = sha256(await readFile(path.join(fixture.publicDataRoot, 'release-manifest.json')))
  return [
    `--candidate-data-root=${fixture.stageDataRoot}`,
    `--candidate-report=${fixture.reportFile}`,
    `--approval=${evidence.approvalFile}`,
    `--expected-approval-sha256=${approvalSha256}`,
    `--expected-current-manifest-sha256=${currentManifestSha256}`,
    `--live-link-audit=${evidence.liveLinkAuditFile}`,
    `--media-disposition-report=${evidence.mediaDispositionReportFile}`,
    ...(evidence.browserEvidenceFile ? [`--browser-evidence=${evidence.browserEvidenceFile}`] : []),
    `--public-data-root=${fixture.publicDataRoot}`,
    `--receipt=${path.join(fixture.root, 'promotion-receipt.json')}`,
    ...(apply ? ['--apply'] : []),
  ]
}

const writeRepinnedMediaEvidence = async (evidence) => {
  await writeJson(evidence.mediaDispositionReportFile, evidence.mediaDispositionReport)
  evidence.approval.mediaDispositionReportSha256 = sha256(await readFile(evidence.mediaDispositionReportFile))
  await writeJson(evidence.approvalFile, evidence.approval)
}

let suiteRoot
let baseFixture
before(async () => {
  suiteRoot = await realpath(await mkdtemp(path.join(os.tmpdir(), 'citywiki-publication-pipeline-')))
  baseFixture = await createSourceFixture(path.join(suiteRoot, 'base'))
  const result = await run(syncScript, syncArgs(baseFixture))
  assert.match(result.stdout, /"artifactCount": 200/u)
})
after(async () => {
  await rm(suiteRoot, { recursive: true, force: true })
})

const clonedFixture = async (name) => {
  const root = path.join(suiteRoot, name)
  await cp(baseFixture.root, root, { recursive: true })
  return {
    root,
    workingRoot: path.join(root, 'working'),
    publicDataRoot: path.join(root, 'public', 'data'),
    stageDataRoot: path.join(root, 'working', 'promotion', 'public-data'),
    reportFile: path.join(root, 'working', 'qa', 'candidate-report.json'),
  }
}

test('sync stages an exact immutable 100 locale + 100 boundary candidate', async () => {
  const report = await readJson(baseFixture.reportFile)
  assert.equal(report.artifacts.length, 200)
  assert.equal(report.artifacts.filter((row) => row.kind === 'locale').length, 100)
  assert.equal(report.artifacts.filter((row) => row.kind === 'boundary').length, 100)
  assert.equal(new Set(report.artifacts.map((row) => row.targetPath)).size, 200)
  await rejectsWith(run(syncScript, syncArgs(baseFixture)), /immutable candidate release|target already exists/u)
})

test('sync rejects a symlinked stage ancestor without writing through it', async () => {
  const fixture = await clonedFixture('sync-symlink')
  await rm(fixture.stageDataRoot, { recursive: true, force: true })
  const outside = path.join(fixture.root, 'outside-stage')
  await mkdir(outside)
  await mkdir(path.dirname(fixture.stageDataRoot), { recursive: true })
  await symlink(outside, fixture.stageDataRoot, 'dir')
  await rejectsWith(run(syncScript, syncArgs(fixture)), /symlink path component is forbidden/u)
  assert.deepEqual(await readdir(outside), [])
})

test('unique wx writes reject collisions and apply-time drift before a copy', async () => {
  const root = path.join(suiteRoot, 'exclusive-writes')
  await mkdir(root)
  const source = path.join(root, 'source.bin')
  const target = path.join(root, 'target.bin')
  await writeFile(source, 'approved')
  const approved = await readFile(source)
  await writeFile(source, 'drifted!')
  await rejectsWith(copyApprovedFile({
    source,
    target,
    expectedBytes: approved.length,
    expectedSha256: sha256(approved),
    label: 'drift regression',
  }), /apply-time source hash\/size mismatch/u)
  await assert.rejects(lstat(target), { code: 'ENOENT' })

  const exclusive = path.join(root, 'exclusive.bin')
  await writeExclusive(exclusive, Buffer.from('first'), 'exclusive regression')
  await rejectsWith(writeExclusive(exclusive, Buffer.from('second'), 'exclusive regression'), /EEXIST/u)
  const staleFixedTemp = `${path.join(root, 'atomic.json')}.candidate-tmp`
  const outside = path.join(root, 'outside.txt')
  await writeFile(outside, 'untouched')
  await symlink(outside, staleFixedTemp)
  await writeAtomicUnique(path.join(root, 'atomic.json'), Buffer.from('safe'), 'atomic regression')
  assert.equal(await readFile(outside, 'utf8'), 'untouched')
})

test('promotion dry-run validates every evidence pin and performs no public mutation', async () => {
  const fixture = await clonedFixture('promotion-dry-run')
  const evidence = await createPromotionEvidence(fixture)
  const beforeManifest = await readFile(path.join(fixture.publicDataRoot, 'release-manifest.json'))
  const beforeReleases = await readdir(path.join(fixture.publicDataRoot, 'releases'))
  const result = await run(promoteScript, await promotionArgs(fixture, evidence))
  assert.match(result.stdout, /"validated": true/u)
  assert.deepEqual(evidence.mediaDispositionReport.selectedLocaleIds, governedSelectedLocaleIds)
  assert.equal(evidence.mediaDispositionReport.rows.filter((row) => row.selectedHeroCount === 1).length, 5)
  assert.equal(evidence.mediaDispositionReport.rows.filter((row) => row.selectedHeroCount === 0).length, 95)
  assert.equal(
    evidence.mediaDispositionReport.rows.filter((row) => row.baselinePriorHero && row.selectedHeroCount === 0).length,
    30,
  )
  assert.deepEqual(await readFile(path.join(fixture.publicDataRoot, 'release-manifest.json')), beforeManifest)
  assert.deepEqual(await readdir(path.join(fixture.publicDataRoot, 'releases')), beforeReleases)
  await assert.rejects(lstat(path.join(fixture.root, 'promotion-receipt.json')), { code: 'ENOENT' })
})

test('promotion rejects the obsolete seven-hero contract containing Bang Rak and Wat Mangkon', async () => {
  const fixture = await clonedFixture('promotion-obsolete-seven-media')
  const evidence = await createPromotionEvidence(fixture)
  const obsoleteSelectedIds = [...governedSelectedLocaleIds, bangRakLocaleId, watMangkonLocaleId].sort()
  const obsoleteSelectedIdSet = new Set(obsoleteSelectedIds)
  evidence.mediaDispositionReport.counts.selectedHeroCount = 7
  evidence.mediaDispositionReport.counts.nonHeroCount = 93
  evidence.mediaDispositionReport.counts.nonHeroSelectionReviewCount = 93
  evidence.mediaDispositionReport.selectedLocaleIds = obsoleteSelectedIds
  evidence.mediaDispositionReport.expectedSelectedLocaleIds = obsoleteSelectedIds
  evidence.mediaDispositionReport.rows = evidence.mediaDispositionReport.rows.map((row) => ({
    ...row,
    selectedHeroCount: obsoleteSelectedIdSet.has(row.localeId) ? 1 : 0,
    publicHeroPresent: obsoleteSelectedIdSet.has(row.localeId),
  }))
  await writeRepinnedMediaEvidence(evidence)
  await rejectsWith(
    run(promoteScript, await promotionArgs(fixture, evidence)),
    /Media-disposition report is incomplete or failed/u,
  )
})

test('promotion rejects Bang Rak or Wat Mangkon substituted into an otherwise five-hero contract', async (t) => {
  for (const [name, blockedLocaleId] of [
    ['bang-rak', bangRakLocaleId],
    ['wat-mangkon', watMangkonLocaleId],
  ]) {
    await t.test(name, async () => {
      const fixture = await clonedFixture(`promotion-blocked-${name}`)
      const evidence = await createPromotionEvidence(fixture)
      const wrongSelectedIds = [blockedLocaleId, ...governedSelectedLocaleIds.slice(1)].sort()
      const wrongSelectedIdSet = new Set(wrongSelectedIds)
      evidence.mediaDispositionReport.selectedLocaleIds = wrongSelectedIds
      evidence.mediaDispositionReport.expectedSelectedLocaleIds = wrongSelectedIds
      evidence.mediaDispositionReport.rows = evidence.mediaDispositionReport.rows.map((row) => ({
        ...row,
        selectedHeroCount: wrongSelectedIdSet.has(row.localeId) ? 1 : 0,
        publicHeroPresent: wrongSelectedIdSet.has(row.localeId),
      }))
      await writeRepinnedMediaEvidence(evidence)
      await rejectsWith(
        run(promoteScript, await promotionArgs(fixture, evidence)),
        /exact governed five selected locales/u,
      )
    })
  }
})

test('live-link audit v2 pins the full candidate, App and reader in collect-only mode', async () => {
  const fixture = await clonedFixture('live-audit-collect-only')
  const outputFile = path.join(fixture.root, 'live-audit-collect-only.json')
  const manifestFile = path.join(fixture.stageDataRoot, 'release-manifest.json')
  const result = await run(auditScript, [
    `--manifest=${manifestFile}`,
    `--candidate-report=${fixture.reportFile}`,
    '--collect-only',
    '--scope=all',
    `--output=${outputFile}`,
  ])
  assert.match(result.stdout, /"localeCount": 100/u)
  const report = await readJson(outputFile)
  assert.equal(report.schemaVersion, 'citywiki-live-reader-link-audit-v2')
  assert.equal(report.fullCandidateAudit, false)
  assert.equal(report.manifestSha256, sha256(await readFile(manifestFile)))
  assert.equal(report.candidateBuildReportSha256, sha256(await readFile(fixture.reportFile)))
  assert.equal(report.readerDataSha256, sha256(await readFile(readerDataFile)))
  assert.equal(report.appSha256, sha256(await readFile(appFile)))
  assert.equal(report.localeArtifacts.length, 100)
})

test('live-link audit cannot overwrite a governed candidate artifact', async () => {
  const fixture = await clonedFixture('live-audit-output-containment')
  const manifestFile = path.join(fixture.stageDataRoot, 'release-manifest.json')
  const report = await readJson(fixture.reportFile)
  const localeRow = report.artifacts.find((row) => row.kind === 'locale')
  const protectedOutput = path.join(fixture.stageDataRoot, localeRow.targetPath)
  const before = await readFile(protectedOutput)
  await rejectsWith(run(auditScript, [
    `--manifest=${manifestFile}`,
    `--candidate-report=${fixture.reportFile}`,
    '--collect-only',
    '--scope=all',
    `--output=${protectedOutput}`,
  ]), /must not overwrite a governed input or release artifact/u)
  assert.deepEqual(await readFile(protectedOutput), before)
})

test('promotion rejects disconnected, kind-swapped and byte-drifted artifact contracts', async (t) => {
  await t.test('disconnected artifact rows', async () => {
    const fixture = await clonedFixture('promotion-disconnected')
    const evidence = await createPromotionEvidence(fixture)
    const report = await readJson(fixture.reportFile)
    report.artifacts = report.artifacts.map((row, index) => ({
      ...row,
      targetPath: `releases/${candidateReleaseId}/extras/${String(index).padStart(3, '0')}.bin`,
    }))
    report.artifactAggregateSha256 = sha256(report.artifacts
      .sort((left, right) => left.targetPath.localeCompare(right.targetPath))
      .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
      .join(''))
    await writeJson(fixture.reportFile, report)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /extra, duplicate, unsafe or identity-mismatched|exact 100 locale/u,
    )
  })

  await t.test('kind/locale identity swap', async () => {
    const fixture = await clonedFixture('promotion-kind-swap')
    const evidence = await createPromotionEvidence(fixture)
    const report = await readJson(fixture.reportFile)
    report.artifacts[0].kind = report.artifacts[0].kind === 'locale' ? 'boundary' : 'locale'
    await writeJson(fixture.reportFile, report)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /identity-mismatched/u,
    )
  })

  await t.test('candidate artifact byte drift', async () => {
    const fixture = await clonedFixture('promotion-byte-drift')
    const evidence = await createPromotionEvidence(fixture)
    const localeRow = evidence.candidateReport.artifacts.find((row) => row.kind === 'locale')
    await writeFile(path.join(fixture.stageDataRoot, localeRow.targetPath), '{"drift":true}\n')
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /artifact hash\/size mismatch/u,
    )
  })
})

test('promotion rejects symlink ancestors and stale or unpinned approval evidence', async (t) => {
  await t.test('candidate locale symlink', async () => {
    const fixture = await clonedFixture('promotion-symlink')
    const evidence = await createPromotionEvidence(fixture)
    const releaseRoot = path.join(fixture.stageDataRoot, 'releases', candidateReleaseId)
    const originalLocales = path.join(releaseRoot, 'locales')
    const outsideLocales = path.join(fixture.root, 'outside-locales')
    await cp(originalLocales, outsideLocales, { recursive: true })
    await rm(originalLocales, { recursive: true, force: true })
    await symlink(outsideLocales, originalLocales, 'dir')
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /symlink|top-level inventory/u,
    )
  })

  await t.test('stale full live-link audit', async () => {
    const fixture = await clonedFixture('promotion-stale-audit')
    const evidence = await createPromotionEvidence(fixture)
    evidence.liveLinkAudit.auditedAt = new Date(Date.now() - 25 * 60 * 60_000).toISOString()
    await writeJson(evidence.liveLinkAuditFile, evidence.liveLinkAudit)
    evidence.approval.liveLinkAuditSha256 = sha256(await readFile(evidence.liveLinkAuditFile))
    await writeJson(evidence.approvalFile, evidence.approval)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /older than 24 hours/u,
    )
  })

  await t.test('live-link audit missing one candidate locale', async () => {
    const fixture = await clonedFixture('promotion-live-coverage')
    const evidence = await createPromotionEvidence(fixture)
    evidence.liveLinkAudit.localeArtifacts.pop()
    await writeJson(evidence.liveLinkAuditFile, evidence.liveLinkAudit)
    evidence.approval.liveLinkAuditSha256 = sha256(await readFile(evidence.liveLinkAuditFile))
    await writeJson(evidence.approvalFile, evidence.approval)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /not bound to the full candidate|exactly 100/u,
    )
  })

  await t.test('App pin mismatch', async () => {
    const fixture = await clonedFixture('promotion-app-pin')
    const evidence = await createPromotionEvidence(fixture)
    evidence.approval.appSha256 = 'f'.repeat(64)
    await writeJson(evidence.approvalFile, evidence.approval)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /does not pin every exact candidate\/evidence input/u,
    )
  })

  await t.test('media report changed after approval', async () => {
    const fixture = await clonedFixture('promotion-media-pin')
    const evidence = await createPromotionEvidence(fixture)
    evidence.mediaDispositionReport.passed = false
    await writeJson(evidence.mediaDispositionReportFile, evidence.mediaDispositionReport)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /does not pin every exact candidate\/evidence input/u,
    )
  })

  await t.test('malformed media report remains rejected even when re-pinned', async () => {
    const fixture = await clonedFixture('promotion-media-contract')
    const evidence = await createPromotionEvidence(fixture)
    evidence.mediaDispositionReport.counts.selectedHeroCount = 6
    await writeJson(evidence.mediaDispositionReportFile, evidence.mediaDispositionReport)
    evidence.approval.mediaDispositionReportSha256 = sha256(await readFile(evidence.mediaDispositionReportFile))
    await writeJson(evidence.approvalFile, evidence.approval)
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /Media-disposition report is incomplete or failed/u,
    )
  })

  await t.test('browser evidence bound to another manifest', async () => {
    const fixture = await clonedFixture('promotion-browser-manifest')
    const now = Date.now()
    const browserEvidence = {
      schemaVersion: 'citywiki-browser-reopen-evidence-v1',
      candidateManifestSha256: 'e'.repeat(64),
      checkedAt: new Date(now - 60_000).toISOString(),
      expiresAt: new Date(now + 60 * 60_000).toISOString(),
      rows: [{
        url: 'https://example.com/exact-record',
        finalUrl: 'https://example.com/exact-record',
        outcome: 'opened_exact_content',
        transport: 'in_app_browser',
        pageTitle: 'Exact record',
        contentAnchors: ['first exact anchor', 'second exact anchor'],
        allowedAutomatedIssueCodes: ['HTTP_NOT_OK'],
        allowedAutomatedStatuses: ['403'],
      }],
    }
    const evidence = await createPromotionEvidence(fixture, { browserEvidence })
    await rejectsWith(
      run(promoteScript, await promotionArgs(fixture, evidence)),
      /does not match the candidate manifest/u,
    )
  })
})

test('promotion refuses to validate without each required evidence file argument', async () => {
  const fixture = await clonedFixture('promotion-required-evidence')
  const evidence = await createPromotionEvidence(fixture)
  const args = (await promotionArgs(fixture, evidence))
    .filter((entry) => !entry.startsWith('--live-link-audit='))
  await rejectsWith(run(promoteScript, args), /--live-link-audit is required/u)
})

test('promotion apply rehashes the full temp/public release and swaps the manifest last', async () => {
  const fixture = await clonedFixture('promotion-apply')
  const evidence = await createPromotionEvidence(fixture)
  const result = await run(promoteScript, await promotionArgs(fixture, evidence, { apply: true }))
  assert.match(result.stdout, /"manifestWrittenLast": true/u)
  const promotedManifest = await readFile(path.join(fixture.publicDataRoot, 'release-manifest.json'))
  assert.equal(sha256(promotedManifest), sha256(await readFile(evidence.candidateManifestFile)))
  assert.equal(
    await readFile(path.join(fixture.publicDataRoot, 'releases', currentReleaseId, 'preserved.txt'), 'utf8'),
    'old release\n',
  )
  const promotedRoot = path.join(fixture.publicDataRoot, 'releases', candidateReleaseId)
  assert.equal((await readdir(path.join(promotedRoot, 'locales'))).length, 100)
  assert.equal((await readdir(path.join(promotedRoot, 'boundaries'))).length, 100)
  const receipt = await readJson(path.join(fixture.root, 'promotion-receipt.json'))
  assert.equal(receipt.schemaVersion, 'citywiki-public-candidate-promotion-receipt-v2')
  assert.equal(receipt.liveLinkAuditSha256, sha256(await readFile(evidence.liveLinkAuditFile)))
  assert.equal(receipt.mediaDispositionReportSha256, sha256(await readFile(evidence.mediaDispositionReportFile)))
})
