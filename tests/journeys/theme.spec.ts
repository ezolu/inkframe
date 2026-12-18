import { readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import {
  type Appearance,
  appearances,
  expect,
  languages,
  setAppearance,
  settled,
  test,
  versions,
} from "../support/example.ts";
import { Picture, renderedColours } from "../support/pixels.ts";
import { accents, themeStyles } from "../support/theme.ts";

/** The one file that the HTML and the React app both take their name from. */
const theme = JSON.parse(
  readFileSync(new URL("../../examples/theme/theme.json", import.meta.url), "utf8"),
) as { name: string };

const button = (page: Page) => page.getByRole("button", { name: "Save changes" });
/** The app's name in the page's header, whose first part is the logo. */
const appName = (page: Page) => page.getByRole("banner").locator(".ink-app-name");
const logo = (page: Page) => appName(page).locator("span");

async function open(page: Page, version: string, appearance: Appearance): Promise<void> {
  await setAppearance(page, appearance);
  await page.goto(`/${version}/`);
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

const pages = ["index", "sign-in", "recover", "welcome", "beds", "members", "plan"];
const nameIn = (page: Page, name: string) =>
  page.getByRole("banner").getByText(name, { exact: true });

for (const version of versions) {
  test(`${version}: every page has the name that the theme gives, in every language`, async ({
    page,
  }) => {
    for (const file of pages) {
      for (const language of languages) {
        await page.goto(`/${version}/${file}.html`);
        await page.evaluate((to) => localStorage.setItem("tansy-lane-language", to), language);
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await expect(nameIn(page, theme.name), `${file}, ${language}`).toBeVisible();
      }
    }
  });

  test(`${version}: another name in the theme is on every page`, async ({ page }) => {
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
      await page.goto(`/${version}/${file}.html`);
      await expect(nameIn(page, other), file).toBeVisible();
      await expect(page.getByText(theme.name, { exact: true })).toHaveCount(0);
    }
  });

  test(`${version}: the app has its name, its logo and its accent in Light and in Dark`, async ({
    page,
  }) => {
    for (const [appearance, accent] of [
      ["light", "#0f766e"],
      ["dark", "#62b9b0"],
    ] as const) {
      await open(page, version, appearance);

      await expect(appName(page)).toHaveText(theme.name);
      expect((await renderedColours(button(page))).fill).toBe(accent);
      // The middle of the mark's upper leaf, which has another colour in each file. Every
      // page of the app has its name on ink, which takes the file for a dark ground.
      expect(await pixel(page, logo(page))).toBe(0x5eead4);
    }
  });

  for (const [name, accent] of Object.entries({ coral: "#c4402f", ...accents })) {
    test(`${version}: ${name} is clear on the screen, and leaves the status colours`, async ({
      page,
    }) => {
      for (const appearance of appearances) {
        await open(page, version, appearance);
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

test("the HTML and the React app have the same colours and the same name on the screen", async ({
  page,
}) => {
  for (const appearance of appearances) {
    const seen = [];
    for (const version of versions) {
      await open(page, version, appearance);
      const colours = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return ["primary", "primary-hover", "primary-soft", "link", "ring", "sidebar-primary"].map(
          (name) => style.getPropertyValue(`--ink-color-${name}`),
        );
      });
      seen.push({
        colours,
        fill: (await renderedColours(button(page))).fill,
        logo: await pixel(page, logo(page)),
        name: await appName(page).innerText(),
      });
    }
    expect(seen[0]).toEqual(seen[1]);
  }
});
