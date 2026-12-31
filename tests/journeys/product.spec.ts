// The whole of the made-up product, from signing in to changing a setting, in the example
// app and in the starter. Each step is taken in HTML and then in React, and a person must
// notice the same in both: where they are, what a screen reader can tell them, and where
// the focus is. These are the journeys that every version of the library has to pass.
import type { Page } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import billing from "../../examples/app/billing.json" with { type: "json" };
import { signedInPages } from "../../examples/pages.ts";
import {
  type App,
  type Appearance,
  appearances,
  apps,
  expect,
  languages,
  navigationIsLast,
  pagesOf,
  pairs,
  setAppearance,
  sizes,
  test,
} from "../support/example.ts";
import { button, inLanguage, noticed, open, tabTo, textbox, type } from "../support/journey.ts";

const rows = (page: Page, t: (text: string) => string) =>
  page.getByRole("region", { name: t("Members") }).locator("tbody tr:visible");

/** From the door to a changed setting, by way of the plan where there is one, with the keyboard alone. */
async function journey(page: Page, app: App, language: Language) {
  const t = inLanguage(language);
  const seen = [];
  await open(page, app, "sign-in", language);

  // Signs in, with a field that is not right at first.
  await tabTo(page, "textbox", t("Email address"));
  await type(page, "ines@");
  await tabTo(page, "textbox", t("Password"));
  await type(page, "marigold-seed");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText([
    t("Enter a full email address, with an @ and what comes after it"),
  ]);
  await expect(textbox(page, t("Email address"))).toBeFocused();
  seen.push(await noticed(page));
  await type(page, "ines@example.com");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await page.waitForURL("**/welcome.html");

  // Answers the first question, and comes to a garden that has nothing in it yet.
  await tabTo(page, "button", t("Continue"));
  await page.keyboard.press("Enter");
  await page.waitForURL(/beds\.html\?remind=watering$/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(t("No beds yet"));
  seen.push(await noticed(page));

  // Opens the table of members.
  await tabTo(page, "link", t("Members"));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/members.html");
  await expect(rows(page, t)).toHaveCount(5);
  seen.push(await noticed(page));

  // Narrows it to nobody, and clears the filters.
  await tabTo(page, "searchbox", t("Search members"));
  await page.keyboard.type("Zed");
  await expect(page.getByRole("heading", { name: t("No members match") })).toBeVisible();
  await expect(page.getByRole("status").last()).toHaveText(t("No members match"));
  seen.push(await noticed(page));
  await tabTo(page, "link", t("Clear filters"));
  await page.keyboard.press("Enter");
  await expect(rows(page, t)).toHaveCount(5);
  await expect(page.getByRole("searchbox", { name: t("Search members") })).toBeFocused();
  await expect(page.getByRole("status").last()).toHaveText(
    t("{count} members").replace("{count}", "5"),
  );

  // Opens a dialog, and leaves it without sending anything.
  await tabTo(page, "button", t("Invite a member"), true);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: t("Invite a member") });
  await expect(dialog).toBeVisible();
  await expect(button(page, t("Close"))).toBeFocused();
  seen.push(await noticed(page));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button(page, t("Invite a member"))).toBeFocused();
  seen.push(await noticed(page));

  // Looks at the plan, and goes through its invoices.
  if (pagesOf(app).includes("plan")) {
    await tabTo(page, "link", t("Plan and billing"), true);
    await page.keyboard.press("Enter");
    await page.waitForURL("**/plan.html");
    const invoices = page.getByRole("region", { name: t("Invoices") });
    await expect(invoices.locator("tbody tr")).toHaveCount(3);
    await tabTo(page, "region", t("Invoices"));
    seen.push(await noticed(page));
  }

  // Changes a setting, and is told that it is saved.
  await tabTo(page, "link", t("Settings"), !navigationIsLast(app, page));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/index.html");
  const summary = page.getByRole("switch", { name: t("Weekly summary"), exact: true });
  await expect(summary).not.toBeChecked();
  await tabTo(page, "switch", t("Weekly summary"));
  await page.keyboard.press("Space");
  await expect(summary).toBeChecked();
  await tabTo(page, "button", t("Save changes"));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: t("Settings saved") })).toHaveCount(1);
  await expect(button(page, t("Save changes"))).toBeFocused();
  await expect(summary).toBeChecked();
  seen.push(await noticed(page));
  return seen;
}

for (const pair of pairs) {
  for (const language of languages) {
    for (const appearance of appearances) {
      for (const size of ["phone", "desktop"] as const) {
        test(`${pair.join(" and ")}, ${language}, ${appearance}, ${size}: a person signs in, finds a member, leaves a dialog and changes a setting, and each version tells them the same`, async ({
          page,
        }) => {
          await setAppearance(page, appearance satisfies Appearance);
          await page.setViewportSize(sizes[size]);
          const seen = [];
          for (const app of pair) seen.push(await journey(page, app, language));
          const [html, ...others] = seen;
          for (const other of others) expect(other).toEqual(html);
          const t = inLanguage(language);
          expect(html!.map(({ title }) => title)).toEqual(
            [
              ...["Sign in", "Beds", "Members", "Members", "Members", "Members"],
              ...(pagesOf(pair[0]!).includes("plan") ? ["Plan and billing"] : []),
              "Your settings",
            ].map(t),
          );
          const direction = language === "en" ? "ltr" : "rtl";
          expect(new Set(html!.map((each) => each.language))).toEqual(
            new Set([`${language} ${direction}`]),
          );
        });
      }
    }
  }
}

for (const app of apps) {
  test(`${app}: an invitation is not sent without an address, and is said to be sent with one`, async ({
    page,
  }) => {
    await page.goto(`/${app}/members.html`);
    await expect(rows(page, (text) => text)).toHaveCount(5);
    await button(page, "Invite a member").click();
    const dialog = page.getByRole("dialog", { name: "Invite a member" });
    await dialog.getByRole("button", { name: "Send invitation" }).click();
    await expect(dialog.getByRole("alert")).toHaveText(["Enter an email address to invite"]);
    await expect(textbox(page, "Email address")).toBeFocused();
    await textbox(page, "Email address").fill("rosa@example.com");
    await dialog.getByRole("button", { name: "Send invitation" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("status").filter({ hasText: "Invitation sent" })).toContainText(
      "rosa@example.com",
    );
    await expect(button(page, "Invite a member")).toBeFocused();
  });

  test(`${app}: the dialog's own buttons close it, and the focus goes back`, async ({ page }) => {
    await page.goto(`/${app}/members.html`);
    await expect(rows(page, (text) => text)).toHaveCount(5);
    for (const name of ["Cancel", "Close"]) {
      await button(page, "Invite a member").click();
      const dialog = page.getByRole("dialog", { name: "Invite a member" });
      await dialog.getByRole("button", { name, exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(button(page, "Invite a member")).toBeFocused();
    }
  });

  const pages = pagesOf(app);
  if (pages.includes("plan")) {
    test(`${app}: the plan and its invoices are made up, and nothing is charged`, async ({
      page,
    }) => {
      await page.goto(`/${app}/plan.html`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plan and billing");
      await expect(page.getByRole("link", { name: "Plan and billing" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      const current = page.getByRole("listitem").filter({ hasText: "Current" });
      await expect(current).toHaveAttribute("aria-current", "true");
      await expect(current).toContainText(billing.plan);
      await expect(current).toContainText(billing.next.amount);
      await button(page, "Choose Orchard").press("Enter");
      await expect(current).toHaveAttribute("aria-current", "true");
      await expect(current).toContainText("Orchard");
      await expect(current).toBeFocused();
      await expect(page.getByRole("status")).toContainText("£12.00");
      const invoices = page.getByRole("region", { name: "Invoices" });
      await expect(invoices.locator("tbody tr")).toHaveCount(3);
      await expect(page.getByRole("main")).toContainText(
        "This is an example: no card is asked for and nothing is charged.",
      );
    });
  }

  test(`${app}: every page after signing in shows where the person is`, async ({ page }) => {
    for (const [file, name] of signedInPages.filter(([file]) => pages.includes(file))) {
      await page.goto(`/${app}/${file}.html`);
      const navigation = page.getByRole("navigation", { name: "Main" });
      await expect(navigation.locator("[aria-current=page]")).toHaveText(name);
    }
  });
}
