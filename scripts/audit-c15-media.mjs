#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const waveLower = process.env.CITYWIKI_AUDIT_WAVE || 'c15'
const waveUpper = waveLower.toUpperCase()
const releaseArg = process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length)
const releaseRoot = path.resolve(projectRoot, releaseArg || 'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09')
const requestedIds = process.argv.filter((arg) => arg.startsWith('--locale=')).flatMap((arg) => arg.slice('--locale='.length).split(',')).filter(Boolean)
const contractFile = path.join(releaseRoot, `contracts/${waveLower}-entity-noticing-respect-evidence-v1.json`)
const contract = JSON.parse(await readFile(contractFile, 'utf8'))
const localeIds = requestedIds.length ? requestedIds : contract.localeIds
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = path.resolve(projectRoot, outputArg || path.join(releaseRoot, `qa/wave-${waveLower}-media-audit.json`))
const inventoryFile = path.join(releaseRoot, 'inputs/media-carryforward-35.json')
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const inventory = await load(inventoryFile)
const inventoryRows = inventory.rows || []
const defaultExpectedFailedGates = ['entity_identity', 'exact_camera_coordinate_and_containment', 'story_fit']
const c14PriorHeroExpectedFailedGates = [
  'currentness_2020_predates_present_construction',
  'story_fit_worker_centred_trade_and_current_route',
]
const sameSet = (left, right) => JSON.stringify([...new Set(left || [])].sort()) === JSON.stringify([...new Set(right || [])].sort())
const reports = []

for (const localeId of localeIds) {
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const mediaLedger = await load(path.join(releaseRoot, 'research', localeId, 'media-ledger.json'))
  const researchLog = await load(path.join(releaseRoot, 'research', localeId, 'research-log.json'))
  const attempts = (researchLog.rounds || []).flatMap((round) => round.attempts || [])
  const baselineRows = inventoryRows.filter((row) => row.localeId === localeId)
  const mediaAttempts = attempts.filter((attempt) => attempt.channel === 'media_repository')
  const officialSocialAttempts = attempts.filter((attempt) => attempt.channel === 'official_social')
  const freshAttempts = [...mediaAttempts, ...officialSocialAttempts].filter((attempt) => String(attempt.receiptOrigin || '').startsWith('fresh_targeted_research_'))
  const selectedAssets = (mediaLedger.mediaAssets || []).filter((asset) => /selected|approved/iu.test(`${asset.status || ''} ${asset.displayPermission || ''}`))
  const c14CarryforwardWithheld = waveLower === 'c14'
    && baselineRows.length === 1
    && baselineRows[0].carryforwardStatus === 'candidate_only_requires_live_revalidation'
    && baselineRows[0].automaticDisplayAllowed === false
    && mediaLedger.selectionReview?.priorHeroDisposition === 'withheld_after_revalidation'
    && mediaLedger.selectionReview?.heroStatus === 'withheld_after_full_revalidation'
    && mediaLedger.selectionReview?.priorHero?.sourcePageUrl === baselineRows[0].priorHero?.sourceUrl
    && mediaLedger.selectionReview?.priorHero?.directImageUrl === baselineRows[0].priorHero?.url
  const noCarryforwardExpected = baselineRows.length === 0
    && mediaLedger.selectionReview?.priorHeroDisposition === 'not_in_35_carryforward_baseline'
    && mediaLedger.selectionReview?.heroStatus === 'not_in_carryforward_baseline_no_fresh_candidate_passed'
  const expectedFailedGates = c14CarryforwardWithheld
    ? c14PriorHeroExpectedFailedGates
    : defaultExpectedFailedGates
  const checks = [
    { checkId: 'carryforward_baseline_membership_handled', passed: noCarryforwardExpected || c14CarryforwardWithheld, evidence: { baselineRowCount: baselineRows.length, baselineRows, c14CarryforwardWithheld } },
    { checkId: 'zero_media_assets_and_selected_heroes', passed: (mediaLedger.mediaAssets || []).length === 0 && selectedAssets.length === 0, evidence: { mediaAssetCount: (mediaLedger.mediaAssets || []).length, selectedAssetCount: selectedAssets.length } },
    { checkId: 'public_projection_has_no_hero', passed: page.media == null && mediaLedger.selectionReview?.publicProjectionIncludesMedia === false, evidence: { pageMedia: page.media, publicProjectionIncludesMedia: mediaLedger.selectionReview?.publicProjectionIncludesMedia } },
    { checkId: 'carryforward_disposition_is_explicit', passed: noCarryforwardExpected || c14CarryforwardWithheld, evidence: mediaLedger.selectionReview },
    { checkId: 'failed_gates_are_explicit', passed: sameSet(mediaLedger.selectionReview?.failedGates, expectedFailedGates), evidence: { expectedFailedGates, actualFailedGates: mediaLedger.selectionReview?.failedGates } },
    { checkId: 'fresh_repository_and_official_social_attempts_exist', passed: mediaAttempts.length >= 2 && officialSocialAttempts.length >= 2 && freshAttempts.length === mediaAttempts.length + officialSocialAttempts.length, evidence: { mediaRepositoryAttempts: mediaAttempts.map((attempt) => ({ platform: attempt.platform, query: attempt.query, outcome: attempt.accessOutcome, receiptOrigin: attempt.receiptOrigin })), officialSocialAttempts: officialSocialAttempts.map((attempt) => ({ platform: attempt.platform, query: attempt.query, outcome: attempt.accessOutcome, receiptOrigin: attempt.receiptOrigin })) } },
    { checkId: 'fail_closed_publication_policy', passed: page.status?.activationStatus === 'not_active' && page.status?.indexPolicy === 'noindex' && page.status?.publicationAuthorized === false, evidence: page.status },
  ]
  const issues = checks.filter((check) => !check.passed).map((check) => ({ checkId: check.checkId, evidence: check.evidence }))
  reports.push({ localeId, slug: page.locale?.slug, passed: issues.length === 0, mediaAssetCount: (mediaLedger.mediaAssets || []).length, selectedHeroCount: selectedAssets.length, checks, issues })
}

const audit = {
  schemaVersion: `citywiki-${waveLower}-media-audit-v1`,
  generatedAt: new Date().toISOString(),
  releaseId: path.basename(releaseRoot),
  cohort: waveUpper,
  inventory: { path: path.relative(projectRoot, inventoryFile), sha256: sha256(await readFile(inventoryFile)), expectedPriorHeroCount: inventory.expectedPriorHeroCount },
  checkedLocaleCount: reports.length,
  passedLocaleCount: reports.filter((report) => report.passed).length,
  failedLocaleCount: reports.filter((report) => !report.passed).length,
  totalMediaAssetCount: reports.reduce((sum, report) => sum + report.mediaAssetCount, 0),
  totalSelectedHeroCount: reports.reduce((sum, report) => sum + report.selectedHeroCount, 0),
  severityCounts: { P0: 0, P1: reports.reduce((sum, report) => sum + report.issues.length, 0), P2: 0 },
  passed: reports.length === localeIds.length && reports.every((report) => report.passed),
  publicationAuthorized: false,
  safeToPromote: false,
  reports,
}
await mkdir(path.dirname(outputFile), { recursive: true })
await writeFile(outputFile, serialize(audit), 'utf8')
console.log(JSON.stringify({ outputFile, checkedLocaleCount: audit.checkedLocaleCount, passedLocaleCount: audit.passedLocaleCount, failedLocaleCount: audit.failedLocaleCount, totalMediaAssetCount: audit.totalMediaAssetCount, totalSelectedHeroCount: audit.totalSelectedHeroCount, passed: audit.passed }, null, 2))
if (!audit.passed) process.exitCode = 1
