import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  use: { baseURL: "http://127.0.0.1:3100", channel: "chrome", headless: true },
  webServer: { command: "node node_modules/next/dist/bin/next start -p 3100", url: "http://127.0.0.1:3100", reuseExistingServer: false },
});
