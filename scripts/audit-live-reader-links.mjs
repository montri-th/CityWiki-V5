#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  applyBrowserEvidence,
  responseExpectsPdf,
  validateBrowserEvidence,
} from './live-reader-link-policy.mjs'
import {
  assertCanonicalContained,
  assertNoSymlinkAncestors,
  assertSafeDirectory,
  readRegularBytes,
  writeAtomicUnique,
} from './publication-file-safety.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const arg = (name) => process.argv.find((value) => value.startsWith(`--${name}=`))?.slice(name.length + 3)
const manifestArg = arg('manifest')
const releaseArg = arg('release')
const outputArg = arg('output')
const browserEvidenceArg = arg('browser-evidence')
const candidateReportArg = arg('candidate-report')
const collectOnly = process.argv.includes('--collect-only')
const scope = arg('scope') || 'all'
const requestedLocaleIds = new Set(
  process.argv
    .filter((value) => value.startsWith('--locale='))
    .flatMap((value) => value.slice('--locale='.length).split(','))
    .map((value) => value.trim())
    .filter(Boolean),
)
const timeoutMs = Number(arg('timeout-ms') || 25_000)
const sampleLimit = Number(arg('sample-bytes') || 131_072)
const concurrency = Number(arg('concurrency') || 6)
const attempts = Number(arg('attempts') || 2)

if (manifestArg && releaseArg) throw new Error('Use either --manifest or --release, not both')
if (![timeoutMs, sampleLimit, concurrency, attempts].every(Number.isSafeInteger)) {
  throw new Error('Timeout, sample size, concurrency and attempts must be integers')
}
if (timeoutMs < 1_000 || sampleLimit < 1_024 || concurrency < 1 || attempts < 1) {
  throw new Error('Invalid live-link audit limits')
}
if (!['all', 'cards'].includes(scope)) throw new Error('Live-link scope must be all or cards')

const defaultRelease = 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const manifestFile = manifestArg ? path.resolve(projectRoot, manifestArg) : null
const directReleaseRoot = releaseArg ? path.resolve(projectRoot, releaseArg) : path.resolve(projectRoot, defaultRelease)
const outputFile = outputArg ? path.resolve(projectRoot, outputArg) : null
const browserEvidenceFile = browserEvidenceArg ? path.resolve(projectRoot, browserEvidenceArg) : null
const candidateReportFile = candidateReportArg ? path.resolve(projectRoot, candidateReportArg) : null
const readerDataFile = path.join(projectRoot, 'src', 'reader-data.js')
const appFile = path.join(projectRoot, 'src', 'App.jsx')
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const parseJson = (bytes, label) => {
  try {
    return JSON.parse(bytes)
  } catch (error) {
    throw new Error(`${label}: invalid JSON: ${error.message}`)
  }
}
const readJson = async (file, label = file) => parseJson(await readRegularBytes(file, label), label)
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const releaseIdPattern = /^citywiki-bangkok-top100-[a-z0-9-]+-20\d{2}-\d{2}-\d{2}$/u
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u

const readerDataBytesAtStart = await readRegularBytes(readerDataFile, 'reader-data source')
const appBytesAtStart = await readRegularBytes(appFile, 'App source')
const readerDataSha256 = sha256(readerDataBytesAtStart)
const appSha256 = sha256(appBytesAtStart)
const { outputDocumentToStory } = await import('../src/reader-data.js')
if (sha256(await readRegularBytes(readerDataFile, 'post-import reader-data source')) !== readerDataSha256) {
  throw new Error('Reader-data source drifted while its audit projection code was loading')
}

let releaseRoot
let entries
let inputManifest = null
let inputManifestSha256 = null
let inputManifestBytes = null
let candidateReport = null
let candidateReportBytes = null
let candidateReportSha256 = null
if (manifestFile) {
  inputManifestBytes = await readRegularBytes(manifestFile, 'candidate manifest')
  inputManifestSha256 = sha256(inputManifestBytes)
  inputManifest = parseJson(inputManifestBytes, 'candidate manifest')
  if (
    inputManifest.schemaVersion !== 'citywiki-adaptive-public-manifest-v2'
    || !releaseIdPattern.test(inputManifest.releaseId || '')
    || !Array.isArray(inputManifest.locales)
    || inputManifest.locales.length !== 100
    || inputManifest.localeCount !== 100
  ) {
    throw new Error('Manifest must contain exactly 100 locales')
  }
  releaseRoot = path.join(path.dirname(manifestFile), 'releases', inputManifest.releaseId)
  await assertSafeDirectory(path.dirname(manifestFile), 'candidate data root')
  await assertCanonicalContained(path.dirname(manifestFile), releaseRoot, 'candidate release root')
  await assertSafeDirectory(releaseRoot, 'candidate release root')
  entries = inputManifest.locales
  const localeIds = new Set()
  const ranks = new Set()
  const slugs = new Set()
  for (const entry of entries) {
    if (
      !uuidPattern.test(entry.localeId || '')
      || !Number.isSafeInteger(entry.rank)
      || entry.rank < 1
      || entry.rank > 100
      || !slugPattern.test(entry.slug || '')
      || localeIds.has(entry.localeId)
      || ranks.has(entry.rank)
      || slugs.has(entry.slug)
      || entry.contentPath !== `locales/${entry.localeId}.json`
      || entry.boundaryPath !== `boundaries/${entry.localeId}.geojson`
    ) {
      throw new Error(`Manifest contains an unsafe or duplicate locale entry: ${entry.localeId || 'unknown'}`)
    }
    localeIds.add(entry.localeId)
    ranks.add(entry.rank)
    slugs.add(entry.slug)
  }
  if (candidateReportFile) {
    candidateReportBytes = await readRegularBytes(candidateReportFile, 'candidate build report')
    candidateReportSha256 = sha256(candidateReportBytes)
    candidateReport = parseJson(candidateReportBytes, 'candidate build report')
    if (
      candidateReport.schemaVersion !== 'citywiki-working-to-public-candidate-v2'
      || candidateReport.candidateReleaseId !== inputManifest.releaseId
      || candidateReport.candidateManifestSha256 !== inputManifestSha256
      || candidateReport.localeCount !== 100
      || candidateReport.artifactCount !== 200
      || !/^[a-f0-9]{64}$/u.test(candidateReport.artifactAggregateSha256 || '')
    ) {
      throw new Error('Candidate build report does not pin the exact manifest and 200 artifacts')
    }
  }
} else {
  if (candidateReportFile) throw new Error('--candidate-report requires --manifest')
  releaseRoot = directReleaseRoot
  await assertSafeDirectory(releaseRoot, 'direct release root')
  const files = (await readdir(path.join(releaseRoot, 'locales')))
    .filter((name) => name.endsWith('.json'))
    .sort()
  entries = await Promise.all(files.map(async (name) => {
    const document = await readJson(path.join(releaseRoot, 'locales', name), `direct locale ${name}`)
    return {
      localeId: document.locale?.localeId || name.slice(0, -5),
      slug: document.locale?.slug,
      rank: document.locale?.rank,
      contentPath: `locales/${name}`,
    }
  }))
}

let browserEvidenceByUrl = new Map()
let browserEvidenceSha256 = null
let browserEvidence = null
if (browserEvidenceFile) {
  if (!manifestFile) throw new Error('Browser evidence is allowed only with a hash-pinned candidate manifest')
  const browserEvidenceBytes = await readRegularBytes(browserEvidenceFile, 'browser evidence')
  browserEvidenceSha256 = sha256(browserEvidenceBytes)
  browserEvidence = parseJson(browserEvidenceBytes, 'browser evidence')
  browserEvidenceByUrl = validateBrowserEvidence({
    evidence: browserEvidence,
    manifestSha256: inputManifestSha256,
  })
}

if (requestedLocaleIds.size) {
  entries = entries.filter((entry) => requestedLocaleIds.has(entry.localeId))
  const found = new Set(entries.map((entry) => entry.localeId))
  const missing = [...requestedLocaleIds].filter((localeId) => !found.has(localeId))
  if (missing.length) throw new Error(`Requested locale IDs are missing: ${missing.join(', ')}`)
} else if (entries.length !== 100) {
  throw new Error(`Expected 100 locales, received ${entries.length}`)
}

const links = new Map()
const localeArtifacts = []
const candidateLocaleArtifactByPath = new Map()
if (candidateReport) {
  if (!Array.isArray(candidateReport.artifacts) || candidateReport.artifacts.length !== 200) {
    throw new Error('Candidate build report must contain exactly 200 artifact rows')
  }
  for (const [index, row] of candidateReport.artifacts.entries()) {
    if (!['locale', 'boundary'].includes(row?.kind)) {
      throw new Error(`Candidate artifact ${index + 1} has an unsupported kind`)
    }
    const expectedSuffix = row.kind === 'locale'
      ? `locales/${row.localeId}.json`
      : `boundaries/${row.localeId}.geojson`
    const expectedTargetPath = `releases/${inputManifest.releaseId}/${expectedSuffix}`
    if (
      !uuidPattern.test(row.localeId || '')
      || !/^[a-f0-9]{64}$/u.test(row.sha256 || '')
      || !Number.isSafeInteger(row.bytes)
      || row.bytes < 1
      || row.targetPath !== expectedTargetPath
      || candidateLocaleArtifactByPath.has(row.targetPath)
    ) {
      throw new Error(`Candidate artifact ${index + 1} is unsafe, duplicate or not identity-bound`)
    }
    candidateLocaleArtifactByPath.set(row.targetPath, row)
  }
  const expectedPaths = inputManifest.locales.flatMap((entry) => [
    `releases/${inputManifest.releaseId}/${entry.contentPath}`,
    `releases/${inputManifest.releaseId}/${entry.boundaryPath}`,
  ])
  if (
    candidateLocaleArtifactByPath.size !== 200
    || expectedPaths.some((targetPath) => !candidateLocaleArtifactByPath.has(targetPath))
  ) {
    throw new Error('Candidate artifact set does not exactly match the manifest locale/boundary set')
  }
  const aggregate = [...candidateLocaleArtifactByPath.values()]
    .sort((left, right) => left.targetPath.localeCompare(right.targetPath))
    .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
    .join('')
  if (sha256(aggregate) !== candidateReport.artifactAggregateSha256) {
    throw new Error('Candidate build report artifact aggregate does not match its rows')
  }
}
const addLink = ({ url, localeId, slug, language, kind, pointer }) => {
  let normalized
  try {
    normalized = new URL(url).href
  } catch {
    normalized = String(url || '')
  }
  if (!links.has(normalized)) links.set(normalized, { url: normalized, uses: [] })
  links.get(normalized).uses.push({ localeId, slug, language, kind, pointer })
}

const collectRefs = (value, context, pointer = '', seen = new WeakSet()) => {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectRefs(item, context, `${pointer}/${index}`, seen))
    return
  }
  if (!value || typeof value !== 'object') return
  if (seen.has(value)) return
  seen.add(value)
  for (const [key, item] of Object.entries(value)) {
    const nextPointer = `${pointer}/${key}`
    if (key === 'sourceRefs' && Array.isArray(item)) {
      item.forEach((ref, index) => {
        if (ref?.url) addLink({ ...context, url: ref.url, kind: 'inline_citation', pointer: `${nextPointer}/${index}` })
      })
      continue
    }
    if (key === 'release') continue
    collectRefs(item, context, nextPointer, seen)
  }
}

const localeRows = []
for (const entry of entries) {
  const documentFile = path.join(releaseRoot, entry.contentPath)
  await assertCanonicalContained(releaseRoot, documentFile, `${entry.localeId}: candidate locale`)
  const documentBytes = await readRegularBytes(documentFile, `${entry.localeId}: candidate locale`)
  const document = parseJson(documentBytes, `${entry.localeId}: candidate locale`)
  if (
    document.locale?.localeId !== entry.localeId
    || document.locale?.rank !== entry.rank
    || document.locale?.slug !== entry.slug
  ) {
    throw new Error(`${entry.localeId}: locale document identity does not match the manifest`)
  }
  const targetPath = manifestFile
    ? `releases/${inputManifest.releaseId}/${entry.contentPath}`
    : entry.contentPath
  const candidateArtifact = candidateLocaleArtifactByPath.get(targetPath)
  if (candidateReport && (
    candidateArtifact?.kind !== 'locale'
    || candidateArtifact.localeId !== entry.localeId
    || candidateArtifact.bytes !== documentBytes.length
    || candidateArtifact.sha256 !== sha256(documentBytes)
  )) {
    throw new Error(`${entry.localeId}: locale bytes do not match the candidate build report`)
  }
  localeArtifacts.push({
    localeId: entry.localeId,
    kind: 'locale',
    targetPath,
    path: path.relative(projectRoot, documentFile),
    bytes: documentBytes.length,
    sha256: sha256(documentBytes),
  })
  const localeRow = { localeId: entry.localeId, slug: entry.slug, rank: entry.rank, sourceCardCounts: {} }
  for (const language of ['th', 'en']) {
    const story = outputDocumentToStory({ document, entry, language })
    localeRow.sourceCardCounts[language] = story.sources?.length || 0
    for (const [index, source] of (story.sources || []).entries()) {
      if (source?.url) {
        addLink({
          url: source.url,
          localeId: entry.localeId,
          slug: entry.slug,
          language,
          kind: 'source_card',
          pointer: `/sources/${index}`,
        })
      }
    }
    collectRefs(story, { localeId: entry.localeId, slug: entry.slug, language })
  }
  if (document.media?.hero?.sourceUrl) {
    addLink({
      url: document.media.hero.sourceUrl,
      localeId: entry.localeId,
      slug: entry.slug,
      language: 'shared',
      kind: 'hero_source',
      pointer: '/media/hero/sourceUrl',
    })
  }
  if (document.media?.hero?.licenseUrl) {
    addLink({
      url: document.media.hero.licenseUrl,
      localeId: entry.localeId,
      slug: entry.slug,
      language: 'shared',
      kind: 'hero_license',
      pointer: '/media/hero/licenseUrl',
    })
  }
  localeRows.push(localeRow)
}

const genericPaths = new Set(['/', '/index', '/index.html', '/home', '/home/'])
const pdfMagic = Buffer.from('%PDF-')
const genericRedirect = (requested, final) => {
  try {
    const before = new URL(requested)
    const after = new URL(final)
    if (before.href === after.href) return false
    const beforePath = before.pathname.replace(/\/+$/u, '') || '/'
    const afterPath = after.pathname.replace(/\/+$/u, '') || '/'
    if (genericPaths.has(afterPath.toLowerCase()) && !genericPaths.has(beforePath.toLowerCase())) return true
    const requestedHasRecordKey = /(?:\/|=)(?:\d{2,}|[0-9a-f]{8,})(?:[/?#&]|$)/iu.test(before.href)
    const afterSegments = afterPath.split('/').filter(Boolean).length
    const beforeSegments = beforePath.split('/').filter(Boolean).length
    return requestedHasRecordKey && afterSegments + 1 < beforeSegments
  } catch {
    return false
  }
}

const readSample = async (response) => {
  if (!response.body) return Buffer.alloc(0)
  const reader = response.body.getReader()
  const chunks = []
  let bytes = 0
  try {
    while (bytes < sampleLimit) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = Buffer.from(value)
      const remaining = sampleLimit - bytes
      chunks.push(chunk.length > remaining ? chunk.subarray(0, remaining) : chunk)
      bytes += Math.min(chunk.length, remaining)
      if (chunk.length > remaining) break
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
  return Buffer.concat(chunks)
}

const probeOnce = async (url, useRange) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const startedAt = Date.now()
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8',
        'accept-language': 'th,en;q=0.8',
        ...(useRange ? { range: `bytes=0-${sampleLimit - 1}` } : {}),
        'user-agent': 'CityWiki release link audit/1.0 (+https://github.com/montri-th/CityWiki-V5)',
      },
    })
    const sample = await readSample(response)
    return {
      ok: response.ok,
      status: response.status,
      finalUrl: response.url,
      redirected: response.redirected,
      contentType: response.headers.get('content-type') || '',
      contentLength: response.headers.get('content-length'),
      sampleBytes: sample.length,
      sampleSha256: sha256(sample),
      sampleBase64Prefix: sample.subarray(0, 12).toString('base64'),
      elapsedMs: Date.now() - startedAt,
      sample,
    }
  } finally {
    clearTimeout(timer)
  }
}

const probe = async (row) => {
  const attemptRows = []
  for (let index = 0; index < attempts; index += 1) {
    try {
      const result = await probeOnce(row.url, index === 0)
      attemptRows.push(result)
      const expectsPdf = responseExpectsPdf({ url: row.url, contentType: result.contentType })
      const plausiblePdf = !expectsPdf || result.sample?.subarray(0, 5).equals(pdfMagic)
      if (result.ok && result.sampleBytes > 0 && plausiblePdf) break
    } catch (error) {
      attemptRows.push({
        ok: false,
        status: null,
        finalUrl: null,
        redirected: false,
        contentType: '',
        contentLength: null,
        sampleBytes: 0,
        elapsedMs: null,
        error: error instanceof Error ? error.message : String(error),
      })
    }
    if (index + 1 < attempts) await sleep(500 * (index + 1))
  }
  const latest = attemptRows.at(-1)
  const issueCodes = []
  let parsedUrl = null
  try {
    parsedUrl = new URL(row.url)
  } catch {
    issueCodes.push('INVALID_URL')
  }
  if (parsedUrl?.protocol !== 'https:') issueCodes.push('NON_HTTPS_URL')
  if (!latest?.ok || ![200, 206].includes(latest?.status)) issueCodes.push('HTTP_NOT_OK')
  if (!latest?.sampleBytes) issueCodes.push('EMPTY_RESPONSE_BODY')
  if (latest?.finalUrl && genericRedirect(row.url, latest.finalUrl)) issueCodes.push('GENERIC_REDIRECT')

  const sample = latest?.sample || Buffer.alloc(0)
  const contentType = String(latest?.contentType || '').toLowerCase()
  const expectsPdf = responseExpectsPdf({ url: row.url, contentType })
  if (expectsPdf && !sample.subarray(0, 5).equals(pdfMagic)) {
    issueCodes.push('PDF_RESPONSE_WITHOUT_PDF_MAGIC')
  }
  if (contentType.includes('text/html') && sample.length) {
    const text = sample.toString('utf8')
    const title = text.match(/<title[^>]*>([\s\S]{0,240}?)<\/title>/iu)?.[1]?.replace(/<[^>]+>/gu, ' ').trim() || ''
    if (/\b(?:404|not found|page not found|access denied|forbidden)\b|ไม่พบ(?:หน้า|ข้อมูล)/iu.test(title)) {
      issueCodes.push('SOFT_ERROR_HTML_TITLE')
    }
    if (/PDOException|Database Exception|yii\\db\\Exception|Fatal error:\s*Uncaught|could not find driver/iu.test(text)) {
      issueCodes.push('SERVER_ERROR_DISCLOSURE')
    }
  }
  const evidenceDisposition = applyBrowserEvidence({
    url: row.url,
    issueCodes: [...new Set(issueCodes)],
    automatedStatus: latest?.status,
    observedAutomatedStatuses: attemptRows.map((attempt) => attempt.status),
    automatedTransportFailure: latest?.status == null && Boolean(latest?.error),
    evidenceByUrl: browserEvidenceByUrl,
  })
  return {
    url: row.url,
    useCount: row.uses.length,
    uses: row.uses,
    ...evidenceDisposition,
    attempts: attemptRows.map(({ sample: _sample, ...result }) => result),
  }
}

const queue = [...links.values()]
  .filter((row) => scope === 'all' || row.uses.some((use) => use.kind !== 'inline_citation'))
  .sort((left, right) => left.url.localeCompare(right.url))
const results = new Array(queue.length)
let cursor = 0
const worker = async () => {
  while (true) {
    const index = cursor
    cursor += 1
    if (index >= queue.length) return
    results[index] = await probe(queue[index])
  }
}
if (collectOnly) {
  queue.forEach((row, index) => {
    results[index] = {
      url: row.url,
      useCount: row.uses.length,
      uses: row.uses,
      issueCodes: [],
      attempts: [],
    }
  })
} else {
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, () => worker()))
}

const issues = results.filter((row) => row.issueCodes.length)
const browserEvidenceAppliedCount = results.filter((row) => row.browserEvidenceApplied).length
const queueUrls = new Set(queue.map((row) => row.url))
const browserEvidenceUnusedUrls = [...browserEvidenceByUrl.keys()].filter((url) => !queueUrls.has(url))
if (browserEvidenceUnusedUrls.length) {
  throw new Error(`Browser evidence contains URLs outside the audited candidate: ${browserEvidenceUnusedUrls.join(', ')}`)
}
const sourceCardUseCount = [...links.values()].reduce(
  (count, row) => count + row.uses.filter((use) => use.kind === 'source_card').length,
  0,
)
if (browserEvidence) {
  validateBrowserEvidence({
    evidence: browserEvidence,
    manifestSha256: inputManifestSha256,
  })
}

const finalReaderDataBytes = await readRegularBytes(readerDataFile, 'final reader-data source')
const finalAppBytes = await readRegularBytes(appFile, 'final App source')
if (sha256(finalReaderDataBytes) !== readerDataSha256 || sha256(finalAppBytes) !== appSha256) {
  throw new Error('Reader/App source drifted during the live-link audit')
}
if (manifestFile) {
  const finalManifestBytes = await readRegularBytes(manifestFile, 'final candidate manifest')
  if (sha256(finalManifestBytes) !== inputManifestSha256) {
    throw new Error('Candidate manifest drifted during the live-link audit')
  }
}
if (candidateReportFile) {
  const finalCandidateReportBytes = await readRegularBytes(candidateReportFile, 'final candidate build report')
  if (sha256(finalCandidateReportBytes) !== candidateReportSha256) {
    throw new Error('Candidate build report drifted during the live-link audit')
  }
}
if (browserEvidenceFile) {
  const finalBrowserEvidenceBytes = await readRegularBytes(browserEvidenceFile, 'final browser evidence')
  if (sha256(finalBrowserEvidenceBytes) !== browserEvidenceSha256) {
    throw new Error('Browser evidence drifted during the live-link audit')
  }
}
for (const row of localeArtifacts) {
  const current = await readRegularBytes(
    path.join(releaseRoot, row.targetPath.replace(/^releases\/[^/]+\//u, '')),
    `${row.localeId}: final candidate locale`,
  )
  if (current.length !== row.bytes || sha256(current) !== row.sha256) {
    throw new Error(`${row.localeId}: candidate locale drifted during the live-link audit`)
  }
}

const fullCandidateAudit = Boolean(
  manifestFile
  && candidateReportFile
  && !requestedLocaleIds.size
  && entries.length === 100
  && scope === 'all'
  && !collectOnly,
)
const report = {
  schemaVersion: 'citywiki-live-reader-link-audit-v2',
  auditedAt: new Date().toISOString(),
  fullCandidateAudit,
  manifestFile,
  manifestSha256: inputManifestSha256,
  candidateBuildReportFile: candidateReportFile,
  candidateBuildReportSha256: candidateReportSha256,
  candidateArtifactAggregateSha256: candidateReport?.artifactAggregateSha256 || null,
  browserEvidenceFile,
  browserEvidenceSha256,
  browserEvidenceCheckedAt: browserEvidence?.checkedAt || null,
  browserEvidenceExpiresAt: browserEvidence?.expiresAt || null,
  browserEvidenceManifestSha256: browserEvidence?.candidateManifestSha256 || null,
  browserEvidenceRowCount: browserEvidence?.rows?.length || 0,
  browserEvidenceAppliedCount,
  readerDataFile,
  readerDataSha256,
  appFile,
  appSha256,
  releaseRoot,
  localeCount: entries.length,
  projectedLanguageCount: entries.length * 2,
  sourceCardUseCount,
  uniqueVisibleUrlCount: results.length,
  passedUrlCount: collectOnly ? null : results.length - issues.length,
  failedUrlCount: collectOnly ? null : issues.length,
  liveProbePerformed: !collectOnly,
  scope,
  passed: collectOnly ? null : issues.length === 0,
  limits: { timeoutMs, sampleLimit, concurrency, attempts },
  localeArtifactAggregateSha256: sha256(localeArtifacts
    .sort((left, right) => left.targetPath.localeCompare(right.targetPath))
    .map((row) => `${row.targetPath}\t${row.sha256}\t${row.bytes}\n`)
    .join('')),
  localeArtifacts,
  localeRows,
  issues,
  results,
}
const reportBytes = Buffer.from(`${JSON.stringify(report, null, 2)}\n`)
if (outputFile) {
  await assertNoSymlinkAncestors(outputFile, 'live-link audit output')
  const protectedFiles = [
    manifestFile,
    candidateReportFile,
    browserEvidenceFile,
    readerDataFile,
    appFile,
  ].filter(Boolean).map((file) => path.resolve(file))
  const protectedArtifactRoots = [
    path.join(releaseRoot, 'locales'),
    path.join(releaseRoot, 'boundaries'),
  ].map((directory) => path.resolve(directory))
  const outputAbsolute = path.resolve(outputFile)
  if (
    protectedFiles.includes(outputAbsolute)
    || protectedArtifactRoots.some((root) => {
      const relative = path.relative(root, outputAbsolute)
      return !relative || (!relative.startsWith('..') && !path.isAbsolute(relative))
    })
  ) {
    throw new Error('Live-link audit output must not overwrite a governed input or release artifact')
  }
  await writeAtomicUnique(outputFile, reportBytes, 'live-link audit output')
}
console.log(JSON.stringify({
  passed: report.passed,
  localeCount: report.localeCount,
  sourceCardUseCount,
  uniqueVisibleUrlCount: report.uniqueVisibleUrlCount,
  passedUrlCount: report.passedUrlCount,
  failedUrlCount: report.failedUrlCount,
  browserEvidenceAppliedCount,
  outputFile,
  reportSha256: sha256(reportBytes),
}, null, 2))
if (report.passed === false) process.exitCode = 1
