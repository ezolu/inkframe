import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: the current page keeps its name and place on a wrapped row`, async ({
    page,
  }) => {
    // Check the second row in both reading directions.
    for (const [language, name] of [
      ["en", "Gardeners"],
      ["ar", "البستانيون"],
    ] as const) {
      await openExample(page, "page-navigation", version, { width: 320, language });
      const links = page.getByRole("navigation").getByRole("link");
      const current = links.and(page.locator('[aria-current="page"]'));
      await expect(current).toHaveAccessibleName(name);
      expect((await current.boundingBox())!.y).toBeGreaterThan(
        (await links.first().boundingBox())!.y,
      );
    }
  });
}
