import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: only the row with the current title link is marked in nested lists`, async ({
    page,
  }) => {
    await openExample(page, "list", version, { example: "current" });
    const child = page.getByRole("list").first();
    const parent = page.getByRole("listitem").filter({ hasText: "Amina Yusuf" });
    const before = await parent.evaluate((row) => getComputedStyle(row).backgroundColor);
    await parent.evaluate((row, list) => row.append(list), await child.elementHandle());
    await expect(parent).toHaveCSS("background-color", before);
  });
}
