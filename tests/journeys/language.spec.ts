// A person changes the language while the page shows a text that came after it opened,
// such as an error or a toast. That text is in the new language too, like all the others.
import type { Page } from "@playwright/test";
import { apps, expect, languagePlace, settled, test } from "../support/example.ts";
import { button, inLanguage, open, textbox } from "../support/journey.ts";

const picker = (page: Page) => page.getByRole("combobox");
/** There and back, by way of the third, and from one that is not English to another. */
const turns = ["ar", "ur", "en"] as const;

for (const app of apps) {
  for (const from of ["en", "ar"] as const) {
    test(`${app}: an error said in ${from} follows the language that a person changes to`, async ({
      page,
    }) => {
      const t = inLanguage(from);
      await open(page, app, "sign-in", from);
      await textbox(page, t("Email address")).press("Enter");
      const errors = page.getByRole("alert");
      const empty = ["Enter your email address", "Enter your password"];
      await expect(errors).toHaveText(empty.map(t));
      for (const language of [...turns, from]) {
        await picker(page).selectOption(language);
        await expect(errors).toHaveText(empty.map(inLanguage(language)));
      }

      // And what the app itself found wrong, which no rule of the browser's says.
      await textbox(page, t("Email address")).fill("ines@example.com");
      await textbox(page, t("Password")).fill("daffodil");
      await button(page, t("Sign in")).click();
      const wrong = "This email address and password do not go together";
      await expect(errors).toHaveText([t(wrong)]);
      for (const language of [...turns, from]) {
        await picker(page).focus();
        await picker(page).selectOption(language);
        await expect(errors).toHaveText([inLanguage(language)(wrong)]);
        await expect(picker(page)).toBeFocused();
      }
    });
  }

  test(`${app}: a toast follows the language that a person changes to`, async ({ page }) => {
    await open(page, app, "index");
    for (const from of ["en", "ar"] as const) {
      await picker(page).selectOption(from);
      await button(page, inLanguage(from)("Save changes")).click();
      const toast = page.locator(".ink-toast");
      const dismiss = toast.getByRole("button");
      await expect(dismiss).toHaveAccessibleName(inLanguage(from)("Dismiss"));
      // It stays while the pointer is on it.
      await toast.hover();
      for (const language of turns) {
        const t = inLanguage(language);
        await picker(page).selectOption(language);
        await expect(toast.locator(".ink-toast-title")).toHaveText(t("Settings saved"));
        await expect(dismiss).toHaveAccessibleName(t("Dismiss"));
      }
      await dismiss.click();
      await expect(toast).toHaveCount(0);
    }
  });

  test(`${app}: a kept language that the app does not have is English`, async ({ page }) => {
    for (const kept of ["fr", "", "constructor"]) {
      await page.goto(`/${app}/sign-in.html`);
      await page.evaluate(
        ([place, to]) => localStorage.setItem(place!, to!),
        [languagePlace(app), kept],
      );
      await page.reload();
      await settled(page);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in");
      await expect(picker(page)).toHaveValue("en");
    }
  });
}
