import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { Picture } from "../support/pixels.ts";

test.use({ deviceScaleFactor: 4 });

/**
 * Which way the first sign between two pages points: to the side on which the
 * middle of its height has its ink.
 */
async function points(page: Page): Promise<"left" | "right"> {
  const links = page.getByRole("link");
  const [one, next] = [(await links.nth(0).boundingBox())!, (await links.nth(1).boundingBox())!];
  const start = Math.min(one.x + one.width, next.x + next.width) + 1;
  const end = Math.max(one.x, next.x) - 1;
  const picture = await Picture.of(page);
  const { fill } = picture.colours({ ...one, x: start, width: end - start });
  const ink: { x: number; y: number }[] = [];
  picture.eachDot({ x: start, y: one.y, width: end - start, height: one.height }, (dot, x, y) => {
    if (Math.abs((dot & 255) - parseInt(fill.slice(5), 16)) > 80) ink.push({ x, y });
  });
  const ys = ink.map(({ y }) => y);
  const middle = (Math.min(...ys) + Math.max(...ys)) / 2;
  const average = (dots: { x: number }[]) => dots.reduce((sum, { x }) => sum + x, 0) / dots.length;
  const tip = average(ink.filter(({ y }) => Math.abs(y - middle) < 0.5));
  return tip > average(ink) ? "right" : "left";
}

for (const version of versions) {
  test(`${version}: the pages and the signs between them follow the direction of the line`, async ({
    page,
  }) => {
    const left = (at: number) =>
      page
        .getByRole("link")
        .nth(at)
        .evaluate((link) => link.getBoundingClientRect().x);

    await openExample(page, "breadcrumbs", version);
    expect(await left(0)).toBeLessThan(await left(1));
    expect(await points(page)).toBe("right");

    for (const language of ["ar", "ur"] as const) {
      await openExample(page, "breadcrumbs", version, { language });
      expect(await left(0), language).toBeGreaterThan(await left(1));
      expect(await points(page), language).toBe("left");
    }

    // A part of the page in English.
    await page.getByRole("navigation").evaluate((nav) => (nav.parentElement!.dir = "ltr"));
    expect(await points(page)).toBe("right");
  });

  test(`${version}: the page that is open is marked`, async ({ page }) => {
    await openExample(page, "breadcrumbs", version);
    await expect(page.locator("[aria-current]")).toHaveText("Harvest");
    await expect(page.locator("[aria-current]")).toHaveAttribute("aria-current", "page");
  });
}
