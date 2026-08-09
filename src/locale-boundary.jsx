import { useEffect, useMemo, useState } from "react";
import { IconInfoCircle, IconMap2 } from "@tabler/icons-react";
import {
  projectLocaleBoundary,
  validateLocaleBoundaryPayload,
} from "./locale-boundary-client";
import "./locale-boundary.css";

function qaNote(status, lang) {
  if (status === "REGENERATE_REQUIRED") {
    return lang === "th"
      ? "ระเบียนนี้มีสถานะ REGENERATE_REQUIRED แม้ไฟล์ polygon ผ่าน topology QA ให้ใช้ดูรูปทรงเพื่อทบทวนเท่านั้น และห้ามใช้ยืนยันว่าเรื่องหรือจุดใดอยู่ในขอบเขตจนกว่างาน registry จะปิด"
      : "This record is REGENERATE_REQUIRED. Although the polygon passes topology QA, use it only for shape review and make no containment claim until the registry issue is closed.";
  }
  if (status === "READY_WITH_COSMETIC_QA_NOTE") {
    return lang === "th"
      ? "ระเบียนต้นทางมีหมายเหตุ QA ด้านข้อความหรือรูปแบบ; actual polygon ผ่าน topology QA"
      : "The source record carries a cosmetic content/format note; the actual polygon passes topology QA.";
  }
  return null;
}

export default function LocaleBoundary({ area, lang, resolvePath }) {
  const localeId = area?.localeId;
  const boundaryPath = area?.boundaryPath;
  const [state, setState] = useState({ status: "loading", payload: null, error: null });

  useEffect(() => {
    if (!boundaryPath || !localeId) {
      setState({ status: "error", payload: null, error: new Error("Missing locale boundary path") });
      return undefined;
    }
    const controller = new AbortController();
    let active = true;
    setState({ status: "loading", payload: null, error: null });
    fetch(resolvePath(boundaryPath), { credentials: "same-origin", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Locale boundary load failed: ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        const validated = validateLocaleBoundaryPayload(payload, localeId);
        if (active) setState({ status: "ready", payload: validated, error: null });
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") setState({ status: "error", payload: null, error });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [boundaryPath, localeId, resolvePath]);

  const projected = useMemo(() => {
    if (state.status !== "ready") return null;
    try {
      return projectLocaleBoundary(state.payload.geometry);
    } catch {
      return null;
    }
  }, [state]);

  const properties = state.payload?.properties;
  const name = lang === "th" ? area?.nameTh : area?.nameEn;
  const sourceNameDiffers = lang === "th"
    && properties?.locale_name_th
    && properties.locale_name_th !== area?.nameTh;
  const copy = lang === "th"
    ? {
        badge: "Locale Insight v1.1 · CURRENT",
        title: "ขอบเขตโลเคลอ้างอิงของ CityWiki",
        intro: `เส้นนี้แสดงขอบเขตของ${name || "พื้นที่นี้"} ตามชุด Locale Insight ปัจจุบัน และเชื่อมกับหน้านี้ด้วย locale_id`,
        loading: "กำลังโหลดขอบเขตโลเคล…",
        error: "ยังแสดงขอบเขตไม่ได้ ระบบจะไม่เดาหรือใช้เส้นอื่นแทน",
        alt: `รูปทรงขอบเขตโลเคลอ้างอิงของ ${name || "พื้นที่นี้"}`,
        figureNote: "ภาพนี้แสดงรูปทรงและสัดส่วนของขอบเขต ไม่ใช่แผนที่นำทาง",
        disclaimer: "นี่คือขอบเขตอ้างอิงของโลเคลใน CityWiki/Locale Insight ไม่ใช่ขอบเขตเขต แขวง ที่ดิน กรรมสิทธิ์ หรือขอบเขตตามกฎหมาย และอาจไม่ตรงกับการรับรู้ขอบเขตของชุมชนทุกกลุ่ม",
        sourceName: "ชื่อใน Locale Insight",
        polygonQa: "สถานะ polygon",
        polygonQaValue: "ผ่าน topology QA",
        crs: "ระบบพิกัด",
        crsValue: "GeoJSON ใช้ WGS 84 longitude/latitude ตาม RFC 7946; ต้นทางตีความเป็น EPSG:4326 โดยเจ้าของ release ยอมรับให้ใช้ แม้ผู้สร้างยังไม่ได้ประกาศ CRS โดยตรง",
        trace: "ข้อมูลอ้างอิงทางเทคนิค",
        release: "Release",
        field: "ฟิลด์ขอบเขต",
        join: "รหัสเชื่อม locale_id",
      }
    : {
        badge: "Locale Insight v1.1 · CURRENT",
        title: "CityWiki reference locale boundary",
        intro: `This line shows the current Locale Insight extent for ${name || "this locale"}, joined to this page by locale_id.`,
        loading: "Loading the locale boundary…",
        error: "The boundary cannot be displayed. CityWiki will not infer or substitute another line.",
        alt: `Reference locale boundary shape for ${name || "this locale"}`,
        figureNote: "This drawing shows boundary shape and proportion; it is not a navigation map.",
        disclaimer: "This is a CityWiki/Locale Insight reference locale boundary—not an administrative, cadastral, ownership, or legal boundary. Community understandings of the locale may differ.",
        sourceName: "Locale Insight name",
        polygonQa: "Polygon status",
        polygonQaValue: "Topology QA passed",
        crs: "Coordinate system",
        crsValue: "Public GeoJSON uses WGS 84 longitude/latitude under RFC 7946. The source is interpreted as EPSG:4326 and accepted by the release owner, though not yet declared directly by the generator.",
        trace: "Technical trace",
        release: "Release",
        field: "Boundary field",
        join: "locale_id join key",
      };
  const statusNote = qaNote(properties?.registry_operational_status, lang);
  const titleId = `locale-boundary-title-${localeId}`;

  return (
    <section className={`locale-boundary ${properties?.registry_operational_status === "REGENERATE_REQUIRED" ? "is-regenerate-required" : ""}`} aria-labelledby={titleId} data-locale-boundary="locale-insight-current" data-registry-status={properties?.registry_operational_status || "loading"}>
      <header className="locale-boundary-head">
        <div>
          <span className="locale-boundary-badge">{copy.badge}</span>
          <h2 id={titleId}>{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <IconMap2 size={28} stroke={1.6} aria-hidden="true" />
      </header>
      <div className="locale-boundary-body">
        <figure className="locale-boundary-figure" aria-live="polite">
          {state.status === "loading" ? <p>{copy.loading}</p> : null}
          {state.status === "error" || (!projected && state.status === "ready") ? (
            <p className="locale-boundary-error">{copy.error}</p>
          ) : null}
          {projected ? (
            <>
              <svg viewBox={projected.viewBox} role="img" aria-label={copy.alt} preserveAspectRatio="xMidYMid meet">
                <path d={projected.path} fillRule="evenodd" clipRule="evenodd" />
              </svg>
              <figcaption>{copy.figureNote}</figcaption>
            </>
          ) : null}
        </figure>
        <div className="locale-boundary-context">
          <div className="locale-boundary-disclaimer">
            <IconInfoCircle size={22} stroke={1.7} aria-hidden="true" />
            <p>{copy.disclaimer}</p>
          </div>
          <dl>
            {sourceNameDiffers ? <div><dt>{copy.sourceName}</dt><dd>{properties.locale_name_th}</dd></div> : null}
            <div><dt>{copy.polygonQa}</dt><dd>{copy.polygonQaValue}</dd></div>
            <div><dt>{copy.crs}</dt><dd>{copy.crsValue}</dd></div>
          </dl>
          {statusNote ? <p className="locale-boundary-qa-note">{statusNote}</p> : null}
          <details>
            <summary>{copy.trace}</summary>
            <dl>
              <div><dt>{copy.release}</dt><dd>{properties?.source_release_id || "—"}</dd></div>
              <div><dt>{copy.field}</dt><dd>{properties?.source_geometry_field || "—"}</dd></div>
              <div><dt>{copy.join}</dt><dd>{localeId || "—"}</dd></div>
            </dl>
          </details>
        </div>
      </div>
    </section>
  );
}
