import type { Page } from "@playwright/test";
import { expect, openExample, settled, sizes, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, misplaced } from "../support/layout.ts";
import { distance, Picture } from "../support/pixels.ts";
import { wearTheme } from "../support/theme.ts";

async function place(page: Page, name: string): Promise<{ x: number; y: number }> {
  const { x, y, width, height } = (await page
    .getByRole("link", { name, exact: true })
    .or(page.getByRole("button", { name, exact: true }))
    .boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
}

for (const version of versions) {
  test(`${version}: the sections are beside the name where there is room, and under it where not`, async ({
    page,
  }) => {
    await openExample(page, "top-navigation", version);
    const onOneLine = async () => {
      const [start, beds, members, end] = [
        await place(page, "Tansy Lane"),
        await place(page, "Beds"),
        await place(page, "Members"),
        await place(page, "Your account"),
      ];
      expect(end.y).toBeCloseTo(start.y, 0);
      expect(members.y).toBeCloseTo(beds.y, 0);
      return Math.abs(beds.y - start.y) < 1;
    };
    expect(await onOneLine()).toBe(true);

    // A narrow part of an app's own layout, on the same wide screen.
    await giveRoom(page, 390);
    expect(await onOneLine()).toBe(false);
  });

  test(`${version}: a long name leaves room beside it for what is at the end`, async ({ page }) => {
    await openExample(page, "top-navigation", version, { size: "phone", long: true });
    const name = (await page.getByRole("link").first().boundingBox())!;
    const end = (await page.getByRole("button").boundingBox())!;
    expect(end.x).toBeGreaterThanOrEqual(name.x + name.width);
    expect(end.y).toBeLessThan(name.y + name.height);
  });

  test(`${version}: every section is in sight on a phone, however many there are`, async ({
    page,
  }) => {
    for (const language of ["en", "ar"] as const) {
      const view = { example: "many", size: "phone", language, long: true } as const;
      await openExample(page, "top-navigation", version, view);
      await page.setViewportSize(sizes.phone);
      const links = page.getByRole("navigation").getByRole("link");
      await expect(links).toHaveCount(8);
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
    }

    await openExample(page, "top-navigation", version, { example: "many", size: "phone" });
    await addLongWords(page);
    expect(await misplaced(page)).toEqual([]);
  });

  test(`${version}: the sections follow the direction of the line`, async ({ page }) => {
    for (const [language, way] of [
      ["en", 1],
      ["ar", -1],
      ["ur", -1],
    ] as const) {
      await openExample(page, "top-navigation", version, { language });
      const xs = await page
        .locator("header")
        .evaluate((header) =>
          [...header.querySelectorAll("a, button")].map((one) => one.getBoundingClientRect().x),
        );
      expect(xs, language).toEqual(xs.toSorted((one, other) => (one - other) * way));
    }
  });

  test(`${version}: on ink the logo is the one for dark surfaces, also in Light`, async ({
    page,
  }) => {
    await wearTheme(page, {});
    const colour = async (component: string) => {
      await openExample(page, component, version);
      await settled(page);
      const logo = (await page
        .getByRole("link", { name: "Tansy Lane" })
        .locator("span")
        .boundingBox())!;
      return (await Picture.of(page)).colours(logo).text;
    };
    expect(distance(await colour("top-navigation"), await colour("app-name"))).toBeGreaterThan(30);
  });

  test(`${version}: a quiet button is as the ink around it, on every navigation that has one`, async ({
    page,
  }) => {
    for (const [component, name] of [
      ["top-navigation", "Your account"],
      ["top-bar", "Search"],
      ["sidebar", "Sign out"],
    ] as const) {
      for (const [appearance, rest, hover] of [
        ["light", "rgb(32, 32, 30)", "rgb(50, 49, 47)"],
        ["dark", "rgb(21, 21, 19)", "rgb(37, 36, 34)"],
      ] as const) {
        await openExample(page, component, version, { appearance });
        const button = page.getByRole("button", { name });
        await expect(button, `${component}, ${appearance}`).toHaveCSS("background-color", rest);
        await button.hover();
        await expect(button, `${component}, ${appearance}`).toHaveCSS("background-color", hover);
      }
    }
  });
}
