import type { Locator, Page } from "@playwright/test";
import {
  type Appearance,
  appearances,
  expect,
  setAppearance,
  settled,
  test,
  versions,
} from "../support/example.ts";
import { Picture, renderedColours } from "../support/pixels.ts";

const button = (page: Page) => page.getByRole("button", { name: "Save changes" });
const logo = (page: Page) => page.locator("header span span");

/** Makes a theme's styles in the browser, as a page that helps to choose one would. */
async function wear(page: Page, theme: { name: string; accent: string }): Promise<void> {
  const css = await page.evaluate(async (theme) => {
    const script = "/html/inkframe/theme.js";
    const { contrastProblems, themeCss } = (await import(script)) as {
      contrastProblems: (theme: object) => object[];
      themeCss: (theme: object) => string;
    };
    if (contrastProblems(theme).length > 0) throw new Error("An unsafe accent");
    return themeCss(theme);
  }, theme);
  await page.addStyleTag({ content: css });
}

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

for (const version of versions) {
  test(`${version}: the app has its name, its logo and its accent in Light and in Dark`, async ({
    page,
  }) => {
    for (const [appearance, accent] of [
      ["light", "#0f766e"],
      ["dark", "#62b9b0"],
    ] as const) {
      await open(page, version, appearance);

      await expect(page.locator("header")).toHaveText("Tansy Lane");
      expect((await renderedColours(button(page))).fill).toBe(accent);
      // The middle of the mark's upper leaf, which has another colour in each file.
      expect(await pixel(page, logo(page))).toBe(appearance === "light" ? 0x0f766e : 0x5eead4);
    }
  });

  for (const [name, accent] of Object.entries({
    coral: "#c4402f",
    indigo: "#4f46e5",
    teal: "#0f766e",
  })) {
    test(`${version}: ${name} is clear on the screen, and leaves the status colours`, async ({
      page,
    }) => {
      for (const appearance of appearances) {
        await open(page, version, appearance);
        const before = await statusColours(page);
        await wear(page, { name: "Tansy Lane", accent });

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
        name: await page.locator("header").innerText(),
      });
    }
    expect(seen[0]).toEqual(seen[1]);
  }
});
