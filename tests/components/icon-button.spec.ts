import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: is as wide as it is high: 32px, 36px or 44px`, async ({ page }) => {
    await openExample(page, "icon-button", version, { example: "sizes" });

    for (const [name, size] of [
      ["Compact", 32],
      ["Default", 36],
      ["Comfortable", 44],
    ] as const) {
      const box = await page.getByRole("button", { name }).boundingBox();
      expect(box, name).toMatchObject({ width: size, height: size });
    }
  });

  test(`${version}: says what is going on, and keeps its name`, async ({ page }) => {
    await openExample(page, "icon-button", version, { example: "loading" });
    const button = page.getByRole("button", { name: "Delete page", exact: true });

    await expect(button).toHaveAccessibleDescription("Deleting");
    await expect(button.locator("svg")).toBeHidden();
  });
}
