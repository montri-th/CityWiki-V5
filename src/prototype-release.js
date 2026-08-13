const englishStatus = {
  source_limited: {
    label: "Read the limits before planning",
    message: "This edition separates lasting context from details that can change. Recheck current hours, entrances, crossings and the return before travel.",
  },
  entity_resolution: {
    label: "Choose the exact place first",
    message: "The shared name can refer to different places. Choose the full destination before checking its entrance, current conditions and return.",
  },
  field_verification: {
    label: "Name the exact place first",
    message: "The supplied name does not yet identify one usable trip. Specify the exact place, then check crossings, current conditions and the return.",
  },
};

const thaiStatus = {
  source_limited: {
    label: "อ่านข้อจำกัดก่อนวางแผน",
    message: "ฉบับนี้แยกบริบทที่คงอยู่จากรายละเอียดที่เปลี่ยนได้ เวลา ทางเข้า จุดข้าม และทางกลับควรเช็กอีกครั้งก่อนออก",
  },
  entity_resolution: {
    label: "เลือกสถานที่ให้ชัดก่อน",
    message: "ชื่อเดียวกันอาจหมายถึงคนละสถานที่ ควรระบุชื่อปลายทางให้ครบก่อนเช็กทางเข้า สภาพปัจจุบัน และทางกลับ",
  },
  field_verification: {
    label: "ระบุสถานที่ให้ชัดก่อน",
    message: "ชื่อที่ให้มายังไม่บอกการเดินทางที่ใช้ได้ครบ ควรระบุสถานที่ให้ชัด แล้วเช็กจุดข้าม สภาพปัจจุบัน และทางกลับ",
  },
};

export function releaseContentPath(releaseId, contentPath) {
  if (!/^[a-z0-9-]+$/.test(releaseId || "")) return null;
  if (!/^locales\/[0-9a-f-]{36}\.json$/.test(contentPath || "")) return null;
  return `/data/releases/${releaseId}/${contentPath}`;
}

export function releaseBoundaryPath(releaseId, boundaryPath) {
  if (!/^[a-z0-9-]+$/.test(releaseId || "")) return null;
  if (!/^boundaries\/[0-9a-f-]{36}\.geojson$/.test(boundaryPath || "")) return null;
  return `/data/releases/${releaseId}/${boundaryPath}`;
}

export function normalizeReleaseLocale(locale, releaseId) {
  const title = locale.displayTitle || {};
  const availableLanguages = Array.isArray(locale.availableLanguages)
    ? locale.availableLanguages
    : ["th"];
  const contentPath = releaseContentPath(releaseId, locale.contentPath);
  return {
    localeId: locale.localeId,
    geometryJoinValue: locale.localeId,
    releaseId,
    rank: locale.rank,
    slug: locale.slug,
    nameTh: title.th,
    nameEn: title.en,
    outputType: locale.outputType,
    rendererVariant: locale.rendererVariant,
    displayStatus: null,
    // The adaptive-v2 public manifest intentionally carries no promotion flag.
    // Until the locale document is loaded, the UI must fail closed.
    indexPolicy: "noindex",
    publicationAuthorized: false,
    heroStatus: null,
    boundaryStatus: "current",
    boundaryPath: releaseBoundaryPath(releaseId, locale.boundaryPath),
    documents: {
      th: availableLanguages.includes("th") ? contentPath : null,
      en: availableLanguages.includes("en") ? contentPath : null,
    },
    mapPath: null,
  };
}

export function isAreaReadable(area, language) {
  return Boolean(area?.documents?.[language]);
}

export function localizedPrototypeStatus(area, language) {
  const statuses = language === "th" ? thaiStatus : englishStatus;
  return statuses[area?.rendererVariant] || {
    label: language === "th" ? "หน้าทบทวนหลักฐาน" : "Evidence review page",
    message: language === "th"
      ? "หน้านี้แสดงเฉพาะข้อมูลที่ปลอดภัยพอสำหรับการทบทวน"
      : "This page shows only material safe enough for prototype review.",
  };
}

export function isEvidenceOnlyVariant(variant) {
  return variant === "entity_resolution" || variant === "field_verification";
}

// Three different objects were being listed as equal choices in one "100 areas"
// modal: evidence-limited area drafts, packs that cannot yet say which place is
// meant, and packs waiting on a site visit. A pack is not a badly written
// article, it is a different kind of thing, so the reader picks the kind first.
export const READER_GROUPS = [
  {
    id: "story",
    variants: ["source_limited"],
    th: {
      label: "เรื่องของพื้นที่",
      note: "ฉบับร่างที่เขียนได้เท่าที่หลักฐานรองรับ ยังไม่ใช่คู่มือเดินทางที่ตรวจครบ",
      action: "อ่านเรื่อง",
    },
    en: {
      label: "Area stories",
      note: "Drafts written only as far as the evidence goes. Not yet verified travel guides.",
      action: "Read the story",
    },
  },
  {
    id: "entity",
    variants: ["entity_resolution"],
    th: {
      label: "ต้องยืนยันสถานที่ก่อน",
      note: "ชื่อเดียวกันยังชี้ได้หลายที่ ต้องเลือกอาคาร ชั้น หรือหน่วยงานให้ชัดก่อนจึงเขียนเรื่องได้",
      action: "เปิดรายการที่ต้องยืนยัน",
    },
    en: {
      label: "Needs the place resolved",
      note: "One name still points at several places. The exact building, floor or office has to be chosen before a story can be written.",
      action: "Open the resolution item",
    },
  },
  {
    id: "field",
    variants: ["field_verification"],
    th: {
      label: "ต้องลงพื้นที่ตรวจ",
      note: "รู้พอจะบอกได้ว่าต้องไปดูอะไร แต่ยังไม่ได้ตรวจหน้างาน",
      action: "เปิดรายการที่ต้องตรวจ",
    },
    en: {
      label: "Needs a field check",
      note: "Enough is known to say what must be checked on site, but nobody has checked it yet.",
      action: "Open the verification item",
    },
  },
];

export function readerGroupForVariant(variant) {
  return READER_GROUPS.find((group) => group.variants.includes(variant)) || READER_GROUPS[0];
}

// Keeps rank order inside each group so a reader who knows the rank still finds it.
export function groupAreasForReader(areas) {
  const byId = new Map(READER_GROUPS.map((group) => [group.id, { group, areas: [] }]));
  for (const area of [...areas].sort((left, right) => left.rank - right.rank)) {
    byId.get(readerGroupForVariant(area.rendererVariant).id).areas.push(area);
  }
  return [...byId.values()].filter((entry) => entry.areas.length > 0);
}
