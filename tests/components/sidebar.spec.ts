import type { Page } from "@playwright/test";
import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced } from "../support/layout.ts";
import { Picture } from "../support/pixels.ts";
import { wearTheme } from "../support/theme.ts";

/** The colour just inside each edge of an item, at its middle, as 0xrrggbb. */
async function edges(page: Page, at: number): Promise<{ start: number; end: number }> {
  const box = (await page.getByRole("link").nth(at).boundingBox())!;
  const picture = await Picture.of(page, box);
  const middle = box.y + box.height / 2;
  const [one, other] = [1.5, box.width - 1.5].map((x) => picture.at(box.x + x, middle));
  const ltr = await page.evaluate(() => document.documentElement.dir !== "rtl");
  return ltr ? { start: one!, end: other! } : { start: other!, end: one! };
}

for (const version of versions) {
  test(`${version}: a bar marks the current section where its line starts`, async ({ page }) => {
    for (const language of languages) {
      await openExample(page, "sidebar", version, { language });

      expect(await edges(page, 1), `${language}, current`).toEqual({
        start: 0xff7868,
        end: 0x32312f,
      });
      expect(await edges(page, 2), language).toEqual({ start: 0x20201e, end: 0x20201e });
    }
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      await openExample(page, "sidebar", version, { language });
      await addLongWords(page);
      for (const room of [264, 200]) {
        await giveRoom(page, room);
        await expect(layoutOf(page)).toHaveCSS("width", `${room}px`);
        expect(await misplaced(page), `${language}, ${room}px`).toEqual([]);
      }
    }
  });

  test(`${version}: the ink has the logo for dark surfaces, whatever the appearance`, async ({
    page,
  }) => {
    await wearTheme(page, { accent: "#0f766e" });
    for (const component of ["sidebar", "top-bar"]) {
      for (const appearance of ["light", "dark"] as const) {
        await openExample(page, component, version, { appearance });
        const { x, y, width, height } = (await page
          .getByRole("link", { name: "Tansy Lane" })
          .locator("span")
          .boundingBox())!;
        const picture = await Picture.of(page, { x, y, width, height });
        // The middle of the mark's upper leaf.
        expect(picture.at(x + width / 2, y + height / 4), `${component}, ${appearance}`).toBe(
          0x5eead4,
        );
      }
    }
  });
}
