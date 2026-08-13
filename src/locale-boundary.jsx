import { useEffect, useMemo, useRef, useState } from "react";
import { IconInfoCircle, IconMap2 } from "@tabler/icons-react";
import "maplibre-gl/dist/maplibre-gl.css";
import { addBoundaryOverlay, basemapForTheme } from "./basemap";
import {
  projectLocaleBoundary,
  validateLocaleBoundaryPayload,
} from "./locale-boundary-client";
import { supportsWebGL2 } from "./webgl-support";
import "./locale-boundary.css";

export default function LocaleBoundary({ area, lang, theme, resolvePath }) {
  const localeId = area?.localeId;
  const boundaryPath = area?.boundaryPath;
  const [state, setState] = useState({ status: "loading", payload: null, error: null });
  const [mapStatus, setMapStatus] = useState("idle");
  const mapContainerRef = useRef(null);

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

  const basemap = basemapForTheme(theme);
  const name = lang === "th" ? area?.nameTh : area?.nameEn;
  const copy = useMemo(() => (lang === "th"
    ? {
        badge: "ขอบเขตที่ใช้เล่าเรื่อง",
        title: "พื้นที่ที่หน้านี้กำลังพูดถึง",
        intro: `เส้นบนแผนที่ช่วยให้เห็นพื้นที่ของ${name || "สถานที่นี้"}ที่ CityWiki ใช้ประกอบเรื่องในหน้านี้`,
        loading: "กำลังโหลดแผนที่ขอบเขต…",
        error: "ยังแสดงแผนที่ขอบเขตไม่ได้",
        mapLoading: `กำลังโหลดแผนที่พื้นหลัง ${basemap.label}…`,
        mapError: "โหลดแผนที่พื้นหลังไม่ได้ จึงแสดงเฉพาะเส้นขอบเขต",
        mapUnsupported: "เบราว์เซอร์นี้ยังแสดงแผนที่แบบเลื่อนซูมไม่ได้ จึงแสดงเป็นเส้นขอบเขตแทน ซึ่งใช้อ่านพื้นที่ได้เหมือนกัน",
        alt: `ขอบเขตพื้นที่ที่หน้านี้ใช้สำหรับ ${name || "สถานที่นี้"}`,
        figureNote: "เส้นนี้ช่วยอ่านพื้นที่โดยรวม ไม่ใช่เส้นทางเดินหรือแผนที่นำทาง",
        basemap: "แผนที่พื้นหลัง",
        styleSource: "ที่มาของแบบแผนที่",
        disclaimer: "ขอบเขตนี้ใช้กำหนดวงเรื่องของ CityWiki ไม่ใช่เส้นเขต แขวง ที่ดิน กรรมสิทธิ์ หรือเส้นตามกฎหมาย และคนในพื้นที่อาจเรียกหรือรับรู้ขอบเขตต่างกัน",
        caution: "ใช้เส้นนี้เพื่อทำความเข้าใจพื้นที่โดยคร่าวเท่านั้น ยังไม่ควรใช้ตัดสินว่าจุดใดอยู่ภายในหรือใช้แทนข้อมูลหน้างาน",
      }
    : {
        badge: "Story boundary",
        title: "The area this page is talking about",
        intro: `The line on this map shows the area CityWiki uses to frame this story about ${name || "this place"}.`,
        loading: "Loading the boundary map…",
        error: "The boundary map is not available right now.",
        mapLoading: `Loading the ${basemap.label} basemap…`,
        mapError: "The basemap could not be loaded, so only the boundary line is shown.",
        mapUnsupported: "This browser cannot display the pan-and-zoom map, so the boundary outline is shown instead. It reads the same area.",
        alt: `Boundary used by this page for ${name || "this place"}`,
        figureNote: "This line helps explain the page's overall area; it is not a walking route or navigation map.",
        basemap: "Basemap",
        styleSource: "Map style source",
        disclaimer: "This boundary frames the CityWiki story. It is not an administrative, land, ownership or legal line, and people who know the place may understand its extent differently.",
        caution: "Use this line only to understand the area broadly. Do not use it to decide whether a point is inside or as a substitute for current on-site information.",
      }), [lang, name, basemap.label]);
  const boundaryNeedsCaution = state.payload?.properties?.registry_operational_status === "REGENERATE_REQUIRED";
  const titleId = `locale-boundary-title-${localeId}`;

  // Held in a ref so changing the accessible label never tears the map down.
  const altRef = useRef(copy.alt);
  altRef.current = copy.alt;
  const mapRef = useRef(null);

  useEffect(() => {
    if (state.status !== "ready" || !projected || !mapContainerRef.current) {
      setMapStatus(state.status === "error" ? "error" : "idle");
      return undefined;
    }

    // Preflight before any MapLibre code runs. Without WebGL2 the Map
    // constructor yields an instance with no painter, and its teardown throws
    // during React cleanup, which unmounts the whole tree on the next language
    // or theme change. The static outline below is the supported path instead.
    if (!supportsWebGL2()) {
      setMapStatus("unsupported");
      return undefined;
    }

    let disposed = false;
    let styleReady = false;
    let map;
    setMapStatus("loading");
    async function initializeMap() {
      const { Map: MapLibreMap, NavigationControl } = await import("maplibre-gl");
      if (disposed) return;
      map = new MapLibreMap({
        container: mapContainerRef.current,
        style: basemap.styleUrl,
        center: [
          (projected.bounds[0] + projected.bounds[2]) / 2,
          (projected.bounds[1] + projected.bounds[3]) / 2,
        ],
        zoom: 12,
        minZoom: 8,
        maxZoom: 18,
        maxPitch: 0,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        cooperativeGestures: true,
        renderWorldCopies: false,
        attributionControl: true,
      });
      mapRef.current = map;
      map.addControl(new NavigationControl({ showCompass: false }), "top-right");
      map.on("error", () => {
        if (!disposed && !styleReady) setMapStatus("error");
      });
      map.once("style.load", () => {
        if (disposed) return;
        try {
          addBoundaryOverlay(map, state.payload, theme);
          map.fitBounds(
            [[projected.bounds[0], projected.bounds[1]], [projected.bounds[2], projected.bounds[3]]],
            { padding: 48, maxZoom: 16, duration: 0 },
          );
          map.getCanvas().setAttribute("aria-label", altRef.current);
          styleReady = true;
          setMapStatus("ready");
        } catch {
          setMapStatus("error");
        }
      });
    }
    initializeMap().catch(() => {
      if (!disposed) setMapStatus("error");
    });

    return () => {
      disposed = true;
      mapRef.current = null;
      // Teardown must never throw: a throw here happens inside React's cleanup
      // phase and takes the entire tree down with it.
      try {
        map?.remove();
      } catch (error) {
        console.error("[citywiki:locale-boundary] map teardown failed", error);
      }
    };
  }, [basemap.styleUrl, projected, state.payload, state.status, theme]);

  // Keep the canvas label in the reader's language without recreating the map.
  useEffect(() => {
    if (mapStatus !== "ready") return;
    try {
      mapRef.current?.getCanvas()?.setAttribute("aria-label", copy.alt);
    } catch {
      /* label refresh is cosmetic; never let it break the render */
    }
  }, [copy.alt, mapStatus]);

  return (
    <section className={`locale-boundary ${boundaryNeedsCaution ? "is-regenerate-required" : ""}`} aria-labelledby={titleId} data-locale-boundary="story-boundary">
      <header className="locale-boundary-head">
        <div>
          <span className="locale-boundary-badge">{copy.badge}</span>
          <h2 id={titleId}>{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <IconMap2 size={28} stroke={1.6} aria-hidden="true" />
      </header>
      <div className="locale-boundary-body">
        <figure className="locale-boundary-figure">
          {state.status === "loading" ? <p role="status">{copy.loading}</p> : null}
          {state.status === "error" || (!projected && state.status === "ready") ? (
            <p className="locale-boundary-error" role="alert">{copy.error}</p>
          ) : null}
          {projected ? (
            <>
              <div className="locale-boundary-map-stage" data-map-status={mapStatus} data-basemap-style={basemap.id}>
                <div
                  ref={mapContainerRef}
                  className={`locale-boundary-map ${mapStatus === "ready" ? "is-ready" : ""}`}
                  role="region"
                  aria-label={copy.alt}
                />
                {mapStatus !== "ready" ? (
                  <div className="locale-boundary-map-fallback">
                    <svg viewBox={projected.viewBox} role="img" aria-label={copy.alt} preserveAspectRatio="xMidYMid meet">
                      <path d={projected.path} fillRule="evenodd" clipRule="evenodd" />
                    </svg>
                    <p className={mapStatus === "error" ? "locale-boundary-error" : ""} role={mapStatus === "error" ? "alert" : "status"}>
                      {mapStatus === "error"
                        ? copy.mapError
                        : mapStatus === "unsupported"
                          ? copy.mapUnsupported
                          : copy.mapLoading}
                    </p>
                  </div>
                ) : null}
              </div>
              <figcaption>
                <span>{copy.figureNote}</span>
                <span className="locale-boundary-basemap-credit">
                  {copy.basemap}: <a href={basemap.stylePageUrl} target="_blank" rel="noreferrer">{basemap.label}</a>
                  {" · "}<a href={basemap.forkedFrom} target="_blank" rel="noreferrer">{copy.styleSource}</a>
                </span>
              </figcaption>
            </>
          ) : null}
        </figure>
        <div className="locale-boundary-context">
          <div className="locale-boundary-disclaimer">
            <IconInfoCircle size={22} stroke={1.7} aria-hidden="true" />
            <p>{copy.disclaimer}</p>
          </div>
          {boundaryNeedsCaution ? <p className="locale-boundary-caution">{copy.caution}</p> : null}
        </div>
      </div>
    </section>
  );
}
