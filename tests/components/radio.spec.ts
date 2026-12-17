import { expect, openExample, test } from "../support/example.ts";
import { press } from "../support/steps.ts";

// In HTML the left and right arrows are the browser's own, and Safari's do not turn
// round. Up and down, in the record, are the same everywhere.
for (const [language, forward, back] of [
  ["en", "ArrowRight", "ArrowLeft"],
  ["ar", "ArrowLeft", "ArrowRight"],
] as const) {
  test(`react: in a page in ${language}, ${forward} goes to the next`, async ({ page }) => {
    await openExample(page, "radio", "react", { language });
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

test("react: a group that is disabled as a whole is passed over by Tab", async ({ page }) => {
  await openExample(page, "choice-group", "react", { example: "disabled" });
  await press(page, "Tab");
  await expect(page.getByRole("radio", { checked: true })).not.toBeFocused();
});
