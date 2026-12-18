import type { Locator, Page } from "@playwright/test";
import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, misplaced } from "../support/layout.ts";
import { distance, renderedColours } from "../support/pixels.ts";

// From the design, not from the tokens: a token changed by mistake fails here.
const colours = {
  light: {
    "Save changes": { text: "#ffffff", rest: "#c4402f", hover: "#a13424", pressed: "#8a2a1c" },
    "Keep as draft": { text: "#20201e", rest: "#efe7dc", hover: "#e6dccd", pressed: "#dccfbd" },
    "Delete page": { text: "#ffffff", rest: "#a8203f", hover: "#8c1a34", pressed: "#741429" },
  },
  dark: {
    "Save changes": { text: "#151513", rest: "#ff7868", hover: "#ff9385", pressed: "#ffaa9e" },
    "Keep as draft": { text: "#fff9f3", rest: "#383530", hover: "#43403a", pressed: "#4e4a43" },
    "Delete page": { text: "#151513", rest: "#ff7a95", hover: "#ff97ac", pressed: "#ffb0c0" },
  },
};

test.describe("the design's colours", () => {
  test.use({ deviceScaleFactor: 4 });

  for (const version of versions) {
    for (const appearance of ["light", "dark"] as const) {
      test(`${version}, ${appearance}: at rest, on hover and while pressed`, async ({ page }) => {
        await openExample(page, "button", version, { example: "variants", appearance });

        for (const [name, { text, ...fills }] of Object.entries(colours[appearance])) {
          const button = page.getByRole("button", { name });
          for (const [state, fill] of Object.entries(fills)) {
            if (state === "hover") await button.hover();
            if (state === "pressed") await page.mouse.down();
            const seen = await renderedColours(button);
            expect(seen.fill, `${name}, ${state}`).toBe(fill);
            expect(distance(seen.text, text), `${name}, ${state}`).toBeLessThanOrEqual(2);
          }
          await page.mouse.up();
        }
      });
    }
  }
});

for (const version of versions) {
  test.describe(version, () => {
    test("is 32px, 36px or 44px high", async ({ page }) => {
      await openExample(page, "button", version, { example: "sizes" });

      for (const [name, height] of [
        ["Compact", 32],
        ["Default", 36],
        ["Comfortable", 44],
      ] as const) {
        const box = await page.getByRole("button", { name }).boundingBox();
        expect(box!.height, name).toBe(height);
      }
    });

    test("a word wider than its place goes on under itself, inside the button", async ({
      page,
    }) => {
      for (const language of languages) {
        for (const example of ["sizes", "loading", "form"]) {
          await openExample(page, "button", version, { example, language });
          await addLongWords(page);
          await giveRoom(page, 240);
          expect(await misplaced(page), `${example}, ${language}`).toEqual([]);
          for (const button of await page.getByRole("button").all()) {
            expect(await spills(button), `${example}, ${language}`).toBe(false);
          }
        }
      }
    });

    test("a form that is being sent says so, and is not sent again", async ({ page }) => {
      await openExample(page, "button", version, { example: "form" });
      const sent = await sentForms(page);
      const save = page.getByRole("button", { name: "Save changes" });
      const title = page.getByRole("textbox", { name: "Title" });

      await save.dblclick();

      await expect(page.getByRole("status")).toHaveText("Saving");
      await expect(save).toHaveAccessibleDescription("Saving");
      await expect(save).toHaveAttribute("aria-disabled", "true");
      await expect(save, "the keyboard stays where it was").toBeFocused();

      await save.click({ force: true });
      await save.press("Enter");
      await save.press("Space");
      await title.press("Enter");
      await page.waitForTimeout(300);
      expect(sent).toHaveLength(1);
    });

    test("a form sent with Enter in a field is also sent once, and says so", async ({ page }) => {
      await openExample(page, "button", version, { example: "form" });
      const sent = await sentForms(page);
      const title = page.getByRole("textbox", { name: "Title" });

      await title.press("Enter");
      await expect(page.getByRole("status")).toHaveText("Saving");
      await title.press("Enter");
      await page.waitForTimeout(300);

      expect(sent).toHaveLength(1);
    });

    test("a click on a button that is loading does not reach the app", async ({ page }) => {
      await openExample(page, "button", version, { example: "loading" });
      await page.evaluate(() => {
        document.body.addEventListener("click", ({ defaultPrevented }) => {
          if (!defaultPrevented) document.title = "Reached";
        });
      });

      await page.getByRole("button", { name: "Save changes" }).click({ force: true });

      await expect(page).not.toHaveTitle("Reached");
    });

    test("what is in progress turns, unless the person wants less motion", async ({ page }) => {
      await openExample(page, "button", version, { example: "loading" });
      const turning = () =>
        page.evaluate(() =>
          document.getAnimations().some(({ playState }) => playState === "running"),
        );

      expect(await turning()).toBe(false);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      expect(await turning()).toBe(true);
    });
  });
}

test("in HTML, an app can start and end it, and gets its button back as it was", async ({
  page,
}) => {
  await openExample(page, "button", "html");
  const button = page.getByRole("button");
  const before = await button.evaluate((element) => element.outerHTML);
  const load = (loading: boolean) =>
    button.evaluate(async (element, loading) => {
      const script = "/html/inkframe/components/button/script.js";
      const { setLoading } = (await import(script)) as {
        setLoading: (button: Element, loading: boolean, label?: string) => void;
      };
      setLoading(element, loading, "Saving");
    }, loading);

  await load(true);
  await expect(button).toHaveAccessibleDescription("Saving");
  await expect(page.getByRole("status")).toHaveText("Saving");

  await load(false);
  expect(await button.evaluate((element) => element.outerHTML)).toBe(before);
});

test("in HTML, a button that could not be pressed before it loaded cannot be after", async ({
  page,
}) => {
  await openExample(page, "button", "html");
  const button = page.getByRole("button");
  const before = await button.evaluate((element) => {
    element.setAttribute("aria-disabled", "true");
    element.setAttribute("aria-description", "Give the page a title first");
    return element.outerHTML;
  });
  const load = (loading: boolean) =>
    button.evaluate(async (element, loading) => {
      const script = "/html/inkframe/components/button/script.js";
      const { setLoading } = (await import(script)) as {
        setLoading: (button: Element, loading: boolean, label?: string) => void;
      };
      setLoading(element, loading, "Saving");
    }, loading);

  await load(true);
  await expect(button).toHaveAccessibleDescription("Saving");

  await load(false);
  expect(await button.evaluate((element) => element.outerHTML)).toBe(before);
});

test("what is read out is not seen, also where the button's styles are not loaded", async ({
  page,
}) => {
  await page.route("**/inkframe/inkframe.css", (route) =>
    route.fulfill({ contentType: "text/css", body: "" }),
  );
  await openExample(page, "button", "html", { example: "form" });
  await sentForms(page);
  await page.getByRole("button", { name: "Save changes" }).click();

  const readOut = page.getByRole("status");
  await expect(readOut).toHaveText("Saving");
  await expect(readOut).toHaveCSS("clip-path", "inset(50%)");
  expect(await readOut.boundingBox()).toMatchObject({ width: 1, height: 1 });
});

test("in HTML, a page that Back returns to can be sent again", async ({ page }) => {
  await openExample(page, "button", "html", { example: "form" });
  await sentForms(page);
  const save = page.getByRole("button", { name: "Save changes" });
  await save.click();
  await expect(save).toHaveAttribute("aria-disabled", "true");

  // As a browser says it of a page it had kept, which Playwright turns off.
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
  );

  await expect(save).not.toHaveAttribute("aria-disabled");
  await expect(save).toHaveAccessibleDescription("");
});

/** Every form that is sent from here on. The answer is empty, which leaves the page as it is. */
async function sentForms(page: Page): Promise<string[]> {
  const sent: string[] = [];
  await page.route(/[?&]title=/, (route) => {
    sent.push(route.request().url());
    return route.fulfill({ status: 204 });
  });
  return sent;
}

/** Whether its label goes past the space inside its edges. */
function spills(button: Locator): Promise<boolean> {
  return button.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const label = document.createRange();
    label.selectNodeContents(element);
    return [...label.getClientRects()].some(
      ({ left, right, top, bottom }) =>
        left < box.left + parseFloat(style.paddingLeft) - 1 ||
        right > box.right - parseFloat(style.paddingRight) + 1 ||
        top < box.top - 1 ||
        bottom > box.bottom + 1,
    );
  });
}
