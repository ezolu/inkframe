// The catalogue, as a developer uses it: find a component, try it, copy it.
import { readFileSync } from "node:fs";
import { type Locator, type Page, test as plainTest } from "@playwright/test";
import { violations } from "../checks/wcag.ts";
import { appearances, expect, setAppearance, sizes, test } from "../support/example.ts";
import { allRecords, recordOf } from "../support/records.ts";

const catalogue = "/catalogue/";
const page = (query = "") => `${catalogue}${query}`;

/** A clipboard that keeps what is written to it. */
async function keepCopies(tab: Page): Promise<void> {
  await tab.addInitScript(() => {
    const written: string[] = [];
    (window as unknown as { written: string[] }).written = written;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void written.push(text) },
    });
  });
}

const copies = (tab: Page) =>
  tab.evaluate(() => (window as unknown as { written: string[] }).written);

/** The file that the browser checks open, and that a clean app is built from. */
const testedFile = (name: string, file: string) =>
  readFileSync(new URL(`../../examples/components/${name}/${file}`, import.meta.url), "utf8");

/**
 * Waits for the page and its fonts. A page waits for its release's metadata before
 * it shows anything, and Firefox reports a font that the next page stopped as an error.
 */
/**
 * Waits for the fonts of the page and of the frames it has opened. Firefox reports
 * one that a page leaves before it has come. A frame not opened yet is not waited for.
 */
async function fontsIn(tab: Page): Promise<void> {
  await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
  const ready = () => document.fonts.ready.then(() => undefined);
  await tab.evaluate(ready);
  const opened = tab.frames().filter((frame) => frame !== tab.mainFrame() && frame.url());
  const gone = new Promise<void>((done) => setTimeout(done, 2000));
  await Promise.all(
    opened.map((frame) => Promise.race([frame.evaluate(ready).catch(() => {}), gone])),
  );
}

test("every page says it is a private preview", async ({ page: tab }) => {
  for (const query of ["", "?component=button", "?tokens=color"]) {
    await tab.goto(page(query));
    await expect(tab.getByText("Private preview", { exact: false }).first()).toBeVisible();
    await fontsIn(tab);
  }
  await expect(tab).toHaveTitle(/private preview/i);
});

test("every component record has a page, found from the start", async ({ page: tab }) => {
  await tab.goto(page());
  const list = tab.getByRole("list", { name: "Components" });
  for (const record of allRecords) {
    await expect(list.getByRole("link", { name: record.name, exact: true })).toHaveAttribute(
      "href",
      `?component=${record.name}`,
    );
  }
  await list.getByRole("link", { name: "icon-button", exact: true }).click();
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("icon-button");
});

test("a page shows everything its record says", async ({ page: tab }) => {
  const record = recordOf("button");
  await tab.goto(page("?component=button"));
  await expect(tab.getByText(record.use)).toBeVisible();
  const table = (name: string) => tab.getByRole("table", { name });
  for (const { name, type } of record.properties) {
    await expect(
      table("Properties").getByRole("row", { name: new RegExp(`^${name} `) }),
    ).toContainText(type);
  }
  await expect(table("Events")).toContainText("onClick");
  for (const { name } of record.variables) {
    await expect(table("CSS variables")).toContainText(name);
  }
  await expect(table("Keyboard")).toContainText("Moves to the button");
  for (const list of ["accessibility", "recommended", "mistakes"] as const) {
    for (const line of record[list])
      await expect(tab.getByText(line, { exact: true })).toBeVisible();
  }
});

test("each property name and its full type share one line", async ({ page: tab }) => {
  for (const component of ["progress", "button"]) {
    await tab.goto(page(`?component=${component}`));
    await fontsIn(tab);
    const properties = tab.getByRole("table", { name: "Properties" });
    const rows = properties.locator("tbody tr");
    await expect(rows).toHaveCount(recordOf(component).properties.length);
    for (const width of [1280, 390]) {
      await tab.setViewportSize({ width, height: 900 });
      const wrapped = await rows.evaluateAll((elements) =>
        elements.flatMap((row) => {
          const [name, type] = row.querySelectorAll("code");
          if (!name || !type) throw new Error("Missing property name or type");
          const a = name.getClientRects();
          const b = type.getClientRects();
          return a.length === 1 && b.length === 1 && a.item(0)?.top === b.item(0)?.top
            ? []
            : [name.textContent];
        }),
      );
      expect(wrapped, `${component} at ${width}px`).toEqual([]);
    }
  }
});

// Without the page's own checks, since the browser reports what it could not fetch.
plainTest("a catalogue whose metadata cannot be read says so", async ({ page: tab }) => {
  await tab.route(/\/catalogue\.json$/, (route) => route.fulfill({ status: 404 }));
  await tab.goto(page("?component=button"));
  await expect(tab.getByRole("alert")).toContainText("could not be read");
});

test("a component without a record is said to be missing", async ({ page: tab }) => {
  await tab.goto(page("?component=no-such-thing"));
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("No such component");
  await expect(tab.getByRole("link", { name: "Every component" })).toBeVisible();
});

/** Copies once the preview is in, which may make the page taller and move the button. */
async function copyFrom(part: Locator, version: string): Promise<void> {
  const preview = part.frameLocator(`iframe[title="Preview of the ${version}"]`);
  await expect(preview.locator("body > *").first()).toBeAttached();
  const copy = part.getByRole("button", { name: `Copy the ${version}` });
  await expect(async () => {
    await copy.click();
    await expect(copy).toHaveAttribute("data-copied", "", { timeout: 1000 });
  }).toPass();
}

test("what a reader copies is exactly the example the checks run", async ({ page: tab }) => {
  await keepCopies(tab);
  for (const name of ["button", "file-upload", "tabs"]) {
    const record = recordOf(name);
    await tab.goto(page(`?component=${name}`));
    for (const example of record.examples) {
      const part = tab.getByRole("region", { name: example.shows, exact: true });
      // HTML or React is for the whole page, and the last example left React.
      await part.getByRole("tab", { name: "HTML" }).click();
      await copyFrom(part, "HTML");
      await part.getByRole("tab", { name: "React" }).click();
      await copyFrom(part, "React");
      await expect
        .poll(() => copies(tab))
        .toEqual([testedFile(name, `${example.id}.html`), testedFile(name, `${example.id}.tsx`)]);
      await tab.evaluate(() => ((window as unknown as { written: string[] }).written.length = 0));
    }
  }
});

for (const version of ["HTML", "React"]) {
  test(`the ${version} preview shows an edited example`, async ({ page: tab }) => {
    await tab.goto(page("?component=button"));
    const part = tab.getByRole("region", { name: "The main action of a form", exact: true });
    await part.getByRole("tab", { name: version }).click();
    const preview = part.frameLocator(`iframe[title="Preview of the ${version}"]`);
    await expect(preview.getByRole("button", { name: "Save changes" })).toBeVisible();

    await part.getByText("Edit this example").click();
    const editor = part.getByRole("textbox", { name: `The ${version}` });
    await editor.fill((await editor.inputValue()).replace("Save changes", "Send it now"));
    await expect(preview.getByRole("button", { name: "Send it now" })).toBeVisible();

    await editor.fill(`${await editor.inputValue()}<`);
    await expect(preview.getByRole("alert")).toBeVisible();

    await editor.fill((await editor.inputValue()).slice(0, -1));
    await expect(preview.getByRole("button", { name: "Send it now" })).toBeVisible();
    // A state is brought about in the example as the checks run it, edited or not. A
    // state's frame takes the focus as it acts, so the editing is done by then.
    const hover = tab.locator(`iframe[title="Preview of hover, in ${version}"]`);
    await hover.scrollIntoViewIfNeeded();
    await expect(hover.contentFrame().getByRole("button", { name: "Save changes" })).toBeVisible();

    await part.getByRole("button", { name: "Undo my changes" }).click();
    await expect(preview.getByRole("button", { name: "Save changes" })).toBeVisible();
  });
}

test("a state brought about in its preview leaves the page where the reader has it", async ({
  page: tab,
}) => {
  let letThrough!: () => void;
  const held = new Promise<void>((resolve) => (letThrough = resolve));
  let asked!: () => void;
  const opening = new Promise<void>((resolve) => (asked = resolve));
  await tab.route(/preview\.html\?.*&state=/, async (route) => {
    if (new URL(route.request().url()).searchParams.get("state") === "focus") asked();
    await held;
    await route.continue();
  });
  await tab.goto(page("?component=tabs"));
  // A state's frame opens once the reader comes near it, and may act once they have gone on.
  const frame = tab.locator('iframe[title="Preview of focus, in HTML"]');
  await frame.scrollIntoViewIfNeeded();
  await opening;
  await tab.evaluate(() => scrollTo(0, 0));
  letThrough();
  const about = frame.contentFrame().getByRole("tab", { name: "About" });
  await expect(about).toHaveAttribute("data-catalogue-state", /focus-visible/);
  expect(await tab.evaluate(() => scrollY)).toBe(0);
});

test("focus in a preview that fills a screen scrolls the preview, and not the page", async ({
  page: tab,
}) => {
  await tab.setViewportSize({ width: 1280, height: 600 });
  // On a phone the section is taller than its frame, and scrolls inside it.
  await tab.goto(page("?component=app-frame&width=390"));
  const region = tab.getByRole("region", { name: "One section of an app", exact: true });
  const frame = region.locator('iframe[title="Preview of the HTML"]');
  await frame.scrollIntoViewIfNeeded();
  const before = await tab.evaluate(() => scrollY);
  // The last thing that takes focus, below the frame's 560px.
  const shown = await frame
    .contentFrame()
    .locator("html")
    .evaluate(() => {
      const all = [
        ...document.querySelectorAll<HTMLElement>("main a[href], main button, main input"),
      ];
      const last = all.filter((each) => each.checkVisibility()).at(-1)!;
      last.focus();
      const { top, bottom } = last.getBoundingClientRect();
      return { top, bottom, height: innerHeight, focused: document.activeElement === last };
    });
  expect(shown.focused).toBe(true);
  expect(shown.bottom).toBeLessThanOrEqual(shown.height);
  expect(shown.top).toBeGreaterThanOrEqual(0);
  expect(await tab.evaluate(() => scrollY)).toBe(before);
});

test("an HTML preview runs the component's script", async ({ page: tab }) => {
  await tab.goto(page("?component=tabs"));
  const preview = tab
    .getByRole("region", { name: recordOf("tabs").examples[0]!.shows })
    .frameLocator("iframe");
  await expect(preview.getByRole("tab", { name: "About" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("a token page shows the generated values", async ({ page: tab }) => {
  const { tokens } = (await import("../../packages/core/src/generated/tokens.ts")) as {
    tokens: Record<string, { property: string; light: string; dark: string }>;
  };
  await tab.goto(page("?tokens=color"));
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("The color tokens");
  const primary = tokens["color-primary"]!;
  const rowOf = (property: string) =>
    tab.getByRole("row").filter({ has: tab.getByText(property, { exact: true }) });
  const row = rowOf(primary.property);
  await expect(row).toContainText(primary.light);
  await expect(row).toContainText(primary.dark);
  await tab.getByRole("link", { name: "space", exact: true }).click();
  await expect(rowOf("--ink-space-4")).toContainText(tokens["space-4"]!.light);
});

for (const appearance of appearances) {
  test(`the catalogue meets WCAG 2.2 AA, ${appearance}`, async ({ page: tab }) => {
    await setAppearance(tab, appearance);
    for (const query of [
      "",
      "?component=button",
      "?tokens=color",
      "?component=missing",
      "?theme",
    ]) {
      await tab.goto(page(query));
      await fontsIn(tab);
      expect(await violations(tab), query || "start").toEqual([]);
    }
  });
}

test("on a phone nothing is wider than the screen", async ({ page: tab }) => {
  await tab.setViewportSize(sizes.phone);
  for (const query of ["", "?component=table", "?tokens=color", "?theme"]) {
    await tab.goto(page(query));
    await fontsIn(tab);
    const width = await tab.evaluate(() => document.documentElement.scrollWidth);
    expect(width, query || "start").toBeLessThanOrEqual(sizes.phone.width);
  }
});

test("the keyboard reaches a component, its preview and its copy button", async ({ page: tab }) => {
  await keepCopies(tab);
  await tab.goto(page());
  const link = tab.getByRole("link", { name: "button", exact: true });
  for (
    let presses = 0;
    presses < 20 && !(await link.evaluate((it) => it === document.activeElement));
    presses++
  ) {
    await tab.keyboard.press("Tab");
  }
  await tab.keyboard.press("Enter");
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("button");
  const copy = tab.getByRole("button", { name: "Copy the HTML" }).first();
  for (
    let presses = 0;
    presses < 30 && !(await copy.evaluate((it) => it === document.activeElement));
    presses++
  ) {
    await tab.keyboard.press("Tab");
  }
  await tab.keyboard.press("Enter");
  await expect.poll(() => copies(tab)).toEqual([testedFile("button", "example.html")]);
});

/** The frame of one example's preview, on a component's page. */
const previewOf = (tab: Page, shows: string, version = "HTML") =>
  tab
    .getByRole("region", { name: shows, exact: true })
    .frameLocator(`iframe[title="Preview of the ${version}"]`);

const settings = (tab: Page) => tab.getByRole("group", { name: "Preview settings" });
const choose = (tab: Page, setting: string, option: string) =>
  settings(tab)
    .getByRole("radiogroup", { name: setting })
    .getByRole("radio", { name: option })
    .check();

test("the settings change the previews alone, and a link keeps them", async ({ page: tab }) => {
  await tab.goto(page("?component=button"));
  await tab.getByText("Preview settings", { exact: true }).click();
  await choose(tab, "Screen", "390px");
  await choose(tab, "Language", "العربية");
  await choose(tab, "Appearance", "Dark");
  await choose(tab, "Text", "Long");
  await expect(tab).toHaveURL(/[?&]width=390&language=ar&appearance=dark&long=(&|$)/);

  for (const shown of [tab.url(), undefined]) {
    if (shown) await tab.goto(shown);
    const preview = previewOf(tab, "The main action of a form");
    await expect(
      preview.getByRole("button", { name: recordOf("button").text["Save changes"]!.long!.ar }),
    ).toBeVisible();
    const inFrame = await preview.locator("html").evaluate((html: HTMLElement) => ({
      lang: html.lang,
      dir: html.dir,
      appearance: html.dataset.inkAppearance,
      width: innerWidth,
    }));
    expect(inFrame).toEqual({ lang: "ar", dir: "rtl", appearance: "dark", width: 390 });
    const outside = await tab
      .locator("html")
      .evaluate((html: HTMLElement) => [html.lang, html.dir, html.dataset.inkAppearance]);
    expect(outside).toEqual(["en", "", undefined]);
    await expect(tab.getByRole("button", { name: "Copy the HTML" }).first()).toBeVisible();
  }
});

function clippedSamples(frames: Element[]) {
  return frames.flatMap((element) => {
    const frame = element as HTMLIFrameElement;
    const body = frame.contentDocument?.body;
    const card = frame.parentElement!.getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    if (
      !body?.childElementCount ||
      !box.width ||
      !box.height ||
      getComputedStyle(frame).opacity === "0"
    )
      return [`${frame.title} is not visible`];
    // Allow a pixel for rounding a scaled frame to the screen.
    if (body.scrollWidth > frame.clientWidth + 1 || body.scrollHeight > frame.clientHeight + 1)
      return [
        `${frame.title} is ${body.scrollWidth}×${body.scrollHeight} in a ${frame.clientWidth}×${frame.clientHeight} frame`,
      ];
    if (
      box.left < card.left - 1 ||
      box.right > card.right + 1 ||
      box.top < card.top - 1 ||
      box.bottom > card.bottom + 1
    )
      return [`${frame.title} overflows its card`];
    return [];
  });
}

test("every sample fits its card on a phone and a desktop", async ({ page: tab }) => {
  await tab.emulateMedia({ reducedMotion: "reduce" });
  await tab.goto(page());
  const samples = tab.getByRole("list", { name: "Components" }).locator("iframe");
  await expect(samples).toHaveCount(allRecords.length);
  // Include the cards below the fold without scrolling the whole catalogue.
  await samples.evaluateAll((frames) => {
    for (const frame of frames) (frame as HTMLIFrameElement).loading = "eager";
  });
  for (const width of [320, 390, 541, 768, 991, 1440]) {
    await tab.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => samples.evaluateAll(clippedSamples), { message: `Samples at ${width}px` })
      .toEqual([]);
  }
});

test("the index keeps the app name and navigation labels whole", async ({ page: tab }) => {
  await tab.goto(page());
  const frame = tab.locator(`iframe[title="${recordOf("top-navigation").examples[0]!.shows}"]`);
  await frame.scrollIntoViewIfNeeded();
  const links = frame.contentFrame().locator("header a");
  await expect(links).toHaveCount(4);
  await expect.poll(() => links.evaluateAll(wrappedLabels)).toEqual([]);
});

function wrappedLabels(links: Element[]) {
  return links.flatMap((link) => {
    const text = document.createRange();
    text.selectNodeContents(link);
    return text.getClientRects().length !== 1 ? [link.textContent] : [];
  });
}

for (const version of ["HTML", "React"]) {
  test(`the ${version} top navigation preview keeps each label on one line`, async ({
    page: tab,
  }) => {
    await tab.goto(page(`?component=top-navigation&version=${version.toLowerCase()}`));
    for (const { shows } of recordOf("top-navigation").examples) {
      const preview = previewOf(tab, shows, version);
      const header = preview.getByRole("banner");
      await expect(header).toBeVisible();
      await header.evaluate(() => document.fonts.ready.then(() => undefined));
      const wrapped = await header.getByRole("link").evaluateAll(wrappedLabels);
      expect(wrapped, shows).toEqual([]);
    }
  });
}

test("width-dependent examples use the available space in HTML and React", async ({
  page: tab,
}) => {
  for (const name of ["pagination", "grid", "skeleton"]) {
    for (const version of ["html", "react"]) {
      await tab.goto(page(`preview.html?name=${name}&example=example&version=${version}`));
      const example = tab.locator(
        version === "html" ? "body > :first-child" : "#root > :first-child",
      );
      await expect(example).toBeAttached();
      expect(
        await example.evaluate((el) => el.clientWidth / innerWidth),
        `${name} in ${version}`,
      ).toBeGreaterThan(0.9);
    }
  }
});

test("the smallest phone keeps pagination labels whole without widening the page", async ({
  page: tab,
}) => {
  await tab.setViewportSize({ width: 320, height: 720 });
  await tab.goto(page("?component=pagination&version=react"));
  const preview = previewOf(tab, recordOf("pagination").examples[0]!.shows, "React");
  const previous = preview.getByRole("link", { name: "Previous" });
  await expect(previous).toBeVisible();
  expect(
    await previous.evaluate((link) => {
      const text = document.createRange();
      text.selectNodeContents(link.lastChild!);
      return text.getClientRects().length;
    }),
  ).toBe(1);
  expect(await tab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("a narrow preview has the layout of a phone that wide", async ({ page: tab }) => {
  await tab.goto(page("?component=app-frame&width=390"));
  const phone = previewOf(tab, recordOf("app-frame").examples[0]!.shows).locator("html");
  expect(
    await phone.evaluate(() => [innerWidth, matchMedia("(min-width: 768px)").matches]),
  ).toEqual([390, false]);
  await tab.getByText("Preview settings", { exact: true }).click();
  await choose(tab, "Screen", "1280px");
  const desk = previewOf(tab, recordOf("app-frame").examples[0]!.shows).locator("html");
  await expect
    .poll(() => desk.evaluate(() => [innerWidth, matchMedia("(min-width: 768px)").matches]))
    .toEqual([1280, true]);
});

test("the reading direction is chosen apart from the language", async ({ page: tab }) => {
  await tab.goto(page("?component=button&dir=rtl"));
  const html = previewOf(tab, "The main action of a form").locator("html");
  await expect(html).toHaveAttribute("dir", "rtl");
  await expect(html).toHaveAttribute("lang", "en");
  await expect(
    previewOf(tab, "The main action of a form").getByRole("button", { name: "Save changes" }),
  ).toBeVisible();
});

test("a direction the catalogue does not know is not put on a preview", async ({ page: tab }) => {
  await tab.goto(`${catalogue}preview.html?name=button&example=example&language=ar&dir=sideways`);
  await expect(tab.getByRole("button")).toBeVisible();
  await expect(tab.locator("html")).toHaveAttribute("dir", "rtl");
});

test("HTML and React are previewed under the same conditions", async ({ page: tab }) => {
  await tab.goto(page("?component=button&language=ur"));
  const part = tab.getByRole("region", { name: "The main action of a form", exact: true });
  await part.getByRole("tab", { name: "React" }).click();
  await expect(tab).toHaveURL(/version=react/);
  const react = previewOf(tab, "The main action of a form", "React");
  await expect(
    react.getByRole("button", { name: recordOf("button").text["Save changes"]!.ur }),
  ).toBeVisible();
  await expect(react.locator("html")).toHaveAttribute("dir", "rtl");
  await tab.getByText("Preview settings", { exact: true }).click();
  // Every example and every state of the page follows.
  await expect(
    tab.getByRole("radiogroup", { name: "Made with" }).getByRole("radio", { name: "React" }),
  ).toBeChecked();
  await expect(
    tab
      .getByRole("region", { name: "The three sizes", exact: true })
      .getByRole("tab", { name: "React" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("a page shows each kind of state its component has, and no other", async ({ page: tab }) => {
  await tab.goto(page("?component=button"));
  const states = tab.getByRole("region", { name: "States", exact: true });
  const kinds = states.getByRole("heading", { level: 3 });
  await expect(kinds).toHaveText(["Default", "Hover", "Active", "Focus", "Disabled", "Loading"]);

  // Each frame of a state opens once it is near, and is looked at there.
  const shown = (state: string) =>
    states
      .getByRole("region", { name: state, exact: true })
      .frameLocator("iframe")
      .getByRole("button", { name: "Save changes" });
  const background = (button: Locator) =>
    button.evaluate((it) => getComputedStyle(it).backgroundColor);
  for (const state of ["rest", "hover", "focus"]) {
    await states.getByRole("region", { name: state, exact: true }).scrollIntoViewIfNeeded();
    await expect(shown(state)).toBeVisible();
  }
  await expect
    .poll(async () => background(shown("hover")))
    .not.toBe(await background(shown("rest")));
  await expect(shown("focus")).toBeFocused();
  await expect
    .poll(() => shown("focus").evaluate((it) => getComputedStyle(it).outlineStyle))
    .not.toBe("none");
});

test("a state of no kind is shown after the kinds, and empty and error by their records' words", async ({
  page: tab,
}) => {
  await tab.goto(page("?component=combobox"));
  const states = tab.getByRole("region", { name: "States", exact: true });
  await expect(states.getByRole("heading", { level: 3 })).toHaveText([
    "Default",
    "Hover",
    "Focus",
    "Loading",
    "Empty",
    "Error",
    "Other states",
  ]);
  await states.getByRole("region", { name: "no-results", exact: true }).scrollIntoViewIfNeeded();
  await expect(
    states
      .getByRole("region", { name: "no-results", exact: true })
      .frameLocator("iframe")
      .getByRole("combobox", { name: "Herb" }),
  ).toHaveValue("zz");
});

test("every setting is changed by keyboard", async ({ page: tab }) => {
  await tab.goto(page("?component=button"));
  await tab.getByText("Preview settings", { exact: true }).click();
  const screen = settings(tab).getByRole("radiogroup", { name: "Screen" });
  await screen.getByRole("radio", { name: "Page" }).focus();
  await tab.keyboard.press("ArrowRight");
  await expect(screen.getByRole("radio", { name: "320px" })).toBeChecked();
  await tab.keyboard.press("Tab");
  await expect(
    settings(tab)
      .getByRole("radiogroup", { name: "Language" })
      .getByRole("radio", { name: "English" }),
  ).toBeFocused();
  await tab.keyboard.press("ArrowRight");
  await expect(tab).toHaveURL(/width=320&language=ar/);
});

test("a shared preset follows a keyboard search and the Markdown matches the release", async ({
  page: tab,
}) => {
  await tab.goto(page("?accent=violet&mode=dark"));
  await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(tab).toHaveURL(page());
  await tab.keyboard.press("Control+k");
  const search = tab.getByRole("dialog").getByLabel("Search catalogue");
  await expect(search).toBeFocused();
  await search.fill("button");
  await search.press("Enter");
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("button");
  await expect(tab.locator("html")).toHaveAttribute("data-ink-appearance", "dark");
  await expect(tab.getByRole("radio", { name: "violet" })).toBeChecked();
  const reference = await tab.request.get(page("components/button/index.md"));
  expect(await reference.text()).toContain(testedFile("button", "example.tsx"));
});
