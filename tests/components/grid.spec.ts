import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced, partsIn } from "../support/layout.ts";

for (const version of versions) {
  test(`${version}: it has as many columns as its place has room for`, async ({ page }) => {
    await openExample(page, "grid", version);
    const grid = layoutOf(page);
    const columns = { 1200: 4, 752: 3, 751: 2, 496: 2, 495: 1, 200: 1 };
    for (const [room, expected] of Object.entries(columns)) {
      await giveRoom(page, Number(room));
      const parts = await partsIn(grid);
      const line = parts.filter(({ y }) => y === parts[0]!.y);
      expect(line.length, `${room}px`).toBe(expected);
      // They share the whole width, with 16px between them.
      const shared = (Number(room) - 16 * (expected - 1)) / expected;
      for (const { width } of line) expect(width, `${room}px`).toBeCloseTo(shared, 0);
    }

    await giveRoom(page, 700);
    const least = { narrow: 4, wide: 2 };
    for (const [size, expected] of Object.entries(least)) {
      await grid.evaluate((element, value) => element.setAttribute("data-size", value), size);
      const parts = await partsIn(grid);
      expect(parts.filter(({ y }) => y === parts[0]!.y).length, size).toBe(expected);
    }
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      await openExample(page, "grid", version, { language });
      await addLongWords(page);
      for (const room of [180, 520]) {
        await giveRoom(page, room);
        expect(await misplaced(page), `${language}, ${room}px`).toEqual([]);
      }
    }
  });
}
