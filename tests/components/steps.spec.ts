import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: the guide marks only the step in progress`, async ({ page }) => {
    await openExample(page, "steps", version);
    const current = page.locator("[aria-current]");
    await expect(current).toHaveAttribute("aria-current", "step");
    await expect(current).toContainText("Sow the seeds");
    await openExample(page, "steps", version, { example: "complete" });
    await expect(current).toHaveCount(0);
  });
  test(`${version}: a narrow track follows the reading direction`, async ({ page }) => {
    // The same sequence must run across the row in either direction.
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "steps", version, {
        example: "track",
        language,
        width: 320,
        long: true,
      });
      await expect(page.locator("[aria-current]")).toHaveAttribute("aria-current", "step");
      const items = page.getByRole("listitem");
      const boxes = await items.evaluateAll((rows) =>
        rows.map((row) => row.getBoundingClientRect()),
      );
      const [first, second, last] = boxes;
      expect(first!.y).toBe(last!.y);
      const direction = language === "en" ? 1 : -1;
      expect(direction * (second!.x - first!.x)).toBeGreaterThan(0);
      expect(direction * (last!.x - second!.x)).toBeGreaterThan(0);
    }
  });
}
