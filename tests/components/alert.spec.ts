import { expect, openExample, test, versions } from "../support/example.ts";
import { renderedColours } from "../support/pixels.ts";
import { accents, wearTheme } from "../support/theme.ts";

// From the design, not from the tokens: a token changed by mistake fails here. In the
// order of the example: success, information, warning, error.
const washes = ["#e2f3e9", "#e1eefa", "#fcefd6", "#fde6ea"];

for (const version of versions) {
  test(`${version}: a status has the same wash in InkFrame's accent and in an app's`, async ({
    page,
  }) => {
    for (const accent of [undefined, ...Object.values(accents)]) {
      if (accent) await wearTheme(page, { accent });
      await openExample(page, "alert", version, { example: "statuses" });
      const alerts = await page.locator(".ink-alert").all();
      const seen = [];
      for (const alert of alerts) seen.push((await renderedColours(alert)).fill);
      expect(seen, accent ?? "InkFrame").toEqual(washes);
    }
  });
}
