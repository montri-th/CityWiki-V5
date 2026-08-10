#!/usr/bin/env node

import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const priorRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09',
)
const outputFile = path.join(releaseRoot, 'inputs', 'media-carryforward-35.json')

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const decode = (value) => {
  try {
    return decodeURIComponent(String(value || ''))
  } catch {
    return String(value || '')
  }
}
const sourceKey = (value) =>
  decode(value)
    .replace(/^https?:\/\/commons\.wikimedia\.org\/wiki\/(?:File:|File%3A)?/iu, '')
    .replace(/^File:/iu, '')
    .replace(/[?#].*$/u, '')
    .trim()
    .toLowerCase()
const assetKey = (value) =>
  decode(value)
    .replace(/[?#].*$/u, '')
    .split('/')
    .filter(Boolean)
    .at(-1)
    ?.trim()
    .toLowerCase() || ''

const collectMediaObjects = (value, output = []) => {
  if (Array.isArray(value)) {
    for (const item of value) collectMediaObjects(item, output)
  } else if (value && typeof value === 'object') {
    const sourcePageUrl = value.sourcePageUrl || value.sourceUrl || null
    const directImageUrl = value.directImageUrl || value.url || null
    if (sourcePageUrl && directImageUrl && value.usageRightsStatus) output.push(value)
    for (const item of Object.values(value)) collectMediaObjects(item, output)
  }
  return output
}

const priorLocaleFiles = (await readdir(path.join(priorRoot, 'locales')))
  .filter((name) => name.endsWith('.json'))
  .sort()
const priorLocales = await Promise.all(
  priorLocaleFiles.map((name) => readJson(path.join(priorRoot, 'locales', name))),
)
const priorHeroLocales = priorLocales
  .filter((locale) => locale.media?.hero?.usageRightsStatus === 'confirmed_reusable')
  .sort((left, right) => left.locale.rank - right.locale.rank)

const pilotObjects = []
const pilotRoot = path.join(releaseRoot, 'inputs', 'pilot-cache')
for (const name of (await readdir(pilotRoot)).filter((item) => item.endsWith('.json')).sort()) {
  collectMediaObjects(await readJson(path.join(pilotRoot, name)), pilotObjects)
}

const rows = []
for (const priorLocale of priorHeroLocales) {
  const localeId = priorLocale.locale.localeId
  const workingLocaleFile = path.join(releaseRoot, 'locales', `${localeId}.json`)
  const workingLedgerFile = path.join(releaseRoot, 'research', localeId, 'media-ledger.json')
  let workingLocale = null
  let workingLedger = null
  try {
    workingLocale = await readJson(workingLocaleFile)
  } catch {}
  try {
    workingLedger = await readJson(workingLedgerFile)
  } catch {}

  const hero = priorLocale.media.hero
  const wantedSourceKey = sourceKey(hero.sourceUrl)
  const wantedAssetKey = assetKey(hero.url)
  const ledgerMatches = collectMediaObjects(workingLedger || {}).filter((asset) =>
    sourceKey(asset.sourcePageUrl || asset.sourceUrl) === wantedSourceKey ||
    assetKey(asset.directImageUrl || asset.url) === wantedAssetKey,
  )
  const pilotMatches = pilotObjects.filter((asset) =>
    sourceKey(asset.sourcePageUrl || asset.sourceUrl) === wantedSourceKey ||
    assetKey(asset.directImageUrl || asset.url) === wantedAssetKey,
  )
  const workingHero = workingLocale?.media?.hero || null

  rows.push({
    localeId,
    rank: priorLocale.locale.rank,
    slug: priorLocale.locale.slug,
    name: priorLocale.locale.name,
    priorOutputType: priorLocale.status.outputType,
    currentOutputType: workingLocale?.status?.outputType || null,
    priorHero: {
      url: hero.url,
      sourceUrl: hero.sourceUrl,
      credit: hero.credit,
      licenseUrl: hero.licenseUrl,
      usageRightsStatus: hero.usageRightsStatus,
      sourceKey: wantedSourceKey,
      assetKey: wantedAssetKey,
    },
    currentWorkingHero: workingHero,
    currentLedgerMatchCount: ledgerMatches.length,
    currentLedgerMatches: ledgerMatches,
    pilotCacheMatchCount: pilotMatches.length,
    pilotCacheMatches: pilotMatches,
    carryforwardStatus: 'candidate_only_requires_live_revalidation',
    automaticDisplayAllowed: false,
    requiredAction: workingLocale
      ? 'Reopen exact media page and original; rebuild the private ledger row; select only after every contract gate passes.'
      : 'Wait for locale JSON creation, then perform exact live media revalidation before any hero projection.',
  })
}

const output = {
  schemaVersion: 'citywiki-media-carryforward-inventory-v1',
  releaseId,
  generatedAt: new Date().toISOString(),
  contract: 'contracts/media-carryforward-revalidation-v1.json',
  priorRelease: path.relative(projectRoot, priorRoot),
  expectedPriorHeroCount: 35,
  observedPriorHeroCount: rows.length,
  currentWorkingLocaleCount: rows.filter((row) => row.currentOutputType).length,
  currentWorkingHeroCount: rows.filter((row) => row.currentWorkingHero).length,
  currentLedgerMatchLocaleCount: rows.filter((row) => row.currentLedgerMatchCount > 0).length,
  pilotCacheMatchLocaleCount: rows.filter((row) => row.pilotCacheMatchCount > 0).length,
  policy: {
    priorHeroIsCandidateSeedOnly: true,
    automaticDisplayAllowed: false,
    publicationAuthorized: false,
    indexPolicy: 'noindex',
  },
  rows,
}

if (rows.length !== 35) {
  throw new Error(`Expected 35 prior confirmed-reusable heroes, found ${rows.length}`)
}
await writeFile(outputFile, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
process.stdout.write(`${JSON.stringify({ outputFile, heroCount: rows.length }, null, 2)}\n`)
