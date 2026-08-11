// Where a reader's correction actually goes.
//
// The prototype had no way to say "this is wrong" or "here is a source", so
// every correction had to travel by memory. These links carry the locale, the
// release and the page type into a prefilled issue, which keeps a correction
// attached to the exact object it is about.
//
// To point intake somewhere else — a form, a helpdesk, an internal queue —
// replace buildIntakeUrl. Nothing else in the app knows where corrections go.

const ISSUE_BASE = "https://github.com/montri-th/CityWiki-V5/issues/new";

export const INTAKE_ACTIONS = {
  correction: {
    label: { th: "แจ้งแก้ไข", en: "Suggest a correction" },
    hint: {
      th: "บอกได้ว่าอะไรไม่ตรง และรู้ได้จากไหน",
      en: "Tell us what is wrong and how you know.",
    },
    labels: "reader-correction",
  },
  source: {
    label: { th: "เพิ่มแหล่งข้อมูล", en: "Add a source" },
    hint: {
      th: "ส่งลิงก์ที่กดเข้าได้จริง พร้อมบอกว่าลิงก์นั้นยืนยันข้อความไหน",
      en: "Send a link that actually opens, and say which claim it supports.",
    },
    labels: "reader-source",
  },
  entity: {
    label: { th: "ระบุอาคาร ชั้น หรือหน่วยงาน", en: "Name the building, floor or office" },
    hint: {
      th: "ชื่อนี้ยังชี้ได้หลายที่ ระบุให้ชัดว่าหมายถึงที่ไหน",
      en: "This name still points at several places. Say which one is meant.",
    },
    labels: "entity-resolution",
  },
  field: {
    label: { th: "ส่งผลตรวจหน้างาน", en: "Report a field check" },
    hint: {
      th: "ถ้าเพิ่งไปมา บอกทางเข้า จุดข้าม และสภาพที่เห็นจริงพร้อมวันที่",
      en: "If you have just been, describe the entrance, crossings and conditions you saw, with the date.",
    },
    labels: "field-verification",
  },
};

// Actions offered per page type: a pack needs its blocking question answered,
// a story needs corrections and sources.
export function intakeActionsForVariant(variant) {
  if (variant === "entity_resolution") return ["entity", "source", "correction"];
  if (variant === "field_verification") return ["field", "source", "correction"];
  return ["correction", "source"];
}

export function buildIntakeUrl(actionId, context = {}) {
  const action = INTAKE_ACTIONS[actionId];
  if (!action) return null;
  const { slug = "", nameTh = "", nameEn = "", releaseId = "", outputType = "", pageUrl = "" } = context;
  const title = `[${actionId}] ${nameTh || nameEn || slug}`;
  const body = [
    `Locale: ${nameTh || "-"} / ${nameEn || "-"} (${slug || "-"})`,
    `Release: ${releaseId || "-"}`,
    `Page type: ${outputType || "-"}`,
    pageUrl ? `Page: ${pageUrl}` : null,
    "",
    "---",
    "",
    "What is wrong or missing:",
    "",
    "",
    "Where this can be checked (a link that opens, or how you know first-hand):",
    "",
    "",
  ].filter((line) => line !== null).join("\n");
  const query = new URLSearchParams({ title, body, labels: action.labels });
  return `${ISSUE_BASE}?${query.toString()}`;
}
