import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { giveRoom } from "../support/layout.ts";

/** The links a person sees, from the left of the screen to its right. */
const fromLeft = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("nav a")]
      .filter((link) => link.checkVisibility())
      .map((link) => ({
        at: link.getBoundingClientRect().x,
        name: link.getAttribute("aria-label") ?? link.textContent!.trim(),
      }))
      .toSorted((one, other) => one.at - other.at)
      .map(({ name }) => name),
  );

const wide = ["Previous", "Page 1", "Page 5", "Page 6 of 12", "Page 7", "Page 12", "Next"];
const narrow = ["Previous", "Page 6 of 12", "Next"];

for (const version of versions) {
  test(`${version}: it has numbers where there is room for them`, async ({ page }) => {
    await openExample(page, "pagination", version);
    expect(await fromLeft(page)).toEqual(wide);

    // A narrow column of an app's own layout, on the same wide screen.
    await giveRoom(page, 300);
    expect(await fromLeft(page)).toEqual(narrow);

    await openExample(page, "pagination", version, { size: "phone" });
    expect(await fromLeft(page)).toEqual(narrow);
  });

  test(`${version}: it runs the other way where the line does`, async ({ page }) => {
    await openExample(page, "pagination", version);
    await page.getByRole("navigation").evaluate((nav) => (nav.parentElement!.dir = "rtl"));
    expect(await fromLeft(page)).toEqual(wide.toReversed());

    await giveRoom(page, 300);
    expect(await fromLeft(page)).toEqual(narrow.toReversed());
  });

  test(`${version}: on a phone the next page is in its place on the first page too`, async ({
    page,
  }) => {
    const end = async (example: string) => {
      await openExample(page, "pagination", version, { example, size: "phone" });
      const { x, width } = (await page.getByRole("link", { name: "Next" }).boundingBox())!;
      return x + width;
    };
    expect(await end("first")).toBe(await end("example"));
  });

  test(`${version}: the page that is open is marked`, async ({ page }) => {
    await openExample(page, "pagination", version);
    const open = page.getByRole("link", { name: "Page 6 of 12" });
    await expect(open).toHaveAttribute("aria-current", "page");
    await expect(page.locator("[aria-current]")).toHaveCount(1);
  });
}
