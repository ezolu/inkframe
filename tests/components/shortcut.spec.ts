import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test.describe(version, () => {
    test("on an Apple computer it names Command, and says it by name", async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "platform", { configurable: true, get: () => "MacIntel" });
        Object.defineProperty(navigator, "userAgentData", {
          configurable: true,
          get: () => ({ platform: "macOS" }),
        });
      });
      await openExample(page, "shortcut", version);
      await expect(page.locator(".ink-shortcut-key").first()).toContainText("⌘");
      await expect(page.getByRole("paragraph")).toMatchAriaSnapshot(
        "- paragraph: To search, press Command + K",
      );
    });
  });
}
