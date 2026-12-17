import { appearances, expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced, partsIn } from "../support/layout.ts";
import { Picture } from "../support/pixels.ts";

const colours = {
  light: { page: 0xfff9f3, line: 0xe6ddd2, fill: 0xffffff },
  dark: { page: 0x20201e, line: 0x3b3936, fill: 0x262523 },
};

for (const version of versions) {
  test.describe(() => {
    test.use({ deviceScaleFactor: 4 });

    test(`${version}: it has a fine line and round corners, and no shadow`, async ({ page }) => {
      for (const appearance of appearances) {
        const { page: around, line, fill } = colours[appearance];
        await openExample(page, "card", version, { appearance });
        const card = layoutOf(page);
        const { x, y, width, height } = (await card.boundingBox())!;
        const picture = await Picture.of(page);
        const below = [-1.5, -0.5, 0.5, 4, 12].map((far) =>
          picture.at(x + width / 2, y + height + far),
        );
        expect(below, appearance).toEqual([fill, line, around, around, around]);
        await expect(card).toHaveCSS("border-radius", "22px");
      }
    });
  });

  test(`${version}: it keeps less space at its edges in a narrow place`, async ({ page }) => {
    await openExample(page, "card", version);
    for (const [room, space] of [
      [400, 24],
      [280, 16],
    ] as const) {
      await giveRoom(page, room);
      const card = (await layoutOf(page).boundingBox())!;
      const [inside] = await partsIn(layoutOf(page));
      const line = 1;
      expect(inside!.x - card.x - line, `${room}px`).toBe(space);
      expect(inside!.y - card.y - line, `${room}px`).toBe(space);
      expect(card.width, `${room}px`).toBe(room);
    }
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      await openExample(page, "card", version, { language });
      await addLongWords(page);
      await giveRoom(page, 240);
      expect(await misplaced(page), language).toEqual([]);
    }
  });
}
