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
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Chess Mastery",
        short_name: "Chess Mastery",
        lang: "en",
        background_color: "#16181a",
        theme_color: "#16181a",
        icons: [192, 512].map((size) => ({
          src: "/icon" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
      workbox: {
        clientsClaim: true,
        manifestTransforms: [
          async (manifest) => {
            const bytes = manifest.reduce((sum, asset) => sum + asset.size, 0);
            if (bytes > 1280 * 1024) throw Error("Precache exceeds 1.25 MiB");
            return { manifest, warnings: [] };
          },
        ],
        skipWaiting: true,
        globPatterns: ["**/*.{html,js,css,png,woff2,txt}"],
        globIgnores: [
          "engine/stockfish.*",
          "packs/**",
          "assets/Review*-*.js",
          "assets/Review*-*.css",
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
        runtimeCaching: [
          {
            urlPattern:
              /\/(assets\/(Play|Endgame|kpk|positions)-[^/]+\.(js|css)|endgames\/[^/]+)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "play-endgame",
              expiration: { maxEntries: 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/assets\/(Curriculum[^/]*|module-[^/]+)\.(js|css)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "curriculum",
              expiration: { maxEntries: 32 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/assets\/dm-sans-latin-ext-.*\.woff2$/,
            handler: "CacheFirst",
            options: {
              cacheName: "extended-font",
              expiration: { maxEntries: 3 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/assets\/Review[^/]*\.(js|css)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "game-review",
              expiration: { maxEntries: 20 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/engine/"),
            handler: "CacheFirst",
            options: {
              cacheName: "stockfish-engine",
              expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
