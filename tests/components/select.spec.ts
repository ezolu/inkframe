import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { Picture } from "../support/pixels.ts";

/** At which side of the control its arrow is: the one where its fill has something on it. */
async function arrow(page: Page): Promise<"left" | "right" | "both" | "neither"> {
  const { x, y, width, height } = (await page.locator("select").boundingBox())!;
  const picture = await Picture.of(page);
  const end = { y: y + 4, width: 16, height: height - 8 };
  const drawn = (from: number) => picture.colours({ ...end, x: from }).contrast > 3;
  const [left, right] = [drawn(x + 12), drawn(x + width - 28)];
  if (left && right) return "both";
  if (left) return "left";
  return right ? "right" : "neither";
}

for (const version of versions) {
  test(`${version}: the arrow is at the end of the line, whichever way it runs`, async ({
    page,
  }) => {
    const show = async (language?: "ar") => {
      await openExample(page, "select", version, { language });
      // Its text would be at the other side, where the arrow must not be.
      await page.locator("select").evaluate((select) => (select.style.color = "transparent"));
    };

    await show();
    expect(await arrow(page)).toBe("right");
    await page.locator("select").evaluate((select) => (select.parentElement!.dir = "rtl"));
    expect(await arrow(page), "a part of the page that runs the other way").toBe("left");

    await show("ar");
    expect(await arrow(page)).toBe("left");
    await page.locator("select").evaluate((select) => (select.parentElement!.dir = "ltr"));
    expect(await arrow(page), "a part of the page in English").toBe("right");
  });
}
