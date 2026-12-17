import type { Locator } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

/** Where some words of an element are on the screen, from its first letter to its last. */
const place = (element: Locator, words = "") =>
  element.evaluate((element, words) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    if (words) {
      const text = element.firstChild!;
      const start = text.nodeValue!.indexOf(words);
      range.setStart(text, start);
      range.setEnd(text, start + words.length);
    }
    const { left, right } = range.getBoundingClientRect();
    return { left, right };
  }, words);

for (const version of versions) {
  test(`${version}: a heading starts where its language does`, async ({ page }) => {
    const heading = page.getByRole("heading");

    await openExample(page, "heading", version, { language: "en" });
    expect((await place(heading)).left).toBeCloseTo(24, 0);

    for (const language of ["ar", "ur"] as const) {
      await openExample(page, "heading", version, { language });
      expect((await place(heading)).right).toBeCloseTo(1280 - 24, 0);
    }
  });

  test(`${version}: headings are set close in English alone, since Arabic letters are joined`, async ({
    page,
  }) => {
    for (const [language, spacing, line] of [
      ["en", "-0.84px", "34px"],
      ["ar", "normal", "42px"],
      ["ur", "normal", "42px"],
    ] as const) {
      await openExample(page, "heading", version, { language });
      await expect(page.getByRole("heading")).toHaveCSS("letter-spacing", spacing);
      await expect(page.getByRole("heading")).toHaveCSS("line-height", line);
    }
  });

  test(`${version}: a phone number keeps its order in a right-to-left page`, async ({ page }) => {
    for (const language of ["ar", "ur"] as const) {
      await openExample(page, "text", version, { example: "left-to-right", language });

      const number = page.locator("bdi");
      const country = await place(number, "+44");
      expect(country.right).toBeLessThan((await place(number, "0018")).left);
      // The sentence itself runs the other way: the number comes after its words.
      const sentence = await place(page.getByRole("paragraph"));
      expect(sentence.right).toBeCloseTo(1280 - 24, 0);
      // To a few pixels: Safari rounds the edges of words.
      expect(country.left).toBeCloseTo(sentence.left, -1);
    }
  });

  test(`${version}: one field has its own direction, and its label the page's`, async ({
    page,
  }) => {
    await openExample(page, "field", version, { example: "left-to-right", language: "ar" });

    await expect(page.getByRole("textbox")).toHaveCSS("direction", "ltr");
    expect((await place(page.locator("label"))).right).toBeCloseTo(1280 - 24, 0);
  });
}
