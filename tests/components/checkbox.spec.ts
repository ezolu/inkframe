import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { press } from "../support/steps.ts";

const terms = (page: Page) => page.getByRole("checkbox", { name: "I accept the terms" });
/** By keyboard: an error that appears as the checkbox is left moves the button from under a pointer. */
const submit = (page: Page) => page.getByRole("button", { name: "Continue" }).press("Enter");

for (const version of versions) {
  test.describe(version, () => {
    test("a form waits for one that has to be selected, and then sends it", async ({ page }) => {
      await openExample(page, "checkbox", version, { example: "invalid" });
      await expect(terms(page)).toHaveAccessibleDescription("Accept the terms to go on");
      await terms(page).focus();
      await press(page, "Space");
      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(terms(page)).not.toHaveAttribute("aria-invalid");

      await press(page, "Space");
      await submit(page);
      await expect(page.getByRole("alert")).toHaveText("Accept the terms to go on");
      await expect(terms(page)).toBeFocused();
      await expect(terms(page)).toHaveAttribute("aria-invalid", "true");

      await press(page, "Space");
      const sent = /[?&]terms=on/;
      await page.route(sent, (route) => route.fulfill({ status: 204 }));
      const request = page.waitForRequest(sent);
      await submit(page);
      await request;
    });

    test("its label is a part of it, 44px tall", async ({ page }) => {
      await openExample(page, "checkbox", version, { example: "states" });
      const second = page.getByRole("checkbox", { name: "Second order" });
      const { x, y, width, height } = (await page.getByText("Second order").boundingBox())!;

      await page.mouse.click(x + width - 4, y + height / 2 - 21);
      await expect(second).toBeChecked();
      await page.mouse.click(x + width - 4, y + height / 2 + 21);
      await expect(second).not.toBeChecked();
      // What is past the words is not the label.
      await page.mouse.click(x + width + 20, y + height / 2);
      await expect(second).not.toBeChecked();
    });
  });
}

test("html: one that is partly selected is whole after a click", async ({ page }) => {
  await openExample(page, "checkbox", "html", { example: "states" });
  const all = page.getByRole("checkbox", { name: "All orders" });
  await all.click();
  expect(await all.evaluate((input: HTMLInputElement) => input.indeterminate)).toBe(false);
  await expect(all).toBeChecked();
});
