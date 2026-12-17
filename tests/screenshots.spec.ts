// What every component looks like, from its record alone: make screenshots
// SPEC=button. Both versions are compared with the same pictures, in Chromium.
import { usedArea } from "./support/areas.ts";
import { expect, openExample, test, versions } from "./support/example.ts";
import { recordOf, records } from "./support/records.ts";
import { screenshotsOf } from "./support/screenshots.ts";
import { openOverview } from "./support/overview.ts";
import { perform } from "./support/steps.ts";

// The pictures are taken of the HTML version, and the React version must match.
const taken = process.env.SCREENSHOTS === "update" ? versions.slice(0, 1) : versions;

for (const record of records) {
  const { name } = record;
  for (const screenshot of screenshotsOf(record)) {
    for (const version of taken) {
      test(`${name} ${version}: ${screenshot.file}`, async ({ page }) => {
        const path = [name, screenshot.file];
        if ("overview" in screenshot) {
          await openOverview(page, name, version, screenshot);
          await expect(page).toHaveScreenshot(path, { fullPage: true });
        } else {
          const { view, steps } = screenshot.state;
          await openExample(page, name, version, view);
          await perform(page, steps);
          await expect(page).toHaveScreenshot(path, { clip: await usedArea(page) });
        }
      });
    }
  }
}

// The comparison, checked: a button that is not as its picture has it must fail.
if (process.env.SCREENSHOTS !== "update" && records.some(({ name }) => name === "button")) {
  for (const [how, css] of [
    ["a colour a few steps off", ".ink-button { background: #c84433 }"],
    ["a button 1px taller", ".ink-button { min-height: 37px }"],
  ] as const) {
    test(`fails for ${how}`, async ({ page }) => {
      const screenshot = screenshotsOf(recordOf("button"))[0]!;
      if (!("overview" in screenshot)) throw new Error("The first picture is not an overview");
      await page.route("**/html/components/button/example.html*", async (route) => {
        const body = await (await route.fetch()).text();
        await route.fulfill({
          contentType: "text/html",
          body: body.replace("</head>", `<style>${css}</style></head>`),
        });
      });
      await openOverview(page, "button", "html", screenshot);

      const compared = expect(page).toHaveScreenshot(["button", screenshot.file], {
        fullPage: true,
        timeout: 2000,
      });

      await expect(compared).rejects.toThrow(/pixels|size/);
    });
  }
}
