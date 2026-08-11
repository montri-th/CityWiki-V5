import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const exportRoot = path.join(projectRoot, 'research-data')
const ledgerRoot = path.join(exportRoot, 'ledgers')
const mediaSupplementRoot = path.join(exportRoot, 'media-supplement-ledgers')
const catalogRoot = path.join(exportRoot, 'catalog')
const provenancePath = path.join(exportRoot, 'inputs/provenance.json')
const carryforwardPath = path.join(exportRoot, 'inputs/media-carryforward-35.json')
const publicManifestPath = path.join(projectRoot, 'public/data/release-manifest.json')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const jsonText = (value) => `${JSON.stringify(value, null, 2)}\n`
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = async (file, value) => {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, jsonText(value), 'utf8')
}
const safeDecode = (value) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
const cleanUrl = (value) => {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null
  try {
    const parsed = new URL(value)
    parsed.hostname = parsed.hostname.toLowerCase()
    parsed.hash = ''
    return parsed.toString()
  } catch {
    return value
  }
}
const repoMediaKeys = (value) => {
  const raw = cleanUrl(value)
  if (!raw) return { sourceKey: null, assetKey: null, isCategory: false }
  const decoded = safeDecode(raw)
  const noQuery = decoded.split(/[?#]/, 1)[0]
  const wikiMarker = 'commons.wikimedia.org/wiki/'
  const markerIndex = noQuery.toLowerCase().indexOf(wikiMarker)
  let sourcePart = markerIndex >= 0 ? noQuery.slice(markerIndex + wikiMarker.length) : ''
  const isCategory = /^category:/i.test(sourcePart)
  if (/^file:/i.test(sourcePart)) sourcePart = sourcePart.slice('file:'.length)
  const sourceKey = sourcePart ? sourcePart.trim().toLowerCase() : null
  const segments = noQuery.split('/')
  const assetKey = (segments.at(-1) || '').trim().toLowerCase() || null
  return { sourceKey, assetKey, isCategory }
}
const sourceIdOf = (row) => row?.sourceId || row?.id || null
const sourceUrlOf = (row) => cleanUrl(row?.canonicalUrl || row?.url || row?.finalUrl || row?.resultUrl)
const localeIdOf = (row) => row?.locale?.id || row?.id || null
const sourceTuple = (localeId, row) => `${localeId}\n${sourceIdOf(row) || ''}\n${sourceUrlOf(row) || ''}`
const objectHash = (value) => sha256(JSON.stringify(value))

const publicManifest = await readJson(publicManifestPath)
const publicReleaseRoot = path.join(projectRoot, 'public/data/releases', publicManifest.releaseId)
const provenance = await readJson(provenancePath)
const carryforward = await readJson(carryforwardPath)

const moduleNames = [
  'wave-b3-specs.mjs',
  ...Array.from({ length: 16 }, (_, index) => `wave-c${index + 1}-specs.mjs`),
]
const specByLocale = new Map()
for (const moduleName of moduleNames) {
  const module = await import(`./${moduleName}`)
  const specs = module.specs || module.waveB3Specs || []
  for (const spec of specs) {
    const localeId = localeIdOf(spec)
    if (!localeId) continue
    if (specByLocale.has(localeId)) throw new Error(`Duplicate import-safe spec locale: ${localeId}`)
    specByLocale.set(localeId, { moduleName, spec })
  }
}

const publicLocales = new Map()
for (const row of publicManifest.locales) {
  const locale = await readJson(path.join(publicReleaseRoot, row.contentPath))
  if (locale.locale.localeId !== row.localeId) throw new Error(`Public locale identity mismatch: ${row.localeId}`)
  publicLocales.set(row.localeId, locale)
}

const ledgerLocaleIds = (await readdir(ledgerRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
if (ledgerLocaleIds.length !== 100) throw new Error(`Expected 100 legacy ledger locales; found ${ledgerLocaleIds.length}`)
const expectedIds = new Set(publicManifest.locales.map((row) => row.localeId))
for (const localeId of ledgerLocaleIds) {
  if (!expectedIds.has(localeId)) throw new Error(`Legacy ledger locale is outside current Top 100: ${localeId}`)
}

const evidenceLocales = []
const placeLocales = []
const mediaOccurrences = []
const mediaOccurrenceKeys = new Set()

const addMediaOccurrence = ({ localeId, origin, pointer, raw, evidenceDisposition = null, assetDisposition = null, priorReleaseHero = false, currentReleaseHero = false }) => {
  if (!raw || typeof raw !== 'object') return
  const sourcePageUrlRaw = raw.sourcePageUrl || raw.sourceUrl || raw.canonicalUrl || raw.resultUrl || raw.finalUrl || null
  const directImageUrlRaw = raw.directImageUrl || raw.originalFileUrl || (raw.url?.includes('upload.wikimedia.org') ? raw.url : null)
  const rawUrl = sourcePageUrlRaw || directImageUrlRaw || raw.url || null
  const { sourceKey, assetKey, isCategory } = repoMediaKeys(rawUrl)
  const candidateKind = isCategory
    ? 'category_page'
    : sourceKey
      ? 'exact_file_or_page'
      : assetKey
        ? 'direct_asset_or_result'
        : 'aggregate_without_url'
  const occurrenceId = sha256(`${origin}\n${pointer}\n${rawUrl || ''}\n${evidenceDisposition || ''}\n${assetDisposition || ''}`)
  if (mediaOccurrenceKeys.has(occurrenceId)) return
  mediaOccurrenceKeys.add(occurrenceId)
  mediaOccurrences.push({
    occurrenceId,
    localeId,
    origin,
    pointer,
    candidateKind,
    urls: {
      resultUrlRaw: raw.resultUrl || null,
      finalUrlRaw: raw.finalUrl || null,
      sourcePageUrlRaw,
      directImageUrlRaw,
      licenseUrlRaw: raw.licenseUrl || null,
    },
    repoMatchKeys: { sourceKey, assetKey },
    dispositions: {
      evidence: evidenceDisposition || raw.disposition || null,
      asset: assetDisposition || raw.status || raw.displayPermission || null,
    },
    projection: { priorReleaseHero, currentReleaseHero },
    raw,
  })
}

for (const manifestRow of [...publicManifest.locales].sort((a, b) => a.rank - b.rank)) {
  const { localeId, rank, slug, displayTitle, outputType } = manifestRow
  const localeRoot = path.join(ledgerRoot, localeId)
  const [sourceLedger, researchLog, candidateLedger, claimLedger, mediaLedger] = await Promise.all([
    readJson(path.join(localeRoot, 'source-ledger.json')),
    readJson(path.join(localeRoot, 'research-log.json')),
    readJson(path.join(localeRoot, 'candidate-ledger.json')),
    readJson(path.join(localeRoot, 'claim-ledger.json')),
    readJson(path.join(localeRoot, 'media-ledger.json')),
  ])
  const publicLocale = publicLocales.get(localeId)
  const specEntry = specByLocale.get(localeId) || null
  const currentPublicSources = publicLocale.evidence?.sources || []
  const currentTuples = new Set(currentPublicSources.map((row) => sourceTuple(localeId, row)))
  const sourceGroups = new Map()
  const addSourceRevision = (origin, pointer, row) => {
    const sourceId = sourceIdOf(row)
    const url = sourceUrlOf(row)
    const groupKey = sourceId ? `id:${sourceId}` : `url:${url || objectHash(row)}`
    if (!sourceGroups.has(groupKey)) {
      sourceGroups.set(groupKey, {
        candidateKey: `${localeId}:${groupKey}`,
        localeId,
        sourceId,
        currentReleaseUse: 'not_used_in_current_release',
        currentPublicExactMatches: [],
        revisions: [],
      })
    }
    const group = sourceGroups.get(groupKey)
    const exactCurrentMatch = currentTuples.has(sourceTuple(localeId, row))
    if (exactCurrentMatch) group.currentReleaseUse = 'used_in_current_release'
    group.revisions.push({ origin, pointer, exactCurrentMatch, url, raw: row })
  }
  for (const [index, source] of (sourceLedger.sources || []).entries()) {
    addSourceRevision('legacy_working_ledger_snapshot', `ledgers/${localeId}/source-ledger.json#/sources/${index}`, source)
  }
  for (const [index, source] of (specEntry?.spec.sources || []).entries()) {
    addSourceRevision('current_committed_spec', `scripts/${specEntry.moduleName}#sources/${index}`, source)
  }
  for (const [index, source] of currentPublicSources.entries()) {
    addSourceRevision('current_public_release', `${manifestRow.contentPath}#/evidence/sources/${index}`, source)
    const group = sourceGroups.get(`id:${source.id}`)
    group.currentPublicExactMatches.push(sourceTuple(localeId, source))
  }

  const attemptObservations = []
  for (const [roundIndex, round] of (researchLog.rounds || []).entries()) {
    for (const [attemptIndex, attempt] of (round.attempts || []).entries()) {
      const pointer = `ledgers/${localeId}/research-log.json#/rounds/${roundIndex}/attempts/${attemptIndex}`
      attemptObservations.push({ origin: 'legacy_working_ledger_snapshot', pointer, roundId: round.roundId || null, raw: attempt })
      if (attempt.channel === 'media_repository') {
        for (const [resultIndex, result] of (attempt.resultRecords || []).entries()) {
          addMediaOccurrence({
            localeId,
            origin: 'legacy_research_attempt',
            pointer: `${pointer}/resultRecords/${resultIndex}`,
            raw: result,
            evidenceDisposition: result.disposition || null,
          })
        }
      }
    }
  }
  const specAttempts = [
    ...(specEntry?.spec.attempts || []),
    ...(specEntry?.spec.targetedResearchAttempts || []),
  ]
  for (const [attemptIndex, attempt] of specAttempts.entries()) {
    const pointer = `scripts/${specEntry.moduleName}#attempts/${attemptIndex}`
    attemptObservations.push({ origin: 'current_committed_spec', pointer, roundId: attempt.roundId || null, raw: attempt })
    if (attempt.channel === 'media_repository') {
      for (const [resultIndex, result] of (attempt.resultRecords || []).entries()) {
        addMediaOccurrence({
          localeId,
          origin: 'current_spec_research_attempt',
          pointer: `${pointer}/resultRecords/${resultIndex}`,
          raw: result,
          evidenceDisposition: result.disposition || null,
        })
      }
    }
  }

  evidenceLocales.push({
    locale: { localeId, rank, slug, name: displayTitle, outputType },
    completeness: {
      historicalLedger: 'share_safe_derivative_of_exact_snapshot',
      currentReleaseSelection: 'exact_current_public_release',
      currentSpec: specEntry ? 'import_safe_committed_spec' : 'not_import_safe_or_transformer_only',
      currentFullLedgerRegeneration: false,
    },
    paths: {
      sourceLedger: `research-data/ledgers/${localeId}/source-ledger.json`,
      researchLog: `research-data/ledgers/${localeId}/research-log.json`,
      claimLedger: `research-data/ledgers/${localeId}/claim-ledger.json`,
    },
    currentPublicSources,
    currentClaimSourceMap: publicLocale.evidence?.claimSourceMap || [],
    sourceCandidates: [...sourceGroups.values()].sort((a, b) => a.candidateKey.localeCompare(b.candidateKey)),
    attemptObservations,
    aggregatePlatformReceipts: specEntry?.spec.platformReceipts || null,
  })

  placeLocales.push({
    locale: { localeId, rank, slug, name: displayTitle, outputType },
    selectionAuthority: 'historical ledger and current committed spec only; current public release does not expose planning candidates',
    legacyCandidates: candidateLedger.candidates || [],
    currentSpecCandidates: specEntry?.spec.candidates || [],
    paths: { candidateLedger: `research-data/ledgers/${localeId}/candidate-ledger.json` },
  })

  for (const [index, asset] of (mediaLedger.mediaAssets || []).entries()) {
    addMediaOccurrence({
      localeId,
      origin: 'legacy_working_media_ledger_snapshot',
      pointer: `ledgers/${localeId}/media-ledger.json#/mediaAssets/${index}`,
      raw: asset,
      assetDisposition: asset.status || asset.displayPermission || null,
    })
  }
  const supplement = await readJson(path.join(mediaSupplementRoot, localeId, 'media-ledger.json'))
  for (const [index, asset] of (supplement.mediaAssets || []).entries()) {
    addMediaOccurrence({
      localeId,
      origin: 'supplemental_media_review_snapshot',
      pointer: `media-supplement-ledgers/${localeId}/media-ledger.json#/mediaAssets/${index}`,
      raw: asset,
      assetDisposition: asset.status || asset.displayPermission || null,
    })
  }
  for (const [index, asset] of (specEntry?.spec.media || []).entries()) {
    addMediaOccurrence({
      localeId,
      origin: 'current_committed_spec_media',
      pointer: `scripts/${specEntry.moduleName}#media/${index}`,
      raw: asset,
      assetDisposition: asset.status || null,
    })
  }
  for (const [index, source] of (specEntry?.spec.sources || []).entries()) {
    if (source.sourceCategory === 'media_rights' || source.category === 'media_rights' || source.channel === 'media_repository') {
      addMediaOccurrence({
        localeId,
        origin: 'current_committed_spec_media_source',
        pointer: `scripts/${specEntry.moduleName}#sources/${index}`,
        raw: source,
        evidenceDisposition: 'retained_source',
      })
    }
  }
  const priorRow = (carryforward.rows || []).find((row) => row.localeId === localeId)
  if (priorRow?.priorHero) {
    addMediaOccurrence({
      localeId,
      origin: 'prior_public_hero_carryforward_seed',
      pointer: `inputs/media-carryforward-35.json#/rows/${carryforward.rows.indexOf(priorRow)}/priorHero`,
      raw: priorRow.priorHero,
      priorReleaseHero: true,
      assetDisposition: priorRow.carryforwardStatus,
    })
  }
  if (publicLocale.media?.hero) {
    addMediaOccurrence({
      localeId,
      origin: 'current_public_release_hero',
      pointer: `${manifestRow.contentPath}#/media/hero`,
      raw: publicLocale.media.hero,
      currentReleaseHero: true,
      assetDisposition: 'selected_current_hero',
    })
  }
}

const occurrenceById = new Map(mediaOccurrences.map((row) => [row.occurrenceId, row]))
const assetGroups = new Map()
for (const occurrence of mediaOccurrences) {
  const { sourceKey, assetKey } = occurrence.repoMatchKeys
  const groupIdentity = sourceKey || assetKey || occurrence.occurrenceId
  const key = `${occurrence.localeId}\n${occurrence.candidateKind}\n${groupIdentity}`
  if (!assetGroups.has(key)) {
    assetGroups.set(key, {
      candidateId: sha256(key),
      localeId: occurrence.localeId,
      candidateKind: occurrence.candidateKind,
      repoMatchKeys: occurrence.repoMatchKeys,
      occurrenceIds: [],
      dispositions: {
        evidence: [],
        asset: [],
        current: 'pending_review_or_context_only',
        reason: null,
      },
      projection: { priorReleaseHero: false, currentReleaseHero: false },
    })
  }
  const asset = assetGroups.get(key)
  asset.occurrenceIds.push(occurrence.occurrenceId)
  if (occurrence.dispositions.evidence) asset.dispositions.evidence.push(occurrence.dispositions.evidence)
  if (occurrence.dispositions.asset) asset.dispositions.asset.push(occurrence.dispositions.asset)
  asset.projection.priorReleaseHero ||= occurrence.projection.priorReleaseHero
  asset.projection.currentReleaseHero ||= occurrence.projection.currentReleaseHero
}
for (const asset of assetGroups.values()) {
  asset.occurrenceIds.sort()
  asset.dispositions.evidence = [...new Set(asset.dispositions.evidence)].sort()
  asset.dispositions.asset = [...new Set(asset.dispositions.asset)].sort()
  if (asset.projection.currentReleaseHero) {
    asset.dispositions.current = 'selected_current_hero'
    asset.dispositions.reason = 'Exact current public locale projection is the hero-selection authority.'
  } else if (asset.dispositions.asset.includes('selected_hero_internal')) {
    asset.dispositions.current = 'selected_internal_not_projected'
    asset.dispositions.reason = 'Historically selected inside a working ledger but absent from the current public release.'
  } else if (asset.projection.priorReleaseHero) {
    asset.dispositions.current = 'prior_hero_seed_not_selected_currently'
    asset.dispositions.reason = 'Prior-release hero seed; automatic display is not allowed without current gate approval.'
  } else if (asset.candidateKind === 'category_page') {
    asset.dispositions.current = 'discovery_only_not_exact_file'
    asset.dispositions.reason = 'A category page is not an exact reusable image asset.'
  } else if (asset.dispositions.asset.some((value) => /withheld|hold|reject|failed/i.test(value))) {
    asset.dispositions.current = 'withheld_or_rejected'
    asset.dispositions.reason = 'One or more structured media-gate dispositions withheld or rejected this asset.'
  } else if (asset.dispositions.evidence.length) {
    asset.dispositions.current = 'retained_as_evidence_source_only'
    asset.dispositions.reason = 'Evidence-source selection does not imply public hero selection.'
  }
}

const evidenceSourceGroups = evidenceLocales.flatMap((row) => row.sourceCandidates)
const currentPublicRowsWithLegacyExactMatch = evidenceLocales.reduce((sum, locale) => sum + locale.currentPublicSources.filter((publicSource) => {
  const group = locale.sourceCandidates.find((candidate) => candidate.sourceId === publicSource.id)
  return group?.revisions.some((revision) => revision.origin === 'legacy_working_ledger_snapshot' && revision.exactCurrentMatch)
}).length, 0)
const currentPublicRowsWithSpecExactMatch = evidenceLocales.reduce((sum, locale) => sum + locale.currentPublicSources.filter((publicSource) => {
  const group = locale.sourceCandidates.find((candidate) => candidate.sourceId === publicSource.id)
  return group?.revisions.some((revision) => revision.origin === 'current_committed_spec' && revision.exactCurrentMatch)
}).length, 0)
const attemptStatsByOrigin = {}
for (const observation of evidenceLocales.flatMap((row) => row.attemptObservations)) {
  const stats = attemptStatsByOrigin[observation.origin] ||= { attemptCount: 0, resultRecordCount: 0, dispositionCounts: {} }
  stats.attemptCount += 1
  for (const result of observation.raw.resultRecords || []) {
    stats.resultRecordCount += 1
    const disposition = result.disposition || 'unspecified'
    stats.dispositionCounts[disposition] = (stats.dispositionCounts[disposition] || 0) + 1
  }
}
const evidenceCatalog = {
  schemaVersion: 'citywiki-team-evidence-candidate-catalog-v1',
  generatedAt: publicManifest.generatedAt,
  publicReleaseId: publicManifest.releaseId,
  selectionAuthority: 'Current public locale evidence.sources; historical/spec revisions never override current release use.',
  summary: {
    localeCount: evidenceLocales.length,
    legacyRetainedSourceRows: evidenceSourceGroups.reduce((sum, row) => sum + row.revisions.filter((revision) => revision.origin === 'legacy_working_ledger_snapshot').length, 0),
    currentSpecRetainedSourceRows: evidenceSourceGroups.reduce((sum, row) => sum + row.revisions.filter((revision) => revision.origin === 'current_committed_spec').length, 0),
    currentPublicSourceRows: evidenceLocales.reduce((sum, row) => sum + row.currentPublicSources.length, 0),
    currentPublicSourceRowsWithLegacyExactMatch: currentPublicRowsWithLegacyExactMatch,
    currentPublicSourceRowsMissingLegacyExactMatch: evidenceLocales.reduce((sum, row) => sum + row.currentPublicSources.length, 0) - currentPublicRowsWithLegacyExactMatch,
    currentPublicSourceRowsWithCurrentSpecExactMatch: currentPublicRowsWithSpecExactMatch,
    sourceCandidateGroups: evidenceSourceGroups.length,
    sourceCandidateGroupsUsedCurrentRelease: evidenceSourceGroups.filter((row) => row.currentReleaseUse === 'used_in_current_release').length,
    sourceCandidateGroupsNotUsedCurrentRelease: evidenceSourceGroups.filter((row) => row.currentReleaseUse !== 'used_in_current_release').length,
    sourceRevisionRows: evidenceSourceGroups.reduce((sum, row) => sum + row.revisions.length, 0),
    attemptObservationRows: evidenceLocales.reduce((sum, row) => sum + row.attemptObservations.length, 0),
    attemptStatsByOrigin,
    importSafeCurrentSpecLocaleCount: specByLocale.size,
  },
  locales: evidenceLocales.map((row) => ({
    locale: row.locale,
    path: `locales/${row.locale.localeId}/evidence-candidates.json`,
    currentPublicSourceRows: row.currentPublicSources.length,
    sourceCandidateGroups: row.sourceCandidates.length,
    attemptObservationRows: row.attemptObservations.length,
  })),
}
const placeCatalog = {
  schemaVersion: 'citywiki-team-place-candidate-catalog-v1',
  generatedAt: publicManifest.generatedAt,
  summary: {
    localeCount: placeLocales.length,
    legacyCandidateRows: placeLocales.reduce((sum, row) => sum + row.legacyCandidates.length, 0),
    currentSpecCandidateRows: placeLocales.reduce((sum, row) => sum + row.currentSpecCandidates.length, 0),
  },
  locales: placeLocales.map((row) => ({
    locale: row.locale,
    path: `locales/${row.locale.localeId}/place-candidates.json`,
    legacyCandidateRows: row.legacyCandidates.length,
    currentSpecCandidateRows: row.currentSpecCandidates.length,
  })),
}
const mediaAssets = [...assetGroups.values()].sort((a, b) => a.localeId.localeCompare(b.localeId) || a.candidateId.localeCompare(b.candidateId))
const mediaOccurrencesSorted = [...occurrenceById.values()].sort((a, b) => a.localeId.localeCompare(b.localeId) || a.occurrenceId.localeCompare(b.occurrenceId))
const mediaOccurrenceCountsByOrigin = {}
for (const occurrence of mediaOccurrencesSorted) {
  mediaOccurrenceCountsByOrigin[occurrence.origin] = (mediaOccurrenceCountsByOrigin[occurrence.origin] || 0) + 1
}
const mediaCurrentDispositionCounts = {}
for (const asset of mediaAssets) {
  mediaCurrentDispositionCounts[asset.dispositions.current] = (mediaCurrentDispositionCounts[asset.dispositions.current] || 0) + 1
}
const mediaCatalog = {
  schemaVersion: 'citywiki-team-media-candidate-catalog-v1',
  generatedAt: publicManifest.generatedAt,
  publicReleaseId: publicManifest.releaseId,
  semanticRule: 'Evidence disposition, media-asset disposition, and current hero projection are independent fields.',
  summary: {
    localeCount: 100,
    assetCandidateCount: mediaAssets.length,
    occurrenceCount: mediaOccurrencesSorted.length,
    currentHeroCount: mediaAssets.filter((row) => row.projection.currentReleaseHero).length,
    priorHeroSeedCount: new Set(mediaAssets.filter((row) => row.projection.priorReleaseHero).map((row) => row.localeId)).size,
    selectedInternalNotProjectedCount: mediaAssets.filter((row) => row.dispositions.current === 'selected_internal_not_projected').length,
    occurrenceCountsByOrigin: mediaOccurrenceCountsByOrigin,
    currentDispositionCounts: mediaCurrentDispositionCounts,
  },
  assetsPath: 'media-assets.json',
  occurrencesPath: 'media-occurrences.json',
}
const evidenceUrlRows = []
for (const locale of evidenceLocales) {
  for (const candidate of locale.sourceCandidates) {
    for (const revision of candidate.revisions) {
      if (!revision.url) continue
      evidenceUrlRows.push({
        urlObservationId: sha256(`${locale.locale.localeId}\nsource_revision\n${revision.pointer}\n${revision.url}`),
        localeId: locale.locale.localeId,
        kind: 'retained_source_revision',
        sourceId: candidate.sourceId,
        rawUrl: revision.raw.canonicalUrl || revision.raw.url || revision.raw.finalUrl || revision.raw.resultUrl || revision.url,
        url: revision.url,
        finalUrl: null,
        researchDisposition: revision.raw.disposition || (revision.origin === 'current_public_release' ? 'current_public_source' : 'retained_source'),
        currentReleaseUse: candidate.currentReleaseUse,
        exactCurrentMatch: revision.exactCurrentMatch,
        origin: revision.origin,
        pointer: revision.pointer,
      })
    }
  }
  for (const observation of locale.attemptObservations) {
    const results = observation.raw.resultRecords || []
    for (const [resultIndex, result] of results.entries()) {
      const url = cleanUrl(result.resultUrl || result.finalUrl)
      if (!url) continue
      evidenceUrlRows.push({
        urlObservationId: sha256(`${locale.locale.localeId}\nattempt_result\n${observation.pointer}\n${resultIndex}\n${url}`),
        localeId: locale.locale.localeId,
        kind: 'attempt_result',
        sourceId: result.sourceId || null,
        attemptId: observation.raw.attemptId || null,
        rawUrl: result.resultUrl || result.finalUrl,
        url,
        finalUrl: cleanUrl(result.finalUrl) || null,
        researchDisposition: result.disposition || 'unspecified',
        currentReleaseUse: null,
        exactCurrentMatch: false,
        origin: observation.origin,
        pointer: `${observation.pointer}/resultRecords/${resultIndex}`,
      })
    }
    if (results.length === 0) {
      const queryUrl = cleanUrl(observation.raw.query)
      if (queryUrl) {
        evidenceUrlRows.push({
          urlObservationId: sha256(`${locale.locale.localeId}\nattempt_query\n${observation.pointer}\n${queryUrl}`),
          localeId: locale.locale.localeId,
          kind: 'attempt_query_without_result_record',
          sourceId: null,
          attemptId: observation.raw.attemptId || null,
          rawUrl: observation.raw.query,
          url: queryUrl,
          finalUrl: null,
          researchDisposition: observation.raw.accessOutcome || 'no_result_record',
          currentReleaseUse: null,
          exactCurrentMatch: false,
          origin: observation.origin,
          pointer: observation.pointer,
        })
      }
    }
  }
}
evidenceUrlRows.sort((a, b) => a.localeId.localeCompare(b.localeId) || a.urlObservationId.localeCompare(b.urlObservationId))
const mediaUrlRows = mediaAssets.map((asset) => {
  const occurrences = asset.occurrenceIds.map((id) => occurrenceById.get(id))
  const unique = (values) => [...new Set(values.filter(Boolean))].sort()
  return {
    candidateId: asset.candidateId,
    localeId: asset.localeId,
    candidateKind: asset.candidateKind,
    currentDisposition: asset.dispositions.current,
    priorReleaseHero: asset.projection.priorReleaseHero,
    currentReleaseHero: asset.projection.currentReleaseHero,
    sourcePageUrls: unique(occurrences.map((row) => cleanUrl(row.urls.sourcePageUrlRaw))),
    directImageUrls: unique(occurrences.map((row) => cleanUrl(row.urls.directImageUrlRaw))),
    licenseUrls: unique(occurrences.map((row) => cleanUrl(row.urls.licenseUrlRaw))),
    occurrenceIds: [...asset.occurrenceIds],
  }
})
const urlIndex = {
  schemaVersion: 'citywiki-team-research-url-index-v1',
  generatedAt: publicManifest.generatedAt,
  publicReleaseId: publicManifest.releaseId,
  semantics: 'Occurrence-level URL index. Research disposition and current release use remain separate; media evidence selection never implies hero selection.',
  summary: {
    evidenceUrlObservationRows: evidenceUrlRows.length,
    retainedSourceRevisionUrlRows: evidenceUrlRows.filter((row) => row.kind === 'retained_source_revision').length,
    attemptResultUrlRows: evidenceUrlRows.filter((row) => row.kind === 'attempt_result').length,
    attemptQueryUrlRowsWithoutResultRecord: evidenceUrlRows.filter((row) => row.kind === 'attempt_query_without_result_record').length,
    mediaAssetRows: mediaUrlRows.length,
    currentHeroRows: mediaUrlRows.filter((row) => row.currentReleaseHero).length,
  },
  evidence: evidenceUrlRows,
  media: mediaUrlRows,
}
const localeIndex = {
  schemaVersion: 'citywiki-team-research-locale-index-v1',
  generatedAt: publicManifest.generatedAt,
  publicReleaseId: publicManifest.releaseId,
  locales: publicManifest.locales.map((row) => ({
    rank: row.rank,
    localeId: row.localeId,
    slug: row.slug,
    name: row.displayTitle,
    outputType: row.outputType,
    ledgerDirectory: `../ledgers/${row.localeId}`,
    currentPublicLocale: `../../public/data/releases/${publicManifest.releaseId}/${row.contentPath}`,
  })),
}
const recoveryNotes = {
  schemaVersion: 'citywiki-team-research-recovery-notes-v1',
  generatedAt: publicManifest.generatedAt,
  provenance,
  completeness: {
    historicalLedgerSnapshot: '100 locales / 930 JSON files preserved from an internal deterministic review snapshot, with three public contact-string occurrences redacted',
    currentReleaseSelection: '100 locales reconstructed exactly from committed public JSON',
    currentFullWorkingLedger: 'not regenerated',
    currentSpecCoverage: `${specByLocale.size}/100 import-safe locale specs`,
  },
  limitations: [
    'The historical ledger snapshot predates some final source, editorial, and media remediations; it is evidence history, not current publication authority.',
    'Current selected evidence and current heroes come only from the current public release.',
    'Some search platforms returned aggregate counts without durable result URLs; the export preserves those aggregate observations and does not invent URLs.',
    'Top-level builders and transformer-only cohorts depend on ignored working inputs, pilot caches, geometry discovery, or prior ledgers and cannot be regenerated exactly from a clean clone.',
    'Relative working/... provenance pointers from the historical ledgers are preserved, but they may not resolve in a clean clone and are not current authority.',
    'A selected_source research disposition means retained evidence, not selected public imagery.',
  ],
}

for (const locale of evidenceLocales) {
  await writeJson(path.join(catalogRoot, 'locales', locale.locale.localeId, 'evidence-candidates.json'), locale)
}
for (const locale of placeLocales) {
  await writeJson(path.join(catalogRoot, 'locales', locale.locale.localeId, 'place-candidates.json'), locale)
}
await writeJson(path.join(catalogRoot, 'evidence-candidates.json'), evidenceCatalog)
await writeJson(path.join(catalogRoot, 'place-candidates.json'), placeCatalog)
await writeJson(path.join(catalogRoot, 'media-candidates.json'), mediaCatalog)
await writeJson(path.join(catalogRoot, 'media-assets.json'), mediaAssets)
await writeJson(path.join(catalogRoot, 'media-occurrences.json'), mediaOccurrencesSorted)
await writeJson(path.join(catalogRoot, 'url-index.json'), urlIndex)
await writeJson(path.join(catalogRoot, 'locale-index.json'), localeIndex)
await writeJson(path.join(catalogRoot, 'recovery-notes.json'), recoveryNotes)

const walkFiles = async (root, current = root) => {
  const output = []
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const file = path.join(current, entry.name)
    if (entry.isDirectory()) output.push(...await walkFiles(root, file))
    else if (entry.isFile()) output.push(path.relative(root, file).split(path.sep).join('/'))
  }
  return output.sort()
}
const preManifestFiles = (await walkFiles(exportRoot)).filter((file) => !['manifest.json', 'checksums.sha256'].includes(file))
const fileRows = []
for (const relativePath of preManifestFiles) {
  const bytes = await readFile(path.join(exportRoot, relativePath))
  fileRows.push({ path: relativePath, bytes: bytes.length, sha256: sha256(bytes) })
}
const legacyRows = fileRows.filter((row) => row.path.startsWith('ledgers/'))
const legacyIndex = legacyRows.map((row) => `${row.path}\t${row.sha256}\t${row.bytes}\n`).join('')
const manifest = {
  schemaVersion: 'citywiki-team-research-export-manifest-v1',
  generatedAt: publicManifest.generatedAt,
  publicReleaseId: publicManifest.releaseId,
  publicationAuthorized: false,
  indexPolicy: 'noindex',
  completeness: 'share_safe_historical_full_ledger_snapshot_plus_current_release_crosswalk',
  counts: {
    localeCount: 100,
    legacyLedgerJsonCount: legacyRows.filter((row) => row.path.endsWith('.json')).length,
    legacyLedgerBytes: legacyRows.reduce((sum, row) => sum + row.bytes, 0),
    currentPublicEvidenceSourceRows: evidenceCatalog.summary.currentPublicSourceRows,
    legacyRetainedEvidenceSourceRows: evidenceCatalog.summary.legacyRetainedSourceRows,
    currentSpecRetainedEvidenceSourceRows: evidenceCatalog.summary.currentSpecRetainedSourceRows,
    currentPublicEvidenceRowsWithLegacyExactMatch: evidenceCatalog.summary.currentPublicSourceRowsWithLegacyExactMatch,
    currentPublicEvidenceRowsMissingLegacyExactMatch: evidenceCatalog.summary.currentPublicSourceRowsMissingLegacyExactMatch,
    evidenceSourceCandidateGroups: evidenceCatalog.summary.sourceCandidateGroups,
    evidenceSourceCandidateGroupsUsedCurrentRelease: evidenceCatalog.summary.sourceCandidateGroupsUsedCurrentRelease,
    evidenceSourceCandidateGroupsNotUsedCurrentRelease: evidenceCatalog.summary.sourceCandidateGroupsNotUsedCurrentRelease,
    evidenceAttemptObservationRows: evidenceCatalog.summary.attemptObservationRows,
    legacyAttemptResultRecords: evidenceCatalog.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.resultRecordCount,
    legacySelectedSourceResultRecords: evidenceCatalog.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.dispositionCounts.selected_source,
    legacyNonSelectedOrCounterSignalResultRecords: evidenceCatalog.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.resultRecordCount - evidenceCatalog.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.dispositionCounts.selected_source,
    currentSpecAttemptResultRecords: evidenceCatalog.summary.attemptStatsByOrigin.current_committed_spec.resultRecordCount,
    evidenceUrlObservationRows: urlIndex.summary.evidenceUrlObservationRows,
    mediaUrlAssetRows: urlIndex.summary.mediaAssetRows,
    legacyPlaceCandidateRows: placeCatalog.summary.legacyCandidateRows,
    mediaAssetCandidateCount: mediaCatalog.summary.assetCandidateCount,
    mediaOccurrenceCount: mediaCatalog.summary.occurrenceCount,
    currentHeroCount: mediaCatalog.summary.currentHeroCount,
    priorHeroSeedLocaleCount: mediaCatalog.summary.priorHeroSeedCount,
  },
  legacyLedgerAggregate: {
    recipe: 'sorted path<TAB>sha256<TAB>bytes<LF>',
    indexBytes: Buffer.byteLength(legacyIndex),
    sha256: sha256(legacyIndex),
  },
  files: fileRows,
}
await writeJson(path.join(exportRoot, 'manifest.json'), manifest)

const checksumFiles = (await walkFiles(exportRoot)).filter((file) => file !== 'checksums.sha256')
const checksumLines = []
for (const relativePath of checksumFiles) {
  const bytes = await readFile(path.join(exportRoot, relativePath))
  checksumLines.push(`${sha256(bytes)}  ${relativePath}`)
}
await writeFile(path.join(exportRoot, 'checksums.sha256'), `${checksumLines.join('\n')}\n`, 'utf8')

const totalBytes = (await Promise.all((await walkFiles(exportRoot)).map(async (relativePath) => (await stat(path.join(exportRoot, relativePath))).size)))
  .reduce((sum, bytes) => sum + bytes, 0)
console.log(JSON.stringify({
  exportRoot: path.relative(projectRoot, exportRoot),
  localeCount: 100,
  legacyLedgerJsonCount: manifest.counts.legacyLedgerJsonCount,
  evidenceSourceCandidateGroups: manifest.counts.evidenceSourceCandidateGroups,
  evidenceAttemptObservationRows: manifest.counts.evidenceAttemptObservationRows,
  mediaAssetCandidateCount: manifest.counts.mediaAssetCandidateCount,
  currentHeroCount: manifest.counts.currentHeroCount,
  fileCount: (await walkFiles(exportRoot)).length,
  totalBytes,
  legacyLedgerAggregateSha256: manifest.legacyLedgerAggregate.sha256,
}, null, 2))
