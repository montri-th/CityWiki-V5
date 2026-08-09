const labels = {
  th: {
    what: "ที่นี่คืออะไร",
    why: "เรื่องที่ควรเข้าใจก่อนเดิน",
    fit: "เหมาะกับใคร",
    misfit: "อาจไม่เหมาะกับ",
    duration: "เวลาที่ร่างไว้",
    before: "สิ่งที่ต้องตรวจเพิ่ม",
    arrival: "การมาถึงที่ร่างไว้",
    timing: "จังหวะเวลาที่ร่างไว้",
    sourceIntro: "รายการนี้คือ source ledger ที่ใช้ตรวจงานต่อ ไม่ได้หมายความว่าทุกข้อความในหน้าถูกจับคู่กับหลักฐานครบแล้ว รายละเอียดที่เปลี่ยนได้ควรตรวจจากต้นทางอีกครั้ง",
  },
  en: {
    what: "What it is",
    why: "What to understand first",
    fit: "Good for",
    misfit: "Less ideal for",
    duration: "Draft duration",
    before: "What still needs checking",
    arrival: "Draft arrival note",
    timing: "Draft timing note",
    sourceIntro: "This is a source ledger for continued review. It does not mean every statement on the page has complete claim-level support. Recheck changeable details at the source.",
  },
};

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
    // The release has no reviewed visual description yet. The locale name is
    // deliberately conservative and the visible quality note discloses the gap.
    alt: document.locale?.name,
    credit: hero.credit,
    pageUrl: hero.sourceUrl,
    licenseUrl: hero.licenseUrl || null,
  };
}

function sourceNoteFromIds(sourceIds, sources) {
  const sourceById = new Map(
    values(sources).map((source) => [source.id, source]),
  );
  const titles = values(sourceIds)
    .map((sourceId) => sourceById.get(sourceId)?.title)
    .filter(hasReaderValue);
  return titles.length ? `อ้างอิง: ${titles.join(" · ")}` : null;
}

function normalizeStoryChapters(story, routeDraft, sources) {
  const directChapters = values(story?.chapters).map((chapter, index) => ({
    kicker: readerValue(chapter.kicker),
    title: readerValue(chapter.title, String(index + 1)),
    headline: readerValue(chapter.headline),
    body: readerValue(chapter.body),
    image: null,
    price: null,
    searchType: null,
    duration: null,
    sourceNote: sourceNoteFromIds(chapter.sourceIds, sources),
    respectNote: readerValue(chapter.respectNote),
  }));

  const routeStops = values(routeDraft?.stops).map((stop, index) => ({
    kicker: readerValue(stop.role, "จุดในร่างการเดิน"),
    title: readerValue(stop.name, String(index + 1)),
    headline: readerValue(stop.headline),
    body: readerValue(stop.detail),
    image: null,
    price: null,
    searchType: null,
    duration: null,
    sourceNote: readerValue(stop.sourceNote),
    respectNote: readerValue(stop.respectNote),
  }));

  return directChapters.length ? directChapters : routeStops;
}

function normalizeRouteDraft(routeDraft, language) {
  const copy = labels[language] || labels.th;
  const explicitSteps = values(routeDraft?.steps)
    .map((item) => (typeof item === "string" ? item : item?.text))
    .filter(hasReaderValue);
  const stopSteps = values(routeDraft?.stops)
    .map((stop) => [stop.role, stop.name].filter(hasReaderValue).join(" · "))
    .filter(hasReaderValue);
  const options = [
    hasReaderValue(routeDraft?.arrival)
      ? { kicker: copy.arrival, title: copy.arrival, note: routeDraft.arrival }
      : null,
    hasReaderValue(routeDraft?.timing)
      ? { kicker: copy.timing, title: copy.timing, note: routeDraft.timing }
      : null,
  ].filter(Boolean);

  return {
    routeGuide: {
      mapNote: readerValue(routeDraft?.mapNote),
      driverText: readerValue(routeDraft?.driverText),
      parkingNote: null,
      intro: readerValue(routeDraft?.title, readerValue(routeDraft?.tripShape, readerValue(routeDraft?.intro))),
      options,
      isDraft: hasReaderValue(routeDraft),
    },
    trip: {
      steps: { [language]: explicitSteps.length ? explicitSteps : stopSteps },
      friction: readerValue(routeDraft?.friction),
    },
  };
}

function normalizeEvidencePack(document) {
  const seed = document.body?.publicSeed || {};
  if (document.body?.kind === "entity_resolution_pack") {
    return {
      kind: "entity_resolution_pack",
      knownTitleTh: "ชื่อที่ใช้ในชุดข้อมูล",
      knownTh: readerValue(seed.labelInDatasetTh),
      reasonTitleTh: "ทำไมต้องยืนยันตัวตนของสถานที่ก่อน",
      reasonTh: readerValue(seed.whyResolutionMattersTh),
      safeTitleTh: "สิ่งที่กล่าวได้อย่างปลอดภัยตอนนี้",
      safeTh: readerValue(seed.safeToSayTh),
      questionsTitleTh: "คำถามที่ต้องปิดให้ได้",
      questionsTh: values(seed.questionsToResolveTh),
      nextTitleTh: "ขั้นตอนถัดไป",
      nextTh: readerValue(seed.nextActionTh),
    };
  }
  return {
    kind: "field_verification_pack",
    knownTitleTh: "สิ่งที่รู้ในตอนนี้",
    knownTh: readerValue(seed.knownNowTh),
    reasonTitleTh: "สิ่งที่ต้องตรวจในพื้นที่จริง",
    reasonTh: null,
    safeTitleTh: "ใช้ข้อมูลนี้อย่างปลอดภัยได้อย่างไร",
    safeTh: readerValue(seed.safeUseNowTh),
    questionsTitleTh: "รายการตรวจภาคสนาม",
    questionsTh: values(seed.needsFieldCheckTh),
    nextTitleTh: "ขั้นตอนถัดไป",
    nextTh: readerValue(seed.nextActionTh),
  };
}

export function orderAreasForReader(areas) {
  return [...areas].sort((left, right) => left.rank - right.rank);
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
  const modules = sourceLimited ? document.body.supportedModules || {} : {};
  const identity = modules.identity || {};
  const decision = modules.decision || {};
  const story = modules.story || {};
  const routeDraft = modules.routeDraft || null;
  const route = normalizeRouteDraft(routeDraft, language);
  const openingParagraphs = values(story.paragraphs);
  const sources = values(document.evidence?.sources);
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const chapters = sourceLimited ? normalizeStoryChapters(story, routeDraft, sources) : [];
  const comfort = modules.comfortRespectDraft || {};
  const respectItems = values(comfort.items).length ? values(comfort.items) : values(comfort.etiquette);
  const evidencePack = sourceLimited ? null : normalizeEvidencePack(document);
  const hero = sourceLimited ? normalizeHero(document) : null;
  const duration = readerValue(decision.recommendedDuration);

  return {
    slug: entry.slug,
    name: document.locale.name,
    alias: language === "th" ? document.locale.name.en : document.locale.name.th,
    pronunciation: null,
    eyebrow: sourceLimited
      ? readerValue(identity.truthStatement)
      : document.status.rendererVariant === "entity_resolution"
        ? "กำลังยืนยันว่าชื่อนี้หมายถึงสถานที่ใด"
        : "กำลังรอตรวจพื้นที่จริง",
    thesis: sourceLimited
      ? readerValue(story.pullLine, readerValue(identity.truthStatement))
      : evidencePack?.knownTh,
    quickAnswer: sourceLimited ? readerValue(identity.quickAnswer) : null,
    meta: {
      recommendedDuration: sourceLimited ? duration : null,
      estimatedTime: null,
      estimatedBudget: null,
    },
    keyHighlights: duration ? [{ icon: "clock", text: duration }] : [],
    heroMeta: duration ? [{ icon: "clock", label: duration }] : [],
    facets: sourceLimited ? [
      { icon: "book", title: copy.what, body: identity.truthStatement },
      { icon: "heart", title: copy.why, body: story.pullLine || story.headline },
      { icon: "check", title: copy.fit, body: decision.goodFor },
      { icon: "x", title: copy.misfit, body: decision.lessIdealFor },
      { icon: "clock", title: copy.duration, body: duration },
      { icon: "alert", title: copy.before, body: decision.mainFriction || routeDraft?.friction },
    ].filter((facet) => hasReaderValue(facet.body)) : [],
    audience: {
      fit: { summary: readerValue(decision.goodFor), roles: [] },
      misfit: { summary: readerValue(decision.lessIdealFor), roles: [] },
    },
    opening: {
      heading: sourceLimited
        ? readerValue(story.headline, readerValue(identity.truthStatement))
        : evidencePack?.knownTitleTh,
      paragraphs: { [language]: sourceLimited ? openingParagraphs : [] },
      honestNote: sourceLimited ? readerValue(story.honestNote) : null,
      sourcesLine: null,
    },
    chapters,
    routeGuide: sourceLimited ? route.routeGuide : { options: [] },
    trip: sourceLimited ? route.trip : { steps: { [language]: [] }, friction: null },
    respect: sourceLimited
      ? respectItems.map((item) => ({ title: item.title, body: item.note })).filter(hasReaderValue)
      : [],
    hero,
    featureImage: null,
    map: null,
    sources: sources.map((source) => ({
      title: source.title,
      publisher: source.publisher,
      note: source.supports,
      url: source.url,
      accessed: source.accessed || null,
    })),
    sourceIntro: sources.length ? copy.sourceIntro : null,
    factRibbon: [],
    boundary: null,
    noticing: sourceLimited
      ? values(modules.noticingDraft).map((item) => ({ title: item.title, detail: item.detail, image: null }))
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
    faqs: sourceLimited ? values(modules.faqDrafts) : [],
    aftertaste: sourceLimited ? readerValue(story.aftertaste) : null,
    evidencePack,
    review: {
      scopeNote: sourceLimited ? readerValue(modules.scopeNote) : null,
      limitations: sourceLimited ? values(document.body.limitationsTh) : [],
      mappingStatus: document.evidence?.mappingStatus || null,
      sourceCount: Number(document.evidence?.sourceCount || 0),
      claimMapCount: Number(document.evidence?.claimMapCount || 0),
      claimSourceMap: values(document.evidence?.claimSourceMap).map((claim) => ({
        ...claim,
        sourceTitles: values(claim.sourceIds)
          .map((sourceId) => sourceById.get(sourceId)?.title)
          .filter(hasReaderValue),
      })),
      assessment: document.quality?.assessment || null,
      confidence: document.quality?.confidence || null,
      strengths: values(document.quality?.strengthsTh),
      gaps: values(document.quality?.gaps),
      nextActions: values(document.quality?.nextActionsTh),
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
}
