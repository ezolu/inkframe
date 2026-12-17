import { expect, exampleUrl, test, versions } from "../support/example.ts";
import { distance, renderedColours } from "../support/pixels.ts";

for (const version of versions) {
  test.describe(version, () => {
    test.beforeEach(({ page }) => page.goto(exampleUrl("button", version)));

    test("has a name, and answers Enter, Space and a press", async ({ page }) => {
      const button = page.getByRole("button", { name: "Save changes", exact: true });
      await button.evaluate((element) => {
        element.addEventListener("click", () => {
          element.dataset.presses = String(Number(element.dataset.presses ?? 0) + 1);
        });
      });

      await button.press("Enter");
      await expect(button).toHaveAttribute("data-presses", "1");
      await button.press("Space");
      await expect(button).toHaveAttribute("data-presses", "2");
      await button.click();
      await expect(button).toHaveAttribute("data-presses", "3");
    });

    test("is reached with Tab, and then has an outline", async ({ page, browserName }) => {
      const button = page.getByRole("button");
      await expect(button).toHaveCSS("outline-style", "none");

      // Safari takes Tab to buttons only with Option, unless a setting is changed.
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");

      await expect(button).toBeFocused();
      await expect(button).toHaveCSS("outline-style", "solid");
    });

    test("is hit within 44px, though it is 36px tall", async ({ page }) => {
      const button = page.getByRole("button");
      const box = (await button.boundingBox())!;
      const hit = (y: number) =>
        button.evaluate((element, at) => element.contains(document.elementFromPoint(at.x, at.y)), {
          x: box.x + box.width / 2,
          y,
        });

      expect(box.height).toBe(36);
      expect([await hit(box.y - 3), await hit(box.y + box.height + 3)]).toEqual([true, true]);
      expect(await hit(box.y - 6)).toBe(false);
    });
  });
}

// From the design, not from the tokens: a token changed by mistake fails here.
const colours = {
  light: {
    rest: { fill: "#c4402f", text: "#ffffff" },
    hover: { fill: "#a13424", text: "#ffffff" },
  },
  dark: {
    rest: { fill: "#ff7868", text: "#151513" },
    hover: { fill: "#ff9385", text: "#151513" },
  },
};

test.describe("rendered colours", () => {
  test.use({ deviceScaleFactor: 4 });

  for (const version of versions) {
    for (const appearance of ["light", "dark"] as const) {
      test(`${version}, ${appearance}: the label is clear at rest and on hover`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: appearance });
        await page.goto(exampleUrl("button", version));
        const button = page.getByRole("button");
        const expected = colours[appearance];

        for (const state of ["rest", "hover"] as const) {
          if (state === "hover") await button.hover();
          const { fill, text, contrast } = await renderedColours(button);
          expect(fill, state).toBe(expected[state].fill);
          expect(distance(text, expected[state].text), state).toBeLessThanOrEqual(2);
          expect(contrast, state).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }
});

test("both versions are the same size, with the same text", async ({ page }) => {
  const looks = [];
  for (const version of versions) {
    await page.goto(exampleUrl("button", version));
    const button = page.getByRole("button");
    const box = (await button.boundingBox())!;
    const style = await button.evaluate((element) => {
      const { font, letterSpacing, borderRadius, cursor } = getComputedStyle(element);
      return { font, letterSpacing, borderRadius, cursor };
    });
    looks.push({ width: box.width, height: box.height, ...style });
  }

  expect(looks[1]).toEqual(looks[0]);
});
