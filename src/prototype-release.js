const englishStatus = {
  source_limited: {
    label: "Source-limited review draft",
    message: "A useful reading draft is available, but claim mapping and human review are not complete. Treat routes and live details as items to recheck.",
  },
  entity_resolution: {
    label: "Resolving which place this name means",
    message: "The reference boundary is available. Story and travel advice stay withheld until external names and places are proven to refer to this locale.",
  },
  field_verification: {
    label: "Waiting for field verification",
    message: "The reference boundary is available. Entrances, paths, access and on-site conditions still need field checks.",
  },
};

const thaiStatus = {
  source_limited: {
    label: "ต้นฉบับทบทวนจากแหล่งที่มีจำกัด",
    message: "มีเรื่องให้อ่านเพื่อช่วยตัดสินใจ แต่ claim mapping และการทบทวนโดยมนุษย์ยังไม่ครบ เส้นทางและข้อมูลที่เปลี่ยนได้ต้องตรวจซ้ำ",
  },
  entity_resolution: {
    label: "กำลังยืนยันว่าชื่อนี้หมายถึงที่ไหน",
    message: "มีขอบเขตอ้างอิงแล้ว แต่ยังไม่แสดงเรื่องหรือคำแนะนำการเดินทางจนกว่าจะยืนยันว่าชื่อและสถานที่ภายนอกหมายถึง locale เดียวกัน",
  },
  field_verification: {
    label: "รอตรวจพื้นที่จริง",
    message: "มีขอบเขตอ้างอิงแล้ว แต่ทางเข้า ทางเดิน การเข้าถึง และสภาพหน้างานยังต้องตรวจภาคสนาม",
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
  return {
    localeId: locale.localeId,
    geometryJoinValue: locale.localeId,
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
      th: releaseContentPath(releaseId, locale.contentPath),
      en: null,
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
