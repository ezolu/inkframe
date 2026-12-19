import { apps, expect, test } from "../support/example.ts";

for (const app of apps) {
  test(`${app} runs from the packed version, on its own files alone`, async ({ page }) => {
    await page.goto(`/${app}/`);

    await expect(page.getByRole("button", { name: "Save changes" })).toHaveCSS(
      "background-color",
      "rgb(15, 118, 110)",
    );
  });
}
