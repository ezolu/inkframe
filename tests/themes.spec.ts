// Every component in the accents of two apps, through the checks that read colours
// off the screen. In Chromium alone: the same colours reach every browser.
import { contrastCheck } from "./checks/contrast.ts";
import { focusCheck } from "./checks/focus.ts";
import { closeUp } from "./checks/index.ts";
import { expect, openExample, test, versions } from "./support/example.ts";
import { renderedColours } from "./support/pixels.ts";
import { recordOf, records } from "./support/records.ts";
import { accents, wearTheme } from "./support/theme.ts";

const checks = {
  "is clear in every state": contrastCheck,
  "shows where the focus is": focusCheck,
};

for (const [kind, check] of Object.entries(checks)) {
  test.describe(() => {
    test.use({ deviceScaleFactor: closeUp[kind]! });

    for (const { name } of records) {
      for (const [called, accent] of Object.entries(accents)) {
        for (const version of versions) {
          test(`${name} in ${called}, ${version}: ${kind}`, async ({ page }) => {
            await wearTheme(page, { accent });
            await check(page, recordOf(name), version);
          });
        }
      }
    }
  });
}

for (const version of versions) {
  test(`${version}: an example wears the theme it is given`, async ({ page }) => {
    for (const accent of Object.values(accents)) {
      await wearTheme(page, { accent });
      await openExample(page, "button", version);
      expect((await renderedColours(page.getByRole("button"))).fill).toBe(accent);

      await openExample(page, "app-name", version);
      await expect(page.getByRole("link", { name: "Tansy Lane" }).locator("span")).toBeVisible();
    }
  });
}
