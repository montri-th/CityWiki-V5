export const LOCALE_BOUNDARY_SCHEMA_VERSION = "citywiki-locale-boundary-v1";
export const LOCALE_BOUNDARY_SEMANTICS = "locale_insight_locale_boundary";
export const LOCALE_INSIGHT_RELEASE_ID = "locale-insight-intelligence-layer-v1.1-2026-08-08";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function isLocaleBoundaryId(value) {
  return typeof value === "string" && uuidPattern.test(value);
}

function geometryPolygons(geometry) {
  if (!geometry || typeof geometry !== "object") throw new Error("Locale boundary geometry is missing");
  if (geometry.type !== "MultiPolygon") {
    throw new Error(`Unsupported locale boundary type: ${geometry.type || "unknown"}`);
  }
  return geometry.coordinates;
}

function validatedPolygons(geometry) {
  const polygons = geometryPolygons(geometry);
  if (!Array.isArray(polygons) || !polygons.length) throw new Error("Locale boundary geometry is empty");
  for (const polygon of polygons) {
    if (!Array.isArray(polygon) || !polygon.length) throw new Error("Locale boundary contains an empty polygon");
    for (const ring of polygon) {
      if (!Array.isArray(ring) || ring.length < 4) throw new Error("Locale boundary contains an invalid ring");
      for (const point of ring) {
        if (
          !Array.isArray(point)
          || point.length !== 2
          || !point.every(Number.isFinite)
          || point[0] < 99
          || point[0] > 102
          || point[1] < 12
          || point[1] > 15
        ) {
          throw new Error("Locale boundary contains an invalid longitude/latitude coordinate");
        }
      }
      const first = ring[0];
      const last = ring.at(-1);
      if (first[0] !== last[0] || first[1] !== last[1]) throw new Error("Locale boundary contains an open ring");
    }
  }
  return polygons;
}

export function validateLocaleBoundaryPayload(payload, expectedLocaleId) {
  if (!isLocaleBoundaryId(expectedLocaleId)) throw new Error("Invalid CityWiki locale boundary join key");
  if (payload?.type !== "Feature") throw new Error("Locale boundary feature is missing");
  if (payload.id !== expectedLocaleId || payload.properties?.locale_id !== expectedLocaleId) {
    throw new Error("Locale boundary locale_id join mismatch");
  }
  const properties = payload.properties;
  if (properties.schema_version !== LOCALE_BOUNDARY_SCHEMA_VERSION) throw new Error("Locale boundary schema mismatch");
  if (properties.source_system !== "Locale Insight") throw new Error("Locale boundary source system mismatch");
  if (properties.source_release_id !== LOCALE_INSIGHT_RELEASE_ID) throw new Error("Locale Insight release mismatch");
  if (properties.source_release_status !== "CURRENT") throw new Error("Locale Insight boundary is not current");
  if (properties.source_geometry_field !== "boundary_and_geometry.actual_boundary_wkt") {
    throw new Error("Locale boundary must use actual_boundary_wkt");
  }
  if (properties.boundary_semantics !== LOCALE_BOUNDARY_SEMANTICS || properties.boundary_status !== "current") {
    throw new Error("Locale boundary semantics mismatch");
  }
  if (
    properties.is_administrative_boundary !== false
    || properties.is_cadastral_boundary !== false
    || properties.is_legal_boundary !== false
  ) {
    throw new Error("Locale boundary must not claim administrative, cadastral, or legal authority");
  }
  if (properties.publication_authorized !== true || properties.index_policy !== "noindex") {
    throw new Error("Locale boundary publication policy mismatch");
  }
  if (
    properties.working_crs !== "EPSG:4326"
    || properties.axis_order !== "longitude, latitude"
    || properties.crs_status !== "inferred_owner_accepted_not_generator_declared"
  ) {
    throw new Error("Locale boundary spatial-reference status mismatch");
  }
  if (
    properties.public_geometry_profile !== "RFC 7946 GeoJSON"
    || properties.public_coordinate_reference_system !== "WGS 84 longitude/latitude"
  ) {
    throw new Error("Locale boundary public GeoJSON profile mismatch");
  }
  if (properties.topology_passed !== true) throw new Error("Locale boundary topology gate did not pass");
  validatedPolygons(payload.geometry);
  return payload;
}

export function projectLocaleBoundary(geometry, options = {}) {
  const width = Number.isFinite(options.width) ? options.width : 760;
  const height = Number.isFinite(options.height) ? options.height : 420;
  const padding = Number.isFinite(options.padding) ? options.padding : 32;
  if (width <= padding * 2 || height <= padding * 2) throw new Error("Invalid locale boundary viewport");
  const polygons = validatedPolygons(geometry);
  const points = polygons.flat(2);
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const spanX = Math.max(bounds[2] - bounds[0], Number.EPSILON);
  const spanY = Math.max(bounds[3] - bounds[1], Number.EPSILON);
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY);
  const drawnWidth = spanX * scale;
  const drawnHeight = spanY * scale;
  const offsetX = (width - drawnWidth) / 2;
  const offsetY = (height - drawnHeight) / 2;
  const project = ([longitude, latitude]) => [
    offsetX + (longitude - bounds[0]) * scale,
    offsetY + (bounds[3] - latitude) * scale,
  ];
  const path = polygons.map((polygon) => polygon.map((ring) => ring.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ") + " Z").join(" ")).join(" ");
  return {
    path,
    viewBox: `0 0 ${width} ${height}`,
    bounds,
    polygonCount: polygons.length,
    ringCount: polygons.reduce((sum, polygon) => sum + polygon.length, 0),
  };
}
