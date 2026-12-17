import { appearances, expect, openExample, test, versions } from "../support/example.ts";
import { layoutOf, partsIn } from "../support/layout.ts";
import { Picture } from "../support/pixels.ts";

const colours = { light: 0xe6ddd2, dark: 0x3b3936 };

for (const version of versions) {
  test(`${version}: it is a line of 1px, across its place or as tall as its row`, async ({
    page,
  }) => {
    for (const appearance of appearances) {
      await openExample(page, "divider", version, { appearance });
      const [, across] = await partsIn(layoutOf(page));
      expect([across!.width, across!.height]).toEqual([400, 1]);
      const picture = await Picture.of(page);
      expect(picture.at(across!.x + 200, across!.y + 0.5)).toBe(colours[appearance]);

      await openExample(page, "divider", version, { example: "vertical", appearance });
      const [before, down, after] = await partsIn(layoutOf(page));
      expect([down!.width, down!.height]).toEqual([1, 20]);
      expect(down!.x - before!.x - before!.width).toBeCloseTo(12, 0);
      expect(after!.x - down!.x - 1).toBeCloseTo(12, 0);
    }
  });
}
