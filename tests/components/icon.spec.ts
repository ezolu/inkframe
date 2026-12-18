import type { Page } from "@playwright/test";
import { appearances, expect, openExample, test, versions } from "../support/example.ts";
import { distance, Picture } from "../support/pixels.ts";

test.use({ deviceScaleFactor: 4 });

const cells = 24;

/** Which cells of a grid over the icon have ink in them, row by row. */
async function drawing(page: Page): Promise<boolean[][]> {
  const box = (await iconOf(page).boundingBox())!;
  // A picture starts at a whole pixel, and an icon in a line of text may not.
  const picture = await Picture.of(page);
  const { fill } = picture.colours(box);
  const middles = Array.from({ length: cells }, (_, at) => (at + 0.5) / cells);
  return middles.map((down) =>
    middles.map((across) => {
      const dot = picture.at(box.x + across * box.width, box.y + down * box.height);
      return distance(dot, fill) > 100;
    }),
  );
}

const turned = (icon: boolean[][]) => icon.map((row) => row.toReversed());

/** The share of the ink of one that is nowhere near any of the other: a line may be drawn a dot aside. */
function difference(one: boolean[][], other: boolean[][]): number {
  const near = [-1, 0, 1];
  const missing = (row: number, column: number) =>
    !near.some((down) => near.some((across) => other[row + down]?.[column + across]));
  const ink = one.flatMap((row, down) =>
    row.flatMap((has, across) => (has ? [[down, across]] : [])),
  );
  return ink.filter(([down, across]) => missing(down!, across!)).length / ink.length;
}

const iconOf = (page: Page) => page.locator("svg").first();

for (const version of versions) {
  test(`${version} an arrow points along the line, whichever way it runs`, async ({ page }) => {
    await openExample(page, "icon", version);
    const usual = await drawing(page);
    expect(difference(usual, turned(usual))).toBeGreaterThan(0.1);

    for (const language of ["ar", "ur"] as const) {
      await openExample(page, "icon", version, { language });
      expect(difference(usual, turned(await drawing(page))), language).toBeLessThan(0.06);
    }

    // A part of the page in English.
    await page.getByRole("button").evaluate((button) => button.setAttribute("dir", "ltr"));
    expect(difference(usual, await drawing(page))).toBeLessThan(0.06);
  });

  test(`${version} an icon without a direction stays as it is`, async ({ page }) => {
    await openExample(page, "icon", version, { example: "sizes" });
    const usual = await drawing(page);
    expect(difference(usual, turned(usual))).toBeGreaterThan(0.1);

    await openExample(page, "icon", version, { example: "sizes", language: "ar" });
    expect(difference(usual, await drawing(page))).toBeLessThan(0.06);
  });

  test(`${version} an icon has the colour of the text around it`, async ({ page }) => {
    const text = {
      example: { light: "#ffffff", dark: "#151513" },
      named: { light: "#20201e", dark: "#fff9f3" },
    };
    for (const appearance of appearances) {
      for (const example of ["example", "named"] as const) {
        await openExample(page, "icon", version, { example, appearance });
        const box = (await iconOf(page).boundingBox())!;
        const { text: colour } = (await Picture.of(page, box)).colours(box);
        expect(distance(colour, text[example][appearance]), `${example}, ${colour}`).toBeLessThan(
          3,
        );
      }
    }
  });

  test(`${version} icons are 14px, 16px and 20px`, async ({ page }) => {
    await openExample(page, "icon", version, { example: "sizes" });
    const boxes = await Promise.all(
      (await page.locator("svg").all()).map((icon) => icon.boundingBox()),
    );
    expect(boxes.map((box) => [box?.width, box?.height])).toEqual([
      [14, 14],
      [16, 16],
      [20, 20],
    ]);
  });
}

test("an app has only the icons it uses", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.endsWith(".js")) scripts.push(response.text());
  });
  await openExample(page, "icon", "react");
  const script = (await Promise.all(scripts)).join("\n");

  const arrowRight = "m12 5 7 7-7 7";
  const anchor = "M12 6v16";
  expect(script).toContain(arrowRight);
  expect(script).not.toContain(anchor);
});
