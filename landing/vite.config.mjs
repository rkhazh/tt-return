import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFileSync, existsSync } from "node:fs";

// Refresh the standalone site's copy from the same file the Finder shortcut uses.
const promptSource = new URL("../start.txt", import.meta.url);
if (existsSync(promptSource)) {
  copyFileSync(promptSource, new URL("./src/start.txt", import.meta.url));
}

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react()],
});
