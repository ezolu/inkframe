import type { Locator, Page } from "@playwright/test";
import { expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords } from "../support/layout.ts";
import { type Area, Picture } from "../support/pixels.ts";
import { press } from "../support/steps.ts";

const ink = 0x20201e;
const paper = 0xfff9f3;

const sheet = (page: Page) => page.getByRole("main");
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
const action = (page: Page) => page.getByRole("button", { name: "Add a bed" });
const dock = (page: Page) => page.getByRole("navigation").getByRole("list");

const boxOf = async (part: Locator): Promise<Area> => (await part.boundingBox())!;
const bottom = ({ y, height }: Area) => y + height;

/** Opens the frame in a window of one size, and not one as tall as its content. */
async function open(
  page: Page,
  version: (typeof versions)[number],
  [width, height]: [number, number],
  language: (typeof languages)[number] = "en",
  long = false,
): Promise<void> {
  await openExample(page, "app-frame", version, { width, language, long });
  await page.setViewportSize({ width, height });
}

const toTheEnd = (page: Page) =>
  page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
const widest = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

/** What Tab reaches, in turn, as a screen reader names it. */
async function reached(page: Page): Promise<string[]> {
  const names: string[] = [];
  for (let stop = 0; stop < 12; stop++) {
    await press(page, "Tab");
    const name = await page.evaluate(() => {
      const { activeElement: active } = document;
      if (!active || active === document.body) return "";
      return active.getAttribute("aria-label") ?? active.textContent.trim();
    });
    // Past the end a browser comes round again, or leaves the page as it was.
    if (!name || name === names[0] || name === names.at(-1)) break;
    names.push(name);
  }
  return names;
}

for (const version of versions) {
  test(`${version}: from 768px a column of 264px is beside a rounded sheet`, async ({ page }) => {
    for (const language of languages) {
      for (const [width, height] of [
        [768, 700],
        [1280, 800],
      ] as const) {
        await open(page, version, [width, height], language);
        const column = await boxOf(page.getByRole("banner"));
        const content = await boxOf(sheet(page));
        const ltr = language === "en";

        expect(column, language).toEqual({ x: ltr ? 0 : width - 264, y: 0, width: 264, height });
        expect(content.x).toBe(ltr ? 264 : 8);
        expect(content.width).toBe(width - 264 - 8);
        expect(content.y).toBe(8);
        await expect(sheet(page)).toHaveCSS("border-radius", "24px");
        await expect(page.getByRole("navigation")).toHaveCount(1);
        expect(await widest(page)).toBe(width);
      }
    }
  });

  test(`${version}: the sheet keeps its corners and the column its place while the page scrolls`, async ({
    page,
  }) => {
    for (const language of ["en", "ar"] as const) {
      await open(page, version, [1000, 320], language);
      for (const scroll of [0, 60]) {
        await page.evaluate((to) => scrollTo(0, to), scroll);
        expect((await boxOf(page.getByRole("banner"))).y).toBe(0);
        const picture = await Picture.of(page);
        const x = (from: number) => (language === "en" ? from : 999 - from);
        for (const y of [4, 10, 309, 315]) {
          expect(picture.at(x(266), y), `${language}, ${scroll}, start, ${y}`).toBe(ink);
          expect(picture.at(x(989), y), `${language}, ${scroll}, end, ${y}`).toBe(ink);
        }
        expect(picture.at(x(270), 160)).toBe(paper);
        expect(picture.at(x(985), 160)).toBe(paper);
      }
    }
  });

  test(`${version}: below 768px there is a bar of ink and a dock`, async ({ page }) => {
    for (const language of languages) {
      for (const width of [767, 320]) {
        await open(page, version, [width, 600], language);
        expect((await boxOf(page.getByRole("banner"))).width).toBe(width);
        expect(await boxOf(sheet(page))).toMatchObject({ x: 0, width });
        const floating = await boxOf(dock(page));
        expect(bottom(floating)).toBe(584);
        expect(floating.x * 2 + floating.width).toBeCloseTo(width, 0);
        await expect(page.getByRole("navigation")).toHaveCount(1);
        expect(await widest(page)).toBe(width);

        await page.evaluate(() => scrollTo(0, 120));
        expect((await boxOf(page.getByRole("banner"))).y).toBe(0);
        expect(await boxOf(dock(page))).toEqual(floating);
        const picture = await Picture.of(page);
        const corner = bottom(await boxOf(page.getByRole("banner"))) + 2;
        expect(picture.at(2, corner)).toBe(ink);
        expect(picture.at(width - 3, corner)).toBe(ink);
      }
    }
  });

  test(`${version}: the dock never hides the last action, however long its names`, async ({
    page,
  }) => {
    for (const language of languages) {
      for (const long of [false, true]) {
        for (const size of [
          [390, 844],
          [320, 480],
        ] as [number, number][]) {
          await open(page, version, size, language, long);
          await toTheEnd(page);
          const end = bottom(await boxOf(page.getByRole("main").getByRole("button")));
          expect(end, `${language}, ${size[0]}px`).toBeLessThan((await boxOf(dock(page))).y);
        }
      }
    }
    await open(page, version, [390, 700]);
    await addLongWords(page);
    await toTheEnd(page);
    const end = bottom(await boxOf(page.getByRole("main").getByRole("button")));
    expect(end).toBeLessThan((await boxOf(dock(page))).y);
    expect(await widest(page)).toBe(390);
  });

  test(`${version}: what Tab reaches is clear of the bar and the dock`, async ({ page }) => {
    await open(page, version, [390, 500]);
    await link(page, "Tansy Lane").focus();
    await page.getByRole("button", { name: "Search" }).focus();
    await page.evaluate(() => scrollTo(0, 0));
    await press(page, "Tab");

    await expect(action(page)).toBeFocused();
    expect(bottom(await boxOf(action(page)))).toBeLessThan((await boxOf(dock(page))).y);

    // And from below, where the bar at the top could be in the way.
    await sheet(page).evaluate((main) => {
      const first = document.createElement("button");
      first.textContent = "First";
      main.querySelector("h1")!.after(first);
    });
    await toTheEnd(page);
    await press(page, "Shift+Tab");
    const first = page.getByRole("button", { name: "First" });
    await expect(first).toBeFocused();
    expect((await boxOf(first)).y).toBeGreaterThan(bottom(await boxOf(page.getByRole("banner"))));
  });

  test(`${version}: going along the bars leaves the page where it is`, async ({ page }) => {
    await open(page, version, [390, 400]);
    await page.evaluate(() => scrollTo(0, 150));
    for (const part of [link(page, "Beds"), link(page, "Settings"), link(page, "Tansy Lane")]) {
      await part.focus();
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(done)));
      expect(await page.evaluate(() => scrollY)).toBe(150);
    }
  });

  test(`${version}: Tab goes in the order that is seen, on both sides of 768px`, async ({
    page,
  }) => {
    const sections = ["Beds", "Visits", "Members", "Settings"];
    const name = "Tansy Lane";
    await open(page, version, [768, 700]);
    expect(await reached(page)).toEqual([
      ...["Skip to content", name, ...sections, "Sign out", "Add a bed"],
    ]);
    await open(page, version, [767, 700]);
    expect(await reached(page)).toEqual([
      ...["Skip to content", name, "Search", "Add a bed", ...sections],
    ]);
  });

  test(`${version}: the first link goes past the navigation`, async ({ page }) => {
    for (const width of [1280, 390]) {
      await open(page, version, [width, 500]);
      const skip = link(page, "Skip to content");
      expect((await boxOf(skip)).width).toBe(1);
      await press(page, "Tab");
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Enter");
      await expect(sheet(page)).toBeFocused();
      await press(page, "Tab");
      await expect(action(page)).toBeFocused();
    }
  });

  test(`${version}: a long column scrolls by itself, and a short page fills the window`, async ({
    page,
  }) => {
    await open(page, version, [1280, 300]);
    const column = page.getByRole("banner");
    await page.getByRole("button", { name: "Sign out" }).focus();
    expect(bottom(await boxOf(page.getByRole("button", { name: "Sign out" })))).toBeLessThan(300);
    expect(await column.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => scrollY)).toBe(0);

    await sheet(page).evaluate((main) => main.firstElementChild!.remove());
    await page.setViewportSize({ width: 1280, height: 800 });
    expect((await boxOf(sheet(page))).height).toBe(784);
    await page.setViewportSize({ width: 390, height: 800 });
    expect(bottom(await boxOf(dock(page)))).toBe(784);
  });

  test(`${version}: on paper there is the content alone`, async ({ page }) => {
    await open(page, version, [1280, 800]);
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("banner")).toBeHidden();
    await expect(page.getByRole("navigation")).toBeHidden();
    expect(await boxOf(sheet(page))).toMatchObject({ x: 0, y: 0, width: 1280 });
  });

  // Only Chromium can be given the edges of a phone.
  test(`${version}: it keeps clear of a phone's notch and of its line at the bottom`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "No other browser can be given them");
    const phone = await page.context().newCDPSession(page);
    await open(page, version, [390, 700]);
    await phone.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 47, bottom: 34 } });
    await toTheEnd(page);
    const floating = await boxOf(dock(page));
    expect(bottom(floating)).toBe(700 - 34);
    expect(bottom(await boxOf(action(page)))).toBeLessThan(floating.y);
    expect((await boxOf(link(page, "Tansy Lane"))).y).toBeGreaterThanOrEqual(47);

    await page.setViewportSize({ width: 844, height: 390 });
    await phone.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { left: 47, right: 47, bottom: 21 },
    });
    await toTheEnd(page);
    expect((await boxOf(page.getByRole("banner"))).x).toBe(47);
    const content = await boxOf(sheet(page));
    expect(content.x + content.width).toBe(844 - 47 - 8);
    expect(bottom(await boxOf(action(page)))).toBeLessThan(390 - 21);
  });
}
