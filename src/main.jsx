import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ErrorBoundary from "./error-boundary.jsx";
import "@fontsource/bai-jamjuree/thai-400.css";
import "@fontsource/bai-jamjuree/latin-400.css";
import "@fontsource/bai-jamjuree/thai-500.css";
import "@fontsource/bai-jamjuree/latin-500.css";
import "@fontsource/bai-jamjuree/thai-600.css";
import "@fontsource/bai-jamjuree/latin-600.css";
import "@fontsource/bai-jamjuree/thai-700.css";
import "@fontsource/bai-jamjuree/latin-700.css";
import "@fontsource/ibm-plex-sans-thai-looped/thai-600.css";
import "@fontsource/ibm-plex-sans-thai-looped/thai-700.css";
import "@fontsource/arvo/latin-700.css";
import "./styles.css";

let bootstrap = null;
const bootstrapNode = document.getElementById("citywiki-bootstrap");
if (bootstrapNode?.textContent) {
  try {
    bootstrap = JSON.parse(bootstrapNode.textContent);
  } catch {
    bootstrap = null;
  }
}

const initialLang = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "th";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary label="app" variant="page" lang={initialLang}>
      <App bootstrap={bootstrap} />
    </ErrorBoundary>
  </React.StrictMode>,
);
