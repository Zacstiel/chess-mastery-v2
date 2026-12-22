import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "e2e",
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
  },
  use: {
    baseURL: "http://localhost:4173",
    launchOptions: {
      executablePath: ["/usr/bin/chromium", "/usr/bin/google-chrome"].find(
        existsSync,
      ),
      args: ["--no-proxy-server"],
    },
    viewport: { width: 1366, height: 768 },
  },
  expect: { timeout: 10000 },
});
