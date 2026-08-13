// WebGL2 preflight for the boundary map.
//
// MapLibre GL requires WebGL2. When it is unavailable the Map constructor still
// returns a partially built instance whose painter was never created, so a later
// map.remove() throws "Cannot read properties of undefined (reading 'destroy')".
// Detecting support before construction keeps that instance from existing at all
// and lets the reader fall through to the static boundary outline.

let cachedSupport = null;

export function supportsWebGL2() {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof document === "undefined") {
    cachedSupport = false;
    return cachedSupport;
  }
  let canvas = null;
  try {
    canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    cachedSupport = Boolean(context);
    // Release the probe context immediately; browsers cap live WebGL contexts.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedSupport = false;
  } finally {
    canvas?.remove?.();
  }
  return cachedSupport;
}

// Test seam: lets the regression suite assert both branches without a real GPU.
export function __setWebGL2SupportForTests(value) {
  cachedSupport = value === null ? null : Boolean(value);
}
