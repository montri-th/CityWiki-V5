import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  addBoundaryOverlay,
  basemapForTheme,
  BASEMAP_STYLES,
  BOUNDARY_SOURCE_ID,
  boundaryOverlayPaint,
} from "../src/basemap.js";
import {
  nextThemeOverride,
  normalizeThemePreference,
  resolveTheme,
  THEME_PREFERENCE_STORAGE_KEY,
} from "../src/theme-preference.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));

test("basemap themes use the requested OpenFreeMap style forks", () => {
  assert.deepEqual(
    {
      label: BASEMAP_STYLES.light.label,
      styleUrl: BASEMAP_STYLES.light.styleUrl,
      forkedFrom: BASEMAP_STYLES.light.forkedFrom,
    },
    {
      label: "Positron",
      styleUrl: "https://tiles.openfreemap.org/styles/positron",
      forkedFrom: "https://github.com/openmaptiles/positron-gl-style",
    },
  );
  assert.deepEqual(
    {
      label: BASEMAP_STYLES.dark.label,
      styleUrl: BASEMAP_STYLES.dark.styleUrl,
      forkedFrom: BASEMAP_STYLES.dark.forkedFrom,
    },
    {
      label: "Dark",
      styleUrl: "https://tiles.openfreemap.org/styles/dark",
      forkedFrom: "https://github.com/openmaptiles/dark-matter-gl-style",
    },
  );
  assert.equal(basemapForTheme("light"), BASEMAP_STYLES.light);
  assert.equal(basemapForTheme("dark"), BASEMAP_STYLES.dark);
});

test("system is the default theme and the existing toggle creates an explicit override", () => {
  assert.equal(THEME_PREFERENCE_STORAGE_KEY, "citywiki-theme-preference-v2");
  assert.equal(normalizeThemePreference(null), "system");
  assert.equal(normalizeThemePreference("unexpected"), "system");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(nextThemeOverride("light"), "dark");
  assert.equal(nextThemeOverride("dark"), "light");
});

test("the reviewed boundary remains a distinct overlay in both basemaps", async () => {
  const light = boundaryOverlayPaint("light", "READY");
  const dark = boundaryOverlayPaint("dark", "READY");
  const regenerate = boundaryOverlayPaint("light", "REGENERATE_REQUIRED");
  assert.notEqual(light.fill, dark.fill);
  assert.notEqual(light.line, light.halo);
  assert.notEqual(dark.line, dark.halo);
  assert.notEqual(regenerate.line, light.line);

  const calls = { source: null, layers: [] };
  const fakeMap = {
    addSource(id, source) { calls.source = { id, source }; },
    addLayer(layer) { calls.layers.push(layer); },
  };
  const payload = {
    type: "Feature",
    properties: { registry_operational_status: "READY" },
    geometry: { type: "MultiPolygon", coordinates: [] },
  };
  addBoundaryOverlay(fakeMap, payload, "light");
  assert.equal(calls.source.id, BOUNDARY_SOURCE_ID);
  assert.equal(calls.source.source.type, "geojson");
  assert.equal(calls.source.source.data, payload);
  assert.deepEqual(calls.layers.map((layer) => layer.id), [
    `${BOUNDARY_SOURCE_ID}-fill`,
    `${BOUNDARY_SOURCE_ID}-halo`,
    `${BOUNDARY_SOURCE_ID}-line`,
  ]);
  assert.deepEqual(calls.layers.map((layer) => layer.source), [
    BOUNDARY_SOURCE_ID,
    BOUNDARY_SOURCE_ID,
    BOUNDARY_SOURCE_ID,
  ]);

  const component = await readFile(join(projectRoot, "src/locale-boundary.jsx"), "utf8");
  assert.match(component, /style: basemap\.styleUrl/);
  assert.match(component, /map\.fitBounds/);
  assert.match(component, /locale-boundary-map-fallback/);
});
