import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const exportRoot = path.join(projectRoot, 'research-data')
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')

test('team research export inventory and hashes are exact', async () => {
  const manifest = await readJson(path.join(exportRoot, 'manifest.json'))
  assert.equal(manifest.schemaVersion, 'citywiki-team-research-export-manifest-v1')
  assert.equal(manifest.publicReleaseId, 'citywiki-bangkok-top100-quality-max-v1-2026-08-11')
  assert.equal(manifest.publicationAuthorized, false)
  assert.equal(manifest.indexPolicy, 'noindex')
  assert.equal(manifest.counts.localeCount, 100)
  assert.equal(manifest.counts.legacyLedgerJsonCount, 930)
  assert.equal(manifest.counts.legacyRetainedEvidenceSourceRows, 941)
  assert.equal(manifest.counts.currentSpecRetainedEvidenceSourceRows, 674)
  assert.equal(manifest.counts.currentPublicEvidenceSourceRows, 660)
  assert.equal(manifest.counts.currentPublicEvidenceRowsWithLegacyExactMatch, 656)
  assert.equal(manifest.counts.currentPublicEvidenceRowsMissingLegacyExactMatch, 4)
  assert.equal(manifest.counts.evidenceSourceCandidateGroups, 945)
  assert.equal(manifest.counts.evidenceSourceCandidateGroupsUsedCurrentRelease, 660)
  assert.equal(manifest.counts.evidenceSourceCandidateGroupsNotUsedCurrentRelease, 285)
  assert.equal(manifest.counts.legacyAttemptResultRecords, 1550)
  assert.equal(manifest.counts.legacySelectedSourceResultRecords, 944)
  assert.equal(manifest.counts.legacyNonSelectedOrCounterSignalResultRecords, 606)
  assert.equal(manifest.counts.currentSpecAttemptResultRecords, 514)
  assert.equal(manifest.counts.mediaAssetCandidateCount, 114)
  assert.equal(manifest.counts.currentHeroCount, 5)
  assert.equal(manifest.counts.priorHeroSeedLocaleCount, 35)

  for (const row of manifest.files) {
    const bytes = await readFile(path.join(exportRoot, row.path))
    assert.equal(bytes.length, row.bytes, `${row.path}: byte count`)
    assert.equal(sha256(bytes), row.sha256, `${row.path}: sha256`)
  }
})

test('all 100 locale ledgers preserve selected and unselected evidence observations', async () => {
  const evidence = await readJson(path.join(exportRoot, 'catalog/evidence-candidates.json'))
  assert.equal(evidence.locales.length, 100)
  assert.equal(evidence.summary.currentPublicSourceRows, 660)
  assert.equal(evidence.summary.sourceCandidateGroupsUsedCurrentRelease, 660)
  assert.equal(evidence.summary.sourceCandidateGroupsNotUsedCurrentRelease, 285)
  assert.equal(evidence.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.attemptCount, 2495)
  assert.equal(evidence.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.resultRecordCount, 1550)
  assert.equal(evidence.summary.attemptStatsByOrigin.legacy_working_ledger_snapshot.dispositionCounts.selected_source, 944)
  assert.equal(evidence.summary.attemptStatsByOrigin.current_committed_spec.attemptCount, 1660)
  assert.equal(evidence.summary.attemptStatsByOrigin.current_committed_spec.resultRecordCount, 514)

  for (const indexRow of evidence.locales) {
    const locale = await readJson(path.join(exportRoot, 'catalog', indexRow.path))
    const used = locale.sourceCandidates.filter((row) => row.currentReleaseUse === 'used_in_current_release')
    assert.equal(used.length, locale.currentPublicSources.length, `${locale.locale.slug}: current source coverage`)
    for (const source of locale.currentPublicSources) {
      assert.match(source.url, /^https?:\/\//, `${locale.locale.slug}/${source.id}: URL`)
      const candidate = used.find((row) => row.sourceId === source.id)
      assert.ok(candidate, `${locale.locale.slug}/${source.id}: candidate group`)
      assert.ok(candidate.revisions.some((row) => row.origin === 'current_public_release' && row.exactCurrentMatch))
    }
  }
})

test('media evidence disposition never substitutes for current hero selection', async () => {
  const assets = await readJson(path.join(exportRoot, 'catalog/media-assets.json'))
  const occurrences = await readJson(path.join(exportRoot, 'catalog/media-occurrences.json'))
  const media = await readJson(path.join(exportRoot, 'catalog/media-candidates.json'))
  assert.equal(media.summary.localeCount, 100)
  assert.equal(media.summary.assetCandidateCount, 114)
  assert.equal(media.summary.occurrenceCount, 334)
  assert.equal(media.summary.currentHeroCount, 5)
  assert.equal(media.summary.priorHeroSeedCount, 35)
  assert.equal(media.summary.selectedInternalNotProjectedCount, 4)

  const currentHeroes = assets.filter((row) => row.dispositions.current === 'selected_current_hero')
  assert.equal(currentHeroes.length, 5)
  assert.equal(new Set(currentHeroes.map((row) => row.localeId)).size, 5)
  for (const hero of currentHeroes) {
    assert.equal(hero.projection.currentReleaseHero, true)
    const currentOccurrences = hero.occurrenceIds
      .map((id) => occurrences.find((row) => row.occurrenceId === id))
      .filter((row) => row?.origin === 'current_public_release_hero')
    assert.equal(currentOccurrences.length, 1, `${hero.localeId}: current hero occurrence`)
    const raw = currentOccurrences[0].raw
    assert.match(raw.url, /^https:\/\//)
    assert.match(raw.sourceUrl, /^https:\/\//)
    assert.match(raw.licenseUrl, /^https:\/\//)
    assert.ok(raw.credit)
    assert.equal(raw.usageRightsStatus, 'confirmed_reusable')
  }

  const evidenceOnly = assets.filter((row) => row.dispositions.current === 'retained_as_evidence_source_only')
  assert.ok(evidenceOnly.length > 0)
  assert.ok(evidenceOnly.every((row) => row.projection.currentReleaseHero === false))
})

test('URL index exposes evidence, image-source, direct-image, and licence URLs with context', async () => {
  const urlIndex = await readJson(path.join(exportRoot, 'catalog/url-index.json'))
  const evidence = await readJson(path.join(exportRoot, 'catalog/evidence-candidates.json'))
  assert.equal(urlIndex.summary.evidenceUrlObservationRows, 4357)
  assert.equal(urlIndex.summary.retainedSourceRevisionUrlRows, 2275)
  assert.equal(urlIndex.summary.attemptResultUrlRows, 2064)
  assert.equal(urlIndex.summary.attemptQueryUrlRowsWithoutResultRecord, 18)
  assert.equal(urlIndex.summary.mediaAssetRows, 114)
  assert.equal(urlIndex.summary.currentHeroRows, 5)

  for (const row of urlIndex.evidence) {
    assert.match(row.url, /^https?:\/\//)
    if (row.finalUrl) assert.match(row.finalUrl, /^https?:\/\//)
  }
  for (const indexRow of evidence.locales) {
    const locale = await readJson(path.join(exportRoot, 'catalog', indexRow.path))
    for (const source of locale.currentPublicSources) {
      assert.ok(urlIndex.evidence.some((row) =>
        row.localeId === locale.locale.localeId &&
        row.sourceId === source.id &&
        row.rawUrl === source.url &&
        row.exactCurrentMatch === true
      ), `${locale.locale.slug}/${source.id}: URL index current match`)
    }
  }
  const currentHeroRows = urlIndex.media.filter((row) => row.currentReleaseHero)
  assert.equal(currentHeroRows.length, 5)
  assert.ok(currentHeroRows.every((row) => row.sourcePageUrls.length >= 1 && row.directImageUrls.length >= 1 && row.licenseUrls.length >= 1))
  assert.ok(currentHeroRows.flatMap((row) => [...row.sourcePageUrls, ...row.directImageUrls, ...row.licenseUrls]).every((url) => /^https:\/\//.test(url)))
})

test('share-safe export contains no absolute machine-local paths, credentials, private keys, or email addresses', async () => {
  const manifest = await readJson(path.join(exportRoot, 'manifest.json'))
  const patterns = [
    /\/Users\//,
    /\/private\//,
    /file:\/\//i,
    /ghp_[A-Za-z0-9]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /AIza[A-Za-z0-9_-]{20,}/,
    /sk-[A-Za-z0-9]{20,}/,
    /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/,
    /[?&](?:access_token|api_key|x-amz-signature|x-goog-signature)=[^&\s]+/i,
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
  ]
  for (const row of manifest.files) {
    const text = await readFile(path.join(exportRoot, row.path), 'utf8')
    for (const pattern of patterns) assert.doesNotMatch(text, pattern, `${row.path}: ${pattern}`)
  }
})

test('all exported JSON and checksum rows are readable', async () => {
  const manifest = await readJson(path.join(exportRoot, 'manifest.json'))
  const jsonRows = manifest.files.filter((row) => row.path.endsWith('.json'))
  for (const row of jsonRows) await readJson(path.join(exportRoot, row.path))

  const checksumText = await readFile(path.join(exportRoot, 'checksums.sha256'), 'utf8')
  const checksumRows = checksumText.trim().split('\n')
  assert.equal(checksumRows.length, manifest.files.length + 1)
  for (const line of checksumRows) {
    const match = line.match(/^([a-f0-9]{64})  (.+)$/)
    assert.ok(match, `invalid checksum row: ${line}`)
    const bytes = await readFile(path.join(exportRoot, match[2]))
    assert.equal(sha256(bytes), match[1], `${match[2]}: checksum file`)
  }

  const localeDirectories = (await readdir(path.join(exportRoot, 'ledgers'), { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
  assert.equal(localeDirectories.length, 100)
})
