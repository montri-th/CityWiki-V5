// Human-authored Wave C7 localizations. Thai and English keep canonical claim,
// noticing and respect identities while each language is edited naturally.

import { c7NoticingEvidenceStatus } from './wave-c7-reader-surfaces.mjs'
import {
  remediateC7C8EnglishDefinition,
  remediateC7C8EnglishLocalization,
} from './wave-c7-c8-reader-remediation.mjs'

const entries = new Map()

const sourceIdsForClaims = (claimIds, claimById) => [
  ...new Set(claimIds.flatMap((claimId) => claimById.get(claimId)?.sourceIds || [])),
]

export function registerC7EnglishDefinition(localeId, definition, surface) {
  definition = remediateC7C8EnglishDefinition(localeId, definition)
  entries.set(localeId, ({ thaiBody, mappedClaims }) => {
    const claimRows = mappedClaims.map((row) => {
      const text = definition.claims[row.claimId]
      if (!text) throw new Error(`${localeId}: missing English claim ${row.claimId}`)
      return {
        claimId: row.claimId,
        text,
        sourceIds: row.support.map((support) => support.sourceId),
      }
    })
    const claimById = new Map(claimRows.map((row) => [row.claimId, row]))
    const evidence = (claimIds) => ({ claimIds, sourceIds: sourceIdsForClaims(claimIds, claimById) })
    const boundPackValue = (text, claimIds = []) => claimIds.length
      ? { text, ...evidence(claimIds), evidenceStatus: 'editorial_synthesis_from_bound_claims' }
      : text
    if (thaiBody.kind !== 'source_limited_planning_draft') {
      return {
        schemaVersion: 'citywiki-reader-localization-v1',
        language: 'en',
        claimTranslations: claimRows,
        publicSeed: {
          label: boundPackValue(definition.pack.label, definition.pack.labelClaimIds),
          reason: boundPackValue(definition.pack.reason, definition.pack.reasonClaimIds),
          knownTitle: definition.pack.knownTitle,
          questionTitle: definition.pack.questionTitle,
          safeTitle: definition.pack.safeTitle,
          known: claimRows.map((row) => ({ text: row.text, claimIds: [row.claimId], sourceIds: row.sourceIds })),
          questions: definition.pack.questions,
          safeUse: definition.pack.safeUse.map((row) => row && typeof row === 'object'
            ? boundPackValue(row.text, row.claimIds || [])
            : row),
          nextAction: definition.pack.nextAction,
        },
      }
    }
    const thaiModules = thaiBody.supportedModules
    if (thaiModules.decision.recommendedDuration !== null || thaiModules.routeDraft.stops.length !== 0) {
      throw new Error(`${localeId}: C7 English localization requires withheld route and null duration`)
    }
    const chapters = definition.reader.chapters.map((row) => ({
      chapterId: row.chapterId,
      kicker: row.kicker,
      title: row.title,
      body: row.claimIds.map((claimId) => definition.claims[claimId]).join(' '),
      ...evidence(row.claimIds),
      ...(row.respectNote ? { respectNote: row.respectNote } : {}),
    }))
    const paragraphs = definition.reader.paragraphs.map((row) => ({
      text: row.text || `${row.lead} ${row.claimIds.map((claimId) => definition.claims[claimId]).join(' ')}`,
      ...evidence(row.claimIds),
    }))
    return {
      schemaVersion: 'citywiki-reader-localization-v1',
      language: 'en',
      claimTranslations: claimRows,
      supportedModules: {
        evidenceBindingContractVersion: thaiModules.evidenceBindingContractVersion,
        scopeNote: definition.reader.scopeNote,
        claimRefs: thaiModules.claimRefs,
        sourceRefs: thaiModules.sourceRefs,
        evidenceStatus: thaiModules.evidenceStatus,
        identity: {
          truthStatement: definition.reader.truthStatement,
          quickAnswer: definition.reader.quickAnswer,
          claimRefs: thaiModules.identity.claimRefs,
          sourceRefs: thaiModules.identity.sourceRefs,
          evidenceStatus: thaiModules.identity.evidenceStatus,
        },
        decision: {
          goodFor: definition.reader.goodFor,
          lessIdealFor: definition.reader.lessIdealFor,
          recommendedDuration: null,
          mainFriction: definition.reader.friction,
          claimRefs: thaiModules.decision.claimRefs,
          sourceRefs: thaiModules.decision.sourceRefs,
          evidenceStatus: thaiModules.decision.evidenceStatus,
        },
        story: {
          headline: definition.reader.headline,
          pullLine: definition.reader.pullLine,
          paragraphs,
          chapters,
          honestNote: definition.reader.honestNote,
          aftertaste: definition.reader.aftertaste,
          claimRefs: thaiModules.story.claimRefs,
          sourceRefs: thaiModules.story.sourceRefs,
          evidenceStatus: thaiModules.story.evidenceStatus,
        },
        routeDraft: {
          routeWithheld: true,
          mapNoteCitationPlacement: 'route_option',
          title: definition.reader.route.title,
          mapNote: definition.reader.route.mapNote,
          arrival: definition.reader.route.arrival,
          timing: definition.reader.route.timing,
          friction: definition.reader.friction,
          stops: [],
          steps: chapters.map((row) => ({ text: row.body, claimIds: row.claimIds, sourceIds: row.sourceIds })),
          claimRefs: thaiModules.routeDraft.claimRefs,
          sourceRefs: thaiModules.routeDraft.sourceRefs,
          evidenceStatus: thaiModules.routeDraft.evidenceStatus,
        },
        noticingDraft: claimRows.map((row) => ({
          noticingId: `${row.claimId.split('-claim-')[0]}-noticing-${row.claimId.split('-claim-')[1]}`,
          title: surface.noticingTitles[row.claimId].en,
          detail: row.text,
          claimIds: [row.claimId],
          sourceIds: row.sourceIds,
          evidenceStatus: c7NoticingEvidenceStatus(row.claimId),
        })),
        comfortRespectDraft: {
          items: surface.respect.map((row, index) => ({
            respectId: `${row.claimIds[0].split('-claim-')[0]}-respect-${index + 1}`,
            title: row.titleEn,
            note: row.noteEn,
            ...evidence(row.claimIds),
            guidanceStatus: 'editorial_guidance_from_bound_context',
          })),
        },
        faqDrafts: definition.reader.faqs.map(([q, a, claimIds = []]) => ({
          q,
          a,
          ...(claimIds.length ? evidence(claimIds) : {}),
        })),
      },
      limitations: definition.reader.limitations,
    }
  })
}

export function buildC7EnglishLocalization({ localeId, thaiBody, mappedClaims }) {
  const build = entries.get(localeId)
  const localization = build ? build({ thaiBody, mappedClaims }) : null
  return localization ? remediateC7C8EnglishLocalization(localeId, localization) : null
}
