import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { Picture } from "../support/pixels.ts";

/** Which end of the switch has its round part, by what is drawn at the middle of each end. */
async function end(page: Page): Promise<"left" | "right"> {
  const { x, y, height } = (await page.locator(".ink-switch").boundingBox())!;
  const picture = await Picture.of(page);
  // The middle of the track has the track's own colour, a round part or not.
  const track = picture.at(x + 18, y + height / 2);
  const left = picture.at(x + 10, y + height / 2) !== track;
  const right = picture.at(x + 26, y + height / 2) !== track;
  expect(left, "a round part at one end only").toBe(!right);
  return left ? "left" : "right";
}

for (const version of versions) {
  test.describe(version, () => {
    for (const [language, off, on] of [
      ["en", "left", "right"],
      ["ar", "right", "left"],
    ] as const) {
      test(`in a page in ${language} it goes from ${off} to ${on}`, async ({ page }) => {
        await openExample(page, "switch", version, { language });
        expect(await end(page)).toBe(off);
        await page.getByRole("switch").click();
        await page.mouse.move(0, 0);
        expect(await end(page)).toBe(on);
      });
    }

    test("slides only for a person who has not asked for less motion", async ({ page }) => {
      await openExample(page, "switch", version);
      /** How many transitions a click starts. */
      const moves = async () => {
        await page.getByRole("switch").click();
        return page.evaluate(() => document.getAnimations().length);
      };
      expect(await moves()).toBe(0);

      await page.emulateMedia({ reducedMotion: "no-preference" });
      expect(await moves()).toBeGreaterThan(0);
    });
  });
}
