import type { Locator, Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { Picture } from "../support/pixels.ts";

/** The sides at which the corners of a button are cut off, so that the page shows there. */
async function roundSides(page: Page, button: Locator): Promise<string> {
  const { x, y, width, height } = (await button.boundingBox())!;
  const picture = await Picture.of(page);
  const middle = picture.at(x + width / 2, y + 3);
  const cut = (across: number) =>
    [y + 2, y + height - 2].every((down) => picture.at(across, down) !== middle);
  return [cut(x + 2) && "left", cut(x + width - 2) && "right"].filter(Boolean).join(" and ");
}

for (const version of versions) {
  test(`${version}: the first button starts the line, and only the ends are round`, async ({
    page,
  }) => {
    const buttons = page.getByRole("button");
    const left = (at: number) => buttons.nth(at).evaluate((one) => one.getBoundingClientRect().x);
    const check = async (direction: "ltr" | "rtl", where: string) => {
      const places = [await left(0), await left(1), await left(2)];
      const ordered = places.toSorted((one, other) =>
        direction === "ltr" ? one - other : other - one,
      );
      expect(places, where).toEqual(ordered);
      const [start, end] = direction === "ltr" ? ["left", "right"] : ["right", "left"];
      expect(await roundSides(page, buttons.nth(0)), `${where}, the first`).toBe(start);
      expect(await roundSides(page, buttons.nth(1)), `${where}, the middle`).toBe("");
      expect(await roundSides(page, buttons.nth(2)), `${where}, the last`).toBe(end);
    };

    await openExample(page, "button-group", version);
    await check("ltr", "in English");
    await page.getByRole("group").evaluate((group) => (group.parentElement!.dir = "rtl"));
    await check("rtl", "a part of the page that runs the other way");

    await openExample(page, "button-group", version, { language: "ar" });
    await check("rtl", "in Arabic");
  });
}
