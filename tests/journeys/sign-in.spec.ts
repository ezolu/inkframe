import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { violations } from "../checks/wcag.ts";
import { partsOf } from "../support/areas.ts";
import {
  appearances,
  expect,
  languages,
  setAppearance,
  settled,
  sizes,
  test,
  type Version,
  versions,
} from "../support/example.ts";
import { pixelsThatDiffer } from "../support/pixels.ts";
import { press } from "../support/steps.ts";

const words = JSON.parse(
  readFileSync(new URL("../../examples/app/words.json", import.meta.url), "utf8"),
) as Record<string, Record<"ar" | "ur", string>>;
const names = { en: "English", ar: "العربية", ur: "اردو" };

/** One of the app's texts, as it is in a language. */
const inLanguage = (language: Language) => (text: string) =>
  language === "en" ? text : words[text]![language];

async function open(page: Page, version: Version, file: string, language: Language = "en") {
  await page.goto(`/${version}/${file}.html`);
  // Both versions keep the choice in the same place, so the second one opens in it.
  if ((await page.locator("html").getAttribute("lang")) !== language) {
    await page.getByRole("combobox").selectOption(names[language]);
  }
  await settled(page);
}

const textbox = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/** Presses Tab until the keyboard is on something, as a person without a mouse does. */
async function tabTo(page: Page, role: "button" | "checkbox" | "link" | "textbox", name: string) {
  const wanted = page.getByRole(role, { name, exact: true });
  for (let stop = 0; stop < 12; stop++) {
    await press(page, "Tab");
    if (await wanted.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Tab does not come to the ${role} ${name}`);
}

/** Replaces what is in the field that has the focus. */
async function type(page: Page, text: string) {
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

/** What a person knows at one moment: where they are, what a screen reader can tell, and the focus. */
async function noticed(page: Page) {
  await settled(page);
  const focused = page.locator(":focus");
  return {
    page: new URL(page.url()).pathname.split("/").at(-1),
    title: await page.title(),
    language: await page.evaluate(() => {
      const { lang, dir } = document.documentElement;
      return `${lang} ${dir}`;
    }),
    tree: await page.locator("body").ariaSnapshot(),
    focus: (await focused.count()) > 0 ? await focused.ariaSnapshot() : "nothing",
  };
}

/** Signs in with the keyboard alone, by way of each mistake, and says what there was to notice. */
async function signIn(page: Page, version: Version, language: Language) {
  const t = inLanguage(language);
  const seen = [];
  await open(page, version, "sign-in", language);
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
  await page.waitForURL(/index\.html\?remind=watering&remind=sowing$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(t("Your settings"));
  await expect(textbox(page, t("Full name"))).toHaveValue("Ines Okafor");
  seen.push(await noticed(page));
  return seen;
}

/** Asks for a way back in, with the keyboard alone, and then asks again. */
async function recover(page: Page, version: Version, language: Language) {
  const t = inLanguage(language);
  const seen = [];
  await open(page, version, "sign-in", language);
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

for (const language of languages) {
  test(`${language}: a person signs in with the keyboard, and both versions tell them the same`, async ({
    page,
  }) => {
    const [html, react] = [
      await signIn(page, "html", language),
      await signIn(page, "react", language),
    ];
    expect(react).toEqual(html);
    const direction = language === "en" ? "ltr" : "rtl";
    expect(html.map((each) => each.language)).toEqual(Array(5).fill(`${language} ${direction}`));
    const t = inLanguage(language);
    expect(html.map(({ title }) => title)).toEqual(
      ["Sign in", "Sign in", "Sign in", "Welcome to the garden", "Your settings"].map(t),
    );
  });

  test(`${language}: a person asks for a way back in, and both versions tell them the same`, async ({
    page,
  }) => {
    const [html, react] = [
      await recover(page, "html", language),
      await recover(page, "react", language),
    ];
    expect(react).toEqual(html);
    const t = inLanguage(language);
    expect(html.map(({ title }) => title)).toEqual(
      ["Get back in", "Check your email", "Get back in", "Sign in"].map(t),
    );
  });
}

for (const version of versions) {
  test(`${version}: a click signs in too, right after the last letter`, async ({ page }) => {
    await open(page, version, "sign-in");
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

  test(`${version}: the language and the appearance that were chosen stay on every page`, async ({
    page,
  }) => {
    await setAppearance(page, "light");
    await open(page, version, "sign-in", "ar");
    const language = page.getByRole("combobox", { name: "اللغة", exact: true });
    await expect(language).toHaveValue("ar");
    await page.getByRole("radio", { name: "داكن", exact: true }).check();

    for (const file of ["recover", "welcome", "index", "sign-in"]) {
      await page.goto(`/${version}/${file}.html`);
      await settled(page);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("html")).toHaveAttribute("data-ink-appearance", "dark");
    }
    await language.selectOption("English");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
}

/** Each screen of the two journeys, and how to come to it. */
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
  ["settings", "index"],
];

for (const language of languages) {
  for (const appearance of appearances) {
    test(`${language}, ${appearance}: every screen is accessible, fits, and is the same in both`, async ({
      page,
    }) => {
      const t = inLanguage(language);
      await setAppearance(page, appearance);
      for (const version of versions) await open(page, version, "sign-in", language);
      for (const [name, file, reach] of screens) {
        for (const size of [sizes.phone, sizes.desktop, { width: 320, height: 640 }]) {
          await page.setViewportSize(size);
          const pictures = [];
          for (const version of versions) {
            await page.goto(`/${version}/${file}.html`);
            await settled(page);
            await reach?.(page, t);
            await settled(page);
            const where = `${name}, ${version}, ${size.width}px`;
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
          expect(pixelsThatDiffer(pictures[0]!, pictures[1]!), `${name}, ${size.width}px`).toBe(0);
        }
      }
    });
  }
}
