import { expect, openExample, test, versions } from "../support/example.ts";
import { press } from "../support/steps.ts";

for (const version of versions) {
  for (const [language, forward, back] of [
    ["en", "ArrowRight", "ArrowLeft"],
    ["ar", "ArrowLeft", "ArrowRight"],
  ] as const) {
    test(`${version}: in a page in ${language}, ${forward} goes to the next`, async ({ page }) => {
      await openExample(page, "radio", version, { language });
      const [first, second] = [page.getByRole("radio").first(), page.getByRole("radio").last()];
      await first.focus();
      await page.keyboard.press(forward);
      await expect(second).toBeFocused();
      await expect(second).toBeChecked();
      await page.keyboard.press(back);
      await expect(first).toBeFocused();
      await expect(first).toBeChecked();
    });
  }
}

test("html: from right to left, an arrow tells the app once, and passes over what is disabled", async ({
  page,
}) => {
  await openExample(page, "choice-group", "html", { language: "ar" });
  const radios = page.getByRole("radio");
  await radios.nth(1).evaluate((radio: HTMLInputElement) => (radio.disabled = true));
  await page.evaluate(() => {
    document.title = "told:";
    for (const type of ["input", "change"]) {
      document.addEventListener(type, () => (document.title += ` ${type}`));
    }
  });
  await radios.first().focus();

  await page.keyboard.press("ArrowLeft");

  await expect(radios.nth(2)).toBeFocused();
  await expect(radios.nth(2)).toBeChecked();
  await expect(page).toHaveTitle("told: input change");
});

// Safari's own radios are then no stop of Tab at all, so this is about React alone.
test("react: beside a picked radio that is disabled, Tab goes to one that can be picked", async ({
  page,
}) => {
  await openExample(page, "radio", "react", { example: "picked-disabled" });
  await press(page, "Tab");
  await expect(page.getByRole("radio", { name: "Matte" })).toBeFocused();
  await expect(page.getByRole("radio", { name: "Glossy" })).toBeChecked();
});
