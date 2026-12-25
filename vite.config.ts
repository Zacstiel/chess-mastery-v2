import { groups, offlineInventory } from "./scripts/offline";
import { copyFileSync, mkdirSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

mkdirSync("public/engine", { recursive: true });
for (const ext of ["js", "wasm"]) {
  copyFileSync(
    "node_modules/stockfish/src/stockfish-17.1-lite-single-03e3232." + ext,
    "public/engine/stockfish." + ext,
  );
}
copyFileSync("node_modules/stockfish/Copying.txt", "public/engine/GPL.txt");
export default defineConfig({
  plugins: [
    react(),
    offlineInventory(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Chess Mastery",
        short_name: "Chess Mastery",
        lang: "en",
        background_color: "#174d39",
        theme_color: "#174d39",
        id: "/",
        scope: "/",
        start_url: "/",
        display: "standalone",
        description:
          "Practice openings, puzzles, sparring and endgames on your device.",
        icons: [192, 512].flatMap((size) =>
          ["any", "maskable"].map((purpose) => ({
            purpose,
            src: (purpose === "any" ? "/icon" : "/maskable") + size + ".png",
            sizes: size + "x" + size,
            type: "image/png",
          })),
        ),
      },
      workbox: {
        importScripts: ["sw-library.js"],
        clientsClaim: true,
        manifestTransforms: [
          async (manifest) => {
            const bytes = manifest.reduce((sum, asset) => sum + asset.size, 0);
            if (bytes > 1280 * 1024) throw Error("Precache exceeds 1.25 MiB");
            return { manifest, warnings: [] };
          },
        ],
        skipWaiting: false,
        globPatterns: ["**/*.{html,js,css,png,svg,woff2,txt}"],
        globIgnores: [
          "engine/stockfish.*",
          "packs/**",
          "sw-library.js",
          "assets/OfflinePanel-*",
          "assets/Review*-*.js",
          "assets/Review*-*.css",
          "assets/Italian-*",
          "assets/Play-*.js",
          "assets/Play-*.css",
          "assets/Endgame-*.js",
          "assets/Endgame-*.css",
          "assets/Curriculum*-*.js",
          "assets/Curriculum*-*.css",
          "assets/module-*",
          "assets/kpk-*",
          "assets/positions-*",
          "endgames/**",
          "assets/dm-sans-latin-ext-*.woff2",
        ],
        runtimeCaching: groups.map(({ pattern, limit, name }) => ({
          urlPattern: pattern,
          handler: "CacheFirst" as const,
          options: {
            cacheName: name,
            matchOptions: { ignoreVary: true },
            expiration: { maxEntries: limit },
            cacheableResponse: { statuses: [200] },
          },
        })),
      },
    }),
  ],
});
