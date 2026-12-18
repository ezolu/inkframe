import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: it stays while the pointer moves onto it, and goes once it leaves`, async ({
    page,
  }) => {
    await openExample(page, "tooltip", version);
    await page.getByRole("button", { name: "Water now" }).hover();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await tooltip.hover();
    await page.waitForTimeout(300);
    await expect(tooltip).toBeVisible();

    await page.mouse.move(1, 1);
    await expect(tooltip).toBeHidden();
  });

  test(`${version}: a control that opens something keeps saying whether it is open`, async ({
    page,
  }) => {
    await openExample(page, "tooltip", version);
    const control = page.getByRole("button", { name: "Water now" });
    // As a menu's button says it, which a tooltip may explain too.
    await control.evaluate((button) => button.setAttribute("aria-expanded", "false"));
    await control.hover();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(control).toHaveAttribute("aria-expanded", "false");
    await page.mouse.move(1, 1);
    await expect(page.getByRole("tooltip")).toBeHidden();
    await expect(control).toHaveAttribute("aria-expanded", "false");
  });
}
