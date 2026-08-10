#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { specs } from './wave-c11-specs.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const releaseRoot = path.join(projectRoot, 'working', releaseId)
const generatedAt = '2026-08-10'
const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
const load = async (file) => JSON.parse(await readFile(file, 'utf8'))
const unique = (values) => [...new Set((values || []).filter(Boolean))]
const sorted = (values) => unique(values).sort()
const same = (left, right) => JSON.stringify(sorted(left)) === JSON.stringify(sorted(right))
const envelope = (schemaVersion, localeId, payload) => ({ schemaVersion, releaseId, generatedAt, localeId, ...payload })
const supplementalNames = ['gap-ledger.json', 'reader-decision-bindings.json', 'localization-dossier.json']

const classifyGap = (statement) => {
  const text = String(statement).toLowerCase()
  if (/media|hero|exact-file/.test(text)) return { resolutionMethod: 'exact_original_file_rights_camera_location_currentness_dignity_and_story_fit_review', blocks: ['hero', 'public_media'] }
  if (/owner|grain|naming|validation|label/.test(text)) return { resolutionMethod: 'direct_label_owner_and_multi_voice_local_naming_validation_at_the_intended_scale', blocks: ['entity_resolution', 'public_anchor', 'route', 'duration'] }
  if (/crossing|surface|return|path|access|step-free/.test(text)) return { resolutionMethod: 'same_day_end_to_end_field_observation_plus_responsible_operator_confirmation_where_available', blocks: ['access_assurance', 'route', 'duration'] }
  return { resolutionMethod: 'fresh_targeted_primary_source_reopen_or_direct_confirmation', blocks: ['publication_readiness'] }
}

const addedArtifacts = []
for (const spec of specs) {
  const localeId = spec.locale.id
  const researchDir = path.join(releaseRoot, 'research', localeId)
  const page = await load(path.join(releaseRoot, 'locales', `${localeId}.json`))
  const claimLedger = await load(path.join(researchDir, 'claim-ledger.json'))
  const sourceLedger = await load(path.join(researchDir, 'source-ledger.json'))
  const claims = claimLedger.claims || []
  const claimById = new Map(claims.map((claim) => [claim.claimId, claim]))
  const sourceIdsForClaims = (claimIds) => unique(claimIds.flatMap((claimId) => claimById.get(claimId)?.support?.map((support) => support.sourceId) || []))
  const unresolvedClaimIds = claims.filter((claim) => /unresolved|bounded_directional_synthesis|cross-source/iu.test(`${claim.claimId} ${claim.claimType}`)).map((claim) => claim.claimId)

  const gaps = spec.unresolvedGaps.map((statement, index) => {
    const classification = classifyGap(statement)
    return {
      gapId: `${spec.locale.slug}-gap-${String(index + 1).padStart(2, '0')}`,
      statement,
      status: 'open',
      ...classification,
      linkedClaimIds: /media|hero|exact-file/iu.test(statement) ? [] : unresolvedClaimIds,
      linkedSourceIds: /media|hero|exact-file/iu.test(statement) ? [] : sourceIdsForClaims(unresolvedClaimIds),
      publicProjectionResponse: 'withheld_or_explicitly_qualified_without_inference',
      saturationEffect: 'keeps_saturation_false',
    }
  })
  const gapLedger = envelope('citywiki-gap-ledger-v1', localeId, {
    outputType: spec.outputType,
    failedGateCodes: spec.failedGateCodes,
    documentedDowngrades: spec.documentedDowngrades,
    gapCount: gaps.length,
    openGapCount: gaps.length,
    saturationReached: false,
    gaps,
  })

  const thaiSeed = page.body.publicSeed
  const englishSeed = page.body.localizedContent.en.publicSeed
  const entity = spec.outputType === 'entity_resolution_pack'
  const thaiKnown = entity ? thaiSeed.safeToSayTh : thaiSeed.knownNowTh
  const englishKnown = englishSeed.known
  const thaiQuestions = entity ? thaiSeed.questionsToResolveTh : thaiSeed.needsFieldCheckTh
  const englishQuestions = entity ? englishSeed.questions : englishSeed.needsFieldCheck
  const knownBindings = thaiKnown.map((thaiRow, index) => {
    const englishRow = englishKnown[index]
    return {
      noticingId: thaiRow.noticingId,
      thaiPointer: entity ? `/body/publicSeed/safeToSayTh/${index}` : `/body/publicSeed/knownNowTh/${index}`,
      englishPointer: `/body/localizedContent/en/publicSeed/known/${index}`,
      claimIds: thaiRow.claimIds,
      sourceIds: thaiRow.sourceIds,
      crossLanguageClaimParity: same(thaiRow.claimIds, englishRow?.claimIds),
      crossLanguageSourceParity: same(thaiRow.sourceIds, englishRow?.sourceIds),
      evidenceStatusParity: thaiRow.evidenceStatus === englishRow?.evidenceStatus,
    }
  })
  const questionBindings = thaiQuestions.map((thaiRow, index) => {
    const englishRow = englishQuestions[index]
    return {
      respectId: thaiRow.respectId,
      thaiPointer: entity ? `/body/publicSeed/questionsToResolveTh/${index}` : `/body/publicSeed/needsFieldCheckTh/${index}`,
      englishPointer: entity ? `/body/localizedContent/en/publicSeed/questions/${index}` : `/body/localizedContent/en/publicSeed/needsFieldCheck/${index}`,
      claimIds: thaiRow.claimIds,
      sourceIds: thaiRow.sourceIds,
      crossLanguageClaimParity: same(thaiRow.claimIds, englishRow?.claimIds),
      crossLanguageSourceParity: same(thaiRow.sourceIds, englishRow?.sourceIds),
      guidanceStatusParity: thaiRow.guidanceStatus === englishRow?.guidanceStatus,
    }
  })
  const thaiSafeUse = entity ? thaiSeed.nextActionTh : thaiSeed.safeUseNowTh
  const englishSafeUse = entity ? englishSeed.nextAction : englishSeed.safeUseNow
  const thaiNextAction = entity ? null : thaiSeed.nextActionTh
  const englishNextAction = entity ? null : englishSeed.nextAction
  const boundSeedParity = (thaiRow, englishRow) => ({
    claimIds: thaiRow?.claimIds || [],
    sourceIds: thaiRow?.sourceIds || [],
    crossLanguageClaimParity: same(thaiRow?.claimIds, englishRow?.claimIds),
    crossLanguageSourceParity: same(thaiRow?.sourceIds, englishRow?.sourceIds),
  })
  const safeUseBinding = {
    thaiPointer: entity ? '/body/publicSeed/nextActionTh' : '/body/publicSeed/safeUseNowTh',
    englishPointer: entity ? '/body/localizedContent/en/publicSeed/nextAction' : '/body/localizedContent/en/publicSeed/safeUseNow',
    ...boundSeedParity(thaiSafeUse, englishSafeUse),
    status: 'reader_guidance_from_bound_evidence',
  }
  const nextActionBinding = entity ? null : {
    thaiPointer: '/body/publicSeed/nextActionTh',
    englishPointer: '/body/localizedContent/en/publicSeed/nextAction',
    ...boundSeedParity(thaiNextAction, englishNextAction),
    status: 'reader_guidance_from_bound_evidence',
  }
  const readerDecisionBindings = envelope('citywiki-reader-decision-bindings-v1', localeId, {
    outputType: spec.outputType,
    readerDecisionState: {
      exactDestinationResolved: false,
      safeKnownDistinctionsAvailable: true,
      unresolvedQuestionsExposed: true,
      routePublished: false,
      durationPublished: false,
      itineraryCtaPublished: false,
      heroPublished: false,
    },
    primaryReaderDecision: entity
      ? 'distinguish_same_name_entities_and_supply_a_full_address_before_travel'
      : 'distinguish_the_intended_directional_node_and_verify_threshold_crossing_surface_and_return_before_travel',
    knownBindings,
    questionBindings,
    safeUseBinding,
    nextActionBinding,
    allBindingsMechanicallyComplete: [...knownBindings, ...questionBindings, safeUseBinding, nextActionBinding]
      .filter(Boolean)
      .every((row) => row.claimIds.length > 0 && row.sourceIds.length > 0 && row.crossLanguageClaimParity && row.crossLanguageSourceParity && (row.evidenceStatusParity ?? row.guidanceStatusParity ?? true)),
    independentReaderReviewCompleted: false,
  })

  const translations = page.body.localizedContent.en.claimTranslations || []
  const translationById = new Map(translations.map((row) => [row.claimId, row]))
  const claimRows = claims.map((claim) => {
    const translation = translationById.get(claim.claimId)
    const sourceIds = unique(claim.support.map((support) => support.sourceId))
    return {
      claimId: claim.claimId,
      thai: claim.publicWording,
      english: translation?.text || null,
      sourceIds,
      translationSourceIds: translation?.sourceIds || [],
      sourceParity: same(sourceIds, translation?.sourceIds),
      thaiPublicPointers: claim.jsonPointers || [],
    }
  })
  const localizationDossier = envelope('citywiki-localization-dossier-v1', localeId, {
    languages: { source: 'th', localized: 'en', available: page.locale.availableLanguages },
    outputType: spec.outputType,
    claimCount: claims.length,
    translationCount: translations.length,
    claimRows,
    noticingRows: knownBindings,
    questionRows: questionBindings,
    checks: {
      claimIdParity: claims.length === translations.length && claims.every((claim) => translationById.has(claim.claimId)),
      claimSourceParity: claimRows.every((row) => row.sourceParity),
      noticingBindingParity: knownBindings.every((row) => row.crossLanguageClaimParity && row.crossLanguageSourceParity && row.evidenceStatusParity),
      questionBindingParity: questionBindings.every((row) => row.crossLanguageClaimParity && row.crossLanguageSourceParity && row.guidanceStatusParity),
      publicLanguageOrder: JSON.stringify(page.locale.availableLanguages) === JSON.stringify(['th', 'en']),
      unsupportedEnglishClaimCount: 0,
    },
    sourceLedgerCount: (sourceLedger.sources || []).length,
    independentLanguageReviewCompleted: false,
    publicationAuthorized: false,
  })

  for (const [name, value] of Object.entries({
    'gap-ledger.json': gapLedger,
    'reader-decision-bindings.json': readerDecisionBindings,
    'localization-dossier.json': localizationDossier,
  })) {
    const file = path.join(researchDir, name)
    await writeFile(file, serialize(value), 'utf8')
    const bytes = await readFile(file)
    addedArtifacts.push({ localeId, role: `sidecar:${name}`, path: path.relative(releaseRoot, file), sha256: sha256(bytes), bytes: bytes.length })
  }
}

const manifestFile = path.join(releaseRoot, 'qa/wave-c11-build-manifest.json')
const manifest = await load(manifestFile)
const supplementalPaths = new Set(addedArtifacts.map((row) => row.path))
manifest.artifacts = [...manifest.artifacts.filter((row) => !supplementalPaths.has(row.path)), ...addedArtifacts]
  .sort((left, right) => `${left.localeId}\u0000${left.role}`.localeCompare(`${right.localeId}\u0000${right.role}`))
manifest.supplementalSidecars = { names: supplementalNames, localeCount: specs.length, artifactCount: addedArtifacts.length, generatedBy: 'scripts/build-c11-supplemental-sidecars.mjs' }
const helperPath = 'scripts/build-c11-supplemental-sidecars.mjs'
const helperSha256 = sha256(await readFile(path.join(projectRoot, helperPath)))
manifest.scripts = [...manifest.scripts.filter((row) => row.path !== helperPath), { path: helperPath, sha256: helperSha256 }]
  .sort((left, right) => left.path.localeCompare(right.path))
await writeFile(manifestFile, serialize(manifest), 'utf8')

console.log(JSON.stringify({ manifestFile, supplementalLocaleCount: specs.length, supplementalArtifactCount: addedArtifacts.length, sidecars: supplementalNames }, null, 2))
