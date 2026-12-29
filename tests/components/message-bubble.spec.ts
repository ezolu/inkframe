import { expect, openExample, test, versions } from "../support/example.ts";

// Several articles have the same accessible name. A record cannot distinguish
// the quoted one from the next message by the same sender.
for (const version of versions) {
  test(`${version}: the quote focuses its source within the run`, async ({ page }) => {
    await openExample(page, "message-bubble", version, { width: 320 });
    const source = page
      .getByRole("article", { name: "Mina" })
      .filter({ hasText: "Meet at بوابة 3?" });
    const quote = page.getByRole("button", { name: "Mina Meet at بوابة 3?" });
    await quote.press("Enter");
    await expect(source).toBeFocused();
    await quote.click();
    await expect(source).toBeFocused();
  });
}
