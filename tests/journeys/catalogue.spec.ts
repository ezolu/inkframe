// The catalogue, as a developer uses it: find a component, try it, copy it.
import { readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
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
async function fontsIn(tab: Page): Promise<void> {
  await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
  await tab.evaluate(async () => {
    await document.fonts.ready;
  });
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

    await part.getByRole("button", { name: "Undo my changes" }).click();
    await expect(preview.getByRole("button", { name: "Save changes" })).toBeVisible();
  });
}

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
    for (const query of ["", "?component=button", "?tokens=color", "?component=missing"]) {
      await tab.goto(page(query));
      expect(await violations(tab), query || "start").toEqual([]);
    }
  });
}

test("on a phone nothing is wider than the screen", async ({ page: tab }) => {
  await tab.setViewportSize(sizes.phone);
  for (const query of ["", "?component=table", "?tokens=color"]) {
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
