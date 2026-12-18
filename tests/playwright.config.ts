import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT || "4173";
/** What reads nothing but colours, which are the same in every browser. */
const oneBrowser = "themes.spec.ts";

export default defineConfig({
  testMatch: process.env.SCREENSHOTS ? "screenshots.spec.ts" : /(?<!screenshots)\.spec\.ts$/,
  // One picture of each thing for both versions: screenshots/<component>/<file>.png
  snapshotPathTemplate: "{testDir}/screenshots/{arg}{ext}",
  outputDir: process.env.RESULTS || "test-results/local",
  fullyParallel: true,
  // One check opens every state of a component, which takes a while beside other runs.
  timeout: 120_000,
  expect: {
    // Strict enough to see a colour move by a few steps of 256.
    toHaveScreenshot: { threshold: 0.01, animations: "disabled" },
  },
  // Always: a test.only that is committed would leave every other check out, here and in CI.
  forbidOnly: true,
  workers: Number(process.env.WORKERS || 2),
  reporter: "list",
  // A trace takes up to a third of the time, so only what has failed gets one, by being
  // run again. It has failed all the same, also when it then passes.
  retries: 1,
  failOnFlakyTests: true,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Otherwise it may draw a part of a page again over the rest, and a round corner
        // then differs by a few pixels from one time to the next.
        launchOptions: { args: ["--disable-partial-raster"] },
      },
    },
    { name: "firefox", testIgnore: oneBrowser, use: devices["Desktop Firefox"] },
    { name: "webkit", testIgnore: oneBrowser, use: devices["Desktop Safari"] },
  ],
  webServer: {
    command: "node serve.ts",
    env: { PORT: port },
    url: `http://127.0.0.1:${port}/html/`,
    reuseExistingServer: false,
  },
});
