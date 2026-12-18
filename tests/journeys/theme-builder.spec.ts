// The theme builder of the catalogue, as a designer uses it: choose an app's name,
// logo, accent and fonts, see them on its screens, fix what is too close, and take
// away the files that both example apps then wear as the preview showed them.
import { readFileSync } from "node:fs";
import type { Download, FrameLocator, Page } from "@playwright/test";
import {
  type Appearance,
  appearances,
  expect,
  setAppearance,
  settled,
  test,
  versions,
} from "../support/example.ts";
import { renderedColours } from "../support/pixels.ts";

const builder = "/catalogue/?theme";
const file = (name: string) => new URL(`../../examples/theme/${name}`, import.meta.url);
const logo = (name: string) => ({
  name,
  mimeType: "image/svg+xml",
  buffer: readFileSync(file(name)),
});

/** The colours that a theme sets, as the page has them. */
const themed = ["primary", "primary-hover", "primary-soft", "link", "ring", "sidebar-primary"];

interface Seen {
  colours: string[];
  /** The fill of the main action, as people see it. */
  fill: string;
  name: string;
  /** The logo beside the name in the navigation, which is ink in both appearances. */
  logo: string;
  heading: string;
}

async function seen(where: Page | FrameLocator, action: string): Promise<Seen> {
  const root = where.locator("html");
  const button = where.getByRole("button", { name: action });
  await button.scrollIntoViewIfNeeded();
  const appName = where.getByRole("banner").locator(".ink-app-name");
  return {
    colours: await root.evaluate((html, names) => {
      const style = getComputedStyle(html);
      return names.map((name) => `${name} ${style.getPropertyValue(`--ink-color-${name}`)}`);
    }, themed),
    fill: (await renderedColours(button)).fill,
    name: await appName.innerText(),
    logo: await appName
      .locator(".ink-app-name-logo")
      .evaluate((mark) => getComputedStyle(mark).backgroundImage),
    heading: await where
      .getByRole("heading", { level: 1 })
      .evaluate((heading) => getComputedStyle(heading).fontFamily),
  };
}

const preview = (page: Page, screen: string, appearance: Appearance) =>
  page.frameLocator(`iframe[title="${screen}, in ${appearance === "light" ? "Light" : "Dark"}"]`);
const appScreen = "A page of the app, after signing in";

async function saved(download: Promise<Download>): Promise<string> {
  return readFileSync((await (await download).path())!, "utf8");
}

async function exportTheme(page: Page): Promise<{ json: string; css: string }> {
  const take = (name: string) => {
    const download = page.waitForEvent("download");
    return page
      .getByRole("button", { name: `Download ${name}` })
      .click()
      .then(() => saved(download));
  };
  return { json: await take("theme.json"), css: await take("theme.css") };
}

/** Gives the example app the exported theme in place of its own, as its maker would. */
async function wear(page: Page, version: string, theme: { json: string; css: string }) {
  const { name } = JSON.parse(theme.json) as { name: string };
  if (version === "html") {
    // The HTML app loads theme.css, and takes its name from theme.json.
    await page.route(/\/html\/theme\/theme\.css$/, (route) =>
      route.fulfill({ contentType: "text/css", body: theme.css }),
    );
    await page.route(/\/html\/theme\/theme\.json$/, (route) =>
      route.fulfill({ contentType: "application/json", body: theme.json }),
    );
    return;
  }
  // The React app's build puts theme.css in its own styles and theme.json in its script.
  // The exported styles come after the ones it was built with, which they replace.
  await page.route(/\/react\/assets\/.*\.(?:css|js)$/, async (route) => {
    const body = await (await route.fetch()).text();
    const css = route.request().url().endsWith(".css");
    await route.fulfill({
      contentType: css ? "text/css" : "text/javascript",
      body: css
        ? `${body}\n${theme.css}`
        : body.replaceAll(/(name"?:\s*["'`])Tansy Lane/g, `$1${name}`),
    });
  });
}

/** Every request the page makes, to show that nothing chosen leaves the browser. */
function requests(page: Page): string[] {
  const made: string[] = [];
  page.on("request", (request) => {
    const sent = request.postData() ?? "";
    made.push(`${request.method()} ${request.url()} ${sent}`);
  });
  return made;
}

test("a theme is built, exported, and worn by both apps as the preview showed it", async ({
  page,
}) => {
  const made = requests(page);
  await page.goto(builder);
  await page.getByLabel("App name").fill("Quince Row");
  await page.getByRole("textbox", { name: "Accent", exact: true }).fill("#4f46e5");
  await page.getByLabel("Logo for a light ground").setInputFiles(logo("logo.svg"));
  await page.getByLabel("Logo for a dark ground").setInputFiles(logo("logo-dark.svg"));
  await page.getByLabel("Font for headings").selectOption("system");
  await expect(page.getByRole("button", { name: "Download theme.json" })).toBeEnabled();

  const shown = new Map<Appearance, Seen>();
  for (const appearance of appearances) {
    const frame = preview(page, appScreen, appearance);
    await expect(frame.getByRole("banner")).toContainText("Quince Row");
    await expect(frame.locator("html")).toHaveAttribute("data-themed");
    shown.set(appearance, await seen(frame, "Save changes"));
  }
  expect(shown.get("light")!.fill).toBe("#4f46e5");
  expect(shown.get("light")!.heading).toMatch(/^system-ui/);
  expect(shown.get("light")!.logo).toContain("data:image/svg+xml");

  const theme = await exportTheme(page);
  expect(JSON.parse(theme.json)).toMatchObject({
    name: "Quince Row",
    accent: "#4f46e5",
    fonts: { heading: "system" },
  });

  // Nothing went anywhere: the page asked its own server for its files, and sent nothing.
  const origin = new URL(page.url()).origin;
  for (const request of made) {
    expect(request).toMatch(new RegExp(`^GET (?:blob:)?${origin}/\\S* $|^GET data:image/`));
    expect(request).not.toContain("Quince");
  }

  for (const version of versions) {
    await wear(page, version, theme);
    for (const appearance of appearances) {
      await setAppearance(page, appearance);
      await page.goto(`/${version}/index.html`);
      await settled(page);
      expect(await seen(page, "Save changes"), `${version}, ${appearance}`).toEqual(
        shown.get(appearance),
      );
    }
    await page.unrouteAll();
  }
});

test("colours too close are named with their ratio and target, and a clear accent is offered", async ({
  page,
}) => {
  await page.goto(builder);
  await page.getByRole("textbox", { name: "Accent", exact: true }).fill("#facc15");
  const problems = page.getByRole("alert").filter({ hasText: "too close" });
  await expect(problems).toContainText("Light: primary on background has 1.46:1, needs 3:1");
  await expect(page.getByRole("button", { name: "Download theme.json" })).toBeDisabled();

  await page.getByRole("button", { name: "Use the nearest clear accent" }).click();
  await expect(problems).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "Accent", exact: true })).not.toHaveValue(
    "#facc15",
  );
  await expect(page.getByRole("button", { name: "Download theme.json" })).toBeEnabled();
});

test("a theme the app has is loaded, changed and shown", async ({ page }) => {
  await page.goto(builder);
  await page.getByLabel("Change a theme you have").setInputFiles({
    name: "theme.json",
    mimeType: "application/json",
    buffer: readFileSync(file("theme.json")),
  });
  await expect(page.getByLabel("App name")).toHaveValue("Tansy Lane");
  const accent = page.getByRole("textbox", { name: "Accent", exact: true });
  await expect(accent).toHaveValue("#0f766e");
  await expect(page.getByText("logo.svg", { exact: true })).toBeVisible();

  const primary = (frame: FrameLocator) =>
    frame
      .locator("html")
      .evaluate((html) => getComputedStyle(html).getPropertyValue("--ink-color-primary"));
  const frame = preview(page, appScreen, "light");
  await expect.poll(() => primary(frame)).toBe("#0f766e");
  await accent.fill("#c4402f");
  await expect.poll(() => primary(frame)).toBe("#c4402f");

  await page.getByLabel("Change a theme you have").setInputFiles({
    name: "theme.json",
    mimeType: "application/json",
    buffer: Buffer.from('{ "name": "Tansy Lane", "accent": "teal" }'),
  });
  await expect(page.getByRole("alert").filter({ hasText: "not a theme" })).toContainText(
    "accent: Needs a colour written as #rrggbb",
  );
});
