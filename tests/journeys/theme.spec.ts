import { readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import {
  type Appearance,
  appearances,
  apps,
  expect,
  languagePlace,
  languages,
  pagesOf,
  pairs,
  setAppearance,
  settled,
  test,
} from "../support/example.ts";
import { Picture, renderedColours } from "../support/pixels.ts";
import { accents, themeStyles } from "../support/theme.ts";

/** The one file that every app takes its name from. A starter has its own copy. */
const theme = JSON.parse(
  readFileSync(new URL("../../examples/theme/theme.json", import.meta.url), "utf8"),
) as { name: string };

const button = (page: Page) => page.getByRole("button", { name: "Save changes" });
/** The app's name in the page's header, whose first part is the logo. */
const appName = (page: Page) => page.getByRole("banner").locator(".ink-app-name");
const logo = (page: Page) => appName(page).locator("span");

async function open(page: Page, app: string, appearance: Appearance): Promise<void> {
  await setAppearance(page, appearance);
  await page.goto(`/${app}/`);
  await settled(page);
}

const statuses = ["success", "warning", "error", "information"].flatMap((status) => [
  status,
  `${status}-foreground`,
  `${status}-soft`,
]);
const statusColours = (page: Page) =>
  page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return names.map((name) => `${name} ${style.getPropertyValue(`--ink-color-${name}`)}`);
  }, statuses);

/** The colour of a part a quarter down its middle, as 0xrrggbb. */
async function pixel(page: Page, part: Locator): Promise<number> {
  const { x, y, width, height } = (await part.boundingBox())!;
  const area = { x: Math.floor(x), y: Math.floor(y), width, height };
  return (await Picture.of(page, area)).at(x + width / 2, y + height / 4);
}

test.use({ deviceScaleFactor: 4 });

const nameIn = (page: Page, name: string) =>
  page.getByRole("banner").getByText(name, { exact: true });

for (const app of apps) {
  const pages = pagesOf(app);
  test(`${app}: every page has the name that the theme gives, in every language`, async ({
    page,
  }) => {
    for (const file of pages) {
      for (const language of languages) {
        await page.goto(`/${app}/${file}.html`);
        await page.evaluate(
          ([place, to]) => localStorage.setItem(place!, to!),
          [languagePlace(app), language],
        );
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await expect(nameIn(page, theme.name), `${file}, ${language}`).toBeVisible();
      }
    }
  });

  test(`${app}: another name in the theme is on every page`, async ({ page }) => {
    const other = "Quince Row";
    // The HTML app reads the theme itself, and the React app's is in its built script.
    await page.route(/\/theme\/theme\.json$|\/assets\/.*\.js$/, async (route) => {
      const body = await (await route.fetch()).text();
      await route.fulfill({
        contentType: route.request().url().endsWith("n") ? "application/json" : "text/javascript",
        body: body.replaceAll(new RegExp(`(name"?:\\s*["'\`])${theme.name}`, "g"), `$1${other}`),
      });
    });
    for (const file of pages) {
      await page.goto(`/${app}/${file}.html`);
      await expect(nameIn(page, other), file).toBeVisible();
      await expect(page.getByText(theme.name, { exact: true })).toHaveCount(0);
    }
  });

  test(`${app}: the app has its name, its logo and its accent in Light and in Dark`, async ({
    page,
  }) => {
    for (const [appearance, accent] of [
      ["light", "#0f766e"],
      ["dark", "#62b9b0"],
    ] as const) {
      await open(page, app, appearance);

      await expect(appName(page)).toHaveText(theme.name);
      expect((await renderedColours(button(page))).fill).toBe(accent);
      // The middle of the mark's upper leaf, which has another colour in each file. Every
      // page of the app has its name on ink, which takes the file for a dark ground.
      expect(await pixel(page, logo(page))).toBe(0x5eead4);
    }
  });

  test(`${app}: the theme gives the fonts of headings and of controls`, async ({ page }) => {
    await open(page, app, "light");
    const fonts = { heading: "Quince Serif", body: "Quince Sans" };
    const content = await themeStyles(page, { name: theme.name, fonts });
    await page.addStyleTag({ content });
    // Chromium alone says the name of a family in quotes.
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
      "font-family",
      /^"?Quince Serif"?,/,
    );
    await expect(button(page)).toHaveCSS("font-family", /^"?Quince Sans"?,/);
  });

  for (const [name, accent] of Object.entries({ coral: "#c4402f", ...accents })) {
    test(`${app}: ${name} is clear on the screen, and leaves the status colours`, async ({
      page,
    }) => {
      for (const appearance of appearances) {
        await open(page, app, appearance);
        const before = await statusColours(page);
        const content = await themeStyles(page, { name: theme.name, accent });
        await page.addStyleTag({ content });

        if (appearance === "light") {
          expect((await renderedColours(button(page))).fill).toBe(accent);
        }
        expect((await renderedColours(button(page))).contrast).toBeGreaterThanOrEqual(4.5);
        await button(page).hover();
        expect((await renderedColours(button(page))).contrast).toBeGreaterThanOrEqual(4.5);
        await page.mouse.move(0, 0);
        expect(await statusColours(page)).toEqual(before);
      }
    });
  }
}

for (const pair of pairs.filter(({ length }) => length > 1)) {
  test(`${pair.join(" and ")}: the colours and the name on the screen are the same`, async ({
    page,
  }) => {
    for (const appearance of appearances) {
      const seen = [];
      for (const app of pair) {
        await open(page, app, appearance);
        const colours = await page.evaluate(() => {
          const style = getComputedStyle(document.documentElement);
          return [
            "primary",
            "primary-hover",
            "primary-soft",
            "link",
            "ring",
            "sidebar-primary",
          ].map((name) => style.getPropertyValue(`--ink-color-${name}`));
        });
        seen.push({
          colours,
          fill: (await renderedColours(button(page))).fill,
          logo: await pixel(page, logo(page)),
          name: await appName(page).innerText(),
        });
      }
      for (const other of seen) expect(other).toEqual(seen[0]);
    }
  });
}
