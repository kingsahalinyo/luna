import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// `--mode preview` inlines everything into one HTML file so the game can be shared as a single page.
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [react(), ...(mode === "preview" ? [viteSingleFile()] : [])],
  build: {
    outDir: mode === "preview" ? "dist-preview" : "dist",
    chunkSizeWarningLimit: 2000,
  },
}));
