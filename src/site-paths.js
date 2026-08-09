export function normalizeBasePath(basePath = "/") {
  const value = typeof basePath === "string" ? basePath.trim() : "";
  const trimmed = value.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export function resolveSitePath(value, basePath = "/") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return value;
  const base = normalizeBasePath(basePath);
  if (base === "/" || value === base.slice(0, -1) || value.startsWith(base)) return value;
  return `${base}${value.replace(/^\/+/, "")}`;
}

export function siteQueryHref(params, basePath = "/") {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value != null) query.set(key, String(value));
  }
  const suffix = query.toString();
  return `${normalizeBasePath(basePath)}${suffix ? `?${suffix}` : ""}`;
}

function standaloneQueryHref(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value != null) query.set(key, String(value));
  }
  return `?${query.toString()}`;
}

const safeAreaSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function siteCollectionHref(basePath = "/", standalone = false) {
  return standalone
    ? standaloneQueryHref({ area: "sao-chingcha", lang: "th" })
    : siteQueryHref({ area: "sao-chingcha", lang: "th" }, basePath);
}

export function siteAreaHref(slug, lang = "th", basePath = "/", standalone = false) {
  if (!safeAreaSlug.test(slug || "")) return siteCollectionHref(basePath, standalone);
  if (standalone) return standaloneQueryHref({ area: slug, lang });
  return siteQueryHref({ area: slug, lang }, basePath);
}

export function areaSlugFromPath() {
  // CityWiki v1 uses a single HTML reader with ?area=… navigation. Keep this
  // function fail-closed so unrelated GitHub Pages paths are never read as a
  // locale slug.
  return null;
}
