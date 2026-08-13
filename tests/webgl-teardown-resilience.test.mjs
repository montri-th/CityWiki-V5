// Regression guard for the blank-screen crash on browsers without WebGL2.
//
// Observed before the fix, with 3D APIs disabled in Chromium:
//   initial load    rootChildren=1
//   after TH -> EN  rootChildren=0   <- whole React tree gone
//   GPUInitializationError: WebGL2 is required to display this map
//   TypeError: Cannot read properties of undefined (reading 'destroy')
//
// MapLibre still returns a Map instance when WebGL2 is missing, but that
// instance has no painter, so map.remove() throws. Because the throw happens
// inside a React effect cleanup, React unmounts everything. Three guarantees
// keep that from recurring, and each is asserted below.
//
// The end-to-end proof runs a real browser: npm run verify:webgl

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { supportsWebGL2, __setWebGL2SupportForTests } from "../src/webgl-support.js";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const readSource = (relativePath) => readFile(join(projectRoot, relativePath), "utf8");

function stubDocument(getContext) {
  const previous = globalThis.document;
  globalThis.document = {
    createElement: () => ({
      getContext,
      remove() {},
    }),
  };
  return () => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  };
}

test("guarantee 1: WebGL2 support is detected before MapLibre is constructed", async (t) => {
  await t.test("a browser without WebGL2 reports no support", () => {
    __setWebGL2SupportForTests(null);
    const restore = stubDocument(() => null);
    try {
      assert.equal(supportsWebGL2(), false);
    } finally {
      restore();
      __setWebGL2SupportForTests(null);
    }
  });

  await t.test("a browser that throws on context creation reports no support", () => {
    __setWebGL2SupportForTests(null);
    const restore = stubDocument(() => {
      throw new Error("context creation blocked");
    });
    try {
      assert.equal(supportsWebGL2(), false);
    } finally {
      restore();
      __setWebGL2SupportForTests(null);
    }
  });

  await t.test("a browser with WebGL2 reports support and releases the probe context", () => {
    __setWebGL2SupportForTests(null);
    let lostContext = false;
    const restore = stubDocument(() => ({
      getExtension: (name) => (name === "WEBGL_lose_context" ? { loseContext: () => { lostContext = true; } } : null),
    }));
    try {
      assert.equal(supportsWebGL2(), true);
      assert.equal(lostContext, true, "the probe context must be released, browsers cap live WebGL contexts");
    } finally {
      restore();
      __setWebGL2SupportForTests(null);
    }
  });

  await t.test("the boundary map preflights before constructing a Map", async () => {
    const component = await readSource("src/locale-boundary.jsx");
    assert.match(component, /supportsWebGL2/, "the component must import the preflight");
    const preflightAt = component.indexOf("if (!supportsWebGL2())");
    const constructAt = component.indexOf("new MapLibreMap(");
    assert.ok(preflightAt > -1, "the preflight guard must exist");
    assert.ok(constructAt > -1, "the Map constructor call must still exist");
    assert.ok(preflightAt < constructAt, "the preflight must run before the Map is constructed");
    assert.match(component, /setMapStatus\("unsupported"\)/, "an unsupported browser needs its own status, not a generic error");
    assert.match(component, /copy\.mapUnsupported/, "the unsupported state needs reader-facing copy");
  });
});

test("guarantee 2: map teardown can never throw out of a React cleanup", async () => {
  const component = await readSource("src/locale-boundary.jsx");
  const cleanup = component.slice(component.indexOf("disposed = true;"));
  const removeAt = cleanup.indexOf("map?.remove()");
  assert.ok(removeAt > -1, "the cleanup must still remove the map");
  const guarded = /try \{\s*map\?\.remove\(\);\s*\} catch/.test(cleanup);
  assert.ok(guarded, "map.remove() must be wrapped in try/catch inside the effect cleanup");
});

test("guarantee 3: a render failure degrades locally instead of blanking the page", async () => {
  const [main, app, boundary] = await Promise.all([
    readSource("src/main.jsx"),
    readSource("src/App.jsx"),
    readSource("src/error-boundary.jsx"),
  ]);
  assert.match(boundary, /static getDerivedStateFromError/, "the boundary must implement the React error contract");
  assert.match(boundary, /componentDidCatch/, "the boundary must log what it caught for triage");
  assert.match(main, /<ErrorBoundary[^>]*variant="page"/, "the app root must sit inside a page-level boundary");
  assert.match(app, /<ErrorBoundary[^>]*variant="section"[^>]*>[\s\S]{0,200}<LocaleBoundary/, "the boundary map must sit inside its own section-level boundary");
});

test("changing language does not tear the boundary map down", async () => {
  const component = await readSource("src/locale-boundary.jsx");
  const effectStart = component.indexOf("if (!supportsWebGL2())");
  const depsMatch = component.slice(effectStart).match(/\}, \[([^\]]*)\]\);/);
  assert.ok(depsMatch, "the map effect must declare a dependency array");
  const deps = depsMatch[1];
  assert.ok(!deps.includes("copy.alt"), `copy.alt is rebuilt on every render; keeping it in the map deps re-runs teardown constantly (deps: ${deps.trim()})`);
  assert.match(component, /altRef\.current/, "the accessible label must be read through a ref inside the effect");
});
