import { createHash } from "node:crypto";
import { lstat, readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const manifestPath = resolve(
  projectRoot,
  process.argv[2] || "public/data/release-manifest.json",
);

const RELEASE_ID_PATTERN = /^citywiki-bangkok-top100-[a-z0-9-]+-20\d{2}-\d{2}-\d{2}$/;
const EXPECTED_LOCALE_COUNT = 100;
const EXPECTED_OUTPUT_TYPES = Object.freeze({
  source_limited_planning_draft: 49,
  entity_resolution_pack: 31,
  field_verification_pack: 20,
});
const EXPECTED_RENDERERS = Object.freeze({
  source_limited_planning_draft: "source_limited",
  entity_resolution_pack: "entity_resolution",
  field_verification_pack: "field_verification",
});
const EXPECTED_REGISTRY_STATUSES = Object.freeze({
  READY: 81,
  READY_WITH_COSMETIC_QA_NOTE: 16,
  REGENERATE_REQUIRED: 3,
});
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const errors = [];
const counters = {
  locales: 0,
  boundaries: 0,
  heroes: 0,
  outputTypes: Object.fromEntries(Object.keys(EXPECTED_OUTPUT_TYPES).map((key) => [key, 0])),
  registryStatuses: Object.fromEntries(Object.keys(EXPECTED_REGISTRY_STATUSES).map((key) => [key, 0])),
  boundaryEditorialTitleDifferences: 0,
};
let activeReleaseId = null;

function check(condition, message) {
  if (!condition) errors.push(message);
  return Boolean(condition);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sha256(raw) {
  return createHash("sha256").update(raw).digest("hex");
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (!isPlainObject(value)) return value;
  return Object.fromEntries(
    Object.keys(value).sort().map((key) => [key, canonicalize(value[key])]),
  );
}

function sameJson(left, right) {
  return JSON.stringify(canonicalize(left)) === JSON.stringify(canonicalize(right));
}

async function readJson(path, label) {
  try {
    const stats = await lstat(path);
    check(stats.isFile() && !stats.isSymbolicLink(), `${label}: expected a regular, non-symlink file`);
    const raw = await readFile(path, "utf8");
    return { raw, value: JSON.parse(raw) };
  } catch (error) {
    errors.push(`${label}: ${error.message}`);
    return null;
  }
}

function safeReleasePath(value, directory, extension, localeId, context) {
  const expected = `${directory}/${localeId}.${extension}`;
  check(value === expected, `${context}: expected path ${expected}, received ${JSON.stringify(value)}`);
  return expected;
}

const prohibitedPublicKeys = new Set([
  "actualboundarywkt",
  "actualboundarywktsha256",
  "agentcaveats",
  "behaviorpersonalayer",
  "causalstory",
  "causalstories",
  "commercialpattern",
  "contextualintelligence",
  "daypart",
  "derivationtype",
  "evidencestate",
  "estimateboundarywkt",
  "generatedpersona",
  "hypotheses",
  "hypothesis",
  "likelyrhythm",
  "localesoulreading",
  "persona",
  "personas",
  "productionsafesummary",
  "researchcontext",
  "researchcontextpath",
  "soul",
  "sourcefileid",
  "sourcerawsha256",
  "streetlevelstory",
  "trafficmodel",
  "workpackpath",
]);

const prohibitedPublicStringPatterns = [
  [/(?:^|[\\/])data-internal(?:[\\/]|$)/i, "internal data path"],
  [/(?:^|[\\/])internal[\\/](?:research-context|workpacks)(?:[\\/]|$)/i, "internal release path"],
  [/(?:^|[\\/])working-geometry(?:[\\/]|$)/i, "working-geometry path"],
  [/CITYWIKI_WORKING_GEOMETRY_INTERNAL_ONLY|__citywiki_working_geometry__/i, "internal geometry marker"],
  [/(?:drive|docs)\.google\.com/i, "Google Drive URL"],
  [/(?:file:\/\/|(?:^|[\s"'(])\/(?:Users|private|home)\/|[A-Za-z]:\\Users\\)/i, "local filesystem path"],
  [/\.(?:gpkg|shp|wkt)(?:$|[?#])/i, "internal geometry file reference"],
  [/\b(?:MULTI)?POLYGON\s*\(\s*\(/i, "raw WKT geometry"],
  [/\bcontextual_unverified\b/i, "internal contextual evidence state"],
  [/\binternal[_ -]?no[_ -]?go\b/i, "internal NO_GO marker"],
];

function scanPublicProjection(value, context, path = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => scanPublicProjection(item, context, [...path, String(index)]));
    return;
  }
  if (isPlainObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      check(
        !prohibitedPublicKeys.has(normalizedKey),
        `${context}: prohibited internal/context key at ${[...path, key].join(".")}`,
      );
      scanPublicProjection(item, context, [...path, key]);
    }
    return;
  }
  if (typeof value !== "string") return;
  for (const [pattern, label] of prohibitedPublicStringPatterns) {
    check(!pattern.test(value), `${context}: ${label} at ${path.join(".")}`);
  }
}

function isHttpsUrl(value, context) {
  try {
    const url = new URL(value);
    return check(url.protocol === "https:", `${context}: URL must use HTTPS`);
  } catch {
    return check(false, `${context}: invalid URL ${JSON.stringify(value)}`);
  }
}

function ringArea(ring) {
  let sum = 0;
  for (let index = 0; index < ring.length - 1; index += 1) {
    const [x1, y1] = ring[index];
    const [x2, y2] = ring[index + 1];
    sum += x1 * y2 - x2 * y1;
  }
  return sum / 2;
}

function orientation(a, b, c) {
  const value = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(value) < 1e-12) return 0;
  return value > 0 ? 1 : -1;
}

function pointOnSegment(a, b, point) {
  return (
    point[0] >= Math.min(a[0], b[0]) - 1e-12
    && point[0] <= Math.max(a[0], b[0]) + 1e-12
    && point[1] >= Math.min(a[1], b[1]) - 1e-12
    && point[1] <= Math.max(a[1], b[1]) + 1e-12
  );
}

function segmentsIntersect(a, b, c, d) {
  const segmentLengthSquared = (left, right) => (
    (right[0] - left[0]) ** 2 + (right[1] - left[1]) ** 2
  );
  // The governed GeoJSON is rounded for public delivery. Ignore sub-metre
  // micro-segments here and rely on the required upstream topology gate for
  // those quantisation artefacts; material crossings still fail below.
  if (segmentLengthSquared(a, b) <= 4e-12 || segmentLengthSquared(c, d) <= 4e-12) return false;
  const boundingBoxesOverlap = (
    Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0]))
      <= Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) + 1e-12
    && Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1]))
      <= Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) + 1e-12
  );
  if (!boundingBoxesOverlap) return false;
  const o1 = orientation(a, b, c);
  const o2 = orientation(a, b, d);
  const o3 = orientation(c, d, a);
  const o4 = orientation(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && pointOnSegment(a, b, c)) return true;
  if (o2 === 0 && pointOnSegment(a, b, d)) return true;
  if (o3 === 0 && pointOnSegment(c, d, a)) return true;
  if (o4 === 0 && pointOnSegment(c, d, b)) return true;
  return false;
}

function validateRing(ring, context) {
  if (!check(Array.isArray(ring) && ring.length >= 4, `${context}: ring needs at least four positions`)) return;
  for (let index = 0; index < ring.length; index += 1) {
    const point = ring[index];
    if (!check(
      Array.isArray(point)
        && point.length === 2
        && point.every(Number.isFinite),
      `${context}: position ${index} must be a finite [longitude, latitude] pair`,
    )) continue;
    check(point[0] >= 99 && point[0] <= 102, `${context}: longitude ${point[0]} is outside the Bangkok release envelope`);
    check(point[1] >= 12 && point[1] <= 15, `${context}: latitude ${point[1]} is outside the Bangkok release envelope`);
    const previous = ring[index - 1];
    if (index > 0 && Array.isArray(previous) && previous.length === 2) {
      check(
        point[0] !== previous[0] || point[1] !== previous[1],
        `${context}: consecutive duplicate positions at ${index - 1}/${index}`,
      );
    }
  }
  if (!ring.every((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite))) return;
  const first = ring[0];
  const last = ring.at(-1);
  check(first[0] === last[0] && first[1] === last[1], `${context}: ring is not closed`);
  check(Math.abs(ringArea(ring)) > 1e-14, `${context}: ring area is degenerate`);

  const segmentCount = ring.length - 1;
  for (let left = 0; left < segmentCount; left += 1) {
    for (let right = left + 1; right < segmentCount; right += 1) {
      const adjacent = right === left + 1 || (left === 0 && right === segmentCount - 1);
      if (adjacent) continue;
      check(
        !segmentsIntersect(ring[left], ring[left + 1], ring[right], ring[right + 1]),
        `${context}: non-adjacent segments ${left} and ${right} intersect`,
      );
    }
  }
}

function validateGeometry(feature, entry, context) {
  const localeId = entry.localeId;
  check(feature?.type === "Feature", `${context}: GeoJSON root must be a Feature`);
  check(feature?.id === localeId, `${context}: Feature.id must equal localeId`);
  const properties = feature?.properties;
  check(isPlainObject(properties), `${context}: properties are required`);
  check(properties?.schema_version === "citywiki-locale-boundary-v1", `${context}: boundary schema mismatch`);
  check(properties?.locale_id === localeId, `${context}: properties.locale_id join mismatch`);
  check(properties?.geometry_id === `li-v1.1:${localeId}`, `${context}: geometry_id join mismatch`);
  check(properties?.rank === entry.rank, `${context}: boundary rank mismatch`);
  check(
    typeof properties?.citywiki_display_name_th === "string" && properties.citywiki_display_name_th.trim(),
    `${context}: governed boundary display name is required`,
  );
  if (properties?.citywiki_display_name_th !== entry.displayTitle?.th) {
    counters.boundaryEditorialTitleDifferences += 1;
  }
  check(properties?.source_system === "Locale Insight", `${context}: source_system must be Locale Insight`);
  check(
    properties?.source_release_id === "locale-insight-intelligence-layer-v1.1-2026-08-08",
    `${context}: Locale Insight release mismatch`,
  );
  check(properties?.source_release_status === "CURRENT", `${context}: source release must be CURRENT`);
  check(
    properties?.source_geometry_field === "boundary_and_geometry.actual_boundary_wkt",
    `${context}: boundary must derive from actual_boundary_wkt`,
  );
  check(properties?.boundary_semantics === "locale_insight_locale_boundary", `${context}: boundary semantics mismatch`);
  check(properties?.boundary_status === "current", `${context}: boundary_status must be current`);
  check(properties?.is_administrative_boundary === false, `${context}: must not claim an administrative boundary`);
  check(properties?.is_cadastral_boundary === false, `${context}: must not claim a cadastral boundary`);
  check(properties?.is_legal_boundary === false, `${context}: must not claim a legal boundary`);
  check(properties?.working_crs === "EPSG:4326", `${context}: working CRS mismatch`);
  check(properties?.axis_order === "longitude, latitude", `${context}: axis order mismatch`);
  check(
    properties?.crs_status === "inferred_owner_accepted_not_generator_declared",
    `${context}: CRS disclosure mismatch`,
  );
  check(properties?.public_geometry_profile === "RFC 7946 GeoJSON", `${context}: public geometry profile mismatch`);
  check(
    properties?.public_coordinate_reference_system === "WGS 84 longitude/latitude",
    `${context}: public coordinate reference system mismatch`,
  );
  check(properties?.topology_passed === true, `${context}: topology_passed must be true`);
  check(properties?.publication_authorized === true, `${context}: governed boundary derivative is not authorized`);
  check(properties?.index_policy === "noindex", `${context}: boundary must remain noindex`);
  check(
    Object.hasOwn(EXPECTED_REGISTRY_STATUSES, properties?.registry_operational_status),
    `${context}: unexpected registry_operational_status`,
  );
  if (Object.hasOwn(counters.registryStatuses, properties?.registry_operational_status)) {
    counters.registryStatuses[properties.registry_operational_status] += 1;
  }

  const geometry = feature?.geometry;
  if (!check(geometry?.type === "MultiPolygon", `${context}: geometry must be a MultiPolygon`)) return;
  if (!check(Array.isArray(geometry.coordinates) && geometry.coordinates.length > 0, `${context}: coordinates are empty`)) return;
  geometry.coordinates.forEach((polygon, polygonIndex) => {
    if (!check(Array.isArray(polygon) && polygon.length > 0, `${context}: polygon ${polygonIndex} has no rings`)) return;
    polygon.forEach((ring, ringIndex) => validateRing(ring, `${context}: polygon ${polygonIndex}, ring ${ringIndex}`));
  });
}

function validateSourceLedger(document, context) {
  const evidence = document?.evidence;
  check(isPlainObject(evidence), `${context}: evidence object is required`);
  const sources = Array.isArray(evidence?.sources) ? evidence.sources : [];
  check(evidence?.sourceCount === sources.length, `${context}: evidence.sourceCount does not match sources.length`);
  const sourceIds = new Set();
  sources.forEach((source, index) => {
    const sourceContext = `${context}: evidence.sources[${index}]`;
    check(typeof source?.id === "string" && source.id.length > 0, `${sourceContext}: id is required`);
    check(!sourceIds.has(source?.id), `${sourceContext}: duplicate source id ${source?.id}`);
    sourceIds.add(source?.id);
    check(typeof source?.publisher === "string" && source.publisher.trim(), `${sourceContext}: publisher is required`);
    check(typeof source?.title === "string" && source.title.trim(), `${sourceContext}: title is required`);
    isHttpsUrl(source?.url, `${sourceContext}.url`);
  });
  const claimMap = Array.isArray(evidence?.claimSourceMap) ? evidence.claimSourceMap : [];
  check(evidence?.claimMapCount === claimMap.length, `${context}: evidence.claimMapCount does not match claimSourceMap.length`);
  claimMap.forEach((claim, index) => {
    const claimContext = `${context}: evidence.claimSourceMap[${index}]`;
    check(Array.isArray(claim?.sourceIds) && claim.sourceIds.length > 0, `${claimContext}: sourceIds are required`);
    for (const sourceId of claim?.sourceIds || []) {
      check(sourceIds.has(sourceId), `${claimContext}: unknown source id ${sourceId}`);
    }
  });
}

function validateLocaleDocument(document, entry, boundaryRaw, context) {
  check(document?.schemaVersion === "citywiki-adaptive-public-locale-v2", `${context}: locale schema mismatch`);
  check(document?.releaseId === activeReleaseId, `${context}: releaseId mismatch`);
  check(document?.locale?.localeId === entry.localeId, `${context}: localeId join mismatch`);
  check(document?.locale?.rank === entry.rank, `${context}: rank mismatch`);
  check(document?.locale?.slug === entry.slug, `${context}: slug mismatch`);
  check(sameJson(document?.locale?.name, entry.displayTitle), `${context}: display title mismatch`);

  const status = document?.status;
  check(status?.outputType === entry.outputType, `${context}: status.outputType mismatch`);
  check(status?.rendererVariant === entry.rendererVariant, `${context}: status.rendererVariant mismatch`);
  check(status?.activationStatus === "not_active", `${context}: activationStatus must remain not_active`);
  check(status?.publicationAuthorized === false, `${context}: publicationAuthorized must remain false`);
  check(status?.indexPolicy === "noindex", `${context}: indexPolicy must remain noindex`);
  check(status?.promotionRequired === true, `${context}: promotionRequired must remain true`);
  check(status?.sourcePublicReady === false, `${context}: sourcePublicReady must remain false`);
  check(status?.workpackStage === "adaptive_public_projection", `${context}: workpackStage mismatch`);

  const expectedBodyKind = entry.outputType;
  check(document?.body?.kind === expectedBodyKind, `${context}: body.kind mismatch`);
  if (entry.outputType === "source_limited_planning_draft") {
    check(isPlainObject(document?.body?.supportedModules), `${context}: supportedModules are required`);
    check(document?.body?.publicSeed === undefined, `${context}: source-limited body must not contain publicSeed`);
  } else {
    check(isPlainObject(document?.body?.publicSeed), `${context}: publicSeed is required`);
    check(document?.body?.supportedModules === undefined, `${context}: evidence pack must not contain supportedModules`);
    const actualSeedKeys = Object.keys(document?.body?.publicSeed || {}).sort();
    const requiredSeedKeys = entry.outputType === "entity_resolution_pack"
      ? ["labelInDatasetTh", "nextActionTh", "questionsToResolveTh", "whyResolutionMattersTh"]
      : ["knownNowTh", "needsFieldCheckTh", "nextActionTh", "safeUseNowTh"];
    const allowedSeedKeys = entry.outputType === "entity_resolution_pack"
      ? [...requiredSeedKeys, "safeToSayTh"].sort()
      : requiredSeedKeys;
    check(
      requiredSeedKeys.every((key) => Object.hasOwn(document?.body?.publicSeed || {}, key)),
      `${context}: publicSeed is missing a required evidence-status field`,
    );
    check(
      actualSeedKeys.every((key) => allowedSeedKeys.includes(key)),
      `${context}: publicSeed contains itinerary or another unsupported field`,
    );
  }

  validateSourceLedger(document, context);

  const boundary = document?.boundary;
  check(boundary?.geometryPath === `../boundaries/${entry.localeId}.geojson`, `${context}: boundary.geometryPath mismatch`);
  check(boundary?.geometrySha256 === sha256(boundaryRaw), `${context}: boundary SHA-256 mismatch`);
  check(boundary?.geometryType === "MultiPolygon", `${context}: boundary.geometryType mismatch`);
  if (boundary?.sourceSystem !== undefined) {
    check(boundary.sourceSystem === "Locale Insight", `${context}: legacy boundary source system mismatch`);
  }
  if (boundary?.sourceReleaseStatus !== undefined) {
    check(boundary.sourceReleaseStatus === "CURRENT", `${context}: legacy boundary source release is not CURRENT`);
  }
  if (boundary?.sourceGeometryClass !== undefined) {
    check(boundary.sourceGeometryClass === "actual", `${context}: legacy boundary geometry class mismatch`);
  }
  if (boundary?.boundarySemantics !== undefined) {
    check(boundary.boundarySemantics === "locale_insight_locale_boundary", `${context}: legacy boundary semantics mismatch`);
  }
  check(boundary?.isAdministrativeBoundary === false, `${context}: locale document claims administrative boundary`);
  check(boundary?.isCadastralBoundary === false, `${context}: locale document claims cadastral boundary`);
  check(boundary?.isLegalBoundary === false, `${context}: locale document claims legal boundary`);
  check(boundary?.communityPerceptionMayDiffer === true, `${context}: community-perception caveat is missing`);
  if (boundary?.topologyPassed !== undefined) {
    check(boundary.topologyPassed === true, `${context}: legacy locale document topology flag must be true`);
  }

  if (document?.media == null) return;
  const hero = document.media?.hero;
  check(isPlainObject(hero), `${context}: media must contain one governed hero`);
  check(hero?.usageRightsStatus === "confirmed_reusable", `${context}: hero rights are not confirmed_reusable`);
  check(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(hero?.url || ""), `${context}: hero must use a Wikimedia Commons delivery URL`);
  check(/^https:\/\/commons\.wikimedia\.org\/wiki\/File(?::|%3A)/i.test(hero?.sourceUrl || ""), `${context}: hero source page must be Wikimedia Commons`);
  isHttpsUrl(hero?.licenseUrl, `${context}: hero.licenseUrl`);
  check(typeof hero?.credit === "string" && hero.credit.trim(), `${context}: hero credit is required`);
  counters.heroes += 1;
}

async function listReleaseFiles(directory, extension, label) {
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(`.${extension}`)).map((entry) => entry.name).sort();
    check(
      entries.every((entry) => entry.isFile() && !entry.isSymbolicLink()),
      `${label}: directory must contain regular files only`,
    );
    return files;
  } catch (error) {
    errors.push(`${label}: ${error.message}`);
    return [];
  }
}

const loadedManifest = await readJson(manifestPath, "public manifest");
if (!loadedManifest) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const manifest = loadedManifest.value;
scanPublicProjection(manifest, "public manifest");
check(manifest?.schemaVersion === "citywiki-adaptive-public-manifest-v2", "public manifest: schemaVersion mismatch");
check(RELEASE_ID_PATTERN.test(manifest?.releaseId || ""), "public manifest: releaseId does not match the governed CityWiki release pattern");
activeReleaseId = manifest?.releaseId;
check(manifest?.publicationAuthorized === false, "public manifest: publicationAuthorized must remain false");
check(manifest?.indexPolicy === "noindex", "public manifest: indexPolicy must remain noindex");
check(manifest?.localeCount === EXPECTED_LOCALE_COUNT, "public manifest: localeCount must be 100");
check(manifest?.localeInsightBoundaryCount === EXPECTED_LOCALE_COUNT, "public manifest: localeInsightBoundaryCount must be 100");
check(
  Number.isInteger(manifest?.confirmedReusableHeroCount) && manifest.confirmedReusableHeroCount >= 0 && manifest.confirmedReusableHeroCount <= EXPECTED_LOCALE_COUNT,
  "public manifest: confirmedReusableHeroCount must be an integer from 0 to 100",
);
check(sameJson(manifest?.outputTypeCounts, EXPECTED_OUTPUT_TYPES), "public manifest: outputTypeCounts must be exactly 49/31/20");
check(Array.isArray(manifest?.locales) && manifest.locales.length === EXPECTED_LOCALE_COUNT, "public manifest: locales must contain 100 entries");

const releaseRoot = join(dirname(manifestPath), "releases", manifest.releaseId);
const localeRoot = join(releaseRoot, "locales");
const boundaryRoot = join(releaseRoot, "boundaries");
const [localeFiles, boundaryFiles] = await Promise.all([
  listReleaseFiles(localeRoot, "json", "locale directory"),
  listReleaseFiles(boundaryRoot, "geojson", "boundary directory"),
]);
check(localeFiles.length === EXPECTED_LOCALE_COUNT, `locale directory: expected 100 JSON files, found ${localeFiles.length}`);
check(boundaryFiles.length === EXPECTED_LOCALE_COUNT, `boundary directory: expected 100 GeoJSON files, found ${boundaryFiles.length}`);

const localeIds = new Set();
const slugs = new Set();
const ranks = new Set();
const manifestLocales = Array.isArray(manifest?.locales) ? manifest.locales : [];
for (const entry of manifestLocales) {
  if (!isPlainObject(entry)) {
    errors.push("public manifest: every locales entry must be an object");
    continue;
  }
  const context = `locale ${entry?.rank ?? "?"} (${entry?.slug || entry?.localeId || "unknown"})`;
  check(UUID_PATTERN.test(entry?.localeId || ""), `${context}: invalid localeId`);
  check(Number.isInteger(entry?.rank) && entry.rank >= 1 && entry.rank <= 100, `${context}: rank must be an integer from 1 to 100`);
  check(SLUG_PATTERN.test(entry?.slug || ""), `${context}: invalid slug`);
  check(!localeIds.has(entry?.localeId), `${context}: duplicate localeId`);
  check(!slugs.has(entry?.slug), `${context}: duplicate slug`);
  check(!ranks.has(entry?.rank), `${context}: duplicate rank`);
  localeIds.add(entry?.localeId);
  slugs.add(entry?.slug);
  ranks.add(entry?.rank);
  check(isPlainObject(entry?.displayTitle), `${context}: displayTitle is required`);
  check(typeof entry?.displayTitle?.th === "string" && entry.displayTitle.th.trim(), `${context}: Thai display title is required`);
  check(typeof entry?.displayTitle?.en === "string" && entry.displayTitle.en.trim(), `${context}: English display title is required`);
  check(Object.hasOwn(EXPECTED_OUTPUT_TYPES, entry?.outputType), `${context}: unexpected outputType`);
  check(entry?.rendererVariant === EXPECTED_RENDERERS[entry?.outputType], `${context}: rendererVariant/outputType mismatch`);
  safeReleasePath(entry?.contentPath, "locales", "json", entry?.localeId, context);
  safeReleasePath(entry?.boundaryPath, "boundaries", "geojson", entry?.localeId, context);
  if (Object.hasOwn(counters.outputTypes, entry?.outputType)) counters.outputTypes[entry.outputType] += 1;

  const [loadedLocale, loadedBoundary] = await Promise.all([
    readJson(join(localeRoot, `${entry.localeId}.json`), `${context}: document`),
    readJson(join(boundaryRoot, `${entry.localeId}.geojson`), `${context}: boundary`),
  ]);
  if (!loadedLocale || !loadedBoundary) continue;
  scanPublicProjection(loadedLocale.value, `${context}: document`);
  scanPublicProjection(loadedBoundary.value, `${context}: boundary`);
  validateGeometry(loadedBoundary.value, entry, `${context}: boundary`);
  validateLocaleDocument(loadedLocale.value, entry, loadedBoundary.raw, `${context}: document`);
  counters.locales += 1;
  counters.boundaries += 1;
}

check(ranks.size === 100 && [...ranks].every((rank) => rank >= 1 && rank <= 100), "public manifest: ranks must cover 1 through 100 exactly once");
check(sameJson(counters.outputTypes, EXPECTED_OUTPUT_TYPES), `release: output type counts mismatch: ${JSON.stringify(counters.outputTypes)}`);
check(sameJson(counters.registryStatuses, EXPECTED_REGISTRY_STATUSES), `release: registry status counts mismatch: ${JSON.stringify(counters.registryStatuses)}`);
check(
  counters.heroes === manifest.confirmedReusableHeroCount,
  `release: manifest declares ${manifest.confirmedReusableHeroCount} confirmed-reusable heroes, found ${counters.heroes}`,
);

const expectedLocaleFiles = [...localeIds].map((id) => `${id}.json`).sort();
const expectedBoundaryFiles = [...localeIds].map((id) => `${id}.geojson`).sort();
check(sameJson(localeFiles, expectedLocaleFiles), "locale directory: filenames do not exactly match manifest locale IDs");
check(sameJson(boundaryFiles, expectedBoundaryFiles), "boundary directory: filenames do not exactly match manifest locale IDs");

const summary = {
  releaseId: manifest.releaseId,
  status: errors.length ? "FAIL" : "PASS",
  scope: "artifact_integrity_and_public_projection_policy_not_editorial_publication_approval",
  localeDocumentsValidated: counters.locales,
  boundariesValidated: counters.boundaries,
  outputTypeCounts: counters.outputTypes,
  registryStatusCounts: counters.registryStatuses,
  boundaryEditorialTitleDifferences: counters.boundaryEditorialTitleDifferences,
  confirmedReusableHeroCount: counters.heroes,
  publicationAuthorized: manifest.publicationAuthorized,
  indexPolicy: manifest.indexPolicy,
  errorCount: errors.length,
};

if (errors.length) {
  console.error(JSON.stringify(summary, null, 2));
  console.error("\nValidation errors:");
  errors.forEach((error, index) => console.error(`${index + 1}. ${error}`));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify(summary, null, 2));
}
