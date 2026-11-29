import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    // Installable app + offline play: every page, image and font is cached on first visit.
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false, // registered in main.tsx, and skipped inside the Android app
      includeAssets: ["favicon.png", "apple-touch-icon.png"],
      manifest: {
        name: "Luna & Nova Space Adventures",
        short_name: "Luna & Nova",
        description: "Free interactive astronomy adventures for kids ages 7–11.",
        lang: "en",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "any",
        background_color: "#f3efff",
        theme_color: "#6d45e7",
        categories: ["education", "games", "kids"],
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,webp,jpeg,png,woff2,svg}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: "/index.html",
        // Non-Latin font subsets still load online when needed; keep the offline download small.
        globIgnores: ["**/*-cyrillic*", "**/*-vietnamese*", "**/*-greek*"],
      },
    }),
  ],
  build: { target: "es2020", chunkSizeWarningLimit: 900 },
});
