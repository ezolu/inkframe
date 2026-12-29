import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: closing one section keeps its edits and leaves its neighbour open`, async ({
    page,
  }) => {
    await openExample(page, "disclosure", version);
    const first = page.getByText("Gift options");
    const note = page.getByRole("textbox", { name: "Gift message" });
    const other = page.getByRole("textbox", { name: "Delivery instructions" });
    await first.click();
    await note.fill("Happy birthday!");
    await first.click();
    await expect(note).toBeHidden();
    await expect(other).toBeVisible();
    await first.click();
    await expect(note).toHaveValue("Happy birthday!");
    await expect(other).toBeVisible();
  });
}

test.describe("native disclosure semantics", () => {
  test.use({ hasTouch: true });
  for (const version of versions) {
    test(`${version}: a tap changes just one announced state and keeps both names`, async ({
      page,
      browserName,
    }) => {
      // Playwright's ARIA snapshot flattens native summaries to text. Chromium exposes the full tree.
      test.skip(browserName !== "chromium", "The full accessibility tree requires CDP");
      await openExample(page, "disclosure", version, { size: "phone" });
      const reader = await page.context().newCDPSession(page);
      const expanded = async () => {
        const { nodes } = await reader.send("Accessibility.getFullAXTree");
        return nodes.flatMap((node) => {
          const state = node.properties?.find((property) => property.name === "expanded");
          return state ? [[node.name?.value, state.value.value]] : [];
        });
      };
      expect(await expanded()).toEqual([
        ["Gift options", false],
        ["Delivery notes", true],
      ]);
      await page.getByText("Gift options").tap();
      await expect.poll(expanded).toEqual([
        ["Gift options", true],
        ["Delivery notes", true],
      ]);
    });
  }
});

test("the catalogue can open a section by its translated long label", async ({ page }) => {
  await page.goto("/catalogue/preview.html?name=disclosure&state=open&language=ar&long");
  await expect(page.getByRole("textbox")).toHaveCount(2);
});
