import type { Page } from "@playwright/test";
import { expect, exampleUrl, test, versions, type Version } from "../support/example.ts";

// The page behind everything, as the design has it.
const light = "rgb(255, 249, 243)";
const dark = "rgb(32, 32, 30)";

const open = (page: Page, version: Version) => page.goto(exampleUrl("appearance-switch", version));
const choice = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });

for (const version of versions) {
  test.describe(version, () => {
    test("starts in System, and follows it while the page is open", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);
      await expect(page.getByRole("radiogroup", { name: "Appearance" })).toBeVisible();
      await expect(choice(page, "System")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", light);

      await page.emulateMedia({ colorScheme: "dark" });

      await expect(page.locator("body")).toHaveCSS("background-color", dark);
      await expect(choice(page, "System")).toBeChecked();
    });

    test("keeps a choice against the system, and on the next visit", async ({ page, context }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);
      await choice(page, "Dark").check();
      await expect(page.locator("body")).toHaveCSS("background-color", dark);

      await page.close();
      const later = await context.newPage();
      await later.emulateMedia({ colorScheme: "light" });
      await open(later, version);

      await expect(choice(later, "Dark")).toBeChecked();
      await expect(later.locator("body")).toHaveCSS("background-color", dark);

      await choice(later, "Light").check();
      await later.emulateMedia({ colorScheme: "dark" });
      await expect(later.locator("body")).toHaveCSS("background-color", light);
    });

    test("System takes the choice away, for later visits too", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);
      await choice(page, "Dark").check();
      await choice(page, "System").check();
      await expect(page.locator("body")).toHaveCSS("background-color", light);

      await page.reload();

      await expect(choice(page, "System")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", light);
      expect(await page.evaluate(() => localStorage.length)).toBe(0);
    });

    test("a choice is there before the app's own script has run", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);
      await choice(page, "Dark").check();

      // The app's own files wait, so that only what stops the first paint has run.
      let release = () => {};
      const released = new Promise<void>((resolve) => (release = resolve));
      await page.route(/(?<!appearance-head)\.js$/, async (route) => {
        await released;
        await route.continue();
      });
      await page.reload({ waitUntil: "commit" });

      await expect(page.locator("body")).toHaveCSS("background-color", dark);
      await expect(choice(page, "Dark")).toBeHidden();
      release();
      await expect(choice(page, "Dark")).toBeChecked();
    });

    test("a choice in one tab reaches the others", async ({ page, context }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);
      const other = await context.newPage();
      await other.emulateMedia({ colorScheme: "light" });
      await open(other, version);

      await choice(other, "Dark").check();
      await expect(choice(page, "Dark")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", dark);

      await choice(other, "System").check();
      await expect(choice(page, "System")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", light);
    });

    test("a page without a switch takes a choice made elsewhere", async ({ page, context }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.goto(exampleUrl("button", version));
      const other = await context.newPage();
      await open(other, version);

      await choice(other, "Dark").check();

      await expect(page.locator("body")).toHaveCSS("background-color", dark);
    });

    test("a page that Back shows again takes a choice made since", async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);

      // What a browser does when it has kept the page: no script runs again.
      await page.evaluate(() => {
        localStorage.setItem("ink-appearance", "dark");
        dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
      });

      await expect(choice(page, "Dark")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", dark);
    });

    test("works for the visit where nothing can be stored", async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get: () => {
            throw new DOMException("Not allowed", "SecurityError");
          },
        });
      });
      await page.emulateMedia({ colorScheme: "light" });
      await open(page, version);

      await choice(page, "Dark").check();

      await expect(choice(page, "Dark")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", dark);
    });

    test("is one stop for Tab, and arrows move the choice", async ({ page, browserName }) => {
      await open(page, version);
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(choice(page, "System")).toBeFocused();
      const option = page.locator("label", { has: choice(page, "System") });
      await expect(option).toHaveCSS("outline-style", "solid");

      await page.keyboard.press("ArrowLeft");

      await expect(choice(page, "Dark")).toBeFocused();
      await expect(choice(page, "Dark")).toBeChecked();
      await expect(page.locator("body")).toHaveCSS("background-color", dark);
    });

    test("is hit within 44px, though it is 36px tall", async ({ page }) => {
      await open(page, version);
      const group = (await page.getByRole("radiogroup").boundingBox())!;
      expect(group.height).toBe(36);

      const option = (await page.getByText("Dark", { exact: true }).boundingBox())!;
      await page.mouse.click(option.x + option.width / 2, group.y - 3);
      await expect(choice(page, "Dark")).toBeChecked();
    });

    test("moves only for a person who has not asked for less motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await open(page, version);
      const option = page.locator("label").first();
      await expect(option).toHaveCSS("transition-duration", /^0\.15s/);

      await page.emulateMedia({ reducedMotion: "reduce" });

      await expect(option).toHaveCSS("transition-duration", /^0s/);
    });
  });
}
