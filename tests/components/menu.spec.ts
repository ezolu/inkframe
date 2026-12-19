import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

const boxes = (page: Page) =>
  page.evaluate(() => {
    const box = (element: Element) => element.getBoundingClientRect();
    const trigger = box(document.querySelector("[popovertarget]")!);
    const menu = box(document.querySelector(".ink-menu")!);
    return { trigger, menu, width: document.documentElement.clientWidth, height: innerHeight };
  });

for (const version of versions) {
  test(`${version}: it opens under its button, from the start of the line in either direction`, async ({
    page,
  }) => {
    await openExample(page, "menu", version);
    await page.getByRole("button", { name: "Bed actions" }).click();
    await expect
      .poll(async () => {
        const { menu, trigger } = await boxes(page);
        return [menu.top >= trigger.bottom, Math.round(menu.left - trigger.left)];
      })
      .toEqual([true, 0]);

    await openExample(page, "menu", version, { language: "ar" });
    // Moved to the end of the line, where the menu has room under it.
    await page.evaluate(() =>
      document
        .querySelector<HTMLElement>("[popovertarget]")!
        .style.setProperty("margin-inline-start", "60%"),
    );
    await page.getByRole("button").first().click();
    await expect
      .poll(async () => {
        const { menu, trigger } = await boxes(page);
        return Math.round(menu.right - trigger.right);
      })
      .toBe(0);
  });

  test(`${version}: it takes no pointer until it is beside its button`, async ({ page }) => {
    await openExample(page, "menu", version);
    const pointed = await page.evaluate(async () => {
      const trigger = document.querySelector<HTMLElement>("[popovertarget]")!;
      const menu = document.querySelector(".ink-menu")!;
      const at = (element: Element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return document.elementFromPoint(x + width / 2, y + height / 2);
      };
      trigger.click();
      // Open, and not yet placed: that takes until the next frame.
      const first = menu.matches(":popover-open") && trigger.contains(at(trigger));
      await new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)));
      return { first, then: menu.contains(at(menu)) };
    });
    expect(pointed).toEqual({ first: true, then: true });
  });

  test(`${version}: near the corner of the page it stays inside it`, async ({ page }) => {
    await openExample(page, "menu", version);
    await page.evaluate(() => {
      const trigger = document.querySelector<HTMLElement>("[popovertarget]")!;
      Object.assign(trigger.style, {
        position: "fixed",
        insetBlockEnd: "4px",
        insetInlineEnd: "4px",
      });
    });
    await page.getByRole("button", { name: "Bed actions" }).click();
    await expect.poll(async () => (await boxes(page)).menu.top).toBeGreaterThan(0);
    const { trigger, menu, width, height } = await boxes(page);
    expect(menu.bottom).toBeLessThanOrEqual(trigger.top);
    expect(menu.right).toBeLessThanOrEqual(width);
    expect(menu.top).toBeGreaterThanOrEqual(0);
    expect(menu.bottom).toBeLessThanOrEqual(height);
  });
}

test("a menu opened from the top bar has the page's focus ring, and not the ink's", async ({
  page,
}) => {
  await openExample(page, "menu", "html");
  const ring = await page.evaluate(() => {
    const ink = document.createElement("header");
    ink.className = "ink-top-bar";
    document.body.append(ink);
    ink.append(...document.querySelectorAll("[popovertarget], .ink-menu"));
    const style = (element: Element) =>
      getComputedStyle(element).getPropertyValue("--ink-color-ring").trim();
    return { page: style(document.body), ink: style(ink), menu: style(ink.lastElementChild!) };
  });
  expect(ring.ink).not.toBe(ring.page);
  expect(ring.menu).toBe(ring.page);
});
