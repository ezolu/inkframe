import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: its choice stands out until it filters, and then wears the pill's colour`, async ({
    page,
  }) => {
    await openExample(page, "filter-pill", version);
    const pill = page.getByRole("button", { name: /^Status:/ }).first();
    const colours = () =>
      pill.evaluate((button) => [
        getComputedStyle(button).color,
        getComputedStyle(button.querySelector(".ink-filter-pill-value")!).color,
        getComputedStyle(button.querySelector(".ink-filter-pill-label")!, "::after").content,
      ]);
    const [own, choice, colon] = await colours();
    expect(choice).not.toBe(own);
    expect(colon).toBe('":"');
    await pill.evaluate((button) => button.setAttribute("data-active", ""));
    const [active, activeChoice] = await colours();
    expect(activeChoice).toBe(active);
  });

  test(`${version}: below 768px its choices are a sheet over the page, which holds the focus`, async ({
    page,
  }) => {
    // The Ink Frame's phone layout starts at 768px, and so does the sheet.
    await openExample(page, "filter-pill", version, { width: 767 });
    const pill = page.getByRole("button", { name: /^Status:/ });
    await pill.click();
    const sheet = page.getByRole("dialog", { name: /^Status:/ });
    await expect(sheet).toBeVisible();
    expect(await sheet.evaluate((panel) => panel.matches(":modal"))).toBe(true);
    await expect(sheet.getByRole("radio", { name: "All" })).toBeFocused();
    await expect(pill).toHaveAttribute("aria-expanded", "true");
    const box = (await sheet.boundingBox())!;
    expect(Math.round(box.y + box.height)).toBe(page.viewportSize()!.height);
    expect(Math.round(box.width)).toBe(767);

    // The page behind it waits under a scrim, and the focus stays in the sheet.
    const scrim = await sheet.evaluate((panel) => getComputedStyle(panel, "::backdrop").background);
    expect(scrim).not.toMatch(/^rgba\(0, 0, 0, 0\)/);
    await expect(sheet.locator(":focus")).toHaveCount(1);
    for (let tab = 0; tab < 4; tab++) {
      await page.keyboard.press("Tab");
      await expect(sheet.locator(":focus")).toHaveCount(1);
    }

    await sheet.getByRole("radio", { name: "Paid" }).check();
    await expect(pill).toHaveAccessibleName("Status: Paid");
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(pill).toBeFocused();
    await expect(pill).toHaveAttribute("aria-expanded", "false");
  });

  test(`${version}: a tap on the page around the sheet closes it`, async ({ page }) => {
    await openExample(page, "filter-pill", version, { size: "phone" });
    await page.getByRole("button", { name: "Status: All" }).click();
    const sheet = page.getByRole("dialog", { name: "Status: All" });
    await expect(sheet).toBeVisible();
    await page.mouse.click(195, 40);
    await expect(sheet).toBeHidden();
    await expect(page.getByRole("button", { name: "Status: All" })).toBeFocused();
  });

  test(`${version}: a tap before the sheet is drawn closes it too`, async ({ page }) => {
    await openExample(page, "filter-pill", version, { size: "phone" });
    const open = await page.evaluate(() => {
      const panel = document.querySelector("dialog")!;
      const tap = { bubbles: true, cancelable: true, detail: 1, clientX: 195, clientY: 40 };
      document.querySelector<HTMLElement>(".ink-filter-pill")!.click();
      const opened = panel.open;
      // Until then a browser may have the page itself under the pointer, and not the scrim.
      document.documentElement.dispatchEvent(new MouseEvent("click", tap));
      return [opened, panel.open];
    });
    expect(open).toEqual([true, false]);
  });

  test(`${version}: from 768px its choices are a popover beside it`, async ({ page }) => {
    await openExample(page, "filter-pill", version, { width: 768 });
    await page.getByRole("button", { name: "Status: All" }).click();
    const panel = page.getByRole("dialog", { name: "Status: All" });
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((each) => each.matches(":popover-open:not(:modal)"))).toBe(true);
    expect(Math.round((await panel.boundingBox())!.width)).toBeLessThan(768);
  });
}
