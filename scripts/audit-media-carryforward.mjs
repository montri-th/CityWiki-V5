#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const outputArg = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length)
const outputFile = outputArg ? path.resolve(projectRoot, outputArg) : null
const requestedIds = new Set(
  process.argv
    .filter((arg) => arg.startsWith('--locale='))
    .map((arg) => arg.slice('--locale='.length))
    .filter(Boolean),
)

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const inventory = await readJson(path.join(releaseRoot, 'inputs', 'media-carryforward-35.json'))
const contract = await readJson(
  path.join(releaseRoot, 'contracts', 'media-carryforward-revalidation-v1.json'),
)
const required = contract.canonicalPrivateLedgerFields.required
const allowed = contract.canonicalPrivateLedgerFields.allowedValues
const issues = []
const rows = []
const issue = (severity, localeId, code, detail = null) =>
  issues.push({ severity, localeId, code, detail })

for (const seed of inventory.rows) {
  if (requestedIds.size > 0 && !requestedIds.has(seed.localeId)) continue
  const localeFile = path.join(releaseRoot, 'locales', `${seed.localeId}.json`)
  const ledgerFile = path.join(releaseRoot, 'research', seed.localeId, 'media-ledger.json')
  let locale = null
  let ledger = null
  try {
    locale = await readJson(localeFile)
  } catch {}
  try {
    ledger = await readJson(ledgerFile)
  } catch {}

  if (!locale || !ledger) {
    issue('P1', seed.localeId, 'MEDIA_REVALIDATION_LOCALE_NOT_READY')
    rows.push({ localeId: seed.localeId, rank: seed.rank, slug: seed.slug, status: 'locale_not_ready' })
    continue
  }

  const assets = Array.isArray(ledger.mediaAssets) ? ledger.mediaAssets : []
  const selected = assets.filter((asset) => asset.status === 'selected_hero_internal')
  const publicHero = locale.media?.hero || null
  const outputType = locale.status?.outputType || null

  if (outputType !== 'source_limited_planning_draft') {
    if (selected.length > 0 || publicHero) {
      issue('P0', seed.localeId, 'HERO_PRESENT_ON_NON_SOURCE_LIMITED_OUTPUT', { outputType })
    }
    const disposition = ledger.selectionReview?.priorHeroDisposition
    if (!String(disposition || '').trim()) {
      issue('P1', seed.localeId, 'PRIOR_HERO_DOWNGRADE_DISPOSITION_MISSING', { outputType })
    }
    rows.push({ localeId: seed.localeId, rank: seed.rank, slug: seed.slug, outputType, status: 'not_applicable_after_downgrade' })
    continue
  }

  if (selected.length > 1) {
    issue('P0', seed.localeId, 'MULTIPLE_SELECTED_HEROES', selected.map((asset) => asset.mediaAssetId || null))
  }
  for (const asset of selected) {
    const missing = required.filter((field) => {
      const value = asset[field]
      return value === undefined || value === null || (typeof value === 'string' && !value.trim())
    })
    if (missing.length > 0) issue('P0', seed.localeId, 'SELECTED_HERO_LEDGER_FIELDS_MISSING', missing)
    for (const [field, values] of Object.entries(allowed)) {
      if (!values.includes(asset[field])) {
        issue('P0', seed.localeId, 'SELECTED_HERO_LEDGER_VALUE_INVALID', {
          field,
          actual: asset[field] ?? null,
          allowed: values,
        })
      }
    }
    if (
      !Number.isInteger(asset.pixelDimensions?.width) ||
      asset.pixelDimensions.width < 1 ||
      !Number.isInteger(asset.pixelDimensions?.height) ||
      asset.pixelDimensions.height < 1
    ) {
      issue('P0', seed.localeId, 'SELECTED_HERO_PIXEL_DIMENSIONS_INVALID', asset.pixelDimensions || null)
    }
  }

  if (publicHero && selected.length !== 1) {
    issue('P0', seed.localeId, 'PUBLIC_HERO_WITHOUT_ONE_REVALIDATED_LEDGER_ASSET')
  }
  if (selected.length === 1) {
    const asset = selected[0]
    if (!publicHero) {
      issue('P1', seed.localeId, 'REVALIDATED_HERO_NOT_PROJECTED')
    } else {
      const expected = {
        url: asset.directImageUrl,
        sourceUrl: asset.sourcePageUrl,
        credit: asset.requiredAttributionText,
        licenseUrl: asset.licenseUrl,
        usageRightsStatus: asset.usageRightsStatus,
      }
      for (const [field, value] of Object.entries(expected)) {
        if (publicHero[field] !== value) {
          issue('P0', seed.localeId, 'PUBLIC_HERO_LEDGER_MISMATCH', {
            field,
            publicValue: publicHero[field] ?? null,
            ledgerValue: value ?? null,
          })
        }
      }
    }
  }

  if (selected.length === 0 && !publicHero) {
    const review = ledger.selectionReview || {}
    if (
      review.priorHeroDisposition !== 'withheld_after_revalidation' ||
      !Array.isArray(review.failedGates) ||
      review.failedGates.length === 0
    ) {
      issue('P1', seed.localeId, 'PRIOR_HERO_REVALIDATION_INCOMPLETE')
    }
  }

  rows.push({
    localeId: seed.localeId,
    rank: seed.rank,
    slug: seed.slug,
    outputType,
    selectedHeroCount: selected.length,
    publicHeroPresent: Boolean(publicHero),
    priorHeroDisposition: ledger.selectionReview?.priorHeroDisposition || null,
    status: selected.length === 1 && publicHero ? 'selected_and_projected' : 'withheld_or_incomplete',
  })
}

if (requestedIds.size > 0) {
  const found = new Set(rows.map((row) => row.localeId))
  for (const localeId of requestedIds) {
    if (!found.has(localeId)) issue('P0', localeId, 'REQUESTED_LOCALE_NOT_IN_35_HERO_BASELINE')
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [severity, issues.filter((row) => row.severity === severity).length]),
)
const report = {
  schemaVersion: 'citywiki-media-carryforward-audit-v1',
  releaseRoot,
  contract: 'contracts/media-carryforward-revalidation-v1.json',
  baselineHeroCount: inventory.rows.length,
  requestedLocaleCount: requestedIds.size || null,
  checkedBaselineLocaleCount: rows.length,
  selectedAndProjectedCount: rows.filter((row) => row.status === 'selected_and_projected').length,
  withheldOrIncompleteCount: rows.filter((row) => row.status === 'withheld_or_incomplete').length,
  severityCounts,
  passed: severityCounts.P0 === 0 && severityCounts.P1 === 0 && severityCounts.P2 === 0,
  rows,
  issues,
}
const serialized = `${JSON.stringify(report, null, 2)}\n`
if (outputFile) await writeFile(outputFile, serialized, 'utf8')
process.stdout.write(serialized)
if (!report.passed) process.exitCode = 1
