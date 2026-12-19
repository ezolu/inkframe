import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { settled, type Version } from "./example.ts";
import { press } from "./steps.ts";

const words = JSON.parse(
  readFileSync(new URL("../../examples/app/words.json", import.meta.url), "utf8"),
) as Record<string, Record<"ar" | "ur", string>>;
const names = { en: "English", ar: "العربية", ur: "اردو" };

/** One of the app's texts, as it is in a language. */
export const inLanguage = (language: Language) => (text: string) =>
  language === "en" ? text : words[text]![language];

/** Opens a page of the example app, in a language. */
export async function open(page: Page, version: Version, file: string, language: Language = "en") {
  await page.goto(`/${version}/${file}.html`);
  // Both versions keep the choice in the same place, so the second one opens in it.
  if ((await page.locator("html").getAttribute("lang")) !== language) {
    await page.getByRole("combobox").selectOption(names[language]);
  }
  await settled(page);
}

export const textbox = (page: Page, name: string) =>
  page.getByRole("textbox", { name, exact: true });
export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

type Role = "button" | "checkbox" | "link" | "region" | "searchbox" | "switch" | "textbox";

/**
 * Presses Tab until the keyboard is on something, as a person without a mouse does,
 * or Shift+Tab with `back`.
 */
export async function tabTo(page: Page, role: Role, name: string, back = false) {
  const wanted = page.getByRole(role, { name, exact: true });
  for (let stop = 0; stop < 16; stop++) {
    await press(page, back ? "Shift+Tab" : "Tab");
    if (await wanted.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Tab does not come to the ${role} ${name}`);
}

/** Replaces what is in the field that has the focus. */
export async function type(page: Page, text: string) {
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

/** What a person knows at one moment: where they are, what a screen reader can tell, and the focus. */
export async function noticed(page: Page) {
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
