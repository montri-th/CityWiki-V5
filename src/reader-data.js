// How many sources the reader card shows before deferring to the full ledger.
// Five is a reading decision, not the size of the evidence base — the page must
// say so rather than let the card pass for the complete list.
export const READER_CARD_SOURCE_LIMIT = 5;

const labels = {
  th: {
    what: "ที่นี่คืออะไร",
    why: "เรื่องที่ควรเข้าใจก่อนเดิน",
    fit: "เหมาะกับใคร",
    misfit: "อาจไม่เหมาะกับ",
    duration: "เวลาที่ควรเผื่อ",
    before: "เรื่องที่ควรเช็กก่อนออก",
    arrival: "ก่อนเริ่ม",
    timing: "เวลาที่ควรเผื่อ",
    mapScope: "พื้นที่ที่หน้านี้ครอบคลุม",
    sourceIntro: "แหล่งด้านล่างคือหน้าที่ใช้ตรวจสอบข้อความในฉบับนี้ รายละเอียดที่เปลี่ยนได้ควรตรวจจากต้นทางอีกครั้งก่อนเดินทาง",
  },
  en: {
    what: "What it is",
    why: "What to understand first",
    fit: "Good for",
    misfit: "Less ideal for",
    duration: "Time to allow",
    before: "What to check before you go",
    arrival: "Before you begin",
    timing: "Time to allow",
    mapScope: "Area covered by this page",
    sourceIntro: "The pages below support this edition. Recheck changeable details at their source before travel.",
  },
};

const scopeFirstSourceLimitedLocaleIds = new Set([
  "e8e26c3f-03ff-451a-a987-64d3752ff9a0",
  "05a6ee3f-b59d-41f4-865f-261122e86a2d",
  "78d0cc92-a03b-471e-8dd8-84039ee31f2a",
  "b4f15463-2ce0-49b8-8b8a-5f0bba2a2015",
]);

export function hasReaderValue(value) {
  if (value == null) return false;
  if (Array.isArray(value)) return value.some(hasReaderValue);
  if (typeof value === "object") return Object.values(value).some(hasReaderValue);
  if (typeof value !== "string") return true;
  const normalized = value.trim().toLowerCase();
  return Boolean(normalized && normalized !== "no data");
}

function readerValue(value, fallback = null) {
  return hasReaderValue(value) ? value : fallback;
}

function values(value) {
  return Array.isArray(value) ? value.filter(hasReaderValue) : [];
}

function uniqueValues(value) {
  return [...new Set(values(value))];
}

function sameValueSet(left, right) {
  const leftValues = uniqueValues(left).sort();
  const rightValues = uniqueValues(right).sort();
  return leftValues.length === rightValues.length
    && leftValues.every((value, index) => value === rightValues[index]);
}

function commonsThumbnailUrl(sourceUrl, width) {
  try {
    const source = new URL(sourceUrl);
    if (source.hostname !== "commons.wikimedia.org") return null;
    const decodedPath = decodeURIComponent(source.pathname);
    const marker = "/wiki/File:";
    if (!decodedPath.startsWith(marker)) return null;
    const fileName = decodedPath.slice(marker.length);
    if (!fileName) return null;
    const thumbnail = new URL("https://commons.wikimedia.org/w/index.php");
    thumbnail.searchParams.set("title", `Special:Redirect/file/${fileName}`);
    thumbnail.searchParams.set("width", String(width));
    return thumbnail.href;
  } catch {
    return null;
  }
}

function normalizeHero(document) {
  const hero = document.media?.hero;
  if (
    hero?.usageRightsStatus !== "confirmed_reusable"
    || !hasReaderValue(hero.url)
    || !hasReaderValue(hero.sourceUrl)
    || !hasReaderValue(hero.credit)
  ) return null;

  const widths = [960, 1280, 1920];
  const thumbnails = widths
    .map((width) => ({ width, url: commonsThumbnailUrl(hero.sourceUrl, width) }))
    .filter((item) => item.url);

  return {
    src: thumbnails.find((item) => item.width === 1280)?.url || hero.url,
    srcSet: thumbnails.length === widths.length
      ? thumbnails.map((item) => `${item.url} ${item.width}w`).join(", ")
      : null,
    position: "50% 50%",
    // Prefer the bilingual visual description and caption reviewed with the
    // governed media record. Older releases keep the conservative locale-name
    // fallback until their media copy receives the same review.
    alt: readerValue(hero.alt, document.locale?.name),
    caption: readerValue(hero.caption),
    credit: hero.credit,
    pageUrl: hero.sourceUrl,
    licenseUrl: hero.licenseUrl || null,
  };
}

// In-body documentary figures. Same rights bar as the hero, plus alt is
// mandatory: a figure without alt is not "backlogged", it does not render.
// The 2026-08-11 media round views every figure in a real browser before it
// ships, so alt always describes the actual frame.
function normalizeFigures(document) {
  const figures = values(document.media?.figures);
  return figures
    .filter((figure) =>
      figure?.usageRightsStatus === "confirmed_reusable"
      && hasReaderValue(figure.url)
      && hasReaderValue(figure.sourceUrl)
      && hasReaderValue(figure.credit)
      && hasReaderValue(figure.alt))
    .map((figure) => {
      const widths = [720, 1200];
      const thumbnails = widths
        .map((width) => ({ width, url: commonsThumbnailUrl(figure.sourceUrl, width) }))
        .filter((item) => item.url);
      return {
        src: thumbnails.find((item) => item.width === 1200)?.url || figure.url,
        srcSet: thumbnails.length === widths.length
          ? thumbnails.map((item) => `${item.url} ${item.width}w`).join(", ")
          : null,
        alt: figure.alt,
        caption: readerValue(figure.caption),
        credit: figure.credit,
        pageUrl: figure.sourceUrl,
        licenseUrl: figure.licenseUrl || null,
        afterChapterId: figure.afterChapterId || null,
      };
    });
}

function sourceRefsFromIds(sourceIds, sources) {
  const ordered = values(sources);
  const sourceById = new Map(ordered.map((source) => [source.id, source]));
  // Ledger position, counted over the payload's own source order, so an
  // in-body citation can point at a row on this page instead of repeating the
  // outbound link. One Klong Toei source was rendered 21 times before this.
  const ledgerIndexById = new Map(ordered.map((source, index) => [source.id, index + 1]));
  return uniqueValues(sourceIds)
    .map((sourceId) => sourceById.get(sourceId))
    .filter(Boolean)
    .map((source) => ({
      id: source.id,
      title: source.title,
      publisher: source.publisher,
      url: source.url,
      ledgerIndex: ledgerIndexById.get(source.id) || null,
    }));
}

function projectedSourceIds(value, output = new Set(), seen = new WeakSet()) {
  if (Array.isArray(value)) {
    value.forEach((entry) => projectedSourceIds(entry, output, seen));
    return output;
  }
  if (!value || typeof value !== "object") return output;
  if (seen.has(value)) return output;
  seen.add(value);
  for (const [key, entry] of Object.entries(value)) {
    if (["sources", "review", "release", "boundary"].includes(key)) continue;
    if (key === "sourceIds" && Array.isArray(entry)) {
      entry.filter(hasReaderValue).forEach((sourceId) => output.add(sourceId));
      continue;
    }
    projectedSourceIds(entry, output, seen);
  }
  return output;
}

function matchingClaimsForText(text, claimMappings) {
  if (!hasReaderValue(text)) return [];
  return values(claimMappings).filter((claim) => {
    const claimText = claim.text || claim.claimText;
    return hasReaderValue(claimText) && (text === claimText || text.includes(claimText));
  });
}

function canonicalReaderBinding(row, text, claimMappings) {
  const claimById = new Map(
    values(claimMappings).map((claim) => [claim.claimId, claim]),
  );
  const explicitClaimIds = values(row?.claimIds);
  const matchedClaims = matchingClaimsForText(text, claimMappings);
  const claimIds = explicitClaimIds.length
    ? explicitClaimIds
    : [...new Set(matchedClaims.map((claim) => claim.claimId).filter(hasReaderValue))];
  const canonicalSourceIds = [...new Set(claimIds.flatMap((claimId) => (
    values(claimById.get(claimId)?.sourceIds)
  )))];
  return {
    claimIds,
    sourceIds: canonicalSourceIds.length ? canonicalSourceIds : values(row?.sourceIds),
  };
}

function normalizeReaderTextRow(row, claimMappings, sources) {
  const text = typeof row === "string" ? row : row?.text;
  if (!hasReaderValue(text)) return null;
  const { claimIds, sourceIds } = canonicalReaderBinding(row, text, claimMappings);
  return {
    text,
    claimIds,
    sourceIds,
    sourceRefs: sourceRefsFromIds(sourceIds, sources),
  };
}

function normalizeBoundModuleField(container, field, claimMappings, sources) {
  const text = readerValue(container?.[field]);
  if (!hasReaderValue(text)) return null;

  const declaredClaimIds = uniqueValues(container?.claimRefs?.[field]);
  if (!declaredClaimIds.length) {
    return normalizeReaderTextRow(text, claimMappings, sources);
  }

  const claimById = new Map(
    values(claimMappings).map((claim) => [claim.claimId, claim]),
  );
  if (declaredClaimIds.some((claimId) => !claimById.has(claimId))) {
    return { text, claimIds: [], sourceIds: [], sourceRefs: [] };
  }

  const sourceIds = [...new Set(declaredClaimIds.flatMap((claimId) => (
    values(claimById.get(claimId)?.sourceIds)
  )))];
  const declaredSourceIds = uniqueValues(container?.sourceRefs?.[field]);
  if (!sourceIds.length || (declaredSourceIds.length && !sameValueSet(declaredSourceIds, sourceIds))) {
    return { text, claimIds: [], sourceIds: [], sourceRefs: [] };
  }

  const sourceRefs = sourceRefsFromIds(sourceIds, sources);
  if (sourceRefs.length !== sourceIds.length) {
    return { text, claimIds: [], sourceIds: [], sourceRefs: [] };
  }
  return { text, claimIds: declaredClaimIds, sourceIds, sourceRefs };
}

function mergeReaderBindings(rows) {
  const presentRows = values(rows);
  const claimIds = [...new Set(presentRows.flatMap((row) => values(row.claimIds)))];
  const sourceIds = [...new Set(presentRows.flatMap((row) => values(row.sourceIds)))];
  const sourceRefById = new Map(
    presentRows.flatMap((row) => values(row.sourceRefs)).map((source) => [source.id, source]),
  );
  return {
    claimIds,
    sourceIds,
    sourceRefs: sourceIds.map((sourceId) => sourceRefById.get(sourceId)).filter(Boolean),
  };
}

function normalizeStoryChapters(story, routeDraft, sources, claimMappings, language) {
  const directChapters = values(story?.chapters).map((chapter, index) => {
    const boundBody = normalizeReaderTextRow({
      text: readerValue(chapter.body),
      claimIds: chapter.claimIds,
      sourceIds: chapter.sourceIds,
    }, claimMappings, sources);
    return {
      chapterId: chapter.chapterId || null,
      kicker: readerValue(chapter.kicker),
      title: readerValue(chapter.title, String(index + 1)),
      headline: readerValue(chapter.headline),
      body: boundBody?.text || null,
      claimIds: boundBody?.claimIds || [],
      sourceIds: boundBody?.sourceIds || [],
      image: null,
      price: null,
      searchType: null,
      duration: null,
      sourceRefs: boundBody?.sourceRefs || [],
      respectNote: readerValue(chapter.respectNote),
    };
  });

  const routeStops = values(routeDraft?.stops).map((stop, index) => {
    const boundBody = normalizeReaderTextRow({
      text: readerValue(stop.detail),
      claimIds: stop.claimIds,
      sourceIds: stop.sourceIds,
    }, claimMappings, sources);
    return {
      kicker: readerValue(stop.role, language === "en" ? "Visit point" : "จุดแวะ"),
      title: readerValue(stop.name, String(index + 1)),
      headline: readerValue(stop.headline),
      body: boundBody?.text || null,
      claimIds: boundBody?.claimIds || [],
      sourceIds: boundBody?.sourceIds || [],
      image: null,
      price: null,
      searchType: null,
      duration: null,
      sourceRefs: boundBody?.sourceRefs || [],
      respectNote: readerValue(stop.respectNote),
    };
  });

  return directChapters.length ? directChapters : routeStops;
}

function normalizeRouteDraft(routeDraft, language, claimMappings, sources) {
  const copy = labels[language] || labels.th;
  if (routeDraft?.routeWithheld === true) {
    return {
      routeGuide: {
        mapNote: null,
        driverText: null,
        parkingNote: null,
        intro: null,
        introClaimIds: [],
        introSourceIds: [],
        introSourceRefs: [],
        options: [],
        isDraft: false,
      },
      trip: { steps: { [language]: [] }, friction: null },
    };
  }
  const explicitSteps = values(routeDraft?.steps)
    .map((item, index) => {
      const text = typeof item === "string" ? item : item?.text;
      const bound = normalizeReaderTextRow({
        text,
        claimIds: item?.claimIds || item?.claimRefs,
        sourceIds: item?.sourceIds || item?.sourceRefs,
      }, claimMappings, sources);
      return bound ? {
        id: item?.stepId || `step-${index + 1}`,
        ...bound,
      } : null;
    })
    .filter(Boolean);
  const stopSteps = values(routeDraft?.stops)
    .map((stop, index) => {
      const text = [stop.role, stop.name, stop.detail].filter(hasReaderValue).join(" · ");
      const bound = normalizeReaderTextRow({
        text,
        claimIds: stop.claimIds || stop.claimRefs,
        sourceIds: stop.sourceIds || stop.sourceRefs,
      }, claimMappings, sources);
      return bound ? {
        id: stop.candidateId || `stop-${index + 1}`,
        ...bound,
      } : null;
    })
    .filter(Boolean);
  const arrival = normalizeBoundModuleField(routeDraft, "arrival", claimMappings, sources);
  const timing = normalizeBoundModuleField(routeDraft, "timing", claimMappings, sources);
  const friction = normalizeBoundModuleField(routeDraft, "friction", claimMappings, sources);
  const mapNote = normalizeBoundModuleField(routeDraft, "mapNote", claimMappings, sources);
  const intro = ["title", "tripShape", "intro"]
    .map((field) => normalizeBoundModuleField(routeDraft, field, claimMappings, sources))
    .find((row) => hasReaderValue(row?.text)) || null;
  const mapNoteAsOption = routeDraft?.mapNoteCitationPlacement === "route_option";
  const options = [
    mapNoteAsOption && mapNote?.sourceRefs?.length
      ? { id: "map-note", kicker: copy.mapScope, title: copy.mapScope, note: mapNote.text, ...mapNote }
      : null,
    arrival
      ? { id: "arrival", kicker: copy.arrival, title: copy.arrival, note: arrival.text, ...arrival }
      : null,
    timing
      ? { id: "timing", kicker: copy.timing, title: copy.timing, note: timing.text, ...timing }
      : null,
  ].filter(Boolean);

  return {
    routeGuide: {
      mapNote: mapNoteAsOption ? null : readerValue(routeDraft?.mapNote),
      driverText: readerValue(routeDraft?.driverText),
      parkingNote: null,
      intro: intro?.text || null,
      introClaimIds: intro?.claimIds || [],
      introSourceIds: intro?.sourceIds || [],
      introSourceRefs: intro?.sourceRefs || [],
      options,
      isDraft: hasReaderValue(routeDraft),
    },
    trip: {
      steps: { [language]: explicitSteps.length ? explicitSteps : stopSteps },
      friction: friction?.text || null,
      frictionClaimIds: friction?.claimIds || [],
      frictionSourceIds: friction?.sourceIds || [],
      frictionSourceRefs: friction?.sourceRefs || [],
    },
  };
}

export function normalizeEvidenceItems(value, { claimMappings = [], sources = [] } = {}) {
  const rows = Array.isArray(value) ? value : hasReaderValue(value) ? [value] : [];
  return rows
    .map((row) => normalizeReaderTextRow(row, claimMappings, sources))
    .filter(Boolean);
}

export function normalizeFaqItems(value, { claimMappings = [], sources = [] } = {}) {
  return values(value)
    .map((row) => {
      const q = readerValue(row?.q);
      const a = readerValue(row?.a);
      if (!hasReaderValue(q) || !hasReaderValue(a)) return null;
      const binding = canonicalReaderBinding(row, `${q}\n${a}`, claimMappings);
      return {
        ...row,
        q,
        a,
        claimIds: binding.claimIds,
        sourceIds: binding.sourceIds,
        sourceRefs: sourceRefsFromIds(binding.sourceIds, sources),
      };
    })
    .filter(Boolean);
}

export function normalizeEvidencePack(document, { language = "th", sources = [] } = {}) {
  const localization = language === "th" ? null : document.body?.localizedContent?.[language];
  const localizedSeed = localization?.publicSeed || null;
  const seed = document.body?.publicSeed || {};
  const claimMappings = localizedSeed
    ? values(localization.claimTranslations)
    : values(document.evidence?.claimSourceMap);
  const localized = language === "en";
  if (document.body?.kind === "entity_resolution_pack") {
    return {
      kind: "entity_resolution_pack",
      knownTitle: localized ? "What this name can mean" : "ชื่อนี้อาจหมายถึงอะไร",
      knownItems: normalizeEvidenceItems(localizedSeed?.label || seed.labelInDatasetTh, { claimMappings, sources }),
      reasonTitle: localized ? "Why the full place name matters" : "ทำไมต้องระบุชื่อสถานที่ให้ครบ",
      reasonItems: normalizeEvidenceItems(localizedSeed?.reason || seed.whyResolutionMattersTh, { claimMappings, sources }),
      safeTitle: localizedSeed?.knownTitle || (localized ? "What the sources say about the name" : "แหล่งข้อมูลบอกอะไรเกี่ยวกับชื่อนี้"),
      safeItems: normalizeEvidenceItems(localizedSeed?.known || seed.safeToSayTh, { claimMappings, sources }),
      questionsTitle: localizedSeed?.questionTitle || (localized ? "Questions before choosing the place" : "คำถามก่อนเลือกสถานที่"),
      questionItems: normalizeEvidenceItems(localizedSeed?.questions || seed.questionsToResolveTh, { claimMappings, sources }),
      nextTitle: localized ? "Next step" : "ขั้นตอนถัดไป",
      nextItems: normalizeEvidenceItems(localizedSeed?.nextAction || seed.nextActionTh, { claimMappings, sources }),
    };
  }
  return {
    kind: "field_verification_pack",
    knownTitle: localizedSeed?.knownTitle || (localized ? "What is known now" : "สิ่งที่รู้ในตอนนี้"),
    knownItems: normalizeEvidenceItems(localizedSeed?.known || seed.knownNowTh, { claimMappings, sources }),
    reasonTitle: localized ? "What must be checked on site" : "สิ่งที่ต้องตรวจในพื้นที่จริง",
    reasonItems: [],
    safeTitle: localizedSeed?.safeTitle || (localized ? "How to use this information" : "ใช้ข้อมูลนี้อย่างไร"),
    safeItems: normalizeEvidenceItems(localizedSeed?.safeUse ?? localizedSeed?.safeUseNow ?? seed.safeUseNowTh, { claimMappings, sources }),
    questionsTitle: localizedSeed?.questionTitle || (localized ? "What to check before going" : "สิ่งที่ควรเช็กก่อนออก"),
    questionItems: normalizeEvidenceItems(localizedSeed?.questions ?? localizedSeed?.needsFieldCheck ?? seed.needsFieldCheckTh, { claimMappings, sources }),
    nextTitle: localized ? "Next step" : "ขั้นตอนถัดไป",
    nextItems: normalizeEvidenceItems(localizedSeed?.nextAction || seed.nextActionTh, { claimMappings, sources }),
  };
}

export function orderAreasForReader(areas) {
  return [...areas].sort((left, right) => left.rank - right.rank);
}

export function readerLayoutForStory(story) {
  return {
    scopeBeforeQuickAnswer: story?.readerProjection?.scopeBeforeQuickAnswer === true,
    boundaryAfterContent: true,
  };
}

export function outputDocumentToStory({ document, entry, language = "th" }) {
  if (document?.schemaVersion !== "citywiki-adaptive-public-locale-v2") {
    throw new Error("Unsupported CityWiki public locale schema");
  }
  if (document.locale?.localeId !== entry.localeId || document.locale?.slug !== entry.slug) {
    throw new Error("CityWiki locale manifest/document mismatch");
  }

  const copy = labels[language] || labels.th;
  const sourceLimited = document.body?.kind === "source_limited_planning_draft";
  const localization = language === "th" ? null : document.body?.localizedContent?.[language];
  if (language !== "th" && !localization) {
    throw new Error(`CityWiki ${language} reader localization unavailable`);
  }
  const modules = sourceLimited
    ? localization?.supportedModules || document.body.supportedModules || {}
    : {};
  const identity = modules.identity || {};
  const decision = modules.decision || {};
  const story = modules.story || {};
  const sources = values(document.evidence?.sources);
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const hasReaderCardDeclaration = sources.some((source) => /__(?:reader_card|citation_only)$/u.test(source.sourceType || ""));
  // Not truncated here: the limit belongs at the point of display, so the
  // ledger can still report how many were left out.
  const declaredReaderCardSources = hasReaderCardDeclaration
    ? sources.filter((source) => /__reader_card$/u.test(source.sourceType || "") && hasReaderValue(source?.supports))
    : [];
  const claimMappings = localization?.claimTranslations || document.evidence?.claimSourceMap || [];
  const routeDraft = modules.routeDraft || null;
  const route = normalizeRouteDraft(routeDraft, language, claimMappings, sources);
  const paragraphEvidence = values(story.paragraphEvidence);
  const knownClaimIds = new Set(values(claimMappings).map((claim) => claim.claimId));
  const openingParagraphs = values(story.paragraphs)
    .map((paragraph, index) => {
      const evidence = paragraphEvidence[index];
      const text = typeof paragraph === "string" ? paragraph : paragraph?.text;
      const row = evidence && typeof paragraph === "string"
        ? { text, claimIds: evidence.claimIds, sourceIds: evidence.sourceIds }
        : paragraph;
      const normalized = normalizeReaderTextRow(row, claimMappings, sources);
      if (!normalized || !evidence) return normalized;
      const declaredClaimIds = uniqueValues(evidence.claimIds);
      const declaredSourceIds = uniqueValues(evidence.sourceIds);
      if (
        !declaredClaimIds.length
        || declaredClaimIds.some((claimId) => !knownClaimIds.has(claimId))
        || !declaredSourceIds.length
        || !sameValueSet(declaredSourceIds, normalized.sourceIds)
      ) {
        return { text, claimIds: [], sourceIds: [], sourceRefs: [] };
      }
      return normalized;
    })
    .filter(Boolean);
  const chapters = sourceLimited
    ? normalizeStoryChapters(story, routeDraft, sources, claimMappings, language)
    : [];
  const comfort = modules.comfortRespectDraft || {};
  const respectItems = values(comfort.items).length
    ? values(comfort.items)
    : values(comfort.etiquette).length
      ? values(comfort.etiquette)
      : values(modules.respectDraft).map((note, index) => ({ title: `${index + 1}`, note }));
  const evidencePack = sourceLimited ? null : normalizeEvidencePack(document, { language, sources });
  const hero = sourceLimited ? normalizeHero(document) : null;
  const figures = sourceLimited ? normalizeFigures(document) : [];
  const durationField = sourceLimited
    ? normalizeBoundModuleField(decision, "recommendedDuration", claimMappings, sources)
    : null;
  const duration = durationField?.text || null;
  const scopeFirst = sourceLimited && scopeFirstSourceLimitedLocaleIds.has(document.locale.localeId);
  const identityTruthField = sourceLimited
    ? normalizeBoundModuleField(identity, "truthStatement", claimMappings, sources)
    : null;
  const quickAnswerField = sourceLimited
    ? normalizeBoundModuleField(identity, "quickAnswer", claimMappings, sources)
    : null;
  const storyPullLineField = sourceLimited
    ? normalizeBoundModuleField(story, "pullLine", claimMappings, sources)
    : null;
  const storyHeadlineField = sourceLimited
    ? normalizeBoundModuleField(story, "headline", claimMappings, sources)
    : null;
  const storyAftertasteField = sourceLimited
    ? normalizeBoundModuleField(story, "aftertaste", claimMappings, sources)
    : null;
  const goodForField = sourceLimited
    ? normalizeBoundModuleField(decision, "goodFor", claimMappings, sources)
    : null;
  const lessIdealForField = sourceLimited
    ? normalizeBoundModuleField(decision, "lessIdealFor", claimMappings, sources)
    : null;
  const mainFrictionField = sourceLimited
    ? normalizeBoundModuleField(decision, "mainFriction", claimMappings, sources)
    : null;
  const routeFrictionField = sourceLimited && !mainFrictionField
    ? normalizeBoundModuleField(routeDraft, "friction", claimMappings, sources)
    : null;
  const beforeField = mainFrictionField || routeFrictionField;
  const heroBinding = sourceLimited
    ? mergeReaderBindings([identityTruthField, storyPullLineField || identityTruthField])
    : mergeReaderBindings([evidencePack?.knownItems?.[0]]);

  const projected = {
    slug: entry.slug,
    name: document.locale.name,
    alias: language === "th" ? document.locale.name.en : document.locale.name.th,
    pronunciation: null,
    eyebrow: sourceLimited
      ? identityTruthField?.text
      : language === "en" ? "Choose the exact place before planning" : "เลือกสถานที่ให้ชัดก่อนวางแผน",
    thesis: sourceLimited
      ? readerValue(storyPullLineField?.text, identityTruthField?.text)
      : evidencePack?.knownItems?.[0]?.text,
    heroClaimIds: heroBinding.claimIds,
    heroSourceIds: heroBinding.sourceIds,
    heroSourceRefs: heroBinding.sourceRefs,
    quickAnswer: sourceLimited ? quickAnswerField?.text : null,
    quickAnswerClaimIds: quickAnswerField?.claimIds || [],
    quickAnswerSourceIds: quickAnswerField?.sourceIds || [],
    quickAnswerSourceRefs: quickAnswerField?.sourceRefs || [],
    meta: {
      recommendedDuration: sourceLimited ? duration : null,
      recommendedDurationClaimIds: durationField?.claimIds || [],
      recommendedDurationSourceIds: durationField?.sourceIds || [],
      recommendedDurationSourceRefs: durationField?.sourceRefs || [],
      estimatedTime: null,
      estimatedBudget: null,
    },
    keyHighlights: duration ? [{
      icon: "clock",
      text: duration,
      claimIds: durationField.claimIds,
      sourceIds: durationField.sourceIds,
      sourceRefs: durationField.sourceRefs,
    }] : [],
    heroMeta: duration ? [{
      icon: "clock",
      label: duration,
      claimIds: durationField.claimIds,
      sourceIds: durationField.sourceIds,
      sourceRefs: durationField.sourceRefs,
    }] : [],
    facets: sourceLimited ? [
      {
        icon: "book",
        title: copy.what,
        body: identityTruthField?.text,
        claimIds: identityTruthField?.claimIds || [],
        sourceIds: identityTruthField?.sourceIds || [],
        sourceRefs: identityTruthField?.sourceRefs || [],
      },
      {
        icon: "heart",
        title: copy.why,
        body: (storyPullLineField || storyHeadlineField)?.text,
        claimIds: (storyPullLineField || storyHeadlineField)?.claimIds || [],
        sourceIds: (storyPullLineField || storyHeadlineField)?.sourceIds || [],
        sourceRefs: (storyPullLineField || storyHeadlineField)?.sourceRefs || [],
      },
      {
        icon: "check",
        title: copy.fit,
        body: goodForField?.text,
        claimIds: goodForField?.claimIds || [],
        sourceIds: goodForField?.sourceIds || [],
        sourceRefs: goodForField?.sourceRefs || [],
      },
      {
        icon: "x",
        title: copy.misfit,
        body: lessIdealForField?.text,
        claimIds: lessIdealForField?.claimIds || [],
        sourceIds: lessIdealForField?.sourceIds || [],
        sourceRefs: lessIdealForField?.sourceRefs || [],
      },
      {
        icon: "clock",
        title: copy.duration,
        body: duration,
        claimIds: durationField?.claimIds || [],
        sourceIds: durationField?.sourceIds || [],
        sourceRefs: durationField?.sourceRefs || [],
      },
      {
        icon: "alert",
        title: copy.before,
        body: beforeField?.text,
        claimIds: beforeField?.claimIds || [],
        sourceIds: beforeField?.sourceIds || [],
        sourceRefs: beforeField?.sourceRefs || [],
      },
    ].filter((facet) => hasReaderValue(facet.body)) : [],
    audience: {
      fit: {
        summary: goodForField?.text,
        roles: [],
        claimIds: goodForField?.claimIds || [],
        sourceIds: goodForField?.sourceIds || [],
        sourceRefs: goodForField?.sourceRefs || [],
      },
      misfit: {
        summary: lessIdealForField?.text,
        roles: [],
        claimIds: lessIdealForField?.claimIds || [],
        sourceIds: lessIdealForField?.sourceIds || [],
        sourceRefs: lessIdealForField?.sourceRefs || [],
      },
    },
    opening: {
      heading: sourceLimited
        ? readerValue(storyHeadlineField?.text, identityTruthField?.text)
        : evidencePack?.knownTitle,
      headingClaimIds: storyHeadlineField?.claimIds || identityTruthField?.claimIds || [],
      headingSourceIds: storyHeadlineField?.sourceIds || identityTruthField?.sourceIds || [],
      headingSourceRefs: storyHeadlineField?.sourceRefs || identityTruthField?.sourceRefs || [],
      paragraphs: { [language]: sourceLimited ? openingParagraphs : [] },
      honestNote: sourceLimited ? readerValue(story.honestNote) : null,
      sourcesLine: null,
    },
    chapters,
    routeGuide: sourceLimited ? route.routeGuide : { options: [] },
    trip: sourceLimited ? route.trip : { steps: { [language]: [] }, friction: null },
    respect: sourceLimited
      ? respectItems.map((item, index) => {
          const text = [item.title, item.note].filter(hasReaderValue).join("\n");
          const binding = normalizeReaderTextRow({
            text,
            claimIds: item.claimIds || item.claimRefs,
            sourceIds: item.sourceIds || item.sourceRefs,
          }, claimMappings, sources);
          return binding ? {
            id: item.respectId || `respect-${index + 1}`,
            title: item.title,
            body: item.note,
            claimIds: binding.claimIds,
            sourceIds: binding.sourceIds,
            sourceRefs: binding.sourceRefs,
          } : null;
        }).filter(Boolean)
      : [],
    hero,
    figures,
    featureImage: null,
    map: null,
    sources: [],
    sourceIntro: null,
    factRibbon: [],
    boundary: null,
    noticing: sourceLimited
      ? values(modules.noticingDraft).map((item, index) => {
          const title = typeof item === "string" ? item : item.title;
          const detail = typeof item === "string" ? null : item.detail;
          const text = [title, detail].filter(hasReaderValue).join("\n");
          const binding = normalizeReaderTextRow({
            text,
            claimIds: item?.claimIds || item?.claimRefs,
            sourceIds: item?.sourceIds || item?.sourceRefs,
          }, claimMappings, sources);
          return binding ? {
            id: item?.noticingId || `noticing-${index + 1}`,
            title,
            detail,
            image: null,
            claimIds: binding.claimIds,
            sourceIds: binding.sourceIds,
            sourceRefs: binding.sourceRefs,
          } : null;
        }).filter(Boolean)
      : [],
    localSupport: sourceLimited && hasReaderValue(modules.localSupportDraft)
      ? {
          intro: null,
          items: values(modules.localSupportDraft.items).map((item) => ({ ...item, image: null })),
          supportActions: [],
          localEconomyNote: readerValue(modules.localSupportDraft.localEconomyNote),
          priceCaveat: null,
        }
      : null,
    bestTime: null,
    combineWith: [],
    combineWithHint: null,
    faqs: sourceLimited ? normalizeFaqItems(modules.faqDrafts, { claimMappings, sources }) : [],
    aftertaste: sourceLimited ? storyAftertasteField?.text : null,
    aftertasteClaimIds: storyAftertasteField?.claimIds || [],
    aftertasteSourceIds: storyAftertasteField?.sourceIds || [],
    aftertasteSourceRefs: storyAftertasteField?.sourceRefs || [],
    readerProjection: {
      scopeBeforeQuickAnswer: scopeFirst,
      boundaryAfterContent: true,
    },
    evidencePack,
    review: {
      scopeNote: sourceLimited ? readerValue(modules.scopeNote) : null,
      limitations: sourceLimited
        ? values(localization?.limitations || document.body.limitationsTh)
        : [],
      mappingStatus: document.evidence?.mappingStatus || null,
      sourceCount: Number(document.evidence?.sourceCount || 0),
      claimMapCount: Number(document.evidence?.claimMapCount || 0),
      claimSourceMap: values(claimMappings).map((claim) => ({
        ...claim,
        claimText: claim.text || claim.claimText,
        sourceTitles: values(claim.sourceIds)
          .map((sourceId) => sourceById.get(sourceId)?.title)
          .filter(hasReaderValue),
      })),
      assessment: document.quality?.assessment || null,
      confidence: document.quality?.confidence || null,
      strengths: language === "th" ? values(document.quality?.strengthsTh) : [],
      gaps: language === "th" ? values(document.quality?.gaps) : [],
      nextActions: language === "th" ? values(document.quality?.nextActionsTh) : [],
      indexedPublicationBlocked: document.quality?.indexedPublicationBlocked === true,
    },
    release: {
      id: document.releaseId,
      language,
      rendererVariant: document.status.rendererVariant,
      outputType: document.status.outputType,
      activationStatus: document.status.activationStatus,
      indexPolicy: document.status.indexPolicy,
      publicationAuthorized: document.status.publicationAuthorized,
      sourcePublicReady: document.status.sourcePublicReady,
    },
  };

  const usedSourceIds = projectedSourceIds(projected);
  const boundSources = hasReaderCardDeclaration
    ? declaredReaderCardSources
    : sources.filter((source) => usedSourceIds.has(source.id));
  const toReaderSource = (source) => ({
    id: source.id,
    title: source.title,
    publisher: source.publisher,
    note: source.supports,
    url: source.url,
    accessed: source.accessed || null,
  });
  const primarySources = boundSources.slice(0, READER_CARD_SOURCE_LIMIT);
  projected.sources = primarySources.map(toReaderSource);
  // The card showed five rows and read as the whole list. Carrying the rest
  // means the page can say "5 of 13" and hand over the remainder on request.
  projected.allSources = sources.map(toReaderSource);
  projected.sourceLedger = {
    shown: primarySources.length,
    bound: boundSources.length,
    total: sources.length,
  };
  projected.sourceIntro = primarySources.length ? copy.sourceIntro : null;
  return projected;
}
