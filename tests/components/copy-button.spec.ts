import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

/** A clipboard that keeps what is written to it, or that refuses, as a browser may. */
async function stubClipboard(page: Page, refuses = false) {
  await page.addInitScript((refuses) => {
    const written: string[] = [];
    (window as unknown as { written: string[] }).written = written;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (refuses) throw new DOMException("Not allowed", "NotAllowedError");
          written.push(text);
        },
      },
    });
  }, refuses);
}

const written = (page: Page) =>
  page.evaluate(() => (window as unknown as { written: string[] }).written);

for (const version of versions) {
  test.describe(version, () => {
    test("it copies the exact value, and says so", async ({ page }) => {
      await stubClipboard(page);
      await openExample(page, "copy-button", version);
      await page.getByRole("button", { name: "Copy key" }).click();
      await expect.poll(() => written(page)).toEqual(["ink_live_4f9a2c7e"]);
      await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveText("Copied");
      await expect(page.locator(".ink-copy-button")).toHaveAttribute("data-copied", "");
    });

    test("when the browser will not copy, it says so at once and the key can be selected", async ({
      page,
    }) => {
      await stubClipboard(page, true);
      await openExample(page, "copy-button", version);
      await page.getByRole("button", { name: "Copy key" }).click();
      await expect(page.getByRole("alert")).toHaveText(
        "Could not copy. Select the text to copy it",
      );
      const key = page.locator(".ink-code");
      await key.selectText();
      expect(await page.evaluate(() => getSelection()!.toString())).toBe("ink_live_4f9a2c7e");
    });
  });
}
