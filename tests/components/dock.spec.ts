import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: changing to the desktop sidebar releases the page while More is open`, async ({
    page,
  }) => {
    await openExample(page, "dock", version, { example: "sheet", size: "phone" });
    // Give this dock the same responsive parent as in a full app.
    await page.getByRole("navigation").evaluate((dock) => {
      dock.parentElement!.classList.add("ink-app-frame");
    });
    await page.getByRole("button", { name: "More" }).click();
    await expect(page.getByRole("dialog", { name: "More" })).toBeVisible();
    await page.setViewportSize({ width: 800, height: 700 });
    await expect(page.locator("dialog:modal")).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 700 });
    await page.getByRole("button", { name: "More" }).click();
    await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  });
}
