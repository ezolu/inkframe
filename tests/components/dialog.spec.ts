import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

const box = (page: Page) =>
  page.getByRole("dialog").evaluate((dialog) => {
    const { left, right } = dialog.getBoundingClientRect();
    return { left, right, width: document.documentElement.clientWidth };
  });

for (const version of versions) {
  test(`${version}: the page behind stays where it is, and does not scroll`, async ({ page }) => {
    await openExample(page, "dialog", version);
    await page.evaluate(() => {
      document.body.style.minHeight = "3000px";
      scrollTo(0, 200);
    });
    // A click from a script, since a pointer's would scroll the button into sight.
    await page.getByRole("button", { name: "Rename bed" }).dispatchEvent("click");
    await page.mouse.wheel(0, 600);

    await expect.poll(() => page.evaluate(() => scrollY)).toBe(200);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe(
      "hidden",
    );

    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe(
      "visible",
    );
  });

  test(`${version}: a drawer opens at the end of the line, which is the left in Arabic`, async ({
    page,
  }) => {
    await openExample(page, "dialog", version, { example: "drawer" });
    await page.getByRole("button", { name: "Bed details" }).click();
    const ltr = await box(page);
    expect(ltr.right).toBeCloseTo(ltr.width, 0);

    await openExample(page, "dialog", version, { example: "drawer", language: "ar" });
    await page.getByRole("button").first().click();
    expect((await box(page)).left).toBeCloseTo(0, 0);
  });

  test(`${version}: a long sheet scrolls inside, with its actions in sight over a keyboard`, async ({
    page,
  }) => {
    await openExample(page, "dialog", version, { example: "sheet", size: "phone" });
    // What is left of a phone's screen once its keyboard is open.
    await page.setViewportSize({ width: 390, height: 300 });
    await page.getByRole("button", { name: "What is sown" }).click();

    await expect(page.getByRole("button", { name: "Done" })).toBeInViewport({ ratio: 1 });
    const body = page.locator(".ink-dialog-body");
    expect(await body.evaluate((part) => part.scrollHeight > part.clientHeight)).toBe(true);
  });

  test(`${version}: it says which button closed it`, async ({ page }) => {
    await openExample(page, "dialog", version);
    await page.getByRole("button", { name: "Rename bed" }).click();
    const closed = page
      .getByRole("dialog")
      .evaluate(
        (dialog) =>
          new Promise<string>((done) =>
            dialog.addEventListener("close", () => done((dialog as HTMLDialogElement).returnValue)),
          ),
      );
    await page.getByRole("button", { name: "Save" }).click();
    expect(await closed).toBe("save");
  });

  test(`${version}: it moves as fast as the motion tokens say, and not at all when reduced`, async ({
    page,
  }) => {
    const duration = () =>
      page
        .locator(".ink-dialog")
        .evaluate((dialog) => getComputedStyle(dialog).transitionDuration.split(",")[0]);
    await openExample(page, "dialog", version, { example: "drawer" });
    expect(await duration()).toBe("0s");

    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect(await duration()).toBe("0.3s");
  });
}

test("html: Tab goes round the dialog, past a link it skips and a group of radios", async ({
  page,
}) => {
  await openExample(page, "dialog", "html");
  await page.getByRole("button", { name: "Rename bed" }).click();
  const close = page.getByRole("button", { name: "Close" });
  const save = page.getByRole("button", { name: "Save" });
  await expect(page.getByRole("dialog")).toBeVisible();

  // A link that Tab skips, after the last button.
  await page.evaluate(() =>
    document
      .querySelector("#rename .ink-dialog-footer")!
      .insertAdjacentHTML("beforeend", '<a href="#help" tabindex="-1">Help</a>'),
  );
  await save.focus();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();

  // A group of radios is one stop, after which Tab comes round.
  await page.evaluate(() =>
    document
      .querySelector("#rename .ink-dialog-footer")!
      .insertAdjacentHTML(
        "beforeend",
        '<label><input type="radio" name="side" value="north" />North</label><label><input type="radio" name="side" value="south" />South</label>',
      ),
  );
  await save.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "North" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("#rename :focus")).toHaveCount(1);
});

test("a dialog in the sidebar has the page's focus ring, and not the ink's", async ({ page }) => {
  await openExample(page, "dialog", "html");
  const ring = await page.evaluate(() => {
    const ink = document.createElement("nav");
    ink.className = "ink-sidebar";
    document.body.append(ink);
    ink.append(document.querySelector("dialog")!);
    const style = (element: Element) =>
      getComputedStyle(element).getPropertyValue("--ink-color-ring").trim();
    return { page: style(document.body), ink: style(ink), dialog: style(ink.firstElementChild!) };
  });
  expect(ring.ink).not.toBe(ring.page);
  expect(ring.dialog).toBe(ring.page);
});
