import { defineConfig } from "@playwright/test";
import { config } from "dotenv";
import { resolve } from "node:path";
config({ path: ".env.test", quiet: true });
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(".local/browsers");
if (!process.env.TEST_DATABASE_URL)
  throw new Error(
    "Para las pruebas de navegador necesitás TEST_DATABASE_URL en .env.test.",
  );
const production = process.env.E2E_PRODUCTION === "true";
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  workers: 1,
  fullyParallel: false,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: "off",
    screenshot: "off",
  },
  webServer: {
    command: production
      ? "npm run db:migrate && npm run start -- --port 3100"
      : "npm run db:migrate && npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL,
      APP_URL: "http://localhost:3100",
      TRUST_PROXY: "false",
    },
  },
});
