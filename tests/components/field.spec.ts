import type { Locator, Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { Picture } from "../support/pixels.ts";

const field = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const name = (page: Page) => field(page, "Full name");
const email = (page: Page) => field(page, "Email address");
const submit = (page: Page) => page.getByRole("button", { name: "Continue" }).click();

const help = "We send your receipts here";
const noName = "Enter your full name";
const noEmail = "Enter your email address";
const halfEmail = "Enter a full email address, such as sofia@example.com";

for (const version of versions) {
  test.describe(version, () => {
    test("a form sent too early says what is wrong, and goes to the first of it", async ({
      page,
    }) => {
      await openExample(page, "field", version, { example: "form" });
      await expect(email(page)).toHaveAccessibleDescription(help);
      await expect(page.getByRole("alert")).toHaveCount(0);

      await submit(page);

      await expect(page.getByRole("alert")).toHaveText([noName, noEmail]);
      await expect(name(page)).toBeFocused();
      await expect(name(page)).toHaveAttribute("aria-invalid", "true");
      await expect(name(page)).toHaveAccessibleDescription(noName);
      await expect(email(page)).toHaveAttribute("aria-invalid", "true");
      await expect(email(page)).toHaveAccessibleDescription(`${help} ${noEmail}`);
    });

    test("a correction takes away the message, the link to it and the invalid state", async ({
      page,
    }) => {
      await openExample(page, "field", version, { example: "form" });
      await submit(page);

      await name(page).pressSequentially("Sofia Marin");
      await email(page).pressSequentially("sofia@example.com");
      await email(page).blur();

      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(name(page)).not.toHaveAttribute("aria-invalid");
      await expect(name(page)).not.toHaveAttribute("aria-describedby");
      await expect(email(page)).not.toHaveAttribute("aria-invalid");
      await expect(email(page)).toHaveAccessibleDescription(help);

      const sent = /[?&]email=sofia%40example\.com/;
      await page.route(sent, (route) => route.fulfill({ body: "Thank you" }));
      await submit(page);
      await expect(page).toHaveURL(sent);
    });

    test("the value the form goes back to is selected, so typing replaces it", async ({ page }) => {
      await openExample(page, "field", version, { example: "form" });
      await name(page).fill("Sofia Marin");
      await email(page).fill("sofia@");
      await email(page).press("Enter");
      await expect(email(page)).toBeFocused();

      await page.keyboard.type("marin@example.com");

      await expect(email(page)).toHaveValue("marin@example.com");
    });

    test("nothing is called wrong while it is being typed, only after", async ({ page }) => {
      await openExample(page, "field", version, { example: "form" });

      await email(page).pressSequentially("sofia@");
      await expect(page.getByRole("alert")).toHaveCount(0);
      await email(page).blur();
      await expect(page.getByRole("alert")).toHaveText([halfEmail]);

      await email(page).pressSequentially("e");
      await expect(page.getByRole("alert")).toHaveCount(0);
    });

    test("a click on the button is not lost when leaving the field shows an error", async ({
      page,
    }) => {
      await openExample(page, "field", version, { example: "form" });
      await name(page).pressSequentially("Sofia Marin");
      await email(page).pressSequentially("sofia@");

      await submit(page);

      await expect(page.getByRole("alert")).toHaveText([halfEmail]);
      await expect(email(page)).toBeFocused();
    });

    test("an error waits for a press that lasts, also when it ends elsewhere", async ({ page }) => {
      await openExample(page, "field", version, { example: "form" });
      const button = page.getByRole("button", { name: "Continue" });
      await email(page).pressSequentially("sofia@");
      const { y } = (await button.boundingBox())!;

      await button.hover();
      await page.mouse.down();
      await page.evaluate(() => new Promise((done) => setTimeout(done, 200)));
      expect((await button.boundingBox())!.y).toBe(y);
      await page.mouse.move(5, 5);
      await page.mouse.up();

      await expect(page.getByRole("alert")).toHaveText([halfEmail]);
    });

    test("a field that a person only passes through is not called wrong", async ({ page }) => {
      await openExample(page, "field", version, { example: "form" });

      await name(page).focus();
      await email(page).focus();
      await name(page).focus();

      await expect(page.getByRole("alert")).toHaveCount(0);
    });

    test("an error that came with the page is linked, and goes when it is corrected", async ({
      page,
    }) => {
      await openExample(page, "field", version, { example: "invalid" });
      await expect(email(page)).toHaveAccessibleDescription(`${help} ${halfEmail}`);

      await email(page).fill("sofia@example.com");

      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(email(page)).not.toHaveAttribute("aria-invalid");
      await expect(email(page)).toHaveAccessibleDescription(help);
    });
  });
}

test("html: an error that came with the page without an id is linked all the same", async ({
  page,
}) => {
  await openExample(page, "field", "html", { example: "invalid" });
  await page.getByRole("alert").evaluate((error) => error.removeAttribute("id"));
  await email(page).evaluate((control, words) => {
    control.removeAttribute("aria-invalid");
    control.removeAttribute("aria-describedby");
    control.dataset.typeMismatch = words;
  }, halfEmail);

  await email(page).pressSequentially("e");
  await email(page).blur();

  await expect(email(page)).toHaveAttribute("aria-invalid", "true");
  await expect(email(page)).toHaveAccessibleDescription(halfEmail);
});

test.describe("with a finger", () => {
  test.use({ hasTouch: true });

  for (const version of versions) {
    test(`${version}: a tap on the button is not lost either`, async ({ page }) => {
      await openExample(page, "field", version, { example: "form" });
      await name(page).pressSequentially("Sofia Marin");
      await email(page).pressSequentially("sofia@");

      await page.getByRole("button", { name: "Continue" }).tap();

      await expect(page.getByRole("alert")).toHaveText([halfEmail]);
      await expect(email(page)).toBeFocused();
    });
  }
});

for (const version of versions) {
  /** How far from each side of a control the first of its text is drawn. */
  async function room(page: Page, control: Locator): Promise<{ left: number; right: number }> {
    const box = (await control.boundingBox())!;
    const inner = { x: box.x + 6, y: box.y + 6, width: box.width - 12, height: box.height - 12 };
    const picture = await Picture.of(page, inner);
    const fill = picture.at(inner.x, inner.y);
    const drawn: number[] = [];
    picture.eachDot(inner, (colour, x) => colour !== fill && drawn.push(x));
    return { left: Math.min(...drawn) - box.x, right: box.x + box.width - Math.max(...drawn) };
  }

  test.describe(`${version}, from right to left`, () => {
    test("an email address reads from left to right, and stands where the page starts", async ({
      page,
    }) => {
      const replyTo = page.getByRole("textbox");
      await openExample(page, "field", version, { example: "left-to-right", language: "ar" });
      expect((await room(page, replyTo)).right).toBeLessThan(20);

      // A part of the page that itself reads from left to right starts at the left.
      await replyTo.locator("..").evaluate((field) => field.setAttribute("dir", "ltr"));
      expect((await room(page, replyTo)).left).toBeLessThan(20);
    });

    test("an email input does so without being told", async ({ page }) => {
      await openExample(page, "field", version, { example: "invalid", language: "ur" });
      await expect(page.getByRole("textbox")).toHaveCSS("direction", "ltr");
      expect((await room(page, page.getByRole("textbox"))).right).toBeLessThan(20);
    });
  });

  test(`${version}: an error has an icon before it, that is not read out`, async ({ page }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "field", version, { example: "invalid", language });
      const error = page.getByRole("alert");
      const { x, y, width } = (await error.boundingBox())!;
      const start = language === "en" ? x : x + width - 16;
      const icon = { x: start, y: y + 2, width: 16, height: 16 };
      expect((await Picture.of(page, icon)).colours(icon).contrast).toBeGreaterThan(3);
      // The text is drawn after it, with room between.
      const text = await error.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const { left, right } = range.getBoundingClientRect();
        return { left, right };
      });
      const gap = language === "en" ? text.left - start - 16 : start - text.right;
      expect(gap).toBeGreaterThanOrEqual(4);
    }
    expect(await page.getByRole("alert").ariaSnapshot()).not.toContain("!");
  });
}

// From the design, not from the tokens: the line at rest, and what is drawn over
// it or round it. The same for all three, whose styles are in three files.
const colours = {
  light: { rest: "#827a71", invalid: "#a8203f", focus: "#e65343" },
  dark: { rest: "#827a71", invalid: "#ff7a95", focus: "#ff7868" },
};
const heights = { Compact: 32, Default: 36, Comfortable: 44 };

for (const component of ["input", "textarea", "select"]) {
  test.describe(component, () => {
    test.use({ deviceScaleFactor: 2 });

    for (const version of versions) {
      for (const appearance of ["light", "dark"] as const) {
        test(`${version}, ${appearance}: rest, invalid and focus are drawn differently`, async ({
          page,
        }) => {
          const control = page.getByRole(component === "select" ? "combobox" : "textbox");
          /** The colour of each pixel down from 5px above the control's top, to 4px inside it. */
          const edge = async () => {
            const { x, y, width } = (await control.boundingBox())!;
            const picture = await Picture.of(page);
            return Array.from(
              { length: 9 },
              (_, at) =>
                `#${picture
                  .at(x + width / 2, y - 5 + at + 0.5)
                  .toString(16)
                  .padStart(6, "0")}`,
            );
          };
          const expected = colours[appearance];

          await openExample(page, component, version, { appearance });
          const rest = await edge();
          expect(rest[5], "the line at rest").toBe(expected.rest);
          expect(rest).not.toContain(expected.focus);

          await control.focus();
          const focused = await edge();
          expect(focused.slice(1, 3), "2px round it").toEqual([expected.focus, expected.focus]);
          expect(focused[4], "a gap before the line").toBe(rest[4]);

          await openExample(page, component, version, { appearance, example: "invalid" });
          const invalid = await edge();
          expect(invalid.slice(5, 7), "a line of 2px").toEqual([
            expected.invalid,
            expected.invalid,
          ]);
          expect(invalid.slice(0, 5), "nothing round it").toEqual(rest.slice(0, 5));
        });
      }

      test(`${version}: comes in the three heights of a control`, async ({ page }) => {
        await openExample(page, component, version, { example: "sizes" });
        for (const [label, height] of Object.entries(heights)) {
          const box = await page.getByLabel(label, { exact: true }).boundingBox();
          expect(box?.height, label).toBe(height);
        }
      });
    }
  });
}
