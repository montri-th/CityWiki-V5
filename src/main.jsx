import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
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

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App bootstrap={bootstrap} />
  </React.StrictMode>,
);
