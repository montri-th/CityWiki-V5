import { createHash } from 'node:crypto'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseRoot = path.resolve(
  projectRoot,
  process.argv.find((arg) => arg.startsWith('--release='))?.slice('--release='.length) ||
    'working/citywiki-bangkok-top100-research-rebuild-r1-2026-08-09',
)
const allowIncomplete = process.argv.includes('--allow-incomplete')
const reportPath = path.join(releaseRoot, 'qa', 'research-validation-report.json')
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const issues = []
const addIssue = (severity, code, message, localeId = null, file = null) =>
  issues.push({ severity, code, message, localeId, file })

const loadJson = async (file, required = true) => {
  try {
    const text = await readFile(file, 'utf8')
    if (/bytes omitted|tokens truncated|characters truncated/i.test(text)) {
      addIssue('P0', 'TRUNCATION_MARKER', 'File contains a truncation marker.', null, file)
    }
    return { value: JSON.parse(text), text }
  } catch (error) {
    if (required) addIssue('P0', 'JSON_READ_OR_PARSE_FAILED', error.message, null, file)
    return { value: null, text: null }
  }
}

const releaseContractFile = path.join(releaseRoot, 'release-contract.json')
const sidecarContractFile = path.join(
  releaseRoot,
  'contracts',
  'evidence-sidecar-contract-v1.json',
)
const editorialContractFile = path.join(
  releaseRoot,
  'contracts',
  'editorial-cross-review-contract-v1.json',
)
const inputFile = path.join(releaseRoot, 'inputs', 'citymeter-registry-top100.json')
const inventoryFile = path.join(releaseRoot, 'inputs', 'locale-inventory.json')
const priorSourceSeedFile = path.join(releaseRoot, 'inputs', 'prior-public-source-seeds.json')

const releaseContract = (await loadJson(releaseContractFile)).value
const sidecarContract = (await loadJson(sidecarContractFile)).value
const editorialContract = (await loadJson(editorialContractFile)).value
const inputResult = await loadJson(inputFile)
const input = inputResult.value
const inventory = (await loadJson(inventoryFile, false)).value
const priorSourceSeedResult = await loadJson(priorSourceSeedFile)
const priorSourceSeeds = priorSourceSeedResult.value

if (releaseContract) {
  if (releaseContract.targetLocaleCount !== 100) {
    addIssue('P0', 'TARGET_COUNT_NOT_100', 'Release contract must target 100 locales.')
  }
  if (releaseContract.publicationAuthorized !== false || releaseContract.indexPolicy !== 'noindex') {
    addIssue('P0', 'PUBLICATION_SAFETY_FAILED', 'Working release must remain unauthorized and noindex.')
  }
  if (
    releaseContract.editorialReviewContract !== 'contracts/editorial-cross-review-contract-v1.json' ||
    editorialContract?.releaseId !== releaseContract.releaseId ||
    editorialContract?.normalPagePassScore !== 90
  ) {
    addIssue('P0', 'EDITORIAL_REVIEW_CONTRACT_MISMATCH', 'The independent Charming review contract is missing or inconsistent.')
  }
  const contentPolicy = releaseContract.contentPolicySource
  if (!contentPolicy?.projectSourcePath || !contentPolicy?.sha256) {
    addIssue('P0', 'CONTENT_POLICY_SOURCE_MISSING', 'Exact v2.4 content policy source and SHA are required.')
  } else {
    const contentPolicyFile = path.resolve(projectRoot, '..', contentPolicy.projectSourcePath)
    try {
      const contentPolicyText = await readFile(contentPolicyFile, 'utf8')
      if (sha256(contentPolicyText) !== contentPolicy.sha256) {
        addIssue('P0', 'CONTENT_POLICY_SHA_MISMATCH', 'The governing v2.4 prompt SHA does not match.', null, contentPolicyFile)
      }
      if (Buffer.byteLength(contentPolicyText, 'utf8') !== contentPolicy.byteCount) {
        addIssue('P0', 'CONTENT_POLICY_BYTE_COUNT_MISMATCH', 'The governing v2.4 prompt byte count does not match.', null, contentPolicyFile)
      }
      if (contentPolicyText.split(/\r?\n/).length - 1 !== contentPolicy.lineCount) {
        addIssue('P0', 'CONTENT_POLICY_LINE_COUNT_MISMATCH', 'The governing v2.4 prompt line count does not match.', null, contentPolicyFile)
      }
    } catch (error) {
      addIssue('P0', 'CONTENT_POLICY_READ_FAILED', error.message, null, contentPolicyFile)
    }
  }
  const editorialPolicy = releaseContract.editorialCalibrationSource
  if (!editorialPolicy?.projectSourcePath || !editorialPolicy?.sha256) {
    addIssue('P0', 'EDITORIAL_POLICY_SOURCE_MISSING', 'Exact May v2.0 editorial source and SHA are required.')
  } else {
    const editorialPolicyFile = path.resolve(projectRoot, '..', editorialPolicy.projectSourcePath)
    try {
      const editorialPolicyText = await readFile(editorialPolicyFile, 'utf8')
      if (sha256(editorialPolicyText) !== editorialPolicy.sha256) {
        addIssue('P0', 'EDITORIAL_POLICY_SHA_MISMATCH', 'The governing May v2.0 prompt SHA does not match.', null, editorialPolicyFile)
      }
      if (Buffer.byteLength(editorialPolicyText, 'utf8') !== editorialPolicy.byteCount) {
        addIssue('P0', 'EDITORIAL_POLICY_BYTE_COUNT_MISMATCH', 'The governing May v2.0 prompt byte count does not match.', null, editorialPolicyFile)
      }
      if ((editorialPolicyText.match(/\n/g) || []).length !== editorialPolicy.newlineCount) {
        addIssue('P0', 'EDITORIAL_POLICY_NEWLINE_COUNT_MISMATCH', 'The governing May v2.0 prompt newline count does not match.', null, editorialPolicyFile)
      }
    } catch (error) {
      addIssue('P0', 'EDITORIAL_POLICY_READ_FAILED', error.message, null, editorialPolicyFile)
    }
  }
  for (const [sourceKey, label] of [
    ['productBriefSource', 'product brief'],
    ['researchPolicySource', 'research implementation policy'],
  ]) {
    const pinnedSource = releaseContract[sourceKey]
    if (!pinnedSource?.projectSourcePath || !pinnedSource?.sha256) {
      addIssue('P0', 'PINNED_PROJECT_SOURCE_MISSING', `Exact ${label} project source and SHA are required.`)
      continue
    }
    const pinnedSourceFile = path.resolve(projectRoot, '..', pinnedSource.projectSourcePath)
    try {
      const pinnedSourceText = await readFile(pinnedSourceFile, 'utf8')
      if (sha256(pinnedSourceText) !== pinnedSource.sha256) {
        addIssue('P0', 'PINNED_PROJECT_SOURCE_SHA_MISMATCH', `The ${label} SHA does not match.`, null, pinnedSourceFile)
      }
      if (Buffer.byteLength(pinnedSourceText, 'utf8') !== pinnedSource.byteCount) {
        addIssue('P0', 'PINNED_PROJECT_SOURCE_BYTE_COUNT_MISMATCH', `The ${label} byte count does not match.`, null, pinnedSourceFile)
      }
      if (pinnedSourceText.split(/\r?\n/).length - 1 !== pinnedSource.lineCount) {
        addIssue('P0', 'PINNED_PROJECT_SOURCE_LINE_COUNT_MISMATCH', `The ${label} line count does not match.`, null, pinnedSourceFile)
      }
    } catch (error) {
      addIssue('P0', 'PINNED_PROJECT_SOURCE_READ_FAILED', error.message, null, pinnedSourceFile)
    }
  }
}

const expectedLocales = input?.locales || []
const expectedIds = new Set(expectedLocales.map((item) => item.manifest?.localeId))
if (expectedLocales.length !== 100 || expectedIds.size !== 100) {
  addIssue(
    'P0',
    'INPUT_JOIN_COUNT_FAILED',
    `Expected 100 unique input locales; found ${expectedLocales.length}/${expectedIds.size}.`,
    null,
    inputFile,
  )
}
if (input?.quality?.parsePassed !== true || input?.quality?.localeIdJoinPassed !== true) {
  addIssue('P0', 'INPUT_SELF_CHECK_FAILED', 'Structured input self-check is not true.', null, inputFile)
}

const boundarySource = releaseContract?.localeBoundarySource
if (!boundarySource?.projectPath || !boundarySource?.sha256) {
  addIssue('P0', 'BOUNDARY_SOURCE_PIN_MISSING', 'The exact Locale Insight boundary collection and SHA are required.')
} else {
  const boundarySourceFile = path.resolve(projectRoot, boundarySource.projectPath)
  try {
    const boundaryText = await readFile(boundarySourceFile, 'utf8')
    const boundaryCollection = JSON.parse(boundaryText)
    const features = boundaryCollection.features || []
    const boundaryIds = new Set(
      features.map((feature) => feature.properties?.[boundarySource.joinProperty]),
    )
    const actualGeometryTypes = [...new Set(features.map((feature) => feature.geometry?.type))].sort()
    const expectedGeometryTypes = [...(boundarySource.geometryTypes || [])].sort()
    if (sha256(boundaryText) !== boundarySource.sha256) {
      addIssue('P0', 'BOUNDARY_SOURCE_SHA_MISMATCH', 'The pinned Locale Insight boundary collection SHA does not match.', null, boundarySourceFile)
    }
    if (
      boundaryCollection.type !== 'FeatureCollection' ||
      features.length !== boundarySource.featureCount ||
      boundaryIds.size !== boundarySource.uniqueLocaleIdCount
    ) {
      addIssue('P0', 'BOUNDARY_SOURCE_COUNT_OR_TYPE_MISMATCH', 'The pinned boundary collection count or container type does not match.', null, boundarySourceFile)
    }
    if (JSON.stringify(actualGeometryTypes) !== JSON.stringify(expectedGeometryTypes)) {
      addIssue('P0', 'BOUNDARY_SOURCE_GEOMETRY_TYPE_MISMATCH', `Expected ${expectedGeometryTypes.join(', ')}; found ${actualGeometryTypes.join(', ')}.`, null, boundarySourceFile)
    }
    for (const localeId of expectedIds) {
      if (!boundaryIds.has(localeId)) {
        addIssue('P0', 'BOUNDARY_SOURCE_LOCALE_JOIN_MISSING', 'Locale is missing from the pinned boundary collection.', localeId, boundarySourceFile)
      }
    }
  } catch (error) {
    addIssue('P0', 'BOUNDARY_SOURCE_READ_OR_PARSE_FAILED', error.message, null, boundarySourceFile)
  }
}

const priorSourceSeedContract = releaseContract?.priorPublicSourceSeedRegistry
if (!priorSourceSeedContract?.path || !priorSourceSeedContract?.sha256) {
  addIssue('P0', 'PRIOR_SOURCE_SEED_PIN_MISSING', 'The prior public URL seed registry and SHA are required.')
} else {
  const seedRows = priorSourceSeeds?.locales || []
  const seedLocaleIds = new Set(seedRows.map((row) => row.localeId))
  const seedCount = seedRows.reduce((sum, row) => sum + (row.seeds?.length || 0), 0)
  if (sha256(priorSourceSeedResult.text || '') !== priorSourceSeedContract.sha256) {
    addIssue('P0', 'PRIOR_SOURCE_SEED_SHA_MISMATCH', 'The pinned prior public URL seed registry SHA does not match.', null, priorSourceSeedFile)
  }
  if (
    priorSourceSeeds?.policy?.authority !== 'discovery_only' ||
    priorSourceSeeds?.policy?.mayNotSupportPublicClaimsWithoutReopening !== true
  ) {
    addIssue('P0', 'PRIOR_SOURCE_SEED_POLICY_MISMATCH', 'Prior public URL leads must remain discovery-only and require canonical reopening.', null, priorSourceSeedFile)
  }
  if (
    seedRows.length !== priorSourceSeedContract.localeCount ||
    seedLocaleIds.size !== priorSourceSeedContract.localeCount ||
    seedCount !== priorSourceSeedContract.seedCount
  ) {
    addIssue('P0', 'PRIOR_SOURCE_SEED_COUNT_MISMATCH', 'Prior public URL seed registry counts do not match the release contract.', null, priorSourceSeedFile)
  }
  for (const localeId of expectedIds) {
    if (!seedLocaleIds.has(localeId)) {
      addIssue('P0', 'PRIOR_SOURCE_SEED_LOCALE_JOIN_MISSING', 'Locale is missing from the prior public URL seed registry.', localeId, priorSourceSeedFile)
    }
  }
}

if (inventory) {
  const rows = inventory.locales || inventory.rows || []
  const ids = new Set(rows.map((row) => row.localeId))
  if (rows.length !== 100 || ids.size !== 100) {
    addIssue('P0', 'INVENTORY_COUNT_FAILED', `Inventory has ${rows.length}/${ids.size} rows.`)
  }
  for (const id of expectedIds) {
    if (!ids.has(id)) addIssue('P0', 'INVENTORY_JOIN_MISSING', 'Locale is missing from inventory.', id)
  }
}

const researchRoot = path.join(releaseRoot, 'research')
let researchDirs = []
try {
  researchDirs = (await readdir(researchRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
} catch {
  researchDirs = []
}

const requiredFiles = Object.keys(sidecarContract?.files || {})
const dossierSummaries = []

for (const localeId of researchDirs) {
  if (!expectedIds.has(localeId)) {
    addIssue('P0', 'UNKNOWN_RESEARCH_LOCALE', 'Research directory is not in the top-100 input.', localeId)
  }
  const parsed = {}
  const missingFiles = []
  for (const filename of requiredFiles) {
    const file = path.join(researchRoot, localeId, filename)
    try {
      await stat(file)
    } catch {
      missingFiles.push(filename)
      addIssue('P1', 'SIDECAR_MISSING', `${filename} is missing.`, localeId, file)
      continue
    }
    const result = await loadJson(file)
    parsed[filename] = result.value
    const expectedSchema = sidecarContract.files[filename].schemaVersion
    if (result.value?.schemaVersion !== expectedSchema) {
      addIssue(
        'P0',
        'SIDECAR_SCHEMA_VERSION',
        `${filename} schemaVersion must be ${expectedSchema}.`,
        localeId,
        file,
      )
    }
    if (result.value?.releaseId !== releaseContract?.releaseId) {
      addIssue('P0', 'SIDECAR_RELEASE_ID', `${filename} releaseId mismatch.`, localeId, file)
    }
    if (result.value?.localeId !== localeId) {
      addIssue('P0', 'SIDECAR_LOCALE_ID', `${filename} localeId mismatch.`, localeId, file)
    }
  }

  const sources = parsed['source-ledger.json']?.sources || []
  const sourceIds = new Set()
  const sourceUrls = new Set()
  for (const source of sources) {
    if (sourceIds.has(source.sourceId)) {
      addIssue('P0', 'DUPLICATE_SOURCE_ID', source.sourceId, localeId)
    }
    sourceIds.add(source.sourceId)
    if (!/^https?:\/\//.test(source.canonicalUrl || '')) {
      addIssue('P0', 'SOURCE_CANONICAL_URL', source.sourceId, localeId)
    }
    if (source.accessStatus !== 'opened') {
      addIssue('P0', 'SOURCE_NOT_OPENED', source.sourceId, localeId)
    }
    const normalizedUrl = String(source.canonicalUrl || '').replace(/\/$/, '')
    if (sourceUrls.has(normalizedUrl)) {
      addIssue('P1', 'DUPLICATE_SOURCE_URL', normalizedUrl, localeId)
    }
    sourceUrls.add(normalizedUrl)
  }

  const candidates = parsed['candidate-ledger.json']?.candidates || []
  for (const candidate of candidates.filter((item) => item.selectedAnchor === true)) {
    if (!Number.isFinite(candidate.coordinates?.lat) || !Number.isFinite(candidate.coordinates?.lon)) {
      addIssue('P0', 'SELECTED_ANCHOR_COORDINATES', candidate.candidateId, localeId)
    }
    if (
      ['unknown', 'outside_do_not_include', 'leakage'].includes(candidate.boundary?.relation) ||
      !candidate.boundary?.relation
    ) {
      addIssue('P0', 'SELECTED_ANCHOR_CONTAINMENT', candidate.candidateId, localeId)
    }
  }

  const claims = parsed['claim-ledger.json']?.claims || []
  for (const claim of claims.filter((item) => item.publishable === true)) {
    if (!Array.isArray(claim.support) || claim.support.length === 0) {
      addIssue('P0', 'PUBLISHABLE_CLAIM_WITHOUT_SUPPORT', claim.claimId, localeId)
    }
    for (const support of claim.support || []) {
      if (!sourceIds.has(support.sourceId)) {
        addIssue('P0', 'CLAIM_SOURCE_MISSING', `${claim.claimId} -> ${support.sourceId}`, localeId)
      }
      if (support.role === 'discovery_only') {
        addIssue('P0', 'DISCOVERY_ONLY_SUPPORT', claim.claimId, localeId)
      }
    }
    if (!Array.isArray(claim.jsonPointers) || claim.jsonPointers.length === 0) {
      addIssue('P0', 'PUBLISHABLE_CLAIM_WITHOUT_POINTER', claim.claimId, localeId)
    }
  }

  const qa = parsed['qa-research.json']
  dossierSummaries.push({
    localeId,
    complete: missingFiles.length === 0,
    missingFiles,
    sourceCount: sources.length,
    candidateCount: candidates.length,
    claimCount: claims.length,
    researchGate: qa?.researchGate ?? null,
    draftGate: qa?.draftGate ?? null,
    publicGate: qa?.publicGate ?? null,
    recommendedOutputType: qa?.recommendedOutputType ?? null,
  })
}

const localesRoot = path.join(releaseRoot, 'locales')
let localeFiles = []
try {
  localeFiles = (await readdir(localesRoot)).filter((name) => name.endsWith('.json'))
} catch {
  localeFiles = []
}
for (const filename of localeFiles) {
  const file = path.join(localesRoot, filename)
  const result = await loadJson(file)
  const page = result.value
  const localeId = filename.replace(/\.json$/, '')
  if (!expectedIds.has(localeId)) addIssue('P0', 'UNKNOWN_PUBLIC_LOCALE', filename, localeId, file)
  if (page?.schemaVersion !== releaseContract?.publicProjectionSchema) {
    addIssue('P0', 'PUBLIC_SCHEMA_VERSION', filename, localeId, file)
  }
  if (
    page?.status?.publicationAuthorized !== false ||
    page?.status?.indexPolicy !== 'noindex' ||
    page?.status?.activationStatus !== 'not_active'
  ) {
    addIssue('P0', 'PUBLIC_PROJECTION_SAFETY', filename, localeId, file)
  }
  if (page?.evidence?.sourceCount !== (page?.evidence?.sources || []).length) {
    addIssue('P0', 'PUBLIC_SOURCE_COUNT_MISMATCH', filename, localeId, file)
  }
  if (page?.evidence?.claimMapCount !== (page?.evidence?.claimSourceMap || []).length) {
    addIssue('P0', 'PUBLIC_CLAIM_COUNT_MISMATCH', filename, localeId, file)
  }
}

const severityCounts = Object.fromEntries(
  ['P0', 'P1', 'P2'].map((severity) => [
    severity,
    issues.filter((issue) => issue.severity === severity).length,
  ]),
)
const report = {
  schemaVersion: 'citywiki-research-validation-report-v1',
  releaseId: releaseContract?.releaseId ?? null,
  generatedAt: new Date().toISOString(),
  mode: allowIncomplete ? 'progress' : 'final',
  checks: {
    contractLoaded: Boolean(releaseContract),
    sidecarContractLoaded: Boolean(sidecarContract),
    editorialReviewContractLoaded: Boolean(editorialContract),
    structuredInputParsed: Boolean(input),
    structuredInputSha256: inputResult.text ? sha256(inputResult.text) : null,
    structuredInputLocaleCount: expectedLocales.length,
    inventoryPresent: Boolean(inventory),
    researchDirectoryCount: researchDirs.length,
    completeDossierCount: dossierSummaries.filter((item) => item.complete).length,
    publicProjectionCount: localeFiles.length,
  },
  severityCounts,
  allChecksPassed:
    severityCounts.P0 === 0 &&
    severityCounts.P1 === 0 &&
    dossierSummaries.length === 100 &&
    localeFiles.length === 100,
  dossierSummaries,
  issues,
}

await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ reportPath, ...report.checks, severityCounts, allChecksPassed: report.allChecksPassed }))

if (!allowIncomplete && !report.allChecksPassed) process.exitCode = 1
