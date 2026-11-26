import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  // Relative asset paths so the bundle works under Electron's file:// loader
  // in production. Without this Vite emits absolute /assets/... URLs that
  // resolve to filesystem root and fail to load (white-screen renderer).
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Listen on every interface so the UI can be opened directly from a
  // browser (including from the Windows host when running under WSL).
  // 127.0.0.1 is included, so Electron's dev URL and wait-on still work.
  server: { host: "0.0.0.0", port: 34115, strictPort: true, allowedHosts: true },
  build: {
    outDir: "../dist-frontend",
    emptyOutDir: true,
  },
});
