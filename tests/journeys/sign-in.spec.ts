import type { Page } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { violations } from "../checks/wcag.ts";
import { partsOf } from "../support/areas.ts";
import {
  type App,
  appearances,
  apps,
  expect,
  languages,
  pagesOf,
  pairs,
  setAppearance,
  settled,
  sizes,
  test,
} from "../support/example.ts";
import { button, inLanguage, noticed, open, tabTo, textbox, type } from "../support/journey.ts";
import { pixelsThatDiffer } from "../support/pixels.ts";

/** Signs in with the keyboard alone, by way of each mistake, and says what there was to notice. */
async function signIn(page: Page, app: App, language: Language) {
  const t = inLanguage(language);
  const seen = [];
  await open(page, app, "sign-in", language);
  await page.reload();
  seen.push(await noticed(page));

  await tabTo(page, "textbox", t("Email address"));
  await type(page, "ines@");
  await tabTo(page, "textbox", t("Password"));
  await type(page, "daffodil");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText([
    t("Enter a full email address, with an @ and what comes after it"),
  ]);
  await expect(textbox(page, t("Email address"))).toBeFocused();
  seen.push(await noticed(page));

  await type(page, "ines@example.com");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(t("Signing you in"));
  await expect(page.getByRole("alert")).toHaveText([
    t("This email address and password do not go together"),
  ]);
  await expect(textbox(page, t("Password"))).toBeFocused();
  // What was said of the last try is gone before this one is looked at.
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 10_000 });
  seen.push(await noticed(page));

  await type(page, "marigold-seed");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await tabTo(page, "checkbox", t("Keep me signed in"));
  await page.keyboard.press("Space");
  await tabTo(page, "button", t("Sign in"));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/welcome.html");
  seen.push(await noticed(page));

  await tabTo(page, "checkbox", t("Sowing"));
  await page.keyboard.press("Space");
  await tabTo(page, "button", t("Continue"));
  await page.keyboard.press("Enter");
  await page.waitForURL(/beds\.html\?remind=watering&remind=sowing$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("Beds"));
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(t("No beds yet"));
  seen.push(await noticed(page));
  return seen;
}

/** Asks for a way back in, with the keyboard alone, and then asks again. */
async function recover(page: Page, app: App, language: Language) {
  const t = inLanguage(language);
  const seen = [];
  await open(page, app, "sign-in", language);
  await tabTo(page, "link", t("Forgotten your password?"));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/recover.html");
  seen.push(await noticed(page));

  await tabTo(page, "textbox", t("Email address"));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText([t("Enter your email address")]);
  await expect(textbox(page, t("Email address"))).toBeFocused();

  await page.keyboard.type("ines@example.com");
  await page.keyboard.press("Enter");
  const heading = page.getByRole("heading", { name: t("Check your email"), exact: true });
  await expect(heading).toBeFocused();
  await expect(page.getByRole("main")).toContainText("ines@example.com");
  await expect(page.getByRole("status")).toHaveCount(0, { timeout: 10_000 });
  seen.push(await noticed(page));

  await tabTo(page, "button", t("Ask again"));
  await page.keyboard.press("Enter");
  await expect(textbox(page, t("Email address"))).toBeFocused();
  await expect(textbox(page, t("Email address"))).toHaveValue("ines@example.com");
  seen.push(await noticed(page));

  await tabTo(page, "link", t("Back to signing in"));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/sign-in.html");
  seen.push(await noticed(page));
  return seen;
}

for (const pair of pairs) {
  for (const language of languages) {
    test(`${pair.join(" and ")}, ${language}: a person signs in with the keyboard, and each version tells them the same`, async ({
      page,
    }) => {
      const html = await signIn(page, pair[0]!, language);
      for (const other of pair.slice(1)) {
        expect(await signIn(page, other, language)).toEqual(html);
      }
      const direction = language === "en" ? "ltr" : "rtl";
      expect(html.map((each) => each.language)).toEqual(Array(5).fill(`${language} ${direction}`));
      const t = inLanguage(language);
      expect(html.map(({ title }) => title)).toEqual(
        ["Sign in", "Sign in", "Sign in", "Welcome to the garden", "Beds"].map(t),
      );
    });

    test(`${pair.join(" and ")}, ${language}: a person asks for a way back in, and each version tells them the same`, async ({
      page,
    }) => {
      const html = await recover(page, pair[0]!, language);
      for (const other of pair.slice(1)) {
        expect(await recover(page, other, language)).toEqual(html);
      }
      const t = inLanguage(language);
      expect(html.map(({ title }) => title)).toEqual(
        ["Get back in", "Check your email", "Get back in", "Sign in"].map(t),
      );
    });
  }
}

for (const app of apps) {
  test(`${app}: a click signs in too, right after the last letter`, async ({ page }) => {
    await open(page, app, "sign-in");
    await textbox(page, "Email address").fill("ines@example");
    await textbox(page, "Password").fill("wrong");
    await button(page, "Sign in").click();
    await expect(page.getByRole("alert")).toHaveText([
      "This email address and password do not go together",
    ]);

    // The address was wrong, and not the password, so a change of either takes the error away.
    await textbox(page, "Email address").fill("ines@example.com");
    await expect(page.getByRole("alert")).toHaveCount(0);
    await textbox(page, "Password").fill("");
    await textbox(page, "Password").pressSequentially("marigold-seed");
    await button(page, "Sign in").click();
    await page.waitForURL("**/welcome.html");
    // Nobody finds a password in an address or in what the browser keeps.
    expect(page.url()).not.toContain("?");
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("marigold");
  });

  test(`${app}: the language and the appearance that were chosen stay on every page`, async ({
    page,
  }) => {
    await setAppearance(page, "light");
    await open(page, app, "sign-in", "ar");
    const language = page.getByRole("combobox", { name: "اللغة", exact: true });
    await expect(language).toHaveValue("ar");
    await page.getByRole("radio", { name: "داكن", exact: true }).check();

    // Each page in turn, and back to the first.
    for (const file of [...pagesOf(app).filter((page) => page !== "sign-in"), "sign-in"]) {
      await page.goto(`/${app}/${file}.html`);
      await settled(page);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("html")).toHaveAttribute("data-ink-appearance", "dark");
    }
    await language.selectOption("English");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
}

/** Each screen of the app, and how to come to it. */
const screens: [
  name: string,
  file: string,
  reach?: (page: Page, t: (text: string) => string) => Promise<void>,
][] = [
  ["sign-in", "sign-in"],
  [
    "sign-in, not right",
    "sign-in",
    async (page, t) => {
      await textbox(page, t("Email address")).press("Enter");
      await expect(page.getByRole("alert")).toHaveCount(2);
    },
  ],
  ["recover", "recover"],
  [
    "recover, sent",
    "recover",
    async (page, t) => {
      await textbox(page, t("Email address")).fill("ines@example.com");
      await textbox(page, t("Email address")).press("Enter");
      await expect(page.getByRole("heading", { name: t("Check your email") })).toBeFocused();
    },
  ],
  ["welcome", "welcome"],
  ["beds, none yet", "beds"],
  [
    "members",
    "members",
    async (page) => {
      await expect(page.locator("tbody tr:visible")).toHaveCount(5);
    },
  ],
  [
    "members, inviting",
    "members",
    async (page, t) => {
      await expect(page.locator("tbody tr:visible")).toHaveCount(5);
      await button(page, t("Invite a member")).click();
      await expect(page.getByRole("dialog", { name: t("Invite a member") })).toBeVisible();
    },
  ],
  ["plan and billing", "plan"],
  ["settings", "index"],
];

for (const pair of pairs) {
  for (const language of languages) {
    for (const appearance of appearances) {
      test(`${pair.join(" and ")}, ${language}, ${appearance}: every screen is accessible, fits, and is the same in each version`, async ({
        page,
      }) => {
        const t = inLanguage(language);
        await setAppearance(page, appearance);
        for (const app of pair) await open(page, app, "sign-in", language);
        for (const [name, file, reach] of screens.filter(([, file]) =>
          pagesOf(pair[0]!).includes(file),
        )) {
          for (const size of [sizes.phone, sizes.desktop, { width: 320, height: 640 }]) {
            await page.setViewportSize(size);
            const pictures = [];
            for (const app of pair) {
              await page.goto(`/${app}/${file}.html`);
              await settled(page);
              await reach?.(page, t);
              await settled(page);
              const where = `${name}, ${app}, ${size.width}px`;
              pictures.push(await page.screenshot({ fullPage: true, animations: "disabled" }));
              expect(await violations(page), where).toEqual([]);
              expect(
                await page.evaluate(() => document.documentElement.scrollWidth),
                where,
              ).toBeLessThanOrEqual(size.width);
              const { spilt, targets } = await partsOf(page);
              expect(spilt, where).toEqual([]);
              if (size === sizes.phone) {
                const small = targets.filter(({ hit }) => hit.width < 44 || hit.height < 44);
                expect(small, where).toEqual([]);
              }
            }
            for (const other of pictures.slice(1)) {
              expect(pixelsThatDiffer(pictures[0]!, other), `${name}, ${size.width}px`).toBe(0);
            }
          }
        }
      });
    }
  }
}
