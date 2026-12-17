import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT || "4173";
const ci = Boolean(process.env.CI);

export default defineConfig({
  testMatch: ["components/**/*.spec.ts", "journeys/**/*.spec.ts"],
  outputDir: process.env.RESULTS || "test-results/local",
  fullyParallel: true,
  forbidOnly: ci,
  workers: Number(process.env.WORKERS || 2),
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
  webServer: {
    command: "node serve.ts",
    env: { PORT: port },
    url: `http://127.0.0.1:${port}/html/`,
    reuseExistingServer: false,
  },
});
