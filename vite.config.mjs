import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const requestedBasePath = process.env.CITYWIKI_BASE_PATH || "/CityWiki-V5/";
const trimmedBasePath = requestedBasePath.replace(/^\/+|\/+$/g, "");
const base = trimmedBasePath ? `/${trimmedBasePath}/` : "/";

export default defineConfig({
  base,
  build: {
    outDir: "dist/client",
    emptyOutDir: true,
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["localhost", "127.0.0.1", "terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
