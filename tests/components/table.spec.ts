import { expect, languages, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: amounts end on the same side as their heading, in every language`, async ({
    page,
  }) => {
    for (const language of languages) {
      await openExample(page, "table", version, { language });
      const ends = await page.locator("[data-numeric]").evaluateAll((cells) =>
        cells.map((cell) => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          const text = range.getBoundingClientRect();
          return document.documentElement.dir === "rtl" ? text.left : text.right;
        }),
      );
      expect(new Set(ends.map(Math.round)).size, language).toBe(1);
    }
  });

  test(`${version}: compact rows are 44px and default ones 56px`, async ({ page }) => {
    for (const [example, height] of [
      ["example", 56],
      ["compact", 44],
    ] as const) {
      await openExample(page, "table", version, { example });
      const row = (await page.getByRole("row").nth(1).boundingBox())!;
      expect(Math.round(row.height), example).toBe(height);
    }
  });
}
