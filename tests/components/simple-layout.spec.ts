import type { Page } from "@playwright/test";
import { expect, openExample, sizes, test, versions } from "../support/example.ts";
import { perform } from "../support/steps.ts";

/** From which side to which the page's parts go: the navigation's, and the content's. */
const edges = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const [name, end, heading] = [box("header a"), box("header button"), box("h1")];
    return { navigation: [name.left, end.right], content: [heading.left, heading.right] };
  });

for (const version of versions) {
  test(`${version}: the navigation lines up with the content, in every width`, async ({ page }) => {
    for (const [example, width, sides] of [
      ["example", 1600, [256, 1344]],
      ["example", 1152, [32, 1120]],
      ["example", 800, [32, 768]],
      ["example", 390, [16, 374]],
      ["full", 1600, [32, 1568]],
      ["full", 390, [16, 374]],
    ] as const) {
      await openExample(page, "simple-layout", version, { example, width });
      // An example's page has a space round it, which an app's has not.
      await page.evaluate(() => (document.body.style.padding = "0"));
      expect(await edges(page), `${example} at ${width}px`).toEqual({
        navigation: sides,
        content: sides,
      });
    }
  });

  test(`${version}: a short page is as tall as the screen, and a long one scrolls`, async ({
    page,
  }) => {
    await openExample(page, "simple-layout", version, { size: "phone" });
    await page.setViewportSize(sizes.phone);
    await page.evaluate(() => (document.body.style.padding = "0"));
    const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
    expect(await tall()).toBe(sizes.phone.height);

    await page
      .locator("main")
      .evaluate((main) => main.insertAdjacentHTML("beforeend", '<p style="height: 900px">…</p>'));
    expect(await tall()).toBeGreaterThan(sizes.phone.height + 100);
  });

  test(`${version}: the link past the navigation is out of sight until it has the focus`, async ({
    page,
  }) => {
    await openExample(page, "simple-layout", version);
    const before = await page.screenshot();
    await page.getByRole("link", { name: "Skip to content" }).evaluate((link) => link.remove());
    expect(before.equals(await page.screenshot())).toBe(true);

    await openExample(page, "simple-layout", version);
    await perform(page, [{ press: "Tab" }, { press: "Enter" }]);
    await expect(page.getByRole("main")).toBeFocused();
  });
}
