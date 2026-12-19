import { signedInPages } from "../../examples/pages.ts";
import { apps, expect, pagesOf, test } from "../support/example.ts";

for (const app of apps) {
  test(`${app} runs from the packed version, on its own files alone`, async ({ page }) => {
    await page.goto(`/${app}/`);

    await expect(page.getByRole("button", { name: "Save changes" })).toHaveCSS(
      "background-color",
      "rgb(15, 118, 110)",
    );
  });
}

for (const app of apps.filter((each) => each.endsWith("html"))) {
  test(`${app}: without a script, every page has the app's name, and the way home is named`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const file of pagesOf(app)) {
      await page.goto(`/${app}/${file}.html`);
      const header = page.getByRole("banner");
      await expect(header.getByText("Tansy Lane", { exact: true }), file).toBeVisible();
      const home = header.getByRole("link", { name: "Tansy Lane", exact: true });
      const signedIn = signedInPages.some(([each]) => each === file);
      await expect(home, file).toHaveCount(signedIn ? 1 : 0);
    }
    await context.close();
  });
}
