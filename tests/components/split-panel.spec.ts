import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced, partsIn } from "../support/layout.ts";

for (const version of versions) {
  test(`${version}: its panes are side by side where there is room, the first one at the start`, async ({
    page,
  }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "split-panel", version, { language });
      for (const room of [641, 1000]) {
        await giveRoom(page, room);
        const [first, second] = await partsIn(layoutOf(page));
        const half = (room - 16) / 2;
        expect(first!.width, `${room}px`).toBeCloseTo(half, 1);
        expect(second!.width, `${room}px`).toBeCloseTo(half, 1);
        expect([second!.y, second!.height]).toEqual([first!.y, first!.height]);
        expect(first!.x < second!.x, language).toBe(language === "en");
      }
    }
  });

  test(`${version}: its panes are under each other in a narrow column of a wide screen`, async ({
    page,
  }) => {
    for (const example of ["example", "uneven"]) {
      await openExample(page, "split-panel", version, { example });
      const space = example === "example" ? 16 : 32;
      for (const room of [639, 300]) {
        await giveRoom(page, room);
        const [first, second] = await partsIn(layoutOf(page));
        expect([first!.width, second!.width], `${room}px`).toEqual([room, room]);
        expect(second!.y - first!.y - first!.height).toBeCloseTo(space, 1);
      }
    }
  });

  test(`${version}: one pane can be twice as wide as the other`, async ({ page }) => {
    await openExample(page, "split-panel", version, { example: "uneven" });
    const panel = layoutOf(page);
    for (const room of [641, 932]) {
      await giveRoom(page, room);
      await panel.evaluate((element) => element.setAttribute("data-wider", "end"));
      const [text, form] = await partsIn(panel);
      expect(text!.width).toBeCloseTo((room - 32) / 3, 1);
      expect(form!.width).toBeCloseTo(((room - 32) * 2) / 3, 1);
      await panel.evaluate((element) => element.setAttribute("data-wider", "start"));
      expect((await partsIn(panel))[0]!.width).toBeCloseTo(form!.width, 1);
    }
  });

  test(`${version}: a pane without another has all the room`, async ({ page }) => {
    await openExample(page, "split-panel", version);
    await layoutOf(page).evaluate((element) => element.lastElementChild!.remove());
    await giveRoom(page, 900);
    expect((await partsIn(layoutOf(page)))[0]!.width).toBe(900);
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      for (const example of ["example", "uneven"]) {
        await openExample(page, "split-panel", version, { example, language });
        await addLongWords(page);
        for (const room of [260, 660]) {
          await giveRoom(page, room);
          expect(await misplaced(page), `${example}, ${language}, ${room}px`).toEqual([]);
        }
      }
    }
  });
}
