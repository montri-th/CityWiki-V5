export const BASEMAP_STYLES = Object.freeze({
  light: Object.freeze({
    id: "positron",
    label: "Positron",
    styleUrl: "https://tiles.openfreemap.org/styles/positron",
    stylePageUrl: "https://openfreemap.org/quick_start/",
    forkedFrom: "https://github.com/openmaptiles/positron-gl-style",
  }),
  dark: Object.freeze({
    id: "dark",
    label: "Dark",
    styleUrl: "https://tiles.openfreemap.org/styles/dark",
    stylePageUrl: "https://openfreemap.org/quick_start/",
    forkedFrom: "https://github.com/openmaptiles/dark-matter-gl-style",
  }),
});

export const BOUNDARY_SOURCE_ID = "citywiki-locale-boundary";

export function basemapForTheme(theme) {
  return theme === "dark" ? BASEMAP_STYLES.dark : BASEMAP_STYLES.light;
}

export function boundaryOverlayPaint(theme, registryStatus) {
  if (registryStatus === "REGENERATE_REQUIRED") {
    return {
      fill: "#b86c2c",
      fillOpacity: theme === "dark" ? 0.24 : 0.18,
      halo: theme === "dark" ? "#211b17" : "#fffaf5",
      line: theme === "dark" ? "#f3ad72" : "#9a4f1e",
    };
  }
  return {
    fill: theme === "dark" ? "#75c3d5" : "#176b82",
    fillOpacity: theme === "dark" ? 0.22 : 0.17,
    halo: theme === "dark" ? "#172021" : "#ffffff",
    line: theme === "dark" ? "#9ad9e6" : "#0e6177",
  };
}

export function addBoundaryOverlay(map, payload, theme) {
  const paint = boundaryOverlayPaint(theme, payload.properties.registry_operational_status);
  map.addSource(BOUNDARY_SOURCE_ID, { type: "geojson", data: payload });
  map.addLayer({
    id: `${BOUNDARY_SOURCE_ID}-fill`,
    type: "fill",
    source: BOUNDARY_SOURCE_ID,
    paint: {
      "fill-color": paint.fill,
      "fill-opacity": paint.fillOpacity,
    },
  });
  map.addLayer({
    id: `${BOUNDARY_SOURCE_ID}-halo`,
    type: "line",
    source: BOUNDARY_SOURCE_ID,
    paint: {
      "line-color": paint.halo,
      "line-opacity": 0.9,
      "line-width": 6,
    },
  });
  map.addLayer({
    id: `${BOUNDARY_SOURCE_ID}-line`,
    type: "line",
    source: BOUNDARY_SOURCE_ID,
    paint: {
      "line-color": paint.line,
      "line-opacity": 1,
      "line-width": 3,
    },
  });
}
