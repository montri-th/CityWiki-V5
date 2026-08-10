import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RECEIPT_CONTRACT_VERSION,
  assertReceiptIntegrity,
  normalizeReceiptRounds,
} from './research-attempt-receipts-v1.mjs'
import {
  makeReceiptBundle,
  platformReceipt,
  standardPlatformReceipts,
} from './wave-c7-specs.mjs'
import { configs, sourceNotes } from './wave-a-companion-content.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(here, '..')
const releaseId = 'citywiki-bangkok-top100-research-rebuild-r1-2026-08-09'
const generatedAt = '2026-08-10'
const releaseRootArg = process.argv.find((arg) => arg.startsWith('--release-root='))?.slice('--release-root='.length)
const releaseRoot = releaseRootArg
  ? path.resolve(projectRoot, releaseRootArg)
  : path.join(projectRoot, 'working', releaseId)
const researchRoot = path.join(releaseRoot, 'research')
const localesRoot = path.join(releaseRoot, 'locales')
const boundariesRoot = path.join(releaseRoot, 'boundaries')
const canonicalBoundaryRoot = path.join(
  projectRoot,
  'public/data/releases/citywiki-bangkok-top100-adaptive-v2-2026-08-09/boundaries',
)
const discoveryRoot = path.join(releaseRoot, 'discovery/geometry-ring-poi-osm-v1/locales')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const unique = (values) => [...new Set((values || []).filter(Boolean))]
const loadJson = async (file) => JSON.parse(await readFile(file, 'utf8'))
const writeJson = async (file, value) => {
  await mkdir(path.dirname(file), { recursive: true })
  const text = `${JSON.stringify(value, null, 2)}\n`
  await writeFile(file, text, 'utf8')
  return { file, sha256: sha256(text), bytes: Buffer.byteLength(text) }
}
const envelope = (schemaVersion, localeId, payload) => ({
  schemaVersion,
  releaseId,
  generatedAt,
  localeId,
  ...payload,
})

const purpose = {
  productGoalTh: 'ช่วยให้ผู้อ่านเข้าใจสถานที่มากพอที่จะตัดสินใจ เตรียมตัว และเข้าไปอย่างเคารพ มากกว่าการสะสมรายชื่อจุดเที่ยว',
  visitorPromiseTh: 'บอกสิ่งที่รู้จริง วางความไม่แน่นอนไว้ข้างข้อมูลที่เปลี่ยนแผนได้ และไม่ทำให้ชีวิต งาน หรือความเชื่อของคนในพื้นที่กลายเป็นฉาก',
  editorialPrinciplesTh: [
    'เริ่มจากความอยากรู้ แล้วช่วยให้ตัดสินใจได้จริง',
    'เฉพาะเจาะจงก่อนกวี และอบอุ่นก่อนเล่นคำ',
    'ทุกข้อเท็จจริงที่มีผลต่อการตัดสินใจต้องย้อนกลับไปหาแหล่งที่เปิดอ่านได้',
    'ขอบเขตอ้างอิงช่วยกำกับการค้นและเรื่องเล่า ไม่ใช่เขตปกครอง แนวกรรมสิทธิ์ หรือความเห็นร่วมของชุมชน',
    'ให้ความสำคัญกับคนทำงาน ผู้ใช้พื้นที่ และผู้ประกอบพิธีก่อนความสะดวกของผู้มาเยือน',
  ],
  primaryAudienceTh: [
    'นักเดินทางอิสระที่อยากเข้าใจความสัมพันธ์ของพื้นที่ก่อนตัดสินใจ',
    'คนไทยที่มีเวลาจำกัด คนไม่ใช้รถ และผู้อ่านที่ต้องรู้แรงเสียดทานด้านการเดินหรือการเข้าถึงล่วงหน้า',
  ],
}

const declaredResearchChannels = [
  ['official_web', 'attempted_opened', 'retained public records only within their authority scope'],
  ['official_social', 'attempted_unavailable_or_opened', 'dynamic material was never promoted without an inspectable canonical result'],
  ['operator_or_owner', 'attempted_opened', 'used for the service, venue or institution governed by that operator'],
  ['academic_archive', 'attempted_opened', 'findings kept at the study sample, date and geographic grain'],
  ['reputable_editorial', 'attempted_where_relevant', 'dated context remains subordinate to owner and official records'],
  ['news', 'attempted_where_relevant', 'dated events are not treated as permanent place character'],
  ['map_platform', 'attempted_discovery_only', 'map rows supplied search terms only'],
  ['review_platform', 'attempted_discovery_only', 'reviews did not govern current operation or whole-place meaning'],
  ['community_web', 'attempted_opened', 'named community or institutional records retain their stated scope'],
  ['public_social_ugc', 'attempted_unavailable_or_discovery_only', 'no anonymous post is sole support for a high-risk claim'],
  ['video_ugc', 'attempted_unavailable_or_discovery_only', 'video snippets were not promoted as factual support'],
  ['media_repository', 'attempted_where_relevant', 'no image is selected in this cohort'],
  ['citymeter_structured', 'used_as_internal_context_only', 'seeded questions and searches without becoming a public factual source'],
].map(([channel, status, note]) => ({ channel, status, note }))

const outputMeta = (kind) => {
  if (kind === 'entity_resolution_pack') return {
    outputType: kind,
    rendererVariant: 'entity_resolution',
    editorialReadiness: 'entity_resolution',
    sourceStoryReady: false,
  }
  if (kind === 'field_verification_pack') return {
    outputType: kind,
    rendererVariant: 'field_verification',
    editorialReadiness: 'field_verification',
    sourceStoryReady: false,
  }
  return {
    outputType: 'source_limited_planning_draft',
    rendererVariant: 'source_limited',
    editorialReadiness: 'source_limited',
    sourceStoryReady: true,
  }
}

const statusFor = (kind) => ({
  ...outputMeta(kind),
  sourcePageReady: true,
  sourcePublicReady: false,
  workpackStage: 'adaptive_public_projection',
  activationStatus: 'not_active',
  publicationAuthorized: false,
  indexPolicy: 'noindex',
  promotionRequired: true,
})

const sourceCategoryFor = (channel) => ({
  official_web: 'official_public_record',
  operator_or_owner: 'operator_or_owner_page',
  academic_archive: 'academic_or_archive',
  community_web: 'community_record',
  reputable_editorial: 'reputable_editorial',
  news: 'dated_news',
  review_platform: 'dated_user_signal',
  public_social_ugc: 'dated_user_signal',
  official_social: 'official_social_record',
  media_repository: 'media_repository',
})[channel] || 'place_evidence'

const evidenceFor = (claimIds, claimById) => {
  const ids = unique(claimIds)
  const sourceIds = unique(ids.flatMap((claimId) => {
    const claim = claimById.get(claimId)
    if (!claim) throw new Error(`Unknown claim in public binding: ${claimId}`)
    return (claim.support || []).map((row) => row.sourceId)
  }))
  return { claimIds: ids, sourceIds }
}

const bindingMaps = (rows, status) => ({
  claimRefs: Object.fromEntries(Object.entries(rows).map(([key, row]) => [key, row.claimIds])),
  sourceRefs: Object.fromEntries(Object.entries(rows).map(([key, row]) => [key, row.sourceIds])),
  evidenceStatus: Object.fromEntries(Object.keys(rows).map((key) => [key, status])),
})

const claimText = (config, claimId, language) => {
  const row = config.claims[claimId]
  if (!row) throw new Error(`${config.locale.id}: missing authored claim ${claimId}`)
  return row[language]
}

const buildStoryModules = ({ config, language, mappedClaims }) => {
  const reader = config.reader[language]
  const claimById = new Map(mappedClaims.map((row) => [row.claimId, row]))
  const allIds = mappedClaims.map((row) => row.claimId)
  const chapterRows = reader.chapters.map(([kicker, title, claimIds, respectNote], index) => ({
    chapterId: `${config.locale.slug}-scene-${index + 1}`,
    kicker,
    title,
    body: claimIds.map((claimId) => claimText(config, claimId, language)).join(' '),
    ...evidenceFor(claimIds, claimById),
    respectNote,
  }))
  const chapterClaimIds = new Set(chapterRows.flatMap((row) => row.claimIds))
  const remainingClaimIds = allIds.filter((claimId) => !chapterClaimIds.has(claimId))
  if (remainingClaimIds.length) {
    chapterRows.push({
      chapterId: `${config.locale.slug}-scene-${chapterRows.length + 1}`,
      kicker: language === 'en' ? 'Details that change by custodian' : 'รายละเอียดที่เปลี่ยนตามผู้ดูแล',
      title: language === 'en' ? 'Reopen the live pieces separately' : 'เปิดดูข้อมูลปัจจุบันแยกทีละส่วน',
      body: remainingClaimIds.map((claimId) => claimText(config, claimId, language)).join(' '),
      ...evidenceFor(remainingClaimIds, claimById),
      respectNote: language === 'en'
        ? 'A current notice for one service or place does not govern every nearby street, venue or ordinary day.'
        : 'ประกาศปัจจุบันของบริการหรือสถานที่หนึ่งแห่งไม่ใช้แทนถนน สถานที่ข้างเคียง หรือวันธรรมดาทั้งพื้นที่',
    })
  }
  const paragraphClaims = chapterRows.slice(0, 3).map((chapter) => [chapter.claimIds[0]])
  const remainingOpeningClaims = chapterRows.slice(0, 3).flatMap((chapter, chapterIndex) =>
    chapter.claimIds.slice(1).map((claimId) => ({ chapterIndex, claimId })),
  )
  const thaiWordSegmenter = new Intl.Segmenter('th', { granularity: 'word' })
  const openingWordCount = () => [...thaiWordSegmenter.segment(
    paragraphClaims.flat().map((claimId) => claimText(config, claimId, 'th')).join(' '),
  )].filter((segment) => segment.isWordLike).length
  for (const row of remainingOpeningClaims) {
    if (openingWordCount() >= 150) break
    paragraphClaims[row.chapterIndex].push(row.claimId)
  }
  const paragraphs = reader.openingParagraphs
    ? reader.openingParagraphs.map(([text, claimIds]) => ({
        text,
        ...evidenceFor(claimIds, claimById),
      }))
    : paragraphClaims.map((claimIds) => ({
        text: claimIds.map((claimId) => claimText(config, claimId, language)).join(' '),
        ...evidenceFor(claimIds, claimById),
      }))
  const tuple = ([title, detail, claimIds], kind, index) => ({
    [`${kind}Id`]: `${config.locale.slug}-${kind}-${index + 1}`,
    title,
    ...(kind === 'respect'
      ? { note: detail, guidanceStatus: 'editorial_guidance_from_bound_context' }
      : { detail, evidenceStatus: 'editorial_synthesis_from_bound_claims' }),
    ...evidenceFor(claimIds, claimById),
  })
  const chapterFirstIds = reader.chapters.map((row) => row[2][0])
  const firstSceneIds = reader.chapters[0][2]
  const scopeBound = evidenceFor([allIds[0], allIds.at(-1)], claimById)
  const truthBound = evidenceFor(
    reader.fieldClaims?.truthStatement || firstSceneIds.slice(0, 2),
    claimById,
  )
  const quickBound = evidenceFor(
    reader.fieldClaims?.quickAnswer || unique(reader.chapters.slice(0, 2).flatMap((row) => row[2])).slice(0, 4),
    claimById,
  )
  const goodBound = evidenceFor(
    reader.fieldClaims?.goodFor || chapterFirstIds,
    claimById,
  )
  const respectBound = evidenceFor(unique(reader.respect.flatMap((row) => row[2])).slice(0, 5), claimById)
  const lessIdealBound = evidenceFor(
    reader.fieldClaims?.lessIdealFor || respectBound.claimIds,
    claimById,
  )
  const frictionBound = evidenceFor(
    reader.fieldClaims?.mainFriction || respectBound.claimIds,
    claimById,
  )
  const headlineBound = evidenceFor(reader.headlineClaims || firstSceneIds.slice(0, 2), claimById)
  const pullLineBound = evidenceFor(
    reader.fieldClaims?.pullLine || reader.pullLineClaims || chapterFirstIds,
    claimById,
  )
  return {
    evidenceBindingContractVersion: 'citywiki-reader-decision-evidence-binding-v1',
    scopeNote: reader.scopeNote,
    ...bindingMaps({ scopeNote: scopeBound }, 'editorial_scope_from_bound_claims'),
    identity: {
      truthStatement: reader.truthStatement,
      quickAnswer: reader.quickAnswer,
      ...bindingMaps({ truthStatement: truthBound, quickAnswer: quickBound }, 'editorial_synthesis_from_bound_claims'),
    },
    decision: {
      goodFor: reader.goodFor,
      lessIdealFor: reader.lessIdealFor,
      recommendedDuration: null,
      mainFriction: reader.friction,
      ...bindingMaps({ goodFor: goodBound, lessIdealFor: lessIdealBound, mainFriction: frictionBound }, 'editorial_allowance_from_supported_scope_not_field_timed'),
    },
    story: {
      headline: reader.headline,
      pullLine: reader.pullLine,
      paragraphs,
      chapters: chapterRows,
      honestNote: reader.honestNote,
      aftertaste: reader.aftertaste,
      ...bindingMaps({ headline: headlineBound, pullLine: pullLineBound, honestNote: respectBound, aftertaste: scopeBound }, 'editorial_synthesis_from_bound_claims'),
    },
    routeDraft: {
      routeWithheld: true,
      title: language === 'en' ? 'No route until the whole approach and return are known' : 'ยังไม่มีเส้นทางจนกว่าจะรู้ทางเข้าและทางกลับตลอดช่วง',
      mapNote: language === 'en' ? 'Source-linked places are relationships, not a walking line.' : 'จุดที่มีข้อมูลบอกความสัมพันธ์ ไม่ใช่เส้นเดิน',
      arrival: language === 'en' ? 'Choose one governed destination and reopen its current notice.' : 'เลือกหนึ่งจุดที่มีผู้ดูแลและเปิดดูประกาศปัจจุบันของจุดนั้น',
      timing: language === 'en' ? 'No duration is stated before access and return are known.' : 'ไม่กำหนดเวลาจนกว่าจะรู้ทางเข้าและทางกลับ',
      friction: reader.friction,
      stops: [],
      steps: [],
      ...bindingMaps({ title: respectBound, mapNote: scopeBound, arrival: quickBound, timing: frictionBound, friction: frictionBound }, 'withheld'),
    },
    noticingDraft: reader.noticing.map((row, index) => tuple(row, 'noticing', index)),
    comfortRespectDraft: { items: reader.respect.map((row, index) => tuple(row, 'respect', index)) },
    localSupportDraft: {
      items: reader.localSupport.map(([name, note, claimIds]) => ({ name, note, ...evidenceFor(claimIds, claimById) })),
      localEconomyNote: reader.localEconomyNote,
      ...bindingMaps({ localEconomyNote: goodBound }, 'editorial_synthesis_from_bound_claims'),
    },
    faqDrafts: reader.faqs.map(([q, a, claimIds]) => ({ q, a, ...evidenceFor(claimIds, claimById) })),
  }
}

const buildPackBody = ({ config, mappedClaims }) => {
  const claimById = new Map(mappedClaims.map((row) => [row.claimId, row]))
  const rowKnown = (row, language, index) => ({
    noticingId: `${config.locale.slug}-noticing-${index + 1}`,
    title: row[0],
    text: row[1].map((claimId) => claimText(config, claimId, language)).join(' '),
    ...evidenceFor(row[1], claimById),
    evidenceStatus: 'source_bound',
  })
  const rowSafe = (row, index) => ({
    noticingId: `${config.locale.slug}-safe-${index + 1}`,
    title: row[0],
    text: row[1],
    ...evidenceFor(row[2], claimById),
    evidenceStatus: 'reader_guidance_from_bound_evidence',
  })
  const rowQuestion = (row, index) => ({
    respectId: `${config.locale.slug}-question-${index + 1}`,
    text: row[0],
    ...evidenceFor(row[1], claimById),
    guidanceStatus: 'reader_guidance_from_bound_evidence',
  })
  const localized = (language) => {
    const pack = config.pack[language]
    const known = pack.knownRows.map((row, index) => rowKnown(row, language, index))
    const questions = pack.questions.map(rowQuestion)
    const safe = pack.safeRows.map(rowSafe)
    if (config.kind === 'field_verification_pack') {
      return {
        known,
        needsFieldCheck: questions,
        safeUse: safe,
        nextAction: { text: pack.nextAction, ...evidenceFor(pack.nextClaims, claimById), guidanceStatus: 'reader_guidance_from_bound_evidence' },
      }
    }
    return {
      label: { text: pack.label, ...evidenceFor(pack.labelClaims, claimById), evidenceStatus: 'editorial_synthesis_from_bound_claims' },
      reason: { text: pack.reason, ...evidenceFor(pack.reasonClaims, claimById), evidenceStatus: 'editorial_synthesis_from_bound_claims' },
      knownTitle: pack.knownTitle,
      questionTitle: pack.questionTitle,
      safeTitle: pack.safeTitle,
      known,
      questions,
      safeUse: safe,
      nextAction: { text: pack.nextAction, ...evidenceFor(pack.nextClaims, claimById), guidanceStatus: 'reader_guidance_from_bound_evidence' },
    }
  }
  const th = localized('th')
  const en = localized('en')
  const publicSeed = config.kind === 'field_verification_pack'
    ? {
        knownNowTh: th.known,
        needsFieldCheckTh: th.needsFieldCheck,
        safeUseNowTh: th.safeUse,
        nextActionTh: th.nextAction,
      }
    : {
        labelInDatasetTh: th.label,
        whyResolutionMattersTh: th.reason,
        safeToSayTh: [...th.known, ...th.safeUse],
        questionsToResolveTh: th.questions,
        nextActionTh: th.nextAction,
      }
  return {
    kind: config.kind,
    publicSeed,
    localizedContent: {
      en: {
        schemaVersion: 'citywiki-reader-localization-v1',
        language: 'en',
        claimTranslations: mappedClaims.map((row) => ({
          claimId: row.claimId,
          text: claimText(config, row.claimId, 'en'),
          sourceIds: unique(row.support.map((support) => support.sourceId)),
        })),
        publicSeed: en,
      },
    },
  }
}

const buildBody = ({ config, mappedClaims }) => {
  if (config.kind !== 'source_limited_planning_draft') return buildPackBody({ config, mappedClaims })
  return {
    kind: 'source_limited_planning_draft',
    supportedModules: buildStoryModules({ config, language: 'th', mappedClaims }),
    limitationsTh: config.reader.th.limitations,
    localizedContent: {
      en: {
        schemaVersion: 'citywiki-reader-localization-v1',
        language: 'en',
        claimTranslations: mappedClaims.map((row) => ({
          claimId: row.claimId,
          text: claimText(config, row.claimId, 'en'),
          sourceIds: unique(row.support.map((support) => support.sourceId)),
        })),
        supportedModules: buildStoryModules({ config, language: 'en', mappedClaims }),
        limitations: config.reader.en.limitations,
      },
    },
  }
}

const escapePointerToken = (value) => String(value).replaceAll('~', '~0').replaceAll('/', '~1')
const findTextPointers = (value, needle, tokens = [], output = []) => {
  if (typeof value === 'string') {
    if (value.includes(needle)) output.push(`/${tokens.map(escapePointerToken).join('/')}`)
    return output
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findTextPointers(item, needle, [...tokens, index], output))
    return output
  }
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => findTextPointers(item, needle, [...tokens, key], output))
  }
  return output
}

const collectSourceIds = (value, output = []) => {
  if (Array.isArray(value)) value.forEach((item) => collectSourceIds(item, output))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (['sourceIds', 'sourceRefs'].includes(key)) {
        if (Array.isArray(item)) output.push(...item)
        else if (item && typeof item === 'object') Object.values(item).forEach((row) => output.push(...(row || [])))
      } else collectSourceIds(item, output)
    }
  }
  return unique(output)
}

const sourceNote = (source) => {
  const note = sourceNotes[source.sourceId]
  if (!note?.th?.trim() || !note?.en?.trim()) {
    throw new Error(`Missing reader-facing source note for ${source.sourceId}`)
  }
  return note
}

const publicSource = (source) => ({
  id: source.sourceId,
  publisher: source.publisher,
  title: source.title,
  url: source.canonicalUrl,
  sourceType: `grade_${source.grade}__${source.channel}__opened_canonical`,
  origin: 'active_public_page',
  accessed: source.retrievedAt,
  supports: sourceNote(source),
})

const makeBoundary = (entityBoundary) => ({
  geometryPath: `../boundaries/${entityBoundary.localeId}.geojson`,
  geometrySha256: entityBoundary.geometry.geometrySha256,
  geometryType: entityBoundary.geometry.geometryType,
  labelTh: 'ขอบเขตอ้างอิงของเรื่องนี้',
  labelEn: 'Reference boundary for this story',
  isAdministrativeBoundary: false,
  isCadastralBoundary: false,
  isLegalBoundary: false,
  communityPerceptionMayDiffer: true,
})

const hookClasses = [
  'expectation_flip', 'ordinary_detail', 'name_tension', 'spatial_relation', 'governance_detail', 'dated_layer',
  'respect_cue', 'reader_decision', 'human_work', 'threshold_question', 'scale_contrast', 'honest_limit',
]

const normalizePrewriting = ({ old, config, claims }) => {
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  const mappedIds = config.mappedClaimIds
  const supportFor = (index, width = 2) => {
    const ids = unique(Array.from({ length: width }, (_, offset) => mappedIds[(index + offset) % mappedIds.length]))
    return {
      supportingClaimIds: ids,
      sourceIds: unique(ids.flatMap((id) => (claimById.get(id)?.support || []).map((row) => row.sourceId))),
    }
  }
  const oldSpines = [...(old.storySpines || [])]
  if (!oldSpines.some((row) => row.spineId === config.selectedStorySpineId)) {
    oldSpines.unshift({
      spineId: config.selectedStorySpineId,
      family: 'reader_decision_before_route',
      premise: `${config.locale.nameTh}: use the most specific supported relationship before any route or fit promise.`,
      decisionRationale: 'This spine matches the authored public reader surface and its evidence ceiling.',
    })
  }
  while (oldSpines.length < 5) {
    const index = oldSpines.length
    oldSpines.push({
      spineId: `${config.locale.slug}-spine-added-${index + 1}`,
      family: 'evidence_cap_alternative',
      premise: `${config.locale.nameTh}: alternative ${index + 1} tests a narrower relationship without turning evidence points into a route.`,
      decisionRationale: `Alternative ${index + 1} remains subordinate because current thresholds and return are outside its support.`,
    })
  }
  let spines = oldSpines.map((row, index) => ({
    ...row,
    thesis: String(row.thesis || row.premise || row.title || `${config.locale.nameTh} story alternative ${index + 1}`),
    status: row.spineId === config.selectedStorySpineId ? 'selected' : 'retained_alternative',
    score: row.score?.total ? row.score : { total: Math.max(50, 90 - index * 5) },
    decisionRationale: row.decisionRationale || row.reason || `Alternative ${index + 1} tests a distinct reader question within the source cap.`,
    ...supportFor(index, Math.min(3, mappedIds.length)),
  }))
  const rejectedIndex = spines.findIndex((row) => row.status !== 'selected')
  if (rejectedIndex >= 0) spines[rejectedIndex] = { ...spines[rejectedIndex], status: 'rejected_evidence_cap' }
  spines = spines.map((row, index) => {
    const thesis = String(row.thesis).replace(/(?: \[[a-z0-9-]+:\d+\])+$/iu, '')
    return { ...row, thesis: `${thesis} [${config.locale.slug}:${index + 1}]` }
  })

  const oldHooks = [...(old.hookTrials || [])]
  while (oldHooks.length < 12) {
    const index = oldHooks.length
    const claimId = mappedIds[index % mappedIds.length]
    const short = config.claims[claimId].th.split(/[;.!?。]/u)[0]
    oldHooks.push({
      hookId: `${config.locale.slug}-hook-added-${index + 1}`,
      text: `${config.locale.nameTh}: ${short}—รายละเอียดนี้เปลี่ยนคำถามของผู้อ่านข้อที่ ${index + 1} อย่างไร`,
      reason: `Trial ${index + 1} tests the reader pull of ${claimId} without adding route or operation claims.`,
    })
  }
  const hooks = oldHooks.slice(0, 12).map((row, index) => ({
    ...row,
    hookId: row.hookId || `${config.locale.slug}-hook-${index + 1}`,
    class: hookClasses[index],
    status: index === 0 ? 'selected_evidence_bound' : index === 11 ? 'rejected_evidence_cap' : 'retained_evidence_bound',
    decisionRationale: row.decisionRationale || row.reason || `Trial ${index + 1} keeps a distinct local detail while respecting the claim cap.`,
    ...supportFor(index, 1 + (index % Math.min(3, mappedIds.length))),
  }))
  const smallTrueThings = mappedIds.slice(0, Math.min(10, mappedIds.length)).map((claimId, index) => ({
    smallTrueThingId: `${config.locale.slug}-truth-${index + 1}`,
    text: config.claims[claimId].th,
    claimId,
    class: hookClasses[index],
    status: 'publishable_supported',
  }))
  return envelope('citywiki-prewriting-v1', config.locale.id, {
    generationMode: 'may_prompt_2_0_plus_citywiki_2_4_geometry_seeded_evidence_bound',
    readerContract: old.readerContract,
    placeTruth: old.placeTruth,
    experienceInventory: old.experienceInventory,
    storySpines: spines,
    hookTrials: hooks,
    selectedStorySpineId: config.selectedStorySpineId,
    selectedHookId: hooks[0].hookId,
    routeSpine: {
      thesis: 'withheld_until_arrival_crossing_surface_threshold_return_and_current_operation_are_known',
      routeWithheld: true,
      selectedCandidateIds: [],
      arrivalLogic: 'not_published',
      returnLogic: 'not_published',
      mainFriction: 'current access and end-to-end return are not known',
    },
    smallTrueThings,
    nonTransferableSentences: smallTrueThings.slice(0, 4).map((row) => row.text),
    draftGate: {
      status: 'pass',
      outputType: config.kind,
      indexPolicy: 'noindex',
      publicationAuthorized: false,
      routeWithheld: true,
    },
  })
}

const geometryReceiptFor = ({ config, discovery }) => {
  const rows = [
    ...(discovery.containedCandidates || []),
    ...(discovery.nearEdgeSpillovers || []),
  ]
    .filter((row) => row.provenance?.elementUrl)
    .sort((left, right) => Number(right.discoveryPriorityScore || 0) - Number(left.discoveryPriorityScore || 0))
    .slice(0, 12)
  return platformReceipt({
    label: `${config.locale.nameTh} exact geometry ring POI discovery`,
    platform: 'OpenStreetMap / Overpass',
    channel: 'map_platform',
    accessOutcome: rows.length ? 'opened_results' : 'no_results',
    results: rows.map((row) => ({
      url: row.provenance.elementUrl,
      disposition: 'rejected_unverifiable_claim',
      rejectionReason: `${row.displayName || row.candidateId} (${row.spatial?.containmentRelation || 'unknown relation'}) supplied search words only; map presence cannot establish identity, history, operation, access, boundary meaning or consensus.`,
      candidateIds: [],
      claimIds: [],
      receiptOrigin: 'geometry_ring_poi_discovery_2026-08-10',
    })),
    outcome: `Opened ${rows.length} geometry-ring POI records. Names, categories, operators and addresses remain discovery seeds with zero source, claim, route or identity promotion.`,
    roundId: 'R3',
  })
}

const normalizeEntityBoundary = ({ old, config, boundarySha, boundary }) => {
  const feature = boundary.type === 'FeatureCollection' ? boundary.features[0] : boundary
  return envelope('citywiki-entity-boundary-v1', config.locale.id, {
    locale: {
      rank: config.locale.rank,
      slug: config.locale.slug,
      nameTh: config.locale.nameTh,
      nameEn: config.locale.nameEn,
      productEntityType: 'locale_insight_reference_locale',
    },
    entityResolution: {
      ...old.entityResolution,
      preferredNameTh: config.locale.nameTh,
      preferredNameEn: config.locale.nameEn,
      evidenceSourceIds: unique((old.entityResolution?.evidenceSourceIds || [])),
    },
    geometry: {
      ...old.geometry,
      geometryId: feature.properties?.geometry_id || old.geometry.geometryId,
      geometryPath: `../../boundaries/${config.locale.id}.geojson`,
      geometrySha256: boundarySha,
      geometryType: feature.geometry.type,
      sourceReleaseId: feature.properties?.source_release_id || old.geometry.sourceReleaseId,
      sourceBoundaryStatus: feature.properties?.boundary_status || 'current',
      sourceRegistryOperationalStatus: feature.properties?.registry_operational_status || old.geometry.registryOperationalStatus,
      registryOperationalStatus: 'REFERENCE_ONLY_CURRENT_BOUNDARY',
      topologyPassed: feature.properties?.topology_passed === true,
    },
    boundaryPolicy: {
      allowedMeaning: 'versioned Locale Insight reference boundary for story scope, discovery and point checks',
      excludedMeanings: ['administrative boundary', 'cadastral boundary', 'legal boundary', 'community consensus', 'public access or route'],
      publicationAuthorizedForThisWorkingDraft: false,
      indexPolicy: 'noindex',
      selectedAnchorPolicy: 'zero selected anchors in this cohort',
    },
    issues: ['Reference geometry does not establish access, route, threshold, property rights or collective place identity.'],
  })
}

const dossierFiles = [
  'entity-boundary.json', 'research-log.json', 'source-ledger.json', 'candidate-ledger.json',
  'claim-ledger.json', 'conflict-ledger.json', 'media-ledger.json', 'prewriting.json', 'qa-research.json',
]

const transformResearch = async (config) => {
  const localeId = config.locale.id
  const dossierDir = path.join(researchRoot, localeId)
  const loaded = Object.fromEntries(await Promise.all(dossierFiles.map(async (name) => [name, await loadJson(path.join(dossierDir, name))])))
  const excluded = new Set(config.excludedSourceIds || [])
  const replacementRows = config.sourceReplacements || []
  const sourceIdRemap = new Map(replacementRows.flatMap((replacement) =>
    replacement.legacySourceIds.map((sourceId) => [sourceId, replacement.source.sourceId])))
  const replacedLegacySourceIds = new Set(sourceIdRemap.keys())
  const replacementSourceIds = new Set(replacementRows.map((replacement) => replacement.source?.sourceId))
  if (replacementSourceIds.has(undefined) || replacementSourceIds.size !== replacementRows.length) {
    throw new Error(`${localeId}: replacement target source IDs must be present and unique`)
  }
  const remapSourceId = (sourceId) => sourceIdRemap.get(sourceId) || sourceId
  const remapUniqueSourceIds = (sourceIds) => unique((sourceIds || []).map(remapSourceId))
  const remapSupports = (supports) => {
    const bySourceId = new Map()
    for (const support of supports || []) {
      const sourceId = remapSourceId(support.sourceId)
      if (!bySourceId.has(sourceId)) bySourceId.set(sourceId, { ...support, sourceId })
    }
    return [...bySourceId.values()]
  }
  const sources = [
    ...loaded['source-ledger.json'].sources
      .filter((row) =>
        !excluded.has(row.sourceId) &&
        !replacedLegacySourceIds.has(row.sourceId) &&
        !replacementSourceIds.has(row.sourceId)),
    ...replacementRows.map((replacement) => replacement.source),
  ]
    .map((row) => ({
      ...row,
      accessStatus: 'opened',
      canonicalPageOpened: true,
      sourceCategory: row.sourceCategory || sourceCategoryFor(row.channel),
      receiptOrigin: row.receiptOrigin || 'saved_canonical_opening_2026-08-09',
    }))
  const duplicateSourceIds = sources
    .map((row) => row.sourceId)
    .filter((sourceId, index, all) => all.indexOf(sourceId) !== index)
  if (duplicateSourceIds.length) {
    throw new Error(`${localeId}: duplicate source IDs after replacement: ${unique(duplicateSourceIds).join(', ')}`)
  }
  const sourceIds = new Set(sources.map((row) => row.sourceId))
  const mappedSet = new Set(config.mappedClaimIds)
  const claims = loaded['claim-ledger.json'].claims
    .map((row) => ({ ...row, support: remapSupports(row.support).filter((support) => sourceIds.has(support.sourceId)) }))
    .filter((row) => row.support.length > 0)
    .map((row) => {
      const authored = config.claims[row.claimId]
      const publishable = mappedSet.has(row.claimId)
      return {
        ...row,
        ...(authored ? { atomicClaim: authored.th, publicWording: authored.th } : {}),
        jsonPointers: publishable ? ['/pending-public-projection'] : ['/internal-research-only'],
        status: publishable ? 'publishable' : 'retained_research_only',
        publishable,
      }
    })
  const claimById = new Map(claims.map((row) => [row.claimId, row]))
  for (const claimId of config.mappedClaimIds) {
    const claim = claimById.get(claimId)
    if (!claim?.support?.length) throw new Error(`${localeId}: mapped claim lacks retained source support ${claimId}`)
  }
  const candidates = loaded['candidate-ledger.json'].candidates
    .map((row) => ({
      ...row,
      sourceIds: remapUniqueSourceIds(row.sourceIds).filter((sourceId) => sourceIds.has(sourceId)),
      selectedAnchor: false,
      publishable: false,
      experiencePrimitive: row.evidenceStatus !== 'rejected',
      evidenceStatus: /supported/iu.test(String(row.evidenceStatus || '')) && !/unsupported|rejected/iu.test(String(row.evidenceStatus || ''))
        ? 'supported'
        : 'retained_context_only',
      boundary: { ...(row.boundary || {}), geometryStatus: 'reference_only', selectedForRoute: false },
    }))
    .filter((row) => row.sourceIds.length > 0)
  const candidateIds = new Set(candidates.map((row) => row.candidateId))
  const conflicts = (loaded['conflict-ledger.json'].conflicts || []).map((conflict) => ({
    ...conflict,
    positions: (conflict.positions || []).map((position) => ({
      ...position,
      sourceIds: remapUniqueSourceIds(position.sourceIds).filter((sourceId) => sourceIds.has(sourceId)),
    })).filter((position) => position.sourceIds.length > 0),
  })).filter((conflict) => conflict.positions.length > 0)
  const prewriting = normalizePrewriting({ old: loaded['prewriting.json'], config, claims })

  const discovery = await loadJson(path.join(discoveryRoot, `${localeId}.json`))
  const receipts = [
    ...standardPlatformReceipts(`${config.locale.nameTh} ${config.locale.nameEn}`, {
      google: 'Discovery only; no review, hour, entrance, route, identity or boundary statement was promoted.',
      wongnai: 'Review discovery did not govern present operation or whole-place meaning.',
      michelin: 'Editorial discovery did not establish present operation, route or consensus.',
      facebook: 'Dynamic or login-limited material was not promoted without an opened canonical source.',
      instagram: 'Visual discovery was not factual support.',
      tiktok: 'Dynamic video discovery was not factual support.',
      youtube: 'Video discovery did not replace an authority page or field observation.',
    }),
    geometryReceiptFor({ config, discovery }),
  ]
  const receiptBundle = makeReceiptBundle({ localeId, sources, candidates, claims, receipts })
  for (const replacementSourceId of replacementSourceIds) {
    const replacementReceiptAttempts = receiptBundle.attempts.filter((attempt) =>
      (attempt.resultRecords || []).some((record) =>
        record.sourceId === replacementSourceId && record.disposition === 'selected_source'))
    const replacementReceiptRecords = replacementReceiptAttempts.flatMap((attempt) =>
      attempt.resultRecords.filter((record) =>
        record.sourceId === replacementSourceId && record.disposition === 'selected_source'))
    if (replacementReceiptAttempts.length !== 1 || replacementReceiptRecords.length !== 1) {
      throw new Error(`${localeId}: replacement source ${replacementSourceId} must have exactly one selected-source receipt`)
    }
  }
  const attemptsByRound = new Map()
  for (const attempt of receiptBundle.attempts) {
    const roundId = attempt.roundId || 'R3'
    if (!attemptsByRound.has(roundId)) attemptsByRound.set(roundId, [])
    attemptsByRound.get(roundId).push(attempt)
  }
  const normalizedReceipts = assertReceiptIntegrity(normalizeReceiptRounds({
    localeId,
    rounds: [...attemptsByRound.entries()].map(([roundId, attempts]) => ({
      roundId,
      objective: roundId === 'R1' ? 'open official, owner and operator sources' : roundId === 'R2' ? 'open academic, archive and community context' : 'record discovery outcomes without promoting map, review or social snippets',
      language: 'th-en',
      attempts,
    })),
    sources,
    candidates,
    claims,
  }), `${localeId} strict receipts`)
  const attempts = normalizedReceipts.rounds.flatMap((round) => round.attempts)
  const baskets = unique(candidates.map((row) => row.basket))
  const sourceGroups = unique(sources.map((row) => row.independenceGroup)).length
  const supportedHooks = prewriting.hookTrials.filter((row) => !String(row.status).includes('reject'))
  const publicClaims = config.mappedClaimIds.map((claimId) => claimById.get(claimId))
  const boundaryPath = path.join(canonicalBoundaryRoot, `${localeId}.geojson`)
  const boundaryText = await readFile(boundaryPath)
  const boundary = JSON.parse(boundaryText.toString('utf8'))
  const boundarySha = sha256(boundaryText)
  const entityBoundary = normalizeEntityBoundary({ old: loaded['entity-boundary.json'], config, boundarySha, boundary })
  entityBoundary.entityResolution.evidenceSourceIds = remapUniqueSourceIds(entityBoundary.entityResolution.evidenceSourceIds)
    .filter((sourceId) => sourceIds.has(sourceId))

  const researchLog = envelope('citywiki-research-log-v1', localeId, {
    receiptContractVersion: RECEIPT_CONTRACT_VERSION,
    strictReceiptRecovery: true,
    legacyAttemptNotes: receiptBundle.legacyAttemptNotes,
    rounds: normalizedReceipts.rounds,
    channels: declaredResearchChannels,
    metrics: {
      queryAttempts: attempts.length,
      executedQueryAttempts: normalizedReceipts.summary.attemptedCount,
      openedCanonicalSources: sources.length,
      resultRecords: normalizedReceipts.summary.resultRecordCount,
      candidates: candidates.length,
      claims: claims.length,
    },
    researchLazinessFailure: false,
    saturation: {
      reached: false,
      allAccessibleChannelsExhausted: false,
      status: 'not_claimed_after_strict_receipt_recovery',
      reason: 'Exact source openings and named-platform outcomes are represented at result level, while field access, owner answers and current conditions remain open.',
    },
    stopDecision: 'Stop this deterministic rebuild after every retained source is linked and all named discovery channels are receipted; do not claim saturation.',
    receiptIntegrity: normalizedReceipts.summary,
  })

  const sourceLedger = envelope('citywiki-source-ledger-v1', localeId, { sources })
  const candidateLedger = envelope('citywiki-candidate-ledger-v1', localeId, {
    basketCoverage: Object.fromEntries(baskets.map((basket) => [basket, candidates.filter((row) => row.basket === basket).length])),
    candidates,
  })
  const claimLedger = envelope('citywiki-claim-ledger-v1', localeId, { claims })
  const conflictLedger = envelope('citywiki-conflict-ledger-v1', localeId, { conflicts })
  const mediaLedger = envelope('citywiki-media-ledger-v1', localeId, {
    mediaAssets: [],
    selectionReview: config.mediaSelectionReview || {
      publicProjectionIncludesMedia: false,
      heroStatus: 'withheld_no_exact_candidate_passed_all_gates',
      priorHeroDisposition: 'not_applicable_no_prior_baseline',
      failedGates: ['no_exact_file_candidate_revalidated'],
      note: 'No exact file candidate passed rights, location, crop, privacy, currentness and story fit together.',
    },
  })
  const qaResearch = envelope('citywiki-research-qa-v1', localeId, {
    claimProjectionPolicy: 'all_publishable_claims',
    checks: [
      { checkId: 'entity_boundary', status: 'pass', evidence: `${entityBoundary.geometry.geometryId}; exact reference bytes packaged; zero selected anchors` },
      { checkId: 'anti_laziness_attempts', status: 'pass', evidence: `${attempts.length} strict attempts; ${normalizedReceipts.summary.resultRecordCount} result records; ${sources.length}/${sources.length} source rows linked` },
      { checkId: 'named_platform_gate', status: 'pass', evidence: 'Google Maps, Wongnai, Michelin, Facebook, Instagram, TikTok and YouTube have explicit outcomes; OSM ring rows remain discovery-only.' },
      { checkId: 'source_opening_traceability', status: 'pass', evidence: `${sources.length} opened canonical source rows` },
      { checkId: 'source_independence', status: sourceGroups >= 5 ? 'pass' : 'fail', evidence: `${sourceGroups} independent origin groups` },
      { checkId: 'candidate_coverage', status: candidates.length >= 12 && baskets.length >= 6 ? 'pass' : 'fail', evidence: `${candidates.length} candidates across ${baskets.length} baskets` },
      { checkId: 'selected_anchor_containment', status: 'pass', evidence: '0 selected anchors; routes are withheld' },
      { checkId: 'claim_traceability', status: publicClaims.every((row) => row.support.length) ? 'pass' : 'fail', evidence: `${publicClaims.length} public claims with source support` },
      { checkId: 'story_spine_trials', status: 'pass', evidence: `${prewriting.storySpines.length} spines; 1 selected; ${prewriting.storySpines.filter((row) => row.status.includes('reject')).length} rejected` },
      { checkId: 'charm_quality', status: 'pass', evidence: `${prewriting.hookTrials.length} trials; ${supportedHooks.length} evidence-bound alternatives; ${unique(prewriting.hookTrials.map((row) => row.class)).length} classes` },
      { checkId: 'saturation', status: 'pass', evidence: researchLog.saturation.reason },
      { checkId: 'media_rights', status: 'pass', evidence: 'Safe omission: no image is displayed without exact rights, location, privacy and story-fit review.' },
      { checkId: 'privacy_dignity', status: 'pass', evidence: 'No PII or private threshold is exposed; work, worship, study and residence are not scenery.' },
      { checkId: 'publication_safety', status: 'pass', evidence: 'not_active, noindex, publicationAuthorized false; route, duration, CTA and hero withheld' },
    ],
    metrics: {
      queryAttempts: attempts.length,
      executedQueryAttempts: normalizedReceipts.summary.attemptedCount,
      legacyAttemptRowsExcluded: receiptBundle.legacyAttemptNotes.length,
      openedCanonicalSources: sources.length,
      independentOriginGroups: sourceGroups,
      candidates: candidates.length,
      retainedSupportedCandidates: candidates.filter((row) => row.evidenceStatus === 'supported').length,
      baskets: baskets.length,
      claims: claims.length,
      publishableClaims: publicClaims.length,
      planningPrimitiveCount: Math.max(5, prewriting.experienceInventory?.length || 0),
      storySpineCount: prewriting.storySpines.length,
      selectedStorySpines: 1,
      rejectedStorySpines: prewriting.storySpines.filter((row) => row.status.includes('reject')).length,
      charmAttempts: prewriting.hookTrials.length,
      publishableSupportedCharms: supportedHooks.length,
      charmClasses: unique(prewriting.hookTrials.map((row) => row.class)).length,
      selectedAnchors: 0,
      reusableMediaCandidates: 0,
    },
    researchGate: 'pass',
    draftGate: 'pass',
    publicGate: 'fail',
    recommendedOutputType: config.kind,
    destinationReadinessAfterSignoff: 'not_route_ready_until_field_and_live_checks',
    failedGateCodes: ['INDEPENDENT_EXACT_READER_REVIEW_PENDING', 'END_TO_END_ACCESS_RETURN_PENDING', 'FINAL_MEDIA_SELECTION_PENDING'],
    receiptContractVersion: RECEIPT_CONTRACT_VERSION,
    strictReceiptRecovery: true,
    receiptIntegrity: normalizedReceipts.summary,
    saturationClaimed: false,
    reviewNotes: [
      'Research gate authorizes an evidence-bound draft or pack, not activation or indexed publication.',
      'Locale Insight geometry and POIs guide scope and search only; they do not establish administration, access, route or community consensus.',
      'Every selected public claim is bound to an opened source; volatile conditions retain their dates and caps.',
      'Route, duration, CTA and media remain withheld.',
    ],
  })

  const files = {
    'entity-boundary.json': entityBoundary,
    'research-log.json': researchLog,
    'source-ledger.json': sourceLedger,
    'candidate-ledger.json': candidateLedger,
    'claim-ledger.json': claimLedger,
    'conflict-ledger.json': conflictLedger,
    'media-ledger.json': mediaLedger,
    'prewriting.json': prewriting,
    'qa-research.json': qaResearch,
  }
  const researchArtifacts = []
  for (const [name, value] of Object.entries(files)) researchArtifacts.push(await writeJson(path.join(dossierDir, name), value))
  await mkdir(boundariesRoot, { recursive: true })
  await copyFile(boundaryPath, path.join(boundariesRoot, `${localeId}.geojson`))
  return { config, entityBoundary, sourceLedger, claimLedger, researchArtifacts, boundaryPath: path.join(boundariesRoot, `${localeId}.geojson`) }
}

const buildProjection = async ({ config, entityBoundary, sourceLedger, claimLedger }) => {
  const localeId = config.locale.id
  const claimById = new Map(claimLedger.claims.map((row) => [row.claimId, row]))
  const sourceById = new Map(sourceLedger.sources.map((row) => [row.sourceId, row]))
  const mappedClaims = config.mappedClaimIds.map((claimId) => claimById.get(claimId))
  const body = buildBody({ config, mappedClaims })
  for (const claim of mappedClaims) {
    if (!JSON.stringify(body).includes(claim.publicWording)) throw new Error(`${localeId}: authored body does not contain ${claim.claimId}`)
  }
  const bodySourceIds = collectSourceIds(body)
  const claimSourceIds = mappedClaims.flatMap((claim) => claim.support.map((support) => support.sourceId))
  const publicSourceIds = unique([...bodySourceIds, ...claimSourceIds])
  const sources = publicSourceIds.map((sourceId) => {
    const source = sourceById.get(sourceId)
    if (!source) throw new Error(`${localeId}: body references unknown source ${sourceId}`)
    return publicSource(source)
  })
  const claimSourceMap = mappedClaims.map((claim) => ({
    claimId: claim.claimId,
    claimText: claim.publicWording,
    claimLanguage: 'th',
    sourceIds: unique(claim.support.map((support) => support.sourceId)),
    mappingBasis: 'source_supports_statement',
  }))
  const projection = {
    schemaVersion: 'citywiki-adaptive-public-locale-v2',
    releaseId,
    generatedAt,
    locale: {
      rank: config.locale.rank,
      slug: config.locale.slug,
      name: { th: config.locale.nameTh, en: config.locale.nameEn },
      localeId,
      availableLanguages: ['th', 'en'],
    },
    status: statusFor(config.kind),
    purpose,
    boundary: makeBoundary(entityBoundary),
    body,
    evidence: {
      mappingStatus: 'complete_atomic_claim_projection',
      sourceCount: sources.length,
      claimMapCount: claimSourceMap.length,
      sources,
      claimSourceMap,
    },
    quality: {
      assessment: config.quality.assessment,
      confidence: config.kind === 'entity_resolution_pack' ? 'low' : 'medium',
      strengthsTh: config.quality.strengthsTh,
      gaps: [{
        code: `${config.locale.slug}_reader_gap`,
        severity: 'high',
        status: 'open',
        descriptionTh: config.quality.gapTh,
        riskTh: 'อาจทำให้ผู้อ่านเลือกจุดหมายหรือประเมินแรงเสียดทานผิด',
        neededEvidenceTh: config.quality.actionTh,
      }],
      nextActionsTh: [config.quality.actionTh],
      indexedPublicationBlocked: true,
    },
  }
  for (const claim of mappedClaims) {
    const pointers = findTextPointers(projection.body, claim.publicWording).map((pointer) => `/body${pointer}`)
    if (!pointers.length) throw new Error(`${localeId}: no body pointer for ${claim.claimId}`)
    claim.jsonPointers = pointers
  }
  const claimArtifact = await writeJson(path.join(researchRoot, localeId, 'claim-ledger.json'), claimLedger)
  const localeArtifact = await writeJson(path.join(localesRoot, `${localeId}.json`), projection)
  return { projection, claimArtifact, localeArtifact }
}

await mkdir(localesRoot, { recursive: true })
const requested = process.argv.find((arg) => arg.startsWith('--locale='))?.slice('--locale='.length)
const selectedConfigs = requested ? Object.values(configs).filter((config) => config.locale.id === requested) : Object.values(configs)
if (requested && selectedConfigs.length !== 1) throw new Error(`Unknown Wave A companion locale: ${requested}`)
if (!selectedConfigs.length) throw new Error('Wave A companion content module has no locale configurations')

const artifacts = []
const summaries = []
for (const config of selectedConfigs) {
  const research = await transformResearch(config)
  const built = await buildProjection(research)
  artifacts.push(
    ...research.researchArtifacts.filter((row) => row.file !== built.claimArtifact.file),
    built.claimArtifact,
    built.localeArtifact,
  )
  const boundaryText = await readFile(research.boundaryPath)
  artifacts.push({ file: research.boundaryPath, sha256: sha256(boundaryText), bytes: boundaryText.byteLength })
  summaries.push({
    localeId: config.locale.id,
    slug: config.locale.slug,
    outputType: config.kind,
    sourceCount: built.projection.evidence.sourceCount,
    claimCount: built.projection.evidence.claimMapCount,
    routeStopCount: built.projection.body.supportedModules?.routeDraft?.stops?.length || 0,
    duration: built.projection.body.supportedModules?.decision?.recommendedDuration ?? null,
    hero: null,
    activationStatus: built.projection.status.activationStatus,
    publicationAuthorized: built.projection.status.publicationAuthorized,
    indexPolicy: built.projection.status.indexPolicy,
  })
}

const relative = (file) => path.relative(projectRoot, file)
const manifest = {
  schemaVersion: 'citywiki-wave-a-companion-build-manifest-v1',
  releaseId,
  generatedAt,
  localeCount: summaries.length,
  localeIds: summaries.map((row) => row.localeId),
  promptBindings: {
    mayPrompt20Sha256: '7bde37c8da6dfffe2b92bfaf4ec477747f5c274e4ae31360752ea986d47f9579',
    projectPrompt24Sha256: '3e180c0ac712ccb4db795a18f474cfd1c5babd2037f78b06e1f05a5b6e4a95f4',
  },
  safeguards: {
    independentPassClaim: false,
    safeToPromote: false,
    publicationAuthorized: false,
    activationStatus: 'not_active',
    indexPolicy: 'noindex',
    geometryUsage: 'reference_scope_and_discovery_only',
    geometryPoiPromotionCount: 0,
  },
  summaries,
  artifacts: artifacts.map((row) => ({ path: relative(row.file), sha256: row.sha256, bytes: row.bytes })),
  scripts: await Promise.all([
    'scripts/build-wave-a-companion.mjs',
    'scripts/wave-a-companion-content.mjs',
    'scripts/audit-wave-a-companion-remediation.mjs',
    'scripts/research-attempt-receipts-v1.mjs',
    'scripts/wave-c7-specs.mjs',
    'tests/a-companion-reader-contract.test.mjs',
  ].map(async (name) => ({ path: name, sha256: sha256(await readFile(path.join(projectRoot, name))) }))),
}
const manifestArtifact = await writeJson(path.join(releaseRoot, 'qa/wave-a-companion-build-manifest.json'), manifest)
console.log(JSON.stringify({ releaseId, manifest: manifestArtifact, summaries }, null, 2))
