import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

const lasts = 6000;

async function showBrief(page: Page) {
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator(".ink-toast")).toBeVisible();
}

for (const version of versions) {
  test.describe(version, () => {
    test("brief news goes by itself after a while", async ({ page }) => {
      await page.clock.install({ time: 0 });
      await openExample(page, "toast", version, { example: "brief" });
      // Still, so that only runFor moves it, however slowly the browser goes.
      await page.clock.pauseAt(1000);
      await showBrief(page);
      await page.mouse.move(0, 0);
      await page.clock.runFor(lasts - 500);
      await expect(page.locator(".ink-toast")).toBeVisible();
      await page.clock.runFor(1000);
      await expect(page.locator(".ink-toast")).toHaveCount(0);
    });

    test("it waits while the pointer or the focus is on it", async ({ page }) => {
      await page.clock.install({ time: 0 });
      await openExample(page, "toast", version, { example: "brief" });
      // Still, so that only runFor moves it, however slowly the browser goes.
      await page.clock.pauseAt(1000);
      await showBrief(page);
      await page.locator(".ink-toast").hover();
      await page.clock.runFor(lasts * 3);
      await expect(page.locator(".ink-toast")).toBeVisible();

      await page.getByRole("button", { name: "Dismiss" }).focus();
      await page.mouse.move(0, 0);
      await page.clock.runFor(lasts * 3);
      await expect(page.locator(".ink-toast")).toBeVisible();

      // Off it again, it has what was left of its time, and then it goes: here all of
      // it, since it was pointed at as soon as it came.
      await page.getByRole("button", { name: "Save changes" }).focus();
      await page.clock.runFor(500);
      await expect(page.locator(".ink-toast")).toBeVisible();
      await page.clock.runFor(lasts);
      await expect(page.locator(".ink-toast")).toHaveCount(0);
    });

    test("one with an action stays until it is dismissed", async ({ page }) => {
      await page.clock.install({ time: 0 });
      await openExample(page, "toast", version);
      // Still, so that only runFor moves it, however slowly the browser goes.
      await page.clock.pauseAt(1000);
      await page.getByRole("button", { name: "Delete page" }).click();
      await page.mouse.move(0, 0);
      await page.clock.runFor(lasts * 10);
      await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
      await page.getByRole("button", { name: "Undo" }).click();
      await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    });

    test("Escape or its button dismisses it", async ({ page }) => {
      await openExample(page, "toast", version);
      const deletePage = page.getByRole("button", { name: "Delete page" });
      await deletePage.click();
      await page.getByRole("button", { name: "Undo" }).focus();
      await page.keyboard.press("Escape");
      await expect(page.locator(".ink-toast")).toHaveCount(0);
      await deletePage.click();
      await page.getByRole("button", { name: "Dismiss" }).click();
      await expect(page.locator(".ink-toast")).toHaveCount(0);
    });

    test("a screen reader hears it, and the focus stays put", async ({ page }) => {
      await openExample(page, "toast", version);
      const button = page.getByRole("button", { name: "Delete page" });
      await button.focus();
      await page.keyboard.press("Enter");
      await expect(button).toBeFocused();
      await expect(page.getByRole("status").filter({ hasText: "Page deleted" })).toHaveText(
        "Page deleted. It stays in the bin for 30 days.",
      );
    });
  });
}

test("over an open dialog a toast shows, works and is heard", async ({ page }) => {
  await openExample(page, "toast", "html");
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.className = "ink-dialog";
    dialog.setAttribute("aria-label", "Pages");
    dialog.innerHTML = `<button type="button" class="ink-button" data-ink-toast="deleted">Delete this page</button>`;
    document.body.append(dialog);
    dialog.showModal();
  });
  await page.getByRole("button", { name: "Delete this page" }).click();
  const toast = page.locator(".ink-toast");
  await expect(toast).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Page deleted" })).toHaveText(
    "Page deleted. It stays in the bin for 30 days.",
  );
  // Nothing covers it: the pointer reaches it, and not the dialog's backdrop.
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(toast).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Pages" })).toBeVisible();
});

test("a toast shown as its dialog closes is heard on the page", async ({ page }) => {
  await openExample(page, "toast", "html");
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.className = "ink-dialog";
    dialog.setAttribute("aria-label", "Pages");
    dialog.innerHTML = `<form method="dialog">
      <button class="ink-button" data-ink-toast="deleted">Delete and close</button>
    </form>`;
    document.body.append(dialog);
    dialog.showModal();
  });
  await page.getByRole("button", { name: "Delete and close" }).click();
  await expect(page.getByRole("dialog", { name: "Pages" })).toBeHidden();
  await expect(page.locator(".ink-toast")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Page deleted" })).toHaveText(
    "Page deleted. It stays in the bin for 30 days.",
  );
});

test("on a phone a toast is clear of the dock", async ({ page }) => {
  await openExample(page, "app-frame", "html", { size: "phone" });
  await page.evaluate(() => {
    const toaster = document.createElement("section");
    toaster.className = "ink-toaster";
    toaster.setAttribute("aria-label", "Notifications");
    toaster.innerHTML = '<div class="ink-toast"><div class="ink-toast-body">Saved</div></div>';
    document.body.append(toaster);
  });
  const toast = (await page.locator(".ink-toast").boundingBox())!;
  const dock = (await page.locator(".ink-dock > ul").boundingBox())!;
  expect(toast.y + toast.height).toBeLessThanOrEqual(dock.y);
});
