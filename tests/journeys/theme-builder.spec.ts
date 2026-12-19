// The theme builder of the catalogue, as a designer uses it: choose an app's name,
// logo, accent and fonts, see them on its screens, fix what is too close, and take
// away the files that both example apps then wear as the preview showed them.
import { readFileSync } from "node:fs";
import type { Download, FrameLocator, Locator, Page } from "@playwright/test";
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
import { rebuiltReact, serveReact, type ThemeFiles } from "../support/rebuilt.ts";

const builder = "/catalogue/?theme";
const file = (name: string) => new URL(`../../examples/theme/${name}`, import.meta.url);
/** A logo of the designer's own, unlike the example app's, in one colour. */
const logo = (name: string, fill: string) => ({
  name,
  mimeType: "image/svg+xml",
  buffer: Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill}"><rect width="24" height="24" rx="6" /></svg>`,
  ),
});

/** The colours that a theme sets, as the page has them. */
const themed = ["primary", "primary-hover", "primary-soft", "link", "ring", "sidebar-primary"];

interface Seen {
  colours: string[];
  /** The fill of the main action, as people see it. */
  fill: string;
  name: string;
  /** The middle of the logo beside the name in the navigation, which is ink in both appearances. */
  logo: number;
  heading: string;
}

/** The colour that a part shows at its middle, as 0xrrggbb. */
async function centre(part: Locator): Promise<number> {
  await part.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await part.boundingBox())!;
  const area = { x: Math.floor(x), y: Math.floor(y), width, height };
  return (await Picture.of(part.page(), area)).at(x + width / 2, y + height / 2);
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
    logo: await centre(appName.locator(".ink-app-name-logo")),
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

async function exportTheme(page: Page): Promise<ThemeFiles> {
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
async function wear(page: Page, version: string, theme: ThemeFiles): Promise<() => void> {
  if (version === "html") {
    // The HTML app loads theme.css, and takes its name from theme.json.
    await page.route(/\/html\/theme\/theme\.css$/, (route) =>
      route.fulfill({ contentType: "text/css", body: theme.css }),
    );
    await page.route(/\/html\/theme\/theme\.json$/, (route) =>
      route.fulfill({ contentType: "application/json", body: theme.json }),
    );
    return () => {};
  }
  // The React app's build puts both in itself, so it is built again with them.
  const { folder, remove } = await rebuiltReact(theme);
  await serveReact(page, folder);
  return remove;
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
  await page.getByLabel("Logo for a light ground").setInputFiles(logo("quince.svg", "#4f46e5"));
  await page.getByLabel("Logo for a dark ground").setInputFiles(logo("quince-dark.svg", "#c7d2fe"));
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
  // The designer's logo for a dark ground, since the navigation is ink in both.
  expect(shown.get("light")!.logo).toBe(0xc7d2fe);
  // And the one for a light ground where the name is on the page's own ground.
  const entry = preview(page, "Signing in, on the page's own ground", "light");
  expect(await centre(entry.locator(".ink-app-name-logo").first())).toBe(0x4f46e5);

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
    const remove = await wear(page, version, theme);
    for (const appearance of appearances) {
      await setAppearance(page, appearance);
      await page.goto(`/${version}/index.html`);
      await settled(page);
      await expect
        .poll(() => seen(page, "Save changes"), { message: `${version}, ${appearance}` })
        .toEqual(shown.get(appearance));
    }
    await page.unrouteAll();
    remove();
  }
});

test("logos chosen together are both kept", async ({ page }) => {
  await page.goto(builder);
  const light = await page.getByLabel("Logo for a light ground").elementHandle();
  const dark = await page.getByLabel("Logo for a dark ground").elementHandle();
  // Both chosen before either file is read, as a quick hand or a slow disk may.
  await page.evaluate(
    (inputs) => {
      for (const [input, fill] of inputs) {
        const files = new DataTransfer();
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill}"><rect width="24" height="24" /></svg>`;
        files.items.add(new File([svg], `${fill}.svg`, { type: "image/svg+xml" }));
        (input as HTMLInputElement).files = files.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
    [
      [light!, "#4f46e5"],
      [dark!, "#c7d2fe"],
    ] as const,
  );
  await expect(page.getByRole("button", { name: /^Take away/ })).toHaveCount(2);
  const { json } = await exportTheme(page);
  expect(Object.keys(JSON.parse(json).logo as object)).toEqual(["light", "dark"]);
});

test("what is wrong is said at the field that holds it", async ({ page }) => {
  await page.goto(builder);
  const accent = page.getByRole("textbox", { name: "Accent", exact: true });
  const dark = page.getByRole("textbox", { name: "Accent in Dark", exact: true });
  await accent.fill("#4f46e5");
  await dark.fill("#92");
  await dark.blur();
  await expect(dark).toHaveAccessibleDescription(/Needs a colour written as #rrggbb/);
  await expect(accent).not.toHaveAccessibleDescription(/Needs/);

  await page
    .getByLabel("Logo for a dark ground", { exact: true })
    .setInputFiles(logo("quince-dark.svg", "#c7d2fe"));
  await expect(
    page.getByLabel("Logo for a light ground", { exact: true }),
  ).toHaveAccessibleDescription(/Needs the address of an image file/);
  await expect(
    page.getByLabel("Logo for a dark ground", { exact: true }),
  ).not.toHaveAccessibleDescription(/Needs/);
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

  // A family that the app serves itself is kept, and shown as chosen.
  await page.getByLabel("Change a theme you have").setInputFiles({
    name: "theme.json",
    mimeType: "application/json",
    buffer: Buffer.from('{ "name": "Tansy Lane", "fonts": { "heading": "Fraunces" } }'),
  });
  await expect(page.getByLabel("Font for headings")).toHaveValue("Fraunces");
  await expect(page.getByLabel("Font for headings").locator("option:checked")).toHaveText(
    "Fraunces",
  );

  await page.getByLabel("Change a theme you have").setInputFiles({
    name: "theme.json",
    mimeType: "application/json",
    buffer: Buffer.from('{ "name": "Tansy Lane", "accent": "teal" }'),
  });
  await expect(page.getByRole("alert").filter({ hasText: "not a theme" })).toContainText(
    "accent: Needs a colour written as #rrggbb",
  );
});
