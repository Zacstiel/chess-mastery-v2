import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import type { Plugin } from "vite";

// Use the same URL patterns for the warm-up inventory and Workbox routing.
export const groups = [
  {
    name: "play-endgame",
    limit: 24,
    pattern:
      /\/(assets\/(Italian|Play|Endgame|kpk|positions|OfflinePanel)-[^/]+\.(js|css)|endgames\/[^/]+)$/,
  },
  {
    name: "curriculum",
    limit: 32,
    pattern: /\/assets\/(Curriculum[^/]*|module-[^/]+)\.(js|css)$/,
  },
  {
    name: "extended-font",
    limit: 3,
    pattern: /\/assets\/dm-sans-latin-ext-.*\.woff2$/,
  },
  {
    name: "game-review",
    limit: 20,
    pattern: /\/assets\/Review[^/]*\.(js|css)$/,
  },
  {
    name: "stockfish-engine",
    limit: 8,
    pattern: /\/engine\/stockfish\.(wasm|js)$/,
  },
];
export function offlineInventory(): Plugin {
  return {
    name: "offline-inventory",
    apply: "build",
    writeBundle({ dir }) {
      if (!dir) throw Error("Missing build directory");
      const inventory = groups.flatMap(({ name, pattern, limit }) => {
        const files = ["assets", "engine", "endgames"]
          .flatMap((folder) =>
            readdirSync(join(dir, folder)).map(
              (file) => "/" + folder + "/" + file,
            ),
          )
          .filter((url) => pattern.test(url));
        if (!files.length || files.length > limit)
          throw Error("Check offline group " + name);
        return files.map((url) => {
          const data = readFileSync(join(dir, url));
          return {
            url,
            name,
            bytes: data.length,
            sha: createHash("sha256").update(data).digest("hex"),
          };
        });
      });
      if (inventory.filter((x) => x.url.includes("/module-")).length !== 10)
        throw Error("Missing curriculum modules");
      // Served with the installed worker. An old tab never warms a newer release.
      writeFileSync(
        join(dir, "sw-library.js"),
        `self.addEventListener("message",e=>{
    if(e.data==="LIBRARY")e.ports[0].postMessage(${JSON.stringify(inventory)});
   });`,
      );
    },
  };
}
