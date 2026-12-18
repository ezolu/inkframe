import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test.describe(version, () => {
    test("a long line scrolls by keyboard, and does not widen the page", async ({ page }) => {
      await openExample(page, "code-block", version, { size: "phone", long: true });
      const width = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth,
        seen: document.documentElement.clientWidth,
      }));
      expect(width.wide).toBeLessThanOrEqual(width.seen);

      const code = page.getByRole("region", { name: "Install command" });
      await page.keyboard.press("Tab");
      await expect(code).toBeFocused();
      const pre = page.locator(".ink-code-block pre");
      expect(await pre.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
      await page.keyboard.press("ArrowRight");
      await expect.poll(() => pre.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
    });

    test("code runs from left to right on an Arabic page", async ({ page }) => {
      await openExample(page, "code-block", version, { language: "ar" });
      const pre = page.locator(".ink-code-block pre");
      await expect(pre).toHaveCSS("direction", "ltr");
      // Its start is the left, where the code begins.
      expect(await pre.evaluate((element) => element.scrollLeft)).toBe(0);
    });

    test("its button copies the code", async ({ page }) => {
      await page.addInitScript(() => {
        const written: string[] = [];
        (window as unknown as { written: string[] }).written = written;
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: { writeText: async (text: string) => void written.push(text) },
        });
      });
      await openExample(page, "code-block", version);
      await page.getByRole("button", { name: "Copy command" }).click();
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { written: string[] }).written))
        .toEqual(["pnpm add @ezolu/inkframe"]);
    });
  });
}
