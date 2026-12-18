import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced, partsIn } from "../support/layout.ts";
import type { Area } from "../support/pixels.ts";

const between = (parts: Area[]) =>
  parts.slice(1).map((part, at) => Math.round(part.y - parts[at]!.y - parts[at]!.height));

for (const version of versions) {
  test(`${version}: the space between parts is all there is`, async ({ page }) => {
    await openExample(page, "stack", version);
    const stack = layoutOf(page);
    expect(between(await partsIn(stack))).toEqual([16, 16]);

    const steps = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48 };
    for (const [gap, space] of Object.entries(steps)) {
      await stack.evaluate((element, value) => element.setAttribute("data-gap", value), gap);
      expect(between(await partsIn(stack)), `gap ${gap}`).toEqual([space, space]);
    }
  });

  test(`${version}: a row goes on under itself when its place is narrow`, async ({ page }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "stack", version, { example: "row", language });
      await giveRoom(page, 600);
      const [title, action] = await partsIn(layoutOf(page));
      const ends = [title!.x, action!.x + action!.width].map(Math.round);
      if (language === "en") expect(ends).toEqual([24, 624]);
      else expect(title!.x, "the title is first, so at the right").toBeGreaterThan(action!.x);
      expect(title!.y + title!.height / 2).toBeCloseTo(action!.y + action!.height / 2, 0);

      await giveRoom(page, 140);
      expect(between(await partsIn(layoutOf(page))), language).toEqual([16]);
    }
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      for (const example of ["example", "row"]) {
        for (const align of ["stretch", "start"]) {
          await openExample(page, "stack", version, { example, language });
          await layoutOf(page).evaluate((el, to) => el.setAttribute("data-align", to), align);
          await addLongWords(page);
          await giveRoom(page, 280);
          expect(await misplaced(page), `${example}, ${language}, ${align}`).toEqual([]);
        }
      }
    }
  });
}
