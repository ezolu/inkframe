import { expect, languages, openExample, sizes, test, versions } from "../support/example.ts";
import { addLongWords, misplaced } from "../support/layout.ts";
import { Picture } from "../support/pixels.ts";

const ink = 0x20201e;
const paper = 0xfff9f3;

for (const version of versions) {
  test(`${version}: on a desktop the form is on a rounded sheet, at the middle of the ink`, async ({
    page,
  }) => {
    for (const language of languages) {
      for (const width of [768, 1280]) {
        await openExample(page, "auth-layout", version, { width, language });
        const sheet = (await page.getByRole("main").boundingBox())!;
        expect(sheet.width).toBe(440);
        expect(sheet.x * 2 + sheet.width).toBe(width);
        await expect(page.getByRole("main")).toHaveCSS("border-radius", "24px");

        const picture = await Picture.of(page);
        expect(picture.at(sheet.x + 2, sheet.y + 2), "a corner").toBe(ink);
        expect(picture.at(sheet.x + 2, sheet.y + sheet.height / 2)).toBe(paper);
        expect(picture.at(sheet.x + 220, sheet.y + sheet.height + 4), "under it").toBe(ink);
      }
    }
  });

  test(`${version}: on a phone the sheet goes to the edges and to the end of the screen`, async ({
    page,
  }) => {
    for (const width of [320, 390, 767]) {
      await openExample(page, "auth-layout", version, { width, size: "phone" });
      await page.setViewportSize({ width, height: 1000 });
      const bar = (await page.getByRole("banner").boundingBox())!;
      expect(await page.getByRole("main").boundingBox()).toEqual({
        x: 0,
        y: bar.height,
        width,
        height: 1000 - bar.height,
      });
      expect((await Picture.of(page)).at(2, bar.height + 2)).toBe(ink);
      // The form is never wider than on a desktop.
      const form = (await page.locator("form").boundingBox())!;
      expect(form.width).toBe(Math.min(width - 32, 376));
      expect(form.x * 2 + form.width).toBe(width);
    }
  });

  test(`${version}: the sheet grows down, so nothing above an error moves`, async ({ page }) => {
    for (const size of ["phone", "desktop"] as const) {
      await openExample(page, "auth-layout", version, { size });
      await page.setViewportSize(sizes[size]);
      const heading = page.getByRole("heading", { level: 1 });
      const before = await heading.boundingBox();
      await page.getByRole("button", { name: "Sign in" }).click();
      await expect(page.getByRole("alert")).toHaveCount(2);
      expect(await heading.boundingBox()).toEqual(before);
    }
  });

  test(`${version}: the longest word stays on the sheet`, async ({ page }) => {
    for (const width of [320, 1280]) {
      await openExample(page, "auth-layout", version, { width });
      await addLongWords(page);
      expect(await misplaced(page)).toEqual([]);
    }
  });

  test(`${version}: a long name leaves the button beside it its whole word`, async ({ page }) => {
    for (const language of languages) {
      const view = { example: "onboarding", width: 320, language, long: true };
      await openExample(page, "auth-layout", version, view);
      const button = page.getByRole("banner").getByRole("button");
      expect((await button.boundingBox())!.height, language).toBe(36);
    }
  });
}
