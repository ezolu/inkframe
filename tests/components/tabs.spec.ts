import type { Locator, Page } from "@playwright/test";
import { exampleUrl, expect, openExample, settled, test, versions } from "../support/example.ts";

const tabs = (page: Page) => page.getByRole("tab");
const shown = (page: Page) => page.getByRole("tabpanel");

/** Whether the line of tabs shows all of one, to a pixel. */
const isWhole = (tab: Locator) =>
  tab.evaluate((tab) => {
    const [box, line] = [tab.getBoundingClientRect(), tab.parentElement!.getBoundingClientRect()];
    return box.left >= line.left - 1 && box.right <= line.right + 1;
  });

for (const version of versions) {
  test(`${version}: a form shows the tab of a field that is wrong, and goes to it`, async ({
    page,
  }) => {
    await openExample(page, "tabs", version, { example: "form" });
    await expect(page.getByRole("tab", { name: "About" })).toHaveAttribute("aria-selected", "true");

    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByRole("tab", { name: "Watering" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("alert")).toHaveText("Say how many litres");
    await expect(page.getByRole("spinbutton", { name: "Litres each evening" })).toBeFocused();
  });

  test(`${version}: the arrow keys follow the direction of the line`, async ({ page }) => {
    for (const language of ["ar", "ur"] as const) {
      await openExample(page, "tabs", version, { language });
      const left = (at: number) =>
        tabs(page)
          .nth(at)
          .evaluate((tab) => tab.getBoundingClientRect().x);
      expect(await left(0)).toBeGreaterThan(await left(1));

      await tabs(page).first().focus();
      await page.keyboard.press("ArrowLeft");
      await expect(tabs(page).nth(1)).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(tabs(page).nth(0)).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(tabs(page).last()).toBeFocused();
    }
  });

  test(`${version}: a part of the page that runs the other way has its own arrow keys`, async ({
    page,
  }) => {
    await openExample(page, "tabs", version);
    await page.getByRole("tablist").evaluate((list) => (list.parentElement!.dir = "rtl"));

    await tabs(page).first().focus();
    await page.keyboard.press("ArrowLeft");

    await expect(tabs(page).nth(1)).toBeFocused();
  });

  test(`${version}: tabs that do not fit are scrolled to, whole`, async ({ page }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "tabs", version, { size: "phone", language, long: true });
      const last = tabs(page).last();
      expect(await isWhole(last), "at first").toBe(false);

      await tabs(page).first().focus();
      await page.keyboard.press("End");
      await expect(last).toBeFocused();
      await expect.poll(() => isWhole(last), "after End").toBe(true);

      await page.keyboard.press("Home");
      await expect.poll(() => isWhole(tabs(page).first()), "after Home").toBe(true);

      // Some of the last one is beyond the edge, and a finger hits the rest.
      const { x, y, width } = await last.evaluate((tab) => {
        const list = tab.parentElement!;
        const way = getComputedStyle(list).direction === "rtl" ? -1 : 1;
        list.scrollLeft = way * (list.scrollWidth - list.clientWidth - 30);
        return tab.getBoundingClientRect().toJSON() as DOMRect;
      });
      expect(await isWhole(last), "cut off").toBe(false);
      await page.mouse.click(language === "en" ? x + 8 : x + width - 8, y + 20);
      await expect(last).toHaveAttribute("aria-selected", "true");
      await expect.poll(() => isWhole(last), "after a click").toBe(true);
    }
  });

  test(`${version}: a key that the browser needs is left to it`, async ({ page }) => {
    await openExample(page, "tabs", version);
    await tabs(page).first().focus();
    await page.keyboard.press("Control+End");
    await expect(tabs(page).first()).toBeFocused();
  });
}

test("html: the address may name the tab that is shown", async ({ page }) => {
  await page.goto(`${exampleUrl("tabs", "html")}#watering`);
  await expect(shown(page)).toHaveAccessibleName("Watering");

  // A link from elsewhere on the page, to something inside another panel.
  await page.evaluate(() => {
    document.querySelector("#planting p")!.id = "beans";
    location.hash = "beans";
  });
  await expect(shown(page)).toHaveAccessibleName("Planting");
  await expect(page.locator("#beans")).toBeInViewport();
});

test("html: tabs that are added later can be set up", async ({ page }) => {
  await openExample(page, "tabs", "html");
  await page.evaluate(async () => {
    const script = "/html/inkframe/components/tabs/script.js";
    const { setUpTabs } = (await import(script)) as { setUpTabs: (tabs: Element) => void };
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="ink-tabs">
        <div role="group" aria-label="Shed" class="ink-tab-list">
          <a class="ink-tab" href="#tools">Tools</a><a class="ink-tab" href="#keys">Keys</a>
        </div>
        <section id="tools" class="ink-tab-panel">Spades</section>
        <section id="keys" class="ink-tab-panel">On the hook</section>
      </div>`,
    );
    setUpTabs(document.body.lastElementChild!);
  });
  await page.getByRole("tab", { name: "Keys" }).click();
  await expect(shown(page)).toHaveText([/Four metres/, "On the hook"]);
});

test("html: tabs that come with their roles, and nothing behind them, are set up too", async ({
  page,
}) => {
  await openExample(page, "tabs", "html");
  await page.evaluate(async () => {
    const script = "/html/inkframe/components/tabs/script.js";
    const { setUpTabs } = (await import(script)) as { setUpTabs: (tabs: Element) => void };
    // As a page that was kept has them, or one whose server wrote the roles.
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="ink-tabs">
        <div role="tablist" aria-label="Shed" class="ink-tab-list">
          <a role="tab" class="ink-tab" href="#tools">Tools</a>
          <a role="tab" class="ink-tab" href="#keys">Keys</a>
        </div>
        <section id="tools" class="ink-tab-panel">Spades</section>
        <section id="keys" class="ink-tab-panel">On the hook</section>
      </div>`,
    );
    setUpTabs(document.body.lastElementChild!);
    setUpTabs(document.body.lastElementChild!);
  });
  await expect(shown(page)).toHaveText([/Four metres/, "Spades"]);
  await page.getByRole("tab", { name: "Keys" }).click();
  await expect(shown(page)).toHaveText([/Four metres/, "On the hook"]);
});

test("html: a form shows the tab of the first field that is wrong, and goes to it", async ({
  page,
}) => {
  await openExample(page, "tabs", "html");
  await page.evaluate(() => {
    const form = document.createElement("form");
    document.querySelector(".ink-tabs")!.replaceWith(form);
    form.innerHTML = `<div class="ink-tabs">
        <div role="group" aria-label="Shed" class="ink-tab-list">
          <a class="ink-tab" href="#tools">Tools</a>
          <a class="ink-tab" href="#keys">Keys</a>
          <a class="ink-tab" href="#rent">Rent</a>
        </div>
        <section id="tools" class="ink-tab-panel">Spades</section>
        <section id="keys" class="ink-tab-panel">
          <div class="ink-field">
            <label class="ink-field-label" for="hook">Hook</label>
            <input class="ink-input" id="hook" required data-value-missing="Say which hook" />
          </div>
        </section>
        <section id="rent" class="ink-tab-panel">
          <div class="ink-field">
            <label class="ink-field-label" for="paid">Paid until</label>
            <input class="ink-input" id="paid" required />
          </div>
        </section>
      </div>
      <button class="ink-button">Save</button>`;
  });
  await page.evaluate(async () => {
    const script = "/html/inkframe/components/tabs/script.js";
    const { setUpTabs } = (await import(script)) as { setUpTabs: (tabs: Element) => void };
    setUpTabs(document.querySelector(".ink-tabs")!);
  });
  await expect(page.getByRole("tab", { name: "Tools" })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("tab", { name: "Keys" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("alert")).toHaveText("Say which hook");
  await expect(page.getByRole("textbox", { name: "Hook" })).toBeFocused();
});

test.describe("html without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every panel is there, and its link leads to it", async ({ page }) => {
    await page.goto(exampleUrl("tabs", "html"));
    for (const text of [/Four metres/, /Beans in May/, /Every second evening/, /far corner/]) {
      await expect(page.getByText(text)).toBeVisible();
    }
    await page.getByRole("link", { name: "Notes" }).click();
    await expect(page).toHaveURL(/#notes$/);
  });
});

test("html: where the script never comes, each link shows its own panel", async ({ page }) => {
  await page.route("**/components/tabs/script.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  );
  await page.goto(exampleUrl("tabs", "html"));
  await settled(page);
  await expect(page.getByText(/Four metres/)).toBeVisible();
  await expect(page.getByText(/far corner/)).toBeHidden();

  await page.getByRole("link", { name: "Notes" }).click();

  await expect(page.getByText(/far corner/)).toBeVisible();
  await expect(page.getByText(/Four metres/)).toBeHidden();
});
