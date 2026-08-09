import { copyFile } from "node:fs/promises";
import { resolve } from "node:path";

const outputRoot = resolve("dist/client");

// GitHub Pages serves 404.html for unknown paths. Keeping the same noindex SPA
// shell makes pasted prototype URLs recover without creating indexable pages.
await copyFile(resolve(outputRoot, "index.html"), resolve(outputRoot, "404.html"));

console.log("Created GitHub Pages fallback: dist/client/404.html");
